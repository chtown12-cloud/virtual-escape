/* ============================================================
   VORSTAG — the Baron's forks.

   Two tuning forks with a mirror on each, and one lamp. The fork on the bench
   end moves the light up and down, the one across the room from side to side,
   and between them they draw their chord on the wall. Whoever is at the first
   can see what is being drawn. Whoever is at the second has the Baron's plate
   of what ought to be.

   Each fork carries a weight on five notches, and the nearer the tip it sits
   the slower the fork goes. Count the humps: along the top for the one, up the
   side for the other. When the light has the right shape it stops turning, and
   something under the floor knows the tune.
   ============================================================ */
(function () {
  const A = ART, W = 420, H = 400;
  const BEATS = [6, 5, 4, 3, 2];                       // how fast a fork goes with its weight on each notch, from the handle out
  const NOTE = 110, HELD = 1.1, LAST = 1700;
  const LIGHT = '#d8f2ff';
  /** How much of a stroke is left in a fork, so long after it. */
  const ring = (ms) => (ms < -3000 ? 0 : ms < 4600 ? 1 : ms < 7600 ? 1 - (ms - 4600) / 3000 : 0);
  /** What a spot of light draws: `up` times to the top for every `side` times to the side. */
  const figure = (up, side, turn, w, h, n = 260) => {
    let d = '';
    for (let i = 0; i <= n; i++) { const u = (i / n) * 2 * Math.PI; d += `${(w * Math.sin(side * u + turn)).toFixed(1)},${(-h * Math.sin(up * u)).toFixed(1)} `; }
    return d;
  };
  const upright = (up) => Math.PI / 2 / up;            // the turn at which it stands square
  const quiet = (fn) => { try { fn(); } catch (e) { /* it can be seen as well */ } };
  const steel = 'fill="#b6c2ca" stroke="#0d0a16" stroke-width="3"';

  /* A fork is drawn once, lying down with its handle to the left. The one across the room stands on end. */
  const X = (i) => 48 + i * 50;                        // where the notches are, along the prongs
  const fork = () => `<rect x="-22" y="-46" width="30" height="92" rx="5" fill="#4a3823" stroke="#0d0a16" stroke-width="3.5"/><path d="M-22 -30H8M-22 30H8" stroke="#6b5334" stroke-width="3"/>`
    + `<path d="M6 0H22" stroke="#0d0a16" stroke-width="20"/><path d="M4 0H22" stroke="#b6c2ca" stroke-width="14"/>`
    + ['up', 'down'].map((n, k) => { const s = k ? 1 : -1; return `<g data-p="${n}"><g data-p="${n}blur" opacity="0"><rect x="22" y="${s * 30 - 13}" width="250" height="26" rx="8" fill="#dff3ff" opacity=".28"/></g><path d="M20 ${s * -2}Q20 ${s * 23} 40 ${s * 23}H268V${s * 37}H34Q8 ${s * 37} 8 ${s * 6}Z" ${steel}/>${k ? '' : '<rect x="262" y="-50" width="20" height="26" rx="3" fill="#e9f6fd" stroke="#0d0a16" stroke-width="3"/><path d="M266 -30L278 -46" stroke="#fff" stroke-width="3" opacity=".8"/>'}</g>`; }).join('')
    + BEATS.map((_, i) => `<path d="M${X(i)} -20V20" stroke="#c9a04a" stroke-width="2.5" stroke-dasharray="3 5" opacity=".6"/>` + [-30, 30].map((y) => `<circle cx="${X(i)}" cy="${y}" r="4.6" fill="#0d0a16"/>`).join('')).join('')
    + `<g data-p="weight" style="transition:transform .18s">${[-1, 1].map((s) => `<rect x="-17" y="${s * 30 - 17}" width="34" height="34" rx="6" fill="#c9a04a" stroke="#0d0a16" stroke-width="3.5"/><circle cy="${s * 30}" r="5.5" fill="#6b5334" stroke="#0d0a16" stroke-width="2"/>`).join('')}</g>`
    + BEATS.map((_, i) => `<rect data-do="set:${i}" x="${X(i) - 25}" y="-56" width="50" height="112" fill="#000" opacity="0"/>`).join('');
  const mallet = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 0V84" stroke="#0d0a16" stroke-width="13" stroke-linecap="round"/><path d="M0 0V84" stroke="#8a6a3e" stroke-width="7" stroke-linecap="round"/><rect x="-30" y="-20" width="60" height="38" rx="15" fill="#e9e2cf" stroke="#0d0a16" stroke-width="4"/><path d="M-10 -20V18M10 -20V18" stroke="#b9a57c" stroke-width="3"/></g>`;

  PAIR.add('vorstag/forks', {
    // n: the notch its weight is on; s, t: how many times it has been struck, and when it last was. ok: when the wall came right
    fresh: () => ({ n: 4, s: 0, t: 0, ok: 0 }),
    clean: (end, x) => ({ n: PAIR.int(x.n, 0, 4), s: PAIR.int(x.s, 0, 99999), t: PAIR.num(x.t), ok: PAIR.num(x.ok) }),

    do(name, arg, v) {
      if (name === 'set') v.me.n = +arg;
      if (name === 'hit') { v.me.s++; v.me.t = v.now; }
    },
    tick(v, dt) {
      const me = v.me, far = v.them, [a, b] = v.o.puzzle.notches;
      if (me.ok) { if (v.now - me.ok > LAST) v.solve(); return; }
      const right = me.n === a && far.n === b && ring(v.now - me.t) > 0.3 && ring(v.now - far.t) > 0.3;
      this.held = right ? (this.held || 0) + dt : 0;
      if (this.held >= HELD) me.ok = v.now;
    },

    draw(end, v) {
      const [a, b] = v.o.puzzle.notches;
      if (end === 'forks-wall') {
        let s = `<rect width="${W}" height="${H}" fill="#12201e"/>` + [0, 1, 2, 3, 4, 5].map((i) => `<path d="M0 ${20 + i * 46}H${W}" stroke="#1e302d" stroke-width="3"/>`).join('') + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M${28 + i * 52} 0V262" stroke="#1e302d" stroke-width="3"/>`).join('');
        s += `<radialGradient id="vf-wall"><stop offset="0" stop-color="#8fd8ff" stop-opacity=".2"/><stop offset="1" stop-color="#8fd8ff" stop-opacity="0"/></radialGradient><circle cx="210" cy="130" r="170" fill="url(#vf-wall)"/>`;
        s += `<rect y="258" width="${W}" height="142" fill="#3a2d1a"/><path d="M0 258H${W}" stroke="#0d0a16" stroke-width="5"/><path d="M0 266H${W}" stroke="#6b5334" stroke-width="4" opacity=".8"/>`;
        s += `<path data-p="beam" d="M394 296L322 60L98 200Z" fill="#bfe9ff" opacity="0"/><g transform="translate(210 130)"><polyline data-p="glow" fill="none" stroke="#7fd0ff" stroke-width="11" stroke-linejoin="round" stroke-linecap="round" opacity=".22"/><polyline data-p="line" fill="none" stroke="${LIGHT}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/></g>`;
        s += `<g data-do="hit"><rect x="8" y="276" width="98" height="116" rx="12" fill="#241a10" stroke="#6b5334" stroke-width="3"/>${mallet(70, 302, 34)}${A.words(57, 385, 'STRIKE', { size: 15, face: 'label', fill: '#d9c08a', spacing: 1 })}</g>`;
        return A.svg(W, H, s + `<g transform="translate(134 332)">${fork()}</g>`);
      }
      let s = `<rect width="${W}" height="${H}" fill="#171126"/>` + [0, 1, 2, 3].map((i) => `<path d="M0 ${70 + i * 92}H${W}M${60 + i * 110} ${i % 2 ? 70 : 162}v92" stroke="#221a34" stroke-width="4"/>`).join('');
      s += `<rect y="352" width="${W}" height="48" fill="#3a2d1a"/><path d="M0 352H${W}" stroke="#0d0a16" stroke-width="5"/>`;
      // the plate: smoked glass, and what the light drew on it the night it worked
      s += `<rect x="12" y="12" width="246" height="246" rx="6" fill="#6b5334" stroke="#0d0a16" stroke-width="5"/><rect x="28" y="28" width="214" height="214" fill="#0b0a0c"/><path d="M28 180L180 28H242L28 242Z" fill="#fff" opacity=".045"/>`
        + [[20, 20], [250, 20], [20, 250], [250, 250]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#c9a04a"/>`).join('')
        + `<polyline transform="translate(135 135)" points="${figure(BEATS[a], BEATS[b], upright(BEATS[a]), 90, 90)}" fill="none" stroke="#e9e2cf" stroke-width="3.6" stroke-linejoin="round"/>`;
      s += `<g data-do="hit"><rect x="12" y="276" width="246" height="112" rx="12" fill="#241a10" stroke="#6b5334" stroke-width="3"/><g transform="translate(118 316) scale(1.18) rotate(62)">${mallet(0, 0, 0)}</g>${A.words(196, 340, 'STRIKE', { size: 19, face: 'label', fill: '#d9c08a', spacing: 2 })}</g>`;
      return A.svg(W, H, s + `<g transform="translate(340 368) rotate(-90)">${fork()}</g>`);
    },

    paint(root, v) {
      const lead = v.first ? v.me : v.them;
      root.querySelector('[data-p="weight"]').style.transform = `translate(${X(v.me.n)}px,0px)`;
      const note = (e, g) => { const left = ring(v.now - e.t); if (left > 0.15) quiet(() => SOUND.tone(NOTE * BEATS[e.n], 0.6 + 2.2 * left, g, 'sine')); };
      if (root._n != null) {
        if (root._s !== v.me.s) { quiet(() => SOUND.tone(2100, 0.05, 0.05, 'triangle')); note(v.me, 0.16); }
        else if (root._n !== v.me.n) { quiet(() => SOUND.lock('slide', { i: v.me.n })); note(v.me, 0.12); }
        if (!v.alone && (root._fs !== v.them.s || root._fn !== v.them.n)) note(v.them, 0.06);
        if (!root._ok && lead.ok && (!v.alone || v.first)) v.say(v.first ? 'The light has stopped turning.' : 'You can feel it through the bench.');
      }
      Object.assign(root, { _n: v.me.n, _s: v.me.s, _fn: v.them.n, _fs: v.them.s, _ok: lead.ok });
    },

    frame(root, v, t) {
      const q = root._q || (root._q = Object.fromEntries(['up', 'down', 'upblur', 'downblur', 'beam', 'line', 'glow'].map((n) => [n, root.querySelector(`[data-p="${n}"]`)])));
      const lead = v.first ? v.me : v.them, hum = lead.ok ? 1 : 0, mine = Math.max(ring(v.now - v.me.t), hum), dt = Math.min(0.1, (t - (root._t || t)) / 1000);
      root._t = t;
      if (mine || root._shaken) {                      // the prongs go apart and together, faster than you can see
        const d = mine * 4.5 * (root._flip = -(root._flip || 1));
        q.up.setAttribute('transform', `translate(0 ${(-d).toFixed(1)})`); q.down.setAttribute('transform', `translate(0 ${d.toFixed(1)})`);
        q.upblur.setAttribute('opacity', mine.toFixed(2)); q.downblur.setAttribute('opacity', mine.toFixed(2)); root._shaken = mine > 0;
      }
      if (!v.first) return;
      const theirs = Math.max(ring(v.now - v.them.t), hum), up = BEATS[v.me.n], side = BEATS[v.them.n], [a, b] = v.o.puzzle.notches;
      if (!mine && !theirs && root._still) return;
      root._still = !mine && !theirs;
      // it turns, slowly, like something hung on a thread; the right one comes round square and stays
      if (root._turn == null) root._turn = 0.9;
      if (v.me.n === a && v.them.n === b && mine > 0.3 && theirs > 0.3) { const step = Math.PI / up, to = upright(up) + Math.round((root._turn - upright(up)) / step) * step; root._turn += (to - root._turn) * Math.min(1, dt * 5); }
      else root._turn += dt * 0.42;
      const pts = root._still ? '0,0 0.1,0' : figure(up, side, root._turn, 112 * theirs, 108 * mine);
      q.line.setAttribute('points', pts); q.glow.setAttribute('points', pts); q.glow.setAttribute('opacity', hum ? 0.5 : 0.22);
      q.beam.setAttribute('opacity', (0.05 * Math.max(mine, theirs)).toFixed(3));
    },
    figure, upright, BEATS,            // for the room, and for the tests
    BEATS,                              // for the tests
  });
})();
