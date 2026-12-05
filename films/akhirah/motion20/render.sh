#!/bin/bash
# 20 s motion test: capture at 192 Hz (8 sub-frames per 24 fps frame), average the last 4 of each frame
# (trailing 180-degree shutter) -> velocity-true motion blur, then mux the narration/SFX mix.
set -e; cd "$(dirname "$0")/.."; mkdir -p motion20/out
T0=135.4; DUR=19.9; R=192
S=$(python3 -c "print(round($T0*$R)-3)"); N=$(python3 -c "print(round($DUR*24)*8+3)")
: > motion20/out/list.txt
for k in 0 1 2 3; do
  a=$(python3 -c "print(($S+$N*$k//4)/$R)"); b=$(python3 -c "print(($S+$N*($k+1)//4)/$R)")
  node capture.js motion20.html motion20/out/p$k.mp4 $a $b $R > motion20/out/p$k.log 2>&1 & echo "file 'p$k.mp4'" >> motion20/out/list.txt
done; wait
ffmpeg -v error -y -f concat -safe 0 -i motion20/out/list.txt -ss $T0 -t $DUR -i audio/mix2.m4a \
  -filter_complex "[0:v]tmix=frames=4:weights='1 1 1 1',select='eq(mod(n\,8)\,3)',setpts=N/24/TB,fps=24[v];[1:a]afade=t=in:d=0.3,afade=t=out:st=$(python3 -c "print($DUR-0.6)"):d=0.6[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart motion20/out/akhirah_motion20.mp4
ffprobe -v error -show_entries format=duration:stream=nb_frames -of csv=p=0 motion20/out/akhirah_motion20.mp4
