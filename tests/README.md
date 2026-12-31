# Tests

Twelve checks, all run straight from the repo with no build step.

```sh
node tests/audit.js                 # static: the puzzle standard, enforced
node dev-server.js &                # serves the game on :8787
node tests/playthrough.js           # live: all five scenarios, start to victory
node tests/playthrough.js vorstag   # …or just one
node tests/sync.js                  # live: phones wait for START, then a screen and a phone in step, on both transports
node tests/pairs.js                 # live: the locks that take two people, opened by two, by one, and by whoever is left
node tests/locks.js                 # live: every lock worked wrong on purpose, every drawing measured
node tests/camera.js eldermoor      # live: the examine camera, at three window shapes
node tests/onescreen.js             # live: nothing scrolls, at three window shapes
node tests/loading.js               # live: a story is downloaded when it is opened, and not before
node tests/sound.js                 # live: every sound rendered and measured, and who plays what
node tests/music.js                 # live: when the front page's music plays, and when it holds its tongue
node tests/ending.js                # live: the five endings, frame by frame and all the way through
node tests/stage.js                 # live: a steady picture, what moves in a room by itself, and what a slow computer is let off
```

They can run side by side: give each its own server and say where it is.

```sh
node dev-server.js 8790 &
BASE=http://localhost:8790 node tests/locks.js midnight
```

None of them leaves the machine. Every suite launches its browser through
`tests/browser.js`, which lets it reach the dev server and nothing else — so a
test run can never open sessions in the real database, and always plays on the
transport it says it does.

**`audit.js`** loads the five scenario files and checks what PUZZLES.md can
check mechanically. For a scenario on the reset grammar that is: every lock
names where its answer comes from and it is never itself; every clue opens
something; nothing carries a prompt and no description holds the answer; each
lock is built so its own face can show its answer (enough wheels, a time that
can be set in five-minute steps, a start that is not already solved); three
hints, the third of which says the answer; every answer in the room's `chain`,
which players are shown on the end card; and — the one that matters most —
that the room can actually be finished, opening locks only from what is
visible and what has already come out of an open one. It prints that order for
every room. It also holds a scenario to no more than two of any kind of lock,
and all five to different shapes and different endings. A lock with two ends is
asked what makes it need both: that no picture is on both winches, that no way
through the ducts exists without a knock, that no other two notches draw the
Baron's shape, that the two bearings share one mark and pass clear of every
other, and that nothing in the road book is without a near-twin that wants
something else. Then it draws everything there is, shut, live and open: no shape
may have a hole in it where a sum went wrong, an arrow has to go round the way
its answer says, and nothing that moves may be on a part of a room, or in a thing
standing in it, that is only painted once. No two movements may have one name,
because only the second of them would ever be seen. What a lock is said to be made of has to be something the styles
know, or it would turn up in brass without a word. It needs nothing but node.

**`playthrough.js`** drives a real browser through every scenario from the
title to the score card. On the reset grammar it has no answer key: it reads
each lock's answer out of the scenario's own data and opens the lock by hand —
turning wheels, pressing the compass, swapping scraps, setting clock hands —
in the order the room allows, looking first at every object the lock says its
answer comes from. Along the way it checks that nothing hidden is in the room
early and nothing dead can be worked early, takes a wrong try and two hints on
the first lock to check the clock maths, and presses the scenario's own final
button. The locks with two ends it works alone, both ends on one screen. Needs
Playwright and the dev server.

**`sync.js`** starts with the muster: a phone that joins while the screen is
still showing the code must wait, with the clock stopped, and go in when the
screen presses START — on the screen's clock. A late arrival must go straight
in, START pressed before the link exists must still reach the session, and a
screen picked up during the muster must be able to start it. Then it puts a
shared screen and a phone in the same game and plays
every scenario room by room, the two taking turns to open the locks. After
every press it checks that they are in the same room, that one press of
Continue entered one room, that every room was visited once and in order, and
that the ending ran once. It does all of that twice: on the REST fallback the
dev server provides, and on Firebase — which is what the deployed site
actually uses, and which no other suite touches. Firebase is stood in for by
`fake-firebase.js`, a small in-page double that keeps the one behaviour that
matters and that REST does not have: a page's own write is raised back at it
from *inside* the call that made it. (Checked against the real SDK.) That is
the difference that let the screen skip a room on the live site while every
suite here was green.

**`pairs.js`** puts a shared screen and a phone at each of the locks with two
ends and opens it from both, by the words of its own last hint (the crawler is
driven by them, so a hint that does not get you there fails here): on Firebase
and on the REST path. Then it does what people do. Nobody comes, and one phone
is given both ends; somebody turns up late and gets theirs as it was left; a
third takes over from one of two; they change places half way; one wanders off,
comes back, and drops off the line; a game ends with one half open, and nothing
of it is left in the database. And what networks do: a database that will not
have the lock's own record, and rubbish arriving where the other half should be,
which has to become an ordinary state that can be drawn, or nothing. A mistake
must be paid for once however many devices saw it, and both people must be named
for the lock at the end. `pairmoves.js` holds the hands; the playthrough and
`locks.js` borrow them.

**`loading.js`** holds a story up, or loses it, and checks what the game does:
the front page downloads none of the five, picking one downloads that one, a
slow one is waited for, and one that never arrives says so and can be tried
again — on the title screen, on a phone that is joining, and on a device taking
over the shared screen. The locks with two ends come after everybody is in, and
one that was lost can be asked for again from the lock itself.

**`sound.js`** cannot hear, so it measures. It renders every sound in the game
into memory with the code that plays them live, and checks that each can be
heard (on a laptop too), that none of them tears, that a thing on the left
comes out of the left, that a hall rings and open snow does not, that the
busiest room costs a few hundredths of one processor, and that eleven minutes
in any room never plays one thing twice running. The five closing tunes have to
be as loud as each other, run on without a hole in them, and not be each other;
and the two that a lock has already taught somebody have to be played at the
end as they were taught. The front page's tune has to begin with the word it is
made of, stand clear of what goes on under it on all five instruments, and go
round without stopping. It also checks that every
sound a story names exists and that none exists which no story uses.
**[`listen.html`](listen.html)** is for the other half of the question: open it
and every room, creature and lock plays, from the same files the game reads, and
the front page's music on each of its instruments.

**`music.js`** is about manners. The front page's music waits for the first
click where a browser makes it wait, and begins by itself where it does not;
stops when it is told to, and remembers being told; is not brought on by
somebody typing in a code or beginning a game; goes with you into a story, on
that story's instrument; is gone when the game begins; and is quiet in a tab
that is out of sight. A phone does not play it, or even send for it, until
somebody asks, and one that has come to join is not asked at all. The page must
not stop for it: a player said once that the picture seemed to catch, and this
would be a poor moment to bring that back. And at eight sizes of window its
switch has to be on the page, large enough to hit, and on top of nothing else.

**`ending.js`** cannot tell whether a film is any good either, so it checks what
would spoil one. Every part that is meant to move is there, whether nobody
joined or eleven people did; every line is up for long enough to read, and is
one of the story's own; and nothing flashes more than three times in a second,
which is measured from five hundred pictures of the films themselves, and none
of them weighs more than a photograph would. Then the
game is played to its last button: a film is not downloaded before the last
room, everybody who joined is in it, the phones leave the sound to the screen,
a press skips it, somebody who has asked for less movement is given stills, and
a film that never arrives leaves a score card that tells the story in words.

**`stage.js`** is about what a room does by itself, and first of all about the
picture being steady. A player said that it seemed to catch now and then, and it
did: the castle twitched every thirteen seconds, every room went dark at nothing
now and then, and whenever a phone said anything, which with a crew is every few
seconds, all the rings were made again and started their glow over. So it
measures how fast each room moves and how soon it turns round. It leaves every
room alone for eleven minutes, on a clock that is hurried, and asks of
everything that is seen whether it was heard, and in the same place. It holds on
to the rings while reports come in, and taps one in the middle of a report.

A room is empty when you look at it, and somebody is in it for one flash after
something has been found. So it opens every lock in every room, on the hurried
clock and with three kinds of luck, and asks of every flash: was there nobody
before it, are they in the light of it, are they gone with the next, was it
heard, is it over in the end, and were there ever more than three in a second.
They wait while anybody is reading, and whatever is being opened stops them; the
line about them is only told to a crew that has seen them; and the button to the
next room comes after the last of it, but it always comes. Then it takes the
picture of every place they are drawn in, with them and without, and counts what
is not the same, because for some weeks somebody walked across the last room and
could not be seen, and nothing here noticed. And it has the browser say what it
painted: each light once, and the room not at all, nor anything large for the
dark that closes in as the hour runs out. Phones never show anybody. What stirs
of a thing has to stir when it should, over the room and not in it. And it plays
at being a computer that is too slow, with made-up times: at sixty, thirty and
twenty-four pictures a second a room that sways goes on swaying, at sixteen it
comes to rest, from where it was and without a jump, and the next one never
starts. Somebody who has asked for less movement gets none of it. And what a
crew has not found yet is not to be seen, on the big screen or behind the words
on a phone that is still typing its name.

**`locks.js`** is the other half of the playthrough: each kind of lock worked
*wrong*. Wheels come back round, and what shows at the edges of a wheel's window
is what comes round next; the face is a button too; a wrong try holds and
costs five seconds; a wrong run on the compass clears itself; a lock you walk
away from is as you left it; the tide clock holds one step either side of the
span it accepts; the picture does not open while it is still wrong; the dial
does not open for a sweep that only passes through; rods go where they are put
and one a step out is enough to fail; a keypad's tick is not a try until every
place is filled; a handle let go too soon, or held straight through the mark,
does not fire; a lock with two ends gives one person both, says what went wrong,
and stands as it was left when you come back to it. Then the tools — the lantern
shows nothing until you have it and goes where you point it, a card or a wheel
turns, stays turned and comes back round after its own number of steps, a lamp
that pulses is seen both lit and dark in every colour it claims, snow dragged
across comes away and stays away, and a focus knob walked end to end brings each
thing under it sharp at exactly one setting — and the drawings: every object is
standing in the room under its own ring, a lock drawn open looks different once
it is, and every close-up arrives big enough to read on the shared screen and on
a phone without running off the side, under a title that is clear of the button
that closes it. On the smallest phone there is (320 across) no part of a lock is
past the edge, and no key too small for a finger. It runs on whichever scenarios
are on the reset grammar, from their own data.

**`camera.js`** drives every object in a scenario at three window shapes and
checks the geometry rather than the look: that leaning in never shows more of
the black behind the board than standing back does (the board is a contain-fit,
so it letterboxes by design — that is the bar, not full coverage), that the thing
itself ends up standing in the part of the window the words leave free, never
under them, that a small object is pushed in on harder than a big one, that nobody
who asked for less motion gets a camera move, and that a phone leaves the stage
alone and leans in on the picture at the top of its own screen instead.

**`onescreen.js`** opens every object in every scenario at three window shapes
— on the reset grammar, every *face* of every object: the lock as it is
worked, the same thing standing dead, and the lock open with what was inside
it — and checks that it fits inside the window, that neither the examine layer
nor the document scrolls, and that it never has to be shrunk to manage it. A
room of six reads what is on the screen and nobody scrolls a screen they are
not holding. It also checks the two cases that broke it in play: a puzzle with
all three hints revealed, which is the tallest a puzzle ever gets (they go
beside the lock when there is no room under it, so that nothing has to be made
small; a lock with two ends is tried with one of them showing and with both),
and a story beat raised mid-puzzle, which has to wait rather than land on top of
the clue. The words at the end of a room wait in the same way: the last lock is
still in front of everybody when they are ready, and when it is out of the way
there is somebody to be seen first.
A phone is the exception: it is in somebody's hand, so what does not fit may be
scrolled to, and has to be reachable.
One check there is not about scrolling but about the same layer: two rooms
arriving together must leave one gate card, not a stack.

The live suites work the game the way a player must rather than by driving
state directly, so they fail if a mechanic breaks, not just if an answer
changes. One consequence worth knowing when writing a new check: a lock that
has genuinely been opened cannot be un-opened by deleting it from `S.solved`.
The session store puts the solve straight back on its next tick, as it should
— that is what keeps a refreshed screen and a late phone in step.
