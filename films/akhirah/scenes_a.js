// scenes a: welcome, title, hook, years, story, arch, iman, pillars, taqwa, test
const fo = (t, b, d = .3) => 1 - cl((t - b) / d);              // fade-out multiplier from time b

DRAW.welcome = t => {
  const a = w(0, 'welcome'); snd('pop', a, .5);
  return AR(t, .15, CX, 520, 'الآخرة', 330, .16) +
    G(1, T(CX, 420, 'LEARN WITH', 64, 900, '#fff', 'middle', 'letter-spacing="14"')) +
    G(1, S(CX, 560, 'Haris', 190)) + BAR(t, .4, 490, 585, 360, 14) +
    LINE(t, a - .2, [[150, 640], [1190, 640]], .8) +
    TX(t, a, CX, 700, 'O LEVEL · IGCSE · ISLAMIYAT', 24, 700, '#8d8890', 'middle', 'letter-spacing="8"');
};

DRAW.title = t => {
  const a0 = s(1), a1 = w(1, 'most important'), a2 = w(1, 'Paper 2'), a3 = w(1, 'Muslim belief'), a4 = w(1, 'Life after Death'),
    a5 = w(1, 'Day of Judgement'), a6 = w(1, 'Judgement');
  snd('pop', a2, .5); snd('pop', a4, .6); imp(a4);
  const k1 = fo(t, a1 - .1), k2 = fo(t, a3 - .1);
  return G(pr(t, a0, .4) * k1, T(CX, 420, "IN TODAY'S EPISODE", 60, 900, '#fff', 'middle', 'letter-spacing="6"')) +
    G(pr(t, a1, .4) * k2, T(CX, 400, 'ONE OF THE MOST', 64, 900) + T(CX, 480, 'IMPORTANT TOPICS', 64, 900)) +
    G(pr(t, a2, .4), T(CX, 165, 'PAPER 2', 26, 800, '#C00000', 'middle', 'letter-spacing="10"'), { pop: 1 }) +
    TX(t, a3, CX, 235, 'MUSLIM BELIEF IN', 28, 800, '#8d8890', 'middle', 'letter-spacing="6"') +
    G(pr(t, a4, .45), T(CX, 340, 'LIFE AFTER DEATH', 104, 900), { pop: 1 }) +
    SX(t, a5, CX - 70, 435, '& the Day of', 70) + SX(t, a6, 920, 435, 'Judgement', 70) + BAR(t, a6 + .2, 800, 450, 240, 10) +
    TL(650, pr(t, a6 + .5, 1.6) >= .99 ? 0 : -1, true, 70, 1270, pr(t, a6 + .3, 1.6));
};

DRAW.hook = t => {
  const d = [w(2, 'October'), w(2, 'November'), w(2, '2022'), w(2, 'asked')], out = d[3] + .45;
  d.forEach((x, k) => snd('pop', x, .45));
  const ko = pr(t, out, .45), dateK = 1 - ko;
  let date = '';
  if (dateK > 0) {
    const pop = (a, inner) => G(pr(t, a - .05, .3), inner, { pop: 1, y: 40, b: 10 });
    date = `<g style="opacity:${dateK.toFixed(3)};transform:translateY(${(-320 * ko).toFixed(1)}px);${ko > .01 ? `filter:blur(${(ko * 12).toFixed(1)}px)` : ''}">` +
      TX(t, d[0] - .3, CX, 175, 'PAST PAPER', 22, 800, '#C00000', 'middle', 'letter-spacing="10"') +
      pop(d[0], T(CX - 20, 320, 'OCTOBER', 100, 900, '#f4f1ec', 'end')) + pop(d[0], T(CX + 10, 320, 'NOVEMBER', 100, 900, '#f4f1ec', 'start')) +
      pop(d[2], S(CX, 530, '2022', 210)) + BAR(t, d[2] + .15, 515, 548, 310, 16) +
      pop(d[3], T(CX, 640, 'ASKED:', 30, 700, '#8d8890', 'middle', 'letter-spacing="8"')) + '</g>';
  }
  // the typed question card
  const cu = pr(t, out + .1, .55);
  if (cu > 0) {
    const q = LN[3].text.slice(1, -1), ws = qwords(3, q);
    const m1 = w(3, 'descriptive'), u1 = [w(3, 'life after death'), w(3, 'Day of Judgement')], ten = w(4, 'Ten'), mk = w(4, 'marks');
    snd('pop', out + .2, .5); snd('pop', m1 + .05, .4); imp(mk); snd('hit', mk, .8);
    const spans = ws.map(([wd, a], k) => {
      const u = cl((t - a + .04) / .16); let bg = '', col = '';
      if (k == 2 || k == 3) { const mu = oc(cl((t - a - .05) / .4)); bg = `background-image:linear-gradient(rgba(192,0,0,.88),rgba(192,0,0,.88));background-size:${(mu * 100).toFixed(1)}% 86%;background-position:0 70%;`; if (mu > .3) col = 'color:#fff;'; }
      if ((k >= 8 && k <= 10) || k >= 13) { const mu = oc(cl((t - a) / .3)); bg = `background-image:linear-gradient(#C00000,#C00000);background-size:${(mu * 100).toFixed(1)}% 5px;background-position:0 100%;`; }
      const call = k == 2 ? (() => { const c = pr(t, m1 + .8, .45) * fo(t, ten - .3, .25); if (!c) return '';
        return `<div style="position:absolute;left:90px;top:${(-c * 110 - 8).toFixed(1)}px;height:${(c * 110).toFixed(1)}px;border-left:3px dotted #fff;opacity:${c.toFixed(2)}"><i style="position:absolute;left:-10px;top:-10px;width:14px;height:14px;border-radius:50%;background:#C00000;border:3px solid #fff"></i><b style="position:absolute;left:18px;top:-24px;white-space:nowrap;font:900 26px Inter;letter-spacing:4px;color:#fff">COMMAND WORDS</b></div>`; })() : '';
      return `<span class="wd" style="position:relative;opacity:${(.08 + .92 * u).toFixed(2)};transform:translateY(${((1 - u) * 10).toFixed(1)}px);${bg}${col}">${(k == 0 ? '“' : '') + esc(wd.replace(/\.$/, '')) + (k == ws.length - 1 ? '.”' : '')}${call}</span>`;
    }).join('');
    const tu = pr(t, ten, .3);
    const tenSty = `font:900 40px Inter;padding:6px 14px;border-radius:10px;border:3px solid rgba(192,0,0,${tu});box-shadow:0 0 ${30 * tu}px rgba(192,0,0,${.8 * tu}),inset 0 0 ${14 * tu}px rgba(192,0,0,${.4 * tu});color:${tu > .5 ? '#C00000' : '#141217'}`;
    HTML(`<div class="card" style="left:150px;top:250px;width:1040px;opacity:${cu.toFixed(3)};transform:translateY(${((1 - cu) * 140).toFixed(1)}px) rotate(${((1 - cu) * -3).toFixed(2)}deg)">
      <div class="hd"><div>PAPER 2</div><div>OCT/NOV 2022 · <span>0493/22</span> · Q5a</div></div>
      <div class="q" style="font-size:40px;padding:34px 40px 26px">${spans}</div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding:0 30px 26px 40px;font:700 20px Inter;color:#6d6870;letter-spacing:2px"><div>ISLAMIYAT · LIFE AFTER DEATH</div><div style="${tenSty}">[10]</div></div></div>`);
    const mu = pr(t, mk, .3);
    if (mu) HTML(`<div style="position:absolute;left:480px;top:610px;width:700px;text-align:right;font:900 110px/1 Inter;letter-spacing:-2px;opacity:${mu.toFixed(3)};transform:translateY(${((1 - mu) * 50).toFixed(1)}px) scale(${(.9 + .1 * back(mu)).toFixed(4)});text-shadow:0 0 30px rgba(192,0,0,.95),0 0 60px rgba(192,0,0,.6)">10 <em style="font:400 120px ISerif;font-style:italic;text-shadow:none">marks</em></div>`);
  }
  return date + (cu > 0 ? LINE(t, out + .55, [[150, 250], [1190, 250]], 1.0) : '');
};

// small session card (HTML) used in years
const SESS = (x, y, wd, hd, body, u, tilt = 0) => u > 0 ? HTML(`<div class="card" style="left:${x}px;top:${y}px;width:${wd}px;opacity:${Math.min(1, u * 1.3).toFixed(3)};transform:translateY(${((1 - u) * 60).toFixed(1)}px) rotate(${(tilt * u).toFixed(2)}deg) scale(${(.85 + .15 * back(u)).toFixed(4)})"><div class="hd" style="font-size:16px;height:46px;letter-spacing:2px"><div>${hd}</div></div><div class="q" style="font-size:24px;padding:18px 22px 20px;line-height:1.35">${body}</div></div>`) : '';
DRAW.years = t => {
  const a0 = s(5), a1 = w(5, 'one answer'), a2 = w(5, 'solved'), a3 = w(5, 'May June'), a4 = w(5, 'October November');
  imp(a1 + .1); snd('pop', a3, .5); snd('pop', a4, .5);
  SESS(470, 120, 400, 'O/N 2022 · <span>0493/22</span> · Q5a', 'Give a descriptive account of Muslim belief…', pr(t, a0 - .1, .4));
  SESS(50, 150, 380, 'M/J 2018 · <span>2058/22</span> · Q4a', 'Life after Death &amp; the Day of Judgement', pr(t, a3, .45), -3);
  SESS(910, 150, 380, 'O/N 2018 · <span>2058/21</span> · Q5a', 'Life after Death &amp; the Day of Judgement', pr(t, a4, .45), 3);
  return LINE(t, a1, [[670, 330], [670, 560]], .6) + BOX(t, a1 + .1, 420, 560, 500, 120) + TX(t, a1 + .2, CX, 640, 'ONE ANSWER', 56, 900) +
    LINE(t, a3 + .35, [[240, 330], [240, 460], [670, 460]], .7) + LINE(t, a4 + .35, [[1100, 330], [1100, 460], [670, 460]], .7) +
    SX(t, a2, CX, 760, 'also solves these', 44, '#cfcac4');
};

DRAW.story = t => {
  const a = w(6, "let's"), b = w(6, 'story'); imp(b); snd('hit', b, .6);
  return TX(t, a, CX, 300, "LET'S LEARN IT AS A", 70, 900, '#fff', 'middle', 'letter-spacing="4"') +
    G(pr(t, b, .4), S(CX, 450, 'story', 170), { pop: 1 }) + BAR(t, b + .2, 520, 470, 300, 14) +
    TL(680, pr(t, b + .3, .5) > .9 ? 0 : -1, true, 70, 1270, pr(t, s(6), 1.2));
};

DRAW.arch = t => {
  const a0 = s(7), a1 = w(7, 'Day of Resurrection'), a2 = w(7, 'Yawm'), a3 = w(7, 'life after death'), a4 = w(7, 'al-Akhirah'), a5 = w(7, 'article of faith');
  imp(a5 + .3); snd('pop', a1, .4); snd('pop', a3, .4);
  return TX(t, a0, CX, 130, 'BELIEF IN', 26, 800, '#8d8890', 'middle', 'letter-spacing="10"') +
    TX(t, a1, 340, 420, 'THE DAY OF RESURRECTION', 26, 800, '#fff', 'middle', 'letter-spacing="3"') +
    AR(t, a2, 340, 300, 'يوم القيامة', 110) + (t > a2 ? CALL(t, a2 + .3, 340, 330, 340, 382, '', 'middle') : '') +
    TX(t, a3, 1000, 420, 'LIFE AFTER DEATH', 26, 800, '#fff', 'middle', 'letter-spacing="3"') +
    AR(t, a4, 1000, 300, 'الآخرة', 120) + (t > a4 ? CALL(t, a4 + .3, 1000, 330, 1000, 382, '', 'middle') : '') +
    LINE(t, a5 - .2, [[340, 450], [340, 545], [670, 545], [670, 620]], .7) + LINE(t, a5 - .1, [[1000, 450], [1000, 545], [670, 545]], .6) +
    BOX(t, a5 + .2, 370, 620, 600, 120) + G(pr(t, a5 + .3, .4), T(CX, 698, 'AN ARTICLE OF FAITH', 46, 900), { pop: 1 });
};

DRAW.iman = t => {
  const it = [['God', w(8, 'in God')], ['His angels', w(8, 'His angels')], ['His books', w(8, 'His books')], ['His prophets', w(8, 'His prophets')],
    ['The Last Day', w(8, 'the last day')], ['Good & bad decided by God', w(8, 'everything good')], ['Life after death', w(8, 'the life after death')]];
  const a = s(8); imp(it[4][1]); imp(it[6][1]);
  return AR(t, a, CX, 150, 'إيمان مفصل', 96) + TX(t, a + .4, CX, 205, 'IMAN-E-MUFASSAL', 20, 800, '#8d8890', 'middle', 'letter-spacing="8"') +
    G(pr(t, a + .3, .6), RAIL(t, it, 400, 270, 80, 34, 560, [4, 6]));
};

DRAW.pillars = t => {
  const a0 = s(9), a1 = w(9, 'imperative'), a2 = w(9, 'Without it'), a3 = w(9, 'incomplete'), a4 = w(9, 'meaningless');
  imp(a2); snd('hit', a2, .6);
  const tilt = -5 * pr(t, a2, .5), out = pr(t, a2, .6), grey = 1 - .65 * pr(t, a4, .5);
  let o = TX(t, a1, CX, 130, 'IMPERATIVE FOR MUSLIMS', 34, 900, '#fff', 'middle', 'letter-spacing="4"') + BAR(t, a1 + .3, 470, 145, 400, 8);
  o += G(pr(t, a0, .5), `<g style="transform-box:fill-box;transform-origin:center;transform:rotate(${tilt}deg)"><path d="M180 345 L670 205 L1160 345Z" fill="none" stroke="#fff" stroke-width="3" filter="url(#glow)"/>${T(CX, 315, 'FAITH · IMAN', 30, 900, '#fff', 'middle', 'letter-spacing="6"')}</g>`);
  ['GOD', 'ANGELS', 'BOOKS', 'PROPHETS', 'LAST DAY', 'DECREE', 'AFTERLIFE'].forEach((b, i) => {
    const x = 200 + i * 136, ld = i == 4, u = pr(t, a0 + .15 * i, .35);
    const tr = ld ? `transform-box:fill-box;transform-origin:center;transform:translate(${(out * 330).toFixed(1)}px,${(out * 190).toFixed(1)}px) rotate(${(out * 16).toFixed(1)}deg)` : '';
    o += G(u, `<g style="${tr};opacity:${ld ? 1 : grey}"><rect x="${x}" y="375" width="120" height="170" rx="8" fill="${ld ? '#C00000' : '#1a181d'}" stroke="#fff" stroke-width="2"/>${T(x + 60, 467, b, 17, 800)}</g>`);
  });
  return o + HOT(t, a3, CX, 780, 'INCOMPLETE', 96) + SX(t, a4, CX, 845, 'all other beliefs become meaningless', 36, '#cfcac4');
};

DRAW.taqwa = t => {
  const a1 = w(11, 'resurrection'), a2 = w(11, 'Last Day'), a3 = w(11, 'itself'), a4 = w(11, 'act of piety'), a5 = w(11, 'taqwa');
  imp(a5); snd('hit', a5, .5);
  let rings = ''; const ru = pr(t, a4 - .3, .8);
  if (ru) for (let k = 0; k < 4; k++) { const r = 90 + ((t * 55 + k * 80) % 320); rings += `<circle cx="670" cy="400" r="${r.toFixed(1)}" fill="none" stroke="#e2b84f" stroke-width="2" opacity="${(ru * .5 * (1 - (r - 90) / 320)).toFixed(3)}"/>`; }
  return rings + G(pr(t, a1, .4), BOX(t, a1, 110, 130, 300, 80, 12) + T(260, 182, 'RESURRECTION', 30, 900), { pop: 1 }) +
    G(pr(t, a2, .4), BOX(t, a2, 930, 130, 300, 80, 12) + T(1080, 182, 'THE LAST DAY', 30, 900), { pop: 1 }) +
    LINE(t, a3, [[260, 210], [260, 300], [560, 300]], .6) + LINE(t, a3 + .1, [[1080, 210], [1080, 300], [780, 300]], .6) +
    AR(t, a5 - .2, CX, 490, 'تقوى', 240) + G(pr(t, a5 + .2, .4), T(CX, 640, 'TAQWA', 70, 900, '#fff', 'middle', 'letter-spacing="12"'), { pop: 1 }) +
    BAR(t, a5 + .4, 520, 662, 300, 10) + SX(t, a4, CX, 760, 'an act of piety', 58, '#cfcac4');
};

// X-ray point-cloud globe: the only 3D object in the film
const GLB = (() => { let sd = 4242; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const p = []; for (let i = 0; i < 1200; i++) p.push([r() * 2 - 1, r() * 6.283, r(), i % 9 == 0]); return p; })();
function globe(t, cx, cy, R, scat) {
  const rot = t * .5; let o = `<circle cx="${cx}" cy="${cy}" r="${R + 70}" fill="url(#rg)" opacity="${(.6 * (1 - scat)).toFixed(2)}"/>`;
  for (const [u, th, rr, red] of GLB) { const c = Math.sqrt(1 - u * u), x = c * Math.cos(th + rot), z = c * Math.sin(th + rot), k = 1 + scat * (1.2 + rr * 2.2);
    o += `<circle cx="${(cx + x * R * k).toFixed(1)}" cy="${(cy + u * R * .98 * k).toFixed(1)}" r="${z > 0 ? 1.8 : 1.1}" fill="${red ? '#ff4040' : '#fff'}" opacity="${((z > 0 ? .85 : .2) * (1 - .8 * scat)).toFixed(2)}"/>`; }
  if (scat < .5) { const g = 1 - scat * 2;
    for (let k = -2; k <= 2; k++) { const f = Math.sqrt(1 - (k * .36) ** 2); o += `<ellipse cx="${cx}" cy="${cy + k * R * .36}" rx="${R * f}" ry="${R * .12 * f}" fill="none" stroke="#fff" stroke-opacity="${.18 * g}"/>`; }
    for (let k = 0; k < 4; k++) o += `<ellipse cx="${cx}" cy="${cy}" rx="${(R * Math.abs(Math.cos(rot + k * .785))).toFixed(1)}" ry="${R}" fill="none" stroke="#fff" stroke-opacity="${.14 * g}"/>`; }
  return o;
}
DRAW.test = t => {
  const a0 = w(12, 'this world'), it = [['TEMPORARY', w(12, 'temporary')], ['TEST · TRIAL', w(12, 'test')], ['PREPARATION', w(12, 'preparation')]],
    a4 = w(12, 'next life'), a5 = w(12, 'come to an end');
  imp(a5); snd('hit', a5, .5);
  let cur = -1; it.forEach(([, a], i) => { if (t >= a) cur = i; });
  let o = G(pr(t, s(12) - .2, .6), globe(t, 420, 450, 240, pr(t, a5, 1.4)), { y: 0, b: 12 }) + TX(t, a0, 420, 150, 'THIS WORLD', 30, 900, '#fff', 'middle', 'letter-spacing="6"');
  const ys = [250, 450, 650];
  it.forEach(([lab, a], i) => { snd('pop', a, .5); const y = ys[i];
    o += LINE(t, a - .15, [[640, 450 + (y - 450) * .55], [800, y], [860, y]], .4);
    if (i == cur && t < a5) o += BOX(t, a + .1, 870, y - 50, 420, 96);
    o += G(pr(t, a, .4), T(890, y + 13, lab, 38, 900, '#fff', 'start'), { x: -30, y: 0 }); });
  return o + SX(t, a4, 1080, 730, 'for the next life', 36, '#cfcac4') + G(pr(t, a5, .5), `<g filter="url(#rglow)">${T(CX, 830, 'ONE DAY, IT WILL COME TO AN END', 40, 900)}</g>`);
};
