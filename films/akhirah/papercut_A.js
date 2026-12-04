// Agent A paper-cut lightbox scenes (same grammar as papercut2.js; built on paperKit). Abstract only.
//  makePaperWorld(cv, P)       line 12  the world is temporary, a test, a preparation for the next life, and it will end
//  makePaperBarrier(cv, P)     line 16  the soul (a small light) enters Barzakh, a barrier; the second phase; the waiting period
//  makePaperUniverseEnd(cv, P) line 28  the whole universe, then it comes to an end layer by layer; one calm beam remains

// small helper: a cut-paper label tag (cream card, ink text)
function paperTag(K, txt, size = 30, seed = 1) {
  const g0 = document.createElement('canvas').getContext('2d'); g0.font = `800 ${size}px Inter`;
  const tw = g0.measureText(txt).width + size * 1.4, th = size * 1.9, c = K.mk(Math.ceil(tw) + 12, Math.ceil(th) + 12), g = c.getContext('2d');
  K.reseed(seed); g.beginPath(); [[6, 7], [tw + 6, 5], [tw + 7, th + 6], [5, th + 7]].forEach(([x, y], i) => { const a = x + (K.R() - .5) * 4, b = y + (K.R() - .5) * 4; i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath();
  g.fillStyle = '#f1e6cf'; g.fill(); K.tex(c, .25); g.fillStyle = '#17141a'; g.font = `800 ${size}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(txt, c.width / 2, c.height / 2 + 2); return c;
}

function makePaperWorld(cv, P) {
  const K = paperKit(cv, P, 211), { IW, IH, ctx, pr, pulse, cl } = K;
  const far = K.hills(IH * .60, 70, 9, 31, P.far), mid = K.hills(IH * .74, 80, 8, 37, P.mid), near = K.hills(IH * .90, 36, 12, 41, P.near);
  // the globe: a disc with cut-paper continents on a wide strip that turns behind a circular window
  const GR = 190, GX = IW * .34, GY = IH * .42;
  const strip = K.mk(GR * 6, GR * 2); { const g = strip.getContext('2d'); K.reseed(55);
    for (let k = 0; k < 11; k++) { const x = K.R() * GR * 6, y = GR * .3 + K.R() * GR * 1.4, rx = 40 + K.R() * 90, ry = 30 + K.R() * 60;
      g.beginPath(); for (let a = 0; a < 6.3; a += .3) { const rr = 1 + (K.R() - .5) * .35; g.lineTo(x + Math.cos(a) * rx * rr, y + Math.sin(a) * ry * rr); } g.closePath();
      g.fillStyle = k % 3 ? '#8a1712' : '#b5651f'; g.fill(); g.strokeStyle = P.rim; g.lineWidth = 2; g.stroke(); }
    K.tex(strip, .25); }
  // stepping stones (the test) curving from the front towards the doorway on the horizon
  const STONES = [[.16, .93, 70], [.30, .88, 62], [.43, .835, 54], [.54, .79, 46], [.63, .755, 40]];
  const stones = STONES.map((s, k) => K.sheet(s[2] * 2 + 12, s[2] * .7 + 12, g => { g.beginPath(); g.ellipse(s[2] + 6, s[2] * .35 + 6, s[2], s[2] * .35, 0, 0, 6.29); }, '#5c0c09', 600 + k));
  const DX = IW * .72, DY = IH * .70;                                                    // the doorway
  const tagTest = paperTag(K, 'A TEST', 30, 7), tagNext = paperTag(K, 'THE NEXT LIFE', 28, 9);
  const stars = []; K.reseed(91); for (let k = 0; k < 18; k++) { const r = 6 + K.R() * 8; stars.push({ x: IW * .2 + K.R() * IW * .6, y: 150 + K.R() * IH * .25, ph: K.R() * 6.3, c: K.star(r, P.rim, 700 + k) }); }
  return function draw(t) {
    const tTemp = w(12, 'temporary'), tTest = w(12, 'test'), tTrial = w(12, 'trial'), tMan = w(12, 'mankind'), tPrep = w(12, 'preparation'), tNext = w(12, 'next'), tLife = w(12, 'life.'),
      tDay = w(12, 'one day'), tCome = w(12, 'come'), tEnd = w(12, 'end.');
    const endU = pr(t, tCome - .1, 1.1);                                                   // the world comes to an end
    const flick = t > tTemp && t < tTemp + 1.2 ? .5 + .5 * Math.abs(Math.sin((t - tTemp) * 22)) * (1 - (t - tTemp) / 1.2) + .5 * (t - tTemp) / 1.2 : 1;
    const door = pr(t, tPrep - .1, .9), doorL = door * (1 + .6 * pulse(t, tNext, 1.2) + .2 * Math.sin(t * 3));
    let L = (.7 + .2 * Math.sin(t * 1.3) * Math.sin(t * .7) + .35 * pulse(t, tTest, 1)) * (1 - .45 * endU);
    const zoom = 1.02 + .05 * cl((t - 71.6) / 9) + .02 * pr(t, tPrep, .8), px = Math.sin(t * .42) * 9 - 16 * pr(t, tPrep, 1.5), py = Math.cos(t * .31) * 4;
    K.begin(zoom, IW * .5, IH * .22, L);
    stars.forEach((s, k) => { ctx.save(); ctx.globalAlpha = (.5 + .5 * Math.sin(t * (1.1 + k % 4 * .35) + s.ph)) * (1 - endU * .7); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(s.c, s.x + px * .1, s.y + py * .1); ctx.restore(); });
    // the globe turns; on "temporary" it flickers thin; at the end it folds flat and sinks behind the hills
    { const cx = GX + px * .2, cy = GY + py * .2 + endU * 260, sy = Math.max(.03, 1 - endU * .97), a = flick * (1 - .5 * endU);
      ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, cy); ctx.scale(1, sy); ctx.shadowColor = P.lightA(.6); ctx.shadowBlur = 40;
      ctx.beginPath(); ctx.arc(0, 0, GR, 0, 6.29); ctx.fillStyle = '#caa15a'; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.save(); ctx.clip();
      const off = (t * 38) % (GR * 6); ctx.drawImage(strip, -GR - off, -GR); ctx.drawImage(strip, -GR - off + GR * 6, -GR);
      const sh = ctx.createRadialGradient(-GR * .35, -GR * .4, GR * .1, 0, 0, GR * 1.05); sh.addColorStop(0, 'rgba(255,240,200,.35)'); sh.addColorStop(.6, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.55)'); ctx.fillStyle = sh; ctx.fillRect(-GR, -GR, GR * 2, GR * 2);
      ctx.restore(); ctx.strokeStyle = P.rim; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, GR, 0, 6.29); ctx.stroke(); ctx.restore(); }
    K.put(far, px * .3, py * .3 + endU * 120, .5, L, IW * .5, IH * .22);
    // the doorway of light opens on the horizon ("preparation for the next life") and stays when the world ends
    if (door > 0) { const hw = 70 * door, hh = 230, bx = DX + px * .45, by = DY + py * .45;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createRadialGradient(bx, by - hh * .5, 10, bx, by - hh * .5, 420); gl.addColorStop(0, P.lightA(.7 * doorL)); gl.addColorStop(1, P.lightA(0)); ctx.fillStyle = gl; ctx.fillRect(bx - 450, by - hh - 400, 900, 900); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.moveTo(bx - hw, by); ctx.lineTo(bx - hw, by - hh + hw); ctx.arc(bx, by - hh + hw, hw, Math.PI, 0); ctx.lineTo(bx + hw, by); ctx.closePath();
      ctx.fillStyle = '#fff6dc'; ctx.shadowColor = P.lightA(1); ctx.shadowBlur = 50 * doorL; ctx.fill(); ctx.restore();
      // rays from the doorway
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .22 + Math.sin(t * .6 + k) * .03;
        ctx.strokeStyle = P.lightA(.18 * doorL); ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(bx, by - hh * .55); ctx.lineTo(bx + Math.cos(a) * 520, by - hh * .55 + Math.sin(a) * 520); ctx.stroke(); } ctx.restore(); }
    K.put(mid, px * .55, py * .55 + endU * 220, .22, L, IW * .5, IH * .22, { rot: endU * .02 });
    // stepping stones light up one by one across "test ... trial for mankind"
    STONES.forEach((s, k) => { const a = tTest + k * ((tMan + .3 - tTest) / 5), u = pr(t, a, .35), hov = Math.sin(t * 2 + k) * 3;
      const x = s[0] * IW + px * (.6 + k * .05) - s[2] - 6, y = s[1] * IH + py * .7 - s[2] * .35 - 6 + hov + endU * 260 * (1 - k * .1);
      if (u > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g2 = ctx.createRadialGradient(x + s[2] + 6, y + s[2] * .35, 4, x + s[2] + 6, y + s[2] * .35, s[2] * 1.8); g2.addColorStop(0, P.lightA(.6 * u * (1 - endU))); g2.addColorStop(1, P.lightA(0)); ctx.fillStyle = g2; ctx.fillRect(x - s[2], y - s[2], s[2] * 4, s[2] * 3); ctx.restore(); }
      ctx.save(); ctx.globalAlpha = .55 + .45 * u; ctx.translate(0, -8 * u); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 8 + 8 * u; ctx.drawImage(stones[k], x, y);
      if (u > 0) { ctx.globalAlpha = u * .55; ctx.globalCompositeOperation = 'source-atop'; } ctx.restore(); });
    K.put(near, px * .85, py * .85 + endU * 340, .05, L, IW * .5, IH * .22);
    // sparing labels: "A TEST" hangs in on "test"; "THE NEXT LIFE" over the doorway
    const tag = (c, a, x, y, sw) => { if (t < a) return; const u = t - a, dr = Math.min(1, 1 - Math.exp(-u * 6) * Math.cos(u * 8)), ang = .12 * Math.exp(-u * 1.2) * Math.sin(u * 4) + .02 * Math.sin(t * 1.4 + sw);
      const ln = 120 * dr, bx = x + Math.sin(ang) * ln, by = -20 + y * dr * 0 + Math.cos(ang) * (y);
      ctx.save(); ctx.strokeStyle = 'rgba(40,30,20,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, -20); ctx.lineTo(bx, by * dr); ctx.stroke(); ctx.translate(bx, by * dr); ctx.rotate(-ang);
      ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 10; ctx.globalAlpha = 1 - endU * .8; ctx.drawImage(c, -c.width / 2, 0); ctx.restore(); };
    tag(tagTest, tTest - .15, IW * .40 + px * .9, 300, 1);
    tag(tagNext, tNext - .2, DX + px * .9, 270, 2);
    K.end(px, py);
  };
}

function makePaperBarrier(cv, P) {
  const K = paperKit(cv, P, 307), { IW, IH, ctx, pr, pulse, cl } = K;
  const far = K.hills(IH * .62, 80, 9, 51, P.far), mid = K.hills(IH * .76, 70, 8, 57, P.mid);
  const near = K.sheet(IW, IH + 40, g => { g.beginPath(); g.moveTo(-40, IH + 40); for (let i = 0; i <= 30; i++) g.lineTo(-40 + (IW + 80) * i / 30, IH * .87 + Math.sin(i * 1.9) * 6); g.lineTo(IW + 40, IH + 40); g.closePath(); }, P.near, 61);
  // the veil: three tall translucent curtain sheets with ragged lower edges
  const VX = IW * .56, VW = 230;
  const veils = [0, 1, 2].map(k => K.sheet(VW + 20, IH, g => { g.beginPath(); g.moveTo(10, 0); g.lineTo(VW + 10, 0);
    for (let i = 0; i <= 14; i++) { const x = VW + 10 - VW * i / 14; g.lineTo(x, IH * (.74 + k * .03) + Math.sin(i * 2.1 + k) * 14 + (K.R() - .5) * 10); } g.closePath(); }, ['#f3d79a', '#e7b866', '#d7963f'][k], 80 + k));
  // three paper markers on the path: this life, Barzakh, the Hereafter
  const MK = [[.24, 'THIS LIFE'], [.5, 'BARZAKH'], [.76, 'AKHIRAH']].map(([fx, lab], k) => ({ x: fx * IW, lab: paperTag(K, lab, 24, 30 + k),
    c: K.sheet(70, 70, g => { g.beginPath(); g.arc(35, 35, 26, 0, 6.29); }, k == 1 ? '#C00000' : '#5c0c09', 90 + k) }));
  const stars = []; K.reseed(17); for (let k = 0; k < 30; k++) stars.push({ a: K.R() * 6.3, r: 220 + K.R() * 420, s: 5 + K.R() * 7, ph: K.R() * 6.3 }); stars.forEach((s, k) => s.c = K.star(s.s, P.rim, 900 + k));
  return function draw(t) {
    const tSoul = w(16, 'soul'), tEnt = w(16, 'enters'), tBz = w(16, 'Barzakh'), tBar = w(16, 'barrier'), tSec = w(16, 'second'), tPh = w(16, 'phase'), tWait = w(16, 'waiting'),
      tDeath = w(16, 'death'), tRes = w(16, 'resurrection');
    const breathe = .5 + .5 * Math.sin((t - tWait) * 1.6);
    let L = .6 + .25 * pr(t, tBz, 1) + .3 * pulse(t, tBar, 1.1) + (t > tWait ? .18 * breathe : .06 * Math.sin(t * 2.3));
    const LX = VX, LY = IH * .28, zoom = 1.02 + .04 * cl((t - 100.6) / 8), px = Math.sin(t * .4) * 8 - 10 * pr(t, tSec, 1.2), py = Math.cos(t * .33) * 4;
    K.begin(zoom, LX, LY, L);
    // star field turning slowly around the light (faster feel once "waiting" begins)
    const rot = (t - 100) * .03 + .04 * pr(t, tWait, 2) * (t - tWait);
    stars.forEach((s, k) => { const a = s.a + rot, x = LX + Math.cos(a) * s.r * 1.2 + px * .1, y = LY + Math.sin(a) * s.r * .55 + py * .1; if (y > IH * .6) return;
      ctx.save(); ctx.globalAlpha = .45 + .45 * Math.sin(t * 1.7 + s.ph); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(s.c, x, y); ctx.restore(); });
    K.put(far, px * .25, py * .25, .5, L, LX, LY);
    // the veil drops on "barrier" (overshoot), then sways; light glows through it
    const vd = t < tBar - .1 ? 0 : 1 - Math.exp(-(t - tBar + .1) * 6) * Math.cos((t - tBar + .1) * 9);
    const vy = -IH + IH * Math.min(1.04, vd);
    veils.forEach((c, k) => { const sway = Math.sin(t * (.9 + k * .3) + k) * 6, x = VX - VW / 2 + (k - 1) * 70 + px * (.35 + k * .08) + sway;
      K.put(c, x - 10, vy + py * .4 - k * 18, .7 - k * .15, L, LX, LY, { alpha: .82, rot: sway * .002 }); });
    // the soul: a small light drifting in from the left, settling behind the veil and breathing there
    { const ar = pr(t, tSoul - .3, tBz - tSoul + .6), sx = lerp(IW * .12, VX, ar) + px * .5, sy = lerp(IH * .55, IH * .5, ar) + Math.sin(t * 1.9) * 10 + py * .5;
      const behind = vd > .6, r0 = 18 + 4 * Math.sin(t * 3) + 6 * (t > tWait ? breathe : 0);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, r0 * 6); g.addColorStop(0, `rgba(255,250,235,${behind ? .55 : .95})`); g.addColorStop(.25, P.lightA(behind ? .35 : .6)); g.addColorStop(1, P.lightA(0));
      ctx.fillStyle = g; ctx.fillRect(sx - r0 * 6, sy - r0 * 6, r0 * 12, r0 * 12); ctx.restore();
      // a faint trail behind it while it travels
      if (ar < 1) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 1; k < 8; k++) { const a2 = Math.max(0, ar - k * .04), tx = lerp(IW * .12, VX, a2) + px * .5, ty = lerp(IH * .55, IH * .5, a2) + py * .5;
        ctx.fillStyle = P.lightA(.12 * (1 - k / 8)); ctx.beginPath(); ctx.arc(tx, ty, r0 * (1 - k / 10), 0, 6.29); ctx.fill(); } ctx.restore(); } }
    K.put(mid, px * .55, py * .55, .2, L, LX, LY);
    K.put(near, px * .85, py * .85, .05, L, LX, LY);
    // the path and its three markers appear on "second phase"; the second one lights; death / resurrection pulse the ends
    { const pu = pr(t, tSec - .4, .6), y = IH * .80 + py * .9;
      if (pu > 0) { ctx.save(); ctx.globalAlpha = pu; ctx.strokeStyle = 'rgba(255,230,180,.75)'; ctx.lineWidth = 3; ctx.setLineDash([3, 10]); ctx.beginPath(); ctx.moveTo(MK[0].x + px * .9, y); ctx.lineTo(MK[0].x + (MK[2].x - MK[0].x) * pu + px * .9, y); ctx.stroke(); ctx.restore(); }
      MK.forEach((m, k) => { const a = tSec - .4 + k * .15, u = pr(t, a, .45); if (u <= 0) return; const x = m.x + px * .9, glow = k == 1 ? pr(t, tSec, .5) * (.8 + .2 * Math.sin(t * 3)) : k == 0 ? .5 * pulse(t, tDeath, 1) : .6 * pulse(t, tRes, 1.2) + .15 * pr(t, tRes, 1);
        if (glow > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 4, x, y, 110); g.addColorStop(0, P.lightA(.8 * glow)); g.addColorStop(1, P.lightA(0)); ctx.fillStyle = g; ctx.fillRect(x - 120, y - 120, 240, 240); ctx.restore(); }
        ctx.save(); ctx.globalAlpha = u; ctx.translate(x, y - (1 - u) * 30); const sc = k == 1 ? 1 + .25 * pr(t, tSec, .5) : 1; ctx.scale(sc, sc); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 7;
        ctx.drawImage(m.c, -35, -35); ctx.shadowColor = 'transparent'; ctx.globalAlpha = u * (k == 1 ? 1 : .8); ctx.drawImage(m.lab, -m.lab.width / 2, 34); ctx.restore(); }); }
    K.end(px, py);
  };
}

function makePaperUniverseEnd(cv, P) {
  const K = paperKit(cv, P, 401), { IW, IH, ctx, pr, pulse, cl } = K;
  const far = K.hills(IH * .70, 80, 9, 71, P.far), mid = K.hills(IH * .80, 70, 8, 77, P.mid), near = K.hills(IH * .91, 34, 12, 83, P.near);
  const SUN = K.sheet(260, 260, g => { g.beginPath(); g.arc(130, 130, 96, 0, 6.29); }, '#efb54a', 11);
  const PL = [[.66, .30, 58, '#b5651f', 1], [.78, .48, 34, '#8a1712', 0], [.48, .22, 26, '#d9822b', 0], [.84, .24, 20, '#fff0c4', 0]].map(([fx, fy, r, col, ring], k) => ({ fx, fy, r, ring,
    c: K.sheet(r * 4 + 12, r * 2.4 + 12, g => { g.beginPath(); g.arc(r * 2 + 6, r * 1.2 + 6, r, 0, 6.29); if (ring) { g.moveTo(r * 2 + 6 + r * 1.9, r * 1.2 + 6); g.ellipse(r * 2 + 6, r * 1.2 + 6, r * 1.9, r * .45, -.15, 0, 6.29); g.ellipse(r * 2 + 6, r * 1.2 + 6, r * 1.45, r * .3, -.15, 0, 6.29, true); } }, col, 20 + k) }));
  const MOON = K.sheet(150, 150, g => { g.beginPath(); g.arc(75, 75, 58, 0, 6.29); g.arc(100, 62, 50, 0, 6.29, true); }, '#fff4d6', 29);
  const stars = []; K.reseed(23); for (let k = 0; k < 22; k++) { const r = 7 + K.R() * 11; stars.push({ x: IW * .14 + K.R() * IW * .72, y: 140 + K.R() * IH * .36, ph: K.R() * 6.3, f: K.R(), c: K.star(r, '#fff1c9', 950 + k) }); }
  return function draw(t) {
    const tFirst = w(28, 'first'), tEnt = w(28, 'entire'), tUni = w(28, 'universe'), tCome = w(28, 'come'), tEnd = w(28, 'end,'), tOrd = w(28, 'orders'), tAl = w(28, 'Allah');
    const pres = pr(t, tEnt - .2, .6);                                                    // "entire universe": all of it, bright
    const dark = pr(t, tCome, 1.6);
    let L = (.75 + .4 * pulse(t, tUni, 1.2) + .1 * Math.sin(t * 2.1) * Math.sin(t * .9)) * (1 - .85 * dark);
    const zoom = 1.04 - .04 * pres + .03 * pr(t, tOrd, 1.2), px = Math.sin(t * .45) * 9, py = Math.cos(t * .35) * 5;
    K.begin(zoom, IW * .5, IH * .2, L);
    // darkness swallowing the sky as the layers go
    ctx.fillStyle = `rgba(8,6,8,${(.9 * dark).toFixed(3)})`; ctx.fillRect(-80, -80, IW + 160, IH + 160);
    // each piece peels off at its own moment after "come" and falls, turning, into the dark
    const peel = (k, n) => { const st = tCome - .1 + k * (tEnd + .5 - tCome) / n, u = cl((t - st) / 1.4); return u * u; };
    stars.forEach((s, k) => { const f = peel(k % 6, 10), x = s.x + px * .12, y = s.y + py * .12 + f * 900;
      ctx.save(); ctx.translate(x, y); ctx.rotate(f * (s.f - .5) * 8); ctx.globalAlpha = (.55 + .45 * Math.sin(t * 2 + s.ph) + .5 * pres) * (1 - cl(f * 1.5)); ctx.shadowColor = P.lightA(.8); ctx.shadowBlur = 18;
      ctx.drawImage(s.c, -s.c.width / 2, -s.c.height / 2); ctx.restore(); });
    // planets orbit slowly around the light, then peel and fall
    PL.forEach((p, k) => { const f = peel(6 + k, 10), orb = t * .12 + k * 1.3, x = p.fx * IW + Math.cos(orb) * 18 + px * (.2 + k * .05), y = p.fy * IH + Math.sin(orb) * 10 + py * .2 + f * 1000;
      K.put(p.c, x - p.c.width / 2, y - p.c.height / 2, .25, L + .4 * pres, IW * .5, IH * .2, { rot: f * (k % 2 ? 2 : -2) + Math.sin(t * .4 + k) * .03, sc: 1 + .08 * pulse(t, tUni + k * .08, 1), alpha: 1 - cl(f * 1.4) }); });
    // sun and moon go last of the sky
    { const f = peel(8, 10); K.put(SUN, IW * .26 - 130 + px * .15, IH * .27 - 130 + py * .15 + f * 1000, .2, L + .5 * pres, IW * .26, IH * .27, { sc: 1 + .1 * pulse(t, tUni, 1.2) + .02 * Math.sin(t * 1.4), rot: f * -1.6, alpha: 1 - cl(f * 1.4) });
      const f2 = peel(9, 10); K.put(MOON, IW * .58 - 75 + px * .2, IH * .13 - 75 + py * .2 + f2 * 1000, 0, L, IW * .5, IH * .2, { rot: -.3 + f2 * 2, alpha: 1 - cl(f2 * 1.4) }); }
    // the land drops away layer by layer
    const lf = k => { const st = tEnd - .1 + k * .25, u = cl((t - st) / 1.2); return u * u; };
    K.put(far, px * .3, py * .3 + lf(2) * 700, .45, L, IW * .5, IH * .2, { alpha: 1 - cl(lf(2) * 1.2), rot: lf(2) * .05 });
    K.put(mid, px * .55, py * .55 + lf(1) * 700, .2, L, IW * .5, IH * .2, { alpha: 1 - cl(lf(1) * 1.2), rot: -lf(1) * .06 });
    K.put(near, px * .85, py * .85 + lf(0) * 700, .05, L, IW * .5, IH * .2, { alpha: 1 - cl(lf(0) * 1.2), rot: lf(0) * .04 });
    // "by the orders of Allah": one calm beam of light from above remains in the dark
    { const b = pr(t, tOrd - .2, 1.2), bx = IW * .5 + px * .3; if (b > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const wid = 60 + 30 * b + 6 * Math.sin(t * 1.5), gr = ctx.createLinearGradient(bx - wid * 2, 0, bx + wid * 2, 0);
      gr.addColorStop(0, P.lightA(0)); gr.addColorStop(.5, P.lightA(.55 * b)); gr.addColorStop(1, P.lightA(0)); ctx.fillStyle = gr; ctx.fillRect(bx - wid * 2, -80, wid * 4, IH + 160);
      const g2 = ctx.createLinearGradient(bx - wid * .4, 0, bx + wid * .4, 0); g2.addColorStop(0, 'rgba(255,248,230,0)'); g2.addColorStop(.5, `rgba(255,248,230,${(.7 * b).toFixed(3)})`); g2.addColorStop(1, 'rgba(255,248,230,0)');
      ctx.fillStyle = g2; ctx.fillRect(bx - wid * .4, -80, wid * .8, IH + 160);
      for (let k = 0; k < 18; k++) { const yy = ((t * 40 + k * 67) % (IH + 100)) - 50, xx = bx + Math.sin(k * 2.3 + t * .7) * wid * .8; ctx.fillStyle = `rgba(255,240,200,${(.35 * b).toFixed(3)})`; ctx.beginPath(); ctx.arc(xx, yy, 2.2, 0, 6.29); ctx.fill(); }
      ctx.restore(); } }
    K.end(px, py);
  };
}
