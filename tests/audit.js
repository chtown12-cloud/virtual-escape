/* The puzzle standard, enforced.

   PUZZLES.md says what a puzzle in this game is. Most of that is taste, but a
   surprising amount of it can be checked, and every check below is here
   because the game broke that way at least once.

   A scenario on the reset grammar (classic:true) is held to this:

     1. THE KEY IS SOMEWHERE ELSE. Every lock names where its answer comes
        from (puzzle.from), and it is never the lock itself.
     2. NOTHING IS DEAD. Every clue in a room opens something.
     3. ALMOST NO TEXT. A lock has no prompt. Descriptions are a line, and
        never contain the answer.
     4. THE ROOM CAN BE WON. Working only from what is visible and what has
        already come out of an open lock, every lock can be opened.
     5. A LOCK IS BUILT RIGHT. Its answer is something its own face can show.
     6. HINTS LAND. Three of them, and the third says the answer.
     7. THE CHAIN IS TRUE. room.chain is the only place the whole solution is
        written down, and players are shown it on the end card.
     8. NOTHING IS FOR THE EARS ALONE. A tune that opens a lock is drawn as
        well as played, note by note, on the clue and on the lock.
     9. FIVE GAMES, NOT ONE IN FIVE COSTUMES. No kind of lock more than twice
        in a scenario; no two scenarios with the same shape or the same ending.
    10. SOMETHING FOR TWO. Every story has a lock with two ends, and neither end
        is enough: what one of them shows, only the other can use.
    11. EVERY DRAWING IS ALL THERE. The rooms, the things in them and the close-ups
        are worked out in code. One sum that goes wrong leaves "NaN" in a path, and
        the browser drops the rest of that shape without a word.
    12. AN ARROW GOES THE WAY IT SAYS. Where the answer is a way to turn, the
        symbols are followed along to their heads and the machine is worked out
        from its own drawing. (The winch once had its two arrows the wrong way
        round, and refused everybody who had read the gears right.)
    13. WHAT IS PAINTED ONCE STANDS STILL. A room is a few sheets, and only one of
        them is for what moves. A single waving flag on one of the others has the
        browser paint the whole room again, sixty times a second.
    14. A LOCK IS MADE OF SOMETHING. What it is made of, what its wheels are made
        of, and its shape if it has one of its own, are names the styles have to
        know. A name they do not know says nothing: the lock is just brass.

   Every scenario is built on this grammar; one that is not fails outright.

   Run with: node tests/audit.js
*/
const fs = require('fs');
const vm = require('vm');
const path = require('path');

const SCENARIOS = ['eldermoor', 'vorstag', 'prospero', 'midnight', 'erebus'];      // in the order the front page spells them: N, I, G, H, T
const root = path.join(__dirname, '..');

// the front page's list, and the stories it promises
const front = [], loaded = [];
globalThis.registerStories = (list) => front.push(...list);
globalThis.registerScenario = (s) => loaded.push(Object.assign({}, front.find(f => f.id === s.id), s));
// the scenarios build their drawings at load, so the kits come first
for (const lib of ['art']) {
  const f = path.join(root, 'lib', lib + '.js');
  if (fs.existsSync(f)) vm.runInThisContext(fs.readFileSync(f, 'utf8'), { filename: lib });
}
vm.runInThisContext(fs.readFileSync(path.join(root, 'scenarios', 'index.js'), 'utf8'), { filename: 'index' });
const SOURCE = {};
for (const id of SCENARIOS) {
  SOURCE[id] = fs.readFileSync(path.join(root, 'scenarios', id + '.js'), 'utf8');
  vm.runInThisContext(SOURCE[id], { filename: id });
}

// how the locks with two ends work comes in files of its own (pairs/), over the part they share
for (const f of ['lib/pair.js', ...SCENARIOS.map(id => `pairs/${id}.js`)]) vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });

let fails = 0;
const fail = (where, msg) => { console.log(`  FAIL  ${where}\n        ${msg}`); fails++; };

/* A scenario is one file, and its rooms are written one after another in it. Two drawing functions with the
   same name do not collide out loud: the later one quietly replaces the earlier, and a room is drawn with
   another room's prop. (The jungle gate once wore the launch winch's clock for exactly this reason.) */
for (const id of SCENARIOS) {
  const seen = {}, twice = new Set();
  for (const m of SOURCE[id].matchAll(/^function\s+([A-Za-z_$][\w$]*)/gm)) { if (seen[m[1]]) twice.add(m[1]); seen[m[1]] = true; }
  twice.forEach(name => fail(id, `two functions are both called ${name}: the second silently replaces the first`));
}
const squash = (s) => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');

/* The front page shows a story before the story has been downloaded, so what
   it says has to be true of a file it has not seen. */
if (front.map(f => f.id).join() !== SCENARIOS.join()) fail('scenarios/index.js', `lists ${front.map(f => f.id).join(', ')} — expected ${SCENARIOS.join(', ')}`);
for (const f of front) {
  for (const key of ['title', 'hook', 'letter']) if (!f[key]) fail(`index [${f.id}]`, `has no ${key} for the front page`);
  for (const key of ['x', 'w', 'd', 'fill']) if (!(f.letter || {})[key]) fail(`index [${f.id}]`, `its letter has no ${key}`);
  if (!(f.emojis && f.emojis.length >= 6)) fail(`index [${f.id}]`, 'has fewer than six badges for a crew to choose from');
  const s = loaded.find(x => x.id === f.id);
  const n = s ? s.rooms.reduce((a, r) => a + r.objects.filter(o => o.puzzle).length, 0) : 0;
  if (n !== f.puzzles) fail(`index [${f.id}]`, `promises ${f.puzzles} puzzles; the story has ${n}`);
}
const list = (a) => Array.isArray(a) ? a.map(String) : String(a == null ? '' : a).split('');

/* ======================================================================
   THE RESET GRAMMAR
   ====================================================================== */

const HANDS_ON = new Set(['combo', 'dirpad', 'clock', 'toggle', 'press', 'tiles', 'tune', 'levels', 'keypad', 'hold', 'pair']);
// locks that are their own puzzle: nothing has to be carried to them
const SELF_CONTAINED = new Set(['tune', 'pair', 'hold']);
const DESC_MAX = 170, SOLVED_MAX = 260;

/** What is on the wheels, so that digits and colours count as different locks. */
function faceKind(p) {
  const f = (p.wheels && p.wheels[0] && p.wheels[0].faces) || p.faces;
  if (!f) return 'digits';
  if (typeof f === 'string') return /^\d+$/.test(f) ? 'digits' : 'letters';
  if (f.colors) return 'colours';
  if (f.glyphs) return 'pictures';
  return 'faces';
}
const kindOf = (p) => p.type === 'combo' ? 'combo/' + faceKind(p) : p.type;

function faceIds(p) {
  const f = (p.wheels && p.wheels[0] && p.wheels[0].faces) || p.faces || '0123456789';
  if (typeof f === 'string') return f.split('');
  if (f.colors) return f.colors;
  if (f.glyphs) return f.glyphs;
  return f.map(x => typeof x === 'string' ? x : x.id);
}
const minutes = (t) => { const [h, m] = String(t).split(':').map(Number); return (h % 12) * 60 + m; };

/* 10 ── neither end is enough
   What has to be told from one end to the other is different in each of these, so each is looked at in its
   own way. Every one gives back the answer in words, in order, and the third hint, the chain and the game
   master's note all have to say it. (tests/pairs.js opens each of them by those words, from both ends.) */
const NTH = ['first', 'second', 'third', 'fourth', 'fifth'];
const TWO_ENDS = {
  /* Each post is the order for the other winch: no picture is on both sides, so nobody can use what they can see. */
  'eldermoor/gate'(p, bad) {
    const [a, b] = p.ends.map(e => e.id);
    if (p.ropes[a].some(x => p.ropes[b].includes(x))) bad('has the same picture on both winches: whoever has it could read their own post');
    if (p.haul[a].length !== p.haul[b].length) bad('has more heaves at one winch than at the other');
    for (const e of [a, b]) {
      if (!p.haul[e].every(x => p.ropes[e].includes(x))) bad(`wants a rope that the ${e} winch does not have`);
      if (p.haul[e].some((x, i) => x === p.haul[e][i - 1])) bad(`wants the same rope twice running at ${e}: nobody could tell that the post had moved on`);
    }
    return { says: [p.haul[a].join(', '), p.haul[b].join(', ')] };
  },
  /* The camera shows walls, the tracker shows where everything is; and without the tracker's knockers there is no way past. */
  'prospero/crawler'(p, bad, def) {
    const { net, stir, STEP, STAYS } = def.rules, m = net(p);
    const reach = (knocks) => {                 // the fewest junctions to the wheel, if there is any way there at all
      const key = (s) => [s.c, s.t, s.g, s.w, s.u].join(), first = { c: p.mouth, t: p.lair, g: -1, w: 0, u: 0, n: 0 }, seen = new Set([key(first)]), line = [first];
      for (const s of line) {
        const next = STEP.map((d, k) => m.open[s.c][k] && { ...s, c: s.c + d, n: s.n + 1 });
        for (const q of next) {
          if (!q) continue;
          if (q.c === p.valve) return q.n;
          const c = q.c; q.c = s.c; if (stir(m, p, q, c)) continue; q.c = c;
          if (!seen.has(key(q))) { seen.add(key(q)); line.push(q); }
        }
        if (knocks) p.knockers.forEach((k, i) => { if (s.u >> i & 1) return; const q = { ...s, u: s.u | 1 << i, g: k.at, w: STAYS }; if (!seen.has(key(q))) { seen.add(key(q)); line.push(q); } });
      }
      return 0;
    };
    if (reach(false)) bad('can be driven all the way without a single knock: whoever has the tracker is not needed');
    if (!reach(true)) bad('cannot be driven to the wheel at all');
    const way = (text) => (text.match(/\b(ahead|right|left|square|triangle|circle)\b/g) || []).join(' ');
    const [hint, note] = [way(p.hints[2]), way(p.gm)];
    if (hint !== note) bad(`has a hint that drives "${hint}" and a game master's note that drives "${note}"`);
    return { says: hint.split(/ (?=square|triangle|circle)|(?<=square|triangle|circle) /).filter(w => w.includes(' ')).map(w => w.split(' ').join(', ')) };
  },
  /* One draws the light, the other has the plate of it: and no other two notches draw the same shape. */
  'vorstag/forks'(p, bad, def) {
    const [i, j] = p.notches, B = def.BEATS, same = [];
    B.forEach((x, a) => B.forEach((y, b) => { if (x * B[j] === y * B[i]) same.push([a, b]); }));
    if (same.length !== 1) bad(`draws the plate's shape at ${same.length} settings: ${JSON.stringify(same)}`);
    if (p.notches.includes(def.fresh().n)) bad('starts with a weight already where it belongs');
    return { says: [NTH[i], NTH[j]] };
  },
  /* A set says which way and never how far: each line runs through three marks, clear of all the rest, and the two lines share one. */
  'erebus/radio'(p, bad, def) {
    const off = (from, to, q) => { const r = def.bearing(from, to) * Math.PI / 180, x = q[0] - from[0], y = q[1] - from[1], u = [Math.sin(r), -Math.cos(r)]; return x * u[0] + y * u[1] < 0 ? 999 : Math.abs(x * u[1] - y * u[0]); };
    p.marks.forEach((a, i) => p.marks.slice(i + 1).forEach(b => { const d = Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]); if (d < 40) bad(`has its ${a.id} and its ${b.id} only ${d.toFixed(0)} apart: too close to say which a line goes through`); }));
    p.voice.forEach((id, stage) => {
      const src = def.spot(p, stage), on = p.ends.map(e => {
        const from = def.seat(p, e.id); if (from[0] === src.at[0] && from[1] === src.at[1]) return null;      // it is standing on it: loud whichever way it points
        const far = p.marks.filter(m => Math.hypot(m.at[0] - from[0], m.at[1] - from[1]) > 1).map(m => [m.id, off(from, src.at, m.at)]), through = far.filter(x => x[1] < 13).map(x => x[0]), close = far.filter(x => x[1] >= 13 && x[1] < 16).map(x => x[0]);
        if (through.length !== 3 || close.length) bad(`from ${e.id} the line to the ${id} runs through ${through.join(', ')}${close.length ? ` and close by ${close.join(', ')}` : ''}: it should be three marks, and nothing near it`);
        return through;
      });
      const shared = on[0] && on[1] ? on[0].filter(x => on[1].includes(x)) : [id];
      if (shared.join() !== id) bad(`has lines to the ${id} that meet on ${shared.join(' and ')}`);
    });
    return { says: p.voice };
  },
  /* The window shows what comes, the book says what to do about it — and nothing in the book is alone, so it has to be told exactly. */
  'midnight/whistle'(p, bad, def) {
    const TWINS = { treeleft: 'treeright', stones2: 'stones3', crowhat: 'crowbare', platempty: 'platwho' }, does = (e) => e.way + (e.whistle ? '!' : '');
    const entry = (id) => p.book.find(e => e.id === id), drawn = p.book.map(e => def.THINGS[e.id] ? def.THINGS[e.id]('#000', '#fff') : bad(`has no drawing of ${e.id}`));
    if (new Set(drawn).size !== drawn.length) bad('has two things in its book that are drawn the same');
    for (const [a, b] of Object.entries(TWINS)) if (!entry(a) || !entry(b) || does(entry(a)) === does(entry(b))) bad(`does the same after ${a} as after ${b}: it would not matter which was seen`);
    p.road.forEach((id, i) => { if (!entry(id)) bad(`has ${id} beside the road and not in the book`); else if (i && entry(p.road[i - 1]).way === entry(id).way) bad(`wants the regulator left alone at ${id}: nothing would have to be said`); });
    if (p.road.filter(id => entry(id).whistle).length < 2) bad('hardly wants a whistle');
    const NAMES = { stones2: 'two stones', stones3: 'three stones', treeleft: 'tree leaning left', treeright: 'tree leaning right', crowhat: 'scarecrow in a hat', crowbare: 'scarecrow with no hat', platwho: 'somebody on (?:the|a) platform', platempty: 'empty platform', crown: 'signal with the crown' };
    return { says: p.road.map(id => new RegExp(`${NAMES[id]}[^a-z]+(?:(?:up|down|level), )?${['shut', 'half', 'full'][entry(id).way + 1]}${entry(id).whistle ? '(?: steam)?, and whistle' : '(?!, and whistle)'}`, 'i')) };
  },
};
function checkTwoEnds(at, id, o, room) {
  const p = o.puzzle, def = PAIR.defs[id], bad = (msg) => fail(at, msg);
  if (!def) return bad(`has two ends and nothing that says how they work (pairs/${id.split('/')[0]}.js)`);
  for (const f of ['fresh', 'clean', 'draw', 'paint']) if (typeof def[f] !== 'function') bad(`pairs/ does not say how to ${f} it`);
  if (!Array.isArray(p.ends) || p.ends.length !== 2) return bad(`has ${(p.ends || []).length} ends`);
  for (const e of p.ends) if (!e.label || !/^[a-z][a-z0-9-]{2,30}$/.test(e.id || '')) bad(`has an end with no name for people, or none for the session: ${JSON.stringify(e)}`);
  if (!p.gm) bad('has no answer for a game master to read out (gm)');
  const look = p.ends.map(e => def.draw(e.id, { o, end: e.id, first: e === p.ends[0], me: def.fresh(e.id), them: def.fresh(p.ends.find(x => x !== e).id), now: 0 }));
  if (look[0] === look[1]) bad('shows the same thing at both ends');
  for (const e of p.ends) { const s = JSON.stringify(def.clean(e.id, def.fresh(e.id))); if (s !== JSON.stringify(def.fresh(e.id))) bad(`does not get back what it sent from ${e.id}: ${s}`); if (s.length > 700) bad(`takes ${s.length} characters to say how ${e.id} stands; the session takes 900`); }
  if (!TWO_ENDS[id]) return bad('is not looked at here: say what makes it need two people (TWO_ENDS)');
  const { says } = TWO_ENDS[id](p, bad, def);
  for (const [label, text] of [['third hint', p.hints[2]], ['game master\'s note', p.gm], ['room\'s chain', room.chain]]) {
    let from = 0;
    for (const w of says) {
      const rest = text.slice(from), i = typeof w === 'string' ? rest.toLowerCase().indexOf(w.toLowerCase()) : rest.search(w);
      if (i < 0) { bad(`${label} does not say "${w}", or not in its place`); break; }
      from += i + 1;
    }
  }
}

/** 5 ── the answer is something this lock's own face can show */
function checkBuilt(at, o) {
  const p = o.puzzle;
  if (p.type === 'combo') {
    const n = Array.isArray(p.wheels) ? p.wheels.length : p.wheels;
    const ans = Array.isArray(p.answer) ? p.answer.map(String) : (faceIds(p).some(f => String(f).length > 1) ? null : String(p.answer).split(''));
    if (!ans) return fail(at, 'a combo with named faces needs its answer as a list');
    if (ans.length !== n) fail(at, `has ${n} wheels and an answer ${ans.length} long`);
    const faces = new Set(faceIds(p).map(String));
    ans.forEach(a => { if (!faces.has(a)) fail(at, `answer needs "${a}", which is on none of its wheels`); });
    // What makes a lock worth opening properly is how many ways it can be set, not how many faces one wheel has:
    // six clutches of three settings are 729 ways, four wheels of four are only 256.
    const ways = Math.pow(faces.size, n);
    if (ways < 500) fail(at, `can only be set ${ways} ways (${faces.size} faces on ${n} wheels) — a patient team would just try them all`);
  } else if (p.type === 'dirpad') {
    if (!/^[NESW]+$/.test(String(p.answer))) fail(at, 'a compass pad takes only N, E, S and W');
    if (String(p.answer).length !== p.slots) fail(at, `has ${p.slots} slots and an answer ${String(p.answer).length} long`);
  } else if (p.type === 'clock') {
    const step = p.step || 5;
    if (!/^\d{1,2}:\d\d$/.test(String(p.answer))) return fail(at, `answer "${p.answer}" is not a time`);
    if (minutes(p.answer) % step) fail(at, `answer ${p.answer} cannot be set in ${step}-minute steps`);
    if (p.window) {
      const [a, b] = p.window.map(minutes);
      if (!(a <= minutes(p.answer) && minutes(p.answer) <= b)) fail(at, `answer ${p.answer} is outside its own window ${p.window.join('–')}`);
      if (b - a > 90) fail(at, `opens for any time across ${(b - a)} minutes — that is not a lock`);
    }
    const st = p.start || { h: 12, m: 0 };
    if (st.h + ':' + String(st.m).padStart(2, '0') === String(p.answer)) fail(at, 'starts already set to its answer');
  } else if (p.type === 'toggle') {
    const keys = p.keys ? faceIds({ faces: p.keys }).map(String) : null;
    const ans = list(p.answer), start = list(p.start || []);
    if (keys) ans.forEach(a => { if (!keys.includes(a)) fail(at, `answer switch "${a}" is not on the board`); });
    if (!ans.length) fail(at, 'has nothing switched on in its answer');
    if (ans.slice().sort().join() === start.slice().sort().join()) fail(at, 'starts already set to its answer');
  } else if (p.type === 'press') {
    const ans = list(p.answer);
    if (p.slots && ans.length !== p.slots) fail(at, `has ${p.slots} slots and an answer ${ans.length} long`);
    if (p.keys) { const keys = faceIds({ faces: p.keys }).map(String); ans.forEach(a => { if (!keys.includes(a)) fail(at, `answer press "${a}" is not a key it has`); }); }
    if (!p.repeat && new Set(ans).size !== ans.length) fail(at, 'presses the same thing twice, but is not marked repeat');
    if (!p.keys && !p.figure) fail(at, 'has neither keys nor a drawing to press');
  } else if (p.type === 'tiles') {
    const n = p.pieces ? p.pieces.length : p.cols * p.rows;
    const want = p.pieces ? list(p.answer) : Array.from({ length: n }, (_, i) => String(i));
    const start = list(p.start || []);
    if (start.length !== n) fail(at, `lays out ${start.length} pieces of ${n}`);
    if (start.slice().sort().join() !== want.slice().sort().join()) fail(at, 'starts with pieces that are not its own');
    if (start.join() === want.join()) fail(at, 'starts already solved');
    if (!p.pieces && !(p.picture && p.picture.body)) fail(at, 'has no picture to cut up');
  } else if (p.type === 'levels') {
    const n = Array.isArray(p.cols) ? p.cols.length : p.cols, max = p.max || 5, ans = list(p.answer).map(Number), start = (p.start || []).map(Number);
    if (ans.length !== n) fail(at, `has ${n} columns and an answer ${ans.length} long`);
    ans.forEach(a => { if (!(a >= 0 && a <= max)) fail(at, `answer wants a column at ${a}, but they only go to ${max}`); });
    if (ans.every((a, i) => a === (start[i] || 0))) fail(at, 'starts already set to its answer');
    if (new Set(ans).size < 2) fail(at, 'wants every column at the same height — that is not a setting, it is a switch');
  } else if (p.type === 'keypad') {
    if (!/^\d{3,8}$/.test(String(p.answer))) fail(at, `answer "${p.answer}" is not something a number pad can key`);
  } else if (p.type === 'hold') {
    const max = p.max || 10;
    if (!(p.target > 0.15 * max && p.target < 0.95 * max)) fail(at, `is to be held at ${p.target}, too near the end of a gauge that runs to ${max}`);
  } else if (p.type === 'tune') {
    if (!(p.at > p.min && p.at < p.max)) fail(at, `sits at ${p.at}, off its own dial (${p.min}–${p.max})`);
    if (Math.abs((p.start != null ? p.start : p.min) - p.at) <= (p.tol || 0.3)) fail(at, 'starts already tuned');
  }
}

/** How an answer would be said out loud, piece by piece, for looking it up in prose. */
function spoken(o) {
  const p = o.puzzle;
  if (p.type === 'tune') return { whole: [String(p.at)] };
  if (p.type === 'hold') return { whole: [String(p.target)] };
  if (p.answer == null) return {};
  if (Array.isArray(p.answer)) {
    const words = p.answer.map(String);
    // ids like "s3" or "b" are plumbing, not something a hint would say
    return words.every(w => /^[a-z]{3,}$/i.test(w) || /^\d+$/.test(w)) ? { words } : {};
  }
  const s = String(p.answer);
  return /^[A-Za-z0-9:]+$/.test(s) ? { whole: [s] } : {};
}
function saysIt(text, say) {
  if (say.whole) return say.whole.every(w => squash(text).includes(squash(w)));
  if (say.words) return say.words.every(w => new RegExp(`\\b${w}\\b`, 'i').test(text));
  return true;
}

/* 11 ── every drawing is all there */
const HOLE = /NaN|undefined|Infinity|\[object|null/;
function whole(where, what, drawing) {
  if (!drawing) return;
  const m = HOLE.exec(drawing);
  if (m) fail(where, `${what} has a hole in it: …${drawing.slice(Math.max(0, m.index - 60), m.index + 24)}…`);
}
function auditDrawings(s) {
  for (const [name, draw] of Object.entries(s.scenes)) {
    const parts = draw();
    if (typeof parts === 'string') whole(`${s.id} (${name})`, 'the room', parts);
    else for (const [part, d] of Object.entries(parts)) { whole(`${s.id} (${name})`, `the room (${part})`, d); if (part !== 'air') still(`${s.id} (${name})`, `\`${part}\``, d); }
  }
  for (const room of s.rooms) for (const o of room.objects) {
    const at = `${s.id} [${o.id}]`, p = o.puzzle || {};
    // shut, live and open; with nothing else in the room opened, and with everything it follows opened
    const open = (yes) => Object.fromEntries([].concat(o.needs || [], o.watches || []).map(id => [id, yes]));
    for (const st of [[0, 0, 0], [0, 0, 1], [0, 1, 1], [1, 1, 1], [1, 1, 1, 1]].map(([solved, live, others, alone]) => ({ solved: !!solved, live: !!live, open: open(!!others), alone: !!alone }))) {
      if (typeof o.sprite === 'function') { const d = o.sprite(st); whole(at, `the thing in the room (${JSON.stringify(st)})`, d); still(at, `the thing in the room (${JSON.stringify(st)})`, d, '`stir`'); }
      if (typeof o.stir === 'function') whole(at, `what moves of it (${JSON.stringify(st)})`, o.stir(st));
      if (typeof o.deadFigure === 'function') whole(at, 'the close-up before it is live', o.deadFigure(st));
    }
    if (typeof o.sprite === 'string') { whole(at, 'the thing in the room', o.sprite); still(at, 'the thing in the room', o.sprite, '`stir`'); }
    whole(at, 'what moves of it', typeof o.stir === 'string' && o.stir);
    whole(at, 'the close-up before it is live', typeof o.deadFigure === 'string' && o.deadFigure);
    for (const [what, d] of [['the close-up', o.figure], ['the lock', p.figure], ['its plate', p.plate], ['what is inside', p.inside && p.inside.figure]]) whole(at, what, d);
    const two = p.type === 'pair' && PAIR.defs[`${s.id}/${o.id}`];
    if (two) for (const e of p.ends) whole(at, `the ${e.label} end`, two.draw(e.id, { o, me: two.fresh(e.id, o), them: two.fresh(p.ends.find(x => x !== e).id, o), first: e === p.ends[0] }));
  }
}

/* 13 ── what is painted once stands still */
const STYLE = [...fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
const MOVING = new Set([...STYLE.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m => /animation(-name)?\s*:\s*(?!none)/.test(m[2]))
  .flatMap(m => m[1].split(',')).filter(one => !/#(hub-page|title-art)/.test(one)).flatMap(one => [...one.trim().split(/[\s>]+/).pop().matchAll(/\.([a-zA-Z][\w-]*)/g)].map(c => c[1])));
if (!MOVING.has('flame') || !MOVING.has('fogdrift')) fail('index.html', 'could not be read for what moves');
// and of two movements with one name only the second is ever seen, wherever the first was meant (what crosses the picture in the last room was invisible for weeks)
const named = [...STYLE.matchAll(/@keyframes\s+([\w-]+)/g)].map(m => m[1]);
named.filter((n, i) => named.indexOf(n) !== i).forEach(n => fail('index.html', `has two movements called ${n}: only the last of them counts`));
/** 14: the names a lock may be made of, out of the styles themselves. */
const NAMES = { made: ['brass'], drum: [], skin: [] };
for (const m of STYLE.matchAll(/\[data-(made|drum)="(\w+)"\]\s*\{/g)) NAMES[m[1]].push(m[2]);
for (const m of STYLE.matchAll(/\.lk-(?:combo|dir|levers|keys|tiles|levels|pad)\.(\w+)[\s{]/g)) if (m[1] !== 'few' && m[1] !== 'whole') NAMES.skin.push(m[1]);      // those two are how it stands, not what it is
if (NAMES.made.length < 5 || !NAMES.drum.length || !NAMES.skin.includes('padlock')) fail('index.html', 'could not be read for what a lock may be made of');
function checkMade(at, from, what = ['made', 'drum', 'skin']) {
  what.forEach(k => { if (from[k] && !NAMES[k].includes(from[k])) fail(at, `is ${k}:'${from[k]}', which the styles know nothing about (${[...new Set(NAMES[k])].join(', ')})`); });
}
function still(where, what, drawing, goes = '`air`') {
  const it = [...(drawing || '').matchAll(/class="([^"]*)"/g)].flatMap(m => m[1].split(/\s+/)).find(c => MOVING.has(c)) || (/<animate|animation:/.exec(drawing || '') || [])[0];
  if (it) fail(where, `${what} is painted once, and there is something in it that moves (${it}): it belongs in ${goes}`);
}

/* 12 ── an arrow goes the way it says */
/** Follow a turning arrow the way an eye does, along the line to the end with the head on it: 1 is clockwise, -1 the other way, 0 no arrow. */
function turning(art) {
  const m = /<path d="M([\d.]+) ([\d.]+)A([\d.]+) \3 0 [01] ([01]) ([\d.]+) ([\d.]+)"[^>]*\/><path d="M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)Z"/.exec(art || '');
  if (!m) return 0;
  const [x0, y0, , sweep, x1, y1, ...h] = m.slice(1).map(Number), hx = (h[0] + h[2] + h[4]) / 3, hy = (h[1] + h[3] + h[5]) / 3;
  return (sweep ? 1 : -1) * (Math.hypot(hx - x1, hy - y1) < Math.hypot(hx - x0, hy - y0) ? 1 : -1);
}
const WAYS = { clockwise: 1, anticlockwise: -1, still: 0 };
/** The gear train, worked out from the picture alone: which wheels touch, and what the crank does to them. */
function gearTrain(figure) {
  const gears = [...figure.matchAll(/data-gear="([^"]+)" data-at="([\d.]+) ([\d.]+) ([\d.]+)"/g)].map(m => ({ id: m[1], x: +m[2], y: +m[3], r: +m[4] }));
  const way = { crank: turning(figure.split('data-turns="crank"')[1]) }, gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r, line = gears.filter(g => g.id === 'crank'), unclear = [];
  for (const g of line) for (const o of gears) {
    if (o === g) continue;
    if (gap(g, o) > 4 && gap(g, o) < 16) unclear.push(`${g.id} and ${o.id}`);
    if (gap(g, o) > 4) continue;
    if (!(o.id in way)) { way[o.id] = -way[g.id]; line.push(o); } else if (way[o.id] !== -way[g.id]) unclear.push(`${g.id} against ${o.id}`);
  }
  return { way, unclear };
}
function auditTurns(s, o, byId, bad) {
  const p = o.puzzle, faces = Array.isArray(p.faces) ? p.faces.filter(f => f.id in WAYS) : [];
  if (!faces.length) return;
  for (const f of faces) if (turning(f.art) !== WAYS[f.id]) bad(`calls a drawing ${f.id} that turns ${turning(f.art) > 0 ? 'clockwise' : turning(f.art) < 0 ? 'the other way' : 'neither way'}`);
  const { way, unclear } = gearTrain(byId.get(p.from[0]).figure);
  if (!way.crank) bad('has a crank with no arrow on it');
  unclear.forEach(u => bad(`has gears that cannot be read: ${u}`));
  p.wheels.forEach((w, i) => { const e = w.mark.glyph, is = way[e] || 0; if (WAYS[p.answer[i]] !== is) bad(`wants the ${e} gear ${p.answer[i]}, but in the drawing it ${is > 0 ? 'turns clockwise' : is < 0 ? 'turns anticlockwise' : 'stands still'}`); });
}

function auditClassic(s) {
  auditDrawings(s);
  const ids = new Set();
  const kinds = new Map();
  let locks = 0, clues = 0;

  s.rooms.forEach((room, ri) => {
    const where = `${s.id} R${ri + 1}`;
    const byId = new Map(room.objects.map(o => [o.id, o]));
    if (!room.chain) fail(where, 'has no chain documented');
    if (!room.objective) fail(where, 'has no objective');
    const used = new Set();

    room.objects.forEach(o => {
      const at = `${where} [${o.id}]`;
      if (ids.has(o.id)) fail(at, 'duplicate object id in this scenario');
      ids.add(o.id);
      const p = o.puzzle;

      /* the thing itself */
      if (!o.name || !o.icon) fail(at, 'has no name or no icon');
      if (!o.pos) fail(at, 'has no place in the room');
      else if (o.pos.x < 0 || o.pos.y < 0 || o.pos.x + o.pos.w > 100 || o.pos.y + o.pos.h > 100) fail(at, 'stands partly off the stage');
      if (!o.sprite) fail(at, 'is not drawn in the room (no sprite): what can be examined must be visible from across it');
      if (!p && !o.figure) fail(at, 'is neither a lock nor a clue: it has no puzzle and no drawing');
      for (const fig of [o.figure, p && p.inside && p.inside.figure, p && p.plate]) {
        if (!fig) continue;
        const tag = (/<svg[^>]*>/.exec(fig) || [''])[0];
        if (!/viewBox=/.test(tag)) fail(at, 'has a drawing with no viewBox, so it cannot scale');
        if (/\swidth=|\sheight=/.test(tag)) fail(at, 'has a drawing with a fixed size on its root svg');
        if (/<svg[^>]*\sx=/.test(fig.slice(tag.length))) fail(at, 'nests an <svg> inside a drawing — use ART.inset; a nested viewport clips translucent art on phones');
      }

      /* 3 ── almost no text */
      if (!o.desc) fail(at, 'has no description');
      if ((o.desc || '').length > DESC_MAX) fail(at, `description runs to ${o.desc.length} characters (${DESC_MAX} is a line and a half)`);
      if ((o.deadDesc || '').length > DESC_MAX) fail(at, `deadDesc runs to ${o.deadDesc.length} characters`);
      if (/\n/.test(o.desc || '')) fail(at, 'description has line breaks: a table in prose is a drawing that was never drawn');

      /* gating points somewhere real */
      for (const key of ['hiddenUntil', 'needs', 'watches']) {
        for (const dep of [].concat(o[key] || [])) {
          if (dep === o.id) fail(at, `${key} points at itself`);
          else if (!byId.has(dep)) fail(at, `${key}:'${dep}' is not an object in this room`);
          else if (!byId.get(dep).puzzle) fail(at, `${key}:'${dep}' is not a lock, so it can never be satisfied`);
        }
      }
      if (o.needs && !o.deadDesc) fail(at, 'can stand dead in the room but has nothing to say while it does (deadDesc)');
      // a drawing that says it follows other locks has to be one that can change
      if (o.watches && typeof o.sprite !== 'function') fail(at, 'watches other locks but is drawn the same whatever they do (sprite is not a function)');

      if (!p) { clues++; return; }
      locks++;
      auditTurns(s, o, byId, (msg) => fail(at, msg));
      const kind = kindOf(p);
      kinds.set(kind, (kinds.get(kind) || []).concat(o.id));

      if (!HANDS_ON.has(p.type)) fail(at, `is a "${p.type || 'text'}" puzzle: nothing on this grammar is typed`);
      if (p.prompt) fail(at, 'carries a prompt: a lock shows the shape of its answer, it does not explain itself');
      if ((p.solvedText || '').length > SOLVED_MAX) fail(at, `solved text runs to ${p.solvedText.length} characters`);

      /* 1 ── the key is somewhere else */
      const from = p.from || [];
      if (!from.length && !SELF_CONTAINED.has(p.type) && !(p.type === 'tiles' && !p.pieces)) {
        fail(at, 'does not say where its answer comes from (puzzle.from)');
      }
      from.forEach(f => {
        used.add(f);
        if (f === o.id) return fail(at, 'names itself as the source of its own answer');
        const src = byId.get(f);
        if (!src) return fail(at, `from:'${f}' is not an object in this room`);
        if (src.puzzle && !src.puzzle.inside) fail(at, `takes its answer from the lock '${f}', but nothing comes out of that lock (inside)`);
        if (!src.puzzle && !src.figure) fail(at, `takes its answer from '${f}', which has nothing to look at`);
      });

      /* 8 ── nothing is for the ears alone */
      const carries = (fig, f) => new RegExp(`data-note="${f}"`).test(fig || '');
      const heard = p.inside && p.inside.tool && p.inside.tool.notes;
      if (heard) {
        if (!heard.every(f => carries(p.inside.figure, f))) fail(at, 'plays notes that its drawing does not show (data-note)');
        if (!heard.every((_, i) => new RegExp(`data-mark="${i}"`).test(p.inside.figure || ''))) fail(at, 'plays a tune that leaves nothing behind to read (data-mark)');
      }
      if (p.tones && !Object.values(p.tones).every(f => carries(p.figure, f))) fail(at, 'answers with notes that its drawing does not show (data-note)');

      /* the answer is not lying in the free text */
      const say = spoken(o);
      for (const [label, text] of [['description', o.desc], ['name', o.name], ['objective', room.objective], ['intro', room.intro]]) {
        if (!text || !say.whole) continue;
        if (say.whole.some(w => squash(w).length >= 3 && squash(text).includes(squash(w)))) fail(at, `answer is sitting in the ${label}`);
      }

      /* 5 ── built right */
      checkBuilt(at, o);
      checkMade(at, p);
      if (p.type === 'pair') { checkTwoEnds(at, `${s.id}/${o.id}`, o, room); (p.ends || []).forEach(e => { if (ids.has(e.id)) fail(at, `has an end called ${e.id}, which something else in this story is called too`); ids.add(e.id); }); }

      /* 6 ── hints land */
      if (!p.hints || p.hints.length !== 3) fail(at, `has ${(p.hints || []).length} hints, expected 3`);
      (p.hints || []).forEach((h, i) => { if (!h || h.length < 20) fail(at, `hint ${i + 1} is too short to narrow anything`); });
      if (p.hints && p.hints[2] && !saysIt(p.hints[2], say)) fail(at, `third hint does not say the answer (${JSON.stringify(p.answer != null ? p.answer : p.at)})`);
      if (p.hints && p.hints[0] && say.whole && saysIt(p.hints[0], say) && squash(say.whole[0]).length >= 3) fail(at, 'first hint already gives the answer away');

      /* 7 ── the chain is true */
      if (room.chain && !saysIt(room.chain, say)) fail(at, `answer ${JSON.stringify(p.answer != null ? p.answer : p.at)} does not appear in the room's chain — one of them is stale`);

      const isFinale = room === s.rooms[s.rooms.length - 1] && room.objects[room.objects.length - 1].id === o.id;
      if (!isFinale && !p.solvedText) fail(at, 'has no solved text');
    });

    /* 2 ── nothing is dead */
    room.objects.forEach(o => {
      if (!o.puzzle && !used.has(o.id)) fail(`${where} [${o.id}]`, 'is a clue that no lock in the room uses');
    });

    /* 4 ── the room can be won, working only from what is in hand */
    const solved = new Set();
    const seen = (o) => !o.hiddenUntil || solved.has(o.hiddenUntil);
    const live = (o) => [].concat(o.needs || []).every(d => solved.has(d));
    const inHand = (f) => { const src = byId.get(f); return !!src && seen(src) && (src.puzzle ? solved.has(f) : live(src)); };
    const todo = room.objects.filter(o => o.puzzle);
    const waves = [];
    for (;;) {
      const open = todo.filter(o => !solved.has(o.id) && seen(o) && live(o) && (o.puzzle.from || []).every(inHand));
      if (!open.length) break;
      waves.push(open.map(o => o.id));
      open.forEach(o => solved.add(o.id));
    }
    const stuck = todo.filter(o => !solved.has(o.id)).map(o => o.id);
    if (stuck.length) fail(where, `cannot be finished: ${stuck.join(', ')} can never be opened from what is in hand`);
    room._waves = waves;
  });

  /* 9 ── variety inside the scenario */
  for (const [kind, where] of kinds) {
    if (where.length > 2) fail(s.id, `uses the ${kind} lock ${where.length} times (${where.join(', ')}): twice is the limit`);
  }
  if (!kinds.has('pair')) fail(s.id, 'has nothing in it that needs two people');
  if (kinds.size < 7) fail(s.id, `has only ${kinds.size} kinds of lock in the whole game`);

  console.log(`  ok    ${s.id}: ${s.rooms.length} rooms, ${locks} locks, ${clues} clues, ${kinds.size} kinds of lock`);
  s.rooms.forEach((room, ri) => console.log(`          R${ri + 1}  ${room._waves.map(w => w.join(' + ')).join('  →  ')}`));
  return locks;
}

/* ====================================================================== */

console.log('--- every scenario ---');
let total = 0;
for (const s of loaded) {
  if (!s.classic) { fail(s.id, 'is not built on the reset grammar (classic), and nothing else is audited any more'); continue; }
  checkMade(s.id, s.locks || {}, ['made', 'drum']);
  total += auditClassic(s);
}

/* The five must not collapse back into one game in five costumes. This only
   measures the shape, which is a floor rather than a ceiling — what actually
   keeps them apart is the mechanics table in PUZZLES.md, and that one needs
   a human. */
console.log('\n--- shapes (a floor, not a ceiling: see PUZZLES.md) ---');
const kindLabel = (o) => o.puzzle.type ? kindOf(o.puzzle) : 'text';
const shapes = loaded.map(s => [s.id, s.rooms.map(r => r.objects.filter(o => o.puzzle).map(kindLabel).join('-')).join(' | ')]);
const seenShape = new Map();
for (const [id, shape] of shapes) {
  console.log(`  ${id.padEnd(10)} ${shape}`);
  if (seenShape.has(shape)) fail(id, `has the same lock-by-lock shape as ${seenShape.get(shape)}`);
  seenShape.set(shape, id);
}

const finales = loaded.map(s => {
  const last = s.rooms[s.rooms.length - 1];
  const o = last.objects[last.objects.length - 1];
  const p = o.puzzle || {};
  return [s.id, kindLabel(o) + ':' + JSON.stringify(p.answer != null ? p.answer : p.target != null ? p.target : p.gm || '')];
});
const fseen = new Map();
for (const [id, f] of finales) {
  if (fseen.has(f)) fail(id, `ends exactly like ${fseen.get(f)}`);
  fseen.set(f, id);
}
console.log(`  ${fseen.size} of ${finales.length} finales are distinct`);

console.log(fails ? `\n${fails} FAILURES` : `\nall ${total} puzzles meet the standard`);
process.exit(fails ? 1 : 0);
