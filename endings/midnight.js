/* ============================================================
   THE MIDNIGHT SPECIAL — how it ends

   Off the dead line and on to a living one, and dawn. The Conductor stays
   behind with the station that is not on the map. The accounts are square, and
   it is a very old-fashioned railway: it salutes.
   ============================================================ */
(function () {
  const { room, faces, figure, breeze, seeded, span, soft, mix, mist } = ENDING.kit;
  const { n1, some, rect, arc, line, face, side, slab, fade, across, glow, dots, inkline, bricks, ridge, crowns, stars, fronds } = ART.paint;
  const { CAB, him, lantern, grip, guest, ticketCard, GHOST_TIME } = SCENARIOS.find((s) => s.id === 'midnight').kit;

  const DARK = '#0a0716', GILT = '#d9a94e', LAMP = '#ffc56a', CREAM = '#f3e6c6', FIRE = '#ff9a4e', MOON = '#c9b8ff', ROUND = 'stroke-linecap="round" stroke-linejoin="round"';
  const n2 = (v) => +v.toFixed(3), wide = (fill, more = '') => `<path d="M-20 -20H1620V920H-20Z" fill="${fill}"${more}/>`;

  /* ---------- 1: the footplate ----------
     It is the ground that leaves. `come` is how far she has got, in telegraph poles. */
  const LONG = 5200, come = (ms) => ms < 1150 ? 0 : 0.64 * ((ms - 1150) / 1000) ** 2, by = (f) => span(66, (u) => +f(come(u * LONG)).toFixed(3)), POLE = CAB.along(1.2);
  const far = (k) => (g) => CAB.along(Math.max(0.7, 1.2 + k - g));
  const past = (x, g, more = {}) => ({ x: by((v) => x * Math.min(1.5, v * g)), s: by((v) => 1 + 0.22 * Math.min(1.5, v * g)), ...more });
  /** Whatever stands beside the line, as the light of the fire catches it. */
  const post = (j) => ({ a: 'post' + j, x: 1000, y: 40, w: 200, h: 800, body: `<defs>${across('po-a', [0, DARK, 0], [0.5, DARK, 0.6], [1, DARK, 0])}</defs>${face(rect(1010, 40, 180, 760), 'url(#po-a)')}` + face(j % 3 === 2 ? rect(1078, 560, 44, 240) : rect(1088, 60, 24, 740), '#150c26') + face(j % 3 === 2 ? rect(1040, 520, 120, 60) : rect(1036, 110, 128, 16), '#150c26') + inkline(j % 3 === 2 ? 'M1041 580V521H1160' : 'M1089 800V60M1036 110H1164', '#ff9a78', 4) });

  /** Who is on it: the first of them has the whistle, and the rest have the best places by the fire. */
  const somebody = (a, x, y, h, o) => ({ a, x: x - h * 0.44, y: y - h * 1.12, w: h * 0.88, h: h * 1.16, body: figure(x, y, h, { fill: '#120a1c', scarf: '#a03c4c', ...o }) });
  /** Everybody else, side by side from x0 to x1. When that is a crowd, every other one of them stands a step behind. */
  const beside = (who, x0, x1, h, f) => { const n = who.length, gap = n > 1 ? (x1 - x0) / (n - 1) : 0, two = n > 1 && gap < h * 0.32;
    return who.map((face, i) => { const back = two && i % 2 === 0, k = h * (back ? 0.88 : 1) * (1 + ((i * 7) % 3 - 1) * 0.03); return [back ? 0 : 1, f(face, n > 1 ? x0 + gap * i : (x0 + x1) / 2, k, i, back ? h * 0.25 : 0)]; }).sort((p, q) => p[0] - q[0]).map((p) => p[1]); };
  const aboard = (crew) => { const [first, ...rest] = faces(crew, 8); return [somebody('up0', 226, 930, 400, { face: first, flip: 1, rim: '#ffb070', arm: 'wave', a: 'pull' }), ...beside(rest, 408, 1010, 344, (face, x, h, i, up) => somebody('up' + (1 + i % 3), x, 688 + 0.83 * h - up, h, { face, kind: (i + 1) % 3, lit: x < 560 ? 1 : -1, rim: '#ffb070' }))]; };

  /* ---------- 2: the junction ----------
     Everything stands on lines that meet at V. (X, s) is how far to the side of you it
     is and how large it looks; at s 1 the engine is 430 high. */
  const V = [620, 420], swing = (s) => soft((s - 0.27) / 0.66), lineX = (s) => mix(-150, 250, swing(s)), on = (X, s, up = 0) => [V[0] + X * s, V[1] + (158 - up) * s];
  function track(X, rail, bed, tie) {
    const S = []; for (let s = 0.02; s < 3.4; s *= 1.08) S.push(s);
    const strip = (a, b, c) => face([...S.map((s) => on(X(s) + a, s)), ...S.map((s) => on(X(s) + b, s)).reverse()], c); let d = '';
    for (let z = 0.3; z < 3; z += 0.07) { const s = 1 / z, [l, y] = on(X(s) - 126, s), [r] = on(X(s) + 126, s); d += `M${n1(l)} ${n1(y - 8 * s)}H${n1(r)}V${n1(y + 7 * s)}H${n1(l)}Z`; }
    return strip(-200, 200, bed) + `<path d="${d}" fill="${tie}"/>` + strip(-81, -69, DARK) + strip(69, 81, DARK) + strip(-80, -72, rail) + strip(70, 78, rail);
  }
  /** Somewhere along the train: F of a point on the front of it is that point, f times as large, further down the same line. */
  const F = (x, y, f) => [f * (x + 250) - 250, f * (y + 158) - 158], wall = (x, top, foot, a, b) => [F(x, top, a), F(x, top, b), F(x, foot, b), F(x, foot, a)];
  const between = (a, b, k) => 1 / mix(1 / a, 1 / b, k);
  /** The rest of her, going back into the dark; the first of the crew has the regulator, and everybody else has their head out of a window. */
  function rest(crew) {
    const who = faces(crew, 8), head = (f, x, y, q, size) => { const [X, Y] = F(x, y, q).map(n1), k = size * q; return f ? `<text x="${X}" y="${n1(Y + k * 0.35)}" font-size="${n1(k)}" text-anchor="middle">${f}</text>` : `<circle cx="${X}" cy="${Y}" r="${n1(k * 0.36)}" fill="#1c1028"/><path d="M${n1(X - k * 0.5)} ${n1(Y - k * 0.2)}Q${X} ${n1(Y - k * 0.34)} ${n1(X + k * 0.42)} ${n1(Y - k * 0.2)}L${n1(X + k * 0.24)} ${n1(Y - k * 0.56)}H${n1(X - k * 0.24)}Z" fill="#1c1028"/>`; };
    let b = `<defs>${fade('re-c', [0, '#a8404c'], [0.6, '#6a2546'], [1, '#2a1030'])}${fade('re-b', [0, '#6a58a0'], [0.4, '#3a2c62'], [1, '#120b22'])}${glow('re-g', LAMP, 0.5)}${glow('re-f', FIRE, 0.95)}</defs>`;
    [[0.126, 0.104], [0.162, 0.13], [0.23, 0.166], [0.385, 0.236]].forEach(([p, q], i) => {
      b += face(wall(-140, -352, -58, p, q), 'url(#re-c)') + face(wall(-140, -366, -338, p, q), '#241236') + inkline(line(wall(-140, -366, 0, p, q).slice(0, 2)), '#e8b8c8', 1 + i * 0.6) + face(wall(-140, -58, -12, p, q), DARK) + inkline(line(wall(-140, -176, 0, p, q).slice(0, 2)), '#e0b060', 0.6 + i * 0.4);
      const n = 7; b += `<path d="${some(n, (j) => line(wall(-140, -310, -200, between(p, q, (j + 0.18) / n), between(p, q, (j + 0.82) / n))) + 'Z')}" fill="#ffdc90"/>`;
      const [x, y] = F(-140, -250, between(p, q, 0.4)); b += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(150 * p)}" ry="${n1(190 * p)}" fill="url(#re-g)"/>`;
      if (i === 3) { const [l, t] = F(-140, -366, p), [r, u] = F(140, -58, p); b += face(rect(l, t, r - l, u - t), '#2a1236') + inkline(`M${n1(l)} ${n1(u)}V${n1(t)}H${n1(r)}`, '#e8b8c8', 2.4); }
      const seat = who.slice(1).map((f, j) => [f, j]).filter(([, j]) => (j > 4 ? 2 : 3) === i); b += seat.reverse().map(([f, j]) => head(f, -160, -262, between(p, q, ((j % 5) + 0.5) / (i === 3 ? 5.4 : 3)), 84)).join('');
    });
    // coal, and the cab with the fire in it
    b += face([F(-132, -246, 0.49), F(-90, -284, 0.48), F(-60, -270, 0.46), F(-100, -290, 0.43), F(-132, -250, 0.398), F(-132, -70, 0.398), F(-132, -70, 0.49)], '#1a1030') + inkline(line([F(-132, -70, 0.49), F(-132, -246, 0.49), F(-90, -284, 0.48), F(-60, -270, 0.46), F(-100, -290, 0.43), F(-132, -250, 0.398)]), MOON, 2.4);
    b += face(wall(-152, -392, -120, 0.57, 0.5), '#3a2c62') + face(wall(-152, -340, -226, 0.553, 0.514), '#ffb45e') + face([F(-152, -120, 0.57), F(-152, -388, 0.57), F(-100, -418, 0.57), F(20, -430, 0.57), F(20, -120, 0.57)], '#1d1434') + inkline(line([F(-152, -120, 0.57), F(-152, -388, 0.57), F(-100, -418, 0.57), F(20, -430, 0.57)]), MOON, 3.4) + inkline(line([F(-152, -388, 0.57), F(-152, -388, 0.5)]), MOON, 3);
    { const [x, y] = F(-122, -330, 0.57); b += `<circle cx="${n1(x)}" cy="${n1(y)}" r="44" fill="url(#re-f)" opacity=".6"/><path d="M${n1(x - 12)} ${n1(y + 24)}V${n1(y)}a12 12 0 0 1 24 0V${n1(y + 24)}Z" fill="#ffc070"/>`; }
    b += head(who[0], -190, -292, 0.532, 104);
    // wheels under the running plate, and the boiler over it, in its bands
    b += face(wall(-110, -150, -6, 1, 0.57), DARK) + [0.71, 0.8, 0.9].map((f) => { const [x, y] = F(-100, -62, f).map(n1); return `<ellipse cx="${x}" cy="${y}" rx="${n1(15 * f)}" ry="${n1(60 * f)}" fill="#3a1830"/><ellipse cx="${x}" cy="${y}" rx="${n1(15 * f)}" ry="${n1(60 * f)}" fill="none" stroke="#ff9a78" stroke-width="3.400"/><ellipse cx="${x}" cy="${y}" rx="4" ry="${n1(15 * f)}" fill="#ffb08a"/>`; }).join('') + inkline(line([F(-112, -44, 0.92), F(-112, -44, 0.69)]), '#f0d8d0', 6, ROUND);
    b += face([F(-76, -320, 1), F(-76, -320, 0.57), F(-15, -127, 0.57), F(-15, -127, 1)], 'url(#re-b)') + `<path d="M${line(arc(...F(0, -238, 0.57), 63.8, 63.8, 97, 227, 12)).slice(1)}Z" fill="#3a2c62"/>`;
    b += [0.63, 0.72, 0.82, 0.92].map((f) => inkline(line(arc(...F(0, -238, f), 112 * f, 112 * f, 100, 226, 12)), f === 0.72 ? GILT : '#120b22', f === 0.72 ? 5 : 4)).join('') + inkline(line([F(-76, -320, 1), F(-76, -320, 0.57)]), MOON, 5) + inkline(line([F(-106, -270, 0.98), F(-106, -270, 0.58)]), GILT, 3);
    { const [x, y] = F(-6, -352, 0.76); b += `<path d="M${n1(x - 25)} ${n1(y + 18)}V${n1(y - 6)}a24 24 0 0 1 48 0V${n1(y + 22)}Z" fill="${GILT}"/><path d="M${n1(x - 24)} ${n1(y + 16)}V${n1(y - 6)}a23 23 0 0 1 20 -22" fill="none" stroke="#fff0c0" stroke-width="4"/>`; }
    return b + face([F(-160, -156, 1), F(-160, -156, 0.57), F(-160, -144, 0.57), F(-160, -144, 1)], '#1d1434') + inkline(line([F(-160, -156, 1), F(-160, -156, 0.57)]), MOON, 4);
  }
  /** The front of her. */
  function nose() {
    const ring = (x, y, r, a, z, c, w) => inkline(line(arc(x, y, r, r, a, z, 14)), c, w, ROUND);
    let b = `<defs>${fade('no-a', [0, '#5a4a8c'], [0.45, '#2c2050'], [1, '#100a1e'])}${fade('no-d', [0, '#6a589c'], [0.5, '#382a60'], [1, '#1a1132'])}${fade('no-r', [0, '#f0604a'], [1, '#7a1e38'])}${fade('no-s', [0, '#d8ccf0'], [0.5, '#7a6a9c'], [1, '#241a3c'])}${glow('no-l', '#ffe6a8', 0.95)}</defs>`;
    b += [-1, 1].map((k) => face(rect(k * 75 - 12, -66, 24, 66), '#1a1230') + inkline(`M${k * 75 - 12} -64V0`, '#ffcf98', 3) + `<path d="M${k * 128 - 36} -128a12 12 0 0 1 12 -12h48a12 12 0 0 1 12 12v66a12 12 0 0 1 -12 12h-48a12 12 0 0 1 -12 -12z" fill="url(#no-a)"/>` + `<circle cx="${k * 128}" cy="-94" r="28" fill="url(#no-s)"/><circle cx="${k * 128}" cy="-94" r="19" fill="#2c2050"/>` + ring(k * 128, -94, 28, 150, 290, '#fff', 3)).join('');
    b += face([[-74, -160], [74, -160], [96, -112], [-96, -112]], '#120b22') + slab(rect(-162, -156, 324, 11), 0, -4, MOON, '#1d1434');
    b += face([[-28, -340], [-23, -396], [-37, -412], [-37, -426], [37, -426], [37, -412], [23, -396], [28, -340]], '#1d1434') + inkline('M-28 -340L-23 -396L-37 -412V-426H37', MOON, 4);
    b += `<circle cy="-238" r="116" fill="${DARK}"/><circle cy="-238" r="111" fill="url(#no-a)"/>` + dots(arc(0, -238, 99, 99, 0, 345, 23), 3.2, DARK) + `<circle cy="-238" r="87" fill="${DARK}"/><circle cy="-238" r="83" fill="url(#no-d)"/>` + ring(0, -238, 111, 172, 306, MOON, 6) + ring(0, -238, 83, 180, 300, '#8a78c0', 3);
    b += [-264, -222].map((y) => slab(rect(-88, y, 66, 11), 0, -2.500, '#b8a8e8', '#1d1434')).join('') + inkline('M0 -238L30 -262M0 -238L36 -224', DARK, 11, ROUND) + inkline('M0 -238L30 -262M0 -238L36 -224', GILT, 6, ROUND) + `<circle cy="-238" r="13" fill="${GILT}"/><circle cx="-3" cy="-241" r="5" fill="#fff0c0"/>` + slab(rect(-34, -198, 68, 25), 0, -3, '#fff0c0', '#8a2a3a') + ART.words(0, -179, '1927', { size: 20, face: 'num', fill: '#fff0c0', weight: 700 });
    // the beam across the front, buffers and a hook on it, and a lamp at either end
    b += slab(rect(-156, -120, 312, 44), 0, -5, '#ffc0a8', 'url(#no-r)') + inkline('M-70 -120V-76M70 -120V-76', '#5a1428', 3) + dots([[-146, -110], [-146, -86], [146, -110], [146, -86], [-56, -110], [-56, -86], [56, -110], [56, -86]], 3, '#5a1428') + [-1, 1].map((k) => `<circle cx="${k * 104 + 4}" cy="-94" r="29" fill="${DARK}"/><circle cx="${k * 104}" cy="-97" r="28" fill="url(#no-s)"/>` + ring(k * 104, -97, 27, 170, 300, '#fff', 3)).join('');
    b += inkline('M0 -104V-88Q0 -78 -10 -80M0 -78V-60a9 12 0 1 0 .1 0M0 -44a9 12 0 1 0 .1 0', DARK, 9, ROUND) + inkline('M0 -104V-88Q0 -78 -10 -80M0 -78V-60a9 12 0 1 0 .1 0M0 -44a9 12 0 1 0 .1 0', '#a898c8', 4, ROUND);
    b += [-1, 1].map((k) => slab(rect(k * 142 - 10, -146, 20, 24), 0, -3, '#fff0c0', '#2c2050') + `<circle cx="${k * 142}" cy="-133" r="7" fill="#fff6dc"/><circle cx="${k * 142}" cy="-133" r="30" fill="url(#no-l)"/>`).join('');
    return b + slab([[-30, -330], [-30, -372], [-20, -384], [20, -384], [30, -372], [30, -330]], 0, -4, MOON, '#2c2050') + `<circle cy="-356" r="25" fill="${GILT}"/><circle cy="-356" r="20" fill="#fffdf0"/>`;
  }
  /** What she is burning, lit from under. */
  const smoke = () => [0.34, 0.4, 0.47, 0.55, 0.64, 0.74, 0.86, 1].map((f, i, all) => { const k = i / (all.length - 1), r = (118 - 70 * k) * f, up = 540 - 70 * k, [x, y] = F(-6 - (i % 2) * 20, -up, f), puff = (dx, dy, q, c, o) => `<circle cx="${n1(x + dx * r)}" cy="${n1(y + dy * r)}" r="${n1(r * q)}" fill="${c}" opacity="${n1(o * 10) / 10}"/>`;
    return puff(-0.5, -0.5, 0.86, '#8a78b8', 0.3 + k * 0.5) + puff(0.55, -0.3, 0.8, '#a88cc0', 0.3 + k * 0.5) + puff(0, 0, 1, '#c8a0bc', 0.4 + k * 0.5) + puff(-0.1, 0.5, 0.66, '#f0a890', 0.3 + k * 0.6); }).join('');
  const sparks = (n, seed) => { const r = seeded(seed); return some(n, () => { const k = r() < 0.5 ? -1 : 1, a = (200 + r() * 140) * Math.PI / 180, l = 24 + r() * 150, x = k * 75 + Math.cos(a) * l * 0.4, y = -4 + Math.sin(a) * l * 0.4; return inkline(`M${n1(x)} ${n1(y)}l${n1(Math.cos(a) * l * 0.5)} ${n1(Math.sin(a) * l * 0.5)}`, r() < 0.5 ? '#ffe6a8' : '#ff9a3c', n1(2 + r() * 4), ROUND); }); };
  /** Where she is, so long after the picture begins. */
  const S2 = 4900, size = (u) => 0.2 * Math.exp(2.62 * u), ride = (f) => span(70, (u) => +f(size(u), u).toFixed(3)), HOME = [800, 640];
  lean = [0, 0, -1, -4, -8, -7, -5, -6, -3, 1, 3, 1, -1, 0.4, 0, 0, 0], at = (l, u) => { const k = u * (l.length - 1), i = Math.min(l.length - 2, Math.floor(k)); return mix(l[i], l[i + 1], soft(k - i)); };
  const goes = (more = {}) => ({ x: ride((s) => on(lineX(s), s)[0] - HOME[0]), y: ride((s) => on(0, s)[1] - HOME[1]), r: ride((s, u) => at(lean, u)), s: ride((s) => s), ...more });
  const her = (a, x, y, w, h, body) => ({ a, x: HOME[0] + x, y: HOME[1] + y, w, h, at: HOME, body: `<g transform="translate(${HOME})">${body}</g>` });
  /** The signal in the fork: one arm for each road. */
  const fork = () => { const post = inkline('M640 584V206M592 258H690M592 258V196M690 258V196M592 258L640 306L690 258', '#120b22', 9, ROUND) + inkline('M636 584V262M588 254V196M686 254V196M588 253H690', MOON, 2.4), arm = (x, c, d, more) => `<g${more}>${slab(d < 0 ? rect(x - 62, 194, 62, 17) : rect(x, 194, 62, 17), 0, -3, '#ffe0d0', c)}${face(rect(x + d * 46 - 5, 194, 10, 17), '#fff')}</g>`;
    return `<defs>${glow('fo-r', '#ff4a3a', 0.95)}${glow('fo-g', '#4affa0', 0.95)}</defs>` + post + arm(592, '#d8402e', -1, '') + arm(690, '#d8402e', 1, ' data-a="drop" style="transform-origin:690px 202px"') + `<circle cx="592" cy="226" r="62" fill="url(#fo-r)"/><circle cx="592" cy="226" r="8" fill="#ffd8d0"/><circle cx="690" cy="226" r="62" fill="url(#fo-g)"/><circle cx="690" cy="226" r="8" fill="#dcffec"/>`; };

  /* ---------- 3: dawn ----------
     The whole of her at last, from the side: her buffers are at 0,0 and the rest of her is to the left of them. */
  const T3 = 5600, RAIL = 624, BIG = 1.22, nose3 = (ms) => 190 + 0.214 * ms, SUN = '#ffd29a', TURN = 2 * Math.PI * 27 * BIG / 0.214;
  const spokes = (r, n, c) => some(n, (i) => { const a = i * 2 * Math.PI / n; return `M0 0L${n1(Math.cos(a) * r)} ${n1(Math.sin(a) * r)}`; });
  const wheel = (x, r) => `<circle cx="${x}" cy="${-r}" r="${r}" fill="#0d0818"/><circle cx="${x}" cy="${-r}" r="${n1(r * 0.8)}" fill="none" stroke="#6a3a5c" stroke-width="2"/><circle cx="${x}" cy="${-r}" r="2.500" fill="#a86a7c"/>`;
  const coach = (x, seats) => { const l = 322; let b = face(rect(x - l + 6, -42, l - 12, 12), '#0d0818') + [22, 56, l - 56, l - 22].map((d) => wheel(x - d, 13)).join('') + face(rect(x - l + 14, -30, 50, 12), '#160c22') + face(rect(x - 64, -30, 50, 12), '#160c22') + face(rect(x - l, -118, l, 80), 'url(#sp-c)') + `<path d="M${x - l - 4} -116Q${x - l + 4} -130 ${x - l + 26} -131H${x - 26}Q${x - 4} -130 ${x + 4} -116Z" fill="#1d1030"/>` + face(rect(x - l, -57, l, 3), GILT) + face(rect(x - l, -108, l, 2), GILT, 'opacity=".6"');
    seats.forEach((f, i) => { const X = x - 42 - i * 47.500; b += face(rect(X - 18, -103, 36, 41), '#1d1030') + face(rect(X - 15.500, -100.500, 31, 36), 'url(#sp-w)') + (f === undefined ? '' : f ? `<text x="${n1(X)}" y="-70" font-size="33" text-anchor="middle">${f}</text>` : `<path d="M${n1(X - 12)} -64Q${n1(X - 12)} -76 ${n1(X)} -77T${n1(X + 12)} -64Z" fill="#2a1434"/><circle cx="${n1(X)}" cy="-84" r="7" fill="#2a1434"/>`); });
    return b; };
  function special(crew) {
    const who = faces(crew, 11), seat = (n) => Array.from({ length: 6 }, (_, i) => who[1 + n * 6 + i]);
    let b = `<defs>${fade('sp-c', [0, '#9a3a50'], [0.5, '#6a2348'], [1, '#2c1132'])}${fade('sp-w', [0, '#fff0b8'], [1, '#ffc070'])}${fade('sp-b', [0, '#7a68a8'], [0.3, '#40306a'], [1, '#150d26'])}${glow('sp-t', '#ff5a4a', 0.9)}</defs>`;
    // the platform at the back of her, and three coaches
    b += face(rect(-1486, -42, 60, 8), '#0d0818') + `<path d="M-1484 -120H-1420V-131H-1470Z" fill="#1d1030"/>` + inkline('M-1482 -118V-42M-1482 -78H-1426M-1470 -78V-42M-1458 -78V-42M-1446 -78V-42M-1434 -78V-42', '#c08a5c', 2.4) + `<circle cx="-1484" cy="-58" r="26" fill="url(#sp-t)"/><circle cx="-1484" cy="-58" r="4.500" fill="#ffd0c4"/>`;
    b += [2, 1, 0].map((i) => coach(-438 - i * 330, seat(i))).join('') + face(rect(-1434, -46, 1010, 5), '#160c22');
    // the tender, and what is left of the coal
    b += wheel(-352, 15) + wheel(-400, 15) + face([[-424, -98], [-404, -112], [-380, -108], [-356, -118], [-334, -100], [-334, -92], [-424, -92]], '#120a1e') + face([[-428, -98], [-324, -98], [-328, -34], [-428, -34]], 'url(#sp-b)') + inkline('M-420 -88H-334V-44H-420Z', GILT, 1.6, 'opacity=".8"') + face(rect(-430, -36, 120, 6), '#0d0818');
    // the engine
    b += wheel(-290, 15) + wheel(-34, 13) + wheel(-70, 13) + face(rect(-306, -44, 298, 14), '#0d0818') + face([[-318, -146], [-240, -146], [-240, -40], [-306, -40], [-306, -84], [-318, -90]], 'url(#sp-b)') + face([[-328, -146], [-322, -154], [-236, -154], [-228, -146]], '#1d1030') + face(rect(-304, -132, 44, 42), '#1d1030') + face(rect(-301, -129, 38, 36), '#ffb45e') + (who[0] ? `<text x="-282" y="-97" font-size="37" text-anchor="middle">${who[0]}</text>` : `<path d="M-296 -93Q-296 -106 -282 -107T-268 -93Z" fill="#2a1434"/><circle cx="-282" cy="-115" r="8" fill="#2a1434"/><path d="M-294 -119H-268L-274 -128H-290Z" fill="#2a1434"/>`);
    b += face([[-240, -120], [-150, -114], [-66, -114], [-66, -52], [-240, -52]], 'url(#sp-b)') + face(rect(-70, -117, 46, 68), '#1d1434') + `<path d="M-24 -117Q-12 -112 -12 -83T-24 -49Z" fill="#2c2050"/>` + inkline('M-112 -114V-52M-156 -114V-52M-200 -117V-52', '#120b22', 2.4) + inkline('M-90 -114V-52', GILT, 3) + inkline('M-236 -100H-70', GILT, 1.8);
    b += face([[-56, -114], [-53, -146], [-60, -152], [-60, -158], [-32, -158], [-32, -152], [-39, -146], [-36, -114]], '#1d1434') + `<path d="M-152 -112V-124a15 15 0 0 1 30 0V-112Z" fill="${GILT}"/><path d="M-206 -118V-128H-194V-118ZM-222 -119V-134H-217V-119Z" fill="${GILT}"/>` + face(rect(-86, -46, 46, 26), '#40306a') + face(rect(-244, -48, 236, 5), '#a8404c') + face(rect(-14, -48, 9, 24), '#c8483c') + face(rect(-6, -42, 8, 10), '#8a7ab0');
    return b + face(rect(-36, -134, 16, 20), '#2c2050') + `<circle cx="-18" cy="-124" r="7.500" fill="#fffdf0"/>`;
  }
  /** Her lamp, for as long as there is any use for it. */
  const headlight = () => `<defs>${glow('he-l', '#fff0c4', 0.95)}${across('he-r', [0, '#fff0c4', 0.62], [1, '#fff0c4', 0])}</defs><path d="M-16 -127L420 -196V-58L-16 -121Z" fill="url(#he-r)"/><circle cx="-18" cy="-124" r="46" fill="url(#he-l)"/>`;
  /** Where the sun has got to on her: along the top of everything, and down the front. */
  const morning = () => [0, 1, 2].map((i) => inkline(`M${-756 - i * 330} -118Q${-750 - i * 330} -131 ${-734 - i * 330} -132H${-466 - i * 330}Q${-444 - i * 330} -131 ${-436 - i * 330} -117V-40`, SUN, 3, ROUND)).join('') + inkline('M-324 -98H-424L-404 -112L-380 -108L-356 -118L-334 -101M-328 -147L-322 -155H-236L-228 -147M-239 -121L-150 -115H-126M-60 -152V-159H-32M-39 -146L-36 -118H-25Q-11 -112 -11 -83T-24 -48M-148 -128a15 15 0 0 1 24 0M-20 -44H-5', SUN, 3, ROUND);
  const drivers = () => `<g transform="scale(${BIG})">` + [-112, -170, -228].map((x) => `<g transform="translate(${x} -27)"><circle r="27" fill="#0d0818"/><g data-a="turn"><path d="${spokes(24, 10)}" stroke="#b0506a" stroke-width="3.400"/><path d="M-20 13A24 24 0 0 0 20 13Z" fill="#7a2a48"/></g><circle r="24" fill="none" stroke="#b0506a" stroke-width="3.600"/><path d="M8 -25A26 26 0 0 1 25 -6" fill="none" stroke="${SUN}" stroke-width="2.600"/><circle r="6" fill="#d8909a"/></g>`).join('') + `<g transform="translate(0 -27)"><g data-a="rod">${inkline('M-228 0H-112', '#0d0818', 8, ROUND) + inkline('M-228 -.5H-112', '#e8d8e8', 4, ROUND) + dots([[-228, 0], [-170, 0], [-112, 0]], 4, '#c8a8c0')}</g></g></g>`;
  /** One breath of smoke, with the sun coming through one side of it. */
  const breath = (seed) => { const r = seeded(seed + 3), b = Array.from({ length: 6 }, (_, i) => [(r() - 0.5) * 84, (r() - 0.5) * 60, 26 + r() * 20]); return [['#b06a8c', -7, 7, 1], ['#e8a098', 0, 0, 0.94], ['#ffdcb8', 8, -8, 0.74]].map(([c, dx, dy, q]) => b.map(([x, y, k]) => `<circle cx="${n1(100 + x + dx)}" cy="${n1(100 + y + dy)}" r="${n1(k * q)}" fill="${c}"/>`).join('')).join(''); };
  const firs = (x0, x1, y, h, step, fill, seed, base = 940) => { const r = seeded(seed); let d = `M${x0} ${base}V${y}`; for (let x = x0; x < x1; x += step * (0.7 + r() * 0.6)) { const k = h * (0.6 + r() * 0.7), w = k * 0.2, g = y + (r() - 0.5) * h * 0.3; d += `L${n1(x)} ${n1(g)}` + some(4, (i) => { const t = i / 4; return `L${n1(x + w * (0.1 + t * 0.6))} ${n1(g - k * t - 1)}`; }) + `L${n1(x + w)} ${n1(g - k)}` + [0.72, 0.48, 0.22].map((t, i) => `L${n1(x + w * (1.45 + i * 0.35))} ${n1(g - k * t)}L${n1(x + w * (1.18 + i * 0.22))} ${n1(g - k * t)}`).join('') + `L${n1(x + w * 2.3)} ${n1(g)}`; } return `<path d="${d}L${x1} ${y}V${base}Z" fill="${fill}"/>`; };
  /** Nineteen arches, as far as anybody has counted. */
  function viaduct() {
    const gap = 214, w = 46, r = (gap - w) / 2, up = 748, top = RAIL + 10; let d = `M-200 ${top}H1840V960H-200Z`, lit = '';
    for (let a = -200 + w - 60; a < 1840; a += gap) { d += `M${a} 960V${up}A${r} ${r} 0 0 1 ${a + r * 2} ${up}V960Z`; lit += `M${a} 960V${up}A${r} ${r} 0 0 1 ${a + r} ${up - r}A${r - 11} ${r} 0 0 0 ${a + 11} ${up}V960Z`; }
    return `<defs>${fade('vi-a', [0, '#4a2f68'], [0.5, '#7a4c80'], [1, '#a8708c'])}${fade('vi-b', [0, '#ff9a80'], [1, '#d88a98', 0.4])}</defs><path d="${d}" fill="url(#vi-a)" fill-rule="evenodd"/><path d="${lit}" fill="url(#vi-b)"/>` + slab(rect(-200, RAIL + 3, 2040, 13), 0, -4, '#ffcf98', '#3a2452') + face(rect(-200, RAIL + 16, 2040, 4), '#2a1a42', 'opacity=".6"') + `<path d="${some(24, (i) => `M${-180 + i * 85.6} ${RAIL + 20}v7h9v-7Z`)}" fill="#3a2452"/>`;
  }
  const bird = (x, y, s, i) => `<g transform="translate(${x} ${y}) scale(${s})"><g data-a="flap${i % 3}"><path d="M-22 -8Q-10 -10 0 0Q10 -10 22 -8Q10 -4 0 5Q-10 -4 -22 -8Z" fill="#2a1a42"/></g></g>`;

  /* ---------- 4: what stands behind you ----------
     Everything that is being left draws in towards E, where the rails go. (X, D) is a place on
     the ground: how far to the right of you, and how far off. */
  const E = [1000, 474], T4 = 11400, spot = (X, D, up = 0) => [E[0] + X * 900 / D, E[1] + (158 - up) * 900 / D], left4 = (a, o, body, more = {}) => ({ a: 'far' + (a ? ' ' + a : ''), at: E, ...o, body, ...more });
  /** A line of rails along a path on the ground. */
  function rails(path, rail, tie, bed, skip = 0) {
    const n = path.length, along = path.map(([X, D], i) => { const [a, b] = path[Math.max(0, i - 1)], [c, d] = path[Math.min(n - 1, i + 1)], l = Math.hypot(c - a, d - b); return [X, D, (c - a) / l, (d - b) / l]; }), off = (k) => along.map(([X, D, u, v]) => spot(X - v * k, D + u * k)), strip = (a, b, c) => face([...off(a), ...off(b).reverse()], c), r = seeded(17);
    let d = '', gone = 0; for (let i = 1; i < n; i++) { const [X, D, u, v] = along[i], [X0, D0] = along[i - 1]; gone += Math.hypot(X - X0, D - D0); if (gone < 44) continue; gone = 0; if (r() < skip) continue; const p = (k, m) => spot(X - v * k + u * m, D + u * k + v * m); d += line([p(-124, -11), p(-124, 11), p(124, 11), p(124, -11)]) + 'Z'; }
    return strip(-190, 190, bed) + `<path d="${d}" fill="${tie}"/>` + strip(-82, -68, DARK) + strip(68, 82, DARK) + strip(-80, -71, rail) + strip(71, 80, rail);
  }
  const DEAD = 806, away = [...span(70, (u) => [-1500 + u * 1140, DEAD]), ...arc(-360, DEAD - 410, 410, 410, 90, 0, 60).map(([x, y]) => [x, y]), ...span(12, (u) => [50, 396 - u * 170])];
  const SOULS = [['bowler', 72, 178], ['plume', 146, 166], ['top', 226, 188], ['cloche', 306, 162], ['bowler', 392, 182], ['cloche', 462, 168]], BULBS = [118, 334, 550], FOOT = 592;
  const station = () => {
    let b = `<defs>${fade('st-w', [0, '#7a4a5a'], [0.6, '#55304e'], [1, '#331a3c'])}${fade('st-g', [0, '#fff0c0'], [1, '#ffb45e'])}${fade('st-r', [0, '#3a2350'], [1, '#221235'])}${fade('st-p', [0, '#c8808c'], [1, '#5a3050'])}</defs>`;
    // the roof, its chimneys, and the house under it
    b += [44, 560].map((x) => slab(rect(x, 158, 34, 60), 4, 0, '#ffb98a', '#3a2350') + slab(rect(x - 5, 152, 44, 9), 4, -2, '#ffb98a', '#2a1740')).join('') + face([[24, 262], [70, 196], [590, 196], [642, 262]], 'url(#st-r)') + inkline(some(5, (i) => `M${n1(60 - i * 9)} ${209 + i * 12}H${n1(600 + i * 9)}`), '#160b26', 2, 'opacity=".7"') + inkline('M70 196H590L642 262', '#ffb98a', 2.600);
    b += face(rect(46, 262, 576, 318), 'url(#st-w)') + bricks(46, 262, 576, 318, { n: 20, w: 36, seam: '#2a1436', sw: 1.4, a: 0.4 });
    // windows with somebody's evening behind them, and the way in
    b += [84, 164, 404, 484].map((x) => { const d = `M${x} 520V404a26 30 0 0 1 52 0V520Z`; return `<path d="M${x - 7} 526V402a33 38 0 0 1 66 0V526Z" fill="#2a1436"/><path d="${d}" fill="url(#st-g)"/>` + inkline(`M${x + 26} 374V520M${x} 408H${x + 52}M${x} 462H${x + 52}`, '#7a3a48', 3) + slab(rect(x - 10, 526, 72, 7), 0, -2, '#ffcf98', '#3a2046'); }).join('') + `<path d="M252 584V412a52 54 0 0 1 104 0V584Z" fill="#2a1436"/><path d="M262 584V414a42 45 0 0 1 84 0V584Z" fill="url(#st-g)"/>` + inkline('M304 370V584M262 420H346', '#7a3a48', 4) + face(rect(568, 380, 44, 200), '#2a1436') + face(rect(574, 388, 32, 80), 'url(#st-g)') + face(rect(574, 476, 32, 104), '#4a2a48');
    // the canopy over the platform, on its posts, with a clock in the middle of it
    b += face([[-24, 262], [688, 262], [712, 300], [-46, 300]], '#2a1438') + `<path d="${some(38, (i) => `M${-46 + i * 20} 300h20l-10 15z`)}" fill="#2a1438"/>` + inkline('M-46 300H712', '#ffcf98', 3) + inkline('M688 262L712 300', '#ffb98a', 3);
    b += [22, 226, 442, 654].map((x) => face(rect(x - 6, 300, 12, 288), '#2a1438') + inkline(`M${x + 5} 304V586`, '#ffcf98', 2.4) + `<path d="M${x - 40} 304Q${x - 8} 308 ${x - 6} 350M${x + 40} 304Q${x + 8} 308 ${x + 6} 350" fill="none" stroke="#2a1438" stroke-width="6"/>` + slab(rect(x - 11, 576, 22, 14), 2, -2, '#ffcf98', '#2a1438')).join('');
    b += `<path d="M262 262V214Q334 150 406 214V262Z" fill="#2a1438"/><path d="M262 262V214Q334 150 406 214V262" fill="none" stroke="#ffb98a" stroke-width="3"/>` + ART.clockFace(334, 222, 44, ...GHOST_TIME.split(':').map(Number), { face: '#fff6e0', ink: '#1d0f2a', rim: '#8a4438' });
    return b + face([[-60, 578], [708, 578], [734, FOOT + 14], [-60, FOOT + 14]], 'url(#st-p)') + `<path d="${some(17, (i) => `M${-40 + i * 46} 579L${-44 + i * 47.4} ${FOOT + 13}`)}" stroke="#7a4660" stroke-width="2"/>` + slab(rect(-60, FOOT + 14, 794, 12), 3, -3, '#ffcf98', '#6a3a58') + face(rect(-60, FOOT + 26, 786, 32), '#22122f') + bricks(-60, FOOT + 26, 786, 32, { n: 3, w: 40, seam: '#120a1c', sw: 1.6, a: 0.8 });
  };
  /** Its name, which is an eye. */
  const sign = () => `<path d="M176 300V330M212 300V330" stroke="#2a1438" stroke-width="4"/><circle cx="194" cy="356" r="33" fill="#2a1438"/><circle cx="193" cy="355" r="30" fill="#d8503e"/><circle cx="193" cy="355" r="21" fill="${CREAM}"/>` + ART.glyph('eye', 177, 339, 32, '#1d0f2a');
  const bulb = (x) => `<defs>${glow('bu-a', LAMP, 0.9)}${glow('bu-b', '#fff6d8', 0.95)}${fade('bu-c', [0, LAMP, 0.32], [1, LAMP, 0])}</defs>${face([[x - 14, 344], [x + 14, 344], [x + 118, FOOT], [x - 118, FOOT]], 'url(#bu-c)')}<ellipse cx="${x}" cy="${FOOT}" rx="130" ry="20" fill="url(#bu-a)" opacity=".6"/><circle cx="${x}" cy="350" r="120" fill="url(#bu-a)"/>` + inkline(`M${x} 300V322`, '#2a1438', 4) + `<path d="M${x - 26} 342Q${x - 20} 320 ${x} 320T${x + 26} 342Z" fill="#a03c4c"/><path d="M${x - 24} 341Q${x - 18} 322 ${x} 321" fill="none" stroke="#ff9a8a" stroke-width="2.600"/><path d="M${x - 13} 342a13 13 0 0 0 26 0z" fill="#fffdf0"/><circle cx="${x}" cy="348" r="34" fill="url(#bu-b)"/>`;
  /** Him: the arm with the lantern in it is out to one side, and the other has a joint in it, to salute with. */
  const HE = [598, 598, 252], K4 = HE[2] / 400, limb = (d, w = 27) => `<path d="${d}" fill="none" stroke="#0d0814" stroke-width="${w}" ${ROUND}/>`, HAND = [HE[0] - 116 * K4, HE[1] - 204 * K4];
  const conductor = () => him(HE[0], HE[1], HE[2], { arms: 0, rim: '#ffb98a' }) + `<g transform="translate(${HE[0]} ${HE[1]}) scale(${K4})">${limb('M-48 -284Q-84 -268 -108 -222')}<path d="M-128 -222Q-132 -198 -116 -194Q-101 -194 -97 -214Z" fill="#f2eadb"/><g transform="translate(48 -286)"><g data-a="salute">${limb('M0 0L12 64')}<g transform="translate(12 64)"><g data-a="fore">${limb('M0 0L-4 56')}<g transform="translate(-5 78) rotate(52)"><path d="M-9 6L-12 50M10 6L10 52" stroke="#c8c0d8" stroke-width="7" stroke-linecap="round"/><path d="M-15 46L-18 70Q-1 82 16 72L15 48Z" fill="#e4def0"/></g><path d="M-19 60Q-22 92 -6 95Q12 92 11 62Z" fill="#f2eadb"/></g></g></g></g></g>`;
  /** The back of the last coach: a roof, a rail, and whoever is holding on to it. */
  const deck = () => `<defs>${fade('de-b', [0, '#fff0c0'], [0.3, '#e0a850'], [1, '#6a3f2a'])}${fade('de-d', [0, '#1a1030'], [1, DARK])}</defs>` + face(rect(-40, 830, 1680, 100), DARK) + [-20, 128, 276, 424, 572, 720, 868, 1016, 1164, 1312, 1460].map((x) => inkline(`M${x} 712V900`, '#160d28', 13) + inkline(`M${x + 6} 716V900`, '#e8906a', 2.400) + `<path d="M${x + 12} 840Q${x + 14} 756 ${x + 74} 752T${x + 136} 840M${x + 74} 752V712M${x + 44} 800a30 26 0 1 0 60 0a30 26 0 1 0 -60 0" fill="none" stroke="#160d28" stroke-width="8"/><path d="M${x + 76} 750Q${x + 132} 756 ${x + 138} 838" fill="none" stroke="#e8906a" stroke-width="1.800" opacity=".8"/>`).join('') + slab(rect(-40, 822, 1680, 14), 0, -3, '#e8906a', '#160d28') + `<path d="M-40 700H1640V716H-40Z" fill="${DARK}" opacity=".7" transform="translate(0 7)"/>` + face(rect(-40, 694, 1680, 20), 'url(#de-b)') + inkline('M-40 698H1640', '#fffbe0', 2.600);
  const eaves = () => face(rect(-40, -30, 1680, 122), '#120a1e') + `<path d="${some(43, (i) => `M${-40 + i * 40} 92h40q-4 22 -20 24q-16 -2 -20 -24z`)}" fill="#120a1e"/>` + inkline(some(43, (i) => `M${-20 + i * 40} 116q16 -2 20 -24`), '#e8906a', 2.400) + inkline('M-40 78H1640', '#3a2350', 4);
  const watching = (crew) => { const [first, ...rest] = faces(crew, 8); return [...beside(rest, 1080, 1080 + Math.min(420, 128 * (rest.length - 1)), 330, (face, x, h, i, up) => somebody('ours', x, 700 + 0.83 * h - up, h, { face, kind: (i + 1) % 3, rim: '#ffb58a' })), somebody('ours', 946, 992, 352, { face: first, flip: 1, rim: '#ffb58a', arm: 'wave', a: 'bye' })]; };
  /** What is left on your rail: his lantern, and a hand with something in it. */
  const HOOK = [606, 692], given = () => { const [x, y] = [404, 690], cuff = `M${x - 34} ${y + 24}Q${x - 40} ${y - 6} ${x - 32} ${y - 26}Q${x - 42} ${y - 58} ${x - 20} ${y - 86}H${x + 30}Q${x + 44} ${y - 56} ${x + 32} ${y - 26}Q${x + 40} ${y - 6} ${x + 34} ${y + 24}Z`;
    return `<defs>${glow('gi-a', LAMP, 0.6)}</defs><ellipse cx="${x + 70}" cy="${y - 60}" rx="250" ry="200" fill="url(#gi-a)"/>` + face([[x - 40, y + 20], [x + 38, y + 20], [x + 58, y + 270], [x - 62, y + 270]], '#0d0814') + inkline(`M${x + 38} ${y + 22}L${x + 57} ${y + 268}`, '#ffb98a', 3) + `<path d="${cuff}" fill="#cfc0cc"/><path d="${cuff}" fill="#f6eee4" transform="translate(-5 0)"/>` + inkline(`M${x - 34} ${y - 22}Q${x} ${y - 14} ${x + 28} ${y - 22}`, '#b9a8b8', 3)
      + `<g transform="translate(${x} ${y - 78}) rotate(-7) scale(1.42)">${ticketCard('eye', '', 'crescent', -95, -100, CREAM)}${ART.words(3, -39, 'RETURN', { size: 15, fill: '#1d0f2a', weight: 700, face: 'label', anchor: 'middle' })}</g><path d="M${x + 26} ${y - 34}Q${x + 46} ${y - 70} ${x + 24} ${y - 112}Q${x + 12} ${y - 126} ${x + 2} ${y - 112}Q${x - 2} ${y - 100} ${x + 6} ${y - 84}Q${x + 6} ${y - 56} ${x - 14} ${y - 34}Z" fill="#fffaf0"/><path d="M${x + 27} ${y - 36}Q${x + 45} ${y - 70} ${x + 24} ${y - 111}" fill="none" stroke="#b9a8b8" stroke-width="3"/>`; };

  registerEnding({
    id: 'midnight', theme: 8600, bed: { rails: 0.16, wind: 0.05 },
    shots: [
      {
        ms: 4300, key: 0.4, fx: 'soot',
        say: [[250, 'The whistle screams into the dark, and the points clatter under the wheels.']],
        cues: [[560, 'open', 'whistle'], [1150, 'play', 'steam', { at: -0.3, far: 0.1 }], [3300, 'open', 'points']], vfx: [[1150, 'shake'], [3350, 'shake']],
        art: (crew) => { const cab = room('midnight', 3), D = CAB.defs, out = ['diagram', 'levers'], [px, py] = POLE;
          return [
            { x: 1040, y: -20, w: 600, h: 940, body: D + CAB.land }, { a: 'dead', x: 1050, y: 700, w: 600, h: 200, at: [1094, 730], body: `<path d="M1050 748H1650V806H1050Z" fill="#0c1024" opacity=".7"/>` + inkline('M1050 760H1650', '#a8b8e8', 5) + inkline('M1050 792H1650', '#c8d4f6', 7) },
            ...some(8, (j) => j).split('').map((j) => post(+j)), { a: 'hut', x: 1090, y: -20, w: 560, h: 940, at: [1094, 420], body: D + CAB.hut + out.map((o) => cab.of[o]).join('') },
            { a: 'rock', x: -40, y: -20, w: 1180, h: 940, body: cab.place.replace(CAB.land, '').replace(CAB.hut, '').replace(CAB.poles, '').replace(CAB.signal(), '') + cab.of.routecard + cab.of.whistle },
            { a: 'rock', x: 104, y: 154, w: 184, h: 216, body: `${D}<g clip-path="url(#ml-a)">${some(15, (i) => `<g data-a="pole${14 - i}" style="transform-origin:${px}px ${py}px">${CAB.pole(...POLE)}</g>`)}</g>` }, { a: 'rock', x: 832, y: 154, w: 184, h: 216, body: `${D}<g clip-path="url(#ml-d)">${CAB.signal(1)}</g>` },
            { a: 'rock', body: cab.air }, { a: 'roar', x: 150, y: 300, w: 820, h: 620, body: mist('ro-a', '#ffc46e', 0.55, [560, 610, 400, 300]) },
            { a: 'jet', x: 20, y: -20, w: 260, h: 480, at: [117, 446], body: `<defs>${fade('je-a', [0, '#fff', 0], [0.6, '#fff', 0.6], [1, '#fff', 0.95])}</defs>${face([[110, 444], [30, -20], [230, -20], [126, 444]], 'url(#je-a)')}${face([[113, 444], [84, 60], [160, 60], [122, 444]], 'url(#je-a)')}` },
            ...[0, 1, 2, 3].map((i) => ({ a: 'puff' + i, x: 0, y: 0, w: 400, h: 340, at: [200, 170], body: mist('pu-' + i, i % 2 ? '#e8dcf4' : '#ffe6d4', 0.75, [170, 180, 150, 100], [250, 130, 120, 80]) })),
            ...aboard(crew), { a: 'rock', x: -40, y: 320, w: 1180, h: 600, body: cab.front.replace(CAB.him, '') }, { a: 'left', x: 1090, y: 40, w: 460, h: 900, at: [1320, 900], body: D + CAB.him },
          ]; },
        moves: [
          ...breeze, ['hut', past(700, 1), 0, LONG], ['left', past(760, 1.6), 0, LONG], ['dead', { o: by((g) => soft(g * 1.6 - 1)), y: by((g) => -62 * soft((g - 3.2) / 3.4)), sy: by((g) => 1 - 0.72 * soft((g - 3.2) / 3.4)), s: 1 }, 0, LONG],
          ...[0, 1, 2, 3, 4, 5, 6, 7].map((j) => ['post' + j, { x: by((g) => Math.max(-60, Math.min(700, 900 * (g - 1.5 - j) - 60))), s: by((g) => 0.86 + 0.3 * Math.max(0, Math.min(1, g - 1.5 - j))), o: by((g) => g > 1.45 + j && g < 2.6 + j ? 1 : 0) }, 0, LONG]),
          ...Array.from({ length: 15 }, (_, k) => ['pole' + k, { x: by((g) => far(k)(g)[0] - POLE[0]), y: by((g) => far(k)(g)[1] - POLE[1]), s: by((g) => far(k)(g)[2] / POLE[2]), o: by((g) => 1.2 + k - g > 0.75 ? 1 : 0) }, 0, LONG]),
          ['arm', { r: [0, 0, 56, 44, 48] }, 600, 700], ['stop', { o: [1, 1, 0, 0], when: [0, 0.5, 0.5, 1] }, 500, 900], ['clear', { o: [0, 0, 1, 1], when: [0, 0.5, 0.5, 1] }, 500, 900],
          ['signal', { x: by((g) => 221 * (2.6 / Math.max(0.8, 2.6 - g) - 1)), y: by((g) => 32 * (2.6 / Math.max(0.8, 2.6 - g) - 1)), s: by((g) => 2.6 / Math.max(0.8, 2.6 - g)) }, 0, LONG],
          ['rock', { y: [0, 0, -4, 3, -2, 1, 0, 0, -2, 1, 0, -6, 6, -5, 3, -2, 0], r: [0, 0, 0.12, -0.06, 0, 0, 0, 0, 0, 0, 0, 0.25, -0.2, 0.15, -0.08, 0, 0] }, 400, 4800],
          ['roar', { o: [0, 0.5, 0.34, 0.6, 0.44, 0.7, 0.5, 0.75, 0.6, 0.85, 0.7] }, 500, 4700],
          ['jet', { o: [0, 1, 0.8, 1, 0.75, 0.95, 0.8, 0.6, 0], sx: [0.5, 1, 0.84, 1.1, 0.9, 1.12, 0.95, 0.9, 0.8], sy: [0.2, 1, 0.94, 1.03, 0.96, 1.02, 0.98, 0.9, 0.7] }, 600, 2700],
          ...[0, 1, 2, 3].map((i) => ['puff' + i, { x: [-60, 180 + i * 130, 420 + i * 190], y: [-30, -90 + i * 16, -110 + i * 30], s: [0.4, 1.3, 2], o: [0, 0.8, 0] }, 740 + i * 420, 3300]),
          ...[0, 1, 2, 3].map((i) => ['up' + i, { y: [520, 90, -8, 0, 0, -3, 2, 0, 0, -2, 1, 0, -5, 4, -3, 2, 0, 0] }, 180 + i * 70, 4700]), ['pull', { r: [0, 0, 20, 14, 18, 14, 0], when: [0, 0.1, 0.16, 0.4, 0.6, 0.8, 1] }, 200, 3400],
        ],
      },
      {
        ms: 4100, key: 0.78, fx: 'none',
        say: [[150, 'The Special leans off the dead line, on to a living one.']],
        cues: [[0, 'play', 'brakes', { at: 0, far: 0.2 }], [2300, 'play', 'steam', { at: 0.4, far: 0.1 }]], vfx: [[1450, 'shake'], [3200, 'shake']],
        art: (crew) => { const who = (rim) => `<defs>${glow('hi-l', LAMP, 0.75)}</defs>` + him(246, 906, 736, { c: DARK, flat: 1, eyes: 0, rim, lamp: 'hi-l' }), pole = (X, s, more = '') => { const [x, y] = on(X, s), h = 380 * s; return `<g${more}>` + inkline(`M${n1(x)} ${n1(y)}V${n1(y - h)}M${n1(x - h * 0.17)} ${n1(y - h * 0.9)}h${n1(h * 0.34)}M${n1(x - h * 0.13)} ${n1(y - h * 0.78)}h${n1(h * 0.26)}`, '#1d1240', n1(Math.max(2, 15 * s))) + '</g>'; }, wire = (s) => { const [x, y] = on(560, s); return [x, y - 380 * s * 0.9]; };
          return [
            { body: `<defs>${fade('ju-s', [0, '#0a0e34'], [0.5, '#2c2468'], [0.84, '#7a4486'], [1, '#c8687e'])}${glow('ju-m', '#fff0cb', 0.55)}${fade('ju-g', [0, '#4a2f5e'], [0.3, '#251a42'], [1, '#0c0819'])}</defs>${face(rect(-20, -20, 1640, 460), 'url(#ju-s)')}${stars(110, 0, 40, 1600, 560, 12)}<circle cx="262" cy="240" r="330" fill="url(#ju-m)"/><circle cx="262" cy="240" r="134" fill="#fdeec6"/><path d="M196 168a30 30 0 1 0 .1 0M330 296a21 21 0 1 0 .1 0M306 150a13 13 0 1 0 .1 0" fill="#ead3a4" opacity=".75"/>`
              + ridge(-20, 1640, 406, 84, 128, '#4a3278', 5, 470) + ridge(-20, 1640, 426, 48, 84, '#2c1f56', 9, 470) + face(rect(-20, 420, 1640, 500), 'url(#ju-g)') + pole(-520, 0.3, ' transform="rotate(-9 464 467)"') + pole(-540, 0.52, ' transform="rotate(13 339 502)"') + [0.18, 0.24, 0.33, 0.48, 0.78, 1.55].map((s) => pole(560, s)).join('') + inkline(line([0.02, 0.18, 0.24, 0.33, 0.48, 0.78, 1.55, 3].map(wire)), '#1d1240', 2) + inkline(line([0.02, 0.18, 0.24, 0.33, 0.48, 0.78, 1.55, 3].map((s) => { const [x, y] = wire(s); return [x + 50 * s, y]; })), '#1d1240', 2)
              + track(() => -150, '#8a5a68', '#2a1c42', '#160e28') + track(lineX, '#ffe2c4', '#3a2850', '#1c1230') + fronds(500, 560, 7, 30, 200, 340, '#1a1230', 4) + fronds(396, 690, 9, 56, 200, 340, '#140d26', 6) + fronds(600, 640, 7, 40, 210, 330, '#160f28', 9) },
            her('go pool', -500, -90, 1200, 480, `<defs>${fade('pl-a', [0, '#ffe6a8', 0.6], [1, '#ffe6a8', 0])}</defs>${face([[-96, -4], [96, -4], [560, 300], [-240, 300]], 'url(#pl-a)')}`), her('go', -560, -916, 1120, 1120, mist('gl-b', '#ffe2a8', 0.6, [0, -356, 540, 540]) + smoke()), her('tail', -340, -440, 360, 460, rest(crew)), her('go', -240, -600, 480, 612, nose() + mist('gl-a', '#fff0c4', 0.95, [0, -356, 90, 90], [0, -356, 220, 220])),
            her('go bite', -260, -220, 520, 300, mist('sp-a', '#ffb45e', 0.8, [-75, -4, 110, 56], [75, -4, 110, 56]) + sparks(46, 6)),
            { x: 480, y: 120, w: 320, h: 480, body: fork() }, { x: -20, y: 90, w: 560, h: 820, body: who(MOON) }, { a: 'seen', x: -20, y: 90, w: 560, h: 820, body: who('#ffe6b0') },
            { body: `<defs>${fade('fg-a', [0, DARK, 0], [1, DARK, 0.92])}</defs>${face(rect(-20, 720, 1640, 200), 'url(#fg-a)')}` + [[-10, 902, 120], [170, 912, 90], [330, 912, 110], [470, 914, 70], [1290, 914, 90], [1420, 912, 130], [1580, 902, 140]].map(([x, y, l], i) => fronds(x, y, 13, l, 200, 340, DARK, i + 2)).join('') },
          ]; },
        moves: [
          ['go', goes(), 0, S2], ['tail', goes({ sx: ride((s) => s * lineX(s) / 250), sy: ride((s) => s) }), 0, S2], ['pool', { o: ride((s) => Math.min(1, s * 0.9)) }, 0, S2], ['bite', { o: ride((s, u) => at([0, 0, 0, 0.6, 1, 0.6, 1, 0.7, 0.9, 0.4, 0, 0, 0, 0, 0, 0, 0], u)) }, 0, S2],
          ['drop', { r: [0, 0, 56, 42, 46] }, 100, 800], ['seen', { o: ride((s) => soft((s - 0.35) / 1.1)) }, 0, S2],
        ],
      },
      {
        ms: T3, key: 0.75, fx: 'none',
        say: [[500, 'Dawn comes up like a held breath released.']],
        cues: [[0, 'play', 'whistle', { at: -0.3, far: 0.8 }], [2600, 'play', 'birds', { at: 0.5, far: 0.5 }]],
        art: (crew) => { const box = (dx, dy, w, h) => ({ x: nose3(0) + dx * BIG, y: RAIL + dy * BIG, w: w * BIG, h: h * BIG }), put = (b) => `<g transform="translate(${nose3(0)} ${RAIL}) scale(${BIG})">${b}</g>`;
          return [
            { body: `<defs>${fade('da-s', [0, '#4a4a9c'], [0.26, '#a05c9c'], [0.46, '#f0808a'], [0.6, '#ffb98a'], [0.7, '#ffe3ae'])}</defs>${wide('url(#da-s)')}` + [[260, 190, 300, 9], [420, 208, 190, 6], [980, 150, 260, 8], [1180, 168, 330, 9], [700, 268, 210, 6], [1370, 250, 240, 7], [180, 300, 200, 6]].map(([x, y, rx, ry], i) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${i % 2 ? '#ffc0a0' : '#ffa69a'}" opacity=".7"/>`).join('') },
            { a: 'light', x: 440, y: -110, w: 1200, h: 1200, body: mist('su-a', '#fff0c0', 0.95, [1040, 490, 590, 590], [1040, 490, 330, 330]) }, { a: 'sun', x: 880, y: 320, w: 320, h: 320, body: `<circle cx="1040" cy="480" r="150" fill="#fffbe4"/>` },
            { a: 'hills', x: -80, y: 380, w: 1760, h: 560, body: ridge(-80, 1680, 596, 118, 150, '#eb9c94', 5, 940) + ridge(-80, 1680, 700, 70, 120, '#b8708c', 9, 940) + mist('hi-a', '#ffe0c0', 0.75, [300, 700, 420, 40], [900, 716, 520, 46], [1420, 696, 360, 38]) + ridge(-80, 1680, 780, 96, 170, '#7a4a7c', 21, 940) + firs(-80, 1680, 792, 40, 26, '#5a3670', 8) },
            { a: 'arches', x: -200, y: 600, w: 2040, h: 360, body: viaduct() + mist('vi-m', '#ffd0b8', 0.6, [240, 800, 460, 60], [900, 822, 560, 60], [1500, 800, 400, 56]) },
            { a: 'night', body: `<defs>${fade('ni-a', [0, '#0a0d34', 0.97], [0.55, '#1a1450', 0.84], [1, '#0e0a2a', 0.86])}</defs>${wide('url(#ni-a)')}${stars(120, 0, 50, 1600, 440, 31)}` },
            ...Array.from({ length: 21 }, (_, i) => { const x = nose3(-1100 + i * 330) - 46 * BIG, y = RAIL - 166 * BIG; return { a: 'breath' + i, x: x - 100, y: y - 100, w: 200, h: 200, at: [x, y], body: `<g transform="translate(${n1(x - 100)} ${n1(y - 100)})">${breath(i % 5)}</g>` }; }),
            { a: 'runs lamp', ...box(-70, -200, 500, 150), body: put(headlight()) }, { a: 'runs', ...box(-1520, -190, 1530, 196), body: put(special(crew)) }, { a: 'runs', ...box(-270, -62, 190, 70), body: `<g transform="translate(${nose3(0)} ${RAIL})">${drivers()}</g>` }, { a: 'runs day', ...box(-1520, -190, 1530, 196), body: put(morning()) },
            { a: 'flock', x: 900, y: 150, w: 420, h: 220, body: [[1000, 250, 1.1], [1050, 214, 0.9], [1058, 282, 1], [1112, 190, 0.8], [1124, 306, 0.86], [1180, 230, 0.74], [1210, 330, 0.8]].map(([x, y, s], i) => bird(x, y, s, i)).join('') },
            { a: 'near', x: -160, y: 640, w: 1960, h: 320, body: firs(-160, 1800, 836, 74, 34, '#2c1a44', 3, 960) + firs(-160, 260, 846, 170, 58, '#160d28', 12, 960) + firs(1330, 1800, 846, 190, 62, '#160d28', 6, 960) + `<defs>${fade('ne-a', [0, '#160d28', 0], [1, '#0d0818', 0.95])}</defs>${face(rect(-160, 770, 1960, 190), 'url(#ne-a)')}` },
          ]; },
        moves: [
          ['night', { o: [1, 0.84, 0.42, 0.12, 0] }, 0, 3300], ['light', { o: [0, 0.4, 0.85, 1], y: [120, 70, 30, 0] }, 300, 4600], ['sun', { y: [300, 0] }, 2000, 4700, { ease: 'cubic-bezier(.2,.6,.4,1)' }], ['hills', { x: [14, -14] }, 0, 6200, { ease: 'linear' }], ['arches', { x: [42, -42] }, 0, 6200, { ease: 'linear' }], ['near', { x: [90, -90] }, 0, 6200, { ease: 'linear' }],
          ['runs', { x: [0, 0.214 * 6200] }, 0, 6200, { ease: 'linear' }], ['day', { o: [0, 0.2, 0.9, 1] }, 600, 3400], ['lamp', { o: [1, 0.8, 0.3, 0.12] }, 900, 3000], ['turn', { r: [0, 360] }, 0, TURN, { loop: 1, ease: 'linear' }], ['rod', { x: span(25, (u) => +(13 * Math.cos(u * 2 * Math.PI)).toFixed(2)), y: span(25, (u) => +(13 * Math.sin(u * 2 * Math.PI)).toFixed(2)) }, 0, TURN, { loop: 1, ease: 'linear' }],
          ...Array.from({ length: 21 }, (_, i) => ['breath' + i, { x: span(12, (u) => n2(-52 * u ** 1.4)), y: span(12, (u) => n2(-92 * u ** 0.7)), s: span(12, (u) => n2(0.22 + 1.3 * u ** 0.45)), o: span(12, (u) => n2(Math.min(1, u * 14, (1 - u) * 2.6))) }, -1100 + i * 330, 3800]),
          ['flock', { x: [260, -620], y: [40, -60] }, 1400, 6400, { ease: 'linear' }], ...[0, 1, 2].map((k) => ['flap' + k, { sy: [1, -0.7, 1] }, -k * 130, 460 + k * 50, { loop: 1, ease: 'ease-in-out' }]),
        ],
      },
      {
        ms: T4, key: 0.55, fx: 'none',
        say: [[400, 'Far behind you, on the dead line, a station that is not on any map stands lit for a moment.'], [5000, 'A lantern swings side to side. A gloved hand raises a ticket punch in salute.'], [9080, 'Accounts settled. Passage paid.']],
        cues: [[900, 'play', 'bell', { at: -0.4, far: 0.8 }], [3000, 'it', 0.3, { at: -0.4 }], [5900, 'play', 'punch', { at: -0.3, far: 0.5 }]],
        art: (crew) => [
          { body: `<defs>${fade('la-s', [0, '#3a3a8c'], [0.2, '#8a559a'], [0.38, '#f0808a'], [0.5, '#ffc08a'], [0.56, '#ffe6b0'])}${across('la-n', [0, '#090c30', 1], [0.2, '#0a0d33', 0.985], [0.32, '#0c0e38', 0.94], [0.42, '#100f3e', 0.83], [0.5, '#141247', 0.66], [0.58, '#17134c', 0.45], [0.66, '#1a1450', 0.24], [0.75, '#1a1450', 0.08], [0.84, '#1a1450', 0])}</defs>${wide('url(#la-s)')}` + mist('la-g', '#fff0c0', 0.9, [1130, 470, 520, 210]) + ridge(-20, 1640, 452, 92, 150, '#c87890', 7, 560) + ridge(-20, 1640, 470, 44, 96, '#7a4a80', 13, 560) + face(rect(-20, 474, 1640, 460), '#4a2f5e') + wide('url(#la-n)') + stars(96, 0, 100, 760, 330, 23) },
          left4('', { x: -400, y: 440, w: 2500, h: 700 }, `<defs>${fade('gr-a', [0, '#6a4470'], [0.2, '#33214e'], [1, '#0d0818'])}${across('gr-n', [0, '#090a26', 0.86], [0.3, '#090a26', 0.74], [0.45, '#090a26', 0.55], [0.6, '#090a26', 0.3], [0.72, '#090a26', 0.1], [0.82, '#090a26', 0])}</defs>` + face(rect(-400, 474, 2500, 666), 'url(#gr-a)') + face(rect(-400, 474, 2500, 666), 'url(#gr-n)') + rails(span(90, (u) => [-1500 + u * 2300, DEAD]), '#7a4a60', '#150d26', '#1d1334', 0.45) + rails(away, '#ffcfa0', '#1a1030', '#2a1c42') + [[-300, 660, 8, 40], [90, 668, 7, 34], [360, 664, 8, 38], [610, 662, 9, 40], [742, 640, 8, 44], [860, 646, 9, 40], [1160, 650, 8, 36], [1330, 654, 9, 44], [1490, 648, 8, 40]].map(([x, y, n, l], i) => fronds(x, y, n, l, 200, 340, '#140d26', i + 3)).join('')),
          left4('st', { x: -80, y: 130, w: 840, h: 540 }, station() + sign()), ...BULBS.map((x, i) => left4('bulb' + i, { x: x - 150, y: 220, w: 300, h: 420 }, bulb(x))),
          ...SOULS.map(([hat, x, h], i) => left4('soul' + i, { x: x - 60, y: FOOT - 215, w: 120, h: 222 }, `<defs>${fade('so-a', [0, '#e2fff6', 0.95], [0.6, '#8fe6d8', 0.62], [1, '#8fe6d8', 0.05])}</defs>` + guest(x, FOOT + (i % 2) * 5, h, hat, i % 2 ? -1 : 1, 'so-a'))),
          left4('', { x: 440, y: 300, w: 320, h: 320 }, `<g data-a="man">${conductor()}</g>`), { a: 'comes', at: HAND, x: HAND[0] - 135, y: HAND[1] - 95, w: 270, h: 270, body: `<defs>${glow('ln-a', LAMP, 0.85)}</defs><g transform="translate(${n1(HAND[0])} ${n1(HAND[1])})"><g data-a="lantern">${lantern(0, 0, 0.82, 'ln-a', '#1a0f1c')}</g></g>` },
          ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ a: 'drift' + i, x: 1000, y: -100, w: 200, h: 200, at: [1100, 0], body: `<g transform="translate(1000 -100)">${breath(i % 5)}</g>` })),
          { a: 'walks', x: HOOK[0] - 170, y: HOOK[1] - 120, w: 340, h: 340, at: HOOK, body: `<defs>${glow('ln-b', LAMP, 0.8)}</defs><g transform="translate(${HOOK})"><g data-a="lantern">${lantern(0, 0, 0.98, 'ln-b', '#1a0f1c')}</g></g>` }, { a: 'gives', x: 160, y: 400, w: 580, h: 570, body: given() },
          { a: 'ours', body: deck() }, { a: 'ours hung', x: HOOK[0] - 280, y: HOOK[1] - 200, w: 560, h: 560, body: `<defs>${glow('ln-c', LAMP, 0.9)}</defs><g transform="translate(${HOOK})"><g data-a="hangs">${lantern(0, 0, 1.6, 'ln-c', '#1a0f1c')}</g></g>` }, ...watching(crew), { a: 'ours', x: -40, y: -30, w: 1680, h: 170, body: eaves() },
        ],
        moves: [
          ...breeze, ['far', { s: span(24, (u) => +(1 - 0.13 * (1 - (1 - u) ** 1.8)).toFixed(4)) }, 0, 14000], ['comes', { x: span(24, (u) => +((E[0] - HAND[0]) * 0.13 * (1 - (1 - u) ** 1.8)).toFixed(1)), y: span(24, (u) => +((E[1] - HAND[1]) * 0.13 * (1 - (1 - u) ** 1.8)).toFixed(1)), s: span(24, (u) => +(1 - 0.13 * (1 - (1 - u) ** 1.8)).toFixed(4)) }, 0, 14000],
          ['hangs', { r: [0, 0] }, 0, 1], ['lantern', { r: [17, -17] }, 0, 1250, { loop: 1, alt: 1, ease: 'ease-in-out' }], ['salute', { r: [0, 6, -110, -102, -104] }, 5000, 1300], ['fore', { r: [0, -10, -138, -130, -132] }, 5000, 1300], ['bye', { r: [-12, 16] }, 0, 900, { loop: 1, alt: 1, ease: 'ease-in-out' }],
          ['ours', { y: [0, -3, 1, -2, 0, -4, 2, 0], r: [0, 0.05, 0, -0.06, 0, 0.05, -0.03, 0] }, 0, 4400, { loop: 1, ease: 'ease-in-out' }], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ['drift' + i, { ...Object.fromEntries([['x', E[0] - 1100, 330], ['y', E[1] - 60, -640], ['s', 0, 2.1]].map(([k, to, by]) => [k, span(30, (u) => n2(to + by / (1 + 9 * u)))])), o: span(30, (u) => n2(Math.min(0.62, u * 9, (1 - u) * 0.9))) }, 5200 - i * 1500, 10500]), ['walks', { o: [0, 0] }, 0, 1], ['hung', { o: [0, 0] }, 0, 1], ['gives', { o: [0, 0] }, 0, 1],
          ...SOULS.map((_, i) => ['soul' + i, { o: [0.86, 1] }, i * 170, 1500, { loop: 1, alt: 1 }]), ['st', { o: [1, 1] }, 0, 1], ...BULBS.map((_, i) => ['bulb' + i, { o: [0.92, 1] }, i * 300, 1100, { loop: 1, alt: 1 }]),
        ],
        late: [9500, [
          ['man', { o: [1, 0] }, 0, 1600], ...SOULS.map((_, i) => ['soul' + i, { o: [1, 0] }, 2400 + i * 330, 900]), ...BULBS.map((_, i) => ['bulb' + i, { o: [1, 0.15, 0.7, 0] }, 4700 + i * 520, 420]), ['st', { o: [1, 0] }, 6300, 2600],
          // it goes out. It is alight again, and nearer; and again; and then it is hanging on your rail
          ['comes', { o: [1, 0.2, 0.8, 0] }, 9600, 300], ['walks', { o: [0, 0, 1, 0.5, 1, 1, 0, 0, 1, 0.5, 1, 1, 0, 0], x: [58, 58, 58, 58, 58, 58, 58, -10, -10, -10, -10, -10, -10, -10], y: [-212, -212, -212, -212, -212, -212, -212, -150, -150, -150, -150, -150, -150, -150], s: [0.86, 0.86, 0.86, 0.86, 0.86, 0.86, 0.86, 1.3, 1.3, 1.3, 1.3, 1.3, 1.3, 1.3], when: [0, 0.24, 0.25, 0.26, 0.27, 0.52, 0.54, 0.54, 0.74, 0.75, 0.76, 0.98, 0.99, 1] }, 9600, 4600],
          ['hung', { o: [0, 1, 0.5, 1] }, 15000, 160], ['hangs', { r: [13, -11, 9, -7, 5, -4, 3, -2, 1, 0] }, 15000, 8200, { ease: 'linear' }], ['gives', { o: [0, 1], when: [0, 1] }, 17400, 1], ['gives', { y: [330, 14, 0] }, 17400, 1500, { ease: 'ease-out' }],
        ]],
      },
    ],
  });
})();
