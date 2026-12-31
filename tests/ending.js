/* How a story ends: the last half minute, which is drawn.

   Nobody running these tests watches the films, so what is checked is what
   would spoil one: a part that is named and not there, a line nobody has time
   to read, a sound that does not exist, a picture that flashes, a film that is
   downloaded by people who are nowhere near it, and a crew that got out and
   was left looking at nothing because it never arrived.

     node dev-server.js &            # port 8787, or BASE=http://…
     node tests/ending.js            # or: node tests/ending.js drawn skipped …
*/
const { launch } = require('./browser');
const BASE = process.env.BASE || 'http://localhost:8787';
const ALL = ['eldermoor', 'prospero', 'vorstag', 'erebus', 'midnight'];
const LAST = 3;                                                // the room it happens in

let failed = 0;
const check = (what, pass, detail) => { if (!pass) failed++; console.log(`  ${pass ? 'ok  ' : 'FAIL'} ${what}${pass || detail === undefined ? '' : ` — ${detail}`}`); };
const until = (p, fn, arg, ms = 6000) => p.waitForFunction(fn, arg, { timeout: ms }).then(() => true, () => false);

/** A page, and a note of which films it asked for. `lose` is a pattern that never arrives. */
async function open(browser, url, { size = { width: 1280, height: 720 }, lose, context = {} } = {}) {
  const ctx = await browser.newContext({ viewport: size, ...context });
  await ctx.route(/gstatic|firebase|googleapis/, (r) => r.abort());
  const asked = [], errors = [];
  await ctx.route(/\/(endings\/|lib\/ending)/, (r) => { asked.push(r.request().url().replace(/^.*?\/((endings|lib)\/)/, '$1')); return lose && lose.test(r.request().url()) ? r.abort() : r.continue(); });
  const p = await ctx.newPage(); p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(BASE + url, { waitUntil: 'domcontentloaded' });
  return { p, ctx, asked, errors };
}
async function start(p) {
  await until(p, () => ACTIVE && ACTIVE.rooms && !document.getElementById('start-btn').disabled);
  await p.fill('#team-name', 'The Krakens'); await p.click('#start-btn'); await until(p, () => S.code && NET.state.host.id === NET.playerId);
  await p.evaluate(() => { window.showBeat = () => {}; });
}
const begin = async (p) => { await p.click('#qr-done'); await until(p, () => S.started); };
/** Straight to the last room, with everything in it open and only the way out left to press. */
const toTheDoor = (p) => p.evaluate((LAST) => { for (let r = 1; r <= LAST; r++) { enterRoom(r); mpSend('advance', { roomIndex: r }); } document.getElementById('card-root').innerHTML = ''; currentRoom().objects.filter((o) => o.puzzle).forEach((o) => { S.solved.add(o.id); mpSend('solve', { objId: o.id }); }); renderHotspots(); }, LAST);
const words = (s) => s.toLowerCase().replace(/<[^>]*>/g, ' ').replace(/[^a-z ]+/g, '').split(/\s+/).filter((w) => w.length > 3);

const checks = {
  /* every part of every film is there, whoever is in it */
  async drawn(browser) {
    const { p, ctx, errors } = await open(browser, '/');
    const got = await p.evaluate(async (ALL) => {
      await fetchScript('lib/ending.js'); const out = {}, N = SOUND.names, bits = ['🦜', '🌊', '🦈', '🐙', '🔱', '🧜', '🏴', '⚓', '🐚', '🐡', '🦑'];
      const fx = ['mist', 'motes', 'fireflies', 'snow', 'embers', 'ash', 'pollen', 'soot', 'spores', 'drips', 'none'];
      for (const id of ALL) {
        const story = await loadStory(id); await fetchScript('endings/' + id + '.js'); const film = ENDING.films[id], bad = [], said = [], box = document.createElement('div'); let big = 0; document.body.appendChild(box);
        film.shots.forEach((s, i) => {
          const at = `shot ${i + 1}`;
          for (const n of [0, 1, 4, 11]) {
            const html = ENDING.picture(s, { flag: n ? '⚓' : '', faces: bits.slice(0, n) }); box.innerHTML = html;
            if (/NaN|undefined|null|\[object/.test(html)) bad.push(`${at} with ${n} aboard has ${/.{12}(NaN|undefined|null|\[object).{6}/.exec(html)[0]} in it`);
            const there = new Set([...box.querySelectorAll('[data-a]')].flatMap((e) => e.dataset.a.split(' '))), moves = s.moves.concat(s.late ? s.late[1] : []);
            if (n === 11) { moves.forEach((m) => there.has(m[0]) || bad.push(`${at} moves "${m[0]}", which is not in it`)); there.forEach((a) => film.shots.some((x) => x.moves.concat(x.late ? x.late[1] : []).some((m) => m[0] === a)) || bad.push(`${at} names "${a}" and nothing ever moves it`)); }
            if (n) { const shown = bits.slice(0, n).filter((f) => html.includes('>' + f + '<')).length; big = Math.max(big, shown); }
            const use = [...box.querySelectorAll('[fill^="url(#"]')].map((e) => /#([^)]+)/.exec(e.getAttribute('fill'))[1]); if (use.some((u) => !box.querySelector('#' + u))) bad.push(`${at} is painted with something that is not there`);
          }
          s.moves.concat(s.late ? s.late[1] : []).forEach(([name, how]) => { const lists = Object.values(how).filter(Array.isArray), n = Math.max(...lists.map((l) => l.length)); if (how.when && (how.when.length !== n || how.when[0] !== 0 || how.when[n - 1] !== 1 || how.when.some((w, k) => k && w < how.when[k - 1]))) bad.push(`${at}: the timing of "${name}" does not fit it`); });
          (s.cues || []).forEach(([w, kind, name]) => { const list = { play: N.things, open: N.opens, flare: ['flare'], it: null }[kind]; if (list === undefined || (list && !list.includes(name)) || (kind === 'it' && !(name > 0 && name <= 1)) || w > s.ms) bad.push(`${at} asks for ${kind} "${name}" at ${w}`); });
          (s.vfx || []).forEach(([w, name]) => { if (!ROOM_VFX[name] || w > s.ms) bad.push(`${at} does "${name}" at ${w}`); });
          if (!fx.includes(s.fx)) bad.push(`${at} has weather called "${s.fx}"`);
          (s.say || []).forEach(([w, line], k) => { const over = k + 1 < s.say.length ? s.say[k + 1][0] : s.ms; said.push({ line, held: over - w }); });
        });
        box.remove(); out[id] = { bad, said, big, ms: ENDING.length(id), shots: film.shots.length, theme: film.theme, bed: Object.keys(film.bed || {}).every((b) => N.beds.includes(b)), late: !!film.shots[film.shots.length - 1].late, goes: film.shots[film.shots.length - 1].moves.some((m) => m[4] && m[4].loop), prose: story.victoryProse, tune: N.themes.includes(id) };
        out[id].size = performance.getEntriesByType('resource').filter((r) => r.name.endsWith('/lib/ending.js') || r.name.endsWith('/endings/' + id + '.js')).reduce((n, r) => n + r.decodedBodySize, 0);
      }
      return out;
    }, ALL);
    for (const id of ALL) {
      const f = got[id];
      check(`${id}: everything in it that is named is there, whether nobody joined or eleven people did`, !f.bad.length, f.bad.slice(0, 5).join('; '));
      check(`${id}: whoever joined is in it`, f.big >= 5, `at most ${f.big} faces`);
      check(`${id}: about as long as a deep breath (${(f.ms / 1000).toFixed(1)} s, ${f.shots} shots), with its own music`, f.ms >= 18000 && f.ms <= 30000 && f.shots >= 3 && f.tune && f.bed && f.theme < f.ms);
      const quick = f.said.filter((s) => s.held < 1100 + s.line.length * 38); check(`${id}: there is time to read every line`, f.said.length >= 4 && !quick.length, quick.map((s) => `"${s.line}" is up for ${s.held} ms`).join('; '));
      const told = new Set(words(f.prose)), own = f.said.flatMap((s) => words(s.line)), foreign = own.filter((w) => !told.has(w)); check(`${id}: and they are the story's own words`, foreign.length <= own.length * 0.25, `${foreign.length} of ${own.length}: ${foreign.join(' ')}`);
      check(`${id}: the last picture goes on moving, and something in it happens later`, f.late && f.goes);
      check(`${id}: and it is small (${(f.size / 1024).toFixed(0)} KB with the projector, before it is squeezed)`, f.size > 20000 && f.size < 70000, f.size);
    }
    check('five stories, five endings', new Set(ALL.map((id) => got[id].said.map((s) => s.line).join())).size === 5);
    check('no JS errors', !errors.length, errors.join(' | '));
    await ctx.close();
  },

  /* no more than three flashes in any second, over a quarter of the picture (WCAG 2.3.1); and since every moment of
     every film is being looked at anyway: that the picture reaches all the way to the edge in each of them */
  async flashes(browser) {
    const look = async (id) => {
      const { p, ctx } = await open(browser, '/?s=' + id, { size: { width: 320, height: 180 } }); await until(p, () => ACTIVE && ACTIVE.rooms);
      const shots = await p.evaluate(async () => { await fetchEnding(); document.body.innerHTML = '<div id="film" style="position:fixed;inset:0;background:#f0f"></div><style>*{image-rendering:auto}</style>'; document.body.className = ''; return ENDING.films[ACTIVE.id].shots.map((s) => s.ms); });
      const step = 90, most = [], bare = [];
      for (let i = 0; i < shots.length; i++) {
        const frames = [];
        await p.evaluate((i) => { const root = document.getElementById('film'); root.innerHTML = ''; window.__m = ENDING.mount(root, ENDING.films[ACTIVE.id].shots[i], { flag: '⚓', faces: ['🦜', '🌊'] }, { hold: 0 }); }, i);
        for (let t = 0; t < shots[i]; t += step) {
          await p.evaluate((t) => { document.getAnimations().forEach((a) => { a.pause(); a.currentTime = t; }); }, t);
          frames.push((await p.screenshot({ type: 'jpeg', quality: 70 })).toString('base64'));
        }
        const [worst, holes] = await p.evaluate(async ({ frames, step }) => {
          const c = document.createElement('canvas'); c.width = 16; c.height = 9; const x = c.getContext('2d', { willReadFrequently: true }), lum = [];
          const w = document.createElement('canvas'); w.width = 320; w.height = 180; const y = w.getContext('2d', { willReadFrequently: true }), holes = [];
          const lin = (v) => (v /= 255) <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
          for (const f of frames) { const im = new Image(); im.src = 'data:image/jpeg;base64,' + f; await im.decode(); y.drawImage(im, 0, 0); const q = y.getImageData(0, 0, 320, 180).data; let pink = 0; for (let k = 0; k < q.length; k += 4) if (q[k] > 190 && q[k + 1] < 70 && q[k + 2] > 190) pink++; if (pink > 40) holes.push((lum.length * step / 1000).toFixed(1) + ' s'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, 16, 9); const d = x.getImageData(0, 0, 16, 9).data; lum.push(Array.from({ length: 144 }, (_, k) => 0.2126 * lin(d[k * 4]) + 0.7152 * lin(d[k * 4 + 1]) + 0.0722 * lin(d[k * 4 + 2]))); }
          // for every patch of the picture, when it turned from getting lighter to getting darker or back, by a tenth or more
          const turns = Array.from({ length: 144 }, (_, k) => { const at = []; let ref = lum[0][k], dir = 0; for (let i = 1; i < lum.length; i++) { const v = lum[i][k]; if (dir >= 0 && v > ref) ref = v; else if (dir <= 0 && v < ref) ref = v; if (Math.abs(v - ref) >= 0.1) { dir = v > ref ? 1 : -1; ref = v; at.push(i * step); } } return at; });
          let worst = 0; for (let t = 0; t < frames.length * step; t += step) { const n = turns.map((at) => at.filter((a) => a >= t && a < t + 1000).length / 2).sort((a, b) => b - a); worst = Math.max(worst, n[36]); }
          return [worst, holes];
        }, { frames, step }); most.push(worst); if (holes.length) bare.push(`shot ${i + 1} at ${holes.slice(0, 4).join(', ')}`);
      }
      await ctx.close(); return { most, bare };
    };
    const got = await Promise.all(ALL.map(look));
    ALL.forEach((id, i) => { check(`${id}: nothing in it flashes more than three times in a second`, got[i].most.every((n) => n <= 3), got[i].most.join(', ')); check(`${id}: and the picture never ends before the screen does`, !got[i].bare.length, got[i].bare.join('; ')); });
  },

  /* sent for at the door of the last room, and only this story's */
  async arrives(browser) {
    const h = await open(browser, '/?s=erebus'); await start(h.p);
    const ph = await open(browser, '/?join=' + await h.p.evaluate(() => S.code), { size: { width: 390, height: 800 } }); await ph.p.click('#join-btn'); await until(ph.p, () => S.isPhone); await begin(h.p); await until(ph.p, () => S.started);
    await h.p.evaluate(() => { for (let r = 1; r <= 2; r++) { enterRoom(r); mpSend('advance', { roomIndex: r }); } }); await until(ph.p, () => S.roomIndex === 2); await h.p.waitForTimeout(300);
    check('three rooms in, nobody has downloaded an ending', !h.asked.length && !ph.asked.length, h.asked.concat(ph.asked).join(', '));
    await h.p.evaluate(() => { enterRoom(3); mpSend('advance', { roomIndex: 3 }); });
    const both = await until(h.p, () => window.ENDING && ENDING.has('erebus')) && await until(ph.p, () => window.ENDING && ENDING.has('erebus'));
    check('at the last room it comes, to the screen and to the phone, and it is this story’s', both && [h.asked, ph.asked].every((a) => a.join() === 'lib/ending.js,endings/erebus.js'), JSON.stringify([h.asked, ph.asked]));
    check('no JS errors', !h.errors.concat(ph.errors).length, h.errors.concat(ph.errors).join(' | ')); await h.ctx.close(); await ph.ctx.close();
  },

  /* a screen and two phones, all the way through */
  async watched(browser) {
    const h = await open(browser, '/?s=midnight'); await start(h.p); const code = await h.p.evaluate(() => S.code), phones = [];
    for (const [i, name] of [[2, 'Mo'], [4, '<img src=x onerror="window.__hurt=1">']]) { const ph = await open(browser, '/?join=' + code, { size: { width: 390, height: 800 } }); await ph.p.fill('#join-name', name); await ph.p.click(`#join-emoji button:nth-child(${i})`); await ph.p.click('#join-btn'); await until(ph.p, () => S.isPhone); phones.push(ph); }
    await until(h.p, () => NET.state.players.length === 3); await begin(h.p); const badges = await h.p.evaluate(() => NET.state.players.filter((q) => q.id !== NET.state.host.id).map((q) => q.emoji));
    for (const ph of phones) { await until(ph.p, () => S.started); await ph.p.evaluate(() => { window.showBeat = () => {}; window.__heard = []; for (const k of ['play', 'open', 'it', 'victory', 'flare']) { const was = SOUND[k]; SOUND[k] = function (...a) { window.__heard.push(k); return was.apply(SOUND, a); }; } }); }
    await toTheDoor(h.p); for (const ph of phones) await until(ph.p, () => window.ENDING && ENDING.has('midnight') && currentRoom().objects.filter((o) => o.puzzle).every((o) => S.solved.has(o.id)));
    const lines = await h.p.evaluate(() => { window.__said = []; new MutationObserver(() => { const e = document.getElementById('film-say'); if (e.classList.contains('on') && window.__said[window.__said.length - 1] !== e.textContent) window.__said.push(e.textContent); }).observe(document.getElementById('film-say'), { attributes: true, childList: true }); return ENDING.films.midnight.shots.flatMap((s) => s.say.map((x) => x[1])); });
    for (const ph of phones) await ph.p.evaluate(() => { window.__heard.length = 0; });
    const t0 = Date.now(); await h.p.click('#continue-btn');
    check('the film starts on the screen and on the phones', await until(h.p, () => document.querySelector('#scene .film-shot')) && await until(phones[0].p, () => document.querySelector('#phone-scene .film-shot')) && await until(phones[1].p, () => document.querySelector('#phone-scene .film-shot')));
    await h.p.waitForTimeout(1200);
    const seen = await h.p.evaluate(() => { const up = (id) => { const e = document.getElementById(id), r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.2; }; return { room: ['hotspots', 'players', 'objective', 'hud-room', 'timer', 'crew-count', 'room-complete'].filter(up), sound: up('mute-btn'), skip: up('film-skip'), faces: document.querySelector('#scene .film-shot').textContent }; });
    check('the room steps out of the way, all but the button for the sound', !seen.room.length && seen.sound && seen.skip, JSON.stringify(seen.room));
    check('everybody who joined is on the train', badges.length === 2 && badges.every((b) => seen.faces.includes(b)), badges.join(' '));
    await until(h.p, () => document.querySelector('.end-card'), null, 40000); for (const ph of phones) await until(ph.p, () => document.querySelector('.end-card'), null, 9000);
    const took = (Date.now() - t0) / 1000; check(`the card waits for the end of it (${took.toFixed(0)} s)`, took > 21 && took < 34, took);
    check('every line was read out in its turn', JSON.stringify(await h.p.evaluate(() => window.__said)) === JSON.stringify(lines), JSON.stringify(await h.p.evaluate(() => window.__said)));
    const cards = await Promise.all([h, ...phones].map((x) => x.p.evaluate(() => ({ team: document.querySelector('.end-card .team-line').textContent, share: document.getElementById('copy-btn').dataset.text.split('\n')[0], prose: document.querySelector('.end-card').textContent.includes(ACTIVE.victoryProse.replace(/<[^>]*>/g, '').trim().slice(0, 40)), hurt: !!window.__hurt, still: !!document.querySelector('.film-shot') }))));
    check('nobody is told the story twice', cards.every((c) => !c.prose)); check('and the last picture is still there', cards.every((c) => c.still));
    check('every card has the team’s name on it, not the phone’s owner’s', cards.every((c) => /THE KRAKENS/i.test(c.team) && /THE KRAKENS/i.test(c.share)), JSON.stringify(cards.map((c) => c.team)));
    check('a name with a tag in it is only a name', cards.every((c) => !c.hurt));
    const heard = await Promise.all(phones.map((ph) => ph.p.evaluate(() => window.__heard))); check('the phones left the sound to the screen', heard.every((x) => x.every((k) => k === 'victory')) && await phones[0].p.evaluate(() => !SOUND.full), JSON.stringify(heard));
    const wide = await h.p.evaluate(() => { const c = document.querySelector('.end-card').getBoundingClientRect(); return { left: c.left / innerWidth, top: c.top, bottom: innerHeight - c.bottom }; }); check('on a wide screen the card stands to one side of it', wide.left > 0.45 && wide.top >= 0, JSON.stringify(wide));
    const late = await h.p.evaluate(() => ENDING.films.midnight.shots.slice(-1)[0].late[0]); await h.p.waitForTimeout(Math.max(0, late + 2600 - (Date.now() - t0 - took * 1000)));
    check('and somebody who goes on looking sees that there is nobody holding the lantern', await h.p.evaluate(() => +getComputedStyle(document.querySelector('[data-a="man"]')).opacity < 0.1 && document.querySelector('[data-a="lantern"]').getAnimations().some((a) => a.playState === 'running')));
    check('no JS errors', ![h, ...phones].flatMap((x) => x.errors).length, [h, ...phones].flatMap((x) => x.errors).join(' | ')); for (const x of [h, ...phones]) await x.ctx.close();
  },

  /* enough of it */
  async skipped(browser) {
    const ways = { eldermoor: (p) => p.click('#film-skip'), prospero: (p) => p.keyboard.press('Escape'), vorstag: (p) => p.keyboard.press(' '), erebus: (p) => p.keyboard.press('Enter'), midnight: (p) => p.click('#film-skip') };
    const one = async (id) => {
      const h = await open(browser, '/?s=' + id); await start(h.p); await begin(h.p); await toTheDoor(h.p); await until(h.p, (id) => window.ENDING && ENDING.has(id), id);
      await h.p.evaluate(() => { window.__music = []; const was = SOUND.victory; SOUND.victory = function (x) { window.__music.push(x); return was.call(SOUND, x); }; });
      const gap = h.p.evaluate(() => new Promise((done) => { const root = document.getElementById('scene'); let bare = 0, film = 0, since = 0; (function look() { const f = root.querySelector('.film-shot'), room = [...root.children].some((e) => e !== f); if (!room && !(f && +getComputedStyle(f).opacity > 0.99)) bare++; if (f && !film++) since = performance.now(); film < 8 || performance.now() - since < 1200 ? requestAnimationFrame(look) : done({ bare, room, film }); })(); }));
      await h.p.click('#continue-btn'); await until(h.p, () => document.querySelector('.film-shot')); await h.p.waitForTimeout(1300); await ways[id](h.p);
      const now = await until(h.p, () => document.querySelector('.end-card'), null, 900);
      const got = await h.p.evaluate(() => ({ prose: document.querySelector('.end-card') && document.querySelector('.end-card').textContent.includes(ACTIVE.victoryProse.replace(/<[^>]*>/g, '').trim().slice(0, 40)), shots: document.querySelectorAll('.film-shot').length, music: window.__music, moving: document.querySelector('.film-shot').getAnimations({ subtree: true }).some((a) => a.playState === 'running') }));
      await h.p.waitForTimeout(2600); const after = await h.p.evaluate(() => ({ say: document.getElementById('film-say').classList.contains('on'), cards: document.querySelectorAll('.end-card').length, shots: document.querySelectorAll('.film-shot').length }));
      const between = await Promise.race([gap, h.p.waitForTimeout(4000)]); check(`${id}: the room is there until the film is, and then it is gone`, between && between.bare === 0 && !between.room, JSON.stringify(between));
      check(`${id}: one press, and the card is up at once with the story on it`, now && got.prose === true && got.shots === 1, JSON.stringify(got));
      check(`${id}: on its last picture, still moving, to its own music`, got.moving && got.music.length > 0 && got.music.every((m) => m === id), JSON.stringify(got));
      check(`${id}: and nothing of the film goes on without it`, !after.say && after.cards === 1 && after.shots === 1 && !h.errors.length, JSON.stringify(after) + h.errors.join(' | '));
      await h.ctx.close();
    };
    await Promise.all(ALL.slice(0, 3).map(one)); await Promise.all(ALL.slice(3).map(one));
  },

  /* for somebody who has asked for less movement: the same story, in pictures that hold still */
  async still(browser) {
    const h = await open(browser, '/?s=vorstag', { context: { reducedMotion: 'reduce' } }); await start(h.p); await begin(h.p); await toTheDoor(h.p); await until(h.p, () => window.ENDING && ENDING.has('vorstag'));
    await h.p.evaluate(() => { window.__vfx = 0; for (const k of ['flash', 'shake']) { const was = ROOM_VFX[k]; ROOM_VFX[k] = () => { window.__vfx++; was(); }; } }); await h.p.click('#continue-btn'); await until(h.p, () => document.querySelector('.film-shot'));
    const moving = []; for (let i = 0; i < 5; i++) { await h.p.waitForTimeout(900); moving.push(await h.p.evaluate(() => document.querySelector('.film-shot').getAnimations({ subtree: true }).filter((a) => a.playState === 'running' && a.effect.getComputedTiming().duration > 50).length)); }
    check('nothing in the picture moves', moving.every((n) => !n), moving.join(', ')); check('nothing shakes', await h.p.evaluate(() => window.__vfx === 0));
    check('and the words are still said', await h.p.evaluate(() => document.getElementById('film-say').textContent.length > 20));
    await h.p.keyboard.press('Escape'); check('then the card', await until(h.p, () => document.querySelector('.end-card')) && !h.errors.length, h.errors.join(' | ')); await h.ctx.close();
  },

  /* it never arrives: the way out is still the way out */
  async lost(browser) {
    const one = async ([what, lose]) => {
      const h = await open(browser, '/?s=prospero', { lose }); await start(h.p); await begin(h.p); await toTheDoor(h.p); await h.p.waitForTimeout(300); const t = Date.now(); await h.p.click('#continue-btn');
      const up = await until(h.p, () => document.querySelector('.end-card'), null, 12000), s = (Date.now() - t) / 1000;
      check(`${what}: the card comes anyway (${s.toFixed(1)} s), and tells the story itself`, up && s < 10 && await h.p.evaluate(() => document.querySelector('.end-card').textContent.includes('The pod rips free') && !document.body.classList.contains('film')) && !h.errors.length, h.errors.join(' | '));
      check(`${what}: and it was asked for again at the end`, h.asked.filter((a) => lose.test('/' + a)).length >= 2, h.asked.join(', ')); await h.ctx.close();
    };
    await Promise.all([['the film is lost', /endings\//], ['the projector is lost', /lib\/ending/]].map(one));
  },
};

(async () => {
  const browser = await launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const want = process.argv.slice(2).filter((a) => checks[a]), names = want.length ? want : Object.keys(checks);
  // the ones that wait are quick to run together; the one that takes five hundred pictures goes by itself
  await Promise.all(names.filter((n) => n !== 'flashes').map((n) => checks[n](browser).catch((e) => check(n, false, e.message.split('\n')[0]))));
  if (names.includes('flashes')) await checks.flashes(browser).catch((e) => check('flashes', false, e.message.split('\n')[0]));
  await browser.close();
  if (failed) { console.log(`\n❌ ${failed} failed`); process.exit(1); }
  console.log('\n🎉 every story ends');
})();
