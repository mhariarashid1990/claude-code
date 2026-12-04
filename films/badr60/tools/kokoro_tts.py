#!/usr/bin/env python3
"""Offline Kokoro TTS for tts_say.py --cmd: one paragraph per line, 0.65 s of silence between them.
  kokoro_tts.py <txt> <out.wav> [--voice bm_george] [--speed 0.95]
Model files: $KOKORO_DIR/kokoro.onnx and voices.bin (github.com/thewh1teagle/kokoro-onnx releases)."""
import argparse, os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ap = argparse.ArgumentParser()
ap.add_argument("txt"); ap.add_argument("out")
ap.add_argument("--voice", default="bm_george"); ap.add_argument("--speed", type=float, default=0.95)
a = ap.parse_args()
d = os.environ.get("KOKORO_DIR", ".")
k = Kokoro(os.path.join(d, "kokoro.onnx"), os.path.join(d, "voices.bin"))
paras = [p.strip() for p in open(a.txt).read().split("\n\n") if p.strip()]
chunks, sr = [], 24000
for p in paras:
    audio, sr = k.create(p, voice=a.voice, speed=a.speed, lang="en-gb")
    chunks += [audio, np.zeros(int(sr * 0.65), np.float32)]
sf.write(a.out, np.concatenate(chunks[:-1]), sr)
