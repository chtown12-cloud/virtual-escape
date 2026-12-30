/* Hands for the locks with two ends.

   `on(end)` is the page that has that end in front of it: the same one twice
   for somebody playing alone, two of them for a crew. Everything else is read
   out of the puzzle itself, the way a player reads it off the two pictures —
   and the crawler is driven by the words of its own last hint, so a hint that
   does not get you there fails here.

     open(on, lock)     work it, start to finish
     fumble(on, lock)   one honest mistake; false where a mistake costs nothing
     hurry(page, lock)  let the last mile go by faster than a train does
*/
const press = (on, end, what) => on(end).click(`#modal .pair-end[data-end="${end}"] [data-do="${what}"]`, { force: true, timeout: 6000 });
/** Wait until an end stands a certain way, as this page has heard it: test(me, arg). */
const until = (page, lock, end, test, arg, ms = 8000) => page.waitForFunction(({ lock, end, test, arg }) => {
  const k = window.PAIR && PAIR.kept[lock]; return !!k && !!new Function('me', 'arg', `return (${test})(me, arg)`)(k[end], arg);
}, { lock, end, test: String(test), arg }, { timeout: ms, polling: 30 });
const state = (page, lock, end) => page.evaluate(({ lock, end }) => ({ ...PAIR.kept[lock][end] }), { lock, end });
const data = (page, lock) => page.evaluate((lock) => { const o = ACTIVE.rooms.flatMap((r) => r.objects).find((x) => x.id === lock.split('/')[1]); return JSON.parse(JSON.stringify(o.puzzle)); }, lock);
const both = (on, ends) => [...new Set(ends.map(on))];

/** The rope on this winch with the picture this post's partner shows, k notches up. */
const rope = (p, end, k) => 'rope:' + p.ropes[end].indexOf(p.haul[end][k]);
async function heave(on, lock, p, ropes) {
  const [a, b] = p.ends.map((e) => e.id), was = (await state(on(a), lock, a)).ev;
  await press(on, a, ropes[0]); await press(on, b, ropes[1]);
  for (const page of both(on, [a, b])) await until(page, lock, a, (me, was) => me.ev > was, was);
}
/** "Ahead, right, left": what to press for each word of the crawler's hint. */
const TURNS = { ahead: 'f', right: 'rf', left: 'lf', 'straight on': 'f' };
const route = (hint) => [...hint.matchAll(/\b(ahead|right|left|straight on|triangle|square|circle)\b/g)].map((m) => m[1]);
async function drive(on, end, word) { for (const ch of TURNS[word]) await press(on, end, 'go:' + ch); }

const OPEN = {
  async 'eldermoor/gate'(on, p, lock) {
    const [a, b] = p.ends.map((e) => e.id);
    for (let k = 0; k < p.haul[a].length; k++) await heave(on, lock, p, [rope(p, a, k), rope(p, b, k)]);
  },
  async 'prospero/crawler'(on, p, lock) {
    const [car, box] = p.ends.map((e) => e.id);
    for (const word of route(p.hints[2])) {
      const n = p.knockers.findIndex((k) => k.mark === word);
      if (n < 0) { await drive(on, car, word); continue; }
      await press(on, box, 'knock:' + n); await until(on(car), lock, car, (me, bit) => me.u & bit, 1 << n);
    }
    if ((await state(on(car), lock, car)).kind !== 'open') await press(on, car, 'go:f');      // "straight on to the wheel" is as far as it goes
  },
  async 'vorstag/forks'(on, p) {
    const ends = p.ends.map((e) => e.id);
    for (const [i, end] of ends.entries()) await press(on, end, 'set:' + p.notches[i]);
    for (const end of ends) await press(on, end, 'hit');
  },
  async 'erebus/radio'(on, p, lock) {
    const [a, b] = p.ends.map((e) => e.id);
    for (const [k, id] of p.voice.entries()) {
      for (const page of both(on, [a, b])) await until(page, lock, a, (me, k) => me.st === k, k);
      const pin = 'pin:' + p.marks.findIndex((m) => m.id === id);
      await press(on, a, pin); await press(on, b, pin);
    }
  },
  async 'midnight/whistle'(on, p, lock) {
    const [reg, book] = p.ends.map((e) => e.id), page = on(reg), rate = await page.evaluate((lock) => PAIR.defs[lock].rate || 1, lock);
    const at = await page.evaluate(({ lock, n }) => Array.from({ length: n }, (_, i) => PAIR.defs[lock].at(i)), { lock, n: p.road.length });
    for (const [i, id] of p.road.entries()) {
      const e = p.book.find((x) => x.id === id);
      await press(on, reg, 'lever:2');                                                         // no time to lose between them
      await until(page, lock, reg, (me, x) => me.x > x, at[i] - 9 * rate, 40000);
      await press(on, reg, 'lever:' + (e.way + 1));
      if (e.whistle) { await until(page, lock, reg, (me, x) => me.x > x, at[i] - 6 * rate, 20000); await press(on, book, 'whistle'); }
      await until(page, lock, reg, (me, i) => me.i > i || me.kind === 'home', i, 20000);
    }
  },
};
const FUMBLE = {
  async 'eldermoor/gate'(on, p, lock) {
    const [a, b] = p.ends.map((e) => e.id);
    const wrong = (end) => 'rope:' + ((p.ropes[end].indexOf(p.haul[end][0]) + 1) % p.ropes[end].length);
    await heave(on, lock, p, [wrong(a), wrong(b)]); return true;
  },
  async 'prospero/crawler'(on, p, lock) {      // up to where it would hear, and on without calling it away
    const [car] = p.ends.map((e) => e.id), words = route(p.hints[2]);
    for (const w of words.filter((x) => TURNS[x]).slice(0, 8)) { await drive(on, car, w); if ((await state(on(car), lock, car)).kind === 'caught') return true; }
    return false;
  },
  async 'erebus/radio'(on, p, lock) {
    const [a, b] = p.ends.map((e) => e.id), pin = 'pin:' + p.marks.findIndex((m) => !p.voice.includes(m.id)), was = (await state(on(a), lock, a)).ev;
    await press(on, a, pin); await press(on, b, pin);
    for (const page of both(on, [a, b])) await until(page, lock, a, (me, was) => me.ev > was, was);
    return true;
  },
  async 'midnight/whistle'(on, p, lock) {
    const [reg] = p.ends.map((e) => e.id), way = p.book.find((e) => e.id === p.road[0]).way;
    await press(on, reg, 'lever:' + (way === 0 ? 2 : 1));
    for (const page of both(on, p.ends.map((e) => e.id))) await until(page, lock, reg, (me) => me.n > 0, null, 30000);
    await until(on(reg), lock, reg, (me) => !me.bk, null, 12000);
    return true;
  },
  async 'vorstag/forks'() { return false; },
};

module.exports = {
  press, until, state, data,
  async open(on, lock) { await OPEN[lock](on, await data(on(null), lock), lock); },
  async fumble(on, lock) { return FUMBLE[lock](on, await data(on(null), lock), lock); },
  /** Time goes by `rate` times faster for the train and nothing else: what is judged in seconds still is. */
  hurry: (page, lock, rate = 3) => page.evaluate(({ lock, rate }) => { const d = PAIR.defs[lock]; if (!d || !d.tick || d.rate) return; const real = d.tick; d.rate = rate; d.tick = function (v, dt) { return real.call(this, v, dt * rate); }; }, { lock, rate }),
  locks: Object.keys(OPEN),
};
