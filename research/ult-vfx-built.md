# Ultimate VFX overhaul: what was built (Patch 3.2)

All seven Lord ultimates now go through a new module, `ultfx.js`. The design brief was
`research/ult-vfx-brainstorm-gemini.md`, but every claim in it was checked against the code first.
Two of its claims turned out to be true and useful: `M.pose` does nothing on the zlord, flord and
ylord body meshes, and the 3-layer flood throws the powder-keg bomb mesh. Its custom-shader ideas
were swapped for scrolling `CanvasTexture`s on `MeshBasicMaterial`, so the cast never has to compile
a new shader.

## Files

| File | Change |
| --- | --- |
| `ultfx.js` (new, ~410 lines) | All seven ultimates, the warp, starfall and flood shows, the Fae ward flourish, and the per-frame lingering effects |
| `scene.js` (+12 / -5 lines) | One extra `PointLight` (`ultL`, intensity 0) made in `V3.init`. Hooks: `ultFx` hands off to `V3.ultX[k]`. `starfall`, `warp`, flood `boom` and winged `ward` get optional overrides. `V3.fxTick` runs after `rainTick` and `V3.fxReset` runs in `V3.reset`. `V3.kit` exports the existing helpers. |
| `index.html` | `<script src="ultfx.js">` added right after `scene.js` |

core.js, ui.js and lang files were not touched.

Safety net: every hook in scene.js is wrapped in try/catch. If an ultfx function throws, it logs the
error, resets the grade, light and FOV (`V3.ultX.abort`), calls `release()` and the turn goes on. If
`ultfx.js` is missing, every hook falls back to the original code.

## Shared pieces (ultfx.js)

- `gradeTo(x, ms)` / `flashKick(v)`: an exposure multiplier, applied in `fxTick` after `rainTick`.
  `rainTick` resets exposure every frame once the rain mesh exists, so the multiplier has to be
  applied after it. Under reduced motion it is limited to 30% strength and kicks are off.
- `lightAt` / `lightTo`: drive the single pre-made `ultL`. Adding a light mid-game would recompile
  every lit material, so it is made once.
- `look(tile | [x, z], d, ms)`: frames the unit's body mid-screen. `V3.focus` puts the feet high, under the top bar.
- `open()`: the shared opening (vignette, grade down, spinning sigil, gather pillar and shocks).
  `run(obj, ms, f)`: like `temp()`, but it skips cached materials (`userData.keep`) and disposes
  per-cast geometry (`userData.tmp`).
- `embers` (rising Points), `comet` (glowing arc projectile), `column` (open cylinder or cone with a
  scrolling streak texture: fire, water, light), `ring` (tilted sonic torus), `sigil`.

## Each ultimate, beat by beat (times at V3.speed 1)

**Kingsfall (hlord)**: about 2.3 s of show, then the usual hurt and die events.
1. The camera frames the lord plus the first part of the line. Bronze vignette, exposure down, the Lord raises both arms.
2. A giant 3D sword appears above the lord: steel blade from an `ExtrudeGeometry` with glowing fuller runes, gold crossguard and pommel, real moon shadow. It descends from y+17 out of a golden rift (halo and god-ray sprite). It is scaled to the line length (0.95x to 2.1x).
3. Poise: the blade tips back and the exposure dips.
4. The chop: it swings 90° in 170 ms and lands flat along `e.line`. Exposure kick, gold flash, quake, shock ring, a wall of light and a small camera punch-in.
5. A molten crack strip unrolls along the line and cools from white-gold to ember over 3.8 s. Pillars, shocks, debris and bursts run down every tile at 38 ms per tile, with a slash and rays on each hit.
6. The sword shivers in the stone, then sinks and fades into rising gold embers. `release()` runs.

**Damnation (dlord)**: about 2.1 s.
1. Tight focus on the victim, crimson vignette, a red light under the target.
2. A hell-maw opens: a black disc, fire rim, rotating rune and glow. Four chain-textured tethers shoot from the pit to the victim's chest.
3. A five-finger obsidian claw with white-hot talons rises from the pit and clenches. The victim trembles.
4. A beat of dark (exposure 0.6), then the drag. The claw sinks and the victim dips. A black-cored geyser erupts: a dark inner column plus two fire columns. Twin red bolts, flash, quake, shocks, debris and rays.
5. Soul siphon: seven red comets arc from the victim into the Demon Lord, then a red pulse on the Lord. The maw closes.

**Star Gate (mlord)**: ult about 2.0 s, warps about 0.35 s per unit, starfall about 1.6 s.
1. Night falls: a dark blue vignette and a 320-point star dome fades in over the hall.
2. A 3-ring astrolabe (blue and gold tori, rune nodes, swirl lens) unfolds at the Lord. Allies light up with pillars.
3. A ley-arc tube draws itself from the Lord to the destination as the camera glides there. A second astrolabe opens over the target tile with a shock ring, a wall of light, a tall pillar and a sigil. The first gate collapses.
4. The destination gate stays open (`GATE`) through the warp events. Each warped unit vanishes into a star comet that flies into the gate and then down onto its new tile.
5. Starfall: the gate rises, turns horizontal and grows into a lens over the blast area. Crystal stars fall from the lens (spinning octahedron core, glowing shell, trail), then shock, wall, pillar and rays at each impact. Constellation lines join the struck foes. Supernova flash, quake, gong. The gate snaps shut and the dome fades.
6. Safeguards: with no foes near the gate, it closes at the end of the ult. It also closes itself after 12 s if no starfall ever arrives.

**Orbital Ray (alord)**: about 2.5 s.
1. The camera pulls back to fit every target plus the Lord (distance from the target spread and the screen aspect, 30 to 64). Deep green blackout (exposure 0.55). An uplink needle beam shoots up from the Lord.
2. A mothership iris decloaks overhead: a hex ring, a counter-rotating torus and 6 shutter blades. A holographic reticle snaps onto every enemy, with lock clicks.
3. Charge: the shutters close onto a glowing core.
4. The rake: a plasma column (outer streak cylinder, white core, beam sprite, boiling ground disc, green light) follows a Catmull-Rom path through each target, sorted by x. Each target is hit exactly when the beam reaches it: its reticle flashes, then shock, pillar, burst, wall and a gun sound. A glassed scorch trail cools behind the beam over 2.4 s.
5. The column pinches off and the iris cloaks. The camera tweens back to where it was before the ult.

**Devour (zlord)**: about 2.4 s.
1. The zlord squashes down into a crouch (`v.g.scale`, since `M.pose` does nothing on this mesh). The ground rumbles.
2. The roar: the body springs back, the FOV kicks 32 → 36.5 → 32 (skipped under reduced motion), and three tilted sonic rings plus walls expand. Every floor tile within 3 tiles pops up in a wave timed by distance (one `InstancedMesh` of hex rings), with dust puffs. Stunned enemies (`e.fall`) stagger.
3. A spectral T-rex jaw appears in profile above the Lord: translucent orange boxes with bright edge lines, interlocking fangs, glowing eyes. It opens wide.
4. The crunch: the jaws slam shut in 110 ms and lunge. Exposure kick, flash, quake. Each devoured warrior bursts in blood, and orange and green vitality comets fly into the Lord, then a green heal pulse.
5. The skull fades into embers.

**Primordial Rain (flord)**: the cast is about 2.4 s, then the existing rain takes over.
1. Cold vignette. The Lord rises 0.9 on a two-layer whirlpool cone (`v.root` is lifted and restored, because `loop()` resets `v.g.position.y` on non-fliers).
2. A sky maelstrom opens: a huge inverted cone of scrolling cyan streaks with a bright eye, and lightning around its rim.
3. The slam: the Lord drops, flash, quake, a 9-tile shock. A curling tsunami ring (lathe profile, foam crest plus a translucent body) sweeps out to radius 25 while the camera pulls back. Enemies are struck in distance order as the wave reaches them: wall, pillar, burst, splash, bolts on the first few.
4. The maelstrom dissolves while the existing `rainTick` rain, streak overlay, sea colour and thunder carry on unchanged.
5. A 3-layer flood is now a waterspout, not the keg. It is detected in scene.js as a `boom` with `par`, `from === k` and `G.rain`. The show: two counter-spinning water cones up to 9 high, bolt, flash kick, shock, wall and rising spray.
6. Lingering: every soaked unit wears one glistening cyan ring per soak layer while the rain lasts.

**Fae Flight (ylord)**: about 1.8 s, plus the 3-turn lingering effect.
1. Rose vignette. A violet moonbeam cone comes down on her. 110 petals (one `InstancedMesh`) swirl up around her in a helix.
2. The cocoon bursts: flash, rays, burst, two shock rings. She rises to the +0.75 flight height that `place()` uses, so there is no pop at the next sync. Giant iridescent moth wings (`ShapeGeometry` forewing and hindwing, a canvas texture with veins and eye spots, a glow layer) unfurl with one downstroke.
3. Lingering, while `u.wing > 0`: the wings stay on her root, follow her facing and flap gently. A rose light pool glides on the floor under her and petals drift down from the wings. A hit on her (`ward` event) makes the wings flare white and shed a petal ring instead of showing the blue dome. When the wings expire they fold and fade over about 0.45 s and everything is freed. A loaded save with `wing > 0` gets its wings at once.

## Performance notes

- Hero meshes (sword, claw, astrolabe rings, skull, wings, wave lathe, iris) and all textures are built once, lazily on first use. Per-cast materials and geometries are disposed. Cached ones are marked `keep`.
- No new shader programs: only `MeshBasicMaterial`, `MeshStandardMaterial` (sword and claw), `PointsMaterial`, `LineBasicMaterial` and `SpriteMaterial`. The first Kingsfall and Damnation compile a Standard variant once.
- One extra point light (`ultL`, no shadow) exists for the whole session. Each lit pixel pays for one more point light, even at intensity 0. This is the main steady-state cost. If it shows up on weak GPUs, `ultL` could replace `V3.sel` during ultimates instead.
- Peak per-cast extra draw calls are about 10 to 25 (Orbital Ray scorch discs are the most, around 28 small quads over 2.4 s). Particle counts are capped: petals 110 (20 under reduced motion), embers 70 to 90 (16).
- Lingering costs: 2 draw calls per winged Lord (wings attached to the root, plus floor pool and a 18-petal instanced mesh), and one tiny torus per soak layer.
- Measured in headless Chrome (Metal GPU, 960x560), the in-game renderer showed 41 to 102 draw calls per frame during casts.
- Resource check: 3 s after every cast, scene children were back to the pre-cast count or below (units died). The exceptions are the expected rain children (rain mesh, soak rings, splash particles) and the 2 Fae lingering objects. The ult light was back to 0, FOV 32, exposure 1.25 (0.85 while it rains, as before) and the vignette at 0.

## Timing (whole event queue: ult plus the hurt and die events, V3.speed 1)

| Ult | Before | After |
| --- | --- | --- |
| Kingsfall | 4.6 s | 5.5 s (trimmed afterwards by about 0.3 s) |
| Damnation | 2.6 s | 3.4 s (trimmed afterwards by about 0.2 s) |
| Star Gate | 5.4 s | 5.1 s |
| Orbital Ray | 4.0 s | 3.8 s |
| Devour | 4.9 s | 4.9 s |
| Primordial Rain | 5.3 s | 5.7 s |
| Fae Flight | 2.2 s | 2.4 s |

At bot speed (`V3.speed = 3`) all seven ran in 0.8 to 2.3 s with no errors. Every wait goes through `V3.wait` or `tw`, and `later()` divides by `V3.speed`.

## What was verified, and how

Test rig: the folder was served with `python3 -m http.server` and driven with headless Chrome over the DevTools protocol.
The scripts live in the session scratchpad: `cdp.py`, `run.py`, `setup.js`, `life.py`. ui.js is block-scoped, so its
`flush` cannot be reached from outside. The rig calls `newGame` and `ult` directly and plays the events through `V3.play`
the same way `flush` does. No debug hook was added to the game.

- **All 7 ultimates were seen rendered**, at half speed, 12 to 20 frames each. I looked at the contact sheets and fixed framing, overexposed materials, the iris and maelstrom sitting off-screen, and the unreadable skull.
- The flood waterspout was seen rendered (3-layer soak in the Rain test). The keg no longer appears.
- Fae lingering was seen: wings after the cast, wings following a move, the ward flare, the fold-away on landing (children back to the base count), auto-wings for an already-winged Lord, and `V3.reset`.
- Star Gate with no foes near the gate: the gate closes and the vignette clears.
- All 7 also ran with `prefers-reduced-motion: reduce` emulated, and at `V3.speed = 3`. No console errors from my code in any run (the collector was checked with a probe `console.error`).
- Syntax: `jsc` `new Function(readFile(...))` passes for scene.js and ultfx.js.
- Not tested: the real click-to-ult path through ui.js (the same `V3.play` calls, but not the same caller), the cinematic cut-in followed by the ult (`V3.cine` was off in the tests), mobile or portrait layouts, the Thai build, and weak integrated GPUs (only measured on the Mac's GPU).

## Known issues

- The Devour skull is a stylised box-and-edge-line ghost. It reads as a giant jaw in profile but not as an anatomical T-rex skull.
- The Star Gate rings look closer to white than blue on the bright floor, because they are additive.
- The Kingsfall sword is solid and depth-tested, so it covers units on the line for about 1 s, and it can clip through a pillar on long lines.
- With several Fae Lords flying at once, each has its own rig. This was only tested with one.
- The flood is detected by a heuristic (`par && from === k && G.rain`). It would misfire if core.js ever sends another `par` boom on the thrower's own tile while it rains (none today).
- Kingsfall sizes its sword from the full ray to the wall. On a very long empty ray the sword reaches beyond the last enemy (capped at 22 units).

## Recommendations that need core.js changes (not made)

1. Flood event: emit `ev('boom', { k, from, par: 1, fx: 'flood' })`, or a dedicated `ev('fx', { k: 'flood', at })`. scene.js could then drop the heuristic. Note `fx: 1` alone would route it into the dragon/turret projectile branch, so use a string and update the scene.js check to match.
2. Kingsfall: add `reach` to the ult event (the index of the last tile on the line with an enemy) so the sword and the crack can stop there.
3. Star Gate: include the warped unit ids in the starfall event, if you want the gate to close exactly after the last arrival instead of on its own timer.
4. Optional: a lightweight `ev('wing', { u, on })` when Fae Flight ends (`--u.wing === 0`), so the fold could play at that moment instead of being polled every frame.
