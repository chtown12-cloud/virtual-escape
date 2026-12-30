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
  const A = ART, W = 420, H = 400, TOP = 5;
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
      const X = at(end), p = v.o.puzzle, other = p.ends.find((e) => e.id !== end).id, post = X(70);
      const box = (cx, y, w, h, more) => `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="${h}" ${more}/>`;
      let b = `<rect width="${W}" height="${H}" fill="#0b1a13"/><ellipse cx="${X(270)}" cy="120" rx="230" ry="190" fill="#1f4232" opacity=".75"/><ellipse cx="${X(280)}" cy="100" rx="130" ry="120" fill="#34634a" opacity=".5"/>`;
      // the bridge, going away into the dark
      b += [0, 1, 2, 3, 4, 5].map((i) => `<path d="M${X(238 - i * -7)} ${366 - i * 17}H${X(342 - i * 7)}" stroke="#4a3622" stroke-width="${7 - i}" opacity="${1 - i * 0.14}"/>`).join('')
        + `<path d="M${X(222)} 372L${X(284)} 262M${X(358)} 372L${X(296)} 262" stroke="#3a2a1a" stroke-width="3"/>`;
      b += `<g data-p="tall" fill="#050d09" opacity=".9">${tall}</g>`;
      b += [[136, 20], [190, 13], [250, 17], [318, 12], [372, 22], [410, 15]].map(([x, w], i) => box(X(x), 0, w, 360 + (i % 3) * 8, `fill="${i % 2 ? '#0a1711' : '#081310'}"`)).join('');
      b += `<rect y="372" width="${W}" height="28" fill="#15100a"/><path d="M0 372H${W}" stroke="#4a3622" stroke-width="5"/>`;
      // the post, and the order cut into it for the other winch, from the bottom up
      b += box(post, 8, 74, 372, 'rx="5" fill="#5b4227" stroke="#23160b" stroke-width="4"') + `<path d="M${post - 24} 14V376M${post + 26} 14V376" stroke="#3e2b18" stroke-width="3"/>` + box(post, 372, 96, 28, 'fill="#3e2b18"');
      p.haul[other].forEach((g, k) => { b += box(post, level(k) - 22, 50, 44, 'rx="6" fill="#33230f"') + A.glyph(g, post - 18, level(k) - 18, 36, '#e8cf9c'); });
      // the beam: an iron collar round the post, and the timber running out to the other end
      b += `<g data-p="beam" style="transform-origin:${post}px ${level(0)}px;transition:transform .5s cubic-bezier(.3,1.4,.5,1)">`
        + `<rect x="${near(end) ? 108 : -40}" y="${level(0) - 17}" width="${W - 68}" height="34" fill="#7d5c36" stroke="#23160b" stroke-width="3.5"/>`
        + `<path d="M${X(150)} ${level(0) - 6}H${X(400)}M${X(130)} ${level(0) + 6}H${X(360)}" stroke="#5b4227" stroke-width="2.5"/>`
        + box(post, level(0) - 29, 82, 58, 'rx="9" fill="none" stroke="#23160b" stroke-width="13"') + box(post, level(0) - 29, 82, 58, 'rx="9" fill="none" stroke="#a9b4ba" stroke-width="7"') + `</g>`;
      // the winch: a rail, four pulleys, four ropes, and a tag on each
      b += `<path d="M${X(122)} 16H${X(418)}" stroke="#3e2b18" stroke-width="13"/>`;
      p.ropes[end].forEach((g, i) => {
        const x = near(end) ? 158 + i * 70 : 52 + i * 70;
        b += `<circle cx="${x}" cy="24" r="13" fill="#2c1d10" stroke="#8d989e" stroke-width="4"/><g data-do="rope:${i}" data-p="rope${i}" style="transition:transform .16s"><rect x="${x - 34}" y="30" width="68" height="352" fill="#000" opacity="0"/>`
          + `<path d="M${x} -20V300" stroke="#23160b" stroke-width="10"/><path d="M${x} -20V300" stroke="#b79a63" stroke-width="6"/><path d="M${x} -20V300" stroke="#7a6237" stroke-width="6" stroke-dasharray="3 9"/>`
          + `<rect x="${x - 28}" y="292" width="56" height="62" rx="9" fill="#8a6a40" stroke="#23160b" stroke-width="3.5"/><rect data-p="hot${i}" x="${x - 28}" y="292" width="56" height="62" rx="9" fill="#ffd894" opacity="0"/>${A.glyph(g, x - 20, 303, 40, '#20130a')}</g>`;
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
