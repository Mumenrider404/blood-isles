# Ashwyrms (race-wyrm branch)

Elder drakes made of basalt and magma who wear raw gold as trophies. The spec is section 2.1 of
`new-races-proposal-gemini.md`, with the Vault of Ash fix from section 5 applied. All numbers use S = 400.

## What was built

| Piece | Where |
|---|---|
| Rules: race, passive, Lord ult, 5 warriors, tower, signature building, 3 Lord paths, bot behaviour | `core.js` (`/* === RACE: wyrm === */`, `/* === ASC: wyrm === */` and lines marked `RACE: wyrm`) |
| Thai text for every new string | `lang-th.js` |
| Low-poly models: Lord, 5 warriors, Vault of Ash, Obsidian Fang Spire | `models.js` (wyrm block) |
| Ult VFX, path VFX (pick, top, ult), small rules effects, lingering lava | `ascfx-wyrm.js` (new, loaded after `ascfx-b.js`) |
| Size, voice, cinematic look, portrait framing, UI hint and shop title, rules entry | `scene.js`, `cut.js`, `ui.js`, `index.html` |
| Tests | `research/ascendancy-poc-tests/race_wyrm.js` (122 checks) |
| Contact sheets | `research/race-wyrm-sheets/` |

### Passive: Dragon Hoard
At the start of your turn the game counts your gold: every 250 gold (up to 750, so 3 steps) gives the Lord and the
warriors +10% damage and +150 armor until your next turn. The count is a snapshot, so spending gold during the turn
does not remove the bonus. Standing in enemy molten ground, or being sundered, sets armor to 0.

### Lord ult: Cataclysm Breath
Pick a tile within 5. That tile and the 6 around it take 16 x S x ult tier. The Lord then lands on the nearest free
tile, and towers in reach of the landing tile fire at her. The 7 tiles stay molten for 2 rounds: an enemy that starts
its turn there burns for 4 x S x tier and has 0 armor while it stands there. The bot fires only when it hits at least
2,400 total and the landing tile is not too dangerous.

### Warriors and buildings (base numbers; the shared TIER table scales them by phase)

| Unit | Cost | Life | Damage | Reach | Extra |
|---|---|---|---|---|---|
| Hearthkeeper Priest (Support) | 220 | 7,600 | 1,600 | 2 | Ember aura heals allies within 2 (4 x S x tier) and gives them +300 armor |
| Pyre Wyvern (Mid) | 340 | 6,800 | 2,800 | 3 | Flies. Sunder: its target takes +20% from the Wyvern's side for 2 turns and loses Hoard/zone armor |
| Ashscale Lancer (Carry) | 440 | 5,600 | 4,000 | 4 | Pierce: the tile behind the target takes 75% |
| Magma Drake (Tank) | 460 | 32,800 | 3,200 | 1 | 400 armor. Slag: melee attackers within 2 take 2 x S x tier back |
| Cinder Wyvernling (Jungle) | 140 | 4,000 | 2,000 | 1 | Walks 2x. Plunder: +60 gold for a creep kill or a chest |
| Vault of Ash (signature) | 500 | 32,000 | - | - | Stores 50 tribute gold per hit your units land (cap 500), counted in the Hoard. Heat: 3 x S to enemy warriors and Lords within 3 each turn |
| Obsidian Fang Spire (tower) | 250 | 28,000 | 1,800 | 3 | The shared tower with a race crown |

### Numbers by phase

| | Early (rounds 1-7) | Mid (8-15) | Late (16+) |
|---|---|---|---|
| Lord life | 44,000 | 60,000 | 76,000 |
| Cataclysm Breath per tile | 6,400 | 9,280 | 12,160 |
| Molten burn per turn | 1,600 | 2,320 | 3,040 |
| Lancer damage multiplier | x0.9 | x1.45 | x2 |
| Magma Drake life multiplier | x1 | x1.5 | x1.95 |

### Lord paths (round 8)

- **W1 Worldburner (Siege/Tank):** Lord life x1.15, tower and Nexus damage to her x0.8. Ult "Siege Melt": the molten zone
  also burns enemy towers and the Nexus (5 x S x tier, Nexus at half). Towers standing in her melt zone hit her units for
  25% less. Capstone, Caldera Heart: at a full Hoard her hits deal x1.4.
- **W2 Red Talons (Carry/Assassin):** ult reach 7, Lord crits 35% of the time. Ult "Divebomb": one enemy within 7 takes
  25 x S x tier (10,000 / 14,500 / 19,000), she lands beside it, keeps her attack, and only those 2 tiles turn molten.
  Capstone, Blood Price: each kill gives +150 gold and heals 3,200.
- **W3 Hoard Patriarch (Support/Control):** the Hoard goes to 4 steps. Aegis: at the start of the turn warriors within 2
  get a 5 x S x tier shield. Ult "Cinder Sanctuary": the breath as usual, and the molten zone heals allies standing in it
  (6 x S x tier, Lord through the healing cap) and gives +300 armor. Capstone, Golden Tribute: once a round, a warrior
  within 3 that would die is ransomed for 150 gold and keeps 30% life.

## Departures from the spec, and why

1. **Vault of Ash gives tribute, not interest.** Section 5 of the spec flags that interest on held gold stacks with the
   Hoard into a snowball. Following its fix, the Vault stores 50 gold per hit (cap 500) that counts toward the Hoard. The
   bot keeps a reserve of 250 gold early and 500 from round 8, unless its Lord is under 40% life.
2. **Cinder Sanctuary gives +300 armor instead of +1 walk.** `speed()` has no CLS hook, and adding one would touch shared
   movement code.
3. **Siege Melt tower weakening only applies to shots at wyrm units** (a `takeMul` hook), not to every shot the tower makes.
4. **Divebomb hits only the target.** The spec text was unclear; one target keeps it an assassin tool and not a second
   area ult.
5. **Vault heat skips structures.** Otherwise it chips towers every turn with no counterplay.
6. **Sunder +20% applies only to damage from the sundering player's side**, so it does not help third parties in a
   4-player game.

## New shared hooks (smallest possible, all marked)

- `core.js hurt()`: a new generic CLS hook `save` (`clsHook(v.o, 'save', v, by)`), called before `kill()`. It does not
  run for doom crits, the Curse or self-damage. Only Golden Tribute uses it.
- `core.js` inline calls: `wyTurn(me)` in `begin()`, `wyDmg` in `weapons()`, `wyArm` in `armor()`, `wyPierce` / `wyMul` /
  `wyAtk` in `attack()`, plunder in the chest pick-up in `move()`, `wySpots` in `ultSpots()`, zone hits and `wyBreath` in
  `ultGo()`, `wyAim` in the bot ult chain, `wyKeep` in the bot buy filter.
- `models.js M.make`: the team-colour regex `/^[zfy](lord|_)/` becomes `/^[zfyw](lord|_)/`.
- `scene.js`: `Object.assign(SIZE, ...)` and `Object.assign(VO, ...)` on their own lines; the portrait bust map gains
  `wyrm`; a generic `V3.raceFx[e.k]` dispatch for `fx` events (race modules can register small rules effects).
- `cut.js`: `LOOK.wlord` and `acts.wlord` on their own lines.
- `ui.js`: `wlord` ult hint and `wyrm` shop title appended to the inline maps.
- `index.html`: the `ascfx-wyrm.js` script tag after `ascfx-b.js`, and a rules `<li>`.
- `research/ascendancy-poc-tests/fx.js`: the fixed "21 paths" check is now "3 paths per race".

## Tests

- `race_wyrm.js`: 122 ok, 0 failed (data, Lord life per phase, Hoard steps, damage and armor, the ult per phase, molten
  burn and expiry, landing and tower tripwire, every warrior mechanic, Vault tribute, cap, heat and loss, all three paths
  and capstones, bot reserve and aim, a 4-bot game to round 18).
- Existing suites: asc 75, asc_e1 136, asc_e2 197, asc_e3 124, fx 10, all ok. Thai th2: 266 ok, 1 failed. That one
  failure ("Ascension (Humans, Demons and Fairies in this build)...") also fails on the base branch.

## Bot-only simulations (stats only, no rebalancing)

Four bot seats, wyrm plus 3 random other races, the wyrm seat rotating through all 4 seats.

| Run | Games | Wyrm wins | Per seat (wins/games) | Median length | Max | Errors | Stalls |
|---|---|---|---|---|---|---|---|
| Bot picks the path | 97 | 23 (24%) | 0: 7/26, 1: 4/24, 2: 6/24, 3: 6/23 | 31 rounds | 43 | 0 | 0 |
| Path forced, 10 games each | 30 | 8 (27%) | 0: 2/8, 1: 2/8, 2: 2/8, 3: 2/6 | 35.5 rounds | 42 | 0 | 0 |

By path, bot-picked: Hoard Patriarch 13/39, Red Talons 8/28, Worldburner 2/30. Forced: Worldburner 1/10, Red Talons 4/10,
Hoard Patriarch 3/10. Worldburner is weak (7% over 40 games). It is not 0%, so it is left as it is for playtesting.

Every mechanic fired: 798 ults in the bot-picked run, 175 Divebombs, 1,032 molten-burn ticks, 150 Golden Tribute saves,
and 88 of 97 games filled the Vault to 500. The Hoard snapshot was at 3 steps in most turns: the histogram for 0/1/2/3/4
steps is 34 / 433 / 405 / 1,114 / 568.

## Browser check

Headless Chrome on a local server, with the cache off.
- Look pass: race picker, every model in play, Cataclysm Breath through `V3.play`, lingering lava, and pick / top / ult
  for all three paths. The only console error was a favicon 404.
- Bot game from round 7 to round 19 (wyrm, human, fish, mage), 204 s: wyrm picked Red Talons and fired 3 ults. No game
  errors, only the favicon 404.
- Contact sheets: `research/race-wyrm-sheets/wyrm-models.jpg`, `wyrm-ult.jpg`, `wyrm-paths.jpg`, `wyrm-botgame.jpg`.
  The ult and path sheets were taken before the last model fix (solid wing membranes, leaner body); `wyrm-models.jpg`
  shows the fixed models.

Visual fixes made after the first pass: the wing membranes were separate spikes, so the panels are now wider and
overlap; the Lord's body was too round; the wingspan made the Lord tiny on the race picker (the stage scales by width);
the Lord portrait cut off the head; the Lancer had stick legs and no tail.

## Gemini review

`agy` with `gemini-4-carbon-high` returned 429 (quota reached, resets in about 2.5 hours). There was no review, so no
change on this branch came from Gemini. The read-only prompt is ready to run again.

## Open issues

- Worldburner wins little in bot games (2/30 and 1/10). This may be bot play (`wyAim 'melt'` and late march) rather than
  numbers. Look at it in playtests.
- With 8 races the race-picker stage puts the eighth Lord at the right edge of the screen. The stage layout is shared
  code and was not changed.
- The spawn burst colour map in `scene.js` has no wyrm entry, so wyrm units use the default red-orange. This looks right.
- The wyrm units use existing voice sets (baron, banshee, gargoyle, man, wolf). There are no new sounds.
- Divebomb and Cinder Sanctuary VFX reuse the breath show with a different tint. Their own beats are small (a talon rake
  on the target, gold pillars on allies).
