> Analysis by Gemini (gemini-4-neon-xhigh) of sims run by Claude (Opus 5.5). Raw data and scripts were in a scratch folder and are not kept in the repo. Applied in commit ebb615f (TIER, round-1 income, Curse vs Fae Flight, Curse ties).

# Blood Isles — Patch 3.2 `TIER` Scaling & Balance Analysis

Data analyzed: 7 configurations (`A_default` through `G_flat`), 50 four-bot games each (**350 games**, **1,400 player-seats**, **1,050 eliminations**), cross-referenced against [core.js](core.js), [run.js](run.js), [configs.json](configs.json), and [summary.json](summary.json).

---

## Executive Summary

1. **The Curse is far too dominant and hard-caps every game at Round 23.** Across all 350 games, **30.0% (105/350)** end on exact Round 23 and **58.0% (203/350)** end via a Late-game `seaPhase` elimination. Because cumulative Curse damage hits 112% of Lord HP at Round 22 and **exact 100% of untouched Nexus HP + Last Stand shield (57,600) at Round 23**, tuning `TIER` is currently compressed against a hard clock—and a stable-sort tiebreak bug in [core.js](core.js#L322) awards **67.7% (86/127, $p = 0.0006$)** of `seaPhase`-ended games to Seats 2–3 over Seats 0–1.
2. **Three telemetry quirks in [run.js](run.js) distort raw `summary.json` shares** and must be separated before interpreting phase identity:
   - **Curse misattribution:** `seaPhase()` emits `ev('sea')`, then creeps/Seraphine emit `ev('atk')`, and Curse emits no event before `hurt()`. Consequently, Curse damage and Curse kills are logged under `'angel'` whenever Seraphine attacked that round, or `'creep'` when a creep attacked. Proof: **0** `'creep'` eliminations occur in Rounds 1–15 vs **94** in Rounds 16–23—including **39 impossible Nexus (`core`) eliminations** by stationary creeps that spawn $\ge 5$ tiles from every Nexus.
   - **Doom overkill inflation:** `ult_zlord` (`Devour`) and `ult_dlord` (`Damnation`) log `TOP_HIT = 99,999` per warrior execute, inflating raw Early damage by **14.9%–27.2%** (`21.0%` pooled).
   - **Crumble kills:** Killing a Lord/Nexus emits `ev('die')` for all remaining units/buildings of that player under the killing `src`, inflating kill counts for elimination finishers.
3. **Best tested configs:** **`F_roles`** and **`C_strong`** are the only configs that meaningfully escape the Round 23 Curse wall (`18%` and `16%` R23 endings vs `32%–38%` elsewhere), and **`F_roles`** is the **only** config where Carries genuinely scale up across phases (`30.4% → 32.3% → 35.3%` of warrior damage; `37` eliminations vs `23` in `A_default`, $p = 0.043$) while Junglers taper (`30.5% → 27.1% → 18.5%`).
4. **Real race imbalance (pooled $N = 350$, $\chi^2_6 = 39.21, p = 10^{-6}$):** Individual 50-game configs have massive binomial noise ($\text{SE} \approx 8.1\text{ pp}$ per race, expected null RMS $\approx 7.6\text{ pp}$), so per-config spreads mostly reflect sampling noise. Pooled across all 350 games, three races genuinely deviate from 25%: **Mage (`36.8%`, $p = 0.00012$)** dominates pre-Curse games (`45.5%` in $R \le 20$), while **Demon (`13.5%`, $p = 0.00012$)** and **Dino (`16.4%`, $p = 0.0070$)** consistently lag. **Fairy (`27.4%` overall)** is artificially propped up by Curse immunity during `Fae Flight` (`10.7%` in $R \le 20$ vs `33.3%` in $R \ge 21$, $p = 0.0011$).

---

## 1. Comparison of the 7 `TIER` Configurations

### 1.1 Config Matrix ([configs.json](configs.json))

| Config | `hp` [E, M, L] | `d` [E, M, L] | `ult` [E, M, L] | `tw` [E, M, L] | Role Overrides |
|---|---|---|---|---|---|
| `A_default` | `[1, 1.35, 1.7]` | `[1, 1.35, 1.7]` | `[1, 1.4, 1.8]` | `[1, 1.4, 1.8]` | — |
| `B_mild` | `[1, 1.2, 1.4]` | `[1, 1.2, 1.4]` | `[1, 1.3, 1.6]` | `[1, 1.3, 1.6]` | — |
| `C_strong` | `[1, 1.5, 2.0]` | `[1, 1.5, 2.0]` | `[1, 1.6, 2.2]` | `[1, 1.5, 2.0]` | — |
| `D_glass` | `[1, 1.2, 1.4]` | `[1, 1.4, 1.8]` | `[1, 1.5, 2.0]` | `[1, 1.4, 1.8]` | — |
| `E_tanky` | `[1, 1.5, 2.0]` | `[1, 1.25, 1.5]` | `[1, 1.4, 1.8]` | `[1, 1.5, 2.0]` | — |
| `F_roles` | `[1, 1.35, 1.7]` | `[1, 1.35, 1.7]` | `[1, 1.4, 1.8]` | `[1, 1.4, 1.8]` | Carry `d:[0.9,1.4,1.9]`, Tank `hp:[1,1.45,1.9]`, Jungle `d/hp:[1.1,1.3,1.5]`, Support `hp:[1,1.3,1.6]` |
| `G_flat` | `[1, 1, 1]` | `[1, 1, 1]` | `[1, 1, 1]` | `[1, 1, 1]` | — |

*(Note: `A–E` and `G` all have Early = `1.0` across all four stats; only `F_roles` alters Early stats. Any Early-phase variation among `A–E, G` is pure sampling noise.)*

---

### 1.2 Pacing: End-Round Distribution, First Elimination, Last Stands & Ult Tempo

| Config | End Med [IQR] | End Mean (SD) | Range | Mid ($\le 15$) | Late (16+) | R16–20 | R21–22 | Exact R23 | 1st Out Med (Mean) | Gap (End−1st) | LS / Game | Ults / Game [E, M, L] | Ults / Player-Rnd [E, M, L] |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| `A_default` | 21.0 [19.0–23.0] | 20.38 (2.93) | 13–23 | 8% (4) | 92% | 32% (16) | 22% (11) | **38% (19)** | 13.0 (13.42) | 6.96 | 1.42 | 7.1 / 6.9 / 3.4 | 0.25 / 0.24 / 0.23 |
| `B_mild` | 21.0 [19.0–23.0] | 20.52 (2.55) | 13–23 | 6% (3) | 94% | 40% (20) | 22% (11) | **32% (16)** | 13.0 (13.32) | 7.20 | 1.58 | 7.8 / 7.5 / 3.3 | 0.28 / 0.26 / 0.22 |
| `C_strong` | **19.0** [18.0–22.0] | **19.38** (2.89) | 11–23 | 10% (5) | 90% | **50% (25)** | 24% (12) | **16% (8)** | **11.0** (12.20) | 7.18 | **1.20** | 7.4 / 6.7 / 3.2 | 0.26 / 0.24 / 0.27 |
| `D_glass` | 22.0 [18.0–23.0] | 20.44 (2.85) | 13–23 | 8% (4) | 92% | 32% (16) | 24% (12) | **36% (18)** | 12.0 (12.32) | **8.12** | 1.74 | 7.3 / 6.5 / 3.3 | 0.26 / 0.23 / 0.24 |
| `E_tanky` | 22.0 [20.0–23.0] | 20.72 (2.81) | 12–23 | 6% (3) | 94% | 30% (15) | 30% (15) | **34% (17)** | **14.5** (15.04) | **5.68** | **2.00** | 7.5 / 7.5 / 4.4 | 0.27 / 0.25 / 0.25 |
| `F_roles` | **20.0** [18.0–22.0] | **19.66** (2.94) | 12–23 | 12% (6) | 88% | 40% (20) | 30% (15) | **18% (9)** | **11.0** (12.30) | 7.36 | 1.28 | 7.4 / 7.0 / 2.7 | 0.26 / 0.25 / 0.22 |
| `G_flat` | 22.0 [19.2–23.0] | 20.76 (2.78) | 11–23 | 6% (3) | 94% | 30% (15) | 28% (14) | **36% (18)** | 13.0 (13.56) | 7.20 | 1.82 | 7.3 / 7.5 / 3.5 | 0.26 / 0.27 / 0.21 |
| **Pooled (350)** | **21.0** | **20.27** | **11–23** | **8.0% (28)** | **92.0%** | **36.3% (127)** | **25.7% (90)** | **30.0% (105)** | — | — | **1.58** | — | — |

**Key Pacing Findings (including race-composition controls):**
Because random race draws vary across 50-game samples (e.g., `C_strong` drew 37 Mages and 26 Fairies, while `G_flat` drew 22 Mages and 29 Fairies, and `E_tanky` drew 37 Fairies), we checked OLS config effects controlling for seat race counts (`reference = A_default`):
- **`C_strong` and `F_roles` genuinely break the R23 wall, even after controlling for race draw.** Compared to `A_default`:
  - `F_roles` reduces exact-R23 finishes by **−22.1 pp** ($p = 0.0087$), cuts `seaPhase`-ended games from `64%` to `40%` (race-adjusted **−24.0 pp**, $p = 0.0118$), cuts `core` eliminations in half (`11` vs `22`, $p = 0.034$), and pulls 1st elimination earlier by **−1.44 rounds** ($p = 0.043$).
  - `C_strong` reduces exact-R23 finishes by **−18.9 pp** ($p = 0.0227$), cuts `seaPhase`-ended games to `46%` (race-adjusted **−17.0 pp**, $p = 0.070$), and shortens mean end round by **−0.85 rounds** (raw −1.00, $p = 0.079$; vs `E_tanky` −1.34 rounds, $p = 0.019$; vs `G_flat` −1.38 rounds, $p = 0.015$).
- **`D_glass` is a counterintuitive trap:** Despite a fast 1st elimination (`12.32`, −1.40 rounds race-adjusted vs `A_default`, $p = 0.045$), `D_glass` still piles up at Round 22–23 (`med 22.0`, `36%` R23, longest `end − 1stOut` gap at **8.12 rounds**). Why? With `hp` at only `1.4x`, fragile armies wipe each other out (and die to towers/Seraphine: Seraphine stays alive into Late in `76.1%` of `D_glass` games vs `51.1%` in `C_strong`), while **flat healing** (`Moon Well` 4,000, `Blood Potion` 8,000, `Field Priest` 2,400) represents a much larger % of `1.4x` Lord HP (`7.1%/turn` for Moon Well vs `5.0%` at `2.0x`), letting surviving Lords stall to the Curse wall.
- **`E_tanky` stalls Mid game:** 1st elimination is pushed to **14.5 median / 15.04 mean** (+1.62 rounds vs `A_default`, $p = 0.034$; +2.84 vs `C_strong`, $p = 0.0003$), driving **111/150 (74%)** of eliminations into Late game and pushing `Last Stands/game` to a high of **2.00**.
- **Last Stand is mostly a Round 21 Curse artifact:** Across every config, `LS/game` jumps **2.2× to 9.6×** once games cross Round 21: in games ending `< R21`, `LS/game` is only **0.28–1.00** (`0.30` in `A_default`/`B_mild`, `0.28` in `G_flat`); in games reaching `R21+`, `LS/game` jumps to **2.17–2.75** because pure Curse drops every untouched Nexus below 40% HP on exact Round 21.
- **Ult frequency per living player is constant across phases:** Raw `ults/game` drops from `7.1–7.8` (Early) to `2.7–4.4` (Late) purely because Late lasts fewer rounds (`4.5–5.9` vs `7.0` Early / `7.9` Mid) with fewer living players. Normalized per living player-round, ults hold flat at **0.21–0.28/player-round** across all phases and configs.

---

### 1.3 Race Balance & Honest Statistical Noise Analysis

#### Per-Config Win Rates (with 95% Wilson CIs) and Noise Benchmarks

In a 4-player game, a fair race has a **25.0%** win rate per seat. At $N = 50$ games, each race averages only $200/7 \approx 28.6$ appearances, giving a single-race binomial standard error of **$\text{SE} = \sqrt{0.25 \times 0.75 / 28.6} = 8.1\text{ pp}$** and a 95% Wilson CI of **`[12.2%, 42.1%]`** (width **29.9 pp**) even for a perfectly balanced 25% race! Accounting for the $\sum w_r = 50$ game constraint, the expected **pure-noise RMS deviation** across 7 fair races at $N = 50$ is **7.5–7.8 pp**.

| Config | Human | Demon | Beast | Mage | Dino | Fish | Fairy | Spread | RMS (Null) | $\chi^2_6$ ($p$) |
|---|---|---|---|---|---|---|---|---:|---:|---:|
| `A_default` | 11.4% (4/35)<br>`[4.5, 26.0]` | 25.8% (8/31)<br>`[13.7, 43.2]` | 25.0% (4/16)<br>`[10.2, 49.5]` | 31.4% (11/35)<br>`[18.6, 48.0]` | 31.8% (7/22)<br>`[16.4, 52.7]` | 25.8% (8/31)<br>`[13.7, 43.2]` | 26.7% (8/30)<br>`[14.2, 44.4]` | 20.4 pp | 6.3 pp (7.8) | 4.82 (0.567) |
| `B_mild` | 26.9% (7/26)<br>`[13.7, 46.1]` | **6.9% (2/29)\***<br>`[1.9, 22.0]` | 20.7% (6/29)<br>`[9.8, 38.4]` | **41.4% (12/29)\***<br>`[25.5, 59.3]` | 13.3% (4/30)<br>`[5.3, 29.7]` | 34.5% (10/29)<br>`[19.9, 52.7]` | 32.1% (9/28)<br>`[17.9, 50.7]` | 34.5 pp | 11.3 pp (7.5) | 13.89 (0.031) |
| `C_strong` | 36.1% (13/36)<br>`[22.5, 52.4]` | 12.0% (3/25)<br>`[4.2, 30.0]` | 33.3% (6/18)<br>`[16.3, 56.3]` | **40.5% (15/37)\***<br>`[26.3, 56.5]` | 15.0% (3/20)<br>`[5.2, 36.0]` | 15.8% (6/38)<br>`[7.4, 30.4]` | 15.4% (4/26)<br>`[6.2, 33.5]` | 28.5 pp | 11.2 pp (7.8) | 14.12 (0.028) |
| `D_glass` | 23.3% (7/30)<br>`[11.8, 40.9]` | 16.1% (5/31)<br>`[7.1, 32.6]` | 27.3% (6/22)<br>`[13.2, 48.2]` | 24.2% (8/33)<br>`[12.8, 41.0]` | 9.5% (2/21)<br>`[2.7, 28.9]` | 35.7% (10/28)<br>`[20.7, 54.2]` | 34.3% (12/35)<br>`[20.8, 50.8]` | 26.2 pp | 8.7 pp (7.6) | 7.42 (0.284) |
| `E_tanky` | 19.2% (5/26)<br>`[8.5, 37.9]` | 12.0% (3/25)<br>`[4.2, 30.0]` | 30.0% (9/30)<br>`[16.7, 47.9]` | 38.7% (12/31)<br>`[23.7, 56.2]` | 13.0% (3/23)<br>`[4.5, 32.1]` | 25.0% (7/28)<br>`[12.7, 43.4]` | 29.7% (11/37)<br>`[17.5, 45.8]` | 26.7 pp | 9.1 pp (7.6) | 8.42 (0.209) |
| `F_roles` | 33.3% (7/21)<br>`[17.2, 54.6]` | 12.5% (3/24)<br>`[4.3, 31.0]` | 31.2% (10/32)<br>`[18.0, 48.6]` | 33.3% (11/33)<br>`[19.8, 50.4]` | 21.2% (7/33)<br>`[10.7, 37.8]` | 22.2% (6/27)<br>`[10.6, 40.8]` | 20.0% (6/30)<br>`[9.5, 37.3]` | 20.8 pp | 7.4 pp (7.6) | 5.43 (0.490) |
| `G_flat` | 20.0% (7/35)<br>`[10.0, 35.9]` | **7.4% (2/27)\***<br>`[2.1, 23.4]` | 33.3% (12/36)<br>`[20.2, 49.7]` | **54.5% (12/22)\***<br>`[34.7, 73.1]` | 10.7% (3/28)<br>`[3.7, 27.2]` | 21.7% (5/23)<br>`[9.7, 41.9]` | 31.0% (9/29)<br>`[17.3, 49.2]` | **47.1 pp** | **14.8 pp** (7.6) | **20.24 (0.0025)** |
| **Pooled (350)** | **23.9% (50/209)**<br>`[18.6, 30.1]` | **13.5% (26/192)\***<br>`[9.4, 19.1]` | **29.0% (53/183)**<br>`[22.9, 35.9]` | **36.8% (81/220)\***<br>`[30.7, 43.4]` | **16.4% (29/177)\***<br>`[11.7, 22.5]` | **25.5% (52/204)**<br>`[20.0, 31.9]` | **27.4% (59/215)**<br>`[21.9, 33.8]` | **23.3 pp** | **7.3 pp (2.8)** | **39.21 ($10^{-6}$)** |

*\*95% Wilson CI excludes 25.0%.*

**Critical Noise Verdict:**
- Across the 7 configs, **no single race has statistically significant cross-config win-rate heterogeneity** ($\chi^2_6$ per race: `human` $p=0.26$, `demon` $p=0.40$, `beast` $p=0.94$, `mage` $p=0.38$, `dino` $p=0.40$, `fish` $p=0.55$, `fairy` $p=0.65$). At $N = 50$, you **cannot** reliably rank `A_default` (`RMS 6.3 pp`) ahead of `F_roles` (`7.4 pp`) or `D_glass` (`8.7 pp`) on race balance alone; only `G_flat` (`RMS 14.8 pp`, `spread 47.1 pp`, $p = 0.0025$) clearly degrades balance—because unscaled `1.0x` HP lets Mage (`54.5%`) blow up armies with flat `8,000` `Star Gate` + `Star Spire`.
- **Pooled across all 350 games**, the real balance hierarchy is unmistakable (exact two-sided binomial $p$ vs 25%):
  - **Overpowered:** **Mage `36.8%`** ($p = 0.00012$).
  - **Underpowered:** **Demon `13.5%`** ($p = 0.00012$) and **Dino `16.4%`** ($p = 0.0070$).
  - **Within noise of 25%:** Beast `29.0%` ($p = 0.23$), Fairy `27.4%` ($p = 0.43$), Fish `25.5%` ($p = 0.87$), Human `23.9%` ($p = 0.75$).

#### Which Races Win Early vs Late? (Pooled $N = 350$)

| Race | Win Rate $R \le 15$ ($N=28$) | Win Rate $R \le 20$ ($N=155$) | Win Rate $R \ge 21$ ($N=195$) | Diff ($R\!\ge\!21 - R\!\le\!20$, $p$) | Exact R23 WR ($N=105$) | Combat-End WR ($N=147$) | SeaPhase-End WR ($N=203$) | Mean / Med Winning Round |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **Mage** | **48.8%** (20/41) | **45.5%** (65/143) | 20.8% (16/77) | **−24.7 pp** ($0.0003$) | 9.7% (3/31) | **47.2%** (60/127) | 22.6% (21/93) | **17.74 / 18.0** |
| **Fish** | 10.0% (1/10) | 26.6% (25/94) | 24.5% (27/110) | −2.1 pp ($0.74$) | 23.1% (12/52) | 27.7% (23/83) | 24.0% (29/121) | 20.40 / 21.0 |
| **Human** | 23.1% (3/13) | 24.4% (21/86) | 23.6% (29/123) | −0.8 pp ($0.89$) | 21.4% (12/56) | 24.4% (20/82) | 23.6% (30/127) | 20.48 / 21.0 |
| **Dino** | 18.8% (3/16) | 18.1% (15/83) | 14.9% (14/94) | −3.2 pp ($0.57$) | 9.6% (5/52) | 17.9% (14/78) | 15.2% (15/99) | 19.97 / 20.0 |
| **Beast** | 8.3% (1/12) | 21.8% (17/78) | **34.3%** (36/105) | +12.5 pp ($0.065$) | **40.0%** (24/60) | 23.6% (17/72) | 32.4% (36/111) | 21.06 / 22.0 |
| **Demon** | **0.0%** (0/13) | **7.5%** (6/80) | 17.9% (20/112) | +10.4 pp ($0.039$) | 17.5% (11/63) | **6.0%** (5/83) | 19.3% (21/109) | 21.58 / 22.0 |
| **Fairy** | **0.0%** (0/7) | **10.7%** (6/56) | **33.3%** (53/159) | **+22.6 pp** ($0.0011$) | **35.8%** (38/106) | **12.7%** (8/63) | **33.6%** (51/152) | **22.29 / 23.0** |

This split exposes two opposing game-breaking dynamics:
- **Mage is an Early/Mid buzzsaw:** When Mage is in a game, average game length drops **2.07 rounds** (`19.20` vs `21.27`). Mage wins **48.8%** of Mid-ending games and **47.2%** of combat-ended games via `Star Gate` (8,000×ult AoE + stun + army teleport), `Arcane Font` (+10 energy/turn) rushing `Star Spire` (`+30.9k` Mid / `+26.0k` Late `other` damage), `Battle Sage` (`d=8` Support!), and cheap `Apprentice` (`180g`, `d=7`).
- **Fairy is a Curse-wall exploiter:** **79.7% (47/59)** of Fairy's wins happen on Rounds 22–23. Fairy is present in **71.4% (75/105)** of R23 games vs **38.4% (94/245)** of $R<23$ games, stretches games by **+1.84 rounds** (`21.22` vs `19.38`), and triples `core` eliminations (`0.62` vs `0.21`/game) and `Last Stands` (`2.01` vs `1.17`). Why? `Fae Flight` (`v.wing > 0`) blocks Curse damage completely ([core.js](core.js#L213)), `Moon Well` heals Lord `+4,000/turn`, and 4/5 Fairy warriors fly (ignoring Towers, Creeps, and Seraphine) with 25% dodge. In combat-ended games, Fairy wins only **12.7%**.
- **Beast** also thrives at Round 23 (**40.0%** WR) thanks to `Regrowth` (`+800/turn` to Lord and all units) and `Brood Hive` swarms, while **Demon** wins only **6.0%** of combat-ended games (`Damnation` is single-target, ignores `TIER.ult`, deals diminishing `25% current HP` to Lords, and averages just **0.21–0.68 kills/appearance** per phase).

#### Per-Race Damage per Phase (Pooled $N = 350$, Config-Adjusted OLS per Round + Exact Ult Rates)

Because game-level `dmg[p]` sums all 4 seats (except `ult_<lordkey>`, which is exact per race), the table below reports: (1) **config-adjusted OLS marginal damage per round per seat** (controlling for phase length so Mage's shorter games don't bias Late totals), and (2) **exact per-appearance per-round `ult_<lordkey>` damage**.

| Race | Early Non-Doom/rnd (Warr/rnd) | Mid Non-Doom/rnd (Warr/rnd) | Late Non-Doom/rnd (Warr/rnd) | Exact `ult` dmg/app/rnd [E / M / L] | Primary Damage Signature (OLS Total / Seat) |
|---|---:|---:|---:|---:|---|
| **Beast** | **20,034** (5,676) | **50,995** (15,410) | **62,943** (19,118) | **11,780 / 19,705 / 21,574** | Global `Orbital Ray` + `w_Jungle` Skitterlings (`119.7k`) |
| **Human** | 16,266 (7,318) | 29,479 (15,266) | 46,987 (**24,456**) | 4,780 / 5,637 / 6,187 | Balanced Carry (`87.7k`), Mid (`70.3k`), Support (`66.7k`) |
| **Mage** | 17,054 (7,049) | 36,373 (13,719) | 37,535 (5,692)* | 6,874 / 14,726 / 17,878 | `Star Gate` + Carry (`120.0k`) + `Star Spire` `other` (`43.6k`); Wisp `w_Jungle = 0` |
| **Fish** | 15,901 (5,032) | 27,789 (7,603) | 31,806 (9,848) | 2,576 / 4,082 / 3,664† | `Primordial Rain` + `Fossil Reef` in `turnstart` (`150.6k`) |
| **Fairy** | 7,927 (6,203) | 17,161 (13,221) | 37,436 (23,478) | 0 / 0 / 0 (`Fae Flight`) | Late-surviving Carry (`124.2k`) + Lord (`77.1k`) + Mid/Sup |
| **Demon** | 8,741 (6,668) | 17,865 (12,817) | 28,618 (18,046) | 8,645 / 6,481 / 6,252‡ | Low real DPS; `ult_dlord` raw total inflated by `99,999` executes |
| **Dino** | 10,728 (**7,447**) | 17,342 (13,463) | 27,129 (18,944) | 19,604 / 19,067 / 17,322‡ | `w_Jungle` (`94.8k`); `ult_zlord` raw total heavily inflated by `99,999` executes |

*\*Mage Late `Warr/rnd` reflects selection: when Mage fails to close by Mid and reaches Late, Mage armies are often already losing/depleted. †`ult_flord` logs only 3-stack floods; Rain ticks log under `turnstart` (`+40.7k/+93.4k/+51.6k` when Fish is present). ‡Includes `TOP_HIT = 99,999` overkill (`dmg/kill ≈ 100k–163k` on warrior executes).*

---

### 1.4 Phase Identity: Damage & Kill Shares Across Early / Mid / Late

#### Raw vs. Non-Doom Player Combat Damage Shares (Pooled & Key Configs)

Because `ult_zlord` + `ult_dlord` doom overkill is **21.0% / 10.5% / 7.2%** of pooled raw damage (E/M/L) and Late `seaPhase` (Curse + Angel + Creep) balloons to **16.7%–27.1%**, comparing both **Raw** shares (matching `summary.json`) and **Player Combat (Non-Doom, Excl. `seaPhase`)** shares reveals what actually happens in fights:

| Config | Phase | Raw: Warr / Lord / Ult / Tw+Nx / Sea | Player Combat (excl. Doom & Sea): **Warr (Carry / Jung / Mid) \| Lord \| UltND \| Tw+Nx** | Non-Doom dmg / Player-Rnd |
|---|---|---|---:|---:|
| **`A_default`** | Early | 40.0 / 9.6 / 35.8 / 3.8 / 4.8% | **49.8%** (16.8 / 11.9 / 6.6) \| 12.0% \| **26.1%** \| 4.7% | 13,969 |
| | Mid | 42.4 / 10.9 / 29.7 / 5.7 / 4.8% | **50.4%** (16.6 / 13.7 / 6.9) \| 12.9% \| **22.1%** \| 6.7% | 30,741 |
| | Late | 41.6 / 5.4 / 22.1 / 5.5 / **20.2%** | **59.8%** (19.1 / 14.6 / 9.1) \| 7.8% \| **17.1%** \| 7.9% | 57,926 |
| **`B_mild`** | Early | 37.8 / 8.6 / 41.1 / 3.0 / 4.7% | **48.8%** (14.1 / 12.7 / 7.0) \| 11.1% \| **30.0%** \| 3.8% | 14,059 |
| | Mid | 39.1 / 9.9 / 32.3 / 5.2 / 5.9% | **48.8%** (14.8 / 13.3 / 7.2) \| 12.4% \| **22.9%** \| 6.5% | 28,332 |
| | Late | 38.6 / 5.3 / 22.2 / 5.0 / **23.4%** | **53.9%** (14.4 / 13.4 / 11.0) \| 7.4% \| **24.0%** \| 7.0% | 53,244 |
| **`C_strong`** | Early | 35.3 / 8.5 / 43.5 / 2.9 / 4.3% | **48.3%** (17.2 / 11.0 / 6.9) \| 11.7% \| **28.6%** \| 3.9% | 14,017 |
| | Mid | 43.1 / 10.9 / 28.8 / 4.9 / 4.5% | **49.9%** (16.1 / 12.9 / 7.2) \| 12.6% \| **22.9%** \| 5.7% | 37,257 |
| | Late | 44.6 / 4.9 / 24.0 / 4.7 / **16.7%** | **57.0%** (17.5 / 12.1 / 10.8) \| 6.3% \| **24.1%** \| 6.0% | 78,907 |
| **`D_glass`** | Early | 38.0 / 8.2 / 42.4 / 2.9 / 4.4% | **51.4%** (17.2 / 12.6 / 7.0) \| 11.0% \| **28.1%** \| 3.9% | 13,400 |
| | Mid | 42.0 / 10.7 / 29.6 / 5.7 / 5.3% | **49.5%** (15.7 / 13.3 / 6.5) \| 12.6% \| **23.2%** \| 6.7% | 31,667 |
| | Late | 47.3 / 5.6 / 20.2 / 3.8 / **19.0%** | **63.3%** (18.6 / 14.7 / 12.2) \| 7.4% \| **18.6%** \| 5.1% | 57,888 |
| **`E_tanky`** | Early | 38.0 / 9.2 / 40.4 / 2.4 / 4.4% | **48.5%** (17.1 / 11.7 / 7.1) \| 11.7% \| **29.5%** \| 3.0% | 13,891 |
| | Mid | 43.1 / 9.8 / 29.1 / 6.7 / 5.1% | **48.8%** (15.2 / 14.0 / 5.9) \| 11.1% \| **25.5%** \| 7.6% | 32,169 |
| | Late | 41.0 / 5.1 / 23.1 / 4.0 / **22.4%** | **56.8%** (18.1 / 14.1 / 9.6) \| 7.1% \| **24.6%** \| 5.5% | 63,173 |
| **`F_roles`** | Early | 34.4 / 7.8 / 47.4 / 2.3 / 4.1% | **50.0%** (15.2 / **15.3** / 6.0) \| 11.4% \| **29.3%** \| 3.3% | 13,988 |
| | Mid | 41.4 / 9.5 / 31.8 / 5.6 / 5.5% | **50.0%** (16.2 / 13.5 / 6.9) \| 11.4% \| **24.3%** \| 6.7% | 33,530 |
| | Late | 44.0 / 4.9 / 24.5 / 3.9 / **19.1%** | **64.2%** (**22.7** / **11.9** / 13.4) \| 7.1% \| **17.7%** \| 5.7% | 61,676 |
| **`G_flat`** | Early | 36.7 / 8.5 / 43.6 / 2.6 / 4.8% | **51.5%** (15.2 / 13.6 / 8.1) \| 12.0% \| **27.4%** \| 3.6% | 13,402 |
| | Mid | 39.3 / 9.3 / 33.2 / 4.4 / 6.7% | **48.4%** (13.4 / 14.5 / 6.8) \| 11.5% \| **25.9%** \| 5.4% | 25,062 |
| | Late | 37.2 / 5.8 / 21.1 / 3.0 / **27.1%** | **55.8%** (15.3 / 13.0 / 10.8) \| 8.8% \| **22.2%** \| 4.6% | 39,282 |

#### Warrior Role Curve (Share of Warrior Damage: Early $\to$ Mid $\to$ Late)

| Config | Carry (`E → M → L`, $\Delta$) | Jungle (`E → M → L`, $\Delta$) | Mid (`E → M → L`, $\Delta$) |
|---|---:|---:|---:|
| `A_default` | 33.7 → 32.9 → 32.0% (−1.7 pp) | 23.9 → 27.1 → 24.4% (+0.4 pp) | 13.2 → 13.7 → 15.2% (+2.0 pp) |
| `B_mild` | 29.0 → 30.4 → 26.7% (−2.3 pp) | 26.0 → 27.3 → 24.9% (−1.1 pp) | 14.4 → 14.8 → 20.4% (+6.0 pp) |
| `C_strong` | 35.6 → 32.3 → 30.7% (−4.9 pp) | 22.8 → 25.8 → 21.2% (−1.6 pp) | 14.3 → 14.5 → 19.0% (+4.7 pp) |
| `D_glass` | 33.4 → 31.8 → 29.3% (−4.1 pp) | 24.4 → 26.9 → 23.2% (−1.3 pp) | 13.6 → 13.2 → 19.3% (+5.7 pp) |
| `E_tanky` | 35.3 → 31.2 → 31.9% (−3.4 pp) | 24.0 → 28.7 → 24.8% (+0.8 pp) | 14.6 → 12.0 → 16.9% (+2.2 pp) |
| **`F_roles`** | **30.4 → 32.3 → 35.3% (+4.9 pp)** | **30.5 → 27.1 → 18.5% (−12.0 pp)** | **12.0 → 13.8 → 20.9% (+8.9 pp)** |
| `G_flat` | 29.4 → 27.6 → 27.4% (−2.0 pp) | 26.4 → 30.0 → 23.2% (−3.2 pp) | 15.8 → 14.1 → 19.4% (+3.6 pp) |

**Answers to the Phase Identity Questions:**
1. **Do Carries rise late?** **Only in `F_roles`.** In all 6 uniform configs (`A–E, G`), Carry's share of warrior damage actually **declines** from Early to Late (−1.7 to −4.9 pp), while `Mid` rises (+2.0 to +6.0 pp) because expensive AoE/flying Mids accumulate later and fragile Carries die in Mid/Late skirmishes. Only `F_roles` (`Carry.d: [0.9, 1.4, 1.9]`, `Jungle: [1.1, 1.3, 1.5]`) produces a true Carry hyper-scaling curve (**+4.9 pp** share of warrior damage; **15.2% → 22.7%** of player combat damage; **37** total Carry eliminations vs **23** in `A_default`, $p = 0.043$; Late Carry elims **20.7%** vs **8.5%**, $p = 0.020$) paired with an Early-dominant, Late-tapering Jungle (**+5.6 pp** Early vs `A_default`, $p = 0.0125$; **−12.0 pp** E→L).
2. **Do Ults rise late?** **In raw *per-player-round* damage yes, in *share* no.** Non-doom ult damage per player-round rises `2.2×` in `A_default` (`3,436 → 7,662`) and `4.1×` in `C_strong` (`3,784 → 15,683`), while in `G_flat` it stalls at `1.8×` (`3,446 → 6,190`). However, **warrior armies grow in headcount** from Early to Late (`4.1×` dmg/PR in `A_default`, `5.8×` in `C_strong`), whereas each player still has only **one Lord** (`~0.24` ults/player-round). Thus non-doom ult share of player combat damage **falls from Early to Late in every config** (pooled `28.5% → 23.8% → 21.4%`), and ult kill share drops roughly in half (`18.0–25.3%` Early $\to$ `8.8–14.5%` Late). Only `C_strong` (`ult: 2.2x`) reverses the Mid→Late dip (`22.9% → 24.1%`), at the cost of `ult_alord` spiking to `55,915/app/rnd` (`4.68×` Early).
3. **Do Towers and the Nexus matter?** **Minimally in damage/kills, mostly as bot deterrence.** Across all 7 configs, `tower + nexus` accounts for just **2.3%–3.8%** Early, **4.4%–6.7%** Mid, and **3.0%–5.5%** Late raw damage (`3.0%–7.9%` of player combat damage), **0.9%–3.5%** of kills, and only **7 of 1,050 eliminations (0.67%: 5 tower, 2 nexus)**. Scaling `tw` from `1.0` (`G_flat`: `3,671` Tw+Nx dmg/rnd Late) to `1.8–2.0` (`A_default`/`C_strong`: `9,550–9,996` dmg/rnd Late) preserves deterrence against larger Late HP pools (`botStep` penalizes stepping into tower danger by `-60` if lethal or `-10 * dg / u.hp`, and `UNTANKED = 0.3` prevents unsieged sniping), which is why combat Nexus kills are nearly zero—but towers cannot shoot flying units (`!isFly(u)`), giving Fairies free siege immunity.

---

### 1.5 Elimination Causes & Why the Curse Dominates Everything

| Config | Pre-Curse Elims (R1–15) | Late Elims (R16–23) | Lord / Core | Core via `seaPhase` | Late `seaPhase` Elims (`curse` + `angel` + `creep`) | Final Elim via `seaPhase` (R16+) | Top Combat Elim Sources (`Carry` / `Lord` / `Ults` / `Tw+Nx`) |
|---|---:|---:|---:|---:|---:|---:|---:|
| `A_default` | 56 | 94 | 128 / 22 | 20 / 22 | **56 / 94 (59.6%)** (`28 + 13 + 15`) | **64%** (32/50) | 23 / 19 / 11 / 3 |
| `B_mild` | 55 | 95 | 131 / 19 | 19 / 19 | **54 / 95 (56.8%)** (`16 + 25 + 13`) | **66%** (33/50) | 20 / 27 / 15 / 0 |
| `C_strong` | 69 | 81 | 137 / 13 | 12 / 13 | **38 / 81 (46.9%)** (`17 + 9 + 12`) | **46%** (23/50) | 19 / 25 / 17 / 1 |
| `D_glass` | 62 | 88 | 129 / 21 | 20 / 21 | **47 / 88 (53.4%)** (`18 + 19 + 10`) | **62%** (31/50) | 20 / 25 / 17 / 0 |
| `E_tanky` | 39 | 111 | 123 / 27 | 23 / 27 | **61 / 111 (55.0%)** (`18 + 17 + 26`) | **60%** (30/50) | 23 / 17 / 14 / 2 |
| `F_roles` | 63 | 87 | 139 / 11 | 11 / 11 | **38 / 87 (43.7%)** (`18 + 14 + 6`) | **40%** (20/50) | **37** / 22 / 16 / 1 |
| `G_flat` | 46 | 104 | 120 / 30 | 29 / 30 | **63 / 104 (60.6%)** (`17 + 34 + 12`) | **68%** (34/50) | 16 / 25 / 10 / 0 |
| **Pooled (1,050)** | **390** | **660** | **907 / 143** | **134 / 143 (93.7%)** | **357 / 660 (54.1%)** (`132 + 131 + 94`) | **58.0%** (203/350) | **158 / 160 / 100 / 7** |

#### Mathematical & Empirical Verdict on the Curse: **Yes — It Is Far Too Dominant**

In [core.js](core.js#L320-L322), Curse ticks for `n = (round - 16) * 4 + 4` times `400` true damage every round (`* tierU(l, 'hp')` on Lords, `* 1` on Nexuses):
- **Every untouched Lord** takes `4%, 8%, 12%, 16%, 20%, 24%, 28%` = **112% of max HP by Round 22** (identical % across all `TIER` configs!).
- **Every untouched Nexus** (`120*S = 48,000 HP`) drops to `30%` on Round 21 (`84*S` cum damage), auto-triggering **Last Stand** (`+24*S = 9,600` shield; Last Stand's 40% damage cut does **not** apply because `by = -1`, [core.js](core.js#L215)), and hits `144*S = 57,600` = **exact 0 HP on Round 23**.

The empirical footprint in the 350 games is stark:
1. **Zero combat Nexus kills before Late:** `0/390` pre-Curse eliminations are `core`. Across all 350 games, only **9/143 (6.3%)** `core` eliminations are dealt by player units (`4 w_Carry, 3 w_Tank, 1 w_Mid, 1 w_Support`); **134/143 (93.7%)** happen in `seaPhase` during R19–23, with **112/124 (90.3%)** of Round 23 eliminations being `core` collapses and **0/124** non-`seaPhase` eliminations on Round 23!
2. **Every game ends $\le 23$, and 55.7% (195/350) end on R21–23** (`30.0%` on exact R23). Over half of all games (**58.0%**) are ended by `seaPhase`, not combat, and **14.6% (51/350)** end with simultaneous multi-eliminations on the final round (`17.1%` of R23 games).
3. **Seat-order tiebreak corruption ($p = 0.0006$):** Analyzing all 214 games where the winner's race appears once in `rc` (so winner seat is unambiguously known):

| Game Subset | $N$ | Seat 0 | Seat 1 | Seat 2 | Seat 3 | $\chi^2_3$ ($p$) |
|---|---:|---:|---:|---:|---:|---:|
| **Combat-ended** | 87 | 17 (19.5%) | 28 (32.2%) | 22 (25.3%) | 20 (23.0%) | 2.98 (`0.395` — fair) |
| **`seaPhase`-ended (R16+)** | 127 | 25 (19.7%) | 16 (12.6%) | **44 (34.6%)** | **42 (33.1%)** | **17.28 (`0.0006`)** |
| **Exact R23 `final_core`** | 58 | 10 (17.2%) | 6 (10.3%) | **23 (39.7%)** | **19 (32.8%)** | **12.76 (`0.0052`)** |

Because `.sort((a, b) => a.hp - b.hp)` is stable, tied untouched Nexuses die in `G.U` insertion order (`Seat 0 → 1 → 2 → 3`), crowning the highest surviving seat before its equally doomed Nexus is ticked.

4. **What this means for tuning `TIER`:**
   - **Right-censoring hides real Late scaling:** `E_tanky`, `G_flat`, `B_mild`, `D_glass`, and `A_default` all compress into the same 20.4–20.8 mean end round because the R23 wall truncates every slower config.
   - **Curse masks race weakness and rewards stall:** You cannot tune Fairy (`10.7%` pre-R21 vs `33.3%` R21+), Beast (`40.0%` at R23), or Late scaling cleanly while 58% of games are decided by an un-dodgeable R22–23 HP-check + seat-order coinflip.
   - **Higher `TIER` (`1.8–2.0`) currently acts as an indirect anti-stall buff** because scaling HP/damage up shrinks flat healing and lets combat finish *before* R22—which is why `C_strong` and `F_roles` look much healthier than `G_flat`/`B_mild`/`D_glass`.

---

## 2. Recommended `TIER` Configuration

### Ready-to-Paste JS Block (drop-in for [core.js](core.js#L83-L87))

```js
const TIER = {
  all: { hp: [1, 1.4, 1.8], d: [1, 1.4, 1.8], ult: [1, 1.45, 1.9], tw: [1, 1.5, 2.0] },
  role: {
    Carry:   { d:  [0.9, 1.45, 2.0] },
    Tank:    { hp: [1.0, 1.5, 1.95] },
    Jungle:  { hp: [1.1, 1.3, 1.5], d: [1.1, 1.3, 1.5] },
    Support: { hp: [1.0, 1.3, 1.6] },
  },
  k: {
    mlord: { ult: [0.85, 1.15, 1.45] },
    dlord: { hp: [1.1, 1.5, 1.9], d: [1.1, 1.5, 1.9] },
    zlord: { hp: [1.1, 1.5, 1.9], ult: [1.1, 1.6, 2.1] },
  },
};
```

### Justification (Why Each Number Is Defensible and Not Overfit)

1. **`TIER.all`: `hp: [1, 1.4, 1.8], d: [1, 1.4, 1.8], ult: [1, 1.45, 1.9], tw: [1, 1.5, 2.0]`**
   - Splits the difference between `A_default`/`F_roles` (`1.35/1.7`) and `C_strong` (`1.5/2.0`), capturing the two configs that reliably break the R23 Curse wall (`16%–18%` R23 vs `32%–38%` in `A/B/D/E/G`).
   - Keeps `hp` and `d` matched (`1.4 / 1.8`) rather than `D_glass` (`1.4 hp / 1.8 d`, which caused fragile armies to wipe and stall to `36%` R23) or `E_tanky` (`2.0 hp / 1.5 d`, which delayed 1st elimination to `14.5` and spiked `LS` to `2.00`).
   - `ult: [1, 1.45, 1.9]` keeps ults slightly ahead of `hp` (`1.9` vs `1.8`) so Late ult impact doesn't fade as hard as in `A_default` (`17.1%` player combat share), without `C_strong`'s `2.2x` spike (where `Orbital Ray` jumped `4.68×` Early→Late and Mage hit `40.5%`).
   - `tw: [1, 1.5, 2.0]` matches `C_strong`, keeping tower/Nexus deterrence scaling with Late warrior HP (`2,700/3,600` tower shots, `4,500/6,000` Nexus shots) while remaining non-stalling.

2. **`TIER.role` (Direct Evolution of `F_roles`, Proven Against `A_default`)**
   - **`Carry: { d: [0.9, 1.45, 2.0] }`**: `F_roles` (`[0.9, 1.4, 1.9]`) was the **only** config where Carry damage share rose Early→Late (`+4.9 pp` of warrior damage; `37` vs `23` eliminations, $p = 0.043$; Late elims `20.7%` vs `8.5%`, $p = 0.020$). Scaling Late slightly to `2.0` against `1.8` base HP preserves that `+11%` Carry lethality edge (`2.0 / 1.8 = 1.11`, matching `F_roles`'s `1.9 / 1.7 = 1.12`).
   - **`Jungle: { hp: [1.1, 1.3, 1.5], d: [1.1, 1.3, 1.5] }`**: Proven in `F_roles` to create a clean Early-tempo / Late-falloff curve (`30.5% → 27.1% → 18.5%`, $+5.6\text{ pp}$ Early vs `A_default`, $p = 0.0125$) and gently keeps Beast's `Brood Hive` Skitterlings (`a_jung`) in check Late.
   - **`Tank: { hp: [1.0, 1.5, 1.95] }`**: Keeps frontline tanks scaling above `1.8` base HP (`1.95 / 1.8 = 1.08`, matching `F_roles`'s `1.9 / 1.7 = 1.12`) as Carry damage hits `2.0x`, and subtly aids Demon (`Pit Colossus`) and Dino (`Ankylo`).
   - **`Support: { hp: [1.0, 1.3, 1.6] }`**: Carried over from `F_roles`, where Support's Late warrior-damage share dropped from `16.6%` to `12.7%` ($p = 0.017$), preventing backline healers and Mage's `Battle Sage` from becoming too durable.

3. **`TIER.k` (Strictly Limited to the 3 Pooled Statistically Significant Outliers, $p < 0.01$)**
   - **`mlord: { ult: [0.85, 1.15, 1.45] }`**: Mage is the lone statistically proven OP race (`36.8%` pooled, $p = 0.00012$; `45.5%` in $R \le 20$). Trimming `Star Gate`'s `8,000` AoE from `[8k, 11.6k, 15.2k]` to `[6.8k, 9.2k, 11.6k]` blunts its Early/Mid wipeout (`7.4–12.7` Mid kills/app) without breaking its teleport+stun identity.
   - **`dlord: { hp: [1.1, 1.5, 1.9], d: [1.1, 1.5, 1.9] }`**: Demon is the weakest race (`13.5%` pooled, $p = 0.00012$; `6.0%` in combat-ended games). Crucially, **`TIER.k.dlord.ult` is intentionally omitted** because `ultGo()` in [core.js](core.js#L269) does **not** call `tierOf('dlord', 'ult')`—an `ult` override would be a dead no-op! Buffing `dlord` `hp` and `d` (`+10%` Early, scaling to `1.9x`) directly improves Demon's frontline combat survival and Lord brawling (and because Lord Curse scales with `tierU(l, 'hp')`, it creates zero Curse exploit).
   - **`zlord: { hp: [1.1, 1.5, 1.9], ult: [1.1, 1.6, 2.1] }`**: Dino is significantly underpowered (`16.4%` pooled, $p = 0.0070$). Dino Lord must walk into range 2 to `Devour`; extra combat HP plus stronger Lord-roar damage (`6,000 × ult`: `[6.6k, 9.6k, 12.6k]`; note `zlord.ult` only scales the Lord hit, not warrior executes) directly rewards its melee brawler niche.
   - **Why no overrides for Human (`23.9%`), Fish (`25.5%`), Beast (`29.0%`), or Fairy (`27.4%`):** None differ significantly from 25% ($p \ge 0.23$), and Fairy's split (`10.7%` pre-R21 vs `33.3%` R21+) is a Curse rule bug—nerfing Fairy in `TIER.k` would break it once the Curse is fixed.

---

## 3. Non-`TIER` Changes & Next 3 Simulation Experiments

### 3.1 Priority Non-`TIER` Code Changes (All Data-Backed)

| Priority | System / File | Evidence from Data & [core.js](core.js) | Concrete Change |
|---|---|---|---|
| **P0** | **Curse ramp, `wing` bypass & tiebreak** ([core.js](core.js#L213), [L320–L322](core.js#L320-L322)) | 100% of games end $\le 23$; **30.0%** end on exact R23; **58.0%** end via `seaPhase`; **93.7%** of Nexus kills are `seaPhase`; Fairy wins `33.3%` in R21+ vs `10.7%` in $R \le 20$ via `v.wing > 0` immunity; Seats 2–3 win **67.7%** of `seaPhase` endings ($p = 0.0006$) due to stable sort. | Move `CURSE` from `16` to **`19`**; halve ramp to `((r - CURSE) * 2 + 2) * S`; make Curse **ignore `v.wing > 0`**; apply `0.5×` Curse to Nexuses (or Lords only); randomize ties in `seaPhase` sort (`a.hp - b.hp \|\| Math.random() - 0.5`) or resolve simultaneous lethal ticks by army net worth. |
| **P0** | **Telemetry fixes** ([run.js](run.js#L10-L18), [core.js](core.js#L219), [L234](core.js#L234), [L320](core.js#L320)) | 94 Late `'creep'` elims (39 on Nexuses!) & inflated `'angel'` Late share (`19.0%` in `G_flat`) from missing Curse event; `99,999` `TOP_HIT` adds `21%` phantom Early damage; elimination-crumble `ev('die')` inflates kill counts; tower shots hijack `soak`/`psn` attribution in `begin()`. | Emit `ev('curse')` before the Curse loop and `ev('dot')`/`ev('sig')` in `begin()`/`shrines()`/`blast()`; log effective damage `Math.min(prevHp, d)` in `ev('hurt')`; tag crumble deaths `{ crumble: 1 }` and exclude from `kills`; record eliminated race & winner seat in `run.js`. |
| **P1** | **Seraphine (Angel) scaling & flyer targeting** ([core.js](core.js#L312-L318), [L327](core.js#L327)) | Unscaled `56k` HP / `2,800` AoE causes Late survival to swing from **85.1%** (`G_flat`) & **80.9%** (`B_mild`) down to **51.1%** (`C_strong`); clean Mid elims = `30/381 (7.9%)`; `!isFly(u)` makes 4/5 Fairy warriors completely immune. Also `add()` scales respawned creep HP while `phaseTurn()` skips live creeps. | Scale Seraphine HP, regen, and AoE damage with `TIER.all.hp` / `TIER.all.d` (at spawn & in `phaseTurn()`); allow Seraphine to hit flying units (e.g., at 50% or full damage); align creep HP handling in `add()` and `phaseTurn()`. |
| **P1** | **Round-1 Seat 0 income bug** ([core.js](core.js#L178)) | `begin(true)` skips Round-1 gold/food/energy for Seat 0 (`if (!first \|\| G.round > 1)`), while Seats 1–3 receive full Round-1 income (`+100g`, `+20/+30f`, `+0/+10e`). Seat 0 wins only `19.6%` overall (`42/214`). | Change line 178 to `if (G.round > 1)` so all 4 seats start symmetrically on Round 1. |
| **P1** | **Scale flat kit mechanics & fix `dlord` ult** ([core.js](core.js#L163), [L181](core.js#L181), [L209](core.js#L209), [L269](core.js#L269)) | `dlord` (`Damnation`) ignores `TIER.ult` and gets `0.21–0.68` kills/app (`13.5%` WR); flat `Thick Hide` (`-200`, Dino `16.4%` WR), `Ward Witch` (`3,200` shield), poison (`800/turn`), and heals (`Moon Well` `4,000`, `Blood Potion` `8,000`, `Regrowth` `800`) shrink as `TIER` scales up (and heals over-dominate at low `TIER.hp`). | Make `dlord` scale with `TIER.ult` (e.g., `Math.ceil(v.hp * 0.25 * tierOf('dlord', 'ult'))` + execute below 25% HP, or splash 1 tile); scale flat heals, shields, poison, and `Thick Hide` with `TIER.all.hp`/`d` (or convert `Thick Hide` to `10%` DR); trim Mage's `Battle Sage` attack (`8 → 6`) or `Star Gate` stun (warriors only / radius 1). |
| **P2** | **Tower/Nexus relevance vs flyers & bot sieging** ([core.js](core.js#L167), [L360–L368](core.js#L360-L368)) | Towers + Nexus cause only `7/1,050 (0.67%)` elims and `9/1,050 (0.86%)` combat Nexus falls; towers ignore flyers completely. | Allow towers to hit flying units at `50%` damage (reducing Fairy's free siege pass) and relax `botStep`'s tower-danger aversion slightly when pushing with a Tank (`covered(k)`). |

---

### 3.2 Next 3 Simulation Experiments to Best Reduce Uncertainty

**Sample Size Prerequisite:** At $N = 50$ games (`~28.6` apps/race), per-race SE is **8.1 pp** (95% CI width **29.9 pp**), making config-vs-config race comparisons statistically blind. Run **`N = 250` games per config** (`~143` apps/race, **SE = 3.6 pp**, 95% CI width **14.1 pp**) — or better, **balanced 280-game schedules** (`160` exact apps/race, **SE = 3.4 pp**) with the telemetry fixes above enabled so every metric is clean.

| # | Experiment Config | Exact Specification | Core Uncertainty It Resolves |
|---|---|---|---|
| **1** | **`H_rec_tier`** *(Recommended `TIER` on current rules, $N = 250$)* | Apply the exact recommended `TIER` JS block from Section 2 (`all: [1,1.4,1.8]`, `F_roles`-refined roles, `mlord/dlord/zlord` `TIER.k` overrides) with **only** the `run.js` telemetry fixes (no gameplay rule changes). | **Isolates `TIER` impact cleanly.** Tests at 3.6 pp SE whether `TIER` + 3 surgical `TIER.k` overrides alone pull Mage (`36.8%`), Demon (`13.5%`), and Dino (`16.4%`) within ~5 pp of 25%, keep Carry rising Late, and push R23 finishes below 15%—while giving true, uncontaminated Curse vs. Angel vs. Creep numbers. |
| **2** | **`I_soft_curse`** *(`H_rec_tier` + Curse/Angel/Seat Fixes, $N = 250$)* | Same `TIER` as `H_rec_tier`, plus the P0/P1 systemic fixes: `CURSE = 19` with halved ramp (`((r-19)*2+2)*S`), Curse bypasses `v.wing > 0`, `0.5×` Nexus Curse, randomized Curse tiebreaks, `if (G.round > 1)` Seat-0 income fix, and `TIER`-scaled Seraphine (hitting flyers). | **Uncensors the Late game.** Currently 58% of games are terminated by `seaPhase` and 100% are capped at R23, hiding true game duration, true Late Carry/Ult dominance, and whether **Fairy (`10.7%` pre-R21 WR)** crashes into underpowered territory once Curse-stall is removed (and whether combat Nexus sieges actually occur). |
| **3** | **`J_scaled_kits`** *(`I_soft_curse` + Scaled Flat Mechanics & Kit Balance, $N = 250$)* | Builds on `I_soft_curse` by making `dlord` (`Damnation`) scale with `TIER.ult`, scaling flat heals/shields/poison/`Thick Hide` with `TIER.all.hp`/`d`, letting towers hit flyers at 50%, and dropping `TIER.k.dlord`/`zlord` back to neutral (keeping only `mlord` or testing `Battle Sage` `d: 6`). | **Separates `TIER` scaling from base-kit flaws.** Determines whether Demon/Dino's chronic weakness and Fairy/Beast's sustain swings are cured natively once flat mechanics stop decaying across phases—letting `TIER` stay minimal (`all` + 4 `role` lines, zero/minimal `TIER.k` band-aids) across future patches. |
