/* === RACE: puppet === */
/* Threadbound spectacle: the Lord's ult (V3.ultX.plord) and the three Lord paths (V3.ascFx[path] = { pick, top, ult }).
   Crimson Marionette Theater: the hall darkens, velvet curtains part behind the target, a giant control bar drops out of the
   dark above it, crimson threads whip down onto every threaded enemy, the bar jerks once (the core's Puppet Strike 'atk'
   events play right after), and the threads snap in a spray of red.
   Paths: Iron-String Marshal (brass and iron, a tower wrapped in threads and wrenched round), Red-String Assassin (one
   razor thread, a scissor snap), Loom Weaver (a golden loom wheel, threads woven into a shield).
   Built on V3.ultX.kit like ascfx-b.js: shared meshes and textures are made once and marked keep, everything per show
   is disposed, every wait goes through V3.wait / tw (bot turns run faster), reduced motion gets no flashes or shake and
   few particles. A throw resets grade, light, FOV and vignette (abortP) and scene.js falls back to the plain ult. */
{
const T = THREE, K = V3.kit, U = V3.ultX?.kit, R = K.reduce, P2 = Math.PI / 2, TAU = Math.PI * 2;
if (U) {
const { gradeTo, flashKick, lightAt, lightTo, look, finish, embers, sigil, run, tmp, add, spr, canvas, xyz, later, keep, lin, out3, ease3, seg, cl } = U;
const sfx = (k, o) => V3.sfx(k, o), halo = () => M.halo, bot = () => V3.speed > 1, hold = ms => V3.wait(bot() ? ms * .45 : ms);
const RED = '#d91e36', RED2 = '#ff4a5a', IVORY = '#ede8df', VEL = '#4a0e1c', WOOD = '#2a1c14', BRASS = '#b8913a';
const LIVE = new Set(); let RUNS = 0;
const free = o => { LIVE.delete(o); o.parent?.remove(o); o.traverse(x => { if (x.material && !x.material.userData.keep) x.material.dispose(); if (x.geometry?.userData.tmp) x.geometry.dispose() }) };
const live = o => { LIVE.add(o); K.scene.add(o); return o };
const abortP = () => { for (const o of [...LIVE]) free(o); V3.ultX.abort(); K.release(); const n = RUNS; setTimeout(() => { if (n === RUNS) V3.ultX.abort() }, 750) };
const guard = f => async (e, v0) => { RUNS++; const v = v0 || V3.VU.get(e.u), s = v && { p: v.root.position.clone(), g: v.g.scale.clone(), r: v.g.rotation.clone() };
  try { return await f(e, v) } catch (err) { if (v && V3.VU.has(v.id)) { v.root.position.copy(s.p); v.g.scale.copy(s.g); v.g.rotation.copy(s.r); v.g.visible = true; v.act = 0 } abortP(); throw err } };
/* squash and stretch: M.pose does nothing on primitive-built bodies */
const body = v => { const s0 = v ? v.g.scale.clone() : null; return { set: (sx, sy) => v && v.g.scale.set(s0.x * sx, s0.y * sy, s0.z * sx), back: () => v && v.g.scale.copy(s0) } };

/* ---------- shared geometry and materials (made once) ---------- */
const THREAD = new T.CylinderGeometry(.045, .045, 1, 6).translate(0, -.5, 0); /* hangs down from its top end */
const BAR = new T.BoxGeometry(1, 1, 1), CURT = new T.PlaneGeometry(1, 1).translate(.5, .5, 0);
let MAT = null; const mat = () => MAT ??= {
  wood: keep(new T.MeshStandardMaterial({ color: lin(WOOD), roughness: .7, metalness: .1, transparent: true })),
  brass: keep(new T.MeshStandardMaterial({ color: lin(BRASS), roughness: .35, metalness: .85, transparent: true })),
  velvet: keep(new T.MeshStandardMaterial({ color: lin(VEL), roughness: 1, metalness: 0, side: T.DoubleSide, transparent: true })),
};
const threadM = (c = RED, o = 1) => { const m = add(c, o); m.color.multiplyScalar(1.6); return m };
/* a thread from (x, y, z) down to (a, b, c): a glowing cylinder scaled along its length */
const aim3 = (m, from, to, k = 1) => { const d = new T.Vector3(to[0] - from[0], to[1] - from[1], to[2] - from[2]), L = d.length() || .01; m.position.set(...from); m.scale.set(1, L * k, 1); m.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), d.normalize()) };
/* the giant control bar: a wooden cross with brass caps, carried by a group */
const mkBar = (w = 3.2) => { const g = new T.Group(), M0 = mat(); for (const [sx, sy, sz] of [[w, .16, .16], [.16, .16, w * .7]]) { const m = new T.Mesh(BAR, M0.wood); m.scale.set(sx, sy, sz); g.add(m) }
  for (const [x, z] of [[-w / 2, 0], [w / 2, 0], [0, -w * .35], [0, w * .35]]) { const m = new T.Mesh(BAR, M0.brass); m.scale.setScalar(.24); m.position.set(x, 0, z); g.add(m) }
  const h = spr(halo(), RED, .5); h.scale.setScalar(w * 1.6); g.add(h); g.glow = h; return g };
const barEnds = (g, w = 3.2) => [[-w / 2, 0], [w / 2, 0], [0, -w * .35], [0, w * .35]].map(([x, z]) => [g.position.x + x, g.position.y, g.position.z + z]);
/* two velvet curtains that part behind a spot, facing the camera (which looks toward -z) */
const curtains = async (x, y, z, w = 5, h = 6, ms = 900) => { const g = live(new T.Group()), M0 = mat(), L = new T.Mesh(CURT, M0.velvet), Rt = new T.Mesh(CURT, M0.velvet); L.scale.set(-w / 2, h, 1); Rt.scale.set(w / 2, h, 1);
  g.add(L, Rt); g.position.set(x, y - .1, z - 1.6); M0.velvet.opacity = 0; L.position.x = 0; Rt.position.x = 0;
  await K.tw(ms, t => { const k = out3(t); M0.velvet.opacity = Math.min(1, t * 3) * .92; L.position.x = -k * w * .45; Rt.position.x = k * w * .45 }); return g };
/* sparks of red along a snapped thread */
const snap = (p, n = 10) => { K.burst(p[0], p[1], p[2], RED2, R ? 3 : n, .9); K.burst(p[0], p[1], p[2], '#ffffff', R ? 1 : 3, .5) };

/* ---------- path emblems (white strokes on a canvas, tinted by the material) ---------- */
const glyph = draw => canvas(256, 256, q => { q.translate(128, 128); q.strokeStyle = q.fillStyle = '#fff'; q.shadowColor = '#fff'; q.shadowBlur = 10; q.lineWidth = 9; q.lineCap = q.lineJoin = 'round'; draw(q) });
const line = (q, pts) => { q.beginPath(); pts.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x, y)); q.stroke() };
const circ = (q, x, y, r, fill) => { q.beginPath(); q.arc(x, y, r, 0, 7); fill ? q.fill() : q.stroke() };
let EM = null; const em = () => EM ??= {
  bar: glyph(q => { line(q, [[-96, -70], [96, -70]]); line(q, [[0, -110], [0, -30]]); q.lineWidth = 4; for (const x of [-90, -30, 30, 90]) line(q, [[x, -66], [x * .7, 96]]); circ(q, 0, 40, 26) }),
  p_marshal: glyph(q => { line(q, [[-100, -84], [100, -84]]); line(q, [[0, -110], [0, -60]]); line(q, [[-46, 100], [-36, -10], [36, -10], [46, 100]]); line(q, [[-52, -10], [-52, -36], [-26, -36], [-26, -16], [0, -16], [0, -36], [26, -36], [26, -16], [52, -16], [52, -36]]); q.lineWidth = 4; for (const x of [-90, 90]) line(q, [[x, -80], [x * .5, -16]]) }),
  p_razor: glyph(q => { circ(q, -44, 60, 22); circ(q, 44, 60, 22); line(q, [[-30, 44], [70, -96]]); line(q, [[30, 44], [-70, -96]]); q.lineWidth = 4; q.setLineDash([10, 8]); line(q, [[-110, -20], [-20, -10]]); line(q, [[20, -10], [110, 0]]) }),
  p_loom: glyph(q => { circ(q, 0, 0, 84); circ(q, 0, 0, 18, 1); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; line(q, [[Math.cos(a) * 22, Math.sin(a) * 22], [Math.cos(a) * 84, Math.sin(a) * 84]]) } q.lineWidth = 4; q.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU * 3, r = 30 + i * .8; q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r) } q.stroke() }),
};
const floorEm = (key, x, y, z, c, ms = 2200, s = 2.6) => run(new T.Mesh(K.DISC, add(c, .9, em()[key])), ms, (t, m) => { m.renderOrder = 3; m.position.set(x, y + .12, z); m.rotation.y = -t * .9; m.scale.setScalar(s * K.sEase(Math.min(1, t * 5))); m.material.opacity = .75 * Math.min(1, (1 - t) * 3) });
const crest = (key, x, y, z, c, ms = 1300, s = 1.6) => { const g = new T.Group(), h = spr(halo(), c, .9), m = spr(em()[key], '#ffffff', 1); m.material.color.copy(lin(c)).lerp(lin('#ffffff'), .45).multiplyScalar(1.7); g.add(h, m);
  return run(g, ms, t => { const k = out3(Math.min(1, t * 3)); g.position.set(x, y + 1.3 * k, z); m.scale.setScalar(s * (.4 + .6 * k)); h.scale.setScalar(s * 2.4 * k); const o = Math.min(1, (1 - t) * 3); m.material.opacity = o; h.material.opacity = .7 * o }) };

/* ---------- the Lord's ult: Crimson Marionette Theater ---------- */
/* o.hits: override the threaded list; o.col: thread colour; o.keepBar: return the bar instead of freeing it (paths add beats) */
async function theater(e, v, o = {}) {
  const c = o.col || RED, [x, y, z] = xyz(e.from), hits = (o.hits || e.hits || []).map(([id, pos]) => [id, pos, ...xyz(pos)]), main = hits[0] ? hits[0].slice(2) : xyz(e.to), b0 = body(v);
  K.dim('#120408', .72, 500); gradeTo(.8, 700); if (!bot()) await look([(x + main[0]) / 2, (z + main[2]) / 2], 17, 300); if (v) v.act = 1;
  sigil(x, y, z, c, 1500); sfx('ultrise', { g: 1.2 }); lightAt(c, main[0], main[1] + 5, main[2]); lightTo(9, 500);
  /* the curtains part behind the target, a music-box tinkle */
  const cur = curtains(main[0], main[1], main[2], 4.4, 3.8, bot() ? 500 : 900); sfx('coin', { at: e.to, r: .55, g: .9 }); later(240, () => sfx('coin', { at: e.to, r: .5, g: .7 }));
  /* the Lord lifts her hands: stretch */
  await K.tw(380, t => b0.set(1 - .06 * t, 1 + .08 * t));
  /* the bar drops out of the dark */
  const bar = live(mkBar(3.2)), top = main[1] + 3.6; bar.position.set(main[0], top + 4, main[2]); sfx('swingbig', { at: e.to, r: .6, g: .9 });
  await K.tw(bot() ? 260 : 420, t => { bar.position.y = top + 4 * (1 - out3(t)); bar.rotation.y = (1 - t) * .8 });
  K.shock(main[0], top, main[2], c, 2.2, 420); flashKick(1.3);
  /* one thread per threaded enemy, whipped down from the bar's ends, plus a thread from the Lord's hands up to the bar */
  const ends = barEnds(bar), TH = [], lordTh = new T.Mesh(THREAD, threadM(c, .9)); live(lordTh); TH.push(lordTh);
  hits.forEach((h, i) => { const m = live(new T.Mesh(THREAD, threadM(c, 1))); m.userData.from = ends[i % 4]; m.userData.to = [h[2], h[3] + 1.1, h[4]]; TH.push(m) });
  await K.tw(bot() ? 220 : 360, t => { const k = out3(t); aim3(lordTh, [main[0], top, main[2]], [x, y + 1.9, z], k); TH.slice(1).forEach(m => aim3(m, m.userData.from, m.userData.to, k)) });
  for (const h of hits) { const p = [h[2], h[3] + 1, h[4]]; K.burst(...p, RED2, R ? 3 : 12, 1); K.shock(h[2], h[3], h[4], c, 1.4, 360); sfx('bow', { at: h[1], r: .7, g: .8 }); sfx('steel', { at: h[1], r: 1.4, g: .5 }) }
  if (!R) K.quake(.4, 300); K.flash(c, .35, 300); sfx('ulthit', { at: e.to, g: .9, r: .8 });
  /* the jerk: the bar tilts, the threaded jolt upward, the Lord snaps her fingers */
  const V = hits.map(h => V3.VU.get(h[0])).filter(Boolean), base = V.map(w => w.root.position.y);
  await K.tw(bot() ? 200 : 320, t => { const k = Math.sin(t * Math.PI); bar.rotation.z = .25 * k; bar.position.y = top + .5 * k; V.forEach((w, i) => { w.root.position.y = base[i] + .35 * k }); b0.set(1 + .05 * k, 1 - .06 * k) });
  V.forEach((w, i) => { w.root.position.y = base[i] }); b0.back();
  if (o.mid) await o.mid({ bar, top, main, hits });
  await hold(260);
  /* the threads snap: sparks run up each one, the bar rises away, the curtains fall back */
  for (const m of TH) { const f = m.userData.from || [main[0], top, main[2]], t2 = m.userData.to || [x, y + 1.9, z]; for (let i = 0; i < (R ? 2 : 5); i++) { const k = i / 4; snap([f[0] + (t2[0] - f[0]) * k, f[1] + (t2[1] - f[1]) * k, f[2] + (t2[2] - f[2]) * k], 4) } }
  sfx('steel', { at: e.to, r: 1.8, g: .6 }); sfx('bow', { at: e.to, r: 1.3, g: .6 });
  const cg = await cur;
  await K.tw(bot() ? 260 : 480, t => { TH.forEach(m => { m.material.opacity = 1 - t; m.scale.x = m.scale.z = 1 - t * .7 }); bar.position.y = top + t * 3; bar.traverse(q => { if (q.material) q.material.opacity = 1 - t }); bar.glow.material.opacity = .5 * (1 - t); mat().velvet.opacity = .92 * (1 - t) });
  TH.forEach(free); free(cg); if (o.keepBar) { bar.position.y = top; bar.traverse(q => { if (q.material) q.material.opacity = 1 }); return bar } free(bar); mat().wood.opacity = mat().brass.opacity = 1;
  finish(500); K.release(); if (v) v.act = 0 }
V3.ultX.plord = guard(async (e, v) => { await theater(e, v); mat().wood.opacity = mat().brass.opacity = 1 });

/* ---------- Ascendancy: pick (2-3 s), top (1.5-2 s), ult ---------- */
const P = {
  p_marshal: { c: '#c8892a', c2: '#ffd08a', dim: '#140a02' },
  p_razor: { c: '#ff2a3a', c2: '#ffb0b8', dim: '#160204' },
  p_loom: { c: '#f2c14e', c2: '#fff0c0', dim: '#120c02' },
};
const rise = async (e, v, p, ms = 2400) => { const at = e.at ?? e.from; if (v) v.act = 1; K.dim(p.dim, .62, 360); gradeTo(.82, 500); if (!bot()) await look(at, 15, 300); const [x, y, z] = xyz(at);
  floorEm(e.path, x, y, z, p.c, ms); sigil(x, y, z, p.c2, ms * .6, 3.4, em().bar); K.pillar(x, y, z, p.c, 9, 700); sfx('ultrise', { g: 1.1 }); lightAt(p.c, x, y + 3, z); lightTo(8, 400); return [x, y, z] };
const crown = async (e, v, p, [x, y, z], big = 1) => { const tall = v?.tall || 2.4; crest(e.path, x, y + tall, z, p.c, bot() ? 800 : 1300, 1.5 + .3 * big); K.shock(x, y, z, p.c, 2.6 * big, 600); K.rays(x, y + 1, z, p.c2, 4 + 2 * big, 600); flashKick(1.25 + .25 * big); K.flash(p.c, .25 * big, 360); sfx('ulthit', { at: e.at ?? e.from, g: .6, r: 1.2 });
  await hold(500); finish(500); K.release(); if (v) v.act = 0 };
/* the small bar over the Lord with threads to her: rises, threads wind in, and it fades */
const lordBar = async (x, y, z, tall, c, ms = 1100) => { const g = live(mkBar(1.4)), th = [0, 1, 2, 3].map(() => live(new T.Mesh(THREAD, threadM(c, .9)))), top = y + tall + 1.4;
  await K.tw(ms, t => { const k = out3(Math.min(1, t * 2.5)), f = seg(t, .75, 1); g.position.set(x, top + (1 - k) * 2, z); g.rotation.y = t * 2; const E = barEnds(g, 1.4); th.forEach((m, i) => { aim3(m, E[i], [x + (i - 1.5) * .18, y + tall * .7, z + .1], k); m.material.opacity = .9 * (1 - f) }); g.traverse(q => { if (q.material) q.material.opacity = 1 - f }) });
  th.forEach(free); free(g); mat().wood.opacity = mat().brass.opacity = 1 };
/* the path look (ascskin-puppet.js): hidden at the start of a show, built and materialized on its flash */
const beat = (e, v, k) => { try { V3.ascSkin?.[e.path]?.beat?.(e, v, k) } catch (err) { console.error(err) } };
const pick = key => guard(async (e, v) => { beat(e, v, 'pre'); try { const p = P[key], at = xyz(e.at ?? e.from), tall = v?.tall || 2.4, b0 = body(v); const pos = await rise(e, v, p);
  embers(at[0], at[1], at[2], p.c, 70, 1.4, 1600, 3); const lb = lordBar(at[0], at[1], at[2], tall, p.c, bot() ? 900 : 1500);
  await K.tw(700, t => b0.set(1 - .05 * Math.sin(t * Math.PI), 1 + .08 * Math.sin(t * Math.PI))); b0.back();
  if (key === 'p_marshal') { for (let i = 0; i < 3; i++) later(i * 160, () => { K.shock(at[0], at[1], at[2], p.c2, 1.6 + i * .7, 420); sfx('steel', { at: e.at, r: .5 + i * .1, g: .6 }) }); K.debris(at[0], at[1], at[2], 8, '#5a4a3a', 4) }
  if (key === 'p_razor') { for (let i = 0; i < 2; i++) later(i * 200, () => { K.slash(at[0], at[1] + 1.2, at[2], i * 1.2, 1, true); sfx('swing', { at: e.at, r: 1.2, g: .7 }) }) }
  if (key === 'p_loom') { for (let i = 0; i < 12; i++) later(i * 40, () => { const a = i / 12 * TAU; K.burst(at[0] + Math.cos(a) * 1.3, at[1] + .4, at[2] + Math.sin(a) * 1.3, p.c2, R ? 1 : 3, .4) }); sfx('coin', { at: e.at, r: .9, g: .8 }) }
  await lb; beat(e, v, 'pick'); await crown(e, v, p, pos, 1) } finally { beat(e, v, 'end') } });
const top = key => guard(async (e, v) => { beat(e, v, 'pre'); try { const p = P[key], at = xyz(e.at ?? e.from), tall = v?.tall || 2.4; if (v) v.act = 1; K.dim(p.dim, .55, 300); gradeTo(.85, 400); if (!bot()) await look(e.at, 14, 280);
  floorEm(key, at[0], at[1], at[2], p.c, 1700, 3); sfx('gong', { at: e.at, r: .8, g: .7 }); const lb = lordBar(at[0], at[1], at[2], tall, p.c2, bot() ? 700 : 1100);
  for (let i = 0; i < 3; i++) later(i * 140, () => K.shock(at[0], at[1], at[2], i % 2 ? p.c2 : p.c, 2 + i, 520)); K.rays(at[0], at[1] + 1, at[2], p.c, 7, 700);
  await lb; beat(e, v, 'top'); await crown(e, v, p, at, 1.3) } finally { beat(e, v, 'end') } });

/* path ults: the Theater with the path's own beat */
const isTower = id => { const u = G.U.find(q => q.id === id); return !!u && !!KIND[u.k]?.tower };
const ultMarshal = guard(async (e, v) => { const t0 = e.hits?.[0]; if (!t0 || !isTower(t0[0])) return V3.ultX.plord(e, v);
  /* Hijacked Turret: the tower is wrapped in brass-red threads and wrenched round to face its owner */
  const tv = V3.VU.get(t0[0]), p = P.p_marshal;
  await theater(e, v, { col: '#ff5a2a', mid: async ({ main }) => { sfx('crumble', { at: e.to, g: .8, r: .8 }); sfx('steel', { at: e.to, r: .4, g: .9 }); const r0 = tv ? tv.g.rotation.y : 0;
    await K.tw(bot() ? 300 : 620, t => { if (tv) { tv.g.rotation.y = r0 + Math.sin(t * Math.PI) * 1.4; tv.root.position.x += (Math.random() - .5) * .03 } if (Math.random() < .3) K.burst(main[0], main[1] + 1.5, main[2], p.c2, 2, .6) });
    if (tv) tv.g.rotation.y = r0; K.wall(main[0], main[1], main[2], p.c, 1.6, 2.6, 420); K.debris(main[0], main[1], main[2], 10, '#4a3a2a', 5); if (!R) K.quake(.6, 360) } });
  mat().wood.opacity = mat().brass.opacity = 1 });
const ultRazor = guard(async (e, v) => { const t0 = e.hits?.[0], p = P.p_razor;
  /* Severed Cord: one thread, then a scissor snap right through it */
  await theater(e, v, { col: '#ff1a2e', mid: async ({ main }) => { const [a, h, b] = main; K.slash(a, h + 1.6, b, 0, 1, true); later(90, () => K.slash(a, h + 1.6, b, Math.PI / 2, 1, true)); sfx('swingbig', { at: e.to, r: 1.4, g: .9 }); sfx('steel', { at: e.to, r: 1.9, g: .8 });
    K.flash('#ff1a2e', .3, 240); K.burst(a, h + 1.4, b, '#ff1a2e', R ? 4 : 22, 1.4); K.shock(a, h, b, p.c2, 2, 420); await hold(200) } });
  mat().wood.opacity = mat().brass.opacity = 1 });
const ultLoom = guard(async (e, v) => { const p = P.p_loom;
  /* Encore Command: golden threads, and a loom wheel turning over the Lord */
  const [x, y, z] = xyz(e.from), w = run(new T.Mesh(K.DISC, add(p.c, .8, em().p_loom)), bot() ? 1400 : 2600, (t, m) => { m.renderOrder = 3; m.position.set(x, y + (v?.tall || 2.4) + 1.2, z); m.rotation.set(-P2 * .25, t * 6, 0); m.scale.setScalar(1.6 * K.sEase(Math.min(1, t * 4))); m.material.opacity = .8 * Math.min(1, (1 - t) * 3) });
  await theater(e, v, { col: '#ffb02a', mid: async () => { sfx('coin', { at: e.from, r: 1.2, g: .9 }); K.shock(x, y, z, p.c, 3, 520); for (const u of G.U.filter(q => q.o === (G.U.find(l => l.id === e.u) || {}).o && !isB(q) && Math.hypot(...[0, 1].map(i => K.X(q.pos)[i] - K.X(e.from)[i])) < 7)) { const [a, h, b] = xyz(u.pos); K.burst(a, h + 1, b, p.c2, R ? 1 : 5, .6) } } });
  await w; mat().wood.opacity = mat().brass.opacity = 1 });

V3.ascFx = Object.assign(V3.ascFx || {}, {
  p_marshal: { pick: pick('p_marshal'), top: top('p_marshal'), ult: ultMarshal, abort: abortP },
  p_razor: { pick: pick('p_razor'), top: top('p_razor'), ult: ultRazor, abort: abortP },
  p_loom: { pick: pick('p_loom'), top: top('p_loom'), ult: ultLoom, abort: abortP },
  abortP,
});
}
}
/* === END RACE: puppet === */
