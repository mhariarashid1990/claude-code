import re, sys, glob, difflib, soundfile as sf, numpy as np
from faster_whisper import WhisperModel
sys.path.insert(0, ".."); from lines import L
tok = lambda s: [x for x in re.findall(r"[a-z0-9']+", s.lower().replace("-", " ")) if not re.match(r"isra|rafa|feel|fil$", x)]
m = WhisperModel("base.en", device="cpu", compute_type="int8", cpu_threads=1)
for f in sorted(glob.glob("full/l*_s4.wav")):
    i = int(re.search(r"l(\d+)_", f).group(1)); h = " ".join(s.text for s in m.transcribe(f)[0])
    heard, want = tok(h), tok(L[i][3].get("say", L[i][2]))
    miss = len(want) - sum(b.size for b in difflib.SequenceMatcher(None, want, heard).get_matching_blocks())
    rep = sum(1 for x, y in zip(heard, heard[1:]) if x == y)
    if miss > 1 or rep: print(i, "miss", miss, "rep", rep, "|", h.strip()[:160])
print("checked")
