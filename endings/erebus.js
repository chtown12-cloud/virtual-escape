/* ============================================================
   EREBUS STATION — how it ends

   It has been at the window all night, and by the hut, and it has never once
   been in a hurry. The plane comes round behind it and lands along the T. When
   the snow has settled there is nobody by the hut. From the air you find it
   again; and then you see the rest of it. The fires shrink to a letter, and
   the ice they stand on goes on and on until it is an eye, with that letter
   for its pupil.
   ============================================================ */
(function () {
  const { room, figure, strides, breeze, faces } = ENDING.kit;
  const { n1, some, seeded, rect, line, face, side, slab, fade, across, glow, dots, inkline, stars, crowns } = ART.paint;
  const { it, curtain, facets, peak, bank, drumTop } = SCENARIOS.find((s) => s.id === 'erebus').kit;

  const INK = '#0a1130', MINT = '#a8ffdc', DAWN = '#ffc4a0', LAMP = '#ffc56a', ROUND = 'stroke-linecap="round" stroke-linejoin="round"';
  const span = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
  const soft = (k) => (k = Math.max(0, Math.min(1, k)), k * k * (3 - 2 * k)), mix = (a, b, k) => a + (b - a) * k, polar = (a, d) => [Math.cos(a) * d, Math.sin(a) * d];
  /** n points round the middle, `d` out and up to `w` in or out of that. */
  const ring = (n, d, w, r) => line(Array.from({ length: n }, (_, i) => polar(i / n * Math.PI * 2, d + (r() - 0.5) * w))) + 'Z';

  /* ---------- the plane ----------
     Nose to the left, 800 long, drawn round 0,0; it stands 130 above the snow. `who` sit at the windows: a badge each, or nobody in particular. */
  const HULL = 'M-404 14Q-404 -2 -372 -14L-300 -36L-246 -84Q-238 -92 -222 -92H70Q220 -90 326 -62L404 -48Q412 -36 402 -26Q250 46 120 62H-250Q-368 62 -394 38Q-404 28 -404 14Z', WING = [[-158, -88], [26, -86], [214, -212], [-14, -222]], TAIL = [[318, -96], [398, -98], [452, -142], [356, -146]], FIN = [[276, -70], [350, -206], [416, -206], [404, -44]];
  function plane(who, skis = true) {
    // three windows, the strut, and the others
    const n = Math.max(4, who.length), W = Array.from({ length: n }, (_, i) => -152 + i * 56 + (i > 2 ? 54 : 0));
    let b = `<defs>${fade('pl-h', [0, '#f4fdff'], [0.3, '#c6dcf2'], [0.62, '#7f9cd4'], [1, '#33407e'])}${fade('pl-r', [0, '#ff6a50'], [0.45, '#c8363f'], [1, '#5c1a40'])}${fade('pl-f', [0, '#ff7a5a'], [1, '#8a2440'])}${across('pl-w', [0, '#ffd2b4'], [0.12, '#5f6fb4'], [0.6, '#323c80'], [1, '#1d2458'])}${fade('pl-n', [0, '#e6f2fc'], [0.5, '#8fa8dc'], [1, '#2a3470'])}${across('pl-g', [0, '#ffd9b4'], [0.3, '#2f6f9c'], [1, '#0d1a48'])}${across('pl-d', [0, '#ffd2a8', 0.85], [0.16, '#ffb49a', 0.35], [0.34, '#ffb49a', 0])}${glow('pl-l', LAMP, 0.8)}<clipPath id="pl-c"><path d="${HULL}"/></clipPath></defs>`;
    // the far engine, looking round the cabin; the far ski, and the one under the nose
    b += `<g data-a="prop"><ellipse cx="-300" cy="-66" rx="7" ry="54" fill="#dff4ff" opacity=".3"/></g><path d="M-292 -78H-230V-54H-292Q-300 -66 -292 -78Z" fill="#26306c"/>`;
    if (skis) b += inkline('M-86 40L-112 88M-20 40L-52 88M-330 50L-336 100', '#151d4c', 8) + `<path d="M-206 80Q-200 94 -178 94H8L4 104H-184Q-212 104 -214 82Z" fill="#26306c"/><path d="M-398 88Q-392 102 -374 102H-284L-288 112H-380Q-404 112 -406 90Z" fill="#1d2458"/>` + inkline('M-398 88Q-392 102 -374 102H-284', DAWN, 2.6);
    b += side(FIN, -5, -2, DAWN) + face(FIN, 'url(#pl-f)') + face([[326, -160], [413, -160], [411, -138], [314, -138]], '#fff3e4', 'opacity=".92"') + inkline('M388 -204L380 -58', '#7a1f3c', 3);
    // the body: white over red, light on the nose, dark under it
    b += `<path d="${HULL}" fill="url(#pl-h)"/><g clip-path="url(#pl-c)"><path d="M-410 12Q-360 2 -300 2H110Q260 0 420 -44V80H-410Z" fill="url(#pl-r)"/><path d="M-410 6Q-360 -4 -300 -4H110Q260 -6 420 -50" fill="none" stroke="#fff6ea" stroke-width="6"/><path d="M-410 -100H420V80H-410Z" fill="url(#pl-d)"/><path d="M-404 40Q-380 60 -250 56H120Q250 40 402 -32V80H-410Z" fill="#1d1440" opacity=".45"/><ellipse cx="20" cy="-34" rx="280" ry="84" fill="url(#pl-l)" opacity=".7"/><path d="M-376 -14L-300 -36L-288 -36L-296 -8Q-350 -6 -386 0Z" fill="#26306c"/></g>`
      + inkline('M-300 -36L-246 -84Q-238 -92 -222 -92H70Q220 -90 326 -62L400 -48', MINT, 3.4, ROUND) + inkline('M-404 14Q-404 -2 -372 -14L-300 -36', '#ffe2cc', 4, ROUND)
      + inkline('M-300 -8V58M-206 -88V60M284 -66V26', '#3d4c94', 2, 'opacity=".55"') + dots([[-352, 14], [-330, 30], [-308, 46], [196, 24], [240, 10]], 2, '#3d4c94', 'opacity=".6"');
    // the pilot
    b += `<path d="M-292 -38L-242 -82H-214V-38Z" fill="url(#pl-g)" stroke="#1d2458" stroke-width="5" stroke-linejoin="round"/><path d="M-262 -40V-64" stroke="#1d2458" stroke-width="5"/><path d="M-276 -44L-244 -74" stroke="#fff" stroke-width="3" opacity=".7"/><path d="M-240 -38q2 -26 12 -26t12 26Z" fill="${INK}"/>`;
    b += W.map((x, i) => side(rect(x - 22, -64, 44, 48), -3, -2, '#f4fdff') + face(rect(x - 22, -64, 44, 48), '#26306c') + face(rect(x - 17, -59, 34, 38), '#ffe0a0') + (who[i] ? `<text x="${x}" y="-27" font-size="34" text-anchor="middle">${who[i]}</text>` : i < who.length ? `<path d="M${x - 15} -21Q${x - 14} -34 ${x - 5} -35A8.500 8.500 0 1 1 ${x + 5} -35Q${x + 14} -34 ${x + 15} -21Z" fill="#4a2038"/>` : '')).join('');
    // the near wing goes over our heads: what we see is the underside of it, and its engine
    b += inkline('M-18 34L90 -146', '#151d4c', 11) + inkline('M-23 32L85 -148', '#c6dcf2', 3) + side(WING, 0, -9, MINT) + face(WING, 'url(#pl-w)') + inkline('M-158 -88L-14 -222', '#ffe2cc', 7, ROUND) + inkline('M-18 -87L160 -214', '#151d4c', 3, 'opacity=".7"') + inkline('M30 -168L196 -160', '#151d4c', 2.4, 'opacity=".5"') + face([[166, -178], [214, -212], [190, -213], [138, -180]], '#c8363f', 'opacity=".85"') + `<circle cx="200" cy="-216" r="5" fill="#8ff4cc"/>`
      + `<path d="M-176 -142Q-176 -160 -152 -162L-40 -166Q-6 -162 20 -142Q-8 -122 -46 -120L-150 -122Q-176 -124 -176 -142Z" fill="url(#pl-n)"/><path d="M-176 -142Q-176 -160 -152 -162L-40 -166Q-6 -162 20 -142" fill="none" stroke="${MINT}" stroke-width="2.600"/><path d="M-176 -142Q-176 -124 -150 -122L-126 -121V-163L-152 -162Q-176 -160 -176 -142Z" fill="#c8363f"/><path d="M-146 -146h14M-146 -138h14" stroke="#5c1a40" stroke-width="3"/><path d="M-178 -150Q-196 -148 -196 -142T-178 -134Z" fill="${DAWN}"/><path d="M-20 -128Q-6 -116 14 -118L10 -132Z" fill="#151d4c"/><g data-a="prop"><ellipse cx="-184" cy="-142" rx="10" ry="74" fill="#eafaff" opacity=".34"/><path d="M-187 -214Q-178 -142 -187 -70" fill="none" stroke="#fff" stroke-width="2.400" opacity=".6"/></g>`;
    if (skis) b += inkline('M-96 56L-86 114M30 56L4 114M-96 58L4 112', '#151d4c', 9) + inkline('M-99 56L-89 112M27 56L1 112', '#8fa8dc', 2.6) + `<path d="M-204 100Q-198 118 -170 118H56L52 130H-176Q-212 130 -214 102Z" fill="#1d2458"/>` + inkline('M-204 100Q-198 118 -170 118H56', DAWN, 3.4);
    return b + side(TAIL, 0, -5, MINT) + face(TAIL, '#3a478e') + inkline('M318 -96L356 -146', '#ffe2cc', 4, ROUND) + `<circle cx="384" cy="-212" r="6" fill="#ff6a5a"/>`;
  }
  /** Light, mist or shadow: patches of a colour with no edge to them. */
  const mist = (id, c, a, ...list) => `<defs>${glow(id, c, a)}</defs>` + list.map(([x, y, rx, ry = rx]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`).join('');
  const spin = ['prop', { sy: [1, 0.9], sx: 1, o: [1, 0.55] }, 0, 70, { loop: 1, alt: 1 }];

  /* ---------- 1: the T, and what comes down along it ---------- */
  const TILT = 132, tilt = (t) => TILT * soft((t - 500) / 2300);                                       // the picture looks down to the runway
  const FAR = (x) => 780 - 0.056 * (x + 20), NEAR = (x) => 912 - 0.104 * (x + 20);                       // the strip, as the room has it
  const SHOT1 = 7400, DOWN = 3900, GONE = 4840;
  const landing = span(38, (k) => {
    const t = k * SHOT1, a = Math.min(1, (t - 2300) / (DOWN - 2300)), b = Math.max(0, Math.min(1, (t - DOWN) / 1900));
    const x = t < DOWN ? mix(1990, 1240, a) : 1240 - 400 * (1 - (1 - b) ** 2), s = 1.2 * (132 - 0.048 * (x + 20)) / 132, up = t < DOWN ? 250 * Math.max(0, 1 - a) ** 1.3 : 0, jolt = t > DOWN && t < DOWN + 700 ? Math.sin((t - DOWN) / 90) * 7 * (1 - (t - DOWN) / 700) : 0;
    const on = mix(FAR(x), NEAR(x), 0.8) - tilt(t); return { x: x - 800, y: on - 130 * s - up - Math.abs(jolt) - 450, g: on - 580, o: Math.max(0.25, 1 - up / 160), s, r: t < DOWN ? 3.6 - 5 * a : -1.4 + 5 * Math.min(1, b * 2.4) };
  }), path = (k) => landing.map((p) => p[k]);
  const light = () => `<defs>${glow('ld-a', '#fff3cc', 0.95)}${across('ld-b', [0, '#fff3cc', 0], [1, '#fff3cc', 0.5])}</defs><path d="M404 456L-40 520V596L404 480Z" fill="url(#ld-b)"/><ellipse cx="170" cy="574" rx="250" ry="24" fill="url(#ld-a)" opacity=".5"/><circle cx="400" cy="466" r="120" fill="url(#ld-a)"/><circle cx="400" cy="466" r="13" fill="#fffdf0"/>`;
  /** Snow, thrown up: heaps of it with the light along their edge, and no edge where it comes from. */
  const heap = (p, s, seed, base, c, e = '#fdf6ee', d = '#7fa8dc') => crowns(p.map(([x, y]) => [x + 10, y - 12]), s, e, seed, base) + crowns(p, s, c, seed, base) + crowns(p.map(([x, y]) => [x - 20, y + s * 1.1]), s * 0.9, d, seed + 3, base, 'opacity=".55"');
  const cloud = (id, w, h, ...heaps) => `<defs>${fade(id + 'f', [0, '#e6f4fd'], [0.6, '#a9ccee'], [1, '#6f9cd6'])}${fade(id + 'g', [0, '#fff'], [0.72, '#fff'], [1, '#000'])}<mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><path d="M0 0H${w}V${h}H0Z" fill="url(#${id}g)"/></mask></defs><g mask="url(#${id}m)">${heaps.map((a) => heap(a[0], a[1], a[2], h, `url(#${id}f)`, a[3], a[4])).join('')}</g>`;
  const plume = () => cloud('sn-', 860, 400, [[[60, 330], [150, 210], [260, 120], [380, 70], [500, 90], [620, 170], [720, 260], [800, 350]], 60, 4], [[[0, 380], [120, 300], [240, 230], [360, 250], [480, 210], [600, 280], [720, 330], [860, 380]], 44, 7, '#ffe9da', '#8fb4e4']);
  const wall = () => cloud('sw-', 1000, 900, [[[70, 640], [120, 440], [200, 260], [320, 130], [460, 60], [600, 70], [740, 170], [850, 330], [920, 520], [960, 680]], 92, 5, '#eafaf6'], [[[20, 780], [120, 590], [250, 430], [390, 380], [520, 300], [660, 380], [800, 520], [920, 660], [990, 790]], 74, 8, '#ffeadb', '#8fb4e4'], [[[0, 880], [130, 760], [290, 670], [450, 700], [600, 640], [760, 730], [900, 790], [1000, 870]], 56, 3, '#ffdcc4', '#7f9fdc']);
  /** Everybody twice: waiting, and then running. */
  const GO = (i) => 5350 + i * 150, runners = (crew) => faces(crew, 7).map((f, i, all) => { const one = (o) => figure(0, 0, 168 + (i % 3) * 8, Object.assign({ face: f, kind: i % 3, rim: '#ffb870', scarf: ['#d9695a', '#e0a050', '#58a8a0'][i % 3] }, o));
    return `<g transform="translate(${n1(150 + (all.length - 1 - i) * Math.min(88, 300 / all.length))} ${926 + (i % 2) * 9})"><g data-a="out${i}"><ellipse cy="2" rx="40" ry="6" fill="#050a20" opacity=".5"/><g data-a="wait${i}">${one({ arm: ['wave', 'down', 'wave', 'cover'][i % 4], a: i % 4 === 0 ? 'wave' : '' })}</g><g data-a="go${i}" opacity="0">${one({ step: i % 3, pose: 'run' })}</g></g></g>`; }).join('');

  /* ---------- 2: up, and away from it ---------- */
  function heaven() {
    let b = `<defs>${fade('hv-s', [0, '#050b2a'], [0.3, '#0b2152'], [0.58, '#175078'], [0.78, '#4a86a0'], [0.9, '#d08fa8'], [0.97, '#ffb493'], [1, '#ffe0b4'])}${fade('hv-a', [0, '#7a5cf0', 0], [0.28, '#3f9fd8', 0.26], [0.58, '#38e09c', 0.6], [0.83, '#b4ffdc', 0.86], [0.93, '#45d89c', 0.4], [1, '#2fae90', 0])}${fade('hv-v', [0, '#c070ff', 0], [0.5, '#8a6af0', 0.4], [0.86, '#5fe0c0', 0.5], [1, '#2fae90', 0])}${glow('hv-g', '#7affc0', 0.5)}${glow('hv-d', '#ffc49a', 0.95)}</defs>`;
    b += face(rect(-120, -20, 1840, 650), 'url(#hv-s)') + stars(190, -100, 0, 1800, 440, 21) + `<g transform="rotate(7 800 300)">${curtain(-160, 1800, 210, 9, 260, 'hv-v', 58, 0.75)}${curtain(-160, 1800, 388, 6.500, 350, 'hv-a', 70, 0.95)}</g><ellipse cx="1000" cy="330" rx="820" ry="220" fill="url(#hv-g)" opacity=".8"/>`;
    return b + `<ellipse cx="190" cy="606" rx="900" ry="290" fill="url(#hv-d)"/>`;
  }
  /** The whole of it, from up here: small, and a long way from anything. */
  function land() {
    const X = 1230, Y = 694, at = (x, y) => [X + x, Y + y], W = '#0d1640', shade = (x, y, w, h = 5) => `<path d="M${X + x} ${Y + y}h${w}l${n1(w * 0.12)} ${h}h${-w}Z" fill="#173a78" opacity=".55"/>`, lampAt = (x, y, r, o = 0.9) => `<circle cx="${X + x}" cy="${Y + y}" r="${r}" fill="url(#lv-l)" opacity="${o}"/>`;
    let b = `<defs>${fade('lv-n', [0, '#ffdcc0'], [0.05, '#dcbcd2'], [0.14, '#8fb4d8'], [0.34, '#4a80bc'], [0.6, '#27519a'], [1, '#101f56'])}${fade('lv-1', [0, '#8fc4e4'], [1, '#5a94cc', 0])}${fade('lv-2', [0, '#6a9cd8'], [1, '#3a6cae', 0])}${glow('lv-l', LAMP, 0.95)}${glow('lv-f', '#ff8a3c', 0.95)}${glow('lv-r', '#ff5a4a', 0.95)}${glow('lv-d', '#ffc49a', 0.9)}</defs>`;
    b += [[-420, 300, 74, 5], [-190, 260, 58, 2], [250, 300, 92, 7], [470, 240, 60, 3], [640, 330, 112, 8], [900, 250, 70, 4], [1090, 300, 88, 6], [1320, 260, 62, 9], [1500, 340, 104, 1], [1780, 300, 80, 5]].map(([x, w, h, k]) => peak(x, 610, w, h, '#ffb8a0', '#3a5c9c', k)).join('') + [[-60, 220, 40, 6], [380, 210, 48, 4], [800, 230, 52, 2], [1230, 220, 46, 7], [1680, 230, 52, 3]].map(([x, w, h, k]) => peak(x, 612, w, h, '#ffd0ae', '#2c4c8c', k)).join('');
    b += `<path d="M-420 608Q200 596 800 606T2060 602V1200H-420Z" fill="url(#lv-n)"/><ellipse cx="190" cy="612" rx="700" ry="52" fill="url(#lv-d)"/>` + bank(-300, 160, 760, 690, 34, 'url(#lv-1)', '#ffe2cc') + bank(420, 900, 1500, 676, 26, 'url(#lv-1)', '#ffd9cc', 3) + bank(-200, 380, 1080, 804, 52, 'url(#lv-2)', '#ffd2c2') + bank(1000, 1560, 2100, 840, 48, 'url(#lv-2)', '#e6c6d8');
    // the runway, and the T
    const F = (x) => Y + 32 - 0.045 * x, N = (x) => Y + 74 - 0.075 * x, T = [[-118, 0.18], [-124, 0.5], [-131, 0.86], [-52, 0.5], [16, 0.5], [78, 0.5]].map(([x, v]) => [X + x, F(x) + (N(x) - F(x)) * v]);
    b += face([[X - 236, F(-236)], [X + 800, F(800)], [X + 800, N(800)], [X - 206, N(-206)], [X - 246, N(-240) - 14]], '#cfe4f6', 'opacity=".9"') + inkline(`M${X - 236} ${n1(F(-236))}L${X + 800} ${n1(F(800))}M${X - 206} ${n1(N(-206))}L${X + 800} ${n1(N(800))}`, '#fff', 2.4) + inkline(`M${X - 60} ${n1(F(-60) + 22)}L${X + 560} ${n1(F(560) + 7)}M${X - 60} ${n1(F(-60) + 28)}L${X + 560} ${n1(F(560) + 10)}`, '#7fa8dc', 1.6);
    b += T.map(([x, y]) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="44" ry="19" fill="url(#lv-f)"/>`).join('') + it(X - 18, Y + 57, 27, { rim: '', ice: '', c: '#070b20' }) + T.map(([x, y]) => `<path d="M${n1(x - 5)} ${n1(y + 1)}v-11h10v11Z" fill="#5c1a40"/><path d="M${n1(x - 7)} ${n1(y - 9)}q-4 -11 4 -21q1 6 4 7q7 5 5 14Z" fill="#ff8a3c"/><path d="M${n1(x - 4)} ${n1(y - 9)}q-2 -7 3 -12q1 4 3 5q3 3 2 7Z" fill="#ffe9a0"/>`).join('');
    // the mast, the hut with its light out, where you slept, the cat, the flags
    b += shade(-6, 4, 190, 4) + inkline(`M${X - 13} ${Y + 6}L${X - 2} ${Y - 128}M${X + 13} ${Y + 6}L${X + 2} ${Y - 128}M${X} ${Y - 128}V${Y - 152}` + some(7, (i) => `M${n1(X - 12.5 + i * 1.6)} ${Y - i * 19}L${n1(X + 11 - i * 1.6)} ${Y - 19 - i * 19}M${n1(X + 12.5 - i * 1.6)} ${Y - i * 19}L${n1(X - 11 + i * 1.6)} ${Y - 19 - i * 19}`), W, 2.6) + inkline(`M${X - 14} ${Y + 5}L${X - 3} ${Y - 128}`, '#ffc4a0', 1.6) + inkline(`M${X} ${Y - 126}L${X - 96} ${Y + 8}M${X} ${Y - 126}L${X + 92} ${Y + 6}`, W, 1.2) + `<circle cx="${X}" cy="${Y - 153}" r="26" fill="url(#lv-r)" opacity=".7"/><circle cx="${X}" cy="${Y - 153}" r="3.400" fill="#ffd0c0"/>`;
    const hut = (x, y, w, h, c, k) => shade(x + w - 6, y - 2, w * 1.3) + slab(rect(...at(x, y - h), w, h), -5, -2, '#ffb890', c) + face([at(x - 7, y - h + 1), at(x - 3, y - h - 9), at(x + w + 1, y - h - 9), at(x + w + 5, y - h + 1)], '#f6fcff') + k;
    b += hut(112, 10, 76, 36, '#8e2c42', face(rect(...at(140, -12), 13, 12), '#1a1238') + face(rect(...at(164, -14), 15, 24), '#0a0f2c')) + lampAt(-196, -14, 74) + inkline(`M${X - 262} ${Y + 14}v-12M${X - 220} ${Y + 14}v-12M${X - 176} ${Y + 14}v-12M${X - 134} ${Y + 14}v-12`, W, 4) + hut(-270, 2, 146, 34, '#3f6ab0', face(rect(...at(-270, -14), 146, 5), '#e8563c') + some(4, (i) => face(rect(...at(-250 + i * 33, -27), 16, 11), i === 1 ? '#22336e' : '#ffe0a0')));
    b += shade(-330, 24, 40) + slab(rect(...at(-356, 10), 42, 14), -3, -2, '#ffb890', '#c8363f') + slab(rect(...at(-350, 0), 24, 11), -2, -2, '#fff', '#c8363f') + face(rect(...at(-347, 2), 17, 7), '#22336e') + face(rect(...at(-358, 23), 46, 5), W);
    return b + some(7, (i) => { const x = X - 400 - i * 46, y = Y + 26 - i * 9, h = 17 - i * 1.7; return inkline(`M${x} ${n1(y)}v${n1(-h)}`, W, 1.6) + `<path d="M${x} ${n1(y - h)}l${n1(h * 0.5)} ${n1(h * 0.16)}l${n1(-h * 0.5)} ${n1(h * 0.16)}Z" fill="#e8563c"/>`; });
  }

  /* ---------- 3: what it is ----------
     Everything on the ice is drawn round 0,0, which is where it stands. EYE is how much larger the eye is drawn than it ends up. */
  const HOLE = (k) => { const w = 430 * k, h = 344 * k, x = (v) => n1(500 + v), y = (v) => n1(440 + v); return `M${x(0)} ${y(-h)}C${x(w * 0.72)} ${y(-h)} ${x(w)} ${y(-h * 0.7)} ${x(w)} ${y(0)}S${x(w * 0.72)} ${y(h)} ${x(0)} ${y(h)}S${x(-w)} ${y(h * 0.7)} ${x(-w)} ${y(0)}S${x(-w * 0.72)} ${y(-h)} ${x(0)} ${y(-h)}Z`; };
  const EYE = 1.6, IRIS = 172 * EYE, PUPIL = 62 * EYE, WIDE = 520 * EYE, OVER = 232 * EYE, UNDER = 206 * EYE, here = (s) => `<g transform="translate(500 440)">${s}</g>`;
  const lidAt = (x, h) => h * Math.pow(Math.max(0, Math.cos(x / WIDE * Math.PI / 2)), 0.82);             // how far the edge of a lid is from the line between the corners
  const jag = (a, b, n, w, r) => line(span(n + 1, (k) => [mix(a[0], b[0], k) + (k && k < 1 ? (r() - 0.5) * w : 0), mix(a[1], b[1], k) + (k && k < 1 ? (r() - 0.5) * w : 0)]));
  const NAVY = '#071538';
  /** The iris: a place that has thawed and frozen again, in faces round the middle of it. */
  function iris() {
    const C = ['#0a1f4a', '#0e3468', '#145088', '#1c72a4', '#2a98b4', '#4cc0bc', '#86e2ca', '#c8fbea'], r = seeded(97), N = 46, Q = [PUPIL * 0.86, PUPIL * 1.24, IRIS * 0.6, IRIS * 0.78, IRIS * 0.92, IRIS * 1.03], out = C.map(() => '');
    const P = Q.map((q, j) => Array.from({ length: N }, (_, i) => { const a = (i + (j % 2) / 2 + (r() - 0.5) * 0.62) / N * Math.PI * 2; return polar(a, q + (j ? (r() - 0.5) * 20 : 0)); }));
    const put = (t, j) => { const x = (t[0][0] + t[1][0] + t[2][0]) / 3, y = (t[0][1] + t[1][1] + t[2][1]) / 3, a = Math.atan2(y, x), v = 3.4 + 1.5 * Math.cos(a - 2.3) + 0.9 * Math.sin(a * 7) + (r() - 0.5) * 3.4 + [0.9, 0.7, -0.2, -1.5, -2.8][j]; out[Math.max(0, Math.min(7, Math.round(v)))] += line(t) + 'Z'; };
    for (let j = 0; j < 5; j++) for (let i = 0; i < N; i++) { const a = P[j][i], b = P[j][(i + 1) % N], c = P[j + 1][i], d = P[j + 1][(i + 1) % N]; if (j % 2) { put([a, b, d], j); put([a, c, d], j); } else { put([a, b, c], j); put([b, c, d], j); } }
    const cracks = some(30, (i) => { const a = (i + r() * 0.7) / 30 * Math.PI * 2, q = PUPIL * (1 + r() * 0.5), e = IRIS * (0.72 + r() * 0.3); return jag(polar(a, q), polar(a, e), 3, 15, r); });
    return out.map((d, k) => `<path d="${d}" fill="${C[k]}" stroke="${C[k]}"/>`).join('') + inkline(cracks, NAVY, 4) + inkline(cracks, '#d8fff2', 1.6, 'transform="translate(2.500 -1.500)" opacity=".6"') + inkline(ring(44, IRIS * 1.03, 12, r), NAVY, 19, 'stroke-linejoin="round"') + inkline(ring(44, IRIS * 1.075, 10, r), '#5f8fd0', 5, 'opacity=".6"');
  }
  /** The white of it, with a little of the morning in it. */
  function white() {
    const C = ['#6f92d0', '#86a8de', '#9fbfea', '#b6d2f3', '#cde2f9', '#e0effc', '#f1f8ff'], r = seeded(31), veins = [[-1, 4], [1, 4]].map(([s, n]) => some(n, (i) => { const y = (i - n / 2) * 46 + 20, x = IRIS * (1.35 + r() * 0.5); return jag([s * WIDE * (0.98 - r() * 0.1), y * 0.4], [s * x, y * 1.5], 6, 34, r) + jag([s * mix(WIDE, x, 0.5), y * 0.9], [s * x * 1.15, y * 1.5 + (r() - 0.5) * 120], 3, 24, r); })).join('');
    return `<path d="M-900 -640H900V640H-900Z" fill="#b6d2f3"/>` + facets(-900, -560, 900, 560, 17, 10, C, 12, (x, y, k) => 4.9 - Math.hypot(x / 420, (y - 60) / 260) * 1.25 - (y < -120 ? 1.1 : 0) + (k - 0.5) * 1.9) + inkline(veins, '#5a86cc', 4, ROUND) + inkline(veins, '#ffe2dc', 1.8, `${ROUND} transform="translate(2 -2)"`);
  }
  /** Skin, or what does for it: old ice, pushed up in ridges where it opens. */
  const SKIN = ['#0c1d4c', '#112a62', '#17397a', '#1f4a92', '#2c5fa8', '#4078bc', '#5c94ce'];
  const fold = (e, k, w) => inkline(line(e(k)), NAVY, w, ROUND) + inkline(line(e(k + 9)), '#8fc0ea', 2.6, `${ROUND} opacity=".7"`);
  const skin = (y0, y1, seed) => facets(-920, y0, 920, y1, 18, Math.round((y1 - y0) / 96), SKIN, seed, (x, y, k) => 2.6 + x / 620 - Math.abs(y) / 420 + (k - 0.5) * 2.6);
  function lids() {
    const E = (s, k = 0) => span(49, (t) => { const x = mix(-WIDE, WIDE, t); return [x * (1 + k * 0.02), s * (lidAt(x, s < 0 ? OVER : UNDER) + k)]; }), r = seeded(8), top = E(-1), low = E(1).reverse(), under = line(low), almond = line([...top, ...low]) + 'Z';
    let b = `<clipPath id="ld-h"><path clip-rule="evenodd" d="M-930 -680H930V680H-930Z${almond}"/></clipPath><clipPath id="ld-i"><path d="${almond}"/></clipPath><g clip-path="url(#ld-i)">${[[64, 0.13], [40, 0.18], [18, 0.26]].map(([w, a]) => inkline(line(top), '#0c1d4c', w * 2, `opacity="${a}"`)).join('')}${inkline(under, '#0c1d4c', 34, 'opacity=".2"')}</g><g clip-path="url(#ld-h)">${skin(-680, 680, 5)}`;
    // the folds over it and under it, and the cracks that run out from it
    b += [[-1, 74, 13], [-1, 150, 8], [1, 66, 9]].map(([s, k, w]) => fold((j) => E(s, j), k, w)).join('');
    b += some(34, (i) => { const s = i % 2 ? 1 : -1, k = (Math.floor(i / 2) + 0.5) / 17, x = mix(-WIDE * 0.92, WIDE * 0.92, k), y = s * lidAt(x, s < 0 ? OVER : UNDER), l = (s < 0 ? 128 : 74) * (0.7 + r() * 0.6), dx = (k - 0.5) * l * 1.5; return `<path d="M${n1(x - 9)} ${n1(y)}L${n1(x + dx)} ${n1(y + s * l)}L${n1(x + 9)} ${n1(y)}Z" fill="#050f2c"/><path d="M${n1(x + 9)} ${n1(y)}L${n1(x + dx)} ${n1(y + s * l)}" stroke="#a9d6f4" stroke-width="2.400"/>`; });
    // blocks of ice along both edges, lit from where the sun is
    const wall = (p, o) => p.slice(0, -1).map((a, i) => { const c = p[i + 1], h = o * (20 + r() * 20), q = [[c[0], c[1] + h * 0.9], [a[0], a[1] + h]]; return face([a, c, ...q], ['#3f6fb8', '#5a8ccc', '#345fa8'][i % 3]) + inkline(line(q), '#ffe2d2', 6); }).join('');
    return b + wall(top, -1) + wall(low.reverse(), 1) + '</g>' + inkline(line(top), NAVY, 9, ROUND) + inkline(under, '#ffe9de', 6, ROUND);
  }
  /** The lid when it comes down: its edge is where the lower one is. */
  function shut() { const p = span(49, (t) => { const x = mix(-WIDE * 1.02, WIDE * 1.02, t); return [x, lidAt(x, UNDER) + 10]; }), up = (k) => p.map(([x, y]) => [x, y - k]), d = line([[-WIDE * 1.02, -900], ...p, [WIDE * 1.02, -900]]) + 'Z'; return `<clipPath id="sh-c"><path d="${d}"/></clipPath><g clip-path="url(#sh-c)">${skin(-900, 420, 23)}${fold(up, 70, 11)}${fold(up, 146, 7)}</g>` + inkline(line(p), NAVY, 16, ROUND) + inkline(line(up(8)), '#ffe2d2', 6, ROUND); }
  /** The T from straight above, and who is standing in it with its head right back. */
  const TEE = [[-146, -219], [0, -219], [146, -219], [0, -73], [0, 73], [0, 219]];
  const snow = () => { const r = seeded(41), foot = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(.78)"><path d="M-7 -14Q-10 2 -5 18Q0 24 5 18Q8 4 8 -14Q0 -20 -7 -14Z"/><path d="M-6 -20l-1 -5M-1 -22v-6M4 -21l1 -6M8 -18l2 -5" stroke-width="4" stroke-linecap="round" stroke="#3f6fb4"/></g>`;
    return `<defs>${across('sn-r', [0, '#eaf5ff', 0], [0.12, '#eaf5ff', 0.9], [0.88, '#fdf3ee', 0.9], [1, '#fdf3ee', 0])}</defs>` + inkline(some(46, () => { const x = -760 + r() * 1520, y = -700 + r() * 1400, l = 70 + r() * 150; return `M${n1(x)} ${n1(y)}q${n1(l / 2)} -16 ${n1(l)} 0`; }), '#8fb4e4', 4.4, `${ROUND} opacity=".5"`)
      + `<path d="M-216 -760H216V760H-216Z" fill="url(#sn-r)"/>` + inkline('M-216 -760V760M216 -760V760', '#a9c8ec', 3, 'opacity=".7"') + inkline('M58 -140V760M92 -140V760M75 -150V-190', '#8fb0e0', 7, `${ROUND} opacity=".75"`) + `<g fill="#3f6fb4">${some(9, (i) => foot(n1(424 - i * 40), n1(-46 + (i % 2) * 34 + i * 3), -94))}</g>`; };
  /** A drum on fire, from above: the wind is from the crossbar, so that is where the flames do not go. */
  const FLAME = (k, l) => `M${-17 * k} ${-2 * k}Q${-20 * k} ${-20 * k} 0 ${-21 * k}T${17 * k} ${-2 * k}Q${19 * k} ${l * 0.3} ${9 * k} ${l * 0.42}Q${14 * k} ${l * 0.62} ${5 * k} ${l * 0.7}Q${7 * k} ${l * 0.86} ${-2 * k} ${l}Q${-3 * k} ${l * 0.78} ${-9 * k} ${l * 0.66}Q${-6 * k} ${l * 0.5} ${-14 * k} ${l * 0.4}Q${-20 * k} ${l * 0.24} ${-17 * k} ${-2 * k}Z`;
  const drum = (x, y) => `<circle cx="${x - 12}" cy="${y + 14}" r="29" fill="#3f6fb4" opacity=".5"/><circle cx="${x}" cy="${y}" r="28" fill="#0d1640"/><circle cx="${x}" cy="${y}" r="24" fill="#5c1a40"/><circle cx="${x}" cy="${y}" r="17" fill="#160a24"/>`, blaze = (x, y, i) => `<circle cx="${x}" cy="${y + 8}" r="128" fill="url(#rw-f)" opacity=".8"/><g transform="translate(${x} ${y}) rotate(${[8, 4, 11, 5, 9, 3][i]})"><path d="${FLAME(1.15, 78)}" fill="#ff6a2c"/><path d="${FLAME(0.86, 54)}" fill="#ffa53e"/><path d="${FLAME(0.55, 30)}" fill="#fff2b8"/></g>`;
  const cast = () => `<g transform="rotate(41) scale(.8 1.5)" fill="#2f5aa6" opacity=".5"><path d="M-40 0Q-50 110 -44 214Q-44 286 -28 318Q-34 396 0 400Q34 396 28 318Q44 286 44 214Q50 110 40 0Z"/>${inkline('M-36 278Q-86 214 -74 112M36 278Q86 214 74 112', '#2f5aa6', 20, ROUND)}${inkline('M-84 116L-94 56M-76 112L-80 40M-68 114L-66 46M84 116L94 56M76 112L80 40M68 114L66 46', '#2f5aa6', 5, ROUND)}</g>`;
  const who = () => `<g transform="scale(1.14)">`
    + `<path d="M-60 16Q-68 -20 -30 -24H30Q68 -20 60 16Q40 38 0 38T-60 16Z" fill="#070b20"/>${inkline('M-60 16Q-68 -20 -30 -24M30 -24Q68 -20 60 16', '#ffb45e', 3)}${inkline('M-54 14Q-72 34 -64 62M54 14Q72 34 64 62', '#070b20', 15, ROUND)}${inkline('M-70 60l-8 22M-65 62l-3 26M-59 61l3 24M70 60l8 22M65 62l3 26M59 61l-3 24', '#070b20', 4, ROUND)}`
    + `<path d="M0 -46Q38 -44 38 -6Q36 30 0 32Q-36 30 -38 -6Q-38 -44 0 -46Z" fill="#0c1030"/>${inkline('M-38 -6Q-38 -44 0 -46Q38 -44 38 -6', '#ffb45e', 3)}<path d="M-25 -8Q-25 -36 0 -36T25 -8Q23 18 0 24Q-23 18 -25 -8Z" fill="#eef6fa"/><circle cx="-9.500" cy="-9" r="4.200" fill="#070b20"/><circle cx="9.500" cy="-9" r="4.200" fill="#070b20"/>${inkline('M10 -34l-5 11l6 8M-15 8l6 6l-1 7', '#8fb6cc', 2)}</g>`;
  /** Out of the window, further and further. */
  const FAR3 = 0.19, away = (t) => Math.exp(Math.log(FAR3) * soft((t - 300) / 10800)), RISE = 12600, climb = (k) => span(43, (u) => away(u * RISE) * k), seen = (a, b) => span(43, (u) => soft((u - a) / (b - a))), EYES = climb(1 / FAR3 / EYE), LOOK = span(43, (u) => 30 * soft((u - 0.82) / 0.07));
  function cabin(crew) {
    const at = faces(crew, 7), n = at.length, step = Math.min(150, 540 / n), lit = (d, e, c) => `<path d="${d}" fill="${e}" transform="translate(-4 -1)"/><path d="${d}" fill="${c}"/>`;
    let b = `<defs>${across('cb-w', [0, '#120e2c'], [0.55, '#2a1a44'], [0.8, '#4a2748'], [1, '#2c1636'])}${fade('cb-f', [0, '#4a5698'], [0.5, '#2a3270'], [1, '#141a44'])}${glow('cb-l', LAMP, 0.85)}${across('cb-p', [0.5, '#ffc9a0', 0], [1, '#ffc9a0', 0.95])}${fade('cb-s', [0, '#8a2c48'], [1, '#2a1030'])}${glow('cb-c', '#bfe0ff', 0.5)}</defs>`;
    b += `<path fill-rule="evenodd" d="M-20 -20H1620V920H-20Z${HOLE(1.02)}" fill="url(#cb-w)"/>`;
    // ribs, and the panels between them
    b += slab(rect(968, -20, 40, 940), -6, 0, '#7a4a62', '#1c1236') + inkline('M1008 170H1620M1008 742H1620M-20 838H968', '#140d2c', 5) + inkline('M1008 174H1620M1008 746H1620', '#7a4a62', 2, 'opacity=".6"') + dots([...span(12, (k) => [988, 30 + k * 840]), ...span(9, (k) => [1040 + k * 540, 156]), ...span(9, (k) => [1040 + k * 540, 760])], 3.4, '#0d0820') + dots(span(12, (k) => [986, 28 + k * 840]), 1.4, '#e8a88a');
    // whose coats they are, nobody asked
    b += `<circle cx="960" cy="440" r="420" fill="url(#cb-c)" opacity=".5"/>` + slab(rect(1330, 204, 236, 12), 0, -4, '#e8a88a', '#5c2a44') + [[1390, '#c8463c', '#ff8a6a'], [1500, '#b83a3a', '#f07a5e']].map(([x, c, e]) => `<path d="M${x} 216v18" stroke="#140d2c" stroke-width="6"/><g transform="translate(${x} 232)">${lit('M-17 0Q-44 10 -50 44L-60 164L-38 170L-34 92L-38 214H38L34 92L38 170L60 164L50 44Q44 10 17 0Q0 14 -17 0Z', e, c)}<path d="M-20 2Q0 -26 20 2Q26 18 0 28Q-26 18 -20 2Z" fill="#ffe9da"/><path d="M-12 5Q0 -11 12 5Q14 14 0 19Q-14 14 -12 5Z" fill="#4a1630"/><path d="M0 28V212M-37 118H37" stroke="#6a1f38" stroke-width="3.400"/></g>`).join('');
    // the lamp in the roof
    b += `<circle cx="1236" cy="96" r="430" fill="url(#cb-l)" opacity=".5"/>` + slab([[1176, 62], [1296, 62], [1280, 92], [1192, 92]], 0, -5, '#ffd9a8', '#5c2a44') + face([[1196, 92], [1276, 92], [1266, 104], [1206, 104]], '#fff0c4');
    // the frame of ours: metal, a seal, and the light from outside along the inside of it
    b += `<path fill-rule="evenodd" d="${HOLE(1.115)}${HOLE(1.0)}" fill="url(#cb-f)"/>` + inkline(HOLE(1.115), '#0c1030', 5) + inkline(HOLE(1.095), '#8fa4e0', 2.6, 'opacity=".7"') + inkline(HOLE(1.012), '#0a0d26', 15) + inkline(HOLE(0.995), '#dff0ff', 3, 'opacity=".85"') + dots(span(17, (k) => { const [x, y] = polar(k * Math.PI * 2, 1), c = 4 * x * x * y * y; return [500 + x * 455 * (1 + 0.075 * c), 440 + y * 367.4 * (1 + 0.095 * c)]; }), 5.4, '#0c1030') + inkline(HOLE(1.105), 'url(#cb-p)', 6);
    // on the glass: a little of the lamp, and frost where it is coldest
    b += `<path d="M250 170L350 130L190 720L130 620Z" fill="#fff" opacity=".07"/><path d="M400 118L440 112L250 760L225 748Z" fill="#fff" opacity=".06"/>`;
    // everybody, looking out
    b += at.map((f, i) => { const x = 1306 + (i + 0.5 - n / 2) * step, y = 610 + (i % 2) * 26, k = n > 4 ? 0.82 : 1; return `<g transform="translate(${n1(x)} ${y}) scale(${k})">` + lit(f ? 'M-52 92Q-54 40 -20 26H24Q58 40 56 92Z' : 'M-52 92Q-54 30 -24 18Q-13 12 -13 0Q-30 -10 -30 -36Q-30 -66 0 -68Q32 -66 32 -36Q32 -10 16 0Q16 12 28 18Q58 30 56 92Z', '#a9d0f4', '#160e2c') + (f ? `<text y="24" font-size="88" text-anchor="middle">${f}</text>` : `<path d="M-30 -36Q-30 -66 0 -68Q32 -66 32 -36Q30 -46 0 -47T-30 -36Z" fill="${['#8a3a4c', '#3f6a8c', '#8a6a3a'][i % 3]}"/><path d="M-33 -40Q0 -52 34 -40V-33Q0 -44 -33 -32Z" fill="${['#c25a5a', '#6aa4c4', '#d0a054'][i % 3]}"/>`) + `</g>` + slab(rect(x - 66 * k, y + 78 * k, 132 * k, 300), 0, -6, '#e08a80', 'url(#cb-s)'); }).join('');
    return b;
  }

  registerEnding({
    id: 'erebus', theme: 7100, bed: { wind: 0.2, drone: 0.06 },
    shots: [
      {
        ms: SHOT1, key: 0.86, fx: 'snow',
        say: [[250, 'The T burns on the snow with its crossbar into the wind.'], [3600, 'The plane drops out of the grey along its stem like a promise kept.']],
        cues: [[0, 'open', 'fire'], [900, 'play', 'plane', { at: 0.6, far: 0.5 }], [DOWN + 60, 'play', 'snowhiss', { at: 0.3, far: 0 }], [DOWN + 350, 'play', 'brakes', { at: 0, far: 0.3 }]], vfx: [[DOWN, 'shake']],
        art: (crew) => { const tower = room('erebus', 3), eyes = it(1330, 1010, 800, { rim: '#8ff4cc', flip: -1, c: '#050919', eyes: 'eyes' });
          const ground = `<defs>${fade('gr-a', [0, '#11235c'], [1, '#070c24'])}</defs><path d="M-10 908H1610V1090H-10Z" fill="url(#gr-a)"/>`;
          const drift = 'M-30 914Q140 874 380 898T860 934T1300 922T1640 878', near = `<defs>${fade('gr-b', [0, '#1c3a7c'], [0.35, '#0f1f56'], [1, '#050a20'])}</defs><path d="${drift}V1110H-30Z" fill="url(#gr-b)"/>` + inkline(drift, '#7fe0cc', 3.4);
          return [
            { a: 'cam', h: 1090, body: tower.back + ground },
            { a: 'cam', h: 1090, body: tower.air },
            { a: 'halo', x: 880, y: -150, w: 900, h: 900, at: [1330, 300], body: mist('ha-a', '#fff0c4', 0.95, [1330, 300, 440]) },
            { a: 'shade', x: 330, y: 540, w: 940, h: 80, at: [800, 580], body: mist('sd-a', '#0d1a4c', 0.8, [830, 580, 430, 30]) },
            { a: 'plane', x: -60, y: 200, w: 1330, h: 400, at: [800, 450], body: light() + `<g transform="translate(800 450)">${plane([])}</g>` },
            { a: 'near', h: 1110, body: tower.front + near },
            { a: 'near', x: 1100, y: 180, w: 460, h: 900, body: `<g data-a="there">${eyes}<g transform="translate(1330 1010) scale(2)">${inkline('M14 -397Q43 -384 35 -318Q55 -286 57 -214Q62 -110 50 -2M56 -272Q92 -208 84 -118', '#fff0c4', 4.6, 'data-a="behind" opacity="0"')}</g></g>` },
            { a: 'puff', x: 800, y: 290, w: 860, h: 400, at: [1200, 690], body: `<g transform="translate(800 290)">${plume()}</g>` },
            { a: 'wall', x: 830, y: -60, w: 1000, h: 900, at: [1330, 800], body: `<g transform="translate(830 -60)">${wall()}</g>` },
            { a: 'near', h: 1000, body: runners(crew) },
          ]; },
        moves: [
          ['cam', { y: span(24, (k) => -tilt(k * 3000)) }, 0, 3000], ['near', { y: span(24, (k) => -tilt(k * 3000) * 1.18) }, 0, 3000],
          ['far', { x: [0, -40, -66, -40, 40, 170, 330], y: [0, -10, -34, -64, -92, -118, -136], sx: [1, 0.96, 0.4, -0.35, -0.9, -1, -1], sy: 1, o: [1, 1, 1, 1, 1, 1, 0] }, 420, 2100], ['tall', { o: [0, 0] }, 0, 10],
          ['halo', { x: [0, 30, 150, 60, -140], y: [0, -20, 60, 130, 220], s: [0.3, 0.6, 1, 1.05, 0.8], o: [0, 0.8, 1, 0.9, 0] }, 1700, 2000], ['behind', { o: [0, 1, 1, 0.2] }, 2000, 2200],
          ['eyes', { x: [0, 0, 5, 5] }, 900, 1400], ['there', { o: [1, 0] }, GONE, 500],
          ['plane', { x: path('x'), y: path('y'), s: path('s'), r: path('r') }, 0, SHOT1], ['shade', { x: path('x'), y: path('g'), s: path('s'), o: path('o') }, 0, SHOT1], spin,
          ['puff', { x: [40, -30, 10, 60, 120], y: [-40, -40, -44, -40, -30], s: [0.12, 0.6, 0.85, 0.95, 1], o: [0, 1, 1, 0.6, 0], when: [0, 0.12, 0.4, 0.72, 1] }, DOWN - 40, 2600],
          ['wall', { x: [-90, -40, 0, 60, 170], y: [40, 20, 0, 0, 40], sx: [0.1, 0.62, 1, 1.12, 1.24], sy: [0.08, 0.6, 1.02, 1.04, 0.9], o: [0, 1, 1, 1, 0], when: [0, 0.1, 0.36, 0.5, 1] }, DOWN + 60, 2900],
          ...span(7, (k) => k * 6).flatMap((i) => [['out' + i, { x: [0, 700], y: [0, -86], s: [1, 0.84] }, GO(i), 3300], ['wait' + i, { o: [1, 0] }, GO(i), 1], ['go' + i, { o: [0, 1] }, GO(i), 1]]), ...strides(520), ...breeze,
          ['wave', { r: [0, -16, 6, -12, 0] }, 300, 1100, { loop: 1 }],
        ],
      },
      {
        ms: 5600, key: 0.5, fx: 'snow',
        say: [[500, 'You climb away into the dark, with the whole station shrinking behind you.']],
        cues: [[0, 'play', 'plane', { at: 0, far: 0.1 }], [3300, 'play', 'gust', { at: -0.4, far: 0.3 }]],
        art: (crew) => [
          { a: 'sky', x: -110, w: 1820, h: 640, body: heaven() },
          { a: 'sun', x: 130, y: 350, w: 420, h: 420, body: mist('su-g', '#ffe6b0', 0.95, [340, 560, 205]) + '<circle cx="340" cy="560" r="38" fill="#fffbe6"/>' },
          { a: 'land', x: -400, y: 480, w: 2440, h: 700, at: [1000, 612], body: land() },
          { a: 'mist1', x: -900, y: 420, w: 3200, h: 380, body: mist('mi-a', '#ffe2d4', 0.55, [-300, 600, 560, 34], [500, 560, 620, 26], [1300, 640, 700, 36], [2000, 570, 260, 20]) },
          { a: 'plane', x: 60, y: 40, w: 1300, h: 680, at: [700, 380], body: `<g transform="translate(700 380)"><g data-a="buck"><g transform="scale(1.24)">${plane(faces(crew, 7))}</g></g></g>` },
          { a: 'mist2', x: -900, y: 560, w: 3400, h: 340, body: mist('mi-b', '#bfe0f6', 0.5, [-200, 700, 640, 60], [900, 740, 760, 74], [2000, 690, 480, 50]) },
        ],
        moves: [
          ['sky', { x: [-30, 50], y: [-10, 6] }, 0, 6400], ['sun', { y: [70, 4], x: [-10, 6] }, 0, 6400], ['land', { s: [1.4, 0.88], x: [-150, 40], y: [-20, 8] }, 0, 6400, { ease: 'ease-out' }],
          ['mist1', { x: [-240, 420] }, 0, 6400], ['mist2', { x: [-300, 900] }, 0, 6400],
          ['plane', { x: [330, 60, -40], y: [190, 36, -10], s: [0.74, 0.94, 1], r: [11, 8, 5.500], when: [0, 0.55, 1] }, 0, 6400, { ease: 'ease-out' }], ['buck', { y: [5, -7], r: [-0.8, 0.8] }, 0, 1500, { loop: 1, alt: 1, ease: 'ease-in-out' }], spin,
        ],
      },
      {
        ms: 12100, key: 0.92, fx: 'none',
        say: [[500, 'Between the burning drums, dead centre in your T, something stands looking up.'], [4700, 'It waited three hundred thousand years. It can wait out a little heat.'], [8500, 'You watch the ice the whole way home, and the ice watches back.']],
        cues: [[300, 'play', 'drip', { at: 0, far: 1 }], [1500, 'it', 0.4, { at: 0 }], [7600, 'play', 'icegroan', { at: -0.1, far: 0.6 }]],
        art: (crew) => { const O = [500, 440], big = (a, w, h, body) => ({ a, x: 500 - w / 2, y: 440 - h / 2, w, h, at: O, body: here(body) });
          return [
            { x: 40, y: 60, w: 920, h: 760, body: `<defs>${fade('ic-a', [0, '#a9c8ee'], [1, '#dcebfa'])}</defs><path d="M40 60H960V820H40Z" fill="url(#ic-a)"/>` + mist('ic-b', '#ffe2d2', 0.8, [900, 100, 620]) },
            big('near', 1540, 1540, snow()), big('white', 1860, 1300, white()), big('ball', 640, 640, iris()),
            big('pool', 700, 700, `<defs><radialGradient id="ml-a"><stop offset="0" stop-color="#14285e"/><stop offset=".62" stop-color="#0a1744"/><stop offset="1" stop-color="#050d2c"/></radialGradient>${fade('ml-b', [0, '#3f6fa8'], [0.35, '#a9cbe4'], [0.75, '#d8eaf4'], [1, '#6f9cc8'])}</defs><path d="${ring(30, 328, 26, seeded(12))}" fill="url(#ml-a)"/><g data-a="under" opacity="0"><path d="M-176 -40Q-182 -270 0 -274Q182 -270 176 -40Q164 170 0 262Q-164 170 -176 -40Z" fill="url(#ml-b)"/><circle cx="-68" cy="-34" r="34" fill="#050d2c"/><circle cx="68" cy="-34" r="34" fill="#050d2c"/>${inkline('M70 -262L34 -178L80 -118M-108 96L-62 142L-72 204', '#3f6fa8', 15, 'stroke-linejoin="round"')}</g>`),
            big('near', 1400, 1400, `<g data-a="cast">${cast()}</g>`), big('near', 660, 760, `<g data-a="tee"><defs>${glow('rw-f', '#ff9a3c', 0.95)}</defs>` + TEE.map((d) => drum(...d)).join('') + `<g data-a="lit">${TEE.map((d, i) => blaze(...d, i)).join('')}</g>` + who() + '</g>'),
            big('ball', 640, 640, `<path d="M96 -150L150 -176L188 -128L142 -92L92 -108Z" fill="#fff" opacity=".9"/><path d="M150 -70L170 -78L178 -56L160 -46Z" fill="#fff" opacity=".7"/><path d="M-150 120Q-60 190 60 176L48 190Q-70 208 -164 134Z" fill="#c8fbea" opacity=".5"/>`),
            big('lids', 1860, 1360, lids()), big('lid', 1700, 1800, shut()),
            { a: 'mist1', x: -900, y: 40, w: 3000, h: 800, body: mist('mi-c', '#ffffff', 0.7, [-200, 260, 520, 90], [700, 620, 600, 110], [1600, 300, 420, 80]) },
            { body: cabin(crew) },
          ]; },
        moves: [
          // last of all it looks round, at whoever is at the window
          ['near', { s: climb(1), x: LOOK }, 0, RISE], ['pool', { s: climb(1), x: LOOK, o: seen(0.34, 0.47) }, 0, RISE], ['ball', { s: EYES, x: LOOK, o: seen(0.27, 0.42) }, 0, RISE],
          ['white', { s: EYES, o: seen(0.32, 0.48) }, 0, RISE], ['lids', { s: EYES }, 0, RISE], ['cast', { o: [1, 1, 0, 0], when: [0, 0.3, 0.45, 1] }, 0, RISE],
          ['lid', { o: [0, 0] }, 0, 10], ['mist1', { x: [-500, 700], o: [0.9, 0.35, 0.5, 0.2] }, 0, 14000],
          ['lit', { o: [1, 0.86] }, 0, 460, { loop: 1, alt: 1, ease: 'ease-in-out' }],
        ],
        late: [10500, [['tee', { o: [1, 0] }, 600, 10], ['under', { o: [0, 1] }, 600, 10], ['lid', { y: [-1, -0.94, 0, 0, -0.94, -1].map((k) => k * 438), o: [0, 1, 1, 1, 1, 0], s: 1 / EYE, when: [0, 0.03, 0.2, 0.55, 0.96, 1] }, 0, 1800]]],
      },
    ],
  });
})();
