/* A story arrives when somebody opens it, and not before.

   The front page used to carry all five stories so that somebody could play
   one. Now it has a list (scenarios/index.js) and each story's rooms come with
   the click — so what has to be true is that nothing extra is fetched, that a
   slow story is waited for, and that one that never arrives says so and can be
   tried again: on the title screen, on a phone that is joining, and on a
   device taking over the shared screen.

   The locks with two ends (pairs/) come later still, once a crew is in the
   game; the same goes for them, from the lock that is waiting for one.

     node dev-server.js &            # port 8787, or BASE=http://…
     node tests/loading.js
*/
const { launch } = require('./browser');
const BASE = process.env.BASE || 'http://localhost:8787';
const ALL = ['eldermoor', 'prospero', 'vorstag', 'erebus', 'midnight'];

let failed = 0;
const check = (what, pass, detail) => { if (!pass) failed++; console.log(`  ${pass ? 'ok  ' : 'FAIL'} ${what}${pass || detail === undefined ? '' : ` — ${detail}`}`); };
const until = (p, fn, arg, ms = 6000) => p.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);
const shown = (p, id) => p.evaluate((id) => !document.getElementById(id).classList.contains('hidden'), id);

/** A page that remembers which stories it asked for; `story` can hold one up or lose it. */
async function open(browser, url, story, size = { width: 1280, height: 720 }) {
  const ctx = await browser.newContext({ viewport: size });
  await ctx.route(/gstatic\.com|firebaseio\.com|firebasedatabase\.app/, (r) => r.abort());
  const asked = [], errors = [], sent = [];
  ctx.on('request', (r) => sent.push(new URL(r.url()).pathname));
  await ctx.route(/scenarios\/[a-z]+\.js/, async (r) => {
    const id = /scenarios\/([a-z]+)\.js/.exec(r.request().url())[1];
    if (id !== 'index') { asked.push(id); if (story) return story(r, asked.length); }
    return r.continue();
  });
  const p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(BASE + url, { waitUntil: 'domcontentloaded' });      // not 'load', which would wait for the story as well
  return { p, ctx, asked, errors, sent };
}
/** A story that is slow: it comes when the test says so, however busy the computer is. */
const held = () => { let go; const free = new Promise((f) => { go = f; }), story = async (r) => { await free; return r.continue().catch(() => {}); }; return { story, go }; };

/** A game somebody is already hosting, for a phone to join. */
async function hosted(browser) {
  const h = await open(browser, '/?s=midnight');
  await h.p.click('#start-btn');
  await until(h.p, () => S.code && NET.state.host.id === NET.playerId);
  await h.p.click('#qr-done');
  return { ...h, code: await h.p.evaluate(() => S.code) };
}

const checks = {
  async front(b) {
    const { p, ctx, asked, errors } = await open(b, '/');
    const cards = await p.$$eval('.hub-card', (cs) => cs.map((c) => ({ id: c.dataset.scenario, h3: c.querySelector('h3').textContent, meta: c.querySelector('.meta').textContent, art: !!c.querySelector('svg') })));
    check('the front page shows all five stories', cards.length === 5 && cards.every((c) => c.art && c.h3.length > 6 && /^\d+ locks$/.test(c.meta.trim())), JSON.stringify(cards));
    check('and has downloaded none of them', asked.length === 0, asked.join(', '));
    await p.click('.hub-card[data-scenario="vorstag"]');
    check('picking one opens it', await until(p, () => !document.getElementById('start-btn').disabled && document.querySelectorAll('#title-story p').length > 0));
    check('and downloads only that one, once', asked.join() === 'vorstag', asked.join(', '));
    await p.click('#back-btn'); await p.click('.hub-card[data-scenario="erebus"]');
    await until(p, () => ACTIVE.id === 'erebus' && !document.getElementById('start-btn').disabled);
    const now = await p.evaluate(() => [document.getElementById('title-h1').textContent, document.getElementById('title-story').textContent.length > 100, ACTIVE.rooms.length]);
    check('going back and picking another opens that one', now[0] === 'Station Erebus' && now[1] && now[2] === 4, JSON.stringify(now));
    check('no JS errors on the front page', !errors.length, errors.join(' | '));
    await ctx.close();
  },
  async every(b) {
    for (const id of ALL) {
      const { p, ctx, asked, errors } = await open(b, '/?s=' + id);
      const up = await until(p, (id) => ACTIVE && ACTIVE.id === id && ACTIVE.rooms && !document.getElementById('start-btn').disabled, id);
      check(`?s=${id} opens straight onto it, and fetches nothing else`, up && new Set(asked).size === 1 && !errors.length, `${asked.join(', ')} ${errors.join(' | ')}`);
      await ctx.close();
    }
  },
  async slow(b) {
    const one = held(), { p, ctx } = await open(b, '/?s=prospero', one.story);
    check('a slow story: its name is up at once, and BEGIN waits', await until(p, () => document.getElementById('title-h1').textContent === 'Derelict: The Prospero' && document.getElementById('start-btn').disabled && !ACTIVE.rooms));
    one.go(); check('then it opens', await until(p, () => !document.getElementById('start-btn').disabled && ACTIVE.rooms));
    await ctx.close();
    const two = held(), b2 = await open(b, '/', two.story);
    await b2.p.click('.hub-card[data-scenario="midnight"]'); await b2.p.click('#back-btn');
    two.go(); await until(b2.p, () => SCENARIOS.find((s) => s.id === 'midnight').rooms); await b2.p.waitForTimeout(300);
    check('going back before it arrives stays back', await shown(b2.p, 'hub-screen') && !(await shown(b2.p, 'start-screen')));
    await b2.ctx.close();
  },
  async lost(b) {
    const { p, ctx } = await open(b, '/?s=eldermoor', (r, n) => (n === 1 ? r.abort() : r.continue()));
    const said = await until(p, () => /did not arrive/.test(document.getElementById('title-story').textContent));
    check('a story that never arrives says so, and BEGIN stays shut', said && await p.evaluate(() => document.getElementById('start-btn').disabled));
    await p.click('#title-story button');
    check('and TRY AGAIN tries again', await until(p, () => !document.getElementById('start-btn').disabled && document.querySelectorAll('#title-story p').length > 1));
    await ctx.close();
  },
  async phone(b) {
    const h = await hosted(b);
    const small = { width: 390, height: 800 };
    const its = held(), slow = await open(b, '/?join=' + h.code, its.story, small);
    await slow.p.waitForSelector('#join-btn', { state: 'visible' });
    check('a phone can type its name while the story is still arriving', await slow.p.evaluate(() => !ACTIVE.rooms && document.getElementById('join-sub').textContent === 'The Midnight Special' && document.querySelectorAll('#join-emoji button').length === 12));
    await slow.p.fill('#join-name', 'Mo'); await slow.p.click('#join-btn'); its.go();
    check('and goes in once it has', await until(slow.p, () => S.started && document.querySelectorAll('.ph-card').length > 0));
    check('a phone downloads one story, not five', slow.asked.join() === 'midnight', slow.asked.join(', '));
    await slow.ctx.close();
    const lost = await open(b, '/?join=' + h.code, (r, n) => (n <= 2 ? r.abort() : r.continue()), small);
    await lost.p.waitForSelector('#join-btn', { state: 'visible' });
    await lost.p.waitForTimeout(150); await lost.p.click('#join-btn');
    check('a phone whose story is lost says so, and has not joined', await until(lost.p, () => /did not arrive/.test(document.getElementById('join-note').textContent)) && await lost.p.evaluate(() => !S.isPhone));
    await lost.p.click('#join-btn');
    check('and pressing JOIN again gets it in', await until(lost.p, () => S.started && document.querySelectorAll('.ph-card').length > 0));
    await lost.ctx.close();
    const take = await open(b, '/?host=' + h.code, (r) => r.abort());
    check('taking over with no story to show says so, and leaves the screen to whoever has it',
      await until(take.p, () => /did not arrive/i.test(document.getElementById('join-title').textContent)) && await h.p.evaluate(() => NET.state.host.id === NET.playerId));
    await take.ctx.close(); await h.ctx.close();
  },
  /* A lock with two ends: nobody waits for one on the way in, and one that is lost says so and can be asked for again. */
  async pairs(b) {
    const two = (sent) => sent.filter((f) => /pair/.test(f)), toLock = (p) => p.evaluate(() => { window.showBeat = () => {}; S.solved.clear(); enterRoom(2); document.getElementById('card-root').innerHTML = ''; openModal('forks'); });
    const a = await open(b, '/?s=vorstag'); await until(a.p, () => !document.getElementById('start-btn').disabled); await a.p.waitForTimeout(400);
    check('the locks with two ends are not part of the way in', !two(a.sent).length, two(a.sent).join(', '));
    await a.p.click('#start-btn'); await until(a.p, () => !!S.code); await a.p.click('#qr-done');
    check('they come once the crew is in, and only this story\'s', await until(a.p, () => window.PAIR && PAIR.has('vorstag')) && two(a.sent).join() === '/lib/pair.js,/pairs/vorstag.js', two(a.sent).join(', '));
    await toLock(a.p); check('and the lock is there when it is opened', await until(a.p, () => document.querySelectorAll('#modal .pair-end').length === 2)); check('no JS errors on the way', !a.errors.length, a.errors.join(' | ')); await a.ctx.close();
    for (const [what, file] of [['how its locks work', /\/pairs\/[a-z]+\.js/], ['the part they share', /\/lib\/pair\.js/]]) {
      const l = await open(b, '/?s=vorstag'); let lose = true; await l.ctx.route(file, (r) => (lose ? r.abort() : r.continue()));
      await until(l.p, () => !document.getElementById('start-btn').disabled); await l.p.click('#start-btn'); await until(l.p, () => !!S.code); await l.p.click('#qr-done'); await toLock(l.p);
      check(`${what} never arrives: the lock says so`, await until(l.p, () => /did not arrive/.test((document.getElementById('pair-wait') || {}).textContent || '')));
      lose = false; await l.p.click('#pair-wait button', { timeout: 4000 }).catch(() => {}); check('and TRY AGAIN opens it', await until(l.p, () => document.querySelectorAll('#modal .pair-end').length === 2)); await l.ctx.close();
    }
  },
};

(async () => {
  const browser = await launch();
  await Promise.all(Object.entries(checks).map(([name, fn]) => fn(browser).catch((e) => check(name, false, e.message.split('\n')[0]))));
  await browser.close();
  console.log(failed ? `\n${failed} FAILED` : '\neach story arrives when it is wanted, and only then');
  process.exit(failed ? 1 : 0);
})();
