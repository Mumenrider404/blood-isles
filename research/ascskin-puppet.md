# Lord path looks: Threadbound (puppet)

File: `ascskin-puppet.js`, loaded right after `ascfx-puppet.js` in index.html. It registers `V3.ascSkin[path] = { build, beat }`
for the three Threadbound paths, the same way as `ascskin-a.js` / `ascskin-b.js` (shared cached geometry and materials marked
`keep`, per-Lord state in a WeakMap, one tick chained on `V3.fxTick`, the `skinOf` visibility rule, the same safety nets).
Contact sheets are in `research/ascskin-puppet-sheets/`: `<path>.jpg` (rows: plain, path at round 9, capstone at round 16;
columns: front, back, game zoom), `<path>_pickfx.jpg` and `p_marshal_topfx.jpg` / `p_loom_topfx.jpg` (frames from the
transformation at half speed).

## Looks

The Threadbound Lord (models.js `plord`) is a robed porcelain puppeteer with both hands raised to the threads of a control
bar over her top hat. The body is baked (no arm pose), so every piece sits straight in the skin group; anchors are in `R0`.

| Path | At the pick (round 8+) | Capstone tier (round 16) |
|---|---|---|
| p_marshal Iron-String Marshal | big domed iron pauldrons with brass rims and spikes, an iron girder over the control bar with brass chains down to both hands, a large brass wind-up key turning in the back, a pennant in the seat's colour hanging from the girder | Colossal Strings: a colossal iron and brass puppet fist with glowing knuckles hangs at her right from its own girder and three chains; the key's bow glows and spins faster |
| p_razor Red-String Assassin | giant open shears crossed in an X behind the back (tips show over the shoulders), four red razor threads fanned from each hand like claws with needle tips, a long scarf in the seat's colour rippling out behind | Encore of Blood: the shears grow and their edges blaze with tip glints, two loaded dice showing six orbit her, a dashed red thread ring whirls at the waist |
| p_loom Loom Weaver | a great golden spinning wheel turning behind her (rim, wooden spokes, woven glow), golden threads from its rim to her hands and to the bar, a floating spindle wound with the seat's colour | Master of the Loom: a counter-turning outer rim with beads, three woven shield panes (seat colour, gold frame) orbiting the chest, a golden thread crown over the hat |

Silhouettes: wide shoulders, heavy bar and chains, key (Marshal); X of blades and claw threads (Assassin); a round wheel
(Weaver). Colours follow ascfx-puppet.js `P` (brass `#c8892a`, red `#ff2a3a`, gold `#f2c14e`).

## Transformation beats

`ascfx-puppet.js` got a one-line `beat` helper and calls it in its `pick` and `top` shows (both now wrapped in try/finally):
`pre` at the start (the look hides while the rise builds), `pick` / `top` right before the crowning flash (the look is
built into the model if needed, its gear key updated so `V3.sync` does not rebuild it, then each piece pops in with a
back-out scale and a flare, a ring climbs the Lord, sparks, a shockwave and a pillar in the path colours), `end` in the
finally. On `top` the pre-capstone look is swapped for the capstone tier. Safety nets: a look hidden over 12 s comes back;
a Lord still wearing the pre-capstone look 6 s after round 16 is upgraded with the materialize.

## Changes outside the new file

- Cherry-picked 68b017b (scene.js `skinOf` / `gearOf` / build call in `mk()`, path line in the player list). Conflicts in
  `ui.js` and `lang-th.js`: kept this branch's `pathTxt` and Thai lines, added `plPath` and the three new Thai strings.
- `index.html`: `<script src="ascskin-puppet.js">` after `ascfx-puppet.js`.
- `ascfx-puppet.js`: the `beat` helper and its calls in `pick` / `top`.

## Checks

- Headless Chrome: plain, path and capstone Lord for all three paths, pick frames for all three, capstone frames for
  Marshal and Weaver. No console errors.
- `jsc core.js research/ascendancy-poc-tests/fx.js`: 11 ok. `jsc core.js research/ascendancy-poc-tests/race_puppet.js`: 117 ok.

## Weak spots

- At game zoom the Lord is small: the Assassin reads mostly by the claw threads and the shear tips, and at the capstone the
  shear tips reach the HP tag.
- The Marshal's capstone fist is dark iron and reads mainly by its brass bands and glowing knuckles on the dark floor.
- The materialize lands inside the bright crowning flash, so the pop-in is partly washed out at speed 1.
- For seat 0 (red) the Assassin's scarf merges with the red robe; its pale edges carry it.
- The look is not shown on a Lord carried inside a transport (the carried copy is built from the plain model).
