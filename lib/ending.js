/* ============================================================
   ENDINGS — the last half minute of a story.

   For three quarters of an hour these stories describe something and never
   show it. The ending shows it, once, from a distance, as you leave.

   A film is a few drawn shots, played on the same stage the rooms were played
   on, so it has the same weather, the same lettering and the same size on
   every screen. It lives in endings/<story>.js and is only fetched when the
   crew reaches the last room: nobody waits for an ending at the beginning.

     registerEnding({ id,
       theme,           when the music comes in, in ms from the start
       bed,             what is heard under it: {surf:.2, wind:.1}, as in a room
       shots:[ {
       ms,              how long it holds the screen
       cut,             1 to cut to it rather than fade
       art(crew),       the drawing, 1600x900, as sheets, back to front:
                        [{a:'name', body, x,y,w,h, at}]. A sheet is painted
                        once, by itself, and slides past the others, so a
                        camera that travels costs nothing: what is on it is
                        never drawn again. It can be larger than the picture
                        (x,y,w,h) and turns and grows about `at`. Whatever
                        moves on a sheet carries data-a="name" too, and is
                        drawn around 0,0 inside a group that puts it where it
                        belongs: put it on a sheet with little else. Every
                        sheet brings its own gradients. (A string is one
                        sheet that stays where it is.)
       moves:[[name, how, from, long, {ease,loop,alt,times}]],
                        `how` is x, y, r(otate), s(cale; or sx, sy), o(pacity)
                        or dash: a number, or a list of them spread over the
                        time — evenly, or at `when`:[0,…,1]
       say:[[when, line]],
       cues:[[when, 'play'|'open'|'flare', name, {at,far…}],  what is heard,
             [when, 'it', how near (0-1), {at}]],             and what it is
       fx, vfx:[[when, 'flash'|'shake']],                    the stage's own weather
       key,             0-1: the moment that stands for the shot when it may not move
       late:[after, moves]                                   on the last shot only
     } ] })

   A line has to be up for as long as it takes to read, and nothing may flash
   more than three times in a second; tests/ending.js holds a film to both.

   A film begins in the room it is played in (kit.room): the picture is the one
   everybody was looking at, and then something happens in it.

   The last shot does not end. It goes on behind the score card, and `late` is
   for whoever is still looking at it.
   ============================================================ */
(function (global) {
  'use strict';

  const FILMS = {};
  function registerEnding(film) { FILMS[film.id] = film; }

  /* ---------- the drawing kit ----------
     What the films share. Everything else is drawn where it is used. */

  /** The same "random" numbers every time: a sky should not reshuffle itself. */
  const seeded = (n) => () => (n = (n * 16807) % 2147483647) / 2147483647;
  let made = 0;

  const KIT = {
    seeded,
    /** Room number n of a story as it was left, every lock in it open: {back, front, air}, the way the room itself is drawn. */
    room(id, n) {
      const story = SCENARIOS.find((s) => s.id === id), room = story.rooms[n], pic = story.scenes[room.scene]();
      const last = Math.max(...[...pic.back.matchAll(/class="lurk" data-at="(\d)"/g), ...(pic.front || '').matchAll(/class="lurk" data-at="(\d)"/g)].map((m) => +m[1])), here = (s) => (s || '').replace(/class="lurk" data-at="(\d)"/g, (m, k) => +k === last ? 'class="stays"' : 'display="none"');
      const things = room.objects.filter((o) => o.sprite).sort((a, b) => (a.behind ? 0 : 1) - (b.behind ? 0 : 1)).map((o) => {
        const open = {}; [].concat(o.needs || [], o.watches || []).forEach((k) => { open[k] = true; });
        return typeof o.sprite === 'function' ? o.sprite({ solved: true, live: true, open, alone: false }) : o.sprite;
      });
      return { back: here(pic.back) + things.join(''), front: here(pic.front), air: pic.air || '' };
    },
    /** Rain, or anything else that falls in lines, as a sheet of its own: `lean` across for every 100 down. It goes with `falls`. */
    shower(n, seed, c, o = {}) {
      const { lean = -30, len = 46, w = 2, op = 0.4, a = 'rain' } = o, r = seeded(seed), back = lean / 100 * 450;       // it repeats every 450 down
      const one = Array.from({ length: n }, () => [r() * (1600 + Math.abs(back)) - Math.max(0, back), -450 + r() * 450, len * (0.6 + r() * 0.8)]);
      const d = [0, 1, 2].map((k) => one.map(([x, y, l]) => `M${(x + k * back).toFixed(0)} ${(y + k * 450).toFixed(0)}l${(lean / 100 * l).toFixed(0)} ${l.toFixed(0)}`).join('')).join('');
      return { a, x: Math.min(0, -back) - Math.max(0, back), y: -450, w: 1600 + Math.abs(back), h: 1350, body: `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${op}"/>` };
    },
    falls: (ms, o = {}) => [o.a || 'rain', { x: [0, (o.lean == null ? -30 : o.lean) / 100 * 450], y: [0, 450] }, 0, ms, { loop: 1 }],
    /** Lightning along a line of points: thick where it comes from, nothing where it gets to, and a light round it. */
    bolt(q, w, o = {}) {
      const n = q.length - 1, e = (s, k) => q.map(([x, y], i) => [x + s * w * k * (1 - i / n) ** 0.7, y]), P = ART.paint, shape = (k) => P.line([...e(1, k), ...e(-1, k).reverse()]) + 'Z';
      return (o.halo === 0 ? '' : `<path d="${shape(3)}" fill="${o.halo || '#b9a8ff'}" stroke="${o.halo || '#b9a8ff'}" stroke-width="${w}" stroke-linejoin="round" opacity=".38"/>`) + `<path d="${shape(1)}" fill="${o.fill || '#fffaff'}"/>`;
    },
    /** A rectangle shaded top to bottom: [[0,'#000'],[1,'#fff']] */
    shade(x, y, w, h, stops, o = {}) {
      const id = 'sh' + (++made);
      return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="${o.across ? 1 : 0}" y2="${o.across ? 0 : 1}">${stops.map(([at, c, a]) =>
        `<stop offset="${at}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient></defs>`
        + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"${o.a ? ` data-a="${o.a}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}/>`;
    },
    /** A shape filled with a colour that is gone by both ends of it. */
    band(d, c, a = 1, o = {}) {
      const id = 'bd' + (++made), stop = (at, k) => `<stop offset="${at}" stop-color="${c}" stop-opacity="${a * k}"/>`;
      return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">${stop(0, 0)}${stop(0.28, 0.8)}${stop(0.5, 1)}${stop(0.72, 0.8)}${stop(1, 0)}</linearGradient></defs><path d="${d}" fill="url(#${id})"${o.a ? ` data-a="${o.a}"` : ''}/>`;
    },
    /** Light with no edge to it. */
    glow(x, y, r, c, a = 1, o = {}) {
      const id = 'gl' + (++made);
      return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset=".45" stop-color="${c}" stop-opacity="${(a * 0.38).toFixed(3)}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>`
        + `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${o.ry || r}" fill="url(#${id})"${o.a ? ` data-a="${o.a}"` : ''}${o.cls ? ` class="${o.cls}"` : ''}/>`;
    },
    /** Light thrown one way, from one point towards another, gone by the time it gets there. */
    beam([x0, y0], [x1, y1], wide, c, a, o = {}) {
      const id = 'bm' + (++made), l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l * wide / 2, ny = (x1 - x0) / l * wide / 2;
      return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>`
        + `<path d="M${x0} ${y0} L${(x1 + nx).toFixed(1)} ${(y1 + ny).toFixed(1)} L${(x1 - nx).toFixed(1)} ${(y1 - ny).toFixed(1)}Z" fill="url(#${id})"${o.a ? ` data-a="${o.a}"` : ''}/>`;
    },
    stars(n, seed, x, y, w, h, c = '#dfe8ff') {
      const r = seeded(seed);
      return Array.from({ length: n }, () => {
        const cx = x + r() * w, cy = y + r() * h, s = 0.6 + r() * r() * 2.1, tw = r() < 0.3;
        return `<circle${tw ? ` class="tw" style="animation-delay:${(r() * 4).toFixed(1)}s"` : ''} cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${s.toFixed(1)}" fill="${c}" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`;
      }).join('');
    },
    /** A line of swell from edge to edge and down to `floor`. It repeats every `len`, so it can run for ever: x:[0,-len]. */
    swell(y, amp, len, floor, fill, o = {}) {
      let d = `M${-2 * len} ${y} q${len / 4} ${-amp} ${len / 2} 0`;
      for (let x = -1.5 * len; x < 1600 + 2 * len; x += len / 2) d += ` t${len / 2} 0`;
      return `<path${o.a ? ` data-a="${o.a}"` : ''} d="${d} V${floor} H${-2 * len} Z" fill="${fill}"${o.op != null ? ` opacity="${o.op}"` : ''}/>`;
    },
    /** Rain, or anything else that falls in lines, the way it leans: `lean` across for every 100 down. It goes with `fall`. */
    rain(n, seed, c, lean = -70, len = 54, o = {}) {
      const r = seeded(seed), id = 'rn' + (++made), one = Array.from({ length: n }, () => {
        const x = r() * 1880 - 140, y = r() * 1000;
        return `M${x.toFixed(0)} ${y.toFixed(0)} v${(len * (0.6 + r() * 0.8)).toFixed(0)}`;
      }).join('');
      return `<g transform="rotate(${(-Math.atan(lean / 100) * 180 / Math.PI).toFixed(1)} 800 450)" stroke="${c}" stroke-width="${o.w || 2}" stroke-opacity="${o.op || 0.4}" fill="none"><g data-a="${o.a || 'rain'}"><path id="${id}" d="${one}"/>${[-2000, -1000, 1000].map((y) => `<use href="#${id}" y="${y}"/>`).join('')}</g></g>`;
    },
    fall: (ms, a = 'rain') => [a, { y: [0, 1000] }, 0, ms, { loop: 1 }],
    /**
     * One of the crew, standing on x,y and h tall. A player who joined on a
     * phone has their own badge for a face, so everybody gets away as
     * themselves; a crew round one screen is three people in coats.
     */
    person(x, y, h, o = {}) {
      const k = h / 100, f = o.fill || '#0a0d12', rim = o.rim, side = o.flip ? -1 : 1;
      const legs = {
        stand: 'M-10 -40 L-9 0 h7 L0 -30 L2 0 h7 L10 -40Z',
        sit: 'M-11 -44 q-2 18 6 22 l24 2 l1 20 h7 l1 -26 q-1 -6 -8 -7 l-16 -11Z',
      }[o.pose === 'sit' ? 'sit' : 'stand'];
      const STRIDE = ['M-9 -42 L-20 -20 L-34 -10 L-31 -4 L-14 -11 L-2 -30 L10 -20 L15 2 h10 v-5 L21 -26 L10 -42Z', 'M-9 -42 L-8 -20 L-24 -12 L-22 -5 L-1 -14 L1 -26 L2 -22 L-4 2 h10 L12 -20 L10 -42Z'];
      const arm = {
        wave: 'M0 0 L12 -18 L8 -40', point: 'M0 0 L26 -6', hold: 'M-2 4 L10 16 L22 10',
        down: 'M2 0 L5 24', run: 'M-1 2 L12 14 L20 4', cover: 'M-2 2 L16 -8 L4 -22',
      }[o.arm || (o.pose === 'run' ? 'run' : 'down')];
      const head = o.face
        ? `<text y="-71" font-size="35" text-anchor="middle">${o.face}</text>`
        : `<circle cy="-84" r="10.5" fill="${f}"/>${rim ? `<path d="M${3 * side} -94 a10.5 10.5 0 0 ${side > 0 ? 1 : 0} ${6 * side} 16" fill="none" stroke="${rim}" stroke-width="2" opacity=".8"/>` : ''}`;
      const coat = 'M-13 -68 Q0 -78 13 -68 L16 -36 Q0 -31 -16 -36Z';
      // the light catches one edge of them: the same shape in the light's colour, a hair to that side, behind
      const edge = rim ? `<path d="${legs}${coat}" fill="${rim}" opacity=".75" transform="translate(${(o.lit || 1) * side * 1.7} -.8)"/>` : '';
      return `<g transform="translate(${x} ${y}) scale(${k.toFixed(3)})"><g transform="scale(${side} 1)">`
        + (o.pose === 'run' ? STRIDE.map((d, i) => `<path data-a="stride${i}" d="${d}" fill="${f}" stroke="${rim || f}" stroke-width="1"/>`).join('') + (rim ? `<path d="${coat}" fill="${rim}" opacity=".75" transform="translate(${side * 1.7} -.8)"/>` : '') : `${edge}<path d="${legs}" fill="${f}"/>`)
        + `<path d="${coat}" fill="${f}"/>`
        + `<g transform="translate(10 -66)"><g${o.a ? ` data-a="${o.a}"` : ''}>${rim ? `<path d="${arm}" fill="none" stroke="${rim}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".5"/>` : ''}<path d="${arm}" fill="none" stroke="${f}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/></g></g>`
        + `</g>${head}</g>`;
    },
    /**
     * The same, for the pictures that are lit the way the rooms are: a dark coat with one edge in
     * the light, and knees. `kind` is which of three coats (0 long, with a hat; 1 short, with a
     * scarf; 2 a cape with a hood), `step` which of the three runners they are in step with.
     */
    figure(x, y, h, o = {}) {
      const { fill = '#0a0a16', rim = '#d6d4ff', lit = 1, face, kind = 0, pose, step = 0, scarf = '#d9695a', flip } = o, k = h / 100, s = flip ? -1 : 1, L = lit * s;
      const coat = ['M-9 -68Q0 -73 9 -67Q14 -57 11 -45L16 -17Q3 -11 -17 -16Q-12 -32 -10 -45Q-14 -58 -9 -68Z', 'M-9 -68Q0 -72 9 -68Q14 -56 12 -38Q0 -33 -12 -38Q-13 -56 -9 -68Z', 'M-8 -70Q0 -75 8 -70Q18 -52 18 -25Q1 -17 -19 -25Q-17 -52 -8 -70Z'][kind];
      const hat = ['M-15 -87Q0 -92 17 -86L9 -89Q9 -100 1 -100Q-7 -100 -7 -89Z', 'M-13 -91a5 5 0 1 1 8 -3Z', 'M-11 -75Q-14 -95 1 -96Q13 -94 11 -80Z'][kind], blown = 'M-6 -71Q-19 -76 -32 -67Q-22 -66 -18 -62Q-10 -61 7 -66L8 -71Z';
      const both = (d) => `<path d="${d}" fill="${rim}" transform="translate(${L * 1.9} -1)"/><path d="${d}" fill="${fill}"/>`, limb = (d, w) => `<path d="${d}" fill="none" stroke="${rim}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" transform="translate(${L * 1.6} -.8)"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
      const leg = (n) => `<g transform="translate(0 -40)"><g data-a="thigh${n}${step}">${limb('M0 0L1 19', 8)}<g transform="translate(1 19)"><g data-a="shin${n}${step}">${limb('M0 0L-1 18L6 19', 6.4)}</g></g></g></g>`;
      const arms = { wave: 'M0 0L13 -15L9 -38', point: 'M0 0L27 -7', hold: 'M-2 3L9 16L21 11', down: 'M2 0L5 14L4 27', cover: 'M-2 1L15 -7L6 -21' }, arm = (d, a) => `<g transform="translate(8 -62)"><g${a ? ` data-a="${a}"` : ''}>${limb(d, 7)}</g></g>`;
      const head = face ? `<text y="-70" font-size="36" text-anchor="middle" transform="scale(${s} 1)">${face}</text>` : both('M-8 -83a9 9 0 1 1 18 0a9 9 0 1 1 -18 0Z') + both(hat);
      const body = (kind === 1 ? `<g transform="translate(5 -68)"><g data-a="scarf"><path d="${blown}" fill="${scarf}" transform="translate(-5 68)"/></g></g>` : '') + both(coat) + (kind === 1 ? `<path d="M-9 -71Q0 -66 9 -70L10 -65Q0 -60 -10 -65Z" fill="${scarf}"/>` : '') + head;
      return `<g transform="translate(${x} ${y}) scale(${(k * s).toFixed(3)} ${k.toFixed(3)})">` + (pose === 'run'
        ? `<g data-a="bob${step}">${leg('B')}${`<g transform="translate(-6 -62)"><g data-a="swingB${step}">${limb('M0 0L-5 13L6 20', 6.4)}</g></g>`}${leg('A')}${body}<g transform="translate(5 -62)"><g data-a="swingA${step}">${limb('M0 0L-5 13L6 20', 7)}</g></g></g>`
        : limb('M-5 -36L-6 -2L0 -1.500M5 -36L6 -2L12 -1.500', 7.4) + body + arm(arms[o.arm || 'down'], o.a)) + '</g>';
    },
    /** The wind, in the end of a scarf: this goes with any figure. */
    breeze: [['scarf', { r: [-7, 9] }, 0, 620, { loop: 1, alt: 1, ease: 'ease-in-out' }]],
    /** The moves that go with figure's pose:'run': one stride of `ms`, and three runners who do not run in step. */
    strides(ms = 500) {
      return [0, 1, 2].flatMap((k) => { const t = -k * ms * 0.37, loop = { loop: 1, ease: 'linear' }, th = [-42, -18, 10, 34, 12, -24, -42], sh = [8, 14, 18, 34, 88, 70, 8];
        const half = (a) => [...a.slice(3), ...a.slice(1, 4)];
        return [['thighA' + k, { r: th }, t, ms, loop], ['thighB' + k, { r: half(th) }, t, ms, loop], ['shinA' + k, { r: sh }, t, ms, loop], ['shinB' + k, { r: half(sh) }, t, ms, loop],
          ['swingA' + k, { r: [44, 0, -52, 0, 44] }, t, ms, loop], ['swingB' + k, { r: [-52, 0, 44, 0, -52] }, t, ms, loop], ['bob' + k, { y: [0, -5, 0, -5, 0], r: [5, 4, 5, 4, 5] }, t, ms, loop]]; });
    },
    /** The moves that go with pose:'run'. */
    running: [['stride0', { o: [1, 1, 0, 0], when: [0, 0.5, 0.501, 1] }, 0, 340, { loop: 1 }], ['stride1', { o: [0, 0, 1, 1], when: [0, 0.5, 0.501, 1] }, 0, 340, { loop: 1 }]],
    /** The crew as a row of faces: theirs if they joined, otherwise three blanks. */
    faces(crew, most = 8) { const f = (crew && crew.faces) || []; return f.length ? f.slice(0, most) : [null, null, null]; },
  };

  /* ---------- making a drawing move ---------- */

  /** {x:[0,40], r:2, o:[0,1]} into keyframes. A single number holds still while the lists run. A sheet is moved in parts of itself, because it is as large as the screen it is on. */
  function frames(how, sheet) {
    const px = (v, of) => sheet ? `${+(v / of * 100).toFixed(4)}%` : `${v}px`, [w, h] = sheet || [1, 1];
    const lists = Object.keys(how).filter((k) => Array.isArray(how[k]) && k !== 'when');
    const n = Math.max(2, ...lists.map((k) => how[k].length));
    const at = (k, i, d) => { const v = how[k]; return v == null ? d : Array.isArray(v) ? v[Math.min(i, v.length - 1)] : v; };
    const shifts = ['x', 'y', 'r', 's', 'sx', 'sy'].some((k) => how[k] != null);
    return Array.from({ length: n }, (_, i) => {
      const f = {}, s = at('s', i, 1);
      if (shifts) f.transform = `translate(${px(at('x', i, 0), w)},${px(at('y', i, 0), h)}) rotate(${at('r', i, 0)}deg) scale(${at('sx', i, s)},${at('sy', i, s)})`;
      if (how.o != null) f.opacity = at('o', i, 1);
      if (how.dash != null) f.strokeDashoffset = at('dash', i, 0);
      if (how.when) f.offset = how.when[i];
      return f;
    });
  }

  /** What a shot looks like, as markup: its sheets, back to front. */
  function picture(shot, crew) {
    const pc = (v, of) => `${+(v / of * 100).toFixed(3)}%`;
    return [].concat(shot.art(crew || {})).map((s) => {
      if (typeof s === 'string') return ART.svg(1600, 900, s);
      const { a, body, x = 0, y = 0, w = 1600, h = 900, at = [800, 450] } = s;
      return ART.svg(w, h, body).replace(/^<svg viewBox="[^"]*"/, `<svg class="film-sheet"${a ? ` data-a="${a}"` : ''} data-size="${w} ${h}" viewBox="${x} ${y} ${w} ${h}" style="left:${pc(x, 1600)};top:${pc(y, 900)};width:${pc(w, 1600)};height:${pc(h, 900)};transform-origin:${pc(at[0] - x, w)} ${pc(at[1] - y, h)}"`);
    }).join('');
  }

  /**
   * Put a shot on the screen. Returns its layer and its animations, already
   * running — or, given `hold`, stopped at that many milliseconds, which is how
   * the tests look at one and how it is shown to someone who has asked for
   * less movement.
   */
  function mount(root, shot, crew, { hold = null, moves = shot.moves } = {}) {
    const layer = document.createElement('div');
    layer.className = 'film-shot';
    layer.innerHTML = picture(shot, crew);
    root.appendChild(layer);
    return { layer, anims: animate(layer, moves || [], hold) };
  }
  function animate(layer, moves, hold) {
    const anims = [];
    moves.forEach(([name, how, from = 0, long = 1000, o = {}]) => {
      layer.querySelectorAll(`[data-a~="${name}"]`).forEach((el) => {
        const a = el.animate(frames(how, el.dataset.size && el.dataset.size.split(' ').map(Number)), {
          delay: from, duration: long, fill: 'both', easing: o.ease || 'linear',
          iterations: o.loop ? Infinity : (o.times || 1), direction: o.alt ? 'alternate' : 'normal',
        });
        a.forever = !!o.loop;
        if (hold != null) { a.pause(); a.currentTime = hold; }
        anims.push(a);
      });
    });
    return anims;
  }

  /* ---------- running a film ---------- */
  const FADE = 800;

  /**
   * Play a story's ending. `over`: what is in `root` is the room it begins in, and
   * is let go gently. `on` is what the page lends it: say(line), sound(kind,
   * name, how), fx(mode), vfx(name), music(). done(seen) is called once, when the
   * last shot has had its time or when somebody has had enough of it.
   */
  function run(id, { root, crew = {}, calm = false, over: room = false, on = {}, done = () => {} }) {
    const film = FILMS[id]; if (!film) return null;
    const timers = [], after = (ms, fn) => timers.push(setTimeout(fn, ms));
    const call = (name, ...a) => { try { if (on[name]) on[name](...a); } catch (e) { /* the picture goes on without it */ } };
    let current = null, over = false;
    const before = room && !calm ? [...root.children] : [];       // the room it begins over, until it has
    if (!before.length) root.innerHTML = '';
    /** What is under a picture goes when the picture is all there, and not before: a clock would not know, on a computer that has its hands full. */
    const comeIn = (el, how, gone) => { const a = el.animate([{ opacity: 0 }, { opacity: 1 }], how), go = () => gone.forEach((e) => e.remove()); a.onfinish = go; after(how.duration + 4000, go); };

    function show(i, settled) {
      const shot = film.shots[i], was = current;
      current = mount(root, shot, crew, { hold: calm ? shot.ms * (shot.key == null ? 0.75 : shot.key) : null });
      if (settled && !calm) current.anims.forEach((a) => { if (!a.forever) a.finish(); });
      if (settled) before.forEach((e) => e.remove());
      else if (!i && before.length) comeIn(current.layer, { duration: FADE / 2, easing: 'linear' }, before);
      if (was && !settled) comeIn(current.layer, { duration: shot.cut ? 90 : FADE, easing: 'ease' }, [was.layer]);
      else if (was) was.layer.remove();
      call('fx', calm ? 'none' : (shot.fx || 'none'));
    }
    function finish(seen) {
      if (over) return; over = true;
      const last = film.shots[film.shots.length - 1];
      done(seen);
      // somebody may still be looking
      if (last.late) after(last.late[0], () => animate(current.layer, last.late[1], calm ? 1e7 : null));
    }

    let t = 0;
    film.shots.forEach((shot, i) => {
      const from = t; t += shot.ms;
      if (i) after(from, () => show(i)); else show(0);
      (shot.say || []).forEach(([w, line]) => after(from + w, () => call('say', line)));
      (shot.cues || []).forEach(([w, kind, name, how]) => after(from + w, () => call('sound', kind, name, how)));
      (shot.vfx || []).forEach(([w, name]) => after(from + w, () => call('vfx', name)));
    });
    after(film.theme || 0, () => call('music'));
    after(t, () => finish(true));

    return {
      ms: t,
      skip() {
        if (over) return;
        timers.splice(0).forEach(clearTimeout);
        show(film.shots.length - 1, true);
        call('say', ''); call('music');
        finish(false);
      },
    };
  }

  const ENDING = {
    films: FILMS, run, mount, picture, kit: KIT,
    has: (id) => !!FILMS[id],
    length: (id) => FILMS[id].shots.reduce((n, s) => n + s.ms, 0),
  };
  global.ENDING = ENDING;
  global.registerEnding = registerEnding;
})(typeof globalThis !== 'undefined' ? globalThis : this);
