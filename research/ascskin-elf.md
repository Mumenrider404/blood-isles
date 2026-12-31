# Lord path looks, Eclipse Elves

File: `ascskin-elf.js`, loaded right after `ascfx-elf.js` in index.html. It registers `V3.ascSkin[path] = { build, beat }`
for e_siege, e_assassin and e_support, built on the same rig / reveal / safety-net code as `ascskin-a.js`.

Contact sheets in `research/ascskin-elf-sheets/`:
- `<path>.jpg`: rows plain, path (round 9), capstone (round 16); columns front, back, game zoom.
- `close.jpg`: close front and side portraits, pick and capstone, for all three paths (rows siege, assassin, support).
- `<path>_pickfx.jpg` / `<path>_topfx.jpg`: frames of the transformation at speed 0.5 (e_siege and e_assassin pick,
  e_support and e_assassin capstone).

## Looks

| Path | At the pick (round 8+) | Capstone tier (round 16) |
|---|---|---|
| e_siege Witherbark Warden | two bark antlers branching wide from the temples with glowing amber sap at the tips and leaves in the seat colour, stacked bark pauldrons with thorns, a tall bark tower shield with a glowing root rune in the knife hand | the antlers grow a third tier of tines and leaves, eight thorn roots ring her feet, a heart of amber sap burns in her chest |
| e_assassin Umbral Glaivemaster | the glaive head becomes a double moon blade (a big violet crescent behind, a smaller one in front, a spike on top) with a streamer in the seat colour, a thin sickle moon slants behind her back, streamers from the shoulders, two small moon blades circle her waist | crescent wings (three violet blades a side fanned in a V), five circling moon blades, a violet shadow aura |
| e_support Eclipse Hierophant | a ring of eight moon phases turning behind the head, a silver crescent mitre with a teal gem, a long veil in the seat colour, three teal lanterns drifting round her | a second, larger phase ring turning the other way, a small glass dome of twilight closing over her (the ult's dome motif), six lanterns |

Silhouette first: wide and heavy (antlers and shield) / sharp and lopsided (moon axe, sickle, V wings) / round and tall
(phase ring, mitre, dome). Colour second: amber, violet, teal. Seat colour on leaves, streamers and veil.

## How it sits on the body

- The elf Lord (models.js `elord`, elfMan at scale 1.12) is not in the pose table `PK`, so it uses `PK.lev`: no arm
  pose, lean pivot at y 0.7, twist. The rig is a lean group plus a twist group only; pieces hang off the body, not hands.
- Anchors (`ELF`): shoulders y 1.48, head 1.7, head top 1.86, back z -0.17, glaive head at (0.34, 2.35, 0.16), knife
  hand at (-0.32, 0.95). The shield sits by the knife hand, the moon blade on the glaive head.
- Shared geometry, materials and textures built once and marked keep; per-Lord state in a WeakMap; one tick chained on
  `V3.fxTick`; reduced motion freezes idle motion.

## Transformation beats

`ascfx-elf.js` `ascend(big)` (pick and capstone show) now calls `beat(e, v, k)`: `pre` at the start (look hidden while the
emblem, black sun and pillar build), `pick` / `top` on the crest flash (the look is built into the model, its gear key
updated, then each piece pops in with a flare, a ring climbs the Lord, shockwave and pillar in the path colours), `end`
in a new `finally`. The hold after the flash went from 500 ms to 700 ms (900 ms at the capstone) so the materialize is
seen before the camera lets go. Safety nets as in part A: a look hidden over 12 s is shown again; a Lord still in the
pre-capstone look 6 s after round 16 gets the capstone materialize.

## Changes outside the new file

- Cherry-picked 68b017b (skinOf / gearOf / build call in scene.js mk(), path line in the player list). Conflicts in
  `ui.js` (kept this branch's newer `pathTxt`, added `plPath`) and `lang-th.js` (kept both string lines).
- `index.html`: one `<script src="ascskin-elf.js">` after ascfx-elf.js.
- `ascfx-elf.js`: the `beat` helper and the three calls inside `ascend`.

## Checks

- No console errors in the look and transformation runs (headless Chrome, cache off).
- `jsc core.js research/ascendancy-poc-tests/fx.js`: 10 ok. `jsc core.js research/ascendancy-poc-tests/race_elf.js`: 117 ok.

## Weak spots

- The Glaivemaster's capstone wings overlap each other into a soft violet mass at game zoom; the V reads, single blades do not.
- The moon blade on the glaive is seen edge-on from the front; it reads best from the side.
- The Warden's capstone antler tips reach the HP tag at game zoom.
- The elf Lord has no arm pose, so nothing follows a swing; pieces only follow lean and twist (same as the base glaive).
