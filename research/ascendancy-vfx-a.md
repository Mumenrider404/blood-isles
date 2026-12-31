# Lord Ascendancy VFX, part A: humans, demons, aliens, mages

Visual effects for the 12 Lord Ascendancy paths of four races, built before the rules exist. Each path has
three effects: the **pick** (the path is chosen at round 8), the **capstone** (round 16) and the **ult variant**.
Dino, fish and fairy are in `ascfx-b.js` (another agent).

Built by Claude (Opus 5.5) agent; art direction review by Gemini (gemini-4-carbon-high).

## Files

| File | Change |
| --- | --- |
| `ascfx-a.js` (new) | All 36 effects, a shared ascension show and awakening show, a canvas emblem per path, the abort path |
| `scene.js` (+3 lines, test dispatcher) | `fx asc_pick` / `fx asc_top` call `V3.ascFx[e.path].pick / .top(e)`. In `ultFx`, an ult event with `e.path` calls `V3.ascFx[e.path].ult(e, v)` if it exists, else the normal race ult. Each call is wrapped in try/catch. On error: `V3.ascFx.abort()`, `V3.ultX.abort()` and `release()`. To be reconciled with the rules agent's version at merge. |
| `index.html` | `<script src="ascfx-a.js">` right after `itemfx.js` |

## Contract

```js
ev('fx', { k: 'asc_pick', path, u, at })      // 2-3 s ascension on the Lord
ev('fx', { k: 'asc_top',  path, u, at })      // 1.5-2 s capstone flourish
ev('ult', { u, k, from, to, line, hits, fall, path })   // path-flavoured race ult, 2-3 s
```

`V3.ascFx[path] = { pick(e), top(e), ult(e, v) }`. Every function returns a promise that resolves when the effect
ends. `ult` takes the Lord's view as a second argument (the dispatcher passes it), and falls back to
`V3.VU.get(e.u)` if it is missing.

Payload assumptions the rules agent should know:
- `h_*` ult: `line` is the (already shortened) Kingsfall line. Bastion highlights every `hits` entry that is a building.
- `d_tyrant` ult: `to` and `hits[0]` may be a tower. Extra fangs, rubble and smoke play when it is.
- `d_reaper` ult: `hits[1]`, when present, is the chain victim. The scythe ricochets to it.
- `d_covenant` ult: if `hits[0]` is the caster's own unit, the sacrifice show plays (blood to the Lord, shields on
  allies within 3 tiles). Otherwise it is Damnation sealed by a pentagram.
- `a_lance` ult: `to` is the single target. Other `hits` entries get small splash pillars.
- `a_abduct` ult: `hits` are all foes on the map (the weak global zap). `to` is the pulled victim. The victim is
  lifted in the cage and dropped back on its own tile, so the `move` event that follows slides it next to the Lord.
- `a_hive` ult: allies are read from `G.U` (owner of the Lord). `hits` are the foes that get zapped.
- `m_*` ult: these wrap Star Gate (`V3.ultX.mlord`), so the `warp` and `fx starfall` events that follow keep working.
  Starblade does not wrap it. It plays its own show, and the warp and starfall events work without an open gate
  (`starfall` opens one itself).

## Shared shows

**Ascension (pick), about 2.4 s at speed 1.** Camera frames the Lord (d 13), a tinted vignette, exposure down to 0.78.
The path emblem spins open on the floor over a rune circle, a gather pillar rises and motes spiral up. Then the
path's own signature beat (about 1 s, below). Then the crowning: an exposure kick, a soft flash, a light column,
two shock rings, rays and the emblem on a halo ring over the Lord's head that sinks into him, with embers.

**Awakening (capstone), about 1.6 s.** Shorter framing (d 14). The emblem bursts over the head inside a ray sprite,
then the path's capstone beat (about 0.8 s). It ends on a flat aura ring sized to the capstone's radius in tiles
(1 to 3), a shock and a pillar.

**Emblems.** One 256 px white canvas per path, tinted by its material: tower shield (Bastion), crossed rapiers under a
crown (Duelist), sword over a sun (Oath), horned crown (Tyrant), scythe (Reaper), pentagram with an eye (Covenant),
nested target diamonds (Starbreaker), saucer with tractor rings (Abductor), honeycomb (Hive), fissure (Rift),
four-point star with a crescent (Starblade), clock with an hourglass (Chrono).

Kit helpers used throughout (`V3.ultX.kit`): `gradeTo`, `flashKick`, `lightAt` / `lightTo`, `look`, `finish`,
`sigil`, `embers`, `comet`, `column`, `ring`, `run`, `tmp`, `add`, `spr`, `canvas`, `tx()` (streak, crack, swirl,
rune, reticle), plus `V3.kit` `shock`, `pillar`, `wall`, `rays`, `burst`, `debris`, `bolt`, `flash`, `dim`,
`quake`, `puff`, `HG` / `RG` hex geometries. New local helpers: `motes` (spiral points), `strip` (a flat glowing
floor strip for roads, cracks and fissures), `bubble` (shield or stasis sphere), `hexRipple` (domino ripple of hex
tiles), `crown`, `lockOn`, `lance`, `cage`, `links`, `combCrown`, `fangs`, `scythe`, `fissure`, `dial`, `ghosts`.

## Per path

Times are at V3.speed 1. Contact sheets are in the scratch folder
`/private/tmp/claude-501/s/563406897893/scratchpad/vfxa/sheet_<path>_<pick|top|ult>.jpg` (10 frames, 0.225 s
apart at speed 0.5, so each sheet covers about 2.3 s of game time).

### Humans

**h_bastion, Bastion Marshal** (bronze `#c86d1f`/`#ff9f1c`, cream `#ffd9a0`)
- Pick (2.5 s): six bronze tower shields slam up out of the floor in a ring round him, each with debris, a dust puff
  and a steel clang. Then they sink and fold into him as light. Helpers: `SLAB` boxes, `debris`, `puff`, `quake`.
- Capstone (1.7 s): the Siege Standard. A gold pole and crossbar with the bronze emblem flag drops from the sky and
  plants beside him: quake, debris, shock, wall. The flag sways, then the aura ring marks 2 tiles.
- Ult (Kingsfall, about 2.4 s + hits): the race's sword chop (`V3.ultX.hlord`), led by a bronze chevron ram wedge.
  The wedge ratchets back with a tremor, hangs, then piston-slams down the line. Every building hit gets an extra
  wall of light, heavy debris, a shock ring, rays, smoke and a crumble.

**h_duelist, Crown Duelist** (carmine `#ff1744`, cold steel `#e2e8f0`)
- Pick (2.6 s): eight rapier prisms orbit him, speeding up, then a hit-stop. They plunge into the floor in a ring and
  an X-cut snaps across him. Helpers: `NEEDLE` cones, `xcut`, `burst`, `shock`.
- Capstone (1.6 s): Regicide. A gold crown appears over his head, hit-stop, an X-cut slices it, and the two halves
  fall apart and fade.
- Ult (Execution Line, about 1.9 s): custom. The camera frames the line, a blade of light grows from his hand,
  hit-stop, then the thrust: a hairline of white light and a carmine crack strip run the whole line with three
  afterimage comets. Hit-stop on the struck, then large X-cuts, blood bursts and rays on every hit. A killed target
  gets a bigger cut, a pillar and the duelist emblem stamped over it.

**h_oath, Oathkeeper** (aquamarine `#5eead4`, warm alabaster `#e8dcb0`)
- Pick (2.3 s): hex ward tiles domino out 2 tiles from his feet, a thin beam from the sky, slow motes. Six small
  swords of light circle overhead and plunge in round him, then a shield dome. Helpers: `hexRipple`, `holySword`,
  `bubble` on `K.DOME`.
- Capstone (1.6 s): the Hallowed Road. Six roads of light with chevrons run 2 tiles out in the six hex directions,
  with a pillar at each end.
- Ult (Oath Line, about 2.2 s): custom. A sword of light descends point first in front of him and plants (gong,
  flash, shock, rays). An aquamarine chevron road unrolls down the line and lingers about 2.6 s. Allies on the line
  get a shield bubble, a green heal pillar and motes. Foes get a light smite.

### Demons

**d_tyrant, Pit Tyrant** (brimstone `#ff4d00`, sulfur `#ffd60a`)
- Pick (2.5 s): molten cracks split out from his feet. Six obsidian fangs erupt in a hex ring, shudder, then crunch
  inward like jaws while six fire comets siphon into him. Helpers: `fangs`, `cracks` (`strip` + `tx().crack`), `comet`.
- Capstone (1.5 s): Brimstone Presence. Seven brimstone meteors rain round him, each with a shock, debris and smoke,
  then the aura ring marks 3 tiles.
- Ult (Damnation: Sunder, about 2.1 s + hits): wraps `V3.ultX.dlord`. Fangs erupt round the victim as the maw opens,
  and molten cracks split out at the eruption. On a tower: larger fangs, heavy rubble, a wall of light, a stronger
  quake and smoke.

**d_reaper, Soul Reaper** (wraith teal `#00f5d4`, grave indigo `#3a0ca3`)
- Pick (2.3 s): a flat crescent scythe with two trailing afterimages whips round him at chest height, a second one
  sweeps the floor the other way, and nine souls stream in. Helpers: `scythe` (`RingGeometry` crescent), `comet`.
- Capstone (1.6 s): Soul Harvest. Five soul orbs spiral up round him, chime one by one and dive into his chest.
- Ult (Damnation: Reap Chain, about 2.6 s): wraps `V3.ultX.dlord`. At the eruption the scythe whips 270 degrees round
  the victim and souls fly to the Lord. If there is a chain victim (`hits[1]`) the scythe ricochets: a teal comet,
  a reverse scythe sweep, a pillar and a shock on the second victim, then more souls to the Lord.

**d_covenant, Covenant Warlock** (arterial crimson `#d90429`, bone `#f4ead5`)
- Pick (2.3 s): a dark stepped hex dais with glowing edge lines rises under him, with the pentagram seal on top. A
  blood column, then five blood comets from the star points feed an orb over his head, and an eye opens in it.
  Helpers: `dais`, `orb`, `eyeT`, `sigil`.
- Capstone (1.6 s): Mobile Throne. A translucent spiked throne with bone edge lines rises behind him and fades.
  Aura ring 2 tiles.
- Ult (Blood Covenant, about 2.4 s): on an own warrior, the sacrifice. The dais and seal rise under the ally, which
  trembles and lifts while blood spirals off it. Then a flash, a blood column, eight blood comets into the Lord,
  the ally shrinks away, an orb over the Lord, and a wave that puts shield bubbles on every ally within 3 tiles.
  On a foe: `V3.ultX.dlord` with the pentagram seal stamped under the victim.

### Aliens

**a_lance, Starbreaker** (reactor lime `#39ff14`, core white)
- Pick (2.5 s): a hairline calibration beam from orbit, three satellite triangles spiral in, and three diamond lock
  frames step-click inward onto a crosshair. A silent beat, then the satellites fire into him. Helpers: `lockOn`,
  `column`, `comet`.
- Capstone (1.6 s): Beacon. A beacon column, three radar rings and a rotating radar sweep wedge.
- Ult (Focused Lance, about 2.6 s): custom. Blackout and the camera on the target. A hex iris opens in orbit over it
  while the lock frames click in. A silent beat while the core gathers, then one thick lance of plasma: flash, big
  shocks, wall, rays, debris, a bolt, small pillars on splash victims and a glassed crater that cools green. The
  camera eases back.

**a_abduct, Abductor** (gravity violet `#8b5cf6`, surgical cyan `#00f5ff`)
- Pick (2.6 s): a saucer swoops in over his head, a cage of torus hoops climbs a tractor cone, and he is lifted and
  spun once, then set down. The saucer zips away. Helpers: `ufo` (cached), `cage`.
- Capstone (1.6 s): Dissection. A cyan scan ring sweeps up and down his body while four laser lines converge on him.
- Ult (Tractor Beam, about 2.8 s): custom. A needle of light pings every foe on the map. The saucer crosses to the
  victim, the hoop cage climbs and the victim is yanked aloft, spinning. A cyan streak flies toward the Lord, then
  the victim drops (the `move` event that follows slides it beside the Lord).

**a_hive, Hive Overmind** (psionic magenta `#ff2a85`, amber `#ffa600`)
- Pick (2.5 s): a honeycomb crown of hex rings hovers over him, amber hex tiles ripple out, and neural beams wire
  him to every ally within 5 tiles. Pulses run down the beams on two heartbeats. Helpers: `combCrown`, `hexRipple`,
  `links` (`LineSegments` and travelling sprites).
- Capstone (1.6 s): Hivemind. Links to the allies within 3 tiles, and each ally gets a small comb crown and a pillar.
- Ult (Signal Storm, about 2.4 s): custom, wide shot framing the Lord, all allies and all foes. A big comb crown and
  the emblem. Beams to every ally (amber) and every foe (magenta). Three heartbeat shock rings sweep the map: allies
  pulse, heal pillars and motes on the second beat, and magenta bolts zap the foes on the third. The camera eases back.

### Mages

**m_rift, Riftwarden** (rift magenta `#d946ef`, abyssal violet `#7c4dff`)
- Pick (2.4 s): a zig-zag fissure tears flat across the tiles in front of him and pries open over a black void.
  Octahedron shards rain into it and motes are sucked in. Then it vacuum-snaps shut with a boom. Helpers: `fissure`,
  `shards`, `comet`.
- Capstone (1.7 s): Collapse. Three small fissures tear open 2 tiles out and implode, each with a shock and debris,
  and send a comet to him.
- Ult (Siege Gate): wraps `V3.ultX.mlord`. As the far gate opens, a fissure tears under it with falling shards, and
  every enemy building within 2 tiles of the gate gets a spinning reticle and a pillar. The warps and starfall follow.

**m_blink, Starblade** (starlight cyan `#7dd3fc`, eclipse black)
- Pick (2.3 s): an opaque black sphere with a cyan rim swallows him, a four-point star flare pierces it, and he
  vanishes. Three star afterimages flash round the ring, then he reappears under a crescent of starlight. Helpers:
  `STAR4` flare, `SPH`, `pillar`.
- Capstone (1.5 s): Event Horizon. A black disc with a swirling accretion ring and a white rim opens under him, motes
  spiral into it, then it collapses into a star flare.
- Ult (Blink Strike, about 1.9 s): custom. A crescent blade of starlight spins up over him. A star sigil and flare
  appear over the strike point, then three afterimage comets dash to it (shock, pillar, rays). The `warp` and
  `starfall` events follow.

**m_chrono, Chronomancer** (clockwork gold `#f4c430`, stasis teal `#2ec4b6`)
- Pick (2.8 s): a 60-tick clock dial lies on the floor round him. Its box hands ratchet three ticks, the drifting
  motes freeze (they flash white), then the hands whip backward and the motes fall back up into the dial.
  Helpers: `dial` (`dialT` canvas, `HAND` boxes), points.
- Capstone (1.6 s): Rewind. A smaller dial ticks once and whips back while three teal ghost copies of the Lord slide
  back into him.
- Ult (Stasis Gate): wraps `V3.ultX.mlord`. The dial turns backward under the caster during the opening. As the far
  gate opens, a teal stasis sphere with a ticking dial covers the 2-tile blast area.

## Bot turns, reduced motion, safety

- Every wait goes through `V3.wait`, `K.tw` or `later`, so bot turns (V3.speed 1.5 or 3) are shorter. Bot turns also
  skip some holds: the crown lingers 0.9 s instead of 1.3 s, and several end holds and wind-ups are about 40%
  shorter (`fast()`).
- Reduced motion: the shared kit already drops flashes, shake and exposure kicks. Particle counts are capped (motes
  14, comets 1 to 3, shards 3, ghosts 1) and there are no smoke puffs.
- `V3.freeCam`: `look` does nothing.
- Abort: every prop that lives across an `await` is held in `LIVE`, and every unit that is lifted, hidden, spun or
  scaled is held in `HELD` with its original transform. `V3.ascFx.abort()` frees the props, puts the units back on
  their tiles (visible, scale and yaw restored, pose cleared), and calls `V3.ultX.abort()` and `K.release()`.
  750 ms later it resets the grade and light again, unless a new effect has started. The pick and capstone shows
  also restore the Lord in a `finally` block. `V3.fxReset` (new game) frees everything.

## How it was tested

Headless Chrome over CDP (port 9351), game served from this worktree on port 8771. For each path a fresh game is
set up with the Lord of that race near the middle, three foes, three allies and an enemy tower nearby. Picks and
capstones are fired as `ev('fx', { k: 'asc_pick' | 'asc_top', path, u, at })`. Ults run the real core `ult()` and get
`path` added to the event, so the follow-up `hurt`, `die`, `warp` and `starfall` events play too. The variants core
cannot produce yet are built by hand: Tyrant on a tower, Covenant on an own warrior, Lance on one target, and the
Reaper chain victim added as `hits[1]`. All 36 were captured at speed 0.5 (10 frames each) and checked by eye.

- Console: no errors or warnings in any of the 36 runs.
- State after every effect (3 s later): exposure back to the phase value (1.30 mid, 0.98 late), ult light 0, FOV 32,
  vignette 0, Lord visible at scale 1 on its floor height, `act` cleared. Scene child count equal to before (lower
  only when a unit died).
- Forced failure: `V3.kit.shock` replaced with a function that throws, run on six effects (Abductor pick and ult,
  Covenant sacrifice, Starblade pick with the Lord hidden, Duelist ult, Chrono capstone). Each time the error is
  logged, and exposure, light, FOV, vignette and the Lord (visible, scale 1, on its tile) are restored. A one-off
  extra scene child after the Starblade run did not come back in a scene diff, so there was no leak.
- Bot speed 3: pick 0.72 s, capstone 0.50 s, Covenant ult 0.70 s, Hive ult 1.08 s, Duelist ult with its hits 1.02 s.
- Reduced motion: runs clean, no flash or shake, capped particles.
- Syntax: `jsc -e "new Function(readFile('ascfx-a.js'))"`.

Contact sheets (scratch, may be cleared):
`/private/tmp/claude-501/s/563406897893/scratchpad/vfxa/sheet_<path>_<pick|top|ult>.jpg` (36 files), and one
overview per race with the 9 strips stacked (pick, top, ult for each path):
`/private/tmp/claude-501/s/563406897893/scratchpad/vfxa/race_human.jpg`, `race_demon.jpg`, `race_alien.jpg`,
`race_mage.jpg` in the same folder.

## Known weak spots

- The crowning beat is still bright on pale paths (Oathkeeper, Starblade). Those paths get a `soft` factor that
  lowers the flash, column, rays and light, but stacked additive layers over a pale Lord still bloom for about 0.5 s.
- The Bastion ram wedge is partly hidden behind the Kingsfall sword on short lines.
- The Abductor victim is dropped back on its own tile. The pull itself is left to the rules' `move` event.
- The Chronomancer Rewind ghosts are clones of the Lord's mesh with one additive material. They show the rest pose,
  not the live pose.
- Wrapped ults (Bastion, Tyrant, Reaper, Rift, Chrono) time their path layer to the base ult's beats with fixed
  delays (about 1.5 s to impact). If `ultfx.js` changes its timing, these delays need a retune.
- The `ult` payload assumptions above (chain victim in `hits[1]`, pulled victim in `to`, sacrifice when `hits[0]` is
  an ally) must match what the rules agent emits.

## Gemini review

Before building, Gemini (gemini-4-carbon-high, through the agy CLI) gave one line of art direction per path. The
answer, verbatim:

```
h_bastion: Forged bronze #C86D1F and furnace orange #FF9F1C; a chunky V-chevron ram wedge that ratchets backward under rising tremor, hangs a beat, then piston-slams forward with flying debris cubes.
h_duelist: Cold steel #E2E8F0 and royal carmine #FF1744; twin needle-thin rapier prisms crossed in a wide X-reticle that freezes everything in brief hit-stop before scissor-snapping shut with a blinding flash.
h_oath: Pure alabaster #FFFDF5 and sanctuary aquamarine #5EEAD4; flush cross-stamped hexagonal ward-tiles that unfurl outward in a calm domino ripple from the Lord, exhaling slow rising light motes.
d_tyrant: Brimstone orange #FF4D00 and sulfur yellow #FFD60A; a hex-ring of six jagged obsidian cone-fangs that erupts upright, shudders, then crunches inward like jaws while siphoning particle streams to the Lord.
d_reaper: Wraith teal #00F5D4 and grave indigo #3A0CA3; an oversized flat crescent scythe-arc parallel to the floor that whips 270 degrees around a victim before ricochet-snapping sideways into another.
d_covenant: Arterial crimson #D90429 and bleached bone #F4EAD5; a stepped hex throne-dais with a spinning pentagram seal that implodes a pillar into a pulsing overhead orb before cascading shields outward.
a_lance: Reactor lime #39FF14 and core white #FFFFFF; concentric diamond target-lock frames that step-click inward onto a hairline sight, hold one silent beat, then detonate a vertical beam pillar.
a_abduct: Gravity violet #8B5CF6 and surgical cyan #00F5FF; an inverted-cone cage of stacked torus hoops that yanks a spinning foe weightlessly aloft, glides horizontally, then slams them beside the Lord.
a_hive: Bioluminescent amber #FFA600 and psionic magenta #FF2A85; an overhead honeycomb hex-crown wired by straight neural beams to all allies, firing one synchronized heartbeat pulse outward along every link.
m_rift: Rift magenta #D946EF and abyssal indigo #2E1065; a jagged zig-zag fissure polygon torn flat across tiles that pries wide open, rains diagonal octahedron shards, then vacuum-snaps shut.
m_blink: Eclipse black #08060F and starlight cyan #7DD3FC; a four-point compass-star flare piercing an opaque black sphere that pinches the Lord into an instant blink, hangs silent, then detonates.
m_chrono: Clockwork gold #F4C430 and stasis teal #2EC4B6; a flat 12-tick floor clock-dial with rigid box hands that ratchets forward three sharp ticks to freeze motes before whipping counter-clockwise.
```

What it changed in the build:
- Palettes: every path uses Gemini's colour pair, except Oathkeeper's alabaster, which was warmed to `#e8dcb0`
  because pure white washed out under additive blending. The second Rift colour is a lighter violet `#7c4dff`,
  because the abyssal indigo was invisible on the dark floor.
- Bastion: the bronze chevron ram wedge that ratchets back, hangs and slams (Kingsfall variant).
- Duelist: rapier prisms, hit-stop, and the scissor X-cut used in all three effects.
- Oathkeeper: the hex ward-tile domino ripple and slow rising motes.
- Tyrant: the hex ring of obsidian fangs that erupts, shudders, bites inward and siphons into the Lord.
- Reaper: the flat crescent scythe whipping round the victim and ricocheting into the second victim.
- Covenant: the stepped hex dais, the pentagram seal, the pillar pulled into an overhead orb, and the cascading shields.
- Starbreaker: the diamond lock frames that step-click inward, the silent beat, then the beam.
- Abductor: the inverted cone cage of torus hoops that lifts the victim. The horizontal glide was left out
  (see weak spots).
- Hive: the overhead honeycomb crown wired to every ally, with a synchronised heartbeat pulse.
- Rift: the zig-zag fissure torn flat across the tiles, the octahedron shard rain and the vacuum snap.
- Starblade: the black sphere pierced by a four-point star flare, the blink, and the detonation.
- Chronomancer: the 12-tick floor dial with box hands that ratchets three ticks, freezes the motes, then whips
  counter-clockwise.

After building, the contact-sheet critique could not run. agy returned `RESOURCE_EXHAUSTED (429): Individual quota
reached` for gemini-4-carbon-high. The prompt and the four race overview sheets are ready in
`/private/tmp/claude-501/s/563406897893/scratchpad/vfxa/gem/` (`prompt2f.txt`, `race_*.jpg`) to rerun once the
quota resets. The post-build pass was a self-review of the same sheets instead. It fixed the overexposed crowning
(lower flash, column and rays, and a per-path `soft` factor), the glaring Covenant dais (now dark with edge lines),
Tyrant fangs that tilted outward instead of biting inward, the Abductor saucer leaving the top of the frame, the
Starblade sphere reading grey instead of black, and the Duelist ult camera being too far out.

Credits: Built by Claude (Opus 5.5) agent; art direction review by Gemini (gemini-4-carbon-high).
