# Lord path looks, Kilnforged (mech)

File: `ascskin-mech.js`, loaded right after `ascfx-mech.js` in index.html. It registers `V3.ascSkin[path] = { build, beat }`
for the three Kilnforged paths. Contact sheets are in `research/ascskin-mech-sheets/`: `<path>.jpg` (rows: plain, path at
round 9, capstone at round 16; columns: front, back, game zoom), `<path>_pickfx.jpg` / `<path>_topfx.jpg` (frames of the
transformation at half speed), and `seats_capstone.jpg` (the three capstone looks on seats 2, 3 and 4).

## Looks

| Path | At the pick (round 8+) | Capstone tier (round 16) |
|---|---|---|
| k_siege Foundry Breaker | wide and front-heavy: a hydraulic battering ram (toothed brass head, glowing core, pistons, hazard stripes) on the cannon arm, a riveted iron tower shield with three furnace slits on the claw, stepped spiked siege pauldrons | the ram head burns white and punches out and back, the shield grows spikes, both stacks breathe tall fire, a crenellated crest between the stacks |
| k_assassin Boiler Executioner | a V: a rail rifle longer than the Lord slung across the back, muzzle high over the right shoulder (red coils, power cell, muzzle glow), a broad red-hot cleaver raised in the claw, a cyclops lens, spinning turbine rings on the legs | Meltdown: the chest furnace glows white, six white-hot pulsing coils, a bigger muzzle charge, radiator fins flare from both shoulders, a red heat haze |
| k_support Master Boilermaker | round: a great brass cog turning behind the back around a cyan core, framing the head from the front, gauges with live needles on both shoulders, a brass pipe arch, a cyan hex shield on the claw | a second cog counter-turns inside the first, a wider cyan ring, three small turrets orbit at waist height, a faint cyan dome over him |

Silhouette first (ram plus shield plus pauldrons / rifle-and-cleaver V / round cog), then colour (forge orange, arc red, cyan
and brass, as in ascfx-mech.js PAL). The seat colour is worn as hazard stripes (ram, shield, pauldrons, rifle, cleaver spine)
and as the cog spokes.

## How it sits on the body

The Kiln-Warden (models.js `klord`) is one baked mesh with no pose rig, so there is no arm rig as in ascskin-a.js: the pieces
sit straight on `S` at fixed anchors (`KW`: shoulders, head, stacks, back plate, chest grate, cannon arm, claw, legs).
Shared geometry, materials and textures are made once and marked `keep`; nothing is created per frame or freed per Lord.
Per-Lord state lives in a WeakMap. One tick chained on `V3.fxTick` runs idle motion (cog spin, turbine spin, ram punch,
needles, flames, pulses, turret orbit) and reveals; reduced motion freezes idle motion.

## Transformation beats

`ascfx-mech.js` changes (small):
- a `beat` helper and `tf(f)`, which wraps a pick or top show in `guard` with `beat 'pre'` at the start and `beat 'end'` in a
  `finally`;
- `crown()` takes a beat name (`'pick'` default, `'top'` from the three top shows) and calls it on the crown flash.

1. `pre`: the look is hidden while the floor emblem, cogs and steam build up.
2. `pick` on the crown flash: the look is built into the model if needed (the model's `gear` key is updated so `V3.sync`
   does not rebuild it), every piece pops in with a back-out scale and its own flare, a ring climbs the Lord, sparks, a
   shockwave and a pillar in the path colours.
3. `top` on the capstone flash: the look is swapped for the capstone tier with the same materialize, bigger.
4. `end`: the look is visible even if the show threw.

Safety nets (same as ascskin-a.js): a look hidden over 12 s is shown again; a Lord still in the pre-capstone look 6 s after
round 16 (its show did not play) gets the capstone materialize. The visibility rule is `clsSeen`, as in scene.js `skinOf`.

## scene.js hook

This branch predates the hook. Commit 68b017b was cherry-picked; scene.js and index.html applied cleanly. `ui.js` and
`lang-th.js` conflicted because this branch still has the older forced-pick flow: kept this branch's `pathTxt` and Thai line,
and added only the new `plPath` (player-list path line) and its two Thai strings ('No path yet', 'Path hidden').

## Checks

- Headless Chrome via CDP, cache off: plain / path / capstone for each path, pick and top transformations, capstone on
  three seats. No console errors.
- `jsc core.js research/ascendancy-poc-tests/fx.js`: 10 ok. `race_mech.js`: 109 ok.

## Weak spots

- The front view of the Kiln-Warden is washed out by the camera-side light, so the looks read mostly from the side, back
  and game zoom. That is the base model's lighting, not the skin.
- Boiler Executioner capstone fins are mostly hidden behind the rifle; the capstone reads through the white coils and the
  chest glow instead.
- The Boilermaker capstone ring reaches the HP tag at close camera.
- Foundry Breaker's ram is low on the body, so at a top-down game zoom it reads as a bright blob more than a ram.
