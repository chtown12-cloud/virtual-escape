# How these puzzles are built

This is the third standard this game has had. The first two each fixed what
was wrong with the one before and each still produced puzzles nobody loved, so
the reasons are written down here along with the rules.

## What went wrong, three times

**First, the props told you what to do.** A lock on the beach was engraved
*NAME ME AS THE EBB WOULD SPEAK IT — BACKWARD.* Solve the riddle, get TIDE,
type EDIT. The reversal was not deduced, it was announced — the designer
reaching through the scenery.

**Second, it was one game in five costumes.** Every scenario's first room was
*word-index → 4-digit code → riddle → sum*, and every last room was *order
five tags → double a number → subtract minutes → reverse a code*.

**Third — after both of those were fixed — every puzzle was still a riddle
sealed inside one pop-up.** An inscription stated a rule made up for the
occasion (*a stone bears you only while its sides outnumber its moss*) and you
applied it to a picture in the same view, then typed what came out. There was
nothing to find and nothing to connect, and a rule that exists only because a
plaque says so feels arbitrary however fairly it is worded. Worse, it had no
difficulty dial: state the rule and the puzzle is a chore, leave it out and it
is a guess.

What all three have in common is that the puzzle lived in *text*. So now it
doesn't.

## The grammar

**1. A lock looks like a lock.** Its face shows the shape of its answer — four
wheels ringed in four colours, seven empty slots on a compass, two clock
hands, a row of levers — and nothing else. A lock never carries a prompt.

**2. The key is somewhere else.** No lock holds its own solution. Whatever
goes on the wheels is on another object in the room (`puzzle.from` names
which), and noticing that the two belong together *is* the puzzle.

**3. The match is something you can see.** Lock and clue share a signature:
the same four colours, the same six little pictures, the same number of slots.
No sentence says they go together.

**4. Almost no text.** A name and a line of description — what the thing is,
never what to do with it. Lettering on a prop is fine (a tag, a dial legend, a
number in the corner of a photograph). A table written out in prose is a
drawing that was never drawn.

**5. Obvious in hindsight.** Every solution is one sentence a player would say
out loud: *"the floats are the same colours as the rings — count them."* If
explaining it takes a paragraph, it is two puzzles or it is wrong.

**6. Harder by layering, never by hiding.** A later lock needs two steps: a
clue read through a second prop (a legend, a mirror, a cut card, a compass
rose that does not point up the page), or two clues that only mean something
together. The premise is never the hidden part.

**7. One answer you can defend.** If two readings of a clue are both
reasonable, either the clue is redrawn until only one is, or the lock takes
both. The tide clock on the cove winch opens for any time the sea is over the
reef, because any of them is right.

**8. No way round the clue.** If a sensible guess opens the lock without the
thing it is supposed to need, that thing is dead weight. (The first tide card
had one sea on it, and "high water" opened the winch without anybody looking
up. Now it has three, one for each moon.)

**9. Nothing is for the ears alone.** A tune that opens a lock is drawn as well
as played: whatever sounds lights up on the clue and on the lock, and the tune
leaves its notes behind to be read. A phone on silent, a call that is not
sharing its sound and a player who cannot hear it all get the same puzzle. (The
call bells on the train were matched by ear and by nothing else.)

**10. Hands on.** Wheels are turned, arrows pressed, scraps swapped, hands set,
switches thrown, a dial swept, a lantern moved. Nothing is typed.

**11. Nothing is dead.** Every clue opens something. There are no red
herrings and no hotspots that are only scenery.

**12. Hints narrow, they do not leap.** The first says where to look, the
second says what connects to what, the third says the answer.

**13. One lock in every story takes two.** It has two ends, and what either of
them shows only the other can use. See [below](#two-ends).

`tests/audit.js` enforces what it can of this: 2, 4, 10, 11 and 13 outright, that
a room can actually be finished from what is in hand, and that every lock is
built so its own face can show its answer. The rest takes a person.

## What a room is made of

An object is either a **clue** or a **lock**.

A clue is a drawing (`figure`). Some let you do something to them: sweep a
light over them (`lens`), lay a cut card or a wheel on them and turn it
(`tool: turn`, by quarters or by any number of `steps`), turn them over
(`flip`), play them (`listen`), or stand and watch them run through
something — a lamp through its colours, a knocking through its counts
(`pulse`).

A lock is a `puzzle` of one of these kinds:

| kind | what your hands do | the answer is |
|---|---|---|
| `combo` | turn wheels of digits, letters, colours or pictures; each wheel can wear a marker | one face per wheel |
| `dirpad` | press N, E, S, W into a row of slots | a course |
| `clock` | set two hands, five minutes at a time | a time (or a span of times: `window`) |
| `toggle` | throw levers, or switches drawn into a picture | which are on |
| `press` | press keys, or parts of a picture, in order | a sequence |
| `tiles` | tap two pieces to swap them | the picture, whole |
| `tune` | sweep a dial until the meter peaks | found, not looked up |
| `levels` | set rods or tanks to a height, each under its own marker | one height per column |
| `keypad` | key in a number, then the tick | the number |
| `hold` | hold a handle while a gauge climbs, and let go | where you let go |
| `pair` | work one end while somebody else works the other, and talk | what neither of you can see alone |

What a lock looks like is not the player's problem to solve, so it says no more
than it has to: it should look as if it came off the thing it is fixed to.

| in a `puzzle` | |
|---|---|
| `made` | what the case is made of: `brass`, `iron`, `stone`, `violet`, `ice`, `steel`, `teal`, `green`, `wood`, `red`, `plum`, `canvas` |
| `drum` | what its wheels are made of: `ivory`, `pale`, or a lit `screen`. Without it they are as dark as the case |
| `skin` | a shape of its own: a combination with a shackle (`padlock`), fat glass `tanks` instead of rods, `round` keys |
| `hub` | something drawn in the middle of the compass. It looks the way that was pressed last |
| `plate` | a drawing fixed over the top of it |

`locks:{ made, drum }` on the scenario is what all its locks are made of, unless
one of them says otherwise. How the materials are coloured is in
[DRAWING.md](DRAWING.md#a-lock).

What comes out of an open lock is its `inside`: another drawing, which is
then a clue for something else. Two more things shape the order of a room.
`hiddenUntil` keeps an object out of the room until a lock is open (the chart
is in the chest). `needs` leaves it standing there, visibly dead, until
something else has happened (the receiver before the breakers are thrown) —
which is better than hiding it whenever the player should be able to see what
they are working towards. `needs` can name several locks, and then the thing
that is waiting should say which of them are in: the ignition console in the
pod bay wears a lamp for each.

An open lock should change the room, not just its own close-up. A drawing is
given its own state (`solved`, `live`) and the state of any lock it `needs`
or says it `watches`, so the pod lets go of its clamps when the lever across
the bay is thrown. The one prop whose open state repaints something large at
the back of the room (the bay doors) is drawn `behind` the others.

### Two ends

The first lock for two people was two winches that had to be held at the same
moment. It wanted two people and had nothing for them to say to each other: a
button, twice. So a lock with two ends is held to this:

- **Neither end is enough.** What you can see is what the *other* one needs:
  their order is carved on your post, their hill is in your book. Not two halves
  of one picture, which is only a clue torn up.
- **There is something to say, and it has to be said well.** Things come in
  near-twins (a tree leaning left, a tree leaning right; a scarecrow, and a
  scarecrow with a hat), and nothing is numbered or named on the drawing. The
  puzzle is finding words for it.
- **It answers.** Something moves whenever either of you does anything: the beam
  comes up a notch, the light bends, a needle climbs. Neither has to ask the
  other whether that was right.
- **Nobody is shut out.** Alone, you have both ends from the start. In a crew,
  whoever is waiting is offered both if nobody comes; whoever turns up later
  gets an end as it was left. An end belongs to the first person at it, and
  anybody watching can ask for it. Coming back, everything is where you left it.
- **A mistake costs what any mistake costs**, once, however many of you were
  looking. It puts you back a little, and at the very worst to the start of
  something that takes a minute.
- **Whatever is in the story comes nearer while you are both busy.** One of the
  trees behind the gate is not a tree. The other thing on the tracker moves when
  you do.

And no two of them ask for the same thing:

| | you have | they have | together |
|---|---|---|---|
| gorge gate | your ropes, and their order | their ropes, and yours | read for each other, then haul at one moment |
| duct crawler | the walls | where everything is, and three knockers | find a way, and call away what is lying across it |
| the Baron's forks | the light on the wall | the plate of what it should be | match a shape by describing it |
| direction finders | which way, from the mast | which way, from the hut | cross two lines |
| the last mile | what is coming out of the fog | what the road does after it | say it fast enough |

The object in the room is an ordinary one, with a `puzzle` of
`{ type:'pair', ends:[{ id, label }, { id, label }], gm, hints, … }` and
whatever else the lock needs to know. How it works is in `pairs/<story>.js`: a
drawing for each end, what a press does, and the score, kept by the first end in
the list. `lib/pair.js` says what such a lock supplies, and looks after the rest
— who is where, and getting each end to the other person.

### Drawn once, placed twice

Every object is drawn into the room itself (`sprite`) from the same drawing as
its close-up, so what you can see from across the beach is exactly what you
count when you lean in — the net has the same floats in the same places at
both sizes. That holds for what a lock shows once it is open, too. **The room
never shows a made-up version of a clue.** A screen that wakes, a chart that
has been pieced together, a card standing in an open box: in the room it is
either the close-up's own drawing made small, or it is drawn from the same
numbers, or it shows nothing that can be read. A sketch "to suggest" the real
thing can be read, and will be — the cryo bay's terminal once showed five
plausible half-digits in the room that were not the five in its close-up, and
a team keyed in exactly what the room told them. The backdrops are only the place. `lib/art.js` is the kit:
`ART.svg` for a close-up, `ART.sprite` for the same thing in the room,
`ART.inset` to set one drawing inside another, `ART.glyph` for the shared
picture alphabet.

## Keeping the five distinct

Within a scenario no kind of lock appears more than twice (wheels of digits
and wheels of colours count as different kinds), and no two scenarios may have
the same shape lock-for-lock or end the same way. The audit checks both. What
it cannot check is that the *step* is different each time — counting, decoding
with a legend, tracing, reassembling, reading a mirror — so that is tabled
here, and a new puzzle is checked against the table before it is built.

### Eldermoor (the wreck)

| | lock | what you find | the step |
|---|---|---|---|
| R1 | crate — 4 digit wheels, ringed in colours | glass floats in a net | count by colour |
| | chest — 5 letter wheels | flags on the mast + a page from the signal book | decode with a legend |
| | chart — six scraps | (itself) | reassemble |
| | binnacle — compass pad, 7 slots | the chart's course, and its compass rose | follow a route on a map that is not north-up |
| R2 | breakers — 7 levers | a card of what the generator can carry + cables on the wall | trace a tangle |
| | receiver — a dial | (itself; dead until the breakers are in) | sweep and listen |
| | drawer — 5 letter wheels | the tape it prints + the code poster | decode sound |
| | hatch — a clock | the operator's day, drawn | match the picture, read the time |
| | transmitter — 4 colour wheels | a photograph taken in the window | read a reflection |
| R3 | pack — 6 picture tabs | two frames from a trail camera | spot the difference |
| | stones — press 5 of 8 | the lantern from the pack | light shows what is hidden |
| | gate box — 4 picture wheels | carvings on a tree + the cut card from the pack | lay a mask and turn it |
| | gate 👥 — two winches, four ropes each | a post beside each, carved with the other one's order | read for each other, and haul together |
| R4 | flare locker — 5 digit wheels | five photographs, numbered | put a story in order |
| | raft — five logs | the same photographs | match a silhouette |
| | winch — a tide clock | a tide card + the moon over the cove | pick the right curve, read a graph |
| | flares — short and long, 9 slots | a strip torn from the code chart | know what to say |

### Prospero (the ship)

| | lock | what you find | the step |
|---|---|---|---|
| R1 | locker — 4 digit wheels, each under a pictogram | a pipe run + the diamond on a cargo crate | chain two legends: picture to colour, colour to number |
| | terminal — nine keys, 7 presses, traced as you go | the evacuation plan | walk a maze by its landmarks |
| | lift — keypad, 5 digits | the terminal's cracked readout + the pods' frosted ones | put two halves together |
| R2 | log — 5 letter wheels | the captain's keyboard | read the wear |
| | helm — 4 picture wheels, numbered | the sky in the viewport + the star chart | name what you can see |
| | comms — colour keys, 6 presses | the speaker's lamp (dead until the helm answers) | watch, and repeat |
| | chronometer — a clock | the star wheel from the log + the viewport | turn a wheel until it matches the sky |
| | reactor — 5 rods under colour caps | the core scope (dead until comms is up) | read a round chart into a straight row |
| R3 | specimen case — 5 picture wheels, ranked | the specimen row | put in order by height |
| | seed vault — 4 digit wheels, each under a pictogram | the weigh log | solve the sums |
| | manifold — valves drawn into the pipework | the feed card from the case | mix colours, and watch the lines change |
| | airlock — keypad, 4 digits | whatever is in the vent | listen, and count |
| R4 | clamp release — a lever, 6 throws | the tags on the pod's four clamps | a numbered place is a direction |
| | fuel panel — 3 tanks under colour caps | the pod's engines + the fuelling table | find your row; go by colour, not by position |
| | duct crawler 👥 — drive it to a valve at the far end of a duct | the walls on its camera, everything else on the tracker | make a map between you, and send something away from the way through |
| | door timer — a clock | the orbital screen + the bay clock | count the marks, add the hours |
| | ignition — a handle and a gauge | the burn card from the door timer | let go on the mark |

### Vorstag (the castle)

| | lock | what you find | the step |
|---|---|---|---|
| R1 | well cover — a stone face whose eyes roll four ways, 6 looks | the gargoyles on the parapet | follow each one's gaze |
| | strongbox — six enamel shields, press four | the shield wall, one shield gone from every row | finish the pattern |
| | keep door — five pins | the ring of keys from the well, and where the keyhole is | a key goes in tip first |
| R2 | cabinet — 5 letter wheels, A to H, each under a chessman | the game left on the chess table | read the board's columns |
| | organ — five pipes, seven notes | the music box from the cabinet | match tooth to pipe by length |
| | lectern — 4 digit wheels ringed in colours | nine volumes on the mantel, four gone, a ribbon in each gap | find what is missing from a run |
| | orrery — 4 picture wheels, each under a heavenly body | the painted ceiling, through the opera glass from the lectern | look closer than the floor allows |
| R3 | locker — keypad, 4 figures | four gauges | read each instrument by its own scale |
| | jar rack — five jars | a chalkboard of weighings | put in order from comparisons |
| | the Baron's forks 👥 — two tuning forks, a weight on each | the light they draw between them, and his plate of it | count the humps each way, and slow the fork that has too many |
| | dumbwaiter — 4 colour wheels: head, heart, hand, foot | the slab, once the jars and the forks wake it | match each clamp to where it lay |
| R4 | winch — six clutches: clockwise, anticlockwise or still | the drive gears | work out which way each gear turns |
| | capacitor — 3 jars | the Baron's photograph of it | read a negative: every colour its opposite |
| | great clock | the telescope on the village church | read a clock that is upside down |
| | lightning rod | (itself) | sweep the dial until the coil sings |

### Erebus (the ice station)

| | lock | what you find | the step |
|---|---|---|---|
| R1 | sign-out board — 4 picture wheels, each under a boot's tread | new snow at the foot of the steps | sweep it away, then follow each trail to where it goes |
| | snowcat — keypad, 4 digits | eight numbered fuel drums | a full drum is heavy: it has sunk into the snow |
| | storm door — a clock (dead until the snowcat runs) | a ring of hours round the mast's foot | read a sundial; twenty-four hours onto twelve |
| R2 | foot locker — 4 colour wheels, each under an animal | a game of snakes and ladders nobody got to move in | add the dice, count, and take the ladder or the snake |
| | generator room door — ten keys, 5 presses | the thermal camera from the foot locker | a warm print fades: the faintest was pressed first |
| | generator panel — 4 tanks under colour bands | the day tanks, through the camera | see through steel; go by colour, not by position |
| R3 | cold safe — keypad, 3 digits, under a drawn plate | a piece of core in E-9's case + the long core's log | find a short barcode in a long one, the right way up |
| | airlock — 3 picture wheels, each under a well's dots | E-9's slide, under the microscope | turn the focus until each well is sharp |
| R4 | flare box — 3 digit wheels | the windsock, over a compass rose painted on the deck | read a bearing on a rose that is not north-up; a wind is where it comes from |
| | runway — twelve drums, light the ones that make a T | the pilot's card + the runway plan | lay the T into the wind |
| | direction finders 👥 — two aerials, and a pin for each | which way a voice is, from two places | the mark that is on both lines; and what it means when a set is loud all the way round |

### Midnight (the train)

| | lock | what you find | the step |
|---|---|---|---|
| R1 | mail cage — 4 colour wheels, first off to last | four strapped trunks, each labelled for a station + the line on the wall | put luggage in the order its stations come |
| | strongbox — 3 digit wheels, each under a station | the night's tickets from the cage + the Conductor's punch | find the tickets he punched, by the shape his punch cuts |
| | gangway — a blank ticket, ten stations to punch (dead until you have a punch) | the line on the wall, with the special's crescent at its stops | punch every stop and nothing else |
| R2 | berth 13 — a "wake me" clock card | her coat, with her ticket in the pocket + the timetable | read a timetable by its row and its column |
| | gramophone — a speed dial | (itself) | bring it up until the song comes clear |
| | call bells — six pushes, 5 rings, each its own note | her record | match each note to its bell, by ear or by the groove it lights |
| R3 | till — keypad, 3 digits | the last order on the spike + the chef's board | count, price and add |
| | spirits cabinet — 5 letter wheels | the house cocktail card from the till + the bottles on the bar | match each outline to its bottle, and read its letter |
| | vestibule — a clock (dead until the cabinet gives up its key) | the station that keeps sliding past the window | catch the time on a clock going by |
| R4 | ground frame — ten levers | the junction diagram + the driver's route card | set the road: the points that turn off it, and the signals on it |
| | whistle and regulator 👥 — steam up, half, or shut, and when to pull the cord | what comes out of the fog, and the road book | describe a thing exactly, before you are past it |

## Writing one

A clue and the lock it opens:

```js
{ id:'floats', icon:'🪢', name:'Net of Glass Floats', pos:POS.floats,
  desc:"A fishing net snagged along the hull, still heavy with the glass floats that held it up.",
  figure:ART.svg(netArt.w, netArt.h, netArt.body),                 // the close-up
  sprite:ART.sprite(POS.floats, netArt.w, netArt.h, netArt.body) } // the same drawing, in the room

{ id:'crate', icon:'📦', name:'Cargo Crate', pos:POS.crate,
  desc:"Iron-banded, salt-swollen, and still shut.",
  sprite:st => ART.sprite(POS.crate, 200, 150, crateBody(st.solved)),   // drawn open once it is
  puzzle:{ type:'combo', from:['floats'],
    wheels:[{mark:{color:'blue'}}, {mark:{color:'red'}}, {mark:{color:'white'}}, {mark:{color:'yellow'}}],
    answer:'2457',
    hints:["where to look", "what connects to what", "the answer"],
    solvedText:"what opens, in a line",
    inside:{ name:'From the signal book', figure:ART.svg(...) } } }     // the next clue
```

A `sprite` that is a function is told how things stand: `solved`, `live` (what
it needs is open), `open` (which of the others are, by id) and `alone` (it is
being drawn by itself, in the list on a phone, so whatever it changes elsewhere
in the room has to stay out of it). If a part of it moves, that part is not in
the sprite but in a `stir`, which can be a function of the same things. What to
draw it with, and how it ought to look, is in [DRAWING.md](DRAWING.md).

`room.chain` is the whole room in one sentence per lock, and is shown to
players on the end card. It is the only place the full solution is written
down, so it has to be true: the audit fails a room whose chain does not
contain every answer.
