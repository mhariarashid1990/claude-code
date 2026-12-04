"""Voice every line with Kokoro, join with pauses, write audio/narration.wav and timing.json (line starts and ends).
  KOKORO_DIR=<dir with kokoro.onnx, voices.bin> python3 make_voice.py"""
import json, os, re, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from lines import L, OUTLINE

d = os.environ.get("KOKORO_DIR", ".")
k = Kokoro(os.path.join(d, "kokoro.onnx"), os.path.join(d, "voices.bin"))
SR = 24000
os.makedirs("audio", exist_ok=True)
out, t, rows = [np.zeros(int(SR * .8), np.float32)], .8, []
for i, (scene, sec, text, ex) in enumerate(L):
    say = ex.get("say", text).replace('"', '').replace("…", ".").replace("....", ".")
    a, _ = k.create(say, voice="bm_george", speed=0.95, lang="en-gb")
    nz = np.nonzero(np.abs(a) > 0.01)[0]                      # trim leading/trailing silence
    a = a[max(0, nz[0] - 240): nz[-1] + 1200] if len(nz) else a
    dur = len(a) / SR
    rows.append(dict(i=i, scene=scene, sec=sec, text=text, start=round(t, 3), end=round(t + dur, 3), **{k2: v for k2, v in ex.items() if k2 != "say"}))
    nxt = L[i + 1] if i + 1 < len(L) else None
    gap = 1.6 if nxt is None else 1.0 if nxt[1] != sec else 0.85 if ("q" in ex or nxt[0] != scene) else 0.45
    out += [a, np.zeros(int(SR * gap), np.float32)]
    t += dur + gap
    print(f"{i:2d} {scene:9s} {dur:5.1f}s  {text[:60]}")
sf.write("audio/narration.wav", np.concatenate(out), SR)
json.dump(dict(duration=round(t, 3), lines=rows, outline=OUTLINE), open("timing.json", "w"), indent=1, ensure_ascii=False)
print("total", round(t, 1), "s")
