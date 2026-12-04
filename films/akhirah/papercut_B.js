// Agent B paper-cut lightbox scenes (same grammar as papercut2.js; built on paperKit). Abstract only.
//  makePaperPhases(cv, P) -> draw(t)  line 30: three arches in depth along a winding path; the third lights up,
//                                     orbs of light rise on "resurrected", pages flutter up on "account of their deeds"
//  makePaperGather(cv, P) -> draw(t)  line 32: lights stream along paths across a vast plain and gather at a low hill;
//                                     a great light from above on "court of Allah"; the camera pulls back on "plain of Arafat"
function pB_spline(C, n) { const out = []; for (let i = 0; i < C.length - 1; i++) { const p0 = C[Math.max(0, i - 1)], p1 = C[i], p2 = C[i + 1], p3 = C[Math.min(C.length - 1, i + 2)];
    for (let k = 0; k < n; k++) { const u = k / n, u2 = u * u, u3 = u2 * u; out.push([0, 1].map(d => .5 * (2 * p1[d] + (-p0[d] + p2[d]) * u + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * u3))); } }
  out.push(C[C.length - 1]); return out; }
function pB_ribbon(g, pts, w0, w1) { const L = [], R = [], n = pts.length;
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * i / (n - 1)) / 2;
    L.push([pts[i][0] - dy / l * w, pts[i][1] + dx / l * w]); R.push([pts[i][0] + dy / l * w, pts[i][1] - dx / l * w]); }
  g.beginPath(); L.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); R.reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); }
function pB_tag(ctx, x, y, txt, z, lit, alpha) { ctx.save(); ctx.globalAlpha = alpha; ctx.font = `900 ${z}px Inter`; const tw = ctx.measureText(txt).width + z * 1.2, th = z * 1.7;
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6; ctx.fillStyle = lit > .5 ? '#C00000' : '#f1e6cf';
  ctx.beginPath(); ctx.roundRect(x - tw / 2, y - th / 2, tw, th, 6); ctx.fill(); ctx.shadowColor = 'transparent';
  if (lit > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,210,122,${(.5 * Math.min(1, lit)).toFixed(3)})`; ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
  ctx.fillStyle = lit > .5 ? '#fff' : '#17141a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y + 1); ctx.restore(); }
function pB_orb(ctx, x, y, r, a, P) { if (a <= 0) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3); g.addColorStop(0, P.lightA(a)); g.addColorStop(.3, P.lightA(a * .55)); g.addColorStop(1, P.lightA(0));
  ctx.fillStyle = g; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); }

function makePaperPhases(cv, P) {
  const K = paperKit(cv, P, 71), { IW, IH, ctx, pr, pulse, cl } = K, io = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  const far = K.hills(IH * .58, 70, 9, 6, P.far);
  const plain = K.sheet(IW, IH + 40, g => { g.beginPath(); g.moveTo(-40, IH + 40); g.lineTo(-40, IH * .6); for (let i = 0; i <= 30; i++) g.lineTo(-40 + (IW + 80) * i / 30, IH * .6 + Math.sin(i * 1.3) * 6); g.lineTo(IW + 40, IH + 40); g.closePath(); }, P.mid, 13);
  const center = pB_spline([[IW * .47, IH + 60], [IW * .27, IH * .9], [IW * .55, IH * .81], [IW * .70, IH * .735], [IW * .58, IH * .665], [IW * .5, IH * .615]], 14);
  const road = K.sheet(IW, IH + 40, g => pB_ribbon(g, center, 340, 24), '#e6cf98', 17);
  const near = K.hills(IH * .975, 26, 14, 29, P.near);
  const archPath = (g, w, h) => { const o = 5; g.beginPath(); g.moveTo(o, o + h); g.lineTo(o, o + h * .45); g.arc(o + w / 2, o + h * .45, w / 2, Math.PI, 0); g.lineTo(o + w, o + h); g.closePath();
    g.moveTo(o + w * .22, o + h); g.lineTo(o + w * .78, o + h); g.lineTo(o + w * .78, o + h * .5); g.arc(o + w / 2, o + h * .5, w * .28, 0, Math.PI, true); g.lineTo(o + w * .22, o + h); g.closePath(); };
  const A = [{ x: .26, b: .905, w: 330, h: 460, d: .85, lab: '1 · LIFE', z: 30 }, { x: .70, b: .735, w: 200, h: 280, d: .6, lab: '2 · BARZAKH', z: 24 }, { x: .5, b: .615, w: 130, h: 180, d: .45, lab: '3 · AKHIRAH', z: 22 }];
  A.forEach((a, k) => a.c = K.sheet(a.w + 10, a.h + 10, g => archPath(g, a.w, a.h), P.land, 40 + k));
  K.reseed(911); const orbs = Array.from({ length: 90 }, () => ({ x: IW * (.08 + .84 * K.R()), y: IH * (.64 + .32 * K.R()), st: K.R() * 1.1, sp: 150 + K.R() * 170, ph: K.R() * 6.3, r: 3 + K.R() * 4 }));
  const page = (() => { const c = K.mk(40, 52), g = c.getContext('2d'); g.fillStyle = '#f4ead4'; g.fillRect(2, 2, 36, 48); g.strokeStyle = 'rgba(60,45,30,.55)'; g.lineWidth = 2;
    for (let y = 12; y < 46; y += 7) { g.beginPath(); g.moveTo(8, y); g.lineTo(32 - (y % 3) * 3, y); g.stroke(); } return K.tex(c, .25); })();
  const pages = Array.from({ length: 22 }, () => ({ x: IW * (.3 + .4 * K.R()), y: IH * (.62 + .25 * K.R()), st: K.R() * .9, sp: 120 + K.R() * 140, ph: K.R() * 6.3, rs: (K.R() - .5) * 4, s: .8 + K.R() * .6 }));
  return function draw(t) {
    const tThird = w(30, 'third'), tFinal = w(30, 'final'), tPhase = w(30, 'phase'), tRes = w(30, 'resurrected'), tAcc = w(30, 'account'), tDeeds = w(30, 'deeds');
    const lit = .25 + .95 * pr(t, tThird - .1, .7) + .7 * pulse(t, tFinal, 1.3) + .35 * pulse(t, tRes, 1.2) + .3 * pulse(t, tDeeds, 1);
    const L = .6 + .6 * pr(t, tThird, .8) + .45 * pulse(t, tFinal, 1.2) + .25 * pulse(t, tRes, 1.2) + .05 * Math.sin(t * 6.1) * Math.sin(t * 2.7);
    const zoom = 1.03 + .17 * io(cl((t - tThird) / 2.8)) + .006 * Math.sin(t * .9);
    const px = Math.sin(t * .4) * 12 - 10 * pr(t, tPhase, 1.5), py = Math.cos(t * .3) * 5 - 14 * io(cl((t - tThird) / 2.8));
    const a3 = A[2], LX = a3.x * IW + px * a3.d, LY = a3.b * IH - a3.h * .35 + py * a3.d;
    K.begin(zoom, LX, LY, L);
    // rays fanning up out of the third arch, once it is lit
    { const ra = cl(lit - .3); if (ra > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 11; k++) { const an = -Math.PI / 2 + (k - 5) * .17 + .05 * Math.sin(t * .6 + k), len = 820, sw = .045;
        const g = ctx.createLinearGradient(LX, LY, LX + Math.cos(an) * len, LY + Math.sin(an) * len); g.addColorStop(0, P.lightA(.28 * ra)); g.addColorStop(1, P.lightA(0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(LX, LY); ctx.lineTo(LX + Math.cos(an - sw) * len, LY + Math.sin(an - sw) * len); ctx.lineTo(LX + Math.cos(an + sw) * len, LY + Math.sin(an + sw) * len); ctx.closePath(); ctx.fill(); }
      ctx.restore(); } }
    K.put(far, px * .2, py * .2, .5, L, LX, LY);
    K.put(plain, px * .45, py * .45, .15, L, LX, LY); K.put(road, px * .45, py * .45, .3, L, LX, LY);
    const drawArch = (a, k, glow) => { const ox = px * a.d, oy = py * a.d, cx = a.x * IW + ox, by = a.b * IH + oy;
      // light behind the opening (shows through the cut, and haloes the edges)
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; pB_orb(ctx, cx, by - a.h * .3, a.w * .32, Math.min(1, glow), P); ctx.restore();
      K.put(a.c, cx - (a.w + 10) / 2, by - a.h - 5, .12, L * (k == 2 ? 1 : .5), LX, LY, { alpha: k == 2 ? 1 : .92 });
      pB_tag(ctx, cx, by + a.z * 1.1, a.lab, a.z, k == 2 ? cl((lit - .5) * 2) : 0, k == 2 ? 1 : .62); };
    drawArch(A[2], 2, lit); drawArch(A[1], 1, .22 + .04 * Math.sin(t * 3)); drawArch(A[0], 0, .18 + .04 * Math.sin(t * 2.4));
    K.put(near, px, py, .03, L, LX, LY);
    // orbs of light rise from the ground on "resurrected"
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    orbs.forEach(o => { const st = tRes - .15 + o.st, u = t - st; if (u < 0) return; const x = o.x + px * .6 + Math.sin(u * 2.2 + o.ph) * 14, y = o.y + py * .6 - u * o.sp - u * u * 30;
      const dep = .6 + .6 * (o.y / IH - .64) / .32; pB_orb(ctx, x, y, o.r * dep, Math.min(1, u / .2) * cl((y - 60) / 200) * (.75 + .25 * Math.sin(t * 7 + o.ph)), P); });
    ctx.restore();
    // pages flutter up on "account of their deeds" (they flip as they turn)
    pages.forEach(p => { const st = tAcc - .15 + p.st, u = t - st; if (u < 0) return; const x = p.x + px * .7 + Math.sin(u * 2.6 + p.ph) * 30, y = p.y + py * .7 - u * p.sp;
      if (y < -60) return; ctx.save(); ctx.translate(x, y); ctx.rotate(p.rs * u * .5 + Math.sin(u * 3 + p.ph) * .3); ctx.scale(Math.cos(u * 4 + p.ph) * p.s, p.s);
      ctx.globalAlpha = Math.min(1, u / .25); ctx.shadowColor = P.lightA(.6 + .4 * pulse(t, tDeeds, 1)); ctx.shadowBlur = 14; ctx.drawImage(page, -20, -26); ctx.restore(); });
    K.end(px, py);
  };
}

function makePaperGather(cv, P) {
  const K = paperKit(cv, P, 83), { IW, IH, ctx, pr, pulse, cl } = K, io = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  const HY = IH * .56, CX0 = IW / 2, CY0 = IH * .645;
  const far = K.hills(IH * .54, 46, 10, 31, P.far);
  const plain = K.sheet(IW, IH + 40, g => { g.beginPath(); g.moveTo(-40, IH + 40); g.lineTo(-40, HY); for (let i = 0; i <= 30; i++) g.lineTo(-40 + (IW + 80) * i / 30, HY + Math.sin(i * 1.7) * 4); g.lineTo(IW + 40, IH + 40); g.closePath(); }, P.mid, 19);
  const hill = K.sheet(IW, IH + 40, g => { g.beginPath(); g.moveTo(CX0 - 360, CY0 - 6); g.bezierCurveTo(CX0 - 200, CY0 - 40, CX0 - 90, IH * .5, CX0, IH * .5); g.bezierCurveTo(CX0 + 90, IH * .5, CX0 + 200, CY0 - 40, CX0 + 360, CY0 - 6); g.closePath(); }, '#9c3a16', 37);
  // paths converge on the hill from every side
  const S = [[-40, IH * .95], [IW * .22, IH + 40], [IW * .52, IH + 40], [IW * .82, IH + 40], [IW + 40, IH * .9], [IW + 40, IH * .66], [-40, IH * .67]];
  const PTH = S.map((s, k) => { const e = [CX0 + (k - 3) * 70, CY0 + 6], c = [(s[0] + e[0]) / 2 + (k % 2 ? 120 : -120), (s[1] + e[1]) / 2 + 40]; return { s, c, e }; });
  const bz = (p, u) => [0, 1].map(d => (1 - u) * (1 - u) * p.s[d] + 2 * (1 - u) * u * p.c[d] + u * u * p.e[d]);
  const roads = K.sheet(IW, IH + 40, g => { PTH.forEach(p => { const pts = Array.from({ length: 25 }, (_, i) => bz(p, i / 24)); pB_ribbon(g, pts, 46, 6); }); }, '#e6cf98', 23);
  const near = K.hills(IH * .965, 24, 14, 41, P.near);
  K.reseed(5150); const N = 340; const lights = Array.from({ length: N }, (_, i) => ({ k: i % 7, f: i / N, du: 2 + K.R() * 1.1, an: K.R() * 6.283, rr: Math.sqrt(K.R()), ph: K.R() * 6.3, off: (K.R() - .5) * 16 }));
  const tag = (() => { const c = K.mk(560, 110), g = c.getContext('2d'); K.reseed(77); g.beginPath(); [[8, 10], [552, 6], [556, 100], [6, 104]].forEach(([x, y], i) => { const a = x + (K.R() - .5) * 5, b = y + (K.R() - .5) * 5; i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath();
    g.fillStyle = '#f1e6cf'; g.fill(); K.tex(c, .25); g.fillStyle = '#17141a'; g.font = '900 40px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('THE PLAIN OF ARAFAT', 280, 58);
    g.fillStyle = '#C00000'; g.fillRect(40, 88, 480, 5); g.fillStyle = '#5a4d3a'; g.beginPath(); g.arc(280, 18, 7, 0, 6.29); g.fill(); return c; })();
  return function draw(t) {
    const tPeople = w(32, 'people'), tGather = w(32, 'gather'), tCourt = w(32, 'court'), tAllah = w(32, 'Allah.'), tPlain = w(32, 'plain'), tAraf = w(32, 'Arafat');
    const lc = pr(t, tCourt - .15, 1.2);                                             // the great light from above
    const L = .55 + .9 * lc + .3 * pulse(t, tAllah, 1.2) + .04 * Math.sin(t * 5.3) * Math.sin(t * 2.1);
    const zoom = 1.18 + .04 * cl((t - 228.6) / 4.3) - .22 * io(cl((t - tPlain + .2) / 1.3));   // slow push, then pull back wide on "plain of Arafat"
    const px = Math.sin(t * .42) * 10, py = Math.cos(t * .31) * 5 + 18 * io(cl((t - tPlain + .2) / 1.3));
    const LX = IW / 2 + px * .1, LY = 30;
    K.begin(zoom, LX, LY, L);
    // shaft of light and slow rays from above
    if (lc > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(0, 0, 0, CY0 + 40); g.addColorStop(0, P.lightA(.55 * lc)); g.addColorStop(1, P.lightA(.08 * lc)); ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(LX - 90, -60); ctx.lineTo(LX + 90, -60); ctx.lineTo(CX0 + 420, CY0 + 30); ctx.lineTo(CX0 - 420, CY0 + 30); ctx.closePath(); ctx.fill();
      for (let k = 0; k < 9; k++) { const an = Math.PI / 2 + (k - 4) * .2 + .06 * Math.sin(t * .5 + k * 1.3), len = 900, sw = .035; const gr = ctx.createLinearGradient(LX, LY, LX + Math.cos(an) * len, LY + Math.sin(an) * len);
        gr.addColorStop(0, P.lightA(.3 * lc)); gr.addColorStop(1, P.lightA(0)); ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(LX, LY); ctx.lineTo(LX + Math.cos(an - sw) * len, LY + Math.sin(an - sw) * len); ctx.lineTo(LX + Math.cos(an + sw) * len, LY + Math.sin(an + sw) * len); ctx.closePath(); ctx.fill(); }
      ctx.restore(); }
    K.put(far, px * .2, py * .2, .5, L, LX, LY);
    K.put(plain, px * .5, py * .5, .15, L, LX, LY); K.put(roads, px * .5, py * .5, .3, L, LX, LY); K.put(hill, px * .5, py * .5, .35, L, LX, LY);
    // countless lights stream in along the paths and settle around the hill; more come once "gather" is said
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const ox = px * .5, oy = py * .5;
    lights.forEach(l => { const ts = l.f < .2 ? 228.55 + l.f / .2 * (tGather - 228.55) : tGather + (l.f - .2) / .8 * (tAraf - .6 - tGather), u = (t - ts) / l.du; if (u < 0) return;
      let x, y, a; if (u < 1) { const e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; [x, y] = bz(PTH[l.k], e); x += l.off * (1 - e); a = Math.min(1, u * 5); }
      else { x = CX0 + Math.cos(l.an) * l.rr * 330; y = CY0 + 18 + Math.sin(l.an) * l.rr * 40; a = .7 + .3 * Math.sin(t * 4 + l.ph); }
      const r = 1.6 + 5 * cl((y - HY) / (IH - HY)); pB_orb(ctx, x + ox, y + oy, r, a * (.8 + .4 * lc), P); });
    // the gathered crowd as one warm glow that grows
    { const n = lights.filter(l => (t - (l.f < .2 ? 228.55 + l.f / .2 * (tGather - 228.55) : tGather + (l.f - .2) / .8 * (tAraf - .6 - tGather))) / l.du >= 1).length / N;
      ctx.save(); ctx.translate(CX0 + ox, CY0 + 18 + oy); ctx.scale(1, .14); pB_orb(ctx, 0, 0, 120 + 40 * n, .55 * n, P); ctx.restore(); }
    ctx.restore();
    K.put(near, px, py, .03, L, LX, LY);
    // a paper tag drops in on "plain of Arafat" and swings on its string
    if (t > tPlain - .3) { const u = t - tPlain + .3, drop = 1 - Math.exp(-u * 7) * Math.cos(u * 9), ang = .16 * Math.exp(-u * 1.1) * Math.sin(u * 3.4) + .02 * Math.sin(t * 1.4);
      const len = 260 * Math.min(drop, 1.08), ax = IW / 2 + px * .9, ay = -20, bx = ax + Math.sin(ang) * len, by = ay + Math.cos(ang) * len;
      ctx.save(); ctx.strokeStyle = 'rgba(40,30,20,.85)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.translate(bx, by); ctx.rotate(-ang); ctx.scale(.8, .8); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12; ctx.drawImage(tag, -280, -18);
      const hl = pulse(t, tAraf, 1.2); if (hl > 0) { ctx.shadowColor = 'transparent'; ctx.globalAlpha = hl * .45; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = P.lightA(1); ctx.fillRect(-280, -14, 560, 104); }
      ctx.restore(); }
    K.end(px, py);
  };
}
