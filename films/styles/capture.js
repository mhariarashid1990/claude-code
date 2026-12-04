// Film a style page frame by frame: node capture.js <page.html> <out.mp4> [seconds] [fps]
// Each page defines window.ready (a promise) and window.renderAt(t): it draws the frame at time t.
const http = require('http'), fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const { chromium } = require('playwright');
const [page_, out, secs = '4', fps = '30'] = process.argv.slice(2);
const root = __dirname, W = 540, H = 960;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, async () => {
  const port = srv.address().port;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const pg = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  pg.on('pageerror', e => console.error('PAGE ERROR', e.message));
  await pg.goto(`http://localhost:${port}/${page_}`);
  await pg.evaluate(() => window.ready);
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', fps, '-i', '-', '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n = Math.round(+secs * +fps);
  for (let i = 0; i < n; i++) {
    await pg.evaluate(t => window.renderAt(t), i / +fps);
    ff.stdin.write(await pg.screenshot({ type: 'jpeg', quality: 92 }));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  await browser.close(); srv.close(); console.log(`wrote ${out} (${n} frames)`);
});
