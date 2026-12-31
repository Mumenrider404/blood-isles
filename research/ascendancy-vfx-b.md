# Lord Ascendancy VFX, part B: Dinosaurs, Leviathans, Fairies

Effects for the 9 ascendancy paths of three races (design: `research/lord-ascendancy-proposal.md`, sections 3.5 to 3.7).
They were built before the rules exist, against this event contract:

| Event | Handler | What it is |
| --- | --- | --- |
| `fx` `{ k: 'asc_pick', path, u, at }` | `V3.ascFx[path].pick(e)` | The path is chosen: a 2 to 3 s ascension on the Lord |
| `fx` `{ k: 'asc_top', path, u, at }` | `V3.ascFx[path].top(e)` | Round 16, the capstone wakes: a 1.5 to 2 s flourish |
| `ult` `{ u, k, from, to, line, hits, fall, path }` | `V3.ascFx[path].ult(e, v)` | The path's version of the race ult |

Part A (human, demon, alien, mage) lives in `ascfx-a.js`, built by another agent. Both files merge into `V3.ascFx` with `Object.assign`.

## Files

| File | Change |
| --- | --- |
| `ascfx-b.js` (new, about 380 lines) | 27 effects (9 paths x pick / top / ult), shared helpers, path emblems, abort path |
| `index.html` | `<script src="ascfx-b.js">` right after `itemfx.js` |
| `scene.js` (+5 lines, test dispatcher, this branch only) | `fx asc_pick / asc_top` call `V3.ascFx[path].pick / top`. In `ultFx`, an ult with `e.path` calls `V3.ascFx[path].ult` when it exists, otherwise the normal ult runs. Both are wrapped in try/catch. On a throw they call `V3.ascFx.abortB` (or `V3.ultX.abort`) and `release()`. This must be reconciled with the rules agent's dispatcher at merge. |
| `research/ascfx-b-sheets/*.jpg` | One contact sheet per path. Rows are pick, top and ult. Each row has 6 frames at half speed. |

## How it is built

- It builds on `V3.ultX.kit` the way `itemfx.js` does, so it shares one exposure grade, one ult light, the camera `look`, `sigil`, `column`, `ring`, `comet`, `embers`, `run` and the textures. It also uses `V3.kit` (`shock`, `pillar`, `wall`, `rays`, `burst`, `debris`, `slash`, `quake`, `flash`, `dim`). If `ultfx.js` is missing, nothing is registered.
- **Path emblem.** Each path has a glyph drawn once on a 256 px canvas:
  - Titan: a mountain
  - Apex: three claw marks
  - Nest: an egg in a nest
  - Tide: a curling wave
  - Abyss: jaws with teeth
  - Oracle: an eye
  - Briar: a thorn ring
  - Moon: a crescent with a blade
  - Queen: a crown over a ring of mushrooms

  The emblem spins on the floor under the Lord (`floorEm`). At the end it rises over the Lord's head as a crest sprite (`crest`). This is the shared "you are now X" signal across all 9 paths.
- **Shared frame.** `rise()` gives the opening: a vignette in the path's colour, the grade down, the camera framing the Lord, the floor emblem and rune sigil, a gather pillar and the ult light. `crown()` gives the close: the crest, a shock ring, rays, a small flash and exposure kick, then the fade back.
- **Ults.** Most ults run the race ult from `ultfx.js` (`V3.ultX.zlord / flord / ylord`) and add timed path beats on top. Three ults change the base call:
  - Briar Warden: she roots instead of flying, so her ult is its own show. No wings are made.
  - Nest Matriarch: she roars and heals instead of biting, so her ult is its own show.
  - Apex Predator and Glade Queen: these call the base ult with `from` moved to the landing tile or to the chosen ally.
- **New helpers.**
  - `swarm`: an InstancedMesh placed by a callback each frame. Used for rocks, slabs, spires, twigs, leaves, eggs, coral, thorns and stars.
  - `motes`: rising or falling Points.
  - `cracks` and `cracksAt`: glowing fault strips and claw gouges.
  - `dizzy`: a halo of stun stars.
  - `heal`: a pillar, a soft column, a ring and motes.
  - `stagger`, `vine` (a thorned TubeGeometry that draws itself), `shrooms`, `crownMesh`, `blades` (orbiting crescent rings), `arc` (a crescent slash), `fins`, `pool`, `jaws`, `moonSpr`, `monoliths`, `spires`, `rockArmour`, `coral`.
- **Bot turns.** Every wait goes through `V3.wait`, `K.tw` or `later`, so V3.speed scales them. On top of that, `bot()` (V3.speed > 1) skips the camera moves and cuts the slow holds to 45%. At V3.speed 3 a pick plays in 0.2 to 0.7 s of real time and an ult in 0.4 to 1.0 s.
- **Reduced motion.** The kit already removes flashes, shake and exposure kicks. `swarm` and `motes` cap particle counts at 12 to 14. A few bursts are skipped.
- **Abort.** `guard()` wraps every handler. It snapshots the Lord's root position and scale and the body's scale and rotation. On a throw it restores them and shows the body. Then `abortB` frees anything still alive (eyes sprites, the briar cage, the oracle eye, reticles), resets grade, light and FOV (`V3.ultX.abort`) and clears the vignette. 750 ms later it resets the grade and light again, unless a new show has started.

## Each path (times at V3.speed 1)

### Dinosaurs

**Titan `z_titan`** (basalt `#3a322d`, magma `#d95b16`, gold `#ffb347`)
- **pick** (about 3.0 s): faceted basalt rocks lift off the floor, orbit, then slam into the body. The Lord swells. Two stomps: quake, shock, wall, magma cracks and debris. Crest: the mountain. Uses `swarm` (rockArmour), `cracks`, `K.shock/wall/debris/quake`.
- **top** "Unmovable" (about 1.5 s): eight basalt monoliths burst up in a ring and clamp. An amber band column and a gong. Uses `monoliths`, `column`.
- **ult** "Devour: Quake" (about 2.4 s): the Devour ult, plus magma cracks and a ring of basalt spires at the roar. Every enemy building within 2 gets spires, cracks, a pillar and debris, then a green comet back to the Lord (the 50% heal). Uses `spires`, `cracks`, `comet`.

**Apex Predator `z_apex`** (crimson `#ff1e38`, ivory `#ffd6c2`)
- **pick** (about 2.1 s): dark leaves swirl round the Lord like brush. She crouches and red slit eyes open. A lunge forward bursts the leaves outward, leaves three claw gouges and a triple slash, and she snaps back. Uses `swarm` (leaves), `cracksAt`, `K.slash`.
- **top** "Blood Frenzy" (about 1.7 s): three heartbeat pulses, then eight blood comets spiral into her. Embers follow.
- **ult** "Devour: Pounce" (about 3.2 s): a leaf burst, then a parabolic leap from `from` to `to` with a crimson comet trail. The camera follows. A landing quake with claw gouges, then Devour from the landing tile. The root is left on `to` (the rules move the Lord there). Slashes land on the hits.

**Nest Matriarch `z_nest`** (yolk `#ffc94a`, jade `#6ee887`, amber `#e87a3d`)
- **pick** (about 2.9 s): twigs weave a nest round her feet. Three glowing eggs rise and orbit, then crack with rays. Jade motes rise. She rears up with a ring.
- **top** "Hatching Season" (about 1.9 s): eggs grow on the free tiles beside her, wobble, and crack open in gold rays and shell bursts. Real spawns are left to the rules' own `spawn` events.
- **ult** "Brood Roar" (about 2.4 s, its own show): a crouch, then a roar with gold and jade sonic rings. Allies within 3 bloom green, with a comet from her to each. Units in `fall` get amber stun stars and stagger.

### Leviathans

**Tidebreaker `f_tide`** (surge `#73d2ff`, storm `#2b76a8`, coral `#ff8a6a`)
- **pick** (about 1.9 s): a ring wall of water rises round her and coral branches grow up her sides. The wall crashes outward in a foam ring.
- **top** "Drowned Walls" (about 1.6 s): water spreads outward. Each enemy building within 6 gets a water column, coral and dripping water.
- **ult** "Rain: Storm Surge" (about 2.7 s): Primordial Rain, with coral at her feet. As the tsunami goes out, a water ram flies to each of the 5 nearest enemy buildings and bursts as a geyser with a wall, a shock and coral.

**Abyssal Hunter `f_abyss`** (lure violet `#8c52ff`, blood `#ff385c`, trench `#1f1947`)
- **pick** (about 2.5 s): a dark pool opens under her with a violet swirl. Three shark fins circle and blood motes drift in. Violet eyes open, then a ring of fangs rises from below and snaps shut. Crest: the jaws.
- **top** "Feeding Frenzy" (about 1.6 s): the pool opens and four blood-rimmed fins race round. Blood comets spiral in.
- **ult** "Rain: Marked Tide" (about 2.7 s): a blood reticle, a dark pool and two fins mark the clicked target while the rain opens. Jaws erupt under the target near the end of the tsunami.

**Tide Oracle `f_oracle`** (sea jade `#42f5c5`, tide gold `#ffd97d`)
- **pick** (about 2.4 s): she lifts on a small whirl of water while ripples spread. The oracle-eye emblem opens on the floor, then tilts up and rises into the air over her. Droplets fall.
- **top** "Undertow" (about 1.8 s): a wide whirlpool opens under her and glints are dragged inward.
- **ult** "Rain: Monsoon" (about 2.7 s): Primordial Rain with the oracle eye in the storm. Healing drops fall on every ally. Each soaked foe gets a closing ring and a downward spiral (the slow).

### Fairies

**Briar Warden `y_briar`** (emerald `#39c96b`, rose `#e84a8a`)
- **pick** (about 2.4 s): six thorned vines burst from the floor and curl up round her, with roses at their tips. A ring of thorns sprouts.
- **top** "Thornwall" (about 1.5 s): a ring of solid green thorns erupts two tiles out. A green pulse heals allies within 2.
- **ult** "Fae Flight: Briar Fortress" (about 2.5 s, its own show, no flight, no wings): green root cracks run to the six neighbours and eight vines rise. A translucent bark dome studded with 40 thorns grows round her. Adjacent foes get thorn spikes and a blood burst.

**Moonblade `y_moon`** (starlight `#d8ecff`, ultraviolet `#6b3dfa`)
- **pick** (about 2.3 s): a crescent moon hangs behind her, a moonbeam falls, and a crescent blade orbits her. Three silver crescent slashes, then the crest.
- **top** "Eclipse" (about 2.1 s): a dark disc slides over a white moon over her head and leaves a violet corona. Then silver rays.
- **ult** "Fae Flight: Moonstrike" (about 2.1 s): Fae Flight under a crescent moon. Two moon blades orbit her as the wings open, and a silver X cut follows.

**Glade Queen `y_queen`** (mint `#7affd4`, pollen `#ffe37a`, orchid `#ff8ad8`)
- **pick** (about 2.3 s): twelve mint mushrooms pop up in a ring, pollen motes rise, and a gold crown of light settles over her head.
- **top** "Fairy Ring" (about 1.6 s): the mushroom ring spreads out over the neighbours and heals the adjacent allies.
- **ult** "Fae Flight: Sanctuary" (about 2.8 s): a gold crown and a gold comet go from the queen to the chosen ally (`e.to`). A mushroom ring sprouts round the ally, then Fae Flight plays on the ally's view, so the wings go on the ally. Allies within 2 of the target heal. The ally's pose resets afterwards.

## Testing

- Headless Chrome over CDP on port 9352, serving the worktree on port 8772. A 2-player game uses the matching race. The Lord sits near the middle, with 3 allies behind it, 4 enemies and an enemy Archer Tower. Each handler is fired through `V3.play` with a fake payload. Rig: `run.py`, `setup.js`, `sheet.py` and `psheet.py` in the session scratchpad (`vfxb/`).
- All 27 effects were checked at V3.speed 0.5 (10 frames each), at 3 (bot) and under emulated `prefers-reduced-motion`. There were no console errors. After every effect, exposure, the ult light, FOV, the vignette and the Lord's body scale and height were back to their values from before.
- Forced-throw test: `V3.kit.shock` was replaced with a throwing stub for the Titan pick, Abyss ult, Briar ult and Apex ult. Grade, light, FOV, vignette and the Lord's body were all restored. A throw inside a deferred `later()` beat is uncaught, the same as in itemfx.js, and the show goes on.
- Fixes made after reading the sheets:
  - Darker, faceted basalt rocks (they were pale balls).
  - The abyss pool was a square plane: now a soft circle, smaller.
  - The abyss emblem's fangs read as "WWW": redrawn as filled teeth.
  - The mushrooms were white blobs: now solid mint.
  - The thorn rings were white additive spikes covering the screen: now solid green thorns, smaller.
  - The moon and eclipse were off-screen at the top: moved into frame.
  - Dimmer crest flash and rays.
  - Smaller white walls in the Nest roar and the Tide pick.
  - Bigger Quake spires.
  - Allies in the test were moved behind the Lord so they no longer hide it.

## Known weak spots

- Ult variants built on a race ult stay dominated by that ult's own look, mostly the very bright tsunami frames. The path beats are clearest before and after them.
- Nothing lingers between turns: the Briar root cage, the Monsoon's longer rain and the Moonblade's 2-turn flight have no persistent visual. That would need an `fxTick` hook keyed to the new unit flags (`u.root`, and so on) once the rules exist.
- The Apex pounce moves the Lord's root to `e.to` itself. If the rules also emit a `move` event for the pounce, one of the two has to go at merge.
- The Glade Queen ult relies on Fae Flight's wing rig, which `fxTick` only keeps while `u.wing > 0`. A warrior target needs the rules to set `wing` on it, or the wings fold after about 6 s.
- Bright frames: like the race ults, the busiest moments go close to white at the Lord for 100 to 200 ms.

## Credits

Built by Claude (Opus 5.5) agent; art direction review by Gemini (gemini-4-carbon-high).

Gemini gave the per-path art direction before the build: the palettes above and the signature motifs (basalt for the Titan, crimson slit eyes for the Apex, a violet lure for the Abyss in place of cyan, jade and gold for the Oracle, solid thorn spikes and rosebuds for the Briar, the eclipse disc and corona for the Moonblade, a mint mushroom ring and a gold pollen arc for the Queen). The post-build contact-sheet critique could not run: agy returned a 429 quota error, with a reset in about 4 h. The final tuning pass was done by Claude alone, from the contact sheets.
