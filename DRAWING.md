# How the pictures are drawn

There is not one image file in this game. The five letters on the front page,
twenty rooms, everything standing in them and the five endings are drawn by
code, when they are needed, from the same small kit. This is how, for whoever
draws the next one. What a *clue* has to do is in [PUZZLES.md](PUZZLES.md); this
is only about what it looks like.

## The look

It started as the word NIGHT on the title screen, five letters built out of five
stories, and everything since is built the same way.

- **Nothing has an outline.** A thing is a lit side, a face that gets darker
  downwards, and whatever the face is made of: planks, brick, riveted plate,
  ice.
- **The light comes from somewhere.** Before anything else, decide where: the
  sun going down, one lamp, the southern lights. The lit side of every single
  thing faces that way, and there is a glow round the lamp.
- **One colour belongs to the place**, and what is warm is set against what is
  cold. Coral and plum on the island, teal in the ship, indigo in the castle,
  mint and peach on the ice. Dusk, never black: the darkest things are a very
  dark blue or plum.
- **Far is pale and simple, near is dark and has detail**, and what is nearest
  of all is darkest of all (`dusk`). It still has to be plain what it is: a big
  dark shape that is nobody's is taken for somebody. An armchair in the library
  was the second monster in that room until it got its studs and its buttons.
  The bottom of the picture goes down into the dark, because that is where the
  buttons are.
- **No texture laid over the top.** No grain, no noise, no blur. If a wall
  looks empty it needs a thing in it, not a filter.

## The kit

`ART.paint` in [`lib/art.js`](lib/art.js). Points are lists of `[x, y]`; most of
these also take a path as a string.

| | |
|---|---|
| `slab(points, dx, dy, lit, face)` | the one that does most of the work: a face, and its side dragged back by `dx, dy`. `side` and `face` are its two halves |
| `fade`, `across`, `glow` | colours by name, for `<defs>`: downwards, sideways, round a light |
| `lit(id, x, y, r)` | a pool of lamplight, which flickers a little |
| `surge(room, x, y, rx, ry, colour)` | light that falls on the room for a moment, when something in it says so |
| `dusk(drawing, k)` | the same drawing with less light on it, for what stands nearest |
| `planks`, `bricks`, `plates`, `boards`, `truss` | what a face is made of |
| `ridge`, `crowns`, `stars`, `palm`, `fronds` | hills, tree tops, and the rest of the outdoors |
| `hall(l, t, r, b)` | the inside of a room seen from its end: back wall, sides, floor, ceiling |
| `inkline`, `dots` | a line; and any number of round spots in one path |
| `rect`, `arc`, `bend`, `line`, `n1`, `some`, `seeded` | points, and the same scatter every time |

A gradient is called by its name, so a name has to be the only one of its kind
in its drawing. Put two or three letters in front that belong to the thing:
`bc-` for the beach. `ART.svg` keeps the names of one whole drawing apart from
those of the next.

## A room

A scenario's `scenes` hold one function for each room. It gives back three
drawings, 1600 by 900:

```js
SCENES.beach = () => ({
  back,    // the place. The things in the room are stood on this
  front,   // what is nearer than the things: a rope, a branch, the edge of a table
  air,     // everything that moves
})
```

**Nothing that moves may be in `back` or `front`.** Those two are painted once.
If one flag in them waves, the browser paints the whole room again sixty times a
second, and a cheap laptop gets warm. Smoke, water, waving cloth, a swinging
lamp all go in `air`, which is its own layer.

The things you can click are not in the scene. Each has its own `sprite`, set
where the scene leaves room for it ([PUZZLES.md](PUZZLES.md#drawn-once-placed-twice)).
A lock that is open is drawn open. The sprite is painted once as well: what
moves of a thing, the steam over an engine that runs or a lit station going past
a window, is its `stir`, drawn to the same place and laid over the room with the
air.

**A room can sway**, all of it together: `stageFx` on the room is `rocking` (a
train), `swell` (a beach), `gust` or `drift`. Slowly, and all the way round. The
castle used to hold still for eleven seconds and then twitch, and nobody took
that for old stone in a storm: it looked as if the picture had caught. Where
there is no graphics card this is the dearest thing in the game, so the game
times itself. Below twenty-two pictures a second it lets the room come to rest
and leaves it there. Nothing may depend on the swaying being seen.

**What is heard can be seen**, if the thing that makes the noise is in the
picture. One of a room's `events` may have a `v`: `dim`, a lamp that fails and
finds itself again; `sparks`, out of the object or the point it names as `on`;
`surge`, a light that falls on the room for a moment; `strike`, a little
lightning, which is seen first and heard after. Nothing else ever happens
to the picture by itself. It used to go dark at nothing, jump at noises next
door and be walked through once a minute, and that was not a haunted house, it
was a picture with the hiccups. A `surge` goes in `air` and is soft because its
colour runs out. It was a blur once, and a blur is worked out again for every
picture: on a computer without a graphics card one glow kept a whole core busy.

**What is watching you** is never simply standing there. A room is empty when you
look at it. A few seconds after something has been found the light goes, and for
as long as that lasts they are in it; then it is dark, and at the next flash
there is nobody where they were. Now and then a flash finds nobody at all, so
that no one can count on it. The last lock of a room always finds them, and
there they come nearer from one flash to the next.

Draw them into `back` or `front`, wherever they belong, behind a rail or between
two trunks: `<g class="lurk" data-at="3">` is where they are once three locks in
this room are open. It is hidden there for good. What is seen of it is cut out of
the drawing, with whatever stands in front of it, and laid over the room as a
sheet of its own (`cutting`, in `index.html`), because to show it in place would
have the browser paint the whole room again, and the picture would catch just
when everybody is looking. So nothing in it may move, there is no need. A few
things are worth knowing:

- They are a hole in the light: dark, and before something bright. A flash burns
  snow and a pale horizon to white and takes thin things with it, so put them
  before the dark side of the moon rather than on the edge of the ice.
- `data-late="1"` is for what shines by itself, a pair of eyes: not seen by the
  flash but in the dark after it.
- `data-step="0"`, `"1"` and so on, on several with the same `data-at`, is one
  coming nearer, a flash for each. It is for the last lock of a room.
- What is *really* in the room from some lock on, a plane that is coming, a fire
  that has gone out, is not theirs and is not hidden:
  `<g class="since" data-at="2">`, until `data-to` if it does not stay.

What light it is, and what is heard with it, is the scenario's: `strikes`, one for
each room. `k` is the kind: `bolt` is lightning, `sky` the aurora when it flares,
`lamp` the lamps in a carriage going down and one beside the line coming past,
`power` the lights failing and something else coming on. `c` is its colour at its
brightest (well under white: it is added to what is there), `s` what is heard with
it, and `hit` what is heard instead when it finds somebody. The kinds are in
`LIGHTS`. Never more than three flashes in a second: more than that is dangerous
to some people. Somebody who has asked for less movement gets a light that comes
up slowly and goes slowly, whatever the kind.

Shapes cost less than they seem to, and layers more: join a hundred bricks into
one path, and think twice before a second group with an opacity of its own.

## A lock

The one thing here that is not a drawing. It is made of buttons, so that fingers,
keyboards and screen readers can find them, and it is dressed to look as if it
had been taken off the wall of the room: a slab with its lit side up and to the
left, screwed on at the corners, wheels sunk into it with the next figure just
showing at the top and the bottom of the window.

What it is made of is a handful of colours, at the head of the `LOCKS` part of
the styles in `index.html`:

| | |
|---|---|
| `--edge` | its lit side |
| `--face`, `--foot` | the front of it, at the top and at the bottom |
| `--mark` | whatever is written on it |
| `--well` | whatever is cut into it |
| `--cap`, `--cap-lo`, `--cap-ink` | its keys, and what is on them |
| `--drum`, `--drum-lo`, `--fig` | its wheels, and the figures on them |

A new material is one more line of those, and its name can then be used as `made`
([PUZZLES.md](PUZZLES.md#what-a-room-is-made-of)). Choose it by the thing the lock
is fixed to, not by the story: red on the till, canvas on the pack, ice on the
cold safe. Give it a dark `--foot`, or the button under it stops being the
brightest thing on the screen.

It has to fit in the smallest hand as well: 320 pixels across. Whatever stands in
a row works out its own width from how many of them there are (`--n`).

## An ending

A film in [`endings/`](endings) is three or four drawn shots, played by
[`lib/ending.js`](lib/ending.js) on the stage the rooms were played on. It is
fetched when the crew reaches the last room.

```js
registerEnding({ id,
  theme,              // when the music comes in, in ms from the start
  bed,                // what is heard under it: {surf:.2, wind:.1}, as in a room
  shots: [{
    ms,               // how long it holds the screen
    cut,              // 1 to cut to it rather than fade
    art: (crew) => [{ a:'name', body, x, y, w, h, at }],    // sheets, back to front
    moves: [[name, how, from, long, { ease, loop, alt, times }]],
    say: [[when, line]],
    cues: [[when, 'play' | 'open' | 'flare', name, { at, far }],   // what is heard,
           [when, 'it', how near, { at }]],                       // and what it is
    fx, vfx: [[when, 'flash' | 'shake']],                         // the stage's own weather
    key,              // 0-1: the moment that stands for the shot when it may not move
    late: [after, moves],                                         // on the last shot only
  }] })
```

**A sheet is painted once**, by itself, and slides past the others, so a camera
that travels costs nothing: what is on it is never drawn again. It can be larger
than the picture (`x, y, w, h`), and turns and grows about `at`. It brings its
own gradients. What moves *on* a sheet carries `data-a="name"` too, and is drawn
round 0,0 inside a group that puts it where it belongs; put it on a sheet with
little else.

`how` says what changes: `x` and `y` (where it is), `r` (how far it is turned),
`s` (its size, or `sx` and `sy`), `o` (how solid it is), `dash` (how much of a
line has been drawn). Each is a number, which stays as it is, or a list, which
is gone through while the move lasts: evenly, or at `when: [0, …, 1]`. A shorter
list is spread over the same time as the longest. The same moment twice in
`when` is a jump.

A move holds its first value until it begins and its last once it is done, so
what is only to be seen in `late` has to be made invisible in `moves`. Two moves
of one sheet go together if one of them is only about `o`; otherwise the later
one in the list wins.

What the films share is in `ENDING.kit`:

| | |
|---|---|
| `room(story, n)` | a room as it was left, every lock open: `back`, `front`, `air`. `back` also comes in its two parts, `place` and `things`, and `of` has the things one by one |
| `figure`, `strides`, `breeze`, `faces` | somebody in a coat, standing or running, with a player's own badge for a face; the moves that belong to the legs and the scarf; and who is there |
| `mist` | light, haze or shadow, in patches that have no edge |
| `shower` and `falls`, `bolt` | rain, and lightning along a line of points |
| `span`, `soft`, `mix` | for working out a list: so many values from 0 to 1 put through a rule, an easy start and stop, and part of the way from one number to another |

A story lends its film the pieces it needs a second time by registering them as
its own `kit`.

What the first five taught us:

- **It begins in the room it is played in.** The first picture is the one
  everybody was already looking at, and stays still for the first half second,
  because it fades in over the real thing. Whatever moves in the room by itself
  is put in step with the real one, so a flame does not jump.
- **Something is seen, once.** For three quarters of an hour it has been at the
  edge of the picture. Now it is in the middle, for as long as a held breath.
- **Whoever joined is in it.** There may be nobody, three people or eleven.
- **Nobody on the move may arrive before the shot is over**, or they stand there
  running. Whoever is not moving yet stands still.
- **Drawings that meet edge to edge belong on one sheet.** On two, a hair of
  light gets in between them. The same goes for the edge of the picture: end a
  sheet well outside it.
- **What travels together is one sheet.** Sheets are what costs, not what is on
  them: the lamp's glow goes on the engine it belongs to. Keep a sheet no larger
  than what is on it.
- **Work a journey out.** Something coming nearer gets its place *and* its size
  from how far away it is, by one rule for everything in the picture, in twenty
  or thirty steps. By eye it slides about on the ground.
- **The right-hand side of the last picture stays calm.** The score card stands
  there. The shot goes on behind it, and `late` is for whoever is still looking.

## Looking at it

`node tests/ending.js` looks at every moment of every film: that whatever is
named exists whoever joined, that a line is up for long enough to read, that
nothing flashes more than three times in a second, and that no picture ends
before the screen does. `node tests/audit.js`, `node tests/locks.js` and
`node tests/stage.js` hold the rooms to their half of it. None of them can tell
whether a picture is any good.
Take one at 1600 by 900 and look at it from across the room, which is where it
will be looked at from.
