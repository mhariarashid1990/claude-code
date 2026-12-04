// Two more paper-cut lightbox scenes in the same grammar as lightbox.js (backlit sheets, deckle edges, warm rims,
// soft shadows, parallax), each driven by the narrator's word times so nothing stands still.
//  makePaperQuestions(cv, P) -> draw(t)  line 19: three questions hang down on strings, one per question, and swing
//  makePaperSky(cv, P)       -> draw(t)  line 25: a cut-paper sun and hanging stars; on "eliminated" the sun folds and the stars fall
// Abstract only: no figures, no angels.
function paperKit(cv, P, seed) {
  const W = cv.width, H = cv.height, ctx = cv.getContext('2d'), FR = 22, IW = W - 2 * FR, IH = H - 2 * FR;
  let sd = seed; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const grain = mk(256, 256); { const g = grain.getContext('2d'), im = g.createImageData(256, 256);
    for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (R() - .5) * 70; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); g.globalAlpha = .35; for (let k = 0; k < 400; k++) { g.strokeStyle = R() < .5 ? '#fff' : '#000'; g.lineWidth = .6; g.beginPath(); const x = R() * 256, y = R() * 256, a = R() * 6.28; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); g.stroke(); } }
  const tex = (c, a = .18) => { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; return c; };
  const ridge = (base, amp, n, s0) => { sd = s0; const pts = [[-40, IH + 40]]; for (let i = 0; i <= n; i++) { const x = -40 + (IW + 80) * i / n, pk = Math.sin(i * 1.7 + s0) * amp * .6 + (R() - .5) * amp; pts.push([x, base - Math.abs(pk) - (i % 3 == 1 ? amp * .5 : 0)]); } pts.push([IW + 40, IH + 40]); return pts; };
  const path = (g, pts, j = 2.2) => { g.beginPath(); pts.forEach(([x, y], i) => { const a = x + (R() - .5) * j, b = y + (R() - .5) * j; i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath(); };
  // a sheet: dark under-band, warm rim, flat colour, grain
  function sheet(w, h, draw, col, s0) { const c = mk(w, h), g = c.getContext('2d');
    sd = s0; g.save(); g.translate(0, 4); draw(g); g.fillStyle = 'rgba(0,0,0,.55)'; g.fill(); g.restore();
    sd = s0; g.save(); g.translate(0, -2.5); draw(g); g.fillStyle = P.rim; g.fill(); g.restore();
    sd = s0; draw(g); g.fillStyle = col; g.fill(); return tex(c); }
  const hills = (base, amp, n, s0, col) => { const pts = ridge(base, amp, n, s0); return sheet(IW, IH + 40, g => path(g, pts), col, s0 + 3); };
  // front frame: near-black sheet with an arched window and a scalloped edge
  const front = mk(IW, IH); { const g = front.getContext('2d'); g.fillStyle = P.front; g.fillRect(0, 0, IW, IH); g.globalCompositeOperation = 'destination-out';
    const m = 40, r = IW / 2 - m, top = Math.max(110, IH - 60 - 2 * r + r); g.beginPath(); g.moveTo(m, IH - m); g.lineTo(m, top + r * .35); g.ellipse(IW / 2, top + r * .35, r, r * .6, 0, Math.PI, 0); g.lineTo(IW - m, IH - m); g.closePath(); g.fill();
    for (let a = Math.PI; a <= 2 * Math.PI + .01; a += Math.PI / 16) { g.beginPath(); g.arc(IW / 2 + Math.cos(a) * r, top + r * .35 + Math.sin(a) * r * .6, 9, 0, 6.29); g.fill(); }
    g.globalCompositeOperation = 'source-over'; tex(front); }
  const tmp = mk(IW, IH), tg = tmp.getContext('2d');
  const cl = x => Math.max(0, Math.min(1, x)), oc = x => 1 - Math.pow(1 - x, 3), pr = (t, a, d = .5) => oc(cl((t - a) / d));
  const pulse = (t, a, d = .9) => t < a ? 0 : Math.exp(-(t - a) / d * 2.2) * cl((t - a) / .08);
  // place a piece with backlight bleeding through (trans) and a soft cast shadow
  function put(img, x, y, trans, L, LX, LY, o = {}) { const { alpha = 1, rot = 0, sc = 1, sx = 1, sy = 1, shadow = true } = o;
    tg.setTransform(1, 0, 0, 1, 0, 0); tg.clearRect(0, 0, IW, IH); tg.globalCompositeOperation = 'source-over';
    tg.translate(x + img.width / 2, y + img.height / 2); tg.rotate(rot); tg.scale(sc * sx, sc * sy); tg.drawImage(img, -img.width / 2, -img.height / 2); tg.setTransform(1, 0, 0, 1, 0, 0);
    if (trans > 0) { tg.globalCompositeOperation = 'source-atop'; const gr = tg.createRadialGradient(LX, LY, 10, LX, LY, IH * .95);
      gr.addColorStop(0, P.lightA(trans * L)); gr.addColorStop(.5, P.lightA(trans * L * .45)); gr.addColorStop(1, P.lightA(0)); tg.fillStyle = gr; tg.fillRect(0, 0, IW, IH); }
    ctx.save(); ctx.globalAlpha = alpha; if (shadow) { ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 9; ctx.shadowOffsetX = 3; } ctx.drawImage(tmp, 0, 0); ctx.restore(); }
  function begin(zoom, LX, LY, L, skyCol) { ctx.clearRect(0, 0, W, H); ctx.fillStyle = P.box; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.beginPath(); ctx.rect(FR, FR, IW, IH); ctx.clip(); ctx.translate(FR + IW / 2, FR + IH / 2); ctx.scale(zoom, zoom); ctx.translate(-IW / 2, -IH / 2);
    ctx.fillStyle = skyCol || P.sky; ctx.fillRect(-80, -80, IW + 160, IH + 160);
    const gr = ctx.createRadialGradient(LX, LY, 4, LX, LY, IH * .85); gr.addColorStop(0, P.lightA(.95 * Math.min(L, 1.6))); gr.addColorStop(.35, P.lightA(.35 * L)); gr.addColorStop(1, P.lightA(0));
    ctx.fillStyle = gr; ctx.fillRect(-80, -80, IW + 160, IH + 160); ctx.globalAlpha = .12; ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.fillRect(-80, -80, IW + 160, IH + 160); ctx.globalAlpha = 1; }
  function end(dx, dy) { ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10; ctx.drawImage(front, dx - 14, dy - 10, IW + 28, IH + 20); ctx.restore(); ctx.restore();
    const vg = ctx.createRadialGradient(W / 2, H * .45, H * .25, W / 2, H * .5, H * .78); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); ctx.fillStyle = vg; ctx.fillRect(FR, FR, IW, IH);
    ctx.strokeStyle = P.bevel; ctx.lineWidth = 2; ctx.strokeRect(FR - 1, FR - 1, IW + 2, IH + 2); }
  // a four-point cut star
  const star = (r, col, s0) => sheet(r * 2 + 12, r * 2 + 12, g => { g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 - Math.PI / 2, rr = k % 2 ? r * .38 : r; g.lineTo(r + 6 + Math.cos(a) * rr, r + 6 + Math.sin(a) * rr); } g.closePath(); }, col, s0);
  return { W, H, IW, IH, ctx, R, mk, tex, sheet, hills, put, begin, end, star, cl, oc, pr, pulse, reseed: s => sd = s };
}

function makePaperQuestions(cv, P) {
  const K = paperKit(cv, P, 31), { IW, IH, ctx, pr, pulse, cl } = K;
  const far = K.hills(IH * .55, 80, 9, 4, P.far), mid = K.hills(IH * .70, 90, 8, 12, P.mid);
  // near ground with one low mound in the middle (the grave), cypress cuts either side
  const near = K.sheet(IW, IH + 40, g => { g.beginPath(); g.moveTo(-40, IH + 40); g.lineTo(-40, IH * .86);
    for (let i = 0; i <= 40; i++) { const x = -40 + (IW + 80) * i / 40, d = (x - IW / 2) / 230; g.lineTo(x, IH * .86 - 70 * Math.exp(-d * d * 2) + Math.sin(i * 2.3) * 4); }
    g.lineTo(IW + 40, IH + 40); g.closePath();
    [[.14, 260], [.2, 190], [.82, 240], [.88, 170]].forEach(([fx, h]) => { const x = fx * IW, y = IH * .87; g.moveTo(x - 4, y); g.quadraticCurveTo(x - 34, y - h * .45, x, y - h); g.quadraticCurveTo(x + 34, y - h * .45, x + 4, y); g.closePath(); }); }, P.near, 21);
  const stars = []; K.reseed(77); for (let k = 0; k < 26; k++) stars.push({ x: K.R() * IW, y: 40 + K.R() * IH * .42, r: 5 + K.R() * 9, ph: K.R() * 6.3, c: null });
  stars.forEach((s, k) => s.c = K.star(s.r, P.rim, 300 + k));
  const moon = K.sheet(220, 220, g => { g.beginPath(); g.arc(110, 110, 92, 0, 6.29); g.arc(150, 92, 80, 0, 6.29, true); }, '#fff4d6', 5);
  // three question tags (cream paper, ink text, a red number)
  const Q = ['Who is your Lord?', 'What is your religion?', 'Who is this man?'];
  const tags = Q.map((q, k) => { const c = K.mk(470, 150), g = c.getContext('2d'); K.reseed(500 + k);
    g.beginPath(); const pts = [[8, 10], [462, 6], [466, 140], [6, 144]]; pts.forEach(([x, y], i) => { const a = x + (K.R() - .5) * 5, b = y + (K.R() - .5) * 5; i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath();
    g.fillStyle = '#f1e6cf'; g.fill(); K.tex(c, .25); g.fillStyle = '#C00000'; g.beginPath(); g.arc(58, 75, 32, 0, 6.29); g.fill();
    g.fillStyle = '#fff'; g.font = '900 36px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k + 1, 58, 77);
    g.fillStyle = '#17141a'; g.textAlign = 'left'; g.font = '800 ' + (q.length > 18 ? 33 : 38) + 'px Inter'; g.fillText(q, 106, 78);
    g.fillStyle = '#5a4d3a'; g.beginPath(); g.arc(235, 20, 7, 0, 6.29); g.fill(); return c; });
  return function draw(t) {
    const tAsk = w(19, 'ask'), tThree = w(19, 'three'), tq = [w(19, 'Who is'), w(19, 'What'), w(19, 'who is this')], tEnd = e(19);
    let L = .55 + .25 * pr(t, tAsk, 1) + tq.reduce((a, x) => a + .45 * pulse(t, x, 1.1), 0) + .06 * Math.sin(t * 5.1) * Math.sin(t * 2.3);
    const LX = IW * .5, LY = IH * .2;
    const zoom = 1.02 + .035 * cl((t - tAsk + .5) / 9) + tq.reduce((a, x) => a + .012 * pr(t, x, .6), 0);
    const px = Math.sin(t * .4) * 8 - 18 * pr(t, tq[0], 1.4) + 20 * pr(t, tq[1], 1.4) - 14 * pr(t, tq[2], 1.4), py = Math.cos(t * .33) * 4;
    K.begin(zoom, LX, LY, L);
    put0(moon, LX - 110 + px * .05, LY - 110 + py * .05, 0, L, false);
    stars.forEach((s, k) => { const tw = .55 + .45 * Math.sin(t * (1.3 + k % 5 * .4) + s.ph); ctx.save(); ctx.globalAlpha = tw; ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(s.c, s.x + px * .1, s.y + py * .1 + Math.sin(t * .8 + s.ph) * 3); ctx.restore(); });
    K.put(far, px * .25, py * .25, .55, L, LX, LY); K.put(mid, px * .5, py * .5, .25, L, LX, LY);
    // the mound glows softly (the soul waiting in Barzakh), brighter on each question
    { const gl = .25 + .2 * Math.sin(t * 2) + tq.reduce((a, x) => a + .5 * pulse(t, x, 1.4), 0), gx = IW / 2 + px * .8, gy = IH * .82;
      const g2 = ctx.createRadialGradient(gx, gy, 5, gx, gy, 260); g2.addColorStop(0, P.lightA(.55 * gl)); g2.addColorStop(1, P.lightA(0)); ctx.fillStyle = g2; ctx.fillRect(gx - 300, gy - 300, 600, 600); }
    K.put(near, px * .8, py * .8, .05, L, LX, LY);
    // tags drop on their question, then swing on their strings (damped pendulum), in front of everything but the frame
    const X = [.29, .5, .71], LEN = [330, 430, 360];
    tags.forEach((c, k) => { const a = tq[k] - .25; if (t < a) return; const u = t - a, drop = 1 - Math.exp(-u * 7) * Math.cos(u * 9);
      const ang = .22 * Math.exp(-u * .9) * Math.sin(u * 3.6 + k) + .025 * Math.sin(t * 1.3 + k * 2), len = LEN[k] * Math.min(drop, 1.08);
      const ax = X[k] * IW + px * .9, ay = -20; const bx = ax + Math.sin(ang) * len, by = ay + Math.cos(ang) * len;
      ctx.save(); ctx.strokeStyle = 'rgba(40,30,20,.85)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(bx, by); ctx.rotate(-ang); ctx.scale(.66, .66); ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12; ctx.drawImage(c, -235, -20);
      const hl = pulse(t, tq[k], 1.2); if (hl > 0) { ctx.shadowColor = 'transparent'; ctx.globalAlpha = hl * .5; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = P.lightA(1); ctx.fillRect(-235, -14, 470, 150); }
      ctx.restore(); });
    K.end(px * 1.0, py);
    function put0(img, x, y, tr, L) { ctx.save(); ctx.shadowColor = P.lightA(.9); ctx.shadowBlur = 40; ctx.drawImage(img, x, y); ctx.restore(); }
  };
}

function makePaperSky(cv, P) {
  const K = paperKit(cv, P, 53), { IW, IH, ctx, pr, pulse, cl } = K;
  const far = K.hills(IH * .66, 90, 9, 8, P.far), mid = K.hills(IH * .78, 80, 8, 16, P.mid), near = K.hills(IH * .9, 40, 12, 23, P.near);
  // the sun: four concentric cut rings + a ring of ray triangles, each its own sheet so they can peel apart
  const SR = 170, rays = K.sheet(SR * 3, SR * 3, g => { g.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, b = a + Math.PI / 16; g.moveTo(SR * 1.5 + Math.cos(a - .1) * SR * .9, SR * 1.5 + Math.sin(a - .1) * SR * .9); g.lineTo(SR * 1.5 + Math.cos(a) * SR * 1.45, SR * 1.5 + Math.sin(a) * SR * 1.45); g.lineTo(SR * 1.5 + Math.cos(a + .1) * SR * .9, SR * 1.5 + Math.sin(a + .1) * SR * .9); } }, '#e9a63a', 61);
  const rings = [1, .78, .56, .34].map((f, k) => K.sheet(SR * 2 + 12, SR * 2 + 12, g => { g.beginPath(); g.arc(SR + 6, SR + 6, SR * f, 0, 6.29); }, ['#d9822b', '#efb54a', '#f7d27a', '#fff0c4'][k], 70 + k));
  const stars = []; K.reseed(91); for (let k = 0; k < 14; k++) { const r = 12 + K.R() * 14; stars.push({ x: IW * .2 + K.R() * IW * .6, len: 170 + K.R() * IH * .25, r, ph: K.R() * 6.3, f1: K.R(), f2: K.R(), c: K.star(r, '#fff1c9', 400 + k) }); }
  const SX = IW * .5, SY = IH * .36;
  return function draw(t) {
    const tCel = w(25, 'celestial'), tSun = w(25, 'sun'), tStars = w(25, 'stars'), tEl = w(25, 'eliminated'), tHor = w(25, 'horror'), tNat = w(25, 'nature'), tUp = w(25, 'upset');
    const fold = pr(t, tEl, .9);                                                   // the sun folds shut like paper
    let L = (.75 + .5 * pulse(t, tSun, 1.2) + .3 * pulse(t, tCel, 1)) * (1 - .62 * pr(t, tEl + .2, 1.6)) + .08 * Math.sin(t * 6.7) * Math.sin(t * 2.9);
    const shake = Math.exp(-Math.max(0, t - tHor) * 3) * (t > tHor ? 9 : 0) + (t > tNat ? 4 * Math.exp(-(t - tNat) * 1.2) : 0) + (t > tUp ? 6 * Math.exp(-(t - tUp) * 2) : 0);
    const sx = Math.sin(t * 57) * shake, sy = Math.cos(t * 49) * shake, px = Math.sin(t * .45) * 8 + sx, py = Math.cos(t * .37) * 4 + sy;
    const zoom = 1.02 + .05 * cl((t - tCel + .5) / 8) - .03 * pr(t, tHor, 1);
    K.begin(zoom, SX, SY, L);
    // stars hanging on threads: they sway, twinkle on "stars", and drop when their thread is cut
    stars.forEach((s, k) => { const cut = tEl + .15 + s.f1 * 1.4, fall = t > cut ? (t - cut) : 0, ang = .08 * Math.sin(t * (1 + s.f2) + s.ph);
      const bx = s.x + px * .2 + Math.sin(ang) * s.len, by = -10 + Math.cos(ang) * s.len + 900 * fall * fall;
      if (!fall) { ctx.save(); ctx.strokeStyle = 'rgba(70,45,20,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(s.x + px * .2, -10); ctx.lineTo(bx, by - s.r); ctx.stroke(); ctx.restore(); }
      const tw = .7 + .3 * Math.sin(t * 2.2 + s.ph) + .8 * pulse(t, tStars + k * .03, 1);
      ctx.save(); ctx.translate(bx, by); ctx.rotate(fall * (s.f2 - .5) * 9 + ang); ctx.shadowColor = P.lightA(.8 * Math.min(tw, 1.2)); ctx.shadowBlur = 24 * tw; ctx.globalAlpha = 1 - cl(fall * 1.2);
      ctx.drawImage(s.c, -s.c.width / 2, -s.c.height / 2); ctx.restore(); });
    // the sun: rays turn slowly; on "sun" it swells; on "eliminated" the layers fold flat one after another and drop
    { const sw = 1 + .06 * pulse(t, tSun, 1.2), cx = SX + px * .15, cy = SY + py * .15;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * .12); const rf = 1 - pr(t, tEl - .1, .5); ctx.scale(sw * rf, sw * rf); ctx.shadowColor = P.lightA(.7); ctx.shadowBlur = 50; ctx.drawImage(rays, -SR * 1.5, -SR * 1.5); ctx.restore();
      rings.forEach((c, k) => { const st = tEl + k * .18, u = pr(t, st, .55), dropY = t > st + .5 ? 700 * Math.pow(t - st - .5, 2) : 0;
        ctx.save(); ctx.translate(cx, cy + dropY); ctx.rotate(Math.sin(t * .5 + k) * .03 + u * (k % 2 ? .3 : -.3)); ctx.scale(sw, sw * Math.max(.02, 1 - u));
        ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; ctx.globalAlpha = 1 - cl(dropY / 500); ctx.drawImage(c, -c.width / 2, -c.height / 2); ctx.restore(); }); }
    // the land trembles on "horror" and heaves on "nature ... upset"
    const heave = (d) => Math.sin(t * 3.1 + d * 4) * 10 * pr(t, tNat, .8) * d;
    K.put(far, px * .3, py * .3 + heave(.4), .5, L, SX, SY, { rot: .012 * pr(t, tUp, .6) * Math.sin(t * 2) });
    K.put(mid, px * .55, py * .55 + heave(.7), .2, L, SX, SY, { rot: -.018 * pr(t, tUp, .6) * Math.sin(t * 2.4) });
    K.put(near, px * .85, py * .85 + heave(1), .05, L, SX, SY);
    K.end(px, py);
  };
}
