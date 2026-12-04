// Agent C paper-cut scenes (same grammar as papercut2.js; built on paperKit). Abstract only: lights, paper, fire, garden.
//  makePaperBridge(cv, P) -> draw(t)  line 38: lights cross a thread-thin bridge over fire; one as fast as lightning; dim ones slip and fall
//  makePaperFinal(cv, P)  -> draw(t)  line 39: a split box, a cut-paper garden that grows and lights (Paradise) | fire ridges that rise (Hell)
// a flame-tongue sheet along the bottom of the box
function paperFlames(K, base, hMin, hMax, n, col, s0, x0 = -40, x1 = K.IW + 40) {
  return K.sheet(K.IW, K.IH + 40, g => { g.beginPath(); g.moveTo(x0, K.IH + 40); g.lineTo(x0, base); const step = (x1 - x0) / n;
    for (let i = 0; i < n; i++) { const xa = x0 + i * step, h = hMin + K.R() * (hMax - hMin), lean = (K.R() - .5) * step * .8;
      g.quadraticCurveTo(xa + step * .25, base - h * .35, xa + step * .5 + lean, base - h); g.quadraticCurveTo(xa + step * .7, base - h * .3, xa + step, base); }
    g.lineTo(x1, K.IH + 40); g.closePath(); }, col, s0);
}
// a small cream paper tag with a word on it
function paperTag(K, txt, col = '#17141a') { const c = K.mk(txt.length * 26 + 70, 76), g = c.getContext('2d'); K.reseed(txt.length * 13 + 5);
  g.beginPath(); [[6, 8], [c.width - 6, 5], [c.width - 4, 70], [5, 72]].forEach(([x, y], i) => { const a = x + (K.R() - .5) * 4, b = y + (K.R() - .5) * 4; i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath();
  g.fillStyle = '#f1e6cf'; g.fill(); K.tex(c, .25); g.fillStyle = col; g.font = '900 34px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt.split('').join(String.fromCharCode(8202)), c.width / 2, 40); return c; }

function makePaperBridge(cv, P) {
  const K = paperKit(cv, P, 71), { IW, IH, ctx, pr, pulse, cl } = K;
  const far = K.hills(IH * .5, 70, 9, 6, '#4a1410');
  // the two cliffs (near side left, far side right)
  const cliffL = K.sheet(IW, IH + 40, g => { g.beginPath(); g.moveTo(-40, IH + 40); g.lineTo(-40, IH * .44); g.lineTo(150, IH * .45); g.lineTo(200, IH * .5);
    g.lineTo(230, IH * .62); g.lineTo(190, IH * .75); g.lineTo(240, IH * .9); g.lineTo(210, IH + 40); g.closePath(); }, '#2a0a08', 31);
  const cliffR = K.sheet(IW, IH + 40, g => { g.beginPath(); g.moveTo(IW + 40, IH + 40); g.lineTo(IW + 40, IH * .44); g.lineTo(IW - 150, IH * .45); g.lineTo(IW - 205, IH * .51);
    g.lineTo(IW - 225, IH * .64); g.lineTo(IW - 185, IH * .78); g.lineTo(IW - 235, IH * .92); g.lineTo(IW - 205, IH + 40); g.closePath(); }, '#1f3a2c', 33);
  const fl = [paperFlames(K, IH * .98, 160, 330, 9, '#8a1712', 41), paperFlames(K, IH * 1.0, 120, 260, 12, '#d04a16', 43), paperFlames(K, IH * 1.02, 70, 170, 15, '#f2a03a', 45)];
  const x0 = 175, x1 = IW - 175, BY = IH * .45 + 6, SAG = 34;
  const by = x => BY + SAG * Math.sin(Math.PI * cl((x - x0) / (x1 - x0)));
  const embers = []; K.reseed(901); for (let k = 0; k < 40; k++) embers.push({ x: 200 + K.R() * (IW - 400), sp: 40 + K.R() * 80, ph: K.R(), r: 2 + K.R() * 3 });
  const tag = paperTag(K, 'SIRAAT');
  const orb = (x, y, r, col, a = 1) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
    g.addColorStop(0, col(a)); g.addColorStop(.25, col(.5 * a)); g.addColorStop(1, col(0)); ctx.fillStyle = g; ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
    ctx.fillStyle = `rgba(255,255,245,${(.95 * a).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill(); ctx.restore(); };
  const gold = a => `rgba(255,224,150,${Math.max(0, Math.min(1, a)).toFixed(3)})`, dim = a => `rgba(200,120,90,${Math.max(0, Math.min(1, a)).toFixed(3)})`;
  return function draw(t) {
    const tPi = w(38, 'pious'), tAl = w(38, 'Allah'), tCr = w(38, 'cross'), tEa = w(38, 'easily'), tLi = w(38, 'lightning'), tSn = w(38, 'sinners'), tSl = w(38, 'slip'), tFa = w(38, 'fall'), tHe = w(38, 'Hell');
    const fire = .7 + .25 * Math.sin(t * 7.1) * Math.sin(t * 3.3) + .9 * pulse(t, tHe, 1.4) + .5 * pulse(t, tFa + .5, 1);
    const L = .8 + .3 * pulse(t, tLi, .8) + .2 * pulse(t, tPi, 1);
    const zoom = 1.02 + .04 * cl((t - tPi + .3) / 9) + .02 * pr(t, tSn, 1);
    const px = Math.sin(t * .4) * 6 - 20 * pr(t, tCr, 2.5) + 26 * pr(t, tSn, 1.5), py = Math.cos(t * .3) * 4 - 12 * pr(t, tFa, 1);
    K.begin(zoom, IW * .86 + px * .1, IH * .3, L, '#3a1410');
    // the far side's light: gold with a cool green breath
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gg = ctx.createRadialGradient(IW * .88, IH * .4, 10, IW * .88, IH * .4, IH * .6);
    gg.addColorStop(0, `rgba(120,220,160,${(.35 + .1 * Math.sin(t * 1.3)).toFixed(3)})`); gg.addColorStop(1, 'rgba(120,220,160,0)'); ctx.fillStyle = gg; ctx.fillRect(0, 0, IW, IH); ctx.restore();
    K.put(far, px * .2, py * .2 + 30, .35, L, IW * .86, IH * .3);
    // fire below: three flame sheets bob, sway and flicker; glow on top
    { const fg = ctx.createRadialGradient(IW / 2, IH * 1.05, 20, IW / 2, IH * 1.05, IH * .8); fg.addColorStop(0, `rgba(255,120,40,${(.55 * fire).toFixed(3)})`); fg.addColorStop(1, 'rgba(255,80,20,0)');
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = fg; ctx.fillRect(0, 0, IW, IH); ctx.restore(); }
    fl.forEach((f, k) => { const bob = Math.sin(t * (2.2 + k * .9) + k) * (10 + k * 4) - 40 * pulse(t, tHe, 1.5) * (k + 1) / 3, sw = Math.sin(t * (1.3 + k * .7) + k * 2) * 14;
      K.put(f, px * (.4 + k * .15) + sw, py * .4 + bob + 20, .1, L, IW / 2, IH, { sy: 1 + .06 * Math.sin(t * (6 + k * 2) + k) + .12 * pulse(t, tHe, 1.2) }); });
    // embers rising from the fire
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; embers.forEach(m => { const u = ((t * m.sp / 600) + m.ph) % 1, x = m.x + Math.sin(t * 2 + m.ph * 9) * 18 + px * .5, y = IH * .95 - u * IH * .5;
      ctx.fillStyle = `rgba(255,${150 + 60 * m.ph | 0},60,${((1 - u) * .8 * Math.min(1.4, fire)).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, m.r, 0, 6.29); ctx.fill(); }); ctx.restore();
    // cliffs
    K.put(cliffL, px * .8, py * .8, .02, L, IW * .86, IH * .3); K.put(cliffR, px * .8, py * .8, .25, L, IW * .86, IH * .3);
    // the bridge: a paper thread drawn out from the near side, trembling a little; it jolts on "slip"
    const draw0 = pr(t, tPi - .7, 1.6), jolt = t > tSl ? Math.exp(-(t - tSl) * 3) * Math.sin((t - tSl) * 40) * 5 : 0;
    const bx = x => x + px * .8, byy = x => by(x) + py * .8 + Math.sin(t * 2.4 + x * .01) * 1.5 + jolt * Math.sin(Math.PI * cl((x - x0) / (x1 - x0)));
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 6; ctx.strokeStyle = P.rim; ctx.lineWidth = 3.2; ctx.beginPath();
    for (let x = x0; x <= x0 + (x1 - x0) * draw0; x += 12) { x == x0 ? ctx.moveTo(bx(x), byy(x)) : ctx.lineTo(bx(x), byy(x)); } ctx.stroke(); ctx.restore();
    [x0, x1].forEach(x => { ctx.fillStyle = '#5c0c09'; ctx.fillRect(bx(x) - 5, byy(x) - 30, 10, 34); });
    // the tag
    { const u = pr(t, w(38, 'Siraat') - .1, .6); if (u > 0) { ctx.save(); ctx.translate(IW / 2 + px * .6, BY - 180 + py * .6 - (1 - u) * 60); ctx.rotate(Math.sin(t * 1.4) * .03); ctx.globalAlpha = u; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; ctx.drawImage(tag, -tag.width / 2, -tag.height / 2); ctx.restore(); } }
    // pious lights: wait on the ledge, then cross steadily
    for (let k = 0; k < 5; k++) { const st = tCr + k * .55, sp = 260; let x = x0 - 30 - k * 26, y; const lit = .55 + .45 * Math.sin(t * 3 + k) * .5 + .5 * pulse(t, tPi, 1.2);
      if (t > st) x = Math.min(x1 + 40, x0 + (t - st) * sp); const done = x >= x1 + 40; y = x <= x0 ? BY - 14 : by(Math.min(x, x1)) - 14 - Math.abs(Math.sin((t - st) * 9)) * 4;
      if (done) continue; orb(bx(x), y + py * .8, 7, gold, Math.min(1, lit) * pr(t, tPi - .3, .6)); }
    // as fast as lightning: one streak with a trail
    if (t > tLi - .25 && t < tLi + .7) { const u = cl((t - tLi + .25) / .4); for (let k = 0; k < 14; k++) { const uu = u - k * .018; if (uu < 0) continue; const x = x0 + (x1 - x0) * uu; orb(bx(x), byy(x) - 14, 8 - k * .4, gold, (1 - k / 14) * (1 - cl((t - tLi - .15) / .5))); } }
    // sinners: dim lights step on, wobble, slip, fall into the fire
    [.32, .5, .68].forEach((f, k) => { const st = tSn - .2 + k * .2; if (t < st) return; const x = x0 + (x1 - x0) * f * pr(t, st, .9);
      const wob = Math.sin(t * 9 + k * 2) * (3 + 10 * pr(t, tSl, .4)); const fs = tFa - .1 + k * .25, fall = t > fs ? t - fs : 0;
      const y = byy(x) - 14 + 1100 * fall * fall, xx = bx(x) + wob + fall * (k - 1) * 60;
      if (y < IH * .95) orb(xx, y, 6, dim, .8 - .4 * cl(fall)); else { const fl2 = pulse(t, fs + Math.sqrt((IH * .95 - byy(x) + 14) / 1100), .8); orb(xx, IH * .9, 26 * fl2 + 1, a => `rgba(255,90,30,${Math.max(0, Math.min(1, a)).toFixed(3)})`, fl2); } });
    K.end(px, py);
  };
}

function makePaperFinal(cv, P) {
  const K = paperKit(cv, P, 89), { IW, IH, ctx, pr, pulse, cl } = K, MID = IW / 2;
  const G1 = '#2f6b4f', G2 = '#3f8a63', G3 = '#1f4a37';
  const gFar = K.hills(IH * .58, 60, 8, 3, G3), gMid = K.hills(IH * .72, 50, 8, 9, G2);
  // the river: a pale band that winds toward the viewer (flow drawn on top)
  const RV = y => MID * .5 + Math.sin(y * .012) * 90 * (y / IH);
  const river = K.sheet(IW, IH + 40, g => { g.beginPath(); for (let y = IH * .62; y <= IH + 40; y += 10) g.lineTo(RV(y) - 12 - (y - IH * .62) * .22, y); for (let y = IH + 40; y >= IH * .62; y -= 10) g.lineTo(RV(y) + 12 + (y - IH * .62) * .22, y); g.closePath(); }, '#8fc9b8', 15);
  const gNear = K.sheet(IW, IH + 40, g => { g.beginPath(); g.moveTo(-40, IH + 40); g.lineTo(-40, IH * .86); for (let i = 0; i <= 20; i++) { const x = -40 + (MID + 80) * i / 20; g.lineTo(x, IH * .86 - Math.sin(i * 1.3) * 18 - K.R() * 10); } g.lineTo(MID + 40, IH + 40); g.closePath(); }, G1, 19);
  // trees: trunk + three round canopies, each its own sheet so they grow in turn
  const TREES = [[.1, .72, 1.1], [.2, .62, .8], [.36, .66, .95], [.43, .76, 1.15], [.27, .82, 1.25], [.06, .86, 1.3]];
  const trees = TREES.map(([fx, fy, s], k) => { const c = K.sheet(260, 340, g => { g.beginPath(); g.rect(122, 170, 16, 170); [[130, 120, 70], [88, 150, 52], [172, 150, 52], [130, 70, 50]].forEach(([x, y, r]) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.29); }); }, k % 2 ? '#4f9a6c' : '#3c7f58', 600 + k); return { c, x: fx * IW - 130, y: fy * IH - 340, s, k }; });
  const fl = [paperFlames(K, IH * .98, 150, 300, 6, '#5c0c09', 51, MID - 40, IW + 40), paperFlames(K, IH * 1.0, 120, 260, 8, '#C00000', 53, MID - 40, IW + 40), paperFlames(K, IH * 1.02, 60, 160, 10, '#e9792a', 55, MID - 40, IW + 40)];
  const rFar = K.hills(IH * .6, 90, 7, 27, '#2a0808');
  const tP = paperTag(K, 'PARADISE', '#1f4a37'), tH = paperTag(K, 'HELL', '#8a1712');
  const motes = []; K.reseed(333); for (let k = 0; k < 36; k++) motes.push({ x: 60 + K.R() * (MID - 120), y: IH * .35 + K.R() * IH * .55, ph: K.R() * 6.3, r: 2 + K.R() * 3 });
  const embers = []; K.reseed(444); for (let k = 0; k < 36; k++) embers.push({ x: MID + 40 + K.R() * (MID - 100), sp: 40 + K.R() * 90, ph: K.R(), r: 2 + K.R() * 3 });
  const tagAt = (img, x, y, u, sw) => { if (u <= 0) return; ctx.save(); ctx.translate(x, y - (1 - u) * 50); ctx.rotate(sw); ctx.globalAlpha = u; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; ctx.drawImage(img, -img.width / 2, -img.height / 2); ctx.restore(); };
  return function draw(t) {
    const tRi = w(39, 'righteous'), tPa = w(39, 'Paradise'), tBl = w(39, 'bliss'), tWi = w(39, 'wishes'), tFu = w(39, 'fulfilled'), tSi = w(39, 'sinners'), tHe = w(39, 'Hell:'), tTo = w(39, 'torture'), tPn = w(39, 'pain'), tMi = w(39, 'misery');
    const gl = .6 + .5 * pr(t, tPa, 1.2) + .3 * pulse(t, tBl, 1.2) + .4 * pulse(t, tFu, 1.4);
    const fire = (.35 + .65 * pr(t, tSi, 1.2) + .6 * pulse(t, tHe, 1.2) + .4 * pulse(t, tTo, 1) + .4 * pulse(t, tPn, 1) + .4 * pulse(t, tMi, 1)) * (1 + .15 * Math.sin(t * 7.3) * Math.sin(t * 3.1));
    // camera: favours the garden first, then slides toward the fire
    const side = pr(t, tSi - .4, 1.8), px = Math.sin(t * .4) * 6 + 40 - 80 * side, py = Math.cos(t * .33) * 4;
    const zoom = 1.03 + .03 * cl((t - tRi) / 12);
    K.begin(zoom, IW * .25, IH * .28, gl * (1 - .45 * side), '#d9c48a');
    // right half: a dark furnace
    ctx.save(); ctx.beginPath(); ctx.rect(MID, -100, IW, IH + 200); ctx.clip();
    ctx.fillStyle = '#1a0605'; ctx.fillRect(MID, -100, IW, IH + 200);
    const fg = ctx.createRadialGradient(IW * .75, IH * 1.05, 20, IW * .75, IH * 1.05, IH * .9); fg.addColorStop(0, `rgba(255,110,40,${(.6 * fire).toFixed(3)})`); fg.addColorStop(1, 'rgba(255,60,20,0)');
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = fg; ctx.fillRect(MID, 0, IW, IH); ctx.globalCompositeOperation = 'source-over';
    K.put(rFar, px * .3, py * .3 + 10, .05, 1, IW * .75, IH);
    const rise = pr(t, tSi, 1.3) * 150 + 40 * pulse(t, tHe, 1.2);
    fl.forEach((f, k) => { const bob = Math.sin(t * (2.4 + k) + k) * (10 + k * 5), sw = Math.sin(t * (1.5 + k * .6) + k) * 14;
      K.put(f, px * (.5 + k * .15) + sw, 170 - rise + bob + py * .5, 0, 1, IW * .75, IH, { sy: 1 + .07 * Math.sin(t * (6 + 2 * k) + k) + .1 * pulse(t, tTo + k * .1, .8) }); });
    ctx.globalCompositeOperation = 'lighter'; embers.forEach(m => { const u = ((t * m.sp / 600) + m.ph) % 1, x = m.x + Math.sin(t * 2 + m.ph * 9) * 16 + px * .5, y = IH * .95 - u * IH * .6;
      ctx.fillStyle = `rgba(255,${140 + 70 * m.ph | 0},60,${((1 - u) * .8 * Math.min(1.3, fire)).toFixed(3)})`; ctx.beginPath(); ctx.arc(x, y, m.r, 0, 6.29); ctx.fill(); });
    ctx.restore();
    // left half: the garden
    ctx.save(); ctx.beginPath(); ctx.rect(-100, -100, MID + 100, IH + 200); ctx.clip();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sg = ctx.createRadialGradient(IW * .25, IH * .3, 10, IW * .25, IH * .3, IH * .7); sg.addColorStop(0, `rgba(170,230,180,${(.25 * gl).toFixed(3)})`); sg.addColorStop(1, 'rgba(170,230,180,0)'); ctx.fillStyle = sg; ctx.fillRect(0, 0, MID, IH); ctx.restore();
    K.put(gFar, px * .25, py * .25, .45, gl, IW * .25, IH * .28); K.put(gMid, px * .45, py * .45, .25, gl, IW * .25, IH * .28);
    K.put(river, px * .6, py * .6, .3, gl, IW * .25, IH * .28, { shadow: false });
    // the river flows: light dashes travelling down its course
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(235,255,250,${(.45 + .2 * gl).toFixed(3)})`; ctx.lineWidth = 3; ctx.setLineDash([18, 30]); ctx.lineDashOffset = -t * 90;
    [-.5, .5].forEach(f => { ctx.beginPath(); for (let y = IH * .64; y <= IH; y += 10) { const x = RV(y) + f * (y - IH * .62) * .22 + px * .6; y == IH * .64 ? ctx.moveTo(x, y + py * .6) : ctx.lineTo(x, y + py * .6); } ctx.stroke(); }); ctx.restore();
    trees.sort((a, b) => a.y - b.y).forEach(tr => { const st = tPa - .6 + tr.k * .22, u = pr(t, st, .8); if (u <= 0) return; const sway = Math.sin(t * 1.1 + tr.k) * .02;
      K.put(tr.c, tr.x + px * .7, tr.y + py * .7 + (1 - u) * 60, .3, gl, IW * .25, IH * .28, { sc: tr.s * (.3 + .7 * u), rot: sway, alpha: u }); });
    K.put(gNear, px * .85, py * .85, .05, gl, IW * .25, IH * .28);
    ctx.globalCompositeOperation = 'lighter'; motes.forEach(m => { const a = (.3 + .5 * Math.sin(t * 2 + m.ph)) * pr(t, tPa, 1) * (1 + 1.5 * pulse(t, tWi + m.ph * .15, 1));
      const y = m.y - ((t * 14 + m.ph * 40) % 120) + 60 * pulse(t, tFu, 1.5) * -1; ctx.fillStyle = `rgba(255,240,180,${Math.max(0, Math.min(1, a)).toFixed(3)})`; ctx.beginPath(); ctx.arc(m.x + px * .7 + Math.sin(t + m.ph) * 10, y, m.r, 0, 6.29); ctx.fill(); });
    ctx.restore();
    // the seam between the two halves: a torn paper edge with a dark shadow
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 16; ctx.fillStyle = '#0b0a0c'; ctx.beginPath(); K.reseed(12); ctx.moveTo(MID - 4 + px * .5, -100);
    for (let y = -100; y <= IH + 100; y += 24) ctx.lineTo(MID + (K.R() - .5) * 8 + px * .5, y); for (let y = IH + 100; y >= -100; y -= 24) ctx.lineTo(MID + 6 + (K.R() - .5) * 6 + px * .5, y); ctx.closePath(); ctx.fill(); ctx.restore();
    tagAt(tP, IW * .27 + px * .6, IH * .33 + py * .6, pr(t, tPa - .1, .6), Math.sin(t * 1.3) * .03);
    tagAt(tH, IW * .73 + px * .6, IH * .33 + py * .6, pr(t, tHe - .1, .6), Math.sin(t * 1.5 + 1) * .03);
    K.end(px, py);
  };
}
