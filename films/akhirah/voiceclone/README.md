# Local voice clone (VoiceStudio / VoxCPM2, no ElevenLabs)

1. Reference: 15 s of the teacher's own recording (45.3-60.3 s of the geography time-management talk), high-passed and
   levelled to ref.wav. Its exact transcript goes in `ref_text` in gen.py (continuation cloning).
2. `HF_HUB_OFFLINE=1 /home/user/debpalash/voicestudio/.venv/bin/python -I gen.py <dir>`: two takes per line, CPU, about 4x real time.
3. `HF_HUB_DISABLE_XET=1 /home/user/cbx/bin/python warp.py <dir> films/akhirah`: faster-whisper finds each phrase in the take,
   then each phrase is placed on the original word time on the film clock (rubberband, formants kept, at most 18% faster
   / 8% slower). The animation is unchanged because the word times are unchanged.
4. Mix with audio/sfx2.wav using the sfx2.py chain and mux onto the rendered video.
