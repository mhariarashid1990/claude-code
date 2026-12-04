#!/bin/bash
# Render film2: dump cues -> sound -> 4 parallel video chunks -> master + phone copy.
set -e; cd "$(dirname "$0")"; mkdir -p out2
node -e "
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');const root=process.cwd();
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}fs.createReadStream(f).pipe(r)}).listen(0,async()=>{
const b=await chromium.launch();const p=await b.newPage();await p.goto('http://localhost:'+srv.address().port+'/film2.html');await p.waitForFunction(()=>window.ready);await p.evaluate(()=>window.ready);
fs.writeFileSync('out2/cues.json',JSON.stringify(await p.evaluate(()=>CUES)));await b.close();srv.close()})"
python3 sfx2.py
D=$(python3 -c "import json;print(json.load(open('out2/cues.json'))['dur']+1.2)"); : > out2/list.txt
for k in 0 1 2 3; do
  a=$(python3 -c "print(round($D*$k/4*24)/24)"); b=$(python3 -c "print(round($D*($k+1)/4*24)/24)")
  node capture.js film2.html out2/part$k.mp4 $a $b 24 > out2/part$k.log 2>&1 & echo "file 'part$k.mp4'" >> out2/list.txt
done; wait
ffmpeg -v error -y -f concat -safe 0 -i out2/list.txt -i audio/mix2.m4a -map 0:v -map 1:a -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p \
  -c:a copy -shortest -movflags +faststart out2/akhirah_v2.mp4
ffmpeg -v error -y -i out2/akhirah_v2.mp4 -vf scale=854:480 -c:v libx264 -b:v 150k -maxrate 200k -bufsize 400k -preset slow \
  -c:a aac -b:a 40k -ac 1 -movflags +faststart out2/akhirah_v2_phone.mp4
ls -la out2/*.mp4
