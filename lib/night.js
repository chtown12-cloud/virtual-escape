/* ============================================================
   NIGHT — the picture on the front page.

   Five letters, five stories. Each letter is built out of the place it leads
   to and stands on its own piece of ground, and side by side they are one
   landscape. The front page works without any of this (the same letters, cut
   out of flat colour); the picture is sent for once the page is up.

   A letter is drawn 480 high in its own box and may lean out of it. The moon
   is behind the G, so the N and the I are lit from the right and the H and
   the T from the left. And in the dark part of each there is something
   looking back, until you look at it.
   ============================================================ */
(function () {
  const n1 = (v) => +v.toFixed(1);
  const poly = (pts, fill, more = '') => `<path d="M${pts.map((p) => p.map(n1).join(' ')).join('L')}Z" fill="${fill}" ${more}/>`;
  /** A slab has a side as well as a face: every edge, dragged back by (dx, dy), all wound the same way. The face is laid over it. */
  const side = (pts, dx, dy, fill) => `<path d="${pts.map((p, i) => {
    const q = pts[(i + 1) % pts.length], turn = (q[0] - p[0]) * dy - (q[1] - p[1]) * dx;
    const r = [p, q, [q[0] + dx, q[1] + dy], [p[0] + dx, p[1] + dy]];
    return `M${(turn < 0 ? r.reverse() : r).map((v) => v.map(n1).join(' ')).join('L')}Z`;
  }).join('')}" fill="${fill}" stroke="${fill}" stroke-width=".8"/>`;
  const arc = (cx, cy, rx, ry, a, b, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
  const some = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  /** The same scatter every time. */
  const seeded = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5 | 0) >>> 0) / 4294967296;
  const glow = (id, colour, a = 0.9) => `<radialGradient id="${id}"><stop offset="0" stop-color="${colour}" stop-opacity="${a}"/><stop offset=".35" stop-color="${colour}" stop-opacity="${n1(a * 35) / 100}"/><stop offset="1" stop-color="${colour}" stop-opacity="0"/></radialGradient>`;
  const fade = (id, ...stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a == null ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`;
  /** Ground: whatever it is made of, it goes down into the same dark. */
  const DARK = '#0a0a16';

  const SHAPE = {
    N: [[0, 480], [0, 0], [87, 0], [173, 298], [173, 0], [260, 0], [260, 480], [173, 480], [87, 182], [87, 480]],
    I: [[0, 480], [0, 0], [108, 0], [108, 480]],
    G: [[260, 162], ...arc(130, 110, 130, 110, 0, -180, 48), ...arc(130, 370, 130, 110, 180, 0, 48), [260, 224], [124, 224], [124, 300], [170, 300], ...arc(130, 366, 40, 34, 0, 180, 24), ...arc(130, 114, 40, 34, 180, 360, 24), [170, 162]],
    H: [[0, 480], [0, 0], [92, 0], [92, 200], [168, 200], [168, 0], [260, 0], [260, 480], [168, 480], ...arc(130, 306, 38, 54, 0, -180, 24), [92, 480]],
    T: [[0, 0], [250, 0], [250, 88], [171, 88], [171, 480], [79, 480], [79, 88], [0, 88]],
  };
  const clip = (id, k) => `<clipPath id="${id}">${poly(SHAPE[k], '#000')}</clipPath>`;

  /* ---------- N: what is left of the Eldermoor ---------- */
  /** `alone`: on the story's own page there is no castle rock for the beach to end behind, so it goes on. */
  function wreck(alone) {
    const r = seeded(11);
    let b = `<defs>${fade('n-a', [0, '#a5653c'], [0.55, '#6d3d24'], [1, '#3a2016'])}${glow('n-l', '#ffc873')}${fade('n-s', [0, '#efdfbd'], [1, '#b98f62'])}${fade('n-g', [0, '#9a6a3c'], [0.35, '#5d3f2a'], [1, DARK])}${clip('n-c', 'N')}</defs>`;
    // palms behind it, going black against the last of the light
    const palm = (x, y, h, lean, s) => `<path d="M${x} ${y}Q${x + lean * 0.2} ${y - h * 0.6} ${x + lean} ${y - h}" fill="none" stroke="#1b0f12" stroke-width="${9 * s}" stroke-linecap="round"/><g transform="translate(${x + lean} ${y - h}) scale(${s})" fill="#1b0f12">${[-160, -128, -92, -58, -24, 12].map((a, i) => `<path d="M0 0Q40 -22 ${84 + (i % 2) * 12} 16Q52 -2 0 7Z" transform="rotate(${a + 24})"/>`).join('')}</g>`;
    b += palm(-34, 482, 352, -22, 1) + palm(-8, 484, 232, -44, 0.72);
    b += side(SHAPE.N, 20, -5, '#d2a274') + poly(SHAPE.N, 'url(#n-a)');
    // somebody very tall, in the gap, against the light
    b += `<g class="lurk" fill="#140a0e"><path d="M96 486L99 392Q95 340 101 306Q104 296 109 296Q114 296 117 306Q123 340 119 392L124 486H115L110 404H109L105 486Z"/><path d="M102 312Q92 372 95 424M116 312Q126 372 123 424" fill="none" stroke="#140a0e" stroke-width="4.200" stroke-linecap="round"/><ellipse cx="109" cy="284" rx="7" ry="11.500"/></g>`;
    // planks, following the timber
    b += `<g clip-path="url(#n-c)"><g stroke="#2b160d" stroke-width="2.600" fill="none" opacity=".8"><path d="M29 0V480M58 0V480M202 0V480M231 0V480M0 0L145 498M29 0L174 498M58 0L203 498M87 0L232 498"/></g>`
      + some(26, (i) => { const x = [0, 29, 58, 173, 202, 231][i % 6], y = Math.round(14 + r() * 450); return `<path d="M${x} ${y}h29" stroke="#2b160d" stroke-width="2.200" opacity=".75"/><circle cx="${x + 7}" cy="${y - 6}" r="1.900" fill="#2b160d"/><circle cx="${x + 22}" cy="${y + 7}" r="1.900" fill="#2b160d"/>`; })
      + `<path d="M0 0H12V480H0ZM173 0H183V298L173 262Z" fill="#e6a56c" opacity=".35"/><path d="M0 420Q60 404 120 424T260 412V480H0Z" fill="#17302f" opacity=".55"/>${some(18, (i) => `<circle cx="${(i * 47) % 260}" cy="${Math.round(440 + r() * 34)}" r="${n1(2 + r() * 2.4)}" fill="#c9b48c" opacity=".65"/>`)}</g>`;
    // the lines that held the mast, and the sail that came down with it
    b += `<path d="M46 -34L46 0M216 -58V0" stroke="#2b160d" stroke-width="8"/><path d="M18 -26H78M176 -44H258" stroke="#2b160d" stroke-width="6" stroke-linecap="round"/><path d="M216 -56L46 -32L-52 474M216 -56L296 470" fill="none" stroke="#1b0f12" stroke-width="2.200"/>`;
    b += `<path d="M180 -42L256 -42Q268 22 250 84L262 142L232 120L236 168L206 128L190 150Q176 60 180 -42Z" fill="url(#n-s)"/><path d="M196 -42Q188 40 198 120M222 -42Q220 40 226 118M242 -42Q250 24 240 92" fill="none" stroke="#8d6844" stroke-width="2" opacity=".6"/><path d="M204 22h22v22h-22z" fill="#a8583a" opacity=".85"/><path d="M204 22h22v22h-22z" fill="none" stroke="#5b3220" stroke-width="1.600" stroke-dasharray="4 3"/>`;
    // the lamp somebody has lit
    b += `<circle class="warm" cx="138" cy="66" r="86" fill="url(#n-l)"/><path d="M138 -45V40" stroke="#1b0f12" stroke-width="2.200"/><path d="M129 44h18l4 32h-26z" fill="#ffe2a0" stroke="#1b0f12" stroke-width="3.500"/><path d="M126 44h24M124 78h28M132 44a6 7 0 0 1 12 0" fill="none" stroke="#1b0f12" stroke-width="4"/>`;
    // the beach it came to rest on
    b += `<path d="M-430 486Q-250 462 -70 472T90 466T250 462Q320 464 372 480${alone ? 'Q640 470 1000 490T1800 480' : ''}V660H-60Q-120 590 -240 546T-430 486Z" fill="url(#n-g)"/><path d="M-430 486Q-250 462 -70 472T90 466T250 462Q320 464 372 480${alone ? 'Q640 470 1000 490T1800 480V500Q1200 506 900 502T372 490' : ''}Q300 474 236 474T60 480T-150 482T-430 486Z" fill="#d59a5e"/><path d="M-430 486Q-360 520 -240 546T-60 660" fill="none" stroke="#c9a28a" stroke-width="3" opacity=".35"/><path d="M-60 498q40 -8 90 -2M150 490q40 -8 96 0M40 520q60 -8 110 2" fill="none" stroke="#432c1c" stroke-width="3" opacity=".6"/>`;
    b += `<path d="M276 474l34 -12l8 10l-32 12z" fill="#4a2a1a"/><path d="M-30 490l20 -26l26 4l-12 24z" fill="#3a2016"/><path d="M-30 490l20 -26l26 4" fill="none" stroke="#c98d54" stroke-width="2.500"/>`;
    return b;
  }

  /* ---------- I: a tower of Castle Vorstag ---------- */
  function tower() {
    const r = seeded(5);
    const pts = [[-8, 480], [-2, 60], [-16, 40], [-16, -6], [4, -6], [4, 16], [26, 16], [26, -6], [48, -6], [48, 16], [60, 16], [60, -6], [82, -6], [82, 16], [104, 16], [104, -6], [124, -6], [124, 40], [110, 60], [116, 480]];
    const lit = (x, y, w, h) => `<path d="M${x} ${y + h}V${y + w / 2}Q${x} ${y} ${x + w / 2} ${n1(y - w * 0.35)}Q${x + w} ${y} ${x + w} ${y + w / 2}V${y + h}Z" fill="#ffc76a" stroke="#1a1430" stroke-width="3.500"/><path d="M${x + w / 2} ${y - 2}V${y + h}M${x} ${n1(y + h * 0.55)}H${x + w}" stroke="#1a1430" stroke-width="2.400"/>`;
    let b = `<defs>${fade('i-a', [0, '#6a5b94'], [0.5, '#453a68'], [1, '#231c3c'])}${glow('i-l', '#ffb95a', 0.7)}${glow('i-b', '#cfd6ff', 0.75)}${fade('i-g', [0, '#1a142d'], [1, DARK])}<clipPath id="i-c">${poly(pts, '#000')}</clipPath></defs>`;
    // up there with the rod, waiting for the weather
    b += `<g class="lurk" fill="#0f0a1e"><path d="M4 30V-20Q6 -40 30 -46L40 -52H54L64 -46Q88 -40 90 -20V30Z"/><path d="M35 -84H59L61 -64Q61 -50 54 -48H40Q33 -50 33 -64ZM27 -58h8v5h-8zM59 -58h8v5h-8z"/><path d="M34 -72H60" stroke="#0f0a1e" stroke-width="5"/><path class="eye" d="M40 -67h5M49 -67h5" stroke="#ffd98c" stroke-width="2.600" stroke-linecap="round"/></g>`;
    b += `<path d="M96 -6V-104" stroke="#120d22" stroke-width="5"/><circle cx="96" cy="-106" r="5.500" fill="#cfd6ff"/><g class="bolt" fill="none" stroke="#eef0ff" stroke-linejoin="bevel"><circle cx="96" cy="-108" r="130" fill="url(#i-b)" stroke="none"/><path d="M97 -110L119 -146L108 -156L139 -204L124 -216L160 -292L150 -306L184 -392L176 -404L214 -500" stroke-width="5.500"/><path d="M139 -204L166 -188L172 -160L190 -146M124 -216L96 -240L92 -268L70 -286M150 -306L122 -330L116 -356" stroke-width="2.400" opacity=".85"/></g>`;
    // the wall that runs away from it, down the crag
    b += `<path d="M-8 480V300H-26V312H-40V300H-58V312H-72V300H-92V352L-110 480Z" fill="#1d1733"/><path d="M-8 300H-26V312H-40V300H-58V312H-72V300H-92" fill="none" stroke="#3b3160" stroke-width="2.500"/><path d="M-60 372h9v20h-9z" fill="#ffc76a"/><path d="M116 480V340H132V350H146V340H162V350H176V340H200V390L210 480Z" fill="#1d1733"/><path d="M160 340V262L176 226L192 262V340Z" fill="#1d1733"/><path d="M152 264L176 208L200 264Z" fill="#171129"/><path d="M176 208L200 264" stroke="#5a4c86" stroke-width="2.500"/><path d="M172 286h8v18h-8z" fill="#ffc76a"/>`;
    b += side(pts, 13, -3, '#a294cf') + poly(pts, 'url(#i-a)');
    b += `<g clip-path="url(#i-c)"><g fill="none" stroke="#1a1430" stroke-width="2" opacity=".55">${some(20, (i) => `<path d="M-20 ${42 + i * 22.5}H130"/>${some(5, (j) => `<path d="M${-14 + j * 28 + (i % 2) * 14} ${42 + i * 22.5}v22.500"/>`)}`)}</g>`
      + some(14, () => `<path d="M${-10 + Math.floor(r() * 5) * 28} ${43 + Math.floor(r() * 19) * 22.5}h26v20h-26z" fill="${r() > 0.5 ? '#8577b4' : '#1a1430'}" opacity="${n1(1.2 + r() * 1.6) / 10}"/>`)
      + `<path d="M-20 -10H4V480H-20Z" fill="#120d22" opacity=".45"/><path d="M-20 38H130V52H-20Z" fill="#120d22" opacity=".5"/></g>`;
    b += `<circle class="warm" cx="54" cy="150" r="84" fill="url(#i-l)"/>${lit(36, 122, 36, 60)}${lit(74, 250, 18, 34)}${lit(18, 318, 18, 34)}`;
    b += `<path d="M30 480V424Q30 392 54 386Q78 392 78 424V480Z" fill="#171129" stroke="#0f0a1e" stroke-width="5"/><path d="M42 480V398M54 480V390M66 480V398" stroke="#2e2550" stroke-width="3"/><circle cx="70" cy="440" r="3" fill="#c9a04a"/>`;
    // ivy
    b += `<path d="M112 470Q92 400 104 350T92 262" fill="none" stroke="#1c2b27" stroke-width="5"/>${some(15, (i) => `<circle cx="${Math.round(103 + Math.sin(i * 1.7) * 9)}" cy="${268 + i * 13.5}" r="${n1(5 + r() * 3)}" fill="${i % 3 ? '#1c2b27' : '#2b423a'}"/>`)}`;
    // the crag
    b += `<path d="M-150 660L-128 512L-112 470L-78 476L-52 462L-20 470L6 462L60 468L104 462L146 474L196 466L226 514L262 660Z" fill="url(#i-g)"/><path d="M-128 512L-112 470L-78 476L-52 462L-20 470L6 462L60 468L104 462L146 474L196 466L226 514" fill="none" stroke="#4d4176" stroke-width="3"/><path d="M-78 476L-62 530L-84 580M60 468L48 520L70 566M146 474L160 540" fill="none" stroke="#352b56" stroke-width="2.500" opacity=".7"/>`;
    return b;
  }

  /* ---------- G: a piece of the Prospero, adrift ---------- */
  function derelict() {
    let b = `<defs>${fade('g-a', [0, '#4b6c88'], [0.5, '#2c4358'], [1, '#17232f'])}${glow('g-l', '#ffb35c', 0.95)}${glow('g-r', '#ff5a44', 0.9)}${clip('g-c', 'G')}</defs>`;
    b += side(SHAPE.G, 0, -9, '#86aecb') + poly(SHAPE.G, 'url(#g-a)');
    b += `<g clip-path="url(#g-c)"><g fill="none" stroke="#0c141c" stroke-width="2.800"><path d="M0 96H90M0 168H90M0 240H90M0 312H90M0 384H90M170 240H260M170 312H260M170 372H260M170 112H260M130 0V80M130 400V480M62 0L104 88M198 0L156 88M62 480L104 394M198 480L156 394M45 96V384M215 224V372"/></g>`
      + `<path d="M0 0H22V480H0Z" fill="#0a1017" opacity=".35"/><path d="M0 168H45V240H0ZM170 312H215V372H170ZM45 312H90V384H45Z" fill="#0a1017" opacity=".28"/><path d="M45 96H90V168H45ZM215 240H260V312H215Z" fill="#9cc4de" opacity=".13"/>`
      + some(40, (i) => { const [x, y] = [[6, 100 + i * 7], [84, 100 + i * 7], [254, 230 + i * 4], [176, 304 + (i % 10) * 7]][i % 4]; return `<circle cx="${x}" cy="${y}" r="1.700" fill="#0c141c"/>`; })
      // hazard paint round the broken end
      + `<g transform="translate(170 132)"><path d="M0 0H90V30H0Z" fill="#c9a03c"/>${some(7, (i) => `<path d="M${i * 15 - 12} 30l14 -30h8l-14 30z" fill="#10171e"/>`)}</g></g>`;
    // portholes: some of them are still lit
    [[22, 132, 1], [22, 204, 0], [22, 276, 1], [22, 348, 0], [66, 40, 1], [194, 40, 0], [66, 440, 0], [194, 440, 1], [238, 342, 1]].forEach(([x, y, on]) => { b += `${on ? `<circle class="warm" cx="${x}" cy="${y}" r="30" fill="url(#g-l)"/>` : ''}<circle cx="${x}" cy="${y}" r="10" fill="${on ? '#ffe0a6' : '#0a1017'}" stroke="#0c141c" stroke-width="4.500"/><path d="M${x - 8} ${y - 8}A11 11 0 0 1 ${x + 8} ${y - 8}" fill="none" stroke="#9cc4de" stroke-width="2" opacity=".7"/>`; });
    // the bar of the G is a corridor, open at the end, with the light still on
    b += `<path d="M124 224H214V262H124Z" fill="#ffcf8a"/><path d="M124 224H214V232H124Z" fill="#fff0cf"/><path d="M150 262V240H170V262M186 262V240H206V262" fill="none" stroke="#a86a34" stroke-width="3"/><path d="M124 262H214V270H124Z" fill="#0c141c"/><circle class="warm" cx="128" cy="244" r="74" fill="url(#g-l)"/>`;
    // and something has come to the end of it, and has hold of the edge
    b += `<g class="lurk" fill="none" stroke="#05080c" stroke-linecap="round" stroke-linejoin="round"><path d="M176 262L150 250L118 268L96 238" stroke-width="7"/><path d="M178 246L148 226L112 214L92 186" stroke-width="7"/><path d="M96 238l-9 -4M96 238l-9 4M97 240l-6 9M92 186l-9 -2M92 186l-7 6M93 184l-3 -9" stroke-width="3"/><path d="M214 262V238Q196 226 172 238Q160 250 172 262Z" fill="#05080c" stroke="none"/><path d="M178 238Q160 236 150 246Q160 258 178 256Z" fill="#05080c" stroke="none"/></g>`;
    // the mast, and the lamp nobody has switched off
    b += `<path d="M176 6L196 -46M184 -16l22 6" stroke="#22343f" stroke-width="5"/><circle class="blink" cx="197" cy="-50" r="26" fill="url(#g-r)"/><circle class="blink" cx="197" cy="-50" r="5" fill="#ff8b74"/>`;
    // what came out with the air: a helmet, a mug, a piece of her side
    b += `<g transform="translate(281 26) rotate(24)"><path d="M-15 4A15 15 0 1 1 15 4L12 14H-12Z" fill="#c4d2dc"/><path d="M-9 -2A9.500 8 0 0 1 10 -2Q10 6 0 6T-9 -2Z" fill="#141d26"/><path d="M-5 -5Q0 -8 5 -5" fill="none" stroke="#7fd4ff" stroke-width="1.600"/></g><g transform="translate(-34 58) rotate(-32)"><path d="M-7 -8H7V8H-7ZM7 -4h5v8h-5" fill="none" stroke="#86aecb" stroke-width="3.400"/><path d="M-7 -8H7V8H-7Z" fill="#2c4358"/></g><g transform="translate(-26 404) rotate(18)"><path d="M-14 -9L12 -12L16 7L-6 12Z" fill="#4b6c88"/><path d="M-14 -9L12 -12" stroke="#86aecb" stroke-width="2.500"/><circle cx="-7" cy="-4" r="1.600" fill="#0c141c"/><circle cx="8" cy="-6" r="1.600" fill="#0c141c"/></g>`;
    return b;
  }

  /* ---------- H: the viaduct, with the Special on it ---------- */
  function viaduct() {
    let b = `<defs>${fade('h-a', [0, '#7a4a2a'], [0.5, '#50301b'], [1, '#26150c'])}${glow('h-l', '#ffc56a', 0.8)}${fade('h-g', [0, '#1c1114'], [1, DARK])}<linearGradient id="h-b"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".62"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></linearGradient>${clip('h-c', 'H')}</defs>`;
    // the rest of the bridge, going off both ways
    b += `<g fill="#1b120f">${[-94, 260].map((x) => `<path d="M${x} 206H${x + 94}V480H${x + 78}V282Q${x + 78} 250 ${x + 47} 250T${x + 16} 282V480H${x}Z"/>`).join('')}</g>`;
    b += side(SHAPE.H, -14, -4, '#c08a55') + poly(SHAPE.H, 'url(#h-a)');
    b += `<g clip-path="url(#h-c)"><g fill="none" stroke="#1e100a" stroke-width="1.800" opacity=".62">${some(30, (i) => `<path d="M0 ${i * 16}H260"/>${some(9, (j) => `<path d="M${j * 31 + (i % 2) * 15} ${i * 16}v16"/>`)}`)}</g><path d="M80 0H92V480H80ZM248 0H260V480H248Z" fill="#120805" opacity=".5"/><path d="M0 0H7V480H0ZM168 0H175V480H168Z" fill="#e2ab6c" opacity=".35"/><path d="M-10 0H270V20H-10ZM-10 28H270V33H-10Z" fill="#c9a04a" opacity=".85"/></g><path d="M92 306A38 54 0 0 1 168 306" fill="none" stroke="#1e100a" stroke-width="9"/><path d="M96 306A34 50 0 0 1 164 306" fill="none" stroke="#a06a3c" stroke-width="2"/>`;
    // the hour
    b += `<circle class="warm" cx="46" cy="92" r="66" fill="url(#h-l)"/><circle cx="46" cy="92" r="31" fill="#fbeecb" stroke="#1e100a" stroke-width="6"/><circle cx="46" cy="92" r="35" fill="none" stroke="#c9a04a" stroke-width="3"/>${some(12, (i) => `<path d="M46 66v${i % 3 ? 4 : 8}" stroke="#1e100a" stroke-width="2.600" transform="rotate(${i * 30} 46 92)"/>`)}<path d="M46 96V72M46 94V67" stroke="#1e100a" stroke-width="4" stroke-linecap="round" transform="rotate(-4 46 92)"/><circle cx="46" cy="92" r="3.500" fill="#a3322a"/>`;
    b += `<path d="M214 200V58" stroke="#120805" stroke-width="7"/><path d="M214 66L252 76V90L214 80Z" fill="#a3322a" stroke="#120805" stroke-width="3"/><circle class="blink" cx="206" cy="66" r="7" fill="#ff6a4d"/>`;
    // the deck and the train: engine, tender, three carriages, all of it in front of the pillars
    b += `<path d="M-104 200H364V212H-104Z" fill="#120a08"/><path d="M-104 200H364" stroke="#c9a04a" stroke-width="2.500" opacity=".8"/>${some(23, (i) => `<path d="M${-98 + i * 20} 212l10 14l10 -14" fill="none" stroke="#120a08" stroke-width="3"/>`)}`;
    const car = (x) => `<path d="M${x} 192V156Q${x} 150 ${x + 6} 150H${x + 70}Q${x + 76} 150 ${x + 76} 156V192Z" fill="#6d2a22"/><path d="M${x - 3} 152Q${x + 38} 140 ${x + 79} 152Z" fill="#1a0f0c"/><path d="M${x} 182H${x + 76}V192H${x}Z" fill="#1a0f0c"/><path d="M${x + 2} 178H${x + 74}" stroke="#c9a04a" stroke-width="1.400"/>${[7, 25, 43, 61].map((w) => `<rect class="warm" x="${x + w - 1}" y="158" width="11" height="15" fill="#ffd787"/>`).join('')}<circle cx="${x + 16}" cy="195" r="6" fill="#0d0706" stroke="#a5824a" stroke-width="2"/><circle cx="${x + 60}" cy="195" r="6" fill="#0d0706" stroke="#a5824a" stroke-width="2"/>`;
    const puffs = `<g fill="#cfc0cc">${[[252, 116, 11, 0.6], [236, 100, 16, 0.5], [212, 86, 20, 0.42], [182, 76, 24, 0.34], [148, 68, 28, 0.26], [108, 60, 32, 0.18], [62, 54, 38, 0.11]].map(([x, y, q, o], i) => `<g class="puff" style="animation-delay:${n1(-i * 0.7)}s" opacity="${o}"><circle cx="${x}" cy="${y}" r="${n1(q * 0.8)}"/><circle cx="${n1(x - q * 0.8)}" cy="${n1(y + q * 0.25)}" r="${n1(q * 0.6)}"/><circle cx="${n1(x + q * 0.7)}" cy="${n1(y + q * 0.3)}" r="${n1(q * 0.5)}"/></g>`).join('')}</g>`;
    b += `<g class="run">${puffs}${car(-92)}${car(-11)}${car(70)}`
      + `<path d="M152 192V164H182V192Z" fill="#1a0f0c"/><path d="M156 164l6 -7h14l4 7z" fill="#0d0706"/><path d="M188 192V150H216V192Z" fill="#1a0f0c"/><path d="M184 150H220V145H184Z" fill="#0d0706"/><rect class="warm" x="194" y="157" width="15" height="14" fill="#ffd787"/><path d="M216 192V164Q216 160 220 160H266Q276 162 276 176T266 192Z" fill="#241613"/><path d="M230 160V148H240V160ZM250 160L247 138H263L260 160Z" fill="#0d0706"/><path d="M247 138H263V134H247Z" fill="#c9a04a"/><path d="M226 160V192M244 160V192" stroke="#c9a04a" stroke-width="2"/><path d="M276 186L292 198H268Z" fill="#0d0706"/>${[[160, 6], [175, 6], [202, 6], [224, 10], [246, 10], [268, 7]].map(([x, q]) => `<circle cx="${x}" cy="${201 - q}" r="${q}" fill="#0d0706" stroke="#a5824a" stroke-width="2.200"/>`).join('')}<path d="M224 192H258" stroke="#d6b26a" stroke-width="3"/>`
      + `<path d="M276 170L400 132V214Z" fill="url(#h-b)"/><circle cx="277" cy="170" r="5" fill="#fff2cc"/></g>`;
    // him, with his lamp, where he always is
    b += `<g class="lurk"><path d="M116 482L119 432Q117 416 130 414Q143 416 141 432L144 482Z" fill="#0d0706"/><circle cx="130" cy="405" r="7.500" fill="#0d0706"/><path d="M117 401H143L141 397H138L137 388H123L122 397H119Z" fill="#0d0706"/><path d="M140 428L153 452" stroke="#0d0706" stroke-width="5.500" stroke-linecap="round"/><circle class="warm" cx="154" cy="462" r="38" fill="url(#h-l)"/><path d="M149 455h10v14h-10z" fill="#ffe2a0" stroke="#0d0706" stroke-width="2.500"/></g>`;
    b += `<path d="M-128 660L-110 500L-104 476L-40 482L20 470L96 478L170 470L240 480L300 472L372 482L392 520L400 660Z" fill="url(#h-g)"/><path d="M-110 500L-104 476L-40 482L20 470L96 478L170 470L240 480L300 472L372 482" fill="none" stroke="#6a4632" stroke-width="3"/><path d="M20 470L34 520L12 566M170 470L160 530M300 472L316 540" fill="none" stroke="#3a261f" stroke-width="2.500"/>`;
    return b;
  }

  /* ---------- T: the mast at Station Erebus ---------- */
  function mast() {
    const r = seeded(31);
    let b = `<defs>${fade('t-a', [0, '#8fb4cc'], [0.45, '#567d9a'], [1, '#2b4860'])}${glow('t-l', '#ffc56a', 0.9)}${glow('t-r', '#ff5a44', 0.9)}${fade('t-s', [0, '#f3f8fb'], [1, '#a9c3d4'])}${fade('t-g', [0, '#7596ac'], [0.4, '#33485c'], [1, DARK])}${clip('t-c', 'T')}</defs>`;
    b += `<path d="M20 4L-104 482M230 4L352 482" stroke="#16252f" stroke-width="2.400"/>`;
    b += side(SHAPE.T, -18, -4, '#cfe4f0') + poly(SHAPE.T, 'url(#t-a)');
    b += `<g clip-path="url(#t-c)"><g fill="none" stroke="#1c3140" stroke-width="3" opacity=".72"><path d="M79 44H171M0 44H79M171 44H250"/>${some(7, (i) => `<path d="M79 ${88 + i * 56}L171 ${144 + i * 56}M171 ${88 + i * 56}L79 ${144 + i * 56}M79 ${88 + i * 56}H171"/>`)}${some(5, (i) => `<path d="M${i * 50} 0L${i * 50 + 50} 88M${i * 50 + 50} 0L${i * 50} 88"/>`)}</g><path d="M160 88H171V480H160ZM0 78H250V88H0Z" fill="#12222d" opacity=".5"/><path d="M79 88H87V480H79Z" fill="#e4f1f8" opacity=".5"/></g>`;
    // ice, hanging, and snow, lying
    b += `<g fill="#dcecf5">${[[6, 40], [18, 22], [30, 52], [44, 26], [54, 34], [178, 30], [190, 54], [204, 24], [216, 42], [230, 20], [242, 36]].map(([x, h]) => `<path d="M${x - 5} 87H${x + 5}L${x} ${88 + h}Z"/>`).join('')}</g>`;
    b += `<path d="M125 -22V-74" stroke="#16252f" stroke-width="5"/><path d="M-14 8Q-16 -14 14 -16Q40 -30 78 -20Q120 -34 160 -20Q200 -30 232 -16Q264 -14 262 8Q236 18 206 8Q176 20 140 8Q104 18 72 8Q30 18 -14 8Z" fill="url(#t-s)"/>`;
    b += `<circle class="blink" cx="125" cy="-78" r="28" fill="url(#t-r)"/><circle class="blink" cx="125" cy="-78" r="5.500" fill="#ff8b74"/>`;
    // the hut
    b += `<g transform="translate(128 378)"><path d="M10 100V70M46 100V70M112 100V70M146 100V70" stroke="#16252f" stroke-width="7"/><path d="M-4 72V22H162V72Z" fill="#31536c"/><path d="M-4 58H162V72H-4Z" fill="#1c3140" opacity=".6"/><path d="M-12 24Q20 4 78 6T170 24L166 30H-8Z" fill="url(#t-s)"/><circle class="warm" cx="34" cy="46" r="60" fill="url(#t-l)"/><rect x="22" y="36" width="26" height="18" fill="#ffd98c" stroke="#16252f" stroke-width="4"/><path d="M35 36V54" stroke="#16252f" stroke-width="3"/><path d="M96 34h24v38h-24z" fill="#1c3140" stroke="#16252f" stroke-width="3"/><path d="M58 40h24v12h-24z" fill="#1c3140"/><circle cx="114" cy="54" r="2" fill="#ffd98c"/></g>`;
    // flags along the way to it, and what is sitting out there between them
    b += [[-66, 474, 40], [-14, 482, 48], [40, 488, 54]].map(([x, y, h], i) => `<path d="M${x} ${y}V${y - h}" stroke="#16252f" stroke-width="3.500"/><path class="flap" d="M${x} ${y - h}l${20 + i * 3} 6l-${20 + i * 3} 7z" fill="#d2553c"/>`).join('');
    b += `<g class="lurk"><path d="M-62 484Q-66 440 -52 424Q-42 414 -32 424Q-18 440 -22 484Z" fill="#0a1219"/><path d="M-51 436Q-42 424 -33 436Q-32 448 -42 451Q-52 448 -51 436Z" fill="#dfeaf1"/><circle cx="-45.500" cy="437" r="1.900" fill="#0a1219"/><circle cx="-38.500" cy="437" r="1.900" fill="#0a1219"/></g>`;
    b += `<path d="M-150 512Q-120 470 -40 480T120 474Q220 466 330 478T560 470T1000 462T1500 470V660H-196Q-184 560 -150 512Z" fill="url(#t-g)"/><path d="M-150 512Q-120 470 -40 480T120 474Q220 466 330 478T560 470T1000 462T1500 470Q1200 480 900 482T500 490T200 488T-40 494T-150 512Z" fill="#e2edf4"/>`;
    b += `<g fill="#fff">${some(22, () => `<circle class="snow" style="animation-delay:${n1(-r() * 9)}s" cx="${Math.round(-120 + r() * 420)}" cy="${Math.round(-120 + r() * 560)}" r="${n1(1.2 + r() * 1.8)}" opacity="${n1(3.5 + r() * 5) / 10}"/>`)}</g>`;
    return b;
  }

  /* ---------- the sky they stand under ----------
     Drawn 1480 by 900, with a good deal more of it on every side: a window is
     whatever shape it is. On a story's own page (`only`) the sea and the snow
     are there if they are its own: what they end behind belongs to the others. */
  function sky(only) {
    const r = seeded(77), X = -1000, W = 3480, R = X + W;
    let b = `<defs>${fade('s-a', [0, '#070917'], [0.34, '#111534'], [0.64, '#2b2750'], [0.84, '#563e62'], [1, '#5d4459'])}<radialGradient id="s-d" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#ffa35a" stop-opacity=".95"/><stop offset=".3" stop-color="#d9653c" stop-opacity=".6"/><stop offset="1" stop-color="#7a2f3a" stop-opacity="0"/></radialGradient><radialGradient id="s-c" cx=".5" cy="1" r="1"><stop offset="0" stop-color="#5fa6a8" stop-opacity=".55"/><stop offset="1" stop-color="#1f4a5e" stop-opacity="0"/></radialGradient>
      ${fade('s-n', [0, '#62f0b0', 0], [0.62, '#54dba6', 0.5], [0.8, '#7ff0c4', 0.62], [1, '#3aa892', 0])}<radialGradient id="s-h"><stop offset=".5" stop-color="#f4e8c8" stop-opacity=".32"/><stop offset="1" stop-color="#f4e8c8" stop-opacity="0"/></radialGradient><radialGradient id="s-m" cx=".38" cy=".34" r=".8"><stop offset="0" stop-color="#fffaea"/><stop offset=".7" stop-color="#e6d8b4"/><stop offset="1" stop-color="#b9a681"/></radialGradient>${fade('s-w', [0, '#c8674a'], [0.3, '#4b3a56'], [1, '#141a30'])}${fade('s-g', [0, DARK, 0], [0.5, DARK, 0.9], [0.74, DARK])}</defs>`;
    b += `<rect x="${X}" y="-1200" width="${W}" height="2100" fill="#070917"/><rect x="${X}" y="-40" width="${W}" height="760" fill="url(#s-a)"/><ellipse cx="60" cy="690" rx="640" ry="410" fill="url(#s-d)"/><ellipse cx="1420" cy="690" rx="620" ry="400" fill="url(#s-c)"/>`;
    b += `<g fill="#fff6dc">${some(190, (i) => { const y = -900 + r() * 1400; return `<circle${i % 12 ? '' : ` class="twink" style="animation-delay:${n1(-r() * 6)}s"`} cx="${Math.round(X + r() * W)}" cy="${Math.round(y)}" r="${n1(0.7 + r() * 1.5)}" opacity="${n1((3.5 + r() * 6) * (1 - Math.max(0, y) / 640)) / 10}"/>`; })}</g>`;
    // the lights in the south: two curtains of them, each a row of narrow strips that run into one another
    const curtain = (x0, y, step, tall) => some(Math.floor((R - x0) / step), (i) => { const k = i * step / 1300, x = x0 + i * step, w = Math.sin(k * 6) * 44 + Math.sin(k * 13 + 1) * 14, h = tall * (0.7 + 0.3 * Math.sin(k * 8 + 2) + 0.1 * Math.sin(k * 29)); return `<path d="M${x} ${n1(y + w - h - k * 50)}h${step * 3}V${n1(y + w - k * 50)}h-${step * 3}Z" fill="url(#s-n)" opacity="${n1(100 * Math.min(1, k * 4) * (0.4 + 0.16 * Math.sin(k * 17) + 0.08 * Math.sin(k * 71))) / 100}"/>`; });
    b += `<g class="aurora">${curtain(1000, 420, 9, 330)}${curtain(1150, 250, 11, 240)}</g>`;
    // the moon, which the G is passing in front of
    b += `<circle cx="690" cy="424" r="420" fill="url(#s-h)"/><circle cx="690" cy="424" r="226" fill="url(#s-m)"/><g fill="#cbb98f" opacity=".45"><circle cx="560" cy="352" r="34"/><circle cx="836" cy="500" r="46"/><circle cx="640" cy="590" r="30"/><circle cx="792" cy="294" r="24"/><circle cx="724" cy="616" r="14"/><circle cx="534" cy="470" r="18"/></g>`;
    b += `<g fill="#1a1c3c" opacity=".5"><path d="M210 226q90 -26 190 -8t230 -10q-60 34 -190 30t-230 -12zM900 270q70 -20 160 -6t170 -12q-40 30 -150 28t-180 -10z"/></g>`;
    // ridges, nearer and darker
    const ridge = (y, amp, step, fill, seed) => { const q = seeded(seed); let d = `M${X} 900V${y}`; for (let x = X; x < R; x += step) d += `L${Math.round(x + step * 0.3)} ${Math.round(y - amp * (0.2 + q() * 0.3))}L${Math.round(x + step * 0.55)} ${Math.round(y - amp * (0.45 + q() * 0.55))}L${Math.round(x + step * 0.74)} ${Math.round(y - amp * (0.25 + q() * 0.3))}L${x + step} ${Math.round(y - amp * q() * 0.2)}`; return `<path d="${d}V900Z" fill="${fill}"/>`; };
    b += ridge(650, 150, 190, '#4a3e6a', 3) + ridge(676, 96, 132, '#322c53', 9);
    // the sea, on the left, with what is left of the day in it
    b += `<path d="M${X} 632H${{ eldermoor: R, vorstag: 470 }[only] || (only ? X : 470)}V900H${X}Z" fill="url(#s-w)"/><g stroke="#ffb67a" stroke-linecap="round" class="glint">${some(30, (i) => { const y = 638 + r() * 46; return `<path d="M${Math.round(-460 + r() * 860) - (only && only !== 'eldermoor' && only !== 'vorstag' ? 3000 : 0)} ${Math.round(y)}h${Math.round(14 + r() * 60)}" stroke-width="${n1(1.4 + (y - 638) / 26)}" opacity="${n1(2 + r() * 5) / 10}"/>`; })}</g>`;
    // the snow, on the right
    if (only !== 'prospero') b += `<path d="M1090 900V716Q1240 664 1380 676T1700 656T2000 672T${R} 664V900Z" fill="#7f9db2"/><path d="M1090 716Q1240 664 1380 676T1700 656T2000 672T${R} 664V690Q2000 694 1700 684T1380 700T1090 734Z" fill="#c8dae6"/>`;
    // mist in the valley between, and the dark that all of it goes down into
    b += `<g fill="#8d84b0"><ellipse cx="720" cy="700" rx="330" ry="34" opacity=".3"/><ellipse cx="640" cy="722" rx="260" ry="26" opacity=".2"/></g><rect x="${X}" y="660" width="${W}" height="240" fill="url(#s-g)"/><rect x="${X}" y="899" width="${W}" height="900" fill="${DARK}"/>`;
    return b;
  }

  globalThis.NIGHT = { letters: { eldermoor: wreck, vorstag: tower, prospero: derelict, midnight: viaduct, erebus: mast }, sky };
})();
