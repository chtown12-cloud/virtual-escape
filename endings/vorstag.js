/* ============================================================
   VORSTAG KEEP — how it ends

   The one story where the thing in the dark is not hungry. It was made, it was
   left, and it has been trying to be a good host. It has only ever seen people
   leave by this road, so it knows that this is when you wave.

   It begins on the roof, with everything as the crew left it. The strike goes
   down their rod, along their three cables and into their winch, and the gears
   turn the way they worked out that the gears would turn.
   ============================================================ */
(function () {
  const { room, shower, falls, bolt, figure, strides, breeze, faces } = ENDING.kit;
  const { n1, some, seeded, rect, face, side, slab, fade, across, glow, lit, dots, inkline, bricks, ridge, crowns, fronds } = ART.paint;

  const DARK = '#0a0a16', AMBER = '#ffc66e', LIT = '#d6d4ff', SEAM = '#131130', ROUND = 'stroke-linecap="round" stroke-linejoin="round"';
  /** Weather: a heap of it with the light along its edge, standing up or (`hang`) hanging down. */
  const heap = (p, s, c, e, seed, dx, base) => `<g transform="translate(${dx} -6)">${crowns(p, s, e, seed, base)}</g>${crowns(p, s, c, seed, base)}`;
  const hang = (p, s, c, e, seed, dx) => `<g transform="scale(1 -1)">${heap(p.map(([x, y]) => [x, -y]), s, c, e, seed, dx, 90)}</g>`;
  const merlons = (x, y, n, w, gap, h, dx, f = '#504c98') => some(n, (i) => slab(rect(x + i * (w + gap), y - h, w, h), dx, -6, LIT, f));
  const wall = (x, y, w, h, fill, seed, row = 30) => face(rect(x, y, w, h), fill) + bricks(x, y, w, h, { row, len: row * 2.2, seam: SEAM, sw: 2.4, seed, pale: LIT, odd: 0.1, pa: 0.16, a: 0.6 });
  const spire = (x, y, w, h, dx) => side([[x - 9, y], [x + w / 2, y - h], [x + w + 9, y]], dx, 0, LIT) + face([[x - 9, y], [x + w / 2, y - h], [x + w + 9, y]], '#241d56');
  const slit = (x, y, s, c = '#ffd98a') => `<path d="M${x - 8 * s} ${y + 17 * s}V${y - 6 * s}Q${x - 8 * s} ${y - 14 * s} ${x} ${y - 19 * s}Q${x + 8 * s} ${y - 14 * s} ${x + 8 * s} ${y - 6 * s}V${y + 17 * s}Z" fill="${c}"/>`;

  /* ---------- 1: the roof ---------- */
  const TIP = [778, 62];
  /** What is over the roof, once the picture tilts up: the top of the clock's tower, and the hole that goes all the way through the storm.
      It lies on the room's own drawing and ends two units into it. (Masked, not clipped: a clip lets the sky through along its edge.) */
  function above() {
    const left = (p, s, c, e, seed) => `<g transform="rotate(90)">${heap(p.map(([x, y]) => [y, -x]), s, c, e, seed, 0, 140)}</g>`, right = (p, s, c, e, seed) => `<g transform="rotate(-90)">${heap(p.map(([x, y]) => [-y, x]), s, c, e, seed, 0, 1740)}</g>`;
    return `<defs>${fade('u-s', [0, '#0b0926'], [1, '#17143f'])}${glow('u-g', '#f4ecff', 0.95)}${glow('u-e', '#c9b4ff', 0.8)}${across('u-t', [0, DARK, 0], [0.4, DARK, 0.08], [1, DARK, 0.62])}<mask id="u-m" maskUnits="userSpaceOnUse" x="-20" y="-470" width="1660" height="480"><path d="M-20 -470H1640V2H-20Z" fill="#fff"/></mask></defs>`
      + `<g mask="url(#u-m)"><path d="M-100 -470H1700V12H-100Z" fill="url(#u-s)"/><ellipse cx="770" cy="-330" rx="300" ry="250" fill="url(#u-e)"/><circle cx="778" cy="70" r="520" fill="url(#u-g)"/><circle cx="778" cy="60" r="250" fill="url(#u-g)"/><path d="M676 -470H876L856 2H700Z" fill="#f4ecff" opacity=".17"/><path d="M728 -470H828L820 2H736Z" fill="#f4ecff" opacity=".235"/>`
      + left([[640, -470], [600, -360], [628, -260], [586, -160], [566, -90], [520, -24], [470, 4]], 44, '#4a3d9a', '#c0a2ee', 5) + right([[1080, 4], [1032, -24], [984, -90], [1000, -180], [944, -270], [972, -370], [930, -470]], 44, '#4a3d9a', '#c0a2ee', 8)
      + left([[500, -470], [526, -360], [480, -260], [520, -160], [500, -70], [540, 0], [540, 12]], 40, '#2c2568', '#a68ee6', 6) + right([[1016, 12], [1016, 0], [1056, -80], [1030, -170], [1086, -270], [1046, -370], [1076, -470]], 40, '#2c2568', '#a68ee6', 9)
      + left([[330, -470], [360, -340], [300, -230], [336, -130], [306, -60], [340, 0], [340, 12]], 34, '#17133f', '#5a4aa6', 4) + right([[1216, 12], [1216, 0], [1250, -70], [1210, -160], [1262, -250], [1216, -350], [1250, -470]], 34, '#17133f', '#5a4aa6', 7)
      + merlons(1226, -156, 5, 52, 34, 42, -5, '#46428c') + side(rect(1238, -142, 380, 150), -14, 0, LIT) + face(rect(1238, -142, 380, 150), '#4f4b98') + bricks(1238, -142, 380, 132, { row: 33, len: 78, seam: SEAM, sw: 2.8, seed: 44, pale: LIT, odd: 0.1, pa: 0.16, a: 0.6 }) + slab(rect(1222, -158, 400, 18), -8, -7, LIT, '#5c58a6') + `<path d="M1238 -142H1618V8H1238Z" fill="url(#u-t)"/></g>`;
  }
  /** The drive gears again, on their own, so that they can turn. The star's was slid out of mesh, and stands still. */
  const TEETH = { crank: 10, sun: -7, moon: 8, bell: -6, crown: -6, key: 5 };
  const gears = () => SCENARIOS.find((s) => s.id === 'vorstag').rooms[3].objects.find((o) => o.id === 'gears').sprite.replace(/<g data-turns.*?<\/g>/, '')
    .replace(/<g data-gear="(\w+)" data-at="([\d.]+) ([\d.]+) [\d.]+"/g, (m, id, x, y) => TEETH[id] ? `<g data-a="g-${id}" style="transform-origin:${x}px ${y}px"` : '<g').replace(/<g data-crank="(\d+) (\d+)"/, '<g data-a="g-crank" style="transform-origin:$1px $2px"');
  /** Current: it runs along a cable, from one end of it to the other. */
  const CABLES = { jars: 'M700 696Q640 760 560 748T440 700L400 652', winch: 'M856 696Q960 768 1100 750T1330 776', clock: 'M1180 758Q1240 740 1240 700V470Q1240 440 1262 424Q1280 408 1276 372' };
  const current = Object.keys(CABLES).map((k) => `<g data-a="run-${k}" stroke-dasharray="150 1200" stroke-dashoffset="150" fill="none" ${ROUND}><path d="${CABLES[k]}" stroke="#b9a8ff" stroke-width="20" opacity=".35"/><path d="${CABLES[k]}" stroke="#fffaff" stroke-width="6"/></g>`).join('');
  const RING = (i) => `M728 ${n1(358.3 + i * 19.87)}Q778 ${n1(380.1 + i * 19.87)} 828 ${n1(358.3 + i * 19.87)}`;
  const lights = () => `<defs>${glow('v-g', '#cfe6ff', 0.95)}${glow('v-j', '#a8dcff', 0.95)}</defs>`
    + some(7, (i) => `<g data-a="ring${i}" opacity="0"><path d="${RING(i)}" fill="none" stroke="#b9c8ff" stroke-width="26" stroke-linecap="round" opacity=".35"/><path d="${RING(i)}" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/></g>`)
    + `<g data-a="coil" opacity="0"><ellipse cx="778" cy="410" rx="210" ry="190" fill="url(#v-g)"/></g><g data-a="tip" opacity="0"><circle cx="${TIP[0]}" cy="${TIP[1] + 10}" r="170" fill="url(#v-g)"/></g>`
    + [208, 280.4, 352.7].map((x, i) => `<g data-a="jar${i}" opacity="0"><circle cx="${x}" cy="542" r="104" fill="url(#v-j)"/><rect x="${x - 19}" y="495" width="38" height="89" fill="#f4fbff"/></g>`).join('')
    + `<g data-a="arcs" opacity="0">${inkline('M722 420l-46 26l-12 -22l-52 40l-22 -20l-70 34l-24 -10l-66 30M724 470l-60 4l-20 28l-66 -14l-26 20l-74 -8', '#e6f2ff', 4.4, ROUND)}${inkline('M722 420l-46 26l-12 -22l-52 40l-22 -20l-70 34l-24 -10l-66 30', '#b9a8ff', 14, `${ROUND} opacity=".3"`)}</g>`
    + current + `<g data-a="dial" opacity="0"><circle cx="1379" cy="275" r="230" fill="url(#v-j)" opacity=".7"/></g>`;
  const STRIKE = [[790, -430], [748, -372], [806, -318], [762, -262], [818, -214], [770, -150], [800, -104], [752, -54], [792, -10], [764, 24], TIP], SECOND = [[720, -430], [752, -360], [700, -300], [744, -236], [716, -176], [776, -118], [744, -66], [786, -20], TIP];
  const strike = () => `<g data-a="b1" opacity="0">${bolt(STRIKE, 13)}${bolt([[806, -318], [872, -280], [850, -240], [918, -196], [902, -160], [950, -120]], 6)}${bolt([[770, -150], [716, -122], [728, -90], [668, -52]], 6)}</g><g data-a="b2" opacity="0">${bolt(SECOND, 9)}${bolt([[744, -236], [676, -210], [690, -176], [624, -140]], 5)}</g>`;
  const crewAt = (crew, most, place, look) => faces(crew, most).map((f, i, all) => { const [x, y, h] = place(i, all.length); return figure(x, y, h, Object.assign({ face: f, kind: i % 3 }, look(i, all.length))); }).join('');

  /* ---------- 2: the gate, and the causeway ---------- */
  const ARCH = 'M392 656V524Q392 414 490 414T588 524V656Z';
  const heavens = (x, y) => `<defs>${fade('s-s', [0, '#100e30'], [0.36, '#352c80'], [0.68, '#8a5fb8'], [1, '#f2a9ae'])}${glow('s-g', '#efe6ff', 0.9)}${glow('s-p', '#ffc0d0', 0.6)}</defs><path d="M-120 -40H1720V700H-120Z" fill="url(#s-s)"/><ellipse cx="1080" cy="560" rx="860" ry="190" fill="url(#s-p)"/><circle cx="${x}" cy="${y}" r="560" fill="url(#s-g)" opacity=".8"/><circle cx="${x}" cy="${y}" r="230" fill="url(#s-g)"/>`;
  const house = (x, y, w, h, on) => face([[x, y], [x, y - h], [x + w / 2, y - h - w * 0.55], [x + w, y - h], [x + w, y]], '#1f1950') + side([[x, y - h], [x + w / 2, y - h - w * 0.55], [x + w, y - h]], 0, -3.4, '#cdb2ee') + (on ? face(rect(x + w * 0.2, y - h * 0.74, w * 0.2, h * 0.42), '#ffd98a') + face(rect(x + w * 0.58, y - h * 0.74, w * 0.2, h * 0.42), on > 1 ? '#ffd98a' : '#3a3180') : '');
  function valley() {
    let b = `<defs>${fade('m-v', [0, '#4a3a86'], [1, '#17133f'])}${glow('m-l', AMBER, 0.75)}${fade('m-r', [0, '#f8c0c4'], [1, '#a878c0'])}</defs>` + ridge(-40, 2120, 508, 120, 120, '#8a64b4', 4, 660) + ridge(-40, 2120, 560, 84, 90, '#5b4496', 8, 680);
    b += `<path d="M-40 700V604Q260 566 560 590T1080 566Q1260 508 1460 512T1840 560L2100 580V700Z" fill="url(#m-v)"/><path d="M1010 604Q1120 586 1190 600T1340 606L1330 634Q1180 622 1010 640Z" fill="url(#m-r)" opacity=".8"/>`;
    b += lit('m-l', 1500, 548, 230) + [[1262, 556, 46, 30, 2], [1318, 540, 40, 28, 1], [1540, 530, 46, 32, 2], [1596, 540, 42, 30, 1], [1648, 552, 50, 32, 2], [1370, 530, 38, 26, 0], [1712, 560, 42, 28, 1]].map((a) => house(...a)).join('');
    // the church, whose clock you set the great one by
    b += side(rect(1440, 420, 44, 112), 5, 0, '#e2c6f2') + face(rect(1440, 420, 44, 112), '#2a2264') + side([[1432, 422], [1462, 312], [1492, 422]], 5, 0, '#e2c6f2') + face([[1432, 422], [1462, 312], [1492, 422]], '#1c1746') + inkline('M1462 314V292M1453 300H1471', '#e2c6f2', 3) + `<circle cx="1462" cy="446" r="17" fill="#1c1746"/><circle cx="1462" cy="446" r="13.500" fill="#ffe9b0"/>${inkline('M1462 446L1466.500 437.500M1462 446L1454.500 450', '#1c1746', 2.6, ROUND)}` + house(1484, 534, 60, 34, 2) + slit(1462, 502, 0.8);
    b += [[1230, 578, 60, 34, 2], [1300, 570, 52, 34, 2], [1364, 566, 48, 30, 1], [1420, 566, 56, 36, 2], [1520, 568, 50, 32, 2], [1580, 574, 58, 36, 1], [1660, 584, 54, 34, 2]].map((a) => house(...a)).join('');
    return b + crowns([[1130, 618], [1240, 590], [1360, 604], [1480, 586], [1620, 602], [1760, 590], [1900, 612], [2110, 600]], 22, '#141036', 6, 700);
  }
  function castle() {
    let b = `<defs>${fade('n-w', [0, '#6a66b4'], [0.5, '#454287'], [1, '#26234f'])}${fade('n-t', [0, '#4f4b98'], [0.55, '#3a3678'], [1, '#211e48'])}${fade('n-c', [0, '#4c4894'], [0.5, '#2a2660'], [1, DARK])}${fade('n-i', [0, '#7a3a34'], [0.45, '#d9803e'], [1, '#ffdc98'])}${fade('n-m', [0, '#7a5cae'], [1, '#2a2460'])}${glow('n-g', AMBER, 0.85)}${glow('n-b', '#efe6ff', 0.95)}${across('n-s', [0, DARK, 0.5], [1, DARK, 0])}</defs>`;
    // the keep behind, with the rod still alight on top of it
    b += lit('n-b', 134, 104, 170) + inkline('M134 232V104', '#131130', 9) + inkline('M136 232V104', LIT, 3) + `<circle cx="134" cy="102" r="8" fill="#fff"/>`;
    b += side(rect(40, 246, 190, 410), 11, 0, LIT) + wall(40, 246, 190, 410, 'url(#n-t)', 5) + slab(rect(28, 236, 216, 15), 9, -6, LIT, '#5c58a6') + merlons(30, 238, 4, 34, 24, 34, 6) + slit(92, 330, 1.3) + slit(172, 330, 1.3) + slit(132, 430, 1.3, '#1a1642');
    b += side(rect(232, 330, 72, 326), 8, 0, LIT) + wall(232, 330, 72, 326, 'url(#n-t)', 12, 24) + spire(232, 332, 72, 128, 7) + inkline('M268 206V180', LIT, 3) + face([[268, 180], [304, 187], [268, 197]], '#a33d58') + slit(268, 390, 1);
    b += side(rect(-40, 400, 90, 260), 8, 0, LIT) + wall(-40, 400, 90, 260, 'url(#n-t)', 9) + merlons(-40, 402, 2, 34, 16, 32, 6);
    // the gatehouse
    b += side(rect(300, 312, 392, 344), 12, 0, LIT) + wall(300, 312, 392, 344, 'url(#n-w)', 3) + slab(rect(290, 300, 416, 16), 10, -7, LIT, '#5c58a6') + merlons(292, 302, 6, 42, 30, 40, 7) + `<path d="M300 316H692V332H300Z" fill="${DARK}" opacity=".3"/>` + slab(rect(300, 362, 392, 9), 8, -4, LIT, '#5c58a6');
    b += slit(342, 440, 1.2) + slit(640, 440, 1.2) + face([[466, 326], [514, 326], [514, 346], [490, 360], [466, 346]], '#a33d58') + inkline('M466 326H514', '#ffb0b8', 3) + `<path d="M478 344q5 -14 15 -12q9 1 9 9q-8 9 -17 7z" fill="#1c1236"/>`;
    b += `<path d="M370 656V524Q370 390 490 390T610 524V656H588V524Q588 414 490 414T392 524V656Z" fill="#8f8ad0"/>` + inkline(some(9, (i) => { const a = (180 + i * 22.5) * Math.PI / 180; return `M${n1(490 + Math.cos(a) * 98)} ${n1(522 + Math.sin(a) * 108)}L${n1(490 + Math.cos(a) * 120)} ${n1(522 + Math.sin(a) * 132)}`; }) + 'M370 566H392M370 610H392M588 566H610M588 610H610', SEAM, 3) + inkline('M610 656V524Q610 390 490 390', LIT, 4);
    b += `<path d="${ARCH}" fill="url(#n-i)"/><path d="M392 656V524Q392 414 490 414Q520 414 540 424Q424 424 424 540V656Z" fill="#5a2c34"/>` + inkline('M424 656V540Q424 424 540 424', '#ffd09a', 3.4) + `<ellipse cx="500" cy="640" rx="96" ry="90" fill="url(#n-g)"/>`;
    // the causeway: the far wall of it and its lamps, the way itself, and what holds it up
    b += face(rect(706, 588, 1960, 50), '#312d6c') + bricks(706, 588, 1960, 50, { row: 25, len: 62, seam: SEAM, sw: 2.2, seed: 7, pale: LIT, odd: 0.1, a: 0.6 }) + slab(rect(706, 580, 1960, 10), 4, -5, LIT, '#5c58a6');
    for (let x = 930; x < 2660; x += 420) b += slab(rect(x - 17, 560, 34, 78), 5, -5, LIT, '#46428c') + lit('n-g', x, 478, 150) + inkline(`M${x} 560V500M${x - 14} 500H${x + 14}`, '#131130', 7) + slab([[x - 14, 466], [x + 14, 466], [x + 8, 452], [x - 8, 452]], 2, -3, '#ffe6a8', '#8a5a2c') + face([[x - 13, 466], [x + 13, 466], [x + 10, 498], [x - 10, 498]], '#fff0c0') + inkline(`M${x} 466V498M${x - 13} 466L${x - 10} 498M${x + 13} 466L${x + 10} 498`, '#5a3420', 2.6);
    b += face(rect(-40, 636, 2720, 24), '#8a86d0') + face(rect(-40, 636, 2720, 7), '#3a3778') + inkline(some(34, (i) => `M${-20 + i * 80} 643l-10 17`), '#5c58a6', 2.4) + `<path d="M-40 636H300V660H-40Z" fill="#26234f"/>` + [[490, 180], [930, 110], [1350, 110], [1770, 110], [2190, 110], [2610, 110]].map(([x, w]) => `<ellipse cx="${x}" cy="651" rx="${w}" ry="9" fill="${AMBER}" opacity=".6"/>`).join('');
    b += face(rect(-40, 660, 2720, 240), 'url(#n-c)') + bricks(-40, 660, 2720, 240, { row: 30, len: 74, seam: SEAM, sw: 2.6, seed: 15, pale: LIT, odd: 0.09, a: 0.5 }) + slab(rect(-40, 660, 2720, 10), 0, -4, '#f4ecff', '#5c58a6');
    for (let x = 220; x < 2700; x += 330) b += `<path d="M${x - 118} 900V850Q${x - 118} 742 ${x} 742T${x + 118} 850V900Z" fill="url(#n-m)"/><path d="M${x - 118} 900V850Q${x - 118} 742 ${x} 742Q${x + 26} 742 ${x + 46} 750Q${x - 84} 756 ${x - 84} 862V900Z" fill="#17143f"/>` + inkline(`M${x - 118} 900V850Q${x - 118} 742 ${x} 742T${x + 118} 850V900`, '#7a76c4', 4);
    return b + `<path d="M-40 -40H240V900H-40Z" fill="url(#n-s)"/>`;
  }
  /** The portcullis: seen through the arch, so it goes up behind the stones. */
  const portcullis = () => `<clipPath id="p-a"><path d="${ARCH}"/></clipPath><g clip-path="url(#p-a)"><g data-a="port">${inkline(some(6, (i) => `M${408 + i * 33} 380V640`) + some(5, (i) => `M384 ${430 + i * 48}H596`), '#0c0916', 10)}${inkline(some(6, (i) => `M${411 + i * 33} 380V636`) + some(5, (i) => `M384 ${426 + i * 48}H596`), '#9a8bd0', 2)}<path d="${some(6, (i) => `M${400 + i * 33} 638h16l-8 20Z`)}" fill="#0c0916"/></g></g>`;
  /** Everybody twice: waiting for the gate, and then running. */
  const RUN = 1780, GO = (i) => 2300 + i * 230, runners = (crew) => faces(crew, 7).map((f, i, all) => {
    const one = (o) => figure(0, 0, 122 + (i % 3) * 7, Object.assign({ face: f, kind: i % 3, rim: '#ffd9a8', scarf: ['#d9695a', '#e0a050', '#58a8a0'][i % 3] }, o));
    return `<g transform="translate(${n1(566 - (i + 0.5) * 152 / all.length)} ${648 - (i % 2) * 5})"><g data-a="out${i}"><ellipse cx="0" cy="1" rx="34" ry="5" fill="${DARK}" opacity=".45"/><g data-a="wait${i}">${one({ arm: ['hold', 'down', 'point'][i % 3] })}</g><g data-a="go${i}" opacity="0">${one({ step: i % 3, pose: 'run' })}</g></g></g>`;
  }).reverse().join('');
  /** A bare tree, close to us. */
  function tree(x, y, h, seed, lean) {
    const r = seeded(seed), d = [[], [], []];
    (function grow(px, py, a, l, k) { const n = 3; let q = `M${n1(px)} ${n1(py)}`; for (let i = 0; i < n; i++) { a += (r() - 0.5) * 0.44; px += Math.cos(a) * l / n; py += Math.sin(a) * l / n; q += `L${n1(px)} ${n1(py)}`; if (k < 2 && i) grow(px, py, a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.5), l * 0.5, k + 1); } d[k].push(q); if (k < 2) { grow(px, py, a - 0.42, l * 0.55, k + 1); grow(px, py, a + 0.42, l * 0.55, k + 1); } })(x, y, -Math.PI / 2 + lean, h, 0);
    return [30, 12, 5].map((w, k) => inkline(d[k].join(''), DARK, w, ROUND)).join('');
  }

  /* ---------- 3: the valley gate ---------- */
  /** The host. It was put together out of whatever there was: one arm longer than the other, a leg that never quite worked, straps it has buckled itself. */
  const BODY = 'M-34 -84L-40 -8L-62 0L-60 8H-18L-14 -70ZM12 -78L22 -20L14 0L16 8H58L56 0L44 -6L40 -84ZM-62 -182Q-46 -210 -4 -208Q40 -208 62 -184Q70 -150 56 -112L66 -44L56 -52L50 -38L38 -50L26 -36L12 -50L-2 -38L-16 -50L-30 -36L-40 -48L-56 -40L-54 -118Q-70 -152 -62 -182ZM-20 -200Q-26 -240 -6 -248Q16 -252 25 -236Q32 -214 22 -196Q4 -186 -20 -200ZM52 -184Q76 -160 74 -120Q74 -92 82 -62Q90 -40 78 -34Q64 -34 60 -58Q52 -96 52 -124Q46 -150 40 -168Z';
  const ARM = 'M12 6Q-18 0 -32 -34Q-42 -62 -40 -92L-22 -96Q-18 -64 -8 -42Q4 -22 16 -14Z', HAND = 'M-13 6Q-20 -16 -14 -24L-20 -46Q-15 -52 -11 -46L-7 -28L-7 -54Q-1 -59 3 -53L2 -28L9 -50Q15 -52 16 -45L11 -22L24 -32Q30 -31 27 -25L13 -6L11 8Z';
  const back = (d) => `<path d="${d}" fill="${LIT}" stroke="${LIT}" stroke-width="6.500" stroke-linejoin="round"/><path d="${d}" fill="#17133f"/>`;
  const him = () => `<g data-a="host">${back(BODY)}<path d="M-50 -176Q-20 -120 44 -84L40 -72Q-30 -108 -60 -166ZM-46 -100Q4 -88 52 -102V-92Q4 -76 -48 -90Z" fill="#4a2f58"/>${inkline('M-50 -176Q-20 -120 44 -84M-46 -100Q4 -88 52 -102', '#c9a0c0', 2.4)}${inkline('M-4 -204Q2 -150 -6 -112M-4 -88Q-6 -80 -6 -58', '#8f8ad0', 3, 'stroke-dasharray="3 9"')}${inkline('M-44 -146q14 7 28 0M56 -128q8 4 14 0M20 -152l22 -8M24 -146l4 -13M34 -150l4 -13', '#8f8ad0', 3, ROUND)}<path d="M8 -168h34v26h-34z" fill="#2c2760"/>`
    + `${slab([[-14, -140], [4, -130], [-4, -114], [-22, -124]], 0, -2, '#fff0c0', '#c9a04a')}${slab(rect(0, -104, 17, 14), 0, -2, '#fff0c0', '#c9a04a')}<path d="M-8 -227h8M10 -227h8" stroke="${AMBER}" stroke-width="5" stroke-linecap="round"/><g transform="translate(-46 -180)"><g data-a="arm">${back(ARM)}<g transform="translate(-31 -92)"><g data-a="hand">${back(HAND)}${inkline('M-13 2q12 6 24 1', '#c9a0c0', 3, 'stroke-dasharray="3 5"')}</g></g><path d="M-37 -80Q-32 -74 -21 -78" stroke="#4a2f58" stroke-width="8" fill="none"/></g></g></g>`;
  const CROWN = [508, 336];
  function keep() {
    let b = `<defs>${fade('c-w', [0, '#4c4894'], [0.6, '#2c2863'], [1, '#191640'])}${fade('c-k', [0, '#5a56a4'], [0.5, '#35316f'], [1, '#1c1946'])}${fade('c-r', [0, '#3a3374'], [1, '#141030'])}${glow('c-g', AMBER, 0.8)}</defs>`;
    b += side([[60, 780], [130, 700], [214, 668], [262, 604], [330, 570], [720, 562], [792, 610], [836, 676], [930, 712], [1060, 790]], 0, -5, '#a49ae0') + face([[60, 780], [130, 700], [214, 668], [262, 604], [330, 570], [720, 562], [792, 610], [836, 676], [930, 712], [1060, 790]], 'url(#c-r)') + inkline('M262 604L300 660L280 740M392 566L372 640L410 720M720 562L700 640L742 700M836 676L800 740', '#57509c', 3, ROUND);
    b += side(rect(312, 430, 78, 150), 6, 0, LIT) + wall(312, 430, 78, 150, 'url(#c-w)', 3, 20) + spire(312, 432, 78, 124, 6) + slit(352, 480, 0.9);
    b += side(rect(656, 446, 72, 130), -6, 0, LIT) + wall(656, 446, 72, 130, 'url(#c-w)', 8, 20) + spire(656, 448, 72, 112, -6) + slit(692, 494, 0.9, '#141036');
    b += wall(286, 508, 470, 76, 'url(#c-w)', 6, 20) + slab(rect(278, 500, 486, 11), 0, -6, LIT, '#5c58a6') + merlons(282, 502, 11, 26, 19, 22, 0);
    b += side(rect(420, 352, 176, 220), 6, 0, LIT) + side(rect(420, 352, 176, 220), -6, 0, LIT) + wall(420, 352, 176, 220, 'url(#c-k)', 4, 22) + lit('c-g', 460, 430, 70) + slit(460, 430, 1.1) + slit(556, 430, 1.1, '#141036') + slit(508, 500, 1.1, '#141036') + `<path d="M478 572V548Q478 524 508 524T538 548V572Z" fill="#0c0a1e"/>`;
    // the way you came down
    b += `<path d="M482 572C496 604 600 600 612 634C622 668 500 684 530 752H594C562 694 680 678 668 632C656 590 552 602 534 572Z" fill="#7a72c4"/>` + inkline('M534 572C552 602 656 590 668 632C680 678 562 694 594 752', LIT, 3, ROUND) + inkline('M482 572C496 604 600 600 612 634C622 668 500 684 530 752', '#a49ae0', 3, ROUND);
    b += inkline('M588 344V176', '#131130', 9) + inkline('M590 344V176', LIT, 3) + `<circle cx="588" cy="172" r="8" fill="#fff"/>`;
    return b;
  }
  const crown = () => slab(rect(408, 342, 200, 15), 0, -7, '#f4ecff', '#5c58a6') + merlons(410, 344, 5, 25, 18, 27, 0, '#46428c');
  function gate() {
    let b = `<defs>${fade('e-p', [0, '#4a4690'], [0.6, '#262358'], [1, '#100e28'])}${fade('e-g', [0, '#2f2a68'], [0.5, '#15122f'], [1, DARK])}${fade('e-r', [0, '#8a80d0'], [1, '#2a2660'])}${fade('e-m', [0, '#8a6ab8', 0], [0.6, '#8a6ab8', 0.55], [1, '#8a6ab8', 0])}</defs><path d="M-60 640H1660V800H-60Z" fill="url(#e-m)"/>`;
    b += crowns([[-60, 726], [60, 700], [180, 716], [300, 736], [420, 744]], 26, '#17133a', 4, 900) + crowns([[720, 744], [860, 722], [1000, 704], [1180, 716], [1340, 690], [1500, 706], [1660, 684]], 28, '#17133a', 9, 900);
    b += `<path d="M-60 900V764Q300 742 560 746T1660 752V900Z" fill="url(#e-g)"/><path d="M-60 764Q300 742 560 746T1660 752" fill="none" stroke="#6a64b4" stroke-width="3"/><path d="M330 900Q470 806 534 747H590Q664 806 840 900Z" fill="url(#e-r)"/><path d="M330 900Q470 806 534 747M590 747Q664 806 840 900" fill="none" stroke="#b8b0f0" stroke-width="3"/>` + inkline('M470 836h60M560 800h44M600 860h80M520 772h30M430 874h50', '#4a4690', 4, ROUND);
    // two posts, and what stands on them; the gates themselves are open, and have been for a good while
    b += [[214, 1], [892, -1]].map(([x, s]) => { const X = (v) => x + s * v, q = (v0, v1) => [Math.min(X(v0), X(v1)), Math.abs(v1 - v0)], [px, pw] = q(-44, 44);
      return `<ellipse cx="${x}" cy="842" rx="86" ry="12" fill="${DARK}" opacity=".7"/>` + side(rect(px, 486, pw, 356), s * 8, 0, LIT) + wall(px, 486, pw, 356, 'url(#e-p)', x) + slab(rect(px - 12, 470, pw + 24, 18), s * 7, -6, LIT, '#5c58a6') + slab(rect(px - 10, 822, pw + 20, 24), s * 7, -5, LIT, '#322e6c')
        + `<g transform="translate(${x} 466) scale(${s} 1)"><g transform="translate(4 -3)" fill="${LIT}"><path d="M-26 0Q-34 -40 -10 -58Q-12 -82 8 -86L30 -76L14 -70Q24 -44 18 0Z"/></g><path d="M-26 0Q-34 -40 -10 -58Q-12 -82 8 -86L30 -76L14 -70Q24 -44 18 0Z" fill="#241f56"/><path d="M-24 -6Q-28 -34 -8 -50M-14 -2Q-16 -26 0 -44" stroke="#57509c" stroke-width="3" fill="none"/><circle cx="8" cy="-76" r="2.600" fill="${AMBER}"/></g>`
        + inkline(some(6, (i) => `M${X(62 + i * 19)} ${512 + i * 13}V${818 + i * 7}`) + `M${X(48)} 536L${X(164)} 606M${X(48)} 792L${X(164)} 838`, '#0c0a1e', 9) + inkline(some(6, (i) => `M${X(62 + i * 19) + s * 3} ${512 + i * 13}V${816 + i * 7}`) + `M${X(48)} 532L${X(164)} 602M${X(48)} 788L${X(164)} 834`, '#8f8ad0', 2) + `<path d="${some(6, (i) => `M${X(62 + i * 19) - 8} ${514 + i * 13}l8 -22l8 22Z`)}" fill="#0c0a1e"/>`; }).join('');
    return b + `<g>${fronds(60, 880, 9, 90, -150, -40, '#0c0a1e', 3)}${fronds(1010, 872, 9, 84, -140, -30, '#0c0a1e', 6)}${fronds(1290, 890, 8, 96, -150, -40, '#0c0a1e', 9)}</g>`;
  }

  const RAIN = { lean: -30, op: 0.5 };
  registerEnding({
    id: 'vorstag', theme: 6900, bed: { rain: 0.2, wind: 0.1 },
    shots: [
      {
        ms: 7000, key: 0.42, fx: 'none',
        say: [[1600, 'The strike takes the rod with a sound like the sky tearing loose.']],
        cues: [[1130, 'open', 'strike'], [2500, 'play', 'arc', { at: -0.3, far: 0.1 }], [3600, 'play', 'gears', { at: 0.35, far: 0.05 }], [4300, 'play', 'thunder', { at: 0.4, far: 0.5 }]], vfx: [[1150, 'shake']],
        art: (crew) => { const roof = room('vorstag', 3);
          return [
            { a: 'roof', y: -460, h: 1360, body: roof.back + above() },
            { a: 'roof', y: -460, h: 1360, body: roof.air + lights() },
            { a: 'roof', x: 1010, y: 390, w: 270, h: 215, body: gears() },
            { a: 'roof', x: 500, y: -440, w: 560, h: 560, body: strike() },
            { a: 'front', body: roof.front + crewAt(crew, 7, (i, n) => [1120 + i * Math.min(88, 420 / n), 862 + (i % 2) * 10, 196 + (i % 3) * 10], (i) => ({ lit: -1, flip: true, arm: i % 2 ? 'down' : 'cover', rim: '#cfe0ff' })) },
            { a: 'flash', body: `<defs>${glow('w-f', '#f4f0ff', 1)}</defs><rect width="1600" height="900" fill="#cfc6ff" opacity=".5"/><ellipse cx="778" cy="300" rx="1100" ry="760" fill="url(#w-f)"/>` },
          ]; },
        moves: [
          ['roof', { y: [0, 292, 292, 0], when: [0, 0.31, 0.42, 1] }, 400, 2500, { ease: 'ease-in-out' }], ['front', { y: [0, 380, 380, 0], when: [0, 0.31, 0.42, 1] }, 400, 2500, { ease: 'ease-in-out' }],
          ['b1', { o: [0, 1, 0.2, 1, 0.55, 0], when: [0, 0.03, 0.22, 0.32, 0.6, 1] }, 1130, 900], ['b2', { o: [0, 1, 0.4, 0], when: [0, 0.06, 0.4, 1] }, 1720, 620],
          ['flash', { o: [0, 0.8, 0.12, 0.4, 0], when: [0, 0.04, 0.3, 0.4, 1] }, 1130, 1500], ['tip', { o: [0, 1, 0.6, 1, 0.5, 0.75] }, 1130, 4200], ['coil', { o: [0, 0.9, 0.5, 0.8, 0.45, 0.7] }, 1700, 4600],
          ...[0, 1, 2, 3, 4, 5, 6].map((i) => ['ring' + i, { o: [0, 1, 0.8] }, 1560 + i * 130, 420]), ['arcs', { o: [0, 1, 0, 1, 0.2, 0.9, 0] }, 2450, 1500],
          ['run-jars', { dash: [150, -420] }, 2350, 900], ['run-winch', { dash: [150, -640] }, 2700, 1100], ['run-clock', { dash: [150, -640] }, 3300, 1000],
          ...[0, 1, 2].map((i) => ['jar' + i, { o: [0, 1, 0.7, 0.85] }, 3150 - i * 160, 900]), ['dial', { o: [0, 0.8, 0.35] }, 4200, 1400],
          ...breeze, ...Object.keys(TEETH).map((g) => ['g-' + g, { r: [0, 0, 360 * 3 / TEETH[g]], when: [0, 0.12, 1] }, 3500, 3900, { ease: 'ease-in' }]),
        ],
      },
      {
        ms: 8600, key: 0.62, fx: 'none',
        say: [[250, 'The portcullis climbs its chains for the first time in forty years.'], [4100, 'You run the causeway in the rain, the village lights swinging up ahead.']],
        cues: [[0, 'open', 'gate'], [1700, 'play', 'chain', { at: -0.6, far: 0.2 }], [3700, 'play', 'thunder', { at: -0.5, far: 0.3 }], [6400, 'play', 'churchbell', { at: 0.7, far: 0.8 }]],
        art: (crew) => [
          { a: 'sky', x: -20, w: 1760, body: heavens(200, 90) + heap([[330, 500], [384, 400], [440, 300], [540, 236], [660, 226], [770, 270], [860, 340], [930, 420], [1000, 500]], 40, '#7c69cc', '#f6d2ee', 3, -8, 500) + heap([[800, 500], [860, 420], [950, 330], [1060, 262], [1180, 240], [1300, 262], [1420, 220], [1560, 236], [1780, 200]], 44, '#6a58ba', '#e6bfee', 5, -8, 500) + `<g data-a="far" opacity="0">${bolt([[1010, 60], [1036, 130], [1004, 146], [1046, 226], [1020, 238], [1050, 330]], 7, { halo: 0 })}</g>` + hang([[-60, 190], [90, 120], [220, 60], [300, 20], [420, 70], [560, 130], [700, 118], [860, 156], [1040, 110], [1220, 150], [1400, 110], [1560, 140], [1780, 120]], 42, '#2c2568', '#a68ee6', 6, 6) + hang([[-60, 120], [60, 60], [160, 10], [460, 10], [640, 74], [820, 60], [1000, 92], [1180, 58], [1380, 84], [1600, 50], [1780, 76]], 36, '#17133f', '#5a4aa6', 4, 5) },
          { a: 'hills', x: -40, w: 2140, body: valley() },
          { a: 'way', x: -40, w: 2720, body: castle() },
          { a: 'way', x: 300, y: 380, w: 2000, h: 300, body: runners(crew) + portcullis() },
          { a: 'near', x: 1420, w: 1920, body: tree(1800, 940, 560, 11, -0.14) + tree(3270, 940, 600, 5, -0.2) + crowns([[1540, 906], [1660, 872], [1800, 852], [1940, 872], [2070, 906]], 26, DARK, 5, 960) + crowns([[3010, 906], [3120, 868], [3240, 850], [3360, 862]], 26, DARK, 7, 960) },
          shower(46, 33, '#e6e2ff', RAIN),
        ],
        moves: [
          ['port', { y: [0, 0, -62, -56, -140, -134, -262, -256], when: [0, 0.1, 0.32, 0.38, 0.6, 0.66, 0.95, 1] }, 300, 2300],
          ['way', { x: [0, 0, -980], when: [0, 0.3, 1] }, 0, 9200, { ease: 'ease-in-out' }], ['hills', { x: [0, 0, -330], when: [0, 0.3, 1] }, 0, 9200, { ease: 'ease-in-out' }], ['sky', { x: [0, 0, -90], when: [0, 0.3, 1] }, 0, 9200, { ease: 'ease-in-out' }], ['near', { x: [0, 0, -1560], when: [0, 0.3, 1] }, 0, 9200, { ease: 'ease-in-out' }],
          ...[0, 1, 2, 3, 4, 5, 6].flatMap((i) => [['out' + i, { x: [0, 0, 16, RUN], y: [-26, -26, 0, 0], s: [0.86, 0.86, 1, 1], when: [0, 0.001, 0.06, 1] }, GO(i), 7000], ['wait' + i, { o: [1, 0] }, GO(i), 1], ['go' + i, { o: [0, 1] }, GO(i), 1]]), ...strides(500), ...breeze,
          ['far', { o: [0, 1, 0.2, 0.9, 0], when: [0, 0.06, 0.3, 0.42, 1] }, 3500, 800], falls(430, RAIN),
        ],
      },
      {
        ms: 11400, key: 0.62, fx: 'none',
        say: [[400, 'At the valley gate you look back once.'], [3500, 'On the tower’s crown, something tall raises one arm. Not reaching. Waving.'], [7800, 'The Baron built it a body. Nobody ever taught it goodbye.']],
        cues: [[300, 'play', 'gust', { at: -0.2, far: 0.4 }], [3200, 'it', 0.35, { at: -0.2 }], [6000, 'play', 'thunder', { at: 0, far: 0.8 }]],
        art: (crew) => [
          { a: 'sky', x: -60, w: 1720, at: [508, 200], body: heavens(508, 170) + heap([[-60, 330], [60, 262], [170, 282], [250, 350], [310, 420], [360, 500], [390, 600]], 44, '#7c69cc', '#f6d2ee', 3, 8, 600) + heap([[630, 600], [660, 500], [720, 410], [800, 330], [900, 250], [1030, 200], [1180, 226], [1330, 170], [1480, 196], [1680, 150]], 46, '#7c69cc', '#f6d2ee', 5, -8, 600) + heap([[720, 620], [800, 520], [880, 440], [1000, 380], [1140, 400], [1290, 340], [1450, 366], [1680, 320]], 42, '#5546a6', '#c0a2ee', 12, -7, 620) + heap([[-60, 440], [50, 390], [150, 420], [230, 490], [290, 620]], 40, '#5546a6', '#c0a2ee', 8, 7, 620) + hang([[-60, 210], [80, 150], [220, 80], [320, 24], [440, 6], [600, 10], [720, 40], [860, 90], [1010, 76], [1190, 120], [1380, 84], [1540, 110], [1680, 90]], 42, '#2c2568', '#a68ee6', 6, 5) + hang([[-60, 110], [60, 70], [170, 14], [860, 10], [980, 40], [1180, 60], [1360, 30], [1680, 54]], 34, '#17133f', '#5a4aa6', 4, 5) + `<path d="M470 0H546L700 640H330Z" fill="url(#s-g)" opacity=".25"/>` + ridge(-60, 1660, 600, 92, 110, '#7a58a8', 6, 760) + ridge(-60, 1660, 646, 60, 84, '#4d3c86', 3, 780) },
          { a: 'storm', body: `<defs>${glow('q-g', '#e6dcff', 0.9)}</defs><circle cx="508" cy="190" r="460" fill="url(#q-g)"/>` + bolt([[196, 40], [222, 112], [190, 128], [232, 206], [204, 220], [236, 300]], 7, { halo: 0 }) + bolt([[1290, 60], [1262, 124], [1296, 136], [1254, 210], [1276, 222], [1250, 290]], 6, { halo: 0 }) },
          { a: 'rise', x: 40, y: 140, w: 1040, h: 660, at: [508, 700], body: keep() },
          { a: 'rise', x: 300, y: 30, w: 420, h: 350, at: [508, 700], body: `<g transform="translate(${CROWN[0]} ${CROWN[1]}) scale(.86)">${him()}</g>${crown()}` },
          { a: 'rise', x: 420, y: 380, w: 180, h: 160, at: [508, 700], body: `<defs>${glow('y-g', AMBER, 0.9)}</defs><g data-a="window" opacity="0">${lit('y-g', 556, 430, 76)}${slit(556, 430, 1.1)}${inkline('M556 411V449M547 430H565', '#5a3420', 2.4)}</g>` },
          { a: 'front', x: -60, w: 1720, at: [560, 760], body: gate() },
          { a: 'front', x: 180, y: 560, w: 760, h: 340, at: [560, 760], body: `<defs>${glow('z-g', '#ffb45e', 0.8)}</defs>` + ((n) => { const gap = Math.min(92, 400 / n), x = 562 - (n - 1) * gap / 2; return `<ellipse class="flick" cx="${x + 40}" cy="774" rx="250" ry="40" fill="url(#z-g)" opacity=".7"/><circle class="flick" cx="${x - 34}" cy="720" r="120" fill="url(#z-g)"/>` + crewAt(crew, 7, (i) => [x + i * gap, 772 + (i % 2) * 11, 160 + (i % 3) * 9], (i) => ({ rim: i > 1 ? LIT : '#ffcf8a', lit: i > 1 ? 1 : -1, arm: i === n - 1 ? 'wave' : i ? 'down' : 'hold', flip: !i, a: i === n - 1 ? 'reply' : '' })) + `<g transform="translate(${n > 1 ? x - 47 : x - 62} ${n > 1 ? 714 : 743})">${inkline('M0 -16V0', '#131130', 4)}${face([[-11, 0], [11, 0], [9, 28], [-9, 28]], '#fff0c0')}${slab([[-12, 0], [12, 0], [6, -10], [-6, -10]], 0, -2, '#ffe6a8', '#8a5a2c')}${inkline('M0 0V28M-11 0L-9 28M11 0L9 28M-11 29H11', '#5a3420', 3)}</g>`; })(faces(crew, 7).length) },
          shower(40, 71, '#e6e2ff', { lean: -22, op: 0.4 }),
        ],
        moves: [
          ['sky', { s: [1.05, 1] }, 0, 11400, { ease: 'ease-out' }], ['rise', { s: [0.9, 1], y: [40, 32] }, 0, 11400, { ease: 'cubic-bezier(.2,.5,.3,1)' }], ['front', { s: [1.1, 1], y: [10, 0] }, 0, 11400, { ease: 'cubic-bezier(.2,.5,.3,1)' }],
          ['arm', { r: [-138, -138, 14, 0], when: [0, 0.4, 0.86, 1] }, 1500, 3600, { ease: 'ease-in-out' }], ['hand', { r: [-22, 24] }, 5000, 1150, { loop: 1, alt: 1, ease: 'ease-in-out' }], ['host', { r: [-1.2, 1.2] }, 0, 3900, { loop: 1, alt: 1, ease: 'ease-in-out' }],
          ...breeze, ['reply', { r: [150, 150, 20, -14, 20, -14, 14], when: [0, 0.3, 0.5, 0.62, 0.74, 0.87, 1] }, 5000, 3600, { ease: 'ease-in-out' }],
          ['storm', { o: [0, 0, 0.9, 0.2, 0.7, 0, 0], when: [0, 0.3, 0.308, 0.33, 0.342, 0.4, 1] }, 0, 14600, { loop: 1 }], falls(480, { lean: -22 }),
        ],
        late: [8000, [['window', { o: [0, 1, 0.8, 1] }, 0, 900]]],
      },
    ],
  });
})();
