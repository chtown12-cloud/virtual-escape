/* ============================================================
   THE PROSPERO — how it ends

   The last pod off the ship. The thing in the vents is only ever seen by a
   camera, which is the way it has been seen all along; this time the lights
   are on behind it. It fills a doorway made for a lifeboat.
   ============================================================ */
(function () {
  const { seeded, shade, glow, stars, faces } = ENDING.kit;

  const C = { wall: '#101923', plate: '#16222e', edge: '#2f4459', dark: '#070b11', steel: '#3d4d5b', amber: '#ffb45e', blue: '#9fdcff', teal: '#7fe8d8', warn: '#c94a3d' };
  const plume = (x, y, s, a) => `<g transform="translate(${x} ${y}) scale(${s})"><g data-a="${a}">${glow(0, 0, 210, '#5aa8ff', 0.5)}${glow(0, 0, 84, '#e6f7ff', 1)}<circle r="22" fill="#fff"/></g></g>`;

  /* The pod from behind: the ring you turned, and three bells. */
  const astern = `<circle r="196" fill="#0d151e"/><circle r="188" fill="#22303f" stroke="${C.edge}" stroke-width="10"/><circle r="140" fill="#1a2632" stroke="#0a1119" stroke-width="8"/>
      ${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<circle cx="${(164 * Math.cos(a)).toFixed(1)}" cy="${(164 * Math.sin(a)).toFixed(1)}" r="5" fill="#56708a"/>`; }).join('')}
      ${[[0, -64], [-58, 38], [58, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="47" fill="#0a1017" stroke="#4d6478" stroke-width="7"/><circle cx="${x}" cy="${y}" r="29" fill="#05080c"/>`).join('')}
      <path d="M-196 0 h-46 v-38 M196 0 h46 v-38" stroke="#2f4459" stroke-width="16" fill="none"/>`;

  /* …and from the side, with whoever is in it. */
  function pod(crew) {
    const who = faces(crew, 8), n = who.length, gap = Math.min(92, 420 / n), size = Math.min(70, gap * 0.86), x0 = 26 - (n - 1) * gap / 2;
    return `<path d="M-318 -46 L-396 -104 H-330 L-250 -84Z M-318 46 L-396 104 H-330 L-250 84Z" fill="#1b2835" stroke="${C.edge}" stroke-width="4"/>
      <path d="M-300 -58 L-352 -74 V-22 L-300 -14Z M-300 58 L-352 74 V22 L-300 14Z" fill="#3a4a58"/><path d="M-306 -26 L-348 -34 V34 L-306 26Z" fill="#4c6072"/>
      <path d="M-306 -96 Q-120 -132 90 -122 Q270 -110 336 0 Q270 110 90 122 Q-120 132 -306 96 Q-330 0 -306 -96Z" fill="#2b3b4b" stroke="#0a1119" stroke-width="6"/>
      <path d="M-300 -92 Q-120 -126 90 -116 Q230 -108 300 -44 Q130 -84 -60 -82 Q-210 -80 -308 -58Z" fill="#6f8da6" opacity=".5"/>
      <path d="M-312 46 Q-60 84 120 74 Q240 66 312 34 Q250 104 90 118 Q-120 128 -304 94Z" fill="#0f1822" opacity=".7"/>
      <path d="M-196 -112 Q-214 0 -196 112 M-150 -116 Q-166 0 -150 116" stroke="#141e29" stroke-width="4" fill="none"/><path d="M-187 -113 Q-205 0 -187 113" stroke="${C.warn}" stroke-width="12" fill="none" opacity=".85"/>
      <rect x="${26 - 236}" y="-60" width="472" height="112" rx="54" fill="#080d13" transform="translate(14 0) scale(.94 1)"/><rect x="-196" y="-52" width="444" height="96" rx="47" fill="#ffd9a0"/><rect x="-196" y="-52" width="444" height="96" rx="47" fill="#e8893a" opacity=".45"/>
      ${who.map((f, i) => (f ? `<text x="${x0 + i * gap}" y="${size * 0.33}" font-size="${size}" text-anchor="middle">${f}</text>` : `<g transform="translate(${x0 + i * gap} 0)" fill="#170d08"><circle cy="-8" r="19"/><path d="M-30 44 Q-28 14 0 12 Q28 14 30 44Z"/></g>`)).join('')}
      <path d="M-160 -44 L-104 -44 L-150 36 L-182 30 Q-206 -20 -160 -44Z M-60 -48 H-34 L-84 42 H-108Z" fill="#fff" opacity=".13"/>
      ${crew.flag ? `<text x="-246" y="16" font-size="42" text-anchor="middle">${crew.flag}</text>` : ''}
      <circle class="blink" cx="60" cy="-122" r="6" fill="${C.warn}"/>`;
  }

  /* What was in the vents. It is mostly length, folded up to fit a hole made
     for a boat: too many joints in every limb, a long smooth head with nothing
     on it, and claws that come in fours, evenly spaced. HANDS go over the
     frame, so they are drawn after it. */
  const LIMBS = [
    [[-34, -92], [-120, -196], [-226, -112], [-300, -190], [-338, -222, 128]],
    [[-46, -50], [-168, -84], [-206, 52], [-292, 24], [-344, 30, 86]],
    [[-26, -8], [-128, 64], [-92, 156], [-170, 190], [-186, 230, 8]],
    [[64, -96], [142, -204], [238, -142], [300, -84], [344, -58, -84]],
    [[70, -20], [150, 58], [104, 142], [150, 196], [156, 230, -6]],
  ];
  const IT = (() => {
    const bone = (l) => { const p = l.slice(0, 4).concat([l[4]]); let b = ''; for (let i = 0; i < 4; i++) b += `<path d="M${p[i][0]} ${p[i][1]} L${p[i + 1][0]} ${p[i + 1][1]}" stroke="#05070a" stroke-width="${19 - i * 3}" stroke-linecap="round"/>`; return b + p.slice(1, 4).map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${13 - i * 2}" fill="#05070a"/>`).join(''); };
    return `<path d="M338 236 V88 Q322 60 300 40 Q214 -56 92 -118 Q10 -158 -58 -116 Q-92 -84 -66 -36 Q-20 22 66 20 Q150 26 186 96 Q212 160 204 236Z" fill="#05070a"/>
      <path d="${[[60, -128, 96, 16], [116, -106, 140, 22], [172, -72, 172, 58], [224, -28, 198, 112], [270, 14, 206, 160], [312, 60, 208, 204]].map(([x, y, u, w]) => `M${x} ${y} Q${(x + u) / 2 + 22} ${(y + w) / 2 - 8} ${u} ${w}`).join('')}" stroke="#7a4216" stroke-width="2.4" fill="none" opacity=".6"/>
      ${LIMBS.map(bone).join('')}`;
  })();
  const HEAD = `<g data-a="head"><path d="M-6 -116 Q-66 -108 -74 -44 Q-78 20 -46 86 Q-30 124 -14 132 Q2 124 16 86 Q46 18 42 -46 Q38 -108 -6 -116Z" fill="#070a0e"/>
      <path d="M-70 -40 Q-74 22 -44 86 Q-30 118 -16 128" fill="none" stroke="#e08a3c" stroke-width="2.6" opacity=".75"/><path d="M38 -44 Q42 18 13 84" fill="none" stroke="#e08a3c" stroke-width="2" opacity=".45"/>
      <path d="M-28 -78 Q-46 -20 -28 44" fill="none" stroke="#8fc4e6" stroke-width="7" stroke-linecap="round" opacity=".2"/></g>`;
  const HANDS = LIMBS.map(([, , , , [x, y, a]]) => `<g transform="translate(${x} ${y}) rotate(${a})" fill="#07090d" stroke="#7fa9c6" stroke-width="1.5"><ellipse rx="27" ry="13" stroke="none"/>${[-21, -7, 7, 21].map((k) => `<path d="M${k - 5.5} 2 Q${k * 1.2 - 8} 26 ${k * 1.42} 62 Q${k * 1.2 + 8} 26 ${k + 5.5} 2Z"/>`).join('')}</g>`).join('');
  /* The way out, seen from outside: a lit hole in a very large dark thing. */
  const mouth = (it) => `${glow(0, 20, 620, '#ff9a3c', 0.42, { ry: 430 })}<rect x="-344" y="-240" width="688" height="480" rx="10" fill="#0a0f15"/>
      ${shade(-320, -216, 640, 432, [[0, '#ffcf86'], [0.55, '#e58a34'], [1, '#7a3a14']])}
      <path d="M-320 216 L-150 90 H150 L320 216Z" fill="#5a2c12" opacity=".7"/><path d="M-150 90 V-130 H150 V90" fill="none" stroke="#a85a20" stroke-width="5" opacity=".7"/>
      ${[-104, 0, 104].map((x) => `<rect x="${x - 34}" y="-160" width="68" height="12" rx="6" fill="#fff3d6"/>`).join('')}
      ${it ? `<g data-a="it">${IT}</g>` : ''}
      <path d="M-344 -240 H344 V240 H-344Z M-320 -216 V216 H320 V-216Z" fill="#26333f" fill-rule="evenodd"/><path d="M-344 -228 H344" stroke="#d8a63c" stroke-width="7" stroke-dasharray="26 22"/><path d="M-344 228 H344" stroke="#d8a63c" stroke-width="7" stroke-dasharray="26 22"/>${it ? `<g data-a="it">${HANDS}${HEAD}</g>` : ''}`;
  const hull = (() => {
    const r = seeded(31); let b = '';
    for (let y = -960; y < 960; y += 128) for (let x = -1500; x < 1500;) { const w = 170 + r() * 330; b += `<rect x="${x.toFixed(0)}" y="${y}" width="${w.toFixed(0)}" height="128" fill="${['#111a23', '#141e29', '#0f1720'][Math.floor(r() * 3)]}" stroke="#1f2d3a" stroke-width="4"/>`; if (r() < 0.2) b += `<rect x="${(x + 30).toFixed(0)}" y="${y + 50}" width="58" height="22" rx="6" fill="#0a1016" stroke="#22313f" stroke-width="3"/>`; x += w; }
    return `<rect x="-1700" y="-1200" width="3400" height="2400" fill="#111a23"/>${b}`;
  })();
  const camera = (feed) => `<rect width="1600" height="900" fill="#040608"/><svg x="70" y="60" width="1460" height="780" viewBox="70 60 1460 780">${feed}
      ${Array.from({ length: 98 }, (_, i) => `<path d="M70 ${62 + i * 8} H1530" stroke="#000" stroke-width="2.6" opacity=".26"/>`).join('')}
      <g data-a="roll">${shade(70, -120, 1460, 150, [[0, '#cfe6f2', 0], [0.5, '#cfe6f2', 0.09], [1, '#cfe6f2', 0]])}</g></svg>
      <rect x="44" y="34" width="1512" height="832" rx="66" fill="none" stroke="#040608" stroke-width="72"/><rect x="76" y="66" width="1448" height="768" rx="38" fill="none" stroke="#1c2836" stroke-width="7"/>
      <g fill="#cfe6f2" font-family="var(--font-num)" font-size="30" letter-spacing="3" opacity=".85"><text x="122" y="124">AFT CAM 2</text><circle class="blink" cx="1330" cy="114" r="9" fill="${C.warn}"/><text x="1352" y="124">REC</text></g>`;
  /** The picture tearing, for as long as `o` says. */
  const tear = (seed) => { const r = seeded(seed); return Array.from({ length: 9 }, () => { const y = 80 + r() * 720, h = 5 + r() * 26; return `<rect x="70" y="${y.toFixed(0)}" width="1460" height="${h.toFixed(0)}" fill="${r() < 0.5 ? '#0a1016' : '#9fb6c4'}" opacity="${(0.25 + r() * 0.35).toFixed(2)}"/>`; }).join(''); };

  registerEnding({
    id: 'prospero', theme: 6200, bed: { drone: 0.1, hum: 0.05 },
    shots: [
      {
        ms: 5800, key: 0.55, fx: 'motes',
        say: [[300, 'You hold the burn to the mark, and let go.'], [3300, 'The pod rips free of the cradle.']],
        cues: [[0, 'play', 'airlid', { at: 0, far: 0.1 }], [250, 'open', 'launch']], vfx: [[900, 'shake'], [2700, 'shake']],
        art: () => shade(0, 0, 1600, 900, [[0, '#04060b'], [1, '#070d18']]) + stars(120, 3, 430, 70, 740, 520) + `<g transform="translate(872 262)"><g data-a="beacon">${glow(0, 0, 60, C.teal, 0.8)}<circle r="4" fill="#eafffb"/></g></g>`
          + `<g data-a="left"><rect x="420" y="70" width="382" height="520" fill="${C.plate}" stroke="${C.edge}" stroke-width="5"/><path d="M450 190 H770 M450 310 H770 M450 430 H770" stroke="#22313f" stroke-width="4"/><path d="M640 590 l60 -50 h40 l-60 50Z M540 590 l60 -50 h40 l-60 50Z" fill="#a8842e" opacity=".8"/></g>`
          + `<g data-a="right"><rect x="800" y="70" width="382" height="520" fill="${C.plate}" stroke="${C.edge}" stroke-width="5"/><path d="M830 190 H1150 M830 310 H1150 M830 430 H1150" stroke="#22313f" stroke-width="4"/><path d="M860 590 l60 -50 h40 l-60 50Z M960 590 l60 -50 h40 l-60 50Z" fill="#a8842e" opacity=".8"/></g>`
          + `<path d="M0 0 H1600 V900 H0Z M440 90 V570 H1160 V90Z" fill="${C.wall}" fill-rule="evenodd"/><rect x="432" y="82" width="736" height="496" rx="14" fill="none" stroke="${C.edge}" stroke-width="16"/>`
          + `<path d="M0 62 H1600" stroke="#c99a35" stroke-width="16" stroke-dasharray="52 44" opacity=".7"/>`
          + [[70, 150, 290, 210], [70, 400, 290, 170], [1240, 150, 290, 260], [1240, 446, 290, 124]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${C.plate}" stroke="#24364a" stroke-width="5"/>`).join('')
          + `<circle class="blink" cx="1385" cy="280" r="26" fill="none" stroke="#3fd68c" stroke-width="5"/><path d="M110 210 h200 M110 250 h150 M110 290 h176" stroke="#3fd68c" stroke-width="6" opacity=".45"/><path d="M1290 508 h190" stroke="${C.warn}" stroke-width="14" opacity=".8"/>`
          + shade(0, 578, 1600, 322, [[0, '#0b121a'], [1, '#04070b']]) + `<path d="M0 900 L560 578 M1600 900 L1040 578 M330 900 L680 578 M1270 900 L920 578 M0 700 H1600 M0 800 H1600" stroke="#1a2733" stroke-width="4" opacity=".8"/>`
          + `<path d="M590 900 L752 578 M1010 900 L848 578" stroke="#3d5a74" stroke-width="16"/>${[612, 652, 706, 776, 862].map((y) => { const k = (y - 340) / 560; return `<path d="M${800 - 210 * k} ${y} H${800 + 210 * k}" stroke="#2a3f52" stroke-width="${(12 * k).toFixed(0)}"/>`; }).join('')}`
          + [420, 1180].map((x) => `<g transform="translate(${x} 104)"><g data-a="lamp">${glow(0, 0, 190, C.amber, 0.55)}</g><circle r="13" fill="${C.amber}"/></g>`).join('')
          + `<g data-a="blaze" opacity="0">${glow(800, 620, 760, '#8cc8ff', 0.55, { ry: 330 })}</g>`
          + `<g transform="translate(800 470)"><g data-a="pod">${astern}${plume(0, -64, 1.15, 'burn')}${plume(-58, 38, 1.15, 'burn')}${plume(58, 38, 1.15, 'burn')}</g></g>`
          + [[-1, 610], [1, 990], [-1, 520], [1, 1080]].map(([d, x], i) => `<g transform="translate(${x} ${690 + (i % 2) * 26})"><g data-a="puff${d < 0 ? 'L' : 'R'}" opacity="0">${glow(0, 0, 190, '#c4d6e4', 0.8, { ry: 74 })}</g></g>`).join(''),
        moves: [
          ['left', { x: [0, -372] }, 150, 1900, { ease: 'cubic-bezier(.6,0,.3,1)' }], ['right', { x: [0, 372] }, 150, 1900, { ease: 'cubic-bezier(.6,0,.3,1)' }],
          ['lamp', { o: [0.15, 1, 0.15] }, 0, 900, { loop: 1 }], ['beacon', { o: [0.4, 1, 0.4] }, 0, 1700, { loop: 1 }],
          ['burn', { s: [0, 0.5, 0.42, 1, 1.25, 1.1], o: [0, 0.8, 0.7, 1, 1, 1] }, 700, 2500], ['blaze', { o: [0, 0.45, 0.35, 1, 0.9, 0] }, 700, 3700],
          ['pod', { s: [1, 1.02, 1, 1.04, 0.62, 0.3, 0.12, 0.05, 0.03], y: [0, 2, 0, 6, -62, -116, -146, -160, -168], x: [0, 0, 0, 0, 8, 22, 42, 56, 64], when: [0, 0.2, 0.34, 0.46, 0.58, 0.68, 0.8, 0.92, 1] }, 0, 5800],
          ['puffL', { x: [0, -300], s: [0.2, 2.4], o: [0, 0.5, 0] }, 900, 2700, { ease: 'ease-out' }], ['puffR', { x: [0, 300], s: [0.2, 2.4], o: [0, 0.5, 0] }, 900, 2700, { ease: 'ease-out' }],
        ],
      },
      {
        ms: 6000, key: 0.6, fx: 'none',
        say: [[500, 'Out through the bay doors, into clean starlight.']],
        cues: [[700, 'play', 'hullgroan', { at: -0.6, far: 0.7 }], [3400, 'play', 'ping', { at: 0.5, far: 0.4 }]],
        art: (crew) => shade(0, 0, 1600, 900, [[0, '#03050a'], [1, '#081022']]) + stars(170, 11, 0, 0, 1600, 900)
          + `<g data-a="limb"><circle cx="1540" cy="1880" r="1180" fill="#0c2030"/><circle cx="1540" cy="1880" r="1184" fill="none" stroke="#7fd4ff" stroke-width="7" opacity=".55"/><circle cx="1540" cy="1880" r="1204" fill="none" stroke="#7fd4ff" stroke-width="30" opacity=".12"/></g>`
          + `<g transform="translate(560 360)"><g data-a="ship"><path d="M-1300 -330 L-420 -306 L-250 -388 H60 L150 -300 L520 -236 L770 -120 L818 18 L740 128 L300 214 L160 330 H-300 L-420 236 L-1300 260Z" fill="#0f1720"/>
              <path d="M-1300 -330 L-420 -306 L-250 -388 H60 L150 -300 L520 -236 L770 -120" fill="none" stroke="#56708a" stroke-width="5" opacity=".8"/><path d="M-1300 -150 H-360 M-1300 90 H-420 M330 -170 L700 -70 M320 120 L720 60" stroke="#1e2b38" stroke-width="7"/>
              ${(() => { const r = seeded(8); return Array.from({ length: 34 }, () => { const x = -880 + r() * 1560, y = -230 + r() * 400; return x > -260 && x < 170 ? '' : `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="${(8 + r() * 14).toFixed(0)}" height="7" fill="${r() < 0.75 ? '#5a7086' : C.amber}" opacity="${(0.3 + r() * 0.5).toFixed(2)}"/>`; }).join(''); })()}
              <g transform="translate(-40 -28) scale(.42)">${mouth(false)}</g>
              <circle class="blink" cx="818" cy="18" r="7" fill="${C.warn}"/><circle class="slowblink" cx="-94" cy="-400" r="7" fill="${C.warn}"/></g></g>`
          + `<g transform="translate(980 600)"><g data-a="pod"><g data-a="bob"><g transform="rotate(-5)">${plume(-360, 0, 1.2, 'burn')}<g data-a="tail">${glow(-560, 0, 300, '#5aa8ff', 0.5, { ry: 40 })}</g>${pod(crew)}</g></g></g></g>`,
        moves: [
          ['ship', { s: [1.5, 1.02], x: [90, -40], y: [40, -10] }, 0, 6800, { ease: 'cubic-bezier(.2,.5,.3,1)' }],
          ['pod', { x: [-560, -60, 90], y: [-150, -10, 26], s: [0.42, 0.94, 1.02], when: [0, 0.5, 1] }, 0, 6800, { ease: 'ease-out' }],
          ['bob', { y: [0, -9], r: [-1, 1.2] }, 0, 2600, { loop: 1, alt: 1, ease: 'ease-in-out' }],
          ['burn', { s: [0.8, 1.05] }, 0, 160, { loop: 1, alt: 1 }], ['tail', { sx: [0.6, 1], sy: 1, o: [0.5, 1] }, 0, 210, { loop: 1, alt: 1 }],
          ['limb', { y: [40, -30] }, 0, 6800],
        ],
      },
      {
        ms: 8800, key: 0.5, cut: 1, fx: 'none',
        say: [[500, 'In the last frame from the aft camera, something long and patient watches you go.'], [5300, 'It does not reach after you. It has the ship. It has time.']],
        cues: [[0, 'play', 'buzz', { at: 0, far: 0.2 }], [1500, 'it', 0.6, { at: -0.1 }], [3000, 'play', 'buzz', { at: 0, far: 0.4 }], [6100, 'play', 'buzz', { at: 0, far: 0.5 }]],
        art: () => camera(`<g transform="translate(700 440)"><g data-a="far">${hull}${mouth(true)}</g></g><g data-a="tear1" opacity="0">${tear(5)}</g><g data-a="tear2" opacity="0">${tear(77)}</g><g data-a="tear3" opacity="0">${tear(301)}</g>`),
        moves: [
          ['far', { s: [1.3, 1.24, 0.98, 0.94, 0.72, 0.69], x: [0, 4, -30, -26, 10, 12], when: [0, 0.345, 0.346, 0.695, 0.696, 1] }, 0, 8800],
          ['tear1', { o: [1, 0.6, 0], y: [30, -14, 0] }, 0, 420], ['tear2', { o: [0, 1, 0.5, 0], y: [0, 40, -20, 0] }, 2960, 420], ['tear3', { o: [0, 1, 0.5, 0], y: [0, -30, 24, 0] }, 6040, 420],
          ['roll', { y: [0, 960] }, 0, 5200, { loop: 1 }], ['head', { r: [0, 0, 13], x: [0, 0, 10], when: [0, 0.4, 1] }, 3200, 2600, { ease: 'ease-in-out' }],
        ],
      },
      {
        ms: 5600, key: 0.8, fx: 'none',
        say: [[400, 'The beacon’s star swells ahead.'], [2700, 'You don’t look at the aft camera again.']],
        cues: [[600, 'play', 'ping', { at: 0.1, far: 0.2 }], [3000, 'play', 'ping', { at: 0.1, far: 0.1 }]],
        art: (crew) => {
          const who = faces(crew, 8).filter(Boolean);
          return shade(0, 0, 1600, 900, [[0, '#04060d'], [1, '#0a1526']]) + `<g transform="translate(700 300)"><g data-a="rush">${stars(150, 19, -1100, -520, 2200, 1200)}</g></g>`
            + `<g transform="translate(760 290)"><g data-a="star">${glow(0, 0, 520, C.teal, 0.42)}${glow(0, 0, 130, '#dffff8', 0.95)}<path d="M-330 0 L0 -5 L330 0 L0 5Z M0 -210 L5 0 L0 210 L-5 0Z" fill="#dffff8" opacity=".55"/><circle r="17" fill="#fff"/></g></g>`
            + `<g opacity=".17">${who.map((f, i) => `<text x="${820 - (who.length - 1) * 58 + i * 116}" y="${520 + (i % 2) * 18}" font-size="104" text-anchor="middle">${f}</text>`).join('')}</g>`
            // the frame of the window, and the desk under it
            + `<path d="M0 0 H1600 V900 H0Z M250 84 Q210 96 196 140 L128 560 Q124 602 168 608 H1432 Q1476 602 1472 560 L1404 140 Q1390 96 1350 84Z" fill="#0c141c" fill-rule="evenodd"/><path d="M250 84 Q210 96 196 140 L128 560 Q124 602 168 608 H1432 Q1476 602 1472 560 L1404 140 Q1390 96 1350 84Z" fill="none" stroke="#2f4459" stroke-width="12"/>`
            + `<path d="M0 900 V700 L150 648 H1450 L1600 700 V900Z" fill="#121d28" stroke="#24364a" stroke-width="6"/>`
            + `<path d="M330 900 V780" stroke="#1b2a38" stroke-width="54"/><g transform="translate(330 664) rotate(-2)"><rect x="-262" y="-160" width="524" height="312" rx="26" fill="#05080c" stroke="#3a5068" stroke-width="11"/><svg x="-244" y="-143" width="488" height="278" viewBox="-800 -455 1600 910">${hull}<g transform="scale(1.34)">${mouth(true)}</g><g data-a="tear" opacity="0"><g transform="translate(-800 -445)">${tear(5)}${tear(77)}</g></g>${Array.from({ length: 34 }, (_, i) => `<path d="M-800 ${-440 + i * 27} H800" stroke="#000" stroke-width="8" opacity=".25"/>`).join('')}</svg>
               <text x="-226" y="-112" font-size="19" letter-spacing="2" fill="#cfe6f2" font-family="var(--font-num)" opacity=".85">AFT CAM 2</text><circle class="blink" cx="218" cy="-119" r="6" fill="${C.warn}"/></g>`
            + `<g transform="translate(756 764)"><circle r="78" fill="#071018" stroke="#3a5068" stroke-width="8"/><g data-a="sweep"><path d="M0 0 L0 -68 A68 68 0 0 1 42 -54Z" fill="#3fd68c" opacity=".35"/></g><circle r="44" fill="none" stroke="#3fd68c" stroke-width="2" opacity=".5"/><circle r="68" fill="none" stroke="#3fd68c" stroke-width="2" opacity=".5"/><circle class="blink" cy="-30" r="6" fill="${C.teal}"/></g>`
            + [0, 1, 2, 3, 4, 5].map((i) => `<g transform="translate(${930 + i * 62} 764)"><rect x="-20" y="-52" width="40" height="104" rx="9" fill="#0a121a" stroke="#2f4459" stroke-width="5"/><rect x="-11" y="${-34 + (i * 17) % 44}" width="22" height="20" rx="4" fill="${i % 3 ? '#5a7890' : C.amber}"/></g>`).join('')
            + shade(0, 600, 1600, 300, [[0, '#000', 0.2], [1, '#000', 0.55]]);
        },
        moves: [
          ['star', { s: [0.24, 1] }, 0, 6400, { ease: 'cubic-bezier(.3,0,.4,1)' }], ['rush', { s: [1, 1.5] }, 0, 26000],
          ['sweep', { r: [0, 360] }, 0, 3600, { loop: 1 }],
        ],
        late: [9000, [['tear', { o: [0, 1, 1, 0.6, 1, 0], y: [0, 30, -40, 20, -10, 0] }, 0, 700], ['it', { o: [1, 1, 0, 0], when: [0, 0.5, 0.51, 1] }, 0, 700]]],
      },
    ],
  });
})();
