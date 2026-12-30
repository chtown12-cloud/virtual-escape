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
  const { rect, face, slab, fade, glow, inkline, plates, dots } = A.paint;

  /* A fork is drawn once, lying down with its handle to the left. The one across the room stands on end. */
  const X = (i) => 48 + i * 50;                        // where the notches are, along the prongs
  const fork = () => slab(rect(-22, -46, 30, 92), -3, -4, '#ffcf98', '#7a4538') + inkline('M-22 -16H8M-22 16H8', '#4a2430', 3) + face(rect(6, -9, 18, 18), '#5f7a8e') + face(rect(6, -9, 18, 5), '#eaf6ff')
    + ['up', 'down'].map((n, k) => { const s = k ? 1 : -1; return `<g data-p="${n}"><g data-p="${n}blur" opacity="0"><rect x="22" y="${s * 30 - 13}" width="250" height="26" rx="8" fill="#dff3ff" opacity=".28"/></g><path d="M20 ${s * -2}Q20 ${s * 23} 40 ${s * 23}H268V${s * 37}H34Q8 ${s * 37} 8 ${s * 6}Z" fill="#8ea8bc"/>${inkline(`M36 ${k ? 25 : -35.4}H268`, '#f2faff', 3.4)}${inkline(`M36 ${k ? 35.4 : -25}H268`, '#4f687c', 3.4)}${k ? '' : slab(rect(262, -50, 20, 26), -2, -3, '#fff', '#a8dcff')}</g>`; }).join('')
    + BEATS.map((_, i) => `<path d="M${X(i)} -20V20" stroke="#ffd98a" stroke-width="2.5" stroke-dasharray="3 5" opacity=".7"/>` + [-30, 30].map((y) => `<circle cx="${X(i)}" cy="${y}" r="4.6" fill="#1a2430"/>`).join('')).join('')
    + `<g data-p="weight" style="transition:transform .18s">${[-1, 1].map((s) => slab(rect(-17, s * 30 - 17, 34, 34), -3, -4, '#fff0c0', '#d09a4a') + `<path d="M-17 ${s * 30 + 9}H17V${s * 30 + 17}H-17Z" fill="#8a5a2c"/><circle cy="${s * 30}" r="6" fill="#5a3420"/>`).join('')}</g>`
    + BEATS.map((_, i) => `<rect data-do="set:${i}" x="${X(i) - 25}" y="-56" width="50" height="112" fill="#000" opacity="0"/>`).join('');
  const mallet = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})">${inkline('M0 0V84', '#7a4538', 11, 'stroke-linecap="round"')}${inkline('M-2.4 10V83', '#ffcf98', 3, 'stroke-linecap="round"')}<path d="M-30 -8q0 -12 12 -12h36q12 0 12 12v14q0 12 -12 12h-36q-12 0 -12 -12z" fill="#d9c8b0"/><path d="M-30 -8q0 -12 12 -12h36q12 0 12 12v3h-60z" fill="#fff8ea"/>${inkline('M-10 -20V18M10 -20V18', '#a88a6a', 3)}</g>`;
  /** The laboratory's own wall, and the bench along the foot of it. */
  const room = (bench, dim) => `<defs>${fade('vf-t', [0, '#1f5c60'], [1, '#113a44'])}${fade('vf-b', [0, '#8a4f38'], [0.3, '#6d3d33'], [1, '#3a2028'])}</defs>` + face(rect(0, 0, W, bench), 'url(#vf-t)') + plates(0, 0, W, bench, { cols: 8, rows: Math.round(bench / 52), seam: '#0c2a30', sw: 2.6, rivet: 0, seed: 7, pale: '#a8f0dc', odd: 0.12, a: 0.7 })
    + (dim ? face(rect(0, 0, W, bench), '#08141c', `opacity="${dim}"`) : '') + face(rect(0, bench, W, H - bench), 'url(#vf-b)') + inkline(`M0 ${bench + 1}H${W}`, '#ffcf98', 5) + inkline(`M0 ${bench + 44}H${W}M0 ${bench + 92}H${W}`, '#3a2028', 2.4);
  const button = (x, y, w, h) => slab(rect(x, y, w, h), -4, -5, '#8fd8d0', '#14303a');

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
        let s = room(258, 0.18) + `<defs>${glow('vf-wall', '#a8e4ff', 0.34)}</defs><circle cx="210" cy="130" r="190" fill="url(#vf-wall)"/>`;
        s += `<path data-p="beam" d="M394 296L322 60L98 200Z" fill="#bfe9ff" opacity="0"/><g transform="translate(210 130)"><polyline data-p="glow" fill="none" stroke="#7fd0ff" stroke-width="11" stroke-linejoin="round" stroke-linecap="round" opacity=".22"/><polyline data-p="line" fill="none" stroke="${LIGHT}" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/></g>`;
        s += `<g data-do="hit">${button(10, 278, 96, 114)}${mallet(70, 304, 34)}${A.words(57, 386, 'STRIKE', { size: 15, face: 'label', fill: '#ffe6a8', spacing: 1 })}</g>`;
        return A.svg(W, H, s + `<g transform="translate(134 332)">${fork()}</g>`);
      }
      let s = room(352, 0.4);
      // the plate: smoked glass, and what the light drew on it the night it worked
      s += slab(rect(14, 16, 244, 242), -4, -5, '#ffcf98', '#7a4538') + face(rect(28, 28, 214, 214), '#0a0c16') + `<path d="M28 242V28H242" fill="none" stroke="#3a1f28" stroke-width="4"/><path d="M28 180L180 28H242L28 242Z" fill="#fff" opacity=".06"/>` + dots([[21, 22], [250, 22], [21, 250], [250, 250]], 3.8, '#ffe6a8')
        + `<polyline transform="translate(135 135)" points="${figure(BEATS[a], BEATS[b], upright(BEATS[a]), 90, 90)}" fill="none" stroke="#fff3dc" stroke-width="3.6" stroke-linejoin="round"/>`;
      s += `<g data-do="hit">${button(14, 280, 244, 106)}<g transform="translate(118 318) scale(1.18) rotate(62)">${mallet(0, 0, 0)}</g>${A.words(196, 342, 'STRIKE', { size: 19, face: 'label', fill: '#ffe6a8', spacing: 2 })}</g>`;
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
