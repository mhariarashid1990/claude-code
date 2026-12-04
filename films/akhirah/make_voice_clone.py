"""Voice every line in the teacher's cloned voice (Chatterbox), join with pauses,
write audio/narration.wav and timing.json, the same outputs as make_voice.py, so film.html re-times itself.
  python make_voice_clone.py <reference.wav>       (20-30 s of clean speech)
Lines already voiced are cached in audio/lines/, so a stopped run resumes where it left off.
Needs the Chatterbox venv (python 3.11, chatterbox-tts, setuptools<81) and HF_HUB_DISABLE_XET=1."""
import json, os, sys, time, numpy as np, soundfile as sf, torch
from chatterbox.tts import ChatterboxTTS
from lines import L, OUTLINE

ref = sys.argv[1]
torch.set_num_threads(os.cpu_count())
m = ChatterboxTTS.from_pretrained(device="cpu")
SR = m.sr
os.makedirs("audio/lines", exist_ok=True)
out, t, rows, t0 = [np.zeros(int(SR * .8), np.float32)], .8, [], time.time()
for i, (scene, sec, text, ex) in enumerate(L):
    cache = f"audio/lines/{i:02d}.wav"
    if os.path.exists(cache):
        a, _ = sf.read(cache, dtype="float32")
    else:
        say = ex.get("say", text).replace('"', '').replace("…", ".").replace("....", ".")
        a = m.generate(say, audio_prompt_path=ref, exaggeration=0.5, cfg_weight=0.5).squeeze(0).numpy()
        sf.write(cache, a, SR)
    nz = np.nonzero(np.abs(a) > 0.01)[0]                      # trim leading/trailing silence
    a = a[max(0, nz[0] - 240): nz[-1] + 1200] if len(nz) else a
    dur = len(a) / SR
    rows.append(dict(i=i, scene=scene, sec=sec, text=text, start=round(t, 3), end=round(t + dur, 3), **{k: v for k, v in ex.items() if k != "say"}))
    nxt = L[i + 1] if i + 1 < len(L) else None
    gap = 1.6 if nxt is None else 1.0 if nxt[1] != sec else 0.85 if ("q" in ex or nxt[0] != scene) else 0.45
    out += [a, np.zeros(int(SR * gap), np.float32)]
    t += dur + gap
    print(f"{i:2d}/{len(L)} {scene:9s} {dur:5.1f}s  [{(time.time() - t0) / 60:4.1f} min]  {text[:50]}", flush=True)
sf.write("audio/narration.wav", np.concatenate(out), SR)
json.dump(dict(duration=round(t, 3), lines=rows, outline=OUTLINE), open("timing.json", "w"), indent=1, ensure_ascii=False)
print("total", round(t, 1), "s")
