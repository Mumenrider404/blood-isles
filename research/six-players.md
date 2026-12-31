# Six players and the Great Hexagon Hall

Branch `six-players`, from main 4b1f62e. Written by a Claude Opus 5.5 agent.

## What the player sees

- The setup screen offers 2, 3, 4, 5 or 6 players. With 5 or 6, a line under the buttons says the game is played in
  the Great Hexagon Hall.
- Seats 5 and 6 are green (`#2f9e4f`) and pink (`#e0559f`). The first four colours are unchanged.
- 2 to 4 players get the old hall: same map, same numbers, same random stream. A seeded 2, 3 and 4 bot run gives the
  same game, byte for byte, as main.

## The map

- Size: 37 x 37 tiles. The floor is a hexagon of radius 18 around the middle tile K(18,18): 1,027 tiles, about
  twice the old hall's 543.
- Six homes, each 14 tiles from the middle and 14 from both neighbours. The old hall has 12 to the middle and 14 or 17
  to the neighbours. Home i is home 0 turned i x 60 degrees around the middle. Homes sit toward the six points of the
  hexagon, with 4 tiles of floor behind each one.
- Seats take homes round the ring in turn order, from a random first home. With 5 players one home stays empty.
- Each home has the same base as on the old hall: Nexus, Lord beside it, War Camp 2 tiles behind, the race's wall
  ring 2 tiles out with its gate toward the middle, the fountain, and a chest 3 tiles out. Ties between tiles at the
  same distance from the middle are broken the same way at every home (`tieAt`), so all six bases are the same shape.
  On the old hall `tieAt` changes nothing.
- Fixed features, each in a set of six turns plus their mirror images:
  - a ring of 6 pillars 6 tiles from the middle, between the lanes;
  - a pair of pillars on each side of every lane, 10 tiles out;
  - one pillar between each two homes, 12 tiles out;
  - a one-tile blood pool between each two homes, 16 tiles out.
- Random features: three sets of six pillars (18), placed so no floor is cut off. In total 42 pillars (old hall: 20).
- Jungle camps: three sets of six (18; hounds, golems, hounds). The old hall has 8 to 10.
- The whole map, camps included, maps onto itself under a 60 degree turn. `six.js` checks this.

## What scales and what does not

| Thing | Old hall | Six-seat hall |
| --- | --- | --- |
| Middle zone (pays a Lord 150 a turn) | radius 3, 37 tiles | the same |
| Seraphine's life | (60 + 20 x players) x 400 | the same formula: 180 x 400 with six |
| Chests per round, most on the floor | 3, 10 | 4, 15 |
| Jungle camps | 8 to 10 | 18 |
| Turn pay | 100 +/- 40 per rank | with 5 or 6 alive, steps of 120 / (alive - 1), so still 160 down to 40. With 4 or fewer alive, the old 40 steps |
| Hell's skulls (Demon Lord) | 4, at the corners | 4, at the four slanted points of the hexagon (not east and west) |
| Towers per player | 2 | 2 |
| Bot "far away" distance for unreachable tiles | 40 | 80 |

## Code

- `core.js`: `W`, `H`, `SX`, `SZ`, `NB`, `MID`, `HOME`, `THIRD` are now `let`, set by `useMap(big)`. `newGame` calls
  `useMap(seats.length > 4)`. `mapOf(G)` picks the hall for a saved game from its tile count (used by Continue).
  New: `chamber6`, `camps6`, `rot`, `flip`, `rel`, `orbit`, `tieAt`, `SIX`, `CORNERS`. A six-seat game has
  `G.map = 6`. Four-seat games do not get the key.
- `scene.js`: on a map change, the hall walls are swapped (each hall is built once and kept), the shadow box, shore
  map scale (now a shader uniform) and rain area follow `SX`/`SZ`, and two more home lamps are added. Lord portraits
  are drawn for all six colours.
- `temple.js`: floor size is recomputed per map. The floor and hall draw from a saved point of the seeded stream, so
  the old hall looks the same after a six-seat game. The six-seat hall's back wall steps back 2 units.
- `models.js`: `PCOL` and `PNAME` have six entries. The grey material is `M.team[PCOL.length]` (it was `[4]`).
- `stage.js`: the race lineup passes 100 + i past the fourth Lord, so it keeps its old untinted look.
- `ui.js`, `index.html`: 2 to 6 players, a smaller player list with more than 4 seats, a Rules line.
- `lang-th.js`: Thai for green, pink, the setup line and the Rules line.

## Tests

- `research/ascendancy-poc-tests/six.js`: placement, symmetry, equal bases, every Nexus reachable through its gate,
  turn order, skipping fallen seats, last one standing, pay, five seats, switching halls and back, Continue.
- `research/ascendancy-poc-tests/th_six.js`: Thai for the new strings.
- `research/ascendancy-poc-tests/sim6.js`: seeded all-bot games on the six-seat hall.

## Open balance questions

1. Five players leave one home empty. The two seats next to it have a quiet side. Worth a sim of win rate by
   distance to the empty home.
2. Hell keeps four skulls, so the east and west homes have no skull behind them. Six skulls would cover the larger
   map as well as four cover the old one, but would change the Demon Lord's text and strength.
3. Seraphine has 180 x 400 life with six players. She may last too long, or the middle may become a six-way brawl
   before round 6. The middle zone was kept at radius 3.
4. Pay steps: the richest of six still gets 40. With the old 40 steps the richest of six would get nothing.
5. Travel: homes are 14 from the middle, not 12, and each player has about 170 floor tiles, not 130. Games run
   longer (the sims below end around round 35 to 45).
6. The Curse (round 20) and the phase rounds (8, 16) are unchanged. With six players the late game may need them
   moved.

## Results (this branch)

- Old tests unchanged: asc 75/0, asc_e1 136/0, asc_e2 197/0, asc_e3 124/0, fx 10/0, tower_queue all true,
  race_elf 117/0, race_ghost 123/0, race_mech 109/0, race_puppet 117/0, race_reaper 107/0, race_wyrm 122/0.
  Thai: th2 417/0, th2_e1 427/0, th_e2 69/0, race_elf_th 64/0, th_reaper 77/0, th_puppet 50/0, th_ghost 42/0.
- New: six.js 117/0, th_six.js 13/0.
- Old hall unchanged: nine seeded all-bot games (2, 3 and 4 seats, 12 rounds) give the same state as main.
- `sim6.js`, seeds 1 to 10 with six bots and 101 to 102 with five: 12 of 12 games ended, no exceptions. Six-bot
  games ended in rounds 30 to 46 (median 42). Five-bot games ended in rounds 44 and 34. A game takes 20 to 140 s in jsc.
- Headless Chrome, six bots through the setup screen, speed x8: rounds 1 to 14 in 8 minutes with no console errors
  or exceptions. Thai setup screen, Overview camera, and going back to the title screen (old hall) all checked.
  Overview screenshot: `six-players-overview.jpg`.
