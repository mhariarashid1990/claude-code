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
mix = "[0]aresample=48000,apad[v];[1]aresample=48000[x];[v][x]amix=inputs=2:normalize=0:duration=longest"
m = subprocess.run(["ffmpeg", "-hide_banner", "-i", "audio/narration105.wav", "-i", "audio/sfx2.wav", "-filter_complex",
    mix + ",loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
j = json.loads(m[m.rindex("{"):m.rindex("}") + 1])
ln = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "audio/narration105.wav", "-i", "audio/sfx2.wav", "-filter_complex", mix + "," + ln,
    "-ar", "48000", "-t", str(dur), "-c:a", "aac", "-b:a", "192k", "audio/mix2.m4a"], check=True)
print("mixed", len(C["snd"]), "cues")
