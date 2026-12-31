/* === RACE: puppet === */
/* Lord path looks for the Threadbound (plord in models.js: a robed porcelain puppeteer, both hands raised to the crimson
   threads of the control bar that floats over the top hat). scene.js calls V3.ascSkin[path].build(S, u, h0, g) once the
   viewer may see the Lord's path: S is an empty group inside the Lord's model g, in the model's own units (feet at 0,
   facing +z). Each path adds its own silhouette, colour and glow; at the capstone (round ASC_TOP) a second tier is added.
     p_marshal  Iron-String Marshal: iron pauldrons, an iron girder over the control bar with brass chains down to the hands,
                a big wind-up key turning in the back, a pennant in the seat's colour. Capstone: a colossal iron puppet fist
                hangs at the side from its own chains, the key glows and spins faster.
     p_razor    Red-String Assassin: giant open shears crossed behind the back, razor threads fanned from each hand like
                claws, a long scarf in the seat's colour streaming out. Capstone: the shears blaze and grow, two loaded
                dice showing six orbit her, a red thread ring whirls at the waist.
     p_loom     Loom Weaver: a great golden spinning wheel turning behind her, golden threads from its rim to her hands and
                a floating spindle wound with the seat's colour. Capstone: a second counter-turning rim with beads, three
                woven shield panes orbiting the chest and a golden thread crown.
   The plord body is baked (no arm pose), so pieces sit straight in S; nothing follows a pose rig.
   Shared geometry, materials and textures are built once and marked keep: nothing is made per frame and nothing needs
   freeing when the model is dropped (M.free only frees the model's own materials).
   V3.ascSkin[path].beat(e, v, k) is called by ascfx-puppet.js during the pick and capstone shows: 'pre' hides the look,
   'pick' and 'top' (re)build it on the flash and play the materialize (pieces pop in with a flare each, a ring climbs the
   Lord), 'end' makes sure it is visible again. One per-frame tick, chained on V3.fxTick, drives idle motion and reveals.
   The visibility rule is the one of skinOf in scene.js (clsSeen). */
{
const T = THREE, P2 = Math.PI / 2, TAU = Math.PI * 2, K = V3.kit;
const lin = c => new T.Color(c).convertSRGBToLinear();
const cl = x => Math.max(0, Math.min(1, x)), backOut = x => { const s = 2.2; x -= 1; return 1 + x * x * ((s + 1) * x + s) };
const keep = m => { m.userData.keep = 1; return m };
const MC = {}, GC = {}, TC = {};
const metal = (c, e = '#000000', ei = 0, m = .85, r = .35, map = null) => MC[['m', c, e, ei, m, r, map ? map.uuid : ''].join()] ??= keep(new T.MeshStandardMaterial({ color: lin(c), emissive: lin(e), emissiveIntensity: ei, metalness: m, roughness: r, envMapIntensity: 1, map }));
const glow = (c, o = 1, map = null, k = 1.6) => MC[['g', c, o, map ? map.uuid : '', k].join()] ??= keep(new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(k), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false, map }));
const cloth = (c, map = null) => MC[['c', c, map ? map.uuid : ''].join()] ??= keep(new T.MeshStandardMaterial({ color: lin(c), roughness: .8, metalness: .05, side: T.DoubleSide, map, envMapIntensity: .5 }));
const spm = (c, o = .85, map = null) => MC[['s', c, o, map ? map.uuid : ''].join()] ??= keep(new T.SpriteMaterial({ map: map || M.halo, color: lin(c).multiplyScalar(1.4), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
const geo = (k, f) => GC[k] ??= f();
const tex = (k, w, h, f) => TC[k] ??= (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.strokeStyle = q.fillStyle = '#fff'; q.lineCap = q.lineJoin = 'round'; f(q, w, h); return new T.CanvasTexture(c) })();
const mesh = (g, m, p, r, s) => { const o = new T.Mesh(g, m); if (p) o.position.set(...p); if (r) o.rotation.set(...r); if (s !== undefined) typeof s === 'number' ? o.scale.setScalar(s) : o.scale.set(...s); if (m.blending !== T.AdditiveBlending) o.castShadow = true; return o };
const sprite = (c, s, o, map, p) => { const x = new T.Sprite(spm(c, o, map)); typeof s === 'number' ? x.scale.setScalar(s) : x.scale.set(s[0], s[1], 1); if (p) x.position.set(...p); return x };
const grp = (p, r) => { const o = new T.Group(); if (p) o.position.set(...p); if (r) o.rotation.set(...r); return o };
/* shared shapes */
const box = (x, y, z) => geo(`b${x},${y},${z}`, () => new T.BoxGeometry(x, y, z));
const cyl = (a, b, h, n = 10) => geo(`c${a},${b},${h},${n}`, () => new T.CylinderGeometry(a, b, h, n));
const cone = (r, h, n = 8) => geo(`k${r},${h},${n}`, () => new T.ConeGeometry(r, h, n));
const tor = (r, w, a = TAU, n = 32, rs = 6) => geo(`t${r},${w},${a},${n},${rs}`, () => new T.TorusGeometry(r, w, rs, n, a));
const ball = (r, d = 1) => geo(`s${r},${d}`, () => new T.IcosahedronGeometry(r, d));
const plane = (w, h, y0 = 0) => geo(`p${w},${h},${y0}`, () => new T.PlaneGeometry(w, h).translate(0, y0, 0));
const disc = r => geo(`d${r}`, () => new T.CircleGeometry(r, 48));
const hexG = (r, d) => geo(`hx${r},${d}`, () => new T.CylinderGeometry(r, r, d, 6).rotateX(P2));
const shape = (k, pts, depth = 0, bevel = 0) => geo(k, () => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); if (!depth) return new T.ShapeGeometry(s); const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: !!bevel, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1 }); g.translate(0, 0, -depth / 2); return g });
/* a unit rod along +y from 0 to 1, scaled and aimed between two points by rod() */
const ROD = () => geo('rod', () => new T.CylinderGeometry(1, 1, 1, 5, 1, true).translate(0, .5, 0));
const _a = new T.Vector3(), _b = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
const rod = (a, b, m, w = .01) => { const o = new T.Mesh(ROD(), m); _a.set(...a); _b.set(...b).sub(_a); const L = _b.length() || 1e-3; o.position.copy(_a); o.scale.set(w, L, w); o.quaternion.setFromUnitVectors(UP, _b.normalize()); return o };
/* a chain of links from a to b (alternating link planes), in one group */
const chain = (a, b, m, r = .035) => { const g = grp(a); _b.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = _b.length(), n = Math.max(2, Math.round(L / (r * 2.6))); g.quaternion.setFromUnitVectors(UP, _b.normalize());
  for (let i = 0; i < n; i++) g.add(mesh(tor(r, r * .28, TAU, 10, 4), m, [0, (i + .5) * L / n, 0], [0, i % 2 ? P2 : 0, 0], [.75, 1.25, 1])); return g };

/* textures (white strokes, tinted by the material) */
const T_WEAVE = () => tex('weave', 128, 128, q => { q.globalAlpha = .9; q.lineWidth = 5; for (let i = 0; i < 8; i++) { const p = 8 + i * 16; q.beginPath(); q.moveTo(p, 0); q.lineTo(p, 128); q.stroke(); q.beginPath(); q.moveTo(0, p); q.lineTo(128, p); q.stroke() }
  q.globalAlpha = 1; q.lineWidth = 8; q.strokeRect(4, 4, 120, 120); q.lineWidth = 4; q.beginPath(); q.moveTo(64, 14); q.lineTo(112, 64); q.lineTo(64, 114); q.lineTo(16, 64); q.closePath(); q.stroke() });
const T_SPOKES = () => tex('spokes', 256, 256, q => { q.translate(128, 128); q.shadowColor = '#fff'; q.shadowBlur = 8; q.globalAlpha = .55; q.lineWidth = 1.5;
  for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, b = a + 2.2; q.beginPath(); q.moveTo(Math.cos(a) * 118, Math.sin(a) * 118); q.lineTo(Math.cos(b) * 118, Math.sin(b) * 118); q.stroke() }
  q.globalAlpha = 1; q.lineWidth = 3; for (let r = 40; r < 120; r += 26) { q.beginPath(); q.arc(0, 0, r, 0, 7); q.stroke() } });
const T_DIE = () => tex('die6', 64, 64, q => { q.fillStyle = '#fff'; q.fillRect(0, 0, 64, 64); q.fillStyle = '#000'; for (const [x, y] of [[18, 16], [18, 32], [18, 48], [46, 16], [46, 32], [46, 48]]) { q.beginPath(); q.arc(x, y, 6, 0, 7); q.fill() } });
const T_RING = () => tex('dashring', 256, 256, q => { q.translate(128, 128); q.shadowColor = '#fff'; q.shadowBlur = 10; q.lineWidth = 7; q.setLineDash([22, 14]); q.beginPath(); q.arc(0, 0, 112, 0, 7); q.stroke(); q.setLineDash([]); q.lineWidth = 2; q.beginPath(); q.arc(0, 0, 96, 0, 7); q.stroke() });

/* where things sit on the Threadbound Lord (models.js plord): shoulders, head, hat top, hands on the threads, bar, cape */
const R0 = { sh: 1.55, shx: .27, head: 1.9, hat: 2.32, bar: 2.78, L: [-.62, 2.12, .1], R: [.6, 2.2, .1], back: -.3, neck: 1.66, top: 2.8 };
/* bar ends of the baked control bar (models.js cbar(2.78, 1.05)) */
const BW = 1.05, BEND = [[-BW / 2, R0.bar, 0], [BW / 2, R0.bar, 0], [0, R0.bar, -BW * .35], [0, R0.bar, BW * .35]];

/* ---------- per-Lord state and the frame tick ---------- */
const ST = new WeakMap(), LIVE = new Set(); let clock = 0;
const kit = (S, g, u, path) => { const st = { g, u, path, top: topOn(u), anim: [], pcs: [], rv: null, hid: 0, mis: 0 }; ST.set(S, st); LIVE.add(S);
  return { S, top: st.top, an: (o, f) => { st.anim.push([o, f]); return o }, pc: o => { st.pcs.push(o); S.add(o); return o }, pcol: PCOL[u.o] || '#888888' } };
const seen = u => clsSeen(u.o, typeof viewer === 'function' ? viewer() : u.o);
const skinIn = g => g.children.find(o => o.name === 'ascSkin');
const mkSkin = (v, path) => { const S = new T.Group(); S.name = 'ascSkin'; V3.ascSkin[path].build(S, v.u, v.tall / v.g.scale.x, v.g); v.g.add(S); v.gear = [v.u.load?.id, isLev(v.u) && awake(), v.u.x2, path].join(); return S };
/* the materialize: every piece pops in with a flare, a ring climbs the Lord, sparks fly from the pieces */
const reveal = (S, k) => { const st = ST.get(S); if (!st) return; endReveal(S); const C = COL[st.path] || ['#fff', '#fff'], big = k === 'top';
  const fx = st.pcs.map((o, i) => { const f = new T.Sprite(new T.SpriteMaterial({ map: M.halo, color: lin(C[i % 2]).multiplyScalar(2), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); f.position.copy(o.position); S.add(f); return f });
  const ring = new T.Mesh(tor(.62, .035, TAU, 48), new T.MeshBasicMaterial({ color: lin(C[0]).multiplyScalar(2), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); ring.rotation.x = P2; S.add(ring);
  const s0 = st.pcs.map(o => o.scale.clone()); st.pcs.forEach(o => o.scale.setScalar(.001));
  st.rv = { t: 0, d: big ? 1.6 : 1.25, fx, ring, s0, big };
  if (!K.reduce) { const w = new T.Vector3(); st.pcs.forEach((o, i) => setTimeout(() => { if (!o.parent) return; o.getWorldPosition(w); K.burst(w.x, w.y, w.z, C[i % 2], big ? 7 : 4, .5) }, (120 + i * 70) / V3.speed)) } };
const endReveal = S => { const st = ST.get(S), r = st?.rv; if (!r) return; r.fx.forEach(f => { S.remove(f); f.material.dispose() }); S.remove(r.ring); r.ring.material.dispose(); st.pcs.forEach((o, i) => o.scale.copy(r.s0[i])); st.rv = null };
const stepReveal = (S, st, dt) => { const r = st.rv; r.t += dt * V3.speed; const n = st.pcs.length, stag = Math.min(.09, .5 / Math.max(1, n));
  st.pcs.forEach((o, i) => { const q = cl((r.t - .08 - i * stag) / .45), s = q <= 0 ? .001 : backOut(q); o.scale.copy(r.s0[i]).multiplyScalar(Math.max(.001, s)); const f = r.fx[i], fq = cl((r.t - .02 - i * stag) / .55); f.material.opacity = Math.sin(fq * Math.PI) * .95; f.scale.setScalar((r.big ? 1.6 : 1.1) * (.3 + fq)) });
  const q = cl(r.t / r.d); r.ring.position.y = .1 + q * (R0.top + .2); r.ring.scale.setScalar((r.big ? 1.25 : 1) * (1.1 - q * .55)); r.ring.material.opacity = Math.sin(q * Math.PI) * .9;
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

/* path colours (as in ascfx-puppet.js P) */
const COL = { p_marshal: ['#c8892a', '#ffd08a'], p_razor: ['#ff2a3a', '#ffb0b8'], p_loom: ['#f2c14e', '#fff0c0'] };
/* small idle motions (no allocation per frame) */
const spin = (ax, sp) => (o, t) => { o.rotation[ax] = t * sp };
const bob = (y0, a, sp, ph = 0) => (o, t) => { o.position.y = y0 + Math.sin(t * sp + ph) * a };
const orbit = (r, y0, sp, ph, a = .06) => (o, t) => { const q = t * sp + ph; o.position.set(Math.cos(q) * r, y0 + Math.sin(q * 2.3) * a, Math.sin(q) * r) };
const pulse = (s0, a, sp, ph = 0) => (o, t) => o.scale.setScalar(s0 * (1 + Math.sin(t * sp + ph) * a));

const SK = {};
/* Iron-String Marshal: blackened iron and brass. Iron pauldrons, an iron girder over the control bar with brass chains to
   the hands, a wind-up key turning in the back, a pennant in the seat's colour.
   Capstone (Colossal Strings): a colossal iron puppet fist hangs at her side from its own girder, the key burns and races */
SK.p_marshal = (S, u, h0, g) => { const k = kit(S, g, u, 'p_marshal'), { top } = k, [c, c2] = COL.p_marshal;
  const iron = metal('#3a3840', '#000000', 0, .9, .42), brass = metal('#c8952e', '#3a2200', .3, 1, .3), hot = metal('#4a2a08', c, top ? 2.4 : 1.4, .4, .5), chm = metal('#d0a040', c, .35, 1, .3);
  /* pauldrons: domed iron with a brass rim, three spikes and a glowing rivet */
  for (const s of [-1, 1]) { const p = grp([s * (R0.shx + .1), R0.sh + .08, 0], [0, 0, -s * .35]); p.scale.setScalar(1.55);
    p.add(mesh(ball(.17, 1), iron, null, null, [1.15, .7, 1.1]), mesh(tor(.17, .025, TAU, 20), brass, [0, -.02, 0], [P2, 0, 0], [1.15, 1.1, 1]), mesh(tor(.172, .008, TAU, 20), glow(c, .9, null, 2), [0, -.045, 0], [P2, 0, 0], [1.15, 1.1, 1]), mesh(ball(.04, 0), hot, [s * .06, .1, .1]));
    for (let i = 0; i < 3; i++) p.add(mesh(cone(.035, .16, 5), brass, [s * .02, .12, (i - 1) * .1], [0, 0, -s * .15]));
    k.pc(p) }
  /* the iron girder over the baked bar, with brass bolts and caps */
  const gd = grp([0, R0.bar, 0]); gd.add(mesh(box(BW + .26, .09, .09), iron), mesh(box(.09, .09, BW * .7 + .2), iron), mesh(box(BW + .3, .025, .1), brass, [0, .055, 0]));
  for (const [x, , z] of BEND) gd.add(mesh(cyl(.06, .06, .12, 6), brass, [x * 1.12, 0, z * 1.12]));
  gd.add(mesh(ball(.07, 0), hot, [0, .06, 0]), sprite(c, .5, .4, null, [0, .05, 0]));
  k.an(gd, (o, t) => { o.rotation.z = Math.sin(t * 1.2) * .03; o.rotation.x = Math.sin(t * .9) * .025 }); k.pc(gd);
  /* brass chains from the girder ends down to the hands */
  for (const [e, hnd] of [[BEND[0], R0.L], [BEND[1], R0.R]]) k.pc(chain([e[0] * 1.12, e[1] - .04, e[2]], [hnd[0], hnd[1] + .06, hnd[2]], chm, .042));
  /* the wind-up key in the back: a shaft, a collar and a two-lobed bow; it turns */
  const ky = grp([0, 1.25, R0.back + .02]), bow = grp([0, 0, -.5]); bow.scale.setScalar(1.45);
  ky.add(mesh(cyl(.045, .045, .52, 8), brass, [0, 0, -.24], [P2, 0, 0]), mesh(cyl(.07, .07, .06, 10), iron, [0, 0, -.02], [P2, 0, 0]));
  for (const s of [-1, 1]) bow.add(mesh(tor(.17, .04, TAU, 24), brass, [s * .21, 0, 0], [0, 0, 0], [1, .8, 1]), mesh(disc(.13), top ? glow(c, .7, null, 1.8) : iron, [s * .21, 0, 0], null, [1, .8, 1]));
  bow.add(mesh(box(.12, .1, .06), brass)); if (top) bow.add(sprite(c, 1.1, .55));
  ky.add(bow); k.an(bow, spin('z', top ? 2.6 : .9)); k.pc(ky);
  /* a pennant in the seat's colour hanging from the girder's front */
  const pn = grp([0, R0.bar - .05, BW * .35 + .1]), cloth0 = mesh(shape('ppen', [[-.14, 0], [.14, 0], [.14, -.42], [0, -.32], [-.14, -.42]]), cloth(k.pcol)), ed = mesh(shape('ppen2', [[-.15, .01], [.15, .01], [.15, -.05], [-.15, -.05]]), brass, [0, 0, .005]);
  pn.add(cloth0, ed, mesh(shape('pgear', [[0, -.08], [.06, -.14], [0, -.2], [-.06, -.14]]), glow(c, .95, null, 2), [0, 0, .006])); k.an(pn, (o, t) => { o.rotation.x = Math.sin(t * 1.7) * .12 }); k.pc(pn);
  if (top) { /* Colossal Strings: a giant iron fist on chains from a second girder at her right */
    const fx = 1.2, gy = 2.6, g2 = grp([fx, gy, .05]); g2.add(mesh(box(.7, .08, .08), iron), mesh(box(.08, .08, .5), iron), mesh(box(.74, .02, .1), brass, [0, .05, 0])); k.pc(g2);
    const fist = grp([fx, 1.0, .05]); const H = grp(); H.scale.setScalar(1.6); fist.add(H);
    H.add(mesh(box(.42, .38, .3), iron), mesh(box(.44, .06, .32), brass, [0, -.18, 0]), mesh(box(.44, .05, .32), brass, [0, .12, 0]), mesh(box(.12, .26, .16), brass, [-.26, -.02, .06], [0, 0, .3]));
    for (let i = 0; i < 4; i++) { const x = -.15 + i * .1; H.add(mesh(box(.085, .14, .2), iron, [x, .23, .04]), mesh(ball(.045, 0), hot, [x, .3, .14]), mesh(box(.085, .12, .12), brass, [x, .18, .16])) }
    H.add(mesh(box(.3, .05, .02), hot, [0, .05, .16]), mesh(box(.02, .22, .02), hot, [0, -.04, .16]), mesh(cyl(.11, .13, .16, 8), brass, [0, -.27, 0]), sprite(c, .8, .5, null, [0, 0, .2])); fist.add(sprite(c, 1.6, .3));
    for (const [a, b] of [[-.3, -.2], [.3, -.2], [0, .2]]) k.pc(chain([fx + a, gy - .04, .05 + b], [fx + a * .5, 1.36, .05 + b * .5], chm, .036));
    k.an(fist, (o, t) => { o.position.y = 1.0 + Math.sin(t * 1.3) * .05; H.rotation.y = Math.sin(t * .7) * .25; H.rotation.z = Math.sin(t * 1.3) * .06 }); k.pc(fist) } };

/* Red-String Assassin: steel and blood red. Giant open shears crossed behind the back, razor threads fanned from both hands
   like claws, a long scarf in the seat's colour streaming out behind.
   Capstone (Encore of Blood): the shears blaze and grow, two loaded dice showing six orbit, a red thread ring whirls at the waist */
SK.p_razor = (S, u, h0, g) => { const k = kit(S, g, u, 'p_razor'), { top } = k, [c, c2] = COL.p_razor;
  const steel = metal('#dfe4ee', '#000000', 0, 1, .16), dark = metal('#1a0a10', '#000000', 0, .6, .4), edge = glow(c, 1, null, top ? 2.8 : 2.2), sc = top ? 1.5 : 1.25;
  /* the shears: two long blades on one pivot, ring handles below, spread like an X behind the shoulders */
  const BL = shape('pshear', [[0, 0], [.07, .05], [.05, .95], [0, 1.18], [-.02, .5], [-.03, .05]], .025), ED = shape('pshearE', [[-.03, .06], [-.005, .06], [.005, 1.12], [0, 1.16], [-.025, .5]]);
  const sh = grp([0, R0.sh - .05, R0.back - .16], [-.12, 0, 0]); sh.scale.setScalar(sc);
  for (const s of [-1, 1]) { const b = grp(null, [0, 0, s * .42]); b.add(mesh(BL, steel, null, null, [s, 1, 1]), mesh(ED, edge, [0, 0, .016], null, [s, 1, 1]), mesh(ED, edge, [0, 0, -.016], null, [s, 1, 1]));
    b.add(mesh(cyl(.02, .02, .3, 5), dark, [0, -.15, 0]), mesh(tor(.1, .025, TAU, 20), dark, [0, -.38, 0], null, [1, 1.3, 1]), mesh(tor(.1, .01, TAU, 20), edge, [0, -.38, .02], null, [1, 1.3, 1]));
    if (top) b.add(sprite(c2, .35, .9, null, [0, 1.2, 0])); sh.add(b) }
  sh.add(mesh(cyl(.05, .05, .06, 10), metal('#8a0a18', c, .8, .7, .3), null, [P2, 0, 0]), sprite(c, top ? 1.6 : 1.1, .35, null, [0, .45, -.03]));
  k.an(sh, (o, t) => { const a = .42 + Math.sin(t * 2.2) * (top ? .07 : .04); o.children[0].rotation.z = -a; o.children[1].rotation.z = a; o.position.y = R0.sh - .05 + Math.sin(t * 1.4) * .03 }); k.pc(sh);
  /* razor threads: four glowing threads fanned from each hand, curving down like claws, needle tips glinting */
  for (const [hd, s] of [[R0.L, -1], [R0.R, 1]]) { const f = grp(hd); for (let i = 0; i < 4; i++) { const a = -.35 - i * .32, L = .55 + (i % 2) * .15, tip = [s * Math.sin(-a) * L * .55, Math.cos(a) * -L * .9 - .05, .12 + i * .03];
      const th = grp(); th.add(rod([0, 0, 0], tip, glow(c, .95, null, 2.2), .007), mesh(cone(.016, .09, 4), steel, tip, [Math.PI, 0, 0]), sprite(c2, .1, .9, null, tip)); f.add(th);
      k.an(th, (o, t) => { o.rotation.z = Math.sin(t * 2.6 + i * .8) * .07; o.rotation.x = Math.sin(t * 1.9 + i) * .05 }) }
    f.add(sprite(c, .35, .6)); k.pc(f) }
  /* the scarf in the seat's colour: a knot at the throat and five tails segments that ripple out behind */
  const sf = grp([0, R0.neck - .02, -.08]); sf.add(mesh(tor(.15, .04, TAU, 18), cloth(k.pcol), [0, 0, .06], [P2, 0, 0], [1, 1, .7]));
  let par = grp([.08, 0, -.08], [0, -.6, 0]); sf.add(par); const segs = [];
  for (let i = 0; i < 7; i++) { const w = .2 - i * .018, sg = grp(i ? [0, 0, -.22] : null); sg.add(mesh(plane(w, .24, -.0), cloth(k.pcol), [0, 0, -.11], [P2, 0, 0]), mesh(plane(w * .25, .24), glow(c2, .7, null, 1.8), [w * .45, .003, -.11], [P2, 0, 0]), mesh(plane(w * .25, .24), glow(c2, .7, null, 1.8), [-w * .45, .003, -.11], [P2, 0, 0])); par.add(sg); segs.push(sg); par = sg }
  k.an(sf, (o, t) => segs.forEach((x, i) => { x.rotation.x = .12 + Math.sin(t * 3.2 - i * .9) * .22; x.rotation.y = Math.sin(t * 2.1 - i * .7) * .18 })); k.pc(sf);
  if (top) { /* Encore of Blood: two loaded dice showing six orbit her, a red thread ring whirls at the waist */
    const dm = metal('#b0101e', '#3a0008', .5, .25, .35), pm = metal('#f4ede2', '#000000', 0, .1, .4, T_DIE());
    for (let i = 0; i < 2; i++) { const d = grp(); d.scale.setScalar(1.6); d.add(mesh(box(.17, .17, .17), dm)); for (const [p, r] of [[[0, 0, .087], [0, 0, 0]], [[0, 0, -.087], [0, Math.PI, 0]], [[.087, 0, 0], [0, P2, 0]], [[-.087, 0, 0], [0, -P2, 0]], [[0, .087, 0], [-P2, 0, 0]], [[0, -.087, 0], [P2, 0, 0]]]) d.add(mesh(plane(.15, .15), pm, p, r));
      d.add(sprite(c, .55, .5)); const ob = orbit(.85, 1.3 + i * .45, 1.2, i * Math.PI, .1); k.an(d, (o, t) => { ob(o, t); o.rotation.set(t * 1.7 + i, t * 1.1, t * .6) }); k.pc(d) }
    const rg = grp([0, .95, 0]); rg.add(mesh(disc(.9), glow(c, 1, T_RING(), 2.6), null, [-P2, 0, 0])); k.an(rg, spin('y', 2.4)); k.pc(rg) } };

/* Loom Weaver: gold and ivory. A great golden spinning wheel turning behind her, golden threads from its rim to her hands,
   a floating spindle wound with the seat's colour.
   Capstone (Master of the Loom): a counter-turning outer rim with beads, three woven shield panes orbit, a thread crown */
SK.p_loom = (S, u, h0, g) => { const k = kit(S, g, u, 'p_loom'), { top } = k, [c, c2] = COL.p_loom;
  const gold = metal('#e8b84a', '#4a3000', .35, 1, .25), wood = metal('#4a2a18', '#000000', 0, .2, .6), thr = glow(c, .9, null, 2);
  const WY = 1.6, WZ = R0.back - .26, WR = .78;
  const wh = grp([0, WY, WZ]), rot = grp(); wh.add(rot);
  rot.add(mesh(tor(WR, .045, TAU, 56), gold), mesh(tor(WR - .08, .015, TAU, 56), wood), mesh(disc(WR - .06), glow(c, .5, T_SPOKES(), 1.4), [0, 0, -.01]), mesh(cyl(.09, .09, .1, 12), gold, null, [P2, 0, 0]));
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; rot.add(mesh(box(.035, WR - .08, .03), wood, [Math.cos(a) * (WR - .08) / 2, Math.sin(a) * (WR - .08) / 2, 0], [0, 0, a - P2]), mesh(ball(.04, 0), gold, [Math.cos(a) * WR, Math.sin(a) * WR, 0])) }
  wh.add(sprite(c, 2, .3, null, [0, 0, -.05]), mesh(box(.08, .7, .06), wood, [0, -WR - .1, .02])); k.an(rot, spin('z', top ? .9 : .5)); k.pc(wh);
  /* golden threads from the rim to her hands and to the bar */
  for (const [p, q] of [[[-WR * .7, WY + WR * .7, WZ], R0.L], [[WR * .7, WY + WR * .7, WZ], R0.R], [[-WR, WY, WZ], [R0.L[0], R0.L[1] - .02, R0.L[2]]], [[WR, WY, WZ], [R0.R[0], R0.R[1] - .02, R0.R[2]]], [[0, WY + WR, WZ], [0, R0.bar, -BW * .35]]]) k.pc(rod(p, q, thr, .008));
  /* the spindle at her left: a golden shaft, a cone wound with the seat's colour, a whorl, a thread rising to her hand */
  const sp = grp([-.72, 1.15, .18]); sp.add(mesh(cyl(.012, .012, .7, 5), gold), mesh(cone(.11, .34, 10), cloth(k.pcol), [0, .02, 0], [Math.PI, 0, 0]), mesh(cone(.08, .1, 10), cloth(k.pcol), [0, .24, 0]), mesh(cyl(.09, .09, .03, 12), gold, [0, -.24, 0]), sprite(c2, .4, .5, null, [0, .05, 0]));
  sp.add(rod([0, .35, 0], [R0.L[0] + .72, R0.L[1] - 1.15, R0.L[2] - .18], thr, .006)); k.an(sp, (o, t) => { o.position.y = 1.15 + Math.sin(t * 1.4) * .04; o.children[1].rotation.y = t * 3 }); k.pc(sp);
  if (top) { /* Master of the Loom: outer rim with beads, three woven panes orbiting, a crown of thread */
    const r2 = grp([0, WY, WZ - .04]); r2.add(mesh(tor(WR + .2, .02, TAU, 64), glow(c2, .9, null, 2)), mesh(tor(WR + .26, .01, TAU, 64), glow(c, .8, null, 2)));
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; r2.add(sprite(i % 2 ? c : c2, .14, 1, null, [Math.cos(a) * (WR + .2), Math.sin(a) * (WR + .2), 0])) } k.an(r2, spin('z', -.6)); k.pc(r2);
    for (let i = 0; i < 3; i++) { const pn = grp(); pn.add(mesh(hexG(.2, .03), gold), mesh(hexG(.17, .04), cloth(k.pcol, T_WEAVE()), [0, 0, .002]), mesh(hexG(.17, .05), glow(c, .4, T_WEAVE(), 1.6), [0, 0, .004]), sprite(c, .5, .35));
      pn.scale.setScalar(1.35); const ob = orbit(.8, 1.1, .8, i / 3 * TAU, .08); k.an(pn, (o, t) => { ob(o, t); o.rotation.y = -(t * .8 + i / 3 * TAU) + P2 }); k.pc(pn) }
    const cr = grp([.05, R0.hat + .1, 0]); cr.add(mesh(tor(.17, .012, TAU, 32), glow(c2, 1, null, 2.2), null, [P2, 0, 0])); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; cr.add(mesh(cone(.022, .14, 4), gold, [Math.cos(a) * .17, .06, Math.sin(a) * .17])) }
    k.an(cr, (o, t) => { o.rotation.y = t * .7; o.position.y = R0.hat + .1 + Math.sin(t * 1.5) * .02 }); k.pc(cr) } };

/* ---------- register ---------- */
V3.ascSkin = Object.assign(V3.ascSkin || {}, Object.fromEntries(Object.entries(SK).map(([id, f]) => [id, { build: f, beat }])));
}
/* === END RACE: puppet === */
