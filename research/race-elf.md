# Eclipse Elves (`rc: 'elf'`) — build notes

Branch `race-elf`, built from spec section 2.2 of `research/new-races-proposal-gemini.md`.
Not rebalanced: the numbers follow the spec. The owner playtests first.

## What is built

- **Rules (core.js).** Everything sits in `/* === RACE: elf === */` blocks. Small hooks in shared functions are each marked `RACE: elf`.
  - `RACE.elf` with the passive Deadeye Grace.
  - `KIND`: five warriors (`e_sup`, `e_mid`, `e_carry`, `e_tank`, `e_jung`), the Hearttree `b_grove` and the tower `b_tw_e`.
  - Lord `elord` (Eclipse Sovereign) with the ult Umbral Eclipse (`ULT`, `ultSpots`, `ultGo`), and `TIER.k.elord`.
  - Bot logic: when to cast the ult (`eUltBot`) and the post-attack kite step (`eKiteBot`).
  - Three Lord paths in `CLS`: `e_siege` Witherbark Warden, `e_assassin` Umbral Glaivemaster, `e_support` Eclipse Hierophant.
- **Lists.** The race is added to every race list: `SKIN`, `ULTK`, the shop title, ult hints, panel tags and the rules list in `index.html`.
- **Models (models.js).** Low-poly procedural models: a blindfolded Lord with a black-sun halo and a crescent glaive, the five warriors (the panther included), the Hearttree with a violet canopy, and the Blackwood Sentinel tower. Team colour applies to them. Each model also has a size, voice, blow style and cut-in look in scene.js and cut.js.
- **VFX (ascfx-elf.js, loaded after ascfx-b.js).**
  - `V3.ultX.elord` plays in three beats: a black sun over the Lord, then silver arrow rain over the circle, then thorns under each hit while the dome rises.
  - Lingering domes come from `G.edome`. They are tinted by path and have a dark shade on the floor.
  - Thorn rings show on rooted units.
  - `V3.ascFx` has pick, top and ult entries for all three paths.
- **Text.** English in core.js, ui.js and index.html. Thai in lang-th.js for every new string: race, units, ult, paths, hints, floats (Snared, Hamstrung, Halted) and panel tags.

## Numbers (early / mid / late)

| Item | Early | Mid | Late |
|---|---:|---:|---:|
| Lord life | 36,000 | 50,400 | 64,800 |
| Lord blow (range 2) | 3,600 | 5,040 | 6,480 |
| Deadeye Grace bonus | +600 | +840 | +1,080 |
| Umbral Eclipse damage (range 6, dome radius 2, 2 rounds, roots 1 turn) | 4,800 | 6,960 | 9,120 |
| Halberd Zone (Glaiveguard) | 1,200 | 1,680 | 2,160 |
| Glaiveguard life | 23,200 | 34,800 | 45,240 |
| Moonbow blow | 3,240 | 5,220 | 7,200 |
| Warden Lord life | — | 60,480 | 77,760 |
| Rootcrusher on towers / Nexus (x tier) | 7,200 | | |
| Sanctuary of Dusk heal (x tier) | 4,400 | 6,380 | 8,360 |
| Moonveil Aura heal per turn (x tier) | 1,600 | | |

Unit costs, life and ranges follow the spec table: Veil Cantor 200g, Bloodthorn Weaver 300g, Moonbow Stalker 420g, Glaiveguard 360g, Dusk Panther 120g, Hearttree 500g/40f/60e, tower hp 22,000.

## Departures from the spec and why

1. **Halberd Zone stops the walk where the enemy enters the zone.** The spec says the first enemy each turn to step next to the Glaiveguard is hit and stops. The rule does exactly that, once per Glaiveguard per turn. The enemy is not pulled anywhere; it just stops on that tile (`mv = 99`). This is the simplest form that works with `move()`.
2. **Sylvan Chorus does not stack.** Two Veil Cantors heal a unit once, not twice. This avoids heal stacking with many supports.
3. **The Sanctuary of Dusk heal on the Lord goes through `healCls`.** That means it counts toward the shared path-heal cap (4,000 a round), like every other path heal on a Lord.
4. **Rootcrusher turns off a tower's tripwire for every walker in the dome,** not only for elves. This is simpler to read on the board.
5. **Shadowstep Ambush picks the landing tile for the player.** It chooses the safest free tile in the dome (fewest enemies next to it). The ult flow takes only one target tile, and a second click would need new UI.
6. **The dome veil protects units only.** Enemies outside the dome cannot target units inside from more than 2 tiles away. Towers and the Nexus inside the dome can still be targeted. Without this, the veil would make an elf Nexus inside a dome immune to attack from range.
7. **The ult root ignores Bramble Snare immunity.** The immunity only stops the Weaver's snare from re-rooting the same unit.
8. **The Deadeye flat bonus is added to the blow before crit and spread,** so a crit multiplies it too.
9. **The elf root float says "Snared" (Thai ถูกตรึงราก).** The game already uses "Rooted" for a fairy effect with a different meaning ("takes root"), and its Thai text already exists.
10. **Lunar Perforation** is built as a crit-chance upgrade to 50% (applied as an expected-value factor in `hitMul`) plus the target's armor added back. This fits the existing hook shape.

## New shared hooks (smallest possible, each marked `RACE: elf`)

- `begin()`: `eBegin(me)` after the per-unit loop. It turns pending roots and hamstrings into active ones, ticks the domes and runs the Chorus heal.
- `speed()`: `KIND[u.k].walk || eWalk(u, ...)`. Covers root (0), Chorus haste +1, hamstring and enemy Hearttree slow, with a minimum of 1.
- `weapons()`: range `+ eReach(u)` (Glaivemaster +1 on the Lord).
- target filter: `&& !eVeil(u, v)`.
- `attack()`: crit `|| eSure(u, v)`; damage `(w.d + eGrace(u, v)) * ...`; `eAfterAtk(u, v)` before return (snare, hamstring, post-attack step).
- `move()`: `eZone(u, path); if (!G.U.includes(u)) return true;` (Halberd Zone).
- tripwire: `&& !eHush(b)`.
- `ultSpots` / `ultGo`: an `elord` branch, then `eclipse(u, k, hits)` after `ultCast`.
- `botStep()`: `eUltBot` when choosing the ult target, and `eKiteBot` for a unit with a pending post-attack step.
- `research/ascendancy-poc-tests/fx.js`: the path-count checks now use `Object.keys(RACE).length * 3` instead of a fixed 21, so they keep working as races are added.

## Tests

- `research/ascendancy-poc-tests/race_elf.js`: 117 ok, 0 failed. It covers data, numbers per phase, Deadeye, the step, ult damage, roots, dome expiry, veil, towers, snare and immunity, Twin-Crescent, Hamstring, Chorus, Halberd, Hearttree, all three paths, bots and a full 4-bot game. It uses a seeded PRNG and passes on 10 seeds.
- `research/ascendancy-poc-tests/race_elf_th.js`: 64 ok, 0 failed.
- Existing tests: asc 75/0, asc_e1 136/0, asc_e2 197/0, asc_e3 124/0, fx 10/0.
- Thai th2: 266 ok, 1 failed. The one failure was already there on the base commit 30f604b (an old "Ascension (Humans, Demons and Fairies in this build)" string).

## Sims (bot-only, 4 seats, elf + 3 random other races, jsc)

Rules snapshot: the final core.js rules (the later commits only change visuals). 189 games in all.

- **Ascendancy on, 149 games** (100 with paths forced at random, 49 with bot-picked paths):
  - 0 errors, 0 stalls, 0 games hit the 60-round cap. Median length 35 rounds, max 48.
  - Win rate by race (fair share is 25%): elf 57.0% (n=149), human 20.5%, mage 18.8%, beast 15.0%, fish 14.3%, demon 13.6%, dino 9.8%, fairy 2.2%.
  - Elf win rate by seat: seat 0 57%, seat 1 59%, seat 2 58%, seat 3 52%.
  - Elf win rate by path: Witherbark Warden 43.1% (n=51), Umbral Glaivemaster 67.3% (n=49), Eclipse Hierophant 62.5% (n=48).
- **Ascendancy off, 40 games:** 0 errors, 0 stalls. Median 33.5 rounds, max 42. Elf 57.5%, mage 31.6%.
- **Mechanics fire** (per game, from a 5-game counting run): about 3-17 elf ults, 10-107 roots, 92-311 post-attack steps, 0-14 Halberd halts, 52-246 Deadeye bonus hits, up to 5 domes at once. Every game builds the Hearttree.
- In older baselines without elves, fairy was already weak (6-13%).

## Browser check

- Headless Chrome via CDP on a local `http.server`, cache disabled.
  - Look pass: race picker, army, Lord, each unit, buildings, the ult (with lingering dome) and pick/top/ult for each path.
  - Bot pass: a 4-bot game (elf, human, fish, mage) run from round 7 to round 19. In it the elf took Umbral Glaivemaster, cast 3 ults and played 5 path VFX.
- Console errors: none from the game. The only error is a 404 for `/favicon.ico`, which every branch has.
- Contact sheets: `research/race-elf-sheets/` (0 picker, 1 Lord/units/buildings, 2 Umbral Eclipse, 3 paths, 4 bot game).
- Fixed after self-review:
  - The black sun used the square floor plane and showed as a black box. It now uses a circle.
  - Domes were just a white rim over lava. They now have a path-tinted rim and a dark floor shade.
  - The Hearttree read as a bare stick from the board camera. It now has a violet canopy.

## Gemini review

Skipped. Auto mode blocked the `agy` call, and then the owner said to skip the Gemini review and use Claude only.

## Open issues

- **Balance:** the elves win about 57% of bot games against a fair share of 25%. That is under the brief's 60% "obvious brokenness" line, so I changed no numbers. Glaivemaster (67%) and Hierophant (62.5%) are the strong paths. Likely levers if playtest agrees: the Deadeye bonus, the 2-tile veil, or the root on every ult hit.
- A Cursed Die reroll after an elf attack enlarges the post-attack step (`mv = speed - n` is computed from the new roll). Bots never reroll at that moment.
- The race picker stage was laid out for 7 Lords. The 8th Lord stands at the far right edge. This is shared with every new-race branch.
- Close-up board shots are top-down, so the elves' faces and blindfolds are hard to see in play. The cut-in (cut.js `LOOK.elord`) shows them better.
