# Lord path looks: Ashwyrms

File: `ascskin-wyrm.js`, loaded right after `ascfx-wyrm.js` in index.html. It registers `V3.ascSkin[path] = { build, beat }`
for `w_siege`, `w_assassin` and `w_support`, using the same technique as `ascskin-a.js` / `ascskin-b.js`. Contact sheets are in
`research/ascskin-wyrm-sheets/`:

- `<path>.jpg`: rows plain / path (round 9) / capstone (round 16); columns front, back, game zoom.
- `<path>_pickfx.jpg`, `<path>_topfx.jpg`: frames from the pick and capstone shows (speed 0.5).
- `seats.jpg`: three Ashwyrm seats side by side, one per path, at round 9 and round 16.
- `e2e_assassin.jpg`: real flow (saved game at round 8, resume, choose Red Talons from the path dialog).

## Looks

| Path | At the pick (round 8+) | Capstone tier (round 16) |
|---|---|---|
| w_siege Worldburner | two basalt volcanic vent stacks on the back between the wings, lava seams, a war-paint stripe in the seat's colour and a small flame at each crater; jagged boulder pauldrons; a lava-cracked breastplate; a spiked basalt mace on the tail tip | the vents erupt (big flames, rising embers), three molten rocks orbit the shoulders, a turning ring of lava opens on the ground |
| w_assassin Red Talons | three long crimson blade claws jutting forward from each forearm with ribbons in the seat's colour; a swept-back crest of three blade horns; red eye slits; a sickle blade on the tail tip | blade feathers of red light along every wing finger (the wings read as a fan of blades), the crest grows to five blades, a faint red aura |
| w_support Hoard Patriarch | a tall gold crown with red and blue gems; a gold gorget with coins; a glowing golden egg held before the chest; a ring of 14 coins circling the waist; a mantle in the seat's colour with a gold hem | a hoard heap of gold, coins and gems under the feet, a second wider ring of 20 coins turning the other way, a rayed gold halo over the crown, light cracks in the egg |

Silhouette first: vents behind the head (two upright tubes) / crest and forward claws (spikes, then a blade fan in the wings at
the capstone) / crown with an orbiting coin ring. Colour second: orange-magma, crimson, gold (ascfx-wyrm.js W1-W3).

## How it sits on the body

- Anchors are for models.js `wlord` (upright drake, head at y 2.1 with the snout forward, forearms ending at y 1.16, wings rising
  behind to 2.9, tail to z -2.05). The Lord's pose key falls back to `PK.lev`: lean and twist above the hip at y 0.7, no arm
  swing, so the rig is a lean pivot plus a twist group. Pieces on the tail tip (mace, sickle), the coin rings and the hoard
  heap sit on the skin root so they do not lean.
- Shared geometry, materials and textures are built once and marked keep; nothing allocates per frame. Per-Lord state is in a
  WeakMap. One tick, chained on `V3.fxTick`, drives the rig, the idle motion and the reveal.

## Transformation beats

`ascfx-wyrm.js` now has a `beat` helper and a `shown(...)` wrapper around the three `pick` and three `top` shows:
`pre` at the start (the look is hidden while the floor emblem, pillar and the path's rise play), `pick` / `top` inside
`crown()` on the crowning flash (the look is built straight into the model if missing, `gear` updated so `V3.sync` does not
rebuild it, then each piece pops in with a flare, a ring climbs the Lord, sparks, plus a shockwave and a pillar in the path
colours), `end` in a `finally` so the look always comes back. Safety nets as in part A: a look hidden for over 12 s is
shown again; a Lord still wearing the pre-capstone look 6 s after round 16 is upgraded with the capstone materialize.

## Changes outside the new file

- Cherry-picked 68b017b (skinOf / gearOf / the build call in scene.js mk(), the path line in the player list). Conflicts in
  ui.js and lang-th.js: kept this branch's newer forced-pick `pathTxt` and Thai line, added `plPath` and the two new Thai keys.
- `index.html`: one `<script src="ascskin-wyrm.js">` after ascfx-wyrm.js.
- `ascfx-wyrm.js`: `beat` + `shown` helpers, `beat` call in `crown()`, pick/top wrapped in `shown`.

## Checks

- Headless Chrome: plain / path / capstone for all three paths, pick and capstone shows, three seats, end-to-end pick from
  the dialog (the look shows on the human's Lord, bot Lords show none before the reveal). No console errors.
- `jsc core.js research/ascendancy-poc-tests/fx.js`: 10 ok. `jsc core.js research/ascendancy-poc-tests/race_wyrm.js`: 122 ok.

## Weak spots

- Worldburner is the weakest at game zoom: the vents read as two pale tubes behind the head (the scene's warm key light
  washes the basalt out); the tail mace is hidden behind the body from the usual camera.
- Red Talons' forearm claws are small at game zoom before the capstone; the crest carries the pick look.
- The Hoard Patriarch halo sits close to the HP tag at game zoom.
- The materialize lands inside the crowning flash, so at speed 1 the pop-in is quick and partly washed out (same as part A).
