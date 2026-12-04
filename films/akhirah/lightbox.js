// Paper-cut lightbox panel (lemo-opuscar style 25 grammar, in Canvas2D): a shallow box of 6 cut-paper sheets lit from
// behind, deckle edges, a warm rim on each sheet's top edge, a dark band on its bottom edge, soft shadows cast onto the
// sheets behind, backlight glowing through the translucent back sheets. Abstract only: sky, rings of sound, mountains,
// landmarks, flakes. Beats come from the same word times as the film (w(i,'word')).
// makeLightbox(canvas, palette, react) -> draw(t)
function makeLightbox(cv, P, react) {
  const W = cv.width, H = cv.height, ctx = cv.getContext('2d');
  const FR = 26, IW = W - 2 * FR, IH = H - 2 * FR;            // frame thickness, inner paper area
  let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  // paper grain texture
  const grain = mk(256, 256); { const g = grain.getContext('2d'), im = g.createImageData(256, 256);
    for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (R() - .5) * 70; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); g.globalAlpha = .35; for (let k = 0; k < 400; k++) { g.strokeStyle = R() < .5 ? '#fff' : '#000'; g.lineWidth = .6; g.beginPath(); const x = R() * 256, y = R() * 256, a = R() * 6.28; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); g.stroke(); } }
  // jagged (hand-cut / deckle) ridge path across the sheet
  function ridge(base, amp, n, seed0) { sd = seed0; const pts = [[-20, H]]; let y = base;
    for (let i = 0; i <= n; i++) { const x = -20 + (IW + 40) * i / n; const peak = Math.sin(i * 1.7 + seed0) * amp * .6 + (R() - .5) * amp; pts.push([x, base - Math.abs(peak) - (i % 3 == 1 ? amp * .5 : 0)]); }
    pts.push([IW + 20, H]); return pts; }
  function deckle(g, pts) { g.beginPath(); pts.forEach(([x, y], i) => { const jx = x + (R() - .5) * 2.2, jy = y + (R() - .5) * 2.2; i ? g.lineTo(jx, jy) : g.moveTo(jx, jy); });
    // subdivide edges with small tears
    g.closePath(); }
  function finish(c, col) { // fill a sheet: flat colour + grain + warm top rim + dark bottom shade
    const g = c.getContext('2d');
    g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = .18; g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, c.width, c.height);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; return c; }
  function sheet(pathFn, col, seedN) { // returns {c, rim}
    const c = mk(IW, IH), g = c.getContext('2d'); sd = seedN;
    // bottom dark band = same shape shifted down in dark, then the sheet, then warm rim = shape shifted up, clipped
    g.save(); g.translate(0, 4); pathFn(g); g.fillStyle = 'rgba(0,0,0,.55)'; g.fill(); g.restore();
    sd = seedN; g.save(); g.translate(0, -2.5); pathFn(g); g.fillStyle = P.rim; g.fill(); g.restore();
    sd = seedN; pathFn(g); g.fillStyle = col; g.fill();
    return finish(c, col);
  }
  // ---- sheets ----
  const farPts = ridge(IH * .58, 90, 9, 3), midPts = ridge(IH * .74, 110, 7, 11), nearPts = ridge(IH * .88, 46, 12, 19);
  const SH = {
    far: sheet(g => deckle(g, farPts), P.far, 5),
    near: sheet(g => deckle(g, nearPts), P.near, 9),
  };
  // mid mountains, cut into jittered tiles so they can break into flakes on "flying"
  const midC = sheet(g => deckle(g, midPts), P.mid, 7), tiles = [];
  { sd = 99; const nx = 9, ny = 6, x0 = -20, x1 = IW + 20, y0 = IH * .74 - 170, y1 = IH + 10, V = [];
    for (let j = 0; j <= ny; j++) { V.push([]); for (let i = 0; i <= nx; i++) { const ex = i == 0 || i == nx, ey = j == 0 || j == ny;
      V[j].push([x0 + (x1 - x0) * i / nx + (ex ? 0 : (R() - .5) * 46), y0 + (y1 - y0) * j / ny + (ey ? 0 : (R() - .5) * 34)]); } }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const q = [V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]], xs = q.map(p => p[0]), ys = q.map(p => p[1]);
      const bx = Math.floor(Math.min(...xs)) - 2, by = Math.floor(Math.min(...ys)) - 2, bw = Math.ceil(Math.max(...xs)) - bx + 4, bh = Math.ceil(Math.max(...ys)) - by + 4;
      const c = mk(bw, bh), g = c.getContext('2d'); g.beginPath(); q.forEach(([x, y], k) => k ? g.lineTo(x - bx, y - by) : g.moveTo(x - bx, y - by)); g.closePath(); g.clip();
      g.drawImage(midC, -bx, -by); tiles.push({ c, bx, by, cx: bx + bw / 2, cy: by + bh / 2, r1: R(), r2: R(), r3: R() }); } }
  // landmarks: five abstract cut silhouettes (towers, a dome, an arch, a spire), each its own piece
  const LM = []; { const base = IH * .80, defs = [[.12, 'tower'], [.30, 'dome'], [.5, 'spire'], [.68, 'arch'], [.86, 'tower2']];
    defs.forEach(([fx, kind], k) => { const c = mk(150, 300), g = c.getContext('2d'); sd = 40 + k; g.translate(75, 290);
      g.beginPath();
      if (kind == 'tower') { g.rect(-22, -200, 44, 200); g.rect(-30, -210, 60, 14); }
      if (kind == 'tower2') { g.rect(-18, -240, 36, 240); g.moveTo(-26, -240); g.lineTo(0, -275); g.lineTo(26, -240); }
      if (kind == 'dome') { g.rect(-55, -110, 110, 110); g.moveTo(-50, -110); g.arc(0, -110, 50, Math.PI, 0); g.rect(-3, -185, 6, 26); }
      if (kind == 'spire') { g.moveTo(-14, 0); g.lineTo(-14, -190); g.lineTo(0, -262); g.lineTo(14, -190); g.lineTo(14, 0); }
      if (kind == 'arch') { g.moveTo(-60, 0); g.lineTo(-60, -120); g.arc(0, -120, 60, Math.PI, 0); g.lineTo(60, 0); g.lineTo(32, 0); g.lineTo(32, -110); g.arc(0, -110, 32, 0, Math.PI, true); g.lineTo(-32, 0); g.closePath(); }
      g.fillStyle = P.land; g.fill('evenodd');
      // lit windows burning through the cut (emissive holes)
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
      if (kind == 'tower' || kind == 'tower2') for (let y = -180; y < -30; y += 42) g.fillRect(-5, y, 10, 18);
      if (kind == 'dome') { g.fillRect(-30, -80, 12, 22); g.fillRect(18, -80, 12, 22); }
      g.globalCompositeOperation = 'source-over';
      finish(c); LM.push({ c, x: fx * IW - 75, y: base - 290 + (k % 2 ? 14 : 0), k }); }); }
  // front frame sheet: almost black, an arched window cut in it (box framing from inside)
  const front = mk(IW, IH); { const g = front.getContext('2d'); g.fillStyle = P.front; g.fillRect(0, 0, IW, IH);
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); const m = 34, top = 120;
    g.moveTo(m, IH - m); g.lineTo(m, top + (IW / 2 - m)); g.arc(IW / 2, top + (IW / 2 - m), IW / 2 - m, Math.PI, 0); g.lineTo(IW - m, IH - m); g.closePath(); g.fill();
    // scalloped inner edge (cut ornament)
    for (let a = Math.PI; a <= 2 * Math.PI + .01; a += Math.PI / 14) { g.beginPath(); g.arc(IW / 2 + Math.cos(a) * (IW / 2 - m), top + (IW / 2 - m) + Math.sin(a) * (IW / 2 - m), 9, 0, 6.29); g.fill(); }
    g.globalCompositeOperation = 'source-over'; finish(front); }
  const tmp = mk(IW, IH), tg = tmp.getContext('2d');
  const LX = IW / 2, LY = IH * .2;                                     // light source = the trumpet, high in the sky
  const cl = x => Math.max(0, Math.min(1, x)), oc = x => 1 - Math.pow(1 - x, 3), pr = (t, a, d = .5) => oc(cl((t - a) / d));
  const pulse = (t, a, d = .9) => t < a ? 0 : Math.exp(-(t - a) / d * 2.2) * cl((t - a) / .08);
  // draw one sheet with backlight through it and a soft shadow onto the sheets behind
  function put(g, img, x, y, trans, L, shadow = true, alpha = 1, rot = 0, sc = 1) {
    tg.setTransform(1, 0, 0, 1, 0, 0); tg.clearRect(0, 0, IW, IH); tg.globalCompositeOperation = 'source-over';
    tg.translate(x + img.width / 2, y + img.height / 2); tg.rotate(rot); tg.scale(sc, sc); tg.drawImage(img, -img.width / 2, -img.height / 2); tg.setTransform(1, 0, 0, 1, 0, 0);
    if (trans > 0) { tg.globalCompositeOperation = 'source-atop'; const gr = tg.createRadialGradient(LX, LY, 10, LX, LY, IH * .95);
      gr.addColorStop(0, P.lightA(trans * L)); gr.addColorStop(.5, P.lightA(trans * L * .45)); gr.addColorStop(1, P.lightA(0)); tg.fillStyle = gr; tg.fillRect(0, 0, IW, IH); }
    g.save(); g.globalAlpha = alpha; if (shadow) { g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 22; g.shadowOffsetY = 9; g.shadowOffsetX = 3; }
    g.drawImage(tmp, 0, 0); g.restore();
  }
  return function draw(t) {
    // beats (same word times as the film)
    const tOn = w(22, 'angel') - .2, tBlow = w(22, 'blow'), tTwo = w(22, 'two'), tTimes = w(22, 'times'), tFirst = w(23, 'first'),
      tAll = w(23, 'all living'), tDie = w(23, 'die'), tLand = w(23, 'landmarks'), tVan = w(23, 'vanish'), tMtn = w(23, 'Mountains'), tFly = w(23, 'flying');
    // light level: the lamp turns on, two swells for "two times", a burst on the first trumpet, then it dims as all die
    let L = .35 + .65 * pr(t, tOn, 1.0);
    L += .55 * pulse(t, tTwo) + .55 * pulse(t, tTimes) + 1.1 * pulse(t, tFirst, 1.3);
    L *= 1 - .5 * pr(t, tAll, 1.4);
    L *= 1 + .06 * Math.sin(7.3 * t) * Math.sin(3.1 * t) * (t > tDie ? 2.2 : 1);
    // parallax: a slow drift; in the art-directed version every beat also nudges the stack (near sheets move most)
    let px = Math.sin(t * .35) * 5, py = 0, zoom = 1;
    if (react) { px += 14 * pr(t, tBlow, 1.2) - 22 * pr(t, tFirst, .9) + 16 * pr(t, tLand, 1.4) - 10 * pr(t, tMtn, 1.2);
      py += -10 * pr(t, tFirst, .9) + 8 * pr(t, tAll, 1.4); zoom = 1 + .035 * pr(t, tFirst, .8) + .02 * pr(t, tMtn, 1.5); }
    const shake = (t > tFirst && t < tFirst + .9) ? Math.exp(-(t - tFirst) * 4) * 7 : 0, sx = Math.sin(t * 61) * shake, sy = Math.cos(t * 53) * shake;
    const off = d => [px * d + sx * d, py * d + sy * d];
    ctx.clearRect(0, 0, W, H);
    // frame (lamp box): dark lining with a warm inner bevel
    ctx.fillStyle = P.box; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.beginPath(); ctx.rect(FR, FR, IW, IH); ctx.clip(); ctx.translate(FR + IW / 2, FR + IH / 2); ctx.scale(zoom, zoom); ctx.translate(-IW / 2, -IH / 2);
    // sky panel: brightest, most translucent; the light source glows in it
    ctx.fillStyle = P.sky; ctx.fillRect(-60, -60, IW + 120, IH + 120);
    let gr = ctx.createRadialGradient(LX, LY, 4, LX, LY, IH * .85); gr.addColorStop(0, P.lightA(.95 * Math.min(L, 1.6))); gr.addColorStop(.35, P.lightA(.35 * L)); gr.addColorStop(1, P.lightA(0));
    ctx.fillStyle = gr; ctx.fillRect(-60, -60, IW + 120, IH + 120);
    ctx.globalAlpha = .12; ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.fillRect(-60, -60, IW + 120, IH + 120); ctx.globalAlpha = 1;
    // rings of sound from above (emissive cut lines), expanding from "blow", strong on "two" / "times" / first trumpet
    { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const o = off(.08);
      for (let k = 0; k < 6; k++) { const age = (t - tBlow) * .55 - k * .17; if (age <= 0) continue; const a = age % 1, r = 30 + a * IH * .95;
        const amp = (1 - a) * (.35 + .5 * pulse(t, tTwo) + .5 * pulse(t, tTimes) + .9 * pulse(t, tFirst)) * (1 - .6 * pr(t, tAll, 1.4));
        ctx.strokeStyle = P.ringA(amp); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(LX + o[0], LY + o[1], r, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore(); }
    // far range
    let o = off(.25); put(ctx, SH.far.c ?? SH.far, o[0], o[1], .55, L);
    // landmarks: slide down out of the box one by one between "landmarks" and "vanish"
    o = off(.45); LM.forEach(p => { const a = tLand + p.k * ((tVan + .4 - tLand) / 5), u = pr(t, a, .55); if (u >= 1) return;
      put(ctx, p.c, p.x + o[0], p.y + o[1] + u * 300, .3, L * (1 - u), true, 1 - u * .6, (p.k % 2 ? 1 : -1) * u * .25); });
    // mid range: on "Mountains" it lifts, on "flying" the tiles break away as flakes
    o = off(.6); const lift = pr(t, tMtn, .8) * 26;
    if (t < tFly - .1) put(ctx, midC, o[0], o[1] - lift, .18, L); else tiles.forEach(f => { const st = tFly - .1 + f.r1 * .9, u = cl((t - st) / 2.2); const fly = u * u;
      const dx = (f.cx - IW / 2) * .6 * fly + (f.r2 - .5) * 160 * fly, dy = -lift - (380 + f.r3 * 300) * fly, rot = (f.r2 - .5) * 3.2 * fly;
      put(ctx, f.c, f.bx + o[0] + dx, f.by + o[1] + dy, .18, L, fly > .02, 1 - .5 * fly, rot, 1 - .35 * fly); });
    // near hills and front frame (opaque, nearly black: no light through them)
    o = off(.8); put(ctx, SH.near.c ?? SH.near, o[0], o[1], .05, L);
    o = off(1); ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10; ctx.drawImage(front, o[0] - 12, o[1] - 8, IW + 24, IH + 16); ctx.restore();
    // lens: gentle vignette
    ctx.restore();
    const vg = ctx.createRadialGradient(W / 2, H * .45, H * .25, W / 2, H * .5, H * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)');
    ctx.fillStyle = vg; ctx.fillRect(FR, FR, IW, IH);
    // frame bevel
    ctx.strokeStyle = P.bevel; ctx.lineWidth = 2; ctx.strokeRect(FR - 1, FR - 1, IW + 2, IH + 2);
    return L;
  };
}
// palettes
const LB_PAL = {
  // A: the lightbox as it comes (the style's own cool night ladder with amber light)
  A: { sky: '#7d93c9', far: '#5a74ad', mid: '#334a7e', near: '#17213f', land: '#22305a', front: '#0a0f22', rim: '#f6c27a', box: '#2a1f17', bevel: 'rgba(255,214,150,.35)',
       lightA: a => `rgba(255,184,98,${Math.max(0, Math.min(1, a)).toFixed(3)})`, ringA: a => `rgba(255,214,150,${Math.max(0, Math.min(1, a)).toFixed(3)})` },
  // B: house colours carried into the paper: gold-lit back sheets, red mid sheets, near-black front, white-gold rings
  B: { sky: '#caa15a', far: '#b5651f', mid: '#8a1712', near: '#3a0907', land: '#5c0c09', front: '#0b0a0c', rim: '#ffd98a', box: '#0f0d10', bevel: 'rgba(226,184,79,.45)',
       lightA: a => `rgba(255,210,122,${Math.max(0, Math.min(1, a)).toFixed(3)})`, ringA: a => `rgba(255,240,205,${Math.max(0, Math.min(1, a)).toFixed(3)})` },
};
