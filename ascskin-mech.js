/* Lord path looks, Kilnforged (race: mech). scene.js calls V3.ascSkin[path].build(S, u, h0, g) when a Lord's path becomes visible
   to the viewer: S is an empty group inside the Kiln-Warden's model g, in the model's own units (feet at 0, facing +z).
   The Kiln-Warden is one baked mesh with no pose rig (models.js, RACE: mech), so pieces sit straight on S at fixed anchors (KW).
   - k_siege Foundry Breaker: wide and front-heavy. A hydraulic battering ram on the cannon arm, a riveted tower shield on the claw,
     spiked siege pauldrons. Capstone: the ram head and shield slits burn white-hot and the stacks breathe fire.
   - k_assassin Boiler Executioner: long and lean. A rail rifle over the right shoulder, longer than the Lord, with red coils, a dorsal
     fan of red-hot radiator fins, a cyclops lens and turbine rings on the legs. Capstone: Meltdown, the chest furnace goes white,
     the coils and the muzzle charge, two more fins.
   - k_support Master Boilermaker: round. A great brass cog turning behind the back with a cyan core, gauges on the shoulders, a hex
     shield on the claw. Capstone: a second cog counter-turns, three small turrets orbit him and a faint dome closes over him.
   Seat colour is worn as hazard stripes, pennants and spokes. Shared geometry and materials are built once and marked keep; nothing
   is freed per Lord and nothing is allocated per frame.
   V3.ascSkin[path].beat(e, v, k) is called by ascfx-mech.js: 'pre' hides the look, 'pick' / 'top' (re)build it on the crown flash and
   play the materialize (pieces pop in with a flare each, a ring climbs the Lord), 'end' makes sure it is visible. One tick, chained on
   V3.fxTick, drives idle motion and reveals. */
{
const T = THREE, P2 = Math.PI / 2, TAU = Math.PI * 2, K = V3.kit;
const lin = c => new T.Color(c).convertSRGBToLinear();
const cl = x => Math.max(0, Math.min(1, x)), backOut = x => { const s = 2.2; x -= 1; return 1 + x * x * ((s + 1) * x + s) };
const keep = m => { m.userData.keep = 1; return m };
const MC = {}, GC = {}, TC = {};
const metal = (c, e = '#000000', ei = 0, m = .85, r = .4) => MC[['m', c, e, ei, m, r].join()] ??= keep(new T.MeshStandardMaterial({ color: lin(c), emissive: lin(e), emissiveIntensity: ei, metalness: m, roughness: r, envMapIntensity: 1 }));
const glow = (c, o = 1, map = null, k = 1.6) => MC[['g', c, o, map ? map.uuid : '', k].join()] ??= keep(new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(k), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false, map }));
const paint = (c, map = null) => MC[['p', c, map ? map.uuid : ''].join()] ??= keep(new T.MeshStandardMaterial({ color: lin(c), roughness: .6, metalness: .3, side: T.DoubleSide, map, envMapIntensity: .6 }));
const spm = (c, o = .85, map = null) => MC[['s', c, o, map ? map.uuid : ''].join()] ??= keep(new T.SpriteMaterial({ map: map || M.halo, color: lin(c).multiplyScalar(1.4), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
const geo = (k, f) => GC[k] ??= f();
const tex = (k, w, h, f) => TC[k] ??= (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.strokeStyle = q.fillStyle = '#fff'; q.lineCap = q.lineJoin = 'round'; f(q, w, h); return new T.CanvasTexture(c) })();
const mesh = (g, m, p, r, s) => { const o = new T.Mesh(g, m); if (p) o.position.set(...p); if (r) o.rotation.set(...r); if (s !== undefined) typeof s === 'number' ? o.scale.setScalar(s) : o.scale.set(...s); if (m.blending !== T.AdditiveBlending) o.castShadow = true; return o };
const sprite = (c, s, o, map, p) => { const x = new T.Sprite(spm(c, o, map)); typeof s === 'number' ? x.scale.setScalar(s) : x.scale.set(s[0], s[1], 1); if (p) x.position.set(...p); return x };
const grp = (p, r) => { const o = new T.Group(); if (p) o.position.set(...p); if (r) o.rotation.set(...r); return o };
const box = (x, y, z) => geo(`b${x},${y},${z}`, () => new T.BoxGeometry(x, y, z));
const cyl = (a, b, h, n = 10) => geo(`c${a},${b},${h},${n}`, () => new T.CylinderGeometry(a, b, h, n));
const cone = (r, h, n = 8) => geo(`k${r},${h},${n}`, () => new T.ConeGeometry(r, h, n));
const tor = (r, w, a = TAU, n = 32) => geo(`t${r},${w},${a},${n}`, () => new T.TorusGeometry(r, w, 6, n, a));
const ball = (r, d = 1) => geo(`s${r},${d}`, () => new T.IcosahedronGeometry(r, d));
const disc = (r, n = 40) => geo(`d${r},${n}`, () => new T.CircleGeometry(r, n));
const plane = (w, h) => geo(`p${w},${h}`, () => new T.PlaneGeometry(w, h));
const shape = (k, pts, depth = 0) => geo(k, () => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); if (!depth) return new T.ShapeGeometry(s); const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: false }); g.translate(0, 0, -depth / 2); return g });
const DOMEG = () => geo('dome', () => new T.SphereGeometry(1, 28, 12, 0, TAU, 0, P2));
/* a toothed cog in the xy plane (extruded), r outer radius, n teeth */
const cogG = (r, n, d, hole = .55) => geo(`cog${r},${n},${d},${hole}`, () => { const s = new T.Shape(), t = r * .16;
  for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * TAU, rr = (i % 4 < 2) ? r : r - t; i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr) } s.closePath();
  const h = new T.Path(); h.absarc(0, 0, r * hole, 0, TAU, true); s.holes.push(h); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 24 }); g.translate(0, 0, -d / 2); return g });

/* hazard stripes (white and clear, tinted by the seat colour) */
const T_HAZ = () => tex('haz', 128, 32, q => { q.fillStyle = '#fff'; for (let x = -32; x < 160; x += 32) { q.beginPath(); q.moveTo(x, 32); q.lineTo(x + 16, 32); q.lineTo(x + 32, 0); q.lineTo(x + 16, 0); q.closePath(); q.fill() } });
const T_GAUGE = () => tex('gauge', 128, 128, q => { q.translate(64, 64); q.shadowColor = '#fff'; q.shadowBlur = 5; q.lineWidth = 6; q.beginPath(); q.arc(0, 0, 58, 0, 7); q.stroke();
  for (let i = 0; i <= 10; i++) { const a = Math.PI * .75 + i / 10 * Math.PI * 1.5; q.lineWidth = i % 5 ? 3 : 6; q.beginPath(); q.moveTo(Math.cos(a) * 50, Math.sin(a) * 50); q.lineTo(Math.cos(a) * (i % 5 ? 40 : 34), Math.sin(a) * (i % 5 ? 40 : 34)); q.stroke() } });

/* the Kiln-Warden (models.js klord): where things sit, model units */
const KW = { shx: .5, shy: 1.62, head: 1.98, hz: .06, top: 2.2, stack: 2.45, back: -.3, chest: 1.36, chz: .29, armR: [.62, 1.0, .28], claw: [-.62, .94, .12], leg: .24 };
const COL = { k_siege: ['#ff6a13', '#ffb347'], k_assassin: ['#ff3a2a', '#ffd0a0'], k_support: ['#7fd8ff', '#c9983c'] };
const IRON = () => metal('#2a2c30', '#000000', 0, .8, .45), IRON2 = () => metal('#3a3d43', '#000000', 0, .8, .4), BRASS = () => metal('#b08a40', '#2a1800', .25, 1, .3);

/* ---------- per-Lord state and the frame tick ---------- */
const ST = new WeakMap(), LIVE = new Set(); let clock = 0;
const kit = (S, g, u, path) => { const st = { g, u, path, top: topOn(u), anim: [], pcs: [], rv: null, hid: 0, mis: 0 }; ST.set(S, st); LIVE.add(S);
  return { S, top: st.top, an: (o, f) => { st.anim.push([o, f]); return o }, pc: o => { st.pcs.push(o); S.add(o); return o }, pcol: PCOL[u.o] || '#888888' } };
const seen = u => clsSeen(u.o, typeof viewer === 'function' ? viewer() : u.o);
const skinIn = g => g.children.find(o => o.name === 'ascSkin');
const mkSkin = (v, path) => { const S = new T.Group(); S.name = 'ascSkin'; V3.ascSkin[path].build(S, v.u, v.tall / v.g.scale.x, v.g); v.g.add(S); v.gear = [v.u.load?.id, isLev(v.u) && awake(), v.u.x2, path].join(); return S };
const reveal = (S, k) => { const st = ST.get(S); if (!st) return; endReveal(S); const C = COL[st.path], big = k === 'top';
  const fx = st.pcs.map((o, i) => { const f = new T.Sprite(new T.SpriteMaterial({ map: M.halo, color: lin(C[i % 2]).multiplyScalar(2), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); f.position.copy(o.position); o.parent.add(f); return f });
  const ring = new T.Mesh(tor(.7, .04, TAU, 48), new T.MeshBasicMaterial({ color: lin(C[0]).multiplyScalar(2), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); ring.rotation.x = P2; S.add(ring);
  const s0 = st.pcs.map(o => o.scale.clone()); st.pcs.forEach(o => o.scale.setScalar(.001));
  st.rv = { t: 0, d: big ? 1.6 : 1.25, fx, ring, s0, big };
  if (!K.reduce) { const w = new T.Vector3(); st.pcs.forEach((o, i) => setTimeout(() => { if (!o.parent) return; o.getWorldPosition(w); K.burst(w.x, w.y, w.z, C[i % 2], big ? 7 : 4, .5) }, (120 + i * 80) / V3.speed)) } };
const endReveal = S => { const st = ST.get(S), r = st?.rv; if (!r) return; r.fx.forEach(f => { f.parent?.remove(f); f.material.dispose() }); S.remove(r.ring); r.ring.material.dispose(); st.pcs.forEach((o, i) => o.scale.copy(r.s0[i])); st.rv = null };
const stepReveal = (S, st, dt) => { const r = st.rv; r.t += dt * V3.speed; const n = st.pcs.length, stag = Math.min(.12, .6 / Math.max(1, n));
  st.pcs.forEach((o, i) => { const q = cl((r.t - .08 - i * stag) / .45), s = q <= 0 ? .001 : backOut(q); o.scale.copy(r.s0[i]).multiplyScalar(Math.max(.001, s)); const f = r.fx[i], fq = cl((r.t - .02 - i * stag) / .55); f.material.opacity = Math.sin(fq * Math.PI) * .95; f.scale.setScalar((r.big ? 1.7 : 1.2) * (.3 + fq)) });
  const q = cl(r.t / r.d); r.ring.position.y = .1 + q * (KW.stack + .1); r.ring.scale.setScalar((r.big ? 1.3 : 1) * (1.1 - q * .5)); r.ring.material.opacity = Math.sin(q * Math.PI) * .9;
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

/* ---------- small reusable builders ---------- */
const flicker = (s0, sp = 9, ph = 0) => (x, t) => x.scale.set(s0 * (.85 + .15 * Math.sin(t * sp + ph)), s0 * (1 + .25 * Math.sin(t * sp * 1.3 + ph * 2)), 1);
const pulse = (s0, a, sp, ph = 0) => (o, t) => o.scale.setScalar(s0 * (1 + a * Math.sin(t * sp + ph)));
const spin = (ax, sp) => (o, t) => { o.rotation[ax] = t * sp };
const flame = (k, c, c2, s, p) => { const g = grp(p), a = sprite(c, [s * .8, s * 1.3], .9), b = sprite(c2, [s * .45, s * .8], .95); a.position.y = s * .45; b.position.y = s * .3; g.add(a, b); k.an(a, flicker(s * .8, 11, p[0] * 9)); k.an(b, flicker(s * .45, 15, p[2] * 7)); return g };
/* a steel stripe band in seat colour hazard */
const haz = (k, w, h, p, r) => mesh(plane(w, h), paint(k.pcol, T_HAZ()), p, r);

const SK = {};
/* Foundry Breaker: siege iron and forge orange. Wide and front-heavy: the cannon arm wears a hydraulic battering ram, the claw a tower
   shield, the shoulders spiked siege plates. Capstone: the ram head and shield slits burn white-hot and every stack breathes fire */
SK.k_siege = (S, u, h0, g) => { const k = kit(S, g, u, 'k_siege'), { top } = k, [c, c2] = COL.k_siege, I = IRON(), I2 = IRON2(), B = BRASS(), hot = glow(top ? '#fff0c0' : c, 1, null, top ? 2.6 : 2.2);
  /* the ram: a sleeve on the cannon arm, two pistons, a heavy toothed head */
  const [ax, ay, az] = KW.armR, ram = grp([ax + .02, ay + .02, az]);
  ram.add(mesh(box(.3, .3, .66), I2, [0, 0, .22]), haz(k, .62, .1, [.131, .06, .22], [0, P2, 0]), haz(k, .62, .1, [-.131, .06, .22], [0, -P2, 0]), mesh(box(.3, .05, .3), B, [0, .14, .04]), mesh(box(.3, .05, .3), B, [0, .14, .4]));
  for (const s of [-1, 1]) ram.add(mesh(cyl(.035, .035, .5, 8), metal('#c0c8cc', '#000000', 0, 1, .25), [s * .1, -.16, .45], [P2, 0, 0]), mesh(cyl(.055, .055, .2, 8), I, [s * .1, -.16, .25], [P2, 0, 0]));
  const head = grp([0, 0, .82], null); head.scale.setScalar(1.35); head.add(mesh(cyl(.25, .2, .22, 8), I, null, [P2, 0, 0]), mesh(cogG(.3, 8, .1, .3), B, [0, 0, .06]), mesh(cyl(.13, .1, .14, 8), hot, [0, 0, .16], [P2, 0, 0]), sprite(c, top ? 1.1 : .6, top ? .8 : .45, null, [0, 0, .24]));
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4; head.add(mesh(cone(.06, .2, 4), I2, [Math.cos(a) * .2, Math.sin(a) * .2, .2], [P2, 0, 0])) }
  if (top) k.an(head, (o, t) => o.position.z = .82 + Math.max(0, Math.sin(t * 2.2)) ** 8 * .14);
  ram.add(head); k.pc(ram);
  /* the tower shield on the claw: an iron slab, brass rim, three furnace slits, a seat-colour chevron band */
  const [cx, cy, cz] = KW.claw, sh = grp([cx - .08, cy + .18, cz + .26], [0, -.3, 0]);
  sh.add(mesh(box(.5, .9, .07), I), mesh(box(.56, .06, .09), B, [0, .45, 0]), mesh(box(.56, .06, .09), B, [0, -.45, 0]), mesh(box(.06, .9, .09), B, [.27, 0, 0]), mesh(box(.06, .9, .09), B, [-.27, 0, 0]), haz(k, .46, .12, [0, -.3, .037]));
  for (let i = 0; i < 3; i++) sh.add(mesh(box(.32, .035, .02), hot, [0, .25 - i * .12, .04]));
  if (top) for (const [x, y] of [[-.2, .4], [.2, .4], [-.2, -.4], [.2, -.4]]) sh.add(mesh(cone(.04, .16, 4), I2, [x, y, .08], [P2, 0, 0]));
  k.pc(sh);
  /* siege pauldrons: stepped iron slabs that widen the shoulders, three spikes each */
  for (const s of [-1, 1]) { const p = grp([s * (KW.shx + .1), KW.shy + .1, 0], [0, 0, -s * .32]); p.add(mesh(box(.46, .1, .5), I), mesh(box(.4, .08, .44), I2, [0, .08, 0]), mesh(box(.48, .03, .52), B, [0, -.05, 0]), haz(k, .44, .08, [0, -.02, .262]));
    for (let i = -1; i <= 1; i++) p.add(mesh(cone(.05, .24, 4), metal('#c0c8cc', '#000000', 0, 1, .3), [s * .08, .22, i * .15]));
    k.pc(p) }
  if (top) { for (const s of [-1, 1]) k.pc(flame(k, c, c2, 1.25, [s * .34, KW.stack, -.29]));
    const crest = grp([0, KW.stack - .25, -.32]); crest.add(mesh(box(.42, .14, .12), I), ...[-.15, 0, .15].map(x => mesh(box(.08, .1, .12), I2, [x, .12, 0])), mesh(box(.36, .04, .02), hot, [0, 0, .065])); k.pc(crest) } };

/* Boiler Executioner: gunmetal and arc red. Long and lean: a rail rifle longer than the Lord over the right shoulder, a dorsal fan of
   red-hot radiator fins, a cyclops lens, turbine rings round the legs. Capstone: Meltdown, the chest furnace burns white, the coils and
   muzzle charge, the fan grows two fins */
SK.k_assassin = (S, u, h0, g) => { const k = kit(S, g, u, 'k_assassin'), { top } = k, [c, c2] = COL.k_assassin, I = IRON(), gm = metal('#4a4f58', '#000000', 0, 1, .22), red = glow(c, 1, null, 1.6);
  /* rail rifle slung across the back, muzzle high over the right shoulder: two rails, coil rings, a power cell, a muzzle glow */
  const sl = grp([.12, KW.chest + .2, KW.back - .2], [0, 0, -.78]), rf = grp(null, [-P2, 0, 0]), L = 2.5, redD = glow(c, 1, null, 1.2); sl.add(rf);
  rf.add(mesh(box(.08, .08, L), gm, [0, .07, .2]), mesh(box(.08, .08, L), gm, [0, -.07, .2]), mesh(box(.025, .025, L * .95), redD, [0, 0, .2]), mesh(box(.18, .22, .42), I, [0, 0, -.72]), mesh(cyl(.075, .075, .34, 10), metal('#2a1010', c, .9, .6, .3), [0, 0, -.72], [0, 0, P2]));
  rf.add(haz(k, .38, .09, [.092, -.06, -.72], [0, P2, 0]), haz(k, .38, .09, [-.092, -.06, -.72], [0, -P2, 0]));
  const coils = []; for (let i = 0; i < (top ? 6 : 4); i++) { const r = mesh(tor(.12, .024, TAU, 16), top ? glow('#ffb080', 1, null, 1.6) : redD, [0, 0, -.3 + i * .27]); rf.add(r); coils.push(r) }
  const mz = sprite(c, top ? .9 : .45, top ? .9 : .6, null, [0, 0, .2 + L / 2 + .06]); rf.add(mz); k.an(mz, pulse(top ? .9 : .45, .25, top ? 9 : 4));
  if (top) coils.forEach((r, i) => k.an(r, pulse(1, .15, 8, i * .9)));
  k.pc(sl);
  /* the executioner's cleaver on the claw: a broad iron blade held low and forward, a red-hot edge, seat-colour band at the spine */
  const [cx, cy, cz] = KW.claw, CLV = shape('kclv', [[-.07, 0], [.07, 0], [.1, .16], [.22, 1.0], [.04, 1.18], [-.12, 1.02], [-.1, .16]], .04), CLE = shape('kcle', [[.13, .18], [.18, .2], [.26, 1.0], [.08, 1.2], [.04, 1.16], [.2, 1.0]]);
  const cv = grp([cx - .04, cy - .02, cz + .08], [.25, 0, .5]); cv.scale.setScalar(1.15); cv.add(mesh(cyl(.035, .035, .24, 6), gm, [0, -.1, 0]), mesh(box(.26, .05, .08), metal('#2a1010', c, .5, .6, .3), [0, .02, 0]), mesh(CLV, metal('#3a2a2a', c, top ? .55 : .3, .9, .3), [0, .02, 0]), mesh(CLE, glow(top ? '#ffd0a0' : c, 1, null, 1.8), [0, .02, .022]), mesh(CLE, glow(c, 1, null, 1.8), [0, .02, -.022]), haz(k, .1, .6, [-.06, .55, .022], [0, 0, .06]));
  if (top) cv.add(sprite(c, [.5, 1.2], .5, null, [.1, .65, 0]));
  k.pc(cv);
  /* capstone: radiator fins flare from the shoulders */
  if (top) { const FIN = shape('kfin', [[-.05, 0], [.05, 0], [.02, .5], [0, .56], [-.02, .5]], .02);
    for (const s2 of [-1, 1]) { const fan = grp([s2 * .3, KW.shy + .02, KW.back - .02]); for (let i = 0; i < 3; i++) { const f = grp(null, [-.2, 0, -s2 * (.35 + i * .35)]); f.add(mesh(FIN, gm), mesh(FIN, glow(i % 2 ? '#ffd0a0' : c, .85, null, 1.6), [0, 0, .012], null, [.5, .96, 1])); fan.add(f) } k.pc(fan) } }
  /* cyclops lens over the visor */
  const ey = grp([0, KW.head, KW.hz + .17]); ey.add(mesh(cyl(.07, .07, .05, 12), gm, null, [P2, 0, 0]), mesh(disc(.05, 16), red, [0, 0, .027]), sprite(c, .5, .9)); k.an(ey.children[2], pulse(.45, .3, 5)); k.pc(ey);
  /* turbine rings on the legs */
  for (const s of [-1, 1]) { const tb = grp([s * KW.leg, .48, .02]); const r = mesh(tor(.17, .025, TAU, 20), gm, null, [P2, 0, 0]); tb.add(r); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; r.add(mesh(box(.08, .015, .05), red, [Math.cos(a) * .17, Math.sin(a) * .17, 0], [0, 0, a])) } k.an(r, spin('z', s * 6)); k.pc(tb) }
  if (top) { const melt = grp([0, KW.chest, KW.chz + .06]); melt.add(sprite('#ffffff', [.55, .4], .9), sprite(c2, 1.1, .5)); k.an(melt, pulse(1, .12, 7)); k.pc(melt);
    const hz = sprite(c, [1.8, 2.4], .18, null, [0, 1.2, -.1]); k.an(hz, (o, t) => o.scale.set(1.8 * (1 + .06 * Math.sin(t * 3)), 2.4, 1)); k.pc(hz) } };

/* Master Boilermaker: brass and cyan. Round: a great brass cog turns behind the back around a cyan core, pressure gauges on the
   shoulders, a hex shield on the claw. Capstone: a second cog counter-turns inside the first, three small turrets orbit him and a
   faint dome closes over him */
SK.k_support = (S, u, h0, g) => { const k = kit(S, g, u, 'k_support'), { top } = k, [c, c2] = COL.k_support, B = BRASS(), I = IRON(), cy = glow(c, 1, null, 2);
  /* the back cog: a big toothed wheel, seat-colour spokes, a cyan core */
  const wh = grp([0, KW.shy + .12, KW.back - .32]), cog = grp(); cog.add(mesh(cogG(.88, 16, .07, .84), B)); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; cog.add(mesh(box(.07, .7, .04), paint(k.pcol), [Math.cos(a) * .37, Math.sin(a) * .37, 0], [0, 0, a - P2])) }
  cog.add(mesh(cyl(.16, .16, .1, 16), B, null, [P2, 0, 0])); k.an(cog, spin('z', .5)); wh.add(cog, mesh(disc(.7), glow(c, .22, null, 1.4), [0, 0, -.02]), mesh(tor(.72, .022, TAU, 48), cy), sprite(c, .7, .8, null, [0, 0, .07]));
  if (top) { const c2g = grp([0, 0, .06]); c2g.add(mesh(cogG(.46, 10, .06, .75), metal('#d8b060', c, .5, 1, .25))); k.an(c2g, spin('z', -.9)); wh.add(c2g, mesh(tor(.95, .03, TAU, 56), cy)) }
  k.pc(wh);
  /* shoulder gauges and a brass pipe over the head */
  for (const s of [-1, 1]) { const ga = grp([s * (KW.shx + .02), KW.shy + .2, .05], [-.2, s * .3, 0]); ga.add(mesh(cyl(.14, .14, .06, 16), B, null, [P2, 0, 0]), mesh(disc(.12, 24), glow(c, .95, T_GAUGE(), 2), [0, 0, .032]));
    const nd = grp([0, 0, .036]); nd.add(mesh(box(.016, .1, .005), glow('#ffffff', 1, null, 2), [0, .045, 0])); k.an(nd, (o, t) => o.rotation.z = -.9 + Math.sin(t * 1.7 + s) * .6 + Math.sin(t * 9) * .05); ga.add(nd); k.pc(ga) }
  const pipe = grp([0, KW.shy + .2, -.15]); pipe.add(mesh(tor(.5, .035, Math.PI, 20), B, [0, 0, 0], [0, 0, 0]), ...[-1, 1].map(s => mesh(cyl(.06, .06, .08, 8), I, [s * .5, 0, 0]))); k.pc(pipe);
  /* hex shield on the claw */
  const [cx, cyy, cz] = KW.claw, hx = grp([cx - .12, cyy + .12, cz + .24], [0, -.35, 0]); hx.add(mesh(cyl(.32, .32, .04, 6), glow(c, .3, null, 1.4), null, [P2, 0, P2 / 3]), mesh(tor(.31, .02, TAU, 6), cy, null, [0, 0, P2 / 3]), mesh(cyl(.06, .06, .08, 8), B, null, [P2, 0, 0])); k.pc(hx);
  if (top) { for (let i = 0; i < 3; i++) { const tr = grp(), t0 = grp(); t0.scale.setScalar(1.5); t0.add(mesh(box(.14, .1, .14), I), mesh(cyl(.02, .02, .2, 6), B, [0, .01, .12], [P2, 0, 0]), mesh(cyl(.08, .08, .02, 12), B, [0, -.06, 0]), sprite(c, .25, .9, null, [0, -.1, 0])); tr.add(t0);
      const ph = i / 3 * TAU; k.an(tr, (o, t) => { const a = t * .7 + ph; o.position.set(Math.cos(a) * 1.05, 1.05 + Math.sin(t * 2 + ph) * .08, Math.sin(a) * 1.05); o.rotation.y = -a }); k.pc(tr) }
    const dm = mesh(DOMEG(), glow(c, .06, null, 1.2), null, null, [1.3, 2.6, 1.3]); k.pc(dm) } };

/* ---------- register ---------- */
V3.ascSkin = Object.assign(V3.ascSkin || {}, Object.fromEntries(Object.entries(SK).map(([id, f]) => [id, { build: f, beat }])));
}
