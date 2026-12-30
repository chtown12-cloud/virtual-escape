/* ============================================================
   VORSTAG KEEP — how it ends

   The one story where the thing in the dark is not hungry. It was made, it was
   left, and it has been trying to be a good host. It has only ever seen people
   leave by this road, so it knows that this is when you wave.
   ============================================================ */
(function () {
  const { seeded, shade, glow, rain, fall, person, running, faces } = ENDING.kit;

  const C = { night: '#0b0816', stone: '#1c1628', lit: '#2d2540', edge: '#5d5480', bolt: '#e9ecff', violet: '#8f86ff', warm: '#ffc873', dark: '#07050d' };
  const SKY = [[0, '#07050f'], [0.55, '#1a1230'], [1, '#33244a']];
  /** Heavy weather: dark shapes one over another, with a paler edge where the light gets under them. */
  const clouds = (seed, y, n, c, a) => { const r = seeded(seed); return `<g data-a="${a}">${Array.from({ length: n }, (_, i) => `<ellipse cx="${(-260 + i * 2100 / n + r() * 120).toFixed(0)}" cy="${(y + r() * 70).toFixed(0)}" rx="${(190 + r() * 190).toFixed(0)}" ry="${(46 + r() * 54).toFixed(0)}" fill="${c}"/>`).join('')}</g>`; };
  /** A bolt from one place to another, with forks. */
  function bolt(seed, x0, y0, x1, y1, w) {
    const r = seeded(seed), n = 11; let d = `M${x0} ${y0}`, forks = '';
    for (let i = 1; i <= n; i++) {
      const k = i / n, wide = (1 - k) * 46 + 8, x = i === n ? x1 : x0 + (x1 - x0) * k + (r() - 0.5) * 2 * wide, y = y0 + (y1 - y0) * k;
      d += ` L${x.toFixed(0)} ${y.toFixed(0)}`;
      if (i > 2 && i < n - 1 && r() < 0.62) { const s = r() < 0.5 ? -1 : 1; forks += `M${x.toFixed(0)} ${y.toFixed(0)} l${(s * (30 + r() * 40)).toFixed(0)} ${(26 + r() * 22).toFixed(0)} l${(s * (4 + r() * 22)).toFixed(0)} ${(20 + r() * 26).toFixed(0)} l${(s * (18 + r() * 34)).toFixed(0)} ${(18 + r() * 30).toFixed(0)}`; }
    }
    return `<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${d}" stroke="${C.violet}" stroke-width="${w * 4.6}" opacity=".3"/><path d="${d}" stroke="#c9ccff" stroke-width="${w * 2}" opacity=".75"/><path d="${d}" stroke="#fff" stroke-width="${w}"/><path d="${forks}" stroke="#c9ccff" stroke-width="${w * 0.55}" opacity=".85"/></g>`;
  }
  const crenels = (x, y, w, n, h, fill) => { const s = w / (n * 2 - 1); return `<path d="M${x} ${y + h} ${Array.from({ length: n }, (_, i) => `V${y} h${s.toFixed(2)} V${y + h} ${i < n - 1 ? `h${s.toFixed(2)}` : ''}`).join(' ')} V${y + h + 40} H${x} Z" fill="${fill}"/>`; };
  const spire = (x, y, w, h, roof, fill = C.dark) => `<path d="M${x} ${y} V${y - h} H${x + w} V${y}Z M${x - 12} ${y - h} L${x + w / 2} ${y - h - roof} L${x + w + 12} ${y - h}Z" fill="${fill}"/>`;

  /* The host. Broad, and tall, and put together out of whatever there was: one
     arm longer than the other, a leg that has never quite worked, straps it has
     buckled itself. The raised arm is drawn round its own shoulder. */
  const HOST = `<g>
      <path d="M-34 -84 L-40 -8 L-62 0 L-60 8 H-18 L-14 -70Z M12 -78 L22 -20 L14 0 L16 8 H58 L56 0 L44 -6 L40 -84Z" fill="${C.dark}"/>
      <path d="M-62 -182 Q-46 -210 -4 -208 Q40 -208 62 -184 Q70 -150 56 -112 L66 -44 L56 -52 L50 -38 L38 -50 L26 -36 L12 -50 L-2 -38 L-16 -50 L-30 -36 L-40 -48 L-56 -40 L-54 -118 Q-70 -152 -62 -182Z" fill="${C.dark}"/>
      <path d="M-20 -200 Q-26 -240 -6 -248 Q16 -252 25 -236 Q32 -214 22 -196 Q4 -186 -20 -200Z" fill="${C.dark}"/>
      <path d="M52 -184 Q76 -160 74 -120 Q74 -92 82 -62 Q90 -40 78 -34 Q64 -34 60 -58 Q52 -96 52 -124 Q46 -150 40 -168Z" fill="${C.dark}"/>
      <g fill="none" stroke="#8d86b8" stroke-width="2.6" stroke-linecap="round" opacity=".7"><path d="M-50 -176 L44 -84 M-44 -100 Q4 -88 50 -102"/><path d="M-4 -204 Q2 -150 -6 -70" stroke-dasharray="2 9"/><path d="M-15 -232 Q4 -224 24 -230 M-46 -140 q14 6 26 0 M60 -120 q8 4 14 0" stroke-dasharray="3 6"/></g>
      <rect x="-12" y="-138" width="16" height="13" rx="2" fill="none" stroke="#c9a04a" stroke-width="3" opacity=".85" transform="rotate(44 -4 -132)"/><rect x="0" y="-102" width="15" height="12" rx="2" fill="none" stroke="#c9a04a" stroke-width="3" opacity=".85"/>
      <path d="M58 -188 Q66 -150 54 -112 L50 -70" fill="none" stroke="#a9a3e0" stroke-width="2.6" opacity=".6"/><path d="M28 -240 Q32 -224 28 -212" fill="none" stroke="#a9a3e0" stroke-width="2.6" opacity=".6"/>
      <g transform="translate(-46 -180)"><g data-a="arm"><path d="M12 6 Q-18 0 -32 -34 Q-42 -62 -40 -92 L-22 -96 Q-18 -64 -8 -42 Q4 -22 16 -14Z" fill="${C.dark}"/>
        <g transform="translate(-31 -92)"><g data-a="hand"><path d="M-13 6 Q-20 -16 -14 -24 L-20 -46 Q-15 -52 -11 -46 L-7 -28 L-7 -54 Q-1 -59 3 -53 L2 -28 L9 -50 Q15 -52 16 -45 L11 -22 L24 -32 Q30 -31 27 -25 L13 -6 L11 8Z" fill="${C.dark}"/><path d="M-13 2 q12 5 24 1" stroke="#8d86b8" stroke-width="2.4" stroke-dasharray="3 5" fill="none" opacity=".8"/></g></g></g></g></g>`;

  const crewAt = (crew, most, place, look) => faces(crew, most).map((face, i, all) => { const [x, y, h] = place(i, all.length); return person(x, y, h, Object.assign({ face, fill: '#08060e' }, look(i, all.length))); }).join('');

  const BARS = [424, 454, 485, 515, 546, 576];
  /** The crew in the gate arch, behind the bars, and then out of it. The first to go stands nearest the road. */
  const out = (crew) => faces(crew, 7).map((face, i, all) => `<g transform="translate(${(562 - (i + 0.35) * 124 / all.length).toFixed(0)} ${636 - (i % 2) * 6})"><g data-a="out${i}">${person(0, 0, 134 + (i % 3) * 8, { face, fill: '#08060e', rim: '#a9a3e0', pose: 'run' })}</g></g>`).reverse().join('');

  registerEnding({
    id: 'vorstag', theme: 6400, bed: { rain: 0.2, wind: 0.1 },
    shots: [
      {
        ms: 5600, key: 0.24, fx: 'none',
        say: [[1300, 'The strike takes the rod with a sound like the sky tearing loose.']],
        cues: [[600, 'open', 'strike'], [2200, 'play', 'arc', { at: -0.3, far: 0.1 }], [3500, 'play', 'thunder', { at: 0.4, far: 0.5 }]], vfx: [[620, 'shake']],
        art: (crew) => shade(0, 0, 1600, 900, SKY) + clouds(4, 60, 9, '#120d22', 'c1') + clouds(9, 150, 8, '#1a1330', 'c2')
          + `<g data-a="sky" opacity="0">${glow(800, 250, 1000, '#b9b4ff', 0.75, { ry: 520 })}</g>`
          + `<path d="M1270 700 V200 h26 v-34 h34 v34 h34 v-34 h34 v34 h34 v-34 h34 v34 h34 v-34 h34 v34 h30 V700Z" fill="#171126"/><circle cx="1414" cy="350" r="88" fill="#d9cda6"/><circle cx="1414" cy="350" r="88" fill="none" stroke="#4a3d1c" stroke-width="11"/><path d="M1414 350 L1428 292 M1414 350 L1362 366" stroke="#221b30" stroke-width="9" stroke-linecap="round"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => `<path d="M1414 274 v12" stroke="#221b30" stroke-width="5" transform="rotate(${i * 30} 1414 350)"/>`).join('')}`
          + rain(130, 12, '#b9b4e6', -60, 52, { op: 0.34 })
          + crenels(-40, 548, 1680, 12, 60, '#1b1528') + shade(0, 640, 1600, 260, [[0, '#251d38'], [1, '#0b0816']]) + '<path d="M0 716 H1600 M0 800 H1600 M220 640 L120 900 M560 640 L520 900 M930 640 L980 900 M1260 640 L1400 900" stroke="#15101f" stroke-width="5"/>'
          + `<g data-a="floor" opacity="0">${glow(800, 730, 760, '#a9a4ff', 0.6, { ry: 130 })}</g>`
          // the jars, filling
          + `<rect x="300" y="668" width="280" height="26" rx="4" fill="#3a2a16"/>${['#c9473a', '#d6ad2e', '#3a7bd0'].map((c, i) => `<g transform="translate(${356 + i * 84} 668)"><rect x="-30" y="-120" width="60" height="120" rx="12" fill="#141022" stroke="#6a6488" stroke-width="5"/><g data-a="jar${i}" opacity="0"><rect x="-24" y="-112" width="48" height="106" rx="9" fill="#cfd0ff"/>${glow(0, -58, 120, C.violet, 0.8)}</g><rect x="-20" y="-140" width="40" height="22" rx="4" fill="${c}"/></g>`).join('')}<path d="M356 528 V500 H524 V528 M440 528 V500 Q600 470 742 560" stroke="#5b5478" stroke-width="7" fill="none"/>`
          // the rod and its coil
          + `<path d="M792 660 L797 306 h6 L808 660Z" fill="#56707a"/><circle cx="800" cy="300" r="11" fill="#cfd8ff"/><rect x="726" y="604" width="148" height="112" rx="12" fill="#2a2440" stroke="#4a4468" stroke-width="6"/><circle cx="800" cy="660" r="30" fill="#141022" stroke="#6a6488" stroke-width="5"/>`
          + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<ellipse cx="800" cy="${440 + i * 20}" rx="64" ry="13" fill="none" stroke="#8a6240" stroke-width="7"/><g data-a="coil${i}" opacity="0"><ellipse cx="800" cy="${440 + i * 20}" rx="64" ry="13" fill="none" stroke="#efeaff" stroke-width="8"/><ellipse cx="800" cy="${440 + i * 20}" rx="70" ry="18" fill="none" stroke="${C.violet}" stroke-width="12" opacity=".5"/></g>`).join('')
          + `<g data-a="tip" opacity="0">${glow(800, 300, 250, '#dfe0ff', 1)}</g><g data-a="b1" opacity="0">${bolt(17, 660, -10, 800, 298, 7)}</g><g data-a="b2" opacity="0">${bolt(43, 960, -10, 800, 298, 5.5)}</g>`
          + `<g data-a="arcs" opacity="0"><path d="M738 470 l-40 22 l-14 -20 l-46 34 l-20 -22 l-58 26 M738 540 l-52 4 l-18 24 l-60 -14 l-24 18" fill="none" stroke="#dfe0ff" stroke-width="4" stroke-linejoin="round"/></g>`
          + crewAt(crew, 7, (i, n) => [1070 + i * Math.min(92, 420 / n) + (i % 2) * 6, 752 + (i % 2) * 14, 136 + (i % 3) * 8], (i) => ({ rim: '#d5d6ff', lit: -1, flip: true, arm: i % 2 ? 'cover' : 'hold' })),
        moves: [
          ['c1', { x: [0, 110] }, 0, 9000], ['c2', { x: [0, -90] }, 0, 9000], fall(720),
          ['b1', { o: [0, 1, 0.15, 1, 0.5, 0], when: [0, 0.03, 0.2, 0.3, 0.6, 1] }, 600, 900], ['b2', { o: [0, 1, 0.3, 0] }, 1500, 700],
          ['tip', { o: [0, 1, 0.5, 0.95, 0.35] }, 600, 3200], ['sky', { o: [0, 0.9, 0.3, 0.7, 0.2, 0.12] }, 600, 2100], ['floor', { o: [0, 1, 0.5, 0.7, 0.4] }, 600, 3200],
          ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ['coil' + i, { o: [0, 1, 0.75, 1, 0.8] }, 800 + i * 120, 1100]),
          ['arcs', { o: [0, 1, 0, 1, 0.2, 0.9, 0] }, 1700, 1500], ...[0, 1, 2].map((i) => ['jar' + i, { o: [0, 1] }, 2100 + i * 420, 700]),
        ],
      },
      {
        ms: 6800, key: 0.62, fx: 'none',
        say: [[300, 'The portcullis climbs its chains for the first time in forty years.'], [3500, 'You run the causeway in the rain, the village lights swinging up ahead.']],
        cues: [[0, 'open', 'gate'], [1700, 'play', 'chain', { at: -0.6, far: 0.2 }], [2900, 'play', 'thunder', { at: -0.5, far: 0.3 }], [5200, 'play', 'churchbell', { at: 0.7, far: 0.8 }]],
        art: (crew) => shade(0, 0, 1600, 900, SKY) + clouds(21, 70, 9, '#120d22', 'c1') + `<g data-a="sky" opacity="0">${glow(300, 160, 900, '#a9a3ff', 0.7, { ry: 420 })}<g transform="translate(120 0)">${bolt(8, 70, -20, 20, 330, 4)}</g></g>`
          + `<g data-a="hills"><path d="M-400 700 Q100 640 500 620 Q760 530 980 580 Q1240 500 1500 560 Q1700 520 2000 600 V900 H-400Z" fill="#130e20"/><path d="M-400 740 Q500 690 860 640 Q1160 590 1420 624 Q1700 590 2000 640 V900 H-400Z" fill="#0f0a19"/>
              ${[[1290, 612], [1330, 600], [1352, 616], [1388, 598], [1420, 612], [1446, 592], [1482, 608], [1510, 598], [1548, 612], [1400, 626], [1466, 626], [1580, 600]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="${7 + (i % 3) * 2}" height="9" fill="${C.warm}"${i % 4 ? '' : ' class="flick"'}/>`).join('')}${glow(1440, 610, 240, C.warm, 0.34, { ry: 80 })}<path d="M1424 596 v-46 l9 -26 l9 26 v46Z" fill="#0f0a19"/></g>`
          + `<g data-a="keep"><path d="M-300 690 H2100 V900 H-300Z ${Array.from({ length: 9 }, (_, i) => `M${80 + i * 230} 900 V800 Q${165 + i * 230} 700 ${250 + i * 230} 800 V900Z`).join(' ')}" fill="#150f22" fill-rule="evenodd"/><path d="M-300 658 H2100 V694 H-300Z" fill="#241c36"/><path d="M-300 658 H2100" stroke="#6a6290" stroke-width="4"/>
              ${spire(20, 656, 120, 436, 150)}${spire(-90, 656, 110, 316, 120)}${spire(300, 656, 74, 346, 110)}<path d="M150 656 V210 h22 v-26 h26 v26 h26 v-26 h26 v26 h26 v-26 h26 v26 h22 V656Z M-100 656 V420 H420 V656Z" fill="${C.dark}"/><path d="M239 184 V96" stroke="${C.dark}" stroke-width="6"/><circle cx="239" cy="92" r="6" fill="#dfe0ff"/>${glow(239, 92, 70, '#dfe0ff', 0.7, { cls: 'flick' })}
              ${[[64, 360], [92, 470], [190, 300], [262, 372], [330, 400], [40, 540]].map(([x, y], i) => `<path d="M${x} ${y} v-18 q8 -12 16 0 v18Z" fill="${i % 2 ? '#3d2f56' : C.warm}" opacity="${i % 2 ? 0.8 : 0.75}"/>`).join('')}
              <path d="M380 660 V360 H620 V660Z" fill="#171126"/>${crenels(372, 332, 256, 5, 28, '#171126')}<path d="M380 400 H620" stroke="#2d2540" stroke-width="6"/>
              <path d="M412 660 V516 Q500 424 588 516 V660Z" fill="#5d3a3a"/>${glow(500, 600, 150, C.warm, 0.75)}
              <g data-a="crew">${out(crew)}</g>
              <svg x="412" y="456" width="176" height="204" viewBox="412 456 176 204"><g data-a="port"><path d="${BARS.map((x) => `M${x} 430 V662`).join('')}${[492, 534, 576, 618].map((y) => `M412 ${y} H588`).join('')}" stroke="#05040a" stroke-width="7"/><path d="${BARS.map((x) => `M${x - 6} 658 l6 15 l6 -15Z`).join('')}" fill="#05040a"/></g></svg>
              <path d="M412 516 Q500 424 588 516" fill="none" stroke="#2d2540" stroke-width="12"/></g>`
          + rain(170, 33, '#b9b4e6', -80, 60, { op: 0.42 }),
        moves: [
          ['port', { y: [0, 0, -50, -58, -190, -186], when: [0, 0.12, 0.3, 0.42, 0.86, 1] }, 0, 2000],
          ['keep', { x: [150, 150, -360], when: [0, 0.28, 1] }, 0, 7000, { ease: 'ease-in-out' }], ['hills', { x: [60, 60, -110], when: [0, 0.28, 1] }, 0, 7000, { ease: 'ease-in-out' }],
          ...[0, 1, 2, 3, 4, 5, 6].map((i) => ['out' + i, { x: [0, 0, 0, 150, 1020], y: [0, 0, 0, 26, 26], s: [0.7, 0.7, 0.7, 1, 1], when: [0, 0.02, 0.05, 0.22, 1] }, 1700 + i * 260, 5400]), ...running,
          ['sky', { o: [0, 0, 1, 0.3, 0.8, 0, 0], when: [0, 0.4, 0.42, 0.45, 0.47, 0.6, 1] }, 0, 6800], fall(640), ['c1', { x: [0, 120] }, 0, 9000],
        ],
      },
      {
        ms: 10800, key: 0.6, fx: 'none',
        say: [[400, 'At the valley gate you look back once.'], [3300, 'On the tower’s crown, something tall raises one arm. Not reaching. Waving.'], [7400, 'The Baron built it a body. Nobody ever taught it goodbye.']],
        cues: [[300, 'play', 'gust', { at: -0.2, far: 0.4 }], [3000, 'it', 0.35, { at: -0.2 }], [5600, 'play', 'thunder', { at: 0, far: 0.8 }]],
        art: (crew) => shade(0, 0, 1600, 900, [[0, '#0a0716'], [0.5, '#1f1636'], [1, '#2a1e40']]) + clouds(51, 40, 9, '#120d22', 'c1') + clouds(77, 130, 7, '#171029', 'c2') + `<g data-a="storm">${glow(470, 270, 620, '#a29bff', 0.6, { ry: 330 })}</g>` + `<g data-a="far" opacity="0">${bolt(61, 120, -20, 60, 330, 3)}${bolt(70, 900, -20, 960, 300, 3)}</g>`
          + `<g transform="translate(480 770)"><g data-a="rise"><path d="M-760 40 Q-560 -60 -420 -90 Q-330 -160 -250 -170 L250 -150 Q400 -100 520 -70 Q700 -30 900 40Z" fill="#0d0916"/>
              ${spire(-250, -140, 96, 250, 130, '#0b0813')}${spire(150, -140, 84, 200, 110, '#0b0813')}${spire(250, -120, 60, 120, 90, '#0b0813')}<path d="M-300 -130 V-260 H300 V-130Z" fill="#0b0813"/>
              <path d="M-112 -120 V-356 H112 V-120Z" fill="#100b1c"/><path d="M-128 -356 H128 V-376 H-128Z" fill="#100b1c"/>
              ${[[-206, -300], [-64, -230], [42, -286], [186, -270], [-20, -180]].map(([x, y]) => `<path d="M${x} ${y} v-22 q9 -13 18 0 v22Z" fill="#2c2142"/>`).join('')}
              <g data-a="window" opacity="0"><path d="M42 -286 v-22 q9 -13 18 0 v22Z" fill="${C.warm}"/>${glow(51, -298, 90, C.warm, 0.75)}</g>
              <path d="M88 -376 V-600" stroke="#100b1c" stroke-width="7"/><circle class="slowblink" cx="88" cy="-604" r="6" fill="#dfe0ff"/>
              <g transform="translate(-24 -374) scale(.86)"><g data-a="host">${HOST}</g></g>${crenels(-128, -396, 256, 6, 34, '#100b1c')}</g></g>`
          + shade(0, 470, 1600, 260, [[0, '#2a1e40', 0], [1, '#1d152e', 0.75]])
          + `<path d="M0 700 Q400 660 800 676 T1600 690 V900 H0Z" fill="#0d0916"/><path d="M430 900 Q500 760 560 690 H640 Q700 760 860 900Z" fill="#1c1529"/>`
          + glow(566, 716, 330, C.warm, 0.34, { ry: 150, cls: 'flick' })
          // the valley gate, standing open
          + [[196, 1], [934, -1]].map(([x, s]) => `<g transform="translate(${x} 770)"><path d="M-46 40 V-250 H46 V40Z" fill="#1a1328"/><path d="M-60 -250 H60 V-276 H-60Z M-24 -276 L0 -326 L24 -276Z" fill="#1a1328"/><path d="M${s * 46} -250 V40" stroke="#5d5480" stroke-width="4" opacity=".7"/><path d="${[60, 84, 108, 132].map((k, i) => `M${s * k} ${-226 + i * 10} V${26 + i * 8}`).join('')} M${s * 48} -200 L${s * 138} -174 M${s * 48} -20 L${s * 138} 8" stroke="#0a0712" stroke-width="8" fill="none"/></g>`).join('')
          + crewAt(crew, 7, (i, n) => { const gap = Math.min(96, 470 / n); return [566 - (n - 1) * gap / 2 + i * gap, 752 + (i % 2) * 12, 132 + (i % 3) * 8]; }, (i, n) => ({ rim: '#ffcf8a', arm: i === n - 1 ? 'wave' : i === 0 ? 'hold' : 'down', flip: i === 0, a: i === n - 1 ? 'reply' : '' }))
          + ((n) => { const x = 566 - (n - 1) * Math.min(96, 470 / n) / 2 - 42; return `<g transform="translate(${x} 676)"><path d="M0 -12 V0" stroke="#1a1328" stroke-width="3"/><rect x="-8" y="0" width="16" height="22" rx="3" fill="${C.warm}"/>${glow(0, 10, 60, C.warm, 0.8)}</g>`; })(faces(crew, 7).length)
          + rain(120, 71, '#b9b4e6', -50, 48, { op: 0.28 }),
        moves: [
          ['rise', { s: [0.86, 1.04], y: [30, 0] }, 0, 11000, { ease: 'cubic-bezier(.2,.5,.3,1)' }],
          ['arm', { r: [-128, -128, 12, 0], when: [0, 0.35, 0.85, 1] }, 1400, 3400, { ease: 'ease-in-out' }],
          ['hand', { r: [-24, 24] }, 4700, 1150, { loop: 1, alt: 1, ease: 'ease-in-out' }],
          ['host', { r: [-1.2, 1.2] }, 0, 3900, { loop: 1, alt: 1, ease: 'ease-in-out' }],
          ['reply', { r: [150, 150, 20, -14, 20, -14, 14], when: [0, 0.3, 0.5, 0.62, 0.74, 0.87, 1] }, 4600, 3600, { ease: 'ease-in-out' }],
          ['storm', { o: [0.55, 0.55, 1, 0.6, 0.9, 0.5, 0.55, 0.55], when: [0, 0.5, 0.52, 0.55, 0.57, 0.66, 0.8, 1] }, 0, 7200, { loop: 1 }],
          ['far', { o: [0, 0, 1, 0.2, 0.8, 0, 0], when: [0, 0.5, 0.515, 0.545, 0.565, 0.62, 1] }, 0, 7200, { loop: 1 }],
          fall(820), ['c1', { x: [-60, 60] }, 0, 24000, { loop: 1, alt: 1 }], ['c2', { x: [70, -70] }, 0, 26000, { loop: 1, alt: 1 }],
        ],
        late: [8000, [['window', { o: [0, 1, 0.8, 1] }, 0, 900]]],
      },
    ],
  });
})();
