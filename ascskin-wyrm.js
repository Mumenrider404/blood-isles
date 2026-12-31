/* Lord path looks for the Ashwyrms (w_siege Worldburner, w_assassin Red Talons, w_support Hoard Patriarch).
   scene.js calls V3.ascSkin[path].build(S, u, h0, g) when a Lord's path becomes visible to the viewer: S is an empty group
   inside the Lord's model g, in the model's own units (feet at 0, facing +z). The Ashwyrm Lord (models.js wlord) is an upright
   basalt drake: head at y 2.1 with the snout forward, short forearms with claws at y 1.16, bat wings rising behind to 2.9,
   a long tail to z -2.05. Silhouettes per path:
     Worldburner      two volcanic vent stacks on the back, boulder pauldrons, a lava-cracked breastplate, a basalt mace on the tail.
                      Capstone: the vents erupt, three molten rocks orbit, a ring of lava opens on the ground.
     Red Talons       long crimson blade claws on both forearms, a swept-back crest of blade horns, a sickle on the tail tip,
                      ribbons in the seat's colour. Capstone: the wings grow blade feathers of red light, more crest blades.
     Hoard Patriarch  a tall gold crown, a gold gorget, a glowing golden egg held before the chest, a ring of coins circling
                      the waist, a mantle in the seat's colour. Capstone: a pile of hoard under the feet, a second coin ring,
                      a halo over the crown, the egg cracks with light.
   Same technique as ascskin-a.js: a small rig copies the Lord's lean/twist pose uniforms (the Ashwyrm Lord does not swing its
   arms, so everything rides the body), shared geometry and materials are built once and marked keep, nothing per frame
   allocates. V3.ascSkin[path].beat(e, v, k) is called by ascfx-wyrm.js: 'pre' hides the look, 'pick' / 'top' build it on the
   crowning flash and materialize it, 'end' makes sure it is visible. */
{
const T = THREE, P2 = Math.PI / 2, TAU = Math.PI * 2, K = V3.kit;
const lin = c => new T.Color(c).convertSRGBToLinear();
const cl = x => Math.max(0, Math.min(1, x)), backOut = x => { const s = 2.2; x -= 1; return 1 + x * x * ((s + 1) * x + s) };
const keep = m => { m.userData.keep = 1; return m };
const MC = {}, GC = {}, TC = {};
const metal = (c, e = '#000000', ei = 0, m = .85, r = .35) => MC[['m', c, e, ei, m, r].join()] ??= keep(new T.MeshStandardMaterial({ color: lin(c), emissive: lin(e), emissiveIntensity: ei, metalness: m, roughness: r, envMapIntensity: 1 }));
const glow = (c, o = 1, map = null, k = 1.6) => MC[['g', c, o, map ? map.uuid : '', k].join()] ??= keep(new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(k), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false, map }));
const cloth = (c, map = null) => MC[['c', c, map ? map.uuid : ''].join()] ??= keep(new T.MeshStandardMaterial({ color: lin(c), roughness: .8, metalness: .05, side: T.DoubleSide, map, envMapIntensity: .5 }));
const spm = (c, o = .85, map = null) => MC[['s', c, o, map ? map.uuid : ''].join()] ??= keep(new T.SpriteMaterial({ map: map || M.halo, color: lin(c).multiplyScalar(1.4), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
const geo = (k, f) => GC[k] ??= f();
const tex = (k, w, h, f) => TC[k] ??= (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.strokeStyle = q.fillStyle = '#fff'; q.lineCap = q.lineJoin = 'round'; f(q, w, h); const t = new T.CanvasTexture(c); t.userData = { keep: 1 }; return t })();
const mesh = (g, m, p, r, s) => { const o = new T.Mesh(g, m); if (p) o.position.set(...p); if (r) o.rotation.set(...r); if (s !== undefined) typeof s === 'number' ? o.scale.setScalar(s) : o.scale.set(...s); if (m.blending !== T.AdditiveBlending) o.castShadow = true; return o };
const sprite = (c, s, o, map, p) => { const x = new T.Sprite(spm(c, o, map)); typeof s === 'number' ? x.scale.setScalar(s) : x.scale.set(s[0], s[1], 1); if (p) x.position.set(...p); return x };
const grp = (p, r) => { const o = new T.Group(); if (p) o.position.set(...p); if (r) o.rotation.set(...r); return o };
const box = (x, y, z) => geo(`b${x},${y},${z}`, () => new T.BoxGeometry(x, y, z));
const cyl = (a, b, h, n = 10) => geo(`c${a},${b},${h},${n}`, () => new T.CylinderGeometry(a, b, h, n));
const cone = (r, h, n = 8) => geo(`k${r},${h},${n}`, () => new T.ConeGeometry(r, h, n));
const tor = (r, w, a = TAU, n = 32) => geo(`t${r},${w},${a},${n}`, () => new T.TorusGeometry(r, w, 6, n, a));
const ball = (r, d = 1) => geo(`s${r},${d}`, () => new T.IcosahedronGeometry(r, d));
const oct = r => geo(`o${r}`, () => new T.OctahedronGeometry(r, 0));
const disc = r => geo(`d${r}`, () => new T.CircleGeometry(r, 40));
const shape = (k, pts, depth = 0, bevel = 0) => geo(k, () => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); if (!depth) return new T.ShapeGeometry(s); const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: !!bevel, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1 }); g.translate(0, 0, -depth / 2); return g });
/* a curved talon / blade standing on its base, pointing +y and curling toward +x */
const talon = (len, w, d, k) => shape(`tl${len},${w},${d},${k}`, (() => { const P = [], n = 9; for (let i = 0; i <= n; i++) { const t = i / n; P.push([k * len * t * t + w * .5 * (1 - t), len * t]) } for (let i = n; i >= 0; i--) { const t = i / n; P.push([k * len * t * t - w * .5 * (1 - t) * (1 - .4 * t), len * t * .97]) } return P })(), d, d ? .006 : 0);
const blade = (len, w, d = 0) => shape(`bl${len},${w},${d}`, [[0, 0], [w / 2, len * .1], [w * .3, len * .8], [0, len], [-w * .3, len * .8], [-w / 2, len * .1]], d);
/* stands a y-axis object from point a to point b */
const UP = new T.Vector3(0, 1, 0), VA = new T.Vector3();
const aim = (o, a, b) => { VA.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = VA.length(); o.quaternion.setFromUnitVectors(UP, VA.normalize()); o.position.set(a[0], a[1], a[2]); return l };

/* textures (white, tinted by the material) */
const T_CRACK = () => tex('wcrack', 128, 128, q => { q.translate(64, 64); q.shadowColor = '#fff'; q.shadowBlur = 6; q.lineWidth = 5;
  for (let i = 0; i < 6; i++) { let x = 0, y = 0, a = i / 6 * TAU + .3; q.beginPath(); q.moveTo(0, 0); for (let j = 0; j < 5; j++) { a += j % 2 ? .55 : -.5; x += Math.cos(a) * 12; y += Math.sin(a) * 12; q.lineTo(x, y) } q.lineWidth = 5 - i % 2 * 2; q.stroke() } q.beginPath(); q.arc(0, 0, 8, 0, 7); q.fill() });
const T_LAVA = () => tex('wlava', 256, 256, q => { q.translate(128, 128); q.shadowColor = '#fff'; q.shadowBlur = 12; q.lineWidth = 10; q.beginPath(); q.arc(0, 0, 112, 0, 7); q.stroke(); q.lineWidth = 4; q.beginPath(); q.arc(0, 0, 92, 0, 7); q.stroke();
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; q.save(); q.rotate(a); q.lineWidth = i % 3 ? 3 : 6; q.beginPath(); q.moveTo(0, -92); q.lineTo(i % 2 ? 7 : -7, -80); q.lineTo(0, -64 + (i % 3) * 6); q.stroke(); q.restore() } });
const T_RAYS = () => tex('wrays', 256, 256, q => { q.translate(128, 128); q.shadowColor = '#fff'; q.shadowBlur = 10; q.lineWidth = 6; q.beginPath(); q.arc(0, 0, 66, 0, 7); q.stroke();
  for (let i = 0; i < 16; i++) { q.save(); q.rotate(i / 16 * TAU); q.beginPath(); const L = i % 2 ? 96 : 122; q.moveTo(-6, -72); q.lineTo(0, -L); q.lineTo(6, -72); q.closePath(); q.fill(); q.restore() } });

/* where things sit on the Ashwyrm Lord (models.js wlord, model units). The pose shader leans and twists above the hip (.7);
   the arms do not swing. hd: head centre, sh: shoulder, hd2: top of the skull, back: the back surface at the wing roots */
const RW = { hip: .7, hd: [0, 2.1, .42], top: 2.42, sk: 2.25, sh: [.36, 1.52, .2], hand: [.38, 1.16, .46], back: -.32, tail: [0, .27, -2.06], tailB: [0, .34, -1.72] };

/* ---------- per-Lord state, rig and the frame tick ---------- */
const ST = new WeakMap(), LIVE = new Set(); let clock = 0;
const kit = (S, g, u, path) => {
  const R = RW, lean = grp([0, R.hip, 0]), l2 = grp([0, -R.hip, 0]), tw = grp(); S.add(lean); lean.add(l2); l2.add(tw);
  const st = { g, u, path, top: topOn(u), R, rig: [lean, tw], anim: [], pcs: [], rv: null, hid: 0, mis: 0 }; ST.set(S, st); LIVE.add(S);
  return { R, S, top: st.top, body: tw, an: (o, f) => { st.anim.push([o, f]); return o }, pc: o => { st.pcs.push(o); return o }, pcol: PCOL[u.o] || '#888888' };
};
const seen = u => clsSeen(u.o, typeof viewer === 'function' ? viewer() : u.o);
const skinIn = g => g.children.find(o => o.name === 'ascSkin');
const mkSkin = (v, path) => { const S = new T.Group(); S.name = 'ascSkin'; V3.ascSkin[path].build(S, v.u, v.tall / v.g.scale.x, v.g); v.g.add(S); v.gear = [v.u.load?.id, isLev(v.u) && awake(), v.u.x2, path].join(); return S };
/* the materialize: every piece pops in with a flare, a ring climbs the Lord, sparks fly from the pieces */
const reveal = (S, k) => { const st = ST.get(S); if (!st) return; endReveal(S); const C = COL[st.path] || ['#fff', '#fff'], big = k === 'top';
  const fx = []; st.pcs.forEach((o, i) => { const f = new T.Sprite(new T.SpriteMaterial({ map: M.halo, color: lin(C[i % 2]).multiplyScalar(2), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); f.position.copy(o.position); o.parent.add(f); fx.push(f) });
  const ring = new T.Mesh(tor(.75, .04, TAU, 48), new T.MeshBasicMaterial({ color: lin(C[0]).multiplyScalar(2), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); ring.rotation.x = P2; S.add(ring);
  const s0 = st.pcs.map(o => o.scale.clone()); st.pcs.forEach(o => o.scale.setScalar(.001));
  st.rv = { t: 0, d: big ? 1.6 : 1.25, fx, ring, s0, big, top: st.R.top };
  if (!K.reduce) { const w = new T.Vector3(); st.pcs.forEach((o, i) => setTimeout(() => { if (!o.parent) return; o.getWorldPosition(w); K.burst(w.x, w.y, w.z, C[i % 2], big ? 7 : 4, .5) }, (120 + i * 70) / V3.speed)) } };
const endReveal = S => { const st = ST.get(S), r = st?.rv; if (!r) return; r.fx.forEach(f => { f.parent?.remove(f); f.material.dispose() }); S.remove(r.ring); r.ring.material.dispose(); st.pcs.forEach((o, i) => o.scale.copy(r.s0[i])); st.rv = null };
const stepReveal = (S, st, dt) => { const r = st.rv; r.t += dt * V3.speed; const n = st.pcs.length, stag = Math.min(.09, .5 / Math.max(1, n));
  st.pcs.forEach((o, i) => { const q = cl((r.t - .08 - i * stag) / .45), s = q <= 0 ? .001 : backOut(q); o.scale.copy(r.s0[i]).multiplyScalar(Math.max(.001, s)); const f = r.fx[i]; const fq = cl((r.t - .02 - i * stag) / .55); f.material.opacity = Math.sin(fq * Math.PI) * .95; f.scale.setScalar((r.big ? 1.7 : 1.2) * (.3 + fq)) });
  const q = cl(r.t / r.d); r.ring.position.y = .1 + q * (r.top + .3); r.ring.scale.setScalar((r.big ? 1.3 : 1) * (1.1 - q * .5)); r.ring.material.opacity = Math.sin(q * Math.PI) * .9;
  if (r.t >= r.d + .1) endReveal(S) };
let warned = 0;
const tick = (dt, t) => { clock = t; for (const S of LIVE) { const st = ST.get(S), g = st.g; if (S.parent !== g || !g.parent || !g.parent.parent) { if (st.rv) endReveal(S); LIVE.delete(S); continue }
  const P = g.userData.pose?.P.value; if (P) { const [l, w] = st.rig; l.rotation.x = P.z; w.rotation.y = P.w }
  if (!S.visible) { if (st.hid && t - st.hid > 12) S.visible = true; continue }
  const tt = K.reduce ? 0 : t; for (const [o, f] of st.anim) f(o, tt, dt);
  if (st.rv) stepReveal(S, st, dt);
  /* the capstone look when its show did not play (Lord carried or off board at the round change) */
  if (!st.top && !st.rv && G.round >= ASC_TOP) { st.mis ||= t; if (t - st.mis > 6) { const v = V3.VU.get(st.u.id); if (v && v.g === g && seen(st.u)) { g.remove(S); LIVE.delete(S); reveal(mkSkin(v, st.path), 'top') } } } } };
const prevTick = V3.fxTick; V3.fxTick = (dt, t) => { prevTick?.(dt, t); try { tick(dt, t) } catch (err) { if (!warned++) console.error(err) } };
const beat = (e, v, k) => { v = v && V3.VU.get(v.id) === v ? v : V3.VU.get(e.u); if (!v || v.u.k !== 'lord') return; const g = v.g; let S = skinIn(g);
  if (k === 'pre') { if (S) { S.visible = false; const st = ST.get(S); if (st) st.hid = clock } return }
  if (k === 'end') { if (S && !S.visible) S.visible = true; return }
  if (G.P[v.u.o]?.cls !== e.path || !seen(v.u)) return;
  if (S && (k === 'top' && !ST.get(S)?.top)) { g.remove(S); LIVE.delete(S); S = null }
  if (!S) S = mkSkin(v, e.path); S.visible = true; const st = ST.get(S); if (st) st.hid = 0; reveal(S, k);
  if (!K.reduce) { const p = v.root.position, C = COL[e.path]; K.shock(p.x, p.y, p.z, C[0], k === 'top' ? 3.4 : 2.6, 600); K.pillar(p.x, p.y, p.z, C[1], v.tall * 2.2, 700) } };

/* path colours (as in ascfx-wyrm.js W1-W3) */
const COL = { w_siege: ['#ff6a1a', '#ffb347'], w_assassin: ['#ff2a1a', '#ffd0b0'], w_support: ['#F2B705', '#fff0b0'] };

/* small reusable builders */
const flicker = (s0, sp = 9, ph = 0) => (x, t) => x.scale.set(s0 * (.85 + .15 * Math.sin(t * sp + ph)), s0 * 1.4 * (1 + .25 * Math.sin(t * sp * 1.3 + ph * 2)), 1);
const spin = (ax, sp) => (o, t) => { o.rotation[ax] = t * sp };
const bob = (y0, a, sp, ph = 0) => (o, t) => { o.position.y = y0 + Math.sin(t * sp + ph) * a };
const orbit = (r, y0, sp, ph, a = .06) => (o, t) => { const q = t * sp + ph; o.position.set(Math.cos(q) * r, y0 + Math.sin(q * 2.3) * a, Math.sin(q) * r) };
const flame = (k, c, c2, s, p) => { const g = grp(p), a = sprite(c, [s * .8, s * 1.3], .9), b = sprite(c2, [s * .45, s * .8], .95); a.position.y = s * .45; b.position.y = s * .3; g.add(a, b); k.an(a, flicker(s * .8, 11, p[0] * 9)); k.an(b, flicker(s * .45, 15, p[2] * 7 + 1)); return g };
/* embers rising from a point and fading, looped (no allocation: positions are a function of time) */
const embersUp = (k, c, n, p, h, r) => { const g = grp(p); for (let i = 0; i < n; i++) { const s = sprite(c, .09, .9), ph = i / n; g.add(s); k.an(s, (o, t) => { const q = (t * .6 + ph) % 1, a = ph * TAU * 3 + q * 2; o.position.set(Math.cos(a) * r * (.3 + q), q * h, Math.sin(a) * r * (.3 + q)); o.scale.setScalar(.12 * (1 - q) + .02) }) } return g };

const SK = {};
/* Worldburner: basalt and magma. Two volcanic vent stacks rise from the back between the wings, the shoulders carry jagged
   boulder pauldrons, a lava-cracked plate covers the chest and a basalt mace weighs down the tail. War paint in the seat's
   colour runs down the vents. Capstone: the vents erupt in flame and embers, three molten rocks orbit, a ring of lava opens
   on the ground around the feet */
SK.w_siege = (S, u, h0, g) => { const k = kit(S, g, u, 'w_siege'), { R, body, top } = k, [c, c2] = COL.w_siege;
  const bas = metal('#1a1312', '#000000', 0, .15, .9), mag = metal('#3a1000', c, 2.4, .3, .6), paint = metal(k.pcol, '#000000', 0, .2, .7), hot = glow(c, 1, null, 2.2);
  for (const s of [-1, 1]) { const vt = grp([s * .2, 1.62, R.back - .1], [-.42, 0, s * -.3]);
    vt.add(mesh(cone(.24, .9, 7), bas, [0, .45, 0]), mesh(cyl(.12, .16, .14, 7), metal('#2a0c00', c, 1, .3, .7), [0, .88, 0]), mesh(box(.05, .6, .02), paint, [0, .38, .19], [-.25, 0, 0]), mesh(disc(.12), hot, [0, .96, 0], [-P2, 0, 0]));
    for (let i = 0; i < 3; i++) vt.add(mesh(box(.035, .34, .03), hot, [Math.sin(i * 2.1) * .14, .35 + i * .12, Math.cos(i * 2.1) * .14], [0, i * 2.1, .2]));
    const sm = sprite(c2, .55, top ? .85 : .55, null, [0, 1.05, 0]); vt.add(sm); k.an(sm, (o, t) => o.scale.setScalar(.45 + .12 * Math.sin(t * 5 + s)));
    vt.add(flame(k, c, c2, top ? .85 : .4, [0, .95, 0])); if (top) vt.add(embersUp(k, c2, 6, [0, 1, 0], 1.4, .25));
    body.add(k.pc(vt)) }
  for (const s of [-1, 1]) { const p = grp([s * R.sh[0], R.sh[1] + .08, R.sh[2] - .02]); p.add(mesh(ball(.2, 0), bas, null, [.3, s, 0], [1, .75, 1]), mesh(ball(.12, 0), mag, [s * .05, .05, .05], [0, 1, 0], [1, .6, 1]));
    for (let i = 0; i < 3; i++) p.add(mesh(cone(.05, .28, 4), bas, [s * .08, .12, (i - 1) * .12], [0, 0, -s * (.45 + i * .15)])); body.add(k.pc(p)) }
  const ch = grp([0, 1.26, .5], [.42, 0, 0]); const PL = [[-.24, .2], [-.1, .28], [.1, .28], [.24, .2], [.2, -.14], [0, -.3], [-.2, -.14]]; ch.add(mesh(shape('wpl', PL, .06, .01), bas), mesh(geo('wplate', () => new T.PlaneGeometry(.46, .5)), glow(c, 1, T_CRACK(), 2.2), [0, 0, .045])); body.add(k.pc(ch));
  const mc = grp(R.tail); mc.add(mesh(ball(.24, 0), bas), mesh(ball(.17, 0), mag, null, [.5, .5, 0]), sprite(c, .7, .45));
  for (const [a, b] of [[0, 1], [1, 0], [-1, 0], [0, -1], [.7, .7], [-.7, .7]]) { const sp = mesh(cone(.06, .3, 4), bas); aim(sp, [a * .16, b * .16 + .02, -.04], [a * .4, b * .4 + .02, -.12]); sp.position.set(a * .26, b * .26, -.08); mc.add(sp) }
  S.add(k.pc(mc));
  if (top) { for (let i = 0; i < 3; i++) { const r = mesh(ball(.1, 0), mag); r.add(sprite(c, .5, .65)); k.an(r, orbit(.9, 1.5, 1.1, i / 3 * TAU, .15)); body.add(k.pc(r)) }
    const lr = mesh(disc(1.25), glow(c, .9, T_LAVA(), 2), [0, .05, 0], [-P2, 0, 0]); k.an(lr, spin('z', .25)); S.add(k.pc(lr)) } };

/* Red Talons: blackened scale and crimson. Long blade claws jut forward from both forearms, a swept-back crest of blade horns
   crowns the head and a sickle blade tips the tail; ribbons in the seat's colour stream from the bracers.
   Capstone: each wing grows blade feathers of red light along its fingers, the crest gains two more blades */
SK.w_assassin = (S, u, h0, g) => { const k = kit(S, g, u, 'w_assassin'), { R, body, top } = k, [c, c2] = COL.w_assassin;
  const steel = metal('#2a0c0e', '#5a0004', .5, .55, .4), edge = glow(c, 1, null, 2.6), red = metal('#6a0a0a', c, .9, .6, .3);
  for (const s of [-1, 1]) { const h = grp([s * R.hand[0], R.hand[1] + .04, R.hand[2] - .1], [P2 - .25, 0, -s * .18]);
    h.add(mesh(cyl(.075, .085, .26, 6), red, [0, -.02, 0]));
    for (let i = 0; i < 3; i++) { const b = grp([(i - 1) * .055, .08, 0], [0, P2, (i - 1) * .12]); b.add(mesh(talon(1.05, .1, .025, -.2), steel), mesh(talon(1, .035, 0, -.2), edge, [0, .02, .016]), mesh(talon(1, .035, 0, -.2), edge, [0, .02, -.016])); h.add(b) }
    const rb = mesh(geo('wrib', () => new T.PlaneGeometry(.07, .6).translate(0, -.3, 0)), cloth(k.pcol), [s * .06, -.1, -.02], [-.6, 0, 0]); h.add(rb); k.an(rb, (o, t) => { o.rotation.x = -.9 + Math.sin(t * 4 + s) * .25; o.rotation.z = s * .2 + Math.sin(t * 3) * .1 });
    h.add(sprite(c, .8, .55, null, [0, .55, 0])); body.add(k.pc(h)) }
  const cr = grp([0, R.sk - .02, R.hd[2] - .12]); const nC = top ? 5 : 3;
  for (let i = 0; i < nC; i++) { const x = (i / (nC - 1) - .5) * (top ? .36 : .24), L = .8 - Math.abs(x) * .9, b = grp([x, 0, 0], [-1.2 + Math.abs(x) * .5, 0, -x * 1.2]); b.add(mesh(blade(L, .14, .02), red), mesh(blade(L * .95, .07), edge, [0, .02, .014]), mesh(blade(L * .95, .07), edge, [0, .02, -.014])); cr.add(b) }
  cr.add(sprite(c, .9, .6, null, [0, .2, -.25])); body.add(k.pc(cr));
  const ey = grp([0, R.hd[1] + .07, R.hd[2] + .24]); for (const s of [-1, 1]) ey.add(sprite(c, [.32, .1], 1, null, [s * .1, 0, 0])); body.add(k.pc(ey));
  const sk = grp(R.tail, [0, P2, 0]); sk.add(mesh(talon(.95, .26, .03, .35), steel, [0, -.05, 0], [0, 0, 0]), mesh(talon(.9, .06, 0, .35), edge, [-.03, -.03, .02])); sk.rotation.set(0, P2, .35); sk.add(sprite(c, .6, .45, null, [.2, .5, 0])); S.add(k.pc(sk));
  if (top) { const E = [.66, 2.28, -.34], TIPS = [[1.12, 2.92, -.5], [1.34, 2.25, -.46], [1.22, 1.52, -.4], [.88, 1.06, -.32]];
    for (const s of [-1, 1]) { const w = grp(); TIPS.forEach((tp, i) => { const a = [s * E[0], E[1], E[2]], b = [s * (E[0] + (tp[0] - E[0]) * 1.35), E[1] + (tp[1] - E[1]) * 1.35, E[2] + (tp[2] - E[2]) * 1.3 - .05], f = grp(); const L = aim(f, a, b);
        f.add(mesh(blade(L, .18), glow(c, .85, null, 2), null, [0, s * .3, 0]), mesh(blade(L * .96, .04), glow(c2, .6, null, 1.3), [0, .01, 0], [0, s * .3, 0])); w.add(f) });
      w.add(sprite(c, 1.4, .3, null, [s * 1.1, 2.2, -.45])); k.an(w, (o, t) => { o.position.y = Math.sin(t * 2 + s) * .03 }); body.add(k.pc(w)) }
    const au = sprite(c, [2.4, 3], .22, null, [0, 1.5, -.3]); body.add(k.pc(au)) } };

/* Hoard Patriarch: raw gold. A tall crown set with glowing gems, a gold gorget with hanging coins, a golden egg held glowing
   before the chest, a ring of coins circling the waist and a mantle in the seat's colour with a gold hem.
   Capstone: the hoard heaps up under the feet, a second ring of coins turns the other way, a halo of rays rises over the
   crown and the egg cracks with light */
SK.w_support = (S, u, h0, g) => { const k = kit(S, g, u, 'w_support'), { R, body, top } = k, [c, c2] = COL.w_support;
  const gold = metal('#f2b705', '#5a3a00', .45, 1, .22), gem = glow('#ff3a2a', 1, null, 2.4), gem2 = glow('#5ee0ff', 1, null, 2.2), egg = metal('#ffe9a0', c, top ? 1.4 : .9, .6, .25);
  const cr = grp([0, R.sk - .02, R.hd[2] - .04], [-.12, 0, 0]); cr.add(mesh(cyl(.21, .19, .1, 14), gold), mesh(tor(.21, .02, TAU, 20), gold, [0, .05, 0], [P2, 0, 0]));
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, h = i % 2 ? .2 : .36; cr.add(mesh(cone(.045, h, 4), gold, [Math.sin(a) * .2, .05 + h / 2, Math.cos(a) * .2], [Math.cos(a) * .18, 0, -Math.sin(a) * .18])); if (!(i % 2)) cr.add(mesh(oct(.035), i % 4 ? gem2 : gem, [Math.sin(a) * .215, .02, Math.cos(a) * .215])) }
  cr.add(sprite(c, .9, .45, null, [0, .25, 0])); body.add(k.pc(cr));
  const gz = grp([0, 1.66, .2], [.75, 0, 0]); gz.add(mesh(tor(.27, .045, TAU, 24), gold, null, [P2, 0, 0])); for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 2.2; gz.add(mesh(cyl(.05, .05, .012, 10), gold, [Math.sin(a) * .28, -.06, Math.cos(a) * .28], [P2 - .2, 0, -a * .2])) } body.add(k.pc(gz));
  const eg = grp([0, 1.2, .72]); eg.add(mesh(ball(.16, 2), egg, null, null, [1, 1.3, 1]), sprite(c, top ? 1.2 : .8, .7));
  if (top) for (let i = 0; i < 4; i++) eg.add(mesh(box(.012, .22, .012), glow('#ffffff', 1, null, 2), [Math.sin(i * 1.6) * .15, .02 + (i % 2) * .06, Math.cos(i * 1.6) * .15], [0, i * 1.6, .5 - i * .3]));
  k.an(eg, (o, t) => { o.position.y = 1.2 + Math.sin(t * 1.8) * .03; o.rotation.y = t * .6 }); body.add(k.pc(eg));
  const ring = (n, r, y, sp, ph) => { const o = grp([0, y, 0]); for (let i = 0; i < n; i++) { const a = i / n * TAU, m = mesh(cyl(.08, .08, .018, 12), gold, [Math.cos(a) * r, Math.sin(i * 1.7) * .05, Math.sin(a) * r], [P2, 0, -a + P2]); o.add(m) } o.add(sprite(c, .01, .01)); k.an(o, (q, t) => { q.rotation.y = t * sp + ph; q.rotation.z = Math.sin(t * .7 + ph) * .06 }); return o };
  S.add(k.pc(ring(14, .95, 1.0, .6, 0)));
  const mt = grp([0, 1.66, R.back - .06], [.12, 0, 0]); mt.add(mesh(geo('wmant', () => { const p = new T.PlaneGeometry(.78, 1.05, 4, 4).translate(0, -.52, 0); const a = p.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, -Math.pow(Math.abs(a.getX(i)) / .39, 2) * .12 * (1 + a.getY(i) / -1)); p.computeVertexNormals(); return p }), cloth(k.pcol)), mesh(box(.8, .04, .04), gold, [0, -1.04, 0]), mesh(box(.82, .06, .06), gold, [0, 0, 0]));
  k.an(mt, (o, t) => { o.rotation.x = .12 + Math.sin(t * 1.3) * .04 }); body.add(k.pc(mt));
  if (top) { S.add(k.pc(ring(20, 1.22, 1.45, -.4, 1)));
    const hl = grp([0, R.sk + .48, R.hd[2] - .1]); const hd = mesh(geo('wplh', () => new T.PlaneGeometry(.9, .9)), glow(c, .9, T_RAYS(), 1.8)); hl.add(hd, mesh(disc(.16), glow(c, .55, null, 1.2), [0, 0, .01]), sprite(c, 1, .5)); k.an(hd, spin('z', .4)); k.an(hl, bob(R.sk + .48, .04, 1.3)); body.add(k.pc(hl));
    const pile = grp([0, 0, 0]); pile.add(mesh(geo('wpile', () => new T.SphereGeometry(.8, 16, 6, 0, TAU, 0, P2)), gold, [0, -.02, -.05], null, [1, .16, 1]));
    for (let i = 0; i < 12; i++) { const a = i * 2.39, r = .45 + (i % 4) * .1; pile.add(mesh(cyl(.08, .08, .018, 12), gold, [Math.cos(a) * r, .1 - r * .08, Math.sin(a) * r], [.3 * Math.sin(i), a, .3 * Math.cos(i)])) }
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + .5; pile.add(mesh(oct(.06), i ? gem2 : gem, [Math.cos(a) * .6, .07, Math.sin(a) * .6])) }
    pile.add(sprite(c, 1.5, .18, null, [0, .1, 0])); S.add(k.pc(pile)) } };

/* ---------- register ---------- */
V3.ascSkin = Object.assign(V3.ascSkin || {}, Object.fromEntries(Object.entries(SK).map(([id, f]) => [id, { build: f, beat }])));
}
