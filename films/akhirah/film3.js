// v3 layer over the v2 film: paper-cut lightbox scenes alternate with the Vox animation; the notes panel keeps every
// point (titled "Notes for quick revision"); a "Pause here" card comes and goes at the end of each chapter.
// PAPER: [canvas id, constructor name, start, end] in film seconds. A constructor that is not defined is skipped (Vox shows).
const PAPER = [
  ['pw', 'makePaperWorld', 71.6, 81.3],          // line 12  world is temporary, a test
  ['pv', 'makePaperBarrier', 100.6, 108.4],      // line 16  the soul enters Barzakh, a barrier
  ['cq', 'makePaperQuestions', 122.0, 131.35],   // line 19  three questions
  ['clb', 'LB_TRUMPET', 142.0, 154.0],           // lines 22-23 the trumpet
  ['csky', 'makePaperSky', 167.4, 176.4],        // line 25  sun and stars
  ['pe', 'makePaperUniverseEnd', 196.1, 202.95], // line 28  the universe comes to an end
  ['pp3', 'makePaperPhases', 213.2, 219.4],      // line 30  third and final phase
  ['pg', 'makePaperGather', 228.6, 234.45],      // line 32  gathering, the plain of Arafat
  ['pb', 'makePaperBridge', 285.3, 296.25],      // line 38  crossing Siraat
  ['pf', 'makePaperFinal', 296.5, 309.3],        // line 39  Paradise and Hell
];
const LB_TRUMPET = (cv, P) => makeLightbox(cv, P, true);
// pause cards: [start, end, chapter]
const TOASTS = [];   // pause card removed at the user's request
const cl1 = x => Math.max(0, Math.min(1, x)), ease3 = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, backO = x => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
let lastNotes3 = '';
function notes(t) { let o = -1; LN.forEach(l => { if ('o' in l && t >= l.start - .2) o = l.o; });
  const key = String(o); if (key === lastNotes3) return; lastNotes3 = key; const n = document.getElementById('notes');
  let h = '<h2>NOTES FOR QUICK REVISION</h2><h3>Life after Death &amp; the <em>Day of Judgement</em></h3>', sec = 0;
  if (o < 0) h += '<div class="soon">Points appear here as the story begins. Copy them as they come.</div>';
  OUTLINE.forEach(([sc, tx], k) => { if (k > o) return; if (sc != sec) { h += `<div class="sec">${SECN[sc]}</div>`; sec = sc; } h += `<div class="pt ${k == o ? 'now' : 'done'}">${esc(tx)}</div>`; });
  n.innerHTML = h; }
const film2 = window.renderAt; const CV = {}, DRW = {};
window.ready = window.ready.then(() => { const pp = document.getElementById('paper');
  for (const [id, ctor] of PAPER) { const f = window[ctor] || (ctor == 'LB_TRUMPET' ? LB_TRUMPET : null); if (typeof f != 'function') continue;
    const c = document.createElement('canvas'); c.id = id; c.width = 1519; c.height = 1080; pp.appendChild(c); CV[id] = c;
    try { DRW[id] = f(c, LB_PAL.B); } catch (err) { console.error('paper', id, err.message); } }
  return document.fonts.ready; }).then(() => true);
const JAG = Array.from({ length: 24 }, (_, i) => [((i * 37) % 11) - 5, i / 23 * 100]);
const tornClip = () => `polygon(${JAG.map(([j, y]) => `${(-6 + j).toFixed(1)}px ${y.toFixed(1)}%`).join(',')},${JAG.slice().reverse().map(([j, y]) => `${(1346 - j).toFixed(1)}px ${y.toFixed(1)}%`).join(',')})`;
window.renderAt = function (t) {
  film2(t); notes(t);
  // pause card
  const ts = document.getElementById('toast'); let on = null; for (const x of TOASTS) if (t >= x[0] && t <= x[1]) on = x;
  if (!on) ts.style.opacity = 0; else { const ui = cl1((t - on[0]) / .45), uo = cl1((t - on[1] + .4) / .4);
    ts.style.opacity = 1 - uo; ts.style.transform = `translateX(${((1 - backO(ui)) * 460 + ease3(uo) * 460).toFixed(1)}px)`;
    document.getElementById('ttx').innerHTML = `Copy the <em>chapter ${on[2]}</em> notes from the side into your notebook, then press play.`;
    ts.querySelector('.ic').style.opacity = .75 + .25 * Math.cos((t - on[0]) * 5);
    document.getElementById('tb').style.width = (100 * (1 - (t - on[0]) / (on[1] - on[0]))).toFixed(1) + '%'; }
  // paper-cut scene, if one is on: slides in from the right, leaves to the left
  const pp = document.getElementById('paper'); let seg = null;
  for (const x of PAPER) if (DRW[x[0]] && t >= x[2] - .02 && t < x[3] + .45) seg = x;
  for (const id in CV) CV[id].style.display = seg && seg[0] == id ? 'block' : 'none';
  if (!seg) { pp.style.display = 'none'; return; }
  pp.style.display = 'block'; try { DRW[seg[0]](Math.min(t, seg[3] + .45)); } catch (err) { console.error('paper', seg[0], err.message); }
  const ui = ease3(cl1((t - seg[2]) / .42)), uo = ease3(cl1((t - seg[3]) / .42));
  pp.style.transform = `translateX(${((1 - ui) * 1340 - uo * 1340).toFixed(1)}px)`; pp.style.clipPath = ui < 1 || uo > 0 ? tornClip() : 'none';
};
