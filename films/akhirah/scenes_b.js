// scenes b: account, death, barzakh, munkar, wait, hour, israfil, trumpet1, cosmos, void
(() => {
  // open record book: u = open progress, lw = writing progress of the deed lines
  const book = (cx, cy, u, lw, col = '#fff') => {
    if (u <= 0) return '';
    const pw = 150 * u, h = 190;
    let o = `<circle cx="${cx}" cy="${cy + 90}" r="${230 * u}" fill="url(#rg)" opacity=".8"/>` +
      `<path d="M${cx - pw} 0 Q${cx - pw / 2} -22 ${cx} 0 Q${cx + pw / 2} -22 ${cx + pw} 0 V${h} Q${cx + pw / 2} ${h - 22} ${cx} ${h} Q${cx - pw / 2} ${h - 22} ${cx - pw} ${h}Z" transform="translate(0 ${cy})" fill="#141217" stroke="${col}" stroke-width="3" filter="url(#glow)"/>` +
      `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy + h}" stroke="${col}" stroke-width="2"/>`;
    for (let k = 0; k < 6; k++) {
      const yy = cy + 36 + k * 24, a = cl(lw * 6 - k), b = cl(lw * 6 - k - 0.5);
      if (a > 0) o += `<line x1="${cx - pw + 22}" y1="${yy}" x2="${cx - pw + 22 + (pw - 40) * a}" y2="${yy}" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>`;
      if (b > 0) o += `<line x1="${cx + 18}" y1="${yy}" x2="${cx + 18 + (pw - 40) * b}" y2="${yy}" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>`;
    }
    return o;
  };
  // horizontal motion-blur filter for a moving group
  const hblur = (px, inner) => { if (px < .6) return inner; const id = uid(); return `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${px.toFixed(1)} 0"/></filter><g filter="url(#${id})">${inner}</g>`; };
  const rising = (t, a, n, cx, cy, wd, ht) => { // light points rising from the ground
    if (t < a) return ''; const u = cl((t - a) / .8); let o = '';
    for (let i = 0; i < n; i++) { const x = cx + (rnd() - .5) * wd, sp = 40 + rnd() * 70, ph = rnd() * ht, y = cy - ((t - a) * sp + ph) % ht, l = 14 + rnd() * 24;
      o += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y + l).toFixed(1)}" stroke="#ffe8a8" stroke-opacity="${(u * (.25 + rnd() * .6)).toFixed(2)}" stroke-width="2"/>`; }
    return o;
  };

  DRAW.account = t => {
    const tr = w(13, 'resurrected'), td = w(13, 'account of their deeds'), tw = w(13, 'in this world'), ta = w(13, 'to Allah'),
      tm = w(13, 'Master'), tj = w(13, 'Day of Judgement'), tq = w(14, 'Every soul'), tb = w(14, 'brought back');
    snd('pop', td, .6);
    let o = rising(t, tr, 60, 670, 820, 1000, 520);
    o += G(pr(t, tr, .5), T(670, 800, 'RESURRECTED', 30, 800, '#cfcac4', 'middle', 'letter-spacing="10"'));
    o += book(670, 430, pr(t, td, .6), cl((t - td) / 2.2));
    o += SX(t, tw, 1040, 520, 'deeds in this world', 40, '#cfcac4');
    o += CALL(t, tw, 830, 480, 920, 520, '', 'start', 1);
    o += LINE(t, ta, [[670, 425], [670, 300]], .5);
    o += TX(t, tm, 670, 190, 'MASTER OF THE', 60, 900);
    o += SX(t, tj, 670, 275, 'Day of Judgement', 84);
    o += BAR(t, tj + .35, 470, 292, 400, 12);
    if (pr(t, tm, .3) > .99) imp(tm);
    o += G(pr(t, tq, .6), DOT(670, 360 - ((t - tq) * 25) % 200, 6));
    o += G(pr(t, tb, .5), T(1040, 640, 'BROUGHT BACK', 26, 800, '#fff', 'middle', 'letter-spacing="6"'));
    return o;
  };

  DRAW.death = t => {
    const t0 = s(15), tn = w(15, 'next life'), te = w(15, 'this earth'), tf = w(15, 'finishes'), td = w(15, 'death');
    const sp = 420, x0p = (k) => 670 - k * sp;
    const mv = (tt) => io(cl((tt - tf) / Math.max(.4, td - tf)));
    const u = mv(t), x0 = lerp(x0p(0), x0p(1), u), vel = Math.abs(mv(t) - mv(t - 1 / 24)) * sp;
    let o = SX(t, t0, 670, 190, 'where the next life begins', 46, '#cfcac4');
    o += G(pr(t, tn, .4), `<circle cx="670" cy="610" r="90" fill="url(#wg)" opacity=".5"/>`);
    o += hblur(vel * .5, TL(610, u > .5 ? 1 : 0, false, x0, x0 + sp * 9, 1));
    o += TX(t, te, 670, 700, 'LIFE ON THIS EARTH FINISHES', 26, 800, '#8d8890', 'middle', 'letter-spacing="6"');
    o += HOT(t, td, 670, 420, 'DEATH', 150);
    return o;
  };

  DRAW.barzakh = t => {
    const ten = w(16, 'enters'), tb = w(16, 'Barzakh'), tba = w(16, 'a barrier'), tsp = w(16, 'second phase'), twp = w(16, 'waiting'),
      tbe = w(16, 'between'), tde = w(16, 'death and'), tre = w(16, 'resurrection'), tq = w(17, 'And in front');
    const vu = pr(t, ten, .9), sh = .45 + .15 * Math.sin(t * 2.2);
    let o = vu ? `<rect x="590" y="0" width="160" height="${H}" fill="url(#wg)" opacity="${(vu * sh).toFixed(2)}" filter="url(#soft)"/>` +
      `<line x1="670" y1="${H * (1 - vu)}" x2="670" y2="${H}" stroke="#fff" stroke-opacity="${.25 * vu}" stroke-width="2"/>` : '';
    o += AR(t, tb, 670, 300, 'برزخ', 190);
    o += CALL(t, tba, 770, 240, 900, 180, 'A BARRIER', 'start', 26);
    // 3-phase rail
    const ru = pr(t, tsp, .5);
    if (ru) {
      snd('tick', tsp, .5);
      const ph = [['THIS LIFE', 250], ['BARZAKH', 670], ['AKHIRAH', 1090]];
      let r = `<line x1="262" y1="560" x2="${262 + 396 * ru}" y2="560" stroke="#fff" stroke-width="2.5"/>`;
      ph.forEach(([n, x], i) => {
        const g = NODE(x, 560, 12, i == 1) + T(x, 650, n, 38, 900) + (i == 0 ? T(x, 600, '✓', 28, 900, '#3fbf8a') : '');
        r += i == 2 ? BLR(5, g, .45) : g;
      });
      o += G(ru, r, { y: 20 });
      o += BOX(t, tsp + .3, 520, 610, 300, 60, 12);
      o += TX(t, tsp, 670, 760, 'THE SECOND PHASE OF LIFE', 26, 800, '#8d8890', 'middle', 'letter-spacing="6"');
    }
    o += SX(t, twp, 880, 535, 'the waiting period', 34, '#cfcac4');
    const du = pr(t, tbe, 1.2);
    if (du) o += `<line x1="682" y1="560" x2="${682 + 396 * du}" y2="560" stroke="#fff" stroke-width="2.4" stroke-dasharray="3 9"/>`;
    o += TX(t, tde, 250, 700, 'DEATH', 22, 800, '#ff6a6a', 'middle', 'letter-spacing="4"');
    o += TX(t, tre, 1090, 700, 'RESURRECTION', 22, 800, '#ff6a6a', 'middle', 'letter-spacing="4"');
    if (t > tq) o += G(pr(t, tq, .6), PTS(40, 670, 470, 60, 380, '#fff', .5, 1.2));
    return o;
  };

  DRAW.munkar = t => {
    const tg = w(18, 'grave'), tl = w(18, 'lesser judgement'), tm = w(18, 'Munkar'), tn = w(18, 'Nakir'), tqd = w(18, 'question the dead'),
      t3 = w(19, 'three questions'), q1 = w(19, 'Who is your Lord'), q2 = w(19, 'What is your'), q3 = w(19, 'And who is this man'), pb = w(19, 'peace be upon him');
    let o = '';
    const gu = pr(t, tg, .8);
    if (gu) { o += `<line x1="40" y1="815" x2="1300" y2="815" stroke="#fff" stroke-opacity="${.3 * gu}" stroke-width="2"/>`;
      for (let i = 0; i < 6; i++) o += `<ellipse cx="${150 + i * 208}" cy="815" rx="70" ry="13" fill="#1b1a20" stroke="#e2b84f" stroke-opacity="${(.25 + .2 * Math.sin(t * 1.5 + i)) * gu}" stroke-width="2"/>`; }
    o += TX(t, tl, 560, 140, 'THE', 40, 900, '#fff', 'end');
    o += SX(t, tl + .1, 670, 142, 'lesser', 60);
    o += TX(t, tl + .2, 780, 140, 'JUDGEMENT', 40, 900, '#fff', 'start');
    o += BAR(t, tl + .4, 610, 156, 120, 8);
    [[tm, 330, 'منكر', 'MUNKAR'], [tn, 1010, 'نكير', 'NAKIR']].forEach(([a, x, ar, la]) => {
      const u = pr(t, a, .8); if (!u) return;
      o += `<circle cx="${x}" cy="270" r="${150 * u + 8 * Math.sin(t * 2)}" fill="url(#au)" opacity="${u}"/>`;
      o += AR(t, a, x, 310, ar, 130);
      o += TX(t, a + .3, x, 370, la, 26, 800, '#fff', 'middle', 'letter-spacing="8"');
    });
    o += DIM(1 - pr(t, t3, .3), TX(t, tqd, 670, 450, 'WILL QUESTION THE DEAD', 28, 800, '#cfcac4', 'middle', 'letter-spacing="6"'));
    o += TX(t, t3, 670, 450, 'THREE QUESTIONS', 30, 900, '#fff', 'middle', 'letter-spacing="8"');
    if (t >= q1 - .4) o += G(pr(t, q1 - .4, .4), RAIL(t, [['Who is your Lord?', q1], ['What is your religion?', q2], ['And who is this man?', q3]], 330, 520, 100, 38, 660));
    o += G(pr(t, pb, .5), `<text x="830" y="733" font-family="Amiri" font-size="54" fill="#e2b84f" filter="url(#glow)">ﷺ</text>`);
    return o;
  };

  DRAW.wait = t => {
    const t0 = s(20), ts = w(20, 'souls'), tr = w(20, 'remain'), tbz = w(20, 'in Barzakh'), tu = w(20, 'until'), tj = w(20, 'Judgement');
    srand(5); let o = STARS(110, 0, 620, .6);
    o += `<path d="M0 700 Q200 660 420 690 T850 680 T1340 690 V${H} H0Z" fill="#121116" stroke="#fff" stroke-opacity=".15"/>`;
    for (let i = 0; i < 7; i++) { const x = 120 + i * 180, gl = .3 + .25 * Math.sin(t * 1.3 + i * 1.7);
      o += `<ellipse cx="${x}" cy="${720 + (i % 2) * 18}" rx="56" ry="11" fill="#1b1a20" stroke="#e2b84f" stroke-opacity="${gl.toFixed(2)}" stroke-width="2"/><ellipse cx="${x}" cy="${712 + (i % 2) * 18}" rx="70" ry="22" fill="url(#au)" opacity="${(gl * .6).toFixed(2)}"/>`; }
    // souls: soft floating lights
    const su = pr(t, ts, .8);
    if (su) for (let i = 0; i < 7; i++) { const x = 120 + i * 180 + Math.sin(t * .8 + i) * 12, y = 640 + Math.cos(t * .9 + i * 2) * 14;
      o += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="14" fill="url(#wg)" opacity="${su}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#fff" opacity="${su}"/>`; }
    // timeline: death -> barzakh -> judgement, dotted span grows
    const lu = pr(t, t0, .5), du = io(cl((t - tbz) / Math.max(.5, tj - tbz)));
    o += G(lu, `<line x1="150" y1="170" x2="1190" y2="170" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>` + NODE(250, 170, 10) + T(250, 135, 'DEATH', 18, 800) + NODE(670, 170, 10, true) + T(670, 135, 'BARZAKH', 18, 800));
    if (du > 0) o += `<line x1="262" y1="170" x2="${262 + (816 * du).toFixed(1)}" y2="170" stroke="#fff" stroke-width="3" stroke-dasharray="3 9"/>`;
    o += G(pr(t, tj, .4), NODE(1090, 170, 13, true) + T(1090, 135, 'JUDGEMENT', 20, 900), { pop: 1, y: 0 });
    o += SX(t, tr, 670, 420, 'the souls remain', 64);
    o += TX(t, tu, 670, 500, 'UNTIL THE DAY OF JUDGEMENT', 30, 800, '#cfcac4', 'middle', 'letter-spacing="6"');
    return o;
  };

  DRAW.hour = t => {
    const t0 = s(21), tc_ = w(21, 'will come'), ta = w(21, 'appointed hour'), th = w(21, 'that hour'), tk = w(21, 'known only to Allah');
    const br = 1 + .02 * Math.sin(t * 2.4), cu = pr(t, t0, .5);
    let cal = `<rect x="420" y="130" width="500" height="470" rx="18" fill="#141217" stroke="rgba(255,255,255,.3)" stroke-width="2"/><rect x="420" y="130" width="500" height="70" rx="18" fill="#C00000"/><rect x="420" y="180" width="500" height="20" fill="#C00000"/>` +
      T(670, 178, 'THE DAY OF JUDGEMENT', 24, 900, '#fff', 'middle', 'letter-spacing="4"');
    let dates = '';
    const hot = pr(t, ta, .5);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const n = r * 7 + c + 1; if (n > 31) continue; const isH = n == 19;
      if (isH && hot) dates += `<rect x="${445 + c * 66}" y="${222 + r * 72}" width="58" height="58" rx="8" fill="#C00000" opacity="${(hot * (.75 + .25 * Math.sin(t * 5))).toFixed(2)}"/>`;
      dates += T(474 + c * 66, 262 + r * 72, String(n), 26, 700, '#fff'); }
    cal += `<g style="filter:blur(5px)">${dates}</g>`;
    if (hot) snd('pop', ta, .5);
    let o = G(cu, `<g style="transform-box:fill-box;transform-origin:center;transform:scale(${br.toFixed(4)})">${cal}</g>`, { pop: 1 });
    o += CALL(t, ta + .2, 840, 380, 1000, 300, 'THE APPOINTED HOUR', 'start', 24);
    o += SX(t, th, 670, 680, 'and that hour is…', 44, '#cfcac4');
    o += DIM(1 - pr(t, tk, .25), '');
    o += BOX(t, tk, 320, 640, 700, 110);
    o += TX(t, tk + .1, 670, 715, 'KNOWN ONLY TO ALLAH', 48, 900);
    imp(tk); snd('hit', tk, .6);
    return o.replace(SX(t, th, 670, 680, 'and that hour is…', 44, '#cfcac4'), t < tk ? SX(t, th, 670, 680, 'and that hour is…', 44, '#cfcac4') : '');
  };

  DRAW.israfil = t => {
    const t0 = s(22), ti = w(22, 'Israfil'), tb = w(22, 'blow the trumpet'), t2 = w(22, 'two times'), tt = w(22, 'times');
    let o = '';
    const ru = pr(t, t0, .6), sp = t > tb ? 260 : 150;
    if (ru) for (let k = 0; k < 6; k++) { const r = ((t - t0) * sp + k * 160) % 960, op = (1 - r / 960) * .6 * ru;
      o += `<ellipse cx="670" cy="-40" rx="${(r * 1.35).toFixed(1)}" ry="${r.toFixed(1)}" fill="none" stroke="#fff" stroke-opacity="${op.toFixed(2)}" stroke-width="3"/>`; }
    o += G(pr(t, ti, .6), `<circle cx="670" cy="400" r="240" fill="url(#au)" opacity=".5"/>`);
    o += AR(t, ti, 670, 430, 'إسرافيل', 160);
    o += TX(t, ti + .3, 670, 510, 'ISRAFIL', 28, 800, '#fff', 'middle', 'letter-spacing="10"');
    o += G(pr(t, tb, .5), `<line x1="140" y1="700" x2="1200" y2="700" stroke="#fff" stroke-width="2.5"/>`);
    o += TX(t, tb, 670, 620, 'WILL BLOW THE TRUMPET', 26, 800, '#cfcac4', 'middle', 'letter-spacing="6"');
    [[t2, 440, '1'], [tt + .15, 900, '2']].forEach(([a, x, n]) => { snd('pop', a, .6);
      o += G(pr(t, a, .4), NODE(x, 700, 16, true) + T(x, 660, 'TRUMPET ' + n, 26, 900), { pop: 1, y: 0 }); });
    imp(t2);
    return o;
  };

  DRAW.trumpet1 = t => {
    const tf = w(23, 'first trumpet'), ta = w(23, 'all living things'), tl = w(23, 'All landmarks'), tv = w(23, 'vanish'), tm = w(23, 'Mountains'),
      tfl = w(23, 'flying'), tq = w(24, 'The Calamity'), tmo = w(24, 'scattered moths'), tw = w(24, 'carded wool');
    let o = '';
    // trumpet 1 node at the top
    const fl = pr(t, tf, .3), pulse = t > tf ? Math.exp(-(t - tf) * 2) : 0;
    o += G(fl, `<line x1="300" y1="110" x2="1040" y2="110" stroke="#fff" stroke-width="2"/>` + `<circle cx="440" cy="110" r="${40 + 120 * pulse}" fill="url(#rg)"/>` + NODE(440, 110, 15, true) + T(440, 80, 'TRUMPET 1', 22, 900) + NODE(900, 110, 10) + T(900, 80, 'TRUMPET 2', 18, 800, '#8d8890'));
    imp(tf); snd('hit', tf, 1);
    o += HOT(t, ta, 670, 260, 'ALL LIVING THINGS DIE', 74);
    // landmarks: abstract towers and domes that blur away on "vanish"
    const lu = pr(t, tl, .5), vu = pr(t, tv, 1.2);
    if (lu && vu < 1) { let lm = '';
      [[150, 140], [300, 220], [470, 170], [860, 250], [1030, 160], [1180, 200]].forEach(([x, h], i) => {
        lm += i % 2 ? `<path d="M${x - 45} 640 V${640 - h + 50} Q${x} ${640 - h - 20} ${x + 45} ${640 - h + 50} V640Z" fill="#1b1a20" stroke="#5a5560" stroke-width="2"/>` :
          `<rect x="${x - 22}" y="${640 - h}" width="44" height="${h}" fill="#1b1a20" stroke="#5a5560" stroke-width="2"/><line x1="${x}" y1="${640 - h}" x2="${x}" y2="${640 - h - 30}" stroke="#5a5560" stroke-width="2"/>`; });
      o += `<g style="opacity:${(lu * (1 - vu)).toFixed(2)};filter:blur(${(vu * 10).toFixed(1)}px);transform:translateY(${(vu * 30).toFixed(1)}px)">${lm}</g>`;
      o += TX(t, tl, 670, 720, 'ALL LANDMARKS VANISH', 26, 800, '#8d8890', 'middle', 'letter-spacing="6"'); }
    // mountains rise, then lift and break into points
    const mu = pr(t, tm, .5);
    if (mu) {
      srand(31); const fu = t > tfl ? (t - tfl) : 0;
      for (let i = 0; i < 7; i++) { const x = 90 + i * 190, h = 120 + rnd() * 110, lift = fu * (40 + rnd() * 50), rot = (rnd() - .5) * fu * 14, br = cl(fu / 4);
        const y0 = 830 - lift, op = mu * (1 - br * .85);
        o += `<path d="M${x - 95} ${y0} L${x} ${(y0 - h).toFixed(1)} L${x + 95} ${y0}Z" fill="#1b1a20" stroke="#4a4650" stroke-width="2" opacity="${op.toFixed(2)}" transform="rotate(${rot.toFixed(1)} ${x} ${y0 - h / 2})"/>`;
        if (br > 0) { let p = ''; for (let k = 0; k < 26; k++) { const a = rnd() * 6.28, d = rnd() * 60 + br * 140; p += `<circle cx="${(x + Math.cos(a) * d).toFixed(1)}" cy="${(y0 - h / 2 + Math.sin(a) * d * .7).toFixed(1)}" r="${(rnd() * 1.6 + .6).toFixed(1)}" fill="#fff" opacity="${(br * (.3 + rnd() * .5)).toFixed(2)}"/>`; } o += p; }
      }
      o += TX(t, tfl, 670, 420, 'MOUNTAINS FLYING IN THE AIR', 30, 800, '#cfcac4', 'middle', 'letter-spacing="6"');
    }
    // behind the quote: moths drifting and soft wool fibres
    if (t > tq) { const qu = pr(t, tq, .8); srand(77); let m = '';
      for (let i = 0; i < 70; i++) { const bx = rnd() * W, by = rnd() * H, sp = .3 + rnd() * .7, ph = rnd() * 6;
        const x = (bx + Math.sin(t * sp * 2 + ph) * 40 + (t - tq) * 12 * sp) % W, y = by + Math.cos(t * sp * 3 + ph) * 25, fl2 = .5 + .5 * Math.sin(t * 9 + ph);
        m += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(4 + fl2 * 3).toFixed(1)}" ry="2.5" fill="#ffe8c0" opacity="${(qu * (.35 + rnd() * .4)).toFixed(2)}"/>`; }
      o += m;
      if (t > tmo - .5) o += G(pr(t, tmo, .6), '');
      const wu = pr(t, tw, 1); if (wu) for (let i = 0; i < 9; i++) { const y = 650 + i * 22, sh = Math.sin(t * .6 + i) * 60;
        o += `<path d="M0 ${y} C 300 ${y - 40 + sh} 700 ${y + 40 - sh} 1340 ${y - 10}" stroke="#fff" stroke-opacity="${(wu * .12).toFixed(2)}" stroke-width="${10 + i % 3 * 6}" fill="none" filter="url(#soft)"/>`; }
    }
    return o;
  };

  DRAW.cosmos = t => {
    const t0 = s(25), tcb = w(25, 'celestial bodies'), tsu = w(25, 'sun'), tst = w(25, 'stars'), tel = w(25, 'eliminated'), tho = w(25, 'horror'),
      tna = w(25, 'nature'), tup = w(25, 'highly upset'), tfo = w(26, 'folded up'), tsf = w(26, 'stars fall'), tsk = w(27, 'split open'), tse = w(27, 'seas');
    const shake = t > tho && t < tho + 1.4 ? Math.sin(t * 60) * 6 * (1 - (t - tho) / 1.4) : 0;
    srand(9); let o = `<g transform="translate(${shake.toFixed(1)} ${(shake * .6).toFixed(1)})">`;
    o += G(pr(t, t0, .8), STARS(130, 0, 640, .6));
    // falling star streaks
    const su = pr(t, tst, .5) + pr(t, tsf, .5);
    if (su) { srand(21); for (let i = 0; i < 34; i++) { const bx = rnd() * W, sp = 180 + rnd() * 260, ph = rnd() * 900, y = ((t - tst) * sp + ph) % 900 - 100, x = bx - y * .25;
      o += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x - 30).toFixed(1)}" y2="${(y + 120).toFixed(1)}" stroke="#fff" stroke-opacity="${(cl(su) * .55).toFixed(2)}" stroke-width="2"/>`; } }
    // the sun and the eclipse disc
    const sunU = pr(t, tsu - .6, .6), ec = io(cl((t - tsu) / 2.2)), dim = 1 - .55 * pr(t, tel, 1) - .3 * pr(t, tfo, 1.5), shr = 1 - .35 * pr(t, tfo, 2);
    if (sunU) { const r = 120 * shr;
      o += `<g opacity="${sunU}"><circle cx="670" cy="300" r="${(240 * shr * dim).toFixed(1)}" fill="url(#au)"/><circle cx="670" cy="300" r="${r.toFixed(1)}" fill="#e2b84f" opacity="${dim.toFixed(2)}"/>` +
        `<circle cx="${(670 + 320 * (1 - ec)).toFixed(1)}" cy="292" r="${(r + 2).toFixed(1)}" fill="#0b0a0c" stroke="#e2b84f" stroke-opacity=".5" stroke-width="2"/></g>`; }
    o += TX(t, tcb, 670, 560, 'EVEN THE CELESTIAL BODIES', 30, 800, '#cfcac4', 'middle', 'letter-spacing="6"');
    o += DIM(1 - pr(t, tst, .3), '') ;
    o += TX(t, tel, 670, 620, 'WILL BE ELIMINATED', 40, 900);
    // crack of light across the sky
    const cu = pr(t, tsk, .5);
    if (cu) { const pts = [[100, 160], [260, 210], [380, 150], [520, 230], [660, 170], [800, 240], [930, 160], [1080, 220], [1240, 170]];
      o += `<path d="M${pts.map(p => p.join(',')).join(' L')}" fill="none" stroke="#fff" stroke-width="4" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="${(1 - cu).toFixed(3)}" filter="url(#glow)"/>`; }
    // seas rise along the bottom
    const sea = pr(t, tna, 1.6) * 110 + pr(t, tse, 1.5) * 80;
    if (sea > 0) { const y = 870 - sea, ph = t * 1.6;
      o += `<path d="M0 ${y.toFixed(1)} Q${(170 + Math.sin(ph) * 30).toFixed(1)} ${(y - 40).toFixed(1)} 335 ${y.toFixed(1)} T670 ${y.toFixed(1)} T1005 ${y.toFixed(1)} T1340 ${y.toFixed(1)} V${H} H0Z" fill="#141c2a" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>`; }
    o += TX(t, tup, 670, 700, 'NATURE HIGHLY UPSET', 28, 800, '#ff6a6a', 'middle', 'letter-spacing="6"');
    return o + '</g>';
  };

  DRAW.void = t => {
    const t0 = s(28), tf = w(28, 'first trumpet'), tu = w(28, 'entire universe'), te = w(28, 'come to an end'), to = w(28, 'orders'), ta = w(28, 'Allah');
    const k = io(cl((t - t0) / Math.max(.6, te + .4 - t0))), gone = pr(t, te + .3, .5);
    srand(5); let o = '';
    for (let i = 0; i < 150; i++) { const a = rnd() * 6.283, d0 = 80 + rnd() * 700, d = d0 * (1 - k), x = 670 + Math.cos(a) * d, y = 300 + Math.sin(a) * d * .62, l = 6 + k * 40;
      const op = (1 - gone) * (.3 + rnd() * .6);
      if (op > .02) o += `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x + Math.cos(a) * l).toFixed(1)}" y2="${(y + Math.sin(a) * l * .62).toFixed(1)}" stroke="#fff" stroke-opacity="${op.toFixed(2)}" stroke-width="1.6"/>`; }
    if (k > .7) o += `<g opacity="${(1 - pr(t, to, .6) * .7).toFixed(2)}">${DOT(670, 300, 6 + 4 * Math.sin(t * 6))}</g>`;
    o += DIM(1 - pr(t, to, .4), TX(t, tf, 670, 560, 'AFTER THE FIRST TRUMPET', 26, 800, '#8d8890', 'middle', 'letter-spacing="6"') + TX(t, tu, 670, 630, 'THE ENTIRE UNIVERSE ENDS', 46, 900));
    o += TX(t, to, 670, 620, 'BY THE ORDERS OF', 56, 900);
    o += SX(t, ta, 670, 720, 'Allah', 100);
    o += BAR(t, ta + .25, 570, 740, 200, 10);
    imp(ta); snd('hit', ta, .8);
    return o;
  };
})();
