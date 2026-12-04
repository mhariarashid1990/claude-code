// Akhirah v2 boot: loads timing, builds scene windows, Vox camera, quote cards, captions, notes; exposes ready/renderAt.
let BND = [], BEATS = [], SHOTS = [[1.0, 0, 0], [1.05, -22, 18], [1.035, 20, 12], [1.06, 0, 24], [1.03, -16, 10], [1.05, 18, 20]];
function sceneAt(t) { let k = 0; for (let i = 0; i < BND.length; i++) if (t >= BND[i]) k = i; return k; }
function drawScene(k, t) {
  const id = SCENES[k][0]; HT = []; UID = 0; srand(1000 + k * 77);
  let svg = ''; try { svg = DRAW[id] ? DRAW[id](t) : T(CX, CY, 'scene ' + id, 40, 800, '#555'); } catch (err) { console.error('scene', id, err.message); svg = T(CX, CY, 'ERR ' + id + ': ' + err.message, 24, 700, '#f55'); }
  return { svg, html: HT.join('') };
}
// ---------- quote cards ----------
function quoteSpan(i) { const l = LN[i]; if (!l.q || NOQUOTECARD.has(i)) return null; const a = w(i, l.q.slice(0, 14)) - .35;
  const nx = i + 1 < LN.length ? s(i + 1) : e(i) + 1; return [a, Math.min(e(i) + .6, nx - .15)]; }
function quoteCard(t) {
  for (let i = 0; i < LN.length; i++) { const sp = quoteSpan(i); if (!sp || t < sp[0] || t > sp[1]) continue;
    const u = Math.min(pr(t, sp[0], .4), 1 - cl((t - sp[1] + .3) / .3)); const l = LN[i], ws = qwords(i, l.q);
    const mk = MARK[i] || '', mk0 = mk ? l.text.indexOf(mk) : -1, mk1 = mk0 + mk.length;
    const z = l.q.length > 220 ? 34 : l.q.length > 140 ? 38 : 42;
    const spans = ws.map(([wd, a, ci], k) => { const lit = cl((t - a + .05) / .15), inMk = mk0 >= 0 && ci >= mk0 && ci < mk1;
      const mu = inMk ? oc(cl((t - a) / .25)) : 0;
      return `<span class="wd" style="opacity:${(.32 + .68 * lit).toFixed(2)};background-image:linear-gradient(rgba(192,0,0,.85),rgba(192,0,0,.85));background-size:${(mu * 100).toFixed(1)}% 82%;background-position:0 70%">${esc(wd)}</span>`; }).join('');
    const hd = l.qh ? l.qh.toUpperCase() : 'THE HOLY QURAN';
    return { u, html: `<div class="qc" style="opacity:${u.toFixed(3)};transform:translate(-50%,-50%) translateY(${((1 - u) * 40).toFixed(1)}px) scale(${(.96 + .04 * u).toFixed(4)})"><div class="qh">${hd}</div><div class="qt" style="font-size:${z}px">${spans}</div></div>` };
  }
  return null;
}
// ---------- captions: 6-word chunks of the current line, current word marked ----------
let CH = [];
function buildChunks() { LN.forEach((l, i) => { const re = /\S+/g; let m, ws = []; while ((m = re.exec(l.text))) ws.push([m[0].replace(/^"|"$/g, ''), tc(i, m.index), m.index]);
  let cur = []; ws.forEach((x, k) => { cur.push(x); if (cur.length >= 6 || /[.,:;?!]$/.test(x[0]) && cur.length >= 3 || k == ws.length - 1) { CH.push({ i, ws: cur }); cur = []; } }); }); }
function caption(t, qOn) {
  if (qOn) return ''; let c = null; for (const ch of CH) { if (t >= ch.ws[0][1] - .1) c = ch; else break; }
  if (!c || t > e(c.i) + .35) return '';
  for (const [li, frm] of NOCAP) if (c.i == li) { const k = frm === 0 ? 0 : LN[li].text.indexOf(frm); if (c.ws[c.ws.length - 1][2] >= k) return ''; }
  return c.ws.map(([wd, a], k) => { const nx = c.ws[k + 1] ? c.ws[k + 1][1] : a + .6; return `<span class="${t >= a && t < nx ? 'k' : t < a ? 'f' : ''}">${esc(wd)}</span>`; }).join(' ');
}
// ---------- notes panel ----------
const SECN = ['', '1 · INTRODUCTION', '2 · LESSER JUDGEMENT', '3 · RESURRECTION', '4 · THE LAST DAY'];
let lastNotes = '';
function notes(t) { let o = -1; LN.forEach(l => { if ('o' in l && t >= l.start - .2) o = l.o; });
  const key = String(o); if (key === lastNotes) return; lastNotes = key; const n = document.getElementById('notes');
  let h = '<h2>NOTES OUTLINE</h2><h3>Life after Death &amp; the <em>Day of Judgement</em></h3>', sec = 0;
  if (o < 0) h += '<div class="soon">Points appear here as the story begins.</div>';
  OUTLINE.forEach(([sc, tx], k) => { if (k > o) return; if (sc != sec) { h += `<div class="sec">${SECN[sc]}</div>`; sec = sc; } h += `<div class="pt ${k == o ? 'now' : ''}">${esc(tx)}</div>`; });
  n.innerHTML = h;
  while (n.scrollHeight > 953 && n.querySelectorAll('.sec').length > 1) { const f = n.querySelector('.sec'); let x = f.nextElementSibling; f.remove(); while (x && x.classList.contains('pt')) { const y = x.nextElementSibling; x.remove(); x = y; } }
}
// ---------- camera ----------
function shotAt(t, k) { const bs = BEATS[k]; let j = -1; for (let q = 0; q < bs.length; q++) if (t >= bs[q]) j = q;
  const A = SHOTS[(j + k * 2 + 6) % 6], P = SHOTS[(j - 1 + k * 2 + 6) % 6]; const u = j < 0 ? 1 : io(cl((t - bs[j]) / .6));
  return [lerp(P[0], A[0], u), lerp(P[1], A[1], u), lerp(P[2], A[2], u)]; }
function camAt(t) {
  const k = sceneAt(t), a = BND[k], b = k + 1 < BND.length ? BND[k + 1] : DUR;
  let [sc, dx, dy] = shotAt(t, k); sc *= 1 + .035 * cl((t - a) / Math.max(1, b - a));            // slow push through the scene
  for (const ti of IMPS) { const d = t - ti; if (d > -.06 && d < 1.2) sc *= 1 + .04 * (d < 0 ? (d + .06) / .06 : Math.exp(-d * 4.5)); }
  dx += Math.sin(t * .7) * 4; dy += Math.cos(t * .5) * 3;                                          // hand-held drift
  // whip between scenes: out over .22 s, in over .3 s, direction alternates (every third is vertical)
  let ox = 0, oy = 0; const dir = k % 3 == 2 ? [0, 1] : [k % 2 ? -1 : 1, 0], pdir = (k - 1) % 3 == 2 ? [0, 1] : [(k - 1) % 2 ? -1 : 1, 0];
  if (k > 0 && t - a < .3) { const u = 1 - io(cl((t - a) / .3)); ox = dir[0] * u * 900; oy = dir[1] * u * 700; }
  if (k + 1 < BND.length && b - t < .22) { const u = io(cl(1 - (b - t) / .22)); const nd = (k + 1) % 3 == 2 ? [0, 1] : [(k + 1) % 2 ? -1 : 1, 0]; ox = -nd[0] * u * 900; oy = -nd[1] * u * 700; }
  return [sc, dx, dy, ox, oy];
}
// ---------- grain ----------
const gctx = document.getElementById('grain').getContext('2d'), gimg = gctx.createImageData(335, 238);
function grain(t) { let sd = (Math.floor(t * 24) * 9301 + 49297) % 233280; for (let i = 0; i < gimg.data.length; i += 4) { sd = (sd * 9301 + 49297) % 233280; const v = sd / 233280 * 255; gimg.data[i] = gimg.data[i + 1] = gimg.data[i + 2] = v; gimg.data[i + 3] = 255; } gctx.putImageData(gimg, 0, 0); }
// ---------- frame ----------
window.renderAt = function (t) {
  const k = sceneAt(t), { svg, html } = drawScene(k, t), q = quoteCard(t);
  const dimmed = q ? `<rect x="-400" y="-400" width="${W + 800}" height="${H + 800}" fill="#0b0a0c" opacity="${(.62 * q.u).toFixed(3)}"/>` : '';
  const wd = document.getElementById('world');
  wd.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DEFS}${svg}</svg>${html}` + (q ? `<svg width="${W}" height="${H}" style="position:absolute;left:0;top:0">${dimmed}</svg>${q.html}` : '');
  const [sc, dx, dy, ox, oy] = camAt(t), [psc, pdx, pdy, pox, poy] = camAt(t - 1 / 24);
  const cx = CX + dx, cy = CY + dy;
  wd.style.transform = `translate(${(CX - cx * sc + ox).toFixed(2)}px,${(CY - cy * sc + oy).toFixed(2)}px) scale(${sc.toFixed(5)})`;
  const vx = Math.abs((ox - pox) - (dx - pdx) * sc), vy = Math.abs((oy - poy) - (dy - pdy) * sc), bx = Math.min(vx * .4, 40), by = Math.min(vy * .4, 40);
  if (bx > 4 || by > 4) {   // motion blur only on whips, never on gentle in-scene reframes
    document.getElementById('mbg').setAttribute('stdDeviation', `${bx.toFixed(1)} ${by.toFixed(1)}`); wd.style.filter = 'url(#mb)'; } else wd.style.filter = 'none';
  document.getElementById('cap').innerHTML = caption(t, !!q);
  notes(t); grain(t);
};
// ---------- load ----------
window.ready = fetch('timing.json').then(r => r.json()).then(d => {
  LN = d.lines.map(l => ({ ...l, start: l.start / R, end: l.end / R, wts: l.wts.map(x => [x[0], x[1] / R, x[2] / R]) }));
  OUTLINE = d.outline; DUR = d.duration / R;
  BND = SCENES.map(([, a], k) => k == 0 ? 0 : (e(a - 1) + s(a)) / 2);
  buildChunks();
  // collect pass: each scene's word cues become camera beats; impacts and sounds are recorded too
  COLLECT = true;
  SCENES.forEach(([id, a, b], k) => { REC = []; drawScene(k, (k + 1 < BND.length ? BND[k + 1] : DUR) - .01);
    for (let i = a; i <= b; i++) { const sp = quoteSpan(i); if (sp) REC.push(sp[0] + .4); }
    const lo = BND[k] + .35, hi = (k + 1 < BND.length ? BND[k + 1] : DUR) - .3;
    let bs = [...new Set(REC.map(x => +x.toFixed(2)))].filter(x => x >= lo && x <= hi).sort((x, y) => x - y);
    // fill gaps so the frame changes at least every ~2.2 s
    const words = []; for (let i = a; i <= b; i++) LN[i].wts.forEach(x => words.push(x[1]));
    for (let pass = 0; pass < 6; pass++) { const all = [lo, ...bs, hi]; let added = false;
      for (let q = 1; q < all.length; q++) if (all[q] - all[q - 1] > 2.2) { const mid = (all[q] + all[q - 1]) / 2; let best = null; for (const x of words) if (x > all[q - 1] + .7 && x < all[q] - .7 && (best === null || Math.abs(x - mid) < Math.abs(best - mid))) best = x; bs.push(best ?? mid); added = true; }
      bs = [...new Set(bs)].sort((x, y) => x - y); if (!added) break; }
    BEATS[k] = bs.filter((x, q) => q == 0 || x - bs[q - 1] > .5);
  });
  SND.push(...BND.slice(1).map(b => ({ type: 'thump', t: b - .05, gain: .5 })));
  COLLECT = false;
  window.CUES = { beats: BEATS, imps: [...new Set(IMPS)].sort((a, b) => a - b), snd: SND.sort((a, b) => a.t - b.t), bnd: BND, dur: DUR };
  return document.fonts.ready;
}).then(() => true);
