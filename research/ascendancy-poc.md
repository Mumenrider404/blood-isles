Built by Claude (Opus 5.5) agent

# Lord Ascendancy: proof of concept (3 paths)

Branch `poc/ascendancy`. Design source: `research/lord-ascendancy-proposal.md`. Test and sim scripts: `research/ascendancy-poc-tests/`.

## 1. What was built

| Part | What it does |
|---|---|
| Path pick at round 8 | At the start of a player's first turn in round 8 (`ASC_PICK = PHASE_AT[0]`) the Lord must pick a path before rolling. `roll()` refuses while `needAsc(i)` is true. Bots pick inside `botStep()`. If a human's turn clock runs out, the recommended path (`botPickCls`) is picked, then the turn ends. |
| Hidden until round 9 | Effects apply at once. The UI shows the path name only to its owner during round 8 (`clsSeen`). At the start of round 9 a "Paths revealed" banner lists every path. |
| Capstone at round 16 | `topOn(u)` turns true at `ASC_TOP = PHASE_AT[1]`. A "Capstones awaken" banner lists them. |
| Races without paths | Alien, Mage, Dinosaur and Leviathan skip the pick (`pathsOf(rc)` has no built entry). |
| Pick dialog | `<dialog id="asc">` with 3 cards: the built path plus the 2 other paths of that race from the proposal, greyed out as "Not in this build yet". The Roll button becomes "Choose your path". "Look at the map" closes the dialog, and the button opens it again. |
| Unit panel and shop | Lord panel: path, role tag, passive, capstone name and state ("from round 16" / "active"), Souls. Shop header: path line. ULT button tooltip and the roll banner use the variant name (for example "Kingsfall: Ram Line"). Ult targeting hint per variant. |
| Thai | Every new string is in `lang-th.js`: `data.CLS` (names, tags, texts, hints; `role` stays English because code reads it), the `text` map, and the `re` regexes for strings with numbers or names. `lang.js` `I18N.data` now also translates the `CLS` table. Checked by `th2.js` (69 checks). In the headless browser, the only untranslated string left was a typed player name. |
| Save/load | New fields: `G.asc`, `G.P[i].cls`, `G.P[i].clsR`, `u.souls`, `u.hr` (heal budget). All are plain JSON inside `G`, so `save()` keeps them. Tested by a JSON round trip. |

### The 3 paths (numbers as built)

| | Bastion Marshal (Human, Siege) | Soul Reaper (Demon, Assassin) | Glade Queen (Fairy, Support) |
|---|---|---|---|
| Passive (round 8) | Lord life x1.15 (mid 64,400), armor 800 -> 1,200, tower and Nexus shots on the Lord x0.8 | Damnation range 3 -> 4; +100 gold for every kill made by the Lord | Fairy warriors within 2 of the Lord dodge 35% (25% elsewhere); allies beside the Lord heal 1,200 at turn start |
| Ult variant | **Ram Line**: Kingsfall line stops at 6 tiles. Structures take no 70% untanked cut and +10% of their full life. **A Nexus keeps only 50%** of the uncut blow, and its bonus is 5%. Last Stand still cuts 40% | **Reap Chain**: if Damnation kills a warrior, the curse jumps to the nearest enemy warrior within 2 tiles of it: dies if at 50% life or less, otherwise takes 8,000 x ult tier. On a Lord: 30% of life left (was 25%) | **Sanctuary**: target any ally within 3, the Lord included: untouchable for 2 turns (a Lord for 3). Allies within 2 of the target heal 3,000 x ult tier. Untouchable warriors cannot tank (existing `aim` rule) |
| Capstone (round 16) | **Siege Standard**: Lord hits structures x1.5, warriors within 2 of the Lord x1.25 | **Soul Harvest**: each warrior killed by Damnation (chain included) is a Soul, up to 5: Lord damage +5% and life +2,000 each | **Fairy Ring**: Sanctuary also makes allies beside the target untouchable for 1 turn |

Worked numbers (unit-tested, mid game, ult tier 1.45):
- Ram Line on a full 24,000 tower with no tank: (6,000 + 3,600) x 1.45 + 2,400 = **16,320**. Plain Kingsfall: 13,920 x 0.3 = 4,176.
- Ram Line on a full 48,000 Nexus with no tank: ((6,000 + 7,200) x 1.45 + 2,400) x 0.5 = **10,770**. Plain Kingsfall: 5,742.
- Nexus shot on a Bastion Lord: 3,000 x 1.5 x 0.8 = 3,600. Tower: 1,800 x 1.5 x 0.8 = 2,160.
- Reap Chain on a healthy Shield Champion: 8,000 x 1.45 - 400 armor = 11,200.
- Sanctuary heal: 4,350 on warriors. On the Lord it is capped by `CLS_HEAL`.

### Patch 3.2 rules respected

- Tower and Nexus shots stay true damage. Bastion's 0.8 is applied in `shot()` before `hurt(..., tru)`.
- The 70% untanked cut stays. Only Ram Line skips it, through the `NOCUT` flag read in `guardCut()`. On a Nexus it becomes 0.5 (`NEX_NOCUT`), so **no path deals more than 50% uncut damage to a Nexus**. Last Stand x0.6 always applies.
- Tripwire, fountain and Curse are unchanged. The Curse still hits through Sanctuary (tested).
- Summons: no path creates or changes summons. Tanking still requires `!u.wild`.
- TIER scaling: life via `lordMx(u, ph)` (`KIND.lord.hp x tierU x path hp + Souls x 2,000`), used in `add()` and `phaseTurn()`. Ult numbers use `tierOf(...,'ult')`.
- Heal cap: `healCls()` caps path heals on a Lord at `CLS_HEAL = 4,000` a round (Sanctuary on the Lord, Soul life gain). Blood Pact, fountain, Moon Well and potions are not counted, as the proposal says.
- No constant is named `CAP`. The new constants are `ASC_PICK`, `ASC_TOP`, `CLS_HEAL`, `NEX_NOCUT` and `NOCUT`.

## 2. Files and functions

| File | Changes |
|---|---|
| `core.js` | `CLS` table (3 built entries + 6 `soon` stubs), `pathsOf`, `ascOn`, `needAsc`, `clsOf`, `topOn`, `clsSeen`, `ascend`, `healCls`, `botPickCls`, `lordMx`, `kfRays`, `standard`, `dodgeOf`, `reap`, `soul`. Hooks in: `newGame` (`G.asc = 1`), `add`, `ultOf` (variant name), `auras` (Queen heal), `shot` (twIn), `guardCut` (NOCUT), `weapons` (Souls), `armor`, `hurt` (dodge), `kill` (bounty), `attack` (Siege Standard), `ultSpots`, `ult`, `ultGo` (Ram Line, Reap Chain, Sanctuary), `phaseTurn`, `roll` (lock), `seaPhase` (reveal and capstone banners), `botStep` (pick, ult use, movement), `module.exports`. |
| `ui.js` | `pathTxt`, `ascDlg`, `ascAuto`, `PATHC`; `DO.asc`, `DO.path`; the Roll button, ULT hint, roll banner, shop header, clock auto-pick, flush handling of the `ascend` event. |
| `index.html` | `#asc` dialog and its CSS (3 columns, 1 column below 820 px), one Rules line. |
| `lang.js` | `I18N.data` also covers `CLS`. |
| `lang-th.js` | `data.CLS`, new `text` entries, new `re` entries. |

Bot logic:
- **Pick**: `botPickCls` follows the proposal's formula. With one built path per race, it always returns that path.
- **Bastion ult**: picks the 6-tile line by worth, counting towers, Nexus and Lords as 3.
- **Reaper ult**: the old weighting, plus 3,000 if a chain target stands within 2.
- **Queen ult**: scores each ally by the healing it would get. It adds +30 for its own Lord below 50% (or below 70% with a foe within 4), and price/40 for a threatened warrior below 40%. It casts at a score of 8 or more.
- **Movement**:
  - A Siege Lord with at least 4 units counts as a tank in the danger score.
  - An Assassin Lord's raid radius is 7 instead of 5.
  - A Support Lord gets the aura positioning weight.
  - Added beyond the proposal: a Bastion Lord in late game marches on enemy structures if it has an army and more than 60% life.

## 3. Deviations from the proposal, and why

1. **One path per race, two shown locked.** The task asked for the 3 PoC paths only. As a result the "choice" is forced for now, and `botPickCls` is only exercised trivially.
2. **Nexus under Ram Line.** The proposal says the Nexus "takes half of the bonus". The global rule in its Risks section ("no path deals more than 50% uncut damage to a Nexus") is stricter. I applied that rule: the whole uncut blow on a Nexus is halved, and the bonus is 5%.
3. **Souls count only from round 16.** I took the capstone text literally: Souls are a capstone effect, and banking them from round 8 would feed snowball. Side effect: Souls are rare (section 4).
4. **Soul life gain heals and counts toward the 4,000 cap.** Raising max life without healing would show the Lord as wounded. Raising both without a cap would be an uncapped heal.
5. **The pick is hidden in the UI only.** Stats change at once, so others can see a +15% life bar or 1,200 armor in round 8. In hot-seat play everyone shares one screen anyway. The ult banner shows the base ult name when a bot rolls in round 8.
6. **No save version bump.** The proposal suggested v 8 -> 9, which would discard old saves. Instead, old saves have no `G.asc`, keep the old rules for that whole game (`ascOn()` is false), and stay loadable. New games always have `asc: 1`.
7. **No 3D crest over the Lord and no new VFX.**
   - The path is shown in the panel, dialog and shop.
   - Reap Chain uses an `atk` event with `fx: 'scream'` from the corpse tile.
   - Sanctuary on a warrior plays the Fae Flight cast animation on the Lord. The target gets the ward effect and a "Sanctuary" float.
8. **Siege Standard and the Ram Line bonus apply to every structure**, not only towers and the Nexus. Other structures had no cut to begin with.
9. **Reap Chain only jumps to enemy players' warriors**, not to jungle creeps or Seraphine.
10. **Curse vs Untouchable** was already fixed in Patch 3.2 (`lbl !== 'Curse'`). I verified it rather than changing it.

## 4. Test and sim results

### Unit and regression tests (JavaScriptCore)

| Suite | Result |
|---|---|
| `asc.js` (new): pick timing and lock, hidden and reveal, banners, phase recompute, every number in section 1, Last Stand under Ram Line, Siege Standard, Reaper range, bounty, chain both branches, Lord 30%, Souls cap, life and damage, heal cap, Queen dodge (seeded), aura heal, Sanctuary durations and heal, untouchable cannot tank, Fairy Ring on/off, Curse through Sanctuary, bot ult use (Bastion line, Queen saving her Lord), JSON save round trip, old-save behaviour | **75 ok, 0 failed** |
| `th2.js` (new): all CLS data translated, roles untouched, 27 new UI strings | **69 ok, 0 failed** |
| Existing `unit2.js`, `rain.js`, `fount.js`, `summon.js` | 14 / 7 / 86 / 3 ok, 0 failed |
| Existing `review/t3.js` (12 random 4-bot games) | 0 stalls, 0 errors |
| Headless Chrome (`browser.py`, en and th) | Dialog opens on resume at round 8, pick works, Roll comes back, panel shows the path and 1,200 armor. No console errors. |

### Sims: four bots, paths on vs off

Each game seats Human, Demon and Fairy, plus one of Alien, Mage, Dinosaur or Leviathan, in shuffled seats. `Math.random` is seeded per game, so the "off" and "on" runs of a seed share their race mix and seats. They diverge from round 8. Same seeds give identical results (checked: two runs matched exactly).

**Required run: 50 games, seeds 1000-1049, final code**

| Race | Off | On | Change |
|---|---|---|---|
| Human | 28.0% (14/50) | 30.0% (15/50) | +2.0 |
| Demon | 20.0% (10/50) | 26.0% (13/50) | +6.0 |
| Fairy | 16.0% (8/50) | 16.0% (8/50) | 0.0 |
| 4th seat (pooled) | 36% (18/50) | 28% (14/50) | -8.0 |

- Mean length: 21.66 -> 21.54 rounds (paired change -0.12, 95% CI [-0.64, +0.40]).
- All 50 games reach round 16 in both runs.
- **Pass on both criteria** (each race within ±8 points, length change at most 2 rounds).

**Extra run for noise: 200 games, seeds 5000-5199, final code**

| Race | Off | On | Change | 95% CI |
|---|---|---|---|---|
| Human | 31.0% | 32.5% | +1.5 | [-7.6, +10.6] |
| Demon | 13.0% | 14.5% | +1.5 | [-5.2, +8.2] |
| Fairy | 19.0% | 18.5% | -0.5 | [-8.1, +7.1] |

- Mean length: 21.18 -> 20.87 rounds (paired change -0.32, CI [-0.64, +0.01]).
- 98-99% of games reach round 16.

**Noise caveat.** With 50 games a race's win rate has a standard error of about 6 points, so the change between two runs has one of about 8.5 points. The 8-point gate is at the noise floor. An earlier 50-game run (before the late-game Bastion march was added) showed Human at **+8.0**, exactly on the line, while the matching 200-game run showed +3.0. Read the 50-game results as "no large effect", not as a measured balance. The 4th-seat races have small samples (8-57 games each) and say nothing.

Path activity per 200 "on" games:
- **Ram Line**: 2.57 casts a game, about 13,800 structure damage per cast.
- **Nexus kills by Bastion players**: 7, against 11 by Humans with paths off. Ram Line does not melt Nexuses.
- **Reap Chain**: jumped on 79 of 523 casts (15%). 49 of 200 games produced at least one Soul; only 4 reached 5.
- **Sanctuary**: 160 casts, 45 of them on warriors.
- **Siege Standard**: 7 Lord hits and 10 boosted warrior hits in 200 games. Before the late march was added: 0 in 50 games.

## 5. Known issues

- **Siege Standard is nearly invisible in bot games.** Bot Lords guard home, and the Curse drains late Lords below the 60% life the march needs. Soul Harvest is also thin (25% of games). This matches the proposal's own worry that capstones have little time to matter.
- **No real choice yet:** one built path per race.
- **The pick is visible through stats** (section 3, item 5).
- **VFX mismatch** for Sanctuary on a warrior, and the chain animation is generic (section 3, item 7).
- **Bot-only evidence.** Humans will use Sanctuary and Ram Line better than these heuristics do. The win-rate gate says little about human play.
- **Pre-existing bug, not fixed and unrelated to paths:** `review/t5.js` crashes in the Mage bot ult branch when no enemy Nexus exists (`goal` is undefined in `botStep`).

## 6. Next steps for the other 18 paths

1. **Do first:** finish all 3 paths for Human, Demon and Fairy, so the pick is a real choice and `botPickCls` is tested. These are Crown Duelist and Oathkeeper (S, M), Pit Tyrant and Covenant Warlock (M, M), Briar Warden and Moonblade (M, S). The `soon` stubs already sit in `CLS` and `lang-th.js` with names and tags.
2. **Hook points already exist** for most fields:
   - stat fields (`hp`, `arm`, `twIn`, `dodge`, `rng`, `bounty`, `lordPct`)
   - `NOCUT` for any siege ult (Sunder, Lance, Siege Gate, Storm Surge, Quake must keep `NEX_NOCUT`)
   - `healCls` for every Lord heal (Tyrant, Duelist, Titan, Apex, Starblade, Abyssal)
   - `clsSeen` and the dialog for display
3. **Before about 8 paths, switch to the hook table** from proposal self-critique item 7 (`CLS[id].on = { atk, hurt, begin, ult }`). Otherwise `clsOf()` checks spread through 15 functions; there are 9 hook sites already.
4. **Leave Chronomancer (multi-turn stun) for last**, as the proposal says, or use its "stun 1 + slow" alternative.
5. **Revisit the capstone timing** using the numbers above: either capstone at round 12, or fold part of it into the passive.
6. **Measure with 200+ paired games per change, not 50.**

## 7. Self-critique

- **The pass on the sim gate is weak evidence.** The 50-game gate cannot detect a 5-point shift, and one earlier 50-game run sat exactly on +8 for Humans. I added the 200-game paired run to get a usable confidence interval, but even that only rules out changes above about 10 points.
- **I tuned bot behaviour while measuring.** The late Bastion march was added after seeing Siege Standard fire 0 times. It is a small, gated change and the final numbers were re-run with it. Still, it shows that bot behaviour, not the path numbers, decides most of what the sims measure.
- **The capstones are mostly decorative in this game's pacing.** The data backs the proposal's concern: Siege Standard fired 17 times in 200 games. Playtesting with humans should decide whether capstones stay at round 16.
- **The forced single choice per race** means the dialog's best feature (a meaningful pick) is not tested at all.
- **Hidden pick vs instant stats is a real contradiction in the proposal.** I kept "effects at once" and hid only the name. Revealing and applying both at round 9 would be cleaner, at the cost of one round of power.
- **Code density:** core.js lines got longer. The `ultGo` Kingsfall line with `NOCUT` in a `try/finally` is correct but hard to read. A hook table would be easier to maintain.
