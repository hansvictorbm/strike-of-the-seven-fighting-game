# Strike Of The Seven (SOTS) — Master AI Intent & Design Specification

> **Source Document:** `SOTS Intent Explaination.pdf` (Ordered Slide-by-Slide: Slides 1–24)
> **Last Updated:** November 28, 2026
> **Purpose:** Machine-readable, unambiguous game design, rendering, combat, audio, stage, and character specification ordered identically to the source presentation slides.

---

## Slide 1: Game Overview, Roster Summary & 3D Render Directive

### 1.1 Game Overview & Roster List
- **Game Name:** Strike Of The Seven (`SOTS`)
- **Genre:** 3D Competitive Fighting Game (1v1, Best-of-3 rounds)
- **Plot:** Seven base fighters—one representing each continent—compete in the **2nd Continental Tournament**. The main protagonist is the Asia representative (**Akira Ryuzaki**).
- **The Seven Base Characters + Villain:**
  - **Asia / Japan:** Akira Ryuzaki *(Main Protagonist)*
  - **North America / USA:** Ace Brooks
  - **South America / Brazil:** Bruno Dominique
  - **Europe / France:** Claire Delacroix
  - **Africa / Senegal:** Ousmane Sarra
  - **Oceania / New Zealand:** Koa Henare
  - **Antarctica:** Asher Frost *(Resides in NYC)*
  - **Villain / Unknown Country:** OMEGA *(Main Antagonist & Final Boss)*

> [!CAUTION]
> **STRICTLY 3D — NOT 2D PIXEL ART:** Although the source note says *"Make the sprites realistic, and make sure the sprites are realistic and polished. The game is 3d"*, interpret any reference to "sprites" as **3D character meshes, rigged models, UI character portraits, and visual effects** rendered at photorealistic fidelity.

### 1.2 [SYSTEM DIRECTIVE // AI-TO-AI ASSET & RENDER SPECIFICATION]
- **Priority:** CRITICAL
- **Target:** 3D Generation Pipeline & Game Engine Rendering Agent
- **Constraint:** ENFORCE MEGA-REALISTIC FIDELITY
- **Directive:** All generated 3D character meshes, environmental assets, shaders, and animations MUST strictly adhere to photorealistic, next-generation AAA rendering standards (**Unreal Engine 5** visual benchmark).
- **Mandatory Render Parameters:**
  - **Anatomy & Skin:** High-frequency skin micro-detail (visible pores, natural subsurface scattering, realistic sweat sheen, accurate human muscle topology and proportions).
  - **Materials & Shaders:** Full Physically Based Rendering (PBR) pipeline utilizing Albedo, Normal, Roughness, and Metallic maps (authentic fabric weaves, creased leather, brushed steel, carved wood grain, and emissive cybernetics).
  - **Lighting & Post-Processing:** Physically accurate directional lighting, soft ambient occlusion, dynamic real-time shadows, and high-contrast cinematic rim lighting.
- **Negative Constraints (Strictly Prohibited):**
  - Do **NOT** generate stylized, anime, cel-shaded, low-poly, voxel, cartoonish, or smooth plastic-textured outputs.
  - Reject any fallback to primitive geometric placeholders if external rigged assets are provided.

---

## Slide 2: Game Structure & Navigation Flow

All screens follow a three-tier branching flow from the Home Page:

```
HOME PAGE
   │
   ▼
SELECT MODE
   ├──► TRAINING ────────► TRAINING: CHARACTER SELECT ──────► TRAINING: BATTLE GAMEPLAY
   ├──► ONLINE PLAY ─────► ONLINE: CHARACTER SELECT ────────► ONLINE: BATTLE GAMEPLAY
   └──► PLAY IN PERSON ──► LOCAL: CHARACTER SELECT ─────────► LOCAL: BATTLE GAMEPLAY
```

---

## Slide 3: Pre-Battle Voice Dialogs

*(Played before the battle commences in **all modes**: Training, Online Play, and Play In Person / Local.)*

- **Akira Ryuzaki:**
  1. `"Haha! Let's have a good fight!"`
  2. `"No need to overthink it—let's just go all out!"`
  3. `"Win or lose, this is gonna be awesome!"`
- **Ace Brooks:**
  1. `"Hope you brought backup, pal—these sticks don't miss."`
  2. `"Let's make this quick—I've got a diner booth waiting."`
  3. `"Step up if you think you can handle the heat!"`
- **Bruno Dominique:**
  1. `"Feel that rhythm? Let's dance!"`
  2. `"Try to keep up—I never stop moving!"`
  3. `"Capoeira is pure freedom—let me show you!"`
- **Claire Delacroix:**
  1. `"The evidence is clear—this match is already over."`
  2. `"Every movement leaves a clue. Let's begin."`
  3. `"Let's see what you're hiding. Are you guilty?"`
- **Ousmane Sarra:**
  1. `"Hahaha! Come on, show me everything you've got!"`
  2. `"For my village, I will never take a step back!"`
  3. `"Hope you're ready—I hit like a charging bull!"`
- **Koa Henare:**
  1. `"Stand tall and honor the spirit of the warrior!"`
  2. `"Feel the strength of Aotearoa!"`
  3. `"Let our actions speak louder than words!"`
- **Asher Frost:**
  1. `"Yo, I got a ton of questions—let's answer 'em with our fists!"`
  2. `"So this is pro fighting? Show me what you got!"`
  3. `"Bring it on! I've been waiting to test my left hook!"`
- **OMEGA:**
  1. `"Kneel before the Syndicate... or be erased."`
  2. `"Your strength is obsolete. Witness true power."`
  3. `"Another insect stepping into my arena."`

---

## Slide 4: Victory Voice Dialogs

*(Played when the character wins the match; applies to **all modes**: Training, Online Play, and Play In Person / Local.)*

- **Akira Ryuzaki:**
  1. `"Haha, that was a blast! Let's spar again sometime!"`
  2. `"One step closer to finding Grandpa... I'm getting stronger every day!"`
  3. `"Whew! Good thing I just went with the flow!"`
- **Ace Brooks:**
  1. `"Better luck next time, pal—nobody beats the rhythm of the sticks!"`
  2. `"Case closed, street-style. Tell your friends Ace sent ya."`
  3. `"Smooth moves, great hair, and a clean knockout. Just another Tuesday!"`
- **Bruno Dominique:**
  1. `"Haha! You can't hit what you can't catch!"`
  2. `"That's the true spirit of Capoeira—pure joy and movement!"`
  3. `"Great match, my friend! The music never stops!"`
- **Claire Delacroix:**
  1. `"Elementary. Your next move was obvious from the start."`
  2. `"No trail goes cold when I'm on the hunt. OMEGA is next."`
  3. `"The evidence speaks for itself—case closed."`
- **Ousmane Sarra:**
  1. `"Hahaha! A great victory for my village!"`
  2. `"You fought with heart, my friend, but the Lion of Dakar stands tall!"`
  3. `"That's what real Laamb strength feels like!"`
- **Koa Henare:**
  1. `"Kia kaha! You fought with honor today, warrior."`
  2. `"The spirit of Aotearoa echoes across the world!"`
  3. `"May this battle make both of us stronger."`
- **Asher Frost:**
  1. `"Whoa, you were tough! Hey, how'd you learn to block like that?"`
  2. `"NYC street boxing takes the win! Who's next?"`
  3. `"Man, pro tournaments are way cooler than I thought!"`
- **OMEGA:**
  1. `"Pathetic. Humanity's limits are laid bare before me."`
  2. `"Resistance is a flaw—and I have corrected it."`
  3. `"All continents will bow to the Syndicate."`

---

## Slide 5: Post-Round Rule & Advanced Combat / Defensive Mechanics

### 5.1 Post-Round Loser Rule
- **Winner:** Plays their Victory Animation and one of their Victory Voice Dialogs.
- **Loser:** Has **no post-round animation and no voice line** after the round (remains defeated/downed).

### 5.2 Advanced Combat & Defensive Mechanics
- **Perfect Parry** *(Tap Block right before impact)*:
  - Negates **100% of damage** (including Beatdown attacks).
  - Freezes time for **0.2 seconds** with a **blue flash** visual effect.
  - Grants **+15% Beatdown Meter**.
- **Counter-Hit Bonus**:
  - Striking an opponent while they are winding up an attack (startup frames) triggers a `"COUNTER!"` popup.
  - Deals **+25% bonus damage** and causes extra hitstun for longer combos.
- **Wall Bounce & Ground Bounce**:
  - Heavy Attacks (`L`) and Beatdown LVL 2 (`I`) moves bounce opponents off the invisible arena edges or floor, allowing players to follow up with an extra hit or a Beatdown finisher.
- **Rage / Low-Health Aura** *(Under 25% HP / below `250 HP`)*:
  - When a fighter drops below `250 HP`, they gain a subtle glowing aura that boosts Beatdown Meter gain by **+50%** for dramatic comebacks.

---

## Slide 6: Announcer Callouts (Text & Synthesized Voice)

- **Voice Persona:** Loud, high-energy, Mexican-accented ("Mexican-ish") arcade ring announcer.
- **Callout Triggers:**
  - **Match Intro:** `"Challengers ready... STAGE SET!"`
  - **Round Start:** `"ROUND 1... FIGHT!"` / `"ROUND 2... FIGHT!"` / `"FINAL ROUND... FIGHT!"`
  - **Big Combos & Supers:** `"COMBO!"` *(5+ hits)* / `"BEATDOWN!"` / `"MAX OVERDRIVE!"`
  - **Round Endings:** `"K.O.!"` / `"BRUTAL K.O!"` / `"TIME OVER!"` / `"DRAW GAME!"`
  - **Match Winner:** `"[Character Name] WINS!"`

---

## Slide 7: Beatdown Moves, Controls & Battle HUD Layout

### 7.1 Beatdown Attacks (Super Arts) & Overdrive
- **Meter Generation:** Build your Beatdown Gauge up to `100%` by landing attacks, blocking, or taking damage. Meter **carries across rounds** up to the `200%` Overdrive cap.
- **Beatdown LVL 1 (`30%` Meter — `U`):** Fast combo extender or gap-closer to finish strings and push opponents back.
- **Beatdown LVL 2 (`60%` Meter — `I`):** High-damage launcher, armored counter, or teleport strike that sets up juggle combos or wall bounces.
- **Beatdown LVL 3 (`100%` Meter — `O`):** Cinematic full-meter Ultimate Beatdown with invincible startup, dramatic camera zoom, and a multi-hit finisher.
- **Overdrive Beatdown (`200%` Max Meter — `P`):** Once a fighter fills their Beatdown Gauge past `100%` all the way to `200%`, they unlock their secret Overdrive Beatdown. Pressing `P` spends the entire `200%` gauge to trigger an **unblockable, full-screen cinematic finisher** with a dramatic background blackout, character cut-in, and **`650` damage**.

### 7.2 Controls & Input Mapping
| Category | Key | Action |
|---|---|---|
| **Movement** | `W` | Jump |
| **Movement** | `A` | Move Left / Block (when holding back relative to opponent) |
| **Movement** | `S` | Crouch |
| **Movement** | `D` | Move Right / Block (when holding back relative to opponent) |
| **Normal Attacks** | `J` | Light Attack |
| **Normal Attacks** | `K` | Medium Attack |
| **Normal Attacks** | `L` | Heavy Attack |
| **Beatdown Attacks** | `U` | Beatdown LVL 1 (`30%` Meter) |
| **Beatdown Attacks** | `I` | Beatdown LVL 2 (`60%` Meter) |
| **Beatdown Attacks** | `O` | Beatdown LVL 3 (`100%` Meter) |
| **Overdrive Beatdown** | `P` | Overdrive Beatdown (`200%` Max Meter) |

### 7.3 In-Game Battle HUD Layout
| Screen Position | UI Elements |
|---|---|
| **Top Left** | Player 1 Name, Character Portrait, and Yellow-to-Red `1000 HP` Health Bar (drains **left to right**). |
| **Top Right** | Player 2 Name, Character Portrait, and Yellow-to-Red `1000 HP` Health Bar (drains **right to left**). |
| **Top Center** | Round Timer (`99` down to `0`) with Round Win Stars/Dots underneath for Best-of-3 tracking. |
| **Bottom Left & Right Corners** | Beatdown Gauge (`0%` to `200%`) segmented at:<br>• `30%` — **Blue**<br>• `60%` — **Gold**<br>• `100%` — **Flaming Red**<br>• `200%` — **Glowing Rainbow/White Overdrive aura** with `"MAX OVERDRIVE"` badge |
| **Center Screen Popups** | Bold arcade text announcements: `"ROUND 1"`, `"FIGHT!"`, `"COMBO!"`, `"BEATDOWN!"`, `"OVERDRIVE!"`, `"K.O.!"`, and `"YOU WIN"`. |

---

## Slide 8: 3D Maps / Stages

### Stage 1: Akira Ryuzaki — *Grandfather's Empty Cliffside Dojo* (Asia / Japan)
- **3D Map Layout:** A weathered, open-air wooden karate dojo perched high on a misty mountain ridge at golden sunset—the ancestral dojo where Akira's grandfather trained him before mysteriously vanishing. Features scarred tatami mats, a heavily worn wooden striking post, and an empty master's cushion sitting beneath a giant hand-brushed scroll reading `"NEVER STOP MOVING FORWARD."`
- **Character Connection & FX:** Resting beside the empty master's cushion are his grandfather's neatly folded black belt and a half-torn tournament invitation—the only clue left behind when he disappeared. Every punch and kick sends pink sakura petals swirling off the cliffside trees across the silent, wind-swept veranda.

### Stage 2: Ace Brooks — *Brooks Family Garage & 50s Block* (North America / USA)
- **3D Map Layout:** The exact neighborhood street outside Ace's family auto shop and his favorite 1950s hangout spot, the `"Starlight Chrome Diner."` Features a half-restored 1957 red-and-white convertible with its hood propped open, neon jukebox lights, and brick walls covered in local block-party flyers.
- **Character Connection & FX:** Ace's childhood friends and neighborhood shop regulars lean against the classic cars cheering him on—protecting the very block he entered the tournament to defend. Neon diner signs buzz and flicker in puddles with every Eskrima stick clash.

### Stage 3: Bruno Dominique — *Rio Sunset Roda & Street Carnival* (South America / Brazil)
- **3D Map Layout:** A vibrant, sun-drenched Rio de Janeiro hillside plaza and beachfront boardwalk overlooking Sugarloaf Mountain, transformed into a massive street *Roda* (Capoeira circle) decorated in yellow-and-green festival banners.
- **Character Connection & FX:** A live circle of Bruno's fellow capoeiristas and elders play traditional *berimbau* instruments, *atabaque* drums, and tambourines—speeding up the live music tempo as Bruno's combo counter rises while cheering kids mimic his flips on the sidelines.

### Stage 4: Claire Delacroix — *FICT (French Investigator Crime Team) HQ* (Europe / France)
- **3D Map Layout:** The high-security headquarters of the French Investigator Crime Team (`FICT`), set inside a renovated historic Parisian loft at midnight. Features tall arched rain-streaked windows overlooking the glowing Eiffel Tower, polished hardwood floors, glowing holographic evidence tables, and wall banners displaying the official `"FICT"` crest.
- **Character Connection & FX:** Across the back wall is FICT's massive illuminated investigation board covered in red string, suspect mugshots, and Omega (`Ω`) syndicate blueprints—the exact operation Claire leads to avenge her father. Rain lashes against the tall windows while fellow FICT agents monitor tracking screens in the background.

### Stage 5: Ousmane Sarra — *Village Square of Hope, Dakar* (Africa / Senegal)
- **3D Map Layout:** A sun-baked circular sand Laamb wrestling arena in the heart of Ousmane's home village in Senegal, surrounded by woven wooden fences, colorful hand-dyed banners, and ancient baobab trees under a blazing golden sky.
- **Character Connection & FX:** The entire village—elders, families, and children Ousmane vowed to protect from local crime—packs the sidelines pounding *sabar* drums and chanting his name (`"Lion of Dakar!"`). Every heavy slam sends clouds of golden sand and *gris-gris* talisman sparks into the air.

### Stage 6: Koa Henare — *Ancestral Marae & Geothermal Cliff* (Oceania / New Zealand)
- **3D Map Layout:** A sacred, mist-shrouded Māori meeting ground (*Marae*) overlooking steaming geothermal geysers and glowing volcanic fissures in Rotorua, framed by towering, intricately hand-carved wooden *pouwhenua* guardian statues.
- **Character Connection & FX:** Lit by roaring tribal fire braziers, the carved ancestors on the statues share the exact same *tā moko* patterns tattooed on Koa's shoulder. When Koa performs his Haka Beatdown, the ground fissures glow bright magma-orange and volcanic steam erupts behind him.

### Stage 7: Asher Frost — *Icehouse Rooftop Gym, Brooklyn* (Antarctica / NYC)
- **3D Map Layout:** A gritty, snow-covered Brooklyn apartment rooftop converted into a makeshift outdoor boxing ring with rusted chain-link fencing, steaming rooftop vents, and the glowing Manhattan skyline and Brooklyn Bridge across the icy river.
- **Character Connection & FX:** Built by Asher to remind him of his Antarctic birthplace while training in NYC—complete with frosted heavy bags, a chalkboard listing his `"Questions About Pro Fighting,"` and swirling snow flurries that whip into a mini-blizzard during his boxing combos.

### Stage 8: OMEGA — *The OMEGA Syndicate Throne & Augmentation Lab* (Final Boss Stage)
- **3D Map Layout:** The dark, towering inner sanctum of OMEGA's criminal empire—a black-and-crimson cybernetic command center suspended over a roaring red plasma reactor, featuring massive holographic world maps showing Syndicate takeover targets.
- **Character Connection & FX:** Lining the background walls are glowing cylindrical surgical pods and robotic assembly arms—the exact machines OMEGA used to replace his own body with cybernetics, alongside stolen dossier screens tracking Claire's father, Akira's missing grandfather, and the other fighters. Red lightning arcs across the glass floor as OMEGA's health drops.

---

## Slides 9–10: Akira Ryuzaki (Asia / Japan)

### Slide 9 — Character Profile & 3D Appearance
- **Region:** Asia / Japan | **Lives In:** Kyoto, Japan
- **Gender:** Male | **Age:** Around 30 years old
- **Martial Art:** Karate
- **Look & Physique:** Normal short black textured hair, light stubble, a small cheek scar, Japanese facial features, medium-high muscular build (athletic, not bodybuilder physique). Wears a sleeveless white with red-striped gi top over a black tank top, black cargo pants, a red martial arts belt, black fingerless gloves, and red-and-white high-top sneakers.
- **Story:** His grandfather won the 1st Continental Tournament and then disappeared from the world; Akira wants to find out his grandparent's whereabouts.
- **Personality:** Loves fighting, disciplined, determined, funny sometimes.
- **Likes:** Fighting, training, having fun, winning.
- **Hates:** Insects, taking training breaks, losing.

### Slide 10 — Akira Ryuzaki Attacks
- **Light (`J`):** Quick snap jab / low shin tap
- **Medium (`K`):** Straight reverse punch / sharp side kick
- **Heavy (`L`):** Overhand ridge-hand chop / spinning back heel kick
- **Beatdown LVL 1 (`30%` — `U`):** *Crimson Gale Barrage* — Fast 6-hit Karate punch-and-kick combo ending with a knockback palm strike.
- **Beatdown LVL 2 (`60%` — `I`):** *Twin Dragon Upper* — Launches opponent into the air with a rising knee and slams them down with an axe kick.
- **Beatdown LVL 3 (`100%` — `O`):** *Raging Dragon* — Blazing 12-hit martial arts flurry finishing with a sky-piercing uppercut wrapped in red spirit energy.
- **Overdrive Beatdown (`200%` — `P`):** *True Raging Dragon*
  - *Animation:* The screen flashes crimson as he tightens his headband and erupts into a blazing aura of red spirit flames. He dashes forward in a blur of afterimages, delivering a relentless 25-hit Karate barrage of palm strikes, spinning kicks, and elbow blows before launching the opponent into the stormy sky—leaping after them to slam them back into the earth with a massive, roaring dragon-shaped fist that shatters the arena floor.

---

## Slides 11–12: Ace Brooks (North America / USA)

### Slide 11 — Character Profile & 3D Appearance
- **Region:** North America / USA | **Lives In:** Washington, D.C.
- **Gender:** Male | **Age:** Around 25 years old
- **Martial Art:** Stick Fighting (Eskrima)
- **Look & Physique:** Classic North American facial features with a broad square jaw, sun-kissed skin, faint freckles, light stubble, wide easygoing grin, classic brown faded pompadour, medium-high muscular build (not bodybuilder physique). Wears a vintage red-white-and-blue American satin boxing/varsity jacket left open over a white ribbed tank top, distressed baggy blue denim cargo jeans with a classic red paisley bandana tied around his thigh, a leather utility belt, wrapped hand tape, and rugged tan work boots, wielding a pair of **scorpion-burned rattan Eskrima fighting sticks**.
- **Story:** In the tournament purely for the prize money because he wants to help his family.
- **Personality:** Jolly, always fun, never gets mad, chill.
- **Likes:** Fighting, chilling on the beach, swimming.
- **Hates:** Being mad.

### Slide 12 — Ace Brooks Attacks
- **Light (`J`):** Rapid diagonal stick flick / quick jab
- **Medium (`K`):** Cross-body twin-stick strike / mid-section front kick
- **Heavy (`L`):** Overhead two-handed stick slam / heavy brawler haymaker
- **Beatdown LVL 1 (`30%` — `U`):** *Eskrima Drumroll* — Dizzying 8-hit stick spin combo that pushes the opponent across the screen.
- **Beatdown LVL 2 (`60%` — `I`):** *Rockabilly Vault Smash* — Vaults off both sticks into a flying double knee, followed by a spinning overhead stick slam.
- **Beatdown LVL 3 (`100%` — `O`):** *50s Street Home Run* — 15-hit stick flurry before winding up both Eskrima sticks like a baseball bat for a screen-shaking home run launch.
- **Overdrive Beatdown (`200%` — `P`):** *Grand Slam Symphony*
  - *Animation:* He flips his hair back, smirks, and spins his twin Eskrima sticks at supersonic speed—whipping up a roaring neon-red whirlwind tornado that traps the opponent mid-air. He rides the wind currents in a blinding, rhythm-synced 20-hit stick drumroll from every direction before touching down, winding up both sticks like a baseball bat, and blasting the opponent across the screen in a slow-motion, spark-exploding home run impact frame.

---

## Slides 13–14: Bruno Dominique (South America / Brazil)

### Slide 13 — Character Profile & 3D Appearance
- **Region:** South America / Brazil | **Lives In:** Rio de Janeiro
- **Gender:** Male | **Age:** Around 20 years old
- **Martial Art:** Capoeira
- **Look & Physique:** Warm Afro-Brazilian facial features with a rich sun-bronzed complexion, bright dark eyes, big energetic smile, natural fluffy uncombed black afro, lean agile medium-high muscular build (not bodybuilder physique). Wears an unbuttoned breezy yellow-and-green Brazilian patterned beach shirt over a fitted white ribbed tank top, loose white traditional Capoeira *abadá* cargo trousers cinched at the waist with a braided green-and-yellow *corda* rope belt, a beaded wooden necklace, wrapped ankle tape, and blue Brazilian rubber flip-flop slippers.
- **Story:** In the tournament to spread his martial art (Capoeira) across the world.
- **Personality:** Jolly, always fun, never gets mad, chill.
- **Likes:** Fighting, chilling on the beach, swimming.
- **Hates:** Losing.

### Slide 14 — Bruno Dominique Attacks
- **Light (`J`):** Low ankle sweep tap / quick standing slap
- **Medium (`K`):** *Armada* spinning outside crescent kick / cartwheel elbow
- **Heavy (`L`):** *Meia Lua de Compasso* hands-on-ground spinning heel kick / inverted dropkick
- **Beatdown LVL 1 (`30%` — `U`):** *Ginga Spin Flurry* — Chains three low-to-high spinning Capoeira kicks together in a fast rhythmic blur.
- **Beatdown LVL 2 (`60%` — `I`):** *Helicopter Ascent* — Flips onto one hand and spins upward like a helicopter, carrying opponent into the air before spiking them down.
- **Beatdown LVL 3 (`100%` — `O`):** *Carnival Vortex* — Dances around the opponent with acrobatic flips and rapid kicks from every angle, finishing with a soaring inverted bicycle kick.
- **Overdrive Beatdown (`200%` — `P`):** *Solar Eclipsal Combo*
  - *Animation:* A golden solar eclipse darkens the sky as he drops into a low Ginga stance surrounded by swirling green-and-gold rhythm waves. Moving like pure lightning, he flips and spins around the opponent in a 360-degree blur of upside-down helicopter kicks, sweeps, and aerial cartwheels before soaring high above the eclipsed sun—coming down with a blazing, meteoric double-heel axe kick that erupts in a golden shockwave.

---

## Slides 15–16: Claire Delacroix (Europe / France)

### Slide 15 — Character Profile & 3D Appearance
- **Region:** Europe / France | **Lives In:** Paris
- **Gender:** Female | **Age:** Around 24–26 years old
- **Martial Art:** Fencing *(Weapon Rule: Uses a small, dull/non-sharp fencing sword per tournament rules)*
- **Look & Physique:** Refined French facial features with fair porcelain skin, sharp green eyes, light freckles, serious focused expression, tied-back ginger hair with loose face-framing strands, slim agile athletic physique. Wears a long, double-breasted beige detective trench coat buttoned and belted closed over a fitted black turtleneck, dark navy tailored trousers, black leather ankle boots, sleek dark sunglasses, black leather gloves, and a classic royal blue Parisian wool beret tilted over her hair. Wields a **small, short, compact steel fencing foil that is completely dull and not sharp** (blunt tip and unsharpened blade per tournament regulations).
- **Story:** A detective investigating OMEGA who discovered that OMEGA is the anonymous prime suspect in her father's murder case years ago; she now fights with her fencing experience to battle OMEGA and take revenge.
- **Personality:** Serious, does not get distracted, determined for her goal.
- **Likes:** Fencing, winning, solving cases, her job as a detective.
- **Hates:** Losing, unsolved cases, OMEGA, crime.

### Slide 16 — Claire Delacroix Attacks
- **Light (`J`):** Lightning-fast foil wrist flick / quick boot tap
- **Medium (`K`):** Long-range mid lunge / pommel strike
- **Heavy (`L`):** Deep piercing *flèche* thrust / sweeping upward foil slash
- **Beatdown LVL 1 (`30%` — `U`):** *Triple Thrust Trouble* — Darts forward with three ultra-fast, pinpoint rapier thrusts that pierce guards.
- **Beatdown LVL 2 (`60%` — `I`):** *Detective's Cross Final* — Parries or lunges into a precise 7-hit fencing combo targeting weak points, ending with a spinning slash.
- **Beatdown LVL 3 (`100%` — `O`):** *Tactical Observation* — Adjusts her dark sunglasses, dashes through the opponent in a blinding flash of silver rapier slashes, and turns her back as they collapse.
- **Overdrive Beatdown (`200%` — `P`):** *Final Verdict: Case Closed*
  - *Animation:* The entire arena freezes into stark noir black-and-white as she adjusts her dark sunglasses, revealing a sharp silver glint in her eyes. Moving faster than the eye can track, she leaves behind razor-sharp silver slash trails as she pierces the opponent 20 times from every angle in a silent, geometric fencing symphony—sheathing her foil and turning her back as she snaps her fingers, shattering the monochrome screen in a massive burst of silver light.

---

## Slides 17–18: Ousmane Sarra (Africa / Senegal)

### Slide 17 — Character Profile & 3D Appearance
- **Region:** Africa / Senegal | **Lives In:** Dakar, Senegal
- **Gender:** Male | **Age:** Around 30–34 years old
- **Martial Art:** Laamb (Senegalese Wrestling)
- **Look & Physique:** Rich West African Senegalese facial features with deep dark skin, high cheekbones, light goatee stubble, big warm joyful grin, clean tapered black crop-top haircut featuring crisp shaved temple designs, powerful broad-shouldered medium-high muscular wrestler physique. Wears an embroidered royal blue and gold Senegalese *boubou*-inspired sleeveless vest left open over a fitted black street tank top, baggy *Bogolan* mudcloth-patterned cargo shorts tied at the waist with a vibrant woven sash, layered beaded cowrie-shell and leather *gris-gris* talisman necklaces and armbands, wrapped white hand tape with leather wrist guards, and rugged dark high-top athletic sneakers.
- **Story:** Fights in the 2nd Continental Tournament to gain training through real combat and to rid his village of crime.
- **Personality:** Goes with the flow, jolly, funny, very happy.
- **Likes:** His martial art, his village, being happy.
- **Hates:** Crimes done in his village.

### Slide 18 — Ousmane Sarra Attacks
- **Light (`J`):** Heavy open-palm slap / quick inside leg trip
- **Medium (`K`):** Forearm smash / clubbing double-hand strike
- **Heavy (`L`):** Charging shoulder tackle / massive overhead belly-to-belly toss
- **Beatdown LVL 1 (`30%` — `U`):** *Gri-Gri Lariat* — Charges forward with super armor and delivers a thunderous spinning clothesline.
- **Beatdown LVL 2 (`60%` — `I`):** *Suplex Rush* — Grabs opponent by the waist, slams them with a German suplex, and follows up with an earthquake ground stomp.
- **Beatdown LVL 3 (`100%` — `O`):** *Pride of the Village* — Laughs heartily, lifts opponent high overhead, slams them down twice, and finishes with a leaping sky-high Laamb takedown slam.
- **Overdrive Beatdown (`200%` — `P`):** *Spirit of the Ancestors*
  - *Animation:* He stomps the earth with a booming war laugh as he ignites with radiant golden savanna energy, manifesting the towering spectral silhouette of a roaring lion behind him. He charges through all attacks, hoists the opponent high overhead, and leaps straight into the stratosphere—spinning like a golden comet on the descent before slamming them into the ground with a colossal, crater-forming Laamb takedown.

---

## Slides 19–20: Koa Henare (Oceania / New Zealand)

### Slide 19 — Character Profile & 3D Appearance
- **Region:** Oceania / New Zealand | **Lives In:** Auckland, New Zealand
- **Gender:** Male | **Age:** Around 30 years old
- **Martial Art:** Mau Rākau
- **Look & Physique:** Strong Māori facial features with warm olive-brown skin, broad friendly smile, light stubble, traditional *tā moko* geometric tattoos on his right shoulder and forearm, thick dark brown textured quiff haircut with clean tapered sides, strong athletic medium-high muscular physique. Wears a sleeveless black streetwear hoodie vest left open over a fitted charcoal athletic tank top, a traditional woven black-and-tan flax *piupiu* skirt layered over baggy black street cargo shorts, a hand-carved greenstone *pounamu hei-tiki* necklace, wrapped black hand tape, and rugged black-and-white streetwear sneakers, wielding a **traditional carved wooden *taiaha* long staff adorned with red feathers**.
- **Story:** Fights in the 2nd Continental Tournament so he can spread his country's culture.
- **Personality:** Goes with the flow, jolly, funny, very happy.
- **Likes:** His martial art, his family, being happy.
- **Hates:** OMEGA.

### Slide 20 — Koa Henare Attacks
- **Light (`J`):** Quick butt-end staff jab / fast low shin tap
- **Medium (`K`):** Sweeping mid-range *taiaha* staff swing / front push kick
- **Heavy (`L`):** Two-handed overhead staff smash / long-range spear thrust
- **Beatdown LVL 1 (`30%` — `U`):** *5-Point Domination* — Unleashes a rapid 5-hit spear-thrust combo with his carved wooden staff that keeps foes pinned back.
- **Beatdown LVL 2 (`60%` — `I`):** *Haka Earthbreaker* — Leaps into the air and slams the *taiaha* straight down, creating a shockwave that launches opponent for an aerial staff spike.
- **Beatdown LVL 3 (`100%` — `O`):** *The 12 Spirits of Io* — Performs a fierce *Pūkana* war expression, unleashes a thunderous 12-hit Mau Rākau staff combo, and finishes with a giant shockwave thrust.
- **Overdrive Beatdown (`200%` — `P`):** *Wrath of Tūmatauenga*
  - *Animation:* He plants his *taiaha* staff and unleashes a thunderous Haka war chant and *Pūkana* glare that cracks the ground beneath him with glowing volcanic magma. He blitzes the opponent in a ferocious 20-hit Mau Rākau staff flurry—spinning, sweeping, and vaulting with tribal fire trails—before planting his feet, channeling a roaring wave of ancestral spirit energy down his carved spear, and blasting them away with an earth-shaking thrust.

---

## Slides 21–22: Asher Frost (Antarctica / NYC)

### Slide 21 — Character Profile & 3D Appearance
- **Region:** Antarctica | **Lives In:** New York City *(because Antarctica is cold and freezing)*
- **Gender:** Male | **Age:** Around 20 years old
- **Martial Art:** Boxing
- **Look & Physique:** Sharp youthful facial features with pale, rosy cold-weathered skin, bright icy-blue eyes, curious eager expression, long wavy dark brown hair flowing out from underneath a beanie past his shoulders, lean agile medium-high muscular boxer physique. Wears an unzipped sleeveless navy-and-white polar expedition puffer vest with a faux-fur collar over a fitted grey thermal compression top, baggy ice-blue and white satin boxing trunks layered over black athletic compression leggings, a thick frost-blue ribbed knit beanie, white-and-ice-blue laced leather boxing gloves, and high-top white-and-blue boxing sneakers.
- **Story:** Born in Antarctica, lived there for 4 years before moving to New York where he fought in the streets and gained experience; now fights in the 2nd Continental Tournament to experience fighting professionally.
- **Personality:** Curious, fond of fighting, always asking questions.
- **Likes:** Himself, fighting.
- **Hates:** Nothing.

### Slide 22 — Asher Frost Attacks
- **Light (`J`):** Crisp left jab / quick body tap
- **Medium (`K`):** Sharp right cross / lead left hook
- **Heavy (`L`):** Crushing overhand right / rising gazelle uppercut
- **Beatdown LVL 1 (`30%` — `U`):** *Blizzard Combination* — Fast 6-hit left-right jab and hook barrage that corners the opponent.
- **Beatdown LVL 2 (`60%` — `I`):** *Frostbite Anchor* — Lands a heavy, stunning body shot that leaves the opponent open for a soaring uppercut.
- **Beatdown LVL 3 (`100%` — `O`):** *Absolute Zero Rush* — Weaves forward in a blinding Dempsey-Roll barrage of hooks and uppercuts surrounded by icy wind trails, ending with a knockout straight right.
- **Overdrive Beatdown (`200%` — `P`):** *Sub-Zero Extinction*
  - *Animation:* He pulls his beanie low as his breath turns to mist and a howling blizzard engulfs the arena, coating his blue boxing gloves in jagged frost. Weaving forward in an untouchable, high-speed Dempsey-Roll blur, he unleashes an unstoppable 30-punch hurricane of body hooks, heavy torso shots, and rising uppercuts that freeze the air with every impact—halting time for a split second before delivering a glacial, screen-shattering straight right cross.

---

## Slides 23–24: OMEGA (Villain / Unknown Country)

### Slide 23 — Character Profile & 3D Appearance
- **Region:** Unknown Country *(Main Villain & Final Boss)* | **Lives In:** UNKNOWN
- **Gender:** Male | **Age:** Around 35–40 years old
- **Martial Art:** Mixed Arts
- **Look & Physique:** Sharp, intimidating facial features with pale skin, intense dark narrowed eyes, cold power-hungry smirk, sleek gunmetal cybernetic implants framing his cheekbones, lower jawline, and chin; imposing broad-shouldered medium-high muscular physique. Wears a tailored, double-breasted black-and-crimson syndicate leader trench coat with a high collar, a crimson waist sash, a silver medal pin, and a prominent silver-and-crimson Omega (`Ω`) emblem across the chest, paired with tailored black dress trousers, heavy black-and-gunmetal cybernetic gauntlets and armored cybernetic boots with glowing crimson energy accents, and a sleek metallic cybernetic fedora hat with glowing crimson trim and a small Omega pin on the band.
- **Story:** Realizing that human flesh has limits, OMEGA augmented his body with advanced cybernetics and formed a shadowy syndicate to dominate the world, entering the tournament to test his power and crush anyone who stands in his way.
- **Personality:** Source slide lists *"Curious, Fond of fighting, Always asking questions"* *(Note for AI: Voice lines, story, and visual design establish him as cold, ruthless, authoritarian, and power-obsessed).*
- **Likes:** Power, being strong.
- **Hates:** Everything.

### Slide 24 — OMEGA Attacks
- **Light (`J`):** Hydraulic cyber-jab / sharp low shin kick
- **Medium (`K`):** Armored elbow strike / spinning roundhouse kick
- **Heavy (`L`):** Crimson-charged cyber-gauntlet haymaker / crushing axe kick
- **Beatdown LVL 1 (`30%` — `U`):** *Crimson Shockwave* — Slams his cybernetic gauntlets together to unleash a multi-hit wave of jagged red electricity across the floor.
- **Beatdown LVL 2 (`60%` — `I`):** *Syndicate Ambush* — Teleports behind opponent in red static, delivering a double cyber-palm strike that blasts them into the wall.
- **Beatdown LVL 3 (`100%` — `O`):** *OMEGA Extinction* — Overloads his cybernetic boots, gauntlets, and facial implants with red lightning, blitzing opponent with a high-speed 15-hit Mixed Arts combo before finishing with a massive crimson energy blast.
- **Overdrive Beatdown (`200%` — `P`):** *Apocalypse Protocol*
  - *Animation:* He adjusts the brim of his cybernetic fedora as his facial implants, gauntlets, and armored boots overload with crackling crimson lightning, turning the sky blood-red. He teleports through red static in a brutal 25-hit Mixed Arts assault—striking from every blind spot with supersonic punches and kicks—before launching the opponent into the air, crossing his cyber-gauntlets, and unleashing a colossal, sky-piercing crimson Omega (`Ω`) energy beam.
