// Review stills and beat report: node stills.js <outdir> t1 t2 ...   (writes <outdir>/s_<t>.jpg, prints the largest gaps between beats)
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const [out, ...ts] = process.argv.slice(2), root = __dirname;
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } fs.createReadStream(f).pipe(r); }).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  pg.on('pageerror', e => console.error('PAGE ERROR', e.message));
  await pg.goto(`http://localhost:${srv.address().port}/film.html`); await pg.waitForFunction(() => window.ready); await pg.evaluate(() => window.ready);
  const rep = await pg.evaluate(() => { const g = GROUPS; const gaps = []; g.forEach(x => { let p = x.start; for (const v of [...x.beats, x.end]) { gaps.push([+(v - p).toFixed(2), x.scene, +p.toFixed(1)]); p = v; } });
    gaps.sort((a, c) => c[0] - a[0]); return { n: g.reduce((s, x) => s + x.beats.length, 0), top: gaps.slice(0, 8), mean: (g[g.length - 1].end / g.reduce((s, x) => s + x.beats.length + 1, 0)).toFixed(2) }; });
  console.log(JSON.stringify(rep));
  for (const t of ts) { await pg.evaluate(t => window.renderAt(t), +t); await pg.screenshot({ path: `${out}/s_${t}.jpg`, quality: 80 }); }
  await b.close(); srv.close();
});
