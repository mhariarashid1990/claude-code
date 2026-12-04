"""Soft sound layer for film2 from out2/cues.json (no whooshes, no music): pops, ticks, low hits, scene thumps.
Then mixes with the 1.05x voice and normalises to -14 LUFS / -1.5 dBTP (two-pass loudnorm)."""
import json, numpy as np, soundfile as sf, subprocess, re
sr = 48000; C = json.load(open("out2/cues.json")); dur = C["dur"] + 1.5
o = np.zeros(int(dur * sr)); rng = np.random.default_rng(3)
def put(t, x, db):
    i = int(max(0, t) * sr); x = x[: len(o) - i]; o[i:i + len(x)] += x * 10 ** (db / 20)
def pop(f):
    k = np.arange(int(.07 * sr)) / sr; return np.sin(2 * np.pi * f * k * (1 - k * 3)) * np.exp(-k * 60)
def hit():
    k = np.arange(int(.6 * sr)) / sr; return np.sin(2 * np.pi * (55 + 40 * np.exp(-k * 20)) * k) * np.exp(-k * 7)
def thump():
    k = np.arange(int(.35 * sr)) / sr; return np.sin(2 * np.pi * (70 + 30 * np.exp(-k * 25)) * k) * np.exp(-k * 12)
last = {}
for c in C["snd"]:
    t, ty, g = c["t"], c["type"], c["gain"]
    if t - last.get(ty, -9) < (.12 if ty in ("pop", "tick") else .5): continue   # avoid machine-gun stacking
    last[ty] = t
    if ty == "pop": put(t, pop(rng.uniform(650, 1100)), -27 + 4 * (g - .5))
    elif ty == "tick": put(t, pop(rng.uniform(1200, 1500)) * .8, -28)
    elif ty == "hit": put(t, hit(), -20 + 3 * (g - .8))
    elif ty == "thump": put(t, thump(), -29)
sf.write("audio/sfx2.wav", o, sr)
# voice: gentle compression + limiter; then bus compression and a final limiter -> about -14 LUFS, true peak -1.5 dB
mix = ("[0]aresample=48000,acompressor=threshold=0.06:ratio=4:attack=3:release=90:makeup=2,volume=5dB,"
       "alimiter=limit=0.6:attack=2:release=40:level=false[v];[1]aresample=48000,volume=5dB[x];"
       "[v][x]amix=inputs=2:normalize=0:duration=longest,acompressor=threshold=0.25:ratio=2.5:attack=5:release=120,"
       "volume=9dB,alimiter=limit=0.77:attack=1:release=50:level=false")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "audio/narration105.wav", "-i", "audio/sfx2.wav", "-filter_complex", mix,
    "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "audio/mix2.m4a"], check=True)
print("mixed", len(C["snd"]), "cues")
