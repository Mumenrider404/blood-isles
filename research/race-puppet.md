# Threadbound (`puppet`): build notes

Branch `race-puppet`. Spec: `research/new-races-proposal-gemini.md` section 2.6, plus the section 5 self-critique (String-Swapper
must not need micro, and the ult that makes enemies hit their allies must stay one click).

## What was built

- **Rules (core.js).** RACE entry `puppet`, KIND `b_stage`, `b_tw_p`, `p_sup`, `p_mid`, `p_carry`, `p_tank`, `p_jung`,
  ULT `plord` (Crimson Marionette Theater), TIER.k `plord` hp `[0.9, 1.26, 1.62]`, SKIN and ULTK entries. All race code is in
  `/* === RACE: puppet === */` blocks; the three Lord paths are in `/* === ASC: puppet === */`.
- **Passive, Loaded Fate.** Your first die each turn shows at least 3. On a turn total of 6 or more, your units hit +600 flat
  (x TIER.all.d: 600 / 840 / 1,080). With the Stage built, the bonus is +1,000 (1,000 / 1,400 / 1,800).
- **Units.** Iron-Joint Doll (tank, Martyr Strings: takes 35% of the damage dealt to your Lord or Carry within 2 tiles).
  Clockwork Shears (jungle, x1.5 on an even roll). Spindle Seamstress (mid, Thread Tether: 40% of the damage shared to the
  nearest foe within 2 tiles for 1 round). Needle-Dancer (carry, +200 per roll point, capped at 9, x tier).
  String-Swapper (support, standard heal aura, Rescue Strings).
- **Buildings.** Crimson Puppet Stage gives 1 free Cursed Die every 3 rounds (within DICE_GAME) and raises the fate bonus.
  Pendulum Needle Tower is a standard tower.
- **Ult.** Target an enemy warrior or Lord within 5 tiles. Threads hit up to 3 enemies (the target and the nearest within 2):
  5,200 / 7,540 / 9,880 each. Each survivor makes one Puppet Strike: its normal damage (x0.85 to 1.15) on its nearest ally in
  its own range, credited to puppet. A survivor with no ally in range is Strangled for 2,000 / 2,900 / 3,800 instead.
- **Paths.**
  - Iron-String Marshal (Siege): Lord life +20%. Dolls guard the Lord from 3 tiles. Hijacked Turret ult: 7,600 x tier on an
    enemy tower within 5 tiles (NOCUT, never the Nexus), then the tower fires one true-damage shot at its owner's nearest unit.
    Capstone Colossal Strings: x1.4 against structures on a total roll of 6 or more.
  - Red-String Assassin: first die at least 4, Lord crit 30%. Severed Cord ult: 7,200 x tier on one target, which is dragged
    up to 2 tiles toward your Lord (BFS over free land) and strikes allies next to its path, else is strangled.
    Capstone Encore of Blood: 20 Cursed Dice a game, and each natural 6 heals the Lord 2,400 (healCls cap 4,000 a round).
  - Loom Weaver (Support): warriors within 3 tiles heal 1,600 x tier at turn start. Units within 3 tiles take no extra crit
    damage. Encore Command ult: the Theater, then your costliest warrior within 4 tiles attacks free and keeps its own attack
    and walk. Capstone Master of the Loom: +2 Cursed Dice at round 16, and on the first total of 12 in a turn every warrior
    gets a 3,600 shield.
- **Bots.** Bots buy, march and cast the race and the paths. pBotUlt picks the Theater target by value. Marshal compares tower
  value against the Theater. Razor marches toward wounded Lords. Rescue Strings is automatic, so bots get it for free.
- **Visuals.** models.js: low-poly porcelain dolls (Lord with top hat, 5 units, Stage with curtains, clock tower). Each unit
  hangs from a control bar on crimson threads. scene.js: SIZE, VO and ult color entries. cut.js: LOOK.plord. ascfx-puppet.js:
  the Lord ult VFX (curtains part, a control bar drops, threads whip onto every threaded enemy, a jerk, then the threads snap).
  It also has pick, top and ult VFX for the three paths, with an emblem glyph per path.
- **Text.** English in core.js, ui.js and index.html. Thai for every new string, float and say message in lang-th.js.

## Numbers (early / mid / late, rounds 1 / 8 / 16)

| | Life | Damage | Range | Cost |
|---|---:|---:|---:|---:|
| Lord | 36,000 / 50,400 / 64,800 | 4,000 / 5,600 / 7,200 | 3 | |
| p_tank | 25,600 / 38,400 / 49,920 | 2,400 / 3,360 / 4,320 | 1 | 350 |
| p_mid | 6,400 / 8,960 / 11,520 | 2,400 / 3,360 / 4,320 | 3 | 280 |
| p_carry | 4,800 / 6,720 / 8,640 | 2,880 / 4,640 / 6,400 (+fan) | 4 | 390 |
| p_sup | 6,800 / 8,840 / 10,880 | 1,200 / 1,680 / 2,160 | 2 | 210 |
| p_jung | 3,520 / 4,160 / 4,800 | 1,760 / 2,080 / 2,400 | 1 | 100 |
| b_tw_p | 22,000 | 1,800 (true) | 3 | 250 |
| b_stage | 32,000 | | | 500 |

Ult threads: 5,200 / 7,540 / 9,880. Strangle: 2,000 / 2,900 / 3,800.

## Departures from the spec, and why

- **String-Swapper (section 5 self-critique).** The manual swap action is replaced by **Rescue Strings**, a reactive passive.
  When an ally would take a single blow above 3,200 (not true damage), a Swapper within 3 tiles swaps places with it. The
  Swapper takes the blow, the ally gets a 6 x S x tier shield, and this happens once a round per Swapper. There is no extra
  click. The Swapper heal is the standard `heal: 2` aura (2,400 base) instead of 1,600, so it follows the shared aura code.
- **Ult stays one click.** Puppet Strike is resolved by the core: an `atk` event with `puppet: 1` plus `hurt()` credited to
  puppet. It never takes control of an enemy unit.
- **Loom crit immunity** reads the last `atk` event to see whether the incoming hit was a crit. If it was, the hit is divided
  by CRIT. No new shared crit hook was added.
- **Encore of Blood** raises the cap by giving 5 extra dice of room (`p.dice -= 5`), not by changing DICE_GAME.
- **Martyr Strings** never redirects Curse, doom, Leviathan or own damage. Rescue shields exclude the Lord because of Curse.
- **The Lord ult VFX** lives in ascfx-puppet.js (`V3.ultX.plord`), so ultfx.js is untouched.
- **Not updated:** tools/handbook and the patch-notes generators.

## Shared hooks (one-line edits in shared code)

- `weapons()`: `d + pFlat(u)`, `r + pReach(u)`, `fx: KIND[u.k].fx || pFx(u)`
- `attack()`: damage `* pHit(u, v)`
- `hurt()`: `d = pTake(v, d, by, par, crit, lbl, tru); if (d < 0) return 0;` before the armor line
- `throwDie`: `const n = pFate(1 + R(6));`
- shrines loop: `if (x.stage) pStage(b, me);`
- `ultSpots`: plord branch. `ultGo`: plord hits branch and the `pTheater` branch.
- `botStep`: `else if (p.rc === 'puppet') return ult(l, pBotUlt(l, S1));`
- models.js `bk` regex: adds `/^p(lord|_)/`
- Test change: `research/ascendancy-poc-tests/fx.js` now filters the 21-path checks to the original 7 races, and adds a check
  for 3 paths per race.

## Tests

- New: `race_puppet.js` (116 ok, quick mode `-e "var PT_QUICK=1"`; the full mode adds a 2-bot game) and `th_puppet.js` (50 ok).
- Existing suites keep their counts: asc 75, asc_e1 136, asc_e2 197, asc_e3 124, fx 11 (was 10, plus the new check).
- th2: 266 ok, 1 failed. The failure was there before this branch (the integrator-reserved Ascension rules string).

## Sims (bot-only 4-seat games, jsc, puppet plus 3 random races from the original 7)

119 games: 89 with the path forced by seed, 30 with the bot's own pick. 0 exceptions. 0 stalls (every game reached a winner).
Game length: median 36 rounds, min 13, max 47.

- **Puppet win rate: 54/119 = 45.4%** (fair share is 25%). The bot-pick subset alone: 13/30 = 43.3%.
- By seat: seat 0 13/28, seat 1 12/25, seat 2 13/32, seat 3 16/34.
- By path: Marshal 19/41 (46%), Loom 22/40 (55%), Razor 13/36 (36%).
- Other races in the same games: demon 25%, mage 25%, fish 24%, human 18%, beast 16%, fairy 7%, dino 5%.
- Mechanics per game, on average: 11 ults, 4.4 Puppet Strikes, 4.4 rescues, 7.5 Martyr redirects, 22.6 Tether shares,
  5.5 Stage dice, 0.5 hijacks.

Per the brief, win rate is a stat only and nothing was rebalanced for it. 45% is high but under the 60% "obviously broken"
line. One bot-behaviour fix was made: Hijacked Turret never fired in the first sims, so the Marshal bot's tower weight was
raised to `d * 2.2`. That is a bot change, not a rules number.

## Browser check

Headless Chrome via CDP, with the worktree served on a free port and the cache disabled.

- Staged scenes: base ult, then pick, top and ult for each path, plus the units, Stage and tower. **0 console errors.**
- The cut-in (cut.js LOOK.plord) plays.
- First visual pass: the control bar hung above the camera view and the curtains read as two big red blocks. Fixed: the bar
  is lower, the threads are thicker and brighter, and the curtains are smaller.
- Bot game from round 7 to round 19 (puppet as Loom vs demon, fairy, dino): ult and Loom pick VFX fired, 0 console errors.
  The in-game ult with Strangled floats is in `game_ult_r7.jpg`.
- Contact sheets: `research/race-puppet-sheets/models.png` (portrait, race icon, units, buildings) and
  `research/race-puppet-sheets/vfx.jpg`.

## Gemini review

Ran `agy` with `gemini-4-carbon-high`, then with `gemini-4-neon-xhigh`. Both returned 429 RESOURCE_EXHAUSTED. The owner then
asked to skip the Gemini step, so this race has no Gemini review.

## Open issues

- Hijacked Turret is rare in bot play (0.5 a game). It needs enemy towers within 5 tiles.
- Razor is the weakest path in bot play (36%). Loom is the strongest (55%).
- The race win rate is about 45% in bot games. Playtest before tuning.
- The ult VFX was re-checked only in the bot game after the fix. The staged shots in vfx.jpg come from before the fix.
- Not updated: tools/handbook and the patch-notes generators.
