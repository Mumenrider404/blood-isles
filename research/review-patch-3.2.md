Review by Claude (Opus 5.5) agent

# Code review: branch patch-3.2 (`1e31b0b..d10ad4c`)

Scope: `core.js`, `ui.js`, `lang-th.js`, `index.html` (scene.js / ultfx.js left out on purpose: other agents are editing them).
Method: read the diff and the code around it, then tested with macOS JavaScriptCore (`jsc -e "load('core.js'); load('tN.js')"`).
The harnesses are in `/private/tmp/claude-501/s/563406897893/scratchpad/review/` (`t1.js` to `t6.js`). Bot stats come from 12 games with 4 bots each, every race included.

Overall: the new rules mostly work. 12 bot games ran with no errors, no stalls (at most 55 botSteps in a turn), and the slowest bot turn took 177 ms. Save/load does not break, because every new field (`u.fort`, `u.forted`, `u.dry`) is a plain JSON value and `SRC` is never stored. The problems are in rule interactions and stale text.

---

## Confirmed bugs (ranked)

### 1. HIGH: The Curse sets off Last Stand, and the Last Stand shield then blocks the Curse
`core.js:304` (`else if (DEF(v) && !v.forted && v.hp < FORT_AT * v.mx) fortify(v)`) and `core.js:300-302` (shield step).

- **Scenario:** from round 16 the Curse (`by = -1`) bleeds every Nexus. Once a Nexus drops below 40%, `hurt()` calls `fortify()`. The Nexus gets a 9,600 shield, and since Curse damage is not true damage, that shield absorbs the next Curse ticks. You also see a "Last Stand" banner and the Nexus hits twice as hard, with no attacker anywhere near.
- **Evidence (t1.js):** `curse dmg 8000: nexus hp 20160 -> 12160, forted=1, fort={"t":3,"sh":9600}, big=Last Stand`, then the next Curse tick: `12160 -> 12160 (shield left 1600)`.
  In 12 bot games (t6.js), **18 of 24 Last Stands came from the Curse**; only 6 came from players. Every Nexus that died was killed by the Curse (t5.js).
  So in practice the feature mostly acts as a free Curse shield and a late-game banner.
- **Fix:** only fortify when a player's blow did it, for example `else if (DEF(v) && by >= 0 && by !== v.o && !v.forted && ...)`. Also let the Curse skip the fort shield: pass `tru` from the Curse call, or skip the `fort.sh` step when `by < 0`.

### 2. MEDIUM: Primordial Rain rules text is stale (5,000 instead of 4,000, and no dry rule)
`index.html:99` and its Thai entry at `lang-th.js:219`.
- The ULT tooltip was updated, but the Rules dialog still says "3 layers flood for 5,000 ..." and never mentions the 1-round dry period. Both the English and Thai versions are stale. The phase scaling of ultimates (×1.4 / ×1.8) is not mentioned next to any of the fixed ultimate numbers either.
- **Fix:** change it to 4,000 and add "a flooded unit cannot be soaked again for 1 round" in both languages. Keep the English key and the Thai dict key byte-identical (the li → dict match is checked below).

### 3. MEDIUM: The tripwire only covers `move()`, so you can enter range other ways without being hit
`core.js:279` (tripwire only runs inside `move`), `core.js:323` (`setDown`), `core.js:382` (Star Gate warp).
- **Scenario:** a Scout Rider carries a carry unit up to the edge of range (the rider takes the shot), then drops the passenger 2 tiles from the Nexus, and the passenger takes nothing. A Mage Lord's Star Gate lands the Lord and allies 2 tiles from an enemy Nexus with no shot. The rules say "the moment an enemy walks within 3 tiles"; for the Star Gate case that reads as a loophole.
- **Evidence (t2.js):** `rider tripwired: 3000` / `passenger dropped at dist 2: dmg 0 (tripwire skipped)` / `Star Gate Lord now at dist 2 from enemy Nexus; dmg taken 0`.
- **Fix:** add a helper `enter(u, from)` that runs `tripwire(u, [from, u.pos])`. Call it in `setDown`, after the Star Gate warp (per warped ally), and when `kill()` drops a passenger. Or decide it is intended and write that in the rules ("only walking in trips it").

### 4. MEDIUM: Creeps get phase life when they respawn, but creeps already alive do not
`core.js:171` (`add()` scales every non-building, creeps included) against `core.js:449` (`phaseTurn` skips `isCreep`) and `core.js:288` (creep damage is never scaled).
- **Evidence (t2.js):** `hound hp early 5600`, `hound hp mid spawn 7560`, and after `phaseTurn` the early hound is still `5600`. Damage is `1600` for both.
- So two hounds standing next to each other have different life, and the patch notes say "hp scales Lords and warriors".
- **Fix:** in `add()` use `if (!KIND[k].b && o >= 0)`. Or scale creeps on purpose everywhere: add them to phaseTurn, and scale their damage and bounty too.

### 5. MEDIUM-LOW: Old 3.1 saves load into 3.2 with the wrong life
`core.js:164` (`G.v` is still `8`) and `ui.js:4` (`saved?.v !== 8`).
- **Scenario:** a game saved under 3.1 (Lord max life 48,000, i.e. 120×S) resumes under 3.2. Until the next phase change the Lord keeps max life 48,000 while its damage already uses the tier. A save resumed at round 16 or later never rescales at all, because phaseTurn only runs on the round the phase turns. The Nexus ring may also still hold buildings.
- **Evidence (t1.js):** `old-save Lord at round 10: mx 48000, expected under 3.2 54000; weapon d 5400 (base 4000)`.
- **Fix:** bump `G.v` to 9 in `newGame` and in `ui.js:4`, so old saves are dropped. Or migrate on load by running the phaseTurn rescale with `ph = phaseOf(G.round)` for every unit.

### 6. LOW: "3 turns" for Last Stand really means about 3 rounds
`core.js:231` (`--u.fort.t` only runs on the owner's turn), plus the rules text, the `fortify` banner and the panel line `Last Stand: shield X, N turns left`.
- The fountain text uses "turn" to mean every player's turn ("600 every turn", 4 times a round). Last Stand uses "turn" to mean the owner's turn. **Evidence (t2.js):** in a 4-player game Last Stand lasted `11 turns = 2.75 rounds`.
- **Fix:** say "for 3 rounds" (or "3 of your turns") in the English text, the Thai text and the panel.

### 7. LOW: The comment on `towers()` says the opposite of what the code does
`core.js:190` says towers fire "at the start of EVERY turn, not only their owner's". The code calls `towers(me)` over `mine(me)`, so only the owner's turn.
- **Evidence (t1.js):** `Nexus of B shot at A's turn start: 0`, `at B's turn start: 3000`. The rules ("then 3,000 every round") match the code, so only the comment is wrong. Fix the comment so nobody "fixes" the code into firing 4 times a round.

### 8. LOW: Bombs never set `SRC`
`core.js:416`. `bomb()` calls `hurt()` with `SRC` still null, so the cut only depends on whether some tank stands in range. Usually that is fine, because the throwing Lord usually counts as the tank. But a Lord under Fae Flight (`wing > 0`) cannot tank, and a tower on the outer ring of the bomb area can sit 4 tiles from the Lord. In both cases the bomb is cut by 70% even though it lands right next to the tower. **Fix:** `SRC = { pos: k }` around the loop, like `blast()` does.

---

## Design holes and suspicions (no test failure, but worth deciding)

1. **Flyers beat towers outright.** Towers cannot aim at flyers (`core.js:193`), but a flyer attacking from inside range is never cut (the `SRC` distance check in `guardCut`). Fairies have 5 flying units, and Saucer, Pteranodon and Ammonite also fly. Evidence (t2.js): a Pixie Archer at 2 tiles hits an Archer Tower for `3627`, and the tower's round shot on it does `0`. Only the Nexus answers flyers. Options: towers hit flyers for 50%, or flyers count as "untanked" against towers.
2. **Summons are not checked as attackers.** `tanks()` excludes Skitterlings, but `guardCut` gives full damage to any `SRC` inside range, Skitterlings included. That is defensible, since they take the shot themselves, but if "summons don't count" was meant like Dota backdoor protection, add `!SRC.wild` to the SRC check.
3. **Auto (`autoFight`, `core.js:325`) knows nothing about towers.** It walks every unit straight into tower and Nexus range and takes the tripwire. The bots learned `danger()`, but a human pressing Auto did not. Cheap fix: skip `go` tiles where `danger(k) >= u.hp`, reusing the bot helper.
4. **Healing does not scale with the phases.** Life and damage go ×1.7 in late game, and the fountain scales, but the potion (8,000), priests (2,400), Moon Well (4,000 / 1,600), Regrowth (800) and Blood Pact (1,200) stay flat. So late-game healing is relatively 40% weaker. The bot's drink threshold `l.mx - 22*S` also creeps up to 87% of max in late game. Decide if that is intended.
5. **Seraphine does not scale** (`(60+20n)*S`), while warriors hit 1.35× and 1.7× harder. She becomes easy prey in mid game.
6. **Curse and fountain in late game:** a Lord standing on its fountain heals 4,000 a round (1,000 × 4 turns), while the Curse deals 2,720 in round 16 and 5,440 in round 17. So the fountain cancels the first Curse round, and with Moon Well a Fairy Lord heals about 8,000 a round. Games still end: the bot games ended on rounds 13 to 23, mostly through the Curse killing Nexuses in rounds 22-23, often several players in the same round, so the order of the Curse loop decides the winner. Worth watching.
7. **Two banners at round 16:** "Late game" and "The Curse awakens" play back to back (2 × 2.1 s), and Last Stand banners can now appear in the middle of a move. `flush()` awaits them one after another, so nothing breaks, but it is slow. Consider merging the round-16 banners.
8. **`SRC` is not exception-safe.** Only `ult()` uses try/finally. `attack()`, `shot()`, `blast()` and `shrines()` set and clear `SRC` without it. No recursion path reassigns it (I checked `kill()`, `fortify()`, and tripwire inside `move()`), so the only risk is an exception leaving a stale `SRC`, which would turn off the 70% cut for the next untanked hit. Low risk; wrap it the same way as `ult()` if you like.
9. **Thai wording:** the tower `t2` says `ยิงยูนิตที่บินไม่ได้`, which can also read as "shoots units that cannot fly". The rules use `ยิงยูนิตที่บินอยู่ไม่ได้`. Use that, or `ยิงยูนิตที่บินอยู่ไม่โดน`.
10. **The fountain does not heal passengers** (`u.load` is not in `G.U`). Minor.

## Checked and found fine

- **Save/load:** all new fields survive JSON. `SRC` and `EV` are not in `G`. The Last Stand `fort` object round-trips.
- **phaseTurn with riders:** it includes `u.load`. Dead Lords are already gone from `G.U`. It runs before the Curse in `seaPhase`, so the Curse sees the scaled Lord.
- **Potions:** they use the current `mx` correctly.
- **Towers during the truce:** `towers()` and `tripwire()` both check `peace()`.
- **Bots:** `botStep` returns true only after an attack, a buy, a roll or a move (if the tripwire kills the mover, that is still progress). `danger()` and `covered()` are cheap, at most 2-3 structures each. No stall in 12 games.
- **Translations:** all 26 `<li>` rule strings in `index.html` have an exact Thai key, including the curly ’ in "player’s". These all match their regexes: the new top-bar segments (`Round N · Mid game`), `Last Stand: shield X, N turns left`, `X makes a Last Stand`, `X's Last Stand fades` (greedy `(.+)` keeps "Player 1's Nexus" whole), `Cannot be soaked yet`, the phase banners and the Last Stand banner. `I18N.data` uses `Object.assign`, so `t2` is translated.
- **Name collisions:** none of the new globals (`SRC`, `DEF`, `aim`, `shot`, `tanks`, `dry`, `FOUNT`, `TIER`) clash with ui/scene/ultfx/cut/stage.
- **Numbers vs text:** Nexus 7.5×400 = 3,000 and towers 4.5×400 = 1,800. Fountain 600 / 800 / 1,000. Last Stand 40% / 20% / −40% / ×2. Untanked ×0.3 means "70% less". Lord 100×400 = 40,000. Curse round 16. TIER 1.35 / 1.7 (life, damage) and 1.4 / 1.8 (ultimates, towers). All match the help text, except the items above.
