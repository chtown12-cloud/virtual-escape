/* ============================================================
   SCENARIO: THE MIDNIGHT SPECIAL (1927 ghost train)
   The overnight express stopped at a station that isn't on the
   line. The other passengers are gone. The Conductor still walks
   the corridor, punching tickets nobody bought. Get to the engine
   and make the junction before he reaches you.

   Built on the reset grammar (see PUZZLES.md): locks that look like locks,
   and whatever opens them somewhere else in the room. Each object carries
   its own art into the room as `sprite`; the backdrops below are only the
   place.
   ============================================================ */
(function(){
const SCENES={};

const { n1, some, seeded, rect, arc, line, face, side, slab, fade, across, glow, surge, lit, dots, inkline, planks, bricks, plates, truss, ridge, bend, crowns, stars, hall, boards } = ART.paint;
/* ---------- what the train is made of, and who works on it ---------- */
const DARK = '#0a0a16', LAMP = '#ffc56a', LIT = '#eab077', SEAM = '#1d0f16', GILT = '#d9a94e', CREAM = '#f3e6c6', GLOVE = '#f2eadb', COAT = '#0d0814';
/** A door in the end wall of a car, which runs away from you: (u, v) is how far along it and how far down.
    (x0, x1) is where it stands, `up` and `down` how far it reaches either side of your eyes; (ox, oy) is where the drawing starts. */
const endDoor = (x0, x1, up, down, ox = 0, oy = 0) => {
  const p = (u, v) => { const x = x0 + (x1 - x0) * u, k = (x - 800) / 600, t = 400 - up * k; return [x - ox, t + (400 + down * k - t) * v - oy]; };
  return { p, q: (u, v, U, V) => [p(u, v), p(U, v), p(U, V), p(u, V)] };
};
/** A hand lamp: (x, y) is where it hangs from. */
const lantern = (x, y, s, id, c = COAT) => `<g transform="translate(${x} ${y}) scale(${s})">${id ? `<circle class="warm" cy="46" r="150" fill="url(#${id})"/>` : ''}<path d="M0 -4V14M-12 28Q0 6 12 28" fill="none" stroke="${GILT}" stroke-width="4"/><path d="M-15 28H15V74H-15Z" fill="#fff0c0"/><path d="M-18 24H18V33H-18ZM-18 69H18V80H-18Z" fill="${c}"/><path d="M0 34V69" stroke="${LAMP}" stroke-width="7"/></g>`;
/** A white glove closed over the edge of something: (x, y) is the middle of the knuckles, `a` the way it lies. */
const grip = (x, y, s, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M-22 4Q-26 -14 -12 -17Q8 -22 18 -12Q26 -2 19 8L17 17Q10 22 6 17Q1 23 -4 18Q-10 23 -14 17Q-22 16 -22 4Z" fill="${GLOVE}"/><path d="M-5 17L-6 3M6 17L5 2M17 14L14 2" stroke="#b9a8b8" stroke-width="2.600" stroke-linecap="round" fill="none"/></g>`;
/** The Conductor. (x, y) is the floor he stands on and `h` how tall he is. A coat, a cap, two white gloves and whatever his spectacles are reflecting. */
const him = (x, y, h, o = {}) => {
  const { c = COAT, rim = '', flip = 1, lamp = '', eyes = 0.95, punch = 0, wind = 0, arms = 1, flat = 0 } = o, k = (h / 400).toFixed(4), white = flat ? c : GLOVE, gold = flat ? c : GILT;
  return `<g transform="translate(${x} ${y}) scale(${flip < 0 ? '-' : ''}${k} ${k})"><path d="M-46 0Q-44 -14 -20 -18H-4V0ZM4 0V-18H20Q44 -14 46 0Z" fill="${c}"/><path d="M-30 -314Q-58 -306 -60 -262L-45 -178L${-68 - wind} -${18 + wind * 0.5}Q-30 -6 0 -12Q34 -4 ${66 - wind * 0.3} -18L45 -178L60 -262Q58 -306 30 -314Q0 -324 -30 -314Z" fill="${c}"/>`
    + `<path d="M-13 -304V-332H13V-304Z" fill="${c}"/><path d="M-15 -313L0 -297L15 -313L11 -318L0 -308L-11 -318Z" fill="${white}" opacity=".85"/><path d="M-23 -350Q-25 -318 0 -311Q25 -318 23 -350Q22 -374 0 -374Q-22 -374 -23 -350Z" fill="${c}"/><path d="M-27 -362L-31 -398Q0 -409 31 -398L27 -362Z" fill="${c}"/><path d="M-32 -364Q0 -353 36 -361L31 -352Q0 -344 -29 -355Z" fill="${c}"/><path d="M-27 -367H27" stroke="${gold}" stroke-width="5"/><circle cy="-383" r="5.500" fill="${gold}"/>`
    + `<path d="M0 -286h.01M0 -262h.01M0 -238h.01M0 -214h.01M0 -190h.01" stroke="${gold}" stroke-width="8.500" stroke-linecap="round"/>`
    + (rim ? `<path d="M31 -398L27 -366M23 -346Q24 -322 6 -312M30 -314Q58 -306 60 -262L45 -178L${66 - wind * 0.3} -18" fill="none" stroke="${rim}" stroke-width="4"/>` : '')
    + (eyes ? `<g fill="#ffe9b0" opacity="${eyes}"><circle cx="-9" cy="-339" r="5.800"/><circle cx="9" cy="-339" r="5.800"/><path d="M-4 -341h8v2.600h-8z"/></g>` : '')
    + (arms ? `<path d="M-50 -288Q-78 -236 -66 -164" fill="none" stroke="${c}" stroke-width="27" stroke-linecap="round"/>${lamp ? lantern(-64, -138, 1, lamp, c) : ''}<path d="M-77 -160Q-80 -134 -64 -132Q-50 -134 -53 -160Z" fill="${white}"/>` : '')
    + (!arms ? '' : punch ? `<path d="M50 -288Q92 -262 72 -214Q64 -196 46 -196" fill="none" stroke="${c}" stroke-width="27" stroke-linecap="round"/><path d="M28 -184L4 -222M36 -186L18 -230" stroke="#a9a4b4" stroke-width="7" stroke-linecap="round"/><path d="M4 -222L-4 -244Q4 -256 18 -248L18 -230Z" fill="#a9a4b4"/><path d="M52 -210Q26 -214 22 -194Q24 -176 50 -180Z" fill="${white}"/>` : `<path d="M50 -288Q78 -236 66 -164" fill="none" stroke="${c}" stroke-width="27" stroke-linecap="round"/><path d="M53 -160Q50 -134 64 -132Q80 -134 77 -160Z" fill="${white}"/>`) + '</g>';
};

const HATS = { top: 'M-31 -254Q0 -246 31 -254V-261H21L23 -312Q0 -318 -23 -312L-21 -261H-31Z', cloche: 'M-25 -232Q-31 -276 2 -278Q34 -274 27 -240Q31 -236 34 -230Q8 -250 -25 -232Z', bowler: 'M-33 -254Q0 -246 33 -254Q34 -261 24 -260Q25 -288 0 -288T-24 -260Q-34 -261 -33 -254Z', plume: 'M-20 -246Q-22 -268 0 -269T20 -246Q18 -258 0 -258T-20 -246ZM12 -262Q14 -304 42 -312Q40 -280 18 -258Z' };
/** One of the other passengers: when the vestibule clock strikes, they all get up. */
const guest = (x, y, h, hat, s = 1, fill = 'md-g') => { const lady = hat === 'cloche' || hat === 'plume', body = lady ? 'M-40 0Q-34 -70 -30 -112Q-26 -146 -34 -174Q-30 -194 -9 -201L-8 -222H8L9 -201Q30 -194 34 -174Q26 -146 30 -112Q34 -70 40 0Z' : 'M-40 0L-42 -110Q-54 -160 -46 -182Q-36 -198 -10 -204L-9 -222H9L10 -204Q36 -198 46 -182Q54 -160 42 -110L40 0Z';
  return `<g transform="translate(${x} ${y}) scale(${(h / 300 * s).toFixed(3)} ${(h / 300).toFixed(3)})"><path d="${body}" fill="url(#${fill})"/><path d="${lady ? 'M-16 -196Q0 -120 16 -196' : 'M-15 -202L0 -160L15 -202M0 -160V-112'}" fill="none" stroke="#1a585a" stroke-width="3" ${lady ? 'stroke-dasharray=".1 7" stroke-linecap="round" ' : ''}opacity=".7"/><path d="M-17 -240Q-17 -263 0 -263T17 -240Q17 -222 0 -211Q-17 -222 -17 -240Z" fill="#dcfff4" opacity=".92"/><path d="${HATS[hat]}" fill="#f2fffa"/><path d="M-11 -240Q-7 -245 -3 -240Q-4 -232 -7 -232T-11 -240ZM3 -240Q7 -245 11 -240Q10 -232 7 -232T3 -240Z" fill="#0e3042"/></g>`; };
/** The footplate in the pieces its ending needs: what is out of the side of it, the poles going by, the signal, and him. */
const CAB = { along: (z) => [333 - 219.6 / z, 322.4 + 36 / z, 180 / z] };        // where the pole z poles down the line has its foot, and how high it is

/* ---------- Room 1: The Baggage Car ---------- */
SCENES.baggage = () => {
  const H = hall(-20, 62, 1452, 640), r = seeded(9);
  let b = `<defs>${fade('mb-w', [0, '#3a1f26'], [0.3, '#7d4a35'], [0.7, '#6a3c30'], [1, '#33191f'])}${fade('mb-f', [0, '#94603f'], [0.3, '#5a3431'], [0.72, '#1f111c'], [1, DARK])}${across('mb-e', [0, '#8a563a'], [1, '#3b2027'])}${fade('mb-s', [0, '#11143a'], [0.42, '#35296f'], [0.74, '#85508f'], [1, '#e59a92'])}${fade('mb-v', [0, '#7b4f8c'], [0.5, '#3a2a63'], [1, '#141233'])}${fade('mb-d', [0, '#a5673f'], [0.5, '#6a3d2c'], [1, '#331a1d'])}`
    + `${glow('mb-l', LAMP, 0.75)}${glow('mb-m', '#fff0cb', 0.6)}${glow('mb-h', '#ffcf7a', 0.95)}${across('mb-b', [0, '#ffe9b0', 0], [1, '#ffe9b0', 0.6])}${fade('mb-n', [0, '#a99cf0', 0.42], [1, '#a99cf0', 0])}<clipPath id="mb-c"><path d="M64 118H404V640H64Z"/></clipPath></defs>`;
  // the side of the van: matchboard, and the frame it is nailed to
  b += face(rect(-20, 62, 1472, 578), 'url(#mb-w)') + planks(404, 62, 1048, 578, { n: 27, seam: SEAM, joints: 0, sw: 2.6, a: 0.62 });
  b += some(12, () => `<path d="M${n1(404 + Math.floor(r() * 27) * 38.8)} 62h38.800V640h-38.800z" fill="${r() > 0.5 ? '#c98a5c' : SEAM}" opacity=".1"/>`);
  b += `<circle class="warm" cx="966" cy="170" r="600" fill="url(#mb-l)" opacity=".62"/>`;
  // the roof, bent over it on ribs
  b += face([[0, 0], [1600, 0], [1600, -17], [1452, 62], [0, 62]], '#26131f') + inkline(some(5, (i) => `M0 ${n1(10 + i * 11)}H${1590 - i * 20}`), '#160b16', 2.4) + some(9, (i) => { const x = 40 + i * 172, t = 800 + (x - 800) * 1.2; return side([[x, 62], [x + 20, 62], [t + 24, 0], [t, 0]], x < 966 ? 4 : -4, 0, '#b0764e') + face([[x, 62], [x + 20, 62], [t + 24, 0], [t, 0]], '#4a2a2c'); }) + slab(rect(-20, 58, 1476, 15), 0, -5, '#e0a06c', '#43252a');
  // the end of the van, and the gangway beyond it
  b += face(H.right, 'url(#mb-e)') + inkline(some(4, (i) => { const x = 1482 + i * 32; return `M${x} ${n1(400 - 0.5184 * (x - 800))}V${n1(400 + 0.3681 * (x - 800))}`; }), SEAM, 2.4, 'opacity=".6"') + side([[1446, 62], [1458, 62], [1458, 642], [1446, 642]], -4, 0, '#f0b884') + face(rect(1446, 62, 12, 580), '#4a2a2c');
  // posts, and the rail that baggage is roped to
  b += slab(rect(410, 474, 1040, 13), 0, -4, '#f0b884', '#5a3330') + some(12, (i) => { const x = 470 + i * 84; return `<path d="M${x} 487v10M${x - 8} 497h16" stroke="#2a1620" stroke-width="5" stroke-linecap="round"/>`; });
  b += [[416, 5], [1024, -5], [1348, -5]].map(([x, d]) => slab(rect(x, 72, 22, 568), d, 0, '#f0b884', '#5a3330') + dots([[x + 11, 96], [x + 11, 300], [x + 11, 460], [x + 11, 616]], 3, '#22111a')).join('');

  // the big door, open on the night, and the train going round the bend ahead of you
  b += `<g clip-path="url(#mb-c)">${face(rect(64, 118, 340, 350), 'url(#mb-s)')}${stars(46, 64, 118, 340, 250, 12)}<circle cx="258" cy="322" r="190" fill="url(#mb-m)" opacity=".8"/><circle cx="258" cy="322" r="96" fill="#fdeec6"/><path d="M214 268a22 22 0 1 0 .1 0M300 356a15 15 0 1 0 .1 0M286 280a9 9 0 1 0 .1 0" fill="#ead3a4" opacity=".75"/>`
    + ridge(40, 420, 432, 74, 92, '#6a4584', 5, 640) + ridge(40, 420, 462, 60, 70, '#44306a', 9, 640) + face(rect(64, 456, 340, 190), 'url(#mb-v)');
  const on = (t) => { const u = 1 - t, f = Math.pow(u, 1.25); return [u * u * 440 + 2 * u * t * 292 + t * t * 116, u * u * 512 + 2 * u * t * 440 + t * t * 424, 26 + 84 * f]; };
  const wall = (a, c, lo, hi) => { const [x, y, h] = on(a), [X, Y, K] = on(c); return [[x, y - h * hi], [X, Y - K * hi], [X, Y - K * lo], [x, y - h * lo]]; };
  // the viaduct under it
  b += some(11, (i) => { const a = 0.02 + i * 0.09, c = a + 0.09, [x, y, h] = on(a), [X, Y, K] = on(Math.min(1, c)), w = h * 0.17, W2 = K * 0.17, d = 640; return face([[x, y], [x, d], [x - w, d], [x - w * 0.86, y]], i % 2 ? '#2a1b48' : '#2f1f4f') + `<path d="M${n1(x)} ${n1(y - 2)}L${n1(X)} ${n1(Y - 2)}V${n1(Y + K * 0.62)}Q${n1(X)} ${n1(Y + K * 0.26)} ${n1((x - w + X) / 2)} ${n1((y + Y) / 2 + h * 0.22)}T${n1(x - w)} ${n1(y + h * 0.62)}L${n1(x)} ${n1(y + h * 0.6)}Z" fill="#2f1f4f"/>`; });
  b += face(wall(0, 1, -0.12, 0.05), '#46306a') + inkline(line([on(0), on(0.1), on(0.2), on(0.3), on(0.4), on(0.5), on(0.6), on(0.7), on(0.8), on(0.9), on(1)].map(([x, y, h]) => [x, y - h * 0.05])), '#c79ab0', 2);
  b += `<ellipse cx="230" cy="636" rx="260" ry="66" fill="#8f6ab0" opacity=".3"/><ellipse cx="120" cy="600" rx="130" ry="26" fill="#c79ad0" opacity=".2"/>`;
  // what she leaves behind her: lit from underneath by the fire
  b += `<g fill="#d8c2d4">${[[150, 376, 9, 0.9, '#ffc98a'], [166, 362, 13, 0.8, '#ffb98a'], [188, 348, 17, 0.7, '#f0b0a0'], [216, 334, 21, 0.62], [250, 320, 25, 0.55], [290, 306, 29, 0.46], [334, 290, 33, 0.38], [382, 272, 37, 0.3]].map(([x, y, q, o, c]) => `<g opacity="${o}"${c ? ` fill="${c}"` : ''}><circle cx="${x}" cy="${y}" r="${n1(q * 0.8)}"/><circle cx="${n1(x - q * 0.7)}" cy="${n1(y + q * 0.3)}" r="${n1(q * 0.55)}"/><circle cx="${n1(x + q * 0.7)}" cy="${n1(y - q * 0.1)}" r="${n1(q * 0.6)}"/></g>`).join('')}</g>`;
  // four coaches, a tender and an engine
  [[0, 0.225], [0.235, 0.42], [0.43, 0.58], [0.59, 0.715]].forEach(([a, c], i) => {
    b += face(wall(a, c, 0.16, 0.9), ['#8a3640', '#7a3044', '#6a2b46', '#5a2746'][i]) + face(wall(a, c, 0.16, 0.36), '#2a1330', 'opacity=".55"') + face(wall(a, c, 0.88, 1.02), '#1d1026') + inkline(line(wall(a, c, 0, 1.03).slice(0, 2)), '#e8c0c0', 2) + face(wall(a, c, 0.04, 0.17), '#150b1c') + inkline(line(wall(a, c, 0.4, 0.4).slice(0, 2)), '#e0b060', 1.6);
    const n = [7, 7, 6, 6][i]; b += `<path d="${some(n, (j) => { const k = (c - a) / (n + 0.4), p = a + k * (j + 0.36); return line(wall(p, p + k * 0.66, 0.47, 0.79)) + 'Z'; })}" fill="#ffd98a"/>`;
  });
  b += face(wall(0.725, 0.77, 0.12, 0.72), '#1d1026') + face(wall(0.775, 0.81, 0.12, 0.98), '#1d1026') + face(wall(0.782, 0.8, 0.5, 0.8), '#ffb35c') + face(wall(0.81, 0.92, 0.2, 0.66), '#241430') + face(wall(0.88, 0.9, 0.6, 1.15), '#1d1026') + face(wall(0.835, 0.85, 0.6, 0.85), '#1d1026') + face(wall(0.8, 0.93, 0.02, 0.2), '#120a18');
  { const [x, y] = on(0.925); b += `<path d="M${n1(x)} ${n1(y - 14)}L40 ${n1(y - 44)}V${n1(y + 18)}Z" fill="url(#mb-b)" transform="translate(${n1(2 * x)} 0) scale(-1 1) translate(0 0)" opacity="0"/><path d="M${n1(x)} ${n1(y - 15)}L30 ${n1(y - 40)}V${n1(y + 14)}Z" fill="#ffe9b0" opacity=".34"/><circle cx="${n1(x)}" cy="${n1(y - 15)}" r="4.600" fill="#fff6dc"/>`; }
  // he is walking back along the roofs
  { const [x, y, h] = on(0.5); b += `<g class="lurk" data-at="0">${him(n1(x), n1(y - h * 1.02), 50, { lamp: 'mb-h', eyes: 0, c: '#1a0d22' })}</g>`; }
  b += `</g>`;
  // and then he is on the footboard
  b += `<g class="lurk" data-at="2"><g clip-path="url(#mb-c)">${him(152, 676, 486, { c: '#120a1c', rim: '#d8a0b4', wind: 46, arms: 0 })}<path d="M106 330Q70 340 58 286" fill="none" stroke="#120a1c" stroke-width="34" stroke-linecap="round"/><path d="M206 332Q244 384 214 430" fill="none" stroke="#120a1c" stroke-width="34" stroke-linecap="round"/><path d="M222 336Q258 386 232 428" fill="none" stroke="#d8a0b4" stroke-width="3.400"/></g></g>`;
  // the frame of the door: thick, with the lamp on one side of it and the moon on the sill
  b += face([[64, 118], [404, 118], [404, 126], [82, 126]], '#1c0e18') + face([[64, 118], [82, 126], [82, 634], [64, 640]], '#c98a5a') + face([[64, 640], [82, 632], [404, 632], [404, 640]], '#b9a8e8') + side(rect(48, 100, 372, 0.1), 0, 0, '#000') + slab([[404, 118], [404, 640], [416, 640], [416, 106], [52, 106], [52, 118]], 3, -4, '#f0b884', '#5a3330');
  b += inkline('M64 446H404', '#150b16', 13) + inkline('M64 443H404', '#c7b4e8', 3) + inkline('M150 446V632M318 446V632', '#150b16', 7) + inkline('M153 452V632M321 452V632', '#c7b4e8', 1.8, 'opacity=".7"') + `<g class="lurk" data-at="2">${grip(212, 442, 1.2)}${grip(62, 268, 1.2, 90)}${lantern(300, 446, 1.1, 'mb-h', '#1a0f1c')}</g>`;
  // the leaf of it, slid back on its rail
  b += slab(rect(-20, 84, 470, 11), 0, -4, '#c7b4c8', '#241420') + slab(rect(-40, 112, 84, 536), 5, 0, '#f0b884', 'url(#mb-d)') + planks(-40, 112, 84, 536, { n: 3, seam: SEAM, joints: 0, sw: 3 }) + slab(rect(-40, 150, 84, 26), 0, -4, '#f0b884', '#5a3330') + slab(rect(-40, 580, 84, 26), 0, -4, '#f0b884', '#5a3330') + face([[-40, 470], [44, 330], [44, 366], [-40, 506]], '#5a3330') + inkline('M-40 469L44 329', '#f0b884', 3) + [6, 36].map((x) => `<path d="M${x - 5} 112V92H${x + 5}V112Z" fill="#241420"/><circle cx="${x}" cy="88" r="11" fill="#5a4a5c"/><circle cx="${x}" cy="88" r="4" fill="#1d1020"/><path d="M${x - 8} 82a10 10 0 0 1 12 -4" fill="none" stroke="#e8d0d8" stroke-width="2.400"/>`).join('') + `<path d="M30 392V438" stroke="#1d1020" stroke-width="11" stroke-linecap="round"/><path d="M32 392V436" stroke="${GILT}" stroke-width="5" stroke-linecap="round"/>`;

  // a rack over the cage: other people's hats
  b += slab(rect(898, 150, 536, 9), 0, -4, '#f0b884', '#43252a') + [926, 1100, 1270, 1410].map((x) => `<path d="M${x} 158q0 26 -4 30" fill="none" stroke="#2a1620" stroke-width="6"/>`).join('');
  const band = (x, y, w, h, f, s, l) => slab(rect(x, y, w, h), l, -4, '#ffd9a8', f) + `<path d="M${x} ${y + 9}h${w}" stroke="${s}" stroke-width="4"/>`;
  b += band(1066, 104, 74, 42, '#7a4a5c', '#3a2030', -4) + `<path d="M${1066} 119H1140M1066 132H1140" stroke="#b98a94" stroke-width="3" opacity=".7"/>` + slab(rect(1152, 116, 118, 30), -4, -4, '#ffd9a8', '#5a3a44') + inkline('M1172 116V146M1250 116V146', '#2a1620', 5) + `<path d="M1200 112q11 -12 22 0" fill="none" stroke="#2a1620" stroke-width="5"/>` + band(1284, 96, 62, 50, '#a3705a', '#5a3330', -4) + band(1290, 78, 50, 14, '#a3705a', '#5a3330', -4) + slab(rect(1360, 122, 70, 24), -4, -4, '#ffd9a8', '#6a4038') + slab(rect(1366, 102, 58, 18), -4, -4, '#ffd9a8', '#43303f');
  b += `<path d="M1014 146L1040 82Q1046 72 1052 82L1056 146Z" fill="#43252a" opacity="0"/>`;

  // under the map, against the wall: what the quartet left, a cage with its door open, and a hamper
  b += `<ellipse cx="730" cy="644" rx="320" ry="14" fill="#160b14" opacity=".7"/>`;
  const box = (x, y, w, h, f, o = {}) => slab(rect(x, y, w, h), 5, -5, '#ffcf98', f) + `<path d="M${x} ${y + h * 0.3}H${x + w}" stroke="#1d0f16" stroke-width="3.400" opacity=".8"/>` + (o.corners === 0 ? '' : `<path d="M${x} ${y}h15l-15 15zM${x + w} ${y}h-15l15 15zM${x} ${y + h}h15l-15 -15zM${x + w} ${y + h}h-15l15 -15z" fill="${o.brass || '#a87a3c'}"/>`) + `<path d="M${x + w / 2 - 15} ${y + h * 0.3 + 8}q15 14 30 0" fill="none" stroke="#1d0f16" stroke-width="5"/>`;
  b += box(448, 562, 132, 78, '#5a3438') + box(458, 498, 112, 60, '#7a4a3c') + `<path d="M462 492q52 -20 104 0z" fill="#3a2030"/>`;
  // a cello, a viola and two violins
  b += `<g transform="translate(646 640)"><path d="M4 0Q-52 -4 -46 -54Q-44 -84 -28 -96Q-40 -112 -32 -134Q-22 -152 -12 -156L-8 -204Q-6 -214 6 -214Q18 -214 20 -204L24 -156Q36 -150 44 -132Q50 -112 38 -96Q56 -84 58 -54Q60 -4 4 0Z" fill="#ffcf98" transform="translate(5 -3)"/><path d="M4 0Q-52 -4 -46 -54Q-44 -84 -28 -96Q-40 -112 -32 -134Q-22 -152 -12 -156L-8 -204Q-6 -214 6 -214Q18 -214 20 -204L24 -156Q36 -150 44 -132Q50 -112 38 -96Q56 -84 58 -54Q60 -4 4 0Z" fill="#33182b"/><path d="M-20 -12Q-42 -26 -36 -58Q-32 -82 -16 -92" fill="none" stroke="#6a3a4c" stroke-width="4"/><path d="M58 -70h8v18h-8zM42 -128h8v14h-8z" fill="${GILT}"/></g>`;
  const fiddle = (x, y, w, f) => slab([[x, y], [x + w * 0.62, y + 3], [x + w, y + 12], [x + w, y + 25], [x, y + 28]], 4, -4, '#ffcf98', f) + `<path d="M${x} ${y + 13}L${x + w} ${y + 18}" stroke="#1d0f16" stroke-width="2.600"/><path d="M${x + w * 0.36} ${y + 14}q11 10 22 1" fill="none" stroke="#1d0f16" stroke-width="4"/>`;
  b += box(714, 588, 128, 52, '#6a3e3c') + fiddle(712, 556, 132, '#43223a') + fiddle(720, 526, 116, '#5a2c40') + fiddle(728, 498, 104, '#33182b');
  b += `<g transform="translate(908 588)" fill="none" stroke="${GILT}" stroke-width="3"><path d="M-44 0V-62Q-44 -106 0 -106T44 -62V0Z" fill="#2a1524" fill-opacity=".55"/><path d="M-30 0V-86M-15 0V-101M0 0V-106M15 0V-101M30 0V-86M-44 -38H44"/><path d="M-9 -106q9 -20 18 0" stroke-width="4"/><path d="M-24 -52V-4H8V-52Z" fill="#160b14"/><path d="M8 -52L40 -62V-2L8 -4" stroke="#ffe0a0"/><path d="M-26 -70H26" stroke="#a87a3c" stroke-width="4"/></g>` + slab(rect(856, 588, 106, 9), 4, -3, '#ffcf98', '#7a4a3c') + slab(rect(862, 597, 94, 43), 4, 0, '#ffcf98', '#4a2a34');
  // the platform the cage stands on
  b += slab(rect(1042, 592, 318, 14), -5, -5, '#ffcf98', '#7a4a3c') + face(rect(1050, 606, 304, 36), '#33191f') + inkline('M1126 606V642M1202 606V642M1278 606V642', SEAM, 3);

  // the floor, the lamp on it, and a slice of moon
  b += face([[-20, 640], [1452, 640], [1600, 694], [1600, 900], [-20, 900]], 'url(#mb-f)') + `<ellipse cx="966" cy="716" rx="640" ry="130" fill="url(#mb-l)" opacity=".62"/>` + boards(640, 900, { n: 15, wide: 1720, seam: '#190c15', sw: 3, joints: 26, seed: 14, nail: 2, a: 0.7 }) + `<path d="M64 640H404L330 900H-190Z" fill="url(#mb-n)"/>` + inkline('M-20 641H1452', '#190c15', 6) + inkline('M1452 641L1600 695', '#190c15', 5);
  b += `<ellipse cx="676" cy="775" rx="272" ry="13" fill="#120914" opacity=".7"/><ellipse cx="1056" cy="753" rx="104" ry="11" fill="#120914" opacity=".7"/>`;

  // the sack you woke up on, and the trolley nobody came back for
  const sack = (x, y, k, tilt) => `<g transform="translate(${x} ${y}) rotate(${tilt}) scale(${k})"><path d="M-20 -122Q-52 -150 -32 -160Q-10 -148 2 -156Q18 -148 34 -160Q50 -150 20 -122Z" fill="#6a5078"/><path d="M-104 0Q-122 -66 -62 -100Q-32 -114 -20 -124H20Q36 -114 64 -100Q122 -62 104 0Z" fill="url(#mb-s)"/><path d="M22 -120Q38 -112 64 -100Q122 -62 104 0H40Q84 -52 22 -120Z" fill="#1c1024" opacity=".5"/><path d="M-104 -6Q-118 -66 -62 -100Q-32 -114 -20 -124M-32 -160Q-44 -148 -21 -124" fill="none" stroke="#b9acf6" stroke-width="3.400" stroke-linecap="round"/><path d="M-12 -112Q-32 -78 -34 -42M2 -110V-60M14 -112Q34 -82 40 -48" fill="none" stroke="#24142c" stroke-width="3.400" stroke-linecap="round"/><path d="M-62 -48h46v34h-46Z" fill="#4c3658"/><path d="M-62 -48h46v34h-46Z" fill="none" stroke="#a08ab0" stroke-width="2" stroke-dasharray="5 4"/>${slab(rect(-23, -131, 46, 12), 0, -3, '#ffe0a0', '#a8783c')}<path d="M16 -122Q34 -112 32 -92M20 -122Q48 -118 52 -100" fill="none" stroke="#c9985a" stroke-width="4.400" stroke-linecap="round"/></g>`;
  const front = `<clipPath id="mb-g"><path d="M1499 223L1564 206V326L1499 332Z"/></clipPath><g class="lurk" data-at="1"><g clip-path="url(#mb-g)"><path d="M1490 215H1570V340H1490Z" fill="#e8a070"/>${him(1531, 676, 456, { c: '#120914', flip: -1 })}</g></g>`
    + `<defs>${fade('mb-s', [0, '#7d6490'], [0.5, '#4c3658'], [1, '#22142c'])}</defs>` + sack(58, 912, 1.08, -5) + sack(236, 922, 0.86, 7)
    // a barrow, tipped up on its handles
    + `<g fill="none" stroke="${DARK}"><circle cx="1492" cy="906" r="82" stroke-width="15"/><path d="M1492 906L1434 848M1492 906L1492 824M1492 906L1550 848M1492 906H1410M1492 906H1574" stroke-width="8"/><circle cx="1492" cy="906" r="14" stroke-width="14"/><path d="M1250 868L1320 838H1620" stroke-width="15" stroke-linecap="round"/><path d="M1392 838V742M1470 838V742M1548 838V742" stroke-width="10"/><path d="M1380 744H1620" stroke-width="12"/></g>` + inkline('M1410 893A83 83 0 0 1 1560 858', '#c98a5c', 2.6) + inkline('M1250 861L1318 831H1600M1374 738H1600', '#c98a5c', 2.6)
    + `<g class="lurk" data-at="3"><path d="M1130 900V742Q1134 700 1186 684L1236 664H1300L1350 684Q1402 700 1406 742V900Z" fill="#0c0713"/><path d="M1131 890V744Q1136 702 1186 686L1236 666" fill="none" stroke="#e0a06c" stroke-width="3.400"/><path d="M1236 668H1300V650H1236Z" fill="${GLOVE}" opacity=".9"/><path d="M1222 600Q1216 652 1268 660Q1320 652 1314 600Z" fill="#0c0713"/><path d="M1214 604L1206 548Q1268 528 1330 548L1322 604Q1268 616 1214 604Z" fill="#0c0713"/><path d="M1207 549Q1268 529 1329 549" fill="none" stroke="#e0a06c" stroke-width="3"/><path d="M1213 596Q1268 608 1323 596" fill="none" stroke="${GILT}" stroke-width="6"/><path d="M1130 830Q1098 806 1104 752Q1110 728 1130 716" fill="none" stroke="#0c0713" stroke-width="46" stroke-linecap="round"/><path d="M1100 760q-22 -8 -20 -30q4 -18 26 -18q26 2 26 24q-4 22 -32 24z" fill="${GLOVE}"/><path d="M1086 734L1052 676M1100 722L1076 668" stroke="#b9b4c4" stroke-width="10" stroke-linecap="round"/><path d="M1054 680L1040 648Q1052 630 1072 642L1078 670Z" fill="#b9b4c4"/></g>`;
  const pole = (d, t, l) => `<g class="rushpast" style="animation-delay:${d}s;animation-duration:${t}s"><path d="M-9 118H9V640H-9Z" fill="#150c22"/><path d="M-52 176H52V187H-52ZM-40 210H40V220H-40Z" fill="#150c22"/><path d="M9 118V640" stroke="${l}" stroke-width="2"/></g>`;
  const air = `<defs>${glow('mb-a', LAMP, 0.6)}${glow('mb-r', '#ffb35c', 0.8)}</defs><g clip-path="url(#mb-c)">${pole(0, 6.4, '#8a5a8a')}${pole(-2.1, 6.4, '#8a5a8a')}<path class="rushpast" style="animation-delay:-3.500s;animation-duration:5.200s" d="M-190 640Q-180 566 -130 560Q-104 510 -52 520Q-10 486 40 516Q92 508 110 556Q168 566 180 640Z" fill="#150c22"/><circle class="emberfly" cx="330" cy="420" r="2.600" fill="#ffc98a" style="animation-delay:1s"/><circle class="emberfly" cx="370" cy="470" r="2.200" fill="#ff9a5c" style="animation-delay:4.200s"/><circle class="emberfly" cx="390" cy="400" r="2" fill="#ffe0a0" style="animation-delay:6.100s"/></g>`
    + `<g class="lampswing" style="transform-box:view-box;transform-origin:966px 0"><path d="M966 0V84" stroke="#150b16" stroke-width="5"/><circle cx="966" cy="136" r="150" fill="url(#mb-a)"/><path d="M948 92Q966 70 984 92" fill="none" stroke="#e0a850" stroke-width="4"/><path d="M944 92H988L996 106H936Z" fill="#4a2f38"/><path d="M936 106H996" stroke="#ffd98c" stroke-width="3"/><path d="M944 106H988L994 150Q966 162 938 150Z" fill="#fff0c0"/><path class="flick" d="M966 114q-10 14 -9 24q2 10 9 10t9 -10q1 -10 -9 -24z" fill="#ff9f3a"/><path d="M936 150Q966 162 996 150L992 166Q966 176 940 166Z" fill="#4a2f38"/><path d="M944 106L938 150M988 106L994 150M966 104V157" stroke="#4a2f38" stroke-width="2.600" opacity=".75"/></g>`
    + `<circle id="rl-baggage" cx="966" cy="132" r="120" fill="url(#mb-r)" opacity=".12"/>${surge('baggage', 234, 420, 220, 230, '#ffd0a0')}`
    + some(9, (i) => `<circle class="sparkle" cx="${800 + (i * 61) % 330}" cy="${190 + (i * 83) % 330}" r="${n1(1.5 + (i % 3) * 0.5)}" fill="#ffe3b0" style="animation-delay:${n1(-i * 0.8)}s"/>`);
  return { back: b, front, air };
};

/* ---------- Room 2: The Sleeper Corridor ---------- */
SCENES.sleeper = () => {
  const H = hall(-20, 66, 1400, 640), DOORS = [[76, '10'], [264, '11'], [626, '12'], [814, '14']], MOON = '#a9b6ff', GLOW = '#ffcf94';
  const { p: E, q: Q } = endDoor(1424, 1590, 192, 240);
  let b = `<defs>${fade('ms-w', [0, '#351430'], [0.3, '#7d2f4a'], [0.68, '#5e2142'], [1, '#2a0f28'])}${fade('ms-d', [0, '#c06a4c'], [0.5, '#8c443e'], [1, '#4c2230'])}${fade('ms-p', [0, '#98503f'], [1, '#5a2934'])}${fade('ms-c', [0, '#c04a60'], [0.35, '#7a2848'], [0.8, '#270f26'], [1, DARK])}${fade('ms-f', [0, '#8a4a40'], [1, '#3a1a2a'])}${across('ms-e', [0, '#7a3448'], [1, '#33142e'])}${fade('ms-n', [0, '#0f1338'], [1, '#3a2f7c'])}${glow('ms-l', '#ffc27a', 0.8)}${glow('ms-k', '#7fd8e0', 0.6)}${fade('ms-o', [0, '#ffe2a4'], [0.6, '#f0a06a'], [1, '#a84a4a'])}${fade('ms-m', [0, MOON, 0.44], [1, MOON, 0.16])}${across('ms-dr', [0, '#8a4238'], [1, '#4c2230'])}`
    + `<clipPath id="ms-a"><path d="M246 214Q246 196 264 196H410Q428 196 428 214V606H246Z"/></clipPath><clipPath id="ms-h"><path d="M688 220H766V640H688Z"/></clipPath></defs>`;
  // the side of the corridor: paper above, walnut below
  b += face(rect(-20, 66, 1440, 574), 'url(#ms-w)') + `<path d="${some(27, (i) => some(5, (j) => { const x = i * 54 + (j % 2) * 27, y = 122 + j * 78; return `M${x} ${y}q15 17 0 40q-15 -23 0 -40z`; }))}" fill="#a84a5e" opacity=".34"/>` + inkline(some(27, (i) => some(5, (j) => { const x = i * 54 + (j % 2) * 27, y = 122 + j * 78; return `M${x} ${y + 48}v14`; })), '#a84a5e', 3, 'opacity=".34"');
  b += [240, 790, 1268].map((x) => `<circle class="warm" cx="${x}" cy="236" r="330" fill="url(#ms-l)" opacity=".62"/>`).join('');
  b += face(rect(-20, 500, 1440, 140), '#4c1f33') + slab(rect(-20, 494, 1440, 11), 0, -4, '#ffb98a', '#7a3a3c') + some(24, (i) => { const x = 6 + i * 60; return `<path d="M${x} 520H${x + 44}V622H${x}Z" fill="#3a162b"/>` + inkline(`M${x} 622V520H${x + 44}`, '#1f0a1a', 3) + inkline(`M${x} 622H${x + 44}V520`, '#8a4650', 1.8); }) + face(rect(-20, 628, 1440, 14), '#2a0f22') + inkline('M-20 628H1420', '#a85a50', 2);
  // the roof, and the little windows in the clerestory of it
  b += face([[-20, 0], [1600, 0], [1600, -46], [1400, 66], [-20, 66]], '#3a1730') + some(14, (i) => { const x = -6 + i * 102; return `<path d="M${x} 58V24Q${x} 8 ${x + 16} 8H${x + 68}Q${x + 84} 8 ${x + 84} 24V58Z" fill="#1d0a1c"/><path d="M${x + 5} 54V26Q${x + 5} 13 ${x + 18} 13H${x + 66}Q${x + 79} 13 ${x + 79} 26V54Z" fill="url(#ms-n)"/><path d="M${x + 42} 13V54" stroke="#1d0a1c" stroke-width="4"/>`; }) + stars(60, 0, 14, 1400, 40, 31) + slab(rect(-20, 60, 1424, 14), 0, -5, '#ffb98a', '#5a2638') + inkline('M-20 84H1400', GILT, 2.4, 'opacity=".8"');

  // four berths, made up, and every one of them empty
  const shoes = (x, y, c, s) => `<ellipse cx="${x + 24}" cy="${y + 1}" rx="40" ry="6" fill="#160818" opacity=".6"/>` + (s ? `<path d="M${x} ${y}V${y - 9}L${x + 5} ${y - 21}H${x + 13}Q${x + 18} ${y - 9} ${x + 30} ${y - 6}V${y}H${x + 8}L${x + 5} ${y - 7}V${y}Z" fill="${c}"/><path d="M${x + 26} ${y}V${y - 9}L${x + 31} ${y - 21}H${x + 39}Q${x + 44} ${y - 9} ${x + 56} ${y - 6}V${y}H${x + 34}L${x + 31} ${y - 7}V${y}Z" fill="${c}"/>` : `<path d="M${x} ${y}V${y - 20}H${x + 13}L${x + 17} ${y - 12}Q${x + 30} ${y - 11} ${x + 31} ${y - 3}V${y}Z" fill="${c}"/><path d="M${x + 26} ${y}V${y - 20}H${x + 39}L${x + 43} ${y - 12}Q${x + 56} ${y - 11} ${x + 57} ${y - 3}V${y}Z" fill="${c}"/>`) + inkline(`M${x + 1} ${y - 20}h12M${x + 27} ${y - 20}h12`, '#ffcf98', 2);
  const door = (x, n) => slab(rect(x - 11, 206, 162, 436), 0, -5, '#ffcf98', '#5a2834') + face(rect(x - 3, 214, 146, 428), '#220c1c') + face(rect(x, 218, 140, 422), 'url(#ms-d)') + inkline(`M${x + 1.500} 640V219H${x + 139}`, '#ffcf98', 2.6) + face(rect(x + 14, 298, 112, 170), 'url(#ms-p)') + face(rect(x + 14, 488, 112, 132), 'url(#ms-p)') + inkline(`M${x + 14} 468V298H${x + 126}M${x + 14} 620V488H${x + 126}`, '#381626', 3) + inkline(`M${x + 14} 468H${x + 126}V298M${x + 14} 620H${x + 126}V488`, '#e8a07c', 2)
    // marquetry: a lamp, and the light of it
    + `<path d="M${x + 70} 312V454M${x + 70} 330L${x + 34} 372M${x + 70} 330L${x + 106} 372M${x + 70} 354L${x + 34} 406M${x + 70} 354L${x + 106} 406M${x + 70} 382L${x + 34} 440M${x + 70} 382L${x + 106} 440" stroke="#ffcf98" stroke-width="2" opacity=".5" fill="none"/><circle cx="${x + 70}" cy="322" r="9" fill="#e8a45e"/>`
    + slab(rect(x + 37, 238, 66, 40), 0, -3, '#fff2c8', GILT) + face(rect(x + 41, 242, 58, 32), '#2a1020') + W(x + 70, 268, n, { size: 28, fill: '#ffe2a4', weight: 700, face: 'num' }) + slab(rect(x + 120, 420, 10, 40), 0, 0, '#000', '#7a5426') + `<circle cx="${x + 125}" cy="432" r="8" fill="${GILT}"/><circle cx="${x + 122.500}" cy="429" r="2.600" fill="#fff6dc"/>`;
  b += DOORS.map(([x, n]) => door(x, n)).join('');
  // what comes in at the windows behind you
  b += [[246, 0], [596, 1], [946, 1]].map(([x]) => `<path d="M${x} 606V214Q${x} 196 ${x + 18} 196H${x + 164}Q${x + 182} 196 ${x + 182} 214V606ZM${x + 86} 196V606H${x + 96}V196ZM${x} 322H${x + 182}V332H${x}Z" fill="url(#ms-m)" fill-rule="evenodd" opacity=".62"/>`).join('');
  b += `<g class="lurk" data-at="0"><g clip-path="url(#ms-a)" opacity=".86">${him(346, 742, 536, { c: '#1a0a24', eyes: 0, flat: 1 })}</g></g>`;
  // the door that has come open
  b += `<g class="lurk" data-at="1">${face(rect(684, 218, 82, 422), '#0f0614')}<g clip-path="url(#ms-h)">${him(722, 660, 432, { arms: 0 })}</g>${side(rect(628, 218, 54, 422), 6, 0, '#ffcf98') + face(rect(628, 218, 54, 422), '#7a3a3c')}${face(rect(635, 298, 38, 170), '#5a2934')}${face(rect(635, 488, 38, 132), '#5a2934')}${slab(rect(637, 238, 35, 40), 0, -3, '#fff2c8', GILT)}${face(rect(640, 242, 29, 32), '#2a1020')}${W(654.5, 265, '12', { size: 18, fill: '#ffe2a4', weight: 700, face: 'num' })}${grip(686, 432, 1.05, -90)}</g>`;
  // tulip lamps on brass stalks
  b += [240, 790, 1268].map((x) => `<path d="M${x} 330Q${x - 4} 300 ${x} 270" fill="none" stroke="#7a5426" stroke-width="8"/><path d="M${x - 2} 328Q${x - 6} 300 ${x - 2} 272" fill="none" stroke="#ffe2a4" stroke-width="2.400"/><ellipse cx="${x}" cy="332" rx="11" ry="15" fill="${GILT}"/><path d="M${x - 9} 268Q${x - 27} 248 ${x - 24} 212Q${x - 14} 222 ${x - 9} 213Q${x} 200 ${x + 9} 213Q${x + 14} 222 ${x + 24} 212Q${x + 27} 248 ${x + 9} 268Z" fill="#fff0c8"/><path d="M${x + 3} 268Q${x + 14} 240 ${x + 9} 213Q${x + 14} 222 ${x + 24} 212Q${x + 27} 248 ${x + 9} 268Z" fill="#ffcf8a"/><path d="M${x - 11} 266h22v8h-22z" fill="${GILT}"/>`).join('');

  // the end of the car, and the door of the next one
  b += face(H.right, 'url(#ms-e)') + inkline(some(3, (i) => { const x = 1400 + i * 14, k = (x - 800) / 600; return `M${x} ${n1(400 - 334 * k)}V${n1(400 + 240 * k)}`; }), '#1f0a1a', 2, 'opacity=".5"') + slab(rect(1392, 66, 14, 576), -4, 0, '#ffb98a', '#5a2638') + side(Q(-0.06, -0.02, 1.08, 1), -4, -3, '#ffcf98') + face(Q(-0.06, -0.02, 1.08, 1), '#5a2834') + face(Q(0, 0, 1, 1), '#1f0a1a');
  // supper, kept warm
  b += face(Q(0.04, 0.02, 0.97, 1), 'url(#ms-o)') + face(Q(0.04, 0.72, 0.97, 1), '#5a2438') + face(Q(0.6, 0.12, 0.97, 0.5), '#26306a') + inkline(line([E(0.6, 0.12), E(0.97, 0.12), E(0.97, 0.5), E(0.6, 0.5), E(0.6, 0.12)]), '#7a3a3c', 6) + face([E(0.3, 0.68), E(0.97, 0.7), E(0.97, 0.97), E(0.22, 0.92)], '#fff6e4') + face([E(0.3, 0.68), E(0.97, 0.7), E(0.97, 0.74), E(0.28, 0.715)], '#ffffff') + inkline(line([E(0.5, 0.71), E(0.48, 0.93)]) + line([E(0.74, 0.72), E(0.76, 0.955)]), '#e0b8a0', 3) + (() => { const [x, y] = E(0.6, 0.69); return `<circle class="warm" cx="${n1(x)}" cy="${n1(y - 74)}" r="150" fill="url(#ms-l)"/><path d="M${n1(x - 3)} ${n1(y)}v-58h6v58z" fill="${GILT}"/><path d="M${n1(x - 28)} ${n1(y - 50)}L${n1(x - 16)} ${n1(y - 96)}H${n1(x + 16)}L${n1(x + 28)} ${n1(y - 50)}Z" fill="#ff8a6a"/><path d="M${n1(x - 28)} ${n1(y - 50)}L${n1(x - 16)} ${n1(y - 96)}H${n1(x - 2)}L${n1(x - 6)} ${n1(y - 50)}Z" fill="#ffc8a0"/><ellipse cx="${n1(x - 40)}" cy="${n1(y + 6)}" rx="22" ry="7" fill="#e8d8d0"/><path d="M${n1(x + 38)} ${n1(y + 2)}v-20m-9 -26h18q0 26 -9 26t-9 -26" fill="none" stroke="#c98a7a" stroke-width="3"/>`; })();
  b += face(Q(-0.02, 0, 0.1, 1), 'url(#ms-dr)') + inkline(line([E(0.1, 0), E(0.1, 1)]), '#ffcf98', 4);
  // …which is bolted from the far side, for now
  b += `<g id="art-dining">${face(Q(0.03, 0.015, 0.97, 1), 'url(#ms-dr)')}${inkline(line([E(0.035, 1), E(0.035, 0.015), E(0.97, 0.015)]), '#ffcf98', 3)}${face(Q(0.16, 0.1, 0.84, 0.46), '#2a1020')}${face(Q(0.2, 0.115, 0.8, 0.445), '#ffc27a')}${face(Q(0.2, 0.115, 0.8, 0.445), '#8a3a4c', 'opacity=".5"')}${face([E(0.24, 0.445), E(0.52, 0.115), E(0.68, 0.115), E(0.4, 0.445)], '#fff0c8', 'opacity=".34"')}${inkline(line([E(0.2, 0.28), E(0.8, 0.28)]) + line([E(0.5, 0.115), E(0.5, 0.445)]), '#2a1020', 4)}${face(Q(0.16, 0.6, 0.84, 0.94), '#4c2230')}${inkline(line([E(0.16, 0.94), E(0.84, 0.94), E(0.84, 0.6)]), '#e8a07c', 2.4)}${inkline(line([E(0.16, 0.94), E(0.16, 0.6), E(0.84, 0.6)]), '#220c1c', 3)}`
    + (() => { const [x, y] = E(0.5, 0.53), [X, Y] = E(0.14, 0.53); return `<g transform="translate(${n1(x)} ${n1(y)}) skewY(6)">${slab(rect(-46, -15, 92, 30), -2, -3, '#fff2c8', GILT)}${face(rect(-41, -10, 82, 20), '#2a1020')}<path d="M-16 7V-7M-20 -7V-2H-12V-7M16 7V-1Q22 -1 20 -8Q12 -7 16 7M-4 5H4M0 5a0 0 0 0 1 0 0M-7 3Q0 -10 7 3Z" stroke="#ffe2a4" stroke-width="2.600" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M${n1(X)} ${n1(Y - 22)}v44" stroke="#7a5426" stroke-width="9" stroke-linecap="round"/><path d="M${n1(X - 1)} ${n1(Y - 20)}v40" stroke="#ffe2a4" stroke-width="3" stroke-linecap="round"/>`; })() + '</g>';

  // the floor, and the carpet that runs the length of the train
  b += face([[-20, 640], [1400, 640], [1600, 720], [1600, 900], [-20, 900]], 'url(#ms-f)') + inkline('M-20 641H1400L1600 721', '#1f0a1a', 6);
  b += face([[-20, 668], [1412, 668], [1600, 752], [1600, 910], [-20, 910]], 'url(#ms-c)') + inkline('M-20 684H1416L1600 768M-20 852H1600', GILT, 4, 'opacity=".85"') + inkline('M-20 694H1419L1600 778M-20 838H1600', GILT, 1.6, 'opacity=".7"')
    + some(15, (i) => { const x = 40 + i * 108, k = (x - 800); return `<g transform="translate(${n1(x + k * 0.1)} 762)"><ellipse rx="40" ry="24" fill="none" stroke="#e08a6a" stroke-width="3" opacity=".75"/><ellipse rx="24" ry="13" fill="#3a1238" opacity=".8"/><path d="M54 0q6 -9 12 0q-6 9 -12 0z" fill="#e0a45e" opacity=".9"/></g>`; });
  b += [240, 790, 1268].map((x) => `<ellipse cx="${x}" cy="700" rx="260" ry="54" fill="url(#ms-l)" opacity=".5"/>`).join('') + [[150, 0], [516, 1], [882, 1]].map(([x]) => `<path d="M${x} 720H${x + 190}L${x + 96} 900H${x - 120}Z" fill="${MOON}" opacity=".13"/>`).join('');
  b += shoes(96, 662, '#2a1226', 0) + shoes(286, 662, '#a8485c', 1) + shoes(658, 662, '#4c2230', 0) + shoes(838, 662, '#2a1226', 1);
  b += `<ellipse cx="1158" cy="648" rx="150" ry="18" fill="url(#ms-k)"/>`;
  // he has started on this end of the car
  b += `<g class="lurk" data-at="2">${him(166, 706, 520, { lamp: 'ms-l', rim: '#ffb98a', punch: 1 })}</g>`;
  // the curtain of the window you have your back to, and its rail
  const front = `<path d="M-10 -10H92Q70 200 78 420Q60 520 24 566Q70 640 74 900H-10Z" fill="${DARK}"/><path d="M92 -10Q70 200 78 420Q60 520 24 566Q70 640 74 900" fill="none" stroke="#c9586a" stroke-width="3"/><path d="M52 -10Q40 220 40 420M20 -10V430M30 600Q46 700 44 900M8 610V900" fill="none" stroke="#3a1630" stroke-width="4"/><path d="M-10 548Q20 560 34 578Q20 592 -10 588Z" fill="${GILT}"/><path d="M22 580q10 24 2 52M30 578q12 20 10 48" stroke="${GILT}" stroke-width="3.400" fill="none"/>`
    + inkline('M-10 880H1610', DARK, 26) + inkline('M-10 868H1610', GILT, 3) + [330, 1010].map((x) => `<path d="M${x} 878v30" stroke="${DARK}" stroke-width="22"/>`).join('');
  // and by now he has reached you
  const near = `<g class="lurk" data-at="3">${him(806, 940, 800, { lamp: 'ms-l', rim: '#ffb98a', punch: 1 })}</g>`;
  const pane = some(14, (i) => { const x = -6 + i * 102; return `M${x + 5} 54V26Q${x + 5} 13 ${x + 18} 13H${x + 38}V54ZM${x + 46} 54V13H${x + 66}Q${x + 79} 13 ${x + 79} 26V54Z`; });
  const air = `<defs>${glow('ms-x', '#ffc27a', 0.5)}${glow('ms-y', '#8fe6ee', 0.9)}<clipPath id="ms-pn"><path d="${pane}"/></clipPath></defs><g clip-path="url(#ms-pn)"><g class="rushpast" style="animation-duration:5.600s"><path d="M0 8H9V60H0ZM-24 22H33V27H-24Z" fill="#120a26"/><circle cx="60" cy="30" r="5" fill="#ffd98a"/></g><g class="rushpast" style="animation-duration:5.600s;animation-delay:-2.300s"><path d="M0 8H9V60H0ZM-24 22H33V27H-24Z" fill="#120a26"/><path d="M80 60Q110 30 140 44T220 60Z" fill="#120a26"/></g></g>`
    + [240, 790, 1268].map((x, i) => `<circle class="flick" cx="${x}" cy="240" r="110" fill="url(#ms-x)" style="animation-delay:${-i * 1.3}s"/>`).join('')
    + `<ellipse id="rl-sleeper" cx="1158" cy="650" rx="140" ry="24" fill="url(#ms-y)" opacity=".12"/>${surge('sleeper', 560, 420, 420, 250, '#ffc8a0')}`
    + some(9, (i) => `<circle class="sparkle" cx="${190 + (i * 137) % 1160}" cy="${170 + (i * 79) % 330}" r="${n1(1.5 + (i % 3) * 0.5)}" fill="#ffe3c0" style="animation-delay:${n1(-i * 0.8)}s"/>`);
  return { back: b, front: near + front, air };
};

/* ---------- Room 3: The Dining Car ---------- */
SCENES.dining = () => {
  const H = hall(-20, 66, 1400, 640), EDGE = '#ffe2a4', GOLD2 = '#d9a94e';
  const glass = [[56, 352], [56, 166], [86, 166], [86, 144], [126, 144], [126, 124], [434, 124], [434, 144], [474, 144], [474, 166], [504, 166], [504, 352]];
  let b = `<defs>${fade('md-w', [0, '#0e3042'], [0.32, '#23787a'], [0.7, '#1a585a'], [1, '#0f3040'])}${fade('md-r', [0, '#071a28'], [1, '#164a54'])}${fade('md-b', [0, '#b3604a'], [0.5, '#743848'], [1, '#2c1428'])}${fade('md-m', [0, '#123250'], [1, '#4f8290'])}${fade('md-c', [0, '#fff4e2'], [0.3, '#ecd2d0'], [1, '#74668e'])}${fade('md-v', [0, '#ea6a60'], [0.6, '#a03c54'], [1, '#4a1c3c'])}${fade('md-f', [0, '#1d5058'], [0.4, '#16303f'], [1, DARK])}${fade('md-q', [0, '#5cc0a8', 0.5], [0.55, '#4a9a98', 0.26], [1, '#2a4a6a', 0])}${across('md-e', [0, '#1f6468'], [1, '#0b2836'])}${fade('md-s', [0, '#ffb890'], [1, '#f2705a'])}${fade('md-k', [0, '#ffe6bc'], [1, '#d9a48c'])}${fade('md-g', [0, '#e2fff6', 0.9], [0.6, '#8fe6d8', 0.5], [1, '#8fe6d8', 0])}${glow('md-l', '#ffb47e', 0.85)}${glow('md-h', LAMP, 0.6)}`
    + `<clipPath id="md-a"><path d="${line(glass)}Z"/></clipPath><clipPath id="md-z"><path d="M1000 100H1400V560H1000Z"/></clipPath><clipPath id="md-n"><path d="M1150 146H1358V304H1150Z"/></clipPath></defs>`;
  // the side of the car: peacock green, papered with fans
  b += face(rect(-20, 66, 1440, 574), 'url(#md-w)') + `<path d="${some(24, (i) => some(8, (j) => { const x = i * 64 + (j % 2) * 32, y = 112 + j * 44; return `M${x - 29} ${y}A29 29 0 0 1 ${x + 29} ${y}M${x - 18} ${y}A18 18 0 0 1 ${x + 18} ${y}M${x} ${y}v-29`; }))}" fill="none" stroke="#7fd8b8" stroke-width="2.200" opacity=".2"/>`;
  b += [[280, 230, 330], [868, 400, 400], [1248, 400, 400]].map(([x, y, r]) => `<circle class="warm" cx="${x}" cy="${y}" r="${r}" fill="url(#md-l)" opacity=".5"/>`).join('');
  b += face(rect(-20, 446, 1440, 194), '#11404c') + slab(rect(-20, 438, 1440, 11), 0, -4, EDGE, '#2c7272') + some(14, (i) => { const x = 14 + i * 102, c = x + 43; return `<path d="M${x} 466H${x + 86}V618H${x}Z" fill="#0d303e"/>` + inkline(`M${x} 618V466H${x + 86}`, '#071c28', 3) + inkline(`M${x} 618H${x + 86}V466`, '#3f9490', 1.8) + inkline([-36, -20, -6, 6, 20, 36].map((d) => `M${c + d * 0.2} 612L${c + d} 482`).join(''), GOLD2, 2, 'opacity=".4"'); }) + face(rect(-20, 628, 1440, 14), '#071c28') + inkline('M-20 628H1420', '#3f9490', 2);
  // the roof
  b += face([[-20, 0], [1600, 0], [1600, -46], [1400, 66], [-20, 66]], 'url(#md-r)') + some(8, (i) => { const x = 12 + i * 176; return inkline(`M${x} 50V22Q${x} 10 ${x + 12} 10H${x + 144}Q${x + 156} 10 ${x + 156} 22V50Z`, GOLD2, 2.4, 'opacity=".6"') + inkline([-54, -28, 0, 28, 54].map((d) => `M${x + 78 + d * 0.3} 50L${x + 78 + d} 14`).join(''), GOLD2, 1.6, 'opacity=".38"'); }) + slab(rect(-20, 60, 1424, 14), 0, -5, EDGE, '#1c545c') + inkline('M-20 84H1400', GOLD2, 2.4, 'opacity=".8"');

  // the bar: a stepped mirror, and everything behind you in it
  b += slab([[40, 366], [40, 150], [70, 150], [70, 128], [110, 128], [110, 108], [450, 108], [450, 128], [490, 128], [490, 150], [520, 150], [520, 366]], 0, -6, EDGE, 'url(#md-b)') + face(glass, 'url(#md-m)');
  b += `<g clip-path="url(#md-a)">${[72, 396].map((x) => slab(rect(x, 190, 74, 80), 0, -3, '#5a8a90', '#2c4a5c') + face(rect(x + 6, 196, 62, 66), '#17305c') + face([[x + 6, 262], [x + 6, 244], [x + 24, 232], [x + 40, 246], [x + 54, 236], [x + 68, 248], [x + 68, 262]], '#0c2038') + inkline(`M${x + 37} 196V262`, '#2c4a5c', 4)).join('')}<circle class="warm" cx="170" cy="262" r="130" fill="url(#md-l)" opacity=".6"/><circle class="warm" cx="420" cy="262" r="130" fill="url(#md-l)" opacity=".6"/><path d="M158 262L166 238H184L192 262ZM404 262L412 238H430L438 262Z" fill="#ff9a78"/>${inkline('M175 262V300M421 262V300', '#7a5426', 5)}<g class="lurk" data-at="0">${him(282, 556, 404, { c: '#0a1622', rim: '#7fb8c0', arms: 0 })}</g><path d="M140 352L236 124H286L190 352ZM204 352L300 124H314L218 352ZM420 352L500 160V250L458 352Z" fill="#dff6ff" opacity=".1"/></g>` + inkline(line(glass.slice(0, 11)), '#2c1428', 4);
  // the shelf under it, and tonight's clean glasses
  b += face(rect(44, 366, 472, 108), '#3a1a30') + slab(rect(44, 452, 472, 8), 0, -4, '#ffb98a', '#5a2a3a') + some(9, (i) => { const x = 76 + i * 53; return `<path d="M${x} 448v-26M${x - 9} 448h18M${x - 12} 386h24q2 36 -12 36t-12 -36z" fill="none" stroke="#a8e8e0" stroke-width="2.600" opacity=".75"/>`; });
  // the counter
  b += `<ellipse cx="304" cy="648" rx="300" ry="14" fill="#050f18" opacity=".7"/>` + face(rect(34, 486, 536, 158), 'url(#md-b)') + inkline(some(22, (i) => i > 8 && i < 13 ? '' : `M${52 + i * 24} 500V612`), '#2c1428', 6, 'opacity=".55"') + inkline(some(22, (i) => i > 8 && i < 13 ? '' : `M${57 + i * 24} 500V612`), '#ffb98a', 1.8, 'opacity=".55"') + inkline([-56, -40, -22, -7, 7, 22, 40, 56].map((d) => `M${302 + d * 0.2} 608L${302 + d} ${504 + Math.abs(d) * 0.3}`).join(''), GOLD2, 3) + `<path d="M284 610a18 18 0 0 1 36 0z" fill="${GOLD2}"/>` + face(rect(34, 612, 536, 32), '#241024') + inkline('M22 626H582', '#7a5426', 9) + inkline('M22 623.500H582', '#ffe2a4', 2.600) + slab(rect(18, 472, 566, 18), 0, -10, '#ffd9b0', '#a4543f') + inkline('M18 489H584', '#2c1428', 3);

  // the windows: one with its blind up, one with it drawn
  const drape = (x, d) => `<path d="M${x} 112H${x + 40 * d}Q${x + 36 * d} 220 ${x + 12 * d} 296Q${x + 24 * d} 350 ${x + 26 * d} 412H${x - 6 * d}V112Z" fill="#a03c54"/><path d="M${x + 10 * d} 112Q${x + 12 * d} 220 ${x} 300M${x + 24 * d} 112Q${x + 22 * d} 210 ${x + 6 * d} 290M${x + 8 * d} 312Q${x + 14 * d} 360 ${x + 12 * d} 412" fill="none" stroke="#5a1f40" stroke-width="4"/><path d="M${x + 40 * d} 114Q${x + 36 * d} 220 ${x + 12 * d} 296" fill="none" stroke="#ff9a88" stroke-width="3"/><path d="M${x - 8 * d} 288H${x + 16 * d}V304H${x - 8 * d}Z" fill="${GOLD2}"/>`;
  b += slab(rect(1138, 134, 232, 200), 0, -5, EDGE, 'url(#md-b)') + face(rect(1150, 146, 208, 176), '#141a4c') + stars(8, 1152, 304, 204, 18, 4) + face(rect(1150, 146, 208, 158), 'url(#md-k)') + inkline(some(6, (i) => `M1150 ${170 + i * 23}H1358`), '#b8806c', 2, 'opacity=".55"');
  b += `<g class="lurk" data-at="1" clip-path="url(#md-n)">${face(rect(1150, 146, 208, 158), '#cdd6ff', 'opacity=".72"')}${him(1262, 566, 412, { c: '#2c2450', eyes: 0, flat: 1, arms: 0 })}</g>`;
  b += slab(rect(1146, 300, 216, 9), 0, -3, '#fff2d8', '#a4543f') + inkline('M1254 309v18', '#ffe2a4', 3) + `<circle cx="1254" cy="332" r="6" fill="${GOLD2}"/>` + drape(1106, 1) + drape(1402, -1) + drape(676, 1) + drape(1104, -1).replace(/#a03c54/g, '#8a3350');
  b += slab(rect(668, 104, 444, 18), 0, -5, EDGE, '#a4543f') + slab(rect(1100, 104, 300, 18), 0, -5, EDGE, '#a4543f') + `<path d="${some(37, (i) => `M${672 + i * 20} 122a10 10 0 0 0 20 0z`)}" fill="#7a2c48"/>`;

  // the floor: green and black, all the way to the engine
  const Y = [640, 660, 686, 720, 766, 830, 920], X = (c, y) => 800 + c * 74 * (y - 400) / 240;
  b += face([[-20, 640], [1620, 640], [1620, 900], [-20, 900]], 'url(#md-f)') + `<path d="${some(6, (j) => some(26, (i) => { const c = i - 13; if ((i + j) % 2) return ''; const a = X(c, Y[j]), z = X(c + 1, Y[j]); return z < -60 || a > 1660 ? '' : `M${n1(a)} ${Y[j]}H${n1(z)}L${n1(X(c + 1, Y[j + 1]))} ${Y[j + 1]}H${n1(X(c, Y[j + 1]))}Z`; }))}" fill="url(#md-q)"/>` + inkline('M-20 641H1400L1600 721', '#071c28', 6) + `<ellipse cx="868" cy="690" rx="300" ry="60" fill="url(#md-l)" opacity=".5"/><ellipse cx="1248" cy="690" rx="300" ry="60" fill="url(#md-l)" opacity=".5"/>`;

  b += [116, 302, 488].map((x) => `<ellipse cx="${x}" cy="706" rx="50" ry="10" fill="#050f18" opacity=".6"/><ellipse cx="${x}" cy="700" rx="40" ry="8" fill="#7a5426"/><ellipse cx="${x}" cy="697" rx="40" ry="7" fill="${GOLD2}"/>` + face(rect(x - 6, 584, 12, 112), '#7a5426') + face(rect(x - 6, 584, 4, 112), '#ffe2a4') + `<path d="M${x - 46} 562V578Q${x - 40} 594 ${x} 595Q${x + 40} 594 ${x + 46} 578V562Z" fill="#a03c54"/><ellipse cx="${x}" cy="562" rx="46" ry="11" fill="#ea6a60"/><path d="M${x - 44} 559Q${x - 30} 551 ${x} 551T${x + 44} 559" fill="none" stroke="#ffd0b0" stroke-width="2.600"/><path d="M${x - 45} 580Q${x - 36} 596 ${x} 597T${x + 45} 580" fill="none" stroke="${GOLD2}" stroke-width="3.400"/>`).join('');

  // the end of the car
  b += face(H.right, 'url(#md-e)') + inkline('M1400 440L1600 453', EDGE, 4) + inkline('M1400 628L1600 706', '#3f9490', 3) + slab(rect(1392, 66, 14, 576), -4, 0, EDGE, '#1c545c') + inkline('M1404 90L1600 -18', GOLD2, 2.4, 'opacity=".8"');

  // the tables: laid, lit, hot, and nobody at them
  const chair = (x, y) => `<ellipse cx="${x + 12}" cy="${y + 2}" rx="66" ry="9" fill="#050f18" opacity=".5"/>` + inkline(`M${x + 50} ${y - 88}L${x + 58} ${y}M${x - 26} ${y - 92}L${x - 42} ${y}`, '#3a1428', 10, 'stroke-linecap="round"') + inkline(`M${x + 46} ${y - 88}L${x + 54} ${y - 2}M${x - 30} ${y - 92}L${x - 46} ${y - 2}`, '#ffb98a', 2) + face([[x - 50, y - 208], [x - 34, y - 214], [x - 10, y - 104], [x - 28, y - 96]], 'url(#md-v)') + inkline(`M${x - 50} ${y - 208}L${x - 34} ${y - 214}L${x - 12} ${y - 112}`, '#ffd0b0', 3) + slab([[x - 30, y - 104], [x + 58, y - 104], [x + 64, y - 86], [x - 28, y - 86]], 0, -5, '#ffb09a', '#a03c54');
  const seat = (x, y, r) => `<g transform="rotate(${r} ${x} ${y})"><ellipse cx="${x}" cy="${y + 88}" rx="70" ry="10" fill="#050f18" opacity=".55"/>` + inkline(`M${x - 38} ${y - 4}L${x - 46} ${y + 84}M${x + 38} ${y - 4}L${x + 46} ${y + 84}`, '#2c1024', 11, 'stroke-linecap="round"') + inkline(`M${x - 43} ${y}L${x - 51} ${y + 82}M${x + 33} ${y}L${x + 41} ${y + 82}`, '#ffb98a', 2) + `<path d="M${x - 54} ${y}V${y - 96}Q${x - 54} ${y - 138} ${x} ${y - 142}Q${x + 54} ${y - 138} ${x + 54} ${y - 96}V${y}Z" fill="#5a2430"/><path d="M${x - 45} ${y - 8}V${y - 94}Q${x - 45} ${y - 128} ${x} ${y - 132}Q${x + 45} ${y - 128} ${x + 45} ${y - 94}V${y - 8}Z" fill="url(#md-v)"/><path d="M${x - 54} ${y - 40}V${y - 96}Q${x - 54} ${y - 138} ${x} ${y - 142}Q${x + 54} ${y - 138} ${x + 54} ${y - 96}" fill="none" stroke="#ffd0b0" stroke-width="3.400"/>` + dots([[x - 22, y - 92], [x + 22, y - 92], [x, y - 66], [x - 22, y - 40], [x + 22, y - 40]], 3, '#5a1f40') + '</g>';
  const cup = (x, y, k = 1) => `<path d="M${x} ${y}v${-22 * k}M${x - 8 * k} ${y}h${16 * k}M${x - 10 * k} ${y - 50 * k}h${20 * k}q${2 * k} ${28 * k} ${-10 * k} ${28 * k}t${-10 * k} ${-28 * k}z" fill="none" stroke="#dff6f0" stroke-width="2.400"/><path d="M${x - 9 * k} ${y - 38 * k}h${18 * k}q${-2 * k} ${16 * k} ${-9 * k} ${16 * k}t${-9 * k} ${-16 * k}z" fill="#c23a54"/>`;
  const table = (c, y, lamp, him2) => {
    const w = 118, L = c + lamp;
    return `<ellipse cx="${c}" cy="${y + 146}" rx="176" ry="16" fill="#050f18" opacity=".6"/><path d="M${c - w - 14} ${y + 20}H${c + w + 14}L${c + w + 24} ${y + 128}Q${c + w - 12} ${y + 146} ${c + 66} ${y + 130}Q${c + 30} ${y + 148} ${c - 6} ${y + 132}Q${c - 40} ${y + 148} ${c - 76} ${y + 130}Q${c - w} ${y + 146} ${c - w - 24} ${y + 128}Z" fill="url(#md-c)"/>` + inkline(`M${c - 76} ${y + 28}L${c - 78} ${y + 128}M${c - 4} ${y + 28}L${c - 6} ${y + 130}M${c + 64} ${y + 28}L${c + 67} ${y + 128}`, '#a48cb0', 3, 'opacity=".6"') + face([[c - w, y], [c + w, y], [c + w + 14, y + 22], [c - w - 14, y + 22]], '#fffaf0') + (him2 || '')
      + `<circle class="warm" cx="${L}" cy="${y - 70}" r="200" fill="url(#md-h)"/><ellipse cx="${L}" cy="${y + 7}" rx="18" ry="5" fill="#7a5426"/>` + face(rect(L - 4, y - 62, 8, 68), GOLD2) + face([[L - 40, y - 56], [L - 22, y - 116], [L + 22, y - 116], [L + 40, y - 56]], 'url(#md-s)') + face([[L - 40, y - 56], [L - 22, y - 116], [L - 6, y - 116], [L - 13, y - 56]], '#ffe6c8', 'opacity=".75"') + dots(some(9, (i) => ' ').split('').map((_, i) => [L - 36 + i * 9, y - 52]), 2.8, GOLD2) + inkline(`M${L - 40} ${y - 56}H${L + 40}`, '#fff2d8', 2.6);
  };
  const plate = (x, y) => `<ellipse cx="${x}" cy="${y + 1.500}" rx="30" ry="7" fill="#c8a8b0"/><ellipse cx="${x}" cy="${y}" rx="30" ry="7" fill="#ffffff"/><ellipse cx="${x}" cy="${y}" rx="19" ry="4" fill="#ecd8d8"/>` + inkline(`M${x - 38} ${y - 5}v10M${x + 38} ${y - 5}v10`, '#8a90a8', 2.4);
  const cloche = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="38" ry="7" fill="#8a94b0"/><path d="M${x - 32} ${y - 2}Q${x - 30} ${y - 38} ${x} ${y - 38}T${x + 32} ${y - 2}Z" fill="#a8b4cc"/><path d="M${x + 6} ${y - 37}Q${x + 30} ${y - 32} ${x + 32} ${y - 2}H${x + 14}Q${x + 18} ${y - 26} ${x + 6} ${y - 37}Z" fill="#5c6888"/><path d="M${x - 24} ${y - 10}Q${x - 20} ${y - 30} ${x - 4} ${y - 33}" fill="none" stroke="#fff6e4" stroke-width="3.400" stroke-linecap="round"/><circle cx="${x}" cy="${y - 42}" r="5" fill="#dce4f4"/>`;
  b += chair(676, 672) + table(868, 500, -8) + plate(796, 512) + cloche(928, 514) + cup(832, 510, 0.8) + seat(966, 676, 5);
  b += chair(1058, 672) + `<g class="lurk" data-at="2" clip-path="url(#md-z)">${him(1206, 676, 446, { rim: '#ffb98a', arms: 0 })}</g>` + table(1248, 500, 62, `<g class="lurk" data-at="2">${grip(1150, 506, 1.05, -4)}${grip(1256, 506, 1.05, 4)}</g>`) + plate(1206, 513) + cup(1364, 512, 0.8) + seat(1330, 680, -6);

  // the nearest table's silver, against the light
  const front = `<g class="lurk" data-at="3">${guest(180, 700, 380, 'bowler')}${guest(640, 704, 400, 'cloche')}${guest(1012, 712, 430, 'top')}${guest(1150, 682, 350, 'plume', -1)}${guest(1384, 728, 420, 'bowler')}${him(420, 936, 760, { lamp: 'md-h', rim: '#ffb98a' })}</g>`
    + `<path d="M-10 900V640Q24 690 30 760Q60 700 98 686Q84 750 66 806Q110 776 152 778Q120 820 92 852Q140 846 172 866L150 900Z" fill="${DARK}"/>` + inkline('M-10 644Q22 692 28 758M34 762Q62 704 97 688M70 806Q110 778 150 779M94 854Q140 848 170 867', '#4fb8a0', 2.6)
    + `<path d="M1196 900Q1230 836 1300 832H1620V900Z" fill="${DARK}"/><path d="M1408 834L1396 754H1500L1488 834ZM1430 756V716Q1430 700 1440 694V650H1458V694Q1468 700 1468 716V756ZM1544 834v-44m-20 44h40m-46 -108h52q4 64 -26 64t-26 -64z" fill="${DARK}" stroke="${DARK}" stroke-width="5"/>` + inkline('M1200 894Q1232 838 1300 832H1396M1396 756L1407 830M1392 753H1504M1431 752V716Q1431 700 1441 694V652M1518 726q-4 64 26 64v42M1518 725h52', '#ff9a78', 2.8);
  const lamp = (x, i) => `<g class="lampswing" style="transform-box:view-box;transform-origin:${x}px 62px;animation-delay:${-i * 1.7}s"><path d="M${x} 58V90" stroke="#7a5426" stroke-width="5"/><circle class="warm" cx="${x}" cy="108" r="120" fill="url(#md-t)"/><path d="M${x - 10} 90h20l4 8h-28z" fill="${GILT}"/><circle cx="${x}" cy="112" r="17" fill="#fff2cc"/><path d="M${x + 5} 96a17 17 0 0 1 0 32a22 22 0 0 0 0 -32z" fill="#ffcf8a"/></g>`;
  const air = `<defs>${glow('md-t', LAMP, 0.6)}${glow('md-y', '#ffb47e', 0.6)}</defs>` + lamp(602, 0) + lamp(1106, 1)
    + `<circle class="flick" cx="860" cy="428" r="120" fill="url(#md-y)"/><circle class="flick" cx="1310" cy="428" r="120" fill="url(#md-y)" style="animation-delay:-1.400s"/>`
    + [[796, 500], [1206, 500]].map(([x, y], i) => `<path class="steam" d="M${x - 8} ${y}q-9 -12 0 -24t0 -24M${x + 8} ${y - 4}q-9 -12 0 -24t0 -24" fill="none" stroke="#fff6e4" stroke-width="3" opacity=".4" style="animation-delay:${-i * 2.2}s"/>`).join('')
    + `<ellipse id="rl-dining" cx="860" cy="428" rx="170" ry="150" fill="url(#md-y)" opacity=".12"/>${surge('dining', 1000, 460, 460, 270, '#ffc8a0')}`
    + `<ellipse class="batfly" cx="640" cy="160" rx="6" ry="3.400" fill="#fff2cc" opacity=".6"/>`
    + some(9, (i) => `<circle class="sparkle" cx="${600 + (i * 137) % 780}" cy="${130 + (i * 79) % 300}" r="${n1(1.5 + (i % 3) * 0.5)}" fill="#ffe3c0" style="animation-delay:${n1(-i * 0.8)}s"/>`);
  return { back: b, front, air };
};

/* ---------- Room 4: The Locomotive ---------- */
SCENES.locomotive = () => {
  const FIRE = '#ff9a4e', HOT = '#ffc98a', IRON = '#2a1a34', CU = '#c8734a';
  const pipe = (d, w = 12, c = CU, hi = '#ffd6a8') => inkline(d, '#150c1c', w + 5, 'stroke-linejoin="round" stroke-linecap="round"') + inkline(d, c, w, 'stroke-linejoin="round" stroke-linecap="round"') + inkline(d, hi, w * 0.24, `stroke-linejoin="round" stroke-linecap="round" transform="translate(${n1(-w * 0.22)} ${n1(w * 0.2)})" opacity=".85"`);
  const arch = (x, y, r, d) => `M${x - r} ${d}V${y}A${r} ${r} 0 0 1 ${x + r} ${y}V${d}Z`;
  CAB.defs = `<defs>${fade('ml-w', [0, '#150e28'], [0.45, '#3a2244'], [0.8, '#4c2a40'], [1, '#1d0f22'])}${fade('ml-b', [0, '#33234a'], [0.5, '#5c3450'], [0.8, '#6c3a48'], [1, '#2a1426'])}${fade('ml-s', [0, '#0f1440'], [0.55, '#43307e'], [0.86, '#b0648a'], [1, '#f0a088'])}${fade('ml-n', [0, '#0a1034'], [0.45, '#1c3266'], [0.8, '#3c5a86'], [1, '#54729a'])}${fade('ml-h', [0, '#fbeadc'], [0.45, '#cbb4c0'], [1, '#5c4a78'])}${fade('ml-o', [0, '#d8562e'], [0.4, '#ff9c3e'], [0.8, '#ffe08a'], [1, '#fff6c8'])}${fade('ml-p', [0, '#7a3e3c'], [0.4, '#3a1c30'], [1, DARK])}${glow('ml-f', FIRE, 0.8)}${glow('ml-l', '#ffd08a', 0.9)}${glow('ml-r', '#ff5a4a', 0.9)}${glow('ml-k', '#5affa0', 0.95)}${fade('ml-c', [0, '#ffe2a8', 0.5], [1, '#ffe2a8', 0])}`
    + `<clipPath id="ml-a"><path d="${arch(196, 246, 88, 366)}"/></clipPath><clipPath id="ml-d"><path d="${arch(924, 246, 88, 366)}"/></clipPath></defs>`;
  let b = CAB.defs;

  // out of the side of the cab: the night, and the hut with the frame in it
  CAB.land = face(rect(1040, -10, 570, 920), 'url(#ml-n)') + stars(34, 1080, 6, 520, 70, 23) + ridge(1080, 1610, 560, 60, 66, '#1c2c58', 5, 760) + face(rect(1040, 716, 570, 190), '#16203f') + ridge(1040, 1610, 724, 16, 24, '#0f1732', 8, 910);
  CAB.hut = face(rect(1138, 92, 480, 640), 'url(#ml-h)') + inkline(some(17, (i) => `M1138 ${128 + i * 36}H1610`), '#7d6a8c', 2.6, 'opacity=".6"') + inkline(some(17, (i) => `M1138 ${131 + i * 36}H1610`), '#fff6ec', 1.6, 'opacity=".5"') + `<ellipse class="warm" cx="1362" cy="180" rx="330" ry="260" fill="url(#ml-l)"/>` + face([[1318, 128], [1406, 128], [1560, 560], [1164, 560]], 'url(#ml-c)');
  CAB.hut += slab(rect(1138, 100, 16, 632), -4, 0, '#fff6ec', '#7d6a8c') + side([[1108, 104], [1620, 104], [1620, 46], [1150, 46]], 0, 6, '#ffcf98') + face([[1108, 104], [1620, 104], [1620, 46], [1150, 46]], '#2a2450') + inkline(some(8, (i) => `M${1170 + i * 60} 48L${1140 + i * 66} 102`), '#171436', 3) + inkline('M1150 46H1620', '#8fa8e8', 3);
  CAB.hut += inkline('M1362 104V112', '#171436', 8) + `<path d="M1314 132Q1322 108 1362 108T1410 132Z" fill="#23405c"/><path d="M1314 132Q1322 108 1362 108" fill="none" stroke="#9fd0e8" stroke-width="3"/><path d="M1344 132a18 15 0 0 0 36 0z" fill="#fff6d8"/>` + slab(rect(1144, 690, 470, 14), 0, -6, '#ffe2c4', '#7d5a6c') + face(rect(1150, 704, 460, 34), '#3a2c54') + inkline(some(8, (i) => `M${1190 + i * 58} 706V736`), '#1c1638', 4);

  b += CAB.land + CAB.hut;

  // he has come alongside, and he has hold of the rail
  b += `<g class="lurk" data-at="1">${him(1112, 792, 470, { c: '#0d0a1c', rim: '#ffcf98', arms: 0 })}</g>`;

  // the cab: iron, rivets, and the light of the fire on all of it
  b += face([[-10, -10], [1094, -10], [1094, 910], [-10, 910]], 'url(#ml-w)') + inkline('M52 96V760M330 60V240M790 60V240', '#150c1c', 4) + dots(some(17, (i) => ' ').split('').flatMap((_, i) => [[42, 110 + i * 40], [62, 110 + i * 40]]), 3, '#150c1c') + `<circle class="warm" cx="560" cy="600" r="640" fill="url(#ml-f)" opacity=".8"/>`;
  // two round-headed windows, and the line ahead in them
  const ahead = (x, id, more) => `<path d="${arch(x, 246, 104, 384)}" fill="#1a1024"/><path d="${arch(x, 246, 99, 378)}" fill="#6c3f50"/><path d="${arch(x, 246, 88, 366)}" fill="url(#ml-s)"/><g clip-path="url(#${id})">${stars(16, x - 88, 160, 176, 90, x)}${more}</g>` + `<path d="M${x - 88} 366V246A88 88 0 0 1 ${x + 88} 246" fill="none" stroke="#1a1024" stroke-width="5"/>` + slab(rect(x - 112, 376, 224, 13), 0, 5, HOT, '#54304a') + dots(arc(x, 246, 94, 94, 188, 352, 11), 2.6, '#1a1024');
  const pole = (x, y, h) => `<path d="M${x} ${y}V${y - h}M${n1(x - h * 0.2)} ${n1(y - h * 0.88)}H${n1(x + h * 0.2)}M${n1(x - h * 0.16)} ${n1(y - h * 0.74)}H${n1(x + h * 0.16)}" stroke="#1d1238" stroke-width="${n1(Math.max(2, h * 0.05))}"/>`;
  CAB.signal = (moving) => { const n = (a, at) => moving ? `<g data-a="${a}" style="transform-origin:${at}">` : '<g>';
    return `${n('signal', '964px 356px')}<circle${moving ? ' data-a="stop"' : ''} class="warm" cx="966" cy="222" r="60" fill="url(#ml-r)"/>${moving ? '<circle data-a="clear" cx="966" cy="222" r="60" fill="url(#ml-k)" opacity="0"/>' : ''}` + face(rect(960, 196, 9, 160), '#1d1238') + inkline('M961 198V356', '#ff9a8a', 1.8) + n('arm', '966px 210px') + slab([[968, 206], [1004, 200], [1004, 214], [968, 220]], 0, -2, '#ffd0c0', '#d8402e') + `</g><circle cx="966" cy="222" r="6.500" fill="#ffd8cc"/><circle${moving ? ' data-a="stop"' : ''} cx="966" cy="222" r="4" fill="#ff4a3a"/></g>`; };
  CAB.pole = pole; CAB.poles = [8.2, 7.2, 6.2, 5.2, 4.2, 3.2, 2.2, 1.2].map((z) => pole(...CAB.along(z).map(n1))).join('');
  b += ahead(196, 'ml-a', ridge(100, 290, 322, 34, 38, '#6a4a92', 7, 370) + face([[100, 334], [292, 326], [292, 372], [100, 372]], '#2a1c4e') + CAB.poles + inkline(line([0.9, 1.2, 2.2, 3.2, 4.2, 9].map((z) => { const [x, y, h] = CAB.along(z); return [x, y - h * 0.88]; })), '#1d1238', 1.8) + inkline('M300 336L100 366M300 341L100 384', '#f0b09a', 2.4, 'opacity=".8"'));
  b += ahead(924, 'ml-d', ridge(830, 1020, 318, 40, 34, '#6a4a92', 9, 370) + face([[826, 326], [1020, 334], [1020, 372], [826, 372]], '#2a1c4e') + inkline('M820 336L1020 366M820 341L1020 384', '#f0b09a', 2.4, 'opacity=".8"') + CAB.signal() + `<g class="lurk" data-at="0">${him(890, 356, 112, { c: '#120a24', rim: '#ffb0a0', lamp: 'ml-l' })}</g>`);
  // the boiler: a wall of it, riveted, with the fire door standing open
  b += `<path d="M314 780V426A246 246 0 0 1 806 426V780Z" fill="#150c1c"/><path d="M322 780V426A238 238 0 0 1 798 426V780Z" fill="#8a4a4c"/><path d="M336 780V426A224 224 0 0 1 784 426V780Z" fill="url(#ml-b)"/>` + dots(arc(560, 426, 231, 231, 182, 358, 25).concat(some(8, () => ' ').split('').flatMap((_, i) => [[329, 456 + i * 40], [791, 456 + i * 40]])), 3.6, '#2a1426') + `<path d="M337 778V426A223 223 0 0 1 783 426V778" fill="none" stroke="#150c1c" stroke-width="3"/>`;
  b += pipe('M560 214V150Q560 124 534 124H470', 13) + pipe('M640 236Q640 178 700 150H748Q770 150 770 120V20', 11) + pipe('M452 356V396Q452 412 436 412H388Q372 412 372 428V700', 12) + pipe('M668 356V396Q668 412 684 412H732Q748 412 748 428V700', 12) + pipe('M388 470H440M732 470H680', 8, GILT, '#fff0c0');
  // water glasses
  b += [420, 700].map((x) => face(rect(x - 13, 432, 26, 132), '#150c1c') + face(rect(x - 6, 446, 12, 104), '#bfe6ea', 'opacity=".28"') + face(rect(x - 6, x < 560 ? 492 : 486, 12, x < 560 ? 58 : 64), '#7fd8e0') + inkline(`M${x - 3} 448V548`, '#ffffff', 2, 'opacity=".7"') + slab(rect(x - 15, 428, 30, 14), 0, -3, '#fff0c0', GILT) + slab(rect(x - 15, 552, 30, 14), 0, -3, '#fff0c0', GILT) + inkline(`M${x - 24} 558h48`, GILT, 5)).join('');
  // the gauges
  const gauge = (x, y, r, a) => `<circle cx="${x + 3}" cy="${y + 5}" r="${r + 9}" fill="#150c1c"/><circle cx="${x}" cy="${y}" r="${r + 7}" fill="${GILT}"/><path d="M${n1(x - (r + 4) * 0.7)} ${n1(y + (r + 4) * 0.7)}A${r + 4} ${r + 4} 0 0 0 ${n1(x + (r + 4) * 0.7)} ${n1(y + (r + 4) * 0.7)}" fill="none" stroke="#ffeec0" stroke-width="3.400"/><circle cx="${x}" cy="${y}" r="${r}" fill="#2a1828"/><circle cx="${x}" cy="${y}" r="${r - 3}" fill="${CREAM}"/>` + `<path d="${line(arc(x, y, r * 0.76, r * 0.76, 330, 400, 8))}" fill="none" stroke="#d8402e" stroke-width="${n1(r * 0.14)}"/>` + inkline(some(9, (i) => { const A = (150 + i * 30) * Math.PI / 180; return `M${n1(x + r * 0.62 * Math.cos(A))} ${n1(y + r * 0.62 * Math.sin(A))}L${n1(x + r * 0.84 * Math.cos(A))} ${n1(y + r * 0.84 * Math.sin(A))}`; }), INKY, r * 0.05) + (a === null ? '' : inkline(`M${x} ${y}L${n1(x + r * 0.7 * Math.cos(a * Math.PI / 180))} ${n1(y + r * 0.7 * Math.sin(a * Math.PI / 180))}`, '#a8281e', r * 0.09, 'stroke-linecap="round"') + `<circle cx="${x}" cy="${y}" r="${n1(r * 0.13)}" fill="${INKY}"/>`);
  b += gauge(560, 290, 56, null) + gauge(448, 326, 36, 250) + gauge(672, 326, 36, 215);
  const wheel = (x, y, r) => `<path d="M${x} ${y}V${y + r + 22}" stroke="#150c1c" stroke-width="12"/><path d="M${x} ${y}V${y + r + 20}" stroke="${GILT}" stroke-width="7"/><circle cx="${x + 2}" cy="${y + 3}" r="${r}" fill="none" stroke="#150c1c" stroke-width="10"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#c8402e" stroke-width="8"/><path d="M${x - r} ${y}H${x + r}M${n1(x - r * 0.5)} ${n1(y - r * 0.86)}L${n1(x + r * 0.5)} ${n1(y + r * 0.86)}M${n1(x + r * 0.5)} ${n1(y - r * 0.86)}L${n1(x - r * 0.5)} ${n1(y + r * 0.86)}" stroke="#c8402e" stroke-width="5"/><path d="M${n1(x - r * 0.8)} ${n1(y + r * 0.6)}A${r} ${r} 0 0 0 ${n1(x + r * 0.8)} ${n1(y + r * 0.6)}" fill="none" stroke="#ffb08a" stroke-width="2.600"/><circle cx="${x}" cy="${y}" r="6" fill="${GILT}"/>`;
  b += wheel(500, 396, 21) + wheel(620, 396, 21);
  // the fire hole, its two doors thrown back, and the shelf
  b += `<ellipse cx="560" cy="592" rx="250" ry="180" fill="url(#ml-f)"/><path d="M436 690V578A124 112 0 0 1 684 578V690Z" fill="#150c1c"/><path d="M442 690V578A118 106 0 0 1 678 578V690Z" fill="#a85a42"/>` + dots(arc(560, 578, 109, 97, 190, 350, 9), 3.4, '#3a1626') + `<path d="M462 690V582A98 86 0 0 1 658 582V690Z" fill="#2a0f1a"/><path d="M468 690V584A92 80 0 0 1 652 584V690Z" fill="url(#ml-o)"/>`;
  b += [[-1, 436], [1, 684]].map(([d, x]) => `<path d="M${x} 540Q${x + 70 * d} 546 ${x + 74 * d} 616T${x} 690Z" fill="#150c1c"/><path d="M${x} 546Q${x + 62 * d} 552 ${x + 66 * d} 616T${x} 684Z" fill="#4c2a3a"/><path d="M${x + 4 * d} 548Q${x + 20 * d} 612 ${x + 4 * d} 682" fill="none" stroke="${HOT}" stroke-width="6"/><path d="M${x + 24 * d} 580H${x + 50 * d}M${x + 26 * d} 650H${x + 50 * d}" stroke="#150c1c" stroke-width="6"/><circle cx="${x + 44 * d}" cy="616" r="7" fill="${GILT}"/>`).join('');
  b += slab(rect(424, 690, 272, 16), 0, -7, '#ffe6b0', '#8a4438') + face(rect(424, 706, 272, 8), '#150c1c') + face(rect(330, 726, 460, 40), '#2a1426') + dots(some(12, () => ' ').split('').map((_, i) => [352 + i * 38, 746]), 3.4, '#7a4444');

  // the roof, curved
  b += `<path d="M-10 -10H1094V92Q820 34 548 34T-10 92Z" fill="#0f0a1e"/><path d="M-10 95Q276 37 548 37T1094 95" fill="none" stroke="#a85a48" stroke-width="5"/>` + dots(some(22, () => ' ').split('').map((_, i) => { const x = 14 + i * 51, u = (x - 548) / 550; return [x, 22 + 56 * u * u]; }), 3, '#4a2a40');

  // the footplate, and coal all over it
  b += face([[-10, 764], [1094, 764], [1138, 910], [-10, 910]], 'url(#ml-p)') + inkline('M-10 765H1094L1138 910', HOT, 3, 'opacity=".7"') + inkline(some(9, (i) => { const x = 60 + i * 125; return `M${x} 768L${n1(560 + (x - 560) * 1.6)} 910`; }) + 'M-10 822H1112', '#150c1c', 4) + face([[470, 768], [650, 768], [800, 910], [320, 910]], '#ffb45e', 'opacity=".34"') + `<ellipse cx="560" cy="792" rx="360" ry="64" fill="url(#ml-f)"/>`;
  const lump = (x, y, r, k = 1) => `<path d="M${n1(x - r)} ${y}L${n1(x - r * 0.7)} ${n1(y - r * 0.7)}L${n1(x - r * 0.1)} ${n1(y - r)}L${n1(x + r * 0.7)} ${n1(y - r * 0.75)}L${n1(x + r)} ${n1(y - r * 0.1)}L${n1(x + r * 0.5)} ${n1(y + r * 0.2)}H${n1(x - r * 0.6)}Z" fill="#120a1a"/><path d="M${n1(x - r)} ${y}L${n1(x - r * 0.7)} ${n1(y - r * 0.7)}L${n1(x - r * 0.1)} ${n1(y - r)}L${n1(x + r * 0.7)} ${n1(y - r * 0.75)}" fill="none" stroke="${k ? HOT : '#8a5a5a'}" stroke-width="2.200" stroke-linejoin="round"/>`;
  b += [[372, 800, 13], [402, 806, 9], [724, 796, 12], [756, 804, 16], [790, 798, 9], [640, 838, 10], [300, 830, 14], [962, 822, 12]].map((l) => lump(...l)).join('');
  // a shovel, and an oil can
  b += inkline('M842 470L866 690', '#150c1c', 14, 'stroke-linecap="round"') + inkline('M842 470L866 690', '#a8643f', 9, 'stroke-linecap="round"') + inkline('M839 472L862 688', HOT, 2.4) + inkline('M826 466L860 460', '#a8643f', 11, 'stroke-linecap="round"') + face([[838, 686], [890, 680], [900, 764], [860, 778], [842, 760]], '#54405c') + inkline('M890 680L838 686L842 760', HOT, 3) + `<ellipse cx="984" cy="766" rx="48" ry="8" fill="#0c0612" opacity=".6"/><path d="M952 764V712Q952 700 964 698H1004Q1016 700 1016 712V764Z" fill="#7a3a44"/><path d="M970 698V682H998V698Z" fill="#54283a"/><path d="M956 716L914 650L908 654L952 728Z" fill="#54283a"/><path d="M953 762V712Q953 700 964 699M953 722L910 654" fill="none" stroke="${HOT}" stroke-width="3"/>`;
  // the edge of the cab, and the rail you climb in by
  b += slab(rect(1060, 40, 34, 870), -5, 0, HOT, '#54304a') + dots(some(20, () => ' ').split('').map((_, i) => [1077, 80 + i * 42]), 3.6, '#1a1024') + `<path d="M1094 700H1150L1156 716H1094Z" fill="#1a1024"/><path d="M1094 790H1158L1164 806H1094Z" fill="#1a1024"/>` + inkline('M1094 700H1150M1094 790H1158', '#8fa8e8', 3);

  CAB.him = him(1300, 1010, 900, { lamp: 'ml-l', rim: '#ffcf98', punch: 1 });
  const front = `<path d="M1108 340V770" stroke="#150c1c" stroke-width="14" stroke-linecap="round"/><path d="M1108 340V770" stroke="${GILT}" stroke-width="9" stroke-linecap="round"/><path d="M1105.500 344V766" stroke="#fff0c0" stroke-width="2.400"/>` + slab(rect(1090, 352, 22, 12), 0, 0, '#000', GILT) + slab(rect(1090, 744, 22, 12), 0, 0, '#000', GILT) + `<g class="lurk" data-at="1">${grip(1110, 470, 1.15, 90)}</g>`
    // the tender's coal, right behind you
    + `<path d="M-10 910V812L34 786L76 800L104 772L160 780L196 812L250 822L286 856L340 870L372 910Z" fill="${DARK}"/>` + inkline('M34 787L76 801L104 773L160 781L196 813L250 823L286 857L340 871L370 906', FIRE, 3, 'stroke-linejoin="round"') + `<path d="M76 801L92 836L150 850M160 781L170 812L128 830M250 823L238 856L282 880" fill="none" stroke="#3a1c30" stroke-width="4"/>`
    + `<g class="lurk" data-at="2">${CAB.him}</g>`;
  const air = `<defs>${glow('ml-y', FIRE, 0.7)}${glow('ml-z', '#c4d6f6', 0.6)}<clipPath id="ml-q"><path d="M1096 0H1610V910H1140L1096 772Z"/></clipPath><clipPath id="ml-m"><path d="M468 690V584A92 80 0 0 1 652 584V690Z"/></clipPath></defs>`
    + `<g clip-path="url(#ml-m)"><path class="flame" d="M474 700Q462 640 494 606Q498 636 516 642Q510 594 548 562Q552 610 578 628Q590 600 584 580Q630 616 646 700Z" fill="#ffb03e"/><path class="flame" d="M496 700Q490 656 518 632Q522 656 538 660Q540 626 562 610Q568 646 590 658Q604 646 602 630Q628 662 626 700Z" fill="#ffe28a" style="animation-delay:.18s"/><path class="flame" d="M522 700Q520 676 540 662Q548 678 560 676Q564 660 574 652Q596 676 594 700Z" fill="#fffbe0" style="animation-delay:.31s"/></g>`
    + `<circle class="flick" cx="560" cy="620" r="260" fill="url(#ml-y)"/><ellipse id="rl-locomotive" cx="560" cy="640" rx="380" ry="260" fill="url(#ml-y)" opacity=".12"/>${surge('locomotive', 560, 600, 480, 320, '#ffb45e')}`
    + `<g class="swing" style="transform-box:view-box;transform-origin:560px 290px">${inkline('M560 290L586 262', '#a8281e', 5, 'stroke-linecap="round"')}</g><circle cx="560" cy="290" r="7" fill="${INKY}"/>`
    + [[590, 640, 3], [520, 650, 2.4], [622, 660, 2.6], [560, 630, 2], [480, 660, 2.2], [646, 640, 2]].map(([x, y, r], i) => `<circle class="emberfly" cx="${x}" cy="${y}" r="${r}" fill="#ffd08a" style="animation-delay:${n1(0.5 + i * 2.6)}s"/>`).join('')
    + `<path class="steam" d="M470 118q-14 -14 0 -28t0 -28M486 122q-12 -12 0 -24t0 -24" fill="none" stroke="#f0e4f0" stroke-width="7" stroke-linecap="round" opacity=".4"/><g clip-path="url(#ml-q)"><ellipse class="fogdrift" cx="1330" cy="800" rx="420" ry="76" fill="url(#ml-z)"/><ellipse class="fogdrift" cx="1470" cy="850" rx="400" ry="70" fill="url(#ml-z)" style="animation-delay:-7s"/></g>`
    + some(7, (i) => `<circle class="sparkle" cx="${1190 + (i * 97) % 360}" cy="${170 + (i * 83) % 300}" r="${n1(1.5 + (i % 3) * 0.5)}" fill="#fff0d0" style="animation-delay:${n1(-i * 0.8)}s"/>`);
  return { back: b, front, air };
};

const WRONG_BEATS=[
  "From the far end of the corridor: the crisp, unhurried CLICK of a ticket punch. One seat closer than last time.",
  "The gas lamps dim in sequence, front of the car to back — the way they do when someone walks past them.",
  "In the window's reflection, for half a heartbeat, every seat in the car is occupied. Then they're not.",
  "The train slows — almost stops — then hauls forward again, as though something climbed aboard.",
  "A voice two cars back, muffled and courteous: “Tickets, please.” Nobody answers it anymore."
];
const WRONG_SOUNDS=['punch','lampsout','whistle','brakes','breath'];

/* ============================================================
   THE DRAWINGS, AND THE ROOMS THEY STAND IN

   Every prop is drawn once and used twice: large in the close-up, and small
   standing in the room, so what you can see from across the car is exactly
   what you read when you lean in.
   ============================================================ */
const C = ART.COL, I = ART.INK, W = ART.words, GL = ART.glyph;

/* ============================================================
   ROOM 1 — THE BAGGAGE CAR
   The line is framed on the wall, station by station, and wherever
   the Midnight Special stops it carries the train's crescent. Four
   trunks wait to be put off, each labelled for its station; the mail
   cage wants their straps in the order they leave the train. Inside
   are the night's collected tickets, and only some of them carry the
   Conductor's own punch. The gangway out wants a ticket punched for
   every stop.
   ============================================================ */
const M = { wall: '#3a1f26', wood: '#7a4a3c', woodDark: '#2a1620', woodLip: '#eab077', brass: GILT, brassDark: '#8a5f2c',
            paper: CREAM, paperDark: '#c9b48c', ink: '#2b1828', night: '#141233', lamp: LAMP, red: '#a3322a', iron: '#4a3f55' };
const INKY = M.ink, SHEEN = '#ffd9a8', GOLD = '#ffd36a';
/** Leather, brass and steel as this train has them: lighter at the top, nearly night at the bottom. */
const HIDE = fade('hd', [0, '#a0604a'], [0.5, '#74403c'], [1, '#43232c']), PLUM = fade('pl', [0, '#7c4a5e'], [0.5, '#573046'], [1, '#33182e']), BRASSY = fade('br', [0, '#f2cd7a'], [0.45, '#c8953e'], [1, '#7d5526']), STEELY = fade('sl', [0, '#a79db8'], [0.5, '#6a5f7c'], [1, '#38304a']);

/* ---- the line: ten stations from the terminus to the junction ---- */
const LINE = ['crown', 'anchor', 'bell', 'key', 'tower', 'star', 'mountain', 'leaf', 'fish', 'flag'];
const STOPS = ['anchor', 'key', 'star', 'leaf', 'fish'];               // where the Midnight Special stops
const LINE_AT = [[56, 254], [118, 186], [184, 128], [258, 150], [314, 222], [382, 252], [446, 204], [488, 132], [540, 168], [566, 246]];
// a disc with a second disc of the same size, shifted right, taken out of it: the horns point right
const crescent = (x, y, r, fill) => { const hx = (x + r * 0.3).toFixed(1), t = (y - r * 0.954).toFixed(1), b = (y + r * 0.954).toFixed(1);
  return `<path d="M${hx} ${t}A${r} ${r} 0 1 0 ${hx} ${b}A${r} ${r} 0 0 1 ${hx} ${t}Z" fill="${fill}"/>`; };
const roundel = (name, x, y, r = 22) => `<circle cx="${n1(x + r * 0.08)}" cy="${n1(y + r * 0.16)}" r="${r}" fill="#0c0612" opacity=".4"/><circle cx="${x}" cy="${y}" r="${r}" fill="${INKY}"/><circle cx="${x}" cy="${y}" r="${n1(r * 0.86)}" fill="${CREAM}"/>` + GL(name, x - r * 0.62, y - r * 0.62, r * 1.24, INKY);
const loco = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" fill="${c}" d="M0 0V-24H-3V-29H19V-24H17V-19H32V-33H29V-37H41V-33H38V-19H44Q50 -17 50 -9T46 0ZM5 -23V-13H13V-23ZM10 6a7 7 0 1 0 .1 0ZM27 6a7 7 0 1 0 .1 0ZM42 6a5 5 0 1 0 .1 0Z" fill-rule="evenodd"/>`;
const mapArt = { w: 600, h: 360, body: (() => {
  let b = `<defs>${fade('ln-s', [0, '#1b2160'], [0.5, '#4b3080'], [0.8, '#a05580'], [1, '#e08a7c'])}${fade('ln-f', [0, '#8a5040'], [1, '#4a2730'])}</defs>` + slab(rect(4, 10, 590, 346), 5, -6, SHEEN, 'url(#ln-f)') + face(rect(18, 24, 562, 318), '#1a0f2a') + face(rect(22, 28, 554, 310), 'url(#ln-s)');
  b += ridge(22, 570, 306, 74, 92.333, '#6a3f86', 6, 338) + ridge(22, 570, 326, 48, 69.25, '#33215c', 11, 338) + inkline('M22 338V28H576', GILT, 3) + inkline('M22 338H576V28', '#8a5f2c', 3);
  // the line, and at its far end the junction, forking
  const road = `M${LINE_AT.map(p => p.join(' ')).join('L')}`, fork = 'M562 244L572 216M562 248L572 278';
  b += inkline(road, '#170d28', 18, 'stroke-linejoin="round"') + inkline(fork, '#170d28', 14) + inkline(road, CREAM, 7, 'stroke-linejoin="round"') + inkline(fork, CREAM, 6);
  LINE.forEach((s, i) => {
    const [x, y] = LINE_AT[i];
    // straight above the station: up and to the right put the anchor's crescent on the track, half way to the bell
    if (STOPS.includes(s)) b += crescent(x - 3, y - 39, 13, GOLD);
    b += roundel(s, x, y, 23);
  });
  // the key in the corner: the crescent is the Midnight Special
  return b + face(rect(440, 288, 126, 40), '#170d28', 'opacity=".86"') + crescent(462, 308, 13, GOLD) + inkline('M482 308H502', CREAM, 4) + loco(510, 317, 0.92, CREAM);
})() };

/* ---- the trunks, each strapped in its colour and labelled for its station ---- */
const TRUNKS = [['red', 'star'], ['yellow', 'fish'], ['blue', 'anchor'], ['green', 'key']];      // as they stand, left to right
const DROP = TRUNKS.slice().sort((a, b) => LINE.indexOf(a[1]) - LINE.indexOf(b[1])).map(t => t[0]);
const trunksArt = { w: 880, h: 300, body: `<defs>${HIDE}${PLUM}${BRASSY}</defs>` + TRUNKS.map(([col, to], i) => {
  const x = 18 + i * 216, y = 98 + (i % 2) * 16, w = 186, h = 188 - (i % 2) * 16, c = x + w / 2, cap = (X, Y, sx, sy) => `<path d="M${X} ${Y}h${34 * sx}l${-6 * sx} ${10 * sy}h${-18 * sx}v${18 * sy}l${-10 * sx} ${6 * sy}Z" fill="url(#br)"/>`;
  let b = slab(rect(x, y, w, h), 7, -7, SHEEN, `url(#${i % 2 ? 'pl' : 'hd'})`) + face(rect(x, y + 48, w, 5), '#1d0f1a') + inkline(`M${x} ${y + 54.500}H${x + w}`, SHEEN, 1.8, 'opacity=".45"');
  b += [0.17, 0.79].map((f) => face(rect(x + w * f, y, 9, h), '#2a1420', 'opacity=".55"') + inkline(`M${n1(x + w * f + 10)} ${y}V${y + h}`, SHEEN, 1.6, 'opacity=".4"')).join('') + dots([0.17, 0.79].flatMap((f) => [0.12, 0.42, 0.68, 0.9].map((g) => [x + w * f + 4.5, y + h * g])), 2.4, GILT);
  b += cap(x, y, 1, 1) + cap(x + w, y, -1, 1) + cap(x, y + h, 1, -1) + cap(x + w, y + h, -1, -1);
  // its strap, its buckle and its handle
  b += face(rect(c - 20, y - 1, 40, h + 1), '#1d0f1a', 'opacity=".5"') + face(rect(c - 17, y, 34, h), C[col]) + face([[c - 17, y], [c + 17, y], [c + 24, y - 7], [c - 10, y - 7]], C[col]) + face([[c - 17, y], [c + 17, y], [c + 24, y - 7], [c - 10, y - 7]], '#fff', 'opacity=".45"') + inkline(`M${c + 13} ${y + 3}V${y + h - 3}`, '#fff', 2.6, 'opacity=".45"') + inkline(`M${c - 13} ${y + 3}V${y + h - 3}`, '#120818', 2.6, 'opacity=".3"');
  b += slab(rect(c - 25, y + 60, 50, 36), 3, -4, '#fff0c0', 'url(#br)') + face(rect(c - 15, y + 69, 30, 18), C[col]) + face(rect(c - 15, y + 69, 30, 18), '#120818', 'opacity=".35"') + slab(rect(c - 3, y + 66, 6, 25), 1.5, 0, '#fff0c0', '#8a5f2c');
  b += inkline(`M${c - 30} ${y + 1}q4 -27 34 -27t38 25`, '#1d0f1a', 10) + inkline(`M${c - 26} ${y - 10}q8 -14 30 -14q16 0 26 8`, SHEEN, 2.4, 'opacity=".7"');
  // the label, tied to the handle by its string
  const lx = c + 34, ly = y - 82;
  return b + `<g transform="rotate(${8 - i * 5} ${lx + 38} ${ly + 34})">` + face([[lx + 5, ly + 7], [lx + 81, ly + 7], [lx + 81, ly + 75], [lx + 5, ly + 75]], '#0c0612', 'opacity=".4"') + slab([[lx, ly + 12], [lx + 12, ly], [lx + 76, ly], [lx + 76, ly + 68], [lx + 12, ly + 68], [lx, ly + 56]], 2, -3, '#fffbee', CREAM) + roundel(to, lx + 43, ly + 34, 26) + `<circle cx="${lx + 9}" cy="${ly + 34}" r="4.500" fill="${INKY}"/></g>` + inkline(`M${c + 24} ${y - 12}Q${c + 24} ${ly + 44} ${lx + 9} ${ly + 38 - i * 2}`, '#e8d3a0', 3);
}).join('') };

/* ---- the mail cage, and the tickets collected inside it ---- */
const cagePlate = ART.svg(560, 90, `<defs>${BRASSY}</defs>` + slab(rect(4, 7, 550, 78), 3, -4, '#fff0c0', 'url(#br)') + face(rect(14, 17, 530, 58), INKY) + dots([[20, 23], [538, 23], [20, 69], [538, 69]], 2, GILT)
  + crescent(50, 46, 17, GOLD) + inkline('M76 46H500L522 28M500 46L522 64', CREAM, 6, 'stroke-linejoin="round" stroke-linecap="round"')
  + [0, 1, 2, 3].map(i => `<circle cx="${130 + i * 110}" cy="46" r="21" fill="${INKY}"/><circle cx="${130 + i * 110}" cy="46" r="18" fill="${CREAM}"/>` + W(130 + i * 110, 54, String(i + 1), { size: 23, fill: INKY, weight: 700, face: 'num' })).join(''));
function cageBody(st) {
  const bar = (d) => inkline(d, '#150a18', 6.5) + inkline(d, '#8f7690', 3) + inkline(d, '#f0d0c0', 1, 'opacity=".8" transform="translate(-1 -.8)"');
  let b = `<defs>${fade('cg-a', [0, '#4a2c46'], [0.5, '#2c1834'], [1, '#140a1e'])}${BRASSY}${HIDE}${glow('cg-l', LAMP, 0.55)}</defs>` + face(rect(10, 10, 260, 352), 'url(#cg-a)');
  // letters nobody will be reading, in their pigeonholes
  b += some(3, (j) => some(6, (i) => { const x = 24 + i * 39.5, y = 26 + j * 36, k = (i * 5 + j * 3) % 7; return face(rect(x, y, 34, 31), '#1a0e22') + some(k > 4 ? 0 : 2 + (k % 3), (n) => face([[x + 5 + n * 7, y + 30], [x + 7 + n * 7, y + 7 + ((n + k) % 3) * 4], [x + 11 + n * 7, y + 7 + ((n + k) % 3) * 4], [x + 9 + n * 7, y + 30]], ['#d8c3b0', '#b098b0', '#f0dcc0'][(n + k) % 3])); })) + slab(rect(16, 136, 248, 9), -2, -4, SHEEN, '#6a3e3c');
  // the guard's ticket box
  b += st.solved ? `<ellipse cx="142" cy="200" rx="110" ry="80" fill="url(#cg-l)"/>` + slab(rect(16, 246, 248, 9), -2, -4, SHEEN, '#6a3e3c') + face([[94, 188], [190, 188], [184, 160], [100, 160]], '#a0604a') + some(7, (i) => face([[100 + i * 12, 214], [98 + i * 12, 180 - (i % 3) * 5], [109 + i * 12, 179 - (i % 3) * 5], [111 + i * 12, 214]], ['#f3e6c6', '#cfe0c4', '#f0cfc8'][i % 3])) + slab(rect(90, 200, 104, 46), -4, -4, SHEEN, 'url(#hd)') + face(rect(126, 214, 32, 18), 'url(#br)') + crescent(142, 223, 6, INKY) : '';
  const sack = (x, y, w, h) => `<path d="M${x} ${y}Q${x - 8} ${y - h * 0.5} ${x + w * 0.3} ${y - h * 0.82}L${x + w * 0.22} ${y - h}H${x + w * 0.74}L${x + w * 0.68} ${y - h * 0.82}Q${x + w + 8} ${y - h * 0.5} ${x + w} ${y}Z" fill="#b98c6a"/><path d="M${x + w * 0.52} ${y}Q${x + w * 0.8} ${y - h * 0.5} ${x + w * 0.62} ${y - h * 0.82}L${x + w * 0.68} ${y - h * 0.82}Q${x + w + 8} ${y - h * 0.5} ${x + w} ${y}Z" fill="#6d4548"/><path d="M${x + w * 0.27} ${y - h * 0.82}H${x + w * 0.7}" stroke="#2a1420" stroke-width="4.500"/><path d="M${x + 2} ${y - h * 0.3}Q${x + 4} ${y - h * 0.62} ${x + w * 0.3} ${y - h * 0.8}" fill="none" stroke="${SHEEN}" stroke-width="2.400"/>`;
  b += sack(26, 360, 74, 84) + sack(182, 360, 72, 78) + sack(98, 362, 88, 96);
  if (!st.solved) b += bar(some(9, (i) => `M${34 + i * 26.5} 14V356`)) + bar(some(5, (i) => `M14 ${62 + i * 62}H266`));
  else b += face([[14, 14], [-34, -8], [-34, 396], [14, 356]], '#1a0e22', 'opacity=".34"') + bar(some(4, (i) => `M${2 - i * 10} ${9 - i * 4.6}V${366 + i * 8.5}`)) + bar(some(5, (i) => `M12 ${62 + i * 62}L-32 ${48 + i * 71}`)) + side([[-34, -8], [-26, -4], [-26, 388], [-34, 396]], -3, 0, '#f0d0c0') + face([[-36, -8], [-26, -4], [-26, 388], [-36, 396]], '#54384f');
  // the frame it all hangs in
  b += side(rect(2, 4, 276, 362), -4, -5, SHEEN) + `<path d="M2 4H278V366H2ZM16 18V352H264V18Z" fill="#54384f" fill-rule="evenodd"/>` + inkline('M16 352V18H264', '#1a0e22', 3) + inkline('M264 20V352H18', '#c79ab0', 1.8, 'opacity=".6"') + dots([[9, 11], [271, 11], [9, 359], [271, 359], [9, 185], [271, 185]], 2.6, '#1a0e22');
  // the tag board
  const at = st.solved ? '' : ' transform="translate(140 238)"';
  if (!st.solved) b += `<g${at}>` + face(rect(-60, -40, 128, 92), '#0c0612', 'opacity=".45"') + slab(rect(-64, -46, 128, 92), -4, -4, '#fff0c0', 'url(#br)') + face(rect(-56, -38, 112, 76), INKY) + some(4, (i) => { const x = -52 + i * 26.5; return slab([[x, -20], [x + 5, -28], [x + 18, -28], [x + 23, -20], [x + 23, 30], [x, 30]], -1.5, -2, '#fffbee', '#d8c39c') + `<circle cx="${x + 11.5}" cy="-20" r="3" fill="${INKY}"/>` + W(x + 11.5, 14, String(i + 1), { size: 17, fill: '#6a4a3c', weight: 700, face: 'num' }); }) + '</g>';
  return b;
}
const TICKETS = [   // destination, seat, the shape its punch left
  ['anchor', 7, 'crescent'], ['key', 2, 'star'], ['star', 5, 'crescent'], ['leaf', 9, 'diamond'], ['fish', 4, 'crescent'], ['bell', 8, 'heart'],
];
const HOLE = '#1a0e1c';
const punchHole = (shape, x, y, r) => shape === 'crescent' ? crescent(x, y, r, HOLE)
  : shape === 'star' ? GL('star', x - r * 1.2, y - r * 1.2, r * 2.4, HOLE)
  : shape === 'diamond' ? `<path d="M${x} ${y - r * 1.2}L${x + r} ${y}L${x} ${y + r * 1.2}L${x - r} ${y}Z" fill="${HOLE}"/>`
  : GL('heart', x - r * 1.2, y - r * 1.2, r * 2.4, HOLE);
/** A card ticket: its corners are cut, its far edge catches the light, and one end tears off. */
const ticketCard = (to, seat, shape, x, y, tint, more = '') => `<g transform="translate(${x} ${y})${more}">` + face([[6, 16], [18, 6], [182, 6], [194, 16], [194, 108], [182, 118], [18, 118], [6, 108]], '#0c0612', 'opacity=".42"') + slab([[0, 10], [10, 0], [180, 0], [190, 10], [190, 102], [180, 112], [10, 112], [0, 102]], -2, -3, '#fffdf2', tint)
  + inkline('M133 6V108', INKY, 2, 'stroke-dasharray="5 5" opacity=".7"') + inkline('M12 10H122M12 102H122', INKY, 1.6, 'opacity=".35"') + roundel(to, 40, 56, 27)
  + W(98, 73, String(seat), { size: 46, fill: INKY, weight: 700, face: 'num' }) + punchHole(shape, 162, 56, 15) + `</g>`;
const TINTS = ['#f3e6c6', '#cfe0c4', '#f0cfc8'];
const ticketsFig = ART.svg(640, 290, `<defs>${fade('tf', [0, '#5a3038'], [1, '#2c1622'])}</defs>` + face(rect(0, 0, 640, 290), 'url(#tf)') + planks(0, 0, 640, 290, { n: 4, lie: true, seam: SEAM, joints: 0, sw: 3, a: 0.6 })
  + TICKETS.map(([to, seat, shape], i) => ticketCard(to, seat, shape, 18 + (i % 3) * 206, 22 + Math.floor(i / 3) * 134, TINTS[i % 3])).join(''));

/* ---- the Conductor's punch, hanging by the gangway ---- */
const punchTool = `<path d="M90 16V34M66 62Q68 34 90 34T114 62" fill="none" stroke="#2a1420" stroke-width="8"/><path d="M69 58Q72 37 90 37" fill="none" stroke="${SHEEN}" stroke-width="2.400" opacity=".8"/>` + side(rect(80, 6, 20, 14), -3, -3, '#fff0c0') + face(rect(80, 6, 20, 14), GILT)
  // two arms on one pin, and a spring to throw them open again
  + `<path d="M104 128Q134 168 126 226Q122 262 132 284" fill="none" stroke="#241a30" stroke-width="27" stroke-linecap="round"/><path d="M104 128Q134 168 126 226Q122 262 132 284" fill="none" stroke="url(#sl)" stroke-width="20" stroke-linecap="round"/><path d="M76 128Q46 168 54 226Q58 262 48 284" fill="none" stroke="#241a30" stroke-width="27" stroke-linecap="round"/><path d="M76 128Q46 168 54 226Q58 262 48 284" fill="none" stroke="url(#sl)" stroke-width="20" stroke-linecap="round"/><path d="M70 134Q42 170 48 226Q51 256 42 278M97 134Q126 170 119 224Q115 258 124 280" fill="none" stroke="#f0e4f4" stroke-width="3.400" stroke-linecap="round" opacity=".85"/>`
  + inkline('M62 176l12 7l-10 8l14 7l-8 8l12 6M118 176l-12 7l10 8l-14 7l8 8l-12 6', GILT, 3.4)
  + side([[34, 66], [146, 66], [146, 116], [122, 138], [58, 138], [34, 116]], -4, -4, '#f6ecfa') + face([[34, 66], [146, 66], [146, 116], [122, 138], [58, 138], [34, 116]], 'url(#sl)') + face(rect(46, 76, 88, 40), '#1d1226') + `<ellipse cx="88" cy="96" rx="46" ry="22" fill="${LAMP}" opacity=".16"/>` + crescent(86, 96, 17, GOLD) + `<circle cx="90" cy="128" r="8" fill="#241a30"/><circle cx="89" cy="126.500" r="6" fill="${GILT}"/>`;
const punchArt = { w: 360, h: 300, body: `<defs>${STEELY}${fade('pw', [0, '#8a5240'], [1, '#43232c'])}${glow('pg', LAMP, 0.4)}</defs>` + face(rect(0, 0, 360, 300), 'url(#pw)') + planks(0, 0, 360, 300, { n: 7, seam: SEAM, joints: 0, sw: 3, a: 0.6 }) + `<ellipse cx="180" cy="110" rx="170" ry="130" fill="url(#pg)"/>`
  // on the ledge under it, what it has cut
  + slab(rect(0, 268, 360, 12), 0, -7, SHEEN, '#5a3330') + face(rect(0, 280, 360, 20), '#22111c') + `<g transform="translate(90 -26)">${punchTool}</g>`
  + [[34, 262, -20], [62, 264, 34], [86, 260, 80], [276, 264, 10], [304, 260, -44], [330, 264, 66], [50, 252, 140], [318, 250, 200]].map(([x, y, r], i) => `<g transform="rotate(${r} ${x} ${y})">${crescent(x, y, 9, TINTS[i % 3])}</g>`).join('') };
const punchSprite = `<defs>${STEELY}</defs>` + punchTool;

/* ---- the porter's strongbox ---- */
const SAFE_MARKS = ['fish', 'anchor', 'star'];
const SAFE = SAFE_MARKS.map(s => String(TICKETS.find(t => t[0] === s && t[2] === 'crescent')[1]));
function strongboxBody(st) {
  let b = `<defs>${STEELY}${BRASSY}${fade('sb', [0, '#75688a'], [0.5, '#4a3f5e'], [1, '#251c34'])}${glow('sb-l', LAMP, 0.5)}</defs>`;
  if (st.solved) b += slab([[22, 52], [178, 52], [190, 4], [10, 4]], -3, -4, '#f0e4f4', '#5a4e70') + face([[30, 48], [170, 48], [180, 12], [20, 12]], '#1d1428') + face(rect(14, 46, 172, 30), '#150c1e') + `<ellipse cx="100" cy="52" rx="70" ry="26" fill="url(#sb-l)"/>` + `<path d="M40 70Q34 44 56 38Q80 36 78 70Z" fill="#b98c6a"/><path d="M42 52h34" stroke="#2a1420" stroke-width="4"/>` + inkline('M104 58L160 46M106 64L162 60', '#c8bcd8', 7, 'stroke-linecap="round"') + slab(rect(8, 70, 184, 88), -4, -4, '#f0e4f4', 'url(#sb)');
  else b += slab(rect(8, 62, 184, 96), -4, 0, '#f0e4f4', 'url(#sb)') + slab(rect(4, 34, 192, 32), -4, -6, '#f6ecfa', 'url(#sl)') + face(rect(4, 62, 192, 5), '#170e20') + inkline('M74 30Q76 14 100 14T126 30', '#170e20', 9) + inkline('M80 23Q88 17 100 17', '#e8dcf0', 2.4);
  b += [[8, 1], [192, -1]].map(([x, d]) => `<path d="M${x} 158h${28 * d}l${-6 * d} -12h${-12 * d}v-16l${-10 * d} -6Z" fill="url(#br)"/>`).join('') + dots([[18, 76], [182, 76], [18, 118], [182, 118]], 3, '#170e20');
  // a wheel for each station
  return b + SAFE_MARKS.map((g, i) => { const x = 38 + i * 44; return slab(rect(x, 78, 36, 64), -2, -3, '#fff0c0', 'url(#br)') + GL(g, x + 8, 81, 20, INKY) + face(rect(x + 5, 105, 26, 31), '#170e20') + slab(rect(x + 8, 108, 20, 25), 0, 0, '#000', st.solved ? CREAM : '#cdbb9a') + (st.solved ? W(x + 18, 127, SAFE[i], { size: 19, fill: INKY, weight: 700, face: 'num' }) : inkline(`M${x + 8} 120.500h20`, '#8a765c', 2)); }).join('');
}
const porterPunch = ART.svg(420, 200, `<defs>${STEELY}${HIDE}${fade('pp', [0, '#5a3038'], [1, '#2c1622'])}</defs>` + face(rect(0, 0, 420, 200), 'url(#pp)') + planks(0, 0, 420, 200, { n: 3, lie: true, seam: SEAM, joints: 0, sw: 3, a: 0.6 }) + `<ellipse cx="206" cy="158" rx="172" ry="15" fill="#0c0612" opacity=".45"/>`
  + `<path d="M262 104Q170 146 44 132" fill="none" stroke="#1d1226" stroke-width="32" stroke-linecap="round"/><path d="M262 104Q170 146 44 132" fill="none" stroke="url(#hd)" stroke-width="25" stroke-linecap="round"/><path d="M262 96Q170 52 44 66" fill="none" stroke="#1d1226" stroke-width="32" stroke-linecap="round"/><path d="M262 96Q170 52 44 66" fill="none" stroke="url(#hd)" stroke-width="25" stroke-linecap="round"/><path d="M250 86Q168 46 46 58M250 104Q168 136 46 124" fill="none" stroke="${SHEEN}" stroke-width="3" opacity=".8"/>`
  + inkline('M150 74l8 12l-14 8l16 9l-10 14', GILT, 3.6) + slab([[246, 66], [368, 72], [384, 86], [384, 96], [258, 100]], -2, -4, '#f6ecfa', 'url(#sl)') + slab([[258, 106], [384, 104], [384, 116], [366, 130], [246, 132]], -1, -2, '#f6ecfa', 'url(#sl)') + `<circle cx="354" cy="84" r="8" fill="#1d1226"/><circle cx="262" cy="100" r="15" fill="#1d1226"/><circle cx="261" cy="98" r="12" fill="${GILT}"/><path d="M253 94a10 10 0 0 1 12 -5" fill="none" stroke="#fff0c0" stroke-width="3"/>`);

/* ---- the gangway door, and the ticket its barrier wants punched ---- */
const TICKET_BOXES = ['key', 'fish', 'crown', 'star', 'bell', 'leaf', 'tower', 'anchor', 'flag', 'mountain'];
const gangTicket = (keys) => {
  let b = `<defs>${fade('gt', [0, '#5a3038'], [1, '#2c1622'])}${fade('gt-p', [0, '#fbf1d6'], [1, '#ecdab4'])}</defs>` + face(rect(0, 0, 620, 330), 'url(#gt)') + face([[24, 42], [44, 22], [584, 22], [604, 42], [604, 300], [584, 320], [44, 320], [24, 300]], '#0c0612', 'opacity=".45"') + slab([[16, 34], [36, 14], [576, 14], [596, 34], [596, 292], [576, 312], [36, 312], [16, 292]], -3, -4, '#fffdf2', 'url(#gt-p)');
  b += crescent(58, 56, 19, '#a8702a') + inkline('M92 56H520L540 40M520 56L540 72', INKY, 5, 'stroke-linejoin="round" stroke-linecap="round"') + inkline('M34 88H578', INKY, 2, 'stroke-dasharray="5 6" opacity=".6"');
  TICKET_BOXES.forEach((s, i) => {
    const x = 42 + (i % 5) * 108, y = 102 + Math.floor(i / 5) * 102;
    const box = `<rect x="${x}" y="${y}" width="96" height="92" rx="8" fill="#0c0612" opacity="0"/>` + face([[x + 6, y], [x + 90, y], [x + 96, y + 6], [x + 96, y + 86], [x + 90, y + 92], [x + 6, y + 92], [x, y + 86], [x, y + 6]], i % 2 ? '#dfe4cc' : '#f2d8cc') + inkline(`M${x} ${y + 86}V${y + 6}L${x + 6} ${y}H${x + 90}`, '#fffdf2', 2.4) + roundel(s, x + 48, y + 46, 34);
    b += keys ? `<g data-key="${s}">${box}<g class="sw-on"><circle cx="${x + 48}" cy="${y + 46}" r="25" fill="#fffdf2"/><circle cx="${x + 48}" cy="${y + 46}" r="23" fill="${HOLE}"/><path d="M${x + 29} ${y + 38}a21 21 0 0 1 34 -10" fill="none" stroke="#000" stroke-width="5" opacity=".6"/></g></g>` : box;
  });
  return b;
};
const GW = endDoor(1466, 1592, 189.3, 221, 1466, 150);
function gangwayBody(st) {
  const { p, q } = GW, edge = (a, c, col, w) => inkline(line([a, c]), col, w);
  let b = `<defs>${across('gw-d', [0, '#a5633f'], [1, '#5a3030'])}${BRASSY}${glow('gw-l', '#ffcf7a', 0.85)}${fade('gw-c', [0, '#ffdf9a'], [1, '#e08a5a'])}</defs>` + side(q(0, 0, 1, 1), -4, 0, SHEEN) + face(q(0, 0, 1, 1), '#54303a');
  if (st.solved) {
    // folded leather, and past it the first of the sleeping cars
    b += face(q(0.09, 0.03, 0.93, 1), '#1d0f1a') + some(5, (i) => { const k = i * 0.045; return face(q(0.12 + k, 0.05 + k * 0.8, 0.9 - k, 0.985 - k * 0.45), i % 2 ? '#2f1a28' : '#5a3440'); }) + face(q(0.35, 0.21, 0.69, 0.875), 'url(#gw-c)') + face(q(0.35, 0.68, 0.69, 0.875), '#a33d44') + face(q(0.35, 0.21, 0.43, 0.875), '#7a4038') + face(q(0.62, 0.26, 0.69, 0.72), '#7a4038');
    b += `<ellipse cx="${n1(p(0.52, 0)[0])}" cy="${n1(p(0.52, 0.4)[1])}" rx="62" ry="120" fill="url(#gw-l)"/>` + face(q(0.02, 0.02, 0.2, 1), 'url(#gw-d)') + edge(p(0.2, 0.02), p(0.2, 1), SHEEN, 3) + face(q(0.07, 0.12, 0.15, 0.34), '#1d1433');
  } else {
    b += face(q(0.09, 0.03, 0.93, 1), 'url(#gw-d)') + edge(p(0.93, 0.03), p(0.93, 1), '#1d0f1a', 3) + edge(p(0.09, 0.03), p(0.93, 0.03), '#1d0f1a', 3) + edge(p(0.1, 0.03), p(0.1, 1), SHEEN, 2.6);
    b += face(q(0.21, 0.075, 0.83, 0.335), '#43252a') + face(q(0.26, 0.09, 0.78, 0.32), '#1f1a48') + face([p(0.3, 0.32), p(0.52, 0.09), p(0.64, 0.09), p(0.42, 0.32)], '#8f86d0', 'opacity=".3"') + edge(p(0.21, 0.335), p(0.83, 0.335), SHEEN, 3);
    b += [[0.2, 0.64, 0.82, 0.93]].map((k) => face(q(...k), '#5a3030') + edge(p(k[0], k[3]), p(k[2], k[3]), SHEEN, 2.4) + edge(p(k[0], k[1]), p(k[0], k[3]), '#2a1420', 3) + edge(p(k[0], k[1]), p(k[2], k[1]), '#2a1420', 3)).join('');
    // the barrier, with a ticket in it nobody has punched
    b += side(q(0.13, 0.43, 0.9, 0.56), -4, -4, '#fff0c0') + face(q(0.13, 0.43, 0.9, 0.56), 'url(#br)') + face(q(0.2, 0.452, 0.83, 0.538), '#1d1226') + face(q(0.25, 0.44, 0.78, 0.522), CREAM) + edge(p(0.25, 0.44), p(0.78, 0.44), '#fffdf2', 2.6) + dots([0.33, 0.42, 0.51, 0.6, 0.69].flatMap((u) => [p(u, 0.466), p(u, 0.496)]), 3.4, INKY);
    b += `<circle cx="${n1(p(0.84, 0)[0])}" cy="${n1(p(0.84, 0.6)[1])}" r="7.500" fill="#1d0f1a"/><circle cx="${n1(p(0.83, 0)[0])}" cy="${n1(p(0.84, 0.598)[1])}" r="6.500" fill="${GILT}"/><circle cx="${n1(p(0.81, 0)[0])}" cy="${n1(p(0.84, 0.594)[1])}" r="2.200" fill="#fff6dc"/>`;
  }
  return b;
}

const POS1 = {
  linemap:   { x: 29.4,  y: 16.7, w: 25,    h: 26.7 },
  trunks:    { x: 26,    y: 67.2, w: 33,    h: 20 },
  mailcage:  { x: 66.25, y: 24.4, w: 17.5,  h: 41.1 },
  punch:     { x: 85.75, y: 31.1, w: 5,     h: 16 },
  strongbox: { x: 60.8,  y: 68.6, w: 10.6,  h: 15.9 },
  gangway:   { x: 91.625, y: 16.667, w: 7.875, h: 60.22 },
};

const ROOM1 = {
  id:'baggage', name:'Room 1 — The Baggage Car', floor:'#2a1628', scene:'baggage', stageFx:'rocking',
  relays:[{el:'rl-baggage',mode:'pulse',period:3.6}],
  wrongVfx:'shadow',
  intro:"You wake on a mail sack. The train is moving fast, and every station going past the open door is dark.",
  objective:"Get forward through the train — <b>glowing rings</b> mark what you can look at. Whatever opens a lock is somewhere else in this car.",
  entryBeat:"Somewhere ahead, a ticket punch clicks. Then again, closer. The Conductor is working his way down the train.",
  entrySound:'it',
  completeText:"The barrier takes your ticket and the gangway door swings in on a corridor of sleeping-car doors. Behind you, a punch clicks once, very close.",
  chain:`The line on the wall runs ${LINE.join(', ')}, with the special's crescent at ${STOPS.join(', ')}; the four trunks are strapped ${TRUNKS.map(([c, s]) => `${c} for ${s}`).join(', ')}, so they come off ${DROP.join(', ')} → the mail cage holds the night's tickets, three of them punched with the Conductor's crescent (the punch hangs by the gangway): ${TICKETS.filter(t => t[2] === 'crescent').map(t => `${t[0]} seat ${t[1]}`).join(', ')} → the strongbox's wheels are marked ${SAFE_MARKS.join(', ')}: ${SAFE.join(', ')} → it holds the porter's punch, and the gangway barrier wants a ticket punched at every crescent stop: ${STOPS.join(', ')}.`,
  objects:[
    { id:'linemap', icon:'🗺️', name:'The Line', pos:POS1.linemap,
      desc:"The line, framed on the wall, station by station from the terminus to the junction.",
      figure:ART.svg(mapArt.w, mapArt.h, mapArt.body),
      sprite:ART.sprite(POS1.linemap, mapArt.w, mapArt.h, mapArt.body) },
    { id:'trunks', icon:'🧳', name:'Steamer Trunks', pos:POS1.trunks,
      desc:"Four trunks waiting to be put off, each strapped in a colour and labelled for its station.",
      figure:ART.svg(trunksArt.w, trunksArt.h, face(rect(0, 0, 880, 300), '#43252c') + planks(0, 0, 880, 300, { n: 5, lie: true, seam: SEAM, joints: 0, sw: 3, a: 0.6 }) + face(rect(0, 270, 880, 30), '#1d0f1a', 'opacity=".5"') + trunksArt.body),
      sprite:ART.sprite(POS1.trunks, trunksArt.w, trunksArt.h, trunksArt.body) },
    { id:'mailcage', icon:'📮', name:'The Mail Cage', pos:POS1.mailcage,
      desc:"The cage's tag board: four tags to set, for the trunks that leave this car, first off to last.",
      sprite:st=>ART.sprite(POS1.mailcage, 280, 370, cageBody(st)),
      puzzle:{ type:'combo', opens:'hinge', from:['trunks', 'linemap'], plate:cagePlate, wheels:[1, 2, 3, 4].map(n=>({ faces:{ colors:['red', 'yellow', 'blue', 'green', 'white', 'black'] }, mark:{ text:String(n) } })), answer:DROP, tryLabel:'Set the tags',
        miss:"The cage stays locked. Those would go off at the wrong stations.",
        hints:[
          "Four tags for four trunks, first off to last. Each trunk is labelled with a station, and the line on the wall shows where each station comes.",
          "Find each trunk's station on the line. The one nearest the terminus comes off first. Set its strap colour on the first wheel, and so on.",
          `Anchor, key, star, fish: ${DROP.join(', ')}.`
        ],
        solvedText:"The tags drop into place and the cage door swings open. On the shelf inside, the guard's ticket box: every ticket collected tonight.",
        inside:{ name:"The night's tickets", figure:ticketsFig } } },
    { id:'punch', icon:'🎫', name:"The Conductor's Punch", pos:POS1.punch,
      desc:"His punch, hung on its nail by the gangway, still warm. Every conductor's punch cuts its own shape.",
      figure:ART.svg(punchArt.w, punchArt.h, punchArt.body),
      sprite:ART.sprite(POS1.punch, 180, 300, punchSprite) },
    { id:'strongbox', icon:'🧰', name:'Strongbox', pos:POS1.strongbox,
      desc:"The porter's strongbox. Three number wheels, each with a station's picture over it.",
      sprite:st=>ART.sprite(POS1.strongbox, 200, 168, strongboxBody(st)),
      puzzle:{ type:'combo', opens:'lid', from:['mailcage', 'punch'], wheels:SAFE_MARKS.map(g=>({ mark:{ glyph:g } })), answer:SAFE, tryLabel:'Open it',
        miss:"The lid won't lift.",
        hints:[
          "Three wheels, each under a station. The tickets from the mail cage each name a station and a seat.",
          "Only some of those tickets were punched by him: his punch, by the gangway, cuts a crescent. Use the crescent tickets, and read each one's seat.",
          `Fish ${SAFE[0]}, anchor ${SAFE[1]}, star ${SAFE[2]}: ${SAFE.join(', ')}.`
        ],
        solvedText:"Inside, under a cash bag nobody has counted since 1927: the porter's own ticket punch.",
        inside:{ name:"The porter's punch", figure:porterPunch } } },
    { id:'gangway', icon:'🚪', name:'Gangway Door', pos:POS1.gangway, needs:'strongbox',
      desc:"The barrier on the gangway door holds a blank ticket. Punch it for the journey: every station this train stops at.",
      deadDesc:"The barrier on the gangway door holds a blank ticket, and won't open for one that hasn't been punched. You have nothing to punch it with.",
      deadFigure:ART.svg(620, 330, gangTicket(false)),
      sprite:st=>ART.sprite(POS1.gangway, 126, 542, gangwayBody(st)),
      puzzle:{ type:'toggle', opens:'catch', feel:'paper', from:['linemap'], figure:ART.svg(620, 330, gangTicket(true)), answer:STOPS, tryLabel:'Hand it over',
        gm:'punch anchor, key, star, leaf and fish: the five stations with the crescent beside them on the line',
        miss:"The barrier pushes the ticket back out. That isn't this train's journey.",
        hints:[
          "The ticket wants a hole for every station this train stops at. The line on the wall marks them.",
          "On the line, the crescent beside a station is the Midnight Special stopping there (the key in the corner says so). Punch those five, and nothing else.",
          "Anchor, key, star, leaf and fish."
        ],
        solvedText:"The barrier clicks, and the gangway door unlatches." } },
  ]
};

/* ============================================================
   ROOM 2 — THE SLEEPER CORRIDOR
   Berths 10, 11, 12, 14 — and at the end of the car, a berth 13 that
   should not be there. Its passenger hung her coat outside with her
   ticket in the pocket and a card on the door asking to be woken for
   her stop; the timetable on the wall says when that is. Inside, her
   gramophone turns at the wrong speed. Bring it up until her song
   comes clear, and ring it on the attendant's bells.
   ============================================================ */

/* ---- the timetable: the line's stations down the side, four trains across ---- */
const TRAINS = ['sun', 'moon', 'comet', 'planet'];
const TIMES = {
  sun:    ['6:05', '6:20', '6:31', '6:44', '6:58', '7:10', '7:26', '7:41', '7:55', '8:09'],
  moon:   ['11:50', '12:14', '', '12:52', '', '1:31', '', '2:35', '3:02', ''],
  comet:  ['9:40', '', '10:02', '', '10:30', '', '', '11:05', '', '11:30'],
  planet: ['4:10', '4:24', '4:37', '4:49', '5:03', '5:16', '5:31', '5:45', '5:58', '6:12'],
};
const HER_STOP = 'leaf';
const WAKE = TIMES.moon[LINE.indexOf(HER_STOP)];
/** The corridor's paper, for the wall behind a thing seen close to. */
const wallpaper = (w, h, id) => `<defs>${fade(id, [0, '#8a3450'], [1, '#4a1c38'])}</defs>` + face(rect(0, 0, w, h), `url(#${id})`) + `<path d="${some(Math.ceil(w / 54) + 1, (i) => some(Math.ceil(h / 78) + 1, (j) => { const x = i * 54 + (j % 2) * 27, y = j * 78 - 16; return x > 12 && x < w - 12 && y > 0 && y < h - 40 ? `M${x} ${y}q15 17 0 40q-15 -23 0 -40z` : ''; }))}" fill="#b0506a" opacity=".34"/>`;
const timetableArt = { w: 440, h: 620, body: (() => {
  let b = `<defs>${fade('tt-f', [0, '#9a5a44'], [1, '#4a2730'])}${fade('tt-p', [0, '#fbf1d6'], [1, '#ecdab4'])}</defs>` + slab(rect(2, 10, 430, 608), 6, -8, SHEEN, 'url(#tt-f)') + face(rect(14, 24, 406, 582), '#22101c') + face(rect(18, 28, 400, 576), 'url(#tt-p)') + face(rect(18, 28, 400, 58), '#e0c890') + inkline('M18 86H418M104 28V604', INKY, 3);
  TRAINS.forEach((t, j) => {
    const x = 146 + j * 80;
    if (j) b += inkline(`M${x - 40} 30V604`, '#cdb68a', 2);
    b += t === 'moon' ? `<circle cx="${x + 2}" cy="60" r="24" fill="#0c0612" opacity=".3"/><circle cx="${x}" cy="56" r="24" fill="${INKY}"/><circle cx="${x}" cy="56" r="20.600" fill="${CREAM}"/>` + crescent(x - 4, 56, 14, INKY) : roundel(t, x, 56, 24);
  });
  LINE.forEach((s, i) => {
    const y = 114 + i * 51;
    b += (i ? inkline(`M20 ${y - 25.500}H416`, '#cdb68a', 1.6) : '') + roundel(s, 62, y, 20);
    TRAINS.forEach((t, j) => {
      const v = TIMES[t][i], x = 146 + j * 80;
      b += v ? W(x, y + 7, v, { size: 20, fill: INKY, weight: 700, face: 'num' }) : inkline(`M${x - 12} ${y}H${x + 12}`, INKY, 3);
    });
  });
  return b;
})() };

/* ---- her coat, on the hook by berth 13, and the ticket in its pocket ---- */
const herTicket = (x, y, s, r = 0) => ticketCard(HER_STOP, 13, 'crescent', x, y, '#f0cfc8', ` rotate(${r}) scale(${s})`);
const FUR = 'M70 40Q34 40 28 72Q26 92 42 104Q40 122 54 130Q56 150 68 160Q74 160 76 152Q88 144 88 128Q102 120 100 102Q114 90 112 70Q104 40 70 40Z';
const coatBody = `<defs>${fade('co', [0, '#3f9a96'], [0.45, '#2a6c78'], [1, '#173a50'])}${fade('co-d', [0, '#2c747c'], [1, '#102c40'])}${fade('co-f', [0, '#ffeccb'], [1, '#c99a86'])}</defs>`
  + `<path d="M58 6h24v16H58Z" fill="#7a5426"/><path d="M70 14Q70 34 84 34T96 22" fill="none" stroke="#7a5426" stroke-width="6"/><path d="M69 14Q69 32 83 32" fill="none" stroke="#ffe2a4" stroke-width="2"/>`
  // the sleeves, the coat, and the fold down the front of it
  + `<path d="M36 62Q14 76 10 128L4 232Q18 240 32 234L44 120Z" fill="url(#co-d)"/><path d="M104 62Q126 76 130 128L136 232Q122 240 108 234L96 120Z" fill="url(#co-d)"/><path d="M40 56Q28 66 28 96L18 316Q70 330 122 316L112 96Q112 66 100 56Z" fill="url(#co)"/><path d="M72 150Q78 240 74 323Q100 322 122 316L112 96Q108 130 72 150Z" fill="#0f2c40" opacity=".34"/><path d="M71 156Q76 240 73 322" fill="none" stroke="#0f2438" stroke-width="3"/><path d="M29 98L19.500 314M36 66Q16 80 12 130L6 226" fill="none" stroke="#a8f0e0" stroke-width="2.600" opacity=".85"/>`
  + `<path d="${FUR}" fill="url(#co-f)"/><path d="M70 48Q50 52 46 74Q54 118 70 146Q86 116 94 74Q90 52 70 48Z" fill="#5a2a4a"/><path d="M70 40Q34 40 28 72Q26 92 42 104Q40 122 54 130" fill="none" stroke="#fffaf0" stroke-width="3"/>`
  + `<path d="M0 214q17 -9 35 1l-2 26q-17 8 -35 -1zM140 214q-17 -9 -35 1l2 26q17 8 35 -1z" fill="url(#co-f)"/><circle cx="66" cy="184" r="8" fill="#0f2438"/><circle cx="65" cy="182" r="6.500" fill="${GILT}"/><circle cx="63" cy="180" r="2" fill="#fff6dc"/>`
  // the pocket
  + `<g transform="rotate(-10 48 222)">${face([[34, 208], [38, 204], [62, 204], [66, 208], [66, 236], [34, 236]], '#f0cfc8')}<path d="M55 205V228" stroke="${INKY}" stroke-width="1.600" stroke-dasharray="3 3"/><circle cx="45" cy="215" r="5.500" fill="${INKY}"/></g><path d="M28 226L68 230L66 262Q46 268 27 258Z" fill="#1c4c5e"/><path d="M28 226L68 230" stroke="#a8f0e0" stroke-width="2.600"/>`;
const coatArt = { w: 460, h: 340, body: wallpaper(460, 340, 'cw') + `<ellipse cx="86" cy="180" rx="80" ry="156" fill="#1a0a1e" opacity=".4"/><g transform="translate(6 4)">${coatBody}</g>` + herTicket(176, 92, 1.36, -3) };

/* ---- berth 13, with the card on its door ---- */
function berthBody(st) {
  let b = `<defs>${fade('bt', [0, '#b52f46'], [0.5, '#7c1e38'], [1, '#3f1028'])}${fade('bt-p', [0, '#8c2440'], [1, '#54162e'])}${fade('bt-w', [0, '#2a6a80'], [1, '#143048'])}${fade('bt-n', [0, '#141a4c'], [1, '#4a4aa8'])}${glow('bt-g', '#8fe6ee', 0.85)}</defs>` + slab(rect(0, 0, 170, 434), 0, -5, '#ffcf98', '#2c0c1c') + face(rect(9, 9, 152, 425), '#14060f');
  if (st.solved) {
    // made up, turned down, and nobody in it
    b += face(rect(12, 12, 146, 422), 'url(#bt-w)') + face(rect(52, 34, 96, 130), '#0f2036') + face(rect(58, 40, 84, 118), 'url(#bt-n)') + stars(14, 60, 42, 80, 70, 13) + inkline('M100 40V158M58 98H142', '#0f2036', 5) + inkline('M52 166H150', '#a8f0e0', 3) + `<path d="M46 26H70Q66 110 48 176H40V26Z" fill="#8c2440"/><path d="M158 26H132Q138 110 154 176H158Z" fill="#6c1a34"/><path d="M40 24H158" stroke="${GILT}" stroke-width="4"/>`;
    b += `<ellipse cx="92" cy="270" rx="96" ry="120" fill="url(#bt-g)" opacity=".5"/>` + face(rect(12, 196, 146, 6), '#0f2036', 'opacity=".5"');
    // the table, and the bed
    b += slab(rect(34, 356, 118, 9), 0, -5, '#ffe2c0', '#7a3a3c') + face(rect(84, 365, 14, 50), '#4c2230') + `<path d="M12 398Q80 384 158 396V434H12Z" fill="#fff2e0"/><path d="M12 398Q80 384 158 396V404Q80 392 12 406Z" fill="#ffffff"/><path d="M12 414Q80 402 158 412V434H12Z" fill="#8c2440"/><path d="M12 414Q80 402 158 412" fill="none" stroke="${GILT}" stroke-width="2.600"/>`;
    b += face([[12, 12], [40, 26], [40, 412], [12, 434]], 'url(#bt)') + face([[17, 84], [36, 90], [36, 250], [17, 256]], '#54162e') + face([[17, 280], [36, 280], [36, 398], [17, 414]], '#54162e') + inkline('M40 26V412', '#ffb0a0', 3) + `<circle cx="34" cy="262" r="5" fill="${GILT}"/>`;
  } else {
    b += face(rect(12, 12, 146, 422), 'url(#bt)') + inkline('M13.500 434V13H157', '#ff9a90', 2.6) + face(rect(26, 92, 118, 170), 'url(#bt-p)') + face(rect(26, 282, 118, 132), 'url(#bt-p)') + inkline('M26 262V92H144M26 414V282H144', '#2c0c1c', 3) + inkline('M26 262H144V92M26 414H144V282', '#e06a70', 2);
    b += slab(rect(50, 32, 70, 42), 0, -3, '#fff2c8', GILT) + face(rect(54, 36, 62, 34), '#14060f') + W(85, 63, '13', { size: 30, fill: '#ff8a80', weight: 700, face: 'num' });
    // the card, on its string
    b += `<circle cx="85" cy="104" r="4" fill="${GILT}"/><path d="M85 104L58 140M85 104L112 140" stroke="#ffe2c0" stroke-width="2"/>` + face(rect(47, 142, 86, 108), '#14060f', 'opacity=".45"') + slab([[42, 146], [52, 136], [118, 136], [128, 146], [128, 244], [42, 244]], -2, -3, '#fffdf2', CREAM) + ART.clockFace(85, 184, 31, 12, 0, { face: '#fffaf0', ink: INKY, rim: INKY, hands: false }) + inkline('M60 230H110', INKY, 3);
    b += slab(rect(140, 204, 11, 44), 0, 0, '#000', '#7a5426') + `<path d="M145.500 230l3.500 11h-7z" fill="#aef4f6"/><circle cx="145.500" cy="216" r="8.500" fill="${GILT}"/><circle cx="143" cy="213" r="2.600" fill="#fff6dc"/>` + face(rect(12, 428, 146, 6), '#aef4f6') + `<ellipse cx="85" cy="430" rx="84" ry="16" fill="url(#bt-g)" opacity=".6"/>`;
  }
  return b;
}

/* ---- her gramophone, and her record ---- */
const HORN = 'M8 40Q2 22 18 16Q24 2 42 6Q58 -2 70 10Q88 14 86 32Q94 48 80 58Q74 74 56 70Q40 80 28 68Q10 66 8 40Z';
function gramBody(st) {
  return `<defs>${fade('gr', [0, '#b5654a'], [1, '#5a2a34'])}${across('gr-h', [0, '#ffd08a'], [0.5, '#e8855e'], [1, '#a03c4c'])}${glow('gr-i', '#3a0f26', 1)}${glow('gr-l', LAMP, 0.7)}</defs>` + (st.solved ? `<ellipse cx="48" cy="40" rx="74" ry="64" fill="url(#gr-l)"/>` : '')
    // the neck of the horn, the box, the record going round
    + `<path d="M62 52Q96 60 100 94" fill="none" stroke="#5a2a34" stroke-width="15"/><path d="M62 52Q96 60 100 94" fill="none" stroke="${GILT}" stroke-width="10"/><path d="M66 50Q96 58 101 88" fill="none" stroke="#fff0c0" stroke-width="2.400"/>`
    + slab([[8, 112], [112, 112], [112, 140], [116, 148], [4, 148], [8, 140]], 0, -8, '#ffd9a8', 'url(#gr)') + face(rect(18, 120, 84, 18), '#7a3a3c') + inkline('M18 138V120H102', '#3a1626', 2) + inkline('M18 138H102V120', '#ffb98a', 1.6) + `<ellipse cx="54" cy="104" rx="42" ry="8" fill="#0f0814"/><ellipse cx="54" cy="102" rx="42" ry="8" fill="#22142c"/><ellipse cx="54" cy="102" rx="30" ry="5.500" fill="none" stroke="#6a4a70" stroke-width="1.400"/><ellipse cx="54" cy="102" rx="13" ry="3" fill="#c23a44"/>` + inkline('M98 92L70 99', GILT, 4, 'stroke-linecap="round"') + inkline('M112 128h7v-12', GILT, 3.4, 'stroke-linejoin="round"')
    // the horn, open like a flower
    + `<path d="${HORN}" fill="url(#gr-h)"/><path d="M46 38Q30 34 18 16M46 38Q46 20 42 6M46 38Q60 26 70 10M46 38Q66 36 86 32M46 38Q64 50 80 58M46 38Q54 54 56 70M46 38Q38 54 28 68M46 38Q28 42 8 40" stroke="#8a3040" stroke-width="2" opacity=".6" fill="none"/><ellipse cx="47" cy="39" rx="26" ry="22" fill="url(#gr-i)"/><ellipse cx="48" cy="40" rx="10" ry="8" fill="#1d0718"/><path d="M8 40Q2 22 18 16Q24 2 42 6Q58 -2 70 10" fill="none" stroke="#fff6dc" stroke-width="3"/>`;
}
const BELLS = ['10', '11', '12', '14', '15', '16'];
const BELL_TONE = { 10: 392, 11: 440, 12: 523, 14: 587, 15: 659, 16: 784 };
const HER_SONG = ['12', '15', '11', '16', '14'];
/* Six grooves, one to a note, the lowest nearest the label. A groove lights while
   its note sounds. The match used to be by ear alone, which on a silent phone, or
   on a call that is not sharing its sound, was no match at all. */
const grooves = (cx, cy, r0, gap, w) => BELLS.map((n, i) =>
  `<circle class="groove" data-note="${BELL_TONE[n]}" cx="${cx}" cy="${cy}" r="${(r0 + i * gap).toFixed(1)}" fill="none" stroke="#5c4468" stroke-width="${w}"/>`).join('');
/** The mark a note leaves behind it: on its own groove, and further round for each place in the tune. */
const noteLeft = (cx, cy, r0, gap, n, place, size, data) => {
  const r = r0 + BELLS.indexOf(n) * gap, a = (-160 + place * 35) * Math.PI / 180;
  return `<circle class="note-left" ${data} cx="${(cx + r * Math.cos(a)).toFixed(1)}" cy="${(cy + r * Math.sin(a)).toFixed(1)}" r="${size}" fill="${M.lamp}" stroke="#0c0806" stroke-width="2"/>`;
};
/** A record: black, with the light lying across it in two wedges, and the same label wherever it is drawn. */
const disc = (cx, cy, R, r0, gap, w, label) => {
  const wedge = (a, c) => { const A = a * Math.PI / 180, B = (a + 26) * Math.PI / 180; return `<path d="M${cx} ${cy}L${n1(cx + R * Math.cos(A))} ${n1(cy + R * Math.sin(A))}A${R} ${R} 0 0 1 ${n1(cx + R * Math.cos(B))} ${n1(cy + R * Math.sin(B))}Z" fill="#b8a0d8" opacity="${c}"/>`; };
  return `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#150c1e"/>` + wedge(22, 0.16) + wedge(30, 0.12) + wedge(202, 0.16) + wedge(210, 0.12) + grooves(cx, cy, r0, gap, w) + `<circle cx="${cx}" cy="${cy}" r="${label}" fill="#c23a44"/><path d="M${cx - label} ${cy}A${label} ${label} 0 0 1 ${cx} ${cy - label}" fill="none" stroke="#ff9a8a" stroke-width="2.400"/>` + crescent(cx - label * 0.09, cy, label * 0.41, CREAM) + `<circle cx="${cx}" cy="${cy}" r="${n1(label * 0.09)}" fill="#150c1e"/>`;
};
const recordFig = ART.svg(420, 300, `<defs>${fade('rc', [0, '#2a6a80'], [1, '#143048'])}${fade('rc-t', [0, '#b5654a'], [1, '#5a2a34'])}</defs>` + face(rect(0, 0, 420, 300), 'url(#rc)') + face([[0, 60], [420, 60], [420, 300], [0, 300]], 'url(#rc-t)') + inkline('M0 60H420', SHEEN, 4) + `<circle cx="216" cy="158" r="138" fill="#14060f" opacity=".5"/>` + disc(210, 150, 137, 57, 14, 2.5, 44)
  + HER_SONG.map((n, i) => noteLeft(210, 150, 57, 14, n, i, 6.5, `data-mark="${i}"`)).join(''));

/* ---- the attendant's call bells, at the end of the car ---- */
const BOARD = [300, 580];
const bellBoard = (keys) => {
  let b = (keys ? wallpaper(300, 580, 'bw') + face(rect(30, 26, 252, 552), '#1a0a1e', 'opacity=".5"') : '') + `<defs>${fade('bb', [0, '#9a5a44'], [1, '#4a2730'])}${BRASSY}</defs>` + slab([[20, 34], [40, 14], [260, 14], [280, 34], [280, 572], [20, 572]], 0, -7, SHEEN, 'url(#bb)') + face([[34, 40], [46, 28], [254, 28], [266, 40], [266, 558], [34, 558]], '#22101c') + slab([[38, 44], [50, 32], [250, 32], [262, 44], [262, 554], [38, 554]], 0, 0, '#000', 'url(#br)') + inkline('M39 554V44L50 33H250', '#fff0c0', 3) + dots([[52, 540], [248, 540], [52, 232], [248, 232]], 4, '#7a5426');
  // The glass at the top is the record again: the same label, the same six
  // grooves. Each bell lights its own and leaves the same mark, so the two
  // pictures can be held against each other.
  b += `<circle cx="150" cy="133" r="102" fill="#7a5426"/><circle cx="150" cy="130" r="99" fill="#22101c"/>` + disc(150, 130, 95, 34, 11, 2.2, 24);
  if (keys) HER_SONG.forEach((_, place) => BELLS.forEach(n => b += noteLeft(150, 130, 34, 11, n, place, 5.5, `data-place="${place}" data-for="${n}"`)));
  BELLS.forEach((n, i) => {
    const x = 100 + (i % 2) * 100, y = 274 + Math.floor(i / 2) * 100;
    const push = `<circle cx="${x + 2}" cy="${y + 4}" r="34" fill="#7a5426"/><circle cx="${x}" cy="${y}" r="33" fill="#3a1626"/><path d="M${x - 31} ${y - 6}A32 32 0 0 1 ${x + 14} ${y - 28}" fill="none" stroke="#e8a07c" stroke-width="3"/><circle cx="${x}" cy="${y + 3}" r="22" fill="#b98c6a"/><circle cx="${x}" cy="${y}" r="22" fill="#fff6e0"/><path d="M${x + 8} ${y - 20}A22 22 0 0 1 ${x + 8} ${y + 20}A28 28 0 0 0 ${x + 8} ${y - 20}Z" fill="#dfc49a"/>`
      + W(x, y + 57, n, { size: 26, fill: INKY, weight: 700, face: 'num' });
    b += keys ? `<g data-key="${n}" data-x="${x}" data-y="${y}">${push}</g>` : push;
  });
  return b;
};

const POS2 = {
  timetable:  { x: 26.875, y: 23.9, w: 10.625, h: 26.7 },
  coat:       { x: 60,     y: 25.4, w: 6.75,  h: 28.4 },
  berth13:    { x: 67.0625, y: 22.89, w: 10.625, h: 48.22 },
  gramophone: { x: 69.75,  y: 46.4, w: 6.75,  h: 15.1 },
  bellpanel:  { x: 80.55,  y: 24.6, w: 6.3,   h: 21.65 },
};

const ROOM2 = {
  id:'sleeper', name:'Room 2 — The Sleeper Corridor', floor:'#36142c', scene:'sleeper', stageFx:'rocking',
  relays:[{el:'rl-sleeper',mode:'pulse',period:4.2}],
  wrongVfx:'shadow',
  intro:"Berths 10, 11, 12 and 14. And at the end of the car, a door there is no number for.",
  objective:"The dining car door is bolted from the far side. Whatever opens a lock is somewhere else in this corridor.",
  entryBeat:"Every berth is made up and every berth is empty. Behind the door at the end, a gramophone is playing at the wrong speed.",
  entrySound:'slowsong',
  completeText:"The last bell rings, and far off a bolt slides back. The dining car door opens on candlelight and laid tables, and a smell of dinner that has been keeping warm since 1927.",
  chain:`Her coat hangs outside berth 13 with her ticket in the pocket: ${HER_STOP}, punched with the crescent; the timetable's crescent column has the special at ${HER_STOP} at ${WAKE}, so the card on her door is set to ${WAKE} (anything from 2:25 counts as waking her in time) → inside, her gramophone runs slow until it is brought up to 78 → her record's five notes are the call bells for berths ${HER_SONG.join(', ')}, rung in that order.`,
  objects:[
    { id:'timetable', icon:'🕰️', name:'Timetable', pos:POS2.timetable,
      desc:"The line's timetable: every station down the side, and four trains across the top, each with its emblem.",
      figure:ART.svg(timetableArt.w, timetableArt.h, timetableArt.body),
      sprite:ART.sprite(POS2.timetable, timetableArt.w, timetableArt.h, timetableArt.body) },
    { id:'coat', icon:'🧥', name:'Her Coat', pos:POS2.coat,
      desc:"A travelling coat on the hook outside berth 13. There is a ticket in the pocket.",
      figure:ART.svg(coatArt.w, coatArt.h, coatArt.body),
      sprite:ART.sprite(POS2.coat, 140, 332, coatBody) },
    { id:'berth13', icon:'🚪', name:'Berth 13', pos:POS2.berth13,
      desc:"A card on the door: wake me for my stop. Its little clock is set to nothing.",
      sprite:st=>ART.sprite(POS2.berth13, 170, 434, berthBody(st)),
      puzzle:{ type:'clock', opens:'hinge', from:['coat', 'timetable'], start:{h:12,m:0}, answer:WAKE, window:['2:25', WAKE], tryLabel:'Set the card',
        miss:"The door stays shut. She would sleep straight through her stop.",
        hints:[
          "She wants waking for her stop. Her ticket, in the coat on the hook, says where she is going.",
          "Find her station down the side of the timetable, and the Midnight Special's column across the top: the crescent. Where they meet is when she arrives.",
          `She is going to the leaf station, and the special is there at ${WAKE}.`
        ],
        solvedText:"The card turns on its string and the door of berth 13 swings in. The bed is made. On the table, her gramophone is still turning." } },
    { id:'gramophone', icon:'📀', name:'Her Gramophone', pos:POS2.gramophone, hiddenUntil:'berth13',
      desc:"Her record, dragging round far too slowly. Bring it up to speed until her song comes clear.",
      sprite:st=>ART.sprite(POS2.gramophone, 120, 151, gramBody(st)),
      puzzle:{ type:'tune', made:'wood', opens:'needle', min:16, max:90, step:1, start:24, at:78, tol:1, unit:'rpm',
        hints:[
          "Turn the speed up slowly and listen: the record drags, then wobbles, then plays.",
          "Gramophones of her day ran fast, well past seventy.",
          "It plays true at 78."
        ],
        solvedText:"At 78 the song comes clear: five notes, over and over, like somebody ringing for service.",
        inside:{ name:'Her record', figure:recordFig, tool:{ type:'listen', notes:HER_SONG.map(n => BELL_TONE[n]), label:'play her song' } } } },
    { id:'bellpanel', icon:'🛎️', name:'Call Bells', pos:POS2.bellpanel,
      desc:"The attendant's bell push for each berth. The dining car door is bolted from the far side, and somebody over there is listening.",
      sprite:ART.sprite(POS2.bellpanel, BOARD[0], BOARD[1], bellBoard(false)),
      puzzle:{ type:'press', opens:'bolts', from:['gramophone'], slots:5, answer:HER_SONG, tones:BELL_TONE, figure:ART.svg(BOARD[0], BOARD[1], bellBoard(true)),
        echo:Object.fromEntries(BELLS.map(n => [n, n])),
        miss:"The bells ring out down the car, and nothing answers.",
        hints:[
          "Five rings on six bells, and each bell has its own note. Her record plays five notes.",
          "Play her song: each note lights one groove of the record. Press a bell and the glass above it lights the same way. Match them one by one, by ear or by eye: the first note of the song is the first bell to ring.",
          `Berths ${HER_SONG.join(', ')}.`
        ],
        solvedText:"The fifth bell rings, and at the end of the car a bolt slides back. Nobody is there to have drawn it." },
      onSolve:{el:'art-dining',op:0} },
  ]
};

/* ============================================================
   ROOM 3 — THE DINING CAR
   Tonight's last bill is still on the spike by the till, and the
   chef's board says what everything cost. The till holds the barman's
   card for the house cocktail, drawn bottle by bottle; the bottles on
   the bar each wear a letter, and the spirits cabinet wants them in the
   order they are poured. The steward's key in the cabinet turns the
   vestibule clock — which only opens at the hour on the platform clock
   of the station that keeps sliding past the window.
   ============================================================ */

/* ---- the chef's board, and the last order ---- */
const dish = {
  soup: (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 0H30Q28 26 0 28Q-28 26 -30 0Z" fill="${M.paper}"/><path d="M-34 0H34" stroke="${M.paper}" stroke-width="4"/>`
    + `<path d="M-10 -8q-6 -10 0 -18M4 -8q-6 -10 0 -18" stroke="${M.paper}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`,
  fish: (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="8" rx="36" ry="10" fill="none" stroke="${M.paper}" stroke-width="3"/>${GL('fish', -20, -18, 40, M.paper)}</g>`,
  pie: (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-32 12H32L26 -2H-26Z" fill="${M.paper}"/><path d="M-26 -2Q0 -26 26 -2Z" fill="${M.paper}" opacity=".8"/>`
    + `<path d="M-10 -10l4 6M4 -12l2 7" stroke="${M.woodDark}" stroke-width="3"/></g>`,
  pudding: (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-26 12H26Q24 -24 0 -24Q-24 -24 -26 12Z" fill="${M.paper}"/><path d="M-12 -22l-4 -10M12 -22l4 -10M0 -24v-10" stroke="${M.paper}" stroke-width="4" stroke-linecap="round"/></g>`,
  tea: (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-20 -14H18V4Q18 16 0 16Q-20 16 -20 4Z" fill="${M.paper}"/><path d="M18 -8q14 0 12 10t-12 6" stroke="${M.paper}" stroke-width="4" fill="none"/>`
    + `<path d="M-30 18H28" stroke="${M.paper}" stroke-width="4"/></g>`,
};
const MENU = [['soup', 30], ['fish', 85], ['pie', 60], ['pudding', 25], ['tea', 10]];
const ORDER = { soup: 2, fish: 1, pie: 2, tea: 3 };
const BILL = String(MENU.reduce((t, [d, p]) => t + (ORDER[d] || 0) * p, 0));
const menuArt = { w: 420, h: 560, body: `<defs>${fade('mn-f', [0, '#b3604a'], [1, '#5a2a34'])}${fade('mn-b', [0, '#1f4c4c'], [1, '#12303a'])}</defs>` + slab([[4, 46], [30, 12], [386, 12], [412, 46], [412, 556], [4, 556]], 6, -8, '#ffe2a4', 'url(#mn-f)') + face([[20, 52], [40, 28], [376, 28], [396, 52], [396, 540], [20, 540]], '#2c1428') + face([[25, 56], [43, 34], [373, 34], [391, 56], [391, 535], [25, 535]], 'url(#mn-b)') + `<path d="M40 470Q180 420 370 300" stroke="#dff6ee" stroke-width="46" opacity=".045" fill="none"/>`
  + crescent(208, 70, 21, GOLD) + inkline('M60 104H180M236 104H356', M.paper, 2.4, 'opacity=".6"') + `<path d="M208 98l7 6l-7 6l-7 -6z" fill="${GOLD}"/>`
  + MENU.map(([d, p], i) => dish[d](118, 156 + i * 84, 1.12) + `<path d="M178 ${158 + i * 84}H260" stroke="${M.paper}" stroke-width="2.400" stroke-dasharray="3 7" opacity=".6"/>`
    + W(316, 170 + i * 84, String(p), { size: 40, fill: '#fff6e0', weight: 700, face: 'num' })).join('') };
const tally = (n, x, y) => { let b = ''; for (let k = 0; k < n; k++) b += `<path d="M${x + k * 14} ${y - 22}L${x + k * 14 - 3} ${y + 22}" stroke="${M.ink}" stroke-width="5" stroke-linecap="round"/>`; return b; };
const SLIP = '#fbf1d6';
const slipArt = { w: 360, h: 470, body: `<path d="M46 34H330V432L310 452L290 432L270 452L250 432L230 452L210 432L190 452L170 432L150 452L130 432L110 452L90 432L70 452L46 432Z" fill="#0c0612" opacity=".4"/>` + slab([[36, 26], [318, 26], [318, 424], [300, 442], [280, 424], [260, 442], [240, 424], [220, 442], [200, 424], [180, 442], [160, 424], [140, 442], [120, 424], [100, 442], [80, 424], [60, 442], [36, 424]], -3, -4, '#ffffff', SLIP)
  + `<path d="M180 62V8" stroke="#7a5426" stroke-width="9" stroke-linecap="round"/><path d="M178 60V9" stroke="#fff0c0" stroke-width="3" stroke-linecap="round"/><ellipse cx="180" cy="64" rx="13" ry="6" fill="#3a1c2a"/>`
  + Object.keys(ORDER).map((d, i) => dish[d](110, 124 + i * 80, 0.95).replace(new RegExp(M.paper, 'g'), M.ink).replace(new RegExp(M.woodDark, 'g'), SLIP) + tally(ORDER[d], 196, 124 + i * 80)).join('') };
const slipFig = ART.svg(slipArt.w, slipArt.h, `<defs>${fade('sf', [0, '#7a4040'], [1, '#3a1a2c'])}</defs>` + face(rect(0, 0, 360, 470), 'url(#sf)') + planks(0, 0, 360, 470, { n: 3, lie: true, seam: SEAM, joints: 0, sw: 3, a: 0.6 }) + slipArt.body);

/* ---- the till ---- */
function tillBody(st) {
  let b = `<defs>${BRASSY}${fade('ti', [0, '#e0705c'], [0.5, '#a03c4c'], [1, '#5a1f3a'])}${glow('ti-l', LAMP, 0.7)}</defs>`;
  // the crank, the glass at the top, the slope of the keys, the drawer
  b += inkline('M136 78H152V58', '#7a5426', 7, 'stroke-linejoin="round"') + inkline('M136 76H150V58', '#fff0c0', 2) + `<circle cx="152" cy="54" r="7" fill="#ea6a60"/><circle cx="150" cy="52" r="2.400" fill="#ffe0d0"/>`;
  b += slab([[30, 60], [30, 22], [44, 8], [106, 8], [120, 22], [120, 60]], -3, -4, '#fff0c0', 'url(#br)') + face([[38, 48], [38, 26], [49, 16], [101, 16], [112, 26], [112, 48]], '#1d1226') + (st.solved ? `<ellipse cx="75" cy="32" rx="44" ry="22" fill="url(#ti-l)"/>` + W(75, 42, BILL, { size: 24, fill: '#ffe2a4', weight: 700, face: 'num' }) : inkline('M50 32h10M70 32h10M90 32h10', '#6a5a7a', 3)) + `<path d="M44 44L60 18H70L54 44Z" fill="#fff" opacity=".14"/>`;
  b += slab([[24, 58], [126, 58], [138, 106], [12, 106]], -2, -4, '#ffd0b0', 'url(#ti)') + some(3, (j) => some(6 - (j === 0), (i) => { const x = (j === 0 ? 39 : 33 - j * 3) + i * (17 + j * 0.8), y = 68 + j * 14; return `<circle cx="${n1(x + 1)}" cy="${y + 2.500}" r="5.600" fill="#2c1024"/><circle cx="${n1(x)}" cy="${y}" r="5.400" fill="#fff0d0"/>`; }));
  b += slab([[6, 106], [144, 106], [144, 138], [6, 138]], -3, -4, '#fff0c0', 'url(#br)') + (st.solved
    ? face(rect(12, 112, 126, 22), '#1d1226') + face([[24, 104], [112, 98], [116, 122], [28, 128]], CREAM) + crescent(42, 116, 5, INKY) + inkline('M54 114L106 110', INKY, 2) + slab([[-2, 122], [152, 122], [152, 150], [-2, 150]], 0, -4, '#fff0c0', 'url(#br)') + face(rect(56, 131, 38, 8), '#5a3a1c')
    : face(rect(14, 112, 122, 20), '#7d5526', 'opacity=".5"') + inkline('M14 132V112H136', '#5a3a1c', 2) + face(rect(56, 118, 38, 8), '#3a2214') + inkline('M56 126H94', '#fff0c0', 1.6));
  return b;
}

/* ---- the bottles on the bar, and the card for the house cocktail ---- */
const BOTTLE = {   // a silhouette for every bottle on the shelf
  slim: (x, b, h) => `M${x - 14} ${b}V${b - h * 0.62}Q${x - 14} ${b - h * 0.74} ${x - 6} ${b - h * 0.8}V${b - h}H${x + 6}V${b - h * 0.8}Q${x + 14} ${b - h * 0.74} ${x + 14} ${b - h * 0.62}V${b}Z`,
  flask: (x, b, h) => `M${x - 30} ${b - 26}Q${x - 30} ${b} ${x} ${b}Q${x + 30} ${b} ${x + 30} ${b - 26}Q${x + 30} ${b - h * 0.62} ${x + 6} ${b - h * 0.7}V${b - h}H${x - 6}V${b - h * 0.7}Q${x - 30} ${b - h * 0.62} ${x - 30} ${b - 26}Z`,
  square: (x, b, h) => `M${x - 24} ${b}V${b - h * 0.7}L${x - 8} ${b - h * 0.78}V${b - h}H${x + 8}V${b - h * 0.78}L${x + 24} ${b - h * 0.7}V${b}Z`,
  long: (x, b, h) => `M${x - 20} ${b}V${b - h * 0.42}Q${x - 20} ${b - h * 0.52} ${x - 5} ${b - h * 0.56}V${b - h}H${x + 5}V${b - h * 0.56}Q${x + 20} ${b - h * 0.52} ${x + 20} ${b - h * 0.42}V${b}Z`,
  decanter: (x, b, h) => `M${x - 34} ${b}L${x - 22} ${b - h * 0.5}L${x - 8} ${b - h * 0.62}V${b - h * 0.8}H${x + 8}V${b - h * 0.62}L${x + 22} ${b - h * 0.5}L${x + 34} ${b}Z`,
  stubby: (x, b, h) => `M${x - 22} ${b}V${b - h * 0.5}Q${x - 22} ${b - h * 0.62} ${x - 8} ${b - h * 0.66}V${b - h * 0.86}H${x + 8}V${b - h * 0.66}Q${x + 22} ${b - h * 0.62} ${x + 22} ${b - h * 0.5}V${b}Z`,
};
const SHELF = [['long', 'H', '#3aa06a'], ['flask', 'I', '#d8743a'], ['slim', 'T', '#a8468e'], ['decanter', 'S', '#e0b04a'], ['square', 'N', '#3f8ac8'], ['stubby', 'G', '#a07a62']];
const POUR = ['square', 'flask', 'stubby', 'long', 'slim'];                     // the card's order
const CABINET = POUR.map(sh => SHELF.find(x => x[0] === sh)[1]);
const BOTTLE_H = { slim: 150, flask: 126, square: 132, long: 156, decanter: 112, stubby: 100 };
const bottlesBody = (() => {
  const half = { slim: 14, flask: 30, square: 24, long: 20, decanter: 32, stubby: 22 };
  let b = `<defs>${across('bo', [0, '#1a0c20', 0], [0.55, '#1a0c20', 0.1], [1, '#1a0c20', 0.62])}</defs>` + slab(rect(0, 178, 680, 14), 0, -5, '#ffe2a4', '#8a4438');
  SHELF.forEach(([sh, letter, glass], i) => {
    const x = 62 + i * 112, base = 176, h = BOTTLE_H[sh], d = BOTTLE[sh](x, base, h), top = base - (sh === 'decanter' ? h * 0.8 : sh === 'stubby' ? h * 0.86 : h), w = half[sh];
    b += `<ellipse cx="${x + 5}" cy="${base}" rx="${w + 8}" ry="5" fill="#1a0c20" opacity=".5"/><path d="${d}" fill="${glass}"/><path d="${d}" fill="url(#bo)"/>` + (sh === 'decanter' ? `<circle cx="${x}" cy="${n1(top - 9)}" r="11" fill="#fff0c0"/><circle cx="${x + 3}" cy="${n1(top - 7)}" r="8" fill="#e0b04a"/>` : face(rect(x - 7, n1(top - 6), 14, 11), GILT) + face(rect(x - 7, n1(top - 6), 4, 11), '#fff0c0'))
      + inkline(`M${x - w + 6} ${base - 12}V${n1(base - h * (sh === 'long' ? 0.38 : sh === 'decanter' ? 0.1 : 0.46))}`, '#fff', 4, `opacity=".6" stroke-linecap="round"${sh === 'decanter' ? ` transform="rotate(12 ${x - w + 6} ${base - 12})"` : ''}`)
      + slab(rect(x - 16, base - 64, 32, 36), -1.5, -2, '#ffffff', CREAM) + W(x, base - 37, letter, { size: 25, fill: INKY, weight: 700, face: 'num' });
  });
  return b;
})();
const bottlesFig = ART.svg(680, 200, `<defs>${fade('bf', [0, '#123250'], [1, '#4f8290'])}</defs>` + face(rect(0, 0, 680, 200), 'url(#bf)') + `<path d="M90 200L170 0H230L150 200ZM420 200L500 0H524L444 200Z" fill="#dff6ff" opacity=".1"/>` + bottlesBody + face(rect(0, 192, 680, 8), '#2c1428'));
const cocktailCard = ART.svg(640, 260, `<defs>${fade('cc', [0, '#7a4040'], [1, '#3a1a2c'])}${fade('cc-p', [0, '#fbf1d6'], [1, '#ecdab4'])}</defs>` + face(rect(0, 0, 640, 260), 'url(#cc)') + planks(0, 0, 640, 260, { n: 3, lie: true, seam: SEAM, joints: 0, sw: 3, a: 0.6 }) + face([[30, 46], [50, 26], [610, 26], [630, 46], [630, 226], [610, 246], [50, 246], [30, 226]], '#0c0612', 'opacity=".45"') + slab([[20, 38], [40, 18], [600, 18], [620, 38], [620, 218], [600, 238], [40, 238], [20, 218]], -3, -4, '#fffdf2', 'url(#cc-p)')
  + crescent(58, 58, 18, '#a8702a') + inkline('M90 58H590', '#cdb68a', 2.4)
  + POUR.map((sh, i) => {
    const x = 104 + i * 108;
    return `<path d="${BOTTLE[sh](x, 214, BOTTLE_H[sh] * 0.82)}" fill="${INKY}"/>` + (i < POUR.length - 1 ? `<path d="M${x + 38} 160h22M${x + 54} 154l6 6l-6 6" stroke="#a8702a" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : '');
  }).join(''));
const KEY = `<path d="M110 52a48 48 0 1 0 .1 0ZM110 72a28 28 0 1 1 -.1 0Z" fill-rule="evenodd"/><path d="M152 90H352V110H342V142H324V124H312V134H294V110H152Z"/>`;
const stewardKey = ART.svg(420, 200, `<defs>${fade('sk', [0, '#1f5c62'], [1, '#0f2c3c'])}${BRASSY}</defs>` + face(rect(0, 0, 420, 200), 'url(#sk)') + `<path d="M0 150Q120 120 240 150T420 140V200H0Z" fill="#0f2c3c" opacity=".7"/><g transform="translate(7 9)" fill="#050f18" opacity=".5">${KEY}</g><g transform="translate(-2 -3)" fill="#fff0c0">${KEY}</g><g fill="url(#br)">${KEY}</g>` + crescent(110, 100, 15, GOLD));
function cabinetBody(st) {
  let b = `<defs>${fade('cb', [0, '#b3604a'], [1, '#5a2a34'])}${fade('cb-g', [0, '#2f8a88'], [1, '#144050'])}${BRASSY}${glow('cb-l', LAMP, 0.7)}</defs>` + slab([[6, 130], [6, 18], [20, 6], [110, 6], [124, 18], [124, 130]], 0, -5, '#ffe2a4', 'url(#cb)');
  const flask = (x, y, h, c) => `<path d="M${x - 8} ${y}V${y - h * 0.6}L${x - 3} ${y - h * 0.74}V${y - h}H${x + 3}V${y - h * 0.74}L${x + 8} ${y - h * 0.6}V${y}Z" fill="${c}"/>`;
  if (st.solved) b += face(rect(14, 20, 102, 104), '#1a0c20') + `<ellipse cx="65" cy="66" rx="60" ry="54" fill="url(#cb-l)"/>` + slab(rect(14, 74, 102, 5), 0, -2, '#ffe2a4', '#8a4438') + flask(32, 72, 38, '#3aa06a') + flask(50, 72, 30, '#d8743a') + flask(98, 72, 36, '#a8468e') + flask(30, 122, 34, '#3f8ac8') + flask(100, 122, 38, '#e0b04a') + inkline('M72 22v12', '#7a5426', 3) + `<g transform="translate(72 34) rotate(90) scale(.17) translate(-110 -52)" fill="${GOLD}">${KEY}</g>`
    + face([[14, 18], [-8, 28], [-8, 134], [14, 126]], 'url(#cb)') + face([[9, 30], [-4, 36], [-4, 118], [9, 112]], 'url(#cb-g)') + face([[116, 18], [138, 28], [138, 134], [116, 126]], '#5a2a34') + face([[121, 30], [134, 36], [134, 118], [121, 112]], 'url(#cb-g)') + inkline('M14 18L-8 28V134', '#ffe2a4', 2);
  else b += [14, 68].map((x) => face(rect(x, 20, 48, 104), '#2c1428') + face(rect(x + 5, 25, 38, 94), 'url(#cb-g)') + flask(x + 15, 74 - 18, 24, '#0f2c3c') + flask(x + 33, 74 - 18, 28, '#0f2c3c') + inkline(`M${x + 5} 25L${x + 43} 72M${x + 43} 25L${x + 5} 72M${x + 5} 119L${x + 43} 84M${x + 43} 119L${x + 5} 84`, '#8fd8c8', 1.6, 'opacity=".55"') + inkline(`M${x} 124V20H${x + 48}`, '#ffb98a', 1.8)).join('') + slab(rect(12, 60, 106, 34), -2, -3, '#fff0c0', 'url(#br)') + some(5, (i) => face(rect(19 + i * 19, 65, 15, 24), '#1d1226') + face(rect(21 + i * 19, 67, 11, 20), '#efdcb8') + face(rect(21 + i * 19, 81, 11, 6), '#a88a78', 'opacity=".6"') + inkline(`M${21 + i * 19} 77h11`, '#8a765c', 1.4));
  return b;
}

/* ---- the window, and the station that keeps going past it ---- */
const GHOST_TIME = '3:10';
const PANE = 'M20 46Q20 20 46 20H554Q580 20 580 46V296H20Z', platform = fade('wn-p', [0, '#b0706a'], [1, '#4a2440']) + glow('wn-l', LAMP, 0.9) + `<clipPath id="pane"><path d="${PANE}"/></clipPath>`;
// it comes round again, and again: the lamps, the clock, somebody waiting
const station = `<g class="passby"><ellipse cx="300" cy="170" rx="330" ry="150" fill="url(#wn-l)" opacity=".5"/>` + face(rect(-10, 12, 620, 34), '#2a1438') + `<path d="${some(31, (i) => `M${-10 + i * 20} 46h20l-10 13z`)}" fill="#2a1438"/>` + inkline('M-10 46H610', '#ffcf98', 2.6)
  + [58, 542].map((x) => face(rect(x - 6, 46, 12, 190), '#2a1438') + inkline(`M${x - 5} 48V234`, '#ffcf98', 2.4) + `<path d="M${x - 34} 48Q${x - 8} 52 ${x - 6} 86M${x + 34} 48Q${x + 8} 52 ${x + 6} 86" fill="none" stroke="#2a1438" stroke-width="6"/>`).join('')
  + [118, 482].map((x) => `<circle cx="${x}" cy="82" r="74" fill="url(#wn-l)"/>` + inkline(`M${x} 46V66`, '#2a1438', 4) + `<path d="M${x - 20} 80Q${x - 16} 64 ${x} 64T${x + 20} 80Z" fill="#a03c4c"/><path d="M${x - 10} 80a10 10 0 0 0 20 0z" fill="#fff6d8"/>`).join('')
  + face(rect(294, 190, 12, 46), '#2a1438') + inkline('M295 192V236', '#ffcf98', 2.4) + `<circle cx="300" cy="128" r="76" fill="#2a1438"/><path d="M229 104A75 75 0 0 1 344 67" fill="none" stroke="#ffcf98" stroke-width="3.400"/>` + ART.clockFace(300, 128, 66, 3, 10, { face: '#fff6e0', ink: INKY, rim: '#8a4438' })
  + face(rect(178, 190, 7, 46), '#2a1438') + `<circle cx="182" cy="162" r="34" fill="#2a1438"/><circle cx="181" cy="161" r="31" fill="#d8503e"/><circle cx="181" cy="161" r="23" fill="${CREAM}"/>` + GL('eye', 164, 144, 34, INKY)
  + `<path d="M404 236Q402 196 408 176Q408 168 414 166Q408 160 409 150Q411 139 421 139T433 150Q434 160 428 166Q434 168 434 176Q440 196 438 236Z" fill="#1d0f2a"/><path d="M405 234Q403 196 409 176Q409 168 415 166" fill="none" stroke="#ffcf98" stroke-width="2.400"/><path d="M444 236V210H474V236ZM452 210v-7h14v7" fill="#1d0f2a" stroke="#1d0f2a" stroke-width="3"/>` + inkline('M444 211H474', '#ffcf98', 2.2)
  + face(rect(-10, 236, 620, 70), 'url(#wn-p)') + face(rect(-10, 230, 620, 9), '#ffe6c4') + inkline('M-10 252H610', '#5a2a44', 2.4) + `</g>`;
const stationPassing = `<defs>${platform}</defs><g clip-path="url(#pane)">${station}</g>`;         // by itself, for the room, where only the air may move
const windowBody = (past) => {
  let b = `<defs>${platform}${fade('wn', [0, '#0c1238'], [0.62, '#3a2f7c'], [1, '#a05590'])}${fade('wn-f', [0, '#b3604a'], [1, '#5a2a34'])}</defs>` + slab([[2, 320], [2, 34], [32, 6], [568, 6], [598, 34], [598, 320]], 0, -6, '#ffe2a4', 'url(#wn-f)') + `<path d="${PANE}" fill="url(#wn)" stroke="#2c1428" stroke-width="7"/>` + stars(46, 28, 28, 544, 170, 5);
  b += `<g clip-path="url(#pane)">` + ridge(20, 580, 256, 62, 62, '#33246a', 4, 300) + ridge(20, 580, 284, 30, 43, '#1b1442', 9, 300)
    + `${past}<path d="M120 296L250 20H330L200 296ZM400 296L530 20H548L418 296Z" fill="#dfe6ff" opacity=".08"/></g>`;
  return b + slab(rect(10, 298, 580, 16), 0, -5, '#ffe2a4', '#8a4438');
};

/* ---- the vestibule door, and the clock over it ---- */
/** The clock in its case: behind a brass door with a keyhole, or with that door hanging open. */
const strikes = (st) => `<circle cx="3" cy="5" r="56" fill="#0b0a18" opacity=".5"/><circle r="54" fill="#8a4438"/><path d="M-53 -8A54 54 0 0 1 24 -48" fill="none" stroke="#ffe2a4" stroke-width="4"/><circle r="46" fill="#2c1428"/>` + (st.live || st.solved
  ? `<circle r="62" fill="url(#vd-l)" opacity=".5"/>` + ART.clockFace(0, 0, 41, st.solved ? 3 : 12, st.solved ? 10 : 0, { face: '#fff6e0', ink: INKY, rim: GILT }) + `<path d="M52 -34Q72 -30 72 4T52 38Z" fill="url(#br)"/><path d="M52 -34Q72 -30 72 4" fill="none" stroke="#fff0c0" stroke-width="2.400"/>`
  : `<circle r="43" fill="url(#br)"/><circle r="35" fill="none" stroke="#7d5526" stroke-width="2.400"/><path d="M-42 -7A43 43 0 0 1 18 -39" fill="none" stroke="#fff0c0" stroke-width="3"/><path d="M0 -13a9 9 0 0 1 5 16.500L9 22H-9L-5 3.500A9 9 0 0 1 0 -13Z" fill="#1d0f1a"/>` + face(rect(42, -12, 10, 24), '#7d5526'));
const VD = endDoor(1424, 1590, 192, 240, 1412, 44);
function vestibuleBody(st) {
  const { p, q } = VD, edge = (a, c, col, w) => inkline(line([a, c]), col, w);
  let b = `<defs>${across('vd', [0, '#b3604a'], [1, '#54263a'])}${BRASSY}${glow('vd-l', LAMP, 0.9)}${glow('vd-g', '#ff9a4e', 0.95)}${fade('vd-f', [0, '#ffd27a'], [0.5, '#f58a42'], [1, '#a8322e'])}</defs>` + side(q(-0.06, -0.02, 1.05, 1), -4, -3, '#ffe2a4') + face(q(-0.06, -0.02, 1.05, 1), '#3a1a2c') + face(q(0, 0, 1, 1), '#120814');
  if (st.solved) {
    // coal, iron, and the fire going
    b += face(q(0.03, 0.02, 0.97, 1), '#1b1024') + face([p(0.36, 0.24), p(0.52, 0.16), p(0.74, 0.16), p(0.9, 0.24), p(0.9, 0.84), p(0.36, 0.84)], 'url(#vd-f)') + face([p(0.44, 0.84), p(0.44, 0.5), p(0.56, 0.44), p(0.72, 0.44), p(0.82, 0.5), p(0.82, 0.84)], '#2a1024') + face([p(0.5, 0.78), p(0.5, 0.6), p(0.76, 0.6), p(0.76, 0.78)], '#fff0b0') + `<ellipse cx="${n1(p(0.62, 0)[0])}" cy="${n1(p(0.62, 0.6)[1])}" rx="92" ry="190" fill="url(#vd-g)"/>`;
    b += face([p(0.03, 1), p(0.03, 0.9), p(0.2, 0.86), p(0.4, 0.9), p(0.6, 0.85), p(0.8, 0.89), p(0.97, 0.86), p(0.97, 1)], '#0f0a18') + inkline(line([p(0.03, 0.9), p(0.2, 0.86), p(0.4, 0.9), p(0.6, 0.85), p(0.8, 0.89), p(0.97, 0.86)]), '#ff9a4e', 3) + dots([p(0.3, 0.3), p(0.5, 0.22), p(0.8, 0.36), p(0.42, 0.62), p(0.7, 0.3), p(0.86, 0.56)], 2.4, '#ffe6a0');
    b += face(q(-0.02, 0, 0.15, 1), 'url(#vd)') + edge(p(0.15, 0), p(0.15, 1), '#ffc27a', 4) + face(q(0.03, 0.1, 0.11, 0.42), '#2c1428');
  } else {
    b += face(q(0.03, 0.015, 0.97, 1), 'url(#vd)') + inkline(line([p(0.035, 1), p(0.035, 0.015), p(0.97, 0.015)]), '#ffe2a4', 3) + face([p(0.17, 0.44), p(0.17, 0.16), p(0.34, 0.085), p(0.66, 0.085), p(0.83, 0.16), p(0.83, 0.44)], '#2c1428') + face([p(0.22, 0.425), p(0.22, 0.17), p(0.37, 0.105), p(0.63, 0.105), p(0.78, 0.17), p(0.78, 0.425)], 'url(#vd-f)') + face([p(0.26, 0.425), p(0.48, 0.105), p(0.6, 0.105), p(0.38, 0.425)], '#fff6dc', 'opacity=".34"') + edge(p(0.5, 0.09), p(0.5, 0.43), '#2c1428', 5) + edge(p(0.18, 0.27), p(0.82, 0.27), '#2c1428', 5);
    b += face(q(0.16, 0.56, 0.84, 0.82), '#6c3040') + inkline(line([p(0.16, 0.82), p(0.84, 0.82), p(0.84, 0.56)]), '#ffb98a', 2.4) + inkline(line([p(0.16, 0.82), p(0.16, 0.56), p(0.84, 0.56)]), '#2c1428', 3) + inkline([-0.2, -0.1, 0, 0.1, 0.2].map((d) => line([p(0.5 + d * 0.25, 0.8), p(0.5 + d, 0.6)])).join(''), GILT, 2.4) + face(q(0.05, 0.89, 0.95, 0.985), 'url(#br)') + edge(p(0.05, 0.89), p(0.95, 0.89), '#fff0c0', 2.6);
    // two bolts, shot home
    b += [0.47, 0.855].map((v) => face(q(-0.05, v, 0.3, v + 0.045), '#2c1428') + face(q(-0.05, v + 0.008, 0.26, v + 0.034), GILT) + edge(p(-0.05, v + 0.011), p(0.26, v + 0.011), '#fff0c0', 2.2) + `<circle cx="${n1(p(0.2, 0)[0])}" cy="${n1(p(0.2, v + 0.02)[1])}" r="6.500" fill="#fff0c0"/>`).join('') + `<circle cx="${n1(p(0.87, 0)[0])}" cy="${n1(p(0.87, 0.5)[1])}" r="8" fill="${GILT}"/><circle cx="${n1(p(0.86, 0)[0])}" cy="${n1(p(0.86, 0.495)[1])}" r="2.600" fill="#fff6dc"/>`;
  }
  return b + `<g transform="translate(95 74) skewY(-25) scale(.84 1)">${strikes(st)}</g>`;
}
const vestibuleShut = ART.svg(300, 220, `<defs>${fade('vs', [0, '#23787a'], [1, '#123c48'])}${BRASSY}</defs>` + face(rect(0, 0, 300, 220), 'url(#vs)') + `<path d="${some(6, (i) => some(5, (j) => { const x = i * 64 + (j % 2) * 32 - 10, y = 40 + j * 44; return `M${x - 29} ${y}A29 29 0 0 1 ${x + 29} ${y}M${x - 18} ${y}A18 18 0 0 1 ${x + 18} ${y}`; }))}" fill="none" stroke="#7fd8b8" stroke-width="2.200" opacity=".2"/><g transform="translate(150 110) scale(1.6)">${strikes({})}</g>`);

const POS3 = {
  menu:      { x: 34,     y: 16.3, w: 7.25,  h: 17.2 },
  slip:      { x: 15.6,   y: 42.5, w: 4.2,   h: 9.75 },
  till:      { x: 22.6,   y: 36.6, w: 9.4,   h: 16 },
  bottles:   { x: 4.375,  y: 24.5, w: 26.25, h: 13.72 },
  cabinet:   { x: 4.3,    y: 37.4, w: 8.4,   h: 15.2 },
  window:    { x: 43.75,  y: 14.6, w: 23.75, h: 22.5 },
  vestibule: { x: 88.25,  y: 4.889, w: 11.75, h: 76 },
};

const ROOM3 = {
  id:'dining', name:'Room 3 — The Dining Car', floor:'#0d2430', scene:'dining', stageFx:'rocking',
  relays:[{el:'rl-dining',mode:'pulse',period:3.2}],
  wrongVfx:'dim',
  intro:"The tables are laid, the soup is hot, and every chair is pushed back as if its diner has only just stood up.",
  objective:"Get through the vestibule to the engine. Whatever opens a lock is somewhere else in this car.",
  entryBeat:"Outside the window a lit platform slides past, and is gone. A minute later, the same platform slides past again.",
  entrySound:'platform',
  completeText:"The vestibule clock strikes, once, and the door opens on coal dust and firelight. Behind you every chair in the dining car scrapes back at the same moment.",
  chain:`The last bill on the spike is ${Object.entries(ORDER).map(([d, n]) => `${n} ${d}`).join(', ')}, and the chef's board prices them ${MENU.map(([d, p]) => `${d} ${p}`).join(', ')}: ${BILL} → the till holds the house cocktail's card, five bottles drawn in the order they are poured; the bottles on the bar wear the letters ${SHELF.map(([sh, l]) => `${l} (${sh})`).join(', ')}, so the spirits cabinet takes ${CABINET.join('')} → it holds the steward's key, which wakes the vestibule clock, and the platform clock of the station that keeps going past the window says ${GHOST_TIME}.`,
  objects:[
    { id:'menu', icon:'📋', name:"The Chef's Board", pos:POS3.menu,
      desc:"Tonight's dinner, in chalk, and what each thing costs.",
      figure:ART.svg(menuArt.w, menuArt.h, menuArt.body),
      sprite:ART.sprite(POS3.menu, menuArt.w, menuArt.h, menuArt.body) },
    { id:'slip', icon:'🧾', name:'The Last Order', pos:POS3.slip,
      desc:"The last order of the night, still on the spike by the till.",
      figure:slipFig,
      sprite:ART.sprite(POS3.slip, slipArt.w, slipArt.h, slipArt.body) },
    { id:'till', icon:'💷', name:'The Till', pos:POS3.till,
      desc:"The till won't open until tonight's last bill is rung up.",
      sprite:st=>ART.sprite(POS3.till, 150, 144, tillBody(st)),
      puzzle:{ type:'keypad', made:'red', skin:'round', opens:'till', feel:'till', from:['slip', 'menu'], answer:BILL,
        miss:"The till rings, and the drawer stays shut. That isn't what they owed.",
        hints:[
          "The till wants the last bill. The order on the spike says what the table had; the chef's board says what each thing cost.",
          "Count each dish's strokes on the slip, multiply by its price on the board, and add the lot.",
          `Two soups 60, one fish 85, two pies 120, three teas 30: ${BILL}.`
        ],
        solvedText:"The drawer springs open. Under the coins, the barman's card for the house cocktail.",
        inside:{ name:'The house cocktail', figure:cocktailCard } } },
    { id:'bottles', icon:'🍾', name:'The Bar', pos:POS3.bottles,
      desc:"Six bottles on the bar, no two the same shape, each with a letter on its label.",
      figure:bottlesFig,
      sprite:ART.sprite(POS3.bottles, 680, 200, bottlesBody) },
    { id:'cabinet', icon:'🗄️', name:'Spirits Cabinet', pos:POS3.cabinet,
      desc:"The steward's spirits cabinet. Five letter wheels.",
      sprite:st=>ART.sprite(POS3.cabinet, 130, 132, cabinetBody(st)),
      puzzle:{ type:'combo', opens:'glass', from:['till', 'bottles'], wheels:5, faces:'ACEGHINORSTW', answer:CABINET.join(''), tryLabel:'Open it',
        miss:"The cabinet stays locked.",
        hints:[
          "Five letters, and five bottles on the barman's card from the till. The bottles on the bar each wear a letter.",
          "Match each shape on the card to the bottle on the bar with the same outline, and take its letter, in the card's order.",
          `Square, flask, stubby, long, slim: ${CABINET.join('')}.`
        ],
        solvedText:"The cabinet opens on bottles nobody has touched since 1927, and on its hook, the steward's key.",
        inside:{ name:"The steward's key", figure:stewardKey } } },
    { id:'window', icon:'🪟', name:'The Window', pos:POS3.window,
      desc:"Night, and every so often a lit platform slides past: the same station every time. It is not on the line.",
      figure:ART.svg(600, 320, windowBody(station)),
      sprite:ART.sprite(POS3.window, 600, 320, windowBody('')), stir:ART.sprite(POS3.window, 600, 320, stationPassing) },
    { id:'vestibule', icon:'🚪', name:'Vestibule Door', pos:POS3.vestibule, needs:'cabinet',
      desc:"The steward's key is in the vestibule clock. The door opens only at the hour the clock is set to, and only if it is the right one.",
      deadDesc:"The door to the engine is bolted, and its clock is locked behind a little brass door with a keyhole.",
      deadFigure:vestibuleShut,
      sprite:st=>ART.sprite(POS3.vestibule, 188, 684, vestibuleBody(st)),
      puzzle:{ type:'clock', opens:'clockwork', from:['window'], start:{h:12,m:0}, answer:GHOST_TIME, tryLabel:'Set the clock',
        miss:"The clock ticks on, and the door stays shut. That is not the hour this train keeps.",
        hints:[
          "The clock wants an hour. Every clock on this train stopped; one outside didn't.",
          "Watch the window: the station that slides past has a big clock on its platform. It is always the same time there.",
          `Its clock says ${GHOST_TIME}.`
        ],
        solvedText:"The clock strikes, and the bolts draw back." } },
  ]
};

/* ============================================================
   ROOM 4 — THE LOCOMOTIVE
   Nobody is driving. The junction is coming up, and the ground frame
   that sets it is in reach of the cab steps: ten levers, red for
   signals, black for points, white for spare. The diagram shows what
   each lever works, and the driver's route card shows where this train
   should have gone. Set the road home, then whistle and go — two pairs
   of hands at once.
   ============================================================ */

/* ---- the junction, as the diagram draws it ---- */
// Points: a black lever. Pulled, it throws the point to the road drawn with a gap at the blade.
// Signals: a red lever. Pulled, the arm drops and the road past it is clear.
const LEVER_KIND = { 1: 'signal', 2: 'point', 3: 'signal', 4: 'signal', 5: 'point', 6: 'spare', 7: 'point', 8: 'signal', 9: 'spare', 10: 'spare' };
const HOME = 'crown';
const ROAD_HOME = ['1', '2', '5', '4'];                 // the entry signal, both points reversed, the home signal
const ink = '#1c1022', stop = '#c23a30', track = (d, w = 10) => `<path d="${d}" stroke="${ink}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const leverTag = (n, x, y) => `<circle cx="${x + 1.5}" cy="${y + 3}" r="21" fill="#0c0612" opacity=".35"/><circle cx="${x}" cy="${y}" r="21" fill="${CREAM}"/><circle cx="${x}" cy="${y}" r="19" fill="${LEVER_KIND[n] === 'signal' ? stop : ink}"/>`
  + W(x, y + 8, String(n), { size: 23, fill: '#fff6e0', weight: 700, face: 'num' });
// a signal post standing up from its road (dir -1) or hanging below it (dir 1), its arm, and its lever's number
const semaphore = (x, y, n, dir = -1) => { const end = y + dir * 46;
  return `<path d="M${x} ${y}V${end}" stroke="${ink}" stroke-width="5"/><rect x="${x}" y="${end - 5}" width="31" height="11" fill="${ink}"/><rect x="${x + 1.5}" y="${end - 3.5}" width="28" height="8" fill="${stop}"/>` + leverTag(n, x - 2, y + dir * 70); };
const bufferStop = (x, y) => `<path d="M${x} ${y - 16}V${y + 16}M${x + 8} ${y - 16}V${y + 16}" stroke="${ink}" stroke-width="6"/>`;
const diagramArt = { w: 760, h: 456, body: (() => {
  let b = `<defs>${fade('dg-f', [0, '#a85a48'], [1, '#54283a'])}${fade('dg-p', [0, '#fbf1d6'], [1, '#e6d2ac'])}</defs>` + slab(rect(2, 10, 750, 444), 6, -8, '#ffe2b8', 'url(#dg-f)') + face(rect(14, 22, 726, 420), '#2a1426') + face(rect(19, 27, 716, 410), 'url(#dg-p)') + '<g transform="translate(3 4) scale(.978)">';
  // the main line in from the left, straight through to the mountains: every point's normal road is the unbroken one
  b += track('M30 320H690');
  // point 2: its reverse road climbs to the upper line, drawn with a gap where it leaves
  b += track('M222 298L286 200H620') + leverTag(2, 196, 352);
  // point 5, on the upper line: straight on to the station that is not on the line; its reverse road climbs to the top
  b += track('M402 182L458 92H620') + leverTag(5, 380, 226);
  // point 7, on the main line: its reverse road drops toward a bridge that is gone
  b += track('M522 342L566 410H600') + bufferStop(606, 410) + leverTag(7, 506, 292);
  // where each road goes
  b += roundel(HOME, 652, 92, 24) + roundel('eye', 652, 200, 24) + roundel('mountain', 722, 320, 24) + roundel('wave', 640, 410, 24);
  // the signals, each beside the road it guards
  b += semaphore(90, 310, 1) + semaphore(580, 102, 4, 1) + semaphore(580, 210, 3, 1) + semaphore(690, 330, 8, 1);
  // the key: a black disc is a point, a red one a signal
  b += face([[36, 384], [174, 384], [180, 390], [180, 422], [174, 428], [36, 428], [30, 422], [30, 390]], '#dcc69a')
    + `<circle cx="54" cy="406" r="11" fill="${ink}"/><path d="M70 411H104M76 403L96 391" stroke="${ink}" stroke-width="4" fill="none"/>`
    + `<circle cx="128" cy="406" r="11" fill="${stop}"/><path d="M146 417V396" stroke="${ink}" stroke-width="3.400"/><rect x="146" y="395" width="21" height="8" fill="${stop}"/></g>`;
  return b;
})() };

/* ---- the driver's route card ---- */
const routeArt = { w: 400, h: 500, body: `<defs>${fade('rt', [0, '#fbf1d6'], [1, '#e6d2ac'])}</defs>` + face([[28, 48], [56, 24], [352, 24], [384, 48], [384, 470], [356, 494], [56, 494], [28, 470]], '#0c0612', 'opacity=".45"') + slab([[18, 40], [44, 14], [344, 14], [370, 40], [370, 456], [344, 482], [44, 482], [18, 456]], 4, 4, '#fffdf2', 'url(#rt)') + inkline('M34 48L52 30H336L354 48V448L336 466H52L34 448Z', '#c9a86a', 3)
  + `<circle cx="196" cy="42" r="10" fill="#7d5526"/><circle cx="194" cy="39" r="8" fill="${GILT}"/>` + crescent(196, 122, 46, '#a8702a')
  + `<path d="M194 190V300" stroke="${INKY}" stroke-width="9" stroke-dasharray="18 12"/><path d="M168 290L194 324L220 290" stroke="${INKY}" stroke-width="9" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`
  + roundel(HOME, 194, 396, 50) };
const ironWall = (w, h, id) => `<defs>${fade(id, [0, '#4c2c46'], [1, '#22122a'])}</defs>` + face(rect(0, 0, w, h), `url(#${id})`) + inkline(`M0 ${h * 0.5}H${w}`, '#150c1c', 4) + dots(some(Math.floor(w / 40), () => ' ').split('').flatMap((_, i) => [[20 + i * 40, h * 0.5 - 13], [20 + i * 40, h * 0.5 + 13]]), 3, '#150c1c');
const routeFig = ART.svg(routeArt.w, routeArt.h, ironWall(400, 500, 'ri') + routeArt.body);

/* ---- the ground frame ---- */
const frame = (keys, pulled = []) => {
  // the frame stands against the whitewashed boards of its hut, so a black lever shows as plainly as a red one
  let b = `<defs>${STEELY}${BRASSY}${fade('gf', [0, '#6a5a7c'], [1, '#2a2038'])}${fade('gf-w', [0, '#efdcd4'], [1, '#a08ca4'])}</defs>` + (keys ? face(rect(0, 0, 760, 420), 'url(#gf-w)') + inkline(some(8, (i) => `M0 ${40 + i * 52}H760`), '#85728c', 3, 'opacity=".7"') + inkline(some(8, (i) => `M0 ${43 + i * 52}H760`), '#fff6ec', 2, 'opacity=".6"') : '')
    + `<ellipse cx="380" cy="352" rx="372" ry="16" fill="#1a1024" opacity=".45"/>` + slab(rect(14, 306, 732, 38), 0, -12, '#e8dcf0', 'url(#gf)') + face(rect(14, 294, 732, 12), '#8a7a9c') + dots([[28, 326], [732, 326], [380, 326]], 5, '#150c1c');
  for (let n = 1; n <= 10; n++) {
    const x = 70 + (n - 1) * 69, kind = LEVER_KIND[n], [col, lit, dim] = kind === 'signal' ? ['#cc3e32', '#ff9a80', '#7d1f28'] : kind === 'point' ? ['#241730', '#8a7aa4', '#0f0816'] : ['#fff2dc', '#ffffff', '#b8a0a8'];
    const rod = (X, Y, r) => { const d = `M${x} 300L${X} ${Y}`; return `<path d="${d}" stroke="#1a1024" stroke-width="21" stroke-linecap="round"/><path d="${d}" stroke="${col}" stroke-width="16" stroke-linecap="round"/><path d="${d}" stroke="${dim}" stroke-width="5" transform="translate(5 0)"/><path d="${d}" stroke="${lit}" stroke-width="3.400" stroke-linecap="round" transform="translate(-4.500 1)"/>`
      + `<g transform="translate(${X} ${Y}) rotate(${r})"><path d="M14 44V2Q14 -6 8 -6" fill="none" stroke="#1a1024" stroke-width="7"/><path d="M14 44V2Q14 -6 8 -6" fill="none" stroke="#c0b4cc" stroke-width="4"/><rect x="-11" y="-34" width="22" height="42" rx="9" fill="#1a1024"/><rect x="-8.500" y="-31.500" width="17" height="37" rx="7" fill="url(#sl)"/><path d="M-4.500 -26V0" stroke="#f6ecfa" stroke-width="3" stroke-linecap="round"/></g>`; };
    const slot = `<ellipse cx="${x}" cy="300" rx="19" ry="6" fill="#150c1c"/>`;
    const upright = rod(x, 96, 0), over = rod(x - 70, 116, -20.2);
    const plate = slab([[x - 22, 352], [x - 16, 346], [x + 16, 346], [x + 22, 352], [x + 22, 384], [x - 22, 384]], -1.5, -3, '#fff0c0', 'url(#br)') + W(x, 374, String(n), { size: 22, fill: '#1c1022', weight: 700, face: 'num' });
    b += keys ? `<g data-key="${n}"><rect x="${x - 34}" y="56" width="68" height="344" fill="#000" opacity="0"/>${slot}<g class="sw-off">${upright}</g><g class="sw-on">${over}</g>${plate}</g>`
      : slot + (pulled.includes(String(n)) ? over : upright) + plate;
  }
  return b;
};

/* ---- the whistle, and the regulator ---- */
function whistleBody(st) {
  let b = `<defs>${BRASSY}${fade('wh', [0, '#5a3654'], [1, '#2a1630'])}${glow('wh-l', '#ff9a4e', 0.7)}</defs>` + slab([[10, 98], [24, 84], [216, 84], [230, 98], [230, 236], [216, 250], [24, 250], [10, 236]], 5, 5, '#ffc98a', 'url(#wh)') + dots([[26, 100], [214, 100], [26, 234], [214, 234]], 4, '#150c1c');
  // the whistle on its pipe, and its cord
  b += inkline('M56 96V52', '#150c1c', 15) + inkline('M56 96V52', '#c8734a', 10) + inkline('M59 96V54', '#ffd6a8', 2.4) + slab(rect(42, 46, 28, 8), 3, 0, '#fff0c0', 'url(#br)') + `<path d="M40 38V10Q40 -2 56 -2T72 10V38Z" fill="url(#br)"/><path d="M68 36V11Q68 3 58 1" fill="none" stroke="#fff0c0" stroke-width="3"/><path d="M38 38H74V43H38Z" fill="#2a1630"/>` + face(rect(52, -10, 8, 9), GILT);
  // the quadrant, and the regulator's long arm
  b += `<path d="M96 156A78 78 0 0 1 216 154L204 164A62 62 0 0 0 108 166Z" fill="#150c1c"/><path d="M98 154A76 76 0 0 1 214 152L203 162A60 60 0 0 0 109 164Z" fill="url(#br)"/><path d="M108 160A68 68 0 0 1 206 158" fill="none" stroke="#7d5526" stroke-width="3" stroke-dasharray="2 9"/>` + face(rect(118, 200, 82, 40), '#150c1c') + face(rect(123, 205, 72, 30), '#3a2038') + (st.solved ? `<ellipse cx="159" cy="218" rx="60" ry="34" fill="url(#wh-l)"/>` : '');
  const arm = (X, Y) => inkline(`M159 222L${X} ${Y}`, '#150c1c', 17, 'stroke-linecap="round"') + inkline(`M159 222L${X} ${Y}`, '#8a7a9c', 11, 'stroke-linecap="round"') + inkline(`M162 222L${X + 3} ${Y + 2}`, '#f0e4f4', 2.6, 'stroke-linecap="round"') + `<circle cx="159" cy="222" r="12" fill="#150c1c"/><circle cx="159" cy="222" r="9" fill="${GILT}"/><circle cx="${X}" cy="${Y}" r="16" fill="#150c1c"/><circle cx="${X}" cy="${Y}" r="13.500" fill="#cc3e32"/><path d="M${X + 9} ${Y - 5}A10 10 0 0 1 ${X + 2} ${Y + 10}" fill="none" stroke="#ffb09a" stroke-width="3" stroke-linecap="round"/>`;
  // worked, the regulator is thrown wide and the whistle is blowing
  b += st.solved ? arm(102, 122) + inkline('M72 8Q100 16 96 74', '#e8d3a0', 3) + [[66, -26, 30, 15], [94, -48, 38, 19], [130, -68, 46, 23]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#f4ecf4" opacity=".7"/>`).join('')
    : arm(194, 112) + inkline('M72 8Q92 20 90 62', '#e8d3a0', 3) + face(rect(84, 60, 12, 20), '#cc3e32');
  // the road book, open on its shelf
  return b + slab(rect(12, 226, 98, 8), 4, 3, '#ffc98a', '#54283a') + `<path d="M16 174Q42 162 62 174Q82 162 108 174V224Q82 214 62 224Q42 214 16 224Z" fill="#150c1c"/><path d="M20 172Q44 162 62 173V218Q44 209 20 218Z" fill="#fff6e0"/><path d="M104 172Q80 162 62 173V218Q80 209 104 218Z" fill="#e8d3a8"/><path d="M28 186H40L48 177M28 203H50M73 184H84L93 192M73 202H96" fill="none" stroke="${INKY}" stroke-width="2.800"/>`;
}
const whistleShut = ART.svg(320, 300, ironWall(320, 300, 'wi') + `<g transform="translate(40 30)">${whistleBody({})}</g>`);

/* ---- the last mile ----
   What stands beside the line between here and the junction, in the order it
   comes out of the fog, and the road book: what the line does after each (up,
   level or down) and which of them want a whistle. The book has things in it
   that are not on this road, and every one of them has a twin that is. How it
   is driven is in pairs/midnight.js. */
const LAST_MILE = ['stones3', 'treeright', 'crowhat', 'platwho', 'crowbare', 'stones2', 'crown'];
const ROAD_BOOK = [
  { id:'treeleft', way:1 }, { id:'crowhat', way:0 }, { id:'stones3', way:1 }, { id:'platwho', way:-1, whistle:true },
  { id:'stones2', way:0 }, { id:'platempty', way:1 }, { id:'treeright', way:-1 }, { id:'crowbare', way:1 },
  { id:'crown', way:1, whistle:true },
];

const POS4 = {
  routecard: { x: 20.0625, y: 11.8, w: 6.6,  h: 14.7 },
  diagram:   { x: 73.2,  y: 17.2, w: 24.5,  h: 26.1 },
  levers:    { x: 73.2,  y: 51.4, w: 24.5,  h: 24.07 },
  whistle:   { x: 3.6,   y: 49.4, w: 15.4,  h: 29.7 },
};

const ROOM4 = {
  id:'locomotive', name:'Room 4 — The Locomotive', floor:'#2a152c', scene:'locomotive', stageFx:'rocking',
  relays:[{el:'rl-locomotive',mode:'pulse',period:2.4}],
  wrongVfx:'sparks',
  intro:"The cab is empty and the fire is roaring. The Special has slowed to a crawl, a mile short of the junction, as though it were waiting to be told which way.",
  objective:"Set the road home at the junction, then <b>take her there</b>. Whatever opens a lock is somewhere else in this cab.",
  entryBeat:"Nobody is driving. The firebox door swings open and shut on its own, feeding the fire, and the punch clicks once in the tender behind you.",
  entrySound:'firedoor',
  completeText:"The whistle screams, the points clatter under the wheels, and the Special leans onto the road home.",
  chain:`The driver's route card shows this train, the crescent, going home to the crown: the terminus. On the diagram the road to the crown leaves the main line at point 2 and climbs again at point 5, both on the roads drawn with a gap (reverse), past signal 1 at the entry and signal 4 at the top; the ground frame wants exactly levers ${ROAD_HOME.slice().sort((a, b) => a - b).join(', ')} pulled → then the last mile, in fog: whoever is at the regulator sees each thing beside the line, and the road book says what the ground does after it and where to whistle. Three stones (up, full steam), a tree leaning right (down, shut), a scarecrow in a hat (level, half), somebody on a platform (down, shut, and whistle), a scarecrow with no hat (up, full), two stones (level, half), and the junction's signal with the crown (up, full, and whistle).`,
  objects:[
    { id:'routecard', icon:'🪪', name:"The Driver's Route Card", pos:POS4.routecard,
      desc:"Pinned by the cab window: where this train goes at the junction.",
      figure:routeFig,
      sprite:ART.sprite(POS4.routecard, routeArt.w, routeArt.h, routeArt.body) },
    { id:'diagram', icon:'🗺️', name:'The Junction Diagram', pos:POS4.diagram,
      desc:"The junction, and the ground frame's levers by number: what each one works, and where each road goes.",
      figure:ART.svg(diagramArt.w, diagramArt.h, diagramArt.body),
      sprite:ART.sprite(POS4.diagram, diagramArt.w, diagramArt.h, diagramArt.body) },
    { id:'levers', icon:'🎚️', name:'Ground Frame', pos:POS4.levers,
      desc:"Ten levers, in reach of the cab steps: red for signals, black for points, white for spare. Pull the ones that set the road.",
      sprite:st=>ART.sprite(POS4.levers, 760, 420, frame(false, st.solved ? ROAD_HOME : [])),
      puzzle:{ type:'toggle', opens:'points', from:['diagram', 'routecard'], figure:ART.svg(760, 420, frame(true)), answer:ROAD_HOME, tryLabel:'Set the road',
        gm:'pull levers 1, 2, 4 and 5: the entry signal, both points to their reverse roads, and the signal for the road to the crown',
        miss:"The frame locks solid. That road does not lead home, or a signal is wrong.",
        hints:[
          "The route card shows where this train should go: up the junction to the crown, the terminus. The diagram shows which lever works which point and which signal.",
          "Follow the road from the left to the crown. Where it leaves the straight line, the point must be pulled over (the road drawn with a gap). Every signal it passes must be pulled off too. Leave everything else alone.",
          "Pull levers 1, 2, 4 and 5."
        ],
        solvedText:"The levers go over with a long iron groan, and out in the dark ahead, the points swing for home." } },
    { id:'whistle', icon:'🚂', name:'Whistle & Regulator', pos:POS4.whistle, needs:'levers',
      desc:"The road is set, and the fog is down on it. One of you sees what goes by. The other has the road book, which says what the line does after it.",
      deadDesc:"The whistle and the regulator. Go now and the train takes whatever road the junction is set to.",
      deadFigure:whistleShut,
      sprite:st=>ART.sprite(POS4.whistle, 240, 260, whistleBody(st)),
      stir:st=>st.live && !st.solved ? ART.sprite(POS4.whistle, 240, 260, `<ellipse class="steam" cx="58" cy="-20" rx="20" ry="10" fill="#f4ecf4" opacity=".5"/>`) : '',
      puzzle:{ type:'pair', opens:'points', ends:[{ id:'loco-regulator', label:'Regulator' }, { id:'loco-book', label:'Road book' }], road:LAST_MILE, book:ROAD_BOOK,
        gm:'three stones: full. Tree leaning right: shut. Scarecrow in a hat: half. Somebody on the platform: shut, and whistle. Scarecrow with no hat: full. Two stones: half. The signal with the crown: full, and whistle',
        hints:[
          "Whoever has the regulator sees things come out of the fog, and not the ground past them. The road book has a picture of each, and of what the line does after it. Say exactly what you see: there are two of everything, not quite alike.",
          "Full steam going up, half on the level, shut going down, and set before you are past the thing. Where the book draws a whistle, pull the cord just as it goes by: the one at the window has to say when.",
          "Three stones: full. Tree leaning right: shut. Scarecrow in a hat: half. Somebody on the platform: shut, and whistle. Scarecrow with no hat: full. Two stones: half. The signal with the crown: full, and whistle."
        ] } },
  ]
};

const ROOMS = [ROOM1, ROOM2, ROOM3, ROOM4];

registerScenario({
  id:'midnight', locks:{ made:'brass', drum:'ivory' }, classic:true,
  titleFx:'rails', titleLightning:false,
  story:[
    "The Midnight Special left the terminus at 11:50 with a full first class, a string quartet, and hot supper service. You woke at a station stop that appears on no timetable — and you are, as far as you can tell, the only souls left aboard.",
    "The supper is still steaming. The berths are turned down. And somewhere down the corridor, patient as arithmetic, a ticket punch clicks — the Conductor, keeping accounts for a company that closed its books in 1887.",
    "There is one junction left where this line still touches the living one. Reach the locomotive, set the road home at the junction, and whistle for it — before the timetable runs out of minutes. And whatever you hear behind you: your ticket is <em>not</em> ready."
  ],
  begin:'Get aboard', finalButton:'Make the junction',
  ratings:['Master of the Line','First-Class Escapist','Coach Passenger','Barely Made the Junction','Riding Forever'],
  shareTitle:'escaped the Midnight Special',
  victoryTitle:'The junction is yours',
  victoryProse:`The whistle screams into the dark, the points clatter under the wheels, and the Special leans off the dead line onto the living one hard enough to throw sparks past the windows.<br><br>
    Dawn comes up like a held breath released. Far behind you, on the dead line, a station that is not on any map stands lit for a moment — and on its platform a lantern swings side to side, and a gloved hand raises a ticket punch in salute. Accounts settled. Passage paid.<br><br>
    The next station has a name you recognize. You have never been so glad to hear a timetable read aloud.`,
  gameOverProse:`Somewhere behind you a clock finishes striking six, and the timetable simply… ends.<br><br>The Special glides on into the blank pages, smooth as sleep. Down the corridor, the ticket punch begins — unhurried, patient — to click its way toward the cab.`,
  flare:{x:160,y:560,hue:[255,215,140]},
  /* Bare boards and crates; carpet and curtains; glass and silver; an iron cab. */
  acoustics:[
    {size:.45, tone:3000, pre:.005, wet:.15},
    {size:.3, tone:1700, pre:.004, wet:.1},
    {size:.5, tone:3600, pre:.006, wet:.14},
    {size:.8, tone:3200, pre:.006, wet:.17}
  ],
  ambience:[
    {rails:.12, drone:.03, hum:.02, wind:.04},
    {rails:.085, drone:.03, hum:.025, wind:.02},
    {rails:.09, drone:.035, hum:.025, wind:.02},
    {rails:.11, steam:.07, fire:.12, drone:.04, wind:.07}
  ],
  fx:['soot','soot','pollen','embers'],
  // s: the sound, w: how likely, at: where it stands (-1 left, 1 right), far: how far off, v: what the screen does with it
  // the light in each room that somebody is seen by: what kind (LIGHTS), its colour, and what is heard with it
  strikes:[{k:'lamp',c:[136,140,166],s:'platform'},{k:'lamp',c:[132,132,156],s:'platform'},{k:'lamp',c:[132,136,160],s:'platform'},{k:'lamp',c:[126,130,158],s:'platform'}],
  events:[
    [{s:'creak',w:2,far:.3},{s:'trunk',w:2,far:.25},{s:'lantern',w:2,at:.2,far:.2},{s:'links',w:1,at:-.9,far:.4},{s:'paper',w:1,far:.3},{s:'whistle',w:1,at:.8,far:.75}],
    [{s:'rattle',w:3,far:.3},{s:'crackle',w:2,at:-.3,far:.3},{s:'creak',w:2,far:.35},{s:'platform',w:1,at:.9,to:-.9,far:.5},{s:'glass',w:1,far:.35},{s:'whistle',w:1,at:.8,far:.8}],
    [{s:'cutlery',w:3,far:.2},{s:'glass',w:2,far:.25},{s:'platform',w:2,at:.9,to:-.9,far:.35},{s:'bell',w:1,at:-.6,far:.45},{s:'creak',w:1,far:.35},{s:'whistle',w:1,at:.8,far:.8}],
    [{s:'steam',w:3,far:.2},{s:'clank',w:2,far:.25},{s:'shovel',w:2,at:.4,far:.25},{s:'firedoor',w:2,at:.1,far:.15,v:'surge'},{s:'whistle',w:1,at:0,far:.4},{s:'links',w:1,at:.9,far:.35}]
  ],
  // shown free of charge when a team has gone quiet for a while
  nudges:[
    "The car sways over a joint in the rails. {it} slides into view.",
    "A door swings on its latch somewhere down the corridor. You think of {it}.",
    "Cutlery shivers on the tables. Your eye goes to {it}.",
    "The firebox roars and settles. {it} is the thing still waiting."
  ],
  // Three times a game something happens TO the team rather than around
  // them: somebody is seen who is not there in the next flash, a clue they
  // had already settled turns up disturbed, and the lights fail.
  intrusions:{
    keeps:'rails',        // the one thing still to be heard while the lights are out
    squeeze:'The lights fail the length of the train. For a while there is only the rail joints underneath you, counting.',
    arrival:'There was a man standing by the signal, with a lamp. The train is doing sixty. He was standing by the last one as well.',
    midroom:'The setting you had already laid out has been turned back. The table is exactly as it was before you touched it.'
  },
  // One wording for every lock in this fiction: a salt-seized crate and a
  // frozen hut safe do not fail the same way.
  finale:'whistle',          // what it sounds like to get away
  wrongBeats:WRONG_BEATS, wrongSounds:WRONG_SOUNDS,
  scenes:SCENES, rooms:ROOMS,
  kit:{ CAB, him, lantern, grip, guest, ticketCard, GHOST_TIME }        // what its ending is drawn with, too
});
})();
