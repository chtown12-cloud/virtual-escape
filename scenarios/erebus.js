/* ============================================================
   SCENARIO: STATION EREBUS (Antarctic research station)
   Nine days of radio silence. The plane drops you at the flag line.
   Core E-9 is open, and its meltwater has been walking around.
   Get the generator going, bring the plane down, and leave.

   Built on the reset grammar (see PUZZLES.md): locks that look like locks,
   and whatever opens them somewhere else in the room. Each object carries
   its own art into the room as `sprite`; the backdrops below are only the
   place.
   ============================================================ */
(function(){
const SCENES={};

/* ---------- what the station stands in, and what is walking round it ---------- */
const { n1, some, seeded, rect, arc, line, face, side, slab, fade, across, glow, surge, dusk, dots, inkline, planks, plates, truss, ridge, bend, stars, boards } = ART.paint;
const DARK = '#0b1026', LAMP = '#ffc56a', WARM = '#ffd0b0', FROST = '#cfeaff', DEEP = '#1a2352', IT = '#090c1c';
/** Snow lying along the top of something, from x0 to x1: `y` is the edge it lies on and `d` how deep it is. */
const cap = (x0, x1, y, d, seed, top = '#fff1e6', under = '#9aa3dc') => {
  const r = seeded(seed), n = Math.max(2, Math.round((x1 - x0) / (d * 2.4))), w = (x1 - x0) / n;
  let up = `M${n1(x0 - d * 0.3)} ${n1(y + 1)}Q${n1(x0 - d * 0.4)} ${n1(y - d * 0.8)} ${n1(x0 + d * 0.4)} ${n1(y - d * 0.86)}`, low = '';
  for (let i = 0; i < n; i++) up += `Q${n1(x0 + w * (i + 0.5))} ${n1(y - d * (1.05 + r() * 0.4))} ${n1(x0 + w * (i + 1) - (i === n - 1 ? d * 0.4 : 0))} ${n1(y - d * (0.72 + r() * 0.24))}`;
  up += `Q${n1(x1 + d * 0.4)} ${n1(y - d * 0.7)} ${n1(x1 + d * 0.3)} ${n1(y + 1)}`;
  for (let i = n; i > 0; i--) low += `Q${n1(x0 + w * (i - 0.5))} ${n1(y + d * (0.3 + r() * 0.5))} ${n1(x0 + w * (i - 1) - (i === 1 ? d * 0.3 : 0))} ${n1(y + 1)}`;
  return `<path d="${up}${low}Z" fill="${under}" transform="translate(0 ${n1(d * 0.2)})"/><path d="${up}${low}Z" fill="${top}"/>`;
};
/** Ice, hanging: [[x, how long], …] from the edge at `y`. */
const icicles = (list, y, c = '#dcefff', w = 5) => `<path d="${list.map(([x, l]) => `M${n1(x - w)} ${y}H${n1(x + w)}L${n1(x + 0.6)} ${n1(y + l)}Z`).join('')}" fill="${c}"/>`;
/** A bank of snow: crest at (cx, y - h), lit on the side towards the light, blue on the other. */
const bank = (x0, cx, x1, y, h, fill, crest, w = 4) => `<path d="M${x0} ${y}Q${n1(x0 + (cx - x0) * 0.55)} ${n1(y - h * 0.9)} ${cx} ${n1(y - h)}Q${n1(cx + (x1 - cx) * 0.4)} ${n1(y - h * 1.04)} ${x1} ${y}Z" fill="${fill}"/>` + (crest ? inkline(`M${n1(x0 + 6)} ${n1(y - 3)}Q${n1(x0 + (cx - x0) * 0.55)} ${n1(y - h * 0.9)} ${cx} ${n1(y - h)}`, crest, w, 'stroke-linecap="round"') : '');
/** A mountain: two faces and the ridge between them, the light one towards the sun. */
const peak = (x, y, w, h, sun, shade, seed) => { const r = seeded(seed), k = 0.42 + r() * 0.16, top = [x + w * k, y - h], j = (a, b, t, s) => [a[0] + (b[0] - a[0]) * t + s * (r() - 0.3) * w * 0.05, a[1] + (b[1] - a[1]) * t + (r() - 0.5) * h * 0.08];
  const l = [x, y], q = [x + w, y], m = [x + w * (k + 0.1), y], a = [j(l, top, 0.35, -1), j(l, top, 0.7, -1)], b = [j(top, q, 0.3, 1), j(top, q, 0.66, 1)], fold = [[top[0] + w * 0.06, y - h * 0.72], [top[0] - w * 0.04, y - h * 0.5], [top[0] + w * 0.09, y - h * 0.24]];
  return face([l, ...a, top, ...b, q], shade) + face([l, ...a, top, ...fold, m], sun); };
/** One of the flags along the way out. The near ones wave: their poles stay in the still picture (c: 0) and their cloth goes in `air`. */
const cloth = (x, y, h, c = '#d8452f', cls = '') => `<path${cls} d="M${x} ${n1(y - h)}Q${n1(x + h * 0.2)} ${n1(y - h * 1.06)} ${n1(x + h * 0.42)} ${n1(y - h * 0.9)}L${x} ${n1(y - h * 0.74)}Z" fill="${c}"/>`;
const flag = (x, y, h, c, pole = '#2a2350') => inkline(`M${x} ${y}V${n1(y - h)}`, pole, Math.max(1.6, h * 0.055)) + (c === 0 ? '' : cloth(x, y, h, c));
/** What came up with core E-9. (x, y) is the snow it stands on and `h` how tall it is. Dark, wet, hung with ice, and a face that is not one. */
const it = (x, y, h, o = {}) => {
  const { rim = FROST, flip = 1, c = IT, face: f = '#e6f1f6', arms = 1, ice = '#a8dcf6', lean = 0, look = 0 } = o, k = (h / 400).toFixed(4);
  return `<g transform="translate(${x} ${y})${lean ? ` rotate(${lean})` : ''} scale(${flip < 0 ? '-' : ''}${k} ${k})"><path d="M-50 0Q-62 -110 -57 -214Q-55 -286 -35 -318Q-44 -396 0 -400Q44 -396 35 -318Q55 -286 57 -214Q62 -110 50 0Q34 8 18 2L7 -74H-7L-18 2Q-34 8 -50 0Z" fill="${c}"/>`
    + (arms === 2 ? `<path d="M-42 -272Q-112 -318 -96 -432M42 -272Q112 -318 96 -432" fill="none" stroke="${c}" stroke-width="24" stroke-linecap="round"/><path d="M-103 -430L-116 -486M-98 -436L-101 -504M-92 -436L-86 -502M-86 -430L-72 -480M103 -430L116 -486M98 -436L101 -504M92 -436L86 -502M86 -430L72 -480" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>` : arms ? `<path d="M-46 -278Q-82 -214 -72 -112M46 -278Q82 -214 72 -112" fill="none" stroke="${c}" stroke-width="25" stroke-linecap="round"/><path d="M-80 -116L-88 -52M-74 -110L-76 -34M-67 -110L-65 -36M-61 -116L-54 -58M80 -116L88 -52M74 -110L76 -34M67 -110L65 -36M61 -116L54 -58" fill="none" stroke="${c}" stroke-width="5.500" stroke-linecap="round"/>` : '')
    + (ice ? (arms === 1 ? icicles([[-83, 30], [-76, 48], [-68, 24], [70, 40], [78, 54], [84, 26]], -196, ice, 3.6) : '') + icicles([[-30, 22], [-22, 34], [24, 28], [31, 18]], -318, ice, 3) : '')
    + `<path d="M-23 -352Q-23 -384 0 -384T23 -352Q22 -326 0 -321Q-22 -326 -23 -352Z" fill="${f}"/><path d="M-23 -352Q-23 -384 0 -384T23 -352Q14 -370 0 -371T-23 -352Z" fill="${c}" opacity=".28"/><g fill="${c}"${o.eyes ? ` data-a="${o.eyes}"` : ''}><circle cx="${-8.5 + look}" cy="-353" r="3.700"/><circle cx="${8.5 + look}" cy="-353" r="3.700"/></g><path d="M9 -380L4 -368L10 -360M-14 -336L-8 -330L-9 -323" fill="none" stroke="#8fb6cc" stroke-width="1.700"/>`
    + (rim ? `<path d="M14 -397Q43 -384 35 -318Q55 -286 57 -214Q62 -110 50 -2" fill="none" stroke="${rim}" stroke-width="4"/>` + (arms === 1 ? `<path d="M56 -272Q92 -208 84 -118" fill="none" stroke="${rim}" stroke-width="3"/>` : '') : '') + '</g>';
};
/** The lights in the south: a curtain of narrow strips that run into one another, from x0 to x1, with its hem about y. */
const curtain = (x0, x1, y, step, tall, id, sway = 44, a = 1) => some(Math.floor((x1 - x0) / step), (i) => { const k = i * step / 1300, x = x0 + i * step, w = Math.sin(k * 6) * sway + Math.sin(k * 13 + 1) * sway * 0.32, h = tall * (0.7 + 0.3 * Math.sin(k * 8 + 2) + 0.1 * Math.sin(k * 29)), e = Math.min(1, k * 4, (x1 - x) / 240); return `<path d="M${n1(x)} ${n1(y + w - h)}h${step * 3}V${n1(y + w)}h-${step * 3}Z" fill="url(#${id})" opacity="${Math.max(0, a * e * (0.42 + 0.17 * Math.sin(k * 17) + 0.08 * Math.sin(k * 71))).toFixed(2)}"/>`; });
/** Ice in flat faces: a net of points pulled about, and every triangle of it one colour. `shade(x, y, chance)` says how light, counted along `colours`. */
const ICE = ['#0a1233', '#0c1a46', '#0f2659', '#12366e', '#174a83', '#1d6398', '#2980ad', '#3fa0c2', '#6cc3d8', '#a9e4ec', '#dff8fa'];
const facets = (x0, y0, x1, y1, nx, ny, colours, seed, shade) => {
  const r = seeded(seed), w = (x1 - x0) / nx, h = (y1 - y0) / ny, out = colours.map(() => '');
  const P = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => [x0 + w * (i + (i % nx ? (r() - 0.5) * 0.84 : 0)), y0 + h * (j + (j % ny ? (r() - 0.5) * 0.84 : 0))]));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = P[j][i], b = P[j][i + 1], c = P[j + 1][i + 1], d = P[j + 1][i];
    (r() > 0.5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]).forEach((t) => { out[Math.max(0, Math.min(colours.length - 1, Math.round(shade((t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3, r()))))] += line(t) + 'Z'; });
  }
  return out.map((d, k) => d ? `<path d="${d}" fill="${colours[k]}" stroke="${colours[k]}" stroke-width="1"/>` : '').join('');
};
/** Where a thing stands, in the picture's own measure. */
const spot = (x, y, w, h) => ({ x: x / 16, y: y / 9, w: w / 16, h: h / 9 });

/* ---------- Room 1: The Perimeter ---------- */
SCENES.perimeter = () => {
  const SUN = '#ffd9a0', BLUE = '#5a58a8', POST = '#26326a';
  let b = `<defs>${fade('ep-s', [0, '#0b1138'], [0.3, '#2a2c70'], [0.55, '#704c96'], [0.76, '#cf6f88'], [0.9, '#f8a07a'], [1, '#ffcb8e'])}${fade('ep-n', [0, '#ffcdaa'], [0.09, '#e6b8c8'], [0.32, '#aba3dc'], [0.64, '#6b77c4'], [1, '#222a66'])}${fade('ep-w', [0, '#7fa4d4'], [0.45, '#4a72ae'], [1, '#253a74'])}${fade('ep-a', [0, '#62f0b0', 0], [0.6, '#54dba6', 0.5], [0.82, '#8ff4cc', 0.66], [1, '#3aa892', 0])}${glow('ep-g', SUN, 0.95)}${glow('ep-l', LAMP, 0.95)}${fade('ep-r', [0, '#1f2f72'], [0.6, '#7a5a9c'], [1, '#f0987e'])}${fade('ep-u', [0, '#20285e'], [1, '#6a70be', 0])}${fade('ep-d', [0, '#7f84d2'], [1, '#2a3070'])}${across('ep-o', [0, '#fff3ea'], [0.45, '#c9cdf4'], [1, '#6a78c0'])}<clipPath id="ep-v"><rect x="1452" y="372" width="70" height="58" rx="13"/></clipPath></defs>`;
  // the sky at four in the afternoon, which is as light as it is going to be; the lights are out already
  b += face(rect(-10, -10, 1620, 580), 'url(#ep-s)') + stars(110, 0, 0, 1600, 300, 5) + curtain(640, 1640, 300, 12, 260, 'ep-a', 40, 0.95) + curtain(760, 1640, 170, 14, 170, 'ep-a', 34, 0.7);
  b += `<circle cx="126" cy="512" r="560" fill="url(#ep-g)"/><circle cx="126" cy="512" r="214" fill="none" stroke="#fff0cc" stroke-width="7" opacity=".22"/><circle cx="126" cy="512" r="46" fill="#fff6d8"/>`;
  // mountains, with the sun on one side of them
  b += [[196, 190, 62, 3], [330, 250, 96, 5], [520, 220, 74, 9], [690, 260, 112, 4], [890, 230, 80, 8], [1080, 260, 96, 6]].map(([x, w, h, s]) => peak(x, 556, w, h, '#f6ae9c', '#9a72ac', s)).join('') + [[250, 150, 42, 2], [440, 190, 58, 7], [600, 160, 46, 6], [820, 200, 66, 3]].map(([x, w, h, s]) => peak(x, 560, w, h, '#ffc4a2', '#75609f', s)).join('');
  // the snow
  b += `<path d="M-10 556Q200 538 460 550T980 544T1610 552V910H-10Z" fill="url(#ep-n)"/><ellipse cx="126" cy="566" rx="620" ry="74" fill="url(#ep-g)"/>`;
  b += bank(-60, 210, 560, 640, 44, '#c5a9d2', '#ffe2cc') + bank(380, 720, 1160, 628, 30, '#b9a8da', '#ffe2d2', 3) + bank(-80, 60, 420, 724, 40, '#a096d4', '#ffd9cc') + bank(620, 900, 1400, 744, 44, '#948fd2', '#f6d6da');
  b += inkline('M420 596q50 -8 96 -2M690 584q40 -7 78 -1M60 676q60 -10 118 -2M560 772q70 -10 132 0M860 660q44 -7 84 0M300 836q70 -12 140 -2M1010 800q44 -8 90 0', '#ffe9dc', 4, 'stroke-linecap="round" opacity=".7"') + inkline('M428 604q50 -8 96 -2M698 591q40 -7 78 -1M70 685q60 -10 118 -2M572 782q70 -10 132 0M868 668q44 -7 84 0M314 847q70 -12 140 -2', BLUE, 4, 'stroke-linecap="round" opacity=".4"');
  // the way out: a line of flags, and what is standing in it, as tall as anything
  const near = [[748, 672, 74], [806, 628, 54], [848, 598, 40]];
  b += near.map(([x, y, h]) => face([[x, y - 2], [x + h * 2.6, y + 3], [x + h * 2.6, y + 5], [x, y + 2]], BLUE, 'opacity=".45"') + flag(x, y, h, 0)).join('') + [[880, 580, 30], [905, 568, 23], [924, 560, 18]].map(([x, y, h]) => flag(x, y, h)).join('');
  b += `<g class="lurk" data-at="0">${face([[890, 574], [1030, 578], [1030, 583], [894, 580]], BLUE, 'opacity=".5"')}${it(893, 577, 72, { rim: '#ffb98a', flip: -1, c: '#1a1440', ice: '' })}</g>`;
  // the mast's shadow goes on past its ring
  b += face([[690, 679], [1060, 690], [1060, 694], [690, 689]], '#4a4aa0', 'opacity=".5"');

  // behind the station, and higher than it
  b += `<g class="lurk" data-at="1">${it(1394, 648, 500, { rim: '#ffb98a', flip: -1, c: '#120f34', arms: 0 })}</g>`;
  // the station: one long box on legs, with the sun on the end of it
  b += face([[1036, 566], [1620, 566], [1620, 712], [1096, 712]], 'url(#ep-u)') + [1064, 1240, 1424, 1580].map((x) => face([[x, 706], [x + 210, 714], [x + 210, 722], [x, 716]], '#4a4aa0', 'opacity=".4"') + slab(rect(x, 540, 20, 172), -5, 0, '#ffc6a4', POST)).join('') + inkline('M1084 560L1240 690M1444 560L1580 690M1580 560L1444 690', POST, 6) + inkline('M1040 566H1620', '#141b48', 10);
  // on the roof
  b += `<path d="M1090 286a58 58 0 0 1 116 0z" fill="url(#ep-o)"/><path d="M1148 228V286M1108 246Q1130 262 1126 286M1188 246Q1168 262 1172 286M1096 268H1200" stroke="#7f8fd0" stroke-width="2.600" fill="none"/>` + slab(rect(1548, 200, 24, 90), -4, 0, '#ffc6a4', '#33457e') + slab(rect(1542, 194, 36, 12), -3, -3, '#ffd8bc', '#26326a') + inkline('M1262 292V150M1244 176H1280M1250 196H1274', POST, 5) + inkline('M1259.500 292V150', '#ffb98a', 1.8) + inkline('M1262 158L1212 286M1262 158L1312 286', POST, 1.8);
  b += slab(rect(1010, 292, 620, 260), -24, -10, WARM, 'url(#ep-w)') + inkline(some(8, (i) => `M${1088 + i * 78} 296V552`), '#213468', 4.4) + inkline(some(8, (i) => `M${1092 + i * 78} 296V552`), '#a8c8f2', 1.8, 'opacity=".55"') + face(rect(1010, 484, 620, 22), '#d8452f') + inkline('M1010 484H1630', '#ffab8a', 3) + face(rect(1010, 506, 620, 46), '#141b48', 'opacity=".3"') + dots([318, 470, 536].flatMap((y) => Array.from({ length: 15 }, (_, i) => [1049 + i * 39, y])), 2.2, '#213468') + face(rect(986, 482, 24, 22), '#ff8a62');
  const pane = (x, on) => `<rect x="${x - 10}" y="362" width="90" height="78" rx="20" fill="#213468"/><path d="M${x - 8} 428V382Q${x - 8} 364 ${x + 10} 364H${x + 66}" fill="none" stroke="#ffc6a4" stroke-width="3.400"/><rect x="${x}" y="372" width="70" height="58" rx="13" fill="${on ? '#ffc56a' : 'url(#ep-r)'}"/>` + (on ? '' : face([[x + 14, 430], [x + 38, 372], [x + 52, 372], [x + 28, 430]], '#fff', 'opacity=".16"'));
  b += `<circle class="warm" cx="1487" cy="404" r="150" fill="url(#ep-l)"/>` + pane(1352, 0) + pane(1452, 1) + pane(1552, 0) + `<g clip-path="url(#ep-v)"><rect x="1452" y="372" width="70" height="58" fill="#ffdf9a"/><path d="M1452 430V404H1474V396H1492V410H1522V430Z" fill="#c97a42"/><g class="lurk" data-at="2">${it(1487, 616, 250, { rim: '', c: '#1a0f28' })}</g></g>` + icicles([[1364, 12], [1378, 20], [1392, 10], [1566, 18], [1580, 9]], 372, '#e8f3ff', 4);
  b += cap(988, 1620, 292, 25, 7) + icicles([[1000, 20], [1016, 38], [1030, 16], [1140, 24], [1156, 44], [1172, 18], [1300, 30], [1318, 52], [1334, 22], [1350, 34], [1428, 18], [1500, 40], [1516, 22], [1590, 34]], 300, '#e2f0ff', 4.6) + cap(1540, 1580, 194, 9, 3) + `<path d="M1092 262Q1108 226 1148 226Q1176 226 1192 244Q1170 236 1148 240Q1112 242 1092 262Z" fill="#fff6ec"/>`;
  b += `<g class="lurk" data-at="1">${[[1322, 262, -4], [1334, 258, 0], [1346, 259, 3], [1357, 264, 7]].map(([x, y, a]) => inkline(`M${x} ${y}Q${x + a * 0.4} ${y + 22} ${x + a} ${y + 48}`, '#120f34', 7, 'stroke-linecap="round"')).join('')}</g>`;
  // the landing, and the steps down to the snow
  b += inkline('M1122 548V474H1156M1330 548V474H1294M1122 510H1156M1330 510H1294', '#141b48', 6) + inkline('M1120 474H1156M1294 474H1332', '#ffc6a4', 3) + slab(rect(1112, 548, 224, 15), 0, -7, '#fff0e4', '#33457e');
  b += inkline('M1130 562L1086 722M1318 562L1276 722', '#141b48', 12) + some(6, (i) => slab(rect(n1(1126 - i * 7.600), 578 + i * 25, 190, 10), 0, -7, i % 2 ? '#fff0e4' : '#f3dce6', '#2a3a78')) + inkline('M1122 474L1072 640M1072 640V716M1097 560V640', '#141b48', 6) + inkline('M1119.500 474L1069.500 640', '#ffc6a4', 3);

  const front = `<path d="M-10 910V868Q120 838 300 862T700 874T1100 884T1610 872V910Z" fill="#161d4c"/><path d="M-10 868Q120 838 300 862T700 874T1100 884T1610 872" fill="none" stroke="#a9a3e0" stroke-width="3.500" opacity=".7"/>`
    + `<g class="lurk" data-at="3">${it(250, 1040, 940, { rim: '#ffb98a', flip: -1, c: '#0c0a24', ice: '#7fb2d6' })}</g>`;
  const air = `<defs>${glow('ep-b', '#ff5a4a', 0.95)}${glow('ep-m', LAMP, 0.9)}${glow('ep-c', '#7ff0c4', 0.34)}</defs>`
    + near.map((f) => cloth(...f, '#d8452f', ' class="flag"')).join('')
    + `<g class="aurora" style="filter:none">${[[900, 60, 130, 250], [1010, 34, 120, 280], [1120, 70, 130, 230], [1236, 40, 140, 260], [1370, 66, 130, 240]].map(([x, y, w, h]) => `<ellipse cx="${x + w / 2}" cy="${n1(y + h * 0.62)}" rx="${n1(w * 0.72)}" ry="${n1(h * 0.62)}" fill="url(#ep-c)"/>`).join('')}</g>`
    + [[430, 60], [700, 34], [880, 96], [1040, 30], [1210, 84], [1420, 40], [1560, 120], [330, 130]].map(([x, y], i) => `<circle class="tw" cx="${x}" cy="${y}" r="${1.6 + (i % 3) * 0.5}" fill="#fff6dc" style="animation-delay:${n1(i * 0.55)}s"/>`).join('')
    + `<circle class="slowblink" cx="520" cy="54" r="44" fill="url(#ep-b)"/><circle class="slowblink" cx="520" cy="54" r="6" fill="#ffb0a0"/>`
    + `<circle class="flick" cx="1487" cy="402" r="96" fill="url(#ep-m)" opacity=".6"/><ellipse id="rl-perimeter" cx="1487" cy="560" rx="300" ry="150" fill="url(#ep-m)" opacity=".12"/>${surge('perimeter', 980, 170, 560, 150, '#7fffd0')}`
    + `<path class="steam" d="M1560 186q-16 -16 0 -32t0 -32M1574 178q-12 -14 2 -28t0 -26" fill="none" stroke="#ffe6dc" stroke-width="8" stroke-linecap="round" opacity=".45"/>`
    + [[620, 300, 612, 3.4, ''], [716, 240, 710, 2.8, ' g2'], [790, 340, 784, 3.8, ' g3']].map(([y, x2, y2, w, k]) => `<line class="gust${k}" x1="0" y1="${y}" x2="${x2}" y2="${y2}" stroke="#fff0e6" stroke-width="${w}" opacity=".55" stroke-linecap="round"/>`).join('')
    + [[744, 40, 5], [790, 62, 6], [838, 84, 7], [860, 46, 5.5]].map(([y, r, d], i) => `<ellipse class="spindrift" cx="1560" cy="${y}" rx="${r}" ry="3" fill="#fff" opacity=".34" style="animation-delay:${n1(i * 1.3)}s;animation-duration:${d}s"/>`).join('');
  return { back: b, front, air };
};

/* ---------- Room 2: Crew Quarters ---------- */
SCENES.quarters = () => {
  const LIT = '#ffc48c', NIGHT = '#1c1a4a', SEAM = '#3c1730', HEAD = 'stroke-linecap="round"';
  const top = (k) => `M-40 ${166 - k * 48}Q800 ${-46 - k * 62} 1640 ${166 - k * 48}`;                 // the roof is bent: this is where it meets the wall, and its ribs, nearer and nearer
  /** One of the station's coats, hanging from (x, y). Issued, all alike. */
  const coat = (x, y, body, more = '') => `<g transform="translate(${x} ${y})"><path d="M-22 44Q-28 3 0 0Q28 3 22 44Q0 54 -22 44Z" fill="${body}"/><path d="M-20 31Q-42 37 -45 62L-51 150Q-51 160 -39 160L-34 100L-36 194Q0 206 36 194L34 100L39 160Q51 160 51 150L45 62Q42 37 20 31Q0 44 -20 31Z" fill="${body}"/>${more}</g>`;
  let b = `<defs>${fade('eq-w', [0, '#5a2540'], [0.24, '#b4623f'], [0.6, '#97503d'], [1, '#43203a'])}${fade('eq-f', [0, '#b06c4a'], [0.34, '#6e3942'], [0.74, '#26142e'], [1, DARK])}${fade('eq-p', [0, '#3a3a78'], [0.4, '#5759a0'], [1, '#2a2660'])}${fade('eq-s', [0, '#181c58'], [0.4, '#5c4694'], [0.72, '#cf6f88'], [1, '#ffc08a'])}${fade('eq-n', [0, '#ffd8c0'], [0.3, '#b9a8dc'], [1, '#4f59ac'])}`
    + `${across('eq-k', [0, '#ff8a5c'], [0.3, '#e0523a'], [1, '#7a2240'])}${across('eq-i', [0, '#3a1f48'], [0.5, '#2a1638'], [1, '#170d26'])}${fade('eq-b', [0, '#a85c3e'], [1, '#54283a'])}${across('eq-c', [0, '#4fb0b4'], [0.5, '#2f7f96'], [1, '#1c4468'])}${across('eq-q', [0, '#ffd27a'], [1, '#c9703f'])}${fade('eq-d', [0, '#ffb25a'], [0.6, '#ff8038'], [1, '#c9402a'])}`
    + `${glow('eq-l', LAMP, 0.85)}${glow('eq-h', '#ff8a42', 0.9)}${glow('eq-m', '#9db4ff', 0.7)}<radialGradient id="eq-r" cx=".5" cy=".44" r=".66"><stop offset=".56" stop-color="#cfe6ff" stop-opacity="0"/><stop offset="1" stop-color="#e6f3ff" stop-opacity=".9"/></radialGradient>`
    + `<clipPath id="eq-v"><rect x="72" y="140" width="256" height="204" rx="30"/></clipPath><clipPath id="eq-e"><rect x="1140" y="196" width="230" height="130" rx="26"/></clipPath></defs>`;
  // the timber end of it: boards, the way a hut is put up in a hurry
  b += face(rect(-20, 20, 1100, 606), 'url(#eq-w)') + planks(-20, 104, 1100, 520, { n: 12, lie: true, seam: SEAM, joints: 22, sw: 3, a: 0.6, seed: 4 });
  b += some(9, (i) => `<path d="M${(i * 397) % 1000} ${n1(104 + ((i * 5) % 12) * 43.33)}h${150 + (i * 61) % 170}v43.33h-${150 + (i * 61) % 170}Z" fill="${i % 2 ? '#ffb07a' : SEAM}" opacity="${i % 2 ? 0.1 : 0.16}"/>`);
  // and the steel end, with the generator behind it
  b += face(rect(1076, 20, 540, 606), 'url(#eq-p)') + plates(1076, 100, 540, 524, { cols: [0.13, 0.62, 0.95], rows: [0.18, 0.58], seam: NIGHT, rivet: 2, gap: 18, seed: 6, pale: '#c6c8ff' });
  b += `<circle class="warm" cx="628" cy="190" r="620" fill="url(#eq-l)" opacity=".62"/><circle class="warm" cx="414" cy="566" r="320" fill="url(#eq-h)" opacity=".7"/>`;

  // the floor, and a rug somebody plaited
  b += face(rect(-20, 620, 1640, 290), 'url(#eq-f)') + boards(620, 900, { n: 15, wide: 1720, vy: 380, seam: '#1e0e1c', sw: 3.4, a: 0.7, joints: 18, seed: 8 }) + face(rect(-20, 612, 1640, 12), '#3c1730') + inkline('M-20 612H1066', '#ffb47e', 3);
  b += `<ellipse cx="414" cy="664" rx="250" ry="44" fill="url(#eq-h)" opacity=".8"/><ellipse cx="790" cy="772" rx="330" ry="74" fill="#160a1e" opacity=".5"/>` + [[0, '#5e2c3c'], [30, '#8a4a40'], [62, '#2a4a62'], [96, '#8a4a40'], [128, '#5e2c3c'], [164, '#2a4a62']].map(([d, c]) => `<ellipse cx="790" cy="764" rx="${330 - d * 1.5}" ry="${n1(73 - d * 0.34)}" fill="${c}"/>`).join('') + [8, 30, 62, 96, 128, 164].map((d) => `<ellipse cx="790" cy="764" rx="${330 - d * 1.5}" ry="${n1(73 - d * 0.34)}" fill="none" stroke="#ffcf9a" stroke-width="3" stroke-dasharray="7 5" opacity=".34"/>`).join('');

  // the window. It is a long way to anybody
  b += `<circle cx="200" cy="242" r="290" fill="url(#eq-m)" opacity=".5"/><rect x="58" y="120" width="292" height="236" rx="44" fill="${LIT}"/><rect x="50" y="124" width="294" height="238" rx="44" fill="${NIGHT}"/>` + dots([[78, 146], [316, 146], [78, 340], [316, 340], [58, 242], [336, 242]], 3.4, '#6a6cc0');
  b += `<g clip-path="url(#eq-v)">${face(rect(72, 140, 256, 160), 'url(#eq-s)')}${stars(26, 72, 140, 256, 70, 8)}${[[66, 90, 34, 3], [140, 110, 52, 5], [236, 104, 40, 9]].map(([x, w, h, s]) => peak(x, 292, w, h, '#ffbfa2', '#75609f', s)).join('')}${face(rect(72, 288, 256, 60), 'url(#eq-n)')}${inkline('M92 306q30 -6 60 0M230 318q26 -5 52 0M150 330q30 -6 58 0', '#fff0e6', 3, HEAD)}`;
  b += inkline('M274 304V166M288 304V166', NIGHT, 2.6) + truss(274, 166, 14, 138, 10, NIGHT, 1.5) + inkline('M281 172L246 306M281 172L318 306M281 166V152', NIGHT, 1.6) + [[230, 322, 34], [206, 312, 25], [188, 304, 18]].map(([x, y, h]) => flag(x, y, h)).join('')
    + `<g class="lurk" data-at="0">${it(170, 338, 118, { rim: '#ffb98a', c: '#17123a', ice: '' })}</g></g>`;      // what waits by the flags
  // ice on the inside of the glass, growing from the corners
  const fern = (x, y, a, l) => { const at = (t, s, q) => { const u = a * Math.PI / 180, w = (a + s) * Math.PI / 180, r = l * (1 - t) * 0.42 * q; return `M${n1(x + Math.cos(u) * l * t)} ${n1(y + Math.sin(u) * l * t)}l${n1(Math.cos(w) * r)} ${n1(Math.sin(w) * r)}`; }; return `M${x} ${y}L${n1(x + Math.cos(a * Math.PI / 180) * l)} ${n1(y + Math.sin(a * Math.PI / 180) * l)}` + [0.14, 0.32, 0.5, 0.68].map((t) => at(t, 48, 1) + at(t, -48, 1)).join(''); };
  b += `<rect x="72" y="140" width="256" height="204" rx="30" fill="url(#eq-r)"/><g clip-path="url(#eq-v)">${inkline([[72, 344, -46, 92], [72, 344, -14, 84], [72, 330, -76, 74], [112, 346, -70, 52], [328, 344, -138, 84], [328, 344, -166, 80], [328, 330, -104, 66], [290, 346, -112, 46], [72, 140, 44, 62], [328, 140, 138, 56], [72, 160, 74, 44]].map((f) => fern(...f)).join(''), '#f2f9ff', 2.6, HEAD + ' opacity=".85"')}</g>` + face([[150, 344], [214, 140], [240, 140], [176, 344]], '#fff', 'opacity=".12"');
  b += slab(rect(40, 370, 316, 15), 5, -6, LIT, '#6e3942') + `<path d="M88 368V344H112V368Z" fill="#c9553f"/><path d="M112 368V344H106V368Z" fill="#ffab8a"/><path d="M91 344Q88 312 100 312T109 344Z" fill="#2f7a5e"/><path d="M104 344Q109 330 107 316" stroke="#7fd6a0" stroke-width="3" fill="none"/><path d="M90 334Q80 332 81 322M109 330Q118 328 117 318" stroke="#2f7a5e" stroke-width="7" stroke-linecap="round" fill="none"/>`;
  b += slab(rect(284, 340, 24, 29), 4, -3, '#fff0d8', '#c9a58a') + inkline('M284 348q-10 0 -10 8t10 8', '#c9a58a', 4);

  // the stove, and its pipe up through the roof
  const IRON = '#2a1736';
  b += slab(rect(401, 60, 24, 410), 5, 0, '#c97a55', IRON) + [150, 262, 374].map((y) => slab(rect(396, y, 34, 11), 5, -2, '#e09a6c', '#3c2146')).join('') + slab([[338, 640], [362, 618], [468, 618], [490, 640]], 0, -4, '#c98a6a', '#4c2a3e');
  b += face([[372, 600], [384, 600], [376, 636], [366, 636]], IRON) + face([[444, 600], [456, 600], [462, 636], [452, 636]], IRON) + `<path d="M372 606Q352 552 372 500H460Q480 552 460 606Z" fill="#d88a60"/><path d="M368 606Q346 552 368 500H452Q472 552 452 606Z" fill="url(#eq-i)"/>` + slab(rect(358, 486, 108, 15), 5, -5, '#ffb886', '#3c2146') + slab(rect(364, 600, 96, 10), 4, -2, '#c97a55', '#231232') + inkline('M357 548H463', '#160c22', 3);
  b += `<path d="M380 592V552a31 31 0 0 1 62 0V592Z" fill="#160c22"/><path d="M386 588V553a25 25 0 0 1 50 0V588Z" fill="url(#eq-d)"/><path d="M394 588Q390 570 402 560Q402 572 409 566Q412 552 421 545Q419 560 428 566Q434 576 428 588Z" fill="#ffe08a"/>` + inkline('M399 532V590M411 528V590M423 532V590', '#160c22', 4.6) + `<circle cx="446" cy="574" r="4" fill="${LIT}"/>`;
  b += `<path d="M384 484Q380 452 412 450Q444 452 440 484Z" fill="#33467e"/><path d="M404 451Q441 452 440 484H428Q430 460 404 451Z" fill="#ffc9a0"/><path d="M384 474L362 456L368 450L388 462Z" fill="#33467e"/><path d="M390 456Q412 420 434 456" fill="none" stroke="#1c1a4a" stroke-width="5"/><circle cx="412" cy="448" r="5" fill="#ffc9a0"/>`;

  // six pegs, five coats, and the boots that go with them
  const PEG = (i) => 512 + i * 47;
  b += slab(rect(480, 184, 300, 17), 0, -5, LIT, '#5f3040') + some(6, (i) => `<path d="M${PEG(i)} 192v15q0 7 -8 7" fill="none" stroke="#ffd9a8" stroke-width="5" stroke-linecap="round"/>`);
  b += some(5, (i) => coat(PEG(i), 207, 'url(#eq-k)', `<path d="M-13 41Q-18 13 0 12Q18 13 13 41Q0 50 -13 41Z" fill="#2c1030"/><path d="M-15 41Q-20 10 0 9Q20 10 15 41" fill="none" stroke="#ffe9d0" stroke-width="8" stroke-linecap="round" stroke-dasharray=".1 5"/><path d="M0 50V199" stroke="#5a1836" stroke-width="3"/><path d="M-35 128H-12M12 128H35M-35 172H35" stroke="#5a1836" stroke-width="3" opacity=".75"/><path d="M-49 148H-39M49 148H39" stroke="#3a1230" stroke-width="9"/><path d="M-46 64Q-42 38 -20 32" fill="none" stroke="#ffd2ac" stroke-width="3.600" stroke-linecap="round"/><path d="M-34 104h68" stroke="#ffe0c0" stroke-width="5" opacity=".85"/>`));
  b += slab(rect(484, 548, 284, 15), 0, -6, LIT, '#5f3040') + [500, 740].map((x) => slab(rect(x, 563, 13, 66), -3, 0, '#d98a60', '#43203a')).join('') + face([[486, 626], [770, 626], [780, 634], [476, 634]], '#160c22', 'opacity=".45"');
  b += [526, 574, 622, 670, 714].map((x, i) => `<path d="M${x} 582h13v28q13 2 15 14v5h-28Z" fill="#33467e"/><path d="M${x} 582h5v47h-5Z" fill="#ffc9a0"/><path d="M${x + 17} 582h11v28q11 2 13 14v5h-24Z" fill="#26326a"/><path d="M${x} 584h13M${x + 17} 584h11" stroke="#ffe9d0" stroke-width="6"${i % 2 ? ' opacity=".9"' : ''}/>`).join('');
  b += `<path d="M508 545Q504 500 530 498H566Q590 500 586 545Z" fill="#3f8a86"/><path d="M508 545Q504 500 530 498H540Q518 504 520 545Z" fill="#a8e6d0"/><path d="M526 498q22 -20 44 0M530 520h38v25h-38Z" fill="none" stroke="#1c4458" stroke-width="4"/>`;

  // the sixth peg
  b += `<g class="lurk" data-at="1"><path d="M728 402L724 622M762 402L766 622" stroke="${IT}" stroke-width="20" stroke-linecap="round"/><ellipse cx="746" cy="628" rx="58" ry="8" fill="#8fc4e6" opacity=".55"/>${coat(747, 203, IT, `<g transform="translate(0 2) scale(1 1.12)"></g>`)}<path d="M727 247Q718 206 747 203Q776 206 767 247" fill="${IT}"/><path d="M733 236Q733 212 747 212T761 236Q760 252 747 255Q734 252 733 236Z" fill="#e6f1f6"/><circle cx="742" cy="235" r="2.600" fill="${IT}"/><circle cx="752" cy="235" r="2.600" fill="${IT}"/>${icicles([[702, 30], [709, 44], [786, 40], [793, 26]], 362, '#a8dcf6', 3.4)}<path d="M709 448v8" stroke="#a8dcf6" stroke-width="4" stroke-linecap="round"/></g>`;

  // two bunks, one above the other
  b += face(rect(806, 190, 232, 430), '#30162e') + face(rect(806, 190, 232, 430), 'url(#eq-i)', 'opacity=".5"');
  b += `<circle class="warm" cx="850" cy="424" r="150" fill="url(#eq-l)"/>` + face(rect(806, 380, 232, 130), '#8a4c3c', 'opacity=".55"') + inkline('M806 412H1038M806 444H1038M806 476H1038', SEAM, 2.4, 'opacity=".6"');
  b += [[930, 398, 30, 24, -4], [968, 392, 24, 30, 3], [1000, 402, 28, 22, -2]].map(([x, y, w, h, a]) => `<g transform="rotate(${a} ${x} ${y})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffe9cc"/><rect x="${x + 3}" y="${y + 3}" width="${w - 6}" height="${h - 9}" fill="#7a8ed0"/></g>`).join('');
  const bed = (y, quilt, over) => `<path d="M812 ${y}Q812 ${y - 34} 836 ${y - 34}H878Q892 ${y - 32} 890 ${y}Z" fill="#fff0de"/><path d="M856 ${y - 34}H878Q892 ${y - 32} 890 ${y}H872Q876 ${y - 28} 856 ${y - 34}Z" fill="#c9a8b4"/><path d="M872 ${y + 2}Q872 ${y - 24} 896 ${y - 25}H1036V${y + 2}Z" fill="${quilt}"/>${over}`;
  b += bed(328, 'url(#eq-q)', inkline('M920 303V330M960 303V330M1000 303V330M886 314H1036', '#8a4030', 3, 'opacity=".5"')) + bed(518, 'url(#eq-c)', inkline('M906 494q14 24 0 26M944 493V520M984 493V520M880 506H1036', '#163c5c', 3, 'opacity=".6"'));
  // the curtain, most of the way across the top one
  b += `<path d="M812 200H934Q926 262 940 334H812Z" fill="url(#eq-c)"/>` + inkline('M836 202V334M862 202Q858 270 864 334M888 202Q884 270 892 334M912 202Q906 268 918 334', '#163c5c', 4, 'opacity=".7"') + inkline('M824 202V334M849 202V334M875 202Q871 268 878 334M900 202Q895 268 905 334', '#a8ecdc', 2.4, 'opacity=".55"') + inkline('M806 199H1038', '#ffd9a8', 4);
  b += slab(rect(796, 330, 252, 22), 0, -5, LIT, 'url(#eq-b)') + slab(rect(796, 520, 252, 22), 0, -5, LIT, 'url(#eq-b)') + face(rect(806, 542, 232, 84), '#54283a') + [812, 926].map((x) => slab(rect(x, 554, 106, 60), -3, -4, '#e09a6c', '#7a3f3c') + `<path d="M${x + 40} 580h26" stroke="#ffd9a8" stroke-width="6" stroke-linecap="round"/>`).join('');
  const hang = (x, y, w, h, fill, dark) => `<path d="M${x} ${y}H${x + w}V${y + h - 8}${some(6, (i) => `q${n1(-w / 12)} ${i % 2 ? 5 : 12} ${n1(-w / 6)} ${i % 2 ? -3 : 3}`)}Z" fill="${fill}"/><path d="M${x} ${y + 3}H${x + w}" stroke="#fff0d8" stroke-width="4" opacity=".6"/>` + inkline(some(4, (i) => `M${n1(x + w * (0.2 + i * 0.2))} ${y + 4}V${y + h - 8}`) + `M${x} ${y + h * 0.52}H${x + w}`, dark, 3, 'opacity=".45"');
  b += hang(944, 296, 84, 74, 'url(#eq-q)', '#8a4030') + hang(858, 488, 122, 78, 'url(#eq-c)', '#163c5c');
  b += slab(rect(790, 176, 264, 15), 0, -6, LIT, '#7a3f3c') + [790, 1040].map((x) => slab(rect(x, 176, 16, 456), -4, 0, '#ffc48c', 'url(#eq-b)')).join('');
  // the top one, and what is wet on the floor in front of it
  b += `<g class="lurk" data-at="2"><path d="M934 200Q926 262 940 330H1036V206Q990 214 934 200Z" fill="#0d0a1c" opacity=".7"/><path d="M944 330Q940 252 982 250Q1026 252 1024 330Z" fill="${IT}"/><path d="M963 292Q962 264 982 264T1001 292Q1000 312 982 316Q964 312 963 292Z" fill="#e6f1f6"/><circle cx="975" cy="291" r="3.200" fill="${IT}"/><circle cx="989" cy="291" r="3.200" fill="${IT}"/><path d="M990 268l-5 9l6 7" fill="none" stroke="#8fb6cc" stroke-width="1.700"/><path d="M946 326v24M953 324v30M960 324v28M967 326v20M1000 326v20M1007 324v28M1014 324v30M1021 326v22" stroke="${IT}" stroke-width="5.500" stroke-linecap="round"/></g>` + `<g class="since" data-at="2"><path d="M448 648q10 -4 16 0M500 656q10 -4 16 0M552 648q10 -4 16 0M604 656q10 -4 16 0M656 648q10 -4 16 0M708 654q10 -4 16 0M760 646q10 -4 16 0" stroke="#8fc4e6" stroke-width="7" stroke-linecap="round" fill="none" opacity=".6"/></g>`;
  b += [992, 1024].map((x) => slab(rect(x, 288, 9, 344), -3, 0, LIT, '#6a3440')).join('') + some(6, (i) => slab(rect(998, 330 + i * 52, 30, 8), 0, -3, LIT, '#6a3440'));
  b += inkline('M826 372V384Q826 394 838 394', '#ffd9a8', 4, HEAD) + face([[832, 392], [852, 392], [862, 412], [824, 412]], '#e0523a') + `<ellipse cx="843" cy="413" rx="17" ry="4" fill="#fff3c4"/><path d="M926 480l26 -8l26 8v14l-26 -7l-26 7Z" fill="#fff6e6"/><path d="M952 472v15" stroke="#c9a58a" stroke-width="2.400"/>`;

  // from here you can see the other buildings, one behind the other, all dark
  b += `<rect x="1118" y="172" width="268" height="172" rx="42" fill="${LIT}"/><rect x="1124" y="178" width="264" height="170" rx="42" fill="${NIGHT}"/>` + dots([[1146, 198], [1364, 198], [1146, 326], [1364, 326]], 3.2, '#6a6cc0');
  b += `<g clip-path="url(#eq-e)">${face(rect(1140, 196, 230, 90), 'url(#eq-s)')}${stars(24, 1140, 196, 230, 44, 15)}${peak(1262, 284, 130, 40, '#e9a0a0', '#5c4c90', 4)}${face(rect(1140, 280, 230, 50), 'url(#eq-n)')}`;
  const HUTS = [[1132, 232, 74, 62], [1214, 246, 56, 44], [1278, 256, 40, 31], [1326, 263, 28, 22]];
  b += HUTS.map(([x, y, w, h]) => slab(rect(x, y, w, h), -4, -3, '#ffc0a0', '#33407e') + face(rect(x, y + h * 0.66, w, h * 0.12), '#a83a44') + face(rect(x - 3, y - h * 0.12, w + 5, h * 0.13), '#ffeadc') + some(3, (i) => face(rect(n1(x + w * (0.12 + i * 0.29)), n1(y + h * 0.22), n1(w * 0.18), n1(h * 0.28)), '#1a1a4c'))).join('') + '</g>' + face([[1176, 326], [1232, 196], [1250, 196], [1194, 326]], '#fff', 'opacity=".1"');
  // a lamp in a cage over the door, and where the pipes go
  b += slab(rect(1484, 168, 32, 14), -3, -3, '#ffd0b0', NIGHT) + `<path d="M1486 182h28v20a14 14 0 0 1 -28 0Z" fill="#7a80c8"/><path d="M1486 182h9v32q-9 -4 -9 -12Z" fill="#e8d8f0"/>` + inkline('M1500 182V216M1486 196H1514', NIGHT, 3) + slab(rect(1588, 60, 22, 560), -5, 0, '#e8b8b0', '#3a3a78') + inkline('M1410 439H1424', '#8a5a68', 10) + slab(rect(1066, 60, 20, 566), -5, 0, LIT, '#3a2a5e') + dots(Array.from({ length: 9 }, (_, i) => [1076, 122 + i * 60]), 3, NIGHT);

  // the roof over it
  b += face(`${top(0)}V-20H-40Z`, '#3a1a34') + inkline(some(15, (i) => { const x = -40 + i * 120, y = 60 + Math.pow((x - 800) / 840, 2) * 106; return `M${x} ${n1(y)}L${n1(800 + (x - 800) * 1.5)} ${n1(y - 150)}`; }), '#1e0e22', 3.4) + [2, 1, 0].map((k) => `<path d="${top(k)}" fill="none" stroke="#1e0e22" stroke-width="${30 + k * 6}" transform="translate(0 -4)"/><path d="${top(k)}" fill="none" stroke="#6a3440" stroke-width="${20 + k * 5}" transform="translate(0 -8)"/><path d="${top(k)}" fill="none" stroke="#e8a070" stroke-width="4" transform="translate(0 ${3 + k * 2})"/>`).join('');
  // little lamps on a wire, for midwinter
  const wire = [[424, 112], [640, 92], [852, 86], [1066, 102]], sag = (a, c, t) => { const u = 1 - t, m = [(a[0] + c[0]) / 2, Math.max(a[1], c[1]) + 46]; return [u * u * a[0] + 2 * u * t * m[0] + t * t * c[0], u * u * a[1] + 2 * u * t * m[1] + t * t * c[1]]; }, bulbs = [];
  b += inkline(wire.slice(1).map((p, i) => { const q = wire[i]; [0.12, 0.31, 0.5, 0.69, 0.88].forEach((t) => bulbs.push(sag(q, p, t))); return line([0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1].map((t) => sag(q, p, t))); }).join(''), '#1e0e22', 2.6) + dots(bulbs.map(([x, y]) => [x, y + 7]), 5, '#d9a58a');

  // nearer than all of it: a chair somebody got up from, and what was packed and never went
  const front = `<defs>${glow('eq-j', LAMP, 0.95)}</defs>` + `<path d="M-30 910V700L-16 668L-6 672L4 910ZM44 672L58 666L92 910H68ZM-10 690Q18 676 50 686V712Q18 702 -8 716ZM-6 738Q20 726 58 734V758Q24 750 -4 762ZM-20 800Q30 782 92 796L110 910H-20Z" fill="#0c0818"/><path d="M58 666L78 806M96 800L112 910M-8 688Q20 675 50 684M-4 737Q22 725 58 732M8 790Q50 782 90 795" fill="none" stroke="#ffab78" stroke-width="3.200" stroke-linecap="round"/>`
    + dusk(`<defs>${fade('eq-pk', [0, '#3f8a88'], [0.5, '#27585f'], [1, '#12262f'])}${fade('eq-br', [0, '#d85a48'], [1, '#6a2436'])}</defs>`
    + [[1476, 1546, '#c23c36'], [1510, 1586, '#e0523a']].map(([x, t, c]) => inkline(`M${x} 914L${t - 12} 700Q${t - 2} 662 ${t + 16} 652`, '#1a0c18', 17, 'stroke-linecap="round"') + inkline(`M${x} 914L${t - 12} 700Q${t - 2} 662 ${t + 16} 652`, c, 12, 'stroke-linecap="round"') + inkline(`M${x - 5} 912L${t - 17} 700`, '#ffc890', 2.6) + inkline(`M${n1(x + (t - 12 - x) * 0.52)} 803L${n1(x + (t - 12 - x) * 0.6)} 786`, '#fff0d8', 12)).join('')
    + inkline('M1566 910Q1530 846 1560 800Q1590 770 1630 790', '#8a5638', 11) + inkline('M1561 904Q1525 846 1556 797Q1580 774 1604 776', '#ffc890', 2.4) + inkline('M1560 890L1626 806M1546 850L1610 910M1586 792L1626 838', '#c99a78', 3)
    + face([[1246, 914], [1240, 800], [1452, 800], [1458, 914]], 'url(#eq-pk)') + `<path d="M1300 914V872Q1300 862 1310 862H1382Q1392 862 1392 872V914Z" fill="#2f6a6e"/>` + inkline('M1300 912V872Q1300 862 1310 862H1382', '#8fd0c4', 2.4) + inkline('M1243 804L1248 912', '#ffab78', 3.4)
    + `<path d="M1226 838Q1218 782 1262 768H1432Q1476 782 1470 838Q1348 860 1226 838Z" fill="#3a7f80"/><path d="M1226 836Q1218 782 1262 768H1400" fill="none" stroke="#ffab78" stroke-width="3.600" stroke-linecap="round"/><path d="M1228 838Q1348 860 1468 838" fill="none" stroke="#12262f" stroke-width="3"/>`
    + `<rect x="1238" y="720" width="222" height="50" rx="25" fill="url(#eq-br)"/>` + inkline('M1262 722H1440', '#ffc890', 3.4) + inkline('M1330 721V769M1370 721V769', '#ffe0b8', 5, 'opacity=".5"') + `<circle cx="1262" cy="745" r="25" fill="#b8443e"/><path d="M1262 745a5 5 0 0 1 8 5a11 11 0 0 1 -18 -5a16 16 0 0 1 26 -9" fill="none" stroke="#ffc890" stroke-width="2.600" stroke-linecap="round"/>`
    + [1298, 1410].map((x) => face(rect(x - 6, 718, 12, 176), '#6a3830') + inkline(`M${x - 6} 718V894`, '#e09a6a', 2) + slab(rect(x - 11, 846, 22, 20), 0, -3, '#ffe6a8', '#c08a3c') + face(rect(x - 5, 851, 10, 10), '#3a1a24')).join(''), 0.66)
    + `<g class="since" data-at="3">${dots(bulbs.map(([x, y]) => [x, y + 7]), 5.5, '#ffe9a8')}${bulbs.map(([x, y]) => `<circle cx="${n1(x)}" cy="${n1(y + 7)}" r="24" fill="url(#eq-j)" opacity=".7"/>`).join('')}<path d="M1486 182h28v20a14 14 0 0 1 -28 0Z" fill="#fff3c4"/><circle cx="1500" cy="200" r="120" fill="url(#eq-j)" opacity=".8"/><path d="M1434 636L1566 636L1400 900L880 900Z" fill="${LAMP}" opacity=".2"/></g>`
    // and it is not so far away
    + `<g class="lurk" data-at="3"><path d="M1470 636L1532 636L1250 900L1010 900Z" fill="#0a0618" opacity=".62"/>${it(1500, 640, 372, { rim: '#ffe2b0', c: '#0a0618', arms: 0, flip: -1 })}<path d="M1424 372q14 -6 26 2M1422 384q14 -4 28 3M1424 396q14 -2 26 4M1428 408q12 0 22 5M1576 372q-14 -6 -26 2M1578 384q-14 -4 -28 3M1576 396q-14 -2 -26 4M1572 408q-12 0 -22 5" stroke="#0a0618" stroke-width="7" stroke-linecap="round" fill="none"/></g>`;

  const air = `<defs>${glow('eq-t', '#ff5a4a', 0.95)}${glow('eq-g', LAMP, 0.9)}${glow('eq-o', '#ff8a42', 0.95)}<clipPath id="eq-y"><rect x="1140" y="196" width="230" height="130" rx="26"/></clipPath></defs>`
    // outside: the light on the mast
    + `<circle id="rl-quarters" cx="281" cy="152" r="20" fill="url(#eq-t)" opacity=".12"/><circle class="slowblink" cx="281" cy="152" r="3.400" fill="#ffb0a0"/>`
    // the lamp the battery can only just manage
    + `<g class="lampswing"><path d="M628 60V128" stroke="#1e0e22" stroke-width="4"/><path d="M584 162L608 130H648L672 162Z" fill="#1f5a70"/><path d="M584 162L608 130H620L602 162Z" fill="#a8ecdc"/><path d="M604 122h48v9h-48Z" fill="#163c5c"/></g><g class="flick"><ellipse cx="628" cy="163" rx="26" ry="6" fill="#fff3c4"/><circle cx="628" cy="172" r="170" fill="url(#eq-g)" opacity=".62"/></g>${surge('quarters', 628, 200, 480, 230, LAMP)}`
    + `<circle class="flick" cx="411" cy="566" r="120" fill="url(#eq-o)" opacity=".5" style="animation-delay:.9s"/><path class="flame" d="M398 588Q394 572 405 561Q405 572 411 566Q414 554 420 549Q419 562 426 568Q431 578 426 588Z" fill="#fff0b0" opacity=".8"/>` + inkline('M399 532V590M411 528V590M423 532V590', '#160c22', 4.6)
    + `<path class="steam" d="M362 448q-14 -14 0 -28t0 -28M374 446q-10 -12 2 -24t0 -22" fill="none" stroke="#ffe9dc" stroke-width="7" stroke-linecap="round" opacity=".4"/>`
    // the lights come on, one building after another
    + `<g class="since" data-at="3"><g clip-path="url(#eq-y)">${HUTS.map(([x, y, w, h], k) => `<g style="animation:cardin .2s ${0.5 + k * 0.55}s both">${some(3, (i) => face(rect(n1(x + w * (0.12 + i * 0.29)), n1(y + h * 0.22), n1(w * 0.18), n1(h * 0.28)), '#ffdf9a'))}<circle cx="${n1(x + w * 0.45)}" cy="${n1(y + h * 0.4)}" r="${n1(w * 0.8)}" fill="url(#eq-g)" opacity=".7"/></g>`).join('')}<g opacity="0" style="animation:cardin .2s 2.3s both"><g style="animation:cardin .3s 5s reverse both">${it(1340, 284, 30, { rim: '', ice: '', c: '#1a0f28' })}</g></g></g></g>`;
  return { back: b, front, air };
};

/* ---------- Room 3: The Ice Core Lab ---------- */
SCENES.corelab = () => {
  const POST = '#121b4a', RIM = '#bff4ff', BORE = 1342, near = (x, y, X, Y, w) => Math.exp(-((x - X) ** 2 + (y - Y) ** 2) / (2 * w * w));
  let b = `<defs>${fade('ec-f', [0, '#3a8fb8'], [0.3, '#1d4c86'], [0.7, '#0e1c4c'], [1, DARK])}${glow('ec-c', '#7ff0ff', 0.85)}${glow('ec-l', LAMP, 0.85)}${glow('ec-r', '#ff5a4a', 0.8)}${fade('ec-b', [0, '#8ff4ff', 0], [0.5, '#8ff4ff', 0.14], [1, '#c8fbff', 0.6])}${across('ec-s', [0, '#5c78c0'], [1, '#26336e'])}${fade('ec-p', [0, '#4a66b0'], [1, '#1a2558'])}${across('ec-t', [0, '#e8fbff'], [0.3, '#9cc4e4'], [1, '#3a558e'])}<radialGradient id="ec-o" cx=".4" cy=".36" r=".75"><stop offset="0" stop-color="#f6ffff"/><stop offset=".5" stop-color="#9fe6f2"/><stop offset="1" stop-color="#2f86b4"/></radialGradient></defs>`;
  // cut out of the ice: every wall in it, and the roof
  b += facets(-20, -20, 1620, 640, 23, 10, ICE, 11, (x, y, r) => 0.6 + 4.6 * near(x, y, 680, 400, 230) + 7.6 * near(x, y, BORE, 660, 250) + 4.6 * near(x, y, 1530, 330, 150) + 2.2 * near(x, y, 1130, 260, 170) + 1.6 * near(x, y, 260, 520, 320) + (r - 0.5) * 2.6 - (y < 90 ? 1 : 0));
  b += inkline('M60 470L96 520L88 566M520 96L548 150L540 210M1180 90L1160 140L1190 176M1460 80L1492 130L1480 190L1510 236M420 470L452 512L440 560M770 60L790 110', '#dff8fa', 2.4, 'stroke-linejoin="round" opacity=".42"');
  // behind the ice, on the other side of the wall
  b += `<g class="lurk" data-at="0"><g opacity=".78">${it(1522, 622, 420, { rim: '', c: '#0d2558', face: '#86cfe0', ice: '' })}</g><path d="M1448 250L1500 330L1470 420L1540 500L1500 610M1500 330L1590 300M1470 420L1430 470M1540 500L1604 470" fill="none" stroke="#a9e4ec" stroke-width="3" stroke-linejoin="round" opacity=".6"/><path d="M1436 210L1500 330L1448 250ZM1540 500L1604 470L1604 560ZM1470 420L1540 500L1500 610L1452 540Z" fill="#a9e4ec" opacity=".14"/></g>`;
  b += `<circle class="warm" cx="1130" cy="262" r="330" fill="url(#ec-l)" opacity=".6"/><circle class="warm" cx="900" cy="150" r="250" fill="url(#ec-r)" opacity=".34"/>`;
  // the floor of it, trodden hard
  b += face(rect(-20, 616, 1640, 294), 'url(#ec-f)') + face([[-20, 610], [1620, 610], [1620, 622], [-20, 622]], '#0c1a46', 'opacity=".55"') + `<ellipse cx="680" cy="640" rx="330" ry="46" fill="url(#ec-c)" opacity=".42"/><ellipse cx="${BORE}" cy="694" rx="420" ry="110" fill="url(#ec-c)" opacity=".8"/><ellipse cx="1130" cy="780" rx="260" ry="40" fill="url(#ec-l)" opacity=".5"/>`;
  b += inkline('M-10 700L120 716L210 700L330 742L470 726M600 830L720 812L840 836L980 818M330 742L372 812L352 880M1480 760L1560 742L1620 756M1090 830L1190 852L1260 836M840 836L860 900', '#0c1a46', 3.4, 'stroke-linejoin="round" opacity=".6"') + inkline('M-10 703L120 719L210 703L330 745M600 833L720 815L840 839L980 821', '#9fe6f2', 1.8, 'opacity=".4"');
  // beams that hold the roof off it, and what runs along them
  b += slab(rect(-20, 74, 1640, 26), 0, 6, '#3f7fb0', POST) + dots(Array.from({ length: 27 }, (_, i) => [10 + i * 61, 86]), 2.6, '#3a5aa0') + [[20, 6], [540, 6], [1200, 5]].map(([x, d]) => slab(rect(x, 100, 20, 520), d, 0, '#5fa8cc', POST) + `<path d="M${x - 26} 100L${x} 130V100ZM${x + 46} 100L${x + 20} 130V100Z" fill="${POST}"/>` + dots([[x + 10, 118], [x + 10, 600]], 3, '#3a5aa0')).join('');
  b += inkline('M-10 60Q120 84 250 58T520 62T800 56T1130 64V150M1130 64T1400 58T1620 66', '#0a1233', 5) + inkline('M556 100V132Q556 146 570 146H792', '#0a1233', 6);

  // the store: cores lying in the wall, the ends of them, and the light that is left on for nobody
  b += slab(rect(570, 164, 216, 440), 6, 6, '#8fdcec', POST) + face(rect(582, 176, 192, 416), '#1d6398') + `<circle class="warm" cx="678" cy="384" r="230" fill="url(#ec-c)" opacity=".75"/>`;
  b += some(8, (j) => some(j % 2 ? 3 : 4, (i) => { const x = 606 + i * 48 + (j % 2 ? 24 : 0), y = 203 + j * 51.500, out = (i * 7 + j * 5) % 11 === 3; return `<circle cx="${x}" cy="${y}" r="22" fill="#0c1a46"/>` + (out ? `<circle cx="${x}" cy="${y + 2}" r="19" fill="#0a1233"/>` : `<circle cx="${x}" cy="${y}" r="19" fill="url(#ec-o)"/><path d="M${x - 13} ${y - 3}a13 13 0 0 1 10 -10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`); })) + some(7, (j) => face(rect(582, 226 + j * 51.500, 192, 4), '#0c1a46', 'opacity=".5"'));
  b += icicles([[590, 26], [604, 40], [620, 18], [700, 22], [714, 34], [762, 28]], 170, '#dff8fa', 4.6);
  // the bulkhead the airlock is set in, and its lamp
  b += slab(rect(794, 172, 212, 452), -6, -6, '#7fc4dc', 'url(#ec-p)') + dots([...Array.from({ length: 9 }, (_, i) => [806, 192 + i * 52]), ...Array.from({ length: 9 }, (_, i) => [994, 192 + i * 52])], 3.4, POST) + slab(rect(876, 138, 48, 26), -3, -4, '#ffb0a0', POST) + `<path d="M882 138a18 20 0 0 1 36 0Z" fill="#c23c36"/><path d="M886 134a14 16 0 0 1 12 -12" fill="none" stroke="#ffd0c0" stroke-width="3" stroke-linecap="round"/>`;

  // the drill, over the hole it made
  b += face([[1262, 694], [1422, 694], [1470, 20], [1214, 20]], 'url(#ec-b)') + inkline(some(5, (i) => { const t = 0.12 + i * 0.17, y = 648 - t * 584, w = 88 * (1 - t) + 4, u = t + 0.17, Y = 648 - u * 584, v = 88 * (1 - u) + 4; return `M${n1(BORE - w)} ${n1(y)}H${n1(BORE + w)}M${n1(BORE - w)} ${n1(y)}L${n1(BORE + v)} ${n1(Y)}M${n1(BORE + w)} ${n1(y)}L${n1(BORE - v)} ${n1(Y)}`; }), POST, 6);
  b += face([[1244, 652], [1264, 652], [1338, 62], [1326, 62]], POST) + face([[1440, 652], [1420, 652], [1346, 62], [1358, 62]], POST) + inkline('M1264 650L1338 64M1420 650L1346 64', RIM, 3) + slab(rect(1296, 44, 92, 22), 0, 5, RIM, POST) + `<circle cx="1342" cy="80" r="15" fill="${POST}"/><circle cx="1342" cy="80" r="8" fill="#3f7fb0"/>` + inkline('M1342 90V474', '#dff8fa', 3);
  b += slab(rect(1322, 470, 40, 74), -4, 0, '#ffb098', '#c23c36') + face(rect(1322, 490, 40, 7), '#5f1c3e') + face(rect(1330, 544, 24, 150), 'url(#ec-t)') + `<path d="M1330 566l24 10M1330 594l24 10M1330 622l24 10M1330 650l24 10" stroke="#26336e" stroke-width="4"/>` + slab(rect(1218, 640, 50, 16), 0, -4, RIM, POST) + slab(rect(1416, 640, 50, 16), 0, -4, RIM, POST);
  b += `<ellipse cx="${BORE}" cy="698" rx="92" ry="25" fill="${POST}"/><ellipse cx="${BORE}" cy="694" rx="92" ry="25" fill="#5fa8cc"/><ellipse cx="${BORE}" cy="695" rx="78" ry="19" fill="#eaffff"/><path d="M1264 695a78 19 0 0 1 156 0Q1400 684 1342 684T1264 695Z" fill="#3f9fc4"/><path d="M1330 676h24v24q-12 5 -24 0Z" fill="url(#ec-t)"/>`;

  // a shelf, and what one works with
  b += slab(rect(1024, 372, 162, 12), 0, -5, '#ffdca8', '#26336e') + inkline('M1044 384v18l-16 0M1166 384v18l16 0', POST, 5) + `<path d="M1040 366V330H1035V324H1059V330H1054V366Z" fill="#3f9fc4" opacity=".9"/><path d="M1040 350h14v16h-14Z" fill="#c8fbff"/><path d="M1080 324h14v14l14 26q1 3 -3 3h-36q-4 0 -3 -3l14 -26Z" fill="#7fc4dc" opacity=".85"/><path d="M1073 352h28l7 12q1 3 -3 3h-36q-4 0 -3 -3Z" fill="#ff9a6a"/><path d="M1124 318h34v48h-34Z" fill="#4a66b0"/><path d="M1124 318h8v48h-8Z" fill="#ffdca8"/><path d="M1130 332h22" stroke="#dff8fa" stroke-width="5"/>`;
  // the bench the microscope stands on
  b += `<ellipse cx="1124" cy="772" rx="170" ry="16" fill="#0a1233" opacity=".6"/>` + slab(rect(984, 648, 282, 17), 0, -7, '#ffdca8', '#33457e') + slab(rect(998, 665, 254, 104), 4, 0, RIM, 'url(#ec-p)') + [1008, 1134].map((x) => slab(rect(x, 676, 110, 38), 2, -3, '#8fdcec', '#33457e') + slab(rect(x, 722, 110, 38), 2, -3, '#8fdcec', '#33457e') + inkline(`M${x + 38} 696h34M${x + 38} 742h34`, '#ffdca8', 5, 'stroke-linecap="round"')).join('');
  // E-9's meltwater, dried into prints between the case and the airlock
  const print = (x, y, a, s = 1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M-7 -14Q-10 2 -5 18Q0 24 5 18Q8 4 8 -14Q0 -20 -7 -14Z"/><path d="M-6 -20l-1 -5M-1 -22v-6M4 -21l1 -6M8 -18l2 -5" stroke-width="4" stroke-linecap="round" stroke="#c8fbff"/></g>`;
  b += `<g fill="#c8fbff" opacity=".5">${[[800, 726, 62, 0.8], [838, 706, 48, 0.78], [850, 682, 34, 0.7], [884, 668, 26, 0.66], [884, 646, 14, 0.58], [912, 638, 8, 0.54]].map((p) => print(...p)).join('')}</g>`;

  // the tunnel, as the airlock shows it once it is open: so far down it, and so tall there
  const down = (k, s, h, o) => `<g class="lurk" data-at="2" data-step="${k}">${it(904, n1(388 + 218 * s), h, { rim: '#ffcf9a', c: '#0a1030', ice: '', ...o })}</g>`;
  // nearest of all: ice from the roof, a drum of cable, and tubes nobody came back for
  const hang = (list) => list.map(([x, l, w]) => `<path d="M${x - w} -10H${x + w}L${x + 2} ${l}Z" fill="#17407c"/><path d="M${x - w} -10H${n1(x - w * 0.1)}L${x + 2} ${l}Z" fill="#0c1a46"/><path d="M${n1(x + w * 0.5)} -10H${x + w}L${x + 2} ${l}Z" fill="#8fdcec"/>`).join('');
  const front = // at the round window in the airlock; and then, with the door open, down the tunnel, and every time one looks it is nearer
    `<g class="lurk" data-at="1"><clipPath id="ec-w"><circle cx="900" cy="316" r="38"/></clipPath><g clip-path="url(#ec-w)"><rect x="860" y="276" width="80" height="80" fill="#102a58"/>${it(900, 640, 370, { rim: '', arms: 0, ice: '', c: '#050818' })}</g><path d="M880 296a30 30 0 0 1 14 -10" fill="none" stroke="#dff8fa" stroke-width="4" stroke-linecap="round" opacity=".7"/><path d="M866 340q10 -8 14 4M920 346q8 -10 14 -4" stroke="#dff8fa" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/></g>` + down(0, 0.2, 76) + down(1, 0.31, 118) + down(2, 0.5, 184) + down(3, 0.86, 318, { rim: '#4f8fb0', c: '#03050f', look: 0 })
    + hang([[12, 214, 26], [52, 122, 17], [92, 78, 14], [128, 104, 15], [1586, 236, 28], [1536, 150, 20], [1494, 96, 16], [1452, 60, 12], [196, 52, 11]])
    + dusk(`<ellipse cx="1486" cy="902" rx="180" ry="14" fill="#040820" opacity=".6"/>` + inkline('M1452 762Q1392 770 1376 822T1318 884Q1290 900 1252 888', '#5a2434', 15, 'stroke-linecap="round"') + inkline('M1452 760Q1392 768 1376 820T1318 882Q1290 898 1252 886', '#d0703c', 10, 'stroke-linecap="round"')
    + `<circle cx="1440" cy="830" r="94" fill="#1c2a5c"/>` + inkline('M1396 913A94 94 0 0 1 1440 736', '#8fdcec', 4) + some(6, (i) => `<circle cx="${1450 + i * 13}" cy="${831 + i}" r="72" fill="none" stroke="${i % 2 ? '#d0703c' : '#8a3c3c'}" stroke-width="13"/>`)
    + `<circle cx="1534" cy="838" r="100" fill="url(#ec-p)"/>` + inkline([-66, -33, 0, 33, 66].map((d) => `M${1534 + d} ${n1(838 - Math.sqrt(9800 - d * d))}V${n1(838 + Math.sqrt(9800 - d * d))}`).join(''), '#141f4c', 3.4) + inkline('M1452 895A100 100 0 0 1 1590 755', '#a8ecf6', 4.4, 'stroke-linecap="round"') + `<circle cx="1534" cy="838" r="34" fill="#26336e"/><path d="M1500 838a34 34 0 0 1 34 -34" fill="none" stroke="#8fdcec" stroke-width="3"/><circle cx="1534" cy="838" r="14" fill="#070c24"/>` + dots([[1534, 813], [1559, 838], [1534, 863], [1509, 838], [1534, 760], [1534, 916], [1456, 838], [1612, 838]], 4, '#8fdcec'), 0.8)
    + `<path d="M-20 910V846H150L172 868V910Z" fill="#070c24"/><path d="M-20 846H150L172 868" fill="none" stroke="#6cc3d8" stroke-width="3.400"/>${[[24, 826], [70, 826], [116, 826], [47, 788], [93, 788]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="22" fill="#070c24"/><path d="M${x - 10} ${y - 19}a21.500 21.500 0 0 1 31 14" fill="none" stroke="#6cc3d8" stroke-width="3"/><circle cx="${x}" cy="${y}" r="12" fill="#102a58"/>`).join('')}`;

  const air = `<defs>${glow('ec-m', '#8ff4ff', 0.8)}${glow('ec-n', '#ff5a4a', 0.95)}${glow('ec-g', LAMP, 0.95)}${glow('ec-h', '#d8fbff', 0.5)}</defs>`
    + `<circle id="rl-corelab" cx="900" cy="128" r="120" fill="url(#ec-n)" opacity=".12"/><circle class="slowblink" cx="900" cy="130" r="8" fill="#ffd0c0"/>${surge('corelab', BORE, 620, 420, 420, '#8ff4ff')}`
    // the one warm thing in it
    + `<g class="lampswing"><path d="M1130 64V196" stroke="#0a1233" stroke-width="4"/><path d="M1112 212Q1112 196 1130 196T1148 212Z" fill="${POST}"/><path d="M1112 212Q1112 196 1130 196" fill="none" stroke="${RIM}" stroke-width="2.600"/><circle cx="1130" cy="226" r="17" fill="#fff0c4"/><path d="M1114 212V244M1130 212V248M1146 212V244M1112 230H1148" stroke="${POST}" stroke-width="2.600"/></g><circle class="flick" cx="1130" cy="228" r="130" fill="url(#ec-g)" opacity=".6"/>`
    + `<ellipse class="fogdrift" cx="1240" cy="742" rx="400" ry="44" fill="url(#ec-h)" opacity=".7"/><ellipse class="fogdrift" cx="540" cy="820" rx="480" ry="40" fill="url(#ec-h)" opacity=".45" style="animation-delay:-9s"/><path class="steam" d="M1322 660q-18 -20 0 -42t0 -40M1366 664q-14 -18 4 -38t0 -36" fill="none" stroke="#dff8fa" stroke-width="9" stroke-linecap="round" opacity=".4"/>`
    + [[330, 90], [470, 480], [596, 128], [742, 640], [1034, 160], [1190, 470], [1262, 240], [1408, 330], [1470, 520], [1560, 280]].map(([x, y], i) => `<path class="sparkle" d="M${x} ${y - 6}L${x + 1.6} ${y - 1.6}L${x + 6} ${y}L${x + 1.6} ${y + 1.6}L${x} ${y + 6}L${x - 1.6} ${y + 1.6}L${x - 6} ${y}L${x - 1.6} ${y - 1.6}Z" fill="#f0feff" style="animation-delay:${n1(i * 0.45)}s"/>`).join('');
  return { back: b, front, air };
};

/* ---------- Room 4: The Radio Tower ---------- */
SCENES.radiotower = () => {
  const POST = '#0d1640', DAWN = '#ffb8a0', MINT = '#8ff4cc', INK = '#0a1130', W0 = 1600;
  // everything here is lit twice: by the lights overhead, and by a dawn that is still under the ice, there between the tower and the hut
  const flip = (x, w, s) => `<g transform="translate(${2 * x + w} 0) scale(-1 1)">${s}</g>`;
  let b = `<defs>${fade('et-s', [0, '#050b2a'], [0.34, '#0c2456'], [0.6, '#17537a'], [0.8, '#4a86a0'], [0.91, '#d08fa8'], [0.97, '#ffb493'], [1, '#ffdcae'])}${fade('et-n', [0, '#ffd2ba'], [0.05, '#d3b9d0'], [0.16, '#7fb4cf'], [0.42, '#3f7fb4'], [0.74, '#20498a'], [1, '#11235c'])}${fade('et-a', [0, '#7a5cf0', 0], [0.28, '#3f9fd8', 0.26], [0.58, '#38e09c', 0.6], [0.83, '#b4ffdc', 0.86], [0.93, '#45d89c', 0.4], [1, '#2fae90', 0])}${fade('et-v', [0, '#c070ff', 0], [0.5, '#8a6af0', 0.4], [0.86, '#5fe0c0', 0.5], [1, '#2fae90', 0])}${glow('et-g', '#7affc0', 0.55)}${glow('et-d', '#ffc49a', 0.95)}${glow('et-l', LAMP, 0.95)}${fade('et-w', [0, '#c8463c'], [0.5, '#8e2c42'], [1, '#451a44'])}${fade('et-t', [0, '#2f8f8a'], [1, '#143a5e'])}${fade('et-1', [0, '#7fc0d8'], [1, '#5a9cc6', 0])}${fade('et-2', [0, '#74aede'], [1, '#3f7fb4', 0])}${fade('et-3', [0, '#4f8fc8'], [1, '#2a5a9c', 0])}</defs>`;
  b += face(rect(-10, -10, 1620, 590), 'url(#et-s)') + stars(150, 0, 0, 1600, 430, 9) + curtain(-40, 1660, 214, 9, 230, 'et-v', 46, 0.8) + curtain(-60, 1660, 356, 6.500, 330, 'et-a', 62, 0.96);
  b += `<ellipse cx="560" cy="300" rx="760" ry="230" fill="url(#et-g)"/><ellipse cx="1016" cy="566" rx="520" ry="210" fill="url(#et-d)"/>`;
  // the mountains, with the dawn on the near side of them
  b += [[-60, 330, 86, 4], [190, 260, 112, 7], [420, 300, 78, 2], [640, 220, 58, 9]].map(([x, w, h, s]) => flip(x, w, peak(x, 566, w, h, '#e09cae', '#2d5f8e', s))).join('') + [[60, 220, 54, 5], [330, 210, 46, 3], [560, 200, 40, 6]].map(([x, w, h, s]) => flip(x, w, peak(x, 568, w, h, '#ffc0a6', '#24497e', s))).join('') + [[1090, 260, 60, 3], [1290, 330, 96, 8]].map(([x, w, h, s]) => peak(x, 566, w, h, '#ffb8a4', '#5a6ba6', s)).join('');
  // the snow
  b += `<path d="M-10 566Q240 552 520 562T1010 558T1610 566V910H-10Z" fill="url(#et-n)"/><ellipse cx="1016" cy="572" rx="460" ry="46" fill="url(#et-d)"/><ellipse cx="420" cy="690" rx="700" ry="120" fill="url(#et-g)" opacity=".5"/>`;
  b += flip(-80, 640, bank(-80, 180, 560, 676, 40, 'url(#et-1)', '#d6fff0')) + flip(240, 700, bank(240, 560, 940, 668, 26, 'url(#et-1)', '#ffd9cc', 3)) + bank(820, 1180, 1700, 706, 44, 'url(#et-2)', '#ffd2c2') + flip(-160, 760, bank(-160, 160, 600, 772, 36, 'url(#et-3)', '#a8f4de'));
  b += inkline('M430 610q44 -7 88 -1M930 606q40 -7 76 0M560 700q54 -9 104 -1M60 742q60 -9 118 -1M1040 742q48 -8 96 0M720 672q30 -6 60 0', '#e6fff6', 4, 'stroke-linecap="round" opacity=".6"') + inkline('M436 617q44 -7 88 -1M936 613q40 -7 76 0M568 709q54 -9 104 -1M70 751q60 -9 118 -1M1048 751q48 -8 96 0M726 679q30 -6 60 0', '#173a78', 4, 'stroke-linecap="round" opacity=".4"');

  // the tower: four legs that lean on one another, and what hangs on them
  const HW = (y) => 13 + 74 * Math.pow(Math.max(0, (y - 150) / 456), 1.35), T = [606, 530, 460, 396, 338, 286, 238, 194, 150], leg = (k, y) => n1(800 + k * HW(y)), cable = (d, w = 3) => inkline(d, INK, w) + inkline(d, '#6fd8c4', 1, 'transform="translate(-1 -1)" opacity=".7"');
  b += face([[716, 604], [884, 604], [650, 640], [420, 640]], '#173a78', 'opacity=".36"');
  b += cable('M794 112L486 592M794 300L560 596M806 112L1118 596M806 300L1040 600') + cable('M806 214Q1010 430 1204 392', 4);
  b += [[486, 592], [560, 596], [1040, 600], [1118, 596]].map(([x, y]) => slab(rect(x - 11, y - 6, 22, 14), x < 800 ? 4 : -4, -3, '#ffd9c8', '#2a4a86')).join('');
  b += inkline(T.slice(1).map((y, i) => `M${n1(800 - HW(T[i]) * 0.5)} ${T[i] - 8}V${y - 8}M${n1(800 + HW(T[i]) * 0.5)} ${T[i] - 8}V${y - 8}`).join(''), '#1f3f7c', 4) + inkline(T.slice(1).map((y, i) => `M${leg(-1, T[i])} ${T[i]}L${leg(1, y)} ${y}M${leg(1, T[i])} ${T[i]}L${leg(-1, y)} ${y}`).join(''), POST, 5) + inkline(T.slice(1).map((y, i) => `M${n1(+leg(-1, T[i]) + 2)} ${T[i] - 2}L${n1(+leg(1, y) - 2)} ${y - 2}`).join(''), '#4fc0a8', 1.4, 'opacity=".6"');
  b += T.slice(0, -1).map((y, i) => face(rect(+leg(-1, y) - 3, y - (i ? 4 : 8), HW(y) * 2 + 6, i ? 8 : 12), POST) + face(rect(+leg(-1, y) - 3, y - (i ? 5 : 9), HW(y) * 2 + 6, 2), '#5fd0b4', 'opacity=".8"')).join('');
  b += face([...T.map((y) => [800 - HW(y) - 6, y]), ...T.slice().reverse().map((y) => [800 - HW(y) + 5, y])], POST) + face([...T.map((y) => [800 + HW(y) - 5, y]), ...T.slice().reverse().map((y) => [800 + HW(y) + 6, y])], POST) + inkline('M' + T.map((y) => `${n1(800 + HW(y) + 5)} ${y}`).join('L'), DAWN, 3) + inkline('M' + T.map((y) => `${n1(800 - HW(y) - 5)} ${y}`).join('L'), MINT, 2.2, 'opacity=".85"');
  b += face(rect(795, 46, 10, 106), POST) + inkline('M804.500 48V150', DAWN, 2) + inkline('M770 92H830M776 118H824M772 84V100M786 84V100M814 84V100M828 84V100M778 111V125M822 111V125', POST, 4) + slab(rect(752, 186, 96, 10), 0, -4, MINT, POST) + inkline('M754 186V160H846V186M786 160V186M814 160V186', POST, 4) + inkline('M754 159H846', MINT, 1.8);
  // two dishes, a ladder
  b += `<ellipse cx="752" cy="262" rx="17" ry="32" fill="${POST}"/><ellipse cx="746" cy="262" rx="15" ry="30" fill="#cfe8ff"/><path d="M746 232a15 30 0 0 1 0 60Q756 262 746 232Z" fill="#6f8fd0"/><path d="M746 262H728" stroke="${POST}" stroke-width="4"/><ellipse cx="856" cy="318" rx="20" ry="36" fill="${POST}"/><ellipse cx="863" cy="318" rx="18" ry="34" fill="#ffd9c8"/><path d="M863 284a18 34 0 0 0 0 68Q851 318 863 284Z" fill="#a876a8"/><path d="M863 318H884" stroke="${POST}" stroke-width="4"/>`;
  b += inkline('M790 604V196M810 604V196', '#0a1130', 3.4) + inkline(some(28, (i) => `M790 ${598 - i * 14.4}h20`), '#0a1130', 2.6) + `<circle cx="800" cy="42" r="10" fill="${POST}"/><circle cx="800" cy="40" r="7" fill="#ff6a5a"/><circle cx="800" cy="386" r="8" fill="${POST}"/><circle cx="800" cy="385" r="5" fill="#ff6a5a"/>`;
  // the far end of one of the wires, and what is trying it; and up the tower
  b += `<g class="lurk" data-at="0">${it(468, 596, 104, { rim: '', c: '#0a1130', arms: 0, ice: '' })}<path d="M478 524Q494 536 508 556" fill="none" stroke="#0a1130" stroke-width="6" stroke-linecap="round"/><path d="M458 526Q448 548 452 572" fill="none" stroke="#0a1130" stroke-width="6" stroke-linecap="round"/><path d="M794 112Q646 342 486 592" fill="none" stroke="#d8fff2" stroke-width="2.600"/><path d="M794 112Q634 362 486 592" fill="none" stroke="#d8fff2" stroke-width="2" opacity=".5"/></g>`
    + `<g class="lurk" data-at="1"><g transform="rotate(180 800 222)">${it(800, 222, 206, { rim: '#8ff4cc', c: '#050a20', arms: 2, ice: '' })}</g></g>`;

  // the hut, red as anything out here has to be, and half of it already under the snow
  b += face([[1140, 646], [1560, 646], [1620, 690], [1180, 690]], '#173a78', 'opacity=".5"') + slab(rect(1160, 424, 388, 224), -26, -8, '#ff9a7a', 'url(#et-w)') + inkline(some(8, (i) => `M1160 ${450 + i * 26}H1548`), '#4a1838', 3, 'opacity=".55"') + inkline(some(8, (i) => `M1160 ${453 + i * 26}H1548`), '#ff8a6a', 1.6, 'opacity=".35"');
  b += face([[1160, 424], [1548, 424], [1548, 438], [1160, 438]], '#2a1236', 'opacity=".6"') + slab(rect(1128, 404, 446, 20), 0, 0, DAWN, '#3a1a3c');
  // its stove pipe, and on the roof the twin of the loop that stands at the foot of the tower
  b += slab(rect(1478, 330, 22, 78), -4, 0, DAWN, '#33457e') + slab(rect(1472, 324, 34, 11), -3, -3, '#ffd8bc', '#26326a') + `<path d="M1236 396V372" stroke="${INK}" stroke-width="9"/><circle cx="1236" cy="342" r="28" fill="none" stroke="${INK}" stroke-width="11"/><circle cx="1236" cy="342" r="28" fill="none" stroke="#f0a070" stroke-width="5"/><path d="M1211 330a28 28 0 0 1 20 -16" fill="none" stroke="#fff0dc" stroke-width="4" stroke-linecap="round"/>` + slab(rect(1222, 372, 28, 10), 0, -3, '#ffd8bc', INK);
  b += cap(1130, 1572, 406, 27, 12, '#eafff8', '#6fa8d0') + cap(1470, 1508, 324, 9, 4, '#eafff8', '#6fa8d0') + icicles([[1146, 22], [1162, 40], [1176, 18], [1328, 26], [1344, 46], [1360, 20], [1418, 30], [1520, 24], [1536, 44], [1552, 20]], 416, '#dcfff4', 4.6);
  // a window with somebody's lamp behind it
  b += `<circle class="warm" cx="1376" cy="508" r="190" fill="url(#et-l)"/>` + slab(rect(1330, 462, 92, 92), -4, -4, '#ffd9a8', '#2a1236') + face(rect(1339, 471, 74, 74), '#ffd98a') + face([[1339, 545], [1339, 520], [1362, 520], [1362, 508], [1386, 508], [1386, 528], [1413, 528], [1413, 545]], '#c9743a') + `<path d="M1376 471V545M1339 506H1413" stroke="#2a1236" stroke-width="6"/>` + cap(1328, 1424, 556, 9, 6, '#fff4e2', '#b06a7a');
  // the door
  b += slab(rect(1440, 466, 92, 180), -4, -4, '#ffd9a8', '#2a1236') + face(rect(1450, 476, 72, 170), 'url(#et-t)') + inkline('M1452 646V478H1520', '#8ff4cc', 2.6, 'opacity=".8"') + `<circle cx="1486" cy="524" r="17" fill="#0a1130"/><circle cx="1486" cy="524" r="12" fill="#ffc56a"/><path d="M1456 592H1516M1456 614H1516" stroke="#0a1130" stroke-width="4" opacity=".5"/><circle cx="1511" cy="570" r="6" fill="#ffc56a"/>`;
  b += `<ellipse cx="1376" cy="672" rx="190" ry="32" fill="url(#et-l)" opacity=".7"/>` + `<path d="M1084 664Q1130 620 1190 632T1300 640T1420 640T1540 628T1640 610V694H1070Q1074 676 1084 664Z" fill="#6faed4"/><path d="M1084 664Q1130 620 1190 632T1300 640T1420 640T1540 628" fill="none" stroke="#ffe2d0" stroke-width="4" stroke-linecap="round"/>`;
  // a sledge nobody has unpacked
  b += inkline('M1030 676Q1016 676 1018 662M1030 676H1120', '#0a1130', 5, ROUND) + slab(rect(1040, 646, 66, 22), -4, -4, '#ffd2ae', '#4a3a80') + slab(rect(1048, 626, 44, 18), -4, -4, '#ffc9a0', '#c8463c') + inkline('M1062 622V668M1084 622V668', '#ffe2b8', 3);

  // nearest of all: where one of the wires comes down, and a flag that has given up
  const front = `<g class="lurk" data-at="2">${it(1108, 806, 270, { rim: '#ffb45e', c: '#0a0c24', flip: -1 })}</g>`      // come to stand by the fires
    + `<path d="M790 112L92 846" stroke="#070c24" stroke-width="4.600"/><path d="M788 111L90 844" stroke="#7fe8c8" stroke-width="1.300" opacity=".7"/><path d="M118 818L88 850" stroke="#070c24" stroke-width="17" stroke-linecap="round"/><path d="M128 800a13 13 0 1 0 1 1M98 832a13 13 0 1 0 1 1" fill="none" stroke="#070c24" stroke-width="7"/><path d="M113 812L84 843" stroke="#5fd0b4" stroke-width="2.600"/><path d="M-20 910V842L18 836L128 850L150 910Z" fill="#070c24"/><path d="M-20 842L18 836L128 850L148 904" fill="none" stroke="#5fd0b4" stroke-width="3.200"/>`
    + `<path d="M1420 910Q1470 866 1530 862T1640 836V910Z" fill="#0a1236"/><path d="M1420 910Q1470 866 1530 862T1640 836" fill="none" stroke="#6fa8d8" stroke-width="3.400"/><path d="M1552 880L1566 640" stroke="#070c24" stroke-width="9"/><path d="M1549 876L1562 642" stroke="#ff9a7a" stroke-width="2.200"/><path d="M1566 642Q1544 652 1538 684Q1532 720 1540 752L1550 736L1557 750Q1556 700 1564 672Z" fill="#8e2c42"/><path d="M1566 642Q1544 652 1538 684Q1532 720 1540 752" fill="none" stroke="#ff9a7a" stroke-width="3"/>`
    + `<g class="lurk" data-at="3">${it(1330, 1010, 800, { rim: MINT, flip: -1, c: '#050919' })}</g>`;

  const lamp = (x, y, r, c, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${more}/>`;
  const plane = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-30 3Q-28 -4 -16 -5L-9 -10H2L6 -6L22 -5L30 -18H36L34 1Q14 6 -8 7Q-26 7 -30 3Z" fill="#0a1130"/><path d="M-16 -11L14 -13L15 -9L-15 -7Z" fill="#0a1130"/><path d="M-12 7V12M4 7V12M-20 13H12" stroke="#0a1130" stroke-width="2"/><path d="M-30 3Q-28 -4 -16 -5L-9 -10H2" fill="none" stroke="#8ff4cc" stroke-width="1.400"/></g>`;
  const far = `<g class="shiplights">${plane(1080, 240, 1)}${lamp(1050, 243, 4.5, '#fff3c4')}${lamp(1050, 243, 20, 'url(#et-p)')}${lamp(1113, 221, 3, '#ff6a5a', ' class="slowblink"')}</g>`;
  const fires = some(6, (k) => { const [r, c] = [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2], [1, 3]][k], [x, y, s] = DRUM_AT(r, c); return `<circle class="flick" cx="${n1(x)}" cy="${n1(y - 52 * s)}" r="${n1(74 * s)}" fill="url(#et-f)" style="animation-delay:-${n1(k * 0.7)}s"/><path class="flame" d="M${n1(x - 11 * s)} ${n1(y - 42 * s)}Q${n1(x - 15 * s)} ${n1(y - 62 * s)} ${n1(x)} ${n1(y - 88 * s)}Q${n1(x + 15 * s)} ${n1(y - 62 * s)} ${n1(x + 11 * s)} ${n1(y - 42 * s)}Z" fill="#fff0b0" style="animation-delay:-${n1(k * 0.13)}s"/>`; });
  const print = (x, y, a, s, t) => `<g style="animation:cardin .12s ${t}s both"><g transform="translate(${x} ${y}) rotate(${a}) scale(${s} ${n1(s * 6) / 10})"><path d="M-7 -14Q-10 2 -5 18Q0 24 5 18Q8 4 8 -14Q0 -20 -7 -14Z" fill="#12306c"/><path d="M-6 -20l-1 -5M-1 -22v-6M4 -21l1 -6M8 -18l2 -5" stroke-width="4" stroke-linecap="round" stroke="#12306c"/></g></g>`;
  const air = `<defs>${glow('et-b', '#ff5a4a', 0.95)}${glow('et-m', LAMP, 0.9)}${glow('et-f', '#ff9a3c', 0.8)}${glow('et-p', '#ffe9b0', 0.9)}${glow('et-k', '#8ff4cc', 0.34)}</defs>`
    + `<g class="aurora" style="filter:none">${[[150, 60, 150, 300], [300, 20, 130, 330], [440, 70, 150, 270], [980, 40, 130, 290], [1120, 16, 150, 320], [1290, 60, 140, 290]].map(([x, y, w, h]) => `<ellipse cx="${x + w / 2}" cy="${n1(y + h * 0.62)}" rx="${n1(w * 0.72)}" ry="${n1(h * 0.62)}" fill="url(#et-k)"/>`).join('')}</g>`
    + [[80, 60], [260, 34], [430, 110], [600, 40], [930, 70], [1240, 40], [1400, 130], [1540, 60]].map(([x, y], i) => `<circle class="tw" cx="${x}" cy="${y}" r="${1.6 + (i % 3) * 0.5}" fill="#f0fff8" style="animation-delay:${n1(i * 0.55)}s"/>`).join('')
    + `<circle id="rl-radiotower" cx="800" cy="40" r="90" fill="url(#et-b)" opacity=".12"/><circle class="slowblink" cx="800" cy="40" r="6" fill="#ffd0c0"/><circle class="slowblink" cx="800" cy="385" r="34" fill="url(#et-b)" style="animation-delay:-1.1s"/>${surge('radiotower', 700, 250, 820, 210, '#7fffd0')}`
    + `<path class="steam" d="M1489 316q-18 -18 0 -36t0 -36M1503 308q-14 -16 2 -32t0 -30" fill="none" stroke="#dffff4" stroke-width="8" stroke-linecap="round" opacity=".45"/>`
    + [[640, 300, 632, 3.4, ''], [728, 260, 721, 2.8, ' g2'], [806, 340, 799, 3.8, ' g3']].map(([y, x2, y2, w, k]) => `<line class="gust${k}" x1="0" y1="${y}" x2="${x2}" y2="${y2}" stroke="#eafff8" stroke-width="${w}" opacity=".55" stroke-linecap="round"/>`).join('')
    // one plane, and it is looking for somewhere to land; the T burns; then nobody is in the hut any more, and something has walked out of it
    + `<g class="since" data-at="0" data-to="2">${far}</g><g class="since" data-at="2"><g style="animation:cardin .4s both">${fires}</g></g>`
    + `<g class="since" data-at="3"><g transform="translate(1000 436)"><g data-a="far">${plane(0, 0, 1.8)}${lamp(-54, 6, 8, '#fff6d8')}${lamp(-54, 6, 66, 'url(#et-p)')}</g></g>`
    + `<clipPath id="et-y"><rect x="1339" y="471" width="74" height="74"/></clipPath><g opacity="0" style="animation:cardin .05s 1.8s reverse both"><g clip-path="url(#et-y)">${it(1376, 700, 232, { rim: '', c: '#1a0c24', ice: '' })}</g></g><g style="animation:cardin .06s 1.8s both">${face(rect(1339, 471, 74, 74), '#0a1130')}<path d="M1376 471V545M1339 506H1413" stroke="#2a1236" stroke-width="6"/><circle cx="1486" cy="524" r="12" fill="#101c4c"/></g><g style="animation:cardin .06s 2.7s both">${face([[1450, 476], [1522, 476], [1522, 631], [1486, 634], [1450, 640]], '#04071a')}${face([[1450, 476], [1424, 466], [1424, 652], [1450, 640]], '#2f8f8a')}${inkline('M1424 652V466L1450 476', MINT, 2.4)}</g>`
    + [[1470, 664, 200], [1452, 690, 196], [1476, 716, 188], [1446, 744, 190], [1474, 776, 180], [1438, 812, 184], [1472, 852, 180]].map(([x, y, a], i) => print(x, y, a, n1((0.62 + i * 0.13) * 100) / 100, n1((3.2 + i * 0.36) * 100) / 100)).join('')
    + `</g>`;
  return { back: b, front, air };
};

const WRONG_BEATS=[
  "Out in the white, one of the route flags goes down. There is no wind just now.",
  "The footprints outside the window have changed direction since you last looked. There are no new prints.",
  "Under the floor, the permafrost gives one long groan — like something turning over in its sleep.",
  "The dogs' kennel stands open and empty. It has been empty for nine days. So why did something just eat from the bowl?",
  "Between gusts, faint and wrong: your own voices, played back from somewhere out on the ice."
];
const WRONG_SOUNDS=['cloth','snowsteps','icegroan','gate','breath'];

/* ============================================================
   THE DRAWINGS, AND THE ROOMS THEY STAND IN

   Every prop is drawn once and used twice: large in the close-up, and small
   standing in the room, so what you can see from across the snow is exactly
   what you read when you lean in.
   ============================================================ */
const C = ART.COL, I = ART.INK, W = ART.words, GL = ART.glyph;

/* ============================================================
   ROOM 1 — THE PERIMETER
   Fresh snow over the ground by the steps, and under it four trails of
   boot prints, each with its own tread, each going somewhere. A row of
   fuel drums: the full ones have sunk into the snow, the empty ones sit on
   top. And a ring of hours round the foot of the mast, with the low sun
   throwing the mast's shadow across it.
   ============================================================ */
const E = { ice: '#dfe9f2', snow: '#f2f7fb', shade: '#b9c9d8', deep: '#7c94ac', steel: '#3a5a78', dark: '#0a1018', ink: '#22303e',
            red: '#b03a2a', redDark: '#7c2a1e', amber: '#ffb46a', lamp: '#ffd9a0' };

/** A rectangle with its corners off, for `face`-like fills. */
const soft = (x, y, w, h, r, fill, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${more ? ' ' + more : ''}/>`;
const ROUND = 'stroke-linecap="round" stroke-linejoin="round"';

/* ---- the ground by the steps: four trails under the new snow ---- */
const TRAILS = [   // tread, where it goes, and the line it takes from the steps
  ['treadVee', 'snowcat', [300, 372, 230, 230, 140, 250, 62, 232]],
  ['treadZig', 'hole', [312, 372, 120, 318, 390, 170, 528, 214]],
  ['treadBars', 'antenna', [290, 372, 340, 250, 150, 160, 168, 74]],
  ['treadDots', 'drum', [304, 372, 262, 262, 520, 210, 438, 74]],
];
const PLACES = { snowcat: [40, 232], hole: [552, 214], antenna: [168, 40], drum: [438, 40] };
const SIGNOUT_MARKS = ['treadZig', 'treadVee', 'treadBars', 'treadDots'];
const SIGNOUT = SIGNOUT_MARKS.map(t => TRAILS.find(x => x[0] === t)[1]);
const bez = (c, t) => { const u = 1 - t; return [0, 1].map(k => u * u * u * c[k] + 3 * u * u * t * c[2 + k] + 3 * u * t * t * c[4 + k] + t * t * t * c[6 + k]); };
const placeTile = (name) => { const [x, y] = PLACES[name]; return face([[x - 20, y + 26], [x + 26, y + 26], [x + 58, y + 34], [x + 12, y + 34]], '#7f82cc', 'opacity=".55"') + slab(rect(x - 26, y - 26, 52, 52), -5, -4, '#fff0dc', DEEP) + GL(name, x - 18, y - 18, 36, FROST); };
const tracksArt = { w: 600, h: 420, body: (() => {
  let b = `<defs>${across('tk-s', [0, '#ffe9dc'], [0.5, '#e4cfe6'], [1, '#bdb6e6'])}</defs><rect width="600" height="420" fill="url(#tk-s)"/>`;
  for (let i = 0; i < 9; i++) b += `<path d="M${-20 + i * 70} ${40 + (i % 3) * 120}q60 -14 120 0" stroke="#fff6ee" stroke-width="4" fill="none"/><path d="M${-14 + i * 70} ${47 + (i % 3) * 120}q60 -14 120 0" stroke="#a9a4dc" stroke-width="3" fill="none" opacity=".6"/>`;
  b += [0, 1, 2].map(i => slab(rect(248 - i * 5, 374 + i * 17, 104 + i * 10, 14), -4, -4, '#fff0e4', '#2a3a78')).join('');
  TRAILS.forEach(([tread, , c]) => {
    for (let i = 1; i <= 16; i++) {
      const t = i / 17, [x, y] = bez(c, t), [x2, y2] = bez(c, Math.min(1, t + 0.01)), ang = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI, side = i % 2 ? 9 : -9;
      const nx = x - Math.sin(ang * Math.PI / 180) * side, ny = y + Math.cos(ang * Math.PI / 180) * side;
      b += `<g transform="translate(${n1(nx)} ${n1(ny)}) rotate(${n1(ang + 90)})"><ellipse rx="10.500" ry="14.500" fill="#fff6ee"/><ellipse cx=".8" cy=".8" rx="10" ry="14" fill="#a9a6de"/>${GL(tread, -10, -11, 20, '#2c2f80')}</g>`;
    }
  });
  Object.keys(PLACES).forEach(n => b += placeTile(n));
  return b;
})() };
// the snow that came down after them: it covers the trails, not the places they lead to
const tracksCover = `<defs><linearGradient id="tkCov"><stop offset="0" stop-color="#fff8f0"/><stop offset=".5" stop-color="#fbeef0"/><stop offset="1" stop-color="#dcd6f4"/></linearGradient></defs><rect x="0" y="0" width="600" height="372" fill="url(#tkCov)"/>`
  + Array.from({ length: 14 }, (_, i) => `<path d="M${(i * 89) % 600} ${30 + (i * 57) % 330}q40 -10 80 0" stroke="#cfc6ea" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('')
  + Object.keys(PLACES).map(placeTile).join('');
/** The same place from across the snow: a drift, and dents in it that go off four ways. */
const tracksBody = `<defs>${across('td-s', [0, '#fff1e6'], [0.4, '#ecd6e6'], [1, '#9a9ad8'])}</defs>` + face([[330, 150], [596, 158], [596, 172], [300, 176]], '#5a5cb0', 'opacity=".4"')
  + `<path d="M4 158Q60 74 176 66T372 48T520 96T598 156Q560 184 300 182T4 158Z" fill="url(#td-s)"/><path d="M4 158Q60 74 176 66T372 48T520 96" fill="none" stroke="#fffaf4" stroke-width="5" stroke-linecap="round"/>`
  + [[[188, 84], [158, 94], [128, 108], [96, 124], [66, 142]], [[222, 80], [230, 98], [226, 118], [206, 142]], [[262, 76], [304, 92], [340, 112], [366, 138]], [[300, 70], [362, 80], [424, 98], [480, 120], [530, 144]]].map((t) => t.map(([x, y], i) => { const [a, c] = t[Math.min(i + 1, t.length - 1)], [d, e] = t[Math.min(i, t.length - 2)], r = Math.atan2(c - e, a - d) * 180 / Math.PI, k = 1 + i * 0.13; return `<g transform="translate(${x} ${y}) rotate(${n1(r)})"><ellipse cx="-9" cy="${n1(-4.4 * k)}" rx="${n1(8.4 * k)}" ry="${n1(3.4 * k)}" fill="#a7a0d8" opacity=".7"/><ellipse cx="7" cy="${n1(4.4 * k)}" rx="${n1(8.4 * k)}" ry="${n1(3.4 * k)}" fill="#a7a0d8" opacity=".7"/></g>`; }).join('')).join('');

/* ---- the sign-out board by the door ---- */
function signoutBody(open) {
  let b = `<defs>${fade('so-w', [0, '#d2925f'], [1, '#6e3c4c'])}</defs>` + slab(rect(6, 6, 82, 140), -6, -5, '#ffe2bc', 'url(#so-w)') + face(rect(13, 13, 68, 126), '#2c1a3e') + face(rect(13, 13, 68, 5), '#170d26');
  SIGNOUT_MARKS.forEach((t, i) => {
    const y = 21 + i * 21.5;
    b += slab(rect(20, y, 54, 17), -2, -2, '#ffffff', '#d5daf6') + GL(t, 23, y + 0.5, 16, '#1a2352') + face(rect(46, y + 2, 25, 13), '#8d98d0') + (open ? GL(SIGNOUT[i], 52, y + 2, 13, '#141b48') : '');
  });
  b += face(rect(18, 109, 58, 25), '#120a1e');
  if (open) b += inkline('M47 111V118a5 5 0 1 0 5 5', '#ffd98a', 3.4, ROUND) + slab([[18, 134], [76, 134], [82, 158], [12, 158]], 0, -3, '#ffe2bc', '#a8694c');
  else b += slab(rect(18, 109, 58, 25), -2, -2, '#ffe2bc', '#a8694c') + face(rect(41, 117, 12, 9), '#ffd98a') + `<circle cx="47" cy="121" r="2" fill="#2c1a3e"/>`;
  return b;
}
const keyFig = ART.svg(420, 200, `<defs>${fade('ky-b', [0, '#ffe9b0'], [0.45, '#d8a24a'], [1, '#7a4a34'])}${glow('ky-g', LAMP, 0.35)}</defs><ellipse cx="210" cy="110" rx="220" ry="100" fill="url(#ky-g)"/>`
  + inkline('M66 78Q40 60 30 52', FROST, 4, ROUND) + `<g transform="rotate(-24 22 40)">${slab(rect(-10, 16, 64, 50), -4, -4, '#ffab8a', '#c23c30')}<circle cx="46" cy="24" r="4" fill="#2a1030"/>${GL('snowcat', 3, 24, 34, '#fff0e4')}</g>`
  + `<path d="M100 48a52 52 0 1 0 .1 0ZM100 74a26 26 0 1 1 -.1 0Z" fill="url(#ky-b)"/><path d="M52 92a50 50 0 0 1 58 -41" fill="none" stroke="#fff6da" stroke-width="5" stroke-linecap="round"/>`
  + face([[146, 88], [338, 88], [346, 96], [346, 106], [338, 112], [146, 112]], 'url(#ky-b)') + face([[282, 112], [300, 112], [300, 142], [282, 142]], '#a8703c') + face([[312, 112], [332, 112], [332, 132], [312, 132]], '#a8703c') + face(rect(158, 82, 12, 36), 'url(#ky-b)') + inkline('M150 91H336', '#fff6da', 3.4, ROUND));

/* ---- the fuel drums: the full ones have sunk ---- */
const DRUM_NO = [5, 2, 8, 1, 7, 3, 9, 4];
const FULL = [1, 2, 5, 7];
const SNOWCAT_CODE = FULL.map(i => DRUM_NO[i]).join('');
const drumsGround = `<defs>${fade('dg-s', [0, '#d9788a'], [0.3, '#f6a888'], [0.42, '#ffd2b0'], [0.43, '#f0c6cc'], [0.7, '#bcaee0'], [1, '#7f86cc'])}</defs><rect width="680" height="255" fill="url(#dg-s)"/>` + peak(40, 110, 150, 52, '#ffc4a2', '#9a72ac', 4) + peak(420, 110, 210, 60, '#ffc4a2', '#9a72ac', 6) + inkline('M0 140q90 -12 180 0M300 132q80 -10 170 0M520 146q70 -10 150 0', '#fff0e4', 4, 'stroke-linecap="round" opacity=".7"');
const drumsArt = { w: 680, h: 255, body: (() => {
  let b = `<defs>${across('dr-r', [0, '#ffa27c'], [0.2, '#e4553a'], [1, '#701f44'])}${across('dr-b', [0, '#b4cdf2'], [0.2, '#5c86c4'], [1, '#22306c'])}${across('dr-t', [0, '#fff0e2'], [1, '#8a93d6'])}${across('dr-n', [0, '#fffaf2'], [0.5, '#e6d6ea'], [1, '#a3a0dc'])}</defs>`;
  DRUM_NO.forEach((n, i) => {
    const x = 20 + i * 82, c = x + 32, full = FULL.includes(i), top = full ? 112 : 70, tilt = i === 6 ? 7 : 0;
    b += face([[x + 40, 198], [x + 150, 206], [x + 150, 215], [x + 34, 210]], '#5a5cb0', 'opacity=".45"') + `<g${tilt ? ` transform="rotate(${tilt} ${c} 196)"` : ''}>` + face([...arc(c, top + 6, 32, 7, 180, 360), ...arc(c, full ? 208 : top + 120, 32, 7, 0, 180)], i % 3 === 1 ? 'url(#dr-r)' : 'url(#dr-b)')
      + inkline([34, 80].map((d) => `M${x} ${top + d}a32 7 0 0 0 64 0`).join(''), '#141b48', 5, 'opacity=".45"') + inkline([31, 77].map((d) => `M${x + 1} ${top + d}a31 7 0 0 0 40 6`).join(''), '#fff0e2', 2.4, 'opacity=".7"') + `<ellipse cx="${c}" cy="${top + 6}" rx="32" ry="7" fill="url(#dr-t)"/><ellipse cx="${c}" cy="${top + 7}" rx="26" ry="4.600" fill="#141b48" opacity=".35"/><ellipse cx="${c + 12}" cy="${top + 6}" rx="4" ry="1.800" fill="#141b48"/>`
      + W(c, top + 66, String(n), { size: 34, fill: '#fff6ea', weight: 700, face: 'display' }) + '</g>';
    // a full drum sits low in a ring of snow it has pushed up around itself
    if (full) b += `<path d="M${x - 19} 222Q${x - 12} 184 ${x + 3} 180Q${c} 198 ${x + 61} 180Q${x + 76} 184 ${x + 83} 222Q${c} 246 ${x - 19} 222Z" fill="url(#dr-n)"/><path d="M${x - 17} 214Q${x - 10} 185 ${x + 3} 181Q${c} 199 ${x + 60} 181" fill="none" stroke="#fffaf4" stroke-width="3.400" stroke-linecap="round"/>`;
    else b += `<path d="M${x - 4} 201Q${c} 211 ${x + 68} 201" fill="none" stroke="#5a5cb0" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
  });
  return b;
})() };

/* ---- the snowcat ---- */
function snowcatBody(st) {
  const on = st.solved, glass = on ? '#ffd98a' : 'url(#sc-g)';
  let b = `<defs>${fade('sc-r', [0, '#f2694a'], [0.5, '#c93a34'], [1, '#5f1c3e'])}${fade('sc-d', [0, '#c23c36'], [1, '#7a2340'])}${fade('sc-g', [0, '#22306c'], [0.6, '#7a5a9c'], [1, '#f0987e'])}${across('sc-n', [0, '#fff6ec'], [0.5, '#d9c9e6'], [1, '#8f92d4'])}${glow('sc-l', LAMP, 0.95)}</defs>`;
  b += face([[180, 206], [420, 216], [420, 228], [170, 226]], '#5a5cb0', 'opacity=".45"');
  if (on) b += `<circle cx="330" cy="140" r="86" fill="url(#sc-l)"/>`;
  // the tracks, and the wheels in them
  b += `<path d="M40 218Q14 216 16 190T44 164H298Q326 164 322 186T290 218Z" fill="#141b48"/><path d="M16 192Q16 164 44 164H298" fill="none" stroke="#ffc2a0" stroke-width="4"/>` + inkline(some(14, (i) => `M${44 + i * 19} 160v8M${44 + i * 18.4} 214v8`), '#2f3f88', 6) + [52, 104, 156, 208, 262, 298].map((x, i) => `<circle cx="${x}" cy="${i === 5 ? 184 : 192}" r="${i === 5 ? 12 : 17}" fill="#3a4a94"/><path d="M${x - (i === 5 ? 12 : 17)} ${i === 5 ? 184 : 192}a${i === 5 ? 12 : 17} ${i === 5 ? 12 : 17} 0 0 1 ${i === 5 ? 12 : 17} -${i === 5 ? 12 : 17}" fill="none" stroke="#ffc2a0" stroke-width="3"/><circle cx="${x}" cy="${i === 5 ? 184 : 192}" r="5" fill="#141b48"/>`).join('');
  // the pipe, the cab, the body
  b += slab(rect(232, 62, 12, 60), -3, -3, '#ffc2a0', '#26326a') + slab([[50, 116], [54, 48], [208, 48], [244, 116]], -8, -6, '#ffb08c', 'url(#sc-d)') + slab(rect(44, 40, 172, 10), -7, -6, '#ffe2cc', '#8f2a40');
  b += face([[64, 104], [67, 60], [122, 60], [122, 104]], glass) + face([[134, 104], [134, 60], [200, 60], [222, 104]], glass) + (on ? `<path d="M84 104V88a11 11 0 1 1 20 0V104Z" fill="#a8582e"/>` : face([[78, 104], [96, 60], [108, 60], [90, 104]], '#fff', 'opacity=".18"') + face([[156, 104], [174, 60], [184, 60], [170, 104]], '#fff', 'opacity=".18"'));
  b += slab([[28, 168], [30, 112], [252, 112], [312, 126], [320, 168]], -9, -6, '#ffb08c', 'url(#sc-r)') + face([[30, 140], [317, 140], [318, 148], [29, 148]], '#ffe6d4', 'opacity=".85"') + inkline('M128 114V166M196 114V166', '#5f1c3e', 3) + face(rect(178, 126, 12, 5), '#ffe2cc');
  b += `<circle cx="78" cy="144" r="21" fill="#1a2352"/>${GL('snowcat', 64, 130, 28, '#fff0e4')}` + soft(300, 130, 16, 14, 4, on ? '#fff6d0' : '#8a4a5e');
  // where it takes its fuel: a pad for the number of the drum
  b += slab(rect(210, 121, 34, 38), -3, -3, '#ffc2a0', '#141b48') + face(rect(214, 125, 26, 6), st.live ? '#9affd2' : '#38447c') + some(9, (i) => face(rect(215 + (i % 3) * 8.6, 134 + Math.floor(i / 3) * 7.4, 6.4, 5.2), st.live ? '#dfe6ff' : '#4a568e')) + `<circle cx="260" cy="146" r="9" fill="#141b48"/><circle cx="259" cy="145" r="6" fill="#ffc56a"/>`;
  b += [[196, 34], [170, 34]].map(([x, y]) => slab(rect(x, y - 12, 15, 14), -3, -2, '#ffe2cc', '#26326a') + face(rect(x + 11, y - 10, 5, 10), on ? '#fff6d0' : '#6a74b0')).join('');
  if (!on) b += cap(40, 160, 38, 13, 5) + cap(30, 124, 112, 8, 9);
  // the drift it has stood in for nine days
  b += on ? `<path d="M-6 222Q40 206 96 214T220 212T344 222Q250 236 160 234T-6 222Z" fill="url(#sc-n)"/>` : `<path d="M-14 226Q8 158 74 176T186 200T300 196T352 226Q250 240 160 238T-14 226Z" fill="url(#sc-n)"/><path d="M-10 218Q10 160 74 176T186 200" fill="none" stroke="#fffaf4" stroke-width="4" stroke-linecap="round"/>`;
  return b;
}

/* ---- the sun ring at the mast's foot ---- */
const SHADOW = 16.5;
const RING_TIME = '4:30';
const ringBody = (() => {
  const cx = 260, cy = 260, INKY = '#2a1f52', at = (h, r) => { const a = (90 + (h - SHADOW) * 15) * Math.PI / 180; return [cx + Math.sin(a) * r, cy - Math.cos(a) * r]; };
  let b = `<defs>${across('rg-w', [0, '#ffe9cf'], [0.5, '#f2c9ba'], [1, '#c4a3cc'])}<clipPath id="rg-c"><circle cx="${cx}" cy="${cy}" r="244"/></clipPath></defs><circle cx="${cx + 6}" cy="${cy + 10}" r="250" fill="#4a4aa0" opacity=".6"/><circle cx="${cx}" cy="${cy}" r="251" fill="#7a4a62"/><circle cx="${cx}" cy="${cy}" r="244" fill="url(#rg-w)"/>`
    + `<g clip-path="url(#rg-c)">${inkline(some(11, (i) => `M0 ${40 + i * 44}H520`) + some(10, (i) => `M${90 + (i * 137) % 360} ${40 + i * 44}v44`), '#a87480', 3, 'opacity=".6"')}</g>`;
  b += `<circle cx="${cx}" cy="${cy}" r="187" fill="none" stroke="#fff6ea" stroke-width="54" opacity=".62"/><circle cx="${cx}" cy="${cy}" r="214" fill="none" stroke="${INKY}" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="160" fill="none" stroke="${INKY}" stroke-width="2.600" opacity=".7"/>`;
  for (let h = 0; h < 24; h++) {
    const [x1, y1] = at(h, 200), [x2, y2] = at(h, 214), [tx, ty] = at(h, 182);
    b += `<path d="M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}" stroke="${INKY}" stroke-width="4"/>` + W(tx, ty + 8, String(h), { size: 23, fill: INKY, weight: 700, face: 'num' });
  }
  // the low sun is to the west; the mast's shadow runs the other way, long, across the ring
  const [sx, sy] = at(SHADOW, 243);
  b += `<path d="M${cx} ${cy - 8}L${n1(sx)} ${n1(sy - 3.4)}L${n1(sx)} ${n1(sy + 3.4)}L${cx} ${cy + 8}Z" fill="#3b3c9c" opacity=".88"/>`;
  return b + `<circle cx="${cx}" cy="${cy}" r="18" fill="#1a2352"/><path d="M${cx - 15} ${cy + 4}a15.500 15.500 0 0 1 13 -19" fill="none" stroke="#ffc2a0" stroke-width="5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="6" fill="#8d98d0"/>`;
})();
const sundialArt = { w: 600, h: 520, body: `<defs>${across('sd-s', [0, '#ffe3cc'], [0.4, '#e2c2d8'], [1, '#9c98da'])}${glow('sd-g', '#fff0c0', 0.95)}</defs><rect width="600" height="520" fill="url(#sd-s)"/><circle cx="-6" cy="260" r="250" fill="url(#sd-g)"/><circle cx="-2" cy="260" r="38" fill="#fff8de"/>`
  + inkline('M20 60q50 -10 100 0M470 40q50 -10 110 0M30 470q46 -10 96 0M486 476q40 -8 96 0', '#fff6ee', 5, 'stroke-linecap="round"') + face([[560, 256], [604, 257], [604, 263], [560, 264]], '#3b3c9c', 'opacity=".7"') + `<g transform="translate(60 0)">${ringBody}</g>` };
const mastBody = (() => {
  const wide = (y) => 5 + 10 * (y - 60) / 580, leg = (s, a, z, c, w) => inkline(`M${n1(180 + s * wide(a))} ${a}L${n1(180 + s * wide(z))} ${z}`, c, w);
  let b = inkline('M180 96L22 598M180 96L338 598M180 300L88 588M180 300L272 588', '#2b2f72', 2.6) + inkline('M178 96L20 598M178 300L86 588', '#ffc2a0', 1.2) + ART.inset(0, 582, 360, 118, 520, 520, ringBody);
  b += inkline(some(20, (i) => { const y = 640 - i * 29, z = y - 29; return `M${n1(180 - wide(y))} ${y}L${n1(180 + wide(z))} ${z}M${n1(180 + wide(y))} ${y}L${n1(180 - wide(z))} ${z}M${n1(180 - wide(y))} ${y}H${n1(180 + wide(y))}`; }), '#39458f', 2.6);
  b += leg(-1, 640, 60, '#1a2352', 6) + leg(1, 640, 60, '#1a2352', 6) + [[160, 236], [350, 426], [530, 596]].map(([a, z]) => leg(-1, a, z, '#d8452f', 6) + leg(1, a, z, '#a82f3a', 6)).join('') + inkline(`M${n1(177.4 - wide(640))} 640L${n1(177.4 - wide(60))} 60`, '#ffd0b0', 2.4);
  // what it listens with
  b += inkline('M180 62V24', '#1a2352', 5) + inkline('M178 62V24', '#ffd0b0', 1.6) + inkline('M132 92H228M140 78V106M156 74V110M206 74V110M220 78V106', '#1a2352', 4.4) + inkline('M132 90H228', '#ffd0b0', 1.6) + inkline('M150 142H210', '#1a2352', 5) + `<path d="M196 128a18 18 0 0 1 0 30z" fill="#8d98d0"/><path d="M196 128a18 18 0 0 1 6 15H196Z" fill="#fff0e4"/>`;
  b += slab(rect(172, 2, 16, 22), -3, -3, '#ff9a7a', '#7a2340') + slab(rect(166, 470, 32, 44), -5, -4, '#ffd0b0', '#3a4a94') + face(rect(172, 478, 20, 10), '#141b48') + dots([[176, 500], [184, 500]], 2.4, '#ffc56a');
  return b + slab(rect(160, 630, 40, 14), -6, -4, '#ffd0b0', '#1a2352');
})();

/* ---- the storm door ---- */
function doorBody(st) {
  let b = `<defs>${fade('do-p', [0, '#ffce7a'], [0.45, '#ee9a48'], [1, '#93464a'])}${fade('do-i', [0, '#fff3cf'], [0.6, '#ffc56a'], [1, '#d07a48'])}${glow('do-g', LAMP, 0.95)}</defs>`;
  // the lead from the snowcat, down the steps and across the snow
  if (st.live && !st.solved && !st.alone) b += ['#141b48', '#ff9a4a'].map((c, i) => inkline('M24 204C6 262 -22 330 -34 410S-64 524 -190 531S-620 536 -790 478', c, i ? 5 : 9, ROUND)).join('');
  b += `<circle class="warm" cx="66" cy="-14" r="70" fill="url(#do-g)" opacity="${st.live || st.solved ? 1 : 0}"/>` + slab(rect(0, 0, 132, 218), -8, -6, WARM, '#1a2352');
  if (st.solved) {
    b += face(rect(9, 9, 114, 209), 'url(#do-i)') + face([[9, 218], [40, 180], [92, 180], [123, 218]], '#a85a44') + face(rect(40, 40, 52, 140), '#ffe9b4') + inkline('M22 70V96M32 64V92', '#a85a44', 7, ROUND) + `<path d="M15 96h14l4 44h-22zM27 92h12l3 40h-18z" fill="#8a3a44"/>` + slab([[123, 9], [158, -8], [158, 234], [123, 218]], 4, 0, '#ffe2b0', '#b8663e') + `<ellipse cx="141" cy="104" rx="11" ry="30" fill="#1a2352"/><ellipse cx="141" cy="104" rx="8" ry="24" fill="#fff0cf"/><ellipse cx="60" cy="219" rx="96" ry="10" fill="${LAMP}" opacity=".55"/>`;
  } else {
    b += soft(9, 9, 114, 205, 14, 'url(#do-p)') + inkline('M12 200V24Q12 12 24 12H110', '#fff0c8', 4, ROUND) + inkline('M24 40H108M24 184H108', '#93464a', 6, ROUND) + inkline('M24 36H108M24 180H108', '#ffe2a8', 2.4, ROUND);
    b += `<circle cx="66" cy="96" r="41" fill="#1a2352"/><path d="M27 100a39 39 0 0 1 33 -43" fill="none" stroke="#ffe2bc" stroke-width="4" stroke-linecap="round"/>` + ART.clockFace(66, 96, 33, 12, 0, { face: st.live ? '#fff0cf' : '#7580b8', ink: '#1a1440', rim: st.live ? '#ffc56a' : '#4a568e' });
    b += inkline('M42 160H92', '#1a2352', 8, ROUND) + inkline('M42 157.500H88', '#ffe2bc', 2.4, ROUND) + `<circle cx="96" cy="160" r="9" fill="#1a2352"/>` + [52, 150].map((y) => slab(rect(118, y, 12, 22), -2, -2, '#ffe2bc', '#33457e')).join('');
  }
  return b + slab(rect(56, -22, 20, 15), -3, -3, '#ffd8bc', '#26326a') + face(rect(60, -9, 12, 7), st.live || st.solved ? '#fff3c4' : '#5a68a8');
}

const POS1 = {
  sundial: spot(340, 44, 360, 700),
  snowcat: spot(24, 606, 340, 236),
  drums:   spot(716, 690, 400, 150),
  tracks:  spot(1120, 726, 450, 150),
  door:    spot(1160, 330, 132, 218),
  signout: spot(1046, 366, 92, 150),
};

const ROOM1 = {
  id:'perimeter', name:'Room 1 — The Perimeter', floor:'#161d4c', scene:'perimeter',
  stageFx:'gust',
  relays:[{el:'rl-perimeter',mode:'pulse',period:3.2}],
  wrongVfx:'shake',
  intro:"Nine days of silence. The plane drops you at the flag line and doesn't cut its engines.",
  objective:"Get inside before the front hits — <b>glowing rings</b> mark what the ice hasn't buried yet. Whatever opens a lock is somewhere else out here.",
  entryBeat:"The plane banks away without waiting. In the snow by the steps, something has been round and round the station — in a circle, as if it were looking for a door.",
  entrySound:'snowsteps',
  completeText:"The storm door's timer runs down and the bolts draw back. Warm air — warm — breathes out of the station at you. Somebody kept the heating on.",
  chain:`Under the new snow by the steps, four trails of boot prints leave the station, each with its own tread: the zigzag soles go to the ice hole, the chevrons to the snowcat, the bars to the mast and the dots to the fuel drums, and the sign-out board's four tags are set ${SIGNOUT.join(', ')} → the board gives up the snowcat's key; of the eight fuel drums the full ones have sunk into the snow and the empty ones sit on top, and the snowcat's fuel selector takes the full ones' numbers, left to right: ${SNOWCAT_CODE} → the snowcat's jump leads wake the storm door's timer, and the mast's shadow lies halfway between 16 and 17 on the sun ring: ${RING_TIME}.`,
  objects:[
    { id:'tracks', icon:'👣', name:'Snow by the Steps', pos:POS1.tracks,
      desc:"New snow, a few days deep, over the ground at the foot of the steps. Something under it has kept its shape.",
      figure:ART.svg(tracksArt.w, tracksArt.h, tracksArt.body),
      tool:{ type:'brush', r:30, cover:tracksCover, label:'drag across the snow to sweep it away' },
      sprite:ART.sprite(POS1.tracks, 600, 200, tracksBody) },
    { id:'signout', icon:'🏷️', name:'Sign-out Board', pos:POS1.signout,
      desc:"A tag for everyone who goes out, and a picture to turn to say where. Each tag is stamped with the tread of a boot.",
      sprite:st=>ART.sprite(POS1.signout, 92, 150, signoutBody(st.solved)),
      puzzle:{ type:'combo', made:'wood', opens:'catch', from:['tracks'], wheels:SIGNOUT_MARKS.map(g=>({ faces:{ glyphs:['snowcat', 'antenna', 'drum', 'hole', 'flag', 'penguin'] }, mark:{ glyph:g } })), answer:SIGNOUT, tryLabel:'Sign them back',
        miss:"The board's catch stays down.",
        hints:[
          "Four tags, each stamped with a boot's tread, and a picture of where that boot went. The snow at the foot of the steps has been walked on.",
          "Sweep the new snow away by the steps: four trails of prints come out from under it, each with a different tread, each to a different place at the edge.",
          `Zigzag to the hole, chevrons to the snowcat, bars to the mast, dots to the drums: ${SIGNOUT.join(', ')}.`
        ],
        solvedText:"The four tags turn, and the catch under the board lets go. Behind it, on its own hook, the snowcat's key.",
        inside:{ name:"The snowcat's key", figure:keyFig } } },
    { id:'drums', icon:'🛢️', name:'Fuel Drums', pos:POS1.drums,
      desc:"Eight drums in a row, stencilled with numbers. Some stand on the snow; some have settled into it.",
      figure:ART.svg(drumsArt.w, drumsArt.h, drumsGround + drumsArt.body),
      sprite:ART.sprite(POS1.drums, drumsArt.w, drumsArt.h, drumsArt.body) },
    { id:'snowcat', icon:'🚜', name:'The Snowcat', pos:POS1.snowcat, needs:'signout',
      desc:"Its fuel selector has a pad for drum numbers: draw from the full ones and nothing else.",
      deadDesc:"Half-buried and locked, with its key nowhere near it. Someone signs it out, somewhere.",
      deadFigure:st=>ART.svg(340, 240, snowcatBody(st)),
      sprite:st=>ART.sprite(POS1.snowcat, 340, 236, snowcatBody(st)),
      stir:st=>st.solved ? ART.sprite(POS1.snowcat, 340, 236, `<path class="steam" d="M238 54q-14 -14 0 -28t0 -28M250 50q-10 -12 2 -24t0 -22" fill="none" stroke="#ffe6dc" stroke-width="8" stroke-linecap="round" opacity=".5"/>`) : '',
      puzzle:{ type:'keypad', made:'red', opens:'engine', feel:'panel', from:['drums'], answer:SNOWCAT_CODE,
        miss:"The pump coughs on air and stops. One of those was empty.",
        hints:[
          "A fuel selector wants drum numbers, and there are eight drums in a row by the station.",
          "The full drums are heavy: they have sunk into the snow. The empty ones sit on top of it. Key in the full ones' numbers, left to right.",
          `The full drums are ${SNOWCAT_CODE.split('').join(', ')}.`
        ],
        solvedText:"Fuel knocks through the lines and the snowcat's engine catches on the third turn. Its jump leads will reach the station steps." } },
    { id:'sundial', icon:'☀️', name:'The Mast', pos:POS1.sundial, ringAt:[50, 91],
      desc:"The radio mast, and round its foot a ring of hours painted on a disc of planking. The sun is so low its shadow crosses the whole ring.",
      figure:ART.svg(sundialArt.w, sundialArt.h, sundialArt.body),
      sprite:ART.sprite(POS1.sundial, 360, 700, mastBody) },
    { id:'door', icon:'🚪', name:'Storm Door', pos:POS1.door, needs:'snowcat',
      desc:"The storm door's timer is lit now, running off the snowcat. It opens at the hour it is set to, and only if that hour is now.",
      deadDesc:"The storm door is bolted on a timer, and the timer has been dead since the generator stopped.",
      deadFigure:st=>ART.svg(140, 226, `<g transform="translate(8 8)">${doorBody(Object.assign({}, st, { alone: true }))}</g>`),
      sprite:st=>ART.sprite(POS1.door, 132, 218, doorBody(st)),
      puzzle:{ type:'clock', opens:'bolts', from:['sundial'], start:{h:12,m:0}, answer:RING_TIME, tryLabel:'Set the timer',
        miss:"The timer clicks, and the bolts stay where they are. That is not now.",
        hints:[
          "The door wants the time of day, and every clock in the station stopped with the power. The sun didn't.",
          "The ring of hours round the mast is a sundial: the mast's shadow lies across it and points at the hour. It counts all twenty-four; the timer only twelve.",
          `The shadow lies halfway between 16 and 17: half past four, ${RING_TIME}.`
        ],
        solvedText:"The timer runs out its last minute, and the bolts draw back." } },
  ]
};

/* ============================================================
   ROOM 2 — CREW QUARTERS
   The crew's last game of snakes and ladders, abandoned before anyone
   moved: four counters on the start and each player's two dice on their
   own mat. The foot locker wants the colour each one would have landed
   on. Inside it is the station's thermal camera, and through it the
   generator room door's keypad shows which keys a warm finger pressed,
   fading in the order it pressed them, and the day tanks show how full
   they are.
   ============================================================ */

/* ---- the game on the table ---- */
const SQ_COL = {
  1: 'yellow', 2: 'blue', 3: 'green', 4: 'red', 5: 'white',
  6: 'yellow', 7: 'blue', 8: 'black', 9: 'green', 10: 'red',
  11: 'blue', 12: 'white', 13: 'red', 14: 'green', 15: 'black',
  16: 'green', 17: 'white', 18: 'blue', 19: 'red', 20: 'yellow',
  21: 'black', 22: 'green', 23: 'yellow', 24: 'red', 25: 'white',
};
const LADDERS = [[7, 17], [9, 19], [15, 25]];
const SNAKES = [[11, 1], [23, 13]];
// Each player's two dice. Neither die alone lands on a snake or a ladder, so it makes no difference which is
// counted first; and every counter is still on the start, so nobody has moved yet.
const PLAYERS = [['penguin', [2, 6]], ['bird', [5, 6]], ['fish', [3, 4]], ['crab', [4, 5]]];
const landsOn = (n) => { const j = LADDERS.find(x => x[0] === n) || SNAKES.find(x => x[0] === n); return j ? j[1] : n; };
const LOCKER_MARKS = ['fish', 'crab', 'penguin', 'bird'];
const ROLLED = Object.fromEntries(PLAYERS.map(([t, d]) => [t, d[0] + d[1]]));
const LOCKER = LOCKER_MARKS.map(t => SQ_COL[landsOn(ROLLED[t])]);

const BD = { x: 74, y: 16, s: 76 };
const sqCorner = (n) => { const r = Math.floor((n - 1) / 5), i = (n - 1) % 5, c = r % 2 ? 4 - i : i; return [BD.x + c * BD.s, BD.y + (4 - r) * BD.s]; };
const sqMid = (n, dx = 0, dy = 0) => { const [x, y] = sqCorner(n); return [x + BD.s / 2 + dx, y + BD.s / 2 + dy]; };
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
const die = (x, y, n, s, rot) => `<g transform="rotate(${rot} ${x + s / 2} ${y + s / 2})"><rect x="${x + 4}" y="${y + 5}" width="${s}" height="${s}" rx="${s * 0.2}" fill="#0c1a2c" opacity=".5"/><rect x="${x + 2.5}" y="${y - 2.5}" width="${s}" height="${s}" rx="${s * 0.2}" fill="#fffdf4"/><rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * 0.2}" fill="#f3dfd0"/>`
  + PIPS[n].map(([u, v]) => `<circle cx="${(x + s / 2 + u * s * 0.27).toFixed(1)}" cy="${(y + s / 2 + v * s * 0.27).toFixed(1)}" r="${(s * 0.095).toFixed(1)}" fill="#2c1030"/>`).join('') + `</g>`;
const counter = (name, cx, cy, r) => `<circle cx="${n1(cx + r * 0.14)}" cy="${n1(cy + r * 0.2)}" r="${r}" fill="#0c1a2c" opacity=".5"/><circle cx="${n1(cx + r * 0.08)}" cy="${n1(cy - r * 0.1)}" r="${r}" fill="#fff"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#dfe6fb"/>` + GL(name, cx - r * 0.7, cy - r * 0.7, r * 1.4, '#1a2352');
function ladderArt(a, b) {
  const [x1, y1] = a, [x2, y2] = b, len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, nx = -uy * 11, ny = ux * 11;
  let d = '';
  for (let t = 16; t < len - 8; t += 21) { const px = x1 + ux * t, py = y1 + uy * t; d += `M${(px + nx).toFixed(1)} ${(py + ny).toFixed(1)}L${(px - nx).toFixed(1)} ${(py - ny).toFixed(1)}`; }
  [1, -1].forEach(k => { d += `M${(x1 + k * nx).toFixed(1)} ${(y1 + k * ny).toFixed(1)}L${(x2 + k * nx).toFixed(1)} ${(y2 + k * ny).toFixed(1)}`; });
  return `<path d="${d}" stroke="#2c1030" stroke-width="9.500" stroke-linecap="round" fill="none"/><path d="${d}" stroke="#c98048" stroke-width="5.500" stroke-linecap="round" fill="none"/><path d="${d}" stroke="#ffd9a0" stroke-width="2.200" stroke-linecap="round" fill="none" transform="translate(1.200 -1.200)"/>`;
}
function snakeArt(a, b) {
  const [x1, y1] = a, [x2, y2] = b, len = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
  const pts = [];
  for (let k = 0; k <= 36; k++) {
    const t = k / 36, w = Math.sin(t * Math.PI * 2.2) * Math.min(14, len / 9) * Math.min(1, t * 6);
    pts.push([x1 + (x2 - x1) * t + nx * w, y1 + (y2 - y1) * t + ny * w]);
  }
  let out = '', body = '';
  for (let k = 0; k < 36; k++) {
    const t = k / 36, wd = 15 * (1 - 0.75 * t * t), [ax, ay] = pts[k], [bx, by] = pts[k + 1];
    const seg = `M${ax.toFixed(1)} ${ay.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}`;
    out += `<path d="${seg}" stroke="#24123a" stroke-width="${(wd + 4).toFixed(1)}" stroke-linecap="round"/>`;
    body += `<path d="${seg}" stroke="${k % 4 < 2 ? '#7a4fa0' : '#9a6ac4'}" stroke-width="${wd.toFixed(1)}" stroke-linecap="round"/>`;
  }
  const ang = Math.atan2(pts[1][1] - y1, pts[1][0] - x1) * 180 / Math.PI + 180;
  const head = `<g transform="translate(${x1.toFixed(1)} ${y1.toFixed(1)}) rotate(${ang.toFixed(1)})"><path d="M14 0l12 -4M14 0l12 4" stroke="#c0392b" stroke-width="2.5"/>`
    + `<ellipse rx="16" ry="12" fill="#7a4fa0" stroke="#24123a" stroke-width="3"/><circle cx="5" cy="-6" r="3.4" fill="#fff"/><circle cx="5" cy="6" r="3.4" fill="#fff"/>`
    + `<circle cx="6" cy="-6" r="1.6" fill="#000"/><circle cx="6" cy="6" r="1.6" fill="#000"/></g>`;
  return out + body + head;
}
const boardTop = `<rect width="640" height="420" fill="url(#bg-t)"/>` + inkline(Array.from({ length: 6 }, (_, i) => `M0 ${40 + i * 70}H640`).join('') + 'M180 40v70M430 180v70M90 250v70M560 320v70', '#3c1730', 3, 'opacity=".55"') + `<circle cx="600" cy="0" r="420" fill="url(#bg-l)"/>`;
const boardArt = { w: 640, h: 420, body: `<defs>${fade('bg-t', [0, '#a85c40'], [1, '#52283a'])}${glow('bg-l', LAMP, 0.42)}${fade('bg-m', [0, '#2f7f86'], [1, '#1a4660'])}</defs>` + boardTop + (() => {
  let b = `<rect x="${BD.x - 2}" y="${BD.y + 2}" width="${BD.s * 5 + 14}" height="${BD.s * 5 + 14}" rx="6" fill="#160a1e" opacity=".5"/>` + slab(rect(BD.x - 7, BD.y - 7, BD.s * 5 + 14, BD.s * 5 + 14), 4, -3, '#ffc48c', '#2c1030');
  for (let n = 1; n <= 25; n++) {
    const [x, y] = sqCorner(n), c = SQ_COL[n], dark = ['blue', 'red', 'green', 'black'].includes(c);
    b += `<path d="M${x + 1} ${y + 1}h${BD.s - 2}v${BD.s - 2}h-${BD.s - 2}Z" fill="${C[c]}"/><path d="M${x + BD.s - 1} ${y + 1}v${BD.s - 2}h-${BD.s - 2}Z" fill="#1c1a4a" opacity=".13"/>`
      + W(x + 6, y + 23, String(n), { size: 22, fill: dark ? '#fff6ea' : '#2c1030', weight: 700, face: 'num', anchor: 'start' });
  }
  // every ladder and snake keeps to the right of its squares, clear of the numbers in their top left corners
  LADDERS.forEach(([f, t]) => { b += ladderArt(sqMid(f, 12, 18), sqMid(t, 12, 4)); });
  SNAKES.forEach(([h, t]) => { b += snakeArt(sqMid(h, 14, 4), sqMid(t, 14, 18)); });
  // the start, off the board before square 1, with all four counters still on it
  b += slab(rect(4, 300, 62, 96), 3, -3, '#fff6e6', '#f0d3b4') + `<path d="M14 384H58M48 376l10 8l-10 8" stroke="#5a2440" stroke-width="4.500" fill="none" stroke-linecap="round"/>`;
  PLAYERS.forEach(([t], i) => { b += counter(t, 21 + (i % 2) * 28, 320 + Math.floor(i / 2) * 32, 13); });
  // each player's mat, with their two dice on it
  PLAYERS.forEach(([t, [d1, d2]], i) => {
    const y = 18 + i * 98;
    b += `<rect x="480" y="${y + 4}" width="156" height="88" rx="12" fill="#160a1e" opacity=".45"/><rect x="478.500" y="${y - 2.5}" width="156" height="88" rx="12" fill="#a8ecdc"/><rect x="476" y="${y}" width="156" height="88" rx="12" fill="url(#bg-m)"/>` + counter(t, 506, y + 44, 21)
      + die(538, y + 24, d1, 38, -8 + i * 5) + die(584, y + 26, d2, 38, 6 - i * 4);
  });
  return b;
})() };
// lying flat on the table, from across the room
const boardSprite = `<defs>${fade('bs-t', [0, '#c9774f'], [1, '#e09a68'])}${across('bs-g', [0, '#5a2c3c'], [1, '#7a3f44'])}${fade('bs-s', [0, '#0c0818', 0.8], [1, '#0c0818', 0])}</defs>` + face([[2, 150], [358, 150], [338, 214], [22, 214]], 'url(#bs-s)') + [22, 316].map((x) => slab([[x, 148], [x + 24, 148], [x + 20, 212], [x + 5, 212]], 4, 0, '#ffc48c', '#4a2438')).join('')
  + face([[4, 134], [356, 134], [356, 156], [4, 156]], 'url(#bs-g)') + face([[356, 134], [362, 130], [362, 152], [356, 156]], '#ffd9a8') + face([[26, 16], [334, 16], [356, 134], [4, 134]], 'url(#bs-t)') + inkline('M4 135.500H356', '#ffe2b8', 3.6) + inkline('M26 16H334', '#7a3f44', 2.6)
  + `<g transform="matrix(0.5 0 0 0.25 20 24)">${boardArt.body.replace(boardTop, '')}</g>`;

/* ---- the foot locker at the end of the bunks ---- */
function footlockerBody(st) {
  const open = st.solved;
  let b = `<defs>${fade('fl-b', [0, '#4aa39a'], [1, '#1c4660'])}${fade('fl-l', [0, '#8fe0c8'], [1, '#3f8f8c'])}${across('fl-s', [0, '#ffe3a8'], [0.5, '#d99a4a'], [1, '#8a5038'])}</defs><ellipse cx="112" cy="108" rx="124" ry="11" fill="#160a1e" opacity=".55"/>`;
  if (open) b += slab([[14, 40], [26, -34], [194, -34], [206, 40]], 0, -5, '#c8fff0', '#2f7a80') + face([[24, 38], [34, -24], [186, -24], [196, 38]], '#16324c') + face(rect(14, 34, 192, 20), '#0c1430') + `<path d="M36 54Q40 36 66 38T104 42T146 36T184 54Z" fill="#e0523a"/><path d="M36 54Q40 36 66 38" fill="none" stroke="#ffb48a" stroke-width="4"/>`;
  b += slab(rect(14, open ? 48 : 42, 192, open ? 58 : 64), -5, -4, '#b8f4e4', 'url(#fl-b)');
  if (!open) b += slab([[10, 18], [210, 18], [212, 44], [8, 44]], -4, -6, '#e0fff4', 'url(#fl-l)') + inkline('M9 45H211', '#123048', 4);
  b += [40, 164].map((x) => `<path d="M${x} ${open ? 48 : 12}h16V106h-16Z" fill="url(#fl-s)"/>`).join('') + [[14, 96], [196, 96]].map(([x, y]) => `<path d="M${x} ${y}h10v10h-10Z" fill="url(#fl-s)"/>`).join('') + dots([[48, open ? 60 : 56], [172, open ? 60 : 56], [48, 98], [172, 98]], 2.2, '#5a2c30');
  if (!open) b += slab(rect(68, 30, 84, 46), -3, -3, '#ffe9b8', '#8a5038') + LOCKER_MARKS.map((g, i) => GL(g, 72 + i * 19.6, 33, 16, '#ffe9b8') + `<rect x="${n1(73.5 + i * 19.6)}" y="52" width="14" height="19" rx="2" fill="#16102e"/><rect x="${n1(75.500 + i * 19.6)}" y="57" width="10" height="9" fill="#c9b8c8"/>`).join('');
  return b;
}
const cameraFig = ART.svg(480, 300, `<defs><linearGradient id="therm" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2a1450"/><stop offset=".3" stop-color="#a0287a"/>`
  + `<stop offset=".55" stop-color="#e0442a"/><stop offset=".75" stop-color="#f7931e"/><stop offset=".9" stop-color="#ffd23f"/><stop offset="1" stop-color="#fffbe6"/></linearGradient>${fade('cf-b', [0, '#4a5fa8'], [1, '#1c2256'])}${across('cf-l', [0, '#33407e'], [1, '#141640'])}${glow('cf-g', '#ff9a4a', 0.5)}</defs><ellipse cx="230" cy="160" rx="280" ry="160" fill="url(#cf-g)"/>`
  + slab([[300, 206], [366, 206], [414, 288], [342, 288]], -6, 0, '#ffc48c', '#1c2256') + `<rect x="24" y="24" width="376" height="206" rx="26" fill="#ffc48c"/><rect x="30" y="30" width="376" height="206" rx="26" fill="url(#cf-b)"/><circle cx="398" cy="128" r="56" fill="#ffc48c"/><circle cx="402" cy="131" r="55" fill="url(#cf-l)"/><circle cx="402" cy="131" r="38" fill="#0c0a24"/><circle cx="402" cy="131" r="29" fill="#4a2a7a"/><path d="M382 124a22 22 0 0 1 18 -15" fill="none" stroke="#ffd9ff" stroke-width="6" stroke-linecap="round" opacity=".8"/>`
  + `<rect x="48" y="46" width="258" height="168" rx="8" fill="#0c0a24"/><rect x="52" y="50" width="250" height="160" rx="6" fill="#170b33"/>`
  // on its screen: a mug of something hot, in the colours a thermal camera uses
  + `<path d="M126 102h86v74q0 18 -18 18h-50q-18 0 -18 -18Z" fill="#f7931e"/><path d="M212 118q30 0 30 26t-30 24" stroke="#e0442a" stroke-width="10" fill="none"/>`
  + `<ellipse cx="169" cy="104" rx="42" ry="8" fill="#fffbe6"/><path d="M136 150h66v24q0 12 -12 12h-42q-12 0 -12 -12Z" fill="#ffd23f"/>`
  + `<path d="M150 90q-10 -14 2 -26M172 88q-10 -16 2 -30M194 90q-10 -14 2 -26" stroke="#a0287a" stroke-width="5" fill="none" stroke-linecap="round"/>`
  + `<rect x="314" y="62" width="18" height="140" rx="4" fill="url(#therm)"/>`
  + GL('flame', 311, 34, 24, '#ffd23f') + GL('snowflake', 311, 204, 24, '#cfeaff'));

/* ---- the day tanks along the end wall ---- */
const TANK_ORDER = ['yellow', 'red', 'blue', 'green'];              // left to right along the wall
const TANK_LEVEL = { yellow: 2, red: 5, blue: 1, green: 4 };
const PANEL_ORDER = ['red', 'yellow', 'green', 'blue'];             // left to right on the generator's panel
const PANEL = PANEL_ORDER.map(c => TANK_LEVEL[c]);
const TK = { x: (i) => 36 + i * 142, w: 116, top: 56, bot: 360, band: 56 };
const seamY = (j) => TK.bot - j * TK.band;                            // the weld at the top of band j
const tankShell = (x, fill, more = '') => `<rect x="${x}" y="${TK.top}" width="${TK.w}" height="${TK.bot - TK.top}" rx="30" fill="${fill}"${more}/>`;
const tanksBody = (() => {
  let b = `<defs>${across('ts-s', [0, '#e4e2ff'], [0.13, '#a9b2ee'], [0.5, '#6470bc'], [1, '#262a68'])}${fade('ts-c', [0, '#ffb98a'], [1, '#8a4050'])}${fade('ts-d', [0, '#fff', 0.5], [0.12, '#fff', 0], [0.86, '#0c0a2c', 0], [1, '#0c0a2c', 0.5])}</defs><ellipse cx="310" cy="384" rx="318" ry="13" fill="#0c0a24" opacity=".5"/><path d="M${TK.x(0) + TK.w / 2 - 5} 22H600V34H${TK.x(0) + TK.w / 2 - 5}Z" fill="url(#ts-c)"/>`;
  TANK_ORDER.forEach((c, i) => {
    const x = TK.x(i), m = x + TK.w / 2;
    b += slab(rect(x + 14, TK.bot - 14, 14, 36), -4, 0, '#c9c6f4', '#1c1a4a') + slab(rect(x + TK.w - 28, TK.bot - 14, 14, 36), -4, 0, '#c9c6f4', '#1c1a4a') + face(rect(m - 6, 24, 12, 40), '#c97a5a') + face(rect(m - 6, 24, 4, 40), '#ffd0a8') + inkline(`M${m - 17} 43H${m + 17}`, '#e0523a', 8, 'stroke-linecap="round"') + inkline(`M${m - 16} 41H${m + 10}`, '#ffb098', 2.6, 'stroke-linecap="round"')
      + tankShell(x, 'url(#ts-s)') + tankShell(x, 'url(#ts-d)');
    b += inkline(some(5, (j) => `M${x + 1} ${seamY(j + 1)}H${x + TK.w - 1}`), '#1c1a4a', 4, 'opacity=".75"') + inkline(some(5, (j) => `M${x + 2} ${seamY(j + 1) + 3.4}H${x + TK.w * 0.7}`), '#f0eeff', 2, 'opacity=".55"');
    b += `<rect x="${x}" y="${seamY(5) + 9}" width="${TK.w}" height="21" fill="${C[c]}"/><path d="M${x} ${seamY(5) + 9}h11v21h-11Z" fill="#fff" opacity=".5"/><path d="M${x + TK.w * 0.62} ${seamY(5) + 9}H${x + TK.w}v21H${x + TK.w * 0.62}Z" fill="#0c0a2c" opacity=".22"/>`;
  });
  return b;
})();
const tanksBack = `<defs>${fade('tb-w', [0, '#4a4c94'], [1, '#2c2a66'])}</defs><rect width="600" height="400" fill="url(#tb-w)"/>` + plates(0, 0, 600, 372, { cols: 3, rows: 2, seam: '#1c1a4a', rivet: 2.2, gap: 20, seed: 6, pale: '#c6c8ff' }) + `<rect y="372" width="600" height="28" fill="#4a2838"/><rect y="370" width="600" height="4" fill="#160a1e"/>`;
// through the camera: the fuel holds the tank heaters' warmth, and the empty steel above it is as cold as the room
const tanksThermal = (() => {
  let b = `<rect width="600" height="400" fill="#170b33"/><path d="M${TK.x(0) + TK.w / 2} ${TK.top}V28H600" stroke="#2a1450" stroke-width="10" fill="none"/>`;
  TANK_ORDER.forEach((c, i) => {
    const x = TK.x(i), top = seamY(TANK_LEVEL[c]);
    b += `<path d="M${x + TK.w / 2} ${TK.top}V28" stroke="#2a1450" stroke-width="10"/>` + tankShell(x, '#24104a', ' stroke="#4a2a7a" stroke-width="4"')
      + `<path d="M${x + 2} ${top}H${x + TK.w - 2}V${TK.bot - 26}Q${x + TK.w - 2} ${TK.bot - 2} ${x + TK.w - 28} ${TK.bot - 2}H${x + 28}Q${x + 2} ${TK.bot - 2} ${x + 2} ${TK.bot - 26}Z" fill="#f7931e"/>`
      + `<rect x="${x + 2}" y="${top}" width="${TK.w - 4}" height="14" fill="#ffd23f"/><rect x="${x + 2}" y="${top}" width="${TK.w - 4}" height="4" fill="#fffbe6"/>`
      + `<rect x="${x + 10}" y="${TK.bot - 30}" width="${TK.w - 20}" height="18" rx="8" fill="#e0442a" opacity=".6"/>`;
    for (let j = 1; j <= 5; j++) b += `<path d="M${x + 3} ${seamY(j)}H${x + TK.w - 3}" stroke="${seamY(j) >= top ? '#c45a1a' : '#4a2a7a'}" stroke-width="3"/>`;
  });
  return b;
})();

/* ---- the generator room door, and its keypad ---- */
const DOOR_CODE = ['3', '8', '1', '6', '9'];                         // the order a warm finger pressed them in
const HEAT = ['#b0287a', '#e0442a', '#f7931e', '#ffd23f', '#fffbe6']; // from the oldest print to the newest
const keyAt = (d) => { const i = d === '0' ? 10 : +d - 1; return [52 + (i % 3) * 92, 66 + Math.floor(i / 3) * 94]; };
const keypadBody = (() => {
  let b = `<defs>${fade('kp-w', [0, '#3f8a90'], [1, '#1c3f66'])}${fade('kp-p', [0, '#4a4c94'], [1, '#22204e'])}${fade('kp-k', [0, '#f4ecff'], [1, '#b0b2e4'])}</defs><rect width="360" height="470" fill="url(#kp-w)"/><rect x="24" y="20" width="328" height="450" rx="24" fill="#0c0a24" opacity=".4"/><rect x="11" y="5" width="328" height="450" rx="24" fill="#ffc48c"/><rect x="16" y="10" width="328" height="450" rx="22" fill="url(#kp-p)"/>` + dots([[36, 30], [324, 30], [36, 440], [324, 440]], 5, '#14123a')
    + `<circle cx="180" cy="38" r="10" fill="#14123a"/><circle cx="180" cy="38" r="7" fill="#c23c36"/><circle cx="177.500" cy="35.500" r="2.400" fill="#ffc9b0"/>`;
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].forEach(d => {
    const [x, y] = keyAt(d);
    b += `<g data-key="${d}" data-x="${x + 40}" data-y="${y + 39}"><rect x="${x - 3}" y="${y - 3}" width="86" height="86" rx="14" fill="#14123a"/><rect x="${x}" y="${y}" width="80" height="78" rx="12" fill="#fff"/><rect x="${x + 3}" y="${y + 4}" width="77" height="74" rx="11" fill="url(#kp-k)"/>`
      + W(x + 40, y + 53, d, { size: 40, fill: '#1c1a4a', weight: 700, face: 'num' }) + `</g>`;
  });
  [[52, 348], [236, 348]].forEach(([x, y]) => { b += `<rect x="${x - 3}" y="${y - 3}" width="86" height="86" rx="14" fill="#14123a"/><rect x="${x}" y="${y}" width="80" height="78" rx="12" fill="#6a6cb8"/><rect x="${x + 3}" y="${y + 4}" width="77" height="74" rx="11" fill="#3a3a78"/>`; });
  return b;
})();
const keypadThermal = (() => {
  let b = `<rect width="360" height="470" fill="#170b33"/><rect x="16" y="10" width="328" height="450" rx="22" fill="#21103e" stroke="#3a1d6a" stroke-width="5"/>`;
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].forEach(d => {
    const [x, y] = keyAt(d);
    b += `<rect x="${x}" y="${y}" width="80" height="78" rx="12" fill="#2e1858" stroke="#3a1d6a" stroke-width="4"/>` + W(x + 40, y + 52, d, { size: 38, fill: '#4a2c80', weight: 700, face: 'num' });
  });
  [[52, 348], [236, 348]].forEach(([x, y]) => { b += `<rect x="${x}" y="${y}" width="80" height="78" rx="12" fill="#2a1450" stroke="#3a1d6a" stroke-width="4"/>`; });
  DOOR_CODE.forEach((d, i) => {
    const [x, y] = keyAt(d), cx = x + 40, cy = y + 44, rx = 13 + i * 2.2, ry = 18 + i * 2.4;
    b += `<ellipse cx="${cx}" cy="${cy}" rx="${(rx + 13).toFixed(1)}" ry="${(ry + 13).toFixed(1)}" fill="${HEAT[i]}" opacity=".18"/>`
      + `<ellipse cx="${cx}" cy="${cy}" rx="${(rx + 6).toFixed(1)}" ry="${(ry + 6).toFixed(1)}" fill="${HEAT[i]}" opacity=".45"/>`
      + `<ellipse cx="${cx}" cy="${cy}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" fill="${HEAT[i]}"/>`;
  });
  return b;
})();
function gendoorBody(st) {
  const on = st.open && st.open.genpanel, LIT = '#ffc48c', INK = '#14123a';
  let b = `<defs>${fade('gd-p', [0, '#5cc0b4'], [0.4, '#2f7f8e'], [1, '#1a3a68'])}${fade('gd-i', [0, '#ffe9b0'], [0.5, '#f0a050'], [1, '#8a4048'])}${across('gd-e', [0, '#4a4c94'], [1, '#1c1a4a'])}${glow('gd-g', LAMP, 0.95)}</defs>`;
  if (st.solved) {
    b += slab(rect(0, 0, 160, 398), -6, 0, LIT, INK) + face(rect(12, 12, 136, 386), on ? 'url(#gd-i)' : '#0e0c2a');
    // the generator, as far as the light reaches it
    b += face([[12, 398], [40, 352], [148, 352], [148, 398]], on ? '#7a3f44' : '#1a1640') + slab(rect(26, 262, 122, 100), -4, -6, on ? '#fff0c8' : '#4a4c94', on ? '#4a3468' : '#1c1a4a') + inkline('M42 282H140M42 300H140M42 318H140M42 336H140', on ? '#22183e' : '#0e0c2a', 5) + slab(rect(118, 214, 16, 48), -3, -3, on ? '#fff0c8' : '#4a4c94', on ? '#4a3468' : '#1c1a4a') + inkline('M126 214V60Q126 40 106 40H12', on ? '#4a3468' : '#1c1a4a', 12);
    b += slab([[12, 12], [-24, -8], [-24, 414], [12, 398]], 0, 0, LIT, 'url(#gd-p)') + inkline('M-24 -8V414', LIT, 4) + face([[-14, 58], [2, 66], [2, 116], [-14, 114]], '#1a3a68') + face([[-24, 372], [12, 360], [12, 398], [-24, 414]], '#ffb23e') + inkline('M-20 408L-6 370M-8 404L6 364', INK, 8);
    if (on) b += `<circle class="warm" cx="80" cy="200" r="210" fill="url(#gd-g)" opacity=".55"/><path d="M12 398H148L70 470H-150Z" fill="${LAMP}" opacity=".22"/>`;
  } else {
    b += slab(rect(0, 0, 160, 398), -6, 0, LIT, INK) + face(rect(11, 11, 138, 387), 'url(#gd-p)') + inkline('M13 398V13H148', '#c8fff0', 4) + inkline('M20 128H140M20 296H140', '#163c5c', 6) + inkline('M20 124H140M20 292H140', '#a8ecdc', 2.4);
    b += face(rect(11, 350, 138, 48), '#ffb23e') + `<path d="${[0, 1, 2, 3, 4].map((i) => `M${11 + i * 30} 398L${33 + i * 30} 350h15L${26 + i * 30} 398Z`).join('')}" fill="${INK}"/>` + inkline('M11 350H149', '#ffe9b8', 3);
    b += slab([[80, 40], [112, 98], [48, 98]], -3, -3, '#fff0c0', '#ffb23e') + GL('bolt', 66, 60, 28, INK);
    b += slab(rect(104, 172, 40, 52), -3, -3, LIT, '#33357a') + Array.from({ length: 12 }, (_, i) => face(rect(108 + (i % 3) * 11.4, 182 + Math.floor(i / 3) * 10, 9, 7.6), i === 9 || i === 11 ? '#6a6cb8' : '#f0eaff')).join('') + `<circle cx="124" cy="177" r="2.400" fill="#ff5a4a"/>` + inkline('M108 252H138', INK, 11, 'stroke-linecap="round"') + inkline('M108 249.500H134', '#ffe9b8', 3, 'stroke-linecap="round"');
  }
  return b;
}

/* ---- the generator panel, through the door ---- */
function genpanelBody(st) {
  let b = `<defs>${fade('gp-b', [0, '#6a6cc0'], [1, '#2c2a66'])}</defs>` + slab(rect(2, 2, 92, 136), -5, -4, '#ffd9b8', 'url(#gp-b)') + dots([[9, 9], [87, 9], [9, 131], [87, 131]], 2, '#14123a');
  PANEL_ORDER.forEach((c, i) => {
    const x = 11 + i * 19.6, lvl = st.solved ? PANEL[i] : 0;
    b += face(rect(x - 2, 18, 17, 104), C[c]) + face(rect(x, 22, 13, 96), '#0c0a24') + (lvl ? face(rect(x + 2, 118 - lvl * 18.6, 9, lvl * 18.6 - 2), C[c]) + face(rect(x + 2, 118 - lvl * 18.6, 9, 3), '#fff') : '') + inkline([1, 2, 3, 4].map((j) => `M${n1(x)} ${n1(118 - j * 18.6)}h5`).join(''), '#aab0ea', 1.6);
  });
  return b;
}

const POS2 = {
  boardgame:  spot(60, 610, 360, 200),
  footlocker: spot(800, 662, 232, 116),
  tanks:      spot(1080, 418, 336, 224),
  gendoor:    spot(1420, 236, 160, 400),
  genpanel:   spot(1452, 326, 96, 140),
};
const ROLL_SAY = PLAYERS.map(([t, [a, b2]]) => { const n = a + b2, to = landsOn(n); return `${t} ${a}+${b2} = ${n}` + (to === n ? '' : `, ${to > n ? 'up the ladder' : 'down the snake'} to ${to}`); });

const ROOM2 = {
  id:'quarters', name:'Room 2 — Crew Quarters', floor:'#1d0f26', scene:'quarters',
  relays:[{el:'rl-quarters',mode:'pulse',period:3.8}],
  wrongVfx:'shadow',
  intro:"The bunks are made. The parkas are on their hooks. Nobody is here, and the heater is still running.",
  objective:"The station is on its last battery: <b>start the generator</b>. Whatever opens a lock is somewhere else in this room.",
  entryBeat:"Five parkas on the hooks, and outside it is forty below. Wherever the crew went, they went without their coats.",
  entrySound:'shutter',
  completeText:"The generator catches on the second crank, and the station's lights march away from you building by building, out toward the core lab. The last building lights with something already standing at its window. By the time anyone can point, it isn't.",
  chain:`On the table, a game of snakes and ladders nobody got to move in: all four counters on the start and two dice on each player's mat — ${ROLL_SAY.join('; ')}. The foot locker's wheels are marked ${LOCKER_MARKS.join(', ')} and take the colours they land on: ${LOCKER.join(', ')} → inside, the station's thermal camera. Through it five keys on the generator room door still hold a finger's warmth, fading in the order they were pressed: ${DOOR_CODE.join(', ')} → the door opens on the generator's panel, which wants each day tank's level, and through the camera the fuel glows up to it: ${PANEL_ORDER.map((c, i) => `${c} ${PANEL[i]}`).join(', ')}.`,
  objects:[
    { id:'boardgame', icon:'🎲', name:'The Game on the Table', pos:POS2.boardgame,
      desc:"Snakes and ladders, abandoned on the first turn: every counter still on the start, and each player's two dice rolled on their mat.",
      figure:ART.svg(boardArt.w, boardArt.h, boardArt.body),
      sprite:ART.sprite(POS2.boardgame, 360, 200, boardSprite) },
    { id:'footlocker', icon:'🧳', name:'Foot Locker', pos:POS2.footlocker,
      desc:"A steel-banded foot locker at the end of the bunks. Four wheels of colours, and an animal stamped over each.",
      sprite:st=>ART.sprite(POS2.footlocker, 220, 110, footlockerBody(st)),
      puzzle:{ type:'combo', made:'wood', opens:'hasp', from:['boardgame'], wheels:LOCKER_MARKS.map(g=>({ faces:{ colors:['red', 'yellow', 'blue', 'green', 'white', 'black'] }, mark:{ glyph:g } })), answer:LOCKER, tryLabel:'Open it',
        miss:"The hasp doesn't move.",
        hints:[
          "Four wheels, an animal over each, and a colour to find for each one. The same four animals are playing the game on the table.",
          "Nobody has moved yet: every counter is on the start, and each player's two dice lie on their mat. Add them, count that many squares, and remember what a ladder's foot and a snake's head do.",
          `${ROLL_SAY.map(s => s[0].toUpperCase() + s.slice(1)).join('. ')}. ${LOCKER_MARKS.map((t, i) => `${t[0].toUpperCase() + t.slice(1)} ${LOCKER[i]}`).join(', ')}.`
        ],
        solvedText:"The hasp lets go. Inside, wrapped in somebody's jumper, the station's thermal camera, still charged. Anything warm shows up bright on it.",
        inside:{ name:"The thermal camera", figure:cameraFig } } },
    { id:'tanks', icon:'🛢️', name:'Day Tanks', pos:POS2.tanks,
      desc:"The generator's four day tanks, plumbed through the wall. Plate steel, each painted with a band of colour, and no gauge on any of them.",
      figure:ART.svg(600, 400, tanksBack + tanksBody),
      lens:{ needs:'footlocker', hidden:tanksThermal, r:84, dark:0, tint:'#ffb46a' },
      sprite:ART.sprite(POS2.tanks, 600, 400, tanksBody) },
    { id:'gendoor', icon:'🚪', name:'Generator Room Door', pos:POS2.gendoor,
      desc:"The generator room is through here. Its keypad wants five keys, and nothing anywhere says which.",
      sprite:st=>ART.sprite(POS2.gendoor, 160, 400, gendoorBody(st)), watches:['genpanel'],
      puzzle:{ type:'press', opens:'bolts', feel:'panel', from:['footlocker'], slots:5, answer:DOOR_CODE, echo:Object.fromEntries('0123456789'.split('').map(d => [d, d])),
        figure:ART.svg(360, 470, keypadBody),
        lens:{ needs:'footlocker', hidden:keypadThermal, r:96, dark:0, tint:'#ffb46a' },
        miss:"The light on the keypad blinks red.",
        hints:[
          "Five keys and nothing written down. But a key a finger has just pressed is warmer than the rest.",
          "Hold the thermal camera from the foot locker over the keypad: five keys still glow where a finger pressed them. A print fades as it cools, so the faintest was pressed first.",
          `Faintest to brightest: ${DOOR_CODE.join(', ')}.`
        ],
        solvedText:"The bolt slides back. Five prints, and the last of them is minutes old. Nobody has been here for nine days.",
        solveBeat:"Behind you, the heater ticks as it cools. Something in this room was standing close to it a moment ago.",
        beatSound:'stovetick' } },
    { id:'genpanel', icon:'⚡', name:'Generator Panel', pos:POS2.genpanel, hiddenUntil:'gendoor',
      desc:"The generator will only start with each day tank's level set on its panel: four gauges, banded in the tanks' colours.",
      sprite:st=>ART.sprite(POS2.genpanel, 96, 140, genpanelBody(st)),
      puzzle:{ type:'levels', opens:'engine', feel:'pour', from:['tanks'], skin:'tanks', max:5, cols:PANEL_ORDER.map(c=>({ mark:{ color:c } })), answer:PANEL, tryLabel:'Crank it',
        miss:"The generator turns over, coughs, and dies. One of those was wrong.",
        hints:[
          "Four gauges, each banded with a colour. The day tanks along the wall are banded in the same four colours, and none of them has a gauge.",
          "Look at the tanks through the thermal camera: the fuel holds the warmth and the empty steel above it doesn't, so each one glows up to its level. Count the welded seams.",
          `${PANEL_ORDER.map((c, i) => `${c[0].toUpperCase() + c.slice(1)} ${PANEL[i]}`).join(', ')}.`
        ],
        solvedText:"Four tanks, four levels. The generator coughs, catches, and settles into a roar you can feel through the floor." } },
  ]
};

/* ============================================================
   ROOM 3 — THE ICE CORE LAB
   The log of the long core hangs on the wall: a hundred and twenty
   metres of ice, band by band. E-9's case is broken open on the floor
   with a piece of that core still in it. Find where the piece came from
   and the cold safe gives up E-9's slide; under the microscope each of
   its three wells comes sharp at its own depth; and the airlock out to
   the tunnel will not cycle until you declare what you are carrying.
   ============================================================ */

/* ---- the long core, as logged: one band a metre, from 120 m down ---- */
const LOG_TOP = 120;
const CORE_LOG = '002202203203021011130221020001101101022210210020110120001010010200020122031212112010100010100100201020310212011211200110'.split('').map(Number);
const FRAGMENT = [2, 0, 1, 2, 2, 0, 3, 1];             // E-9's piece, read from its top (the end its arrow points to)
const FRAG_AT = (() => {                                 // where it sits the right way up; upside down and nearly, it sits elsewhere too
  for (let i = 0; i + FRAGMENT.length <= CORE_LOG.length; i++) if (FRAGMENT.every((v, k) => CORE_LOG[i + k] === v)) return i;
  return -1;
})();
const SAFE_CODE = String(LOG_TOP + FRAG_AT);
const BAND = ['#f4fbff', '#a9bfe6', '#4f68ac', '#120f2c'];   // clear ice, cloudy, dust, ash
const MARKER = '#d8342c', GLINT = '#bff4ff', IRONS = '#121b4a';
const upArrow = (x, y, len, ang = -90, halo = '') => `<g transform="translate(${x} ${y}) rotate(${ang})">${[...(halo ? [[halo, 9]] : []), [MARKER, 4.4]].map(([c, w]) => `<path d="M0 0H${len}M${len - 12} -8L${len} 0L${len - 12} 8" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</g>`;
const logArt = { w: 640, h: 420, body: (() => {
  const INKY = '#2a1f52';
  let b = `<defs>${across('lg-p', [0, '#fff7e8'], [0.7, '#f3e2d2'], [1, '#d9c6cc'])}</defs><rect width="640" height="420" fill="url(#lg-p)"/><path d="M14 14H626V406H14Z" fill="none" stroke="${INKY}" stroke-width="2" opacity=".35"/>`;
  for (let j = 0; j < 4; j++) {
    const x = 84 + j * 148, y0 = 36, h = 12;
    b += `<rect x="${x + 2}" y="${y0 + 1}" width="50" height="${30 * h + 4}" fill="${INKY}" opacity=".3"/><rect x="${x - 2.5}" y="${y0 - 2.5}" width="51" height="${30 * h + 5}" fill="${INKY}"/>`;
    for (let r = 0; r < 30; r++) {
      const i = j * 30 + r, y = y0 + r * h, d = LOG_TOP + i;
      b += `<rect x="${x}" y="${y}" width="46" height="${h}" fill="${BAND[CORE_LOG[i]]}"/>`;
      const tick = d % 10 === 0 ? 14 : d % 5 === 0 ? 9 : 5;
      b += `<path d="M${x - 4} ${y}H${x - 4 - tick}" stroke="${INKY}" stroke-width="${d % 10 === 0 ? 2.6 : 1.4}"/>`;
      if (d % 10 === 0) b += W(x - 22, y + 5, String(d), { size: 15, fill: INKY, weight: 700, face: 'num', anchor: 'end' });
    }
    b += `<path d="M${x - 4} ${y0 + 30 * h}H${x - 18}" stroke="${INKY}" stroke-width="2.6"/>` + W(x - 22, y0 + 30 * h + 5, String(LOG_TOP + j * 30 + 30), { size: 15, fill: INKY, weight: 700, face: 'num', anchor: 'end' });
    // the same red marker the drillers put on every piece of core: this way is up
    b += upArrow(x + 23, 30, 22);
  }
  return b;
})() };
// pinned to a steel board
const logSprite = face(rect(16, 18, 640, 424), '#050818', 'opacity=".45"') + slab(rect(-12, -12, 664, 444), 9, -8, '#8fdcec', '#26336e') + logArt.body + [[24, 6], [616, 6]].map(([x, y]) => slab(rect(x - 20, y - 26, 40, 34), 4, -4, '#ffd0b8', '#c23c30')).join('');

/* ---- E-9's case, broken open, and the piece of core still in it ---- */
const fragBody = (x, y, cell, ht, hole = '#2c1230') => {
  const long = cell * FRAGMENT.length;
  let b = `<rect x="${x - 3}" y="${y - 3}" width="${long + 6}" height="${ht + 6}" rx="6" fill="#0a1233"/>`;
  FRAGMENT.forEach((v, k) => { b += `<rect x="${x + k * cell}" y="${y}" width="${cell}" height="${ht}" fill="${BAND[v]}"/>`; });
  // a round thing, lying down
  b += `<rect x="${x}" y="${n1(y + ht * 0.06)}" width="${long}" height="${n1(ht * 0.1)}" fill="#fff" opacity=".6"/><rect x="${x}" y="${n1(y + ht * 0.8)}" width="${long}" height="${n1(ht * 0.2)}" fill="#0a1233" opacity=".28"/>`;
  // broken, not sawn: ragged at both ends
  b += `<path d="M${x - 4} ${y - 4}l8 10l-6 9l7 11l-6 9l5 ${ht - 39 + 8}H${x - 6}Z" fill="${hole}"/>`;
  const xe = x + long;
  b += `<path d="M${xe + 4} ${y - 4}l-7 12l6 8l-8 12l7 10l-4 ${ht - 42 + 8}H${xe + 6}Z" fill="${hole}"/>`;
  // the drillers' red marker, drawn along the piece: this way is up
  return b + upArrow(xe - 24, y + Math.round(ht * 0.42), long - 48, 180, '#fff');
};
const e9Case = `<defs>${fade('e9-b', [0, '#ffa04e'], [0.5, '#d8552f'], [1, '#7a2440'])}${fade('e9-l', [0, '#c9482f'], [1, '#6a2040'])}</defs><ellipse cx="290" cy="262" rx="286" ry="32" fill="#8fe6f2" opacity=".34"/><path d="M30 258a270 28 0 0 0 420 28" fill="none" stroke="#dff8fa" stroke-width="4" stroke-linecap="round" opacity=".7"/>`
  // the lid, or what is left of it
  + side([[46, 98], [58, 24], [122, 40], [176, 12], [204, 62], [238, 20], [328, 42], [372, 14], [408, 62], [502, 30], [514, 98]], 5, -4, '#ffe2b8') + face([[46, 98], [58, 24], [122, 40], [176, 12], [204, 62], [238, 20], [328, 42], [372, 14], [408, 62], [502, 30], [514, 98]], 'url(#e9-l)') + face([[66, 98], [74, 48], [124, 60], [168, 40], [204, 88], [242, 46], [328, 64], [366, 40], [408, 86], [488, 54], [496, 98]], '#2c1230') + inkline('M204 62L210 98M408 62L402 98M122 40L130 70M328 42L322 74', '#2c1230', 3)
  + side(rect(36, 92, 488, 156), 7, -6, '#ffe2b8') + `<rect x="36" y="92" width="488" height="156" rx="8" fill="url(#e9-b)"/>` + face(rect(56, 104, 448, 92), '#2c1230') + dots(Array.from({ length: 46 }, (_, i) => [68 + (i % 23) * 19.4, i < 23 ? 112 : 188]), 4, '#4a2248') + inkline('M56 197H504', '#ffd0a0', 4)
  + fragBody(120, 120, 40, 52) + [96, 424].map((x) => slab(rect(x, 206, 40, 30), 3, -3, '#ffe9c8', '#3a4a94') + face(rect(x + 8, 224, 24, 20), '#26336e')).join('') + slab(rect(240, 206, 80, 32), 3, -3, '#fff', '#f3dfd0') + W(280, 230, 'E-9', { size: 24, fill: '#3a1840', weight: 700, face: 'display' })
  + face(rect(36, 240, 488, 8), '#4a1838', 'opacity=".6"') + inkline('M60 268l22 8M516 262l-20 10', '#ffd0a0', 7, 'stroke-linecap="round"') + dots([[56, 267], [520, 261]], 7, '#c9b0b8');
const e9Art = { w: 560, h: 300, body: `<defs>${fade('e9-f', [0, '#174a83'], [0.4, '#1d5a92'], [1, '#0e1c4c'])}</defs><rect width="560" height="300" fill="url(#e9-f)"/>` + inkline('M0 70L70 96L60 160M560 120L520 170L548 230M20 280L90 262', '#0c1a46', 3, 'opacity=".6"') + `<g transform="translate(0 6)">${e9Case}</g>` };

/* ---- the cold safe, and the slide inside it ---- */
const safePlate = ART.svg(520, 96, `<defs>${fade('sp-b', [0, '#6a86cc'], [1, '#2a3672'])}</defs>` + slab(rect(4, 5, 510, 88), 4, -4, GLINT, 'url(#sp-b)') + dots([[14, 15], [504, 15], [14, 83], [504, 83]], 3, IRONS)
  + fragBody(40, 26, 26, 30, '#4a5fa0').replace(/<rect x="\d+" y="\d+" width="26" height="30" fill="[^"]+"\/>/g, (m) => m.replace(/fill="[^"]+"/, 'fill="#9db4e4"'))
  + `<path d="M26 3H54L40 20Z" fill="${LAMP}"/>`
  + `<path d="M262 48H302M291 38l12 10l-12 10" stroke="#dff8fa" stroke-width="4.500" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  + [0, 1, 2].map(i => slab(rect(324 + i * 46, 22, 38, 52), -2, -2, IRONS, '#070c24') + inkline(`M${324 + i * 46} 75H${362 + i * 46}`, GLINT, 2, 'opacity=".7"')).join('')
  + W(484, 64, 'm', { size: 32, fill: '#fff', weight: 700, face: 'num' }));
function safeBody(st) {
  let b = `<defs>${across('sf-b', [0, '#3a4a92'], [0.75, '#5f7cc8'], [1, '#86a4e4'])}${across('sf-i', [0, '#0a1233'], [1, '#12366e'])}${glow('sf-g', '#8ff4ff', 0.9)}${fade('sf-n', [0, '#f6ffff'], [1, '#8fb8e0'])}</defs><ellipse cx="96" cy="184" rx="104" ry="10" fill="#050818" opacity=".55"/>` + slab(rect(8, 22, 160, 160), 8, -7, GLINT, 'url(#sf-b)');
  if (st.solved) b += face(rect(20, 34, 136, 136), 'url(#sf-i)') + slab(rect(20, 128, 136, 6), 0, -2, GLINT, '#26336e') + `<circle cx="88" cy="112" r="62" fill="url(#sf-g)"/>` + slab(rect(50, 114, 78, 14), 0, -3, '#fff', '#9fe6f2') + dots([[72, 120], [90, 120], [108, 120]], 4, '#2f86b4') + slab([[20, 34], [-14, 18], [-14, 190], [20, 170]], 0, 0, GLINT, '#4a62ac') + inkline('M-14 18V190', GLINT, 4) + `<ellipse cx="2" cy="104" rx="9" ry="24" fill="none" stroke="${IRONS}" stroke-width="5"/>`;
  else b += face(rect(20, 34, 136, 136), '#4a62ac') + inkline('M20 170V34H156', IRONS, 4) + slab(rect(102, 52, 46, 62), 2, -3, GLINT, IRONS) + Array.from({ length: 12 }, (_, i) => face(rect(107 + (i % 3) * 12.6, 57 + Math.floor(i / 3) * 13.6, 10.4, 11), i === 9 ? '#4a5fa0' : i === 11 ? '#c56a4a' : '#eef6ff')).join('')
    + slab(rect(28, 54, 62, 26), 2, -3, '#fff', '#e6d9e2') + face(rect(34, 61, 50, 12), '#9db4e4') + inkline('M46 61V73M58 61V73M70 61V73', '#4a5fa0', 2.4) + `<circle cx="58" cy="126" r="26" fill="${IRONS}"/><circle cx="58" cy="124" r="22" fill="none" stroke="#c9d8f4" stroke-width="6"/><path d="M58 102V146M39 113L77 135M39 135L77 113" stroke="#c9d8f4" stroke-width="5"/><circle cx="58" cy="124" r="7" fill="#ffc56a"/>`;
  return b + `<path d="M4 24Q2 10 18 11Q32 2 50 10Q70 0 92 9Q118 1 138 10Q160 4 174 12Q184 14 178 25Q168 34 160 27Q150 46 142 28Q120 34 104 27Q92 52 82 28Q60 34 40 27Q30 40 22 28Q10 34 4 24Z" fill="url(#sf-n)"/>`;
}
const WELLS = ['dots1', 'dots2', 'dots3'];
const slideFig = ART.svg(560, 220, `<defs>${glow('sl-g', '#8ff4ff', 0.7)}${fade('sl-b', [0, '#d8fbff', 0.92], [1, '#5fb4d4', 0.8])}${fade('sl-w', [0, '#f6ffff'], [1, '#7fd0e4'])}</defs><ellipse cx="280" cy="112" rx="320" ry="120" fill="url(#sl-g)"/>` + side(rect(30, 50, 500, 120), 7, 7, '#2f86b4') + face(rect(30, 50, 500, 120), 'url(#sl-b)') + face(rect(30, 50, 96, 120), '#f6ffff', 'opacity=".8"') + W(78, 122, 'E-9', { size: 34, fill: '#3a1840', weight: 700, face: 'display' }) + inkline('M32 52H528', '#fff', 5) + face([[136, 170], [190, 50], [214, 50], [160, 170]], '#fff', 'opacity=".4"')
  + WELLS.map((g, i) => `<circle cx="${203 + i * 120}" cy="106" r="36" fill="#1d6398" opacity=".45"/><circle cx="${200 + i * 120}" cy="102" r="35" fill="url(#sl-w)"/><path d="M${178 + i * 120} 98a24 24 0 0 1 17 -18" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>` + GL(g, 185 + i * 120, 139, 30, '#141b48')).join(''));

/* ---- the microscope, and what is in the wells ---- */
const WELL_HOLDS = { dots1: 'diatom', dots2: 'beetle', dots3: 'amoeba' };
const WELL_DEPTH = { dots1: 9, dots2: 2, dots3: 6 };       // each well's drop sits at its own depth in the slide
const WELL_AT = { dots1: [290, 330], dots2: [170, 190], dots3: [350, 150] };   // where each lies in the eyepiece's view
const AIRLOCK = WELLS.map(w => WELL_HOLDS[w]);
const WELL_SAY = { diatom: 'the triangle, a diatom', beetle: 'the beetle', amoeba: 'the blob, an amoeba' };
const scopeView = (() => {
  let b = `<defs><radialGradient id="sv-g" cx=".42" cy=".4" r=".62"><stop offset="0" stop-color="#f6ffff"/><stop offset=".6" stop-color="#c4ecf4"/><stop offset="1" stop-color="#6fb4d4"/></radialGradient></defs><rect width="520" height="440" fill="#050818"/><circle cx="263" cy="224" r="214" fill="#26336e"/><circle cx="260" cy="220" r="211" fill="${IRONS}"/><circle cx="260" cy="220" r="203" fill="url(#sv-g)"/><path d="M92 150A184 184 0 0 1 190 50" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".8"/>`;
  WELLS.forEach(w => {
    const [x, y] = WELL_AT[w];
    // the well's dots are etched in the glass at its foot, so they stay sharp whatever the knob is doing
    b += `<circle cx="${x + 3}" cy="${y + 4}" r="66" fill="#3f8fb8" opacity=".5"/><circle cx="${x}" cy="${y}" r="65" fill="#e8fbff"/><circle cx="${x}" cy="${y}" r="65" fill="none" stroke="#2f86b4" stroke-width="5"/>` + GL(w, x - 14, y + 33, 28, '#174a83')
      + `<g data-at="${WELL_DEPTH[w]}">${GL(WELL_HOLDS[w], x - 38, y - 48, 76, '#1a2352')}</g>`;
  });
  return b;
})();
function scopeBody(st) {
  // the instrument on the bench, seen from across the room
  const HOT = '#ffdca8';
  let b = `<defs>${across('sb-t', [0, HOT], [0.25, '#e4ecff'], [0.7, '#7f98d8'], [1, '#33457e'])}${fade('sb-a', [0, '#dfe6ff'], [1, '#5a72b8'])}${glow('sb-g', '#fff0b0', 0.95)}</defs>` + slab([[34, 176], [44, 156], [178, 156], [188, 176]], 0, -4, HOT, '#26336e');
  b += `<path d="M52 156V120Q50 62 104 46L120 72Q84 84 84 120V156Z" fill="url(#sb-a)"/><path d="M54 156V120Q52 64 104 48" fill="none" stroke="${HOT}" stroke-width="4" stroke-linecap="round"/>` + slab(rect(78, 126, 104, 10), 0, -4, HOT, IRONS) + face(rect(96, 136, 20, 20), IRONS);
  b += `<g transform="rotate(-16 122 66)">${face(rect(108, -6, 24, 20), IRONS)}${face(rect(106, 12, 28, 6), '#ffc56a')}${face(rect(104, 18, 32, 66), 'url(#sb-t)')}${face(rect(102, 40, 36, 7), '#ffc56a')}${face([[106, 84], [134, 84], [130, 96], [110, 96]], IRONS)}${face(rect(112, 96, 15, 18), '#c9d8f4')}</g>`;
  b += `<circle cx="68" cy="112" r="17" fill="${IRONS}"/><circle cx="67" cy="111" r="12" fill="#8fa6e0"/><circle cx="67" cy="111" r="5" fill="${IRONS}"/>`;
  if (st.live) b += `<circle cx="146" cy="140" r="38" fill="url(#sb-g)"/>` + slab(rect(118, 117, 56, 6), 0, -2, '#fff', '#9fe6f2') + `<circle cx="146" cy="146" r="8" fill="#fff6d0"/>`;
  else b += `<circle cx="146" cy="146" r="8" fill="#5a72b8"/>`;
  return b;
}

/* ---- the airlock to the tunnel ---- */
const AIRLOCK_AT = [820, 200];
/** The tunnel through the open door, `k` lamps along it: left, top, right, bottom. */
const TUNNEL = (k) => { const s = [1, 0.62, 0.4, 0.26, 0.16][k]; return [84 - 70 * s, 188 - 174 * s, 84 + 62 * s, 188 + 218 * s]; };
function airlockBody(st) {
  let b = `<defs>${fade('al-p', [0, '#8fa6e8'], [0.4, '#5a72bc'], [1, '#1f2c66'])}${fade('al-g', [0, '#174a83'], [1, '#0a1233'])}${glow('al-l', LAMP, 0.95)}</defs>`;
  if (st.solved) {
    b += slab(rect(0, 0, 160, 420), -4, -4, GLINT, IRONS);
    for (let k = 0; k < 4; k++) {
      const [x, y, X, Y] = TUNNEL(k), [u, v, U, V] = TUNNEL(k + 1), m = (x + X) / 2, s = (X - x) / 132;
      b += face([[x, y], [X, y], [U, v], [u, v]], ICE[5 - k]) + face([[x, y], [u, v], [u, V], [x, Y]], ICE[7 - k]) + face([[X, y], [U, v], [U, V], [X, Y]], ICE[6 - k]) + face([[x, Y], [u, V], [U, V], [X, Y]], ICE[8 - k]) + inkline(`M${n1(u)} ${n1(V)}V${n1(v)}H${n1(U)}V${n1(V)}`, IRONS, n1(9 * s)) + `<circle class="warm" cx="${n1(m)}" cy="${n1((y + v) / 2 + 16 * s)}" r="${n1(96 * s)}" fill="url(#al-l)" opacity=".8"/><circle cx="${n1(m)}" cy="${n1((y + v) / 2 + 12 * s)}" r="${n1(8 * s)}" fill="#fff3c4"/>`;
    }
    const [x, y, X, Y] = TUNNEL(4);
    b += face([[x, y], [X, y], [X, Y], [x, Y]], '#0a1233') + slab([[14, 14], [32, 14], [32, 406], [14, 406]], 4, 0, GLINT, 'url(#al-p)') + face(rect(14, 356, 18, 50), '#ff9a4a');
  } else {
    b += `<rect x="-4" y="-4" width="164" height="424" rx="16" fill="${GLINT}"/><rect x="0" y="0" width="160" height="420" rx="14" fill="${IRONS}"/><rect x="10" y="10" width="140" height="400" rx="10" fill="url(#al-p)"/><path d="M12 398V22Q12 12 22 12H140" fill="none" stroke="#e8f4ff" stroke-width="4" stroke-linecap="round"/>`;
    b += `<circle cx="78" cy="114" r="51" fill="${GLINT}"/><circle cx="80" cy="116" r="50" fill="${IRONS}"/><circle cx="80" cy="116" r="38" fill="url(#al-g)"/><path d="M56 100a30 30 0 0 1 18 -16" fill="none" stroke="#bff4ff" stroke-width="5" stroke-linecap="round" opacity=".8"/>` + dots(Array.from({ length: 8 }, (_, i) => [80 + 44 * Math.cos(i * Math.PI / 4 + 0.4), 116 + 44 * Math.sin(i * Math.PI / 4 + 0.4)]), 2.6, '#8fa6e8');
    b += slab(rect(34, 194, 92, 72), -4, -4, '#ffdca8', '#26336e') + WELLS.map((g, i) => GL(g, 40 + i * 27.5, 198, 25, '#fff0d8') + slab(rect(42.500 + i * 27.5, 224, 20, 34), 0, 0, IRONS, '#070c24') + face(rect(44.500 + i * 27.5, 232, 16, 18), '#dfe9fb')).join('');
    b += inkline('M14 292H146', IRONS, 6) + inkline('M14 288.500H146', '#c9d8f4', 2.4) + `<path d="M40 322H120" stroke="${IRONS}" stroke-width="13" stroke-linecap="round"/><path d="M42 319H112" stroke="#ffc56a" stroke-width="5" stroke-linecap="round"/>` + face(rect(10, 352, 140, 48), '#ff9a4a') + `<path d="${[0, 1, 2, 3, 4].map((i) => `M${10 + i * 30} 400L${32 + i * 30} 352h${i === 4 ? 6 : 15}L${25 + i * 30} 400Z`).join('')}" fill="${IRONS}"/>` + inkline('M10 352H150', '#ffe2b8', 3);
  }
  return b;
}

const POS3 = {
  drilllog:   spot(82, 146, 440, 289),
  coldsafe:   spot(150, 604, 190, 200),
  e9case:     spot(556, 640, 240, 129),
  airlock:    spot(820, 200, 160, 420),
  microscope: spot(1022, 468, 220, 180),
};

const ROOM3 = {
  id:'corelab', name:'Room 3 — The Ice Core Lab', floor:'#0d1a48', scene:'corelab',
  relays:[{el:'rl-corelab',mode:'pulse',period:2.6}],
  wrongVfx:'sparks',
  intro:"Minus forty in here, by design. Sample case E-9 is open, and its meltwater has been walking around.",
  objective:"Find out what came up with core E-9, then get through the <b>airlock</b> to the tunnel. Whatever opens a lock is somewhere else in this room.",
  entryBeat:"E-9's case didn't fail. The bolts were backed out from the inside. Whatever the drill brought up through three hundred thousand years of ice was awake when it arrived.",
  entrySound:'it',
  completeText:"The airlock cycles, hisses, and opens on the tunnel to the radio tower. On the floor behind you, E-9's meltwater has dried into footprints, and they go the same way.",
  chain:`E-9's broken case still holds a piece of the core, eight bands long, with the drillers' red arrow pointing to its top; on the wall the long core's log, a band a metre from ${LOG_TOP} m down, has the same eight bands once the right way up (and once upside down, and once with one band wrong), starting at ${SAFE_CODE} m → the cold safe gives up E-9's slide, three wells marked with one, two and three dots → under the microscope each well's drop comes sharp at its own turn of the focus knob: ${WELLS.map((w, i) => `${i + 1} dot${i ? 's' : ''} a ${WELL_HOLDS[w]}`).join(', ')} → the airlock declares the same three, well by well.`,
  objects:[
    { id:'drilllog', icon:'📜', name:'The Core Log', pos:POS3.drilllog,
      desc:"The long core, logged band by band from 120 metres down: clear ice, cloudy ice, dust, and here and there a black line of ash.",
      figure:ART.svg(logArt.w, logArt.h, logArt.body),
      sprite:ART.sprite(POS3.drilllog, logArt.w, logArt.h, logSprite) },
    { id:'e9case', icon:'🧊', name:'Sample E-9', pos:POS3.e9case,
      desc:"E-9's case, broken open from the inside. A piece of the core is still in it, marked the way the drillers mark every piece.",
      figure:ART.svg(e9Art.w, e9Art.h, e9Art.body),
      sprite:ART.sprite(POS3.e9case, e9Art.w, e9Art.h, e9Case) },
    { id:'coldsafe', icon:'🔐', name:'Cold Safe', pos:POS3.coldsafe,
      desc:"The sample safe. Its plate wants a depth: where the top of a piece of core came from.",
      sprite:st=>ART.sprite(POS3.coldsafe, 180, 190, safeBody(st)),
      puzzle:{ type:'keypad', made:'ice', opens:'ice', feel:'panel', from:['drilllog', 'e9case'], answer:SAFE_CODE, plate:safePlate,
        miss:"The safe beeps twice and stays shut.",
        hints:[
          "The safe wants the depth a piece of core came from, and there is a piece of core in E-9's broken case. The log on the wall shows every band of the long core.",
          "Find E-9's eight bands in the log. The red arrow on both shows which way is up: on the piece it points along it to its top, so read it from that end, downwards, the way the log runs. An ash line is a good place to start looking.",
          `It sits from ${SAFE_CODE} to ${+SAFE_CODE + FRAGMENT.length - 1} metres. Its top is at ${SAFE_CODE}.`
        ],
        solvedText:"The safe's seal breaks with a crack of frost. In a tray inside, E-9's slide: three wells of meltwater, each marked with its dots.",
        inside:{ name:"E-9's slide", figure:slideFig } } },
    { id:'microscope', icon:'🔬', name:'The Microscope', pos:POS3.microscope, needs:'coldsafe',
      desc:"Under the lens, E-9's three wells. Each drop sits at its own depth in the glass, and only one is ever sharp.",
      deadDesc:"A good microscope, with nothing on its stage. Somewhere in here is the slide it was waiting for.",
      deadFigure:st=>ART.svg(232, 200, `<g transform="translate(6 16)">${scopeBody(st)}</g>`),
      figure:ART.svg(520, 440, scopeView),
      tool:{ type:'focus', steps:12, start:0, blur:3.2, label:'focus' },
      sprite:st=>ART.sprite(POS3.microscope, 220, 180, scopeBody(st)) },
    { id:'airlock', icon:'☣️', name:'Decontamination Airlock', pos:POS3.airlock,
      desc:"The airlock to the tunnel won't cycle until you declare what you are carrying out: one picture for each well, by its dots.",
      sprite:st=>ART.sprite(POS3.airlock, 160, 420, airlockBody(st)),
      puzzle:{ type:'combo', made:'ice', opens:'airlock', from:['microscope'], wheels:WELLS.map(g=>({ faces:{ glyphs:['amoeba', 'diatom', 'beetle', 'snowflake', 'leaf', 'mushroom', 'shell', 'star'] }, mark:{ glyph:g } })), answer:AIRLOCK, tryLabel:'Cycle it',
        miss:"The airlock hisses, and the inner door stays sealed. That isn't what you're carrying.",
        hints:[
          "Three wheels of tiny living things, each marked with one, two or three dots: the wells on E-9's slide.",
          "Put the slide under the microscope and turn the focus knob slowly. Each well's drop comes sharp at a different turn; read what is in it, and check its dots.",
          `${WELLS.map((w, i) => `${i + 1} dot${i ? 's' : ''}: ${WELL_SAY[WELL_HOLDS[w]]}`).join('; ')}.`
        ],
        solvedText:"The airlock cycles. Mist, a hiss, and the inner door rolls back on the tunnel." } },
  ]
};

/* ============================================================
   ROOM 4 — THE RADIO TOWER
   The windsock on the tower deck streams over a compass rose painted
   round its pole; the flare box wants the wind, given the way wind
   always is: where it comes from. The pilot's card by the hut door shows
   how a landing T is laid, crossbar into the wind. With the flares, lay
   it in fire on the runway.
   ============================================================ */

/* ---- the windsock, from above: the rose painted on the deck round its pole ---- */
const SOCK_TO = 70;                                   // the bearing the sock streams toward (downwind)
const WIND_FROM = (SOCK_TO + 180) % 360;              // and so the wind's own bearing
const LOCKBOX = String(WIND_FROM).padStart(3, '0').split('');
const ROSE_ROT = -35;                                 // the deck is not square to anything: north is up and to the left
const rosePt = (cx, cy, b, r) => { const a = (b + ROSE_ROT) * Math.PI / 180; return [cx + Math.sin(a) * r, cy - Math.cos(a) * r]; };
const SOCK = [['#ff8a4a', '#c8463c'], ['#fff3e4', '#cdb8d4']];           // a band of it: the side to the light, and the other
const sockArt = { w: 560, h: 470, body: (() => {
  const cx = 280, cy = 236, PAINT = '#eef6ff';
  let b = `<defs>${fade('sk-w', [0, '#4a68b8'], [1, '#26336e'])}</defs><rect width="560" height="470" fill="url(#sk-w)"/>` + planks(0, 0, 560, 470, { n: 12, seam: '#141d50', seed: 5, joints: 16, lie: true, sw: 3.4, nail: 2.2, a: 0.9 }) + inkline(some(11, (i) => `M0 ${n1(41.5 + i * 39.17)}H560`), '#7f9ce0', 1.6, 'opacity=".5"');
  // snow, where nobody has swept: into the corners, and nowhere near a number
  b += `<path d="M0 0H128Q112 30 76 34T34 78T0 118ZM560 0H452Q462 28 492 36T528 74T560 104ZM0 470V372Q26 380 34 410T78 440T118 470ZM560 470V366Q530 378 524 408T484 438T440 470Z" fill="#dcefff"/><path d="M0 118Q30 108 34 78T76 34T128 0M452 0Q462 28 492 36T528 74T560 104M0 372Q26 380 34 410T78 440T118 470M560 366Q530 378 524 408T484 438T440 470" fill="none" stroke="#8fb0e0" stroke-width="5"/>`;
  b += `<circle cx="${cx}" cy="${cy}" r="179" fill="none" stroke="${PAINT}" stroke-width="42" opacity=".13"/><circle cx="${cx}" cy="${cy}" r="200" fill="none" stroke="${PAINT}" stroke-width="6"/><circle cx="${cx}" cy="${cy}" r="158" fill="none" stroke="${PAINT}" stroke-width="3"/>`;
  for (let d = 0; d < 360; d += 10) {
    const long = d % 30 === 0, [x1, y1] = rosePt(cx, cy, d, long ? 158 : 178), [x2, y2] = rosePt(cx, cy, d, 198);
    b += `<path d="M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}" stroke="${PAINT}" stroke-width="${long ? 5 : 2.6}"/>`;
    // the numbers stand outside the ring, where nothing lying on the deck can cover one
    if (long) { const [tx, ty] = rosePt(cx, cy, d, 224); b += W(tx, ty + (d ? 7 : 10), d === 0 ? 'N' : String(d), { size: d === 0 ? 30 : 20, fill: d === 0 ? LAMP : PAINT, weight: 700, face: 'num' }); }
  }
  b += inkline(line([rosePt(cx, cy, 0, 122), rosePt(cx, cy, 0, 178)]), LAMP, 10) + face([rosePt(cx, cy, 0, 207), rosePt(cx, cy, -7.5, 172), rosePt(cx, cy, 7.5, 172)], LAMP);
  // the sock: its mouth at the pole, streaming away downwind, and its shadow on the boards
  const a = (SOCK_TO + ROSE_ROT) * Math.PI / 180, ux = Math.sin(a), uy = -Math.cos(a), nx = -uy, ny = ux, at = (r, h) => [cx + ux * r + nx * h, cy + uy * r + ny * h];
  const half = (r) => 26 - (r - 16) * 17 / 168;
  b += face([at(10, 27), at(184, 9), at(184, -9), at(10, -27)], '#0a1130', 'opacity=".45" transform="translate(-10 16)"');
  for (let k = 0; k < 6; k++) {
    const r1 = 16 + k * 28, r2 = r1 + 28, h1 = half(r1), h2 = half(r2), [light, dark] = SOCK[k % 2];
    b += face([at(r1, h1), at(r2, h2), at(r2, -h2), at(r1, -h1)], light) + face([at(r1, h1), at(r2, h2), at(r2, h2 * 0.12), at(r1, h1 * 0.12)], dark) + inkline(line([at(r1, h1), at(r1, -h1)]), '#5f1c3e', 2.4);
  }
  const m1 = at(16, 29), m2 = at(16, -29);
  b += inkline(line([m1, m2]), '#0a1130', 9, ROUND) + inkline(line([m1, m2]), '#c9d8f4', 3.4, ROUND);
  return b + `<circle cx="${cx - 3}" cy="${cy + 5}" r="17" fill="#0a1130" opacity=".5"/><circle cx="${cx}" cy="${cy}" r="16" fill="#0a1130"/><circle cx="${cx}" cy="${cy}" r="11" fill="#6f8fd0"/><circle cx="${cx + 2}" cy="${cy - 2}" r="5" fill="#e6f1ff"/>`;
})() };
// from across the snow: the pole and its ladder, the sock blowing out to the right and a little away, the rose a smudge on the deck
const sockSprite = (() => {
  const cx = 150, cy = 256, el = (b, r) => { const [x, y] = rosePt(0, 0, b, r); return [cx + x * 0.62, cy + y * 0.125]; };
  let b = `<defs>${across('sd-r', [0, '#0d1640'], [0.6, '#33357c'], [0.86, '#b87a94'], [1, '#ffb8a0'])}${across('sd-d', [0, '#26336e'], [1, '#6f86c8'])}${across('sd-p', [0, '#0d1640'], [0.6, '#2f4688'], [1, '#ffc9ae'])}</defs><path d="M2 270Q60 296 160 292L120 300Q30 296 -30 280Z" fill="#173a78" opacity=".45"/><path d="M12 256V268A138 28 0 0 0 288 268V256Z" fill="url(#sd-r)"/><ellipse cx="${cx}" cy="${cy}" rx="138" ry="28" fill="url(#sd-d)"/>`;
  b += inkline('M36 240H264M16 249H284M13 259H287M28 269H272', '#141d50', 2, 'opacity=".7"') + `<ellipse cx="${cx}" cy="${cy}" rx="124" ry="25" fill="none" stroke="#eef6ff" stroke-width="3"/><ellipse cx="${cx}" cy="${cy}" rx="98" ry="19.600" fill="none" stroke="#eef6ff" stroke-width="1.600" opacity=".8"/>` + inkline(some(35, (i) => { const [x, y] = el(10 + i * 10, (i + 1) % 3 ? 178 : 160), [X, Y] = el(10 + i * 10, 198); return `M${n1(x)} ${n1(y)}L${n1(X)} ${n1(Y)}`; }), '#eef6ff', 2) + inkline(line([el(0, 150), el(0, 212)]), LAMP, 5);
  // the ladder one looks down from
  b += inkline('M112 262L138 62M126 264L150 66', '#0d1640', 4.6) + inkline(some(10, (i) => `M${n1(114.6 + i * 2.6)} ${242 - i * 20}l14 1`), '#0d1640', 3.4) + inkline('M128 262L151.500 66', '#ffb8a0', 1.6);
  b += `<ellipse cx="150" cy="260" rx="15" ry="5" fill="#0a1130" opacity=".6"/>` + face(rect(144, 38, 12, 222), 'url(#sd-p)') + face(rect(141, 252, 18, 9), '#0d1640') + `<circle cx="150" cy="34" r="8" fill="#0d1640"/><circle cx="152" cy="32" r="4" fill="#ffd9c8"/>`;
  for (let k = 0; k < 5; k++) {
    const x = 158 + k * 25, h1 = 20 - k * 2.6, h2 = 20 - (k + 1) * 2.6, y = 52 + k * 3 + Math.sin(k * 1.3) * 1.6, Y = 55 + k * 3 + Math.sin((k + 1) * 1.3) * 1.6, [light, dark] = SOCK[k % 2];
    b += face([[x, y - h1], [x + 25.4, Y - h2], [x + 25.4, Y + h2], [x, y + h1]], light) + face([[x, y + h1 * 0.2], [x + 25.4, Y + h2 * 0.2], [x + 25.4, Y + h2], [x, y + h1]], dark);
  }
  return b + `<ellipse cx="158" cy="52" rx="6" ry="21" fill="#5f1c3e"/><ellipse cx="158" cy="52" rx="6" ry="21" fill="none" stroke="#c9d8f4" stroke-width="2.600"/><path d="M152 38L158 34M152 66L158 71" stroke="#0d1640" stroke-width="3"/>`;
})();

/* ---- the flare box at the foot of the mast ---- */
const lockboxPlate = ART.svg(520, 96, `<defs>${fade('lk-b', [0, '#6a86cc'], [1, '#2a3672'])}</defs>` + slab(rect(4, 5, 510, 88), 4, -4, GLINT, 'url(#lk-b)') + dots([[14, 15], [504, 15], [14, 83], [504, 83]], 3, IRONS)
  + face(rect(34, 16, 8, 68), IRONS) + [0, 1, 2, 3].map(k => face([[42 + k * 24, 26 + k * 2.4], [66 + k * 24, 28.4 + k * 2.4], [66 + k * 24, 57.6 - k * 2.4], [42 + k * 24, 60 - k * 2.4]], SOCK[k % 2][0]) + face([[42 + k * 24, 47], [66 + k * 24, 47], [66 + k * 24, 57.6 - k * 2.4], [42 + k * 24, 60 - k * 2.4]], SOCK[k % 2][1])).join('')
  + W(208, 60, 'WIND', { size: 32, fill: '#fff', weight: 700, face: 'num', spacing: 3 })
  + [0, 1, 2].map(i => slab(rect(284 + i * 50, 22, 40, 52), -2, -2, IRONS, '#070c24') + inkline(`M${284 + i * 50} 75H${324 + i * 50}`, GLINT, 2, 'opacity=".7"')).join('')
  + `<circle cx="446" cy="30" r="8" fill="none" stroke="#fff" stroke-width="4.500"/>`);
function lockboxBody(st) {
  const flare = (x, k) => slab(rect(x, 8 + k, 13, 50), -3, -3, '#ffb098', '#d8342c') + face(rect(x, 14 + k, 13, 6), '#5f1c3e') + face(rect(x + 2, 0 + k, 9, 9), '#ffe2b8');
  let b = `<defs>${fade('lb-b', [0, '#d8463a'], [1, '#6a1f3c'])}${glow('lb-g', '#ff9a4a', 0.7)}</defs><path d="M0 92H128L70 104H-24Z" fill="#173a78" opacity=".5"/>`;
  if (st.solved) b += slab([[10, 34], [20, -2], [110, -2], [120, 34]], -4, -4, '#ffb098', '#8e2c42') + face([[20, 34], [28, 6], [102, 6], [110, 34]], '#3a1230') + `<circle cx="65" cy="36" r="52" fill="url(#lb-g)"/>` + [[24, 6], [44, 0], [64, 5], [84, 1]].map(([x, k]) => flare(x, k)).join('');
  b += slab(rect(8, 36, 114, 58), -5, 0, '#ff9a7a', 'url(#lb-b)') + face(rect(8, 84, 114, 10), '#3a1230', 'opacity=".5"') + slab(rect(20, 72, 12, 22), -2, 0, '#ffd2ae', '#33457e') + slab(rect(98, 72, 12, 22), -2, 0, '#ffd2ae', '#33457e');
  if (!st.solved) b += slab(rect(4, 22, 122, 19), -5, -6, '#ffc0a8', '#a8323c') + cap(2, 124, 17, 9, 8, '#eafff8', '#8fb8dc');
  // three wheels, and the picture of what is in it
  b += slab(rect(40, 48, 50, 30), -3, -3, '#ffd2ae', '#141b48') + [0, 1, 2].map(i => face(rect(45 + i * 14.5, 52, 11, 22), '#c9d8f4') + face(rect(45 + i * 14.5, 52, 11, 6), '#6f8fd0') + face(rect(45 + i * 14.5, 68, 11, 6), '#6f8fd0')).join('');
  return b;
}
const flaresFig = ART.svg(440, 200, `<defs>${fade('ff-b', [0, '#3a1a44'], [1, '#170b26'])}${glow('ff-g', '#ff9a4a', 0.55)}${fade('ff-r', [0, '#ff7a5c'], [0.4, '#d8342c'], [1, '#7a1c38'])}</defs><rect width="440" height="200" fill="url(#ff-b)"/><ellipse cx="220" cy="104" rx="240" ry="110" fill="url(#ff-g)"/>`
  + [0, 1, 2, 3, 4].map(i => `<g transform="rotate(${-8 + i * 4} 220 100)"><rect x="66" y="${46 + i * 26}" width="290" height="22" rx="6" fill="#0a0618" opacity=".5"/><rect x="70" y="${40 + i * 26}" width="290" height="22" rx="6" fill="url(#ff-r)"/><path d="M78 ${44 + i * 26}H326" stroke="#ffc0a8" stroke-width="3" stroke-linecap="round"/><rect x="326" y="${40 + i * 26}" width="34" height="22" rx="4" fill="#ffe9c8"/><path d="M328 ${57 + i * 26}h30" stroke="#c9a08c" stroke-width="5"/><rect x="104" y="${40 + i * 26}" width="34" height="22" fill="#5f1c3e"/></g>`).join(''));

/* ---- the pilot's card, by the hut door ---- */
const dotsT = (x, y, s, dir) => {           // a landing T in fires: three across, three down the stem; dir -1 = crossbar on the left
  const cross = dir < 0 ? x : x + 3 * s, pts = [[cross, y - s], [cross, y], [cross, y + s]];
  for (let k = 1; k <= 3; k++) pts.push([cross - dir * k * s, y]);
  return dots(pts, n1(s * 0.42), '#ffb98a', 'opacity=".5"') + dots(pts, n1(s * 0.32), '#e8532c') + dots(pts, n1(s * 0.14), '#ffe9a8');
};
const planeIcon = (x, y, dir) => `<path transform="translate(${x} ${y}) scale(${dir * 1.15} 1.15)" d="M25 0Q23 -4.500 14 -5H8L3 -25H-5L-2 -5L-15 -3.500L-19 -11H-25L-22 0L-25 11H-19L-15 3.500L-2 5L-5 25H3L8 5H14Q23 4.500 25 0Z" fill="#1c2560"/>`;
const cardSock = (x, y) => face(rect(x, y, 5, 46), '#1c2560') + [0, 1, 2, 3].map(k => face([[x + 5 + k * 14, y + 1 + k * 1.2], [x + 19 + k * 14, y + 2.2 + k * 1.2], [x + 19 + k * 14, y + 16.8 - k * 1.2], [x + 5 + k * 14, y + 18 - k * 1.2]], ['#e8532c', '#fff'][k % 2])).join('') + inkline(`M${x + 5} ${y + 1}L${x + 61} ${y + 5.8}V${y + 13.2}L${x + 5} ${y + 18}`, '#1c2560', 1.8) + inkline(`M${x + 10} ${y + 32}q10 -5 20 0t20 0M${x + 20} ${y + 42}q10 -5 20 0t20 0`, '#6f8fd0', 3, 'stroke-linecap="round"');
const pilotArt = { w: 460, h: 320, body: `<defs>${across('pc-p', [0, '#fff7e8'], [0.7, '#f3e2d2'], [1, '#dccad2'])}</defs><rect width="460" height="320" fill="url(#pc-p)"/>` + soft(14, 14, 432, 140, 6, '#cfe2f4') + soft(14, 166, 432, 140, 6, '#cfe2f4')
  // the right way: wind from the left, crossbar on the left, landing toward it
  + cardSock(34, 44) + dotsT(148, 84, 30, -1) + planeIcon(300, 84, -1) + `<path d="M374 84H336" stroke="#1c2560" stroke-width="4" stroke-dasharray="8 7"/>`
  + `<circle cx="412" cy="84" r="24" fill="#177a5c"/><path d="M400 85l9 10l16 -21" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
  // and the wrong way, the same wind
  + cardSock(34, 196) + dotsT(236, 236, 30, 1) + planeIcon(174, 236, 1) + `<path d="M108 236H140" stroke="#1c2560" stroke-width="4" stroke-dasharray="8 7"/>`
  + `<circle cx="412" cy="236" r="24" fill="#b8303a"/><path d="M403 227l18 18M421 227l-18 18" stroke="#fff" stroke-width="7" stroke-linecap="round"/>` };

/* ---- the runway: twelve drums of fuel on the snow, for a T ---- */
/** Where a drum stands on the strip, as the room shows it (row, column → x, y of its foot, and how big it is there). */
const STRIP = { far: (x) => 780 - 0.056 * (x + 20), near: (x) => 912 - 0.104 * (x + 20) };
const DRUM_AT = (r, c) => { const x = [452, 640, 800, 938][c], v = [0.2, 0.52, 0.86][r], y = STRIP.far(x) + (STRIP.near(x) - STRIP.far(x)) * v; return [x - (r - 1) * (15 - c * 2), y, (0.98 - c * 0.12) * (0.86 + 0.14 * r)]; };
const RW = { cols: 4, rows: 3, x: 170, y: 150, dx: 92, dy: 52 };
const drumKey = (r, c) => `r${r}c${c}`;
const RUNWAY_T = [drumKey(0, 0), drumKey(1, 0), drumKey(2, 0), drumKey(1, 1), drumKey(1, 2), drumKey(1, 3)];   // crossbar at the west end
const drumTop = (x, y, s, lit) => (lit ? `<circle cx="${x}" cy="${y}" r="${n1(s * 2.1)}" fill="url(#rw-f)"/>` : `<circle cx="${n1(x - s * 0.3)}" cy="${n1(y + s * 0.4)}" r="${s}" fill="#1d3f80" opacity=".6"/>`)
  + `<circle cx="${x}" cy="${y}" r="${s}" fill="#0d1640"/><circle cx="${x}" cy="${y}" r="${n1(s * 0.84)}" fill="${lit ? '#8e2c42' : '#4a66b8'}"/>`
  + (lit ? `<path d="${some(10, (i) => { const a = i * Math.PI / 5, r = s * (i % 2 ? 0.52 : 1.02); return `${i ? 'L' : 'M'}${n1(x + Math.cos(a - 0.3) * r)} ${n1(y + Math.sin(a - 0.3) * r)}`; })}Z" fill="#ff9a3c"/><circle cx="${x}" cy="${y}" r="${n1(s * 0.44)}" fill="#fff0b0"/>` : `<path d="M${n1(x - s * 0.52)} ${n1(y - s * 0.66)}Q${n1(x - s * 0.1)} ${n1(y - s * 0.5)} ${n1(x + s * 0.06)} ${n1(y - s * 0.04)}T${n1(x + s * 0.72)} ${n1(y + s * 0.42)}A${n1(s * 0.84)} ${n1(s * 0.84)} 0 0 0 ${n1(x - s * 0.52)} ${n1(y - s * 0.66)}Z" fill="#f2faff"/>`);
const runwayPlan = (lit, keys) => {
  let b = `<defs>${fade('rw-s', [0, '#4a86c0'], [1, '#28549a'])}${across('rw-r', [0, '#cfe6f6'], [0.7, '#e6eefa'], [1, '#ffe0d2'])}${glow('rw-f', '#ff9a3c', 0.95)}</defs><rect width="640" height="420" fill="url(#rw-s)"/>` + inkline('M136 40q44 -12 88 0M330 336q44 -12 88 0M470 52q44 -12 88 0M50 366q44 -12 88 0M250 384q44 -12 88 0M520 356q44 -12 88 0', '#bfe4f6', 5, 'stroke-linecap="round" opacity=".75"') + inkline('M144 49q44 -12 88 0M338 345q44 -12 88 0M478 61q44 -12 88 0M58 375q44 -12 88 0M258 393q44 -12 88 0M528 365q44 -12 88 0', '#173a78', 4, 'stroke-linecap="round" opacity=".45"');
  b += side(rect(60, 100, 560, 204), -7, 9, '#173a78') + face(rect(60, 100, 560, 204), 'url(#rw-r)') + inkline('M60 116H620M60 288H620', '#a9c4e4', 2.4, 'opacity=".8"') + inkline(some(4, (i) => `M${590 - i * 24} 202h13`), '#6f8fd0', 5);
  // north, as the survey plan has it: the runway runs west-south-west to east-north-east
  b += `<g transform="translate(64 64) rotate(20)"><path d="M0 34V-26M-12 -14L0 -32L12 -14Z" stroke="#fff" stroke-width="5.500" fill="#fff" stroke-linecap="round" stroke-linejoin="round"/></g>`
    + W(100, 40, 'N', { size: 26, fill: '#fff', weight: 700, face: 'num' });
  for (let r = 0; r < RW.rows; r++) for (let c = 0; c < RW.cols; c++) {
    const x = RW.x + c * RW.dx, y = RW.y + r * RW.dy, k = drumKey(r, c);
    b += keys ? `<g data-key="${k}"><circle cx="${x}" cy="${y}" r="30" fill="#000" opacity="0"/><g class="sw-off">${drumTop(x, y, 20, false)}</g><g class="sw-on">${drumTop(x, y, 20, true)}</g></g>`
      : drumTop(x, y, 20, lit && RUNWAY_T.includes(k));
  }
  return b;
};
/** One of the drums, standing in the snow; `s` is how near it is. */
const drumUp = (x, y, s, lit) => { const w = 17 * s, h = 46 * s, e = 5.4 * s, X = (v) => n1(x + v), Y = (v) => n1(y + v);
  return (lit ? '' : `<path d="M${X(-w)} ${Y(-e)}L${X(-w * 3.2)} ${Y(e * 0.9)}L${X(-w * 1.8)} ${Y(e * 1.8)}L${X(w * 0.6)} ${Y(e)}Z" fill="#173a78" opacity=".5"/>`)
    + `<path d="M${X(-w)} ${Y(-h)}V${Y(-e * 0.4)}A${n1(w)} ${n1(e)} 0 0 0 ${X(w)} ${Y(-e * 0.4)}V${Y(-h)}Z" fill="url(#${lit ? 'rs-h' : 'rs-b'})"/><path d="M${X(-w)} ${Y(-h * 0.68)}A${n1(w)} ${n1(e)} 0 0 0 ${X(w)} ${Y(-h * 0.68)}M${X(-w)} ${Y(-h * 0.36)}A${n1(w)} ${n1(e)} 0 0 0 ${X(w)} ${Y(-h * 0.36)}" fill="none" stroke="#0d1640" stroke-width="${n1(2.6 * s)}"/><ellipse cx="${X(0)}" cy="${Y(-h)}" rx="${n1(w)}" ry="${n1(e)}" fill="${lit ? '#ffe9a8' : '#8fa8e4'}"/><ellipse cx="${X(0)}" cy="${Y(-h)}" rx="${n1(w * 0.76)}" ry="${n1(e * 0.7)}" fill="${lit ? '#fff6d0' : '#26336e'}"/>`
    + (lit ? `<path d="M${X(-w * 0.86)} ${Y(-h)}Q${X(-w * 1.5)} ${Y(-h * 1.5)} ${X(-w * 0.5)} ${Y(-h * 1.9)}Q${X(-w * 0.5)} ${Y(-h * 1.6)} ${X(-w * 0.1)} ${Y(-h * 1.56)}Q${X(-w * 0.3)} ${Y(-h * 2.1)} ${X(w * 0.44)} ${Y(-h * 2.44)}Q${X(w * 0.3)} ${Y(-h * 2)} ${X(w * 0.9)} ${Y(-h * 1.72)}Q${X(w * 1.5)} ${Y(-h * 1.3)} ${X(w * 0.86)} ${Y(-h)}Z" fill="#ff7a3c"/><path d="M${X(-w * 0.6)} ${Y(-h)}Q${X(-w * 0.9)} ${Y(-h * 1.4)} ${X(-w * 0.1)} ${Y(-h * 1.7)}Q${X(w * 0.1)} ${Y(-h * 1.5)} ${X(w * 0.5)} ${Y(-h * 1.46)}Q${X(w * 0.95)} ${Y(-h * 1.24)} ${X(w * 0.6)} ${Y(-h)}Z" fill="#ffd36a"/>` : '')
    + `<path d="M${X(-w * 1.3)} ${Y(e * 0.9)}Q${X(-w * 0.9)} ${Y(-e * 1.3)} ${X(-w * 0.2)} ${Y(-e * 0.2)}Q${X(w * 0.5)} ${Y(-e * 1.4)} ${X(w * 1.3)} ${Y(e * 0.8)}Q${X(0)} ${Y(e * 1.7)} ${X(-w * 1.3)} ${Y(e * 0.9)}Z" fill="${lit ? '#ffcf9a' : '#dff2fc'}"/>`; };
function runwaySprite(st) {
  // from the tower: the strip running away to the right, the drums smaller as it goes
  const X0 = 300, Y0 = 700, F = (x) => [x - X0, n1(STRIP.far(x) - Y0)], N = (x) => [x - X0, n1(STRIP.near(x) - Y0)], M = (v) => [-30, 1640].map((x) => [x - X0, n1(STRIP.far(x) + (STRIP.near(x) - STRIP.far(x)) * v - Y0)]);
  let b = `<defs>${across('rs-s', [0, '#8fc4e4', 0.85], [0.5, '#c9e2f4', 0.9], [1, '#ffd9cc', 0.95])}${across('rs-b', [0, '#26336e'], [0.55, '#4a66b8'], [0.86, '#8fa8e4'], [1, '#ffc9ae'])}${across('rs-h', [0, '#5f1c3e'], [0.6, '#b8303a'], [1, '#ff9a5e'])}${glow('rs-g', '#ff9a4a', 0.9)}</defs>`;
  b += face([F(-30), F(1640), N(1640), N(-30)], 'url(#rs-s)') + inkline(line(M(0.36)) + line(M(0.7)), '#7fa8d4', 2.4, 'opacity=".55"') + inkline(line([F(-30), F(1640)]), '#f4fbff', 5, 'opacity=".9"') + inkline(line(M(0.06)), '#6f9ccc', 3, 'opacity=".6"') + inkline(line([N(-30), N(1640)]), '#f4fbff', 8) + inkline(line([[-330, n1(STRIP.near(-30) - Y0 + 7)], [1340, n1(STRIP.near(1640) - Y0 + 6)]]), '#1d3f80', 5, 'opacity=".55"');
  const at = [];
  for (let r = 0; r < RW.rows; r++) for (let c = 0; c < RW.cols; c++) { const [x, y, s] = DRUM_AT(r, c); at.push([x - X0, y - Y0, s, st.solved && RUNWAY_T.includes(drumKey(r, c))]); }
  b += at.filter((d) => d[3]).map(([x, y, s]) => `<ellipse class="warm" cx="${n1(x)}" cy="${n1(y - 8)}" rx="${n1(120 * s)}" ry="${n1(40 * s)}" fill="url(#rs-g)"/>`).join('') + at.map(([x, y, s, lit]) => (lit ? `<circle class="warm" cx="${n1(x)}" cy="${n1(y - 60 * s)}" r="${n1(84 * s)}" fill="url(#rs-g)" opacity=".8"/>` : '') + drumUp(x, y, s, lit)).join('');
  return b;
}

/* ---- the two direction finders ----
   One here at the foot of the mast, its twin in the hut with the loop on the
   roof. Where things are is the survey's own map, a mark to a place; how the
   sets work is in pairs/erebus.js. The voice is found three times over, and
   the marks are laid so that each line runs clean through three of them and
   comes near no other (tests/audit.js sees to that). */
const RADIO_MAST = [84, 240];
const RADIO_MARKS = [['mountain', 236, 42], ['flag', 294, 157], ['snowcat', 145, 161], ['cairn', 190, 101], ['penguin', 264, 97], ['drum', 189, 198], ['paw', 243, 177], ['hole', 199, 240], ['fan', 264, 240],
  ['gull', 44, 118], ['snowflake', 112, 56], ['star', 334, 62], ['skull', 380, 184], ['bell', 46, 186], ['hut', 336, 240]].map(([id, x, y]) => ({ id, at:[x, y] }));
const VOICE_AT = ['mountain', 'flag', 'hut'];
function radioBody(st) {
  const on = st.live || st.solved, HOT = '#ffc9ae';
  let b = `<defs>${fade('rb-c', [0, '#b8605a'], [1, '#4a1f48'])}${fade('rb-s', [0, '#6a86cc'], [1, '#26336e'])}${glow('rb-g', st.solved ? '#7affc0' : LAMP, 0.9)}</defs><path d="M10 152H136L60 166H-40Z" fill="#173a78" opacity=".5"/>`;
  b += slab(rect(16, 110, 114, 46), 5, -4, HOT, 'url(#rb-c)') + inkline('M16 126H130M16 141H130', '#32133a', 3) + slab(rect(24, 110, 11, 46), 0, 0, HOT, '#7a3450') + slab(rect(110, 110, 11, 46), 0, 0, HOT, '#7a3450') + dots([[29, 118], [29, 133], [29, 148], [115, 118], [115, 133], [115, 148]], 1.8, '#ffd2ae');
  // the loop, which turns
  b += face(rect(70, 50, 11, 16), IRONS) + `<circle cx="75" cy="28" r="24" fill="none" stroke="${IRONS}" stroke-width="12"/><circle cx="75" cy="28" r="24" fill="none" stroke="#f0a070" stroke-width="6"/><path d="M80 5.200a23.500 23.500 0 0 1 18 18" fill="none" stroke="#fff0dc" stroke-width="4" stroke-linecap="round"/>`;
  b += slab(rect(24, 63, 100, 46), 5, -5, HOT, 'url(#rb-s)') + (on ? `<circle cx="58" cy="82" r="46" fill="url(#rb-g)"/>` : '') + slab(rect(32, 69, 52, 25), -2, -2, IRONS, st.solved ? '#8ff4cc' : st.live ? '#ffe2a0' : '#0d1640') + inkline('M38 75V80M46 75V79M54 75V80M62 75V79M70 75V80M78 75V79', on ? '#1c2560' : '#4a66b8', 2) + inkline(on ? 'M70 74L58 94' : 'M40 76L56 94', on ? '#d8342c' : '#4a66b8', 3.4);
  b += `<circle cx="106" cy="83" r="13" fill="${IRONS}"/><circle cx="106" cy="83" r="9.500" fill="#ffc56a"/><path d="M106 83V75" stroke="#7a3a2c" stroke-width="3.400" stroke-linecap="round"/>` + dots([[36, 101], [43, 101], [50, 101], [57, 101], [64, 101], [71, 101], [78, 101]], 1.8, IRONS) + `<path d="M24 109V63H124" fill="none" stroke="#c9d8f4" stroke-width="2.400" opacity=".7"/>`;
  return b + `<path d="M129 96Q148 100 149 122T172 130" fill="none" stroke="${IRONS}" stroke-width="5"/>` + cap(14, 60, 110, 7, 5, '#eafff8', '#a8c4e4') + `<path d="M6 162Q14 148 34 154T76 152T116 156T142 162Q74 170 6 162Z" fill="#dff2fc"/>`;
}

const POS4 = {
  windsock:  spot(120, 330, 300, 300),
  lockbox:   spot(880, 590, 130, 100),
  pilotcard: spot(1184, 462, 128, 89),
  runway:    spot(300, 700, 1200, 180),
  radio:     spot(614, 473, 150, 160),
};

const ROOM4 = {
  id:'radiotower', name:'Room 4 — The Radio Tower', floor:'#0f1f56', scene:'radiotower',
  relays:[{el:'rl-radiotower',mode:'pulse',period:3.0}],
  wrongVfx:'shake',
  intro:"Dawn is a rumour on the horizon, and the plane is up there waiting. Light the runway and bring it down.",
  objective:"Lay a <b>landing T</b> in fire on the runway, the way the pilot needs it. Whatever opens a lock is somewhere else out here.",
  entryBeat:"The tower's guy-wires are thrumming, all of them, evenly. Not the wind. Something at the far anchor point is testing, very gently, whether the tower would fall.",
  entrySound:'guywire',
  completeText:"The voice stops, halfway through your name. The T burns on the snow with its crossbar into the wind, and out in the grey the plane's lights come round to it, for good this time.",
  chain:`From above, the windsock streams toward ${SOCK_TO} on the compass rose painted round its pole, so the wind comes from ${WIND_FROM} → the flare box takes ${LOCKBOX.join(', ')} and gives up its flares → the pilot's card shows a landing T laid with its crossbar on the side the wind comes from, and the plane landing along the stem toward it; on the runway plan north is marked, the west-south-west end is on the left, so the three drums across the left end and the three down the middle beside them → the plane turns in and then away, because something is talking to the pilot in your voice: the direction finders on the mast and in the hut each give one line, and the lines cross on the ${VOICE_AT[0]}, then on the ${VOICE_AT[1]}, straight down the hut's own line, and then the hut's needle is hard over whichever way it points, because the voice is in the hut.`,
  objects:[
    { id:'windsock', icon:'🎐', name:'The Windsock', pos:POS4.windsock,
      desc:"Seen from the ladder above it: the sock on its pole, and a compass rose painted on the deck all round it.",
      figure:ART.svg(sockArt.w, sockArt.h, sockArt.body),
      sprite:ART.sprite(POS4.windsock, 300, 300, sockSprite) },
    { id:'lockbox', icon:'🧨', name:'Flare Box', pos:POS4.lockbox,
      desc:"The flare box at the foot of the mast. Three wheels, and a plate that wants the wind.",
      sprite:st=>ART.sprite(POS4.lockbox, 130, 100, lockboxBody(st)),
      puzzle:{ type:'combo', made:'ice', opens:'lid', from:['windsock'], wheels:3, answer:LOCKBOX, plate:lockboxPlate, tryLabel:'Open it',
        miss:"The lid stays down.",
        hints:[
          "The plate wants the wind, and a wind is always given as where it comes from. The windsock on the deck is out in it.",
          "Look down on the windsock: the compass rose round its pole is painted with north marked. The sock streams away from the wind, so the wind comes from the opposite side of the rose.",
          `The sock points at ${SOCK_TO}, so the wind comes from ${WIND_FROM}: ${LOCKBOX.join(', ')}.`
        ],
        solvedText:"The lid comes up on a nest of road flares, dry and ready.",
        inside:{ name:'Flares', figure:flaresFig } } },
    { id:'pilotcard', icon:'🛩️', name:"The Pilot's Card", pos:POS4.pilotcard,
      desc:"Pinned by the hut door, for whoever is on the ground when a plane needs to come in.",
      figure:ART.svg(pilotArt.w, pilotArt.h, pilotArt.body),
      sprite:ART.sprite(POS4.pilotcard, pilotArt.w, pilotArt.h, side(rect(0, 0, 460, 320), -14, 14, '#2a1236') + pilotArt.body + [[24, 20], [436, 20]].map(([x, y]) => slab(rect(x - 13, y - 26, 26, 32), -5, -5, '#ffd9a8', '#33457e')).join('')) },
    { id:'runway', icon:'🔥', name:'The Runway', pos:POS4.runway, needs:'lockbox', ringAt:[66, 40],
      desc:"The survey plan of the runway, and twelve drums of fuel set out on it. Light the ones that make the T.",
      deadDesc:"Twelve drums of fuel set out on the runway, and nothing to light them with.",
      deadFigure:ART.svg(640, 420, runwayPlan(false, false)),
      sprite:st=>ART.sprite(POS4.runway, 1200, 180, runwaySprite(st)),
      puzzle:{ type:'toggle', opens:'fire', feel:'stone', from:['pilotcard', 'windsock'], figure:ART.svg(640, 420, runwayPlan(false, true)), answer:RUNWAY_T, tryLabel:'Light them',
        gm:'the three drums across the left (west) end, and the three along the middle row beside them',
        miss:"The plane's lights swing past and keep going. That T would bring it down with the wind behind it.",
        hints:[
          "The pilot's card shows how to lay a landing T: the crossbar goes on the side the wind comes from, and the plane lands along the stem toward it.",
          `The wind comes from ${WIND_FROM}, west-south-west. North is marked on the runway plan: the left end is the west end. The crossbar goes there.`,
          "Light the three drums across the left end, and the three along the middle row beside them."
        ],
        solvedText:"Six drums catch, one after another, and the T lies burning on the snow. Out in the grey the plane's lights turn in toward it. And then, slowly, away again.",
        solveBeat:"Somebody is talking to the pilot. It is your voice, and it is none of you.",
        beatSound:'crackle' } },
    { id:'radio', icon:'📡', name:'Direction Finders', pos:POS4.radio, needs:'runway', ringAt:[50,54],
      desc:"The pilot hears two of you, in one voice, and one of you is telling him to go round. A set can say which way that one is. Between them, two sets can say where.",
      deadDesc:"A direction finder at the foot of the mast, and its twin in the hut. Both are switched on. There is nobody on the air but the pilot, asking for a light.",
      deadFigure:st=>ART.svg(176, 180, `<g transform="translate(4 10)">${radioBody(st)}</g>`),
      sprite:st=>ART.sprite(POS4.radio, 150, 160, radioBody(st)),
      puzzle:{ type:'pair', opens:'power', hush:true, ends:[{ id:'radio-mast', label:'Set on the mast' }, { id:'radio-hut', label:'Set in the hut' }], mast:RADIO_MAST, marks:RADIO_MARKS, voice:VOICE_AT,
        gm:`both pins in the ${VOICE_AT[0]}, then both in the ${VOICE_AT[1]}, then both in the hut`,
        hints:[
          "A set can only tell you which way the voice is, not how far. Turn yours until the needle is at its highest, and read out the marks your red line runs through. The other set does the same from where it stands.",
          "One mark is on both your lines. Both put a pin in it, and the pilot has his fix. Then it moves, and you find it again. If a set is loud whichever way you point it, ask yourselves why that would be.",
          `The first time it is at the ${VOICE_AT[0]}, the second at the ${VOICE_AT[1]}. The third time it is in the hut.`
        ],
        solvedText:"" } },
  ]
};

const ROOMS = [ROOM1, ROOM2, ROOM3, ROOM4];

registerScenario({
  id:'erebus', locks:{ made:'violet', drum:'pale' }, classic:true,
  titleFx:'snow', titleLightning:false,
  story:[
    "Station Erebus missed nine scheduled radio checks in a row. Your survey team drew the short straw: fly in, restore contact, find the crew. The pilot will not cut his engines while you look.",
    "The station is warm, lit, and empty. The bunks are made; the parkas are on their hooks. In the ice core lab, sample E-9 — drilled from three hundred thousand years down — stands open. From the inside.",
    "The plane can land once more at dawn, if somebody on the ground lays out the runway for it. Work warm, work fast — and whatever is walking around in here, do not let it follow you onto that plane."
  ],
  begin:'Touch down', finalButton:'Call the plane in',
  ratings:['Polar Legend','Able Surveyor','Field Hand','Barely Made the Plane','Lost to the White'],
  shareTitle:'escaped Station Erebus',
  victoryTitle:'Wheels up',
  victoryProse:`The T burns on the snow with its crossbar into the wind, and the plane drops out of the grey along its stem like a promise kept, skis shrieking, props clawing the storm.<br><br>
    As you climb away, the whole station shrinks to a scatter of lights — and between the burning drums, dead center in your T, something stands looking up. It does not shield its eyes from the fire. It waited three hundred thousand years; it can wait out a little heat.<br><br>
    Nobody talks on the flight home. You watch the ice the whole way, and the ice watches back.`,
  gameOverProse:`The fuel gauge on the circling plane runs past its point of no return, and the engines fade north.<br><br>Below the floor, patient as winter, the climbing sound resumes.`,
  flare:{x:800,y:800,hue:[255,150,60]},
  /* Snow, which gives nothing back; a hut; walls of ice; bare steel in the wind. */
  acoustics:[
    {size:.18, tone:1300, pre:.004, wet:.04},
    {size:.4, tone:2600, pre:.004, wet:.14},
    {size:1.5, tone:6200, pre:.01, wet:.25},
    {size:.7, tone:3600, pre:.03, wet:.1}
  ],
  ambience:[
    {wind:.28, drone:.02},
    {hum:.04, wind:.08, drone:.03, fire:.05},
    {hum:.03, wind:.09, drone:.045},
    {wind:.22, drone:.05, hum:.02}
  ],
  fx:['snow','ash','drips','snow'],
  // s: the sound, w: how likely, at: where it stands (-1 left, 1 right), far: how far off, v: what the screen does with it
  // the light in each room that somebody is seen by: what kind (LIGHTS), its colour, and what is heard with it
  strikes:[{k:'sky',c:[46,92,78],s:'whistler',hit:'icecrack'},{k:'power',c:[120,130,160],s:'arc'},{k:'power',c:[120,160,180],s:'arc'},{k:'sky',c:[48,100,86],s:'whistler',hit:'icecrack'}],
  events:[
    [{s:'gust',w:3,far:.2},{s:'flagline',w:2,at:-.5,far:.35},{s:'snowhiss',w:2,far:.1},{s:'icegroan',w:1,far:.8},{s:'stovetick',w:1,at:.4,far:.25},{s:'creak',w:1,at:.7,far:.4}],
    [{s:'creak',w:2,far:.3},{s:'stovetick',w:2,at:-.3,far:.15},{s:'shutter',w:1,at:.8,far:.4},{s:'tinping',w:2,far:.3},{s:'gust',w:2,far:.7},{s:'buzz',w:1,at:0,far:.3,v:'dim'}],
    [{s:'icecrack',w:3,far:.35},{s:'geiger',w:2,at:.3,far:.2},{s:'drip',w:2,far:.3},{s:'compressor',w:1,at:-.7,far:.35,v:'dim'},{s:'glass',w:1,far:.25},{s:'icegroan',w:1,far:.6}],
    [{s:'guywire',w:3,far:.3},{s:'gust',w:2,far:.15},{s:'plane',w:2,at:-.9,to:.9,over:7,far:.7},{s:'flagline',w:1,at:.6,far:.3},{s:'clank',w:1,far:.45},{s:'creak',w:1,far:.35}]
  ],
  // shown free of charge when a team has gone quiet for a while
  nudges:[
    "The wind turns, and the station shows you {it} once more.",
    "The generator surges. For a second, {it} is properly lit.",
    "The cold ticks through the metal. You look back at {it}.",
    "A gust clears the snow off {it}. It is still unread."
  ],
  // Three times a game something happens TO the team rather than around
  // them: somebody is seen who is not there in the next flash, a clue they
  // had already settled turns up disturbed, and the lights fail.
  intrusions:{
    squeeze:'The generator drops. The hut goes black and the cold is inside it immediately — then the lights come up again, browner than before.',
    arrival:'Something was standing out past the wire when the sky flared. Nobody on this station was ever that tall.',
    midroom:'The core you had already cleared has frosted over again, hard, in the time it took to turn around.'
  },
  finale:'fire',          // what it sounds like to get away
  wrongBeats:WRONG_BEATS, wrongSounds:WRONG_SOUNDS,
  scenes:SCENES, rooms:ROOMS,
  kit:{ it, curtain, facets, peak, bank, drumTop }        // what its ending is drawn with, too
});
})();
