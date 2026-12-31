/* ============================================================
   SCENARIO: DERELICT — THE PROSPERO (haunted space ship)
   Wake from cryo forty years off course. The crew is gone.
   Something lives in the vents. Reach the escape pod.

   Built on the reset grammar (see PUZZLES.md): locks that look like locks,
   and whatever opens them somewhere else in the room. Each object carries
   its own art into the room as `sprite`; the backdrops below are only the
   place.
   ============================================================ */
(function(){
const SCENES={};

/* ---------- what she is built of, and what lives in the gaps ---------- */
const DARK = '#0a0a16', AMBER = '#ffb35c', LIT = '#a9d2ea', SEAM = '#0c141c';
/** It is mostly length: `p` is where the joints are, `a` the way the hand hangs. The claws come in fours, evenly spaced. */
const claws = (x, y, a, s, c) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})" fill="${c}"><ellipse rx="27" ry="13"/>${[-21, -7, 7, 21].map((k) => `<path d="M${k - 5.5} 2Q${k * 1.2 - 8} 26 ${k * 1.42} 62Q${k * 1.2 + 8} 26 ${k + 5.5} 2Z"/>`).join('')}</g>`;
const limb = (p, w, c, a, s) => `<g stroke="${c}" stroke-linecap="round" fill="none">${p.slice(1).map((q, i) => `<path d="M${p[i].join(' ')}L${q.join(' ')}" stroke-width="${(w * (1 - i * 0.17)).toFixed(1)}"/><path d="M${q.join(' ')}h.01" stroke-width="${(w * (1.36 - i * 0.2)).toFixed(1)}"/>`).join('')}</g>` + (s ? claws(...p[p.length - 1], a, s, c) : '');
/** A long smooth head, with nothing on it. */
const blank = (x, y, a, s, c, more = '') => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M-6 -116Q-66 -108 -74 -44Q-78 20 -46 86Q-30 124 -14 132Q2 124 16 86Q46 18 42 -46Q38 -108 -6 -116Z" fill="${c}"/>${more}</g>`;
const icicles = (x0, x1, y, l, seed, c) => { const r = ART.paint.seeded(seed); let d = `M${x0} ${y}`; for (let x = x0; x < x1 - 3;) { const w = Math.min(x1 - x, 6 + r() * 13), h = l * (0.25 + r() * 0.75); x += w; d += `L${(x - w * 0.45).toFixed(1)} ${(y + h).toFixed(1)}L${x.toFixed(1)} ${y}`; } return `<path d="${d}Z" fill="${c}"/>`; };
/** Yellow and black, from (x, y) to the far end. */
const hazard = (x, y, w, h, o = {}) => { const { t = 26, gold = '#d9a53c', ink = '#141a24' } = o, n = Math.ceil(w / t) + 1; let d = ''; for (let i = 0; i < n; i++) { const a = x + i * t - h * 0.5, p = [[a + h, y], [a + h + t / 2, y], [a + t / 2, y + h], [a, y + h]].map(([u, v]) => [Math.max(x, Math.min(x + w, u)), v]); d += ART.paint.line(p) + 'Z'; } return `<path d="M${x} ${y}h${w}v${h}h${-w}Z" fill="${gold}"/><path d="${d}" fill="${ink}"/>`; };
/** What a pane of glass sits in: `p` is the glass, eight corners from the top left; `k` how wide the steel round it is. */
const surround = (p, k, dark, fill, lit, sill) => { const { line, side, dots, inkline } = ART.paint, cx = (p[0][0] + p[1][0]) / 2, cy = (p[2][1] + p[3][1]) / 2, out = p.map(([x, y]) => [x + Math.sign(x - cx) * k, y + Math.sign(y - cy) * k]), hole = `${line(out)}Z${line([...p].reverse())}Z`;
  return side(out, 0, -4, lit) + `<path d="${hole}" fill="${fill}" fill-rule="evenodd"/>` + inkline(line([p[7], p[6], p[5], p[4], p[3], p[2]]), sill, 3.4) + inkline(line([p[7], p[0], p[1], p[2]]), dark, 3.4) + dots(out.map((q, i) => q.map((v, j) => v + (p[i][j] - v) * 0.5)), 3, dark); };
/** All of it, on its feet: (x, y) is the ground under it and `h` how tall, and it is always taller than you thought. */
const stands = (x, y, h, c) => `<g transform="translate(${x} ${y}) scale(${(h / 400).toFixed(3)})">${limb([[-14, -170], [-44, -88], [-26, 0]], 24, c)}${limb([[16, -170], [40, -84], [24, 0]], 24, c)}<path d="M-30 -160Q-56 -240 -44 -286Q0 -312 44 -286Q54 -236 30 -160Q0 -146 -30 -160Z" fill="${c}"/>${limb([[-42, -278], [-104, -190], [-66, -104], [-92, -34]], 19, c, 6, 0.62)}${limb([[42, -278], [96, -196], [70, -112], [100, -44]], 19, c, -6, 0.62)}${blank(2, -332, 4, 0.56, c)}</g>`;
/** A leaf as long as your arm, from where it grows; the half of it towards the light is the lighter. */
const leaf = (x, y, l, a, w, c, lit) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})"><path d="M0 0Q${(l * 0.36).toFixed(1)} ${(-w).toFixed(1)} ${l.toFixed(1)} 0Q${(l * 0.36).toFixed(1)} ${w.toFixed(1)} 0 0Z" fill="${c}"/><path d="M0 0Q${(l * 0.36).toFixed(1)} ${(-w).toFixed(1)} ${l.toFixed(1)} 0Q${(l * 0.4).toFixed(1)} ${(-w * 0.1).toFixed(1)} 0 0Z" fill="${lit}"/></g>`;
const spray = (x, y, n, l, seed, c, lit, o = {}) => { const { from = -168, to = -12, w = 0.17, wide = 5 } = o, r = ART.paint.seeded(seed); return ART.paint.some(n, (i) => { const k = (i * 7) % n, a = from + (to - from) * (k + 0.5) / n + (r() - 0.5) * 12, long = l * (0.62 + r() * 0.5); return leaf(x + (k - n / 2) * wide, y, long, a, long * w, c, lit); }); };

/* ---------- Room 1: The Cryo Bay ---------- */
SCENES.cryobay = () => {
  const { n1, some, seeded, rect, face, side, slab, fade, across, glow, surge, lit, dots, inkline, plates, stars, boards, crowns } = ART.paint, ICE = '#e6f8ff';
  const pane = (x0, y0, x1, y1, k) => [[x0 + k, y0], [x1 - k, y0], [x1, y0 + k], [x1, y1 - k], [x1 - k, y1], [x0 + k, y1], [x0, y1 - k], [x0, y0 + k]], WL = pane(42, 46, 316, 286, 26), WR = pane(690, 36, 1058, 292, 34);
  let b = `<defs>${fade('c-w', [0, '#213a50'], [0.16, '#40657f'], [0.44, '#5587a6'], [0.7, '#355870'], [1, '#1a2c3e'])}${fade('c-s', [0, '#090c28'], [0.55, '#1c1a52'], [1, '#4c2f7c'])}${fade('c-f', [0, '#6fa0bd'], [0.1, '#3a5d78'], [0.5, '#182b3e'], [1, DARK])}${across('c-r', [0, '#1c3042'], [0.24, '#7fb0cc'], [0.5, '#456983'], [1, '#182838'])}${fade('c-sh', [0, '#08101c', 0.6], [0.4, '#08101c', 0], [1, '#08101c', 0.3])}${across('c-sd', [0, '#08101c', 0.6], [0.2, '#08101c', 0], [0.92, '#08101c', 0], [1, '#08101c', 0.4])}${fade('c-ry', [0, '#f0a0e0', 0.3], [0.6, '#d890f0', 0.1], [1, '#d890f0', 0])}${fade('c-hz', [0, '#08101c', 0], [1, '#08101c', 0.55])}`
    + `<radialGradient id="c-p" cx=".66" cy=".3" r=".8"><stop offset="0" stop-color="#fff0cc"/><stop offset=".3" stop-color="#ffb48a"/><stop offset=".62" stop-color="#e0607a"/><stop offset="1" stop-color="#5a2a68"/></radialGradient>${glow('c-ph', '#ff9a8a', 0.6)}${glow('c-i', '#7fe6ff', 0.75)}${glow('c-l', AMBER, 0.8)}<clipPath id="c-wl"><path d="${ART.paint.line(WL)}Z"/></clipPath><clipPath id="c-wr"><path d="${ART.paint.line(WR)}Z"/></clipPath><clipPath id="c-pc"><circle cx="900" cy="214" r="150"/></clipPath></defs>`;
  b += face(rect(-10, 0, 1620, 640), 'url(#c-w)') + plates(-10, 0, 1620, 640, { cols: [0.108, 0.2, 0.42, 0.51, 0.605, 0.672, 0.79, 0.884], rows: [0.07, 0.48, 0.74], seam: SEAM, sw: 3, rivet: 2.1, gap: 19, seed: 4, pale: '#bfe6ff', odd: 0.2, a: 0.85 });
  // the light of a world nobody was meant to pass
  b += `<ellipse cx="880" cy="250" rx="420" ry="330" fill="url(#c-ph)" opacity=".5"/>`;
  const window_ = (p, id, in_) => `<g clip-path="url(#${id})">${in_}</g>`;
  const ring = (d, c, w) => `<g transform="rotate(-17 900 214)">${inkline(d, c, w)}</g>`, half = (r, s) => `M${900 - r} 214A${r} ${n1(r * 0.17)} 0 0 ${s} ${900 + r} 214`;
  b += window_(WR, 'c-wr', face(rect(680, 30, 390, 270), 'url(#c-s)') + stars(70, 690, 36, 368, 250, 12) + `<circle cx="900" cy="214" r="230" fill="url(#c-ph)"/>` + ring(half(252, 1), '#c98a9a', 12) + ring(half(226, 1), '#ffd0b0', 17) + ring(half(204, 1), '#a85a80', 7)
    + `<circle cx="900" cy="214" r="150" fill="url(#c-p)"/><g clip-path="url(#c-pc)"><g transform="rotate(-17 900 214)" fill="none"><path d="M740 150Q900 176 1060 150M740 246Q900 276 1060 246" stroke="#fff0d0" stroke-width="10" opacity=".3"/><path d="M740 178Q900 206 1060 178M740 214Q900 244 1060 214M740 286Q900 318 1060 286" stroke="#a83a6a" stroke-width="15" opacity=".32"/><path d="M740 118Q900 138 1060 118" stroke="#a83a6a" stroke-width="8" opacity=".25"/></g><path d="M750 64H900Q760 130 790 260Q820 350 960 364H750Z" fill="#2a1650" opacity=".5"/><path d="M750 64H850Q720 150 762 280Q790 350 900 364H750Z" fill="#160e38" opacity=".55"/></g>`
    + ring(half(252, 0), '#e8a8a8', 12) + ring(half(226, 0), '#ffe6c8', 17) + ring(half(204, 0), '#c97a94', 7) + `<path d="M700 292L820 30H876L756 292ZM780 292L900 30H914L794 292Z" fill="#dff4ff" opacity=".07"/>`)
    + window_(WL, 'c-wl', face(rect(36, 40, 290, 250), 'url(#c-s)') + `<path d="M36 236Q120 190 190 214T330 170V300H36Z" fill="#7a3a8e" opacity=".3"/><path d="M36 262Q140 226 214 246T330 216V300H36Z" fill="#c9567e" opacity=".26"/>` + stars(80, 44, 46, 272, 236, 31) + `<circle cx="104" cy="104" r="19" fill="#e9d9f2"/><path d="M104 85A19 19 0 0 0 104 123A25 25 0 0 1 104 85Z" fill="#6a4f96"/>`
      + `<g class="lurk" data-at="2">${limb([[196, 300], [246, 236], [298, 204], [272, 128]], 17, DARK, -172, 0.62)}${limb([[176, 300], [122, 240], [60, 208], [92, 136]], 17, DARK, 170, 0.62)}${limb([[210, 300], [262, 286], [300, 262]], 15, DARK, -128, 0.5)}<path d="M132 300Q120 226 162 204H204Q246 226 236 300Z" fill="${DARK}"/>${blank(186, 168, 8, 0.62, DARK, `<path d="M36 -46Q44 18 14 86" fill="none" stroke="#c97ab0" stroke-width="4" opacity=".7"/>`)}</g>`
      + `<path d="M56 286L160 40H196L92 286Z" fill="#dff4ff" opacity=".06"/>`) + [WR, WL].map((p) => surround(p, 15, SEAM, '#3f6480', LIT, '#ffd3b8')).join('');
  b += icicles(700, 1050, 306, 26, 8, ICE) + icicles(700, 1050, 306, 14, 9, '#9fdcf6') + icicles(60, 300, 300, 20, 5, ICE);
  b += `<path d="M704 296H1044L1290 900H560Z" fill="url(#c-ry)"/>`;
  // ribs, and the pipes' own way in and out of the wall
  const rib = (x, w, y1) => slab(rect(x, 0, w, y1), x < 800 ? 4 : -4, 0, x < 800 ? '#ffc9a8' : '#ffc9a8', 'url(#c-r)') + dots([...Array(14)].map((_, i) => [x + w / 2, 24 + i * 46]).filter(([, y]) => y < y1 - 14), 3, SEAM);
  b += rib(-8, 34, 640) + rib(1420, 26, 640) + rib(1134, 14, 640) + rib(1268, 14, 640);
  b += [[342, 1], [630, -1]].map(([x, s]) => face(rect(x + 6, 0, 22, 150), 'url(#c-r)') + slab(rect(x, 146, 34, 122), s * 3, -5, LIT, '#3a5c76') + dots([[x + 8, 156], [x + 26, 156], [x + 8, 258], [x + 26, 258]], 2.8, SEAM)).join('');
  // the ceiling: a duct as wide as a man, and it has been walked in
  b += face(rect(-10, 0, 1620, 22), '#16283a') + inkline('M-10 23H1610', '#7fb4d0', 4) + `<path d="M1086 0H1256V52H1086Z" fill="#1c3246"/><path d="M1086 52H1256" stroke="#8fc4de" stroke-width="3"/>` + [1100, 1140, 1180, 1220].map((x) => inkline(`M${x} 0V52`, SEAM, 3, 'opacity=".5"')).join('');
  b += `<g id="art-vent">${slab(rect(1088, 44, 166, 100), 0, -5, '#ffcfb0', '#4f7896')}${face(rect(1100, 56, 142, 76), DARK)}<g class="lurk" data-at="0">${[1132, 1150, 1168, 1186].map((x, i) => `<path d="M${x - 5} 104Q${x - 6} 128 ${x + (i - 1.5) * 2} 152Q${x + 8} 128 ${x + 6} 104Z" fill="#05080c"/>${inkline(`M${x - 5} 108Q${x - 6} 128 ${x + (i - 1.5) * 2 - 1} 148`, '#7fb4d0', 1.6, 'opacity=".8"')}`).join('')}</g>${inkline('M1100 70H1242M1100 88H1242M1100 106H1242', '#6f9cba', 7)}${inkline('M1100 67H1242M1100 85H1242M1100 103H1242', LIT, 2)}${dots([[1096, 51], [1246, 51], [1246, 138]], 3.4, SEAM)}</g>`;
  b += `<g class="lurk" data-at="1"><path d="M1100 56H1242V132H1100Z" fill="${DARK}"/><g transform="rotate(38 1094 138)">${slab(rect(1088, 132, 166, 14), 0, -4, '#ffcfb0', '#4f7896')}</g>${limb([[1176, 96], [1226, 176], [1306, 208], [1336, 290]], 21, DARK, 8, 0.74)}${inkline('M1184 96L1232 170L1310 200L1343 286', '#ffb090', 2.4, 'opacity=".75" stroke-linecap="round"')}</g>`;
  // it has had the paint off the wall as well: four at a time
  b += [0, 1, 2, 3].map((i) => `<path d="M${1108 + i * 13} ${166 + i * 5}Q${1128 + i * 13} ${214 + i * 5} ${1122 + i * 13} ${280 + i * 6}Q${1136 + i * 13} ${220 + i * 5} ${1112 + i * 13} ${165 + i * 5}Z" fill="#12202e"/><path d="M${1112 + i * 13} ${165 + i * 5}Q${1136 + i * 13} ${220 + i * 5} ${1122 + i * 13} ${280 + i * 6}" fill="none" stroke="#cfeaff" stroke-width="1.6" opacity=".7"/>`).join('');
  // life support, such as it is
  b += slab(rect(984, 326, 134, 70), -3, -4, LIT, '#2c475c') + face(rect(992, 334, 118, 54), '#160f1e') + `<text x="1060" y="356" text-anchor="middle" font-family="var(--font-label)" font-size="12.5" letter-spacing=".6" fill="#ff9a86">LIFE SUPPORT</text><text x="1060" y="376" text-anchor="middle" font-family="var(--font-label)" font-size="12.5" letter-spacing=".6" fill="#ff9a86">RESERVE</text>`;
  // behind the pods: the cold comes in along the top and stays along the bottom
  b += slab(rect(34, 306, 904, 16), 0, -5, LIT, '#2f4d64') + icicles(40, 932, 322, 18, 21, '#bfeaff') + `<ellipse cx="572" cy="470" rx="230" ry="270" fill="url(#c-i)"/>` + face(rect(30, 322, 912, 294), 'url(#c-sh)');
  b += some(6, (i) => face(rect(74 + i * 150, 322, 92, 292), '#0c1826', 'opacity=".55"'));
  b += slab(rect(26, 612, 922, 34), 0, -5, LIT, '#2f4d64') + hazard(26, 622, 922, 18) + face(rect(26, 612, 922, 34), 'url(#c-hz)') + crowns([[40, 617], [110, 610], [190, 616], [270, 609], [360, 616], [430, 611], [500, 617]], 13, ICE, 6, 621) + crowns([[650, 617], [720, 609], [800, 616], [880, 610], [940, 617]], 13, ICE, 7, 621);
  // the way out: one lamp, still on
  b += slab(rect(1438, 262, 164, 384), -5, -5, '#ffd0a0', '#33526a') + face(rect(1446, 270, 156, 376), '#14222f') + hazard(1438, 250, 164, 12, { t: 20 }) + ``;
  // red, and long past its date
  b += slab([[1196, 520], [1222, 520], [1226, 528], [1226, 616], [1192, 616], [1192, 528]], -3, -3, '#ffb08a', '#c8443a') + face(rect(1215, 526, 11, 90), '#8a2436') + slab(rect(1202, 502, 14, 18), -2, -2, '#dff0fa', '#5f8298') + inkline('M1216 508Q1246 512 1240 560', DARK, 5) + face(rect(1192, 550, 34, 24), '#f2e6d0') + inkline('M1184 536H1192M1184 600H1192', '#8fb8cf', 5);
  b += face(rect(-10, 0, 1620, 640), 'url(#c-sd)') + lit('c-l', 1508, 200, 250) + slab(rect(1476, 150, 64, 14), 0, -4, '#ffd9a8', '#5a4a4a') + `<path d="M1484 164H1532V194Q1532 214 1508 214T1484 194Z" fill="#fff0c4"/>` + inkline('M1484 176H1532M1484 192H1532M1496 164V210M1520 164V210', '#6a4436', 3);
  // the deck
  b += face(rect(-10, 640, 1620, 260), 'url(#c-f)') + inkline('M-10 641H1610', '#8fc4de', 3) + boards(640, 900, { n: 13, wide: 2000, vx: 800, vy: 330, seam: SEAM, sw: 3.4, joints: 40, seed: 12, nail: 2.6, a: 0.72 });
  b += `<path d="M708 641H1046L1290 900H560Z" fill="#e090f0" opacity=".12"/><ellipse cx="570" cy="668" rx="270" ry="50" fill="url(#c-i)"/><ellipse cx="1508" cy="664" rx="210" ry="34" fill="url(#c-l)" opacity=".7"/>` + [[640, 706, 120, 14], [760, 742, 62, 7], [300, 762, 96, 10], [1010, 716, 74, 8]].map(([x, y, w, h]) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#1f4a66"/><path d="M${x - w} ${y}A${w} ${h} 0 0 0 ${x + w} ${y}" fill="none" stroke="#a8ecff" stroke-width="2.6"/><path d="M${n1(x - w * 0.5)} ${n1(y - h * 0.25)}h${n1(w * 0.5)}M${n1(x + w * 0.16)} ${n1(y + h * 0.3)}h${n1(w * 0.3)}" stroke="#dff8ff" stroke-width="2.6" opacity=".8"/>`).join('');
  b += [[1050, 600, 74], [1350, 632, 74], [516, 822, 110]].map(([x, y, w]) => `<ellipse cx="${x}" cy="${y + 8}" rx="${w}" ry="8" fill="#060c16" opacity=".55"/>`).join('') + [0, 1, 2, 3].map((i) => inkline(`M${860 + i * 5} ${742 + i * 15}Q${1000 + i * 4} ${764 + i * 15} ${1176 + i * 10} ${728 + i * 13}`, '#07101a', 4.4, 'opacity=".75" stroke-linecap="round"') + inkline(`M${880 + i * 5} ${748 + i * 15}Q${1000 + i * 4} ${766 + i * 15} ${1150 + i * 10} ${736 + i * 13}`, '#9fd0ea', 1.4, 'opacity=".5"')).join('');
  // nearest of all: a helmet like the one outside, and the hose it came off. There is nobody in it
  const front = `<g class="lurk" data-at="3">${limb([[1640, 540], [1530, 640], [1470, 770], [1384, 812]], 44, DARK, 62, 1.5)}${inkline('M1624 526L1512 632L1452 758L1374 796', '#7fb4d0', 3, 'opacity=".8" stroke-linecap="round" stroke-linejoin="round"')}</g>`
    + ART.paint.dusk(`<defs>${fade('c-hm', [0, '#c4dbe8'], [0.5, '#7f9fb8'], [1, '#2f4a60'])}</defs><ellipse cx="236" cy="886" rx="210" ry="14" fill="#040a12" opacity=".6"/>` + [[0, 0], [10, -9], [-4, -18]].map(([x, y]) => inkline(`M${262 + x} ${878 + y}a74 17 0 1 0 148 0a74 17 0 1 0 -148 0`, '#5a2c2c', 15) + inkline(`M${262 + x} ${877 + y}a74 17 0 1 0 148 0a74 17 0 1 0 -148 0`, '#c0623c', 11, 'stroke-dasharray="7 3"')).join('') + inkline('M236 852Q262 842 270 858', '#c0623c', 11)
    + `<g transform="translate(172 806) rotate(-13)">${face([[-76, -18], [-60, -18], [-60, 20], [-76, 20]], '#2f4a60')}<path d="M-66 16A68 68 0 1 1 66 16L54 60H-54Z" fill="url(#c-hm)"/><path d="M-64 20A67 67 0 0 1 24 -64" fill="none" stroke="#f0fbff" stroke-width="4.400" stroke-linecap="round"/><path d="M-46 -8A46 40 0 0 1 50 -8Q52 32 2 33T-46 -8Z" fill="#0d1a26"/><path d="M-37 -12Q-31 -37 2 -39Q25 -38 37 -23L-26 14Q-37 4 -37 -12Z" fill="#2f86a4" opacity=".85"/><path d="M12 -33L4 -14L19 -5L9 14L16 26M4 -14L-14 -8M19 -5L36 -8" fill="none" stroke="#d2f4ff" stroke-width="2.200" stroke-linejoin="round"/>${slab(rect(-60, 58, 120, 17), 0, -4, '#ffd0a0', '#a8583a')}${dots([[-46, 67], [-15, 67], [16, 67], [47, 67]], 3, '#4a2028')}</g>`, 0.8);
  const air = `<defs>${glow('c-vp', '#dff8ff', 0.5)}${glow('c-pl', '#7fe6ff', 0.8)}${glow('c-gl', '#3fe08c', 0.34)}</defs>` + [[548, 634, 88, 22, 0], [604, 640, 74, 18, -1.6], [508, 646, 66, 16, -3.1], [650, 650, 80, 18, -4.4]].map(([x, y, w, h, l]) => `<ellipse class="steam" cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="url(#c-vp)" style="animation-delay:${l}s"/>`).join('')
    + `<circle id="rl-cryobay" cx="570" cy="470" r="150" fill="url(#c-pl)" opacity=".12"/>${surge('cryobay', 1168, 150, 190, 130, '#8fd8ff')}<ellipse class="flick" cx="1050" cy="478" rx="130" ry="110" fill="url(#c-gl)" opacity=".5"/><circle class="slowblink" cx="1004" cy="361" r="4.4" fill="#ff6a54"/>`
    + `<g class="arcflick" style="animation-delay:5s"><path d="M362 112L380 124L370 131L392 146L386 158" stroke="#dff8ff" stroke-width="4" fill="none" stroke-linejoin="round"/></g><g class="arcflick a2" style="animation-delay:9s"><path d="M1260 232L1244 246L1256 254L1238 272" stroke="#dff8ff" stroke-width="3.4" fill="none" stroke-linejoin="round"/></g>`
    + `<g class="bob" style="animation-duration:19s"><g transform="translate(748 104) rotate(24)"><path d="M-19 5A19 19 0 1 1 19 5L15 18H-15Z" fill="#c4d2dc"/><path d="M-12 -3A12 10 0 0 1 13 -3Q13 8 0 8T-12 -3Z" fill="#141d26"/><path d="M-6 -7Q0 -11 7 -7" fill="none" stroke="#7fd4ff" stroke-width="2"/></g></g>`
    + some(9, (i) => `<circle class="sparkle" cx="${110 + (i * 197) % 1300}" cy="${330 + (i * 83) % 300}" r="2.2" fill="#dff8ff" style="animation-delay:${n1(-i * 0.7)}s"/>`) + `<circle class="dripdrop" cx="668" cy="322" r="3.4" fill="#bff0ff" opacity=".7" style="animation-delay:3s"/>`;
  return { back: b, front, air };
};

/* ---------- Room 2: The Bridge ---------- */
SCENES.bridge = () => {
  const { n1, some, rect, face, side, slab, fade, across, glow, surge, lit, dots, inkline, plates, stars, boards } = ART.paint, WARM = '#ffb79c', COOL = '#c8d2ff', INK = '#0b0f26';
  const G = [[240, 50], [1360, 50], [1404, 94], [1404, 404], [1344, 474], [256, 474], [196, 404], [196, 94]], limbY = (x) => 370 + 2400 - Math.sqrt(2400 ** 2 - (x - 800) ** 2), arc = (d) => `M150 ${n1(limbY(150) + d)}A2400 2400 0 0 1 1450 ${n1(limbY(1450) + d)}`;
  let b = `<defs>${fade('d-s', [0, '#060820'], [0.42, '#151a56'], [0.68, '#38297e'], [0.85, '#8d3f88'], [1, '#e87a80'])}${fade('d-w', [0, '#1a2146'], [0.36, '#4a5ba2'], [0.72, '#2d386c'], [1, '#131838'])}${fade('d-f', [0, '#6a68b4'], [0.12, '#3a4284'], [0.55, '#171d42'], [1, DARK])}${fade('d-p', [0, '#fff2d4'], [0.07, '#ffc89c'], [0.32, '#f2727c'], [1, '#6a2a6c'])}${fade('d-c', [0, '#6474bc'], [0.4, '#3d4a88'], [1, '#1c2450'])}${fade('d-t', [0, '#ffb0a0'], [1, '#7a5aa0'])}${fade('d-i', [0, '#ffb8a4'], [0.5, '#b0709a'], [1, '#3a3266'])}${across('d-r', [0, '#1c2450'], [0.24, '#93a3e4'], [0.5, '#5464a8'], [1, '#1a2146'])}${across('d-sd', [0, '#080a1e', 0.66], [0.16, '#080a1e', 0], [0.84, '#080a1e', 0], [1, '#080a1e', 0.66])}`
    + `${glow('d-n', '#c05ab0', 0.4)}${glow('d-sun', '#fff0cc', 1)}${glow('d-w1', '#ff9a8a', 0.6)}${glow('d-l', AMBER, 0.85)}${glow('d-g', '#3fe08c', 0.5)}<clipPath id="d-win"><path d="${ART.paint.line(G)}Z"/></clipPath></defs>`;
  b += face(rect(-10, 0, 1620, 700), 'url(#d-w)') + plates(-10, 0, 1620, 700, { cols: [0.05, 0.119, 0.3, 0.42, 0.58, 0.7, 0.884, 0.95], rows: [0.05, 0.46, 0.75], seam: INK, sw: 3, rivet: 2.1, gap: 19, seed: 8, pale: '#d8e0ff', odd: 0.2, a: 0.85 });
  // the wrong stars, and a morning that has nothing to do with anybody
  b += `<g clip-path="url(#d-win)">${face(rect(180, 40, 1240, 450), 'url(#d-s)')}<ellipse cx="480" cy="210" rx="420" ry="150" fill="url(#d-n)" transform="rotate(-14 480 210)"/><ellipse cx="1130" cy="260" rx="380" ry="130" fill="url(#d-n)" opacity=".8" transform="rotate(-18 1130 260)"/>${stars(60, 200, 52, 1200, 70, 5, '#c8d0f8')}`
    + inkline(arc(-34), '#c85aa0', 44, 'opacity=".2"') + inkline(arc(-18), '#ff8f94', 26, 'opacity=".34"') + inkline(arc(-7), '#ffd8b8', 14, 'opacity=".55"') + `<path d="${arc(0)}V520H150Z" fill="url(#d-p)"/>` + inkline(arc(1), '#fff6e0', 4) + inkline(arc(26) + arc(58), '#ffd0a8', 7, 'opacity=".34"') + inkline(arc(42) + arc(80), '#8a2f70', 12, 'opacity=".3"')
    + `<circle cx="1136" cy="${n1(limbY(1136))}" r="210" fill="url(#d-sun)" opacity=".7"/><circle cx="1136" cy="${n1(limbY(1136) - 2)}" r="13" fill="#fffdf2"/><path d="M900 ${n1(limbY(1136) - 2)}L1136 ${n1(limbY(1136) - 5)}L1372 ${n1(limbY(1136) - 2)}L1136 ${n1(limbY(1136) + 1)}Z" fill="#fff6e0" opacity=".8"/>`
    + `<path d="M330 480L560 44H640L410 480ZM440 480L670 44H686L456 480Z" fill="#dfe6ff" opacity=".05"/>`
    // it can hold on to the outside of her as well
    + `<g class="lurk" data-at="1">${limb([[1420, 40], [1372, 118], [1392, 236], [1366, 344]], 25, '#05060f', 14, 0.86)}${limb([[1420, 60], [1330, 88], [1266, 62], [1206, 74]], 20, '#05060f', 62, 0.7)}${inkline('M1366 124L1386 238L1360 340', '#ff9f9a', 2.4, 'opacity=".8" stroke-linecap="round"')}</g></g>` + surround(G, 20, INK, '#5262a8', COOL, WARM);
  // over your head: switches, and what is left of the lights
  b += face(rect(-10, 0, 1620, 24), '#12183a') + inkline('M-10 25H1610', '#8f9fe0', 4) + slab([[470, 0], [1130, 0], [1104, 34], [496, 34]], 0, 3, WARM, '#2d386c') + some(17, (i) => `<path d="M${526 + i * 34} 10v13" stroke="${i % 5 === 2 ? '#ffb35c' : '#93a3e4'}" stroke-width="7" stroke-linecap="round"/>`);
  b += inkline('M300 26Q330 74 372 28M352 26Q400 92 458 28', INK, 6) + inkline('M299 24Q330 71 371 26', '#6474bc', 1.6);
  const rib = (x, w, s) => slab(rect(x, 0, w, 700), s * 4, 0, WARM, 'url(#d-r)') + dots([...Array(15)].map((_, i) => [x + w / 2, 22 + i * 46]), 3, INK);
  b += rib(-12, 30, 1) + rib(1582, 30, -1);
  // the way you came up, and it is not quite shut
  b += slab([[34, 356], [58, 330], [150, 330], [172, 356], [172, 700], [34, 700]], 4, -4, WARM, '#3d4a88') + face([[46, 360], [64, 342], [144, 342], [160, 360], [160, 700], [46, 700]], '#0a0d22')
    + `<g class="lurk" data-at="2">${face([[46, 360], [64, 342], [144, 342], [160, 360], [160, 700], [46, 700]], '#5a3a7c')}<path d="M100 700V560Q104 524 128 520Q152 522 160 548V700Z" fill="#05060f"/>${blank(133, 462, 8, 0.4, '#05060f', '<path d="M-66 -60Q-76 10 -44 86" fill="none" stroke="#ff9f9a" stroke-width="7" opacity=".9"/>')}</g>`
    + face([[46, 360], [64, 342], [104, 342], [104, 700], [46, 700]], 'url(#d-c)') + inkline('M104 342V700', WARM, 3) + inkline('M58 400H94V520H58ZM58 548H94V676H58Z', INK, 2.6, 'opacity=".6"') + face(rect(90, 520, 7, 34), WARM) + face(rect(46, 690, 114, 10), '#12183a')
    + `<g class="lurk" data-at="2">${[0, 1, 2, 3].map((i) => `<path d="M112 ${496 + i * 15}Q96 ${494 + i * 15} 84 ${506 + i * 15}Q98 ${504 + i * 15} 112 ${507 + i * 15}Z" fill="#05060f"/>`).join('')}</g>`;
  // engineering's corner: the pillar runs from the keel to the roof
  b += `<ellipse cx="1500" cy="520" rx="190" ry="260" fill="url(#d-w1)" opacity=".5"/>` + face(rect(1462, 336, 76, 40), 'url(#d-r)') + face(rect(1452, 716, 96, 40), 'url(#d-r)') + slab(rect(1430, 744, 140, 18), 0, -4, WARM, '#2d386c') + inkline('M1424 380V700M1576 380V700', '#1c2450', 9) + inkline('M1421 380V700M1573 380V700', '#93a3e4', 2);
  // under the glass
  b += slab(rect(214, 494, 1172, 22), 0, -5, WARM, '#3d4a88') + face(rect(224, 516, 1152, 184), '#141a3c') + some(6, (i) => inkline(`M${668 + i * 52} 520V700`, i % 2 ? '#2d386c' : '#0b0f26', 12)) + inkline('M224 560H1376', '#2d386c', 8);
  b += face(rect(-10, 0, 1620, 700), 'url(#d-sd)');
  // the deck
  b += face(rect(-10, 700, 1620, 200), 'url(#d-f)') + inkline('M-10 701H1610', '#a9b8f0', 3) + boards(700, 900, { n: 13, wide: 2100, vx: 800, vy: 420, seam: INK, sw: 3.4, joints: 34, seed: 9, nail: 2.6, a: 0.72 });
  b += `<ellipse cx="800" cy="768" rx="340" ry="70" fill="url(#d-w1)"/><ellipse cx="800" cy="776" rx="212" ry="34" fill="#1a2146"/><ellipse cx="800" cy="766" rx="212" ry="34" fill="#46579a"/><path d="M588 766A212 34 0 0 1 1012 766" fill="none" stroke="${WARM}" stroke-width="4"/><ellipse cx="800" cy="766" rx="180" ry="26" fill="none" stroke="#2d386c" stroke-width="3"/><ellipse cx="800" cy="762" rx="120" ry="14" fill="#080a1e" opacity=".5"/>`;
  // two banks of consoles, and the light of that morning along the top of them
  const wing = (x0, x1, s) => `<ellipse cx="${(x0 + x1) / 2}" cy="768" rx="${(x1 - x0) / 2 + 16}" ry="12" fill="#060818" opacity=".6"/>` + face([[x0 + 14, 742], [x1 - 14, 742], [x1 - 18, 768], [x0 + 18, 768]], '#0b0f26') + face([[x0 + 20, 552], [x1 - 20, 552], [x1, 584], [x0, 584]], 'url(#d-t)') + face(rect(x0, 584, x1 - x0, 160), 'url(#d-c)') + inkline(`M${x0} 585H${x1}`, '#ffd8b8', 4) + side([[s > 0 ? x1 : x0, 584], [s > 0 ? x1 : x0, 744], [s > 0 ? x1 : x0, 744], [s > 0 ? x1 : x0, 584]], s * 9, -10, 'url(#d-i)') + inkline(`M${x0 + 8} 720H${x1 - 8}`, INK, 2.6, 'opacity=".6"') + dots([[x0 + 12, 598], [x1 - 12, 598], [x0 + 12, 732], [x1 - 12, 732]], 3, INK);
  b += wing(244, 652, 1) + wing(896, 1356, -1);
  b += some(4, (i) => face(rect(262, 612 + i * 22, 20, 12), ['#5fe09a', '#93a3e4', '#ffb35c', '#93a3e4'][i], 'opacity=".85"')) + some(3, (i) => face(rect(431, 616 + i * 26, 17, 14), ['#93a3e4', '#ff7a6a', '#93a3e4'][i], 'opacity=".85"')) + some(3, (i) => face(rect(1192, 616 + i * 26, 14, 14), ['#5fe09a', '#93a3e4', '#ffb35c'][i], 'opacity=".85"'));
  b += `<g class="lurk" data-at="3">${blank(1192, 492, -4, 0.62, '#05060f', '<path d="M-6 -116Q-66 -108 -74 -44Q-78 0 -66 40" fill="none" stroke="#ffb79c" stroke-width="4.500" opacity=".85"/>')}${face([[1080, 584], [1330, 584], [1322, 570], [1088, 570]], '#8a5a9a')}${inkline('M1080 585H1330', '#ffd8b8', 4)}${[1110, 1262].map((x) => some(4, (i) => `<path d="M${x + i * 11} 566Q${x + i * 11 + 2} 580 ${x + i * 11 - 2} 604Q${x + i * 11 + 9} 582 ${x + i * 11 + 8} 566Z" fill="#05060f"/>`)).join('')}</g>`;
  // his lamp, his mug, the watch's papers
  b += `<ellipse cx="400" cy="566" rx="34" ry="6" fill="#2a2048"/>` + inkline('M400 564L380 520L412 494', '#20183c', 6, 'stroke-linejoin="round"') + inkline('M397 563L377 520L410 491', WARM, 1.8, 'stroke-linejoin="round"') + lit('d-l', 436, 512, 130) + face([[404, 484], [440, 478], [456, 506], [412, 512]], '#c9763c') + side([[404, 484], [440, 478]], 0, -3, '#ffe0b0') + `<path d="M412 512L456 506Q448 522 432 521T412 512Z" fill="#fff4d0"/>`;
  b += face([[494, 572], [566, 572], [560, 558], [502, 558]], '#efe6d8') + face([[506, 568], [574, 566], [566, 554], [512, 554]], '#fff8ea') + inkline('M518 558H556M520 562H548', '#8a86a8', 1.8) + slab([[968, 542], [990, 542], [988, 568], [970, 568]], 0, 0, WARM, '#c8443a') + `<ellipse cx="979" cy="542" rx="11" ry="3.500" fill="#2a1020"/>` + inkline('M990 548q11 2 9 9t-11 6', '#c8443a', 4) + inkline('M971 543V566', '#ffa08a', 2);
  // whoever had this watch is not in it: something is
  b += `<g class="lurk" data-at="0">${blank(800, 452, 3, 0.66, '#05060f', '<path d="M-68 -6Q-76 -100 -6 -116Q34 -108 42 -52" fill="none" stroke="#ffb79c" stroke-width="5" opacity=".9"/>')}</g>`;
  // nearest: the navigator's seat, and a rail
  const pad = (d, lift) => `<g transform="translate(${-lift * 0.4} ${-lift})">${face(d, WARM)}</g>` + face(d, 'url(#d-nv)'), seam = (y, a, c) => inkline(`M${a} ${y}Q180 ${y - 13} ${c} ${y}`, '#120f2c', 4) + inkline(`M${a + 2} ${y + 4}Q180 ${y - 9} ${c - 2} ${y + 4}`, '#8a72b8', 1.8);
  const seat = `<defs>${fade('d-nv', [0, '#6a5298'], [0.45, '#33296a'], [1, '#141232'])}</defs>` + slab(rect(312, 806, 92, 18), 0, -6, WARM, '#33296a') + slab(rect(362, 824, 13, 84), 3, 0, WARM, '#1a1a3e') + slab(rect(134, 676, 13, 56), 4, 0, WARM, '#3d4a88') + slab(rect(214, 676, 13, 56), 4, 0, WARM, '#3d4a88')
    + pad('M96 684Q92 640 122 634Q180 624 238 634Q268 640 264 684Q180 700 96 684Z', 4) + seam(668, 102, 258) + pad('M56 910L40 772Q38 730 84 722Q180 706 276 722Q322 730 320 772L304 910Z', 5) + seam(764, 48, 312) + seam(808, 52, 308) + seam(852, 57, 303) + inkline('M88 726L104 908M272 726L256 908', '#120f2c', 4)
    + [140, 220].map((x) => slab([[x - 9, 712], [x + 9, 712], [x + 9, 800], [x, 812], [x - 9, 800]], 2, 0, '#ffb09a', '#b23c48') + slab(rect(x - 13, 762, 26, 16), 0, -3, '#fff0d8', '#93a3c4')).join('');
  const front = `<g class="lurk" data-at="4">${blank(186, 566, -6, 1.02, DARK, '<path d="M38 -44Q42 18 13 84" fill="none" stroke="#ff9f9a" stroke-width="3.400" opacity=".9"/><path d="M-6 -116Q-66 -108 -74 -44" fill="none" stroke="#8f9fe0" stroke-width="3" opacity=".7"/>')}</g>${seat}<g class="lurk" data-at="4">${some(4, (i) => `<path d="M${206 + i * 17} ${628 + i * 5}Q${232 + i * 17} ${640 + i * 5} ${224 + i * 17} ${704 + i * 7}Q${246 + i * 16} ${652 + i * 6} ${226 + i * 17} ${630 + i * 5}Z" fill="${DARK}"/>`)}</g>`
    + `<path d="M1186 900Q1230 838 1330 826T1610 800V900Z" fill="${DARK}"/>` + inkline('M1186 900Q1230 838 1330 826T1610 800', '#6f7fc8', 3) + inkline('M1290 834V776M1470 812V752', DARK, 15) + inkline('M1282 834V776M1462 812V752', '#6f7fc8', 2.4) + inkline('M1220 792Q1280 772 1610 734', DARK, 17, 'stroke-linecap="round"') + inkline('M1222 784Q1280 764 1610 726', '#ff9f9a', 2.8);
  const air = `<defs>${glow('d-pl', '#ffb35c', 0.9)}${glow('d-fl', '#fff0cc', 0.6)}</defs><circle class="slowblink" cx="1136" cy="${n1(limbY(1136))}" r="120" fill="url(#d-fl)" style="animation-duration:9s"/>`
    + `<circle id="rl-bridge" cx="1500" cy="378" r="86" fill="url(#d-pl)" opacity=".12"/>${surge('bridge', 800, 300, 520, 170, '#b8a8ff')}`
    + `<circle class="flick" cx="436" cy="512" r="84" fill="url(#d-pl)" opacity=".35"/>` + [[272, 618, '#5fe09a', 0], [440, 649, '#ff7a6a', -1.4], [1199, 675, '#ffb35c', -2.2], [662, 14, '#ffb35c', -0.6]].map(([x, y, c, l]) => `<circle class="slowblink" cx="${x}" cy="${y}" r="4.6" fill="${c}" style="animation-delay:${l}s"/>`).join('')
    + some(8, (i) => `<circle class="tw" cx="${230 + (i * 167) % 1140}" cy="${64 + (i * 29) % 54}" r="${n1(1.4 + (i % 3) * 0.5)}" fill="#e8ecff" style="animation-delay:${n1(-i * 0.6)}s"/>`) + some(9, (i) => `<circle class="sparkle" cx="${140 + (i * 211) % 1320}" cy="${500 + (i * 71) % 260}" r="2.2" fill="#ffd8c8" style="animation-delay:${n1(-i * 0.7)}s"/>`);
  return { back: b, front, air };
};

/* ---------- Room 3: Hydroponics ---------- */
SCENES.hydro = () => {
  const { n1, some, seeded, rect, face, side, slab, fade, across, glow, surge, lit, dots, inkline, plates, stars, crowns } = ART.paint, PINK = '#ff9ad2', MINT = '#a8ffe0', INK = '#061418', VX = 700, VY = 430, r = seeded(41);
  const at = (s, u, v) => [n1(VX + u * s), n1(VY + v * s)], arch = (s) => { const [l, y] = at(s, -760, -60), [, b] = at(s, 0, 360), w = n1(760 * s), h = n1(540 * s); return `M${l} ${b}V${y}A${w} ${h} 0 0 1 ${n1(l + 2 * 760 * s)} ${y}V${b}`; };
  let b = `<defs>${fade('h-s', [0, '#070a28'], [0.5, '#241c62'], [1, '#7a3a86'])}${fade('h-end', [0, '#fff0cc'], [0.5, '#ffb08a'], [1, '#e0608a'])}${fade('h-f', [0, '#c8648c'], [0.2, '#3a3a5c'], [0.6, '#10262e'], [1, INK])}${fade('h-w', [0, '#1f4a56'], [0.4, '#3f8088'], [0.75, '#23505c'], [1, '#0c2028'])}${fade('h-bed', [0, '#2f6a70'], [1, '#0a1c24'])}${fade('h-duct', [0, '#5f9aa4'], [0.5, '#35666f'], [1, '#163038'])}${fade('h-t', [0, '#37707a'], [0.4, '#1c424c'], [1, INK])}${fade('h-beam', [0, '#ff8ad0', 0.5], [0.6, '#ff8ad0', 0.12], [1, '#ff8ad0', 0])}${across('h-sd', [0, INK, 0.62], [0.14, INK, 0], [0.86, INK, 0], [1, INK, 0.5])}`
    + `<radialGradient id="h-p" cx=".62" cy=".3" r=".85"><stop offset="0" stop-color="#fff0cc"/><stop offset=".3" stop-color="#ffb48a"/><stop offset=".64" stop-color="#e0607a"/><stop offset="1" stop-color="#5a2a68"/></radialGradient>${glow('h-ph', '#ff9a8a', 0.55)}${glow('h-pk', '#ff5cb8', 0.8)}${glow('h-e', '#ffb08a', 0.9)}${glow('h-g', '#5fffc0', 0.4)}${glow('h-v', '#b478ff', 0.6)}<clipPath id="h-bc"><path d="M-10 -10H1310V606L808 501L764 490H640L592 501L-10 614Z"/></clipPath></defs>`;
  // glass overhead, and everything that is the other side of it
  b += face(rect(-10, 0, 1620, 900), 'url(#h-s)') + stars(150, 0, 0, 1600, 420, 17) + `<circle cx="318" cy="112" r="290" fill="url(#h-ph)"/><g transform="rotate(-15 318 112)"><path d="M48 112A270 44 0 0 1 588 112" fill="none" stroke="#c98a9a" stroke-width="13"/></g><circle cx="318" cy="112" r="158" fill="url(#h-p)"/><g transform="rotate(-15 318 112)"><path d="M160 84Q318 112 476 84M172 154Q318 186 464 154" stroke="#a83a6a" stroke-width="15" opacity=".3" fill="none"/><path d="M160 116Q318 146 476 116" stroke="#fff0d0" stroke-width="9" opacity=".3" fill="none"/><path d="M48 112A270 44 0 0 0 588 112" fill="none" stroke="#ffe6c8" stroke-width="16"/><path d="M76 112A242 36 0 0 0 560 112" fill="none" stroke="#c97a94" stroke-width="7"/></g>`;
  b += `<ellipse cx="${VX}" cy="${VY}" rx="460" ry="260" fill="url(#h-e)" opacity=".6"/>`;
  // ribs, one inside another, all the way to the hatch at the far end
  const S = [1.05, 0.66, 0.43, 0.29, 0.21], spokes = some(9, (i) => { const a = (180 + i * 22.5) * Math.PI / 180, p = (s) => at(s, 760 * Math.cos(a), -60 + 540 * Math.sin(a)); return `M${p(0.16).join(' ')}L${p(1.15).join(' ')}`; });
  b += inkline(spokes, '#1c4450', 5, 'opacity=".85"') + inkline(spokes, '#7fd8cc', 1.4, 'opacity=".5" transform="translate(-1.5 -2)"');
  b += `<path d="${arch(0.16)}Z" fill="url(#h-end)"/>` + `<g class="lurk" data-at="0">${stands(704, 489, 128, '#1a0a24')}</g>` + inkline(arch(0.16), '#0c2830', 9);
  b += [...S].reverse().map((s, i) => { const w = 38 * s; return inkline(arch(s), '#0c2830', n1(w + 4)) + inkline(arch(s), ['#4a5a72', '#33586a', '#28525c', '#1f4650', '#173842'][i], n1(w)) + inkline(arch(s), i < 2 ? '#ffc0a8' : MINT, n1(1.6 + 1.6 * s), `opacity=".8" transform="translate(0 ${n1(-w * 0.5)})"`); }).join('');
  // the way between the beds
  b += face(rect(-10, 489, 1330, 420), 'url(#h-f)') + face([[-10, 489], [640, 489], [300, 900], [-10, 900]], INK, 'opacity=".5"') + face([[764, 489], [1320, 489], [1320, 900], [1080, 900]], INK, 'opacity=".5"') + inkline(some(9, (i) => `M${n1(640 + i * 15.5)} 489L${n1(300 + i * 97.5)} 900`) + some(9, (i) => { const k = (i + 1) / 9, y = 489 + 411 * k * k; return `M${n1(640 - 340 * k * k)} ${n1(y)}H${n1(764 + 316 * k * k)}`; }), INK, 2.6, 'opacity=".55"') + `<path d="M664 489H740L820 760H560Z" fill="#ffc0a0" opacity=".2"/>`;
  // what has been growing in them since
  const T = ['#143a4a', '#1a5a60', '#237a6c', '#2f9c78'], mass = (p, size, c, lit, seed, base, dy = -7) => crowns(p.map(([x, y]) => [x, y + dy]), size, lit, seed, base) + crowns(p, size, c, seed, base);
  b += '<g clip-path="url(#h-bc)">' + mass([[566, 470], [596, 428], [628, 452], [652, 486]], 15, '#2a4a62', '#ffb0a8', 3, 500, -4) + mass([[752, 486], [776, 440], [806, 420], [850, 462]], 15, '#2a4a62', '#ffb0a8', 4, 500, -4) + mass([[-20, 300], [90, 330], [200, 296], [320, 366], [430, 372], [540, 432], [600, 476]], 34, T[0], '#c86aa8', 5, 640) + mass([[806, 476], [870, 428], [960, 384], [1060, 372], [1180, 330], [1300, 340]], 34, T[0], '#c86aa8', 6, 640);
  b += `<g class="lurk" data-at="1">${blank(262, 356, -7, 0.74, '#050c12', '<path d="M38 -44Q42 18 13 84" fill="none" stroke="#ff9ad2" stroke-width="4.400" opacity=".9"/><path d="M-6 -116Q34 -108 42 -46" fill="none" stroke="#ff9ad2" stroke-width="4.400" opacity=".9"/>')}</g></g>`;
  // the lights nobody has switched off
  const lamp = (x0, x1, y, k) => { const m = (x0 + x1) / 2, w = x1 - x0; return `<path d="M${x0} ${y}H${x1}L${n1(x1 + w * 0.2)} ${n1(y + 330 * k)}H${n1(x0 - w * 0.2)}Z" fill="url(#h-beam)"/><ellipse cx="${m}" cy="${y + 4}" rx="${n1(w * 0.72)}" ry="${n1(88 * k)}" fill="url(#h-pk)"/>` + inkline(`M${n1(x0 + w * 0.2)} ${n1(y - 14 * k)}V${n1(y - 330 * k)}M${n1(x1 - w * 0.2)} ${n1(y - 14 * k)}V${n1(y - 330 * k)}`, INK, n1(4 * k)) + slab([[x0 + 16 * k, y - 20 * k], [x1 - 16 * k, y - 20 * k], [x1, y], [x0, y]], 0, n1(-5 * k), MINT, '#23505c') + face(rect(x0 + 8 * k, y, w - 16 * k, n1(11 * k)), '#fff0fa'); };
  b += lamp(596, 664, 372, 0.34) + lamp(736, 804, 372, 0.34) + lamp(474, 610, 324, 0.6) + lamp(792, 930, 324, 0.6);
  b += `<g class="lurk" data-at="2">${limb([[560, 96], [500, 62], [452, 96], [420, 34]], 21, '#07060f', 170, 0.66)}${limb([[588, 84], [640, 54], [690, 90], [724, 40]], 21, '#07060f', 188, 0.66)}<path d="M530 -10Q520 80 548 128Q574 150 600 126Q628 70 616 -10Z" fill="#07060f"/>${limb([[556, 120], [520, 178], [548, 226]], 17, '#07060f', 10, 0.6)}${limb([[594, 120], [628, 176], [606, 230]], 17, '#07060f', -10, 0.6)}${blank(574, 208, 180, 0.66, '#07060f', '<path d="M38 -44Q42 18 13 84" fill="none" stroke="#ffb08a" stroke-width="5" opacity=".9"/>')}</g>`;
  // beds, nearer: steel troughs with the feed pipe along the lip
  b += '<g clip-path="url(#h-bc)">' + mass([[-20, 420], [70, 452], [160, 408], [260, 456], [370, 430], [470, 482], [560, 506]], 30, T[1], PINK, 7, 700, -5) + mass([[840, 506], [930, 470], [1040, 440], [1130, 462], [1230, 418], [1310, 440]], 30, T[1], PINK, 8, 700, -5) + '</g>';
  b += face([[-10, 612], [592, 500], [592, 536], [-10, 830]], 'url(#h-bed)') + inkline('M-10 612L592 500', MINT, 4) + face([[1300, 604], [808, 500], [808, 536], [1300, 806]], 'url(#h-bed)') + inkline('M1300 604L808 500', MINT, 4) + inkline('M-10 640L592 510M1300 632L808 510', '#0a1c24', 9) + inkline('M-10 637L592 508M1300 629L808 508', '#c97a5a', 5);
  b += [[40, 560, 15, 190, 11], [150, 552, 13, 176, 12], [262, 540, 13, 150, 13], [360, 524, 11, 128, 14], [452, 512, 9, 96, 15], [528, 504, 7, 66, 16]].map(([x, y, n, l, s], i) => spray(x, y, n, l, s, i % 2 ? T[2] : T[3], i % 2 ? '#6fd8a8' : '#8ff0b4')).join('') + [[1268, 556, 13, 176, 21], [1168, 544, 13, 156, 22], [1070, 528, 11, 128, 23], [972, 514, 9, 98, 24], [880, 504, 7, 66, 25]].map(([x, y, n, l, s], i) => spray(x, y, n, l, s, i % 2 ? T[2] : T[3], i % 2 ? '#6fd8a8' : '#8ff0b4')).join('');
  // the purple is not on any list of what was planted
  const bulb = (x, y, s) => `<circle cx="${x}" cy="${y}" r="${n1(34 * s)}" fill="url(#h-v)"/>` + inkline(`M${x} ${n1(y + 8 * s)}q${n1(-6 * s)} ${n1(30 * s)} ${n1(4 * s)} ${n1(58 * s)}`, '#5a3a8a', n1(5 * s), 'stroke-linecap="round"') + `<path d="M${n1(x - 13 * s)} ${y}q0 ${n1(-24 * s)} ${n1(13 * s)} ${n1(-30 * s)}q${n1(13 * s)} ${n1(6 * s)} ${n1(13 * s)} ${n1(30 * s)}q${n1(-4 * s)} ${n1(14 * s)} ${n1(-13 * s)} ${n1(14 * s)}t${n1(-13 * s)} ${n1(-14 * s)}z" fill="#8a4fd0"/><path d="M${n1(x - 13 * s)} ${y}q0 ${n1(-24 * s)} ${n1(13 * s)} ${n1(-30 * s)}q${n1(-2 * s)} ${n1(22 * s)} ${n1(-4 * s)} ${n1(42 * s)}q${n1(-8 * s)} ${n1(-3 * s)} ${n1(-9 * s)} ${n1(-12 * s)}z" fill="#d8a8ff"/>`;
  b += [[104, 462, 1.1], [330, 452, 0.9], [214, 500, 0.8], [430, 474, 0.64], [1216, 470, 1.05], [1110, 486, 0.8], [936, 470, 0.6]].map((p) => bulb(...p)).join('');
  b += `<g class="lurk" data-at="1">${claws(196, 420, -34, 0.94, '#050c12')}${claws(334, 416, 30, 0.94, '#050c12')}${inkline('M180 416Q168 440 168 474M348 412Q362 436 362 470', PINK, 2.4, 'opacity=".8"')}${spray(262, 566, 11, 128, 31, T[3], '#8ff0b4')}</g>`;
  // the duct it uses
  b += face([[800, -10], [902, -10], [902, 20], [1310, 20], [1310, 152], [800, 152]], 'url(#h-duct)') + inkline('M902 -10V20H1310', MINT, 4) + inkline('M800 -10V152', '#ffb0c8', 4) + inkline('M800 152H1310', INK, 4) + inkline('M872 20V152M1078 20V152M1200 20V152M800 20H902', INK, 3, 'opacity=".55"') + dots([[812, 34], [860, 34], [812, 140], [860, 140], [1090, 34], [1188, 34], [1090, 140], [1188, 140], [1212, 34], [1212, 140]], 2.8, INK) + slab(rect(1130, -10, 22, 168), -3, 0, MINT, '#28525c') + face([[884, 24], [1064, 24], [1064, 146], [884, 146]], INK, 'opacity=".35"');
  b += inkline('M822 152Q812 214 834 252M848 152Q858 196 846 230M1100 152Q1112 206 1094 262M1230 152Q1218 196 1236 236', '#1a5a60', 6, 'stroke-linecap="round"') + [[834, 252], [822, 206], [846, 230], [1094, 262], [1106, 208], [1236, 236], [1224, 190]].map(([x, y], i) => leaf(x, y, 40, 60 + (i % 3) * 30, 9, T[2], '#7fe8b8') + leaf(x, y, 36, 120 + (i % 3) * 20, 8, T[1], '#5fc8a0')).join('');
  // the aft bulkhead, and the way on
  b += `<g class="lurk" data-at="3">${blank(1282, 330, -9, 0.86, '#050c12', '<path d="M-68 -44Q-72 20 -42 86" fill="none" stroke="#ff9ad2" stroke-width="4.400" opacity=".9"/><path d="M-6 -116Q-60 -108 -68 -44" fill="none" stroke="#ff9ad2" stroke-width="4.400" opacity=".7"/>')}</g>`;
  b += face(rect(1302, 0, 310, 650), 'url(#h-w)') + plates(1302, 0, 310, 650, { cols: [0.08, 0.86], rows: [0.24, 0.62], seam: INK, sw: 3, rivet: 2.2, gap: 20, seed: 5, pale: '#c8fff0', odd: 0.2, a: 0.85 }) + side([[1302, 0], [1302, 0], [1302, 650], [1302, 650]], -6, 0, '#e08ab8') + `<ellipse cx="1444" cy="380" rx="230" ry="300" fill="url(#h-v)" opacity=".55"/>` + face(rect(1322, 168, 246, 460), INK, 'opacity=".5"') + slab(rect(1312, 612, 300, 24), 0, -4, MINT, '#28525c') + hazard(1312, 618, 300, 14, { t: 24 });
  b += `<g class="lurk" data-at="3">${[0, 1, 2, 3].map((i) => `<path d="M1290 ${402 + i * 17}Q1316 ${398 + i * 17} 1338 ${418 + i * 17}Q1314 ${412 + i * 17} 1290 ${417 + i * 17}Z" fill="#050c12"/>`).join('')}</g>`;
  b += face([[1302, 650], [1610, 650], [1610, 900], [1240, 900]], '#16323c') + inkline('M1302 650H1610', MINT, 3) + inkline('M1302 700H1610M1296 770H1610M1440 650L1420 900M1530 650L1560 900', INK, 3, 'opacity=".6"') + `<path d="M1340 640Q1330 700 1300 724M1420 640Q1430 690 1400 742Q1392 770 1410 800M1500 640Q1490 690 1530 720T1556 800M1570 640Q1584 676 1576 720" fill="none" stroke="#5a3a8a" stroke-width="9" stroke-linecap="round"/><path d="M1337 640Q1327 698 1297 722M1417 640Q1427 690 1397 740M1497 640Q1487 690 1527 718" fill="none" stroke="#b48ce0" stroke-width="2.600" stroke-linecap="round"/>` + bulb(1398, 752, 0.7) + bulb(1532, 740, 0.8) + bulb(1586, 716, 0.6);
  b += face(rect(-10, 0, 1620, 900), 'url(#h-sd)');
  // the potting bench runs the width of the deck
  b += `<ellipse cx="700" cy="800" rx="700" ry="60" fill="url(#h-pk)" opacity=".16"/>` + slab(rect(60, 784, 1256, 26), 0, -8, '#e8b8d8', '#2c5a64') + inkline('M60 784H1316', '#fff0fa', 2.4) + face(rect(76, 810, 1224, 100), 'url(#h-t)') + face(rect(76, 810, 1224, 14), INK, 'opacity=".5"') + [76, 380, 700, 1020, 1276].map((x) => slab(rect(x, 810, 24, 92), -3, 0, '#7fd8cc', '#1c424c')).join('');
  b += [[128, 852, 60], [214, 862, 48], [1080, 858, 56], [1160, 850, 66]].map(([x, y, w]) => face([[x, y], [x + w, y], [x + w * 0.84, 900], [x + w * 0.16, 900]], '#8a4a48') + face(rect(x - 4, y - 8, w + 8, 11), '#c97a64') + inkline(`M${x - 4} ${y - 8}h${w + 8}`, '#ffc8a8', 2)).join('') + `<path d="M470 900V852q0 -12 14 -12h64q14 0 14 12v48z" fill="#2f6a70"/><path d="M562 858l54 -20l8 8l-62 40z" fill="#2f6a70"/><path d="M484 840q30 -30 62 0" fill="none" stroke="#2f6a70" stroke-width="7"/><path d="M472 852q0 -10 12 -10h64q12 0 12 8M562 858l54 -20" fill="none" stroke="${MINT}" stroke-width="2.600"/>` + `<ellipse cx="850" cy="880" rx="62" ry="15" fill="none" stroke="#1f7a5c" stroke-width="13"/><ellipse cx="850" cy="864" rx="62" ry="15" fill="none" stroke="#2f9c78" stroke-width="13"/><path d="M790 860q60 -22 120 0" fill="none" stroke="#a8ffd0" stroke-width="2.400"/>`;
  b += [[214, 0.8], [374, 0.9], [726, 3.2], [1050, 0.8], [1216, 1]].map(([x, k]) => `<ellipse cx="${x}" cy="786" rx="${n1(76 * k)}" ry="5" fill="${INK}" opacity=".45"/>`).join('');
  // nearest: leaves, and they are wet
  const F = (x, y, l, a, w) => leaf(x, y, l, a, w, '#050f16', '#0c2a34') + `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M${n1(l * 0.04)} ${n1(-w * 0.12)}Q${n1(l * 0.36)} ${n1(-w)} ${l} 0" fill="none" stroke="#e06ab0" stroke-width="2.600" opacity=".85"/></g>`;
  const front = F(-30, 910, 300, -84, 46) + F(-20, 930, 270, -58, 42) + F(10, 940, 250, -34, 40) + F(1630, 920, 290, -100, 46) + F(1620, 930, 280, -126, 44) + F(1590, 950, 260, -150, 40) + F(1640, 860, 220, -168, 34) + F(-30, -30, 230, 38, 36) + F(-40, 10, 210, 66, 34);
  const air = `<defs>${glow('h-pl', '#ff8ad0', 0.9)}${glow('h-m', '#ffc0e0', 0.3)}</defs>` + [[640, 560, 230, 34, 0], [760, 640, 260, 40, -9], [420, 700, 240, 34, -17]].map(([x, y, w, h, l]) => `<ellipse class="fogdrift" cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="url(#h-m)" style="animation-delay:${l}s"/>`).join('')
    + `<ellipse class="flick" cx="542" cy="330" rx="104" ry="58" fill="url(#h-pl)" opacity=".5"/><circle id="rl-hydro" cx="861" cy="330" r="110" fill="url(#h-pl)" opacity=".12"/>${surge('hydro', 974, 86, 210, 130, '#ffb0e0')}`
    + [[96, 636, 2], [286, 598, 4.6], [1180, 616, 1.2], [470, 562, 6]].map(([x, y, l]) => `<circle class="dripdrop" cx="${x}" cy="${y}" r="3.6" fill="#c8fff0" opacity=".7" style="animation-delay:${l}s"/>`).join('')
    + some(14, (i) => `<circle class="sparkle" cx="${90 + (i * 173) % 1180}" cy="${250 + (i * 97) % 480}" r="${n1(1.8 + (i % 3) * 0.6)}" fill="${i % 2 ? '#ffc8e8' : '#c8ffe0'}" style="animation-delay:${n1(-i * 0.6)}s"/>`);
  return { back: b, front, air };
};

/* ---------- Room 4: The Escape Pod Bay ---------- */
/* The bay doors: one leaf, the other is the same again the other way round. `bayDoors(open)` is how far each has gone. */
const BAY = { hole: [[530, 66], [1090, 66], [1164, 140], [1164, 520], [1094, 590], [526, 590], [456, 520], [456, 140]], ink: '#140a1c', hot: '#ffc08a' };
BAY.defs = (() => { const { fade } = ART.paint; return `${fade('p-dl', [0, '#cc746a'], [0.5, '#84405a'], [1, '#432048'])}${fade('p-pt', [0, '#3a2a86'], [0.5, '#ff7a7a'], [1, '#ffe6b8'])}<clipPath id="p-dc"><path d="${ART.paint.line(BAY.hole)}Z"/></clipPath>`; })();
BAY.leaf = (() => {
  const { some, rect, face, slab, dots, inkline } = ART.paint, INK = BAY.ink;
  return face([[530, 60], [804, 60], [804, 596], [526, 596], [450, 520], [450, 140]], 'url(#p-dl)') + [176, 330, 484].map((y) => slab(rect(450, y, 300, 24), 0, -5, '#ffb48a', '#6c3654')).join('') + inkline('M688 66V176M688 200V330M688 354V484M688 508V590M530 66V176M530 508V590', INK, 3, 'opacity=".55"')
    + dots(some(9, (i) => `${476 + i * 32}`).match(/\d{3}/g).flatMap((x) => [[+x, 188], [+x, 342], [+x, 496]]), 2.6, INK) + `<circle cx="609" cy="262" r="50" fill="#ffd0a0"/><circle cx="611" cy="265" r="49" fill="#5a2a4a"/><circle cx="611" cy="265" r="36" fill="url(#p-pt)"/>` + dots([[611, 222], [611, 308], [568, 265], [654, 265]], 2.6, INK)
    + face(rect(752, 60, 52, 536), '#eab044') + some(11, (i) => face([[752, 86 + i * 50], [804, 56 + i * 50], [804, 81 + i * 50], [752, 111 + i * 50]], INK)) + inkline('M752 60V596', INK, 4) + inkline('M804 60V596', '#fff4dc', 5);
})();
BAY.doors = (open) => `<g clip-path="url(#p-dc)"><g transform="translate(${-open} 0)">${BAY.leaf}</g><g transform="translate(${1620 + open} 0) scale(-1 1)">${BAY.leaf}</g></g>`;

SCENES.podbay = () => {
  const { n1, some, rect, face, side, slab, fade, across, glow, surge, dots, inkline, plates, stars } = ART.paint, INK = BAY.ink, HOT = BAY.hot, D = '#0a0512', VX = 810, VY = 330;
  const RIM = '<path d="M38 -44Q42 18 13 84" fill="none" stroke="#ffb070" stroke-width="4.400" opacity=".95"/><path d="M-6 -116Q34 -108 42 -46" fill="none" stroke="#ffb070" stroke-width="4.400" opacity=".95"/>', RIML = '<path d="M-68 -44Q-72 20 -42 86" fill="none" stroke="#ffb070" stroke-width="4.400" opacity=".95"/><path d="M-6 -116Q-60 -108 -68 -44" fill="none" stroke="#ffb070" stroke-width="4.400" opacity=".95"/>';
  let b = `<defs>${BAY.defs}${fade('p-w', [0, '#23122c'], [0.42, '#6e3252'], [0.7, '#4c2346'], [1, '#2a1432'])}${fade('p-f', [0, '#d8786a'], [0.14, '#7a3850'], [0.5, '#381b3e'], [1, INK])}${fade('p-fr', [0, '#eea080'], [0.5, '#96505e'], [1, '#48224a'])}${fade('p-sk', [0, '#0a0d30'], [0.6, '#33246e'], [1, '#a84a86'])}${fade('p-b', [0, '#8a4a5c'], [1, '#3c1c3e'])}${fade('p-sp', [0, '#ffe0b0', 0.7], [1, '#ff9a6a', 0])}${across('p-sd', [0, INK, 0.7], [0.15, INK, 0], [0.86, INK, 0], [1, INK, 0.62])}`
    + `<radialGradient id="p-p" cx=".62" cy=".3" r=".85"><stop offset="0" stop-color="#fff0cc"/><stop offset=".3" stop-color="#ffb48a"/><stop offset=".64" stop-color="#e0607a"/><stop offset="1" stop-color="#5a2a68"/></radialGradient>${glow('p-a', '#ff9a4a', 0.62)}${glow('p-s', '#ffd8a8', 0.95)}${glow('p-r', '#ff4a3c', 0.6)}<clipPath id="p-c"><circle cx="198" cy="184" r="94"/></clipPath></defs>`;
  b += face(rect(-10, 0, 1620, 624), 'url(#p-w)') + plates(0, 34, 1600, 578, { cols: [0.075, 0.262, 0.752, 0.985], rows: [0.52], seam: INK, sw: 3, rivet: 2.2, gap: 24, seed: 9, pale: '#ffc8a0', odd: 0.3, a: 0.5 });
  b += `<ellipse cx="424" cy="110" rx="330" ry="250" fill="url(#p-a)"/><ellipse cx="1196" cy="110" rx="330" ry="250" fill="url(#p-a)"/>`;
  // one round window, and it is not looking at anything new
  b += `<g clip-path="url(#p-c)">` + face(rect(90, 80, 220, 210), 'url(#p-sk)') + stars(34, 104, 90, 190, 150, 7) + `<g transform="rotate(-15 236 204)"><path d="M126 204A110 18 0 0 1 346 204" fill="none" stroke="#c98a9a" stroke-width="7"/></g><circle cx="236" cy="204" r="64" fill="url(#p-p)"/><g transform="rotate(-15 236 204)"><path d="M126 204A110 18 0 0 0 346 204" fill="none" stroke="#ffe6c8" stroke-width="8"/></g></g>`;
  b += `<circle cx="199" cy="181" r="103" fill="none" stroke="${HOT}" stroke-width="20"/><circle cx="198" cy="184" r="103" fill="none" stroke="url(#p-fr)" stroke-width="19"/>` + dots(some(12, (i) => `${n1(198 + 103 * Math.cos(i * Math.PI / 6))},${n1(184 + 103 * Math.sin(i * Math.PI / 6))};`).split(';').filter(Boolean).map((q) => q.split(',').map(Number)), 3, INK) + `<path d="M126 214L198 110H226L142 238Z" fill="#fff" opacity=".1"/>`;
  b += `<g class="lurk" data-at="0">${blank(190, 214, 6, 0.82, D, RIM)}<path d="M164 340Q152 286 176 254H206Q232 286 220 340Z" fill="${D}"/>${limb([[178, 268], [134, 216], [122, 256]], 17, D)}${limb([[204, 268], [254, 214], [262, 256]], 17, D)}</g>`;
  // the gallery under it
  b += inkline('M-10 262H424M-10 288H424', INK, 7) + inkline('M-10 259H424', HOT, 2.6) + [16, 100, 184, 268, 352, 420].map((x) => slab(rect(x, 258, 8, 66), 2, 0, HOT, '#5a2a48')).join('') + slab(rect(-10, 322, 440, 16), 0, -5, HOT, '#6a3452') + face([[60, 338], [90, 338], [60, 384]], '#48224a') + face([[330, 338], [360, 338], [360, 384]], '#48224a') + inkline('M14 338V612M44 338V612' + some(9, (i) => `M14 ${362 + i * 28}H44`), INK, 5) + inkline('M46 338V612', HOT, 1.8, 'opacity=".7"');
  b += `<g class="lurk" data-at="0">${claws(122, 254, -6, 0.86, D)}${claws(262, 254, 8, 0.86, D)}</g>`;
  // the doors, and what is on the other side of them, trying to get in as light
  b += BAY.doors(0) + face(rect(804, 60, 12, 534), '#fffaf0') + `<ellipse cx="810" cy="330" rx="150" ry="330" fill="url(#p-s)" opacity=".85"/>` + inkline('M1008 392Q1000 430 1020 474M1026 388Q1018 428 1038 474M1044 386Q1036 426 1056 472M1062 386Q1054 424 1074 468', INK, 4, 'opacity=".75" stroke-linecap="round"') + surround(BAY.hole, 32, INK, 'url(#p-fr)', HOT, '#ffe6c8');
  // the deck
  b += face(rect(-10, 612, 1620, 300), 'url(#p-f)') + inkline(some(17, (i) => { const x = i * 100 + 10; return `M${x} 612L${n1((x - VX) * 2.02 + VX)} 900`; }) + 'M-10 646H1610M-10 700H1610M-10 784H1610', INK, 3, 'opacity=".5"') + face([[500, 612], [1120, 612], [1420, 900], [200, 900]], 'url(#p-sp)', 'opacity=".35"') + face([[790, 612], [830, 612], [1010, 900], [610, 900]], 'url(#p-sp)');
  b += slab(rect(420, 596, 780, 22), 0, -4, HOT, '#5a2a48') + hazard(420, 602, 780, 16, { t: 30, gold: '#eab044', ink: INK }) + face(rect(-10, 606, 436, 8), INK) + face(rect(1194, 606, 420, 8), INK) + inkline('M-10 605H420M1200 605H1610', HOT, 2, 'opacity=".7"');
  // round and round her, for years
  b += `<ellipse cx="810" cy="812" rx="356" ry="66" fill="none" stroke="#ffb890" stroke-width="30" opacity=".2"/><ellipse cx="810" cy="812" rx="340" ry="60" fill="none" stroke="${INK}" stroke-width="3" opacity=".5"/><ellipse cx="810" cy="812" rx="372" ry="73" fill="none" stroke="${INK}" stroke-width="3" opacity=".5"/>` + inkline(some(4, (i) => `M${520 + i * 11} ${858 - i}l-30 12M${1084 + i * 11} ${866 - i * 2}l26 9`), INK, 3.4, 'opacity=".7" stroke-linecap="round"');
  b += face([[736, 780], [756, 780], [720, 900], [690, 900]], '#a85a62') + face([[864, 780], [884, 780], [930, 900], [900, 900]], '#7a3f58') + inkline('M756 780L720 900M864 780L900 900', HOT, 3) + slab(rect(718, 834, 184, 9), 0, -3, HOT, '#5a2a48') + slab(rect(704, 874, 212, 12), 0, -3, HOT, '#4a2244') + `<ellipse cx="810" cy="806" rx="190" ry="26" fill="${INK}" opacity=".6"/>`;
  // where the fuel comes from, and the three lines it runs in
  b += face(rect(52, 612, 380, 12), INK, 'opacity=".4"') + slab(rect(48, 406, 378, 200), 5, -5, HOT, 'url(#p-b)') + dots([[58, 416], [416, 416], [58, 596], [416, 596]], 3.4, INK);
  b += [[266, 700, 420, 716, 648, 702, '#f4ead6'], [322, 678, 444, 702, 652, 688, '#ff9a3c'], [378, 656, 470, 686, 656, 674, '#5a9aff']].map(([x, a, c, d, e, f, col]) => { const p = `M${x} 566C${x} ${a} ${c} ${d} ${e} ${f}`; return inkline(p, INK, 17, 'stroke-linecap="round"') + inkline(p, '#6a3452', 11, 'stroke-linecap="round"') + inkline(p, HOT, 2.4, 'transform="translate(2 -4)" opacity=".7"') + slab(rect(x - 9, 578, 18, 20), 2, 0, '#fff', col); }).join('');
  // the wall with the clocks on it
  b += face(rect(1200, 532, 370, 12), INK, 'opacity=".4"') + slab(rect(1200, 164, 368, 368), -5, -5, HOT, 'url(#p-b)') + dots([[1210, 174], [1558, 174], [1210, 522], [1558, 522]], 3.4, INK) + inkline('M1306 532V612', INK, 16) + inkline('M1302 532V612', '#8a4a5c', 6) + inkline('M1440 420H1530M1440 440H1504M1440 460H1520', HOT, 5, 'opacity=".55"');
  b += slab(rect(1200, 100, 306, 40), -3, -4, HOT, INK) + ART.words(1370, 127, 'BAY PRESSURE FALLING', { size: 17, face: 'label', fill: '#ff9a6a', spacing: 1 }) + `<circle cx="1222" cy="120" r="30" fill="url(#p-r)"/><circle cx="1222" cy="120" r="7.500" fill="#ff5a44"/>`;
  // the ship's air: out of the duct in the corner, along the foot of the wall, and into the pod
  const air = 'M1440 590H1138C1066 590 1074 706 962 700'; b += inkline(air, INK, 27, 'stroke-linecap="round"') + inkline(air, '#7a92b8', 20, 'stroke-linecap="round"') + inkline(air, '#dfeaff', 4, 'transform="translate(0 -6)" opacity=".9"') + inkline('M1138 590C1066 590 1074 706 962 700', INK, 20, 'stroke-dasharray="3 8" opacity=".4"') + slab(rect(1166, 574, 14, 32), -2, 0, '#fff4dc', '#d9903c') + slab(rect(1392, 574, 14, 32), -2, 0, '#fff4dc', '#d9903c');
  b += face(rect(-10, 0, 1620, 900), 'url(#p-sd)');
  // nearest of all
  let front = slab(rect(-10, -10, 1630, 44), 0, 5, HOT, '#2a1432') + inkline(some(27, (i) => `M${i * 60} 34L${i * 60 + 30} 0L${i * 60 + 60} 34`), INK, 5) + slab(rect(640, 26, 92, 30), -3, 4, HOT, '#3a1c3c') + inkline('M686 56V112', INK, 9) + inkline('M686 56V112', HOT, 2, 'stroke-dasharray="7 5" transform="translate(-3 0)"') + slab(rect(666, 108, 40, 24), -3, 0, HOT, '#eab044') + `<path d="M686 132V150Q686 158 696 162Q712 170 706 186Q698 202 680 196Q668 190 668 178" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M682 132V151Q682 160 692 166" fill="none" stroke="${HOT}" stroke-width="2.400"/>`;
  front += [[-36, 750, 116], [66, 790, 104]].map(([x, y, w]) => { const h = 910 - y; return `<ellipse cx="${x + w / 2}" cy="${y}" rx="${w / 2}" ry="15" fill="#5a2a48"/>` + face(rect(x, y, w, h), '#1e0f28') + face(rect(x + w - 12, y, 12, h), '#8a4454') + inkline(`M${x} ${y + 44}h${w}M${x} ${y + 96}h${w}`, INK, 6) + inkline(`M${x + w} ${y}V${y + h}`, HOT, 3); }).join('') + `` + face(rect(1486, 800, 130, 60), '#241230') + inkline('M1486 860V800H1610', HOT, 3) + slab(rect(1430, 856, 190, 56), -4, -4, HOT, '#1a0d24') + face(rect(1496, 848, 62, 8), '#eab044') + inkline('M1426 878H1610', INK, 5);
  front += `<g class="lurk" data-at="1">${limb([[988, 14], [958, 96], [994, 166], [972, 222]], 21, D, 6, 0.72)}${limb([[1100, 14], [1136, 88], [1100, 150], [1120, 204]], 21, D, -6, 0.72)}<path d="M970 -10Q984 40 1010 62H1070Q1104 36 1112 -10Z" fill="${D}"/>${blank(1040, 106, 176, 0.76, D, RIM)}</g>`;
  front += `<g class="lurk" data-at="2"><clipPath id="p-ri"><path d="M0 0H1600V900H0ZM649 640A161 161 0 1 0 971 640A161 161 0 1 0 649 640Z" clip-rule="evenodd"/></clipPath><g clip-path="url(#p-ri)">${limb([[712, 560], [650, 516], [606, 566], [668, 566]], 17, D)}${blank(672, 446, -10, 0.72, D, RIM)}</g>${claws(722, 508, -26, 0.7, D)}${claws(670, 562, -62, 0.66, D)}</g>`;
  front += `<g class="lurk" data-at="3">${claws(1458, 614, 4, 0.62, D)}${claws(1540, 614, -4, 0.62, D)}<path d="M1452 618Q1448 566 1500 561Q1548 566 1546 618Z" fill="${D}"/><path d="M1455 606Q1454 568 1500 564Q1536 566 1542 596" fill="none" stroke="#ffb070" stroke-width="2.600"/></g>`;
  BAY.it = `<path d="M1620 910H1384Q1372 800 1430 756Q1470 726 1476 690H1560Q1572 726 1620 744Z" fill="${D}"/><path d="M1384 910Q1372 800 1430 756Q1470 726 1476 690" fill="none" stroke="#ffb070" stroke-width="3.400" opacity=".9"/>${blank(1518, 610, -6, 1.3, D, RIML)}${limb([[1430, 780], [1366, 720], [1392, 800], [1372, 846]], 26, D, 12, 0.9)}`;
  front += `<g class="lurk" data-at="4">${BAY.it}</g>`;
  const airy = `<defs>${glow('p-pl', '#ffb060', 0.9)}${glow('p-rl', '#ff3a34', 0.75)}${glow('p-m', '#ffc8a8', 0.34)}</defs>` + [[640, 838, 270, 34, 0], [1000, 862, 300, 36, -11]].map(([x, y, w, h, l]) => `<ellipse class="fogdrift" cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="url(#p-m)" style="animation-delay:${l}s"/>`).join('')
    + [[436, 58, 0], [1184, 58, 1]].map(([x, y, d]) => slab(rect(x - 15, y - 26, 30, 12), 0, -3, HOT, '#5a2a48') + `<path d="M${x - 12} ${y - 14}h24v14q0 10 -12 10t-12 -10z" fill="#ff5a44"/><path d="M${x - 8} ${y - 12}v12" stroke="#ffd0b0" stroke-width="3"/><ellipse class="slowblink" cx="${x}" cy="${y}" rx="210" ry="150" fill="url(#p-rl)" style="animation-delay:${d}s"/>`).join('')
    + `<circle id="rl-podbay" cx="1222" cy="120" r="120" fill="url(#p-pl)" opacity=".12"/>${surge('podbay', 810, 330, 420, 280, '#ffd8b0')}`
    + `<ellipse class="steam" cx="1150" cy="566" rx="90" ry="34" fill="url(#p-m)"/><ellipse class="steam" cx="1118" cy="556" rx="64" ry="26" fill="url(#p-m)" style="animation-delay:2.4s"/>`
    + some(12, (i) => `<circle class="sparkle" cx="${120 + (i * 173) % 1360}" cy="${200 + (i * 97) % 560}" r="${n1(1.7 + (i % 3) * 0.6)}" fill="#ffd8b0" style="animation-delay:${n1(-i * 0.6)}s"/>`);
  return { back: b, front, air: airy };
};

const WRONG_BEATS=[
  "Somewhere above the ceiling panels, something heavy shifts half a meter, then settles.",
  "The air recycler stops for four full seconds. When it resumes, it sounds like breathing.",
  "A pod lid in the cryo bay closes on its own. Nobody has been back there.",
  "Down the corridor, a maintenance light dies — then the next one. Then the next.",
  "The vent grille nearest you flexes outward, once, like something leaned on it from inside."
];
const WRONG_SOUNDS=['hullgroan','breath','airlid','lampsout','scrape'];

/* ============================================================
   THE DRAWINGS, AND THE ROOMS THEY STAND IN

   Every prop is drawn once and used twice: large in the close-up, and small
   standing in the room, so what you can see from across the bay is exactly
   what you read when you lean in.
   ============================================================ */
const C = ART.COL, I = ART.INK, W = ART.words, GL = ART.glyph;

/* ============================================================
   ROOM 1 — THE CRYO BAY
   The locker's wheels wear four pictograms; the pipe run gives each a colour
   and the cargo crate's diamond gives each colour a number. The evacuation
   plan is a maze of welded hatches with one way through it, walked on the
   terminal's keys. And the lift wants five digits that are written twice in
   this bay — frosted over on the pods, cracked across on the terminal —
   and whole in neither place.
   ============================================================ */
const P = { hull: '#1c2836', edge: '#31465c', dark: '#0a0e14', deep: '#05080d', plate: '#c2cad2', plateInk: '#27313a',
            steel: '#3d4d5b', amber: '#ffb45e', crt: '#3fd68c', ice: '#cfeeff', cyan: '#7fd4ff', warn: '#c94a3d' };
const { n1, some, rect, arc, line, face, side, slab, fade, across, glow, surge, dots, inkline, plates } = ART.paint;
const PLATE = '#f2ead8', PLATE_INK = '#1c2b3b';
/** Steel, painted once: lit at the top, night at the bottom. */
const STEEL = fade('st', [0, '#7fb0cc'], [0.42, '#47708c'], [1, '#1f374b']), ROUND = fade('rd', [0, '#8fb8d0'], [0.2, '#eaf8ff'], [0.36, '#7fa6c0'], [0.72, '#3f627c'], [1, '#1c3042']);
/** A tube of glass with a picture on it, in a steel surround. */
const crtFrame = (w, h, k = 20, steel = STEEL, edge = LIT) => `<defs>${steel}${glow('sc', '#1f8a5a', 0.6)}</defs>${slab(rect(8, 10, w - 16, h - 18), -5, -6, edge, 'url(#st)')}${dots([[20, 22], [w - 20, 22], [20, h - 20], [w - 20, h - 20]], 3.6, SEAM)}${face(rect(k + 6, k + 8, w - 2 * k - 12, h - 2 * k - 14), '#04140e')}<ellipse cx="${w / 2}" cy="${h / 2}" rx="${w * 0.46}" ry="${h * 0.44}" fill="url(#sc)"/>${inkline(some(Math.floor((h - 2 * k - 20) / 8), (i) => `M${k + 8} ${k + 14 + i * 8}H${w - k - 8}`), '#3fd68c', 1, 'opacity=".07"')}${inkline(`M${k + 6} ${h - k - 5}H${w - k - 5}V${k + 8}`, edge, 3)}`;

/* ---- the pipe run: a colour for every pictogram (and one pipe that is on no wheel) ---- */
const PIPE_CODE = [['blue', 'snowflake'], ['white', 'fan'], ['yellow', 'bolt'], ['green', 'droplet'], ['red', 'trefoil']];
const pipesArt = { w: 720, h: 284, body: (() => {
  let b = `<defs>${ROUND}</defs>` + [96, 624].map((x) => slab(rect(x - 10, 4, 20, 276), -3, 0, '#6f9cba', '#22384c')).join('');
  PIPE_CODE.forEach(([col, glyph], i) => {
    const y = 16 + i * 54;
    b += face(rect(0, y, 720, 36), 'url(#rd)');
    b += face(rect(150, y, 118, 36), C[col]) + face(rect(150, y + 5, 118, 8), '#fff', 'opacity=".4"') + face(rect(150, y + 26, 118, 10), '#0a1024', 'opacity=".3"') + inkline(`M150 ${y}v36M268 ${y}v36`, '#1c3042', 3);
    b += [40, 680].map((x) => face(rect(x - 9, y - 5, 18, 46), 'url(#rd)') + inkline(`M${x + 9} ${y - 5}v46`, '#1c3042', 3)).join('');
    b += slab(rect(330, y - 6, 64, 48), -4, -4, '#ffffff', PLATE) + GL(glyph, 345, y + 1, 34, PLATE_INK) + dots([[336, y], [388, y], [336, y + 36], [388, y + 36]], 2, '#8a8a90');
  });
  return b;
})() };

/* ---- the crate: a number for every colour ---- */
const DIAMOND = { top: ['red', 8], left: ['blue', 3], right: ['yellow', 7], bottom: ['green', 5] };
const crateArt = { w: 420, h: 330, body: (() => {
  let b = `<defs>${STEEL}</defs><ellipse cx="210" cy="320" rx="206" ry="9" fill="#060c16" opacity=".55"/>` + slab(rect(8, 42, 396, 274), 7, -9, LIT, 'url(#st)');
  b += some(9, (i) => face(rect(40 + i * 40, 62, 18, 236), i % 2 ? '#9fcfe8' : '#0c1826', `opacity="${i % 2 ? 0.16 : 0.24}"`)) + face(rect(8, 42, 396, 18), '#8fc0da') + face(rect(8, 298, 396, 18), '#16283a');
  b += [[8, 42], [370, 42], [8, 282], [370, 282]].map(([x, y]) => slab(rect(x, y, 34, 34), 3, -3, '#dff4ff', '#5c8aa6') + dots([[x + 17, y + 17]], 5, SEAM)).join('');
  const cx = 210, cy = 176, r = 112, q = r / 2, k = q - 3;
  const quad = { top: [cx, cy - q], right: [cx + q, cy], bottom: [cx, cy + q], left: [cx - q, cy] };
  const ink = { red: '#fff4e0', blue: '#f1f6ff', yellow: '#2a1e0c', green: '#0e2414' };
  b += face([[cx + 6, cy - r - 4], [cx + r + 18, cy + 8], [cx + 6, cy + r + 20], [cx - r - 6, cy + 8]], '#0a1422', 'opacity=".45"') + slab([[cx, cy - r - 11], [cx + r + 11, cy], [cx, cy + r + 11], [cx - r - 11, cy]], 3, -4, '#ffffff', PLATE);
  Object.keys(quad).forEach((s) => {
    const [x, y] = quad[s], [col, n] = DIAMOND[s];
    b += face([[x, y - k], [x + k, y], [x, y + k], [x - k, y]], C[col]) + face([[x, y], [x + k, y], [x, y + k], [x - k, y]], '#0a1024', 'opacity=".14"') + W(x, y + 17, String(n), { size: 50, face: 'num', weight: 700, fill: ink[col] });
  });
  return b;
})() };

/* ---- the locker ---- */
const LOCKER_WHEELS = ['bolt', 'snowflake', 'trefoil', 'droplet'];
const LOCKER_CODE = LOCKER_WHEELS.map(g => {
  const col = PIPE_CODE.find(p => p[1] === g)[0];
  return Object.values(DIAMOND).find(d => d[0] === col)[1];
}).join('');
function lockerBody(open) {
  let b = `<defs>${STEEL}${glow('lk', P.amber, 0.8)}</defs><ellipse cx="62" cy="270" rx="64" ry="5" fill="#060c16" opacity=".6"/>` + slab(rect(6, 8, 114, 258), -5, -6, LIT, 'url(#st)');
  b += hazard(6, 246, 114, 20, { t: 24 }) + face(rect(6, 246, 114, 20), '#08101c', 'opacity=".3"');
  const slots = (x) => some(3, (i) => face(rect(x, 24 + i * 11, 34, 6), '#0c1826') + inkline(`M${x} ${31 + i * 11}h34`, '#a9d2ea', 1.6));
  b += slots(16);
  if (!open) {
    b += slots(76) + inkline('M62 8V246', SEAM, 3.4) + inkline('M65 8V246', '#8fc0da', 1.6) + inkline('M12 60V236M114 60V236', '#0c1826', 2, 'opacity=".4"');
    b += slab(rect(66, 116, 48, 28), -2, -3, '#fff0c0', '#c9943c') + some(4, (i) => face(rect(69.5 + i * 10.8, 121, 8.6, 18), '#1c1408'));
  } else {
    b += face(rect(62, 10, 56, 236), '#0c1826') + face(rect(62, 10, 5, 236), '#06101a') + `<circle cx="90" cy="134" r="50" fill="url(#lk)"/>` + slab(rect(62, 148, 56, 7), 0, -3, '#ffd0a0', '#33526a') + slab(rect(72, 125, 36, 20), -2, -3, '#ffe6c0', '#5c7a8e') + face(rect(79, 130, 22, 10), P.amber);
    b += face([[118, 10], [131, 22], [131, 252], [118, 246]], '#35566f') + inkline('M118 10L131 22V252', '#ffd0a0', 2.4) + inkline('M122 40v30M127 44v30', '#0c1826', 2);
  }
  return b;
}
const cellFig = ART.svg(460, 240, (() => {
  let b = `<defs>${STEEL}${glow('cl', P.amber, 0.5)}</defs>` + slab(rect(10, 196, 440, 20), 0, -6, LIT, '#22384c') + `<circle cx="230" cy="136" r="190" fill="url(#cl)"/>`;
  b += slab(rect(50, 112, 32, 54), -3, -5, '#fff0d0', '#c9943c') + slab(rect(380, 112, 30, 54), -3, -5, '#fff0d0', '#c9943c') + slab([[92, 86], [370, 86], [386, 102], [386, 176], [370, 192], [92, 192], [76, 176], [76, 102]], -4, -6, '#dff4ff', 'url(#st)') + face(rect(76, 100, 310, 9), '#dff4ff', 'opacity=".4"') + dots([[90, 108], [372, 108], [90, 172], [372, 172]], 3.4, SEAM);
  b += face(rect(148, 110, 164, 54), '#0c1624') + some(4, (i) => face(rect(162 + i * 36, 121, 26, 32), P.amber, `opacity="${i < 3 ? 1 : 0.2}"`) + (i < 3 ? face(rect(162 + i * 36, 121, 26, 7), '#fff0d0') : '')) + inkline('M148 164H312', '#a9d2ea', 2.4) + GL('bolt', 98, 117, 40, '#ffd98a');
  return b;
})());

/* ---- the evacuation plan: nine compartments, and most of the hatches between them welded ---- */
const PLAN = [['antenna', 'bulb', 'lift'], ['leaf', 'kettle', 'fan'], ['snowflake', 'medic', 'pump']];
const OPEN = ['2,0|2,1', '2,1|1,1', '1,1|1,0', '1,0|0,0', '0,0|0,1', '0,1|0,2'];
const isOpen = (r1, c1, r2, c2) => OPEN.includes(`${r1},${c1}|${r2},${c2}`) || OPEN.includes(`${r2},${c2}|${r1},${c1}`);
/** The one way through: walked out here rather than typed, so the plan and the lock cannot disagree. */
const ROUTE = (() => {
  const walk = (r, c, seen) => {
    if (PLAN[r][c] === 'lift') return [[r, c]];
    for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const nr = r + dr, nc = c + dc;
      if (nr < 0 || nc < 0 || nr > 2 || nc > 2 || seen.has(nr + ',' + nc) || !isOpen(r, c, nr, nc)) continue;
      const rest = walk(nr, nc, new Set([...seen, nr + ',' + nc]));
      if (rest) return [[r, c], ...rest];
    }
    return null;
  };
  return walk(2, 0, new Set(['2,0'])).map(([r, c]) => PLAN[r][c]);
})();
const placardArt = { w: 560, h: 610, body: (() => {
  const X0 = 40, Y0 = 92, S = 160, wall = PLATE_INK, RED = '#cf4636';
  let b = face(rect(14, 16, 540, 588), '#08101c', 'opacity=".4"') + slab(rect(8, 10, 540, 586), -5, -6, '#ffffff', PLATE) + face(rect(8, 10, 540, 54), RED) + face(rect(8, 10, 540, 7), '#ff9a80');
  b += GL('lift', 254, 14, 44, '#fff4dc') + inkline('M150 37h70M208 25l14 12l-14 12M400 37h-70M342 25l-14 12l14 12', '#fff4dc', 5, 'stroke-linecap="round" stroke-linejoin="round"') + dots([[24, 80], [532, 80], [24, 582], [532, 582]], 5, '#9a9284');
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const x = X0 + c * S, y = Y0 + r * S, g = PLAN[r][c];
    b += face(rect(x, y, S, S), (r + c) % 2 ? '#e3dcca' : '#ebe4d3') + GL(g, x + 44, y + 44, 72, PLATE_INK);
    if (g === 'snowflake') b += `<rect x="${x + 12}" y="${y + 12}" width="${S - 24}" height="${S - 24}" rx="8" fill="none" stroke="${RED}" stroke-width="5" stroke-dasharray="14 8"/>` + ART.pin(x + 30, y + 30);
    if (g === 'lift') b += `<rect x="${x + 12}" y="${y + 12}" width="${S - 24}" height="${S - 24}" rx="8" fill="none" stroke="#2f8f55" stroke-width="6"/>`;
  }
  b += `<rect x="${X0}" y="${Y0}" width="${3 * S}" height="${3 * S}" fill="none" stroke="${wall}" stroke-width="10"/>`;
  const hatch = (x, y, vert, open) => {
    // a wall between two compartments, with a doorway in the middle of it: clear, or welded shut
    const len = S, door = 58, a = (len - door) / 2;
    const seg = (s, e) => vert ? `<path d="M${x} ${y + s}V${y + e}" stroke="${wall}" stroke-width="10"/>` : `<path d="M${x + s} ${y}H${x + e}" stroke="${wall}" stroke-width="10"/>`;
    let h = seg(0, a) + seg(a + door, len);
    const mx = vert ? x : x + len / 2, my = vert ? y + len / 2 : y;
    if (open) h += vert ? `<path d="M${x - 9} ${y + a}h18M${x - 9} ${y + a + door}h18" stroke="${wall}" stroke-width="5"/>` : `<path d="M${x + a} ${y - 9}v18M${x + a + door} ${y - 9}v18" stroke="${wall}" stroke-width="5"/>`;
    else {
      h += face(vert ? rect(x - 9, y + a, 18, door) : rect(x + a, y - 9, door, 18), '#8fa6b6') + (vert ? inkline(`M${x - 8} ${y + a}v${door}`, '#dff0fa', 2.4) : inkline(`M${x + a} ${y - 8}h${door}`, '#dff0fa', 2.4));
      h += `<path d="M${mx - 13} ${my - 13}L${mx + 13} ${my + 13}M${mx + 13} ${my - 13}L${mx - 13} ${my + 13}" stroke="${RED}" stroke-width="6.5" stroke-linecap="round"/>`;
    }
    return h;
  };
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) b += hatch(X0 + (c + 1) * S, Y0 + r * S, true, isOpen(r, c, r, c + 1));
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) b += hatch(X0 + c * S, Y0 + (r + 1) * S, false, isOpen(r, c, r + 1, c));
  return b;
})() };

/* ---- the terminal: the same nine pictures, on keys that are laid out some other way ---- */
const PAD = [['fan', 'medic', 'bulb'], ['lift', 'pump', 'snowflake'], ['leaf', 'antenna', 'kettle']];
const padFig = ART.svg(440, 440, (() => {
  let b = crtFrame(440, 440, 22);
  PAD.forEach((row, r) => row.forEach((g, c) => {
    const x = 110 + c * 110, y = 110 + r * 110;
    b += `<g data-key="${g}" data-x="${x}" data-y="${y}"><circle cx="${x}" cy="${y}" r="43" fill="#0f3a28"/><circle cx="${x}" cy="${y}" r="42" fill="none" stroke="#5ff0a8" stroke-width="3"/>`
      + GL(g, x - 25, y - 25, 50, '#7dffbe') + `<circle class="hit-show" cx="${x}" cy="${y}" r="48" fill="none" stroke="${P.amber}" stroke-width="5"/></g>`;
  }));
  return b;
})());
/* ---- seven-segment digits, and the five that matter ---- */
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
function seg7(x, y, w, h, digit, on, ghost) {
  const t = w * .2, hh = h / 2;
  const bar = { a: [x + t * .7, y, w - t * 1.4, t], g: [x + t * .7, y + hh - t / 2, w - t * 1.4, t], d: [x + t * .7, y + h - t, w - t * 1.4, t],
                f: [x, y + t * .7, t, hh - t * 1.05], b: [x + w - t, y + t * .7, t, hh - t * 1.05],
                e: [x, y + hh + t * .35, t, hh - t * 1.05], c: [x + w - t, y + hh + t * .35, t, hh - t * 1.05] };
  return Object.keys(bar).map(k => {
    const [bx, by, bw, bh] = bar[k], lit = digit != null && SEG[digit].includes(k);
    return `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="${(t * .4).toFixed(1)}" fill="${on}" opacity="${lit ? 1 : ghost}"/>`;
  }).join('');
}
const POD_READS = { 1: 3, 2: 9, 3: 5, 5: 6, 6: 7 };          // pod number -> what its readout says (pod 4 is yours, and dark)
const LIFT_CODE = Object.keys(POD_READS).map(k => POD_READS[k]).join('');

function terminalBody(open) {
  let b = `<defs>${STEEL}${glow('tg', '#1f9a62', 0.7)}</defs><ellipse cx="75" cy="176" rx="62" ry="4" fill="#060c16" opacity=".6"/>` + slab([[58, 112], [96, 112], [100, 170], [52, 170]], -4, 0, '#8fc0da', '#22384c') + slab(rect(28, 168, 94, 9), 0, -4, LIT, '#2c475c');
  b += slab(rect(6, 7, 140, 106), -4, -5, LIT, 'url(#st)') + face(rect(14, 14, 122, 88), '#04140e') + `<ellipse cx="75" cy="58" rx="58" ry="42" fill="url(#tg)"/>` + inkline('M14 102H136V14', '#8fc4de', 2);
  if (!open) [0, 1, 2].forEach(r => [0, 1, 2].forEach(c => b += `<circle cx="${47 + c * 28}" cy="${32 + r * 26}" r="7" fill="none" stroke="${P.crt}" stroke-width="2.5" opacity=".85"/>`));
  else {
    // What is on the screen in the room is what is on it close up: the same six columns, drawn by the same
    // hand from the same numbers. (It once showed five made-up shapes here, and they could be read — wrongly.)
    [1, 2, 3, 4, 5, 6].forEach((n, i) => {
      const x = 19.5 + i * 19.6;
      b += POD_READS[n] != null ? seg7(x, 27, 13, 36, POD_READS[n], P.crt, 0) : `<rect x="${x + 2}" y="35" width="9" height="2.6" rx="1" fill="${P.crt}" opacity=".4"/>`;
    });
    b += `<path d="M14 43l22 -3l18 4l26 -4l20 4l36 -3V102H14Z" fill="#020604"/><path d="M14 43l22 -3l18 4l26 -4l20 4l36 -3" fill="none" stroke="#8fb8a2" stroke-width="1.5" opacity=".7"/>`;
  }
  return b;
}

/* what the terminal shows once it is in: the readouts' upper halves, and dead glass below the crack */
const telemetryFig = ART.svg(680, 330, (() => {
  let b = crtFrame(680, 330, 18);
  const top = 96, dw = 52, dh = 150, t = dw * .2;
  [1, 2, 3, 4, 5, 6].forEach((n, i) => {
    const x = 62 + i * 100;
    b += GL('snowflake', x - 6, 38, 22, P.crt) + W(x + 34, 58, String(n), { size: 26, face: 'num', weight: 700, fill: P.crt });
    b += POD_READS[n] != null ? seg7(x, top, dw, dh, POD_READS[n], P.crt, .1)
      : `<path d="M${x + 6} ${top + 40}h${dw - 12}" stroke="${P.crt}" stroke-width="6" opacity=".35" stroke-linecap="round"/>`;
  });
  // everything from just above the middle bars down is lost
  const cy = top + dh / 2 - t / 2 - 12;
  const crack = `M24 ${cy + 4}l58 -9l44 11l70 -12l52 13l84 -10l60 9l76 -12l64 10l58 -8l66 7`;
  b += `<path d="${crack}V306H24Z" fill="#03080c"/><path d="${crack}" fill="none" stroke="#d8fff0" stroke-width="2.6" opacity=".85"/>`;
  b += `<path d="M196 ${cy - 8}l30 60l-18 44M452 ${cy - 6}l-26 52l22 70M82 ${cy - 5}l-20 90" fill="none" stroke="#a8e0c8" stroke-width="1.8" opacity=".55"/><path d="M196 ${cy - 8}l30 60l60 -54ZM452 ${cy - 6}l-26 52l-40 -52Z" fill="#8fe8c0" opacity=".07"/>`;
  [0, 1, 2].forEach(i => b += `<rect x="${90 + i * 190}" y="${cy + 40 + i * 28}" width="${120 - i * 26}" height="3" fill="${P.crt}" opacity=".12"/>`);
  return b;
})());

/* the pods themselves: each readout iced over from the top down to just above its middle bar */
const podsArt = { w: 870, h: 304, body: (() => {
  const shell = (x, y, w, h, r, k = 8) => [...arc(x + r, y + r, r, r, 180, 270, 6), ...arc(x + w - r, y + r, r, r, 270, 360, 6), [x + w, y + h - k], [x + w - k, y + h], [x + k, y + h], [x, y + h - k]];
  let b = `<defs>${STEEL}${fade('gl', [0, '#b8e8fa'], [0.24, '#4f9cc0'], [0.6, '#1f526e'], [1, '#0d2436'])}${fade('op', [0, '#0b2436'], [0.5, '#17607f'], [1, '#8ff4ff'])}${fade('fr', [0, '#ffffff'], [1, '#a8dcf4'])}</defs>`;
  [1, 2, 3, 4, 5, 6].forEach((n, i) => {
    const x = i * 150, open = n === 4, glass = shell(x + 15, 30, 88, 150, 26, 10);
    b += face(rect(x + 24, 290, 70, 12), '#16283a') + slab(shell(x, 6, 116, 290, 44), 3, -4, LIT, 'url(#st)') + inkline(line(shell(x + 8, 14, 100, 274, 38)) + 'Z', '#0c1826', 2.4, 'opacity=".35"') + face(shell(x + 11, 26, 96, 158, 29, 11), '#16283a') + face(glass, open ? 'url(#op)' : 'url(#gl)');
    if (open) b += inkline(some(5, (j) => `M${x + 22} ${70 + j * 24}Q${x + 59} ${80 + j * 24} ${x + 96} ${70 + j * 24}`), '#dffcff', 3, 'opacity=".28"') + inkline(`M${x + 40} 34q-10 60 8 104M${x + 78} 34q12 40 -4 78`, '#0b2436', 5, 'stroke-linecap="round"') + `<path d="M${x + 15} 48L${x - 9} 36V170L${x + 15} 178Z" fill="#8fe0f5" opacity=".55"/>` + inkline(`M${x + 15} 48L${x - 9} 36V170L${x + 15} 178`, '#eafcff', 3);
    else b += `<path d="M${x + 59} 74q17 0 17 20q0 13 -8 20q24 6 24 44v12H${x + 26}v-12q0 -38 24 -44q-8 -7 -8 -20q0 -20 17 -20z" fill="#0a2030" opacity=".62"/><path d="M${x + 15} 116L${x + 74} 30H${x + 92}L${x + 15} 148Z" fill="#fff" opacity=".2"/><path d="M${x + 15} 180V140q10 6 14 20q14 -6 24 6q14 -10 28 2q8 -16 22 -18V170L${x + 93} 180Z" fill="#e6f8ff" opacity=".8"/>`;
    b += W(x + 59, 207, String(n), { size: 24, face: 'num', weight: 700, fill: '#eaf8ff' });
    // the readout
    const rx = x + 23, ry = 218, rw = 72, rh = 66, dw = 30, dh = 50, t = dw * .2;
    b += slab(rect(rx, ry, rw, rh), 2, -3, '#a9d2ea', '#0c1624');
    if (open) { b += inkline(`M${rx + 24} ${ry + rh / 2}h${rw - 48}`, P.amber, 5, 'opacity=".4" stroke-linecap="round"'); return; }
    const dx = rx + (rw - dw) / 2, dy = ry + 8;
    b += seg7(dx, dy, dw, dh, POD_READS[n], P.amber, .1);
    // Frost comes down to just past the ends of the upper bars, so nothing of the top half shows —
    // and the icicles hang either side of the digit, never across what is left of it.
    const fy = dy + dh / 2 - t * .35 + 1.5;
    b += `<path d="M${rx - 5} ${ry - 7}h${rw + 10}V${fy}h-4l-5 13l-6 -13H${dx + dw + 2}H${dx - 2}h-5l-5 16l-6 -16H${rx - 5}Z" fill="url(#fr)"/>`
      + `<path d="M${rx - 5} ${ry - 5}q14 7 30 1t28 2t24 -3V${ry - 9}H${rx - 5}Z" fill="#fff"/>` + inkline(`M${rx + 4} ${fy - 3}h${rw - 8}`, '#7fc0e0', 2, 'opacity=".6"');
  });
  return b;
})() };

/* ---- the lift ---- */
function liftBody(st) {
  const lamp = st.solved ? '#5fe09a' : st.live ? P.amber : '#1a222b', warm = '#ffd0a0';
  let b = `<defs>${STEEL}${glow('ll', st.solved ? '#5fe09a' : P.amber, 0.9)}${fade('in', [0, '#fff4d0'], [1, '#e89a4a'])}</defs>` + slab(rect(16, 7, 68, 27), -3, -4, warm, '#22384c') + GL('lift', 38, 9, 24, st.live ? '#ffc46a' : '#8fb4c8');
  b += slab(rect(4, 45, 94, 303), -4, -5, warm, 'url(#st)') + face(rect(11, 52, 80, 296), '#0c1624') + hazard(11, 336, 80, 12, { t: 20 });
  if (st.solved) b += face(rect(11, 52, 80, 284), 'url(#in)') + face(rect(11, 52, 14, 284), '#22384c') + face(rect(77, 52, 14, 284), '#22384c') + inkline('M25 52V336M77 52V336', warm, 2) + inkline('M25 120H77M25 210H77', '#a85a2c', 2, 'opacity=".5"');
  else b += [[11, 39], [52, 39]].map(([x, w]) => face(rect(x, 52, w, 284), 'url(#st)') + face(rect(x, 52, w, 7), warm, 'opacity=".55"') + inkline(`M${x + 8} 74h${w - 16}v96h${16 - w}zM${x + 8} 186h${w - 16}v126h${16 - w}z`, '#0c1826', 2.4, 'opacity=".55"') + inkline(`M${x + 8} 171h${w - 16}M${x + 8} 313h${w - 16}`, '#a9d2ea', 1.6, 'opacity=".7"')).join('') + inkline('M51 52V336', SEAM, 3.4);
  b += slab(rect(103, 152, 21, 46), -2, -3, st.live ? warm : '#8fc0da', '#22384c') + (lamp === '#1a222b' ? '' : `<circle cx="113.500" cy="162" r="17" fill="url(#ll)"/>`) + `<circle cx="113.500" cy="162" r="4.500" fill="${lamp}"/>`;
  b += some(3, (r) => some(2, (c) => face(rect(106.5 + c * 8, 172 + r * 8, 5.8, 5.8), st.live ? PLATE : '#0c1826')));
  return b;
}

const POS1 = {
  pipes:    { x: 23.5, y: 17.4, w: 15.8, h: 10.9 },
  pods:     { x: 3.75, y: 35.3, w: 54.4, h: 33.8 },
  terminal: { x: 60.9, y: 46.7, w: 9.4,  h: 20 },
  placard:  { x: 72.3, y: 35,   w: 6.6,  h: 12.8 },
  locker:   { x: 80.6, y: 39.4, w: 7.6,  h: 30.6 },
  lift:     { x: 90.4, y: 31.6, w: 7.75, h: 39.1 },
  crate:    { x: 26.9, y: 76.4, w: 10.6, h: 14.8 },
};

const ROOM1 = {
  id:'cryobay', name:'Room 1 — The Cryo Bay', floor:'#0f1c2b', scene:'cryobay',
  stageFx:'drift',
  relays:[{el:'rl-cryobay',mode:'pulse',period:3.8}],
  intro:"You wake choking on cryo-fluid, forty years past your wake date. The other pods are dark.",
  objective:"<b>Glowing rings</b> mark what is worth a closer look. A lock shows you the kind of answer it wants — the answer itself is always somewhere else in the bay.",
  entryBeat:"The bay's ceiling panels creak, one after another, in a slow line from the vent to the door — the sound of weight moving where no crew could walk.",
  entrySound:'hullgroan',
  completeText:"The lift takes the number and grinds upward toward the bridge. Behind you, in the bay, a pod lid whines open. You do not go back to check.",
  chain:`The locker's four wheels wear a bolt, a snowflake, a trefoil and a drop; the pipe run gives each pictogram a colour and the diamond on the cargo crate gives each colour a number: ${LOCKER_CODE} → the evacuation plan shows nine compartments with most of the hatches between them welded; the one open way from the cryo bay to the lift runs ${ROUTE.join(', ')}, pressed in that order on the terminal → its cracked screen shows the top halves of the five pod readouts and the frosted pods show the bottom halves: ${LIFT_CODE}, keyed into the lift once the power cell from the locker is in it.`,
  objects:[
    { id:'pipes', icon:'🧯', name:'Pipe Run', pos:POS1.pipes,
      desc:"Five service pipes along the bulkhead, each with a band of paint and a tag riveted beside it.",
      figure:ART.svg(pipesArt.w, pipesArt.h, pipesArt.body),
      sprite:ART.sprite(POS1.pipes, pipesArt.w, pipesArt.h, pipesArt.body) },
    { id:'crate', icon:'📦', name:'Cargo Crate', pos:POS1.crate,
      desc:"Never unloaded. The hazard diamond on its side is the brightest thing in the bay.",
      figure:ART.svg(crateArt.w, crateArt.h, crateArt.body),
      sprite:ART.sprite(POS1.crate, crateArt.w, crateArt.h, crateArt.body) },
    { id:'locker', icon:'🗄️', name:'Maintenance Locker', pos:POS1.locker,
      desc:"Still shut, which is more than can be said for most things on this deck. Four wheels, a pictogram over each.",
      sprite:st=>ART.sprite(POS1.locker, 134, 275, lockerBody(st.solved)),
      puzzle:{ type:'combo', made:'brass', opens:'seal', from:['pipes','crate'],
        wheels:LOCKER_WHEELS.map(g=>({ mark:{ glyph:g } })), faces:'0123456789', answer:LOCKER_CODE,
        hints:[
          "Four wheels, and over each one a pictogram: a bolt, a snowflake, a trefoil, a drop. The same four pictures are riveted up somewhere else in this bay.",
          "The tags on the pipe run give every pictogram a colour, and the diamond on the cargo crate gives every colour a number. The fan's pipe is on no wheel.",
          `Bolt is yellow, snowflake is blue, trefoil is red, the drop is green: ${LOCKER_CODE.split('').join(', ')}.`
        ],
        solvedText:"The door comes open on a breath of cold. On the shelf, still showing charge: a power cell, with a keypad's fitting on one end.",
        inside:{ name:'From the locker', figure:cellFig } } },
    { id:'placard', icon:'🚪', name:'Evacuation Plan', pos:POS1.placard,
      desc:"This deck, compartment by compartment. Somebody has been round it since with a welding torch and a red pen.",
      figure:ART.svg(placardArt.w, placardArt.h, placardArt.body),
      sprite:ART.sprite(POS1.placard, placardArt.w, placardArt.h, placardArt.body, { rot: 2 }) },
    { id:'terminal', icon:'🖥️', name:'Medical Terminal', pos:POS1.terminal,
      desc:"Locked to a pattern: nine keys, and it wants seven of them in the right order.",
      sprite:st=>ART.sprite(POS1.terminal, 150, 180, terminalBody(st.solved)),
      puzzle:{ type:'press', opens:'screen', feel:'panel', from:['placard'], figure:padFig, slots:ROUTE.length, trail:true, answer:ROUTE,
        hints:[
          "Nine keys with nine pictures on them — the same nine pictures as the compartments on the evacuation plan.",
          "On the plan most of the hatches are welded. Only one way runs from the pin in the cryo bay to the lift: press the compartments in the order you would walk through them, starting where you are standing.",
          `${ROUTE.map((g, i) => i ? g : g[0].toUpperCase() + g.slice(1)).join(', ')}.`
        ],
        solvedText:"The screen wakes behind its crack: pod telemetry, six columns of it, and the lower half of every one lost in dead glass.",
        inside:{ name:'Pod telemetry', figure:telemetryFig } } },
    { id:'pods', icon:'🧊', name:'Cryo Pods', pos:POS1.pods,
      desc:"Six pods. The fourth is yours, and open. The readouts on the other five are still lit under forty years of frost.",
      figure:ART.svg(podsArt.w, podsArt.h, podsArt.body),
      sprite:ART.sprite(POS1.pods, podsArt.w, podsArt.h, podsArt.body) },
    { id:'lift', icon:'🛗', name:'Bridge Lift', pos:POS1.lift, needs:'locker',
      desc:"The only way off this deck that has not been welded. Its keypad has a cell in it now, and five empty places on the display.",
      deadDesc:"The only way off this deck that has not been welded. Its keypad is dark, and where a power cell should sit there is an empty cradle.",
      sprite:st=>ART.sprite(POS1.lift, 126, 350, liftBody(st)),
      puzzle:{ type:'keypad', made:'steel', opens:'motor', feel:'panel', from:['terminal','pods'], answer:LIFT_CODE,
        hints:[
          "Five digits. There is one five-figure number in this bay, and it is written in two places — neither of which shows you all of it.",
          "The readouts on the pods are frosted over on top. The same five readouts on the medical terminal are lost below the crack. Put the top half of each on its bottom half.",
          `Pods 1, 2, 3, 5 and 6 read ${LIFT_CODE.split('').join(', ')}.`
        ],
        solvedText:"The pad takes the number. Somewhere above you a motor that has not turned in forty years turns." } },
  ]
};

/* ============================================================
   ROOM 2 — THE BRIDGE
   Five keys on the captain's armrest are worn to bare metal, and they spell
   what opens his log. The sky in the viewport is read twice: against the
   star chart, for the four figures he ringed on the glass; and through the
   star wheel from his drawer, turned until its slot shows the same sky, for
   the hour. With the dish on its heading the beacon comes through, a run of
   coloured pulses to be sent back; engineering's scope wakes, and shows how
   far each rod is to be drawn.
   ============================================================ */

/* ---- the sky ---- */
const STARS = {
  crown:  { pts: [[6, 64], [28, 28], [50, 60], [72, 28], [94, 64]], lines: [[0, 1], [1, 2], [2, 3], [3, 4]] },
  fish:   { pts: [[8, 50], [38, 26], [66, 50], [38, 74], [94, 28], [94, 72]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [2, 5]] },
  key:    { pts: [[8, 50], [24, 32], [40, 50], [24, 68], [68, 50], [94, 50], [68, 74]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [4, 5], [4, 6]] },
  snake:  { pts: [[4, 74], [22, 44], [42, 68], [60, 38], [78, 62], [96, 30]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] },
  bird:   { pts: [[5, 18], [27, 46], [50, 74], [73, 46], [95, 18], [50, 96]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5]] },
  anchor: { pts: [[50, 6], [50, 42], [50, 90], [26, 36], [74, 36], [18, 66], [82, 66]], lines: [[0, 1], [1, 2], [3, 1], [1, 4], [5, 2], [2, 6]] },
  crab:   { pts: [[30, 46], [50, 36], [70, 46], [70, 68], [50, 78], [30, 68], [10, 22], [90, 22]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [2, 7]] },
  bell:   { pts: [[50, 8], [30, 40], [20, 74], [80, 74], [70, 40], [50, 94]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [2, 5], [5, 3]] },
};
/* Where everything lies on the star wheel when it is turned to match the window. The slot runs across
   the wheel's middle: 380 wide, 72 tall. Five figures are in it; three are round the back. */
const SKY = 60, SLOT = { w: 380, h: 72 };
const IN_VIEW = [['fish', -150, 3], ['crown', -75, -3], ['bird', 0, 4], ['snake', 75, -2], ['key', 150, 2]];
const ROUND_BACK = [['anchor', -96, -118], ['crab', 4, 128], ['bell', 104, -112]];
const RINGED = ['crown', 'key', 'fish', 'snake'];                 // in the order the captain numbered them
const skyStars = (() => {
  const bright = [];
  [...IN_VIEW, ...ROUND_BACK].forEach(([name, cx, cy]) => STARS[name].pts.forEach(([px, py]) =>
    bright.push({ x: cx + (px - 50) * SKY / 100, y: cy + (py - 50) * SKY / 100, big: true })));
  // the rest of the sky: faint, scattered, and the same every time
  let seed = 20441; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const faint = [];
  for (let n = 0; faint.length < 54 && n < 4000; n++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 196, x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (bright.some(s => Math.hypot(s.x - x, s.y - y) < 9) || faint.some(s => Math.hypot(s.x - x, s.y - y) < 12)) continue;
    faint.push({ x, y, big: false });
  }
  return [...bright, ...faint];
})();
const star = (x, y, r, big, halo = true) => big
  ? (halo ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 2.5).toFixed(1)}" fill="#dfe4ff" opacity=".2"/>` : '') + `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#fffaf0"/>`
  : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * .5).toFixed(1)}" fill="#a9b4e8" opacity=".8"/>`;
/** The bridge is painted another blue than the decks below it, and all her light comes in at the front. */
const INDIGO = fade('st', [0, '#97a8e6'], [0.42, '#5363a6'], [1, '#232c5a']), COOL = '#c8d2ff', ROSE = '#ffb79c', BRASS = '#d9a24e', BRASS_LIT = '#ffe6a8';

/* the viewport: the slot's worth of sky, with four figures ringed and numbered in grease pencil */
const VS = 880 / SLOT.w;
const viewArt = { w: 880, h: +(SLOT.h * VS).toFixed(1), body: (() => {
  const X = x => (x + SLOT.w / 2) * VS, Y = y => (y + SLOT.h / 2) * VS, wax = '#ffe79a';
  let b = '';
  skyStars.filter(s => Math.abs(s.x) <= SLOT.w / 2 && Math.abs(s.y) <= SLOT.h / 2).forEach(s => b += star(X(s.x), Y(s.y), 4.8, s.big));
  RINGED.forEach((name, i) => {
    const [, cx, cy] = IN_VIEW.find(v => v[0] === name), x = X(cx), y = Y(cy);
    b += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="80" ry="74" fill="none" stroke="${wax}" stroke-width="4.5" stroke-linecap="round" opacity=".78" transform="rotate(${[-8, 11, -5, 7][i]} ${x.toFixed(1)} ${y.toFixed(1)})" stroke-dasharray="330 12 120 10"/>`;
    b += W(x - 62, y - 44, String(i + 1), { size: 44, face: 'hand', fill: wax, weight: 700 });
  });
  return b;
})() };
/** Close to, the glass brings its own piece of the sky with it; on the bridge it is the sky you can see behind it. */
const viewSky = `<defs>${fade('vs', [0, '#0c1038'], [0.6, '#231f66'], [1, '#4a3088'])}${glow('vn', '#b05ac0', 0.4)}</defs>` + face(rect(0, 0, viewArt.w, viewArt.h), 'url(#vs)') + '<ellipse cx="250" cy="80" rx="330" ry="90" fill="url(#vn)"/><ellipse cx="700" cy="120" rx="280" ry="80" fill="url(#vn)"/>';

/* the star chart: every figure with its lines drawn in, and its name as a picture */
const CHART_ORDER = ['bell', 'snake', 'crab', 'crown', 'anchor', 'key', 'bird', 'fish'];
const chartArt = { w: 430, h: 760, body: (() => {
  let b = `<defs>${fade('sc', [0, '#2a357e'], [1, '#141a48'])}</defs>` + slab(rect(8, 10, 416, 744), -5, -6, BRASS_LIT, BRASS) + face(rect(18, 20, 396, 724), '#0e1338');
  CHART_ORDER.forEach((name, i) => {
    const x = 26 + (i % 2) * 196, y = 22 + Math.floor(i / 2) * 182, s = 1.18;
    b += face(rect(x + 2, y + 4, 180, 172), 'url(#sc)') + inkline(`M${x + 2} ${y + 176}V${y + 4}H${x + 182}`, '#5f70c8', 2);
    const px = (p) => x + 29 + p[0] * s, py = (p) => y + 8 + p[1] * s * .96;
    STARS[name].lines.forEach(([m, n]) => { const A = STARS[name].pts[m], B = STARS[name].pts[n]; b += `<path d="M${px(A).toFixed(1)} ${py(A).toFixed(1)}L${px(B).toFixed(1)} ${py(B).toFixed(1)}" stroke="#8fa2f4" stroke-width="2.6"/>`; });
    STARS[name].pts.forEach(p => b += star(px(p), py(p), 4.6, true));
    b += GL(name, x + 70, y + 126, 40, '#ffd98a');
  });
  return b + dots([[16, 18], [416, 18], [16, 746], [416, 746]], 4, '#6a4420');
})() };

/* the star wheel: the sky on a disc, a cover with a slot across it, hours round the outside */
const AT_HOUR = 8, STEPS = 12, TURNS_TO_MATCH = 5;
const wheelTurning = (() => {
  // drawn as it lies when it matches, then wound back: the turn tool brings it round again
  let g = `<circle cx="260" cy="260" r="212" fill="none" stroke="${BRASS}" stroke-width="15"/><circle cx="260" cy="260" r="205" fill="none" stroke="${BRASS_LIT}" stroke-width="2"/>`;
  for (let i = 0; i < 24; i++) g += `<path d="M260 ${260 - 219}v${i % 2 ? 6 : 12}" stroke="#5a3820" stroke-width="2.4" transform="rotate(${i * 15} 260 260)"/>`;
  g += `<path d="M260 ${260 - 233}l-13 20h26z" fill="#fff4d0" transform="rotate(${AT_HOUR * 30} 260 260)"/>`;
  skyStars.forEach(s => g += star(260 + s.x, 260 + s.y, 3, s.big, false));
  return `<g transform="rotate(${-TURNS_TO_MATCH * 360 / STEPS} 260 260)">${g}</g>`;
})();
const wheelFig = ART.svg(520, 520, (() => {
  let b = `<defs>${INDIGO}</defs><circle cx="262" cy="266" r="250" fill="#05060f" opacity=".45"/><circle cx="257" cy="256" r="250" fill="${COOL}"/><circle cx="260" cy="260" r="250" fill="url(#st)"/>`;
  for (let h = 1; h <= 12; h++) {
    const a = h * 30 * Math.PI / 180, x = 260 + Math.sin(a) * 239, y = 260 - Math.cos(a) * 239;
    b += W(x, y + 7, String(h), { size: 21, face: 'num', weight: 700, fill: '#ffffff' });
  }
  b += `<circle cx="260" cy="260" r="226" fill="#0c1038"/><!--TURN-->`;
  // the cover: everything hidden but a slot across the middle
  const sx = 260 - SLOT.w / 2, sy = 260 - SLOT.h / 2;
  b += `<path fill-rule="evenodd" d="M260 55a205 205 0 1 0 0.01 0ZM${sx + 8} ${sy}h${SLOT.w - 16}a8 8 0 0 1 8 8v${SLOT.h - 16}a8 8 0 0 1 -8 8h-${SLOT.w - 16}a8 8 0 0 1 -8 -8v-${SLOT.h - 16}a8 8 0 0 1 8 -8Z" fill="url(#st)"/>`;
  b += `<path d="M85 153A205 205 0 0 1 435 153" fill="none" stroke="${COOL}" stroke-width="4" stroke-linecap="round"/>`;
  b += `<rect x="${sx}" y="${sy}" width="${SLOT.w}" height="${SLOT.h}" rx="8" fill="none" stroke="${BRASS}" stroke-width="5"/>` + inkline(`M${sx + 6} ${sy + SLOT.h + 2.5}H${sx + SLOT.w - 6}`, BRASS_LIT, 2);
  b += dots([[260, 82], [260, 438], [150, 150], [370, 150], [150, 370], [370, 370]], 6, '#1c2450') + dots([[259, 81], [259, 437], [149, 149], [369, 149], [149, 369], [369, 369]], 2, COOL);
  b += GL('star', 236, 106, 48, '#c8d2ff') + GL('moon', 238, 370, 44, '#c8d2ff');
  return b;
})());

/* ---- the captain's chair: twelve keys under his right hand, and five of them worn bare ---- */
const ARM_KEYS = ['KOAU', 'BETL', 'RNIS'];
const LOG_WORD = 'ORBIT';
const chairArt = { w: 640, h: 400, body: (() => {
  let b = `<defs>${INDIGO}${fade('pd', [0, '#8a4a6e'], [0.3, '#5a2c54'], [1, '#26163a'])}</defs><path d="M34 92q286 -50 572 0v246q-286 40 -572 0z" fill="#05060f" opacity=".5"/><path d="M28 78q290 -50 584 0v14H28Z" fill="${ROSE}"/><path d="M28 84q290 -50 584 0v242q-290 42 -584 0z" fill="url(#pd)"/>` + inkline('M46 300q274 38 548 0', '#1c102c', 3, 'stroke-dasharray="11 8" opacity=".8"');
  // what something's grip did to the padding
  b += some(4, (i) => `<path d="M${62 + i * 34} ${112 + i * 3}Q${86 + i * 34} ${206 + i * 2} ${66 + i * 34} ${300 + i * 3}Q${98 + i * 34} ${206 + i * 2} ${66 + i * 34} ${111 + i * 3}Z" fill="#150a22"/>` + inkline(`M${66 + i * 34} ${111 + i * 3}Q${98 + i * 34} ${206 + i * 2} ${66 + i * 34} ${300 + i * 3}`, '#d98a9a', 2.4));
  b += face(rect(240, 110, 356, 236), '#0c0818', 'opacity=".4"') + slab(rect(234, 102, 352, 232), -4, -5, COOL, 'url(#st)');
  ARM_KEYS.forEach((row, r) => row.split('').forEach((ch, c) => {
    const x = 254 + c * 80, y = 120 + r * 68, worn = LOG_WORD.includes(ch);
    b += face(rect(x - 3, y - 3, 74, 64), '#10142f') + (worn ? slab(rect(x, y + 3, 68, 53), 0, -5, '#ffffff', '#aebccb') + `<ellipse cx="${x + 34}" cy="${y + 28}" rx="27" ry="19" fill="#f4faff" opacity=".85"/>` : slab(rect(x, y + 3, 68, 53), 0, -5, '#8fa0e0', '#2c3768'));
    b += W(x + 34, y + 41, ch, { size: 34, face: 'label', weight: 700, fill: worn ? '#8a98a8' : '#e6ebff' });
  }));
  return b;
})() };
/** From behind, against the window: whatever the light can reach of it is an edge. */
function chairBody() {
  const back = (o) => `M${36 - o} 236L${27 - o} 84Q${26 - o} ${42 - o} ${60 - o * 0.6} ${26 - o}Q100 ${8 - o} ${140 + o * 0.6} ${26 - o}Q${174 + o} ${42 - o} ${173 + o} 84L${164 + o} 236Z`;
  let b = `<defs>${INDIGO}${fade('sb', [0, '#54407e'], [0.4, '#2c2456'], [1, '#12122e'])}</defs><ellipse cx="100" cy="308" rx="82" ry="9" fill="#05060f" opacity=".6"/>`;
  b += slab([[44, 296], [156, 296], [168, 308], [32, 308]], 0, -4, ROSE, '#2c3768') + face(rect(86, 246, 28, 52), 'url(#st)') + inkline('M113 246V296', ROSE, 3) + slab([[34, 232], [166, 232], [156, 252], [44, 252]], 0, -2, ROSE, '#1a1a3e');
  b += slab(rect(2, 158, 34, 15), 0, -5, ROSE, '#2a2350') + face(rect(12, 173, 10, 56), '#1a1a3e') + face(rect(176, 170, 10, 58), '#1a1a3e');
  b += face(back(4.5), ROSE) + face(back(0), 'url(#sb)') + inkline('M48 92Q100 74 152 92M100 82V232M60 104L64 232M140 104L136 232', '#171433', 3.4) + inkline('M49 95Q100 77 151 95', '#7a62a8', 1.6);
  b += slab(rect(154, 132, 44, 38), 0, -5, ROSE, 'url(#st)');
  ARM_KEYS.forEach((row, r) => row.split('').forEach((ch, c) => { b += face(rect(158 + c * 9.4, 136 + r * 10.6, 7.6, 8.4), LOG_WORD.includes(ch) ? '#ffffff' : '#1c2450'); }));
  return b;
}

/* ---- consoles along the bank ---- */
function logBody(open) {
  let b = `<defs>${INDIGO}${glow('sg', '#1f9a62', 0.7)}</defs>` + slab(rect(4, 6, 112, 60), -2, -4, COOL, 'url(#st)') + face(rect(12, 12, 96, 44), '#04140e') + '<ellipse cx="60" cy="34" rx="48" ry="24" fill="url(#sg)"/>' + inkline('M12 56H108', '#a9b8f0', 1.6);
  b += some(5, (i) => `<rect x="${19 + i * 17}" y="23" width="13" height="20" rx="1.5" fill="${open ? P.crt : 'none'}" stroke="#5ff0a8" stroke-width="2" opacity="${open ? .95 : .75}"/>`);
  b += open ? face(rect(14, 66, 92, 7), '#0b0f26') + slab(rect(10, 73, 100, 16), 0, -4, ROSE, '#3d4a88') + `<circle cx="60" cy="73" r="13" fill="${BRASS}"/><path d="M48 69a13 13 0 0 1 24 0" fill="none" stroke="${BRASS_LIT}" stroke-width="2"/><circle cx="60" cy="73" r="5" fill="#141a56"/>`
            : slab(rect(12, 69, 96, 13), 0, -2, '#8fa0e0', '#2c3768') + face(rect(50, 73, 20, 4), ROSE);
  return b;
}
const PULSE = ['blue', 'yellow', 'red', 'blue', 'green', 'yellow'];
const KEY_COLOURS = ['red', 'yellow', 'green', 'blue'];
function commsBody(open) {
  const wave = [4, 8, 3, 9, 5, 2, 7, 4, 8, 3, 6, 4];
  let b = `<defs>${INDIGO}${glow('sg', '#1f9a62', 0.6)}</defs>` + slab(rect(4, 6, 172, 86), -2, -4, COOL, 'url(#st)') + face(rect(13, 13, 154, 25), '#04140e') + '<ellipse cx="90" cy="26" rx="76" ry="14" fill="url(#sg)"/>' + inkline('M13 38H167', '#a9b8f0', 1.6);
  b += some(12, (i) => { const h = open ? wave[i] : 1.2; return face(rect(20 + i * 12, 25.5 - h, 7, h * 2), '#5ff0a8'); });
  KEY_COLOURS.forEach((c, i) => b += face(rect(15 + i * 38.6, 47, 34, 38), '#10142f') + slab(rect(17 + i * 38.6, 53, 30, 30), 0, -4, '#ffffff', C[c]) + face(rect(17 + i * 38.6, 73, 30, 10), '#0a1024', 'opacity=".22"'));
  return b;
}
function navBody(open) {
  let b = `<defs>${INDIGO}</defs>` + slab(rect(4, 6, 172, 86), -2, -4, COOL, 'url(#st)');
  b += some(4, (i) => face(rect(13 + i * 39.6, 14, 35, 48), '#0c1038') + inkline(`M${13 + i * 39.6} 62h35`, '#a9b8f0', 1.6) + (open ? GL(RINGED[i], 17.5 + i * 39.6, 25, 26, '#ffd98a') : inkline(`M${22 + i * 39.6} 38h17`, '#7f90dc', 3.4, 'stroke-linecap="round"')));
  b += face(rect(13, 70, 154, 13), '#0c1038') + (open ? face(rect(15, 72, 150, 9), '#5ff0a8') : face(rect(15, 72, 22, 9), '#5363a6'));
  return b;
}
function chronoBody(open) {
  return slab(rect(26, 84, 28, 20), -2, 0, ROSE, '#2c3768') + `<circle cx="38" cy="46" r="38" fill="${BRASS_LIT}"/><circle cx="40" cy="48" r="38" fill="${BRASS}"/>`
    + ART.clockFace(40, 48, 31, open ? AT_HOUR : 12, 0, { face: '#fff4dc', ink: '#22183a', rim: '#6a4420' });
}

/* ---- the beacon: dead air, until the dish is on it ---- */
const beaconArt = (live) => {
  let b = `<defs>${INDIGO}</defs>` + slab(rect(14, 16, 394, 392), -6, -7, COOL, 'url(#st)') + dots([[34, 36], [388, 36], [34, 388], [388, 388]], 5, '#10142f') + `<circle cx="210" cy="258" r="136" fill="#10142f"/><path d="M80 218A136 136 0 0 0 340 218" fill="none" stroke="${COOL}" stroke-width="3" transform="rotate(180 210 258) translate(0 80)" opacity="0"/>`;
  // rows of holes, and the cone behind them
  b += [118, 92, 66, 40].map((r) => `<circle cx="210" cy="258" r="${r}" fill="none" stroke="#3d4a88" stroke-width="10"/><path d="M${210 - r} 258A${r} ${r} 0 0 1 ${210 + r} 258" fill="none" stroke="#7f90dc" stroke-width="3" transform="translate(0 -4)"/>`).join('') + `<circle cx="210" cy="258" r="18" fill="#5363a6"/><path d="M196 250a18 18 0 0 1 28 0" fill="none" stroke="${COOL}" stroke-width="3"/>`;
  b += `<circle cx="207" cy="72" r="48" fill="${BRASS_LIT}"/><circle cx="210" cy="76" r="48" fill="${BRASS}"/><circle cx="210" cy="76" r="40" fill="#10142f"/><circle class="${live ? 'pulse-lamp' : ''}" cx="210" cy="76" r="36" fill="#0b1114"/><path d="M186 60q22 -18 46 -4" fill="none" stroke="#fff" stroke-width="5" opacity=".3" stroke-linecap="round"/>`;
  return b;
};
function beaconBody(live) {
  return `<defs>${INDIGO}</defs><circle cx="60" cy="64" r="53" fill="#05060f" opacity=".5"/><circle cx="56" cy="60" r="52" fill="${COOL}"/><circle cx="58" cy="63" r="52" fill="url(#st)"/><circle cx="58" cy="63" r="42" fill="#10142f"/>` + [36, 25, 14].map(r => `<circle cx="58" cy="63" r="${r}" fill="none" stroke="#3d4a88" stroke-width="5"/>`).join('')
    + (live ? '<circle cx="58" cy="13" r="24" fill="#fdfbe8" opacity=".25"/>' : '') + `<circle cx="58" cy="14" r="12" fill="${BRASS}"/><circle cx="58" cy="14" r="8.500" fill="${live ? '#fffbe0' : '#141c3c'}"/>`;
}

/* ---- engineering's scope, and the rods it is talking about ---- */
const RODS = [['red', 4], ['yellow', 2], ['green', 5], ['blue', 1], ['white', 3]];        // left to right on the pillar
const SPOKES = ['green', 'white', 'red', 'blue', 'yellow'];                             // clockwise from the top of the scope
const ROD_SET = RODS.map(r => r[1]);
const scopeArt = (live) => {
  let b = `<defs>${INDIGO}${glow('sg', '#1f9a62', 0.55)}</defs>` + slab(rect(8, 12, 444, 440), -5, -7, COOL, 'url(#st)') + dots([[28, 32], [432, 32], [28, 432], [432, 432]], 5, '#10142f') + `<circle cx="230" cy="230" r="204" fill="#10142f"/><circle cx="230" cy="230" r="197" fill="#04140e"/><circle cx="230" cy="230" r="190" fill="url(#sg)"/><path d="M56 334A204 204 0 0 0 404 334" fill="none" stroke="${COOL}" stroke-width="4"/>`;
  if (!live) return b + `<path d="M120 230H340" stroke="${P.crt}" stroke-width="4" opacity=".45"/>`;
  [1, 2, 3, 4, 5].forEach(n => b += `<circle cx="230" cy="230" r="${n * 31}" fill="none" stroke="${P.crt}" stroke-width="2" opacity=".5"/>`);
  // the rings are numbered between two of the lines, where no mark can ever sit on a number
  [1, 2, 3, 4, 5].forEach(n => b += `<circle cx="${(230 + n * 31 * .951).toFixed(1)}" cy="${(230 + n * 31 * .309).toFixed(1)}" r="10" fill="#06261a"/>` + W(230 + n * 31 * .951, 230 + n * 31 * .309 + 6, String(n), { size: 18, face: 'num', weight: 700, fill: '#7dffbe' }));
  SPOKES.forEach((col, i) => {
    const a = i * 72 * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a), n = RODS.find(r => r[0] === col)[1];
    b += `<path d="M230 230L${(230 + dx * 184).toFixed(1)} ${(230 + dy * 184).toFixed(1)}" stroke="${C[col]}" stroke-width="5" opacity=".8"/>`;
    b += `<circle cx="${(230 + dx * 184).toFixed(1)}" cy="${(230 + dy * 184).toFixed(1)}" r="13" fill="${C[col]}" stroke="${P.dark}" stroke-width="3"/>`;
    const bx = 230 + dx * n * 31, by = 230 + dy * n * 31;
    b += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="22" fill="#fff" opacity=".14"/><rect x="${(bx - 10).toFixed(1)}" y="${(by - 10).toFixed(1)}" width="20" height="20" fill="#fdfbe8" stroke="${P.dark}" stroke-width="2" transform="rotate(45 ${bx.toFixed(1)} ${by.toFixed(1)})"/>`;
  });
  return b + `<circle cx="230" cy="230" r="6" fill="${P.crt}"/>`;
};
function scopeBody(live) {
  let b = `<defs>${INDIGO}${glow('sg', '#1f9a62', 0.6)}</defs>` + slab(rect(4, 6, 112, 112), -2, -4, COOL, 'url(#st)') + `<circle cx="60" cy="61" r="50" fill="#10142f"/><circle cx="60" cy="60" r="47" fill="#04140e"/><circle cx="60" cy="60" r="44" fill="url(#sg)"/>` + (live ? '' : `<path d="M32 60H88" stroke="${P.crt}" stroke-width="2.400" opacity=".5"/>`);
  if (!live) return b;
  [1, 2, 3, 4, 5].forEach(n => b += `<circle cx="60" cy="60" r="${(n * 8.6).toFixed(1)}" fill="none" stroke="${P.crt}" stroke-width="1" opacity=".4"/>`);   // one ring per step, as close up
  SPOKES.forEach((col, i) => { const a = i * 72 * Math.PI / 180, n = RODS.find(r => r[0] === col)[1];
    b += `<path d="M60 60L${(60 + Math.sin(a) * 44).toFixed(1)} ${(60 - Math.cos(a) * 44).toFixed(1)}" stroke="${C[col]}" stroke-width="2.5"/><circle cx="${(60 + Math.sin(a) * n * 8.6).toFixed(1)}" cy="${(60 - Math.cos(a) * n * 8.6).toFixed(1)}" r="3.6" fill="#fdfbe8"/>`; });
  return b;
}
function reactorBody(st) {
  const on = st.solved ? '#5fe09a' : st.live ? P.amber : '#ff6a54';
  let b = `<defs>${INDIGO}${glow('rl', on, 0.9)}${glow('rg', '#ffc48a', 0.5)}</defs>` + slab([[20, 28], [100, 28], [114, 44], [114, 342], [100, 358], [20, 358], [6, 342], [6, 44]], -4, -4, ROSE, 'url(#st)') + dots([[20, 44], [100, 44], [20, 344], [100, 344]], 3, '#10142f');
  b += `<circle cx="60" cy="13" r="30" fill="url(#rl)"/>` + face(rect(48, 20, 24, 8), '#10142f') + `<circle cx="60" cy="13" r="10" fill="${on}"/><path d="M54 9a7 7 0 0 1 8 -3" fill="none" stroke="#fff" stroke-width="2.400" opacity=".8"/>`;
  b += face(rect(10, 50, 100, 256), '#0c1030');
  RODS.forEach(([col, n], i) => {
    const x = 13 + i * 19.5, up = st.solved ? n : 0, y = 298 - 46 - up * 40;
    b += face(rect(x, 54, 16, 248), '#05071c') + inkline(some(5, (k) => `M${x + 11} ${252 - (k + 1) * 40}h5`), '#5363a6', 2) + face(rect(x + 2, y, 12, 46 + up * 40), C[col], st.solved ? '' : 'opacity=".8"') + face(rect(x + 2, y, 4, 46 + up * 40), '#fff', 'opacity=".28"') + face(rect(x + 2, y, 12, 6), '#fff', 'opacity=".55"');
  });
  b += face(rect(14, 316, 92, 24), '#10142f') + face(rect(18, 320, 84, 16), on, `opacity="${st.solved || st.live ? 0.75 : 0.3}"`) + inkline('M14 340H106', '#a9b8f0', 1.6);
  return b;
}

const POS2 = {
  viewport:  { x: 15.6,  y: 14.4, w: 68.75, h: 23.2 },
  starchart: { x: 89.9,  y: 11,   w: 8.4,   h: 26.3 },
  beacon:    { x: 3.6,   y: 16,   w: 7.3,   h: 13.6 },
  log:       { x: 18.75, y: 67.4, w: 7.5,   h: 10 },
  comms:     { x: 28.7,  y: 67.2, w: 11.25, h: 10.5 },
  chair:     { x: 43.75, y: 49.6, w: 12.5,  h: 35.5 },
  chrono:    { x: 56.5,  y: 66.2, w: 5,     h: 12 },
  nav:       { x: 62.9,  y: 67.2, w: 11.25, h: 10.5 },
  scope:     { x: 75.8,  y: 65.8, w: 7.5,   h: 13.4 },
  reactor:   { x: 90,    y: 40.6, w: 7.5,   h: 40 },
};

const ROOM2 = {
  id:'bridge', name:'Room 2 — The Bridge', floor:'#141a3c', scene:'bridge',
  stageFx:'drift',
  relays:[{el:'rl-bridge',mode:'pulse',period:2.4}],
  wrongVfx:'sparks',
  intro:"The bridge is forty years of dust and one turned chair. The viewport is full of the wrong stars.",
  objective:"The ship has been listening to something for decades. Put the dish back on it — then <b>listen</b> yourself.",
  entryBeat:"The captain's chair faces the viewport. The dust on the armrests is disturbed — four long furrows on each side, as if something sat here recently. And gripped.",
  entrySound:'servo',
  completeText:"The reactor takes the setting and channels power aft. A service map blinks: ESCAPE POD — VIA HYDROPONICS. The green deck. The one the crew sealed first.",
  chain:`Five of the twelve keys on the captain's armrest are worn to bare metal, and the five letters make one word: ${LOG_WORD}, which opens his log → on the glass of the viewport he ringed four star figures in grease pencil and numbered them; the star chart names each figure with a picture, so the helm takes ${RINGED.join(', ')} → with the dish on that heading the beacon comes through as a run of coloured pulses, sent back on the comms keys: ${PULSE.join(', ')} → the star wheel from the log's drawer is turned until its slot shows the sky exactly as the viewport does, and its pointer then stands at ${AT_HOUR}, so the chronometer is set to ${AT_HOUR}:00 → engineering's scope, awake once the beacon is answered, shows each coloured rod as a blip on one of five rings, and the rods are drawn to match: ${ROD_SET.join(', ')}.`,
  objects:[
    { id:'chair', icon:'💺', name:"Captain's Chair", pos:POS2.chair,
      desc:"Turned to the stars. There is a block of keys under where his right hand lay, and forty years of the same habit on them.",
      figure:ART.svg(chairArt.w, chairArt.h, chairArt.body),
      sprite:ART.sprite(POS2.chair, 200, 320, chairBody()) },
    { id:'log', icon:'📓', name:"Captain's Log", pos:POS2.log,
      desc:"His station, and the drawer under it. The log wants a word of five letters before it will show anybody anything.",
      sprite:st=>ART.sprite(POS2.log, 120, 90, logBody(st.solved)),
      puzzle:{ type:'combo', drum:'screen', opens:'catch', from:['chair'],
        wheels:5, faces:ARM_KEYS.join('').split('').sort().join(''), answer:LOG_WORD, tryLabel:'Open the log',
        hints:[
          "Five letters, typed every watch for forty years by the same hand. A hand like that leaves a mark on what it touches.",
          "On the armrest of the captain's chair, five keys are worn to bare metal. Those are the five letters; they make one word, and you know what kind of ship this is.",
          "The bare keys are B, I, O, R and T, and there is only one word in them: O, R, B, I, T."
        ],
        solvedText:"The log opens on its last entry, which is not words. And the drawer under the station unlatches: a brass star wheel, the kind a navigator keeps for when the computers are wrong.",
        inside:{ name:"From the captain's drawer", figure:wheelFig, tool:{ type:'turn', steps:STEPS, cx:260, cy:260, overlay:wheelTurning } } } },
    { id:'viewport', icon:'🌌', name:'The Viewport', pos:POS2.viewport, ringAt:[50, 112],
      desc:"Somebody stood here with a grease pencil and marked the glass, as if they did not trust the instruments to remember.",
      figure:ART.svg(viewArt.w, viewArt.h, viewSky + viewArt.body),
      sprite:ART.sprite(POS2.viewport, viewArt.w, viewArt.h, viewArt.body) },
    { id:'starchart', icon:'🗺️', name:'Star Chart', pos:POS2.starchart,
      desc:"Eight figures somebody once saw in these stars, each with its lines drawn in and its name given as a picture.",
      figure:ART.svg(chartArt.w, chartArt.h, chartArt.body),
      sprite:ART.sprite(POS2.starchart, chartArt.w, chartArt.h, chartArt.body) },
    { id:'nav', icon:'🧭', name:'Helm', pos:POS2.nav,
      desc:"The dish follows the helm. Four windows, a picture in each, numbered one to four.",
      sprite:st=>ART.sprite(POS2.nav, 180, 94, navBody(st.solved)),
      puzzle:{ type:'combo', opens:'motor', from:['viewport','starchart'],
        wheels:[1,2,3,4].map(n=>({ mark:{ text:String(n) } })), faces:{ glyphs:Object.keys(STARS).sort() }, answer:RINGED, tryLabel:'Set the heading',
        hints:[
          "Four windows numbered one to four — and four rings on the glass of the viewport, numbered the same way in grease pencil.",
          "The rings are round groups of stars with no lines between them. The star chart draws the lines in, and gives every figure a picture for a name. The group nobody ringed is not wanted.",
          `One to four: ${RINGED.join(', ')}.`
        ],
        solvedText:"Somewhere on the hull forty years of seized bearings let go, and the dish comes round. The static on the bridge speaker changes.",
        solveBeat:"For a moment, between pulses, the channel carries something else: a slow scrape, close to the microphone. It is coming from inside the ship.",
        beatSound:'scrape' } },
    { id:'beacon', icon:'📡', name:'Bridge Speaker', pos:POS2.beacon, needs:'nav',
      desc:"The beacon the ship has been holding station on, coming through at last: the same run of pulses, over and over.",
      deadDesc:"Static, flat and even. Whatever the dish is pointed at, it is not pointed at anything that is talking.",
      figure:ART.svg(420, 420, beaconArt(true)), deadFigure:ART.svg(420, 420, beaconArt(false)),
      tool:{ type:'pulse', seq:PULSE },
      sprite:st=>ART.sprite(POS2.beacon, 116, 122, beaconBody(st.live)) },
    { id:'comms', icon:'🎛️', name:'Comms Panel', pos:POS2.comms,
      desc:"A transmit key for each of four tones, each under its own coloured cap.",
      sprite:st=>ART.sprite(POS2.comms, 180, 94, commsBody(st.solved)),
      puzzle:{ type:'press', opens:'screen', feel:'panel', from:['beacon'], repeat:true, slots:PULSE.length, answer:PULSE,
        keys:{ colors:KEY_COLOURS },
        miss:"The panel sends it. Nothing comes back but the same pulses as before.",
        hints:[
          "Four coloured keys and six places to fill. Something on this bridge is showing colours, once the dish is pointed the right way.",
          "The lamp on the bridge speaker runs through six colours and then rests before it starts again. Wait for the rest, then send the same six back in the same order.",
          `${PULSE.map((c, i) => i ? c : c[0].toUpperCase() + c.slice(1)).join(', ')}.`
        ],
        solvedText:"The pulses stop. One long tone answers, and all down the engineering side of the bridge dead screens begin to come up." } },
    { id:'chrono', icon:'🕰️', name:"Ship's Chronometer", pos:POS2.chrono,
      desc:"Stopped at the moment the bridge was abandoned. Nothing aft of here will take an order until the ship knows what time it is.",
      sprite:st=>ART.sprite(POS2.chrono, 80, 108, chronoBody(st.solved)),
      puzzle:{ type:'clock', made:'brass', opens:'ticks', from:['log','viewport'], start:{h:12,m:0}, answer:`${AT_HOUR}:00`, tryLabel:'Start it',
        hints:[
          "A clock that has lost the time, on a ship that still has the stars. The captain kept something in his drawer for exactly this.",
          "Turn the star wheel until its slot shows the sky as the viewport shows it — the same figures, the same way up, in the same order. Then read where the pointer on its rim has come to.",
          `With the wheel matched, the pointer stands at ${AT_HOUR}. Set the chronometer to ${AT_HOUR}:00.`
        ],
        solvedText:"It ticks. One by one, down the consoles, forty years of blinking zeroes become the time." } },
    { id:'scope', icon:'🟢', name:'Core Scope', pos:POS2.scope, needs:'comms',
      desc:"Engineering's picture of the core: five rods, five colours, each one a bright mark somewhere along its own line.",
      deadDesc:"Engineering's scope. One flat line across the glass, and nothing behind it.",
      figure:ART.svg(460, 460, scopeArt(true)), deadFigure:ART.svg(460, 460, scopeArt(false)),
      sprite:st=>ART.sprite(POS2.scope, 120, 120, scopeBody(st.live)) },
    { id:'reactor', icon:'☢️', name:'Reactor Pillar', pos:POS2.reactor, needs:'chrono',
      desc:"Five control rods under five coloured caps, all of them driven home. Each can be drawn out as far as the fifth mark.",
      deadDesc:"Five control rods, all driven home. The board is lit but takes no orders: its clock reads forty years of nothing.",
      sprite:st=>ART.sprite(POS2.reactor, 120, 360, reactorBody(st)),
      puzzle:{ type:'levels', opens:'core', from:['scope'], cols:RODS.map(r=>({ mark:{ color:r[0] } })), max:5, answer:ROD_SET, tryLabel:'Engage',
        hints:[
          "Five rods, five colours, and five marks up each one. Engineering's scope has the same five colours on it, once the beacon has been answered.",
          "On the scope each coloured line carries one bright mark, and the rings are numbered out from the middle. The ring a mark sits on is how far that colour's rod is drawn.",
          `Red, yellow, green, blue, white: ${ROD_SET.join(', ')}.`
        ],
        solvedText:"The rods settle with a sound like a held breath let go, and the deck plates begin, very faintly, to hum.",
        solveBeat:"Under the hum there is another sound, in the wall behind the pillar. Something moving away from the heat. Quickly.",
        beatSound:'it' } },
  ]
};

/* ============================================================
   ROOM 3 — HYDROPONICS
   Five specimen plants stand at five heights, and the case's wheels each
   want a place in that order. The weigh log gives four weighings of seed
   canisters, and one of them has only one kind on it. The case holds the
   feed card; the vault holds the dyes; the manifold mixes them, and what
   has grown over the airlock lets go. And the code for the airlock is not
   written anywhere. It is being knocked.
   ============================================================ */

/* ---- the specimen row: five plants, five heights, five kinds of leaf ---- */
const HEIGHT_ORDER = ['mushroom', 'flower', 'vine', 'leaf', 'branch'];        // shortest to tallest
const ON_BENCH = ['leaf', 'mushroom', 'branch', 'flower', 'vine'];            // as they stand, left to right
const GREEN = '#7dffb0', GREEN_DK = '#2f9a6c', MINT = '#c8fff0', DEEP = '#061418';
/** Down here the steel has gone the colour of the leaves. */
const VERDIGRIS = fade('st', [0, '#93d6d0'], [0.42, '#3f8088'], [1, '#163840']);
const plantsArt = { w: 720, h: 320, body: (() => {
  let b = `<defs>${VERDIGRIS}${fade('gs', [0, '#123a44', 0.86], [1, '#0a2028', 0.94])}${fade('pt', [0, '#e08a68'], [1, '#7a3c44'])}</defs>` + [26, 676].map((x) => face(rect(x, 300, 18, 20), '#12303a')).join('') + slab(rect(6, 288, 708, 14), 0, -5, MINT, 'url(#st)');
  ON_BENCH.forEach((g, i) => {
    const x = 26 + i * 138, cx = x + 61, rank = HEIGHT_ORDER.indexOf(g) + 1, h = 32 + rank * 40, base = 250;
    b += `<path d="M${x + 6} 286V30q0 -20 20 -20h70q20 0 20 20V286Z" fill="url(#gs)"/>` + inkline(`M${x + 6} 286V30q0 -20 20 -20h70q20 0 20 20V286`, '#a8f0e0', 2.6, 'opacity=".8"');
    // the measuring stake, the same on every pot
    b += face(rect(cx + 40, 20, 8, 232), '#fff4dc') + some(12, (k) => face(rect(cx + 40, 249 - k * 20, k % 2 ? 4 : 8, 2.4), '#1c2b3b'));
    // the plant: its own leaf, repeated up a stem and once, large, at the top
    b += `<path d="M${cx} ${base}C${cx - 10} ${base - h * .35} ${cx + 10} ${base - h * .65} ${cx} ${base - h + 26}" fill="none" stroke="${GREEN_DK}" stroke-width="7" stroke-linecap="round"/>`;
    for (let y = base - 30, k = 0; y > base - h + 50; y -= 34, k++) b += GL(g, cx + (k % 2 ? 4 : -30), y - 14, 26, '#4fd08a');
    b += GL(g, cx - 28, base - h, 56, GREEN);
    // the glass, the pot, the tag
    b += `<path d="M${x + 18} 34V150M${x + 26} 26V70" stroke="#fff" stroke-width="3.500" opacity=".35" stroke-linecap="round"/>`;
    b += face([[x + 24, 256], [x + 98, 256], [x + 91, 286], [x + 31, 286]], 'url(#pt)') + slab(rect(x + 20, 248, 82, 10), 0, -3, '#ffd0b0', '#d07a5c');
    b += slab(rect(cx - 19, 259, 38, 26), -2, -2, '#ffffff', PLATE) + GL(g, cx - 10, 262, 20, PLATE_INK);
  });
  return b;
})() };

/* ---- the specimen case ---- */
const CASE_MARKS = [3, 1, 5, 2, 4];                                          // which place in the order each wheel wants
const CASE_SET = CASE_MARKS.map(n => HEIGHT_ORDER[n - 1]);
const BEDS = [['green', '#4fa364'], ['orange', '#e08a3a'], ['purple', '#8d5fc0']];   // what beds 1, 2 and 3 are to be fed
const feedCardFig = ART.svg(640, 300, (() => {
  let b = face(rect(18, 20, 616, 276), DEEP, 'opacity=".5"') + slab(rect(12, 14, 616, 274), -5, -6, '#ffffff', PLATE) + face(rect(12, 14, 616, 46), '#2f8a68') + face(rect(12, 14, 616, 6), '#8fe8b8') + GL('droplet', 302, 18, 36, '#f4fff4') + dots([[30, 37], [610, 37]], 5, '#1c5a44');
  BEDS.forEach(([name, col], i) => {
    const x = 44 + i * 196;
    b += face([[x, 200], [x + 160, 200], [x + 148, 256], [x + 12, 256]], '#23505c') + slab(rect(x - 4, 194, 168, 12), 0, -4, '#a8ffe0', '#3f8088') + W(x + 80, 244, String(i + 1), { size: 38, face: 'num', weight: 700, fill: '#fff4dc' });
    b += `<path d="M${x + 80} 76c-30 44 -40 62 -40 80a40 40 0 0 0 80 0c0 -18 -10 -36 -40 -80z" fill="${col}"/><path d="M${x + 80} 76c30 44 40 62 40 80a40 40 0 0 1 -40 40z" fill="#1a1030" opacity=".18"/><path d="M${x + 58} 146q0 22 18 30" fill="none" stroke="#fff" stroke-width="6" opacity=".6" stroke-linecap="round"/>`;
  });
  return b;
})());
function caseBody(open) {
  let b = `<defs>${VERDIGRIS}</defs><ellipse cx="60" cy="137" rx="60" ry="5" fill="${DEEP}" opacity=".6"/>` + slab(rect(6, 66, 110, 68), -3, 0, '#e8b8d8', 'url(#st)') + face(rect(6, 120, 110, 14), '#12303a', 'opacity=".5"');
  b += face(rect(9, 81, 104, 30), DEEP) + some(5, (i) => face(rect(12 + i * 20, 84, 17, 24), '#0e2c36') + inkline(`M${12 + i * 20} 108h17`, '#a8f0e0', 1.4) + (open ? GL(CASE_SET[i], 13.5 + i * 20, 89, 14, GREEN) : inkline(`M${17 + i * 20} 96h7`, '#5fa8a8', 2)));
  b += open ? `<path d="M6 66L18 16H104L116 66Z" fill="#9fffe0" opacity=".2"/>` + inkline('M6 66L18 16H104L116 66', MINT, 3) + slab([[38, 28], [88, 24], [92, 56], [42, 60]], -2, -2, '#ffffff', PLATE) + face([[38, 28], [88, 24], [89, 32], [39, 36]], '#2f8a68')
            : `<path d="M6 62L12 34H110L116 62Z" fill="#9fffe0" opacity=".24"/>` + inkline('M6 62L12 34H110L116 62', MINT, 3) + `<path d="M26 58L36 38H48L38 58Z" fill="#fff" opacity=".35"/>` + slab(rect(4, 60, 114, 8), 0, -2, '#ffd0e8', '#5fa8a8') + slab(rect(52, 60, 16, 14), -1, -2, '#ffe6a8', '#d9a24e');
  return b;
}

/* ---- the weigh log: four weighings, and one of them is two of the same ---- */
const SEED = { flower: 4, leaf: 7, mushroom: 3, vine: 2 };
const WEIGHED = [['leaf', 'mushroom', 'mushroom'], ['flower', 'flower'], ['mushroom', 'vine', 'flower'], ['flower', 'leaf']];
const VAULT_WHEELS = ['leaf', 'vine', 'mushroom', 'flower'];
const VAULT_CODE = VAULT_WHEELS.map(g => SEED[g]).join('');
const canister = (x, y, g) => slab(rect(x, y + 6, 46, 56), -3, 0, '#c8fff0', '#3f8088') + face(rect(x, y + 48, 46, 14), '#163840', 'opacity=".45"') + slab(rect(x + 4, y, 38, 9), 0, -3, '#ffffff', '#8fb8b8') + slab(rect(x + 7, y + 18, 32, 32), -1.5, -1.5, '#ffffff', PLATE) + GL(g, x + 10, y + 21, 26, PLATE_INK);
const scaleArt = { w: 720, h: 470, body: (() => {
  let b = face(rect(20, 22, 696, 444), DEEP, 'opacity=".5"') + slab(rect(12, 16, 696, 442), -5, -6, '#ffffff', PLATE) + slab(rect(300, 6, 120, 26), -3, -4, '#e8fff8', '#5fa0a4') + dots([[322, 19], [398, 19]], 4, DEEP);
  WEIGHED.forEach((cans, i) => {
    const x = 36 + (i % 2) * 338, y = 46 + Math.floor(i / 2) * 208, total = cans.reduce((n, g) => n + SEED[g], 0);
    b += face(rect(x, y, 310, 190), '#dfe6da') + inkline(`M${x} ${y + 190}V${y}H${x + 310}`, '#b4c0b4', 3);
    const w0 = x + 100 - cans.length * 27;
    cans.forEach((g, k) => b += canister(w0 + k * 54, y + 26, g));
    b += face([[x + 74, y + 104], [x + 126, y + 104], [x + 140, y + 168], [x + 60, y + 168]], '#3a4a5a') + face([[x + 74, y + 104], [x + 88, y + 104], [x + 80, y + 168], [x + 60, y + 168]], '#6f8a98') + slab(rect(x + 14, y + 92, 172, 12), 0, -4, '#e8fff8', '#5fa0a4');
    b += slab(rect(x + 204, y + 66, 92, 72), -3, -4, '#c8fff0', '#04140e') + W(x + 250, y + 120, String(total), { size: 50, face: 'num', weight: 700, fill: '#7dffbe' });
  });
  return b;
})() };
function scaleBody() {
  let b = `<defs>${VERDIGRIS}</defs><ellipse cx="66" cy="146" rx="62" ry="5" fill="${DEEP}" opacity=".6"/><g transform="rotate(5 96 66)">` + slab(rect(58, 14, 78, 104), -2, -3, '#ffffff', PLATE) + some(4, (i) => face(rect(66 + (i % 2) * 34, 30 + Math.floor(i / 2) * 40, 27, 30), '#cfd8cc') + face(rect(70 + (i % 2) * 34, 38 + Math.floor(i / 2) * 40, 9, 12), '#3f8088') + face(rect(84 + (i % 2) * 34, 44 + Math.floor(i / 2) * 40, 7, 6), '#1c4a3c')) + face(rect(80, 8, 34, 11), '#5fa0a4') + '</g>';
  b += face([[34, 100], [70, 100], [82, 146], [22, 146]], 'url(#st)') + face([[34, 100], [42, 100], [32, 146], [22, 146]], '#a8f0e0') + `<circle cx="53" cy="122" r="11" fill="#04140e"/><path d="M53 122L58 115" stroke="#7dffbe" stroke-width="2.400" stroke-linecap="round"/>` + slab(rect(4, 91, 94, 8), 0, -3, '#e8fff8', '#5fa0a4');
  b += [22, 50].map((x) => slab(rect(x, 64, 24, 26), -2, 0, '#c8fff0', '#3f8088') + face(rect(x + 5, 70, 14, 14), PLATE) + face(rect(x + 2, 59, 20, 6), '#8fb8b8')).join('');
  return b;
}

/* ---- the seed vault, and the three dyes in it ---- */
const DYES = [['red', 'r'], ['yellow', 'y'], ['blue', 'b']];
const cartridge = (x, y, w, h, col) => slab(rect(x, y, w, h), n1(-w * 0.05), 0, '#ffffff', col) + face(rect(n1(x + w * 0.72), y, n1(w * 0.28), h), '#1a1030', 'opacity=".25"') + face(rect(n1(x + w * 0.12), n1(y + h * 0.06), n1(w * 0.13), n1(h * 0.84)), '#fff', 'opacity=".45"') + slab(rect(n1(x + w * 0.24), n1(y - h * 0.15), n1(w * 0.52), n1(h * 0.15)), n1(-w * 0.03), n1(-h * 0.02), '#e8fff8', '#5fa0a4');
const dyesFig = ART.svg(520, 250, (() => {
  let b = slab(rect(16, 214, 488, 16), 0, -6, MINT, '#23505c');
  DYES.forEach(([col], i) => { const x = 70 + i * 150; b += `<ellipse cx="${x + 40}" cy="212" rx="54" ry="6" fill="${DEEP}" opacity=".5"/>` + cartridge(x, 48, 80, 162, C[col]) + face(rect(x, 146, 80, 30), PLATE) + face(rect(x + 14, 156, 52, 4), '#8a8a90') + face(rect(x + 14, 165, 34, 4), '#8a8a90'); });
  return b;
})());
function vaultBody(open) {
  let b = `<defs>${VERDIGRIS}${glow('cd', '#a8f4ff', 0.6)}</defs><ellipse cx="62" cy="168" rx="62" ry="4" fill="${DEEP}" opacity=".6"/>` + slab(rect(6, 12, 112, 150), -4, -6, MINT, 'url(#st)') + face(rect(14, 162, 18, 7), DEEP) + face(rect(92, 162, 18, 7), DEEP) + dots([[13, 19], [111, 19], [13, 155], [111, 155]], 2.6, DEEP);
  if (!open) {
    b += slab(rect(18, 26, 88, 126), -2, -3, '#a8f0e0', '#2c5a64') + slab(rect(28, 36, 66, 28), -2, -3, '#ffe6a8', '#d9a24e') + some(4, (i) => face(rect(33 + i * 14.7, 41, 11.6, 18), '#1c1408'));
    b += `<circle cx="62" cy="112" r="27" fill="#12303a"/><circle cx="62" cy="112" r="22" fill="none" stroke="#8fd0cc" stroke-width="5"/>` + inkline('M62 90V134M40 112H84M46.500 96.500L77.500 127.500M77.500 96.500L46.500 127.500', '#8fd0cc', 4) + `<path d="M44 100a22 22 0 0 1 36 0" fill="none" stroke="#fff" stroke-width="2.400" opacity=".7"/><circle cx="62" cy="112" r="6" fill="${MINT}"/>`;
  } else {
    b += face(rect(18, 26, 88, 126), '#0a2430') + `<ellipse cx="62" cy="110" rx="46" ry="50" fill="url(#cd)"/>` + slab(rect(18, 142, 88, 8), 0, -3, MINT, '#23505c') + DYES.map(([col], i) => cartridge(28 + i * 25, 92, 18, 47, C[col])).join('');
    b += face([[118, 14], [132, 28], [132, 166], [118, 160]], '#2c5a64') + inkline('M118 14L132 28V166', MINT, 2.4) + '<path d="M22 32q18 8 34 2t46 2" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/>';
  }
  return b;
}

/* ---- the manifold: three dyes down, three beds across, a valve at every crossing ---- */
const MIX = { '': '#1c3a44', r: C.red, y: C.yellow, b: C.blue, ry: '#e08a3a', yb: '#4fa364', rb: '#8d5fc0', ryb: '#6b4a2e' };
const WANT_MIX = { green: 'yb', orange: 'ry', purple: 'rb' };
const VALVES_OPEN = BEDS.flatMap(([name], i) => WANT_MIX[name].split('').map(d => d + (i + 1)));
const manifoldFig = ART.svg(680, 470, (() => {
  const DX = [150, 290, 430], BY = [200, 295, 390];
  let b = `<defs>${VERDIGRIS}</defs>` + slab(rect(10, 14, 662, 448), -5, -7, MINT, 'url(#st)') + face(rect(26, 30, 630, 416), '#0e2c36', 'opacity=".82"') + dots([[18, 22], [664, 22], [18, 454], [664, 454]], 3.6, DEEP);
  // the three feed lines, each running out to its bed; they take the colour of whatever is let onto them
  BY.forEach((y, i) => {
    b += `<path d="M96 ${y}H560" stroke="#7fc0c0" stroke-width="28" stroke-linecap="round"/><path d="M96 ${y + 3}H560" stroke="${DEEP}" stroke-width="23" stroke-linecap="round"/><path data-line="${i + 1}" d="M96 ${y}H560" stroke="${MIX['']}" stroke-width="16" stroke-linecap="round"/>`;
    b += face([[560, y - 24], [648, y - 24], [637, y + 28], [571, y + 28]], '#a85a50') + slab(rect(556, y - 30, 96, 10), 0, -4, '#ffd0b0', '#d07a5c') + W(604, y + 17, String(i + 1), { size: 34, face: 'num', weight: 700, fill: '#fff4dc' });
  });
  DYES.forEach(([col, k], c) => {
    const x = DX[c];
    b += `<path d="M${x} 112V${BY[2]}" stroke="${DEEP}" stroke-width="20"/><path d="M${x} 112V${BY[2]}" stroke="${C[col]}" stroke-width="11"/><path d="M${x - 3} 112V${BY[2]}" stroke="#fff" stroke-width="2.600" opacity=".4"/>` + cartridge(x - 34, 42, 68, 74, C[col]);
    BY.forEach((y, r) => {
      const key = k + (r + 1);
      b += `<g data-key="${key}"><circle cx="${x - 2}" cy="${y - 3}" r="33" fill="${MINT}"/><circle cx="${x}" cy="${y}" r="33" fill="#1c424c"/>`
        + `<g class="sw-off"><circle cx="${x}" cy="${y}" r="21" fill="none" stroke="#a8c8c8" stroke-width="5"/><path d="M${x - 21} ${y}h42" stroke="#a8c8c8" stroke-width="7" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="6" fill="#a8c8c8"/></g>`
        + `<g class="sw-on"><circle cx="${x}" cy="${y}" r="21" fill="none" stroke="${C[col]}" stroke-width="6"/><path d="M${x} ${y - 21}v42" stroke="${C[col]}" stroke-width="8" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="7" fill="#fdfbe8"/></g></g>`;
    });
  });
  return b;
})());
/** What comes out of each line with these valves open: the colour is the feedback. */
function showMix(on, root) {
  [1, 2, 3].forEach(bed => {
    const dyes = DYES.map(d => d[1]).filter(k => on.includes(k + bed)).join('');
    const line = root.querySelector(`[data-line="${bed}"]`);
    if (line) line.setAttribute('stroke', MIX[dyes]);
  });
}
function manifoldBody(st) {
  let b = `<defs>${VERDIGRIS}</defs><ellipse cx="80" cy="146" rx="80" ry="4" fill="${DEEP}" opacity=".6"/>` + slab(rect(6, 46, 150, 98), -3, -5, MINT, 'url(#st)') + dots([[12, 52], [150, 52], [12, 138], [150, 138]], 2.4, DEEP);
  DYES.forEach(([col], i) => { const x = 24 + i * 42; b += st.live ? cartridge(x, 13, 30, 35, C[col]) : face(rect(x, 22, 30, 24), DEEP) + inkline(`M${x} 46V22H${x + 30}V46`, '#a8f0e0', 2.4, 'stroke-dasharray="5 4"'); });
  [0, 1, 2].forEach(r => {
    const mix = st.solved ? MIX[WANT_MIX[BEDS[r][0]]] : '#0c2028';
    b += `<path d="M18 ${70 + r * 26}H146" stroke="#7fc0c0" stroke-width="11" stroke-linecap="round"/><path d="M18 ${71 + r * 26}H146" stroke="${mix}" stroke-width="7.500" stroke-linecap="round"/>`;
    [0, 1, 2].forEach(c => b += `<circle cx="${38 + c * 42}" cy="${69 + r * 26}" r="9.500" fill="${MINT}"/><circle cx="${39 + c * 42}" cy="${70.5 + r * 26}" r="9.500" fill="#1c424c"/><path d="M${33 + c * 42} ${70.5 + r * 26}h12" stroke="#a8c8c8" stroke-width="3" stroke-linecap="round"/>`);
  });
  return b;
}

/* ---- the vent, and what is in it ---- */
const KNOCKS = [3, 5, 2, 4];
const ventArt = { w: 560, h: 480, body: (() => {
  let b = `<defs>${VERDIGRIS}${glow('vb', '#4fb8b0', 0.75)}</defs>` + slab(rect(36, 32, 488, 234), -5, -6, MINT, 'url(#st)') + face(rect(62, 54, 436, 190), '#02060a') + face([[62, 54], [498, 54], [430, 90], [130, 90]], '#12303a') + face([[62, 54], [130, 90], [130, 214], [62, 244]], '#0c2028') + face([[498, 54], [430, 90], [430, 214], [498, 244]], '#0a1a22') + `<ellipse cx="280" cy="152" rx="150" ry="62" fill="url(#vb)"/>` + slab(rect(56, 244, 448, 12), 0, -4, '#ffd0e8', '#7fc8c0');
  // what is in there does not mind being seen from the wrists down
  b += `<path d="M204 196Q196 150 226 132L236 92H292L300 132Q334 150 326 196Z" fill="#03070c"/>` + some(4, (i) => { const x = 216 + i * 31; return `<path d="M${x - 12} 184Q${x - 17} 222 ${x - 3} 276Q${x + 17} 226 ${x + 12} 184Z" fill="#03070c"/>` + inkline(`M${x + 11} 198Q${x + 15} 228 ${x} 268`, '#ff9ad2', 2.8, 'opacity=".95"'); });
  b += `<g transform="rotate(26 46 254)">` + slab(rect(46, 240, 470, 26), 0, -5, '#ffd0e8', '#3f8088') + some(8, (i) => face(rect(80 + i * 54, 246, 7, 15), DEEP)) + `</g>` + dots([[50, 45], [511, 45], [511, 254]], 6, DEEP) + dots([[48.5, 43.5], [509.5, 43.5], [509.5, 252.5]], 2.2, MINT) + `<circle cx="50" cy="252" r="8" fill="#a8f0e0"/>`;
  b += inkline('M120 262q-10 40 8 88M160 290q14 26 2 62', '#1a5a60', 7, 'stroke-linecap="round"');
  // each knock shakes dust out of the duct
  b += `<g class="pulse-lamp puff"><ellipse cx="280" cy="160" rx="160" ry="74" fill="#c8e8e0" opacity=".14"/>`
    + dots([[150, 280, 4], [210, 296], [262, 284], [318, 300], [372, 282], [420, 298], [244, 318], [340, 326], [296, 276]], 4, '#e8fff4', 'opacity=".9"')
    + `<path d="M196 96q84 -34 168 0M222 132q58 -22 116 0" fill="none" stroke="#e8fff4" stroke-width="6" stroke-linecap="round" opacity=".7"/></g>`;
  return b;
})() };

/* ---- the aft airlock ---- */
function airlockBody(st) {
  const lamp = st.solved ? '#5fe09a' : st.live ? P.amber : '';
  let b = `<defs>${VERDIGRIS}${glow('al', lamp || '#000', 0.9)}${fade('sk', [0, '#0a0d2a'], [0.6, '#2a1f66'], [1, '#c9567e'])}${fade('gr', [0, '#b98af0'], [0.5, '#7a48b8'], [1, '#3a2264'])}${across('wy', [0, '#ffe0a8'], [1, '#e08a4a'])}</defs>`;
  b += slab([[26, 10], [206, 10], [224, 30], [224, 414], [8, 414], [8, 30]], -5, -6, MINT, 'url(#st)') + face([[34, 26], [198, 26], [208, 38], [208, 402], [24, 402], [24, 38]], DEEP) + dots([[18, 40], [215, 40], [18, 396], [215, 396], [18, 220], [215, 220]], 4, DEEP);
  if (st.solved) b += face([[34, 26], [198, 26], [208, 38], [208, 402], [24, 402], [24, 38]], 'url(#wy)') + face([[34, 26], [66, 60], [66, 366], [24, 402], [24, 38]], '#3f6a78') + face([[198, 26], [166, 60], [166, 366], [208, 402], [208, 38]], '#23505c') + inkline('M66 60V366M166 60V366', '#fff0cc', 3) + face([[24, 402], [66, 366], [166, 366], [208, 402]], '#7a4a5a');
  else {
    b += face([[34, 26], [198, 26], [208, 38], [208, 402], [24, 402], [24, 38]], 'url(#st)') + inkline('M116 26V402', DEEP, 4) + inkline('M119 26V402', '#a8f0e0', 1.8) + inkline('M40 240H96V384H40ZM136 240H192V384H136Z', DEEP, 3, 'opacity=".5"') + hazard(24, 384, 184, 18, { t: 26 });
    b += `<circle cx="114" cy="157" r="64" fill="${MINT}"/><circle cx="116" cy="160" r="63" fill="#23505c"/><circle cx="116" cy="160" r="48" fill="url(#sk)"/>` + dots([[92, 138], [128, 130], [140, 162], [104, 170]], 1.8, '#fff6dc') + `<path d="M78 176L122 116H140L86 188Z" fill="#fff" opacity=".14"/>` + dots(some(8, (i) => `${116 + 56 * Math.cos(i * Math.PI / 4)},${160 + 56 * Math.sin(i * Math.PI / 4)};`).split(';').filter(Boolean).map((q) => q.split(',').map(Number)), 3, DEEP);
  }
  if (st.solved) b += `<circle cx="116" cy="18" r="26" fill="url(#al)"/>` + slab(rect(86, 13, 60, 9), -1.5, -2, '#c8ffe0', lamp);
  else if (st.live) b += slab(rect(72, 290, 88, 56), -3, -4, '#ffd0a0', '#12303a') + `<circle cx="94" cy="309" r="24" fill="url(#al)"/><circle cx="94" cy="309" r="6.500" fill="${lamp}"/>` + some(3, (r) => some(3, (c) => face(rect(110 + c * 15, 298 + r * 14, 11, 10), PLATE)));
  [0, 1, 2].forEach(i => b += slab(rect(26 + i * 68, 420, 42, 10), 0, -3, '#ffe6a8', '#8a6a34'));
  if (!st.live) {
    // what has grown over it
    b += slab(rect(72, 290, 88, 56), -3, -4, '#5fa0a4', '#12303a') + `<path d="M30 428Q14 330 48 280Q58 236 96 246Q124 214 152 250Q190 262 188 318Q212 364 200 428Z" fill="url(#gr)"/>` + inkline('M34 380Q26 326 52 284Q62 242 96 250Q124 220 150 254', '#e8c8ff', 4, 'stroke-linecap="round"');
    b += `<path d="M58 428q0 -76 30 -128M112 428q-8 -96 14 -150M168 428q-2 -66 -22 -110" fill="none" stroke="#d8a8ff" stroke-width="5" stroke-linecap="round" opacity=".75"/>` + [[78, 318, 10], [122, 296, 13], [160, 326, 9], [96, 354, 8], [146, 366, 11], [66, 372, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#5a2f94"/><circle cx="${x - r * 0.2}" cy="${y - r * 0.24}" r="${n1(r * 0.7)}" fill="#e8c8ff"/>`).join('');
    b += inkline('M4 80q34 60 16 160M226 100q-36 70 -12 180M20 60q40 24 60 10', '#6a3fa8', 9, 'stroke-linecap="round"') + inkline('M1 80q34 60 16 158M223 100q-36 70 -12 176', '#d8a8ff', 2.4, 'stroke-linecap="round" opacity=".8"');
  }
  return b;
}

const POS3 = {
  vent:     { x: 55.6,  y: 3.2,  w: 10.5,  h: 16 },
  vault:    { x: 9.2,   y: 68.2, w: 8.4,   h: 19.2 },
  scale:    { x: 18.9,  y: 70.6, w: 9,     h: 17 },
  plants:   { x: 30.6,  y: 65.4, w: 29.6,  h: 23.4 },
  case:     { x: 61.9,  y: 71.8, w: 7.5,   h: 16 },
  manifold: { x: 71,    y: 70.8, w: 10,    h: 17 },
  airlock:  { x: 83.1,  y: 19.6, w: 14.4,  h: 48.2 },
};

const ROOM3 = {
  id:'hydro', name:'Room 3 — Hydroponics', floor:'#0c2028', scene:'hydro',
  stageFx:'drift',
  relays:[{el:'rl-hydro',mode:'pulse',period:4.4}],
  intro:"The grow lights still burn. The plants have not stopped growing in forty years. Neither has anything else down here.",
  objective:"Cross the green deck to the aft airlock. The vent covers down here are <b>off</b>.",
  entryBeat:"The weld on the entry hatch was cut from the inside of the deck — the metal is peeled outward in four long strips, evenly spaced. You all look at the spacing. Nobody says what it looks like.",
  entrySound:'gate',
  completeText:"The aft airlock cycles you through toward the pod bay. Behind you, in the green, the drip-lines swing gently where nothing has touched them.",
  chain:`Five specimen plants stand at five heights, and each wheel on the case is marked with a place in that order: third, first, fifth, second and fourth shortest are ${CASE_SET.join(', ')} → the weigh log has four weighings of seed canisters; two flowers come to 8, so a flower is 4, a leaf 7, a mushroom 3 and a vine 2, and the vault's wheels (${VAULT_WHEELS.join(', ')}) take ${VAULT_CODE} → the feed card from the case wants bed 1 green, bed 2 orange and bed 3 purple, mixed from the vault's red, yellow and blue: yellow and blue onto bed 1, red and yellow onto bed 2, red and blue onto bed 3 → the growth lets go of the airlock, and what is in the vent knocks in groups of ${KNOCKS.join(', ')}: ${KNOCKS.join('')}.`,
  objects:[
    { id:'plants', icon:'🪴', name:'Specimen Row', pos:POS3.plants,
      desc:"Five plants under glass, each with its own leaf and its own tag, and a measuring stake behind every one.",
      figure:ART.svg(plantsArt.w, plantsArt.h, plantsArt.body),
      sprite:ART.sprite(POS3.plants, plantsArt.w, plantsArt.h, plantsArt.body) },
    { id:'case', icon:'🧫', name:'Specimen Case', pos:POS3.case,
      desc:"The botanist's own. Five wheels of leaves, and over each wheel a little row of rising bars with one picked out.",
      sprite:st=>ART.sprite(POS3.case, 120, 142, caseBody(st.solved)),
      puzzle:{ type:'combo', made:'teal', opens:'catch', from:['plants'],
        wheels:CASE_MARKS.map(n=>({ mark:{ bar:n, of:5 } })), faces:{ glyphs:['branch','cairn','flower','leaf','mushroom','nest','vine'] }, answer:CASE_SET, tryLabel:'Try the catch',
        hints:[
          "Five wheels, and over each one a row of rising bars with a single bar picked out. Something in this room comes in five heights.",
          "The specimen plants, shortest to tallest, each with a different leaf. The picked-out bar is a place in that order: the first wheel wants the third shortest.",
          `Third, first, fifth, second, fourth: ${CASE_SET.join(', ')}.`
        ],
        solvedText:"The case unlatches. Under the lid, laminated against the damp: the feed card for the three beds.",
        inside:{ name:'The feed card', figure:feedCardFig } } },
    { id:'scale', icon:'⚖️', name:'Weigh Log', pos:POS3.scale,
      desc:"The seed scale, and clipped beside it a record of the last four things that were put on it.",
      figure:ART.svg(scaleArt.w, scaleArt.h, scaleArt.body),
      sprite:ART.sprite(POS3.scale, 146, 150, scaleBody()) },
    { id:'vault', icon:'🌱', name:'Seed Vault', pos:POS3.vault,
      desc:"Cold, squat, and shut. Four wheels of numbers, a kind of seed pictured over each.",
      sprite:st=>ART.sprite(POS3.vault, 134, 172, vaultBody(st.solved)),
      puzzle:{ type:'combo', made:'brass', opens:'seal', from:['scale'],
        wheels:VAULT_WHEELS.map(g=>({ mark:{ glyph:g } })), faces:'0123456789', answer:VAULT_CODE,
        hints:[
          "Four wheels under four seed pictures. The weigh log by the scale is all seed canisters, and what they came to.",
          "Start with the weighing that has only one kind of canister on it: two the same, so halve it. After that, every other weighing has only one thing in it you do not know.",
          `A flower is 4, a leaf is 7, a mushroom is 3, a vine is 2. ${VAULT_WHEELS.map((g, i) => i ? g : g[0].toUpperCase() + g.slice(1)).join(', ')}: ${VAULT_CODE.split('').join(', ')}.`
        ],
        solvedText:"The vault door sighs open on cold air. Three dye cartridges, sealed, in the colours of a child's paintbox.",
        inside:{ name:'From the vault', figure:dyesFig } } },
    { id:'manifold', icon:'🚰', name:'Feed Manifold', pos:POS3.manifold, needs:'vault',
      desc:"Three dyes down, three beds across, and a valve wherever they cross. The cartridges are in, and every valve is shut.",
      deadDesc:"Three feed lines out to the beds and nine valves to work them — and three empty bays where the dye cartridges go.",
      sprite:st=>ART.sprite(POS3.manifold, 160, 150, manifoldBody(st)),
      puzzle:{ type:'toggle', opens:'flow', from:['case'], figure:manifoldFig, answer:VALVES_OPEN, onChange:showMix, tryLabel:'Run the pumps',
        miss:"The pumps run, and stop. Whatever is in the beds did not care for that.",
        hints:[
          "Nine valves: three dyes down, three beds across. The card from the specimen case says what colour each bed is to be fed.",
          "No tank holds green, orange or purple. Open two dyes onto one line and watch what comes out the end of it.",
          "Bed 1 takes yellow and blue. Bed 2 takes red and yellow. Bed 3 takes red and blue. Every other valve stays shut."
        ],
        solvedText:"The lines run their colours out to the beds. Along the aft wall the purple growth shudders, and lets go of the airlock as if stung.",
        solveBeat:"Where the growth has pulled back from the bulkhead there are marks in the metal. Four of them, parallel. Then four more. It has been at this door for a long time.",
        beatSound:'it' } },
    { id:'vent', icon:'🕳️', name:'Torn Vent', pos:POS3.vent,
      desc:"The cover hangs by one screw. Something up in the duct is knocking: a few, a pause, a few more. Then it starts again.",
      figure:ART.svg(ventArt.w, ventArt.h, ventArt.body),
      tool:{ type:'pulse', groups:KNOCKS },
      sprite:ART.sprite(POS3.vent, ventArt.w, ventArt.h, ventArt.body) },
    { id:'airlock', icon:'🚪', name:'Aft Airlock', pos:POS3.airlock, needs:'manifold',
      desc:"The way aft, clear at last. A keypad, four places on its display, and nothing anywhere to say what goes in them.",
      deadDesc:"The way aft. Its keypad is under a hand's depth of purple growth, and the growth is not letting go.",
      sprite:st=>ART.sprite(POS3.airlock, 230, 432, airlockBody(st)),
      puzzle:{ type:'keypad', made:'teal', opens:'airlock', feel:'panel', from:['vent'], answer:KNOCKS.join(''),
        hints:[
          "Four digits, and nothing in this room is written down to give them to you. Something in it is counting, though.",
          "The torn vent over the beds. Whatever is up there knocks in groups, with a pause between them, and then starts over. Count each group.",
          `It knocks ${KNOCKS.join(', ')}.`
        ],
        solvedText:"You key what it knocked, and the door opens. It has heard that door opened a thousand times. It wanted it open once more." } },
  ]
};

/* ============================================================
   ROOM 4 — THE ESCAPE POD BAY
   The pod sits in four clamps, each tagged with when it lets go. The fuelling
   table has a row for every kind of pod, and the kind is told by its engines
   — and its columns are not in the order the tanks stand in. The bay doors
   are on a clock: the station is on its way round to where the pod's path
   crosses its own, one mark an hour, and the bay's own clock says what time
   it is now. Then there is one handle left, and a mark on a gauge to let go
   of it at.
   ============================================================ */

/* ---- the pod in her launch ring, from behind: three engines, four clamps ---- */
const CLAMP_STEPS = { N: [1, 4], E: [2], S: [3, 6], W: [5] };
const RELEASE = [1, 2, 3, 4, 5, 6].map(n => Object.keys(CLAMP_STEPS).find(d => CLAMP_STEPS[d].includes(n))).join('');
const POD_ENGINES = 3;
/** In here the steel is the colour of the lamps. */
const GARNET = fade('st', [0, '#f4b49a'], [0.4, '#9c5c6e'], [1, '#462646']), FLARE = '#ffe0b8', SOOT = '#160b1e', GOLD = '#eab044', GO = '#6af0a0';
const HULL = `${fade('hl', [0, '#fffaf0'], [0.42, '#f6d4b0'], [1, '#a05a62'])}${fade('bd', [0, '#ffa060'], [0.55, '#e0503c'], [1, '#7a2440'])}${fade('bl', [0, '#eef2ff'], [0.4, '#9aa0c4'], [1, '#3c3658'])}`;
const bell = (x, y, r, fed) => `<circle cx="${n1(x - r * 0.05)}" cy="${n1(y - r * 0.08)}" r="${n1(r * 1.02)}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#bl)"/><circle cx="${x}" cy="${y}" r="${n1(r * 0.76)}" fill="${SOOT}"/><path d="M${n1(x - r * 0.62)} ${n1(y + r * 0.3)}A${n1(r * 0.69)} ${n1(r * 0.69)} 0 0 0 ${n1(x + r * 0.62)} ${n1(y + r * 0.3)}" fill="none" stroke="#ff9a6a" stroke-width="${n1(r * 0.07)}" opacity=".8"/><circle cx="${x}" cy="${y}" r="${n1(r * 0.44)}" fill="#2c1a3a"/>`
  + (fed ? `<circle cx="${x}" cy="${y}" r="${n1(r * 0.76)}" fill="url(#fe)"/>` : '') + `<circle cx="${x}" cy="${y}" r="${n1(r * 0.17)}" fill="${fed ? '#dff4ff' : '#0a0512'}"/>`;
const about = (n, r, from = 15) => some(n, (i) => { const a = (from + i * 360 / n) * Math.PI / 180; return `${n1(300 + Math.sin(a) * r)},${n1(300 - Math.cos(a) * r)};`; }).split(';').filter(Boolean).map((q) => q.split(',').map(Number));
/** The pod as the bay sees her: `free` once the clamps have let go, `fed` once she is fuelled. In parts, because in the end she leaves. */
function podParts(st = {}) {
  const pull = st.free ? 26 : 0, green = st.free ? GO : '#ff5a44', part = {};
  let b = '';
  part.defs = `<defs>${GARNET}${HULL}${across('ar', [0, '#ffe0c0'], [0.3, '#c98a7a'], [1, '#4a2848'])}${glow('fe', '#5ab8ff', 0.95)}${glow('gl', st.free ? '#4aff9a' : '#ff4a34', 0.9)}${glow('gf', '#4aff9a', 0.9)}</defs>`;
  // the launch ring and its feet
  b += face([[122, 470], [176, 506], [136, 600], [74, 600]], '#6a3452') + face([[122, 470], [136, 480], [94, 600], [74, 600]], '#f4b49a') + face([[478, 470], [424, 506], [464, 600], [526, 600]], '#54284a') + face([[478, 470], [464, 480], [506, 600], [526, 600]], '#c98a7a');
  b += `<circle cx="300" cy="300" r="250" fill="${SOOT}" opacity=".5"/><circle cx="297" cy="294" r="262" fill="none" stroke="${FLARE}" stroke-width="32"/><circle cx="300" cy="300" r="262" fill="none" stroke="url(#st)" stroke-width="32"/><circle cx="300" cy="300" r="245" fill="none" stroke="${SOOT}" stroke-width="4"/><circle cx="300" cy="300" r="262" fill="none" stroke="${SOOT}" stroke-width="2" opacity=".45"/>` + dots(about(12, 262), 5, SOOT);
  part.ring = b; b = '';
  // her hull, tail on: four stub fins, three engines, three tell-tales that come up green when she is fed
  [45, 135, 225, 315].forEach(a => b += `<g transform="rotate(${a} 300 300)">${face([[278, 136], [300, 58], [322, 136]], '#a82f3c')}${face([[278, 136], [300, 58], [302, 136]], '#ff9a5a')}</g>`);
  b += `<circle cx="296" cy="293" r="181" fill="#fff"/><circle cx="300" cy="300" r="180" fill="url(#bd)"/><circle cx="300" cy="300" r="154" fill="${SOOT}"/><circle cx="300" cy="300" r="150" fill="url(#hl)"/>` + dots(about(12, 167), 4, '#5a1c34') + inkline('M300 150V178M170 375L196 360M430 375L404 360', '#b87a72', 3) + `<path d="M176 236a138 138 0 0 1 84 -68" fill="none" stroke="#fff" stroke-width="9" opacity=".85" stroke-linecap="round"/>`;
  b += `<ellipse cx="306" cy="310" rx="120" ry="112" fill="#8a4a58" opacity=".28"/>` + bell(300, 226, 50, st.fed) + bell(238, 336, 50, st.fed) + bell(362, 336, 50, st.fed);
  [272, 300, 328].forEach((x, i) => { const y = i === 1 ? 438 : 432; b += (st.fed ? `<circle cx="${x}" cy="${y}" r="22" fill="url(#gf)"/>` : '') + `<circle cx="${x}" cy="${y}" r="9" fill="${SOOT}"/><circle cx="${x}" cy="${y}" r="6.500" fill="${st.fed ? GO : '#4a2a3c'}"/>`; });
  part.hull = b; b = '';
  // four clamps: an arm in from the ring, a jaw over her rim. Thrown, the jaw stands off her.
  const clamp = face(rect(272, 46, 56, 74 - pull), 'url(#ar)') + inkline(`M272 ${90 - pull}h56`, SOOT, 3, 'opacity=".6"') + slab(rect(240, 110 - pull, 120, 30), 0, -5, '#fff2cc', GOLD) + hazard(240, 113 - pull, 120, 24, { t: 30, gold: GOLD, ink: SOOT }) + `<circle cx="300" cy="${125 - pull}" r="24" fill="url(#gl)"/><circle cx="300" cy="${125 - pull}" r="8.500" fill="${SOOT}"/><circle cx="300" cy="${125 - pull}" r="6" fill="${green}"/>`;
  [0, 90, 180, 270].forEach(a => b += `<g transform="rotate(${a} 300 300)">${clamp}</g>`);
  // the tag riveted to each clamp
  const tag = (cx, cy, nums) => { const w = nums.length > 1 ? 94 : 54; return slab(rect(cx - w / 2, cy - 23, w, 46), -3, -4, '#ffffff', PLATE) + dots([[cx - w / 2 + 7, cy - 16], [cx + w / 2 - 7, cy - 16]], 2.4, '#8a6a5c') + W(cx, cy + 12, nums.join(' · '), { size: 33, face: 'num', weight: 700, fill: '#2a1430' }); };
  b += tag(300, 78, CLAMP_STEPS.N) + tag(522, 300, CLAMP_STEPS.E) + tag(300, 522, CLAMP_STEPS.S) + tag(78, 300, CLAMP_STEPS.W);
  part.clamps = b;
  return part;
}
const podBody = (st) => { const p = podParts(st); return p.defs + p.ring + p.hull + p.clamps; };

/* ---- the fuelling table: a row for every kind of pod, a column for every line ---- */
const FUEL = { 2: [2, 3, 1], 3: [4, 2, 5], 4: [5, 4, 3] };
const TABLE_COLUMNS = ['orange', 'blue', 'white'];          // how the table is ruled…
const TANK_ORDER = ['white', 'orange', 'blue'];             // …and how the tanks actually stand
const TANK_SET = TANK_ORDER.map(c => FUEL[POD_ENGINES][TABLE_COLUMNS.indexOf(c)]);
const miniTank = (x, y, n, col) => slab(rect(x - 4, y - 4, 48, 98), -2, -3, '#ffffff', SOOT) + some(5, (k) => face(rect(x, y + (4 - k) * 18, 40, 16), k < n ? C[col] : '#4a3448') + (k < n ? face(rect(x + 5, y + (4 - k) * 18, 6, 16), '#fff', 'opacity=".4"') : ''));
const podIcon = (cx, cy, r, n) => {
  const d = r * .36, at = { 2: [[-d, 0], [d, 0]], 3: [[0, -d], [-d, d * .78], [d, d * .78]], 4: [[-d, -d], [d, -d], [-d, d], [d, d]] }[n], ring = (k, c, dx = 0) => `<circle cx="${n1(cx + dx)}" cy="${n1(cy + dx * 1.4)}" r="${n1(r * k)}" fill="${c}"/>`;
  return ring(1, '#fff', -r * 0.03) + ring(1, '#e0603c') + ring(.84, '#5a1c34') + ring(.81, '#f8dcb8') + at.map(([dx, dy]) => [[.3, '#fff', -r * .02], [.29, '#8a90b8', 0], [.21, SOOT, 0]].map(([k, c, o]) => `<circle cx="${n1(cx + dx + o)}" cy="${n1(cy + dy + o * 1.4)}" r="${n1(r * k)}" fill="${c}"/>`).join('')).join('');
};
const fuelArt = { w: 520, h: 520, body: (() => {
  let b = face(rect(14, 16, 504, 502), SOOT, 'opacity=".45"') + slab(rect(6, 10, 500, 500), 5, -7, '#ffffff', PLATE) + face(rect(6, 10, 500, 54), '#3a1c3c') + face(rect(6, 10, 500, 5), '#ffb48a') + GL('droplet', 62, 18, 36, PLATE);
  TABLE_COLUMNS.forEach((c, i) => b += slab(rect(196 + i * 104, 24, 54, 26), -2, -3, '#ffffff', C[c]));
  Object.keys(FUEL).forEach((k, r) => {
    const y = 78 + r * 142;
    b += face(rect(20, y, 472, 128), '#e8d8c4') + inkline(`M20 ${y + 128}V${y}H492`, '#c4a890', 3) + podIcon(80, y + 64, 50, +k);
    FUEL[k].forEach((lvl, i) => b += miniTank(202 + i * 104, y + 20, lvl, TABLE_COLUMNS[i]));
  });
  return b;
})() };
function tanksBody(open) {
  let b = `<defs>${GARNET}</defs>` + slab(rect(4, 8, 178, 138), 4, -5, FLARE, 'url(#st)') + dots([[11, 15], [175, 15], [11, 139], [175, 139]], 2.8, SOOT);
  TANK_ORDER.forEach((c, i) => {
    const x = 19 + i * 53, n = open ? TANK_SET[i] : 0;
    b += slab(rect(x + 9, 14, 24, 13), 2, -2, '#ffffff', C[c]) + slab(rect(x - 2, 30, 46, 106), 2, -2, FLARE, SOOT) + some(5, (k) => face(rect(x + 3, 113 - k * 20, 36, 18), k < n ? C[c] : '#3a2238') + (k < n ? face(rect(x + 31, 113 - k * 20, 5, 18), '#fff', 'opacity=".45"') : ''));
  });
  return b;
}

/* ---- the orbital screen, and the bay's own clock ---- */
const NOW = { h: 11, m: 35 }, STATION_AT = 10, CROSSING_AT = 3;             // marks on the ring, numbered like a clock face
const HOURS_OUT = (CROSSING_AT - STATION_AT + 12) % 12;
const LAUNCH_AT = `${((NOW.h + HOURS_OUT - 1) % 12) + 1}:${String(NOW.m).padStart(2, '0')}`;
const stationIcon = (x, y, s, rot) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${rot}) scale(${s})">` + [-1, 1].map(k => slab(rect(k < 0 ? -36 : 13, -7, 23, 14), 0, -2, '#dff4ff', '#4a9ae8') + inkline(`M${k < 0 ? -24.5 : 24.5} -7V7`, SOOT, 1.6)).join('') + slab(rect(-10, -10, 20, 20), -2, -2, '#ffffff', '#ffe6b8') + `</g>`;
const orbitArt = { w: 600, h: 480, body: (() => {
  const cx = 290, cy = 220, R = 156, at = (i, r = R) => [cx + Math.sin(i * 30 * Math.PI / 180) * r, cy - Math.cos(i * 30 * Math.PI / 180) * r], CRT = '#7dffbe';
  let b = crtFrame(600, 480, 20, GARNET, FLARE);
  // the planet nobody reached
  b += `<clipPath id="pl"><circle cx="${cx}" cy="${cy}" r="56"/></clipPath><circle cx="${cx - 2}" cy="${cy - 3}" r="57" fill="#dcfff0"/><g clip-path="url(#pl)"><circle cx="${cx}" cy="${cy}" r="56" fill="#2f9c78"/><path d="M${cx - 60} ${cy - 24}q60 22 120 0v18q-60 22 -120 0zM${cx - 60} ${cy + 14}q60 22 120 0v12q-60 22 -120 0z" fill="#5fe0a8"/><circle cx="${cx + 26}" cy="${cy + 30}" r="66" fill="#0a3a2c" opacity=".5"/></g>`;
  // the ring the station keeps to, a mark for every hour of it
  b += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${CRT}" stroke-width="2.600" opacity=".7"/>` + inkline(some(12, (i) => { const [x1, y1] = at(i, R - 12), [x2, y2] = at(i, R + 12); return `M${n1(x1)} ${n1(y1)}L${n1(x2)} ${n1(y2)}`; }), CRT, 5, 'stroke-linecap="round"');
  // this pod, and the one line she can fly: out through the ring, there
  const [gx, gy] = at(CROSSING_AT);
  b += podIcon(cx + 84, cy, 19, POD_ENGINES) + inkline(`M${cx + 108} ${cy}H${gx + 50}`, AMBER, 4, 'stroke-dasharray="9 7"') + `<path d="M${gx + 46} ${gy - 11}l18 11l-18 11z" fill="${AMBER}"/><circle cx="${gx}" cy="${gy}" r="20" fill="none" stroke="${AMBER}" stroke-width="4"/><path d="M${gx} ${gy - 30}v-12M${gx} ${gy + 30}v12" stroke="${AMBER}" stroke-width="4" stroke-linecap="round"/>`;
  // the station, and which way it is going
  const [sx, sy] = at(STATION_AT), [a1x, a1y] = at(STATION_AT + .5, R + 30), [a2x, a2y] = at(STATION_AT + 1.6, R + 30);
  b += stationIcon(sx, sy, 1.06, STATION_AT * 30) + `<path d="M${n1(a1x)} ${n1(a1y)}A${R + 30} ${R + 30} 0 0 1 ${n1(a2x)} ${n1(a2y)}" fill="none" stroke="#fff6e0" stroke-width="4.500" stroke-linecap="round"/><path d="M0 -11L18 0L0 11z" fill="#fff6e0" transform="translate(${n1(a2x)} ${n1(a2y)}) rotate(${(STATION_AT + 1.6) * 30})"/>`;
  // the key down the side: mark to mark is one hour
  const kx = 520, k1 = 300, k2 = 372;
  b += face(rect(kx - 38, 276, 76, 160), '#0c2a20') + inkline(`M${kx - 38} 436V276H${kx + 38}`, CRT, 1.6, 'opacity=".6"') + `<path d="M${kx - 22} ${k1}v22M${kx + 22} ${k1}v22" stroke="${CRT}" stroke-width="5" stroke-linecap="round"/><path d="M${kx - 14} ${k1 + 11}H${kx + 8}" stroke="#fff6e0" stroke-width="3.400"/><path d="M${kx + 6} ${k1 + 4}l10 7l-10 7z" fill="#fff6e0"/>` + W(kx, k1 + 52, '=', { size: 28, face: 'num', weight: 700, fill: CRT });
  return b + ART.clockFace(kx, k2 + 26, 26, 1, 0, { face: '#0a241a', ink: '#fff6e0', rim: CRT }) + `<path d="M${kx} ${k2 + 26}V${k2 + 3}A23 23 0 0 1 ${kx + 11.5} ${n1(k2 + 6.1)}Z" fill="${AMBER}"/>`;
})() };
function orbitBody() {
  const at = (i) => [n1(108 + Math.sin(i * Math.PI / 6) * 58), n1(88 - Math.cos(i * Math.PI / 6) * 58)], [sx, sy] = at(STATION_AT), [gx, gy] = at(CROSSING_AT);
  return crtFrame(230, 180, 9, GARNET, FLARE) + `<circle cx="107" cy="87" r="22" fill="#dcfff0"/><circle cx="108" cy="88" r="22" fill="#2f9c78"/><path d="M87 82q21 9 42 0v7q-21 9 -42 0z" fill="#5fe0a8"/><circle cx="108" cy="88" r="58" fill="none" stroke="#7dffbe" stroke-width="2" opacity=".8"/>` + dots([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(at), 3.4, '#7dffbe')
    + `<circle cx="${sx}" cy="${sy}" r="14" fill="#fff6e0" opacity=".25"/>` + slab(rect(sx - 6, sy - 6, 12, 12), -1.5, -1.5, '#fff', '#ffe6b8') + `<circle cx="${gx}" cy="${gy}" r="8.500" fill="none" stroke="${AMBER}" stroke-width="3"/><path d="M134 88H157" stroke="${AMBER}" stroke-width="2.600" stroke-dasharray="4 3"/>` + face(rect(194, 104, 20, 44), '#0c2a20') + inkline('M198 114h12M198 124h12M198 134h12', '#7dffbe', 2.4);
}
const chronoArt = { w: 360, h: 360, body: `<defs>${GARNET}</defs><circle cx="186" cy="190" r="168" fill="${SOOT}" opacity=".5"/><circle cx="175" cy="173" r="169" fill="${FLARE}"/><circle cx="180" cy="180" r="168" fill="url(#st)"/><circle cx="180" cy="180" r="152" fill="${SOOT}"/>` + dots([[61, 61], [299, 61], [61, 299], [299, 299]].map(([x, y]) => [180 + (x - 180) * 0.95, 180 + (y - 180) * 0.95]), 6, SOOT)
  + ART.clockFace(180, 180, 146, NOW.h, NOW.m, { numerals: true, face: '#fff4dc', ink: '#2a1430', rim: '#7a3f58' }) + '<path d="M66 128a126 126 0 0 1 78 -70" fill="none" stroke="#fff" stroke-width="10" opacity=".6" stroke-linecap="round"/>' };

/* ---- the door timer, the doors, and what the timer gives up ---- */
const BURN = 6.4, BURN_TOL = 0.4;
const burnFig = ART.svg(600, 230, (() => {
  let b = face(rect(18, 20, 576, 206), SOOT, 'opacity=".5"') + slab(rect(12, 14, 574, 204), -5, -6, '#ffffff', PLATE) + face(rect(12, 14, 574, 42), '#d8483c') + face(rect(12, 14, 574, 6), '#ff9a6a') + GL('flame', 284, 18, 34, '#fff0cc');
  const X = v => 60 + v * 48, at = (v) => n1(X(v));
  b += slab(rect(X(0), 98, X(10) - X(0), 36), 0, -4, '#8a6a7a', '#2a1430') + slab(rect(+at(BURN - BURN_TOL), 88, +n1(X(BURN + BURN_TOL) - X(BURN - BURN_TOL)), 54), -2, -4, '#b8ffd8', '#2fa868');
  for (let v = 0; v <= 10; v++) b += `<path d="M${X(v)} ${v % 2 ? 104 : 98}V${v % 2 ? 128 : 134}" stroke="#ffe6c8" stroke-width="${v % 2 ? 2.4 : 4}"/>` + (v % 2 ? '' : W(X(v), 176, String(v), { size: 28, face: 'num', weight: 700, fill: '#2a1430' }));
  return b + `<path d="M${at(BURN)} 82l-12 -20h24z" fill="#1c7a48"/>`;
})());
function doorsBody(st) {
  const [h, m] = st.solved ? LAUNCH_AT.split(':').map(Number) : [12, 0], lamp = st.solved ? GO : '#ff5a44';
  return `<defs>${GARNET}${glow('gl', lamp, 0.8)}</defs>` + slab(rect(6, 8, 130, 108), -4, -5, FLARE, 'url(#st)') + dots([[13, 15], [129, 15], [13, 109], [129, 109]], 2.6, SOOT) + `<circle cx="69" cy="51" r="41" fill="${FLARE}"/><circle cx="71" cy="54" r="41" fill="${SOOT}"/>` + ART.clockFace(71, 54, 37, h, m, { face: '#fff4dc', ink: '#2a1430', rim: '#7a3f58' })
    + `<ellipse cx="71" cy="105" rx="60" ry="17" fill="url(#gl)"/>` + slab(rect(32, 101, 78, 9), -1, -2, '#ffffff', lamp);
}
/** The bay doors themselves, once the timer has run: drawn straight onto the stage over the backdrop's shut ones,
    and under everything else in the room (the timer is the one prop that stands `behind`). */
const DOORS_OPEN = (() => {
  const { stars } = ART.paint;
  let g = `<defs>${BAY.defs}${fade('po-s', [0, '#070a2c'], [0.55, '#2c2474'], [1, '#7a4ab0'])}${fade('po-l', [0, '#c8b8ff', 0.7], [1, '#8a7aff', 0])}${glow('po-g', '#a898ff', 0.6)}${glow('po-w', '#ffffff', 0.9)}<radialGradient id="po-p" cx=".42" cy=".04" r=".5"><stop offset="0" stop-color="#ffd8a8"/><stop offset=".5" stop-color="#ff8a86"/><stop offset="1" stop-color="#6a2f7a"/></radialGradient></defs><g clip-path="url(#p-dc)">` + face(rect(440, 50, 740, 556), 'url(#po-s)') + stars(130, 540, 70, 540, 400, 23);
  // the planet's limb, and the one light out there that is on its way round
  g += `<circle cx="1130" cy="1230" r="884" fill="#ffb0a8" opacity=".16"/><circle cx="1130" cy="1230" r="866" fill="#ffb0a8" opacity=".24"/><circle cx="1130" cy="1230" r="850" fill="#fff0d8"/><circle cx="1133" cy="1236" r="850" fill="url(#po-p)"/><path d="M560 640Q820 470 1160 452M620 660Q860 520 1160 500" fill="none" stroke="#fff0d8" stroke-width="9" opacity=".22"/>`;
  g += `<circle cx="880" cy="196" r="58" fill="url(#po-w)" opacity=".55"/>` + stationIcon(880, 196, 1.15, -18) + `</g>` + BAY.doors(268) + inkline(line([...BAY.hole, BAY.hole[0]]), BAY.ink, 3.4);
  // and what comes in by them
  return `<g>${g}<ellipse cx="810" cy="330" rx="620" ry="420" fill="url(#po-g)" opacity=".7"/>${face([[592, 618], [1028, 618], [1230, 900], [390, 900]], 'url(#po-l)')}</g>`;
})();

/* ---- the clamp lever, and the last handle ---- */
const PLINTH = (x, y, w, h) => face([[x, y], [x + w, y], [x + w + 14, y + h], [x - 14, y + h]], '#54284a') + face([[x, y], [x + 12, y], [x, y + h], [x - 14, y + h]], '#e8a48c');
function releaseBody(open) {
  // a console on a post: a gate the lever throws four ways in, six lamps for six throws
  const lamp = open ? GO : '#4a2a3c';
  let b = `<defs>${GARNET}${glow('gl', open ? '#4aff9a' : '#ffb35c', 0.8)}</defs><ellipse cx="120" cy="220" rx="76" ry="6" fill="${SOOT}" opacity=".6"/>` + PLINTH(92, 150, 56, 64) + slab(rect(66, 211, 108, 11), -2, -3, FLARE, '#6a3452') + slab(rect(8, 10, 228, 148), -5, -6, FLARE, 'url(#st)') + dots([[17, 148], [227, 148]], 3.4, SOOT);
  b += face(rect(34, 14, 176, 20), SOOT) + some(6, (i) => (open ? `<circle cx="${52 + i * 28}" cy="24" r="15" fill="url(#gl)"/>` : '') + `<circle cx="${52 + i * 28}" cy="24" r="6.500" fill="${lamp}"/>`);
  b += `<circle cx="119" cy="93" r="54" fill="${FLARE}"/><circle cx="122" cy="96" r="54" fill="${SOOT}"/>` + [0, 90, 180, 270].map(a => `<path d="M122 48l13 18h-26z" fill="${open ? GO : '#ffb48a'}" transform="rotate(${a} 122 96)"/>`).join('') + `<circle cx="122" cy="96" r="36" fill="url(#gl)" opacity=".7"/><circle cx="122" cy="99" r="19" fill="#2a1430"/><circle cx="122" cy="95" r="18" fill="${open ? '#2fbf74' : '#e8903c'}"/><path d="M110 88a14 14 0 0 1 14 -8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
  return b;
}
/* ---- the duct in the corner ----
   What the pod still breathes comes down it, and the valve is at the far end:
   up through the deck by a way that turns twelve times, past something that
   has made itself comfortable. How it is driven is in pairs/prospero.js. */
const DUCTS = ['1113232', '3331322', '1112122', '2131232', '3311002', '1111010'];       // 1: open to the right, 2: downwards, 3: both
const KNOCKERS = [{ mark:'triangle', at:39 }, { mark:'square', at:18 }, { mark:'circle', at:22 }];
const DUCT_WAY = ['ahead, right, left, right, left', 'left, right, right, left, left'];  // up to where it would hear, and on from there
function crawlerBody(st) {
  let b = `<defs>${GARNET}${fade('cr', [0, '#ffc060'], [0.5, '#e8802c'], [1, '#8a3a2a'])}${fade('bm', [0, '#ffe6a8', 0], [1, '#ffe6a8', 0.6])}</defs>` + slab(rect(26, 8, 190, 102), -4, -5, FLARE, 'url(#st)') + face(rect(40, 20, 162, 80), '#05030a') + face([[40, 20], [202, 20], [158, 42], [84, 42]], '#3a1c3c') + face([[40, 20], [84, 42], [84, 80], [40, 100]], '#2a1430') + face([[202, 20], [158, 42], [158, 80], [202, 100]], '#1e0f28') + face([[40, 100], [84, 80], [158, 80], [202, 100]], '#5a2a48') + inkline('M40 100H202', '#ffb070', 2.6) + dots([[33, 14], [209, 14], [33, 104], [209, 104]], 3.2, SOOT);
  // the grille that was over it, off, and nobody took the screws out from this side
  b += `<g transform="rotate(17 226 150)">` + slab(rect(206, 84, 32, 112), -3, -2, FLARE, '#8a4a5c') + some(6, (i) => face(rect(211, 95 + i * 17, 22, 7), SOOT)) + `</g>`;
  // the reel its cable pays out from
  b += `<ellipse cx="44" cy="226" rx="40" ry="6" fill="${SOOT}" opacity=".6"/><circle cx="40" cy="184" r="37" fill="${FLARE}"/><circle cx="42" cy="187" r="37" fill="#7a3f58"/><circle cx="42" cy="187" r="30" fill="${SOOT}"/>` + [26, 20, 14].map(r => `<circle cx="42" cy="187" r="${r}" fill="none" stroke="#ffb35c" stroke-width="3.600"/>`).join('') + `<circle cx="42" cy="187" r="7" fill="${FLARE}"/>`;
  const cable = (d) => inkline(d, SOOT, 8, 'stroke-linecap="round"') + inkline(d, '#ffb35c', 4, 'stroke-linecap="round"');
  if (st.solved) return b + cable('M62 160C84 120 98 92 120 64') + `<circle cx="186" cy="150" r="0"/>`;
  b += cable('M66 210Q92 234 112 210');
  // the crawler, nose to the hole
  b += `<ellipse cx="160" cy="233" rx="62" ry="6" fill="${SOOT}" opacity=".6"/>` + face([[132, 152], [98, 76], [190, 76], [188, 152]], 'url(#bm)');
  [106, 184].forEach(x => { b += `<rect x="${x - 2}" y="156" width="30" height="74" rx="13" fill="#c98a7a"/><rect x="${x}" y="158" width="30" height="74" rx="13" fill="#1e0f28"/>` + inkline(some(4, (i) => `M${x + 5} ${173 + i * 15}h20`), '#8a4a5c', 4.4); });
  b += slab(rect(127, 152, 68, 68), -4, -5, '#fff0c0', 'url(#cr)') + face(rect(139, 186, 44, 22), '#5a2430') + inkline('M139 208V186H183', SOOT, 2.4) + inkline('M160 152V126M146 122l14 8l14 -8', '#d8c8d8', 8, 'stroke-linecap="round" stroke-linejoin="round"');
  return b + [142, 180].map((x) => `<circle cx="${x}" cy="164" r="10" fill="${SOOT}"/><circle cx="${x}" cy="164" r="7.500" fill="#fff4c8"/>`).join('');
}

/* The ignition console wears one lamp for each thing it is waiting on, so the bay itself says what is still to do. */
const READY = [['tanks', 'droplet'], ['release', 'ring'], ['crawler', 'fan'], ['doors', 'lift']];
function launchBody(st) {
  const all = st.live, done = st.solved, hot = all && !done;
  let b = `<defs>${GARNET}${glow('gl', '#4aff9a', 0.85)}${glow('gh', '#ff5a34', 0.9)}${fade('hd', [0, '#ff9a7a'], [0.5, '#e0483c'], [1, '#7a1c34'])}</defs><ellipse cx="120" cy="170" rx="70" ry="5" fill="${SOOT}" opacity=".6"/>` + PLINTH(96, 106, 48, 56) + slab(rect(70, 160, 100, 11), 2, -3, FLARE, '#6a3452') + slab([[24, 18], [216, 18], [234, 110], [6, 110]], 3, -6, FLARE, 'url(#st)') + face([[14, 96], [226, 96], [229, 110], [11, 110]], SOOT, 'opacity=".35"');
  READY.forEach(([id, glyph], i) => {
    const x = 36 + i * 32, on = done || (st.open && st.open[id]);
    b += (on ? `<circle cx="${x}" cy="44" r="24" fill="url(#gl)"/>` : '') + `<circle cx="${x}" cy="44" r="12" fill="${SOOT}"/><circle cx="${x}" cy="44" r="9" fill="${on ? GO : '#5a3446'}"/>` + (on ? `<circle cx="${x - 3}" cy="41" r="3" fill="#fff"/>` : '') + GL(glyph, x - 11, 64, 22, on ? '#d8ffe8' : '#3a1c34');
  });
  b += face(rect(170, 28, 28, 64), SOOT) + slab(rect(177, 34, 14, 54), -2, 0, '#fff', '#b8a8c0') + (hot ? `<ellipse cx="184" cy="28" rx="56" ry="38" fill="url(#gh)"/>` : '') + slab(rect(152, 14, 64, 28), 0, -5, hot || done ? '#ffd0b8' : '#c98a88', hot || done ? 'url(#hd)' : '#7a3a4a');
  return b;
}

const POS4 = {
  doors:     { x: 77.25, y: 43.6, w: 8.75,  h: 13.3 },
  pod:       { x: 39.6,  y: 51.6, w: 22,    h: 39.1 },
  fueltable: { x: 3.9,   y: 47.8, w: 9.4,   h: 16.7 },
  tanks:     { x: 14.1,  y: 46.7, w: 11.9,  h: 16.7 },
  orbit:     { x: 75.4,  y: 20,   w: 14.4,  h: 20 },
  baychrono: { x: 91.1,  y: 24.7, w: 6,     h: 10.7 },
  release:   { x: 70.6,  y: 72.2, w: 15,    h: 25 },
  launch:    { x: 14.4,  y: 77.2, w: 15,    h: 19.1 },
  crawler:   { x: 87.8,  y: 60.4, w: 11.4,  h: 20.8 },
};

const ROOM4 = {
  id:'podbay', name:'Room 4 — The Escape Pod Bay', floor:'#1a0d24', scene:'podbay',
  stageFx:'drift',
  relays:[{el:'rl-podbay',mode:'pulse',period:2.2}],
  wrongVfx:'shake',
  intro:"One pod left. The crew never reached it. You will.",
  objective:"Fuel her, free her, seal her, and open the doors — the beacon window won't wait. <b>Neither will the thing in the vents.</b>",
  entryBeat:"The pod bay's dust is untouched except for one path — a wide, smooth track circling the pod itself. Around and around. Years of it. Something has been guarding your way out, or coveting it.",
  entrySound:'scrape',
  completeText:"Clamps clear, tanks green, her own air in her lines, the bay doors standing open on the dark. The burn is done the moment somebody says go.",
  chain:`The pod is held by four clamps, each tagged with when it lets go, one to six: above, right, below, above, left, below, thrown on the lever as ${RELEASE.split('').join(', ')} → the fuelling table has a row for every kind of pod, told apart by its engines; the pod in the ring has ${POD_ENGINES}, and that row reads ${TABLE_COLUMNS.map((c, i) => c + ' ' + FUEL[POD_ENGINES][i]).join(', ')} — but the tanks stand ${TANK_ORDER.join(', ')}, so they are filled to ${TANK_SET.join(', ')} → she is still on the ship's air, and the valve is up a duct only the crawler fits: whoever drives it sees the walls, whoever has the tracker sees where everything is, and the square knocker calls away the thing lying across the way in (going a junction at a time: ${DUCT_WAY[0]}, knock, ${DUCT_WAY[1]}, then straight on) → on the orbital screen the station moves one mark an hour and is ${HOURS_OUT} marks short of where the pod's path crosses its ring; the bay clock reads ${NOW.h}:${NOW.m}, so the bay doors are set for ${LAUNCH_AT} → with the doors open, the burn card says where on the gauge to let go of the ignition handle: ${BURN}.`,
  objects:[
    { id:'pod', icon:'🛸', name:'The Last Pod', pos:POS4.pod, watches:['release','tanks'],
      desc:"Tail toward you, nose toward the doors. Four clamps hold her in the launch ring, and each has a tag riveted to it.",
      figure:ART.svg(600, 600, podBody()),
      sprite:st=>ART.sprite(POS4.pod, 600, 600, podBody({ free: st.open.release, fed: st.open.tanks })) },
    { id:'release', icon:'🕹️', name:'Clamp Release', pos:POS4.release, ringAt:[50,39],
      desc:"One lever that throws four ways, and six lamps over it waiting to be lit.",
      sprite:st=>ART.sprite(POS4.release, 240, 226, releaseBody(st.solved)),
      puzzle:{ type:'dirpad', made:'plum', opens:'clamps', from:['pod'], slots:RELEASE.length, answer:RELEASE, labels:false,
        miss:"A clamp bites down harder instead of letting go. Not that order.",
        hints:[
          "A lever that throws four ways, and six places to fill. The pod is held by four clamps: one above her, one below, one on each side.",
          "Every clamp has a tag with one or two numbers stamped on it. One to six is the order they let go in — throw the lever toward each clamp in turn.",
          `Up, right, down, up, left, down: ${RELEASE.split('').join(', ')}.`
        ],
        solvedText:"Six lamps, six heavy clunks around the ring, and the pod settles a hand's width onto the rails. Nothing is holding her now but her own weight." } },
    { id:'fueltable', icon:'📋', name:'Fuelling Table', pos:POS4.fueltable,
      desc:"Bolted up by the tanks: how full each of the three lines is to be run, for each of the three kinds of pod this bay was built to launch.",
      figure:ART.svg(fuelArt.w, fuelArt.h, fuelArt.body),
      sprite:ART.sprite(POS4.fueltable, fuelArt.w, fuelArt.h, fuelArt.body, { rot: -2 }) },
    { id:'tanks', icon:'⛽', name:'Fuel Panel', pos:POS4.tanks,
      desc:"Three tanks under three coloured caps, all of them dry. Each fills in five steps.",
      sprite:st=>ART.sprite(POS4.tanks, 190, 150, tanksBody(st.solved)),
      puzzle:{ type:'levels', made:'plum', opens:'flow', feel:'pour', from:['pod','fueltable'], cols:TANK_ORDER.map(c=>({ mark:{ color:c } })), max:5, skin:'tanks', answer:TANK_SET, tryLabel:'Open the feed',
        miss:"The feed opens, the pod's own gauges disagree, and the feed shuts itself again.",
        hints:[
          "Three tanks to fill, and a table beside them that says how full — for three different kinds of pod.",
          "The rows of the table are told apart by the engines drawn on each: two, three, or four. Count the engines on the pod in the ring — and go by the colour of each cap, because the table is not ruled in the order the tanks stand in.",
          `She has three engines. ${TANK_ORDER.map((c, i) => (i ? c : c[0].toUpperCase() + c.slice(1)) + ' ' + TANK_SET[i]).join(', ')}.`
        ],
        solvedText:"Three lines knock and run. The pod's skin ticks as the cold goes into her, and three lamps on her tail come up green." } },
    { id:'crawler', icon:'🔦', name:'Duct Crawler', pos:POS4.crawler, ringAt:[66,74],
      desc:"The pod is still on the ship's air, and the valve is up a duct no person would fit. A crawler will. According to the motion tracker, so will something else.",
      sprite:st=>ART.sprite(POS4.crawler, 240, 246, crawlerBody(st)),
      puzzle:{ type:'pair', opens:'valve', ends:[{ id:'duct-crawler', label:'Crawler' }, { id:'duct-tracker', label:'Tracker' }],
        ducts:DUCTS, mouth:36, valve:0, lair:3, knockers:KNOCKERS,
        gm:`from the mouth of the duct, a junction at a time: ${DUCT_WAY[0]}; set off the square knocker; ${DUCT_WAY[1]}, then straight on to the wheel`,
        hints:[
          "The crawler has a lamp and sees the walls around it. The tracker sees the crawler, the wheel you are after and everything that moves, and no walls at all. Neither of you can do this without talking.",
          "It only moves when the crawler does. Come too near and it comes for you; knock, and it goes to see what knocked. So stop well short, call it somewhere that is not on your way, and go past. Watch which ducts it uses.",
          `One junction at a time from the mouth: ${DUCT_WAY[0]}, and stop. Set off the square knocker. Then ${DUCT_WAY[1]}, and straight on to the wheel.`
        ],
        solvedText:"The claw closes on the wheel and leans. Behind the pod a line thumps and goes slack: she is breathing her own air now. On the tracker, the other blip has come up beside the crawler, and stopped.",
        solveBeat:"The crawler's cable goes tight, and slack, and tight again. Nobody is at the reel.",
        beatSound:'links' } },
    { id:'orbit', icon:'🪐', name:'Orbital Screen', pos:POS4.orbit,
      desc:"The planet you never reached, and what is still circling it. One thing on the ring is moving. The pod can only fly the one line.",
      figure:ART.svg(orbitArt.w, orbitArt.h, orbitArt.body),
      sprite:ART.sprite(POS4.orbit, 230, 180, orbitBody()) },
    { id:'baychrono', icon:'🕰️', name:'Bay Clock', pos:POS4.baychrono,
      desc:"Still running. The bridge told it the time, and it has believed the bridge ever since.",
      figure:ART.svg(chronoArt.w, chronoArt.h, chronoArt.body),
      sprite:ART.sprite(POS4.baychrono, chronoArt.w, chronoArt.h, chronoArt.body) },
    { id:'doors', icon:'🚪', name:'Door Timer', pos:POS4.doors, behind:true,
      desc:"The bay doors open on a clock, once, at whatever time it is given, and stay open for as long as it takes one pod to leave.",
      sprite:st=>ART.sprite(POS4.doors, 140, 120, doorsBody(st)) + (st.solved && !st.alone ? DOORS_OPEN : ''),
      puzzle:{ type:'clock', made:'plum', opens:'grind', from:['orbit','baychrono'], start:{h:12,m:0}, answer:LAUNCH_AT, tryLabel:'Set the doors',
        miss:"The timer takes it. The doors open on empty sky, wait, and close again. Nothing was there to meet you.",
        hints:[
          "The bay doors are on a timer, and the timer is a clock. There is another clock in this bay, and a screen with something on its way round a planet.",
          "On the screen the station moves one mark every hour, the way the arrow points. Count the marks from where it is to where the pod's line crosses the ring, and add that to what the bay clock says now.",
          `Five marks is five hours, and the bay clock reads ${NOW.h}:${NOW.m}. Set the doors for ${LAUNCH_AT}.`
        ],
        solvedText:"The timer runs out its hours in a breath. The bay doors grind apart on forty years of ice, and there is nothing in front of the pod now but stars — and a card in the timer's tray.",
        solveBeat:"Something lands on the deck behind you, heavily, and does not come closer. It is deciding.",
        beatSound:'landing',
        inside:{ name:'The burn card', figure:burnFig } } },
    { id:'launch', icon:'🔥', name:'Ignition', pos:POS4.launch, needs:READY.map(r=>r[0]), ringAt:[76,22],
      desc:"One handle. Pull it and hold and the burn builds; let go and she goes with whatever she has. There is no second pull.",
      deadDesc:"The ignition handle, locked out, under four lamps. It will not move until she is fuelled, unclamped, off the ship's air, and has open doors in front of her.",
      deadFigure:st=>ART.svg(240, 176, launchBody(st)),
      sprite:st=>ART.sprite(POS4.launch, 240, 176, launchBody(st)),
      puzzle:{ type:'hold', made:'plum', opens:'core', from:['doors'], max:10, target:BURN, tol:BURN_TOL, rise:2, tryLabel:'Hold the burn',
        short:"Not enough burn to clear the bay. She settles back onto the rails.", over:"Too much. The pod's own safeties cut the burn before she tears herself off the rails.",
        hints:[
          "One handle: hold it and the gauge climbs, let go and that is your burn. The card that came out of the door timer says where to let go.",
          "The green band on the burn card sits a little past the 6. Hold until the gauge is inside it — not short of it, and not through it.",
          `Hold until the gauge reads ${BURN}, and let go.`
        ],
        solvedText:"" } },
  ]
};

const ROOMS = [ROOM1, ROOM2, ROOM3, ROOM4];

registerScenario({
  id:'prospero', locks:{ made:'violet' }, classic:true,
  titleFx:'stars', titleLightning:false,
  story:[
    "The cryo pod spits you out forty years late. The <em>Prospero</em> should be in orbit around a bright new colony; instead she hangs dead in nowhere, holding station against a beacon that stopped broadcasting decades ago.",
    "The crew is gone. Not dead — gone. Their pods are empty, their tools are missing, and every vent cover on the lower decks has been removed. From the inside.",
    "One escape pod remains, aft, past the decks the crew welded shut. Wake the ship, learn what it's been listening to, and get off the Prospero. And when the vents knock — do not knock back."
  ],
  begin:'Wake up', finalButton:'Launch the pod',
  ratings:['Flight Commander','Able Astronaut','Deck Tech','Barely Made Orbit','Rescued From the Dark'],
  shareTitle:'escaped the Prospero',
  victoryTitle:'The pod is away',
  victoryProse:`You hold the burn to the mark and let go. The pod rips free of the cradle, through the bay doors, out into clean starlight.<br><br>
    In the last camera frame of the Prospero, the bay you launched from stands open to space — and in its mouth, silhouetted against the working lights, something long and patient watches you go. It does not reach after you. It has the ship. It has time.<br><br>
    The beacon's star swells ahead. You don't look at the aft camera again.`,
  gameOverProse:`The reactor's hum stutters and dies somewhere far below. The emergency lights drop to red.<br><br>In the new silence, the vents begin — unhurried, deliberate — to open.`,
  flare:{x:810,y:700,hue:[120,190,255]},
  /* A steel hall full of glass; a bridge; wet growth on every wall; a hangar. */
  acoustics:[
    {size:2, tone:5200, pre:.012, wet:.26},
    {size:1, tone:3800, pre:.008, wet:.18},
    {size:.7, tone:1900, pre:.01, wet:.14},
    {size:2.9, tone:3400, pre:.03, wet:.3}
  ],
  ambience:[
    {hum:.045, drone:.03, wind:.08},        // on a ship the wind is the air plant
    {hum:.035, drone:.04, wind:.065},
    {hum:.028, drone:.045, rustle:.05, wind:.045},
    {hum:.045, drone:.055, wind:.09}
  ],
  fx:['mist','ash','spores','ash'],
  // s: the sound, w: how likely, at: where it stands (-1 left, 1 right), far: how far off, v: what the screen does with it
  // the light in each room that somebody is seen by: what kind (LIGHTS), its colour, and what is heard with it
  strikes:[{k:'power',c:[150,170,200],s:'arc'},{k:'power',c:[150,160,206],s:'arc'},{k:'power',c:[170,150,190],s:'arc'},{k:'power',c:[190,110,100],s:'arc'}],
  events:[
    [{s:'hiss',w:2,far:.35},{s:'gurgle',w:2,at:-.6,far:.35},{s:'icecrack',w:2,far:.25},{s:'clank',w:1,far:.6},{s:'servo',w:1,far:.45},{s:'hullgroan',w:1,far:.5,v:'dim'}],
    [{s:'ping',w:2,far:.3},{s:'crackle',w:2,at:-.5,far:.25,v:'sparks',on:[392,30]},{s:'relay',w:2,far:.25},{s:'whistler',w:2,at:0,far:.3},{s:'servo',w:1,at:-.6,far:.4},{s:'hullgroan',w:1,far:.6}],
    [{s:'drip',w:3,far:.25},{s:'gurgle',w:2,far:.3},{s:'leaves',w:2,far:.25},{s:'hiss',w:2,far:.4},{s:'buzz',w:1,at:0,far:.35,v:'dim'},{s:'servo',w:1,far:.5}],
    [{s:'clank',w:2,far:.45},{s:'hiss',w:2,far:.35},{s:'hullgroan',w:2,far:.5},{s:'chain',w:1,at:.6,far:.4},{s:'servo',w:1,far:.45},{s:'relay',w:1,at:.8,far:.3}]
  ],
  // shown free of charge when a team has gone quiet for a while
  nudges:[
    "A pod light cycles. In its glow, {it} looks like it is still waiting on you.",
    "The console chirps once, unprompted. {it} has more to say.",
    "Somewhere a pump kicks in. The sound draws your attention to {it}.",
    "Bay pressure ticks down a notch. {it} is the thing you have not finished."
  ],
  // Three times a game something happens TO the team rather than around
  // them: somebody is seen who is not there in the next flash, a clue they
  // had already settled turns up disturbed, and the lights fail.
  intrusions:{
    squeeze:'The lights die one bank at a time, all the way down the corridor. When they come back, the far end stays dark.',
    arrival:'There was something up on the gallery, with its hands over the rail. When the lights come back there is only the rail.',
    midroom:'A panel you have already cracked flickers and resets itself. Nobody is standing near it.'
  },
  finale:'launch',          // what it sounds like to get away
  wrongBeats:WRONG_BEATS, wrongSounds:WRONG_SOUNDS,
  scenes:SCENES, rooms:ROOMS,
  kit:{ BAY, podParts, blank, claws, limb, hazard, surround, stationIcon, HULL }        // what its ending is drawn with, too
});
})();
