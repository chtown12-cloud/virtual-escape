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
  of all is only a shape. The bottom of the picture goes down into the dark,
  because that is where the buttons are.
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
lamp and what is watching you all go in `air`, which is its own layer.

The things you can click are not in the scene. Each has its own `sprite`, set
where the scene leaves room for it ([PUZZLES.md](PUZZLES.md#drawn-once-placed-twice)).
A lock that is open is drawn open.

**What is watching you.** `<g class="lurk" data-at="3">` is there once three
locks in this room are open. Only the last of them is ever shown, so it is not
a crowd: it is the same thing, and it has moved. It never moves while you look.

Shapes cost less than they seem to, and layers more: join a hundred bricks into
one path, and think twice before a second group with an opacity of its own.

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

`how` is any of `x, y, r`(otate)`, s`(cale; or `sx, sy`)`, o`(pacity) and
`dash`: a number, or a list of them spread over the time, evenly or at
`when:[0, …, 1]`.

What the films share is in `ENDING.kit`: `room` (the last room as it was left,
every lock open), `figure` with `strides` and `breeze` (somebody in a coat,
standing or running, with a player's own badge for a face), `faces`, `shower`
and `falls`, `bolt`. A story lends its film the pieces it needs a second time by
registering them as its own `kit`.

What the first five taught us:

- **It begins in the room it is played in.** The first picture is the one
  everybody was already looking at, and stays still for the first half second,
  because it fades in over the real thing.
- **Something is seen, once.** For three quarters of an hour it has been at the
  edge of the picture. Now it is in the middle, for as long as a held breath.
- **Whoever joined is in it.** There may be nobody, three people or eleven.
- **Nobody on the move may arrive before the shot is over**, or they stand there
  running. Whoever is not moving yet stands still.
- **Drawings that meet edge to edge belong on one sheet.** On two, a hair of
  light gets in between them. The same goes for the edge of the picture: end a
  sheet well outside it.
- **The right-hand side of the last picture stays calm.** The score card stands
  there. The shot goes on behind it, and `late` is for whoever is still looking.

## Looking at it

`node tests/ending.js` looks at every moment of every film: that whatever is
named exists whoever joined, that a line is up for long enough to read, that
nothing flashes more than three times in a second, and that no picture ends
before the screen does. `node tests/audit.js` and `node tests/locks.js` hold the
rooms to their half of it. None of them can tell whether a picture is any good.
Take one at 1600 by 900 and look at it from across the room, which is where it
will be looked at from.
