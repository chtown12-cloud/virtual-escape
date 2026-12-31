/* ============================================================
   THE PROSPERO — how it ends

   The last pod off the ship. She stands behind you with every light on that you
   lit, and the thing in the vents is only ever seen by a camera, which is the
   way it has been seen all along. It does not come after you. It puts the
   lights out, one deck after another, and goes back to waiting.
   ============================================================ */
(function () {
  const { room, faces, seeded, span, soft, mix, mist } = ENDING.kit;
  const { n1, some, rect, arc, line, face, side, slab, fade, across, glow, dots, inkline, plates, bend, crowns, stars } = ART.paint;
  const STORY = SCENARIOS.find((s) => s.id === 'prospero'), { BAY, podParts, blank, claws, limb, hazard, surround, stationIcon } = STORY.kit;

  const DARK = '#0a0512', COLD = '#e2f5ff', HOT = '#ffc4a0', SEAM = '#0d0b26', ROUND = 'stroke-linecap="round" stroke-linejoin="round"';
  const sky = (id) => `<defs>${fade(id, [0, '#070a2c'], [0.5, '#241c62'], [0.86, '#5a3a9a'], [1, '#8a4a9e'])}</defs><path d="M-20 -20H1620V920H-20Z" fill="url(#${id})"/>`;

  /* ---------- 1: the bay ---------- */
  const POD = STORY.rooms[3].objects.find((o) => o.id === 'pod').pos, BEACON = [880, 196], NEST = [809.6, 640.4], LIFT = 2700;
  /** How large she is so long after she lets go: she is getting faster all the time, along a line that ends at the beacon. */
  const gone = (t) => 1 / (1 + 2.1 * Math.max(0, (t - LIFT) / 1000) ** 2);
  const fire = () => `<defs>${glow('fi-a', '#6ab8ff', 0.7)}${glow('fi-b', '#eaf8ff', 1)}</defs><circle cx="${NEST[0]}" cy="${NEST[1]}" r="400" fill="url(#fi-a)"/>` + [[809.6, 597], [773.2, 661.5], [846, 661.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="104" fill="url(#fi-a)"/><circle cx="${x}" cy="${y}" r="62" fill="url(#fi-b)"/><circle cx="${x}" cy="${y}" r="23" fill="#fff"/>`).join('') + `<path d="M430 636Q810 628 1190 640Q810 652 430 636Z" fill="#eaf8ff" opacity=".7"/>`;
  /** The same bay by the light of it. */
  const blaze = () => `<defs>${fade('bz-d', [0, '#dff4ff', 0.75], [1, '#8ac4ff', 0.12])}${glow('bz-w', '#9ad0ff', 0.6)}</defs><ellipse cx="810" cy="560" rx="900" ry="520" fill="url(#bz-w)"/>` + face([[430, 612], [1190, 612], [1560, 900], [60, 900]], 'url(#bz-d)')
    + inkline(`${line(BAY.hole)}ZM420 596V92L494 36H1126L1200 104V596`, COLD, 6, ROUND) + inkline('M-10 259H424M-10 318H430M52 402H432V604M1196 160H1572M1196 160V530', COLD, 4, ROUND)
    + `<circle cx="${NEST[0]}" cy="${NEST[1]}" r="163" fill="none" stroke="${COLD}" stroke-width="5"/><circle cx="${NEST[0]}" cy="${NEST[1]}" r="144" fill="none" stroke="#fff" stroke-width="5"/>` + inkline(some(9, (i) => `M${60 + i * 190} 900L${n1(810 + (60 + i * 190 - 810) * 0.5)} 616`), '#eaf8ff', 2.4, 'opacity=".5"');
  const steam = (id, x, y, a) => ({ a, x: x - 260, y: y - 130, w: 520, h: 260, at: [x, y], body: mist(id, '#e6dcff', 0.8, [x, y, 220, 84], [x + 70, y - 34, 120, 60], [x - 84, y - 20, 110, 50]) });

  /* ---------- 2: what she looks like from outside ----------
     Drawn round the bay door, which is at 0,0. The rooms you were in are still lit. */
  const HOLE = BAY.hole.map(([x, y]) => [x - 810, y - 328]);
  /** The bay, seen from out there: a lit box with an empty cradle in it. */
  const inside = () => `<defs>${BAY.defs}${fade('in-w', [0, '#c8705e'], [1, '#6e3252'])}${fade('in-d', [0, '#7a3850'], [1, '#ffb48a'])}${fade('in-c', [0, '#2a1432'], [1, '#7a3850'])}${across('in-l', [0, '#48204a'], [1, '#a8586a'])}${across('in-r', [0, '#a8586a'], [1, '#3a1840'])}${glow('in-g', '#ffd8a0', 0.95)}${glow('in-t', '#5af0d0', 0.8)}<clipPath id="in-c1"><path d="${line(HOLE)}Z"/></clipPath></defs><g clip-path="url(#in-c1)">`
    + face([[-380, -280], [380, -280], [190, -118], [-190, -118]], 'url(#in-c)') + face([[-380, 280], [380, 280], [190, 112], [-190, 112]], 'url(#in-d)') + face([[-380, -280], [-190, -118], [-190, 112], [-380, 280]], 'url(#in-l)') + face([[380, -280], [190, -118], [190, 112], [380, 280]], 'url(#in-r)') + face(rect(-190, -118, 380, 230), 'url(#in-w)')
    + inkline(some(6, (i) => `M${-190 + i * 76} 112L${-380 + i * 152} 280`) + 'M-228 146H228M-286 196H286' + some(4, (i) => `M${-124 + i * 83} -118L${-248 + i * 165} -280`) + 'M-190 -40H190M-190 40H190', '#2a1032', 3, 'opacity=".55"')
    // the way you came in by, and nobody shut it
    + slab(rect(-52, -66, 104, 178), 0, -4, '#ffd8b0', '#3a1c3c') + face(rect(-42, -56, 84, 168), '#0c1c22') + `<ellipse cx="0" cy="40" rx="90" ry="110" fill="url(#in-t)" opacity=".5"/>` + face([[-42, 112], [42, 112], [70, 150], [-70, 150]], '#5af0d0', 'opacity=".25"')
    + [-1, 1].map((k) => slab(rect(k * 120 - 40, -150, 80, 11), 0, -3, '#fff6dc', '#ffe6b0') + `<ellipse cx="${k * 120}" cy="-138" rx="150" ry="90" fill="url(#in-g)" opacity=".8"/>`).join('')
    + `<ellipse cx="0" cy="196" rx="150" ry="24" fill="${DARK}" opacity=".45"/><circle cx="0" cy="96" r="92" fill="none" stroke="#ffe0b8" stroke-width="15"/><circle cx="2" cy="99" r="92" fill="none" stroke="#8a4a5c" stroke-width="13"/>` + [0, 90, 180, 270].map((a) => `<g transform="rotate(${a} 0 98)">${face(rect(-13, -10, 26, 22), '#eab044')}</g>`).join('') + face([[-70, 176], [-44, 186], [-62, 226], [-92, 226]], '#a85a62') + face([[70, 176], [44, 186], [62, 226], [92, 226]], '#5a2a48')
    + '</g>';
  /** The doors, standing open, and what they are set in. */
  const jambs = () => `<defs>${fade('jb-f', [0, '#6a62b4'], [1, '#221e52'])}</defs><g transform="translate(-810 -328)">${BAY.doors(296).replace(/data-a="\w+" /g, '')}</g>` + surround(HOLE, 34, SEAM, 'url(#jb-f)', HOT, '#ffe6c8');
  const BODY = [[-1060, 22], [-1010, -34], [-900, -78], [-720, -98], [-150, -106], [240, -106], [330, -84], [330, 96], [250, 124], [-160, 132], [-640, 126], [-880, 96], [-1010, 58]];
  const DOME = 'M-566 -104V-168Q-566 -232 -500 -232H-232Q-168 -232 -168 -168V-104Z', BRIDGE = [[-908, -126], [-890, -166], [-856, -180], [-712, -180], [-686, -150], [-692, -126]];
  const PANES = [[-500, -58], [-372, -58]];
  const beds = (y, s, c, seed) => crowns([[-566, y + 14], [-520, y], [-450, y + 8], [-380, y - 6], [-300, y + 6], [-230, y - 4], [-168, y + 12]], s, c, seed, -104);
  function ship() {
    const steel = 'url(#sh-b)', fin = (p, q) => slab(p, 2, -4, HOT, 'url(#sh-f)') + inkline(q, SEAM, 3, 'opacity=".7"');
    let b = `<defs>${fade('sh-b', [0, '#5a52a6'], [0.4, '#332e70'], [1, '#13113a'])}${fade('sh-f', [0, '#4a4490'], [1, '#1b1848'])}${fade('sh-n', [0, '#8f88d8'], [0.5, '#4a4490'], [1, '#17143c'])}${fade('sh-g', [0, '#1c4a5c'], [1, '#0c1f34'])}${glow('sh-r', '#ff5a4a', 0.95)}${glow('sh-d', '#ffb060', 0.75)}<clipPath id="sh-c"><path d="${line(BODY)}Z"/></clipPath><clipPath id="sh-v"><path d="${DOME}"/></clipPath></defs>`;
    // engines that will not be needed again, and what kept them cool
    b += fin([[170, -100], [236, -236], [308, -236], [296, -100]], 'M196 -140H300M214 -176H303M232 -212H306') + fin([[140, 124], [214, 250], [290, 250], [284, 112]], 'M168 158H286M188 192H287M208 226H288') + fin([[-820, 100], [-760, 214], [-676, 214], [-690, 116]], 'M-796 140H-688M-778 176H-684');
    b += [-58, 10, 76].map((y) => face([[330, y - 24], [398, y - 36], [398, y + 34], [330, y + 22]], 'url(#sh-n)') + inkline(`M330 ${y - 24}L398 ${y - 36}`, HOT, 3.4) + `<ellipse cx="398" cy="${y - 1}" rx="10" ry="35" fill="${SEAM}"/><path d="M404 ${y - 26}Q411 ${y} 404 ${y + 24}" fill="none" stroke="#8f88d8" stroke-width="3"/>`).join('');
    // the green deck, under its glass
    b += `<g clip-path="url(#sh-v)">${face(rect(-570, -236, 410, 140), 'url(#sh-g)')}${beds(-156, 20, '#123c46', 3)}${beds(-134, 16, '#0c2a36', 7)}</g>` + inkline(some(6, (i) => `M${-500 + i * 54} -104V-231`) + 'M-566 -168H-168', '#5a9aa8', 3.4) + `<path d="${DOME}" fill="none" stroke="#ffd0b4" stroke-width="5"/>` + slab(rect(-580, -112, 426, 16), 0, -4, HOT, '#332e70');
    // the bridge, and all it was listening with
    b += inkline('M-800 -192V-318M-822 -286H-778M-814 -304H-786', '#6a62b4', 5, ROUND) + `<circle cx="-800" cy="-322" r="26" fill="url(#sh-r)"/><circle cx="-800" cy="-322" r="4" fill="#ffe0d8"/><path d="M-734 -232Q-700 -194 -652 -206Q-664 -258 -700 -262Q-732 -262 -734 -232Z" fill="#6a62b4"/><path d="M-734 -232Q-732 -262 -700 -262Q-664 -258 -652 -206Q-690 -218 -734 -232Z" fill="#a8a0ea"/>` + inkline('M-690 -212L-700 -186M-693 -234L-668 -262', '#6a62b4', 5, ROUND) + slab([[-946, -70], [-918, -164], [-870, -196], [-704, -196], [-656, -142], [-600, -100], [-640, -90]], 3, -5, HOT, 'url(#sh-f)') + face(BRIDGE, '#0c0a24');
    b += side(BODY, 2, -6, HOT) + face(BODY, steel) + `<g clip-path="url(#sh-c)">${plates(-1060, -106, 1400, 240, { cols: 13, rows: [0.3, 0.68], seam: SEAM, sw: 2.6, rivet: 1.3, gap: 12, seed: 4, pale: '#b8b0ff', odd: 0.2 })}<path d="M-1060 60Q-500 96 340 70V140H-1060Z" fill="#0a0822" opacity=".45"/></g>`;
    // her name; the vents, which have no covers on them; and who has been at the edges
    b += ART.words(-560, 74, 'PROSPERO', { size: 78, face: 'display', weight: 700, spacing: 12, fill: '#b8b0ff', opacity: 0.55 }) + [[-880, 6], [-786, -40], [-226, -40], [-196, 84], [190, -72], [226, 60]].map(([x, y]) => slab(rect(x, y, 38, 19), 0, 3, '#8a80d0', '#05040f') + inkline(some(4, (i) => `M${x + 4 + i * 9} ${y + 24}l${-5 + i} 17`), '#a8a0ea', 1.8, `${ROUND} opacity=".7"`)).join('');
    b += PANES.map(([x, y]) => slab([[x, y + 12], [x + 12, y], [x + 96, y], [x + 108, y + 12], [x + 108, y + 44], [x + 96, y + 56], [x + 12, y + 56], [x, y + 44]], 0, -4, HOT, '#0c0a24')).join('');
    return b + `<ellipse cx="0" cy="0" rx="250" ry="190" fill="url(#sh-d)"/><g transform="scale(.3)">${inside()}${jambs()}</g>`;
  }
  /** What is lit in her, deck by deck; each can go out. */
  const LIT = {
    bridge: { x: -980, y: -260, w: 380, h: 220, body: `<defs>${fade('lb-a', [0, '#4a3aa8'], [0.6, '#c890e0'], [1, '#ffc0a0'])}${glow('lb-g', '#d8c0ff', 0.75)}</defs><ellipse cx="-798" cy="-152" rx="180" ry="100" fill="url(#lb-g)"/>` + face(BRIDGE, 'url(#lb-a)') + inkline('M-838 -180V-126M-764 -180V-126', '#2a2560', 5) + face([[-812, -126], [-812, -152], [-802, -160], [-790, -160], [-782, -152], [-782, -126]], '#1c1848') },
    cryo: { x: -540, y: -110, w: 320, h: 160, body: `<defs>${fade('lc-a', [0, '#b8f4ff'], [1, '#3a9ac8'])}${glow('lc-g', '#8ae8ff', 0.7)}</defs><ellipse cx="-382" cy="-30" rx="160" ry="76" fill="url(#lc-g)"/>` + PANES.map(([x, y]) => face([[x + 4, y + 13], [x + 13, y + 4], [x + 95, y + 4], [x + 104, y + 13], [x + 104, y + 43], [x + 95, y + 52], [x + 13, y + 52], [x + 4, y + 43]], 'url(#lc-a)') + some(3, (i) => `<rect x="${x + 16 + i * 28}" y="${y + 12}" width="20" height="40" rx="9" fill="#1c4a7a"/><rect x="${x + 20 + i * 28}" y="${y + 17}" width="12" height="17" rx="5" fill="#d8f8ff"/>`)).join('') },
    green: { x: -640, y: -300, w: 540, h: 240, body: `<defs>${fade('lg-a', [0, '#e86ab8'], [0.45, '#5aa89a'], [1, '#1c6a5c'])}${glow('lg-g', '#7af0b8', 0.6)}${glow('lg-p', '#ffa8e0', 0.95)}<clipPath id="lg-c"><path d="${DOME}"/></clipPath></defs><ellipse cx="-367" cy="-176" rx="260" ry="110" fill="url(#lg-g)"/><g clip-path="url(#lg-c)">${face(rect(-570, -236, 410, 140), 'url(#lg-a)')}${beds(-158, 20, '#48d89a', 3)}${beds(-155, 20, '#1c8a6a', 3)}${beds(-134, 16, '#0f5a50', 7)}${[-480, -367, -254].map((x) => `<ellipse cx="${x}" cy="-206" rx="70" ry="46" fill="url(#lg-p)"/>` + face(rect(x - 26, -214, 52, 7), '#fff0fa')).join('')}</g>` + inkline(some(6, (i) => `M${-500 + i * 54} -104V-231`) + 'M-566 -168H-168', '#0f3a44', 3.4) },
  };

  /** The pod from the side, nose to the right, with whoever is in it. */
  function pod(crew) {
    const who = faces(crew, 8), n = who.length, gap = Math.min(86, 384 / n), size = Math.min(68, gap * 0.88), x0 = 30 - (n - 1) * gap / 2, hull = 'M-262 -106Q-60 -134 116 -122Q258 -110 322 0Q258 110 116 122Q-60 134 -262 106Q-288 0 -262 -106Z';
    const fin = (k) => face([[-238, k * 108], [-338, k * 196], [-388, k * 196], [-316, k * 92]], '#a82f3c') + face(k < 0 ? [[-238, -108], [-338, -196], [-388, -196], [-372, -186], [-250, -100]] : [[-316, 92], [-388, 196], [-376, 196], [-296, 98]], '#ff9a5a');
    return `<defs>${fade('pd-h', [0, '#fffaf0'], [0.34, '#f8dcb8'], [0.62, '#d08a78'], [1, '#5a2a4e'])}${fade('pd-b', [0, '#ffa868'], [0.5, '#e0503c'], [1, '#6a1f3c'])}${fade('pd-s', [0, '#eef2ff'], [0.4, '#9aa0c4'], [1, '#2c2648'])}${fade('pd-w', [0, '#ffe0a0'], [1, '#f08a4a'])}${glow('pd-g', '#ffd890', 0.7)}<clipPath id="pd-c"><path d="${hull}"/></clipPath></defs>` + fin(-1) + fin(1)
      + [-60, 0, 60].map((y) => face([[-300, y - 17], [-352, y - 28], [-352, y + 28], [-300, y + 17]], 'url(#pd-s)') + `<ellipse cx="-352" cy="${y}" rx="8" ry="28" fill="#160b1e"/>`).join('')
      + face([[-304, -88], [-262, -106], [-262, 106], [-304, 88]], 'url(#pd-b)') + `<path d="${hull}" fill="url(#pd-h)"/><g clip-path="url(#pd-c)"><path d="M224 -130H340V130H224Q272 0 224 -130Z" fill="url(#pd-b)"/><path d="M-250 -130H-226V130H-250Q-276 0 -250 -130Z" fill="url(#pd-b)"/><path d="M-270 -92Q-60 -120 112 -108Q196 -100 262 -56" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity=".9"/></g>`
      + inkline('M-182 -114Q-190 -86 -192 -64M-192 58Q-190 88 -182 114M216 -104Q258 0 216 104', '#a8606a', 3, 'opacity=".7"') + dots([[-240, -84], [-246, -42], [-248, 0], [-246, 42], [-240, 84], [250, -52], [262, 0], [250, 52]], 3.4, '#5a1c34')
      + `<rect x="-170" y="-62" width="402" height="116" rx="56" fill="#fff"/><rect x="-168" y="-58" width="402" height="114" rx="56" fill="#5a2a48"/><rect x="-158" y="-49" width="382" height="96" rx="47" fill="url(#pd-w)"/>`
      + who.map((f, i) => { const x = n1(x0 + i * gap); return f ? `<path d="M${x - gap * 0.42} 47V28Q${x - gap * 0.4} 6 ${x} 6T${n1(+x + gap * 0.42)} 28V47Z" fill="#8a3a3c" opacity=".55"/><text x="${x}" y="${n1(size * 0.32)}" font-size="${n1(size)}" text-anchor="middle">${f}</text>` : `<g transform="translate(${x} 0)"><circle cx="-1.500" cy="-11.500" r="19" fill="#fff0c8"/><path d="M-31 46Q-29 12 -1 10Q27 12 29 46Z" fill="#fff0c8"/><circle cy="-10" r="19" fill="#2a1024"/><path d="M-30 47Q-28 14 0 12Q28 14 30 47Z" fill="#2a1024"/></g>`; }).join('')
      + `<path d="M-128 -44H-70L-118 42L-146 36Q-174 -10 -128 -44ZM-30 -48H-4L-54 46H-80Z" fill="#fff" opacity=".2"/>` + (crew && crew.flag ? `<text x="-205" y="14" font-size="42" text-anchor="middle">${crew.flag}</text>` : '') + `<circle class="blink" cx="40" cy="-128" r="6" fill="#ff5a4a"/>`;
  }
  const plume = () => `<defs>${across('pl-a', [0, '#4aa0ff', 0], [0.7, '#8ad0ff', 0.5], [1, '#f2fbff', 0.95])}${glow('pl-g', '#6ab8ff', 0.75)}</defs><ellipse cx="-392" cy="0" rx="230" ry="150" fill="url(#pl-g)"/>` + [-60, 0, 60].map((y) => `<path d="M-356 ${y - 24}Q-470 ${y - 20} ${y ? -620 : -720} ${y * 0.7}Q-470 ${y + 20} -356 ${y + 24}Z" fill="url(#pl-a)"/><path d="M-356 ${y - 11}Q-420 ${y - 8} -486 ${y * 0.9}Q-420 ${y + 8} -356 ${y + 11}Z" fill="#fff"/>`).join('');
  /** The one you never got to. */
  const planet = (x, y, r) => `<defs><radialGradient id="pt-a" cx=".34" cy=".28" r=".9"><stop offset="0" stop-color="#fff0cc"/><stop offset=".3" stop-color="#ffb48a"/><stop offset=".62" stop-color="#e0607a"/><stop offset="1" stop-color="#4a2468"/></radialGradient>${glow('pt-g', '#ff9a90', 0.5)}<clipPath id="pt-c"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath></defs><circle cx="${x}" cy="${y}" r="${r * 2.1}" fill="url(#pt-g)"/><g transform="rotate(-15 ${x} ${y})"><path d="M${x - r * 1.72} ${y}A${r * 1.72} ${r * 0.3} 0 0 1 ${x + r * 1.72} ${y}" fill="none" stroke="#c98a9a" stroke-width="${r * 0.11}"/></g><circle cx="${x}" cy="${y}" r="${r}" fill="url(#pt-a)"/><g clip-path="url(#pt-c)" fill="none" stroke="#fff0d8" opacity=".25">${[-0.5, -0.2, 0.14, 0.42].map((k, i) => `<path d="M${x - r} ${y + r * (k + 0.28)}Q${x} ${y + r * (k - 0.1)} ${x + r} ${y + r * (k - 0.24)}" stroke-width="${r * [0.05, 0.1, 0.04, 0.08][i]}"/>`).join('')}</g><g transform="rotate(-15 ${x} ${y})"><path d="M${x - r * 1.72} ${y}A${r * 1.72} ${r * 0.3} 0 0 0 ${x + r * 1.72} ${y}" fill="none" stroke="#ffe6c8" stroke-width="${r * 0.13}"/><path d="M${x - r * 1.5} ${y}A${r * 1.5} ${r * 0.24} 0 0 0 ${x + r * 1.5} ${y}" fill="none" stroke="#ffb0a0" stroke-width="${r * 0.05}"/></g>`;
  /** Where she is in the picture: her door at x, y. The sheets of her are cut to size, and all turn on the door. */
  const sheet = (a, x, y, part) => ({ a, x: x + part.x, y: y + part.y, w: part.w, h: part.h, at: [x, y], body: `<g transform="translate(${x} ${y})">${part.body}</g>` });
  const whole = (a, x, y) => [sheet(a, x, y, { x: -1080, y: -340, w: 1500, h: 610, body: ship() }), ...Object.keys(LIT).map((k) => sheet(`${a} ${k}`, x, y, LIT[k]))];

  /* ---------- 3: the aft camera ---------- */
  /** What was in the vents: mostly length, folded up to fit a hole that was made for a boat. The hands go over the frame. */
  const RIM = '#ffb070', LIMBS = [[[-50, -150], [-146, -216], [-232, -92], [-296, -190], [-352, -206]], [[50, -150], [138, -210], [240, -128], [286, -36], [352, -52]], [[-28, 92], [-124, 22], [-190, 132], [-252, 206], [-336, 224]], [[28, 92], [116, 34], [172, 150], [248, 190], [336, 236]]], HOLD = [92, -92, 70, -66];
  const folded = () => LIMBS.map((l, i) => limb(l, 27, '#8a4030')).join('').replace(/<g /g, '<g transform="translate(-2 -3)" ') + LIMBS.map((l) => limb(l, 24, DARK)).join('') + `<path d="M-66 -156Q0 -200 66 -156Q76 -96 46 -30Q38 40 42 104Q0 130 -42 104Q-38 40 -46 -30Q-76 -96 -66 -156Z" fill="${DARK}"/>` + inkline('M-64 -150Q-74 -96 -46 -30Q-38 40 -42 100M64 -150Q74 -96 46 -30Q38 40 42 100', RIM, 3.4, 'opacity=".9"') + inkline(some(5, (i) => `M${-34 + i * 2} ${44 + i * 10}Q0 ${54 + i * 10} ${34 - i * 2} ${44 + i * 10}`), '#7a3a2c', 2.6, 'opacity=".7"');
  const grip = () => LIMBS.map((l, i) => { const [x, y] = l[4]; return `<g transform="translate(${i % 2 ? 2 : -2} -3)">${claws(x, y, HOLD[i], 1.04, '#c8705a')}</g>` + claws(x, y, HOLD[i], 1.02, DARK); }).join('');
  const FACE = blank(0, -88, 0, 1.2, DARK, inkline('M-70 -40Q-74 22 -44 86Q-30 118 -16 128M-68 -54Q-60 -108 -6 -114Q32 -108 40 -46Q44 18 14 84', RIM, 3.4, ROUND) + inkline('M-34 -74Q-50 -20 -32 40', '#9ab8ff', 8, `${ROUND} opacity=".16"`));
  /** The wall of the ship round the door, from a hundred feet off. */
  const wall = () => `<defs>${fade('wl-a', [0, '#4a4390'], [0.5, '#2a2664'], [1, '#100e33'])}${glow('wl-g', '#ffb060', 0.8)}</defs>` + face(rect(-1100, -700, 2200, 1400), 'url(#wl-a)') + plates(-1100, -700, 2200, 1400, { cols: 6, rows: [0.16, 0.36, 0.7, 0.86], seam: SEAM, sw: 5, rivet: 3, gap: 34, seed: 6, pale: '#b8b0ff', odd: 0.2 }) + `<ellipse cx="0" cy="0" rx="760" ry="560" fill="url(#wl-g)" opacity=".8"/>`
    + [[-740, -170], [-640, 236], [612, -152], [600, 190]].map(([x, y]) => slab(rect(x, y, 128, 64), 0, 7, '#8a80d0', '#05040f') + `<g transform="rotate(${x < 0 ? 24 : -18} ${x} ${y + 64})">${slab(rect(x + 4, y + 66, 122, 9), 0, 5, HOT, '#4a4390')}</g>` + inkline(some(4, (i) => `M${x + 14 + i * 30} ${y + 92}l${-18 + i * 3} 58`), '#b8b0ff', 4, `${ROUND} opacity=".55"`)).join('');
  /** A picture that has been through a wire: `lens` goes over whatever the camera sees. */
  const lens = () => `<defs>${fade('ln-a', [0, '#cfe0ff', 0], [0.5, '#cfe0ff', 0.1], [1, '#cfe0ff', 0])}<radialGradient id="ln-v" r=".72"><stop offset=".55" stop-color="#05040f" stop-opacity="0"/><stop offset="1" stop-color="#05040f" stop-opacity=".72"/></radialGradient></defs><path d="M-20 -20H1620V920H-20Z" fill="url(#ln-v)"/>` + inkline(some(128, (i) => `M-20 ${i * 7.2 - 4}H1620`), '#05040f', 2.2, 'opacity=".26"')
    + inkline('M96 158V104H150M1450 104H1504V158M1504 738V792H1450M150 792H96V738', '#dfe8ff', 4, 'opacity=".75"') + `<g fill="#dfe8ff" opacity=".9">${ART.words(122, 148, 'AFT CAM 2', { size: 28, face: 'num', anchor: 'start', spacing: 3, fill: '#dfe8ff' })}${ART.words(1476, 148, 'REC', { size: 28, face: 'num', anchor: 'end', spacing: 3, fill: '#dfe8ff' })}</g><circle class="blink" cx="1392" cy="138" r="9" fill="#ff5a4a"/>`;
  const tear = (seed) => { const r = seeded(seed); return some(11, () => { const y = 40 + r() * 800, h = 6 + r() * 34; return `<rect x="-60" y="${n1(y)}" width="1720" height="${n1(h)}" fill="${r() < 0.5 ? '#0a0822' : '#8f9ae0'}" opacity="${n1(0.4 + r() * 0.5)}"/>`; }); };

  /* ---------- 4: the way ahead ---------- */
  const GLASS = [[262, 84], [1338, 84], [1494, 206], [1494, 556], [1398, 634], [202, 634], [106, 556], [106, 206]], STAR = [796, 196], SCREEN = [92, 344, 452, 272];
  const feed = (body) => `<clipPath id="fd-c"><rect x="${SCREEN[0]}" y="${SCREEN[1]}" width="${SCREEN[2]}" height="${SCREEN[3]}" rx="16"/></clipPath><g clip-path="url(#fd-c)">${body}</g>`, small = (b) => `<g transform="translate(352 482) scale(.17)">${b}</g>`, screen = (a, body) => ({ a, x: SCREEN[0] - 10, y: SCREEN[1] - 10, w: SCREEN[2] + 20, h: SCREEN[3] + 20, body: feed(body) });
  /** The inside of the pod: a wall with a window in it, a desk, and a picture on an arm of what is behind you. */
  function cabin() {
    const out = [[-20, -20], [1620, -20], [1620, 920], [-20, 920]], TEAL = '#9af4ec';
    return `<defs>${fade('cb-w', [0, '#3c2a66'], [0.6, '#231848'], [1, '#0d0a24'])}${fade('cb-f', [0, '#7a6ab8'], [1, '#2a2058'])}${fade('cb-d', [0, '#4a3a7e'], [0.4, '#221a4a'], [1, '#0b081f'])}${glow('cb-a', '#ffb35c', 0.8)}${glow('cb-g', '#8af4e4', 0.5)}</defs>`
      + `<path d="${line(out)}Z${line([...GLASS].reverse())}Z" fill="url(#cb-w)" fill-rule="evenodd"/>` + inkline('M-20 206H72M1528 206H1620M-20 556H72M1528 556H1620M262 50V-20M800 50V-20M1338 50V-20', DARK, 4, 'opacity=".7"') + dots([[30, 190], [30, 222], [30, 540], [30, 572], [1570, 190], [1570, 222], [1570, 540], [1570, 572], [246, 24], [278, 24], [784, 24], [816, 24], [1322, 24], [1354, 24]], 3.4, DARK)
      + surround(GLASS, 36, DARK, 'url(#cb-f)', '#b8a8ff', TEAL) + `<ellipse cx="796" cy="660" rx="620" ry="70" fill="url(#cb-g)"/>`
      // the desk
      + slab([[-20, 742], [150, 700], [1450, 700], [1620, 742], [1620, 920], [-20, 920]], 0, -6, TEAL, 'url(#cb-d)') + inkline('M150 700L60 920M1450 700L1540 920M620 700L596 920M1080 700L1104 920', DARK, 4, 'opacity=".5"')
      + [1150, 1206, 1262, 1318].map((u, i) => slab(rect(u, 744, 34, 88), -2, -3, '#8a7ad0', DARK) + slab(rect(u + 5, 760 + [34, 8, 22, 46][i], 24, 18), 0, -3, '#fff', ['#ffb35c', '#8a7ad0', '#6ae8d0', '#8a7ad0'][i])).join('') + `<ellipse cx="1440" cy="764" rx="130" ry="70" fill="url(#cb-a)" opacity=".6"/>` + slab(rect(1406, 744, 62, 40), -2, -3, '#ffe0b0', '#ff9a4a')
      + [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${650 + i * 26}" cy="728" r="6" fill="${i % 4 === 1 ? '#ffb35c' : '#5af0b0'}"/>`).join('');
  }
  /** What is behind you, on an arm where the pilot can see it. The picture goes in the hole. */
  function monitor() {
    const [x, y, w, h] = SCREEN;
    return `<defs>${fade('mo-f', [0, '#5a4e92'], [1, '#1c1640'])}</defs>` + inkline(`M-20 ${y + h + 120}L70 ${y + h + 20}`, DARK, 26, ROUND) + inkline(`M-24 ${y + h + 110}L66 ${y + h + 10}`, '#8a7ad0', 5, ROUND) + `<path d="${line(rect(x - 30, y - 30, w + 60, h + 66))}Z${line(rect(x, y, w, h).reverse())}Z" fill="url(#mo-f)" fill-rule="evenodd"/>` + inkline(`M${x - 30} ${y + h + 36}V${y - 30}H${x + w + 30}`, '#b8a8ff', 5) + inkline(`M${x + w + 30} ${y - 30}V${y + h + 36}H${x - 30}`, DARK, 5) + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${DARK}" stroke-width="7"/>`
      + inkline(some(39, (i) => `M${x} ${y + 3 + i * 7}h${w}`), '#05040f', 2.2, 'opacity=".26"') + ART.words(x + 18, y + 32, 'AFT CAM 2', { size: 19, face: 'num', anchor: 'start', spacing: 2, fill: '#dfe8ff' }) + `<circle class="blink" cx="${x + w - 24}" cy="${y + 25}" r="6" fill="#ff5a4a"/>` + dots([[x + w - 60, y + h + 18], [x + w - 34, y + h + 18]], 5, '#5af0b0') + inkline(`M${x + 8} ${y + h + 18}h70`, DARK, 6, ROUND);
  }
  /** Where you are going: a lamp on a mast, and the people who keep it lit. */
  const beacon = () => `<defs>${glow('st-a', '#6af0dc', 0.7)}${glow('st-b', '#eafffb', 1)}${across('st-h', [0, '#fff4dc'], [0.5, '#e8b494'], [1, '#6a3a5c'])}${across('st-r', [0, '#fff0d8'], [0.45, '#f0c0a0'], [1, '#7a4468'])}${fade('st-p', [0, '#7ac4ff'], [1, '#2c5ab8'])}</defs><circle r="500" fill="url(#st-a)"/><path d="M-560 0Q0 -7 560 0Q0 7 -560 0ZM0 -250Q6 0 0 250Q-6 0 0 -250Z" fill="#eafffb" opacity=".85"/><g transform="rotate(-9)">` + inkline('M0 0V70M-16 28H16M-24 46H24M-190 88H190', '#cfd8ff', 5, ROUND)
    + [-1, 1].map((k) => slab(k < 0 ? rect(-192, 68, 138, 40) : rect(54, 68, 138, 40), 0, -5, '#eafffb', 'url(#st-p)') + inkline(some(5, (i) => `M${k * (77 + i * 23)} 68v40`) + `M${k * 54} 88h${k * 138}`, '#17306e', 2.4)).join('')
    + `<path d="M-156 152A156 30 0 0 1 156 152" fill="none" stroke="#54487e" stroke-width="17"/>` + slab([[-22, 64], [22, 64], [33, 84], [33, 176], [18, 196], [-18, 196], [-33, 176], [-33, 84]], 0, -4, '#eafffb', 'url(#st-h)') + dots([[-14, 98], [0, 98], [14, 98], [-14, 116], [14, 116]], 3.6, '#a8443c')
    + `<path d="M-156 152A156 30 0 0 0 156 152" fill="none" stroke="#fff" stroke-width="22"/><path d="M-156 154A156 30 0 0 0 156 154" fill="none" stroke="url(#st-r)" stroke-width="20"/><path d="M-150 160A156 30 0 0 0 150 160" fill="none" stroke="#a8443c" stroke-width="5" stroke-dasharray="6 9"/></g>`
    + `<circle r="170" fill="url(#st-b)"/><circle r="22" fill="#fff"/>`;

  registerEnding({
    id: 'prospero', theme: 6200, bed: { drone: 0.1, hum: 0.05 },
    shots: [
      {
        ms: 5800, key: 0.6, fx: 'motes',
        say: [[300, 'You hold the burn to the mark, and let go.'], [3300, 'The pod rips free of the cradle.']],
        cues: [[0, 'play', 'airlid', { at: 0, far: 0.1 }], [250, 'open', 'launch']], vfx: [[900, 'shake'], [2700, 'shake']],
        art: () => { const bay = room('prospero', 3), part = podParts({ free: 1, fed: 1 }), at = (b) => ART.sprite(POD, 600, 600, part.defs + b), seen = BAY.it.split(DARK).join('#2c2250').split('#ffb070').join(COLD);
          return [
            { body: bay.place + bay.things.replace(bay.of.pod, () => at(part.ring)) }, { a: 'blaze', body: blaze() },
            { a: 'pod', x: 630, y: 460, w: 360, h: 360, at: NEST, body: at(part.hull) }, { a: 'pod fire', x: 400, y: 230, w: 820, h: 820, at: NEST, body: fire() },
            { x: 630, y: 460, w: 360, h: 360, body: at(part.clamps) }, steam('sa', 560, 760, 'puffL'), steam('sb', 1060, 760, 'puffR'), { body: bay.air }, { body: bay.front.replace(BAY.it, '') },
            { a: 'it', x: 1300, y: 420, w: 420, h: 520, at: [1530, 900], body: BAY.it }, { a: 'it blaze', x: 1300, y: 420, w: 420, h: 520, at: [1530, 900], body: seen },
          ]; },
        moves: [
          ['fire', { o: [0, 0.5, 0.36, 0.55, 0.45, 0.6, 1, 1], when: [0, 0.06, 0.12, 0.2, 0.3, 0.5, 0.56, 1] }, 700, 3600], ['blaze', { o: [0, 0.34, 0.24, 0.38, 0.32, 0.42, 1, 0.7, 0.24, 0.05, 0], when: [0, 0.06, 0.12, 0.2, 0.3, 0.5, 0.56, 0.68, 0.8, 0.92, 1] }, 700, 3600],
          ['pod', { s: span(49, (u) => +gone(u * 6300).toFixed(4)), x: span(49, (u) => n1((BEACON[0] - NEST[0]) * (1 - gone(u * 6300)) + (u * 6300 > 800 && u * 6300 < LIFT ? Math.sin(u * 400) * 2 : 0))), y: span(49, (u) => n1((BEACON[1] - NEST[1]) * (1 - gone(u * 6300)))) }, 0, 6300],
          ['puffL', { x: [60, -240], s: [0.3, 2], o: [0, 0.75, 0.4, 0] }, 800, 3000], ['puffR', { x: [-60, 240], s: [0.3, 2], o: [0, 0.75, 0.4, 0] }, 800, 3000],
          ['it', { x: [0, -74], r: [0, -8] }, 3700, 2500, { ease: 'ease-in-out' }],
        ],
      },
      {
        ms: 6200, key: 0.78, fx: 'none',
        say: [[500, 'Out through the bay doors, into clean starlight.']],
        cues: [[700, 'play', 'hullgroan', { at: -0.6, far: 0.7 }], [3400, 'play', 'ping', { at: 0.5, far: 0.4 }]],
        art: (crew) => [
          { body: sky('s2') + stars(190, 0, 0, 1600, 1500, 11) + stars(60, 0, 400, 1600, 480, 4) }, { a: 'planet', x: 980, y: -60, w: 720, h: 640, body: planet(1330, 262, 158) }, ...whole('ship', 760, 330),
          { a: 'pod burn', x: 240, y: 400, w: 1060, h: 360, at: [980, 580], body: `<g transform="translate(980 580) rotate(-4)">${plume()}</g>` }, { a: 'pod', x: 560, y: 340, w: 780, h: 470, at: [980, 580], body: `<g transform="translate(980 580) rotate(-4)">${pod(crew)}</g>` },
        ],
        moves: [
          ['ship', { s: span(33, (u) => +(0.74 * Math.exp(0.86 * (1 - soft(u * 1.02 + 0.02)))).toFixed(4)), x: span(33, (u) => n1(mix(0, -34, soft(u)))) }, 0, 7000], ['planet', { x: [30, -20], y: [10, -6] }, 0, 7000],
          ['pod', { s: span(33, (u) => +(1 / (1 + 7 * Math.exp(-7.5 * u))).toFixed(4)), x: span(33, (u) => n1(-220 * (1 - 1 / (1 + 7 * Math.exp(-7.5 * u))) + 40 * u)), y: span(33, (u) => n1(-250 * (1 - 1 / (1 + 7 * Math.exp(-7.5 * u))) + 12 * Math.sin(u * 7))) }, 0, 7000], ['burn', { o: [0.82, 1] }, 0, 90, { loop: 1, alt: 1 }],
        ],
      },
      {
        ms: 8800, key: 0.5, cut: 1, fx: 'none',
        say: [[500, 'In the last frame from the aft camera, something long and patient watches you go.'], [5300, 'It does not reach after you. It has the ship. It has time.']],
        cues: [[0, 'play', 'buzz', { at: 0, far: 0.2 }], [1750, 'play', 'buzz', { at: 0, far: 0.3 }], [2050, 'it', 0.6, { at: -0.1 }], [5150, 'play', 'buzz', { at: 0, far: 0.4 }], [6100, 'play', 'relay', { at: -0.6, far: 0.5 }], [6800, 'play', 'relay', { at: -0.3, far: 0.5 }], [7500, 'play', 'relay', { at: -0.2, far: 0.5 }]],
        art: () => { const near = (a, x, y, w, h, b) => ({ a: `near ${a}`, x: 800 + x, y: 440 + y, w, h, at: [800, 440], body: `<g transform="translate(800 440)">${b}</g>` });
          return [
            { body: sky('s3') + stars(170, 0, 0, 1600, 1500, 21) }, ...whole('far', 1010, 420), sheet('far', 1010, 420, { x: -160, y: -120, w: 320, h: 240, body: `<g transform="scale(.3)">${folded()}${FACE}${grip()}</g>` }),
            near('close', -1100, -700, 2200, 1400, wall() + inside() + jambs()), near('there', -480, -330, 960, 660, folded()), near('there', -300, -330, 600, 480, `<g data-a="head" style="transform-origin:0 -190px">${FACE}</g>`), near('there', -480, -330, 960, 660, grip()),
            { a: 'tear1', body: tear(5) }, { a: 'tear2', body: tear(77) }, { body: lens() }, { a: 'roll', x: 0, y: -160, w: 1600, h: 150, body: `<defs>${fade('rl-a', [0, '#cfe0ff', 0], [0.5, '#cfe0ff', 0.12], [1, '#cfe0ff', 0])}</defs><path d="M0 -160H1600V-10H0Z" fill="url(#rl-a)"/>` },
          ]; },
        moves: [
          ['near', { s: [1.3, 1.24, 0.98, 0.9], x: [0, 6, -14, -20], when: [0, 0.3259, 0.3259, 1] }, 0, 5400], ['close', { o: [1, 1, 0, 0], when: [0, 0.6, 0.6, 1] }, 0, 8800], ['there', { o: [0, 0, 1, 1, 0, 0], when: [0, 0.2, 0.2, 0.6, 0.6, 1] }, 0, 8800],
          ['far', { s: [0.86, 0.8], x: [0, -16] }, 5200, 4200], ['head', { r: [0, 14], x: [0, 8] }, 3500, 1300, { ease: 'ease-in-out' }],
          ['tear1', { o: [0, 1, 0.7, 0], y: [0, 40, -26, 0] }, 1600, 420], ['tear2', { o: [0, 1, 0.7, 0], y: [0, -36, 24, 0] }, 5120, 420], ['roll', { y: [0, 1200] }, 0, 5200, { loop: 1 }],
          ...['bridge', 'cryo', 'green'].map((k, i) => [k, { o: [1, 0.25, 0.8, 0] }, 6100 + i * 700, 260]),
        ],
      },
      {
        ms: 5600, key: 0.8, fx: 'none',
        say: [[400, 'The beacon’s star swells ahead.'], [2700, 'You don’t look at the aft camera again.']],
        cues: [[600, 'play', 'ping', { at: 0.1, far: 0.2 }], [3000, 'play', 'ping', { at: 0.1, far: 0.1 }]],
        art: (crew) => { const who = faces(crew, 7).filter(Boolean), gap = Math.min(88, 400 / who.length);
          return [
            { body: sky('s4') }, { a: 'rush', x: -200, y: -300, w: 2000, h: 1300, at: STAR, body: stars(150, -200, -300, 2000, 1900, 19) },
            { a: 'star', x: 176, y: -324, w: 1240, h: 1040, at: STAR, body: `<g transform="translate(${STAR})">${beacon()}</g>` },
            { x: 540, y: 440, w: 620, h: 200, body: `<g opacity=".34">${who.map((f, i) => { const x = n1(800 + (i - (who.length - 1) / 2) * gap); return `<path d="M${x - gap * 0.48} 640Q${x - gap * 0.46} 588 ${x} 588T${n1(+x + gap * 0.48)} 640Z" fill="#c8b8ff" opacity=".45"/><text x="${x}" y="${586 + (i % 2) * 8}" font-size="${n1(Math.min(88, gap))}" text-anchor="middle">${f}</text>`; }).join('')}</g><path d="M590 640L720 440H784L654 640ZM960 640L1090 440H1112L982 640Z" fill="#fff" opacity=".07"/>` },
            { body: cabin() },
            screen('', `${sky('s5')}${stars(60, 80, 330, 470, 500, 9)}<g transform="translate(352 482) scale(.56)">${ship()}</g>`), screen('fit', small(folded() + FACE + grip())),
            screen('', `<g data-a="hand1">${claws(214, 338, 6, 1.5, '#5a5290')}${claws(216, 342, 6, 1.46, DARK)}</g><g data-a="hand2">${claws(430, 338, -8, 1.5, '#5a5290')}${claws(431, 342, -8, 1.46, DARK)}</g><g data-a="peer"><g data-a="sway" style="transform-origin:322px 250px">${blank(322, 424, 181, 1.46, DARK, inkline('M-70 -40Q-74 22 -44 86Q-30 118 -16 128M-68 -54Q-60 -108 -6 -114Q32 -108 40 -46Q44 18 14 84', '#7a72c0', 3, ROUND) + inkline('M-34 -74Q-50 -20 -32 40', '#9ab8ff', 9, `${ROUND} opacity=".2"`))}</g></g><g data-a="ftear">${some(5, (i) => `<rect x="80" y="${360 + i * 52}" width="480" height="${8 + (i * 7) % 18}" fill="${i % 2 ? '#0a0822' : '#8f9ae0'}" opacity=".8"/>`)}</g>`),
            { body: monitor() },
          ]; },
        moves: [
          ['star', { s: [0.2, 1] }, 0, 6400, { ease: 'cubic-bezier(.3,0,.4,1)' }], ['rush', { s: [1, 1.5] }, 0, 26000],
          ['hand1', { y: [-140, -140] }, 0, 1], ['hand2', { y: [-140, -140] }, 0, 1], ['peer', { y: [-420, -420] }, 0, 1], ['ftear', { o: [0, 0] }, 0, 1], ['sway', { r: [-3, 3] }, 0, 5200, { loop: 1, alt: 1, ease: 'ease-in-out' }],
        ],
        // whoever does look at it again
        late: [9000, [
          ['ftear', { o: [0, 1, 0.6, 1, 0], y: [0, 20, -24, 14, 0] }, 0, 620], ['fit', { o: [1, 1, 0, 0], when: [0, 0.5, 0.5, 1] }, 0, 620],
          ['hand1', { y: [-140, 0] }, 6200, 900, { ease: 'cubic-bezier(.2,.8,.3,1)' }], ['hand2', { y: [-140, 0] }, 7500, 900, { ease: 'cubic-bezier(.2,.8,.3,1)' }], ['peer', { y: [-420, 0] }, 9800, 4200, { ease: 'ease-in-out' }],
        ]],
      },
    ],
  });
})();
