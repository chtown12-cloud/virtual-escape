/* ============================================================
   PAIR — a lock with two ends.

   Two people, two places, one thing to open. Each end has a picture and a
   handle of its own and neither is enough: what one of you can see is what
   the other one needs. A lock's drawings and rules come with its story, in
   pairs/<story>.js; this file is what all such locks have in common.

   HOW IT IS SHARED. An end is worked by one device, the first in line there,
   which alone changes how that end stands and says so over NET.live. The
   first end listed also keeps the score: whatever belongs to both (how high
   the beam is, where the crawler has got to) is worked out there and nowhere
   else, so there is never anything for two devices to agree about. What is
   heard is made safe by the lock (`clean`) before it is used, and none of it
   is ever put on the page as markup.

   NOBODY IS SHUT OUT. On one screen, or alone in the game, both ends are in
   front of you. In a crew you get one; if nobody comes to the other you can
   take that as well, and whoever turns up later has it back off you. Walking
   away leaves an end as it stands.

   What a lock supplies:
     fresh(end)         how an end stands before anyone has touched it
     clean(end, raw)    the same thing made out of what came over the wire
     draw(end, v)       its picture. data-do="name:arg" is something to press,
                        data-hold="name" something to keep held down, and
                        data-drag="name" something to pull about
     do(name, arg, v)   a press: change v.me
     hold(name, on, v)  the same, for something held
     drag(name, q, v)   the same, for something pulled to q, in the drawing's units
     key(k, v)          an arrow key or the space bar, for whoever has a keyboard.
                        keyEnd is the end they work, or says which end a key is for
     tick(v, dt)        ten times a second, where the score is kept
     paint(root, v)     bring a picture up to date with v.me and v.them
     frame(root, v, t)  the same on every frame, for what has to move smoothly
   Only fresh, clean, draw and paint are needed.
   ============================================================ */
(function () {
  const $ = (id) => document.getElementById(id);
  const DEFS = {};             // 'story/lock' -> what it supplies
  const KEPT = {};             // 'story/lock' -> { end: how it stands }, for as long as the page lives
  const WAIT_MS = 9000;        // how long an empty end is left for somebody else before you are offered it
  const SAY_MS = 3000;         // an end says itself again this often, so a record that was lost comes back
  let P = null;                // the lock open on this device

  const key = (o) => ACTIVE.id + '/' + o.id;
  const idsOf = (o) => o.puzzle.ends.map((e) => e.id);
  const farOf = (o, end) => idsOf(o).find((id) => id !== end);
  const endOf = (o, end) => o.puzzle.ends.find((e) => e.id === end);
  const seated = (end) => (MP.active() ? NET.seatedAt(end) : []);
  const crew = () => (MP.active() ? ((NET.state && NET.state.players) || []).length : 1);
  const kept = (o) => {
    const k = key(o), d = DEFS[k];
    return KEPT[k] || (KEPT[k] = Object.fromEntries(idsOf(o).map((id) => [id, d.fresh(id)])));
  };
  const the = (label) => 'the ' + label.charAt(0).toLowerCase() + label.slice(1);

  /* ---------- the side channel ----------
     A lock with two ends has two people's hands on it at the same time, saying
     how it stands several times a second. None of that belongs in the session:
     every change to the session is a transaction over the whole of it, and a
     stream of small writes underneath one makes it start again each time.

     So a lock in play has a little record of its own beside the game's:
     escape/CODE-live/<lock>/<end>, each end written only by the device that is
     holding it, as one string. It carries the game's code because the
     database's rules ask that of anything kept under `escape`. It goes when
     the lock opens, when the game ends, and when anybody who was using it
     drops off the line — whoever is left says their end again.

     Where that record is refused, or there is no database at all (the REST
     path), the same thing goes through the session instead: slower, and
     nothing else changes. */
  const LIVE_MS = 140;         // never say anything oftener than this...
  const LIVE_SLOW_MS = 420;    // ...or this, where it has to go through the session
  const OWN_MS = 3000;         // how long a word of ours can be on its way before we stop waiting to hear it back
  const LIVE = {
    id: null,              // the lock being worked, if any
    halves: {},            // end -> the last thing heard about it (a string)
    through: 'side',       // 'side' | 'session'
    _own: {},              // 'lock/end' -> our last word on it, until it has come back to us
    _hear: null, _off: null, _out: {}, _timer: null, _last: 0, _poll: false,

    _bySession() { return NET.mode !== 'firebase' || this.through === 'session'; },

    /** Start listening to a lock. `hear(halves)` runs whenever either end changes, and once at the start. */
    open(id, hear) {
      this.close();
      if (!NET.enabled()) return;
      this.id = id; this._hear = hear; this.halves = {};
      if (this._bySession()) return this._viaSession();
      try {
        const node = NET.beside().child(id);
        const got = node.on('value', (snap) => {
          const v = snap.val();
          // never from inside our own write: see _subscribe
          Promise.resolve().then(() => { if (this.id === id && !this._bySession()) this._take(v); });
        }, () => this._refused(id));
        this._off = () => { try { node.off('value', got); } catch (e) {} };
        // a phone that goes dark takes the record with it; whoever is still there says their end again
        NET.beside().onDisconnect().remove();
      } catch (e) { this._refused(id); }
    },
    _viaSession() {
      if (NET.mode === 'api' && !this._poll) { this._poll = true; NET._pace(350); }
      const mine = this.id;
      Promise.resolve().then(() => { if (this.id === mine) this._take(((NET.state && NET.state.live) || {})[mine]); });
    },
    /** The database will not have a record of our own: use the one it does have. */
    _refused(id) {
      if (this.through === 'session') return;
      this.through = 'session';
      if (this._off) { this._off(); this._off = null; }
      if (this.id === id) { this._viaSession(); this._flush(); }
    },
    /** The session changed, and it may be carrying our half of the talk. */
    heard(room) { if (this.id && this._bySession()) this._take((room.live || {})[this.id]); },
    _take(v) {
      const next = {};
      if (v && typeof v === 'object') Object.keys(v).slice(0, 2).forEach((end) => { if (typeof v[end] === 'string' && v[end].length <= 900) next[end] = v[end]; });
      // Left and opened again in a hurry, a lock has older news waiting for it than what we last said.
      Object.keys(this._own).forEach((k) => {
        const [id, end] = k.split('/'), own = this._own[k];
        if (id === this.id && next[end] !== own.half && Date.now() - own.at < OWN_MS) next[end] = own.half;
        else if (id === this.id || Date.now() - own.at >= OWN_MS) delete this._own[k];
      });
      this.halves = next;
      if (this._hear) this._hear(next);
    },

    /** Say how one end stands. Only the latest matters, so it can be called as often as you like. */
    put(end, half) {
      if (!this.id || !NET.enabled()) return;
      this._out[end] = JSON.stringify(half);
      if (this._timer) return;
      const gap = this._bySession() ? LIVE_SLOW_MS : LIVE_MS;
      const wait = Math.max(0, this._last + gap - Date.now());
      if (!wait) this._flush();
      else this._timer = setTimeout(() => { this._timer = null; this._flush(); }, wait);
    },
    _flush() {
      const id = this.id, ends = Object.keys(this._out);
      if (!id || !ends.length) return;
      this._last = Date.now();
      if (this._bySession()) {
        ends.forEach((end) => { const half = this._out[end]; this._own[id + '/' + end] = { half, at: Date.now() }; NET.send('live', { objId: id, end, half }); });
        this._out = {};
        return;
      }
      const put = { code: NET.code };
      ends.forEach((end) => { put[id + '/' + end] = this._out[end]; });
      const said = this._out; this._out = {};
      const again = () => { if (this.id === id) { this._out = Object.assign({}, said, this._out); this._refused(id); } };
      try { NET.beside().update(put).catch(again); } catch (e) { again(); }
    },

    /** Nobody on this device is at the lock any more. What it last said stays, for whoever takes it up. */
    close() {
      if (this._timer) { clearTimeout(this._timer); this._timer = null; }
      this._flush();                      // the last word is not lost to the wait
      if (this._off) { this._off(); this._off = null; }
      if (this._poll) { this._poll = false; NET._pace(); }
      this.id = null; this._hear = null; this.halves = {}; this._out = {};
    },
    /** It is open: there is nothing left to say about it. */
    clear(id) {
      if (this._timer) { clearTimeout(this._timer); this._timer = null; }
      this._out = {};
      if (NET.mode === 'firebase' && this.through === 'side' && NET.code) { try { NET.beside().child(id).remove().catch(() => {}); } catch (e) {} }
    },
  };
  if (globalThis.NET) NET.live = LIVE;

  /* ---------- who is where ---------- */
  /** The end this device should go to: its last one, or the one that suits it, if nobody else is there. */
  function choose(o) {
    const [a, b] = idsOf(o);
    const prefer = (KEPT[key(o)] && KEPT[key(o)]._last) || (S.isPhone ? b : a);
    const free = (id) => !seated(id).some((p) => p !== NET.playerId);
    return [prefer, farOf(o, prefer)].find(free) || prefer;
  }
  function sit(end, front) {
    P.end = end; P.satAt = Date.now(); kept(P.o)._last = end;
    MP.openObj = end;
    mpSend('sit', front ? { objId: end, front: true } : { objId: end });
  }
  /** Work out what is ours to work, and who has the rest. */
  function place() {
    const me = window.NET && NET.playerId, here = seated(P.end), there = seated(farOf(P.o, P.end)).filter((id) => id !== me);
    P.partner = there[0] || null;
    if (P.partner) P.met = true;
    P.both = !MP.active() || (P.alone && !P.partner);
    P.hold = !MP.active() || !here.length || here[0] === me;
    if (P.partner && P.alone) { P.alone = false; }         // somebody came: that end is theirs now
    if (P.partner || P.both) P.since = Date.now();         // nobody is being waited for
    idsOf(P.o).forEach((id) => { if (!holds(id)) P.touched[id] = false; });
    P.sig = [P.end, P.both, P.hold].join();
  }
  /** Is this end worked from this device? */
  const holds = (end) => (end === P.end ? P.hold : P.both);
  const shown = () => (P.both ? idsOf(P.o) : [P.end]);

  function begin(o) {
    leave();
    P = { o, def: DEFS[key(o)], end: null, alone: crew() < 2, both: false, hold: true, partner: null, met: false,
      since: Date.now(), satAt: 0, ready: !MP.active(), touched: {}, said: {}, saidAt: 0, last: performance.now(), chosen: false };
    kept(o);
    sit(choose(o)); place();
    if (MP.active()) {
      const mine = P;
      NET.live.open(o.id, hear);
      setTimeout(() => { if (P === mine && !P.ready) { P.ready = true; paint(); } }, 1500);   // a slow line is not a reason to stand about
    }
    P.timer = setInterval(beat, 100);
    addEventListener('keydown', onKey);
    if (P.def.frame) P.raf = requestAnimationFrame(frames);
  }
  /** Step away. The seat is given up by whoever closed the card (closeModal), or by sitting down somewhere else. */
  function leave() {
    if (!P) return;
    clearInterval(P.timer); cancelAnimationFrame(P.raf); removeEventListener('keydown', onKey);
    P = null;
    if (window.NET && NET.live) NET.live.close();
  }

  /** The session changed: people came, went, or changed ends. */
  function sync() {
    if (!P || S.solved.has(P.o.id)) return;
    if (MP.active()) {
      const me = NET.playerId, far = farOf(P.o, P.end), here = seated(P.end), there = seated(far);
      if (there.includes(me) && !here.includes(me)) { P.end = far; P.chosen = true; MP.openObj = far; kept(P.o)._last = far; }   // the ends were swapped
      else if (!here.includes(me)) { if (Date.now() - P.satAt > 4000) sit(P.end); }        // swept out while the phone was dark
      else if (!P.chosen && here[0] !== me && !there.length) sit(far);                     // two of us reached for the same end
    }
    const was = P.sig;
    place();
    if (P.sig !== was) redraw(); else who();
  }
  /** Something came from the other end — or from whoever was at this one before us. */
  function hear(halves) {
    if (!P) return;
    P.ready = true;
    const k = kept(P.o);
    idsOf(P.o).forEach((end) => {
      if (holds(end) && P.touched[end]) { if (halves[end] == null) P.said[end] = null; return; }   // ours, and we know better
      if (halves[end] == null) return;
      let raw = null;
      try { raw = JSON.parse(halves[end]); } catch (e) { return; }
      if (raw && typeof raw === 'object') k[end] = P.def.clean(end, raw);
    });
    paint();
  }

  /* ---------- working it ---------- */
  function view(end) {
    const k = kept(P.o), ids = idsOf(P.o);
    return {
      o: P.o, end, first: end === ids[0], me: k[end], them: k[farOf(P.o, end)],
      mine: holds(end), alone: P.both, manned: P.both || !!P.partner,
      now: window.NET ? NET.now() : Date.now(),
      say: (msg, bad) => say(msg, bad),
      wrong: (msg) => { wrongAnswer(); say(msg + ' (+0:05 penalty)', true); shake(); },
      solve: () => solve(),
    };
  }
  function changed(end) {
    P.touched[end] = true;
    const now = JSON.stringify(kept(P.o)[end]);
    if (now !== P.said[end]) { P.said[end] = now; if (MP.active()) NET.live.put(end, kept(P.o)[end]); }
    if (P) paint();
  }
  function act(end, fn) {
    if (!P || !P.ready || S.solved.has(P.o.id)) return;
    if (!holds(end)) return nag();
    const v = view(end), mine = P;
    fn(v);
    if (P === mine) changed(end);           // the last touch may have opened it, and that closes this
  }
  function solve() {
    const o = P.o, partner = P.partner;
    if (S.solved.has(o.id)) return;
    if (MP.active()) NET.live.clear(o.id);
    solvePuzzle(o, partner);
  }
  function beat() {
    if (!P) return;
    if ($('overlay').classList.contains('hidden')) return leave();
    const now = performance.now(), dt = Math.min(0.25, (now - P.last) / 1000), lead = idsOf(P.o)[0];
    P.last = now;
    if (P.def.tick && P.ready && holds(lead)) act(lead, (v) => P.def.tick(v, dt));
    if (!P) return;
    if (MP.active() && Date.now() - P.saidAt > SAY_MS) {
      P.saidAt = Date.now();
      idsOf(P.o).forEach((end) => { if (holds(end) && P.touched[end]) NET.live.put(end, kept(P.o)[end]); });
    }
    const late = waiting() && Date.now() - P.since > WAIT_MS;
    if (late !== P.late) { P.late = late; who(); }
  }
  function frames(t) {
    if (!P) return;
    P.raf = requestAnimationFrame(frames);
    if (t - (P.drawn || 0) < 30) return;                    // thirty a second is plenty, on anything
    P.drawn = t;
    each((end, el) => P.def.frame(el, view(end), t));
  }
  const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', ' ': 'space' };
  function onKey(e) {
    if (!P || !P.def.key || !KEYS[e.key] || e.repeat && P.def.key.once || /^(INPUT|TEXTAREA)$/.test(document.activeElement && document.activeElement.tagName)) return;
    const mine = shown().filter(holds), to = typeof P.def.keyEnd === 'function' ? P.def.keyEnd(KEYS[e.key]) : P.def.keyEnd;
    const end = mine.length > 1 && to ? mine.find((id) => id === to) : mine.find((id) => !to || typeof P.def.keyEnd === 'function' || id === to);
    if (!end) return;
    e.preventDefault();
    act(end, (v) => P.def.key(KEYS[e.key], v));
  }

  /* ---------- on the page ---------- */
  const each = (fn) => document.querySelectorAll('#modal .pair-end').forEach((el) => fn(el.dataset.end, el));
  function paint() { each((end, el) => { try { P.def.paint(el, view(end)); } catch (e) { console.error(e); } }); }
  const redraw = () => openModal(P.o.id);
  function say(msg, bad) { const f = $('feedback'); if (f) { f.className = 'feedback' + (bad ? ' bad' : ''); f.textContent = (bad ? '✗ ' : '') + msg; } }
  function shake() { document.querySelectorAll('#modal .pair-end').forEach((el) => { el.classList.remove('shakein'); void el.offsetWidth; el.classList.add('shakein'); }); }
  function nag() { const w = $('pair-who'); if (w) { w.classList.remove('nag'); void w.offsetWidth; w.classList.add('nag'); } }

  /** How a player is spoken of. Names are theirs, so they are escaped. */
  function person(id) {
    const host = NET.state && NET.state.host && NET.state.host.id;
    return id === host ? 'The big screen' : `${esc(NET.playerEmoji(id))} ${esc(NET.playerName(id) || 'Somebody')}`;
  }
  const waiting = () => MP.active() && P.hold && !P.both && !P.partner;
  /** One line under the picture: who has the other end, and what can be done about it. */
  function who() {
    const w = $('pair-who');
    if (!w || !P) return;
    const far = the(endOf(P.o, farOf(P.o, P.end)).label), b = (what, label) => ` <button class="pair-btn" data-pair="${what}">${label}</button>`;
    let h = '';
    if (!P.hold) h = `${person(seated(P.end)[0])} has this end.` + b('front', 'Take over');
    else if (P.both) h = crew() > 1 ? 'You have both ends. Anybody who opens this takes one.' : '';
    else if (P.partner) h = `${person(P.partner)} has ${far}.` + b('swap', 'Swap ends');
    else h = `Nobody is at ${far} yet.` + (P.late ? b('both', 'Take both ends') : ' It needs one of the crew.');
    if (w.dataset.h !== h) { w.dataset.h = h; w.innerHTML = h; fitExamine(); }
  }
  function onWho(e) {
    const b = e.target.closest('[data-pair]');
    if (!b || !P) return;
    const what = b.dataset.pair;
    if (what === 'both') { P.alone = true; place(); redraw(); }
    if (what === 'front') { P.chosen = true; sit(P.end, true); }
    if (what === 'swap') { P.chosen = true; mpSend('swap', { objId: P.end, other: farOf(P.o, P.end) }); }
  }

  function render(o) {
    if (!P || P.o !== o) begin(o);
    const ends = shown().map((id) => `<div class="pair-end" data-end="${id}"><div class="pair-name">${esc(endOf(o, id).label)}</div>`
      + `<div class="pair-fig">${P.def.draw(id, view(id))}</div></div>`).join('');
    return `<div class="lock pair${P.both ? ' both' : ''}">${ends}</div><div class="pair-who" id="pair-who"></div><div class="feedback" id="feedback"></div>`;
  }
  function init(o, root) {
    const w = $('pair-who');
    w.addEventListener('click', onWho);
    each((end, el) => {
      const of = (e, what) => { const t = e.target.closest(`[data-${what}]`); return t && el.contains(t) ? t : null; };
      el.addEventListener('click', (e) => {
        const t = of(e, 'do'); if (!t) return;
        const [name, arg] = t.dataset.do.split(':');
        act(end, (v) => P.def.do(name, arg, v));
      });
      let held = null, pulled = null;
      const svg = el.querySelector('svg');
      const point = (e) => { const m = svg.getScreenCTM(); if (!m) return null; const q = svg.createSVGPoint(); q.x = e.clientX; q.y = e.clientY; const r = q.matrixTransform(m.inverse()); return { x: r.x, y: r.y }; };
      el.addEventListener('pointerdown', (e) => {
        const h = of(e, 'hold'), d = of(e, 'drag');
        if (!h && !d) return;
        e.preventDefault();
        try { el.setPointerCapture(e.pointerId); } catch (x) { /* it still works, inside the picture */ }
        if (h) { held = h.dataset.hold; act(end, (v) => P.def.hold(held, true, v)); }
        else { pulled = d.dataset.drag; const q = point(e); if (q) act(end, (v) => P.def.drag(pulled, q, v)); }
      });
      el.addEventListener('pointermove', (e) => { if (pulled) { const q = point(e); if (q) act(end, (v) => P.def.drag(pulled, q, v)); } });
      const up = () => { const h = held; held = pulled = null; if (h && P) act(end, (v) => P.def.hold(h, false, v)); };
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => el.addEventListener(t, up));
    });
    who(); paint();
    if (S.isPhone) {      // all of the picture, or both of them, is wanted at once
      const l = root.querySelector('.lock.pair');
      if (P.both || l.getBoundingClientRect().bottom > innerHeight) l.scrollIntoView({ block: 'start' });
    }
  }

  globalThis.PAIR = {
    /** pairs/<story>.js says how each of its locks works. */
    add(id, def) { DEFS[id] = def; },
    /** What came over the wire, made into a number that is where it should be. */
    int: (x, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(x)) || 0)),
    num: (x, lo = 0, hi = 9e15) => Math.max(lo, Math.min(hi, Number(x) || 0)),
    has: (story) => Object.keys(DEFS).some((k) => k.startsWith(story + '/')),
    render, init, leave, sync,
    /** Is this the lock open on this device, at either end? */
    at: (id) => !!P && P.o.id === id,
    /** One end of this is manned and the other is not: somebody is wanted there. */
    wants(o) {
      if (!MP.active() || !o.puzzle || o.puzzle.type !== 'pair' || S.solved.has(o.id) || crew() < 2) return false;
      const n = idsOf(o).filter((id) => seated(id).length).length;
      return n === 1;
    },
    /** For tests. */
    get open() { return P; }, defs: DEFS, kept: KEPT,
  };
})();
