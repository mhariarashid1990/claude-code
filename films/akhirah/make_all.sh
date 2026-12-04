#!/bin/bash
# Rebuild the whole film after a new voice: narration -> sound effects -> mix -> render -> final MP4.
#   ./make_all.sh <reference.wav>     voice in the cloned voice (Chatterbox venv at $CBX, default /home/user/cbx)
#   ./make_all.sh                     keep the current audio/narration.wav and timing.json
set -e; cd "$(dirname "$0")"; SK=../../.claude/skills/cinematic-film/scripts
if [ -n "$1" ]; then HF_HUB_DISABLE_XET=1 "${CBX:-/home/user/cbx}/bin/python" make_voice_clone.py "$1"; fi
python3 -c "import json;d=json.load(open('timing.json'));json.dump({'total_duration':d['duration']+1},open('audio/timing.json','w'))"
ffmpeg -v error -y -i audio/narration.wav -c:a aac -b:a 192k audio/narration.m4a
python3 make_sfx.py && python3 $SK/build_sfx.py --project . && python3 $SK/mix_soundtrack.py --project . --sfx-db -9
D=$(python3 -c "import json;print(json.load(open('timing.json'))['duration'])"); mkdir -p out; : > out/list.txt
for k in 0 1 2 3; do
  a=$(python3 -c "print(round($D*$k/4*24)/24)"); b=$(python3 -c "print(round($D*($k+1)/4*24)/24)")
  node capture.js film.html out/part$k.mp4 $a $b 24 > out/part$k.log 2>&1 & echo "file 'part$k.mp4'" >> out/list.txt
done; wait
ffmpeg -v error -y -f concat -safe 0 -i out/list.txt -i audio/mix.m4a -map 0:v -map 1:a -c:v libx264 -crf 23 -pix_fmt yuv420p \
  -c:a aac -b:a 160k -shortest -movflags +faststart out/akhirah.mp4
echo "done: out/akhirah.mp4"
