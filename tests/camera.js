/* Looking at one thing.

   Examining something moves the picture in on it, and the words and the lock
   come up out of the dark beside it. Three things can go wrong and all three
   are invisible until a team hits them mid-game:

     - the picture pulls away from an edge and shows the black behind it, which
       happens to things near the corners of the 1600x900 board, and to
       everything for a third of a second if the dark beside the words does not
       keep up with the picture on its way in or out;
     - the thing itself ends up under the words, because the picture could not
       move far enough to bring it into the clear;
     - the camera runs on a phone, which has no stage at all: there it is the
       picture across the top that leans in.

   So this drives every object in a scenario, at several window shapes, and
   checks the geometry rather than the look.

   Needs the dev server:  node dev-server.js &  then  node tests/camera.js
*/
const { launch, devices } = require('./browser');

const BASE = process.env.BASE || 'http://localhost:8787';
const SCENARIOS = process.argv.slice(2).length ? process.argv.slice(2) : ['eldermoor'];
const SHAPES = [
  { width: 1440, height: 900, name: 'laptop' },
  { width: 1920, height: 1080, name: 'projector' },
  { width: 1100, height: 1000, name: 'tall window' },
];

let fails = 0;
const ok = (l, c, x) => { console.log((c ? '  ok   ' : '  FAIL ') + l + (x && !c ? '\n         ' + x : '')); if (!c) fails++; };

const clearBeat = async (p) => {
  for (let i = 0; i < 10; i++) {
    if (!(await p.evaluate(() => typeof beatShowing !== 'undefined' && beatShowing))) return;
    await p.click('#beatveil', { force: true });
    await p.waitForTimeout(120);
  }
};

async function start(p, scenario) {
  await p.goto(BASE + '/?s=' + scenario);
  await p.fill('#team-name', 'Krakens');
  await p.click('#start-btn');
  await p.waitForTimeout(500);
  if (await p.isVisible('#qr-panel')) await p.click('#qr-done', { force: true });
  await p.waitForSelector('#enter-room-btn', { timeout: 8000 });
  await p.click('#enter-room-btn');
  await clearBeat(p);
  await p.evaluate(() => { S.staged = { arrival: 1, squeeze: 1, midroom: 1 }; });
}

/** Wait for the camera to stop: the stage's box unchanged for three frames running. A fixed pause is a
    guess at how long a move takes on this machine, and a guess that is a frame short reads as a pixel of
    black that is not there (or a pixel off centre) on whichever object needed the longest pan. */
const settle = (p) => p.evaluate(() => new Promise((done) => {
  const el = document.getElementById('stage');
  let last = '', same = 0, n = 0;
  const tick = () => {
    const r = el.getBoundingClientRect(), now = [r.left, r.top, r.width].map(v => v.toFixed(2)).join(), glide = el.getAnimations().filter(a => a.transitionProperty);
    same = now === last && !el.getAnimations().length ? same + 1 : 0; last = now;      // a glide the machine has not got round to starting yet is still a glide
    glide.forEach(a => a.finish());             // it is where it ends that counts here, and there are three hundred of them to sit through: the way there is onTheWay's
    if (same >= 3 || ++n > 300) return done();
    requestAnimationFrame(tick);
  };
  setTimeout(tick, 60);                       // let the move begin before deciding it has ended
}));

/** The stage's box, how much of the window the words have, and where the thing is. */
const look = (p, o) => p.evaluate((o) => {
  const st = document.getElementById('stage').getBoundingClientRect(), at = (x, y) => [st.left + x / 100 * st.width, st.top + y / 100 * st.height];
  const free = innerWidth - pane, a = o && at(o.x, o.y), b = o && at(o.x + o.w, o.y + o.h);
  return {
    /* The board is a contain-fit, so a 16:9 stage in a 11:10 window letterboxes
       by design. What matters is that leaning in never shows MORE of the black
       than standing back did, in the part of the window that is not words. */
    worstEdge: Math.round(Math.max(0, st.left, st.top, free - st.right, innerHeight - st.bottom)),
    centred: Math.abs((st.left + st.right) / 2 - innerWidth / 2) < 1.5
      && Math.abs((st.top + st.bottom) / 2 - innerHeight / 2) < 1.5,
    zoomed: !!camFocus, k: camFocus ? camFocus.k : null,
    // how much of the thing can be seen beside the words, and whether its middle can
    seen: o && Math.max(0, Math.min(b[0], free) - Math.max(a[0], 0)) / Math.min(b[0] - a[0], free),
    middle: o && (a[0] + b[0]) / 2 > 0 && (a[0] + b[0]) / 2 < free && (a[1] + b[1]) / 2 > 0 && (a[1] + b[1]) / 2 < innerHeight,
  };
}, o || null);

/** The way in to the thing furthest to the right in every room, and the way out again, a moment at a time.
    What is behind the picture is painted pink for this, and there must not be any. */
async function onTheWay(browser, scenario, errs) {
  const p = await browser.newPage({ viewport: { width: 1600, height: 900 } }), seen = [];
  p.on('pageerror', e => errs.push(`${scenario} on the way: ${e.message}`));
  await start(p, scenario);
  await p.addStyleTag({ content: 'html,body,#stage-wrap{background:#f0f!important}' });
  const pink = async (t) => {
    await p.evaluate((t) => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = t; }), t);
    const shot = (await p.screenshot({ type: 'jpeg', quality: 60, clip: { x: 640, y: 0, width: 960, height: 900 } })).toString('base64');
    return p.evaluate(async (s) => { const im = new Image(); im.src = 'data:image/jpeg;base64,' + s; await im.decode(); const c = document.createElement('canvas'); c.width = 240; c.height = 225; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 240, 225); const d = x.getImageData(0, 0, 240, 225).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 60 && d[i + 2] > 60 && d[i + 1] < d[i] * 0.3 && Math.abs(d[i] - d[i + 2]) < 40) n++; return n / 54000; }, shot);
  };
  for (let room = 0; room < 4; room++) {
    const id = await p.evaluate((room) => { if (S.roomIndex !== room) enterRoom(room); const o = ACTIVE.rooms[room].objects.filter((x) => !x.hiddenUntil).sort((a, b) => (b.pos.x + b.pos.w) - (a.pos.x + a.pos.w))[0]; return o.id; }, room);
    if (await p.locator('#enter-room-btn').count()) { await p.click('#enter-room-btn', { force: true }); await clearBeat(p); }
    await settle(p);
    const still = await pink(0);                                // what is that colour anyway in this room
    for (const way of ['in', 'out']) {
      await p.evaluate(([way, id]) => new Promise((done) => { way === 'in' ? openModal(id) : closeModal(); requestAnimationFrame(() => requestAnimationFrame(done)); }), [way, id]);
      for (const t of [20, 80, 160, 260, 380, 520, 610]) { const n = await pink(t); if (n > still + 0.004) seen.push(`room ${room + 1}, ${id}, ${t} ms on the way ${way}: ${Math.round(n * 100)}%`); }
      await p.evaluate(() => document.getAnimations().forEach((a) => { try { a.finish(); } catch (e) { a.play(); } }));
      await settle(p);
    }
  }
  ok(`${scenario}: and nobody sees behind the picture on the way in or out`, !seen.length, `${seen.length} moments: ${seen.slice(0, 4).join('; ')}`);
  await p.close();
}

(async () => {
  const browser = await launch();
  const errs = [];

  for (const scenario of SCENARIOS) {
    await onTheWay(browser, scenario, errs);
    for (const shape of SHAPES) {
      const p = await browser.newPage({ viewport: { width: shape.width, height: shape.height } });
      p.on('pageerror', e => errs.push(`${scenario} ${shape.name}: ${e.message}`));
      await start(p, scenario);

      const wide = await look(p);
      ok(`${shape.name}: the wide shot is the board, centred`, wide.centred && !wide.zoomed,
        `letterbox ${wide.worstEdge}px, centred ${wide.centred}`);

      const all = await p.evaluate(() => ACTIVE.rooms.flatMap((r, ri) =>
        r.objects.map(o => ({ room: ri, id: o.id, ...o.pos }))));

      const blackEdge = [], hidden = [], noZoom = [];
      for (const o of all) {
        await p.evaluate(({ room, id }) => {
          if (S.roomIndex !== room) enterRoom(room);
          const ob = ACTIVE.rooms[room].objects.find(x => x.id === id);
          if (ob.revealedBy) S.solved.add(ob.revealedBy);
          closeModal();
        }, o);
        if (await p.locator('#enter-room-btn').count()) {
          await p.click('#enter-room-btn', { force: true });
          await clearBeat(p);
        }
        await p.evaluate((id) => openModal(id), o.id);
        await settle(p);                      // let the push-in finish
        const m = await look(p, o);
        if (!m.zoomed || m.k < 1.149 || m.k > 2.801) { noZoom.push(`${o.id} ${m.k}`); continue; }
        if (m.worstEdge > wide.worstEdge + 0.6) {
          blackEdge.push(`${o.id} shows ${m.worstEdge}px vs ${wide.worstEdge}px standing back (at ${o.x},${o.y})`);
        }
        // and the thing itself is what is standing in the clear
        if (!m.middle || m.seen < 0.6) hidden.push(`${o.id} ${Math.round(m.seen * 100)}% of it, middle ${m.middle}`);
        await p.evaluate(() => closeModal());
        await settle(p);
      }
      ok(`${shape.name}: ${all.length} objects, none show more black than the wide shot`,
        !blackEdge.length, blackEdge.slice(0, 4).join(', '));
      ok(`${shape.name}: the thing you are looking at is never under the words`,
        !hidden.length, hidden.slice(0, 4).join(', '));
      ok(`${shape.name}: every object is leaned in on, and none too far`, !noZoom.length, noZoom.join(', '));

      // and it comes back — once the pull-out has actually finished: this is a
      // check on where the camera ends up, not on how quickly the test can look.
      await settle(p);
      const back = await look(p);
      ok(`${shape.name}: closing returns to the wide shot`,
        !back.zoomed && back.centred && back.worstEdge <= wide.worstEdge + 0.6,
        `zoomed ${back.zoomed}, letterbox ${back.worstEdge}px`);
      await p.close();
    }
  }

  /* ---------------------------------------------- the small object vs the big */
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  p.on('pageerror', e => errs.push('adaptive: ' + e.message));
  await start(p, 'eldermoor');
  console.log('\n--- the push-in adapts to what it is looking at ---');
  const zoomOf = async ({ room, id }) => {
    await p.evaluate(({ room, id }) => {
      if (S.roomIndex !== room) enterRoom(room);
      const o = ACTIVE.rooms[room].objects.find(x => x.id === id);
      if (o.hiddenUntil) S.solved.add(o.hiddenUntil);
    }, { room, id });
    if (await p.locator('#enter-room-btn').count()) { await p.click('#enter-room-btn', { force: true }); await clearBeat(p); }
    await p.evaluate((i) => openModal(i), id);
    await p.waitForTimeout(650);
    const k = await p.evaluate(() => camFocus.k);
    await p.evaluate(() => closeModal());
    await p.waitForTimeout(600);
    return k;
  };
  // the narrowest and the widest things in the whole game, whatever they are this week
  const [tiny, huge] = await p.evaluate(() => {
    const all = ACTIVE.rooms.flatMap((r, room) => r.objects.map(o => ({ room, id: o.id, w: o.pos.w }))).sort((a, b) => a.w - b.w);
    return [all[0], all[all.length - 1]];
  });
  const small = await zoomOf(tiny);
  const big = await zoomOf(huge);
  ok(`a small thing (${tiny.id}, ${tiny.w}% wide) is pushed in on harder than a big one (${huge.id}, ${huge.w}%): ${small.toFixed(2)}x vs ${big.toFixed(2)}x`,
    small > big + 0.2, `${small} vs ${big}`);
  ok('and neither runs past the cap', small <= 2.8001 && big >= 1.1499, `${small}, ${big}`);
  await p.close();

  /* ------------------------------------------------ twice on the X, in a hurry */
  const sm = await browser.newPage({ viewport: { width: 1024, height: 768 } });      // where the X lies over the toolbar
  sm.on('pageerror', e => errs.push('twice: ' + e.message));
  await start(sm, 'eldermoor');
  await sm.waitForFunction(() => !document.getElementById('qr-btn').classList.contains('hidden'), null, { timeout: 8000 });
  await sm.evaluate(() => openModal(ACTIVE.rooms[0].objects[0].id));
  await settle(sm);
  const shutX = await sm.evaluate(() => { const r = document.querySelector('.close-x').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  const joining = () => sm.evaluate(() => !document.getElementById('qr-panel').classList.contains('hidden'));
  await sm.mouse.dblclick(shutX.x, shutX.y);
  ok('a second press on the X does nothing to what was under it', await sm.evaluate(() => !examining()) && !(await joining()));
  await sm.waitForTimeout(600);
  await sm.click('#qr-btn');
  ok('and the button under it still works when it is meant', await joining());
  await sm.close();

  /* ---------------------------------------------------------- reduced motion */
  const calm = await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  const cp = await calm.newPage();
  cp.on('pageerror', e => errs.push('calm: ' + e.message));
  await start(cp, 'eldermoor');
  await cp.evaluate(() => openModal(ACTIVE.rooms[0].objects[0].id));
  const calmT = await cp.evaluate(() => document.getElementById('stage').style.transition);
  ok('nobody who asked for less motion gets a camera move', calmT === 'none', calmT);
  await calm.close();

  /* --------------------------------------------------------------- the phone */
  const ctx = await browser.newContext({ ...devices['iPhone 12'], hasTouch: true });
  const ph = await ctx.newPage();
  ph.on('pageerror', e => errs.push('phone: ' + e.message));
  await start(ph, 'eldermoor');
  await ph.evaluate(() => { S.isPhone = true; document.body.classList.add('phone'); enterRoomPhone(); });
  const view = () => ph.evaluate(() => { const v = document.querySelector('#phone-scene svg').getAttribute('viewBox').split(/[ ,]+/).map(Number), o = ACTIVE.rooms[0].objects[0].pos, x = (o.x + o.w / 2) * 16, y = (o.y + o.h / 2) * 9; return { wide: v[2], holds: x > v[0] && x < v[0] + v[2] && y > v[1] && y < v[1] + v[3] }; });
  await ph.waitForTimeout(300);
  const back = await view();
  await ph.evaluate(() => openModal(ACTIVE.rooms[0].objects[0].id));
  await ph.waitForTimeout(900);
  ok('a phone gets no camera at all', await ph.evaluate(() => !camFocus));
  const near = await view();
  ok('its own picture leans in on the thing instead', near.wide < back.wide * 0.8 && near.holds, JSON.stringify({ back, near }));
  ok('and what is under the picture is the floor of that room', await ph.evaluate(() =>
    document.body.dataset.scenario === 'eldermoor'
    && getComputedStyle(document.body).getPropertyValue('--floor').trim() === ACTIVE.rooms[0].floor));
  await ctx.close();

  console.log('\nJS errors:', errs.length ? errs.slice(0, 5) : 'none');
  await browser.close();
  if (fails || errs.length) { console.log(`\n${fails} FAILURES`); process.exit(1); }
  console.log('\nthe camera leans in, and never shows the edge of the world');
})().catch(e => { console.error('FAILED:', e.message); process.exit(1); });
