# Kilnforged (mech): build report

Branch `race-mech` in the worktree `blood-isles-r-mech`. Spec: section 2.5 of `research/new-races-proposal-gemini.md`.
Kilnforged are steam war engines from a black forge: cast iron, brass, coal fire and steam. The names, looks and lore are original.

## What is built

| Area | Where | What |
|---|---|---|
| Rules | `core.js`, block `RACE: mech` | Race, 5 warriors, the Dynamo Foundry, the Rivet-Cannon Bunker, the `klord` Lord tiers, the Siege Pistons passive, Ironclad Barrage (targeting, damage, slag, piston lock), and the race bot |
| Paths | `core.js`, block `ASC: mech` | Foundry Breaker (`k_siege`), Boiler Executioner (`k_assassin`), Master Boilermaker (`k_support`). All three work through `clsHook` hooks |
| Shared hook lines | `core.js`, each line marked `/* RACE: mech */` | See "New shared hooks" below |
| Models | `models.js`, block `RACE: mech` | Low-poly Lord, 5 warriors, Foundry and Bunker, in the spec palette. A small `M.make` wrapper tints the `k_` and `klord` parts in seat colour |
| Scene | `scene.js` (SIZE, VO), `cut.js` (Lord cut-in look) | One line each |
| VFX | `ascfx-mech.js` (new, loaded after `ascfx-b.js`) | `V3.ultX.klord` (Ironclad Barrage), `V3.ascFx.k_siege / k_assassin / k_support` with pick, top and ult, lingering slag pools, and the Overclock flash |
| UI | `ui.js` | Shop title "The Black Forge", ult hint, and the shield readout adds the brace shield |
| Rules list | `index.html` | One new list item, and the script tag |
| Thai | `lang-th.js`, blocks `RACE: mech` | Race, 7 kinds, ult, 3 paths, rules item, hint, labels, 2 log lines |
| Tests | `research/ascendancy-poc-tests/race_mech.js` | 109 checks |

## Numbers (early / mid / late)

| Thing | Early | Mid | Late |
|---|---:|---:|---:|
| Lord life (`TIER.k.klord` 1.05 / 1.47 / 1.89) | 42,000 | 58,800 | 75,600 |
| Lord damage (reach 2, armor 800, crit 20%) | 4,000 | 5,600 | 7,200 |
| Brace shield (Siege Pistons) | 1,600 | 2,240 | 2,880 |
| Brace shield with Pressure Conduit (+50%) | 2,400 | 3,360 | 4,320 |
| Ironclad Barrage, per enemy in the 5 tiles | 5,600 | 8,120 | 10,640 |
| Piston lock shield | 2,000 | 2,900 | 3,800 |
| Bunker Buster on a tower (no cut) / on a Nexus (half) | 5,600 / 2,800 | 8,120 / 4,060 | 10,640 / 5,320 |
| Rail-Slug, per enemy in the line | 8,000 | 11,600 | 15,200 |
| Aegis Dome barrage (60%) | 3,360 | 4,872 | 6,384 |
| Aegis Dome shield, every engine | 3,200 | 4,640 | 6,080 |
| Arc Weld heal, x the receiver's life tier (1 / 1.4 / 1.8 for most units) | 2,000 | 2,800 | 3,600 |
| Rivet-Cannon Bunker shot | 1,800 | 2,700 | 3,600 |

Other fixed numbers: brace +30% damage. Harpoon +15% from braced blows, leash 3 tiles. Mortar reach 6 when braced, shrapnel 40%.
Bulwark +400 armor to adjacent allies. Prowler kill +10 energy. Foundry +10 energy a turn; Overclock burns 20 for +2 walk and +1 reach.
Slag lasts 2 rounds and costs enemies 2 walk a tile. Foundry Breaker: life +15% (67,620 mid), armor 1,300, Ram +35% vs structures.
Boiler Executioner: braced after up to 2 tiles, crit 30%, Meltdown x1.6 for 15 energy once a turn.
Master Boilermaker: +10 energy a turn, Turret Grid towers x1.25 life (37,500) and a 2,000 shield to allies within 2.

## Tests

- `race_mech.js`: 109 ok, 0 failed.
- Existing: asc 75/0, asc_e1 136/0, asc_e2 197/0, asc_e3 124/0, fx 10/0.
- Thai `th2.js`: 266 ok, 1 failed. The 1 failure was there before this branch: the test asks for the old "Ascension (Humans, Demons and Fairies in this build)" string. The count grew from 236 because the test now also checks the 3 new paths. An extra check for every new mech string: 29 ok, 0 failed.
- `fx.js` change: the check now accepts any number of paths that is a multiple of 3, not exactly 21. A new race adds 3 paths, so the old check would fail on every race branch.
- A sim on the original 7 races gives the same results on this core and on the parent commit. The mech lines do not change other races.

## Bot sims (4 seats, bots only)

Rig: `jsc core.js simk.js -- firstSeed count force`. Each game has mech plus 3 random races from the other 7, in a shuffled seat order. "Forced" gives every seat a random path. "Bot picks" lets every bot choose its own path. The machine was heavily loaded (load average near 280), and some batches were cut short, so the totals are 61 + 56 games, not 210.

| Set | Games | Errors | Stalls | Mech wins | Median end | Max end |
|---|---:|---:|---:|---:|---:|---:|
| Forced paths | 61 | 0 | 0 | 39 (64%) | round 35 | round 44 |
| Bot picks | 56 | 0 | 0 | 33 (59%) | round 31 | round 43 |
| All | 117 | 0 | 0 | 72 (62%) | round 33 | round 44 |

Win rate for a fair seat is 25%.

- Mech wins by seat (all games): seat 1 18/30, seat 2 16/30, seat 3 23/37, seat 4 15/20.
- Mech wins by path (all games): Master Boilermaker 33/44 (75%), Boiler Executioner 20/33 (61%), Foundry Breaker 19/38 (50%). In 2 games the mech Lord died before round 8 and picked no path. Both were losses.
- Other races in these games: mage 28%, fish 18%, human 13%, beast 9%, dino 6%, demon 5%, fairy 5%.
- Mechanics fire: per game (median) 11 barrages, 164 braced attacks and 22 Overclocks.

**No numbers were changed.** The total is 62%, just over the 60% line in the brief. With 117 games the 95% interval is about 53% to 71%, and the bot-picks set is 59%. The user asked for stats only, so I left the numbers as the spec gives them. See "Open issues" for where the strength seems to come from.

## Browser check

Headless Chrome over CDP, serving this worktree on a free local port with the cache off. Rig in the session scratchpad (`mech/br/`): `setup.js`, `run.py`, `live.py`, `sheet.py`.

- **Bot game, 4 bots (mech, fish, dino, human), rounds 7 to 20, rendered at bot speed: 0 console errors, 0 exceptions.** The game was played to round 7 in the rules engine, saved, and then resumed in the page. In the rendered rounds the mech bot cast 4 barrages (all Aegis Dome) and Overclocked 13 times. The pick and capstone scenes played, and slag pools showed on the board.
- **Staged scenes** (2-seat game, mech Lord with 5 engines, 4 enemies and a tower), each fired through `V3.play` at half speed: the barrage, Bunker Buster, Rail-Slug, Aegis Dome, pick and capstone for each path, and Overclock. Every show ends with light 0 and the Lord visible at normal scale, with no errors.
- Contact sheets: `research/race-mech-sheets/` (`models.jpg`, `klord_ult.jpg`, `k_*_{pick,top,ult}.jpg`, `fx_overclock.jpg`, `live_game.jpg`).
- Fixes made from the sheets: the Aegis Dome domes did not show in the first pass. They came too late in the show and were too faint at a far camera. Now the camera moves closer, the domes stay up longer and they are tinted blue. The first fix made them too white and washed out the units, so the opacity went back down to 0.34.
- Every server and Chrome started for these checks was stopped.

## Departures from the spec, and why

1. **Blast Bulwark pull/fear immunity is not built.** Only the +400 armor is in. Immunity would mean editing the Alien path pull code and other races' blocks. Merge rules say not to do that.
2. **Barrage area.** The rules take the target tile plus the 4 neighbours with the most enemies, like the Star Spire, not a fixed cross. A fixed cross on hex tiles has no natural shape. A tile is a legal target only if the area reaches an enemy.
3. **The brace shield is its own field (`u.ksh`), not `u.sh`.** That way it never soaks true damage (towers, the Nexus), doom or the Curse, as the spec says. The UI adds it to the shield readout.
4. **Bunker Buster soot** lowers the choked tower's shots on your units only (a `takeMul` hook, like Brimstone Presence). It does not change the tower's shots on other players.
5. **Rail-Slug** still locks the pistons of your units within 3 (the spec is silent). It leaves no slag.
6. **Aegis Dome** keeps the barrage at 60% (the spec only lists the shield). Without a damage part the ult would have no target.
7. **Meltdown Protocol** is one hit at x1.6, not a second shot at 60%. The game's attack flow has one blow per attack, and a second blow would trigger retaliation and on-hit effects twice. The rules text says so.
8. **Harpoon** lasts until your next turn. The spec says "in the next turn", which reads the same.
9. **Arc Weld** stacks per welder, like the existing heal auras.
10. Overclock fires every turn that you have 20 energy, as the spec says.

## New shared hooks (all one line, marked `/* RACE: mech */`)

`core.js`: `auras()` calls `kAuras(me, L)` before the path `begin` hook. `powerIn` adds Foundry energy. `begin()` drops poison from engines. `wake()` fires Overclock.
`speed` (+2 Overclock). `reach()`, `canGo` and `move` handle slag cost and the harpoon leash. `weapons` (reach and fx). `armor` (Bulwark). `hurt()` (the brace shield, after `fort.sh`).
`kill()` calls `kKill`. `attack()` adds the brace multiplier, the `brace` flag on the atk event, `kHit` and a poison guard. `ultSpots` / `ultGo` have `klord` branches. `botStep` has a mech ult branch.
`ui.js`: the shield readout. `scene.js`: SIZE and VO entries. `cut.js`: the Lord look.
`ascfx-mech.js` wraps `V3.fxTick`, `V3.fxReset` and `V3.play` (only for `fx` `overclock`). The wrappers call the original first and catch their own errors.

## Gemini review

Not run. `agy` with `--dangerously-skip-permissions` was blocked by this session's auto-mode permission check. A retry in read-only plan mode (`--mode plan`) returned a 429 quota error ("Individual quota reached", reset in about 2.5 h). So no Gemini findings went into this build. In its place, Claude reviewed the code: slag expiry, shield fields, wrapper chaining and the missing-unit paths in the VFX.

## Open issues

1. **Strength.** The mech wins 62% of 4-seat bot games (fair is 25%). Master Boilermaker is the strongest path (75%; 13/14 with forced paths). The likely sources, all from the spec: (a) brace fires on almost every ranged attack, because Winch-Rigs, Mortars and the Lord shoot from where they stand (median 164 braced attacks a game); (b) Overclock fires most turns (+1 reach for the whole army); (c) Master Boilermaker stacks a 50% thicker brace shield, +10 energy, a map-wide shield and lock from Aegis Dome, and Turret Grid shields that come back every turn. These were left alone for the playtest, as the user asked.
2. Blast Bulwark's immunity to pull and fear is not built (see departures).
3. The bot always picks Boiler Executioner in 2-seat tests at round 8 (60/60). Other races' bots show the same habit of always picking one path.
4. Gemini review still to do when the quota resets.
5. The `fx.js` path-count check changed (any multiple of 3). Merging several race branches needs only that one version.
