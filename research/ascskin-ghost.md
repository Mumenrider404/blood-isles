# Lord path looks, Night Phantoms (ghost race)

File: `ascskin-ghost.js`, loaded right after `ascfx-ghost.js` in index.html. It registers `V3.ascSkin[path] = { build, beat }`
for `g_siege`, `g_assassin` and `g_support` on the shaman Lord (`glord`, Ajarn Khamnin). Contact sheets are in
`research/ascskin-ghost-sheets/`: `<path>.jpg` (rows: plain, path at round 9, capstone at round 16; columns: front, back,
game zoom), `<path>_pickfx.jpg` / `<path>_topfx.jpg` (frames of the transformation at speed 0.5), `seats_paths.jpg` (the
three paths on three seats at game zoom, round 9 above, round 16 below).

## Looks

| Path | At the pick (round 8+) | Capstone tier (round 16) |
|---|---|---|
| g_siege Pillar-Hex Sorcerer | a tall carved spirit-post on his back rising well above his head (dark wood, green glowing diamond-and-zigzag carvings, cloth bands and a tail in the seat's colour, raw thread rings, a wax candle on the finial); two carved stakes hovering at his hips; his chest tattoo lines glow green | two more posts flank the first in a fan, every candle burns amber, a cracked ring of amber light turns in the ground at his feet, six clods of grave soil circle him |
| g_assassin Death-Whisper | a tall pointed soot-black cowl lined in the seat's colour with a red rim; black and lac-red shroud tails from the shoulders; a great spectral skull floating over his left shoulder with red eyes and a green candle on its crown; the skull in his hand gets red eyes | the floating skull grows and its jaw gapes and works, six small red-eyed skulls wheel round his head, the shroud tails lift and stream out sideways |
| g_support Spirit-Pot Master | a carrying pole across his shoulders with a clay pot hanging at each end (cloth seal in the seat's colour, amber light leaking under it, small talismans), a paper lantern by each pot; a ring of raw thread hung with talismans turning at his waist | the pots open and green spirit faces drift up out of them, a second thread ring turns the other way at his shoulders, a procession of eight paper lanterns circles over his head |

Silhouettes differ first: a vertical post (or a fan of three) / a pointed hood and a big round skull at one shoulder / a
wide horizontal pole with hanging pots and a ring. Colour second (green and amber, red and green, amber and green, from
ascfx-ghost.js PS), the seat's colour on cloth (post bands, hood lining, pot seals). All marks are original geometric
shapes; no real script, yantra, temple or person.

## How it sits on the body

Same structure as `ascskin-a.js`: glord has no arm pose (it falls back to `PK.lev`, lean pivot at 0.7), so the rig is a
lean pivot plus the twist; the anchors (`R0`) come from the glord geometry in models.js (shoulders at 1.45, head 1.63,
back of the robe at z -0.2, the hand skull at (0.18, 1.33, 0.33)). Shared geometry, materials and textures are built once
and marked `keep`; per-Lord state is in a WeakMap; one tick chained on `V3.fxTick` drives the rig, idle motion and the
materialize. Nothing is allocated per frame.

## Transformation beats

ascfx-ghost.js now has a `beat` helper and a `shown` wrapper around the three `pick` and three `top` shows:

1. `pre` at the start of the show hides the look while the floor emblem, pillars and spirits build up.
2. `pick` / `top` is called in `crown()` on the crowning flash: the look (or the capstone tier, swapped in) is built
   into the model (its `gear` key is updated so `V3.sync` does not rebuild it), every piece pops in with a back-out
   scale, a flare and a puff of grave smoke, a ring climbs the Lord, plus a shockwave and a pillar in the path colours.
3. `end` in the wrapper's `finally` makes sure the look is visible even if the show failed.

Safety nets as in part A: a look hidden for over 12 s is shown again; a Lord still in the pre-capstone look 6 s after
round 16 is upgraded with the capstone materialize. The viewer rule is the same as `skinOf` in scene.js.

## Changes outside the new file

- Cherry-picked 68b017b (skinOf / gearOf / the build call in scene.js mk(), the path line in the player list). ui.js and
  lang-th.js conflicted with this branch's older path-pick UI: kept this branch's `pathTxt` and Thai lines and added
  `plPath` and its two Thai strings.
- `index.html`: one `<script src="ascskin-ghost.js">` after ascfx-ghost.js.
- `ascfx-ghost.js`: `beat`, `shown`, one call in `crown()`, and `pick` / `top` wrapped in `shown(...)`.

## Checks

- No console errors in the look, transformation and three-seat runs.
- `jsc core.js research/ascendancy-poc-tests/fx.js`: 10 ok. `jsc core.js research/ascendancy-poc-tests/race_ghost.js`: 123 ok.

## Weak spots

- From the usual camera (south, above) the siege post is mostly behind the Lord; it reads above the head and through
  the stakes at his hips, and the capstone fan reads well. Its top and the capstone lanterns reach the HP tag.
- The temple lights wash the Lord orange in close front shots, so the big skull reads pale bone rather than grey.
- The materialize lands inside the bright crowning flash, so at speed 1 the pop-in is quick.
- No end-to-end run with a bot picking a ghost path (the hook and beats are the same as part A, which was tested that way).
