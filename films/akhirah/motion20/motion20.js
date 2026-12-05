// 20-second Akhirah clip (film 135.8-155.6) rebuilt under the motion-physics-easing-bible skill.
// Camera = additive rig (drift + overlapping beat moves in log-zoom space + punches + seeded shake), one for the Vox
// stage and one for the paper-cut lightbox. Motion blur comes from sub-frame sampling at capture (180 deg, 8 samples),
// so the page's own velocity blur is switched off here. Every value is a pure function of time.
const CL0 = 135.4, CLDUR = 19.9;
const ioC = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;          // inOutCubic: A->B moves (hand off @72%)
const ioQ = x => x < .5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2;              // inOutQuint: big cinematic moves
const oExpo = x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);                            // outExpo: punch attack
const c01 = x => Math.max(0, Math.min(1, x));
// additive tween: contributes v * curve(progress); never resets from a current value (Axiom 3)
const tw = (t, a, d, v, f = ioC) => v * f(c01((t - a) / d));
// punch: outExpo attack (0.12 s) then a slow outQuad-like release; zoom only (Axiom 12: never on opacity)
const punch = (t, a, v, rel = .7) => t < a ? 0 : t < a + .12 ? v * oExpo((t - a) / .12) : v * Math.pow(1 - c01((t - a - .12) / rel), 2);
// seeded smooth noise (sum of incommensurate sines), Axiom 11
const sn = (t, s) => Math.sin(t * 9.7 + s) * .5 + Math.sin(t * 14.3 + s * 2.1) * .3 + Math.sin(t * 21.1 + s * 3.7) * .2;
let VOXW = null, LBW = null;
function voxCam(t) {   // focus (fx, fy) in stage px, logZoom
  const W_ = VOXW; let fx = CX, fy = CY, lz = 0;
  // L1 drift: never zero (linear allowed for ambient drift)
  fx += 9 * Math.sin((t - CL0) * .45) + 4 * (t - CL0); fy += 6 * Math.cos((t - CL0) * .37); lz += .006 * (t - CL0);
  // L2 beat moves (hour scene), each starts inside the previous one's settle (~72%)
  lz += tw(t, W_.then - .05, 1.0, .10); fy += tw(t, W_.then - .05, 1.0, -95);                     // push into the calendar
  lz += tw(t, W_.come - .1, .9, .04); fx += tw(t, W_.come - .1, .9, -20);                          // creep
  lz += tw(t, W_.appt - .12, .75, .11); fx += tw(t, W_.appt - .12, .75, 150); fy += tw(t, W_.appt - .12, .75, -5);   // to the circled day + label
  lz += tw(t, W_.thath - .1, .85, -.14); fx += tw(t, W_.thath - .1, .85, -130); fy += tw(t, W_.thath - .1, .85, 245); // down to the answer box
  lz += punch(t, W_.known, .07);                                                                    // impact on "known only to Allah"
  lz += tw(t, W_.allah - .2, .7, .06); fx += tw(t, W_.allah - .2, .7, 45);                         // carry momentum left into the paper wipe
  // after the paper leaves (154.0), arrive still travelling left, settle on the headline
  if (t > 153.5) { const u = t - 154.0; fx = CX + 130 * (1 - ioC(c01((u + .1) / 1.2))) + 3 * u; fy = CY - 80 + 5 * Math.sin(u); lz = .14 - .05 * ioC(c01(u / 1.6)) + .004 * u; }
  return [fx, fy, lz];
}
const camAt0 = camAt;
camAt = function (t) {
  if (t < 135 || t > 157 || !VOXW) return camAt0(t);
  const [, , , ox, oy] = camAt0(t), [fx, fy, lz] = voxCam(t);
  return [Math.exp(lz), fx - CX, fy - CY, ox, oy];
};
function lbCam(t) {    // lightbox camera, CSS px of the 1340x953 stage
  const L = LBW; let fx = 670, fy = 476, lz = .045;
  fx += 7 * Math.sin(t * .5) - 3 * (t - 142); fy += 5 * Math.cos(t * .41); lz += .004 * (t - 142);
  lz += tw(t, L.blow - .15, 1.0, .10); fy += tw(t, L.blow - .15, 1.0, -150);                      // toward the trumpet light
  lz += punch(t, L.two, .05, .5) + punch(t, L.times, .05, .5);                                     // two ... times
  lz += tw(t, L.first - .1, .6, .12, ioQ);                                                         // first trumpet: big push
  lz += tw(t, L.all - .1, 1.2, -.2); fy += tw(t, L.all - .1, 1.2, 230);                            // pull back, look down
  lz += tw(t, L.land - .1, .9, .10); fy += tw(t, L.land - .1, .9, 120); fx += tw(t, L.land - .1, .9, -60); // landmarks
  lz += tw(t, L.mtn - .1, .9, .04); fy += tw(t, L.mtn - .1, .9, -170);                             // mountains lift
  fy += tw(t, L.fly - .05, 1.4, -110); lz += tw(t, L.fly - .05, 1.4, .06);                         // follow the flakes up
  // shake: seeded smooth noise x trauma^2, impact at the first trumpet and on "die"
  const tr = t < L.first ? 0 : Math.max(0, 1 - (t - L.first) / .7) + (t > L.die ? .6 * Math.max(0, 1 - (t - L.die) / .5) : 0);
  fx += 16 * tr * tr * sn(t, 1.3); fy += 12 * tr * tr * sn(t, 4.1);
  const z = Math.exp(lz);   // keep the canvas covering the stage (overscan)
  fx = Math.max(670 / z, Math.min(1340 - 670 / z, fx)); fy = Math.max(476.5 / z, Math.min(953 - 476.5 / z, fy));
  return [fx, fy, z];
}
const r20 = window.renderAt;
window.ready = window.ready.then(() => {
  VOXW = { then: w(21, 'Then'), come: w(21, 'will come'), appt: w(21, 'appointed'), thath: w(21, 'that hour'), known: w(21, 'known only'), allah: w(21, 'Allah') };
  LBW = { blow: w(22, 'blow'), two: w(22, 'two'), times: w(22, 'times'), first: w(23, 'first'), all: w(23, 'all living'), die: w(23, 'die'), land: w(23, 'landmarks'), mtn: w(23, 'Mountains'), fly: w(23, 'flying') };
  return true; });
window.renderAt = function (t) {
  r20(t);
  document.getElementById('world').style.filter = 'none';          // blur comes from sub-frame sampling
  const c = document.getElementById('clb');
  if (c && c.style.display == 'block') { const [fx, fy, z] = lbCam(t); c.style.transformOrigin = '0 0';
    c.style.transform = `translate(${(670 - fx * z).toFixed(2)}px,${(476.5 - fy * z).toFixed(2)}px) scale(${z.toFixed(5)})`; }
};
