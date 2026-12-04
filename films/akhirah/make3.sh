#!/bin/bash
# Render film3 (v2 film + paper-cut scenes + revision notes) with the v2 mix: 4 parallel chunks -> master, 1080p delivery, phone copy.
set -e; cd "$(dirname "$0")"; mkdir -p out3
D=$(python3 -c "import json;print(json.load(open('out2/cues.json'))['dur']+1.2)"); : > out3/list.txt
for k in 0 1 2 3; do
  a=$(python3 -c "print(round($D*$k/4*24)/24)"); b=$(python3 -c "print(round($D*($k+1)/4*24)/24)")
  node capture.js film3.html out3/part$k.mp4 $a $b 24 > out3/part$k.log 2>&1 & echo "file 'part$k.mp4'" >> out3/list.txt
done; wait
ffmpeg -v error -y -f concat -safe 0 -i out3/list.txt -i audio/mix2.m4a -map 0:v -map 1:a -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p \
  -c:a copy -shortest -movflags +faststart out3/akhirah_v3.mp4
ffmpeg -v error -y -i out3/akhirah_v3.mp4 -c:v libx264 -preset medium -crf 25 -maxrate 2600k -bufsize 5200k -tune grain -c:a copy -movflags +faststart out3/akhirah_v3_1080p.mp4
ffmpeg -v error -y -i out3/akhirah_v3.mp4 -vf scale=854:480 -c:v libx264 -b:v 150k -maxrate 220k -bufsize 440k -preset slow \
  -af "alimiter=limit=0.6:level=false,volume=0.6dB" -c:a aac -b:a 64k -movflags +faststart out3/akhirah_v3_phone.mp4
ls -la out3/*.mp4
