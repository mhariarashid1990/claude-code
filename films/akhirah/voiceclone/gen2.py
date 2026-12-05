import sys, time, soundfile as sf, torch
from voxcpm import VoxCPM
S = sys.argv[1]; torch.set_num_threads(4)
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False)
ref_text = ("But here is the biggest trap, panic. It doesn't let the students read the paper. They start writing straight away. "
            "Question one looks easy so they jump in and half way through they realize it was a wrong choice and that time is gone.")
lines = {21: "Then the Day of Judgement will come, at the appointed hour. And that hour is known only to Allah.",
         22: "The angel Israafeel will blow the trumpet, two times.",
         23: "At the first trumpet, all living things will die. All landmarks on earth will vanish. Mountains will be flying in the air."}
for mode in ("cont", "ref"):
    for seed in (7, 8, 9):
        for i, t in lines.items():
            torch.manual_seed(seed * 1000 + i)
            kw = dict(prompt_wav_path=f"{S}/ref.wav", prompt_text=ref_text) if mode == "cont" else {}
            w = m.generate(text=t, reference_wav_path=f"{S}/ref.wav", cfg_value=2.0, inference_timesteps=20,
                           max_len=len(t) * 6, retry_badcase=False, retry_badcase_max_times=1, **kw)
            sf.write(f"{S}/v_{i}_{mode}{seed}.wav", w, m.tts_model.sample_rate); print(i, mode, seed, flush=True)
