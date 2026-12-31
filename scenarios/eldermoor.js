/* ============================================================
   SCENARIO: THE WRECK OF THE ELDERMOOR — shipwreck island

   Built on the reset grammar (see PUZZLES.md): locks that look like locks,
   and whatever opens them somewhere else in the room. An object is either a
   clue (a drawing, sometimes with something you can do to it) or a lock
   (puzzle.type: combo | dirpad | clock | toggle | press | tiles | tune |
   pair). Each object carries its own art into the room as `sprite`; the
   backdrops below are only the place.
   ============================================================ */
(function(){
const SCENES={};
const { n1, some, seeded, rect, arc, line, face, side, slab, fade, across, glow, surge, lit, dots, inkline, planks, bricks, plates, truss, ridge, bend, crowns, stars, palm, fronds, hall, boards } = ART.paint;

/* The Eldermoor's own: what she was built of, and who is standing in the trees. */
const DARK = '#0a0a16';
const OAK = { lit: '#e0a873', top: '#a5653c', mid: '#6d3d24', low: '#341a16', seam: '#24110d' };
/** Somebody very tall. Feet at (x, y), `h` high. */
const tall = (x, y, h, fill = '#0b0714') => `<g transform="translate(${x} ${y}) scale(${(h / 213).toFixed(3)}) translate(-110 -486)" fill="${fill}"><path d="M96 486L99 392Q95 340 101 306Q104 296 109 296Q114 296 117 306Q123 340 119 392L124 486H115L110 404H109L105 486Z"/><path d="M102 312Q92 372 95 424M116 312Q126 372 123 424" fill="none" stroke="${fill}" stroke-width="4.2" stroke-linecap="round"/><ellipse cx="109" cy="284" rx="7" ry="11.5"/></g>`;

SCENES.beach = () => {
  const r = seeded(21), gold = '#ffd9a0';
  let b = `<defs>${fade('b-sky', [0, '#0a0d28'], [0.26, '#221f50'], [0.52, '#5b3766'], [0.76, '#b9565c'], [0.92, '#f09a5c'], [1, '#ffc67c'])}${fade('b-sea', [0, '#ffbf7c'], [0.07, '#c97666'], [0.3, '#5b4470'], [0.7, '#262a55'], [1, '#1b2148'])}`
    + `${fade('b-sand', [0, '#d8995f'], [0.16, '#a86c48'], [0.5, '#5d3c37'], [0.85, '#1c1424'], [1, DARK])}${fade('b-hull', [0, '#a5653c'], [0.45, '#6d3d24'], [1, '#26120f'])}${fade('b-in', [0, '#2a1518'], [1, '#0e0810'])}${glow('b-sun', '#ffd08a', 0.95)}${glow('b-lamp', '#ffc873')}`
    + `${fade('b-sail', [0, '#f3dfba'], [1, '#a9785c'])}<clipPath id="b-up"><path d="M0 0H1600V480H0Z"/></clipPath></defs>`;
  b += `<path d="M0 0H1600V482H0Z" fill="url(#b-sky)"/>${stars(70, 0, 0, 1600, 300, 8)}`;
  // the day, half out of the water
  b += `<g clip-path="url(#b-up)"><circle cx="704" cy="452" r="430" fill="url(#b-sun)" opacity=".8"/><circle cx="704" cy="446" r="118" fill="#fff0cb"/><circle cx="704" cy="446" r="118" fill="url(#b-sun)" opacity=".35"/></g>`;
  // cloud, lit from underneath
  const bank = (x, y, w, h, c, e) => `<path d="M${x} ${y}Q${x + w * 0.2} ${y - h} ${x + w * 0.42} ${y - h * 0.7}Q${x + w * 0.6} ${y - h * 1.5} ${x + w * 0.78} ${y - h * 0.6}Q${x + w * 0.94} ${y - h * 0.5} ${x + w} ${y}Q${x + w / 2} ${y + h * 0.5} ${x} ${y}Z" fill="${c}"/><path d="M${x} ${y}Q${x + w / 2} ${y + h * 0.5} ${x + w} ${y}Q${x + w / 2} ${y + h * 0.16} ${x} ${y}Z" fill="${e}"/>`;
  b += `<g>${bank(120, 236, 520, 22, '#3c2c5c', '#8a4a6a')}${bank(930, 172, 640, 26, '#2f2856', '#744268')}</g><g>${bank(420, 338, 460, 18, '#8a4766', '#f3a06c')}${bank(1020, 318, 380, 15, '#7a4267', '#e08a68')}${bank(-60, 372, 360, 14, '#94496a', '#f0a070')}</g>`;
  // the island goes on round the bay
  b += ridge(1180, 1700, 482, 74, 90, '#8a4a62', 5, 484) + ridge(-60, 470, 482, 92, 96, '#7a4163', 9, 484) + crowns([[-20, 402], [120, 410], [240, 440], [350, 482]], 26, '#4a2c58', 3, 484);
  // the sea, and the road the light makes on it
  b += `<path d="M0 480H1600V700H0Z" fill="url(#b-sea)"/>`;
  b += some(3, (k) => `<path d="${some(34, () => { const v = r(), y = 484 + v * v * 160, w = (16 + r() * 62) * (0.4 + v), s = 40 + v * 210; return `M${n1(704 + (r() - 0.5) * 2 * s - w / 2)} ${n1(y)}h${n1(w)}`; })}" stroke="${['#fff0cb', gold, '#ff9f6a'][k]}" stroke-width="${[2.2, 3.2, 4.2][k]}" stroke-linecap="round" opacity="${[0.95, 0.75, 0.5][k]}" fill="none"/>`);
  b += `<path d="${some(46, () => { const v = r(), w = 30 + r() * 90; return `M${n1(r() * 1600)} ${n1(500 + v * 130)}q${n1(w / 2)} -4 ${n1(w)} 0`; })}" stroke="#8a78a8" stroke-width="2" opacity=".32" fill="none" stroke-linecap="round"/>`;
  // where she tore herself open: the reef, and white water on it
  b += face([[214, 566], [232, 536], [262, 524], [286, 542], [318, 536], [342, 560], [352, 574]], '#2a1b36') + inkline('M232 536L262 524L286 542M286 542L318 536', '#c96f66', 3) + face([[372, 584], [386, 566], [410, 564], [424, 584]], '#2a1b36') + inkline('M386 566L410 564', '#e08a68', 3);
  b += `<g id="art-sail"><path d="M334 562L452 402L494 560Q420 588 334 562Z" fill="url(#b-sail)"/><path d="M452 402L494 560L478 566L446 410Z" fill="#fff0cb"/><path d="M362 560Q420 498 448 424M398 570Q440 510 456 440" fill="none" stroke="#8d5a4c" stroke-width="2.4" opacity=".55"/><path d="M404 486l22 20l-28 8z" fill="#5b3766" opacity=".55"/><path d="M322 566L460 384" stroke="#24110d" stroke-width="7" stroke-linecap="round"/><path d="M326 560L462 382" stroke="${OAK.lit}" stroke-width="2"/></g>`;
  // the beach
  const edge = 'M0 640Q150 610 330 622T700 646T1040 640T1330 648T1600 632';
  b += `<path d="${edge}V900H0Z" fill="url(#b-sand)"/><path d="${edge}V664Q1330 676 1040 668T700 676T330 652T0 672Z" fill="#7c5068" opacity=".55"/><path d="${edge}" fill="none" stroke="#ffe9cf" stroke-width="5" opacity=".85" stroke-linecap="round"/><path d="M0 654Q150 626 330 638T700 662T1040 656T1330 662T1600 648" fill="none" stroke="#ffd9b8" stroke-width="2.4" opacity=".5"/>`;
  b += `<path d="${some(30, (i) => { const y = 690 + r() * 170, w = 60 + r() * 150; return `M${n1(r() * 1600 - 40)} ${n1(y)}q${n1(w / 2)} ${n1(-7 - r() * 8)} ${n1(w)} 0`; })}" stroke="#2a1822" stroke-width="2.4" opacity=".3" fill="none" stroke-linecap="round"/><path d="${some(24, () => { const w = 40 + r() * 110; return `M${n1(r() * 1600 - 40)} ${n1(684 + r() * 90)}q${n1(w / 2)} ${n1(-6 - r() * 6)} ${n1(w)} 0`; })}" stroke="#f0b27c" stroke-width="2" opacity=".32" fill="none" stroke-linecap="round"/>`;
  // something was pulled, or walked, from the water to the trees
  b += `<g id="art-dragmarks">${some(9, (i) => { const x = 640 - i * 56, y = 728 - i * 6 + Math.sin(i * 1.3) * 8, w = 15 - i * 0.6; return `<ellipse cx="${n1(x)}" cy="${n1(y + (i % 2 ? 13 : 0))}" rx="${n1(w)}" ry="4.6" fill="#2a1622" opacity=".62" transform="rotate(-7 ${n1(x)} ${n1(y)})"/><path d="M${n1(x - w)} ${n1(y + (i % 2 ? 13 : 0) + 3)}q${n1(w)} 6 ${n1(w * 2)} 0" stroke="#f0b27c" stroke-width="1.8" fill="none" opacity=".5"/>`; })}</g>`;
  // the wreck: her ribs first, then what is left of her side
  const rib = (x, top, lean, w) => { const f = bend([x + 34, 700], [x - 30 + lean, 600], [x + lean, top], 9), k = bend([x + 34 + w * 1.5, 700], [x - 30 + lean + w * 1.3, 600], [x + lean + w * 0.7, top + 3], 9).reverse(); return side([...f, ...k], -7, -2, OAK.lit) + face([...f, ...k], '#4a281c'); };
  b += `<ellipse cx="1230" cy="704" rx="330" ry="20" fill="#1c0f1c" opacity=".6"/>`;
  b += face([[1006, 516], [1300, 470], [1300, 700], [1006, 700]], 'url(#b-in)') + rib(912, 566, -8, 13) + rib(958, 520, -6, 14) + rib(1006, 490, -4, 15);
  const sheer = bend([1046, 512], [1290, 496], [1532, 372], 14), bow = bend([1532, 372], [1548, 560], [1450, 704], 8), keel = bend([1450, 704], [1240, 716], [1018, 700], 8), torn = [[1018, 700], [1040, 668], [1022, 640], [1052, 612], [1034, 584], [1058, 552]], hull = [...sheer, ...bow, ...keel, ...torn];
  b += side(hull, -13, -9, OAK.lit) + face(hull, 'url(#b-hull)') + `<clipPath id="b-hc">${face(hull, '#000')}</clipPath><g clip-path="url(#b-hc)">`;
  b += some(9, (i) => { const t = (i + 1) / 10; return inkline(line(bend([1010, 512 + t * 190], [1290, 496 + t * 214], [1545 - t * 60, 372 + t * 330], 10)), OAK.seam, 2.6, 'opacity=".85"'); });
  b += `<path d="${some(30, (i) => { const x = 1060 + r() * 440, t = (i % 10) / 10, u = (x - 1010) / 535, y0 = (1 - u) * (1 - u) * (512 + t * 190) + 2 * u * (1 - u) * (496 + t * 214) + u * u * (372 + t * 330); return `M${n1(x)} ${n1(y0)}v${n1(20 - u * 4)}`; })}" stroke="${OAK.seam}" stroke-width="2.2" opacity=".75"/>`;
  b += `<path d="M1000 640Q1260 676 1540 596V720H1000Z" fill="#0e0810" opacity=".5"/>${dots(Array.from({ length: 34 }, () => [1050 + r() * 430, 662 + r() * 38]), 3, '#d9b48c', 'opacity=".6"')}${dots(Array.from({ length: 22 }, () => [1050 + r() * 430, 656 + r() * 40]), 1.8, '#fff0cb', 'opacity=".5"')}</g>`;
  // her rail, and a port she still shows a light at
  b += face([...bend([1036, 504], [1290, 488], [1540, 360], 12), ...bend([1540, 374], [1290, 502], [1036, 518], 12)], '#5a2f20') + inkline(line(bend([1036, 503], [1290, 487], [1540, 359], 12)), '#ffd9a0', 3.4);
  b += `<g transform="translate(1420 520) rotate(-9)">${lit('b-lamp', 0, 0, 78)}<circle r="21" fill="#2a140f"/><circle r="15" fill="#ffd98f"/><path d="M-15 0H15M0 -15V15" stroke="#5a2f20" stroke-width="3.4"/><path d="M-19 -9A21 21 0 0 1 8 -19" fill="none" stroke="${OAK.lit}" stroke-width="3.4"/></g>`;
  b += inkline('M1540 366L1600 318', OAK.seam, 15) + inkline('M1538 358L1600 309', OAK.lit, 3) + inkline('M1210 172L1560 350M1210 172L1050 504', '#24110d', 2.2, 'opacity=".8"');
  // what else came ashore: an anchor, a cask, a spar
  b += `<g transform="translate(1012 742) rotate(-24)"><g fill="none" stroke="#17121f" stroke-width="13" stroke-linecap="round"><path d="M0 -62V34M-20 -42H20M-38 10Q0 60 38 10"/><circle cy="-74" r="11" stroke-width="7"/></g><path d="M-5 -58V28M-20 -47H18M-40 6Q-22 34 -4 36" fill="none" stroke="#a08ab0" stroke-width="2.6" stroke-linecap="round"/></g><path d="M954 776Q1010 756 1076 778L1070 792H960Z" fill="#6b4638"/>`;
  b += `<path d="M1392 842L1580 796L1584 808L1400 858Z" fill="#3a2016"/><path d="M1392 842L1580 796" stroke="${OAK.lit}" stroke-width="3"/>`;
  // the trees, and how the light stops at the edge of them
  b += crowns([[-20, 250], [70, 236], [150, 300], [196, 392], [226, 486], [240, 600]], 44, '#1f1636', 7, 660) + crowns([[-20, 360], [60, 372], [120, 452], [156, 560], [176, 640]], 36, '#130d26', 12, 700);
  b += `<g class="lurk" data-at="0">${tall(214, 650, 178)}</g><g class="lurk" data-at="1">${tall(300, 628, 150)}</g><g class="lurk" data-at="2">${tall(446, 640, 196)}</g><g class="lurk" data-at="3">${tall(1420, 440, 118)}</g>`;
  b += palm(58, 712, 500, 78, 1.75, '#150c1c', '#c96f66') + palm(-6, 690, 330, 128, 1.35, '#110a1a', '#b9565c');
  b += `<path d="M0 640Q70 622 130 640T250 666Q180 700 0 716Z" fill="#150d22"/>${fronds(26, 706, 9, 120, -165, -15, '#0f0a1c', 4)}${fronds(150, 684, 7, 74, -160, -20, '#0f0a1c', 6)}`;
  const front = `<path d="M0 900V806Q90 778 180 812T330 900Z" fill="${DARK}"/>${fronds(70, 842, 11, 190, -172, -8, DARK, 14)}${fronds(1560, 900, 9, 150, -170, -30, DARK, 18)}<path d="M1380 900Q1480 852 1600 862V900Z" fill="${DARK}"/>`;
  const air = `<circle id="rl-beach" cx="1420" cy="520" r="52" fill="url(#b-lamp2)" opacity=".2"/><defs>${glow('b-lamp2', '#ffc873')}</defs>${surge('beach', 760, 430, 260, 120, '#ffb45e')}`
    + `<g fill="none" stroke="#fff0cb" stroke-linecap="round"><g class="tw" stroke-width="2.6"><path d="M640 512h44M722 536h62M664 566h36"/></g><g class="tw" style="animation-delay:-1.4s" stroke-width="3"><path d="M700 498h30M618 544h50M748 580h58"/></g><g class="tw" style="animation-delay:-2.7s" stroke-width="2.4"><path d="M676 528h40M596 590h52M776 604h40"/></g></g>`
    + `<clipPath id="b-w"><path d="M262 570H900V680H262Z"/></clipPath><g clip-path="url(#b-w)" fill="none" stroke-linecap="round"><path class="wave w1" d="M100 612Q260 600 420 614T720 630T1060 622" stroke="#ffe9cf" stroke-width="3" opacity=".5"/><path class="wave w3" d="M100 594Q300 584 460 596T760 608T1060 600" stroke="#e8b8b0" stroke-width="2.4" opacity=".4"/></g>`
    + `<g fill="none" stroke="#1a1230" stroke-width="4" stroke-linecap="round"><path class="gullfly" d="M0 0q11 -12 22 0q11 -12 22 0"/><path class="gullfly" style="animation-delay:-9s" d="M300 60q8 -9 16 0q8 -9 16 0"/><path class="gullfly" style="animation-delay:-19s" d="M120 -60q7 -8 14 0q7 -8 14 0"/></g>`
    + `<g class="finflick" style="animation-delay:5s"><path d="M560 520l15 -20l7 21z" fill="#1a1230"/></g>`
    + `<g class="crabby"><g transform="translate(860 862)"><ellipse rx="15" ry="9" fill="#a3402e"/><path d="M-12 -3Q0 -12 12 -3" fill="none" stroke="#ffb07a" stroke-width="2.4"/>${[-1, 1].map((s) => `<path d="M${s * 10} -4q${s * 10} -8 ${s * 14} -2M${s * 13} 2q${s * 9} 2 ${s * 12} 8M${s * 8} 6q${s * 8} 6 ${s * 9} 12" stroke="#7a2c22" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="${s * 4}" cy="-9" r="2" fill="#150c1c"/>`).join('')}</g></g>`;
  return { back: b, front, air };
};

SCENES.radio = () => {
  const r = seeded(7), H = hall(76, 38, 1524, 620), WALL = '#0c1822';
  let b = `<defs>${fade('r-w', [0, '#1b2f3a'], [0.4, '#35564f'], [1, '#1c2c38'])}${fade('r-f', [0, '#5a3b38'], [0.35, '#35232f'], [1, DARK])}${glow('r-l', '#ffd08a', 0.8)}${glow('r-p', '#ffd08a', 0.42)}${fade('r-o', [0, '#a5653c'], [0.5, '#6d3d24'], [1, '#341a16'])}${fade('r-t', [0, '#e8b27c'], [1, '#b5734a'])}`
    + `${fade('r-sky', [0, '#2b2756'], [0.42, '#8a4766'], [0.75, '#e8805c'], [1, '#ffc67c'])}${across('r-s1', [0, DARK, 0.75], [1, DARK, 0])}${across('r-s2', [0, DARK, 0], [1, DARK, 0.75])}${fade('r-tin', [0, '#0f1726'], [1, '#26384a'])}<clipPath id="r-win"><path d="M120 186H388V394H120Z"/></clipPath><clipPath id="r-gap"><path d="M1402 306H1440V618H1402Z"/></clipPath></defs>`;
  b += face(H.back, 'url(#r-w)') + planks(76, 38, 1448, 582, { n: 9, lie: true, seam: WALL, joints: 22, seed: 5, sw: 3, nail: 2.4, a: 0.7 });
  b += some(7, () => `<path d="M${n1(90 + r() * 1300)} ${n1(40 + Math.floor(r() * 9) * 64.7)}h${n1(70 + r() * 120)}v64h-${n1(60 + r() * 90)}z" fill="${r() > 0.5 ? '#6f9a88' : WALL}" opacity=".1"/>`);
  // the lamp's light on the wall
  b += `<circle class="warm" cx="800" cy="190" r="560" fill="url(#r-l)" opacity=".5"/>`;
  // the roof, and what holds it up
  b += face(H.ceiling, 'url(#r-tin)') + inkline(some(27, (i) => { const x = 76 + i * 55.7; return `M${n1(x)} 38L${n1(800 + (x - 800) * 1.12)} 0`; }), '#0a1220', 3) + inkline(some(27, (i) => { const x = 82 + i * 55.7; return `M${n1(x)} 38L${n1(800 + (x - 800) * 1.12)} 0`; }), '#4d6a7a', 1.6, 'opacity=".5"');
  b += face(H.left, '#14202c') + face(H.right, '#14202c') + slab(rect(60, 28, 1480, 26), 0, -7, '#7fa08c', '#22343a') + inkline('M60 54H1540', '#0a1220', 4, 'opacity=".6"') + [330, 1262].map((x) => slab([[x, 54], [x + 26, 54], [x + 26, 64], [x + 4, 64]], 0, 0, '#22343a', '#1a2a30')).join('');
  // the floor, and the light lying on it
  b += face(H.floor, 'url(#r-f)') + `<ellipse cx="800" cy="716" rx="620" ry="150" fill="url(#r-p)"/>` + `<path d="M150 660L420 640L640 900H70Z" fill="#ff9f6a" opacity=".1"/><path d="M1402 622H1436L1500 900H1330Z" fill="#ffc67c" opacity=".2"/>` + boards(620, 900, { n: 17, wide: 1560, seam: '#120a14', joints: 26, seed: 9 }) + inkline('M76 620H1524', '#0a0a16', 7) + inkline('M76 614H1524', '#7fa08c', 2.4, 'opacity=".45"');
  // the window: the same morning, through the trees, and somebody in them
  b += `<g id="art-window">${slab(rect(104, 170, 300, 240), 9, -7, OAK.lit, '#5a2f20')}<g clip-path="url(#r-win)"><path d="M120 186H388V394H120Z" fill="url(#r-sky)"/><circle cx="296" cy="356" r="36" fill="#fff0cb"/>${crowns([[100, 330], [170, 318], [230, 352], [300, 344], [400, 312]], 20, '#5b3766', 4, 400)}${palm(196, 420, 150, 26, 0.62, '#1f1230')}${palm(360, 420, 176, -28, 0.7, '#1a0f28')}`
    + `${crowns([[100, 372], [150, 366], [220, 384], [330, 384], [400, 356]], 16, '#120a1c', 8, 400)}<g class="lurk" data-at="0">${tall(306, 398, 84, '#120a1c')}</g><g class="lurk" data-at="1">${tall(246, 640, 420, '#0b0714')}</g></g>`
    + slab(rect(120, 286, 268, 9), 0, -3, OAK.lit, '#5a2f20') + slab(rect(250, 186, 9, 208), 3, 0, OAK.lit, '#5a2f20') + `<path d="M132 268L196 192M146 272L176 236" stroke="#fff0cb" stroke-width="3" opacity=".22"/>` + slab(rect(92, 406, 326, 14), 7, -7, OAK.lit, '#6d3d24') + `</g>`;
  // a shelf of spare valves over it, two of them still warm
  b += slab(rect(118, 142, 262, 10), 6, -5, OAK.lit, '#5a2f20') + [[146, 1], [182, 0], [218, 1], [254, 0]].map(([x, on]) => (on ? lit('r-l', x, 118, 34, 'opacity=".9"') : '') + `<path d="M${x - 11} 137V112Q${x - 11} 96 ${x} 96T${x + 11} 112V137Z" fill="${on ? '#ffcf8a' : '#5b7a86'}" opacity="${on ? 0.95 : 0.8}"/><path d="M${x - 4} 130V112h8v18" fill="none" stroke="${on ? '#b5502f' : '#22343a'}" stroke-width="2.600"/><path d="M${x - 12} 137h24v-7h-24z" fill="#1b1420"/><path d="M${x + 6} 104q3 4 3 10" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`).join('') + slab(rect(292, 104, 30, 33), 4, -4, '#e8956c', '#8a3a2c') + slab(rect(330, 112, 38, 25), 4, -4, '#b8c8b0', '#4d6a5c');
  // what runs along the wall
  const pipe = (d) => inkline(d, '#0c1420', 11, 'stroke-linejoin="round"') + inkline(d, '#5f7a84', 6.5, 'stroke-linejoin="round"') + inkline(d, '#a8c8c4', 1.8, 'stroke-linejoin="round" transform="translate(0 -1.600)"');
  b += pipe('M756 186H890') + pipe('M756 262H890') + pipe('M1046 166H1150V126H1490V192') + pipe('M968 318V368');
  // the desk he worked at
  b += `<ellipse cx="850" cy="748" rx="470" ry="22" fill="#0b0610" opacity=".6"/>` + face(rect(640, 580, 420, 150), '#140c16') + slab(rect(470, 676, 172, 66), 9, 0, OAK.lit, '#4a281c') + slab(rect(1056, 572, 236, 168), -9, 0, OAK.lit, 'url(#r-o)') + planks(1056, 572, 236, 168, { n: 4, seam: OAK.seam, seed: 3, joints: 2 }) + face(rect(1066, 692, 216, 40), '#2a1517') + inkline('M1160 712h28', I.brass, 5, 'stroke-linecap="round"');
  b += face([[416, 540], [1284, 540], [1312, 568], [388, 568]], 'url(#r-t)') + inkline('M470 552H1220M640 560H1290', '#8a5532', 2, 'opacity=".5"') + face(rect(388, 568, 924, 15), '#7a4529') + inkline('M388 569H1312', '#ffe2b0', 3);
  b += slab([[446, 556], [650, 556], [668, 668], [430, 668]], 7, 0, OAK.lit, '#7a4529') + face(rect(426, 666, 246, 13), '#5a2f20') + inkline('M426 667H672', '#ffe2b0', 3);
  // a mug, his key, and the headphones where he put them down
  b += slab(rect(1100, 508, 30, 32), -5, -4, '#ffd9b8', '#a3402e') + `<path d="M1130 515q15 2 15 10t-15 9" fill="none" stroke="#a3402e" stroke-width="5"/>` + slab(rect(1172, 530, 84, 10), -3, -4, OAK.lit, '#3a1d18') + inkline('M1186 526L1240 518', I.brass, 5, 'stroke-linecap="round"') + `<circle cx="1186" cy="521" r="8" fill="#1b1420"/><path d="M1184 514a8 8 0 0 1 9 6" fill="none" stroke="#c9b48c" stroke-width="2.400"/>`;
  b += `<path d="M560 538q-4 -40 26 -40t26 40" fill="none" stroke="#1b1420" stroke-width="7"/><path d="M563 520q4 -18 22 -19" fill="none" stroke="#c9b48c" stroke-width="2"/><ellipse cx="560" cy="532" rx="10" ry="13" fill="#2a1f30"/><ellipse cx="612" cy="532" rx="10" ry="13" fill="#2a1f30"/><path d="M620 536q28 8 44 -2" fill="none" stroke="#1b1420" stroke-width="4"/>`;
  // the chair, turned to the window
  b += `<ellipse cx="322" cy="742" rx="92" ry="12" fill="#0b0610" opacity=".55"/>` + [[272, 600, 262, 742], [366, 600, 380, 742]].map(([x, y, X, Y]) => slab([[x, y], [x + 13, y], [X + 11, Y], [X, Y]], 4, 0, OAK.lit, '#3a1d18')).join('') + slab([[262, 588], [378, 588], [392, 612], [252, 612]], 5, -4, OAK.lit, '#5a2f20') + slab(rect(268, 446, 12, 146), 4, 0, OAK.lit, '#4a281c') + slab(rect(360, 446, 12, 146), 4, 0, OAK.lit, '#4a281c') + slab(rect(264, 456, 112, 26), 4, -4, OAK.lit, '#5a2f20') + slab(rect(280, 506, 80, 14), 0, -3, OAK.lit, '#4a281c');
  // the way out the back, not quite shut
  b += slab(rect(1388, 290, 138, 332), -8, -6, OAK.lit, '#5a2f20') + face(rect(1402, 304, 112, 316), 'url(#r-sky)') + `<g clip-path="url(#r-gap)">${crowns([[1390, 470], [1420, 450], [1450, 480]], 14, '#3a2250', 5, 620)}<g class="lurk" data-at="3">${tall(1424, 632, 262, '#0b0714')}</g></g>`;
  b += side([[1438, 310], [1514, 304], [1514, 620], [1438, 610]], -6, 0, OAK.lit) + face([[1438, 310], [1514, 304], [1514, 620], [1438, 610]], 'url(#r-o)') + inkline('M1463 308V613M1488 306V617', OAK.seam, 2.4) + face([[1438, 344], [1514, 340], [1514, 360], [1438, 363]], '#4a281c') + face([[1438, 556], [1514, 562], [1514, 582], [1438, 575]], '#4a281c') + inkline('M1438 345L1514 341M1438 557L1514 563M1442 556L1510 362', OAK.lit, 2.4, 'opacity=".8"') + `<circle cx="1450" cy="462" r="6" fill="${I.brass}"/>`;
  b += `<g transform="rotate(-2 1488 212)">${slab(rect(1398, 190, 180, 42), -5, -4, '#fff6dc', '#d9cba6')}${dots([[1406, 198], [1570, 198], [1406, 224], [1570, 224]], 2.2, '#6b4a2c')}${W(1466, 219, 'ANTENNA', { size: 20, fill: '#3a2c1c', spacing: 1 })}<path d="M1534 212h24m-8 -8l8 8l-8 8" fill="none" stroke="#3a2c1c" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  // the rug, thrown back off what was under it
  b += `<g id="art-rug"><ellipse cx="548" cy="812" rx="168" ry="46" fill="#7a2c2c"/><ellipse cx="548" cy="812" rx="168" ry="46" fill="none" stroke="#e8956c" stroke-width="3" stroke-dasharray="7 6" opacity=".7"/><ellipse cx="548" cy="812" rx="126" ry="33" fill="none" stroke="#d9a05c" stroke-width="7"/><ellipse cx="548" cy="812" rx="84" ry="21" fill="#4a1c2a"/><ellipse cx="548" cy="812" rx="50" ry="12" fill="none" stroke="#d9a05c" stroke-width="4"/><path d="M640 772Q716 788 706 822Q690 848 640 851Q664 812 640 772Z" fill="#c98a6a"/><path d="M640 772Q716 788 706 822" fill="none" stroke="#ffd9b8" stroke-width="3"/></g>`;
  // the damp, the dark, and what has started growing in
  b += `<path d="M76 38H420V620H76Z" fill="url(#r-s1)"/><path d="M1180 38H1524V620H1180Z" fill="url(#r-s2)" opacity=".8"/>`;
  b += [[96, 44, 120], [128, 50, 70], [60, 40, 210], [1584, 46, 190], [1530, 48, 62], [1562, 40, 110]].map(([x, y, l], i) => `<path d="M${x} ${y}q${i % 2 ? 12 : -10} ${l / 2} ${i % 2 ? -4 : 6} ${l}" fill="none" stroke="#0f1a1c" stroke-width="4"/>` + some(Math.round(l / 22), (j) => `<path d="M${x + (j % 2 ? 2 : -2)} ${y + 14 + j * 21}q${j % 2 ? 18 : -18} 0 ${j % 2 ? 22 : -22} 15q${j % 2 ? -18 : 18} 2 ${j % 2 ? -22 : 22} -15z" fill="${j % 3 ? '#14251f' : '#26443a'}"/>`)).join('');
  const front = `<path d="M0 900V820Q60 800 130 836T250 900Z" fill="${DARK}"/>${fronds(24, 858, 10, 190, -150, -6, DARK, 14)}${fronds(1590, 880, 9, 150, -178, -40, DARK, 18)}<path d="M1420 900Q1500 862 1600 868V900Z" fill="${DARK}"/>`;
  // the lamp hangs in front of everything on that wall, and so does its light
  const air = `<defs>${glow('r-a', '#ffd08a', 0.55)}${glow('r-red', '#ff5a44', 0.9)}</defs><g class="lampswing" style="transform-box:view-box;transform-origin:800px 0"><path d="M800 0V96" stroke="#0a0a16" stroke-width="5"/><path d="M790 92H810L814 104H786Z" fill="#0a0a16"/><circle cx="800" cy="146" r="150" fill="url(#r-a)"/><path d="M786 102Q752 112 746 140H854Q848 112 814 102Z" fill="#2f5a50"/><path d="M786 102Q752 112 746 140" fill="none" stroke="#9fd0b0" stroke-width="3"/><path d="M746 140H854L846 146H754Z" fill="#fff0cb"/><circle class="flick" cx="800" cy="151" r="13" fill="#fff6dc"/></g>`
    + `<circle class="blink" cx="1176" cy="126" r="20" fill="url(#r-red)" opacity=".6"/><circle id="rl-radio" cx="1176" cy="126" r="6" fill="#ff8b74" opacity=".4"/>${surge('radio', 844, 450, 240, 110, '#8fe0a0')}`
    + `<path d="M150 660L420 640L300 420L120 400Z" fill="#ff9f6a" opacity=".05"/>${some(9, (i) => `<circle class="sparkle" cx="${660 + ((i * 53) % 300)}" cy="${190 + ((i * 71) % 260)}" r="${1.6 + (i % 3) * 0.5}" fill="#ffe9c0" style="animation-delay:${-i * 0.7}s"/>`)}`
    + `<g class="bob"><path d="M848 118q8 -9 13 -1q6 -7 11 2q-9 7 -24 -1z" fill="#d9c8a0"/></g><g class="bob" style="animation-delay:-2.200s;animation-duration:3.100s"><path d="M742 176q6 -7 10 -1q5 -5 9 2q-8 5 -19 -1z" fill="#c9b48c"/></g>`;
  return { back: b, front, air };
};

SCENES.jungle = () => {
  const r = seeded(13), NEAR = '#07121b', EARTH = '#2a1f2c';
  let b = `<defs>${fade('j-sky', [0, '#0d2c38'], [0.2, '#1f5a5c'], [0.42, '#6aa888'], [0.6, '#dbe6a8'])}${glow('j-m', '#f4f3c4', 0.85)}${fade('j-t', [0, '#1c3a3f'], [0.55, '#12262f'], [1, '#0a141f'])}${across('j-tr', [0, '#1a1420'], [0.55, '#3b2730'], [0.86, '#5d3f3c'], [1, '#7a5a48'])}${fade('j-p', [0, '#c9a878'], [0.3, '#8a6450'], [0.75, '#3a2836'], [1, DARK])}`
    + `${fade('j-r', [0, '#6fb0a4'], [0.25, '#2f6f78'], [0.7, '#173a50'], [1, '#102038'])}${fade('j-b', [0, '#4d6a58'], [0.12, '#2a4244'], [0.5, '#16232e'], [1, DARK])}${fade('j-w', [0, '#7a5240'], [1, '#2a1a22'])}${fade('j-ch', [0, '#9fd0b0', 0.7], [1, '#1b3d42', 0])}${glow('j-g', '#8ff0d0', 0.6)}</defs>`;
  b += `<path d="M0 0H1600V900H0Z" fill="url(#j-sky)"/><circle cx="816" cy="262" r="620" fill="url(#j-m)" opacity=".8"/><circle cx="816" cy="262" r="222" fill="#fbf6d3"/><g fill="#c9dca4" opacity=".55"><path d="M560 196Q700 184 820 194T1080 188Q960 206 820 204T560 196Z"/><path d="M540 322Q690 306 830 320T1100 312Q960 336 830 332T540 322Z"/><path d="M640 262Q760 254 860 262T1010 258Q930 272 860 270T640 262Z"/></g>`;
  // the far side of the gorge, and what falls into it
  b += ridge(-40, 1700, 420, 150, 118, '#7fb096', 41, 640) + crowns([[-40, 420], [130, 380], [300, 392], [470, 330], [600, 372], [700, 404]], 26, '#4d8478', 6, 640) + crowns([[930, 404], [1040, 352], [1180, 322], [1340, 372], [1480, 400], [1640, 380]], 26, '#4d8478', 9, 640);
  b += `<path d="M1086 372Q1080 450 1088 560H1120Q1112 450 1112 366Z" fill="#dff2e0" opacity=".85"/><path d="M1096 380V552M1106 376V548" stroke="#8fbfae" stroke-width="2.400" opacity=".8"/><ellipse cx="1104" cy="556" rx="52" ry="15" fill="#dff2e0" opacity=".45"/>`;
  b += face([[560, 402], [700, 388], [722, 440], [700, 500], [726, 640], [520, 640]], '#2f5f60') + face([[1080, 420], [930, 392], [908, 440], [930, 500], [904, 640], [1100, 640]], '#2f5f60') + inkline('M700 388L722 440L700 500L726 640M930 392L908 440L930 500L904 640', '#a8d8b8', 3, 'opacity=".6"') + `<path d="M690 470H940V640H690Z" fill="#1b3d42"/><path d="M690 420H940V560H690Z" fill="url(#j-ch)"/>`;
  // the bridge, and the gate at this end of it
  const deck = [[748, 416], [884, 416], [836, 330], [796, 330]], plank = some(9, (i) => { const t = i / 9, y = 416 - 86 * t; return `M${n1(748 + 48 * t)} ${n1(y)}H${n1(884 - 48 * t)}`; });
  b += `<g class="lurk" data-at="2">${tall(816, 334, 58, '#0c1a26')}</g>` + face(deck, '#3a2a30') + inkline(plank, '#0c1a26', 4) + inkline('M724 344Q764 336 794 296M908 344Q868 336 838 296M724 344V400M744 341V408M766 330V384M782 314V356M908 344V400M888 341V408M866 330V384M850 314V356', '#1a1a28', 3.400) + inkline('M790 330V288M842 330V288', '#1a1a28', 6);
  const post = (x, dx) => slab([[x, 112], [x + 28, 112], [x + 30, 452], [x - 2, 452]], dx, -3, '#d9b487', 'url(#j-w)') + inkline(`M${x + 9} 124V260M${x + 19} 180V430M${x + 8} 300V440`, '#1a0f16', 2.200, 'opacity=".7"');
  b += face([[628, 446], [1004, 446], [1036, 486], [596, 486]], '#6d4d42') + inkline('M628 446H1004', '#f0d0a0', 3.400) + face([[596, 486], [1036, 486], [1036, 500], [596, 500]], '#2a1a22') + inkline(some(11, (i) => `M${640 + i * 36} 446L${612 + i * 41.500} 486`), '#1a0f16', 2.600, 'opacity=".7"') + inkline('M612 500V612M1020 500V612M760 500V560M872 500V560', '#1a0f16', 13);
  b += post(668, 7) + post(934, -7) + slab([[626, 112], [1006, 112], [1006, 90], [626, 90]], 0, -6, '#d9b487', '#4a2f2c') + inkline('M648 101H980', '#1a0f16', 2, 'opacity=".6"') + inkline('M698 128L740 112M934 128L892 112', '#4a2f2c', 9);
  b += `<g id="art-beam">${slab([[652, 366], [980, 352], [981, 376], [653, 390]], 0, -5, '#f0d0a0', '#6d4336')}${dots([[682, 376], [950, 365]], 4, '#1a0f16')}</g>` + inkline('M728 208L704 368M904 208L928 356', '#1a1a28', 3) + `<path d="M918 92V116M1000 100V128" stroke="#1a1a28" stroke-width="3"/><path d="M990 128h20l5 30h-30z" fill="#ffd98f"/><path d="M986 126h28M984 160h32" stroke="#120c14" stroke-width="5"/>`;
  // trees, and somebody among them
  const trunk = (x, y, w, dx, c, l) => { const p = [...bend([x, -10], [x + w * 0.1, y * 0.6], [x - w * 0.5, y], 7), ...bend([x + w * 1.5, y], [x + w * 0.9, y * 0.6], [x + w, -10], 7)]; return side(p, dx, 0, l) + face(p, c); };
  b += trunk(470, 600, 40, 6, '#1f4148', '#6fa494') + trunk(1190, 600, 46, -6, '#1f4148', '#6fa494') + trunk(1330, 610, 34, -5, '#1a363e', '#5a8c80') + trunk(196, 600, 44, 6, '#1a363e', '#5a8c80');
  b += crowns([[-40, 150], [120, 190], [260, 120], [400, 176], [520, 96], [610, 30], [640, -40]].map(([x, y]) => [x, y]), 40, '#12303a', 17, -60) + `<g transform="translate(1600 0) scale(-1 1)">${crowns([[-40, 170], [130, 200], [280, 126], [420, 170], [540, 90], [620, 24], [650, -40]], 40, '#12303a', 23, -60)}</g>`;
  b += `<g class="lurk" data-at="0">${tall(1268, 628, 214, '#0c1f2a')}</g>`;
  b += crowns([[-20, 560], [120, 540], [260, 566], [400, 552], [540, 600], [640, 622]], 24, '#1b3d42', 5, 660) + crowns([[980, 622], [1090, 600], [1230, 560], [1380, 572], [1620, 540]], 24, '#1b3d42', 8, 660);
  // the bank over there, and the trail going up from it to the gate
  b += `<path d="M0 622Q300 596 620 620T1080 622T1600 606V700H0Z" fill="#2f5350"/><path d="M0 622Q300 596 620 620T1080 622T1600 606" fill="none" stroke="#a8d8b8" stroke-width="3" opacity=".55"/><path d="M762 600H870L900 640H728Z" fill="#a8806a"/><path d="M762 600L728 640" stroke="#f0d0a0" stroke-width="2.600" opacity=".7"/>${some(6, (i) => slab([[774 - i * 2.500, 500 + i * 17], [858 + i * 2.500, 500 + i * 17], [860 + i * 2.500, 511 + i * 17], [772 - i * 2.500, 511 + i * 17]], 0, -5, '#f0d0a0', '#4a2f2c'))}${inkline('M770 498L752 602M862 498L880 602', '#1a0f16', 6)}`;
  b += `<g class="lurk" data-at="1">${tall(1002, 634, 196, '#08121c')}</g>${fronds(960, 630, 8, 46, -165, -15, '#1b3d42', 3)}${fronds(1040, 628, 8, 54, -165, -15, '#173238', 4)}${fronds(620, 628, 8, 50, -165, -15, '#173238', 9)}`;
  // black water, with the moon in it
  b += `<path d="M0 640H1600V800H0Z" fill="#102038"/><g id="art-river"><path d="M0 636Q400 610 800 640T1600 626V748Q1200 770 800 742T0 752Z" fill="url(#j-r)"/><path d="M0 636Q400 610 800 640T1600 626" fill="none" stroke="#dff2e0" stroke-width="2.600" opacity=".6"/>${some(2, (k) => `<path d="${some(26, () => { const v = r(), w = 16 + r() * 54; return `M${n1(816 + (r() - 0.5) * (160 + v * 330) - w / 2)} ${n1(646 + v * 88)}h${n1(w)}`; })}" stroke="${['#fbf6d3', '#9fd8c0'][k]}" stroke-width="${[2.2, 3][k]}" opacity="${[0.8, 0.45][k]}" stroke-linecap="round" fill="none"/>`)}<path d="${some(30, () => `M${n1(r() * 1560)} ${n1(650 + r() * 84)}q20 -5 ${n1(30 + r() * 40)} 0`)}" stroke="#5fa098" stroke-width="2" opacity=".5" fill="none" stroke-linecap="round"/></g>`;
  // this bank
  b += `<path d="M0 604Q90 586 176 622T300 716T520 756T800 748T1120 760T1360 734T1600 742V900H0Z" fill="url(#j-b)"/><path d="M0 604Q90 586 176 622T300 716T520 756T800 748T1120 760T1360 734T1600 742" fill="none" stroke="#a8d8b8" stroke-width="3.400" opacity=".7"/>`;
  b += `<path d="M738 750H898Q914 800 978 900H640Q716 812 738 750Z" fill="url(#j-p)"/><path d="M738 750Q716 812 640 900" fill="none" stroke="#f0d0a0" stroke-width="3" opacity=".6"/><path d="${some(12, () => { const v = r(); return `M${n1(816 + (r() - 0.5) * (120 + v * 190))} ${n1(764 + v * 120)}q12 -5 ${n1(20 + r() * 18)} 0`; })}" stroke="#2a1a22" stroke-width="2.600" opacity=".5" fill="none" stroke-linecap="round"/>`;
  // the cable, still leading the way
  const cable = 'M664 900Q720 850 744 806T764 752M744 636Q752 590 748 540T756 488';
  b += inkline(cable, '#120c14', 8, 'stroke-linecap="round"') + inkline(cable, '#e8956c', 2.200, 'stroke-linecap="round" stroke-dasharray="16 10" transform="translate(-1.500 -1.500)" opacity=".8"');
  // one of his boots, set down in the middle of it, pointing back
  b += `<g transform="translate(-28 -6)"><ellipse cx="850" cy="843" rx="36" ry="7" fill="#120c14" opacity=".6"/>${slab([[830, 790], [854, 790], [856, 820], [878, 830], [881, 842], [828, 842]], -4, -3, '#ffe2b0', '#6d4336')}<path d="M827 843H882" stroke="#120c14" stroke-width="6"/><path d="M835 802h15M835 811h16" stroke="#1a0f16" stroke-width="2.600"/></g>`;
  // the old tree
  const bark = [...bend([268, -10], [286, 380], [262, 640], 10), ...bend([256, 690], [230, 770], [150, 822], 6), [212, 812], [262, 800], [286, 838], [316, 806], [352, 842], [380, 800], [440, 822], ...bend([486, 826], [430, 760], [418, 660], 6), ...bend([412, 620], [388, 380], [418, -10], 10)];
  b += `<ellipse cx="330" cy="822" rx="200" ry="20" fill="${DARK}" opacity=".5"/><g id="art-tree">${side(bark, 8, 0, '#d9b487')}${face(bark, 'url(#j-tr)')}<clipPath id="j-bk">${face(bark, '#000')}</clipPath><g clip-path="url(#j-bk)">${inkline('M292 0Q306 300 288 700M322 0Q318 260 330 400M330 590Q320 700 300 830M352 0Q344 240 356 400M364 590Q368 700 372 820M386 0Q372 300 392 640Q400 740 440 830M270 300Q276 520 262 700', '#170d16', 4, 'opacity=".75"')}<path d="M300 236q20 -28 42 0q-20 34 -42 0z" fill="#0c0610"/><path d="M306 236q14 -18 30 -4" fill="none" stroke="#d9b487" stroke-width="2.400" opacity=".7"/><path d="M250 0H430V120Q340 170 250 96Z" fill="${NEAR}" opacity=".6"/></g></g>`;
  // what glows at the foot of it
  b += [[206, 806, 1], [232, 820, 0.7], [440, 812, 0.9], [462, 822, 0.6], [178, 822, 0.6]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cy="-14" r="56" fill="url(#j-g)"/><path d="M-4 0V-20H4V0Z" fill="#c9f0dc"/><path d="M-20 -17Q0 -46 20 -17Q0 -10 -20 -17Z" fill="#6fe0bc"/><path d="M-13 -25Q-4 -36 6 -34" fill="none" stroke="#e6fff4" stroke-width="3" stroke-linecap="round"/></g>`).join('');
  b += fronds(60, 652, 10, 110, -160, -20, '#12262f', 5) + fronds(130, 700, 9, 90, -160, -10, '#0c1a24', 6) + fronds(1240, 756, 9, 84, -165, -15, '#12262f', 7) + fronds(1420, 748, 11, 120, -165, -15, '#0c1a24', 8) + fronds(1010, 768, 7, 52, -160, -20, '#12262f', 11) + fronds(520, 768, 6, 46, -160, -20, '#12262f', 12);
  // the foot of the post his camera is on
  b += side(rect(175, 596, 17, 72), 5, 0, '#e8c08c') + face(rect(175, 596, 17, 72), '#5a3835') + `<path d="M160 672q22 -9 50 0" fill="none" stroke="${DARK}" stroke-width="7" stroke-linecap="round"/>`;
  // leaves this side of everything
  const leafy = (x, y, l, n, flip) => `<path d="M${x} ${y}q${flip ? -14 : 14} ${l / 2} 0 ${l}" fill="none" stroke="${NEAR}" stroke-width="6"/>` + some(n, (j) => { const s = j % 2 ? 1 : -1, yy = y + 16 + j * (l - 16) / n; return `<path d="M${x + (flip ? -5 : 5)} ${n1(yy)}q${s * 26} -8 ${s * 40} 16q${s * -26} 8 ${s * -40} -16z" fill="${NEAR}"/>`; });
  const front = `<path d="M0 0H560Q470 60 330 52T120 96Q50 110 0 190Z" fill="${NEAR}"/><path d="M1600 0H1060Q1150 70 1290 50T1490 104Q1560 120 1600 210Z" fill="${NEAR}"/>${leafy(452, 24, 176, 8)}${leafy(520, 10, 96, 5)}${leafy(1120, 14, 120, 6, 1)}${leafy(1196, 30, 210, 9, 1)}${leafy(40, 90, 220, 9)}${leafy(1556, 100, 260, 11, 1)}`
    + `<path d="M0 900V846Q70 824 150 852T300 900Z" fill="${DARK}"/>${fronds(40, 880, 12, 210, -170, -10, DARK, 14)}<path d="M1600 900V806Q1500 800 1430 842T1290 900Z" fill="${DARK}"/>${fronds(1540, 872, 13, 230, -176, -14, DARK, 18)}<g class="lurk" data-at="3">${tall(1470, 960, 560, DARK)}</g>`;
  const air = `<defs>${glow('j-a', '#ffd08a', 0.85)}</defs><circle id="gorge-lamp" class="flick" cx="1000" cy="144" r="64" fill="url(#j-a)"/><circle id="rl-jungle" cx="1000" cy="144" r="8" fill="#fff6dc" opacity=".5"/>${surge('jungle', 816, 300, 240, 130, '#f4f3c4')}`
    + `<g fill="#dff2e0"><ellipse class="fogdrift" cx="820" cy="470" rx="330" ry="16" opacity=".16"/><ellipse class="fogdrift" cx="1180" cy="606" rx="360" ry="17" opacity=".12" style="animation-delay:-9s"/><ellipse class="fogdrift" cx="560" cy="604" rx="300" ry="13" opacity=".1" style="animation-delay:-16s"/></g>`
    + `<g fill="none" stroke-linecap="round"><path class="rivershine" d="M440 664Q800 648 1200 668" stroke="#fbf6d3" stroke-width="3" stroke-dasharray="30 130" opacity=".5"/><path class="rivershine" d="M470 722Q820 706 1300 726" stroke="#9fd8c0" stroke-width="2.600" stroke-dasharray="22 138" opacity=".5"/></g>`
    + `<g class="eyes"><path d="M1372 520h9M1392 520h9" stroke="#f4f3c4" stroke-width="5" stroke-linecap="round"/></g>`
    + `<g fill="#5fa080"><path class="leaffall" d="M640 0q10 -8 22 0q-10 8 -22 0z"/><path class="leaffall l2" d="M1060 0q9 -7 19 0q-9 7 -19 0z"/><path class="leaffall" style="animation-delay:-8s" d="M420 0q8 -6 17 0q-8 6 -17 0z"/></g>`
    + `${some(8, (i) => `<circle class="sparkle" cx="${1140 + ((i * 67) % 380)}" cy="${430 + ((i * 53) % 180)}" r="2.600" fill="#e6ff9c" style="animation-delay:${-i * 0.6}s"/>`)}`;
  return { back: b, front, air };
};

SCENES.cove = () => {
  const r = seeded(77), FIRE = '#ffb876', CL = '#8fa9d0';
  let b = `<defs>${fade('c-sky', [0, '#060a1e'], [0.3, '#12234e'], [0.6, '#2c5080'], [0.8, '#6f97a2'], [0.92, '#e8ae88'], [1, '#ffd9a0'])}${fade('c-sea', [0, '#ffd09a'], [0.05, '#b08a88'], [0.18, '#3f678c'], [0.6, '#1b3864'], [1, '#14264c'])}${fade('c-sand', [0, '#c4906a'], [0.18, '#80564e'], [0.5, '#40293a'], [0.84, '#150f20'], [1, DARK])}`
    + `${fade('c-cl', [0, '#31466f'], [0.45, '#1c2a50'], [1, '#0d1429'])}${fade('c-cr', [0, '#4a5f8a'], [0.6, '#26365f'], [1, '#111a34'])}${glow('c-h', '#ffd08a', 0.9)}${glow('c-t', '#ff9f4a', 0.7)}${glow('c-m', '#f4e9c8', 0.4)}</defs>`;
  b += `<path d="M0 0H1600V486H0Z" fill="url(#c-sky)"/>${stars(110, 0, 0, 1600, 330, 5)}<ellipse cx="860" cy="482" rx="640" ry="170" fill="url(#c-h)"/><circle cx="422" cy="132" r="190" fill="url(#c-m)"/>`;
  b += [[560, 372, 420, 9, '#5f86a0', '#f0c9a0'], [980, 338, 330, 8, '#41658e', '#c9a8a0'], [700, 420, 460, 7, '#b98f90', '#ffe0ac'], [250, 330, 300, 7, '#35598a', '#9fb0b8']].map(([x, y, w, h, c, e]) => `<path d="M${x} ${y}Q${x + w * 0.3} ${y - h * 2} ${x + w * 0.62} ${y - h}T${x + w} ${y}Q${x + w / 2} ${y + h} ${x} ${y}Z" fill="${c}"/><path d="M${x} ${y}Q${x + w / 2} ${y + h} ${x + w} ${y}Q${x + w / 2} ${y + h * 0.3} ${x} ${y}Z" fill="${e}"/>`).join('');
  b += ridge(540, 1340, 482, 26, 100, '#5b7f96', 12, 484);
  // the sea, the last of the light on it, and the reef she has to go over
  b += `<path d="M0 480H1600V700H0Z" fill="url(#c-sea)"/>`;
  b += some(3, (k) => `<path d="${some(30, () => { const v = r(), y = 485 + v * v * 150, w = (16 + r() * 60) * (0.4 + v), s = 60 + v * 260; return `M${n1(860 + (r() - 0.5) * 2 * s - w / 2)} ${n1(y)}h${n1(w)}`; })}" stroke="${['#fff0cb', '#ffd09a', '#c9a0a0'][k]}" stroke-width="${[2, 2.8, 3.6][k]}" stroke-linecap="round" opacity="${[0.9, 0.7, 0.4][k]}" fill="none"/>`);
  b += `<path d="${some(44, () => { const v = r(), w = 30 + r() * 90; return `M${n1(420 + r() * 920)} ${n1(500 + v * 130)}q${n1(w / 2)} -4 ${n1(w)} 0`; })}" stroke="#7fa6c8" stroke-width="2" opacity=".34" fill="none" stroke-linecap="round"/>`;
  const rock = (x, y, w, h) => face([[x, y], [x + w * 0.16, y - h * 0.7], [x + w * 0.42, y - h], [x + w * 0.62, y - h * 0.62], [x + w * 0.84, y - h * 0.74], [x + w, y]], '#16223f') + inkline(`M${n1(x + w * 0.16)} ${n1(y - h * 0.7)}L${n1(x + w * 0.42)} ${n1(y - h)}L${n1(x + w * 0.62)} ${n1(y - h * 0.62)}L${n1(x + w * 0.84)} ${n1(y - h * 0.74)}`, '#ffc890', 2.6) + inkline(`M${x - 10} ${y + 2}q${w / 2 + 10} 9 ${w + 20} 0`, '#e8f4f4', 3, 'opacity=".75" stroke-linecap="round"');
  b += rock(566, 562, 70, 22) + rock(654, 570, 50, 14) + rock(722, 574, 84, 20) + rock(846, 576, 46, 12) + rock(912, 574, 78, 24) + rock(1010, 570, 54, 15) + rock(1086, 562, 74, 26) + rock(1184, 556, 44, 14);
  b += `<g class="lurk" data-at="1">${tall(764, 560, 92, '#0b1226')}</g>`;
  // the western head, with the moon standing over it
  const west = [[-10, 60], [60, 88], [104, 70], [176, 118], [214, 176], [296, 196], [330, 244], [404, 262], [446, 318], [462, 388], [520, 418], [552, 486], [530, 560], [470, 640], [-10, 700]];
  b += `<g class="lurk" data-at="0">${tall(352, 258, 104, '#0d1429')}</g>`;      // up on the ledge, under the moon
  b += crowns([[-20, 40], [50, 62], [110, 46], [176, 96], [226, 156], [296, 176]], 17, '#1b2b54', 6, 260) + crowns([[330, 226], [372, 238], [404, 250]], 10, '#1b2b54', 9, 330) + side(west, 0, -5, CL) + face(west, 'url(#c-cl)') + face([[330, 244], [404, 262], [446, 318], [462, 388], [520, 418], [552, 486], [496, 480], [430, 410], [396, 330]], '#4f5f86') + face([[404, 262], [446, 318], [462, 388], [520, 418], [552, 486], [528, 482], [494, 432], [446, 402], [424, 322]], '#c98f7c') + face([[176, 118], [214, 176], [296, 196], [270, 300], [222, 260]], '#3b5282');
  b += inkline('M60 88L96 220L70 330L120 470M296 196L270 300L310 420L290 560M396 330L380 440L430 540M176 118L160 240', '#0f1833', 4, 'opacity=".55"');
  // and the other one, with what is left of the bridge
  const east = [[1610, 20], [1540, 40], [1500, 92], [1436, 128], [1412, 200], [1366, 246], [1352, 330], [1310, 376], [1316, 452], [1290, 520], [1306, 600], [1350, 660], [1610, 710]];
  b += crowns([[1456, 104], [1504, 70], [1546, 22], [1630, -8]], 16, '#1b2b54', 11, 200) + side(east, 0, -5, CL) + face(east, 'url(#c-cr)') + face([[1412, 200], [1366, 246], [1352, 330], [1310, 376], [1316, 452], [1290, 520], [1340, 500], [1362, 420], [1392, 360], [1400, 280]], '#c98f7c') + face([[1436, 128], [1412, 200], [1400, 280], [1440, 262], [1472, 170]], '#6f84ac') + face([[1392, 360], [1362, 420], [1340, 500], [1420, 520], [1470, 420], [1450, 330]], '#33467a');
  b += inkline('M1500 92L1472 170L1440 262L1470 420M1560 120L1530 260L1566 400L1540 520', '#0f1833', 4, 'opacity=".55"');
  const hang = [[1428, 134], [1408, 196], [1416, 262], [1396, 330], [1402, 392]], hang2 = hang.map(([x, y]) => [x - 24, y + 5]);
  b += inkline(line(hang) + line(hang2), '#120c1c', 3.4) + some(9, (i) => { const t = i / 9 * (hang.length - 1), k = Math.floor(t), f = t - k, P = (a) => [a[k][0] + (a[k + 1][0] - a[k][0]) * f, a[k][1] + (a[k + 1][1] - a[k][1]) * f], [a, c] = [P(hang), P(hang2)]; return i === 5 ? '' : inkline(`M${n1(a[0] + 3)} ${n1(a[1])}L${n1(c[0] - 4)} ${n1(c[1])}`, '#8a5f42', 5) + inkline(`M${n1(a[0] + 3)} ${n1(a[1] - 2)}L${n1(c[0] - 4)} ${n1(c[1] - 2)}`, '#ffc890', 1.6); }) + inkline('M1428 88V136M1404 96V142', '#120c1c', 6);
  b += face([[1500, 700], [1492, 600], [1520, 540], [1560, 520], [1610, 540], [1610, 710]], '#070a18');
  // the beach
  const edge = 'M0 662Q120 628 300 636T560 646T820 634T1100 642T1360 632T1600 656';
  b += `<path d="${edge}V900H0Z" fill="url(#c-sand)"/><path d="${edge}V682Q1480 660 1360 654T1100 664T820 656T560 668T300 660T0 692Z" fill="#5f5478" opacity=".5"/><path d="${edge}" fill="none" stroke="#f4ece0" stroke-width="5" opacity=".85" stroke-linecap="round"/><path d="M0 678Q120 644 300 652T560 662T820 650T1100 658T1360 648T1600 672" fill="none" stroke="#ffd9b8" stroke-width="2.4" opacity=".45"/>`;
  b += `<path d="${some(28, () => { const w = 60 + r() * 150; return `M${n1(r() * 1600 - 40)} ${n1(700 + r() * 160)}q${n1(w / 2)} ${n1(-7 - r() * 8)} ${n1(w)} 0`; })}" stroke="#1c1220" stroke-width="2.4" opacity=".4" fill="none" stroke-linecap="round"/><path d="${some(22, () => { const w = 40 + r() * 110; return `M${n1(180 + r() * 1240)} ${n1(690 + r() * 90)}q${n1(w / 2)} ${n1(-6 - r() * 6)} ${n1(w)} 0`; })}" stroke="#f0b27c" stroke-width="2" opacity=".34" fill="none" stroke-linecap="round"/>`;
  b += `<ellipse cx="390" cy="738" rx="330" ry="66" fill="url(#c-t)" opacity=".85"/><ellipse cx="1304" cy="752" rx="290" ry="58" fill="url(#c-t)" opacity=".85"/>`;
  // the way she will go down: two rails and what lies across them
  b += face([[742, 792], [896, 792], [846, 606], [798, 606]], '#1c1220', 'opacity=".35"') + some(6, (i) => { const t = i / 6, y = 640 + t * 128, h = 20 + t * 62; return slab([[822 - h - 12, y], [822 + h + 12, y], [822 + h + 14, y + 6], [822 - h - 14, y + 6]], 0, -4, '#e8b07c', '#4a2c2c'); }) + side([[738, 792], [752, 792], [802, 604], [796, 604]], -3, 0, '#ffc890') + face([[738, 792], [752, 792], [802, 604], [796, 604]], '#6d4336') + side([[888, 792], [902, 792], [850, 604], [844, 604]], -3, 0, '#ffc890') + face([[888, 792], [902, 792], [850, 604], [844, 604]], '#6d4336') + face([[776, 598], [872, 598], [868, 622], [780, 622]], '#1b3864') + inkline('M770 622q26 -7 52 0t56 0', '#e8f4f4', 3, 'stroke-linecap="round" opacity=".85"') + inkline('M780 612h30M836 606h28', '#7fa6c8', 2, 'stroke-linecap="round" opacity=".6"');
  // the same long prints, all the way round her
  b += `<g id="art-dragmarks">${some(22, (i) => { const a = i / 22 * Math.PI * 2, x = 818 + Math.cos(a) * (214 + (i % 2) * 20), y = 744 + Math.sin(a) * (64 + (i % 2) * 9), d = Math.atan2(Math.cos(a) * 64, -Math.sin(a) * 214) * 180 / Math.PI; return y < 690 ? '' : `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(d)})"><ellipse rx="17" ry="5" fill="#1a0f1c" opacity=".7"/><path d="M-17 2q17 8 34 0" fill="none" stroke="#f0b27c" stroke-width="1.8" opacity=".6"/></g>`; })}</g>`;
  // the line, from the winch down to where she lies
  b += inkline('M1392 706Q1160 792 906 748', '#120c14', 7, 'stroke-linecap="round" opacity=".55" transform="translate(0 6)"') + inkline('M1392 706Q1160 792 906 748', '#a87c5c', 5, 'stroke-linecap="round"') + inkline('M1392 704Q1160 790 906 746', '#ffe0ac', 1.8, 'stroke-dasharray="7 6"');
  // what he put by for it: a cask, a crate, sailcloth, a lamp that has gone out
  b += shade(1040, 748, 74, 9) + `<path d="M1000 690Q994 716 1002 742H1044Q1052 716 1046 690Z" fill="#6d4336"/><path d="M1001 690Q994 716 1003 742H1014Q1006 716 1011 690Z" fill="#ffc890"/><ellipse cx="1023" cy="690" rx="23" ry="6.5" fill="#a5714f"/><path d="M998 706h50M998 728h50" stroke="#1a1220" stroke-width="4"/>` + `<path d="M1048 748L1060 722L1088 716L1098 748Z" fill="#8f9aa8"/><path d="M1060 722L1088 716L1080 748H1048Z" fill="#dfe3e0"/><path d="M1066 746L1076 722" stroke="#66707f" stroke-width="2"/>`;
  b += `<path d="M508 740L596 720L650 736L560 762Z" fill="#54688c"/><path d="M508 740L596 720L606 724L520 746Z" fill="#dfe3e0"/><path d="M520 746L560 762L650 736V744L560 772L516 752Z" fill="#2c3a5c"/><path d="M546 748L618 730M536 755L604 737" stroke="#2c3a5c" stroke-width="2"/>`;
  // two torches in the sand
  b += [[390, 566, 744], [1304, 584, 760]].map(([x, y, y2]) => shade(x, y2, 24, 5) + face([[x - 7, y], [x + 7, y], [x + 5, y2], [x - 5, y2]], '#3a2028') + inkline(`M${x - 5} ${y}L${x - 3.5} ${y2}`, FIRE, 2.6) + slab([[x - 17, y - 22], [x + 17, y - 22], [x + 10, y + 12], [x - 10, y + 12]], -2, -3, '#ffd9a0', '#5a3230') + inkline(`M${x - 15} ${y - 10}H${x + 15}M${x - 12} ${y + 2}H${x + 12}`, '#1a0f16', 2.6)).join('');
  // he pinned his pictures up where he worked
  b += shade(530, 716, 120, 8) + slab([[446, 500], [458, 500], [452, 716], [438, 716]], -3, -2, FIRE, '#4a2c2c') + slab([[600, 492], [612, 492], [622, 712], [608, 712]], -3, -2, FIRE, '#4a2c2c');
  // the trees come right down to it on this side
  b += crowns([[1480, 760], [1500, 660], [1540, 600], [1620, 560]], 26, '#0f1730', 7, 790) + `<g class="lurk" data-at="2">${tall(1524, 748, 236, '#050815')}</g>` + crowns([[1500, 790], [1540, 730], [1620, 680]], 26, '#0a1022', 13, 820) + palm(66, 742, 480, -60, 1.6, '#0a0f20', '#8f6a72') + palm(142, 730, 330, 60, 1.2, '#0c1226', '#a87468') + `<path d="M0 712Q80 690 150 712T262 742Q180 776 0 784Z" fill="#0f1328"/>${fronds(34, 770, 9, 120, -165, -15, '#0a0f20', 4)}${fronds(168, 748, 7, 66, -160, -20, '#0a0f20', 6)}`;
  const front = `<path d="M0 900V828Q100 800 200 836T380 900Z" fill="${DARK}"/>${fronds(84, 864, 11, 180, -172, -8, DARK, 24)}<path d="M1600 900V812Q1500 804 1420 850T1270 900Z" fill="${DARK}"/>${fronds(1530, 880, 11, 190, -172, -20, DARK, 28)}<path d="M1000 900Q1060 868 1150 876L1240 858L1246 868L1164 890L1170 900Z" fill="${DARK}"/><g class="lurk" data-at="3">${tall(1548, 960, 590, DARK)}</g>`;
  // a ship, hull down, with her lights on
  const ship = `<g id="el-ship" class="shiplights"><g transform="translate(1140 478)"><g data-a="ship">${face([[-74, -10], [80, -12], [70, 4], [-62, 4]], '#101a34')}${face([[-40, -24], [26, -24], [26, -11], [-40, -11]], '#101a34')}${face([[-16, -44], [2, -44], [2, -24], [-16, -24]], '#101a34')}${inkline('M-56 -10V-52M54 -12V-58M-56 -52L-16 -44M54 -58L2 -44', '#101a34', 2.2)}${inkline('M-74 -11H80M-40 -25H26M-16 -45H2', '#ffc890', 1.8)}<g fill="#ffe9b0">${[-34, -22, -10, 2, 14].map((x) => `<rect x="${x}" y="-20" width="6" height="5"/>`).join('')}${[-58, -40, -22, -4, 14, 32, 50].map((x) => `<circle cx="${x}" cy="-5" r="1.8"/>`).join('')}</g><circle cx="-56" cy="-53" r="3" fill="#8cd9c0"/><circle id="rl-cove" cx="54" cy="-59" r="4" fill="#fff6dc"/></g></g></g>`;
  const flame = (x, y, d) => `<circle class="flick" cx="${x}" cy="${y - 20}" r="150" fill="url(#c-f)" style="animation-delay:${d}s"/><path class="flame" style="animation-delay:${d}s" d="M${x} ${y}q-27 -8 -20 -38q5 -18 18 -40q0 20 12 30q16 16 10 32q-4 14 -20 16z" fill="#ff9a48"/><path class="flame" style="animation-delay:${d - 0.2}s" d="M${x} ${y - 1}q-15 -6 -11 -24q4 -10 11 -20q2 12 8 18q8 10 4 18q-4 8 -12 8z" fill="#ffe9b0"/>`;
  const air = `<defs>${glow('c-f', '#ffb45e', 0.6)}</defs>${ship}${surge('cove', 860, 470, 300, 120, '#ffb45e')}<g class="shootstar"><path d="M1240 96l44 -18" stroke="#fff0cb" stroke-width="2.6" stroke-linecap="round"/></g>`
    + `<g fill="none" stroke="#fff0cb" stroke-linecap="round"><g class="tw" stroke-width="2.6"><path d="M800 508h44M880 530h62M826 552h30"/></g><g class="tw" style="animation-delay:-1.500s" stroke-width="2.8"><path d="M856 496h30M770 540h46M930 600h54"/></g><g class="tw" style="animation-delay:-2.800s" stroke-width="2.4"><path d="M838 520h36M742 600h48M960 548h36"/></g></g>`
    + `<clipPath id="c-w"><path d="M644 570H1282V632H644Z"/></clipPath><g clip-path="url(#c-w)" fill="none" stroke-linecap="round"><path class="wave w1" d="M500 616Q660 606 820 618T1160 610T1400 616" stroke="#e8f4f4" stroke-width="2.8" opacity=".5"/><path class="wave w3" d="M520 596Q700 588 900 600T1240 594T1440 598" stroke="#9fc4d8" stroke-width="2.4" opacity=".4"/></g>`
    + some(9, (i) => `<circle class="sparkle" cx="${470 + (i * 191) % 800}" cy="${592 + (i * 37) % 40}" r="2.8" fill="#7fe8d2" style="animation-delay:${-i * 0.7}s"/>`)
    + `<g class="batfly"><path d="M0 0q8 -12 15 -3q7 -9 15 3q-9 -4 -15 4q-6 -8 -15 -4z" fill="#0a1022"/></g><g class="batfly b2"><path d="M0 70q6 -9 11 -2q5 -7 11 2q-7 -3 -11 3q-4 -6 -11 -3z" fill="#0a1022"/></g>` + flame(390, 546, 0) + flame(1304, 564, -0.4);
  return { back: b, front, air };
};

const WRONG_BEATS = [
  "Somewhere behind you, wet sand shifts under a weight that isn't the tide.",
  "Three slow knocks. Wood on wood. Then nothing.",
  "The birds have stopped. You didn't notice until just now.",
  "A long exhale — too long — from somewhere in the green.",
  "For a moment the light dims, as if something very tall passed between you and the sun."
];
const WRONG_SOUNDS = ['it','knock','birds','breath','gust'];

/* ============================================================
   THE DRAWINGS, AND THE ROOMS THEY STAND IN

   Every prop is drawn once and used twice: large in the close-up, and small
   standing in the room, so what you can see from across the beach is exactly
   what you count when you lean in.
   ============================================================ */
const C = ART.COL, I = ART.INK, W = ART.words, GL = ART.glyph;

/* ============================================================
   ROOM 1 — THE BEACH
   Count the floats to open the crate; the page in the crate reads the flags
   on the mast, which opens the chest; the chart in the chest is in six
   pieces; pieced together, it is a course for the binnacle — on a chart
   whose north is not at the top.
   ============================================================ */

/* Ten signal flags. Each is a different *kind* of pattern — a disc, a cross,
   quarters, a border — so no two are told apart by colour alone. */
const FLAG = {
  A: `<rect width="96" height="64" fill="${C.yellow}"/><circle cx="48" cy="32" r="17" fill="${C.black}"/>`,
  C: `<rect width="96" height="64" fill="${C.red}"/><rect x="38" width="20" height="64" fill="${C.white}"/><rect y="22" width="96" height="20" fill="${C.white}"/>`,
  E: `<rect width="96" height="64" fill="${C.white}"/><path d="M0 0L96 64M96 0L0 64" stroke="${C.red}" stroke-width="13"/>`,
  L: `<rect width="96" height="64" fill="${C.yellow}"/><rect x="48" width="48" height="32" fill="${C.blue}"/><rect y="32" width="48" height="32" fill="${C.blue}"/>`,
  N: `<rect width="96" height="64" fill="${C.white}"/>` + [0, 1, 2, 3].map(r => [0, 1, 2, 3].filter(c => (r + c) % 2 === 0)
        .map(c => `<rect x="${c * 24}" y="${r * 16}" width="24" height="16" fill="${C.blue}"/>`).join('')).join(''),
  O: `<rect width="96" height="64" fill="${C.yellow}"/><path d="M0 0H96L0 64Z" fill="${C.red}"/>`,
  R: `<rect width="96" height="64" fill="${C.blue}"/><rect x="16" y="13" width="64" height="38" fill="${C.white}"/>`,
  S: `<rect width="96" height="64" fill="${C.blue}"/><rect x="32" width="32" height="64" fill="${C.white}"/>`,
  T: `<rect width="96" height="64" fill="${C.red}"/><rect y="21.5" width="96" height="21" fill="${C.white}"/>`,
  W: `<rect width="96" height="64" fill="${C.blue}"/><polygon points="48,7 86,32 48,57 10,32" fill="${C.yellow}"/>`,
};
function flag(letter, x, y, w = 96, h = 64, cloth = false) {
  const at = `x="${x}" y="${y}" width="${w}" height="${h}"`;
  if (!cloth) return ART.inset(x, y, w, h, 96, 64, FLAG[letter], { clip: true }) + `<rect ${at} fill="none" stroke="#1b1410" stroke-width="${(3 * w / 96).toFixed(2)}"/>`;
  return `<path d="M${x} ${y}h${w}v${h}h${-w}Z" fill="#150c1c" transform="translate(5 6)" opacity=".6"/>` + ART.inset(x, y, w, h, 96, 64, FLAG[letter], { clip: true })
    + `<rect ${at} fill="url(#hs-f)"/><path d="M${x + 1.5} ${y + h}V${y + 1.5}H${x + w}" fill="none" stroke="#fff6dc" stroke-width="3" opacity=".75"/><path d="M${x} ${y + h - 1.5}H${x + w - 1.5}V${y}" fill="none" stroke="#150c1c" stroke-width="3" opacity=".45"/>`;
}

/* The hoist: what is still flying from the mast, top to bottom. */
const HOIST = 'CORAL';
const hoistArt = { w: 360, h: 780, body: (() => {
  const mast = [[58, 26], [77, 26], [80, 780], [54, 780]];
  let b = `<defs>${fade('hs-m', [0, '#a5653c'], [0.5, '#6d3d24'], [1, '#3a1d18'])}${across('hs-f', [0, '#fff', 0.16], [0.24, '#fff', 0], [0.42, '#1a0c20', 0.2], [0.6, '#1a0c20', 0], [0.8, '#fff', 0.13], [1, '#1a0c20', 0.16])}</defs>`;
  b += slab([[10, 158], [150, 122], [153, 134], [13, 171]], -2, -5, OAK.lit, '#4a281c') + side(mast, -6, 0, OAK.lit) + face(mast, 'url(#hs-m)') + inkline('M68 60V170M66 250V420M69 500V690', OAK.seam, 2, 'opacity=".5"');
  b += `<circle cx="67" cy="20" r="14" fill="${I.brassDark}"/><path d="M54 24A14 14 0 0 1 72 7" fill="none" stroke="#ffe2a0" stroke-width="4" stroke-linecap="round"/>`;
  b += inkline('M67 30L122 54V770', '#d9b48c', 3.5);
  HOIST.split('').forEach((ch, i) => { const y = 66 + i * 140; b += inkline(`M122 ${y + 8}h10M122 ${y + 118}h10`, '#d9b48c', 5, 'stroke-linecap="round"') + flag(ch, 130, y, 196, 128, true); });
  return b;
})() };

/* The net: glass floats in five colours, and only four of them are on the lock. */
const FLOAT_ROWS = ['yrwygwy', 'wbyrygr', 'ywrgybw'];
const FLOAT_COL = { y: 'yellow', r: 'red', w: 'white', g: 'green', b: 'blue' };
function glassFloat(x, y, r, color) {
  const f = (v) => v.toFixed(1), c = C[color];
  return `<circle cx="${x + 4}" cy="${y + 6}" r="${r}" fill="#12080f" opacity=".45"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
    + `<path d="M${f(x + r * .5)} ${f(y - r * .86)}A${r} ${r} 0 1 1 ${f(x - r * .86)} ${f(y + r * .5)}A${f(r * 1.25)} ${f(r * 1.25)} 0 0 0 ${f(x + r * .5)} ${f(y - r * .86)}Z" fill="#1c0b22" opacity=".3"/>`
    + `<path d="M${x - r} ${y}Q${x} ${f(y + r * .34)} ${x + r} ${y}M${x} ${y - r}Q${f(x + r * .3)} ${y} ${x} ${y + r}" fill="none" stroke="#2b1420" stroke-opacity=".42" stroke-width="2.4"/>`
    + `<path d="M${f(x - r * .7)} ${f(y - r * .12)}A${f(r * .72)} ${f(r * .72)} 0 0 1 ${f(x - r * .1)} ${f(y - r * .7)}" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="${f(r * .2)}" stroke-linecap="round"/><circle cx="${f(x + r * .42)}" cy="${f(y + r * .46)}" r="${f(r * .1)}" fill="#fff" opacity=".6"/>`;
}
const floatsArt = { w: 720, h: 440, body: (() => {
  let b = `<defs><clipPath id="eldNet"><path d="M14 52Q360 104 706 46L654 404Q360 446 68 408Z"/></clipPath></defs>`;
  let mesh = '';
  for (let i = -8; i <= 14; i++) mesh += `<path d="M${i * 56} 40L${i * 56 + 250} 440M${i * 56 + 250} 40L${i * 56} 440"/>`;
  b += `<g clip-path="url(#eldNet)" stroke="#e0b98a" stroke-width="2.4" opacity=".5" fill="none">${mesh}</g>`;
  b += inkline('M8 54Q360 110 712 48', '#1c0c12', 9, 'stroke-linecap="round" opacity=".5"') + inkline('M8 48Q360 104 712 42', '#b98a5c', 9, 'stroke-linecap="round"') + inkline('M8 45Q360 101 712 39', '#ffdfb0', 2.6, 'stroke-linecap="round"');
  b += inkline('M68 408Q360 446 654 404', '#b98a5c', 6, 'stroke-linecap="round"');
  FLOAT_ROWS.forEach((row, r) => row.split('').forEach((k, c) => {
    const x = 100 + c * 87 + ((r * 7 + c * 13) % 17 - 8), y = 146 + r * 96 + ((r * 11 + c * 5) % 15 - 7);
    b += glassFloat(x, y, 30, FLOAT_COL[k]);
  }));
  return b;
})() };

/* The page from the signal book: the legend the hoist is read with. */
const bookArt = { w: 720, h: 430, body: (() => {
  let b = ART.paper(20, 14, 680, 402);
  b += W(360, 60, 'Signals', { size: 30, spacing: 6 });
  b += `<path d="M236 74H484" stroke="${I.inkSoft}" stroke-width="1.5"/>`;
  'ACELNORSTW'.split('').forEach((ch, i) => {
    const x = 60 + (i % 5) * 126, y = 98 + Math.floor(i / 5) * 156;
    b += flag(ch, x, y, 104, 69) + W(x + 52, y + 69 + 38, ch, { size: 32 });
  });
  return b;
})() };

/* The chart. Its course runs from the wreck to the station in seven legs —
   and its compass rose has north on the right-hand side of the sheet. */
const ROUTE = [[120, 420], [120, 300], [300, 300], [300, 180], [180, 180], [180, 70], [420, 70], [610, 70]];
const chartArt = { w: 720, h: 480, body: (() => {
  const sea = '#aebfb4', land = '#d9c99d', ink = '#4a3a22', red = '#8a2b1f';
  let b = `<rect width="720" height="480" fill="${sea}"/>`;
  // faint soundings in the water so the sea pieces are not blank
  for (let i = 0; i < 26; i++) b += `<path d="M${(i * 97) % 700 + 8} ${(i * 61) % 460 + 12}q8 -5 16 0" fill="none" stroke="#6f8a82" stroke-width="1.5" opacity=".55"/>`;
  b += `<path d="M64 452Q30 380 58 300Q20 220 74 150Q60 60 150 34Q260 8 380 26Q520 6 640 30Q700 60 690 150Q712 240 684 330Q700 420 630 450Q500 470 380 452Q230 474 64 452Z" fill="${land}" stroke="${ink}" stroke-width="3"/>`;
  b += `<path d="M64 452Q30 380 58 300Q20 220 74 150Q60 60 150 34Q260 8 380 26Q520 6 640 30Q700 60 690 150Q712 240 684 330Q700 420 630 450Q500 470 380 452Q230 474 64 452Z" fill="none" stroke="${ink}" stroke-width="9" stroke-opacity=".12"/>`;
  // high ground
  [[430, 215, 96, 52], [430, 215, 62, 32], [430, 215, 30, 14], [560, 150, 44, 26], [220, 380, 50, 22]].forEach(([cx, cy, rx, ry]) => {
    b += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${ink}" stroke-opacity=".35" stroke-width="1.5" stroke-dasharray="3 5"/>`;
  });
  // palms, as a chartmaker marks them
  [[90, 250], [250, 120], [520, 260], [350, 395], [640, 250], [495, 395]].forEach(([x, y]) => {
    b += `<path d="M${x} ${y}v-14M${x} ${y - 14}q-9 -6 -14 1M${x} ${y - 14}q9 -6 14 1M${x} ${y - 14}q-2 -10 -10 -11M${x} ${y - 14}q2 -10 10 -11" fill="none" stroke="${ink}" stroke-opacity=".55" stroke-width="1.8" stroke-linecap="round"/>`;
  });
  // the course
  b += `<path d="M${ROUTE.map(p => p.join(' ')).join('L')}" fill="none" stroke="${red}" stroke-width="4.5" stroke-dasharray="11 8" stroke-linejoin="round"/>`;
  ROUTE.forEach(([x, y], i) => {
    if (i) {
      const [px, py] = ROUTE[i - 1], mx = (x + px) / 2, my = (y + py) / 2;
      const ang = Math.atan2(y - py, x - px) * 180 / Math.PI;
      b += `<path d="M-9 -8L9 0L-9 8Z" transform="translate(${mx} ${my}) rotate(${ang})" fill="${red}"/>`;
    }
    b += `<circle cx="${x}" cy="${y}" r="8" fill="${land}" stroke="${red}" stroke-width="4"/>`;
  });
  b += GL('anchor', 120 - 22, 420 + 12, 44, ink);
  b += GL('antenna', 610 + 14, 70 - 26, 50, ink);
  // the rose: north is to the right of the sheet
  const rx = 585, ry = 330;
  b += `<circle cx="${rx}" cy="${ry}" r="66" fill="${land}" stroke="${ink}" stroke-width="2.5"/><circle cx="${rx}" cy="${ry}" r="52" fill="none" stroke="${ink}" stroke-width="1" stroke-opacity=".6"/>`;
  [45, 135, 225, 315].forEach(a => b += `<path d="M0 -40L7 0L0 40L-7 0Z" transform="translate(${rx} ${ry}) rotate(${a})" fill="${ink}" opacity=".35"/>`);
  [90, 180, 270].forEach(a => b += `<path d="M0 -62L10 0L-10 0Z" transform="translate(${rx} ${ry}) rotate(${a + 90})" fill="none" stroke="${ink}" stroke-width="2"/>`);
  b += `<path d="M0 -84L13 0L-13 0Z" transform="translate(${rx} ${ry}) rotate(90)" fill="${ink}"/>`;
  b += `<circle cx="${rx}" cy="${ry}" r="6" fill="${land}" stroke="${ink}" stroke-width="2"/>`;
  b += W(rx + 100, ry + 12, 'N', { size: 34, fill: ink });
  // cartouche
  b += `<rect x="288" y="396" width="184" height="50" fill="${land}" stroke="${ink}" stroke-width="2"/><rect x="293" y="401" width="174" height="40" fill="none" stroke="${ink}" stroke-width="1"/>`;
  b += W(380, 428, 'Eldermoor I.', { size: 20, fill: ink });
  b += `<rect x="6" y="6" width="708" height="468" fill="none" stroke="${ink}" stroke-width="4"/>`;
  return b;
})() };

/* ---- what stands on the sand ---- */
/** What a thing standing in the sand keeps the light off. */
const shade = (cx, cy, rx, ry = 7) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#150a18" opacity=".5"/>`;
function crateBody(open) {
  const box = rect(24, 42, 124, 86), lid = [[18, 30], [154, 30], [154, 46], [18, 46]];
  let b = `<defs>${fade('cr-a', [0, '#b0703f'], [0.6, '#74432a'], [1, '#3f2019'])}</defs>` + shade(92, 129, 76);
  b += slab(box, -12, -6, OAK.lit, 'url(#cr-a)') + planks(24, 46, 124, 82, { n: 4, lie: true, seed: 3, joints: 4, seam: OAK.seam, sw: 2.4 });
  b += slab(rect(34, 42, 13, 86), -2, 0, '#8d86a8', '#38324a') + slab(rect(125, 42, 13, 86), -2, 0, '#8d86a8', '#38324a') + dots([[40, 54], [40, 84], [40, 116], [131, 54], [131, 84], [131, 116]], 2, '#b8b0d0');
  if (!open) {
    b += slab(lid, -10, -8, '#ffd9a0', '#8a5532') + inkline('M20 38H152', OAK.seam, 1.8, 'opacity=".6"');
    b += `<path d="M76 66v-9a10.500 10.500 0 0 1 21 0v9" fill="none" stroke="#cfc8e0" stroke-width="5"/>` + slab(rect(65, 64, 43, 29), -3, -3, '#ffe6a8', I.brass);
    ['blue', 'red', 'white', 'yellow'].forEach((c, i) => b += `<circle cx="${72.5 + i * 9.300}" cy="78.500" r="4" fill="${C[c]}" stroke="#3a2410" stroke-width="1"/>`);
  } else {
    b += `<path d="M14 36H146L148 58H24Z" fill="#150a12"/>` + slab([[62, 26], [104, 18], [108, 50], [68, 54]], -2, -2, '#fff6dc', I.paper) + inkline('M72 34l24 -4M74 42l24 -4', '#8a7a5a', 2) + face([[24, 52], [148, 52], [148, 62], [24, 62]], '#8a5532');
    b += `<g transform="rotate(-24 12 36)">${slab([[6, 18], [142, 18], [142, 33], [6, 33]], -8, -7, '#ffd9a0', '#8a5532')}</g>`;
  }
  return b;
}
function chestBody(open) {
  const red = '#7a3026', bands = (y, h) => slab(rect(18, y, 16, h), -2, 0, '#ffe6a8', I.brass) + slab(rect(134, y, 16, h), -2, 0, '#ffe6a8', I.brass) + dots([[26, y + 7], [26, y + h - 7], [142, y + 7], [142, y + h - 7]], 2, '#6b4a1c');
  let b = `<defs>${fade('ch-a', [0, '#9a4433'], [0.55, '#6b2a24'], [1, '#35141a'])}${fade('ch-l', [0, '#c4654a'], [1, '#7a3026'])}</defs>` + shade(88, 106, 80, 6);
  if (open) b += side([[18, 50], [24, 16], [144, 16], [150, 50]], -6, -5, '#e8956c') + face([[18, 50], [24, 16], [144, 16], [150, 50]], '#4a1c1c') + inkline('M40 46L44 20M128 46L124 20', I.brass, 5);
  b += slab(rect(18, 50, 132, 54), -8, -4, '#e8956c', 'url(#ch-a)') + planks(18, 50, 132, 54, { n: 3, lie: true, joints: 2, seed: 5, seam: '#2a0f10', nail: 0 }) + bands(50, 54);
  if (!open) {
    const lid = [[18, 52], ...bend([18, 36], [26, 14], [52, 14], 5), ...bend([116, 14], [142, 14], [150, 36], 5), [150, 52]];
    b += side(lid, -8, -5, '#ffb98a') + face(lid, 'url(#ch-l)') + inkline('M22 34H146', '#4a1c1c', 2, 'opacity=".7"') + face([[18, 52], [18, 37], [22, 22], [38, 15], [34, 34], [34, 52]], I.brass) + face([[150, 52], [150, 37], [146, 22], [130, 15], [134, 34], [134, 52]], I.brass) + inkline('M18 38L22 22L38 15', '#ffe6a8', 2.4);
    b += slab(rect(58, 45, 53, 25), -3, -3, '#ffe6a8', I.brass);
    [0, 1, 2, 3, 4].forEach(i => b += `<rect x="${62.500 + i * 9.200}" y="50" width="7" height="14.500" rx="1" fill="#17100a"/>`);
  } else {
    b += `<path d="M20 48H148V62H20Z" fill="#170a10"/>` + slab([[48, 38], [80, 32], [84, 56], [54, 60]], -2, -2, '#fff6dc', I.paper) + slab([[86, 36], [118, 40], [114, 60], [84, 56]], -2, -2, '#fff6dc', I.paper) + face(rect(18, 60, 132, 8), '#8a3a2c');
  }
  return b;
}
function binnacleBody(open) {
  let b = `<defs>${fade('bi-a', [0, '#a5653c'], [0.5, '#6d3d24'], [1, '#341a16'])}${across('bi-b', [0, '#6b4a1c'], [0.35, '#b98a3c'], [0.8, '#e6bd62'], [1, '#ffe6a8'])}${glow('bi-g', '#ffd98f', 0.9)}</defs>` + shade(62, 191, 56);
  b += side([[42, 98], [84, 98], [94, 190], [32, 190]], 9, -2, OAK.lit) + face([[42, 98], [84, 98], [94, 190], [32, 190]], 'url(#bi-a)') + inkline('M56 100L52 188M70 100L74 188', OAK.seam, 2, 'opacity=".7"') + slab([[37, 142], [89, 142], [91, 152], [36, 152]], 6, -2, '#ffe6a8', I.brassDark);
  b += inkline('M18 88H110', '#38324a', 8, 'stroke-linecap="round"') + [[16, '#a3362c', '#ff9a80'], [110, '#2f7a50', '#9ae0b4']].map(([x, c, l]) => `<circle cx="${x}" cy="85" r="13" fill="${c}"/><path d="M${x - 2} 74A11 11 0 0 1 ${x + 11} 85" fill="none" stroke="${l}" stroke-width="3" stroke-linecap="round"/>`).join('');
  b += `<path d="M28 100Q28 36 63 36Q98 36 98 100Z" fill="url(#bi-b)"/><path d="M28 92H98V102H26Z" fill="${I.brassDark}"/><path d="M86 52Q95 66 95 88" fill="none" stroke="#fff6dc" stroke-width="3.400" stroke-linecap="round"/><path d="M53 38V30H73V38Z" fill="${I.brassDark}"/>`;
  b += (open ? lit('bi-g', 63, 70, 40) : '') + `<circle cx="63" cy="70" r="19" fill="${I.brassDark}"/><circle cx="63" cy="70" r="15" fill="${open ? '#fbeecb' : '#16182c'}"/>` + (open ? '<path d="M63 57L68 70L63 83L58 70Z" fill="#a3362c"/>' : '<path d="M52 66Q56 58 65 57" fill="none" stroke="#8a86b8" stroke-width="2.600" stroke-linecap="round"/>');
  return b;
}
function scrapsBody(whole) {
  if (whole) {
    // the same chart as the close-up, small: a made-up course here could be read, and would be wrong
    return shade(92, 77, 72, 5) + `<g transform="rotate(-5 88 40)">${side(rect(28, 0, 120, 80), 3, 4, '#5a3a34')}`
      + ART.inset(29, 1, 118, 78, chartArt.w, chartArt.h, chartArt.body, { clip: true }) + `</g>`;
  }
  let b = shade(90, 75, 82, 6);
  [[10, 30, -14], [52, 10, 9], [98, 22, -6], [34, 44, 16], [80, 46, -20], [124, 44, 11]].forEach(([x, y, r], i) => {
    b += `<g transform="rotate(${r} ${x + 22} ${y + 14})">${side(rect(x, y, 44, 29), 2, 3, '#5a3a34')}<rect x="${x}" y="${y}" width="44" height="29" fill="${i % 2 ? '#e8d6a6' : '#b4c8bd'}"/><path d="M${x} ${y + 1}h44" stroke="#fff6dc" stroke-width="2"/><path d="M${x + 6} ${y + 18}h${14 + i * 3}" stroke="#a3362c" stroke-width="2.400" stroke-dasharray="4 3"/></g>`;
  });
  return b;
}

const POS1 = {
  floats:   { x: 67.8, y: 56.7, w: 13.4, h: 14.5 },
  hoist:    { x: 75.4, y: 15.6, w: 9.5,  h: 36.7 },
  crate:    { x: 46,   y: 70,   w: 10,   h: 15 },
  chest:    { x: 75,   y: 80.5, w: 10.5, h: 12.4 },
  chart:    { x: 31,   y: 86,   w: 11,   h: 9 },
  binnacle: { x: 17.5, y: 68,   w: 8,    h: 22 },
};

const ROOM1 = {
  id:'beach', name:'Room 1 — The Beach', floor:'#2f1c28', scene:'beach', fx:'mist',
  stageFx:'swell',
  relays:[{el:'rl-beach',mode:'pulse',period:3.4}],
  intro:"Dawn. A graveyard of cargo and canvas. Find a way off this beach.",
  objective:"<b>Glowing rings</b> mark what is worth a closer look. A lock shows you the kind of answer it wants — the answer itself is always somewhere else on the beach.",
  entryBeat:"As you take your first steps up the beach, the treeline goes quiet all at once — the way a room goes quiet when something walks in.",
  entrySound:'birds',
  completeText:"The compass swings once and settles. A course to follow and a needle to follow it by — you leave the wreck behind, and a trail opens in the vines like a mouth.",
  chain:"The crate's padlock has four coloured rings, and the net along the hull is full of glass floats in the same colours: 2 blue, 4 red, 5 white, 7 yellow = 2457 → the page in the crate is cut from the signal book, and reads the five flags still flying from the mast, top to bottom, as CORAL → the chest gives up a chart torn into six, which goes back together → its course runs in seven legs from the wreck to the station, and its compass rose points north to the right of the sheet, so up the page is west: W N W S W N N opens the binnacle.",
  objects:[
    { id:'floats', icon:'🪢', name:'Net of Glass Floats', pos:POS1.floats,
      desc:"A fishing net snagged along the hull, still heavy with the glass floats that held it up.",
      figure:ART.svg(floatsArt.w, floatsArt.h, floatsArt.body),
      sprite:ART.sprite(POS1.floats, floatsArt.w, floatsArt.h, floatsArt.body) },
    { id:'hoist', icon:'🚩', name:'Signal Hoist', pos:POS1.hoist,
      desc:"Five flags still flying from the broken mast, exactly as somebody left them.",
      figure:ART.svg(hoistArt.w, hoistArt.h, hoistArt.body),
      sprite:ART.sprite(POS1.hoist, hoistArt.w, hoistArt.h, hoistArt.body, { rot: 5 }) },
    { id:'crate', icon:'📦', name:'Cargo Crate', pos:POS1.crate,
      desc:"Iron-banded, salt-swollen, and still shut.",
      sprite:st=>ART.sprite(POS1.crate, 160, 135, crateBody(st.solved)),
      puzzle:{ type:'combo', skin:'padlock', opens:'hasp', from:['floats'],
        wheels:[{mark:{color:'blue'}},{mark:{color:'red'}},{mark:{color:'white'}},{mark:{color:'yellow'}}],
        faces:'0123456789', answer:'2457',
        hints:[
          "Four wheels, four coloured rings. Something else on this beach comes in those same colours.",
          "The glass floats in the net along the hull. Count how many there are of each ring colour — green is on no ring, so leave it out.",
          "Two blue, four red, five white, seven yellow, in the order the rings run: 2457."
        ],
        solvedText:"The shackle drops. Inside, wrapped in oilcloth, is a page cut from the ship's signal book.",
        inside:{ name:'From the signal book', figure:ART.svg(bookArt.w, bookArt.h, bookArt.body) } } },
    { id:'chest', icon:'🧰', name:"Captain's Sea Chest", pos:POS1.chest,
      desc:"Brass-bound, with five lettered wheels where a keyhole should be.",
      sprite:st=>ART.sprite(POS1.chest, 168, 112, chestBody(st.solved)),
      puzzle:{ type:'combo', opens:'lid', from:['hoist','crate'],
        wheels:5, faces:'ACELNORSTW', answer:'CORAL',
        hints:[
          "The lock wants five letters, and the only thing on this wreck still saying anything is flying from the mast.",
          "The page in the crate gives a letter for every flag. Read the hoist from the top flag down.",
          "Cross, diagonal halves, white panel in a border, black disc, quarters: C, O, R, A, L."
        ],
        solvedText:"The wheels line up and the lid lifts. Inside is a chart — torn, deliberately, into six.",
        inside:{ name:'Six scraps of one chart', figure:ART.svg(176, 81, scrapsBody(false)) } } },
    { id:'chart', icon:'🗺️', name:'Torn Chart', pos:POS1.chart, hiddenUntil:'chest',
      desc:"Six scraps of the same chart, laid out on the sand. Somebody did not want this read.",
      sprite:st=>ART.sprite(POS1.chart, 176, 81, scrapsBody(st.solved)),
      puzzle:{ type:'tiles', opens:'paper', feel:'paper', cols:3, rows:2, picture:chartArt, start:[4,0,5,2,1,3],
        hints:[
          "Tap one scrap, then another, and they change places.",
          "The heavy border runs round the outside of the sheet, and the coastline and the dashed course have to carry on from scrap to scrap.",
          "The anchor is bottom left, the compass rose bottom right, the mast top right."
        ],
        solvedText:"The scraps meet. A course runs from the wreck, across the island, to a mast on the far side.",
        inside:{ name:'The chart, whole', figure:ART.svg(chartArt.w, chartArt.h, chartArt.body) } } },
    { id:'binnacle', icon:'🧭', name:"Ship's Binnacle", pos:POS1.binnacle,
      desc:"The compass housing, thrown clear of the wreck. Its hood is held shut by a lock you steer rather than turn.",
      sprite:st=>ART.sprite(POS1.binnacle, 128, 198, binnacleBody(st.solved), { rot: -7 }),
      puzzle:{ type:'dirpad', opens:'catch', from:['chart'], slots:7, answer:'WNWSWNN',
        hints:[
          "Seven presses. The chart from the chest marks a course in seven legs, from the anchor to the mast.",
          "Before you call any leg north, find the compass rose on that chart. Its N is not at the top of the sheet.",
          "North is to the right, so up the page is west: W, N, W, S, W, N, N."
        ],
        solvedText:"The hood swings back on a compass still alive in its bowl, already pointing the way inland." } },
  ]
};

/* ============================================================
   ROOM 2 — THE RADIO STATION
   Two ways in. The breaker board wants three circuits and the wall shows
   which cable runs where; the hatch is a time lock and the log says when he
   shut it. Power wakes the receiver, the receiver prints morse, the poster
   reads it, the drawer opens on it — and the photograph in the drawer shows
   how the transmitter was patched, in a mirror.
   ============================================================ */

/* dots and dashes as marks, the same on the poster and on the tape */
const MORSE = { A:'.-', B:'-...', C:'-.-.', D:'-..', E:'.', F:'..-.', G:'--.', H:'....', I:'..', J:'.---', K:'-.-', L:'.-..', M:'--',
  N:'-.', O:'---', P:'.--.', Q:'--.-', R:'.-.', S:'...', T:'-', U:'..-', V:'...-', W:'.--', X:'-..-', Y:'-.--', Z:'--..' };
function morseMarks(code, x, y, u, fill) {
  let b = '', cx = x;
  code.split('').forEach(ch => {
    if (ch === '.') { b += `<circle cx="${cx + u / 2}" cy="${y}" r="${u / 2}" fill="${fill}"/>`; cx += u * 1.8; }
    else { b += `<rect x="${cx}" y="${y - u / 2}" width="${u * 2.8}" height="${u}" rx="${u / 2}" fill="${fill}"/>`; cx += u * 3.6; }
  });
  return { svg: b, w: cx - x - u * 0.8 };
}

/* the cable run: seven things on the left, seven breakers on the right */
const DEVICES = ['antenna', 'heater', 'bulb', 'fan', 'radio', 'kettle', 'pump'];
const WIRED_TO = { antenna: 5, heater: 1, bulb: 6, fan: 7, radio: 2, kettle: 3, pump: 4 };
const NEEDED = ['antenna', 'radio', 'bulb'];
const cablesArt = { w: 720, h: 420, body: (() => {
  const rowY = i => 44 + i * 55;
  let b = slab(rect(14, 10, 92, 400), 5, -5, '#7fa08c', '#22343a') + slab(rect(614, 10, 92, 400), 5, -5, '#b8c8c4', '#40555c') + dots([[24, 20], [96, 20], [24, 400], [96, 400], [624, 20], [696, 20], [624, 400], [696, 400]], 3, '#0c1420');
  // Every cable wanders through a third height on the way across, so each
  // pair crosses more than once and none of them can be followed at a glance.
  const VIA = { antenna: 3, heater: 6, bulb: 0, fan: 5, radio: 1, kettle: 4, pump: 2 };
  const run = (d, i) => {
    const y1 = rowY(i), ym = rowY(VIA[d]) + (i % 2 ? 9 : -9), y2 = rowY(WIRED_TO[d] - 1);
    return `M106 ${y1}C210 ${y1} 250 ${ym} 360 ${ym}S510 ${y2} 614 ${y2}`;
  };
  let runs = '';
  DEVICES.forEach((d, i) => runs += `<path d="${run(d, i)}" fill="none" stroke="#0a0a16" stroke-width="11" stroke-linecap="round"/>`);
  DEVICES.forEach((d, i) => runs += `<path d="${run(d, i)}" fill="none" stroke="#9a7f72" stroke-width="6" stroke-linecap="round"/><path d="${run(d, i)}" fill="none" stroke="#e8c4a4" stroke-width="1.6" stroke-linecap="round" transform="translate(0 -1.4)" opacity=".8"/>`);
  b += runs;
  DEVICES.forEach((d, i) => {
    b += `<circle cx="60" cy="${rowY(i)}" r="23" fill="#0c1420"/><path d="M41 ${rowY(i) + 13}A23 23 0 0 0 82 ${rowY(i) + 7}" fill="none" stroke="#7fa08c" stroke-width="2.4" opacity=".7"/>` + GL(d, 60 - 16, rowY(i) - 16, 32, '#ffe9c0');
    b += `<circle cx="106" cy="${rowY(i)}" r="7" fill="#0a0a16"/>`;
  });
  for (let n = 1; n <= 7; n++) {
    b += `<circle cx="614" cy="${rowY(n - 1)}" r="7" fill="#0a0a16"/><rect x="636" y="${rowY(n - 1) - 20}" width="48" height="40" fill="#0c1420"/><path d="M636 ${rowY(n - 1) + 20}h48v-40" fill="none" stroke="#b8c8c4" stroke-width="2.4" opacity=".7"/>`;
    b += W(660, rowY(n - 1) + 10, String(n), { size: 28, fill: '#ffe9c0', face: 'num' });
  }
  return b;
})() };

/* what the generator can carry, on a card screwed to the breaker board */
const loadCard = ART.svg(600, 150, (() => {
  let b = ART.paper(4, 4, 584, 134, { fill: '#e2d5b2' }) + dots([[20, 20], [572, 20], [20, 122], [572, 122]], 5, '#7d6126');
  b += `<path d="M262 20V130" stroke="#5b5138" stroke-width="2" stroke-dasharray="5 5"/>`;
  NEEDED.forEach((d, i) => {
    const x = 62 + i * 72;
    b += GL(d, x - 24, 34, 48, '#2f2a1c') + GL('tick', x - 15, 92, 30, '#2f7d45');
  });
  DEVICES.filter(d => !NEEDED.includes(d)).forEach((d, i) => {
    const x = 310 + i * 72;
    b += GL(d, x - 24, 34, 48, '#2f2a1c') + GL('nope', x - 14, 93, 28, '#b03a2e');
  });
  return b;
})());

/* the wall poster */
const posterArt = { w: 720, h: 500, body: (() => {
  let b = ART.paper(16, 12, 688, 476) + ART.pin(360, 26);
  b += W(360, 70, 'Morse Code', { size: 30, spacing: 4 });
  b += `<path d="M230 84H490" stroke="${I.inkSoft}" stroke-width="1.5"/>`;
  // Three columns of nine. In four columns the longest codes (J, Q, Y) ran on
  // into the next column's letter, and Y off the edge of the paper.
  Object.keys(MORSE).forEach((ch, i) => {
    const col = Math.floor(i / 9), row = i % 9;
    const x = 62 + col * 222, y = 124 + row * 41;
    b += W(x + 12, y + 10, ch, { size: 28 }) + morseMarks(MORSE[ch], x + 44, y, 11, I.ink).svg;
  });
  return b;
})() };

/* what the receiver prints once it has found the station */
const TAPE = 'RAVEN';
const tapeFig = ART.svg(720, 150, (() => {
  let b = `<rect x="0" y="30" width="720" height="90" fill="#e7dcc0"/><path d="M0 30H720M0 120H720" stroke="#a8996f" stroke-width="2"/>`;
  for (let x = 14; x < 720; x += 28) b += `<circle cx="${x}" cy="40" r="3.5" fill="#12100c" opacity=".55"/><circle cx="${x}" cy="110" r="3.5" fill="#12100c" opacity=".55"/>`;
  let x = 46;
  TAPE.split('').forEach(ch => { const m = morseMarks(MORSE[ch], x, 75, 15, '#1d1711'); b += m.svg; x += m.w + 54; });
  return b;
})());

/* the log: his day, as he drew it */
const ROUTINE = [['sunrise', 6, 10], ['antenna', 8, 0], ['hatch', 9, 40], ['moon', 11, 15]];
const logArt = { w: 720, h: 430, body: (() => {
  const left = [...bend([24, 26], [190, 4], [360, 30], 9), ...bend([360, 416], [190, 390], [24, 410], 9)], right = [...bend([360, 30], [530, 4], [696, 26], 9), ...bend([696, 410], [530, 390], [360, 416], 9)];
  let b = `<defs>${across('lg-l', [0, '#e6d8b0'], [0.8, '#d9cba6'], [1, '#a88f6a'])}${across('lg-r', [0, '#a88f6a'], [0.16, '#d6c79e'], [1, '#e6d8b0'])}</defs>` + side(left, 0, 12, '#8a6a4a') + side(right, 0, 12, '#8a6a4a') + `<path d="M24 422Q190 402 360 428Q530 402 696 422" fill="none" stroke="#5a2f20" stroke-width="7"/>`;
  b += face(left, 'url(#lg-l)') + face(right, 'url(#lg-r)') + inkline('M24 27Q190 5 360 31Q530 5 696 27', '#fff6dc', 3);
  ROUTINE.forEach(([g, h, m], i) => {
    const px = i < 2 ? 0 : 340, y = 120 + (i % 2) * 170;
    b += GL(g, 62 + px, y - 34, 68, I.ink);
    b += ART.clockFace(240 + px, y, 54, h, m, { face: '#efe6cc', ink: I.ink, rim: I.ink });
    b += `<path d="M56 ${y + 62}q60 -8 120 0t120 0" transform="translate(${px} 0)" fill="none" stroke="${I.inkSoft}" stroke-width="1.6" opacity=".55"/>`;
  });
  return b;
})() };

/* the photograph: the set as it was, caught in the window glass at night */
const PATCH = ['blue', 'yellow', 'red', 'green'];            // as it really was, left to right
const photoFig = ART.svg(720, 500, (() => {
  let room = face(rect(24, 24, 672, 430), 'url(#ph-w)') + inkline('M24 96H696M24 170H696M24 244H696M24 318H696', '#16282e', 3, 'opacity=".55"') + face(rect(24, 392, 672, 62), 'url(#ph-d)') + inkline('M24 393H696', '#ffcf98', 4);
  room += slab(rect(440, 46, 230, 54), -4, -4, '#fff6dc', '#d9cba6') + dots([[450, 55], [660, 55], [450, 91], [660, 91]], 2.6, '#6b4a2c') + W(532, 84, 'ANTENNA', { size: 28, fill: '#3a2c1c', spacing: 2 }) + `<path d="M616 73h34m-11 -10l11 10l-11 10" fill="none" stroke="#3a2c1c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
  room += `<g transform="translate(99.5 108) scale(2.7)">${transmitterBody(true, 'ph-t')}</g>`;
  // the glass it was taken in: turned about, with the bars of the window across it and the flash coming back
  return `<defs>${fade('ph-w', [0, '#4c7a68'], [1, '#24423f'])}${fade('ph-d', [0, '#7a4e38'], [1, '#3a2228'])}${glow('ph-f', '#fff6dc', 1)}</defs>` + face(rect(0, 0, 720, 500), '#f6ecd4') + `<g transform="translate(720 0) scale(-1 1)">${room}</g>`
    + face([[24, 330], [330, 24], [470, 24], [40, 454], [24, 454]], '#fff', 'opacity=".07"') + face(rect(352, 24, 15, 430), '#14222a') + face(rect(24, 268, 672, 13), '#14222a') + inkline('M352 24V268M352 281V454M24 268H352M367 268H696', '#8fc4b0', 2.6, 'opacity=".75"')
    + `<circle cx="604" cy="112" r="150" fill="url(#ph-f)"/>` + face([[604, 8], [609, 105], [700, 112], [609, 119], [604, 214], [599, 119], [506, 112], [599, 105]], '#fffdf4', 'opacity=".85"') + inkline('M24 454V24H696', '#6b5a48', 3.4, 'opacity=".6"');
})());

/* ---- what stands in the hut ---- */
function lampOn(x, y, r, on) { return (on ? `<circle cx="${x}" cy="${y}" r="${r * 3.4}" fill="#8fe0a0" opacity=".22"/>` : '') + `<circle cx="${x}" cy="${y}" r="${r}" fill="${on ? '#b8ffc4' : '#5a2430'}"/><path d="M${x - r * .5} ${y - r * .4}a${r * .7} ${r * .7} 0 0 1 ${r * .7} ${-r * .3}" fill="none" stroke="#fff" stroke-width="${(r * .3).toFixed(1)}" stroke-linecap="round" opacity=".7"/>`; }
function breakerBody(solved) {
  let b = `<defs>${fade('bk-a', [0, '#5b7a80'], [0.5, '#3b525a'], [1, '#1d2c36'])}</defs>` + slab(rect(12, 8, 140, 166), -9, -6, '#c4dcd4', 'url(#bk-a)') + dots([[20, 16], [144, 16], [20, 166], [144, 166]], 2.6, '#14202c');
  b += slab(rect(24, 20, 116, 34), -2, -2, '#fff6dc', '#e2d5b2') + inkline('M32 32h24M32 42h40M92 32h36M92 42h24', '#8a7a5a', 2.4) + face(rect(22, 64, 120, 82), '#14202c');
  for (let n = 1; n <= 7; n++) {
    const x = 30 + (n - 1) * 17.300, up = solved && [2, 5, 6].includes(n);
    b += `<rect x="${x - 3}" y="70" width="6" height="70" fill="#070b12"/>` + (up ? slab(rect(x - 6.500, 71, 13, 22), -1.500, -2, '#fff0cb', '#e6b445') : slab(rect(x - 6.500, 117, 13, 22), -1.500, -2, '#dce8e4', '#8fa4a8'));
  }
  return b + lampOn(82, 160, 5.500, solved);
}
const TRACE = 'M36 50h38l8 -12 10 24 8 -12h94';
function receiverBody(live, found) {
  const on = live ? '#8fe0a0' : '#4d6a5c';
  let b = `<defs>${fade('rc-a', [0, '#4d7a68'], [0.45, '#2f5048'], [1, '#172a30'])}${glow('rc-g', '#8fe0a0', 0.6)}</defs>`;
  if (live) b += `<ellipse cx="116" cy="50" rx="190" ry="92" fill="url(#rc-g)" opacity=".7"/>`;
  b += slab(rect(24, 172, 40, 12), 0, 0, '#0a0a16', '#0a0a16') + slab(rect(376, 172, 40, 12), 0, 0, '#0a0a16', '#0a0a16') + slab(rect(10, 12, 420, 162), 0, -10, '#b8dcc0', 'url(#rc-a)') + inkline('M10 13H430', '#e6fff0', 2.4, 'opacity=".7"') + dots([[20, 23], [420, 23], [20, 163], [420, 163]], 3, '#0c1420');
  b += face(rect(24, 26, 184, 48), '#0c1420') + face(rect(30, 32, 172, 36), live ? '#0f3a22' : '#0a1a16') + (live ? `<path d="${TRACE}" fill="none" stroke="#b8ffc4" stroke-width="3.400" opacity=".45"/>` : '') + `<path d="M36 64L62 34" stroke="#fff" stroke-width="5" opacity=".1"/>`;
  b += some(5, (i) => `<path d="M222 ${32 + i * 11}h44" stroke="#0c1420" stroke-width="5"/>`);
  b += `<circle cx="86" cy="124" r="37" fill="#0c1420"/><circle cx="86" cy="122" r="31" fill="#8a6a34"/><path d="M57 114A31 31 0 0 1 108 101" fill="none" stroke="#ffe6a8" stroke-width="4" stroke-linecap="round"/><circle cx="86" cy="122" r="20" fill="#5a4420"/><path d="M86 122L${found ? 104 : 70} ${found ? 98 : 102}" stroke="${live ? '#fff6dc' : '#c9b48c'}" stroke-width="5" stroke-linecap="round"/>`;
  b += face(rect(284, 28, 134, 66), '#0c1420') + [0, 1, 2, 3, 4, 5].map(i => { const h = live ? (i < (found ? 6 : 2) ? 44 : 9) : 6; return `<rect x="${294 + i * 20}" y="${86 - h}" width="13" height="${h}" fill="${live ? (i < (found ? 6 : 2) ? '#8fe0a0' : '#3f7a56') : '#24403a'}"/>`; }).join('');
  b += [0, 1, 2, 3, 4].map(i => `<circle cx="${188 + i * 36}" cy="136" r="11" fill="#0c1420"/><circle cx="${188 + i * 36}" cy="134" r="8.500" fill="${i % 2 ? '#7fa08c' : I.brass}"/><path d="M${184 + i * 36} 129a7 7 0 0 1 7 -2" fill="none" stroke="#fff6dc" stroke-width="2" stroke-linecap="round"/>`).join('') + lampOn(404, 136, 6, live);
  if (found) b += face(rect(148, 154, 152, 8), '#0a0a16') + `<g transform="rotate(3 224 176)">${side(rect(154, 158, 140, 34), 0, 5, '#a88f6a')}${face(rect(154, 158, 140, 34), '#f0e4c4')}${dots(some(12, (i) => `${162 + i * 11.500},163;${162 + i * 11.500},187;`).split(';').filter(Boolean).map((q) => q.split(',').map(Number)), 1.600, '#6b4a2c')}</g>`;
  return b;
}
function drawerBody(open) {
  const y = open ? 24 : 6;
  let b = `<defs>${fade('dr-a', [0, '#b0703f'], [1, '#5a2f20'])}</defs>`;
  if (open) b += face([[14, 2], [186, 2], [192, 26], [8, 26]], '#170a10') + `<g transform="rotate(-6 88 12)">${slab(rect(60, -6, 60, 34), -2, -2, '#fff', '#e8dcc0')}<rect x="65" y="-1" width="50" height="22" fill="#3d5a50"/><path d="M70 14h40" stroke="#c9b48c" stroke-width="2.400"/></g>`;
  b += slab(rect(6, y, 188, 80), -5, -5, '#ffd9a0', 'url(#dr-a)') + inkline(`M18 ${y + 11}H182V${y + 69}H18Z`, '#3a1d18', 2.400, 'opacity=".7"') + inkline(`M19 ${y + 70}H183V${y + 12}`, '#e0a873', 1.800, 'opacity=".6"');
  b += slab(rect(54, y + 21, 93, 38), -3, -3, '#ffe6a8', I.brass) + dots([[60, y + 27], [141, y + 27], [60, y + 53], [141, y + 53]], 2, '#6b4a1c');
  [0, 1, 2, 3, 4].forEach(i => b += `<rect x="${67 + i * 13.800}" y="${y + 28}" width="11" height="24" rx="1.500" fill="#17100a"/><path d="M${69 + i * 13.800} ${y + 40}h7" stroke="#8a6a34" stroke-width="1.600"/>`);
  return b;
}
function hatchBody(open) {
  const lid = [[32, 8], [228, 8], [256, 68], [4, 68]];
  let b = `<defs>${fade('ht-a', [0, '#3b525a'], [1, '#6f8f92'])}</defs>` + face([[24, 2], [236, 2], [268, 74], [-8, 74]], '#120a14') + side(lid, 0, 6, '#0a0a16');
  if (open) return face([[34, 6], [226, 6], [216, -52], [44, -52]], '#2a3c46') + inkline('M44 -52H216', '#c4dcd4', 4) + inkline('M60 -40H200M56 -16H204', '#14202c', 3) + b + face(lid, '#04060c') + face([[32, 8], [228, 8], [234, 20], [26, 20]], '#1d2c36') + inkline('M82 68L92 14M150 68L144 14M86 48H148M89 30H146', '#8a5532', 6) + inkline('M4 69H256', '#7fa08c', 3);
  b += face(lid, 'url(#ht-a)') + inkline('M4 68L32 8H228', '#c4dcd4', 3.400) + inkline('M52 8L36 68M208 8L224 68', '#22343a', 3) + dots([[42, 18], [218, 18], [26, 58], [234, 58], [44, 38], [216, 38]], 3, '#14202c');
  return b + `<ellipse cx="130" cy="41" rx="45" ry="28" fill="#14202c"/><ellipse cx="130" cy="38" rx="41" ry="25" fill="${I.brass}"/><path d="M92 32Q104 12 134 13" fill="none" stroke="#ffe6a8" stroke-width="3"/><ellipse cx="130" cy="38" rx="33" ry="19.500" fill="#fbeecb"/>${some(12, (i) => { const a = i * Math.PI / 6; return `<path d="M${n1(130 + 29 * Math.sin(a))} ${n1(38 - 17 * Math.cos(a))}L${n1(130 + 24 * Math.sin(a))} ${n1(38 - 14 * Math.cos(a))}" stroke="#2a1e0c" stroke-width="2.200"/>`; })}<path d="M130 38V25M130 38L147 42" stroke="#2a1e0c" stroke-width="3.600" stroke-linecap="round"/><path d="M196 34h22" stroke="#14202c" stroke-width="8" stroke-linecap="round"/>`;
}
function transmitterBody(solved, id = 'tr-a') {
  let b = `<defs>${fade(id, [0, '#4d7a68'], [0.5, '#2f5048'], [1, '#172a30'])}</defs>` + shade(94, 118, 96, 8) + inkline('M66 12V-4H122V12', '#0c1420', 8, 'stroke-linejoin="round"') + inkline('M66 -5H122', '#b8dcc0', 2.400);
  b += slab(rect(14, 12, 168, 102), -8, -7, '#b8dcc0', `url(#${id})`) + dots([[22, 20], [174, 20], [22, 106], [174, 106]], 2.400, '#0c1420');
  [0, 1, 2].forEach(i => b += `<circle cx="${48 + i * 44}" cy="40" r="17" fill="#0c1420"/><circle cx="${48 + i * 44}" cy="40" r="13.500" fill="#fbeecb"/><path d="M${48 + i * 44} 44L${(solved ? 55 : 40) + i * 44} 32" stroke="#a3362c" stroke-width="2.600" stroke-linecap="round"/>`);
  (solved ? PATCH : ['', '', '', '']).forEach((c, i) => { const x = 38 + i * 39; b += (c ? `<path d="M${x} 84Q${x - 4} 112 ${x + 5} 124" fill="none" stroke="${C[c]}" stroke-width="7" stroke-linecap="round"/>` : `<path d="M${x + 9} 114Q${x + 14} 124 ${x + 2} 127" fill="none" stroke="#0a0a16" stroke-width="6" stroke-linecap="round"/>`) + `<circle cx="${x}" cy="84" r="13" fill="#0c1420"/><path d="M${x - 11} 80A12 12 0 0 1 ${x + 4} 72" fill="none" stroke="#b8dcc0" stroke-width="2.400"/>` + (c ? `<circle cx="${x}" cy="84" r="9" fill="${C[c]}"/><circle cx="${x - 3}" cy="81" r="2.600" fill="#fff" opacity=".6"/>` : `<circle cx="${x}" cy="84" r="5" fill="#04060c"/>`); });
  return b + lampOn(170, 30, 5, solved);
}

const POS2 = {
  cables:      { x: 27.5, y: 15.5, w: 20,   h: 18.7 },
  breakers:    { x: 55.5, y: 15.5, w: 10,   h: 20 },
  poster:      { x: 76.6, y: 19,   w: 11.2, h: 27.8 },
  receiver:    { x: 39,   y: 40,   w: 27.5, h: 20 },
  logbook:     { x: 28.5, y: 62.5, w: 11.5, h: 10.2 },
  drawer:      { x: 67,   y: 64,   w: 12.5, h: 12.2 },
  hatch:       { x: 42,   y: 84.5, w: 16.2, h: 8.5 },
  transmitter: { x: 70.5, y: 80.5, w: 11.8, h: 13.8 },
};

const ROOM2 = {
  id:'radio', name:'Room 2 — The Radio Station', floor:'#1d141c', scene:'radio', fx:'motes',
  relays:[{el:'rl-radio',mode:'pulse',period:2.6}],
  wrongVfx:'sparks',
  intro:"Dust hangs in the green glow of instruments that should not still have power.",
  objective:"The operator left in a hurry and left everything behind. <b>Nothing in here is switched on.</b> Start there.",
  entryBeat:"The door swings shut behind you on its own. Rusted hinges don't do that quietly. This one did.",
  entrySound:'softdoor',
  completeText:"The transmitter hums, your distress call looping out to sea. Above the back door, the sign says ANTENNA, and the cable runs straight out into the jungle.",
  chain:"The card on the breaker board ticks three things — the antenna, the receiver, the lamp — and the cable run on the wall takes each of them to its breaker: 2, 5 and 6 up, the rest down → with power, the receiver finds a station in the static at 103.7 and prints its morse, which the wall poster reads as RAVEN → the desk drawer opens on that, and holds a photograph of the transmitter taken in the window glass → the logbook draws the operator's day as pictures and clocks, and the hatch is the one at 9:40 → under it is the transmitter itself, to be patched as the photograph shows — but a reflection is back to front (the ANTENNA sign in it reads backwards), so the plugs run blue, yellow, red, green.",
  objects:[
    { id:'cables', icon:'🔌', name:'Cable Run', pos:POS2.cables,
      desc:"Seven cables stapled along the wall, and not one of them takes the short way.",
      figure:ART.svg(cablesArt.w, cablesArt.h, cablesArt.body),
      sprite:ART.sprite(POS2.cables, cablesArt.w, cablesArt.h, cablesArt.body) },
    { id:'breakers', icon:'🎚️', name:'Breaker Board', pos:POS2.breakers,
      desc:"Seven breakers, all thrown down. The generator outside is small, and somebody screwed a card on to remember it.",
      sprite:st=>ART.sprite(POS2.breakers, 160, 180, breakerBody(st.solved)),
      puzzle:{ type:'toggle', made:'steel', opens:'power', from:['cables'], plate:loadCard,
        keys:'1234567', answer:['2','5','6'], tryLabel:'Throw the main',
        hints:[
          "The card shows seven things. Three are ticked: those are what the generator can carry, and all you need.",
          "The numbers on the board are the far ends of the cables on the wall. Follow the three ticked ones — antenna, receiver, lamp — from left to right.",
          "The antenna runs to 5, the receiver to 2, the lamp to 6. Those three up, the other four down."
        ],
        solvedText:"The main goes over with a bang. The lamp steadies, a needle twitches, and the receiver on the desk starts to warm.",
        solveBeat:"Under the floor, something that had been ticking stops, the way a clock stops when somebody has put a hand on it.",
        beatSound:'ticking' } },
    { id:'receiver', icon:'📻', name:'Radio Receiver', pos:POS2.receiver, needs:'breakers',
      desc:"The receiver, warm now, hissing like rain. Somewhere along the dial there is something that is not rain.",
      deadDesc:"The receiver. Cold, dark, and not connected to anything that is on.",
      sprite:st=>ART.sprite(POS2.receiver, 440, 196, receiverBody(st.live, st.solved)),
      stir:st=>st.live ? ART.sprite(POS2.receiver, 440, 196, `<path class="flick" d="${TRACE}" fill="none" stroke="#b8ffc4" stroke-width="3.400"/>`) : '',
      puzzle:{ type:'tune', made:'green', opens:'printer', min:80, max:120, step:0.1, at:103.7, tol:0.3, start:86.2, unit:'kc',
        hints:[
          "There is no number to look up. Move the dial slowly and watch the row of lamps climb.",
          "The lamps fill as you get close and go amber when you are on it. It is in the upper half of the dial.",
          "Hold it at 103.7 until the tape runs."
        ],
        solvedText:"The static opens like a curtain. One station, the same five letters over and over, and the tape printer chatters them out.",
        inside:{ name:'Off the tape printer', figure:tapeFig, tool:{ type:'listen', morse:TAPE.split('').map(c=>MORSE[c]).join(' ') } } } },
    { id:'poster', icon:'📜', name:'Wall Poster', pos:POS2.poster,
      desc:"Pinned where he could read it from the chair.",
      figure:ART.svg(posterArt.w, posterArt.h, posterArt.body),
      sprite:ART.sprite(POS2.poster, posterArt.w, posterArt.h, posterArt.body, { rot: 1.5 }) },
    { id:'drawer', icon:'🗄️', name:'Desk Drawer', pos:POS2.drawer,
      desc:"The only drawer in the desk with a lock on it.",
      sprite:st=>ART.sprite(POS2.drawer, 200, 110, drawerBody(st.solved)),
      puzzle:{ type:'combo', opens:'drawer', from:['receiver','poster'],
        wheels:5, faces:'AEKNORSTVW', answer:'RAVEN',
        hints:[
          "Five letters. The receiver is saying five letters, once it has power and has been tuned.",
          "The tape is morse. The poster on the wall gives every letter: read the tape one group at a time.",
          "Dot-dash-dot, dot-dash, dot-dot-dot-dash, dot, dash-dot: R, A, V, E, N."
        ],
        solvedText:"The drawer slides out. One thing in it: a photograph of the emergency set, taken at night.",
        inside:{ name:'A photograph', figure:photoFig } } },
    { id:'logbook', icon:'📓', name:"Operator's Logbook", pos:POS2.logbook,
      desc:"He stopped writing words some time ago. The last pages are his day, drawn.",
      figure:ART.svg(logArt.w, logArt.h, logArt.body),
      sprite:ART.sprite(POS2.logbook, logArt.w, logArt.h, logArt.body, { rot: -4 }) },
    { id:'hatch', icon:'🕳️', name:'Floor Hatch', pos:POS2.hatch,
      desc:"A steel hatch under the rug, held by a time lock with a clock face where the dial should be.",
      sprite:st=>ART.sprite(POS2.hatch, 260, 76, hatchBody(st.solved)),
      puzzle:{ type:'clock', opens:'bolts', from:['logbook'], start:{h:12,m:0}, answer:'9:40',
        hints:[
          "A lock with a clock face wants a time. Somebody in here kept careful track of his.",
          "The logbook draws four moments of his day, each with a clock. One of the four pictures is this hatch.",
          "The square with the ring in it is the hatch, and its clock reads twenty to ten: 9:40."
        ],
        solvedText:"The bolts draw back together. Under the hatch, on a shelf of its own, is a second transmitter — unplugged, every lead hanging loose." } },
    { id:'transmitter', icon:'📡', name:'Emergency Transmitter', pos:POS2.transmitter, hiddenUntil:'hatch',
      desc:"Four sockets, four loose leads, and no label on any of them.",
      sprite:st=>ART.sprite(POS2.transmitter, 188, 126, transmitterBody(st.solved)),
      puzzle:{ type:'combo', made:'green', opens:'power', from:['drawer'],
        wheels:4, faces:{colors:['red','yellow','green','blue','white']}, answer:['blue','yellow','red','green'],
        tryLabel:'Key the set',
        hints:[
          "Four sockets, each wanting a colour. Somebody photographed this set when it was working.",
          "Look at the sign in that photograph, and then at the same sign over the back door. The photograph is a reflection.",
          "Mirrored, the plugs read green, red, yellow, blue — so the real order is blue, yellow, red, green."
        ],
        solvedText:"Four leads home, and the set lights from end to end. It starts sending before you have touched the key.",
        solveBeat:"The moment the distress call starts going out, every bird on the island takes off at once.",
        beatSound:'birds' } },
  ]
};

/* ============================================================
   ROOM 3 — THE JUNGLE PATH
   The trail camera took the same picture twice, and three things are gone
   from the second one; the ranger's pack is latched to match. In the pack are
   his lantern and a card with four holes cut in it. The lantern shows which
   stones he marked for crossing. The card, laid over the carvings on the old
   tree the right way up, leaves four of them showing — and the box on the
   gate takes four.
   ============================================================ */

const TRAIL_THINGS = ['mushroom', 'cairn', 'vine', 'nest', 'flower', 'branch'];
const STILL_THERE = ['cairn', 'flower', 'branch'];
/* one frame from the trail camera */
function clearing(x, y, present, day) {
  const has = t => present.includes(t);
  let b = `<g transform="translate(${x} ${y})">`;
  b += ART.paper(-8, -8, 336, 282, { fill: '#f3ecd8' });
  b += `<rect width="320" height="226" fill="#1f4a48"/><circle cx="196" cy="70" r="58" fill="#9fc8a0" opacity=".5"/><path d="M0 150Q80 136 160 150T320 146V226H0Z" fill="#33302f"/><path d="M0 150Q80 136 160 150T320 146" fill="none" stroke="#8fbf98" stroke-width="3" opacity=".6"/>`;
  // the trunk and the bough everything hangs from: the same in both frames
  b += `<rect x="236" y="0" width="34" height="158" fill="#2a1a22"/><path d="M237 0V156" stroke="#a87c5c" stroke-width="3"/><path d="M244 62Q170 40 96 58" stroke="#2a1a22" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M236 55Q170 35 98 53" stroke="#a87c5c" stroke-width="2.400" fill="none" stroke-linecap="round"/>`;
  b += `<path d="M20 0q10 40 -4 70M300 0q-8 30 4 52M150 0q6 22 -3 40" stroke="#0f2a30" stroke-width="7" fill="none"/>`;
  [[4, 96, 46, -18], [44, 108, 34, 12], [196, 100, 40, 160], [282, 112, 36, 20], [130, 96, 30, 200]].forEach(([fx, fy, fs, fr]) =>
    b += `<g transform="rotate(${fr} ${fx + fs / 2} ${fy + fs / 2})">${GL('leaf', fx, fy, fs, '#2f6a5a')}</g>`);
  [[70, 204], [150, 212], [226, 206], [300, 214], [12, 210]].forEach(([tx, ty]) =>
    b += `<path d="M${tx} ${ty}q-4 -14 -9 -18M${tx} ${ty}q0 -16 1 -22M${tx} ${ty}q5 -13 10 -16" stroke="#4f8a6c" stroke-width="2.5" fill="none" stroke-linecap="round"/>`);
  b += `<ellipse cx="238" cy="196" rx="20" ry="9" fill="#66766c"/><ellipse cx="60" cy="176" rx="13" ry="6" fill="#66766c"/>`;
  if (has('vine'))     b += GL('vine', 86, 58, 62, '#7fd07a');
  if (has('nest'))     b += GL('nest', 168, 14, 56, '#d9ac68');
  if (has('cairn'))    b += GL('cairn', 104, 138, 60, '#c2ccc0');
  if (has('mushroom')) b += GL('mushroom', 26, 150, 52, '#d9744f');
  if (has('flower'))   b += GL('flower', 264, 164, 46, '#e9a3c0');
  if (has('branch'))   b += GL('branch', 176, 160, 62, '#b98a5c');
  b += W(160, 258, day, { size: 19, face: 'typed', fill: '#3a2c1c', spacing: 2 });
  return b + `</g>`;
}
const trailArt = { w: 720, h: 320, body:
  clearing(26, 22, TRAIL_THINGS, 'FRAME 1') + clearing(374, 22, STILL_THERE, 'FRAME 2')
  + `<path d="M356 150h8" stroke="#efe9da" stroke-width="3" opacity=".5"/>` };

/* the carved panel on the old tree: sixteen carvings, and a nail */
const GRID = [
  ['leaf', 'moon', 'fish', 'snake'],
  ['frog', 'bird', 'sun', 'beetle'],
  ['beetle', 'snake', 'moon', 'leaf'],
  ['sun', 'fish', 'frog', 'bird'],
];
const HOLES = [[0, 0], [1, 2], [2, 3], [3, 1]];          // on the card as it comes out of the pack
const GX = 140, GY = 40, CELL = 110;
/** The ranger's card: four holes, and one corner cut off. Drawn over a square at (x,y). */
function cutCard(x, y, size, k) {
  const c = size / 4, n = size * 0.2;
  let d = `M${x} ${y}H${x + size - n}L${x + size} ${y + n}V${y + size}H${x}Z`;      // the cut corner is top right
  HOLES.forEach(([r, col]) => {
    const cx = x + col * c + c / 2, cy = y + r * c + c / 2, rr = c * 0.36;
    d += `M${cx - rr} ${cy}a${rr} ${rr} 0 1 0 ${rr * 2} 0a${rr} ${rr} 0 1 0 ${-rr * 2} 0Z`;
  });
  return `<g transform="rotate(${k * 90} ${x + size / 2} ${y + size / 2})">`
    + `<path d="${d}" fill="#5a3a34" opacity=".5" fill-rule="evenodd" transform="translate(4 5)"/><path d="${d}" fill="#f0e4c0" fill-rule="evenodd" stroke="#8a6a4a" stroke-width="2.500"/></g>`;
}
/* what was in the pack */
const packInside = ART.svg(720, 330, (() => {
  // the lantern, with a blue glass
  let b = `<defs>${fade('lt-g', [0, '#8fd0ff'], [0.5, '#3d8fd0'], [1, '#1c4a7a'])}${glow('lt-l', '#8fd8ff', 0.7)}${across('lt-b', [0, '#6b4a1c'], [0.3, '#c9a24a'], [0.62, '#ffe6a8'], [1, '#8a6a2c'])}</defs>`;
  b += `<ellipse cx="172" cy="268" rx="92" ry="12" fill="#0c0612" opacity=".5"/><circle cx="170" cy="164" r="150" fill="url(#lt-l)"/><path d="M130 60q40 -48 80 0" fill="none" stroke="#7d6126" stroke-width="9"/><path d="M132 54q38 -42 74 0" fill="none" stroke="#ffe6a8" stroke-width="2.600"/>`;
  b += `<path d="M120 84h100l14 150H106Z" fill="url(#lt-g)"/><path d="M170 132c16 20 24 34 24 48a24 24 0 0 1 -48 0c0 -14 8 -28 24 -48z" fill="#f2fbff"/><path d="M134 98l-10 122" stroke="#eaf8ff" stroke-width="8" opacity=".7" stroke-linecap="round"/><path d="M143 84L134 234M197 84L206 234" stroke="#0f2a48" stroke-width="5"/>`;
  b += face(rect(122, 58, 96, 26), 'url(#lt-b)') + face(rect(98, 232, 144, 30), 'url(#lt-b)') + inkline('M122 59H218M98 233H242', '#fff0cb', 2.600);
  // the cut card
  b += cutCard(430, 50, 230, 0);
  return b;
})());

const treePanel = (() => {
  let b = slab(rect(GX - 16, GY - 16, CELL * 4 + 32, CELL * 4 + 32), 7, 7, '#1a0f16', '#8a5f42') + inkline(`M${GX - 16} ${GY + CELL * 4 + 14}V${GY - 15}H${GX + CELL * 4 + 14}`, '#e8c08c', 4);
  GRID.forEach((row, r) => row.forEach((g, c) => {
    const x = GX + c * CELL, y = GY + r * CELL;
    b += `<rect x="${x + 5}" y="${y + 5}" width="${CELL - 10}" height="${CELL - 10}" fill="#b07f56"/><path d="M${x + 6} ${y + CELL - 5}V${y + 6}H${x + CELL - 5}" fill="none" stroke="#5a3a2c" stroke-width="4"/><path d="M${x + 6} ${y + CELL - 6}H${x + CELL - 6}V${y + 6}" fill="none" stroke="#e8c08c" stroke-width="3"/>`;
    b += GL(g, x + 25, y + 25, 64, '#e8c08c') + GL(g, x + 23, y + 23, 64, '#2a1420');
  }));
  // the nail, at the bottom right-hand corner
  const nx = GX + CELL * 4 - 10, ny = GY + CELL * 4 - 10;
  return b + `<circle cx="${nx + 3}" cy="${ny + 4}" r="13" fill="#1a0f16" opacity=".6"/><circle cx="${nx}" cy="${ny}" r="12" fill="#c4ccd8"/><path d="M${nx - 9} ${ny - 3}A9 9 0 0 1 ${nx + 3} ${ny - 9}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M${nx - 6} ${ny}h12M${nx} ${ny - 6}v12" stroke="#2a2a3a" stroke-width="2.5"/>`;
})();
const treeArt = { w: 720, h: 520, body: `<defs>${across('ta-b', [0, '#2a1a22'], [0.6, '#523634'], [1, '#7a5548'])}</defs>` + face(rect(60, 0, 600, 520), 'url(#ta-b)') + inkline('M660 0V520', '#d9b487', 6)
  + some(9, (i) => `<path d="M${84 + i * 68} 0q${i % 2 ? 14 : -14} 260 0 520" stroke="#1a0f16" stroke-width="5" fill="none" opacity=".7"/>`) + treePanel };
// the four carvings left showing when the cut corner sits over the nail: the card
// comes out of the pack with that corner top right, so it is a quarter turn clockwise
const SHOWING = HOLES.map(([r, c]) => [c, 3 - r]).sort((a, b2) => a[0] - b2[0]).map(([r, c]) => GRID[r][c]);

/* the river, close to */
const STONES = [[86, 232, 1], [168, 150, 0], [258, 214, 2], [344, 128, 3], [432, 222, 0], [512, 140, 4], [598, 226, 0], [650, 124, 5]];
const stonesArt = (() => {
  let b = `<defs>${fade('rv-w', [0, '#2f6f78'], [0.5, '#1c4a5c'], [1, '#12263c'])}${fade('rv-s', [0, '#8fa09c'], [1, '#4a5a62'])}</defs><rect width="720" height="330" fill="url(#rv-w)"/>`;
  b += `<path d="M0 0H720V54Q540 86 360 60T0 70Z" fill="#1a3038"/><path d="M0 70Q180 34 360 60T720 54" fill="none" stroke="#a8d8b8" stroke-width="3" opacity=".6"/><path d="M0 330H720V284Q540 262 360 288T0 276Z" fill="#12202a"/><path d="M0 276Q180 314 360 288T720 284" fill="none" stroke="#a8d8b8" stroke-width="3" opacity=".6"/>`;
  for (let i = 0; i < 14; i++) b += `<path d="M${(i * 137) % 690 + 4} ${90 + (i * 53) % 170}q22 -7 ${40 + (i % 3) * 16} 0" fill="none" stroke="${i % 3 ? '#5fa098' : '#dff2e0'}" stroke-width="2.600" opacity="${i % 3 ? 0.55 : 0.4}" stroke-linecap="round"/>`;
  let glow = '';
  STONES.forEach(([x, y, n], i) => {
    const rx = 46 + (i % 3) * 5, ry = 30 + (i % 2) * 5;
    b += `<g data-key="s${i + 1}"><ellipse cx="${x}" cy="${y + 13}" rx="${rx + 5}" ry="${ry}" fill="#0a1424" opacity=".7"/><ellipse cx="${x}" cy="${y + 8}" rx="${rx}" ry="${ry}" fill="#2a3642"/>`
      + `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#rv-s)"/><path d="M${x - rx + 2} ${y - 4}A${rx} ${ry} 0 0 1 ${x + rx - 2} ${y - 4}" fill="none" stroke="#e6f4dc" stroke-width="3" opacity=".75"/><path d="M${x - rx * .3} ${y + ry * .4}l${rx * .3} -${ry * .3}l${rx * .22} ${ry * .1}" fill="none" stroke="#33424c" stroke-width="2.600" opacity=".7"/>`
      + `<g class="hit-show"><ellipse cx="${x}" cy="${y}" rx="${rx - 6}" ry="${ry - 6}" fill="none" stroke="#ffe08a" stroke-width="4"/>`
      + GL('paw', x - 15, y - 15, 30, '#ffe08a') + `</g></g>`;
    if (n) glow += `<circle cx="${x}" cy="${y}" r="24" fill="#7fe8ff" opacity=".22"/>` + W(x, y + 13, String(n), { size: 36, fill: '#c9f7ff', face: 'num', weight: 700 });
  });
  return { w: 720, h: 330, body: b, glow };
})();
const SAFE = STONES.map((s, i) => [s[2], 's' + (i + 1)]).filter(x => x[0]).sort((a, b2) => a[0] - b2[0]).map(x => x[1]);

/* ---- what stands on the path ---- */
function trailcamBody() {
  const shot = (x, y, rot) => `<g transform="rotate(${rot} ${x + 33} ${y + 27})">${ART.paper(x, y, 66, 54, { fill: '#f3ecd8' })}<rect x="${x + 7}" y="${y + 6}" width="52" height="34" fill="#1f4a48"/><circle cx="${x + 38}" cy="${y + 17}" r="9" fill="#9fc8a0" opacity=".55"/><path d="M${x + 7} ${y + 30}h52v10h-52z" fill="#33302f"/><path d="M${x + 45} ${y + 6}v25" stroke="#2a1a22" stroke-width="6"/></g>`;
  let b = `<defs>${across('tc-p', [0, '#3a2430'], [0.6, '#6d4336'], [1, '#a87c5c'])}${fade('tc-c', [0, '#6a8a80'], [1, '#22383c'])}</defs>` + side(rect(86, 14, 17, 186), 5, 0, '#e8c08c') + face(rect(86, 14, 17, 186), 'url(#tc-p)');
  b += slab(rect(58, 8, 72, 54), 5, -5, '#c4e4cc', 'url(#tc-c)') + inkline('M52 60l-10 8M136 60l12 6', '#0c1a24', 5) + `<circle cx="94" cy="36" r="17" fill="#0c1a24"/><circle cx="94" cy="36" r="12" fill="#1c3a5c"/><path d="M86 32a9 9 0 0 1 8 -6" fill="none" stroke="#dff2ff" stroke-width="3" stroke-linecap="round"/><circle cx="66" cy="16" r="3.400" fill="#ff8b74"/><path d="M50 74H140" stroke="#0c1a24" stroke-width="4"/>`;
  return b + shot(18, 84, -7) + shot(106, 92, 6);
}
function packBody(open) {
  let b = `<defs>${fade('pk-a', [0, '#7a8a4c'], [0.5, '#4d5c36'], [1, '#222e26'])}${fade('pk-f', [0, '#94a45c'], [1, '#56663a'])}</defs>` + shade(74, 121, 70, 8);
  b += `<path d="M44 34Q74 -2 100 34" fill="none" stroke="#1a2018" stroke-width="7"/><path d="M46 30Q74 -4 97 29" fill="none" stroke="#c4d48c" stroke-width="2"/>`;
  b += `<path d="M18 112Q8 34 70 26Q134 20 130 104L122 118Q74 130 24 118Z" fill="#c4d48c"/><path d="M22 112Q12 38 71 30Q129 26 126 104L119 118Q74 128 28 118Z" fill="url(#pk-a)"/>` + slab(rect(36, 18, 78, 19), 0, -4, '#e8b07c', '#a3563c') + inkline('M52 14V40M98 14V40', '#3a1d18', 5);
  if (!open) {
    b += slab([[30, 62], [118, 62], [116, 108], [32, 108]], 0, -4, '#d4e49c', 'url(#pk-f)') + inkline('M36 68H112V102H36Z', '#c4d48c', 1.600, 'stroke-dasharray="5 4" opacity=".7"');
    [0, 1, 2, 3, 4, 5].forEach(i => b += slab(rect(41 + i * 11.600, 74, 8.400, 24), -1, -1.500, '#fff0cb', I.brass));
  } else {
    b += `<path d="M30 66H118L108 36H40Z" fill="#1a2018"/><path d="M40 36H108" stroke="#c4d48c" stroke-width="3"/><circle cx="131" cy="96" r="34" fill="#8fd0ff" opacity=".28"/>` + slab(rect(118, 80, 25, 34), -2, -3, '#dff2ff', '#3d8fd0') + `<path d="M124 80q6 -12 13 0" fill="none" stroke="#c9a24a" stroke-width="3"/><path d="M116 114h29" stroke="#c9a24a" stroke-width="5"/>` + slab([[48, 44], [82, 40], [86, 64], [52, 66]], -1, -2, '#fff', '#f0e4c0');
  }
  return b;
}
function stonesScene() {
  const at = [[420, 702], [518, 678], [616, 704], [714, 680], [812, 706], [910, 682], [1008, 704], [1106, 680]];
  return at.map(([x, y], i) => `<ellipse cx="${x}" cy="${y + 7}" rx="52" ry="17" fill="#0a1424" opacity=".65"/><ellipse cx="${x}" cy="${y}" rx="44" ry="19" fill="#26343f"/><ellipse cx="${x}" cy="${y - 7}" rx="44" ry="17" fill="#73868a"/>`
    + `<path d="M${x - 43} ${y - 9}A44 17 0 0 1 ${x + 43} ${y - 9}" fill="none" stroke="#e6f4dc" stroke-width="3" opacity=".8"/><path d="M${x - 14 + (i % 3) * 7} ${y - 2}l12 -6l9 2" fill="none" stroke="#33424c" stroke-width="2.200"/><path d="M${x - 58} ${y + 11}q18 7 36 6M${x + 26} ${y + 16}q20 0 34 -7" fill="none" stroke="#dff2e0" stroke-width="2.200" opacity=".55" stroke-linecap="round"/>`).join('');
}
function gateboxBody(open) {
  let b = `<defs>${fade('gb-a', [0, '#7a94a0'], [1, '#2a3a48'])}</defs>` + slab(rect(8, 6, 70, 62), 5, -5, '#dcecec', 'url(#gb-a)') + dots([[14, 12], [72, 12], [14, 62], [72, 62]], 2, '#12202c');
  [0, 1, 2, 3].forEach(i => b += `<rect x="${14 + i * 15}" y="20" width="12.500" height="30" rx="1.500" fill="${open ? '#b8ffc4' : '#0c1420'}"/><path d="M${14 + i * 15} 50h12.500v-30" fill="none" stroke="#dcecec" stroke-width="1.400" opacity=".7"/>`);
  return b;
}
function gateWinchBody(solved) {
  const w = (x) => `<circle cx="${x + 3}" cy="50" r="28" fill="#0c0612" opacity=".5"/><circle cx="${x}" cy="46" r="28" fill="#d9b487"/><circle cx="${x + 1}" cy="47.500" r="26" fill="#4a2f2c"/>`
    + [0, 60, 120].map(a => `<path d="M${x - 33} 46h66" stroke="#8a5f42" stroke-width="7" stroke-linecap="round" transform="rotate(${a + (solved ? 30 : 0)} ${x} 46)"/><path d="M${x - 33} 44h66" stroke="#f0d0a0" stroke-width="1.800" transform="rotate(${a + (solved ? 30 : 0)} ${x} 46)"/>`).join('') + `<circle cx="${x}" cy="46" r="9" fill="#8fa4b0"/><circle cx="${x - 2.500}" cy="43.500" r="3" fill="#fff" opacity=".8"/>`;
  // let go, the beam stands on its end
  return (solved ? slab([[-74, 40], [-54, 40], [-46, 310], [-66, 310]], 5, 0, '#f0d0a0', '#6d4336') : '') + w(34) + w(206);
}

/* the order each winch hauls its ropes in — which is cut into the post beside the other one */
const HAUL = { 'gate-near':['frog', 'leaf', 'bird', 'frog', 'snake'], 'gate-far':['sun', 'fish', 'moon', 'sun', 'beetle'] };

const POS3 = {
  trailcam: { x: 5.5,  y: 44,   w: 12,   h: 23 },
  tree:     { x: 18,   y: 47.5, w: 6.2,  h: 15 },
  pack:     { x: 36,   y: 80,   w: 9.4,  h: 14.5 },
  stones:   { x: 23,   y: 72,   w: 50,   h: 10.5 },
  gatebox:  { x: 41.4, y: 27.2, w: 5.2,  h: 8.2 },
  gate:     { x: 43.5, y: 15,   w: 15,   h: 10.5 },
};

const ROOM3 = {
  id:'jungle', name:'Room 3 — The Jungle Path', floor:'#0f2029', scene:'jungle', fx:'fireflies',
  relays:[{el:'rl-jungle',mode:'pulse',period:4.2}],
  wrongVfx:'shadow',
  intro:"The canopy closes overhead. Something large keeps pace with you, always just out of sight.",
  objective:"Follow the antenna cable through the interior. A ranger worked this trail once, and left it the way a careful man leaves things. <b>Keep quiet.</b>",
  entryBeat:"Ten steps in, you find one of the operator's boots. Just the one. It has been placed, neatly, in the exact center of the path — facing back the way you came.",
  entrySound:'twig',
  completeText:"You cross the rope bridge at a dead sprint and cut the lines behind you. Below the cliffs lies a hidden cove — and stacked on the sand, under a tarp, materials for a raft. The operator planned an escape. You're going to finish it.",
  chain:"The trail camera took the same clearing twice, and in the second frame the mushroom, the vine and the nest are gone; the pack's six tabs are those six things, so the three still standing stay up — cairn, flower, branch — and the others go down → in the pack are a blue-glass lantern and a card with four holes and one corner cut off → the lantern shows the numbers painted on five of the eight river stones, and they are stepped on in that order → on the old tree are sixteen carvings and a nail; with the card's cut corner laid over the nail, the four holes show snake, frog, moon, fish, top to bottom, which the box on the gate takes → the beam behind it has a winch at each end, and the post by each winch shows the other one's ropes in order, from where the beam rests upwards: the near winch hauls "+HAUL['gate-near'].join(', ')+", the far winch "+HAUL['gate-far'].join(', ')+", one rope each and both at the same moment.",
  objects:[
    { id:'trailcam', icon:'📷', name:'Trail Camera', pos:POS3.trailcam,
      desc:"A ranger's camera, lashed to a post and aimed at the same patch of ground. Its last two frames are still pinned underneath.",
      figure:ART.svg(trailArt.w, trailArt.h, trailArt.body),
      sprite:ART.sprite(POS3.trailcam, 190, 200, trailcamBody()) },
    { id:'pack', icon:'🎒', name:"Ranger's Pack", pos:POS3.pack,
      desc:"Left against a root, buckled, with a row of six brass tabs for a catch.",
      sprite:st=>ART.sprite(POS3.pack, 150, 130, packBody(st.solved)),
      puzzle:{ type:'toggle', made:'canvas', opens:'catch', feel:'leather', from:['trailcam'],
        keys:{glyphs:TRAIL_THINGS}, start:TRAIL_THINGS, answer:STILL_THERE, tryLabel:'Try the catch',
        hints:[
          "Six tabs, six little pictures — and every one of those six things is in the trail camera's photographs.",
          "The two frames are not the same. The tabs all start up, which is the first frame. Make them match the second.",
          "The mushroom, the vine and the nest are gone: those three down. Cairn, flower and branch stay up."
        ],
        solvedText:"The catch gives. On top of everything else in the pack: a lantern with a blue glass, and a card with four holes cut in it.",
        inside:{ name:'From the pack', figure:packInside } } },
    { id:'stones', icon:'🪨', name:'River Crossing', pos:POS3.stones,
      desc:"Eight stones across black water that is moving faster than it looks. It is too dark down here to tell one from another.",
      sprite:stonesScene(),
      puzzle:{ type:'press', opens:'water', feel:'water', from:['pack'], slots:5, answer:SAFE,
        gm:'the 1st, 3rd, 4th, 6th and 8th stones from the left, in that order',
        figure:ART.svg(stonesArt.w, stonesArt.h, stonesArt.body),
        lens:{ needs:'pack', hidden:stonesArt.glow, r:74, dark:.66 },
        hints:[
          "Five steps, and nothing you can see by. You need a light — and the ranger carried one.",
          "With the lantern from the pack, move it slowly across the water. He painted the stones he trusted, and the paint only shows in that light.",
          "Five stones are numbered. Step on them in order, 1 to 5: the first, third, fourth, sixth and eighth from the left."
        ],
        solvedText:"Five stones, five steps, and the far bank. Behind you the water closes over the other three as if they had never been there.",
        solveBeat:"Half way over, the lantern shows something else painted on the far bank, in the same hand: an arrow, and under it the word RUN.",
        beatSound:'it' } },
    { id:'tree', icon:'🌳', name:'The Carved Tree', pos:POS3.tree,
      desc:"Sixteen carvings in a square, cut deep and a long time ago. A newer nail has been driven in at one corner.",
      figure:ART.svg(treeArt.w, treeArt.h, treeArt.body),
      sprite:ART.sprite(POS3.tree, treeArt.w, treeArt.h, treePanel),
      tool:{ type:'turn', needs:'pack', cx:GX + CELL * 2, cy:GY + CELL * 2, start:0,
             overlay:cutCard(GX, GY, CELL * 4, 0) } },
    { id:'gatebox', icon:'🔐', name:'Gate Box', pos:POS3.gatebox, hiddenUntil:'stones',
      desc:"An iron box bolted to the gatepost, with four small windows and a carving in each.",
      sprite:st=>ART.sprite(POS3.gatebox, 84, 74, gateboxBody(st.solved)),
      puzzle:{ type:'combo', made:'steel', opens:'catch', from:['tree','pack'],
        wheels:4, faces:{glyphs:['leaf','snake','bird','frog','moon','sun','beetle','fish']}, answer:SHOWING,
        hints:[
          "Four windows, and the pictures in them are the same carvings that are on the old tree back across the river.",
          "The card from the pack is the same size as that square of carvings, and the tree has a nail in one corner where the card has a corner missing.",
          "With the cut corner over the nail, the holes show snake, frog, moon and fish, reading down."
        ],
        solvedText:"Four carvings line up and a pin drops inside the post. The gate is unlocked — but the beam across it has not moved." } },
    { id:'gate', icon:'🌉', name:'Gorge Gate', pos:POS3.gate, hiddenUntil:'gatebox', onSolve:{el:'art-beam',op:0},
      desc:"A counterweight beam bars the bridge. There is a winch at each end of the platform with a carved post beside it, and one winch on its own lifts nothing.",
      sprite:st=>ART.sprite(POS3.gate, 240, 92, gateWinchBody(st.solved)),
      puzzle:{ type:'pair', opens:'gate', ends:[{ id:'gate-near', label:'Near winch' }, { id:'gate-far', label:'Far winch' }],
        ropes:{ 'gate-near':['leaf', 'snake', 'bird', 'frog'], 'gate-far':['moon', 'sun', 'beetle', 'fish'] }, haul:HAUL,
        gm:`five heaves, both winches at the same moment — near: ${HAUL['gate-near'].join(', ')}; far: ${HAUL['gate-far'].join(', ')}`,
        hints:[
          "Four ropes on your winch, and five pictures cut into the post beside it — and not one of them the same. Ask whoever is at the other winch what is on their ropes.",
          "Each post is the order for the other winch. Start at the bottom, where the beam is resting: the collar is round the next picture. Tell each other what yours shows, then haul at the same moment.",
          `The near winch hauls ${HAUL['gate-near'].join(', ')}. The far winch hauls ${HAUL['gate-far'].join(', ')}. One rope each, together, five times.`
        ],
        solvedText:"The beam lifts a foot, then two, then swings clear — and at that exact moment the undergrowth behind you erupts. You don't look. You run, boots hammering the planks, the whole bridge bucking under something that steps onto it behind you." } },
  ]
};

/* ============================================================
   ROOM 4 — THE ESCAPE RAFT
   The operator photographed his raft as he built it and wrote a number on
   every print; in the order he took them, the numbers open the flare locker.
   The same prints show how the logs lie. The locker holds a tide card with
   three seas on it, one for each kind of moon — and tonight's moon is over
   the western head. Then the flares, and the oldest signal there is.
   ============================================================ */

/* five logs, by length. The raft is lashed in this order, left to right. */
const LOGS = { a: 150, b: 110, c: 170, d: 90, e: 130 };
const LASHED = ['e', 'c', 'd', 'a', 'b'];
function logShape(x, base, len, w) {
  const y = base - len, k = w * .3, g = Math.max(1.3, w * .07);
  return `<path d="M${x} ${y + k}V${base - w * .2}Q${x + w / 2} ${base + w * .2} ${x + w} ${base - w * .2}V${y + k}Z" fill="#7d5238"/><path d="M${x} ${y + k}V${base - w * .2}Q${x + w * .12} ${base - w * .06} ${x + w * .28} ${base - w * .02}V${y + k}Z" fill="#d9a06c"/>`
    + `<path d="M${x + w * .5} ${y + w * .9}v${n1(len * .3)}M${x + w * .76} ${y + w * .7}v${n1(len * .52)}M${x + w * .54} ${n1(base - len * .32)}v${n1(len * .18)}" stroke="#472821" stroke-width="${n1(g)}" stroke-linecap="round"/>`
    + `<ellipse cx="${x + w / 2}" cy="${y + k}" rx="${w / 2}" ry="${k}" fill="#f0cf9c"/><ellipse cx="${x + w / 2}" cy="${y + k}" rx="${n1(w * .27)}" ry="${n1(w * .15)}" fill="none" stroke="#a5714f" stroke-width="${n1(g)}"/>`;
}
/** The raft at one stage of the build, drawn into a 190x120 picture. */
function raftStage(stage) {
  let b = `<rect width="190" height="120" fill="#41658e"/><path d="M0 34H190V62H0Z" fill="#7f9fb0"/><rect y="58" width="190" height="26" fill="#24406a"/><path d="M12 66h40M80 70h50M140 64h34" stroke="#9fc4d8" stroke-width="2" opacity=".7"/><rect y="80" width="190" height="40" fill="#8a5f52"/><path d="M0 80q48 -8 95 0t95 0" fill="none" stroke="#f4ece0" stroke-width="2.5" opacity=".8"/>`;
  const base = 106, w = 15;
  if (stage === 1) {
    // loose, any old how
    [['b', 22, -24], ['d', 58, 12], ['a', 92, -6], ['e', 128, 28], ['c', 160, -14]].forEach(([id, x, r]) =>
      b += `<g transform="rotate(${r} ${x + w / 2} ${base - 20})">${logShape(x, base, LOGS[id] * .42, w)}</g>`);
    return b;
  }
  LASHED.forEach((id, i) => b += logShape(52 + i * (w + 3), base, LOGS[id] * .42, w));
  b += `<path d="M48 ${base - 10}h96M48 ${base - 30}h96" stroke="#fff0cb" stroke-width="3"/>`;
  if (stage >= 3) b += `<rect x="50" y="${base - 26}" width="92" height="13" fill="#c98f5c"/><path d="M50 ${base - 25}h92" stroke="#ffdcae" stroke-width="2.4"/><path d="M73 ${base - 26}v13M96 ${base - 26}v13M119 ${base - 26}v13" stroke="#472821" stroke-width="1.6"/>`;
  if (stage >= 4) b += `<path d="M96 ${base - 20}V10" stroke="#472821" stroke-width="6" stroke-linecap="round"/><path d="M94.500 ${base - 20}V11" stroke="#f0b27c" stroke-width="1.800"/><circle cx="96" cy="${base - 20}" r="5" fill="#472821"/>`;
  if (stage >= 5) b += `<path d="M99 14L150 62H99Z" fill="#c9b496"/><path d="M99 14L134 62H99Z" fill="#fff0cb"/>`;
  return b;
}
const SHOTS = [[4, '3'], [1, '6'], [5, '5'], [2, '1'], [3, '8']];      // as pinned: [stage, number on it]
const BUILD_CODE = SHOTS.slice().sort((x, y) => x[0] - y[0]).map(x => x[1]).join('');
const photosArt = { w: 720, h: 440, body: (() => {
  let b = `<defs>${fade('ph-b', [0, '#8a5a40'], [1, '#4a2c2c'])}</defs>` + slab(rect(12, 12, 700, 420), -7, -7, '#ffc890', 'url(#ph-b)') + planks(12, 12, 700, 420, { n: 5, lie: true, joints: 5, seed: 4, seam: '#24110d', sw: 3.5, nail: 3 });
  const at = [[34, 26, -4], [264, 18, 3], [494, 30, -2], [146, 228, 5], [392, 224, -5]];
  SHOTS.forEach(([stage, num], i) => {
    const [x, y, r] = at[i];
    b += `<g transform="rotate(${r} ${x + 105} ${y + 90})"><rect x="${x + 5}" y="${y + 8}" width="210" height="182" fill="#1a0f16" opacity=".5"/><rect x="${x}" y="${y}" width="210" height="182" fill="#f7f0dc"/><path d="M${x} ${y + 180.5}H${x + 210}" stroke="#c4b38c" stroke-width="3"/>`
      + ART.inset(x + 10, y + 10, 190, 120, 190, 120, raftStage(stage), { clip: true })
      + W(x + 178, y + 170, num, { size: 44, face: 'hand', fill: '#1d2a4a', weight: 700 }) + ART.pin(x + 105, y + 4) + `</g>`;
  });
  return b;
})() };

/* the moon, three ways. One drawing for the sky and for the card, so the match is there to see. */
function moonShape(phase, cx, cy, r, fill) {
  if (phase === 'full') return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;
  const lit = phase === 'half'
    ? `M${cx} ${cy - r}A${r} ${r} 0 0 0 ${cx} ${cy + r}Z`
    : `M${cx} ${cy - r}A${r} ${r} 0 0 0 ${cx} ${cy + r}A${(r * .7).toFixed(1)} ${r} 0 0 1 ${cx} ${cy - r}Z`;
  return `<g transform="rotate(-24 ${cx} ${cy})"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${fill}" stroke-width="${Math.max(1.2, r * .07).toFixed(1)}" opacity=".5"/>`
    + `<path d="${lit}" fill="${fill}"/></g>`;
}
const TONIGHT = 'crescent';
const skyArt = { w: 128, h: 128, body: moonShape(TONIGHT, 64, 64, 42, '#fdf3d0') };
const moonFig = ART.svg(420, 380, (() => {
  let b = `<defs><clipPath id="mn-c"><circle cx="210" cy="190" r="188"/></clipPath>${fade('mn-s', [0, '#0a1230'], [0.6, '#1c3464'], [1, '#41658e'])}${glow('mn-g', '#f4e9c8', 0.45)}</defs><g clip-path="url(#mn-c)"><rect width="420" height="380" fill="url(#mn-s)"/>${stars(46, 20, 0, 380, 260, 9)}<circle cx="210" cy="172" r="190" fill="url(#mn-g)"/>`;
  b += moonShape(TONIGHT, 210, 172, 96, '#fdf3d0');
  const head = [[0, 330], [60, 296], [110, 306], [150, 288], [214, 316], [262, 310], [300, 336], [420, 356]];      // the western head, under it
  return b + side([...head, [420, 380], [0, 380]], 0, -4, '#8fa9d0') + face([...head, [420, 380], [0, 380]], '#101a34') + crowns([[0, 326], [60, 292], [110, 302], [150, 284]], 10, '#0d1429', 5, 340) + '</g>';
})());

/* the tide card: the sea against the hours, three times over — one sea for each moon —
   and the reef standing in it. Every sea tops the reef for half an hour either side of its peak. */
const TIDES = [
  { moon: 'half',     at: 3.5, w: 2.4, ink: '#2f7d6a' },
  { moon: 'crescent', at: 6,   w: 1.9, ink: '#1f4f8f' },
  { moon: 'full',     at: 8.5, w: 1.5, ink: '#7a3a6a' },
];
const LOW_U = .08, REEF_U = .62;
function tideU(c, t) {
  const d = Math.abs(t - c.at);
  if (d >= c.w) return LOW_U;
  const amp = (REEF_U - LOW_U) / Math.cos(Math.PI * .5 / (2 * c.w)) ** 2;
  return LOW_U + amp * Math.cos(Math.PI * d / (2 * c.w)) ** 2;
}
const clockAt = t => `${Math.floor(t + 1e-9)}:${String(Math.round(((t + 1e-9) % 1) * 60)).padStart(2, '0')}`;
const HIGH = TIDES.find(c => c.moon === TONIGHT);
const TIDE_AT = clockAt(HIGH.at), TIDE_OPEN = [clockAt(HIGH.at - .5 - 5 / 60), clockAt(HIGH.at + .5 + 5 / 60)];
const tideArt = { w: 720, h: 400, body: (() => {
  const X = t => 130 + (t - 2) * 70, Y = u => 318 - u * 262, reef = Y(REEF_U);
  let b = ART.paper(8, 8, 704, 384);
  for (let t = 2; t <= 10; t += .5) {
    b += `<path d="M${X(t)} 40V318" stroke="${I.inkSoft}" stroke-width="${t % 1 ? 1 : 1.8}" opacity="${t % 1 ? .28 : .55}"/>`;
    if (t % 1 === 0) b += W(X(t), 356, String(t), { size: 27, face: 'num', weight: 700 });
  }
  // the three seas
  b += `<rect x="${X(2)}" y="${Y(LOW_U).toFixed(1)}" width="${X(10) - X(2)}" height="${(318 - Y(LOW_U)).toFixed(1)}" fill="#3d6f9a" opacity=".3"/>`;
  TIDES.forEach(c => {
    const t0 = Math.max(2, c.at - c.w), t1 = Math.min(10, c.at + c.w);
    let d = '';
    for (let i = 0, n = Math.round((t1 - t0) / .05); i <= n; i++) { const t = t0 + (t1 - t0) * i / n; d += `${d ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(tideU(c, t)).toFixed(1)}`; }
    b += `<path d="${d}L${X(t1).toFixed(1)} ${Y(LOW_U).toFixed(1)}L${X(t0).toFixed(1)} ${Y(LOW_U).toFixed(1)}Z" fill="${c.ink}" opacity=".14"/><path d="${d}" fill="none" stroke="${c.ink}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    b += moonShape(c.moon, X(c.at), Y(tideU(c, c.at)) - 36, 18, c.ink);
  });
  b += `<path d="M96 318H694" stroke="${I.ink}" stroke-width="3"/><path d="M${X(2)} 40V318" stroke="${I.ink}" stroke-width="3"/>`;
  // the reef, in section, and the line of its top carried across
  b += `<path d="M58 318l8 -62l14 -20l2 -52l16 -12V${reef.toFixed(1)}H128V318Z" fill="#33466e"/><path d="M58 318l8 -62l14 -20l2 -52l16 -12V${reef.toFixed(1)}H128" fill="none" stroke="#8fa9d0" stroke-width="3" stroke-linejoin="round"/>`;
  b += `<path d="M84 250l10 -8M70 292l12 -6M104 214l12 -10M100 286l14 -4" stroke="#16223f" stroke-width="2.4" opacity=".7"/>`;
  b += `<path d="M98 ${reef.toFixed(1)}H692" stroke="#7a2a1e" stroke-width="3.5" stroke-dasharray="12 8"/>`;
  // she floats over it, or she does not
  const raft = (x, y) => `<path d="M${x - 22} ${y}h44l-6 10h-32z" fill="#7d5238"/><path d="M${x - 22} ${y}h44" stroke="#472821" stroke-width="3"/><path d="M${x} ${y}v-28l20 23z" fill="#fff8e4" stroke="#472821" stroke-width="2" stroke-linejoin="round"/>`;
  b += `<path d="M40 ${reef - 22}q9 -6 18 0t18 0t18 0t18 0" fill="none" stroke="#1f4f8f" stroke-width="2.5" opacity=".7"/>`;
  b += raft(84, reef - 30) + GL('tick', 30, reef - 62, 28, '#2f7d45');
  return b;
})() };

/* a piece torn off the code chart from the station wall, kept in the lid of the flare locker */
const STRIP = ['O', 'P', 'Q', 'R', 'S', 'T'];
const stripArt = { w: 600, h: 150, body: (() => {
  const torn = 'M22 8L584 12L590 30L578 48L592 70L580 92L594 116L582 142L16 140L26 118L12 96L24 72L10 50L22 30Z';
  let b = `<path d="${torn}" fill="#000" opacity=".28" transform="translate(3 4)"/><path d="${torn}" fill="#e7dcc0" stroke="${I.paperDark}" stroke-width="1.5"/>`;
  STRIP.forEach((ch, i) => {
    const x = 48 + (i % 3) * 180, y = 52 + Math.floor(i / 3) * 54;
    b += W(x, y + 11, ch, { size: 30 }) + morseMarks(MORSE[ch], x + 40, y, 10, I.ink).svg;
  });
  return b;
})() };
const lockerInside = ART.svg(720, 566, tideArt.body + ART.inset(60, 410, 600, 150, 600, 150, stripArt.body));

function flareArt(long) {
  const y = long ? 34 : 30, h = long ? 72 : 46;
  return `<svg viewBox="0 0 60 ${long ? 110 : 80}" class="glyph" style="width:${long ? 40 : 34}px;height:${long ? 74 : 54}px">`
    + `<rect x="20" y="${y}" width="20" height="${h}" rx="2" fill="#a3382c"/><rect x="20" y="${y}" width="6" height="${h}" fill="#ff8a6a"/><rect x="20" y="${y}" width="20" height="12" fill="#f7e3b4"/><path d="M20 ${y + h - 10}h20" stroke="#5c1a18" stroke-width="3"/>`
    + (long ? `<path d="M30 30V4M18 26L8 8M42 26L52 8" stroke="#ffc46b" stroke-width="5" stroke-linecap="round"/>`
            : `<path d="M30 26V14" stroke="#ffc46b" stroke-width="5" stroke-linecap="round"/>`) + `</svg>`;
}

/* ---- what stands in the cove ---- */
const stick = (x, y, h, spent) => `<rect x="${x}" y="${y}" width="9" height="${h}" fill="${spent ? '#3a2a34' : '#a3382c'}"/><rect x="${x}" y="${y}" width="3" height="${h}" fill="${spent ? '#7a6070' : '#ff8a6a'}"/><rect x="${x}" y="${y}" width="9" height="8" fill="${spent ? '#120c14' : '#f7e3b4'}"/>`;
function lockerBody(open) {
  const top = open ? 38 : 26, h = 106 - top;
  let b = `<defs>${fade('lk-a', [0, '#c4483a'], [0.55, '#8a2c2c'], [1, '#3a141c'])}<clipPath id="lk-c"><rect x="6" y="${top}" width="146" height="${h}"/></clipPath></defs>` + shade(80, 107, 82, 8) + slab(rect(6, top, 146, h), -7, -4, '#ff9f7c', 'url(#lk-a)');
  b += `<g clip-path="url(#lk-c)">${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${-14 + i * 34} 108l22 -30h13l-22 30z" fill="#f0cf9c"/>`).join('')}<path d="M6 96H152V108H6Z" fill="#1a0f16" opacity=".4"/></g>` + inkline(`M6 78H152`, '#5c1a18', 2.600);
  if (!open) {
    b += slab([[2, 8], [156, 8], [156, 27], [2, 27]], -5, -5, '#ffc0a0', '#a3382c') + inkline('M2 27H156', '#5c1a18', 3) + slab(rect(43, 38, 72, 30), -2, -2, '#ffe6a8', I.brass) + dots([[48, 43], [110, 43], [48, 63], [110, 63]], 1.500, '#4a3410');
    [0, 1, 2, 3, 4].forEach(i => b += `<rect x="${53 + i * 10.800}" y="44" width="8.400" height="18" fill="#17100a"/><path d="M${54 + i * 10.800} 53h6.400" stroke="#f7e3b4" stroke-width="2"/>`);
  } else {
    // the lid thrown back: you are looking at the inside of it, standing up behind the box
    b += slab([[16, 2], [142, 2], [152, 34], [6, 34]], 0, -3, '#ff9f7c', '#5c1a1e') + `<path d="M6 34H152V44H6Z" fill="#12080c"/>` + [[30, -8], [44, 5], [58, -3]].map(([x, a]) => `<g transform="rotate(${a} ${x} 40)">${stick(x, 12, 30)}</g>`).join('') + ART.paper(84, 8, 44, 26, { fill: '#f7f0dc' }) + inkline('M89 27Q96 27 100 18Q105 10 110 18Q114 27 122 27', '#1f4f8f', 2);
  }
  return b;
}
/** The raft, finished, with the ends of the logs towards you — and their far ends still as uneven as he cut them. */
const raftFig = ART.svg(640, 460, (() => {
  const S = (d) => 1 - 0.3 * d, X = (x, d) => 320 + (x - 320) * S(d), Y = (d) => 366 - 214 * d * (1 - 0.16 * d), at = (x, d) => [X(x, d), Y(d)], cx = (i) => 160 + i * 80, far = LASHED.map((id) => LOGS[id] / 200);
  const rope = (d, w) => { const c = LASHED.map((_, i) => `${i ? '' : `M${n1(X(cx(0) - 41, d))} ${n1(Y(d) + 2)}`}Q${n1(X(cx(i), d))} ${n1(Y(d) - 22 * S(d))} ${n1(X(cx(i) + 41, d))} ${n1(Y(d) + 2)}`).join(''); return inkline(c, '#2a1622', w + 5) + inkline(c, '#ffe6b8', w, 'stroke-dasharray="9 3"'); };
  let b = `<defs>${across('lash-l', [0, '#f2b98a'], [0.14, '#b8764e'], [0.6, '#74432f'], [1, '#38202c'])}${across('lash-s', [0, '#ffd2b0'], [0.4, '#fff0cb'], [0.72, '#f0c4a0'], [1, '#b98a80'])}${fade('lash-d', [0, '#a4684a'], [1, '#c98c64'])}${glow('lash-g', '#ffc873', 0.85)}<radialGradient id="lash-w"><stop offset="0" stop-color="#27457f"/><stop offset=".55" stop-color="#1d3060" stop-opacity=".9"/><stop offset="1" stop-color="#1d3060" stop-opacity="0"/></radialGradient></defs><ellipse cx="320" cy="402" rx="318" ry="56" fill="url(#lash-w)"/>`;
  b += inkline('M60 398h96M210 424h150M430 416h128M96 420h48M486 392h92', '#5a7fc0', 4, 'stroke-linecap="round" opacity=".8"') + inkline('M250 408h70M372 398h40M140 408h34', '#ffb48c', 3.4, 'stroke-linecap="round" opacity=".85"');
  LASHED.forEach((_, i) => { const x = cx(i), d = far[i], [a, y] = at(x, d), w = 40 * S(d); b += `<path d="M${x - 40} 366L${n1(a - w)} ${n1(y)}A${n1(w)} ${n1(w * 0.42)} 0 0 1 ${n1(a + w)} ${n1(y)}L${x + 40} 366Z" fill="url(#lash-l)"/>` + inkline(`M${n1(X(x + 12, d * 0.72))} ${n1(Y(d * 0.72))}L${n1(X(x + 13, d * 0.96))} ${n1(Y(d * 0.96))}M${n1(X(x - 8, d * 0.84))} ${n1(Y(d * 0.84))}L${n1(X(x - 7, d * 0.95))} ${n1(Y(d * 0.95))}`, '#2c1618', 2.6, 'stroke-linecap="round"'); });
  b += rope(0.43, 5);
  // the deck, from the back of it to the front
  for (let k = 4; k >= 0; k--) { const d0 = 0.09 + k * 0.066, d1 = d0 + 0.06, p = [at(112, d0), at(528, d0), at(528, d1), at(112, d1)]; b += face([p[0], p[1], [p[1][0], p[1][1] + 9], [p[0][0], p[0][1] + 9]], '#4a2828') + slab(p, 0, -2.6, '#ffdcae', 'url(#lash-d)') + dots([[p[0][0] + 14, p[0][1] - 5], [p[1][0] - 14, p[1][1] - 5]], 2, '#2c1618'); }
  // the mast, the stays, and the sail that was on the reef the day you got here
  const foot = Y(0.24);
  b += inkline(`M322 26L${n1(X(470, 0.42))} ${n1(Y(0.42))}M322 26L${n1(X(170, 0.42))} ${n1(Y(0.42))}`, '#1c1020', 2.4) + slab([[314, foot], [330, foot], [326, 16], [318, 16]], -4, 0, '#ffc890', '#4a2820') + inkline('M330 252L528 268', '#4a2820', 9, 'stroke-linecap="round"') + inkline('M330 249L528 265', '#ffc890', 2.6, 'stroke-linecap="round"');
  b += `<path d="M330 34Q462 128 528 262Q430 238 330 246Z" fill="url(#lash-s)"/><path d="M330 34Q462 128 528 262Q500 254 470 249Q430 138 330 34Z" fill="#a07a80" opacity=".6"/>` + inkline('M330 106Q376 112 402 124M330 172Q396 176 446 192', '#a5714f', 2.4, 'opacity=".7"') + face([[352, 172], [398, 178], [392, 216], [350, 212]], '#7a4a72') + inkline('M352 172L398 178L392 216L350 212Z', '#ffe0c0', 2.2, 'stroke-dasharray="6 5"') + face([[420, 212], [452, 217], [450, 238], [418, 235]], '#c8574a') + inkline('M420 212L452 217L450 238L418 235Z', '#ffe0c0', 2.2, 'stroke-dasharray="6 5"') + inkline('M330 34V246', '#fff6e4', 4);
  b += inkline(`M322 26L128 ${n1(Y(0.06))}M322 26L516 ${n1(Y(0.06))}`, '#1c1020', 2.8);
  LASHED.forEach((_, i) => { b += `<circle cx="${cx(i)}" cy="368" r="40" fill="#7a4836"/><circle cx="${cx(i) - 1.5}" cy="366" r="38" fill="#f2cf9c"/><path d="M${cx(i) - 36} 378A38 38 0 0 0 ${cx(i) + 34} 378A46 46 0 0 1 ${cx(i) - 36} 378Z" fill="#c98c64"/><circle cx="${cx(i) - 2}" cy="365" r="25" fill="none" stroke="#c08a5c" stroke-width="3"/><circle cx="${cx(i) - 3}" cy="364" r="12" fill="none" stroke="#c08a5c" stroke-width="3"/>`; });
  // the lamp he left
  return b + rope(0.05, 6) + inkline('M314 146h-34v14', '#1c1020', 3.4) + `<circle cx="280" cy="182" r="120" fill="url(#lash-g)" opacity=".8"/>` + slab(rect(269, 160, 22, 34), -2.5, -3, '#ffe0a0', '#5a3230') + face(rect(273, 166, 14, 22), '#fff2c0');
})());
function raftBody(built) {
  let b = shade(128, 119, 124, 8);
  if (!built) {
    [['a', 14, 10], ['b', 64, -8], ['c', 110, 6], ['d', 160, -12], ['e', 206, 9]].forEach(([id, x, r]) =>
      b += `<ellipse cx="${x + 9}" cy="112" rx="${n1(LOGS[id] * .3)}" ry="5" fill="#12080c" opacity=".45"/><g transform="rotate(${90 + r} ${x + 9} 96)">${logShape(x, 104, LOGS[id] * .58, 18)}</g>`);
    return b;
  }
  LASHED.forEach((id, i) => b += logShape(72 + i * 22, 114, LOGS[id] * .56, 20));
  b += slab(rect(68, 80, 116, 15), -2, -4, '#ffdcae', '#a5714f') + inkline('M97 80v15M126 80v15M155 80v15', '#472821', 2) + inkline('M66 103h120M66 72h120', '#2a1622', 7) + inkline('M66 102h120M66 71h120', '#fff0cb', 4, 'stroke-dasharray="9 3"');
  b += inkline('M127 88V2', '#472821', 8, 'stroke-linecap="round"') + inkline('M124.500 88V3', '#ffc890', 2.200) + `<path d="M132 6Q176 32 194 70H132Z" fill="#b59c86"/><path d="M132 6Q160 34 166 70H132Z" fill="#fff0cb"/><path d="M137 26l12 0M137 46l22 0" stroke="#b59c86" stroke-width="2"/>` + inkline('M127 4L62 84M127 4L188 82', '#1a0f16', 1.600);
  return b;
}
function launchWinchBody(free) {
  let b = `<defs>${fade('lw-a', [0, '#8a5a40'], [1, '#2a1622'])}</defs>` + shade(54, 200, 60, 8) + slab([[40, 60], [52, 60], [32, 200], [14, 200]], -4, 0, '#ffc890', 'url(#lw-a)') + slab([[56, 60], [68, 60], [94, 200], [76, 200]], -4, 0, '#ffc890', 'url(#lw-a)') + slab(rect(20, 148, 68, 11), 0, -4, '#ffc890', '#5a3230');
  [0, 1, 2, 3].forEach(i => { const a = i * 45 + (free ? 20 : 0); b += `<g transform="rotate(${a} 54 62)"><path d="M2 62H106" stroke="#5a3230" stroke-width="8" stroke-linecap="round"/><path d="M3 60H105" stroke="#e8b07c" stroke-width="2.400" stroke-linecap="round"/></g>`; });
  b += `<circle cx="54" cy="62" r="43" fill="#ffc890"/><circle cx="55.500" cy="63.500" r="41.500" fill="#4a2c2c"/><circle cx="54" cy="62" r="36" fill="none" stroke="#c9a07c" stroke-width="7"/><circle cx="54" cy="62" r="36" fill="none" stroke="#6d4336" stroke-width="7" stroke-dasharray="1.800 5"/>`;
  b += ART.clockFace(54, 62, 27, free ? 5 : 12, free ? 30 : 0, { face: '#f7f0dc', ink: '#2a1622', rim: I.brass });
  return b;
}
function rackBody(fired) {
  // nine of them, and you can count them
  let b = shade(66, 134, 64, 7) + [0, 1, 2, 3, 4].map((i) => `<g transform="rotate(${(i - 2) * 6} ${26 + i * 20} 80)">${stick(22 + i * 20, 8 + Math.abs(i - 2) * 3, 74, fired)}</g>`).join('') + [0, 1, 2, 3].map((i) => `<g transform="rotate(${(i - 1.500) * 5} ${36 + i * 20} 84)">${stick(32 + i * 20, 28 + (i % 2) * 3, 60, fired)}</g>`).join('');
  b += `<defs>${fade('rk-a', [0, '#8a5a40'], [1, '#2f1a24'])}</defs>` + slab([[10, 78], [122, 78], [114, 134], [18, 134]], -4, -4, '#ffc890', 'url(#rk-a)') + inkline('M12 96H120M14 114H118', '#24110d', 2.600) + inkline('M30 80L34 134M102 80L98 134', '#ffc890', 1.800, 'opacity=".5"');
  return b;
}

const POS4 = {
  photos:    { x: 26.5, y: 57,   w: 13.2, h: 14.4 },
  moon:      { x: 22.4, y: 7.6,  w: 8,    h: 14.2 },
  locker:    { x: 68,   y: 71.4, w: 9.9,  h: 12.5 },
  raft:      { x: 43,   y: 72.5, w: 16,   h: 14.2 },
  tideclock: { x: 85.2, y: 61,   w: 6.8,  h: 22.6 },
  flares:    { x: 13.4, y: 66.6, w: 8.3,  h: 15.4 },
};

const ROOM4 = {
  id:'raft', name:'Room 4 — The Escape Raft', floor:'#261a2c', scene:'cove', fx:'mist',
  stageFx:'swell',
  relays:[{el:'rl-cove',mode:'pulse',period:3.0}],
  intro:"Dusk. One chance to build, signal, and launch.",
  objective:"The operator staged an escape and never used it. <b>Finish it.</b> The ship's lights are already on the horizon.",
  entryBeat:"Fresh prints circle the raft materials — the same long, dragging prints from the beach where you started. It has been here. It has been waiting to see if you'd make it this far.",
  entrySound:'it',
  completeText:"The raft is rigged, the winch is free, and the tide is going out under you. Nothing holds it to this island now but the hand on the line.",
  chain:`The operator photographed the raft as he built it and wrote a number on each print; put in the order he must have taken them — loose logs, lashed, decked, mast, sail — the numbers read ${BUILD_CODE}, which opens the flare locker → the same prints show how the five logs lie, by their lengths, so the raft goes together to match → the tide card in the locker draws three seas against the hours, each marked with a moon, and the reef as a line across them; tonight's moon is a crescent, and the crescent's sea is over the reef for half an hour either side of ${TIDE_AT}, which the tide clock on the winch is set to → the torn strip in the locker lid is a piece of the code chart, O to T, and nine flares is exactly S, O, S: three short, three long, three short (...---...).`,
  objects:[
    { id:'photos', icon:'🖼️', name:'Pinned Photographs', pos:POS4.photos,
      desc:"Five prints pinned to a board, out of any order, each with a number in the corner in his hand.",
      figure:ART.svg(photosArt.w, photosArt.h, photosArt.body),
      sprite:ART.sprite(POS4.photos, photosArt.w, photosArt.h, photosArt.body, { rot: -3 }) },
    { id:'moon', icon:'🌙', name:"Tonight's Moon", pos:POS4.moon,
      desc:"Low over the western head: a thin, bright sliver, with the rest of the disc only just there.",
      figure:moonFig,
      sprite:ART.sprite(POS4.moon, skyArt.w, skyArt.h, skyArt.body) },
    { id:'locker', icon:'🧨', name:'Flare Locker', pos:POS4.locker,
      desc:"Steel, in emergency stripes, with five numbered wheels on the hasp.",
      sprite:st=>ART.sprite(POS4.locker, 158, 112, lockerBody(st.solved)),
      puzzle:{ type:'combo', opens:'hasp', from:['photos'],
        wheels:5, faces:'0123456789', answer:BUILD_CODE,
        hints:[
          "Five wheels, and five photographs with a number written on each. The numbers are not in a useful order — but the photographs can be.",
          "They are pictures of one raft being built. Put them in the order they must have been taken, from loose logs to a raft under sail, and read the numbers off in that order.",
          `Loose logs, lashed, decked, mast up, sail on: ${BUILD_CODE.split('').join(', ')}.`
        ],
        solvedText:"The hasp comes away. Flares, dry and intact — and under them a tide card for the cove, with a torn strip of paper tucked in the lid.",
        inside:{ name:'From the locker', figure:lockerInside } } },
    { id:'raft', icon:'🪵', name:'Raft Timbers', pos:POS4.raft,
      desc:"Five logs, cut to five lengths on purpose, lying wherever they were dropped.",
      sprite:st=>ART.sprite(POS4.raft, 256, 128, raftBody(st.solved)),
      puzzle:{ type:'tiles', opens:'rope', feel:'log', from:['photos'], cols:5,
        gm:'left to right: middling, longest, shortest, second longest, second shortest',
        pieces:Object.keys(LOGS).map(id=>({ id, w:70, h:210, body:`<rect width="70" height="210" fill="#5a3a3a"/><path d="M4 196q30 -8 62 0M8 150q12 -5 24 0M44 60q10 -4 20 0" stroke="#8a5f52" stroke-width="2.400" fill="none" stroke-linecap="round"/>${logShape(18, 200, LOGS[id], 34)}` })),
        start:['a','b','c','d','e'], answer:LASHED,
        hints:[
          "Tap one log, then another, to swap them. He built this raft once already, and he took pictures.",
          "Every photograph after the first shows the raft lashed up, and the logs are different lengths. Lay these out so the far ends make the same outline.",
          "Left to right: middling, longest, shortest, second longest, second shortest."
        ],
        solvedText:"The lashings bite and the five logs become one thing. The deck goes on; the mast goes up.",
        inside:{ name:'Lashed', figure:raftFig } } },
    { id:'tideclock', icon:'⚙️', name:'Launch Winch', pos:POS4.tideclock, needs:'raft',
      desc:"The winch that pays the raft out over the reef. Its brake is a tide clock: it lets go at the time it is set to, and not before.",
      deadDesc:"A winch with a clock for a brake, and a line that runs down the sand to nothing. There is no raft to launch yet.",
      sprite:st=>ART.sprite(POS4.tideclock, 108, 204, launchWinchBody(st.solved)),
      puzzle:{ type:'clock', made:'wood', opens:'winch', from:['locker','moon'], start:{h:12,m:0}, answer:TIDE_AT, window:TIDE_OPEN, tryLabel:'Release the brake',
        miss:"The brake lets go and the raft slides out — and grounds hard on the reef. You haul her back up the sand.",
        hints:[
          "A clock on a winch wants a time, and the card in the flare locker is all times: the hours along the bottom, and the sea rising and falling across them. Three seas, though, not one.",
          "Each sea on the card has a moon drawn over it, and the dashed line is the top of the reef. Only one of those moons is in the sky tonight.",
          `Tonight's moon is the thin crescent. The crescent's sea is over the reef from half past five to half past six, and highest at six: set the clock to ${TIDE_AT}.`
        ],
        solvedText:"The brake lets go with a heavy CLACK and the line runs free. All that is left is to bring that ship.",
        solveBeat:"From the treeline at the cove's edge, for the first time, you hear it breathe. It is very close now. It has stopped hiding.",
        beatSound:'breath' } },
    { id:'flares', icon:'🔥', name:'Signal Flares', pos:POS4.flares, hiddenUntil:'tideclock',
      desc:"Nine flares in the rack — enough for one message and nothing left over for a second try.",
      sprite:st=>ART.sprite(POS4.flares, 132, 138, rackBody(st.solved)),
      puzzle:{ type:'press', made:'wood', opens:'flare', from:['locker'], repeat:true, slots:9, answer:'...---...',
        keys:[{ id:'.', art:flareArt(false), cap:'short burst' }, { id:'-', art:flareArt(true), cap:'long burn' }],
        echo:{ '.':'·', '-':'–' }, miss:'The flares gutter into the wrong pattern. The ship sails on.',
        hints:[
          "Nine flares, and two ways to fire each one: a short burst or a long burn. Short and long — this island has spoken to you that way before.",
          "The torn strip from the locker lid is a piece of the code chart: a dot is a short burst, a dash is a long burn. Six letters on it. What does anyone send when they need a ship to stop?",
          "S, O, S: three short, three long, three short."
        ],
        solvedText:"" } },
  ]
};

const ROOMS = [ROOM1, ROOM2, ROOM3, ROOM4];

registerScenario({
  id:'eldermoor', locks:{ made:'brass' }, classic:true,
  titleFx:'rain', titleLightning:true,
  story:[
    "The storm took the <em>Eldermoor</em> apart in the dark. You remember cold water, splintered wood, and then sand.",
    "Dawn finds your crew alive on the beach of an island that appears on no chart. Up the ridge, half-swallowed by vines, stands an abandoned radio station — your one hope of calling for rescue and getting off this island.",
    "Work fast. Solve what the island puts in front of you. And if you hear something moving in the treeline… don't stop to look."
  ],
  begin:'Wash ashore', finalButton:'Launch the raft',
  ratings:['Master Navigator','Able Seafarer','Deck Hand','Barely Made It','Rescued After Dark'],
  shareTitle:'escaped the Eldermoor',
  victoryTitle:'The raft is away',
  victoryProse:`Three short. Three long. Three short. The flares hang burning over the cove — and out on the black water, the ship's lights swing toward you. The winch releases, the tide takes the raft, and the island falls away behind you.<br><br>
    On the beach where you started, at the very edge of the flare-light, something tall stands motionless at the waterline, watching you go. It does not follow. It has never needed to follow anyone before.<br><br>
    You don't look away until the island is gone.`,
  gameOverProse:`The sun slips below the horizon. The treeline is very quiet now — the patient kind of quiet.<br><br>The ship's lights are still out there. Barely.`,
  flare:{x:281,y:612,hue:[255,120,90]},
  /* Open sand; a tin hut; wet leaves on every side; a cove with a cliff to answer back. */
  acoustics:[
    {size:.5, tone:2600, pre:.03,  wet:.05},
    {size:.55, tone:4200, pre:.004, wet:.2},
    {size:.9, tone:2300, pre:.02,  wet:.13},
    {size:1.9, tone:2400, pre:.17,  wet:.17}
  ],
  ambience:[
    {surf:.40, wind:.08, drone:.012},
    {drone:.03, hum:.045, wind:.03, surf:.05},
    {wind:.05, drone:.04, rustle:.11, insects:.03},
    {surf:.2, wind:.10, drone:.06, rustle:.03}
  ],
  fx:['mist','drips','fireflies','mist'],
  // s: the sound, w: how likely, at: where it stands (-1 left, 1 right), far: how far off,
  // v: what can be seen of it, if the thing itself is in the room, and on: which thing (an object, or a point)
  // the light in each room that somebody is seen by: what kind (LIGHTS), its colour, and what is heard with it
  strikes:[{k:'bolt',c:[120,136,182],s:'thunder',hit:'clap'},{k:'bolt',c:[140,158,206],s:'thunder',hit:'clap'},{k:'bolt',c:[140,158,206],s:'thunder',hit:'clap'},{k:'bolt',c:[112,128,176],s:'thunder',hit:'clap'}],
  events:[
    [{s:'gull',w:3,far:.55},{s:'wave',w:3,far:.3},{s:'rigging',w:2,at:.35,far:.35},{s:'timber',w:2,at:-.5,far:.4},{s:'buoy',w:1,far:.85},{s:'pebbles',w:1,far:.15}],
    [{s:'crackle',w:3,at:-.25,far:.2,v:'sparks',on:'cables'},{s:'tinping',w:2,far:.35},{s:'shutter',w:2,at:.7,far:.35},{s:'relay',w:2,at:-.4,far:.2},{s:'buzz',w:1,at:0,far:.3,v:'dim'},{s:'gull',w:1,far:.9}],
    [{s:'frog',w:3,far:.45},{s:'twig',w:2,far:.45},{s:'drip',w:2,far:.25},{s:'gurgle',w:2,at:.4,far:.35},{s:'owl',w:1,far:.7},{s:'wings',w:1,far:.3}],
    [{s:'wave',w:3,far:.3},{s:'rope',w:2,at:.3,far:.25},{s:'logs',w:2,at:-.2,far:.25},{s:'splash',w:1,at:.7,far:.5},{s:'shiphorn',w:1,at:.5,far:.85},{s:'leaves',w:2,at:-.8,far:.4}]
  ],
  // shown free of charge when a team has gone quiet for a while
  nudges:[
    "The tide pushes something further up the sand. {it} is still sitting there, unread.",
    "The set hisses, then settles. Your eye keeps going back to {it}.",
    "The canopy shifts. Whatever is out there moves off — and you notice {it} again.",
    "A wave breaks and draws back. {it} has not given up everything it holds."
  ],
  // Three times a game something happens TO the team rather than around
  // them: somebody is seen who is not there in the next flash, a clue they
  // had already settled turns up disturbed, and the lights fail.
  intrusions:{
    keeps:'surf',        // the one thing still to be heard while the lights are out
    squeeze:'The lamp gutters, and goes out. For a few seconds there is nothing but the sea — then it catches again, lower than it was.',
    arrival:'There was somebody up on the cliff, as tall as a mast. The next flash shows you the cliff.',
    midroom:'Behind you, something you had already worked out shifts in the wind. It is not where you left it.'
  },
  finale:'flare',          // what it sounds like to get away
  wrongBeats:WRONG_BEATS, wrongSounds:WRONG_SOUNDS,
  scenes:SCENES, rooms:ROOMS,
  kit:{ tall, flag }        // what its ending is drawn with, too
});
})();
