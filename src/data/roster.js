// Strike Of The Seven (SOTS) — Roster, Move Sets & Voice Dialogs
// Strictly derived from SOTS_Intent.md (Slides 1, 3, 4, 9–24)

window.SOTS = window.SOTS || {};

window.SOTS.ROSTER = [
  {
    id: 'akira',
    name: 'Akira Ryuzaki',
    shortName: 'AKIRA',
    region: 'Asia / Japan',
    origin: 'Kyoto, Japan',
    martialArt: 'Karate',
    age: 30,
    stageId: 'stage_akira',
    voicePitch: 1.0,
    voiceRate: 1.05,
    themeColor: '#da1e28',
    accentColor: '#ff4757',
    appearance: {
      skin: '#e0a984',
      hair: '#15171c',
      hairStyle: 'short_textured',
      topColor: '#f0f0f5',
      undershirtColor: '#16181d',
      stripeColor: '#da1e28',
      pantsColor: '#1a1c22',
      beltColor: '#da1e28',
      shoeColor: '#e63946',
      gloveColor: '#181a20',
      weapon: 'none',
      scar: true,
      build: 'athletic'
    },
    moves: {
      light: { name: 'Snap Jab / Shin Tap', dmg: 45, startup: 5, active: 4, recovery: 8, range: 1.55, hitstun: 14, knockback: 0.25 },
      medium: { name: 'Reverse Punch / Side Kick', dmg: 85, startup: 9, active: 5, recovery: 13, range: 1.9, hitstun: 19, knockback: 0.5 },
      heavy: { name: 'Ridge-Hand Chop / Back Heel', dmg: 135, startup: 14, active: 6, recovery: 18, range: 2.2, hitstun: 26, knockback: 1.1, wallBounce: true },
      bd1: { name: 'Crimson Gale Barrage', cost: 30, dmg: 165, hits: 6, range: 2.3, type: 'rush', desc: 'Fast 6-hit Karate punch-and-kick combo ending with a knockback palm strike.' },
      bd2: { name: 'Twin Dragon Upper', cost: 60, dmg: 245, hits: 2, range: 2.1, type: 'launcher', groundBounce: true, desc: 'Launches opponent with a rising knee and slams them down with an axe kick.' },
      bd3: { name: 'Raging Dragon', cost: 100, dmg: 380, hits: 12, range: 2.5, type: 'ultimate', desc: 'Blazing 12-hit martial arts flurry finishing with a sky-piercing uppercut.' },
      overdrive: { name: 'True Raging Dragon', cost: 200, dmg: 650, hits: 25, range: 3.2, color: '#ff2a3c', desc: '25-hit Karate barrage ending in a roaring dragon-shaped fist slam.' }
    },
    introDialogs: [
      "Haha! Let's have a good fight!",
      "No need to overthink it—let's just go all out!",
      "Win or lose, this is gonna be awesome!"
    ],
    victoryDialogs: [
      "Haha, that was a blast! Let's spar again sometime!",
      "One step closer to finding Grandpa... I'm getting stronger every day!",
      "Whew! Good thing I just went with the flow!"
    ]
  },
  {
    id: 'ace',
    name: 'Ace Brooks',
    shortName: 'ACE',
    region: 'North America / USA',
    origin: 'Washington, D.C.',
    martialArt: 'Stick Fighting (Eskrima)',
    age: 25,
    stageId: 'stage_ace',
    voicePitch: 0.95,
    voiceRate: 1.05,
    themeColor: '#2563eb',
    accentColor: '#ef4444',
    appearance: {
      skin: '#d99e77',
      hair: '#6e4726',
      hairStyle: 'pompadour',
      topColor: '#1d4ed8',
      undershirtColor: '#f8fafc',
      stripeColor: '#dc2626',
      pantsColor: '#3b5998',
      beltColor: '#5c3a21',
      shoeColor: '#b47b44',
      gloveColor: '#e2e8f0',
      weapon: 'eskrima_sticks',
      build: 'athletic'
    },
    moves: {
      light: { name: 'Diagonal Stick Flick', dmg: 45, startup: 5, active: 4, recovery: 8, range: 1.75, hitstun: 14, knockback: 0.25 },
      medium: { name: 'Twin-Stick Strike', dmg: 85, startup: 9, active: 5, recovery: 13, range: 2.05, hitstun: 19, knockback: 0.5 },
      heavy: { name: 'Overhead Stick Slam', dmg: 135, startup: 14, active: 6, recovery: 18, range: 2.3, hitstun: 26, knockback: 1.15, wallBounce: true },
      bd1: { name: 'Eskrima Drumroll', cost: 30, dmg: 165, hits: 8, range: 2.3, type: 'rush', desc: 'Dizzying 8-hit stick spin combo that pushes the opponent across the screen.' },
      bd2: { name: 'Rockabilly Vault Smash', cost: 60, dmg: 245, hits: 3, range: 2.2, type: 'launcher', groundBounce: true, desc: 'Vaults off both sticks into a flying double knee and overhead slam.' },
      bd3: { name: '50s Street Home Run', cost: 100, dmg: 380, hits: 15, range: 2.6, type: 'ultimate', desc: '15-hit stick flurry before winding up both sticks for a home run launch.' },
      overdrive: { name: 'Grand Slam Symphony', cost: 200, dmg: 650, hits: 20, range: 3.3, color: '#ff3b3b', desc: 'Neon-red whirlwind tornado 20-hit drumroll into a home run blast.' }
    },
    introDialogs: [
      "Hope you brought backup, pal—these sticks don't miss.",
      "Let's make this quick—I've got a diner booth waiting.",
      "Step up if you think you can handle the heat!"
    ],
    victoryDialogs: [
      "Better luck next time, pal—nobody beats the rhythm of the sticks!",
      "Case closed, street-style. Tell your friends Ace sent ya.",
      "Smooth moves, great hair, and a clean knockout. Just another Tuesday!"
    ]
  },
  {
    id: 'bruno',
    name: 'Bruno Dominique',
    shortName: 'BRUNO',
    region: 'South America / Brazil',
    origin: 'Rio de Janeiro',
    martialArt: 'Capoeira',
    age: 20,
    stageId: 'stage_bruno',
    voicePitch: 1.1,
    voiceRate: 1.1,
    themeColor: '#16a34a',
    accentColor: '#eab308',
    appearance: {
      skin: '#8d5524',
      hair: '#141414',
      hairStyle: 'afro',
      topColor: '#eab308',
      undershirtColor: '#f8fafc',
      stripeColor: '#16a34a',
      pantsColor: '#f1f5f9',
      beltColor: '#16a34a',
      shoeColor: '#2563eb',
      gloveColor: '#8d5524',
      weapon: 'none',
      build: 'agile'
    },
    moves: {
      light: { name: 'Low Ankle Sweep', dmg: 42, startup: 4, active: 4, recovery: 8, range: 1.65, hitstun: 14, knockback: 0.25 },
      medium: { name: 'Armada Crescent Kick', dmg: 85, startup: 8, active: 5, recovery: 12, range: 2.05, hitstun: 19, knockback: 0.55 },
      heavy: { name: 'Meia Lua de Compasso', dmg: 135, startup: 13, active: 6, recovery: 18, range: 2.35, hitstun: 26, knockback: 1.15, wallBounce: true },
      bd1: { name: 'Ginga Spin Flurry', cost: 30, dmg: 165, hits: 3, range: 2.3, type: 'rush', desc: 'Chains three low-to-high spinning Capoeira kicks in a fast rhythmic blur.' },
      bd2: { name: 'Helicopter Ascent', cost: 60, dmg: 245, hits: 4, range: 2.2, type: 'launcher', groundBounce: true, desc: 'Spins upward on one hand like a helicopter before spiking the opponent down.' },
      bd3: { name: 'Carnival Vortex', cost: 100, dmg: 380, hits: 10, range: 2.5, type: 'ultimate', desc: 'Acrobatic flips and rapid kicks finishing with an inverted bicycle kick.' },
      overdrive: { name: 'Solar Eclipsal Combo', cost: 200, dmg: 650, hits: 18, range: 3.2, color: '#eab308', desc: 'Solar eclipse 360-degree helicopter kick storm into a meteoric axe kick.' }
    },
    introDialogs: [
      "Feel that rhythm? Let's dance!",
      "Try to keep up—I never stop moving!",
      "Capoeira is pure freedom—let me show you!"
    ],
    victoryDialogs: [
      "Haha! You can't hit what you can't catch!",
      "That's the true spirit of Capoeira—pure joy and movement!",
      "Great match, my friend! The music never stops!"
    ]
  },
  {
    id: 'claire',
    name: 'Claire Delacroix',
    shortName: 'CLAIRE',
    region: 'Europe / France',
    origin: 'Paris',
    martialArt: 'Fencing (Small Dull Foil)',
    age: 25,
    stageId: 'stage_claire',
    voicePitch: 1.25,
    voiceRate: 1.0,
    themeColor: '#1d4ed8',
    accentColor: '#cbd5e1',
    appearance: {
      skin: '#f5d0c5',
      hair: '#c2410c',
      hairStyle: 'tied_back',
      topColor: '#d6bfa9',
      undershirtColor: '#111827',
      stripeColor: '#1e3a8a',
      pantsColor: '#1e293b',
      beltColor: '#8c735b',
      shoeColor: '#111827',
      gloveColor: '#111827',
      beretColor: '#1d4ed8',
      sunglasses: true,
      weapon: 'small_dull_foil',
      build: 'slim'
    },
    moves: {
      light: { name: 'Foil Wrist Flick', dmg: 42, startup: 4, active: 4, recovery: 7, range: 1.8, hitstun: 14, knockback: 0.2 },
      medium: { name: 'Mid Lunge / Pommel', dmg: 85, startup: 8, active: 5, recovery: 12, range: 2.15, hitstun: 19, knockback: 0.5 },
      heavy: { name: 'Flèche Thrust', dmg: 130, startup: 13, active: 6, recovery: 17, range: 2.4, hitstun: 25, knockback: 1.1, wallBounce: true },
      bd1: { name: 'Triple Thrust Trouble', cost: 30, dmg: 165, hits: 3, range: 2.5, type: 'rush', desc: 'Darts forward with three ultra-fast, pinpoint dull-foil thrusts.' },
      bd2: { name: "Detective's Cross Final", cost: 60, dmg: 245, hits: 7, range: 2.3, type: 'launcher', groundBounce: true, desc: 'Parries or lunges into a precise 7-hit fencing combo ending in a spin.' },
      bd3: { name: 'Tactical Observation', cost: 100, dmg: 380, hits: 12, range: 2.8, type: 'ultimate', desc: 'Adjusts sunglasses and dashes through in a flash of silver strikes.' },
      overdrive: { name: 'Final Verdict: Case Closed', cost: 200, dmg: 650, hits: 20, range: 3.4, color: '#e2e8f0', desc: 'Stark noir freeze with 20 geometric strikes before snapping fingers.' }
    },
    introDialogs: [
      "The evidence is clear—this match is already over.",
      "Every movement leaves a clue. Let's begin.",
      "Let's see what you're hiding. Are you guilty?"
    ],
    victoryDialogs: [
      "Elementary. Your next move was obvious from the start.",
      "No trail goes cold when I'm on the hunt. OMEGA is next.",
      "The evidence speaks for itself—case closed."
    ]
  },
  {
    id: 'ousmane',
    name: 'Ousmane Sarra',
    shortName: 'OUSMANE',
    region: 'Africa / Senegal',
    origin: 'Dakar, Senegal',
    martialArt: 'Laamb (Senegalese Wrestling)',
    age: 32,
    stageId: 'stage_ousmane',
    voicePitch: 0.82,
    voiceRate: 0.98,
    themeColor: '#1e40af',
    accentColor: '#f59e0b',
    appearance: {
      skin: '#4a2c18',
      hair: '#111111',
      hairStyle: 'crop_fade',
      topColor: '#1e40af',
      undershirtColor: '#111827',
      stripeColor: '#f59e0b',
      pantsColor: '#854d0e',
      beltColor: '#dc2626',
      shoeColor: '#1f2937',
      gloveColor: '#f8fafc',
      weapon: 'none',
      build: 'heavy'
    },
    moves: {
      light: { name: 'Open-Palm Slap', dmg: 50, startup: 6, active: 4, recovery: 9, range: 1.6, hitstun: 15, knockback: 0.3 },
      medium: { name: 'Forearm Smash', dmg: 95, startup: 10, active: 5, recovery: 14, range: 1.9, hitstun: 20, knockback: 0.6 },
      heavy: { name: 'Charging Shoulder Tackle', dmg: 145, startup: 15, active: 7, recovery: 19, range: 2.15, hitstun: 28, knockback: 1.3, wallBounce: true },
      bd1: { name: 'Gri-Gri Lariat', cost: 30, dmg: 175, hits: 2, range: 2.3, type: 'rush', desc: 'Charges forward with super armor and delivers a thunderous spinning clothesline.' },
      bd2: { name: 'Suplex Rush', cost: 60, dmg: 255, hits: 2, range: 2.0, type: 'launcher', groundBounce: true, desc: 'German suplex followed by an earthquake ground stomp.' },
      bd3: { name: 'Pride of the Village', cost: 100, dmg: 390, hits: 4, range: 2.3, type: 'ultimate', desc: 'Lifts opponent overhead, slams twice, and finishes with a sky-high Laamb slam.' },
      overdrive: { name: 'Spirit of the Ancestors', cost: 200, dmg: 650, hits: 8, range: 3.1, color: '#f59e0b', desc: 'Golden lion aura into a stratospheric comet-spinning Laamb takedown.' }
    },
    introDialogs: [
      "Hahaha! Come on, show me everything you've got!",
      "For my village, I will never take a step back!",
      "Hope you're ready—I hit like a charging bull!"
    ],
    victoryDialogs: [
      "Hahaha! A great victory for my village!",
      "You fought with heart, my friend, but the Lion of Dakar stands tall!",
      "That's what real Laamb strength feels like!"
    ]
  },
  {
    id: 'koa',
    name: 'Koa Henare',
    shortName: 'KOA',
    region: 'Oceania / New Zealand',
    origin: 'Auckland, New Zealand',
    martialArt: 'Mau Rākau',
    age: 30,
    stageId: 'stage_koa',
    voicePitch: 0.88,
    voiceRate: 0.96,
    themeColor: '#ea580c',
    accentColor: '#10b981',
    appearance: {
      skin: '#b57c52',
      hair: '#271c15',
      hairStyle: 'quiff',
      topColor: '#18181b',
      undershirtColor: '#3f3f46',
      stripeColor: '#10b981',
      pantsColor: '#a16207',
      beltColor: '#27272a',
      shoeColor: '#18181b',
      gloveColor: '#111111',
      weapon: 'taiaha_staff',
      build: 'athletic'
    },
    moves: {
      light: { name: 'Butt-End Staff Jab', dmg: 45, startup: 5, active: 4, recovery: 8, range: 1.85, hitstun: 14, knockback: 0.25 },
      medium: { name: 'Taiaha Staff Swing', dmg: 90, startup: 9, active: 5, recovery: 13, range: 2.25, hitstun: 20, knockback: 0.55 },
      heavy: { name: 'Overhead Staff Smash', dmg: 140, startup: 15, active: 6, recovery: 19, range: 2.5, hitstun: 27, knockback: 1.2, wallBounce: true },
      bd1: { name: '5-Point Domination', cost: 30, dmg: 165, hits: 5, range: 2.5, type: 'rush', desc: 'Rapid 5-hit spear-thrust combo with his carved wooden staff.' },
      bd2: { name: 'Haka Earthbreaker', cost: 60, dmg: 245, hits: 2, range: 2.3, type: 'launcher', groundBounce: true, desc: 'Slams the taiaha down creating a magma shockwave launcher.' },
      bd3: { name: 'The 12 Spirits of Io', cost: 100, dmg: 380, hits: 12, range: 2.6, type: 'ultimate', desc: 'Fierce Pūkana glare and 12-hit Mau Rākau combo into a giant thrust.' },
      overdrive: { name: 'Wrath of Tūmatauenga', cost: 200, dmg: 650, hits: 20, range: 3.3, color: '#f97316', desc: 'Volcanic magma Haka into a 20-hit tribal fire staff flurry.' }
    },
    introDialogs: [
      "Stand tall and honor the spirit of the warrior!",
      "Feel the strength of Aotearoa!",
      "Let our actions speak louder than words!"
    ],
    victoryDialogs: [
      "Kia kaha! You fought with honor today, warrior.",
      "The spirit of Aotearoa echoes across the world!",
      "May this battle make both of us stronger."
    ]
  },
  {
    id: 'asher',
    name: 'Asher Frost',
    shortName: 'ASHER',
    region: 'Antarctica (NYC)',
    origin: 'New York City',
    martialArt: 'Boxing',
    age: 20,
    stageId: 'stage_asher',
    voicePitch: 1.08,
    voiceRate: 1.12,
    themeColor: '#38bdf8',
    accentColor: '#e0f2fe',
    appearance: {
      skin: '#f2cfc2',
      hair: '#4a3222',
      hairStyle: 'long_beanie',
      topColor: '#1e3a8a',
      undershirtColor: '#64748b',
      stripeColor: '#f8fafc',
      pantsColor: '#38bdf8',
      beltColor: '#0284c7',
      shoeColor: '#e2e8f0',
      gloveColor: '#38bdf8',
      beanieColor: '#38bdf8',
      weapon: 'boxing_gloves',
      build: 'agile'
    },
    moves: {
      light: { name: 'Crisp Left Jab', dmg: 42, startup: 4, active: 4, recovery: 7, range: 1.55, hitstun: 14, knockback: 0.2 },
      medium: { name: 'Right Cross / Left Hook', dmg: 85, startup: 8, active: 5, recovery: 12, range: 1.8, hitstun: 19, knockback: 0.5 },
      heavy: { name: 'Gazelle Uppercut', dmg: 135, startup: 13, active: 6, recovery: 17, range: 2.0, hitstun: 26, knockback: 1.1, wallBounce: true },
      bd1: { name: 'Blizzard Combination', cost: 30, dmg: 165, hits: 6, range: 2.1, type: 'rush', desc: 'Fast 6-hit left-right jab and hook barrage that corners the opponent.' },
      bd2: { name: 'Frostbite Anchor', cost: 60, dmg: 245, hits: 2, range: 2.0, type: 'launcher', groundBounce: true, desc: 'Stunning body shot into a soaring uppercut.' },
      bd3: { name: 'Absolute Zero Rush', cost: 100, dmg: 380, hits: 14, range: 2.4, type: 'ultimate', desc: 'Blinding Dempsey-Roll barrage surrounded by icy wind trails.' },
      overdrive: { name: 'Sub-Zero Extinction', cost: 200, dmg: 650, hits: 30, range: 3.1, color: '#38bdf8', desc: '30-punch blizzard Dempsey-Roll hurricane into a glacial straight right.' }
    },
    introDialogs: [
      "Yo, I got a ton of questions—let's answer 'em with our fists!",
      "So this is pro fighting? Show me what you got!",
      "Bring it on! I've been waiting to test my left hook!"
    ],
    victoryDialogs: [
      "Whoa, you were tough! Hey, how'd you learn to block like that?",
      "NYC street boxing takes the win! Who's next?",
      "Man, pro tournaments are way cooler than I thought!"
    ]
  },
  {
    id: 'omega',
    name: 'OMEGA',
    shortName: 'OMEGA',
    region: 'Unknown Country',
    origin: 'UNKNOWN (Syndicate)',
    martialArt: 'Mixed Arts (Cybernetic)',
    age: 38,
    stageId: 'stage_omega',
    voicePitch: 0.65,
    voiceRate: 0.9,
    themeColor: '#991b1b',
    accentColor: '#ff1e42',
    appearance: {
      skin: '#cbd5e1',
      hair: '#0f172a',
      hairStyle: 'fedora',
      topColor: '#111115',
      undershirtColor: '#991b1b',
      stripeColor: '#ff1e42',
      pantsColor: '#09090b',
      beltColor: '#dc2626',
      shoeColor: '#27272a',
      gloveColor: '#334155',
      fedoraColor: '#1e293b',
      cybernetic: true,
      weapon: 'cyber_gauntlets',
      build: 'heavy'
    },
    moves: {
      light: { name: 'Hydraulic Cyber-Jab', dmg: 48, startup: 5, active: 4, recovery: 8, range: 1.65, hitstun: 15, knockback: 0.25 },
      medium: { name: 'Armored Elbow / Roundhouse', dmg: 92, startup: 9, active: 5, recovery: 13, range: 2.0, hitstun: 20, knockback: 0.55 },
      heavy: { name: 'Crimson Cyber-Haymaker', dmg: 145, startup: 14, active: 6, recovery: 18, range: 2.25, hitstun: 27, knockback: 1.25, wallBounce: true },
      bd1: { name: 'Crimson Shockwave', cost: 30, dmg: 175, hits: 4, range: 2.6, type: 'rush', desc: 'Slams cybernetic gauntlets to unleash jagged red electricity across the floor.' },
      bd2: { name: 'Syndicate Ambush', cost: 60, dmg: 250, hits: 2, range: 2.8, type: 'teleport', groundBounce: true, desc: 'Teleports behind opponent in red static for a double cyber-palm blast.' },
      bd3: { name: 'OMEGA Extinction', cost: 100, dmg: 390, hits: 15, range: 2.8, type: 'ultimate', desc: 'Overloads cybernetics with red lightning for a 15-hit Mixed Arts blitz.' },
      overdrive: { name: 'Apocalypse Protocol', cost: 200, dmg: 650, hits: 25, range: 3.6, color: '#ff1e42', desc: 'Blood-red sky teleportation assault into a colossal crimson Omega beam.' }
    },
    introDialogs: [
      "Kneel before the Syndicate... or be erased.",
      "Your strength is obsolete. Witness true power.",
      "Another insect stepping into my arena."
    ],
    victoryDialogs: [
      "Pathetic. Humanity's limits are laid bare before me.",
      "Resistance is a flaw—and I have corrected it.",
      "All continents will bow to the Syndicate."
    ]
  }
];
