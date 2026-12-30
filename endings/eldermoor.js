/* ============================================================
   THE WRECK OF THE ELDERMOOR — how it ends

   Three short, three long, three short; the raft on the tide; and what is
   standing at the waterline when you look back. It does not move. Nothing
   about it has ever needed to hurry.
   ============================================================ */
(function () {
  const { shade, glow, band, stars, swell, person, faces } = ENDING.kit;

  const RED = '#ff5a3a', NIGHT = [[0, '#05060f'], [0.5, '#150f28'], [0.82, '#3d1d30'], [1, '#93482c']];
  const sea = (y, o = 1) => shade(0, y, 1600, 900 - y, [[0, '#33263a', o], [0.1, '#142235', o], [1, '#04090f', o]]);

  /* The distress call, hung in the sky: nine flares, small and large, where
     anyone on the water can read it. */
  const SOS = [0, 0, 0, 1, 1, 1, 0, 0, 0].map((long, i) => ({
    long, x: 268 + i * 128 + (i > 2 ? 14 : 0) + (i > 5 ? 14 : 0), y: (long ? 176 : 232) + [0, -14, 4, 8, -10, 6, -4, -16, 2][i],
  }));
  const FROM = [560, 690];
  let clock = 500;
  SOS.forEach((f) => { f.at = clock; clock += f.long ? 560 : 330; });
  const star = (f, i, a) => `<g transform="translate(${f.x} ${f.y})"><g${a ? ` data-a="${a}"` : ''}>${glow(0, 0, f.long ? 118 : 70, RED, 0.62)}<circle r="${f.long ? 8 : 5}" fill="#ffe3cf"/></g></g>`;

  const palm = (x, y, h, lean, c = '#05070a') => {
    const tx = x + lean, ty = y - h;
    const frond = (a, l) => { const r = a * Math.PI / 180, ex = tx + Math.cos(r) * l, ey = ty + Math.sin(r) * l * 0.7; return `M${tx} ${ty} Q${(tx + ex) / 2} ${Math.min(ty, ey) - l * 0.32} ${ex} ${ey + l * 0.34} Q${(tx + ex) / 2} ${Math.min(ty, ey) - l * 0.1} ${tx} ${ty}`; };
    return `<path d="M${x - 6} ${y} Q${x + lean * 0.2 - 4} ${y - h * 0.5} ${tx - 3} ${ty} L${tx + 3} ${ty} Q${x + lean * 0.2 + 7} ${y - h * 0.5} ${x + 7} ${y}Z" fill="${c}"/>`
      + `<path d="${[-168, -140, -108, -72, -40, -12, 18, 160].map((a, i) => frond(a, h * (0.3 + (i % 3) * 0.05))).join('')}" fill="${c}"/>`;
  };

  /** Log ends in a row, with their rings. */
  const logs = (x, n, gap, r, y) => Array.from({ length: n }, (_, i) => `<ellipse cx="${x + i * gap}" cy="${y + (i % 3) * 2}" rx="${r}" ry="${r * 0.86}" fill="${i % 2 ? '#4a3122' : '#53382a'}"/><ellipse cx="${x + i * gap - 1}" cy="${y + (i % 3) * 2}" rx="${r * 0.55}" ry="${r * 0.46}" fill="none" stroke="#7a5337" stroke-width="2.4"/>`).join('');
  /* The raft, side on: logs under a deck, a patched sail, and whoever is on it. */
  function raft(crew, sail) {
    const who = crew ? faces(crew, 7) : [], n = who.length, spots = who.map((_, i) => -236 + (n === 1 ? 170 : i * 452 / (n - 1)));
    const people = who.map((face, i) => {
      let x = spots[i]; if (Math.abs(x - 40) < 34) x += x < 40 ? -26 : 34;       // nobody stands inside the mast
      return person(x, -20, i % 2 && n > 3 ? 92 : 108, { face, rim: '#ffb27a', fill: '#0d0b10', flip: i === 0, arm: i === 0 ? 'hold' : i === n - 1 ? 'point' : 'down', pose: i % 2 && n > 3 ? 'sit' : 'stand' });
    }).join('');
    const canvas = sail ? `<path d="M-78 -352 Q40 -372 158 -352 Q196 -262 166 -152 Q40 -128 -72 -150 Q-44 -258 -78 -352Z" fill="#8d6d52"/>
      <path d="M-78 -352 Q-44 -258 -72 -150 L-6 -139 Q14 -250 -18 -361Z" fill="#a98462"/>
      <path d="M62 -300 l58 6 l-6 54 l-60 -4Z" fill="#6f5240"/><path d="M62 -300 l58 6 l-6 54 l-60 -4Z" fill="none" stroke="#c9a27a" stroke-width="2.5" stroke-dasharray="7 6"/>
      <path d="M-40 -232 l44 -6 l6 46 l-46 6Z" fill="#8d4a3a"/>
      <path d="M-78 -352 Q40 -372 158 -352" stroke="#241811" stroke-width="9" fill="none" stroke-linecap="round"/>` : '<path d="M-66 -350 Q40 -338 148 -350 Q150 -326 40 -320 Q-68 -326 -66 -350Z" fill="#6f5643"/>';
    return `<path d="M36 -18 L38 -430 h8 L50 -18Z" fill="#241811"/>${canvas}
      ${crew && crew.flag ? `<g transform="translate(46 -428)"><path class="flag" d="M0 0 Q30 -8 62 4 L60 44 Q30 34 0 42Z" fill="#d9cba6"/><text x="30" y="33" font-size="30" text-anchor="middle">${crew.flag}</text></g>` : ''}
      ${people}
      <path d="M-252 -52 L-330 8 L-372 44" stroke="#3a2619" stroke-width="8" stroke-linecap="round" fill="none"/>
      ${logs(-276, 13, 46, 24, 4)}
      <rect x="-304" y="-30" width="608" height="17" rx="6" fill="#3b271a"/><path d="M-298 -28 H296" stroke="#6b4a32" stroke-width="3" opacity=".7"/>
      <path d="${[-230, -92, 46, 184].map((x) => `M${x - 9} -32 l4 34 M${x + 5} -32 l-3 34`).join('')}" stroke="#b79a63" stroke-width="5" fill="none"/>
      <g transform="translate(66 -196)"><path d="M0 -26 V-6" stroke="#1a120c" stroke-width="3"/>${glow(0, 8, 150, '#ffbf6a', 0.55, { cls: 'flick' })}<rect x="-8" y="-6" width="16" height="24" rx="3" fill="#ffd894"/></g>`;
  }
  /* The ship. Side on she is a row of lights that has not noticed; bow on, she has. */
  const shipSide = `<path d="M-96 0 L-84 -16 H-30 V-34 H10 V-22 H72 L98 -14 L88 6 H-88Z" fill="#07070c"/>${[-70, -48, -18, 0, 26, 50].map((x) => `<circle cx="${x}" cy="-10" r="2.6" fill="#ffd894"/>`).join('')}<path d="M-10 -34 V-62" stroke="#07070c" stroke-width="4"/><circle cx="-10" cy="-64" r="3" fill="#fff"/>`;
  const shipBow = `<path d="M-24 6 L-30 -30 L-14 -44 H14 L30 -30 L24 6 Q0 14 -24 6Z" fill="#07070c"/><path d="M0 -44 V-84" stroke="#07070c" stroke-width="4"/><circle cy="-86" r="4" fill="#fff"/><circle cx="-24" cy="-26" r="4.5" fill="#ff4a3a"/><circle cx="24" cy="-26" r="4.5" fill="#4ae08a"/>`;

  /* What was in the treeline. Too tall, too thin, hung with whatever it has
     walked through, and perfectly still. */
  const weed = [[-26, -150, 34], [-27, -128, 46], [-28, -104, 30], [28, -148, 40], [29, -122, 34], [30, -98, 42], [-12, -128, 40], [-5, -122, 56], [4, -122, 38], [11, -126, 50], [-17, -196, 30], [19, -192, 36], [-3, -224, 26], [14, -226, 22]]
    .map(([x, y, l], i) => `M${x} ${y} q${i % 2 ? 3 : -3} ${l / 2} ${i % 3 - 1} ${l}`).join('');
  const tall = `<g fill="#030406">
      <path d="M-9 -122 L-15 -60 L-11 0 L-30 6 L-29 9 L-3 8 L-5 -60 L0 -112 L6 -60 L3 8 L33 9 L34 6 L11 0 L13 -60 L10 -122Z"/>
      <path d="M-19 -208 Q-8 -221 4 -219 Q16 -218 21 -205 L11 -160 L12 -114 L-11 -114 L-10 -160Z"/>
      <path d="M0 -216 L5 -226 L15 -222 L11 -212Z"/><path d="M4 -243 Q6 -256 15 -254 Q24 -251 22 -238 Q20 -222 13 -216 Q6 -224 4 -243Z"/></g>
    <g fill="none" stroke="#030406" stroke-linecap="round" stroke-linejoin="round"><path d="M-16 -205 Q-28 -172 -26 -138 Q-25 -100 -30 -70" stroke-width="6.5"/><path d="M18 -203 Q30 -168 28 -136 Q27 -98 32 -66" stroke-width="6.5"/>
      <path d="M-30 -72 L-36 -38 M-30 -72 L-31 -33 M-29 -72 L-25 -38 M32 -68 L38 -34 M32 -68 L33 -29 M31 -68 L27 -34" stroke-width="2.8"/><path d="${weed}" stroke-width="2.2"/></g>`;

  const trees = [[-560, 300, -30], [-500, 380, 24], [-430, 290, -18], [-352, 410, 30], [-268, 330, -26], [-186, 366, 16], [120, 352, -20], [196, 420, 34], [282, 318, -16], [356, 384, 26], [440, 300, -28], [520, 396, 20], [610, 320, -14], [700, 380, 28]];

  registerEnding({
    id: 'eldermoor', theme: 7700, bed: { surf: 0.26, wind: 0.08 },
    shots: [
      {
        ms: 7900, key: 0.78, fx: 'mist',
        say: [[300, 'Three short. Three long. Three short.'], [4450, 'Out on the black water, the ship’s lights swing toward you.']],
        cues: SOS.map((f, i) => [f.at, i ? 'flare' : 'open', 'flare']).concat([[5300, 'play', 'shiphorn', { at: 0.5, far: 0.55 }]]),
        art: (crew) => {
          const who = faces(crew, 7);
          return shade(0, 0, 1600, 480, NIGHT) + stars(70, 5, 0, 0, 1600, 300)
            + `<g data-a="amb" opacity="0">${glow(800, 250, 900, '#ff4526', 0.34, { ry: 330 })}</g>`
            + SOS.map((f, i) => `<path data-a="st${i}" d="M${FROM[0]} ${FROM[1]} Q${(FROM[0] + f.x) / 2 + 20} ${f.y + 120} ${f.x} ${f.y}" fill="none" stroke="#ffc9a0" stroke-width="${f.long ? 4 : 2.6}" stroke-linecap="round" pathLength="1000" stroke-dasharray="170 1400" stroke-dashoffset="171"/><g data-a="fd">${star(f, i, 'fl' + i)}</g>`).join('')
            + sea(470)
            + `<g transform="translate(1210 472)"><g data-a="side">${shipSide}</g><g data-a="bow" opacity="0">${glow(0, -40, 130, '#fff1d0', 0.55)}${shipBow}</g><path data-a="beam" opacity="0" d="M0 -60 L-640 120 L-470 240Z" fill="#fff1d0"/></g>`
            + swell(486, 5, 260, 900, '#1b2a3f', { a: 'w1', op: 0.7 }) + SOS.map((f, i) => `<g data-a="rf${i}" opacity="0">${glow(f.x, 566, f.long ? 34 : 20, RED, 0.6, { ry: f.long ? 120 : 80 })}</g>`).join('')
            + swell(560, 9, 340, 900, '#0f1c2d', { a: 'w2', op: 0.72 }) + swell(650, 12, 420, 900, '#0a1421', { a: 'w3', op: 0.8 })
            + `<path d="M0 60 Q150 96 206 176 Q214 320 184 420 Q168 560 60 700 L0 740Z M1600 0 L1430 70 Q1352 140 1364 330 Q1376 520 1530 700 L1600 720Z" fill="#04050a"/>`
            + `<path d="M0 690 Q420 640 860 676 T1600 684 V900 H0Z" fill="#1c130f"/>` + band('M0 690 Q420 640 860 676 T1600 684 V900 H0Z', '#8a3520', 0.9, { a: 'lit' })
            + `<g transform="translate(1070 742) rotate(-3) scale(.74)">${raft(null, false)}</g>`
            + who.map((face, i) => person(600 - (who.length - 1) * 41 + i * 82, 744 + (i % 2) * 14, 132 + (i % 3) * 8, { face, rim: '#ff7a56', fill: '#070608', arm: i === Math.floor(who.length / 2) ? 'wave' : 'down', flip: i % 2 === 1 })).join('');
        },
        moves: [
          ...SOS.flatMap((f, i) => [
            ['st' + i, { dash: [171, -1001] }, f.at, 560, { ease: 'ease-out' }],
            ['fl' + i, { s: [0, 1.35, 1], o: [0, 1, 1] }, f.at + 330, 520, { ease: 'ease-out' }],
            ['rf' + i, { o: [0, 1, 0.75] }, f.at + 360, 700],
          ]),
          ['fd', { y: [0, 20] }, 800, 9000],
          ['amb', { o: [0, 1] }, 500, 4200], ['lit', { o: [0, 0.62] }, 500, 4200],
          ['side', { sx: [1, 0.3], o: [1, 1, 0] }, 4600, 1500, { ease: 'ease-in-out' }],
          ['bow', { sx: [0.3, 1], s: 1, o: [0, 0.4, 1] }, 5500, 900, { ease: 'ease-out' }],
          ['beam', { r: [64, -8], o: [0, 0.16, 0.13] }, 5700, 1500, { ease: 'ease-in-out' }],
          ['w1', { x: [0, -260] }, 0, 21000, { loop: 1 }], ['w2', { x: [0, -340] }, 0, 15000, { loop: 1 }], ['w3', { x: [0, -420] }, 0, 11000, { loop: 1 }],
        ],
      },
      {
        ms: 7400, key: 0.4, fx: 'mist',
        say: [[500, 'The winch lets go, and the tide takes the raft.'], [4100, 'The island falls away behind you.']],
        cues: [[80, 'open', 'winch'], [1500, 'play', 'splash', { at: -0.2, far: 0.1 }], [2700, 'play', 'wave', { at: -0.3, far: 0.2 }], [4300, 'play', 'rope', { at: 0.1, far: 0.1 }]],
        art: (crew) => shade(0, 0, 1600, 470, NIGHT) + stars(80, 9, 0, 0, 1600, 290)
          + `<g transform="translate(330 150) scale(.62)"><g data-a="sos">${glow(560, 210, 860, '#ff4526', 0.3, { ry: 320 })}${SOS.map((f, i) => star(f, i)).join('')}</g></g>`
          + `<g transform="translate(470 470)"><g data-a="isle"><g transform="translate(-60 0)">
              <path d="M-560 14 Q-470 -70 -380 -92 Q-300 -170 -190 -178 Q-90 -262 20 -236 Q120 -222 170 -150 Q290 -118 360 -60 Q470 -30 540 14Z" fill="#06070d"/>
              ${[[-420, 88, -10], [-344, 104, 12], [-250, 92, -8], [-120, 84, 10], [214, 90, 14], [286, 100, -10], [390, 84, 12], [-486, 74, -8], [452, 70, 10]].map(([x, h, l], i) => palm(x, [-70, -96, -150, -196, -130, -96, -46, -30, -18][i], h, l, '#06070d')).join('')}
              <path d="M10 -232 L22 -392 L34 -232 M14 -286 H30 M12 -258 H32 M17 -330 H27" stroke="#06070d" stroke-width="5" fill="none"/><circle class="slowblink" cx="22" cy="-396" r="5" fill="${RED}"/>
              <path d="M-26 -226 l24 -18 l24 18 v22 h-48Z" fill="#06070d"/><rect x="-10" y="-220" width="10" height="9" fill="#7fe0a0" class="flick"/>
              <path d="M-540 14 Q0 -8 520 14 L540 22 H-560Z" fill="#5a2417"/>${glow(120, 6, 260, '#ff5a30', 0.6, { ry: 44 })}</g></g></g>`
          + sea(470) + swell(484, 5, 280, 900, '#1a2940', { a: 'w1', op: 0.75 })
          + `<g transform="translate(1428 486) scale(1.05)"><g data-a="ship">${glow(0, -40, 170, '#fff1d0', 0.6)}${shipBow}<path d="M0 -62 L-900 170 L-700 300Z" fill="#fff1d0" opacity=".1"/></g></g>`
          + swell(540, 9, 360, 900, '#122237', { a: 'w2', op: 0.78 }) + swell(620, 13, 460, 900, '#0c192a', { a: 'w3', op: 0.85 })
          + `<g transform="translate(930 712)"><g data-a="go"><g data-a="bob">${raft(crew, true)}</g><path data-a="wake" d="M-330 26 Q-420 18 -520 30 M-350 40 Q-470 36 -620 52 M-300 34 Q-60 46 260 32" stroke="#9fb6c4" stroke-width="4" stroke-linecap="round" fill="none" opacity=".4"/></g></g>`
          + swell(722, 12, 540, 900, '#081321', { a: 'w4', op: 0.95 }) + glow(960, 776, 250, '#ffb45c', 0.22, { ry: 40 }),
        moves: [
          ['isle', { x: [0, -150], s: [1.12, 0.74] }, 0, 7600, { ease: 'ease-in-out' }],
          ['sos', { x: [40, -150], y: [0, 40], s: [1.1, 0.9], o: [1, 0.72] }, 0, 7600],
          ['ship', { s: [0.8, 1.2] }, 0, 7600],
          ['go', { x: [-240, 60] }, 0, 7600, { ease: 'cubic-bezier(.3,.1,.4,1)' }],
          ['bob', { y: [4, -13], r: [-2.2, 2.2] }, 0, 1900, { loop: 1, alt: 1, ease: 'ease-in-out' }],
          ['wake', { o: [0, 0.5] }, 500, 1200],
          ['w1', { x: [0, -280] }, 0, 17000, { loop: 1 }], ['w2', { x: [0, -360] }, 0, 11000, { loop: 1 }], ['w3', { x: [0, -460] }, 0, 8000, { loop: 1 }], ['w4', { x: [0, -540] }, 0, 5600, { loop: 1 }],
        ],
      },
      {
        ms: 9400, key: 0.6, fx: 'mist',
        say: [[900, 'At the very edge of the flare-light, something tall stands watching you go.'], [5600, 'It does not follow. It has never needed to.']],
        cues: [[600, 'play', 'wave', { at: -0.4, far: 0.4 }], [2600, 'it', 0.55, { at: -0.3 }], [6900, 'play', 'wave', { at: 0.2, far: 0.3 }]],
        art: () => shade(0, 0, 1600, 640, [[0, '#04050c'], [0.6, '#0f0a1b'], [1, '#2a1018']]) + stars(60, 21, 0, 0, 1600, 240)
          + `<g transform="translate(520 590)"><g data-a="land">
              <g data-a="red">${glow(0, -90, 760, '#c8361c', 0.62, { ry: 330 })}</g>
              ${trees.filter((_, i) => i % 2).map(([x, h, l]) => palm(x, -34, h * 1.02, l, '#0d070b')).join('')}
              <path d="M-900 -20 Q-820 -120 -700 -104 Q-610 -164 -500 -120 Q-420 -150 -330 -104 Q-230 -128 -150 -84 Q-60 -72 0 -80 Q90 -112 180 -88 Q290 -148 380 -108 Q500 -160 610 -112 Q720 -150 830 -96 Q960 -120 1100 -30 V0 H-900Z" fill="#08050a"/>
              <g data-a="red">${glow(-10, -64, 400, '#ff5a30', 0.5, { ry: 120 })}</g>
              ${trees.filter((_, i) => i % 2 === 0).map(([x, h, l]) => palm(x, -20, h, l, '#040306')).join('')}
              <path d="M-1000 -26 Q-400 -52 0 -44 T1200 -24 V60 H-1000Z" fill="#170b0a"/>
              ${band('M-640 -36 Q-300 -50 0 -44 T640 -34 V40 H-640Z', '#8a3019', 1, { a: 'red' })}
              ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${-250 + i * 38} ${-34 + i * 5.4} q14 -3 26 3 l${-4 + i} 4 q-16 0 -24 -3Z" fill="#250d0a"/>`).join('')}
              <g transform="translate(-20 6)"><g transform="scale(1 -.5)" opacity=".5">${tall}</g>${tall}<g data-a="eyes" opacity="0"><circle cx="10" cy="-239" r="1.8" fill="#ffe9d0"/><circle cx="18" cy="-237" r="1.8" fill="#ffe9d0"/></g></g>
            </g></g>`
          + shade(0, 604, 1600, 300, [[0, '#2a1218', 0.55], [0.14, '#0d1420', 1], [1, '#03070c', 1]])
          + `<g data-a="red">${glow(500, 660, 200, '#ff4a2a', 0.42, { ry: 60 })}</g>`
          + swell(622, 6, 300, 900, '#160f1a', { a: 'w1', op: 0.7 }) + swell(676, 10, 400, 900, '#0b121d', { a: 'w2', op: 0.85 }) + swell(752, 15, 540, 900, '#070d16', { a: 'w3', op: 0.95 })
          + `<g transform="translate(860 872)"><g data-a="bob">${Array.from({ length: 9 }, (_, i) => { const x = -330 + i * 84, b = -376 + i * 95, y = -44 + (i % 3) * 7; return `<path d="M${b} 60 L${x} ${y + 14} Q${x + 2} ${y} ${x + 38} ${y} Q${x + 74} ${y} ${x + 76} ${y + 14} L${b + 88} 60Z" fill="${i % 2 ? '#22160f' : '#1b110c'}"/><path d="M${b + 6} 56 L${x + 5} ${y + 16} Q${x + 8} ${y + 4} ${x + 30} ${y + 3}" fill="none" stroke="#7a3a22" stroke-width="3" opacity=".55"/>`; }).join('')}
              <path d="M-372 4 Q40 -16 470 6" stroke="#7d6640" stroke-width="9" fill="none"/><path d="M-372 4 Q40 -16 470 6" stroke="#2a2014" stroke-width="9" stroke-dasharray="3 9" fill="none"/>
              <path d="M-300 6 Q-380 -20 -470 -92 L-486 -104" stroke="#1a100b" stroke-width="13" fill="none" stroke-linecap="round"/></g></g>`,
        moves: [
          ['land', { s: [1.62, 0.98], y: [18, -4] }, 0, 9800, { ease: 'cubic-bezier(.2,.5,.3,1)' }],
          ['red', { o: [1, 0.86, 1, 0.8, 0.92, 0.66, 0.6] }, 0, 9800],
          ['bob', { y: [6, -10], r: [-1, 1] }, 0, 2300, { loop: 1, alt: 1, ease: 'ease-in-out' }],
          ['w1', { x: [0, -300] }, 0, 19000, { loop: 1 }], ['w2', { x: [0, -400] }, 0, 12000, { loop: 1 }], ['w3', { x: [0, -540] }, 0, 7600, { loop: 1 }],
        ],
        late: [11000, [['eyes', { o: [0, 0.95] }, 0, 900], ['red', { o: [0.6, 0.42] }, 0, 6000]]],
      },
    ],
  });
})();
