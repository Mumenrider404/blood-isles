/* === RACE: ghost === */
/* Lord path looks for the Night Phantoms (Ajarn Khamnin, the Skull-Binder, model glord). scene.js calls
   V3.ascSkin[path].build(S, u, h0, g) once a Lord's path is visible to the viewer: S is an empty group inside the Lord's model
   g, in the model's own units (feet at 0, facing +z, the Lord's left hand at +x holds the skull, the right hand at -x holds
   the incense, the clay pot hangs on the right hip).
     g_siege     Pillar-Hex Sorcerer: a carved spirit-post on his back wrapped in seat-colour cloth, two hovering stakes, his
                 tattoo marks glow green. Capstone: three posts in a fan with wax candles burning, a cracked amber ring at his feet
     g_assassin  Death-Whisper: a pointed red cowl and a great spectral skull hanging over his left shoulder with a green
                 candle. Capstone: the skull grows and opens its jaw, a ring of small red-eyed skulls wheels round his head
     g_support   Spirit-Pot Master: a carrying pole across his shoulders with two sealed clay pots and paper lanterns, a ring of
                 raw thread and talismans at his waist. Capstone: the seals open and spirits rise, a procession of lanterns circles him
   Same structure as ascskin-a.js: a rig that copies the Lord's lean and twist, shared geometry and materials marked keep,
   per-Lord state in a WeakMap, one tick chained on V3.fxTick, and beat(e, v, 'pre'|'pick'|'top'|'end') called by
   ascfx-ghost.js so the look is hidden while a show builds and materializes on its flash. All marks are original geometric
   shapes: no real script, yantra, temple or person. */
{
const T = THREE, P2 = Math.PI / 2, TAU = Math.PI * 2, K = V3.kit;
const lin = c => new T.Color(c).convertSRGBToLinear();
const cl = x => Math.max(0, Math.min(1, x)), backOut = x => { const s = 2.2; x -= 1; return 1 + x * x * ((s + 1) * x + s) };
const keep = m => { m.userData.keep = 1; return m };
const MC = {}, GC = {}, TC = {};
const solid = (c, e = '#000000', ei = 0, m = .1, r = .8) => MC[['m', c, e, ei, m, r].join()] ??= keep(new T.MeshStandardMaterial({ color: lin(c), emissive: lin(e), emissiveIntensity: ei, metalness: m, roughness: r }));
const glow = (c, o = 1, map = null, k = 1.6) => MC[['g', c, o, map ? map.uuid : '', k].join()] ??= keep(new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(k), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false, map }));
const cloth = (c, map = null, e = 0) => MC[['c', c, map ? map.uuid : '', e].join()] ??= keep(new T.MeshStandardMaterial({ color: lin(c), emissive: lin(c), emissiveIntensity: e, roughness: .85, metalness: 0, side: T.DoubleSide, map }));
const spm = (c, o = .85, map = null) => MC[['s', c, o, map ? map.uuid : ''].join()] ??= keep(new T.SpriteMaterial({ map: map || M.halo, color: lin(c).multiplyScalar(1.4), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
const geo = (k, f) => GC[k] ??= f();
const tex = (k, w, h, f) => TC[k] ??= (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.strokeStyle = q.fillStyle = '#fff'; q.lineCap = q.lineJoin = 'round'; f(q, w, h); return new T.CanvasTexture(c) })();
const mesh = (g, m, p, r, s) => { const o = new T.Mesh(g, m); if (p) o.position.set(...p); if (r) o.rotation.set(...r); if (s !== undefined) typeof s === 'number' ? o.scale.setScalar(s) : o.scale.set(...s); if (m.blending !== T.AdditiveBlending) o.castShadow = true; return o };
const sprite = (c, s, o, map, p) => { const x = new T.Sprite(spm(c, o, map)); typeof s === 'number' ? x.scale.setScalar(s) : x.scale.set(s[0], s[1], 1); if (p) x.position.set(...p); return x };
const grp = (p, r) => { const o = new T.Group(); if (p) o.position.set(...p); if (r) o.rotation.set(...r); return o };
const box = (x, y, z) => geo(`b${x},${y},${z}`, () => new T.BoxGeometry(x, y, z));
const cyl = (a, b, h, n = 10, open = false) => geo(`c${a},${b},${h},${n},${open}`, () => new T.CylinderGeometry(a, b, h, n, 1, open));
const cone = (r, h, n = 8) => geo(`k${r},${h},${n}`, () => new T.ConeGeometry(r, h, n));
const tor = (r, w, a = TAU, n = 32) => geo(`t${r},${w},${a},${n}`, () => new T.TorusGeometry(r, w, 6, n, a));
const ball = (r, d = 1) => geo(`s${r},${d}`, () => new T.IcosahedronGeometry(r, d));
const plane = (w, h, y0 = 0) => geo(`p${w},${h},${y0}`, () => new T.PlaneGeometry(w, h).translate(0, y0, 0));
const disc = r => geo(`d${r}`, () => new T.CircleGeometry(r, 40));
/* a cowl open at the front: a cone with a gap facing +z */
const cowl = (r, h) => geo(`cw${r},${h}`, () => new T.ConeGeometry(r, h, 14, 1, true, 1.05, TAU - 2.1));

/* textures (white, tinted by the material) */
/* carved marks for the spirit-post: stacked diamonds, zigzags and an eye, original shapes */
const T_CARVE = () => tex('carve', 128, 256, q => { q.shadowColor = '#fff'; q.shadowBlur = 6; q.lineWidth = 5;
  for (let i = 0; i < 4; i++) { const y = 20 + i * 58; q.beginPath(); q.moveTo(64, y); q.lineTo(92, y + 24); q.lineTo(64, y + 48); q.lineTo(36, y + 24); q.closePath(); q.stroke(); q.beginPath(); q.arc(64, y + 24, 6, 0, 7); q.fill();
    q.lineWidth = 3; q.beginPath(); for (let k = 0; k <= 6; k++) q.lineTo(k * 21.3, y + 52 + (k % 2) * 6); q.stroke(); q.lineWidth = 5 } });
/* the same marks on a dark ground for the wooden post itself */
const T_WOOD = () => tex('wood', 128, 256, q => { q.fillStyle = '#fff'; q.fillRect(0, 0, 128, 256); q.globalAlpha = .18; q.fillStyle = '#000'; for (let i = 0; i < 40; i++) q.fillRect(Math.random() * 128, 0, 1 + Math.random() * 2, 256); q.globalAlpha = .55; q.strokeStyle = '#000'; q.lineWidth = 4;
  for (let i = 0; i < 4; i++) { const y = 20 + i * 58; q.beginPath(); q.moveTo(64, y); q.lineTo(92, y + 24); q.lineTo(64, y + 48); q.lineTo(36, y + 24); q.closePath(); q.stroke() } });
/* a web of ground cracks in a ring */
const T_CRACK = () => tex('crack', 256, 256, q => { q.translate(128, 128); q.shadowColor = '#fff'; q.shadowBlur = 8; q.lineWidth = 4; q.beginPath(); q.arc(0, 0, 112, 0, 7); q.stroke(); q.lineWidth = 2; q.beginPath(); q.arc(0, 0, 70, 0, 7); q.stroke();
  for (let i = 0; i < 14; i++) { let a = i / 14 * TAU, r = 30; q.lineWidth = i % 2 ? 2 : 4; q.beginPath(); q.moveTo(Math.cos(a) * r, Math.sin(a) * r); while (r < 120) { r += 14 + (i * 7 % 11); a += ((i * 13 + r) % 7 - 3) * .03; q.lineTo(Math.cos(a) * r, Math.sin(a) * r) } q.stroke() } });
/* a wailing spirit face */
const T_FACE = () => tex('face', 128, 128, q => { const g = q.createRadialGradient(64, 56, 6, 64, 64, 60); g.addColorStop(0, '#fff'); g.addColorStop(.55, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.beginPath(); q.ellipse(64, 60, 40, 52, 0, 0, 7); q.fill();
  q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; for (const d of [-1, 1]) { q.beginPath(); q.ellipse(64 + d * 15, 50, 8, 11, d * .3, 0, 7); q.fill() } q.beginPath(); q.ellipse(64, 82, 9, 15, 0, 0, 7); q.fill() });
/* a paper lantern: ribs and a soft glow */
const T_LANT = () => tex('lant', 64, 96, q => { const g = q.createRadialGradient(32, 48, 4, 32, 48, 40); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,.35)'); q.fillStyle = g; q.beginPath(); q.ellipse(32, 48, 26, 38, 0, 0, 7); q.fill(); q.globalCompositeOperation = 'destination-out'; q.lineWidth = 2; q.strokeStyle = '#000'; for (let y = 22; y < 80; y += 12) { q.beginPath(); q.moveTo(8, y); q.quadraticCurveTo(32, y + 5, 56, y); q.stroke() } });
/* a cloth talisman with original geometric marks */
const T_TALI = () => tex('tali', 64, 128, q => { q.fillRect(10, 6, 44, 116); q.globalCompositeOperation = 'destination-out'; q.lineWidth = 5; q.strokeStyle = '#000'; q.strokeRect(20, 18, 24, 24); q.beginPath(); q.moveTo(32, 50); q.lineTo(32, 100); q.moveTo(20, 74); q.lineTo(44, 74); q.stroke(); q.beginPath(); q.arc(32, 30, 5, 0, 7); q.fill() });

/* where things sit on glord (model units). glord has no arm pose: its pose shader only leans the body at hip and twists */
const R0 = { hip: .7, head: 1.63, top: 1.8, shx: .21, shy: 1.45, back: -.2, sk: [.18, 1.33, .33] };

/* ---------- per-Lord state, rig and the frame tick ---------- */
const ST = new WeakMap(), LIVE = new Set(); let clock = 0;
const kit = (S, g, u, path) => {
  const R = R0, lean = grp([0, R.hip, 0]), l2 = grp([0, -R.hip, 0]), tw = grp(); S.add(lean); lean.add(l2); l2.add(tw);
  const st = { g, u, path, top: topOn(u), R, rig: [lean, tw], anim: [], pcs: [], rv: null, hid: 0, mis: 0 }; ST.set(S, st); LIVE.add(S);
  return { R, S, top: st.top, body: tw, an: (o, f) => { st.anim.push([o, f]); return o }, pc: o => { st.pcs.push(o); return o }, pcol: PCOL[u.o] || '#888888' };
};
const seen = u => clsSeen(u.o, typeof viewer === 'function' ? viewer() : u.o);
const skinIn = g => g.children.find(o => o.name === 'ascSkin');
const mkSkin = (v, path) => { const S = new T.Group(); S.name = 'ascSkin'; V3.ascSkin[path].build(S, v.u, v.tall / v.g.scale.x, v.g); v.g.add(S); v.gear = [v.u.load?.id, isLev(v.u) && awake(), v.u.x2, path].join(); return S };
/* the materialize: every piece rises out of a puff of smoke with a flare, a ring of light climbs the Lord */
const reveal = (S, k) => { const st = ST.get(S); if (!st) return; endReveal(S); const C = COL[st.path] || ['#fff', '#fff'], big = k === 'top';
  const fx = []; st.pcs.forEach((o, i) => { const f = new T.Sprite(new T.SpriteMaterial({ map: M.halo, color: lin(C[i % 2]).multiplyScalar(2), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); f.position.copy(o.position); o.parent.add(f); fx.push(f) });
  const ring = new T.Mesh(tor(.55, .03, TAU, 48), new T.MeshBasicMaterial({ color: lin(C[0]).multiplyScalar(2), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); ring.rotation.x = P2; S.add(ring);
  const s0 = st.pcs.map(o => o.scale.clone()); st.pcs.forEach(o => o.scale.setScalar(.001));
  st.rv = { t: 0, d: big ? 1.6 : 1.25, fx, ring, s0, big, top: st.R.top };
  if (!K.reduce) { const w = new T.Vector3(); st.pcs.forEach((o, i) => setTimeout(() => { if (!o.parent) return; o.getWorldPosition(w); K.burst(w.x, w.y, w.z, C[i % 2], big ? 7 : 4, .5); if (i % 2 === 0) K.puff(w.x, w.y, w.z, '#3a4a44', .7, 800, 1) }, (120 + i * 70) / V3.speed)) } };
const endReveal = S => { const st = ST.get(S), r = st?.rv; if (!r) return; r.fx.forEach(f => { f.parent?.remove(f); f.material.dispose() }); S.remove(r.ring); r.ring.material.dispose(); st.pcs.forEach((o, i) => o.scale.copy(r.s0[i])); st.rv = null };
const stepReveal = (S, st, dt) => { const r = st.rv; r.t += dt * V3.speed; const n = st.pcs.length, stag = Math.min(.09, .5 / Math.max(1, n));
  st.pcs.forEach((o, i) => { const q = cl((r.t - .08 - i * stag) / .45), s = q <= 0 ? .001 : backOut(q); o.scale.copy(r.s0[i]).multiplyScalar(Math.max(.001, s)); const f = r.fx[i]; const fq = cl((r.t - .02 - i * stag) / .55); f.material.opacity = Math.sin(fq * Math.PI) * .95; f.scale.setScalar((r.big ? 1.6 : 1.1) * (.3 + fq)) });
  const q = cl(r.t / r.d); r.ring.position.y = .1 + q * (r.top + .2); r.ring.scale.setScalar((r.big ? 1.25 : 1) * (1.1 - q * .55)); r.ring.material.opacity = Math.sin(q * Math.PI) * .9;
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
  if (!K.reduce) { const p = v.root.position, C = COL[e.path]; K.shock(p.x, p.y, p.z, C[0], k === 'top' ? 3.2 : 2.4, 600); K.pillar(p.x, p.y, p.z, C[1], v.tall * 2.4, 700) } };

/* path colours (as in ascfx-ghost.js PS) */
const COL = { g_siege: ['#7ce89b', '#f2a93b'], g_assassin: ['#c8343c', '#7ce89b'], g_support: ['#f2a93b', '#7ce89b'] };
const WOOD = '#3a2818', CLAY = '#8a5a3a', BONE = '#5e5444', WAX = '#efe2b8', THREAD = '#e6dcc4', SOOT = '#141214', LAC = '#7a1c22';

/* small reusable builders */
const flicker = (s0, sp = 9, ph = 0) => (x, t) => x.scale.set(s0 * (.85 + .15 * Math.sin(t * sp + ph)), s0 * 1.6 * (1 + .25 * Math.sin(t * sp * 1.3 + ph * 2)), 1);
const bob = (y0, a, sp, ph = 0) => (o, t) => { o.position.y = y0 + Math.sin(t * sp + ph) * a };
/* a wax candle with a flame; c the flame colour */
const candle = (k, c, h = .12, r = .025, fs = .14, p) => { const o = grp(p); o.add(mesh(cyl(r, r * 1.15, h, 8), solid(WAX, '#3a2a10', .25, 0, .6), [0, h / 2, 0]), mesh(cone(r * 1.3, .03, 8), solid(WAX), [0, .01, 0], [Math.PI, 0, 0]));
  const f = sprite(c, [fs * .6, fs], .95, null, [0, h + fs * .4, 0]), f2 = sprite('#fff4c8', [fs * .3, fs * .5], .9, null, [0, h + fs * .3, 0]); o.add(f, f2); k.an(f, flicker(fs * .6, 11, p ? p[0] * 9 : 0)); k.an(f2, flicker(fs * .3, 15, p ? p[2] * 7 : 1)); return o };
/* a carved spirit-post: dark wood, glowing marks, seat-colour cloth bands and raw thread, a finial with a candle */
const post = (k, L, r, c, c2, p, rot, top) => { const o = grp(p, rot), mk = glow(c, top ? .95 : .8, T_CARVE(), top ? 1.1 : .9);
  o.add(mesh(cyl(r * .9, r, L, 8), cloth(WOOD, T_WOOD()), [0, L / 2, 0]), mesh(cyl(r * .93, r * 1.03, L * .62, 8, true), mk, [0, L * .5, 0]));
  for (const [y, h] of [[.18, .09], [.84, .07]]) o.add(mesh(cyl(r * 1.12, r * 1.12, L * h, 8), cloth(k.pcol, null, .12), [0, L * y, 0]));
  for (const y of [.25, .27, .78]) o.add(mesh(tor(r * 1.1, .006, TAU, 12), solid(THREAD), [0, L * y, 0], [P2, 0, 0]));
  const tl = mesh(plane(r * 1.4, r * 3, -r * 1.5), cloth(k.pcol), [0, L * .79, r * 1.12]); o.add(tl); k.an(tl, (m, t) => { m.rotation.x = .15 + Math.sin(t * 2.2 + L) * .12 });
  o.add(mesh(cyl(r * 1.25, r * .9, r * .5, 8), solid(WOOD), [0, L + r * .25, 0]), mesh(cyl(r * .6, r * 1.25, r * .7, 8), solid('#3a2818'), [0, L + r * .85, 0]));
  o.add(candle(k, top ? c2 : c, .1, r * .35, top ? .26 : .16, [0, L + r * 1.2, 0]));
  o.add(sprite(top ? c2 : c, top ? .6 : .45, .5, null, [0, L + r * 1.2 + .12, 0]));
  return o };
/* a skull: waxy bone, dark sockets, glowing eyes; s the scale. eyes colour c */
const skull = (c, s, jaw = 0) => { const o = grp(), bone = solid(BONE, '#0c160e', .3, 0, .7), dark = solid('#0c0a08');
  o.add(mesh(ball(.1, 2), bone, [0, 0, 0], null, [.92, .95, 1.08]), mesh(box(.11, .06, .08), bone, [0, -.075, .04]));
  for (const d of [-1, 1]) { o.add(mesh(ball(.033, 1), bone, [d * .058, -.035, .06]), mesh(ball(.028, 1), dark, [d * .034, -.008, .078])); o.add(sprite(c, .09, 1, null, [d * .034, -.008, .095]), sprite('#ffd0c0', .03, 1, null, [d * .034, -.008, .1])) }
  o.add(mesh(cone(.014, .03, 3), dark, [0, -.045, .1], [Math.PI, 0, 0]));
  const jw = grp([0, -.08, .0], [jaw, 0, 0]); jw.add(mesh(box(.1, .03, .085), bone, [0, -.02, .045])); for (let i = -2; i <= 2; i++) jw.add(mesh(box(.012, .016, .01), solid('#efe6cc'), [i * .016, -.002, .09])); o.add(jw);
  for (let i = -2; i <= 2; i++) o.add(mesh(box(.012, .018, .01), solid('#efe6cc'), [i * .016, -.098, .087]));
  o.add(mesh(tor(.095, .006, TAU, 20), solid(THREAD), [0, .02, 0], [P2, 0, 0]));
  o.scale.setScalar(s); o.userData.jaw = jw; return o };

const SK = {};
/* Pillar-Hex Sorcerer: will-o'-wisp green and candle amber. A tall carved spirit-post rises from his back above his head,
   wrapped in cloth of the seat's colour and raw thread with a wax candle on its finial; two short stakes hover at his hips;
   the tattoo marks on his chest glow green. Capstone: two more posts flank the first in a fan, every candle blazes amber,
   a cracked ring of amber light opens in the ground and clods of grave soil circle him */
SK.g_siege = (S, u, h0, g) => { const k = kit(S, g, u, 'g_siege'), { R, body, top } = k, [c, c2] = COL.g_siege;
  body.add(k.pc(post(k, top ? 2 : 1.85, .1, c, c2, [0, .5, R.back - .08], [-.1, 0, 0], top)));
  if (top) for (const s of [-1, 1]) body.add(k.pc(post(k, 1.55, .075, c, c2, [s * .2, .6, R.back - .1], [-.12, 0, s * .34], 1)));
  for (const s of [-1, 1]) { const st = grp([s * .5, .55, .08]); st.scale.setScalar(1.45); st.add(mesh(cyl(.035, .045, .42, 8), cloth(WOOD, T_WOOD())), mesh(cyl(.037, .047, .3, 8, true), glow(c, .85, T_CARVE(), .9)), mesh(cone(.045, .12, 8), solid(WOOD), [0, -.27, 0], [Math.PI, 0, 0]), mesh(cyl(.05, .05, .05, 8), cloth(k.pcol, null, .12), [0, .17, 0]), sprite(c, .5, .6));
    if (top) st.add(candle(k, c2, .06, .018, .14, [0, .22, 0])); k.an(st, (o, t) => { o.position.y = .55 + Math.sin(t * 1.4 + s) * .06; o.rotation.y = t * .6 * s }); body.add(k.pc(st)) }
  /* the Iron-Skin marks: glowing copies of the chest tattoo lines and the shoulder bands */
  const ink = glow(c, .95, null, 1.1), mk = grp([0, 0, .006]);
  for (const [w, h, x, y, z, rz] of [[.09, .012, 0, 1.4, .215, 0], [.012, .08, -.04, 1.355, .212, 0], [.012, .08, .04, 1.355, .212, 0], [.05, .012, 0, 1.315, .209, 0], [.03, .03, 0, 1.355, .212, .785], [.012, .06, 0, 1.27, .205, 0], [.03, .012, 0, 1.235, .202, 0]]) mk.add(mesh(box(w, h, .004), ink, [x, y, z], [0, 0, rz]));
  mk.add(sprite(c, .5, .35, null, [0, 1.33, .25])); k.an(mk, (o, t) => { ink.opacity = .7 + .3 * Math.sin(t * 3) }); body.add(k.pc(mk));
  if (top) { const gr = mesh(disc(.95), glow(c2, .85, T_CRACK(), 2), [0, .03, 0], [-P2, 0, 0]); k.an(gr, (o, t) => { o.rotation.z = t * .15 }); S.add(k.pc(gr));
    const cl0 = grp([0, .35, 0]); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, m = mesh(ball(.045, 0), solid('#3a2c1c', c2, .35), [Math.cos(a) * .7, Math.sin(a * 3) * .08, Math.sin(a) * .7]); cl0.add(m) } k.an(cl0, (o, t) => { o.rotation.y = t * .5; o.position.y = .35 + Math.sin(t * 1.1) * .05 }); S.add(k.pc(cl0)) } };

/* Death-Whisper: lac red and green. A tall pointed cowl of soot-black cloth lined in the seat's colour hides all but his face,
   red shroud tails hang from his shoulders, and a great spectral skull floats over his left shoulder with a green candle burning
   on its crown and red light in its eyes; his own skull's eyes burn red. Capstone: the floating skull grows and its jaw
   gapes, six small red-eyed skulls wheel round his head and the shroud tails lift and stream */
SK.g_assassin = (S, u, h0, g) => { const k = kit(S, g, u, 'g_assassin'), { R, body, top } = k, [c, c2] = COL.g_assassin;
  const hood = grp([0, R.head + .02, -.01], [-.12, 0, 0]); hood.add(mesh(cowl(.16, .46), cloth(SOOT), [0, .12, 0]), mesh(cowl(.15, .43), cloth(k.pcol), [0, .11, .004], null, [.97, 1, .97]), mesh(cone(.02, .14, 6), cloth(SOOT), [0, .42, -.04], [-.5, 0, 0]));
  hood.add(mesh(tor(.16, .012, TAU - 2.1, 16), glow(c, .9, null, 2.2), [0, -.1, 0], [P2, 0, P2 + 1.05])); body.add(k.pc(hood));
  /* shroud tails from the shoulders */
  for (const s of [-1, 1]) for (let j = 0; j < (top ? 3 : 2); j++) { const tl = grp([s * (.17 + j * .05), R.shy + .02, -.14 - j * .03]); const pl = mesh(plane(.11, top ? .95 : .75, top ? -.47 : -.37), cloth(j ? LAC : SOOT)); tl.add(pl); if (j === 0) tl.add(mesh(plane(.02, top ? .9 : .7, top ? -.45 : -.35), glow(c, .7, null, 1.8), [0, 0, -.004]));
    k.an(tl, (o, t) => { o.rotation.x = (top ? .55 : .2) + Math.sin(t * 2.1 + j + s) * .12; o.rotation.z = s * (top ? .45 : .12) + Math.sin(t * 1.7 + j) * .06 }); body.add(k.pc(tl)) }
  /* the great spectral skull */
  const big = grp([.42, R.top + (top ? .32 : .22), -.08]); const sk = skull(c, top ? 3.1 : 2.5, top ? .45 : .12); sk.rotation.set(.15, -.1, 0); big.add(sk, sprite(c2, top ? 1.3 : 1, .22), sprite(c, .4, .55, null, [0, -.05, .2]));
  big.add(candle(k, c2, .12, .035, top ? .34 : .26, [0, (top ? .34 : .26), 0]));
  if (top) { const jw = sk.userData.jaw; k.an(jw, (o, t) => { o.rotation.x = .3 + .2 * Math.sin(t * 2.4) }) }
  k.an(big, (o, t) => { o.position.y = R.top + (top ? .32 : .22) + Math.sin(t * 1.2) * .05; o.rotation.z = Math.sin(t * .9) * .08 }); body.add(k.pc(big));
  /* the skull in his hand: red eyes */
  const hs = grp(R.sk); for (const d of [-1, 1]) hs.add(sprite(c, .08, 1, null, [d * .032, -.005, .1])); hs.add(sprite(c, .3, .35)); body.add(k.pc(hs));
  if (top) { const rg = grp([0, R.head + .05, 0]); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, m = skull(c, .9); m.position.set(Math.cos(a) * .5, Math.sin(a * 2) * .05, Math.sin(a) * .5); m.rotation.y = -a + P2; m.add(sprite(c, .25, .5)); rg.add(m) } k.an(rg, (o, t) => { o.rotation.y = t * .8 }); body.add(k.pc(rg)) } };

/* Spirit-Pot Master: candle amber and green. A carrying pole rests across his shoulders with a sealed clay pot hanging from
   each end (seals in the seat's colour, amber light leaking under them) and a paper lantern by each pot; a ring of raw thread
   hung with small talismans turns round his waist. Capstone: the seals lift and green spirit faces rise out of the pots, a
   procession of eight lanterns circles him and a second thread ring turns the other way at his shoulders */
SK.g_support = (S, u, h0, g) => { const k = kit(S, g, u, 'g_support'), { R, body, top } = k, [c, c2] = COL.g_support;
  const W = top ? .72 : .62, yk = grp([0, R.shy + .04, -.06]); yk.add(mesh(cyl(.022, .022, W * 2 + .1, 8), cloth(WOOD, T_WOOD()), null, [0, 0, P2]));
  for (const s of [-1, 1]) yk.add(mesh(cyl(.03, .03, .05, 8), cloth(k.pcol, null, .12), [s * (W - .02), 0, 0], [0, 0, P2]), mesh(cone(.03, .07, 8), solid(WOOD), [s * (W + .08), 0, 0], [0, 0, -s * P2]));
  for (const s of [-1, 1]) { const hang = grp([s * (W - .06), 0, 0]); hang.add(mesh(cyl(.004, .004, .36, 3), solid(THREAD), [0, -.18, 0]));
    const pot = grp([0, -.46, 0]); pot.add(mesh(ball(.15, 2), solid(CLAY, '#2a1408', .2, 0, .9), null, null, [1, .9, 1]), mesh(cyl(.08, .1, .08, 10), solid('#6a4230'), [0, .15, 0]), mesh(ball(.105, 1), cloth(k.pcol, null, .15), [0, .2, 0], null, [1, .35, 1]), mesh(tor(.09, .008, TAU, 14), solid(THREAD), [0, .18, 0], [P2, 0, 0]));
    pot.add(mesh(tor(.1, .02, TAU, 18), glow(c, 1, null, 2.2), [0, .165, 0], [P2, 0, 0]), sprite(c, .55, .45, null, [0, .1, 0]));
    for (const a of [0, 2.1, 4.2]) pot.add(mesh(plane(.06, .13), cloth(THREAD, T_TALI()), [Math.sin(a) * .155, -.02, Math.cos(a) * .155], [0, a, 0]));
    if (top) { for (let i = 0; i < 2; i++) { const f = sprite(c2, [.22, .28], .85, T_FACE(), [0, .3, 0]); k.an(f, (o, t) => { const q = (t * .45 + i * .5 + s * .25) % 1; o.position.set(Math.sin(q * 9 + i) * .05, .28 + q * .75, 0); o.material.opacity = .85; o.scale.set(.2 + q * .15, .26 + q * .2, 1) }); pot.add(f) } pot.add(sprite(c2, .5, .5, null, [0, .3, 0])) }
    hang.add(pot); k.an(hang, (o, t) => { o.rotation.z = Math.sin(t * 1.6 + s) * .07; o.rotation.x = Math.sin(t * 1.3 + s * 2) * .05 }); yk.add(hang);
    const ln = grp([s * (W * .55), 0, 0]); ln.add(mesh(cyl(.003, .003, .14, 3), solid(THREAD), [0, -.07, 0]), sprite(c, [.16, .24], 1, T_LANT(), [0, -.24, 0]), sprite(c, .4, .35, null, [0, -.24, 0]), mesh(cyl(.04, .04, .015, 8), solid(LAC), [0, -.14, 0]));
    k.an(ln, (o, t) => { o.rotation.z = Math.sin(t * 2.1 + s * 3) * .12 }); yk.add(ln) }
  body.add(k.pc(yk));
  const thr = (y, r, sp, n) => { const o = grp([0, y, 0]); o.add(mesh(tor(r, .007, TAU, 48), glow(THREAD, .9, null, 1.6), null, [P2, 0, 0]), mesh(tor(r, .016, TAU, 48), glow(c, .35, null, 1.6), null, [P2, 0, 0]));
    for (let i = 0; i < n; i++) { const a = i / n * TAU, tl = mesh(plane(.07, .15, -.075), cloth(THREAD, T_TALI(), .15), [Math.cos(a) * r, 0, Math.sin(a) * r], [0, -a + P2, 0]); o.add(tl) }
    k.an(o, (m, t) => { m.rotation.y = t * sp; m.position.y = y + Math.sin(t * 1.2) * .03 }); return o };
  body.add(k.pc(thr(.95, .55, .4, 6))); if (top) body.add(k.pc(thr(1.55, .7, -.3, 8)));
  if (top) { const pr = grp([0, 1.9, 0]); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, l = sprite(i % 2 ? c : '#ffd890', [.17, .25], 1, T_LANT(), [Math.cos(a) * .95, 0, Math.sin(a) * .95]); l.add(sprite(c, 1.6, .3)); k.an(l, (o, t) => { o.position.y = Math.sin(t * 2 + i) * .06 }); pr.add(l) } k.an(pr, (o, t) => { o.rotation.y = t * .45 }); S.add(k.pc(pr)) } };

/* ---------- register ---------- */
V3.ascSkin = Object.assign(V3.ascSkin || {}, Object.fromEntries(Object.entries(SK).map(([id, f]) => [id, { build: f, beat }])));
}
/* === END RACE: ghost === */
