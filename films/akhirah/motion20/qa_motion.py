"""Motion QA for a rendered clip (motion-physics-easing-bible, Sections 8.3 / 9.15 / 12.2), measured on the pixels.

Dense optical flow (Farneback) between consecutive frames on a 480x270 copy, blurred to ignore film grain.
For each frame: the 98th-percentile motion over the picture (the moving part), scaled to 1080p pixels per frame.
  - dead frame: that value < 0.3 px/frame (Axiom 2) -> must be zero
  - stage-only check: the same measured inside the animation stage (excludes the static notes panel and bars)
Writes a velocity graph PNG (Section 12.2 item 9) and prints a one-line verdict.
usage: python3 qa_motion.py clip.mp4 out.png
"""
import sys, subprocess, numpy as np, cv2

src, png = sys.argv[1], sys.argv[2]
w, h = 480, 270
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'scale={w}:{h}:flags=area,format=gray', '-f', 'rawvideo', '-'],
                     capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, h, w)
fr = np.stack([cv2.GaussianBlur(f, (5, 5), 1.2) for f in fr])
scale = 1080 / h
# stage area of the 1920x1080 layout: x 0..1340, y 75..1028
sx1, sy0, sy1 = int(1340 / 1920 * w), int(75 / 1080 * h), int(1028 / 1080 * h)
whole, stage = [], []
for a, b in zip(fr[:-1], fr[1:]):
    fl = cv2.calcOpticalFlowFarneback(a, b, None, .5, 3, 15, 3, 5, 1.2, 0)
    m = np.hypot(fl[..., 0], fl[..., 1]) * scale
    whole.append(np.percentile(m, 98)); stage.append(np.percentile(m[sy0:sy1, :sx1], 98))
whole, stage = np.array(whole), np.array(stage)
dead = np.where(stage < .3)[0] + 1
fps = 24
print(f'frames {len(fr)} | dead frames (stage < 0.3 px/f): {len(dead)} {list(dead[:20])}')
print(f'stage motion px/frame: min {stage.min():.2f}  median {np.median(stage):.2f}  max {stage.max():.1f}')
# longest stretch where the stage moves only gently (< 1 px/f): "living hold" length
low = stage < 1.0; run = best = 0
for x in low: run = run + 1 if x else 0; best = max(best, run)
print(f'longest gentle stretch (< 1 px/f): {best / fps:.2f} s')
try:
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    t = np.arange(1, len(fr)) / fps
    plt.figure(figsize=(12, 3.2)); plt.semilogy(t, np.maximum(stage, .05), lw=1.2, label='stage (98th pct motion)')
    plt.axhline(.3, color='r', ls='--', lw=1, label='dead-frame line 0.3 px/f'); plt.xlabel('seconds'); plt.ylabel('px / frame @1080p')
    plt.legend(loc='upper right'); plt.tight_layout(); plt.savefig(png, dpi=110)
except ImportError:
    np.savetxt(png.replace('.png', '.csv'), stage, fmt='%.3f')
