/* ============================================================
   SOUND — everything you can hear, made on the spot.

   There is no audio file in this game and there does not need to be: a gull is
   two falling notes, a door is a saw-tooth dragged across three resonances, a
   room is a second or two of noise dying away. All of it is made in the
   browser when it is wanted, so it costs a visitor nothing to download and is
   never quite the same twice.

   Four layers, and it matters which is which:

     beds    what never stops: sea, wind, rain, the rails. A room is a mix.
     world   what happens now and then: a gull, a dripping pipe, a chain. Each
             stands somewhere — left or right of you, near or far.
     hands   what you did: a wheel turning, a drawer coming open. Always at
             your elbow, and the only layer a phone plays unless it is asked.
     echo    the room itself. Every place has its own, and everything that
             happens in the place is heard through it. The shared screen only.

   There is no music while a game is being played, on purpose. There is some at
   either end of one: a tune for getting away, which is in here, and the front
   page's, which is in lib/overture.js and is made of the same things (`kit`).

   A scenario says what its rooms sound like (ambience, acoustics, events) and
   what each lock sounds like when it opens (puzzle.opens); the names are the
   names in here, and tests/sound.js checks that every one of them exists.
   ============================================================ */
(function (global) {
  'use strict';

  let ctx = null, out = null, beds = null, world = null, hands = null, echoIn = null;
  let noise = null;                 // four seconds of it, the two ears unrelated
  let phone = false, mode = 'all';  // all | locks | off
  let story = 'eldermoor';
  let rand = Math.random;
  const rnd = (a, b) => a + rand() * (b - a);
  const some = (a, b) => Math.floor(rnd(a, b + 1));
  const vary = (x, by = 0.08) => x * rnd(1 - by, 1 + by);
  const clamp = (x, a = -1, b = 1) => Math.max(a, Math.min(b, x));

  /* ---------- switching it on ---------- */

  /**
   * Has to be called from inside a tap or a click: a browser will not start
   * sound at any other time. Safe to call again, which wakes it if it slept.
   */
  function start(on) {
    if (ctx) { wake(); return true; }
    try {
      ctx = on || new (global.AudioContext || global.webkitAudioContext)();
      // Several things can land at once; this is what stops them tearing.
      const lid = ctx.createDynamicsCompressor();
      lid.threshold.value = -9; lid.knee.value = 9; lid.ratio.value = 9; lid.attack.value = 0.004; lid.release.value = 0.22;
      const trim = ctx.createGain(); trim.gain.value = 0.78;      // a compressor makes itself up louder than it went in
      out = ctx.createGain(); out.gain.value = mode === 'off' ? 0 : 0.9;
      out.connect(lid); lid.connect(trim); trim.connect(ctx.destination);
      beds = ctx.createGain(); world = ctx.createGain(); hands = ctx.createGain();
      [beds, world, hands].forEach(b => b.connect(out));
      noise = buffer(4, 2, () => rand() * 2 - 1);
      if (!on) wake();
      layers(0);
      return true;
    } catch (e) { ctx = null; return false; }
  }
  /** A browser that is not ready to be woken says no, and that is all right: the next tap asks again. */
  function wake() { if (ctx.state === 'suspended') { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } }
  /** A buffer filled sample by sample: fill(time, channel, index). */
  function buffer(seconds, channels, fill) {
    const n = Math.ceil(seconds * ctx.sampleRate), b = ctx.createBuffer(channels, n, ctx.sampleRate);
    for (let c = 0; c < channels; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = fill(i / ctx.sampleRate, c, i); }
    return b;
  }
  const on = () => !!ctx && mode !== 'off';
  /** Is this device playing the room, or only what is in your hands? */
  const full = () => on() && mode === 'all';
  function layers(ease = 0.4) {
    if (!ctx) return;
    const t = ctx.currentTime, set = (g, v) => ease ? g.gain.setTargetAtTime(v, t, ease) : (g.gain.value = v);
    set(beds, mode === 'all' ? duck.beds : 0); set(world, mode === 'all' ? duck.world : 0);
  }
  const duck = { beds: 1, world: 1 };

  /* ============================================================
     WHERE A SOUND STANDS
     ============================================================ */

  /**
   * One sound, standing somewhere. `at` runs from -1, hard left, to 1, hard
   * right, and it can walk (`to`, over `over` seconds). `far` is 0 at your
   * elbow and 1 out of sight: distance takes the top off a sound, makes it
   * quieter, and leaves more of the room in it than of the thing.
   */
  function stand({ at = 0, to = null, over = 1.6, far = 0, gain = 1, bus = world, wait = 0, wet = 1 } = {}) {
    const g = ctx.createGain(), air = ctx.createBiquadFilter(), t = ctx.currentTime + 0.02 + wait;
    g.gain.value = gain * (1 - 0.68 * far);
    air.type = 'lowpass'; air.frequency.value = 17000 * Math.pow(0.1, far);
    g.connect(air);
    let end = air;
    if (ctx.createStereoPanner) {
      end = ctx.createStereoPanner(); air.connect(end);
      end.pan.setValueAtTime(clamp(at), t);
      if (to != null) end.pan.linearRampToValueAtTime(clamp(to), t + over);
    }
    end.connect(bus);
    let send = null;
    if (echoIn && wet) { send = ctx.createGain(); send.gain.value = (0.28 + 0.72 * far) * wet; end.connect(send); send.connect(echoIn); }
    const v = { in: g, t, busy: 0 };
    // when the last part of it has finished, take the whole thing apart
    v.done = () => { if (--v.busy === 0) { try { g.disconnect(); end.disconnect(); if (send) send.disconnect(); } catch (e) { /* already gone */ } } };
    return v;
  }

  /* ============================================================
     WHAT SOUNDS ARE MADE OF
     ============================================================ */

  /**
   * Up in `a` seconds, and away to nothing by `dur`. Shut before it is opened:
   * a gain left at 1 lets one full-volume sample through ahead of its own
   * fade, which is a click, and loudest on the smallest sounds.
   */
  function shape(param, t, a, dur, g) {
    param.value = 0.0001; param.setValueAtTime(0.0001, t);
    param.exponentialRampToValueAtTime(Math.max(g, 0.0002), t + a);
    param.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, a + 0.01));
  }
  function run(v, src, t, dur) { v.busy++; src.onended = v.done; src.start(t); src.stop(t + dur + 0.05); }

  /** Air: noise through a filter that can move. Sea, steam, cloth, breath, the click of anything small. */
  function air(v, w, { dur = 0.2, a = 0.004, type = 'lowpass', f = 1000, to = null, back = null, q = 0.7, g = 0.1 }) {
    const t = v.t + w, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), e = ctx.createGain();
    s.buffer = noise; s.loop = true; fl.type = type; fl.Q.value = q;
    fl.frequency.setValueAtTime(f, t);
    if (to) fl.frequency.exponentialRampToValueAtTime(to, t + (back ? dur * 0.45 : dur));
    if (back) fl.frequency.exponentialRampToValueAtTime(back, t + dur);
    shape(e.gain, t, a, dur, g);
    s.connect(fl); fl.connect(e); e.connect(v.in);
    v.busy++; s.onended = v.done; s.start(t, rnd(0, 3.5)); s.stop(t + dur + 0.05);
  }
  /** A voice: one oscillator, which can slide, waver, or be muffled. */
  function voice(v, w, { dur = 0.3, a = 0.012, type = 'sine', f = 440, to = null, g = 0.1, lp = 0, wob = 0, rate = 5 }) {
    const t = v.t + w, o = ctx.createOscillator(), e = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    if (wob) { const l = ctx.createOscillator(), d = ctx.createGain(); l.frequency.value = rate; d.gain.value = f * wob; l.connect(d); d.connect(o.frequency); run(v, l, t, dur); }
    shape(e.gain, t, a, dur, g);
    if (lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); fl.connect(e); } else o.connect(e);
    e.connect(v.in); run(v, o, t, dur);
  }
  /**
   * Something struck. What a thing is made of is which overtones it rings with
   * and how fast each one dies: wood is dead almost at once, a bell is not.
   */
  const STUFF = {
    wood:  [[1, 1, 1], [2.57, 0.5, 0.5], [4.9, 0.22, 0.3]],
    iron:  [[1, 1, 1], [2.76, 0.6, 0.7], [5.4, 0.34, 0.45], [8.93, 0.16, 0.25]],
    steel: [[1, 0.8, 1], [1.58, 0.6, 0.8], [2.92, 0.5, 0.55], [4.37, 0.3, 0.35]],
    glass: [[1, 1, 1], [2.32, 0.5, 0.6], [4.25, 0.24, 0.35]],
    bell:  [[0.5, 0.5, 1.2], [1, 1, 1], [1.19, 0.55, 0.8], [1.5, 0.3, 0.6], [2, 0.5, 0.5], [2.74, 0.24, 0.3]],
    stone: [[1, 1, 1], [1.83, 0.5, 0.6]],
  };
  function hit(v, w, stuff, f, dur, g) {
    STUFF[stuff].forEach(([r, amp, life]) => voice(v, w, { f: f * r, dur: Math.max(0.012, dur * life), a: 0.0015, g: g * amp * 0.62 }));
  }
  /** The tick of something small and hard: contact first, then what it is made of. */
  function tick(v, w, stuff, f, dur, g) { air(v, w, { dur: 0.007, a: 0.001, type: 'highpass', f: 2600, g: g * 1.1 }); hit(v, w, stuff, f, dur, g); }
  /**
   * Something dragged, turned or bent: it sticks and slips, many times a
   * second, and what you hear is that ringing in the thing's own resonances.
   * Slow and low is a ship's timber; quick and high is a gate.
   */
  function rub(v, w, { dur = 1, rate = [30, 60], res = [420, 980, 1800], q = 7, g = 0.05 }) {
    const t = v.t + w, o = ctx.createOscillator(), e = ctx.createGain(), n = 7;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(rnd(rate[0], rate[1]), t);
    for (let i = 1; i <= n; i++) o.frequency.linearRampToValueAtTime(rnd(rate[0], rate[1]), t + dur * i / n);
    e.gain.value = 0.0001; e.gain.setValueAtTime(0.0001, t);
    for (let i = 1; i < n; i++) e.gain.linearRampToValueAtTime(g * rnd(0.45, 1) * Math.sin(Math.PI * i / n), t + dur * i / n);
    e.gain.linearRampToValueAtTime(0.0001, t + dur);
    res.forEach((f, i) => { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = vary(f, 0.06); b.Q.value = q; const k = ctx.createGain(); k.gain.value = 2.4 / (1 + i * 0.8); o.connect(b); b.connect(k); k.connect(e); });
    e.connect(v.in); run(v, o, t, dur);
  }
  /** Several of something, unevenly: each(when, i, n). */
  function several(n, gap, each) { let w = 0; for (let i = 0; i < n; i++) { each(w, i, n); w += Array.isArray(gap) ? rnd(gap[0], gap[1]) : gap; } return w; }
  const bubble = (v, w, f, g) => voice(v, w, { f, to: f * rnd(1.35, 1.8), dur: rnd(0.05, 0.09), a: 0.004, g });

  /* ============================================================
     THINGS THAT HAPPEN
     Every one of these is written to come out different each time: how many,
     how far apart, how high.
     ============================================================ */
  const THINGS = {
    /* the sea and the shore */
    gull(v) { const f = vary(1300, 0.16); several(some(1, 4), [0.27, 0.42], (w, i) => voice(v, w, { type: 'triangle', f: f * (1 - i * 0.03), to: f * 0.64, dur: 0.24, a: 0.03, g: 0.036 })); },
    wave(v) { const d = rnd(2.4, 3.8); air(v, 0, { dur: d, a: d * 0.36, f: 240, to: 760, back: 210, g: 0.1 }); air(v, d * 0.3, { dur: d * 0.7, a: 0.5, type: 'bandpass', f: 2400, to: 1300, q: 0.5, g: 0.022 }); },
    rigging(v) { const f = vary(2100, 0.15); several(some(3, 7), [0.14, 0.5], (w) => hit(v, w, 'steel', vary(f, 0.03), 0.26, rnd(0.01, 0.022))); },
    timber(v) { rub(v, 0, { dur: rnd(1.4, 2.4), rate: [17, 30], res: [150, 330, 690], q: 6, g: 0.1 }); },
    buoy(v) { hit(v, 0, 'bell', 420, 3, 0.05); hit(v, rnd(0.7, 1.2), 'bell', 420, 2.6, 0.026); },
    pebbles(v) { several(some(4, 9), [0.04, 0.2], (w) => hit(v, w, 'stone', rnd(1500, 3600), rnd(0.02, 0.045), rnd(0.01, 0.03))); },
    logs(v) { several(some(1, 3), [0.22, 0.6], (w) => { hit(v, w, 'wood', rnd(125, 185), 0.2, rnd(0.07, 0.12)); air(v, w, { dur: 0.05, f: 500, g: 0.04 }); }); },
    rope(v) { rub(v, 0, { dur: rnd(0.8, 1.5), rate: [13, 26], res: [260, 610, 1250], q: 5, g: 0.075 }); },
    splash(v) { air(v, 0, { dur: 0.55, a: 0.02, f: 2200, to: 420, g: 0.09 }); several(some(3, 6), [0.06, 0.16], (w) => bubble(v, 0.2 + w, rnd(260, 620), 0.025)); },
    shiphorn(v) { [98, 147.5].forEach(f => voice(v, 0, { type: 'sawtooth', f, dur: 2.6, a: 0.35, lp: 520, g: 0.055 })); },

    /* weather */
    gust(v) { const d = rnd(3, 5); air(v, 0, { dur: d, a: d * 0.4, type: 'bandpass', f: 260, to: 760, back: 300, q: 1.6, g: 0.13 }); air(v, 0.3, { dur: d * 0.8, a: d * 0.35, type: 'bandpass', f: vary(900), to: vary(1300), back: 850, q: 14, g: 0.05 }); },
    snowhiss(v) { const d = rnd(1.4, 2.6); air(v, 0, { dur: d, a: d * 0.45, type: 'highpass', f: 3600, g: 0.026 }); },
    thunder(v) {
      const near = rand() < 0.35;
      if (near) air(v, 0, { dur: 0.3, a: 0.004, type: 'bandpass', f: 1400, to: 300, q: 0.4, g: 0.12 });
      several(some(4, 7), [0.25, 0.75], (w, i) => air(v, 0.05 + w, { dur: rnd(1.2, 2.4), a: 0.09, type: 'bandpass', f: rnd(190, 460), to: 130, q: 0.5, g: rnd(0.12, 0.26) * (1 - i * 0.09) }));
      voice(v, 0.05, { f: 46, to: 34, dur: 2.2, a: 0.05, g: 0.05 });
    },
    /** The one that is right overhead: it tears, and then it falls on you. */
    clap(v) {
      several(some(6, 9), [0.004, 0.026], (w) => air(v, w, { dur: rnd(0.03, 0.09), a: 0.001, type: 'highpass', f: rnd(900, 2000), g: rnd(0.06, 0.13) }));
      air(v, 0.02, { dur: 0.75, a: 0.003, type: 'bandpass', f: 950, to: 140, q: 0.4, g: 0.3 }); hit(v, 0.02, 'wood', 54, 0.6, 0.2);
      several(some(3, 5), [0.3, 0.7], (w, i) => air(v, 0.3 + w, { dur: rnd(1.4, 2.4), a: 0.14, type: 'bandpass', f: rnd(170, 380), to: 110, q: 0.5, g: rnd(0.14, 0.24) * (1 - i * 0.14) }));
    },
    drip(v) { several(some(1, 3), [0.3, 0.9], (w) => { const f = rnd(720, 1350); voice(v, w, { f, to: f * 1.7, dur: 0.07, a: 0.002, g: 0.06 }); voice(v, w + 0.012, { f: f * 0.5, to: f * 0.8, dur: 0.05, a: 0.002, g: 0.02 }); }); },
    gurgle(v) { several(some(7, 13), [0.05, 0.17], (w) => bubble(v, w, rnd(230, 640), rnd(0.02, 0.045))); },
    bubble(v) { several(some(8, 15), [0.07, 0.15], (w) => bubble(v, w, rnd(420, 980), rnd(0.012, 0.026))); },
    cloth(v) { several(some(3, 6), [0.1, 0.32], (w) => air(v, w, { dur: rnd(0.08, 0.16), a: 0.01, f: 1100, to: 320, g: rnd(0.05, 0.11) })); },

    /* the green, and what lives in it */
    frog(v) { const f = vary(410, 0.12); several(some(2, 4), [0.3, 0.55], (w) => several(9, 0.026, (x) => voice(v, w + x, { type: 'triangle', f: f * (1 + x * 0.5), dur: 0.024, a: 0.003, g: 0.03 }))); },
    owl(v) { const f = vary(372, 0.05); voice(v, 0, { f, to: f * 0.96, dur: 0.3, a: 0.06, g: 0.04 }); voice(v, rnd(0.62, 0.85), { f, to: f * 0.92, dur: 0.75, a: 0.09, g: 0.045, wob: 0.012, rate: 6 }); },
    wolf(v) { const f = vary(330); voice(v, 0, { f, to: f * 1.5, dur: 1.2, a: 0.3, g: 0.026 }); voice(v, 0.85, { f: f * 1.5, to: f * 0.92, dur: 1.9, a: 0.3, g: 0.028, wob: 0.01, rate: 5 }); },
    twig(v) { air(v, 0, { dur: 0.03, a: 0.001, type: 'highpass', f: 1400, g: 0.16 }); hit(v, 0.004, 'wood', 820, 0.05, 0.07); air(v, 0.09, { dur: rnd(0.3, 0.6), a: 0.1, type: 'bandpass', f: 3000, q: 0.8, g: 0.03 }); },
    leaves(v) { const d = rnd(0.6, 1.3); air(v, 0, { dur: d, a: d * 0.4, type: 'bandpass', f: rnd(2400, 3800), q: 0.8, g: 0.04 }); },
    wings(v) { several(some(6, 11), [0.06, 0.1], (w, i, n) => air(v, w, { dur: 0.06, a: 0.015, type: 'bandpass', f: 760, q: 0.9, g: 0.09 * (1 - i / n) })); },

    /* wood, and houses */
    creak(v) { rub(v, 0, { dur: rnd(0.5, 1.2), rate: [28, 64], g: 0.055 }); },
    shutter(v) { several(some(1, 3), [0.24, 0.6], (w) => { hit(v, w, 'wood', rnd(170, 230), 0.12, 0.1); air(v, w, { dur: 0.03, f: 1600, g: 0.06 }); }); },
    rattle(v) { const f = rnd(700, 1300); several(some(5, 9), [0.04, 0.075], (w, i) => tick(v, w, 'wood', vary(f), 0.03, 0.032 * (1 - i * 0.07))); },
    paper(v) { several(some(2, 5), [0.07, 0.2], (w) => air(v, w, { dur: rnd(0.05, 0.11), a: 0.012, type: 'bandpass', f: rnd(3400, 5200), q: 0.6, g: 0.045 })); },
    mouse(v) { several(2, [0.5, 0.9], (w) => several(some(5, 9), [0.03, 0.06], (x) => air(v, w + x, { dur: 0.01, a: 0.001, type: 'highpass', f: 3800, g: 0.035 }))); },
    trunk(v) { hit(v, 0, 'wood', rnd(84, 110), 0.24, 0.14); air(v, 0.02, { dur: 0.3, a: 0.06, type: 'bandpass', f: 520, q: 0.8, g: 0.05 }); },
    logshift(v) { hit(v, 0, 'wood', 118, 0.16, 0.09); air(v, 0, { dur: 0.4, f: 420, g: 0.05 }); several(some(4, 8), [0.02, 0.16], (w) => air(v, 0.08 + w, { dur: rnd(0.008, 0.03), a: 0.001, type: 'highpass', f: 1800, g: rnd(0.04, 0.1) })); },
    knock(v) { several(3, 0.72, (w) => { hit(v, w, 'wood', 94, 0.22, 0.3); air(v, w, { dur: 0.05, f: 420, g: 0.16 }); }); },

    /* metal */
    clank(v) { hit(v, 0, 'iron', rnd(165, 250), rnd(0.4, 0.8), 0.085); air(v, 0, { dur: 0.05, type: 'bandpass', f: 900, g: 0.08 }); if (rand() < 0.4) hit(v, rnd(0.12, 0.3), 'iron', rnd(180, 260), 0.4, 0.035); },
    tinping(v) { several(some(1, 3), [0.3, 1.1], (w) => hit(v, w, 'steel', rnd(880, 1500), rnd(0.3, 0.7), rnd(0.012, 0.028))); },
    chain(v) { several(some(6, 12), [0.035, 0.12], (w) => hit(v, w, 'steel', rnd(1150, 2300), 0.08, rnd(0.012, 0.03))); },
    links(v) { several(some(5, 7), [0.34, 0.5], (w) => { hit(v, w, 'steel', rnd(1000, 1500), 0.12, 0.03); hit(v, w + 0.05, 'steel', rnd(1500, 2200), 0.07, 0.018); }); },
    gate(v) { rub(v, 0, { dur: rnd(0.9, 1.6), rate: [46, 105], res: [820, 1900, 3100], q: 10, g: 0.04 }); },
    lantern(v) { const r = [2, 1.1].map(k => ({ dur: 0.3, rate: [90 * k, 130 * k], res: [1700, 2700], q: 14, g: 0.022 })); rub(v, 0, r[0]); rub(v, rnd(0.6, 0.8), r[1]); },
    flagline(v) { const f = vary(760); several(some(5, 10), [0.13, 0.21], (w) => hit(v, w, 'steel', vary(f, 0.02), 0.13, rnd(0.012, 0.026))); },
    guywire(v) { const f = vary(83, 0.06); [1, 1.013].forEach(k => voice(v, 0, { type: 'sawtooth', f: f * k, dur: rnd(2.4, 3.4), a: 0.02, lp: 520, g: 0.09 })); hit(v, 0, 'steel', f * 7, 0.5, 0.014); },
    stovetick(v) { several(some(2, 5), [0.25, 1], (w) => tick(v, w, 'steel', rnd(1900, 2700), 0.035, 0.022)); },
    gears(v) { several(some(5, 9), 0.29, (w, i) => { hit(v, w, 'iron', i % 2 ? 610 : 540, 0.05, 0.045); air(v, w, { dur: 0.02, f: 1800, g: 0.03 }); }); },
    hullgroan(v) { const d = rnd(2, 3.4); rub(v, 0, { dur: d, rate: [16, 29], res: [130, 270, 560], q: 7, g: 0.17 }); voice(v, 0.1, { f: 54, to: 45, dur: d, a: d * 0.3, g: 0.03 }); },
    icegroan(v) { const d = rnd(2.4, 3.6); voice(v, 0, { type: 'sawtooth', f: 88, to: 49, dur: d, a: 0.4, lp: 380, g: 0.12 }); rub(v, 0.2, { dur: d * 0.7, rate: [9, 19], res: [170, 390], q: 6, g: 0.12 }); THINGS.icecrack(v); },
    icecrack(v) { several(some(2, 6), [0.03, 0.24], (w) => { air(v, w, { dur: rnd(0.01, 0.03), a: 0.001, type: 'highpass', f: 2000, g: rnd(0.05, 0.13) }); hit(v, w, 'glass', rnd(2100, 3700), 0.05, 0.02); }); },

    /* glass and silver */
    glass(v) { several(some(1, 3), [0.09, 0.4], (w) => hit(v, w, 'glass', rnd(1600, 2700), 0.4, rnd(0.012, 0.024))); },
    cutlery(v) { several(some(8, 15), [0.02, 0.1], (w) => hit(v, w, rand() < 0.4 ? 'glass' : 'steel', rnd(2300, 5000), 0.07, rnd(0.005, 0.013))); },
    bell(v) { hit(v, 0, 'bell', 660, 1.9, 0.05); },
    churchbell(v) { several(some(1, 3), 2.1, (w) => hit(v, w, 'bell', 232, 3.4, 0.09)); },

    /* wires and machines */
    crackle(v) { several(some(2, 5), [0.08, 0.6], (w) => air(v, w, { dur: rnd(0.02, 0.08), a: 0.002, type: 'highpass', f: rnd(2100, 3200), g: rnd(0.045, 0.1) })); },
    buzz(v) { several(some(2, 4), [0.12, 0.5], (w) => voice(v, w, { type: 'sawtooth', f: 120, dur: rnd(0.07, 0.4), a: 0.004, lp: 1500, g: 0.035 })); },
    relay(v) { several(some(1, 3), [0.12, 0.4], (w) => { tick(v, w, 'steel', 1500, 0.025, 0.045); tick(v, w + rnd(0.03, 0.06), 'steel', 1200, 0.02, 0.03); }); },
    ping(v) { const f = [784, 880, 988][some(0, 2)]; voice(v, 0, { f, dur: 0.5, g: 0.05 }); voice(v, 0.55, { f, dur: 0.35, g: 0.022 }); },
    servo(v) { const d = rnd(0.4, 0.9); voice(v, 0, { type: 'sawtooth', f: 170, to: 330, dur: d, a: 0.05, lp: 950, g: 0.03 }); voice(v, d * 0.8, { type: 'sawtooth', f: 330, to: 150, dur: 0.3, a: 0.03, lp: 800, g: 0.024 }); tick(v, d + 0.22, 'steel', 900, 0.04, 0.04); },
    whistler(v) { voice(v, 0, { f: vary(3300), to: 480, dur: rnd(0.8, 1.4), a: 0.08, g: 0.017 }); air(v, 0, { dur: 1, a: 0.3, type: 'highpass', f: 2600, g: 0.012 }); },
    hiss(v) { const d = rnd(0.8, 2); air(v, 0, { dur: d, a: 0.05, type: 'highpass', f: rnd(2600, 3800), g: 0.045 }); },
    steam(v) { const d = rnd(1, 2); air(v, 0, { dur: d, a: 0.04, type: 'bandpass', f: 3200, to: 2000, q: 0.5, g: 0.1 }); },
    compressor(v) { hit(v, 0, 'iron', 70, 0.2, 0.09); [50, 100.4, 201].forEach((f, i) => voice(v, 0.05, { type: 'triangle', f, dur: 3.2, a: 0.4, g: [0.03, 0.05, 0.03][i] })); },
    arc(v) { const d = rnd(0.2, 0.55); several(Math.round(d / 0.0087), 0.0087, (w) => { if (rand() < 0.7) air(v, w, { dur: 0.006, a: 0.0008, type: 'highpass', f: 1700, g: rnd(0.03, 0.11) }); }); },
    geiger(v) { several(some(3, 8), [0.02, 0.4], (w) => air(v, w, { dur: 0.011, a: 0.001, type: 'highpass', f: 3800, g: 0.06 })); },
    plane(v) { [81, 82.3, 163].forEach((f, i) => voice(v, 0, { type: 'sawtooth', f: f * 1.03, to: f * 0.95, dur: 7.5, a: 3, lp: 430, g: i ? 0.05 : 0.07 })); },

    /* the train */
    whistle(v) { const long = rand() < 0.6 ? 1.5 : 0.8; [620, 740, 932].forEach((f, i) => voice(v, 0, { type: 'triangle', f, to: f * 0.955, dur: long, a: 0.09, g: [0.026, 0.02, 0.012][i] })); air(v, 0, { dur: long, a: 0.1, type: 'bandpass', f: 1500, q: 1, g: 0.008 }); },
    platform(v) { air(v, 0, { dur: 1.7, a: 0.7, type: 'bandpass', f: 420, to: 1500, back: 380, q: 0.7, g: 0.13 }); air(v, 0.2, { dur: 1.3, a: 0.5, f: 150, g: 0.1 }); },
    shovel(v) { air(v, 0, { dur: 0.24, a: 0.05, type: 'bandpass', f: 2300, to: 1500, q: 1, g: 0.07 }); several(some(6, 11), [0.015, 0.06], (w) => hit(v, 0.4 + w, 'stone', rnd(700, 1900), 0.035, 0.035)); },
    firedoor(v) { hit(v, 0, 'iron', 138, 0.5, 0.1); air(v, 0.05, { dur: 1.5, a: 0.18, f: 420, to: 260, g: 0.16 }); },
    brakes(v) { voice(v, 0, { type: 'triangle', f: 2350, to: 1900, dur: 1.4, a: 0.5, g: 0.012, wob: 0.006, rate: 9 }); air(v, 0, { dur: 1.6, a: 0.4, type: 'highpass', f: 3000, g: 0.02 }); several(3, 0.16, (w) => hit(v, 1.5 + w, 'iron', 120, 0.25, 0.07)); },

    /* what the story lines say */
    punch(v) { [0, 0.075].forEach((w, i) => { tick(v, w, 'steel', i ? 1500 : 2050, 0.07, 0.17); }); air(v, 0.075, { dur: 0.02, type: 'bandpass', f: 1800, g: 0.1 }); },
    snowsteps(v) { several(5, 0.62, (w, i) => { air(v, w, { dur: 0.17, a: 0.03, type: 'bandpass', f: 1500, to: 800, q: 0.7, g: 0.1 * (1 - i * 0.12) }); air(v, w + 0.05, { dur: 0.1, a: 0.02, type: 'highpass', f: 3000, g: 0.04 * (1 - i * 0.12) }); }); },
    landing(v) { hit(v, 0, 'iron', 84, 0.8, 0.3); hit(v, 0.02, 'wood', 70, 0.3, 0.26); air(v, 0, { dur: 0.14, f: 500, g: 0.2 }); several(4, [0.05, 0.12], (w) => tick(v, 0.5 + w, 'steel', rnd(1500, 2100), 0.08, 0.05)); },
    airlid(v) { air(v, 0, { dur: 0.9, a: 0.2, type: 'highpass', f: 2400, g: 0.05 }); hit(v, 0.85, 'iron', 130, 0.4, 0.16); tick(v, 1.05, 'steel', 1200, 0.05, 0.08); },
    slowsong(v) { [262, 330, 220, 392, 294].forEach((f, i) => voice(v, i * 0.62, { type: 'triangle', f, to: f * 0.965, dur: 0.6, a: 0.03, lp: 1500, g: 0.06, wob: 0.02, rate: 1.6 })); air(v, 0, { dur: 3.1, a: 0.1, type: 'highpass', f: 3400, g: 0.008 }); },
    breath(v) { air(v, 0, { dur: 1.1, a: 0.5, type: 'bandpass', f: 420, to: 900, q: 1.2, g: 0.09 }); air(v, 1.35, { dur: 2.4, a: 0.35, type: 'bandpass', f: 800, to: 260, q: 1.1, g: 0.13 }); },
    birds(v) { several(some(14, 20), [0.03, 0.09], (w) => air(v, w, { dur: 0.06, a: 0.012, type: 'bandpass', f: rnd(620, 1300), q: 0.9, g: rnd(0.03, 0.09) })); several(4, [0.1, 0.3], (w) => { const f = rnd(1500, 2300); voice(v, w, { type: 'triangle', f, to: f * 0.7, dur: 0.12, a: 0.01, g: 0.02 }); }); },
    lampsout(v) { several(4, 0.52, (w, i) => { hit(v, w, 'steel', 620 - i * 70, 0.09, 0.07); voice(v, w, { type: 'sawtooth', f: 120, to: 48, dur: 0.24, a: 0.004, lp: 700, g: 0.05 }); }); },
    softdoor(v) { rub(v, 0, { dur: 0.8, rate: [24, 40], g: 0.03 }); hit(v, 0.95, 'wood', 86, 0.2, 0.16); tick(v, 1.08, 'iron', 700, 0.05, 0.05); },
    ticking(v) { several(6, 0.5, (w, i) => tick(v, w, 'wood', i % 2 ? 900 : 1100, 0.03, 0.05)); },      // and then it stops
    scrape(v) { rub(v, 0, { dur: 1.9, rate: [34, 70], res: [740, 1560, 2650], q: 9, g: 0.075 }); air(v, 0, { dur: 1.9, a: 0.7, type: 'bandpass', f: 2100, q: 2, g: 0.025 }); },
  };

  /* ============================================================
     IT
     Every one of these stories has something in it that is never shown. Each
     has a sound of its own now, which nothing else in that story makes, and
     every room it is nearer. (Crossing the room used to sound like the
     victory flares.)
     ============================================================ */
  const IT = {
    // the island: something long, dragged up wet sand, and a breath that goes on too long
    eldermoor(v) { [0, 1.15].forEach((w, i) => { air(v, w, { dur: 0.95, a: 0.3, type: 'bandpass', f: 380, to: 760, q: 1, g: 0.16 }); rub(v, w, { dur: 0.9, rate: [11, 22], res: [170, 390], q: 4, g: 0.11 }); hit(v, w + 0.8, 'stone', 74, 0.18, i ? 0.12 : 0.16); }); within(v, 2.1, 'breath'); },
    // the ship: four claws, together, down the inside of the wall
    prospero(v) { several(2, 0.95, (w) => { several(4, [0.035, 0.05], (x) => tick(v, w + x, 'steel', rnd(1500, 2100), 0.09, 0.08)); rub(v, w + 0.16, { dur: 0.72, rate: [48, 96], res: [880, 1720, 2900], q: 10, g: 0.07 }); }); hit(v, 2.15, 'iron', 82, 0.5, 0.14); },
    // the castle: one foot put down, and the other brought up after it
    vorstag(v) { several(3, 1.12, (w) => { hit(v, w, 'wood', 76, 0.28, 0.28); air(v, w, { dur: 0.09, f: 420, g: 0.2 }); rub(v, w + 0.34, { dur: 0.5, rate: [15, 28], res: [260, 540, 1150], q: 5, g: 0.09 }); air(v, w + 0.36, { dur: 0.46, a: 0.12, type: 'bandpass', f: 640, q: 0.9, g: 0.08 }); }); },
    // the ice: a voice with no breath in it, and the floor giving a little at a time
    erebus(v) { voice(v, 0, { type: 'sawtooth', f: 112, to: 64, dur: 3, a: 0.7, lp: 330, g: 0.16, wob: 0.03, rate: 3.2 }); voice(v, 0.05, { f: 56, to: 33, dur: 3.1, a: 0.7, g: 0.15 }); let w = 0.5, gap = 0.5; for (let i = 0; i < 7; i++) { air(v, w, { dur: 0.02, a: 0.001, type: 'highpass', f: 1800, g: 0.07 + i * 0.012 }); hit(v, w, 'glass', rnd(1700, 2900), 0.06, 0.022); w += gap; gap *= 0.76; } },
    // the train: a punch closing on nothing, and somebody in no hurry
    midnight(v) { const punch = (w) => { tick(v, w, 'steel', 2050, 0.05, 0.15); tick(v, w + 0.075, 'steel', 1500, 0.07, 0.19); air(v, w + 0.075, { dur: 0.02, type: 'bandpass', f: 1800, g: 0.1 }); }; punch(0); several(3, 0.78, (w) => { hit(v, 0.7 + w, 'wood', 104, 0.13, 0.12); air(v, 0.7 + w, { dur: 0.03, f: 900, g: 0.045 }); }); punch(3.05); },
  };

  /* ============================================================
     LOCKS
     ============================================================ */

  /** What each place makes its locks out of. */
  const MADE = { eldermoor: ['steel', 1250], prospero: ['steel', 2300], vorstag: ['iron', 760], erebus: ['steel', 980], midnight: ['steel', 1650] };
  /**
   * Your hand on a lock. `i` is where a wheel or a slide has got to, which
   * lifts it very slightly — enough to feel it move, not enough to read.
   */
  const HANDS = {
    wheel(v, m, f, x) { tick(v, 0, m, f * (1 + 0.012 * (x.i || 0)), 0.03, 0.07); tick(v, 0.026, m, f * 0.8, 0.022, 0.045); },
    lever(v, m, f, x) { tick(v, 0, m, f * (x.on ? 0.62 : 0.5), 0.07, 0.1); hit(v, 0.012, 'wood', x.on ? 210 : 165, 0.06, 0.1); },
    hand(v) { tick(v, 0, 'wood', 1700, 0.018, 0.075); tick(v, 0.05, 'wood', 1300, 0.014, 0.035); },
    press(v, m, f) { hit(v, 0, 'wood', 260, 0.05, 0.09); tick(v, 0.008, m, f * 0.7, 0.035, 0.06); },
    slide(v, m, f, x) { tick(v, 0, m, f * (0.5 + 0.06 * (x.i || 0)), 0.05, 0.08); hit(v, 0, 'iron', 190 + 18 * (x.i || 0), 0.09, 0.05); },
    pick(v) { air(v, 0, { dur: 0.05, a: 0.01, type: 'bandpass', f: 2400, g: 0.05 }); hit(v, 0, 'wood', 420, 0.03, 0.04); },
    place(v) { hit(v, 0, 'wood', 200, 0.07, 0.12); air(v, 0, { dur: 0.05, f: 900, g: 0.06 }); },
    turn(v) { air(v, 0, { dur: 0.14, a: 0.03, type: 'bandpass', f: 1900, to: 2600, q: 0.8, g: 0.05 }); tick(v, 0.12, 'wood', 900, 0.025, 0.05); },
    knob(v, m, f) { tick(v, 0, m, f * 1.15, 0.014, 0.05); },
    clear(v, m, f) { several(3, 0.045, (w, i) => tick(v, w, m, f * (0.8 - i * 0.1), 0.025, 0.05)); },
    sweep(v) { air(v, 0, { dur: 0.22, a: 0.05, type: 'highpass', f: 3000, g: 0.03 }); },
    // what it is made of can be said lock by lock (puzzle.feel)
    paper(v) { THINGS.paper(v); },
    glass(v) { hit(v, 0, 'glass', rnd(1500, 1900), 0.22, 0.05); air(v, 0, { dur: 0.03, f: 1500, g: 0.04 }); },
    stone(v) { air(v, 0, { dur: 0.22, a: 0.05, type: 'bandpass', f: 460, q: 0.8, g: 0.12 }); hit(v, 0.17, 'stone', 120, 0.09, 0.14); },
    water(v) { hit(v, 0, 'stone', 150, 0.06, 0.1); air(v, 0.03, { dur: 0.3, a: 0.03, f: 1500, to: 500, g: 0.06 }); bubble(v, 0.12, 420, 0.03); },
    pour(v, m, f, x) { several(7, [0.03, 0.05], (w) => bubble(v, w, rnd(240, 330) * (1 + 0.16 * (x.i || 0)), 0.032)); },
    panel(v, m, f, x) { voice(v, 0, { f: 1150 + 28 * (x.i || 0), dur: 0.055, a: 0.003, g: 0.05 }); tick(v, 0, 'steel', 1800, 0.012, 0.035); },
    till(v) { tick(v, 0, 'iron', 640, 0.05, 0.12); hit(v, 0.02, 'wood', 180, 0.06, 0.1); tick(v, 0.09, 'steel', 1300, 0.03, 0.05); },
    log(v) { hit(v, 0, 'wood', rnd(120, 150), 0.2, 0.17); air(v, 0, { dur: 0.05, f: 500, g: 0.05 }); },
    rap(v) { hit(v, 0, 'iron', 172, 0.2, 0.2); hit(v, 0, 'wood', 96, 0.14, 0.2); air(v, 0, { dur: 0.04, f: 700, g: 0.1 }); },
    burn(v, m, f, x) { air(v, 0, { dur: 0.3, a: 0.09, f: 220 + 60 * (x.i || 0), g: 0.12 + 0.02 * (x.i || 0) }); },
    leather(v) { rub(v, 0, { dur: 0.18, rate: [20, 40], res: [500, 1100], q: 4, g: 0.05 }); tick(v, 0.14, 'steel', 1500, 0.03, 0.06); },
  };

  /**
   * A lock letting go. All of these start the same way — the catch gives, and
   * something with weight in it moves — so that there is no mistaking one for
   * a wrong try; after that each is the thing it is.
   */
  const gives = (v, w = 0, k = 1) => { const [m, f] = MADE[story]; tick(v, w, m, f * 0.9, 0.05, 0.13 * k); tick(v, w + 0.055, m, f * 0.62, 0.09, 0.15 * k); hit(v, w + 0.06, 'wood', 128, 0.15, 0.15 * k); };
  const OPENS = {
    hasp(v) { gives(v); several(4, [0.06, 0.1], (w, i) => hit(v, 0.2 + w, 'steel', rnd(1500, 2100), 0.09, 0.045 - i * 0.008)); hit(v, 0.62, 'iron', 230, 0.3, 0.08); },
    lid(v) { gives(v); rub(v, 0.22, { dur: 0.95, rate: [26, 58], g: 0.07 }); hit(v, 1.22, 'wood', 124, 0.22, 0.16); },
    catch(v) { gives(v, 0, 0.8); air(v, 0.14, { dur: 0.16, a: 0.03, type: 'bandpass', f: 1700, g: 0.05 }); hit(v, 0.2, 'wood', 330, 0.06, 0.07); },
    drawer(v) { gives(v, 0, 0.7); air(v, 0.16, { dur: 0.5, a: 0.16, type: 'bandpass', f: 620, to: 900, q: 0.9, g: 0.13 }); rub(v, 0.16, { dur: 0.45, rate: [40, 80], res: [360, 820], q: 4, g: 0.05 }); hit(v, 0.66, 'wood', 138, 0.16, 0.2); },
    hinge(v) { gives(v); rub(v, 0.24, { dur: 1.2, rate: [34, 78], res: [560, 1300, 2300], q: 9, g: 0.055 }); },
    door(v) { several(3, 0.15, (w) => { hit(v, w, 'iron', 150, 0.3, 0.16); air(v, w, { dur: 0.05, f: 900, g: 0.08 }); }); rub(v, 0.55, { dur: 1.7, rate: [18, 40], res: [260, 620, 1300], q: 7, g: 0.11 }); hit(v, 2.2, 'wood', 62, 0.5, 0.3); },
    bolts(v) { several(3, 0.2, (w) => { air(v, w, { dur: 0.1, a: 0.03, type: 'bandpass', f: 1300, q: 1, g: 0.09 }); hit(v, w + 0.1, 'iron', 205, 0.24, 0.16); }); hit(v, 0.86, 'wood', 88, 0.3, 0.2); },
    gate(v) { gives(v); several(9, 0.085, (w) => hit(v, 0.25 + w, 'iron', rnd(420, 520), 0.05, 0.07)); rub(v, 0.3, { dur: 1.2, rate: [16, 34], res: [180, 420, 900], q: 6, g: 0.11 }); hit(v, 1.55, 'wood', 72, 0.45, 0.3); },
    winch(v) { hit(v, 0, 'iron', 118, 0.45, 0.26); air(v, 0, { dur: 0.06, f: 1200, g: 0.14 }); several(13, [0.05, 0.075], (w, i) => hit(v, 0.28 + w, 'iron', 470 + i * 9, 0.045, 0.06)); rub(v, 0.3, { dur: 0.9, rate: [30, 60], res: [300, 700], q: 5, g: 0.05 }); },
    chain(v) { gives(v, 0, 0.7); several(16, [0.045, 0.085], (w) => hit(v, 0.2 + w, 'steel', rnd(1050, 1900), 0.08, 0.036)); hit(v, 1.45, 'wood', 110, 0.25, 0.2); },
    stone(v) { gives(v, 0, 0.6); air(v, 0.15, { dur: 1.5, a: 0.4, type: 'bandpass', f: 300, to: 420, q: 0.8, g: 0.26 }); rub(v, 0.15, { dur: 1.4, rate: [22, 46], res: [140, 320, 720], q: 3, g: 0.12 }); hit(v, 1.6, 'stone', 56, 0.5, 0.36); },
    seal(v) { gives(v); air(v, 0.1, { dur: 1.1, a: 0.03, type: 'highpass', f: 2100, g: 0.1 }); air(v, 0.1, { dur: 0.7, a: 0.05, f: 520, g: 0.1 }); },
    airlock(v) { air(v, 0, { dur: 1.5, a: 0.05, type: 'highpass', f: 1800, g: 0.13 }); several(2, 0.3, (w) => hit(v, 0.5 + w, 'iron', 132, 0.4, 0.2)); voice(v, 1.1, { type: 'sawtooth', f: 88, to: 140, dur: 1.1, a: 0.2, lp: 480, g: 0.07 }); hit(v, 2.2, 'iron', 92, 0.5, 0.22); },
    clamps(v) { several(6, 0.19, (w, i) => { hit(v, w, 'iron', 142 - i * 5, 0.36, 0.2); air(v, w, { dur: 0.05, f: 800, g: 0.1 }); }); hit(v, 1.4, 'iron', 64, 0.7, 0.3); },
    grind(v) { hit(v, 0, 'iron', 96, 0.5, 0.24); rub(v, 0.2, { dur: 2, rate: [24, 60], res: [240, 640, 1500], q: 6, g: 0.12 }); air(v, 0.2, { dur: 2.1, a: 0.8, f: 340, g: 0.16 }); several(5, [0.05, 0.3], (w) => within(v, 0.4 + w, 'icecrack')); },
    ice(v) { gives(v); several(6, [0.02, 0.09], (w) => { air(v, 0.08 + w, { dur: 0.025, a: 0.001, type: 'highpass', f: 1700, g: 0.12 }); hit(v, 0.08 + w, 'glass', rnd(1700, 3000), 0.07, 0.035); }); air(v, 0.45, { dur: 0.9, a: 0.1, type: 'highpass', f: 2600, g: 0.05 }); },
    paper(v) { several(5, [0.09, 0.15], (w) => air(v, w, { dur: 0.13, a: 0.03, type: 'bandpass', f: rnd(2800, 4600), q: 0.6, g: 0.1 })); hit(v, 0.66, 'wood', 190, 0.08, 0.14); },
    rope(v) { rub(v, 0, { dur: 0.7, rate: [16, 34], res: [280, 660, 1300], q: 5, g: 0.13 }); hit(v, 0.6, 'wood', 132, 0.22, 0.22); rub(v, 0.75, { dur: 0.5, rate: [20, 40], res: [300, 700], q: 5, g: 0.1 }); hit(v, 1.2, 'wood', 104, 0.26, 0.24); },
    glass(v) { several(3, 0.13, (w, i) => hit(v, w, 'glass', [1480, 1760, 2090][i], 0.5, 0.06)); voice(v, 0.45, { type: 'triangle', f: 196, dur: 1.6, a: 0.3, g: 0.045 }); },
    gears(v) { gives(v, 0, 0.7); several(9, [0.07, 0.1], (w, i) => hit(v, 0.2 + w, 'iron', 480 + (i % 3) * 60, 0.05, 0.075)); hit(v, 1.05, 'iron', 98, 0.7, 0.26); },
    ticks(v) { gives(v, 0, 0.7); several(7, 0.25, (w, i) => tick(v, 0.35 + w, 'wood', i % 2 ? 880 : 1120, 0.03, 0.1)); },
    clockwork(v) { hit(v, 0, 'iron', 104, 0.6, 0.24); several(6, 0.34, (w, i) => { hit(v, 0.4 + w, 'iron', i % 2 ? 300 : 360, 0.09, 0.1); air(v, 0.4 + w, { dur: 0.03, f: 1400, g: 0.06 }); }); hit(v, 1.2, 'bell', 232, 3.2, 0.09); },
    power(v) { hit(v, 0, 'iron', 150, 0.2, 0.26); air(v, 0, { dur: 0.05, type: 'highpass', f: 1300, g: 0.18 }); voice(v, 0.12, { type: 'sawtooth', f: 46, to: 118, dur: 1.3, a: 0.5, lp: 620, g: 0.1 }); several(4, [0.1, 0.22], (w) => tick(v, 0.4 + w, 'steel', 1400, 0.02, 0.05)); },
    screen(v) { gives(v, 0, 0.6); voice(v, 0.12, { f: 2400, to: 5200, dur: 0.5, a: 0.05, g: 0.012 }); voice(v, 0.12, { type: 'sawtooth', f: 60, to: 118, dur: 0.9, a: 0.2, lp: 600, g: 0.06 }); several(3, 0.13, (w, i) => voice(v, 0.65 + w, { f: 1100 + i * 180, dur: 0.07, a: 0.004, g: 0.045 })); },
    motor(v) { gives(v, 0, 0.8); voice(v, 0.15, { type: 'sawtooth', f: 38, to: 152, dur: 2.2, a: 0.7, lp: 520, g: 0.13 }); rub(v, 0.15, { dur: 1.3, rate: [20, 60], res: [320, 760, 1500], q: 7, g: 0.07 }); },
    core(v) { air(v, 0, { dur: 1.2, a: 0.5, type: 'bandpass', f: 700, to: 240, q: 0.9, g: 0.13 }); hit(v, 0.5, 'iron', 74, 0.8, 0.26); [55, 110.6].forEach(f => voice(v, 0.7, { type: 'triangle', f, dur: 2.4, a: 0.9, g: 0.1 })); },
    engine(v) { [0, 0.42, 0.84].forEach(w => several(4, 0.075, (x) => voice(v, w + x, { type: 'square', f: 54, dur: 0.06, lp: 380, g: 0.16 }))); several(22, 0.062, (x, i) => voice(v, 1.3 + x, { type: 'square', f: 58 + Math.min(18, i * 2), dur: 0.055, lp: 420, g: 0.2 * Math.min(1, 0.4 + i * 0.1) })); air(v, 1.3, { dur: 1.5, a: 0.2, f: 260, g: 0.14 }); },
    flow(v) { gives(v, 0, 0.7); several(20, [0.04, 0.08], (w, i) => bubble(v, 0.15 + w, rnd(230, 420) * (1 + i * 0.03), 0.05)); air(v, 0.15, { dur: 1.5, a: 0.3, type: 'bandpass', f: 900, to: 1500, q: 0.6, g: 0.06 }); },
    water(v) { HANDS.water(v); several(3, 0.24, (w) => { hit(v, 0.3 + w, 'stone', 128, 0.08, 0.13); air(v, 0.32 + w, { dur: 0.35, a: 0.03, f: 1700, to: 420, g: 0.08 }); }); air(v, 1, { dur: 1.3, a: 0.35, f: 900, to: 260, g: 0.12 }); },
    valve(v) { hit(v, 0, 'iron', 98, 0.5, 0.2); air(v, 0.1, { dur: 2.2, a: 0.5, type: 'bandpass', f: 520, to: 260, q: 1.2, g: 0.2 }); },
    charge(v) { voice(v, 0, { type: 'sawtooth', f: 70, to: 420, dur: 1.5, a: 0.6, lp: 1400, g: 0.05 }); [0.2, 0.7, 1.15].forEach(w => within(v, w, 'arc')); hit(v, 1.5, 'glass', 1300, 0.5, 0.05); },
    printer(v) { air(v, 0, { dur: 0.5, a: 0.02, type: 'highpass', f: 1800, to: 4200, g: 0.1 }); [0.45, 0.95, 1.45].forEach(w => several(7, 0.052, (x) => tick(v, w + x, 'steel', rnd(1500, 1800), 0.018, 0.09))); },
    needle(v) { tick(v, 0, 'wood', 500, 0.05, 0.14); air(v, 0.05, { dur: 1.6, a: 0.1, type: 'highpass', f: 3200, g: 0.02 }); several(9, [0.08, 0.25], (w) => air(v, 0.1 + w, { dur: 0.008, a: 0.001, type: 'highpass', f: 2300, g: 0.07 })); },
    till(v) { HANDS.till(v); hit(v, 0.1, 'bell', 1560, 0.9, 0.085); air(v, 0.14, { dur: 0.3, a: 0.08, type: 'bandpass', f: 700, g: 0.12 }); hit(v, 0.44, 'wood', 150, 0.15, 0.2); several(5, [0.02, 0.05], (w) => hit(v, 0.46 + w, 'steel', rnd(3000, 4600), 0.08, 0.018)); },
    points(v) { rub(v, 0, { dur: 1.3, rate: [20, 44], res: [210, 520, 1150], q: 7, g: 0.14 }); hit(v, 1.25, 'iron', 108, 0.7, 0.3); hit(v, 1.62, 'iron', 176, 0.6, 0.09); },
    // and the five ways out
    flare(v) { air(v, 0, { dur: 0.9, a: 0.05, type: 'bandpass', f: 320, to: 2700, q: 1.6, g: 0.3 }); air(v, 0.75, { dur: 0.5, a: 0.004, f: 900, to: 200, g: 0.26 }); several(10, [0.02, 0.09], (w) => air(v, 0.85 + w, { dur: 0.02, a: 0.001, type: 'highpass', f: 2400, g: 0.05 })); },
    launch(v) { [0, 0.16].forEach(w => hit(v, w, 'iron', 88, 0.6, 0.3)); air(v, 0.25, { dur: 3.4, a: 0.5, f: 240, to: 620, back: 130, g: 0.5 }); air(v, 0.25, { dur: 2.6, a: 0.3, type: 'highpass', f: 1700, g: 0.07 }); voice(v, 0.25, { f: 58, to: 31, dur: 3, a: 0.3, g: 0.24 }); },
    strike(v) { air(v, 0, { dur: 0.35, a: 0.001, type: 'highpass', f: 900, g: 0.4 }); within(v, 0.02, 'arc'); several(5, [0.18, 0.5], (w, i) => air(v, 0.06 + w, { dur: 2, a: 0.03, f: 200 - i * 20, g: 0.42 - i * 0.06 })); voice(v, 0.03, { f: 52, to: 28, dur: 2.6, a: 0.02, g: 0.3 }); },
    fire(v) { several(6, [0.14, 0.26], (w) => { air(v, w, { dur: 0.7, a: 0.05, f: 300, to: 900, back: 200, g: 0.24 }); air(v, w + 0.05, { dur: 0.04, a: 0.001, type: 'highpass', f: 1900, g: 0.08 }); }); },
    whistle(v) { [[0, 0.5], [0.65, 0.5], [1.3, 2]].forEach(([w, d]) => { [466, 554, 698, 880].forEach((f, i) => voice(v, w, { type: 'triangle', f: f * 0.985, to: f, dur: d, a: 0.05, g: 0.055 - i * 0.008, wob: 0.004, rate: 7 })); air(v, w, { dur: d, a: 0.04, type: 'bandpass', f: 1700, q: 0.8, g: 0.05 }); }); },
  };
  /** One of the things above, as part of something bigger. */
  function within(v, w, name) { const was = v.t; v.t += w; THINGS[name](v); v.t = was; }

  /* ============================================================
     THE BEDS
     Built when a room first asks for one, and taken down again once it has
     been quiet for a while. A loop is a few seconds of samples worked out
     once, which is as cheap as sound gets.
     ============================================================ */
  const lfo = (keep, rate, depth, param) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g); g.connect(param); o.start(); keep.push(o); };
  const filt = (type, f, q) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q; return b; };
  const looped = (keep, buf, off = 0) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(0, off); keep.push(s); return s; };
  const chainUp = (...n) => { for (let i = 1; i < n.length; i++) n[i - 1].connect(n[i]); };
  const gainOf = (x) => { const g = ctx.createGain(); g.gain.value = x; return g; };
  const osc = (keep, type, f) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.start(); keep.push(o); return o; };

  const BEDS = {
    surf(to, keep) {
      const swell = gainOf(0.7), hiss = gainOf(0.1);
      chainUp(looped(keep, noise), filt('lowpass', 420), swell, to); lfo(keep, 0.08, 0.3, swell.gain);
      chainUp(looped(keep, noise, 1.7), filt('bandpass', 1700, 0.5), hiss, to); lfo(keep, 0.08, 0.075, hiss.gain);     // the part of a wave a small speaker can play
    },
    wind(to, keep) {
      const a = filt('bandpass', 600, 1.4), b = filt('bandpass', 1150, 9), thin = gainOf(0.32);
      chainUp(looped(keep, noise), a, to); lfo(keep, 0.05, 280, a.frequency);
      chainUp(looped(keep, noise, 2.1), b, thin, to); lfo(keep, 0.083, 260, b.frequency); lfo(keep, 0.031, 0.28, thin.gain);
    },
    drone(to, keep) { osc(keep, 'sine', 55).connect(to); osc(keep, 'sine', 55.8).connect(to); const h = gainOf(0.09); chainUp(osc(keep, 'triangle', 110.4), h, to); },
    hum(to, keep) { osc(keep, 'sine', 60).connect(to); chainUp(osc(keep, 'triangle', 120), gainOf(0.3), to); },
    rustle(to, keep) { const v = gainOf(0.6); chainUp(looped(keep, noise), filt('bandpass', 3400, 0.7), v, to); lfo(keep, 0.27, 0.35, v.gain); },
    rain(to, keep) {
      const v = gainOf(0.5); chainUp(looped(keep, noise), filt('highpass', 1500), filt('lowpass', 7500), v, to); lfo(keep, 0.06, 0.12, v.gain);
      looped(keep, spots(3, 90, 0.006, 0.55)).connect(to);
    },
    fire(to, keep) { chainUp(looped(keep, noise), filt('lowpass', 240), gainOf(0.9), to); looped(keep, spots(6, 9, 0.012, 1.5)).connect(to); },
    /** The joints in the rails, two by two, for as long as you are on the train. */
    rails(to, keep, live) {
      const beat = 2.35, hits = [[0, 1], [0.15, 0.8], [0.68, 0.75], [0.83, 0.6]];
      let low = 0;
      const b = buffer(beat, 2, (t, c) => {
        low += 0.02 * ((rand() * 2 - 1) - low); let s = low * 2.6;
        hits.forEach(([h, g], i) => { const x = t - h; if (x >= 0 && x < 0.2) { const side = (i < 2) === (c === 0) ? 1 : 0.62; s += side * g * (Math.sin(2 * Math.PI * (92 - 120 * x) * x) * Math.exp(-x * 34) * 1.5 + (rand() * 2 - 1) * Math.exp(-x * 160) * 0.5); } });
        return s;
      });
      const s = looped(keep, b); live.push(s.playbackRate); chainUp(s, filt('lowpass', 1500), to);
    },
    steam(to, keep, live) {
      let y = 0;
      const b = buffer(1.84, 2, (t) => { const x = t % 0.46, n = Math.floor(t / 0.46); y += 0.32 * ((rand() * 2 - 1) - y); return y * (n % 2 ? 1.5 : 2.1) * (1 - Math.exp(-x * 90)) * Math.exp(-x * 11) + Math.sin(2 * Math.PI * 58 * x) * Math.exp(-x * 26) * 0.7; });
      const s = looped(keep, b); live.push(s.playbackRate); s.connect(to);
    },
    insects(to, keep) {
      const chirp = (t, every, off, f, n) => { const x = (t + off) % every, k = Math.floor(x / 0.042); return k < n && x - k * 0.042 < 0.024 ? Math.sin(2 * Math.PI * f * t) * Math.sin(Math.PI * (x - k * 0.042) / 0.024) : 0; };
      looped(keep, buffer(6, 2, (t, c) => (c ? chirp(t, 0.75, 0.2, 4870, 3) * 0.7 + chirp(t, 1.2, 0.5, 4210, 5) * 0.3 : chirp(t, 0.6, 0, 4320, 4) + chirp(t, 1.5, 0.9, 5230, 2) * 0.5))).connect(to);
      chainUp(looped(keep, noise), filt('bandpass', 6200, 3), gainOf(0.35), to);
    },
  };
  /** A few seconds of small sharp sounds, scattered: drops, sparks. */
  function spots(seconds, perSecond, life, g) {
    const b = buffer(seconds, 2, () => 0), n = b.length;
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let k = 0; k < seconds * perSecond; k++) { const at = Math.floor(rand() * n), len = Math.floor(ctx.sampleRate * life * rnd(0.4, 1.8)), a = g * Math.pow(rand(), 3); for (let i = 0; i < len && at + i < n; i++) d[at + i] += (rand() * 2 - 1) * a * Math.exp(-6 * i / len); }
    }
    return b;
  }
  const laid = {};                 // the beds that are down now
  let mix = {}, lean = 0, dark = 0;
  /**
   * The bed is the room; the lift on top of it is the hour. Called every few
   * seconds, so the low end comes up under a team rather than arriving, and a
   * train is running a little faster by the end than it was at the start.
   */
  function bed(k = lean) {
    lean = k;
    if (!full() || ctx.currentTime < dark) return;            // the lights are out: leave the silence alone
    const t = ctx.currentTime, sq = k * k;
    const want = { ...mix };
    if (Object.keys(mix).length) { want.drone = (mix.drone || 0) + 0.038 * sq; want.hum = (mix.hum || 0) + 0.022 * sq; }
    if (want.surf) want.surf *= 1 + 0.16 * k;
    if (want.wind) want.wind *= 1 + 0.3 * k;
    for (const name of new Set([...Object.keys(want), ...Object.keys(laid)])) {
      const g = want[name] || 0;
      if (!laid[name]) {
        if (g < 0.0005 || !BEDS[name]) continue;
        const keep = [], live = [], to = gainOf(0); to.connect(beds);
        BEDS[name](to, keep, live); laid[name] = { to, keep, live, since: 0 };
      }
      const b = laid[name];
      b.to.gain.setTargetAtTime(g, t, name === 'drone' ? 4 : 2.5);
      b.live.forEach(p => p.setTargetAtTime(1 + 0.12 * k, t, 6));
      if (g) b.since = 0;
      else if (!b.since) b.since = t;
      else if (t - b.since > 14) { b.keep.forEach(n => { try { n.stop(); } catch (e) { /* never started */ } }); b.to.disconnect(); delete laid[name]; }
    }
  }

  /* ============================================================
     THE ROOM
     ============================================================ */

  /**
   * What a place does to a sound: `size` is how many seconds it takes to die,
   * `tone` where the walls stop throwing back the top of it, `pre` how far
   * away the nearest wall is, `wet` how much of it there is. Made of noise.
   */
  function hall({ size, tone, pre = 0.008 }) {
    const sr = ctx.sampleRate, n = Math.ceil(sr * (size + pre)), b = ctx.createBuffer(2, n, sr), from = Math.floor(pre * sr);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let y = 0, e = 1;
      const fade = Math.exp(-6.9 / (size * sr));
      for (let i = from, k = 0; i < n; i++) { if (!(i - from & 63)) k = 1 - Math.exp(-6.283 * tone * (0.2 + 0.8 * e) / sr); y += k * ((rand() * 2 - 1) - y); d[i] = y * e; e *= fade; }
      for (let j = 0; j < 6; j++) { const i = from + Math.floor(sr * size * rnd(0.004, 0.07)); if (i < n) d[i] += (rand() < 0.5 ? -1 : 1) * 0.55 * (1 - j / 8); }     // the first few walls
    }
    return b;
  }
  let echo = null;
  function acoustics(spec) {
    if (!ctx || phone) return;                     // a phone is in the room already
    const t = ctx.currentTime, was = echo;
    if (was) { was.wet.gain.setTargetAtTime(0, t, 0.5); setTimeout(() => { try { was.into.disconnect(); was.conv.disconnect(); was.wet.disconnect(); } catch (e) { /* gone */ } }, 4000); }
    echo = null; echoIn = null;
    if (!spec || !spec.wet) return;
    const conv = ctx.createConvolver(), wet = gainOf(0), into = gainOf(1);
    conv.buffer = hall(spec); chainUp(into, conv, wet, out);
    wet.gain.setTargetAtTime(spec.wet * 2.2, t, 0.3);
    echo = { conv, wet, into }; echoIn = into;
  }
  /** Go into a room: its beds, its echo. */
  function room(where, { ambience = {}, acoustics: walls = null } = {}) {
    if (where) story = where;
    mix = ambience || {};
    if (!ctx) return;
    acoustics(walls); bed();
  }

  /* ============================================================
     PLAYING THINGS
     ============================================================ */
  /* How loud each one is. Set by measuring them all the same way (tests/sound.js
     still does) rather than one at a time: a detail like a mouse in the wall
     sits near -45 LUFS, an ordinary thing near -41, weather near -38. */
  const LOUD = {
    things: { wave: 1.4, timber: 1.4, pebbles: 2.9, rope: 1.7, shiphorn: 0.78, snowhiss: 0.86, drip: 2.2, bubble: 2.1, twig: 1.7, wings: 4.2, shutter: 1.4, paper: 1.4, trunk: 1.4, knock: 1.5, tinping: 1.6, links: 1.9, lantern: 5.2, guywire: 0.54, gears: 1.3, icegroan: 0.64, glass: 1.7, bell: 1.2, crackle: 1.7, buzz: 1.8, ping: 1.6, whistler: 0.54, steam: 0.61, punch: 1.7, slowsong: 1.6, breath: 2.2, lampsout: 4.7, ticking: 5.5, gull: 1.9, rigging: 1.7, buoy: 0.72, splash: 1.4, gust: 1.2, thunder: 1.7, gurgle: 2, cloth: 3, frog: 2.2, leaves: 1.2, creak: 2.3, rattle: 2.7, mouse: 2.3, logshift: 1.4, clank: 1.2, chain: 2.6, gate: 3.7, flagline: 2.2, stovetick: 2.7, hullgroan: 0.75, icecrack: 1.6, cutlery: 2.8, churchbell: 0.66, relay: 1.4, servo: 1.8, compressor: 0.82, geiger: 2.4, plane: 0.63, whistle: 1.4, shovel: 2.4, brakes: 2, snowsteps: 4.2, airlid: 1.2, birds: 3.2, softdoor: 2.1, scrape: 3.1 },
    opens: { hasp: 2.2, lid: 2.3, catch: 1.8, drawer: 2, hinge: 2.3, door: 1.2, bolts: 1.3, gate: 1.4, winch: 1.6, chain: 2.4, stone: 1.1, seal: 0.76, airlock: 0.73, clamps: 0.83, grind: 1.3, ice: 1.5, paper: 1.6, rope: 1.9, glass: 2.2, ticks: 1.9, clockwork: 0.84, power: 1.5, screen: 1.9, motor: 1.4, core: 0.76, engine: 0.88, flow: 2.2, water: 1.9, valve: 1.9, charge: 1.8, printer: 1.2, needle: 2, flare: 4.6, launch: 0.89, strike: 0.89, fire: 4.2, whistle: 1.7 },
    hands: { wheel: 2.3, lever: 1.6, hand: 2.2, press: 2.6, slide: 2.3, pick: 3.6, place: 2.5, turn: 1.8, knob: 3.4, clear: 1.7, sweep: 0.87, paper: 1.3, glass: 1.6, stone: 0.72, water: 1.6, pour: 1.4, panel: 3.1, till: 1.2, rap: 2.2, burn: 4.2, leather: 1.3 },
    it: { eldermoor: 1.5, prospero: 1.5, erebus: 0.38, midnight: 1.1 },
  };
  const loud = (group, name) => LOUD[group][name] || 1;
  const guard = (fn) => { try { return fn(); } catch (e) { return undefined; } };       // a sound that fails is only a silence

  /** Something in the room: a name, and where it stands if anybody knows. */
  function play(name, o = {}) {
    if (!THINGS[name] || !(o.near ? on() : full())) return;
    guard(() => { const v = stand({ at: o.at == null ? rnd(-0.8, 0.8) : vary1(o.at), to: o.to, over: o.over, far: o.far == null ? rnd(0.25, 0.6) : clamp(o.far + rnd(-0.08, 0.08), 0, 1), gain: (o.gain || 1) * loud('things', name) * rnd(0.8, 1.15), bus: o.near ? hands : world }); THINGS[name](v); });
  }
  const vary1 = (at) => clamp(at + rnd(-0.12, 0.12));
  /** The sound under a line of the story. It belongs to the line, so whoever is shown the line hears it. */
  function beat(name) { if (name === 'it') return it(0.75, { near: true }); play(name, { near: true, at: rnd(-0.3, 0.3), far: 0.15 }); }
  /** It. `near` runs from 0, somewhere else in the building, to 1, behind you. */
  function it(near = 0.5, o = {}) {
    if (!(o.near ? on() : full())) return;
    const side = rand() < 0.5 ? -1 : 1;
    guard(() => (IT[story] || IT.eldermoor)(stand({ at: o.at != null ? o.at : side * rnd(0.35, 0.9), to: o.cross ? -side * 0.9 : side * rnd(0, 0.6), over: 3, far: clamp(0.92 - 0.85 * near, 0, 1), gain: (0.75 + 0.45 * near) * loud('it', story), bus: o.near ? hands : world })));
  }
  /** Your hand on a lock (HANDS), or whatever the lock says it feels like. */
  function lock(kind, x = {}) {
    if (!on()) return;
    const [m, f] = MADE[story] || MADE.eldermoor, how = HANDS[x.feel] || HANDS[kind]; if (!how) return;
    guard(() => how(stand({ bus: hands, at: x.at || 0, wet: 0.5, gain: loud('hands', HANDS[x.feel] ? x.feel : kind) }), m, vary(f, 0.03), x));
  }
  /** A lock opening. From across the room, or on somebody else's phone, it is the same sound further off. */
  function open(name, { far = 0, at = 0 } = {}) { if (on()) guard(() => (OPENS[name] || OPENS.catch)(stand({ bus: hands, at, far, wet: 1.1, gain: loud('opens', OPENS[name] ? name : 'catch') }))); }
  /** A lock that has been tried and has not let go. */
  function held() {
    if (!on()) return;
    guard(() => { const v = stand({ bus: hands, wet: 0.6 }), [m, f] = MADE[story] || MADE.eldermoor; [0, 0.1].forEach((w, i) => { tick(v, w, m, f * 0.42, 0.05, 0.13 - i * 0.03); hit(v, w, 'wood', 88, 0.14, 0.26 - i * 0.08); }); air(v, 0, { dur: 0.07, f: 320, g: 0.14 }); });
  }
  /** One plain note: a pipe, a bell push, a lamp. */
  function tone(f, dur = 0.3, g = 0.09, type = 'triangle', wait = 0) { if (on()) guard(() => voice(stand({ bus: hands, wait, wet: 0.7 }), 0, { type, f, dur, g })); }
  function hiss(dur = 0.4, g = 0.15) { if (on()) guard(() => air(stand({ bus: hands, wet: 0.4 }), 0, { dur, type: 'highpass', f: 2200, g })); }
  function morse(pattern, unit = 0.085, f = 640) {
    let w = 0.05;
    for (const ch of pattern) { if (ch === '.') { tone(f, unit, 0.16, 'sine', w); w += unit * 2; } else if (ch === '-') { tone(f, unit * 3, 0.16, 'sine', w); w += unit * 4; } else w += unit * 2; }
  }
  /** Somebody talking on a radio, one word at a time: the tune of speech with no words in it. `clear` is how well the set is pointed at them. */
  function talk(clear = 1) {
    if (on()) guard(() => {
      const v = stand({ bus: hands, wet: 0.3 }); let w = 0.04, f = rnd(116, 140);
      air(v, 0, { dur: 0.95, a: 0.06, type: 'bandpass', f: 1900, q: 0.6, g: 0.036 * (1.15 - clear) });
      if (clear < 0.12) return;
      for (let i = 0, n = 2 + Math.floor(rand() * 3); i < n; i++) {
        const d = rnd(0.1, 0.2), t = v.t + w;
        [[rnd(320, 720), 5, 0.9], [rnd(950, 1900), 7, 0.6]].forEach(([mouth, q, g]) => {      // a voice is a buzz, and a mouth is two places it is let out
          const o = ctx.createOscillator(), b = ctx.createBiquadFilter(), e = ctx.createGain();
          o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * rnd(0.84, 1.02), t + d);
          b.type = 'bandpass'; b.frequency.value = mouth; b.Q.value = q; shape(e.gain, t, 0.025, d, g * 0.66 * clear);
          o.connect(b); b.connect(e); e.connect(v.in); run(v, o, t, d);
        });
        f *= rnd(0.9, 1.05); w += d + rnd(0.01, 0.06);
      }
    });
  }
  /** One beat of an engine: a cylinderful of steam up a chimney. `hard` is how far open the regulator is. */
  function chuff(hard = 1) {
    if (on()) guard(() => {
      const v = stand({ bus: hands, wet: 0.5 }), g = 0.05 + 0.16 * hard;
      air(v, 0, { dur: 0.11 + 0.1 * hard, a: 0.008, type: 'bandpass', f: vary(520 + 330 * hard, 0.08), to: 260, q: 0.8, g });
      hit(v, 0.01, 'iron', 96, 0.07, 0.05 * hard); if (hard < 0.4) tick(v, 0.02, 'iron', vary(720), 0.03, 0.035);
    });
  }
  /** Four notes, for the crew rather than the story: somebody has joined, or it is time to go in. */
  function chime() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 0.09, 'triangle', i * 0.09)); }

  /* ---------- quiet, and the want of it ---------- */

  /** Everything else stands back while somebody is trying to listen to something. */
  function hush(yes) { duck.beds = yes ? 0.4 : 1; duck.world = yes ? 0.18 : 1; layers(yes ? 0.25 : 0.9); }
  /**
   * The lights fail. The best sound for that is none: every bed in the room
   * drops out at once but the one the story leaves running, something shuts
   * down, and then, before it all comes back, you hear it. (Leave out `near`
   * and that is for somebody else to say.)
   */
  function blackout(ms, near, keep) {
    if (!full()) return;
    const t = ctx.currentTime; dark = t + ms / 1000;
    for (const [name, b] of Object.entries(laid)) if (name !== keep) { b.to.gain.cancelScheduledValues(t); b.to.gain.setTargetAtTime(0.0001, t, 0.05); b.to.gain.setTargetAtTime(mix[name] || 0, t + ms / 1000, 0.7); }
    guard(() => { const v = stand({ far: 0.1 }); hit(v, 0, 'iron', 92, 0.6, 0.24); voice(v, 0, { type: 'sawtooth', f: 116, to: 34, dur: 0.7, a: 0.004, lp: 520, g: 0.13 }); });
    if (near != null) setTimeout(() => it(near), ms * 0.36);
  }

  /* ---------- the heart ---------- */
  let heart = null, period = 0;
  const HEART_FROM = 0.58;                       // where you first half-hear it
  function heartbeat(k) {
    if (k < HEART_FROM || !full()) return stopHeart();
    const up = Math.min(1, (k - HEART_FROM) / (1 - HEART_FROM)), every = Math.round(1250 - 430 * up), g = 0.1 + 0.32 * up;
    if (heart && Math.abs(every - period) < 45) return;
    stopHeart(); period = every;
    heart = setInterval(() => { if (full()) guard(() => { const v = stand({ bus: world, wet: 0 }); voice(v, 0, { f: 52, dur: 0.13, g }); voice(v, 0.22, { f: 48, dur: 0.15, g: g * 0.75 }); }); }, every);
  }
  function stopHeart() { clearInterval(heart); heart = null; period = 0; }

  /* ---------- the end of a game ----------
     Each story has one piece of music, and it is played when you are out and
     not before. Two of them are tunes the crew has already had in its hands:
     the castle's is what the music box taught them to play on the organ, and
     the train's is the song they rang on the call bells. */

  /** A note that is held, as a reed or a pipe holds one: up, steady, and away. `parts` are its overtones. */
  function sing(v, w, { f, dur, a = 0.05, r = 0.18, type = 'triangle', g = 0.03, lp = 0, parts = [[1, 1]] }) {
    const t = v.t + w, e = ctx.createGain();
    e.gain.value = 0.0001; e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(g, t + a);
    e.gain.setValueAtTime(g, t + Math.max(a, dur - r)); e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let end = e; if (lp) { end = ctx.createBiquadFilter(); end.type = 'lowpass'; end.frequency.value = lp; e.connect(end); }
    end.connect(v.in);
    parts.forEach(([k, amp]) => { const o = ctx.createOscillator(), x = ctx.createGain(); o.type = type; o.frequency.value = f * k; x.gain.value = amp; o.connect(x); x.connect(e); run(v, o, t, dur); });
  }
  const NOTE = { C: -9, 'C#': -8, D: -7, 'D#': -6, Eb: -6, E: -5, F: -4, 'F#': -3, G: -2, 'G#': -1, A: 0, Bb: 1, B: 2 };
  const pitch = (n) => { const [, k, o] = /^([A-G][#b]?)(\d)$/.exec(n); return 440 * Math.pow(2, NOTE[k] / 12 + (+o - 4)); };
  /** A line of notes: 'A4:2 D5:1' is an A held for two beats and then a D for one. A dash is a rest. */
  const line = (text, beat, each) => { let w = 0; text.split(' ').forEach((x, i) => { const [n, l] = x.split(':'), d = +l * beat; if (n !== '-') each(pitch(n), w, d, i); w += d; }); };
  const chordOf = (text) => text.split(' ').map(pitch);

  /* `long` is one phrase in seconds; `play` lays phrase number n. */
  const THEMES = {
    // a slow waltz on a squeeze-box, somebody else's, coming over the water; it ends in the major
    eldermoor: { long: 8.4, up: 1.6, play(v, n) {
      const b = 0.7, reed = (f, w, d, g) => sing(v, w, { f, dur: d * 0.96, a: 0.07, r: 0.14, type: 'sawtooth', lp: 1500, g, parts: [[1, 1], [1.006, 0.8]] });
      const bars = n % 2 ? [['G3', 'Bb3 D4 G4'], ['D3', 'A3 D4 F4'], ['A2', 'A3 C#4 G4'], ['D3', 'A3 D4 F#4']] : [['D3', 'A3 D4 F4'], ['D3', 'A3 D4 F4'], ['Bb2', 'Bb3 D4 F4'], ['F3', 'A3 C4 F4']];
      bars.forEach(([low, up], i) => { const w = i * 3 * b; voice(v, w, { type: 'triangle', f: pitch(low), dur: 1.7, a: 0.02, g: 0.085 }); [1, 2].forEach(k => chordOf(up).forEach(f => reed(f, w + k * b, b * 0.62, 0.011))); });
      line(n % 2 ? 'G4:2 Bb4:1 A4:2 F4:1 E4:2 G4:1 F#4:3' : 'A4:2 D5:1 F5:2 E5:1 D5:2 Bb4:1 A4:3', b, (f, w, d) => reed(f, w, d, 0.03));
    } },
    // no beat to it at all: four long breaths, and the beacon, which is nearer now
    prospero: { long: 5.2, play(v, n) {
      const up = chordOf(['C3 G3 E4 B4', 'A2 G3 E4 C5', 'F3 A3 E4 G4', 'G3 D4 G4 A4'][n % 4]);
      up.forEach((f, i) => sing(v, 0, { f, dur: 7.2, a: 2, r: 3, g: [0.05, 0.034, 0.026, 0.02][i], lp: 1300, parts: [[1, 1], [1.004, 0.6]] }));
      [[0.4, 0.034], [0.78, 0.014], [3, 0.03], [3.38, 0.012]].forEach(([w, g]) => voice(v, w, { f: pitch('E6'), dur: 0.7, a: 0.008, g }));
      several(3, [0.9, 1.5], (w, i) => hit(v, 1.1 + w, 'glass', up[1 + i] * 4, 1.4, 0.014));
    } },
    // the music box's seven notes, as a hymn: the organ knew it all along. Then an answer to them, on the same five pipes
    vorstag: { long: 12, play(v, n) {
      const b = 1.4, pipe = [[1, 1], [2, 0.5], [3, 0.16], [4, 0.2]], len = [1, 1, 1, 1, 1, 1, 2.5];
      const [top, under] = n % 2
        ? [['E5', 'G5', 'E5', 'D5', 'A4', 'C5', 'D5'], ['C3 G3 C4 G4', 'E3 B3 E4 B4', 'A2 E3 C4 A4', 'B2 G3 D4 G4', 'F2 C3 A3 F4', 'D3 A3 D4 F4', 'G2 G3 B3 G4']]
        : [['G5', 'D5', 'C5', 'A4', 'E5', 'D5', 'G5'], ['E3 B3 E4 B4', 'B2 G3 D4 B4', 'A2 A3 E4 A4', 'F3 A3 C4 F4', 'C3 G3 C4 C5', 'G2 G3 B3 B4', 'C3 G3 E4 C5']];
      let w = 0; hit(v, 0, 'bell', pitch('G3'), 3.6, 0.045);
      top.forEach((t, i) => { const d = len[i] * b; sing(v, w, { f: pitch(t), dur: d, type: 'sine', a: 0.06, r: 0.16, g: 0.04, parts: pipe }); chordOf(under[i]).forEach((f, k) => sing(v, w, { f, dur: d, type: 'sine', a: 0.07, r: 0.16, g: k ? 0.019 : 0.034, parts: pipe })); if (n % 2) hit(v, w + b * 0.5, 'glass', pitch(t), 0.7, 0.022); w += d; });
    } },
    // small bells a long way apart, over a fifth that is mostly wind
    erebus: { long: 4.8, up: 1.15, play(v, n) {
      const [low, bells] = [['E3 B3', 'B4 E5 F#5 G5'], ['C3 G3', 'E5 G5 B5 G5'], ['G3 D4', 'D5 G5 B5 A5'], ['D3 A3', 'F#5 A5 E5 D5']][n % 4];
      chordOf(low).forEach((f, i) => sing(v, 0, { f, dur: 6.2, a: 1.6, r: 2.6, g: i ? 0.03 : 0.045, lp: 700, parts: [[1, 1], [1.003, 0.7]] }));
      [0.1, 1.1, 2.1, 3.5].forEach((w, i) => hit(v, w + rnd(0, 0.04), 'glass', chordOf(bells)[i], 2.4, i === 3 ? 0.03 : 0.042));
    } },
    // her song from the call bells, at the speed it was written for, on somebody's upright
    midnight: { long: 12, up: 1.5, play(v, n) {
      const b = 0.5, key = (f, w, d, g) => { voice(v, w, { type: 'triangle', f, dur: Math.max(0.3, d * 1.25), a: 0.004, g }); voice(v, w, { f: f * 2, dur: 0.24, a: 0.003, g: g * 0.35 }); };
      [['C3', 'G2', 'E4 G4 C4'], ['E3', 'B2', 'D4 G#4 B3'], ['A2', 'E3', 'C#4 G4 E4'], ['D3', 'A2', 'C4 F#4 A3'], ['G2', 'D3', 'B3 F4 D4'], ['C3', 'G2', 'E4 G4 C4']].forEach(([one, three, up], i) => {
        const w = i * 4 * b; key(pitch(one), w, 0.5, 0.075); key(pitch(three), w + 2 * b, 0.5, 0.06);
        [1, 3].forEach(k => { chordOf(up).forEach(f => key(f, w + k * b, 0.2, 0.017)); air(v, w + k * b, { dur: 0.06, a: 0.004, type: 'highpass', f: 5200, g: 0.012 }); });
      });
      line(n % 2 ? 'C5:1.67 D5:.33 E5:1 G5:1 E5:1.67 D5:.33 B4:2 A4:1.67 B4:.33 C#5:1 E5:1 G5:1 F#5:1 D5:1 A4:1 D5:1.67 E5:.33 F5:1 B4:1 C5:2 G4:1 C5:1'
        : 'C5:3 G4:1 E5:3 B4:1 A4:3 E4:1 G5:1.67 F#5:.33 D5:2 D5:3 B4:1 C5:4', b, (f, w, d) => key(f, w, d, 0.052));
    } },
  };
  /**
   * Music that goes on: piece after piece of it, each laid a little before it
   * is wanted. `long` is how long number n lasts, `lay(n, wait)` puts it down,
   * `wait` seconds from now. Gives back the timer, for whoever wants it to end.
   */
  function goOn(long, lay, ahead = 1.6) {
    let n = 0, next = 0;
    const look = () => {
      if (!full()) { next = 0; return; }                       // switched off: it takes up again from here if it is switched back on
      const now = ctx.currentTime; if (!next || next < now) next = now + 0.05;
      while (next - now < ahead) { const w = next - now; guard(() => lay(n, w)); next += long(n); n++; }
    };
    look(); return setInterval(look, ahead * 250);
  }
  /** A door for a piece of music to come through: one thing to open and to shut, with the echo behind it as well. */
  function door(wet) { const g = gainOf(0.0001); g.connect(out); if (echoIn) { const s = gainOf(wet); g.connect(s); s.connect(echoIn); } return g; }
  let playing = null;
  /** The way out of a story, over and over, until somebody leaves. */
  function victory(id = story) {
    if (playing) return;
    const th = THEMES[id] || THEMES.eldermoor;
    playing = goOn(() => th.long, (n, wait) => th.play(stand({ bus: world, wet: 0.7, gain: th.up || 1, wait }), n));
  }
  /** One phrase of it, for the tests and for the listening page. */
  function phrase(id, n = 0, wait = 0) { if (THEMES[id]) guard(() => THEMES[id].play(stand({ bus: world, wet: 0.7, gain: THEMES[id].up || 1, wait }), n)); return THEMES[id] ? THEMES[id].long : 0; }
  /** A flare going up. */
  function flare() { if (full()) guard(() => { const v = stand({ at: rnd(-0.6, 0.6), far: 0.15 }); air(v, 0, { dur: 0.6, a: 0.08, type: 'bandpass', f: 300, to: 2600, q: 2, g: 0.3 }); voice(v, 0.45, { type: 'triangle', f: 900, dur: 0.35, g: 0.07 }); }); }

  /* ---------- on, off, and in between ----------
     In one room, six devices each playing the same storm to their own timing
     is not atmosphere. So the screen plays the place, and a phone plays what
     is in your hands — unless its owner is on the other end of a call and
     wants the whole thing, which is one more press of the same button. */
  const FACE = { all: ['sound', 'Sound: everything'], locks: ['locks', 'Sound: locks only'], off: ['off', 'Sound: off'] };      // a drawing (ICONS in index.html) and what it says
  function setMode(m) {
    mode = m;
    if (ctx) out.gain.setTargetAtTime(m === 'off' ? 0 : 0.9, ctx.currentTime, 0.02);
    layers(); if (m === 'all') bed(); else stopHeart();
    return FACE[m];
  }
  const cycle = () => setMode(phone ? { locks: 'all', all: 'off', off: 'locks' }[mode] : { all: 'off', off: 'all', locks: 'all' }[mode]);
  /** This device is a phone: only what is in your hands, until it is asked for more. */
  function onPhone() { phone = true; stopHeart(); acoustics(null); return setMode('locks'); }

  const SOUND = {
    start, room, bed, play, beat, it, lock, open, held, tone, hiss, morse, talk, chuff, chime, hush, blackout, heartbeat, stopHeart, victory, phrase, flare,
    setMode, cycle, onPhone,
    get mode() { return mode; }, get ready() { return on(); }, get full() { return full(); }, get context() { return ctx; },
    /** What it is all made of, for the one piece of music that has a file to itself (lib/overture.js). */
    kit: { stand, voice, sing, hit, air, run, buffer, goOn, door, line, pitch, chordOf, rnd, vary },
    /** For tests: every name there is, and a way to make chance hold still. */
    names: { things: Object.keys(THINGS), opens: Object.keys(OPENS), hands: Object.keys(HANDS), beds: Object.keys(BEDS), it: Object.keys(IT), themes: Object.keys(THEMES) },
    chance(fn) { rand = fn || Math.random; },
    /** For tests: play into some other context, from its beginning. */
    into(other, where) { ctx = null; echo = null; echoIn = null; Object.keys(laid).forEach(k => delete laid[k]); duck.beds = duck.world = 1; dark = 0; phone = false; mode = 'all'; story = where || story; return start(other); },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = SOUND;
  global.SOUND = SOUND;
})(typeof globalThis !== 'undefined' ? globalThis : this);
