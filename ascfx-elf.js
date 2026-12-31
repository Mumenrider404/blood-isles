/* Eclipse Elves spectacle (RACE: elf). Three parts, all built on V3.kit and V3.ultX.kit like ascfx-b.js:
     V3.ultX.elord      the race ultimate, Umbral Eclipse: the Lord lifts her glaive into a black sun with a silver corona,
                        a rain of moon-silver arrows falls on the dome, blood-red thorns burst from the ground under every enemy hit
     lingering domes    V3.fxTick is wrapped: every dome in G.edome stands as a dusky glass hemisphere with a silver rim until it
                        ends, and every rooted unit (u.ert / u.eroot) wears a ring of red thorns at its feet
     V3.ascFx[path]     pick, top and ult for e_siege, e_assassin, e_support
   Rules as in ultfx.js: shared meshes and textures are built once and marked keep, anything per cast is disposed, every wait goes through
   V3.wait / tw so bot turns run faster, reduced motion gets no flashes, no shake and few particles. Any throw falls back to the plain show. */
{
const T = THREE, K = V3.kit, U = V3.ultX?.kit, R = K.reduce, P2 = Math.PI / 2, TAU = Math.PI * 2;
if (U) {
const { gradeTo, flashKick, lightAt, lightTo, look, finish, embers, comet, column, ring, sigil, run, tmp, add, spr, canvas, xyz, later, tx, keep, lin, out3, ease3, seg, cl, CYL, CONE } = U;
const sfx = (k, o) => V3.sfx(k, o), halo = () => M.halo, bot = () => V3.speed > 1, hold = ms => V3.wait(bot() ? ms * .45 : ms);
const C = { moon: '#c9d6ea', glow: '#b8c8ff', vio: '#7a5cff', night: '#141829', thorn: '#c0213c', dusk: '#9fe8c8' };
const tileR = r => (r + .55) * 1.62; /* world radius of a dome r tiles wide */
const dm = new T.Object3D();

/* ---------- shared meshes (built once) ---------- */
let SH = null; const sh = () => SH ??= (() => {
  /* the black sun: a dark disc with a soft silver corona */
  const corona = canvas(256, 256, (q, w, h) => { const g = q.createRadialGradient(128, 128, 60, 128, 128, 128); g.addColorStop(0, '#fff0'); g.addColorStop(.47, '#fff0'); g.addColorStop(.5, '#ffffff'); g.addColorStop(.6, '#ffffff88'); g.addColorStop(1, '#fff0'); q.fillStyle = g; q.fillRect(0, 0, w, h);
    q.strokeStyle = '#ffffffaa'; q.lineWidth = 2; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, r0 = 66, r1 = 90 + (i % 3) * 14; q.beginPath(); q.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); q.lineTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1); q.stroke() } });
  /* the dome glass: brighter near the rim, faint bands */
  const glass = canvas(64, 256, (q, w, h) => { for (let y = 0; y < h; y++) { const t = y / h, a = .1 + .55 * Math.pow(1 - t, 4) + .08 * (Math.sin(t * 40) * .5 + .5) * (1 - t); q.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`; q.fillRect(0, y, w, 1) } });
  const DOMEG = new T.SphereGeometry(1, 40, 14, 0, TAU, 0, P2), RIM = new T.TorusGeometry(1, .025, 6, 64), ARW = new T.CylinderGeometry(.012, .012, .9, 4).translate(0, .45, 0), HEAD = new T.ConeGeometry(.04, .16, 4).translate(0, .98, 0);
  const THORN = new T.ConeGeometry(.05, .42, 4).translate(0, .21, 0), SUN = new T.CircleGeometry(1, 40);
  return { corona: keep(new T.MeshBasicMaterial({ map: corona, color: lin('#dfe8ff').multiplyScalar(1.6), transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false, side: T.DoubleSide })),
    disc: keep(new T.MeshBasicMaterial({ color: '#020205', transparent: true, opacity: .95, depthWrite: false, fog: false, side: T.DoubleSide })), glass, DOMEG, RIM, ARW, HEAD, THORN, SUN,
    arrowM: keep(add('#dfe8ff', .95)), thornM: keep(new T.MeshStandardMaterial({ color: lin('#6a0c1c'), emissive: lin('#c0213c'), emissiveIntensity: .7, roughness: .5 })) } })();

/* the black sun over the Lord: rises, holds, fades */
const blackSun = (x, y, z, s, ms) => { const g = new T.Group(), d = new T.Mesh(sh().SUN, sh().disc), c = new T.Mesh(K.DISC, sh().corona); c.rotation.x = P2; d.scale.setScalar(.62); c.scale.setScalar(1.25); c.position.z = -.01; g.add(c, d);
  return run(g, ms, t => { const k = out3(Math.min(1, t * 3)), o = Math.min(1, (1 - t) * 3); g.position.set(x, y + 1.5 * k, z); g.quaternion.copy(K.cam.quaternion); g.scale.setScalar(s * (.3 + .7 * k)); c.rotation.z = t * 1.2; c.material.opacity = o; d.material.opacity = .95 * o }) };
/* moon-silver arrows falling into a circle */
const arrowRain = (x, y, z, r, n, ms) => { if (R) n = Math.min(n, 12); const m = new T.InstancedMesh(sh().ARW, sh().arrowM, n), hd = new T.InstancedMesh(sh().HEAD, sh().arrowM, n), P = Array.from({ length: n }, () => { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * r; return [x + Math.cos(a) * d, z + Math.sin(a) * d, Math.random() * .6, (Math.random() - .5) * .5] });
  m.frustumCulled = hd.frustumCulled = false; const g = new T.Group(); g.add(m, hd); let hit = 0;
  return run(g, ms, t => { for (let i = 0; i < n; i++) { const [px, pz, d0, tl] = P[i], k = cl((t - d0 * .6) / .4), h = 9 * (1 - k * k); dm.position.set(px - tl * h * .2, y + h - .35 * k, pz); dm.rotation.set(Math.PI + tl * .3, 0, tl * .3); dm.scale.setScalar(k > 0 ? 1.4 : 0); dm.updateMatrix(); m.setMatrixAt(i, dm.matrix); hd.setMatrixAt(i, dm.matrix);
      if (k >= 1 && !(P[i][4])) { P[i][4] = 1; if (hit++ % 3 === 0) K.burst(px, y + .2, pz, C.glow, R ? 1 : 3, .5) } } m.instanceMatrix.needsUpdate = hd.instanceMatrix.needsUpdate = true }) };
/* red thorns bursting up around a tile */
const thorns = (k, ms = 900, n = 7) => { const [x, y, z] = xyz(k), m = new T.InstancedMesh(sh().THORN, sh().thornM, n); m.frustumCulled = false; const P = Array.from({ length: n }, (_, i) => [i / n * TAU + Math.random() * .4, .35 + Math.random() * .25, .8 + Math.random() * .6]);
  return run(m, ms, t => { const k2 = out3(Math.min(1, t * 4)) * Math.min(1, (1 - t) * 4); P.forEach(([a, d, h], i) => { dm.position.set(x + Math.cos(a) * d, y, z + Math.sin(a) * d); dm.rotation.set(Math.sin(a) * -.5, 0, Math.cos(a) * .5); dm.scale.set(1, h * k2 + .001, 1); dm.updateMatrix(); m.setMatrixAt(i, dm.matrix) }); m.instanceMatrix.needsUpdate = true }) };
/* a quick dome bloom: the glass rises from the floor */
const domeBloom = (x, y, z, r, c, ms) => { const m = new T.Mesh(sh().DOMEG, add(c, .5, sh().glass, T.DoubleSide)); return run(m, ms, t => { const k = out3(Math.min(1, t * 2.5)); m.position.set(x, y, z); m.scale.set(r * k, r * .55 * k, r * k); m.material.opacity = .5 * Math.min(1, (1 - t) * 3) }) };

/* ---------- Umbral Eclipse ---------- */
V3.ultX.elord = async (e, v, o = {}) => {
  v.act = 1; const [x, y, z] = xyz(e.from), to = e.to ?? e.from, [p, py, q] = xyz(to), r = tileR(e.r || 2), c = o.c || C.glow;
  K.dim('#02030c', .7, 500); gradeTo(.8, 600); if (!bot()) await look(to, Math.max(17, r * 4.2), 320);
  M.pose(v.g, { r: 2.6, l: .4, lean: -.18 }); sfx('ultrise', { g: 1.1, r: .8 }); sfx('arcane', { at: e.from, r: .55, g: 1.4 }); lightAt('#9fb4ff', x, y + 4, z); lightTo(9, 400);
  sigil(x, y, z, C.vio, 1600, 2.6); const sun = blackSun(x, y + (v.tall || 2.4), z, 2.2, bot() ? 1300 : 2100); await hold(520);
  /* beat 2: the arrows */
  K.flash('#c9d6ea', .35, 300); flashKick(1.3); sfx('bow', { at: to, g: 1.4, r: .7 }); later(120, () => sfx('bow', { at: to, g: 1.2, r: .9 })); later(260, () => sfx('bow', { at: to, g: 1.1, r: 1.1 }));
  sigil(p, py, q, c, 1700, r * 1.05); const rain = arrowRain(p, py, q, r, Math.round(26 * (e.r || 2)), bot() ? 700 : 1000); M.pose(v.g, { r: -.4, l: .2, lean: .3 });
  await rain; sfx('ulthit', { at: to, g: .9 }); K.shock(p, py, q, c, r * 1.1, 600); if (!R) K.quake?.(.35, 500);
  /* beat 3: thorns under every hit, the dome settles */
  for (const [, pos] of (e.hits || []).slice(0, 12)) { thorns(pos); const [a, h, b] = xyz(pos); K.burst(a, h + .6, b, C.thorn, R ? 3 : 12, .8) } if (e.hits?.length) sfx('crumble', { at: to, g: .6, r: 1.3 });
  await domeBloom(p, py, q, r, c, bot() ? 600 : 900); await sun; finish(500); K.release(); await hold(200) };

/* ---------- lingering domes and roots ---------- */
const DOMES = new Map(), ROOTS = new Map();
const domeKey = d => d.o + ':' + d.k + ':' + d.r;
const mkDome = d => { const [x, y, z] = xyz(d.k), r = tileR(d.r), path = G.P[d.o]?.cls, col = path === 'e_support' ? '#8fe0c8' : path === 'e_siege' ? '#c8b07a' : '#8a7cff';
  const g = new T.Group(), m = new T.Mesh(sh().DOMEG, keep(add(col, .32, sh().glass, T.DoubleSide))), rim = new T.Mesh(sh().RIM, keep(add('#dfe8ff', .7))), fl = new T.Mesh(K.DISC, keep(add(col, .22, halo())));
  /* the night under the dome: a dark shade on the floor so the zone reads at a glance */
  const nt = new T.Mesh(sh().SUN, keep(new T.MeshBasicMaterial({ color: '#03041a', transparent: true, opacity: 0, depthWrite: false, fog: false })));
  nt.rotation.x = -P2; nt.position.y = .05; nt.renderOrder = 1; rim.material.color.copy(lin(col)).lerp(lin('#ffffff'), .5).multiplyScalar(1.4);
  rim.rotation.x = P2; fl.renderOrder = 2; m.renderOrder = 4; g.add(nt, m, rim, fl); g.position.set(x, y + .02, z); g.userData = { r, m, rim, fl, nt, t0: performance.now(), out: 0 }; K.scene.add(g); return g };
const freeDome = g => { g.parent?.remove(g); for (const o of [g.userData.m, g.userData.rim, g.userData.fl, g.userData.nt]) o.material.dispose() };
const mkRoot = () => { const m = new T.InstancedMesh(sh().THORN, sh().thornM, 6); m.frustumCulled = false; K.scene.add(m); return m };
const prevTick = V3.fxTick, prevReset = V3.fxReset;
V3.fxTick = (dt, t) => { prevTick?.(dt, t);
  if (!G || K.view().demo) { if (DOMES.size || ROOTS.size) elfReset(); return }
  const live = new Set((G.edome || []).map(domeKey));
  for (const d of G.edome || []) { const key = domeKey(d); if (!DOMES.has(key)) DOMES.set(key, mkDome(d)) }
  for (const [key, g] of DOMES) { const u = g.userData, on = live.has(key); if (!on) u.out += dt * 1.5; const a = Math.min(1, (performance.now() - u.t0) / 700), o = Math.max(0, 1 - u.out);
    if (o <= 0) { freeDome(g); DOMES.delete(key); continue }
    const r = u.r * (.6 + .4 * out3(a)), br = 1 + Math.sin(t * 1.6) * .015; u.m.scale.set(r * br, r * .55 * br, r * br); u.rim.scale.setScalar(r); u.fl.scale.setScalar(r * 1.05); u.nt.scale.setScalar(r * .98); u.nt.material.opacity = .38 * o * a;
    u.m.material.opacity = .3 * o * a; u.rim.material.opacity = (.45 + .2 * Math.sin(t * 2.2)) * o * a; u.fl.material.opacity = .2 * o * a; u.m.rotation.y = t * .08 }
  for (const v of V3.VU.values()) { const on = G.U.includes(v.u) && (v.u.ert || v.u.eroot); let m = ROOTS.get(v.id); if (!on) { if (m) { K.scene.remove(m); m.dispose?.(); ROOTS.delete(v.id) } continue }
    if (!m) ROOTS.set(v.id, m = mkRoot()); const p = v.root.position; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; dm.position.set(p.x + Math.cos(a) * .38, p.y, p.z + Math.sin(a) * .38); dm.rotation.set(Math.sin(a) * -.6, 0, Math.cos(a) * .6); dm.scale.set(1, .9 + .1 * Math.sin(t * 3 + i), 1); dm.updateMatrix(); m.setMatrixAt(i, dm.matrix) } m.instanceMatrix.needsUpdate = true }
  for (const [id, m] of ROOTS) if (!V3.VU.has(id)) { K.scene.remove(m); m.dispose?.(); ROOTS.delete(id) } };
const elfReset = () => { for (const [, g] of DOMES) freeDome(g); DOMES.clear(); for (const [, m] of ROOTS) { K.scene.remove(m); m.dispose?.() } ROOTS.clear() };
V3.fxReset = () => { elfReset(); prevReset?.() };

/* ---------- Lord paths ---------- */
const glyph = draw => canvas(256, 256, q => { q.translate(128, 128); q.strokeStyle = q.fillStyle = '#fff'; q.shadowColor = '#fff'; q.shadowBlur = 10; q.lineWidth = 9; q.lineCap = q.lineJoin = 'round'; draw(q) });
let EMB = null; const emb = () => EMB ??= {
  e_siege: glyph(q => { q.beginPath(); q.arc(0, -10, 70, Math.PI * 1.1, Math.PI * 1.9); q.stroke(); for (const d of [-1, 0, 1]) { q.beginPath(); q.moveTo(d * 40, -10); q.quadraticCurveTo(d * 70, 50, d * 30 + (d ? 0 : 10), 100); q.stroke() } q.lineWidth = 6; q.strokeRect(-60, 70, 120, 20) }),
  e_assassin: glyph(q => { q.beginPath(); q.arc(0, 0, 88, .3 * Math.PI, 1.7 * Math.PI); q.arc(30, 0, 70, 1.6 * Math.PI, .4 * Math.PI, true); q.closePath(); q.stroke(); q.lineWidth = 7; q.beginPath(); q.moveTo(-100, 100); q.lineTo(100, -100); q.stroke(); q.beginPath(); q.moveTo(100, -100); q.lineTo(70, -96); q.moveTo(100, -100); q.lineTo(96, -70); q.stroke() }),
  e_support: glyph(q => { q.beginPath(); q.arc(0, 30, 90, Math.PI, TAU); q.stroke(); q.lineWidth = 6; q.beginPath(); q.moveTo(-100, 30); q.lineTo(100, 30); q.stroke(); q.beginPath(); q.arc(0, -10, 26, 0, TAU); q.stroke(); for (let i = 0; i < 5; i++) { const a = Math.PI + (i + .5) / 5 * Math.PI; q.beginPath(); q.arc(Math.cos(a) * 62, 30 + Math.sin(a) * 62, 7, 0, TAU); q.fill() } }),
};
const PAL = { e_siege: { c: '#d8c08a', c2: '#8a6a3a', dim: '#0a0804' }, e_assassin: { c: '#b8c8ff', c2: '#7a5cff', dim: '#04040e' }, e_support: { c: '#9fe8c8', c2: '#5ab0a0', dim: '#020c0a' } };
const floorEm = (path, x, y, z, c, ms = 2200, s = 2.6) => run(new T.Mesh(K.DISC, add(c, .9, emb()[path])), ms, (t, m) => { m.renderOrder = 3; m.position.set(x, y + .12, z); m.rotation.y = -t * .9; m.scale.setScalar(s * K.sEase(Math.min(1, t * 5))); m.material.opacity = .7 * Math.min(1, (1 - t) * 3) });
const crest = (path, x, y, z, c, ms = 1300, s = 1.6) => { const g = new T.Group(), h = spr(halo(), c, .9), m = spr(emb()[path], '#ffffff', 1); m.material.color.copy(lin(c)).lerp(lin('#ffffff'), .45).multiplyScalar(1.7); g.add(h, m);
  return run(g, ms, t => { const k = out3(Math.min(1, t * 3)); g.position.set(x, y + 1.3 * k, z); m.scale.setScalar(s * (.4 + .6 * k)); h.scale.setScalar(s * 2.4 * k); const o = Math.min(1, (1 - t) * 3); m.material.opacity = o; h.material.opacity = .7 * o }) };
/* the ascension: emblem on the floor, a black sun over the Lord, a pillar of moonlight, the crest */
/* beat(e, v, k): the path look of ascskin-elf.js hides at the start, lands on the crest flash, and is shown again at the end */
const beat = (e, v, k) => { try { V3.ascSkin?.[e.path]?.beat?.(e, v, k) } catch (err) { console.error(err) } };
const ascend = (big) => async (e, v) => { beat(e, v, 'pre'); try { const P = PAL[e.path], at = e.at ?? e.from; if (v) v.act = 1; K.dim(P.dim, .62, 360); gradeTo(.82, 500); if (!bot()) await look(at, 15, 300); const [x, y, z] = xyz(at), tall = v?.tall || 2.4;
  floorEm(e.path, x, y, z, P.c, bot() ? 1400 : 2400, big ? 3.2 : 2.6); sigil(x, y, z, P.c2, 1400, 3.4); K.pillar(x, y, z, P.c, big ? 12 : 9, 700); sfx('ultrise', { g: 1.1 }); sfx('bow', { at, g: .8, r: .6 }); lightAt(P.c, x, y + 3, z); lightTo(8, 400);
  blackSun(x, y + tall, z, big ? 1.4 : 1.1, bot() ? 1000 : 1700); await hold(big ? 900 : 650);
  crest(e.path, x, y + tall, z, P.c, bot() ? 800 : 1300, big ? 1.9 : 1.6); K.shock(x, y, z, P.c, big ? 3.4 : 2.6, 600); K.rays(x, y + 1, z, P.c2, big ? 8 : 5, 600); flashKick(big ? 1.5 : 1.25); K.flash(P.c, big ? .4 : .25, 360); sfx('ulthit', { at, g: .6, r: 1.2 }); beat(e, v, big ? 'top' : 'pick');
  await hold(big ? 900 : 700); finish(500); K.release(); if (v) v.act = 0 } finally { beat(e, v, 'end') } };
const base = (e, v, o) => V3.ultX.elord(e, v, o);
V3.ascFx = Object.assign(V3.ascFx || {}, {
  /* Rootcrusher: the dome closes like a fist of roots on every enemy structure inside it */
  e_siege: { pick: ascend(0), top: ascend(1), abort: () => { V3.ultX.abort(); K.release() },
    ult: async (e, v) => { await base(e, v, { c: '#d8c08a' }); const to = e.to ?? e.from, r = e.r || 2, own = (G.U.find(u => u.id === e.u) || {}).o;
      const F = G.U.filter(b => isB(b) && b.o >= 0 && b.o !== own && (b.k === 'b_core' || KIND[b.k]?.tower) && dist(b.pos, to) <= r); if (!F.length) return;
      K.dim('#0a0804', .4, 200); for (const b of F) { const [x, y, z] = xyz(b.pos); thorns(b.pos, 1100, 11); K.wall(x, y, z, '#8a6a3a', 1.6, 2.2, 600); K.debris?.(x, y, z, 10, '#3a2a1a', 4); K.shock(x, y, z, '#d8c08a', 1.8, 500); sfx('crumble', { at: b.pos, g: 1 }); await hold(140) } if (!R) K.quake?.(.5, 600); await hold(300); K.release() } },
  /* Shadowstep: a violet streak from where she stood to where she lands */
  e_assassin: { pick: ascend(0), top: ascend(1), abort: () => { V3.ultX.abort(); K.release() },
    ult: async (e, v) => { const from = xyz(e.from); if (e.warp !== undefined) { const to = xyz(e.warp); comet([from[0], from[1] + 1, from[2]], [to[0], to[1] + 1, to[2]], '#7a5cff', bot() ? 260 : 420, 2.2, 1.2) } await base(e, v, { c: '#b8c8ff' }) } },
  /* Sanctuary of Dusk: green-silver motes rise from every ally in the wider dome */
  e_support: { pick: ascend(0), top: ascend(1), abort: () => { V3.ultX.abort(); K.release() },
    ult: async (e, v) => { await base(e, v, { c: '#9fe8c8' }); const to = e.to ?? e.from, own = (G.U.find(u => u.id === e.u) || {}).o;
      for (const a of G.U.filter(u => u.o === own && !isB(u) && dist(u.pos, to) <= (e.r || 3)).slice(0, 10)) { const [x, y, z] = xyz(a.pos); embers(x, y, z, '#9fe8c8', 24, .7, 1100, 2.4); K.pillar(x, y, z, '#c8ffe8', 4, 500) } sfx('drink', { at: to, g: 1.2 }); await hold(400) } },
});
}
}
