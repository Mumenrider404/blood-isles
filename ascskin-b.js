/* Lord path looks, part B: Dinosaurs, Leviathans, Fairies (part A, ascskin-a.js, has the other races).
   scene.js calls V3.ascSkin[path].build(S, u, h0, g) when it builds a Lord whose path the viewer may see: S is an empty group on
   the model g, in the model's own units (the Lord stands at y 0 and faces +z). Every look is baked with M.bake like the bodies
   in models.js, so it shares their shading; geometry is cached per path, piece and seat colour, materials are shared and never
   changed. At the late-game capstone (topOn) every look gains a second tier.
   Silhouette first: Titan stone plates, Apex blades, Nest frill and nest, Tide wave, Abyss lure and fin, Oracle jelly crown and
   orb ring, Briar antlers, Moonblade crescent, Glade Queen butterfly wings and sun crown.
   V3.ascSkinFx.hide / reveal are called from ascfx-b.js (rise / crown) so the new look materializes on the pick's flash. */
{
const T = THREE, TAU = Math.PI * 2, UP = new T.Vector3(0, 1, 0), q0 = new T.Quaternion(), e0 = new T.Euler(), v0 = new T.Vector3(), v1 = new T.Vector3();
const sym = f => [-1, 1].flatMap(f), ring = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * TAU, i));
const lin = c => new T.Color(c).convertSRGBToLinear();
/* a cone or cylinder from point a towards b (the bake format: [kind, args, colour, position, rotation]) */
const rotTo = (a, b) => { v0.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = v0.length(); v0.normalize(); q0.setFromUnitVectors(UP, v0); e0.setFromQuaternion(q0); return [L, [e0.x, e0.y, e0.z]] };
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
const K = (a, b, r, col, n = 5) => { const [L, rot] = rotTo(a, b); return ['k', [r, L, n], col, mid(a, b), rot] };
const C = (a, b, r1, r2, col, n = 6) => { const [L, rot] = rotTo(a, b); return ['c', [r2, r1, L, n], col, mid(a, b), rot] };
/* a polyline of segments through points */
const line = (P, r1, r2, col, n = 6) => P.slice(1).map((p, i) => C(P[i], p, r1 + (r2 - r1) * i / (P.length - 1), r1 + (r2 - r1) * (i + 1) / (P.length - 1), col, n));
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/* materials: the bodies' own (M.mat), a bright unlit one, and an additive one for light, water and wings */
let MT = null; const mats = () => MT ??= {
  glow: new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  add: new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }),
  veil: new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, transparent: true, opacity: .32, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }),
};
const HS = {}; const haloM = c => HS[c] ??= new T.SpriteMaterial({ map: M.halo, color: lin(c), transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: .9 });
const GC = {}; const bake = (key, parts, glow) => parts.length ? GC[key] ??= M.bake(parts, glow) : null;
const noPick = o => o.traverse(x => { x.raycast = () => {} });

/* Each piece names the body part it sits on (PART, from its key). The pieces are authored on the classic Lords; on the Patch 4.0
   procedural Lords (T-rex, mosasaur, angel: models.js PROC, told apart by their posed material in g.userData.pose) a part is
   moved from its classic reference point f to the new one t, turned from direction d[0] to d[1] and scaled by s */
const PART = { tw: 'sh', ch: 'chest', hd: 'head', orb: 'body', sc: 'hand', mk: 'head', ey: 'head', sh: 'sh', ds: 'back', tl: 'tail', haze: 'body', ns: 'nest', mo: 'body', sun: 'neck', fr: 'neck', pl: 'back', co: 'sh', rg: 'body', wv: 'wave',
  fin: 'back', sp: 'chest', murk: 'body', lu: 'head', jl: 'head', tn: 'head', or: 'head', prl: 'hand', an: 'head', pa: 'sh', vn: 'gown', cn: 'head', rt: 'feet', cr: 'head', gl: 'hand', wg: 'wings', st: 'body', cw: 'head', hl: 'head', ff: 'body', w: 'wings' };
const REMAP = {
  zlord: { head: { f: [0, 2.13, .47], t: [0, 1.92, .88], s: 1.08 }, neck: { f: [0, 2.0, -.02], t: [0, 1.86, .48] }, back: { f: [0, 1.92, -.36], t: [0, 1.62, .42], d: [[0, -.77, -.64], [0, -.12, -1]] },
    sh: { f: [0, 1.75, 0], t: [0, 1.5, .3], s: .8 }, hand: { f: [0, 1.36, .5], t: [0, 1.04, .66] }, chest: { f: [0, 1.38, .33], t: [0, 1.25, .5] }, nest: { f: [0, 1.45, -.62], t: [0, 1.62, -.22] },
    tail: { f: [0, .38, -1.3], t: [.476, 1.315, -1.62], d: [[0, .29, -.96], [.58, .54, -.61]] }, body: { f: [0, 1, 0], t: [0, 1.0, -.1], s: 1.45 } },
  flord: { head: { f: [0, 2.12, .44], t: [0, 1.84, .43] }, wave: { f: [0, 2.12, .44], t: [0, 1.9, .43] }, back: { f: [0, 2.12, -.04], t: [0, 1.68, .06], d: [[0, -1, -.8], [0, -.57, -.62]] },
    sh: { f: [0, 1.7, 0], t: [0, 1.36, -.02], s: .75 }, chest: { f: [0, 1.62, .18], t: [0, 1.5, .12], d: [[0, -1, 0], [0, -.75, -.66]], s: .8 }, hand: { f: [.56, 2.4, .22], t: [.5, 1.95, .35] }, body: { f: [0, 1, 0], t: [0, .95, -.15], s: 1.1 } },
  ylord: { head: { f: [0, 1.6, .14], t: [0, 1.57, .14] }, sh: { f: [0, 1.45, 0], t: [0, 1.3, 0] }, gown: { f: [0, 0, 0], t: [0, 0, 0], s: [.72, 1, .72] } },
};
const anchor = (S, b, R) => { const A = S.userData.A; if (A[b]) return A[b]; const g = new T.Group(); g.position.set(...R.t); if (R.d) g.quaternion.setFromUnitVectors(v0.set(...R.d[0]).normalize(), v1.set(...R.d[1]).normalize()); if (R.s) Array.isArray(R.s) ? g.scale.set(...R.s) : g.scale.setScalar(R.s); S.add(g); return A[b] = g };
/* one piece of a look: solid / glowing / additive parts in model units around a pivot, so it can pop in and animate */
const piece = (S, key, { solid = [], glow = [], add = [], veil = [], halos = [], at, top = 0, an, order = 0 }) => {
  const g = new T.Group(), m = mats(), pv = at || [0, 1, 0], R = S.userData.map?.[PART[key.split(':').pop().match(/^[a-z]+/)[0]]], o = R ? R.f : [0, 0, 0]; g.position.set(pv[0] - o[0], pv[1] - o[1], pv[2] - o[2]);
  for (const [ps, mt, gl, sh] of [[solid, M.mat, 0, 1], [glow, m.glow, 1, 0], [add, m.add, 1, 0], [veil, m.veil, 1, 0]]) { const geo = bake(key + ':' + mt.uuid.slice(0, 4), ps, gl); if (!geo) continue; const x = new T.Mesh(geo, mt); x.position.set(-pv[0], -pv[1], -pv[2]); if (sh) x.castShadow = true; if (mt !== M.mat) x.renderOrder = 4; g.add(x) }
  for (const [p, c, s] of halos) { const h = new T.Sprite(haloM(c)); h.position.set(p[0] - pv[0], p[1] - pv[1], p[2] - pv[2]); h.scale.setScalar(s); h.renderOrder = 5; h.userData.s = s; g.add(h) }
  g.userData = { top, an, order, p0: g.position.clone() }; (R ? anchor(S, PART[key.split(':').pop().match(/^[a-z]+/)[0]], R) : S).add(g); S.userData.P.push(g); return g;
};

/* ---------- animation: one tick over every live look ---------- */
const LIVE = new Set(); let TT = 0;
const prevTick = V3.fxTick; V3.fxTick = (dt, t) => { prevTick?.(dt, t); TT = t; if (V3.calmMotion) return;
  for (const S of LIVE) { if (!S.parent?.parent?.parent) { LIVE.delete(S); continue } if (S.userData.swim) { const e = S.parent.matrixWorld.elements, q = M.time.value + e[12] * 1.7 + e[14] * 2.3; S.position.set(Math.sin(4.7 - q * 2.2) * .05, Math.sin(q * 1.4) * .05, Math.sin(3.6 - q * 2.2) * .03) } /* the mosasaur never stops swimming (models.js posed(), uS) */
    for (const g of S.userData.P) { const a = g.userData.an; if (a) a(g, t) } } };
/* stock motions */
const spin = (w, ax = 'y') => (g, t) => { g.rotation[ax] = t * w };
const bob = (a, f, ph = 0) => (g, t) => { g.position.y = g.userData.p0.y + Math.sin(t * f + ph) * a };
const sway = (a, f, ax = 'z', ph = 0) => (g, t) => { g.rotation[ax] = Math.sin(t * f + ph) * a };
const pulse = (a, f) => (g, t) => { const k = 1 + Math.sin(t * f) * a; for (const h of g.children) if (h.isSprite) h.scale.setScalar(h.userData.s * k) };
const both = (...F) => (g, t) => F.forEach(f => f(g, t));

/* ================= Dinosaurs ================= */
const STONE = '#4a443d', STONE2 = '#5d564c', BASALT = '#2c2926', BONE = '#c9b896', BONE2 = '#8f7f62', STEEL = '#2a2b31', STEEL2 = '#62646e', TWIG = '#5a3c22', TWIG2 = '#7a5432';
const LOOKS = {
  /* Titan: a walking fortress. Basalt watchtowers on both shoulders with burning arrow slits and braziers, a ridge of monoliths down
     the spine with molten seams, a cracked stone breastplate leaking magma, a stone brow with ram horns.
     Capstone: the towers rise a storey, the plates grow a second row, the magma heart blazes and boulders orbit the waist */
  z_titan: (S, u, c, top, k, nu) => {
    const A = '#ffb347', A2 = '#ff6a10', A3 = '#ffe0a0', spine = i => [0, 1.92 - i * .25, -.36 - i * .2], th = top ? .78 : .55;
    const plates = (sc, dx, key, tp) => piece(S, k + key, { top: tp, order: tp ? 5 : 2, at: [0, 1.4, -.7],
      solid: [0, 1, 2, 3, 4].flatMap(i => { const [, y, z] = spine(i), h = (.82 - i * .1) * sc; return (dx ? [-1, 1] : [0]).map(d => ['b', [.1, h, h * .6], i % 2 ? BASALT : STONE, [d * dx, y + h * .36, z], [-.45 - i * .08, 0, d * .25]]) }),
      glow: [0, 1, 2, 3, 4].flatMap(i => { const [, y, z] = spine(i), h = (.82 - i * .1) * sc; return (dx ? [-1, 1] : [0]).flatMap(d => [['b', [.11, h * .8, .05], i % 2 ? A : A2, [d * dx, y + h * .34, z + .005], [-.45 - i * .08, 0, d * .25]], ['b', [.11, .04, h * .4], A, [d * dx, y + h * .5, z], [-.45 - i * .08, 0, d * .25]]]) }),
      halos: [0, 2, 4].map(i => [lerp3(spine(i), [0, 2.3, -.4], .05), A2, .8]) });
    plates(top ? 1.2 : 1, 0, 'pl', 0); if (top) plates(.75, .16, 'pl2', 1);
    for (const d of [-1, 1]) piece(S, k + 'tw' + d, { order: 0, at: [d * .45, 1.8, 0],
      solid: [['s', [.24, 0], STONE, [d * .44, 1.72, 0], [.2, d * .4, d * .2], [1.3, .62, 1.15]], ['c', [.15, .19, th, 6], BASALT, [d * .46, 1.8 + th / 2, -.02]], ['c', [.19, .17, .08, 6], STONE2, [d * .46, 1.84 + th, -.02]],
        ...ring(6, a => ['b', [.07, .1, .07], STONE2, [d * .46 + Math.cos(a) * .16, 1.92 + th, -.02 + Math.sin(a) * .16], [0, -a, 0]]), ['b', [.07, .26, .05], c, [d * .46, 1.95, .17], [0, 0, 0]]],
      glow: [['b', [.035, .14, .02], A, [d * .46, 1.9 + th * .55, .155]], ['b', [.02, .1, .035], A2, [d * .62, 1.9 + th * .55, -.02]], ['s', [.09, 1], A3, [d * .46, 1.9 + th, -.02]], ['k', [.08, .22, 6], A, [d * .46, 2.02 + th, -.02]]],
      halos: [[[d * .46, 2.0 + th, -.02], A2, top ? 1.3 : .95], [[d * .46, 1.9 + th * .55, .2], A, .35]], an: pulse(.12, 6 + d) });
    piece(S, k + 'ch', { order: 1, at: [0, 1.35, .3],
      solid: [['b', [.5, .5, .1], STONE2, [0, 1.38, .33], [-.25, 0, 0]], ['b', [.42, .14, .08], BASALT, [0, 1.65, .27], [-.25, 0, 0]], ...sym(d => [['b', [.14, .3, .09], STONE, [d * .22, 1.3, .32], [-.25, 0, d * .15]]])],
      glow: [[[0, 1.6, .4], [.05, 1.45, .43]], [[.05, 1.45, .43], [-.04, 1.32, .45]], [[-.04, 1.32, .45], [.06, 1.18, .44]], [[.05, 1.45, .43], [.18, 1.38, .41]], [[-.04, 1.32, .45], [-.17, 1.25, .42]]].map(([a, b]) => C(a, b, .022, .022, A, 4)).concat([['s', [top ? .09 : .06, 1], A3, [0, 1.38, .44]]]),
      halos: [[[0, 1.38, .5], A2, top ? 1.6 : .8]], an: pulse(.15, 3) });
    piece(S, k + 'hd', { order: 3, at: [0, 2.2, .4],
      solid: [['b', [.38, .1, .3], STONE2, [0, 2.24, .42], [.28, 0, 0]], ['b', [.3, .12, .14], STONE, [0, 2.3, .24], [.1, 0, 0]],
        ...sym(d => [['t', [.11, .04, 4.4], BONE2, [d * .21, 2.3, .32], [0, d * 1.57, d > 0 ? -.6 : 3.74]], K([d * .1, 2.3, .52], [d * .13, 2.5, .64], .045, BONE, 5)])],
      glow: [['b', [.26, .03, .02], A, [0, 2.2, .58], [.28, 0, 0]], ...sym(d => [['s', [.04, 0], A3, [d * .14, 2.15, .47]]])], halos: sym(d => [[[d * .14, 2.15, .5], A, .35]]) });
    if (top) piece(S, k + 'orb', { top: 1, order: 6, at: [0, 1.0, 0], solid: ring(6, (a, i) => ['s', [.13 - (i % 2) * .03, 0], i % 2 ? STONE : BASALT, [Math.cos(a) * .9, 1.0 + (i % 2) * .3, Math.sin(a) * .9], [a, i, 0]]),
      glow: ring(6, (a, i) => ['b', [.14, .025, .025], A, [Math.cos(a) * .9, 1.0 + (i % 2) * .3 + .07, Math.sin(a) * .9], [0, -a, .5]]), halos: ring(6, (a, i) => [[Math.cos(a) * .9, 1 + (i % 2) * .3, Math.sin(a) * .9], A2, .6]), an: both(spin(.6), bob(.06, 1.3)) });
  },
  /* Apex Predator: a mantis's pair of black-steel scythes raised from the forearms, a steel half-mask with burning eye slits, a crest of
     swept-back blades, spiked shoulders, dorsal and tail blades, red war paint.
     Capstone: the scythes drag a burning red edge, the crest lengthens, the eyes flare and a red heat haze rises off the body */
  z_apex: (S, u, c, top, k, nu) => {
    const R = '#ff1e38', R2 = '#ff6a5a', R3 = '#ffd0c8', cr = top ? 1.3 : 1;
    for (const d of [-1, 1]) { const P = [[d * .24, 1.36, .5], [d * .36, 1.74, .58], [d * .52, 2.08, .5], [d * .66, 2.32, .3], [d * .74, 2.4, .04], [d * .72, 2.3, -.18], [d * .64, 2.12, -.26]], E = P.map(([x, y, z], i) => [x - d * .04, y - .05, z + (i < 3 ? .03 : .02)]);
      piece(S, k + 'sc' + d, { order: 1, at: P[0], solid: [...line(P, .075, .012, STEEL, 5), ['s', [.09, 0], STEEL2, P[0], [0, 0, 0], [1, 1.4, 1]], K([d * .26, 1.42, .52], [d * .2, 1.25, .78], .04, STEEL2, 4)],
        glow: line(E, .03, .006, top ? R3 : R, 4), add: top ? line(P.map(([x, y, z]) => [x + d * .06, y + .05, z - .05]), .09, .02, R, 5) : [], halos: [[P[4], R, top ? .8 : .45], [P[2], R, top ? .6 : 0]].filter(h => h[2]), an: top ? pulse(.25, 9) : null }) }
    piece(S, k + 'mk' + top, { order: 0, at: [0, 2.15, .5],
      solid: [['b', [.37, .08, .4], STEEL, [0, 2.13, .58], [.12, 0, 0]], ['b', [.39, .12, .14], STEEL, [0, 2.17, .38], [.1, 0, 0]], ...sym(d => [K([d * .1, 2.22, .5], [d * .1, 2.36, .62], .035, STEEL2, 4)]),
        ...sym(d => [K([d * .1, 2.24, .32], [d * .3, 2.5 + .12 * cr, -.6 * cr], .07, STEEL, 4), K([d * .17, 2.12, .26], [d * .44, 2.22, -.45 * cr], .045, STEEL, 4)]), K([0, 2.26, .3], [0, 2.64 + .1 * cr, -.42 * cr], .06, STEEL, 4)],
      glow: [...sym(d => [['b', [.1, .03, .03], R, [d * .1, 2.17, .79], [.12, 0, 0]], ['b', [.02, .035, .16], R, [d * .19, 2.14, .52]], K([d * .11, 2.27, .3], [d * .3, 2.53 + .12 * cr, -.55 * cr], .016, R, 3), ['b', [.012, .025, .2], R, [d * .165, 2.0, .56], [0, 0, 0]], ['b', [.012, .025, .16], R, [d * .17, 1.95, .5], [.3, 0, 0]]]), ['b', [.03, .015, .36], R, [0, 2.18, .58], [.12, 0, 0]]],
      halos: sym(d => [[[d * .12, 2.18, .82], R, top ? .8 : .45]]) });
    piece(S, k + 'sh' + c, { order: 2, at: [0, 1.7, 0],
      solid: sym(d => [['s', [.2, 0], STEEL, [d * .36, 1.72, .02], [0, 0, d * .3], [1.1, .7, 1.1]], ...[[.3, .0], [.45, -.15], [.15, .15]].map(([x, z], i) => K([d * (.3 + x * .3), 1.8, z], [d * (.4 + x * .8), 2.05 + (i ? 0 : .1), z * 1.5], .05, STEEL2, 4)), ['b', [.05, .3, .04], c, [d * .3, 1.55, .25], [0, 0, d * .25]]]),
      glow: sym(d => [[.3, .0], [.45, -.15], [.15, .15]].map(([x, z], i) => ['s', [.022, 0], R, [d * (.4 + x * .8), 2.05 + (i ? 0 : .1), z * 1.5]])) });
    piece(S, k + 'ds' + top, { order: 3, at: [0, 1.4, -.6],
      solid: [0, 1, 2, 3].map(i => { const b = [0, 1.75 - i * .27, -.35 - i * .22], h = (.7 - i * .11) * cr; return [...K(b, [0, b[1] + h * .55, b[2] - h * .85], .12, STEEL, 3), [.22, 1, 1]] }),
      glow: [0, 1, 2, 3].map(i => { const b = [0, 1.75 - i * .27, -.33 - i * .22], h = (.7 - i * .11) * cr; return K(b, [0, b[1] + h * .55, b[2] - h * .85], .02, R, 3) }) });
    piece(S, k + 'tl', { order: 4, at: [0, .38, -1.3], solid: [[...K([0, .38, -1.3], [0, .58, -1.95], .14, STEEL, 3), [.2, 1, 1]]], glow: [K([0, .42, -1.35], [0, .6, -1.93], .03, R, 3)] });
    if (top) piece(S, k + 'haze', { top: 1, order: 5, at: [0, 1.2, 0], halos: [[[0, 1.25, .05], R, 2.6], [[0, 2.1, .4], R, 1.1]], an: pulse(.22, 7) });
  },
  /* Nest Matriarch: a great fan frill of leaf-feathers with eye spots behind the head, a woven nest of glowing eggs on the back,
     healing motes. Capstone: a second, outer ring of frill and a leafy sun ring, the eggs crack with light, more motes */
  z_nest: (S, u, c, top, k, nu) => {
    const G1 = '#6ee887', Y = '#ffc94a', O = '#e87a3d', fc = [0, 2.0, -.02], frill = (R, n, w, key, tp, sp = 2.1) => piece(S, k + key, { top: tp, order: tp ? 4 : 1, at: fc,
      solid: Array.from({ length: n }, (_, i) => { const a = -sp / 2 + i / (n - 1) * sp, dx = Math.sin(a), dy = Math.cos(a), cl = [O, Y, '#c9572a', '#d9a63a'][i % 4]; return ['s', [.5, 1], cl, [fc[0] + dx * R * .55, fc[1] + dy * R * .55, fc[2] - .06], [0, 0, -a], [w, R, .03]] }),
      glow: Array.from({ length: n }, (_, i) => { const a = -sp / 2 + i / (n - 1) * sp, dx = Math.sin(a), dy = Math.cos(a); return ['s', [.045, 0], i % 2 ? G1 : '#fff2a0', [fc[0] + dx * R * .85, fc[1] + dy * R * .85, fc[2] - .02]] }) });
    frill(.78, 11, .16, 'fr', 0); if (top) frill(1.12, 15, .13, 'fr2', 1, 2.5);
    const nest = [0, 1.45, -.62];
    piece(S, k + 'ns' + c, { order: 2, at: nest,
      solid: [...[0, 1, 2].map(i => ['t', [.3 - i * .04 + (i === 0 ? 0 : 0), .055, 6.3], i % 2 ? TWIG2 : TWIG, [nest[0], nest[1] - .05 - i * .08, nest[2]], [1.57 + .25, 0, 0], [1, 1, 1]]), ['h', [.27, 1.2], TWIG, [nest[0], nest[1] - .12, nest[2]], [Math.PI + .25, 0, 0]],
        ...ring(7, a => ['c', [.012, .012, .5, 4], TWIG2, [nest[0] + Math.cos(a) * .28, nest[1] - .04, nest[2] + Math.sin(a) * .28], [Math.sin(a) * 1.3, 0, Math.cos(a) * 1.3]]), ['b', [.06, .5, .04], c, [.18, 1.62, -.3], [.4, 0, -.6]], ['b', [.06, .5, .04], c, [-.18, 1.62, -.3], [.4, 0, .6]]],
      glow: [[-.1, .0, .02], [.1, .02, -.03], [0, .07, -.1]].map(([x, y, z], i) => ['s', [.11, 1], i === 2 ? Y : '#d8ffb0', [nest[0] + x, nest[1] + .06 + y, nest[2] + z], [0, 0, 0], [.85, 1.15, .85]]).concat(top ? [[-.1, .0, .02], [.1, .02, -.03], [0, .07, -.1]].map(([x, y, z]) => K([nest[0] + x, nest[1] + .1 + y, nest[2] + z], [nest[0] + x * 3, nest[1] + .7, nest[2] + z * 2 - .1], .025, '#ffffff', 3)) : []),
      halos: [[[nest[0], nest[1] + .12, nest[2]], top ? '#fff2a0' : Y, top ? 1.5 : .9]] });
    piece(S, k + 'mo' + top, { order: 3, at: [0, 1.2, 0], glow: ring(top ? 8 : 5, (a, i) => ['s', [.04, 0], i % 2 ? G1 : '#c8ffd0', [Math.cos(a) * .8, 1.2 + Math.sin(a * 3) * .3, Math.sin(a) * .8]]),
      halos: ring(top ? 8 : 5, (a, i) => [[Math.cos(a) * .8, 1.2 + Math.sin(a * 3) * .3, Math.sin(a) * .8], G1, .42]), an: both(spin(.8), bob(.05, 2)) });
    if (top) piece(S, k + 'sun', { top: 1, order: 5, at: fc, add: ring(18, a => K([fc[0] + Math.cos(a) * .55, fc[1] + Math.sin(a) * .55, fc[2] - .1], [fc[0] + Math.cos(a) * 1.5, fc[1] + Math.sin(a) * 1.5, fc[2] - .12], .05, Math.round(a * 3) % 2 ? G1 : Y, 3)), an: spin(-.25, 'z') });
  },

/* ================= Leviathans ================= */
  /* Tidebreaker: a curling wave that rises from the cloak and breaks over the head, coral pauldrons, a conch helm.
     Capstone: a twin wave forms a crown of breakers and a ring of water circles the waist */
  f_tide: (S, u, c, top, k, nu) => {
    const W = '#73d2ff', WD = '#14507a', CO = '#ff8a6a', CO2 = '#d4573e', FOAM = '#e8fbff';
    /* a wave is a sheet curling forward: a torus arc in the yz plane, stretched wide along x, its lip breaking just behind the head */
    const wave = (ox, key, tp, s0 = 1) => { const s = s0 * (nu ? .8 : 1), cy = 2.25, cz = -.58, R0 = .55 * s, lip = a => [ox, cy + Math.sin(a) * R0, cz + Math.cos(a) * R0], tA = [ox, 0, 0];
      return piece(S, k + key, { top: tp, order: tp ? 4 : 1, at: [ox, cy, cz],
        solid: [['t', [R0, .09 * s, 4.0], WD, [ox, cy, cz], [0, -Math.PI / 2, -.5], [1, 1, 2.0]]],
        add: [['t', [R0 + .02, .12 * s, 3.9], W, [ox, cy, cz], [0, -Math.PI / 2, -.45], [1, 1, 2.1]], ['t', [R0 - .1, .05 * s, 3.2], W, [ox, cy, cz], [0, -Math.PI / 2, -.2], [1, 1, 2.3]]],
        glow: [-.5, -.3, -.1, .15, .45, .8].flatMap((a, i) => sym(d => [['s', [.05 + (i % 3) * .015, 0], FOAM, lip(a).map((v, j) => j === 0 ? v + d * (.12 + (i % 2) * .08) * s : j === 1 ? v + .1 : v)]])),
        halos: [[lip(-.4), W, 1.1 * s], [lip(1.57), W, .9 * s]], an: sway(.05, 1.6, 'x', ox) }) };
    if (!top) wave(0, 'wv', 0, 1); else { wave(.2, 'wvL', 0, 1.1); wave(-.2, 'wvR', 1, 1.1) }
    piece(S, k + 'co' + c, { order: 0, at: [0, 1.72, 0],
      solid: sym(d => [['s', [.2, 0], '#e8d8c0', [d * .38, 1.7, 0], [0, 0, d * .3], [1.1, .6, 1]], ['t', [.17, .03, 6.3], c, [d * .38, 1.66, 0], [1.57, 0, d * .3]], ...[[.1, .45, .04], [.2, .38, -.08], [0, .32, .1], [.16, .3, .12]].map(([x, h, z], i) => K([d * (.36 + x * .5), 1.76, z], [d * (.42 + x * 1.4), 1.76 + h, z * 1.6], .035, i % 2 ? CO2 : CO, 5))]),
      glow: sym(d => [[.1, .45, .04], [.2, .38, -.08], [0, .32, .1], [.16, .3, .12]].map(([x, h, z]) => ['s', [.03, 0], '#ffd0b8', [d * (.42 + x * 1.4), 1.76 + h, z * 1.6]])) });
    piece(S, k + 'hd', { order: 2, at: [0, 2.3, .2], solid: [['k', [.17, .42, 9], '#e8d8c0', [0, 2.42, .16], [-.2, 0, 0]], ...[0, 1, 2, 3].map(i => ['t', [.16 - i * .035, .025, 6.3], i % 2 ? CO : '#c9b49a', [0, 2.28 + i * .08, .18 - i * .01], [1.37, 0, 0]]), ...sym(d => [K([d * .12, 2.3, .18], [d * .32, 2.5, .1], .03, CO, 4)])],
      glow: [['s', [.04, 0], W, [0, 2.63, .12]]], halos: [[[0, 2.63, .12], W, .45]] });
    if (top) piece(S, k + 'rg', { top: 1, order: 5, at: [0, .9, 0], add: [['t', [.72, .06, 6.3], W, [0, .9, 0], [1.57, 0, 0]], ['t', [.62, .03, 6.3], FOAM, [0, .95, 0], [1.57, 0, 0]]],
      glow: ring(6, a => ['s', [.05, 0], FOAM, [Math.cos(a) * .72, .98, Math.sin(a) * .72]]), halos: ring(3, a => [[Math.cos(a) * .72, .95, Math.sin(a) * .72], W, .6]), an: both(spin(1.1), bob(.05, 1.4)) });
  },
  /* Abyssal Hunter: an angler lure that hangs a violet light before the jaws, a tall ragged dorsal fin, bioluminescent spots, red eyes.
     Capstone: two more lures, the fin edges burn red and violet murk curls off the body */
  f_abyss: (S, u, c, top, k, nu) => {
    const V = '#a46bff', V2 = '#8c52ff', R = '#ff385c', DK = '#14121f', DK2 = '#2a2140';
    const lure = (P, key, tp, s = 1, ph = 0) => piece(S, k + key, { top: tp, order: tp ? 4 : 1, at: P[0], solid: line(P, .028, .012, DK2, 5),
      glow: [['s', [.09 * s, 1], V, P[P.length - 1]], ['s', [.045 * s, 0], '#ffffff', P[P.length - 1]]], halos: [[P[P.length - 1], V, 1.3 * s], [P[P.length - 1], '#ffffff', .35 * s]], an: both(sway(.08, 2.2, 'x', ph), pulse(.25, 4 + ph)) });
    lure(nu ? [[0, 2.2, .26], [0, 2.62, .2], [0, 2.86, .4], [0, 2.9, .75], [0, 2.78, 1.05], [0, 2.62, 1.15]] : [[0, 2.25, .3], [0, 2.6, .35], [0, 2.75, .6], [0, 2.7, .9], [0, 2.52, 1.08], [0, 2.38, 1.12]], 'lu', 0); /* on the mosasaur the jaws gape upward: the lure hangs higher */
    if (top) for (const d of [-1, 1]) lure([[d * .12, 2.2, .26], [d * .32, 2.45, .22], [d * .5, 2.5, .4], [d * .58, 2.38, .58], [d * .58, 2.24, .62]], 'lu' + d, 1, .7, d);
    const sp = i => [0, 2.12 - i * .2, -.04 - i * .16], h = i => (.75 - Math.abs(i - 1.5) * .12) * (top ? 1.2 : 1);
    piece(S, k + 'fin' + top, { order: 2, at: [0, 1.8, -.3],
      solid: [0, 1, 2, 3, 4, 5].map(i => K(sp(i), [0, sp(i)[1] + h(i) * .7, sp(i)[2] - h(i) * .55], .035, DK, 4)),
      veil: [0, 1, 2, 3, 4].map(i => { const a = [0, sp(i)[1] + h(i) * .45, sp(i)[2] - h(i) * .35], b = [0, sp(i + 1)[1] + h(i + 1) * .45, sp(i + 1)[2] - h(i + 1) * .35]; return ['b', [.02, h(i) * .7, .22], V2, mid(a, b), [-.68, 0, 0]] }),
      glow: [0, 1, 2, 3, 4, 5].map(i => ['s', [.03, 0], top ? R : V, [0, sp(i)[1] + h(i) * .7, sp(i)[2] - h(i) * .55]]) });
    piece(S, k + 'sp' + c, { order: 3, at: [0, 1.3, .2],
      glow: [...sym(d => [0, 1, 2, 3, 4].map(i => ['s', [.022, 0], i % 2 ? V : '#d8b8ff', [d * (.33 - i * .01), 1.62 - i * .16, .18 + Math.sin(i) * .04]])), ...sym(d => [0, 1, 2].map(i => ['s', [.018, 0], V, [d * .08, 2.0, .6 + i * .1]]))],
      solid: [...(nu ? [] : [['t', [.36, .035, 6.3], c, [0, 1.05, .02], [1.57, 0, 0], [1, 1, .8]]]), ...sym(d => [K([d * .3, 1.5, .25], [d * .55, 1.4, .3], .04, DK, 4)])] });
    piece(S, k + 'ey', { order: 3, at: [0, 2.12, .45], glow: sym(d => [['s', [.055, 0], R, [d * .145, 2.12, .45]]]), halos: sym(d => [[[d * .15, 2.12, .48], R, .55]]) });
    if (top) piece(S, k + 'murk', { top: 1, order: 5, at: [0, 1.2, 0], halos: [[[0, 1.1, 0], '#5a2acc', 2.6], [[0, 2.0, .1], V2, 1.4], [[0, .4, -.6], '#3a1a8c', 1.6]], an: pulse(.15, 2.5) });
  },
  /* Tide Oracle: a translucent jellyfish crown with trailing tendrils, a gold ring of orbiting water orbs behind the head, a pearl on the trident.
     Capstone: a second ring crosses the first like a gyroscope and the orbs and pearl blaze */
  f_oracle: (S, u, c, top, k, nu) => {
    const Q = '#42f5c5', Q2 = '#a8fff0', GD = '#ffd97d', GD2 = '#c9983c';
    piece(S, k + 'jl' + top, { order: 1, at: [0, 2.35, .2], add: [['h', [.3, 1.4], Q, [0, 2.32, .2], [0, 0, 0], [1, .8, 1]], ['h', [.22, 1.3], Q2, [0, 2.36, .2], [0, 0, 0], [1, .8, 1]]],
      glow: [['t', [.29, .018, 6.3], Q2, [0, 2.22, .2], [1.57, 0, 0]], ['s', [.05, 0], top ? '#ffffff' : GD, [0, 2.55, .2]]], halos: [[[0, 2.4, .2], Q, top ? 1.4 : 1]], an: bob(.03, 1.8) });
    piece(S, k + 'tn', { order: 2, at: [0, 2.2, .2], add: ring(9, (a, i) => { const x = Math.cos(a) * .27, z = .2 + Math.sin(a) * .27; return line([[x, 2.22, z], [x * 1.15, 1.95, z + (z - .2) * .2], [x * 1.05, 1.65 - (i % 3) * .1, z]], .02, .006, i % 2 ? Q : Q2, 4) }).flat(), an: sway(.05, 2.4, 'z') });
    const orbRing = (key, tp, rx, ry, R, n) => piece(S, k + key, { top: tp, order: tp ? 4 : 3, at: [0, 2.15, -.32], solid: [['t', [R, .025, 6.3], GD2, [0, 2.15, -.32], [rx, ry, 0]]],
      glow: ring(n, a => { v1.set(Math.cos(a) * R, Math.sin(a) * R, 0).applyEuler(e0.set(rx, ry, 0)); return ['s', [.07, 1], Q2, [v1.x, 2.15 + v1.y, -.32 + v1.z]] }),
      halos: ring(n, a => { v1.set(Math.cos(a) * R, Math.sin(a) * R, 0).applyEuler(e0.set(rx, ry, 0)); return [[v1.x, 2.15 + v1.y, -.32 + v1.z], Q, .5] }), an: spin(tp ? -.7 : .5, 'z') });
    orbRing('or', 0, 0, 0, .55, 6); if (top) orbRing('or2', 1, 0, 1.2, .7, 5);
    piece(S, k + 'prl' + c, { order: 0, at: [.56, 2.55, .22], solid: [...ring(4, a => K([.56, 2.38, .22], [.56 + Math.cos(a) * .1, 2.6, .22 + Math.sin(a) * .1], .015, GD2, 4)), ['t', [.13, .02, 6.3], c, [.56, 2.36, .22], [1.57, 0, 0]], ...(nu ? [] : sym(d => [['b', [.05, .34, .03], GD, [d * .3, 1.4, .3], [0, 0, d * .2]]]))],
      glow: [['s', [top ? .12 : .09, 1], '#f0fff8', [.56, 2.55, .22]]], halos: [[[.56, 2.55, .22], Q, top ? 1.6 : 1]], an: pulse(.2, 2) });
  },

/* ================= Fairies ================= */
  /* Briar Warden: great branching antlers of living wood, bark pauldrons, a thorn vine coiled up the gown, a few roses.
     Capstone: the antlers bloom with glowing roses and a canopy of leaves, roots spread over the floor */
  y_briar: (S, u, c, top, k, nu) => {
    const BK = '#4a3524', BK2 = '#6b4a30', MS = '#3f8a3a', GN = '#39c96b', PK = '#e84a8a', s = top ? 1.25 : 1;
    const ant = d => { const P = [[d * .08, 1.78, -.01], [d * .26, 2.12, -.06], [d * .4, 2.48 * s - .05, -.1], [d * .46, 2.86 * s - .25, -.06]], T1 = [P[1], [d * .58, 2.2, .1]], T2 = [P[2], [d * .72, 2.56 * s - .08, -.02]], T3 = [P[2], [d * .26, 2.78 * s - .2, .04]], T4 = [lerp3(P[0], P[1], .5), [d * .36, 1.95, .14]], T5 = [lerp3(P[1], P[2], .5), [d * .62, 2.36 * s - .02, -.14]];
      return { solid: [...line(P, .07, .022, BK, 6), ...[T1, T2, T3, T4, T5].map(([a, b]) => K(a, b, .04, BK2, 5))], tips: [P[3], T1[1], T2[1], T3[1], T5[1]] } };
    const L = ant(-1), Rr = ant(1);
    piece(S, k + 'an' + top, { order: 1, at: [0, 2.0, 0], solid: [...L.solid, ...Rr.solid, ...[...L.tips, ...Rr.tips].map(p => ['s', [.035, 0], MS, p])],
      glow: (top ? [...L.tips, ...Rr.tips] : [L.tips[1], L.tips[4], Rr.tips[2], Rr.tips[3]]).map((p, i) => ['s', [top ? .08 : .065, 1], i % 3 ? PK : '#ff9ac4', [p[0], p[1] + .02, p[2] + .03]]),
      halos: (top ? [...L.tips, ...Rr.tips] : [L.tips[1], L.tips[4], Rr.tips[2], Rr.tips[3]]).map(p => [p, PK, top ? .6 : .45]) });
    piece(S, k + 'pa' + c, { order: 0, at: [0, 1.45, 0],
      solid: sym(d => [['s', [.16, 0], BK2, [d * .2, 1.45, -.01], [.2, 0, d * .4], [1, .65, 1]], ['s', [.1, 0], MS, [d * .23, 1.53, .02], [0, 0, 0], [1.2, .4, 1]], K([d * .26, 1.48, 0], [d * .42, 1.62, -.04], .03, BK, 4), K([d * .18, 1.52, .08], [d * .26, 1.72, .12], .025, BK, 4)]).concat([['t', [.13, .02, 6.3], c, [0, 1.12, 0], [1.57, 0, 0]]]),
      glow: sym(d => [['s', [.03, 0], GN, [d * .3, 1.5, .1]]]) });
    piece(S, k + 'vn', { order: 2, at: [0, .7, 0], solid: Array.from({ length: 16 }, (_, i) => { const a = i * .9, y = .12 + i * .065, r = .36 - i * .016; return ['c', [.022, .022, .2, 5], i % 2 ? MS : '#2e6a2a', [Math.cos(a) * r, y, Math.sin(a) * r], [Math.PI / 2 - .3, -a, 0]] }).concat(Array.from({ length: 10 }, (_, i) => { const a = i * 1.45, y = .18 + i * .1, r = .37 - i * .024; return K([Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(a) * (r + .1), y + .03, Math.sin(a) * (r + .1)], .018, BK, 4) })),
      glow: [3, 8, 13].map(i => { const a = i * .9, y = .12 + i * .065, r = .38 - i * .016; return ['s', [.045, 1], PK, [Math.cos(a) * r, y, Math.sin(a) * r]] }) });
    if (top) {
      piece(S, k + 'cn', { top: 1, order: 4, at: [0, 2.4, -.05], solid: ring(10, (a, i) => ['s', [.13, 0], i % 2 ? MS : '#2e7a30', [Math.cos(a) * .42, 2.45 + Math.sin(a * 2) * .08, -.08 + Math.sin(a) * .18], [a, 0, .4], [1, .35, .8]]), glow: ring(6, a => ['s', [.025, 0], GN, [Math.cos(a) * .5, 2.5, -.08 + Math.sin(a) * .2]]), an: sway(.04, 1.1, 'z') });
      piece(S, k + 'rt', { top: 1, order: 5, at: [0, .02, 0], solid: ring(7, (a, i) => K([Math.cos(a) * .25, .03, Math.sin(a) * .25], [Math.cos(a + .3) * (.95 + (i % 2) * .25), .02, Math.sin(a + .3) * (.95 + (i % 2) * .25)], .05, BK, 4)),
        glow: ring(7, (a, i) => ['s', [.04, 0], GN, [Math.cos(a + .3) * (.6 + (i % 2) * .2), .05, Math.sin(a + .3) * (.6 + (i % 2) * .2)]]) });
    }
  },
  /* Moonblade: a crescent halo behind the head, a crescent glaive blade on the staff, silver blade edges on the wings.
     Capstone: the crescent closes into an eclipse (a dark disc in a violet corona) and stars circle her */
  y_moon: (S, u, c, top, k, nu) => {
    const MN = '#d8ecff', V = '#6b3dfa', V2 = '#9a7aff', SV = '#b8c4d8', SV2 = '#5a6478';
    piece(S, k + 'cr' + top, { order: 1, at: [0, 1.95, -.28], glow: top ? [['t', [.42, .03, 6.3], MN, [0, 1.95, -.28]]] : [['t', [.42, .055, 3.9], MN, [0, 1.95, -.28], [0, 0, -.35]], ['t', [.36, .02, 3.5], '#ffffff', [-.04, 1.97, -.27], [0, 0, -.25]]],
      solid: top ? [['c', [.39, .39, .02, 32], '#07060c', [0, 1.95, -.3], [Math.PI / 2, 0, 0]]] : [],
      add: top ? [['t', [.5, .09, 6.3], V, [0, 1.95, -.29]], ['t', [.62, .04, 6.3], V2, [0, 1.95, -.29]]] : [], halos: top ? [[[0, 1.95, -.31], V, 2.2], [[.3, 2.25, -.25], '#ffffff', .6]] : [[[-.3, 2.1, -.26], MN, .9]], an: top ? null : sway(.05, .9, 'z') });
    const st = [.3, 1.72, .2];
    piece(S, k + 'gl', { order: 2, at: st, solid: [['c', [.03, .03, .12, 8], SV2, [st[0], st[1] + .03, st[2]]]],
      glow: [['t', [.3, .045, 3.3], MN, [st[0] + .02, st[1] + .2, st[2]], [0, 0, -1.6], [1, 1, .4]], ['t', [.24, .015, 3.0], '#ffffff', [st[0] + .03, st[1] + .2, st[2] + .01], [0, 0, -1.5]], K([st[0], st[1] + .05, st[2]], [st[0], st[1] + .4, st[2]], .03, MN, 4)],
      halos: [[[st[0] + .3, st[1] + .2, st[2]], MN, .6], [[st[0] - .25, st[1] + .3, st[2]], MN, .5]] });
    piece(S, k + 'wg' + c, { order: 3, at: [0, 1.6, -.2],
      solid: [...sym(d => [K([d * .1, 1.5, -.2], [d * .86, 2.15, -.22], .02, SV, 4), K([d * .12, 1.4, -.2], [d * .95, 1.75, -.22], .02, SV, 4), K([d * .1, 1.3, -.2], [d * .62, 1.0, -.2], .018, SV, 4)]), ['b', [.36, .05, .04], c, [0, .98, .14], [0, 0, -.7]], ['h', [.17, 1.9], '#1a1428', [0, 1.6, -.01], [-.35, 0, 0]]],
      glow: sym(d => [K([d * .2, 1.6, -.19], [d * .86, 2.15, -.21], .006, MN, 3), K([d * .2, 1.45, -.19], [d * .95, 1.75, -.21], .006, MN, 3), ['s', [.02, 0], V2, [d * .045, 1.62, .15]]]) });
    if (top) piece(S, k + 'st', { top: 1, order: 5, at: [0, 1.4, 0], glow: ring(6, (a, i) => ['k', [.04, .1, 4], i % 2 ? MN : V2, [Math.cos(a) * .7, 1.4 + Math.sin(a * 2) * .25, Math.sin(a) * .7], [a, i, 0]]),
      halos: ring(6, (a, i) => [[Math.cos(a) * .7, 1.4 + Math.sin(a * 2) * .25, Math.sin(a) * .7], i % 2 ? MN : V2, .45]), an: both(spin(-.9), bob(.04, 1.6)) });
  },
  /* Glade Queen: a pair of great luminous butterfly wings over the moth wings, a sun crown of petals and gold rays, drifting petals.
     Capstone: a third, higher wing pair, a taller crown in a gold halo, and fireflies in mint and gold */
  y_queen: (S, u, c, top, k, nu) => {
    const Y = '#ffe37a', PK = '#ff8ad8', MT2 = '#7affd4', GD = '#c9983c';
    const wings = (key, tp, s, y, ph) => sym(d => piece(S, k + key + d, { top: tp, order: tp ? 4 : 1, at: [d * .06, y, -.24],
      veil: [['s', [.5 * s, 1], d > 0 ? '#ffb030' : '#ff50b8', [d * (.06 + .46 * s), y + .22 * s, -.25], [0, 0, -d * .55], [1, 1.25, .02]], ['s', [.34 * s, 1], d > 0 ? '#ff50b8' : '#ffb030', [d * (.06 + .3 * s), y - .28 * s, -.24], [0, 0, d * .7], [1, 1.3, .02]]],
      glow: [K([d * .06, y, -.24], [d * (.06 + .9 * s), y + .62 * s, -.25], .012, Y, 3), K([d * .06, y, -.24], [d * (.06 + .52 * s), y - .58 * s, -.25], .01, Y, 3), ['s', [.05 * s, 0], MT2, [d * (.06 + .52 * s), y + .3 * s, -.23]], ['s', [.035 * s, 0], '#ffffff', [d * (.06 + .32 * s), y - .32 * s, -.23]]],
      an: (g, t) => { g.rotation.y = d * (.25 + Math.sin(t * 2.6 + ph) * .28) } }));
    wings('w', 0, 1, 1.5, 0); if (top) wings('w2', 1, .7, 1.95, 1.3);
    const hc = [0, 1.78, 0], cs = top ? 1.3 : 1;
    piece(S, k + 'cw' + top + c, { order: 2, at: hc,
      solid: [['t', [.13, .025, 6.3], GD, [0, 1.75, 0], [1.57, 0, 0]], ...ring(7, (a, i) => ['s', [.1, 1], i % 2 ? PK : '#ffb0e4', [Math.cos(a) * .14, 1.82, Math.sin(a) * .14], [Math.sin(a) * .7, -a, -Math.cos(a) * .3 + .7], [.5, 1.2 * cs, .2]]), ['s', [.04, 1], c, [0, 1.78, .14]]],
      glow: [K([0, 1.8, 0], [0, 1.8 + .38 * cs, 0], .035, Y, 5), ['s', [.04, 0], '#ffffff', [0, 1.8 + .4 * cs, 0]], ...ring(5, a => ['s', [.025, 0], Y, [Math.cos(a) * .14, 1.92, Math.sin(a) * .14]])],
      add: ring(top ? 16 : 11, (a, i) => { const b = Math.PI * .1 + a / TAU * Math.PI * .8 * (top ? 1.25 : 1) - (top ? Math.PI * .1 : 0); return K([Math.cos(b) * .2, 1.82 + Math.sin(b) * .2, -.1], [Math.cos(b) * (i % 2 ? .5 : .66) * cs, 1.82 + Math.sin(b) * (i % 2 ? .5 : .66) * cs, -.12], .03, Y, 3) }),
      halos: [[[0, 1.8 + .4 * cs, 0], Y, top ? 1 : .6]] });
    if (top) piece(S, k + 'hl', { top: 1, order: 5, at: [0, 1.85, -.14], glow: [['t', [.58, .02, 6.3], Y, [0, 1.85, -.14]]], add: [['t', [.58, .035, 6.3], '#c89020', [0, 1.85, -.14]]], an: pulse(.1, 2) });
    piece(S, k + 'ff' + top, { order: 3, at: [0, 1.1, 0], glow: ring(top ? 9 : 5, (a, i) => ['s', [.035, 0], [MT2, Y, PK][i % 3], [Math.cos(a) * .7, 1.0 + Math.sin(a * 3 + 1) * .4, Math.sin(a) * .7]]),
      halos: ring(top ? 9 : 5, (a, i) => [[Math.cos(a) * .7, 1.0 + Math.sin(a * 3 + 1) * .4, Math.sin(a) * .7], [MT2, Y, PK][i % 3], .4]), an: both(spin(.7), bob(.08, 1.2)) });
  },
};

/* the hook: one entry per path */
const COL = { z_titan: '#ffb347', z_apex: '#ff1e38', z_nest: '#ffc94a', f_tide: '#73d2ff', f_abyss: '#8c52ff', f_oracle: '#42f5c5', y_briar: '#39c96b', y_moon: '#d8ecff', y_queen: '#ffe37a' };
const buildOn = (S, u, path, g) => { const top = topOn(u) ? 1 : 0, o = u.o, lk = SKIN[u.rc], nu = !!g?.userData?.pose && !!REMAP[lk] ? 1 : 0; S.userData = { P: [], A: {}, top, map: nu ? REMAP[lk] : null, swim: nu && lk === 'flord' };
  LOOKS[path](S, u, PCOL[o] || '#888888', top, path + ':' + o + ':' + top + nu + ':', nu); noPick(S); if (!V3.calmMotion) LIVE.add(S); return S };
V3.ascSkin = Object.assign(V3.ascSkin || {}, Object.fromEntries(Object.keys(LOOKS).map(p => [p, { build: (S, u, h0, g) => buildOn(S, u, p, g) }])));

/* ---------- the transformation: hide the look as the pick builds up, then materialize it on the flash ---------- */
const seen = u => { const w = typeof viewer === 'function' ? viewer() : u.o; return clsSeen(u.o, w) };
/* rebuild the look in place on the Lord's live model (no V3.sync, so the show keeps its handle on the body) */
const attach = (v, path) => { const old = v.g.getObjectByName('ascSkin'); if (old) { v.g.remove(old); LIVE.delete(old) }
  if (!LOOKS[path] || !seen(v.u)) return null; const S = new T.Group(); S.name = 'ascSkin'; buildOn(S, v.u, path, v.g); v.g.add(S);
  v.gear = [v.u.load?.id, false, v.u.x2, path].join(); return S }; /* the same key gearOf() gives a Lord, so V3.sync keeps this model */
const live = e => { const v = V3.VU.get(e.u); return v && v.g && v.u?.k === 'lord' && LOOKS[e.path] ? v : null };
/* a pick hides the look until the flash; a capstone keeps the old look on until the flash, then swaps it (reveal calls hide with now) */
const hide = (e, now) => { const top = e.k === 'asc_top'; if (top && !now) return; const v = live(e); if (!v) return; const S = attach(v, e.path); if (!S) return;
  for (const g of S.userData.P) if (!top || g.userData.top) { g.visible = false; g.scale.setScalar(.001) }
  setTimeout(() => { for (const g of S.userData.P) if (!g.visible) { g.visible = true; g.scale.setScalar(1) } }, 9000) }; /* a show that throws never leaves the look hidden */
let FX = null; const fxm = () => FX ??= { spark: new T.SpriteMaterial({ map: M.halo, color: 0xffffff, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }) };
const reveal = (e, v0, P) => { const v = live(e); if (!v) return; const K3 = V3.kit, c = P?.c || COL[e.path], top = e.k === 'asc_top';
  let S = v.g.getObjectByName('ascSkin'); if (!S || top) { hide(e, 1); S = v.g.getObjectByName('ascSkin') } if (!S) return;
  const G0 = S.userData.P.filter(g => !top || g.userData.top).sort((a, b) => a.userData.order - b.userData.order), rest = top ? S.userData.P.filter(g => !g.userData.top) : [];
  const sc = v.g.scale.x, r = v.root.position;
  /* sparks rush in from a ring around the Lord to each piece, then each piece pops (overshoot) with a ghost of itself in the path colour */
  const ghosts = [], gm = new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(1.6), transparent: true, opacity: 1, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
  for (const g of G0) { g.visible = true; g.scale.setScalar(.001); g.traverse(x => { if (x.isMesh) { const m = new T.Mesh(x.geometry, gm); m.position.copy(x.position); m.scale.setScalar(1.06); m.raycast = () => {}; m.renderOrder = 6; x.parent.add(m); ghosts.push(m) } }) }
  const sp = [], n = V3.calmMotion ? 0 : 18; for (let i = 0; i < n; i++) { const s = new T.Sprite(fxm().spark.clone()); s.material.color.copy(lin(i % 3 ? c : '#ffffff')).multiplyScalar(1.5); const a = i / n * TAU, tg = G0[i % G0.length]; s.userData = { a, h: Math.random(), tg }; K3.scene.add(s); sp.push(s) }
  const t0 = performance.now(), D = 1100;
  const done = K3.tw(D, t => {
    for (const s of sp) { const k = Math.min(1, t / .32), q = k * k, a = s.userData.a + t * 4, R0 = 2.2 * sc, f = t < .32 ? 1 : Math.max(0, 1 - (t - .32) * 5); s.userData.tg.getWorldPosition(v1);
      s.position.set(r.x + Math.cos(a) * R0, r.y + (.3 + s.userData.h * 2.4) * sc, r.z + Math.sin(a) * R0).lerp(v1, q); s.scale.setScalar((.35 + .2 * Math.sin(s.userData.a * 7 + t * 30)) * sc * f); s.material.opacity = f }
    G0.forEach((g, i) => { const st = .28 + i * .06, x = Math.max(0, Math.min(1, (t - st) / .3)), ov = x < 1 ? Math.sin(x * Math.PI * .5) * 1 + Math.sin(x * Math.PI) * .28 : 1; g.scale.setScalar(Math.max(.001, ov)) });
    gm.opacity = t < .3 ? 1 : Math.max(0, 1 - (t - .3) / .55);
    for (const g of rest) g.scale.setScalar(1 + Math.sin(Math.min(1, t / .6) * Math.PI) * .12);
  }).then(() => { for (const s of sp) { K3.scene.remove(s); s.material.dispose() } for (const m of ghosts) m.parent?.remove(m); gm.dispose(); for (const g of S.userData.P) g.scale.setScalar(1) });
  /* the flash beat: a burst of light at the Lord's chest and a ring on the floor, timed to the pieces landing */
  setTimeout(() => { if (!V3.VU.has(v.id)) return; const y = r.y + v.tall * .55; K3.burst(r.x, y, r.z, c, V3.calmMotion ? 0 : 16, 1.1); K3.shock(r.x, r.y, r.z, c, 1.8, 520); K3.pillar(r.x, r.y, r.z, '#ffffff', v.tall * 1.6, 420);
    const h = new T.Sprite(fxm().spark.clone()); h.material.color.copy(lin(c)).multiplyScalar(2); h.position.set(r.x, y, r.z); K3.temp(h, 520, (t, m) => { m.scale.setScalar(v.tall * (1 + t * 1.6)); m.material.opacity = 1 - t }) }, 300 / V3.speed);
  return done };
V3.ascSkinFx = { hide, reveal, attach };
}
