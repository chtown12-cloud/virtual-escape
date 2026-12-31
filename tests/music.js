/* When the front page's music plays, and when it holds its tongue.

   What it sounds like is measured in tests/sound.js. This is about manners:
   that it waits to be let in, that it stops when it is told to and remembers
   being told, that six phones in a room are not six bands, and that it has
   gone by the time a game begins. And that nobody pays for it who is not going
   to hear it: the file comes after the picture, and on a phone not at all
   until somebody asks.

     node dev-server.js &            # port 8787, or BASE=http://…
     node tests/music.js
*/
const { launch } = require('./browser');
const BASE = process.env.BASE || 'http://localhost:8787';
const FILE = '/lib/overture.js', WORD = ['eldermoor', 'vorstag', 'prospero', 'midnight', 'erebus'];
const PHONE = { viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true };

let failed = 0;
const check = (what, pass, detail) => { if (!pass) failed++; console.log(`  ${pass ? 'ok  ' : 'FAIL'} ${what}${pass || detail === undefined ? '' : ` — ${detail}`}`); };
const until = (p, fn, arg, ms = 8000) => p.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);

async function open(browser, url = '/', o = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, ...o });
  await ctx.route(/gstatic\.com|firebaseio\.com|firebasedatabase\.app|googleapis/, (r) => r.abort());
  const p = await ctx.newPage(), sent = [], errors = [];
  p.on('pageerror', (e) => errors.push(e.message)); ctx.on('request', (r) => sent.push(new URL(r.url()).pathname));
  // whatever it lights, and for how long starting it held the page up
  await p.addInitScript(() => {
    window.LIT = []; new MutationObserver((l) => l.forEach((m) => { const c = m.target; if (c.classList && c.classList.contains('lit') && !LIT.includes(c.dataset.scenario)) LIT.push(c.dataset.scenario); })).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] });
    let o; Object.defineProperty(window, 'OVERTURE', { configurable: true, get: () => o, set(v) { const start = v.start; v.start = () => { const t = performance.now(); start(); window.HELD = performance.now() - t; }; o = v; } });
  });
  await p.goto(BASE + url);
  return { p, ctx, sent, errors, done: () => ctx.close() };
}
const on = (p) => p.evaluate(() => !!window.OVERTURE && OVERTURE.on), who = (p) => p.evaluate(() => OVERTURE.who), says = (p, at = HOME) => p.locator(at).textContent();
const plays = (p) => until(p, () => window.OVERTURE && OVERTURE.on && SOUND.context.state === 'running');
/** Long enough for it to have begun, if it was going to. */
const silent = async (p, ms = 1500) => { await p.waitForTimeout(ms); return !(await on(p)); };
const drawn = (p) => p.waitForSelector('.art.drawn', { state: 'attached' });
const SKY = [420, 8], HOME = '#hub-screen .tune:visible', STORY = '#title-top .tune';

const checks = {
  /* on a computer it comes with the first click, wherever that is */
  async computer(b) {
    const { p, sent, errors, done } = await open(b); await drawn(p);
    check('its file comes by itself, and after the picture', await until(p, () => !!window.OVERTURE) && sent.indexOf(FILE) > sent.indexOf('/lib/night.js'), sent.filter((f) => /lib/.test(f)).join(', '));
    check('nothing plays before somebody has touched the page', await silent(p) && await says(p) === 'Play the music');
    await p.mouse.click(...SKY);
    check('the first click brings it, and the switch says how to be rid of it', await plays(p) && await says(p) === 'Stop the music', await says(p));
    const held = await p.evaluate(() => window.HELD); check('it was ready: the page does not stop for it', held < 25, `${held} ms`);
    await until(p, () => LIT.length === 5 && !document.querySelector('.lit'));
    const lit = await p.evaluate(() => [LIT.join(), !!document.querySelector('.lit')]);
    check('its first five notes light the five letters, one after another', lit[0] === WORD.join() && !lit[1], lit.join(' '));
    await p.click(HOME);
    check('the switch stops it', !(await on(p)) && await says(p) === 'Play the music');
    await p.mouse.click(...SKY); check('and it stays stopped, whatever is clicked', await silent(p, 700));
    const before = sent.length; await p.reload(); await drawn(p); await p.mouse.click(...SKY);
    check('and on the next visit too, when it is not even sent for', await silent(p) && !sent.slice(before).includes(FILE));
    await p.click(HOME); const back = await plays(p); await p.reload(); await drawn(p); await p.mouse.click(...SKY);
    check('until it is switched on again, and that is remembered as well', back && await plays(p));
    check('no JS errors', !errors.length, errors.join(' | ')); await done();
  },
  /* somebody typing a code is on their way into a game */
  async code(b) {
    const { p, done } = await open(b); await drawn(p); await until(p, () => !!window.OVERTURE);
    await p.click('#joincode'); await p.keyboard.type('ABC'); await p.click('#joingo');
    check('typing in a code does not bring it', await silent(p, 900)); await done();
  },
  /* from the front page into a story and out again, and then into the game */
  async story(b) {
    const { p, errors, done } = await open(b); await drawn(p);
    await p.click('.hub-card[data-scenario="vorstag"]');
    check('when the first click is a story, the story has the tune', await plays(p) && await who(p) === 'vorstag' && await says(p, STORY) === 'Stop the music', await who(p));
    await p.click('#back-btn'); check('and gives it back', await on(p) && await who(p) === null);
    await p.hover('.hub-card[data-scenario="erebus"]'); const one = await who(p); await p.hover('#hub-title h1');
    check('pointing at a letter hands it the tune, for as long as you point', one === 'erebus' && await who(p) === null, one);
    await p.click('.hub-card[data-scenario="midnight"]'); await until(p, () => !document.getElementById('start-btn').disabled); await p.click('#start-btn');
    check('it goes when the game begins', !(await on(p)) && await until(p, () => !!S.code));
    await p.click('#qr-done'); await p.click('#enter-room-btn'); await p.mouse.click(700, 420);
    check('and nothing brings it back during one', await silent(p, 900)); check('no JS errors on the way', !errors.length, errors.join(' | ')); await done();
    const g = await open(b); await drawn(g.p); await g.p.mouse.click(...SKY); await until(g.p, () => LIT.length === 1); await g.p.click('.hub-card[data-scenario="prospero"]'); await g.p.waitForTimeout(2800); await g.p.click('#back-btn'); await g.p.waitForTimeout(200);
    const still = await g.p.evaluate(() => [...document.querySelectorAll('.lit')].map((x) => x.dataset.scenario).join(' and ')); check('a letter left in the middle of its note is not lit again when you come back', !still, still); await g.done();
    const q = await open(b, '/?s=erebus'); await until(q.p, () => !document.getElementById('start-btn').disabled); await q.p.click('#start-btn');
    check('it does not start up for a click that begins the game', await silent(q.p) && await q.p.evaluate(() => SOUND.context.state === 'running')); await q.done();
  },
  /* there may be six of them in the room */
  async phone(b) {
    const { p, sent, errors, done } = await open(b, '/', PHONE); await drawn(p); await p.touchscreen.tap(200, 60);
    check('a phone does not play it, nor send for it', await silent(p) && !sent.includes(FILE));
    await p.tap(HOME); check('unless it is told to', await plays(p) && await says(p) === 'Stop the music');
    await p.tap('.hub-card[data-scenario="prospero"]'); check('there too it follows into a story', await until(p, () => OVERTURE.who === 'prospero') && await on(p));
    await p.tap(STORY); check('and can be stopped there', !(await on(p)) && await says(p, STORY) === 'Play the music');
    check('no JS errors on a phone', !errors.length, errors.join(' | ')); await done();
    const j = await open(b, '/?join=ABC234', PHONE); await j.p.waitForTimeout(500); await j.p.touchscreen.tap(200, 300);
    check('a phone that has come to join is not asked', await silent(j.p) && !j.sent.includes(FILE)); await j.done();
    const h = await open(b, '/?s=midnight'); await until(h.p, () => !document.getElementById('start-btn').disabled); await h.p.click('#start-btn'); await until(h.p, () => !!S.code); const game = await h.p.evaluate(() => S.code);
    for (const [how, url] of [['join', '/?join='], ['take over the screen', '/?host=']]) {
      const l = await open(b, url + game); await l.p.waitForTimeout(500); await l.p.mouse.click(300, 300);
      check(`nor is a computer that has come to ${how}`, await silent(l.p, 900) && !l.sent.includes(FILE)); await l.done();
    }
    await h.done();
  },
  /* nobody wants to look for the tab it is coming from */
  async away(b) {
    const { p, done } = await open(b); await drawn(p); await p.mouse.click(...SKY); await plays(p); await until(p, () => LIT.length === 5);
    const hide = (h) => p.evaluate((h) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); }, h);
    await hide(true); const gone = !(await on(p)); await p.evaluate(() => { LIT.length = 0; }); await hide(false);
    check('a tab that is out of sight is quiet, and takes up where it was', gone && await plays(p) && await p.waitForTimeout(1800).then(() => p.evaluate(() => !LIT.length)));
    await p.click(HOME); await hide(true); await hide(false); check('but not if it had been stopped', await silent(p, 700)); await done();
  },
  /* a file that is lost is only a silence */
  async lost(b) {
    const { p, ctx, errors, done } = await open(b, '/', PHONE); let lose = true; await ctx.route('**' + FILE, (r) => (lose ? r.abort() : r.continue())); await drawn(p);
    await p.tap(HOME); check('when its file does not arrive the switch says so by not changing', await silent(p, 900) && await says(p) === 'Play the music');
    lose = false; await p.tap(HOME); check('and can be pressed again', await plays(p) && !errors.length, errors.join(' | ')); await done();
    const calm = await open(b, '/', { reducedMotion: 'reduce' }); await drawn(calm.p); await calm.p.mouse.click(...SKY); await plays(calm.p); await calm.p.waitForTimeout(1800);
    check('for somebody who has asked for less movement the letters stay as they are', await calm.p.evaluate(() => !LIT.length)); await calm.done();
  },
  /* the switch is where it can be seen and pressed, and in nobody's way */
  async room(b) {
    const bad = [];
    await Promise.all([[1920, 1080], [1440, 810], [1280, 620], [1024, 768], [768, 1024, 1], [390, 800, 1], [360, 740, 1], [320, 568, 1]].map(async ([w, h, touch]) => {
      const { p, done } = await open(b, '/', { viewport: { width: w, height: h }, ...(touch ? { hasTouch: true, isMobile: true } : {}) }); await drawn(p);
      const meet = (sw, others) => p.evaluate(([sw, others]) => {
        const r = (s) => [...document.querySelectorAll(s)].find((e) => e.offsetParent).getBoundingClientRect(), a = r(sw), out = [];
        // (the title is not asked: the machine that runs this has not got its lettering, and it is too wide without)
        for (const s of [sw, ...others].filter((s) => !/h1/.test(s))) { const x = r(s); if (x.left < 0 || x.top < 0 || x.right > innerWidth) out.push(`${s} is off the edge`); }
        for (const s of others) { const x = r(s); if (a.left < x.right && a.right > x.left && a.top < x.bottom && a.bottom > x.top) out.push(`the switch is on ${s}`); }
        if (a.width < 24 || a.height < 24) out.push(`the switch is ${Math.round(a.width)} by ${Math.round(a.height)}`);
        const top = document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2); if (!top || !top.closest('.tune')) out.push('something lies over the switch');
        return out;
      }, [sw, others]);
      const home = await meet('#hub-screen .tune', ['#hub-title h1', '.hub-lead', '#joincode', '#joingo']);
      await p.click('.hub-card[data-scenario="prospero"]'); await until(p, () => !document.getElementById('start-btn').disabled && document.querySelector('#title-art svg')); await p.evaluate(() => fitTitle());
      const story = await meet(STORY, ['#back-btn', '#title-h1']);
      for (const x of [...home, ...story.map((s) => 'in a story: ' + s)]) bad.push(`${w}×${h}: ${x}`);
      await done();
    }));
    check('at eight sizes the switch is on the page, big enough, and clear of everything round it', !bad.length, bad.join('; '));
  },
  /* where a browser lets a page speak first, it does */
  async welcome() {
    const b = await launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
    const { p, done } = await open(b); await drawn(p); check('where the browser lets it, it begins by itself', await plays(p) && await says(p) === 'Stop the music');
    await p.click(HOME); await p.reload(); await drawn(p); check('but not once it has been switched off', await silent(p, 2200)); await done(); await b.close();
  },
};

(async () => {
  const browser = await launch(), want = process.argv.slice(2).filter((a) => checks[a]);
  await Promise.all((want.length ? want : Object.keys(checks)).map((name) => checks[name](browser).catch((e) => check(name, false, e.message.split('\n')[0]))));
  await browser.close();
  console.log(failed ? `\n${failed} FAILED` : '\nthe music plays when it is welcome, and not otherwise');
  process.exit(failed ? 1 : 0);
})();
