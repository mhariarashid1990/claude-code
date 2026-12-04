// Akhirah v2 engine: timing, animated primitives, Vox camera, quote cards, captions, notes panel.
// Scene files only fill DRAW[id] = t => svgString (they may also call HTML(html) to add HTML on top of the SVG).
// All times are on the FILM clock (voice sped to 1.05x): use s(i), e(i), w(i,'word') — never raw numbers from timing.json.
const R = 1.05, W = 1340, H = 953, CX = 670, CY = 476;
let LN = [], OUTLINE = [], DUR = 0;
const DRAW = {};
// Scene order and the script lines each covers (inclusive). Quote lines inside a scene get an automatic quote card.
const SCENES = [
 ['welcome',0,0],['title',1,1],['hook',2,4],['years',5,5],['story',6,6],['arch',7,7],['iman',8,8],['pillars',9,10],
 ['taqwa',11,11],['test',12,12],['account',13,14],['death',15,15],['barzakh',16,17],['munkar',18,19],['wait',20,20],
 ['hour',21,21],['israfil',22,22],['trumpet1',23,24],['cosmos',25,27],['void',28,28],['trumpet2',29,29],['phases',30,31],
 ['arafat',32,32],['atom',33,34],['records',35,35],['justice',36,36],['siraat',37,38],['ph',39,41],['pp',42,46],
 ['comment',47,47],['end',48,48]];
// one marker phrase per quote card (must appear inside the quote text)
const MARK = {10:'the Last day',14:'brought back',17:'a barrier (Barzakh)',24:'scattered moths',26:'the sun is folded up',
 27:'the sky is split open',31:'past records',34:"atom's weight of good",41:'scale of good deeds will be heavier'};
const NOQUOTECARD = new Set([8]);              // Iman-e-Mufassal is shown as a step rail by its scene
const NOCAP = [[3,0],[8,'"'],[43,'"'],[44,'"'],[45,'"']]; // [line, from]: captions hidden from that point of the line

// ---------- clock ----------
let COLLECT = false, REC = [], IMPS = [], SND = [];
const s = i => LN[i].start, e = i => LN[i].end;
function tc(i, k) { const l = LN[i]; let v = l.wts[0]; for (const x of l.wts) { if (x[0] <= k) v = x; else break; } return v[1]; }
function w(i, sub) { const k = LN[i].text.indexOf(sub); if (k < 0) console.warn('w(): not found', i, sub); const r = k < 0 ? s(i) : tc(i, k); if (COLLECT) REC.push(r); return r; }
function imp(a) { if (COLLECT) IMPS.push(a); return a; }               // +4% impact zoom at time a
function snd(type, a, gain = 1) { if (COLLECT) SND.push({ type, t: a, gain }); return a; } // 'pop' | 'tick' | 'hit'
// ---------- easing ----------
const cl = x => Math.max(0, Math.min(1, x)), oc = x => 1 - Math.pow(1 - x, 3), io = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const back = x => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const pr = (t, a, d = .45) => oc(cl((t - a) / d));                  // 0..1 progress from time a over d seconds
const lerp = (a, b, u) => a + (b - a) * u;
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const srand = n => { seed = n; };
const esc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;');
let UID = 0; const uid = () => 'u' + (UID++);
let HT = []; const HTML = html => { HT.push(html); return ''; };
// ---------- static primitives ----------
const T = (x, y, t, z = 40, wt = 900, f = '#f4f1ec', a = 'middle', ex = '') => `<text x="${x}" y="${y}" font-family="Inter" font-weight="${wt}" font-size="${z}" fill="${f}" text-anchor="${a}" ${ex}>${esc(t)}</text>`;
const S = (x, y, t, z = 48, f = '#f4f1ec', a = 'middle') => `<text x="${x}" y="${y}" font-family="ISerif" font-style="italic" font-size="${z}" fill="${f}" text-anchor="${a}">${esc(t)}</text>`;
const DOT = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r * 2.6}" fill="url(#wg)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" filter="url(#glow)"/>`;
const NODE = (x, y, r = 11, on = false) => (on ? `<circle cx="${x}" cy="${y}" r="${r * 3}" fill="url(#rg)"/>` : '') + `<circle cx="${x}" cy="${y}" r="${r}" fill="#C00000" stroke="#fff" stroke-width="3"/>`;
// ---------- animated wrapper: everything appears with fade + rise + unblur (mode 'pop' adds an overshoot scale) ----------
function G(u, inner, o = {}) {
  if (u <= 0.001) return '';
  const y = o.y ?? 26, b = o.b ?? 8, sc = o.pop ? (.82 + .18 * back(u)) : 1, x = o.x ?? 0;
  const f = u < .999 && b ? `filter:blur(${((1 - u) * b).toFixed(2)}px);` : '';
  return `<g style="opacity:${Math.min(1, u * 1.4).toFixed(3)};transform-box:fill-box;transform-origin:center;transform:translate(${((1 - u) * x).toFixed(1)}px,${((1 - u) * y).toFixed(1)}px) scale(${sc.toFixed(4)});${f}">${inner}</g>`;
}
const DIM = (k, inner) => `<g style="opacity:${k}">${inner}</g>`;         // dim / hide a group
const BLR = (px, inner, op = .5) => `<g style="filter:blur(${px}px);opacity:${op}">${inner}</g>`; // blurred "not yet" state
// text that appears on its word
const TX = (t, a, x, y, str, z = 40, wt = 900, f = '#f4f1ec', an = 'middle', ex = '') => G(pr(t, a, .4), T(x, y, str, z, wt, f, an, ex));
const SX = (t, a, x, y, str, z = 48, f = '#f4f1ec', an = 'middle') => G(pr(t, a, .5), S(x, y, str, z, f, an));
// heavy word with red glow (cinematic type) + impact
const HOT = (t, a, x, y, str, z = 90) => { imp(a); snd('hit', a, .8); return G(pr(t, a, .35), `<g filter="url(#rglow)">${T(x, y, str, z, 900)}</g>`, { pop: 1, y: 0, b: 10 }); };
// red bar wiping in left to right (put it AFTER the text it underlines, under the baseline)
const BAR = (t, a, x, y, wd, h = 12) => { const u = pr(t, a, .35); return u ? `<rect x="${x}" y="${y}" width="${(wd * u).toFixed(1)}" height="${h}" fill="#C00000"/>` : ''; };
// glowing white box that draws itself
const BOX = (t, a, x, y, wd, h, r = 14) => { const u = pr(t, a, .5); if (!u) return ''; snd('pop', a, .6);
  return `<rect x="${x}" y="${y}" width="${wd}" height="${h}" rx="${r}" fill="rgba(255,255,255,${.04 * u})" stroke="#fff" stroke-width="2.5" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${(1 - u).toFixed(3)}" filter="url(#glow)"/>`; };
// white hierarchy line drawn along points; a glow dot runs at its head, then keeps travelling along it
function LINE(t, a, pts, d = .7) {
  const u = pr(t, a, d); if (!u) return '';
  let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const q = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(q); L += q; }
  const at = k => { let r = k * L; for (let i = 0; i < seg.length; i++) { if (r <= seg[i]) return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r / seg[i], pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r / seg[i]]; r -= seg[i]; } return pts[pts.length - 1]; };
  const dp = u < 1 ? u : ((t - a - d) * .45) % 1, p = at(dp);
  return `<path d="M${pts.map(p => p.join(',')).join(' L')}" fill="none" stroke="#fff" stroke-width="2.5" opacity=".9" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${(1 - u).toFixed(3)}" filter="url(#glowL)"/>` + DOT(p[0], p[1], 5);
}
// dotted callout from (x1,y1) to (x2,y2) with a label at the end
function CALL(t, a, x1, y1, x2, y2, lab, an = 'start', z = 26) {
  const u = pr(t, a, .45); if (!u) return ''; snd('pop', a, .5);
  const xe = lerp(x1, x2, u), ye = lerp(y1, y2, u), lx = x2 + (an == 'start' ? 14 : an == 'end' ? -14 : 0);
  return `<line x1="${x1}" y1="${y1}" x2="${xe}" y2="${ye}" stroke="#fff" stroke-width="2.4" stroke-dasharray="2 8" stroke-linecap="round"/>` + NODE(x1, y1, 6) + G(pr(t, a + .25, .35), T(lx, y2 + z * .35, lab, z, 800, '#fff', an, 'letter-spacing="2"'));
}
// gold Arabic calligraphy with an ink-brush reveal (right to left) — key terms only, never Qur'an verses
function AR(t, a, x, y, txt, z = 140, op = 1) {
  const u = pr(t, a, .9); if (!u) return ''; snd('pop', a, .4);
  const wd = z * txt.length * .62 + 40, id = uid();
  return `<clipPath id="${id}"><rect x="${x + wd / 2 - wd * u}" y="${y - z * 1.3}" width="${wd * u + 4}" height="${z * 1.9}"/></clipPath>` +
    `<g clip-path="url(#${id})" style="opacity:${op};${u < 1 ? `filter:blur(${((1 - u) * 6).toFixed(1)}px)` : ''}"><text x="${x}" y="${y}" font-family="Amiri" font-size="${z}" fill="#e2b84f" text-anchor="middle" filter="url(#brush)">${txt}</text></g>`;
}
// blur step rail: items = [[label, time], ...]; past items get a tick, the current one a glowing box, future ones stay blurred
function RAIL(t, items, x, y, gap, z = 34, bw = 560, hot = []) {
  let o = `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + gap * (items.length - 1)}" stroke="#fff" stroke-width="2" opacity=".4"/>`;
  let cur = -1; items.forEach(([, a], i) => { if (t >= a) cur = i; });
  items.forEach(([lab, a], i) => {
    snd('tick', a, .5); const yy = y + gap * i, st = i < cur ? 'd' : i == cur ? 'c' : 'f', u = pr(t, a, .35), red = hot.includes(i);
    const body = (st == 'c' ? `<rect x="${x + 30}" y="${yy - gap / 2 + 7}" width="${bw}" height="${gap - 14}" rx="12" fill="rgba(255,255,255,.04)" stroke="#fff" stroke-width="2.5" filter="url(#glow)" opacity="${u}"/>` : '') +
      NODE(x, yy, 10) + (red && st != 'f' ? `<g filter="url(#rglow)">${T(x + 52, yy + z * .36, lab, z, 900, '#fff', 'start')}</g>` : T(x + 52, yy + z * .36, lab, z, st == 'c' ? 900 : 700, st == 'd' ? '#cfcac4' : '#fff', 'start')) +
      (st == 'd' ? T(x + bw + 14, yy + 12, '✓', 30, 900, '#3fbf8a', 'end') : '');
    o += st == 'f' ? BLR(5, body, .45) : `<g style="${u < 1 ? `filter:blur(${((1 - u) * 5).toFixed(1)}px)` : ''}">${body}</g>`;
  });
  return o;
}
// the journey timeline: 10 stations. act = active index (-1 none); blurAll blurs all except act; u = draw progress 0..1
const ST = ['THIS LIFE', 'DEATH', 'BARZAKH', 'TRUMPET 1', 'TRUMPET 2', 'GATHERING', 'RECORDS', 'SCALE', 'SIRAAT', 'PARADISE / HELL'];
function TL(y, act = -1, blurAll = false, x0 = 70, x1 = 1270, u = 1, labels = true) {
  const xe = lerp(x0 - 40, x1 + 40, u); let o = `<line x1="${x0 - 40}" y1="${y}" x2="${xe}" y2="${y}" stroke="#fff" stroke-width="2.5" opacity=".85"/>`;
  for (let i = 0; i < ST.length; i++) { const x = x0 + (x1 - x0) * i / (ST.length - 1); if (x > xe) break; const on = i == act;
    for (let k = 1; k < 4 && i < ST.length - 1; k++) { const tx = x + (x1 - x0) / (ST.length - 1) * k / 4; o += `<line x1="${tx}" y1="${y - 6}" x2="${tx}" y2="${y + 6}" stroke="#fff" opacity=".35"/>`; }
    const g = NODE(x, y, on ? 13 : 9, on) + (labels ? T(x, y - 30, ST[i], on ? 20 : 15, 800, '#fff', 'middle', 'letter-spacing="1.5"') : '');
    o += blurAll && !on ? BLR(4, g, .5) : g; }
  return o;
}
// seeded star field / point clouds
const STARS = (n, y0 = 0, y1 = H, o = .7) => { let q = ''; for (let i = 0; i < n; i++) q += `<circle cx="${(rnd() * W).toFixed(1)}" cy="${(y0 + rnd() * (y1 - y0)).toFixed(1)}" r="${(rnd() * 1.8 + .4).toFixed(1)}" fill="#fff" opacity="${(rnd() * o + .15).toFixed(2)}"/>`; return q; };
const PTS = (n, cx, cy, rx, ry, col = '#fff', o = .8, r0 = 1.6) => { let q = ''; for (let i = 0; i < n; i++) { const a = rnd() * 6.283, d = Math.sqrt(rnd()); q += `<circle cx="${(cx + Math.cos(a) * rx * d).toFixed(1)}" cy="${(cy + Math.sin(a) * ry * d).toFixed(1)}" r="${(rnd() * r0 + .5).toFixed(1)}" fill="${col}" opacity="${(rnd() * o + .1).toFixed(2)}"/>`; } return q; };
// HTML typed card (past paper): words appear on their spoken times. words = [[word, time]], hd = [left, right]
function PCARD(t, x, y, wd, hd, words, z = 36, extra = '', style = '') {
  const sp = words.map(([wd_, a]) => { const u = cl((t - a + .04) / .16); return `<span class="wd" style="opacity:${(.1 + .9 * u).toFixed(2)};transform:translateY(${((1 - u) * 10).toFixed(1)}px)">${esc(wd_)}</span>`; }).join('');
  return HTML(`<div class="card" style="left:${x}px;top:${y}px;width:${wd}px;${style}"><div class="hd"><div>${hd[0]}</div><div>${hd[1] || ''}</div></div><div class="q" style="font-size:${z}px">${sp}</div>${extra}</div>`);
}
// words of a quoted passage inside line i, with their spoken times: [[word, time, charIndex], ...]
function qwords(i, q) { const tx = LN[i].text, k0 = tx.indexOf(q); const out = []; const re = /\S+/g; let m; while ((m = re.exec(q))) out.push([m[0], tc(i, k0 + m.index), k0 + m.index]); return out; }
const DEFS = `<defs>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="rglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur in="SourceAlpha" stdDeviation="14"/><feFlood flood-color="#C00000" flood-opacity=".9"/><feComposite operator="in" in2="SourceAlpha"/><feGaussianBlur stdDeviation="10" result="r"/><feMerge><feMergeNode in="r"/><feMergeNode in="r"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="glowL" filterUnits="userSpaceOnUse" x="-400" y="-400" width="2140" height="1753"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="soft"><feGaussianBlur stdDeviation="30"/></filter>
<filter id="brush" x="-20%" y="-30%" width="140%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="9"/><feGaussianBlur stdDeviation=".6" result="d"/><feGaussianBlur in="d" stdDeviation="16" result="g"/><feColorMatrix in="g" values="1 0 0 0 0  0 .8 0 0 0  0 0 .3 0 0  0 0 0 .55 0" result="g2"/><feMerge><feMergeNode in="g2"/><feMergeNode in="d"/></feMerge></filter>
<radialGradient id="rg"><stop offset="0" stop-color="#C00000" stop-opacity=".55"/><stop offset="1" stop-color="#C00000" stop-opacity="0"/></radialGradient>
<radialGradient id="wg"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="gg"><stop offset="0" stop-color="#3fbf8a" stop-opacity=".5"/><stop offset="1" stop-color="#3fbf8a" stop-opacity="0"/></radialGradient>
<radialGradient id="au"><stop offset="0" stop-color="#e2b84f" stop-opacity=".55"/><stop offset="1" stop-color="#e2b84f" stop-opacity="0"/></radialGradient>
<linearGradient id="dawn" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e2b84f" stop-opacity=".45"/><stop offset=".5" stop-color="#C00000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
</defs>`;
