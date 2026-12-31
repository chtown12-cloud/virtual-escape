/* ============================================================
   ELDERMOOR — the gorge gate.

   A winch at each end of a platform, four ropes on each, a carved post beside
   each. The pictures on your post are on none of your ropes: they are on the
   other winch's, in the order it has to haul them, from the bottom up — and
   the beam rests at the one that is next. So you read for each other, and
   then you haul for each other, because a rope pulled on its own only slips.

   Behind it, one of the trees is not a tree. It stands somewhere else every
   time the beam moves.
   ============================================================ */
(function () {
  const A = ART, { rect, face, side, slab, fade, glow, inkline, some, bend, crowns } = A.paint, W = 420, H = 400, TOP = 5;
  const TOGETHER = 1300;             // how far apart two pulls can be and still be one heave
  const ALONE = 8000;                // one pair of hands: the pawl holds a rope while you get to the other
  const LATE = 1200;                 // how long past that to wait for word of the other end
  const level = (k) => 262 - 54 * k; // where the beam lies when it is up k notches
  const near = (end) => end === 'gate-near';
  const at = (end) => (x) => (near(end) ? x : W - x);      // the far end is the near one, seen from the other side

  /* What has been keeping pace with you (the same figure is on the shore when the raft goes). */
  const tall = `<path d="M-9 -122 L-15 -60 L-11 0 L-30 6 L-3 8 L-5 -60 L0 -112 L6 -60 L3 8 L33 9 L11 0 L13 -60 L10 -122Z"/><path d="M-19 -208 Q-8 -221 4 -219 Q16 -218 21 -205 L11 -160 L12 -114 L-11 -114 L-10 -160Z"/>
    <path d="M4 -243 Q6 -256 15 -254 Q24 -251 22 -238 Q20 -222 11 -212 Q5 -222 4 -243Z"/><path d="M-16 -205 Q-28 -172 -26 -138 Q-25 -100 -30 -40 M18 -203 Q30 -168 28 -136 Q27 -98 32 -36" fill="none" stroke="#050d09" stroke-width="6" stroke-linecap="round"/>`;
  const STANDS = [[222, 0.86], [326, 0.92], [262, 1.0], [214, 1.12], [330, 1.26], [276, 1.5]];

  const pulled = (v, first) => {     // is that end's rope still drawn, waiting for the other?
    const lead = v.first ? v.me : v.them, end = first ? lead : (v.first ? v.them : v.me), done = first ? lead.a : lead.b;
    return end.n > done && v.now - end.t < (v.alone ? ALONE : TOGETHER) + LATE + 1500;
  };
  const say = (name, gain = 1) => { try { SOUND.play(name, { near: true, far: 0.05, at: 0, gain }); } catch (e) { /* it can be seen as well */ } };

  PAIR.add('eldermoor/gate', {
    // n: how many ropes this end has hauled; r and t: the last one, and when. The near end also keeps the beam:
    // up: how many notches; a, b: the last haul of each end that has been dealt with; ev, kind: what came of it
    fresh: () => ({ n: 0, r: 0, t: 0, up: 0, a: 0, b: 0, ev: 0, kind: '', top: 0 }),
    clean: (end, x) => ({ n: PAIR.int(x.n, 0, 9999), r: PAIR.int(x.r, 0, 3), t: PAIR.num(x.t), up: PAIR.int(x.up, 0, TOP), a: PAIR.int(x.a, 0, 9999), b: PAIR.int(x.b, 0, 9999),
      ev: PAIR.int(x.ev, 0, 9999), kind: ['up', 'slip', 'down'].includes(x.kind) ? x.kind : '', top: PAIR.num(x.top) }),

    do(name, arg, v) {
      const lead = v.first ? v.me : v.them, done = v.first ? lead.a : lead.b;
      if (lead.up >= TOP || pulled(v, v.first)) return;
      v.me.n = Math.max(v.me.n, done) + 1; v.me.r = +arg; v.me.t = v.now;
    },

    tick(v) {
      const me = v.me, far = v.them, p = v.o.puzzle, [a, b] = p.ends.map((e) => e.id), within = v.alone ? ALONE : TOGETHER;
      if (me.up >= TOP) { if (v.now - me.top > 900) v.solve(); return; }
      const mine = me.n > me.a, theirs = far.n > me.b;
      const came = (kind) => { me.ev++; me.kind = kind; };
      if (mine && theirs && Math.abs(me.t - far.t) <= within) {
        me.a = me.n; me.b = far.n;
        if (p.ropes[a][me.r] === p.haul[a][me.up] && p.ropes[b][far.r] === p.haul[b][me.up]) { me.up++; came('up'); if (me.up === TOP) me.top = v.now; }
        else { me.up = Math.max(0, me.up - 1); came('down'); v.wrong('That was not both of the right ropes. The beam drops.'); }
      } else if (mine && (theirs ? me.t < far.t : v.now - me.t > within + LATE)) { me.a = me.n; came('slip'); }
      else if (theirs && (mine ? far.t < me.t : v.now - far.t > within + LATE)) { me.b = far.n; came('slip'); }
    },

    draw(end, v) {
      const X = at(end), q = near(end) ? 'gn' : 'gf', p = v.o.puzzle, other = p.ends.find((e) => e.id !== end).id, post = X(70);
      const mid = (cx, y, w, h) => rect(cx - w / 2, y, w, h), turned = (d) => (near(end) ? d : `<g transform="translate(${W}) scale(-1 1)">${d}</g>`);
      const trunk = (x, w, dx, c, l) => { const t = [...bend([x, -8], [x + w * 0.1, 230], [x - w * 0.5, 380], 5), ...bend([x + w * 1.5, 380], [x + w * 0.9, 230], [x + w, -8], 5)]; return side(t, dx, 0, l) + face(t, c); };
      let b = `<defs>${fade(q + 's', [0, '#174850'], [0.4, '#4f9080'], [0.72, '#dbe6a8'])}${glow(q + 'm', '#f4f3c4', 0.85)}${fade(q + 'h', [0, '#9fd0b0', 0.75], [1, '#1b3d42', 0.2])}${fade(q + 'p', [0, '#8f6048'], [1, '#3d2431'])}${fade(q + 'b', [0, '#a86c4c'], [1, '#643a34'])}${fade(q + 't', [0, '#efc48c'], [1, '#b0744c'])}</defs>`;
      // the gorge with the moon over it, and the bridge going away to the other side
      b += turned(face(rect(0, 0, W, H), `url(#${q}s)`) + `<circle cx="284" cy="146" r="240" fill="url(#${q}m)"/><circle cx="284" cy="146" r="106" fill="#fbf6d3"/><path d="M132 104Q214 96 292 104T424 98Q352 114 284 112T132 104ZM150 184Q236 174 304 184T424 178Q344 196 284 192T150 184Z" fill="#c9dca4" opacity=".6"/>`
        + crowns([[-20, 236], [60, 250], [150, 240], [206, 262], [246, 276]], 13, '#5f9886', 6, 400) + crowns([[326, 276], [372, 250], [430, 262]], 13, '#5f9886', 9, 400) + face([[-4, 290], [236, 284], [248, 316], [236, 400], [-4, 400]], '#2f6062') + face([[430, 290], [340, 284], [328, 316], [342, 400], [430, 400]], '#2f6062') + face(rect(-4, 270, 430, 110), `url(#${q}h)`)
        + face([[216, 376], [360, 376], [304, 268], [272, 268]], '#3a2a30') + inkline(some(8, (i) => { const t = i / 8; return `M${216 + 56 * t} ${376 - 108 * t}H${360 - 56 * t}`; }), '#0f2029', 4) + inkline('M206 306Q254 302 274 240M370 306Q322 302 302 240M206 300V378M232 300V350M252 286V318M370 300V378M344 300V350M324 286V318', '#1a2230', 4) + inkline('M272 270V236M304 270V236', '#1a2230', 6));
      b += `<g data-p="tall" fill="#1f4148">${tall.replace(/#050d09/g, '#1f4148')}</g>`;
      b += turned(trunk(-14, 30, 4, '#1f4148', '#7fb4a0') + trunk(126, 22, 4, '#1f4148', '#7fb4a0') + trunk(198, 13, 3, '#1f4148', '#7fb4a0') + trunk(342, 13, -3, '#1f4148', '#7fb4a0') + trunk(388, 24, -4, '#1f4148', '#7fb4a0') + crowns([[-20, 346], [60, 360], [160, 346], [206, 372], [250, 392]], 12, '#12303a', 5, 400) + crowns([[326, 392], [366, 370], [430, 350]], 12, '#12303a', 8, 400));
      b += face(rect(0, 372, W, 28), '#4a2f2c') + inkline(some(10, (i) => `M${24 + i * 42} 374V400`), '#1a0f16', 2.4, 'opacity=".7"') + inkline(`M0 372H${W}`, '#f0d0a0', 4);
      // the post, and the order cut into it for the other winch, from the bottom up
      b += slab(mid(post, -8, 74, 384), -5, 0, '#f0d0a0', `url(#${q}p)`) + inkline(`M${post - 31} 20V140M${post - 32} 210V366M${post + 31} 60V250M${post + 32} 300V372`, '#2a1622', 2.2, 'opacity=".6"') + slab(mid(post, 366, 98, 36), -5, -6, '#f0d0a0', '#553530');
      p.haul[other].forEach((g, k) => { b += face(mid(post, level(k) - 22, 50, 44), '#1f0f1a') + inkline(`M${post - 24} ${level(k) + 22}H${post + 25}V${level(k) - 21}`, '#d99f74', 2.4) + A.glyph(g, post - 18, level(k) - 18, 36, '#ffe9bc'); });
      // the beam: an iron collar round the post, and the timber running out to the other end
      const y = level(0), from = near(end) ? 108 : -40, L = post - 41, R = post + 41;
      b += `<g data-p="beam" style="transform-origin:${post}px ${y}px;transition:transform .5s cubic-bezier(.3,1.4,.5,1)">` + slab(rect(from, y - 16, W - 68, 33), 0, -5, '#ffdcab', `url(#${q}b)`) + inkline(`M${from} ${y - 3}H${from + 150}M${from + 190} ${y - 6}H${from + 330}M${from + 40} ${y + 8}H${from + 250}`, '#4a2630', 2.4, 'opacity=".7"')
        + `<rect x="${L}" y="${y - 29}" width="82" height="58" rx="9" fill="none" stroke="#1a1428" stroke-width="13" opacity=".55" transform="translate(4 5)"/><rect x="${L}" y="${y - 29}" width="82" height="58" rx="9" fill="none" stroke="#7d86ab" stroke-width="11"/><path d="M${L - 4} ${y + 22}V${y - 21}Q${L - 4} ${y - 33} ${L + 9} ${y - 33}H${R - 6}" fill="none" stroke="#eef2ff" stroke-width="3.4" stroke-linecap="round"/></g>`;
      // the winch: a rail, four pulleys, four ropes, and a tag on each
      b += slab(rect(near(end) ? 122 : 2, 9, 296, 15), -3, -5, '#f0d0a0', '#553530');
      p.ropes[end].forEach((g, i) => {
        const x = near(end) ? 158 + i * 70 : 52 + i * 70;
        b += `<circle cx="${x}" cy="25" r="14" fill="#2a2140"/><circle cx="${x}" cy="25" r="12" fill="none" stroke="#7d86ab" stroke-width="5"/><path d="M${x - 14} 26A14 14 0 0 1 ${x + 2} 11" fill="none" stroke="#eef2ff" stroke-width="2.6" stroke-linecap="round"/><g data-do="rope:${i}" data-p="rope${i}" style="transition:transform .16s"><rect x="${x - 34}" y="30" width="68" height="352" fill="#000" opacity="0"/>`
          + inkline(`M${x} -30V302`, '#5d3530', 9) + inkline(`M${x - 1.5} -30V300`, '#ecc592', 4.6) + inkline(`M${x} -30V300`, '#5d3530', 8, 'stroke-dasharray="2.4 8"')
          + slab(rect(x - 28, 294, 56, 62), -4, -5, '#fff0cc', `url(#${q}t)`) + `<path data-p="hot${i}" d="M${x - 28} 294h56v62h-56z" fill="#fff6d8" opacity="0"/><circle cx="${x}" cy="299" r="6.5" fill="#5d3530"/>${A.glyph(g, x - 20, 308, 40, '#2b1420')}</g>`;
      });
      return A.svg(W, H, b);
    },

    paint(root, v) {
      const lead = v.first ? v.me : v.them, part = (n) => root.querySelector(`[data-p="${n}"]`), X = at(v.end);
      const mine = pulled(v, v.first), theirs = pulled(v, !v.first), won = lead.up >= TOP;
      // whoever has hauled has taken their end of the beam up a little: from here you see your own end or the far one lift
      const tilt = (theirs && !mine ? -3.2 : 0) * (near(v.end) ? 1 : -1);
      part('beam').style.transform = `translate(0px,${-54 * lead.up - (mine ? 9 : 0) - (won ? 60 : 0)}px) rotate(${tilt}deg)`;
      const [x, s] = STANDS[lead.up];
      part('tall').setAttribute('transform', `translate(${X(x)} 376) scale(${near(v.end) ? s : -s} ${s})`);
      for (let i = 0; i < 4; i++) part('rope' + i).style.transform = `translate(0px,${mine && v.me.r === i ? 26 : 0}px)`;
      if (mine && root._n !== v.me.n) {
        const hot = part('hot' + v.me.r), ms = v.alone ? ALONE : TOGETHER;
        if (hot.animate) hot.animate([{ opacity: 0.75 }, { opacity: 0.6, offset: 0.7 }, { opacity: 0 }], { duration: ms });
        say('rope', 1.2);
      }
      root._n = v.me.n;
      if (root._ev != null && root._ev !== lead.ev && (!v.alone || v.first)) {
        if (lead.kind === 'up') { say(won ? 'logshift' : 'timber', 1.3); v.say(won ? '' : 'Up a notch.'); }
        if (lead.kind === 'slip') { say('links'); v.say('The rope slips back through. One winch is not enough.'); }
        if (lead.kind === 'down' && !v.first) { say('timber'); v.say('The beam drops.', true); }
      }
      root._ev = lead.ev;
    },
  });
})();
