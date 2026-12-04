// scenes c: trumpet2, phases, arafat, atom, records, justice, siraat, ph, pp, comment, end
(() => {
// ---------- local helpers ----------
const SCL = (cx, cy, tilt = 0, u = 1, op = 1) => {          // thin white balance scale, draws itself (u), tilts in degrees
  if (u <= 0) return ''; const a = tilt * Math.PI / 180, dx = 230 * Math.cos(a), dy = 230 * Math.sin(a), py = cy - 150;
  return `<g style="opacity:${op}" stroke="#fff" stroke-width="3" fill="none" filter="url(#glow)" pathLength="1">
  <path pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${1 - u}" d="M${cx} ${cy + 230} L${cx} ${py} M${cx - 120} ${cy + 230} L${cx + 120} ${cy + 230}"/>
  <path pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${1 - u}" d="M${cx - dx} ${py - dy} L${cx + dx} ${py + dy} M${cx - dx} ${py - dy} l-70 140 h140 z M${cx + dx} ${py + dy} l-70 140 h140 z"/></g>` +
  (u > .5 ? NODE(cx, py, 9) : '');
};
const pan = (cx, cy, tilt, side) => { const a = tilt * Math.PI / 180; return [cx + side * 230 * Math.cos(a), cy - 150 + side * 230 * Math.sin(a) + 120]; };
const BOOK = (x, y, col, u = 1, sc = 1) => { if (u <= 0) return ''; const lines = [30, 55, 80, 105].map((k, j) => { const lu = cl(u * 5 - 1 - j);
  return `<line x1="18" y1="${k}" x2="${18 + 74 * lu}" y2="${k}" stroke="#fff" stroke-opacity=".55" stroke-width="3"/><line x1="128" y1="${k}" x2="${128 + 74 * lu}" y2="${k}" stroke="#fff" stroke-opacity=".55" stroke-width="3"/>`; }).join('');
  return `<g transform="translate(${x} ${y}) scale(${sc})"><circle cx="110" cy="80" r="170" fill="url(#${col == '#3fbf8a' ? 'gg' : 'rg'})"/><path d="M0 0 Q55 -18 110 0 Q165 -18 220 0 V160 Q165 142 110 160 Q55 142 0 160Z" fill="#141217" stroke="${col}" stroke-width="3"/><line x1="110" y1="0" x2="110" y2="160" stroke="${col}" stroke-width="2"/>${lines}</g>`; };
const HAND = (x, y, flip = 1) => `<g transform="translate(${x} ${y}) scale(${flip} 1)" fill="none" stroke="#fff" stroke-width="3" filter="url(#glow)" stroke-linecap="round"><path d="M-40 -10 V-70 M-15 -10 V-92 M10 -10 V-86 M35 -10 V-62 M-65 32 L-40 -10 M-60 30 Q-60 122 -5 130 Q50 120 50 40 V-10 M-40 -10 H35"/></g>`;
const GRAVES = (y, n = 9, op = .45) => { let o = ''; for (let i = 0; i < n; i++) o += `<ellipse cx="${100 + i * 142}" cy="${y}" rx="52" ry="12" fill="#1b1a20" stroke="#e2b84f" stroke-opacity="${op}"/>`; return o; };
const CHIP = (x, y, wd, txt, u, tick = 0) => G(u, `<rect x="${x}" y="${y}" width="${wd}" height="46" rx="10" fill="#1a181d" stroke="rgba(255,255,255,.3)" stroke-width="1.5"/>` +
  T(x + 18, y + 30, txt, 16, 800, '#fff', 'start', 'letter-spacing="1.5"') + (tick ? G(tick, T(x + wd - 14, y + 31, '✓', 22, 900, '#3fbf8a', 'end'), { y: 0, pop: 1 }) : ''), { y: -20, pop: 1 });

// ---------- trumpet2 (line 29) ----------
DRAW.trumpet2 = t => {
  const a0 = s(29), tr = w(29, 'second trumpet'), cr = w(29, 'all creation'), hu = w(29, 'humans'), ra = w(29, 'raised'), gr = w(29, 'graves'), ori = w(29, 'original');
  snd('hit', tr, .9); imp(tr);
  const dawn = pr(t, a0, 3);
  let o = `<rect x="-100" y="${380 - 120 * dawn}" width="${W + 200}" height="${700}" fill="url(#dawn)" opacity="${dawn}"/>` + STARS(80, 0, 420, .5 * (1 - dawn * .6));
  // trumpet nodes
  o += `<line x1="300" y1="140" x2="1040" y2="140" stroke="#fff" stroke-width="2"/>` + NODE(440, 140, 9) + T(440, 108, 'TRUMPET 1', 16, 800, '#8d8890', 'middle', 'letter-spacing="2"');
  const nu = pr(t, tr, .3); o += NODE(900, 140, 9 + 6 * nu, nu > .5) + T(900, 104, 'TRUMPET 2', 16 + 6 * nu, 900, '#fff', 'middle', 'letter-spacing="2"');
  for (let k = 1; k <= 4; k++) { const q = ((t - tr) * .6 + k * .25) % 1; if (t > tr) o += `<circle cx="900" cy="140" r="${30 + q * 320}" fill="none" stroke="#fff" stroke-opacity="${(.5 * (1 - q)).toFixed(2)}" stroke-width="2"/>`; }
  o += G(pr(t, cr, .5), GRAVES(780));
  // light rising from the graves
  const ru = cl((t - ra) / 4); if (t > ra - .2) { srand(4242); for (let i = 0; i < 120; i++) { const x = 100 + Math.floor(rnd() * 9) * 142 + (rnd() - .5) * 90, sp = .4 + rnd(), ph = rnd();
    const yy = 780 - (((t - ra) * 90 * sp + ph * 400) % 520); const op = Math.min(1, (t - ra) * 2) * (yy > 300 ? 1 : (yy - 260) / 40);
    if (op > 0) o += `<line x1="${x.toFixed(1)}" y1="${yy.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(yy + 18 + sp * 20).toFixed(1)}" stroke="#ffe8a8" stroke-opacity="${(op * .8).toFixed(2)}" stroke-width="2"/>`; } }
  o += SX(t, cr, CX, 300, 'all creation', 54, '#fff');
  // callouts land on a grave rim (the place they rise from), and that grave lights up
  const ring = (x, a) => t > a ? `<ellipse cx="${x}" cy="780" rx="${52 + 8 * pr(t, a, .5)}" ry="${12 + 3 * pr(t, a, .5)}" fill="none" stroke="#ffe8a8" stroke-width="3" opacity="${(.9 * pr(t, a, .4)).toFixed(2)}" filter="url(#glow)"/>` : '';
  o += ring(242, hu) + CALL(t, hu, 242, 768, 130, 520, 'HUMANS AND JINN', 'start', 26);
  o += ring(952, ori) + CALL(t, ori, 952, 768, 800, 560, 'IN THEIR ORIGINAL BODIES', 'start', 26);
  o += G(pr(t, gr, .4), T(CX, 840, 'RAISED FROM THEIR GRAVES', 24, 800, '#e2b84f', 'middle', 'letter-spacing="5"'));
  return o;
};

// ---------- phases (30-31) ----------
DRAW.phases = t => {
  const th = w(30, 'third'), fp = w(30, 'final phase'), rs = w(30, 'resurrected'), ac = w(30, 'account');
  let o = '';
  const P = [['THIS LIFE', 260], ['BARZAKH', 670], ['AKHIRAH', 1080]], y = 470;
  o += `<line x1="260" y1="${y}" x2="1080" y2="${y}" stroke="#fff" stroke-width="2.5" opacity=".85"/>`;
  P.forEach(([n, x], i) => { const on = i == 2, u = on ? pr(t, th, .4) : 1;
    const g = NODE(x, y, on ? 14 : 11, on && u > .5) + T(x, y + 80, n, on ? 46 : 36, 900) + (i < 2 ? G(pr(t, s(30) + .3 + i * .4, .3), T(x, y - 40, '✓', 34, 900, '#3fbf8a'), { pop: 1 }) : '');
    o += on && u < .5 ? BLR(5, g, .5) : g; });
  o += BOX(t, th, 900, y + 20, 360, 92);
  o += TX(t, th, CX, 200, 'THE THIRD AND', 40, 900, '#8d8890', 'middle', 'letter-spacing="6"');
  o += G(pr(t, fp, .4), T(CX, 290, 'FINAL PHASE', 96, 900)) + BAR(t, fp + .2, 430, 312, 480, 12);
  o += SX(t, rs, CX, 690, 'resurrected', 56, '#fff');
  o += G(pr(t, ac, .4), T(CX, 770, 'TO GIVE AN ACCOUNT OF THEIR DEEDS', 26, 800, '#cfcac4', 'middle', 'letter-spacing="4"'));
  // background drift behind the quote card
  srand(3131); o += DIM(.5, PTS(60, CX, 470, 640, 420, '#fff', .4, 1.2));
  return o;
};

// ---------- arafat (32) ----------
DRAW.arafat = t => {
  const a0 = s(32), ga = w(32, 'gather'), co = w(32, 'court of Allah'), mb = w(32, 'Muslims believe'), pl = w(32, 'plain of Arafat');
  let o = `<circle cx="670" cy="60" r="${380 + 40 * Math.sin(t)}" fill="url(#wg)" opacity="${.5 + .3 * pr(t, co, .8)}"/><path d="M-100 520 L1440 520 L1440 1100 L-100 1100Z" fill="#121116"/>`;
  for (let i = 0; i < 12; i++) o += `<line x1="${-200 + i * 160}" y1="1000" x2="670" y2="520" stroke="#fff" stroke-opacity=".07"/>`;
  // points stream in from all sides and gather on the plain
  const g = cl((t - a0 + .3) / ((pl + 1) - a0)); srand(777);
  for (let i = 0; i < 700; i++) { const ang = rnd() * 6.283, d = Math.sqrt(rnd()), tx = 670 + Math.cos(ang) * 540 * d, ty = 690 + Math.sin(ang) * 140 * d;
    const side = rnd() * 6.283, sx = 670 + Math.cos(side) * 1100, sy = 600 + Math.sin(side) * 700, k = io(cl(g * 1.6 - rnd() * .6));
    const x = lerp(sx, tx, k), y = lerp(sy, ty, k), gold = i % 7 == 0;
    o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${gold ? 1.8 : 1.3}" fill="${gold ? '#ffe8a8' : '#fff'}" opacity="${(.25 + .6 * k).toFixed(2)}"/>`; }
  o += TX(t, ga, CX, 170, 'ALL WILL GATHER', 30, 800, '#8d8890', 'middle', 'letter-spacing="8"');
  o += G(pr(t, co, .45), T(CX, 260, 'THE COURT OF ALLAH', 64, 900), { pop: 1 });
  o += SX(t, mb, CX, 340, 'Muslims believe it will be…', 40, '#cfcac4');
  o += CALL(t, pl, 670, 650, 760, 450, 'THE PLAIN OF ARAFAT', 'start', 32);
  return o;
};

// ---------- atom (33-34) ----------
DRAW.atom = t => {
  const rc = w(33, 'record of their deeds'), sg = w(33, 'slightest good'), sb = w(33, 'slightest bad'), me = w(33, 'measured');
  snd('tick', sg, .7); snd('tick', sb, .7); imp(me);
  const su = pr(t, sg - 1.0, .8);
  // tilt: good side down, then bad side down, then sways gently (behind quote)
  let tilt = 0; tilt = lerp(0, -9, io(cl((t - sg - .45) / .5))); tilt = lerp(tilt, 7, io(cl((t - sb - .45) / .5)));
  if (t > me) tilt = 7 * Math.cos((t - me) * 1.1);
  const cx = 760, cy = 430;
  let o = '';
  o += G(pr(t, rc, .5), BOOK(90, 330, '#fff', pr(t, rc, 1.4), 1) + T(200, 560, 'RECORD OF DEEDS', 22, 800, '#fff', 'middle', 'letter-spacing="3"'));
  o += SCL(cx, cy, tilt, su);
  const drop = (a, side, col, grad, lab, lx) => { if (t < a - .1) return ''; const [px, py] = pan(cx, cy, tilt, side); const k = io(cl((t - a) / .45)), y = lerp(110, py - 12, k);
    return `<circle cx="${px}" cy="${y}" r="34" fill="url(#${grad})"/><circle cx="${px}" cy="${y}" r="9" fill="${col}" filter="url(#glow)"/>` + (k >= 1 ? CALL(t, a + .45, px, py - 12, lx, 170, lab, 'start', 24) : ''); };
  o += drop(sg, -1, '#3fbf8a', 'gg', 'SLIGHTEST GOOD', 470) + drop(sb, 1, '#ff4040', 'rg', 'SLIGHTEST BAD', 900);
  o += G(pr(t, me, .35), `<g filter="url(#rglow)">${T(CX, 820, 'MEASURED', 74, 900)}</g>`, { pop: 1, y: 0 });
  return o;
};

// ---------- records (35) ----------
DRAW.records = t => {
  const ri = w(35, 'righteous'), rh = w(35, 'right hands'), rj = w(35, 'rejoicing'), si = w(35, 'sinners'), lh = w(35, 'left hands'), bb = w(35, 'behind their backs'), sa = w(35, 'sad');
  let o = `<line x1="670" y1="110" x2="670" y2="820" stroke="#fff" stroke-opacity="${.3 * pr(t, s(35), .5)}" stroke-width="2"/>`;
  const rightOn = t < si - .2, k = pr(t, si - .2, .4);
  // glowing box follows the side being spoken
  const bx = lerp(720, 60, k);
  o += `<rect x="${bx}" y="150" width="560" height="660" rx="16" fill="rgba(255,255,255,.03)" stroke="#fff" stroke-width="2.5" filter="url(#glow)" opacity="${pr(t, ri, .5)}"/>`;
  // right side: righteous, green book
  const R = G(pr(t, ri, .45), T(1000, 240, 'THE RIGHTEOUS', 44, 900)) + G(pr(t, rh, .5), BOOK(890, 340, '#3fbf8a', pr(t, rh, 1.4)) + T(1000, 590, 'RIGHT HAND', 30, 900, '#3fbf8a', 'middle', 'letter-spacing="4"'), { pop: 1 }) +
    SX(t, rj, 1000, 690, 'rejoicing', 64, '#fff');
  o += DIM(rightOn ? 1 : lerp(1, .45, k), R);
  const L = G(pr(t, si, .45), T(340, 240, 'THE SINNERS', 44, 900)) + G(pr(t, lh, .5), BOOK(230, 340, '#C00000', pr(t, lh, 1.4)) + T(340, 590, 'LEFT HAND', 30, 900, '#ff6a6a', 'middle', 'letter-spacing="4"'), { pop: 1 }) +
    SX(t, bb, 340, 660, 'or behind their backs', 40, '#cfcac4') + G(pr(t, sa, .4), T(340, 750, 'SAD', 40, 900, '#ff6a6a', 'middle', 'letter-spacing="8"'));
  o += L;
  snd('pop', rh, .5); snd('pop', lh, .5);
  return o;
};

// ---------- justice (36) ----------
DRAW.justice = t => {
  const sc = w(36, 'second chance'), rf = w(36, 'refuse'), ni = w(36, 'No injustice'), dj = w(36, 'divine justice'), hf = w(36, 'hands and feet'), te = w(36, 'testify');
  let o = '';
  const fade = 1 - .7 * pr(t, rf, .6);
  o += G(pr(t, sc, .5), `<g style="opacity:${fade}">${S(330, 200, 'a second chance?', 56)}</g>`, { y: 10 });
  o += HOT(t, rf, 980, 210, 'REFUSED', 84);
  // the scale wobbles then levels perfectly on "No injustice"
  const lv = io(cl((t - ni) / .6)), tilt = (1 - lv) * 10 * Math.sin((t - s(36)) * 3);
  o += SCL(670, 500, tilt, pr(t, ni - .6, .7));
  o += G(pr(t, ni, .45), T(CX, 820, 'NO INJUSTICE', 54, 900, '#fff', 'middle', 'letter-spacing="4"'), { pop: 1 });
  o += SX(t, dj, CX, 320, 'divine justice', 44, '#cfcac4');
  o += G(pr(t, hf, .5), HAND(210, 520, 1) + HAND(1130, 520, -1)) + G(pr(t, te, .4), T(210, 700, 'TESTIFY', 26, 800, '#fff', 'middle', 'letter-spacing="5"') + T(1130, 700, 'TESTIFY', 26, 800, '#fff', 'middle', 'letter-spacing="5"'));
  return o;
};

// ---------- siraat (37-38) ----------
DRAW.siraat = t => {
  const br = w(37, 'bridge'), si = w(37, 'Siraat'), he = w(37, 'Hell'), pa = w(37, 'Paradise'), th = w(37, 'thinner'), sh = w(37, 'sharper');
  const pi = w(38, 'pious'), cr = w(38, 'cross'), li = w(38, 'lightning'), sn = w(38, 'sinners'), sl = w(38, 'slip'), fa = w(38, 'fall into Hell');
  imp(li); snd('hit', li, .7);
  const hu = pr(t, he, .8), pu = pr(t, pa, .8);
  let o = `<ellipse cx="670" cy="${980 - 40 * hu}" rx="900" ry="330" fill="url(#rg)" opacity="${hu}"/><circle cx="1340" cy="380" r="${360 + 20 * Math.sin(t)}" fill="url(#gg)" opacity="${pu}"/>`;
  srand(55); for (let i = 0; i < 40; i++) { const x = rnd() * W, sp = .5 + rnd(), y = 900 - (((t - he) * 60 * sp + rnd() * 300) % 300); if (t > he) o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + rnd() * 1.5).toFixed(1)}" fill="#ff7a3a" opacity="${(.6 * hu).toFixed(2)}"/>`; }
  o += AR(t, si, CX, 210, 'الصراط', 140) + TX(t, si + .3, CX, 280, 'SIRAAT', 28, 800, '#fff', 'middle', 'letter-spacing="10"');
  // the line becomes a hair-thin bridge
  const bu = pr(t, br, .8), thin = lerp(5, 1.1, pr(t, th, .8));
  if (bu) o += `<rect x="40" y="${470 - 14 - thin / 2}" width="${1260 * bu}" height="28" fill="url(#wg)" opacity=".35"/><rect x="40" y="${470 - thin / 2}" width="${1260 * bu}" height="${thin}" fill="#fff"/>` + NODE(40, 470, 8);
  o += G(hu, T(130, 800, 'HELL', 30, 900, '#ff6a6a', 'middle', 'letter-spacing="6"')) + G(pu, T(1200, 420, 'PARADISE', 26, 900, '#3fbf8a', 'middle', 'letter-spacing="5"'));
  o += CALL(t, th, 420, 470, 250, 610, 'THINNER THAN A HAIR', 'start', 24) + CALL(t, sh, 880, 470, 760, 610, 'SHARPER THAN A SWORD', 'start', 24);
  // line 38: the pious cross; lightning streak; sinners slip and fall
  if (t > pi) { srand(99); for (let i = 0; i < 6; i++) { const q = ((t - pi) * (.12 + rnd() * .1) + i / 6) % 1; o += DOT(40 + q * 1260, 470, 3.5); } }
  o += DIM(1 - pr(t, li - .2, .3), SX(t, pi, CX, 380, 'the pious cross', 44, '#fff'));
  if (t > li - .05 && t < li + .7) { const k = cl((t - li) / .35); const x0 = 40 + 1260 * Math.max(0, k - .35), op = 1 - cl((t - li - .35) / .35); o += `<rect x="${x0}" y="452" width="${1260 * k + 40 - x0}" height="36" rx="18" fill="url(#wg)" opacity="${op}"/><rect x="${x0}" y="466" width="${1260 * k + 40 - x0}" height="8" rx="4" fill="#fff" opacity="${op}"/>`; }
  o += G(pr(t, li, .35), T(CX, 385, 'AS FAST AS LIGHTNING', 38, 900, '#fff', 'middle', 'letter-spacing="4"'), { pop: 1 });
  if (t > sl - .1) { srand(17); for (let i = 0; i < 8; i++) { const x = 300 + rnd() * 700, d = t - sl - i * .12; if (d > 0) { const y = 470 + 400 * d * d; if (y < 860) o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#ff6a3a" filter="url(#glow)"/>`; } } }
  o += G(pr(t, fa, .4), T(CX, 720, 'THE SINNERS SLIP AND FALL', 28, 800, '#ff6a6a', 'middle', 'letter-spacing="4"'));
  snd('pop', sl, .5);
  return o;
};

// ---------- ph (39-41) ----------
DRAW.ph = t => {
  const pa = w(39, 'Paradise'), pb = w(39, 'permanent bliss'), wi = w(39, 'wishes'), he = w(39, 'Hell'), to = w(39, 'torture'), fr = w(40, 'final resting'), q41 = s(41);
  imp(fr);
  const gu = pr(t, pa, .8), ru = pr(t, he, .8);
  let o = `<rect x="0" y="0" width="670" height="${H}" fill="url(#gg)" opacity="${.5 * gu}"/><rect x="670" y="0" width="670" height="${H}" fill="url(#rg)" opacity="${.7 * ru}"/>`;
  if (gu) { o += `<path d="M0 ${640 + 6 * Math.sin(t * 1.5)} Q170 ${600 + 10 * Math.sin(t)} 335 ${650} T670 630" stroke="#7fd8ff" stroke-opacity="${.6 * gu}" stroke-width="10" fill="none"/>`;
    srand(21); for (let i = 0; i < 14; i++) { const x = 40 + rnd() * 590, y = 520 + rnd() * 130, r = 18 + rnd() * 26; o += `<circle cx="${x.toFixed(1)}" cy="${(y + 4 * Math.sin(t + i)).toFixed(1)}" r="${(r * gu).toFixed(1)}" fill="#3fbf8a" opacity=".22"/>`; } }
  if (ru) { srand(33); for (let i = 0; i < 90; i++) { const x = 700 + rnd() * 600, sp = .4 + rnd(), y = 850 - (((t - he) * 70 * sp + rnd() * 500) % 600); o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + rnd() * 1.8).toFixed(1)}" fill="#ff7a3a" opacity="${(ru * (.3 + .6 * rnd())).toFixed(2)}"/>`; } }
  o += AR(t, pa, 335, 250, 'الجنة', 140) + TX(t, pa + .3, 335, 320, 'PARADISE', 30, 900, '#fff', 'middle', 'letter-spacing="6"');
  o += AR(t, he, 1005, 250, 'جهنم', 140) + TX(t, he + .3, 1005, 320, 'HELL', 30, 900, '#fff', 'middle', 'letter-spacing="6"');
  o += SX(t, pb, 335, 410, 'permanent bliss', 44) + G(pr(t, wi, .4), T(335, 470, 'ALL WISHES FULFILLED', 22, 800, '#3fbf8a', 'middle', 'letter-spacing="4"'));
  o += SX(t, to, 1005, 410, 'torture, pain & misery', 40);
  // line 40: both halves lock under one box
  o += BOX(t, fr, 270, 720, 800, 100) + G(pr(t, fr + .1, .4), T(CX, 788, 'THE FINAL RESTING PLACES', 42, 900), { pop: 1 });
  // behind quote 41: the scale tips heavy then light
  if (t > q41) { const k = t - q41, tilt = k < 7 ? -8 * io(cl(k / 1.2)) : lerp(-8, 8, io(cl((k - 7) / 1.2))); o += SCL(670, 460, tilt + Math.sin(t * 1.3) * 1.5, pr(t, q41, .8), .9); }
  return o;
};

// ---------- pp (42-46) ----------
DRAW.pp = t => {
  const a0 = s(42), hr = w(42, 'Here they are'), c43 = s(43), c44 = s(44), c45 = s(45), wr = w(46, 'Write this one answer'), cv = w(46, 'covered');
  imp(cv);
  let o = '';
  const chips = ['M/J 2018 · 2058/22 · Q4a', 'O/N 2018 · 2058/21 · Q5a', 'O/N 2022 · 0493/22 · Q5a', 'M/J 2018 · 2058/22 · SIX ARTICLES OF FAITH'];
  const done = [0, c44 + 1.5, s(45), w(45, 'teach') + .4];
  chips.forEach((c, i) => { const x = 160 + (i % 2) * 530, y = 86 + Math.floor(i / 2) * 56; o += CHIP(x, y, 490, c, pr(t, hr + i * .25, .4), t > wr ? pr(t, wr + i * .15, .3) : 0); snd('pop', hr + i * .25, .4); });
  o += TX(t, a0, CX, 232, 'ONE ANSWER COVERS THEM ALL', 22, 800, '#8d8890', 'middle', 'letter-spacing="6"');
  // typed wording cards: the active one is big; earlier ones shrink aside with a tick
  const cards = [[43, 'ALSO ASKED AS', '', 'Write in detail about Muslim belief in Life after Death and the Day of Judgement.'],
    [44, 'OCT/NOV 2022 · <span>0493/22</span> · Q5a', '', 'Give a descriptive account of Muslim belief in life after death and the Day of Judgement.'],
    [45, 'MAY/JUN 2018 · <span>2058/22</span>', '', 'List the Six Articles of Faith and give an account of what any two of them teach.']];
  const fin = pr(t, wr - .2, .6);
  cards.forEach(([i, hd, , q], k) => {
    const start = s(i) - .2, next = k < 2 ? s(cards[k + 1][0]) - .2 : wr - .2; if (t < start) return;
    const inU = pr(t, start, .45), outU = t > next ? pr(t, next, .5) : 0;
    // big position → small slot at the bottom row
    const bx = 150, by = 280, sx = 73 + k * 410, sy = 560 + 60 * (1 - fin), sc = lerp(1, .36, outU);
    const x = lerp(bx, sx, outU), y = lerp(by + (1 - inU) * 80, sy, outU);
    const tick = outU > .9 ? `<div style="position:absolute;right:18px;bottom:12px;font:900 54px Inter;color:#3fbf8a">✓</div>` : '';
    PCARD(t, x, y, 1040, [hd, ''], qwords(i, q), 38, tick, `opacity:${inU};transform:scale(${sc.toFixed(4)});transform-origin:0 0`);
  });
  // line 46: link everything into ONE ANSWER
  if (t > wr - .3) { [260, 670, 1080].forEach((x, k) => { o += LINE(t, wr + k * .15, [[x, 640], [x, 700], [670, 700], [670, 740]], .6); }); }
  o += BOX(t, wr + .4, 420, 740, 500, 100) + G(pr(t, wr + .5, .4), T(CX, 808, 'ONE ANSWER', 56, 900), { pop: 1 });
  return o;
};

// ---------- comment (47) ----------
DRAW.comment = t => {
  const a0 = s(47), cd = w(47, 'Comment DAY'), da = w(47, 'DAY'), se = w(47, "I'll send");
  imp(da); snd('pop', da, .7);
  const pu = pr(t, a0 - .2, .5);
  let o = `<circle cx="670" cy="470" r="${400 + 20 * Math.sin(t * 2)}" fill="url(#rg)" opacity="${pu}"/>`;
  const ph = `<rect x="505" y="130" width="330" height="640" rx="44" fill="#141217" stroke="#fff" stroke-width="3"/><rect x="625" y="148" width="90" height="22" rx="11" fill="#000"/>` +
    `<rect x="530" y="190" width="280" height="420" rx="10" fill="#1d1b21"/>` + T(CX, 380, 'LIFE AFTER', 30, 900) + T(CX, 420, 'DEATH', 30, 900) + S(CX, 470, '& the Day of Judgement', 24, '#cfcac4') +
    `<rect x="530" y="670" width="280" height="62" rx="31" fill="#fff"/>`;
  o += G(pu, ph, { y: 60 });
  const typed = 'DAY'.slice(0, Math.max(0, Math.min(3, Math.floor((t - da) / .12) + 1)));
  if (t > da - .05) o += T(560, 712, typed, 30, 900, '#111', 'start');
  if (Math.floor(t * 2) % 2 == 0 || t < da) o += `<rect x="${562 + typed.length * 21}" y="684" width="3" height="36" fill="#C00000"/>`;
  o += SX(t, a0, 260, 420, 'Want this', 52, '#fff') + SX(t, a0 + .2, 260, 480, 'full answer?', 52, '#fff');
  o += G(pr(t, cd, .4), T(CX, 840, 'COMMENT “DAY”', 44, 900, '#fff', 'middle', 'letter-spacing="4"'), { pop: 1 });
  o += G(pr(t, se, .4), T(1100, 450, "I'll send it", 30, 800, '#fff', 'middle') + T(1100, 490, 'to you', 30, 800, '#fff', 'middle') + `<path d="M1000 470 L870 470" stroke="#fff" stroke-width="2" stroke-dasharray="2 8" stroke-linecap="round"/>`);
  return o;
};

// ---------- end (48) ----------
DRAW.end = t => {
  const a0 = s(48), fo = w(48, 'Follow'), ne = w(48, 'next one');
  const u = pr(t, a0 - .4, .6);
  let o = G(u, T(CX, 250, 'LEARN WITH', 60, 900, '#fff', 'middle', 'letter-spacing="14"'));
  o += G(u, S(CX, 390, 'Haris', 180)) + BAR(t, a0, 490, 412, 360, 14);
  o += G(pr(t, fo, .4), T(CX, 560, '▶  YouTube · Learn with Haris · @learnwithHY', 30, 700));
  o += G(pr(t, fo + .3, .4), T(CX, 620, '◉  Instagram · @muhammadharisrashid', 30, 700));
  o += G(pr(t, fo + .6, .4), T(CX, 680, '✆  WhatsApp · 0327 505 9815', 30, 700));
  o += SX(t, ne, CX, 790, 'see you in the next one', 40, '#cfcac4');
  return o;
};
})();
