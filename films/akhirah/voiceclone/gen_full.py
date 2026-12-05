"""Whole Akhirah script in the teacher's cloned voice (VoxCPM2, float32, continuation from the 15 s reference).
Resumable: writes full/l{i}_s{seed}.wav and skips files that exist.
HF_HUB_OFFLINE=1 /home/user/debpalash/voicestudio/.venv/bin/python -I gen_full.py <ref.wav> <outdir> [seed] [lines]"""
import sys, os, re, soundfile as sf, torch
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import voxcpm.model.voxcpm2 as _vm
_vm.pick_runtime_dtype = lambda device, dt: "float32"        # bf16 on CPU = the "burping" glitch
from voxcpm import VoxCPM
from lines import L
REF, OUT = sys.argv[1], sys.argv[2]; SEED = int(sys.argv[3]) if len(sys.argv) > 3 else 4
ONLY = [int(x) for x in sys.argv[4].split(",")] if len(sys.argv) > 4 else range(len(L))
REF_TEXT = ("But here is the biggest trap, panic. It doesn't let the students read the paper. They start writing straight away. "
            "Question one looks easy so they jump in and half way through they realize it was a wrong choice and that time is gone.")
def say(i):
    t = L[i][3].get("say", L[i][2]).replace("(Barzakh)", "Barzakh")
    t = re.sub(r"\b(May|October),? (June|November),", r"\1 \2", t)          # exam sessions as one unit, no comma
    return t.replace("Israfil", "Israafeel").replace("Siraat", "Siraat")
torch.set_num_threads(4); os.makedirs(OUT, exist_ok=True)
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False)
for i in ONLY:
    f = f"{OUT}/l{i:02d}_s{SEED}.wav"
    if os.path.exists(f): continue
    t = say(i); torch.manual_seed(SEED * 1000 + i)
    w = m.generate(text=t, reference_wav_path=REF, prompt_wav_path=REF, prompt_text=REF_TEXT, cfg_value=2.0,
                   inference_timesteps=20, max_len=len(t) * 7, retry_badcase=False, retry_badcase_max_times=1)
    sf.write(f, w, m.tts_model.sample_rate); print(i, round(len(w) / m.tts_model.sample_rate, 1), "s", flush=True)
