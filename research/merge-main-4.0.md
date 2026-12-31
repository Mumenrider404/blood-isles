# Merge: main Patch 4.0 (fa34b4e) into the Patch 4.0 beta line

Source: Mumenrider404's commit fa34b4e on origin/main, "Patch 4.0: new Lord models,
ultimate reworks, Nexus walls, auto towers, corner orbs, sandbox".
Target: our Patch 4.0 beta line (3.2 systems plus the Ascendancy, 21 Lord paths).

Both lines are kept. This file lists every place where the two lines disagreed and what
the merge chose.

## Taken from main as is

- New procedural Lord models (models.js), cut.js fast cut-scene parameter.
- Four ultimate reworks: Kingsfall (leaping reap plus Cross of Ruin on a natural 6),
  Damnation (stacks, feast, Hell Rising, skull totems), Brood Fall (egg pods, Hatchlings),
  Primeval Age (meteors, prime field).
- Nexus walls (b_wall_<race>, `wallUp`, `walled`), corner orbs, sandbox mode and the
  sandbox panel, Alien prices -20%, the "Blood Isles Patch 4.0.pdf" file.

## Contradictions and decisions

1. Towers. Kept the 3.2 towers: they shoot once a round on their owner's turn, plus the
   tripwire, range 3, TIER scaling, true damage, Last Stand, the Nexus also shoots, no
   shots at flyers. Main's every-turn, range 5, percent-damage towers were dropped.
   Main's cap of 2 towers per game is adopted (`TOWERS_GAME = 2`, buy message
   "Only 2 towers a game", Thai text added).
2. Nexus fall. Kept ours: a player whose Nexus falls fights on with the Lord. Walls are
   added around the Nexus. Walls do not block the Curse (round 20 on), so a walled Nexus
   still bleeds. Barracks stays at distance 2 as part of the ring, not a wall piece.
   Chests moved to distance 3. The fountain ring at distance 1 is unchanged.
3. Hell Rising and Primeval halving. They do not halve true damage (towers, Nexus),
   meteors (crit 'fall') or the Curse.
4. Brood Fall damage scales with the Alien ult tier: 1,200 / 1,800 / 2,250 (early / mid /
   late), through `tierOf('alord', 'ult')`.
5. Kingsfall leaps trip enemy towers (tripwire), like any other move.
6. Cross of Ruin belongs to the base Kingsfall only. Bastion and Oath keep the old
   straight-line Kingsfall (`kfLine: 1`) as their replacing variant and never get the
   Cross. Duelist keeps the leaping Kingsfall and the Cross; its extra cleave damage does
   not scale with tier.
7. Alien paths. Lance, Abductor and Hive replace Brood Fall with their own ult.
   Abductor and Hive sweep every enemy on the map.
8. Dino paths. Titan = Primeval Age plus Quake (tap the Lord or an enemy within 2 tiles).
   Apex and Nest replace Primeval Age with their roar (Pounce, Brood Roar).
9. Hatchlings. They respect the 8-warrior summon cap (`canSummon`) and are marked
   `wild` like other summons, so passive heals skip them.
10. Free items (price 0, such as Hatchlings) are not for sale. Without this, bots bought
    free Hatchlings from the shop.
11. Sandbox may pick an Ascendancy path in any round; 99 ultimates; no die cap.
12. Plain Kingsfall and Brood Fall never target structures (towers, walls, Nexus).
13. Help text and rules: one combined ult help item. Main's text for Humans, Demons,
    Aliens and Dinos; ours for Mages, Leviathans and Fairies. New wall rule item. All in
    English and Thai.
14. Scene: new base ults (leaping Kingsfall, Brood Fall, Primeval Age) play main's scene
    shows; ultfx.js keeps the line Kingsfall and the other ults. Primeval lighting blends
    with the world.js day lighting instead of overwriting it.

## Tests

- jsc: asc 75/0, asc_e1 136/0, asc_e2 197/0, asc_e3 124/0, fx 10/0.
- Tests changed only where a rule changed on purpose: plain Kingsfall and Brood Fall never
  target a tower; Duelist cleave numbers; Covenant heal includes the feast; Quake rides
  Primeval Age; dice set to avoid a Cross where a test needs the plain cleave.
- Thai: th2 237/0, th2_e1 247/0, th_e2 69/0.
- Sims skipped on the owner's request. Win rates after the merge are not measured.

## Open issues

- Titan's ascfx ult still plays the old Devour roar show (harmless).
- Duelist ascfx thrust uses `e.to`; reap VFX could fit the leap better.
- Balance of the four reworked ults against the 21 paths is unmeasured.
