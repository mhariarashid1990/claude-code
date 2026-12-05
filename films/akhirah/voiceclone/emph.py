"""Slight emphasis on the key words: a smooth +3.5 dB lift (40 ms ramps) over each key word, nothing cut or moved."""
import sys, re, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
src, dst = sys.argv[1], sys.argv[2]
KEY = [k.strip() for k in open(sys.argv[3]).read().split("\n") if k.strip()] if len(sys.argv) > 3 else ["day of judgement", "appointed hour", "only to allah", "isra", "two times", "first trumpet", "die",
       "landmarks", "vanish", "mountains", "flying"]
a, sr = sf.read(src, dtype="float32")
m = WhisperModel("base.en", device="cpu", compute_type="int8")
ws = [(re.sub(r"[^a-z]", "", w.word.lower()).replace("judgment", "judgement"), w.start, w.end)
      for s in m.transcribe(src, word_timestamps=True)[0] for w in s.words]
g = np.zeros(len(a), np.float32); hits = []
for k in KEY:
    parts = k.split()
    for i in range(len(ws) - len(parts) + 1):
        if all(ws[i + j][0].startswith(p) for j, p in enumerate(parts)):
            s0, s1 = ws[i][1], ws[i + len(parts) - 1][2]; hits.append((k, round(s0, 2)))
            g[int(s0 * sr): int(s1 * sr)] = 1
r = int(.04 * sr); g = np.convolve(g, np.ones(r) / r, "same")          # smooth ramps in and out
sf.write(dst, a * 10 ** (3.5 * g / 20), sr); print("emphasised:", hits)
