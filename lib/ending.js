/* ============================================================
   ENDINGS — the last half minute of a story.

   For three quarters of an hour these stories describe something and never
   show it. The ending shows it, once, from a distance, as you leave.

   A film is a few drawn shots, played on the same stage the rooms were played
   on, so it has the same weather, the same lettering and the same size on
   every screen. It lives in endings/<story>.js and is only fetched when the
   crew reaches the last room: nobody waits for an ending at the beginning.

     registerEnding({ id, theme, shots:[ {
       ms,              how long it holds the screen
       art(crew),       the drawing, 1600x900, as an SVG body. Anything that
                        moves carries data-a="name" and is drawn around 0,0
                        inside a group that puts it where it belongs
       moves:[[name, how, from, long, {ease,loop,alt}]],
                        `how` is x, y, r(otate), s(cale), o(pacity) or dash:
                        a number, or a list of them spread over the time
       say:[[when, line]],
       cues:[[when, 'play'|'open'|'it', name, {at,far…}]],   what is heard
       fx, vfx:[[when, 'flash'|'shake']],                    the stage's own weather
       key,             0-1: the moment that stands for the shot when it may not move
       late:[after, moves]                                   on the last shot only
     } ] })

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
    /** Rain, or anything else that falls in lines. Drawn twice over, so it can fall for ever: y:[0,900]. */
    rain(n, seed, c, lean = -70, len = 54, o = {}) {
      const r = seeded(seed), one = Array.from({ length: n }, () => {
        const x = r() * 1800 - 60, y = r() * 900, k = 0.6 + r() * 0.8;
        return `M${x.toFixed(0)} ${y.toFixed(0)} l${(lean * k * len / 100).toFixed(0)} ${(len * k).toFixed(0)}`;
      }).join('');
      return `<g data-a="${o.a || 'rain'}" stroke="${c}" stroke-width="${o.w || 2}" stroke-linecap="round" fill="none" opacity="${o.op || 0.4}"><path d="${one}"/><path d="${one}" transform="translate(0 -900)"/></g>`;
    },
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
        run: 'M-9 -42 L-22 -8 l-10 4 l2 6 l14 -4 L0 -28 L10 -14 L4 4 h9 L20 -18 L9 -42Z',
      }[o.pose === 'sit' || o.pose === 'run' ? o.pose : 'stand'];
      const arm = {
        wave: 'M10 -66 L22 -84 L18 -106', point: 'M10 -66 L36 -72', hold: 'M8 -62 L20 -50 L32 -56',
        down: 'M12 -66 L15 -42', run: 'M9 -64 L22 -52 L30 -62',
      }[o.arm || (o.pose === 'run' ? 'run' : 'down')];
      const head = o.face
        ? `<text y="-71" font-size="35" text-anchor="middle">${o.face}</text>`
        : `<circle cy="-84" r="10.5" fill="${f}"/>${rim ? `<path d="M${3 * side} -94 a10.5 10.5 0 0 ${side > 0 ? 1 : 0} ${6 * side} 16" fill="none" stroke="${rim}" stroke-width="2" opacity=".8"/>` : ''}`;
      const coat = 'M-13 -68 Q0 -78 13 -68 L16 -36 Q0 -31 -16 -36Z';
      // the light catches one edge of them: the same shape in the light's colour, a hair to that side, behind
      const edge = rim ? `<path d="${legs}${coat}" fill="${rim}" opacity=".75" transform="translate(${(o.lit || 1) * side * 1.7} -.8)"/>` : '';
      return `<g transform="translate(${x} ${y}) scale(${k.toFixed(3)})"><g transform="scale(${side} 1)">`
        + `${edge}<path d="${legs}" fill="${f}"/><path d="${coat}" fill="${f}"/>`
        + `<g${o.a ? ` data-a="${o.a}"` : ''}><path d="${arm}" fill="none" stroke="${f}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/></g>`
        + `</g>${head}</g>`;
    },
    /** The crew as a row of faces: theirs if they joined, otherwise three blanks. */
    faces(crew, most = 8) { const f = (crew && crew.faces) || []; return f.length ? f.slice(0, most) : [null, null, null]; },
  };

  /* ---------- making a drawing move ---------- */

  /** {x:[0,40], r:2, o:[0,1]} into keyframes. A single number holds still while the lists run. */
  function frames(how) {
    const lists = Object.keys(how).filter((k) => Array.isArray(how[k]) && k !== 'when');
    const n = Math.max(2, ...lists.map((k) => how[k].length));
    const at = (k, i, d) => { const v = how[k]; return v == null ? d : Array.isArray(v) ? v[Math.min(i, v.length - 1)] : v; };
    const shifts = ['x', 'y', 'r', 's', 'sx', 'sy'].some((k) => how[k] != null);
    return Array.from({ length: n }, (_, i) => {
      const f = {}, s = at('s', i, 1);
      if (shifts) f.transform = `translate(${at('x', i, 0)}px,${at('y', i, 0)}px) rotate(${at('r', i, 0)}deg) scale(${at('sx', i, s)},${at('sy', i, s)})`;
      if (how.o != null) f.opacity = at('o', i, 1);
      if (how.dash != null) f.strokeDashoffset = at('dash', i, 0);
      if (how.when) f.offset = how.when[i];
      return f;
    });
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
    layer.innerHTML = ART.svg(1600, 900, shot.art(crew || {}));
    root.appendChild(layer);
    return { layer, anims: animate(layer, moves || [], hold) };
  }
  function animate(layer, moves, hold) {
    const anims = [];
    moves.forEach(([name, how, from = 0, long = 1000, o = {}]) => {
      layer.querySelectorAll(`[data-a~="${name}"]`).forEach((el) => {
        const a = el.animate(frames(how), {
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
   * Play a story's ending. `on` is what the page lends it: say(line), sound(kind,
   * name, how), fx(mode), vfx(name), music(). done(seen) is called once, when the
   * last shot has had its time or when somebody has had enough of it.
   */
  function run(id, { root, crew = {}, calm = false, on = {}, done = () => {} }) {
    const film = FILMS[id]; if (!film) return null;
    const timers = [], after = (ms, fn) => timers.push(setTimeout(fn, ms));
    const call = (name, ...a) => { try { if (on[name]) on[name](...a); } catch (e) { /* the picture goes on without it */ } };
    let current = null, over = false;
    root.innerHTML = '';

    function show(i, settled) {
      const shot = film.shots[i], was = current;
      current = mount(root, shot, crew, { hold: calm ? shot.ms * (shot.key == null ? 0.75 : shot.key) : null });
      if (settled && !calm) current.anims.forEach((a) => { if (!a.forever) a.finish(); });
      if (was && !settled) {
        current.layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: shot.cut ? 90 : FADE, easing: 'ease' });
        after(FADE + 60, () => was.layer.remove());
      } else if (was) was.layer.remove();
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
    films: FILMS, run, mount, kit: KIT,
    has: (id) => !!FILMS[id],
    length: (id) => FILMS[id].shots.reduce((n, s) => n + s.ms, 0),
  };
  global.ENDING = ENDING;
  global.registerEnding = registerEnding;
})(typeof globalThis !== 'undefined' ? globalThis : this);
