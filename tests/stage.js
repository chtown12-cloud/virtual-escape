/* What a room does by itself, on the big screen.

   The locks and the pictures have suites of their own. This one is about what
   moves when nobody is touching anything: that a room is empty when you look at
   it, that somebody is in it for one flash after something has been found, and
   that the next flash finds the place empty; that wherever they are drawn they
   can then be seen (for some weeks somebody who crossed the last room could
   not, and nothing here noticed); that the parts of a thing that stir do it
   when they should, over the picture and not in it; that a computer which
   cannot keep up with a room that sways is let off it, and no other is; that
   what nobody has found yet is not in the picture, on any screen; and that the
   picture is never seen to catch: it does not jerk, it does not go dark at
   nothing, and its rings do not all start over because a phone said something.

     node dev-server.js &            # port 8787, or BASE=http://…
     node tests/stage.js
*/
const { launch } = require('./browser');
const BASE = process.env.BASE || 'http://localhost:8787';
const ALL = ['eldermoor', 'prospero', 'vorstag', 'erebus', 'midnight'];

let failed = 0;
const check = (what, pass, detail) => { if (!pass) failed++; console.log(`  ${pass ? 'ok  ' : 'FAIL'} ${what}${pass || detail === undefined ? '' : ` — ${detail}`}`); };

/** The big screen, playing `story`, standing in room `n` with nothing over it. Nobody comes of their own accord: a check that wants that says so (S.staged). */
async function inside(browser, story, n, more = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, ...more });
  await ctx.route(/gstatic\.com|firebaseio\.com|firebasedatabase\.app/, (r) => r.abort());
  const p = await ctx.newPage(), errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(`${BASE}/?s=${story}`);
  await p.waitForFunction(() => !document.getElementById('start-btn').disabled); await p.click('#start-btn');
  await p.waitForFunction(() => S.code); await p.click('#qr-done'); await p.waitForFunction(() => S.started);
  await p.evaluate(HURRY);
  await p.evaluate((n) => { S.staged = { arrival: 1, squeeze: 1, midroom: 1 }; window.showBeat = () => {}; clearBeats(); window.go = (i) => { if (S.roomIndex !== i) enterRoom(i); clearBeats(); document.getElementById('card-root').innerHTML = ''; }; window.go(n); }, n);
  return { p, ctx, errors };
}
/** In the page: a clock that is hurried. Timers run when it gets to them, and what would be animated or played is written down instead: what, how, and when. */
const HURRY = () => {
  window.hurry = (story) => {
    const real = [[window, 'setTimeout'], [window, 'clearTimeout'], [Date, 'now'], [Math, 'random'], [Element.prototype, 'animate'], [SOUND, 'play'], [SOUND, 'it'], [SOUND, 'blackout']].map(([o, k]) => [o, k, o[k]]), base = Date.now();
    let now = 0, n = 0, due = [], next = 250; const moves = [], heard = []; Object.assign(SIGHT, { lit: 0, held: 0, heard: 0 });      // the last time this clock ran, it ran ahead
    window.setTimeout = (fn, ms) => { due.push({ at: now + Math.max(0, ms || 0), fn, id: ++n }); return n; }; window.clearTimeout = (k) => { due = due.filter((d) => d.id !== k); }; Date.now = () => base + now;
    Element.prototype.animate = function (frames, { duration }) {
      const a = { el: this, is: this.id || this.className || this.parentNode.className + ' ' + this.localName, frames, at: now, long: duration, end: Infinity, cancel() { a.end = Math.min(a.end, now); }, set onfinish(fn) { setTimeout(() => { if (a.end === Infinity) fn(); }, duration); } };
      moves.push(a); return a;
    };
    SOUND.play = (s, o) => { heard.push({ at: now, s, o: o || {} }); }; SOUND.it = (near, o) => { heard.push({ at: now, s: 'it', near, o: o || {} }); }; SOUND.blackout = () => { heard.push({ at: now, s: 'blackout', o: {} }); };
    const go = (ms) => { for (const until = now + ms; ;) { due.sort((a, b) => a.at - b.at); const at = Math.min(due.length ? due[0].at : Infinity, next); if (at > until) { now = until; return; } now = at; if (due.length && due[0].at <= now) due.shift().fn(); else { next += 250; tick(); } } };
    /** How much there is of something at a moment, from 0 to 1. */
    const level = (el, t) => {
      const a = moves.filter((m) => m.el === el && 'opacity' in m.frames[0] && m.at <= t && t < m.end).pop(); if (!a) return 0;
      const f = a.frames, k = Math.min(1, (t - a.at) / a.long), at = (i) => f[i].offset ?? i / (f.length - 1);
      for (let i = 1; i < f.length; i++) if (k <= at(i)) return +f[i - 1].opacity + (f[i].opacity - f[i - 1].opacity) * (at(i) > at(i - 1) ? (k - at(i - 1)) / (at(i) - at(i - 1)) : 1);
      return +f[f.length - 1].opacity;
    };
    try { return story({ go, moves, heard, level, now: () => now }); } finally { real.forEach(([o, k, was]) => { o[k] = was; }); Object.assign(SIGHT, { lit: 0, held: 0, heard: 0 }); }
  };
};
/** How much of the first picture is not the same in the second, in hundredths of it. */
const differ = (p, a, b) => p.evaluate(async (two) => {
  const [a, b] = await Promise.all(two.map(async (s) => { const im = await createImageBitmap(await (await fetch(`data:image/png;base64,${s}`)).blob()), c = new OffscreenCanvas(im.width, im.height).getContext('2d'); c.drawImage(im, 0, 0); return c.getImageData(0, 0, im.width, im.height).data; }));
  let n = 0; for (let k = 0; k < a.length; k += 4) if (Math.abs((a[k] - b[k]) * 0.3 + (a[k + 1] - b[k + 1]) * 0.59 + (a[k + 2] - b[k + 2]) * 0.11) > 10) n++;
  return n * 400 / a.length;
}, [a, b].map((x) => x.toString('base64')));

const checks = {
  /* The picture holds still, or goes slowly round, and nothing happens to the whole of it that nobody can account for. */
  async steady(b) {
    await Promise.all(ALL.map(async (id) => {
      const { p, ctx, errors } = await inside(b, id, 0);
      const sways = await p.evaluate(() => ACTIVE.rooms.map((room, i) => {
        window.go(i); document.body.classList.remove('at-rest');
        const el = document.getElementById('scene'), a = el.getAnimations().find((x) => x.animationName), out = { room: room.name, fast: 0, turn: 99 }; if (!a) return out;
        a.pause(); const long = a.effect.getTiming().duration, corners = (t) => { a.currentTime = t % long; const m = new DOMMatrix(getComputedStyle(el).transform); return [[-800, -450], [800, -450], [800, 450], [-800, 450]].flatMap(([x, y]) => { const q = m.transformPoint(new DOMPoint(x, y)); return [q.x, q.y]; }); };
        let was = corners(0); const way = [], last = [];
        for (let t = 50; t <= long * 2; t += 50) {
          const now = corners(t); for (let k = 0; k < 8; k += 2) out.fast = Math.max(out.fast, Math.hypot(now[k] - was[k], now[k + 1] - was[k + 1]) * 20);
          now.forEach((v, k) => { const d = v - was[k], s = Math.sign(d); if (Math.abs(d) < 0.004) return; if (way[k] && s !== way[k]) { if (last[k]) out.turn = Math.min(out.turn, (t - last[k]) / 1000); last[k] = t; } way[k] = s; }); was = now;
        }
        return out;
      }));
      const jerky = sways.filter((r) => r.fast > 15 || r.turn < 1.5);
      check(`${id}: no room jerks, and one that sways takes its time over it`, !jerky.length, jerky.map((r) => `${r.room}: ${r.fast.toFixed(0)} px a second, and turns after ${r.turn.toFixed(2)} s`).join('; '));

      // every room, left alone for eleven minutes on a clock that is hurried: what is seen, and what was heard with it
      const alone = await p.evaluate(() => {
        const bad = [], again = [], vfx = { ...ROOM_VFX };
        ACTIVE.rooms.forEach((room, r) => { window.go(r); clearTimeout(roomEventTimer); hurry(({ go, heard, now }) => {
          const seen = []; for (const k of Object.keys(ROOM_VFX)) ROOM_VFX[k] = (on) => { seen.push({ k, on, at: now() }); };
          startRoomEvents(r); go(660000); clearTimeout(roomEventTimer);
          for (const { k, on, at } of seen) {
            const where = Array.isArray(on) ? on[0] : on ? ((o) => o && (o.pos.x + o.pos.w / 2) * 16)(room.objects.find((o) => o.id === on)) : null, h = heard.find((h) => h.at >= at);
            if (!h || h.o.v !== k || h.at - at > (k === 'strike' ? 1500 : 0)) bad.push(`${room.name}: ${k}, at nothing`); else if (k === 'shake' || k === 'shadow') bad.push(`${room.name}: ${k}, at a ${h.s}`);
            else if (k === 'strike' && (h.s !== 'thunder' || h.at - at < LEAD)) bad.push(`${room.name}: lightning, with a ${h.s} ${h.at - at} ms after it was sent for`);
            else if (k === 'sparks' && !(Math.abs(where / 800 - 1 - h.o.at) < 0.12)) bad.push(`${room.name}: sparks at ${where}, and the ${h.s} is heard at ${h.o.at}`);
          }
          const dumb = heard.filter((h) => h.o.v && !seen.some((x) => x.k === h.o.v && x.at <= h.at && h.at - x.at < 1500)); if (dumb.length) bad.push(`${room.name}: a ${dumb[0].s} that should be seen as well`);
        }); Object.assign(ROOM_VFX, vfx); });
        // and as the locks open, one after the other: the room is painted for each of them once, and nobody is standing in it
        const nobody = (room, n) => { const there = [...document.querySelectorAll('#scene .lurk')].filter((e) => [e, ...e.querySelectorAll(':not(clipPath,clipPath *,defs *)')].some((q) => getComputedStyle(q).visibility !== 'hidden')); if (there.length) again.push(`${room.name}, ${n} open: somebody is standing at ${there.map((e) => e.dataset.at)}`); if (!Number.isFinite(placeAt(n))) again.push(`${room.name}, ${n} open: there is nowhere for them to be`); };
        ACTIVE.rooms.forEach((room, r) => { S.solved = new Set(); window.go(r); renderScene(); S.celebrated = { [r]: true }; const sheet = document.querySelector('#scene>.still'); nobody(room, 0); room.objects.filter((o) => o.puzzle).forEach((o, n) => {
          S.solved.add(o.id); renderHotspots(); sheet.getBoundingClientRect(); sheet.getAnimations({ subtree: true }).forEach((a) => again.push(`${room.name}, lock ${n + 1}: ${a.transitionProperty || a.animationName} of ${a.effect.target.getAttribute('class')}`));
          nobody(room, n + 1);
          document.querySelectorAll('#scene .since').forEach((e) => { const here = n + 1 >= +e.dataset.at && n + 1 <= +(e.dataset.to || 99); if ((getComputedStyle(e).display !== 'none') !== here) again.push(`${room.name}, lock ${n + 1}: what is there from ${e.dataset.at} on ${here ? 'is not' : 'is'} there`); });
        }); });
        return { bad: [...new Set(bad)], again: [...new Set(again)], surge: [...document.querySelectorAll('#scene .surge')].map((e) => getComputedStyle(e).filter) };
      });
      check(`${id}: nothing is seen that is not heard, and it is seen where it is heard`, !alone.bad.length, alone.bad.join('; '));
      check(`${id}: a lock that opens is one painting of the room, and nobody is ever standing in it`, !alone.again.length, alone.again.slice(0, 4).join('; '));
      check(`${id}: no light in it is a blur, which has to be worked out for every picture`, alone.surge.length > 0 && alone.surge.every((f) => f === 'none') && !errors.length, `${alone.surge} ${errors.join(' | ')}`);
      await ctx.close();
    }));
    const { p, ctx } = await inside(b, 'eldermoor', 1);
    const been = await p.evaluate(() => {
      const o = currentRoom().objects.find((x) => x.puzzle && !x.hiddenUntil), it = SOUND.it, at = []; S.solved = new Set([o.id]); renderHotspots(); SOUND.it = (near, o) => at.push(o.at);
      let touched = 0; const w = new MutationObserver((l) => { touched += l.length; }); w.observe(document.getElementById('scene'), { attributes: true, childList: true, subtree: true }); DIRECTOR.tamper(() => {}); touched += w.takeRecords().length; SOUND.it = it; return { at, on: panOf(o), touched };
    });
    check('somebody at a thing you had finished with is heard there, and there is nobody to be seen', been.at.length === 1 && Math.abs(been.at[0] - been.on) < 0.01 && been.touched === 0, JSON.stringify(been));
    const dip = await p.evaluate(() => { const el = document.getElementById('dip'), a = () => +getComputedStyle(el).opacity, before = a(); let touched = 0; const o = new MutationObserver((l) => { touched += l.length; }); o.observe(document.getElementById('scene'), { attributes: true, childList: true, subtree: true }); ROOM_VFX.dim(); touched += o.takeRecords().length; const run = el.getAnimations()[0], at = [80, 190, 320, 900, 1599].map((ms) => { run.pause(); run.currentTime = ms; return a(); }); run.finish(); return { before, at, after: a(), touched, click: getComputedStyle(el).pointerEvents }; });
    check('a lamp that fails flickers, twice and then slowly up, and the picture is not painted for it', dip.before === 0 && dip.at[0] > 0.4 && dip.at[1] < 0.2 && dip.at[2] > 0.5 && dip.at[3] < 0.3 && dip.at[4] < 0.01 && dip.after === 0 && dip.touched === 0 && dip.click === 'none', JSON.stringify(dip));
    await ctx.close();
  },

  /* A crew of phones has something to say every few seconds. None of it may be seen in the rings that have nothing to do with it. */
  async rings(b) {
    const { p, ctx, errors } = await inside(b, 'vorstag', 0);
    const out = await p.evaluate(async () => {
      const all = () => [...document.querySelectorAll('#hotspots .hotspot')], pulse = (e) => e.querySelector('.ring').getAnimations()[0], ids = () => all().map((e) => e.dataset.obj).join(), said = {};
      renderHotspots(); await new Promise((r) => setTimeout(r, 700)); const was = all(), t = was.map((e) => pulse(e).currentTime);
      for (let i = 0; i < 3; i++) renderHotspots();
      said.same = all().every((e, i) => e === was[i]) && all().length === was.length; said.on = all().every((e, i) => pulse(e) && pulse(e).currentTime >= t[i]);
      const room = currentRoom(), one = room.objects.find((o) => o.puzzle && !o.hiddenUntil), late = room.objects.find((o) => o.hiddenUntil);
      S.solved.add(one.id); if (late) S.solved.add(late.hiddenUntil); S.urged = null; renderHotspots();
      const now = all(); said.done = now.find((e) => e.dataset.obj === one.id).classList.contains('done'); said.order = ids() === room.objects.filter(objVisible).map((o) => o.id).join();
      said.kept = was.every((e) => now.includes(e)); S.solved.clear(); renderHotspots(); said.back = ids() === room.objects.filter(objVisible).map((o) => o.id).join() && !all().some((e) => e.classList.contains('done'));
      const first = all()[0]; window.go(1); said.next = !all().includes(first) && ids() === currentRoom().objects.filter(objVisible).map((o) => o.id).join(); window.go(0); return said;
    });
    check('a report that changes nothing leaves every ring where it is, in the middle of its glow', out.same && out.on, JSON.stringify(out));
    check('a lock that opens changes its own ring and no other; what is uncovered gets one, in its place', out.done && out.kept && out.order && out.back, JSON.stringify(out));
    check('and the next room has its own', out.next, JSON.stringify(out));
    const at = await p.evaluate(() => { const b = document.querySelector('#hotspots .hotspot .ring').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
    await p.mouse.move(...at); await p.mouse.down(); await p.evaluate(() => renderHotspots()); await p.mouse.up();
    check('a tap is not lost when a phone reports in the middle of it', await p.waitForFunction(() => !document.getElementById('overlay').classList.contains('hidden'), null, { timeout: 2000 }).then(() => true, () => false) && !errors.length, errors.join(' | '));
    await ctx.close();
  },

  /* Whatever is loose in the building does not come in while the crew is still reading where they are. */
  async manners(b) {
    const { p, ctx } = await inside(b, 'erebus', 2);
    const out = await p.evaluate(async () => {
      let came = 0; DIRECTOR.passing = (done) => { came++; done(); }; S.staged = {}; S.lastIntrusion = 0; enterRoom(3); clearBeats(); const card = !!document.getElementById('room-card');
      directorBusy = false; for (let i = 0; i < 3; i++) directorCheck(); const during = came; document.getElementById('enter-room-btn').click(); await new Promise((r) => setTimeout(r, 500)); return { card, during };
    });
    check('nobody walks through the last room behind the card that says where you are', out.card && out.during === 0, JSON.stringify(out));
    check('and once it is gone, somebody does', await p.waitForFunction(() => { clearBeats(); return S.staged.arrival; }, null, { timeout: 6000, polling: 300 }).then(() => true, () => false));
    await ctx.close();
    await Promise.all(ALL.map(async (id) => {
      const { p, ctx, errors } = await inside(b, id, 1);
      const out = await p.evaluate(() => {
        const bad = [], told = []; window.showBeat = (line) => told.push(line); S.solved = new Set(); S.celebrated = { 1: true, 3: true }; renderScene(); renderHotspots(); clearTimeout(roomEventTimer);
        const locks = currentRoom().objects.filter((o) => o.puzzle), left = () => document.querySelector('#scene>.glare,#scene>.found');
        hurry(({ go, moves, heard, level, now }) => {
          Math.random = () => 0.9; const flashes = () => moves.filter((a) => a.is === 'glare').length, until = (what) => { for (let t = 0; t < 30000 && !what(); t += 20) go(20); return what(); }, dark = document.getElementById('dip');
          // in the middle of it somebody opens something: it is over, at once, and it has been seen
          S.solved.add(locks[0].id); renderHotspots(); if (!until(flashes)) bad.push('nobody comes'); go(100); openModal(locks[0].id); let h = heard.length, f = flashes(); go(400); if (left() || level(dark, now()) > 0.01) bad.push('something is left in front of a close-up');
          go(9000); if (heard.length > h || flashes() > f) bad.push('it goes on behind a close-up'); closeModal(); go(20000); if (flashes() > f) bad.push('seen already, and there it is again');
          // before the light: it has not been seen, and is not lost
          S.solved.add(locks[1].id); renderHotspots(); until(() => document.querySelector('#scene>.found')); openModal(locks[0].id); f = flashes(); go(9000); if (flashes() > f || left()) bad.push('it did not wait'); closeModal(); if (!until(() => flashes() > f)) bad.push('it waited, and never came'); go(9000);
          // a line of the story is up: that comes first
          beatShowing = true; S.solved.add(locks[2].id); renderHotspots(); f = flashes(); go(30000); if (flashes() > f) bad.push('somebody comes behind a line of the story'); beatShowing = false; if (!until(() => flashes() > f)) bad.push('and nobody does once it is read'); go(9000);
          // or one comes up in the middle of it, because a phone has opened something
          ROOM_VFX.shadow(); f = flashes(); if (!until(() => flashes() > f)) bad.push('a wrong try too many, and nobody stirs'); go(100); beatShowing = true; f = flashes(); h = heard.length; go(9000); if (flashes() > f || heard.slice(h).some((x) => x.s !== 'it') || left()) bad.push('it goes on behind a line of the story'); beatShowing = false;
          // or the time runs out, in the middle of it and before it
          go(20000); ROOM_VFX.shadow(); f = flashes(); if (!until(() => flashes() > f)) bad.push('nobody stirs a second time'); go(100); gameOver(); f = flashes(); go(9000); if (flashes() > f || left() || level(dark, now()) > 0.01) bad.push('it goes on when the time is up'); continueOvertime(); S.overtime = false;
          go(20000); ROOM_VFX.shadow(); until(() => document.querySelector('#scene>.found')); gameOver(); f = flashes(); go(9000); if (flashes() > f || left()) bad.push('it comes when the time is up'); continueOvertime(); S.overtime = false; if (!until(() => flashes() > f)) bad.push('and is lost to a crew that goes on'); go(9000);
        });
        // and if for any reason nobody comes at all: the way on is not kept from anybody for long
        const comes = window.appear; window.appear = () => {}; window.go(2); clearTimeout(roomEventTimer); S.celebrated[2] = true; S.solved = new Set(currentRoom().objects.map((o) => o.id));
        hurry(({ go, now }) => { const panel = () => getComputedStyle(document.getElementById('room-complete')).visibility === 'visible'; go(60000); renderHotspots(); const from = now(); if (panel()) bad.push('the way on is there before anybody has been seen'); while (!panel() && now() - from < 60000) go(250); if (now() - from > 18000) bad.push(`the way on took ${(now() - from) / 1000} seconds`); }); window.appear = comes;
        window.go(3); clearTimeout(roomEventTimer); S.solved = new Set(); S.staged = { squeeze: true, midroom: true }; S.lastIntrusion = 0; directorBusy = false; told.length = 0;
        hurry(({ go, moves, now }) => {
          directorCheck(); go(300); openModal(currentRoom().objects.find((o) => !o.hiddenUntil).id); go(3000); if (told.length || moves.some((a) => a.is === 'glare')) bad.push('told of somebody they have not seen'); closeModal(); go(1000);
          directorCheck(); go(200); if (told.length) bad.push('told before there is anything to be seen'); go(20000); const seen = moves.filter((a) => a.is.startsWith('found') && a.frames[0].opacity === 1); if (told.length !== 1 || told[0] !== ACTIVE.intrusions.arrival || !seen.length) bad.push(`told ${told.length} times, seen ${seen.length}`);
          S.lastIntrusion = 0; directorCheck(); go(9000); if (told.length > 1) bad.push('told twice');
        });
        return bad;
      });
      check(`${id}: whoever it is does not come while something is being read, stops when something is opened, and is spoken of only when seen`, !out.length && !errors.length, `${out.join('; ')} ${errors.join(' | ')}`);
      await ctx.close();
    }));
  },

  /* Somebody is in the room for one flash, after something has been found, and at the next one there is nobody. The page's own code, on a clock that is hurried; every room, every lock, and three kinds of luck. */
  async glimpse(b) {
    await Promise.all(ALL.map(async (id) => {
      const { p, ctx, errors } = await inside(b, id, 0);
      const out = await p.evaluate(() => {
        const bad = new Set(), took = [], said = { flashes: 0, seen: 0, nobody: 0, most: 0 }, is = (a, k) => a.is.split(' ')[0] === k, light = (a) => is(a, 'glare') && 'opacity' in a.frames[0];
        ACTIVE.rooms.forEach((room, r) => { for (const luck of [0.1, 0.3, 0.9]) {
          S.solved = new Set(); S.celebrated = { [r]: true }; window.go(r); renderScene(); clearTimeout(roomEventTimer); const still = document.querySelector('#scene>.still'), locks = room.objects.filter((o) => o.puzzle); let when = '';
          const no = (what) => bad.add(`${room.name}, ${when}: ${what}`);
          hurry(({ go, moves, heard, level, now }) => {
            Math.random = () => luck; const panel = () => getComputedStyle(document.getElementById('room-complete')).visibility === 'visible' && !document.getElementById('room-complete').classList.contains('hidden');
            when = 'nothing found'; go(40000); if (moves.length || heard.length) no(`${moves.length} things move, ${heard.map((h) => h.s)} is heard`);
            locks.forEach((o, i) => {
              when = `${i + 1} open`; const from = now(), last = i === locks.length - 1, m0 = moves.length, h0 = heard.length; S.solved.add(o.id); renderHotspots(); still.getBoundingClientRect();
              const w = new MutationObserver(() => {}); w.observe(still, { attributes: true, childList: true, subtree: true });
              let shown = panel() ? 0 : Infinity; for (let t = 0; t < 30000; t += 100) { go(100); if (last && shown === Infinity && panel()) shown = now(); }
              if (w.takeRecords().length) no('the picture itself is touched'); w.disconnect();
              const mine = moves.slice(m0), flashes = mine.filter(light), them = mine.filter((a) => is(a, 'found')), it = heard.slice(h0).filter((h) => h.s === 'it'), sheets = [...new Set(them.map((a) => a.el))], dark = document.getElementById('dip');
              if (mine.some((a) => !['found', 'glare', 'dip'].some((k) => is(a, k)) || a.frames.some((f) => Object.keys(f).some((k) => !['opacity', 'offset', 'transform'].includes(k))))) no(`something else is moved: ${mine.map((a) => a.is)}`);
              if (flashes.length < 2 && them.length || !flashes.length) return no(`${flashes.length} flashes`);
              if (flashes[0].at - from < (last ? 400 : 1000) || flashes[0].at - from > (last ? 4500 : 12000)) no(`the first flash is ${flashes[0].at - from} ms after it`);
              said.flashes += flashes.length;
              for (const el of sheets) {                       // nobody before the light, there for as long as it lasts, a trace after it, and gone with the next
                const first = Math.min(...them.filter((a) => a.el === el).map((a) => a.at)), on = flashes.find((f) => f.at === first), next = flashes.find((f) => f.at > first), late = el.classList.contains('late');
                if (!on || !next) { no('somebody is there without a flash, or there is none after it'); continue; }
                const peak = Math.max(...Array.from({ length: 40 }, (_, k) => first + k * 25).map((t) => Math.min(level(on.el, t), level(el, t)))); if (!(late || peak > 0.5)) no(`only ${peak.toFixed(2)} of them in the light`);
                if (late && level(el, first + 100) > 0.05) no('eyes, in the light'); if (level(el, next.at - 1) > 0.11) no(`${level(el, next.at - 1).toFixed(2)} of them left when the next flash comes`);
                for (let t = next.at + 60; t < next.at + 3000; t += 50) if (level(el, t) > 0.02) { no(`still there ${t - next.at} ms into the next flash`); break; }
              }
              if (sheets.length) { said.seen++; if (it.length !== 1) no(`${it.length} sounds of theirs`); else if (it[0].at <= Math.max(...them.filter((a) => level(a.el, a.at + 1) > 0.5 || a.el.classList.contains('late')).map((a) => a.at)) + 400) no('it is heard before the light has gone'); } else { said.nobody++; if (it.length) no('it is heard, and nobody was there'); if (last) no('nobody, and that was the last lock'); }
              // lightning is seen, and then heard; a lamp beside the line is heard coming
              flashes.forEach((f) => { const h = heard.find((h) => Math.abs(h.at - f.at) <= 300 && h.s !== 'it' && h.s !== 'blackout'); if (!h) no('a flash that nothing is heard of'); });
              // no more than three in any second: how light it is, moment by moment, and every time that goes up by a tenth or more
              const lit = (t) => (1 - level(dark, t)) * (1 + flashes.reduce((n, f) => n + level(f.el, t), 0)) / 2, ups = []; let low = lit(from), high = low, up = false;
              for (let t = from; t < now(); t += 5) { const v = lit(t); if (up) { high = Math.max(high, v); if (v < high - 0.1) { up = false; low = v; } } else { low = Math.min(low, v); if (v > low + 0.1) { up = true; high = v; ups.push(t); } } }
              const most = Math.max(...ups.map((t) => ups.filter((q) => q >= t && q < t + 1000).length)); said.most = Math.max(said.most, most); if (most > 3) no(`${most} flashes in a second`);
              // afterwards it is as if nothing had been
              if (document.querySelector('#scene>.glare,#scene>.found') || SIGHT.run || level(dark, now()) > 0.01) no('something is left of it');
              if (last) { took.push(shown - from); const end = Math.max(...them.map((a) => a.at)); if (!(shown - from < 9000) || !them.some((a) => a.at < shown)) no(`the way on is shown after ${shown - from} ms`); }
            });
          });
        } });
        return { bad: [...bad], ...said, took: [Math.min(...took), Math.max(...took)] };
      });
      check(`${id}: nobody until something is found, then in a flash or two, and gone with the next (${out.seen} seen, ${out.nobody} times nobody, ${out.flashes} flashes)`, !out.bad.length && out.seen > 20 && out.nobody > 0 && !errors.length, `${out.bad.slice(0, 5).join('; ')} ${errors.join(' | ')}`);
      check(`${id}: at most ${out.most} flashes in any second; and the way on waits ${out.took.map((t) => (t / 1000).toFixed(1)).join(' to ')} seconds for the last of it`, out.most <= 3 && out.took[1] < 9000);
      await ctx.close();
    }));
  },

  /* And wherever they are drawn, they can be seen by it. */
  async places(b) {
    const todo = [...ALL]; await Promise.all([1, 2, 3].map(async () => { for (let id; (id = todo.shift());) {      // three at a time: it is all drawing, and there are only so many processors
      const { p, ctx, errors } = await inside(b, id, 0), dim = [], got = [];
      await p.addStyleTag({ content: '#fx,#hud,#hotspots,#objective,#room-complete,#vignette{display:none!important} *{animation-play-state:paused!important;transition:none!important}' });      // dust and rain would have a say in it
      const all = await p.evaluate(() => { window.expect = () => {}; window.comeToRest(); return ACTIVE.rooms.flatMap((room, r) => { window.go(r); const here = [...document.querySelectorAll('#scene .lurk')]; return [...new Set(here.map((e) => +e.dataset.at))].flatMap((n) => { const steps = [...new Set(here.filter((e) => +e.dataset.at === n && e.dataset.step).map((e) => e.dataset.step))]; return (steps.length ? steps : [null]).map((k) => [r, n, k]); }); }); });
      for (const [r, n, step] of all) {
        const clip = await p.evaluate(([r, n, step]) => {
          S.solved = new Set(ACTIVE.rooms[r].objects.filter((o) => o.puzzle).slice(0, n).map((o) => o.id)); S.celebrated = { [r]: true }; window.go(r); clearTimeout(roomEventTimer); renderHotspots();
          const light = lightHere(), who = cutting([n, step]), scene = document.getElementById('scene'); scene.append(who); const sheet = glare(who.at, light); flash(light, sheet, who, null);
          const t = who.late ? 900 : { bolt: 40, sky: 430, power: 500, lamp: 370 }[light.k]; [scene, document.getElementById('dip')].flatMap((e) => e.getAnimations({ subtree: true })).filter((a) => !a.animationName).forEach((a) => { a.pause(); a.currentTime = t; });
          const q = who.getBoundingClientRect(), x = Math.max(0, q.x), y = Math.max(0, q.y); window.who = who; return { x, y, width: Math.min(1280, q.right) - x, height: Math.min(720, q.bottom) - y };
        }, [r, n, step]);
        // without them, with them, and without them again: a browser that is still busy drawing is asked once more
        let share = 0, area = 0;
        for (const wait of [60, 250, 700, 1500]) {
          const shots = []; for (const on of [false, true, false]) { await p.evaluate((on) => { window.who.style.display = on ? '' : 'none'; }, on); await p.waitForTimeout(on ? wait : 30); shots.push(await p.screenshot({ clip })); }
          share = await differ(p, shots[1], shots[2]); area = share / 100 * clip.width * clip.height; if (await differ(p, shots[0], shots[2]) < 0.5 && area >= 200) break;
        }
        await p.evaluate(() => { [document.getElementById('scene'), document.getElementById('dip')].flatMap((e) => e.getAnimations({ subtree: true })).filter((a) => !a.animationName).forEach((a) => a.cancel()); document.querySelectorAll('#scene>.glare,#scene>.found').forEach((e) => e.remove()); });
        got.push([r + 1, n, step, Math.round(share), Math.round(area)]);
        if (area < 200) dim.push(`room ${r + 1}, place ${n}${step ? '.' + step : ''}: ${share.toFixed(1)}% of ${Math.round(clip.width)}×${Math.round(clip.height)}`);
      }
      if (process.env.SHOW) console.log(id, JSON.stringify(got));
      check(`${id}: in all ${all.length} places they are drawn in, the flash shows them`, !dim.length && !errors.length, `${dim.join('; ')} ${errors.join(' | ')}`);
      await ctx.close();
    } }));
  },

  /* And it costs next to nothing: what the browser says it has painted, from the moment they are cut out until the second light is gone. The room itself must not be among it: that is a picture that catches, just when everybody is looking. Nor may anything large be painted for the dark that closes in as the hour runs out: that is every few seconds. */
  async painted(b) {
    const all = await Promise.all(ALL.map(async (id) => ({ id, ...await inside(b, id, 1) })));
    await Promise.all(all.map(({ p }) => p.evaluate(() => { window.expect = window.keepUp = () => {}; clearTimeout(roomEventTimer); S.celebrated = { 1: true }; S.solved = new Set(currentRoom().objects.filter((o) => o.puzzle).slice(0, 2).map((o) => o.id)); renderHotspots(); })));
    await all[0].p.waitForTimeout(1200); await b.startTracing(undefined, { categories: ['cc', 'devtools.timeline', 'disabled-by-default-devtools.timeline', 'blink.user_timing'] });
    await Promise.all(all.map(({ p }) => p.evaluate(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms)), light = lightHere(), scene = document.getElementById('scene'); performance.mark('they come'); performance.mark('in ' + ACTIVE.id); const who = cutting([placeAt(2)]); scene.append(who); await wait(120);
      for (const them of [who, null]) { const sheet = glare(who.at, light); await wait(LEAD); flash(light, sheet, them, them ? null : who); await wait(lasts(kindOf(light).glare) + 250); }
      performance.mark('they are gone'); await wait(150);
      document.head.append(Object.assign(document.createElement('style'), { textContent: '#vignette::after{transition-duration:.2s!important}' })); for (let k = 1; k < 4; k++) { document.getElementById('vignette').style.setProperty('--tight', 0.6 + k / 100); await wait(350); } performance.mark('it has closed in'); await wait(100);
      const all = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); Object.entries({ width: 1600, height: 900, opacity: 0.02 }).forEach(([k, v]) => all.setAttribute(k, v)); document.querySelector('#scene>.still').append(all); await wait(900);      // and now all of it has to be, so that we know what that looks like
    })));
    const { traceEvents: ev } = JSON.parse((await b.stopTracing()).toString()), marks = (name) => ev.filter((e) => e.name === name && e.ts);
    const rows = marks('they come').map(({ pid, ts }) => {
      const id = ev.find((e) => e.pid === pid && e.name.startsWith('in ') && e.ts).name.slice(3), [gone, closed] = ['they are gone', 'it has closed in'].map((k) => marks(k).find((e) => e.pid === pid).ts), 
        // for every sheet the browser keeps, the most it has painted of it for any one picture
        tiles = (from, to) => { const at = {}; ev.filter((e) => e.name === 'RasterTask' && e.pid === pid && e.ts >= from && e.ts < to && e.args.tileData).forEach(({ args: { tileData: { layerId, sourceFrameNumber: f } } }) => { const of = at[layerId] = at[layerId] || {}; of[f] = (of[f] || 0) + 1; }); return Object.fromEntries(Object.entries(at).map(([k, of]) => [k, Math.max(...Object.values(of))])); };
      const after = Object.entries(tiles(closed + 50000, Infinity)).sort((a, b) => b[1] - a[1])[0] || [0, 0], during = tiles(ts, gone); return { id, full: after[1], room: during[after[0]] || 0, sheets: Object.values(during).filter((n) => n > after[1] * 0.8), edge: Object.values(tiles(gone, closed)).filter((n) => n > after[1] * 0.8) };
    });
    check(`in none of the ${rows.length} stories is the room painted again for somebody to be seen in it, and each light only once`, rows.length === ALL.length && rows.every((r) => r.full > 8 && r.room <= r.full * 0.2 && r.sheets.length <= 2 && r.sheets.every((n) => n < r.full * 2.5)), JSON.stringify(rows));
    check('and as the hour runs out the dark closes in without anything large being painted again', rows.every((r) => !r.edge.length), JSON.stringify(rows.map((r) => [r.id, ...r.edge])));
    check('no JS errors', all.every(({ errors }) => !errors.length), all.map(({ errors }) => errors.join()).join(' ')); if (process.env.SHOW) console.log(JSON.stringify(rows)); await Promise.all(all.map(({ ctx }) => ctx.close()));
  },

  /* What stirs of a thing is drawn over the room, when there is something to see, and the thing itself stands still. */
  async stirring(b) {
    await Promise.all(ALL.map(async (id) => {
      const { p, ctx } = await inside(b, id, 0);
      const out = await p.evaluate(async () => {
        const bad = [], seen = []; const frame = () => new Promise((k) => requestAnimationFrame(() => requestAnimationFrame(k)));
        for (const [i, room] of ACTIVE.rooms.entries()) for (const o of room.objects.filter((o) => o.stir)) for (const open of [[], room.objects.filter((x) => x.puzzle && x !== o).map((x) => x.id), room.objects.filter((x) => x.puzzle).map((x) => x.id)]) {
          S.celebrated = { [i]: true }; S.solved = new Set(open); window.go(i); renderScene(); renderHotspots(); await frame();
          const it = document.getElementById('st-' + o.id), el = document.getElementById('el-' + o.id), want = stirOf(o), where = `${o.id} with ${open.length} open`;
          const moving = it ? it.getAnimations({ subtree: true }).length : 0;
          if (!it || !it.closest('#scene>.air')) bad.push(`${where}: not over the room`);
          if (el.getAnimations({ subtree: true }).length) bad.push(`${where}: moves in the picture`);
          if (!!want !== moving > 0) bad.push(`${where}: ${want ? 'should be moving' : 'should have nothing moving'}`);
          if (want) seen.push(o.id);
        }
        return { bad, seen: [...new Set(seen)], all: ACTIVE.rooms.flatMap((r) => r.objects.filter((o) => o.stir).map((o) => o.id)) };
      });
      if (out.all.length) check(`${id}: ${out.all.join(' and ')} stirs when it should, over the room and not in it`, !out.bad.length && out.seen.length === out.all.length, `${out.bad.join('; ')} seen: ${out.seen}`);
      await ctx.close();
    }));
  },

  /* What is only found later is not there to be seen before: not on the big screen, and not on a phone that is still typing its name. */
  async hidden(b) {
    await Promise.all(ALL.map(async (id) => {
      const { p, ctx } = await inside(b, id, 0), code = await p.evaluate(() => S.code), late = await p.evaluate(() => ACTIVE.rooms.some((r) => r.objects.some((o) => o.hiddenUntil)));
      const ph = await ctx.newPage(); await ph.setViewportSize({ width: 390, height: 800 }); await ph.goto(`${BASE}/?join=${code}`);
      await ph.waitForSelector('#join-btn', { state: 'visible' }); await ph.waitForFunction(() => document.querySelector('#phone-scene svg'));
      const who = await ph.evaluate(() => ACTIVE.rooms.map((room, i) => { S.roomIndex = i; S.solved = new Set(room.objects.map((o) => o.id)); hangPicture(room); const all = [...document.querySelectorAll('#phone-scene .lurk')]; return [all.length, all.filter((e) => getComputedStyle(e).display !== 'none').length]; }));
      check(`${id}: nobody is ever in the picture on a phone`, who.every(([all, seen]) => all && !seen), JSON.stringify(who));
      if (!late) return ctx.close();
      const look = (page, hang) => page.evaluate(async (hang) => {
        const bad = [], names = []; const seen = (o) => ['el-', 'st-'].map((k) => document.getElementById(k + o.id)).filter(Boolean).some((e) => getComputedStyle(e).display !== 'none');
        for (const [i, room] of ACTIVE.rooms.entries()) for (const o of room.objects.filter((o) => o.hiddenUntil)) {
          S.solved = new Set(); S.roomIndex = i; (0, eval)(hang)(room); if (seen(o)) bad.push(`${o.name} is there already`);
          S.solved = new Set([o.hiddenUntil]); (0, eval)(hang)(room); if (!seen(o)) bad.push(`${o.name} never comes`); names.push(o.name);
        }
        return { bad, names };
      }, hang);
      const big = await look(p, '(room) => { renderScene(); }'), small = await look(ph, '(room) => { hangPicture(room); }');
      check(`${id}: ${big.names.join(', ')}: not to be seen until found, on the big screen`, !big.bad.length, big.bad.join('; '));
      check(`${id}: nor on a phone that is still typing its name`, !small.bad.length && await ph.evaluate(() => !S.isPhone), small.bad.join('; '));
      await ctx.close();
    }));
  },

  /* A computer that cannot draw a swaying room fast enough stops swaying it. The times are made up, so that this does not hang on how busy the one it runs on is. */
  async keepingUp(b) {
    const { p, ctx, errors } = await inside(b, 'midnight', 0);
    const out = await p.evaluate(() => {
      const tick = window.keepUp, rest = () => document.body.classList.contains('at-rest'); window.keepUp = () => {}; document.body.classList.remove('at-rest');
      let t = 1e7; const at = (ms, seconds) => { for (let i = 0; i * ms < seconds * 1000; i++) tick(t += ms); return rest(); }, said = {};
      said.sways = getComputedStyle(document.getElementById('scene')).animationName;
      said['60 a second'] = at(16.7, 9); said['30 a second'] = at(33.4, 9); said['24 a second'] = at(41.7, 9);
      at(16.7, 3); tick(t += 2500); said['one long wait'] = at(16.7, 3);
      window.go(0); const was = getComputedStyle(document.getElementById('scene')).transform;
      said['16 a second'] = at(62, 9); said.was = was; said.now = getComputedStyle(document.getElementById('scene')).transform;
      return said;
    });
    check('a room on rails sways', out.sways === 'trainrock', out.sways);
    check('and goes on swaying at 60, at 30 and at 24 pictures a second, and after one long wait', !out['60 a second'] && !out['30 a second'] && !out['24 a second'] && !out['one long wait'], JSON.stringify(out));
    check('at 16 a second it comes to rest', out['16 a second'], JSON.stringify(out));
    const six = (m) => (/\((.*)\)/.exec(m) || [0, '1,0,0,1,0,0'])[1].split(',').map(Number), a = six(out.was), z = six(out.now);
    check('from where it was, without a jump', a.every((v, i) => Math.abs(v - z[i]) < (i > 3 ? 0.6 : 0.002)), `${out.was} then ${out.now}`);
    await p.waitForTimeout(1700);
    const after = await p.evaluate(() => { const still = () => ['scene', 'hotspots'].every((id) => !document.getElementById(id).getAnimations().length && getComputedStyle(document.getElementById(id)).transform === 'none'); const here = still(); window.go(1); return [here, still(), document.getElementById('stage').className]; });
    check('to dead level, and the next room stands still from the start', after[0] && after[1] && /motion-rocking/.test(after[2]), JSON.stringify(after));
    check('no JS errors', !errors.length, errors.join(' | ')); await ctx.close();
    const calm = await inside(b, 'erebus', 1);
    check('a room that never swayed has nothing to stop', await calm.p.evaluate(() => { const tick = window.keepUp; window.keepUp = () => {}; for (let t = 1e7; t < 1e7 + 9000; t += 62) tick(t); return !document.body.classList.contains('at-rest'); }));
    await calm.ctx.close();
  },

  /* Somebody who has asked for less movement: nothing sways, nothing walks. */
  async lessMotion(b) {
    const { p, ctx } = await inside(b, 'midnight', 3, { reducedMotion: 'reduce' });
    const out = await p.evaluate(() => {
      const still = ['scene', 'hotspots'].every((id) => getComputedStyle(document.getElementById(id)).animationName === 'none'), air = document.querySelector('#scene>.air').getAnimations({ subtree: true }).length;
      S.solved = new Set(); S.celebrated = { 3: true }; renderScene(); clearTimeout(roomEventTimer); const said = { still, air, n: 0, up: Infinity, there: Infinity };
      hurry(({ go, moves, level }) => {
        Math.random = () => 0.9; for (const o of currentRoom().objects.filter((o) => o.puzzle)) { S.solved.add(o.id); renderHotspots(); go(40000); }
        for (const a of moves) { const el = a.is.split(' ')[0]; if (!('opacity' in a.frames[0]) || !['glare', 'found'].includes(el)) said.other = a.is; const T = Array.from({ length: a.long / 20 }, (_, k) => a.at + k * 20), top = Math.max(...a.frames.map((f) => f.opacity)); if (el === 'glare') { said.n++; said.up = Math.min(said.up, T.find((t) => level(a.el, t) >= top - 0.001) - a.at); } else if (top > 0.5) said.there = Math.min(said.there, T.filter((t) => level(a.el, t) > 0.9).length * 20); }
        said.jolt = document.getElementById('stage').classList.contains('jolt');
      });
      return said;
    });
    check('asked for less movement, the room and the air in it stand still', out.still && out.air === 0, JSON.stringify(out));
    check('and the light comes slowly, somebody is there for a good second, and nothing jumps, slides or goes dark', out.n >= 4 && out.up >= 900 && out.there >= 1000 && !out.other && !out.jolt, JSON.stringify(out));
    await ctx.close();
  },
};

(async () => {
  const browser = await launch(), only = process.argv.slice(2);
  for (const [name, fn] of Object.entries(checks)) if (!only.length || only.includes(name)) await fn(browser).catch((e) => check(name, false, e.message.split('\n')[0]));
  await browser.close();
  console.log(failed ? `\n${failed} FAILED` : '\nthe picture is steady, what moves in it is seen to, what is hidden is not, and a slow computer is let off');
  process.exit(failed ? 1 : 0);
})();
