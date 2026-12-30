/* ============================================================
   PROSPERO — the duct crawler.

   The valve is down a duct nobody would fit in, so a crawler goes. Whoever
   drives it has the lamp on its nose: the next few feet of duct, which way it
   turns, and no idea where any of it is. Whoever holds the tracker has the
   whole deck and no walls: the crawler, the valve — and the other thing in
   there, which lies up across the only way in.

   It keeps still until the crawler moves. It goes for the crawler when it is
   near enough to hear it, and for a knock before anything; so a knock in the
   right place takes it out of the way, and one in the wrong place brings it
   down the very ducts you are in.
   ============================================================ */
(function () {
  const A = ART, { some, rect, face, slab, fade, glow, dots, inkline } = ART.paint, W = 420, H = 400, COLS = 7;
  const SOOT = '#160b1e', FLARE = '#ffe0b8', GOLD = '#eab044', RIM = '#ffb070';
  const STEP = [-COLS, 1, COLS, -1];                   // up, right, down, left on the tracker
  const UP = 0, HEARS = 3, STAYS = 3, OPEN_MS = 1100;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- the ducts ----------
     A row of digits is a row of junctions: 1 is open to the right, 2 downwards, 3 both. */
  const nets = new Map();
  function net(p) {
    if (nets.has(p.ducts)) return nets.get(p.ducts);
    const cells = p.ducts.join('').split('').map(Number), n = cells.length;
    const open = cells.map((c, i) => [i >= COLS && !!(cells[i - COLS] & 2), !!(c & 1), !!(c & 2), i % COLS > 0 && !!(cells[i - 1] & 1)]);
    const far = cells.map((_, to) => { const d = Array(n).fill(99), q = [to]; d[to] = 0; for (const c of q) STEP.forEach((s, k) => { if (open[c][k] && d[c + s] === 99) { d[c + s] = d[c] + 1; q.push(c + s); } }); return d; });
    const made = { open, far, n };
    nets.set(p.ducts, made); return made;
  }
  /** One step of the way to somewhere. */
  const toward = (m, from, to) => { if (from === to) return from; const k = [0, 1, 2, 3].find((d) => m.open[from][d] && m.far[to][from + STEP[d]] === m.far[to][from] - 1); return from + STEP[k]; };
  /** What it does while the crawler moves up one, to `c`. True if it has got hold of it. */
  function stir(m, p, s, c) {
    if (c === s.t) return true;
    if (s.g >= 0 && s.t === s.g) { if (s.w > 0) s.w--; else s.g = -1; }
    s.was = s.t;
    if (s.g >= 0) s.t = toward(m, s.t, s.g);
    else s.t = toward(m, s.t, m.far[c][s.t] <= HEARS ? c : p.lair);
    return s.t === c;
  }

  /* ---------- the lamp on its nose ---------- */
  const PLANE = [[236, 166], [128, 90], [70, 49], [38, 27], [21, 15]];       // how big the duct looks, one junction further off each time
  const LIGHT = [1, 0.68, 0.42, 0.25];
  const TIN = [[12, 6, 20], [74, 38, 78], [176, 108, 116], [255, 214, 176]];      // from as far as the lamp does not reach, to right under it
  const steel = (k) => { const at = Math.max(0, Math.min(0.999, k)) * 3, i = at | 0; return `rgb(${TIN[i].map((c, j) => Math.round(c + (TIN[i + 1][j] - c) * (at - i)))})`; };
  const poly = (pts, fill) => `<polygon points="${pts.map((q) => q.join()).join(' ')}" fill="${fill}"/>`;
  /* It, end on, in a duct 200 across: mostly elbows, and a long smooth head with nothing on it. */
  const COMING = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => `<path d="M${x * 14} ${y * 6} L${x * 62} ${y * -14} L${x * 88} ${y * 58}" fill="none" stroke="#0a0512" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/><path d="M${x * 18} ${y * 2 - 4} L${x * 61} ${y * -14 - 6} L${x * 90} ${y * 50}" fill="none" stroke="${RIM}" stroke-width="2.4" opacity=".8"/>`
    + [-9, -3, 3, 9].map((k) => `<path d="M${x * 88 + k} ${y * 56} q${k * 0.4} ${y * 10} ${k * 0.9} ${y * 20}" stroke="#0a0512" stroke-width="5" stroke-linecap="round" fill="none"/>`).join('')).join('')
    + `<path d="M0 -50 Q-27 -46 -28 -8 Q-27 28 0 46 Q27 28 28 -8 Q27 -46 0 -50Z" fill="#0a0512"/><path d="M-26 -6 Q-25 -44 0 -48 Q12 -47 19 -38" fill="none" stroke="${RIM}" stroke-width="3"/><path d="M-13 -30 Q-18 -8 -9 16" fill="none" stroke="#ffe0b8" stroke-width="5" stroke-linecap="round" opacity=".3"/>`;
  /* …and as much of it as comes round a corner first. */
  const CLAWS = [-24, -8, 8, 24].map((k) => `<path d="M0 ${k - 5} Q26 ${k - 9} 46 ${k + 5} Q26 ${k - 1} 0 ${k + 5}Z" fill="#0a0512" stroke="${RIM}" stroke-width="2"/>`).join('');

  function lampView(m, p, s) {
    const h = s.h, L = (h + 3) % 4, R = (h + 1) % 4;
    const seen = [];
    for (let c = s.c, d = 0; d < 4; d++) { seen.push(c); if (!m.open[c][h]) break; c += STEP[h]; }
    let b = `<rect x="-240" y="-170" width="480" height="340" fill="#0a0512"/>`;
    for (let d = seen.length - 1; d >= 0; d--) {
      const c = seen[d], [w, t] = PLANE[d], [x, y] = PLANE[d + 1], k = LIGHT[d], shut = !m.open[c][h];
      if (shut && c === p.mouth && h === 2) b += `<rect x="${-x}" y="${-y}" width="${2 * x}" height="${2 * y}" fill="#c9605c"/><rect x="${-x}" y="${y * 0.42}" width="${2 * x}" height="${0.58 * y}" fill="#7a3850"/><g transform="scale(${(y / 90).toFixed(3)})"><circle cx="-14" cy="14" r="64" fill="#462646"/><circle cx="-14" cy="14" r="52" fill="#1e0f28"/><circle cx="-14" cy="14" r="46" fill="#ff8a4a"/><circle cx="-14" cy="14" r="37" fill="#f8dcb8"/>${[[-14, -2], [-28, 24], [0, 24]].map(([u, v]) => `<circle cx="${u}" cy="${v}" r="11" fill="#2a1430"/>`).join('')}</g>`;       // back out into the bay, and the pod
      else if (shut) {
        b += `<rect x="${-x}" y="${-y}" width="${2 * x}" height="${2 * y}" fill="${steel(k * 0.82)}"/><path d="M${-x} ${-y}L${x} ${y}M${x} ${-y}L${-x} ${y}" stroke="${SOOT}" stroke-width="${2.6 * k}" opacity=".4"/>`
          + [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]) => `<circle cx="${i * x * 0.88}" cy="${j * y * 0.84}" r="${x * 0.035}" fill="${SOOT}" opacity=".8"/>`).join('');
        if (c === p.valve) b += `<g transform="scale(${(y / 90).toFixed(3)})"><g data-p="wheel"><circle r="52" fill="none" stroke="#3a0f1c" stroke-width="20"/><circle cx="-2" cy="-3" r="52" fill="none" stroke="#ffb090" stroke-width="12"/><circle r="52" fill="none" stroke="#e8503c" stroke-width="12"/>${[0, 60, 120].map((a) => `<path d="M-50 0H50" stroke="#e8503c" stroke-width="9" transform="rotate(${a})"/>`).join('')}<circle r="14" fill="#ffb090"/></g></g>`;
      }
      b += poly([[-w, t], [-x, y], [x, y], [w, t]], steel(k * 0.62)) + poly([[-w, -t], [-x, -y], [x, -y], [w, -t]], steel(k * 0.4));
      b += `<path d="M${-w * 0.34} ${t}L${-x * 0.34} ${y}M${w * 0.34} ${t}L${x * 0.34} ${y}" stroke="${steel(k * 0.8)}" stroke-width="${3 * k}" opacity=".5"/>`;
      [[-1, L], [1, R]].forEach(([i, dir]) => {
        if (!m.open[c][dir]) {
          const u = w * 0.4 + x * 0.6, v = t * 0.4 + y * 0.6;
          b += poly([[i * w, -t], [i * x, -y], [i * x, y], [i * w, t]], steel(k * 0.68)) + `<path d="M${i * u} ${-v}V${v}" stroke="${SOOT}" stroke-width="${3 * k}" opacity=".45"/>` + dots([-0.8, 0, 0.8].flatMap((q) => [[i * (u + 7 * k), q * v], [i * (u - 6 * k), q * v]]), 2.2 * k, SOOT);
        }
        else {
          b += `<rect x="${i < 0 ? -w : x}" y="${-y}" width="${w - x}" height="${2 * y}" fill="#0a0512"/><rect x="${i < 0 ? -w : x}" y="${-y}" width="${w - x}" height="${2 * y}" fill="${steel(k * 0.16)}"/>`
            + poly([[i * w, t], [i * x, y], [i * w, y]], steel(k * 0.34)) + poly([[i * w, -t], [i * x, -y], [i * w, -y]], steel(k * 0.2))
            + `<path d="M${i * x} ${y}H${i * w}" stroke="${steel(k * 0.7)}" stroke-width="${2.4 * k}"/>`;
        }
      });
      b += `<rect x="${-x}" y="${-y}" width="${2 * x}" height="${2 * y}" fill="none" stroke="${SOOT}" stroke-width="${6 * k}" opacity=".8"/><path d="M${-x} ${-y - 2 * k}H${x}" stroke="${steel(k)}" stroke-width="${2.4 * k}" opacity=".8"/>`;
      // a way out of this one shows by its lit edge
      [[-1, L], [1, R]].forEach(([i, dir]) => { if (m.open[c][dir]) b += `<path d="M${i * x} ${-y}V${y}" stroke="${FLARE}" stroke-width="${6 * k}" opacity="${0.35 + 0.6 * k}"/>`; });
      // where it lies up, the ducts are scored: fours, evenly spaced
      if (m.far[p.lair][c] <= 2 && c !== p.valve) b += [0, 1, 2, 3].map((i) => `<path d="M${-w * 0.62 + i * w * 0.07} ${t * 0.96}L${-x * 0.3 + i * x * 0.07} ${y * 1.02}" stroke="#fff0d8" stroke-width="${2.6 * k}" opacity="${0.8 * k}"/>`).join('');
      // a knocker, on the roof of the duct
      const kn = p.knockers.findIndex((q) => q.at === c), mw = (w + x) / 2, mt = (t + y) / 2;
      if (kn >= 0 && d) b += `<g transform="translate(0 ${(-mt).toFixed(1)}) scale(${(mw / 180).toFixed(3)})">${slab(rect(-42, 0, 84, 60), -3, -4, FLARE, '#3a1c3c')}${A.glyph(p.knockers[kn].mark, -20, 9, 40, GOLD)}</g>`;
      if (s.t === c && d) b += `<g transform="scale(${(mt / 72).toFixed(3)})">${COMING}</g>`;
      [[-1, L], [1, R]].forEach(([i, dir]) => { if (d < 3 && m.open[c][dir] && s.t === c + STEP[dir]) b += `<g transform="translate(${i * w * (d ? 1 : 0.86)} ${(y * 0.1).toFixed(1)}) scale(${(-i * y / 62).toFixed(3)} ${(y / 62).toFixed(3)})">${CLAWS}</g>`; });
    }
    return b;
  }

  const CASE = fade('dc-st', [0, '#f4b49a'], [0.4, '#9c5c6e'], [1, '#462646']), box = `<defs>${CASE}</defs>${slab(rect(7, 8, 408, 388), -5, -6, FLARE, 'url(#dc-st)')}`;
  const btn = (x, w, arg, body) => `<g data-do="go:${arg}">${slab(rect(x, 306, w, 78), -3, -4, '#ffffff', '#c98a7a')}${face(rect(x + 5, 311, w - 10, 68), '#3a1c3c')}${body}</g>`;
  const arrow = (x, rot) => `<path d="M0 -20L18 6H7V20H-7V6H-18Z" fill="${FLARE}" transform="translate(${x} 345) rotate(${rot})"/>`;
  const turn = (x, i) => `<g transform="translate(${x} 345) scale(${i} 1)"><path d="M17 17V2Q17 -13 2 -13H-7" fill="none" stroke="${FLARE}" stroke-width="9"/><path d="M-5 -27V1L-23 -13Z" fill="${FLARE}"/></g>`;

  /* ---------- the tracker ---------- */
  const CX = (c) => 47 + (c % COLS) * 47 + 23.5, CY = (c) => 24 + ((c / COLS) | 0) * 45 + 22.5;
  const at = (c) => `translate(${CX(c)}px,${CY(c)}px)`;

  PAIR.add('prospero/crawler', {
    // the crawler's end keeps the score. a: which run this is; c, h: where it has got to and which way it faces;
    // t, was: the other thing, and where it was before; g, w: what it has gone to listen to, and for how much longer; u: knockers used
    // the tracker's end: k, the knockers it has set off in run a
    fresh: () => ({ a: 0, c: -1, h: UP, t: -1, was: -1, g: -1, w: 0, u: 0, k: 0, ev: 0, kind: '', top: 0 }),
    clean: (end, x) => ({ a: PAIR.int(x.a, 0, 9999), c: PAIR.int(x.c, -1, 41), h: PAIR.int(x.h, 0, 3), t: PAIR.int(x.t, -1, 41), was: PAIR.int(x.was, -1, 41), g: PAIR.int(x.g, -1, 41), w: PAIR.int(x.w, 0, 9),
      u: PAIR.int(x.u, 0, 7), k: PAIR.int(x.k, 0, 7), ev: PAIR.int(x.ev, 0, 99999), kind: ['step', 'turn', 'bump', 'knock', 'caught', 'wound', 'open'].includes(x.kind) ? x.kind : '', top: PAIR.num(x.top) }),
    keyEnd: 'duct-crawler',
    key(k, v) { const go = { up: 'f', down: 'b', left: 'l', right: 'r' }[k]; if (go) this.do('go', go, v); },

    /** How things stand, with everybody where they start if nobody has moved yet. */
    now(v) {
      const s = v.first ? v.me : v.them, p = v.o.puzzle;
      return s.c < 0 || s.t < 0 ? { ...s, c: p.mouth, t: p.lair, was: p.lair } : s;
    },
    do(name, arg, v) {
      const p = v.o.puzzle, s = this.now(v);
      if (s.kind === 'open') return;
      if (name === 'knock') {
        if (s.u >> arg & 1) return;
        v.me.k = (v.me.a === s.a ? v.me.k : 0) | 1 << arg; v.me.a = s.a;
        return;
      }
      const me = Object.assign(v.me, s), m = net(p);
      const back = (kind) => { Object.assign(me, { a: me.a + 1, c: p.mouth, h: UP, t: p.lair, was: p.lair, g: -1, w: 0, u: 0, kind }); };
      me.ev++;
      if (arg === 'w') return back('wound');
      if (arg === 'l' || arg === 'r') { me.h = (me.h + (arg === 'l' ? 3 : 1)) % 4; me.kind = 'turn'; return; }
      const d = arg === 'f' ? me.h : (me.h + 2) % 4;
      if (!m.open[me.c][d]) { me.kind = 'bump'; return; }
      const to = me.c + STEP[d];
      if (to === p.valve) { me.c = to; me.h = d; me.kind = 'open'; me.top = v.now; return; }
      if (stir(m, p, me, to)) { back('caught'); v.wrong('Something picks the crawler up, turns it over, and puts it back at the mouth of the duct.'); return; }
      me.c = to; me.kind = 'step';
    },
    tick(v) {
      const p = v.o.puzzle, me = v.me;
      if (me.kind === 'open') { if (v.now - me.top > OPEN_MS) v.solve(); return; }
      const s = this.now(v), rung = v.them.a === s.a ? v.them.k & ~s.u : 0;
      if (!rung) return;
      const i = [0, 1, 2].find((n) => rung >> n & 1);
      Object.assign(me, s, { u: s.u | 1 << i, g: p.knockers[i].at, w: STAYS, ev: s.ev + 1, kind: 'knock' });
    },

    draw(end, v) {
      const p = v.o.puzzle;
      if (end === 'duct-crawler') {
        return A.svg(W, H, box + face(rect(14, 14, 392, 278), SOOT) + `<clipPath id="dc-lens"><rect x="18" y="18" width="384" height="270" rx="12"/></clipPath>`
          + `<g clip-path="url(#dc-lens)"><rect x="12" y="12" width="396" height="276" fill="#0a0512"/><g transform="translate(210 150)"><g data-p="view"></g></g><g data-p="static"></g>`
          + `<radialGradient id="dc-fall" cx=".5" cy=".55" r=".62"><stop offset=".42" stop-color="${SOOT}" stop-opacity="0"/><stop offset="1" stop-color="${SOOT}" stop-opacity=".62"/></radialGradient><rect x="12" y="12" width="396" height="276" fill="url(#dc-fall)"/></g>`
          + `<path d="M34 96L96 30H150L34 156Z" fill="#fff" opacity=".07"/><circle class="slowblink" cx="40" cy="40" r="6.500" fill="#ff5a44"/>`
          + `<g data-do="go:w"><rect x="286" y="14" width="122" height="56" opacity="0"/>${slab(rect(298, 26, 98, 32), -2, -3, '#ffffff', '#c98a7a')}${face(rect(301, 29, 92, 26), '#3a1c3c')}${A.words(347, 48, 'WIND IN', { size: 16, face: 'label', fill: FLARE, spacing: 1 })}</g>`
          + btn(14, 90, 'l', turn(58, 1)) + btn(113, 94, 'f', arrow(160, 0)) + btn(216, 94, 'b', arrow(263, 180)) + btn(319, 88, 'r', turn(362, -1)));
      }
      let b = box + face(rect(30, 12, 360, 294), SOOT) + `<defs>${glow('dc-gl', '#1f8a5a', 0.6)}</defs>` + face(rect(36, 14, 348, 290), '#04140e') + `<ellipse cx="210" cy="160" rx="190" ry="150" fill="url(#dc-gl)"/>` + inkline(some(35, (i) => `M38 ${20 + i * 8}H382`), '#3fd68c', 1, 'opacity=".07"') + dots([[18, 20], [402, 20], [18, 384], [402, 384]], 4, SOOT);
      for (let c = 0; c < p.ducts.length * COLS; c++) b += `<path d="M${CX(c) - 4} ${CY(c)}h8M${CX(c)} ${CY(c) - 4}v8" stroke="#5fe0a8" stroke-width="1.8" opacity=".6"/>`;
      b += `<path d="M${CX(p.mouth) - 15} 300L${CX(p.mouth)} 288L${CX(p.mouth) + 15} 300" fill="none" stroke="#7dffbe" stroke-width="3.6"/>`;
      b += `<clipPath id="dc-scope"><rect x="38" y="16" width="344" height="286" rx="12"/></clipPath><g clip-path="url(#dc-scope)"><circle data-p="ping" r="0" fill="none" stroke="#7dffbe" stroke-width="2.4"/><circle data-p="rung" r="0" fill="none" stroke="${GOLD}" stroke-width="5" opacity="0"/>`;
      b += `<g style="transform:${at(p.valve)}">${A.glyph('wheel', -17, -17, 34, '#ff7a5c')}</g>`;
      p.knockers.forEach((q, i) => { b += `<g style="transform:${at(q.at)}" data-p="mark${i}">${A.glyph(q.mark, -12, -12, 24, GOLD)}</g>`; });
      b += `<g data-p="trail" style="transition:transform .3s"><circle r="13" fill="#e9fff4" opacity=".2"/></g>`
        + `<g data-p="it" style="transition:transform .3s"><g data-p="blob"><circle r="19" fill="#e9fff4" opacity=".24"/><ellipse cx="-3" cy="2" rx="13" ry="10" fill="#e9fff4" opacity=".95"/><ellipse cx="8" cy="-6" rx="8" ry="6" fill="#e9fff4" opacity=".8"/><ellipse cx="6" cy="10" rx="6" ry="5" fill="#e9fff4" opacity=".7"/></g></g>`
        + `<g data-p="us" style="transition:transform .2s"><g data-p="nose"><path d="M0 -16L12 12L0 5L-12 12Z" fill="#7dffbe" stroke="#04140e" stroke-width="2"/></g></g></g>`;
      p.knockers.forEach((q, i) => {
        const x = 36 + i * 120;
        b += `<g data-do="knock:${i}" data-p="btn${i}">${slab(rect(x, 322, 108, 62), -3, -4, '#fff2cc', GOLD)}${face(rect(x, 366, 108, 18), '#8a4a2a', 'opacity=".28"')}${A.glyph(q.mark, x + 12, 335, 36, '#3a1430')}<g fill="none" stroke="#3a1430" stroke-width="4.500" stroke-linecap="round"><path d="M${x + 60} 343q7 10 0 20M${x + 72} 337q12 16 0 32M${x + 84} 331q17 22 0 44"/></g></g>`;
      });
      return A.svg(W, H, b);
    },

    paint(root, v) {
      const p = v.o.puzzle, m = net(p), s = this.now(v), part = (n) => root.querySelector(`[data-p="${n}"]`), fresh = root._ev !== s.ev && root._ev != null;
      const near = m.far[s.t][s.c];
      if (v.end === 'duct-crawler') {
        const sig = [s.c, s.h, s.t].join();
        if (root._sig !== sig) {
          root._sig = sig; part('view').innerHTML = lampView(m, p, s);
          const how = { step: [{ transform: 'scale(.8)' }, { transform: 'none' }], turn: [{ transform: 'translateX(26px)', opacity: 0.5 }, { transform: 'none', opacity: 1 }], caught: [{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }] }[s.kind];
          if (fresh && how && !still() && part('view').animate) part('view').animate(how, { duration: s.kind === 'caught' ? 900 : 170, easing: 'ease-out' });
        }
        root._near = s.kind === 'open' ? 9 : near;
      } else {
        part('us').style.transform = at(s.c); part('nose').setAttribute('transform', `rotate(${s.h * 90})`);
        part('it').style.transform = at(s.t); part('trail').style.transform = at(s.was);
        root._c = s.c;
        const set = s.u | (v.me.a === s.a ? v.me.k : 0);
        p.knockers.forEach((q, i) => { const used = set >> i & 1; part('btn' + i).setAttribute('opacity', used ? 0.35 : 1); part('mark' + i).setAttribute('opacity', used ? 0.4 : 1); });
        if (fresh && s.kind === 'knock') { root._rung = { c: s.g, t: performance.now() }; }
      }
      if (fresh && (!v.alone || v.first)) {
        const n = (f, d, g, type) => { try { SOUND.tone(f, d, g, type); } catch (e) { /* it can be seen as well */ } }, play = (x, o) => { try { SOUND.play(x, { near: true, at: 0, ...o }); } catch (e) { /* likewise */ } };
        if (s.kind === 'knock') { play('knock', { far: v.first ? 0.7 : 0.2, gain: 1.4 }); v.say(v.first ? 'Somewhere off in the ducts, a knocking.' : 'It turns toward the knocking.'); }
        else if (s.kind === 'open') { play('gears', { far: 0.2 }); v.say(v.first ? 'The claw closes on the wheel.' : 'The crawler is at the valve.'); }
        else if (s.kind === 'caught') { try { SOUND.it(1, { near: true }); } catch (e) { /* likewise */ } if (!v.first) v.say('It has the crawler. Then it does not want it any more. The crawler is back at the mouth of the duct.', true); }
        else {
          if (v.first) { play(s.kind === 'bump' ? 'clank' : 'servo', { far: 0.1, gain: 0.7 }); v.say(s.kind === 'bump' ? 'Wall.' : s.kind === 'wound' ? 'The cable winds in. The knockers have reset.' : ''); }
          else v.say(s.kind === 'wound' ? 'They have wound the crawler in. The knockers have reset.' : '');
          if ((!v.first || v.alone) && s.kind === 'step') n(near <= 1 ? 1760 : near <= 2 ? 1318 : near <= 3 ? 988 : near <= 5 ? 659 : 494, 0.09, 0.1, 'sine');
        }
      }
      root._ev = s.ev;
    },

    /** The picture breaks up when it is close; the tracker never stops sweeping. */
    frame(root, v, t) {
      if (v.end === 'duct-crawler') {
        const bad = Math.max(0, 4 - root._near) / 3, g = root._st || (root._st = root.querySelector('[data-p="static"]'));
        const wheel = root.querySelector('[data-p="wheel"]'), s = this.now(v);
        if (wheel && s.kind === 'open') wheel.setAttribute('transform', `rotate(${(Math.max(0, v.now - s.top) / 3).toFixed(0)})`);
        if (still() || (!bad && root._quiet)) return;
        root._quiet = !bad;
        let b = ''; for (let i = 0; i < Math.round(bad * 9); i++) { const y = 12 + Math.random() * 270, h = 1 + Math.random() * (bad > 0.7 ? 15 : 6); b += `<rect x="12" y="${y.toFixed(0)}" width="396" height="${h.toFixed(0)}" fill="#ffe0c8" opacity="${(Math.random() * 0.24 * (0.4 + bad)).toFixed(2)}"/>`; }
        g.innerHTML = b;
      } else {
        const k = (t % 1900) / 1900, ping = root._pg || (root._pg = root.querySelector('[data-p="ping"]')), c = root._c == null ? v.o.puzzle.mouth : root._c;
        ping.setAttribute('cx', CX(c)); ping.setAttribute('cy', CY(c)); ping.setAttribute('r', (k * 330).toFixed(0)); ping.setAttribute('opacity', (0.5 * (1 - k)).toFixed(2));
        root.querySelector('[data-p="blob"]').setAttribute('transform', `scale(${(1 + 0.1 * Math.sin(t / 260)).toFixed(3)}) rotate(${((t / 40) % 360).toFixed(0)})`);
        const r = root._rung;
        if (r) { const q = (performance.now() - r.t) / 1100, e = root.querySelector('[data-p="rung"]'); if (q >= 1) { root._rung = null; e.setAttribute('opacity', 0); } else { e.setAttribute('cx', CX(r.c)); e.setAttribute('cy', CY(r.c)); e.setAttribute('r', (((q * 3) % 1) * 46).toFixed(0)); e.setAttribute('opacity', (1 - q).toFixed(2)); } }
      }
    },
    rules: { net, stir, STEP, STAYS },  // for the tests
  });
})();
