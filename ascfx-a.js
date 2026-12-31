/* Lord Ascendancy spectacle, part A (humans, demons, aliens, mages). The rules send three events per path:
     fx asc_pick { path, u, at }   a path is chosen: a 2-3 s ascension on the Lord
     fx asc_top  { path, u, at }   round 16, the capstone wakes: a 1.5-2 s flourish
     ult { u, k, from, to, line, hits, fall, path }   the Lord casts the path's ult variant
   Each path registers V3.ascFx[path] = { pick(e), top(e), ult(e, v) }; every function returns a promise that resolves
   when the show is over. ascfx-b.js adds dino, fish and fairy the same way.
   It builds on ultfx.js (V3.ultX.kit: grade, ult light, camera, particles). If ultfx.js is missing nothing is
   registered and scene.js plays the plain ult. Some ult variants wrap the race's own ultimate (Kingsfall, Damnation,
   Star Gate) and add a path layer around it, so the follow-up events (warps, starfall) keep working.
   Rules as in ultfx.js: reused meshes and textures are built once and marked keep; anything per cast is freed; every
   wait goes through V3.wait / tw / later so bot turns (V3.speed > 1) run shorter, and bot turns also skip a few
   optional beats; reduced motion gets no flashes, no shake, no exposure kicks and fewer particles.
   V3.ascFx.abort() frees every live prop, puts any Lord or victim that was lifted, hidden or scaled back on its tile,
   and resets grade, light, FOV and vignette. */
{
const T = THREE, K = V3.kit, U = V3.ultX?.kit, R = K.reduce, P2 = Math.PI / 2, TILE = 1.732;
if (U) {
const { gradeTo, flashKick, lightAt, lightTo, look, finish, embers, comet, column, ring, sigil, run, tmp, add, spr, canvas, xyz, later, tx, keep, lin, out3, ease3, seg, cl, CYL, CONE, TOR } = U;
const sfx = (k, o) => V3.sfx(k, o), halo = () => M.halo, fast = () => V3.speed > 1, VOf = e => V3.VU.get(e.u);
const ownerOf = id => V3.VU.get(id)?.u, alive = id => G.U.some(u => u.id === id);

/* ---------- live props, held units, abort ---------- */
const LIVE = new Set(), HELD = new Map(); let RUNS = 0;
const hold = o => { K.scene.add(o); LIVE.add(o); return o };
const free = o => { if (!o) return; LIVE.delete(o); o.parent?.remove(o); o.traverse(x => { if (x.material && !x.material.userData.keep) x.material.dispose(); if (x.geometry?.userData.tmp) x.geometry.dispose() }) };
/* remember a unit's transform before an effect lifts, hides, spins or scales it */
const grab = v => { if (v && !HELD.has(v.id)) HELD.set(v.id, { v, s: v.root.scale.x, ry: v.g.rotation.y }); return v };
const reset = h => { const v = h.v; if (!V3.VU.has(v.id)) return; v.root.scale.setScalar(h.s); v.g.visible = true; v.g.position.x = 0; v.g.rotation.y = h.ry; v.g.rotation.z = 0; if (v.u && v.u.pos !== undefined && G.U.includes(v.u)) K.place(v, v.u.pos); M.pose(v.g, {}); v.act = 0 };
const letGo = v => { const h = v && HELD.get(v.id); if (!h) return; HELD.delete(v.id); reset(h) };
const begin = () => ++RUNS;
const abort = () => { for (const o of [...LIVE]) free(o); for (const [, h] of HELD) reset(h); HELD.clear(); V3.ultX.abort(); K.release();
  const n = RUNS; setTimeout(() => { if (n === RUNS) V3.ultX.abort() }, 750) };
const fr0 = V3.fxReset; V3.fxReset = () => { for (const o of [...LIVE]) free(o); HELD.clear(); fr0?.() };

/* ---------- small shared pieces ---------- */
const sprite = (map, c, o = 1) => spr(map, c, o);
const std = (c, e = '#000', ei = 0, m = .8, r = .4) => new T.MeshStandardMaterial({ color: lin(c), emissive: lin(e), emissiveIntensity: ei, metalness: m, roughness: r, transparent: true, envMapIntensity: .8 });
const solid = (c, o = 1) => new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide, fog: false });
const yawTo = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const lerp = (a, b, t) => a + (b - a) * t;
/* a spiral of glowing motes rising (or falling, up = 0) around a point */
const motes = (x, y, z, c, { n = 60, r0 = 1.4, r1 = .4, h = 3, ms = 1000, turns = 2.2, up = 1, size = .32 } = {}) => { if (R) n = Math.min(n, 14);
  const g = tmp(new T.BufferGeometry()), p = new Float32Array(n * 3); g.setAttribute('position', new T.BufferAttribute(p, 3));
  const m = new T.Points(g, new T.PointsMaterial({ map: halo(), color: lin(c).multiplyScalar(2), size, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); m.frustumCulled = false;
  const ph = Array.from({ length: n }, (_, i) => [(i % 3) / 3 * 6.283 + Math.random() * .4, Math.random() * .4, .8 + Math.random() * .4]);
  return run(m, ms, t => { for (let i = 0; i < n; i++) { const [a0, d, sp] = ph[i], q = cl((t - d) / (1 - d)), k = up ? q : 1 - q, a = a0 + k * turns * 6.283 * sp, r = r0 + (r1 - r0) * k; p[i * 3] = x + Math.cos(a) * r; p[i * 3 + 1] = y + k * h; p[i * 3 + 2] = z + Math.sin(a) * r } g.attributes.position.needsUpdate = true; m.material.opacity = Math.min(1, (1 - t) * 3, t * 8) }) };
/* a flat glowing strip on the floor from a to b (roads, cracks, fissures); map scrolls along its length */
const strip = (a, b, c, w, ms, map, { o = 1, grow = .25, y = .07, hold: hd = .6 } = {}) => { const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz) || .01, m = new T.Mesh(tmp(new T.PlaneGeometry(1, 1).rotateX(-P2)), add(c, o, map)); m.renderOrder = 2;
  return run(m, ms, (t, m) => { const k = out3(Math.min(1, t / grow)); m.position.set(a[0] + dx * k / 2, Math.max(a[1], b[1]) + y, a[2] + dz * k / 2); m.rotation.y = Math.atan2(dx, dz); m.scale.set(w, 1, L * k + .01); m.material.opacity = o * (t < hd ? 1 : (1 - t) / (1 - hd)) }) };
/* a translucent bubble (shields, stasis) */
const SPH = new T.SphereGeometry(1, 24, 14);
const bubble = (x, y, z, c, r, ms, { geo = SPH, o = .32 } = {}) => { const g = new T.Group(), f = new T.Mesh(geo, add(c, o)), w = new T.Mesh(geo, new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(1.6), wireframe: true, transparent: true, opacity: .35, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); g.add(f, w);
  return run(g, ms, (t, g) => { const k = out3(Math.min(1, t * 4)); g.position.set(x, y, z); g.scale.setScalar(r * (.2 + .8 * k) * (1 + .04 * Math.sin(t * 20))); g.rotation.y = t * 1.5; const fo = Math.min(1, (1 - t) * 4); f.material.opacity = o * fo; w.material.opacity = .35 * fo }) };
/* allies of a unit within r tiles (no buildings) */
const allies = (o, k, r) => G.U.filter(u => u.o === o && !isB(u) && u.k !== 'lord' && dist(u.pos, k) <= r && V3.VU.has(u.id));
const isBuild = id => { const u = ownerOf(id); return !!(u && isB(u)) };
/* the opening shared by every pick and capstone: vignette, grade down, frame the Lord */
const stage = async (e, v, { at, d = 13, ms = 320, dimC = '#000', dimA = .62, grade = .82 } = {}) => { begin(); K.dim(dimC, dimA, ms + 200); gradeTo(grade, ms + 300); await look(at, d, ms); if (v) v.act = 1 };
/* frame a line from the Lord: the same framing Kingsfall uses */
const lineShot = (x, z, end) => { const dx = end[0] - x, dz = end[2] - z, len = Math.hypot(dx, dz) || 1, L0 = Math.min(len, 22); return { fc: [x + dx / len * L0 * .3, z + dz / len * L0 * .3 - 1.5], fd: cl(17 + L0 * .45, 20, 30), len, ux: dx / len, uz: dz / len, yaw: Math.atan2(dx, dz) } };

/* ---------- path emblems: one canvas each, white so a material can tint it ---------- */
const EMB = {}, DRAW = {
  h_bastion: q => { q.beginPath(); q.moveTo(-46, -50); for (const [a, b] of [[-46, -66], [-28, -66], [-28, -54], [-9, -54], [-9, -66], [9, -66], [9, -54], [28, -54], [28, -66], [46, -66], [46, -50]]) q.lineTo(a, b); q.lineTo(46, 10); q.quadraticCurveTo(40, 52, 0, 74); q.quadraticCurveTo(-40, 52, -46, 10); q.closePath(); q.stroke(); q.beginPath(); q.moveTo(-26, -16); q.lineTo(0, 10); q.lineTo(26, -16); q.moveTo(-26, 12); q.lineTo(0, 38); q.lineTo(26, 12); q.stroke() },
  h_duelist: q => { for (const s of [-1, 1]) { q.save(); q.rotate(s * .62); q.beginPath(); q.moveTo(0, -78); q.lineTo(0, 54); q.moveTo(-18, 40); q.lineTo(18, 40); q.stroke(); q.beginPath(); q.arc(0, 58, 6, 0, 7); q.stroke(); q.restore() } q.beginPath(); q.moveTo(-26, -40); q.lineTo(-26, -60); q.lineTo(-13, -50); q.lineTo(0, -66); q.lineTo(13, -50); q.lineTo(26, -60); q.lineTo(26, -40); q.closePath(); q.stroke() },
  h_oath: q => { for (let i = 0; i < 12; i++) { q.save(); q.rotate(i / 12 * 6.283); q.beginPath(); q.moveTo(0, -44); q.lineTo(0, -60); q.stroke(); q.restore() } q.beginPath(); q.arc(0, 0, 34, 0, 7); q.stroke(); q.beginPath(); q.moveTo(0, -84); q.lineTo(0, 76); q.moveTo(-26, -22); q.lineTo(26, -22); q.stroke() },
  d_tyrant: q => { q.beginPath(); q.moveTo(-52, 30); q.lineTo(-40, -30); q.lineTo(-20, 4); q.lineTo(0, -52); q.lineTo(20, 4); q.lineTo(40, -30); q.lineTo(52, 30); q.closePath(); q.stroke(); for (const s of [-1, 1]) { q.beginPath(); q.moveTo(s * 50, 10); q.quadraticCurveTo(s * 90, -10, s * 72, -70); q.stroke() } q.beginPath(); q.moveTo(-52, 46); q.lineTo(52, 46); q.stroke() },
  d_reaper: q => { q.beginPath(); q.moveTo(26, 80); q.lineTo(-6, -70); q.stroke(); q.beginPath(); q.moveTo(-6, -70); q.quadraticCurveTo(-70, -70, -84, -10); q.quadraticCurveTo(-58, -50, -10, -48); q.stroke(); q.beginPath(); q.arc(4, -6, 9, 0, 7); q.stroke() },
  d_covenant: q => { q.beginPath(); for (let i = 0; i <= 5; i++) { const a = i * 4 / 5 * Math.PI - P2; q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 80, Math.sin(a) * 80) } q.stroke(); q.beginPath(); q.ellipse(0, 0, 22, 12, 0, 0, 7); q.stroke(); q.beginPath(); q.arc(0, 0, 6, 0, 7); q.fill() },
  a_lance: q => { for (const r of [76, 52, 28]) { q.beginPath(); q.moveTo(0, -r); q.lineTo(r, 0); q.lineTo(0, r); q.lineTo(-r, 0); q.closePath(); q.stroke() } q.beginPath(); q.moveTo(0, -96); q.lineTo(0, -60); q.moveTo(0, 96); q.lineTo(0, 60); q.moveTo(-96, 0); q.lineTo(-60, 0); q.moveTo(96, 0); q.lineTo(60, 0); q.stroke(); q.beginPath(); q.arc(0, 0, 5, 0, 7); q.fill() },
  a_abduct: q => { q.beginPath(); q.ellipse(0, -30, 66, 18, 0, 0, 7); q.stroke(); q.beginPath(); q.arc(0, -40, 26, Math.PI, 0); q.stroke(); for (let i = 0; i < 3; i++) { const yy = 2 + i * 24, w = 22 + i * 14; q.beginPath(); q.ellipse(0, yy, w, 5 + i * 2, 0, 0, 7); q.stroke() } q.beginPath(); q.moveTo(-14, -12); q.lineTo(-56, 76); q.moveTo(14, -12); q.lineTo(56, 76); q.stroke() },
  a_hive: q => { const hx = (cx, cy, r) => { q.beginPath(); for (let i = 0; i <= 6; i++) { const a = i / 6 * 6.283; q[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r) } q.stroke() }; hx(0, 0, 24); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + Math.PI / 6; hx(Math.cos(a) * 44, Math.sin(a) * 44, 24) } },
  m_rift: q => { q.beginPath(); q.moveTo(-10, -86); for (const [a, b] of [[14, -50], [-12, -18], [16, 14], [-8, 46], [10, 86]]) q.lineTo(a, b); q.stroke(); q.beginPath(); q.moveTo(-40, -20); q.lineTo(-58, 0); q.lineTo(-40, 20); q.moveTo(40, -20); q.lineTo(58, 0); q.lineTo(40, 20); q.stroke() },
  m_blink: q => { q.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 - P2, r = i % 2 ? 16 : 84; q.lineTo(Math.cos(a) * r, Math.sin(a) * r) } q.closePath(); q.stroke(); q.beginPath(); q.arc(0, 0, 50, -2.4, -.7); q.stroke() },
  m_chrono: q => { for (let i = 0; i < 12; i++) { q.save(); q.rotate(i / 12 * 6.283); q.beginPath(); q.moveTo(0, -i % 3 ? -76 : -70); q.lineTo(0, -88); q.stroke(); q.restore() } q.beginPath(); q.moveTo(0, 0); q.lineTo(0, -60); q.moveTo(0, 0); q.lineTo(38, 14); q.stroke(); q.beginPath(); q.moveTo(-18, 30); q.lineTo(18, 30); q.lineTo(-18, 66); q.lineTo(18, 66); q.closePath(); q.stroke() },
};
const emb = id => EMB[id] ??= canvas(256, 256, q => { q.translate(128, 128); q.strokeStyle = q.fillStyle = '#fff'; q.shadowColor = '#fff'; q.shadowBlur = 8; q.lineCap = q.lineJoin = 'round';
  q.lineWidth = 5; q.beginPath(); q.arc(0, 0, 120, 0, 7); q.stroke(); q.lineWidth = 2; q.beginPath(); q.arc(0, 0, 106, 0, 7); q.stroke(); for (let i = 0; i < 24; i++) { q.save(); q.rotate(i / 24 * 6.283); q.beginPath(); q.moveTo(0, -106); q.lineTo(0, i % 2 ? -112 : -118); q.stroke(); q.restore() }
  q.lineWidth = 6; DRAW[id](q) });
/* the emblem above the Lord's head: swells in on a halo ring, holds, then sinks into the Lord */
const crown = (x, y, z, id, c, ms = 1300, s = 1.7) => { const g = new T.Group(), e = sprite(emb(id), c, 1), h = sprite(halo(), c, .4), r = new T.Mesh(TOR, add(c, .9)); r.rotation.x = P2; g.add(h, e, r);
  return run(g, ms, (t, g) => { const k = out3(Math.min(1, t * 3)), sink = ease3(seg(t, .7, 1)); g.position.set(x, y + .4 * (1 - k) - sink * 1.6, z); e.scale.setScalar(s * k * (1 - sink * .8)); h.scale.setScalar(s * 2 * k * (1 - sink)); r.scale.setScalar(.9 * k * (1 - sink * .5)); r.rotation.z = t * 4; e.material.opacity = 1 - sink; h.material.opacity = .4 * (1 - sink); r.material.opacity = .9 * (1 - sink) }) };

/* ---------- the two shared shows: ascension (pick) and awakening (capstone) ---------- */
/* P = { id, c, c2, dim, r (sfx pitch), rise(ctx) -> promise ~1 s, cap(ctx) -> promise ~0.8 s, aura (tiles) } */
/* the path look (ascskin-a.js): hidden at the start of a show, built and materialized on its flash */
const beat = (e, v, k) => { try { V3.ascSkin?.[e.path]?.beat?.(e, v, k) } catch (err) { console.error(err) } };
const ctxOf = (e, v) => { const at = e.at ?? v?.u.pos, [x, y, z] = xyz(at); return { e, v, at, x, y, z, tall: v?.tall || 2.4, o: v?.u.o } };
const ascend = async (e, P) => {
  const v = grab(VOf(e)), C = ctxOf(e, v), { x, y, z, at, tall } = C, c = P.c, c2 = P.c2;
  beat(e, v, 'pre');
  try {
    await stage(e, v, { at, d: 13, dimC: P.dim, dimA: .68, grade: .78 });
    if (v) M.pose(v.g, { r: 2.2, l: 2.2, lean: -.2, glow: 2.4 }); sfx('ultrise', { g: 1.1 }); sfx('arcane', { at, r: P.r || .7, g: 1.1 });
    lightAt(c, x, y + 2.5, z); lightTo(8 * (P.soft || 1), 400);
    sigil(x, y, z, c, 2700, 3.3, emb(P.id)); sigil(x, y + .01, z, c2, 1600, 2.1); K.pillar(x, y, z, c, 9, 1300);
    motes(x, y, z, c2, { n: 60, h: tall + 1.4, ms: 1300 });
    await P.rise({ ...C, c, c2 });
    /* the crowning */
    const so = P.soft || 1; flashKick(1 + .45 * so); K.flash(c, .32 * so, 420); K.quake(.45, 420); sfx('ulthit', { at, g: .9 }); sfx('gong', { at, r: P.gong || .8, g: .7 }); lightTo(10 * so, 60);
    column(x, y, z, c, .8, 9, 900, { spin: 5, o: .5 * so }); K.shock(x, y, z, c, 3.4, 700); later(90, () => K.shock(x, y, z, c2, 2.2, 600)); K.rays(x, y + tall * .5, z, c, 7 * (.4 + .6 * so), 800);
    crown(x, y + tall + 1, z, P.id, c, fast() ? 900 : 1300); embers(x, y, z, c2, 60, 1.6, 1300, 3.2); beat(e, v, 'pick');
    if (v) M.pose(v.g, { r: .6, l: .6, lean: .1, glow: 2 });
    await V3.wait(fast() ? 600 : 1000); finish(600);
  } finally { beat(e, v, 'end'); letGo(v); K.release() } };
const awaken = async (e, P) => {
  const v = grab(VOf(e)), C = ctxOf(e, v), { x, y, z, at, tall } = C, c = P.c, c2 = P.c2;
  beat(e, v, 'pre');
  try {
    await stage(e, v, { at, d: 14, ms: 260, dimC: P.dim, dimA: .55, grade: .85 });
    if (v) M.pose(v.g, { r: 2.4, l: 2.4, lean: -.25, glow: 2.6 }); sfx('arcane', { at, r: (P.r || .7) * 1.2, g: 1 }); sfx('gong', { at, r: P.gong || .8, g: .6 });
    lightAt(c, x, y + 2.5, z); lightTo(10, 260);
    const g = new T.Group(), em = sprite(emb(P.id), c2, 1), rs = sprite(K.RAYT, c, .9); g.add(rs, em); g.position.set(x, y + tall + 1.1, z);
    run(g, 700, (t, g) => { const k = out3(Math.min(1, t * 2.5)); em.scale.setScalar(2.6 * k * (1 - ease3(seg(t, .6, 1)) * .7)); rs.scale.setScalar(5 * k); rs.material.rotation = t * 2; em.material.opacity = rs.material.opacity = Math.min(1, (1 - t) * 3) });
    await P.cap({ ...C, c, c2 });
    flashKick(1.4); K.flash(c, .38, 360); sfx('ulthit', { at, g: .7, r: 1.1 }); lightTo(12, 60); beat(e, v, 'top');
    const ar = (P.aura || 2) * TILE + .4; ring(x, y + .15, z, c, ar, 800); K.shock(x, y, z, c2, ar * .9, 700); K.pillar(x, y, z, c, 7, 700);
    if (v) M.pose(v.g, { r: .4, l: .4, glow: 1.8 }); await V3.wait(fast() ? 300 : 520); finish(500);
  } finally { beat(e, v, 'end'); letGo(v); K.release() } };

/* =====================================================================================================
   HUMANS
   ===================================================================================================== */
/* Bastion Marshal: bronze plate. Tower shields slam up round him; the Siege Standard is planted; the ult is a
   Kingsfall whose line is led by a chevron battering ram that ratchets back and slams the buildings */
const SLAB = new T.BoxGeometry(1, 1.7, .16).translate(0, .85, 0), WEDGE = (() => { const s = new T.Shape(); s.moveTo(0, 1.1); s.lineTo(1.2, -.6); s.lineTo(.7, -.6); s.lineTo(0, .35); s.lineTo(-.7, -.6); s.lineTo(-1.2, -.6); s.closePath(); return new T.ExtrudeGeometry(s, { depth: .5, bevelEnabled: true, bevelThickness: .06, bevelSize: .06, bevelSegments: 1 }).rotateX(P2).translate(0, .6, 0) })();
const ram = (x, y, z, yaw, c, c2, back = 1.2, reach = 6, ms = 1100) => { const g = new T.Group(), m = new T.Mesh(WEDGE, std('#8a5a2a', '#ff6a10', .5, .9, .35)), sh = new T.Mesh(WEDGE, add(c2, .35)); sh.scale.setScalar(1.12); g.add(m, sh); g.rotation.y = yaw;
  const ux = Math.sin(yaw), uz = Math.cos(yaw); let hit = 0;
  return run(g, ms, (t, g) => { const pull = out3(seg(t, 0, .45)), slam = ease3(seg(t, .55, .72)), fade = seg(t, .8, 1), d = .9 - back * pull + (back + reach) * slam; g.position.set(x + ux * d + (t < .55 && t > .3 ? (Math.random() - .5) * .06 : 0), y + .1, z + uz * d); g.scale.setScalar(1 - fade * .6); m.material.opacity = 1 - fade; sh.material.opacity = .35 * (1 - fade) + .4 * slam * (1 - fade);
    if (!hit && slam >= 1) { hit = 1; const px = x + ux * (d), pz = z + uz * d; K.debris(px, y, pz, 8, '#6a4a2a', 5); K.shock(px, y, pz, c, 2.6, 520) } }) };
V3.ascFx = Object.assign(V3.ascFx || {}, { abort });
const PATHS = {};
PATHS.h_bastion = { id: 'h_bastion', c: '#ff9f1c', c2: '#ffd9a0', dim: '#1a0c00', r: .6, gong: .55, aura: 2, soft: .6,
  rise: async ({ x, y, z, c }) => { const g = hold(new T.Group()), mt = std('#5a3a1c', '#c86d1f', .08, .95, .45), ed = add(c, .14), S = []; g.position.set(x, y, z);
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + Math.PI / 6, p = new T.Group(), m = new T.Mesh(SLAB, mt), e = new T.Mesh(SLAB, ed); e.scale.set(1.05, 1.03, 1.3); p.add(m, e); p.position.set(Math.cos(a) * 1.55, -1.9, Math.sin(a) * 1.55); p.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)); g.add(p); S.push(p) }
    const hit = new Set(); sfx('crumble', { g: .8, r: .7 });
    await K.tw(760, t => S.forEach((p, i) => { const k = out3(seg(t, i * .09, i * .09 + .4)); p.position.y = -1.9 + 1.9 * k; if (k >= 1 && !hit.has(i)) { hit.add(i); const wx = x + p.position.x, wz = z + p.position.z; K.debris(wx, y, wz, 3, '#5a4a3a', 3); K.puff(wx, y + .2, wz, '#6a5a4a', .8, 600, 1); sfx('steel', { g: .35, r: .6 + i * .05 }); if (i % 2) K.quake(.2, 160) } }));
    await K.tw(340, t => { const k = ease3(t); S.forEach(p => { p.position.x *= 1 - k * .25; p.position.z *= 1 - k * .25; p.scale.set(1, 1 - k * .9, 1) }); mt.opacity = 1 - k; ed.opacity = .4 + .6 * k * (1 - k) * 4 });
    free(g) },
  cap: async ({ x, y, z, c, c2, tall }) => { const g = hold(new T.Group()), gold = std('#b8780e', '#5a3000', .6, 1, .4), pole = new T.Mesh(new T.CylinderGeometry(.06, .07, 3.6, 8).translate(0, 1.8, 0), gold), bar = new T.Mesh(new T.CylinderGeometry(.05, .05, 1.3, 6).rotateZ(P2).translate(.6, 3.3, 0), gold),
      flag = new T.Mesh(new T.PlaneGeometry(1.2, 1.4).translate(.62, 2.6, 0), add(c, .9, emb('h_bastion'))), back = new T.Mesh(new T.PlaneGeometry(1.25, 1.45).translate(.62, 2.6, -.01), solid('#5a1a08', .85));
    pole.geometry.userData.tmp = bar.geometry.userData.tmp = flag.geometry.userData.tmp = back.geometry.userData.tmp = 1; g.add(pole, bar, back, flag); const px = x + .95, pz = z - .2;
    sfx('swingbig', { g: 1, r: .5 }); await K.tw(240, t => g.position.set(px, y + 8 * (1 - ease3(t)), pz));
    K.quake(.7, 420); sfx('boom', { g: 1, r: .55 }); sfx('steel', { g: .8, r: .5 }); K.debris(px, y, pz, 6, '#5a4a3a', 4); K.shock(px, y, pz, c, 2.4, 520); K.wall(px, y, pz, c2, 1.4, 1.6, 420);
    await K.tw(620, t => { flag.rotation.y = Math.sin(t * 9) * .25; back.rotation.y = flag.rotation.y });
    later(400, () => K.tw(300, t => { g.scale.setScalar(1 - t); flag.material.opacity = .9 * (1 - t) }).then(() => free(g))) },
  ult: async (e, v) => { const c = '#ff9f1c', [x, y, z] = xyz(e.from), full = e.line || [e.to], end = xyz(full[full.length - 1]), yaw = yawTo([x, y, z], end), reach = Math.min(Math.hypot(end[0] - x, end[2] - z), 6 * TILE);
    begin(); later(560, () => { ram(x, y, z, yaw, c, '#ffd9a0', 1.1, Math.max(2, reach - 1), 1500); sfx('steel', { at: e.from, r: .45, g: .8 }) });
    later(1400, () => { sfx('boom', { at: e.from, r: .5, g: 1.2 }); K.quake(.6, 300) });
    for (const [id, pos] of e.hits) if (isBuild(id)) later(1640 + Math.max(0, full.indexOf(pos)) * 38, () => { const [a, h, b] = xyz(pos); K.wall(a, h, b, c, 2.6, 3, 620); K.debris(a, h, b, 12, '#6a5a40', 6); K.shock(a, h, b, '#ffd9a0', 3.4, 700); K.rays(a, h + 1, b, c, 8, 700); K.quake(.9, 500); sfx('crumble', { at: pos, g: 1.2, r: .7 }); sfx('boom', { at: pos, r: .6, g: 1 }); for (let i = 0; i < (R ? 2 : 6); i++) K.puff(a + (Math.random() - .5) * 1.6, h + .3, b + (Math.random() - .5) * 1.6, '#6a5a4a', 1.2, 1100, 1.4) });
    await V3.ultX.hlord(e, v) } };

/* Crown Duelist: cold steel and carmine. Rapier prisms orbit and cross into an X that snaps shut; the Regicide crown
   is cut in two; the ult is a single thrust: a hairline of light down the line, hit-stop, X-cuts on every foe */
const NEEDLE = new T.ConeGeometry(.05, 2.4, 4).translate(0, 1.2, 0);
const xcut = (a, h, b, c, s = 1.2, ms = 520) => { const g = new T.Group(); for (const sd of [-1, 1]) { const m = new T.Mesh(tmp(new T.PlaneGeometry(.12, 2.6)), add(sd > 0 ? c : '#e2e8f0', 1)); m.rotation.z = sd * .78; g.add(m) } const gl = sprite(halo(), c, .8); gl.scale.setScalar(1.4); g.add(gl);
  return run(g, ms, (t, g) => { g.position.set(a, h, b); const k = out3(Math.min(1, t * 5)); g.scale.set(s * k, s * (1 + (1 - k) * .6), 1); g.quaternion.copy(K.cam.quaternion); g.children.forEach(m => m.material.opacity = Math.min(1, (1 - t) * 2.2)) }) };
PATHS.h_duelist = { id: 'h_duelist', c: '#ff1744', c2: '#e2e8f0', dim: '#16000a', r: 1.1, gong: 1, aura: 1,
  rise: async ({ x, y, z, c, c2, tall }) => { const g = hold(new T.Group()), N = []; g.position.set(x, y + tall * .55, z); const mw = add(c2, 1), mr = add(c, .6);
    for (let i = 0; i < 8; i++) { const p = new T.Group(), n = new T.Mesh(NEEDLE, i % 2 ? mr : mw); p.add(n); p.a = i / 8 * 6.283; g.add(p); N.push(p) } sfx('draw', { g: 1.1, r: 1.2 });
    await K.tw(620, t => { const sp = 2 + t * 9; N.forEach(p => { const a = p.a + t * sp, r = 1.7 - .3 * t; p.position.set(Math.cos(a) * r, Math.sin(t * 6 + p.a) * .15, Math.sin(a) * r); p.rotation.set(P2, 0, -a) }) });
    /* hit-stop, then they all plunge in a ring */
    gradeTo(.6, 80); await V3.wait(120); sfx('swingbig', { g: 1.2, r: 1.1 });
    await K.tw(160, t => N.forEach((p, i) => { const r = 1.4; p.position.set(Math.cos(p.a) * r, -tall * .55 * ease3(t) + .6 * (1 - t), Math.sin(p.a) * r); p.rotation.set(Math.PI * ease3(t), 0, 0) }));
    N.forEach(p => K.burst(x + p.position.x, y + .1, z + p.position.z, c, 4, .6)); K.shock(x, y, z, c, 2.2, 420); gradeTo(.78, 200);
    xcut(x, y + tall * .6, z, c, 1.6, 520); sfx('steel', { g: 1, r: 1.3 }); await V3.wait(380); free(g) },
  cap: async ({ x, y, z, c, c2, tall }) => { const g = hold(new T.Group()), gold = std('#c8960e', '#5a3000', .7, 1, .35), halves = [new T.Group(), new T.Group()];
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, band = new T.Mesh(tmp(new T.TorusGeometry(.62, .09, 6, 20, Math.PI)), gold); band.rotation.set(P2, 0, i ? Math.PI : 0); halves[i].add(band); for (let j = 0; j < 3; j++) { const a = (j + .5) / 3 * Math.PI, sp = new T.Mesh(tmp(new T.ConeGeometry(.09, .45, 5)), gold); sp.position.set(Math.cos(a) * .62 * s, .22, Math.sin(a) * .62 * (i ? -1 : 1)); halves[i].add(sp) } g.add(halves[i]) }
    g.position.set(x, y + tall + 1.4, z); await K.tw(300, t => { g.scale.setScalar(out3(t) * 1.3); g.rotation.y = t * 3 });
    gradeTo(.6, 60); await V3.wait(110); sfx('swingbig', { g: 1.3, r: 1.2 }); sfx('steel', { g: .9, r: 1.5 }); xcut(x, y + tall + 1.4, z, c, 1.4, 420); K.rays(x, y + tall + .4, z, c, 5, 500); gradeTo(.85, 200);
    await K.tw(420, t => { halves[0].position.set(-t * 1.2, -t * t * 2, 0); halves[1].position.set(t * 1.2, -t * t * 2, 0); halves[0].rotation.z = t * .9; halves[1].rotation.z = -t * .9; gold.opacity = 1 - t });
    free(g) },
  ult: async (e, v) => {
    begin(); const c = '#ff1744', c2 = '#e2e8f0', [x, y, z] = xyz(e.from), line = e.line || [e.to], end = xyz(line[line.length - 1]), S = lineShot(x, z, end), L = Math.min(S.len + .5, 60);
    K.dim('#16000a', .72, 420); gradeTo(.75, 520); await look(S.fc, cl(S.fd - 6, 17, 24), 300); if (v) v.act = 1;
    if (v) M.pose(v.g, { r: 2.4, l: -.2, lean: -.3, twist: .5, glow: 2.4 }); sigil(x, y, z, c, 1700, 2.6, emb('h_duelist')); sfx('draw', { at: e.from, r: .8, g: 1.4 }); sfx('ultrise', { g: 1 });
    lightAt(c, x, y + 2, z); lightTo(8, 300);
    /* en garde: the rapier of light grows from the Lord's hand toward the line */
    const bl = new T.Group(), core = new T.Mesh(NEEDLE, add(c2, 1)), glint = sprite(halo(), '#ffffff', 1); core.rotation.x = P2; bl.add(core, glint); bl.position.set(x, y + 1.2, z); bl.rotation.y = S.yaw; hold(bl);
    await K.tw(fast() ? 300 : 460, t => { core.scale.set(1, .2 + .8 * out3(t), 1); glint.position.set(0, 0, 2.4 * out3(t) * (.6 + .4 * Math.sin(t * 9))); glint.scale.setScalar(.8 + Math.sin(t * 30) * .3) });
    gradeTo(.58, 100); await V3.wait(110);
    /* the thrust: a hairline of light runs the whole line */
    if (v) M.pose(v.g, { r: -.4, l: -.4, lean: .6, twist: -.5, glow: 2.6 }); sfx('swingbig', { g: 1.6, r: 1.15 }); sfx('steel', { at: e.from, r: 1.4, g: 1 }); flashKick(2); K.flash(c, .55, 360); K.quake(.6, 500); lightTo(14, 60);
    free(bl); strip([x, y + 1.15, z], [x + S.ux * L, y + 1.15, z + S.uz * L], '#ffffff', .2, 900, null, { grow: .12, y: 0, hold: .4 }); strip([x, y, z], [x + S.ux * L, y, z + S.uz * L], c, 1.5, 1100, tx().crack, { grow: .15, hold: .5 });
    for (let i = 0; i < 3; i++) later(i * 40, () => comet([x, y + 1.2, z], [x + S.ux * Math.min(L, 12), y + 1.2, z + S.uz * Math.min(L, 12)], i ? c : c2, 200, .2, .6));
    line.forEach((k, i) => later(i * 26, () => { const [a, h, b] = xyz(k); K.wall(a, h, b, i % 2 ? c : c2, 1.1, 1.2, 380); if (i % 3 === 0) K.burst(a, h + .8, b, c2, 4, .8) }));
    /* hit-stop on the struck, then the X-cuts */
    const hits = e.hits.map(([id, pos]) => ({ id, pos, i: Math.max(0, line.indexOf(pos)) }));
    await V3.wait(160); gradeTo(.62, 60);
    hits.forEach(({ id, pos, i }) => later(80 + i * 26, () => { const [a, h, b] = xyz(pos), dead = !alive(id); xcut(a, h + 1, b, c, dead ? 2.6 : 1.9, 600); K.burst(a, h + .9, b, '#8a0010', dead ? 24 : 10, 1.3); K.rays(a, h, b, c, dead ? 7 : 4, 520); sfx('flesh', { at: pos, r: 1.2, g: .8 });
      if (dead) { K.pillar(a, h, b, c, 8, 700); crown(a, h + 2.4, b, 'h_duelist', c, 900, 1.2); sfx('gong', { at: pos, r: 1.1, g: .7 }) } }));
    await V3.wait(160 + Math.min(10, line.length) * 26); flashKick(1.6); gradeTo(1, 400); K.quake(.5, 400);
    await V3.wait(fast() ? 300 : 620); finish(600); K.release() } };

/* Oathkeeper: alabaster and aquamarine. Hex ward tiles domino out from his feet; the Hallowed Road lights six roads;
   the ult plants a sword of light and unrolls a road down the line that shields allies and smites foes */
const hexRipple = (at, o, c, r, ms, { lift = .5, op = .85 } = {}) => { const [x0, , z0] = xyz(at), tiles = G.t.map((t, k) => k).filter(k => (G.t[k] === LAND || G.t[k] === WALL) && dist(k, at) <= r), im = new T.InstancedMesh(K.HG, add(c, op), Math.max(1, tiles.length)), dm = new T.Object3D(); im.renderOrder = 3; im.frustumCulled = false; im.count = tiles.length;
  return run(im, ms, (t, m) => { tiles.forEach((k, i) => { const [a, h, b] = xyz(k), d = dist(k, at), w = cl((t * ms - d * 110) / 420), up = Math.sin(Math.min(1, w) * Math.PI) * lift; dm.position.set(a, h + .07 + up * .3, b); dm.scale.setScalar(.15 + .8 * out3(Math.min(1, w * 2))); dm.updateMatrix(); m.setMatrixAt(i, dm.matrix) }); m.instanceMatrix.needsUpdate = true; m.material.opacity = op * Math.min(1, (1 - t) * 3) }) };
let ROADT = null; const roadT = () => ROADT ??= canvas(64, 256, (q, w, h) => { const g = q.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.2, 'rgba(255,255,255,.5)'); g.addColorStop(.5, 'rgba(255,255,255,.25)'); g.addColorStop(.8, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, w, h); q.strokeStyle = '#fff'; q.lineWidth = 5; for (let i = 0; i < 4; i++) { const y0 = 20 + i * 64; q.beginPath(); q.moveTo(14, y0 + 22); q.lineTo(32, y0); q.lineTo(50, y0 + 22); q.stroke() } });
const SWORD = (() => { const s = new T.Shape(); s.moveTo(-.26, 0); s.lineTo(-.2, 3); s.lineTo(0, 3.6); s.lineTo(.2, 3); s.lineTo(.26, 0); s.closePath(); return { blade: new T.ShapeGeometry(s), guard: new T.BoxGeometry(.9, .16, .16) } })();
const holySword = (c) => { const g = new T.Group(), b = new T.Mesh(SWORD.blade, add(c, .75)), gd = new T.Mesh(SWORD.guard, add(c, .75)), gl = sprite(halo(), c, .45); b.rotation.z = Math.PI; b.position.y = 0; gd.position.y = -.05; gl.scale.set(1.2, 4, 1); gl.position.y = -1.7; g.add(gl, b, gd); return g };
PATHS.h_oath = { id: 'h_oath', c: '#5eead4', c2: '#e8dcb0', dim: '#00141a', r: .9, gong: .7, aura: 2, soft: .45,
  rise: async ({ x, y, z, at, c, c2, tall }) => { hexRipple(at, 0, c, 2, 1300, { op: .38 }); motes(x, y, z, c2, { n: 50, r0: 3, r1: 1.2, h: 3.5, ms: 1400, turns: .6 }); column(x, y, z, c2, .3, 16, 1100, { spin: 1.5, o: .35 }); sfx('arcane', { r: 1.2, g: .8 });
    const g = hold(new T.Group()), S = []; for (let i = 0; i < 6; i++) { const s = holySword(i % 2 ? c : c2); s.a = i / 6 * 6.283; s.scale.setScalar(.45); g.add(s); S.push(s) } g.position.set(x, y, z);
    await K.tw(520, t => S.forEach(s => { const a = s.a + t * 2.4; s.position.set(Math.cos(a) * 1.5, tall + 1.2 + Math.sin(t * 5 + s.a) * .1, Math.sin(a) * 1.5); s.rotation.y = -a }));
    sfx('steel', { r: 1.4, g: .7 }); await K.tw(180, t => S.forEach(s => { s.position.y = tall + 1.2 - (tall + .9) * ease3(t) }));
    S.forEach(s => K.shock(x + s.position.x, y, z + s.position.z, c, .9, 380)); bubble(x, y, z, c, 1.9, 900, { geo: K.DOME, o: .22 }); sfx('coin', { r: 1.4, g: .8 });
    await V3.wait(260); free(g) },
  cap: async ({ x, y, z, at, c, c2 }) => { sfx('arcane', { r: 1.3, g: .9 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + Math.PI / 6, L = 2 * TILE + .6; later(i * 50, () => { strip([x, y, z], [x + Math.sin(a) * L, y, z + Math.cos(a) * L], c, .95, 1100, roadT(), { o: .9, grow: .35, hold: .55 }); later(260, () => K.pillar(x + Math.sin(a) * L, y, z + Math.cos(a) * L, c2, 3.5, 500)) }) }
    hexRipple(at, 0, c, 2, 900, { op: .3 }); await V3.wait(800) },
  ult: async (e, v) => {
    begin(); const c = '#5eead4', c2 = '#e8dcb0', [x, y, z] = xyz(e.from), line = e.line || [e.to], end = xyz(line[line.length - 1]), S = lineShot(x, z, end), L = Math.min(S.len + .5, 60), o = v?.u.o;
    K.dim('#00141a', .6, 420); gradeTo(.82, 520); await look(S.fc, S.fd, 300); if (v) v.act = 1;
    if (v) M.pose(v.g, { r: 2.6, l: 2.6, lean: -.15, glow: 2.2 }); sigil(x, y, z, c, 1900, 3, emb('h_oath')); sfx('ultrise', { g: 1 }); sfx('arcane', { at: e.from, r: 1.1, g: 1.1 }); column(x, y, z, c2, .35, 16, 1200, { spin: 1.5, o: .4 });
    lightAt(c, x, y + 3, z); lightTo(9, 400);
    /* a sword of light descends point first in front of the Lord */
    const sw = holySword(c); sw.scale.setScalar(1.3); hold(sw); const px = x + S.ux * 1.4, pz = z + S.uz * 1.4;
    await K.tw(fast() ? 360 : 560, t => sw.position.set(px, y + 4.6 + 6 * (1 - out3(t)), pz));
    await K.tw(140, t => sw.position.set(px, y + 4.6 - 1.3 * ease3(t), pz));
    sfx('gong', { at: e.from, r: .8, g: 1 }); sfx('ulthit', { at: e.from, g: .8, r: 1.2 }); flashKick(1.6); K.flash(c, .3, 420); K.quake(.5, 400); K.shock(px, y, pz, c, 3, 700); K.rays(px, y + 1, pz, c, 7, 700); lightTo(13, 60);
    /* the oath road */
    strip([x, y, z], [x + S.ux * L, y, z + S.uz * L], c, 1.5, 2600, roadT(), { o: .95, grow: .14, hold: .7 }); strip([x, y, z], [x + S.ux * L, y, z + S.uz * L], c2, .4, 2400, null, { o: .22, grow: .14, hold: .6 });
    const onLine = line.map(k => [k, at(k)]).filter(([, u]) => u && V3.VU.has(u.id));
    line.forEach((k, i) => later(i * 40, () => { const [a, h, b] = xyz(k); if (i % 2 === 0) K.pillar(a, h, b, c2, 3, 420) }));
    onLine.forEach(([k, u]) => later(Math.max(0, line.indexOf(k)) * 40 + 60, () => { const [a, h, b] = xyz(k);
      if (u.o === o) { bubble(a, h + .9, b, c, 1.1, 1500); K.pillar(a, h, b, '#9dffa0', 6, 700); motes(a, h, b, '#c8ffd0', { n: 18, r0: .8, r1: .3, h: 2.2, ms: 900 }); sfx('drink', { at: k, r: 1.2, g: .6 }) }
      else { K.pillar(a, h, b, c2, 7, 500); K.wall(a, h, b, c, 1.2, 1.6, 420); K.burst(a, h + .8, b, c2, 8, 1); sfx('arcane', { at: k, r: 1.6, g: .5 }) } }));
    await V3.wait(fast() ? 500 : 900); await K.tw(320, t => { sw.scale.setScalar(1.3 * (1 - t)); sw.position.y = y + 3.3 - t }); free(sw);
    finish(700); await V3.wait(200); K.release() } };

/* =====================================================================================================
   DEMONS
   ===================================================================================================== */
/* Pit Tyrant: brimstone and sulfur. Six obsidian fangs erupt round him and crunch inward like jaws, siphoning
   fire into him; brimstone rains for the capstone; the ult is Damnation with fangs and molten cracks at the target */
const FANG = new T.ConeGeometry(.32, 2.2, 5).translate(0, 1.1, 0);
const fangs = (x, y, z, r, ms, { n = 6, s = 1, siphon = [x, y + 1.6, z] } = {}) => { const g = new T.Group(), ob = std('#140806', '#ff4d00', .28, .4, .4), tip = add('#ffd60a', .9), F = []; g.position.set(x, y, z);
  for (let i = 0; i < n; i++) { const a = i / n * 6.283, p = new T.Group(), m = new T.Mesh(FANG, ob), gl = new T.Mesh(FANG, tip); gl.scale.set(.5, .35, .5); gl.position.y = 1.45; p.add(m, gl); p.a = a; p.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); g.add(p); F.push(p) }
  let st = 0; return run(g, ms, (t, g) => { const up = out3(seg(t, 0, .22)), sh = t > .22 && t < .5 ? Math.sin(t * 120) * .05 : 0, bite = ease3(seg(t, .5, .68)), sink = seg(t, .82, 1);
    F.forEach(p => { p.scale.set(s, s * (up * (1 - sink)), s); p.rotation.set(0, 0, 0); p.rotateOnWorldAxis(new T.Vector3(-Math.sin(p.a), 0, Math.cos(p.a)), .12 + bite * .62); p.position.x = Math.cos(p.a) * r + sh; p.position.z = Math.sin(p.a) * r });
    ob.opacity = tip.opacity = 1 - sink;
    if (!st && up >= 1) { st = 1; K.debris(x, y, z, 8, '#2a0a06', 5); K.quake(.4, 300); sfx('crumble', { g: 1, r: .7 }) }
    if (st === 1 && bite >= 1) { st = 2; K.shock(x, y, z, '#ff4d00', r * 1.6, 500); sfx('fleshbig', { g: 1, r: .6 }); for (let i = 0; i < (R ? 2 : 6); i++) later(i * 40, () => { const a = i / 6 * 6.283; comet([x + Math.cos(a) * r, y + 1, z + Math.sin(a) * r], siphon, i % 2 ? '#ff4d00' : '#ffd60a', 320, .8, .55) }) } }) };
const cracks = (x, y, z, c, n, L, ms) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Math.random() * .4, l = L * (.7 + Math.random() * .4); strip([x, y, z], [x + Math.sin(a) * l, y, z + Math.cos(a) * l], c, .7, ms, tx().crack, { grow: .2, hold: .55 }) } };
PATHS.d_tyrant = { id: 'd_tyrant', c: '#ff4d00', c2: '#ffd60a', dim: '#1a0400', r: .5, gong: .5, aura: 3,
  rise: async ({ x, y, z, tall }) => { cracks(x, y, z, '#ff6a10', 6, 3.4, 1600); lightAt('#ff4d00', x, y + .6, z); sfx('fire', { r: .5, g: 1 }); await V3.wait(160); await fangs(x, y, z, 1.7, 1000, { siphon: [x, y + tall * .6, z] }) },
  cap: async ({ x, y, z, c, c2 }) => { sfx('fire', { r: .6, g: 1.1 }); const n = R ? 3 : 7;
    await Promise.all(Array.from({ length: n }, (_, i) => new Promise(res => later(i * 70, () => { const a = i / n * 6.283 + .3, d = 2 + (i % 3) * 1.3, b = [x + Math.cos(a) * d, y, z + Math.sin(a) * d]; comet([b[0] + 3, y + 10, b[2] - 2], b, i % 2 ? c : c2, 300, 0, .9).then(() => { K.shock(b[0], y, b[2], c, 1.6, 420); K.debris(b[0], y, b[2], 3, '#2a0a06', 3); K.puff(b[0], y + .3, b[2], '#3a2a24', 1, 700, 1.3); sfx('boom', { g: .5, r: .8 + Math.random() * .3 }); res() }) })))) ;
    K.quake(.5, 300) },
  ult: async (e, v) => { const [p, ty, q] = xyz(e.to), tid = e.hits[0]?.[0], b = tid !== undefined && isBuild(tid); begin();
    later(700, () => fangs(p, ty, q, b ? 2 : 1.7, 1300, { s: b ? 1.1 : .9, siphon: [p, ty + 1.5, q] }));
    later(1520, () => { cracks(p, ty, q, '#ff6a10', 7, b ? 5 : 4, 1800); if (b) { K.debris(p, ty, q, 14, '#4a3a30', 7); K.wall(p, ty, q, '#ffd60a', 3, 3.4, 700); sfx('crumble', { at: e.to, g: 1.4, r: .6 }); K.quake(1, 700); for (let i = 0; i < (R ? 2 : 7); i++) K.puff(p + (Math.random() - .5) * 2, ty + .5, q + (Math.random() - .5) * 2, '#3a2a24', 1.4, 1400, 1.5) } });
    await V3.ultX.dlord(e, v) } };

/* Soul Reaper: wraith teal and grave indigo. A flat crescent scythe whips 270 degrees round its mark; souls are
   harvested; the ult is Damnation, then the scythe ricochets the curse into the next victim */
const CRES = new T.RingGeometry(1.25, 1.9, 32, 1, 0, 1.5).rotateX(-P2);
const scythe = (x, y, z, c, r = 1, ms = 600, a0 = 0, sweep = 4.7) => { const g = new T.Group(), L = [1, .45, .2].map((o, i) => { const m = new T.Mesh(CRES, add(i ? '#3a0ca3' : c, o)); m.o = o; m.renderOrder = 4; g.add(m); return m });
  return run(g, ms, (t, g) => { g.position.set(x, y, z); const k = out3(t), fade = Math.min(1, (1 - t) * 3); L.forEach((m, i) => { m.rotation.y = a0 + sweep * Math.max(0, k - i * .07); m.scale.setScalar(r * (1 + i * .04)); m.material.opacity = m.o * fade * Math.min(1, t * 8) }) }) };
const soulTo = (a, b, n = 5, c = '#00f5d4') => { for (let i = 0; i < (R ? 1 : n); i++) later(i * 60, () => comet(a.map((v, j) => j === 1 ? v : v + (Math.random() - .5) * 1.2), b, i % 2 ? c : '#9b8bff', 420, 1.4, .6)) };
PATHS.d_reaper = { id: 'd_reaper', c: '#00f5d4', c2: '#3a0ca3', dim: '#04001a', r: .65, gong: .6, aura: 1,
  rise: async ({ x, y, z, c, tall }) => { sfx('swingbig', { g: 1.3, r: .6 }); scythe(x, y + tall * .5, z, c, 1.2, 760, 0, 7.5); later(220, () => scythe(x, y + .15, z, c, 1.5, 700, 2, -6));
    await V3.wait(500); for (let i = 0; i < (R ? 2 : 9); i++) { const a = i / 9 * 6.283; later(i * 40, () => comet([x + Math.cos(a) * 5, y + .6, z + Math.sin(a) * 4], [x, y + tall * .6, z], i % 2 ? c : '#9b8bff', 420, 1.2, .55)) }
    sfx('baron_call', { r: 1.3, g: .5 }); await V3.wait(500); K.pillar(x, y, z, c, 6, 500) },
  cap: async ({ x, y, z, c, tall }) => { const g = hold(new T.Group()), O = []; g.position.set(x, y, z); for (let i = 0; i < 5; i++) { const s = sprite(halo(), i % 2 ? '#9b8bff' : c, 1); s.a = i / 5 * 6.283; g.add(s); O.push(s) }
    await K.tw(520, t => O.forEach((s, i) => { const a = s.a + t * 7; s.position.set(Math.cos(a) * 1.3, .6 + t * tall * .6, Math.sin(a) * 1.3); s.scale.setScalar(.6 + .2 * Math.sin(t * 20 + i)) }));
    for (let i = 0; i < 5; i++) { later(i * 50, () => sfx('coin', { r: .5 + i * .08, g: .4 })) }
    await K.tw(280, t => O.forEach((s, i) => { const k = ease3(cl(t * 1.6 - i * .12)); s.position.x *= 1 - k; s.position.z *= 1 - k; s.material.opacity = 1 - k }));
    K.shock(x, y, z, c, 1.6, 420); free(g) },
  ult: async (e, v) => { const c = '#00f5d4', [p, ty, q] = xyz(e.to), [x, y, z] = xyz(e.from), next = e.hits[1]; begin();
    later(1500, () => { scythe(p, ty + .6, q, c, 1.6, 620, Math.random() * 6, 4.7); sfx('swingbig', { at: e.to, r: .7, g: 1.2 }) });
    later(1650, () => soulTo([p, ty + 1, q], [x, y + 1.5, z], 4));
    if (next) later(1950, () => { const [a, h, b] = xyz(next[1]); comet([p, ty + .8, q], [a, h + .8, b], c, 260, .6, 1.1).then(() => { scythe(a, h + .6, b, c, 1.1, 560, 1, -4.7); K.pillar(a, h, b, c, 8, 600); K.shock(a, h, b, '#3a0ca3', 2.2, 520); K.burst(a, h + .8, b, c, 16, 1.4); sfx('baron_call', { at: next[1], r: 1.1, g: .8 }); sfx('ulthit', { at: next[1], r: 1.2, g: .7 }); soulTo([a, h + 1, b], [x, y + 1.5, z], 3) }) });
    await V3.ultX.dlord(e, v); if (next) await V3.wait(500) } };

/* Covenant Warlock: arterial crimson and bone. A pentagram seal spins on a stepped dais and pulls a pillar of blood
   into an orb over him; a spectral throne rises for the capstone; the ult sacrifices an ally (blood to the Lord,
   shields cascade outward) or, on a foe, is Damnation sealed by the pentagram */
const DAIS = [new T.CylinderGeometry(2.2, 2.3, .18, 6), new T.CylinderGeometry(1.7, 1.8, .18, 6), new T.CylinderGeometry(1.2, 1.3, .18, 6)];
let EYE = null; const eyeT = () => EYE ??= canvas(128, 64, q => { q.translate(64, 32); q.fillStyle = q.strokeStyle = '#fff'; q.shadowColor = '#fff'; q.shadowBlur = 6; q.lineWidth = 4; q.beginPath(); q.moveTo(-56, 0); q.quadraticCurveTo(0, -38, 56, 0); q.quadraticCurveTo(0, 38, -56, 0); q.stroke(); q.beginPath(); q.ellipse(0, 0, 7, 18, 0, 0, 7); q.fill() });
const DAISE = DAIS.map(g => new T.EdgesGeometry(g));
const dais = (x, y, z, c, ms) => { const g = new T.Group(), mt = solid('#14060a', .96), ed = new T.LineBasicMaterial({ color: lin(c).multiplyScalar(1.8), transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }); DAIS.forEach((geo, i) => { const m = new T.Mesh(geo, mt), e = new T.LineSegments(DAISE[i], ed); m.position.y = e.position.y = .09 + i * .18; g.add(m, e) });
  return run(g, ms, (t, g) => { const k = out3(seg(t, 0, .2)), f = seg(t, .85, 1); g.position.set(x, y - .6 * (1 - k) - .6 * f, z); mt.opacity = 1 - f; ed.opacity = .8 * (1 - f) * (.7 + .3 * Math.sin(t * 20)); g.rotation.y = t * .4 }) };
const orb = (x, y, z, c, ms) => { const g = new T.Group(), h = sprite(halo(), c, 1), cc = sprite(halo(), '#f4ead5', 1), ey = sprite(eyeT(), '#f4ead5', 1); g.add(h, cc, ey);
  return run(g, ms, (t, g) => { const k = out3(seg(t, 0, .35)), f = seg(t, .8, 1); g.position.set(x, y, z); h.scale.setScalar(2.4 * k * (1 + .12 * Math.sin(t * 24))); cc.scale.setScalar(.8 * k); ey.scale.set(1.3 * k, .65 * k * Math.min(1, seg(t, .3, .45) * (1 - seg(t, .75, .85)) * 1), 1); [h, cc, ey].forEach(s => s.material.opacity = 1 - f) }) };
const cascade = (o, at, c, r) => allies(o, at, r).forEach((u, i) => later(i * 60, () => { const [a, h, b] = xyz(u.pos); bubble(a, h + .9, b, c, 1.05, 1300, { o: .26 }); K.shock(a, h, b, c, 1.1, 400); sfx('coin', { at: u.pos, r: 1.1, g: .4 }) }));
PATHS.d_covenant = { id: 'd_covenant', c: '#d90429', c2: '#f4ead5', dim: '#1a0004', r: .55, gong: .45, aura: 2,
  rise: async ({ x, y, z, c, c2, tall }) => { dais(x, y, z, c, 2200); sigil(x, y + .55, z, c, 1800, 2.5, emb('d_covenant')); sfx('fire', { r: .4, g: .9 }); sfx('baron_call', { r: .55, g: .6 });
    await V3.wait(380); column(x, y, z, c, .5, 6, 700, { spin: 8 }); orb(x, y + tall + 1.6, z, c, 1100);
    for (let i = 0; i < 5; i++) { const a = i * 4 / 5 * Math.PI - P2; later(i * 60, () => comet([x + Math.cos(a) * 2.2, y + .6, z + Math.sin(a) * 2.2], [x, y + tall + 1.6, z], i % 2 ? c : c2, 380, 1.2, .6)) }
    await V3.wait(560); K.shock(x, y + .55, z, c, 2.6, 500); sfx('drink', { r: .6, g: .8 }) },
  cap: async ({ x, y, z, c, c2, tall }) => { const g = hold(new T.Group()), mt = add('#b0103a', .55), ed = new T.LineBasicMaterial({ color: lin(c2).multiplyScalar(1.5), transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }), parts = [[[1.6, .3, 1.2], [0, .5, -.5]], [[1.6, 2.6, .25], [0, 1.6, -1.05]], [[.25, .8, 1.2], [-.78, .9, -.5]], [[.25, .8, 1.2], [.78, .9, -.5]]];
    for (const [s, p] of parts) { const geo = tmp(new T.BoxGeometry(...s)), m = new T.Mesh(geo, mt), l = new T.LineSegments(tmp(new T.EdgesGeometry(geo)), ed); m.position.set(...p); l.position.set(...p); g.add(m, l) }
    for (let i = 0; i < 3; i++) { const sp = new T.Mesh(tmp(new T.ConeGeometry(.12, .7, 5)), mt); sp.position.set(-.55 + i * .55, 3.2 + (i === 1 ? .2 : 0), -1.05); g.add(sp) }
    g.position.set(x, y, z); g.scale.setScalar(1.25); sfx('crumble', { r: .5, g: .8 });
    await K.tw(520, t => { g.position.y = y - 3 + 3 * out3(t); mt.opacity = .55 * t });
    await V3.wait(240); K.tw(360, t => { mt.opacity = .55 * (1 - t); ed.opacity = .9 * (1 - t) }).then(() => free(g)) },
  ult: async (e, v) => { const c = '#d90429', c2 = '#f4ead5', tid = e.hits[0]?.[0], tu = tid !== undefined && ownerOf(tid), mine = v && tu && tu.o === v.u.o && tu !== v.u; begin();
    if (!mine) { const [p, ty, q] = xyz(e.to); later(380, () => { sigil(p, ty, q, c, 1700, 2.6, emb('d_covenant')); K.pillar(p, ty, q, c2, 5, 600) }); return V3.ultX.dlord(e, v) }
    /* the sacrifice */
    const [x, y, z] = xyz(e.from), [p, ty, q] = xyz(e.to), tv = grab(V3.VU.get(tid));
    try {
      K.dim('#1a0004', .72, 420); gradeTo(.75, 520); await look(e.to, 16, 300); if (v) { v.act = 1; M.pose(v.g, { r: 2.3, l: .6, lean: -.2, glow: 2.6 }) }
      sfx('baron_call', { at: e.from, r: .6, g: 1.1 }); sfx('fire', { at: e.to, r: .45, g: 1 }); lightAt(c, p, ty + 1, q); lightTo(10, 400);
      dais(p, ty, q, c, 2000); sigil(p, ty + .55, q, c, 1900, 2.4, emb('d_covenant'));
      await K.tw(fast() ? 360 : 620, t => { if (tv && !R) tv.g.position.x = Math.sin(t * 60) * .05 * t; if (tv) tv.root.position.y = ty + .55 * out3(t) });
      motes(p, ty + .5, q, c, { n: 60, r0: .9, r1: .2, h: 3, ms: 900, turns: 3 });
      flashKick(1.8); K.flash(c, .6, 420); K.quake(.6, 500); sfx('fleshbig', { at: e.to, r: .55, g: 1.3 }); sfx('drink', { at: e.from, r: .55, g: 1 }); lightTo(14, 60);
      column(p, ty, q, c, .8, 8, 800, { spin: 9 }); K.shock(p, ty, q, c, 2.4, 600);
      for (let i = 0; i < (R ? 2 : 8); i++) later(i * 50, () => comet([p, ty + 1.2, q], [x, y + 1.4, z], i % 2 ? c : c2, 460, 2.2, .7));
      if (tv) await K.tw(380, t => { tv.root.scale.setScalar((1 - ease3(t)) * (HELD.get(tv.id)?.s || 1) + .001) }); if (tv) tv.g.visible = false;
      await V3.wait(160); K.pillar(x, y, z, c, 8, 600); K.shock(x, y, z, c, 2.2, 500); orb(x, y + (v?.tall || 2.4) + 1.4, z, c, 900);
      await V3.wait(240); K.shock(x, y, z, c2, 3 * TILE, 800); cascade(v.u.o, v.u.pos, c, 3);
      await V3.wait(fast() ? 400 : 700); finish(600); K.release();
    } finally { if (tv) { const h = HELD.get(tv.id); HELD.delete(tv.id); if (h && V3.VU.has(tv.id)) { tv.g.position.x = 0; if (G.U.includes(tv.u)) reset(h) } } } } };

/* =====================================================================================================
   ALIENS
   ===================================================================================================== */
/* Starbreaker: reactor lime and core white. Diamond lock frames step-click inward onto a hairline; a beacon of radar
   pings for the capstone; the ult is one lance from orbit on one target */
const DIAM = new T.RingGeometry(.92, 1, 4, 1).rotateX(-P2);
const lockOn = (x, y, z, c, s, ms, steps = 3) => { const g = new T.Group(), F = [0, 1, 2].map(i => { const m = new T.Mesh(DIAM, add(i === 2 ? '#ffffff' : c, .95)); m.renderOrder = 4; g.add(m); return m }); const hair = new T.Mesh(tmp(new T.PlaneGeometry(.05, 1).rotateX(-P2)), add('#ffffff', 1)), hair2 = hair.clone(); hair2.rotation.y = P2; g.add(hair, hair2); let st = -1;
  return run(g, ms, (t, g) => { g.position.set(x, y + .12, z); const k = Math.floor(Math.min(.999, t / .7) * steps), f = Math.min(1, (1 - t) * 5); if (k !== st) { st = k; sfx('arcanehit', { r: 1.6 + k * .15, g: .5 }) }
    F.forEach((m, i) => { const sc = s * (3.2 - (k / (steps - 1 || 1)) * 2.2) * (1 - i * .22); m.scale.setScalar(sc); m.rotation.y = (i % 2 ? -1 : 1) * k * .4; m.material.opacity = .95 * f }); hair.scale.set(1, 1, s * 3.4 * Math.min(1, t * 3)); hair2.scale.copy(hair.scale); hair.material.opacity = f; hair2.material.opacity = f }) };
const lance = (x, y, z, c, w, ms, { top = 22 } = {}) => { const g = new T.Group(), st = tx().streak.clone(); st.needsUpdate = true; st.repeat.set(3, 2); const outer = new T.Mesh(CYL, add(c, .85, st)), inner = new T.Mesh(CYL, add('#ffffff', 1)), boil = new T.Mesh(K.DISC, add(c, .9, halo())); boil.position.y = .1; g.add(outer, inner, boil); g.position.set(x, y, z);
  return run(g, ms, (t, g) => { const k = Math.min(1, t * 10), pinch = 1 - ease3(seg(t, .75, 1)); outer.scale.set(w * pinch, top * k, w * pinch); inner.scale.set(w * .3 * pinch + .02, top * k, w * .3 * pinch + .02); st.offset.set(t * 3, -t * 14); boil.scale.setScalar(w * 1.9 * (1 + Math.sin(t * 60) * .1) * pinch); boil.rotation.y = t * 9; outer.material.opacity = .85 * pinch }).then(() => st.dispose()) };
PATHS.a_lance = { id: 'a_lance', c: '#39ff14', c2: '#ffffff', dim: '#001404', r: 1.2, gong: 1.2, aura: 1,
  rise: async ({ x, y, z, c, tall }) => { column(x, y, z, c, .06, 24, 1100, { spin: 2, o: 1 }); const g = hold(new T.Group()), S = []; for (let i = 0; i < 3; i++) { const m = new T.Mesh(tmp(new T.ConeGeometry(.35, .9, 3).rotateX(P2)), add(i ? c : '#ffffff', .9)); m.a = i / 3 * 6.283; g.add(m); S.push(m) } g.position.set(x, y, z);
    lockOn(x, y, z, c, 1, 900); await K.tw(900, t => S.forEach(m => { const a = m.a + t * 5, r = 3 - 1.8 * t; m.position.set(Math.cos(a) * r, tall + 4 - 2 * t, Math.sin(a) * r); m.lookAt(x, y + tall * .6, z) }));
    gradeTo(.6, 60); await V3.wait(140); S.forEach(m => comet([x + m.position.x, y + m.position.y, z + m.position.z], [x, y + tall * .6, z], c, 160, 0, .5)); await V3.wait(160); free(g) },
  cap: async ({ x, y, z, c, c2 }) => { column(x, y, z, c, .2, 18, 1000, { spin: 3, o: .9 }); for (let i = 0; i < 3; i++) later(i * 220, () => { ring(x, y + .15, z, i % 2 ? c2 : c, 4 + i, 700); sfx('arcanehit', { r: 1.4, g: .5 }) });
    const sw = new T.Mesh(tmp(new T.RingGeometry(.2, 4, 24, 1, 0, .7).rotateX(-P2)), add(c, .5)); sw.renderOrder = 3; await run(sw, 820, (t, m) => { m.position.set(x, y + .1, z); m.rotation.y = -t * 9; m.material.opacity = .5 * Math.min(1, (1 - t) * 3) }) },
  ult: async (e, v) => {
    begin(); const c = '#39ff14', [x, y, z] = xyz(e.from), tgt = e.to ?? e.hits[0]?.[1], [p, ty, q] = xyz(tgt), save = { ...K.view() };
    K.dim('#011408', .82, 400); gradeTo(.55, 500); await look(tgt, 19, 360); if (v) { v.act = 1; M.pose(v.g, { r: 2.4, l: 2.4, lean: -.25, flap: .75, glow: 3 }) }
    sfx('arcane', { at: e.from, r: .55, g: 1.4 }); sfx('ultrise', { g: 1.2 }); K.pillar(x, y, z, c, 18, 1200); column(x, y, z, '#eaffe4', .1, 26, 1000, { spin: 2, o: 1 });
    /* the eye in orbit opens over the target */
    const eye = hold(new T.Group()), hx = new T.Mesh(tmp(new T.RingGeometry(1.7, 2.3, 6, 1)), add(c, 0)), to = new T.Mesh(tmp(new T.TorusGeometry(1.3, .06, 6, 6)), add('#eaffe4', 0)), cr = sprite(halo(), '#eaffe4', 0); hx.rotation.x = to.rotation.x = -P2; eye.add(hx, to, cr); eye.position.set(p, ty + 10, q);
    lightAt(c, p, ty + 6, q); lightTo(6, 400); lockOn(p, ty, q, c, 1, fast() ? 900 : 1300);
    await K.tw(fast() ? 520 : 780, t => { const k = out3(t); hx.material.opacity = .9 * k; to.material.opacity = .8 * k; hx.rotation.z = t * 3; to.rotation.z = -t * 4; eye.scale.setScalar(.3 + .7 * k) });
    /* one silent beat, the core gathers */
    gradeTo(.45, 120); await K.tw(260, t => { cr.material.opacity = t; cr.scale.setScalar(.5 + 3 * t); hx.rotation.z = 3 + t * 10 });
    /* the lance */
    flashKick(2.3); K.flash(c, .75, 460); K.quake(1.1, 900); gradeTo(.95, 300); lightTo(18, 60); sfx('fire', { at: tgt, g: 1.3, r: .5 }); sfx('ulthit', { at: tgt, g: 1.2 }); sfx('boom', { at: tgt, r: .5, g: 1.4 });
    lance(p, ty, q, c, 1.9, 1000); K.shock(p, ty, q, c, 4.5, 800); K.shock(p, ty, q, '#ffffff', 2.4, 500); K.wall(p, ty, q, c, 2.6, 3, 700); K.rays(p, ty, q, c, 12, 900); K.debris(p, ty, q, 12, '#3a4a3a', 6); K.bolt(p, ty, q, '#eaffe4', 320);
    for (const [, pos] of e.hits) if (pos !== tgt) { const [a, h, b] = xyz(pos); later(120, () => { K.pillar(a, h, b, c, 5, 500); K.burst(a, h + .6, b, c, 10, 1.1); K.shock(a, h, b, c, 1.4, 420) }) }
    const gl = new T.Mesh(K.DISC, add('#eaffe4', .9, halo())); gl.renderOrder = 2; run(gl, 2600, (t, m) => { m.position.set(p, ty + .06, q); m.scale.setScalar(2.6 * (1 - t * .3)); m.material.color.copy(lin('#eaffe4')).lerp(lin('#0a5a10'), Math.min(1, t * 2)); m.material.opacity = .9 * (1 - t) });
    await V3.wait(fast() ? 500 : 820); await K.tw(260, t => { eye.scale.setScalar(1 - t * .9); hx.material.opacity *= .8; to.material.opacity *= .8; cr.material.opacity = 1 - t }); free(eye);
    finish(500); K.release(); const VV = K.view(), a = { ...VV }; if (!V3.freeCam) K.tw(500, t => { const k = K.sEase(t); VV.x = a.x + (save.x - a.x) * k; VV.z = a.z + (save.z - a.z) * k; VV.d = a.d + (save.d - a.d) * k }) } };

/* Abductor: gravity violet and surgical cyan. A saucer descends and lifts the Lord in a cage of hoops; a scan ring
   dissects for the capstone; the ult pings every foe, then a tractor cage yanks one victim aloft */
let UFO = null; const ufo = () => { if (UFO) return UFO; const hull = keep(std('#6a6f80', '#2a1a5a', .6, 1, .3)), dome = keep(add('#c4b0ff', .55)), lite = keep(add('#00f5ff', 1));
  const g = new T.Group(); g.add(new T.Mesh(new T.CylinderGeometry(1.5, .9, .32, 24), hull)); const top = new T.Mesh(new T.CylinderGeometry(.9, 1.5, .18, 24), hull); top.position.y = .25; g.add(top); const d = new T.Mesh(new T.SphereGeometry(.65, 16, 8, 0, 6.3, 0, 1.6), dome); d.position.y = .32; g.add(d);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, l = new T.Mesh(new T.SphereGeometry(.08, 6, 4), lite); l.position.set(Math.cos(a) * 1.42, 0, Math.sin(a) * 1.42); g.add(l) } return UFO = { g, hull, dome, lite } };
const cage = (x, y, z, c, h, ms, { n = 5, r = .9 } = {}) => { const g = new T.Group(), H = []; for (let i = 0; i < n; i++) { const m = new T.Mesh(TOR, add(i % 2 ? '#00f5ff' : c, .9)); m.rotation.x = P2; g.add(m); H.push(m) } const cone = new T.Mesh(CONE, add(c, .25)); cone.scale.set(r * 1.6, h, r * 1.6); cone.rotation.x = Math.PI; cone.position.y = h; g.add(cone);
  return run(g, ms, (t, g) => { g.position.set(x, y, z); const f = Math.min(1, (1 - t) * 4, t * 6); H.forEach((m, i) => { const k = ((i / n) + t * 1.4) % 1; m.position.y = k * h; m.scale.setScalar(r * (.55 + 1.1 * k)); m.material.opacity = .9 * f * Math.sin(k * Math.PI) }); cone.material.opacity = .25 * f }) };
PATHS.a_abduct = { id: 'a_abduct', c: '#8b5cf6', c2: '#00f5ff', dim: '#0a0420', r: 1.3, gong: 1.1, aura: 1,
  rise: async ({ v, x, y, z, c, tall }) => { const S = ufo(), g = S.g, top = y + tall + 1.2; g.scale.setScalar(.75); g.position.set(x + 6, y + 10, z - 4); K.scene.add(g); LIVE.add(g); sfx('arcane', { r: 1.6, g: .8 });
    try { await K.tw(420, t => { const k = out3(t); g.position.set(x + 6 * (1 - k), lerp(y + 10, top, k), z - 4 * (1 - k)); g.rotation.y = t * 6; g.rotation.z = (1 - k) * .3 });
      cage(x, y, z, c, top - y, 900); const r = v?.root.position, y0 = r?.y; sfx('wing', { r: 1.6, g: .6 });
      await K.tw(620, t => { g.rotation.y = 2 + t * 6; g.position.y = top + Math.sin(t * 9) * .06; if (r) r.y = y0 + .7 * Math.sin(t * Math.PI); if (v) v.g.rotation.y = HELD.get(v.id).ry + t * 6.283 });
      if (r) r.y = y0; await K.tw(260, t => { g.position.set(x - 8 * ease3(t), top + 5 * ease3(t), z - 3 * ease3(t)) });
    } finally { K.scene.remove(g); LIVE.delete(g) } },
  cap: async ({ x, y, z, c, c2, tall }) => { const sc = new T.Mesh(TOR, add(c2, 1)); sc.rotation.x = P2; sfx('arcanehit', { r: 1.2, g: .5 });
    const lz = [0, 1, 2, 3].map(i => { const a = i / 4 * 6.283 + .4; return [x + Math.cos(a) * 2.4, y + tall + .8, z + Math.sin(a) * 2.4] });
    lz.forEach((a, i) => later(200 + i * 70, () => comet(a, [x, y + tall * .55, z], i % 2 ? c : c2, 180, 0, .4)));
    await run(sc, 820, (t, m) => { m.position.set(x, y + tall * (.5 + .5 * Math.sin(t * 6.283 * 1.5)), z); m.scale.setScalar(1.05); m.material.opacity = Math.min(1, (1 - t) * 4) }) },
  ult: async (e, v) => {
    begin(); const c = '#8b5cf6', c2 = '#00f5ff', [x, y, z] = xyz(e.from), tgt = e.to, [p, ty, q] = xyz(tgt), tid = e.hits.find(h => h[1] === tgt)?.[0] ?? at(tgt)?.id, tv = tid !== undefined ? grab(V3.VU.get(tid)) : null, d = Math.hypot(p - x, q - z), S = ufo(), g = S.g;
    try {
      K.dim('#0a0420', .78, 400); gradeTo(.6, 500); await look([(x + p) / 2, (z + q) / 2 - 1.8], cl(18 + d * .6, 20, 30), 340); if (v) { v.act = 1; M.pose(v.g, { r: 2.4, l: 2.4, lean: -.25, flap: .75, glow: 3 }) }
      sfx('arcane', { at: e.from, r: .7, g: 1.3 }); sfx('ultrise', { g: 1.1 }); K.pillar(x, y, z, c, 14, 900); lightAt(c, x, y + 4, z); lightTo(8, 300);
      /* the ping: a needle of light on every foe on the map */
      e.hits.slice(0, 16).forEach(([, pos], i) => later(i * 34, () => { const [a, h, b] = xyz(pos); K.pillar(a, h, b, c2, 7, 420); K.shock(a, h, b, c, 1.2, 380); if (i % 3 === 0) sfx('arcanehit', { r: 1.8, g: .35 }) }));
      /* the saucer crosses to the victim */
      g.position.set(x, y + 3, z); g.scale.setScalar(.2); K.scene.add(g); LIVE.add(g); const top = ty + 4;
      await K.tw(fast() ? 380 : 560, t => { const k = K.sEase(t); g.position.set(lerp(x, p, k), lerp(y + 3, top, k) + Math.sin(k * Math.PI) * 2, lerp(z, q, k)); g.scale.setScalar(.2 + .8 * out3(t)); g.rotation.y = t * 8 });
      flashKick(1.6); K.flash(c, .45, 380); sfx('wing', { at: tgt, r: 1.4, g: 1 }); sfx('arcane', { at: tgt, r: 1.5, g: .9 }); lightAt(c2, p, ty + 2, q); lightTo(12, 80);
      cage(p, ty, q, c, top - ty, 1300, { r: 1 }); K.shock(p, ty, q, c2, 2, 500);
      const r = tv?.root.position, y0 = r?.y;
      await K.tw(fast() ? 560 : 860, t => { g.rotation.y = 3 + t * 7; g.position.y = top + Math.sin(t * 9) * .05; if (r) { r.y = y0 + 1.6 * out3(t); tv.g.rotation.y = HELD.get(tv.id).ry + t * 9; tv.g.rotation.z = Math.sin(t * 7) * .25 } });
      /* the yank toward the Lord, then the drop */
      comet([p, ty + 1.8, q], [x, y + 1, z], c2, 280, 1.4, 1); sfx('swingbig', { at: tgt, r: 1.4, g: .8 });
      if (r) await K.tw(160, t => r.y = y0 + 1.6 * (1 - ease3(t)));
      K.quake(.6, 400); K.shock(p, ty, q, c, 2, 500); K.burst(p, ty + .5, q, c2, 14, 1.2); sfx('boom', { at: tgt, r: .9, g: .8 }); if (tv) { tv.g.rotation.z = 0; tv.g.rotation.y = HELD.get(tv.id).ry }
      await K.tw(300, t => { g.position.set(p + 6 * ease3(t), top + 6 * ease3(t), q - 4 * ease3(t)) }); K.scene.remove(g); LIVE.delete(g);
      finish(500); K.release();
    } finally { K.scene.remove(g); LIVE.delete(g); if (tv) letGo(tv) } } };

/* Hive Overmind: bioluminescent amber and psionic magenta. A honeycomb crown wires neural beams to every ally and
   fires one synchronised heartbeat down them; the ult is that heartbeat across the whole map: allies heal and
   quicken, foes take small psionic zaps */
const links = (from, tos, c, ms, { pulses = 1 } = {}) => { if (!tos.length) return Promise.resolve(); const g = new T.Group(), P = new Float32Array(tos.length * 6), geo = tmp(new T.BufferGeometry()); geo.setAttribute('position', new T.BufferAttribute(P, 3));
  tos.forEach((b, i) => P.set([...from, ...b], i * 6)); const ln = new T.LineSegments(geo, new T.LineBasicMaterial({ color: lin(c).multiplyScalar(2), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); ln.frustumCulled = false; g.add(ln);
  const S = tos.map(() => { const s = sprite(halo(), '#ffa600', 1); s.scale.setScalar(.7); g.add(s); return s });
  return run(g, ms, t => { ln.material.opacity = .8 * Math.min(1, t * 6, (1 - t) * 4); S.forEach((s, i) => { const k = (t * pulses * 1.2) % 1, b = tos[i]; s.position.set(lerp(from[0], b[0], k), lerp(from[1], b[1], k), lerp(from[2], b[2], k)); s.material.opacity = Math.sin(k * Math.PI) }) }) };
const combCrown = (x, y, z, c, ms, s = 1) => { const g = new T.Group(); for (let i = 0; i < 7; i++) { const a = i / 6 * 6.283, m = new T.Mesh(K.RG, add(i ? c : '#ffa600', .95)); if (i) m.position.set(Math.cos(a) * .9, 0, Math.sin(a) * .9); m.scale.setScalar(.55); g.add(m) }
  return run(g, ms, (t, g) => { const k = out3(Math.min(1, t * 4)); g.position.set(x, y + Math.sin(t * 8) * .06, z); g.scale.setScalar(s * k * (1 + .12 * Math.max(0, Math.sin(t * 14)))); g.rotation.y = t * 1.5; g.children.forEach(m => m.material.opacity = .95 * Math.min(1, (1 - t) * 4)) }) };
PATHS.a_hive = { id: 'a_hive', c: '#ff2a85', c2: '#ffa600', dim: '#14000a', r: .9, gong: .9, aura: 3,
  rise: async ({ x, y, z, at, o, c, c2, tall }) => { const top = y + tall + 1.2; combCrown(x, top, z, c, 1600, 1.4); hexRipple(at, o, c2, 2, 1200, { op: .28 }); sfx('arcane', { r: .8, g: 1 });
    const A = allies(o, at, 5).slice(0, 12).map(u => { const [a, h, b] = xyz(u.pos); return [a, h + 1, b] }); await V3.wait(340);
    links([x, top, z], A.length ? A : [0, 1, 2, 3, 4, 5].map(i => [x + Math.cos(i) * 3, y + .2, z + Math.sin(i) * 3]), c, 900, { pulses: 1.4 });
    for (let i = 0; i < 2; i++) later(220 + i * 380, () => { sfx('drink', { r: .5, g: .7 }); K.shock(x, y, z, c, 3 + i, 520); A.forEach(([a, h, b]) => K.shock(a, h - 1, b, c2, 1.1, 380)) }); await V3.wait(800) },
  cap: async ({ x, y, z, at, o, c, c2, tall }) => { const top = y + tall + 1.2, A = allies(o, at, 3).slice(0, 10); combCrown(x, top, z, c, 1000, 1.1); const P = A.map(u => { const [a, h, b] = xyz(u.pos); return [a, h + 1, b] });
    links([x, top, z], P, c2, 800, { pulses: 1.2 }); await V3.wait(380); A.forEach((u, i) => { const [a, h, b] = xyz(u.pos); later(i * 30, () => { combCrown(a, h + .15, b, c2, 700, .8); K.pillar(a, h, b, c, 3, 420) }) }); sfx('coin', { r: .7, g: .6 }); await V3.wait(420) },
  ult: async (e, v) => {
    begin(); const c = '#ff2a85', c2 = '#ffa600', [x, y, z] = xyz(e.from), o = v?.u.o, save = { ...K.view() }, A = G.U.filter(u => u.o === o && !isB(u) && V3.VU.has(u.id) && u !== v?.u), all = [[x, z], ...A.map(u => K.X(u.pos)), ...e.hits.map(h => K.X(h[1]))],
      cx = all.reduce((s, p) => s + p[0], 0) / all.length, cz = all.reduce((s, p) => s + p[1], 0) / all.length, asp = innerWidth / innerHeight, far = cl(Math.max(24, ...all.map(p => (Math.abs(p[0] - cx) + 3) / (.287 * asp)), ...all.map(p => (Math.abs(p[1] - cz) + 2.5) / .367)), 24, 60);
    K.dim('#14000a', .78, 400); gradeTo(.6, 500); await look([cx, cz + 1.1], far, 360); if (v) { v.act = 1; M.pose(v.g, { r: 2.4, l: 2.4, lean: -.25, flap: .75, glow: 3 }) }
    const top = y + (v?.tall || 2.4) + 1.4; sfx('arcane', { at: e.from, r: .6, g: 1.5 }); sfx('ultrise', { g: 1.2 }); combCrown(x, top, z, c, 2400, 1.8); sigil(x, y, z, c, 2000, 3.4, emb('a_hive')); K.pillar(x, y, z, c, 16, 1200); lightAt(c, x, y + 4, z); lightTo(8, 400);
    await V3.wait(fast() ? 260 : 440);
    const AP = A.map(u => { const [a, h, b] = xyz(u.pos); return [a, h + 1, b] }), FP = e.hits.slice(0, 18).map(([, pos]) => { const [a, h, b] = xyz(pos); return [a, h + 1, b] });
    links([x, top, z], AP, c2, 1700, { pulses: 2.4 }); links([x, top, z], FP, c, 900, { pulses: 1 });
    /* three heartbeats */
    for (let i = 0; i < 3; i++) later(i * 360, () => { flashKick(1.3 + i * .2); K.shock(x, y, z, i % 2 ? c2 : c, 10 + i * 8, 900); ring(x, y + .3, z, c, 6 + i * 5, 800); sfx('boom', { r: 1.2 - i * .1, g: .5 }); sfx('drink', { r: .45 + i * .1, g: .6 });
      AP.forEach(([a, h, b], j) => later(j * 12, () => { K.shock(a, h - 1, b, c2, 1.2, 420); if (i === 1) { K.pillar(a, h - 1, b, '#ffd27a', 6, 700); motes(a, h - 1, b, c2, { n: 12, r0: .7, r1: .2, h: 2.4, ms: 800 }) } }));
      if (i === 2) FP.forEach(([a, h, b], j) => later(j * 20, () => { K.bolt(a, h - 1, b, c, 240); K.burst(a, h, b, c, 6, .9) })) });
    await V3.wait(1080); K.flash(c, .45, 400); K.quake(.5, 500); sfx('ulthit', { g: 1 }); lightTo(14, 60);
    await V3.wait(fast() ? 300 : 600); finish(500); K.release(); const VV = K.view(), a = { ...VV }; if (!V3.freeCam) K.tw(500, t => { const k = K.sEase(t); VV.x = a.x + (save.x - a.x) * k; VV.z = a.z + (save.z - a.z) * k; VV.d = a.d + (save.d - a.d) * k }) } };

/* =====================================================================================================
   MAGES
   ===================================================================================================== */
/* Riftwarden: rift magenta and abyssal indigo. A zig-zag fissure tears flat across the tiles, pries open, rains
   octahedron shards and vacuum-snaps shut; for the capstone small rifts implode round him; the ult is Star Gate
   with a fissure torn under the far gate and target sigils on the buildings it will hit */
const OCT = new T.OctahedronGeometry(.22, 0);
const fissure = (x, y, z, c, len, ms, yaw = .5) => { const pts = []; for (let i = 0; i <= 6; i++) pts.push([(i / 6 - .5) * len, (i % 2 ? 1 : -1) * len * .07]); const g = new T.Group(); g.position.set(x, y + .08, z); g.rotation.y = yaw;
  const segs = pts.slice(1).map((p, i) => { const a = pts[i], dx = p[0] - a[0], dz = p[1] - a[1], L = Math.hypot(dx, dz), grp = new T.Group(), glow = new T.Mesh(tmp(new T.PlaneGeometry(1, 1).rotateX(-P2)), add(c, 1, tx().crack)), voidm = new T.Mesh(tmp(new T.PlaneGeometry(1, 1).rotateX(-P2)), solid('#05000c', .92)); voidm.position.y = .01; voidm.renderOrder = 3; glow.renderOrder = 4; grp.add(voidm, glow); grp.position.set((a[0] + p[0]) / 2, 0, (a[1] + p[1]) / 2); grp.rotation.y = Math.atan2(dx, dz); grp.L = L; g.add(grp); return grp });
  return run(g, ms, (t, g) => { const open = out3(seg(t, 0, .3)) * (1 - ease3(seg(t, .78, .88))); segs.forEach((s, i) => { const k = cl(t * 5 - i * .12); s.children[0].scale.set(.06 + .55 * open, 1, s.L * k + .01); s.children[1].scale.set(.4 + 1.2 * open, 1, s.L * k + .01); s.children[1].material.opacity = Math.min(1, (1 - t) * 6) }) }) };
const shards = (x, y, z, c, n, ms) => { for (let i = 0; i < (R ? 3 : n); i++) { const sx = x + (Math.random() - .5) * 4, sz = z + (Math.random() - .5) * 3; later(i * 45, () => { const m = new T.Mesh(OCT, add(i % 2 ? c : '#f5d0ff', 1)); run(m, ms, (t, m) => { m.position.set(sx + 1.6 * (1 - t), y + 6 * (1 - t * t), sz - 1 * (1 - t)); m.rotation.set(t * 9, t * 7, 0); m.material.opacity = t > .9 ? (1 - t) * 10 : 1 }).then(() => K.burst(sx, y + .2, sz, c, 4, .6)) }) } };
PATHS.m_rift = { id: 'm_rift', c: '#d946ef', c2: '#7c4dff', dim: '#0c0220', r: .55, gong: .5, aura: 2,
  rise: async ({ x, y, z, c, c2, tall }) => { fissure(x, y, z + .6, c, 5.4, 1500, .35); sfx('crumble', { r: .5, g: .9 }); sfx('arcane', { r: .45, g: 1.1 }); K.quake(.3, 400);
    await V3.wait(380); shards(x, y, z + .6, c, 10, 520); for (let i = 0; i < (R ? 2 : 10); i++) { const a = i / 10 * 6.283; later(i * 30, () => comet([x + Math.cos(a) * 4, y + 1 + Math.random() * 2, z + Math.sin(a) * 3], [x, y + .2, z + .6], i % 2 ? c : c2, 360, -.5, .45)) }
    await V3.wait(640); sfx('boom', { r: .7, g: .9 }); K.shock(x, y, z + .6, c, 3, 500); K.flash(c2, .3, 300) },
  cap: async ({ x, y, z, c, c2 }) => { const P = [0, 1, 2].map(i => { const a = i / 3 * 6.283 + .5, d = 2 * TILE; return [x + Math.cos(a) * d, y, z + Math.sin(a) * d] });
    P.forEach(([a, h, b], i) => later(i * 90, () => { fissure(a, h, b, c, 2.4, 760, i); sfx('crumble', { r: .7 + i * .1, g: .5 }) })); await V3.wait(560);
    P.forEach(([a, h, b]) => { K.shock(a, h, b, c2, 1.8, 400); K.debris(a, h, b, 3, '#3a2a4a', 3); comet([a, h + .5, b], [x, y + 1.6, z], c, 300, 1, .5) }); sfx('boom', { r: .8, g: .7 }); await V3.wait(300) },
  ult: async (e, v) => { const c = '#d946ef', [p, ty, q] = xyz(e.to); begin();
    later(1480, () => { fissure(p, ty, q, c, 5, 2200, Math.random() * 3); shards(p, ty, q, c, 8, 520); sfx('crumble', { at: e.to, r: .5, g: 1 });
      G.U.filter(u => isB(u) && u.o !== v?.u.o && u.o >= 0 && dist(u.pos, e.to) <= 2).forEach(u => { const [a, h, b] = xyz(u.pos); const m = new T.Mesh(K.DISC, add(c, 0, tx().reticle)); m.renderOrder = 4; run(m, 2000, (t, m) => { m.position.set(a, h + .14, b); m.rotation.y = t * 3; m.scale.setScalar(2.2 - .8 * out3(Math.min(1, t * 3))); m.material.opacity = .95 * Math.min(1, t * 6, (1 - t) * 4) }); K.pillar(a, h, b, c, 8, 700) }) });
    await V3.ultX.mlord(e, v) } };

/* Starblade: eclipse black and starlight cyan. A black sphere swallows the Lord, a four-point star pierces it and
   he blinks out and back; an event horizon opens under him for the capstone; the ult is a blade of starlight and
   three afterimages that dash to the strike point under a falling star sigil */
const STAR4 = (() => { const s = new T.Shape(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, r = i % 2 ? .18 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r) } s.closePath(); return new T.ShapeGeometry(s) })();
const starFlare = (x, y, z, c, s, ms) => { const g = new T.Group(), a = new T.Mesh(STAR4, add('#ffffff', 1)), b = new T.Mesh(STAR4, add(c, .7)); b.scale.setScalar(1.5); g.add(b, a);
  return run(g, ms, (t, g) => { g.position.set(x, y, z); g.quaternion.copy(K.cam.quaternion); const k = Math.sin(Math.min(1, t * 1.2) * Math.PI); g.scale.setScalar(s * (.2 + k)); g.rotateZ(t * 2); a.material.opacity = b.material.opacity = Math.min(1, (1 - t) * 4) }) };
PATHS.m_blink = { id: 'm_blink', c: '#7dd3fc', c2: '#a8b8ff', dim: '#02000a', r: 1.3, gong: 1.3, aura: 1, soft: .45,
  rise: async ({ v, x, y, z, c, tall }) => { const ball = new T.Mesh(SPH, solid('#08060f', 0)), rim = sprite(K.RINGT, c, 0); ball.renderOrder = 5; rim.renderOrder = 6; const g = hold(new T.Group()); g.add(ball, rim); g.position.set(x, y + tall * .5, z); sfx('arcane', { r: 1.6, g: 1 });
    await K.tw(380, t => { const k = out3(t); ball.scale.setScalar(tall * .7 * k); rim.scale.setScalar(tall * 1.55 * k); ball.material.opacity = .96 * k; rim.material.opacity = .9 * k });
    if (v) v.g.visible = false; starFlare(x, y + tall * .5, z, c, 1.7, 520); flashKick(1.3); sfx('swingbig', { r: 1.6, g: 1 });
    await K.tw(160, t => { ball.scale.setScalar(tall * .7 * (1 - ease3(t)) + .01); rim.scale.setScalar(tall * 1.55 * (1 - ease3(t)) + .01) });
    /* the afterimages */
    for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .4, px = x + Math.cos(a) * 1.9, pz = z + Math.sin(a) * 1.9; await V3.wait(110); K.pillar(px, y, pz, c, 4, 320); starFlare(px, y + 1.2, pz, c, 1, 320); sfx('swing', { r: 1.5 + i * .1, g: .6 }) }
    await V3.wait(120); if (v) v.g.visible = true; K.pillar(x, y, z, '#ffffff', 7, 500); K.shock(x, y, z, c, 2.4, 500); scytheLike(x, y + tall + .5, z, c); free(g) },
  cap: async ({ x, y, z, c, tall }) => { const g = hold(new T.Group()), hole = new T.Mesh(K.DISC, solid('#000000', 0)), sw = new T.Mesh(K.DISC, add(c, 0, tx().swirl)), rim = new T.Mesh(K.DISC, add('#ffffff', 0, K.RINGT)); hole.renderOrder = 3; sw.renderOrder = rim.renderOrder = 4; hole.position.y = .05; sw.position.y = .06; rim.position.y = .07; g.add(hole, sw, rim); g.position.set(x, y, z); sfx('arcane', { r: .4, g: 1.2 });
    motes(x, y, z, c, { n: 60, r0: 3.4, r1: .2, h: .4, ms: 900, turns: 1.5, up: 1 });
    await K.tw(760, t => { const k = out3(Math.min(1, t * 2)), cl0 = ease3(seg(t, .75, 1)); const s = 2.4 * k * (1 - cl0) + .01; hole.scale.setScalar(s * .8); sw.scale.setScalar(s * 1.2); rim.scale.setScalar(s); sw.rotation.y = -t * 9; hole.material.opacity = .9 * k; sw.material.opacity = .9 * k; rim.material.opacity = k });
    starFlare(x, y + .6, z, c, 2.2, 420); K.flash('#ffffff', .3, 300); free(g) },
  ult: async (e, v) => {
    begin(); const c = '#7dd3fc', [x, y, z] = xyz(e.from), tgt = e.to, [p, ty, q] = xyz(tgt), d = Math.hypot(p - x, q - z);
    K.dim('#02000a', .8, 400); gradeTo(.68, 500); await look([(x + p) / 2, (z + q) / 2], cl(15 + d * .6, 17, 28), 320); if (v) { v.act = 1; M.pose(v.g, { r: 2.6, l: -.3, lean: -.25, twist: .4, glow: 2.8 }) }
    sfx('arcane', { at: e.from, r: 1.3, g: 1.2 }); sfx('ultrise', { g: 1 }); sigil(x, y, z, c, 1500, 2.6, emb('m_blink')); lightAt(c, x, y + 3, z); lightTo(8, 300);
    /* the blade of starlight */
    const bl = new T.Mesh(tmp(new T.RingGeometry(1.1, 1.5, 28, 1, -.8, 1.6)), add(c, 0)); bl.renderOrder = 5; hold(bl); bl.position.set(x, y + (v?.tall || 2.4) + .6, z);
    await K.tw(fast() ? 300 : 480, t => { bl.quaternion.copy(K.cam.quaternion); bl.rotateZ(t * 8); bl.scale.setScalar(.4 + .8 * out3(t)); bl.material.opacity = t });
    /* the star sigil over the strike point */
    starFlare(p, ty + 3.6, q, c, 1.8, 1100); const m = new T.Mesh(K.DISC, add(c, 0, emb('m_blink'))); m.renderOrder = 4; run(m, 1400, (t, m) => { m.position.set(p, ty + .14, q); m.rotation.y = -t * 2; m.scale.setScalar(TILE * 1.6 * (1.6 - .6 * out3(Math.min(1, t * 3)))); m.material.opacity = .95 * Math.min(1, t * 5, (1 - t) * 3) });
    gradeTo(.55, 100); await V3.wait(140);
    /* three afterimage dashes */
    free(bl); flashKick(1.8); K.flash('#ffffff', .4, 300); if (v) M.pose(v.g, { r: -.5, l: -.5, lean: .6, glow: 2.8 });
    for (let i = 0; i < 3; i++) later(i * 90, () => { comet([x, y + 1.2, z], [p + (i - 1) * .5, ty + 1, q + (i - 1) * .3], i === 1 ? '#ffffff' : c, 200, .4, 1); sfx('swing', { at: tgt, r: 1.4 + i * .15, g: .9 }) });
    await V3.wait(320); K.shock(p, ty, q, c, 2.6, 520); K.pillar(p, ty, q, '#ffffff', 8, 500); K.rays(p, ty, q, c, 7, 600); K.quake(.5, 300); sfx('ulthit', { at: tgt, r: 1.3, g: .8 }); gradeTo(.8, 300);
    await V3.wait(fast() ? 260 : 480); finish(400); K.release() } };
/* a crescent of starlight overhead (Starblade pick) */
const scytheLike = (x, y, z, c) => { const m = new T.Mesh(tmp(new T.RingGeometry(.9, 1.2, 24, 1, -.8, 1.6)), add(c, 1)); return run(m, 700, (t, m) => { m.position.set(x, y, z); m.quaternion.copy(K.cam.quaternion); m.rotateZ(t * 10); m.scale.setScalar(.4 + out3(t) * .8); m.material.opacity = Math.min(1, (1 - t) * 3) }) };

/* Chronomancer: clockwork gold and stasis teal. A 12-tick dial lies on the floor; box hands ratchet three ticks,
   the motes freeze, then the hands whip back; for the capstone ghosts of the Lord rewind into him; the ult is Star
   Gate with the dial under the caster and a stasis sphere ticking over the far gate */
let DIALT = null; const dialT = () => DIALT ??= canvas(256, 256, q => { q.translate(128, 128); q.strokeStyle = '#fff'; q.shadowColor = '#fff'; q.shadowBlur = 6; q.lineWidth = 4; q.beginPath(); q.arc(0, 0, 122, 0, 7); q.stroke(); q.lineWidth = 2; q.beginPath(); q.arc(0, 0, 92, 0, 7); q.stroke();
  for (let i = 0; i < 60; i++) { q.save(); q.rotate(i / 60 * 6.283); q.lineWidth = i % 5 ? 2 : 7; q.beginPath(); q.moveTo(0, -122); q.lineTo(0, i % 5 ? -112 : -96); q.stroke(); q.restore() } for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; q.beginPath(); q.arc(Math.sin(a) * 76, -Math.cos(a) * 76, i % 3 ? 3 : 6, 0, 7); q.fillStyle = '#fff'; q.fill() } });
const HAND = [new T.BoxGeometry(.12, .06, 1).translate(0, 0, .5), new T.BoxGeometry(.18, .06, .7).translate(0, 0, .35)];
const dial = (x, y, z, c, c2, r, ms, { tick = 3, whip = 2, o = .9 } = {}) => { const g = new T.Group(), face = new T.Mesh(K.DISC, add(c, o, dialT())), hm = add(c2, 1), H = HAND.map(geo => new T.Mesh(geo, hm)); face.renderOrder = 3; g.add(face, ...H); H.forEach(h => h.position.y = .05); let last = -1;
  return run(g, ms, (t, g) => { g.position.set(x, y + .09, z); const k = out3(Math.min(1, t * 4)), f = Math.min(1, (1 - t) * 4); face.scale.setScalar(r * k); H[0].scale.set(1, 1, r * .85 * k); H[1].scale.set(1, 1, r * .85 * k);
    const tk = Math.min(tick, Math.floor(seg(t, .2, .55) * (tick + 1))), wh = ease3(seg(t, .6, .85)); if (tk !== last) { last = tk; if (tk > 0) sfx('arcanehit', { r: .9, g: .6 }) }
    H[0].rotation.y = -tk * Math.PI / 6 + wh * whip * 6.283; H[1].rotation.y = -tk * Math.PI / 30 + wh * whip * 6.283 / 12 - .9; face.material.opacity = o * f; hm.opacity = f }) };
const ghosts = (v, x, y, z, c, ms) => { if (!v) return Promise.resolve(); const mt = add(c, .4), G0 = []; try { for (let i = 0; i < (R ? 1 : 3); i++) { const g = v.g.clone(); g.traverse(o => { if (o.isMesh) o.material = mt; else if (o.isSprite || o.isPoints) o.visible = false }); const w = new T.Group(); w.add(g); w.d = i; G0.push(w); K.scene.add(w); LIVE.add(w) } } catch (err) { console.error(err) }
  const yaw = v.g.rotation.y, bx = -Math.sin(yaw), bz = -Math.cos(yaw);
  return K.tw(ms, t => G0.forEach(w => { const k = cl(t * 1.6 - w.d * .2), dd = (w.d + 1) * 1.1 * (1 - ease3(k)); w.position.set(x + bx * dd, y + .02, z + bz * dd); w.visible = k < 1; mt.opacity = .4 * Math.min(1, (1 - t) * 3) })).then(() => { G0.forEach(w => { K.scene.remove(w); LIVE.delete(w) }); mt.dispose() }) };
PATHS.m_chrono = { id: 'm_chrono', c: '#f4c430', c2: '#2ec4b6', dim: '#081210', r: .8, gong: .65, aura: 3, soft: .6,
  rise: async ({ x, y, z, c, c2, tall }) => { dial(x, y, z, c, c2, 3, 1700, { o: .6 }); sfx('arcane', { r: .7, g: 1 });
    const n = R ? 14 : 70, geo = tmp(new T.BufferGeometry()), P = new Float32Array(n * 3), S = Array.from({ length: n }, () => [x + (Math.random() - .5) * 5, y + Math.random() * 3.6, z + (Math.random() - .5) * 4, .3 + Math.random() * .7]); geo.setAttribute('position', new T.BufferAttribute(P, 3));
    const pts = new T.Points(geo, new T.PointsMaterial({ map: halo(), color: lin(c2).multiplyScalar(2), size: .3, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); pts.frustumCulled = false;
    /* motes drift, freeze on the third tick, then fall back up into the dial (time running backward) */
    await run(pts, 1500, (t, m) => { const fz = seg(t, .2, .55), back = ease3(seg(t, .62, 1)); S.forEach((s, i) => { const dr = (1 - Math.min(1, fz * 1.4)) * t; P[i * 3] = lerp(s[0] + Math.sin(i + t * 3) * .2 * dr, x, back); P[i * 3 + 1] = lerp(s[1] + s[3] * dr * 1.4, y + .2, back); P[i * 3 + 2] = lerp(s[2], z, back) }); geo.attributes.position.needsUpdate = true; m.material.color.copy(lin(fz > .9 && back < .05 ? '#ffffff' : c2)).multiplyScalar(2); m.material.opacity = Math.min(1, (1 - t) * 6) }) },
  cap: async ({ v, x, y, z, c, c2 }) => { dial(x, y, z, c, c2, 2.4, 1000, { tick: 1, whip: -1 }); sfx('arcane', { r: 1.1, g: .9 }); await ghosts(v, x, y, z, c2, 760); K.pillar(x, y, z, c2, 6, 400) },
  ult: async (e, v) => { const c = '#f4c430', c2 = '#2ec4b6', [x, y, z] = xyz(e.from), [p, ty, q] = xyz(e.to); begin();
    dial(x, y, z, c, c2, 3.2, 1500, { tick: 3, whip: -2 });
    later(1480, () => { const g = new T.Group(), sp = new T.Mesh(SPH, add(c2, .22)), rg = new T.Mesh(K.DISC, add(c, .9, dialT())); rg.renderOrder = 4; g.add(sp, rg); sfx('arcanehit', { at: e.to, r: .7, g: .8 }); sfx('arcane', { at: e.to, r: .6, g: .9 });
      run(g, 1500, (t, g) => { g.position.set(p, ty + .1, q); const k = out3(Math.min(1, t * 3)), f = Math.min(1, (1 - t) * 3); sp.scale.setScalar(2 * TILE * k); rg.scale.setScalar(2 * TILE * k); rg.rotation.y = -Math.floor(t * 12) * Math.PI / 6; sp.material.opacity = .22 * f; rg.material.opacity = .9 * f }) });
    await V3.ultX.mlord(e, v) } };

/* ---------- register ---------- */
for (const id in PATHS) { const P = PATHS[id]; V3.ascFx[id] = { pick: e => ascend(e, P), top: e => awaken(e, P), ult: (e, v) => P.ult(e, v || VOf(e)) } }
}
}
