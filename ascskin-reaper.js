/* Lord path looks for the Ashen Reapers (RACE: reaper). scene.js calls V3.ascSkin[path].build(S, u, h0, g) when a Lord's path
   becomes visible to the viewer: S is an empty group inside the Lord's model g, in the model's own units (feet at 0, facing +z).
   The Reaper Lord (models.js BODY.rlord) is one baked mesh with no pose rig: hood top near y 2.44, pauldrons at x +-.3 y 1.72,
   the great scythe in its right hand (-x) reaching y 3, the soul lantern in its left hand (+x, y .78). Pieces are placed round it.
     r_warden   Mausoleum Warden: a stone belfry with a bronze bell on the back, gravestone pauldrons. Capstone: a soul-fire spire
                on the belfry, taller stones, four headstones circling the feet on a ring of sanctuary light.
     r_headsman Pale Executioner: a great headsman's axe slung across the back, its blood edge over the left shoulder, a tall
                crimson executioner's peak on the hood, red eyes. Capstone: a crown of five falling blades turns over the peak,
                the axe burns.
     r_ferry    Ferryman of Souls: a spectral skiff around the robe with a prow post that hangs a lantern, ripples beneath, soul
                lights. Capstone: ghost oars row, a stern lantern, a river ring of soul water, more lights.
   Same rules as ascskin-a.js: shared geometry, materials and textures are built once and marked keep (nothing freed per Lord);
   per-Lord state lives in a WeakMap; one tick chained on V3.fxTick drives idle motion and the materialize; nothing is
   allocated per frame. V3.ascSkin[path].beat(e, v, k) is called by ascfx-reaper.js: 'pre' hides the look, 'pick' / 'top'
   (re)build it on the flash and materialize it, 'end' makes sure it is visible. */
{
const T = THREE, P2 = Math.PI / 2, TAU = Math.PI * 2, K = V3.kit;
const lin = c => new T.Color(c).convertSRGBToLinear();
const cl = x => Math.max(0, Math.min(1, x)), backOut = x => { const s = 2.2; x -= 1; return 1 + x * x * ((s + 1) * x + s) };
const keep = m => { m.userData.keep = 1; return m };
const MC = {}, GC = {}, TC = {};
const metal = (c, e = '#000000', ei = 0, m = .85, r = .35) => MC[['m', c, e, ei, m, r].join()] ??= keep(new T.MeshStandardMaterial({ color: lin(c), emissive: lin(e), emissiveIntensity: ei, metalness: m, roughness: r, envMapIntensity: 1 }));
const stone = (c, e = '#000000', ei = 0) => MC[['st', c, e, ei].join()] ??= keep(new T.MeshStandardMaterial({ color: lin(c), emissive: lin(e), emissiveIntensity: ei, roughness: .95, metalness: .02, flatShading: true }));
const glow = (c, o = 1, map = null, k = 1.6) => MC[['g', c, o, map ? map.uuid : '', k].join()] ??= keep(new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(k), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false, map }));
const cloth = (c, map = null) => MC[['c', c, map ? map.uuid : ''].join()] ??= keep(new T.MeshStandardMaterial({ color: lin(c), roughness: .85, metalness: .05, side: T.DoubleSide, map, envMapIntensity: .5 }));
const spm = (c, o = .85, map = null) => MC[['s', c, o, map ? map.uuid : ''].join()] ??= keep(new T.SpriteMaterial({ map: map || M.halo, color: lin(c).multiplyScalar(1.4), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
const geo = (k, f) => GC[k] ??= f();
const tex = (k, w, h, f) => TC[k] ??= (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.strokeStyle = q.fillStyle = '#fff'; q.lineCap = q.lineJoin = 'round'; f(q, w, h); return new T.CanvasTexture(c) })();
const mesh = (g, m, p, r, s) => { const o = new T.Mesh(g, m); if (p) o.position.set(...p); if (r) o.rotation.set(...r); if (s !== undefined) typeof s === 'number' ? o.scale.setScalar(s) : o.scale.set(...s); if (m.blending !== T.AdditiveBlending) o.castShadow = true; return o };
const sprite = (c, s, o, map, p) => { const x = new T.Sprite(spm(c, o, map)); typeof s === 'number' ? x.scale.setScalar(s) : x.scale.set(s[0], s[1], 1); if (p) x.position.set(...p); return x };
const grp = (p, r) => { const o = new T.Group(); if (p) o.position.set(...p); if (r) o.rotation.set(...r); return o };
const box = (x, y, z) => geo(`b${x},${y},${z}`, () => new T.BoxGeometry(x, y, z));
const cyl = (a, b, h, n = 8) => geo(`c${a},${b},${h},${n}`, () => new T.CylinderGeometry(a, b, h, n));
const cone = (r, h, n = 8) => geo(`k${r},${h},${n}`, () => new T.ConeGeometry(r, h, n));
const tor = (r, w, a = TAU, n = 32) => geo(`t${r},${w},${a},${n}`, () => new T.TorusGeometry(r, w, 6, n, a));
const ball = (r, d = 1) => geo(`s${r},${d}`, () => new T.IcosahedronGeometry(r, d));
const disc = r => geo(`d${r}`, () => new T.CircleGeometry(r, 40).rotateX(-P2));
const plane = (w, h, y0 = 0) => geo(`p${w},${h},${y0}`, () => new T.PlaneGeometry(w, h).translate(0, y0, 0));
const shape = (k, pts, depth = 0, bevel = 0) => geo(k, () => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); if (!depth) return new T.ShapeGeometry(s); const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: !!bevel, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1 }); g.translate(0, 0, -depth / 2); return g });
const arc = (n, a0, a1, f) => Array.from({ length: n + 1 }, (_, i) => f(a0 + (a1 - a0) * i / n));

/* textures (white, tinted by the material) */
const T_RIPPLE = () => tex('ripple', 256, 256, q => { q.translate(128, 128); q.shadowColor = '#fff'; q.shadowBlur = 8; for (let i = 0; i < 5; i++) { q.globalAlpha = 1 - i * .17; q.lineWidth = 6 - i; q.beginPath(); q.arc(0, 0, 40 + i * 20, i * .7, i * .7 + TAU * .8); q.stroke() } });
const T_RUNE = () => tex('grune', 128, 160, q => { q.shadowColor = '#fff'; q.shadowBlur = 8; q.lineWidth = 9; q.beginPath(); q.moveTo(64, 30); q.lineTo(64, 132); q.moveTo(34, 62); q.lineTo(94, 62); q.stroke(); q.lineWidth = 5; q.beginPath(); q.arc(64, 62, 22, 0, TAU); q.stroke() });
const T_SANCT = () => tex('sanct', 256, 256, q => { q.translate(128, 128); q.shadowColor = '#fff'; q.shadowBlur = 10; q.lineWidth = 7; q.beginPath(); q.arc(0, 0, 118, 0, TAU); q.stroke(); q.lineWidth = 3; q.beginPath(); q.arc(0, 0, 100, 0, TAU); q.stroke();
  for (let i = 0; i < 12; i++) { q.save(); q.rotate(i / 12 * TAU); q.lineWidth = 4; q.beginPath(); q.moveTo(0, -102); q.lineTo(0, -116); q.stroke(); if (i % 3 === 0) { q.beginPath(); q.moveTo(0, -84); q.lineTo(0, -64); q.moveTo(-8, -76); q.lineTo(8, -76); q.stroke() } q.restore() } });

/* ---------- per-Lord state and the frame tick ---------- */
const COL = { r_warden: ['#8fe0c8', '#c9b88a'], r_headsman: ['#ff4a3a', '#d8d3c5'], r_ferry: ['#5ce0b8', '#9ad8ff'] };
const ST = new WeakMap(), LIVE = new Set(); let clock = 0;
const kit = (S, g, u, path) => { const st = { g, u, path, top: topOn(u), anim: [], pcs: [], rv: null, hid: 0, mis: 0 }; ST.set(S, st); LIVE.add(S);
  return { S, top: st.top, an: (o, f) => { st.anim.push([o, f]); return o }, pc: o => { S.add(o); st.pcs.push(o); return o }, pcol: PCOL[u.o] || '#888888' } };
const seen = u => clsSeen(u.o, typeof viewer === 'function' ? viewer() : u.o);
const skinIn = g => g.children.find(o => o.name === 'ascSkin');
const mkSkin = (v, path) => { const S = new T.Group(); S.name = 'ascSkin'; V3.ascSkin[path].build(S, v.u, v.tall / v.g.scale.x, v.g); v.g.add(S); v.gear = [v.u.load?.id, isLev(v.u) && awake(), v.u.x2, path].join(); return S };
/* the materialize: each piece rises out of the ground light with a flare, a ring of soul-fire climbs the Lord, ash sparks */
const reveal = (S, k) => { const st = ST.get(S); if (!st) return; endReveal(S); const C = COL[st.path], big = k === 'top';
  const fx = st.pcs.map((o, i) => { const f = new T.Sprite(new T.SpriteMaterial({ map: M.halo, color: lin(C[i % 2]).multiplyScalar(2), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); f.position.copy(o.position); S.add(f); return f });
  const ring = new T.Mesh(tor(.62, .035, TAU, 48), new T.MeshBasicMaterial({ color: lin(C[0]).multiplyScalar(2), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); ring.rotation.x = P2; S.add(ring);
  const s0 = st.pcs.map(o => o.scale.clone()); st.pcs.forEach(o => o.scale.setScalar(.001));
  st.rv = { t: 0, d: big ? 1.6 : 1.25, fx, ring, s0, big };
  if (!K.reduce) { const w = new T.Vector3(); st.pcs.forEach((o, i) => setTimeout(() => { if (!o.parent) return; o.getWorldPosition(w); K.burst(w.x, w.y, w.z, C[i % 2], big ? 7 : 4, .5) }, (120 + i * 70) / V3.speed)) } };
const endReveal = S => { const st = ST.get(S), r = st?.rv; if (!r) return; r.fx.forEach(f => { S.remove(f); f.material.dispose() }); S.remove(r.ring); r.ring.material.dispose(); st.pcs.forEach((o, i) => o.scale.copy(r.s0[i])); st.rv = null };
const stepReveal = (S, st, dt) => { const r = st.rv; r.t += dt * V3.speed; const n = st.pcs.length, stag = Math.min(.09, .5 / Math.max(1, n));
  st.pcs.forEach((o, i) => { const q = cl((r.t - .08 - i * stag) / .45), s = q <= 0 ? .001 : backOut(q); o.scale.copy(r.s0[i]).multiplyScalar(Math.max(.001, s)); const f = r.fx[i], fq = cl((r.t - .02 - i * stag) / .55); f.material.opacity = Math.sin(fq * Math.PI) * .95; f.scale.setScalar((r.big ? 1.6 : 1.1) * (.3 + fq)) });
  const q = cl(r.t / r.d); r.ring.position.y = .1 + q * 2.6; r.ring.scale.setScalar((r.big ? 1.3 : 1.05) * (1.1 - q * .5)); r.ring.material.opacity = Math.sin(q * Math.PI) * .9;
  if (r.t >= r.d + .1) endReveal(S) };
let warned = 0;
const tick = (dt, t) => { clock = t; for (const S of LIVE) { const st = ST.get(S), g = st.g; if (S.parent !== g || !g.parent || !g.parent.parent) { if (st.rv) endReveal(S); LIVE.delete(S); continue }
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
  if (S && k === 'top' && !ST.get(S)?.top) { g.remove(S); LIVE.delete(S); S = null }
  if (!S) S = mkSkin(v, e.path); S.visible = true; const st = ST.get(S); if (st) st.hid = 0; reveal(S, k);
  if (!K.reduce) { const p = v.root.position, C = COL[e.path]; K.shock(p.x, p.y, p.z, C[0], k === 'top' ? 3.2 : 2.4, 600); K.pillar(p.x, p.y, p.z, C[1], v.tall * 2.4, 700) } };

/* small idle motions */
const spin = (ax, sp) => (o, t) => { o.rotation[ax] = t * sp };
const bob = (y0, a, sp, ph = 0) => (o, t) => { o.position.y = y0 + Math.sin(t * sp + ph) * a };
const orbit = (r, y0, sp, ph, a = .06) => (o, t) => { const q = t * sp + ph; o.position.set(Math.cos(q) * r, y0 + Math.sin(q * 2.3) * a, Math.sin(q) * r) };
const flicker = (s0, sp = 9, ph = 0) => (x, t) => x.scale.set(s0 * (.85 + .15 * Math.sin(t * sp + ph)), s0 * (1 + .25 * Math.sin(t * sp * 1.3 + ph * 2)), 1);
const flame = (k, c, c2, s, p) => { const g = grp(p), a = sprite(c, [s * .8, s * 1.3], .9), b = sprite(c2, [s * .45, s * .8], .95); a.position.y = s * .35; b.position.y = s * .25; g.add(a, b); k.an(a, flicker(s * .8, 11, p[0] * 9)); k.an(b, flicker(s * .45, 15, p[2] * 7)); return g };
const wisp = (k, c, c2, f) => { const w = grp(); w.add(sprite(c, .3, .95), sprite(c2, .6, .45)); k.an(w, f); return w };
/* a bronze bell (lathe), mouth down, hanging from y 0 */
const bellG = () => geo('rbell', () => new T.LatheGeometry([[0, 0], [.05, -.005], [.1, -.03], [.13, -.1], [.15, -.2], [.19, -.29], [.2, -.31], [.18, -.31]].map(([x, y]) => new T.Vector2(x, y)), 18));
/* a headstone with a round top, standing on y 0 */
const stoneG = (w, h, d) => geo(`rstone${w},${h},${d}`, () => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 1, curveSegments: 8 }); g.translate(0, 0, -d / 2); return g });
const headstone = (k, s, c, p, r) => { const o = grp(p, r); o.add(mesh(stoneG(.26, .4, .07), stone('#4a5056')), mesh(plane(.17, .22), glow(c, .95, T_RUNE(), 2), [0, .2, .05]), mesh(box(.3, .05, .1), stone('#4a4f55'), [0, .02, 0])); o.scale.setScalar(s); return o };

const SK = {};
/* Mausoleum Warden: grave slate and verdigris bronze. A pointed stone belfry rides the back with a bronze bell that swings over
   the hood, two seat-coloured drapes hang from its eaves, gravestones stand on both pauldrons. Capstone: a soul-fire spire on
   the belfry, the stones grow, four headstones circle the feet on a ring of sanctuary light */
SK.r_warden = (S, u, h0, g) => { const k = kit(S, g, u, 'r_warden'), { top } = k, [c, c2] = COL.r_warden;
  const sl = stone('#3a4046'), sl2 = stone('#262a2f'), brz = metal('#6f8f7a', '#1f6a58', .5, .9, .35), gold = metal('#c9b88a', '#3a3010', .25, .9, .3);
  const bf = grp([0, 0, -.44]);
  for (const s of [-1, 1]) bf.add(mesh(box(.12, 1.25, .14), sl, [s * .34, 2.0, 0]), mesh(box(.17, .1, .19), sl2, [s * .34, 1.42, 0]), mesh(box(.17, .08, .19), sl2, [s * .34, 2.62, 0]));
  bf.add(mesh(box(.86, .1, .22), sl2, [0, 2.7, 0]), mesh(shape('rgable', [[-.48, 0], [.48, 0], [0, .48]], .24, .01), sl, [0, 2.75, 0]), mesh(shape('rgableg', [[-.3, .03], [.3, .03], [0, .33]]), glow(c, .85, null, 2.2), [0, 2.75, .126]), mesh(shape('rgableg', [[-.3, .03], [.3, .03], [0, .33]]), glow(c, .85, null, 2.2), [0, 2.75, -.126]), mesh(tor(.5, .018, Math.PI, 20), metal('#6f8f7a', c, .6, .9, .35), [0, 2.75, 0], null, [1, .98, 1]));
  bf.add(mesh(cone(.035, .16, 4), gold, [0, 3.3, 0]));
  const bl = grp([0, 2.65, 0]); bl.add(mesh(cyl(.012, .012, .08, 4), gold, [0, -.04, 0]), mesh(bellG(), brz, [0, -.06, 0]), mesh(ball(.035, 0), gold, [0, -.34, 0]), sprite(c, .55, top ? .7 : .4, null, [0, -.3, 0]));
  k.an(bl, (o, t) => { o.rotation.z = Math.sin(t * 1.3) * .22; o.rotation.x = Math.sin(t * .9) * .06 }); bf.add(bl);
  for (const s of [-1, 1]) { const d = mesh(plane(.16, .7, -.35), cloth(k.pcol), [s * .34, 2.58, .1]); bf.add(d); k.an(d, (o, t) => { o.rotation.x = .08 + Math.sin(t * 1.5 + s) * .05 }) }
  if (top) { bf.add(mesh(cyl(.03, .07, .3, 6), sl2, [0, 3.28, 0]), flame(k, c, '#e8fff6', .42, [0, 3.4, 0]), sprite(c, 1.4, .45, null, [0, 3.5, 0])) }
  k.pc(bf);
  for (const s of [-1, 1]) k.pc(headstone(k, top ? 1.25 : 1, c, [s * .4, 1.8, -.04], [0, s * .25, -s * .28]));
  if (top) { const ring = grp([0, .04, 0]); ring.add(mesh(disc(1.15), glow(c, .85, T_SANCT(), 2))); k.an(ring, spin('y', .25)); k.pc(ring);
    const orb = grp(); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4, hs = headstone(k, 1.2, c, [Math.cos(a) * .98, 0, Math.sin(a) * .92], [0, -a + P2, 0]); orb.add(hs) } k.an(orb, spin('y', -.3)); k.pc(orb) } };

/* Pale Executioner: bone, iron and blood. A great headsman's axe slung across the back, the haft bound in the seat's colour,
   the bearded head over the left shoulder with a glowing blood edge. A tall crimson peak rises from the hood, red eyes burn.
   Capstone: a crown of five falling blades turns over the peak, the axe edge burns */
SK.r_headsman = (S, u, h0, g) => { const k = kit(S, g, u, 'r_headsman'), { top } = k, [c, c2] = COL.r_headsman;
  const iron = metal('#4a5156', '#000000', 0, 1, .3), dark = metal('#2a221c', '#000000', 0, .2, .7), crim = cloth('#3a0606'), edge = glow(c, 1, null, 2.4);
  const AX = shape('raxe', [[0, -.12], [.18, -.2], [.42, -.36], [.5, -.12], [.52, .1], [.46, .32], [.2, .2], [0, .14]], .04, .01), AXE = shape('raxee', [...arc(10, -.75, .64, a => [.3 + Math.cos(a) * .24, Math.sin(a) * .5]), ...arc(10, .64, -.75, a => [.3 + Math.cos(a) * .17, Math.sin(a) * .4])]);
  const ax = grp([.06, 1.62, -.4], [0, 0, -.62]); ax.add(mesh(cyl(.028, .032, 2.1, 6), dark, [0, 0, 0]), mesh(cone(.05, .14, 5), iron, [0, -1.1, 0], [Math.PI, 0, 0]));
  for (const y of [-.6, -.45, .55]) ax.add(mesh(cyl(.036, .036, .08, 6), cloth(k.pcol), [0, y, 0]));
  const hd = grp([0, .9, 0]); hd.add(mesh(AX, iron, null, null, [1.25, 1.25, 1]), mesh(AXE, edge, [.06, -.02, .028], null, [1.25, 1.25, 1]), mesh(AXE, edge, [.06, -.02, -.028], null, [1.25, 1.25, 1]), mesh(cyl(.04, .04, .14, 6), iron, [0, -.02, 0], [P2, 0, 0]));
  ax.add(hd, sprite(c, .9, top ? .6 : .35, null, [.4, .9, 0]));
  if (top) { ax.add(flame(k, c, '#ffd0a0', .4, [.55, .95, .05]), flame(k, c, '#ffd0a0', .32, [.5, .6, .05])) }
  k.pc(ax);
  const pk = grp([0, 2.26, -.06], [-.18, 0, 0]); pk.add(mesh(cyl(.1, .17, .4, 7), crim, [0, .2, 0]), mesh(tor(.17, .022, TAU, 20), glow(c, 1, null, 2.4), [0, .02, 0], [P2, 0, 0]));
  const pk2 = grp([0, .4, 0], [-.45, 0, 0]); pk2.add(mesh(cone(.1, .5, 7), crim, [0, .25, 0]), mesh(cyl(.006, .006, .48, 3), glow(c, .9, null, 2.2), [0, .22, .07], [.18, 0, 0])); pk.add(pk2); k.pc(pk);
  for (const s of [-1, 1]) k.pc(sprite(c, .16, 1, null, [s * .056, 1.98, .2]));
  k.pc(mesh(shape('rtab', [[-.13, 0], [.13, 0], [.1, -.5], [0, -.58], [-.1, -.5]]), crim, [0, 1.24, .31], [-.17, 0, 0]));
  if (top) { const cr = grp([0, 2.6, -.12]); const BL = shape('rfall', [[-.045, .16], [.045, .16], [.045, -.06], [-.045, -.025]], .012);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, b = grp([Math.cos(a) * .4, 0, Math.sin(a) * .4], [0, -a + P2, 0]); b.add(mesh(BL, iron, null, null, 2), mesh(box(.2, .045, .035), edge, [0, -.085, 0], [0, 0, -.37]), mesh(cyl(.012, .012, .2, 4), iron, [0, .36, 0])); cr.add(b) }
    cr.add(mesh(tor(.4, .014, TAU, 40), edge, null, [P2, 0, 0]), sprite(c, 1.2, .45)); k.an(cr, (o, t) => { o.rotation.y = t * .7; o.position.y = 2.6 + Math.sin(t * 1.6) * .03 }); k.pc(cr) } };

/* Ferryman of Souls: drift-wood and soul-fire. A spectral skiff hangs round the robe with a soul-green waterline, a curled prow
   post hangs a lantern and a seat-coloured pennant, ripples turn under the keel, three soul lights drift. Capstone: ghost oars
   row on both sides, a stern lantern, a river ring of soul water and six lights */
SK.r_ferry = (S, u, h0, g) => { const k = kit(S, g, u, 'r_ferry'), { top } = k, [c, c2] = COL.r_ferry;
  const wood = metal('#5a4232', '#000000', 0, .1, .8), wood2 = metal('#2a211a', '#000000', 0, .1, .85), iron = metal('#4a5052', '#000000', 0, .9, .4);
  const hullG = geo('rhull', () => new T.SphereGeometry(1, 18, 6, 0, TAU, P2, P2 * .78)), sk = grp([0, .58, 0], null); sk.scale.set(1.15, 1.1, 1.08);
  sk.add(mesh(hullG, wood, null, null, [.64, .42, 1.0]), mesh(hullG, glow('#1fbf8a', .3, null, 1), null, null, [.6, .38, .96]), mesh(tor(1, .045, TAU, 40), glow('#22d39a', 1, null, 1.3), [0, 0, 0], [P2, 0, 0], [.64, 1, 1]), mesh(tor(1, .028, TAU, 40), wood2, [0, .02, 0], [P2, 0, 0], [.66, 1.02, 1]));
  for (const z of [-.45, .45]) sk.add(mesh(box(1.08, .04, .12), wood2, [0, -.08, z]));
  /* the prow post curls forward and hangs a lantern; a pennant in the seat's colour */
  const pw = grp([0, 0, .98]); const curl = [[0, 0], [.03, .6], [.1, 1.1], [.24, 1.4], [.42, 1.44], [.5, 1.32]];
  curl.slice(1).forEach(([z1, y1], i) => { const [z0, y0] = curl[i], L = Math.hypot(z1 - z0, y1 - y0); pw.add(mesh(cyl(.035, .04, L + .02, 6), wood, [0, (y0 + y1) / 2, (z0 + z1) / 2], [Math.atan2(z1 - z0, y1 - y0), 0, 0])) });
  const ln = grp([0, 1.24, .5]); ln.add(mesh(cyl(.006, .006, .12, 3), iron, [0, -.06, 0]), mesh(cone(.07, .08, 6), iron, [0, -.14, 0]), mesh(cyl(.07, .06, .16, 6), glow(c, .95, null, 2.6), [0, -.26, 0]), mesh(cyl(.07, .07, .02, 6), iron, [0, -.35, 0]), sprite(c, 1, .9, null, [0, -.26, 0]));
  k.an(ln, (o, t) => { o.rotation.x = Math.sin(t * 1.7) * .15; o.rotation.z = Math.sin(t * 1.2) * .1 }); pw.add(ln);
  const pf = mesh(shape('rpen', [[0, 0], [0, -.2], [-.42, -.1]]), cloth(k.pcol), [0, 1.05, .1], [0, P2, 0]); pw.add(pf); k.an(pf, (o, t) => { o.rotation.y = P2 + Math.sin(t * 2.4) * .3 });
  sk.add(pw); sk.add(mesh(cyl(.03, .04, .5, 6), wood, [0, .15, -.98], [-.3, 0, 0]));
  k.an(sk, (o, t) => { o.position.y = .58 + Math.sin(t * 1.1) * .03; o.rotation.z = Math.sin(t * .9) * .035; o.rotation.x = Math.sin(t * .7) * .02 }); k.pc(sk);
  const rp = grp([0, .05, 0]); rp.add(mesh(disc(1.0), glow('#22d39a', .6, T_RIPPLE(), 1.2), null, null, [.85, 1, 1.15])); k.an(rp, spin('y', -.5)); k.pc(rp);
  const nw = top ? 6 : 3; for (let i = 0; i < nw; i++) k.pc(wisp(k, i % 2 ? c2 : c, c, orbit(.85 + (i % 2) * .2, 1.3 + (i % 3) * .35, .7 + (i % 2) * .3, i / nw * TAU, .12)));
  if (top) { for (const s of [-1, 1]) { const oar = grp([s * .72, .72, .05]); oar.add(mesh(cyl(.018, .022, 1.5, 5), wood, [0, -.55, 0]), mesh(box(.02, .34, .14), glow(c, .7, null, 1.8), [0, -1.25, 0]), mesh(box(.012, .3, .1), wood2, [0, -1.25, 0]));
      k.an(oar, (o, t) => { const q = t * 1.8; o.rotation.set(Math.sin(q) * .5, 0, s * (.75 + Math.cos(q) * .15)) }); k.pc(oar) }
    const sl = grp([0, 1.15, -1.1]); sl.add(mesh(cyl(.05, .045, .12, 6), glow(c2, .9, null, 2.2)), mesh(cone(.06, .07, 6), iron, [0, .09, 0]), sprite(c2, .6, .8)); k.an(sl, bob(1.15, .04, 1.6)); k.pc(sl);
    const rv = grp([0, .06, 0]); rv.add(mesh(tor(1.35, .04, TAU, 64), glow('#22d39a', .9, null, 1.2), null, [P2, 0, 0]), mesh(tor(1.2, .016, TAU, 64), glow('#3a9adf', .7, null, 1.2), null, [P2, 0, 0]), mesh(disc(1.3), glow('#22d39a', .4, T_RIPPLE(), 1.1))); k.an(rv, spin('y', .6)); k.pc(rv) } };

/* ---------- register ---------- */
V3.ascSkin = Object.assign(V3.ascSkin || {}, Object.fromEntries(Object.entries(SK).map(([id, f]) => [id, { build: f, beat }])));
}
