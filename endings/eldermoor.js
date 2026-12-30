/* ============================================================
   THE WRECK OF THE ELDERMOOR — how it ends

   Three short, three long, three short, and by the light of it there is
   somebody very tall at your elbow. The raft goes over the reef. Behind it, on
   the beach where you started, one of them stands and watches you go. It never
   had to follow anybody: wherever you went, there was one there already.
   ============================================================ */
(function () {
  const { room, figure, breeze, faces, span, soft, mix, mist } = ENDING.kit;
  const { n1, some, seeded, rect, line, face, side, slab, fade, across, glow, dots, inkline, ridge, bend, crowns, stars, palm } = ART.paint;
  const { tall, flag } = SCENARIOS.find((s) => s.id === 'eldermoor').kit;

  const CORAL = '#ff8a66', HOT = '#ffe3cf', DARK = '#0a0a16', SEA = '#1b3864', ROUND = 'stroke-linecap="round" stroke-linejoin="round"';

  /** One of them, near enough to see what it has walked through. It is drawn over `tall`, in the same place. */
  function near(x, y, h, rim, a = 1) {
    const w = seeded(5), weed = (c, k) => some(17, (i) => { const u = i / 16, X = 97 + u * 25, Y = i % 3 ? 306 + w() * 12 : 330 + w() * 70, l = 26 + w() * 58; return `M${n1(X + k)} ${n1(Y)}q${i % 2 ? 2 : -2} ${n1(l / 2)} ${n1((i % 3 - 1) * 1.4)} ${n1(l)}`; });
    return `<g transform="translate(${x} ${y}) scale(${(h / 213).toFixed(3)}) translate(-110 -486)" ${ROUND} fill="none"><path d="M95 422l-3.500 19M95 422l-1 24M95 422l1.500 22M96 422l3.500 17M123 422l-3.500 17M123 422l-1.500 22M123 422l1 24M123 422l3.500 19" stroke="#0b0714" stroke-width="1.500"/>`
      + `<path d="${weed('', 0)}" stroke="#12302f" stroke-width="2"/><path d="${(w(), weed('', -0.6))}" stroke="#2f6a5c" stroke-width=".7"/><path d="M104 310Q100 350 103 392M108.500 303V398M113.500 312Q117 350 113 390" stroke="#3a2034" stroke-width=".8"/><path d="M101 303Q109 309 117 303M100.500 306Q109 312 117.500 306" stroke="#8a5f42" stroke-width="1.400"/>`
      + `<g opacity="${a}" stroke="${rim}"><path d="M97.300 484L100 392Q96.600 340 102.300 307Q104.800 297.200 108 296.700M102.700 288Q101.800 273.400 109 273.300Q112.400 273.400 114 276.400" stroke-width="1.500"/><path d="M100.400 313Q90.400 372 93.300 422M93.200 424l-3 17M110 406L106.500 484" stroke-width="1.100"/></g></g>`;
  }

  /* ---------- 1: the signal ---------- */
  const FROM = [694, 604], SHOT1 = 8000;
  let clock = 620;
  const SOS = [0, 0, 0, 1, 1, 1, 0, 0, 0].map((long, i) => { const at = clock; clock += long ? 560 : 340; return { long, at, x: 500 + i * 92 + (i > 2 ? 14 : 0) + (i > 5 ? 14 : 0), y: (long ? 142 : 212) + [0, -16, 6, 10, -12, 6, -6, -18, 2][i] }; });
  const star = (id, x, y, k) => `<defs>${glow(id, '#ff5a36', 0.95)}</defs><circle cx="${x}" cy="${y}" r="${128 * k}" fill="url(#${id})" opacity=".85"/><circle cx="${x}" cy="${y}" r="${58 * k}" fill="url(#${id})"/><path d="${some(8, (i) => { const a = i / 8 * Math.PI * 2 + 0.2, r = (i % 2 ? 17 : 27) * k; return `M${n1(x + Math.cos(a) * 8 * k)} ${n1(y + Math.sin(a) * 8 * k)}L${n1(x + Math.cos(a) * r)} ${n1(y + Math.sin(a) * r)}`; })}" stroke="${HOT}" stroke-width="${n1(2.6 * k)}" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${n1(10.5 * k)}" fill="#fff6ec"/>`;
  /** A flare with its smoke behind it. The sheet grows out of the hand that let it go. */
  const flare = (f, i) => { const k = f.long ? 1 : 0.62, x = Math.min(f.x, FROM[0]) - 140, d = `M${FROM[0]} ${FROM[1]}Q${n1(mix(FROM[0], f.x, 0.42))} ${n1(mix(FROM[1], f.y, 0.86))} ${f.x} ${f.y}`;
    return { a: 'fl' + i, x, y: f.y - 140, w: Math.abs(f.x - FROM[0]) + 280, h: FROM[1] - f.y + 160, at: FROM, body: `<defs>${fade(`t${i}-`, [0, '#ffd9c4', 0.85], [0.3, '#ff9a7c', 0.4], [1, '#ff8a66', 0])}</defs>` + inkline(d, `url(#t${i}-)`, f.long ? 7 : 4.4, 'stroke-linecap="round"') + inkline(d, `url(#t${i}-)`, 2, 'stroke-linecap="round"') + star(`f${i}-`, f.x, f.y, k) }; };
  const up = (f, i) => { const long = SHOT1 + 800 - f.at, t = 640 / long; return [['fl' + i, { s: [0, 0.55, 0.84, 0.96, 1, 1], y: [0, 0, 0, 0, 0, 22], when: [0, 0.25 * t, 0.5 * t, 0.75 * t, t, 1] }, f.at, long], ['fl' + i, { o: [1, 0.84] }, f.at + 640, 100 + i * 17, { loop: 1, alt: 1 }]]; };
  /** The same light on everything it falls on. */
  function lights() {
    const r = seeded(9);
    let b = `<defs>${glow('l-a', '#ff5a3c', 0.62)}${glow('l-b', '#ff7a50', 0.7)}${fade('l-s', [0, '#ff7a58', 0.62], [1, '#ff5a4a', 0.12])}</defs><ellipse cx="880" cy="190" rx="900" ry="360" fill="url(#l-a)"/><path d="M552 484H1300L1350 655Q1100 640 820 634T300 636L470 640Z" fill="url(#l-s)"/>`;
    b += `<g opacity=".78">${face([[404, 262], [446, 318], [462, 388], [520, 418], [552, 486], [528, 482], [494, 432], [446, 402], [424, 322]], CORAL)}${face([[1412, 200], [1366, 246], [1352, 330], [1310, 376], [1316, 452], [1290, 520], [1340, 500], [1362, 420], [1392, 360], [1400, 280]], CORAL)}</g><g opacity=".42">${face([[330, 244], [404, 262], [424, 322], [446, 402], [494, 432], [528, 482], [496, 480], [430, 410], [396, 330]], '#e85a50')}${face([[176, 118], [214, 176], [296, 196], [270, 300], [222, 260]], '#e85a50')}${face([[1436, 128], [1412, 200], [1400, 280], [1440, 262], [1472, 170]], '#e85a50')}${face([[1392, 360], [1362, 420], [1340, 500], [1420, 520], [1470, 420], [1450, 330]], '#c8485a')}</g>`;
    b += inkline('M60 86L104 68L176 116L214 174L296 194L330 242L404 260L446 316L462 386L520 416L552 484M1540 38L1500 90L1436 126L1412 198L1366 244L1352 328L1310 374L1316 450L1292 518', '#ffc0a0', 5, 'stroke-linejoin="round"');
    b += `<ellipse cx="800" cy="730" rx="860" ry="110" fill="url(#l-b)"/>` + inkline('M0 662Q120 628 300 636T560 646T820 634T1100 642T1360 632T1600 656', '#ffd0b8', 4.4, 'stroke-linecap="round"') + palm(66, 742, 480, -60, 1.6, '#0a0f20', CORAL) + palm(142, 730, 330, 60, 1.2, '#0c1226', CORAL);
    return b + [[3.4, HOT, 0.8], [5, '#ff9a78', 0.7]].map(([w, c, o], k) => `<path d="${SOS.map((f) => some(f.long ? 9 : 6, () => { const v = r(), W = (10 + r() * 44) * (0.5 + v) * (f.long ? 1.3 : 0.9); return `M${n1(f.x + (r() - 0.5) * (26 + v * 60) - W / 2)} ${n1(490 + v * v * 128)}h${n1(W)}`; })).join('')}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}" fill="none"/>`).join('');
  }
  /** She has turned: green on your left, red on your right, and a white light over both. */
  const bow = (id) => `<defs>${glow(id + 'w', '#fff3d6', 0.95)}${glow(id + 'r', '#ff5a4a', 0.9)}${glow(id + 'g', '#5af0a0', 0.9)}${across(id + 'h', [0, '#8a4a5a'], [0.14, '#2b3560'], [0.5, '#1b2650'], [0.502, '#101a3a'], [1, '#0b1330'])}</defs>`
    + face([[-46, -64], [0, -72], [46, -64], [38, -24], [15, 2], [0, 8], [-15, 2], [-38, -24]], `url(#${id}h)`) + inkline('M-46 -64L0 -72L46 -64', '#ffc890', 3) + inkline('M0 -72V8', '#6f7fb8', 1.6) + inkline('M-24 2q24 14 48 0', '#e8f4f4', 3, ROUND)
    + slab(rect(-30, -96, 60, 28), -2, -3, '#ffb890', '#1b2650') + slab(rect(-40, -114, 80, 17), -2, -3, '#ffb890', '#16203f') + some(6, (i) => face(rect(-34 + i * 12, -110, 8, 8), '#ffe0a0')) + slab(rect(-11, -140, 22, 26), -3, -2, '#ffb890', '#a3382c') + inkline('M0 -140V-196M-20 -176H20', '#101a34', 3.4)
    + `<circle cx="-42" cy="-70" r="24" fill="url(#${id}g)"/><circle cx="-42" cy="-70" r="4" fill="#d8ffe8"/><circle cx="42" cy="-70" r="24" fill="url(#${id}r)"/><circle cx="42" cy="-70" r="4" fill="#ffe0d8"/><circle cy="-198" r="60" fill="url(#${id}w)"/><circle cy="-198" r="6" fill="#fff"/>`;
  const beam = (id, x, y, long, wide, a) => `<defs>${across(id, [0, '#fff3d6', 0], [0.75, '#fff3d6', a * 0.6], [1, '#fff3d6', a])}</defs><path d="M${x} ${y}L${x - long} ${y - wide / 2}V${y + wide / 2}Z" fill="url(#${id})"/>`;
  /** Everybody on the sand, and one of them with a hand up. */
  const ashore = (crew) => { const all = faces(crew, 7), n = all.length, spots = [660, 566, 984, 486, 1066, 410, 1146]; return all.map((f, i) => { const x = spots[i], h = 186 - (i % 3) * 9, y = 812 - (i % 2) * 14; return `<ellipse cx="${x}" cy="${y + 3}" rx="44" ry="7" fill="#100814" opacity=".55"/>` + figure(x, y, h, { face: f, kind: i % 3, rim: CORAL, lit: 1, flip: i === 2 || i === 4, scarf: ['#d9695a', '#e0a050', '#58a8a0'][i % 3], arm: i ? ['down', 'wave', 'cover', 'down'][i % 4] : 'wave', a: i && i % 4 === 1 ? 'hail' : '' }); }).join(''); };

  /* ---------- the island, from the water ----------
     The same place twice: in the light of the flares, and (`day` 0) without it. The water's edge is y 566 to 610. */
  const HILL = [[150, 566], [236, 500], [340, 462], [450, 414], [560, 372], [660, 318], [760, 272], [850, 246], [940, 262], [1030, 306], [1100, 326], [1180, 312], [1250, 332], [1330, 396], [1420, 452], [1500, 512], [1560, 566]];
  const FOLD = [[430, 500], [540, 470], [680, 452], [820, 418], [960, 414], [1100, 440], [1240, 470], [1380, 506], [1470, 560]], WOOD = [[450, 556], [486, 522], [600, 508], [720, 520], [860, 500], [1000, 508], [1120, 526], [1230, 566]];
  /** Where they are standing: feet, and how tall. One for every lock you opened; `sand` begins with the one you can see. */
  const THEM = { ridge: [[462, 416, 86], [604, 366, 92], [716, 310, 100], [850, 262, 96], [1220, 334, 74], [1384, 440, 78]], roof: [[1116, 292, 56]], wood: [[1062, 530, 88]], cove: [[170, 412, 74], [377, 450, 68]], deck: [[908, 558, 98], [982, 562, 92]], sand: [[610, 604, 150], [297, 584, 56], [1050, 605, 110], [1196, 593, 92]], sea: [[236, 654, 196]] };
  function island(day, id, them = {}) {
    const c = day ? { far: '#5e3a66', e1: '#ff9a72', h1: ['#7a3f5c', '#3a2450'], e2: '#f07a5e', h2: ['#57305a', '#2a1a40'], e3: '#ff8a62', h3: ['#331a3e', '#150c24'], sand: ['#ffc896', '#c4705a'], c1: '#ff9a78', c2: '#9a4c62', c3: '#40285a', hull: ['#a5603c', '#3a1a1c'], hl: '#ffd0a0', wet: '#e8806a', foam: '#ffe9da', palm: '#170c20', pr: CORAL }
      : { far: '#1b1e4a', e1: '#2c3468', h1: ['#1a1f4c', '#0e1130'], e2: '#262c5c', h2: ['#131844', '#0b0e2a'], e3: '#20264f', h3: ['#0c1030', '#070a1c'], sand: ['#3a3f6e', '#22274e'], c1: '#343f74', c2: '#20284f', c3: '#141a3a', hull: ['#1f1d3c', '#0b0d20'], hl: '#3e477c', wet: '#2a3060', foam: '#6f7cb0', palm: '#070a1a', pr: '#232a52' };
    const who = (k) => (them[k] || []).map(([x, y, h]) => tall(n1(x - h * 0.013), y - 1, h, c.e1) + tall(x, y, h, day ? '#0b0714' : '#04060f')).join('');
    const wood = (p, s, e, f, seed, dx, dy) => crowns(p.map(([x, y]) => [x + dx, y + dy]), s, e, seed, 577) + crowns(p, s, f, seed, 577);
    let b = `<defs>${['h1', 'h2', 'h3', 'hull'].map((k) => fade(id + k, [0, c[k][0]], [1, c[k][1]])).join('')}${fade(id + 'sd', [0, c.sand[0]], [1, c.sand[1]])}${glow(id + 'rd', '#ff5a4a', 0.95)}${glow(id + 'lm', '#ffc873', 0.95)}${glow(id + 'gr', '#7ff0b0', 0.9)}</defs>`;
    b += ridge(20, 1640, 566, 96, 135, c.far, 12, 568) + who('ridge') + wood(HILL, 25, c.e1, `url(#${id}h1)`, 5, -4, -6);
    // the mast on the hill, and the hut under it with somebody's set still on
    b += who('roof') + slab(rect(1092, 300, 44, 26), -3, -3, c.e1, c.c3) + face([[1086, 301], [1114, 288], [1142, 301]], c.c2) + face(rect(1102, 307, 11, 9), '#a8ffcc') + `<circle cx="1107" cy="311" r="26" fill="url(#${id}gr)" opacity=".5"/>` + inkline(`M1172 316L1181 176M1192 316L1183 176M1182 176V156` + some(9, (i) => `M${n1(1173 + i)} ${316 - i * 15}L${n1(1190 - i)} ${301 - i * 15}M${n1(1191 - i)} ${316 - i * 15}L${n1(1174 + i)} ${301 - i * 15}`), day ? '#2a1636' : '#060918', 2.2) + (day ? inkline('M1171 316L1180 176', CORAL, 1.4) : '') + `<circle cx="1182" cy="154" r="22" fill="url(#${id}rd)"/><circle cx="1182" cy="154" r="3" fill="#ffd8d0"/>`;
    b += wood(FOLD, 21, c.e2, `url(#${id}h2)`, 8, -3, -5);
    b += who('wood');
    // the cove: two heads, and two torches still burning between them
    const head = (p, l) => side(p, 0, -4, c.e1) + face(p, c.c3) + l.map(([q, k]) => face(q, k)).join('');
    b += face([[250, 578], [342, 578], [348, 596], [238, 596]], `url(#${id}sd)`) + [[272, 566], [322, 564]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="26" fill="url(#${id}lm)"/><path d="M${x} ${y}v16" stroke="#2a1636" stroke-width="2"/><path d="M${x} ${y + 2}q-6 -4 0 -14q6 10 0 14Z" fill="#ffe9b0"/>`).join('') + who('cove')
      + head([[66, 604], [80, 520], [104, 470], [128, 432], [168, 404], [206, 418], [232, 462], [246, 520], [262, 566], [256, 604]], [[[[206, 418], [232, 462], [246, 520], [262, 566], [256, 604], [228, 590], [214, 520], [196, 470]], c.c1], [[[168, 404], [206, 418], [196, 470], [214, 520], [180, 540], [150, 470]], c.c2]])
      + head([[334, 604], [330, 560], [344, 508], [356, 462], [392, 436], [430, 452], [462, 500], [486, 566], [480, 604]], [[[[334, 604], [330, 560], [344, 508], [356, 462], [392, 436], [384, 480], [370, 530], [362, 604]], c.c1], [[[392, 436], [430, 452], [440, 510], [410, 560], [370, 530], [384, 480]], c.c2]]);
    b += wood(WOOD, 17, c.e3, `url(#${id}h3)`, 11, -2, -4);
    // the beach you woke up on, and what it looks like wet
    const shore = 'M428 574Q470 598 560 598T720 610T880 609T1060 606T1200 594Q1240 590 1266 572';
    b += mist(id + 'wt', c.wet, 0.95, [600, 604, 230, 40], [860, 612, 300, 48], [1100, 606, 210, 38]) + `<path d="${shore}Q1000 554 800 558T428 574Z" fill="url(#${id}sd)"/>` + inkline('M52 606q28 6 54 0t54 0t54 0t48 -1M324 606q26 6 50 0t50 0t62 -2M1268 578q36 5 72 0t72 0t72 0t96 -1', c.foam, 2.4, `${ROUND} opacity=".8"`) + inkline(shore, c.foam, 3, ROUND) + inkline('M486 603Q560 606 650 616T860 618T1050 615T1186 604', c.foam, 1.6, `${ROUND} opacity=".6"`);
    b += inkline(some(9, (i) => `M${n1(640 + i * 24)} ${n1(598 - i * 3.6 + (i % 2) * 6)}q6 3 12 0`), day ? '#7a3f4a' : '#161a3c', 3, ROUND);
    // the Eldermoor
    const hull = [...bend([812, 504], [900, 548], [1010, 548], 9), [1002, 562], [1016, 574], [1000, 588], [1010, 606], ...bend([1010, 606], [900, 612], [838, 600], 6), ...bend([838, 600], [812, 560], [812, 504], 6)], rib = (x, y, w) => side([...bend([x, 606], [x + w, 580], [x + w * 0.6, y], 6), ...bend([x + w * 0.6 + 5, y + 1], [x + w + 7, 580], [x + 7, 606], 6)], -2, -1, c.hl) + face([...bend([x, 606], [x + w, 580], [x + w * 0.6, y], 6), ...bend([x + w * 0.6 + 5, y + 1], [x + w + 7, 580], [x + 7, 606], 6)], c.hull[1]);
    b += slab([[944, 552], [951, 552], [949, 398], [945, 398]], -2, 0, c.hl, c.hull[1]) + inkline('M947 400L816 500M947 400L1040 600', c.hull[1], 1.4) + (day ? 'CORAL'.split('').map((l, i) => `<g opacity=".9">${flag(l, 953, 404 + i * 21, 27, 18)}</g>`).join('') : some(5, (i) => face(rect(953, 404 + i * 21, 27, 18), i % 2 ? '#1a1f48' : '#232a56')));
    b += who('deck') + rib(1020, 540, 10) + rib(1038, 556, 12) + rib(1058, 574, 12) + side(hull, -4, -4, c.hl) + face(hull, `url(#${id}hull)`) + inkline(some(4, (i) => line(bend([813 + i, 520 + i * 18], [900, 560 + i * 12], [1006, 562 + i * 11], 8))), day ? '#4a2016' : '#0a0c1e', 1.4, 'opacity=".8"') + `<circle cx="868" cy="560" r="24" fill="url(#${id}lm)"/><circle cx="868" cy="560" r="5" fill="#ffe0a0"/>`;
    b += [[478, 600, 150, -22, 0.55], [512, 594, 118, 26, 0.45], [724, 590, 128, 22, 0.5], [760, 594, 160, -14, 0.56], [1096, 598, 142, 24, 0.55], [1140, 594, 112, -18, 0.45]].map(([x, y, h, l, k]) => palm(x, y, h, l, k, c.palm, c.pr)).join('');
    b += who('sand') + (them.sand || []).slice(0, 1).map(([x, y, h]) => `<g transform="matrix(1 0 0 -.42 0 ${n1(y * 1.42)})" opacity=".4">${tall(x, y, h)}</g>` + near(x, y, h, day ? CORAL : '#39427a')).join('');
    // and one that has come out to meet you, up to its knees
    return b + (them.sea || []).map(([x, y, h]) => `<clipPath id="${id}cp"><path d="M${x - 60} ${y - h}h120V${y}h-120Z"/></clipPath><g transform="matrix(1 0 0 -.5 0 ${y * 1.5})" opacity=".45" clip-path="url(#${id}cp)">${tall(x, y + h * 0.16, h * 1.16)}</g><g clip-path="url(#${id}cp)">${tall(n1(x - h * 0.013), y + h * 0.16 - 1, h * 1.16, c.e1)}${tall(x, y + h * 0.16, h * 1.16, day ? '#0b0714' : '#04060f')}</g>` + inkline(`M${x - 26} ${y + 1}q26 7 52 0M${x - 46} ${y + 8}q46 12 92 0`, c.foam, 1.8, `${ROUND} opacity=".8"`)).join('');
  }
  /** Nine flares, burning over it; they come down very slowly. */
  const OVER = SOS.map((f, i) => ({ k: f.long ? 0.95 : 0.6, x: 176 + i * 92 + (i > 2 ? 14 : 0) + (i > 5 ? 14 : 0), y: (f.long ? 132 : 196) + [0, -14, 6, 8, -12, 4, -6, -16, 2][i] }));
  const glare = (id) => ({ x: -20, y: -110, w: 1240, h: 680, at: [610, 566], body: mist(id, '#ff5a3c', 0.6, [600, 180, 600, 270]) });
  const over = (a) => OVER.map((f, i) => ({ a: `${a} st${i}`, x: f.x - 140, y: f.y - 140, w: 280, h: 280, at: [610, 566], body: star(`o${i}-`, f.x, f.y, f.k) }));
  /** Open water, and the swell on it: `len` from crest to crest, so that it can run for ever. */
  const water = (id, stops) => `<defs>${fade(id, ...stops)}</defs><path d="M-20 566H1620V920H-20Z" fill="url(#${id})"/>`;
  function swell(a, id, y, amp, len, top, low, crest) {
    const r = seeded(Math.round(y)), n = Math.ceil(1600 / len) + 3, mark = Array.from({ length: 5 }, () => [r() * len, r(), 20 + r() * 60]), wave = (x) => y - amp * Math.cos(x / len * Math.PI * 2) - amp * 0.35 * Math.cos(x / len * Math.PI * 4 + 1);
    const p = Array.from({ length: n * 16 + 1 }, (_, i) => [-len + i * len / 16, wave(i * len / 16)]), d = line(p);
    return { a, x: -len, y: y - amp * 2, w: n * len, h: 930 - y + amp * 2, body: `<defs>${fade(id, [0, top[0], top[1]], [0.35, low[0], low[1]], [1, low[0], 1])}</defs><path d="${d}V940H${-len}Z" fill="url(#${id})"/>` + inkline(d, crest, 2.4, `opacity=".75" ${ROUND}`) + inkline(some(n, (i) => mark.map(([x, v, w]) => `M${n1(-len + i * len + x)} ${n1(wave(x) + 12 + v * amp * 3)}h${n1(w)}`).join('')), crest, 2.6, `opacity=".4" ${ROUND}`) };
  }
  const SEA2 = (id) => water(id + '-a', [[0, '#b8606a'], [0.08, '#7a4470'], [0.34, '#37306a'], [1, '#141a48']]) + mist(id + '-b', '#ff7a58', 0.5, [560, 600, 560, 60]);
  const drift = (a, len, ms) => [a, { x: [0, -len] }, 0, ms, { loop: 1 }];

  /* ---------- 2: over the reef ----------
     The raft, side on, round 0,0 on the water; 700 long. Five logs, in the order they were lashed. */
  function raft(crew) {
    const L = [130, 170, 90, 150, 110], log = (i) => { const w = L[i] * 4.3, x = -w / 2 + (i % 2) * 22 - 6, y = -4 - i * 15; return `<path d="M${n1(x)} ${y - 20}H${n1(x + w)}Q${n1(x + w + 13)} ${y} ${n1(x + w)} ${y + 20}H${n1(x)}Z" fill="url(#rf-l)"/>` + inkline(`M${n1(x)} ${y - 20}H${n1(x + w)}`, '#ffb48c', 3.4) + inkline(`M${n1(x + w * 0.2)} ${y + 3}h${n1(w * 0.16)}M${n1(x + w * 0.62)} ${y - 5}h${n1(w * 0.22)}M${n1(x + w * 0.4)} ${y + 10}h${n1(w * 0.12)}`, '#2c1618', 2.4, ROUND) + `<ellipse cx="${n1(x)}" cy="${y}" rx="9" ry="20" fill="#f0c090"/><ellipse cx="${n1(x)}" cy="${y}" rx="4.500" ry="10.500" fill="none" stroke="#a5714f" stroke-width="2.400"/>`; };
    let b = `<defs>${fade('rf-l', [0, '#d98a62'], [0.3, '#7d4a38'], [1, '#24121f'])}${across('rf-s', [0, '#ffd2b0'], [0.4, '#fff0cb'], [0.72, '#f0c4a0'], [1, '#b98a80'])}${fade('rf-d', [0, '#c48660'], [1, '#6d4336'])}${glow('rf-w', '#ffc873', 0.85)}</defs>` + log(4) + log(3) + log(2);
    // the deck, the mast, and the sail that was on the reef the day you got here
    b += slab([[-262, -34], [262, -34], [238, -76], [-238, -76]], 0, -3, '#ffd2a8', 'url(#rf-d)') + inkline(some(11, (i) => `M${-218 + i * 44} -36L${n1(-198 + i * 39.6)} -75`), '#3a2020', 2.2) + face(rect(-262, -34, 524, 10), '#3a2020');
    b += inkline('M16 -556L-252 -60M16 -556L258 -62', '#1c1020', 2.6) + slab([[8, -56], [24, -56], [20, -560], [12, -560]], -4, 0, '#ffb48c', '#4a2820') + inkline('M22 -128L276 -112', '#4a2820', 9, ROUND) + inkline('M22 -131L276 -115', '#ffb48c', 2.6, ROUND);
    b += `<path d="M26 -540Q196 -380 276 -120Q150 -146 26 -134Z" fill="url(#rf-s)"/><path d="M26 -540Q196 -380 276 -120Q236 -130 196 -136Q150 -360 26 -540Z" fill="#a07a80" opacity=".6"/>` + inkline('M26 -430Q88 -420 118 -398M26 -330Q110 -322 172 -296M26 -232Q130 -232 222 -204', '#a5714f', 2.4, 'opacity=".7"') + `<path d="M58 -300L120 -290L112 -236L54 -242Z" fill="#7a4a72"/>` + inkline('M58 -300L120 -290L112 -236L54 -242Z', '#ffe0c0', 2.4, 'stroke-dasharray="7 6"') + `<path d="M150 -214L196 -206L192 -168L148 -174Z" fill="#c8574a"/>` + inkline('M150 -214L196 -206L192 -168L148 -174Z', '#ffe0c0', 2.4, 'stroke-dasharray="7 6"') + inkline('M26 -540V-134', '#fff6e4', 4);
    b += log(1) + log(0) + inkline('M-176 -52Q-184 -14 -176 22M-168 -52Q-176 -14 -168 22M168 -52Q160 -14 168 22M176 -52Q168 -14 176 22', '#f0d0a0', 4.4, `stroke-dasharray="8 3"`);
    // the oar, the lamp he left, and the water it is all pushing through
    return b + inkline('M284 14q26 -10 48 2q22 -8 40 6M-306 18q-34 -6 -62 6q-30 -4 -58 6', '#ffe9da', 4.4, ROUND) + inkline('M-196 -96L-392 26', '#3a2020', 9, ROUND) + inkline('M-198 -100L-394 22', '#ffb48c', 2.6, ROUND) + inkline('M8 -208h-30v12', '#1c1020', 3) + `<circle cx="-22" cy="-180" r="150" fill="url(#rf-w)" opacity=".75"/>` + slab(rect(-31, -196, 18, 26), -2, -2, '#ffe0a0', '#5a3230') + face(rect(-28, -192, 12, 18), '#fff2c0');
  }
  const aboard = (crew) => { const all = faces(crew, 7), n = all.length, spots = n < 4 ? [-176, 128, 62, -92] : [-206, 170, 82, -130, 220, -66, 126]; return all.map((f, i) => figure(spots[i], -44 - (i % 2) * 14, 158 - (i % 3) * 9, { face: f, kind: i % 3, rim: '#ffb48c', lit: -1, flip: i === 0 || i === 3, scarf: ['#d9695a', '#e0a050', '#58a8a0'][i % 3], arm: ['hold', 'point', 'down', 'cover'][i % 4] })).join(''); };
  const reef = () => [[60, 704, 170, 60], [300, 714, 110, 32], [520, 708, 190, 74], [800, 718, 90, 24], [990, 706, 150, 48]].map(([x, y, w, h]) => { const p = [[x, y], [x + w * 0.16, y - h * 0.7], [x + w * 0.42, y - h], [x + w * 0.62, y - h * 0.62], [x + w * 0.84, y - h * 0.74], [x + w, y]];
    return side(p, -4, -5, CORAL) + face(p, '#1a1638') + face([p[0], p[1], p[2], [x + w * 0.5, y - h * 0.4], [x + w * 0.36, y]], '#4a2c58') + inkline(`M${x - 26} ${y + 1}q${n1(w * 0.12)} -8 ${n1(w * 0.24)} 0t${n1(w * 0.24)} 0t${n1(w * 0.24)} 0t${n1(w * 0.24)} 0t${n1(w * 0.24)} 0`, '#ffe9da', 5, ROUND) + inkline(`M${x - 44} ${y + 11}h${n1(w * 0.5)}M${n1(x + w * 0.62)} ${y + 12}h${n1(w * 0.44)}`, '#ffb9a4', 2.6, `${ROUND} opacity=".7"`); }).join('');

  /* ---------- 3: what stands there ---------- */
  const S0 = 3.6, S1 = 0.78, X0 = 190, X1 = -110, pull = (t) => S1 * Math.exp(Math.log(S0 / S1) * (1 - soft((t - 900) / 8200)));
  /** Whose eyes open when: the one on the sand first, and at the end the ones you had not seen. */
  const EYES = [THEM.sand.slice(0, 1), [...THEM.cove, ...THEM.sea], THEM.ridge.slice(0, 4), [...THEM.sand.slice(1), ...THEM.deck], [...THEM.roof, ...THEM.wood, ...THEM.ridge.slice(4)], [[520, 540, 60], [660, 556, 60], [700, 470, 60], [820, 500, 60], [430, 540, 50], [560, 446, 50], [900, 456, 50], [1010, 470, 50], [330, 500, 46], [780, 380, 46], [960, 330, 46], [640, 420, 46], [1130, 500, 50], [1200, 460, 50]]];
  const eyes = () => EYES.map((g, i) => ({ a: `eyes there e${i}`, x: 100, y: 120, w: 1360, h: 520, at: [610, 566], body: `<defs>${glow(`ey${i}-`, '#cfe8ff', 0.8)}</defs>` + g.map(([x, y, h]) => { const Y = n1(y - h * 0.948), d = n1(2 + h / 150), r = n1(1.5 + h / 420); return `<circle cx="${x - 1}" cy="${Y}" r="${n1(9 + h / 30)}" fill="url(#ey${i}-)" opacity=".7"/><circle cx="${x - 1 - d}" cy="${Y}" r="${r}" fill="#f2faff"/><circle cx="${n1(x - 1 + +d)}" cy="${Y}" r="${r}" fill="#f2faff"/>`; }).join('') }));
  /** The back of the raft, from where you are sitting on it: boards, the ends of five logs, and the oar in its crutch. */
  function stern() {
    const Y = [774, 789, 807, 829, 856, 890, 934], L = (y) => 432 - (y - 774) * 0.62, R = (y) => 1000 + (y - 774) * 0.7, tone = ['#8a5240', '#74402f', '#824a38', '#643628', '#5a3026', '#4a2620'];
    return `<defs>${fade('sn-d', [0, DARK, 0], [0.5, DARK, 0.4], [1, DARK, 0.92])}</defs>`
      + some(5, (i) => { const x = 452 + i * 112 + (i % 2) * 6, w = 78 - (i % 3) * 7, y = 752 + [6, 0, 9, 3, 7][i]; return `<path d="M${x} 790V${y + 8}Q${x} ${y} ${x + 9} ${y}H${x + w - 9}Q${x + w} ${y} ${x + w} ${y + 8}V790Z" fill="#6a3a2c"/><path d="M${x + w * 0.62} 790V${y}H${x + w - 9}Q${x + w} ${y} ${x + w} ${y + 8}V790Z" fill="#3a1e1e"/>` + inkline(`M${x + 1.5} 788V${y + 8}Q${x + 1.5} ${y + 1} ${x + 9} ${y + 1}H${x + w - 9}`, '#ffb48c', 3.4) + inkline(`M${x + w * 0.3} ${y + 10}v14M${x + w * 0.5} ${y + 8}v10`, '#3a1e1e', 2.4, ROUND); })
      + some(6, (i) => { const a = Y[i], b = Y[i + 1] - 3; return face([[L(a), a], [R(a), a], [R(b), b], [L(b), b]], tone[i]) + inkline(`M${n1(L(a))} ${a + 1}H${n1(R(a))}`, i ? '#c47c5e' : '#ffc09a', i ? 2 : 3.4) + inkline(`M${540 + (i * 173) % 300} ${n1((a + b) / 2)}h${60 + (i * 47) % 90}`, '#3a1e1e', 2.4, `${ROUND} opacity=".7"`) + dots([[L(a) + 26, a + 7], [R(a) - 26, a + 7]], 2.4, '#2a1418'); })
      + inkline('M470 806L500 756M500 806L470 758M932 806L962 758M962 806L932 756', '#f0d0a0', 5, `${ROUND} stroke-dasharray="7 3"`)
      + slab([[396, 930], [410, 930], [408, 632], [398, 632]], -3, 0, '#ffb48c', '#3a2020') + inkline('M402 638h32v10', '#1c1020', 4) + slab(rect(424, 648, 22, 32), -3, -3, '#ffe0a0', '#5a3230') + face(rect(428, 653, 14, 22), '#fff2c0')
      + slab([[898, 802], [908, 802], [906, 752], [900, 752]], -2, 0, '#ffb48c', '#3a2020') + inkline('M888 736l15 17l15 -16', '#4a2820', 7, ROUND) + inkline('M700 822L1046 692', '#3a2020', 11, ROUND) + inkline('M699 817L1044 687', '#ffb48c', 3, ROUND) + face([[1030, 703], [1062, 676], [1104, 660], [1112, 672], [1078, 696], [1038, 712]], '#3a2020') + inkline('M1030 703L1062 676L1104 660L1112 672', '#ffb48c', 2.6, ROUND) + inkline('M1062 684q34 10 70 -6', '#ffd0b8', 2.6, `${ROUND} opacity=".6"`)
      + `<path d="M-20 760H1620V930H-20Z" fill="url(#sn-d)"/>`;
  }

  registerEnding({
    id: 'eldermoor', theme: 7900, bed: { surf: 0.26, wind: 0.08 },
    shots: [
      {
        ms: SHOT1, key: 0.97, fx: 'mist',
        say: [[300, 'Three short. Three long. Three short.'], [4450, 'Out on the black water, the ship’s lights swing toward you.']],
        cues: SOS.map((f, i) => [f.at, i ? 'flare' : 'open', 'flare']).concat([[5100, 'play', 'shiphorn', { at: 0.3, far: 0.55 }], [5950, 'it', 0.7, { at: 0.9 }]]),
        art: (crew) => { const cove = room('eldermoor', 3);
          return [
            { body: cove.place }, { a: 'lit', body: lights() }, ...SOS.map(flare), { body: cove.things }, { body: cove.air },
            { a: 'bow', x: 1020, y: 220, w: 240, h: 300, at: [1140, 478], body: `<g transform="translate(1140 480)">${bow('b1')}</g>` },
            { a: 'full', x: 840, y: 180, w: 580, h: 520, at: [1130, 436], body: mist('fu-a', '#fff3d6', 1, [1130, 436, 280, 250], [1130, 442, 190, 150], [1130, 442, 190, 150], [1130, 442, 190, 150], [1130, 446, 120, 90]) },
            { body: ashore(crew) }, { body: cove.front }, { a: 'lit', x: 1380, y: 330, w: 260, h: 600, body: near(1548, 960, 590, CORAL) },
            { a: 'seen', x: 1290, y: 300, w: 360, h: 640, body: mist('se-a', '#fff3d6', 0.6, [1500, 520, 220, 260]) + near(1548, 960, 590, '#fffaf0') },
            { a: 'beam', x: -160, y: 20, w: 1300, h: 760, at: [1140, 400], body: beam('be-a', 1140, 400, 1300, 560, 0.62) },
          ]; },
        moves: [
          ...SOS.flatMap(up),
          ['lit', { o: [0, 0.3, 0.34, 0.8, 0.86, 1], when: [0, 0.25, 0.32, 0.72, 0.78, 1] }, 1000, 3600],
          ['ship', { sx: [1, 0.34, 0.34], o: [1, 1, 0], when: [0, 0.9, 1] }, 4300, 1000], ['full', { s: [0.1, 1, 1, 0.5], o: [0, 1, 1, 0], when: [0, 0.36, 0.56, 1] }, 4840, 960], ['bow', { s: [0.46, 0.46, 0.74], o: [0, 1, 1], when: [0, 0.02, 1] }, 5230, 3600],
          ['beam', { r: [-178, -161, -156, -116, -74, -49, -45], o: [0, 1, 1, 1, 1, 0.95, 0.85], when: [0, 0.16, 0.34, 0.55, 0.78, 0.93, 1] }, 5600, 1900], ['seen', { o: [0, 1, 1, 0], when: [0, 0.3, 0.6, 1] }, 5800, 640],
          ['hail', { r: [0, -16, 6, -12, 0] }, 4900, 1100, { loop: 1 }], ...breeze,
        ],
      },
      {
        ms: 7200, key: 0.62, fx: 'mist',
        say: [[500, 'The winch lets go, and the tide takes the raft.'], [4100, 'The island falls away behind you.']],
        cues: [[80, 'open', 'winch'], [1500, 'play', 'splash', { at: -0.2, far: 0.1 }], [2700, 'play', 'wave', { at: -0.3, far: 0.2 }], [4300, 'play', 'rope', { at: 0.1, far: 0.1 }]],
        art: (crew) => [
          { body: `<defs>${fade('sk-a', [0, '#080b26'], [0.34, '#241c50'], [0.72, '#5a3064'], [1, '#8a4664'])}</defs><path d="M-10 -10H1610V580H-10Z" fill="url(#sk-a)"/>` + stars(110, 0, 0, 1600, 380, 5) },
          { a: 'isle', ...glare('am-a') },
          { body: SEA2('wa') }, { a: 'isle', x: -20, y: 90, w: 1680, h: 580, at: [610, 566], body: island(1, 'i2') }, ...over('isle'),
          swell('w1', 'sw1', 632, 4, 300, ['#8a4c72', 0.35], ['#3a3270', 0.6], '#ffb090'),
          { a: 'ship', x: 1200, y: 300, w: 400, h: 320, at: [1400, 580], body: `<g transform="translate(1400 582)">${bow('b2')}</g>` },
          { a: 'beam', x: 200, y: 300, w: 1200, h: 620, at: [1400, 470], body: beam('be-b', 1400, 470, 1200, 380, 0.42) },
          swell('w2', 'sw2', 672, 8, 400, ['#6a3f72', 0.85], ['#2c2a64', 0.95], '#ff9a80'), { a: 'reef', x: 0, y: 600, w: 1200, h: 160, body: reef() },
          { a: 'raft', x: 340, y: 120, w: 820, h: 660, at: [760, 720], body: `<g transform="translate(760 720)">${raft(crew)}</g>` },
          { a: 'raft', x: 480, y: 480, w: 620, h: 250, at: [760, 720], body: `<g transform="translate(760 720)">${aboard(crew)}</g>` },
          { a: 'raft', x: 760, y: 130, w: 150, h: 110, at: [760, 720], body: `<g transform="translate(772 162)"><g data-a="pen"><path d="M0 0Q34 -12 66 2T128 4L118 30L126 52Q96 66 64 54T0 56Z" fill="#fff0cb"/><path d="M0 0Q34 -12 66 2T128 4" fill="none" stroke="#ffb48c" stroke-width="3"/><path d="M0 40Q34 28 64 40T122 40L126 52Q96 66 64 54T0 56Z" fill="#b98a80" opacity=".6"/>${crew && crew.flag ? `<text x="54" y="42" font-size="40" text-anchor="middle">${crew.flag}</text>` : ''}</g></g>` },
          swell('w3', 'sw3', 742, 12, 520, ['#4a3270', 0.9], ['#1c2058', 1], '#ff8f7c'), swell('w4', 'sw4', 806, 15, 640, ['#2c2860', 1], ['#0e1236', 1], '#d9788a'),
        ],
        moves: [
          ['isle', { s: [1.24, 0.82], x: [90, -150], y: [0, 0] }, 0, 8000], ['ship', { s: [0.62, 0.92], x: [40, -10] }, 0, 8000], ['beam', { r: [-34, -24], x: [40, -10] }, 0, 8000],
          ['reef', { x: [560, -900] }, 0, 8000], ['raft', { x: [-150, 30], y: [4, -10, 3, -9, 4, -10, 2, -9, 3], r: [-1.6, 1.4, -1.5, 1.6, -1.4, 1.5, -1.6, 1.4, -1.5] }, 0, 8000],
          ['pen', { sx: [1, 0.94], sy: 1, r: [-3, 5] }, 0, 430, { loop: 1, alt: 1, ease: 'ease-in-out' }], drift('w1', 300, 15000), drift('w2', 400, 9000), drift('w3', 520, 6200), drift('w4', 640, 4600), ...breeze,
          ...OVER.map((f, i) => ['st' + i, { o: [1, 0.86] }, 0, 100 + i * 17, { loop: 1, alt: 1 }]),
        ],
      },
      {
        ms: 9600, key: 0.9, fx: 'mist',
        say: [[900, 'At the very edge of the flare-light, something tall stands watching you go.'], [5600, 'It does not follow. It has never needed to.']],
        cues: [[600, 'play', 'wave', { at: -0.4, far: 0.4 }], [2600, 'it', 0.55, { at: -0.3 }], [6900, 'play', 'wave', { at: 0.2, far: 0.3 }]],
        art: () => [
          { body: `<defs>${fade('sk-b', [0, '#080b26'], [0.34, '#241c50'], [0.72, '#5a3064'], [1, '#8a4664'])}</defs><path d="M-10 -10H1610V580H-10Z" fill="url(#sk-b)"/>` + stars(110, 0, 0, 1600, 380, 5) },
          { a: 'isle red', ...glare('am-c') },
          { body: SEA2('wc') }, { a: 'dark', body: `<path d="M-10 -10H1610V910H-10Z" fill="#070922" opacity=".72"/>` }, ...over('isle'),
          { a: 'isle day', x: -20, y: 90, w: 1680, h: 640, at: [610, 566], body: island(1, 'i3', THEM) }, { a: 'dark there', x: -20, y: 90, w: 1680, h: 640, at: [610, 566], body: island(0, 'i4', THEM) },
          ...eyes(), swell('w2', 'sx2', 684, 6, 400, ['#6a3f72', 0.4], ['#2c2a64', 0.75], '#ff9a80'), swell('w3', 'sx3', 744, 10, 520, ['#4a3270', 0.9], ['#1c2058', 1], '#ff8f7c'),
          { a: 'dark', x: -10, y: 650, w: 1620, h: 260, body: `<path d="M-10 700Q800 660 1610 700V910H-10Z" fill="#070922" opacity=".5"/>` }, { body: stern() }, { a: 'lamp', x: 160, y: 430, w: 560, h: 470, at: [435, 664], body: mist('la-a', '#ffc873', 0.75, [435, 664, 260, 230]) },
        ],
        moves: [
          ['isle', { s: span(49, (u) => +pull(u * 9800).toFixed(4)), x: span(49, (u) => +mix(X1, X0, (pull(u * 9800) - S1) / (S0 - S1)).toFixed(2)) }, 0, 9800], ['there', { s: S1, x: [X1, X1] }, 0, 1], ['dark', { o: [0, 0] }, 0, 1], ['eyes', { o: [0, 0] }, 0, 1],
          ['w2', { o: [0, 1] }, 3200, 2600], drift('w2', 400, 9000), drift('w3', 520, 6200), ['lamp', { o: [1, 0.78, 0.95, 0.84, 1] }, 0, 1700, { loop: 1, alt: 1 }],
          ...OVER.map((f, i) => ['st' + i, { o: [1, 0.86] }, 0, 100 + i * 17, { loop: 1, alt: 1 }]),
        ],
        // the flares go out the way they went up; and then they are looked back at
        late: [10000, [
          ...OVER.map((f, i) => ['st' + i, { o: [0.9, 1, 0] }, Math.floor(i / 3) * 1500 + (i % 3) * 190, 700]), ['red', { o: [1, 0] }, 0, 4400], ['day', { o: [1, 0] }, 4700, 700], ['dark', { o: [0, 0.3, 0.3, 0.68, 0.68, 1], when: [0, 0.2, 0.36, 0.56, 0.7, 1] }, 300, 4400],
          ...EYES.map((e, i) => ['e' + i, { o: [0, 1, 1, 0], when: [0, 0.02, 0.98, 1] }, 6200 + [0, 1500, 2300, 2900, 3400, 4600][i], 7300 + i * 1330, { loop: 1 }]),
        ]],
      },
    ],
  });
})();
