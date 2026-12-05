"""QC every line take, then lay the whole narration: whole takes only, tight pauses (0.24 s inside a line), every edit faded.
Writes full/narration_raw.wav, full/qc.txt and full/retake.txt (lines to regenerate with another seed).
HF_HUB_DISABLE_XET=1 /home/user/cbx/bin/python build_full.py"""
import os, re, sys, glob, difflib, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
sys.path.insert(0, ".."); from lines import L
SR = 48000; D = "full"
NUM = set("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty".split())
CON = {"we're": "we are", "you've": "you have", "it's": "it is", "they'll": "they will", "i'll": "i will", "let's": "let us"}
def tok(s):   # ignore numbers (digits vs words), contractions, and the Arabic names whisper spells its own way
    s = s.lower().replace("-", " ")
    for k, v in CON.items(): s = s.replace(k, v)
    return [x for x in re.findall(r"[a-z0-9']+", s) if not (x.isdigit() or x in NUM or re.match(r"isra|rafa|feel|fil$|salaam|alay|alaik|asala|yowm|yawm|yom|kiyaa|qiya|aakhir|akhir|mufass|mufaz|imani|iman|barzakh|munkar|nakir|siraat|taqwa", x))]
m = WhisperModel("base.en", device="cpu", compute_type="int8")
def gaps(a):
    env = np.convolve(np.abs(a), np.ones(480) / 480, "same") > .015; nz = np.nonzero(env)[0]
    a0, a1 = nz[0], nz[-1]; d = np.diff(env[a0:a1 + 1].astype(int)); st = np.nonzero(d == -1)[0]; en = np.nonzero(d == 1)[0]
    return a0, a1, [(a0 + s + 1, a0 + e + 1) for s, e in zip(st, en[np.searchsorted(en, st[0]):] if len(st) else [])]
def fade(x):
    x = x.copy(); f = min(int(.012 * SR), len(x) // 2); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); return x
def tight(a):
    a0, a1, g = gaps(a); out, last = [], max(0, a0 - 600)
    for k, j in g:
        if (j - k) / SR < .2: continue
        out += [fade(a[last:k + int(.04 * SR)]), np.zeros(int(.24 * SR), np.float32)]; last = j - int(.04 * SR)
    out.append(fade(a[last:a1 + 2400])); return np.concatenate(out)
qc, retake, parts = [], [], [np.zeros(int(.3 * SR), np.float32)]
for i, (scene, sec, text, ex) in enumerate(L):
    takes = sorted(glob.glob(f"{D}/l{i:02d}_s*.wav")); best = None
    for f in takes:
        a, sr = sf.read(f, dtype="float32"); assert sr == SR
        heard = tok(" ".join(s.text for s in m.transcribe(f)[0])); want = tok(ex.get("say", text))
        miss = len(want) - sum(b.size for b in difflib.SequenceMatcher(None, want, heard).get_matching_blocks())
        rep = sum(1 for x, y in zip(heard, heard[1:]) if x == y) + max(0, len(heard) - len(want) - 1)
        _, _, g = gaps(a); long = max([(j - k) / SR for k, j in g] or [0])
        score = miss + rep + (long > 1.2)
        qc.append(f"{i:2d} {os.path.basename(f)} miss {miss} rep {rep} longest pause {long:.2f}s")
        if best is None or score < best[0]: best = (score, f, a)
    if best[0] > (2 if len(tok(text)) > 30 else 1): retake.append(i)      # whisper misses a word or two on long lines
    nxt = L[i + 1] if i + 1 < len(L) else None
    gap = 1.2 if nxt is None else .8 if nxt[1] != sec else .45
    parts += [tight(best[2]), np.zeros(int(gap * SR), np.float32)]
sf.write(f"{D}/narration_raw.wav", np.concatenate(parts), SR)
open(f"{D}/qc.txt", "w").write("\n".join(qc)); open(f"{D}/retake.txt", "w").write(",".join(map(str, retake)))
print("lines", len(L), "retake:", retake, "length", round(sum(len(p) for p in parts) / SR, 1), "s")
