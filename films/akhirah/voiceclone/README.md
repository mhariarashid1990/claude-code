# Local voice clone (VoiceStudio / VoxCPM2, no ElevenLabs)

1. Reference: 15 s of the teacher's own recording (45.3-60.3 s of the geography time-management talk), high-passed and
   levelled to ref.wav. Its exact transcript goes in `ref_text` in gen.py (continuation cloning).
2. `HF_HUB_OFFLINE=1 /home/user/debpalash/voicestudio/.venv/bin/python -I gen.py <dir>`: two takes per line, CPU, about 4x real time.
3. `HF_HUB_DISABLE_XET=1 /home/user/cbx/bin/python warp.py <dir> films/akhirah`: faster-whisper finds each phrase in the take,
   then each phrase is placed on the original word time on the film clock (rubberband, formants kept, at most 18% faster
   / 8% slower). The animation is unchanged because the word times are unchanged.
4. Mix with audio/sfx2.wav using the sfx2.py chain and mux onto the rendered video.

## v2 (after feedback: stutters, a word cut and repeated, "Israel")
Splitting a take into phrases (warp.py) cut inside words, so it is retired. gen2.py makes 6 takes per line (continuation
and reference-only modes, 20 steps) with Israfil spelled "Israafeel"; pick.py scores each take (missing / repeated words,
stops longer than 0.55 s, pace) and lays the best take of each line whole, with one gentle tempo change (at most 10%).

## v3 teaching style
gen3.py: an instruction for a warm, thoughtful teacher, pauses written into the script with "..." and "—" (same words), two reference clips. pick3.py: the most expressive clean take per line (pitch movement), pauses lengthened only inside silence (clause 0.32 s+, sentence 0.5 s+), the voice sets the pace.

## v4/v5 (approved sound)
gen4.py forces float32 (bf16 on CPU made a "burping" glitch). pick4.py keeps whole takes, tight 0.24 s pauses with fades. Cleaned with Descript Studio Sound 100% (or DeepFilterNet3 locally). emph.py lifts key words +3.5 dB with smooth ramps for slight emphasis.
