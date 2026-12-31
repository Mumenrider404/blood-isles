Built by Claude (Opus 5.5) agent; reviewed by Gemini (gemini-4-carbon-high)

# Patch 4.0 Ascendancy: Dinosaur and Leviathan paths (branch `asc-e3`)

Six paths built on the Patch 3.2 rules, in the `/* === ASC: dino === */` and `/* === ASC: fish === */` blocks of `core.js`, Thai on the dino and fish lines of `lang-th.js`. Spec: `research/ascendancy-review-gemini.md` (rows Z1-Z3, F1-F3, sections 2-3). The original proposal was used for theme only. No framework code, hook call site or other race block was touched, and no new hook was added.

Phases: early is rounds 1-7, mid 8-15, late 16+. A path is picked at round 8, so early figures are reference values only. Dino ult tier is [1.1, 1.6, 2.1] and Leviathan ult tier [1, 1.45, 1.9].

## 1. Final numbers

### Z1 Titan (Siege · Tank)

| Mechanic | Rule | Early / Mid / Late |
|---|---|---|
| Stone Hide (passive) | Lord life x1.1, armor +600 (1,400) | life 48,400 / 66,000 / 83,600 |
| Devour: Quake (ult) | Normal Devour, plus every enemy structure within 2 takes `15*S*ult tier`, uncut (`NOCUT`). A Nexus takes x0.5. Last Stand cut still applies. The Lord heals half of the structure damage through `healCls`. Bot: casts when a structure, a Lord or 2 warriors are within 2, otherwise holds | tower 6,600 / 9,600 / 12,600; Nexus 3,300 / 4,800 / 6,300 |
| Unmovable (capstone, r16) | The `begin` hook clears a stun. `begin()` leaves `mv`/`at` at 99 only when `st` was set. Tower and Nexus shots on the Lord x0.75 (`takeMul` when `SRC` is a DEF) | late tower 2,700, Nexus 4,500, Last Stand 9,000 |

Bot march: from round 16, with 4 or more warriors and life above 70%, the Titan marches on enemy towers and the Nexus.

### Z2 Apex Predator (Carry · Assassin)

| Mechanic | Rule | Early / Mid / Late |
|---|---|---|
| Hunter's Stride | Lord hits on warriors and Lords x1.2 (`hitMul`). A kill by the Lord heals `5*S*TIER.all.hp` through `healCls` | heal 2,000 / 2,800 / 3,600 |
| Devour: Pounce | Targets are empty land tiles within 4, or her own tile. She leaps (a `move` event, and `tripwire` on landing), then Devours from the landing tile, eating at most 2 enemy warriors (toughest first, never creeps). The ult event is patched with `leap`, `from` and `hits` for the VFX. If the landing shot kills her (Phoenix Feather), there is no roar | Lord hit 6,600 / 9,600 / 12,600 (minus armor) |
| Blood Frenzy (r16) | The Devour Lord hit adds `10% x ult tier` of the target's missing life (21% late), scaled by `weak()`. Each warrior eaten gives +10% Lord damage until the end of her next turn. Stacks to +30% | e.g. 12,600 + 4,200 vs a Lord missing 20,000 |

Bot: scores every landing tile (eat value, Lords within 2, stuns, minus tower danger; skips a tile if danger is above 30% of her life, and stays clear of Seraphine). Pounces at a score of 250 or more, otherwise holds.

### Z3 Nest Matriarch (Support)

| Mechanic | Rule | Early / Mid / Late |
|---|---|---|
| Mother's Ward | Warriors within 3 of the Lord take x0.8 from blows (not tower or Nexus true damage, not turn-start ticks) and heal `4*S*tierU` at turn start | heal 1,600 x warrior tier (Tank mid 2,400) |
| Devour: Brood Roar | Tap own Lord. Eats only the toughest enemy warrior within 2. Heals every ally within 3 for `15*S*ult tier` (the Lord through `healCls`). Lord hit and stun as Devour | heal 6,600 / 9,600 / 12,600 |
| Hatching Season (r16) | At turn start, while fewer than 2 are alive, a wild `z_jung` hatches beside the Lord (`wild`, `hatch`; never tanks, pays 50 gold, cannot act the turn it hatches) | Raptor life 5,400 late |

Bot: roars when the heal is worth 8,000 or more (counting the Lord's remaining CLS budget), when there is an enemy warrior to eat, when an enemy Lord is within 2, or when 2 or more foes are within 3. Otherwise it holds.

### F1 Tidebreaker (Siege)

| Mechanic | Rule | Early / Mid / Late |
|---|---|---|
| Coral Shell | Lord life x1.1. Takes x0.85 from blows while her own rain falls (not tower or Nexus true damage, not ticks) | life 44,000 / 61,600 / 79,200 |
| Rain: Storm Surge | The normal rain, and every enemy tower and Nexus gains a layer in `b.surge`. This is kept apart from `u.soak`, so `begin()`'s tick, which applies the cut, never sees it. The `round` hook ticks it `1.5*S*n*ult tier` per round with `NOCUT`, so an untanked Nexus keeps `NEX_NOCUT` 0.5. 3 layers flood for `10*S*tier`, and the structure stays dry for 1 round. Layers wash off when the rain stops | tick per layer: tower 600 / 870 / 1,140, untanked Nexus half; flood 4,000 / 5,800 / 7,600 (Nexus 2,000 / 2,900 / 3,800) |
| Drowned Walls (r16) | Your side deals x1.2 to surged structures (`dealMul`). An uncut blow on a Nexus stays at 50% | late tower tick 1,368 per layer |

Bot: race default (casts at once).

### F2 Abyssal Hunter (Carry · Assassin)

| Mechanic | Rule | Numbers |
|---|---|---|
| Scent of Blood | Lord hits on units x(1 + 0.15 per soak layer) | x1.15 / x1.3 |
| Rain: Marked Tide | Targets are enemies that are not dry. The target gets one layer before the rain adds its own, so +2 in total | a 1-layer target floods: 4,000 / 5,800 / 7,600 |
| Feeding Frenzy (r16) | Lord hits x1.5 on enemy warriors and Lords below half life (not Seraphine). A flood heals the Lord 4,000 through `healCls` | late 7,200 x 1.15 x 1.5 = 12,420 vs a 1-layer target below half |

Bot: marks the best target. 1-layer targets come first, because the mark floods them, then Lords. Holds when every target is dry.

### F3 Tide Oracle (Support · Control)

| Mechanic | Rule | Numbers |
|---|---|---|
| Healing Rain | While her rain falls, units within 3 of the Lord heal `2*S*tierU` at turn start (the Lord through `healCls`) | Lord 800 / 1,120 / 1,440 |
| Rain: Monsoon | The rain re-implemented with `t = 4` (the base is 3) | soak 800 / 1,160 / 1,520 per layer per turn |
| Undertow (r16) | A flood hits x1.5 and stuns for 1 turn (not winged units; no stun on a Lord just revived by the Feather) | late flood 11,400 |

Bot: race default.

## 2. Departures from Gemini's review, and why

| Path | Review says | Built | Why |
|---|---|---|---|
| Apex | walk +1, crit 30%, kill heal 2,000 | x1.2 Lord damage on units, kill heal 2,000 tiered | `speed()` and crit are not hookable. A `begin` trick with `mv = -1` breaks the bot (`if (u.mv) continue`). +11.5% expected damage from crit was raised to x1.2 after the sims |
| Apex | Blood Frenzy max +30% | max 2 eaten per Pounce, stacks across casts to +30% | review section 3.3 caps Pounce at 2 eaten |
| Nest | Thick Hide 200 -> 400 within 2 | x0.8 damage from blows within 3 | `armor()` is not hookable and `takeMul` cannot see the raw damage. Radius 3 follows Gemini's second review (it matches tower range). Nest was the weakest path |
| Nest | Brood Roar (table: no eat; audit line: eat 1) | eats 1 | follows the audit line |
| Tidebreaker | -15% while any rain | own rain, and not on tower true damage | Gemini's second review. Path DR must not cut the true-damage tower rule |
| Tidebreaker | Storm Surge 800 per layer, flood skips 1 tower shot | 600 per layer, no shot skip | `b.st` is wiped by `begin()` (review section 2.1). 600 came from the balance pass |
| Tidebreaker | Drowned Walls: +20% from all sources (`sunder`) | +20% from your side | `takeMul` belongs to the victim's seat. Only `dealMul` is available |
| Abyss | Riptide walk +2 | dropped | no speed hook |
| Abyss | Feeding Frenzy x2 | x1.5 | Gemini's second review (x1.3 Scent x x2 = x2.6), and Leviathans won 39% |
| Oracle | Monsoon 5 turns, 600 per layer, -1 walk per layer (min 2), +1 walk aura | 4 turns, 800 per layer, no slow, no walk aura | the soak tick in `begin()` and `speed()` are not hookable. 4 turns makes up for keeping 800 per layer (Gemini's second review) |

## 3. Tests

- `jsc core.js research/ascendancy-poc-tests/asc_e3.js`: **124 ok, 0 failed**. Covers every passive, ult and capstone with worked early/mid/late numbers. Interactions covered: Quake vs Last Stand; tower and Nexus true damage on Titan, Tidebreaker and warded warriors; untanked Nexus half vs tanked full; summons never tank (the cut stays 0.3 with a hatchling in range); hatchling 50 gold; Curse exactly 10% on Titan and on Tidebreaker in rain; fountain heal apart from the path heal cap; Phoenix Feather (revived Titan keeps its armor; Apex killed by the landing tripwire does not roar); Sky Raid at half on the Lord; dry rule (a flooded tower takes no layer; a dry enemy is not a Marked Tide target); rain countdown (4 own turns); Undertow vs Fae Flight and vs Unmovable; bot casts and holds; save and load.
- `asc.js`: 75 ok. Thai `th2.js`: 141 ok. Every new UI string has Thai, including the popups `Unmovable`, `Hatchling` and `Frenzy +N%` (regexes on the dino line).
- `fx.js`: 9 of 10 pass. The failing check is `'3 built'`: it counts built paths, so every race agent breaks it. The integrator should change it to the final count.
- Syntax checks for core.js, lang-th.js and ui.js all pass.

## 4. Sims

Run with `research/ascendancy-poc-tests/sim_e3.js` and `agg_e3.py`. Each game has 4 bots: Dinosaurs, Leviathans and 2 random other races, shuffled. Dino and Leviathan paths are forced by seed (60 games each), seeds 1000-1179, 4 jsc processes. Other races use their built paths (Bastion, Reaper, Glade Queen) or none.

| Path | Before (v1) | After (balance pass) |
|---|---|---|
| z_titan | 15.0% | 10.0% |
| z_apex | 18.3% | 15.0% |
| z_nest | 8.3% | 10.0% |
| f_tide | 41.4% | 39.7% |
| f_abyss | 35.1% | 28.1% |
| f_oracle | 45.0% | 41.7% |
| Dinosaurs (race) | 13.9% | 11.7% |
| Leviathans (race) | 39.4% | 35.6% |

Win rates are seat-normalized; 25% is fair; n = 60 per path, so the standard error is about 5 points. Both runs: 180 games, 0 exceptions, 0 stalls (no game reached round 60), every game had a winner, median length 35-36 rounds, max 47.

Baseline on the same seeds with Ascendancy off: Dinosaurs 3.9%, Leviathans 30.6%. Paths therefore lift Dinosaurs by about +8 points and Leviathans by about +5. No path is outside 8-45% after the pass. Titan fell after its march was gated to late game. Gemini found an empty target list that was truthy, which made the v1 Titan idle once all enemy structures fell, but the v1 march also helped it push.

## 5. Gemini review (gemini-4-carbon-high, one run, no quota errors)

Applied:

1. Mother's Ward and Coral Shell were cutting tower and Nexus true damage, and turn-start ticks. Both now require `SRC && !DEF(SRC)`.
2. Stale `b.surge` stayed after the rain stopped. Now: a `begin` wash, a `surged()` check before stacking, and the flood clears layers after its own hit.
3. Drowned Walls x1.2 could lift an untanked Nexus to 60%. It is now skipped on a Nexus while `NOCUT` is on.
4. Capped eat slots ate creeps. Now enemies only (Pounce, Brood Roar, bot scoring).
5. Brood Roar VFX `hits` are patched to the one eaten.
6. Undertow and Devour no longer stun a Lord just revived by the Feather.
7. The Blood Frenzy part now scales with `weak()`.
8. Feeding Frenzy no longer applies to Seraphine. Frenzy stacks instead of resetting.
9. Titan bot: holds Quake for worthwhile targets, and marches late only with a non-empty list.
10. Abyss bot prefers 1-layer targets. A `spots` hook drops dry enemies, and the duplicate popup is gone.
11. Nest bot counts the Lord's remaining heal budget.
12. Balance: Coral Shell own rain only; surge tick 600; Frenzy x1.5; Monsoon 4 turns; Healing Rain within 3; Mother's Ward radius 3; Apex x1.2 (Gemini said 1.25).

Not applied:

- Titan `twIn .75` from round 8, life x1.15 and Quake 20*S. These depart from the spec, and the sims did not show Titan below 8%.
- Apex kill heal on `tierU` (kept spec 2,000 / 2,800 / 3,600).
- Eat-bonus 15% per warrior.
- Tidebreaker life x1.05.
- "Lowest-life first" eat order. Toughest first is kept because the eat heals the Lord.

## 6. Open questions

- Shared rule gaps (framework, not my blocks): Blood Gate still works after a Pounce. `gateSpots` does not check `l.at` or `G.ults` (review section 2.5). Second Dawn allows two Pounces in one turn.
- A tanked Nexus takes full Storm Surge and Quake-like path damage under the shared `guardCut`. This is the same as Bastion's Ram Line. The texts say "an untanked Nexus takes half". Quake halves a Nexus always, because the Titan always stands in range.
- A speed hook and an armor hook would let Apex (walk +1), Abyss (Riptide +2), Oracle (slow, walk aura) and Nest (flat armor) match the review exactly. A crit hook would let Apex have 30% crit.
- Bots pick paths by role score. Siege scores high when the enemy has many towers, so natural games may over-pick Titan and Tidebreaker. Forced-seat sims were used for the per-path rates.
- Leviathans still sit about 5 points above their no-path baseline. If the integrator's 21-path sims keep them above 30%, trim Oracle first: back to 3 turns, or Healing Rain at 600.
