/* ============================================================
   THE FRONT PAGE

   What can be known about a story before anybody opens it: its name, the
   letter it is of NIGHT, how many locks it has, and the badges its crew can
   wear. The rooms are in scenarios/<id>.js, and they arrive when somebody
   picks the story — everyone used to download all five of them to play one.

   letter: x is where it stands in the picture (1480 across), w how wide it is,
   and d the letter cut out of one flat colour, which is what stands there
   until lib/night.js has brought the drawing. over is what stands on the first
   line of its name.

   Nothing here is repeated in the story's own file. The audit checks that
   every entry has a file behind it, and that the count of locks is true.
   ============================================================ */
registerStories([
  { id:'eldermoor', title:'The Wreck of the Eldermoor',
    hook:'Shipwrecked on an island no chart shows. Something tall is standing in the trees.',
    puzzles:17, letter:{over:'The Wreck of', x:56,w:260,fill:'#74472b',d:'M0 480V0H87L173 298V0H260V480H173L87 182V480Z'},
    emojis:['⚓','🏴‍☠️','🦜','🌊','🦈','🐙','🧭','🔥','🥥','🦀','⛵','💀'] },
  { id:'vorstag', title:'Castle Vorstag',
    hook:'In from the storm. The slab in the laboratory is empty.',
    puzzles:15, letter:{over:'Castle', x:382,w:108,fill:'#4a3f6e',d:'M-8 480L-2 60L-16 40V-6H124V40L110 60L116 480Z'},
    emojis:['⚡','🧟','🦇','🕯️','🏰','⚗️','🔩','🌩️','🐺','📖','🧠','💀'] },
  { id:'prospero', title:'Derelict: The Prospero',
    hook:'You wake forty years off course. The crew is gone, and something is in the vents.',
    puzzles:17, letter:{over:'Derelict:', x:564,w:260,fill:'#33495e',d:'M260 162V110A130 110 0 0 0 0 110V370A130 110 0 0 0 260 370V224H124V300H170V366A40 34 0 0 1 90 366V114A40 34 0 0 1 170 114V162Z'},
    emojis:['🚀','🛰️','👾','🪐','☄️','🤖','🔧','🧊','⭐','🛸','📡','💀'] },
  { id:'midnight', title:'The Midnight Special',
    hook:'Supper is still warm and every seat is empty. The next stop isn’t on the line.',
    puzzles:11, letter:{over:'The Midnight', x:876,w:260,fill:'#5a3620',d:'M0 480V0H92V200H168V0H260V480H168V306A38 54 0 0 0 92 306V480Z'},
    emojis:['🚂','🎩','🕰️','🎻','🥃','🎫','🌙','🔔','🧳','🪞','🐈‍⬛','💀'] },
  { id:'erebus', title:'Station Erebus',
    hook:'Nine days without a word. They dug something out of the ice, and it has thawed.',
    puzzles:11, letter:{over:'Station', x:1184,w:250,fill:'#5f87a3',d:'M0 0H250V88H171V480H79V88H0Z'},
    emojis:['❄️','🐧','⛏️','🔬','🧊','🌨️','🚩','📡','🛩️','⛽','🧣','💀'] }
]);
