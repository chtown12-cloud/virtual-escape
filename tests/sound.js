/* What the game sounds like, measured.

   Nobody running these tests can hear them, so everything here is something
   that can be checked with a number: that every sound a story asks for exists,
   that each one can be heard and none of them tears, that a thing on the left
   comes out of the left, that no room says the same thing over and over, and
   that a phone keeps quiet until it is asked. Whether a gull sounds like a
   gull is still a matter for ears.

   The sounds are rendered into memory by the same code that plays them live
   (SOUND.into), so nothing has to be recorded and nothing takes as long as it
   would to listen to.

     node dev-server.js &            # port 8787, or BASE=http://…
     node tests/sound.js
*/
const { launch } = require('./browser');
const BASE = process.env.BASE || 'http://localhost:8787';
const ALL = ['eldermoor', 'prospero', 'vorstag', 'erebus', 'midnight'];

let failed = 0;
const check = (what, pass, detail) => { if (!pass) failed++; console.log(`  ${pass ? 'ok  ' : 'FAIL'} ${what}${pass || detail === undefined ? '' : ` — ${detail}`}`); };
const until = (p, fn, arg, ms = 6000) => p.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);

/** Runs in the page: rendering a sound into memory, and measuring what came out. */
const KIT = () => {
  const SR = 44100;
  window.render = async (seconds, story, fn) => { const c = new OfflineAudioContext(2, SR * seconds, SR); SOUND.into(c, story); fn(c); return c.startRendering(); };
  const biquad = (x, [b0, b1, b2, a1, a2]) => { const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; };
  // the two filters of ITU-R BS.1770, at 44.1 kHz: loudness as an ear has it, not as a meter does
  const SHELF = [1.5308412300498355, -2.6509799951536985, 1.1690790799210682, -1.6636551132560202, 0.7125954280732254], RLB = [1, -2, 1, -1.9891696736297957, 0.9891990357870394];
  // what is left once a laptop has had its way with it: nothing to speak of under 200 Hz
  const SMALL = [0.97994, -1.95988, 0.97994, -1.95948, 0.96029];
  const loudest = (ch) => { const win = Math.floor(0.4 * SR), hop = Math.floor(0.05 * SR), n = ch[0].length; let best = 0; for (let i = 0; i < n; i += hop) { let e = 0; for (const x of ch) for (let j = i; j < Math.min(n, i + win); j++) e += x[j] * x[j]; best = Math.max(best, e / win); } return best > 0 ? -0.691 + 10 * Math.log10(best) : -120; };
  window.measure = (buf) => {
    const ch = [buf.getChannelData(0), buf.getChannelData(1)], k = ch.map(x => biquad(biquad(x, SHELF), RLB));
    let peak = 0; const side = ch.map(x => { let e = 0; for (const v of x) { e += v * v; const a = Math.abs(v); if (a > peak) peak = a; } return e; });
    return { loud: loudest(k), small: loudest(k.map(x => biquad(x, SMALL))), peak: 20 * Math.log10(peak || 1e-9), lean: 10 * Math.log10((side[1] + 1e-15) / (side[0] + 1e-15)) };
  };
  window.energy = (buf, from, to) => { let e = 0; for (const c of [0, 1]) { const d = buf.getChannelData(c); for (let i = Math.floor(from * SR); i < Math.min(d.length, to * SR); i++) e += d[i] * d[i]; } return 10 * Math.log10(e + 1e-15); };
};
/** The front page has music of its own, and is told to keep it to itself: it would play it into whatever is being recorded. */
const kit = async (browser) => { const p = await browser.newPage(); await p.addInitScript(() => localStorage.setItem('music', 'off')); await p.route(/gstatic|firebase|googleapis/, r => r.abort()); await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' }); await p.evaluate(KIT); return p; };

const checks = {
  /* every name a story uses is a name there is */
  async names(browser) {
    const p = await kit(browser);
    const bad = await p.evaluate(async (ALL) => {
      const N = SOUND.names, has = (list, x) => list.includes(x), out = [], vfx = Object.keys(ROOM_VFX);
      const said = x => x === 'it' || has(N.things, x);
      for (const id of ALL) {
        const s = await loadStory(id), at = (w) => `${id} ${w}`;
        for (const key of ['ambience', 'acoustics', 'events']) if (!s[key] || s[key].length !== s.rooms.length) out.push(at(`has ${key} for ${(s[key] || []).length} of its ${s.rooms.length} rooms`));
        s.ambience.forEach((a, i) => Object.keys(a).forEach(b => has(N.beds, b) || out.push(at(`room ${i + 1} lies on a bed of "${b}"`))));
        s.events.forEach((ev, i) => {
          if (ev.length < 5) out.push(at(`room ${i + 1} has only ${ev.length} things that can happen in it`));
          if (new Set(ev.map(e => e.s)).size !== ev.length) out.push(at(`room ${i + 1} lists the same sound twice`));
          ev.forEach(e => { if (!has(N.things, e.s)) out.push(at(`room ${i + 1} asks for "${e.s}"`)); if (e.v && !has(vfx, e.v)) out.push(at(`room ${i + 1} shows "${e.v}"`)); if (!(e.far >= 0 && e.far <= 1)) out.push(at(`room ${i + 1}: how far off is "${e.s}"?`)); });
        });
        if ((s.strikes || []).length !== s.rooms.length) out.push(at(`has light for ${(s.strikes || []).length} of its ${s.rooms.length} rooms`));
        else s.strikes.forEach((l, i) => { if (!LIGHTS[l.k] || l.k === 'slow') out.push(at(`room ${i + 1} is lit by a "${l.k}"`)); for (const x of [l.s, l.hit]) if (x !== undefined && !has(N.things, x)) out.push(at(`room ${i + 1}'s light sounds like "${x}"`)); if (!l.s || !(l.c.length === 3 && l.c.every(v => v > 0 && v < 256))) out.push(at(`room ${i + 1}'s light has no sound, or no colour`)); });
        if (!has(N.opens, s.finale)) out.push(at(`gets away to the sound of "${s.finale}"`));
        if (s.intrusions.keeps && !has(N.beds, s.intrusions.keeps)) out.push(at(`keeps "${s.intrusions.keeps}" when the lights fail`));
        if (!has(N.it, id)) out.push(at('has something in it with no sound of its own'));
        s.wrongSounds.forEach((x, i) => said(x) || out.push(at(`wrong try ${i + 1} plays "${x}"`)));
        if (s.wrongSounds.length !== s.wrongBeats.length) out.push(at('has more lines for a wrong try than sounds'));
        for (const r of s.rooms) {
          if (r.entrySound && !said(r.entrySound)) out.push(at(`${r.id} opens on "${r.entrySound}"`));
          for (const o of r.objects.filter(o => o.puzzle)) {
            if (!has(N.opens, o.puzzle.opens)) out.push(at(`${o.id} opens with "${o.puzzle.opens}"`));
            if (o.puzzle.feel && !has(N.hands, o.puzzle.feel)) out.push(at(`${o.id} feels like "${o.puzzle.feel}"`));
            if (o.puzzle.beatSound && !said(o.puzzle.beatSound)) out.push(at(`${o.id}'s line plays "${o.puzzle.beatSound}"`));
          }
        }
        const used = s.rooms.flatMap(r => r.objects.filter(o => o.puzzle).map(o => o.puzzle.opens));
        if (new Set(used).size < Math.min(8, used.length)) out.push(at(`opens ${used.length} locks with only ${new Set(used).size} sounds`));
      }
      return out;
    }, ALL);
    check('every sound a story asks for is one there is, and every lock has its own way of opening', !bad.length, bad.slice(0, 6).join('; '));
    // and the other way about: nothing is made that nobody ever hears
    const read = (f) => require('fs').readFileSync(require('path').join(__dirname, '..', f), 'utf8');
    const text = ALL.flatMap(id => [read(`scenarios/${id}.js`), read(`pairs/${id}.js`)]).concat(read('lib/locks.js'), read('index.html'), read('lib/sound.js').replace(/^    [a-z]+\((v|to).*?\) \{/gm, '')).join('\n');
    const dead = await p.evaluate(() => SOUND.names).then(N => ['things', 'opens', 'hands', 'beds'].flatMap(g => N[g].filter(n => !new RegExp(`'${n}'|[{ ]${n}:\\.\\d|(THINGS|HANDS)\\.${n}\\b`).test(text)).map(n => `${g}.${n}`)));
    check('and there is none that nothing uses', !dead.length, dead.join(', '));
    await p.close();
  },

  /* each of them, heard on its own */
  async levels(browser) {
    const parts = [['things', 0], ['things', 1], ['opens', 0], ['hands', 0]];
    const rows = (await Promise.all(parts.map(async ([group, part]) => {
      const p = await kit(browser);
      const got = await p.evaluate(async ([group, part]) => {
        const names = SOUND.names[group].filter((_, i) => group !== 'things' || i % 2 === part), out = [];
        for (const k of names) {
          const runs = [];
          for (let r = 0; r < 2; r++) runs.push(await render(group === 'hands' ? 1.2 : 5, 'midnight', () => (group === 'things' ? SOUND.play(k, { at: 0, far: 0.35 }) : group === 'opens' ? SOUND.open(k) : SOUND.lock(k, { i: 3, on: true }))));
          const m = runs.map(measure), a = runs[0].getChannelData(0), b = runs[1].getChannelData(0);
          let same = true; for (let i = 0; i < a.length; i += 7) if (Math.abs(a[i] - b[i]) > 1e-4) { same = false; break; }
          out.push({ group, k, loud: Math.max(m[0].loud, m[1].loud), small: Math.max(m[0].small, m[1].small), peak: Math.max(m[0].peak, m[1].peak), same });
        }
        return out;
      }, [group, part]);
      await p.close(); return got;
    }))).flat();
    const range = { things: [-56, -24], opens: [-35, -17], hands: [-51, -28] }, say = (l) => l.map(r => `${r.k} ${r.loud.toFixed(0)}`).join(', ');
    for (const g of Object.keys(range)) { const off = rows.filter(r => r.group === g && !(r.loud > range[g][0] && r.loud < range[g][1])); check(`all ${rows.filter(r => r.group === g).length} ${g} sit between ${range[g][0]} and ${range[g][1]} LUFS`, !off.length, say(off)); }
    const torn = rows.filter(r => r.peak > -2); check('none of them tears', !torn.length, torn.map(r => `${r.k} peaks at ${r.peak.toFixed(1)} dB`).join(', '));
    const lost = rows.filter(r => r.small < (r.group === 'opens' ? -44 : -58)); check('and all of them can still be heard on a laptop', !lost.length, lost.map(r => `${r.k} ${r.small.toFixed(0)}`).join(', '));
    const twins = rows.filter(r => r.group === 'things' && r.same); check('nothing that happens in a room is the same twice', !twins.length, say(twins));
  },

  /* the two that are made as they are needed: a voice on a radio set, and an engine pulling */
  async twoEnds(browser) {
    const p = await kit(browser);
    const got = await p.evaluate(async () => {
      const one = async (fn) => { const m = []; for (let i = 0; i < 4; i++) m.push(measure(await render(1.5, 'erebus', fn))); return { loud: m.reduce((a, b) => a + b.loud, 0) / 4, small: Math.max(...m.map(x => x.small)), peak: Math.max(...m.map(x => x.peak)) }; };
      return { clear: await one(() => SOUND.talk(1)), poor: await one(() => SOUND.talk(0.15)), hard: await one(() => SOUND.chuff(1)), shut: await one(() => SOUND.chuff(0.15)) };
    });
    const say = Object.entries(got).map(([k, m]) => `${k} ${m.loud.toFixed(0)}`).join(', ');
    check('the voice on the radio comes up as a set is turned toward it', got.clear.loud - got.poor.loud > 6, say);
    check('and the engine can be heard to pull', got.hard.loud - got.shut.loud > 4, say);
    check('they sit with everything else that is in your hands', [got.clear, got.hard].every(m => m.loud > -51 && m.loud < -24 && m.peak < -2 && m.small > -58), say + `; peaks ${got.clear.peak.toFixed(1)}, ${got.hard.peak.toFixed(1)}; on a laptop ${got.clear.small.toFixed(0)}, ${got.hard.small.toFixed(0)}`);
    await p.close();
  },

  /* where a sound is, and what the room does to it */
  async place(browser) {
    const p = await kit(browser);
    const got = await p.evaluate(async () => {
      const one = (o, s = 3) => render(s, 'prospero', () => SOUND.play('clank', o)), avg = async (o, f) => { const v = []; for (let i = 0; i < 4; i++) v.push(f(measure(await one(o)))); return v.reduce((a, b) => a + b) / v.length; };
      const HALL = { size: 2.9, tone: 3400, pre: 0.03, wet: 0.3 }, tail = async (walls, phone) => { const b = await render(3, 'prospero', () => { if (phone) { SOUND.onPhone(); } SOUND.room('prospero', { ambience: {}, acoustics: walls }); SOUND.lock('wheel'); }); return energy(b, 0.45, 1.6) - energy(b, 0, 0.2); };
      const it = []; for (const near of [0.12, 0.38, 0.62, 0.86]) { const v = []; for (let i = 0; i < 3; i++) v.push(measure(await render(5, 'vorstag', () => SOUND.it(near, { at: 0 }))).loud); it.push(v.reduce((a, b) => a + b) / 3); }
      return { left: await avg({ at: -0.9, far: 0.2 }, m => m.lean), right: await avg({ at: 0.9, far: 0.2 }, m => m.lean), near: await avg({ at: 0, far: 0 }, m => m.loud), far: await avg({ at: 0, far: 1 }, m => m.loud), hall: await tail(HALL), none: await tail(null), phone: await tail(HALL, true), it };
    });
    check('a thing on the left comes out of the left, and one on the right out of the right', got.left < -6 && got.right > 6, `${got.left.toFixed(1)} and ${got.right.toFixed(1)} dB`);
    check('a thing further off is quieter', got.near - got.far > 6, `${got.near.toFixed(1)} against ${got.far.toFixed(1)}`);
    check('a click in the pod bay rings on after it, and in the open it does not', got.hall - got.none > 15, `${got.hall.toFixed(0)} dB against ${got.none.toFixed(0)}`);
    check('a phone does not work out the room as well', Math.abs(got.phone - got.none) < 6, `${got.phone.toFixed(0)} dB against ${got.none.toFixed(0)}`);
    check('what is in the castle is louder in every room', got.it.every((v, i) => !i || v > got.it[i - 1] + 1), got.it.map(v => v.toFixed(0)).join(', '));
    await p.close();
  },

  /* how each story goes out: a tune of its own, two phrases and round again */
  async endings(browser) {
    const p = await kit(browser);
    const got = await p.evaluate(async (ALL) => {
      const out = [], tune = async (id, n) => render(SOUND.phrase(id) + 1, id, () => SOUND.phrase(id, n));
      // where the energy is, a twelfth of an octave at a time: enough to tell one tune from another
      const chroma = (buf, long) => { const x = buf.getChannelData(0), k = 24, all = []; for (let w = 0; w < k; w++) { const from = Math.floor((w + 0.3) * long / k * 44100), n = 8192, v = []; for (let m = 57; m < 81; m++) { const f = 440 * 2 ** ((m - 69) / 12), c = 2 * Math.cos(2 * Math.PI * f / 44100); let a = 0, b = 0; for (let i = 0; i < n; i++) { const t = (x[from + i] || 0) + c * a - b; b = a; a = t; } v.push(a * a + b * b - c * a * b); } const s = Math.sqrt(v.reduce((q, r) => q + r * r, 0)) || 1; all.push(...v.map(q => q / s)); } return all; };
      const alike = (a, b) => { let s = 0, m = 0, n = 0; a.forEach((v, i) => { s += v * b[i]; m += v * v; n += b[i] * b[i]; }); return s / Math.sqrt(m * n || 1); };
      for (const id of ALL) {
        SOUND.into(new OfflineAudioContext(2, 44100, 44100), id); const long = SOUND.phrase(id), one = await tune(id, 0), two = await tune(id, 1), quiet = [];
        // laid end to end, the way it goes on behind the score card: is there a hole in it?
        const run = await render(long * 3 + 1, id, () => { for (let i = 0; i < 3; i++) SOUND.phrase(id, i, i * long); }); for (let t = 0.6; t < long * 3 - 0.5; t += 0.4) quiet.push(energy(run, t, t + 0.4));
        out.push({ id, long, m: measure(run), hole: Math.max(...quiet) - Math.min(...quiet), one: chroma(one, long), same: alike(chroma(one, long), chroma(two, long)) });
      }
      // two of them are tunes somebody has already had to learn: the organ's, and hers. The same notes, in the same order
      const learnt = {};
      for (const [id, when] of [['vorstag', [0, 1.4, 2.8, 4.2, 5.6, 7, 8.4]], ['midnight', [0, 2, 4, 6, 7]]]) {
        const tool = (await loadStory(id)).rooms.flatMap(r => r.objects).map(o => o.puzzle && o.puzzle.inside && o.puzzle.inside.tool).find(t => t && t.type === 'listen' && t.notes.length === when.length), all = [...new Set(tool.notes)].map(Math.round), x = (await tune(id, 0)).getChannelData(0);
        const at = (f, t) => { const c = 2 * Math.cos(2 * Math.PI * f / 44100), from = Math.floor((t + 0.12) * 44100); let a = 0, b = 0; for (let i = 0; i < 11025; i++) { const v = x[from + i] + c * a - b; b = a; a = v; } return a * a + b * b - c * a * b; };
        learnt[id] = { is: when.map(t => all.slice().sort((p, q) => at(q, t) - at(p, t))[0]).join(), should: tool.notes.map(Math.round).join() };
      }
      window.__learnt = learnt;
      return out.map((r, i) => ({ ...r, one: null, like: out.filter((q, k) => k !== i).map(q => [q.id, alike(r.one, q.one)]).sort((a, b) => b[1] - a[1])[0] }));
    }, ALL);
    check('five stories, five tunes to go out on', got.every(r => r.long > 4 && r.like[1] < 0.75), got.map(r => `${r.id} is ${r.like[1].toFixed(2)} like ${r.like[0]}`).join(', '));
    check('all about as loud as each other, over the wind and under the thunder', got.every(r => r.m.loud > -29 && r.m.loud < -22), got.map(r => `${r.id} ${r.m.loud.toFixed(1)}`).join(', '));
    check('on a laptop too', got.every(r => r.m.small > -33), got.map(r => `${r.id} ${r.m.small.toFixed(1)}`).join(', '));
    check('none of them tears', got.every(r => r.m.peak < -6), got.map(r => `${r.id} ${r.m.peak.toFixed(1)}`).join(', '));
    check('none of them stops between one phrase and the next', got.every(r => r.hole < 26), got.map(r => `${r.id} ${r.hole.toFixed(0)}`).join(', '));
    const learnt = await p.evaluate(() => window.__learnt);
    check('the organ and the piano play what the crew had to learn, note for note', Object.values(learnt).every(l => l.is === l.should), JSON.stringify(learnt));
    check('and the second phrase is not the first one again', got.every(r => r.same < 0.95), got.map(r => `${r.id} ${r.same.toFixed(2)}`).join(', '));
    await p.close();
  },

  /* the front page's: a waltz that begins with a word, and five instruments to hand it round */
  async overture(browser) {
    const p = await kit(browser);
    const got = await p.evaluate(async () => {
      await fetchScript('lib/overture.js');
      const O = OVERTURE, notes = O.BEATS.flatMap((b, i) => b.tune.map((n) => ({ f: n.f, at: i + n.w, to: i + n.w + n.d, by: O.turn(i) }))), out = { crossed: notes.filter((n, i) => i && notes[i - 1].to > n.at + 1e-6).length, bars: O.BEATS.length / 3, says: {} };
      // the word, as it was hidden: the alphabet written out under the names of the seven notes
      const name = (f) => 'A,A#,B,C,C#,D,D#,E,F,F#,G,G#'.split(',')[((Math.round(12 * Math.log2(f / 440)) % 12) + 12) % 12];
      out.word = [notes.slice(0, 5).map((n) => name(n.f)).join(' '), [...'NIGHT'].map((l) => 'ABCDEFG'[(l.charCodeAt(0) - 65) % 7]).join(' ')];
      out.by = [notes.slice(0, 5).map((n) => n.by).join(), SCENARIOS.slice().sort((a, b) => a.letter.x - b.letter.x).map((s) => s.id).join()];
      const score = (from, n) => () => { SOUND.room(null, { acoustics: O.HALL }); const d = SOUND.kit.door(O.WET); d.gain.value = 1; for (let i = 0, w = 0.1; i < n; i++) { O.beat(from + i, w, d); w += O.long(from + i); } };
      const kept = O.BEATS.map((b) => ({ ...b })), only = (what) => O.BEATS.forEach((b, i) => { const k = kept[i]; b.tune = what === 'rest' ? [] : k.tune; b.bass = what === 'tune' ? 0 : k.bass; b.chord = what === 'tune' ? null : k.chord; b.more = what ? [] : k.more; });
      for (const id of O.WORD) { O.who = id; const m = {}; for (const what of ['', 'tune', 'rest']) { only(what); m[what || 'all'] = measure(await render(9, null, score(12, 16))); } out.says[id] = m; }
      only(''); O.who = null;
      // round the corner: the last page and the first
      const n = O.BEATS.length, run = await render(18, null, score(n - 9, 34)), quiet = []; for (let t = 0.6; t < 16; t += 0.4) quiet.push(energy(run, t, t + 0.4)); out.hole = Math.max(...quiet) - Math.min(...quiet);
      return out;
    });
    const all = Object.entries(got.says), say = (f) => all.map(([id, m]) => `${id} ${f(m).toFixed(1)}`).join(', '), spread = (f) => Math.max(...all.map(([, m]) => f(m))) - Math.min(...all.map(([, m]) => f(m)));
    check('the front page\'s tune begins with the word NIGHT, and each letter is played by its own story', got.word[0] === got.word[1] && got.by[0] === got.by[1], [...got.word, ...got.by].join(' | '));
    check('it is whole bars, and no note of it treads on the next', got.bars === Math.round(got.bars) && got.bars >= 32 && !got.crossed, `${got.bars} bars, ${got.crossed} crossed`);
    check('whoever has it, it is as loud as the tunes at the end', all.every(([, m]) => m.all.loud > -29 && m.all.loud < -21) && spread((m) => m.all.loud) < 3, say((m) => m.all.loud));
    check('on a laptop too', all.every(([, m]) => m.all.small > -32), say((m) => m.all.small));
    check('and stands clear of what goes on under it', all.every(([, m]) => m.tune.small - m.rest.small > 2.5), say((m) => m.tune.small - m.rest.small));
    check('it does not tear', all.every(([, m]) => m.all.peak < -6), say((m) => m.all.peak));
    check('and it goes round without a hole in it', got.hole < 26, got.hole.toFixed(0) + ' dB');
    await p.close();
  },

  /* it has to be cheap: this is the busiest room there is, all of it at once */
  async cost(browser) {
    const p = await kit(browser);
    const got = await p.evaluate(async () => {
      const out = {};
      // the quickest of three: whatever else the computer has to do can only make it slower
      for (const id of ['midnight', 'vorstag', 'prospero']) for (let go = 0; go < 3; go++) {
        const s = await loadStory(id), r = 3, c = new OfflineAudioContext(2, 44100 * 20, 44100), best = out[id] || [Infinity, Infinity, -Infinity];
        SOUND.into(c, id); const t0 = performance.now(); SOUND.room(id, { ambience: s.ambience[r], acoustics: s.acoustics[r] });
        const build = performance.now() - t0; for (const e of s.events[r]) SOUND.play(e.s, e); SOUND.it(0.9); SOUND.open('airlock');
        const t = performance.now(); const buf = await c.startRendering(), took = (performance.now() - t) / 20000 * 100; out[id] = [Math.min(best[0], took), Math.min(best[1], build), Math.max(best[2], measure(buf).peak)];
      }
      return out;
    });
    // and the front page's music, laid down half a second ahead of itself as it is on the page
    const tune = await p.evaluate(async () => {
      await fetchScript('lib/overture.js'); const secs = 12, O = OVERTURE; let best = Infinity;
      for (let go = 0; go < 3; go++) { const c = new OfflineAudioContext(2, 44100 * secs, 44100); SOUND.into(c, null); SOUND.room(null, { acoustics: O.HALL });
      const d = SOUND.kit.door(O.WET); d.gain.value = 1; let n = 12, next = 0.1; const lay = () => { while (next < c.currentTime + 0.6 && next < secs - 0.6) { O.beat(n, next - c.currentTime, d); next += O.long(n++); } };
      lay(); for (let t = 0.128; t < secs - 0.3; t += 0.128) c.suspend(t).then(() => { lay(); c.resume(); });
      const t = performance.now(); await c.startRendering(); best = Math.min(best, (performance.now() - t) / (secs * 1000) * 100); }
      return best;
    });
    check(`the front page's music takes under a fifth of one (${tune.toFixed(1)}%)`, tune < 20, tune.toFixed(1) + '%');
    const line = Object.entries(got).map(([k, v]) => `${k} ${v[0].toFixed(1)}%`).join(', ');
    check(`the busiest rooms take a few hundredths of one processor (${line})`, Object.values(got).every(v => v[0] < 12), line);
    check('and are ready in the time it takes to press a button', Object.values(got).every(v => v[1] < 400), Object.values(got).map(v => Math.round(v[1]) + 'ms').join(', '));
    check('with everything going at once, nothing tears', Object.values(got).every(v => v[2] < -0.5), Object.values(got).map(v => v[2].toFixed(1)).join(', '));
    await p.close();
  },

  /* eleven minutes in every room, on a clock that can be hurried: only the room's own timers, one after another */
  async eleven(browser) {
    const p = await kit(browser);
    for (const id of ALL) {
      const rooms = await p.evaluate(async (id) => {
        ACTIVE = await loadStory(id); wearScenario(); window.showBeat = () => {};
        const real = { set: window.setTimeout, clear: window.clearTimeout, now: Date.now, play: SOUND.play, it: SOUND.it }, out = [];
        for (let r = 0; r < 4; r++) {
          const base = real.now.call(Date), heard = [], it = []; let now = 0, n = 0, due = [];
          S.roomIndex = r; S.finished = false; S.isPhone = false; renderScene(); clearTimeout(roomEventTimer);
          window.setTimeout = (fn, ms) => { due.push({ at: now + (ms || 0), fn, id: ++n }); return n; }; window.clearTimeout = (k) => { due = due.filter(d => d.id !== k); }; Date.now = () => base + now;
          SOUND.play = (x) => heard.push(x); SOUND.it = (near) => it.push(near);
          startRoomEvents(r);
          for (;;) { due.sort((a, b) => a.at - b.at); const d = due.shift(); if (!d || d.at > 11 * 60000) break; now = d.at; d.fn(); }
          window.setTimeout = real.set; window.clearTimeout = real.clear; Date.now = real.now; SOUND.play = real.play; SOUND.it = real.it;
          const count = {}; heard.forEach(x => { count[x] = (count[x] || 0) + 1; });
          out.push({ total: heard.length, most: Object.entries(count).sort((a, b) => b[1] - a[1])[0], kinds: Object.keys(count).length, twice: heard.filter((x, i) => i && heard[i - 1] === x).length, it });
        }
        return out;
      }, id);
      check(`${id}: eleven minutes in a room never plays one thing twice running, nor any more than 32 times`, rooms.every(r => !r.twice && r.most[1] <= 32 && r.kinds >= 5), rooms.map(r => `${r.most.join(' ')} of ${r.total}, ${r.kinds} kinds, ${r.twice} doubled`).join('; '));
      check(`${id}: a sound every few seconds, not a wall of them`, rooms.every(r => r.total >= 55 && r.total <= 130), rooms.map(r => r.total).join(', '));
      check(`${id}: and a few times it is not the room at all, and nearer in each one`, rooms.every((r, i) => r.it.length >= 2 && r.it.length <= 7 && (!i || r.it[0] > rooms[i - 1].it[0])), rooms.map(r => `${r.it.length} at ${r.it[0]}`).join(', '));
    }
    await p.close();
  },

  /* the screen plays the place, and a phone plays what is in your hands */
  async devices(browser) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); await ctx.route(/gstatic|firebase|googleapis/, r => r.abort());
    const errors = [], h = await ctx.newPage(); h.on('pageerror', e => errors.push(e.message));
    await h.goto(BASE + '/?s=midnight'); await h.click('#start-btn'); await until(h, () => S.code && NET.state.host.id === NET.playerId);
    const ph = await ctx.newPage(); ph.on('pageerror', e => errors.push(e.message)); await ph.setViewportSize({ width: 390, height: 800 });
    await ph.goto(BASE + '/?join=' + await h.evaluate(() => S.code)); await ph.click('#join-btn'); await until(ph, () => S.isPhone);
    const spy = () => { window.__did = []; for (const k of ['play', 'it', 'open', 'lock', 'held', 'hush', 'blackout']) { const was = SOUND[k]; SOUND[k] = function (...a) { window.__did.push([k, a[0]]); return was.apply(SOUND, a); }; } };
    await h.evaluate(spy); await ph.evaluate(spy);
    await h.click('#qr-done'); await until(ph, () => S.started); await h.click('#enter-room-btn'); await h.evaluate(() => clearBeats());
    check('the screen plays everything, and a phone only what is in your hands', await h.evaluate(() => SOUND.full) && await ph.evaluate(() => SOUND.mode === 'locks' && !SOUND.full && document.getElementById('mute-btn').title === 'Sound: locks only'));
    await ph.evaluate(() => solvePuzzle(currentRoom().objects.find(o => o.id === 'mailcage'))); await until(h, () => S.solved.has('mailcage'));
    check('a lock opened on a phone opens on the screen as well', await h.evaluate(() => window.__did.some(d => d[0] === 'open' && d[1] === 'hinge')));
    await h.waitForTimeout(6200);
    check('and a phone leaves the room to the screen', await h.evaluate(() => window.__did.some(d => d[0] === 'play')) && !(await ph.evaluate(() => window.__did.some(d => d[0] === 'play' || d[0] === 'it'))));
    await ph.evaluate(() => closeModal());
    const turn = async () => { await ph.click('#mute-btn'); return ph.evaluate(() => [SOUND.mode, document.getElementById('mute-btn').innerHTML, document.getElementById('sound-note').textContent]); };
    const turns = [await turn(), await turn(), await turn()];
    check('its button goes from locks, to everything, to off, and says which', JSON.stringify(turns.map(t => t[0])) === '["all","off","locks"]' && turns.every(t => /^Sound: /.test(t[2])) && new Set(turns.map(t => t[1])).size === 3, JSON.stringify(turns));
    await h.evaluate(() => { window.__did.length = 0; enterRoom(1); const c = document.getElementById('room-card'); if (c) c.remove(); S.solved.add('berth13').add('gramophone'); openModal('bellpanel'); });
    const quiet = await h.evaluate(() => window.__did.filter(d => d[0] === 'hush').map(d => d[1]).pop()); await h.evaluate(() => closeModal());
    check('the room stands back while somebody is listening for something, and comes back after', quiet === true && await h.evaluate(() => window.__did.filter(d => d[0] === 'hush').map(d => d[1]).pop()) === false);
    check('no JS errors', !errors.length, errors.join(' | '));
    await ctx.close();
  },
};

(async () => {
  const browser = await launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const want = process.argv.slice(2).filter(a => checks[a]);
  // the one that times things goes by itself; the rest can share
  const all = want.length ? want : Object.keys(checks);
  for (const name of all.filter(n => n === 'cost')) await checks[name](browser);
  await Promise.all(all.filter(n => n !== 'cost').map(name => checks[name](browser).catch(e => check(name, false, e.message.split('\n')[0]))));
  await browser.close();
  console.log(failed ? `\n${failed} FAILED` : '\nevery room can be heard, and no two of them sound the same');
  process.exit(failed ? 1 : 0);
})();
