// node stills3.js <outdir> t1 t2 ...  -> <outdir>/s_<t>.jpg (serves the folder like capture.js)
const http=require('http'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const [out,...ts]=process.argv.slice(2),root=__dirname;fs.mkdirSync(out,{recursive:true});
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!fs.existsSync(f)){r.writeHead(404);return r.end()}fs.createReadStream(f).pipe(r)}).listen(0,async()=>{
 const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
 p.on('pageerror',e=>console.log('PAGE ERROR',e.message));p.on('console',m=>{if(['error','warning'].includes(m.type()))console.log('console',m.text())});
 await p.goto(`http://localhost:${srv.address().port}/motion20.html`);await p.waitForFunction(()=>window.ready);await p.evaluate(()=>window.ready);
 for(const t of ts){await p.evaluate(t=>renderAt(t),+t);await p.screenshot({path:`${out}/s_${t}.jpg`,type:'jpeg',quality:80})}
 if(ts.length==0)console.log(JSON.stringify(await p.evaluate(()=>({bnd:CUES.bnd.map(x=>+x.toFixed(2)),imps:CUES.imps.length,snd:CUES.snd.length}))));
 await b.close();srv.close()});
