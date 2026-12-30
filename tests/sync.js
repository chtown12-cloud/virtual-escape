/* The shared session, on both transports: a screen and a phone play every
   scenario room by room, and the test checks they are always in the SAME room,
   that every room is visited once and in order, and that the ending happens
   once.

   Why this suite exists. On the deployed site a game is synced through
   Firebase, and Firebase hands a page its own write back from inside the call
   that made it (see fake-firebase.js). The game's Continue button told the
   session "room 2", was handed "room 2" on the spot, went there — and then,
   still inside the same click, went to "the next room" from where it now
   stood. Room 3 on the screen, room 2 on every phone, and no way back. The
   other suites run on the dev server's REST path, which answers a tick later,
   so they could not see it.

   Before any of that, the muster. A game opens with the crew gathering: the
   screen shows the code, and nobody's clock runs until the screen presses
   START. A phone that joined during the muster used to be dropped straight
   into the first room with the time already going, while the screen was still
   showing the QR code. Checked here: the phone waits, goes in on START, and
   reads the same clock as the screen; a late arrival goes straight in; START
   pressed before the link exists still reaches the session; and a screen
   picked up during the muster can start it.

     node dev-server.js &            # port 8787
     node tests/sync.js [scenario …]
*/
const { launch } = require('./browser');
const path = require('path');

const BASE = process.env.BASE || 'http://localhost:8787';
const ALL = ['eldermoor', 'prospero', 'vorstag', 'erebus', 'midnight'];
const TRANSPORTS = ['firebase', 'api'];
const FAKE = path.join(__dirname, 'fake-firebase.js');

let failed = 0;
const fail = (where, msg) => { failed++; console.log(`  FAIL  ${where}: ${msg}`); };
const ok = (where, msg) => console.log(`  ok    ${where}: ${msg}`);

/** Wait until an expression in the page is truthy; false if it never is. */
const until = (page, fn, arg, ms = 4000) => page.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);

/** A fresh browser context on the chosen transport. */
async function context(browser, transport) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  // never the real SDK, and never the real database, whatever machine this runs on
  await ctx.route(/gstatic\.com|firebaseio\.com|firebasedatabase\.app/, (r) => r.abort());
  if (transport === 'firebase') await ctx.addInitScript({ path: FAKE });
  return ctx;
}

/** Open a phone on a game and join it as `name`. */
async function joinPhone(ctx, code, name, errors) {
  const phone = await ctx.newPage();
  phone.on('pageerror', (e) => errors.push(name + ': ' + e.message));
  await phone.setViewportSize({ width: 390, height: 800 });
  await phone.goto(BASE + '/?join=' + code);
  await phone.waitForSelector('#join-btn', { state: 'visible', timeout: 6000 });
  await phone.fill('#join-name', name);
  await phone.click('#join-btn');
  return phone;
}

const view = (p) => p.evaluate(() => ({
  started: S.started, timer: document.getElementById('timer').textContent,
  waiting: !!document.querySelector('.ph-muster'), cards: document.querySelectorAll('.ph-card').length,
  startTime: S.startTime, session: NET.state && NET.state.startTime, begun: NET.state && NET.state.begun,
  muster: !document.getElementById('qr-panel').classList.contains('hidden'),
}));

async function muster(browser, transport) {
  const tag = `muster / ${transport}`;
  const errors = [];
  const before = failed;
  let ctx = await context(browser, transport);

  // the screen opens the game: the code is up, the clock is not running
  const screen = await ctx.newPage();
  screen.on('pageerror', (e) => errors.push('screen: ' + e.message));
  await screen.goto(BASE + '/?s=eldermoor');
  await screen.fill('#team-name', 'The Krakens');
  await screen.click('#start-btn');
  if (!await until(screen, () => !!S.code)) { fail(tag, 'no shared session was opened'); await ctx.close(); return; }
  let s = await view(screen);
  if (s.started || s.begun !== false || !s.muster) fail(tag, `BEGIN should open the muster with the game not started (started ${s.started}, session begun ${s.begun}, muster up ${s.muster})`);
  const full = s.timer;
  // the room behind the muster cannot be reached with the keyboard either, and the code is drawn on whole pixels
  if (!await until(screen, () => { const cv = document.getElementById('qr-canvas'); return cv.offsetWidth > 0 && getComputedStyle(cv).visibility !== 'hidden'; })) fail(tag, 'the muster never showed a QR code');
  const gate = await screen.evaluate(() => {
    const cv = document.getElementById('qr-canvas'), box = getComputedStyle(cv);
    return { inert: document.getElementById('card-root').inert && document.getElementById('stage-wrap').inert,
      drawn: cv.width, shown: Math.round(parseFloat(box.width)), bottom: document.getElementById('qr-done').getBoundingClientRect().bottom, vh: innerHeight };
  });
  if (!gate.inert) fail(tag, 'the room behind the muster can still be reached with the Tab key');
  if (gate.drawn !== gate.shown) fail(tag, `the QR code is drawn ${gate.drawn}px wide and shown at ${gate.shown}px — scaled codes scan badly off a shared screen`);
  if (gate.bottom > gate.vh) fail(tag, `START is off the bottom of a ${gate.vh}px-high screen`);

  // a phone that joins now waits for the screen
  const phone = await joinPhone(ctx, await screen.evaluate(() => S.code), 'Mo', errors);
  if (!await until(phone, () => S.isPhone && !!document.querySelector('.ph-muster'))) fail(tag, 'a phone that joined during the muster is not waiting');
  if (!await until(screen, () => /Mo/.test(document.getElementById('qr-players').textContent))) fail(tag, 'the screen\'s muster never showed the phone arrive');
  await screen.waitForTimeout(1300);
  const p = await view(phone);
  s = await view(screen);
  if (p.started || p.cards) fail(tag, `the phone went into the game before the screen pressed start (${p.cards} puzzle cards showing)`);
  if (p.timer !== full || s.timer !== full) fail(tag, `the clock ran during the muster: screen ${s.timer}, phone ${p.timer}, should both read ${full}`);

  // START: everyone goes in, on one clock
  await screen.click('#qr-done');
  if (!await until(phone, () => S.started && document.querySelectorAll('.ph-card').length > 0)) fail(tag, 'the phone did not go in when the screen pressed start');
  await screen.waitForTimeout(400);
  const [a, b] = [await view(screen), await view(phone)];
  if (!a.started || a.muster) fail(tag, 'START did not start the game on the screen');
  if (await screen.evaluate(() => document.getElementById('card-root').inert)) fail(tag, 'the room is still shut off after START');
  if (!a.begun || !b.begun) fail(tag, 'the session never heard that the game started');
  if (a.startTime !== a.session || b.startTime !== a.session) fail(tag, `the clocks disagree: screen ${a.startTime}, phone ${b.startTime}, session ${a.session}`);

  // a late arrival goes straight in
  const late = await joinPhone(ctx, await screen.evaluate(() => S.code), 'Late', errors);
  if (!await until(late, () => S.started && document.querySelectorAll('.ph-card').length > 0 && !document.querySelector('.ph-muster'))) fail(tag, 'a phone that joined after the start was kept waiting');
  await ctx.close();

  // START pressed before the link for phones exists still reaches the session
  ctx = await context(browser, transport);
  const quick = await ctx.newPage();
  quick.on('pageerror', (e) => errors.push('quick: ' + e.message));
  await quick.goto(BASE + '/?s=erebus');
  await quick.evaluate(() => { const real = NET.createSession.bind(NET); NET.createSession = (...x) => new Promise((r) => setTimeout(() => r(real(...x)), 1200)); });
  await quick.click('#start-btn');
  await quick.click('#qr-done');
  if (!await quick.evaluate(() => S.started && !S.code)) fail(tag, 'START during setup did not start the game');
  if (!await until(quick, () => NET.state && NET.state.begun === true, null, 6000)) fail(tag, 'START during setup never reached the session, so phones would wait forever');
  await ctx.close();

  // ...and so does START pressed in the moment the link exists but the screen has not yet taken its place in it
  ctx = await context(browser, transport);
  const racer = await ctx.newPage();
  racer.on('pageerror', (e) => errors.push('racer: ' + e.message));
  await racer.goto(BASE + '/?s=vorstag');
  await racer.evaluate(() => { const real = NET.send.bind(NET); NET.send = (a, x) => (a === 'join' ? new Promise((r) => setTimeout(() => r(real(a, x)), 700)) : real(a, x)); });
  await racer.click('#start-btn');
  await until(racer, () => !!NET.code);
  await racer.click('#qr-done');
  if (!await until(racer, () => NET.state && NET.state.begun === true, null, 2500)) fail(tag, 'START pressed as the link came up was not heard promptly — a phone joining then would be left waiting');
  await ctx.close();

  // the screen goes away during the muster; whoever picks it up can start it
  ctx = await context(browser, transport);
  const first = await ctx.newPage();
  first.on('pageerror', (e) => errors.push('first screen: ' + e.message));
  await first.goto(BASE + '/?s=prospero');
  await first.click('#start-btn');
  await until(first, () => !!S.code);
  const code = await first.evaluate(() => S.code);
  const waiter = await joinPhone(ctx, code, 'Wren', errors);
  await until(waiter, () => !!document.querySelector('.ph-muster'));
  await first.close();
  const second = await ctx.newPage();
  second.on('pageerror', (e) => errors.push('second screen: ' + e.message));
  await second.goto(BASE + '/?host=' + code);
  if (!await until(second, () => !!S.code && !document.getElementById('qr-panel').classList.contains('hidden'), null, 6000)
      || await second.evaluate(() => S.started)) fail(tag, 'a screen picked up during the muster did not show the muster');
  else {
    await second.click('#qr-done');
    if (!await until(waiter, () => S.started && document.querySelectorAll('.ph-card').length > 0, null, 5000)) fail(tag, 'the waiting phone did not go in when the new screen pressed start');
  }
  await ctx.close();

  if (errors.length) fail(tag, 'JS errors: ' + errors.join(' | '));
  if (failed === before) ok(tag, 'phones wait for START, go in on it with the screen\'s clock; late arrivals go straight in; early START and a picked-up screen both reach the session');
}

/**
 * An answer from before you acted must not undo what you did. The REST path
 * asks the server how things stand every second and a half. Hold one of those
 * answers up, get something wrong while it is in the air, and let it land
 * before the server has said anything about the wrong try — which on a slow
 * connection is most of the time.
 */
async function stale(browser) {
  const tag = 'an old answer / api';
  const ctx = await context(browser, 'api');
  let hold = false, held = 0;
  await ctx.route(/\/api\/room\?code=/, async (r) => {
    if (!hold) return r.continue();
    hold = false; held++;
    const answer = await r.fetch();                                 // what the server said then…
    await new Promise((f) => setTimeout(f, 500));
    await r.fulfill({ response: answer });                          // …arriving now
  });
  await ctx.route(/\/api\/action/, async (r) => {
    if (r.request().postDataJSON().action === 'wrong') await new Promise((f) => setTimeout(f, 800));
    await r.continue();
  });
  const p = await ctx.newPage();
  await p.goto(BASE + '/?s=erebus'); await p.click('#start-btn');
  await until(p, () => !!S.code && NET.state.host.id === NET.playerId);
  await p.click('#qr-done'); await until(p, () => NET.state.begun);
  hold = true;
  for (let i = 0; i < 60 && !held; i++) await p.waitForTimeout(50);
  await p.waitForTimeout(150);
  const seen = await p.evaluate(async () => {
    window.showBeat = () => {};
    wrongAnswer(); const low = [S.penaltySec];
    const t = Date.now(); while (Date.now() - t < 1300) { await new Promise((f) => setTimeout(f, 10)); low.push(S.penaltySec); }
    return { min: Math.min(...low), end: S.penaltySec };
  });
  if (!held) fail(tag, 'no poll was ever held up, so nothing was tested');
  else if (seen.min !== 5 || seen.end !== 5) fail(tag, `a wrong try costs 5 seconds; the clock showed ${seen.min} after an old answer landed, and ended on ${seen.end}`);
  else ok(tag, 'a wrong try stays charged when an answer from before it arrives late');
  // nor may the answer to one thing you did undo the next: a wrong try and two hints, faster than the server can reply
  const quick = await p.evaluate(async () => {
    const id = currentRoom().objects.find((o) => o.puzzle).id, seen = [S.penaltySec], look = setInterval(() => seen.push(S.penaltySec), 5);
    wrongAnswer(); revealHint(id); revealHint(id);
    await new Promise((f) => setTimeout(f, 1500)); clearInterval(look);
    return { dips: seen.filter((x, i) => i && x < seen[i - 1]).length, low: Math.min(...seen.slice(2)), end: S.penaltySec, server: NET.state.penaltySec };
  });
  if (quick.dips || quick.end !== 100 || quick.server !== 100) fail(tag, `a wrong try and two hints make 1:40 with the one before; the clock went backwards ${quick.dips} times, as low as ${quick.low}, and ended on ${quick.end} (server ${quick.server})`);
  else ok(tag, 'a wrong try and two hints in a hurry never run the clock backwards');
  await ctx.close();
}

async function play(browser, id, transport) {
  const tag = `${id} / ${transport}`;
  const ctx = await context(browser, transport);
  const errors = [];

  const screen = await ctx.newPage();
  screen.on('pageerror', (e) => errors.push('screen: ' + e.message));
  await screen.goto(BASE + '/?s=' + id);
  // Count what the screen actually does, at the two places the bug showed.
  await screen.evaluate(() => {
    window.__entered = []; window.__wins = 0;
    const enter = window.enterRoom, win = window.victory;
    window.enterRoom = function (i) { window.__entered.push(i); return enter.apply(this, arguments); };
    window.victory = function () { window.__wins++; return win.apply(this, arguments); };
    window.showBeat = () => {};          // story beats veil the screen; they are not what is being tested
  });
  await screen.fill('#team-name', 'The Krakens');
  await screen.click('#start-btn');
  if (!await until(screen, () => !!S.code)) { fail(tag, 'no shared session was opened'); await ctx.close(); return; }
  const mode = await screen.evaluate(() => NET.mode);
  if (mode !== transport) { fail(tag, `expected the ${transport} transport, the game chose ${mode}`); await ctx.close(); return; }
  await screen.waitForTimeout(300);
  if (await screen.isVisible('#qr-panel')) await screen.click('#qr-done', { force: true });   // START
  const code = await screen.evaluate(() => S.code);

  const phone = await joinPhone(ctx, code, 'Mo', errors);
  if (!await until(phone, () => S.started && S.isPhone)) { fail(tag, 'the phone could not join'); await ctx.close(); return; }
  await phone.evaluate(() => { window.showBeat = () => {}; });

  const rooms = await screen.evaluate(() => ACTIVE.rooms.map((r) => ({ name: placeName(r), locks: r.objects.filter((o) => o.puzzle).map((o) => o.id) })));
  const visited = [];
  let bad = false;

  for (let r = 0; r < rooms.length && !bad; r++) {
    const where = `${tag} room ${r + 1}`;
    // the screen: one card, and it is this room's
    const card = await screen.evaluate(() => ({
      cards: document.querySelectorAll('#card-root #room-card').length,
      title: (document.querySelector('#room-card h2') || {}).textContent || '',
      at: S.roomIndex, session: NET.state && NET.state.roomIndex,
    }));
    visited.push(card.at);
    if (card.at !== r) { fail(where, `the screen is in room ${card.at + 1} ("${card.title}")`); bad = true; break; }
    if (card.cards !== 1 || card.title !== rooms[r].name) { fail(where, `expected one card reading "${rooms[r].name}", found ${card.cards} reading "${card.title}"`); bad = true; break; }
    // the phone: in the same room, without being told twice
    if (!await until(phone, (want) => S.roomIndex === want, r)) {
      fail(where, `the phone is in room ${await phone.evaluate(() => S.roomIndex + 1)}`); bad = true; break;
    }
    if (!await until(screen, (want) => NET.state && NET.state.roomIndex === want, r)) {
      fail(where, `the session says room ${(await screen.evaluate(() => NET.state.roomIndex)) + 1}`); bad = true; break;
    }
    await screen.click('#enter-room-btn');

    // open every lock, the screen and the phone taking turns
    for (let i = 0; i < rooms[r].locks.length; i++) {
      const lock = rooms[r].locks[i], who = i % 2 ? phone : screen, other = i % 2 ? screen : phone;
      await who.evaluate((lockId) => { solvePuzzle(currentRoom().objects.find((o) => o.id === lockId)); closeModal(); }, lock);
      if (!await until(other, (lockId) => S.solved.has(lockId), lock)) { fail(where, `"${lock}" opened on one device and never reached the other`); bad = true; break; }
    }
    if (bad) break;
    if (!await until(screen, () => !document.getElementById('room-complete').classList.contains('hidden'))) { fail(where, 'every lock is open and the screen does not say so'); bad = true; break; }

    await screen.evaluate(() => { closeModal(); window.__entered.length = 0; });
    await screen.click('#continue-btn');
    await screen.waitForTimeout(250);        // long enough for a reply from either transport to land
    if (r < rooms.length - 1) {
      const entered = await screen.evaluate(() => window.__entered.slice());
      if (entered.length !== 1 || entered[0] !== r + 1) {
        fail(where, `one press of Continue entered room(s) ${entered.map((x) => x + 1).join(', then ') || 'none'} — expected room ${r + 2}, once`); bad = true;
      }
    } else {
      if (!await until(screen, () => S.finished)) { fail(where, 'the final button did not end the game'); bad = true; break; }
      await screen.waitForTimeout(400);
      const wins = await screen.evaluate(() => window.__wins);
      if (wins !== 1) { fail(where, `the ending ran ${wins} times on the screen`); bad = true; }
      if (!await until(phone, () => S.finished)) { fail(where, 'the phone never heard that the game was won'); bad = true; }
    }
  }

  if (!bad) {
    const want = rooms.map((_, i) => i).join(',');
    if (visited.join(',') !== want) fail(tag, `rooms visited: ${visited.map((x) => x + 1).join(' → ')}`);
    else if (errors.length) fail(tag, 'JS errors: ' + errors.join(' | '));
    else ok(tag, `rooms ${visited.map((x) => x + 1).join(' → ')} on the screen and the phone; one ending`);
  } else if (errors.length) console.log('        JS errors: ' + errors.join(' | '));
  await ctx.close();
}

(async () => {
  const want = process.argv.slice(2).filter((a) => ALL.includes(a));
  const browser = await launch();
  for (const transport of TRANSPORTS) {
    console.log(`--- ${transport === 'firebase' ? 'Firebase (what the deployed site uses)' : 'REST fallback (the dev server)'} ---`);
    await muster(browser, transport);
    if (transport === 'api') await stale(browser);
    for (const id of (want.length ? want : ALL)) await play(browser, id, transport);
  }
  await browser.close();
  console.log(failed ? `\n${failed} FAILED` : '\nPhones wait for the screen to start, and a screen and a phone stay in step, on both transports.');
  process.exit(failed ? 1 : 0);
})();
