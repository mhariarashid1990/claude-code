"""Teaching-style audio only: pick the most expressive clean take per line, let the pauses breathe (edits only inside silence)."""
import re, glob, difflib, sys, numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel
S = sys.argv[1]; SR = 48000
TXT = {21: "Then the Day of Judgement will come, at the appointed hour. And that hour is known only to Allah.",
       22: "The angel Israfil will blow the trumpet, two times.",
       23: "At the first trumpet, all living things will die. All landmarks on earth will vanish. Mountains will be flying in the air."}
tok = lambda s: [x for x in re.findall(r"[a-z0-9']+", s.lower()) if not re.match(r"isra|rafa|feel|fil$", x)]
m = WhisperModel("base.en", device="cpu", compute_type="int8")
def gaps(a):
    env = np.convolve(np.abs(a), np.ones(480) / 480, "same") > .015; nz = np.nonzero(env)[0]
    a0, a1 = nz[0], nz[-1]; g, k = [], a0
    while k < a1:
        if not env[k]:
            j = k
            while j < a1 and not env[j]: j += 1
            g.append((k, j)); k = j
        else: k += 1
    return a0, a1, g
def fade(x, a=True, b=True):
    x = x.copy(); f = min(int(.012 * SR), len(x) // 2)
    if a: x[:f] *= np.linspace(0, 1, f)
    if b: x[-f:] *= np.linspace(1, 0, f)
    return x
def breathe(a):   # tight pauses (the silences were cut), every edit faded so nothing pops
    a0, a1, g = gaps(a); out, last = [], max(0, a0 - 600)
    for k, j in g:
        d = (j - k) / SR
        if d < .2: continue
        out += [fade(a[last:k + int(.04 * SR)]), np.zeros(int(.24 * SR), np.float32)]; last = j - int(.04 * SR)
    out.append(fade(a[last:a1 + 2400])); return np.concatenate(out)
best = {}
for i, txt in TXT.items():
    rows = []
    for f in sorted(glob.glob(f"{S}/f_{i}_*.wav")):
        a, sr = sf.read(f, dtype="float32")
        segs, _ = m.transcribe(f); heard = tok(" ".join(s.text for s in segs)); want = tok(txt)
        miss = len(want) - sum(b.size for b in difflib.SequenceMatcher(None, want, heard).get_matching_blocks())
        rep = max(0, len(heard) - len(want)) + sum(1 for x, y in zip(heard, heard[1:]) if x == y)
        f0, vf, _ = librosa.pyin(librosa.resample(a, orig_sr=SR, target_sr=16000), fmin=70, fmax=300, sr=16000)
        st = 12 * np.log2(f0[vf] / np.nanmedian(f0[vf])); expr = float(np.std(st))        # pitch movement, semitones
        _, _, g = gaps(a); long = max([(j - k) / SR for k, j in g] or [0])
        score = 4 * miss + 4 * rep + 3 * (long > 1.2) - expr
        rows.append((score, f.split("/")[-1], miss, rep, round(expr, 2), round(long, 2), round(len(a) / SR, 2)))
    rows.sort()
    for r in rows: print(i, r)
    best[i] = rows[0][1]
parts = [np.zeros(int(.15 * SR), np.float32)]
for i, f in best.items():
    a, _ = sf.read(f"{S}/{f}", dtype="float32"); parts += [breathe(a), np.zeros(int(.45 * SR), np.float32)]
sf.write(f"{S}/teach4.wav", np.concatenate(parts), SR); print("picked", best)
