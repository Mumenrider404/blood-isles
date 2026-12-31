# Lord path looks, part B: Dinosaurs, Leviathans, Fairies

`ascskin-b.js` gives each of the 9 Ascendancy paths of these three races its own Lord look, plus a second tier at the late-game
capstone (`topOn`, round `ASC_TOP`). It registers `V3.ascSkin[path].build(S, u, h0, g)` (the hook in scene.js `mk()`) and
`V3.ascSkinFx.hide / reveal / attach` for the transformation.

## How it is built

- Every piece is baked with `M.bake` in the same part format as the bodies in models.js and drawn with `M.mat`. Lights and water use one
  unlit material and two additive ones, shared, never mutated. Halos are additive sprites on `M.halo`. Geometry is cached per path, seat
  colour, tier and model version, so a rebuild costs nothing after the first.
- One look is a list of pieces (`S.userData.P`). Each piece has a pivot, an optional motion (spin, bob, sway, pulse), an order for the
  reveal and a `top` flag for the capstone tier. The pieces are not pickable (`raycast` off), so they never steal tile clicks. The HP tag height is unchanged (`v.tall`).
- Motion runs from one hook chained onto `V3.fxTick`. It walks a Set of live looks and drops the ones whose model has left the scene.
  With reduced motion the looks do not move.
- The seat colour (`PCOL`) shows on each look as a band, sash or gem, so every look reads for all four seats.

## Both Lord models

The Patch 4.0 merge (`fa34b4e`) swaps these Lords for procedural ones: a T-rex, a swimming mosasaur and an angel. They are told apart by
`g.userData.pose`, which is only set on the procedural models. Each piece names the body part it sits on (`PART`, from its key). On a
procedural Lord the `REMAP` table moves that part from its classic reference point `f` to the new one `t`. It can also turn it
(direction `d[0]` to `d[1]`, for example the upright dino spine onto the T-rex back) and scale it. A few parts have `nu` variants:

- The Abyss lure hangs higher, clear of the mosasaur's upturned jaws.
- The Oracle sashes and the Abyss belt are dropped.
- The Tide wave is 80% size.

The mosasaur's swim (the `uS` vertex sway in models.js) is copied onto the whole look each frame, so the pieces stay on the body.
Ult poses (`M.pose` lean and twist) are not followed. They last under a second.
Tested by swapping in `git show fa34b4e:models.js` (sheets: second half of each path sheet).

## The looks

| Path | At the pick | Capstone adds |
| --- | --- | --- |
| Titan (Siege) | A walking fortress. It has basalt watchtowers on both shoulders, with burning arrow slits and brazier flames. A ridge of monoliths with molten seams runs down the spine. A cracked stone breastplate leaks magma, and a stone brow carries ram horns. | The towers rise a storey and the plates grow a second, flanking row. The magma heart blazes, and six boulders orbit the waist. |
| Apex Predator (Assassin) | A mantis pair of black-steel scythes rises from the forearms, with red edges. A steel half-mask has burning eye slits. A crest of swept-back blades tops the head. It also has spiked shoulders, dorsal and tail blades, and red war paint. | The scythes drag a burning edge, the crest lengthens and the eyes flare. A red heat haze rises off the body. |
| Nest Matriarch (Support) | A great fan frill of leaf-feathers spreads behind the head, with glowing eye spots. A woven nest of glowing eggs sits on the back, and green healing motes orbit the body. | An outer frill ring and a slowly turning sun ring of rays appear. The eggs crack with beams of light, and more motes join. |
| Tidebreaker (Siege) | A curling wave sheet rises behind the Lord and breaks over the head, with foam on the lip. It has coral pauldrons and a conch helm. | A twin wave makes a crown of breakers, and a ring of water circles the waist. |
| Abyssal Hunter (Assassin) | An angler lure hangs a pulsing violet light before the jaws. A tall ragged dorsal fin runs down the back, with a violet membrane. Bioluminescent spots run down the sides, and the eyes glow red. | Two more lures appear, the fin tips burn red, and violet murk curls off the body. |
| Tide Oracle (Support) | A translucent jellyfish crown has trailing tendrils. A gold ring of water orbs turns behind the head, and a glowing pearl sits on the trident (it floats beside the mosasaur). | A second ring crosses the first like a gyroscope, and the pearl and crown blaze. |
| Briar Warden (Siege) | Great branching antlers of living wood, tipped with roses. It has bark pauldrons and a thorn vine coiled up the gown. | The antlers bloom with roses at every tip under a canopy of leaves, and roots spread across the floor. |
| Moonblade (Assassin) | A crescent halo hangs behind the head. A floating crescent glaive blade sits at the hand, the wings have silver blade edges, and a dark hood covers the head. | The crescent closes into an eclipse, a dark disc in a violet corona, and stars circle her. |
| Glade Queen (Support) | A pair of luminous gold and pink butterfly wings flutters over her own wings. A sun crown of petals and gold rays sits on her head, and fireflies drift around her. | A third, higher pair of wings, a taller crown in a gold halo, and more fireflies. |

The three paths of each race differ first by silhouette:

- **Dinosaurs:** towers and plates, scythes, or a fan frill.
- **Leviathans:** a wave arch, a lure and fin, or a halo ring and dome.
- **Fairies:** antlers, a crescent, or butterfly wings and a sun crown.

## The transformation (edits in ascfx-b.js, two lines)

- `rise()` (the opening of every pick and capstone show) calls `V3.ascSkinFx.hide(e)`. On a pick it rebuilds the look in place on the live model and hides it, so the Lord gathers power in its old body. On a capstone the old look stays on.
- `crown()` (the closing flash of every show) calls `V3.ascSkinFx.reveal(e, v, P)`. Over about 1.1 s:
  1. 18 sparks in the path colour spiral in from a ring around the Lord onto the pieces.
  2. Each piece pops in, staggered by its order, with an overshoot.
  3. An additive ghost of each piece in the path colour fades as the solid appears.
  4. At the landing, a chest flash sprite, a burst, a floor shock ring and a white pillar fire.
  On a capstone the look is rebuilt with the top tier at the flash. The new pieces pop in and the old ones pulse.
- No `V3.sync` is called. The look is attached to the live model, and `v.gear` is set to the key `gearOf()` gives a Lord, so the next sync keeps that model. scene.js is untouched.
- Safety: a show that throws never leaves a look hidden, because hidden pieces come back after 9 s.

## Verify

- Headless Chrome on both model versions. All 18 pick and capstone shows played with no console errors, and every piece was visible at the end.
- Contact sheets in `research/ascskin-b-sheets/`:
  - `<path>.jpg`: plain, path, back, capstone, capstone side and game zoom, on the classic Lord and then on the Patch 4.0 Lord.
  - `seq_*.jpg`: frames of the transformation.
- `jsc core.js research/ascendancy-poc-tests/fx.js`: 10 ok.

## Weak spots

- The game's warm hall light washes the dark materials (Titan basalt, Apex steel) towards brown. They read mostly by silhouette and glow.
- The rigid pieces do not follow the brief ult lean poses on the procedural Lords.
- The Oracle pearl and the Moonblade glaive float free on the procedural Lords, which have no staff.
