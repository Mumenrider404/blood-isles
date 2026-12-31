# Lord path looks: Ashen Reapers

File: `ascskin-reaper.js`, loaded right after `ascfx-reaper.js` in index.html. It registers `V3.ascSkin[path] = { build, beat }`
for `r_warden`, `r_headsman` and `r_ferry`. It follows `ascskin-a.js`: the same visibility rule, the materialize, the
capstone tier, the safety nets and the no-per-frame-allocation rules.

The scene.js hook (`skinOf`, `gearOf`, the build call in `mk()`) came in by cherry-picking 68b017b. Two conflicts, both
fixed by hand:
- `lang-th.js`: took the incoming line (a superset with the new strings).
- `ui.js`: kept this branch's `pathTxt` (this branch has no skip-path button) and added the incoming `plPath`.

Contact sheets are in `research/ascskin-reaper-sheets/`:
- `<path>.jpg`: rows are plain, path at round 9 and capstone at round 16; columns are front, back and game zoom.
- `<path>_pickfx.jpg` / `<path>_topfx.jpg`: frames from the transformation at speed 0.5.
- `seats_paths.jpg`: three Reaper seats, one on each path, at round 9 and at round 16.

## Looks

The Reaper Lord (`BODY.rlord`) is a single baked mesh with no pose rig, so nothing has to follow arm swings. Pieces are
placed around its fixed parts: the scythe in the right hand (-x, reaching y 3), the lantern in the left hand, the hood
top at y 2.44 and the pauldrons at x ±.3, y 1.72.

| Path | At the pick | Capstone (round 16) |
|---|---|---|
| r_warden Mausoleum Warden | a dark slate belfry on the back (two pillars, a pointed gable with a green glow and a bronze arch) with a bronze bell that swings above the hood; two drapes in the seat's colour; a gravestone with a glowing rune on each pauldron | a soul-fire spire on the gable, taller gravestones, a turning ring of sanctuary light on the floor with four headstones circling the feet |
| r_headsman Pale Executioner | a great headsman's axe slung diagonally across the back, its haft bound in the seat's colour and its bearded head over the left shoulder with a red edge; a tall crimson peak that bends back from the hood; red eyes; a crimson tabard | a crown of five hanging blades with red edges turns round the peak, and the axe edge burns |
| r_ferry Ferryman of Souls | a ghostly skiff around the robe (wooden hull, soul-green waterline), a curled prow post that holds a lantern and a pennant in the seat's colour, ripples under the keel, three soul lights | ghost oars row on both sides, a stern lantern, a river ring of soul water, six soul lights |

The three silhouettes differ in shape first: a wide architectural block behind the head (Warden), a diagonal axe with
a tall spike (Headsman), and a long low hull around the feet (Ferryman). Colour comes second: verdigris green with
bronze, blood red, and soul green with river blue.

## Transformation beats

`ascfx-reaper.js` now has a `beat` helper. `ascend` (used by both pick and top) wraps the old body (now `ascend0`) in
`pre` / `end`, and calls `pick` or `top` on the crest flash:
1. `pre`: the look is hidden while the floor emblem, the stone slabs, the falling blade or the soul spiral build up.
2. `pick` / `top`: on the crest flash the look is built into the Lord (the `gear` key is updated so `V3.sync` does not
   rebuild it). Each piece then pops in with its own flare, a ring climbs the Lord, sparks fly, and a shockwave and a
   pillar fire in the path colours. For `top`, the round-9 look is swapped for the capstone tier.
3. `end`, in a `finally`: the look is shown again even if the show failed.

Safety nets, as in part A: a look hidden for more than 12 s is shown again. A Lord still wearing the round-9 look 6 s
after round 16 (its show never played) gets the capstone materialize.

## Checks

- Browser: no console errors in the look, pick, capstone and three-seat runs.
- `jsc core.js research/ascendancy-poc-tests/fx.js`: 10 ok. `race_reaper.js`: 107 ok. `th_reaper.js`: 75 ok.

## Weak spots

- At game zoom the Warden's gable and the Headsman's peak reach the HP tag and are partly hidden behind it.
- The Warden's stone reads very pale under the warm front light. It looks slate only from the back.
- The Headsman's axe sits on the back. From the default camera it shows mostly as a grey shape over the left shoulder,
  and its red edge is clearer from behind.
- The skiff reads well from a slight angle. From straight above it is mostly a ring around the feet.
- As in part A, the materialize lands inside the bright crest flash, and the look is not shown on a carried Lord.
