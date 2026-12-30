# Race and pacing stats, Patch 3.2 (bot sims)

Recorded 31 Dec 2026 for reference only. No balance change was made from these numbers: the owner will playtest first.

Setup: 4 bots per game, random races, macOS JavaScriptCore, harness `run.js`. "Before" = patch-3.2 with the old Curse (Lord + Nexus, ramp from round 16), 50 games. "After" = patch-3.2 commit 48f1799 (Curse hits only the Nexus, 6% a round from round 20), 200 games. Sims and analysis run by Claude.

## Before: old Curse (50 games)

End round: median 21.0, mean 20.1, 90th percentile 23, max 23. Games past round 30: 0%.

| Race | Seats | Wins | Win rate |
|---|---:|---:|---:|
| Alien (เอเลียน) | 34 | 13 | 38.2% |
| Human (มนุษย์) | 33 | 9 | 27.3% |
| Fairy (แฟรี่) | 31 | 8 | 25.8% |
| Demon (ปีศาจ) | 21 | 5 | 23.8% |
| Leviathan (เลวีอาธาน) | 27 | 6 | 22.2% |
| Mage (นักเวท) | 28 | 5 | 17.9% |
| Dinosaur (ไดโนเสาร์) | 26 | 4 | 15.4% |

Elimination causes (source of the last hit; Curse kills inside the sea phase can be logged as angel or creep):

| Source | Count |
|---|---:|
| curse/round | 38 |
| lord | 22 |
| w_Carry | 18 |
| angel | 13 |
| w_Mid | 11 |
| w_Jungle | 9 |
| w_Support | 7 |
| ult_hlord | 6 |
| creep | 6 |
| w_Tank | 5 |

Lord deaths 130, Nexus falls 20. Last Stand per game: 0.34.

## After: Nexus-only Curse (200 games)

End round: median 23.0, mean 23.5, 90th percentile 34, max 36. Games past round 30: 23%.

| Race | Seats | Wins | Win rate |
|---|---:|---:|---:|
| Alien (เอเลียน) | 117 | 45 | 38.5% |
| Human (มนุษย์) | 99 | 37 | 37.4% |
| Leviathan (เลวีอาธาน) | 106 | 24 | 22.6% |
| Mage (นักเวท) | 129 | 28 | 21.7% |
| Dinosaur (ไดโนเสาร์) | 120 | 26 | 21.7% |
| Fairy (แฟรี่) | 120 | 24 | 20.0% |
| Demon (ปีศาจ) | 109 | 16 | 14.7% |

Elimination causes (source of the last hit; Curse kills inside the sea phase can be logged as angel or creep):

| Source | Count |
|---|---:|
| w_Carry | 134 |
| lord | 119 |
| w_Mid | 60 |
| w_Jungle | 57 |
| w_Tank | 47 |
| w_Support | 31 |
| curse/round | 31 |
| ult_zlord | 23 |
| angel | 19 |
| ult_mlord | 14 |

Lord deaths 528, Nexus falls 72. Last Stand per game: 0.78.

## Reading the numbers

Fair win rate is 25%. With about 110 seats per race in 200 games, one race's standard error is about 4 points, so gaps under about 8 points may be noise. Bots play every race with the same simple logic, so these numbers say more about bot play than human play. Aliens lead in both runs. Humans lead and Demons trail in the 200-game run; the 50-game run is too small to say more.
