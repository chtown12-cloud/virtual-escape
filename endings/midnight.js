/* ============================================================
   THE MIDNIGHT SPECIAL — how it ends

   Off the dead line and on to a living one, and dawn. The Conductor stays
   behind with the station that is not on the map. The accounts are square, and
   it is a very old-fashioned railway: it salutes.
   ============================================================ */
(function () {
  const { seeded, shade, glow, beam, stars, person, faces } = ENDING.kit;

  const C = { black: '#0a0808', iron: '#1b1512', body: '#241b17', brass: '#d8a94c', wood: '#5a2a1c', cream: '#e9d9b0', lamp: '#ffd38a', glove: '#efe7d6' };
  const NIGHT = [[0, '#04060d'], [0.6, '#0d1322'], [1, '#1d2233']];
  const DAWN = [[0, '#233a5e'], [0.42, '#7a6a8c'], [0.72, '#e39a72'], [1, '#ffd49a']];

  const wheel = (x, r, n = 10) => `<g transform="translate(${x} ${-r})"><g data-a="wheel"><circle r="${r}" fill="none" stroke="${C.iron}" stroke-width="9"/><circle r="${r - 7}" fill="none" stroke="#5c4634" stroke-width="2.5"/><path d="${Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return `M0 0 L${(Math.cos(a) * (r - 5)).toFixed(1)} ${(Math.sin(a) * (r - 5)).toFixed(1)}`; }).join('')}" stroke="#3a2c22" stroke-width="5"/><circle r="9" fill="#5c4634"/></g></g>`;
  /** A face at a window, or a hat and shoulders if nobody brought a face. */
  const at = (f, x, y, size) => (f ? `<text x="${x}" y="${y + size * 0.36}" font-size="${size}" text-anchor="middle">${f}</text>` : `<g transform="translate(${x} ${y}) scale(${size / 44})" fill="#1c100a"><circle cy="-4" r="11"/><path d="M-20 24 Q-18 6 0 6 Q18 6 20 24Z M-15 -9 h30 v-3 h-7 v-9 h-16 v9 h-7Z"/></g>`);

  /* The train, standing on y=0 with its front buffer at x=0. The first of the
     crew has the regulator; everybody else is in the coaches. */
  function train(crew) {
    const who = faces(crew, 8), rest = who.slice(1), seats = rest.length > 5 ? 8 : 5;
    const coach = (x, from) => {
      const w = 560, n = seats, gap = 500 / n;
      return `<g transform="translate(${x} 0)">${[-w + 84, -w + 140, -140, -84].map((k) => wheel(k, 24, 6)).join('')}<path d="M${-w} -40 H-6 V-58 H${-w}Z" fill="${C.iron}"/>
        <path d="M${-w} -54 V-196 Q${-w} -214 ${-w + 26} -216 H-32 Q-6 -214 -6 -196 V-54Z" fill="${C.wood}"/><path d="M${-w} -186 Q${-w + 6} -222 ${-w + 40} -224 H-46 Q-12 -222 -6 -186Z" fill="#2a1c16"/><path d="M${-w} -94 H-6 M${-w} -176 H-6" stroke="${C.brass}" stroke-width="3" opacity=".8"/>
        ${Array.from({ length: n }, (_, i) => { const cx = -w / 2 - 3 + (i - (n - 1) / 2) * gap, f = from + i < rest.length ? rest[from + i] : undefined; return `<rect x="${cx - gap * 0.36}" y="-168" width="${gap * 0.72}" height="66" rx="7" fill="${C.lamp}" stroke="#2a1c16" stroke-width="4"/>${f !== undefined ? at(f, cx, -136, Math.min(50, gap * 0.66)) : `<path d="M${cx - gap * 0.36} -168 h${gap * 0.72} v16 h${-gap * 0.72}Z" fill="#8a2f20" opacity=".7"/>`}`; }).join('')}</g>`;
    };
    return coach(-746, 0) + coach(-1310, 99)
      + `<path d="M-740 -44 H-552 V-66 H-740Z" fill="${C.iron}"/><path d="M-744 -60 V-158 H-548 V-60Z" fill="${C.body}"/><path d="M-740 -158 Q-700 -196 -640 -180 Q-600 -200 -556 -158Z" fill="${C.black}"/><path d="M-736 -146 H-556 M-736 -72 H-556" stroke="${C.brass}" stroke-width="3" opacity=".7"/>${[-712, -646, -580].map((x) => wheel(x, 26, 6)).join('')}`
      // cab, boiler, smokebox
      + `<path d="M-544 -60 V-228 H-396 V-60Z" fill="${C.body}"/><path d="M-560 -226 Q-470 -252 -384 -226 V-214 H-560Z" fill="${C.black}"/><rect x="-524" y="-206" width="104" height="74" rx="8" fill="${C.lamp}" stroke="${C.brass}" stroke-width="5"/>${at(who[0], -472, -168, 58)}<path d="M-536 -112 H-404" stroke="${C.brass}" stroke-width="4"/>`
      + `<path d="M-400 -92 V-186 H-104 V-92Z" fill="${C.body}"/><path d="M-400 -186 H-104 V-172 H-400Z" fill="#3d2e26"/><path d="M-110 -84 V-194 H-46 Q-22 -190 -20 -140 Q-22 -88 -46 -84Z" fill="${C.black}"/><circle cx="-22" cy="-138" r="10" fill="${C.brass}"/>${[-330, -250, -170].map((x) => `<path d="M${x} -188 V-90" stroke="${C.brass}" stroke-width="5" opacity=".85"/>`).join('')}`
      + `<path d="M-90 -192 L-96 -250 H-104 V-262 H-44 V-250 H-52 L-58 -192Z" fill="${C.black}"/><path d="M-262 -186 Q-262 -222 -232 -222 Q-202 -222 -202 -186Z" fill="${C.brass}"/><path d="M-352 -186 V-206 h-8 v-12 h24 v12 h-8 v20Z" fill="${C.brass}"/>`
      + `<path d="M-548 -76 H-20 L-8 -50 H-548Z" fill="${C.iron}"/><path d="M-26 -70 H0 V-30 H-22Z" fill="#7c2418"/><path d="M-30 -30 L10 -8 H-52Z" fill="${C.iron}"/>`
      + wheel(-446, 54, 14) + wheel(-326, 54, 14) + wheel(-206, 54, 14) + wheel(-112, 25, 8) + wheel(-56, 25, 8)
      + `<g data-a="rod"><path d="M-446 -54 H-206" stroke="#a8947a" stroke-width="10" stroke-linecap="round"/><circle cx="-446" cy="-54" r="9" fill="${C.brass}"/><circle cx="-326" cy="-54" r="9" fill="${C.brass}"/><circle cx="-206" cy="-54" r="9" fill="${C.brass}"/></g><rect x="-132" y="-88" width="72" height="34" rx="6" fill="${C.iron}" stroke="#4a382c" stroke-width="3"/>`
      + `<rect x="-26" y="-214" width="26" height="28" rx="4" fill="${C.brass}"/>${glow(2, -200, 90, '#fff0c8', 0.95)}`;
  }
  const turning = (ms) => [['wheel', { r: [0, 360] }, 0, ms, { loop: 1 }], ['rod', { x: [30, 21, 0, -21, -30, -21, 0, 21, 30], y: [0, 21, 30, 21, 0, -21, -30, -21, 0] }, 0, ms, { loop: 1 }]];
  /** Steam that has come out of the chimney and is being left behind. */
  const steam = (x, y, c, n = 9) => Array.from({ length: n }, (_, i) => `<g transform="translate(${x} ${y})"><g data-a="puff${i}" opacity="0">${glow(0, 0, 90, c, 0.8, { ry: 70 })}</g></g>`).join('');
  const puffing = (ms, far, up, n = 9) => Array.from({ length: n }, (_, i) => ['puff' + i, { x: [0, -far * 0.4, -far], y: [0, -up * 0.72, -up], s: [0.24, 1, 2.3], o: [0, 0.8, 0] }, -i * ms / n, ms, { loop: 1 }]);

  registerEnding({
    id: 'midnight', theme: 7900, bed: { rails: 0.16, wind: 0.05 },
    shots: [
      {
        ms: 7500, key: 0.62, fx: 'soot',
        say: [[250, 'The whistle screams into the dark, and the points clatter under the wheels.'], [4220, 'The Special leans off the dead line, on to a living one.']],
        cues: [[0, 'open', 'whistle'], [3300, 'open', 'points'], [3800, 'play', 'brakes', { at: 0, far: 0.2 }], [5900, 'play', 'steam', { at: 0.4, far: 0.1 }]], vfx: [[3650, 'shake']],
        art: (crew) => shade(0, 0, 1600, 720, NIGHT) + stars(80, 27, 0, 0, 1600, 360)
          + `<g data-a="hills"><path d="M-200 560 Q100 470 420 530 T1100 500 T1800 540 T2500 500 V760 H-200Z" fill="#0b0f1a"/><path d="M-200 620 Q200 560 620 600 T1500 580 T2500 600 V760 H-200Z" fill="#090c14"/></g>`
          + `<g data-a="poles">${[0, 1, 2, 3].map((i) => `<g transform="translate(${i * 900} 0)"><path d="M-6 690 V220 h12 V690Z M-70 250 H70 v10 H-70Z M-58 292 H58 v9 H-58Z" fill="#07090f"/><path d="M-66 250 Q-516 330 -966 250 M66 250 Q-384 330 -834 250" stroke="#07090f" stroke-width="3" fill="none"/></g>`).join('')}</g>`
          + shade(0, 690, 1600, 210, [[0, '#1a1714'], [0.4, '#110e0d'], [1, '#070606']])
          // the dead line, going straight on without you
          + `<g data-a="dead"><path d="M-200 716 H1800 M-200 742 H1800" stroke="#4b4038" stroke-width="6"/><g data-a="ties">${Array.from({ length: 34 }, (_, i) => `<path d="M${-200 + i * 80} 710 l-16 40" stroke="#2a211c" stroke-width="13"/>`).join('')}</g></g>`
          + `<g data-a="ties">${Array.from({ length: 34 }, (_, i) => `<path d="M${-200 + i * 80} 692 l-12 26" stroke="#33281f" stroke-width="13"/>`).join('')}</g><path d="M-200 694 H1800" stroke="#a08d72" stroke-width="7"/><path d="M-200 714 H1800" stroke="#6d5d4a" stroke-width="6"/>`
          + `<g data-a="signal"><path d="M-7 690 V250 H7 V690Z" fill="#12100f"/><g transform="translate(0 274)"><g data-a="arm"><path d="M-6 -11 H-138 V11 H-6Z" fill="#b8392a"/><path d="M-116 -11 h15 v22 h-15Z" fill="#f0e6d0"/></g><circle r="12" fill="#12100f"/></g>${glow(16, 300, 70, '#6cf0a0', 0.9)}<circle cx="16" cy="300" r="9" fill="#c8ffe0"/></g>`
          + steam(1172, 412, '#cfc6c2') + `<g transform="translate(1250 692)"><g data-a="lean"><g data-a="jog"><g transform="scale(1.04)">${beam([4, -200], [520, -120], 260, '#fff0c8', 0.5)}<g transform="translate(-348 -216)"><g data-a="shriek" opacity="0">${beam([0, 0], [-90, -330], 150, '#fff', 0.95)}</g></g>${train(crew)}</g></g></g></g>`
          + `<g data-a="sparks" opacity="0">${(() => { const r = seeded(6); return Array.from({ length: 46 }, () => { const x = 380 + r() * 830, y = 684 - r() * 26, l = 26 + r() * 90; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)} l${(-l).toFixed(0)} ${(-l * (0.1 + r() * 0.5)).toFixed(0)}" stroke="${r() < 0.5 ? '#ffd38a' : '#ff9a3c'}" stroke-width="${(1.5 + r() * 2.5).toFixed(1)}" stroke-linecap="round"/>`; }).join(''); })()}${glow(800, 688, 520, '#ff9a3c', 0.55, { ry: 60 })}</g>`,
        moves: [
          ...turning(620), ...puffing(1900, 1050, 170),
          ['hills', { x: [0, -230] }, 0, 8300], ['poles', { x: [0, -900] }, 0, 1500, { loop: 1 }], ['ties', { x: [0, -80] }, 0, 130, { loop: 1 }],
          ['signal', { x: [1500, 1500, -300], y: 0, when: [0, 0.2, 1] }, 1300, 2300], ['arm', { r: [0, 0, -46, -40, -42], when: [0, 0.3, 0.7, 0.85, 1] }, 1600, 1300],
          ['lean', { r: [0, 0, -3.4, -2.7, 1.1, -0.4, 0], y: [0, 0, 6, 4, 0, 0, 0], when: [0, 0.38, 0.48, 0.62, 0.74, 0.86, 1] }, 1150, 6200], ['jog', { y: [0, -3.2] }, 0, 155, { loop: 1, alt: 1 }],
          ['dead', { y: [0, 0, 60, 190], s: [1, 1, 1.08, 1.3], o: [0, 1, 1, 0], when: [0, 0.45, 0.63, 1] }, 0, 7500], ['shriek', { o: [0, 1, 0.8, 0.95, 0], sx: [0.6, 1, 0.8, 1.1, 1.3], sy: [0.3, 1, 0.9, 1.06, 1.2] }, 100, 1900],
          ['sparks', { o: [0, 1, 0.5, 1, 0.3, 0.8, 0], x: [30, -20, 24, -30, 10, -26, -50] }, 3550, 1800],
        ],
      },
      {
        ms: 5600, key: 0.75, fx: 'none',
        say: [[500, 'Dawn comes up like a held breath released.']],
        cues: [[0, 'play', 'whistle', { at: -0.3, far: 0.8 }], [2600, 'play', 'birds', { at: 0.5, far: 0.5 }]],
        art: (crew) => shade(0, 0, 1600, 900, NIGHT) + stars(80, 51, 0, 0, 1600, 340) + `<g data-a="dawn" opacity="0">${shade(0, 0, 1600, 760, DAWN)}</g><g transform="translate(1180 560)"><g data-a="sun">${glow(0, 0, 640, '#ffd9a0', 0.75, { ry: 420 })}<circle r="50" fill="#fff3d6"/></g></g>`
          + `<path d="M0 540 Q240 440 520 500 Q760 420 1000 496 Q1240 430 1600 510 V900 H0Z" fill="#4a4460"/><path d="M0 620 Q300 540 620 590 Q940 520 1240 590 Q1440 560 1600 590 V900 H0Z" fill="#332f48"/>`
          + `<g data-a="mist">${glow(300, 700, 620, '#ffd9b8', 0.4, { ry: 80 })}${glow(1200, 740, 700, '#ffd9b8', 0.4, { ry: 90 })}</g>`
          + `<g transform="translate(0 566)"><g data-a="go">${steam(-26, -62, '#ffe2c8', 7)}<g transform="scale(.27)">${train(crew)}</g></g></g>`
          + `<path d="M-20 566 H1620 V594 H-20Z" fill="#1a1626"/><path d="M-20 594 H1620 V900 H-20Z ${Array.from({ length: 11 }, (_, i) => `M${24 + i * 150} 900 V680 Q${24 + i * 150} 620 ${84 + i * 150} 618 Q${144 + i * 150} 620 ${144 + i * 150} 680 V900Z`).join(' ')}" fill="#1f1a2c" fill-rule="evenodd"/><path d="M-20 566 H1620" stroke="#ffcf9a" stroke-width="4" opacity=".75"/>`
          + `<g data-a="mist2">${glow(700, 850, 900, '#ffe2c8', 0.45, { ry: 110 })}</g><g data-a="birds" stroke="#1a1626" stroke-width="4" fill="none" stroke-linecap="round">${[[0, 0], [54, 22], [98, -8], [150, 30], [36, 58]].map(([x, y]) => `<path d="M${x} ${y} q9 -12 16 0 q8 -12 17 0"/>`).join('')}</g>`,
        moves: [
          ...turning(520), ...puffing(1500, 330, 46, 7),
          ['dawn', { o: [0, 1] }, 200, 4600, { ease: 'ease-in-out' }], ['sun', { y: [150, -26], o: [0, 1] }, 500, 5000, { ease: 'ease-out' }],
          ['go', { x: [360, 1360] }, 0, 5900], ['mist', { x: [-60, 70] }, 0, 6400], ['mist2', { x: [80, -80] }, 0, 6400], ['birds', { x: [700, 1010], y: [330, 210] }, 1200, 5000],
        ],
      },
      {
        ms: 11400, key: 0.42, fx: 'none',
        say: [[400, 'Far behind you, on the dead line, a station that is not on any map stands lit for a moment.'], [5000, 'A lantern swings side to side. A gloved hand raises a ticket punch in salute.'], [9080, 'Accounts settled. Passage paid.']],
        cues: [[900, 'play', 'bell', { at: -0.4, far: 0.8 }], [3000, 'it', 0.3, { at: -0.4 }], [5900, 'play', 'punch', { at: -0.3, far: 0.5 }]],
        art: (crew) => shade(0, 0, 1600, 560, [[0, '#141c33'], [0.6, '#3a3a5c'], [1, '#8d6a78']]) + stars(50, 88, 0, 0, 1600, 260) + `<g data-a="light" opacity="0">${shade(0, 0, 1600, 560, [[0, '#4a6a96'], [0.55, '#b79aa6'], [1, '#ffd2a0']])}</g>`
          + `<path d="M0 520 Q300 460 640 500 Q980 450 1600 510 V640 H0Z" fill="#2c2a40"/>` + shade(0, 540, 1600, 360, [[0, '#3c3442'], [0.4, '#241f2a'], [1, '#100d12']])
          // two lines: the one you are on, and the one you were on
          + `<path d="M820 552 L650 900 M842 552 L1010 900" stroke="#c9b48c" stroke-width="7"/><path d="M838 552 Q700 566 470 640 M812 552 Q660 560 410 616" stroke="#6b5d52" stroke-width="4" fill="none"/>${Array.from({ length: 9 }, (_, i) => { const k = Math.pow((i + 1) / 9, 2), y = 556 + k * 330; return `<path d="M${831 - 12 - k * 190} ${y} H${831 + 12 + k * 190}" stroke="#2c241f" stroke-width="${4 + k * 20}"/>`; }).join('')}`
          + `<g transform="translate(400 640)"><g data-a="station">
              <g data-a="halo">${glow(0, -120, 520, C.lamp, 0.55, { ry: 250 })}</g>
              <path d="M-330 0 H330 V34 H-330Z" fill="#4a3a30"/><path d="M-330 0 H330" stroke="${C.lamp}" stroke-width="5" opacity=".8"/>
              <path d="M-250 0 V-150 H70 V0Z" fill="#3b2418"/>${[-214, -118, -22].map((x) => `<path d="M${x} 0 V-104 q28 -26 56 0 V0Z" fill="${C.lamp}"/><path d="M${x + 28} -118 V0 M${x} -52 h56" stroke="#3b2418" stroke-width="5"/>`).join('')}
              <path d="M-310 -196 L-280 -232 H270 L306 -196Z" fill="#1c130f"/><path d="M-310 -196 H306 v14 ${Array.from({ length: 22 }, () => 'l-14 12 l-14 -12').join(' ')}Z" fill="#7c2418"/><path d="M-286 -190 V0 M150 -190 V0 M284 -190 V0" stroke="#1c130f" stroke-width="9"/>
              ${[-160, -10, 210].map((x) => `<path d="M${x} -196 v24" stroke="#1c130f" stroke-width="4"/>${glow(x, -160, 80, '#fff0c8', 0.95)}<circle cx="${x}" cy="-162" r="9" fill="#fff6df"/>`).join('')}
              <g transform="translate(-20 -286)"><path d="M-46 34 V58 M46 34 V58" stroke="#1c130f" stroke-width="7"/><circle r="52" fill="${C.cream}" stroke="#1c130f" stroke-width="8"/><path d="M-38 0 Q0 -36 38 0 Q0 36 -38 0Z" fill="none" stroke="#1c130f" stroke-width="7"/><circle r="12" fill="#1c130f"/></g>
              <g transform="translate(216 0)"><g data-a="man"><path d="M-22 0 L-26 -104 Q-30 -142 0 -146 Q30 -142 26 -104 L22 0Z" fill="${C.black}"/><path d="M-6 -140 V-6" stroke="#2c221c" stroke-width="3"/>${[-122, -100, -78, -56].map((y) => `<circle cx="4" cy="${y}" r="3" fill="${C.brass}"/>`).join('')}<path d="M-13 -146 Q-15 -176 0 -177 Q15 -176 13 -146Z" fill="${C.black}"/><path d="M-20 -169 H20 L16 -192 Q0 -200 -16 -192Z" fill="#15100e"/><path d="M-22 -169 H23 L18 -163 H-18Z" fill="#050404"/><path d="M-17 -174 H17" stroke="${C.brass}" stroke-width="4"/>
                <path d="M-24 -130 Q-42 -106 -44 -78" stroke="${C.black}" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="-44" cy="-70" r="8" fill="${C.glove}"/>
                <g transform="translate(22 -130)"><g data-a="salute"><path d="M0 0 Q24 -8 30 -42" stroke="${C.black}" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="31" cy="-52" r="9" fill="${C.glove}"/><path d="M28 -56 L20 -82 M34 -56 L38 -80 M20 -82 q9 -8 18 2" stroke="#d9d2c6" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="29" cy="-60" r="3" fill="${C.brass}"/></g></g></g>
                <g transform="translate(-44 -70)"><g data-a="lantern"><path d="M0 0 V14 M-9 20 Q0 6 9 20" stroke="#d9a441" stroke-width="3" fill="none"/><rect x="-10" y="20" width="20" height="27" rx="4" fill="#fff0c8" stroke="#7a5a24" stroke-width="3"/>${glow(0, 34, 96, '#ffcf7a', 0.95)}</g></g></g>
            </g></g>`
          + `<g data-a="veil" opacity="0">${glow(430, 560, 760, '#ffe2c0', 0.75, { ry: 240 })}</g>`
          // the end of the last coach: the roof, the gate and everybody at it
          + `<path d="M0 0 H1600 V52 Q800 104 0 52Z" fill="#1c120d"/><path d="M0 54 Q800 106 1600 54" stroke="${C.brass}" stroke-width="5" fill="none" opacity=".7"/><path d="M34 60 V900 M1566 60 V900" stroke="#1c120d" stroke-width="30"/><circle cx="120" cy="104" r="17" fill="#ff4a2e"/>${glow(120, 104, 110, '#ff4a2e', 0.6)}`
          + faces(crew, 7).map((face, i, all) => person(1000 + i * Math.min(124, 580 / all.length), 872 + (i % 2) * 12, 282 + (i % 3) * 14, { face, rim: '#ffd2a0', lit: -1, fill: '#120c0a', flip: true, arm: i === 0 ? 'wave' : 'down', a: i === 0 ? 'reply' : '' })).join('')
          + `<g data-a="jog"><path d="M0 742 H1600" stroke="${C.brass}" stroke-width="13"/><path d="M0 756 H1600" stroke="#7a5a24" stroke-width="4"/><path d="${Array.from({ length: 33 }, (_, i) => `M${i * 50} 750 V900`).join('')}" stroke="#1c120d" stroke-width="9"/><path d="M0 848 H1600" stroke="#1c120d" stroke-width="10"/></g>`,
        moves: [
          ['station', { s: [1.22, 0.9], x: [-30, 40], y: [30, -34] }, 0, 12500, { ease: 'ease-out' }],
          ['light', { o: [0, 0.8] }, 3000, 9500], ['veil', { o: [0, 0, 0.42], when: [0, 0.4, 1] }, 0, 12500], ['halo', { o: [1, 0.3] }, 4000, 8000],
          ['lantern', { r: [34, -34] }, 0, 1250, { loop: 1, alt: 1, ease: 'ease-in-out' }],
          ['salute', { r: [118, 118, -8, 0], when: [0, 0.1, 0.8, 1] }, 4700, 1500, { ease: 'ease-in-out' }],
          ['reply', { r: [150, 150, 10, -10, 10, -6], when: [0, 0.3, 0.55, 0.7, 0.85, 1] }, 6400, 3000, { ease: 'ease-in-out' }],
          ['jog', { y: [0, -3] }, 0, 420, { loop: 1, alt: 1 }],
        ],
        late: [9500, [['man', { o: [1, 0] }, 0, 1600]]],
      },
    ],
  });
})();
