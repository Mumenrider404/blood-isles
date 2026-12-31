# Shop item VFX: what was built (Patch 3.2)

Before this patch, every shop item except the Powder Keg throw played only a small particle burst. Each item now has its own staged effect, built the same way as the Lord ultimates in `ultfx.js`. The code is in a new module, `itemfx.js`. core.js was not changed: every effect reads the events core.js already sends.

## Files

| File | Change |
| --- | --- |
| `itemfx.js` (new, about 335 lines) | All item effects, the open-gate and Phoenix-ember state, the safety timeouts and the abort path |
| `scene.js` (+8 / -3 lines) | Hooks: `fx` gate, phoenix, dawn and potion go to `V3.itemX[k]`. `mark` goes to `V3.itemX.mark`. A `boom` with `raid` goes to `V3.itemX.raid`. A `boom` with no `par` and no `fx` goes to `V3.itemX.keg`. `spawn` asks `V3.itemX.rise(view, unit)` first. `roll` with `k > 1` calls `V3.itemX.curse(e)` alongside `V3.roll`. `V3.kit` exports the die (`get die()`). The old bursts stay as the fallback. |
| `ultfx.js` (+2 lines) | Exports its helpers as `V3.ultX.kit` (grade, flash kick, ult light, `look`, `embers`, `comet`, `column`, `ring`, `sigil`, `run`, textures and so on), so items and ultimates share one exposure grade and one light |
| `index.html` | `<script src="itemfx.js">` loads right after `ultfx.js` |

Safety net. Every hook in scene.js is wrapped in try/catch. If an item effect throws, `V3.itemX.abort()` runs. It raises a sunk Lord back to her tile, frees any open portal, ribbon or ember bed, resets the grade, the light and the FOV (`V3.ultX.abort`), clears the vignette and blends the sky back to the phase look. 750 ms later it runs `V3.ultX.abort` again, because a tween that started before the throw can still set the light or the grade when it finishes. The second call is skipped if another item effect has started since. The spawn hook falls back to the normal `place`, with scale 1 and the unit visible. If `ultfx.js` is missing, `V3.itemX` is never defined and scene.js plays the old effects.

Pending state has timeouts. An open destination gate, an ember bed with no spawn after it, or a sunk Lord whose `die` event never arrives is cleaned up after 9 s. `V3.fxReset` (new game) clears all of it.

## Each item, beat by beat (times at V3.speed 1)

**Blood Gate Scroll** (`fx gate out`, `die ride`, `spawn`, `fx gate in`): about 2.7 s for the whole sequence.
1. The camera frames the Lord. A crimson vignette comes up and exposure drops. She raises her arms.
2. A blood portal opens under her. It has a black pit, a turning swirl, a red glow, a rim ring, a seven-point rune circle drawn on a canvas, and a low wall of scrolling blood streaks. A rune sigil and a spiral of blood motes climb around her.
3. She sinks into the floor. She spins and narrows as she goes, while a blood column and a pillar of light rise. Then a red flash, a shock ring, rays and a blood burst. Her mesh is hidden, and the `die ride` event removes it.
4. A ribbon of blood (a tube that draws itself along a Bézier arc) and a comet carry her to the destination. The camera glides along, and the ult light rides the arc. The first portal collapses.
5. A second portal opens at the destination and stays open, swirling. On `spawn` she climbs out of it, spinning, with a blood column and a rising spiral.
6. `fx gate in`: the eruption. Flash, two shock rings, a wall of light, rays, blood and embers. The portal snaps shut and the ribbon fades.

**Sky Raid, the call** (`mark`): about 1.6 s.
1. The camera frames the marked tile. A flare launches with a smoke trail, bursts into red rays and sparks, then hangs and drifts down while it lights the area red.
2. Red smoke rolls up from the target. A reticle snaps down onto the radius-2 area (world.js keeps drawing its pulsing orange outline).
3. Engines drone far off, and the shadows of three bombers sweep across the mark.

**Sky Raid, the landing** (`boom` with `raid`, then the `hurt` events): about 2.3 s before the damage numbers.
1. A wide shot of the area, a warm vignette and the engine drone with low rumbles.
2. Three low-poly bombers fly over in a V at height 6.8 and cast real moon shadows. Each bomber is one merged mesh with vertex colours: a grey fuselage, dark wings, crimson bands, wing tips and tail. Each also has a glow mesh (cockpit, nav lights), propeller-blur discs and four exhaust glows. Every bomber is a clone of one cached build.
3. A carpet of 15 bombs (6 under reduced motion). Each bomb drops from the belly of a bomber and noses over as it falls. Impact points cover the radius-2 area and are walked along the flight line. Each impact gets a fireball, a shock ring, sparks, smoke, debris on every third bomb, a boom, a small quake and an ult-light flash.
4. Finale: one large fireball, a fire column, two shock rings, a wall, rays, embers, a smoke mushroom and a strong quake. Small fires keep flickering in the craters for about 1.8 s.

**Phoenix Feather** (`die`, `fx phoenix`, `spawn`, `heal`, `big`): about 1.9 s for the phoenix, plus 0.65 s for the rise.
1. The camera frames the tile beside the Nexus. A deep orange vignette and a gold rune sigil appear on the floor.
2. A fire bird spirals down from the sky. It has flapping flame wings (`ShapeGeometry` with a feathered fire-gradient canvas texture), a white-hot head, a glowing body and an 18-sprite fire tail that trails its flight history. The ult light follows it.
3. Impact: two fire columns, shock rings, a wall, gold rays, embers and debris. Then giant flame wings fling open over the tile and fade. A glowing ember bed stays on the floor.
4. On `spawn` the Lord rises out of the embers. She grows from half size with her arms raised, inside a fire spiral, a column and embers. A gold shock and pillar mark the moment she stands. The vignette clears.

**Second Dawn** (`fx dawn`, `big`): about 2.3 s.
1. The night deepens (exposure 0.55, black vignette). The Lord raises her arms.
2. A vertical slit of gold light tears open behind her.
3. A sun climbs out of the tear behind her: a white core, a gold corona, rotating rays and nine god rays fanning down. The phase look blends to the dawn look (`V3.worldBlend('0')`). The ult light, a gold vignette and a soft flash join in.
4. A band of light sweeps across the whole hall from back to front. Shock rings, a wall, a pillar, a sigil, a ring and gold embers rise at the Lord.
5. The sun sinks away and the phase look blends back over 1.5 s to the current phase (late game: night).

**Blood Potion** (`fx potion`, `heal`): about 0.9 s.
1. If the Lord sits near the screen edge, the camera eases her into frame.
2. The vial (the item's own model) flips up over her head with a red glow, then shatters. Glass shards fly, blood bursts and a few rays flash.
3. Two strands of blood motes spiral up around her inside a spinning blood column. A small red healing dome, a pillar, a sigil and a red light fade out as the heal number appears.

**Powder Keg** (`boom`, no `par`, no `fx`, `from !== k`): about 0.95 s.
1. The lit keg tumbles over in an arc, its fuse spitting sparks.
2. A three-layer fireball (white, orange, then deep red cooling to soot), a shock ring sized to the blast, a wall, rays, two spark bursts, wood debris, a smoke plume, a short flash, a quake and an orange light burst.
- A `boom` on the thrower's own tile is the Fossil Reef wave (core.js `x.wave`). It used to throw a keg straight up and down. It now plays a cyan water ring, a wall and spray instead.

**Cursed Die** (`roll` with `k > 1`): runs inside the existing 1.2 s roll and adds no time.
- A violet rune sigil turns behind the extra die, inside a violet aura, with ten violet flame wisps rising around it. A purple vignette pulses at the screen edge. When the die lands, its halo turns violet.

## Bot turns, reduced motion, settings

- Every wait goes through `V3.wait`, `K.tw` or `later`, so bot turns are 1.5x or 3x shorter. At V3.speed 3 the whole gate sequence took 0.98 s, the raid landing with its hurt and die events 1.45 s, Second Dawn 1.1 s and the potion 0.44 s.
- Reduced motion: no flashes, no shake and no exposure kicks (shared `gradeTo` and `flashKick`, `K.flash`, `K.quake`). Particle counts are capped (spirals 14, bombs 6, fire tail 4, god rays 3), and there is no smoke and no lingering crater fire.
- `V3.freeCam`: `look` does nothing, so the camera is never moved.
- The "Ultimate cutscenes" setting (`V3.cine`) only controls the ult cut-in panel. The item effects do not use it.

## Performance notes

- Built once and cached: the bomber (3 merged geometries, 4 shared materials), the bomb geometry, the bomber shadow, the phoenix wing geometry, the vial and keg props, the portal pit disc, and every texture (gate rune, phoenix wing, light band, propeller blur). Per-use materials and geometries are disposed by `run` and `free`. Cloned scrolling textures are disposed when their portal or ribbon closes.
- No new shader programs except one `MeshStandardMaterial` variant with `vertexColors` for the bomber body, compiled the first time a raid lands.
- Peak extra draw calls: the raid finale, about 3 bombers x 7 draws plus up to 15 bombs plus the impact effects. The bombers are gone before the finale starts.
- Resource check: 3 s after each effect, the number of scene children was back to the pre-effect count (minus units that died). Ult light 0, exposure back to the phase value (1.3 mid game, 0.98 late), vignette 0, time of day back to the phase, Lord visible at scale 1.

## How it was tested

The rig serves the folder over the existing local server (http://127.0.0.1:8765). It drives headless Chrome (Metal GPU, 960x560) over the DevTools protocol, starts a crafted 2-player state, calls the real core.js function for each item (`gate`, `raid`, `raids`, `hurt` on a Lord holding a feather, `dawn`, `drink`, `bomb`, `reroll`), then plays the events through `V3.play` the way ui.js `flush` does. Scripts and frames are in the session scratchpad (`itemfx/run.py`, `setup.js`, `abort.py`, `botgame.py`).

- Every item was rendered at 0.25x to 0.5x speed and checked on a contact sheet. Fixes made after looking at the sheets:
  - The square portal pit became a disc.
  - Second Dawn was too bright and was toned down; the sun was moved behind and above the Lord.
  - The bombers were too pale. They got vertex-coloured paint and wider formation spacing so their wings no longer overlap.
  - The bomber shadow was invisible (back-face culled) and is now double-sided.
  - The flare was lowered so it stays in frame.
  - The phoenix spiral starts lower so it stays on screen longer.
  - The potion got a bigger vial and a blood column.
  - The potion and keg now frame their tile when it sits near the screen edge.
- All items ran again at V3.speed 3 and under emulated `prefers-reduced-motion: reduce`. No console errors (the collector was checked with a probe `console.error`).
- Forced failure: `V3.kit.shock`, `wall`, `pillar` or `rays` was replaced by a function that throws, then the gate, dawn, raid, potion and keg events ran. In every case exposure, light, vignette, time of day and the Lord (visible, scale 1, standing on her tile) were restored. No portal or ribbon was left in the scene.
- A 4-bot game ran through `botStep` and `endTurn` at V3.speed 4 for 90 s (265 bot steps, rounds 1 to 5), with every bot topped up with a gate, a raid, a potion, a keg, a feather and a die. It played 15 Sky Raid calls, 12 landings, 8 potions and 2 kegs, next to ultimates, Star Gate starfalls and the Primordial Rain. No console errors. 3 s after the run, the scene held only units and fixed objects, with no leftover effects. The bots never used the gate, Second Dawn or the feather, because those wait for round 8, the late game or a Lord's death. Those three are covered by the direct tests above.
- Syntax: the jsc `new Function(readFile(...))` check passes for itemfx.js, scene.js and ultfx.js.
- Not tested: the real click path in ui.js (the same `V3.play` calls with a different caller), the `big` banner timing next to the effects (the rig waits 700 ms instead), mobile and portrait layouts, the Thai build, and weak GPUs.

## Known issues

- The bombers are deliberately simple: boxes and cylinders, readable from the high camera but not detailed up close.
- From the high camera the Second Dawn sun cannot sit on a true horizon. It rises just behind and above the Lord, and its additive god rays wash over her for about a second.
- If the Blood Gate's `die ride` event were ever skipped, the old mesh would stay sunk until the 9 s timeout restores it. core.js always sends the four events together.
- The Fossil Reef water ring is a side fix: it was the keg throw before.

Built by a Claude (Opus 5.5) agent.
