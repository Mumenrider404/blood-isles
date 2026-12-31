# Night Phantoms (`rc: 'ghost'`): build notes

Branch `race-ghost`. Spec: section 2.4 of `research/new-races-proposal-gemini.md`. Patch 3.2 rules stay as they are: Fallen
Nexus with no elimination, Last Stand, guardCut, Seraphine, Curse, fountains, potions, relics, Sky Raid. All numbers use the
S = 400 scale.

## What is built

| Piece | Where |
|---|---|
| `RACE.ghost` (passive Skull-Vessel Binding, `lr: 1`), `SKIN`/`ULTK` `glord`, `ULT.glord` Skull Vessel, `TIER.k.glord` | core.js |
| Five warriors, the shrine, the tower, and the summoned Phrai Spirit in `KIND` | core.js, `/* === RACE: ghost === */` |
| Passive, ult, marks, Embers, Grudge, unit specials, bot logic | core.js, `/* === RACE: ghost === */ ... /* === END RACE: ghost === */` |
| Three Lord paths in `CLS` (`g_siege`, `g_assassin`, `g_support`) with `clsHook` hooks | core.js, `/* === ASC: ghost === */` |
| Low-poly models for the Lord, the 6 spirit kinds, the shrine and the tower | models.js, RACE block |
| Ult VFX `V3.ultX.glord`, path VFX `V3.ascFx[g_*]`, passive VFX `V3.fxK.g_grudge` / `g_soul` | ascfx-ghost.js (loaded after ascfx-b.js) |
| Hints, shop title, scene sizes, voices, cut-in look, portrait framing | ui.js, scene.js, cut.js |
| Rules line | index.html |
| Thai text | lang-th.js |
| Tests | research/ascendancy-poc-tests/race_ghost.js (123 checks), th_ghost.js (42 checks) |
| Contact sheets | research/race-ghost-sheets/ |

### The Lord: Ajarn Khamnin, the Skull-Binder (`glord`)

An old Thai shaman with knees bent in a chant. He wears a soot-black open robe over a bare chest with original maze and
spirit-eye tattoo lines, a black jong kraben, a lac-red sash over the left shoulder and a frayed red waist cloth with a
team-colour tassel. His hair is grey-black, tied in a low bun with a wooden pin, and he has a thin grey beard. In his left
hand he holds a waxy skull with raw thread round the temples, a candle melted onto its crown and green light in the
sockets. In his right hand he holds three incense sticks with glowing tips, a rising smoke trail and a hanging talisman
cloth. A clay spirit-pot with a red cloth seal hangs on his right hip. He has wooden beads, bronze amulets and anklets.
All marks are original geometric shapes: no real script, yantra, temple or person.

Range 2. Lord life 38,000 / 53,200 / 68,400 (early / mid / late). Blow 3,600 / 5,040 / 6,480. Armor 800.

### Warriors (life / damage per phase)

| Kind | Name | Price | Life E / M / L | Damage E / M / L | Range | Special |
|---|---|---|---|---|---|---|
| `g_tank` | Towering Pret | 360g 36f | 26,400 / 39,600 / 51,480 | 2,400 / 3,360 / 4,320 | 2 | armor 200; Palm-Hand Wail: enemies within 2 deal 15% less |
| `g_jung` | Krasue | 130g 13f | 3,520 / 4,160 / 4,800 | 2,200 / 2,600 / 3,000 | 1 | flies, speed 2, leech 50% |
| `g_mid` | Phi Pop | 290g 29f | 6,800 / 9,520 / 12,240 | 3,200 / 4,480 / 5,760 | 2 | crit 20%; Feast: on a kill it leaps onto the tile, heals, hits 30% harder next turn |
| `g_carry` | Long-Arm Phrai | 380g 38f | 4,800 / 6,720 / 8,640 | 2,880 / 4,640 / 6,400 | 5 | crit 20%; Grasping Reach: pulls the target 1 tile closer (once per target per turn) |
| `g_sup` | Nang Tani | 200g 20f | 6,400 / 8,320 / 10,240 | 1,200 / 1,680 / 2,160 | 2 | Banana-Leaf Mist: allies within 2 heal 1,600 (phase-scaled) and take 35% less from 4+ tiles away |
| `g_phrai` | Phrai Spirit | summoned | 2,400 / 3,360 / 4,320 | 1,200 / 1,680 / 2,160 | 1 | `wild`, from the shrine and from Soul-Jar |

Buildings: Haunted Spirit Shrine `b_shrine` (500g 40f 60e, max 1, 32,000 life; a fallen warrior refunds 25% of its price and a
Phrai Spirit rises beside the shrine, up to 3 alive). Weeping Takian Pillar `b_tw_g` (250g, max 2, 24,000 life, 1,800 true
damage early that grows with the phase like the other race towers, range 3, scream).

### Passive: Skull-Vessel Binding

- Incense Command: ghost warriors (not the Lord, not buildings) may walk through tiles held by enemies. They must still end
  on a free tile, and tripwire still fires.
- Skull Grudge: when a ghost warrior (not `wild`) is killed by an enemy, the killer takes 1,200 / 1,680 / 2,160. On units it
  is spirit damage, so armor applies. On a tower or the Nexus it is true damage at half (full for the Pillar-Hex Sorcerer,
  x1.5 for Blood-Fed Vessel). The Lord lights 1 Skull Ember (cap 3, or 4 for Death-Whisper).
- Spirit-Prey Mark: a normal blow from the Lord on an enemy warrior or Lord marks it. Ghost warriors deal +15% (+25%
  Death-Whisper) to a marked target. The blow burns all Embers for +400 / +560 / +720 each.

### Ult: Skull Vessel (range 4, ring of 2)

Enemies within 2 tiles of the chosen tile take 5,200 / 7,540 / 9,880 and are marked, then driven out (far ones first). A
unit that cannot move is pinned and takes a further 1,600 / 2,320 / 3,040 and is Shaken. Friendly ghost warriors in the
ring get a 1,600 shield. Seraphine and flying (wing) units are not pushed. Buildings are not hit by the base ult.

### Lord paths (pick round 8, capstone round 16)

| Path | t1 | Ult | Capstone |
|---|---|---|---|
| Pillar-Hex Sorcerer `g_siege` | life +15% (61,180 mid / 78,660 late), armor 1,200, Grudge on buildings at full | Foundation-Curse Ritual: also hits towers and the Nexus in the ring for 6,800 x tier (Nexus half, Last Stand respected), waxes towers (-35% damage for 2 rounds) | Grave-Soil Sabotage: warriors within 3 of the Lord hit structures +30%; a real ghost dying within 3 of an enemy tower or Nexus fires a pot blast of 2,000 at it (cap 6,000 a round per building) |
| Death-Whisper `g_assassin` | Lord range 3, crit 35%, Embers cap 4, mark +25% | Maw of the Skull-Vessel: pulls enemies in instead, 6,000 x tier + 800 per enemy (cap +2,400), marks all | Blood-Fed Vessel: Grudge x1.5; killing a marked enemy heals the Lord 2,800 (path heal cap 4,000 a round) and lights 2 Embers |
| Spirit-Pot Master `g_support` | start of turn: warriors within 2 get a 2,000 shield; Phrai cap 5 | Spirit-Lantern Procession: also heals allies in the ring 3,600 x tier (the Lord within the 4,000 path heal cap) and cleanses poison and stun | Soul-Jar Binding: once a round an enemy warrior dying within 3 of the Lord, or while marked, rises as a Phrai Spirit for you |

## Departures from the spec

1. Sacred-Thread Perimeter shields only the warriors, not the Lord, so it does not stack with the Curse and Lord shield rules.
2. The Spirit-Lantern ult gives a poison and stun cleanse instead of one turn of walking through walls. Wall-walking would
   need a new movement rule in shared code for one ult.
3. Skull Grudge on units is spirit damage, so armor applies. On buildings it is true damage at half.
4. The Spirit-Prey Mark lasts until the end of the marker's next turn instead of exactly 1 round. Bots act with the Lord last,
   so a strict 1-round mark would almost never be used.
5. Ult tiles may be land or sea, so the ring can reach units next to water.
6. The Phrai Spirit has no race, price or shop entry. It is a summon only (`wild`).
7. Seraphine and flying (wing) units are not pushed by the ult.
8. Grave-Soil pot blasts on the Nexus are halved like other structure damage.
9. `research/ascendancy-poc-tests/fx.js` checked for exactly 21 paths. It now checks 3 paths for each race and that every path
   is built.

## New shared hooks (smallest possible, each a no-op for other races)

- core.js `reach()`: `if (x && x.o !== u.o && !gPass(u)) continue;` (ghost warriors walk through enemies).
- core.js `weapons()`: Lord range adds `RACE[u.rc]?.lr` and `clsOf(u)?.lr`.
- core.js `speed()`: wrapped in `gSlow(u, ...)` (Shaken).
- core.js `weak()`: `? .7 : gWail(u)` (Palm-Hand Wail).
- core.js `attack()`: damage `* gHit(u, v, n)`, the `hurt()` result kept as `dd`, and `if (rcOf(u) === 'ghost') gAfter(u, v, n, dd);`.
- core.js `kill()`: `gKill(v, by);` at the end.
- core.js `begin()`: `gTurn(me);` before auras.
- core.js `gPhrai()` (inside the race block): `if (typeof canSummon === 'function' && !canSummon(o)) return null;`. This branch
  has no `canSummon`, so today it is a no-op; once the integrator merges the shared summon cap, Phrai Spirits obey it with no
  further change. The Phrai Spirit is the only unit the race creates outside the shop, and it is always `wild`.
- core.js `ultSpots()` / `ultGo()` / `botStep()`: a `glord` branch each.
- models.js `M.make`: the team-colour regex `/^[zfy](lord|_)/` becomes `/^[zfyg](lord|_)/`.
- scene.js: one line `if (e.t === 'fx' && V3.fxK?.[e.k]) ...` so a race can register visual effects for its own fx kinds.
- scene.js portrait framing map gets `ghost: [1.52, .5]`. SIZE, VO, the ult colour map and the spawn colour each get ghost entries.
- cut.js: `LOOK.glord` and `acts.glord = acts.lord`.
- index.html: `<script src="ascfx-ghost.js">` after ascfx-b.js and a rules line. The shared race list sentence is left for the integrator.

## Tests

`$J core.js research/ascendancy-poc-tests/{asc,asc_e1,asc_e2,asc_e3,fx}.js`: 75 / 136 / 197 / 124 / 10 ok, 0 failed.
`race_ghost.js`: 123 ok, 0 failed. Thai: `th2.js` 266 ok, 1 failed (the same failure as on the base commit: the old
"Ascension (Humans, Demons and Fairies in this build)" string). `th_ghost.js`: 42 ok, 0 failed.

## Bot sims

Scratch script `simg.js` (adapted from sim21.js): 42 bot-only 4-seat games, the ghost race in every game, its seat rotating
(seat = seed mod 4), the other three races random, every seat's path forced (ghost path = seed mod 3). jsc, seeds 1000-1041.

- 0 exceptions, 0 stalls (every game ended before round 60).
- Ghost wins 9/42 = 21% (fair share 25%). By seat: 1/11, 5/11, 1/10, 2/10. By path: Pillar-Hex 3/14, Death-Whisper 2/14,
  Spirit-Pot 4/14.
- Other races in the same games: Leviathan 11/17, human 7/23, mage 4/17, Alien 4/21, fairy 3/18, demon 3/21, dino 1/9.
- Game length: median round 39, max 44.
- Every mechanic fires: 521 ghost ults (no game without one), 2,416 Skull Grudges, 2,778 Phrai rises, 674 marks,
  74 Soul-Jar rises.

Win rate is a stat only (owner's rule: no rebalance before playtest). Nothing was rebalanced.

## Browser check

Worktree served on a free port, headless Chrome over CDP with the cache disabled (scratch `br/run.py`). Two bot games from round
7 to round 18-19: ghost/human/dino/fairy (ghost took Pillar-Hex) and demon/ghost/fish/mage (ghost took Death-Whisper).
Console errors: none, page load included. VFX seen firing in game: `asc_pick` and `asc_top` for both ghost paths, 4 + 3 path
ults, 18 Skull Grudge bolts, 11 soul streams to the shrine.

Contact sheets in `research/race-ghost-sheets/`:
- `models.jpg`: the shaman Lord, front, three-quarter, back and a bust.
- `models-units.jpg`: Towering Pret, Krasue, Phi Pop, Long-Arm Phrai, Nang Tani, Phrai wisp, Haunted Shrine, Takian Pillar.
- `lord-ingame-closeup.jpg`: the Lord on the board.
- `ingame-stills.jpg`: the race on the board, one still per unit.
- `ult-skull-vessel.jpg`: the base ult frame by frame.
- `path-vfx.jpg`: peak frames of pick, capstone and ult for each path, plus Grudge and soul streams.

Self-review: the Lord reads as an old shaman holding a candle-topped skull, with incense smoke and talisman; the warm arena
light turns the soot-black robe brown-red in game, but the silhouette and the skull stay clear. Ult and path effects are
distinct per path (wax ring for Pillar-Hex, red inward ring and skulls for Death-Whisper, warm lantern glow for Spirit-Pot).

## Open issues

1. `canSummon` is not on this branch. The guard in `gPhrai` picks it up after merge; the integrator should check that the
   shared summon cap counts Phrai Spirits as intended (shrine cap 3, Spirit-Pot cap 5 come on top of it).
2. th2.js has 1 failure, the same as on the base commit 30f604b: the old "Ascension (Humans, Demons and Fairies in this
   build)" string has no Thai entry. Not caused by this race.
3. The index.html race list sentence still names seven races; left for the integrator so six branches do not conflict.
4. Leviathan won 11/17 of the games it was in during the ghost sims; that is another race and was not touched.
5. In game the Lord's black robe takes on the arena's red light. Not changed; a darker robe or rim light could help if
   playtest finds him hard to pick out.
