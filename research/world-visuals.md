Built by Claude (Opus 5.5) agent

# World visuals: time of day, fountain, tower threat, ult follow-ups, overview camera

Visual and UI only. No game rule changed and core.js was not edited.

## Files

| File | Change |
|---|---|
| `world.js` (new, about 150 lines) | Time of day, phase beat, fountain ring and heal spring, range outline, −70% badge, telegraph reticles |
| `scene.js` | Hooks only: `V3.worldTick` (each frame, before `rainTick`), `V3.onSync`, `V3.onMarks`, `V3.onHeal`, `V3.worldReset`, the `land` event goes to `V3.ultX.land`. The hemisphere light is stored as `V3.hemi`. Water shader gets `lt`, `sk` and `fc` uniforms. Rain exposure now uses the base `V3.exp0` instead of 1.25. Lamps and the core light scale by `V3.lampK`. The intro exposure is rescaled to the phase. `V3.focus(k, d, ms, force)` does nothing in overview mode unless `force` is set. The kit also exports `moon`, `hemi`, `embers`, `hl` and `fxs`. |
| `ultfx.js` | Kingsfall uses `e.reach`. Fae wings wait for the `land` event and fold on it (`V3.ultX.land`). `fxTick` grades on top of `V3.exp0`. `look()` and the Orbital Ray and Rain camera restores are skipped in overview mode. |
| `ui.js` | The `big` event calls `V3.phaseBeat(e)` (not awaited, runs during the banner). Adds the Overview button, `DO.cam`, the V key and edge panning. `DO.map` and `DO.see` force the camera move. A new game in overview mode starts zoomed out. |
| `index.html` | Script tag for `world.js` after `ultfx.js`. CSS for the camera button (the label is hidden under 820 px, only the icon shows). |

## Per goal

1. **Time of day.** There are four looks: `orig` for the title-screen demo (unchanged), 0 morning, 1 evening and 2 night. Each look sets sun colour, intensity and position, hemisphere sky/ground/intensity, fog colour and a density factor, exposure, torch and core glow, ember opacity, water light and water sky sheen.
   - Morning: pale gold sun from the east, bright haze, exposure 1.5, dim torches.
   - Evening: low crimson sun from the west, exposure 1.3.
   - Night: cold blue-violet moonlight, dark water, exposure 0.98, torches ×1.6.
   - Blends run over 1.8 to 2 s (divided by `V3.speed`), with the sun on an arc.
   - Rain and phase combine by multiplying: `worldTick` scales fog density first, then `rainTick` multiplies it by 1 + 0.6·rain and sets exposure to `exp0`·(1 − 0.32·rain).
   - Ultimates multiply `exp0` through `gradeV` and `kick`. They return to `exp0`, so the restore lands on the current phase look. Checked: after Damnation at round 10, exposure is 1.300 = exp0 and the ult light is 0. Rain at morning gives 1.028, rain at night 0.672, and both return to base when the rain ends.
   - A loaded game snaps to its phase on `V3.reset`. If a phase turns without its beat, the next sync blends to it.
2. **Phase beat** (`V3.phaseBeat`, triggered by the `big` event when `e.s` is `PHASE_N[1]` or `PHASE_N[2]`). It plays a 1.8 s light blend and a narrow band of light sweeping across the hall (right to left at dusk, left to right at nightfall). It also does a faint screen flash in the phase colour, a low `gong`, then `ultrise` (evening) or a distant `wolf_call` howl (night). Reduced motion keeps only the light blend and the sounds.
3. **Fountain.** On the 6 tiles around each living Nexus there is a caustic water texture tinted halfway between the owner's `PCOL` and teal, plus rings that ripple outward in the owner colour. This is 2 instanced draws per Nexus, rebuilt only when the set of Nexuses changes. A `heal` event on a unit at distance 1 from its own Nexus adds a green ground ring, a light pillar, a sparkle burst and puffs.
4. **Range outline and −70% badge.**
   - When you select one of your units, the union of every enemy tower and Nexus range is drawn as a pulsing red ribbon along its outer edge, with a faint red fill.
   - Selecting or mouse-hovering a tower or Nexus draws its own range: red if it is an enemy's, gold if it is yours.
   - An enemy tower or Nexus gets a "−70%" pill (broken-shield icon and number, no words) when all three hold: the selected unit's weapon reach covers it, the unit stands outside its range, and no real ally (`tanks()`: not a summon, can be aimed at) stands inside the range.
   - Checked: 2 badges with an untanked carry. One goes away when a tank steps into the tower's range.
5. **Telegraph.** Each tower or Nexus not owned by the viewer gets a red reticle on the floor under the unit it will shoot, chosen the same way as `towers()`, plus a small rotating crosshair icon above that unit's life bar. The viewer is the current human player; during bot turns it is the last human seen. It is recomputed only in `V3.onSync`, capped at 12, and hidden in round 1.
6. **ultfx.js.**
   - Kingsfall: the sword and crack now stop at `e.reach` (the slice of `e.line`). When the cut is shorter than the full line, a small wall, shock and debris mark the stop.
   - Fae Flight: `V3.ultX.land` (from the `land` event) lowers her and folds the wings over 0.56 s, then lays a petal ring. Because core applies `wing = 0` before the events play, the wings now wait for `land` (up to 6 s) instead of folding when the turn's events start.
   - `flood: 1` was already routed by scene.js.
   - `warped` in the starfall event is not used: the current warp effect already handles each `warp` event.

**Extra: Overview / free camera.**
- A top-bar button (frame icon and "Overview", gold while on) and the V key turn it on and off.
- On: the camera zooms out to fit the whole map. `V3.focus` (turn start, moves, attacks, ult focus), ultfx `look()` and the ult camera restores no longer move the camera. The cut-in still plays. Drag, arrow keys, wheel zoom and resting the mouse on a screen edge pan and zoom.
- Off: the camera returns to the current Lord.
- It stays on across turns and new games for the session; it is not saved after a reload.
- Checked: during an all-bot game, view stayed x −0.4, z 3.5, d 58.9 through rounds 2 to 5. Arrow pan moved x to −5.1. Turning it off went back to d 23.

## Performance

- No new lights and no shadow casters.
- Per frame: a few colour lerps (only while blending), at most 12 reticles and badges moved, and one instance-matrix update per Nexus for the ripples.
- Geometry is rebuilt only on selection, hover change or sync. Temporary outline geometries are disposed. Materials are shared and cached.
- Hover picking is throttled to about 11 per second and only for a mouse with no button held.
- Draw calls added: 2 per Nexus, 2 for the outline, 1 per reticle.

## Verification

- Syntax: `jsc new Function(readFile(...))` passes for scene.js, ultfx.js, ui.js and world.js.
- Headless Chrome on the Metal GPU, 1280×760, driven over DevTools by the scratchpad scripts `wrun.py`, `wsetup.js` and `wsc_*.py`. There were no console errors or exceptions in any run, including with `prefers-reduced-motion` emulated.
- Screenshots, all in `/private/tmp/claude-501/s/563406897893/scratchpad/world/`:
  - Time of day: `tod_morning.jpg`, `tod_evening.jpg`, `tod_night.jpg`, plus `*_wide.jpg` and `sheet2.jpg`
  - Phase beat: `beat1_0..4.jpg` (dusk), `beat2_0..4.jpg` (night), `probe.jpg` (the sweep band)
  - Fountain and heal: `fount_ring.jpg`, `fount_heal_a.jpg`, `fount_heal_b.jpg`, `fount_sheet.jpg`
  - Range and badge: `range_badge.jpg` (outline and −70% via a real mouse click), `range_tanked.jpg`, `range_hover.jpg`
  - Telegraph: `telegraph.jpg`, `telegraph_close.jpg`, `telegraph_icon.jpg`
  - Kingsfall stopping at reach 4 of a 14-tile line: `kf_00..13.jpg`, `kf_sheet.jpg`
  - Fae landing: `fae_0wings.jpg`, `fae_land_0..5.jpg`, `fae_landed.jpg`, `fae_sheet.jpg`
  - Overview in a bot game: `overview_bot_0..5.jpg`, `overview_off.jpg`
- Not tested:
  - A real phase change reached by playing up to round 8 through `flush`. The beat was called directly with the same event shape.
  - The Thai build, mobile and portrait layouts, and weak integrated GPUs.

## Known issues

- The fountain glow is subtle on the Nexus's bright gold petals, especially in the morning.
- Rain at night is quite dark (exposure about 0.67). That is by design, but worth a look.
- The ripple rings pulse in sync for all six tiles of a Nexus.
- The telegraph crosshair can sit under the top bar when its unit is near the top of the screen. The floor reticle still shows.
- Edge panning also fires when the mouse rests on the top bar at the very top edge (overview mode only).
- `ui.js` was touched for the `big` event hook as well as the camera button. Without it the beat cannot be triggered, because `flush` is block-scoped.

## New English strings needing Thai

- `Overview` (button label)
- `Overview: see the whole map. The camera stops following turns (V)` (button title/tooltip)

The −70% badge and the telegraph are icons and numbers only.
