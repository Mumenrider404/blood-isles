# Ashen Reapers (`reaper`): build notes

Branch `race-reaper`, built from the spec in `research/new-races-proposal-gemini.md`, section 2.3.
Race id `reaper`, Lord skin `rlord`, unit prefix `r_`. The ids avoid the Demon path `d_reaper` ("Soul Reaper"): no `reaper` KIND, no "Soul Reaper" string.
Every rule lives in marked blocks (`RACE: reaper` / `ASC: reaper`). Shared code changes are single marked lines.

## What was built

| Area | Files |
|---|---|
| Rules: RACE, KIND (5 warriors, Scythe Shade summon, Belfry, Gallows Obelisk tower), ULT `rlord`, passive, Belfry, bots, 3 Ascendancy paths | `core.js` |
| Low-poly models (Lord, 5 warriors, Shade, Belfry, tower) and portraits | `models.js`, `scene.js` (SIZE/VO lines) |
| Ult VFX `V3.ultX.rlord`, Belfry knell, path VFX `V3.ascFx.r_warden / r_headsman / r_ferry` | `ascfx-reaper.js` (script tag after `ascfx-b.js`) |
| Cut-in look | `cut.js` (`LOOK.rlord`, `acts.rlord`) |
| UI: ult hint, shop title, unit panel status (Withered, Fades in N turns, Tolls N of 4) | `ui.js` |
| Rules page line | `index.html` |
| Thai text for every new string (plus the shared tower `t2` line, which had no Thai before) | `lang-th.js` |
| Tests | `research/ascendancy-poc-tests/race_reaper.js` (107 checks), `th_reaper.js` (75 checks) |

### Race passive: Mortal Sentence
- A blow from a Reaper unit (Lord or warrior, not a building) leaves the target **Withered** until the attacker's next turn (2 rounds on the Ferryman path). Withered units get half of every heal event (fountains, potions, support heals, life steal shown as heal).
- **Reap:** after the blow, an enemy warrior at or below the reap line dies at once ("Reaped"). Lords are never reaped.
- A Reaper warrior's death adds 1 toll to the **Belfry of Ash** (`b_bell`, max 1). At 3 tolls the bell rings: +15 energy, the Lord heals, and the lowest enemy warrior or Lord in reach takes a Death Knell.

### Lord ult: Death's Verdict
Target a tile within 4 that has an enemy within 2. Every enemy in radius 2 takes base damage plus 20% of its missing life. Up to 2 warriors it kills rise as **Scythe Shades** (summons: no reward value, never tank, fly, last 1 turn cycle, cap 6 alive per seat).

### Numbers per phase (early / mid / late, rounds 1-7 / 8-15 / 16+)

| Thing | Early | Mid | Late |
|---|---:|---:|---:|
| Lord life | 40,000 | 56,000 | 72,000 |
| Reap line (warriors) | 1,200 | 1,680 | 2,160 |
| Reap line, Pale Executioner | 1,800 | 2,520 | 3,240 |
| Death's Verdict base | 4,400 | 6,380 | 8,360 |
| Verdict missing-life bonus cap on a Lord or Seraphine | 8,000 | 11,600 | 15,200 |
| Deacon shield on non-Lord allies (x the ally's role life tier; e.g. 3,600 on a mid-game Tank) | 2,400 | x tier | x tier |
| Deacon heal when a reap happens within 4 (x tier) | 1,600 | x tier | x tier |
| Belfry knell (armor applies) / Lord heal | 2,000 / 2,400 | same | same |

| Unit | Cost | Life early / mid / late | Base dmg | Range | Notes |
|---|---|---|---:|---:|---|
| `r_tank` Grave-Chain Warden | 380g 38f | 27,200 / 40,800 / 53,040 | 2,800 | 1 | armor 400. Shackle: adjacent enemies walk at most 2 and cannot ride or gate |
| `r_mid` Twin-Scythe Harvester | 320g 32f | 7,200 / 10,080 / 12,960 | 2,800 | 2 | crit 20%, cleave hits 2 more at 70% |
| `r_carry` Pale Lantern Arbiter | 400g 40f | 5,200 / 7,280 / 9,360 | 3,200 | 4 | +8% of target missing life, capped |
| `r_sup` Hourglass Deacon | 210g 21f | 6,800 / 8,840 / 10,880 | 1,200 | 2 | shields allies each turn, heals on a reap |
| `r_jung` Soulhound | 110g 11f | 3,960 / 4,680 / 5,400 | 1,600 | 1 | speed 2; +2 walk near a wounded enemy; bonus bite on Withered |
| `r_shade` Scythe Shade (summon only) | - | 3,600 / 5,040 / 6,480 | 2,000 | 1 | fly, wild, fades |
| `b_bell` Belfry of Ash | 500g 40f 60e | 32,000 | - | - | signature, max 1 |
| `b_tw_r` Gallows Obelisk | tower | 26,000 | 1,800 | 3 | shared tower rules |

Base damage scales with the shared role tiers like every other race.

### Ascendancy paths (pick round 8, capstone round 16)
| Path | Round 8 | Ult variant | Capstone |
|---|---|---|---|
| `r_warden` Mausoleum Warden (Siege/Tank) | Lord life +15%, armor +400, Lord hits structures 25% harder | Crumbling Mausoleum: Verdict also hits towers and Nexus (15S x tier + 15% missing, cap 10,000 per structure, Nexus half) | Silent Sanctuary: enemy forts within 3 of the Lord keep at most 10% Last Stand shield |
| `r_headsman` Pale Executioner (Carry/Assassin) | reap line +50%, Lord reach 2 | Final Guillotine: 30% missing life, Lord cap 25S x tier; walk 3 after a kill | Headsman's Claim: a Lord below 3,600 hit by your Lord is executed (Phoenix Feather still saves) |
| `r_ferry` Ferryman of Souls (Support/Control) | Withered lasts 2 rounds, Lord heals allies within 2 each turn | Mass Rising: up to 4 Shades (at least 2), shields on non-Lord allies | Undying Tithe: once a round, a warrior that dies within 3 of the Lord rises as a Shade for 1 turn |

## Departures from the spec, and why
- Path ids are `r_warden`, `r_headsman`, `r_ferry` (not `r_siege` etc.), to read as names in saves and logs.
- Deacon, Ferryman and Mass Rising shields skip the Lord. This follows the 3.2 Curse rule (no free Lord shields).
- Withered and reap only come from unit blows, not from towers or the Belfry. A tower that reaps would be too strong and hard to read.
- Beast Regrowth is not halved by Withered: it heals silently (no heal event). Left alone so the Alien/Beast line being changed elsewhere is not touched.
- The Belfry counts only non-summon Reaper warrior deaths. Shades dying must not ring the bell.
- Scythe Shade cap is 6 per seat (user asked for summon caps near 8 on summoner races; 6 keeps the board readable).
- The Crumbling Mausoleum cap applies per structure, before the Nexus half.
- Shackle is checked live from adjacency, not stored as a status.
- Bot ult scoring adds +4,000 for killing a player warrior (the Shade it raises). Bot scoring only, not a balance number.
- `fx.js` test now checks "3 paths per race" instead of a hard-coded 21, so new races keep it green.

## New shared hooks
One marked line each in `core.js`: `ev` (heal events pass `rWither`), `hurt` (`rMark`), `kill` (`rDeath`, `wth` cleared on Phoenix), `begin` (`rTurn`), speed (`rWalk`), weapons (new path field `lordR` adds Lord range), attack (`rArc` cleave, `rHit` damage), `canRide` / `gateSpots` (`rChained`), `ultSpots` / `ultGo` (`rSpots`, `rHits`, `rVerdict`), `botStep` (`rBotUlt`).
Outside core: `scene.js` SIZE/VO entries and one `fx r_knell` route; `ui.js` ult hint, shop title, `rStat` in the unit panel; `cut.js` `LOOK.rlord`; `index.html` script tag and rules line; `models.js` make-regex `/^r(lord|_)/`.

## Bot sims (4 seats, one Reaper seat, 3 random other races)
56 games (30 with a forced Reaper path by seed, 26 with bot path picks before the Warden score fix). Engine `jsc`, seeded.

- Reaper win rate: **28/56 = 50%** (fair share 25%). Per Reaper seat: seat 1 4/13, seat 2 9/16, seat 3 11/18, seat 4 4/9.
- Per path: Warden 16/35, Headsman 7/10, Ferryman 5/11.
- Other races in the same games: fish 7/29, human 5/25, mage 5/28, demon 4/28, dino 4/17, beast 2/20, fairy 1/21.
- Game length: median 34.5 rounds, max 44. **0 exceptions, 0 stalls.**
- Per game on average: 25.7 reaps, 10.9 Verdicts, 12.0 Shades raised, 22.0 Belfry knells.
- No rebalance was made (owner asked to playtest first). The Reapers look clearly too strong in bot play. Candidate knobs: reap line `R_CUT`, Belfry knell/energy, Shade lifetime.
- Bot fix only: the Warden path lacked the Siege tower offset (`score: -0.7 per enemy tower`), so 4-seat bots always picked it. Fixed; the bot-pick runs above predate the fix.

## Browser check
Headless Chrome over CDP, cache off, on a free local port. Thumbnails, staged scenes (base ult, each path's pick, capstone and ult, Belfry knell), then a 4-bot game from round 7 to round 19 (Reapers vs Demons, Fairies, Dinos). **0 console errors** across all runs.
Contact sheets: `research/race-reaper-sheets/models.jpg`, `vfx.jpg`, `game.jpg`.
Self-critique applied: Lord pauldrons were white puffs, now flatter and bone-grey. Seen and left: verdict scales pans glow very bright; warriors share a hooded-cone silhouette.

## Gemini review
Tried with `agy` (read-only plan mode). Both runs returned **429 quota exhausted**. The owner then asked to skip the Gemini step, so no Gemini findings were applied.

## Open issues
- Beast Regrowth ignores Withered (see above).
- Lord portraits use the shared bust framing; the hood tip is cropped like other tall Lords.
- Unit silhouettes are similar (dark hooded cones); the Soulhound and Warden read best.
- Reapers win 50% of 4-seat bot games: needs a balance pass after playtest.
