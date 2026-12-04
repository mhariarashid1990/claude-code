"""Build narration.wav and timing.json from HeyGen audio in the teacher's cloned voice.
audio/heygen/NN.wav holds single lines; audio/heygen/rest.wav holds every later line in one take
(lines separated by blank lines). Word timings from faster-whisper locate each line inside rest.wav.
  HF_HUB_DISABLE_XET=1 /home/user/cbx/bin/python make_voice_heygen.py"""
import json, os, re, glob, difflib, numpy as np, soundfile as sf
from lines import L, OUTLINE

SR = 44100
H = "audio/heygen"
singles = sorted(int(os.path.basename(f)[:2]) for f in glob.glob(f"{H}/[0-9][0-9].wav"))
first_rest = max(singles) + 1
norm = lambda s: re.findall(r"[a-z0-9']+", s.lower().replace("-", " "))
say = lambda i: L[i][3].get("say", L[i][2])

clips = {i: sf.read(f"{H}/{i:02d}.wav", dtype="float32")[0] for i in singles}
if first_rest < len(L):
    from faster_whisper import WhisperModel
    rest, sr = sf.read(f"{H}/rest.wav", dtype="float32"); assert sr == SR
    segs, _ = WhisperModel("base.en", device="cpu", compute_type="int8").transcribe(f"{H}/rest.wav", word_timestamps=True, language="en")
    words = [(w.start, w.end, t) for s in segs for w in s.words for t in norm(w.word)]
    want, owner = [], []                                         # script words and the line each belongs to
    for i in range(first_rest, len(L)):
        for t in norm(L[i][2].replace("(Barzakh)", "Barzakh")): want.append(t); owner.append(i)
    sm = difflib.SequenceMatcher(None, want, [w[2] for w in words], autojunk=False)
    at = {}                                                      # script word index -> heard word index
    for a, b, n in sm.get_matching_blocks():
        for k in range(n): at[a + k] = b + k
    first = {}; last = {}
    for k, i in enumerate(owner):
        if k in at: first.setdefault(i, at[k]); last[i] = at[k]
    cuts = [0.0]
    for i in range(first_rest, len(L) - 1):                       # cut midway through the silence between lines
        cuts.append((words[last[i]][1] + words[first[i + 1]][0]) / 2)
    cuts.append(len(rest) / SR)
    print("matched", len(at), "of", len(want), "script words")
    for n, i in enumerate(range(first_rest, len(L))):
        clips[i] = rest[int(cuts[n] * SR): int(cuts[n + 1] * SR)]

out, t, rows = [np.zeros(int(SR * .8), np.float32)], .8, []
for i, (scene, sec, text, ex) in enumerate(L):
    a = clips[i]
    nz = np.nonzero(np.abs(a) > 0.01)[0]                           # trim leading/trailing silence
    a = a[max(0, nz[0] - 400): nz[-1] + 2200] if len(nz) else a
    dur = len(a) / SR
    rows.append(dict(i=i, scene=scene, sec=sec, text=text, start=round(t, 3), end=round(t + dur, 3), **{k: v for k, v in ex.items() if k != "say"}))
    nxt = L[i + 1] if i + 1 < len(L) else None
    gap = 1.6 if nxt is None else 1.0 if nxt[1] != sec else 0.85 if ("q" in ex or nxt[0] != scene) else 0.45
    out += [a, np.zeros(int(SR * gap), np.float32)]
    t += dur + gap
    print(f"{i:2d} {scene:9s} {dur:5.1f}s  {text[:60]}")
sf.write("audio/narration.wav", np.concatenate(out), SR)
json.dump(dict(duration=round(t, 3), lines=rows, outline=OUTLINE), open("timing.json", "w"), indent=1, ensure_ascii=False)
print("total", round(t, 1), "s")
