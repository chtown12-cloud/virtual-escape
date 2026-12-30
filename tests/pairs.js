/* Locks that need two people.

   Every story has one lock with two ends, and neither end is enough. Here a
   shared screen and a phone (and sometimes a second phone) open each of them
   the way a crew would: reading one picture and working the other. Then the
   ways it goes wrong for real people — somebody is alone, somebody turns up
   late, takes over, changes places, wanders off, drops off the line, or the
   game ends with a lock half open — and the ways it goes wrong for real
   networks: no record of our own to write to, no database at all, and rubbish
   arriving where the other half should be.

   What has to be true throughout: nobody is ever shut out; an end belongs to
   one person at a time; a mistake is paid for once, however many devices saw
   it; and both of the people who opened it are named for it.

     node dev-server.js &            # port 8787, or BASE=http://…
     node tests/pairs.js [check …]   # crew-firebase, crew-api, junk, refused, alone, company, three, swap, leaving, tidy
*/
const { launch } = require('./browser');
const PAIRS = require('./pairmoves');
const path = require('path');
const BASE = process.env.BASE || 'http://localhost:8787';
const FAKE = path.join(__dirname, 'fake-firebase.js');
const ALL = PAIRS.locks.map((l) => l.split('/'));

let failed = 0;
const check = (what, pass, detail) => { if (!pass) failed++; console.log(`  ${pass ? 'ok  ' : 'FAIL'} ${what}${pass || detail === undefined ? '' : ` — ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`}`); };
const until = (p, fn, arg, ms = 6000) => p.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);

/** A game in progress: the story's two-ended lock is live, and nobody is at it yet. */
async function crew(browser, story, { phones = 1, transport = 'firebase', refuse } = {}) {
  const lock = ALL.find((l) => l[0] === story)[1], ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }), errors = [];
  await ctx.route(/gstatic\.com|firebaseio\.com|firebasedatabase\.app/, (r) => r.abort());
  if (transport === 'firebase') await ctx.addInitScript({ path: FAKE });
  if (refuse) await ctx.addInitScript((r) => { window.__fakeFirebase.refuse = new RegExp(r); }, refuse);
  // a phone keeps who it is in localStorage, so that it can come back; two phones in one browser would be the same one
  const page = async (url, size, who) => { const p = await ctx.newPage(); if (who !== 'screen') await p.addInitScript((who) => { const get = Storage.prototype.getItem, set = Storage.prototype.setItem, mine = (s, k) => (s === localStorage && k.startsWith('etn-player:') ? who + ':' + k : k); Storage.prototype.getItem = function (k) { return get.call(this, mine(this, k)); }; Storage.prototype.setItem = function (k, v) { return set.call(this, mine(this, k), v); }; }, who); p.on('pageerror', (e) => errors.push(`${who}: ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_|Failed to load/.test(m.text())) errors.push(`${who}: ${m.text().slice(0, 160)}`); }); await p.setViewportSize(size); await p.goto(BASE + url); return p; };
  const ready = (p) => p.evaluate(() => { window.showBeat = () => {}; window.__noSuch = []; const real = SOUND.play; SOUND.play = (n, o) => { if (!SOUND.names.things.includes(n)) window.__noSuch.push(n); return real(n, o); }; });
  const screen = await page('/?s=' + story, { width: 1280, height: 720 }, 'screen');
  await screen.click('#start-btn');
  if (!await until(screen, () => !!S.code && NET.state && NET.state.host.id === NET.playerId, null, 9000)) throw new Error('no session');
  const code = await screen.evaluate(() => S.code), hands = [];
  const join = async (name, n) => { const p = await page('/?join=' + code, { width: 390, height: 844 }, name); await p.waitForSelector('#join-btn', { state: 'visible' }); await p.fill('#join-name', name); await p.click(`#join-emoji button:nth-child(${n + 2})`); await p.click('#join-btn'); await until(p, () => S.isPhone); hands.push(p); return p; };
  for (let i = 0; i < phones; i++) await join(['Sam', 'Alex', 'Jo'][i], i);
  await screen.click('#qr-done');
  const room = await screen.evaluate((id) => ACTIVE.rooms.findIndex((r) => r.objects.some((o) => o.id === id)), lock);
  await ready(screen);
  await screen.evaluate(async ({ room, lock }) => { for (let i = 1; i <= room; i++) await mpSend('advance', { roomIndex: i }); const o = ACTIVE.rooms[room].objects.find((x) => x.id === lock); for (const d of [].concat(o.needs || [], o.hiddenUntil || [])) await mpSend('solve', { objId: d }); }, { room, lock });
  for (const p of [screen, ...hands]) {
    if (!await until(p, (room) => S.roomIndex === room, room, 9000)) throw new Error('did not get to the room');
    if (!await until(p, (id) => objLive(currentRoom().objects.find((o) => o.id === id)), lock)) throw new Error('the lock never came live');
    if (!await until(p, () => window.PAIR && PAIR.has(ACTIVE.id))) throw new Error('the two-ended locks never arrived');
  }
  for (const p of hands) await ready(p);
  await screen.evaluate(() => { document.getElementById('card-root').innerHTML = ''; });
  const g = { ctx, screen, hands, phone: hands[0], errors, lock, key: `${story}/${lock}`, code, join,
    ends: await screen.evaluate((id) => currentRoom().objects.find((o) => o.id === id).puzzle.ends.map((e) => e.id), lock),
    open: (p) => p.evaluate((id) => (S.isPhone ? phoneOpen(id) : openModal(id)), lock),
    shut: (p) => p.evaluate(() => closeModal()),
    who: (p) => p.evaluate(() => (document.getElementById('pair-who') || { textContent: '' }).textContent.trim()),
    shows: (p) => p.evaluate(() => [...document.querySelectorAll('#modal .pair-end')].map((e) => e.dataset.end)),
    said: (p) => p.evaluate(() => (document.getElementById('feedback') || { textContent: '' }).textContent),
    id: (p) => p.evaluate(() => NET.playerId), solved: (p) => p.evaluate((id) => S.solved.has(id), lock), isOpen: (p, ms) => until(p, (id) => S.solved.has(id), lock, ms),
    side: () => screen.evaluate(() => JSON.parse(localStorage.getItem('fakefb:escape/' + S.code + '-live') || 'null')),
    btn: (p, what, ms = 12000) => p.waitForSelector(`#pair-who [data-pair="${what}"]`, { timeout: ms }).then(() => true, () => false),
    press: (p, what) => p.click(`#pair-who [data-pair="${what}"]`),
    // the screen takes the first end and the phone the second, unless told otherwise
    on: null, async done(label) {
      const odd = []; for (const p of [screen, ...hands]) if (!p.isClosed()) odd.push(...await p.evaluate(() => window.__noSuch || []));
      check(`${label}: no errors, and every sound it asks for exists`, !errors.length && !odd.length, [...errors.slice(0, 3), ...new Set(odd)].join(' | ')); await ctx.close(); } };
  g.on = (end) => (end == null || end === g.ends[0] ? screen : g.phone);
  return g;
}

/** A crew of two, start to finish: one mistake, then the way in. */
async function together(browser, story, transport) {
  const g = await crew(browser, story, { transport }), tag = `${g.key} on ${transport}`;
  await g.open(g.screen); await until(g.phone, (id) => PAIR.wants(currentRoom().objects.find((o) => o.id === id)), g.lock);
  const asked = await g.phone.evaluate((id) => !!document.querySelector(`.ph-card[data-obj="${id}"] .ph-need`), g.lock);
  await g.open(g.phone);
  await until(g.screen, () => PAIR.open && PAIR.open.partner); await until(g.phone, () => PAIR.open && PAIR.open.partner);
  const [a, b] = [await g.shows(g.screen), await g.shows(g.phone)];
  check(`${tag}: one end each, and each is told who has the other`, asked && a.join() === g.ends[0] && b.join() === g.ends[1] && /Sam has/.test(await g.who(g.screen)) && /big screen has/.test(await g.who(g.phone)), { asked, a, b, who: [await g.who(g.screen), await g.who(g.phone)] });
  for (const p of [g.screen, g.phone]) await PAIRS.hurry(p, 'midnight/whistle');
  const wrong = await PAIRS.fumble(g.on, g.key).catch((e) => e.message.split('\n')[0]);
  if (wrong === true) {
    const heard = await until(g.phone, () => S.penaltySec === 5); await g.phone.waitForTimeout(400);
    const cost = await Promise.all([g.screen, g.phone].map((p) => p.evaluate(() => [S.wrongCount, S.penaltySec])));
    check(`${tag}: a mistake is paid for once, and both are told`, heard && cost.every((c) => c[0] === 1 && c[1] === 5) && /^✗/.test(await g.said(g.screen)) && /^✗/.test(await g.said(g.phone)), { cost, said: [await g.said(g.screen), await g.said(g.phone)] });
  } else check(`${tag}: ${wrong === false ? 'a wrong setting costs nothing, and opens nothing' : 'one mistake'}`, wrong === false && !await g.solved(g.screen), String(wrong));
  const t = Date.now(), broke = await PAIRS.open(g.on, g.key).then(() => null, (e) => e.message.split('\n')[0]);
  const opened = !broke && await g.isOpen(g.screen, 9000) && await g.isOpen(g.phone);
  check(`${tag}: read across and worked together, it opens for both (${((Date.now() - t) / 1000).toFixed(1)} s)`, opened, broke || { screen: await g.solved(g.screen), phone: await g.solved(g.phone) });
  const c = await g.phone.evaluate((id) => [NET.state.credit[id], NET.state.assist && NET.state.assist[id], Object.keys(NET.state.seats || {}).length, NET.state.live && NET.state.live[id]], g.lock);
  check(`${tag}: both of them are named for it, and nothing is left behind`, c[0] === await g.id(g.screen) && c[1] === await g.id(g.phone) && !c[3] && (transport !== 'firebase' || Object.keys(await g.side() || {}).join() === 'code'), { c, side: transport === 'firebase' && await g.side() });
  await g.done(tag);
}

const checks = {
  ...Object.fromEntries(ALL.flatMap(([story]) => ['firebase', 'api'].map((t) => [`crew-${t}:${story}`, (b) => together(b, story, t)]))),

  /* What arrives from the other device is never trusted: whatever it is, it becomes an ordinary state of that end, or nothing. */
  async junk(b) {
    const out = await Promise.all(ALL.map(async ([story, lock]) => {
      const ctx = await b.newContext(), p = await ctx.newPage(); await p.goto(BASE + '/?s=' + story); await until(p, () => ACTIVE && ACTIVE.rooms);
      const r = await p.evaluate(async ({ story, lock }) => {
        await fetchPairs(); const d = PAIR.defs[`${story}/${lock}`], o = ACTIVE.rooms.flatMap((r) => r.objects).find((x) => x.id === lock), ends = o.puzzle.ends.map((e) => e.id), bad = [], evil = '"><img src=x onerror=window.__hit=1>';
        const RUBBISH = [null, undefined, evil, NaN, Infinity, -Infinity, -1, 1e21, 0.5, {}, [], [evil], { length: 9 }, true, '7', '__proto__', () => 1];
        const plain = (v) => (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && v.length < 16 && !/[<>"]/.test(v)) || typeof v === 'boolean' || (Array.isArray(v) && v.length < 60 && v.every(plain));
        const host = document.createElement('div'); document.body.appendChild(host);
        for (const end of ends) {
          const fresh = d.fresh(end), keys = Object.keys(fresh).sort().join();
          for (const raw of [{}, [], { constructor: 1 }, ...RUBBISH.map((x) => Object.fromEntries(Object.keys(fresh).map((k) => [k, x]))), ...Object.keys(fresh).flatMap((k) => RUBBISH.map((x) => ({ ...fresh, [k]: x })))]) {
            let c; try { c = d.clean(end, raw); } catch (e) { bad.push(`clean threw on ${JSON.stringify(raw)}: ${e.message}`); continue; }
            if (Object.keys(c).sort().join() !== keys || !Object.values(c).every(plain)) { bad.push(`${end}: ${JSON.stringify(raw)} became ${JSON.stringify(c)}`); continue; }
            // and whatever it became can be drawn, from either side
            for (const [me, mine, them] of [[end, c, d.fresh(ends.find((e) => e !== end))], [ends.find((e) => e !== end), d.fresh(ends.find((e) => e !== end)), c]]) {
              const v = { o, end: me, first: me === ends[0], me: mine, them, mine: true, alone: false, manned: true, now: Date.now(), say() {}, wrong() {}, solve() {} };
              try { host.innerHTML = d.draw(me, v); d.paint(host, v); d.paint(host, v); if (d.frame) d.frame(host, v, 1000); if (host.querySelector('img,script') || /NaN|undefined|Infinity/.test(host.innerHTML)) bad.push(`${me} draws nonsense from ${JSON.stringify(raw)}: ${(/.{30}(NaN|undefined|Infinity).{20}/.exec(host.innerHTML) || [''])[0]}`); }
              catch (e) { bad.push(`${me} could not be drawn from ${JSON.stringify(c)}: ${e.message}`); }
            }
          }
        }
        const [x, y] = ends.map((e) => d.draw(e, { o, end: e, first: e === ends[0], me: d.fresh(e), them: d.fresh(ends.find((f) => f !== e)), now: 0 }));
        return { bad, hit: !!window.__hit, differ: x !== y, size: [x.length, y.length] };
      }, { story, lock });
      await ctx.close(); return [story, r];
    }));
    for (const [story, r] of out) check(`${story}: rubbish from the other device is made ordinary, or ignored, and can always be drawn`, !r.bad.length && !r.hit && r.differ, r.bad.slice(0, 3).join(' | '));
  },

  /* A database that will not have a record of our own: the same thing, through the one it does have. */
  async refused(b) {
    for (const story of ['vorstag', 'erebus']) {
      const g = await crew(b, story, { refuse: '-live' }); await g.open(g.screen); await g.open(g.phone); await until(g.phone, () => PAIR.open && PAIR.open.partner);
      await PAIRS.open(g.on, g.key); const opened = await g.isOpen(g.screen, 9000) && await g.isOpen(g.phone);
      check(`${g.key}: with its own record refused it goes through the session, and still opens`, opened && await g.screen.evaluate(() => NET.live.through === 'session') && !await g.side(), [opened, await g.screen.evaluate(() => NET.live.through)]);
      check(`${g.key}: and the session is left clean`, await g.screen.evaluate(() => !NET.state.live || !Object.keys(NET.state.live).length)); await g.done('refused');
    }
  },

  /* Nobody comes. */
  async alone(b) {
    const g = await crew(b, 'erebus'); await g.open(g.phone);
    check('a phone that opens it first has one end, and is told nobody is at the other', (await g.shows(g.phone)).join() === g.ends[1] && /Nobody is at the set on the mast/.test(await g.who(g.phone)), await g.who(g.phone));
    check('the big screen says one more is needed', await until(g.screen, (id) => { const h = document.querySelector(`[data-obj="${id}"]`); return h && h.classList.contains('wanted') && /one more needed/.test(h.textContent); }, g.lock));
    check('after a while it is offered both ends', !await g.phone.$('[data-pair="both"]') && await g.btn(g.phone, 'both'));
    await g.press(g.phone, 'both'); check('and has them', (await g.shows(g.phone)).join() === g.ends.join() && await until(g.phone, () => /both ends/.test(document.getElementById('pair-who').textContent)), await g.shows(g.phone));
    await PAIRS.open(() => g.phone, g.key); check('it opens for one person with both', await g.isOpen(g.phone, 9000) && await g.isOpen(g.screen));
    const c = await g.screen.evaluate((id) => [NET.state.credit[id], (NET.state.assist || {})[id] || null], g.lock); check('and only that one is named for it', c[0] === await g.id(g.phone) && c[1] === null, c);
    await g.done('alone');
  },

  /* Somebody turns up after all: that end is theirs, as it was left. */
  async company(b) {
    const g = await crew(b, 'vorstag'); await g.open(g.phone); await g.btn(g.phone, 'both'); await g.press(g.phone, 'both');
    await PAIRS.press(() => g.phone, g.ends[0], 'set:1'); await PAIRS.press(() => g.phone, g.ends[1], 'set:0'); await g.phone.waitForTimeout(300);
    await g.open(g.screen); const got = await until(g.screen, ({ key, end }) => PAIR.open && PAIR.open.partner && PAIR.kept[key][end].n === 1, { key: g.key, end: g.ends[0] });
    check('whoever turns up gets the other end, as it was left', got && (await g.shows(g.screen)).join() === g.ends[0], [await g.shows(g.screen), await PAIRS.state(g.screen, g.key, g.ends[0])]);
    check('and the first one is back to one', await until(g.phone, () => document.querySelectorAll('#modal .pair-end').length === 1) && (await g.shows(g.phone)).join() === g.ends[1] && /big screen has/.test(await g.who(g.phone)), await g.shows(g.phone));
    await PAIRS.press(() => g.screen, g.ends[0], 'set:3'); check('what either does from then on, the other sees', await PAIRS.until(g.phone, g.key, g.ends[0], (me) => me.n === 3).then(() => true, () => false));
    await PAIRS.open(g.on, g.key); check('and they open it between them', await g.isOpen(g.phone, 9000) && await g.isOpen(g.screen)); await g.done('company');
  },

  /* Two at one end: the first in line has it, and the other can ask for it. */
  async three(b) {
    const g = await crew(b, 'eldermoor', { phones: 2 }), [sam, alex] = g.hands; await g.open(g.screen); await g.open(sam); await until(sam, () => PAIR.open && PAIR.open.partner); await g.open(alex);
    check('a third person sees who has the end they are at', await until(alex, () => /has this end/.test((document.getElementById('pair-who') || {}).textContent || '')), await g.who(alex));
    const end = (await g.shows(alex))[0], holder = end === g.ends[0] ? g.screen : sam, before = await PAIRS.state(holder, g.key, end);
    await PAIRS.press(() => alex, end, 'rope:0'); await alex.waitForTimeout(500);
    check('and cannot work it from there', (await PAIRS.state(holder, g.key, end)).n === before.n && (await PAIRS.state(alex, g.key, end)).n === before.n);
    await g.press(alex, 'front'); const took = await until(alex, () => PAIR.open && PAIR.open.hold); check('taking over gives it to them', took && await until(holder, () => /Alex has this end/.test(document.getElementById('pair-who').textContent)), [await g.who(alex), await g.who(holder)]);
    const other = end === g.ends[0] ? sam : g.screen, on = (e) => (e == null || e === end ? alex : other);
    await PAIRS.open(on, g.key); check('they open it, and everybody watching sees it open', await g.isOpen(alex, 9000) && await g.isOpen(sam) && await g.isOpen(g.screen) && await until(holder, () => !!document.querySelector('#modal .won')));
    const c = await g.screen.evaluate((id) => [NET.state.credit[id], NET.state.assist[id]].sort().join(), g.lock); check('and it is the two who did it who are named', c === [await g.id(alex), await g.id(other)].sort().join(), c); await g.done('three');
  },

  /* They change places half way, and nothing is lost by it. */
  async swap(b) {
    const g = await crew(b, 'erebus'); await g.open(g.screen); await g.open(g.phone); await until(g.phone, () => PAIR.open && PAIR.open.partner);
    const pin = async (on, n) => { const p = await PAIRS.data(g.screen, g.key), i = p.marks.findIndex((m) => m.id === p.voice[n]); for (const e of g.ends) await PAIRS.press(on, e, 'pin:' + i); for (const x of [g.screen, g.phone]) await PAIRS.until(x, g.key, g.ends[0], (me, n) => me.st === n, n + 1); };
    await pin(g.on, 0); await g.press(g.phone, 'swap');
    const moved = await until(g.phone, (e) => document.querySelector('#modal .pair-end') && document.querySelector('#modal .pair-end').dataset.end === e, g.ends[0]) && await until(g.screen, (e) => document.querySelector('#modal .pair-end').dataset.end === e, g.ends[1]);
    check('they change places in one step', moved, [await g.shows(g.screen), await g.shows(g.phone)]);
    const now = (e) => (e == null || e === g.ends[0] ? g.phone : g.screen); check('and carry on from where they were', (await PAIRS.state(g.phone, g.key, g.ends[0])).st === 1 && (await PAIRS.state(g.screen, g.key, g.ends[0])).st === 1);
    await pin(now, 1); await pin(now, 2).catch(() => {}); check('it opens the other way round', await g.isOpen(g.phone, 9000) && await g.isOpen(g.screen)); await g.done('swap');
  },

  /* Somebody wanders off, comes back, and then drops off the line altogether. */
  async leaving(b) {
    const g = await crew(b, 'vorstag'); await g.open(g.screen); await g.open(g.phone); await until(g.phone, () => PAIR.open && PAIR.open.partner);
    await PAIRS.press(g.on, g.ends[0], 'set:1'); await PAIRS.press(g.on, g.ends[1], 'set:2'); await PAIRS.until(g.screen, g.key, g.ends[1], (me) => me.n === 2);
    await g.shut(g.phone); check('walking away frees the end, and leaves it as it stands', await until(g.screen, () => /Nobody is at the fork by the plate/.test(document.getElementById('pair-who').textContent)) && (await PAIRS.state(g.screen, g.key, g.ends[1])).n === 2, await g.who(g.screen));
    await g.phone.evaluate((key) => { delete PAIR.kept[key]; }, g.key);                      // a phone that was reloaded remembers nothing
    await g.open(g.phone); check('coming back, it is as they left it', await PAIRS.until(g.phone, g.key, g.ends[1], (me) => me.n === 2).then(() => true, () => false), await PAIRS.state(g.phone, g.key, g.ends[1]));
    check('and so is the other one', (await PAIRS.state(g.phone, g.key, g.ends[0])).n === 1);
    // the line drops: the server does what the phone asked it to do when that happened
    const me = await g.id(g.phone); await g.phone.close(); await g.screen.evaluate(() => { const db = firebase.database(); return db.ref('escape/' + S.code + '-live').remove(); });
    await g.screen.evaluate((me) => { NET.state.players.filter((p) => p.id === me).forEach(() => {}); return FBleave(me); function FBleave(id) { return firebase.database().ref('escape/' + S.code).transaction((r) => { if (r && r.seats) for (const k of Object.keys(r.seats)) { r.seats[k] = r.seats[k].filter((x) => x !== id); if (!r.seats[k].length) delete r.seats[k]; } if (r) r.rev = (r.rev || 0) + 1; return r; }); } }, me);
    check('somebody gone is somebody missing', await until(g.screen, () => /Nobody is at/.test(document.getElementById('pair-who').textContent)), await g.who(g.screen));
    check('and what was lost with them is said again', await until(g.screen, (lock) => { const v = JSON.parse(localStorage.getItem('fakefb:escape/' + S.code + '-live') || '{}'); return v[lock] && Object.values(v[lock]).some((h) => JSON.parse(h).n === 1); }, g.lock));
    await g.btn(g.screen, 'both'); await g.press(g.screen, 'both'); await PAIRS.open(() => g.screen, g.key); check('whoever is left can still open it', await g.isOpen(g.screen, 9000)); await g.done('leaving');
  },

  /* The game is over with a lock's own record still lying there. Neither may outlive it, however the big screen goes. */
  async tidy(b) {
    const g = await crew(b, 'vorstag'), left = () => g.screen.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('fakefb:escape/' + NET.code)).length);
    const work = async () => { await PAIRS.press(g.on, g.ends[0], 'set:1'); await until(g.screen, () => { const v = JSON.parse(localStorage.getItem('fakefb:escape/' + NET.code + '-live') || 'null'); return v && v.forks; }); };
    await g.open(g.screen); await g.open(g.phone); await until(g.phone, () => PAIR.open && PAIR.open.partner); await work();
    const both = await left(); await g.shut(g.phone); await g.shut(g.screen);
    const mine = await g.screen.evaluate(() => { __fakeFirebase.gone = []; NET.armCleanup(); return __fakeFirebase.gone.map((x) => x.path.replace(NET.code, 'CODE')).sort().join(); });
    check('at the end the database is asked to forget the game, and the lock with it, when the big screen goes', both === 2 && mine === 'escape/CODE,escape/CODE-live', { both, mine });
    await g.screen.evaluate(() => { const were = [localStorage['fakefb:escape/' + NET.code], localStorage['fakefb:escape/' + NET.code + '-live']]; window.__were = were; return Promise.all(__fakeFirebase.gone.map((x) => x.work())); });
    const gone = await left(); await g.screen.evaluate(() => { localStorage['fakefb:escape/' + NET.code] = __were[0]; localStorage['fakefb:escape/' + NET.code + '-live'] = __were[1]; });
    const back = await left(); await g.screen.evaluate(() => NET.endSession()); check('and playing again clears both away at once', gone === 0 && back === 2 && await left() === 0, [gone, back, await left()]); await g.done('tidy');
  },
};

(async () => {
  const want = process.argv.slice(2), jobs = Object.entries(checks).filter(([n]) => !want.length || want.some((w) => n === w || n.startsWith(w + ':') || n.endsWith(':' + w)));
  if (!jobs.length) { console.log('no such check'); process.exit(1); }
  const browser = await launch();
  // four at a time: enough to be quick, and few enough that a slow machine does not fail a timing for want of a processor
  const next = async () => { for (let j = jobs.shift(); j; j = jobs.shift()) await j[1](browser).catch((e) => check(j[0], false, e.message.split('\n')[0])); };
  await Promise.all([next(), next(), next(), next()]);
  await browser.close();
  console.log(failed ? `\n${failed} FAILED` : '\nevery lock with two ends can be opened by two people, by one, and by whoever is left');
  process.exit(failed ? 1 : 0);
})();
