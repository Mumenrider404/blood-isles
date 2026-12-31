/* Lord path looks, part A (humans, demons, aliens, mages). scene.js calls V3.ascSkin[path].build(S, u, h0, g) when a Lord's
   path becomes visible to the viewer: S is an empty group inside the Lord's model g, in the model's own units (feet at 0,
   facing +z). Each path adds a silhouette (banner, blade fan, halo, maul, scythe, grimoire, cannon, saucer, hive fan, rift,
   crystal blades, clock), a colour and a glow; at the capstone (round ASC_TOP) a second tier is added.
   Pieces that sit on the body ride a small rig that copies the Lord's pose uniforms (arms, lean, twist), so a weapon stays
   in the hand when the Lord swings. Shared geometry, materials and textures are built once and marked keep; nothing here
   is freed per Lord, so dropping a model leaks nothing.
   V3.ascSkin[path].beat(e, v, k) is called by ascfx-a.js during the pick and capstone shows: 'pre' hides the look, 'pick'
   and 'top' (re)build it on the flash and play the materialize (pieces pop in with a flare each, a rising ring), 'end'
   makes sure it is visible again. One per-frame tick (chained on V3.fxTick) drives the rig, idle motion and reveals. */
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
const tex = (k, w, h, f) => TC[k] ??= (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.strokeStyle = q.fillStyle = '#fff'; q.lineCap = q.lineJoin = 'round'; f(q, w, h); return new T.CanvasTexture(c) })();
const mesh = (g, m, p, r, s) => { const o = new T.Mesh(g, m); if (p) o.position.set(...p); if (r) o.rotation.set(...r); if (s !== undefined) typeof s === 'number' ? o.scale.setScalar(s) : o.scale.set(...s); if (m.blending !== T.AdditiveBlending) o.castShadow = true; return o };
const sprite = (c, s, o, map, p) => { const x = new T.Sprite(spm(c, o, map)); typeof s === 'number' ? x.scale.setScalar(s) : x.scale.set(s[0], s[1], 1); if (p) x.position.set(...p); return x };
const grp = (p, r) => { const o = new T.Group(); if (p) o.position.set(...p); if (r) o.rotation.set(...r); return o };
/* shared shapes */
const box = (x, y, z) => geo(`b${x},${y},${z}`, () => new T.BoxGeometry(x, y, z));
const cyl = (a, b, h, n = 10) => geo(`c${a},${b},${h},${n}`, () => new T.CylinderGeometry(a, b, h, n));
const cone = (r, h, n = 8) => geo(`k${r},${h},${n}`, () => new T.ConeGeometry(r, h, n));
const tor = (r, w, a = TAU, n = 32) => geo(`t${r},${w},${a},${n}`, () => new T.TorusGeometry(r, w, 6, n, a));
const ball = (r, d = 1) => geo(`s${r},${d}`, () => new T.IcosahedronGeometry(r, d));
const oct = r => geo(`o${r}`, () => new T.OctahedronGeometry(r, 0));
const plane = (w, h, y0 = 0) => geo(`p${w},${h},${y0}`, () => new T.PlaneGeometry(w, h).translate(0, y0, 0));
const disc = r => geo(`d${r}`, () => new T.CircleGeometry(r, 40));
const shape = (k, pts, depth = 0, bevel = 0) => geo(k, () => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); if (!depth) return new T.ShapeGeometry(s); const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: !!bevel, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1 }); g.translate(0, 0, -depth / 2); return g });
/* a blade standing on its hilt, pointing +y */
const blade = (len, w, d = 0) => shape(`bl${len},${w},${d}`, [[0, 0], [w / 2, len * .08], [w * .3, len * .82], [0, len], [-w * .3, len * .82], [-w / 2, len * .08]], d);
const hexG = (r, d) => geo(`hx${r},${d}`, () => new T.CylinderGeometry(r, r, d, 6).rotateX(P2));

/* textures (white, tinted by the material) */
const T_RAYS = () => tex('rays', 256, 256, q => { q.translate(128, 128); q.shadowColor = '#fff'; q.shadowBlur = 10; q.lineWidth = 7; q.beginPath(); q.arc(0, 0, 70, 0, 7); q.stroke(); q.lineWidth = 3; q.beginPath(); q.arc(0, 0, 54, 0, 7); q.stroke();
  for (let i = 0; i < 24; i++) { q.save(); q.rotate(i / 24 * TAU); q.beginPath(); const L = i % 2 ? 100 : 124; q.moveTo(-5, -78); q.lineTo(0, -L); q.lineTo(5, -78); q.closePath(); q.fill(); q.restore() } });
const T_STAR5 = () => tex('star5', 256, 256, q => { q.translate(128, 128); q.shadowColor = '#fff'; q.shadowBlur = 8; q.lineWidth = 6; q.beginPath(); q.arc(0, 0, 118, 0, 7); q.stroke(); q.lineWidth = 2.5; q.beginPath(); q.arc(0, 0, 104, 0, 7); q.stroke();
  q.lineWidth = 5; q.beginPath(); for (let i = 0; i <= 5; i++) { const a = i * 4 / 5 * Math.PI - P2; q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 100, Math.sin(a) * 100) } q.stroke();
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - P2; q.beginPath(); q.arc(Math.cos(a) * 111, Math.sin(a) * 111, 6, 0, 7); q.fill() } q.font = 'bold 15px serif'; for (let i = 0; i < 20; i++) { q.save(); q.rotate(i / 20 * TAU); q.fillText('ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾ'[i % 10], -4, -86); q.restore() } });
const T_DIAL = () => tex('dial', 256, 256, q => { q.translate(128, 128); q.shadowColor = '#fff'; q.shadowBlur = 6; q.lineWidth = 6; q.beginPath(); q.arc(0, 0, 120, 0, 7); q.stroke(); q.lineWidth = 2; q.beginPath(); q.arc(0, 0, 90, 0, 7); q.stroke(); q.beginPath(); q.arc(0, 0, 36, 0, 7); q.stroke();
  for (let i = 0; i < 60; i++) { q.save(); q.rotate(i / 60 * TAU); q.lineWidth = i % 5 ? 2 : 6; q.beginPath(); q.moveTo(0, -118); q.lineTo(0, i % 5 ? -108 : -94); q.stroke(); q.restore() } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; q.beginPath(); q.arc(Math.sin(a) * 74, -Math.cos(a) * 74, i % 3 ? 3.5 : 7, 0, 7); q.fill() } });
const T_STAR4 = () => tex('star4', 128, 128, q => { q.translate(64, 64); const g = q.createRadialGradient(0, 0, 0, 0, 0, 64); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g;
  q.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = i % 2 ? 7 : 64; q.lineTo(Math.cos(a) * r, Math.sin(a) * r) } q.closePath(); q.fill() });
const T_SPIRAL = () => tex('spiral', 256, 256, (q, w, h) => { const d = q.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w * 2 - 1, v = y / h * 2 - 1, r = Math.hypot(u, v), a = Math.atan2(v, u), s = Math.pow(.5 + .5 * Math.sin(a * 3 + r * 14), 3) * cl(1 - r) * cl(r * 3) + cl(1 - r * 3.5), i = (y * w + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; d.data[i + 3] = cl(s) * 255 } q.putImageData(d, 0, 0) });
const T_TOWER = () => tex('tower', 128, 160, q => { q.fillStyle = '#fff'; q.fillRect(0, 0, 128, 160); q.fillStyle = '#000'; q.globalAlpha = .55; q.fillRect(6, 6, 116, 6); q.fillRect(6, 148, 116, 6);
  q.globalAlpha = .9; q.beginPath(); q.moveTo(34, 128); q.lineTo(34, 64); for (const [a, b] of [[34, 44], [46, 44], [46, 54], [58, 54], [58, 44], [70, 44], [70, 54], [82, 54], [82, 44], [94, 44], [94, 64], [94, 128]]) q.lineTo(a, b); q.closePath(); q.fill(); q.fillStyle = '#fff'; q.beginPath(); q.moveTo(54, 128); q.lineTo(54, 100); q.arc(64, 100, 10, Math.PI, 0); q.lineTo(74, 128); q.fill() });
const T_TOWERG = () => tex('towerg', 128, 160, q => { q.shadowColor = '#fff'; q.shadowBlur = 8; q.lineWidth = 4; q.beginPath(); q.moveTo(34, 128); q.lineTo(34, 64); for (const [a, b] of [[34, 44], [46, 44], [46, 54], [58, 54], [58, 44], [70, 44], [70, 54], [82, 54], [82, 44], [94, 44], [94, 64], [94, 128]]) q.lineTo(a, b); q.closePath(); q.stroke(); q.lineWidth = 3; q.strokeRect(8, 8, 112, 144) });

/* where things sit on each race's Lord (model units). hip and sh are the pose shader's lean and arm pivots (models.js LP);
   fs is the side of the free hand (-1 the Lord's right, +1 its left), arms says whether the model swings its arms.
   RACE is the sculpted Lords; RACE2 is the procedural Lords of Patch 4.0 (swordsman, horned devil, crouching Alien King),
   told apart by their eye list (the sculpted ones carry eyes at head height, the procedural ones none) */
const RACE = {
  human: { hip: 1, sh: 1.44, head: 1.66, hzH: 0, top: 2.12, shx: .29, shy: 1.44, back: -.2, hx: .34, hy: .92, hz: .08, fs: -1, arms: 1 },
  demon: { hip: 1, sh: 1.44, head: 1.78, hzH: 0, top: 2.08, shx: .36, shy: 1.44, back: -.26, hx: .44, hy: .86, hz: .1, fs: -1, arms: 1 },
  beast: { hip: 1, sh: 1.44, head: 1.84, hzH: 0, top: 2.3, shx: .3, shy: 1.44, back: -.22, hx: .38, hy: .9, hz: .14, fs: 1, arms: 1 },
  mage: { hip: 1, sh: 1.44, head: 1.62, hzH: 0, top: 2.5, shx: .27, shy: 1.44, back: -.2, hx: .34, hy: .95, hz: .1, fs: -1, arms: 1 },
};
const RACE2 = {
  human: { hip: 1, sh: 1.44, head: 1.62, hzH: 0, top: 1.86, shx: .3, shy: 1.44, back: -.2, hx: .4, hy: .92, hz: .08, fs: 1, arms: 1 },
  demon: { hip: 1, sh: 1.44, head: 1.72, hzH: .02, top: 1.98, shx: .31, shy: 1.46, back: -.16, hx: .41, hy: .88, hz: .1, fs: 1, arms: 1 },
  beast: { hip: .7, sh: 1.44, head: 1.2, hzH: .45, top: 1.62, shx: .22, shy: 1.18, back: -.18, hx: .36, hy: .7, hz: .16, fs: 1, arms: 0, crouch: 1 },
};
const anchors = (u, g) => (!(g.userData.eyes || []).some(e => e[3] > .5) && RACE2[u.rc]) || RACE[u.rc] || RACE.human;

/* ---------- per-Lord state, rig and the frame tick ---------- */
const ST = new WeakMap(), LIVE = new Set(); let clock = 0;
const kit = (S, g, u, path) => {
  const R = anchors(u, g), lean = grp([0, R.hip, 0]), l2 = grp([0, -R.hip, 0]), tw = grp(), arm = [0, 1].map(() => { const p = grp([0, R.sh, 0]), c = grp([0, -R.sh, 0]); p.add(c); tw.add(p); return { p, c } });
  S.add(lean); lean.add(l2); l2.add(tw);
  const st = { g, u, path, top: topOn(u), R, rig: [lean, tw, arm[0].p, arm[1].p], anim: [], pcs: [], rv: null, hid: 0, mis: 0 }; ST.set(S, st); LIVE.add(S);
  return { R, S, top: st.top, body: tw, armR: arm[0].c, armL: arm[1].c, fs: R.fs, hand: R.fs < 0 ? arm[0].c : arm[1].c, an: (o, f) => { st.anim.push([o, f]); return o }, pc: o => { st.pcs.push(o); return o }, pcol: PCOL[u.o] || '#888888' };
};
const seen = u => clsSeen(u.o, typeof viewer === 'function' ? viewer() : u.o);
const skinIn = g => g.children.find(o => o.name === 'ascSkin');
const mkSkin = (v, path) => { const S = new T.Group(); S.name = 'ascSkin'; V3.ascSkin[path].build(S, v.u, v.tall / v.g.scale.x, v.g); v.g.add(S); v.gear = [v.u.load?.id, isLev(v.u) && awake(), v.u.x2, path].join(); return S };
/* the materialize: every piece pops in with a flare, a ring climbs the Lord, sparks fly from the pieces */
const reveal = (S, k) => { const st = ST.get(S); if (!st) return; endReveal(S); const C = COL[st.path] || ['#fff', '#fff'], big = k === 'top';
  const fx = []; st.pcs.forEach((o, i) => { const f = new T.Sprite(new T.SpriteMaterial({ map: M.halo, color: lin(C[i % 2]).multiplyScalar(2), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); f.position.copy(o.position); o.parent.add(f); fx.push(f) });
  const ring = new T.Mesh(tor(.62, .035, TAU, 48), new T.MeshBasicMaterial({ color: lin(C[0]).multiplyScalar(2), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); ring.rotation.x = P2; S.add(ring);
  const st0 = st.pcs.map(o => o.scale.clone()); st.pcs.forEach(o => o.scale.setScalar(.001));
  st.rv = { t: 0, d: big ? 1.6 : 1.25, fx, ring, s0: st0, big, top: st.R.top };
  if (!K.reduce) { const w = new T.Vector3(); st.pcs.forEach((o, i) => setTimeout(() => { if (!o.parent) return; o.getWorldPosition(w); K.burst(w.x, w.y, w.z, C[i % 2], big ? 7 : 4, .5) }, (120 + i * 70) / V3.speed)) } };
const endReveal = S => { const st = ST.get(S), r = st?.rv; if (!r) return; r.fx.forEach(f => { f.parent?.remove(f); f.material.dispose() }); S.remove(r.ring); r.ring.material.dispose(); st.pcs.forEach((o, i) => o.scale.copy(r.s0[i])); st.rv = null };
const stepReveal = (S, st, dt) => { const r = st.rv; r.t += dt * V3.speed; const n = st.pcs.length, stag = Math.min(.09, .5 / Math.max(1, n));
  st.pcs.forEach((o, i) => { const q = cl((r.t - .08 - i * stag) / .45), s = q <= 0 ? .001 : backOut(q); o.scale.copy(r.s0[i]).multiplyScalar(Math.max(.001, s)); const f = r.fx[i]; const fq = cl((r.t - .02 - i * stag) / .55); f.material.opacity = Math.sin(fq * Math.PI) * .95; f.scale.setScalar((r.big ? 1.6 : 1.1) * (.3 + fq)) });
  const q = cl(r.t / r.d); r.ring.position.y = .1 + q * (r.top + .2); r.ring.scale.setScalar((r.big ? 1.25 : 1) * (1.1 - q * .55)); r.ring.material.opacity = Math.sin(q * Math.PI) * .9;
  if (r.t >= r.d + .1) endReveal(S) };
let warned = 0;
const tick = (dt, t) => { clock = t; for (const S of LIVE) { const st = ST.get(S), g = st.g; if (S.parent !== g || !g.parent || !g.parent.parent) { if (st.rv) endReveal(S); LIVE.delete(S); continue }
  const P = g.userData.pose?.P.value; if (P) { const [l, w, a, b] = st.rig; l.rotation.x = P.z; w.rotation.y = P.w; if (st.R.arms) { a.rotation.x = -P.x; b.rotation.x = -P.y } }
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
  if (!K.reduce) { const p = v.root.position, C = COL[e.path]; K.shock(p.x, p.y, p.z, C[0], k === 'top' ? 3.2 : 2.4, 600); K.pillar(p.x, p.y, p.z, C[1], v.tall * 2.4, 700) } };

/* path colours (as in ascfx-a.js PATHS) */
const COL = { h_bastion: ['#ff9f1c', '#ffd9a0'], h_duelist: ['#ff1744', '#e2e8f0'], h_oath: ['#5eead4', '#e8dcb0'], d_tyrant: ['#ff4d00', '#ffd60a'], d_reaper: ['#00f5d4', '#3a0ca3'], d_covenant: ['#d90429', '#f4ead5'],
  a_lance: ['#39ff14', '#ffffff'], a_abduct: ['#8b5cf6', '#00f5ff'], a_hive: ['#ff2a85', '#ffa600'], m_rift: ['#d946ef', '#7c4dff'], m_blink: ['#7dd3fc', '#a8b8ff'], m_chrono: ['#f4c430', '#2ec4b6'] };

/* small reusable builders */
const flicker = (o, s0, sp = 9, ph = 0) => (x, t) => x.scale.set(s0 * (.85 + .15 * Math.sin(t * sp + ph)), s0 * (1 + .25 * Math.sin(t * sp * 1.3 + ph * 2)), 1);
const spin = (ax, sp) => (o, t) => { o.rotation[ax] = t * sp };
const bob = (y0, a, sp, ph = 0) => (o, t) => { o.position.y = y0 + Math.sin(t * sp + ph) * a };
const orbit = (r, y0, sp, ph, a = .06, tilt = 0) => (o, t) => { const q = t * sp + ph; o.position.set(Math.cos(q) * r, y0 + Math.sin(q * 2.3) * a + Math.sin(q) * tilt, Math.sin(q) * r) };
const flame = (k, c, c2, s, p) => { const g = grp(p); const a = sprite(c, [s * .8, s * 1.3], .9), b = sprite(c2, [s * .45, s * .8], .95); a.position.y = s * .35; b.position.y = s * .25; g.add(a, b); k.an(a, flicker(a, s * .8, 11, p[0] * 9)); k.an(b, flicker(b, s * .45, 15, p[2] * 7)); return g };

const SK = {};
/* =====================================================================================================
   HUMANS
   ===================================================================================================== */
/* Bastion Marshal: bronze siege plate. A tower shield on the free arm, battlement pauldrons and a siege standard in the seat's
   colour on his back. Capstone: a war brazier burns atop the standard, two pennants flank it, the shield's chevron flares */
SK.h_bastion = (S, u, h0, g) => { const k = kit(S, g, u, 'h_bastion'), { R, body, armR, armL, top, fs } = k, [c, c2] = COL.h_bastion;
  const bronze = metal('#a06a2c', '#000000', 0, .9, .36), gold = metal('#e0b050', '#4a2a00', .35, 1, .28), hot = glow(c, 1, null, 2.2);
  const sh = grp([fs * (R.hx + .1), R.hy + .16, R.hz + .1], [0, fs * .45, 0]), CH = shape('chev', [[-.17, -.02], [0, .15], [.17, -.02], [.17, -.12], [0, .05], [-.17, -.12]]);
  sh.add(mesh(shape('pav', [[-.24, -.42], [.24, -.42], [.24, .28], [0, .43], [-.24, .28]], .05, .02), bronze), mesh(shape('pavr', [[-.28, -.47], [.28, -.47], [.28, .3], [0, .49], [-.28, .3]], .03), gold, [0, 0, -.025]));
  sh.add(mesh(CH, top ? glow(c2, 1, null, 2.6) : hot, [0, .04, .052]), mesh(CH, hot, [0, -.16, .052]), mesh(ball(.05, 1), gold, [0, -.31, .05])); if (top) sh.add(sprite(c, .9, .45, null, [0, -.05, .1]));
  k.hand.add(k.pc(sh));
  for (const s of [-1, 1]) { const p = grp([s * (R.shx + .03), R.shy + .07, -.01]); p.add(mesh(box(.22, .07, .22), bronze), mesh(box(.24, .02, .24), gold, [0, -.04, 0])); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.add(mesh(box(.055, .065, .055), bronze, [a * .08, .065, b * .08])); (s < 0 ? armR : armL).add(k.pc(p)) }
  const st = grp([-fs * .07, R.hip - .3, R.back - .08], [-.1, 0, fs * .05]); st.add(mesh(cyl(.024, .03, 2.05), gold, [0, 1.02, 0]), mesh(cone(.055, .2, 4), gold, [0, 2.14, 0]), mesh(cyl(.018, .018, .78), gold, [0, 1.86, 0], [0, 0, P2]));
  const flag = grp([0, 1.86, 0]), fm = mesh(plane(.66, .82, -.42), cloth(k.pcol, T_TOWER()), [0, 0, -.02]), fe = mesh(plane(.66, .82, -.42), glow(c, .9, T_TOWERG(), 2), [0, 0, -.03]); fe.rotation.y = Math.PI; flag.add(fm, fe); st.add(flag);
  k.an(flag, (o, t) => { o.rotation.x = .06 + Math.sin(t * 1.6) * .05; o.rotation.y = Math.sin(t * 1.1) * .12 });
  if (top) { const br = grp([0, 2.26, 0]); br.add(mesh(cyl(.12, .05, .11, 8), bronze), mesh(tor(.12, .02, TAU, 16), gold, [0, .055, 0], [P2, 0, 0]), flame(k, c, c2, .45, [0, .06, 0]), sprite(c, 1.2, .45, null, [0, .2, 0])); st.add(br);
    for (const s of [-1, 1]) { const p = grp([s * .1, .3, 0], [0, 0, -s * .24]); p.add(mesh(cyl(.014, .018, 1.4), gold, [0, .7, 0]), mesh(cone(.035, .12, 4), gold, [0, 1.44, 0])); const pf = mesh(shape('pen', [[0, 0], [.38, -.09], [0, -.22]]), cloth(k.pcol), [0, 1.36, 0], [0, s < 0 ? Math.PI : 0, 0]); p.add(pf, mesh(shape('pen', [[0, 0], [.38, -.09], [0, -.22]]), glow(c, .5, null, 1.6), [0, 1.36, .004], [0, s < 0 ? Math.PI : 0, 0])); k.an(pf, (o, t) => { o.rotation.x = Math.sin(t * 3 + s) * .25 }); st.add(p) } }
  body.add(k.pc(st)) };

/* Crown Duelist: cold steel and carmine. A rapier in the free hand and a fan of five spectral blades spread behind the shoulders
   like a crown of swords; a thin carmine circlet floats over the head. Capstone: nine blades in a half wheel that ripples, tip glints */
SK.h_duelist = (S, u, h0, g) => { const k = kit(S, g, u, 'h_duelist'), { R, body, top, fs } = k, [c, c2] = COL.h_duelist;
  const steel = metal('#e8edf5', '#000000', 0, 1, .18), red = metal('#8a0018', c, .6, .6, .35);
  const rp = grp([fs * R.hx, R.hy, R.hz + .02], [.5, 0, -fs * .1]); rp.add(mesh(cyl(.007, .016, 1.15, 4), steel, [0, .62, 0]), mesh(cyl(.006, .006, 1.1, 3), glow(c, .9, null, 2.4), [0, .62, .014]), mesh(tor(.06, .008, 4, 12), steel, [0, .06, 0], [0, P2, 0]), mesh(box(.18, .02, .02), steel, [0, .06, 0]), mesh(ball(.025), red, [0, -.06, 0]), sprite(c, .35, .5, null, [0, 1.2, 0]));
  k.hand.add(k.pc(rp));
  const n = top ? 9 : 5, span = top ? Math.PI * .95 : 1.7, L = top ? 1.05 : .9, fan = grp([0, R.shy - .02, R.back - .1], [-.25, 0, 0]), BL = blade(L, .15), core = blade(L - .1, .05);
  for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * span, b = grp(null, [0, 0, a]); b.add(mesh(BL, glow(c, .75, null, 1.8), [0, .12, 0]), mesh(core, glow(c2, .95, null, 2), [0, .16, .005])); if (top) b.add(sprite(c2, .28, .9, null, [0, L + .15, 0]));
    k.an(b, (o, t) => { o.rotation.z = a + Math.sin(t * 2 + i * .7) * (top ? .05 : .03); o.scale.setScalar(1 + Math.sin(t * 2.4 - i * .6) * .05) }); fan.add(b) }
  fan.add(sprite(c, 1.2, .35, null, [0, .2, -.02])); body.add(k.pc(fan));
  const ci = grp([0, R.top + .14, R.hzH]); ci.add(mesh(tor(.2, .012, TAU, 40), glow(c, 1, null, 2.2), null, [P2 - .25, 0, 0])); if (top) ci.add(mesh(tor(.26, .008, TAU, 40), glow(c2, .9, null, 2), null, [P2 + .2, 0, 0]));
  k.an(ci, (o, t) => { o.rotation.y = t * .8; o.position.y = R.top + .14 + Math.sin(t * 1.5) * .03 }); body.add(k.pc(ci)) };

/* Oathkeeper: alabaster and aquamarine. A rayed sun halo behind the head and a tall lantern staff in the free hand.
   Capstone: wings of light open from the back and a second halo ring turns the other way */
SK.h_oath = (S, u, h0, g) => { const k = kit(S, g, u, 'h_oath'), { R, body, top, fs } = k, [c, c2] = COL.h_oath;
  const gold = metal('#efe2b8', '#3a3010', .3, .9, .25);
  const ha = grp([0, R.head + .08, R.back - .1]), d = mesh(plane(1.1, 1.1), glow(c, .95, T_RAYS(), 1.8)); ha.add(d, sprite(c2, 1.1, .35)); k.an(d, spin('z', .3));
  if (top) { const d2 = mesh(plane(1.5, 1.5), glow(c2, .7, T_RAYS(), 1.6), [0, 0, -.01]); ha.add(d2); k.an(d2, spin('z', -.22)) }
  body.add(k.pc(ha));
  const sf = grp([fs * (R.hx + .02), R.hy, R.hz + .04], [.08, 0, -fs * .05]); sf.add(mesh(cyl(.022, .026, 2.1), gold, [0, .5, 0]), mesh(box(.3, .035, .035), gold, [0, 1.42, 0]), mesh(tor(.1, .012, TAU, 20), gold, [0, 1.62, 0]), mesh(cone(.04, .18, 6), gold, [0, 1.85, 0]));
  const lan = grp([0, 1.62, 0]); lan.add(mesh(oct(.06), glow(c2, 1, null, 2.4)), sprite(c, .55, .8)); k.an(lan, spin('y', 1.2)); sf.add(lan); k.hand.add(k.pc(sf));
  if (top) { const FE = shape('feather', [[0, 0], [.06, .12], [.05, .7], [0, .82], [-.05, .7], [-.04, .12]]);
    for (const s of [-1, 1]) { const w = grp([s * .12, R.shy + .02, R.back - .06]); for (let i = 0; i < 6; i++) w.add(mesh(FE, glow(i % 2 ? c : c2, .7, null, 1.7), null, [0, 0, -s * (.25 + i * .2)], 1.25 - i * .06));
      k.an(w, (o, t) => { o.rotation.y = s * (.35 + Math.sin(t * 1.4) * .12); o.rotation.z = Math.sin(t * 1.4) * .05 * s }); body.add(k.pc(w)) } } };

/* =====================================================================================================
   DEMONS
   ===================================================================================================== */
/* Pit Tyrant: obsidian and magma. A crown of molten spikes, spiked magma pauldrons and a huge maul in the free claw.
   Capstone: the crown and the maul head burn, three molten rocks orbit the shoulders */
SK.d_tyrant = (S, u, h0, g) => { const k = kit(S, g, u, 'd_tyrant'), { R, body, armR, armL, top, fs } = k, [c, c2] = COL.d_tyrant;
  const obs = metal('#2a1612', '#000000', 0, .6, .45), mag = metal('#3a1000', c, 2.2, .3, .6);
  const cr = grp([0, R.head + .2, R.hzH]); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, h = i % 2 ? .22 : .34; cr.add(mesh(cone(.045, h, 5), i % 2 ? obs : mag, [Math.sin(a) * .17, h / 2, Math.cos(a) * .17], [Math.cos(a) * .25, 0, -Math.sin(a) * .25])) } cr.add(mesh(tor(.17, .03, TAU, 20), mag, null, [P2, 0, 0]));
  if (top) for (let i = 0; i < 7; i += 2) { const a = i / 7 * TAU; cr.add(flame(k, c, c2, .22, [Math.sin(a) * .2, .36, Math.cos(a) * .2])) }
  body.add(k.pc(cr));
  for (const s of [-1, 1]) { const p = grp([s * (R.shx + .06), R.shy + .1, 0]); p.add(mesh(ball(.16, 0), obs, null, null, [1, .7, 1]), mesh(ball(.12, 0), mag, [0, .02, 0], null, [1, .6, 1])); for (let i = 0; i < 3; i++) p.add(mesh(cone(.04, .3, 5), obs, [s * .06, .1, (i - 1) * .1], [0, 0, -s * (.5 + i * .15)])); (s < 0 ? armR : armL).add(k.pc(p)) }
  const ml = grp([fs * R.hx, R.hy, R.hz + .05], [.35, 0, -fs * .15]); ml.add(mesh(cyl(.035, .04, 1.4, 6), obs, [0, .35, 0]), mesh(box(.42, .26, .26), obs, [0, 1.1, 0]), mesh(box(.44, .07, .28), mag, [0, 1.1, 0]));
  for (const [a, b, r] of [[.22, 0, [0, 0, -P2]], [-.22, 0, [0, 0, P2]], [0, .14, [P2, 0, 0]], [0, -.14, [-P2, 0, 0]]]) ml.add(mesh(cone(.06, .18, 5), obs, [a, 1.1, b], r));
  if (top) ml.add(sprite(c, .9, .7, null, [0, 1.1, 0]), flame(k, c, c2, .3, [0, 1.22, 0]));
  k.hand.add(k.pc(ml));
  if (top) for (let i = 0; i < 3; i++) { const r = mesh(ball(.08, 0), mag); r.add(sprite(c, .4, .6)); k.an(r, orbit(.62, R.shy + .1, 1.3, i / 3 * TAU, .1)); body.add(k.pc(r)) } };

/* Soul Reaper: void indigo and soul teal. A great scythe in the free claw with a teal edge and three soul wisps circling.
   Capstone: a ghost blade doubles the scythe, a soul lantern hangs from the belt and six wisps circle */
SK.d_reaper = (S, u, h0, g) => { const k = kit(S, g, u, 'd_reaper'), { R, body, top, fs } = k, [c, c2] = COL.d_reaper;
  const dark = metal('#1a1426', '#000000', 0, .7, .4), edge = glow(c, 1, null, 2.4), steel = metal('#3a3850', c2, .5, 1, .22), EDGE = crescent('scye', 1.05, .2, .05);
  const sc = grp([fs * R.hx, R.hy, R.hz], [.12, 0, -fs * .1]); sc.add(mesh(cyl(.026, .03, 2.2, 6), dark, [0, .5, 0]), mesh(tor(.04, .012, TAU, 10), steel, [0, 1.5, 0], [P2, 0, 0]), mesh(cone(.04, .16, 5), steel, [0, -.66, 0], [Math.PI, 0, 0]));
  const bl = grp([0, 1.56, 0], [0, fs < 0 ? 0 : Math.PI, -.12], 1.35); bl.add(mesh(crescent('scy', 1.05, .2), steel), mesh(EDGE, edge, [0, 0, .018]), mesh(EDGE, edge, [0, 0, -.018]));
  if (top) { const gb = mesh(crescent('scyg', 1.4, .34, .34), glow(c, .45, null, 1.8), [0, .1, -.02]); bl.add(gb); k.an(gb, (o, t) => o.scale.setScalar(1 + Math.sin(t * 3) * .04)) }
  bl.scale.setScalar(1.35); sc.add(bl, sprite(c, .9, .5, null, [-fs * .7, 1.5, 0])); k.hand.add(k.pc(sc));
  const nw = top ? 6 : 3; for (let i = 0; i < nw; i++) { const w = grp(); w.add(sprite(c, .42, .95), sprite(c2, .8, .55)); k.an(w, orbit(.55 + (i % 2) * .15, 1.0 + (i % 3) * .3, 1.1 + (i % 2) * .3, i / nw * TAU, .12)); body.add(k.pc(w)) }
  if (top) { const ln = grp([-fs * .26, R.hip - .05, .12]); ln.add(mesh(cyl(.005, .005, .2, 3), dark, [0, -.1, 0]), mesh(oct(.07), glow(c, 1, null, 2.2), [0, -.26, 0]), sprite(c, .55, .8, null, [0, -.26, 0])); k.an(ln, (o, t) => { o.rotation.z = Math.sin(t * 2) * .2 }); body.add(k.pc(ln));
    body.add(k.pc(sprite(c2, [2.2, 2.6], .35, null, [0, 1.5, R.back - .2]))) } };

/* a scythe crescent: points along the outer curve, then back along the inner (cutting) edge; th sets the width */
const crescent = (k, len, th, edge = 0) => shape(k, (() => { const P = [], n = 14, yo = t => .3 * len * Math.sin(Math.PI * t * .85) - .5 * len * t * t * t, yi = t => yo(t) - th * Math.pow(1 - t, .7);
  for (let i = 0; i <= n; i++) { const t = i / n; P.push([len * t, edge ? yi(t) + edge * Math.pow(1 - t, .5) : yo(t)]) } for (let i = n; i >= 0; i--) { const t = i / n; P.push([len * t, yi(t)]) } return P })(), edge ? 0 : .03);
/* Covenant Warlock: blood and bone. An open grimoire floats before the chest, a vertical ritual circle turns behind the
   back and a bone crown holds a watching eye. Capstone: a second, larger circle counter-turns and three eyes orbit */
const eye = (c, s) => { const e = grp(); e.add(mesh(ball(s, 1), metal('#f4ead5', '#000000', 0, .1, .4)), mesh(ball(s * .55, 1), glow(c, 1, null, 2.4), [0, 0, s * .6], null, [1, 1, .4]), sprite(c, s * 6, .6)); return e };
SK.d_covenant = (S, u, h0, g) => { const k = kit(S, g, u, 'd_covenant'), { R, body, top } = k, [c, c2] = COL.d_covenant;
  const bone = metal('#e8dcc0', '#000000', 0, .1, .5), leather = metal('#4a0a10', '#000000', 0, .2, .6), page = metal('#f4ead5', c, .25, 0, .8);
  const bk = grp([0, R.hip + .25, .5]); for (const s of [-1, 1]) { const h = grp(null, [0, s * .45, 0]); h.add(mesh(box(.26, .34, .03), leather, [s * .13, 0, 0]), mesh(box(.23, .3, .02), page, [s * .12, 0, .022])); bk.add(h) }
  bk.add(sprite(c, .7, .8, null, [0, .25, .05]), mesh(plane(.3, .3), glow(c, 1, T_STAR5(), 2), [0, .3, .02], [-.4, 0, 0])); bk.rotation.x = -.6; k.an(bk, bob(R.hip + .25, .05, 1.6)); body.add(k.pc(bk));
  const ring = grp([0, R.shy + .05, R.back - .18]), r1 = mesh(plane(1.7, 1.7), glow(c, .85, T_STAR5(), 2)); ring.add(r1, sprite(c, 1.4, .3)); k.an(r1, spin('z', .4));
  if (top) { const r2 = mesh(plane(2.4, 2.4), glow(c2, .5, T_STAR5(), 1.4), [0, 0, -.02]); ring.add(r2); k.an(r2, spin('z', -.25)) } body.add(k.pc(ring));
  const cr = grp([0, R.head + .28, R.hzH]); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; cr.add(mesh(cone(.025, .16, 4), bone, [Math.sin(a) * .15, .06, Math.cos(a) * .15])) } cr.add(mesh(tor(.15, .02, TAU, 18), bone, null, [P2, 0, 0])); const ce = eye(c, .06); ce.position.set(0, .14, .05); cr.add(ce); k.an(ce, bob(.14, .02, 2)); body.add(k.pc(cr));
  if (top) for (let i = 0; i < 3; i++) { const e = eye(c, .07), ob = orbit(.7, R.shy + .1, .7, i / 3 * TAU, .15); k.an(e, (o, t) => { ob(o, t); o.lookAt(0, o.position.y, 0); o.rotateY(Math.PI) }); body.add(k.pc(e)) } };

/* =====================================================================================================
   ALIENS
   ===================================================================================================== */
/* Starbreaker: white alloy and reactor green. A long siege lance-cannon rides the shoulder, coils glowing, and a reactor
   cell hums on the back. Capstone: a second cannon on the other shoulder, both muzzles charging, a targeting ring turns overhead */
const cannon = (k, c, c2, s) => { const alloy = metal('#e8f0ea', '#000000', 0, .8, .25), dark = metal('#20302a', '#000000', 0, .8, .35), cg = glow(c, 1, null, 2.4), g = grp();
  g.add(mesh(box(.2, .18, .34), alloy), mesh(cyl(.07, .085, 1.15, 10), alloy, [0, .02, .55], [P2, 0, 0]), mesh(cyl(.045, .045, 1.2, 8), dark, [0, .02, .6], [P2, 0, 0]));
  for (let i = 0; i < 3; i++) g.add(mesh(tor(.09, .014, TAU, 16), cg, [0, .02, .3 + i * .26]));
  const mz = sprite(c, .4, .9, null, [0, .02, 1.18]); g.add(mz, sprite(c2, .18, 1, null, [0, .02, 1.18])); k.an(mz, (o, t) => o.scale.setScalar(.35 + .12 * Math.sin(t * 5 + s)));
  return g };
SK.a_lance = (S, u, h0, g) => { const k = kit(S, g, u, 'a_lance'), { R, body, top, fs } = k, [c, c2] = COL.a_lance, tilt = R.crouch ? .05 : -.18;
  const c1 = grp([fs * (R.shx + .12), R.shy + .22, -.05], [tilt, fs * .05, 0]); c1.add(cannon(k, c, c2, 0)); body.add(k.pc(c1));
  const re = grp([0, R.shy - .1, R.back - .12], [R.crouch ? -.9 : 0, 0, 0]); re.add(mesh(hexG(.17, .12), metal('#e8f0ea', '#000000', 0, .8, .25)), mesh(hexG(.12, .14), glow(c, 1, null, 2), [0, 0, -.01]), sprite(c, .8, .5, null, [0, 0, -.1])); body.add(k.pc(re));
  if (top) { const c3 = grp([-fs * (R.shx + .12), R.shy + .22, -.05], [tilt, -fs * .05, 0]); c3.add(cannon(k, c, c2, 2)); body.add(k.pc(c3));
    for (const cc of [c1, c3]) { const ch = sprite(c, .7, .7, null, [0, .02, 1.25]); k.an(ch, (o, t) => o.scale.setScalar(.5 + .35 * (t * 1.3 % 1))); cc.add(ch) }
    const tg = grp([0, R.top + .25, R.hzH]); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; tg.add(mesh(oct(.06), glow(c, 1, null, 2), [Math.cos(a) * .42, 0, Math.sin(a) * .42], null, [1, 1.8, 1])) } tg.add(mesh(tor(.42, .01, TAU, 40), glow(c, .8, null, 2), null, [P2, 0, 0])); k.an(tg, spin('y', 1)); body.add(k.pc(tg)) } };

/* Abductor: violet hull, cyan light. A small saucer hovers over the head with a tractor beam, three wrist blades on the claw.
   Capstone: a larger saucer with a turning ring of lights and two scout drones circling */
const saucer = (k, c, c2, s) => { const hull = metal('#6a6f86', '#000000', 0, 1, .22), g = grp();
  g.add(mesh(ball(.3, 2), hull, null, null, [1, .22, 1]), mesh(ball(.13, 2), glow(c2, .85, null, 1.6), [0, .05, 0], null, [1, .7, 1]), mesh(tor(.3, .018, TAU, 40), glow(c, 1, null, 2.2), null, [P2, 0, 0]));
  const lights = grp(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; lights.add(sprite(i % 2 ? c : c2, .12, 1, null, [Math.cos(a) * .3, -.02, Math.sin(a) * .3])) } g.add(lights); k.an(lights, spin('y', 2 + s)); g.scale.setScalar(s); return g };
SK.a_abduct = (S, u, h0, g) => { const k = kit(S, g, u, 'a_abduct'), { R, body, top, fs } = k, [c, c2] = COL.a_abduct, s = top ? 1.45 : 1, y0 = R.top + .45;
  const sa = grp([0, y0, R.hzH]), sc = saucer(k, c, c2, s); sa.add(sc);
  const beam = mesh(geo('beam', () => new T.CylinderGeometry(.06, .34, 1, 24, 1, true).translate(0, -.5, 0)), glow(c2, .22, null, 1.4), [0, -.02, 0], null, [s, .55 * s, s]); sa.add(beam);
  k.an(sa, (o, t) => { o.position.y = y0 + Math.sin(t * 1.7) * .05; sc.rotation.z = Math.sin(t * 1.3) * .08; beam.scale.x = beam.scale.z = s * (1 + Math.sin(t * 6) * .05) }); body.add(k.pc(sa));
  const wb = R.arms ? grp([fs * (R.hx + .02), R.hy + .05, R.hz]) : grp([fs * (R.hx + .02), R.hy, R.hz + .05], [-.6, 0, 0]); for (let i = 0; i < 3; i++) wb.add(mesh(blade(.42, .07), glow(i === 1 ? c2 : c, .9, null, 2), [0, 0, (i - 1) * .05], [-.5, fs * P2, fs * (.15 + i * .12)])); (R.arms ? k.hand : body).add(k.pc(wb));
  if (top) for (let i = 0; i < 2; i++) { const d = saucer(k, c, c2, .32), ob = orbit(.75, R.shy + .3, 1.4, i * Math.PI, .1, .15); k.an(d, (o, t) => { ob(o, t); o.rotation.z = .3 }); body.add(k.pc(d)) } };

/* Hive Overmind: magenta chitin and amber honey. A crest of glowing hex plates fans over the back and four drones buzz round.
   Capstone: four insect wings whir from the back and eight drones swarm */
const bug = (k, c, c2) => { const g = grp(), sh = metal('#2a0a1a', c, .5, .5, .4); g.add(mesh(ball(.045, 0), sh, null, null, [1, 1, 1.5]), sprite(c2, .14, .9)); const w = mesh(plane(.12, .05), glow(c2, .6, null, 1.6), [0, .03, 0], [P2, 0, 0]); g.add(w); k.an(w, (o, t) => o.scale.x = .4 + .6 * Math.abs(Math.sin(t * 40))); return g };
SK.a_hive = (S, u, h0, g) => { const k = kit(S, g, u, 'a_hive'), { R, body, top } = k, [c, c2] = COL.a_hive;
  const chit = metal('#3a0a22', '#000000', 0, .5, .35), fan = grp([0, R.shy + .1, R.back - .12], [R.crouch ? -.15 : -.35, 0, 0]), cells = [];
  [[0, 0], [-.27, .16], [.27, .16], [0, .32], [-.27, .48], [.27, .48], [0, .64], [-.54, .32], [.54, .32]].forEach(([x, y], i) => { const cell = grp([x, y, 0]); cell.add(mesh(hexG(.16, .05), chit, null, [0, 0, P2 / 3]), mesh(hexG(.12, .06), glow(i % 3 ? c2 : c, .9, null, 1.8), [0, 0, .005], [0, 0, P2 / 3])); fan.add(cell); cells.push(cell) });
  k.an(fan, (o, t) => cells.forEach((x, i) => x.position.z = Math.sin(t * 3 - i * .7) * .03)); fan.add(sprite(c, 1.4, .3, null, [0, .32, -.05])); body.add(k.pc(fan));
  const nb = top ? 8 : 4; for (let i = 0; i < nb; i++) { const b = bug(k, c, c2), ob = orbit(.55 + (i % 3) * .14, .9 + (i % 4) * .3, 1.6 + (i % 2) * .7, i / nb * TAU, .18, .1); k.an(b, (o, t) => { ob(o, t); o.rotation.y = -(t * (1.6 + (i % 2) * .7) + i / nb * TAU) }); body.add(k.pc(b)) }
  if (top) { const WG = shape('iw', [[0, 0], [.18, .1], [.9, .2], [1.1, .1], [.9, -.04], [.2, -.06]]);
    for (const s of [-1, 1]) for (let j = 0; j < 2; j++) { const w = grp([s * .1, R.shy + .2 - j * .16, R.back - .1]); w.add(mesh(WG, glow(j ? c2 : c, .5, null, 1.5), null, null, [s, j ? .8 : 1, 1])); w.rotation.set(0, s * -.3, (j ? .05 : .55) * s); k.an(w, (o, t) => { o.rotation.x = Math.sin(t * 30 + j) * .25 }); body.add(k.pc(w)) } } };

/* =====================================================================================================
   MAGES
   ===================================================================================================== */
/* Riftwarden: violet void. A jagged tear of light hangs behind him, taller than his hat, and obsidian shards drift round.
   Capstone: the tear opens into a ringed portal with a turning vortex, and more shards orbit */
SK.m_rift = (S, u, h0, g) => { const k = kit(S, g, u, 'm_rift'), { R, body, top } = k, [c, c2] = COL.m_rift;
  const obs = metal('#140a1e', c2, .5, .9, .2), rf = grp([0, R.hip - .1, R.back - .3]);
  const CR = [[-.06, 0], [.1, .35], [-.08, .7], [.14, 1.05], [-.05, 1.4], [.08, 1.8], [0, 2.05], [-.02, 1.8], [-.16, 1.42], [.04, 1.05], [-.18, .7], [.02, .35]];
  const ra = mesh(shape('rift', CR), glow(c, .95, null, 2), null, null, [1.6, 1, 1]), rb = mesh(shape('rift', CR), glow('#ffffff', .9, null, 1.4), [0, 0, .01], null, [.6, .97, 1]); rf.add(ra, rb, sprite(c, [1.2, 2.6], .45, null, [0, 1.05, -.02]));
  k.an(ra, (o, t) => o.scale.x = 1.6 + Math.sin(t * 7) * .15 + Math.sin(t * 13) * .08);
  if (top) { const po = grp([0, 1.15, -.05]), vx = mesh(disc(.72), glow(c2, .9, T_SPIRAL(), 1.8)); po.add(vx, mesh(tor(.74, .03, TAU, 48), glow(c, 1, null, 2.2)), mesh(tor(.8, .012, TAU, 48), glow(c2, .8, null, 2))); k.an(vx, spin('z', -1.6)); rf.add(po) }
  body.add(k.pc(rf));
  const n = top ? 7 : 4; for (let i = 0; i < n; i++) { const sh = mesh(oct(.09 + (i % 3) * .03), obs, null, null, [1, 1.9, 1]), ob = orbit(.6 + (i % 2) * .18, .8 + (i % 3) * .35, .6 + (i % 2) * .25, i / n * TAU, .1); sh.add(sprite(c, .3, .5)); k.an(sh, (o, t) => { ob(o, t); o.rotation.y = t * 1.5 + i; o.rotation.z = .4 }); body.add(k.pc(sh)) } };

/* Starblade: night steel and starlight blue. Two crystal swords hover crossed behind the back and a four-point star burns
   over the hat. Capstone: the swords grow and a ring of eight star shards wheels round at shoulder height */
SK.m_blink = (S, u, h0, g) => { const k = kit(S, g, u, 'm_blink'), { R, body, top } = k, [c, c2] = COL.m_blink;
  const cry = metal('#6ab4ff', '#2a6bff', .7, .3, .08), L = top ? 1.6 : 1.3, x = grp([0, R.shy - .25, R.back - .18], [-.12, 0, 0]), hilt = metal('#1c2240', '#000000', 0, 1, .3);
  for (const s of (top ? [-1, 1, -.55, .55] : [-1, 1])) { const big = Math.abs(s) === 1, l = big ? L : L * .75, sw = grp(null, [0, 0, s * .5]); sw.add(mesh(blade(l, .17, .04), cry, [0, .08, 0]), mesh(blade(l * 1.05, .3), glow('#3d7bff', .45, null, 1.3), [0, .05, -.03]), mesh(box(.32, .05, .06), hilt, [0, .06, 0]), mesh(cyl(.02, .02, .2, 5), hilt, [0, -.05, 0]), mesh(ball(.04), glow(c2, 1, null, 2.4), [0, -.17, 0]), sprite(c, .3, .9, null, [0, l + .1, 0])); x.add(sw) }
  x.add(sprite('#3d7bff', 1.3, .35, null, [0, .7, -.05]));
  k.an(x, (o, t) => { o.position.y = R.shy - .25 + Math.sin(t * 1.5) * .04 }); body.add(k.pc(x));
  const st = sprite(c, .7, 1, T_STAR4(), [0, R.top + .12, R.hzH]); st.add(sprite(c2, .5, .5)); k.an(st, (o, t) => { o.scale.setScalar(.6 + .15 * Math.sin(t * 4)); o.material.rotation = t * .5 }); body.add(k.pc(st));
  if (top) { const rg = grp([0, R.shy + .05, 0]); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, s = mesh(oct(.05), cry, [Math.cos(a) * .7, 0, Math.sin(a) * .7], null, [1, 2.2, 1]); s.add(sprite(c, .3, .8)); rg.add(s) } k.an(rg, (o, t) => { o.rotation.y = t * 1.2; o.rotation.z = Math.sin(t * .8) * .12 }); body.add(k.pc(rg)) } };

/* Chronomancer: gold and teal. A great clock face stands behind him with hands that tick, an hourglass floats at his side.
   Capstone: two armillary rings wheel round him on tilted axes */
SK.m_chrono = (S, u, h0, g) => { const k = kit(S, g, u, 'm_chrono'), { R, body, top, fs } = k, [c, c2] = COL.m_chrono;
  const gold = metal('#e8b830', '#3a2400', .35, 1, .25), cl0 = grp([0, R.shy + .08, R.back - .2]);
  cl0.add(mesh(plane(1.6, 1.6), glow(c, .9, T_DIAL(), 1.8)), mesh(tor(.8, .025, TAU, 48), gold), sprite(c2, 1.3, .25));
  const hm = grp([0, 0, .02]), hh = grp([0, 0, .02]); hm.add(mesh(box(.03, .6, .012), glow(c2, 1, null, 2.2), [0, .3, 0])); hh.add(mesh(box(.05, .38, .012), glow(c2, 1, null, 2.2), [0, .19, 0])); cl0.add(hm, hh, mesh(ball(.05), gold, [0, 0, .03]));
  k.an(hm, (o, t) => o.rotation.z = -Math.floor(t) / 60 * TAU * 5); k.an(hh, (o, t) => o.rotation.z = -t / 60 * TAU); body.add(k.pc(cl0));
  const hg = grp([fs * (R.hx + .32), R.hip + .35, .15]); hg.add(mesh(cone(.1, .18, 12), glow(c2, .8, null, 1.8), [0, -.1, 0], [Math.PI, 0, 0]), mesh(cone(.1, .18, 12), glow(c2, .35, null, 1.4), [0, .1, 0]), mesh(cyl(.13, .13, .025, 12), gold, [0, .2, 0]), mesh(cyl(.13, .13, .025, 12), gold, [0, -.2, 0]));
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; hg.add(mesh(cyl(.01, .01, .4, 4), gold, [Math.cos(a) * .11, 0, Math.sin(a) * .11])) }
  k.an(hg, (o, t) => { o.position.y = R.hip + .35 + Math.sin(t * 1.3) * .05; const f = t % 6; o.rotation.z = f > 5.5 ? (f - 5.5) * 2 * Math.PI : 0; o.rotation.y = t * .4 }); body.add(k.pc(hg));
  if (top) for (let i = 0; i < 2; i++) { const r = grp([0, R.hip + .2, 0], [i ? .5 : -.4, 0, i ? .3 : -.2]); r.add(mesh(tor(.85 + i * .12, .018, TAU, 56), i ? glow(c2, 1, null, 2) : gold, null, [P2, 0, 0])); for (let j = 0; j < 4; j++) { const a = j / 4 * TAU; r.add(sprite(i ? c2 : c, .16, 1, null, [Math.cos(a) * (.85 + i * .12), 0, Math.sin(a) * (.85 + i * .12)])) }
    k.an(r, (o, t) => o.rotation.y = t * (i ? -.7 : .5)); body.add(k.pc(r)) } };
/* ---------- register ---------- */
V3.ascSkin = Object.assign(V3.ascSkin || {}, Object.fromEntries(Object.entries(SK).map(([id, f]) => [id, { build: f, beat }])));
}

