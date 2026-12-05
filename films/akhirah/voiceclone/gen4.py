import sys, soundfile as sf, torch
import voxcpm.model.voxcpm2 as _vm
_vm.pick_runtime_dtype = lambda device, dt: 'float32'   # bf16 on CPU glitches the diffusion loop
from voxcpm import VoxCPM
S = sys.argv[1]; torch.set_num_threads(4)
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False)
refA_text = ("But here is the biggest trap, panic. It doesn't let the students read the paper. They start writing straight away. "
             "Question one looks easy so they jump in and half way through they realize it was a wrong choice and that time is gone.")
CTL = "a warm, thoughtful teacher explaining to students, unhurried, natural pauses, gentle emphasis on key words, conversational not read aloud"
lines = {21: "Then... the Day of Judgement will come — at the appointed hour. And that hour... is known only to Allah.",
         22: "The angel Israafeel... will blow the trumpet — two times.",
         23: "At the first trumpet... all living things will die. All landmarks on earth... will vanish. Mountains will be flying in the air."}
for mode, seed in (("contA", 4), ("ctlA", 3), ("ctlB", 2), ("ctlB", 5)):
    for i, t in lines.items():
        torch.manual_seed(seed * 1000 + i)
        if mode == "contA":
            kw = dict(text=t, reference_wav_path=f"{S}/ref.wav", prompt_wav_path=f"{S}/ref.wav", prompt_text=refA_text)
        else:
            kw = dict(text=f"({CTL}){t}", reference_wav_path=f"{S}/{'refB' if mode == 'ctlB' else 'ref'}.wav")
        w = m.generate(cfg_value=2.0, inference_timesteps=20, max_len=len(t) * 7, retry_badcase=False, retry_badcase_max_times=1, **kw)
        sf.write(f"{S}/f_{i}_{mode}{seed}.wav", w, m.tts_model.sample_rate); print(i, mode, seed, flush=True)
