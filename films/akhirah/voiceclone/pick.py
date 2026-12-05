"""Score every take (words right, no repeats, no odd pauses) and lay the best take of each line, whole and uncut, on the film clock."""
import json, re, glob, subprocess, sys, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
S, FILM = sys.argv[1], sys.argv[2]; R, T0, DUR, SR = 1.05, 135.4, 19.9, 48000
L = json.load(open(f"{FILM}/timing.json"))["lines"]
tok = lambda s: [x for x in re.findall(r"[a-z0-9']+", s.lower()) if not x.startswith(("israf", "israa", "israel", "isra"))]
m = WhisperModel("base.en", device="cpu", compute_type="int8")
def pauses(a):
    env = np.convolve(np.abs(a), np.ones(480) / 480, "same") > .015; nz = np.nonzero(env)[0]
    if not len(nz): return [], 0, 0
    a0, a1 = nz[0], nz[-1]; gaps, run = [], 0
    for v in env[a0:a1]:
        if v: (gaps.append(run / SR) if run else None); run = 0
        else: run += 1
    return gaps, a0, a1
best = {}
for i in (21, 22, 23):
    want = tok(L[i]["text"]); tgt = (L[i]["end"] - L[i]["start"]) / R; rows = []
    for f in sorted(glob.glob(f"{S}/v_{i}_*.wav")):
        a, sr = sf.read(f, dtype="float32"); assert sr == SR
        segs, _ = m.transcribe(f, word_timestamps=True); heard = tok(" ".join(w.word for s in segs for w in s.words))
        miss = len(want) - sum(n for *_, n in __import__("difflib").SequenceMatcher(None, want, heard).get_matching_blocks())
        extra = max(0, len(heard) - len(want)) + sum(1 for x, y in zip(heard, heard[1:]) if x == y)
        g, a0, a1 = pauses(a); sp = (a1 - a0) / SR; longg = sorted(g)[-3:]
        odd = sum(1 for x in g if x > .55)                      # a stop longer than a sentence breath
        score = 3 * miss + 3 * extra + 2 * odd + 2 * abs(np.log(tgt / sp))
        rows.append((score, f, miss, extra, odd, sp, [round(x, 2) for x in longg]))
    rows.sort(); best[i] = rows[0]
    for r in rows: print(i, f"{r[0]:.2f}", r[1].split('/')[-1], "miss", r[2], "extra", r[3], "odd", r[4], f"speech {r[5]:.2f}s target {tgt:.2f}s", "longest gaps", r[6])
out = np.zeros(int(DUR * SR), np.float32); cur = 0
for i, (sc, f, *_ ) in best.items():
    a, _ = sf.read(f, dtype="float32"); g, a0, a1 = pauses(a); a = a[max(0, a0 - 600): a1 + 2400]
    tgt = (L[i]["end"] - L[i]["start"]) / R; ratio = min(1.1, max(.9, tgt / (len(a) / SR)))   # whole line, gentle
    sf.write(f"{S}/_in.wav", a, SR)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{S}/_in.wav", "-af", f"rubberband=tempo={1/ratio:.5f}:formant=preserved:pitchq=quality", f"{S}/_out.wav"], check=True)
    y = sf.read(f"{S}/_out.wav", dtype="float32")[0]
    st = max(L[i]["start"] / R - T0 - .03, cur); n = int(st * SR); out[n:n + len(y)] += y[:len(out) - n]; cur = st + len(y) / SR + .25
    print(f"line {i}: {f.split('/')[-1]} x{ratio:.2f}, at {st:.2f}s (original {L[i]['start']/R-T0:.2f}s), ends {st+len(y)/SR:.2f}")
sf.write(f"{S}/voice_film2.wav", out, SR)
