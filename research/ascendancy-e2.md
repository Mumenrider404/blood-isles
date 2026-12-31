Built by Claude (Opus 5.5) agent; reviewed by Gemini (gemini-4-carbon-high)

> Gemini note: the review was launched twice. The first run (gemini-4-carbon-high, 15 min) spent its budget running its own sims, timed out and returned no findings. The second run hit `429 RESOURCE_EXHAUSTED` (individual quota, resets in about 4 hours), and so did a check on other models. **No Gemini findings were applied in this pass.** The numbers still follow Gemini's earlier written review (`research/ascendancy-review-gemini.md`), which the user named as the primary spec. A re-run is listed under open questions.

# Patch 4.0 Lord Ascendancy: Alien and Mage paths (branch `asc-e2`)

Six paths, built only with the existing hooks (`research/ascendancy-hooks.md`), on Patch 3.2 mechanics:
- towers, tripwire, `guardCut`, `NOCUT` / `NEX_NOCUT`, Last Stand
- `u.sh` shields, `st` stuns, `x2`
- the summon rules (`u.wild`, `HIVE_CAP`, `tanks()`)
- `healCls`, `tierOf` / `tierU`

The shared framework and hook call sites are unchanged. Code: `core.js` blocks `ASC: beast` and `ASC: mage`. Thai strings: `lang-th.js`, on the beast and mage lines of `data.CLS`, plus one `text` line and one `re` line marked `asc-e2`.

Tiers used below:
- Alien ult tier: 1 / 1.5 / 1.875
- Mage ult tier: 0.85 / 1.15 / 1.6
- Alien and Mage Lord life tier: 0.9 / 1.26 / 1.62
- Warrior life tier: 1 / 1.4 / 1.8

Numbers are early / mid / late. Paths open at round 8, so the "early" column only checks the formula.

## 1. Paths as shipped (after one tuning pass)

### Aliens

| | Starbreaker `a_lance` (Siege) | Abductor `a_abduct` (Assassin) | Hive Overmind `a_hive` (Support) |
|---|---|---|---|
| Passive | Lord life ×1.1 (39,600 / 55,440 / 71,280). Lord Regrowth doubled through `healCls` (+720 / 1,008 / 1,296). Lord ×1.25 vs structures (mid 7,000 on a tower) | Lord ×1.5 vs enemies below half life (mid 8,400 before armor). Gemini's `cls.exec` | Units within 3 of the Lord, the Lord too, regrow +50% (`S × life tier`: 400 / 560 / 720 on warriors). The Lord's share goes through `healCls` |
| Ult | **Focused Lance**: one enemy within 8 takes 7,200 / 10,800 / 13,500 (`18·S·tier`). Enemy units beside it take 1,600 / 2,400 / 3,000. Every other enemy takes a half sweep of 800 / 1,200 / 1,500, with the usual untanked cut on structures. The focused target takes no untanked cut if it is a structure. A Nexus keeps **exactly half**, tanked or not (`aWall`). Last Stand ×0.6 still applies | **Tractor Beam**: half sweep 800 / 1,200 / 1,500 on every enemy. Then one enemy warrior or Lord within 6 (not structures, Seraphine or `wing`) takes 3,200 / 4,800 / 6,000 and is pulled to the free tile beside the Lord nearest to it. The pull calls `tripwire`, so landing in the Alien's tower range draws a shot. Warriors get `st = 1` (they lose their next turn, like Star Gate). Lords are pulled but not stunned | **Signal Storm**: the ray at 2/3 (1,067 / 1,600 / 2,000), with the untanked cut on structures. Every own unit heals 1,600 / 2,400 / 3,000 (`4·S·ult tier`). The Lord's heal goes through `healCls` (4,000 a round at most) |
| Capstone (16) | **Beacon**: a tower struck by the focused Lance takes +20% from the caster's seat for 2 rounds (`dealMul`, field `asun`). Towers only, so a Nexus never goes past 50% | **Specimen Jar**: each warrior the Lord kills, by attack or ult, hatches a wild Skitterling beside it. It is a summon: `u.wild`, counts toward `HIVE_CAP` 6, can never tank | **Hivemind**: warriors within 2 of the Lord take 15% less damage (`takeMul`). Never on tower or Nexus shots (`SRC` is a `DEF`), and never on the Curse (`hurt` skips it) |
| Bot | Pick: Siege score re-weighted (see §3). Ult: value = damage dealt × weight (Lord 1.6, tower or Nexus 1.3), with a large bonus for a kill and for splash. Late game with an army of 4+ and more than 60% life: marches on enemy structures (`march`) | Pick: +0.5 per enemy Carry. Ult: pull the most valuable target that the units near the Lord can finish. A Lord only if killable; tanks weighted ×0.3 | Pick: +1.5 with a Brood Hive. Ult: always cast (an unused 6 is lost) |

### Mages

| | Riftwarden `m_rift` (Siege) | Starblade `m_blink` (Assassin) | Chronomancer `m_chrono` (Support) |
|---|---|---|---|
| Passive | +10 energy a turn (Arcane Font doubled). The Lord, and warriors within 2 of her, hit towers and the Nexus ×1.25 | Lord ×1.15 vs warriors and Lords (mid 6,440) | At turn start, the most wounded ally within 3 of the Lord heals `5·S × its life tier` (2,000 / 2,800 / 3,600 on warriors) |
| Ult | **Siege Gate**: normal Star Gate (group warp, 6,800 / 9,200 / 12,800 and a stun on units within 2). Towers within 2 also take 6,800 / 9,200 / 12,800 with no untanked cut. A Nexus within 2 keeps exactly half: 3,400 / 4,600 / 6,400, and 3,840 late in Last Stand | **Blink Strike**: only the Lord warps, to a free tile within 8. Enemies beside the landing tile take 8,160 / 11,040 / 15,360 (`24·S·tier`) and a stun; units only. Her attack is refunded, but she cannot walk again. Landing inside tower or Nexus range trips it (`tripwire`, like the Blood Gate) | **Stasis Gate**: group warp, stars at 0.6× (4,080 / 5,520 / 7,680) plus a stun within 2. Every unit that warps gets a 3,000 shield (`u.sh`, gone at the owner's next turn; true damage ignores it) |
| Capstone (16) | **Collapse**: a tower struck by Siege Gate takes +20% from the caster's seat for 2 rounds (`msun`). Towers only | **Event Horizon**: the seat's basic attacks hit stunned enemies ×1.3 (`hitMul`, so a second ult never gets it). Each enemy stunned by Blink heals the Lord 3,000 through `healCls` (cap 4,000 a round) | **Time Ward**: casting Stasis Gate refunds 15 energy and gives the Lord an 8,000 shield |
| Bot | Ult: only with a company of 3+ and Lord life above 60%. Scores gate tiles by towers and Nexus within 2 (low life weighted more) and units. Otherwise falls back to the race default | Ult: tiles beside enemies, valued by kills (a killable Lord dominates) and unit price, minus tower danger. Holds if the score is under 8. Never lands where towers would take 60% of her life | Ult: the race-default scoring with a lower bar (3 instead of 4: the stun is the prize). Otherwise the default |

Rules checks, all unit-tested:
- No path deals more than 50% uncut damage to a Nexus, and Last Stand ×0.6 stays.
- Tower and Nexus shots stay true damage, untouched by Hivemind and ignoring shields.
- The Curse is never reduced. Path shields on a Nexus-less Mage Lord are removed in the `round` hook, which runs before the Curse in `seaPhase`.
- Summons never tank.
- Blink trips towers. Siege Gate and Stasis Gate warp exactly like Star Gate.
- Every Lord heal goes through `healCls`.
- Every variant emits `ev('ult', {..., path})`.
- Lance and Blink rewrite that event's `hits` and `fall` to the real targets, so VFX can trust them.
- `starfall` fx also carries `path`.

## 2. Departures from Gemini's review, and why

| Gemini spec | Built | Why |
|---|---|---|
| Abductor range 2 / crit 25%, Starblade range 3 at ×0.9 | Exec ×1.5 (Abductor); ×1.15 vs units (Starblade) | `weapons()` reads `KIND.r` and `attack()` reads `KIND.cr`. There is no range or crit hook, and adding hooks was out of scope (see §6) |
| Hive cap 6 → 8 | dropped | `HIVE_CAP` is a constant read in `wake()`, with no hook |
| Signal Storm +2 walk, Stasis Gate chill −2 walk | dropped | `speed()` has no hook. Faking it with `u.mv -= 2` makes `botStep` skip the unit (`if (u.mv) continue`), so bots would freeze |
| Hivemind: a lethal hit leaves the warrior at 1 life and costs the Lord 3,000 | 15% damage cut within 2 | There is no pre-kill hook. `takeMul` only returns a multiplier and never sees the damage |
| Sunder also blocks the tower's tripwire | +20% damage only | `tripwire()` has no hook |
| Riftwarden Star Spire cost 20 → 15 | +25% structure aura instead | `SHOT` is a constant. Bots almost never run short of energy, so energy alone would be a dead passive |
| Starblade Blink at 1.5× Star Gate (30·S) | 24·S after tuning | Sims put Starblade at 52.5% with 30·S |
| Lance and Tractor Beam drop the map-wide ray | keep a half sweep (2·S) | Sims put them at 3.8% and 7.7% without it (§4). Gemini's 51% Alien figure came from a different seat mix (paths off here: 36.2%) |
| Starbreaker "Nexus 50%" | exactly 50%, tanked or not | Stricter than Ram Line. Without it, a Lord within 3 of a Nexus (Siege Gate always puts her there) would deal the full blow |
| Chronomancer Borrowed Time heal 3,000; Stasis shield 4,000 | 2,000 × tier; 3,000 | Tuning: 52% before |
| Time Ward Lord shield 8,000 | as spec, but removed before the Curse on a Nexus-less Lord | Rule: the Curse is never reduced. `hurt()` lets `u.sh` absorb the Curse, so this guard is needed |

## 3. Bot picks

`botPickCls` (shared, not edited) scores Siege at 1.2 per enemy tower or Nexus, about 8–11 in mid game, against 1–5 for the other roles. Siege would win almost every pick. Both Siege paths therefore add `score = −0.7 × enemy DEF count`, which leaves Siege at about 0.5 per structure.

Unit test:
- Small armies: both bots pick the Assassin path.
- Armies of 6 or more: both pick Support.

Natural-pick sim (120 games, seeds 5000+): see §4.

## 4. Sims

Harness: `/private/tmp/claude-501/s/563406897893/scratchpad/e2sim/sim.js`, run as 4 jsc processes in parallel.
- Seats: one Alien, one Mage, and 2 of the other 5 races, shuffled, all bots, with seeded `Math.random`.
- Forced mode: Alien path = seed mod 3, Mage path = ⌊seed/3⌋ mod 3. The other races play their built paths (Bastion, Reaper, Queen).

Seat-normalized: fair share is 25%.

| Run (240 games, seeds 1000–1239) | Starbreaker | Abductor | Hive | Riftwarden | Starblade | Chronomancer | Aliens | Mages | Length median / max | Stalls | Exceptions |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Paths off (same seeds) | – | – | – | – | – | – | 36.2% | 32.1% | 32 / 45 | 0 | 0 |
| v1, Gemini numbers | **3.8%** (3/80) | **7.7%** (6/78) | 22.8% (18/79) | 40.5% (30/74) | **52.5%** (42/80) | **52.0%** (39/75) | 11.2% | 46.2% | 33.5 / 46 | 0 | 0 |
| v2, tuned once (shipped) | 22.5% (18/80) | 15.4% (12/78) | 25.3% (20/79) | 35.1% (26/74) | 38.8% (31/80) | 42.1% (32/76) | 20.8% | 37.1% | 34 / 46 | 0 | 0 |

Each path has n ≈ 75–80, so one standard error is about 5 points.

What the numbers say:
- After tuning, every path sits inside 8–45%.
- The Aliens are a clear sidegrade-down (36% → 21%), as the brief asked: "do not push Aliens higher".
- The Mages gain about 5 points (32% → 37%).
- The Mages still lead their seat mix. Chronomancer at 42% is the one to watch in human play.
- Games run long in this seat mix even with paths off (median 32). The Alien plus Mage pairing itself causes that, not the paths.

Ult use per game (v2):

| Lance | Tractor | Storm | Siege Gate | Blink | Stasis |
|---|---|---|---|---|---|
| 2.42 | 1.57 | 2.25 | 1.65 | 1.79 | 1.99 |

- Tractor pulls: 0.9 a game.
- **Sunder marks (Beacon, Collapse): 0.0 a game.** The bot never aims the Lance at a tower in late game, and never gets a Siege Gate onto one. The capstones are invisible in bot play, which matches the PoC's finding for Siege Standard.

Natural picks (v2, 120 games, seeds 5000–5119, the bots choose): 0 stalls, 0 exceptions, length median 34 / max 46. Every path got picked.

| Path | Picked | Won |
|---|---|---|
| Starbreaker | 23 | 39% |
| Abductor | 45 | **4.4%** |
| Hive | 50 | 38% |
| Riftwarden | 19 | 21% |
| Starblade | 11 | 27% |
| Chronomancer | 83 | 39% |
| Aliens overall | | 25.0% |
| Mages overall | | 32.5% |

The Abductor is picked when the bot's army is small (Assassin score). That is a losing spot already, so its natural win rate reads low; forced, it is 15%.

## 5. Tests

| Suite | Result |
|---|---|
| `jsc core.js asc_e2.js` (new) | **197 ok, 0 failed**. Every passive, ult and capstone at early / mid / late with worked numbers, plus interactions: tower true damage, untanked cut (plain ray 30%, summons never tank), Last Stand ×0.6, Nexus exactly half (tanked and untanked), Curse (Starbreaker and Chronomancer, shields never soak it), fountain past the heal cap, Phoenix Feather (path life kept, Lance kill on a Feather Lord), Blood Gate after Blink, Second Dawn double Blink, HIVE_CAP, stun, pull tripwire, bots, save round trip |
| `jsc th.js core.js lang.js lang-th.js th_e2.js` (new) | 69 ok, 0 failed |
| `asc.js` / `fx.js` / `th2.js` (existing) | 75 / 10 / 141 ok, 0 failed. Three checks that assumed "Mages have no path" now assert that Mages do pick |
| Syntax (`new Function(readFile(...))`) | core.js, lang-th.js, ui.js ok |

## 6. Open questions and hook requests

1. **Hooks wanted** (for the integrator), to build the Gemini spec in full:
   - a range / crit hook in `weapons()` and `attack()`
   - a `speed` hook
   - a pre-kill hook in `hurt()` (Hivemind's lethal save)
   - a `tripwire` veto (sunder)
   - a hive-cap hook in `wake()`
2. **Capstones Beacon and Collapse never fire in bot games.** Either teach the bots (Lance on a tower when no kill is on offer) or make the sunder apply to every structure in the blast.
3. **Blood Gate after Blink** is allowed by the existing `gateSpots()`. A Starblade can blink, strike, attack and still gate home. Gemini's review suggests `!l.at && !G.ults` in `gateSpots`. That is a shared-rule change, left to the integrator.
4. **Re-run the Gemini review** when the quota resets. The prompt and files are in `/private/tmp/claude-501/s/563406897893/scratchpad/e2g/`.
5. **Ward Witch shields also soak the Curse** (`hurt()` checks `v.sh` without `lbl !== 'Curse'`). This predates the paths. Only the Chronomancer's own shields are guarded here.
6. Abductor is the weakest path: 15% forced, 4.4% when bots pick it, since they pick it with small armies. A human will pull better than this bot does, so it is left as is. If it stays low, raise the Tractor damage (8·S → 12·S) before touching the sweep.
