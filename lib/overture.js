/* ============================================================
   THE FRONT PAGE'S MUSIC — a night waltz for five instruments.

   One from each story: the squeeze-box off the Eldermoor, the castle's organ,
   something with an aerial on it from the Prospero, the Midnight Special's
   upright, and the glass bells of Erebus. They stand where their letters stand
   and hand the tune along the word from left to right. Point at a story and
   its own instrument has the tune until you look away.

   The tune is the word. Write the alphabet out under the names of the seven
   notes, row after row, as French composers did to hide a friend in a minuet:

        A B C D E F G
        H I J K L M N
        O P Q R S T U

   and N I G H T is G B G A F. Those are its first five notes, and the five
   play them one letter each before they begin.

   Like everything else you can hear it is made in the browser. It is sent for
   once the picture is up, and only by somebody who is going to hear it. It is
   the front page's: when a game begins it goes.
   ============================================================ */
(function (global) {
  'use strict';
  const SOUND = global.SOUND, { stand, sing, hit, air, run, goOn, door, line, pitch, chordOf, rnd, vary } = SOUND.kit;

  /* ---------- what is written down ----------
     A bar to a line: what the bass has, what the chord is, the tune, and what
     somebody else says while the tune is holding its breath. E minor, with the
     F that belongs to the word leaning on it. */
  const SCORE = `
    -   | -          | G4:1 B4:1 G4:1       |
    -   | -          | A4:2 F4:1            |
    E2  | B3 E4 G4   | E4:3                 |
    B2  | G3 B3 D#4  | -:3                  |

    E2  | G3 B3 E4   | G4:1 B4:1 G4:1       |
    F2  | A3 C4 F4   | A4:2 F4:1            |
    E2  | G3 B3 E4   | E4:3                 |
    B2  | G3 B3 D#4  | -:3                  | B5:1 G5:1 D#5:1
    G2  | G3 B3 D4   | B4:1 E5:1 B4:1       |
    A2  | A3 C4 E4   | C5:2 A4:1            |
    B2  | A3 B3 D#4  | B4:3                 | -:1 F#5:1 D#5:1
    A2  | F#3 B3 D#4 | A4:1 G4:1 F#4:1      |

    G2  | G3 B3 E4   | G4:1 B4:1 G4:1       |
    F2  | A3 C4 F4   | A4:2 F4:1            |
    E2  | G3 C4 E4   | E4:1 G4:1 B4:1       |
    G#2 | B3 D4 E4   | D5:2 B4:1            |
    A2  | A3 C4 E4   | C5:1.5 B4:.5 A4:1    |
    B2  | A3 B3 D#4  | G4:1 F#4:1 D#4:1     |
    E2  | G3 B3 E4   | E4:3                 | -:1 G5:1 B5:1
    D3  | F#3 C4 D4  | -:2 D4:1             |

    G2  | B3 D4 G4   | D5:3                 |
    B2  | B3 D4 G4   | D5:1 C5:1 B4:1       |
    C3  | C4 E4 G4   | E5:3                 |
    A2  | C4 E4 G4   | E5:1 D5:1 C5:1       |
    D3  | B3 D4 G4   | D5:2 B4:1            |
    Eb3 | C4 Eb4 G4  | C5:2 A4:1            |
    D3  | B3 D4 G4   | B4:3                 | -:1 D5:1 G5:1
    G2  | B3 D4 F4   | B4:1 C5:1 D5:1       |

    C3  | G3 C4 E4   | E5:1.5 D5:.5 C5:1    |
    B2  | G3 B3 D4   | D5:1.5 C5:.5 B4:1    |
    A2  | A3 C4 E4   | C5:1.5 B4:.5 A4:1    |
    G2  | G3 B3 E4   | B4:2 G4:1            |
    F2  | A3 C4 F4   | A4:1.5 G4:.5 F4:1    |
    F2  | A3 C4 F4   | A4:1 C5:1 F5:1       |
    F#2 | A3 B3 D#4  | F#5:2 D#5:1          |
    B2  | A3 B3 D#4  | B4:3                 | -:1 D#5:1 F#5:1

    E2  | G3 B3 E4   | G4:1 B4:1 G4:1       |
    F2  | A3 C4 F4   | A4:2 F4:1            |
    E2  | G3 B3 E4   | E4:3                 |
    B2  | G3 B3 D#4  | -:3                  | B5:1 G5:1 D#5:1
    A2  | A3 C4 E4   | C5:2 A4:1            |
    B2  | A3 B3 D#4  | G4:1 F#4:1 D#4:1     |
    E2  | G3 B3 E4   | E4:3                 | -:1 B5:1 E6:1
    E2  | G3 B3 F#4  | -:3                  |
  `.trim().split(/\n\s*/).filter(Boolean).map(l => l.split('|').map(x => x.trim()));

  const BEAT = 0.48, WORD = ['eldermoor', 'vorstag', 'prospero', 'midnight', 'erebus'];
  /** Every beat of it, worked out once: what starts on it. */
  const BEATS = [];
  SCORE.forEach(([bass, chord, tune, more]) => {
    const of = chord !== '-' ? chordOf(chord) : null, three = [0, 1, 2].map(k => ({ bass: !k && bass !== '-' ? pitch(bass) : 0, chord: k ? of : null, of, tune: [], more: [] }));
    for (const [what, text] of [['tune', tune], ['more', more]]) if (text) line(text, 1, (f, w, d) => three[Math.floor(w)][what].push({ f, w: w % 1, d }));
    BEATS.push(...three);
  });
  // each note knows the one before it, for whoever slides into it
  { let was = 0; BEATS.forEach(b => b.tune.forEach(n => { n.from = was || n.f; was = n.f; })); }

  /** It takes its time at the end of a page. */
  const EASE = { 105: 1.04, 106: 1.1, 107: 1.2, 129: 1.05, 130: 1.12, 131: 1.24 };
  const long = (n) => BEAT * (EASE[n % BEATS.length] || 1);

  /** Where they play: how big, how dark, how much of it. */
  const HALL = { size: 2.6, tone: 2600, pre: 0.035, wet: 0.34 }, WET = 0.5;

  /* ---------- the two that are worked out once ----------
     A string is a burst of noise going round and round and losing its edge; a
     hammered one is ten sines dying at ten speeds, two strings to a note and
     nobody has tuned them lately. One of each, played faster or slower.

     They and the hall take a thirtieth of a second to work out, and a picture
     that stops for a thirtieth of a second is seen to stop. So it is done in
     small pieces while nobody is waiting (`prepare`), quickly once somebody
     is, and whatever is still to do at the first note is done then. */
  let made = null;
  function begin(ctx) {
    if (made && made.ctx === ctx) return made;
    const sr = ctx.sampleRate, N = Math.round(sr / 196), base = 349.23, pluck = ctx.createBuffer(1, Math.floor(sr * 2.4), sr), felt = ctx.createBuffer(1, Math.floor(sr * 2.6), sr), p = pluck.getChannelData(0), h = felt.getChannelData(0);
    const dice = (s => () => (s = s * 16807 % 2147483647) / 1073741823.5 - 1)(237570);      // always the same roll: another one is another string, and can be half as loud again
    const level = (d, k) => { for (let i = 0; i < d.length; i++) d[i] *= Math.min(1, (d.length - i) / (sr * 0.2)) * k; };
    const partial = (k) => [0.9988, 1.0014].forEach(off => {
      const w = 2 * Math.PI * base * off * k * Math.sqrt(1 + 0.00042 * k * k) / sr, c = 2 * Math.cos(w), amp = Math.abs(Math.sin(Math.PI * k / 7.6)) / Math.pow(k, 0.95), lasts = 3.4 / (1 + 0.3 * (k - 1));
      let a = Math.sin(-w), b = Math.sin(-2 * w), quick = 1, slow = 0.3; const q = Math.exp(-6.9 / (sr * 1.1 / (1 + 0.42 * (k - 1)))), s = Math.exp(-6.9 / (sr * lasts)), end = Math.min(h.length, Math.floor(sr * lasts * 1.1));
      for (let i = 0; i < end; i++) { const y = c * a - b; b = a; a = y; h[i] += y * amp * (quick + slow); quick *= q; slow *= s; }
    });
    return (made = { ctx, pluck: [pluck, sr / (N + 0.5)], felt: [felt, base], todo: [
      () => {
        let soft = 0, mean = 0; for (let i = 0; i < N; i++) { soft += 0.42 * (dice() - soft); p[i] = soft; }
        for (let i = 0; i < N; i++) mean += p[i] / N; for (let i = 0; i < N; i++) p[i] -= mean;
        for (let i = N; i < p.length; i++) p[i] = 0.4965 * (p[i - N] + p[i - N - 1 < 0 ? 0 : i - N - 1]);
        let e = 0; const n = Math.floor(sr * 0.3); for (let i = 0; i < n; i++) e += p[i] * p[i]; level(p, 0.214 / Math.sqrt(e / n));
      },
      ...[[1], [2], [3, 4], [5, 6], [7, 8, 9, 10]].map(ks => () => ks.forEach(partial)),
      () => { for (let i = 0; i < sr * 0.012; i++) h[i] = h[i] * Math.min(1, i / (sr * 0.0012)) + 0.3 * dice() * Math.exp(-i / (sr * 0.003)); let top = 0; for (const x of h) top = Math.max(top, Math.abs(x)); level(h, 1 / top); },
    ] });
  }
  const strings = (ctx) => { const m = begin(ctx); while (m.todo.length) m.todo.shift()(); return m; };
  function walls(m) { if (!m.hall) { m.hall = true; SOUND.room(null, { acoustics: HALL }); } }
  /** `soon`: somebody has pressed something and is listening. */
  async function prepare(soon) {
    if (!SOUND.context) return;
    const m = begin(SOUND.context), breath = () => new Promise(ok => { if (!soon && global.requestIdleCallback) global.requestIdleCallback(() => ok(), { timeout: 80 }); else setTimeout(ok, soon ? 0 : 16); });
    while (m.todo.length) { await breath(); if (m.todo.length) m.todo.shift()(); }
    if (!m.hall) { await breath(); walls(m); }
  }
  /** One note on one of them, let go of after `dur`. */
  function string(v, w, which, f, dur, g, lp = 0) {
    const ctx = SOUND.context, [buf, base] = strings(ctx)[which], t = v.t + w, s = ctx.createBufferSource(), e = ctx.createGain(), k = f / base;
    s.buffer = buf; s.playbackRate.value = k; dur = Math.min(dur, buf.duration / k - 0.02);
    e.gain.setValueAtTime(g, t); e.gain.setValueAtTime(g, t + Math.max(0.01, dur - 0.18)); e.gain.setTargetAtTime(0, t + Math.max(0.01, dur - 0.18), 0.05);
    if (lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; s.connect(fl); fl.connect(e); } else s.connect(e);
    e.connect(v.in); run(v, s, t, dur + 0.05);
  }

  /* ---------- the five ----------
     (where it goes, when, the note, how long, how hard, the note before it) */
  const PIPE = [[1, 1], [2, 0.5], [3, 0.16], [4, 0.2]];
  const PLAYS = {
    eldermoor(v, w, f, d, g) { sing(v, w, { f, dur: d * 0.97, a: 0.06, r: 0.12, type: 'sawtooth', lp: 1700, g: g * 1.65, parts: [[1, 1], [1.006, 0.8], [0.5, 0.18]] }); },
    vorstag(v, w, f, d, g) { air(v, w, { dur: 0.07, a: 0.012, type: 'bandpass', f: f * 3, q: 3, g: g * 0.6 }); sing(v, w, { f, dur: d, type: 'sine', a: 0.05, r: 0.14, g: g * 1.2, parts: PIPE }); },
    prospero(v, w, f, d, g, from) {
      const ctx = SOUND.context, t = v.t + w, e = ctx.createGain(), o = ctx.createOscillator(), o2 = ctx.createOscillator(), two = ctx.createGain(), sway = ctx.createOscillator(), by = ctx.createGain();
      e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(g * 1.3, t + 0.11); e.gain.setValueAtTime(g * 1.3, t + Math.max(0.12, d - 0.08)); e.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.12);
      [[o, 1], [o2, 2]].forEach(([x, k]) => { x.frequency.setValueAtTime(from * k, t); x.frequency.exponentialRampToValueAtTime(f * k, t + 0.1); by.connect(x.detune); x.connect(k === 1 ? e : two); });
      two.gain.value = 0.16; two.connect(e); sway.frequency.value = 5.4; by.gain.setValueAtTime(0, t); by.gain.linearRampToValueAtTime(22, t + 0.5); sway.connect(by);
      e.connect(v.in); [o, o2, sway].forEach(x => run(v, x, t, d + 0.14));
    },
    midnight(v, w, f, d, g) { string(v, w, 'felt', f, d + 0.35, g * 7.6); },
    erebus(v, w, f, d, g) { hit(v, w, 'glass', f, 2.1, g * 3.5); },
  };
  const PLACE = { eldermoor: -0.6, vorstag: -0.3, prospero: 0, midnight: 0.3, erebus: 0.6 };
  /** The bells are small ones: the tune is an octave up on them. */
  const UP = { erebus: 2 };

  let who = null, onward = null;
  const long8 = 24, TUNE_FROM = 12;
  /** Whose turn it is on beat n. The last beat of eight bars is a breath in, and belongs to whoever is next. */
  function turn(n) {
    if (who) return who;
    const at = n % BEATS.length, round = Math.floor(n / BEATS.length);
    if (at < TUNE_FROM) return WORD[at < 3 ? at : at < 5 ? 3 : 4];
    return WORD[(Math.floor((at - TUNE_FROM + 1) / long8) % 5 + round * 2) % 5];
  }
  const after = (id) => WORD[(WORD.indexOf(id) + 1) % 5];
  /** What goes on under it: one, two, three for most of it; a harp where it turns to major; and next to nothing the last time round. */
  const under = (n) => ({ 60: 'rolled', 108: 'air' }[TUNE_FROM + Math.floor((n % BEATS.length - TUNE_FROM) / long8) * long8] || 'waltz');
  const ROLL = [[[0, 0.5]], [[1, 0], [2, 0.5]], [[1, 0], [0, 0.5]]];      // which string of the chord, and when in the beat

  /** Beat number n, `wait` seconds from now. */
  function beat(n, wait, bus) {
    const b = BEATS[n % BEATS.length], k = n % 3, mine = turn(n), lilt = [0, -0.016, 0.006][k];
    if (b.bass || b.chord) {
      const v = stand({ bus, at: -0.12, wait: Math.max(0, wait + lilt), wet: 0 }), how = under(n);
      if (b.bass) string(v, 0, 'pluck', b.bass, 1.3, vary(0.1), 900);
      if (how === 'rolled') ROLL[k].forEach(([i, w]) => string(v, w * BEAT, 'pluck', b.of[i], 0.9, vary(0.027), 2300));
      else if (how === 'air') { if (k === 1) b.chord.forEach((f, i) => string(v, i * 0.045, 'pluck', f, 1.1, vary(0.024), 2000)); }
      else if (b.chord) b.chord.forEach((f, i) => string(v, i * 0.011, 'pluck', f, 0.62, vary(k === 1 ? 0.026 : 0.02), 2300));
    }
    if (b.tune.length) { const v = stand({ bus, at: PLACE[who ? 'prospero' : mine], wait, wet: 0 }); b.tune.forEach(x => PLAYS[mine](v, x.w * BEAT + rnd(0, 0.012), x.f * (UP[mine] || 1), x.d * BEAT, vary(k ? 0.03 : 0.034, 0.06), x.from * (UP[mine] || 1))); }
    if (b.more.length) { const by = who || after(mine), v = stand({ bus, at: PLACE[who ? 'prospero' : by] * 1.2, far: 0.3, wait, wet: 0 }); b.more.forEach(x => PLAYS[by](v, x.w * BEAT + rnd(0, 0.014), x.f, x.d * BEAT, vary(0.016), x.f)); }
    if (onward && b.tune.length) onward(n, mine, wait);
  }

  /* ---------- on and off ----------
     It comes up like a lamp and goes the same way. Where it was is kept: a
     tab that has been out of sight goes on from there, and does not begin
     again. Only half a second of it is ever laid ahead, so whoever is pointed
     at has the tune at once. */
  let now = null, at = 0;
  function start() {
    if (now || !SOUND.context) return;
    walls(strings(SOUND.context));
    const t = SOUND.context.currentTime, d = door(WET), from = at;
    d.gain.setTargetAtTime(1, t, 0.35);
    now = { d, timer: goOn(n => long(from + n), (n, wait) => { at = from + n; beat(from + n, wait, d); }, 0.5) };
  }
  /** `ease`: how many seconds it takes to go. */
  function stop(ease = 1.4) {
    if (!now) return;
    const { d, timer } = now; now = null; clearInterval(timer);
    d.gain.cancelScheduledValues(0); d.gain.setTargetAtTime(0, SOUND.context.currentTime, ease / 4);
    setTimeout(() => { try { d.disconnect(); } catch (e) { /* gone */ } }, ease * 1000 + 3500);
  }

  global.OVERTURE = {
    prepare, start, stop, beat, long, BEATS, WORD, turn, HALL, WET,
    get on() { return !!now; },
    /** Which story's instrument has the tune: one of the five, or null for each in turn. */
    set who(id) { who = id; }, get who() { return who; },
    /** Told of every beat of the tune as it is laid: its number, whose it is, and how many seconds from now it will be heard. */
    set onward(fn) { onward = fn; },
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
