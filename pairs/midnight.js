/* ============================================================
   MIDNIGHT — the last mile.

   The road is set and the fog is down on it. Whoever has the regulator sees
   things come up out of the fog beside the line, one at a time, and cannot
   see the ground past them. Whoever has the road book has a picture of each,
   and of what the line does after it, and no idea which is next. Full steam
   going up, half on the level, shut going down: set before you are past it.
   Some of them want a whistle as you go by. The cord is by the book, and only
   the one at the window can say when.

   There are two of everything out there, not quite alike. A mistake stops the
   train and backs it up, and brings the Conductor a coach nearer; the third
   one brings him to the cab.
   ============================================================ */
(function () {
  const A = ART, W = 420, H = 400, S = 3, EX = 112, GY = 214;          // the picture: pixels to a metre, where the engine sits in it, and the rail
  const FIRST = 84, GAP = 96, AFTER = 16, RUN = 46, RISE = 12;         // metres: to the first thing, between them, from each to where the ground turns, how long it goes on, how far
  const WAY = [4, 10, 14];                                             // how fast she goes on the level: shut, half, full
  const EARLY = 3200, LATE = 700;                                      // a whistle counts from this long before you are level with it to this long after
  const LIVES = 3;
  const { n1, some, rect, face, slab, fade, across, glow, inkline, dots, stars } = ART.paint;
  const PAPER = '#f7ead0', INK = '#2b1828', BRASS = '#d9a94e', RED = '#cc3e32', NIGHT = '#140e2c', LIT = '#ffc98a', EDGE = '#150c1c';
  const SAYS = {
    up: 'Not enough steam for the hill. She stops, and slides back.', down: 'Too much steam for the way down. The brakes grab her at the edge.',
    fast: 'Too much steam. The road was flat there, and the brakes go on by themselves.', slow: 'She runs out of breath. The road was flat there.',
    quiet: 'Nobody heard you coming. The brakes go on by themselves.', caught: '“Tickets, please.” The lamps go down. When they come up, you are back at the levers.',
  };

  const at = (i) => FIRST + GAP * i;
  const smooth = (u) => { const q = Math.max(0, Math.min(1, u)); return q * q * (3 - 2 * q); };
  const wayOf = (p, i) => p.book.find((e) => e.id === p.road[i]).way;
  /** How high the line is, x metres along. */
  const height = (p, x) => p.road.reduce((h, id, i) => h + wayOf(p, i) * RISE * smooth((x - at(i) - AFTER) / RUN), 0);
  const lean = (p, x) => Math.atan((height(p, x + 5) - height(p, x - 5)) / 10) * -180 / Math.PI;
  const quiet = (fn) => { try { fn(); } catch (e) { /* it can be seen as well */ } };

  /* ---------- what stands beside the line: drawn once, for the window and for the book ---------- */
  const tree = (c) => `<path d="M-13 0Q-5 -34 6 -56L24 -84L32 -79L18 -48Q9 -26 9 0Z" fill="${c}"/><path d="M8 -54Q-6 -66 -10 -92M-4 -70L-24 -80M15 -64Q34 -64 48 -56M26 -82Q22 -100 26 -118M24 -98L10 -110M30 -80Q46 -92 62 -94M46 -90L54 -108" fill="none" stroke="${c}" stroke-width="4.4" stroke-linecap="round"/>`;
  const stone = (x, h, w, t, c) => `<path d="M${x - w / 2} 0L${x - w / 2 + 3 + t} ${-h + 10}Q${x + t} ${-h - 6} ${x + w / 2 - 4 + t} ${-h + 7}L${x + w / 2} 0Z" fill="${c}"/>`;
  const crow = (c) => `<path d="M-3.5 0V-104H3.5V0Z" fill="${c}"/><path d="M-47 -82H47V-75H-47Z" fill="${c}"/><path d="M-24 -84H24L31 -34L19 -42L10 -26L-2 -40L-14 -27L-20 -42L-32 -32Z" fill="${c}"/>
    <path d="M-48 -82L-24 -83V-62L-33 -50L-37 -62L-46 -54ZM48 -82L24 -83V-62L33 -50L37 -62L46 -54Z" fill="${c}"/><circle cy="-95" r="12.5" fill="${c}"/>`;
  const plat = (c, l) => `<path d="M-52 0V-15H52V0Z" fill="${c}"/><path d="M-56 -19H56V-13H-56Z" fill="${c}"/><path d="M-35 -16V-88M-35 -88Q-35 -98 -22 -98" fill="none" stroke="${c}" stroke-width="5"/><path d="M-30 -98H-14L-10 -84H-34Z" fill="${c}"/><circle cx="-22" cy="-81" r="6" fill="${l}"/><path d="M-8 -16V-30H8M8 -16V-44" fill="none" stroke="${c}" stroke-width="4"/>`;
  const waits = (c) => `<path d="M24 -18L26 -58Q26 -70 34 -71Q43 -70 43 -58L45 -18Z" fill="${c}"/><circle cx="34.5" cy="-79" r="8" fill="${c}"/><path d="M24 -84H45M28 -85V-93H41V-85" stroke="${c}" stroke-width="3.6" fill="${c}"/><path d="M46 -36H60V-20H46Z" fill="${c}"/><path d="M50 -36V-40H56V-36" fill="none" stroke="${c}" stroke-width="2.4"/>`;
  const THINGS = {
    treeleft: (c) => `<g transform="scale(-1 1)">${tree(c)}</g>`, treeright: tree,
    stones2: (c) => stone(-21, 84, 27, 3, c) + stone(20, 60, 25, -2, c),
    stones3: (c) => stone(-35, 56, 25, 3, c) + stone(0, 90, 27, 0, c) + stone(35, 66, 24, -3, c),
    crowhat: (c) => crow(c) + `<path d="M-25 -102Q0 -97 25 -102Q22 -107 11 -106L8 -123Q0 -127 -8 -123L-11 -106Q-22 -107 -25 -102Z" fill="${c}"/>`,
    crowbare: (c) => crow(c) + `<path d="M-6 -106L-10 -114M0 -107V-117M6 -106L11 -113" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`,
    platempty: plat, platwho: (c, l) => plat(c, l) + waits(c),
    crown: (c, l) => `<path d="M-4 0V-112H4V0Z" fill="${c}"/><path d="M4 -112H46V-99H4Z" fill="${l}" stroke="${c}" stroke-width="3" transform="rotate(${l === '#5fd08a' ? -34 : 0} 4 -106)"/><circle cx="-11" cy="-105" r="7.5" fill="${l}" stroke="${c}" stroke-width="3"/><circle cy="-62" r="20" fill="${PAPER}" stroke="${c}" stroke-width="4"/>${A.glyph('crown', -13, -75, 26, INK)}`,
  };
  const pipe = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-5 16V2H5V16ZM-8 0V-12Q-8 -19 0 -19T8 -12V0Z" fill="${c}"/><path d="M-8 -5H8" stroke="${PAPER}" stroke-width="2.6"/><path d="M-13 -12L-22 -16M-13 -4H-23M13 -12L22 -16M13 -4H23" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/></g>`;
  /** The three plates: shut, half and full. The same three are on the regulator and in the book. */
  const plate = (x, y, r, n) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${n === 2 ? INK : PAPER}"/>` + (n === 1 ? `<path d="M${x} ${y - r}A${r} ${r} 0 0 0 ${x} ${y + r}Z" fill="${INK}"/>` : '') + `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${INK}" stroke-width="${(r / 5).toFixed(1)}"/>`;

  /* ---------- the regulator, and the window over it ---------- */
  const wheels = (list, c) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${NIGHT}" stroke="${c}" stroke-width="2.6"/><circle cx="${x}" cy="${y}" r="2" fill="${c}"/>`).join('');
  const engine = `<g fill="${NIGHT}"><path d="M-58 -10V-54H-24V-10Z"/><path d="M-62 -58H-20V-52H-62Z"/><path d="M-24 -14V-42Q-24 -45 -20 -45H34Q42 -45 42 -30T34 -14Z"/><path d="M-8 -44Q-8 -54 0 -54T8 -44ZM22 -44L20 -64H36L33 -44Z"/><path d="M-60 -14H46L56 -4H-60Z"/></g>
    <path d="M-62 -58H-20M-20 -45H-9M-7 -47Q-6 -54 0 -54T7 -47M9 -45H21M34 -45Q41 -44 42 -32M19 -64H37M46 -14L56 -4" fill="none" stroke="#ffb98a" stroke-width="2"/><rect x="-52" y="-48" width="20" height="17" rx="2" fill="#ff9a4e"/><rect x="-52" y="-40" width="20" height="9" rx="2" fill="#ffd27a"/><path d="M-20 -30H38M10 -44V-15" stroke="#8a5040" stroke-width="2"/><circle cx="43" cy="-34" r="4.500" fill="#fff0c0"/>
    ${wheels([[-44, -7, 8], [-16, -8, 10], [8, -8, 10], [32, -8, 10]], '#c98a5c')}<path data-p="rod" d="M-16 -8H32" stroke="#ffe2b8" stroke-width="3"/>`;
  const coach = `<path d="M-66 -10V-50Q-66 -54 -62 -54H42Q46 -54 46 -50V-10Z" fill="${NIGHT}"/><path d="M-66 -28H46V-16H-66Z" fill="#6a2440"/><path d="M-68 -52Q-10 -64 48 -52Z" fill="${NIGHT}"/><path d="M-68 -52Q-10 -64 48 -52" fill="none" stroke="#ffb98a" stroke-width="2"/>${[-54, -30, -6, 18].map((x) => `<rect x="${x}" y="-46" width="16" height="15" rx="2" fill="#ffd27a"/>`).join('')}${wheels([[-46, -6, 7], [26, -6, 7]], '#a8764a')}`;
  const MIST = '#c09cc4', IRON = fade('mn-iron', [0, '#5a3654'], [0.66, '#3a2040'], [1, '#22122e']);
  function windowAndRegulator(p) {
    let b = `<defs>${IRON}${fade('mn-sky', [0, '#12164a'], [0.46, '#463480'], [0.78, '#a4628e'], [1, '#eca092'])}${across('mn-beam', [0, '#fff0c0', 0.5], [1, '#fff0c0', 0])}${glow('mn-moon', '#ffe9b8', 0.5)}</defs><rect width="${W}" height="${H}" rx="12" fill="url(#mn-iron)"/><clipPath id="mn-win"><rect x="12" y="12" width="396" height="252" rx="8"/></clipPath>`
      + `<linearGradient id="mn-fog" gradientUnits="userSpaceOnUse" x1="${EX + 30}" y1="0" x2="${EX + 84}" y2="0"><stop offset="0" stop-color="${MIST}" stop-opacity="0"/><stop offset="1" stop-color="${MIST}"/></linearGradient>`
      + ['#120c28', '#ffd0b0'].map((c, i) => `<linearGradient id="mn-g${i}" data-p="g${i}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="26" y2="0"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>`).join('')
      + `<linearGradient id="mn-far" x1="0" y1="0" x2="1" y2="0"><stop offset=".55" stop-color="${MIST}" stop-opacity="0"/><stop offset="1" stop-color="${MIST}"/></linearGradient>`;
    b += `<g clip-path="url(#mn-win)"><rect x="12" y="12" width="396" height="252" fill="url(#mn-sky)"/><circle cx="318" cy="54" r="54" fill="url(#mn-moon)"/><path d="M326 36A20 20 0 1 0 326 72A16 16 0 1 1 326 36Z" fill="#ffefc8"/>`
      + stars(18, 20, 20, 380, 100, 11);
    b += `<path data-p="hills" d="M0 214V170Q60 140 120 168T260 160T420 172T560 158T700 170T840 160V214Z" fill="#5a4490"/>`;
    // the things, and the ground, which is one long drawing pulled along under the engine
    b += `<g data-p="world">` + p.road.map((id, i) => `<g data-p="t${i}" transform="translate(${at(i) * S} ${(-height(p, at(i)) * S).toFixed(1)})">${THINGS[id](NIGHT, id === 'crown' ? RED : '#ffe2a0')}</g>`).join('');
    const end = at(p.road.length) + 60; let d = `M-400 ${-height(p, 0) * S}`;
    for (let x = 0; x <= end; x += 4) d += `L${x * S} ${(-height(p, x) * S).toFixed(1)}`;
    b += `<path d="${d}V420H-400Z" fill="url(#mn-g0)"/><path d="${d}" fill="none" stroke="url(#mn-g1)" stroke-width="2.4"/></g>`;
    b += `<path data-p="fog" d="M${EX + 30} ${GY + 2}q30 -12 62 -5t62 -3t62 2t62 -2t62 2V310H${EX + 30}Z" fill="url(#mn-fog)"/><rect x="12" y="12" width="396" height="252" fill="url(#mn-far)"/>`;
    b += [0, 1, 2, 3, 4].map((i) => `<ellipse data-p="s${i}" rx="8" ry="6" fill="#ecd4e2" opacity="0"/>`).join('') + `<ellipse data-p="blow" rx="26" ry="13" fill="#fff" opacity="0"/>`;
    b += `<g data-p="coach">${coach}</g><g data-p="engine"><path d="M46 -34L212 -70V2Z" fill="url(#mn-beam)"/>${engine}<g data-p="sparks" opacity="0">${[[-30, 3], [4, 5], [26, 2]].map(([x, y]) => `<path d="M${x} ${y}l-16 -7M${x - 2} ${y}l-20 0M${x} ${y}l-13 5" stroke="#ffd27a" stroke-width="2.6"/>`).join('')}</g></g></g>`;
    b += `<rect x="12" y="12" width="396" height="252" rx="8" fill="none" stroke="${EDGE}" stroke-width="5"/><rect x="7" y="7" width="406" height="262" rx="11" fill="none" stroke="#a85a48" stroke-width="5"/><path d="M18 4.500H402Q415.500 4.500 415.500 18V256" fill="none" stroke="${LIT}" stroke-width="2.400"/>`;
    // the regulator: a lever that swings across three plates
    b += `<path d="M40 398Q210 292 380 398" fill="none" stroke="${EDGE}" stroke-width="28"/><path d="M40 398Q210 292 380 398" fill="none" stroke="#8a5f2c" stroke-width="20"/><path d="M40 391Q210 285 380 391" fill="none" stroke="#ffe2a4" stroke-width="3"/><g data-p="lever" style="transform-origin:210px 520px;transition:transform .16s"><path d="M210 420V342" stroke="${EDGE}" stroke-width="20" stroke-linecap="round"/><path d="M210 420V342" stroke="#8a7a9c" stroke-width="13" stroke-linecap="round"/><path d="M206.500 420V350" stroke="#f0e4f4" stroke-width="3"/><circle cx="210" cy="342" r="19" fill="${EDGE}"/><circle cx="210" cy="342" r="16" fill="${RED}"/><path d="M200 338a11 11 0 0 1 10 -7" stroke="#ffc0a8" stroke-width="3.600" fill="none" stroke-linecap="round"/></g>` + dots([[18, 288], [402, 288], [18, 384], [402, 384], [147, 288], [273, 288]], 3.4, EDGE);
    [[84, 316], [210, 300], [336, 316]].forEach(([x, y], n) => { b += `<g data-do="lever:${n}"><rect x="${x - 62}" y="272" width="124" height="124" fill="#000" opacity="0"/><rect data-p="lit${n}" x="${x - 37}" y="${y - 34}" width="73" height="67" rx="12" fill="#ffd36a" opacity="0"/><rect x="${x - 29}" y="${y - 22}" width="62" height="52" fill="${EDGE}" opacity=".6"/>${slab(rect(x - 29, y - 25, 58, 50), -2, -3, '#fffdf2', PAPER)}${plate(x, y, 17, n)}</g>`; });
    return A.svg(W, H, b);
  }

  /* ---------- the road book, the cord, and the door behind you ---------- */
  const CELL = [98, 126], cellOf = (i) => [14 + (i % 4) * CELL[0], 64 + Math.floor(i / 4) * CELL[1]];
  /** The line in the book: level from x0 to x1, and then what it does, with an arrow on the end of it. */
  const line = (x0, x1, y, way, len = 27) => { const ex = x1 + len, ey = y - way * len, a = Math.atan2(ey - y, len), head = (d) => `${(ex - 11 * Math.cos(a + d)).toFixed(1)} ${(ey - 11 * Math.sin(a + d)).toFixed(1)}`; return `<path d="M${x0} ${y}H${x1}L${ex} ${ey}M${head(0.6)}L${ex} ${ey}L${head(-0.6)}" fill="none" stroke="${INK}" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>`; };
  function bookAndCord(p) {
    let b = `<defs>${IRON}${across('mn-pl', [0, '#fffaec'], [0.9, '#f4e4c4'], [1, '#c9ae88'])}${across('mn-pr', [0, '#d8c098'], [0.12, '#f7ead0'], [1, '#fdf4de'])}${glow('mn-lamp', '#ffd08a', 0.95)}${fade('mn-hall', [0, '#7d2f4a'], [1, '#2a0f28'])}</defs><rect width="${W}" height="${H}" rx="12" fill="url(#mn-iron)"/>` + face(rect(5, 9, 412, 311), EDGE, 'opacity=".55"') + slab(rect(8, 8, 404, 306), 3, 4, '#d8b890', '#a03c4c') + face(rect(12, 11, 198, 300), 'url(#mn-pl)') + face(rect(210, 11, 198, 300), 'url(#mn-pr)') + inkline('M210 11V311', '#a88a68', 2.4);
    // what each kind of ground wants
    [[66, 1, 2], [194, 0, 1], [322, -1, 0]].forEach(([x, way, n]) => { b += `${line(x - 34, x - 18, 35 + way * 12, way, 25)}${plate(x + 34, 35, 13, n)}`; });
    b += inkline('M22 60H200M220 60H398', '#c9a86a', 2.6);
    p.book.filter((e) => e.id !== 'crown').forEach((e, i) => {
      const [x, y] = cellOf(i);
      b += `<g transform="translate(${x + 35} ${y + 92}) scale(.68)">${THINGS[e.id](INK, PAPER)}</g>${line(x + 4, x + 66, y + 93, e.way)}${e.whistle ? pipe(x + 80, y + 24, 0.8, RED) : ''}<path data-p="done-${e.id}" d="M${x + 8} ${y + 50}l14 16l30 -40" fill="none" stroke="${RED}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>`;
    });
    // the junction, which is always last
    const J = p.book.find((e) => e.id === 'crown');
    b += face(rect(6, 326, 152, 70), EDGE, 'opacity=".55"') + slab(rect(8, 326, 144, 64), 3, 4, '#d8b890', PAPER) + `<g transform="translate(42 384) scale(.48)">${THINGS.crown(INK, RED)}</g>${line(20, 78, 384, J.way, 26)}${pipe(130, 366, 0.72, RED)}`;
    // the glass in the door behind you, and the corridor of the sleeping car in it
    b += `<clipPath id="mn-door"><rect x="164" y="326" width="92" height="64" rx="5"/></clipPath><g clip-path="url(#mn-door)"><rect x="164" y="326" width="92" height="64" fill="url(#mn-hall)"/><path d="M164 326H256L228 341H192Z" fill="#3a1730"/><path d="M164 390H256L226 380H194Z" fill="#b8485e"/><path d="M194 341H226V380H194Z" fill="#1c0a1e"/><path d="M194 341H226M194 341L164 326M226 341L256 326M194 380L164 390M226 380L256 390" stroke="#ffb98a" stroke-width="1.600" opacity=".7"/>${[[176, 1], [244, 1], [187, 0.55], [233, 0.55]].map(([x, k]) => `<circle cx="${x}" cy="${n1(350 + k * 3)}" r="${n1(k * 22)}" fill="url(#mn-lamp)"/><circle cx="${x}" cy="${n1(350 + k * 3)}" r="${n1(k * 3.6)}" fill="#fff0c8"/>`).join('')}`
      + `<g data-p="him"><ellipse cy="-12" rx="34" ry="34" fill="url(#mn-lamp)"/><path d="M-12 12L-10 -18Q-10 -26 0 -27Q10 -26 10 -18L12 12Z" fill="#0d0814"/><path d="M9.500 -20Q10 -10 12 12" fill="none" stroke="#ffb98a" stroke-width="1.500"/><ellipse cy="-32" rx="5.200" ry="6.400" fill="#0d0814"/><path d="M-7 -37L-8 -48H8L7 -37Z" fill="#0d0814"/><path d="M-9 -36.500H9" stroke="#0d0814" stroke-width="2.600"/><path d="M-7 -39H7" stroke="${BRASS}" stroke-width="1.800"/><circle cx="-2.300" cy="-32.500" r="1.700" fill="#fff0c8"/><circle cx="2.300" cy="-32.500" r="1.700" fill="#fff0c8"/><path d="M0 -21V6" stroke="${BRASS}" stroke-width="1.600" stroke-dasharray="1.6 4.4"/><path d="M-11 -6V-1M11 -8V-3" stroke="#f2eadb" stroke-width="4.200" stroke-linecap="round"/><path d="M8.500 0H14.500V8H8.500Z" fill="#fff0c8" stroke="#0d0814" stroke-width="1.400"/></g></g><rect x="164" y="326" width="92" height="64" rx="5" fill="none" stroke="${EDGE}" stroke-width="7"/><rect x="164" y="326" width="92" height="64" rx="5" fill="none" stroke="#a85a48" stroke-width="4"/><path d="M168 323.500H258.500V386" fill="none" stroke="${LIT}" stroke-width="2"/>`;
    // the cord
    b += slab(rect(267, 327, 142, 62), 3, -3, LIT, '#4c2c46') + dots([[276, 336], [400, 336], [276, 380], [400, 380]], 2.6, EDGE) + `<g data-p="puff" opacity="0"><ellipse cx="300" cy="330" rx="24" ry="10" fill="#fff"/><ellipse cx="320" cy="320" rx="15" ry="7" fill="#fff"/></g>${pipe(301, 361, 1.25, EDGE)}${pipe(300, 360, 1.25, BRASS)}<g data-p="cord" style="transition:transform .1s"><path d="M364 326V350" stroke="${EDGE}" stroke-width="7"/><path d="M364 326V350" stroke="#e8d3a0" stroke-width="4"/><rect x="334" y="346" width="62" height="24" rx="12" fill="${EDGE}"/><rect x="337" y="349" width="56" height="18" rx="9" fill="${RED}"/><path d="M345 354H384" stroke="#ffb09a" stroke-width="3" stroke-linecap="round"/></g><rect data-do="whistle" x="262" y="318" width="156" height="80" fill="#000" opacity="0"/>`;
    return A.svg(W, H, b);
  }
  const HIM = [[210, 372, 0.34], [210, 376, 0.62], [208, 386, 1.05]];

  PAIR.add('midnight/whistle', {
    // the regulator: g, where the lever is; x and v, how far along and how fast; on, whether she has been started; i, how many things are behind her
    //   ps and ok: when she drew level with the next one, and whether the lever was right; bk and to: braking (1) or backing up (2), and to where
    //   n: mistakes since he was last in the cab; ev and kind: the last thing that happened
    // the book: w and t, how many times the cord has been pulled, and when it last was
    fresh: () => ({ g: 0, x: 0, v: 0, on: 0, i: 0, ps: 0, ok: 0, bk: 0, to: 0, n: 0, ev: 0, kind: '', top: 0, w: 0, t: 0 }),
    clean: (end, r) => ({ g: PAIR.int(r.g, 0, 2), x: PAIR.num(r.x, 0, 9999), v: PAIR.num(r.v, -40, 40), on: PAIR.int(r.on, 0, 1), i: PAIR.int(r.i, 0, 6), ps: PAIR.num(r.ps), ok: PAIR.int(r.ok, 0, 1), bk: PAIR.int(r.bk, 0, 2), to: PAIR.num(r.to, 0, 9999),
      n: PAIR.int(r.n, 0, LIVES), ev: PAIR.int(r.ev, 0, 9999), kind: SAYS[r.kind] || r.kind === 'home' || r.kind === 'past' ? r.kind : '', top: PAIR.num(r.top), w: PAIR.int(r.w, 0, 9999), t: PAIR.num(r.t) }),

    do(name, arg, v) {
      const me = v.me;
      if (name === 'lever' && !me.bk && me.kind !== 'home') { me.g = PAIR.int(arg, 0, 2); if (me.g) me.on = 1; }
      if (name === 'whistle') { me.w++; me.t = v.now; quiet(() => SOUND.play('whistle', { near: true, at: 0, far: 0 })); }
    },
    keyEnd: (k) => (k === 'space' ? 'loco-book' : 'loco-regulator'),
    key(k, v) { if (k === 'space') this.do('whistle', '', v); else if (k === 'left' || k === 'right') this.do('lever', v.me.g + (k === 'left' ? -1 : 1), v); },

    tick(v, dt) {
      const me = v.me, p = v.o.puzzle;
      const move = (want, k) => { me.v += (want - me.v) * Math.min(1, k * dt); me.x = Math.round((me.x + me.v * dt) * 100) / 100; me.v = Math.round(me.v * 100) / 100; };
      if (me.kind === 'home') { move(17, 1.4); if (v.now - me.top > 1900) v.solve(); return; }
      if (me.bk === 1) { move(0, 4.5); if (me.v < 0.6) me.bk = 2; return; }
      if (me.bk === 2) { move(-16, 5); if (me.x <= me.to) { me.x = me.to; me.v = 0; me.bk = 0; } return; }
      if (!me.on) return;
      const rise = height(p, me.x + 4) - height(p, me.x - 4), want = rise > 0.5 ? Math.max(4, WAY[me.g] - 4) : rise < -0.5 ? WAY[me.g] + 8 : WAY[me.g];
      move(want, want < me.v ? 0.32 : 0.95);
      const due = p.road[me.i], entry = p.book.find((e) => e.id === due);
      if (!me.ps) { if (me.x >= at(me.i)) me.ps = v.now; else return; }
      const since = v.now - me.ps, stop = (kind) => {
        me.n++; me.ev++; me.kind = kind; me.ps = me.ok = me.g = me.on = 0; me.bk = 1; me.to = at(me.i) - 38;
        if (me.n >= LIVES) { me.kind = 'caught'; me.n = me.i = me.x = me.v = me.bk = 0; }
        v.wrong(SAYS[me.kind].replace(/\.$/, ''));
      };
      if (!me.ok) { if (since < 300) return; if (me.g !== entry.way + 1) return stop(entry.way > 0 ? 'up' : entry.way < 0 ? 'down' : me.g ? 'fast' : 'slow'); me.ok = 1; }
      if (entry.whistle && !(v.them.t >= me.ps - EARLY && v.them.t <= me.ps + LATE)) { if (since > (v.alone ? LATE + 200 : 2300)) stop('quiet'); return; }
      me.i++; me.ps = me.ok = 0; me.ev++; me.kind = 'past';
      if (me.i >= p.road.length) { me.i = p.road.length - 1; me.kind = 'home'; me.top = v.now; }
    },

    draw: (end, v) => (end === 'loco-regulator' ? windowAndRegulator(v.o.puzzle) : bookAndCord(v.o.puzzle)),

    paint(root, v) {
      const lead = v.first ? v.me : v.them, book = v.first ? v.them : v.me, part = (n) => root.querySelector(`[data-p="${n}"]`), p = v.o.puzzle, home = lead.kind === 'home';
      if (v.first) {
        part('lever').style.transform = `rotate(${(lead.g - 1) * 32}deg)`;
        [0, 1, 2].forEach((n) => part('lit' + n).setAttribute('opacity', lead.g === n ? 0.85 : 0));
        if (root._home !== home) { root._home = home; const last = part('t' + (p.road.length - 1)); last.innerHTML = THINGS.crown(NIGHT, home ? '#5fd08a' : RED); }
        if (root._w != null && book.w > root._w) { root._blow = performance.now(); if (!v.alone) quiet(() => SOUND.play('whistle', { near: true, at: 0, far: 0.55 })); }
        root._w = book.w;
      } else {
        p.book.forEach((e) => { const d = part('done-' + e.id), k = p.road.indexOf(e.id); if (d) d.setAttribute('opacity', k >= 0 && k < lead.i ? 0.8 : 0); });
        const [x, y, s] = HIM[Math.min(lead.n, 2)]; part('him').setAttribute('transform', `translate(${x} ${y}) scale(${s})`);
        if (root._w != null && book.w > root._w) {
          const c = part('cord'), u = part('puff'); c.style.transform = 'translate(0,11px)'; setTimeout(() => { c.style.transform = ''; }, 260);
          if (u.animate) u.animate([{ opacity: 0.9 }, { opacity: 0 }], { duration: 1100 });
        }
        root._w = book.w;
      }
      if (root._ev != null && root._ev !== lead.ev && (!v.alone || v.first)) {
        if (SAYS[lead.kind]) {
          if (!v.first) v.say(SAYS[lead.kind].replace(/\.$/, ''), true);
          quiet(() => SOUND.play('brakes', { near: true, at: 0, far: v.first ? 0.05 : 0.5, gain: 0.8 }));
          setTimeout(() => quiet(() => SOUND.it(lead.kind === 'caught' ? 1 : 0.3 + 0.3 * lead.n, { near: true })), 700);
        } else v.say('');
      }
      if (root._ev != null && root._ev !== lead.ev && lead.kind === 'caught' && root.animate) root.animate([{ opacity: 1 }, { opacity: 0.04, offset: 0.2 }, { opacity: 0.04, offset: 0.7 }, { opacity: 1 }], { duration: 2200 });
      root._ev = lead.ev;
    },

    /** The world goes by: thirty times a second, between one tick and the next. */
    frame(root, v, t) {
      if (!v.first) return;
      const me = v.me, p = v.o.puzzle, q = root._q || (root._q = Object.fromEntries([...root.querySelectorAll('[data-p]')].map((e) => [e.dataset.p, e]))), dt = Math.min(0.1, (t - (root._t || t)) / 1000), set = (n, k, x) => q[n].setAttribute(k, x);
      root._t = t;
      if (root._x == null || Math.abs(root._x - me.x) > 14) root._x = me.x;
      root._x += me.v * dt; root._x += (me.x - root._x) * Math.min(1, dt * 4);
      const x = root._x, h = height(p, x), back = x - 36;
      set('world', 'transform', `translate(${(EX - x * S).toFixed(1)} ${(GY + h * S).toFixed(1)})`);
      const lift = (h - height(p, at(Math.min(me.i, p.road.length - 1)))) * S;             // the fog lies about the foot of whatever is next, uphill or down
      root._fog = root._fog == null ? lift : root._fog + (lift - root._fog) * Math.min(1, dt * 2.2); set('fog', 'transform', `translate(0 ${root._fog.toFixed(1)})`);
      [0, 1].forEach((i) => { set('g' + i, 'x1', (x * S + 34).toFixed(1)); set('g' + i, 'x2', (x * S + 66).toFixed(1)); });
      set('hills', 'transform', `translate(${(-((x * 0.5) % 280)).toFixed(1)} ${(h * 0.7).toFixed(1)})`);
      set('engine', 'transform', `translate(${EX} ${GY + (me.v > 1 ? Math.sin(t / 90) * 0.5 : 0)}) rotate(${lean(p, x).toFixed(1)})`);
      set('coach', 'transform', `translate(${EX - 108} ${(GY + (h - height(p, back)) * S).toFixed(1)}) rotate(${lean(p, back).toFixed(1)})`);
      const turn = x / 3.2; q.rod.setAttribute('transform', `translate(${(Math.cos(turn) * 4).toFixed(1)} ${(Math.sin(turn) * 4).toFixed(1)})`);
      p.road.forEach((id, i) => { const off = at(i) - x, o = off > 104 || off < -60 ? 0 : off > 78 ? 1 - (off - 78) / 26 : 1; if (q['t' + i]._o !== o) { q['t' + i]._o = o; set('t' + i, 'opacity', o.toFixed(2)); } });
      const push = me.g === 2 ? 1 : me.g ? 0.65 : 0.25, a0 = lean(p, x) * Math.PI / 180, cx = EX + 28 * Math.cos(a0) + 62 * Math.sin(a0), cy = GY + 28 * Math.sin(a0) - 62 * Math.cos(a0);
      for (let i = 0; i < 5; i++) { const a = (t / 1500 + i / 5) % 1, e = 's' + i; set(e, 'cx', (cx - a * (24 + 9 * Math.max(0, me.v))).toFixed(1)); set(e, 'cy', (cy - 8 - a * 34).toFixed(1)); set(e, 'rx', (6 + a * 20).toFixed(1)); set(e, 'ry', (5 + a * 11).toFixed(1)); set(e, 'opacity', ((1 - a) * 0.75 * push).toFixed(2)); }
      const since = (t - (root._blow || -9e9)) / 1300; set('blow', 'opacity', since < 1 ? ((1 - since) * 0.9).toFixed(2) : 0);
      if (since < 1) { set('blow', 'cx', (cx - 22 - since * 34).toFixed(1)); set('blow', 'cy', (cy - 12 - since * 26).toFixed(1)); }
      set('sparks', 'opacity', me.bk === 1 ? 0.5 + Math.random() * 0.5 : 0);
      // four beats to a turn of the wheels, and harder with the regulator open
      const beat = Math.floor(x / 4.4); if (beat !== root._beat) { if (root._beat != null && me.v > 0.5) quiet(() => SOUND.chuff(push)); root._beat = beat; }
    },
    at, height, THINGS, SAYS, EARLY, LATE, LIVES,        // for the tests
  });
})();
