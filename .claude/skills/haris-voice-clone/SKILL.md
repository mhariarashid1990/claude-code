---
name: haris-voice-clone
description: Narrate a Learn with Haris script in Haris's own cloned voice, locally (VoiceStudio / VoxCPM2, no ElevenLabs), in a teaching style, then clean it (Descript Studio Sound or DeepFilterNet), tighten pauses and add slight emphasis on key words. Use for any voiceover, narration or revoicing of a Learn with Haris video or reel.
---

# Haris voice clone: the approved pipeline (December 2026)

Haris approved this chain on the 20 s Akhirah test ("Now that's a good one"), but did NOT like the full 6-minute
narration made with it (5 December 2026); ask him what to change before the next full voiceover. Keep to it; change one thing at a time.
Scripts live in `films/akhirah/voiceclone/` (README.md has the history of what failed and why).

## Hard rules from Haris
- Clone locally. **Not ElevenLabs** ("dont do it from 11 labs"). Descript is allowed for cleaning (he said yes).
- Teaching style, not reading from paper: thoughtful, warm, slight emphasis on the main words.
- Silences tightened: about 0.25 s inside a sentence. No stops in the middle of a word, no repeated words.
- Israfil must sound like "Is-raa-feel" (write `Israafeel` in the TTS text). Exam sessions as one unit with no comma
  between the months ("October November twenty twenty-two").
- Never make up Quran verses or Hadith; read the script's own quotations exactly.
- Ask before spending paid credits (Descript agent costs a few AI credits per job).

## 1. Reference voice
- Kept in Haris's own Google Drive (private), folder "Learn with Haris - Voice clone sample (private)":
  `haris_voice_sample_full.mp3` (the original recording) and `haris_voice_ref_15s.wav` (the prepared 15 s reference).
  Fetch them with the Google Drive connector. Never commit his voice to this repository: it is public.
- Haris's sample: a phone recording of a lesson (`time_management_geo.mp3`, 2 min 15 s). Clean, no music.
- Use 15 s of continuous, energetic teaching speech: 45.3-60.3 s ("But here is the biggest trap, panic. ... that
  time is gone."). `highpass=f=70, loudnorm=I=-20:TP=-2`, 44.1 kHz mono -> `ref.wav`.
- Its exact transcript is the `prompt_text` (continuation cloning). A wrong transcript causes artefacts.

## 2. Generate (VoxCPM2 in the VoiceStudio venv)
- `HF_HUB_OFFLINE=1 /home/user/debpalash/voicestudio/.venv/bin/python -I gen_full.py ref.wav full <seed> [lines]`
- **float32, always.** On CPU VoxCPM2 defaults to bfloat16, which made a glitchy "burping" sound that no
  cleaner removes. Patch `voxcpm.model.voxcpm2.pick_runtime_dtype` to return "float32".
- Continuation mode (prompt_wav + prompt_text), cfg 2.0, 20 inference steps, `retry_badcase=False`.
- One whole take per script line (never split a line into phrases: cutting inside a take chopped words and
  repeated them). Speed: about 1.5-2 min of CPU per line of about 100 characters.
- Text: use the line's `say` field when it has one; `...` and `—` in the text give thoughtful pauses.
- The control-instruction mode `(a warm, thoughtful teacher ...)text` with a reference only also works (used for
  one approved line); continuation sounds most like him.

## 3. QC and assembly (`build_full.py`, faster-whisper base.en in /home/user/cbx)
- Each take: words missing or repeated against the script, longest pause. Bad lines go to `retake.txt`;
  regenerate them with another seed (`gen_full.py ... 5 3,17,40`) and rebuild: the best take wins.
- Keep each take whole. Edit only inside silence: pauses >= 0.2 s become 0.24 s, every edit with 12 ms fades.
- Gaps between lines: 0.45 s, 0.8 s at a section change.

## 4. Clean (approved: Descript Studio Sound 100%)
- Upload the raw narration with `mcp__Descript__import_media` (direct upload: PUT the file to the upload URL),
  then `prompt_project_agent`: "Apply Studio Sound to the whole clip at full strength (100%). Do not cut,
  reorder or remove any words or pauses, do not add music." Publish as Audio (private), download the m4a.
- Local alternative: DeepFilterNet3 (`PYTHONPATH=/home/user/dfpkg`, model unzipped from the Rikorose/DeepFilterNet
  git repo into /home/user/dfmodels), `atten_lim_db=24`, then EQ (-2 dB at 250 Hz, +1.5 dB at 3.2 kHz).

## 5. Emphasis (`emph.py`)
- Slight emphasis: +3.5 dB with 40 ms ramps over each key word (found with whisper word times). Nothing cut.
- Key words = the exam terms and the main idea of each line (names, numbers, the outline points).

## 6. Master
- `loudnorm=I=-14:TP=-1.5` then a light `alimiter`; target -14 LUFS, true peak about -1.5 dB.
- Deliver the audio by itself when Haris asks for audio. For a video, re-time the animation to the new voice
  (faster-whisper word times into timing.json, as `make_voice_eleven.py` does), never squeeze the voice to the
  old timing.
