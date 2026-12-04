"""Build narration.wav and timing.json from ElevenLabs takes in the teacher's cloned voice.
audio/eleven/p1.wav and p2.wav each hold a run of lines in one take (lines split by blank lines in the prompt).
faster-whisper word timings locate every line and every word, so timing.json carries per-word times:
  lines[i].wts = [[char index in text, start, end], ...]   (one entry per word of the on-screen text)
  HF_HUB_DISABLE_XET=1 /home/user/cbx/bin/python make_voice_eleven.py"""
import json, re, difflib, numpy as np, soundfile as sf
from faster_whisper import WhisperModel
from lines import L, OUTLINE

SR = 44100
PARTS = [("audio/eleven/p1.wav", 0, 24), ("audio/eleven/p2.wav", 24, len(L))]   # file, first line, end line
tok = lambda s: [m.group().lower() for m in re.finditer(r"[A-Za-z0-9']+", s.replace("-", " "))]
say = lambda i: L[i][3].get("say", L[i][2]).replace("(Barzakh)", "Barzakh")
model = WhisperModel("base.en", device="cpu", compute_type="int8")

def fill(times):
    """Linear-interpolate None entries in a list of (start, end) pairs."""
    known = [k for k, v in enumerate(times) if v]
    for k, v in enumerate(times):
        if v: continue
        a = max([j for j in known if j < k], default=None); b = min([j for j in known if j > k], default=None)
        if a is None: times[k] = (times[b][0], times[b][0])
        elif b is None: times[k] = (times[a][1], times[a][1])
        else:
            f = (k - a) / (b - a); x = times[a][1] + (times[b][0] - times[a][1]) * f; times[k] = (x, x)
    return times

clips, words_in_clip = {}, {}
for path, i0, i1 in PARTS:
    audio, sr = sf.read(path, dtype="float32"); assert sr == SR
    segs, _ = model.transcribe(path, word_timestamps=True, language="en")
    heard = [(w.start, w.end, t) for s in segs for w in s.words for t in tok(w.word)]
    want, owner = [], []
    for i in range(i0, i1):
        for t in tok(say(i)): want.append(t); owner.append(i)
    sm = difflib.SequenceMatcher(None, want, [h[2] for h in heard], autojunk=False)
    times = [None] * len(want)
    for a, b, n in sm.get_matching_blocks():
        for k in range(n): times[a + k] = heard[b + k][:2]
    print(path, "matched", sum(1 for x in times if x), "of", len(want), "script words")
    times = fill(times)
    first = {}; last = {}
    for k, i in enumerate(owner): first.setdefault(i, k); last[i] = k
    cuts = [0.0] + [(times[last[i]][1] + times[first[i + 1]][0]) / 2 for i in range(i0, i1 - 1)] + [len(audio) / SR]
    for n, i in enumerate(range(i0, i1)):
        clips[i] = audio[int(cuts[n] * SR): int(cuts[n + 1] * SR)]
        words_in_clip[i] = [(s - cuts[n], e - cuts[n]) for (s, e), o in zip(times, owner) if o == i]

out, t, rows = [np.zeros(int(SR * .8), np.float32)], .8, []
for i, (scene, sec, text, ex) in enumerate(L):
    a = clips[i]
    nz = np.nonzero(np.abs(a) > 0.01)[0]
    lo = max(0, nz[0] - 400) if len(nz) else 0
    a = a[lo: nz[-1] + 2200] if len(nz) else a
    dur = len(a) / SR
    # say-word times on the film clock, then carried over to the words of the on-screen text
    sw = [(t + s - lo / SR, t + e - lo / SR) for s, e in words_in_clip[i]]
    sw = [(min(max(s, t), t + dur), min(max(e, t), t + dur)) for s, e in sw]
    st, tt = tok(say(i)), list(re.finditer(r"[A-Za-z0-9']+", text.replace("-", " ")))
    tm = [None] * len(tt)
    for a2, b2, n in difflib.SequenceMatcher(None, [m.group().lower() for m in tt], st, autojunk=False).get_matching_blocks():
        for k in range(n): tm[a2 + k] = sw[b2 + k]
    if not any(tm): tm[0] = (t, t)
    tm = fill(tm)
    wts = [[m.start(), round(s, 3), round(e, 3)] for m, (s, e) in zip(tt, tm)]
    rows.append(dict(i=i, scene=scene, sec=sec, text=text, start=round(t, 3), end=round(t + dur, 3), wts=wts,
                     **{k: v for k, v in ex.items() if k != "say"}))
    nxt = L[i + 1] if i + 1 < len(L) else None
    gap = 1.6 if nxt is None else 1.0 if nxt[1] != sec else 0.85 if ("q" in ex or nxt[0] != scene) else 0.45
    out += [a, np.zeros(int(SR * gap), np.float32)]
    t += dur + gap
    print(f"{i:2d} {scene:9s} {dur:5.1f}s  {text[:60]}")
sf.write("audio/narration.wav", np.concatenate(out), SR)
json.dump(dict(duration=round(t, 3), lines=rows, outline=OUTLINE), open("timing.json", "w"), indent=1, ensure_ascii=False)
print("total", round(t, 1), "s")
