/* ============================================================
   EREBUS — the other voice.

   The runway is lit, and somebody is talking to the pilot in your voice. There
   are two direction finders, one on the mast and one in the hut. Each of them
   can only say which way the voice is coming from; the place is where the two
   lines cross, and each of you has only the one line. So you turn your set
   until its needle is highest and read each other the marks it runs through,
   and when you both put a pin in the same one the pilot has his fix.

   It does not stay to be found. The second time it is nearer, and straight
   down the hut's own line. The third time the hut's needle is hard over,
   whichever way it is pointed.
   ============================================================ */
(function () {
  const A = ART, { rect, face, side, slab, fade, across, glow, dots, inkline, some, n1 } = A.paint, W = 420, H = 400, INK = '#141d50', RED = '#ff4a34', THEIRS = '#ffc56a';
  const SWEEP = { 'radio-mast': [-60, 104], 'radio-hut': [-104, 60] }, L = 32, R = 388;       // which way each can look, and the length of its dial
  const TRUE = 7.5, OVER = 1700;                       // how sharp the needle is; how long the end of it takes
  const SAYS = ['“Do not land. Go round.” It is your voice, and it is none of you.', 'It breaks off. Then it starts again from somewhere else: “Go round. Go round.”', '“Go round,” you say. Under the words, a floorboard creaks.'];
  const bearing = (from, to) => Math.atan2(to[0] - from[0], from[1] - to[1]) / Math.PI * 180;
  const seat = (p, end) => (end === 'radio-mast' ? p.mast : p.marks.find((m) => m.id === 'hut').at);
  const spot = (p, stage) => p.marks.find((m) => m.id === p.voice[stage]);
  /** What a set's needle makes of it, pointed that way. 0 is nothing, 1 is hard over. */
  const heard = (p, end, a, stage) => {
    const src = spot(p, stage);
    if (!src) return 0;
    if (src.id === 'hut' && end === 'radio-hut') return 1;
    const e = a - bearing(seat(p, end), src.at);
    return 0.09 + 0.86 * Math.exp(-(e * e) / (TRUE * TRUE));
  };
  const xOf = (end, a) => { const [lo, hi] = SWEEP[end]; return L + (R - L) * (a - lo) / (hi - lo); };
  const quiet = (fn) => { try { fn(); } catch (e) { /* it can be seen as well */ } };
  const house = (c) => `<path d="M-14 0L0 -13L14 0M-10 -2V12H10V-2" fill="none" stroke="${c}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>`;
  const pin = (c) => `<path d="M0 0C-3 -10 -10 -13 -10 -22A10 10 0 0 1 10 -22C10 -13 3 -10 0 0Z" fill="${c}" stroke="#fff" stroke-width="2.4"/><circle cy="-22" r="3.8" fill="#fff"/>`;

  PAIR.add('erebus/radio', {
    // a: which way the set is pointed; pin: the mark its pin is in, and k the round it was put there
    // the mast's end also has st: how many times it has been found; r: the round; ev, kind: what came of the last one
    fresh: () => ({ a: 0, pin: -1, k: 0, st: 0, r: 0, ev: 0, kind: '', top: 0 }),
    clean: (end, x) => ({ a: PAIR.num(x.a, ...SWEEP[end]), pin: PAIR.int(x.pin, -1, 30), k: PAIR.int(x.k, 0, 9999), st: PAIR.int(x.st, 0, 3), r: PAIR.int(x.r, 0, 9999), ev: PAIR.int(x.ev, 0, 9999),
      kind: ['fix', 'miss', 'open'].includes(x.kind) ? x.kind : '', top: PAIR.num(x.top) }),

    aim(a, v) { const [lo, hi] = SWEEP[v.end]; v.me.a = Math.round(Math.max(lo, Math.min(hi, a)) * 2) / 2; },
    drag(name, q, v) { const [lo, hi] = SWEEP[v.end]; this.aim(lo + (hi - lo) * (q.x - L) / (R - L), v); },
    key(k, v) { if (k === 'left' || k === 'right') this.aim(v.me.a + (k === 'left' ? -1.5 : 1.5), v); },
    do(name, arg, v) {
      const lead = v.first ? v.me : v.them;
      if (name !== 'pin' || lead.kind === 'open') return;
      v.me.pin = v.me.pin === +arg && v.me.k === lead.r ? -1 : +arg; v.me.k = lead.r;
    },
    tick(v) {
      const me = v.me, far = v.them, p = v.o.puzzle;
      if (me.kind === 'open') { if (v.now - me.top > OVER) v.solve(); return; }
      if (me.pin < 0 || me.pin !== far.pin || me.k !== me.r || far.k !== me.r) return;
      const right = p.marks[me.pin] && p.marks[me.pin].id === p.voice[me.st];
      me.r++; me.ev++; me.pin = -1;
      if (!right) { me.kind = 'miss'; v.wrong('The pilot looks where you both told him. There is nothing there.'); return; }
      me.st++; me.kind = me.st >= p.voice.length ? 'open' : 'fix'; me.top = v.now;
    },

    draw(end, v) {
      const p = v.o.puzzle, here = seat(p, end), mast = end === 'radio-mast';
      let b = `<defs>${fade('dr-c', [0, '#6a86cc'], [0.5, '#3a4f9c'], [1, '#1f2c66'])}${fade('dr-m', [0, '#4a8cc8'], [1, '#234b94'])}${fade('dr-i', [0, '#eefaff'], [1, '#a9cdea'])}${fade('dr-g', [0, '#fff0c4'], [1, '#ffcf8a'])}${across('dr-k', [0, '#ffe2a0'], [0.5, '#ffb84e'], [1, '#a8602c'])}</defs>` + slab(rect(7, 7, 406, 386), -4, -4, '#cfe8ff', 'url(#dr-c)') + dots([[13, 14], [407, 14], [13, 386], [407, 386]], 2.6, INK);
      // the survey map, under the glass
      b += `<clipPath id="dr-map"><rect x="16" y="16" width="388" height="248" rx="5"/></clipPath>` + face(rect(12, 12, 396, 256), INK) + `<g clip-path="url(#dr-map)"><rect x="12" y="12" width="396" height="256" fill="url(#dr-m)"/>`
        + [[236, 40, 60, 30], [236, 40, 104, 56], [236, 40, 156, 86], [60, 170, 62, 40], [60, 170, 104, 66], [372, 176, 54, 40], [372, 176, 92, 64]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="#8fc8ec" stroke-width="2" opacity=".55"/>`).join('')
        + `<path d="M12 268L12 214Q120 236 210 262T408 236V268Z" fill="url(#dr-i)"/><path d="M12 214Q120 236 210 262T408 236" fill="none" stroke="#fff" stroke-width="3"/>`;
      b += `<g transform="translate(${here[0]} ${here[1]})"><g data-p="line"><path d="M0 0V-560" stroke="${RED}" stroke-width="19" opacity=".26"/><path d="M0 0V-560" stroke="#fff" stroke-width="6.500"/><path d="M0 0V-560" stroke="${RED}" stroke-width="4.200"/></g></g></g>`;
      p.marks.forEach((m, i) => {
        b += `<g data-do="pin:${i}" transform="translate(${m.at[0]} ${m.at[1]})"><circle r="22" fill="#000" opacity="0"/><circle cx="-1.500" cy="2.500" r="17.500" fill="${INK}" opacity=".4"/><circle r="17" fill="#f6fbff"/>${m.id === 'hut' ? house(INK) : A.glyph(m.id, -13, -13, 26, INK)}</g>`;
      });
      if (!mast) b += `<g transform="translate(${p.mast[0]} ${p.mast[1]})"><path d="M-9 14L0 -16L9 14M-6 4H6M-4 -5H4" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round" opacity=".75"/></g>`;
      // the loop itself, wherever this set is
      b += `<g transform="translate(${here[0]} ${here[1]})" pointer-events="none"><circle r="${mast ? 15 : 21}" fill="${mast ? '#f6fbff' : 'none'}" stroke="${INK}" stroke-width="8"/><circle r="${mast ? 15 : 21}" fill="none" stroke="${RED}" stroke-width="4.600"/><g data-p="loop"><path d="M0 ${mast ? -7 : -16}V${mast ? -23 : -30}" stroke="${RED}" stroke-width="6" stroke-linecap="round"/></g>${mast ? `<path d="M-6 9L0 -9L6 9M-4 3H4" fill="none" stroke="${INK}" stroke-width="2.6"/>` : ''}</g>`;
      b += `<g data-p="theirs" pointer-events="none" style="display:none">${pin(THEIRS)}</g><g data-p="mine" pointer-events="none" style="display:none">${pin(RED)}</g>`;
      b += `<path d="M20 60L60 20H104L20 104Z" fill="#fff" opacity=".1" pointer-events="none"/>`;
      // how loud it is
      b += face(rect(12, 274, 396, 46), INK) + face(rect(16, 278, 388, 38), 'url(#dr-g)') + face(rect(318, 280, 84, 9), '#e8452f')
        + Array.from({ length: 21 }, (_, i) => `<path d="M${n1(32 + i * 17.8)} 288V${i % 5 ? 296 : 304}" stroke="${INK}" stroke-width="${i % 5 ? 1.8 : 3.4}"/>`).join('') + `<g data-p="needle"><path d="M2 281V317" stroke="#7a4a2c" stroke-width="4" opacity=".4"/><path d="M0 279V316" stroke="${INK}" stroke-width="6"/><path d="M0 279V316" stroke="${RED}" stroke-width="3"/></g>`;
      // and the dial that turns it
      b += `<g data-drag="loop"><rect x="8" y="322" width="404" height="72" fill="#000" opacity="0"/><rect x="18" y="350" width="384" height="16" rx="8" fill="${INK}"/><path d="M26 365H394" stroke="#8fb0ec" stroke-width="2" stroke-linecap="round" opacity=".7"/>`
        + Array.from({ length: 17 }, (_, i) => `<path d="M${n1(L + i * (R - L) / 16)} ${i % 4 ? 339 : 332}V345" stroke="#dfe9ff" stroke-width="${i % 4 ? 2 : 3}"/>`).join('')
        + `<g data-p="knob"><path d="M-20 390H26L18 396H-26Z" fill="${INK}" opacity=".5"/>${slab(rect(-21, 330, 42, 58), -4, -4, '#fff0c8', 'url(#dr-k)')}<path d="M-10 340V379M0 340V379M10 340V379" stroke="#7a3f24" stroke-width="4.400" stroke-linecap="round"/><path d="M-8 340V379M2 340V379M12 340V379" stroke="#ffe9b8" stroke-width="1.400" stroke-linecap="round"/></g></g>`;
      return A.svg(W, H, b);
    },

    paint(root, v) {
      const p = v.o.puzzle, part = (n) => root.querySelector(`[data-p="${n}"]`), lead = v.first ? v.me : v.them;
      part('line').setAttribute('transform', `rotate(${v.me.a})`); part('loop').setAttribute('transform', `rotate(${v.me.a})`);
      part('knob').setAttribute('transform', `translate(${xOf(v.end, v.me.a).toFixed(1)} 0)`);
      [['mine', v.me, 6], ['theirs', v.them, -6]].forEach(([n, e, dx]) => {
        const m = e.k === lead.r && lead.kind !== 'open' && p.marks[e.pin], g = part(n);
        g.style.display = m ? '' : 'none'; if (m) g.setAttribute('transform', `translate(${m.at[0] + dx} ${m.at[1] - 5}) rotate(${dx * 2})`);
      });
      if (root._ev !== lead.ev && (!v.alone || v.first)) {
        const first = root._ev == null;
        if (lead.kind === 'miss' && !first) { if (!v.first) v.say('The pilot looks where you both told him. There is nothing there.', true); }
        else if (lead.kind === 'open') { if (!first) quiet(() => SOUND.it(1, { near: true })); v.say('It stops in the middle of a word.'); }
        else { if (!first) quiet(() => SOUND.it(0.35 + 0.25 * lead.st, { near: true })); v.say(SAYS[lead.st] || ''); }
      }
      root._ev = lead.ev;
    },

    /** The needle moves with the words. */
    frame(root, v, t) {
      const p = v.o.puzzle, lead = v.first ? v.me : v.them, s = lead.kind === 'open' ? 0 : heard(p, v.end, v.me.a, lead.st), dt = Math.min(0.1, (t - (root._t || t)) / 1000);
      root._t = t;
      const word = Math.max(0, Math.sin(t / 610) + 0.55 * Math.sin(t / 233 + 1)) > 0.12 ? 0.86 + 0.14 * Math.abs(Math.sin(t / 74)) : 0.74;
      root._s = (root._s || 0) + ((s >= 1 ? 0.985 + 0.02 * Math.sin(t / 60) : s * word) - (root._s || 0)) * Math.min(1, dt * 11);
      (root._nd || (root._nd = root.querySelector('[data-p="needle"]'))).setAttribute('transform', `translate(${(32 + 356 * root._s).toFixed(1)} 0)`);
      if (t > (root._next || 0) && lead.kind !== 'open') { root._next = t + 1050 + Math.random() * 500; if (!v.alone || s > 0.2) quiet(() => SOUND.talk(s)); }
    },
    heard, bearing, seat, spot,        // for the tests
  });
})();
