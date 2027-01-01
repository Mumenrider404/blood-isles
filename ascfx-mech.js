/* Kilnforged spectacle (race: mech). Loads after ascfx-b.js.
   - V3.ultX.klord: Ironclad Barrage. The Lord drives four pistons into the stone, the gauge screams in steam, the back cannons fire one
     shell per tile, the shells fall in a high arc and burst, and the five tiles are left boiling with slag.
   - V3.ascFx.k_siege / k_assassin / k_support: pick, top and the path ult (Bunker Buster, Rail-Slug, Aegis Dome).
   - Lingering slag pools (G.slag) and the Dynamo Foundry Overclock ('fx' overclock), by wrapping V3.fxTick, V3.fxReset and V3.play,
     so no shared file changes beyond the script tag.
   Built on V3.ultX.kit like ascfx-a.js / ascfx-b.js: shared meshes and textures made once and marked keep, everything per show is
   disposed, every wait goes through V3.wait / tw so bot turns run fast, reduced motion gets no flashes or shake and few particles.
   A show that throws puts the Lord's body back and resets grade, light and vignette (abortK). */
{
const T = THREE, K = V3.kit, U = V3.ultX?.kit, R = K.reduce, P2 = Math.PI / 2, TAU = Math.PI * 2;
if (U) {
const { gradeTo, flashKick, lightAt, lightTo, look, finish, embers, comet, column, ring, sigil, run, tmp, add, spr, canvas, xyz, later, keep, lin, out3, ease3, seg, cl, CYL } = U;
const sfx = (k, o) => V3.sfx(k, o), halo = () => M.halo, bot = () => V3.speed > 1, hold = ms => V3.wait(bot() ? ms * .45 : ms);
const FIRE = '#ff6a13', FIRE2 = '#ffb347', STEAM = '#d8dee2', BRASS = '#c9983c', SOOT = '#120a06';
const owner = e => (G.U.find(u => u.id === e.u) || {}).o;

/* ---------- abort and guard ---------- */
const LIVE = new Set(); let RUNS = 0;
const free = o => { LIVE.delete(o); o.parent?.remove(o); o.traverse(x => { if (x.material && !x.material.userData.keep) x.material.dispose(); if (x.geometry?.userData.tmp) x.geometry.dispose() }) };
const abortK = () => { for (const o of [...LIVE]) free(o); V3.ultX.abort(); K.release(); const n = RUNS; setTimeout(() => { if (n === RUNS) V3.ultX.abort() }, 750) };
const guard = f => async (e, v0) => { RUNS++; const v = v0 || V3.VU.get(e.u), s = v && { p: v.root.position.clone(), g: v.g.scale.clone(), r: v.g.rotation.clone() };
  try { return await f(e, v) } catch (err) { if (v && V3.VU.has(v.id)) { v.root.position.copy(s.p); v.g.scale.copy(s.g); v.g.rotation.copy(s.r); v.g.visible = true; v.act = 0 } abortK(); throw err } };
/* squash and stretch (these primitive bodies have no pose rig) */
const body = v => { const s0 = v ? v.g.scale.clone() : null; return { set: (sx, sy) => v && v.g.scale.set(s0.x * sx, s0.y * sy, s0.z * sx), back: () => v && v.g.scale.copy(s0) } };

/* ---------- small pieces ---------- */
const steam = (x, y, z, n = 4, s = .8, up = 1.4) => { for (let i = 0; i < (R ? 1 : n); i++) later(i * 70, () => K.puff(x + (Math.random() - .5) * .3, y, z + (Math.random() - .5) * .3, STEAM, s, 900, up)) };
const soot = (x, y, z, n = 5, s = 1) => { for (let i = 0; i < (R ? 1 : n); i++) later(i * 60, () => K.puff(x + (Math.random() - .5) * .8, y + .2, z + (Math.random() - .5) * .8, '#2a2420', s, 1100, 1.2)) };
const flare = (x, y, z, c = FIRE2, s = 1.2, ms = 220) => run(spr(halo(), c, 1), ms, (t, m) => { m.position.set(x, y, z); m.scale.setScalar(s * (1 + t)); m.material.opacity = 1 - t });
/* where the Lord's back cannons sit, in world space */
const mouths = (v, x, y, z) => { const tall = v?.tall || 2.6, a = v ? v.g.rotation.y : 0, bx = Math.sin(a), bz = Math.cos(a), sx = Math.cos(a), sz = -Math.sin(a);
  return [-1, 1].map(d => [x - bx * .5 * tall / 2.6 + sx * d * .22 * tall / 2.6, y + tall * .86, z - bz * .5 * tall / 2.6 + sz * d * .22 * tall / 2.6]) };
/* four piston slams around the Lord: dust rings and grit */
const slams = (x, y, z) => { for (let i = 0; i < 4; i++) later(i * 70, () => { const a = P2 / 2 + i * P2, px = x + Math.cos(a) * .55, pz = z + Math.sin(a) * .55; K.shock(px, y, pz, '#c8b8a0', .9, 380); K.debris(px, y, pz, R ? 0 : 3, '#4a4038', 2.5); sfx('mace', { r: .55, g: .5 }) }) };
/* the open frame shared by every show: dim to soot, frame the Lord, warm light */
const open = async (e, v, c = FIRE, { d = 18, g = .8 } = {}) => { if (v) v.act = 1; K.dim(SOOT, .66, 360); gradeTo(g, 500); if (!bot()) await look(e.from ?? e.at, d, 300); const [x, y, z] = xyz(e.from ?? e.at); lightAt(c, x, y + 3, z); lightTo(8, 400); return [x, y, z] };

/* ---------- path emblems (white strokes, tinted) ---------- */
const glyph = draw => canvas(256, 256, q => { q.translate(128, 128); q.strokeStyle = q.fillStyle = '#fff'; q.shadowColor = '#fff'; q.shadowBlur = 10; q.lineWidth = 9; q.lineCap = q.lineJoin = 'round'; draw(q) });
const cog = (q, r, n, t) => { q.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU, rr = i % 2 ? r : r + t; q.lineTo(Math.cos(a - .12) * rr, Math.sin(a - .12) * rr); q.lineTo(Math.cos(a + .12) * rr, Math.sin(a + .12) * rr) } q.closePath(); q.stroke() };
let EM = null; const em = () => EM ??= {
  k_siege: glyph(q => { cog(q, 78, 10, 18); q.beginPath(); q.moveTo(-50, 26); q.lineTo(30, 26); q.lineTo(30, 46); q.lineTo(62, 0); q.lineTo(30, -46); q.lineTo(30, -26); q.lineTo(-50, -26); q.closePath(); q.stroke() }),
  k_assassin: glyph(q => { q.beginPath(); q.arc(0, 0, 70, 0, 7); q.stroke(); for (const a of [0, P2, Math.PI, -P2]) { q.beginPath(); q.moveTo(Math.cos(a) * 40, Math.sin(a) * 40); q.lineTo(Math.cos(a) * 104, Math.sin(a) * 104); q.stroke() } q.beginPath(); q.moveTo(-14, -36); q.lineTo(10, -4); q.lineTo(-10, 4); q.lineTo(14, 36); q.stroke() }),
  k_support: glyph(q => { q.beginPath(); q.arc(0, 30, 92, Math.PI, TAU); q.closePath(); q.stroke(); q.lineWidth = 6; for (let i = 1; i < 4; i++) { q.beginPath(); q.arc(0, 30, 92 * i / 4, Math.PI, TAU); q.stroke() } q.lineWidth = 9; cog(q, 24, 8, 9) }),
};
const floorEm = (path, x, y, z, c, ms = 2200, s = 2.6) => run(new T.Mesh(K.DISC, add(c, .9, em()[path])), ms, (t, m) => { m.renderOrder = 3; m.position.set(x, y + .12, z); m.rotation.y = t * .9; m.scale.setScalar(s * K.sEase(Math.min(1, t * 5))); m.material.opacity = .7 * Math.min(1, (1 - t) * 3) });
const crest = (path, x, y, z, c, ms = 1300, s = 1.6) => { const g = new T.Group(), h = spr(halo(), c, .9), m = spr(em()[path], '#ffffff', 1); m.material.color.copy(lin(c)).lerp(lin('#ffffff'), .45).multiplyScalar(1.7); g.add(h, m);
  return run(g, ms, t => { const k = out3(Math.min(1, t * 3)); g.position.set(x, y + 1.3 * k, z); m.scale.setScalar(s * (.4 + .6 * k)); h.scale.setScalar(s * 2.4 * k); const o = Math.min(1, (1 - t) * 3); m.material.opacity = o; h.material.opacity = .7 * o }) };
/* brass cogs orbiting the Lord, turning */
const COG = new T.TorusGeometry(1, .09, 4, 10);
const cogs = (x, y, z, n, r, ms, c = BRASS) => { const g = new T.Group(), L = Array.from({ length: n }, (_, i) => { const m = new T.Mesh(COG, add(c, .95)); m.s = .18 + (i % 3) * .07; g.add(m); return m });
  return run(g, ms, t => { const k = out3(Math.min(1, t * 3)), f = Math.min(1, (1 - t) * 3); L.forEach((m, i) => { const a = i / n * TAU + t * 3; m.position.set(x + Math.cos(a) * r * k, y + .8 + (i % 2) * .7 + t * .6, z + Math.sin(a) * r * k); m.rotation.set(P2 * .3, a, t * 12 * (i % 2 ? 1 : -1)); m.scale.setScalar(m.s * k); m.material.opacity = .95 * f }) }) };
const PAL = { k_siege: { c: FIRE, c2: FIRE2 }, k_assassin: { c: '#ff3a2a', c2: '#ffd0a0' }, k_support: { c: '#7fd8ff', c2: BRASS } };
const rise = async (e, v, P, { d = 15, ms = 2400, g = .82 } = {}) => { const [x, y, z] = await open(e, v, P.c, { d, g }); floorEm(e.path, x, y, z, P.c, ms); sigil(x, y, z, P.c2, ms * .6, 3.4); K.pillar(x, y, z, P.c, 9, 700); sfx('ultrise', { g: 1.1 }); return [x, y, z] };
/* the Lord's path look (ascskin-mech.js): hidden while the show builds, materialized on the crown flash, shown again at the end */
const beat = (e, v, k) => { try { V3.ascSkin?.[e.path]?.beat?.(e, v, k) } catch (err) { console.error(err) } };
const tf = f => guard(async (e, v) => { beat(e, v, 'pre'); try { return await f(e, v) } finally { beat(e, v, 'end') } });
const crown = async (e, v, P, [x, y, z], big = 1, k = 'pick') => { const tall = v?.tall || 2.6; beat(e, v, k); crest(e.path, x, y + tall, z, P.c, bot() ? 800 : 1300, 1.5 + .3 * big); K.shock(x, y, z, P.c, 2.6 * big, 600); K.rays(x, y + 1, z, P.c2, 4 + 2 * big, 600); flashKick(1.25 + .25 * big); K.flash(P.c, .25 * big, 360); sfx('ulthit', { at: e.at ?? e.from, g: .6, r: .9 });
  await hold(500); finish(500); K.release(); if (v) v.act = 0 };

/* ---------- IRONCLAD BARRAGE ---------- */
const barrage = async (e, v, { c = FIRE, shell = FIRE2, impact } = {}) => {
  const [x, y, z] = await open(e, v, c, { d: 20, g: .78 }), B = body(v), tall = v?.tall || 2.6, A = (e.area || [e.to]).filter(k => k !== undefined);
  /* beat 1: the stance. Pistons slam, the gauge screams in steam */
  sfx('crumble', { at: e.from, r: .6, g: 1 }); await K.tw(260, t => B.set(1 + .1 * K.sEase(t), 1 - .12 * K.sEase(t))); slams(x, y, z); K.quake(.5, 420);
  sfx('ultrise', { g: 1.3, r: 1.4 }); for (const [mx, my, mz] of mouths(v, x, y, z)) steam(mx, my - .2, mz, 5, .9, 2); K.pillar(x, y, z, c, 8, 600); await hold(380);
  /* beat 2: the back cannons kick up and fire, one shell for each tile */
  if (!bot()) look([(x + xyz(A[0])[0]) / 2, (z + xyz(A[0])[2]) / 2], 24, 300);
  const M2 = mouths(v, x, y, z), fly = [];
  for (let i = 0; i < A.length; i++) { const [mx, my, mz] = M2[i % 2], [a, h, b] = xyz(A[i]);
    flare(mx, my, mz, FIRE2, 1.6); sfx('boom', { at: e.from, r: 1.1 + i * .05, g: .55 }); K.flash(c, .18, 160); B.set(1.04, .95); later(80, () => B.back());
    fly.push(comet([mx, my, mz], [a, h + .2, b], shell, bot() ? 360 : 620, 5 + i * .4, 1.1).then(() => { /* beat 3: the shell bursts */
      K.pillar(a, h, b, c, 6, 520); K.shock(a, h, b, FIRE2, 1.6, 480); K.burst(a, h + .5, b, FIRE, R ? 0 : 16, 1.4); K.debris(a, h, b, R ? 0 : 5, '#2a2420', 4); soot(a, h, b, 3, 1); sfx('boom', { at: A[i], r: .7 + Math.random() * .2, g: .9 }); impact?.(A[i]) }));
    await hold(110) }
  await Promise.all(fly); K.flash(FIRE, .5, 380); flashKick(1.9); K.quake(1.1, 900); sfx('ulthit', { at: e.to, g: 1.1 }); K.rays(...xyz(e.to), c, 9, 800);
  /* beat 4: the ground boils (the lingering slag pools take over from here) */
  for (const k of A) { const [a, h, b] = xyz(k); embers(a, h, b, FIRE, R ? 4 : 18, .7, 1200, 1.6) }
  await hold(420); finish(600); K.release(); B.back(); if (v) v.act = 0 };
/* ---------- WAR FRAME (Patch 4.1, owner's call) ---------- */
const BL = '#8fe8ff', BL2 = '#e8fbff', UP = new T.Vector3(0, 1, 0);
/* a straight beam of light from a to b, r thick, fading out over ms */
const beam = (a, b, c, r, ms) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), L = d.length(), m = new T.Mesh(CYL, add(c, .95));
  m.position.copy(A); m.quaternion.setFromUnitVectors(UP, d.normalize()); m.renderOrder = 4;
  return run(m, ms, t => { const k = t < .15 ? t / .15 : 1 - (t - .15) / .85; m.scale.set(r * (.4 + .6 * k), L, r * (.4 + .6 * k)); m.material.opacity = .95 * k }) };
/* Frame Laser: the frame kneels, the rifle charges in a blue sun, one beam to the sky, then a beam to every enemy on the isle in one sweep */
const laser = async (e, v) => { const [x, y, z] = await open(e, v, BL, { d: 30, g: .8 }), tall = v?.tall || 4, B = body(v), gun = [x, y + tall * .5, z];
  sfx('ultrise', { g: 1.4, r: 1.8 }); await K.tw(300, t => B.set(1 + .06 * K.sEase(t), 1 - .1 * K.sEase(t)));
  run(spr(halo(), BL, 1), bot() ? 500 : 1100, (t, m) => { m.position.set(...gun); m.scale.setScalar(.5 + 3.5 * out3(t)); m.material.opacity = 1 - t * .4 });
  K.shock(x, y, z, BL, 3, 700); embers(x, y + 1, z, BL, R ? 4 : 24, 1.2, 900, 2.2); await hold(700); B.back();
  K.flash(BL2, .5, 240); beam(gun, [x, y + 40, z], BL, .35, 900); sfx('boom', { at: e.from, g: .8, r: 1.6 });
  const H = (e.hits || []).map(h => h[1]).filter(k => k !== undefined).sort((a, b) => { const [ax, , az] = xyz(a), [bx, , bz] = xyz(b); return Math.atan2(az - z, ax - x) - Math.atan2(bz - z, bx - x) });
  if (!bot()) look([x, z], 46, 500); await hold(360);
  for (let i = 0; i < H.length; i++) { const [a, h, b] = xyz(H[i]); later(i * (bot() ? 30 : 70), () => { beam([x, y + 40, z], [a, h + .2, b], BL, .22, 650); K.pillar(a, h, b, BL, 5, 500); K.shock(a, h, b, BL2, 1.4, 420); if (!R) K.burst(a, h + .4, b, BL, 10, 1.2) }) }
  await hold(H.length * (bot() ? 30 : 70) + 300); K.flash(BL, .35, 380); flashKick(1.6); K.quake(.9, 700); sfx('ulthit', { at: e.from, g: 1.2 });
  await hold(450); finish(600); K.release(); if (v) v.act = 0 };
/* the transformation: a blue column swallows the Lord, armour plates spin in, a flash, and the frame stands (the new body comes on the next sync) */
const frame = async e => { const v = V3.VU.get(e.u); if (!v) return; const p = v.root.position, [x, y, z] = [p.x, p.y, p.z]; v.act = 1;
  K.dim(SOOT, .6, 360); gradeTo(.8, 500); if (!bot()) await look(e.at, 14, 400); lightAt(BL, x, y + 3, z); lightTo(9, 400);
  sfx('ultrise', { g: 1.3, r: 1.2 }); column(x, y, z, BL, 1.2, 14, bot() ? 700 : 1800); cogs(x, y, z, 8, 1.6, bot() ? 700 : 1800, '#e9e6dc'); steam(x, y + .4, z, 8, 1.2, 2.4);
  await K.tw(bot() ? 300 : 900, t => v.g.scale.setScalar(1 + .6 * K.sEase(t)));
  K.flash(BL2, .8, 420); K.quake(1, 800); K.shock(x, y, z, BL, 3.4, 800); K.rays(x, y, z, BL, 12, 900); sfx('boom', { at: e.at, g: 1, r: .8 });
  V3.float?.(e.at, 'War Frame', 'gr'); await hold(900); finish(600); K.release(); v.act = 0 };
V3.ultX.klord = (e, v) => e.laser ? guard(laser)(e, v) : guard(barrage)(e, v);
{ const play0 = V3.play; V3.play = async (e, next) => { if (e.t === 'fx' && e.k === 'kgun') { try { await frame(e) } catch (err) { console.error(err); abortK() } return } return play0(e, next) } }

/* ---------- Rail-Slug: coils charge on the Lord, one white-hot slug tears down the line ---------- */
const BEAM = new T.CylinderGeometry(1, 1, 1, 12, 1, true).rotateX(P2).translate(0, 0, .5);
const rail = async (e, v) => { const P = PAL.k_assassin, [x, y, z] = await open(e, v, P.c, { d: 20, g: .72 }), tall = v?.tall || 2.6, L = e.line || [], end = L[Math.max(0, (e.reach || L.length) - 1)] ?? e.to, [ex, ey, ez] = xyz(end);
  const B = body(v); slams(x, y, z); sfx('arcane', { at: e.from, r: .6, g: 1.2 });
  for (let i = 0; i < 3; i++) later(i * 120, () => ring(x, y + tall * .55, z, i % 2 ? P.c2 : P.c, 1.2 - i * .2, 500, P2)); await K.tw(420, t => B.set(1 + .06 * Math.sin(t * 30), 1 - .05 * K.sEase(t)));
  const g = new T.Group(), core = new T.Mesh(BEAM, add('#ffffff', 1)), glow = new T.Mesh(BEAM, add(P.c, .7)); g.add(glow, core); const sy = y + tall * .6; g.position.set(x, sy, z); g.lookAt(ex, ey + .8, ez); const len = Math.hypot(ex - x, ey + .8 - sy, ez - z) + 1;
  sfx('boom', { at: e.from, r: 1.5, g: 1.2 }); sfx('fire', { at: e.from, r: 1.6, g: .9 }); K.flash('#fff0e0', .55, 300); flashKick(2); K.quake(.8, 500); flare(x, sy, z, '#ffffff', 2.4, 300);
  const hits = (e.hits || []).map(([, pos]) => pos); let n = 0;
  await run(g, bot() ? 380 : 620, t => { const k = Math.min(1, t * 4), f = 1 - seg(t, .5, 1); core.scale.set(.06 * f + .01, .06 * f + .01, len * k); glow.scale.set(.22 * f + .02, .22 * f + .02, len * k); glow.material.opacity = .7 * f;
    while (n < hits.length && k * len >= Math.hypot(xyz(hits[n])[0] - x, xyz(hits[n])[2] - z)) { const [a, h, b] = xyz(hits[n++]); K.pillar(a, h, b, P.c, 6, 420); K.burst(a, h + .8, b, '#ffd0a0', R ? 0 : 18, 1.6); K.shock(a, h, b, P.c, 1.4, 400); sfx('steel', { at: hits[n - 1], r: .6, g: .9 }) } });
  for (const k of L.slice(0, e.reach || L.length)) { const [a, h, b] = xyz(k); if (!R && Math.random() < .5) K.puff(a, h + .2, b, '#3a3028', .7, 800, 1) }
  B.back(); await hold(300); finish(500); K.release(); if (v) v.act = 0 };

/* ---------- Aegis Dome: brass domes close over every engine ---------- */
const DOMEM = () => add('#2f8fe0', 0);
const domes = (e, ms = 1400) => { const o = owner(e), L = G.U.filter(u => u.o === o && !isB(u)).map(u => V3.VU.get(u.id)).filter(Boolean); if (!L.length) return;
  const g = new T.Group(), D = L.map(v => { const d = new T.Mesh(K.DOME, DOMEM()), r = new T.Mesh(COG, add(BRASS, .9)); g.add(d, r); return [v, d, r] }); LIVE.add(g); K.scene.add(g);
  sfx('arcane', { r: .7, g: 1 }); return K.tw(ms, t => { const k = out3(Math.min(1, t * 3)), f = Math.min(1, (1 - t) * 2.5); for (const [v, d, r] of D) { const p = v.root.position, s = (v.tall || 1.6) * .7; d.position.copy(p); d.scale.setScalar(s * k); d.material.opacity = .34 * f; r.position.set(p.x, p.y + .08, p.z); r.rotation.set(P2, 0, t * 4); r.scale.setScalar(s * k); r.material.opacity = .9 * f } }).then(() => free(g)) };

/* ---------- paths ---------- */
V3.ascFx = Object.assign(V3.ascFx || {}, {
  k_siege: {
    /* the Breaker's frame thickens: a ram-cog emblem, cogs spin up, steam vents and the chassis plates slam on */
    pick: tf(async (e, v) => { const P = PAL.k_siege, p = await rise(e, v, P), [x, y, z] = p, B = body(v); cogs(x, y, z, 6, 1.3, 2000); slams(x, y, z); steam(x, y + 2, z, 6, 1, 2);
      await hold(700); sfx('mace', { at: e.at, r: .5, g: 1.2 }); await K.tw(260, t => B.set(1 + .1 * Math.sin(t * Math.PI), 1 - .06 * Math.sin(t * Math.PI))); B.back(); K.wall(x, y, z, P.c, 1.6, 2, 500); await hold(500); await crown(e, v, P, p) }),
    /* Hydraulic Ram: a ram head of light punches forward from the Lord */
    top: tf(async (e, v) => { const P = PAL.k_siege, p = await rise(e, v, P, { ms: 1700 }), [x, y, z] = p; slams(x, y, z); K.quake(.6, 400);
      for (let i = 0; i < 3; i++) later(i * 140, () => K.shock(x, y, z, i % 2 ? P.c2 : P.c, 2 + i, 520)); await hold(700); await crown(e, v, P, p, .8, 'top') }),
    /* Bunker Buster: the barrage with heavier black-soot shells that choke the towers they hit */
    ult: guard(async (e, v) => barrage(e, v, { shell: '#ffd27a', impact: k => { const b = G.U.find(u => u.pos === k && isB(u)); if (b) { const [a, h, c] = xyz(k); soot(a, h + 1, c, 6, 1.4); K.wall(a, h, c, '#2a2420', 1.2, 2.4, 700) } } })),
  },
  k_assassin: {
    /* Turbine Legs: a crosshair emblem, turbine rings spin round the legs, a white heat haze */
    pick: tf(async (e, v) => { const P = PAL.k_assassin, p = await rise(e, v, P, { g: .7 }), [x, y, z] = p; for (let i = 0; i < 4; i++) later(i * 160, () => ring(x, y + .4 + i * .15, z, i % 2 ? P.c2 : P.c, 1, 600, P2));
      steam(x, y + .3, z, 6, .7, .8); sfx('arcane', { at: e.at, r: 1.2, g: .9 }); await hold(1100); await crown(e, v, P, p) }),
    /* Meltdown Protocol: the furnace overheats, the chest grate flares white */
    top: tf(async (e, v) => { const P = PAL.k_assassin, p = await rise(e, v, P, { ms: 1700, g: .66 }), [x, y, z] = p, tall = v?.tall || 2.6; flare(x, y + tall * .55, z + .3, '#ffffff', 3, 900); embers(x, y + 1, z, P.c, 40, 1, 1200, 3);
      sfx('fire', { at: e.at, r: .8, g: 1.1 }); await hold(800); await crown(e, v, P, p, .9, 'top') }),
    ult: guard(rail),
  },
  k_support: {
    /* Pressure Conduit: brass pipes of light run out to the engines near the Lord, gauges ring */
    pick: tf(async (e, v) => { const P = PAL.k_support, p = await rise(e, v, P, { g: .86 }), [x, y, z] = p, o = owner(e); cogs(x, y, z, 8, 1.5, 2200, BRASS);
      for (const u of G.U.filter(u => u.o === o && !isB(u) && dist(u.pos, e.at) <= 4 && u.pos !== e.at)) { const [a, h, b] = xyz(u.pos); comet([x, y + 1.2, z], [a, h + 1, b], P.c, 520, 1, .8) }
      sfx('coin', { at: e.at, r: .7, g: .7 }); await hold(1100); await crown(e, v, P, p) }),
    /* Automated Turret Grid: every tower of the seat pulses and rings its neighbours */
    top: tf(async (e, v) => { const P = PAL.k_support, p = await rise(e, v, P, { ms: 1700 }), o = owner(e);
      for (const b of G.U.filter(u => u.o === o && KIND[u.k]?.tower)) { const [a, h, c] = xyz(b.pos); K.pillar(a, h, c, P.c, 8, 700); K.shock(a, h, c, P.c, 2.4, 700) } sfx('ultrise', { g: .8, r: 1.3 }); await hold(800); await crown(e, v, P, p, .8, 'top') }),
    /* Aegis Dome: a lighter barrage, then brass domes close over every engine on the map */
    ult: guard(async (e, v) => { await barrage(e, v, { c: '#ff8a3a', shell: '#ffe0b0' }); if (!bot()) await look(e.from, 22, 300); await domes(e, bot() ? 700 : 1600) }),
  },
});
V3.ascFx.abortK = abortK; for (const k of ['k_siege', 'k_assassin', 'k_support']) V3.ascFx[k].abort = abortK;

/* ---------- lingering: slag pools ---------- */
let SLM = null; const slagM = () => SLM ??= { core: keep(new T.MeshBasicMaterial({ color: lin('#1a0d06'), transparent: true, opacity: .85, depthWrite: false, toneMapped: false, fog: false })), glow: keep(add(FIRE, .7, halo())), ring: keep(add(FIRE2, .5, K.RINGT)) };
const SLAG = new Map();
const slagTick = (dt, t) => {
  const on = new Set(G && !K.view().demo ? (G.slag || []).filter(s => G.P[s.o]?.alive).map(s => s.k) : []);
  for (const [k, g] of SLAG) if (!on.has(k)) { g.fade = (g.fade || 0) + dt * 1.5; if (g.fade >= 1) { K.scene.remove(g); SLAG.delete(k) } else g.scale.setScalar(1 - g.fade) }
  for (const k of on) { let g = SLAG.get(k); if (!g) { const M3 = slagM(); g = new T.Group(); const c = new T.Mesh(K.HG, M3.core), l = new T.Mesh(K.DISC, M3.glow), r = new T.Mesh(K.DISC, M3.ring); c.scale.setScalar(.95); l.scale.setScalar(.95); r.scale.setScalar(.8); c.position.y = .04; l.position.y = .06; r.position.y = .07; c.renderOrder = l.renderOrder = r.renderOrder = 2; g.add(c, l, r); g.r = r; g.l = l; const [x, y, z] = xyz(k); g.position.set(x, y, z); g.ph = Math.random() * 6; K.scene.add(g); SLAG.set(k, g) }
    g.fade = 0; g.scale.setScalar(1); g.r.rotation.y = t * .4 + g.ph; g.r.scale.setScalar(.6 + .25 * ((t * .6 + g.ph) % 1)); g.l.material.opacity = .55 + .2 * Math.sin(t * 3 + g.ph);
    if (!R && Math.random() < dt * 1.6) { const [x, y, z] = xyz(k); K.burst(x + (Math.random() - .5) * .9, y + .1, z + (Math.random() - .5) * .9, Math.random() < .5 ? FIRE : FIRE2, 1, .25); if (Math.random() < .3) K.puff(x, y + .1, z, '#2a2420', .5, 900, .8) } } };
const slagReset = () => { for (const [, g] of SLAG) K.scene.remove(g); SLAG.clear() };
{ const tick0 = V3.fxTick, reset0 = V3.fxReset; V3.fxTick = (dt, t) => { tick0?.(dt, t); try { slagTick(dt, t) } catch (err) { console.error(err); slagReset() } }; V3.fxReset = () => { reset0?.(); slagReset() } }

/* ---------- Dynamo Foundry Overclock: the dynamo spins up, steam blasts, every unit of the seat flashes orange ---------- */
const overclock = async e => { const [x, y, z] = xyz(e.at); sfx('ultrise', { at: e.at, g: .7, r: 1.6 }); steam(x, y + 1.4, z, 6, 1, 2.2); K.shock(x, y, z, FIRE, 2.4, 600); K.pillar(x, y, z, FIRE2, 6, 600);
  for (const u of G.U.filter(u => u.o === e.p && !isB(u))) { const v = V3.VU.get(u.id); if (!v) continue; const p = v.root.position; K.shock(p.x, p.y, p.z, FIRE2, 1.1, 420); if (!R) K.burst(p.x, p.y + .6, p.z, FIRE, 4, .5) }
  V3.float?.(e.at, 'Overclock', 'gr'); await V3.wait(bot() ? 160 : 380) };
{ const play0 = V3.play; V3.play = async (e, next) => { if (e.t === 'fx' && e.k === 'overclock') { try { await overclock(e) } catch (err) { console.error(err) } return } return play0(e, next) } }
}
}
