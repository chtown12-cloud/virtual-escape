/* What a room does by itself, on the big screen.

   The locks and the pictures have suites of their own. This one is about what
   moves when nobody is touching anything: that the figure who crosses in front
   of the crew in the last room can be seen to (for some weeks nobody could,
   and nothing here noticed); that the parts of a thing that stir do it when
   they should, over the picture and not in it; that a computer which cannot
   keep up with a room that sways is let off it, and no other is; that what
   nobody has found yet is not in the picture, on any screen; and that the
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

/** The big screen, playing `story`, standing in room `n` with nothing over it. */
async function inside(browser, story, n, more = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, ...more });
  await ctx.route(/gstatic\.com|firebaseio\.com|firebasedatabase\.app/, (r) => r.abort());
  const p = await ctx.newPage(), errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(`${BASE}/?s=${story}`);
  await p.waitForFunction(() => !document.getElementById('start-btn').disabled); await p.click('#start-btn');
  await p.waitForFunction(() => S.code); await p.click('#qr-done'); await p.waitForFunction(() => S.started);
  await p.evaluate((n) => { window.showBeat = () => {}; clearBeats(); window.go = (i) => { if (S.roomIndex !== i) enterRoom(i); clearBeats(); document.getElementById('card-root').innerHTML = ''; }; window.go(n); }, n);
  return { p, ctx, errors };
}
/** How light the picture is, from 0 to 255, in ten strips from left to right. */
async function strips(p) {
  const shot = (await p.screenshot({ type: 'jpeg', quality: 80, clip: { x: 0, y: 90, width: 1280, height: 540 } })).toString('base64');
  return p.evaluate(async (shot) => {
    const im = await createImageBitmap(await (await fetch(`data:image/jpeg;base64,${shot}`)).blob()), c = new OffscreenCanvas(10, 1).getContext('2d', { willReadFrequently: true });
    c.imageSmoothingQuality = 'high'; const whole = new OffscreenCanvas(im.width, im.height).getContext('2d'); whole.drawImage(im, 0, 0);
    const d = whole.getImageData(0, 0, im.width, im.height).data, out = Array(10).fill(0), w = im.width / 10;
    for (let y = 0; y < im.height; y += 6) for (let x = 0; x < im.width; x += 4) { const k = (y * im.width + x) * 4; out[Math.floor(x / w)] += d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11; }
    return out.map((s) => s / (Math.ceil(im.height / 6) * (w / 4)));
  }, shot);
}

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
        const real = { set: window.setTimeout, clear: window.clearTimeout, now: Date.now, play: SOUND.play, it: SOUND.it, vfx: { ...ROOM_VFX } }, bad = [], again = [], base = real.now.call(Date); let seen = 0;
        ACTIVE.rooms.forEach((room, r) => {
          window.go(r); real.clear.call(window, roomEventTimer); let now = 0, n = 0, due = [], heard = null;
          window.setTimeout = (fn, ms) => { due.push({ at: now + (ms || 0), fn, id: ++n }); return n; }; window.clearTimeout = (k) => { due = due.filter((d) => d.id !== k); }; Date.now = () => base + now;
          SOUND.play = (name, o) => { heard = o; }; SOUND.it = () => {};
          for (const k of Object.keys(ROOM_VFX)) ROOM_VFX[k] = (on) => {
            seen++; const where = Array.isArray(on) ? on[0] : on ? ((o) => o && (o.pos.x + o.pos.w / 2) * 16)(room.objects.find((o) => o.id === on)) : null;
            if (!heard || heard.v !== k) bad.push(`${room.name}: ${k}, at nothing`); else if (k === 'shake' || k === 'shadow') bad.push(`${room.name}: ${k}, at a ${heard.s}`);
            else if (k === 'sparks' && !(Math.abs(where / 800 - 1 - heard.at) < 0.12)) bad.push(`${room.name}: sparks at ${where}, and the ${heard.s} is heard at ${heard.at}`);
          };
          startRoomEvents(r);
          while (due.length) { due.sort((a, b) => a.at - b.at); const d = due.shift(); if (d.at > 660000) break; now = d.at; heard = null; d.fn(); }
          window.setTimeout = real.set; window.clearTimeout = real.clear; Date.now = real.now; Object.assign(SOUND, { play: real.play, it: real.it }); Object.assign(ROOM_VFX, real.vfx);
        });
        // and as the locks open, one after the other: the room is painted for each of them once
        ACTIVE.rooms.forEach((room, r) => { S.solved = new Set(); window.go(r); renderScene(); S.celebrated = { [r]: true }; const sheet = document.querySelector('#scene>.still'); room.objects.filter((o) => o.puzzle).forEach((o, n) => {
          S.solved.add(o.id); renderHotspots(); sheet.getBoundingClientRect(); sheet.getAnimations({ subtree: true }).forEach((a) => again.push(`${room.name}, lock ${n + 1}: ${a.transitionProperty || a.animationName} of ${a.effect.target.getAttribute('class')}`));
          const there = [...document.querySelectorAll('#scene .lurk')].filter((e) => getComputedStyle(e).display !== 'none' && getComputedStyle(e).opacity !== '0'), of = [...document.querySelectorAll('#scene .lurk')].map((e) => +e.dataset.at).filter((at) => at <= n + 1), last = Math.max(...of);
          if (there.some((e) => +e.dataset.at !== last) || !there.length !== !of.length) again.push(`${room.name}, lock ${n + 1}: the figure is at ${there.map((e) => e.dataset.at)} and not at ${last}`);
        }); });
        return { bad: [...new Set(bad)], again: [...new Set(again)], seen, surge: [...document.querySelectorAll('#scene .surge')].map((e) => getComputedStyle(e).filter) };
      });
      check(`${id}: nothing is seen that is not heard, and it is seen where it is heard`, !alone.bad.length, alone.bad.join('; '));
      check(`${id}: a lock that opens is one painting of the room, and whoever is watching is somewhere else in it`, !alone.again.length, alone.again.slice(0, 4).join('; '));
      check(`${id}: no light in it is a blur, which has to be worked out for every picture`, alone.surge.length > 0 && alone.surge.every((f) => f === 'none') && !errors.length, `${alone.surge} ${errors.join(' | ')}`);
      await ctx.close();
    }));
    const { p, ctx } = await inside(b, 'eldermoor', 1);
    const shade = await p.evaluate(() => {
      const o = currentRoom().objects.find((x) => x.puzzle && !x.hiddenUntil), el = document.getElementById('shade'), mid = (r) => [r.x + r.width / 2, r.y + r.height / 2], see = () => +getComputedStyle(el).opacity, before = see(); S.solved = new Set([o.id]); renderHotspots();
      let touched = 0; const w = new MutationObserver((l) => { touched += l.length; }); w.observe(document.getElementById('scene'), { attributes: true, childList: true, subtree: true }); DIRECTOR.tamper(() => {}); touched += w.takeRecords().length;
      const run = el.getAnimations()[0]; run.pause(); run.currentTime = 1100; const a = mid(el.getBoundingClientRect()), z = mid(document.querySelector(`.hotspot[data-obj="${o.id}"]`).getBoundingClientRect()), out = { before, at: see(), off: Math.round(Math.hypot(a[0] - z[0], a[1] - z[1])), touched, click: getComputedStyle(el).pointerEvents }; run.finish(); out.after = see(); return out;
    });
    check('somebody at a thing you had finished with is a shadow on it, not a thing that comes and goes', shade.before === 0 && shade.at > 0.9 && shade.after === 0 && shade.off < 40 && shade.touched === 0 && shade.click === 'none', JSON.stringify(shade));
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
  },

  /* Somebody walks across. */
  async crossing(b) {
    await Promise.all(ALL.map(async (id) => {
      const { p, ctx, errors } = await inside(b, id, 3);
      await p.evaluate(() => { ['#fx', '#scene>.air'].forEach((s) => { document.querySelector(s).style.display = 'none'; }); window.comeToRest(); window.kept = DIRECTOR.passing; DIRECTOR.passing = () => {}; });      // dust and lightning would have a say in how dark it is
      await p.waitForTimeout(1600);
      const before = await strips(p), at = async (ms) => { await p.evaluate((ms) => { document.getElementById('passing').getAnimations().forEach((a) => { a.pause(); a.currentTime = ms; }); }, ms); return strips(p); };
      await p.evaluate(() => { window.kept(() => {}); });
      const early = await at(700), late = await at(1500);
      const dark = (now) => now.map((v, i) => before[i] - v), deepest = (d) => d.indexOf(Math.max(...d)), e = dark(early), l = dark(late);
      check(`${id}: the figure that crosses the last room is seen, on the left and then on the right`, Math.max(...e) > 14 && Math.max(...l) > 14 && deepest(e) <= 3 && deepest(l) >= 6, `darker by ${e.map((v) => v.toFixed(0))} and then ${l.map((v) => v.toFixed(0))}`);
      const gone = await p.evaluate(async () => { const el = document.getElementById('passing'); el.getAnimations().forEach((a) => a.finish()); return [getComputedStyle(el).opacity, getComputedStyle(el).pointerEvents]; });
      check(`${id}: and is gone again, and was never in the way of a click`, gone[0] === '0' && gone[1] === 'none' && !errors.length, `${gone} ${errors.join(' | ')}`);
      await ctx.close();
    }));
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
      if (!late) return ctx.close();
      const ph = await ctx.newPage(); await ph.setViewportSize({ width: 390, height: 800 }); await ph.goto(`${BASE}/?join=${code}`);
      await ph.waitForSelector('#join-btn', { state: 'visible' }); await ph.waitForFunction(() => document.querySelector('#phone-scene svg'));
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
      playRoomVfx('shadow'); const el = document.getElementById('passing'), at = [500, 1000, 1500].map((ms) => { el.getAnimations().forEach((a) => { a.pause(); a.currentTime = ms; }); const c = getComputedStyle(el); return [c.transform, +c.opacity]; });
      return { still, air, at };
    });
    check('asked for less movement, the room and the air in it stand still', out.still && out.air === 0, JSON.stringify(out));
    check('and the figure is there without walking', new Set(out.at.map((x) => x[0])).size === 1 && Math.max(...out.at.map((x) => x[1])) > 0.6, JSON.stringify(out.at));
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
