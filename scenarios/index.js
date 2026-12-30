/* ============================================================
   THE FRONT PAGE

   What can be known about a story before anybody opens it: its name, a
   picture, how many locks it has, and the badges its crew can wear. The rooms
   are in scenarios/<id>.js, and they arrive when somebody picks the story —
   everyone used to download all five of them to play one.

   Nothing here is repeated in the story's own file. The audit checks that
   every entry has a file behind it, and that the count of locks is true.
   ============================================================ */
registerStories([
  { id:'eldermoor', icon:'🏝️', title:'The Wreck of the Eldermoor',
    sub:'shipwrecked · an island that appears on no chart',
    tagline:'Survive the wreck, raise the dead radio station, and launch the raft before dark.',
    puzzles:17,
    emojis:['⚓','🏴‍☠️','🦜','🌊','🦈','🐙','🧭','🔥','🥥','🦀','⛵','💀'],
    card:`<svg viewBox="0 0 300 130" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="cgE" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0b232e"/><stop offset=".7" stop-color="#b96f36"/><stop offset="1" stop-color="#e09c55"/></linearGradient></defs>
    <rect width="300" height="130" fill="url(#cgE)"/>
    <circle cx="216" cy="82" r="18" fill="#ffd894"/>
    <rect y="88" width="300" height="42" fill="#12333a"/>
    <path d="M186 92 q14 -40 40 -48 l50 -12 q8 18 4 34 l-8 22 q-46 10 -86 4z" fill="#221710"/>
    <path d="M0 96 q80 -10 160 2 t140 -2 v34 h-300z" fill="#8a6c44"/>
    <g fill="#0f2416"><path d="M40 96 q-8 -50 10 -78 q6 24 30 30 q-22 4 -24 22 q16 -4 26 8 q-20 0 -26 18z"/></g>
  </svg>` },
  { id:'prospero', icon:'🚀', title:'Derelict: The Prospero',
    sub:'deep space · forty years off course · something in the vents',
    tagline:'Wake from cryo on a dead ship, find out what emptied it, and reach the last escape pod.',
    puzzles:17,
    emojis:['🚀','🛰️','👾','🪐','☄️','🤖','🔧','🧊','⭐','🛸','📡','💀'],
    card:`<svg viewBox="0 0 300 130" preserveAspectRatio="xMidYMid slice">
    <rect width="300" height="130" fill="#05070d"/>
    ${Array.from({length:26},(_,i)=>`<circle class="tw" cx="${(i*37+10)%300}" cy="${(i*17)%120+5}" r="${.6+(i%3)*.5}" fill="#dfe8ff" style="animation-delay:${(i*.5)%4}s"/>`).join('')}
    <g class="drift"><path d="M60 70 q20 -26 90 -28 l80 4 q26 10 22 22 q-4 12 -30 14 l-110 4 q-44 -2 -52 -16z" fill="#131c28" stroke="#26313e" stroke-width="2"/>
    <circle class="slowblink" cx="220" cy="64" r="3.5" fill="#c94a3d"/>
    <circle class="slowblink" cx="96" cy="60" r="3" fill="#7fd4ff" style="animation-delay:1s"/></g>
  </svg>` },
  { id:'vorstag', icon:'⚡', title:'Castle Vorstag',
    sub:'the Baron’s castle · the slab is empty · the storm is coming',
    tagline:'Sheltering travelers, a locked portcullis, and a laboratory missing its great work.',
    puzzles:15,
    emojis:['⚡','🧟','🦇','🕯️','🏰','⚗️','🔩','🌩️','🐺','📖','🧠','💀'],
    card:`<svg viewBox="0 0 300 130" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="cgV" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0c0a1a"/><stop offset="1" stop-color="#231a33"/></linearGradient></defs>
    <rect width="300" height="130" fill="url(#cgV)"/>
    <path class="flick" d="M196 12 l-14 34 12 -3 -18 44" stroke="#cfd6ff" stroke-width="3" fill="none" opacity=".6"/>
    <g fill="#120d1e">
      <rect x="60" y="52" width="44" height="78"/><path d="M60 52 h44 v-12 -0 l-8 0 0 7 -9 0 0 -7 -10 0 0 7 -9 0 0 -7 -8 0z"/>
      <rect x="130" y="30" width="56" height="100"/><path d="M130 30 h56 l0 -14 -10 0 0 8 -12 0 0 -8 -12 0 0 8 -12 0 0 -8 -10 0z"/>
      <rect x="212" y="62" width="40" height="68"/>
    </g>
    <rect class="flick" x="150" y="52" width="12" height="18" fill="#5a4a1a"/>
    <g class="eyes"><circle cx="30" cy="112" r="2.5" fill="#e0d0a0"/><circle cx="42" cy="112" r="2.5" fill="#e0d0a0"/></g>
  </svg>` },
  { id:'erebus', icon:'❄️', title:'Station Erebus',
    sub:'antarctica · nine days of silence · something thawed first',
    tagline:'A silent research station, an opened ice core, and one plane that can still land at dawn.',
    puzzles:11,
    emojis:['❄️','🐧','⛏️','🔬','🧊','🌨️','🚩','📡','🛩️','⛽','🧣','💀'],
    card:`<svg viewBox="0 0 300 130" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="cgA" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#050a14"/><stop offset="1" stop-color="#1c2e44"/></linearGradient></defs>
    <rect width="300" height="130" fill="url(#cgA)"/>
    <path class="aurora" d="M20 20 q60 -14 120 8 q70 22 140 -8 l0 30 q-70 26 -140 6 q-60 -18 -120 -4z" fill="#3fd68c" opacity=".25"/>
    <path d="M0 96 q80 -10 160 -2 t140 -4 v40 h-300z" fill="#8aa4ba"/>
    <rect x="180" y="66" width="90" height="34" rx="6" fill="#1a2836"/>
    <rect class="flick" x="246" y="76" width="14" height="12" fill="#5a4a1a"/>
    <rect x="60" y="52" width="3" height="44" fill="#3a2d1a"/><path class="flag" d="M63 52 l20 5 -20 6z" fill="#c94a3d"/>
    <rect x="110" y="60" width="3" height="36" fill="#3a2d1a"/><path class="flag" d="M113 60 l18 5 -18 5z" fill="#c94a3d"/>
  </svg>` },
  { id:'midnight', icon:'🚂', title:'The Midnight Special',
    sub:'1927 · the overnight express · a stop that isn’t on the line',
    tagline:'An empty express, supper still steaming, and a Conductor who punches tickets nobody bought.',
    puzzles:11,
    emojis:['🚂','🎩','🕰️','🎻','🥃','🎫','🌙','🔔','🧳','🪞','🐈‍⬛','💀'],
    card:`<svg viewBox="0 0 300 130" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="cgM" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0a0a14"/><stop offset="1" stop-color="#241a12"/></linearGradient></defs>
    <rect width="300" height="130" fill="url(#cgM)"/>
    ${[0,1,2].map(i=>`<line class="railstripe" x1="0" y1="${30+i*16}" x2="300" y2="${32+i*16}" stroke="#8f86a8" stroke-width="1.5" stroke-dasharray="26 60" opacity=".4"/>`).join('')}
    <rect x="40" y="70" width="200" height="40" rx="8" fill="#241207"/>
    ${[0,1,2,3].map(i=>`<rect class="flick" x="${58+i*48}" y="80" width="22" height="16" rx="3" fill="#c9a04a" opacity=".85" style="animation-delay:${i*.4}s"/>`).join('')}
    <circle cx="70" cy="114" r="9" fill="none" stroke="#0d0805" stroke-width="4"/>
    <circle cx="210" cy="114" r="9" fill="none" stroke="#0d0805" stroke-width="4"/>
    <ellipse class="steam" cx="52" cy="60" rx="12" ry="6" fill="#8f86a8" opacity=".35"/>
  </svg>` }
]);
