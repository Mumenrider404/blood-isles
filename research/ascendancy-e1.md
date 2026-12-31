Built by Claude (Opus 5.5) agent; reviewed by Gemini (gemini-4-carbon-high)

> Gemini review status: the review call returned HTTP 429 "Individual quota reached" on `gemini-4-carbon-high` (and on `gemini-4-neon-xhigh` as a check), so Gemini did not see this code. Its earlier written review (`research/ascendancy-review-gemini.md`) is the primary spec here and was applied throughout (section 5). The prompt and input bundle are kept in `/private/tmp/claude-501/s/563406897893/scratchpad/e1g/` so the review can be re-run when the quota resets.

# Lord Ascendancy wave E1 (Patch 4.0 beta): six paths for Humans, Demons and Fairies

Branch `asc-e1` (from `ascendancy` at 9a6cef6, now `patch-4.0`). The paths are built: Crown Duelist, Oathkeeper, Pit Tyrant, Covenant Warlock, Briar Warden and Moonblade. Each path lives in its race block in `core.js` and uses only the existing `on: {}` hooks. The shared framework and the hook call sites are untouched. Thai strings are on each race's line in `lang-th.js`, plus float labels and log regexes.

Patch 3.2 mechanics the paths reuse:
- Kingsfall's formula and line
- Damnation
- `NOCUT` with `guardCut`, and Last Stand (`fortify`)
- shields (`u.sh`) and venom (`u.psn`)
- Fae Flight (`u.wing` with `WING_DODGE`)
- the crit roll and the `LOW` floor
- `healCls` and `CLS_HEAL`
- `tierOf` / `tierU` scaling

The only new state is `u.root` / `u.rootAt` (Briar) and `u.ecl` (Eclipse).

## 1. Final numbers (early / mid / late)

Paths unlock at round 8, so the early column is what the numbers would be if a path were active in early game (a forced test only). Capstones are late game only.

### Crown Duelist (Human, Assassin), `h_duelist`

| | Early | Mid | Late |
|---|---|---|---|
| Riposte: Lord blow x1.05 (tuned from 1.15) | 4,200 | 5,880 | 7,560 |
| Crit 30% (tuned from 35%), x2.5 | 10,500 | 14,700 | 18,900 |
| Execution Line: (6,000 + 18% of life left) x ult tier, on a full human Lord | 13,200 | 23,316 | 36,024 (plain Kingsfall 31,920) |
| Kill with the ult | +3 walk | +3 walk | +3 walk |
| Regicide: x1.5 on Lords below half life; each Lord crit heals 2,000 (healCls) | n/a | n/a | 11,340 blow, heal 2,000 |

Structures take the plain Kingsfall and keep the 70% untanked cut.

### Oathkeeper (Human, Support), `h_oath`

| | Early | Mid | Late |
|---|---|---|---|
| Vow of Shelter: allies within 2 (3 at late) heal 1,600 x their life tier | 1,600 | 2,240 (tank 2,400) | 2,880 (tank 3,120) |
| Supply Lines | +10 food a turn | +10 food a turn | +10 food a turn |
| Oath Line: foes take 70% of Kingsfall | 70% | 70% | 70% |
| Oath Line: allies in the line heal 6,000 x ult tier | 6,000 | 8,700 | 11,400 |
| Oath Line: shield on allies (warriors only) | 4,000 | 4,000 | 4,000 |
| Hallowed Banner: warriors within 3 take less from enemy units | n/a | n/a | 10% less |

You may aim Oath Line at a line that holds only allies.

### Pit Tyrant (Demon, Siege), `d_tyrant`

| | Early | Mid | Late |
|---|---|---|---|
| Lord life x1.15 | 50,600 | 69,000 | 87,400 |
| Second Blood Pact share (healCls) | 1,320 | 1,800 | 2,280 |
| Lord blow on a structure heals 20% of her base blow (healCls) | 880 | 1,200 | 1,520 |
| Sunder: 35% of a tower's life left, within 3 (full 24,000 tower) | 8,400 | 8,400 | 8,400 |
| Brimstone Presence: enemy tower or Nexus within 3 of the Lord, on any of her units | n/a | n/a | x0.75 (Nexus 6,000 → 4,500; Last Stand 12,000 → 9,000) |

Sunder skips the untanked cut. Last Stand's x0.6 and its shield still apply. It never hits a Nexus.

### Covenant Warlock (Demon, Support), `d_covenant`

| | Early | Mid | Late |
|---|---|---|---|
| Hell's Bulwark: shield on warriors within 2, 2,000 x life tier (`max` with Ward Witch) | 2,000 | 2,800 | 3,600 |
| Lord blows poison warriors | 800 x 3 turns | 800 x 3 turns | 800 x 3 turns |
| Blood Covenant: normal Damnation, then Lord heals (healCls) | 3,000 | 3,000 | 3,000 |
| Blood Covenant: shield on warriors within 3, 3,200 x ult tier | 3,200 | 4,640 | 6,080 |
| Mobile Throne: enemies within 2 of the Lord deal less to her side | n/a | n/a | x0.8 (not with Throne of Night) |

### Briar Warden (Fairy, Siege), `y_briar`

| | Early | Mid | Late |
|---|---|---|---|
| Lord life x1.15 (Fairy 90% base) | 41,400 | 57,960 | 74,520 |
| Heartwood regrowth each turn (healCls) | 1,800 | 2,520 | 3,240 |
| Briar Fortress: rooted 3 turns (no walk, still tanks), damage taken | x0.5 | x0.5 | x0.5 |
| Tower shot on her while rooted | 900 | 1,350 | 1,800 |
| Nexus shot on her while rooted | 1,500 | 2,250 | 3,000 |
| Thorns on adjacent enemies, 2,000 x ult tier | 2,000 | 2,900 | 3,800 |
| Thornwall while rooted: allies within 2 heal; enemy towers within 3 hit her units | n/a | n/a | heal 1,500; towers x0.7 |

The root halves every hit except the Curse, towers and the Nexus included. Thornwall's x0.7 never stacks with the root (`Math.min`).

### Moonblade (Fairy, Assassin), `y_moon`

| | Early | Mid | Late |
|---|---|---|---|
| Moonstep: dodges 25% of blows from warriors and Lords | 25% | 25% | 25% |
| Moonstrike: Fae Flight for 2 turns (Fae Flight dodge 90/80/70%), blows x1.4 that ignore armor | 5,600 | 7,840 | 10,080 |
| Eclipse: first blow after landing is a crit | n/a | n/a | 18,000 |

Moonstep never dodges towers, the Nexus, doom or the Curse.

## 2. Mechanics, hooks and how they keep Patch 3.2 rules

| Path | Passive | Ult variant | Capstone | Hooks |
|---|---|---|---|---|
| Duelist | `dmg` x1.05. `hitMul` upgrades a rolled non-crit to a crit with p = 0.1/0.8 (`attack()` pushes the `atk` event before `hitMul`, so the hook flips `e.crit` and the VFX shows a crit) | `ultHit.add` = 3% of life left x ult tier (non-structures). `ultAfter` sets `mv = speed - 3` on a kill (ult() spent all walk) | `hitMul` x1.5 vs Lords < 50%. Crit heal through `healCls` | dmg, hitMul, ultHit, ultAfter, bot, march |
| Oathkeeper | `begin` aura heal, +10 food | `spots` adds ally lines. `ultCast` replaces the hits: 70% Kingsfall on foes (same SRC, so `guardCut` applies), heal and shield on warriors in the line | `begin` radius 3. `takeMul` x0.9 when the attacker is a unit | begin, takeMul, spots, ultCast, bot |
| Pit Tyrant | `hp` 1.15. `kill` gives the 2nd Blood Pact share. `hitMul` leech on structures | `spots` adds enemy towers within 3. `ultCast` runs `hurt(b, ceil(35% hp))` under `NOCUT`, so a Nexus is impossible (not in spots) and Last Stand still cuts | `takeMul` x0.75 when `SRC` is a DEF within 3 of the Lord | kill, hitMul, takeMul, spots, ultCast, bot, march |
| Covenant | `begin` shields (max). `hitMul` sets `psn` on warriors | `ultCast` heals and shields, then returns undefined, so the normal Damnation runs | `takeMul` x0.8 if the attacker unit is within 2 of the Lord and not already weakened by Throne of Night | begin, hitMul, ultCast, takeMul |
| Briar | `hp` 1.15. `begin` regrowth via `healCls` | `ultCast` sets `root`, no `wing`, so `aim()` and `tanks()` keep working. `begin` ticks the root, sets `mv = 99`, deals thorns. The root ends if `pos !== rootAt` (Blood Gate, Feather) | `begin` heal. `takeMul` x0.7 on tower shots | begin, takeMul, ultCast, bot, march |
| Moonblade | `takeMul` returns 0 on a 25% roll (the blow falls to the `LOW` floor of 100). Skipped when `SRC` is a structure | `ultCast` `wing = 2`. `hitMul` = 1.4 + armor / base blow | `begin` arms `ecl` on landing (late only). `hitMul` flips the next blow to a crit | takeMul, hitMul, begin, ultCast, bot, march |

Rule checks:
- **Nexus 50% cap.** No path adds uncut damage to a Nexus. Sunder excludes it.
- **Last Stand.** The x0.6 cut and the shield apply to Sunder (tested).
- **True damage.** Tower and Nexus shots stay true damage. The softeners (Brimstone, root, Thornwall) are multipliers like Bastion's `twIn`.
- **Curse.** `takeMul` is skipped for the Curse. New shields go on warriors only, because `hurt()` lets `v.sh` soak the Curse. Tested for Tyrant, rooted Briar and Moonblade.
- **Lord heals.** Every path heal on a Lord goes through `healCls`.
- **Summons.** No path creates units or changes `tanks()`.
- **Ult events.** All six ult variants emit `ev('ult', { path })` (tested).

## 3. Bot behaviour

| Path | Pick score (`score(me)`) | Ult | Movement (`march`) |
|---|---|---|---|
| Duelist | +2.5, +1.5 per enemy Lord below 60% | Line value = damage dealt (Lords x2) + a big bonus for a kill (Lord 1e6). Always casts | Hunts an enemy Lord below 50% within 9 while above 60% life |
| Oathkeeper | +1.5 with 6+ units | Heal value on allies in the line + foe damage. Holds (`null`) below 3,200 | none |
| Pit Tyrant | −0.5 x enemy towers and Nexuses (halves the Siege weight) | Lord > 9e9 when above 2,400 life, else warriors by price, else a tower (2,500 + hp/10) | From round 8, with 4+ units and above 60% life, marches on towers (the Nexus too once Brimstone is on) |
| Covenant | +1 with a Ward Witch, +1.5 with 5+ units | race default (Damnation weighting) | none |
| Briar | −0.5 x enemy towers and Nexuses | Roots when in enemy tower or Nexus range with 2+ allies within 3, or 2+ foes adjacent, or a foe adjacent and below 60% life. Otherwise holds | Like Tyrant (life above 65%) |
| Moonblade | +2 if an enemy Lord is below 60% | Flies when a Lord, a carry or a wounded foe is within reach, or to escape below 50% | While airborne, goes for foes within 8 |

Why the Siege damping: `botPickCls` scores Siege at 1.2 per enemy tower and Nexus, about 10 at round 8 in a 4-seat game. Without the damping, the bots picked Bastion 40/40, Briar 38/40 and Tyrant 33/40 (natural run, 40 games). Bastion is not mine, so the human picks stay Siege-heavy.

## 4. Tests and sims

Unit tests (JavaScriptCore):

| Suite | Result |
|---|---|
| `asc_e1.js` (new): every passive, ult variant and capstone with worked numbers mid and late; crit and dodge rates (40k and 20k samples); tower true damage, untanked cut, Last Stand, Curse, fountain, Phoenix Feather, Blood Gate (moved root), Throne of Night, Ward Witch, save/load, bot ult choices | **136 ok, 0 failed** |
| `asc.js` (PoC). Adjusted: the locked-path check now locks `h_duelist` for that one line; "bot picks first" accepts any Demon path | 75 ok, 0 failed |
| `fx.js`. "3 built" → "3+ built" | 10 ok, 0 failed |
| `th2_e1.js` (th2 plus 10 new strings: float labels and 5 log lines) | 151 ok, 0 failed |
| Syntax of `core.js`, `lang-th.js` and `ui.js` | ok |

Sims (`sim_e1.js`). 240 four-bot games, seeds 1000-1239, 4 jsc processes. Seats are Human, Demon and Fairy plus one of Alien, Mage, Dino or Leviathan, shuffled. Every path seat is forced to a uniformly random path of its race, so each path has n = 62-95 seats. Win rate = wins / seats with that path (fair share 25%).

| Path | n | v2 (first numbers) | v3 (final, after the one tune) |
|---|---|---|---|
| Crown Duelist | 83 | **48.2%** | **47.0%** (still above 45%, see open questions) |
| Oathkeeper | 75 | 21.3% | 21.3% |
| Pit Tyrant | 62 | 19.4% | 16.1% |
| Covenant Warlock | 80 | 11.2% | 11.2% |
| Briar Warden | 71 | 19.7% | 22.5% |
| Moonblade | 87 | 23.0% | 20.7% |
| (Bastion, Reaper, Queen: not mine) | 82 / 95 / 78 | 34.1 / 24.2 / 10.3% | 34.1 / 23.2 / 11.5% |

By race (v3): Human 34.6%, Demon 17.1%, Fairy 17.9%. The same seeds with the base commit (3 PoC paths, 60 games): Human 31.7%, Demon 28.3%, Fairy 6.7%. That base sample is small (±11 points).

Run health:
- Game length median 38, mean 36.4, max 48.
- The base commit in the same harness: median 35, max 47. Long games come from the current branch, not from these paths, which add about 2 rounds.
- 0 stalls (no game at round 60) and 0 exceptions in v2 and v3.
- v1 had 4 exceptions: the Duelist bot read `KIND['lev'].p` on Seraphine. Fixed with `?.`, and v2 and v3 re-ran the same seeds clean.

Ult casts per game with the path: Duelist 7.8, Oath 7.2, Tyrant 7.2, Covenant 5.2, Moonblade 4.5, Briar 2.9. Briar and Moonblade hold on purpose when nothing is in reach.

Natural-pick run (v4, Siege scores damped). 60 games, seeds 5000-5059: 0 errors, 0 stalls, median length 35.5.

| Race | Picks |
|---|---|
| Demon | Tyrant 34, Covenant 26, Reaper 0 (before the damping: Tyrant 33 of 40) |
| Fairy | Briar 54, Queen 4, Moonblade 1 |
| Human | Bastion 60 (not mine; its Siege score is undamped) |

Fairy picks are still Briar-heavy. The Assassin and Support base scores in `botPickCls` are small (1 to 3.5) next to about 4.5 for damped Siege. Raising my Assassin and Support scores further would mostly push bots into Duelist, which is already strong.

## 5. Gemini's review: what was applied, and where I departed

Gemini could not review the code (429). Its earlier spec (`ascendancy-review-gemini.md`) was followed in these points:
- **Duelist.** Execution Line uses 18% instead of 25%. The +3 walk uses `mv = speed - 3`, not `mv -= 3` (its §2.6 bug note). Regicide uses the shared `<50%` threshold.
- **Oathkeeper.** The Hallowed Road floor tiles are cut. The Hallowed Banner replacement is used.
- **Tyrant.** Sunder is tower-only and Last Stand applies. Blood Pact doubling and the leech go through `healCls`.
- **Covenant.** The ally sacrifice is cut, as Gemini replaced it: a shield-and-heal Damnation with 3,200 x ult tier shields and a 3,000 heal.
- **Briar.** The root halves all non-Curse hits, including tower true damage (its §2.1.1). Tower suppression uses `Math.min` and never stacks. Briar Fortress stays a ground tank.
- **Moonblade.** 2-turn flight, +40% and ignores armor, Eclipse.
- **Bots.** The Siege pick bias it flagged is damped for my Siege paths.

Departures, and why:
1. **Oathkeeper capstone.** Gemini's version is +200 armor for warriors. `armor()` only reads a path's `arm` for the Lord, and there is no hook. I used 10% less damage from enemy units instead.
2. **Oath Line and Covenant shields go on warriors only.** `hurt()` lets `v.sh` soak the Curse (Gemini's §2.3.1). The shared framework is off-limits, so I kept shields off Lords.
3. **Pit Tyrant: "Last Stand x2 ignores the Tyrant" was dropped.** It breaks the rule that no path bypasses Last Stand.
4. **Moonblade.** The +1 walk was dropped: `speed()` has no hook, and a negative `u.mv` breaks `botStep`. The dodge is 25% instead of 20% to make up for it. A dodge leaves the 100 `LOW` floor, because `takeMul` cannot cancel a blow.
5. **Duelist after tuning.** Damage is x1.05 instead of x1.15 and crit 30% instead of 35%. The sim gate made me tune it.

## 6. Open questions

- **Crown Duelist stays strong (47%, n = 83) after one tune.** It moved only 1.2 points. That suggests the strength is in Execution Line plus the Regicide march, not the passive. Next candidates, untested:
  - cut Execution Line back to 15% (plain Kingsfall) and keep only the +3 walk
  - or make Regicide x1.25
  
  Human is already the strongest race (Bastion 34%).
- **Covenant Warlock is weak (11.2%).** That is within the gate but low, like Glade Queen (11.5%). Shields on warriors only (the Curse workaround) cost it Lord survival. If the framework adds `lbl !== 'Curse'` to the `v.sh` line in `hurt()`, both support paths could shield the Lord.
- **Hooks that would help (not added):**
  - a `speed` hook (Moonblade +1 walk, Briar root without the `mv = 99` trick)
  - an `armor` hook for warriors (Hallowed Banner +200)
  - a post-damage hook (exact Tyrant leech and Moonblade armor pierce)
  - a dodge hook that cancels a blow outright
- **Blood Gate while rooted.** `gateSpots()` does not check `root`. The root just ends when she leaves, which is detected in `begin`. Gemini suggests `!l.root` in `gateSpots`; that is a framework change.
- **Game length.** It is about 36 rounds in this harness on the current base (35 without these paths), against 23 in the 3.2 notes. Worth checking at the integration merge.
