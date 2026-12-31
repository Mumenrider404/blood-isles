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

## New races

Six race branches, each built by a Claude Opus 5.5 race agent from 30f604b (before the 4.0
merge), merged in this order: race-wyrm (Ashwyrms), race-mech (Kilnforged), race-elf (Eclipse
Elves), race-reaper (Ashen Reapers), race-puppet (Threadbound), race-ghost (Night Phantoms).
Then each branch's path-look commits (ascskin-<race>.js, beats in ascfx-<race>.js) were merged
again. Numbers are untouched (merge now, balance later). Reports: research/race-<race>.md and
research/ascskin-<race>.md.

Integration decisions:

1. Every race's one-line hook was kept. Shared lines now chain them: `speed` = rWalk(eWalk(...
   demon walk, fish +1, Overclock)), `weapons` = wyDmg, kReach, eReach, lordR, pFlat/pReach/pFx,
   `armor` = wyArm(...) + kArmor, `attack` = feast, Lancer pierce, Reaping Arc, brace, Deadeye
   Grace, wyMul, rHit, pHit, gHit, then kHit, wyAtk, eAfterAtk, gAfter. `targets` keeps the 4.0
   wall check plus the elf dome veil. `botStep` asks the path `bot` hook first, then each race.
2. hurt() order: wall, dodge, path takeMul/dealMul, then puppet pTake, armor, shields (mech
   brace shield after the 4.0 halving), save hook, kill. pTake passes the Curse, doom and own
   damage; Rescue Strings (the only branch that swallows a hit) never takes true damage; Martyr
   Strings keeps the true flag, so tower and Nexus shots stay true. Ghost reads hurt()'s return.
3. Towers. All six new towers are plain KIND towers, so they obey `TOWERS_GAME` (2 a game) and
   the first-come queue (`inRange`/`b.q`). The elf Rootcrusher dome only stops the tripwire shot
   of a tower inside it; the round shot still uses the queue. Puppet's Hijacked Turret fires
   through `shot()`. Their text now matches the 4.0 tower text (English and Thai).
4. Summons. Reaper Scythe Shades now need `canSummon` (8-warrior cap, HIVE_CAP) on top of the
   reaper's own cap of 6. Ghost Phrai Spirits already call `canSummon` (typeof guard) on top of
   the shrine cap 3 / Spirit-Pot cap 5. Both are `wild`. Wyrm, mech, elf and puppet create no
   units outside the shop.
5. Nexus walls. 4.0 walls every Nexus; the new races had no wall kind, so their Nexus stood
   open. Each now has `b_wall_<race>` with the median numbers (gate 2, life 11,200, armor 800)
   and borrows an existing wall model (wyrm and reaper: demon, mech: human, elf: fairy,
   puppet: mage, ghost: dino). Thai names added.
6. Lord models: each race's Lord comes from its own BODY block; the 4.0 procedural Lords are
   untouched. The team-colour regex in models.js tests z f y w e, then r, p and g; mech tints
   through its own M.make wrapper. scene.js keeps the 4.0 SIZE table and adds each race's sizes.
7. Path looks: the six path-look branches add `V3.ascSkin` entries for the 18 new paths;
   ascskin-<race>.js loads right after ascfx-<race>.js. Their copies of the path line under
   Assets (68b017b) were duplicates; this line's ui.js, lang-th.js, scene.js and CSS were kept.
8. Race picker (stage.js): past 7 races the Lords stand in two staggered rows, the back row on a
   riser, the front row split around the brazier, scaled 88%. The camera lifts the deck on
   screens narrower than 16:9. Race buttons wrap 7 to a row. All 13 show and can be clicked at
   1280x800 and 1680x945.
9. Rules text: "Pick a race" no longer lists seven races, and the wall gate sentence covers the
   newer races (English and Thai). The fx.js test checks 3 paths for every race.

Tests changed: only fx.js (one 3-paths-per-race check replacing "21 paths"). tower_queue.js is
flaky on random maps (about 7% of runs, the same on origin/main 2f24d84); unchanged.

Results after all six races and their path looks (before 21f5827):

- jsc: asc 75/0, asc_e1 136/0, asc_e2 197/0, asc_e3 124/0, fx 10/0, tower_queue all true,
  race_wyrm 122/0, race_mech 109/0, race_elf 117/0, race_reaper 107/0 (one 106/1 run seen in
  about 10, random-map flake), race_puppet 117/0, race_ghost 123/0.
- Thai: th2 417/0, th2_e1 427/0, th_e2 69/0, race_elf_th 64/0, th_reaper 77/0, th_puppet 50/0,
  th_ghost 42/0. `node --check` clean on every .js.
- Quick sim, 11 bot games mixing 2 new races with 2 others (all 13 races played): 0 exceptions,
  0 stalls, every game won (rounds 20 to 44).
- Browser (headless Chrome): picker at 1280x800 and 1680x945 in English and Thai, 13/13 Lords
  clickable; two bot games from round 7 to 16 (wyrm, demon, mech, elf in English; reaper,
  fairy, puppet, ghost in Thai): 0 console errors, no missing Thai.
