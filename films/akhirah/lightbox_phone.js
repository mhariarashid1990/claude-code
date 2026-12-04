// Demo B phone screen: the same beat recomposed for 9:16. Big stacked type, one idea per band, a running summary
// that builds down the screen (top band: the trumpet; then "all living things die"; landmarks; mountains).
// Palette: near-black ground, red #C00000 for the hit word, gold #e2b84f for the sacred / sound, white type.
function phoneB(t) {
  const SW = 470, SH = 836, RED = '#C00000', GOLD = '#e2b84f', WH = '#f4f1ec', MUT = '#8d8890';
  const c = x => Math.max(0, Math.min(1, x)), o3 = x => 1 - Math.pow(1 - x, 3), P = (a, d = .4) => o3(c((t - a) / d));
  const back = x => { const s = 1.70158; x = c(x); return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); }, B = (a, d = .45) => back((t - a) / d);
  const W22 = k => w(22, k), W23 = k => w(23, k);
  const split = (e(22) + s(23)) / 2;
  let g = '';
  const txt = (x, y, s, size, wt, fill, op = 1, extra = '') => `<text x="${x}" y="${y}" font-family="Inter" font-size="${size}" font-weight="${wt}" fill="${fill}" text-anchor="middle" opacity="${op.toFixed(3)}" ${extra}>${s}</text>`;
  // ground: soft red bloom high in the frame, fine dot grid (house look)
  g += `<defs><radialGradient id="pg" cx="50%" cy="22%" r="70%"><stop offset="0" stop-color="${RED}" stop-opacity=".22"/><stop offset="1" stop-color="${RED}" stop-opacity="0"/></radialGradient>
  <pattern id="pd" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#fff" opacity=".07"/></pattern>
  <filter id="pb"><feGaussianBlur stdDeviation="6"/></filter><filter id="pglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <rect width="${SW}" height="${SH}" fill="#0b0a0c"/><rect width="${SW}" height="${SH}" fill="url(#pg)"/><rect width="${SW}" height="${SH}" fill="url(#pd)"/>`;
  // camera: small push on each beat, vertical whip at the line change
  const beats = [W22('Israfil'), W22('two'), W23('first'), W23('landmarks'), W23('Mountains')];
  let zs = 1; beats.forEach(b => { const d = t - b; if (d > -.05 && d < 1) zs += .025 * (d < 0 ? (d + .05) / .05 : Math.exp(-d * 4)); });
  let oy = 0; if (t > split - .22 && t < split) oy = -o3(c((t - split + .22) / .22)) * 700; if (t >= split && t < split + .3) oy = (1 - o3(c((t - split) / .3))) * 700;
  let body = '';
  if (t < split) {
    // ---- line 22: Israfil, the trumpet, two times ----
    const cx = SW / 2, cy = 200, tb = W22('blow');
    let rings = ''; for (let k = 0; k < 5; k++) { const a = (t - tb) * .6 - k * .2; if (a <= 0) continue; const f = a % 1;
      rings += `<circle cx="${cx}" cy="${cy}" r="${(24 + f * 260).toFixed(1)}" fill="none" stroke="${GOLD}" stroke-width="2.5" opacity="${((1 - f) * .8).toFixed(3)}"/>`; }
    const u0 = P(W22('angel') - .2, .6);
    body += rings + `<circle cx="${cx}" cy="${cy}" r="${(14 + 4 * Math.sin(t * 5)) * u0}" fill="${GOLD}" filter="url(#pglow)" opacity="${u0}"/>`;
    const ui = B(W22('Israfil'));
    body += `<g transform="translate(${cx} 372) scale(${(.6 + .4 * ui).toFixed(3)})" opacity="${c(ui).toFixed(3)}"><text font-family="Amiri" font-size="78" fill="${GOLD}" text-anchor="middle" filter="url(#pglow)">إسرافيل</text></g>`;
    body += txt(cx, 440, 'ISRAFIL', 52, 900, WH, P(W22('Israfil') + .1), 'letter-spacing="8"');
    const ub = P(tb - .1);
    body += txt(cx, 492 + (1 - ub) * 16, 'WILL BLOW THE TRUMPET', 21, 800, MUT, ub, 'letter-spacing="4"');
    // two nodes, one per spoken word
    [[W22('two'), 140, '1'], [W22('times'), 330, '2']].forEach(([a, x, n]) => { const u = B(a, .4); if (t < a - .05) return;
      body += `<g transform="translate(${x} 615) scale(${c(u * 1.05).toFixed(3)})"><circle r="56" fill="#141217" stroke="${n == '1' ? RED : GOLD}" stroke-width="4"/>
      <text y="-6" font-family="Inter" font-size="15" font-weight="800" fill="${MUT}" text-anchor="middle" letter-spacing="3">TRUMPET</text>
      <text y="30" font-family="Inter" font-size="42" font-weight="900" fill="${WH}" text-anchor="middle">${n}</text></g>`; });
    const ul = P(W22('times'), .4); if (ul > 0) body += `<line x1="196" y1="615" x2="${196 + 78 * ul}" y2="615" stroke="${MUT}" stroke-width="3" stroke-dasharray="6 6"/>`;
  } else {
    // ---- line 23: the first trumpet, then the list builds down the screen ----
    const tf = W23('first'), cx = SW / 2;
    const fl = Math.exp(-Math.max(0, t - tf) * 3) * (t > tf ? 1 : 0);
    const up = P(tf - .1, .35);
    body += `<g opacity="${up}" transform="translate(${cx} ${96 + (1 - up) * -20})"><rect x="-118" y="-24" width="236" height="48" rx="24" fill="${RED}"/>
      <text y="9" font-family="Inter" font-size="21" font-weight="900" fill="#fff" text-anchor="middle" letter-spacing="4">TRUMPET 1</text></g>`;
    // band 1: ALL / LIVING THINGS / DIE
    const ta = W23('all living'), td = W23('die');
    const a1 = B(ta, .4), a2 = B(W23('living'), .4), a3 = B(td, .35), hl = P(td, .25);
    body += `<g opacity="${c(a1)}" transform="translate(${cx} ${206 - (1 - a1) * 20})">${txt(0, 0, 'ALL', 30, 800, MUT, 1, 'letter-spacing="6"')}</g>`;
    body += `<g opacity="${c(a2)}" transform="translate(${cx} 262) scale(${(.85 + .15 * a2).toFixed(3)})">${txt(0, 0, 'LIVING THINGS', 50, 900, WH)}</g>`;
    if (t > td - .05) body += `<g transform="translate(${cx} 334) scale(${(.6 + .4 * a3).toFixed(3)})"><rect x="${-92}" y="-50" width="${184 * hl}" height="66" fill="${RED}"/>${txt(0, 0, 'DIE', 62, 900, WH)}</g>`;
    // band 2: five landmarks that slide down and blur out on "vanish"
    const tl = W23('landmarks'), tv = W23('vanish');
    const ub = P(tl - .15, .35), gone = P(tv, .7);
    if (t > tl - .2) {
      body += `<line x1="40" y1="378" x2="${40 + 390 * ub}" y2="378" stroke="#2a2730" stroke-width="2"/>`;
      const ic = [[-150, 'M-12 0V-60H12V0Z M-17 -60H17V-66H-17Z'], [-75, 'M-24 0V-34H24V0Z M-22 -34A22 22 0 0 1 22 -34Z M-1.5 -56V-74H1.5V-56Z'], [0, 'M-7 0V-56L0 -82L7 -56V0Z'], [75, 'M-26 0V-38A26 26 0 0 1 26 -38V0H14V-36A14 14 0 0 0 -14 -36V0Z'], [150, 'M-9 0V-66H9V0Z M-14 -66L0 -80L14 -66Z']];
      body += `<g transform="translate(${cx} 470)" ${gone > 0 ? 'filter="url(#pb)"' : ''}>` + ic.map(([x, d], k) => { const u = P(tl + k * .08, .35), v = P(tv + k * .07, .6);
        return `<path d="${d}" transform="translate(${x} ${(1 - u) * 20 + v * 40})" fill="${WH}" opacity="${(u * (1 - v * .9)).toFixed(3)}"/>`; }).join('') + `</g>`;
      body += `<text x="${cx}" y="518" font-family="Inter" font-size="26" font-weight="900" fill="${WH}" text-anchor="middle" letter-spacing="2" opacity="${ub.toFixed(3)}">ALL LANDMARKS <tspan fill="${RED}" opacity="${gone.toFixed(3)}">VANISH</tspan></text>`;
    }
    // band 3: a mountain that lifts on "Mountains" and breaks into flakes on "flying"
    const tm = W23('Mountains'), ty = W23('flying');
    if (t > tm - .2) { const um = P(tm - .15, .4), lift = P(tm, .8) * 10;
      body += `<line x1="40" y1="548" x2="${40 + 390 * um}" y2="548" stroke="#2a2730" stroke-width="2"/>`;
      let sd = 5; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647; let fl2 = '';
      for (let i = 0; i < 26; i++) { const fx = -110 + R() * 220, fy = -R() * 70, ok = Math.abs(fx) < 110 - (-fy) * 1.4; if (!ok) { R(); R(); continue; }
        const st = ty + R() * .7, uu = c((t - st) / 1.6), fly = uu * uu, sz = 10 + R() * 12;
        fl2 += `<rect x="${-sz / 2}" y="${-sz / 2}" width="${sz}" height="${sz}" fill="${i % 3 ? MUT : WH}" opacity="${(um * (1 - fly * .8)).toFixed(3)}" transform="translate(${(fx + fx * fly * .8).toFixed(1)} ${(fy - lift - fly * (140 + i * 4)).toFixed(1)}) rotate(${(fly * (i % 2 ? 200 : -160)).toFixed(0)})"/>`; }
      const solid = 1 - P(ty, .4);
      body += `<g transform="translate(${cx} 640)"><path d="M-130 0L-40 -96L-10 -66L30 -110L130 0Z" fill="#2a2730" opacity="${(um * solid).toFixed(3)}" transform="translate(0 ${-lift})"/>${fl2}</g>`;
      body += txt(cx, 680, 'MOUNTAINS FLY', 26, 900, WH, um, 'letter-spacing="2"');
    }
    if (fl > 0) body += `<rect width="${SW}" height="${SH}" fill="#fff" opacity="${(fl * .55).toFixed(3)}"/>`;
  }
  g += `<g transform="translate(${SW / 2} ${SH / 2 + oy}) scale(${zs.toFixed(4)}) translate(${-SW / 2} ${-SH / 2})">${body}</g>`;
  // reel chrome: progress bar + handle (kept tiny, inside safe zone)
  const prog = c((t - s(22)) / (e(23) - s(22)));
  g += `<rect x="24" y="52" width="422" height="4" rx="2" fill="#2a2730"/><rect x="24" y="52" width="${(422 * prog).toFixed(1)}" height="4" rx="2" fill="${RED}"/>`;
  g += `<text x="24" y="${SH - 16}" font-family="Inter" font-size="13" font-weight="800" fill="${MUT}" letter-spacing="2">@learnwithHY</text>`;
  document.getElementById('ph').innerHTML = `<svg width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}">${g}</svg>`;
}
