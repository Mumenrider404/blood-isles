# Lord path looks, part A (humans, demons, aliens, mages)

File: `ascskin-a.js`, loaded right after `ascfx-b.js` in index.html. It registers `V3.ascSkin[path] = { build, beat }`
for the 12 paths of humans, demons, aliens and mages. Contact sheets are in `research/ascskin-a-sheets/`:
`<path>.jpg` shows the sculpted Lords (rows: plain, path at round 9, capstone at round 16; columns: front, back, game
zoom), `<path>_new.jpg` shows the same on the Patch 4.0 procedural Lords (commit fa34b4e), `*_pickfx.jpg` /
`*_topfx.jpg` are frames from the transformation, and `seats_capstone.jpg` shows three seats with the same path.

## Looks

| Path | At the pick (round 8+) | Capstone tier (round 16) |
|---|---|---|
| h_bastion Bastion Marshal | bronze tower shield with orange chevrons on the free arm, battlement pauldrons, a siege standard on the back (cloth in the seat's colour, glowing tower emblem) | war brazier burning on the standard, two pennants, the chevron flares |
| h_duelist Crown Duelist | rapier in the free hand, five carmine spectral blades fanned behind the shoulders, a floating circlet | nine blades in a rippling half wheel with tip glints, a second circlet |
| h_oath Oathkeeper | aquamarine rayed sun halo behind the head, tall gold lantern staff | wings of light (six feathers a side), a second counter-turning halo |
| d_tyrant Pit Tyrant | crown of obsidian and magma spikes, spiked magma pauldrons, a huge maul | the crown and maul head burn, three molten rocks orbit |
| d_reaper Soul Reaper | great scythe whose crescent arcs over the head, teal edge, three soul wisps | a ghost blade doubles the crescent, a soul lantern on the belt, six wisps, an indigo aura |
| d_covenant Covenant Warlock | open grimoire floating before the chest, a red ritual circle turning behind the back, a bone crown with a watching eye | a second, larger bone-coloured circle counter-turns, three eyes orbit |
| a_lance Starbreaker | a lance-cannon on the shoulder with green coils and a muzzle glow, a reactor cell on the back | a second cannon, both muzzles charging, a targeting ring overhead |
| a_abduct Abductor | a small saucer hovering over the head with a tractor beam, three wrist blades | a larger saucer, two scout drones circling |
| a_hive Hive Overmind | a crest of nine glowing hex plates fanned over the back, four drones | four whirring insect wings, eight drones |
| m_rift Riftwarden | a jagged rift of light taller than the hat, obsidian shards drifting round | the rift opens into a ringed portal with a turning vortex, seven shards |
| m_blink Starblade | two crystal swords crossed in a V behind the head, a four-point star over the hat | four swords, a ring of eight star shards wheeling at the shoulders |
| m_chrono Chronomancer | a great clock face behind him with ticking hands, a floating hourglass that flips | two armillary rings wheeling on tilted axes |

Silhouettes within each race differ by shape first (banner and shield / blade fan / halo and staff; maul and crown /
scythe crescent / circle and book; cannon / saucer / hex fan; rift line / sword V / round dial), then by colour (the
path colours from ascfx-a.js PATHS). Cloth on the standard and pennants takes the seat's colour, so every seat reads.

## How it sits on the body

- Pieces are added in the model's own units. A small rig (lean pivot at the hip, twist, two arm pivots at the
  shoulders) copies the Lord's pose uniforms each frame, so weapons stay in the hand when the Lord swings or leans.
- Anchor tables: `RACE` for the sculpted Lords and `RACE2` for the procedural Lords of fa34b4e (black swordsman with the
  greatsword in the right hand, horned devil with the trident in the right hand, crouching Alien King with no arm
  pose). They are told apart by the eye list (`g.userData.eyes`: the sculpted Lords carry eyes at head height, the
  procedural ones none). Each table gives the hip, shoulder, head, top, back, free hand side and whether the arms pose.
  The mage Lord is the same in both versions.
- Shared geometry, materials and textures are built once and marked `userData.keep`; nothing is created per frame and
  nothing needs freeing when a model is dropped. Per-Lord state lives in a WeakMap (not in userData, so
  `Object3D.clone`, used by the Chronomancer ghosts, still works).
- One tick, chained on `V3.fxTick`, drives the rig, the idle motion (spins, bobs, flicker, orbits) and reveals. Reduced
  motion keeps the rig and freezes idle motion.

## Transformation beats

ascfx-a.js now calls `V3.ascSkin[path].beat(e, v, k)` (a one-line helper, per path, so part B's file cannot clash):

1. `pre`, at the start of the pick or capstone show: the look is hidden (the Lord shows plain while the path's rise
   effect builds up).
2. `pick`, on the crowning flash: the look is built straight into the Lord's model if it is not there yet (the model's
   `gear` key is updated so `V3.sync` does not rebuild it), then it materializes: each piece pops in with a back-out
   scale and its own flare, a ring climbs from the feet to the head, sparks fly from each piece, plus a shockwave and a
   pillar in the path colours.
3. `top`, on the capstone flash: the old look is swapped for the capstone tier and plays the same materialize, bigger.
4. `end`, in the show's `finally`: makes sure the look is visible even if the show failed.

Safety nets in the tick: a look hidden for over 12 s is shown again, and a Lord still wearing the pre-capstone look 6 s
after round 16 (its capstone show did not play, e.g. carried or off board) is upgraded with the capstone materialize.
The viewer rule is the same as `skinOf` in scene.js (`clsSeen`), so a hidden path never shows early.

## Changes outside the new file

- `index.html`: one `<script src="ascskin-a.js">` after ascfx-b.js.
- `ascfx-a.js`: the `beat` helper, and `pre` / `pick` / `end` calls in `ascend`, `pre` / `top` / `end` in `awaken`.
- scene.js is not changed.

## Checks

- No console errors in the look, transformation, three-seat and end-to-end runs (resume at round 8, pick Soul Reaper
  from the path cards: the look materializes, bots show none before their reveal).
- `jsc core.js research/ascendancy-poc-tests/fx.js`: 10 ok.
- On the procedural Lords the test copy used fa34b4e's models.js with this branch's other files; its thumbnail step
  logs `BODY[k] is not a function` because that models.js expects fa34b4e's core.js. That comes from mixing the two
  versions, not from this file.

## Weak spots

- The Bastion standard and some capstone tops (brazier, Duelist circlet) reach up to the HP tag at game zoom and are
  partly hidden behind it.
- The materialize lands inside the bright crowning flash, so at speed 1 the pop-in is quick and partly washed out.
- The Alien King on the new model is crouched and its tail rises behind; the hex crest and the reactor sit behind the
  shoulders and partly overlap the tail from some angles.
- The look is not shown on the Lord carried inside a transport (the carried copy is built from the plain model).
