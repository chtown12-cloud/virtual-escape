/* ============================================================
   EREBUS STATION — how it ends

   All night it has been one storey tall and at the window. From the air you
   can see the rest of it. The plane climbs, the fires shrink to a letter T,
   and the cracks in the ice go on and on until they are an eye with that T
   for its pupil.
   ============================================================ */
(function () {
  const { seeded, shade, glow, beam, stars, rain, fall, person, faces } = ENDING.kit;

  const C = { ice: '#b9cfe0', snow: '#dfeaf3', shade: '#7f9ab4', dark: '#070d16', steel: '#31506c', fire: '#ff9a3c', red: '#c8412c' };
  const NIGHT = [[0, '#030812'], [0.6, '#0c2036'], [1, '#1d3f5c']];
  const flame = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${glow(0, -26, 120, C.fire, 0.6, { ry: 84 })}<path d="M-19 0 V-36 H19 V0Z" fill="#2a1a12"/><path d="M-19 -26 H19 M-19 -12 H19" stroke="#4a2f20" stroke-width="4"/><g class="flamewob" style="transform-origin:0 0"><path d="M-17 -34 Q-24 -62 -7 -76 Q-6 -62 2 -92 Q19 -70 12 -56 Q24 -58 17 -34Z" fill="#ff8a2e"/><path d="M-8 -34 Q-10 -52 1 -66 Q11 -50 8 -34Z" fill="#ffe08a"/></g></g>`;
  const aurora = `<g data-a="aurora" opacity=".6"><path d="M-100 210 Q260 60 640 170 T1700 90 L1700 190 Q1240 150 820 260 T-100 330Z" fill="#2f8f72" opacity=".32"/><path d="M-100 300 Q400 190 800 280 T1700 220 L1700 260 Q1200 250 800 330 T-100 380Z" fill="#4a62b0" opacity=".25"/></g>`;

  /* The plane: two engines, skis, and a row of windows with somebody in each. */
  function plane(crew, props) {
    const who = crew ? faces(crew, 7) : [], n = who.length, gap = Math.min(66, 372 / Math.max(1, n));
    return `<path d="M-330 -26 L-436 -160 H-372 L-262 -38Z" fill="${C.red}"/><path d="M-372 -58 H-456 L-440 -78 H-336Z" fill="#8f2c1e"/>
      <path d="M-420 -46 Q-300 -86 -140 -92 L170 -96 Q262 -94 312 -44 Q328 -20 300 -4 Q240 26 120 28 H-120 Q-300 14 -420 -46Z" fill="#d9e4ec"/><path d="M-420 -46 Q-300 14 -120 28 H120 Q240 26 300 -4 Q318 -14 314 -34 Q200 -2 40 -2 H-120 Q-300 -14 -420 -46Z" fill="#93a9bb"/>
      <path d="M-420 -46 Q-300 -64 -140 -66 L304 -52" stroke="${C.red}" stroke-width="13" fill="none"/>
      <path d="M196 -88 Q250 -86 288 -52 L214 -54Z" fill="#12202e"/><path d="M206 -82 Q236 -80 256 -66" stroke="#9fd0ee" stroke-width="4" fill="none" opacity=".6"/>
      ${who.map((f, i) => { const x = 146 - i * gap; return `<circle cx="${x}" cy="-34" r="23" fill="#ffdf9c" stroke="#4d6478" stroke-width="5"/>` + (f ? `<text x="${x}" y="-22" font-size="33" text-anchor="middle">${f}</text>` : `<circle cx="${x}" cy="-37" r="9" fill="#1a1410"/><path d="M${x - 15} -17 q15 -20 30 0Z" fill="#1a1410"/>`); }).join('')}
      <path d="M20 -110 L-4 -44" stroke="#5a7186" stroke-width="7"/>
      <g transform="translate(112 -98)"><path d="M-74 -12 H34 Q46 -12 46 0 Q46 14 30 15 H-40Z" fill="#5a7186"/><circle cx="48" r="8" fill="#22303c"/><ellipse data-a="prop" cx="53" rx="7" ry="58" fill="#cfe0ea" opacity=".5"/></g>
      <path d="M-104 -112 Q30 -144 176 -120 Q184 -112 172 -108 Q40 -100 -104 -108Z" fill="#a9bccb"/><path d="M-104 -112 Q30 -144 176 -120" stroke="#e6eff5" stroke-width="4" fill="none"/>
      ${props === 'up' ? '' : `<path d="M150 24 L172 66 M56 28 L48 66 M-236 6 L-240 58" stroke="#3a4d5e" stroke-width="9"/><path d="M8 66 H196 Q222 66 226 50 L236 54 Q230 80 196 80 H8Z M-284 58 H-206 Q-194 58 -190 48 L-182 52 Q-186 70 -206 70 H-284Z" fill="#22303c"/>`}
      <circle class="blink" cx="-404" cy="-164" r="7" fill="#ff5a4a"/>`;
  }
  const lamp = `<g>${beam([306, -26], [900, 104], 190, '#fff3d0', 0.42)}${glow(312, -24, 90, '#fff3d0', 0.9)}</g>`;

  /* The ice from straight above. Nothing here is drawn as an eye: they are
     pressure ridges and crevasses, and there happen to be a lot of them. */
  const EYE = (() => {
    const r = seeded(97), jag = (x0, y0, x1, y1, n, w, bow = 0) => { let d = `M${x0.toFixed(0)} ${y0.toFixed(0)}`; for (let i = 1; i <= n; i++) { const k = i / n, b = Math.sin(k * Math.PI) * bow; d += ` L${(x0 + (x1 - x0) * k + (r() - 0.5) * w).toFixed(0)} ${(y0 + (y1 - y0) * k + b + (r() - 0.5) * w).toFixed(0)}`; } return d; };
    let b = '';
    // the iris: cracks running out from a place that has been thawed and frozen again
    for (let i = 0; i < 58; i++) { const a = i / 58 * Math.PI * 2 + r() * 0.06, r0 = 128 + r() * 50, r1 = 296 + r() * 74; b += `<path d="${jag(Math.cos(a) * r0, Math.sin(a) * r0, Math.cos(a) * r1, Math.sin(a) * r1, 4, 15)}" stroke="${i % 4 ? '#23435f' : '#0f2740'}" stroke-width="${(2.4 + r() * 4.2).toFixed(1)}" opacity="${(0.42 + r() * 0.4).toFixed(2)}"/>`; }
    const ring = (rad, w, n, col, op) => { let d = ''; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, q = rad + (i === n ? 0 : (r() - 0.5) * w); d += `${i ? 'L' : 'M'}${(Math.cos(a) * q).toFixed(0)} ${(Math.sin(a) * q).toFixed(0)} `; } return `<path d="${d}Z" stroke="${col}" stroke-width="${op}" />`; };
    b += ring(372, 20, 46, '#0c2036', 15) + ring(120, 14, 26, '#0c2036', 9) + ring(210, 24, 34, '#23435f', 4);
    // the lids: long ridges, over and under, that meet at either end
    const lid = (s, k, w, col) => `<path d="${jag(-1010 - k * 40, 26, 1010 + k * 40, 26, 26, 22, s * (560 + k * 96))}" stroke="${col}" stroke-width="${w}"/>`;
    b += lid(-1, 0, 23, '#0b1c30') + lid(1, 0, 17, '#0b1c30') + lid(-1, 1.1, 9, '#1b3a55') + lid(1, 1.1, 7, '#1b3a55') + lid(-1, 2.3, 6, '#2b4d69') + lid(1, 2.2, 5, '#2b4d69');
    for (let i = 0; i < 26; i++) { const k = (i + 0.5) / 26, x = -940 + k * 1880, y = 26 - Math.sin(k * Math.PI) * 560; b += `<path d="${jag(x, y - 8, x + (k - 0.5) * 210, y - 96 - Math.sin(k * Math.PI) * 74, 3, 13)}" stroke="#12304a" stroke-width="${(4 + r() * 4).toFixed(1)}" opacity=".85"/>`; }
    return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${b}</g>`;
  })();
  const drum = (x, y, i) => `<g transform="translate(${x} ${y})">${glow(0, 0, 40, C.fire, 0.75)}<circle r="6" fill="#ffe9b0"/><circle class="flick" style="animation-delay:${(i * 0.37 % 3).toFixed(2)}s" r="13" fill="${C.fire}" opacity=".5"/></g>`;
  // crossbar into the wind, stem away from it, as the pilot's card has it
  const TEE = [[-54, -81], [0, -81], [54, -81], [0, -27], [0, 27], [0, 81]].map(([x, y], i) => drum(x, y, i)).join('');
  // straight down on the top of somebody's head, except that the head is tipped back and it is a face
  const SHADOW = `<g transform="rotate(-34) scale(.74)" fill="#04070c" opacity=".5"><path d="M-9 4 L-7 58 Q-15 92 -19 120 Q-14 131 -4 131 Q-9 147 0 160 Q9 147 4 131 Q14 131 19 120 Q15 92 7 58 L9 4 L2 4 L0 52 L-2 4Z"/><path d="M-18 119 Q-31 84 -27 34 M18 119 Q31 84 27 34" fill="none" stroke="#04070c" stroke-width="4.6" stroke-linecap="round"/><path d="M-27 36 l-5 -19 M-27 36 l1 -21 M27 36 l5 -19 M27 36 l-1 -21" stroke="#04070c" stroke-width="1.8" stroke-linecap="round"/></g>`;
  const UP = `<path d="M-19 4 Q-23 -9 -11 -13 Q0 -16 11 -13 Q23 -9 19 4 Q12 11 0 10 Q-12 11 -19 4Z" fill="#05080d" stroke="#ff9a3c" stroke-width="1.2" stroke-opacity=".7"/><path d="M-17 2 Q-24 10 -22 20 M17 2 Q24 10 22 20" stroke="#05080d" stroke-width="4.4" stroke-linecap="round" fill="none"/>
      <ellipse cy="-4" rx="6.4" ry="8.4" fill="#d5dfe6"/><ellipse cx="-2.6" cy="-6" rx="1.7" ry="1.3" fill="#1a2632"/><ellipse cx="2.6" cy="-6" rx="1.7" ry="1.3" fill="#1a2632"/><path d="M-1.6 1 h3.2" stroke="#5a6b78" stroke-width=".9"/>`;
  const MELT = (() => { const r = seeded(12); return Array.from({ length: 26 }, (_, i) => { const a = i / 26 * Math.PI * 2, q = 121 + (r() - 0.5) * 13; return `${i ? 'L' : 'M'}${(Math.cos(a) * q).toFixed(0)} ${(Math.sin(a) * q).toFixed(0)}`; }).join(' ') + 'Z'; })();
  const SPILL = 'M-1010 26 Q-520 -520 0 -534 Q520 -520 1010 26 Q520 578 0 586 Q-520 578 -1010 26Z';

  /* Down out of the grey, on to its skis at DOWN of the way through, and along
     the snow until it has nearly stopped. Written out as places on the way,
     because the spray and the jolt have to come when the skis touch. */
  const DOWN = 4500 / 7300;
  const landing = (() => {
    const way = Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [Math.min(1, t / DOWN), Math.max(0, (t - DOWN) / (1 - DOWN))]; });
    return {
      x: way.map(([a, b]) => -720 + 550 * a + 230 * (1 - (1 - b) ** 1.6)),
      y: way.map(([a]) => -390 * (1 - a) ** 1.25),
      s: way.map(([a]) => 0.24 + 0.76 * a ** 1.2),
      r: way.map(([a, b]) => 8 - 11 * a * a + 3 * b),
    };
  })();

  registerEnding({
    id: 'erebus', theme: 7100, bed: { wind: 0.2, drone: 0.06 },
    shots: [
      {
        ms: 7300, key: 0.62, fx: 'none',
        say: [[250, 'The T burns on the snow with its crossbar into the wind.'], [3550, 'The plane drops out of the grey along its stem like a promise kept.']],
        cues: [[0, 'open', 'fire'], [900, 'play', 'plane', { at: 0.6, far: 0.5 }], [4600, 'play', 'snowhiss', { at: 0, far: 0 }], [4800, 'play', 'brakes', { at: -0.1, far: 0.3 }]], vfx: [[4550, 'shake']],
        art: (crew) => shade(0, 0, 1600, 620, NIGHT) + stars(70, 14, 0, 0, 1600, 260) + aurora
          + `<path d="M0 560 Q200 500 380 540 Q620 470 860 536 Q1120 480 1320 530 Q1480 500 1600 528 V640 H0Z" fill="#16324a"/>` + `${shade(0, 260, 1600, 360, [[0, '#8fb0c8', 0], [0.7, '#8fb0c8', 0.28], [1, '#8fb0c8', 0.1]])}`
          + shade(0, 590, 1600, 310, [[0, '#8fabc2'], [0.35, '#6a88a4'], [1, '#2a4560']])
          + `<g transform="translate(150 610)"><path d="M-110 0 V-84 H96 V0Z" fill="#22384c"/><path d="M-128 -82 L-6 -140 L114 -82Z" fill="#dfeaf3"/><rect x="-74" y="-60" width="42" height="32" fill="#ffd894"/><rect x="26" y="-62" width="34" height="62" fill="#16283a"/>${glow(-53, -44, 80, '#ffd894', 0.5)}</g><path d="M470 596 L486 300 L502 596 M476 500 h20 M479 440 h14 M481 380 h10" stroke="#22384c" stroke-width="6" fill="none"/><circle class="slowblink" cx="486" cy="296" r="7" fill="#ff5a4a"/>`
          + `<g data-a="glare">${glow(860, 700, 760, C.fire, 0.42, { ry: 110 })}</g>`
          + [[622, 634, 0.58], [604, 662, 0.7], [582, 698, 0.84], [812, 660, 0.7], [1020, 658, 0.7], [1228, 656, 0.7]].map(([x, y, s]) => flame(x, y, s)).join('')
          + `<g transform="translate(980 642) scale(-1 1)"><g data-a="plane"><g data-a="buck">${lamp}${plane(null)}</g><g data-a="spray" opacity="0">${glow(-90, 84, 330, '#f2f8fc', 0.95, { ry: 60 })}${glow(-330, 70, 240, '#f2f8fc', 0.8, { ry: 78 })}</g></g></g>`
          + `<path d="M0 768 Q420 738 900 760 T1600 752 V900 H0Z" fill="#1d3850"/>`
          + faces(crew, 7).map((face, i, all) => person(196 + i * Math.min(88, 420 / all.length), 776 + (i % 2) * 12, 134 + (i % 3) * 8, { face, rim: '#ffb066', fill: '#0b131c', arm: i % 2 ? 'wave' : 'down' })).join('')
          + rain(120, 23, '#eaf3fa', 190, 44, { op: 0.4, w: 2.4 }),
        moves: [
          ['plane', landing, 0, 7300],
          ['buck', { y: [0, -9, 5, -5, 2, 0] }, 4500, 1100], ['spray', { o: [0, 1, 0.9, 0.35], sx: [0.3, 1, 1.3, 1.5], sy: [0.4, 1, 1, 0.7] }, 4500, 2700],
          ['prop', { sy: [1, 0.86], sx: 1, o: [0.6, 0.34] }, 0, 70, { loop: 1, alt: 1 }], fall(1300), ['aurora', { x: [-40, 60], o: [0.4, 0.75] }, 0, 7300], ['glare', { o: [0.78, 1, 0.86, 1, 0.8] }, 0, 1700, { loop: 1, alt: 1, ease: 'ease-in-out' }],
        ],
      },
      {
        ms: 5600, key: 0.5, fx: 'none',
        say: [[500, 'You climb away into the dark, with the whole station shrinking behind you.']],
        cues: [[0, 'play', 'plane', { at: 0, far: 0.1 }], [3300, 'play', 'gust', { at: -0.4, far: 0.3 }]],
        art: (crew) => shade(0, 0, 1600, 900, [[0, '#030812'], [0.6, '#0a1c32'], [1, '#17354f']]) + stars(120, 41, 0, 0, 1600, 520) + aurora
          + `<g data-a="land"><path d="M-300 760 Q200 690 700 740 T2000 700 V1500 H-300Z" fill="#41607c"/><path d="M-300 840 Q300 780 900 820 T2000 780 V1500 H-300Z" fill="#54748f"/>
              <g transform="translate(420 820) scale(.52)">${glow(40, 0, 420, C.fire, 0.45, { ry: 90 })}${[[-96, -12], [-110, 6], [-126, 26], [-6, 6], [98, 6], [202, 6]].map(([x, y], i) => `<g transform="translate(${x} ${y}) scale(.34)">${flame(0, 0, 1)}</g>`).join('')}<path d="M-420 0 v-44 h74 v44Z M-430 -42 l46 -24 l46 24Z" fill="#1a2c3e"/><rect x="-402" y="-32" width="20" height="16" fill="#ffd894"/></g></g>`
          + `<g data-a="cloud1">${glow(500, 640, 700, '#9fbdd2', 0.28, { ry: 90 })}${glow(1500, 560, 640, '#9fbdd2', 0.24, { ry: 70 })}</g>`
          + `<g transform="translate(860 430)"><g data-a="plane"><g data-a="buck"><g transform="rotate(-7) scale(1.42)">${plane(crew, 'up')}</g></g></g></g>`
          + `<g data-a="cloud2">${glow(300, 760, 620, '#cfe2ef', 0.32, { ry: 110 })}${glow(1700, 700, 700, '#cfe2ef', 0.3, { ry: 120 })}</g>`
          + rain(110, 63, '#eaf3fa', 420, 40, { op: 0.42, w: 2.4 }),
        moves: [
          ['plane', { x: [-260, 40], y: [120, -30], s: [0.86, 1] }, 0, 5900, { ease: 'ease-out' }], ['buck', { y: [5, -7], r: [-0.8, 0.8] }, 0, 1500, { loop: 1, alt: 1, ease: 'ease-in-out' }],
          ['land', { y: [-150, 190], x: [60, -200], s: [1.1, 0.9] }, 0, 5900], ['cloud1', { x: [500, -900] }, 0, 6400], ['cloud2', { x: [900, -1500] }, 0, 6400],
          ['prop', { sy: [1, 0.86], sx: 1, o: [0.6, 0.34] }, 0, 70, { loop: 1, alt: 1 }], fall(900), ['aurora', { x: [60, -30], y: 30, o: [0.7, 0.4] }, 0, 6400],
        ],
      },
      {
        ms: 12100, key: 0.92, fx: 'none',
        say: [[500, 'Between the burning drums, dead centre in your T, something stands looking up.'], [4700, 'It waited three hundred thousand years. It can wait out a little heat.'], [8500, 'You watch the ice the whole way home, and the ice watches back.']],
        cues: [[300, 'play', 'drip', { at: 0, far: 1 }], [1500, 'it', 0.4, { at: 0 }], [7600, 'play', 'icegroan', { at: -0.1, far: 0.6 }]],
        art: (crew) => `<rect width="1600" height="900" fill="#0a121b"/><svg x="40" y="40" width="880" height="820" viewBox="-440 -410 880 820">
              ${shade(-440, -410, 880, 820, [[0, '#7e9ab3'], [1, '#5d7b96']])}
              <g data-a="down">${glow(0, 20, 1000, '#c3d8e6', 0.75, { ry: 620 })}<path d="${SPILL}" fill="#e3eef5" opacity=".34"/><g data-a="cracks" opacity="0"><circle r="372" fill="#2f6388" opacity=".34"/><circle r="230" fill="#1d4a6c" opacity=".3"/>${EYE}</g>
                <g data-a="lid" opacity="0"><path d="${SPILL}" fill="#5f7d98"/><path d="M-1010 26 Q-520 330 0 344 Q520 330 1010 26" fill="none" stroke="#12304a" stroke-width="22" stroke-linecap="round"/></g>
                <g data-a="pupil">${SHADOW}<g data-a="dark" opacity="0"><path d="${MELT}" fill="#081522"/></g><g data-a="burn">${glow(0, 0, 190, '#ff8a3a', 0.5)}</g><g>${TEE}</g>${UP}</g>
                ${[[430, -96], [452, -84], [470, -104], [494, -90], [448, -62], [512, -112], [482, -70]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="${9 + (i % 3) * 4}" height="8" fill="#ffd894"/>`).join('')}${glow(470, -86, 90, '#ffd894', 0.5)}
              </g>
              <g data-a="haze">${glow(-200, 120, 420, '#dfeaf3', 0.3, { ry: 90 })}${glow(320, -200, 380, '#dfeaf3', 0.26, { ry: 70 })}</g></svg>`
          // the cabin wall, with the hole in it
          + `<path d="M0 0 H1600 V900 H0Z M480 66 C250 66 76 214 76 450 S250 834 480 834 S884 686 884 450 S710 66 480 66Z" fill="#141f2b" fill-rule="evenodd"/><path d="M480 66 C250 66 76 214 76 450 S250 834 480 834 S884 686 884 450 S710 66 480 66Z" fill="none" stroke="#3a4f62" stroke-width="26"/><path d="M480 84 C262 84 94 224 94 450 S262 816 480 816 S866 676 866 450 S698 84 480 84Z" fill="none" stroke="#0a1119" stroke-width="16"/>
              <path d="M210 220 Q300 120 420 104 M150 360 Q160 300 190 252" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".13"/>
              ${[[60, 60], [60, 840], [960, 60], [960, 840], [60, 450], [960, 450]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#2a3b4b"/>`).join('')}<path d="M1010 0 V900" stroke="#0c141d" stroke-width="10"/>
              <path d="M1640 66 C1310 66 1136 214 1136 450 S1310 834 1640 834Z" fill="#64829c"/>${glow(1500, 300, 300, '#c3d8e6', 0.4, { ry: 90 })}<path d="M1640 66 C1310 66 1136 214 1136 450 S1310 834 1640 834" fill="none" stroke="#3a4f62" stroke-width="26"/>`
          // nobody talks on the flight home
          + faces(crew, 5).map((f, i, all) => { const x = 1010 + (i + 0.5) * 560 / all.length, y = 676 + (i % 2) * 26; return `<g transform="translate(${x.toFixed(0)} ${y})"><path d="M-74 260 Q-70 70 -26 54 H26 Q70 70 74 260Z" fill="#0a121b"/>${f ? `<text y="42" font-size="100" text-anchor="middle">${f}</text>` : '<circle cy="8" r="40" fill="#0a121b"/>'}</g>`; }).join(''),
        moves: [
          ['down', { s: [2.9, 2.6, 1.45, 0.74, 0.46], r: [-5, -3, 2, 5, 7], when: [0, 0.2, 0.47, 0.77, 1] }, 0, 13500, { ease: 'ease-out' }],
          ['cracks', { o: [0, 0, 1, 1], when: [0, 0.2, 0.42, 1] }, 0, 13500], ['dark', { o: [0, 0, 0.9, 1], when: [0, 0.18, 0.5, 1] }, 0, 13500], ['haze', { x: [160, -260] }, 0, 16000, { loop: 1, alt: 1, ease: 'ease-in-out' }], ['burn', { o: [0.7, 1, 0.8, 1, 0.74] }, 0, 1900, { loop: 1, alt: 1, ease: 'ease-in-out' }],
        ],
        late: [10500, [['lid', { sy: [0.02, 1, 1, 0.02], sx: 1, o: [1, 1, 1, 0], when: [0, 0.42, 0.55, 1] }, 0, 760], ['pupil', { o: [1, 0, 0, 1], when: [0, 0.36, 0.6, 1] }, 0, 760]]],
      },
    ],
  });
})();
