/* ============================================================
   SCENARIO: CASTLE VORSTAG (Frankenstein's castle)
   Your carriage broke down. The castle took you in.
   The slab in the laboratory is empty. Charge the tower,
   raise the portcullis, and go — it knows the halls better.

   Built on the reset grammar (see PUZZLES.md): locks that look like locks,
   and whatever opens them somewhere else in the room. Each object carries
   its own art into the room as `sprite`; the backdrops below are only the
   place.
   ============================================================ */
(function(){
const SCENES={};
const { n1, some, seeded, rect, line, face, side, slab, fade, across, glow, surge, lit, dusk, dots, inkline, planks, bricks, plates, ridge, bend, crowns, stars, boards } = ART.paint;
const DARK = '#0a0a16', AMBER = '#ffc66e', ROCK = { lit: '#b8a8ec', top: '#6a5aa2', mid: '#43386f', low: '#1a1430', seam: '#17112a' }, OAK = { lit: '#e0a878', top: '#935a3e', mid: '#5f3629', low: '#2c1620', seam: '#1f0f16' };
/** What the Baron made, from behind or in the dark: broad, stooped, one arm longer than the other. Feet at (x, y), h high. */
const host = (x, y, h, fill = DARK) => `<g transform="translate(${x} ${y}) scale(${Math.round(h / 2.5) / 100})" fill="${fill}"><path d="M-34 -84L-40 -8L-62 0L-60 8H-18L-14 -70ZM12 -78L22 -20L14 0L16 8H58L56 0L44 -6L40 -84Z"/><path d="M-62 -182Q-46 -210 -4 -208Q40 -208 62 -184Q70 -150 56 -112L66 -44L56 -52L50 -38L38 -50L26 -36L12 -50L-2 -38L-16 -50L-30 -36L-40 -48L-56 -40L-54 -118Q-70 -152 -62 -182Z"/><path d="M-20 -200Q-26 -240 -6 -248Q16 -252 25 -236Q32 -214 22 -196Q4 -186 -20 -200Z"/><path d="M52 -184Q76 -160 74 -120Q74 -92 82 -62Q90 -40 78 -34Q64 -34 60 -58Q52 -96 52 -124Q46 -150 40 -168Z"/><path d="M-50 -184Q-80 -158 -80 -112Q-82 -76 -92 -30Q-98 0 -84 4Q-70 2 -66 -26Q-56 -84 -52 -124Q-46 -150 -40 -168Z"/></g>`;

/* ---------- Room 1: The Gatehouse Court ---------- */
SCENES.gatehouse = () => {
  const r = seeded(31);
  let b = `<defs>${fade('g-sky', [0, '#0a0b22'], [0.3, '#1b1948'], [0.62, '#4a3270'], [1, '#93507a'])}${fade('g-w', [0, '#6d5da6'], [0.28, '#4d4082'], [1, '#231a42'])}${across('g-t', [0, '#3a2f66'], [1, '#6757a0'])}${fade('g-ts', [0, '#0a0a16', 0], [1, '#0a0a16', 0.6])}${fade('g-k', [0, '#4a3d7c'], [1, '#2b2350'])}${fade('g-f', [0, '#4a3c74'], [0.3, '#2c2249'], [0.8, '#120f22'], [1, DARK])}${fade('g-r', [0, '#241f52'], [0.6, '#7a4676'], [1, '#c4766e'])}`
    + `${glow('g-m', '#f3e6c0', 0.6)}${glow('g-l', '#ff9f4a', 0.62)}${glow('g-a', AMBER, 0.7)}<clipPath id="g-gate"><path d="M1408 662V506Q1408 446 1485 446T1562 506V662Z"/></clipPath></defs>`;
  b += `<path d="M0 0H1600V420H0Z" fill="url(#g-sky)"/>${stars(60, 0, 0, 1600, 220, 4)}<circle cx="722" cy="216" r="420" fill="url(#g-m)" opacity=".75"/><circle cx="722" cy="216" r="172" fill="#f8eecb"/><circle cx="664" cy="150" r="30" fill="#e8dab0"/><circle cx="792" cy="222" r="42" fill="#e8dab0"/><circle cx="748" cy="108" r="14" fill="#e8dab0"/><circle cx="640" cy="248" r="18" fill="#e8dab0"/>`;
  // weather coming over
  const bank = (p, s, c, e, seed) => { const y = p[0][1]; return crowns(p, s, c, seed, y + 8) + inkline(`M${p[0][0]} ${y + 6}H${p[p.length - 1][0]}`, e, 5, 'stroke-linecap="round"'); };
  b += bank([[380, 118], [450, 92], [540, 74], [620, 92], [700, 118]], 26, '#3a2f66', '#6a4a86', 3) + bank([[800, 74], [880, 44], [990, 26], [1090, 48], [1180, 74]], 28, '#2c2558', '#54407c', 7) + bank([[-40, 84], [60, 46], [180, 30], [300, 52], [390, 84]], 30, '#211c4a', '#463870', 12) + bank([[1280, 104], [1380, 66], [1500, 48], [1640, 104]], 30, '#2c2558', '#5c4486', 5);
  // the keep, and the one window with a light in it
  const teeth = (x, y, n, w, gap, h, dx, f) => some(n, (i) => slab(rect(x + i * (w + gap), y - h, w, h), dx, -5, ROCK.lit, f));
  b += side(rect(1104, 92, 142, 260), -12, 0, ROCK.lit) + face(rect(1104, 92, 142, 260), 'url(#g-k)') + bricks(1104, 92, 142, 260, { row: 18, len: 36, seam: ROCK.seam, seed: 3, pale: ROCK.lit, odd: 0.09, pa: 0.16 }) + slab(rect(1094, 84, 162, 12), -10, -4, ROCK.lit, '#5a4b92') + teeth(1094, 84, 5, 22, 13, 24, -5, '#4f4286');
  b += side([[1286, 352], [1286, 132], [1352, 132], [1352, 352]], -8, 0, '#8f80c4') + face(rect(1286, 132, 66, 220), '#2f2658') + bricks(1286, 132, 66, 220, { row: 16, len: 30, seam: ROCK.seam, seed: 8 }) + face([[1274, 134], [1319, 34], [1364, 134]], '#241c46') + side([[1274, 134], [1319, 34], [1322, 134]], -5, 0, '#8f80c4') + face([[1274, 134], [1319, 34], [1326, 134]], '#4a3a78') + inkline('M1319 34V8M1319 14l20 6l-20 7', '#8f80c4', 3);
  b += face([[1380, 352], [1380, 236], [1450, 172], [1620, 172], [1620, 352]], '#2b2350') + face([[1380, 236], [1450, 172], [1620, 172], [1620, 236]], '#3f346a') + inkline('M1378 238L1450 172H1620', '#8f80c4', 4) + some(4, (i) => `<path d="M${1416 + i * 52} 318V284q9 -16 18 0V318Z" fill="${i === 1 ? '#ffc66e' : '#14102a'}"/>`);
  b += `${lit('g-a', 1175, 190, 120)}<path d="M1154 232V176Q1154 146 1175 134Q1196 146 1196 176V232Z" fill="#241a3e"/><path d="M1160 226V178Q1160 154 1175 144Q1190 154 1190 178V226Z" fill="#ffd98f"/><g class="lurk" data-at="0">${host(1176, 228, 66, '#3a1c34')}</g><path d="M1175 144V226M1160 186H1190" stroke="#4a2c3c" stroke-width="3.4"/>${slab(rect(1148, 230, 54, 7), 0, -3, ROCK.lit, '#4a3d7c')}`;
  // the curtain wall, and the walk along the top of it
  b += teeth(1066, 318, 9, 38, 22, 40, -5, '#5a4b92') + `<g class="lurk" data-at="1">${host(1370, 326, 128, '#120d26')}</g>` + face(rect(330, 336, 1280, 328), 'url(#g-w)') + bricks(330, 336, 1280, 328, { row: 32.8, len: 76, seam: ROCK.seam, sw: 2.6, seed: 11, pale: ROCK.lit, odd: 0.08, pa: 0.15, a: 0.55 });
  b += slab(rect(330, 318, 1280, 18), 0, -7, '#c9baf6', '#5f5098') + some(26, (i) => face([[356 + i * 48, 336], [376 + i * 48, 336], [374 + i * 48, 352], [366 + i * 48, 358], [358 + i * 48, 352]], '#3c3168')) + `<path d="M330 336H1610V348H330Z" fill="#0f0b1f" opacity=".32"/>`;
  b += side([[1026, 336], [1070, 336], [1078, 664], [1018, 664]], -6, 0, ROCK.lit) + face([[1026, 336], [1070, 336], [1078, 664], [1018, 664]], '#46397a') + inkline('M1024 404H1072M1022 472H1074M1021 540H1075M1019 608H1077M1048 336V404M1046 472V540M1048 608V664', ROCK.seam, 2.4, 'opacity=".6"') + side([[1326, 336], [1366, 336], [1374, 664], [1318, 664]], -6, 0, ROCK.lit) + face([[1326, 336], [1366, 336], [1374, 664], [1318, 664]], '#3d3268') + inkline('M1324 404H1368M1322 472H1370M1321 540H1371M1319 608H1373', ROCK.seam, 2.4, 'opacity=".6"');
  // the way out: the road, and what came down across it
  b += face([[1386, 664], [1386, 500], [1394, 460], [1416, 432], [1450, 416], [1485, 411], [1520, 416], [1554, 432], [1576, 460], [1584, 500], [1584, 664]], '#7a6ab4') + inkline('M1386 560H1408M1386 610H1408M1562 560H1584M1562 610H1584M1388 500H1408M1562 500H1582M1400 452L1420 472M1440 420L1452 446M1485 411V446M1530 420L1518 446M1570 452L1550 472', ROCK.seam, 3);
  b += `<g clip-path="url(#g-gate)"><path d="M1400 440H1570V664H1400Z" fill="url(#g-r)"/>${ridge(1396, 1580, 600, 60, 50, '#4a3270', 6, 664)}${crowns([[1390, 600], [1430, 584], [1470, 618]], 12, '#1d1640', 4, 664)}${crowns([[1506, 622], [1540, 590], [1580, 596]], 12, '#1d1640', 8, 664)}<path d="M1470 664Q1462 636 1484 622T1490 606L1500 606Q1512 624 1500 636T1530 664Z" fill="#c9a6b4"/><g class="lurk" data-at="2">${host(1486, 668, 176, '#0e0a1e')}</g></g>`;
  b += inkline(some(6, (i) => `M${1420 + i * 26} 440V668`), '#0c0916', 9) + inkline(some(6, (i) => `M${1417 + i * 26} 452V664`), '#9a8bd0', 1.8) + inkline('M1408 500H1562M1408 546H1562M1408 592H1562M1408 638H1562', '#0c0916', 7) + inkline('M1408 497H1562M1408 543H1562M1408 589H1562M1408 635H1562', '#9a8bd0', 1.6);
  // the court
  b += `<path d="M0 660H1600V900H0Z" fill="url(#g-f)"/>${boards(660, 900, { n: 15, seam: '#120d24', sw: 3, joints: 46, seed: 9, nail: 0, a: 0.7 })}<path d="M0 661H1600" stroke="#0f0b1f" stroke-width="6" opacity=".7"/>`;
  b += [[900, 792, 122, 15], [300, 836, 92, 11], [1180, 718, 74, 8], [560, 752, 60, 7]].map(([x, y, w, h]) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#17133a"/><path d="M${x - w} ${y}A${w} ${h} 0 0 0 ${x + w} ${y}" fill="none" stroke="#8f80c4" stroke-width="2.4"/><path d="M${n1(x - w * 0.5)} ${n1(y - h * 0.2)}h${n1(w * 0.5)}M${n1(x - w * 0.2)} ${n1(y + h * 0.3)}h${n1(w * 0.6)}" stroke="#f3e6c0" stroke-width="2.6" stroke-linecap="round" opacity=".8"/>`).join('');
  // the gatehouse, on this side of the moon
  b += side(rect(-10, 142, 356, 528), 14, 0, '#c9baf6') + face(rect(-10, 142, 356, 528), 'url(#g-t)') + bricks(-10, 142, 356, 528, { row: 35, len: 82, seam: ROCK.seam, sw: 2.8, seed: 21, pale: ROCK.lit, odd: 0.09, pa: 0.14, a: 0.55 }) + `<path d="M-10 142H346V670H-10Z" fill="url(#g-ts)"/>` + slab(rect(-10, 128, 368, 18), 10, -7, '#d8ccfa', '#6757a0') + some(5, (i) => slab(rect(-6 + i * 74, 84, 46, 44), 8, -6, '#d8ccfa', '#5a4b92')) + `<path d="M176 262V196M176 214h0" stroke="#0f0b1f" stroke-width="11"/><path d="M160 222H192" stroke="#0f0b1f" stroke-width="9"/>`;
  // two torches, and what they reach
  b += [[384, 452], [1300, 470]].map(([x, y]) => `${lit('g-l', x, y - 14, 170)}${slab([[x - 13, y - 10], [x + 13, y - 10], [x + 7, y + 14], [x - 7, y + 14]], -2, -3, '#ffd9a0', '#3a2430')}${inkline(`M${x} ${y + 12}V${y + 44}M${x - 12} ${y + 36}H${x + 12}`, '#120d1e', 6)}`).join('') + `<ellipse cx="450" cy="690" rx="230" ry="42" fill="url(#g-l)" opacity=".7"/><ellipse cx="1250" cy="684" rx="230" ry="38" fill="url(#g-l)" opacity=".7"/>`;
  // a step up to the keep, and a bench by the gate
  b += slab(rect(1082, 660, 196, 14), 0, -5, '#ffcf98', '#4a3d7c') + slab(rect(1066, 674, 228, 16), 0, -4, '#d9a48c', '#3a2f66');
  b += `<ellipse cx="470" cy="728" rx="110" ry="9" fill="#0c0818" opacity=".6"/>` + slab(rect(396, 684, 20, 42), -4, 0, '#d9a48c', '#2f2658') + slab(rect(522, 684, 20, 42), -4, 0, '#d9a48c', '#2f2658') + slab(rect(380, 668, 178, 17), -4, -7, '#ffcf98', '#4a3d7c');
  // ivy up the keep wall
  b += inkline('M990 664Q980 590 994 520T974 400Q966 370 980 342', '#120d1e', 5) + some(26, (i) => { const t = i / 26, y = 654 - t * 310, x = 986 + Math.sin(t * 9) * 12 + (i % 2 ? 12 : -12); return `<path d="M${n1(x)} ${n1(y)}q-11 -9 -3 -17q11 0 12 9q-1 8 -9 8z" fill="${i % 3 ? '#1c2f3a' : '#3f6a62'}"/>`; });
  // the carriage that brought you
  const wheel = (x, y, s, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><circle r="46" fill="none" stroke="#120d1e" stroke-width="11"/><path d="${some(4, (i) => { const a = i * 45 * Math.PI / 180; return `M${n1(Math.cos(a) * 44)} ${n1(Math.sin(a) * 44)}L${n1(-Math.cos(a) * 44)} ${n1(-Math.sin(a) * 44)}`; })}" stroke="#120d1e" stroke-width="5"/><path d="M-36 -34A50 50 0 0 1 20 -46" fill="none" stroke="#c9a0a8" stroke-width="3"/><circle r="9" fill="#120d1e"/></g>`;
  b += `<ellipse cx="1452" cy="846" rx="170" ry="16" fill="#07050f" opacity=".7"/>` + wheel(1560, 796, 0.86) + side([[1356, 742], [1384, 716], [1552, 700], [1584, 728], [1566, 808], [1520, 836], [1398, 844], [1362, 800]], -4, -5, '#d9a48c') + face([[1356, 742], [1384, 716], [1552, 700], [1584, 728], [1566, 808], [1520, 836], [1398, 844], [1362, 800]], '#2c1c38') + face([[1430, 734], [1500, 728], [1504, 780], [1432, 786]], '#0c0818') + inkline('M1430 734L1500 728L1504 780L1432 786Z', '#8a5a5c', 4) + inkline('M1416 716L1422 842M1514 706L1520 834', '#120d1e', 3) + wheel(1400, 836, 1, 12) + `<g transform="translate(1290 862) scale(1 .26)">${wheel(0, 0, 0.86, 30)}</g>` + inkline('M1362 772L1296 742', '#120d1e', 8) + inkline('M1362 769L1298 740', '#c9a0a8', 2) + `<path d="M1376 736h12v18h-12z" fill="#0c0818" stroke="#8a5a5c" stroke-width="2.6"/>`;
  const twig = (d, w) => inkline(d, '#07060f', w, 'stroke-linecap="round" stroke-linejoin="round"');
  const front = twig('M1610 40Q1540 60 1500 30M1560 50Q1530 96 1476 104M1520 66Q1500 100 1512 134', 9) + twig('M1500 30Q1470 18 1440 30M1476 104Q1448 104 1430 122M1512 134Q1510 156 1494 170M1490 36Q1474 56 1452 60M1500 100Q1486 124 1466 134', 4.4) + `<path d="M0 900V844L36 828L84 838L120 868L176 862L230 900Z" fill="${DARK}"/><path d="M1600 900V866L1540 858L1490 880L1440 900Z" fill="${DARK}"/>` + inkline('M36 828L84 838L120 868L176 862', '#5a4b92', 2.4);
  const rain = some(16, (i) => `<path class="rainrun" d="M${(i * 197 + 40) % 1600} ${-20 + (i * 71) % 260}l-10 48" stroke="#c9d2ff" stroke-width="1.8" opacity=".5" style="animation-delay:${n1(-i * 0.31)}s;animation-duration:${n1(1.1 + (i % 5) * 0.17)}s"/>`);
  const flame = (x, y, d) => `<circle class="flick" cx="${x}" cy="${y - 16}" r="104" fill="url(#g-fl)" style="animation-delay:${d}s"/><path class="flame" style="animation-delay:${d}s" d="M${x} ${y}q-19 -6 -14 -28q4 -13 13 -29q0 15 9 22q11 12 7 23q-3 10 -15 12z" fill="#ff9a48"/><path class="flame" style="animation-delay:${d - 0.2}s" d="M${x} ${y - 1}q-10 -4 -7 -17q3 -7 7 -14q2 9 6 13q5 7 2 13q-2 5 -8 5z" fill="#ffe9b0"/>`;
  const air = `<defs>${glow('g-fl', '#ffb45e', 0.6)}</defs><circle id="rl-gatehouse" cx="1175" cy="188" r="96" fill="url(#g-fl)" opacity=".12"/>${surge('gatehouse', 1485, 560, 130, 130, '#b9a8ff')}<path class="flick" d="M1048 78L1024 124L1040 132L1008 180L1026 186L1002 224M1024 124L1002 142M1008 180L986 190" stroke="#e6e2ff" stroke-width="4" fill="none" stroke-linejoin="round" opacity=".85"/>${rain}`
    + `<g class="batfly"><path d="M0 0q8 -12 15 -3q7 -9 15 3q-9 -4 -15 4q-6 -8 -15 -4z" fill="#0c0a1e"/></g><g class="batfly b2"><path d="M0 70q6 -9 11 -2q5 -7 11 2q-7 -3 -11 3q-4 -6 -11 -3z" fill="#0c0a1e"/></g><g class="eyes"><path d="M1428 634h7M1444 634h7" stroke="${AMBER}" stroke-width="4" stroke-linecap="round"/></g>` + flame(384, 444, 0) + flame(1300, 462, -0.4);
  return { back: b, front, air };
};

/* ---------- Room 2: The Library ---------- */
SCENES.library = () => {
  const r = seeded(52), GILT = '#ffd98a', TONES = ['#a33d48', '#2f7480', '#c98a3a', '#5d4a96', '#3f7a5a', '#7a3a68', '#d9c39a'];
  let b = `<defs>${fade('l-w', [0, '#241433'], [0.45, '#4f2a48'], [1, '#331a33'])}${fade('l-f', [0, '#8a4f40'], [0.3, '#54303a'], [0.75, '#1f1222'], [1, DARK])}${across('l-s', [0, '#2a1626'], [1, '#6d3d33'])}${fade('l-b', [0, '#8d6f96'], [0.5, '#5f4870'], [1, '#3a2848'])}${across('l-br', [0, '#7a5a84'], [0.5, '#9a7a9c'], [1, '#5a4068'])}${fade('l-st', [0, '#0a1020'], [0.6, '#1d4a58'], [1, '#6fb8b0'])}`
    + `${glow('l-g', '#ff9a4a', 0.75)}${glow('l-c', '#ffc66e', 0.8)}${fade('l-rg', [0, '#a33d44'], [1, '#4a1c30'])}${fade('l-ch', [0, '#8a3446'], [0.5, '#5a2036'], [1, '#260e20'])}</defs>`;
  // the room behind: panelling, and a paper that was very expensive once
  b += face(rect(-10, 0, 1620, 644), 'url(#l-w)') + `<path d="${some(11, (i) => some(5, (j) => { const x = 600 + i * 92 + (j % 2) * 46, y = 236 + j * 44; return `M${x} ${y}q9 -12 0 -24q-9 12 0 24zM${x} ${y}q14 -2 18 -14q-14 0 -18 14zM${x} ${y}q-14 -2 -18 -14q14 0 18 14z`; }))}" fill="#7a4666" opacity=".5"/>`;
  b += face(rect(580, 452, 1040, 192), '#3b1f34') + slab(rect(580, 446, 1040, 11), 0, -4, '#d99a78', '#6d3d45') + some(7, (i) => { const x = 884 + i * 104; return x > 1200 && x < 1580 ? '' : `<path d="M${x} 474H${x + 84}V618H${x}Z" fill="#2f182b"/><path d="M${x} 618V474H${x + 84}" fill="none" stroke="#1f0f1e" stroke-width="3.4"/><path d="M${x} 618H${x + 84}V474" fill="none" stroke="#8a5058" stroke-width="2"/>`; }) + slab(rect(580, 626, 1040, 18), 0, -4, '#a8685a', '#331a2c');
  // the stair that is not supposed to be there, and the case of books that stands in front of it
  b += face(rect(384, 236, 190, 408), 'url(#l-st)') + some(6, (i) => face([[408 + i * 6, 642 - i * 24], [550 - i * 6, 642 - i * 24], [546 - i * 6, 630 - i * 24], [412 + i * 6, 630 - i * 24]], i % 2 ? '#2f6a72' : '#3d808a')) + face([[384, 236], [418, 262], [418, 644], [384, 644]], '#0f2630') + face([[574, 236], [540, 262], [540, 644], [574, 644]], '#16343f') + `<path d="M418 262H540V292H418Z" fill="#0a1020"/><g class="lurk" data-at="4">${host(482, 610, 262, '#07121c')}</g>`;
  const books = (x, y, w, h, seed, gap) => { const q = seeded(seed), by = TONES.map(() => ''); let lights = '', gold = '', at = x + 4; while (at < x + w - 12) { const bw = 9 + q() * 11, bh = h * (0.62 + q() * 0.32), k = Math.floor(q() * TONES.length); if (gap && at > gap[0] && at < gap[1]) { at = gap[1]; continue; } const e = Math.min(at + bw, x + w - 4); by[k] += `M${n1(at)} ${n1(y + h)}V${n1(y + h - bh)}H${n1(e - 1.6)}V${n1(y + h)}Z`; lights += `M${n1(e - 2.4)} ${n1(y + h - bh + 1)}V${n1(y + h)}`; if (q() > 0.45) gold += `M${n1(at + 1.5)} ${n1(y + h - bh * 0.78)}H${n1(e - 3)}M${n1(at + 1.5)} ${n1(y + h - bh * 0.2)}H${n1(e - 3)}`; at = e; } return by.map((d, i) => d && `<path d="${d}" fill="${TONES[i]}"/>`).join('') + inkline(lights, '#ffcf9a', 1.6, 'opacity=".55"') + inkline(gold, GILT, 1.8, 'opacity=".7"'); };
  const bay = (x, w, seed, gapRow = -1) => { let c = face(rect(x, 226, w, 418), '#1a0d1c'); for (let i = 0; i < 5; i++) { const y = 238 + i * 80; c += books(x + 8, y, w - 16, 68, seed * 9 + i, i === gapRow ? [x + w * 0.42, x + w * 0.62] : 0) + slab(rect(x + 6, y + 68, w - 12, 8), 0, -3, '#e0a070', '#5a3030'); } return c + `<path d="M${x + 8} 226H${x + w * 0.5}V644H${x + 8}Z" fill="#0d0714" opacity=".34"/>` + side(rect(x + w - 9, 222, 10, 422), 3, 0, '#ffc890') + face(rect(x + w - 9, 222, 10, 422), '#7a4538') + face(rect(x - 1, 222, 9, 422), '#3a1f28') + slab(rect(x - 6, 208, w + 12, 18), 3, -5, '#ffc890', '#6d3d33') + face(rect(x, 632, w, 12), '#4a2830'); };
  b += bay(-24, 204, 3, 2) + bay(180, 202, 5) + `<g id="art-case">${bay(382, 196, 8)}</g>`;
  // where a few books are missing, and it is only seen when it is dark
  b += `<g class="lurk" data-at="0" data-late="1"><path d="M70 398H102V466H70Z" fill="#07030c"/><ellipse cx="86" cy="436" rx="26" ry="22" fill="url(#l-c)" opacity=".7"/><g fill="#fff0b0"><path d="M71 433Q78 426 85 436Q77 441 71 433ZM101 433Q94 426 87 436Q95 441 101 433Z"/></g><path d="M78.500 429v9M93.500 429v9" stroke="#07030c" stroke-width="2.400"/></g>`;
  // a ladder on a rail
  b += inkline('M-10 236H380', '#1a0d1c', 6) + inkline('M-10 233H380', GILT, 2) + side([[222, 236], [232, 236], [214, 704], [202, 704]], 2.5, 0, '#ffc890') + face([[222, 236], [232, 236], [214, 704], [202, 704]], '#5a3030') + side([[282, 236], [292, 236], [282, 704], [270, 704]], 2.5, 0, '#ffc890') + face([[282, 236], [292, 236], [282, 704], [270, 704]], '#5a3030') + some(10, (i) => { const t = (i + 0.6) / 10.4, y = 236 + 468 * t; return slab([[232 - t * 18, y], [283 - t * 12, y], [283 - t * 12, y + 7], [232 - t * 18, y + 7]], 0, -2.5, '#ffc890', '#6d3d33'); });
  // the painted frieze has a cornice under it, and beams go off into the dark on either side
  b += slab(rect(-10, 194, 1620, 14), 0, -6, '#d99a78', '#4a2838') + some(3, (i) => slab(rect(-30 + i * 104, 0, 34, 188), 5, 0, '#6d3d45', '#241228')) + some(3, (i) => slab(rect(1356 + i * 104, 0, 34, 188), -5, 0, '#6d3d45', '#241228')) + face(rect(268, 6, 1064, 190), '#1f0f1e');
  // the hearth
  b += `<ellipse cx="740" cy="600" rx="560" ry="430" fill="url(#l-g)" opacity=".6"/>`;
  b += side([[628, 208], [852, 208], [868, 412], [612, 412]], 0, 0, '#000') + face([[628, 208], [852, 208], [868, 412], [612, 412]], 'url(#l-br)') + bricks(620, 208, 240, 204, { row: 25.5, len: 54, seam: '#3a2848', sw: 2.4, seed: 7, pale: '#ffd9c0', a: 0.45 }) + `<path d="M606 208H628L612 412H590ZM852 208H876L890 412H868Z" fill="#4f2a48"/>`;
  b += face(rect(606, 424, 268, 220), 'url(#l-b)') + inkline('M606 500H652M606 560H650M606 600H650M828 500H874M830 560H874M830 600H874M640 424V474M700 424V458M780 424V458M840 424V474', '#3a2848', 2.6, 'opacity=".7"') + `<path d="M644 644V516Q644 462 740 456Q836 462 836 516V644Z" fill="#ffb676"/><path d="M652 644V518Q652 470 740 464Q828 470 828 518V644Z" fill="#1c0a12"/>`;
  b += `<g opacity=".8">${bricks(664, 500, 152, 120, { row: 15, len: 30, seam: '#7a2c20', sw: 2, seed: 4, a: 0.7, odd: 0 })}</g><ellipse cx="740" cy="600" rx="96" ry="70" fill="url(#l-g)"/>` + inkline('M676 634L804 616M682 612L798 636', '#2a1016', 17, 'stroke-linecap="round"') + inkline('M680 628L800 611', '#ff9a4a', 3.4, 'stroke-linecap="round"') + `<path d="M668 642q36 -12 72 -7t72 5v6H668Z" fill="#ff7a3a"/>` + slab(rect(592, 410, 296, 14), 0, -5, '#ffcf98', '#6a4a72') + face([[606, 424], [642, 424], [628, 452], [606, 460]], '#6f5480') + face([[874, 424], [838, 424], [852, 452], [874, 460]], '#54406a') + slab(rect(586, 640, 308, 14), 0, -5, '#ffcf98', '#5a3f62');
  // the Baron, who does not take his eyes off you
  b += slab(rect(904, 228, 126, 166), 5, 7, '#6d4a20', '#d9a850') + face(rect(914, 238, 106, 146), '#8a5f2c') + face(rect(918, 242, 98, 138), '#1d1230') + `<clipPath id="l-pc">${face(rect(918, 242, 98, 138), '#000')}</clipPath><g clip-path="url(#l-pc)"><ellipse cx="967" cy="300" rx="70" ry="80" fill="#4a2f5a" opacity=".6"/><path d="M922 384Q922 346 950 338H984Q1012 346 1012 384Z" fill="#140c22"/><path d="M952 338L967 366L982 338Z" fill="#efe3d0"/><path d="M962 346L967 362L972 346Z" fill="#a33d48"/><path d="M948 290Q944 258 967 256Q990 258 986 290Q984 322 967 332Q950 322 948 290Z" fill="#d9b49a"/><path d="M967 256Q990 258 986 290Q984 322 967 332Z" fill="#a87c70"/><path d="M944 296Q938 252 967 250Q996 252 990 296Q990 274 978 268Q960 274 952 268Q946 278 944 296ZM946 296Q946 318 958 326Q950 306 950 296ZM988 296Q988 318 976 326Q984 306 984 296Z" fill="#241430"/><path d="M956 312Q967 306 978 312Q967 314 956 312Z" fill="#241430"/><path d="M953 286q5 -4 10 0M972 286q5 -4 10 0" stroke="#241430" stroke-width="2.6" fill="none"/></g>` + slab(rect(938, 398, 60, 13), 2, 2, '#6d4a20', '#d9a850') + inkline('M946 404H990', '#5a3a14', 2.6);
  // what the cabinet hangs over, and where the organ stands
  b += slab(rect(1052, 604, 148, 12), -4, -5, '#ffc890', '#6d3d33') + slab(rect(1062, 616, 12, 78), -3, 0, '#e0a070', '#3a1f28') + slab(rect(1176, 616, 12, 78), -3, 0, '#e0a070', '#3a1f28') + `<ellipse cx="1126" cy="698" rx="86" ry="8" fill="#12081a" opacity=".6"/>` + `<g transform="translate(1160 604)"><path d="M-12 0q-2 -16 12 -18q14 2 12 18z" fill="#d9c39a"/><circle cx="-4" cy="-8" r="2.6" fill="#241430"/><circle cx="4" cy="-8" r="2.6" fill="#241430"/></g>`;
  b += face([[1216, 644], [1216, 268], [1246, 220], [1300, 208], [1492, 208], [1546, 220], [1576, 268], [1576, 644]], '#160b1a') + inkline('M1216 644V268Q1222 212 1300 208H1492Q1570 212 1576 268V644', '#8a5058', 6) + inkline('M1213 644V268', '#ffc890', 3);
  // something is standing between you and the light
  b += `<g class="lurk" data-at="1" opacity=".62">${host(1118, 652, 452, '#150a1a')}</g>`;
  // the floor, the good carpet, and the light on both
  b += `<path d="M0 644H1600V900H0Z" fill="url(#l-f)"/>${boards(644, 900, { n: 17, seam: '#24111c', sw: 2.6, joints: 40, seed: 4, nail: 1.6, a: 0.65 })}`;
  const rug = [[566, 712], [916, 712], [1016, 862], [466, 862]], inner = (k) => rug.map(([x, y]) => [741 + (x - 741) * (1 - k), 787 + (y - 787) * (1 - k * 1.5)]);
  b += face(rug.map(([x, y]) => [x, y + 6]), '#12081a', 'opacity=".5"') + face(rug, 'url(#l-rg)') + `<path d="${line([...inner(0.05), inner(0.05)[0]])}" stroke="${GILT}" stroke-width="3.4" fill="none"/><path d="${line([...inner(0.12), inner(0.12)[0]])}" stroke="#2f7480" stroke-width="9" fill="none"/><path d="${line([...inner(0.19), inner(0.19)[0]])}" stroke="${GILT}" stroke-width="2.4" fill="none"/><ellipse cx="741" cy="786" rx="170" ry="36" fill="none" stroke="${GILT}" stroke-width="3"/><ellipse cx="741" cy="786" rx="120" ry="24" fill="#2f7480"/>` + inkline(some(18, (i) => `M${n1(470 + i * 32)} 862v10`), '#d9a870', 3);
  b += `<ellipse cx="741" cy="730" rx="420" ry="96" fill="url(#l-g)" opacity=".55"/>`;
  b += `<ellipse cx="208" cy="800" rx="46" ry="8" fill="#12081a" opacity=".6"/>` + slab([[190, 798], [226, 798], [216, 784], [200, 784]], 2, -2, GILT, '#7a5a2c') + inkline('M208 786V712M178 712Q180 738 208 738Q236 738 238 712', '#7a5a2c', 6) + inkline('M210.5 786V712M181 712Q184 735 208 735', GILT, 1.8) + [178, 208, 238].map((x, i) => face(rect(x - 5, 690 - (i === 1 ? 8 : 0), 10, 24), '#efe3d0') + inkline(`M${x + 4} ${691 - (i === 1 ? 8 : 0)}v22`, '#fff8e8', 2)).join('');
  b += [[1196, 414], [1590, 414]].map(([x, y]) => `${lit('l-c', x, y - 12, 90)}${inkline(`M${x} ${y + 26}Q${x - 14} ${y + 24} ${x - 6} ${y + 10}`, '#d9a850', 4)}${face(rect(x - 9, y + 6, 18, 5), '#d9a850')}${face(rect(x - 5, y - 16, 10, 22), '#efe3d0')}`).join('');
  b += `<g class="lurk" data-at="2">${host(64, 742, 392, '#0c0614')}</g>`;
  // a chair drawn up to the fire, with its back to you: two posts, a rail, and whatever is behind the studs
  const post = (x, l, c) => slab(rect(x, 662, 24, 240), -5, 0, l, c) + slab(rect(x - 4, 654, 32, 12), -4, -4, l, c) + `<circle cx="${x + 12}" cy="636" r="15" fill="${l}"/><circle cx="${x + 14}" cy="638" r="14" fill="${c}"/>`;
  const chair = slab(rect(1376, 690, 200, 214), 0, 0, '#000', 'url(#l-ch)') + dots(some(9, (i) => `${1396 + i * 20} 704 `).trim().split(' ').reduce((a, v, i, l) => (i % 2 ? a : [...a, [+v, +l[i + 1]]]), []).concat(Array.from({ length: 9 }, (_, i) => [1390, 722 + i * 20]), Array.from({ length: 9 }, (_, i) => [1562, 722 + i * 20])), 3.6, '#d9a868')
    + `<path d="M1378 696V672Q1420 668 1438 650Q1476 636 1514 650Q1532 668 1574 672V696Z" fill="#ffc890"/><path d="M1380 698V677Q1424 672 1441 655Q1476 642 1511 655Q1528 672 1572 677V698Z" fill="#54283a"/><path d="M1476 656l9 10l-9 10l-9 -10Z" fill="#d9a868"/><path d="M1444 670q12 -8 18 4M1508 670q-12 -8 -18 4" fill="none" stroke="#a8685a" stroke-width="3" stroke-linecap="round"/>`
    + post(1354, '#ffc890', '#4a2434') + post(1572, '#a8685a', '#34182a') + slab(rect(1300, 800, 62, 15), -3, -5, '#ffc890', '#4a2434') + slab(rect(1312, 815, 14, 90), -4, 0, '#e0a070', '#3a1a2c') + `<circle cx="1303" cy="810" r="13" fill="#ffc890"/><circle cx="1305" cy="811" r="11" fill="#4a2434"/>` + slab(rect(1596, 800, 40, 15), 0, -5, '#a8685a', '#34182a');
  const front = `<g class="lurk" data-at="3"><path d="M1440 700Q1426 632 1442 604Q1456 584 1478 584Q1506 586 1514 612Q1522 640 1508 700Z" fill="${DARK}"/><path d="M1436 664Q1430 626 1444 604Q1454 590 1470 586" fill="none" stroke="#c98a80" stroke-width="2.600" stroke-linecap="round"/></g>${chair}<g class="lurk" data-at="3">${some(4, (i) => `<path d="M${1300 + i * 13} 792Q${1296 + i * 13} 806 ${1299 + i * 13} 832Q${1306 + i * 13} 838 ${1308 + i * 13} 826Q${1310 + i * 13} 806 ${1312 + i * 13} 794Z" fill="${DARK}"/>`)}<path d="M1296 800Q1300 784 1326 784Q1352 784 1366 796L1362 806H1298Z" fill="${DARK}"/></g>`;
  const flame = (d, f, l) => `<path class="flame" style="animation-delay:${l}s" d="${d}" fill="${f}"/>`, wick = (x, y, d) => `<path class="flame" style="animation-delay:${d}s" d="M${x} ${y}q-7 -8 0 -22q7 14 0 22z" fill="#ffe0a0"/>`;
  const air = `<defs>${glow('l-fl', '#ff9a4a', 0.5)}</defs><circle class="flick" cx="740" cy="574" r="170" fill="url(#l-fl)"/>` + flame('M690 636Q664 596 696 548Q700 580 716 590Q706 540 744 496Q748 544 768 566Q770 546 782 536Q812 594 786 636Z', '#ff7a36', 0) + flame('M708 636Q690 604 716 572Q722 594 734 598Q728 562 752 534Q756 574 770 590Q788 612 768 636Z', '#ffb04e', -0.15) + flame('M724 636Q714 612 734 592Q738 604 744 606Q744 588 752 576Q770 610 756 636Z', '#fff0b8', -0.25)
    + `<circle class="sparkup" cx="726" cy="560" r="2.6" fill="#ffb45e"/><circle class="sparkup s2" cx="752" cy="552" r="2.2" fill="#ffd894"/><circle class="sparkup s3" cx="768" cy="566" r="2" fill="#ff9a4a"/>` + wick(178, 690, 0) + wick(208, 682, -0.3) + wick(238, 690, -0.5) + wick(1196, 398, -0.2) + wick(1590, 398, -0.6)
    + `<circle id="rl-library" cx="1196" cy="392" r="40" fill="url(#l-fl)" opacity=".12"/>${surge('library', 480, 520, 150, 170, '#7fd8d0')}<g class="eyes" fill="#fff0c0"><circle cx="958" cy="290" r="2.4"/><circle cx="977" cy="290" r="2.4"/></g>`
    + some(8, (i) => `<circle class="sparkle" cx="${560 + (i * 137) % 640}" cy="${260 + (i * 83) % 260}" r="2" fill="#ffe0b0" style="animation-delay:${n1(-i * 0.9)}s"/>`);
  return { back: b, front, air };
};

/* ---------- Room 3: The Laboratory ---------- */
SCENES.laboratory = () => {
  const r = seeded(77), TILE = { lit: '#a8f0dc', top: '#2f7a78', seam: '#0c2a30' }, COPPER = '#f0a868';
  let b = `<defs>${fade('b-w', [0, '#123c44'], [0.4, '#1f5c60'], [1, '#0f3038'])}${across('b-ap', [0, '#0f343c'], [0.24, '#2a7472'], [0.5, '#49a89a'], [0.76, '#2a7472'], [1, '#0f343c'])}${fade('b-dm', [0, '#0a1a24', 0.2], [0.3, '#0a1a24', 0], [0.75, '#0a1a24', 0.12], [1, '#0a1a24', 0.62])}${fade('b-sk', [0, '#6a4fc0'], [1, '#d9b8ff'])}${fade('b-ry', [0, '#d9c4ff', 0.5], [0.6, '#b9a0ff', 0.16], [1, '#b9a0ff', 0.03])}${fade('b-f', [0, '#2a6468'], [0.24, '#17404a'], [0.7, '#0c1c26'], [1, DARK])}${fade('b-sh', [0, '#08141c', 0.72], [0.3, '#08141c', 0.1], [0.7, '#08141c', 0], [1, '#08141c', 0.5])}`
    + `${across('b-cu', [0, '#8a4a38'], [0.28, '#f0a868'], [0.5, '#c97a4a'], [1, '#5a2c34'])}${across('b-gl', [0, '#1f8a72'], [0.2, '#8ff0c0'], [0.5, '#5fe0a0'], [0.85, '#2a9a7c'], [1, '#136a5c'])}${across('b-ir', [0, '#1c2f3c'], [0.3, '#5f8494'], [0.6, '#33505e'], [1, '#14232e'])}${glow('b-g', '#6ff0b0', 0.6)}${glow('b-v', '#c9a8ff', 0.7)}${glow('b-l', AMBER, 0.72)}<clipPath id="b-arch"><path d="M524 626V262A276 262 0 0 1 1076 262V626Z"/></clipPath><clipPath id="b-tank"><path d="M716 176H884V446H716Z"/></clipPath></defs>`;
  b += face(rect(-10, 0, 1620, 900), '#0c2028');
  // a dome sunk in the rock, open at the top to the storm
  b += `<g clip-path="url(#b-arch)">${face(rect(520, 0, 560, 630), 'url(#b-ap)')}${plates(520, 240, 560, 386, { cols: 14, rows: 9, seam: TILE.seam, sw: 2.6, rivet: 0, seed: 5, pale: TILE.lit, odd: 0.12, a: 0.7 })}`
    + `<path d="${some(9, (i) => { const x = 560 + i * 60; return `M${x} 242Q${n1(800 + (x - 800) * 0.92)} 120 ${n1(800 + (x - 800) * 0.42)} 64`; })}M520 180Q800 214 1080 180M548 122Q800 150 1052 122" fill="none" stroke="${TILE.seam}" stroke-width="2.6" opacity=".8"/>${face(rect(520, 0, 560, 630), 'url(#b-dm)')}`
    + `<ellipse cx="800" cy="60" rx="146" ry="40" fill="#7fd8c8"/><ellipse cx="800" cy="56" rx="138" ry="35" fill="#0c2a30"/><ellipse cx="800" cy="58" rx="126" ry="29" fill="url(#b-sk)"/><path d="M690 72q26 -20 58 -10q18 -14 42 -4q32 -10 50 8q38 -8 66 10Q860 90 800 87Q736 88 690 72Z" fill="#4a3490"/><path d="M722 32V84M762 28V87M800 27V87M838 28V87M878 32V84" stroke="#0c2a30" stroke-width="5"/>`
    // the glass it came out of
    + `<ellipse cx="800" cy="320" rx="270" ry="250" fill="url(#b-g)"/>${face(rect(716, 176, 168, 270), 'url(#b-gl)')}<path d="M716 176H740V446H716ZM866 176H884V446H866Z" fill="#0f5a50" opacity=".45"/>`
    + `<g clip-path="url(#b-tank)"><g class="lurk" data-at="0">${host(802, 484, 262, '#0c4a44')}</g>${inkline('M770 170Q756 250 782 300T766 392M828 170Q850 236 826 286T838 372M800 170Q806 220 796 262', '#0c4a44', 6, 'stroke-linecap="round"')}${inkline('M767 170Q753 250 779 300M825 170Q847 236 823 286', '#a8ffd8', 1.8, 'opacity=".6"')}</g>`
    + `<path d="M730 186V436" stroke="#eafff4" stroke-width="9" opacity=".55" stroke-linecap="round"/><path d="M748 196V300" stroke="#eafff4" stroke-width="4" opacity=".5" stroke-linecap="round"/><path d="M872 200V430" stroke="#c9ffe6" stroke-width="3" opacity=".5"/>`
    + slab([[704, 176], [896, 176], [880, 138], [720, 138]], 0, -4, '#ffd9a8', 'url(#b-cu)') + slab(rect(696, 168, 208, 16), 0, -3, '#ffd9a8', 'url(#b-cu)') + dots(some(9, (i) => `${714 + i * 21.5} 177 `).trim().split(' ').reduce((a, v, i, l) => (i % 2 ? a : [...a, [+v, +l[i + 1]]]), []), 2.6, '#5a2c34') + slab(rect(696, 440, 208, 22), 0, -4, '#ffd9a8', 'url(#b-cu)') + face([[712, 462], [888, 462], [912, 626], [688, 626]], '#14323a') + inkline('M712 464L688 626', '#7fd8c8', 3);
  // the coils that woke it
  const coil = (x, d) => `<ellipse cx="${x}" cy="196" rx="120" ry="120" fill="url(#b-v)" opacity=".8"/>${face([[x - 40, 560], [x + 40, 560], [x + 52, 626], [x - 52, 626]], 'url(#b-ir)')}${slab(rect(x - 46, 546, 92, 16), 0, -4, '#a8d8d8', '#2f4a58')}${face(rect(x - 27, 236, 54, 312), 'url(#b-cu)')}${inkline(some(25, (i) => `M${x - 27} ${250 + i * 12}q27 7 54 0`), '#5a2c34', 3)}${face(rect(x - 12, 212, 24, 26), 'url(#b-ir)')}<ellipse cx="${x}" cy="216" rx="58" ry="19" fill="#22303f"/><ellipse cx="${x}" cy="212" rx="58" ry="17" fill="#6f7fb0"/><path d="M${x - 52} 207q52 -20 104 0" fill="none" stroke="#e6dcff" stroke-width="4" stroke-linecap="round"/><circle cx="${x}" cy="178" r="27" fill="#4a4a86"/><path d="M${x - 27} 178a27 27 0 0 1 54 0q-27 14 -54 0z" fill="#8f8ad0"/><circle cx="${x - 8 * d}" cy="168" r="7" fill="#f4eeff"/>`;
  b += coil(612, -1) + coil(988, 1) + `<path d="M690 56H910L1090 626H510Z" fill="url(#b-ry)"/><g class="lurk" data-at="2">${host(664, 640, 356, '#0a2028')}</g></g>`;
  // the arch, and the two walls that come forward from it
  const trim = (d, c, w) => inkline(d, c, w);
  b += trim('M524 626V262A276 262 0 0 1 1076 262V626', '#5fb0a8', 9) + trim('M514 640V262A286 272 0 0 1 1086 262V640', '#174450', 18);
  b += `<path d="M-10 0H800V-12A288 274 0 0 0 508 262V724H-10Z" fill="url(#b-w)"/><path d="M1610 0H800V-12A288 274 0 0 1 1092 262V846H1610Z" fill="url(#b-w)"/>`;
  b += `<clipPath id="b-lw"><path d="M-10 0H700Q508 70 508 262V724H-10Z"/></clipPath><clipPath id="b-rw"><path d="M1610 0H900Q1092 70 1092 262V846H1610Z"/></clipPath><g clip-path="url(#b-lw)">${plates(-14, 0, 756, 724, { cols: 14, rows: 13.4 | 0, seam: TILE.seam, sw: 2.6, rivet: 0, seed: 9, pale: TILE.lit, dark: '#06161c', odd: 0.13, a: 0.62 })}</g><g clip-path="url(#b-rw)">${plates(870, 0, 756, 848, { cols: 14, rows: 15, seam: TILE.seam, sw: 2.6, rivet: 0, seed: 14, pale: TILE.lit, dark: '#06161c', odd: 0.13, a: 0.62 })}</g>`;
  b += face(rect(-10, 0, 518, 724), 'url(#b-sh)') + face(rect(1092, 0, 520, 846), 'url(#b-sh)') + side([[508, 262], [512, 262], [512, 724], [508, 724]], 14, -98, '#2a7472') + inkline('M509 724V262A291 276 0 0 1 800 -14A291 276 0 0 1 1091 262V846', '#8fe8d4', 4) + face([[1091, 262], [1091, 846], [1078, 640], [1078, 262]], '#1f5c62');
  b += slab(rect(-10, 706, 522, 18), 0, -4, '#5fb0a8', '#0f3038') + slab(rect(1090, 826, 520, 22), 0, -4, '#5fb0a8', '#0f3038');
  // pipes: in from the dark, along the ceiling, and down to whatever still wants them
  const pipe = (d, w) => inkline(d, '#2c1620', w + 5, 'stroke-linejoin="round"') + inkline(d, '#a85c40', w, 'stroke-linejoin="round"') + inkline(d, '#ffc890', w * 0.22, `stroke-linejoin="round" transform="translate(${-w * 0.2} ${-w * 0.24})"`);
  b += pipe('M-10 44H470Q498 44 498 72V120', 20) + pipe('M-10 74H424', 10) + pipe('M1610 40H1140Q1112 40 1112 68V112', 20) + pipe('M1570 40V380M1512 40V392', 12) + pipe('M1240 474H1170V592M1300 516V556H1460V572', 12) + [[120, 44], [320, 44], [1240, 40], [1420, 40]].map(([x, y]) => slab(rect(x - 9, y - 17, 18, 34), -2, -3, '#ffd9a8', '#7a4038')).join('');
  // a fan that has not stopped in forty years
  b += `<circle cx="1462" cy="186" r="98" fill="#08161e"/><circle cx="1462" cy="186" r="94" fill="#3a7a80"/><path d="M1396 120A94 94 0 0 1 1528 120" fill="none" stroke="#a8f0dc" stroke-width="5"/><circle cx="1462" cy="186" r="82" fill="#0c1a28"/><circle cx="1462" cy="186" r="80" fill="url(#b-v)" opacity=".75"/>`;
  // there is a passage behind it, wide enough to stand in. The hub and its bars are in front of whoever does
  b += `<clipPath id="b-fan"><circle cx="1462" cy="186" r="80"/></clipPath><g clip-path="url(#b-fan)"><g class="lurk" data-at="1"><circle cx="1462" cy="186" r="80" fill="#a8b8f0"/>${host(1468, 418, 312, '#0a0a1c')}<circle cx="1462" cy="186" r="17" fill="#3a7a80"/><path d="M1380 186H1544M1462 104V268" stroke="#2c6a74" stroke-width="7"/></g></g>`;
  // what he kept
  const specimen = (x, w, h, body) => `<ellipse cx="${x}" cy="${190 - h * 0.5}" rx="${w}" ry="${h * 0.8}" fill="url(#b-g)" opacity=".8"/><path d="M${x - w / 2} 190V${190 - h + 12}q0 -10 10 -12h${w - 20}q10 2 10 12V190Z" fill="#2f9a7a"/><path d="M${x + w * 0.16} 190V${190 - h}h${n1(w * 0.34 - 10)}q10 2 10 12V190Z" fill="#1c6a5c"/>${body}<path d="M${x - w / 2 + 7} ${190 - h + 14}V182" stroke="#d8fff0" stroke-width="4" stroke-linecap="round" opacity=".75"/>${slab(rect(x - w / 2 + 4, 190 - h - 12, w - 8, 13), 0, -3, '#ffd9a8', '#8a4a38')}`;
  b += specimen(140, 62, 92, `<circle cx="140" cy="146" r="17" fill="#f4ffe8"/><circle cx="146" cy="146" r="8.5" fill="#2a4a6a"/><circle cx="147" cy="146" r="4" fill="${DARK}"/><path d="M125 153q-8 14 2 26M131 160q-4 10 3 20" stroke="#c97a6a" stroke-width="2.4" fill="none"/>`)
    + specimen(236, 74, 82, `<path d="M236 122q16 0 18 17q-8 7 -18 7t-18 -7q2 -17 18 -17z" fill="#d8b0e8"/><path d="M222 146q-6 14 2 32M231 148q4 14 -3 34M241 148q-4 12 4 32M250 146q7 12 0 30" stroke="#d8b0e8" stroke-width="3" fill="none"/>`)
    + specimen(334, 58, 96, `<path d="M334 184V150M334 172q-16 -4 -14 -20M334 164q16 -4 14 -22M334 150q-9 -14 0 -24q9 10 0 24z" stroke="#d9a878" stroke-width="6" fill="#d9a878" stroke-linecap="round"/><path d="M329 134v2M339 134v2" stroke="${DARK}" stroke-width="3" stroke-linecap="round"/>`)
    + specimen(430, 72, 80, `<path d="M404 178Q410 128 428 140Q448 152 440 164Q428 176 424 160Q424 148 434 150" fill="none" stroke="#0f3a34" stroke-width="7" stroke-linecap="round"/>`) + slab(rect(84, 190, 402, 13), 3, -4, '#ffcf98', '#6d3d33') + [130, 440].map((x) => face([[x - 7, 203], [x + 7, 203], [x + 3, 222], [x - 7, 226]], '#3a1f28')).join('');
  // the floor, and the drain in it
  b += `<path d="M524 626H1076L1092 848H1610V900H-10V724H508Z" fill="url(#b-f)"/><clipPath id="b-fl"><path d="M524 626H1076L1092 848H1610V900H-10V724H508Z"/></clipPath><g clip-path="url(#b-fl)">${boards(626, 900, { n: 15, seam: '#08161e', sw: 3, joints: 54, seed: 6, nail: 0, a: 0.75 })}</g>`;
  b += `<ellipse cx="800" cy="640" rx="250" ry="24" fill="url(#b-g)" opacity=".9"/>${face([[664, 590], [936, 590], [972, 668], [628, 668]], '#2f5a66')}${side([[664, 590], [936, 590], [972, 668], [628, 668]], -4, -2, '#8fd8d0')}${slab([[612, 668], [988, 668], [1002, 688], [598, 688]], 0, -4, '#7fb8b8', '#14262f')}<ellipse cx="800" cy="700" rx="230" ry="14" fill="#050c12" opacity=".55"/>`;
  b += `<ellipse cx="800" cy="786" rx="74" ry="17" fill="#3a7a80"/><ellipse cx="800" cy="788" rx="70" ry="15" fill="#050c12"/><path d="M738 784H862M744 792H856M766 776V800M800 773V803M834 776V800" stroke="#2f6068" stroke-width="4"/>` + [[640, 742, 88, 8], [968, 762, 70, 7], [1010, 838, 116, 12]].map(([x, y, w, h]) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#0f3a40"/><path d="M${x - w} ${y}A${w} ${h} 0 0 0 ${x + w} ${y}" fill="none" stroke="#5fb0a8" stroke-width="2.4"/><path d="M${n1(x - w * 0.5)} ${n1(y - h * 0.2)}h${n1(w * 0.6)}" stroke="#a8ffd8" stroke-width="2.4" opacity=".7"/>`).join('');
  b += `<ellipse cx="1200" cy="842" rx="104" ry="8" fill="#050c12" opacity=".6"/><ellipse cx="1462" cy="808" rx="84" ry="7" fill="#050c12" opacity=".6"/>`;
  // the shelf the rack stands on, and the bench
  b += [150, 430].map((x) => face([[x - 8, 344], [x + 8, 344], [x + 3, 374], [x - 8, 380]], '#3a1f28')).join('');
  b += face(rect(44, 580, 512, 150), '#16242e') + `<path d="M64 700H520V716H64Z" fill="#0a161e"/>` + slab(rect(60, 580, 22, 160), 3, 0, '#e0a070', '#3a2028') + slab(rect(512, 580, 24, 160), 4, 0, '#ffcf98', '#4a2830') + slab(rect(96, 584, 128, 44), 0, 0, '#ffcf98', '#5a3030') + `<path d="M98 586H222M98 586V626" stroke="#c98a60" stroke-width="2.6" fill="none"/><path d="M146 606h28" stroke="#ffd9a0" stroke-width="6" stroke-linecap="round"/>` + slab(rect(36, 562, 530, 20), 4, -5, '#ffd9a0', '#7a4538') + inkline('M40 574H562', '#4a2430', 2);
  b += slab(rect(250, 650, 92, 74), -3, -6, '#e0a070', '#5a3438') + inkline('M250 674H342M250 700H342M296 650V724', '#2a1620', 3) + `<ellipse cx="426" cy="716" rx="50" ry="12" fill="#5a2c34"/><ellipse cx="426" cy="706" rx="50" ry="12" fill="#a85c40"/><ellipse cx="426" cy="696" rx="50" ry="12" fill="#c97a4a"/><ellipse cx="426" cy="695" rx="28" ry="6" fill="#1c1018"/><path d="M378 692q48 -14 96 0" stroke="#ffc890" stroke-width="2.4" fill="none"/>`;
  // a lamp over the gauges
  b += lit('b-l', 1390, 372, 210) + inkline('M1390 300V344', '#0c1a22', 5) + face([[1362, 366], [1418, 366], [1404, 340], [1376, 340]], '#a85c40') + side([[1362, 366], [1418, 366], [1404, 340], [1376, 340]], -2, -4, '#ffd9a0') + `<path d="M1370 366h40q-4 12 -20 12t-20 -12z" fill="#fff0c0"/>`;
  // glass on the near bench, and something the far side of it
  const glass = `<g transform="translate(-14 40)"><path d="M-10 900V828H404L420 900Z" fill="${DARK}"/><path d="M-10 827H404L420 900" fill="none" stroke="#3f8a88" stroke-width="3"/><path d="M60 828q-46 -10 -40 -54q8 -34 38 -40V674h-8v-10h44v10h-8v60q30 8 36 40q6 44 -40 54z" fill="#0a1820"/><path d="M58 734V674M28 752q-14 34 6 58" stroke="#5fd0b0" stroke-width="3" fill="none"/><path d="M52 790q26 -10 56 0q6 26 -26 32q-32 -4 -30 -32z" fill="#1c6a5c" opacity=".8"/><path d="M172 828V742h-6v-8h40v8h-6v86z" fill="#0a1820"/><path d="M173 742V822" stroke="#5fd0b0" stroke-width="2.6"/><path d="M262 828l-34 -8l34 -72v-34h-6v-8h34v8h-6v34l36 72l-34 8z" fill="#0a1820"/><path d="M262 714V748L230 816" stroke="#5fd0b0" stroke-width="2.6" fill="none"/><path d="M250 792h48l12 26h-72z" fill="#6a4a9a" opacity=".7"/><path d="M86 676Q150 640 186 700V734" stroke="#0a1820" stroke-width="9" fill="none"/><path d="M86 672Q150 636 189 698" stroke="#5fd0b0" stroke-width="2.2" fill="none"/></g>`;
  const front = `<g class="lurk" data-at="3">${host(330, 1060, 420, DARK)}<path d="M298 684Q293 650 318 641Q350 634 368 652" fill="none" stroke="#5fb0a8" stroke-width="3"/></g>${glass}`;
  const arc = (d, c, w, k, l) => `<path class="arcflick${k}" style="animation-delay:${l}s" d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linejoin="round"/>`;
  const air = `<defs>${glow('b-fl', '#6ff0b0', 0.5)}${glow('b-pl', AMBER, 0.7)}</defs>` + some(9, (i) => `<circle class="bubbleup" cx="${742 + (i * 37) % 116}" cy="436" r="${n1(3 + (i % 4) * 1.6)}" fill="#eafff4" style="animation-delay:${n1(-i * 0.83)}s"/>`)
    + arc('M638 172L660 158L668 172L690 148L704 158L720 142', '#efe6ff', 5, '', 0) + arc('M962 172L944 154L934 168L914 146L898 156L884 142', '#efe6ff', 5, ' a2', -1.2) + arc('M588 160L560 140L572 128L548 104', '#d8c4ff', 3.4, '', 1.6) + arc('M1010 160L1036 142L1026 128L1050 108', '#d8c4ff', 3.4, ' a2', 2.4)
    + `<g class="radarsweep" style="transform-origin:1462px 186px;animation-duration:9s"><path d="${some(6, (i) => { const a = i * 60 * Math.PI / 180, p = (q, k) => `${n1(1462 + Math.cos(a + q) * k)} ${n1(186 + Math.sin(a + q) * k)}`; return `M${p(-0.16, 14)}L${p(-0.3, 78)}L${p(0.28, 78)}L${p(0.16, 14)}Z`; })}" fill="#0c1a28"/></g><circle cx="1462" cy="186" r="17" fill="#3a7a80"/><path d="M1380 186H1544M1462 104V268" stroke="#174450" stroke-width="7"/><path d="M1450 178a14 14 0 0 1 16 -7" stroke="#a8f0dc" stroke-width="3" fill="none"/>`
    + `<circle id="rl-laboratory" cx="1390" cy="376" r="96" fill="url(#b-pl)" opacity=".12"/>${surge('laboratory', 800, 300, 200, 220, '#c9a8ff')}<circle class="dripdrop" cx="498" cy="128" r="4" fill="#bfe8ff" opacity=".6" style="animation-delay:2s"/><circle class="dripdrop" cx="1112" cy="120" r="3.6" fill="#bfe8ff" opacity=".5" style="animation-delay:5s"/>`
    + some(6, (i) => `<circle class="sparkle" cx="${640 + (i * 61) % 330}" cy="${220 + (i * 79) % 250}" r="2.2" fill="#e6dcff" style="animation-delay:${n1(-i * 0.8)}s"/>`);
  return { back: b, front, air };
};

/* ---------- Room 4: The Tower ---------- */
SCENES.tower = () => {
  const r = seeded(19), WET = { lit: '#d6d4ff', seam: '#131130' };
  let b = `<defs>${fade('t-sk', [0, '#17143f'], [0.4, '#3f348c'], [0.72, '#8f62bc'], [1, '#f0a8b0'])}${fade('t-w', [0, '#6a66b4'], [0.5, '#454287'], [1, '#26234f'])}${fade('t-t', [0, '#4f4b98'], [0.55, '#403c7e'], [1, '#211e48'])}${across('t-ts', [0, '#0a0a16', 0], [0.4, '#0a0a16', 0.08], [1, '#0a0a16', 0.62])}${across('t-sh', [0, '#0a0a16', 0.62], [0.7, '#0a0a16', 0.05], [1, '#0a0a16', 0])}${fade('t-f', [0, '#5a55a0'], [0.22, '#343069'], [0.7, '#141230'], [1, DARK])}${fade('t-v', [0, '#4a3a86'], [1, '#1f1b4a'])}`
    + `${glow('t-g', '#f4ecff', 0.95)}${glow('t-p', '#ffc0d8', 0.6)}${glow('t-l', AMBER, 0.8)}${fade('t-ry', [0, '#f4ecff', 0.34], [1, '#f4ecff', 0])}</defs>`;
  b += `<path d="M0 0H1600V560H0Z" fill="url(#t-sk)"/><ellipse cx="778" cy="470" rx="760" ry="150" fill="url(#t-p)"/><circle cx="778" cy="70" r="520" fill="url(#t-g)"/><circle cx="778" cy="60" r="250" fill="url(#t-g)"/>`;
  // the storm, and the hole in the middle of it
  const heap = (p, s, c, e, seed, dx, y) => `<g transform="translate(${dx} -6)">${crowns(p, s, e, seed, y)}</g>${crowns(p, s, c, seed, y)}`;
  const over = (p, s, c, e, seed, dx) => `<g transform="scale(1 -1)"><g transform="translate(${dx} -6)">${crowns(p, s, e, seed, 60)}</g>${crowns(p, s, c, seed, 60)}</g>`;
  b += heap([[-60, 170], [90, 96], [230, 104], [350, 160], [440, 240], [506, 320], [556, 392], [600, 414]], 46, '#7c69cc', '#f6d2ee', 3, 9, 420) + heap([[968, 414], [1008, 392], [1056, 326], [1110, 250], [1190, 170], [1300, 110], [1640, 120]], 46, '#7c69cc', '#f6d2ee', 5, -9, 420);
  b += heap([[-60, 262], [70, 206], [200, 214], [310, 276], [390, 346], [440, 408], [486, 434]], 40, '#5546a6', '#c0a2ee', 8, 8, 440) + heap([[1036, 434], [1076, 408], [1130, 356], [1190, 290], [1290, 230], [1640, 240]], 40, '#5546a6', '#c0a2ee', 12, -8, 440);
  b += over([[-60, -200], [120, -176], [290, -128], [430, -76], [540, -24]], 40, '#2c2568', '#a68ee6', 6, 7) + over([[1016, -24], [1126, -76], [1266, -128], [1436, -176], [1640, -200]], 40, '#2c2568', '#a68ee6', 9, -7) + over([[-60, -104], [100, -92], [240, -50], [340, -8]], 34, '#17133f', '#5a4aa6', 4, 6) + over([[1216, -8], [1316, -50], [1456, -92], [1640, -104]], 34, '#17133f', '#5a4aa6', 7, -6);
  b += `<path d="M704 -10H852L1060 600H496Z" fill="url(#t-ry)" opacity=".5"/><path d="M738 -10H818L930 600H626Z" fill="url(#t-ry)" opacity=".7"/>`;
  // a long way down: the valley, the river, and the village with its lamps lit
  b += ridge(-20, 1620, 470, 74, 96, '#7a58a8', 4, 600) + ridge(-20, 1620, 516, 52, 74, '#54408c', 8, 640) + face(rect(-10, 556, 1620, 150), 'url(#t-v)') + `<path d="M520 560Q600 568 560 584T640 612T600 660H720Q700 624 676 604T620 582T566 560Z" fill="#f0b0c8" opacity=".75"/>`;
  const house = (x, y, w, h, on) => face([[x, y], [x, y - h], [x + w / 2, y - h - w * 0.55], [x + w, y - h], [x + w, y]], '#1c1746') + side([[x, y - h], [x + w / 2, y - h - w * 0.55], [x + w, y - h]], 0, -2.6, '#b89ae0') + (on ? face(rect(x + w * 0.34, y - h * 0.72, w * 0.32, h * 0.42), '#ffd98a') : '');
  b += [[528, 594, 22, 14, 1], [556, 600, 24, 15, 0], [640, 596, 22, 14, 1], [876, 600, 24, 14, 1], [908, 592, 22, 13, 0], [936, 602, 26, 16, 1], [972, 596, 22, 14, 1]].map((a) => house(...a)).join('');
  b += face(rect(664, 540, 20, 56), '#241d56') + side(rect(664, 540, 20, 56), 3, 0, '#d8b8ee') + face([[659, 542], [674, 482], [689, 542]], '#1c1746') + side([[674, 482], [689, 542], [682, 542]], 3, 0, '#d8b8ee') + `<circle cx="674" cy="554" r="6.4" fill="#ffe9b0"/>` + house(688, 598, 18, 14, 1);
  // the wall round the top of the tower
  const merlons = (x, y, n, w, gap, h, dx) => some(n, (i) => slab(rect(x + i * (w + gap), y - h, w, h), dx, -6, WET.lit, '#504c98'));
  const wall = (x, y, w, h, seed) => face(rect(x, y, w, h), 'url(#t-w)') + bricks(x, y, w, h, { row: 30, len: 70, seam: WET.seam, sw: 2.6, seed, pale: WET.lit, odd: 0.1, pa: 0.16, a: 0.6 }) + slab(rect(x, y - 2, w, 11), 0, -5, WET.lit, '#5c58a6');
  b += merlons(478, 646, 3, 62, 40, 46, 5) + merlons(880, 646, 2, 62, 40, 46, -5) + wall(460, 646, 560, 60, 4);
  // the stair you came up by, and the bar that was across its door
  b += side(rect(-10, 300, 152, 350), 10, 0, WET.lit) + face(rect(-10, 300, 152, 350), 'url(#t-t)') + bricks(-10, 300, 152, 350, { row: 29, len: 62, seam: WET.seam, sw: 2.6, seed: 14, pale: WET.lit, odd: 0.1, pa: 0.16, a: 0.6 }) + `<path d="M-10 300H142V650H-10Z" fill="url(#t-sh)"/>` + slab(rect(-14, 288, 166, 16), 8, -6, WET.lit, '#5c58a6') + some(3, (i) => slab(rect(-10 + i * 58, 250, 38, 40), 6, -6, WET.lit, '#504c98'));
  b += face([[18, 650], [18, 482], [24, 454], [40, 434], [66, 424], [92, 434], [108, 454], [114, 482], [114, 650]], '#8f8ad0') + `<path d="M28 650V484Q28 436 66 434Q104 436 104 484V650Z" fill="#0c0a1e"/><path d="M28 650V484Q28 452 46 441V650Z" fill="${OAK.mid}"/><path d="M46 441V650" stroke="${OAK.lit}" stroke-width="4"/><path d="M30 520H45M30 590H45" stroke="#1c1836" stroke-width="7"/><g class="lurk" data-at="0">${host(84, 654, 184, '#221d4c')}<path d="M75 498h6M87 498h6" stroke="${AMBER}" stroke-width="3.4" stroke-linecap="round"/><path d="M104 484V650H124V470Z" fill="#8f8ad0"/><path d="M114 482V650H124V470Z" fill="#403c7e"/></g>`;
  b += merlons(162, 604, 3, 62, 40, 46, 6) + wall(142, 604, 330, 50, 9) + slab([[150, 646], [170, 646], [206, 474], [188, 470]], 4, 0, '#ffcf98', OAK.top);
  b += slab(rect(-10, 648, 480, 78), 6, -7, WET.lit, 'url(#t-w)') + bricks(-10, 650, 478, 76, { row: 25, len: 78, seam: WET.seam, sw: 2.6, seed: 22, pale: WET.lit, odd: 0.1, a: 0.6 });
  // the house of the great clock, and the lower one with the gears in it
  b += side(rect(1012, 400, 230, 310), -9, 0, WET.lit) + face(rect(1012, 400, 230, 310), 'url(#t-t)') + bricks(1012, 400, 230, 310, { row: 28, len: 64, seam: WET.seam, sw: 2.6, seed: 31, pale: WET.lit, odd: 0.1, pa: 0.16, a: 0.6 }) + slab(rect(1000, 388, 250, 15), -7, -6, WET.lit, '#5c58a6') + `<g class="lurk" data-at="1">${host(1158, 386, 176, '#1a1642')}</g>` + merlons(1002, 390, 3, 46, 40, 38, -5);
  b += inkline('M1024 352V236', '#131130', 6) + inkline('M1021 352V236', WET.lit, 2);
  b += side(rect(1238, -10, 380, 720), -14, 0, WET.lit) + face(rect(1238, -10, 380, 720), 'url(#t-t)') + bricks(1238, -10, 380, 720, { row: 33, len: 78, seam: WET.seam, sw: 2.8, seed: 40, pale: WET.lit, odd: 0.1, pa: 0.16, a: 0.6 }) + slab(rect(1222, 100, 400, 18), -8, -7, WET.lit, '#5c58a6') + slab(rect(1222, 424, 400, 18), -8, -7, WET.lit, '#5c58a6') + some(9, (i) => face([[1238 + i * 44, 442], [1260 + i * 44, 442], [1257 + i * 44, 456], [1249 + i * 44, 462], [1241 + i * 44, 456]], '#39357a'));
  b += `<circle cx="1379" cy="275" r="139" fill="#26234f"/><circle cx="1379" cy="275" r="134" fill="#6a66b4"/><path d="M1245 275A134 134 0 0 1 1474 180Q1380 160 1290 230Q1260 256 1245 275Z" fill="${WET.lit}"/><circle cx="1379" cy="275" r="119" fill="#131130"/>` + some(12, (i) => { const a = i * 30 * Math.PI / 180; return `<path d="M${n1(1379 + Math.cos(a) * 119)} ${n1(275 + Math.sin(a) * 119)}L${n1(1379 + Math.cos(a) * 134)} ${n1(275 + Math.sin(a) * 134)}" stroke="#26234f" stroke-width="3"/>`; });
  b += `<path d="M1546 250V196Q1546 170 1562 160Q1578 170 1578 196V250Z" fill="#131130"/><path d="M1551 246V198Q1551 178 1562 169Q1573 178 1573 198V246Z" fill="#ffd98a"/><path d="M1562 168V246M1551 210H1573" stroke="#4a2c3c" stroke-width="3"/>${slab(rect(1540, 248, 44, 7), -2, -3, WET.lit, '#5c58a6')}<path d="M1238 -10H1618V710H1238Z" fill="url(#t-ts)"/>`;
  // the chain goes up over a pulley and down through forty feet of wall
  b += slab(rect(1404, 474, 92, 15), -4, -5, '#ffcf98', OAK.top) + `<circle cx="1440" cy="506" r="21" fill="#131130"/><circle cx="1440" cy="505" r="17" fill="#7a78c0"/><path d="M1424 500a17 17 0 0 1 20 -11" stroke="#fff" stroke-width="3" fill="none"/><circle cx="1440" cy="505" r="5" fill="#131130"/>` + inkline('M1457 505V572', '#131130', 10) + inkline('M1457 505V572', '#8f8ad0', 5, 'stroke-dasharray="9 5"');
  // the terrace
  b += `<path d="M0 706H1600V900H0Z" fill="url(#t-f)"/>${boards(706, 900, { n: 15, seam: '#131130', sw: 3, joints: 44, seed: 9, nail: 0, a: 0.7 })}<path d="M0 707H1600" stroke="#131130" stroke-width="6" opacity=".6"/><ellipse cx="778" cy="730" rx="420" ry="80" fill="url(#t-g)" opacity=".34"/>`;
  b += slab(rect(-10, 704, 480, 24), 6, 0, WET.lit, '#2c2960') + some(3, (i) => slab(rect(470, 664 + i * 21, 26 + i * 26, 21), 4, -5, WET.lit, '#3a3778'));
  b += [[590, 812, 104, 12], [1096, 826, 120, 13], [860, 866, 96, 10], [250, 786, 110, 10]].map(([x, y, w, h]) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#2a2660"/><path d="M${x - w} ${y}A${w} ${h} 0 0 0 ${x + w} ${y}" fill="none" stroke="#a6a0ec" stroke-width="2.4"/><path d="M${n1(x - w * 0.5)} ${n1(y - h * 0.2)}h${n1(w * 0.6)}M${n1(x - w * 0.1)} ${n1(y + h * 0.35)}h${n1(w * 0.5)}" stroke="#e6dcff" stroke-width="2.4" opacity=".7"/>`).join('');
  // where the rod stands, and the three cables that run from it: to the jars, the winch and the clock
  b += slab(rect(706, 604, 144, 102), 0, -7, '#f4ecff', '#5c58a6') + bricks(706, 604, 144, 102, { row: 25.5, len: 48, seam: WET.seam, sw: 2.4, seed: 3, a: 0.6 }) + slab(rect(684, 704, 188, 17), 0, -6, '#f4ecff', '#3a3778') + slab(rect(664, 721, 228, 17), 0, -5, '#cfc9f8', '#2c2960');
  const cable = (d) => inkline(d, '#100e28', 10, 'stroke-linecap="round" stroke-linejoin="round"') + inkline(d, '#b8683e', 5.4, 'stroke-linecap="round" stroke-linejoin="round"') + inkline(d, '#ffc890', 1.6, 'stroke-linecap="round" stroke-linejoin="round" transform="translate(-1 -1.6)"');
  b += cable('M700 696Q640 760 560 748T440 700L400 652') + cable('M856 696Q960 768 1100 750T1330 776') + cable('M1240 700V470Q1240 440 1262 424Q1280 408 1276 372');
  b += [[90 + 480, 832, 86, 7], [966, 842, 92, 7], [1440, 802, 136, 9]].map(([x, y, w, h]) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#07060f" opacity=".6"/>`).join('');
  // a lantern somebody left burning
  b += lit('t-l', 1290, 560, 190) + inkline('M1262 512H1290V530', '#131130', 5) + slab([[1276, 544], [1304, 544], [1298, 532], [1282, 532]], -2, -3, '#ffe6a8', '#8a5a2c') + face(rect(1279, 544, 22, 32), '#fff0c0') + inkline('M1279 544V576M1290 544V576M1301 544V576', '#5a3420', 2.6) + slab(rect(1275, 576, 30, 7), -2, -2, '#ffe6a8', '#8a5a2c');
  b += `<g class="lurk" data-at="2">${host(606, 650, 214, '#1a1642')}</g>`;
  // one of the Baron's gargoyles, on this side: stone, down to its eyes
  const front = `<g class="lurk" data-at="3">${host(286, 1096, 452, DARK)}<path d="M250 696Q245 657 268 648Q300 638 330 657" fill="none" stroke="#8f8ad0" stroke-width="3"/></g><g transform="translate(-40 640) scale(2.36)">${dusk(gargoyle('E', '#0f0c26'), 0.7)}</g><path d="M1600 900V862L1540 868L1480 884L1450 900Z" fill="${DARK}"/>`;
  const bolt = (q, w, k, l) => { const e = (s) => q.map(([x, y], i) => [n1(x + s * w * (1 - i / (q.length - 1)) ** 0.7), y]), [x, y] = q[q.length - 1]; return `<g class="${k}" style="animation-delay:${l}s">${lit('t-fl', x, y, 70)}${face([...e(1), ...e(-1).reverse()], '#fffaff')}</g>`; };
  const rain = some(20, (i) => `<path class="rainrun" d="M${(i * 193 + 60) % 1640} ${-30 + (i * 71) % 300}l-16 60" stroke="#e6e2ff" stroke-width="1.9" opacity=".5" style="animation-delay:${n1(-i * 0.29)}s;animation-duration:${n1(0.9 + (i % 5) * 0.14)}s"/>`);
  const air = `<defs>${glow('t-fl', '#f4ecff', 0.6)}${glow('t-pl', AMBER, 0.8)}</defs>` + bolt([[530, 84], [498, 150], [526, 164], [470, 246], [496, 256], [452, 330], [470, 338], [440, 420]], 7, 'flick', 0) + bolt([[498, 150], [470, 176], [474, 190], [444, 214]], 3, 'flick', 0) + bolt([[1040, 86], [1064, 158], [1036, 168], [1074, 250], [1050, 260], [1058, 334]], 6, 'flick', -1.6) + bolt([[352, 206], [326, 262], [344, 270], [306, 344]], 4, 'arcflick', -2) + rain
    + `<circle class="flick" cx="778" cy="40" r="260" fill="url(#t-fl)" style="animation-delay:-.7s"/><g class="flag"><path d="M1024 238Q1044 230 1062 240T1096 238L1086 254L1096 272Q1078 280 1062 272T1024 274Z" fill="#a33d58"/><path d="M1024 238Q1044 230 1062 240T1096 238" stroke="#ffb0b8" stroke-width="2.4" fill="none"/></g>`
    + `<circle id="rl-tower" cx="1290" cy="560" r="120" fill="url(#t-pl)" opacity=".12"/>${surge('tower', 778, 300, 240, 320, '#e6dcff')}` + some(5, (i) => `<circle class="tw" cx="${[539, 651, 697, 888, 984][i]}" cy="${[588, 590, 591, 594, 590][i]}" r="2.6" fill="#ffe9b0" style="animation-delay:${n1(-i * 0.8)}s"/>`);
  return { back: b, front, air };
};

const WRONG_BEATS=[
  "Somewhere above you, a door you have not opened closes with great care.",
  "The candle flames all lean, together, toward the inner hall — as if something displaced the air there.",
  "A drag. A pause. A drag. On the floor directly overhead, something crosses the room and stops.",
  "From the cellar, faint and patient: the sound of a chain being gathered up, link by link.",
  "In the corridor, the portrait's eyes are wrong now. You don't remember them being wrong."
];
const WRONG_SOUNDS=['softdoor','gust','it','links','creak'];

/* ============================================================
   THE DRAWINGS, AND THE ROOMS THEY STAND IN

   Every prop is drawn once and used twice: large in the close-up, and small
   standing in the room, so what you can see from across the court is exactly
   what you read when you lean in.
   ============================================================ */
const C = ART.COL, I = ART.INK, W = ART.words, GL = ART.glyph;

/* ============================================================
   ROOM 1 — THE GATEHOUSE COURT
   Six gargoyles on the wall-walk, and a stone face in the well cover whose
   eyes roll four ways. A wall of shields with one taken down from every row,
   and a strongbox that wants four of them. And the keep door: five pins, a
   raven, and a ring of keys that only fits if you think about which end of a
   key goes in first.
   ============================================================ */
const V = { stone: '#2a2436', stoneLight: '#4a4458', stoneEdge: '#6a6380', dark: '#0d0a16', deep: '#171126', wall: '#1f1929',
            wood: '#4a3823', woodDark: '#241a10', woodLip: '#6b5334', brass: '#c9a04a', brassDark: '#8a7430', gold: '#e6c66a',
            parch: '#d9cba6', ink: '#3a2d1c', iron: '#3a3244', ironLight: '#5c5470', glint: '#e0d0a0', glow: '#ffb45e', bolt: '#cfd6ff' };

/* ---- the parapet: six gargoyles, each with something different to stare at ---- */
const GAZE = 'ESWWNE';
function gargoyle(dir, eye = AMBER) {
  // the body never changes; only where it is looking
  const wing = (s) => `<path d="M${50 + s * 24} 64L${50 + s * 50} 26L${50 + s * 46} 48L${50 + s * 54} 52L${50 + s * 42} 62L${50 + s * 46} 72L${50 + s * 28} 80Z" fill="#30275a"/><path d="M${50 + s * 24} 64L${50 + s * 50} 26" stroke="${ROCK.lit}" stroke-width="2.4"/>`;
  const body = wing(-1) + wing(1) + `<path d="M20 94Q12 60 34 50H66Q88 60 80 94Z" fill="#4c4084"/><path d="M20 94Q12 60 34 50H44Q28 62 32 94Z" fill="#8d7dc8"/><path d="M40 94V74M60 94V74" stroke="#1f1840" stroke-width="3"/><path d="M27 93h17M56 93h17" stroke="#1f1840" stroke-width="7" stroke-linecap="round"/>`
    + slab(rect(12, 95, 76, 15), 0, -4, '#d8ccfa', '#5f5098');
  const head = `<path d="M-19 -13Q-21 -25 -8 -23L-13 -39L4 -23Q14 -23 20 -13L41 -6Q46 0 40 7L20 12Q10 22 -8 20Q-22 16 -19 -13Z" fill="#8171bc"/><path d="M-16 6Q0 14 24 8L40 7L20 12Q10 22 -8 20Q-15 17 -16 6Z" fill="#4c4084"/><path d="M-8 -23L-13 -39L4 -23Q14 -23 20 -13L41 -6" fill="none" stroke="#e0d6ff" stroke-width="2.6" stroke-linejoin="round"/><path d="M23 6L41 3" stroke="#1f1840" stroke-width="2.6" stroke-linecap="round"/><circle cx="8" cy="-7" r="6" fill="#1f1840"/><circle cx="9.5" cy="-7.5" r="3.2" fill="${eye}"/>`;
  const turn = { E: '', W: 'scale(-1 1)', N: 'rotate(-82)', S: 'rotate(82)' }[dir];
  return body + `<g transform="translate(50 38) ${turn}">${head}</g>`;
}
const gargRow = GAZE.split('').map((d, i) => `<g transform="translate(${i * 112} 0)">${gargoyle(d)}</g>`).join('');   // 660 x 110
const gargArt = { w: 720, h: 230, body: `<defs>${fade('gr-s', [0, '#1b1948'], [1, '#5d3b78'])}${glow('gr-m', '#f3e6c0', 0.6)}${fade('gr-w', [0, '#6d5da6'], [1, '#2b2350'])}</defs><path d="M0 0H720V190H0Z" fill="url(#gr-s)"/>${stars(26, 0, 0, 720, 120, 5)}<circle cx="372" cy="118" r="230" fill="url(#gr-m)"/><circle cx="372" cy="118" r="106" fill="#f8eecb"/><circle cx="336" cy="80" r="18" fill="#e8dab0"/><circle cx="418" cy="128" r="26" fill="#e8dab0"/>`
  + some(14, (i) => `<path d="M${20 + (i * 137) % 690} ${(i * 53) % 130}l-6 28" stroke="#c9d2ff" stroke-width="1.8" opacity=".4"/>`) + face(rect(0, 188, 720, 42), 'url(#gr-w)') + bricks(0, 188, 720, 42, { row: 21, len: 58, seam: ROCK.seam, seed: 3, a: 0.5 }) + slab(rect(0, 176, 720, 13), 0, -5, '#c9baf6', '#5f5098') + `<g transform="translate(30 62)">${gargRow}</g>` };

/* ---- the shield wall: four rows, each a pattern with one shield gone ---- */
const TINCT = { crown: ['#d2452f', '#8f2632', '#ffe0a0'], tower: ['#3d7fd6', '#26508f', '#ffe0a0'], raven: ['#fbf3df', '#cfc3b4', '#241c38'], key: ['#43a765', '#2a6e48', '#ffe0a0'], cross: ['#37324c', '#1c1930', '#fff3dc'], star: ['#9a63d2', '#633a96', '#ffe0a0'] };   // the field, its shaded half, the charge
const ROWS = [
  ['crown', 'tower', 'crown', 'tower', null, 'tower'],
  ['raven', 'raven', 'key', 'raven', 'raven', null],
  ['star', 'cross', 'tower', null, 'cross', 'star'],
  ['raven', 'star', 'cross', null, 'star', 'cross'],
];
const MISSING = ['crown', 'key', 'tower', 'raven'];             // what would finish each row, top row first
const shieldPath = (x, y, w, h) => `M${x} ${y}h${w}v${(h * .5).toFixed(1)}q0 ${(h * .3).toFixed(1)} ${-w / 2} ${(h * .5).toFixed(1)}q${-w / 2} ${(-h * .2).toFixed(1)} ${-w / 2} ${(-h * .5).toFixed(1)}Z`;
const shield = (x, y, w, h, charge) => {
  const [field, shaded, ink] = TINCT[charge];
  return `<path d="${shieldPath(x + w * .05, y + h * .05, w, h)}" fill="#0c0818" opacity=".45"/><path d="${shieldPath(x, y, w, h)}" fill="${shaded}"/><path d="M${x} ${y}h${w / 2}v${h}q${-w / 2} ${n1(-h * .2)} ${-w / 2} ${n1(-h * .5)}Z" fill="${field}"/>`
    + `<path d="M${x} ${n1(y + h * .5)}V${y}H${x + w}" fill="none" stroke="#fff6e0" stroke-width="${n1(w * .045)}" opacity=".75"/>` + GL(charge, x + w * .21, y + h * .13, w * .58, ink);
};
const shieldRows = (() => {
  let b = '';
  ROWS.forEach((row, r) => {
    const y = 34 + r * 166;
    b += slab(rect(16, y + 30, 54, 44), -3, -3, '#fff0c4', V.brass) + W(43, y + 63, ['I', 'II', 'III', 'IV'][r], { size: 28, fill: '#2a1a0c', weight: 700 });
    b += inkline(`M84 ${y - 8}H624`, '#120d1e', 10, 'stroke-linecap="round"') + inkline(`M84 ${y - 11}H624`, ROCK.lit, 2.4, 'stroke-linecap="round"');
    row.forEach((ch, c) => {
      const x = 92 + c * 90;
      b += `<path d="M${x + 39} ${y - 8}v11" stroke="#120d1e" stroke-width="5"/>`;
      // a shield that is gone leaves its hook, and the clean stone it kept the weather off
      b += ch ? shield(x, y, 78, 104, ch) : `<path d="${shieldPath(x, y, 78, 104)}" fill="#b8a8ec" opacity=".5"/><path d="${shieldPath(x, y, 78, 104)}" fill="none" stroke="#e6ddff" stroke-width="2.6" stroke-dasharray="7 7" opacity=".8"/>`;
    });
  });
  return b;
})();
const shieldsArt = { w: 640, h: 700, body: `<defs>${across('sw-a', [0, '#4a3d7c'], [1, '#6757a0'])}</defs>` + face(rect(0, 0, 640, 700), 'url(#sw-a)') + bricks(0, 0, 640, 700, { row: 70, len: 160, seam: ROCK.seam, sw: 3.4, seed: 21, pale: ROCK.lit, odd: 0.1, a: 0.5 }) + shieldRows };

/* ---- the strongbox: six enamel shields, and it takes four ---- */
const STUDS = ['crown', 'tower', 'raven', 'key', 'cross', 'star'];
const boxFig = ART.svg(620, 360, (() => {
  let b = `<defs>${fade('bx-w', [0, '#935a3e'], [1, '#4a2a26'])}${across('bx-i', [0, '#8f86b0'], [0.35, '#4c4468'], [1, '#2a2440'])}</defs>` + slab(rect(18, 18, 590, 334), -8, -8, OAK.lit, 'url(#bx-w)') + planks(18, 18, 590, 334, { n: 5, lie: true, joints: 5, seed: 3, seam: OAK.seam, sw: 3.4, nail: 0 });
  [48, 578].forEach(x => b += slab(rect(x - 18, 18, 36, 334), -3, 0, '#c9c0e6', 'url(#bx-i)') + dots([[x, 44], [x, 120], [x, 250], [x, 326]], 6, '#15102a') + dots([[x - 1.6, 42], [x - 1.6, 118], [x - 1.6, 248], [x - 1.6, 324]], 2.2, '#e6ddff'));
  STUDS.forEach((ch, i) => {
    const y = 52 + Math.floor(i / 3) * 146, cx = 118 + (i % 3) * 156;
    b += `<g data-key="${ch}"><rect x="${cx - 8}" y="${y - 10}" width="110" height="132" fill="#24121c"/><path d="M${cx - 8} ${y + 122}H${cx + 102}V${y - 10}" fill="none" stroke="${OAK.lit}" stroke-width="3" opacity=".8"/>${shield(cx + 8, y, 78, 104, ch)}`
      + `<rect class="hit-show" x="${cx - 6}" y="${y - 8}" width="106" height="128" fill="none" stroke="#ffe08a" stroke-width="6"/></g>`;
  });
  return b;
})());
function boxBody(open) {
  let b = `<defs>${fade('sb-w', [0, '#935a3e'], [1, '#3a1f22'])}</defs><ellipse cx="66" cy="89" rx="68" ry="5" fill="#0c0818" opacity=".55"/>` + slab(rect(8, 36, 116, 52), -5, 0, OAK.lit, 'url(#sb-w)') + planks(8, 36, 116, 52, { n: 3, lie: true, joints: 3, seed: 6, seam: OAK.seam, nail: 0 }) + [22, 66, 110].map((x) => slab(rect(x - 6, 36, 12, 52), -2, 0, '#c9c0e6', '#3c3558') + dots([[x, 46], [x, 78]], 2, '#e6ddff')).join('');
  if (open) b += slab([[18, 2], [114, 2], [126, 34], [6, 34]], 0, -4, OAK.lit, '#4a2a26') + `<path d="M8 34H124V48H8Z" fill="#12080e"/><path d="M14 45q12 -9 24 -2q14 -9 28 0q14 -8 26 0q10 -5 18 2" fill="none" stroke="#e0b868" stroke-width="4"/>` + inkline('M38 40l44 -14l5 12', '#12080e', 9, 'stroke-linecap="round" stroke-linejoin="round"') + inkline('M38 39l44 -14l5 12', '#c9c0e6', 5, 'stroke-linecap="round" stroke-linejoin="round"');
  else {
    b += slab(rect(4, 14, 124, 23), -5, -6, '#ffd3a0', '#7a4634') + `<path d="M4 37H128" stroke="${OAK.seam}" stroke-width="3"/>`;
    STUDS.forEach((ch, i) => b += `<path d="${shieldPath(18 + i * 17, 17, 11, 15)}" fill="${TINCT[ch][1]}"/><path d="${shieldPath(18 + i * 17, 17, 6, 14)}" fill="${TINCT[ch][0]}"/>`);
  }
  return b;
}

/* ---- the well, the face in its cover, and what the bucket brings up ---- */
/** The face in the well's cover, from straight above: the lock has it in the middle, and its eyes go where they are sent. */
const stoneFace = `<svg viewBox="0 0 100 100" aria-hidden="true"><defs>${fade('we-f', [0, '#b9abe8'], [1, '#6a5ca6'])}</defs><circle cx="47" cy="47" r="46" fill="#f0eaff"/><circle cx="50.5" cy="50.5" r="46" fill="url(#we-f)"/><path d="M22 37q12 -10 23 -1M56 36q11 -9 23 1" fill="none" stroke="#3a2f66" stroke-width="4.5" stroke-linecap="round"/><ellipse cx="34" cy="48" rx="12" ry="9" fill="#f8f2ff"/><ellipse cx="67" cy="48" rx="12" ry="9" fill="#f8f2ff"/><g class="rolls" fill="#1a1430"><circle cx="34" cy="48" r="5.5"/><circle cx="67" cy="48" r="5.5"/></g><path d="M50 49l-7 16h13M35 77q15 7 31 0" fill="none" stroke="#3a2f66" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function wellBody(open) {
  let b = `<defs>${across('we-s', [0, '#c9baf6'], [0.12, '#8171bc'], [0.55, '#4d4082'], [1, '#231a42'])}${fade('we-r', [0, '#7a4a54'], [1, '#3a2238'])}${fade('we-w', [0, '#7a4a34'], [1, '#3a1f22'])}</defs><ellipse cx="112" cy="238" rx="122" ry="12" fill="#0c0818" opacity=".55"/>`;
  b += face(rect(34, 60, 14, 130), 'url(#we-w)') + side(rect(34, 60, 14, 130), -4, 0, OAK.lit) + face(rect(172, 60, 14, 130), 'url(#we-w)') + side(rect(172, 60, 14, 130), -4, 0, OAK.lit) + slab([[2, 70], [52, 14], [168, 14], [218, 70]], 0, -5, '#e8a88c', 'url(#we-r)') + inkline('M14 57H206M27 42H193M40 28H180M52 14L44 28M84 14L80 28M116 14V28M148 14L152 28M62 28L54 42M98 28L95 42M134 28L137 42M168 28L176 42M46 42L36 57M80 42L74 57M116 42V57M150 42L156 57M184 42L194 57M28 57L18 70M64 57L56 70M100 57L97 70M136 57L140 70M172 57L180 70', '#1f1226', 2.2, 'opacity=".7"');
  b += face(rect(44, 88, 132, 16), 'url(#we-w)') + inkline('M44 89H176', OAK.lit, 3) + inkline(some(7, (i) => `M${96 + i * 4.6} 86v20`), '#e0b87c', 3) + inkline('M188 96h20v26', '#120d1e', 8, 'stroke-linecap="round" stroke-linejoin="round"') + inkline('M188 95h20v26', '#c9c0e6', 4, 'stroke-linecap="round" stroke-linejoin="round"') + inkline(`M110 104V${open ? 150 : 178}`, '#e0b87c', 4);
  b += `<path d="M6 196V222Q6 242 110 242T214 222V196Z" fill="url(#we-s)"/><path d="M6 218Q8 236 110 236T214 218M28 208V228M62 214V236M98 216V240M134 216V240M168 213V234M196 206V226" fill="none" stroke="${ROCK.seam}" stroke-width="2.6" opacity=".7"/><ellipse cx="110" cy="196" rx="104" ry="30" fill="#8171bc"/><path d="M6 196A104 30 0 0 1 214 196" fill="none" stroke="#e6ddff" stroke-width="3"/>`;
  if (open) {
    b += `<ellipse cx="110" cy="197" rx="84" ry="21" fill="#07050f"/><path d="M27 200A84 21 0 0 0 193 200" fill="none" stroke="#5a4b92" stroke-width="4"/><g transform="rotate(12 176 206)"><ellipse cx="176" cy="211" rx="58" ry="15" fill="#2c1620"/><ellipse cx="176" cy="206" rx="58" ry="15" fill="#8a5238"/><path d="M152 194v25M176 191v30M200 194v25" stroke="${OAK.seam}" stroke-width="2"/></g>`;
    b += face([[88, 150], [132, 150], [126, 190], [94, 190]], '#6d4336') + side([[88, 150], [132, 150], [126, 190], [94, 190]], -4, -2, OAK.lit) + inkline('M89 162H131M92 178H128', '#c9c0e6', 3) + `<path d="M90 151q20 -26 40 0" fill="none" stroke="#c9c0e6" stroke-width="3"/><circle cx="112" cy="156" r="11" fill="none" stroke="${AMBER}" stroke-width="3.6"/><path d="M106 166l-4 16M112 167v17M118 166l5 15" stroke="${AMBER}" stroke-width="3.6" stroke-linecap="round"/>`;
  } else {
    b += `<ellipse cx="110" cy="197" rx="84" ry="21" fill="#8a5238"/><path d="M26 197A84 21 0 0 1 194 197" fill="none" stroke="${OAK.lit}" stroke-width="3"/><path d="M56 183v29M82 178v38M138 178v38M164 183v29" stroke="${OAK.seam}" stroke-width="2.4"/>`;
    b += `<ellipse cx="110" cy="200" rx="36" ry="18" fill="#2c1620"/><ellipse cx="110" cy="196" rx="36" ry="18" fill="#a899dc"/><path d="M74 196A36 18 0 0 1 146 196" fill="none" stroke="#f0eaff" stroke-width="2.4"/><path d="M88 190q8 -6 15 0M117 190q8 -6 15 0" fill="none" stroke="#3a2f66" stroke-width="2.6"/><ellipse cx="96" cy="195" rx="6" ry="4.5" fill="#f8f2ff"/><ellipse cx="124" cy="195" rx="6" ry="4.5" fill="#f8f2ff"/><circle cx="96" cy="195" r="3" fill="#1a1430"/><circle cx="124" cy="195" r="3" fill="#1a1430"/><path d="M110 195l-4 8h8M100 208q10 4 20 0" fill="none" stroke="#3a2f66" stroke-width="2.4" stroke-linecap="round"/>`;
  }
  return b;
}
const KEYS = { crown: [3, 1, 4, 2, 5], raven: [2, 5, 1, 4, 3], tower: [4, 2, 5, 1, 3], skull: [1, 3, 2, 5, 4], bell: [5, 4, 2, 3, 1] };   // teeth, bow to tip
const DOOR_KEY = 'raven';
const PINS = KEYS[DOOR_KEY].slice().reverse();                  // the keyhole is at the right-hand end: the tip goes in first, to the far pin
const keysFig = ART.svg(680, 470, (() => {
  let b = `<defs>${across('ky-b', [0, '#fff0c4'], [0.24, '#e2b85c'], [0.6, '#b0803a'], [1, '#6d4a20'])}</defs><path d="M46 58Q340 -12 634 58" fill="none" stroke="#15102a" stroke-width="13" stroke-linecap="round"/><path d="M46 56Q340 -14 634 56" fill="none" stroke="#8f86b0" stroke-width="9" stroke-linecap="round"/><path d="M50 52Q340 -17 630 52" fill="none" stroke="#e6ddff" stroke-width="2.6" stroke-linecap="round"/>`;
  Object.keys(KEYS).forEach((id, i) => {
    const x = 92 + i * 124, teeth = KEYS[id].map((n, k) => `M${x} ${214 + k * 42}h${11 + n * 13}v24h${-11 - n * 13}Z`).join('');
    b += `<path d="M${x} ${n1(40 - Math.sin(Math.PI * (x - 46) / 588) * 16)}V80" stroke="#8f86b0" stroke-width="6"/><g transform="translate(5 6)" fill="#0c0612" opacity=".5"><circle cx="${x}" cy="118" r="42"/><path d="M${x - 9} 156h18v272h-18Z${teeth}"/></g>`;
    b += `<path d="${teeth}" fill="#c4933f"/><path d="${KEYS[id].map((n, k) => `M${x + 9} ${215.500 + k * 42}h${2 + n * 13}`).join('')}" stroke="#ffe9b0" stroke-width="3"/><path d="M${x - 9} 156h18v272h-18Z" fill="url(#ky-b)"/><circle cx="${x}" cy="118" r="42" fill="url(#ky-b)"/><circle cx="${x}" cy="118" r="31" fill="#4a3014"/>` + GL(id, x - 20, 98, 40, '#ffe9b0');
  });
  return b;
})());
const lockPlate = `<svg viewBox="0 0 420 96" style="max-width:420px"><defs>${fade('lp-i', [0, '#7a7298'], [1, '#322b4c'])}</defs>`
  + slab(rect(6, 8, 408, 82), -4, -4, '#c9c0e6', 'url(#lp-i)') + dots([[18, 20], [402, 78], [18, 78]], 4, '#15102a')
  + `<circle cx="64" cy="49" r="31" fill="${V.brass}"/><circle cx="64" cy="49" r="25" fill="#4a3014"/>` + GL(DOOR_KEY, 46, 31, 36, '#ffe9b0')
  + [0, 1, 2, 3, 4].map(i => `<path d="M${118 + i * 40} 26h22v46h-22Z" fill="#0f0b1f"/><path d="M${118 + i * 40} 72h22v-46" fill="none" stroke="#c9c0e6" stroke-width="2"/>`).join('')
  + `<circle cx="366" cy="42" r="13" fill="#0f0b1f"/><path d="M360 46h12l5 28h-22Z" fill="#0f0b1f"/>`
  + `<path d="M404 18h-30" stroke="${AMBER}" stroke-width="4.5" stroke-linecap="round"/><path d="M376 9l-13 9l13 9Z" fill="${AMBER}"/></svg>`;
function doorBody(st) {
  const arch = (x0, x1, top, yb) => { const c = (x0 + x1) / 2, w = (x1 - x0) / 2; return `M${x0} ${yb}V${top + w * .92}Q${x0} ${top + w * .34} ${c} ${top}Q${x1} ${top + w * .34} ${x1} ${top + w * .92}V${yb}Z`; };
  let b = `<defs>${across('dr-s', [0, '#a899dc'], [0.5, '#7565b0'], [1, '#4d4082'])}${fade('dr-w', [0, '#8a5238'], [0.5, '#5f3629'], [1, '#2c1620'])}${glow('dr-c', AMBER, 0.75)}</defs><path d="${arch(2, 158, 0, 250)}" fill="url(#dr-s)"/><path d="M2 206H20M2 160H20M2 114H21M140 206H158M140 160H158M139 114H158M8 70L27 78M30 32L44 46M130 32L116 46M152 70L133 78M80 0V20" stroke="${ROCK.seam}" stroke-width="2.6" opacity=".75"/>`;
  if (st.solved) {
    b += `<path d="${arch(20, 140, 20, 250)}" fill="#07050f"/><path d="M96 250V120M120 250V140" stroke="#1d1640" stroke-width="7"/>` + [[74, 178], [92, 158], [110, 176]].map(([x, y]) => `${lit('dr-c', x, y - 8, 30)}<path d="M${x - 3} ${y}h6v26h-6z" fill="#e8dcc0"/><path d="M${x} ${y - 1}q-5 -6 0 -16q5 10 0 16z" fill="#ffe0a0"/>`).join('') + `<path d="M20 250V80Q22 56 50 34L58 48V236Z" fill="#5f3629"/><path d="M58 48V236" stroke="${OAK.lit}" stroke-width="3.4"/><path d="M20 118L58 112M20 206L58 198" stroke="#15102a" stroke-width="9"/>`;
  } else {
    b += `<path d="${arch(20, 140, 20, 250)}" fill="url(#dr-w)"/><path d="M50 250V38M80 250V22M110 250V38" stroke="${OAK.seam}" stroke-width="3"/><path d="M22 248V80Q24 56 50 37" fill="none" stroke="${OAK.lit}" stroke-width="3"/>`;
    [94, 204].forEach(y => b += slab(rect(20, y, 120, 14), 0, -3, '#c9c0e6', '#3c3558') + dots([[30, y + 7], [54, y + 7], [84, y + 7], [128, y + 7]], 2.200, '#e6ddff'));
    b += slab(rect(90, 126, 46, 60), -3, -3, '#e6ddff', '#5c5480') + `<circle cx="113" cy="146" r="14" fill="${V.brass}"/>` + GL(DOOR_KEY, 103, 136, 20, '#241408') + `<circle cx="113" cy="170" r="4" fill="#0f0b1f"/><path d="M111 171h4l2 10h-8z" fill="#0f0b1f"/>`;
    // the bar's crank: a bare socket until the handle is found
    b += st.live ? inkline('M42 152h24v-26', '#0f0b1f', 11, 'stroke-linecap="round" stroke-linejoin="round"') + inkline('M42 151h24v-26', '#c9c0e6', 6, 'stroke-linecap="round" stroke-linejoin="round"') : slab(rect(34, 140, 20, 20), -2, -2, '#c9c0e6', '#5c5480') + `<rect x="39" y="145" width="10" height="10" fill="#07050f"/>`;
  }
  return b;
}

const POS1 = {
  shields:   { x: 1.5,   y: 31.8, w: 19.5, h: 39 },
  gargoyles: { x: 24.5,  y: 22.9, w: 41.25, h: 12.2 },
  strongbox: { x: 25.2,  y: 64.4, w: 8.1,  h: 10 },
  wellcover: { x: 39.4,  y: 54.4, w: 13.75, h: 26.7 },
  keepdoor:  { x: 68.75, y: 45.6, w: 10,   h: 27.8 },
};

const ROOM1 = {
  id:'gatehouse', name:'Room 1 — The Gatehouse Court', floor:'#1c1533', scene:'gatehouse',
  relays:[{el:'rl-gatehouse',mode:'pulse',period:3.6}],
  wrongVfx:'dim',
  intro:"The castle took you in from the storm. Then the portcullis came down behind you.",
  objective:"Find your way into the keep — <b>glowing rings</b> mark what there is to look at. Whatever opens a lock is somewhere else in the court.",
  entryBeat:"As the portcullis seats itself into the stone, every window in the keep goes dark at once — except one, high in the tower, which comes on.",
  entrySound:'thunder',
  completeText:"Five pins lift, and the keep door swings in on a hall of cold candles. Behind you in the court the well rope creaks — paying out, slowly, though no one is drawing water.",
  chain:`The six gargoyles on the wall-walk each look a different way, and the stone face in the well cover is shown the same six looks: ${GAZE.split('').join(', ')} → the bucket brings up a ring of five keys → every row of the shield wall runs to a pattern with one shield taken down, and the strongbox takes the four that are missing, top row first: ${MISSING.join(', ')} — it holds the crank for the keep door's bar → the door's lock wears a raven; the raven key's teeth, bow to tip, are ${KEYS[DOOR_KEY].join(', ')}, and since the keyhole is at the right-hand end the tip goes to the far pin: ${PINS.join(', ')}.`,
  objects:[
    { id:'gargoyles', icon:'🗿', name:'The Parapet', pos:POS1.gargoyles,
      desc:"Six of them along the wall-walk, spouting rain. The mason gave each one something different to stare at.",
      figure:ART.svg(gargArt.w, gargArt.h, gargArt.body),
      sprite:ART.sprite(POS1.gargoyles, 660, 110, gargRow) },
    { id:'wellcover', icon:'🪣', name:'The Well', pos:POS1.wellcover, ringAt:[50,80],
      desc:"A stone face is set into the well's oak cover. Its eyes roll four ways, and it wants to be shown six looks.",
      sprite:st=>ART.sprite(POS1.wellcover, 220, 244, wellBody(st.solved)),
      puzzle:{ type:'dirpad', made:'stone', opens:'stone', feel:'stone', from:['gargoyles'], slots:GAZE.length, answer:GAZE, labels:false, hub:stoneFace,
        miss:"The stone eyes roll back to the middle. That is not what it wanted to see.",
        hints:[
          "A face whose eyes roll four ways, and six places to fill. Something else in this court is looking at things — six of them, up on the wall.",
          "Each gargoyle on the parapet looks its own way: left, right, up at the sky, or down at you. Show the face each look in turn, from the left-hand gargoyle to the right-hand one.",
          `Right, down, left, left, up, right: ${GAZE.split('').join(', ')}.`
        ],
        solvedText:"The stone eyes settle and the cover slides aside. The bucket comes up heavy: a ring of five keys, hung down there out of the rain.",
        inside:{ name:"The gatekeeper's keys", figure:keysFig } } },
    { id:'shields', icon:'🛡️', name:'The Shield Wall', pos:POS1.shields,
      desc:"Four rows of the household's arms. Somebody has taken one shield down from every row, and the wall has kept its shape.",
      figure:ART.svg(shieldsArt.w, shieldsArt.h, shieldsArt.body),
      sprite:ART.sprite(POS1.shields, shieldsArt.w, shieldsArt.h, shieldRows) },
    { id:'strongbox', icon:'🧰', name:"Gatekeeper's Strongbox", pos:POS1.strongbox,
      desc:"Iron-bound, and no keyhole anywhere on it: six enamel shields on the lid, and it will take four of them.",
      sprite:st=>ART.sprite(POS1.strongbox, 130, 90, boxBody(st.solved)),
      puzzle:{ type:'press', opens:'lid', from:['shields'], figure:boxFig, slots:MISSING.length, repeat:true, answer:MISSING,
        miss:"The lid stays down, and the four you pressed spring back.",
        hints:[
          "Six little shields to press, four at a time. The same six devices hang on the wall by the gate — or most of them do.",
          "Each row of the shield wall runs to a pattern, and each has a pale patch where a shield is gone. Work out which shield would finish each row, and press them top row first.",
          `${MISSING.map((m, i) => i ? m : m[0].toUpperCase() + m.slice(1)).join(', ')}.`
        ],
        solvedText:"The lid lifts on a bed of straw with one thing in it: the crank handle for the keep door's bar." } },
    { id:'keepdoor', icon:'🚪', name:'The Keep Door', pos:POS1.keepdoor, needs:'strongbox',
      desc:"The bar is cranked back. What holds the door now is its lock: five pins behind a raven, and the keyhole at the right-hand end.",
      deadDesc:"Barred from the inside. There is a square socket where a crank handle belongs, and no handle in it.",
      sprite:st=>ART.sprite(POS1.keepdoor, 160, 252, doorBody(st)),
      puzzle:{ type:'levels', opens:'door', from:['wellcover'], cols:5, max:5, answer:PINS, plate:lockPlate, scale:false, tryLabel:'Try the door',
        miss:"The pins drop back. Nothing gave.",
        hints:[
          "Five pins to lift, under a raven. The keys from the well each carry a different device on the bow.",
          "The raven key has five teeth, each a different length: that is how high each pin has to go. But look where the keyhole is — a key goes in tip first, so its tip ends up under the far pin.",
          `From the left: ${PINS.join(', ')}.`
        ],
        solvedText:"Five pins lift together, and a door that has not opened in forty years opens." } },
  ]
};

/* ============================================================
   ROOM 2 — THE LIBRARY
   A game of chess left standing, and a cabinet whose letter wheels wear the
   white pieces. A music box in the cabinet, and an organ whose five pipes
   are its five teeth in another order. Nine volumes on the mantel with four
   gone, a ribbon in each gap, and a lectern ringed in the ribbons' colours.
   And a painted ceiling with something too small to see beside four of its
   beasts — until the lectern gives up its opera glass.
   ============================================================ */

/* ---- the chess table: a game left standing ---- */
const FILES = 'abcdefgh';
const BOARD = [   // piece, side, file, rank
  ['pawn', 'w', 'c', 4], ['knight', 'w', 'a', 3], ['bishop', 'w', 'g', 5], ['rook', 'w', 'e', 1], ['queen', 'w', 'd', 7], ['king', 'w', 'h', 1],
  ['pawn', 'b', 'f', 6], ['knight', 'b', 'h', 6], ['bishop', 'b', 'b', 2], ['rook', 'b', 'c', 8], ['queen', 'b', 'g', 2], ['king', 'b', 'e', 8],
];
const CABINET_PIECES = ['pawn', 'knight', 'bishop', 'rook', 'queen'];
const CABINET = CABINET_PIECES.map(pc => BOARD.find(x => x[0] === pc && x[1] === 'w')[2].toUpperCase()).join('');
const SQ = 54, BOARD_W = SQ * 8 + 60;
const boardBody = (() => {
  const ox = 44, oy = 12;
  let b = slab(rect(0, 0, BOARD_W, BOARD_W), 6, 6, '#ffc890', '#4a2430') + `<path d="M${ox} ${oy}h${SQ * 8}v${SQ * 8}h${-SQ * 8}Z" fill="#f0dcb4"/><path d="${some(64, (i) => (((i >> 3) + (i & 7)) % 2 ? `M${ox + (i & 7) * SQ} ${oy + (i >> 3) * SQ}h${SQ}v${SQ}h${-SQ}Z` : ''))}" fill="#a3603e"/><path d="M${ox} ${oy + SQ * 8}V${oy}H${ox + SQ * 8}" fill="none" stroke="#24111c" stroke-width="4"/>`;
  // ranks up the side and files along the bottom, as on any board
  for (let i = 0; i < 8; i++) {
    b += W(ox - 20, oy + i * SQ + SQ / 2 + 8, String(8 - i), { size: 22, fill: '#ffe0b0', weight: 700 });
    b += W(ox + i * SQ + SQ / 2, oy + 8 * SQ + 33, FILES[i], { size: 26, fill: '#ffe0b0', weight: 700 });
  }
  BOARD.forEach(([pc, side, f, r]) => {
    const x = ox + FILES.indexOf(f) * SQ + 5, y = oy + (8 - r) * SQ + 4;
    b += `<g stroke="${side === 'w' ? '#24111c' : '#ffe0b0'}" stroke-width="1.2" stroke-linejoin="round">${GL(pc, x, y, SQ - 10, side === 'w' ? '#fffaf0' : '#24111c')}</g>`;
  });
  return b;
})();
const chessBody = `<ellipse cx="105" cy="205" rx="92" ry="7" fill="#12081a" opacity=".6"/>` + inkline('M42 152L28 202M168 152L184 202M105 152V204', '#3a1f28', 10, 'stroke-linecap="round"') + inkline('M45 152L31 200M171 152L187 200M108 152V202', '#d99a70', 2.4, 'stroke-linecap="round"')
  + slab([[8, 142], [202, 142], [196, 158], [14, 158]], 0, -6, '#ffc890', '#6d3d33') + ART.inset(30, 0, 146, 146, BOARD_W + 6, BOARD_W + 6, boardBody);

/* ---- the curio cabinet, and the music box in it ---- */
function cabinetBody(open) {
  let b = `<defs>${fade('cb-w', [0, '#a3603e'], [1, '#4a2430'])}${fade('cb-g', [0, '#6f7fa8'], [1, '#2f2a50'])}</defs>` + slab([[4, 16], [106, 16], [96, 3], [14, 3]], -2, -3, '#ffc890', '#7a4538') + slab(rect(8, 16, 94, 134), -4, 0, '#ffc890', 'url(#cb-w)') + slab([[4, 150], [106, 150], [96, 160], [14, 160]], -2, -2, '#ffc890', '#4a2430');
  if (open) {
    b += `<path d="M16 24H94V142H16Z" fill="#1a0c18"/><path d="M16 24L-4 32V150L16 142ZM94 24L114 32V150L94 142Z" fill="#5a6a98" opacity=".75"/><path d="M16 24L-4 32V150L16 142ZM94 24L114 32V150L94 142Z" fill="none" stroke="#8a4f38" stroke-width="4"/>` + slab(rect(16, 124, 78, 6), 0, -2, '#ffc890', '#5a3030') + slab(rect(27, 94, 56, 28), -3, -4, '#ffd9a0', '#935a3e') + face(rect(34, 86, 42, 6), V.brass) + inkline('M83 104h13v-11', V.brass, 4, 'stroke-linecap="round"') + `<path d="M40 104h30" stroke="#ffd98a" stroke-width="3"/>`;
  } else {
    b += [16, 57].map((x) => `<rect x="${x}" y="24" width="37" height="118" fill="url(#cb-g)"/><path d="M${x + 3} 80l28 -50h-14l-14 25z" fill="#dfe6ff" opacity=".28"/><path d="M${x} 142V24H${x + 37}" fill="none" stroke="#2a1220" stroke-width="3"/><path d="M${x + 5} 100h27" stroke="#2a1a3a" stroke-width="4"/>`).join('') + `<path d="M24 98v-14q0 -8 6 -8t6 8v14zM68 98q-2 -16 8 -18q10 2 8 18z" fill="#1f1636"/>`;
    b += slab(rect(27, 68, 56, 19), -2, -2, '#fff0c4', V.brass) + [0, 1, 2, 3, 4].map(i => `<path d="M${31.5 + i * 10} 71.500h7.500v12h-7.500z" fill="#1c0f14"/>`).join('');
  }
  return b;
}
const TEETH = [3, 5, 1, 4, 2];                        // how long each lane's tooth is, top lane first (1 is the shortest)
const STRIP = [2, 0, 3, 1, 4, 0, 2];                 // which lane is punched, column by column, in the order they reach the comb
const PITCH = { 1: 784, 2: 659, 3: 587, 4: 523, 5: 440 };      // the shorter the tooth (or the pipe), the higher the note
const musicFig = ART.svg(700, 330, (() => {
  let b = `<defs>${fade('mb-w', [0, '#a3603e'], [1, '#54303a'])}${fade('mb-s', [0, '#f4f7ff'], [1, '#8f9ab8'])}</defs>` + slab(rect(14, 44, 196, 246), -6, -6, '#ffc890', 'url(#mb-w)') + face(rect(26, 56, 172, 222), '#2a1220');
  // the crank, and which way it turns
  b += inkline('M60 24H110', '#6d4a20', 10, 'stroke-linecap="round"') + inkline('M60 22H110', '#ffe0a0', 4, 'stroke-linecap="round"') + `<circle cx="60" cy="24" r="10" fill="${V.brass}"/><circle cx="110" cy="24" r="9" fill="#935a3e"/><path d="M104 18a8 8 0 0 1 9 -1" stroke="#ffc890" stroke-width="2.6" fill="none"/>`;
  const lane = (i) => 92 + i * 42;
  // the comb: one steel tooth to a lane, five lengths
  b += face(rect(40, 70, 26, 206), '#6a7494') + inkline('M42 70V276', '#e6ecff', 3) + dots([[53, 84], [53, 262]], 4, '#2a2f48');
  TEETH.forEach((len, i) => b += `<rect class="tooth" data-note="${PITCH[len]}" x="64" y="${lane(i) - 7}" width="${24 + len * 22}" height="14" fill="url(#mb-s)"/><path d="M64 ${lane(i) + 7}h${24 + len * 22}" stroke="#4a5270" stroke-width="2.4"/>`);
  // the paper strip, feeding in towards the comb
  b += ART.paper(200, 66, 486, 210, { fill: '#f7ebcb' });
  for (let c = 0; c < STRIP.length; c++) b += `<path d="M${238 + c * 62} 70V272" stroke="#c4a878" stroke-width="1.6" stroke-dasharray="3 6" opacity=".8"/>`;
  for (let i = 0; i < 5; i++) b += `<path d="M202 ${lane(i)}H684" stroke="#d9c69c" stroke-width="1.6"/>`;
  STRIP.forEach((ln, c) => b += `<rect class="punched" data-mark="${c}" x="${226 + c * 62}" y="${lane(ln) - 9}" width="24" height="18" rx="2" fill="#2a1220"/>`);
  b += `<path d="M640 302H560" stroke="#ffd98a" stroke-width="5" stroke-linecap="round"/><path d="M556 302l16 -10v20Z" fill="#ffd98a"/>`;
  return b;
})());
const ORGAN_PIPES = [4, 1, 5, 2, 3];                  // each pipe's length, left to right (1 is the shortest)
const ORGAN = STRIP.map(ln => ORGAN_PIPES.indexOf(TEETH[ln]) + 1).join('');
const TUNE = STRIP.map(ln => PITCH[TEETH[ln]]);
const organBody = (() => {
  let b = `<defs>${across('or-p', [0, '#fff3d0'], [0.22, '#e0bd78'], [0.55, '#a87c46'], [1, '#5a3a34'])}${fade('or-w', [0, '#7a4538'], [1, '#3a1f28'])}</defs>` + slab([[10, 122], [160, 66], [310, 122], [310, 420], [10, 420]], -4, -5, '#ffc890', 'url(#or-w)') + `<path d="M24 318V130L160 80L296 130V318Z" fill="#1f0f1e"/><path d="M24 130L160 80L296 130" fill="none" stroke="#12081a" stroke-width="5"/>`;
  ORGAN_PIPES.forEach((len, i) => {
    const x = 34 + i * 56, h = 104 + (len - 1) * 51, top = 316 - h;
    b += `<g data-key="${i + 1}" data-note="${PITCH[len]}"><rect x="${x}" y="${top}" width="40" height="${h}" fill="url(#or-p)"/><ellipse cx="${x + 20}" cy="${top}" rx="20" ry="5" fill="#fff3d0"/><ellipse cx="${x + 20}" cy="${top}" rx="14" ry="3" fill="#2a1220"/>`
      + `<path d="M${x + 8} ${top + h - 46}h24l-5 13h-14Z" fill="#1c0a14"/><path d="M${x + 7} ${top + h - 47}h26" stroke="#fff3d0" stroke-width="2.4"/>`
      + `<path d="M${x + 5} 316h30l-9 30h-12Z" fill="#a87c46"/><path d="M${x + 5} 316l9 30h5l-7 -30z" fill="#ffe6b0"/></g>`;
  });
  b += slab(rect(18, 346, 284, 20), 0, -5, '#ffc890', '#6d3d33') + face(rect(18, 366, 284, 38), '#160a12');
  for (let k = 0; k < 14; k++) b += `<path d="M${24 + k * 19.6} 370h17v30h-17z" fill="${[2, 5, 9, 12].includes(k) ? '#2a1220' : '#fff3dc'}"/>`;
  return b + inkline('M24 400H298', '#a3603e', 3);
})();
const organFig = ART.svg(320, 426, organBody);

/* ---- the mantel: nine volumes, four gone, a ribbon left in every gap ---- */
const VOLUMES = { 1: ['#a33d48', '#6d2436'], 2: ['#2f7480', '#1c4858'], 4: ['#a8703a', '#6d4024'], 5: ['#6a55a8', '#40306e'], 8: ['#3f7a5a', '#24503e'] };
const RIBBONS = { 3: 'red', 6: 'blue', 7: 'green', 9: 'yellow' };
const LECTERN_RINGS = ['yellow', 'red', 'green', 'blue'];
const LECTERN = LECTERN_RINGS.map(c => Object.keys(RIBBONS).find(n => RIBBONS[n] === c)).join('');
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
const mantelArt = { w: 560, h: 160, body: (() => {
  let b = slab(rect(0, 147, 560, 13), 0, -4, '#ffcf98', '#6a4a72');
  b += slab([[6, 146], [6, 70], [28, 80], [28, 146]], -2, -3, '#c9c0e6', '#4a4468') + slab([[554, 146], [554, 70], [532, 80], [532, 146]], 2, -3, '#c9c0e6', '#4a4468');
  for (let n = 1; n <= 9; n++) {
    const x = 34 + (n - 1) * 55;
    if (VOLUMES[n]) {
      const y = 30 + (n % 3) * 8, h = 116 - (n % 3) * 8;
      b += `<path d="M${x} ${y}h50v${h}h-50Z" fill="${VOLUMES[n][1]}"/><path d="M${x} ${y}h33v${h}h-33Z" fill="${VOLUMES[n][0]}"/><path d="M${x + 1.5} ${y + h}V${y + 1.5}H${x + 49}" fill="none" stroke="#ffd9b0" stroke-width="2.6" opacity=".7"/>`
        + `<path d="M${x + 2} ${44 + (n % 3) * 8}h46M${x + 2} 132h46" stroke="#ffd98a" stroke-width="3.4"/>`
        + W(x + 25, 98, ROMAN[n], { size: 24, fill: '#ffe6a8', weight: 700, face: 'body' });   // the book face: a blackletter V reads as a U
    } else {
      // where a book stood: clean wood, and a ribbon tied in a bow, lying where the book was
      const c = C[RIBBONS[n]], cx = x + 25, cy = 116;
      b += `<path d="M${x + 3} 143h44" stroke="#ffe6c4" stroke-width="5" opacity=".5"/>`
        + `<path d="M${cx - 3} ${cy + 4}L${cx - 12} 144l5 -2l3 4ZM${cx + 3} ${cy + 4}L${cx + 12} 144l-5 -2l-3 4Z" fill="${c}" stroke="#24111c" stroke-width="1.2" stroke-linejoin="round"/>`
        + `<path d="M${cx} ${cy}C${cx - 8} ${cy - 16} ${cx - 22} ${cy - 10} ${cx - 18} ${cy}C${cx - 22} ${cy + 10} ${cx - 8} ${cy + 14} ${cx} ${cy}Z`
        + `M${cx} ${cy}C${cx + 8} ${cy - 16} ${cx + 22} ${cy - 10} ${cx + 18} ${cy}C${cx + 22} ${cy + 10} ${cx + 8} ${cy + 14} ${cx} ${cy}Z" fill="${c}" stroke="${V.dark}" stroke-width="1.8" stroke-linejoin="round"/>`
        + `<circle cx="${cx}" cy="${cy}" r="4.5" fill="${c}" stroke="${V.dark}" stroke-width="1.8"/>`;
    }
  }
  return b;
})() };

/* ---- the lectern, and the opera glass in its book ---- */
function lecternBody(open) {
  let b = `<defs>${across('lc-w', [0, '#c98858'], [0.4, '#7a4538'], [1, '#3a1f28'])}</defs><ellipse cx="50" cy="250" rx="42" ry="6" fill="#12081a" opacity=".6"/>` + face([[40, 118], [60, 118], [64, 240], [36, 240]], 'url(#lc-w)') + inkline('M42 120L38 238', '#ffc890', 2.6) + slab(rect(20, 238, 60, 12), -2, -4, '#ffc890', '#5a3030');
  b += slab([[4, 68], [96, 48], [92, 122], [8, 142]], -3, -5, '#ffc890', '#6d3d33');
  if (open) b += face([[14, 70], [50, 61], [52, 122], [16, 130]], '#fff3d8') + face([[50, 61], [88, 53], [86, 114], [52, 122]], '#e8d3a8') + inkline('M21 82l22 -5M22 92l22 -5M22 102l22 -5M23 112l22 -5', '#b89a70', 2) + face([[56, 72], [83, 66], [81, 102], [58, 107]], '#4a2430') + `<circle cx="64" cy="90" r="8.5" fill="${V.brass}"/><circle cx="64" cy="90" r="5" fill="#2a4a6a"/><circle cx="77" cy="87" r="8.5" fill="${V.brass}"/><circle cx="77" cy="87" r="5" fill="#2a4a6a"/><path d="M61 87a4 4 0 0 1 3 -2M74 84a4 4 0 0 1 3 -2" stroke="#fff" stroke-width="1.6" fill="none"/>`;
  else b += slab([[14, 68], [86, 52], [84, 112], [16, 128]], -2, -4, '#fff0d8', '#a33d48') + inkline('M22 74L25 122M20 76L82 62', '#ffd98a', 2) + slab([[36, 78], [68, 71], [68, 95], [37, 102]], -2, -2, '#fff0c4', V.brass)
    + LECTERN_RINGS.map((c, i) => `<path d="M${40 + i * 7} ${n1(82.5 - i * 1.55)}l5 -1.100v13l-5 1.100z" fill="${C[c]}"/>`).join('') + inkline('M14 134Q-6 150 8 176T4 214', '#8f86b0', 3, 'stroke-dasharray="6 3"');
  return b;
}
const glassFig = ART.svg(420, 220, `<defs>${fade('gl-b', [0, '#ffe9b0'], [0.5, '#c4933f'], [1, '#6d4a20'])}${glow('gl-g', '#8fc4e8', 0.8)}</defs><ellipse cx="210" cy="206" rx="150" ry="9" fill="#0c0612" opacity=".5"/>` + face(rect(180, 92, 60, 34), 'url(#gl-b)') + face(rect(203, 126, 14, 68), 'url(#gl-b)')
  + [130, 290].map(x => `<circle cx="${x}" cy="110" r="72" fill="url(#gl-b)"/><circle cx="${x}" cy="110" r="57" fill="#f0e6ff"/><circle cx="${x}" cy="110" r="51" fill="#14243c"/><circle cx="${x}" cy="118" r="46" fill="url(#gl-g)"/><path d="M${x - 36} 92A42 42 0 0 1 ${x - 6} 70" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/><path d="M${x - 66} 88A70 70 0 0 1 ${x + 10} 42" fill="none" stroke="#fff6d8" stroke-width="3"/>`).join(''));

/* ---- the painted ceiling: eight beasts, and something tiny beside four of them ---- */
const BEASTS = ['raven', 'snake', 'frog', 'crab', 'fish', 'beetle', 'bird', 'paw'];
const TINY = { sun: 'snake', moon: 'crab', star: 'raven', comet: 'beetle' };
const ORRERY_MARKS = ['sun', 'moon', 'star', 'comet'];
const ORRERY = ORRERY_MARKS.map(m => TINY[m]);
const ceilingArt = { w: 1000, h: 170, body: (() => {
  let b = `<defs>${fade('ce-a', [0, '#2f1a3a'], [1, '#5a3050'])}</defs>` + face(rect(0, 0, 1000, 170), '#8a5f2c') + face(rect(5, 5, 990, 160), '#ffd98a') + face(rect(9, 9, 982, 152), 'url(#ce-a)');
  b += `<path d="M10 85Q60 40 120 85T240 85T360 85T480 85T600 85T720 85T840 85T960 85" fill="none" stroke="#c98a4a" stroke-width="4" opacity=".8"/>` + some(8, (i) => `<path d="M${126 + i * 124} 40q8 -16 0 -26q-8 10 0 26zM${126 + i * 124} 130q8 16 0 26q-8 -10 0 -26z" fill="#c98a4a"/>`);
  BEASTS.forEach((beast, i) => {
    const cx = 64 + i * 124;
    b += `<circle cx="${cx}" cy="85" r="56" fill="#8a5f2c"/><circle cx="${cx}" cy="84" r="54" fill="#ffd98a"/><circle cx="${cx}" cy="85" r="50" fill="#f3e3bd"/>` + GL(beast, cx - 30, 55, 60, '#4a2440');
    const mark = Object.keys(TINY).find(m => TINY[m] === beast);
    // painted in by a fine brush, in the same brown as the vine: nobody was meant to see it from the floor
    if (mark) b += GL(mark, cx + 30, 105, 6, '#7a6247');
  });
  return b;
})() };

/* ---- the orrery ---- */
function orreryBody(st) {
  let b = `<defs>${across('oy-b', [0, '#fff0c4'], [0.35, '#d9a850'], [1, '#6d4a20'])}${glow('oy-g', '#ffd98a', 0.7)}</defs><ellipse cx="90" cy="234" rx="74" ry="7" fill="#12081a" opacity=".6"/>` + face([[62, 214], [118, 214], [132, 232], [48, 232]], 'url(#oy-b)') + face([[76, 176], [104, 176], [112, 214], [68, 214]], 'url(#oy-b)') + face(rect(84, 96, 12, 82), 'url(#oy-b)') + inkline('M48 232H132M68 214H112', '#4a2e14', 2.4);
  b += `<circle cx="90" cy="90" r="46" fill="url(#oy-g)"/><circle cx="90" cy="90" r="17" fill="#ffd060"/><path d="M78 84A14 14 0 0 1 92 75" fill="none" stroke="#fff6d8" stroke-width="4" stroke-linecap="round"/>`;
  [[36, 0], [56, 1], [80, 2]].forEach(([r, i]) => {
    const a = st.solved ? -90 : [-30, 140, 210][i], x = 90 + Math.cos(a * Math.PI / 180) * r, y = 90 + Math.sin(a * Math.PI / 180) * r * .55, q = 6 + i * 2;
    b += `<ellipse cx="90" cy="91" rx="${r}" ry="${n1(r * .55)}" fill="none" stroke="#6d4a20" stroke-width="4"/><ellipse cx="90" cy="90" rx="${r}" ry="${n1(r * .55)}" fill="none" stroke="#ffe0a0" stroke-width="2.2"/><path d="M90 90L${n1(x)} ${n1(y)}" stroke="#c4933f" stroke-width="3"/>`
      + `<circle cx="${n1(x)}" cy="${n1(y)}" r="${q}" fill="${['#c9b4f0', '#5aa0d0', '#d0704e'][i]}"/><path d="M${n1(x - q * .7)} ${n1(y - q * .1)}A${n1(q * .75)} ${n1(q * .75)} 0 0 1 ${n1(x)} ${n1(y - q * .75)}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`;
  });
  if (!st.live) b += slab(rect(68, 182, 44, 14), -2, -2, '#c9c0e6', '#4a4468') + inkline('M112 189h40', '#120d1e', 7) + inkline('M112 188h40', '#c9c0e6', 3);
  return b;
}

const POS2 = {
  ceiling:  { x: 17.5,  y: 2,    w: 65,    h: 19.7 },
  mantel:   { x: 37.5,  y: 36.7, w: 17.5,  h: 8.9 },
  organ:    { x: 77.25, y: 23.8, w: 20,    h: 47.3 },
  cabinet:  { x: 66.9,  y: 48.9, w: 6.9,   h: 17.8 },
  lectern:  { x: 57.4,  y: 60.9, w: 6.25,  h: 28 },
  chess:    { x: 20.6,  y: 67.8, w: 13.1,  h: 23.3 },
  orrery:   { x: 40.6,  y: 66.7, w: 11.25, h: 26.7 },
};

const ROOM2 = {
  id:'library', name:'Room 2 — The Library', floor:'#25132a', scene:'library',
  relays:[{el:'rl-library',mode:'pulse',period:4.0}],
  wrongVfx:'shadow',
  intro:"Ten thousand books, one cold hearth relit by nobody, and the Baron's organ waiting mid-hymn.",
  objective:"The Baron hid his laboratory behind a game, a tune and the stars. <b>Play the room.</b>",
  entryBeat:"The fire in the hearth is burning. It was not burning when the household died, and no one has been here since. Something keeps this room warm. Something likes it here.",
  entrySound:'logshift',
  completeText:"The orrery's arms swing into line, and a bookcase rolls aside on iron rails, breathing out forty years of cold air and the smell of a hospital. The laboratory stair leads down.",
  chain:`The white pieces on the chessboard stand on files c, a, g, e and d, and the cabinet's five letter wheels wear a white pawn, knight, bishop, rook and queen: ${CABINET} → the cabinet holds a music box whose paper strip punches seven notes; each lane has its own tooth, and the organ's five pipes are the comb's five lengths in another order — short tooth, short pipe — so, counting pipes from the left: ${ORGAN.split('').join(', ')} → the volumes on the mantel run I to IX with four gone and a ribbon in each gap, red III, blue VI, green VII, gold IX, and the lectern's wheels are ringed gold, red, green, blue: ${LECTERN} → the lectern's book holds an opera glass, and through it the painted ceiling shows a tiny sun by the snake, a moon by the crab, a star by the raven and a comet by the beetle → with the organ played the orrery's brake lets go, and its arms are set ${ORRERY.join(', ')}.`,
  objects:[
    { id:'chess', icon:'♟️', name:'The Chess Table', pos:POS2.chess,
      desc:"A game nobody finished. The Baron played white.",
      figure:ART.svg(BOARD_W, BOARD_W, boardBody),
      sprite:ART.sprite(POS2.chess, 210, 210, chessBody) },
    { id:'cabinet', icon:'🗝️', name:'Curio Cabinet', pos:POS2.cabinet,
      desc:"Glass doors and a brass clasp: five wheels of letters, A to H, and a little ivory chessman on each.",
      sprite:st=>ART.sprite(POS2.cabinet, 110, 160, cabinetBody(st.solved)),
      puzzle:{ type:'combo', made:'brass', opens:'catch', from:['chess'], faces:'ABCDEFGH', wheels:CABINET_PIECES.map(g=>({ mark:{ glyph:g } })), answer:CABINET, tryLabel:'Try the clasp',
        miss:"The clasp holds. Somewhere in the walls, a pipe sighs.",
        hints:[
          "Five wheels of letters, A to H, and a chess piece over each. There is a game on the table by the shelves.",
          "Along the bottom of a chessboard the columns are lettered a to h. Find the white pawn, knight, bishop, rook and queen, and read which column each one stands in.",
          `Pawn C, knight A, bishop G, rook E, queen D: ${CABINET.split('').join(', ')}.`
        ],
        solvedText:"The clasp lets go. On the cabinet's one shelf sits a music box with a crank, and a strip of punched paper already fed into it.",
        inside:{ name:'The music box', figure:musicFig, tool:{ type:'listen', notes:TUNE, label:'turn the crank' } } } },
    { id:'organ', icon:'🎹', name:'The Organ', pos:POS2.organ,
      desc:"Five great pipes, no two the same length, and nobody has stood them in order.",
      sprite:st=>ART.sprite(POS2.organ, 320, 426, organBody + (st.solved ? `<defs>${glow('or-g', '#ffd98a', 0.5)}</defs><ellipse cx="160" cy="220" rx="190" ry="210" fill="url(#or-g)"/>` : '')),
      puzzle:{ type:'press', opens:'valve', from:['cabinet'], figure:organFig, slots:STRIP.length, repeat:true, answer:ORGAN, tones:Object.fromEntries(ORGAN_PIPES.map((len, i) => [String(i + 1), PITCH[len]])),
        gm:`pipes counted from the left: ${ORGAN.split('').join(', ')}`,
        miss:"The organ wheezes the wrong tune at you, and stops.",
        hints:[
          "Seven notes on five pipes. The music box in the cabinet knows a tune of seven notes.",
          "On the music box, each lane of the paper strip has its own tooth on the comb, and the teeth are five lengths. The pipes are the same five lengths in a different order: a short tooth is a short pipe. Play the strip from the end nearest the comb.",
          `Counting pipes from the left: ${ORGAN.split('').join(', ')}.`
        ],
        solvedText:"The last note holds, and holds — and under the floor, a valve opens with a long breath of air. Something in the room has been let go." } },
    { id:'mantel', icon:'📚', name:'The Mantelpiece', pos:POS2.mantel,
      desc:"A set of nine volumes between two iron bookends, and four of them gone. Whoever took them left a ribbon where each one stood.",
      figure:ART.svg(mantelArt.w, mantelArt.h, mantelArt.body),
      sprite:ART.sprite(POS2.mantel, mantelArt.w, mantelArt.h, mantelArt.body) },
    { id:'lectern', icon:'📖', name:'The Lectern', pos:POS2.lectern,
      desc:"A heavy book chained to a lectern, shut with a clasp of four wheels ringed in gold, red, green and blue.",
      sprite:st=>ART.sprite(POS2.lectern, 100, 252, lecternBody(st.solved)),
      puzzle:{ type:'combo', made:'brass', opens:'paper', from:['mantel'], wheels:LECTERN_RINGS.map(c=>({ mark:{ color:c } })), answer:LECTERN, tryLabel:'Open the book',
        miss:"The clasp does not give.",
        hints:[
          "Four wheels of figures, each ringed in a colour. The same four colours are on the mantelpiece.",
          "The volumes on the mantel run one to nine, in Roman figures, with four gone and a coloured ribbon in each gap. Work out which volume each ribbon stands in for.",
          `Gold is IX, red is III, green is VII, blue is VI: ${LECTERN.split('').join(', ')}.`
        ],
        solvedText:"The book falls open on a hollow cut into its pages. In the hollow: an opera glass, brass and mother-of-pearl.",
        inside:{ name:'An opera glass', figure:glassFig } } },
    { id:'ceiling', icon:'🎨', name:'The Painted Ceiling', pos:POS2.ceiling,
      desc:"Eight beasts in roundels above the cornice, joined by a painted vine. The painter took more care over some of them than anyone below could ever see.",
      // the close-up takes in a strip of the plaster cornice under the frieze, so so wide a drawing is never too shallow to read
      figure:ART.svg(ceilingArt.w, ceilingArt.h + 30, ceilingArt.body + `<rect y="${ceilingArt.h}" width="${ceilingArt.w}" height="30" fill="#4a2838"/><path d="M0 ${ceilingArt.h + 8}H${ceilingArt.w}" stroke="#d99a78" stroke-width="5"/>`),
      lens:{ needs:'lectern', zoom:5, r:90, tint:V.brass, bg:'#3a2a3e' },
      sprite:ART.sprite(POS2.ceiling, ceilingArt.w, ceilingArt.h, ceilingArt.body) },
    { id:'orrery', icon:'🪐', name:'The Orrery', pos:POS2.orrery, needs:'organ', onSolve:{el:'art-case',op:0},
      desc:"Brass worlds on brass arms, free to turn now. Each arm carries a wheel of beasts, and each wheel a little heavenly body.",
      deadDesc:"Brass worlds on brass arms, and every arm held fast by a brake. A thin pipe runs from the brake, under the floor, to the organ.",
      deadFigure:st=>ART.svg(180, 240, orreryBody(st)),
      sprite:st=>ART.sprite(POS2.orrery, 180, 240, orreryBody(st)),
      puzzle:{ type:'combo', made:'brass', opens:'gears', from:['ceiling'], wheels:ORRERY_MARKS.map(g=>({ faces:{ glyphs:BEASTS }, mark:{ glyph:g } })), answer:ORRERY, tryLabel:'Align the arms',
        miss:"The arms swing, and drift apart again.",
        hints:[
          "Four wheels of beasts, each marked with a sun, a moon, a star or a comet. The same eight beasts are painted on the ceiling.",
          "From the floor the ceiling is just beasts. Through the opera glass from the lectern, four of them have something tiny painted beside them.",
          `Sun snake, moon crab, star raven, comet beetle: ${ORRERY.join(', ')}.`
        ],
        solvedText:"The arms swing round into one line, sun to the far world, and lock there with a click you feel in the floor." } },
  ]
};

/* ============================================================
   ROOM 3 — THE LABORATORY
   Four gauges on the wall, no two of them read the same way, and a locker
   that wants four figures. A chalkboard of weighings and a rack of five
   jars with a feather at one end and an anvil at the other. Two tuning
   forks on the bench, and the figure they draw in light on the far wall:
   one pair of hands sees the figure, the other has the etching of what it
   ought to be. Jars racked and forks in tune, the slab wakes: four clamps
   glow where a head, a heart, a hand and a foot once lay — and the
   dumbwaiter's call wheels are marked with exactly those.
   ============================================================ */

/* ---- four gauges, four ways of reading one ---- */
const GAUGES = [6, 2, 8, 4];
const LOCKER_CODE = GAUGES.join('');
const dialAt = (cx, cy, r, deg) => [cx + Math.sin(deg * Math.PI / 180) * r, cy - Math.cos(deg * Math.PI / 180) * r];
function gaugeFace(cx, cy, kind, value) {
  let b = `<circle cx="${cx + 2}" cy="${cy + 5}" r="64" fill="#06121a" opacity=".55"/><circle cx="${cx}" cy="${cy}" r="63" fill="#8a5a2c"/><path d="M${cx - 63} ${cy}a63 63 0 0 1 126 0q-63 26 -126 0z" fill="#ffd98a"/><circle cx="${cx}" cy="${cy}" r="54" fill="#fff3d8"/><path d="M${cx + 38} ${cy - 38}A54 54 0 0 1 ${cx - 38} ${cy + 38}A62 62 0 0 0 ${cx + 38} ${cy - 38}Z" fill="#e6d0a4"/>`;
  let needle = 0;
  if (kind === 'plain' || kind === 'backward') {
    // ten numerals over three-quarters of a turn; one dial runs the other way round
    for (let n = 0; n <= 9; n++) {
      const deg = kind === 'plain' ? -135 + n * 30 : 135 - n * 30, [tx, ty] = dialAt(cx, cy, 40, deg), [a1, b1] = dialAt(cx, cy, 49, deg), [a2, b2] = dialAt(cx, cy, 54, deg);
      b += `<path d="M${a1.toFixed(1)} ${b1.toFixed(1)}L${a2.toFixed(1)} ${b2.toFixed(1)}" stroke="${V.ink}" stroke-width="2.5"/>` + W(tx, ty + 6, String(n), { size: 16, fill: V.ink, weight: 700, face: 'num' });
    }
    needle = kind === 'plain' ? -135 + value * 30 : 135 - value * 30;
  } else if (kind === 'fives') {
    // eleven marks, and only every fifth one numbered
    for (let n = 0; n <= 10; n++) {
      const deg = -135 + n * 27, [a1, b1] = dialAt(cx, cy, n % 5 ? 46 : 42, deg), [a2, b2] = dialAt(cx, cy, 54, deg);
      b += `<path d="M${a1.toFixed(1)} ${b1.toFixed(1)}L${a2.toFixed(1)} ${b2.toFixed(1)}" stroke="${V.ink}" stroke-width="${n % 5 ? 2 : 3.5}"/>`;
      if (n % 5 === 0) { const [tx, ty] = dialAt(cx, cy, 31, deg); b += W(tx, ty + 6, String(n), { size: 17, fill: V.ink, weight: 700, face: 'num' }); }
    }
    needle = -135 + value * 27;
  }
  if (kind !== 'column') {
    const [nx, ny] = dialAt(cx, cy, 46, needle);
    b += `<path d="M${cx} ${cy}L${nx.toFixed(1)} ${ny.toFixed(1)}" stroke="#d0402e" stroke-width="5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="7" fill="#2a1a24"/><circle cx="${cx - 2}" cy="${cy - 2}" r="2.4" fill="#ffd98a"/>`;
  }
  return b;
}
function columnGauge(x, y, value) {
  // a level gauge numbered from the top down, with a brass pointer on the side
  let b = slab(rect(x, y, 64, 200), -3, -4, '#ffe6a8', '#a8703a') + `<path d="M${x + 8} ${y + 8}h48v184h-48z" fill="#fff3d8"/><path d="M${x + 34} ${y + 8}h22v184h-22z" fill="#eddab0"/>`;
  for (let n = 0; n <= 9; n++) {
    const yy = y + 20 + n * 17.5;
    b += `<path d="M${x + 36} ${yy}H${x + 54}" stroke="${V.ink}" stroke-width="2.5"/>` + W(x + 24, yy + 6, String(n), { size: 15, fill: V.ink, weight: 700, face: 'num' });
  }
  const py = y + 20 + value * 17.5;
  return b + `<path d="M${x + 76} ${py}l14 -9v18Z" fill="#d0402e"/><path d="M${x + 54} ${py}H${x + 78}" stroke="#d0402e" stroke-width="4"/>`;
}
const gaugesArt = { w: 600, h: 280, body: (() => {
  let b = `<defs>${fade('ga-p', [0, '#3a6a74'], [1, '#17333e'])}</defs>` + slab(rect(6, 10, 588, 264), -4, -6, '#a8f0dc', 'url(#ga-p)') + `<path d="M18 262V24H582" fill="none" stroke="#6fb0b0" stroke-width="2.6" opacity=".7"/>` + dots([[26, 30], [574, 30], [26, 256], [574, 256]], 6, '#0f2830') + dots([[25, 28], [573, 28], [25, 254], [573, 254]], 3.4, '#8fd8d0');
  [[0, 'plain'], [1, 'backward'], [2, 'fives']].forEach(([i, kind]) => b += inkline(`M${84 + i * 150} 200v74`, '#4a2028', 15) + inkline(`M${84 + i * 150} 200v74`, '#a85c40', 10) + inkline(`M${81 + i * 150} 200v74`, '#ffc890', 2.6) + gaugeFace(84 + i * 150, 140, kind, GAUGES[i]));
  return b + columnGauge(478, 40, GAUGES[3]);
})() };

/* ---- the locker, and the fuse in it ---- */
function lockerBody(open) {
  let b = `<defs>${across('lk-d', [0, '#5f98a0'], [0.4, '#3a6a78'], [1, '#1f3f4c'])}</defs>` + slab(rect(8, 8, 126, 226), -5, -5, '#b8f4e0', 'url(#lk-d)') + slab(rect(4, 230, 134, 8), -2, -2, '#8fd8d0', '#16303a');
  if (open) b += `<path d="M18 18H124V224H18Z" fill="#08161e"/><path d="M18 18L-6 30V232L18 224Z" fill="#4a808a"/><path d="M-6 232V30L18 18" fill="none" stroke="#b8f4e0" stroke-width="3"/><path d="M-1 60L13 54M-1 72L13 66M-1 84L13 78" stroke="#1f3f4c" stroke-width="4"/>` + slab(rect(24, 132, 94, 7), 0, -3, '#8fd8d0', '#2f5a66') + face(rect(46, 108, 50, 20), '#fff3d8') + face(rect(46, 119, 50, 9), '#d9c39a') + slab(rect(36, 105, 12, 26), -2, -2, '#ffe6a8', '#b8803a') + slab(rect(94, 105, 12, 26), -2, -2, '#ffe6a8', '#b8803a') + `<path d="M24 60H118M24 184H118" stroke="#1f3f4c" stroke-width="3"/>`;
  else {
    b += `<path d="M18 222V18H124" fill="none" stroke="#8fd8d0" stroke-width="2.6" opacity=".6"/>` + some(4, (i) => `<path d="M34 ${36 + i * 11}h74" stroke="#12262f" stroke-width="5"/><path d="M34 ${40 + i * 11}h74" stroke="#8fd8d0" stroke-width="1.6" opacity=".7"/>`) + slab(rect(38, 94, 64, 82), -3, -3, '#ffe6a8', '#12262f');
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) b += slab(rect(46 + c * 17, 103 + r * 17, 13, 12), -1.5, -1.5, '#fff', '#b8d8d8');
    b += slab(rect(110, 116, 8, 38), -2, -2, '#ffe6a8', '#8a5a2c');
  }
  return b;
}
const fuseFig = ART.svg(420, 200, `<defs>${fade('fu-c', [0, '#fffaf0'], [0.5, '#ecd9b0'], [1, '#a88a6a'])}${fade('fu-b', [0, '#ffe9b0'], [0.5, '#c4933f'], [1, '#6d4a20'])}</defs><ellipse cx="210" cy="158" rx="170" ry="10" fill="#050c12" opacity=".5"/><rect x="86" y="60" width="248" height="80" rx="26" fill="url(#fu-c)"/><path d="M112 74H308" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/>` + [48, 326].map((x) => face(rect(x, 70, 46, 60), 'url(#fu-b)') + inkline(`M${x + 11} 72v56M${x + 23} 72v56M${x + 35} 72v56`, '#7a5424', 3)).join('') + `<path d="M124 104h172" stroke="#b08a5a" stroke-width="5" stroke-dasharray="12 9"/>`);

/* ---- the weighings, and the rack the jars stand in ---- */
const LIGHT_TO_HEAVY = ['green', 'yellow', 'purple', 'red', 'blue'];
const WEIGHINGS = [['purple', 'red'], ['blue', 'red'], ['yellow', 'green'], ['yellow', 'purple']];      // left pan, right pan
const DEEP = { green: '#1f6b43', yellow: '#a8741c', purple: '#5a2f8a', red: '#8a2430', blue: '#1f4a8f' };
const jarShape = (x, y, s, col) => { const k = (v) => n1(v * s); return `<g transform="translate(${n1(x)} ${n1(y)})"><path d="M${k(-9)} ${k(-46)}h${k(18)}v${k(6)}l${k(9)} ${k(10)}v${k(24)}q0 ${k(6)} ${k(-6)} ${k(6)}h${k(-24)}q${k(-6)} 0 ${k(-6)} ${k(-6)}v${k(-24)}l${k(9)} ${k(-10)}Z" fill="${C[col]}"/><path d="M${k(3)} ${k(-46)}h${k(6)}v${k(6)}l${k(9)} ${k(10)}v${k(24)}q0 ${k(6)} ${k(-6)} ${k(6)}h${k(-9)}Z" fill="${DEEP[col]}" opacity=".75"/><path d="M${k(-18)} ${k(-30)}l${k(9)} ${k(-10)}h${k(18)}l${k(9)} ${k(10)}Z" fill="#fff" opacity=".22"/><path d="M${k(-13)} ${k(-26)}V${k(-7)}" stroke="#fff" stroke-width="${k(3)}" stroke-linecap="round" opacity=".85"/><path d="M${k(-11)} ${k(-53)}h${k(22)}v${k(8)}h${k(-22)}Z" fill="#c98a58"/><path d="M${k(-11)} ${k(-53)}h${k(22)}v${k(2.6)}h${k(-22)}Z" fill="#ffd9a0"/></g>`; };
const chalkJar = (x, y, col) => `<path d="M${n1(x - 8.500)} ${n1(y - 45)}h17v7.500l8.500 9.500v22.500q0 5.500 -5.500 5.500h-23q-5.500 0 -5.500 -5.500v-22.500l8.500 -9.500Z" fill="${C[col]}" stroke="#fff6e0" stroke-width="2.600" stroke-linejoin="round"/>`;
const boardArt = { w: 520, h: 360, body: (() => {
  let b = `<defs>${fade('bo-s', [0, '#1f4a48'], [1, '#12302f'])}</defs>` + slab(rect(6, 8, 508, 346), -4, -5, '#ffcf98', '#7a4538') + face(rect(20, 22, 480, 318), 'url(#bo-s)') + `<path d="M21 340V23H500" fill="none" stroke="#2a1620" stroke-width="4"/><path d="M40 312q120 -40 220 -14t210 -22M46 52q100 30 190 6" stroke="#dff0e6" stroke-width="16" opacity=".05" fill="none" stroke-linecap="round"/>`;
  WEIGHINGS.forEach(([l, r], i) => {
    const cx = 140 + (i % 2) * 240, cy = 104 + Math.floor(i / 2) * 150;
    const heavierLeft = LIGHT_TO_HEAVY.indexOf(l) > LIGHT_TO_HEAVY.indexOf(r), tilt = heavierLeft ? -14 : 14;
    const dx = 76, dy = Math.sin(tilt * Math.PI / 180) * dx;
    // the heavier pan rides lower, as it would
    b += `<path d="M${cx} ${cy + 64}l-16 18h32Z" fill="none" stroke="#fff6e0" stroke-width="3" stroke-linejoin="round"/><path d="M${cx} ${cy}V${cy + 64}" stroke="#fff6e0" stroke-width="3"/>`;
    b += `<path d="M${cx - dx} ${(cy - dy).toFixed(1)}L${cx + dx} ${(cy + dy).toFixed(1)}" stroke="#fff6e0" stroke-width="4" stroke-linecap="round"/>`;
    [[-1, l], [1, r]].forEach(([side, col]) => {
      const px = cx + side * dx, py = cy + side * dy;
      b += `<path d="M${px} ${py.toFixed(1)}l-22 34h44Z" fill="none" stroke="#fff6e0" stroke-width="2"/><path d="M${px - 28} ${(py + 34).toFixed(1)}h56" stroke="#fff6e0" stroke-width="3.5" stroke-linecap="round"/>`
        + chalkJar(px, py + 34, col);
    });
  });
  return b;
})() };
const JAR_PIECES = LIGHT_TO_HEAVY.map(col => ({ id: col, w: 90, h: 150, body: `<path d="M0 0H90V150H0Z" fill="#17404a"/><path d="M0 0H90V3H0Z" fill="#5fb0a8" opacity=".6"/><ellipse cx="45" cy="137" rx="38" ry="5" fill="#06141a" opacity=".6"/><path d="M0 141H90V150H0Z" fill="#6d3d33"/><path d="M0 141H90" stroke="#ffcf98" stroke-width="3"/>` + jarShape(45, 139, 2.1, col) }));
const FEATHER = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0C12 -24 36 -36 64 -38C50 -20 32 -6 0 0Z" fill="#fff6e4"/><path d="M0 0C22 -10 44 -22 64 -38C50 -20 32 -6 0 0Z" fill="#c9b8d8"/><path d="M-12 8L58 -34" stroke="#8a6a5a" stroke-width="2.4" stroke-linecap="round"/><path d="M22 -12l4 -12M34 -19l5 -11M26 -8l12 0M38 -15l12 -1" stroke="#8a7a9a" stroke-width="1.6"/></g>`;
const ANVIL = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-6 0h58l-8 11h-10v8h13v10h-46v-10h12v-8h-9Z" fill="#3a5564"/><path d="M-6 0h58l-3 4h-52z" fill="#c9e6ea"/><path d="M1 19h46v3h-46z" fill="#7fa0aa"/></g>`;
const rackPlate = `<svg viewBox="0 0 520 70" style="display:block;width:min(100%,520px);margin:0 auto 4px">`
  + slab(rect(6, 12, 508, 52), 0, -5, '#ffcf98', '#7a4538') + FEATHER(44, 54, 0.98) + ANVIL(438, 27, 0.98)
  + `<path d="M140 39H400" stroke="#ffcf98" stroke-width="5" stroke-dasharray="1 13" stroke-linecap="round"/></svg>`;
function rackBody(done) {
  const order = done ? LIGHT_TO_HEAVY : ['red', 'green', 'blue', 'yellow', 'purple'];
  let b = `<defs>${glow('ra-g', '#fff0c0', 0.8)}</defs><ellipse cx="180" cy="116" rx="172" ry="4" fill="#06141a" opacity=".5"/>` + slab(rect(6, 92, 348, 22), 3, -4, '#ffcf98', '#7a4538') + slab(rect(18, 58, 6, 34), 0, 0, '#000', '#5a3030') + slab(rect(336, 58, 6, 34), 0, 0, '#000', '#5a3030') + FEATHER(24, 88, 0.52) + ANVIL(312, 74, 0.56);
  order.forEach((col, i) => b += (done ? `<ellipse cx="${74 + i * 54}" cy="64" rx="34" ry="38" fill="url(#ra-g)" opacity=".6"/>` : '') + jarShape(74 + i * 54, 91, 1.05, col));
  return b;
}

/* ---- the forks on the bench ----
   One lies on its side and moves the light up and down; the other stands and
   moves it from side to side; what they draw between them goes up on the
   tiles. How they are worked is in pairs/vorstag.js. The numbers are notches
   counted from the handle: how fast each fork has to go, five to three. */
const FORK_NOTCHES = [1, 3], FORK_HUMPS = [5, 3];
const ordinal = (n) => ['first', 'second', 'third', 'fourth', 'fifth'][n];
const chord = (up, side, w, h) => { let d = ''; for (let i = 0; i <= 200; i++) { const u = i / 200 * 2 * Math.PI; d += `${(w * Math.sin(side * u + Math.PI / 2 / up)).toFixed(1)},${(-h * Math.sin(up * u)).toFixed(1)} `; } return d; };
function forksBody(st) {
  const on = st.solved, STEEL = ['#dfeef8', '#7f98ac', '#3f5468'], wt = (x, y) => slab(rect(x - 10, y - 10, 20, 20), -2, -3, '#ffe6a8', '#b8803a');
  let b = `<ellipse cx="244" cy="184" rx="240" ry="5" fill="#06141a" opacity=".5"/><g fill="#d9ecff"><path d="M262 132L152 86L152 92Z" opacity="${on ? .4 : .16}"/><path d="M152 89L452 30L452 38Z" opacity="${on ? .28 : .1}"/>` + (on ? `<path d="M452 34L356 14L356 82Z" opacity=".16"/>` : '') + `</g>`;
  // the one on its side
  b += slab(rect(8, 66, 24, 117), 3, -4, '#ffcf98', '#7a4538') + face(rect(32, 97, 14, 14), STEEL[1]) + `<path d="M42 84H150V95H54V113H150V124H42Z" fill="${STEEL[1]}"/><path d="M42 84H150V88H42ZM54 113H150V117H54Z" fill="${STEEL[0]}"/><path d="M42 120H150V124H42Z" fill="${STEEL[2]}"/>` + wt(on ? 78 : 134, 89) + wt(on ? 78 : 134, 119) + slab(rect(146, 78, 11, 22), 2, -2, '#fff', '#a8d0ea');
  // the lamp
  b += slab([[264, 182], [264, 154], [306, 154], [306, 182]], -3, 0, '#7fb8b8', '#1f3f4c') + slab(rect(258, 110, 56, 44), -4, -4, '#ffe6a8', '#a8703a') + face([[268, 107], [286, 91], [304, 107]], '#8a5a2c') + inkline('M268 107L286 91', '#ffe6a8', 3) + `<circle cx="258" cy="132" r="12" fill="#5a3a20"/><circle cx="257" cy="132" r="9" fill="${on ? '#ffffff' : '#e6f4ff'}"/>`;
  // the one that stands
  b += slab(rect(424, 154, 62, 29), -3, -4, '#ffcf98', '#7a4538') + face(rect(448, 138, 14, 14), STEEL[1]) + `<path d="M435 140V30H446V128H464V30H475V140Z" fill="${STEEL[1]}"/><path d="M435 140V30H439V140ZM464 128V30H468V128Z" fill="${STEEL[0]}"/><path d="M471 30H475V140H471Z" fill="${STEEL[2]}"/>` + wt(440, on ? 70 : 44) + wt(470, on ? 70 : 44) + slab(rect(430, 22, 22, 11), -2, -2, '#fff', '#a8d0ea');
  // the Baron's plate, with its back to the room
  b += `<g transform="rotate(-9 372 150)">` + slab(rect(342, 112, 58, 68), -3, -3, '#ffcf98', '#5a3438') + inkline('M345 146H400M371 114V180', '#a8684a', 4) + `</g>`;
  // and what is on the tiles
  return b + (on ? `<defs>${glow('fo-g', '#8fd8ff', 0.6)}</defs><g transform="translate(300 44)"><circle r="72" fill="url(#fo-g)"/><polyline points="${chord(FORK_HUMPS[0], FORK_HUMPS[1], 46, 36)}" fill="none" stroke="#7fd0ff" stroke-width="7" opacity=".35"/><polyline points="${chord(FORK_HUMPS[0], FORK_HUMPS[1], 46, 36)}" fill="none" stroke="#f0faff" stroke-width="2.6"/></g>` : `<circle cx="300" cy="44" r="14" fill="#8fd8ff" opacity=".2"/><circle cx="300" cy="44" r="4.4" fill="#f0faff"/>`);
}

/* ---- the slab, and where the four clamps lie ---- */
const CLAMPS = [['skull', 'blue', 72, 76], ['heart', 'red', 160, 68], ['hand', 'yellow', 244, 100], ['foot', 'green', 470, 64]];
const DUMB_MARKS = ['skull', 'heart', 'hand', 'foot'];
const DUMB = DUMB_MARKS.map(m => CLAMPS.find(c => c[0] === m)[1]);
function slabBody(live) {
  let b = `<defs>${fade('sl-s', [0, '#fff6e0'], [1, '#cdbb9a'])}${fade('sl-t', [0, '#8fb0b8'], [1, '#3a5a68'])}</defs>` + face([[18, 112], [502, 112], [478, 152], [42, 152]], '#23404c') + inkline('M18 113H502', '#0a1a22', 5) + side([[18, 112], [502, 112], [478, 152], [42, 152]], 0, 0, '#000') + some(9, (i) => `<circle cx="${68 + i * 48}" cy="132" r="4" fill="#0f2630"/><circle cx="${67 + i * 48}" cy="130.600" r="2" fill="#8fd8d0"/>`);
  b += slab(rect(18, 40, 484, 70), 0, -5, '#dff4f0', 'url(#sl-t)') + face(rect(30, 47, 460, 57), 'url(#sl-s)') + `<path d="M30 104q60 -8 120 0t120 0t120 0t100 0v8q-50 9 -100 0t-120 0t-120 0t-120 0z" fill="#e6d6b4"/><path d="M190 48q-14 26 4 56M392 48q12 28 -6 56" stroke="#c4b08a" stroke-width="2.600" fill="none"/>`;
  // where it lay: scorched into the sheet, head to the left, arms at its sides
  b += `<g fill="#6a4a34" opacity=".62"><circle cx="72" cy="76" r="17"/><rect x="86" y="70" width="14" height="12" rx="3"/><rect x="98" y="56" width="150" height="40" rx="14"/>`
    + `<path d="M104 58L238 50L242 58L104 66ZM104 94L238 102L242 94L104 86Z"/><path d="M244 62L458 58L460 70L244 76ZM244 80L458 86L460 98L244 92Z"/>`
    + `<ellipse cx="470" cy="64" rx="10" ry="7"/><ellipse cx="470" cy="92" rx="10" ry="7"/></g>`;
  [130, 330].forEach(x => b += face(rect(x - 9, 36, 18, 80), '#8a4f38') + face(rect(x - 9, 36, 5, 80), '#d9986a') + slab(rect(x - 12, 106, 24, 13), -2, -2, '#ffe6a8', '#b8803a') + face(rect(x - 6, 110, 12, 5), '#5a3420'));
  CLAMPS.forEach(([part, col, x, y]) => {
    if (live) b += `<circle cx="${x}" cy="${y}" r="26" fill="${C[col]}" opacity=".3"/>`;
    b += inkline(`M${x} ${y - 6}V${y - 42}`, '#1f3f4c', 6) + inkline(`M${x - 1.5} ${y - 6}V${y - 42}`, '#a8d8d8', 1.8) + slab(rect(x - 10, y - 8, 20, 17), -2, -2.5, live ? '#fff' : '#a8d8d8', live ? C[col] : '#2f4a58');
  });
  return b;
}

/* ---- the dumbwaiter ---- */
function dumbBody(st) {
  let b = `<defs>${fade('du-w', [0, '#9a5a40'], [1, '#54303a'])}${glow('du-g', '#ffd98a', 0.8)}</defs>` + slab(rect(6, 30, 170, 206), -4, -5, '#ffcf98', 'url(#du-w)') + face(rect(18, 42, 146, 152), '#0a1218');
  if (st.solved) b += `<ellipse cx="90" cy="130" rx="84" ry="76" fill="url(#du-g)"/>` + slab(rect(18, 178, 146, 12), 0, -4, '#ffcf98', '#6d3d33') + `<path d="M52 142a38 38 0 0 1 76 0" fill="none" stroke="#1f3f4c" stroke-width="5"/>` + inkline('M90 178V122', '#b8803a', 9) + `<circle cx="90" cy="108" r="17" fill="none" stroke="#b8803a" stroke-width="9"/><path d="M76 100A17 17 0 0 1 96 92" fill="none" stroke="#fff0c0" stroke-width="3.400" stroke-linecap="round"/>` + slab(rect(94, 150, 17, 8), 0, -2, '#ffe6a8', '#b8803a') + slab(rect(94, 164, 12, 8), 0, -2, '#ffe6a8', '#b8803a');
  else b += some(6, (i) => slab(rect(20, 48 + i * 24, 142, 20), 0, -3, '#e0a070', '#7a4538')) + slab(rect(76, 172, 30, 8), -1, -3, '#ffe6a8', '#8a5a2c');
  b += slab(rect(40, 200, 102, 30), -2, -3, '#ffe6a8', '#8a5a2c')
    + DUMB_MARKS.map((m, i) => `<path d="M${48 + i * 22} 206h17v18h-17z" fill="#12262f"/><path d="M${51 + i * 22} 215h11" stroke="${st.live ? '#ffe6a8' : '#4a6a74'}" stroke-width="4"/>`).join('');
  return b + `<circle cx="90" cy="14" r="12" fill="#8a5a2c"/><path d="M78 14a12 12 0 0 1 24 0q-12 6 -24 0z" fill="#ffe6a8"/><circle cx="90" cy="14" r="8" fill="${st.solved ? '#6fe09a' : st.live ? V.glow : '#1f3f4c'}"/>`;
}

const POS3 = {
  board:    { x: 68.1,  y: 15.6, w: 16.25, h: 20 },
  rack:     { x: 6.9,   y: 25.6, w: 22.5,  h: 13.3 },
  slab:     { x: 33.75, y: 48.9, w: 32.5,  h: 20 },
  gauges:   { x: 77.5,  y: 42.2, w: 18.75, h: 15.6 },
  locker:   { x: 86.9,  y: 62.2, w: 8.75,  h: 26.7 },
  dumb:     { x: 69.4,  y: 66.1, w: 11.25, h: 26.7 },
  forks:    { x: 5.8,   y: 42.4, w: 29,    h: 20 },
};

const ROOM3 = {
  id:'laboratory', name:'Room 3 — The Laboratory', floor:'#0f2028', scene:'laboratory',
  relays:[{el:'rl-laboratory',mode:'pulse',period:2.8}],
  wrongVfx:'sparks',
  intro:"The great work is gone from the slab. The straps were opened from the inside.",
  objective:"Wake the Baron's machinery. Whatever he made here, <b>you need what powered it.</b>",
  entryBeat:"On the slab, the leather straps lie neatly unbuckled — not torn. It took its time. It folded them.",
  entrySound:'it',
  completeText:"The dumbwaiter rattles down to you with the tower key on its shelf. Somewhere below, in the dark of the cellar, something begins — slowly, in a voice like wet gravel — to hum the tune you played on the organ.",
  chain:`The four gauges read ${GAUGES.join(', ')} from the left — one is plain, one is numbered the other way round, one only at every fifth mark, and one from the top down: the locker's keypad takes ${LOCKER_CODE}, and in the locker is the fuse the dumbwaiter's call box is missing → on the chalkboard the heavier pan always rides lower: green is lighter than yellow, yellow than purple, purple than red and red than blue, and the jar rack has a feather at one end and an anvil at the other: ${LIGHT_TO_HEAVY.join(', ')} → the Baron's plate has ${FORK_HUMPS[0]} humps along the top and ${FORK_HUMPS[1]} up the side, so the fork by the wall takes its weight on the ${ordinal(FORK_NOTCHES[0])} notch from the handle and the fork by the plate on the ${ordinal(FORK_NOTCHES[1])}, and they are struck together → with the jars racked and the forks in tune the slab wakes, and its four clamps glow blue at the head, red at the heart, yellow at the hand and green at the foot → the dumbwaiter's call wheels are marked head, heart, hand and foot: ${DUMB.join(', ')}.`,
  objects:[
    { id:'gauges', icon:'⏲️', name:'The Gauges', pos:POS3.gauges,
      desc:"Four gauges on one panel, made by four different hands, and each one reads its own way.",
      figure:ART.svg(gaugesArt.w, gaugesArt.h, gaugesArt.body),
      sprite:ART.sprite(POS3.gauges, gaugesArt.w, gaugesArt.h, gaugesArt.body) },
    { id:'locker', icon:'🗄️', name:'Steel Locker', pos:POS3.locker,
      desc:"A steel locker with a twelve-key pad, and four places on its little window.",
      sprite:st=>ART.sprite(POS3.locker, 140, 240, lockerBody(st.solved)),
      puzzle:{ type:'keypad', made:'teal', opens:'hinge', feel:'panel', from:['gauges'], answer:LOCKER_CODE,
        miss:"The pad clicks its tongue at you and clears.",
        hints:[
          "Four figures, and four gauges on the panel beside it.",
          "Read each gauge by its own scale: the second is numbered the other way round, the third only at every fifth mark, and the fourth from the top down. Left to right.",
          `The gauges read ${LOCKER_CODE.split('').join(', ')}, left to right.`
        ],
        solvedText:"The door swings open on an empty locker, save for one ceramic fuse lying on the shelf.",
        inside:{ name:'A fuse', figure:fuseFig } } },
    { id:'board', icon:'⚖️', name:'The Chalkboard', pos:POS3.board,
      desc:"Four sets of scales chalked up in the Baron's hand, a jar on every pan.",
      figure:ART.svg(boardArt.w, boardArt.h, boardArt.body),
      sprite:ART.sprite(POS3.board, boardArt.w, boardArt.h, boardArt.body) },
    { id:'rack', icon:'🧪', name:'The Jar Rack', pos:POS3.rack,
      desc:"Five jars in a rack with a feather carved at one end and an anvil at the other. They are not standing the way the Baron left them.",
      sprite:st=>ART.sprite(POS3.rack, 360, 120, rackBody(st.solved)),
      puzzle:{ type:'tiles', opens:'glass', feel:'glass', from:['board'], cols:5, pieces:JAR_PIECES, start:['red', 'green', 'blue', 'yellow', 'purple'], answer:LIGHT_TO_HEAVY, plate:rackPlate,
        gm:`left to right: ${LIGHT_TO_HEAVY.join(', ')}`,
        hints:[
          "Tap one jar, then another, to swap them. The rack has a feather at one end and an anvil at the other.",
          "The chalkboard weighs the jars two at a time, and the heavier pan always rides lower. Put them in order from the lightest, at the feather, to the heaviest, at the anvil.",
          `Feather to anvil: ${LIGHT_TO_HEAVY.join(', ')}.`
        ],
        solvedText:"The last jar seats, and the whole rack hums on its shelf. There is charge in this room again, and only one place it was ever meant to go." } },
    { id:'forks', icon:'🎼', name:"The Baron's Forks", pos:POS3.forks, ringAt:[55,68],
      desc:"Two tuning forks as long as your arm, a mirror on the tip of each, and one lamp between them. Strike them, and the light has something to say to the wall.",
      sprite:st=>ART.sprite(POS3.forks, 500, 186, forksBody(st)),
      puzzle:{ type:'pair', opens:'power', ends:[{ id:'forks-wall', label:'Fork by the wall' }, { id:'forks-plate', label:'Fork by the plate' }], notches:FORK_NOTCHES,
        gm:`the wall's fork with its weight on the ${ordinal(FORK_NOTCHES[0])} notch from the handle, the plate's on the ${ordinal(FORK_NOTCHES[1])}, and both ringing at once`,
        hints:[
          "One fork alone only draws a line. Strike them both and the light draws a shape. One of you can see that shape, and the other has the Baron's plate of the shape it ought to be.",
          "The fork by the wall moves the light up and down, the other from side to side. Slide a weight toward the tip and that fork slows. Count the humps on the plate, along the top and then up the side, and make the wall match.",
          `${FORK_HUMPS[0] === 5 ? 'Five' : FORK_HUMPS[0]} humps along the top and ${FORK_HUMPS[1] === 3 ? 'three' : FORK_HUMPS[1]} up the side. Counting notches from the handle, the wall's fork wants its weight on the ${ordinal(FORK_NOTCHES[0])} and the plate's on the ${ordinal(FORK_NOTCHES[1])}. Then strike them both.`
        ],
        solvedText:"The light comes round square and stands on the tiles exactly as the Baron drew it. The two notes run together into one, and every wire in the room takes it up.",
        solveBeat:"The forks go quiet. A third note, lower than either, goes on a moment longer from somewhere under the floor.",
        beatSound:'it' } },
    { id:'slab', icon:'⚡', name:'The Slab', pos:POS3.slab, needs:['rack','forks'],
      desc:"Four clamps on the slab are glowing, each where a part of something once lay — and each a different colour.",
      deadDesc:"The slab, empty. Four dead clamps lie where a head, a heart, a hand and a foot were strapped. One wire runs to the jars and one to the forks, and it wants them both.",
      figure:ART.svg(520, 180, slabBody(true)), deadFigure:ART.svg(520, 180, slabBody(false)),
      sprite:st=>ART.sprite(POS3.slab, 520, 180, slabBody(st.live)) },
    { id:'dumb', icon:'🛗', name:'The Dumbwaiter', pos:POS3.dumb, needs:'locker',
      desc:"Its call box has a fuse again: four wheels of colours, each marked with a part of a body.",
      deadDesc:"A dumbwaiter from the cellar. Its call box is dead, and its fuse socket is empty.",
      deadFigure:st=>ART.svg(180, 240, dumbBody(st)),
      sprite:st=>ART.sprite(POS3.dumb, 180, 240, dumbBody(st)),
      puzzle:{ type:'combo', made:'brass', opens:'chain', from:['slab'], faces:{ colors:['red', 'yellow', 'green', 'blue', 'purple', 'white'] }, wheels:DUMB_MARKS.map(g=>({ mark:{ glyph:g } })), answer:DUMB, tryLabel:'Call it up',
        miss:"Far below, a bell rings once, and nothing comes.",
        hints:[
          "Four wheels of colours: a head, a heart, a hand and a foot. Something in this room was put together from exactly those.",
          "The slab's four clamps are dead until the jars are racked right and the forks are in tune. Then each one glows its own colour, where a head, a heart, a hand and a foot lay.",
          `Head ${DUMB[0]}, heart ${DUMB[1]}, hand ${DUMB[2]}, foot ${DUMB[3]}.`
        ],
        solvedText:"Chains rattle in the shaft, and the dumbwaiter comes up out of the dark with one thing on its shelf: the key to the tower stair." } },
  ]
};

/* ============================================================
   ROOM 4 — THE TOWER
   The portcullis winch has four clutches, one per shaft, and each can be
   set to turn one way, the other, or not at all: the drive gears on the
   wall say which. The capacitor wants its three jars charged as they were
   the night the Baron photographed them — on a glass negative. The great
   clock stopped; the village church still keeps time, if you can read it
   through a telescope that turns the whole world upside down. Then the rod
   goes up into the storm.
   ============================================================ */

/* ---- the drive gears: a crank, five gears, and one of them slid out of mesh ---- */
const GEARS = [   // id, x, y, r, emblem
  ['crank', 90, 250, 62, null], ['g1', 177, 189, 44, 'sun'], ['g2', 272, 215, 54, 'moon'], ['g3', 337, 150, 38, 'bell'],
  ['g4', 442, 188, 30, 'star'], ['g5', 263, 308, 40, 'crown'], ['g6', 332, 320, 30, 'key'],
];
// the crank turns sunwise; gears in mesh turn opposite ways; the star gear has been slid out of mesh
const SPIN = { g1: 'anticlockwise', g2: 'clockwise', g3: 'anticlockwise', g4: 'still', g5: 'anticlockwise', g6: 'clockwise' };
const CLUTCH_MARKS = ['sun', 'moon', 'star', 'bell', 'crown', 'key'];
const CLUTCHES = CLUTCH_MARKS.map(m => SPIN[GEARS.find(g => g[4] === m)[0]]);
const gear = (cx, cy, r, emblem) => {
  const n = Math.round(r / 6.5), teeth = some(n, (i) => `<path d="M${cx - 5} ${cy - r - 9}h10v14h-10z" transform="rotate(${n1(i * 360 / n)} ${cx} ${cy})"/>`), k = n1(r * 0.62), q = r - 3;
  return `<g fill="#1a1642" opacity=".55" transform="translate(4 6)">${teeth}<circle cx="${cx}" cy="${cy}" r="${r}"/></g><g fill="#b07a3c">${teeth}</g><circle cx="${cx}" cy="${cy}" r="${r}" fill="#c48c48"/><path d="M${cx - q} ${cy}A${q} ${q} 0 0 1 ${n1(cx + q * 0.7)} ${n1(cy - q * 0.72)}Q${cx - r * 0.3} ${n1(cy - r * 0.55)} ${cx - q} ${cy}Z" fill="#ffe0a0"/><circle cx="${cx}" cy="${cy}" r="${k}" fill="#6d4526"/><path d="M${n1(cx - k)} ${cy}A${k} ${k} 0 0 0 ${n1(cx + k * 0.7)} ${n1(cy + k * 0.72)}" stroke="#e0a860" stroke-width="2.6" fill="none"/>`
    + `<path d="${some(4, (i) => { const a = (45 + i * 90) * Math.PI / 180; return `M${cx} ${cy}L${n1(cx + Math.cos(a) * r * 0.7)} ${n1(cy + Math.sin(a) * r * 0.7)}`; })}" stroke="#c48c48" stroke-width="${n1(r * 0.17)}"/><circle cx="${cx}" cy="${cy}" r="17" fill="#ffe0a0"/><circle cx="${cx}" cy="${cy}" r="15" fill="#1c1a40"/>` + (emblem ? GL(emblem, cx - 11, cy - 11, 22, '#ffe08a') : '');
};
const gearsArt = { w: 520, h: 400, body: (() => {
  let b = `<defs>${fade('gr-p', [0, '#4c4a94'], [1, '#26234f'])}</defs>` + slab(rect(8, 10, 506, 384), -6, -7, '#d6d4ff', 'url(#gr-p)') + `<path d="M8 74H514M8 138H514M8 202H514M8 266H514M8 330H514" stroke="#131130" stroke-width="2.6" opacity=".45"/>` + dots([[24, 26], [498, 26], [24, 378], [498, 378]], 6, '#131130') + dots([[23, 24], [497, 24], [23, 376], [497, 376]], 3.4, '#b8b4f4');
  // the star gear's bracket is slotted, and it has been slid along to the far end of its slot —
  // far enough that its teeth stand well clear of the bell's: "is it touching?" has to have a plain answer
  b += `<path d="M386 168L452 192" stroke="#b8b4f4" stroke-width="27" stroke-linecap="round"/><path d="M386 168L452 192" stroke="#12102c" stroke-width="22" stroke-linecap="round"/>`;
  GEARS.forEach(([id, x, y, r, em]) => b += `<g data-gear="${em || id}" data-at="${x} ${y} ${r}">${gear(x, y, r, em)}</g>`);
  // the crank, and which way it is wound
  b += `<g data-crank="90 250">${inkline('M90 250V176', '#3a3778', 14, 'stroke-linecap="round"') + inkline('M87 248V178', '#d6d4ff', 4, 'stroke-linecap="round"')}<circle cx="90" cy="172" r="13" fill="#7a4538"/><path d="M79 168a12 12 0 0 1 17 -7" stroke="#ffcf98" stroke-width="4" stroke-linecap="round" fill="none"/></g>`;
  b += `<g data-turns="crank"><path d="M26 196A84 84 0 0 1 108 160" fill="none" stroke="#efe9da" stroke-width="6" stroke-linecap="round"/><path d="M109 147L128 166L103 173Z" fill="#efe9da"/></g>`;
  return b;
})() };
// Which way it turns is where the head is: on the end the line is going to. (tests/audit.js follows the line and looks.)
const TURN = { clockwise: ['M17.5 16.6A7.2 7.2 0 1 1 17.4 7.2', 'M14.1 10.1L20.6 4.2L20 12.4Z'], anticlockwise: ['M6.5 16.6A7.2 7.2 0 1 0 6.6 7.2', 'M9.9 10.1L3.4 4.2L4 12.4Z'] };
const spinArt = (id) => `<svg viewBox="0 0 24 24" width="100%" height="100%">${id === 'still'
  ? `<path d="M5 12h14" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="12" cy="12" r="3.4" fill="currentColor"/>`
  : `<path d="${TURN[id][0]}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="${TURN[id][1]}" fill="currentColor"/>`}</svg>`;
const SPIN_FACES = ['clockwise', 'anticlockwise', 'still'].map(id => ({ id, art: spinArt(id) }));
function winchBody(st) {
  let b = `<defs>${across('wi-d', [0, '#ffd9a0'], [0.2, '#b8683e'], [0.6, '#8a4a38'], [1, '#4a2430'])}${fade('wi-p', [0, '#6a68b4'], [1, '#38357a'])}</defs>`;
  b += inkline(`M147 92V${st.solved ? 0 : 20}`, '#131130', 13) + inkline(`M147 92V${st.solved ? 0 : 20}`, '#b8b4f4', 7, 'stroke-dasharray="10 6"');
  // the drum, between its two cheeks
  b += face(rect(52, 84, 156, 78), 'url(#wi-d)') + inkline(some(9, (i) => `M${66 + i * 16} 84q7 39 0 78`), '#e6e2ff', 5.4) + inkline(some(9, (i) => `M${72 + i * 16} 84q7 39 0 78`), '#2a1a38', 3);
  b += [[24, 1], [200, 0]].map(([x]) => slab([[x, 58], [x + 36, 58], [x + 40, 186], [x - 4, 186]], -4, -6, '#d6d4ff', 'url(#wi-p)') + `<circle cx="${x + 18}" cy="122" r="17" fill="#131130"/><circle cx="${x + 18}" cy="122" r="13" fill="#e0a860"/><path d="M${x + 7} 118a12 12 0 0 1 15 -7" stroke="#fff0c0" stroke-width="3.4" fill="none"/>`).join('');
  b += slab(rect(8, 184, 246, 62), -4, -7, '#d6d4ff', 'url(#wi-p)');
  CLUTCH_MARKS.forEach((m, i) => {
    const x = 30 + i * 40;
    b += face(rect(x - 16, 193, 32, 46), '#131130') + `<path d="M${x - 16} 239V193H${x + 16}" fill="none" stroke="#0a0a16" stroke-width="2"/>` + GL(m, x - 9, 197, 18, '#ffe08a')
      + inkline(`M${x} 236l${st.solved ? { clockwise: 9, anticlockwise: -9, still: 0 }[CLUTCHES[i]] : 0} -13`, '#ffcf98', 5, 'stroke-linecap="round"');
  });
  return b;
}

/* ---- the Baron's photograph of the capacitor: a glass negative ---- */
const CHARGE = { red: 4, yellow: 1, blue: 3 };
const BANK = ['red', 'yellow', 'blue'];
const PHOTO_ORDER = ['blue', 'red', 'yellow'];          // he stood the jars differently that night
const CAPACITOR = BANK.map(c => CHARGE[c]);
const inv = (hex) => '#' + (0xffffff - parseInt(hex.slice(1), 16)).toString(16).padStart(6, '0');
const negative = (art) => art.replace(/#[0-9a-f]{6}\b/gi, inv);
const plateArt = { w: 560, h: 420, body: (() => {
  // everything on a negative is the other way about: the night sky pale, the bolt and the moon black, every colour its opposite
  let p = `<defs>${fade('pl-s', [0, '#120f38'], [1, '#40327c'])}</defs>` + face(rect(20, 20, 512, 284), 'url(#pl-s)') + crowns([[20, 74], [90, 50], [190, 58], [270, 84]], 20, '#2c2568', 4, 96) + crowns([[330, 128], [420, 112], [532, 124]], 16, '#2c2568', 6, 146) + `<circle cx="452" cy="74" r="28" fill="#fff6dc"/><path d="M262 30l-26 62 22 -6 -32 78" stroke="#ffffff" stroke-width="7" fill="none" stroke-linejoin="round"/>` + face(rect(20, 300, 512, 88), '#2c2960') + `<path d="M20 301H532" stroke="#cfc9f8" stroke-width="4"/>`;
  PHOTO_ORDER.forEach((col, i) => {
    const x = 120 + i * 140, top = 150, h = 150, lvl = CHARGE[col];
    p += `<path d="M${x - 36} ${top + 12}q0 -12 12 -12h48q12 0 12 12v${h - 12}h-72z" fill="#1c1a40"/><path d="M${x - 28} ${top + h - 8 - lvl * 27}h56v${lvl * 27}h-56z" fill="#a8dcff"/><path d="M${x - 28} ${top + h - 8 - lvl * 27}h56v6h-56z" fill="#ffffff"/>`;
    for (let k = 1; k <= 5; k++) p += `<path d="M${x + 20} ${top + h - 8 - k * 27}h16" stroke="#c9c4ff" stroke-width="3.4"/>`;
    p += `<path d="M${x - 28} ${top + 16}v${h - 30}" stroke="#8f8ad0" stroke-width="4" stroke-linecap="round"/><path d="M${x - 28} ${top - 24}h56v28h-56z" fill="${C[col]}"/><path d="M${x - 28} ${top - 24}h56v5h-56z" fill="#ffffff" opacity=".55"/>`;
  });
  return `<path d="M10 12H556V414H10Z" fill="#07060f" opacity=".5"/>` + slab(rect(4, 6, 544, 398), -3, -4, '#fffaf0', '#c9c2ad') + negative(p) + `<path d="M20 388V20H532" fill="none" stroke="#8a836e" stroke-width="3"/><path d="M40 380L190 26H240L90 380Z" fill="#fff" opacity=".12"/>`;
})() };
// the camera up on its legs, and the plate leaning against one of them where you can see it
const cameraBody = `<ellipse cx="84" cy="332" rx="74" ry="6" fill="#07060f" opacity=".6"/>` + inkline('M86 116L50 328M86 116L122 330M86 116V326', '#4a2430', 10, 'stroke-linecap="round"') + inkline('M83 116L47 326M83 118V324M84 116L119 326', '#d9986a', 2.6, 'stroke-linecap="round"') + slab(rect(56, 112, 62, 10), 3, -3, '#ffcf98', '#6d3d33')
  // the box, its bellows, and the eye at the end of them, turned on the jars
  + slab(rect(74, 32, 62, 80), 4, -5, '#ffcf98', '#8a4f38') + face([[74, 40], [40, 50], [40, 98], [74, 106]], '#1c1636') + inkline('M66 42.4V104M57 45V101.200M48 47.600V99', '#6a62a8', 3) + slab(rect(30, 46, 11, 56), -2, -4, '#ffcf98', '#8a4f38') + slab(rect(8, 60, 24, 28), 0, -4, '#ffe6a8', '#b8803a') + `<ellipse cx="8" cy="74" rx="6" ry="15" fill="#5a3a20"/><ellipse cx="7" cy="74" rx="4" ry="11" fill="#a8dcff"/>` + `<path d="M136 28L150 40Q158 74 148 122L130 116L124 124L112 112V28Z" fill="#241d56"/><path d="M136 28L150 40Q158 74 148 122" fill="none" stroke="#8f8ad0" stroke-width="3"/>`
  + `<g transform="rotate(-9 110 300)">` + slab(rect(56, 230, 104, 80), -3, -3, '#fffaf0', '#8a836e') + ART.inset(60, 234, 96, 72, plateArt.w, plateArt.h, plateArt.body) + `</g>`;

/* ---- the capacitor bank ---- */
function bankBody(open) {
  let b = `<defs>${fade('bk-g', [0, '#8a86d0'], [1, '#34316e'])}${glow('bk-l', '#a8dcff', 0.85)}</defs>` + inkline('M50 10H210', '#131130', 9) + inkline('M50 9H210', '#e0a860', 5);
  BANK.forEach((col, i) => {
    const x = 50 + i * 80, n = open ? CHARGE[col] : 0;
    if (n) b += `<ellipse cx="${x}" cy="${146 - n * 11}" rx="58" ry="${30 + n * 14}" fill="url(#bk-l)"/>`;
    b += inkline(`M${x} 18V8`, '#e0a860', 6) + `<path d="M${x - 27} 48q0 -10 10 -10h34q10 0 10 10v104h-54z" fill="url(#bk-g)"/><path d="M${x - 21} 50h42v98h-42z" fill="#131130"/>`;
    if (n) b += `<path d="M${x - 21} ${148 - n * 19}h42v${n * 19}h-42z" fill="#8fd0ff"/><path d="M${x - 21} ${148 - n * 19}h42v5h-42z" fill="#fff"/>`;
    b += inkline(some(5, (k) => `M${x + 11} ${129 - k * 19}h12`), '#d6d4ff', 2.6) + `<path d="M${x - 16} 56V142" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".55"/>` + slab(rect(x - 22, 18, 44, 21), -2, -4, '#ffffff', C[col]);
  });
  b += slab(rect(8, 152, 246, 36), 4, -6, '#ffcf98', '#8a4f38') + inkline('M10 170H252', '#54303a', 3) + [40, 220].map((x) => `<circle cx="${x}" cy="194" r="15" fill="#241420"/><circle cx="${x}" cy="194" r="11" fill="#7a4538"/><path d="M${x - 10} 190a11 11 0 0 1 14 -7" stroke="#ffcf98" stroke-width="3" fill="none"/><circle cx="${x}" cy="194" r="4" fill="#ffd98a"/>`).join('');
  return b;
}

/* ---- the telescope, and the village it shows you upside down ---- */
const CHURCH = { h: 8, m: 5 };
const TOWER_TIME = `${CHURCH.h}:${String(CHURCH.m).padStart(2, '0')}`;
const scopeArt = { w: 520, h: 520, body: (() => {
  const village = (() => {
    let v = `<defs>${fade('sc-s', [0, '#17143f'], [0.6, '#4a3c94'], [1, '#c98ac0'])}${across('sc-c', [0, '#d8b8ee'], [0.1, '#7a6ab4'], [0.55, '#4a3f86'], [1, '#2a2460'])}${glow('sc-w', '#ffd98a', 0.7)}</defs><path d="M0 0H520V360H0Z" fill="url(#sc-s)"/>`;
    for (let i = 0; i < 30; i++) v += `<circle cx="${(i * 97) % 520}" cy="${(i * 53) % 210}" r="${n1(1.6 + (i % 3) * .7)}" fill="#fff6dc"/>`;
    v += ridge(-10, 530, 300, 60, 80, '#6a4f9e', 5, 420) + `<path d="M0 360Q140 330 300 350T520 340V520H0Z" fill="#241d56"/><path d="M0 402Q160 372 320 394T520 384V520H0Z" fill="#17133f"/>`;
    // the church: a spire, and a clock you could set yours by
    v += face([[306, 262], [372, 262], [398, 306], [398, 372], [306, 372]], '#352c74') + face([[300, 306], [338, 246], [404, 306]], '#1c1746') + inkline('M338 246L404 306', '#b89ae0', 4) + face([[330, 372], [330, 334], [338, 324], [346, 334], [346, 372]], '#ffd98a') + face([[366, 372], [366, 334], [374, 324], [382, 334], [382, 372]], '#ffd98a');
    v += face(rect(226, 190, 80, 184), 'url(#sc-c)') + bricks(226, 190, 80, 184, { row: 16, len: 30, seam: '#1c1746', sw: 1.8, seed: 5, a: 0.5 }) + face([[216, 192], [266, 72], [316, 192]], '#241d56') + face([[216, 192], [266, 72], [262, 192]], '#8f72c8') + inkline('M266 74V46M256 56H276', '#fff6dc', 4) + `<path d="M246 374V328Q246 306 266 300Q286 306 286 328V374Z" fill="#120f30"/>`;
    v += `<circle cx="266" cy="236" r="62" fill="url(#sc-w)"/>` + ART.clockFace(266, 236, 31, CHURCH.h, CHURCH.m, { face: '#fff3d0', ink: '#2a1420', rim: '#8a5a2c' });
    [[66, 330, 1], [128, 350, 0], [440, 346, 1], [490, 330, 1], [186, 372, 1], [404, 392, 0]].forEach(([x, y, on]) => v += face([[x - 30, y + 46], [x - 30, y], [x, y - 28], [x + 30, y], [x + 30, y + 46]], '#1c1746') + inkline(`M${x - 34} ${y + 3}L${x} ${y - 29}L${x + 34} ${y + 3}`, '#b89ae0', 4) + (on ? `<circle cx="${x}" cy="${y + 18}" r="30" fill="url(#sc-w)" opacity=".7"/>` : '') + face(rect(x - 8, y + 8, 16, 18), on ? '#ffd98a' : '#3a3074'));
    return v;
  })();
  // the eyepiece turns the world over, as a telescope's will
  return `<defs>${fade('sc-r', [0, '#ffe6a8'], [0.3, '#c48c48'], [1, '#5a3420'])}</defs><circle cx="260" cy="260" r="256" fill="url(#sc-r)"/><circle cx="260" cy="260" r="242" fill="#1a0f1c"/><clipPath id="eye"><circle cx="260" cy="260" r="232"/></clipPath>`
    + `<g clip-path="url(#eye)"><g transform="rotate(180 260 260)">${village}</g></g><circle cx="260" cy="260" r="226" fill="none" stroke="#07060f" stroke-width="14" opacity=".4"/>`;
})() };
const telescopeBody = `<defs>${fade('te-b', [0, '#fff0c0'], [0.22, '#e8b45c'], [0.6, '#b8803a'], [1, '#6d4526'])}</defs><ellipse cx="96" cy="254" rx="74" ry="5" fill="#07060f" opacity=".6"/>` + inkline('M98 128L46 252M98 128L150 252M98 128V250', '#4a2430', 10, 'stroke-linecap="round"') + inkline('M95 128L43 250M95 130V248M96 128L147 250', '#d9986a', 2.6, 'stroke-linecap="round"')
  + slab(rect(86, 112, 24, 20), -2, -3, '#ffe6a8', '#8a5a2c') + `<g transform="rotate(16 96 96)">` + face(rect(20, 78, 92, 36), 'url(#te-b)') + face(rect(112, 83, 52, 26), 'url(#te-b)') + face(rect(164, 87, 18, 18), 'url(#te-b)') + face(rect(8, 74, 16, 44), 'url(#te-b)') + face(rect(108, 79, 8, 34), '#fff0c0') + face(rect(108, 100, 8, 13), '#8a5a2c') + face(rect(180, 84, 7, 24), '#2a1420') + `<ellipse cx="8" cy="96" rx="6" ry="21" fill="#a8dcff"/><path d="M5 84Q3 92 5 100" stroke="#fff" stroke-width="3" fill="none"/></g>`;

/* ---- the great clock ---- */
function clockBody(open) {
  const [h, m] = open ? [CHURCH.h, CHURCH.m] : [3, 40];
  return `<defs>${glow('cl-g', '#ffd98a', open ? 0.9 : 0.35)}${fade('cl-r', [0, '#ffe6a8'], [0.4, '#c48c48'], [1, '#5a3420'])}</defs><circle cx="120" cy="120" r="118" fill="url(#cl-r)"/><circle cx="120" cy="120" r="106" fill="#3a2028"/>` + ART.clockFace(120, 120, 98, h, m, { numerals: true, face: open ? '#fff3d0' : '#d9cdb8', ink: '#2a1420', rim: '#8a5a2c' }) + `<circle cx="120" cy="120" r="98" fill="url(#cl-g)" opacity=".5"/><path d="M34 98A90 90 0 0 1 96 34" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".5"/>`;
}

/* ---- the rod ---- */
const ROD_AT = 73;
const READY4 = [['winch', 'bell'], ['capacitor', 'bolt'], ['towerclock', 'moon']];
function rodBody(st) {
  let b = `<defs>${across('ro-s', [0, '#f4ecff'], [0.4, '#8f8ad0'], [1, '#3a3778'])}${across('ro-c', [0, '#ffd9a0'], [0.3, '#d9804a'], [1, '#6d3430'])}${fade('ro-b', [0, '#6a68b4'], [1, '#34316e'])}${glow('ro-g', '#d8ecff', 0.95)}</defs>`;
  if (st.solved || st.live) b += `<ellipse cx="74" cy="${st.solved ? 120 : 350}" rx="74" ry="${st.solved ? 180 : 110}" fill="url(#ro-g)" opacity="${st.solved ? 1 : .6}"/>`;
  b += face(rect(70, 14, 8, 60), 'url(#ro-s)') + face(rect(66, 60, 16, 236), 'url(#ro-s)') + face(rect(60, 58, 28, 9), '#e0a860') + face(rect(60, 58, 28, 3), '#fff0c0') + `<circle cx="74" cy="12" r="11" fill="#8f8ad0"/><path d="M63.500 11a10.500 10.500 0 0 1 21 0q-10 6 -21 0z" fill="#fff"/>`;
  // three white insulators, and the coil below them
  b += [218, 244, 270].map((y, i) => `<ellipse cx="74" cy="${y + 9}" rx="${24 + i * 5}" ry="9" fill="#8a86d0"/><ellipse cx="74" cy="${y + 5}" rx="${24 + i * 5}" ry="8" fill="#f4ecff"/>`).join('') + face(rect(46, 292, 56, 146), 'url(#ro-b)');
  for (let i = 0; i < 7; i++) b += `<path d="M24 ${302 + i * 20}Q74 ${324 + i * 20} 124 ${302 + i * 20}" fill="none" stroke="#4a1f28" stroke-width="13"/><path d="M24 ${300 + i * 20}Q74 ${322 + i * 20} 124 ${300 + i * 20}" fill="none" stroke="url(#ro-c)" stroke-width="10" stroke-linecap="round"/>`;
  b += slab(rect(12, 438, 126, 100), -4, -7, '#f4ecff', 'url(#ro-b)');
  READY4.forEach(([id, g], i) => {
    const on = st.solved || (st.open && st.open[id]), x = 38 + i * 36;
    b += (on ? `<circle cx="${x}" cy="466" r="26" fill="url(#ro-g)" opacity=".8"/>` : '') + `<circle cx="${x}" cy="466" r="13" fill="#131130"/><circle cx="${x}" cy="466" r="10" fill="${on ? '#a8e0ff' : '#2c2960'}"/><path d="M${x - 7} 464a8 8 0 0 1 8 -6" stroke="#fff" stroke-width="2.600" fill="none" opacity="${on ? 1 : .5}"/>` + GL(g, x - 12, 490, 24, on ? '#e6f6ff' : '#a6a0ec');
  });
  if (st.solved) b += `<path d="M74 0l-18 50 16 -4 -22 60" stroke="#fff" stroke-width="7" fill="none" stroke-linejoin="round"/>`;
  return b;
}

const POS4 = {
  towerclock: { x: 79,    y: 17.8, w: 14.4,  h: 25.6 },
  gears:      { x: 64.4,  y: 45.6, w: 14.4,  h: 19.6 },
  winch:      { x: 81.9,  y: 61.1, w: 16.25, h: 27.8 },
  telescope:  { x: 54.4,  y: 64.4, w: 11.9,  h: 28.9 },
  rod:        { x: 44,    y: 6.7,  w: 9.25,  h: 59.6 },
  camera:     { x: 30,    y: 54.4, w: 10,    h: 37.8 },
  capacitor:  { x: 9.4,   y: 50,   w: 16.25, h: 21.1 },
};

const ROOM4 = {
  id:'tower', name:'Room 4 — The Tower', floor:'#1c1840', scene:'tower',
  relays:[{el:'rl-tower',mode:'pulse',period:2.6}],
  wrongVfx:'dim',
  intro:"The storm the Baron waited his whole life for is here. Catch it, and the gate lifts.",
  objective:"Set the winch, charge the jars, start the clock — and <b>ride the lightning</b>. The portcullis runs on the storm.",
  entryBeat:"The tower door was barred from this side — and the bar now leans against the battlement, set aside as gently as a sleeping child. It wanted you to reach the top. It's the gate it never learned to open.",
  entrySound:'thunder',
  completeText:"The winch is geared, the jars are full, and the great clock is going again. The storm is directly overhead — the next strike is yours to take.",
  chain:`The crank on the drive gears is wound sunwise and gears in mesh turn opposite ways, so the sun gear turns anticlockwise, the moon gear clockwise, the bell and crown gears anticlockwise off the moon, the key gear clockwise off the crown, and the star gear has been slid out of mesh and stands still: the winch's clutches are set ${CLUTCHES.join(', ')} → the Baron's photograph of the capacitor is a glass negative — the sky is pale and the bolt is black — so its cyan cap is really red, its blue cap really yellow and its orange cap really blue, and the jars are charged red ${CHARGE.red}, yellow ${CHARGE.yellow}, blue ${CHARGE.blue}: ${CAPACITOR.join(', ')} → the telescope turns the village upside down; the right way up, the church clock says ${TOWER_TIME}, and the great clock is set to it → with all three done the rod goes up, and the coil's dial is swept until the meter fills, at ${ROD_AT}.`,
  objects:[
    { id:'gears', icon:'⚙️', name:'The Drive Gears', pos:POS4.gears,
      desc:"The train of gears that drives the winch, behind a broken guard. Every shaft but the crank's wears a little brass emblem.",
      figure:ART.svg(gearsArt.w, gearsArt.h, gearsArt.body),
      sprite:ART.sprite(POS4.gears, gearsArt.w, gearsArt.h, gearsArt.body) },
    { id:'winch', icon:'🏗️', name:'Portcullis Winch', pos:POS4.winch,
      desc:"The chain to the portcullis comes up through the floor and round this drum. Six clutches, each with an emblem: one way, the other way, or not at all.",
      sprite:st=>ART.sprite(POS4.winch, 260, 256, winchBody(st)),
      puzzle:{ type:'combo', opens:'winch', from:['gears'], faces:SPIN_FACES, wheels:CLUTCH_MARKS.map(g=>({ mark:{ glyph:g } })), answer:CLUTCHES, tryLabel:'Engage',
        miss:"The drum lurches, the gears shriek, and the clutches throw themselves out again.",
        hints:[
          "Six clutches, each marked with an emblem: clockwise, anticlockwise, or still. The same emblems are on the drive gears behind the guard.",
          "The crank turns the big gear the way its arrow shows, and gears that touch always turn opposite ways. Follow the train along — and look hard at whether every gear really touches its neighbour.",
          "Sun anticlockwise, moon clockwise, star still, bell anticlockwise, crown anticlockwise, key clockwise."
        ],
        solvedText:"Six clutches bite. The drum takes up forty years of slack, and somewhere below, the portcullis shifts in its grooves." } },
    { id:'camera', icon:'📷', name:"The Baron's Camera", pos:POS4.camera,
      desc:"His camera, still on its legs, and the last glass plate he ever took leaning against it: the capacitor, the night it was full.",
      figure:ART.svg(plateArt.w, plateArt.h, plateArt.body),
      sprite:ART.sprite(POS4.camera, 160, 340, cameraBody) },
    { id:'capacitor', icon:'🫙', name:'The Capacitor', pos:POS4.capacitor,
      desc:"Three Leyden jars under three coloured caps, all of them empty. Each takes its charge in five steps.",
      sprite:st=>ART.sprite(POS4.capacitor, 260, 210, bankBody(st.solved)),
      puzzle:{ type:'levels', opens:'charge', feel:'pour', from:['camera'], cols:BANK.map(c=>({ mark:{ color:c } })), max:5, skin:'tanks', answer:CAPACITOR, tryLabel:'Close the circuit',
        miss:"Blue fire crawls up the jars and dies. Not like that.",
        hints:[
          "Three jars to charge, and a photograph of them full. But the caps in the photograph are colours this capacitor doesn't have.",
          "It is a glass negative: everything is its opposite. The sky is pale and the bolt is black — and so every colour is its opposite too. Cyan is red, blue is yellow, orange is blue.",
          `Red ${CHARGE.red}, yellow ${CHARGE.yellow}, blue ${CHARGE.blue}: ${CAPACITOR.join(', ')}.`
        ],
        solvedText:"The jars fill with crawling blue light, red to four, yellow to one, blue to three, and the air on the tower top starts to taste of tin." } },
    { id:'telescope', icon:'🔭', name:'The Telescope', pos:POS4.telescope,
      desc:"A brass telescope on a tripod, trained on the village in the valley. The church is just in the middle of it.",
      figure:ART.svg(scopeArt.w, scopeArt.h, scopeArt.body),
      sprite:ART.sprite(POS4.telescope, 190, 260, telescopeBody) },
    { id:'towerclock', icon:'🕰️', name:'The Great Clock', pos:POS4.towerclock,
      desc:"The tower's great clock, stopped. The Baron kept it to the village church to the minute.",
      sprite:st=>ART.sprite(POS4.towerclock, 240, 240, clockBody(st.solved)),
      puzzle:{ type:'clock', made:'brass', opens:'clockwork', from:['telescope'], start:{h:3,m:40}, answer:TOWER_TIME, tryLabel:'Start the clock',
        miss:"The great clock ticks twice and stops again. That is not the village's time.",
        hints:[
          "A clock to set, and a telescope trained on the village church — which has a clock of its own.",
          "Look at the church in the telescope: the spire points down and the stars are underneath. A telescope turns everything upside down — the church clock too. Turn it the right way up before you read it.",
          `The right way up, the church clock says ${TOWER_TIME}.`
        ],
        solvedText:"The great clock catches, and goes. Down in the valley, as if it heard, the church bell starts to ring." } },
    { id:'rod', icon:'⚡', name:'The Lightning Rod', pos:POS4.rod, ringAt:[50, 88], needs:READY4.map(r=>r[0]),
      desc:"The rod is up in the storm and the coil at its foot is live. One dial left: sweep it until the coil sings, and the sky will find you.",
      deadDesc:"The rod lies in its cradle under three dark lamps. The winch, the capacitor and the clock must all be ready before it will rise.",
      deadFigure:st=>ART.svg(148, 540, rodBody(st)),
      sprite:st=>ART.sprite(POS4.rod, 148, 540, rodBody(st)),
      puzzle:{ type:'tune', opens:'charge', min:0, max:100, step:1, start:12, at:ROD_AT, tol:1, unit:'',
        hints:[
          "Sweep the coil's dial slowly and watch the meter: it climbs as you get close.",
          "Somewhere past the middle of the dial the meter fills completely. Hold it there.",
          `The coil sings at ${ROD_AT}.`
        ],
        solvedText:"" } },
  ]
};

const ROOMS = [ROOM1, ROOM2, ROOM3, ROOM4];

registerScenario({
  id:'vorstag', locks:{ made:'iron' }, classic:true,
  titleFx:'rain', titleLightning:true,
  story:[
    "The mountain road washed out beneath your carriage, and Castle Vorstag — dead these forty years, the villagers swear — stood with its gate open and its fires lit.",
    "The gate is closed now. The late Baron's laboratory sits at the top of the keep, and the famous slab, the one the trials were about, is empty. The straps were unbuckled from the inside, and folded.",
    "The portcullis runs on the storm: charge the tower, catch the lightning, signal the village. And if you hear something dragging its feet in the halls — it isn't dragging them toward the exit. It doesn't need one."
  ],
  begin:'Step inside', finalButton:'Ride the lightning',
  ratings:['Master Galvanist','Able Alchemist','Candle Apprentice','Barely Made the Gate','Kept By the Castle'],
  shareTitle:'escaped Castle Vorstag',
  victoryTitle:'The gate is open',
  victoryProse:`The strike takes the rod with a sound like the sky tearing loose, the coil drinks it whole, and the portcullis climbs its chains for the first time in forty years. You run the causeway in the rain, lungs burning, the village lights swinging up ahead.<br><br>
    At the valley gate you look back once. On the tower's crown, framed against the storm, something tall raises one arm — not reaching. Waving. The way you'd wave to guests you hoped might visit again.<br><br>
    The Baron built it a body. Nobody ever taught it goodbye.`,
  gameOverProse:`The chapel bell tolls one. Far below you, unhurried, the doors of the keep begin to open on their own.<br><br>The storm moves on across the valley, taking its lightning with it.`,
  flare:{x:779,y:600,hue:[190,170,255]},
  /* A walled yard; a room of books, which swallow a sound; a stone cellar; the open top of a tower. */
  acoustics:[
    {size:1.3, tone:2700, pre:.045, wet:.17},
    {size:.7, tone:1700, pre:.012, wet:.13},
    {size:2.5, tone:3000, pre:.018, wet:.28},
    {size:.8, tone:2300, pre:.06, wet:.08}
  ],
  ambience:[
    {rain:.05, wind:.09, drone:.03},
    {fire:.17, drone:.035, wind:.03, rain:.008},
    {hum:.045, drone:.045, wind:.03, fire:.13},
    {wind:.2, rain:.035, drone:.06}
  ],
  fx:['mist','pollen','drips','embers'],
  // s: the sound, w: how likely, at: where it stands (-1 left, 1 right), far: how far off, v: what the screen does with it
  // the light in each room that somebody is seen by: what kind (LIGHTS), its colour, and what is heard with it
  strikes:[{k:'bolt',c:[150,164,206],s:'thunder',hit:'clap'},{k:'bolt',c:[122,148,202],s:'thunder',hit:'clap'},{k:'bolt',c:[140,164,206],s:'thunder',hit:'clap'},{k:'bolt',c:[140,150,196],s:'thunder',hit:'clap'}],
  events:[
    [{s:'thunder',w:2,far:.45,v:'strike'},{s:'wolf',w:1,far:.75},{s:'gurgle',w:2,at:-.7,far:.2},{s:'gate',w:2,at:.1,far:.4},{s:'churchbell',w:1,far:.9},{s:'cloth',w:1,at:.6,far:.45}],
    [{s:'creak',w:2,far:.35},{s:'logshift',w:2,at:-.08,far:.25},{s:'rattle',w:2,at:-.7,far:.35},{s:'mouse',w:1,far:.3},{s:'paper',w:1,far:.35},{s:'thunder',w:1,far:.9}],
    [{s:'bubble',w:3,at:.3,far:.2},{s:'drip',w:2,far:.4},{s:'arc',w:2,at:-.24,far:.3,v:'sparks',on:[612,172]},{s:'glass',w:2,far:.25},{s:'chain',w:1,at:.8,far:.45},{s:'clank',w:1,far:.6}],
    [{s:'thunder',w:3,far:.2,v:'strike'},{s:'gears',w:2,at:.5,far:.3},{s:'cloth',w:2,at:-.7,far:.25},{s:'chain',w:1,far:.35},{s:'gust',w:2,far:.2},{s:'clank',w:1,far:.45}]
  ],
  // shown free of charge when a team has gone quiet for a while
  nudges:[
    "The rain slackens for a moment, and the courtyard shows you {it} again.",
    "A log shifts in the hearth. Firelight moves across {it}.",
    "Something in the glassware settles. Your eye lands on {it}.",
    "The wind drops. In the quiet, {it} is what you have left."
  ],
  // Three times a game something happens TO the team rather than around
  // them: somebody is seen who is not there in the next flash, a clue they
  // had already settled turns up disturbed, and the lights fail.
  intrusions:{
    squeeze:'Every candle in the hall leans flat and goes out together. The dark lasts long enough that somebody says so. Then they take again.',
    arrival:'A shadow stood in the far doorway, higher than a man. The next stroke lights the doorway, and the rain falling past it.',
    midroom:'The jar you had already settled is standing open. Its wax seal is on the floor beside it.'
  },
  finale:'strike',          // what it sounds like to get away
  wrongBeats:WRONG_BEATS, wrongSounds:WRONG_SOUNDS,
  scenes:SCENES, rooms:ROOMS
});
})();
