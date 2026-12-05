"""Warp cloned lines so every phrase starts on the original word time (visuals stay synced), on the film clock."""
import json, re, difflib, subprocess, sys, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
S, FILM = sys.argv[1], sys.argv[2]
R, T0, DUR, SR = 1.05, 135.4, 19.9, 48000
TAKE = {21: 2, 22: 2, 23: 2}
L = json.load(open(f"{FILM}/timing.json"))["lines"]
tok = lambda s: [m.group().lower() for m in re.finditer(r"[A-Za-z0-9']+", s)]
m = WhisperModel("base.en", device="cpu", compute_type="int8")
out = np.zeros(int(DUR * SR), np.float32)
def stretch(x, ratio):  # ratio = target/source length
    sf.write(f"{S}/_in.wav", x, SR)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{S}/_in.wav", "-af", f"rubberband=tempo={1/ratio:.5f}:formant=preserved:pitchq=quality",
                    f"{S}/_out.wav"], check=True)
    return sf.read(f"{S}/_out.wav", dtype="float32")[0]
for i, tk in TAKE.items():
    line = L[i]; text = line["text"]
    a, sr = sf.read(f"{S}/l{i}_t{tk}.wav", dtype="float32"); assert sr == SR
    segs, _ = m.transcribe(f"{S}/l{i}_t{tk}.wav", word_timestamps=True)
    heard = [(w.start, w.end, t) for s in segs for w in s.words for t in tok(w.word)]
    want = tok(text); ct = [None] * len(want)
    for x, y, n in difflib.SequenceMatcher(None, want, [h[2] for h in heard], autojunk=False).get_matching_blocks():
        for k in range(n): ct[x + k] = heard[y + k][:2]
    ot = [(s, e) for _, s, e in line["wts"]]           # original word times, timing clock
    words = list(re.finditer(r"[A-Za-z0-9']+", text))
    # anchors: first word, every word after punctuation, end of last word
    idx = [k for k in range(len(words)) if k == 0 or re.search(r"[,.;:!?]", text[words[k-1].end():words[k].start()])]
    idx = [k for k in idx if ct[k]]
    src = [ct[k][0] - .04 for k in idx] + [ct[len(want)-1][1] + .12 if ct[-1] else len(a)/SR]
    tgt = [ot[k][0] / R - T0 - .04 for k in idx] + [ot[-1][1] / R - T0 + .12]
    cur = 0.0
    for j, ((s0, s1), (t0, t1)) in enumerate(zip(zip(src, src[1:]), zip(tgt, tgt[1:]))):
        x = a[int(max(0, s0) * SR): int(s1 * SR)]
        nz = np.nonzero(np.abs(x) > .02)[0]; x = x[: (nz[-1] + int(.06 * SR)) if len(nz) else len(x)]   # speech only, pause dropped
        sp = len(x) / SR; need = sp * .92 + .1 - (t1 - t0); t0 = max(t0 - min(.45, max(0, need)), cur, 0)   # long phrase: start a little early                       # never overlap the previous phrase
        room = (t1 - t0) - (.1 if j < len(src) - 2 else 0)       # keep a short breath before the next phrase
        ratio = min(1.08, max(.82, room / sp))                   # natural speech: at most 18% faster, 8% slower
        y = stretch(x, ratio); f = int(.006 * SR); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f)
        st = int(t0 * SR); out[st: st + len(y)] += y[: len(out) - st]; cur = t0 + len(y) / SR + .08
        print(f"line {i} phrase {j}: speech {sp:.2f}s x{ratio:.2f}, starts {t0 - (tgt[j]):+.2f}s from the original word time")
sf.write(f"{S}/voice_film.wav", out, SR)
