/* Lord Ascendancy spectacle, part B: Dinosaurs, Leviathans and Fairies (part A, ascfx-a.js, has the other four races).
   The rules emit three events per path and scene.js hands them to V3.ascFx[path]:
     fx asc_pick  pick(e)  the path is chosen: a 2-3 s ascension on the Lord (e.u, e.at)
     fx asc_top   top(e)   round 16, the capstone wakes: a 1.5-2 s flourish
     ult + path   ult(e)   the path's take on the race ultimate (same payload as the ult event, plus e.path)
   Every path has its own emblem (drawn once on a canvas): it spins on the floor under the Lord in pick and top, and rises
   over the Lord as a crest. Most ults run the race ultimate from ultfx.js and lay the path's own beats over it; the
   Briar Warden (who roots instead of flying) and the Nest Matriarch (who roars instead of biting) have shows of their own.
   Built on V3.ultX.kit like itemfx.js: the shared grade, light, camera and particle helpers. Rules as there: shared
   meshes and textures are built once and marked keep, anything per show is disposed, every wait goes through V3.wait /
   tw so bot turns (V3.speed > 1) run faster and skip the slow holds, reduced motion gets no flashes, no shake and few
   particles. If a show throws, guard() puts the Lord's body back and V3.ascFx.abortB resets grade, light, FOV, vignette. */
{
const T = THREE, K = V3.kit, U = V3.ultX?.kit, R = K.reduce, P2 = Math.PI / 2, TAU = Math.PI * 2;
if (U) {
const { gradeTo, flashKick, lightAt, lightTo, look, finish, embers, comet, column, ring, sigil, run, tmp, add, spr, canvas, xyz, later, tx, keep, lin, out3, ease3, seg, cl, CYL, CONE } = U;
const sfx = (k, o) => V3.sfx(k, o), halo = () => M.halo, bot = () => V3.speed > 1;
const hold = ms => V3.wait(bot() ? ms * .45 : ms);
const owner = e => (G.U.find(u => u.id === e.u) || {}).o;
const pals = (e, at, r) => { const o = owner(e); return G.U.filter(u => u.o === o && !isB(u) && dist(u.pos, at) <= r) };
const forts = (e, at, r) => { const o = owner(e); return G.U.filter(u => isB(u) && u.o >= 0 && u.o !== o && dist(u.pos, at) <= r) };
const dm = new T.Object3D();

/* ---------- abort: grade, light, FOV, vignette, anything still alive ---------- */
const LIVE = new Set(); let RUNS = 0;
const free = o => { LIVE.delete(o); o.parent?.remove(o); o.traverse(x => { if (x.material && !x.material.userData.keep) x.material.dispose(); if (x.geometry?.userData.tmp) x.geometry.dispose() }) };
const abortB = () => { for (const o of [...LIVE]) free(o); V3.ultX.abort(); K.release(); const n = RUNS; setTimeout(() => { if (n === RUNS) V3.ultX.abort() }, 750) };
/* wraps a show: finds the Lord's view, snapshots its body, and on a throw puts it back and resets the look */
const guard = f => async (e, v0) => { RUNS++; const v = v0 || V3.VU.get(e.u), s = v && { p: v.root.position.clone(), s: v.root.scale.clone(), g: v.g.scale.clone(), r: v.g.rotation.clone() };
  try { return await f(e, v) } catch (err) { if (v && V3.VU.has(v.id)) { v.root.position.copy(s.p); v.root.scale.copy(s.s); v.g.scale.copy(s.g); v.g.rotation.copy(s.r); v.g.visible = true; v.act = 0 } abortB(); throw err } };
/* squash and stretch the body (M.pose does nothing on these three Lords' meshes) */
const body = v => { const s0 = v ? v.g.scale.clone() : null; return { set: (sx, sy) => v && v.g.scale.set(s0.x * sx, s0.y * sy, s0.z * sx), back: () => v && v.g.scale.copy(s0) } };
const base = (k, e, v) => V3.ultX?.[k] && v ? V3.ultX[k](e, v) : V3.wait(600);

/* ---------- path emblems (white strokes, tinted by the material) ---------- */
const glyph = draw => canvas(256, 256, q => { q.translate(128, 128); q.strokeStyle = q.fillStyle = '#fff'; q.shadowColor = '#fff'; q.shadowBlur = 10; q.lineWidth = 9; q.lineCap = q.lineJoin = 'round'; draw(q) });
const pathT = (q, pts, close) => { q.beginPath(); pts.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x, y)); if (close) q.closePath(); q.stroke() };
const circ = (q, x, y, r, fill) => { q.beginPath(); q.arc(x, y, r, 0, 7); fill ? q.fill() : q.stroke() };
let EM = null; const em = () => EM ??= {
  z_titan: glyph(q => { pathT(q, [[-100, 70], [-40, -40], [-10, 10], [30, -80], [100, 70]], true); pathT(q, [[30, -80], [18, -30], [40, 0], [26, 40]]); q.lineWidth = 5; pathT(q, [[-110, 92], [110, 92]]) }),
  z_apex: glyph(q => { for (const d of [-46, 0, 46]) { q.beginPath(); q.moveTo(d - 50, -90); q.quadraticCurveTo(d + 30, -10, d + 40, 92); q.lineWidth = 14 - Math.abs(d) / 12; q.stroke() } }),
  z_nest: glyph(q => { q.beginPath(); q.ellipse(0, -14, 52, 70, 0, 0, 7); q.stroke(); pathT(q, [[-50, -10], [-22, -26], [0, -4], [22, -28], [50, -12]]); q.lineWidth = 6; for (let i = 0; i < 3; i++) { q.beginPath(); q.arc(0, 30, 82 + i * 12, .25 * Math.PI, .75 * Math.PI); q.stroke() } }),
  f_tide: glyph(q => { q.beginPath(); q.moveTo(-110, 60); q.bezierCurveTo(-60, 60, -40, -90, 30, -80); q.bezierCurveTo(90, -70, 90, 0, 40, -6); q.bezierCurveTo(10, -10, 10, -40, 34, -42); q.stroke(); pathT(q, [[-110, 60], [110, 60]]); q.lineWidth = 6; pathT(q, [[-90, 86], [90, 86]]) }),
  f_abyss: glyph(q => { q.beginPath(); q.arc(0, 40, 100, 1.15 * Math.PI, 1.85 * Math.PI); q.stroke(); q.beginPath(); q.arc(0, -40, 100, .15 * Math.PI, .85 * Math.PI); q.stroke(); for (let i = 0; i < 5; i++) { const a = (1.25 + i * .125) * Math.PI, b = (.25 + i * .125) * Math.PI; for (const [cy, an, d] of [[40, a, -1], [-40, b, 1]]) { const x = Math.cos(an) * 100, y = cy + Math.sin(an) * 100; q.beginPath(); q.moveTo(x - 9, y); q.lineTo(x, y - d * 26); q.lineTo(x + 9, y); q.fill() } } q.beginPath(); q.ellipse(0, 0, 16, 7, 0, 0, 7); q.fill() }),
  f_oracle: glyph(q => { q.beginPath(); q.moveTo(-100, 0); q.quadraticCurveTo(0, -80, 100, 0); q.quadraticCurveTo(0, 80, -100, 0); q.stroke(); circ(q, 0, 0, 24); circ(q, 0, 0, 9, 1); q.lineWidth = 5; circ(q, 0, 0, 112); pathT(q, [[0, -112], [-10, -94], [0, -84], [10, -94]], true) }),
  y_briar: glyph(q => { circ(q, 0, 0, 76); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, c = Math.cos(a), s = Math.sin(a); pathT(q, [[c * 76 - s * 10, s * 76 + c * 10], [c * 108, s * 108], [c * 76 + s * 10, s * 76 - c * 10]]) } q.lineWidth = 6; for (let i = 0; i < 5; i++) { q.beginPath(); q.arc(0, 0, 30, i / 5 * TAU, i / 5 * TAU + 1.6); q.stroke() } circ(q, 0, 0, 8, 1) }),
  y_moon: glyph(q => { q.beginPath(); q.arc(0, 0, 90, .35 * Math.PI, 1.65 * Math.PI); q.arc(34, 0, 72, 1.55 * Math.PI, .45 * Math.PI, true); q.closePath(); q.stroke(); q.lineWidth = 7; pathT(q, [[-20, 110], [70, -110]]); pathT(q, [[2, 54], [32, 66]]) }),
  y_queen: glyph(q => { pathT(q, [[-70, 10], [-80, -60], [-36, -24], [0, -86], [36, -24], [80, -60], [70, 10]], true); for (let i = 0; i < 7; i++) { const a = P2 * .2 + i / 7 * TAU; circ(q, Math.cos(a) * 92, 40 + Math.sin(a) * 44, 9, 1) } }),
};
/* the emblem spinning on the floor under the Lord */
const floorEm = (path, x, y, z, c, ms = 2200, s = 2.6) => run(new T.Mesh(K.DISC, add(c, .9, em()[path])), ms, (t, m) => { m.renderOrder = 3; m.position.set(x, y + .12, z); m.rotation.y = -t * .9; m.scale.setScalar(s * K.sEase(Math.min(1, t * 5))); m.material.opacity = .7 * Math.min(1, (1 - t) * 3) });
/* the crest: the emblem rises over the Lord's head in a halo and fades */
const crest = (path, x, y, z, c, ms = 1300, s = 1.6) => { const g = new T.Group(), h = spr(halo(), c, .9), m = spr(em()[path], '#ffffff', 1); m.material.color.copy(lin(c)).lerp(lin('#ffffff'), .45).multiplyScalar(1.7); g.add(h, m);
  return run(g, ms, t => { const k = out3(Math.min(1, t * 3)); g.position.set(x, y + 1.3 * k, z); m.scale.setScalar(s * (.4 + .6 * k)); h.scale.setScalar(s * 2.4 * k); const o = Math.min(1, (1 - t) * 3); m.material.opacity = o; h.material.opacity = .7 * o }) };
/* the shared ascension frame: frame the Lord, dim to the path's colour, floor emblem and rune, a gather pillar */
const rise = async (e, v, P, { d = 15, ms = 2400, g = .82 } = {}) => { const at = e.at ?? e.from; if (v) v.act = 1; try { V3.ascSkinFx?.hide(e) } catch (err) { console.error(err) } /* ascskin-b.js: the new look waits for the flash */ K.dim(P.dim, .62, 360); gradeTo(g, 500); if (!bot()) await look(at, d, 300); const [x, y, z] = xyz(at);
  floorEm(e.path, x, y, z, P.c, ms); sigil(x, y, z, P.c2, ms * .6, 3.6); K.pillar(x, y, z, P.c, 9, 700); sfx('ultrise', { g: 1.1 }); lightAt(P.c, x, y + 3, z); lightTo(8, 400); return [x, y, z] };
/* the shared close: crest, ring, flash, fade back */
const crown = async (e, v, P, [x, y, z], { big = 1 } = {}) => { const tall = v?.tall || 2.4; try { V3.ascSkinFx?.reveal(e, v, P) } catch (err) { console.error(err) } /* ascskin-b.js: the look materializes */ crest(e.path, x, y + tall, z, P.c, bot() ? 800 : 1300, 1.5 + .3 * big); K.shock(x, y, z, P.c, 2.6 * big, 600); K.rays(x, y + 1, z, P.c2, 4 + 2 * big, 600); flashKick(1.25 + .25 * big); K.flash(P.c, .25 * big, 360); sfx('ulthit', { at: e.at ?? e.from, g: .6, r: 1.2 });
  await hold(500); finish(500); K.release(); if (v) v.act = 0 };

/* ---------- small shared pieces ---------- */
/* an instanced swarm: f(state, t, dm) places each instance */
const swarm = (geo, c, n, ms, f, { o = .95, mat } = {}) => { if (R) n = Math.min(n, 12); const mt = mat || add(c, o), im = new T.InstancedMesh(geo, mt, n); im.frustumCulled = false;
  const S = Array.from({ length: n }, (_, i) => ({ i, n, a: i / n * TAU + Math.random() * .3, r: Math.random(), h: Math.random(), s: .7 + Math.random() * .6 }));
  return run(im, ms, (t, m) => { for (const s of S) { dm.position.set(0, -50, 0); dm.rotation.set(0, 0, 0); dm.scale.setScalar(1); f(s, t, dm); dm.updateMatrix(); m.setMatrixAt(s.i, dm.matrix) } m.instanceMatrix.needsUpdate = true; if (!mat || mat.transparent) m.material.opacity = (mat ? mat.userData.o ?? 1 : o) * Math.min(1, (1 - t) * 4) }).then(() => im.dispose?.()) };
/* falling or rising glints as Points */
const motes = (x, y, z, c, { n = 60, r = 2.4, h = 4, ms = 1400, down = 0, size = .3 } = {}) => { if (R) n = Math.min(n, 14); const g = tmp(new T.BufferGeometry()), p = new Float32Array(n * 3), S = []; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * r; S.push([x + Math.cos(a) * d, z + Math.sin(a) * d, Math.random(), .6 + Math.random() * .8]) } g.setAttribute('position', new T.BufferAttribute(p, 3));
  const m = new T.Points(g, new T.PointsMaterial({ map: halo(), color: lin(c).multiplyScalar(2), size, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); m.frustumCulled = false;
  return run(m, ms, t => { for (let i = 0; i < n; i++) { const q = S[i], k = (q[2] + t * q[3] * 1.4) % 1; p[i * 3] = q[0]; p[i * 3 + 1] = down ? y + h * (1 - k) : y + h * k; p[i * 3 + 2] = q[1] } g.attributes.position.needsUpdate = true; m.material.opacity = Math.min(1, (1 - t) * 3, t * 6) }) };
/* glowing cracks running out from a point along the floor */
const cracks = (x, y, z, c, n, len, ms = 1600, a0 = Math.random()) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU + (Math.random() - .5) * .4, L = len * (.7 + Math.random() * .5), m = new T.Mesh(tmp(new T.PlaneGeometry(1, 1).rotateX(-P2).translate(0, 0, .5)), add(c, 1, tx().crack)); m.renderOrder = 2;
  run(m, ms, (t, o) => { o.position.set(x, y + .07, z); o.rotation.y = a; o.scale.set(.9, 1, L * out3(Math.min(1, t * 5))); o.material.color.copy(lin('#fff4d0')).lerp(lin(c), Math.min(1, t * 2)); o.material.opacity = t < .6 ? 1 : (1 - t) / .4 }) } };
/* a spinning stun halo of little stars over a unit */
const STAR = new T.OctahedronGeometry(.09, 0);
const dizzy = (u, c = '#ffe27a', ms = 1200) => { const v = V3.VU.get(u.id ?? u); if (!v) return; const r = v.root.position, top = v.tall + .25; return swarm(STAR, c, 5, ms, (s, t, d) => { const a = s.a + t * 9; d.position.set(r.x + Math.cos(a) * .45, r.y + top + Math.sin(t * 20 + s.i) * .04, r.z + Math.sin(a) * .45); d.rotation.set(t * 8, t * 6, 0); d.scale.setScalar(Math.min(1, t * 6)) }) };
/* heal bloom on an ally: a soft pillar, rising motes and a ring */
const heal = (u, c = '#8fe07c') => { const v = V3.VU.get(u.id ?? u); if (!v) return; const r = v.root.position; K.pillar(r.x, r.y, r.z, c, 7, 800); K.shock(r.x, r.y, r.z, c, 1.8, 700); column(r.x, r.y, r.z, c, .55, v.tall + .6, 800, { spin: 3, o: .55 }); motes(r.x, r.y + .2, r.z, c, { n: 24, r: .7, h: 2.6, ms: 1100, size: .3 }) };
/* a body stagger, for stuns */
const stagger = (ids, ms = 700) => { const L = ids.map(id => V3.VU.get(id)).filter(Boolean); return K.tw(ms, t => L.forEach((u, i) => u.g.rotation.z = Math.sin(t * 24 + i) * .2 * (1 - t))).then(() => L.forEach(u => u.g.rotation.z = 0)) };

/* ---------- shared meshes (built once) ---------- */
let MS = null; const ms0 = () => MS ??= {
  rock: new T.DodecahedronGeometry(.55, 0),
  slab: new T.BoxGeometry(.5, 1.6, .38).translate(0, .8, 0),
  spire: new T.ConeGeometry(.42, 1.8, 5).translate(0, .9, 0),
  thorn: new T.ConeGeometry(.07, .55, 5).translate(0, .27, 0),
  twig: new T.CylinderGeometry(.03, .03, 1, 4).rotateZ(P2),
  egg: new T.SphereGeometry(.26, 14, 10).scale(1, 1.3, 1),
  leaf: K.FTH,
  coral: new T.ConeGeometry(.08, .9, 5).translate(0, .45, 0),
  fang: new T.ConeGeometry(.11, .6, 5).translate(0, .3, 0),
  hole: new T.CircleGeometry(1, 40).rotateX(-P2),
  fin: (() => { const s = new T.Shape(); s.moveTo(-.5, 0); s.quadraticCurveTo(-.1, .3, .25, 1.05); s.quadraticCurveTo(.2, .45, .5, 0); s.lineTo(-.5, 0); return new T.ShapeGeometry(s, 6) })(),
  blade: new T.RingGeometry(.86, 1.1, 40, 1, -.95 * Math.PI / 2, .95 * Math.PI),
  stem: new T.CylinderGeometry(.06, .09, .34, 8).translate(0, .17, 0),
  cap: new T.SphereGeometry(.2, 14, 6, 0, TAU, 0, P2).scale(1, .7, 1).translate(0, .32, 0),
  stone: keep(new T.MeshStandardMaterial({ color: lin('#2e2722'), roughness: 1, metalness: 0, flatShading: true, emissive: lin('#4a1000'), emissiveIntensity: .35 })),
  bark: keep(new T.MeshStandardMaterial({ color: lin('#3a5a24'), roughness: .8, emissive: lin('#1a3a10'), emissiveIntensity: .7 })),
  dark: keep(new T.MeshBasicMaterial({ color: '#07051a', transparent: true, opacity: .78, depthWrite: false, side: T.DoubleSide, fog: false })),
  spike: keep(new T.MeshStandardMaterial({ color: lin('#4f8a2e'), roughness: .6, flatShading: true, emissive: lin('#7adf3a'), emissiveIntensity: .45 })),
  shell: keep(new T.MeshStandardMaterial({ color: lin('#fff2d6'), roughness: .5, emissive: lin('#ffb040'), emissiveIntensity: .9 })),
};
let TX3 = null; const tx3 = () => TX3 ??= {
  moon: canvas(128, 128, q => { q.fillStyle = '#fff'; q.shadowColor = '#fff'; q.shadowBlur = 10; q.beginPath(); q.arc(64, 64, 50, 0, 7); q.fill(); q.globalCompositeOperation = 'destination-out'; q.shadowBlur = 0; q.beginPath(); q.arc(84, 54, 44, 0, 7); q.fill() }),
  disc: canvas(128, 128, q => { const g = q.createRadialGradient(64, 64, 40, 64, 64, 60); g.addColorStop(0, '#fff'); g.addColorStop(.75, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.beginPath(); q.arc(64, 64, 60, 0, 7); q.fill() }),
};

/* =====================================================================================================
   DINOSAURS
   ===================================================================================================== */
const ZT = { c: '#ffb347', c2: '#d95b16', dim: '#140a02' }, ZA = { c: '#ff1e38', c2: '#ffd6c2', dim: '#1a0204' }, ZN = { c: '#ffc94a', c2: '#6ee887', c3: '#e87a3d', dim: '#0e0c02' };
/* rocks lift from the floor, orbit, then slam into the body */
const rockArmour = (x, y, z, tall, ms = 1200) => swarm(ms0().rock, '#8a7458', 14, ms, (s, t, d) => { const up = out3(seg(t, 0, .35)), inn = ease3(seg(t, .55, 1)), a = s.a + t * 5 * (1 - inn * .5), r = (2.2 + s.r * .6) * (1 - inn) + .35 * inn; d.position.set(x + Math.cos(a) * r, y + (tall * (.25 + s.h * .6)) * up - .3 * (1 - up), z + Math.sin(a) * r); d.rotation.set(t * 6 + s.i, t * 4, 0); d.scale.setScalar(.38 * s.s * (1 - .55 * inn)) }, { mat: ms0().stone });
/* ring of monoliths that burst up and lock */
const monoliths = (x, y, z, n, r, ms, c) => swarm(ms0().slab, c, n, ms, (s, t, d) => { const k = out3(seg(t, 0, .25)) * (1 - ease3(seg(t, .75, 1))), a = s.i / s.n * TAU; d.position.set(x + Math.cos(a) * r, y - 1.7 + 1.7 * k, z + Math.sin(a) * r); d.rotation.set(0, -a, (s.r - .5) * .2); d.scale.set(1, .8 + s.h * .5, 1) }, { mat: ms0().stone });
const spires = (x, y, z, n, r, ms, sz = 1) => swarm(ms0().spire, '#8a7458', n, ms, (s, t, d) => { const k = out3(seg(t, 0, .18)) * (1 - ease3(seg(t, .7, 1))), a = s.a, rr = n === 1 ? 0 : r * (.75 + s.r * .4); d.position.set(x + Math.cos(a) * rr, y - 1.8 * sz + 1.8 * sz * k, z + Math.sin(a) * rr); d.rotation.set((s.h - .5) * .5, s.a, (s.r - .5) * .5); d.scale.setScalar(sz * (.7 + s.s * .4)) }, { mat: ms0().stone });

V3.ascFx = Object.assign(V3.ascFx || {}, {
  z_titan: {
    /* the Lord swells as the floor's stones fly up and plate it, then two stomps crack the hall */
    pick: guard(async (e, v) => { const P = ZT, p = await rise(e, v, P, { d: 16 }), [x, y, z] = p, tall = v?.tall || 2.4, B = body(v);
      sfx('crumble', { at: e.at, r: .5, g: 1.1 }); K.quake(.3, 600); K.debris(x, y, z, 8, '#6a5a40', 3);
      await Promise.race([rockArmour(x, y, z, tall, 1300), hold(1000)]);
      sfx('mace', { at: e.at, r: .5, g: 1.2 }); await K.tw(220, t => B.set(1 + .2 * out3(t), 1 + .14 * out3(t)));
      for (let i = 0; i < (bot() ? 1 : 2); i++) { await K.tw(140, t => B.set(1.2 - .06 * t, 1.14 - .1 * t)); sfx('boom', { at: e.at, r: .5 + i * .05, g: 1.2 }); K.quake(.9, 500); K.shock(x, y, z, P.c2, 3 + i, 600); K.wall(x, y, z, P.c, 2.6 + i, 1.2, 500); cracks(x, y, z, P.c2, 3, 3.6, 1600, i * 1.1); K.debris(x, y, z, 6, '#6a5a40', 4); await K.tw(160, t => B.set(1.14 + .06 * t, 1.04 + .1 * t)) }
      await crown(e, v, P, p); await K.tw(300, t => B.set(1.2 - .2 * t, 1.14 - .14 * t)); B.back() }),
    /* Unmovable: a ring of monoliths bursts up and locks around the Lord, an amber band clamps it */
    top: guard(async (e, v) => { const P = ZT, p = await rise(e, v, P, { d: 15, ms: 1700 }), [x, y, z] = p, B = body(v);
      sfx('crumble', { at: e.at, r: .45, g: 1.3 }); monoliths(x, y, z, 8, 1.7, 1500); K.quake(.7, 500); await K.tw(180, t => B.set(1 + .1 * t, 1 - .1 * t));
      column(x, y, z, P.c, 1.8, 1.2, 1100, { spin: 3, o: .7 }); sfx('gong', { at: e.at, r: .45, g: .8 }); K.shock(x, y, z, P.c, 2.4, 500); K.debris(x, y, z, 8, '#3a322d', 3); await hold(450);
      await crown(e, v, P, p, { big: .8 }); B.back() }),
    /* Devour: Quake: the race ult, plus stone spires that erupt under every building in reach and feed the Lord */
    ult: guard(async (e, v) => { const [x, y, z] = xyz(e.from), F = forts(e, e.from, 2);
      later(900, () => { cracks(x, y, z, ZT.c2, 6, 3.6, 2000); spires(x, y, z, 9, 3.4, 1700, 1.15); sfx('crumble', { at: e.from, r: .45, g: 1.4 }) });
      F.forEach((b, i) => later(1000 + i * 90, () => { const [a, h, c] = xyz(b.pos); spires(a, h, c, 3, .5, 1600, 1.6); cracks(a, h, c, ZT.c2, 4, 1.6, 1500); K.pillar(a, h, c, ZT.c, 9, 600); K.shock(a, h, c, ZT.c2, 2.4, 600); K.debris(a, h, c, 10, '#6a5a40', 5); sfx('boom', { at: b.pos, r: .55, g: 1 });
        later(500, () => comet([a, h + 1.6, c], [x, y + 1.4, z], '#8fe07c', 420, 1.4, .7)) }));
      await base('zlord', e, v) }),
  },
  z_apex: {
    /* out of the bush: leaves hide the Lord, eyes glow red, she bursts out and three claw marks rip the floor */
    pick: guard(async (e, v) => { const P = ZA, p = await rise(e, v, P, { d: 14, g: .75 }), [x, y, z] = p, tall = v?.tall || 2.4, B = body(v), r = v?.root.position, r0 = r?.clone(), yaw = v ? v.g.rotation.y : 0, fx = Math.sin(yaw), fz = Math.cos(yaw);
      sfx('wolf_call', { at: e.at, r: .6, g: .8 }); const bush = swarm(ms0().leaf, '#2a6a20', 70, 1500, (s, t, d) => { const burst = ease3(seg(t, .5, .62)), a = s.a + t * 1.5, rr = (.9 + s.r * .5) + burst * 5 * s.s; d.position.set(x + Math.cos(a) * rr, y + .2 + s.h * tall * .9 + burst * 2 * s.h, z + Math.sin(a) * rr); d.rotation.set(s.a + t * 3, s.h * 6, t * 4); d.scale.setScalar(2.4 * (1 - seg(t, .7, 1))) }, { o: .9 });
      await K.tw(600, t => B.set(1 + .14 * K.sEase(t), 1 - .2 * K.sEase(t)));
      const eyes = new T.Group(); for (const sd of [-1, 1]) { const s = spr(halo(), '#ff1a0a', 1); s.position.set(sd * .22, tall * .72, .45); s.scale.setScalar(.01); eyes.add(s) } if (v) { v.root.add(eyes); LIVE.add(eyes) }
      sfx('fleshbig', { at: e.at, r: .7, g: .7 }); await K.tw(260, t => eyes.children.forEach(s => s.scale.setScalar(.9 * out3(t))));
      /* the lunge */
      sfx('wolf_atk', { at: e.at, r: .5, g: 1.4 }); sfx('swingbig', { at: e.at, r: .7, g: 1.2 }); flashKick(1.6); K.quake(.6, 400);
      await K.tw(140, t => { B.set(1.14 - .2 * t, .8 + .35 * t); if (r) r.set(r0.x + fx * 1.1 * ease3(t), r0.y + .4 * Math.sin(t * Math.PI), r0.z + fz * 1.1 * ease3(t)) });
      for (let i = 0; i < 3; i++) later(i * 50, () => { const ox = (i - 1) * .45; cracksAt(x + fx * 1.6 + fz * ox, y, z + fz * 1.6 - fx * ox, yaw, P.c) });
      K.slash(x + fx * 1.4, y + 1, z + fz * 1.4, yaw, 3, true); K.burst(x + fx * 1.4, y + .8, z + fz * 1.4, '#7a0806', 20, 1.4);
      await K.tw(260, t => { B.set(.94 + .06 * t, 1.15 - .15 * t); if (r) r.set(r0.x + fx * 1.1 * (1 - K.sEase(t)), r0.y, r0.z + fz * 1.1 * (1 - K.sEase(t))) }); if (r) r.copy(r0); B.back();
      await crown(e, v, P, p); await bush; free(eyes) }),
    /* Blood Frenzy: three heartbeats, blood spirals into the Lord, the eyes flare */
    top: guard(async (e, v) => { const P = ZA, p = await rise(e, v, P, { d: 14, ms: 1700, g: .72 }), [x, y, z] = p, tall = v?.tall || 2.4, B = body(v);
      for (let i = 0; i < (bot() ? 2 : 3); i++) { sfx('boom', { at: e.at, r: 1.4 + i * .15, g: .5 }); K.shock(x, y, z, P.c, 1.6 + i * .6, 380); flashKick(1.2); await K.tw(150, t => { const k = Math.sin(t * Math.PI); B.set(1 + .08 * k, 1 + .08 * k) }) }
      for (let i = 0; i < (R ? 2 : 8); i++) { const a = i / 8 * TAU; later(i * 30, () => comet([x + Math.cos(a) * 3.4, y + .4, z + Math.sin(a) * 3.4], [x, y + tall * .6, z], i % 2 ? '#ff1a0a' : '#7a0806', 380, 1.2, .55)) }
      await hold(380); embers(x, y, z, P.c, 50, 1.4, 1000, 3); await crown(e, v, P, p, { big: .8 }); B.back() }),
    /* Devour: Pounce: the Lord leaps out of the brush onto the landing tile, then Devours from there */
    ult: guard(async (e, v) => { const to = e.leap !== undefined ? e.from : e.to ?? e.from, o = e.leap ?? e.from, [x, y, z] = xyz(o), [p, ty, q] = xyz(to), r = v?.root.position; /* the rules move the Lord after this event: e.leap is the start, e.from the landing */
      if (v && to !== o) { const B = body(v); v.act = 1; K.dim(ZA.dim, .6, 300); gradeTo(.8, 300); if (!bot()) await look([(x + p) / 2, (z + q) / 2], 18, 260);
        v.g.rotation.y = Math.atan2(p - x, q - z); swarm(ms0().leaf, '#2a6a20', 40, 900, (s, t, d) => { const k = out3(t), a = s.a; d.position.set(x + Math.cos(a) * (.6 + k * 3 * s.s), y + .3 + s.h * 2 * k, z + Math.sin(a) * (.6 + k * 3 * s.s)); d.rotation.set(t * 6, s.a, t * 3); d.scale.setScalar(2.2) });
        sfx('wolf_atk', { at: e.from, r: .5, g: 1.3 }); await K.tw(200, t => B.set(1 + .12 * t, 1 - .2 * t)); B.set(.9, 1.2);
        const H = 2.6 + Math.hypot(p - x, q - z) * .25; comet([x, y + 1, z], [p, ty + 1, q], ZA.c, 360, H, 1.1); sfx('swingbig', { r: .55, g: 1.4 });
        await K.tw(360, t => { const k = K.sEase(t); r.set(x + (p - x) * k, y + (ty - y) * k + Math.sin(t * Math.PI) * H, z + (q - z) * k); if (!bot() && !V3.freeCam) { const V = K.view(); V.x = r.x; V.z = r.z - 1.1 } });
        r.set(p, ty, q); v.leapt = to; B.back(); sfx('boom', { at: to, r: .6, g: 1.4 }); K.quake(.9, 500); K.shock(p, ty, q, ZA.c, 3, 600); K.debris(p, ty, q, 10, '#4a3a2a', 5); flashKick(1.6); for (let i = 0; i < 3; i++) cracksAt(p + (i - 1) * .5, ty, q, v.g.rotation.y, ZA.c) }
      for (const [, pos] of e.hits || []) later(1700, () => { const [a, h, b] = xyz(pos); K.slash(a, h + 1, b, Math.random() * 3, 3, true) });
      await base('zlord', { ...e, from: to }, v) }),
  },
  z_nest: {
    /* a nest of twigs weaves round her feet, three glowing eggs rise and orbit, the Lord rears and croons */
    pick: guard(async (e, v) => { const P = ZN, p = await rise(e, v, P, { d: 15, g: .86 }), [x, y, z] = p, tall = v?.tall || 2.4, B = body(v);
      sfx('crumble', { at: e.at, r: 1.2, g: .6 }); swarm(ms0().twig, '#8a6a3a', 26, 2300, (s, t, d) => { const k = out3(seg(t, s.r * .3, s.r * .3 + .4)), a = s.a + (1 - k) * 2, r = 1.1 + (1 - k) * 2 + s.h * .3; d.position.set(x + Math.cos(a) * r, y + .1 + s.h * .25, z + Math.sin(a) * r); d.rotation.set(0, -a + P2 + (s.s - 1), (s.h - .5) * .5); d.scale.set(.9 + s.s * .5, 1, 1) }, { mat: ms0().bark });
      await hold(500); sfx('arcane', { at: e.at, r: 1.4, g: .8 });
      const eggs = swarm(ms0().egg, P.c, 3, 1600, (s, t, d) => { const k = out3(seg(t, 0, .4)), a = s.i / 3 * TAU + t * 4, pop = seg(t, .82, 1); d.position.set(x + Math.cos(a) * 1.1, y + .3 + k * tall * .55 + Math.sin(t * 9 + s.i) * .06, z + Math.sin(a) * 1.1); d.rotation.set(Math.sin(t * 14 + s.i) * .3 * k, 0, 0); d.scale.setScalar(pop ? 1 + pop * .5 : k) }, { mat: ms0().shell });
      motes(x, y, z, P.c2, { n: 50, r: 2, h: 3, ms: 1800 });
      await hold(1300); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 5.2; K.rays(x + Math.cos(a) * 1.1, y + tall * .55, z + Math.sin(a) * 1.1, P.c, 3, 500); K.burst(x + Math.cos(a) * 1.1, y + tall * .55, z + Math.sin(a) * 1.1, '#fff2d6', 10, .8) }
      sfx('coin', { at: e.at, r: 1.4, g: .8 }); sfx('wolf_call', { at: e.at, r: .9, g: .6 }); await K.tw(260, t => B.set(1 - .06 * t, 1 + .1 * t)); ring(x, y + 1.4, z, P.c2, 3, 700, P2 - .2);
      await eggs; await crown(e, v, P, p); B.back() }),
    /* Hatching Season: two eggs wobble on the tiles beside her and crack open in gold light */
    top: guard(async (e, v) => { const P = ZN, p = await rise(e, v, P, { d: 15, ms: 1700, g: .86 }), [x, y, z] = p, sp = G.t.map((t, i) => i).filter(i => G.t[i] === LAND && !G.U.some(u => u.pos === i) && dist(i, e.at) === 1).slice(0, 2), S = sp.length ? sp.map(xyz) : [[x + 1.4, y, z], [x - 1.4, y, z]];
      sfx('crumble', { at: e.at, r: 1.5, g: .5 }); S.forEach(([a, h, b]) => { K.shock(a, h, b, P.c, 1.2, 500); twigRing(a, h, b, 1300) });
      const eggs = swarm(ms0().egg, P.c, S.length, 1100, (s, t, d) => { const [a, h, b] = S[s.i], k = out3(seg(t, 0, .3)); d.position.set(a, h + .3 * k, b); d.rotation.set(0, 0, Math.sin(t * 40) * .25 * seg(t, .3, .9)); d.scale.setScalar(1.3 * k * (1 - seg(t, .92, 1))) }, { mat: ms0().shell });
      await eggs; sfx('coin', { r: 1.6, g: .9 }); sfx('wolf_call', { r: 1.6, g: .5 }); S.forEach(([a, h, b]) => { K.rays(a, h, b, P.c, 4, 600); K.burst(a, h + .4, b, '#fff2d6', 18, 1.1); K.pillar(a, h, b, P.c2, 5, 600) });
      await crown(e, v, P, p, { big: .8 }) }),
    /* Brood Roar: no bite. Golden rings roll out three tiles, every ally in reach blooms green, foes reel */
    ult: guard(async (e, v) => { const P = ZN, [x, y, z] = xyz(e.from), B = body(v), allies = pals(e, e.from, 3), fall = (e.fall || []).map(f => f[0]);
      if (v) v.act = 1; K.dim(P.dim, .6, 340); gradeTo(.82, 500); if (!bot()) await look(e.from, 20, 300); floorEm('z_nest', x, y, z, P.c, 2200, 3.2); sfx('ultrise', { g: 1.2 }); K.pillar(x, y, z, P.c, 10, 700); lightAt(P.c, x, y + 3, z); lightTo(9, 400);
      sfx('crumble', { at: e.from, r: .6, g: .8 }); K.quake(.25, 360); await K.tw(320, t => B.set(1 + .12 * K.sEase(t), 1 - .14 * K.sEase(t)));
      sfx('baron_call', { at: e.from, r: .7, g: 1.6 }); sfx('wolf_call', { at: e.from, r: .6, g: 1.5 }); K.flash(P.c, .45, 420); flashKick(1.6); K.quake(1, 900); K.tw(260, t => B.set(1.12 - .2 * out3(t), .86 + .3 * out3(t)));
      for (let i = 0; i < 3; i++) later(i * 120, () => ring(x, y + 1.4, z, i % 2 ? P.c2 : P.c, 4 + i * 1.6, 800, P2 - .25)); K.wall(x, y, z, P.c, 3, 1, 600);
      K.shock(x, y, z, P.c, 5.6, 900); K.rays(x, y + .5, z, P.c, 11, 900);
      allies.forEach((u, i) => later(260 + dist(u.pos, e.from) * 90, () => { heal(u, P.c2); if (u.id !== e.u) { const [a, h, b] = xyz(u.pos); comet([x, y + 1.6, z], [a, h + 1, b], P.c2, 360, 1.4, .6) } }));
      later(300, () => { fall.forEach(id => dizzy(id, P.c3)); stagger(fall, 800) }); later(600, () => sfx('drink', { at: e.from, r: .9, g: .8 }));
      motes(x, y, z, P.c2, { n: 60, r: 5, h: 3, ms: 1500 });
      await hold(1300); await K.tw(220, t => B.set(.92 + .08 * t, 1.16 - .16 * t)); B.back(); finish(600); K.release(); await hold(200) }),
  },
});
/* three claw gouges at a point, aligned with yaw */
const cracksAt = (x, y, z, yaw, c) => { const m = new T.Mesh(tmp(new T.PlaneGeometry(.5, 1).rotateX(-P2)), add(c, 1, tx().crack)); m.renderOrder = 2; run(m, 1500, (t, o) => { o.position.set(x, y + .08, z); o.rotation.y = yaw + .3; o.scale.set(1, 1, 2.6 * out3(Math.min(1, t * 8))); o.material.color.copy(lin('#ffffff')).lerp(lin(c), Math.min(1, t * 3)); o.material.opacity = t < .5 ? 1 : (1 - t) * 2 }) };
const twigRing = (x, y, z, ms) => swarm(ms0().twig, '#8a6a3a', 10, ms, (s, t, d) => { const k = out3(seg(t, 0, .4)), a = s.a + (1 - k) * 2; d.position.set(x + Math.cos(a) * .5, y + .06 + s.h * .12, z + Math.sin(a) * .5); d.rotation.set(0, -a + P2, 0); d.scale.set(.7 * k + .01, 1, 1) }, { mat: ms0().bark });

/* =====================================================================================================
   LEVIATHANS
   ===================================================================================================== */
const FT = { c: '#73d2ff', c2: '#ff8a6a', dim: '#011018' }, FA = { c: '#8c52ff', c2: '#ff385c', dim: '#05031a' }, FO = { c: '#42f5c5', c2: '#ffd97d', dim: '#011410' };
/* coral branches grow up around a point */
const coral = (x, y, z, n, r, ms, c = '#ff8a6a') => swarm(ms0().coral, c, n, ms, (s, t, d) => { const k = out3(seg(t, s.r * .25, s.r * .25 + .35)) * (1 - ease3(seg(t, .8, 1))), a = s.a, rr = r * (.8 + s.h * .35); d.position.set(x + Math.cos(a) * rr, y, z + Math.sin(a) * rr); d.rotation.set(Math.sin(a) * .5 * s.s, 0, -Math.cos(a) * .5 * s.s); d.scale.set(1, k * (1 + s.s), 1) }, { o: .9 });
/* shark fins circling a point, dark with a glowing rim */
const fins = (x, y, z, r, n, ms, c, sp = 3) => { const g = new T.Group(), L = []; for (let i = 0; i < n; i++) { const f = new T.Group(), m = new T.Mesh(ms0().fin, ms0().dark), rim = new T.Mesh(ms0().fin, add(c, .7)); rim.scale.setScalar(1.12); rim.position.z = -.01; f.add(rim, m); f.a = i / n * TAU; g.add(f); L.push(f) }
  return run(g, ms, t => { const k = out3(seg(t, 0, .25)) * (1 - seg(t, .85, 1)); L.forEach(f => { const a = f.a + t * sp; f.position.set(x + Math.cos(a) * r, y - .9 + k * .95, z + Math.sin(a) * r); f.rotation.set(0, -a, 0) }) }) };
/* a dark pool with a slow swirl */
const pool = (x, y, z, c, s, ms) => { const g = new T.Group(), d = new T.Mesh(ms0().hole, ms0().dark), w = new T.Mesh(K.DISC, add(c, .45, tx().swirl)); d.renderOrder = 3; w.renderOrder = 4; d.position.y = .09; w.position.y = .1; g.add(d, w); g.position.set(x, y, z);
  return run(g, ms, t => { const k = out3(Math.min(1, t * 4)) * (1 - ease3(seg(t, .8, 1))); d.scale.setScalar(s * k + .001); w.scale.setScalar(s * 1.15 * k + .001); w.rotation.y = -t * 4 }) };
/* shark jaws closing from below */
const jaws = (x, y, z, c, s = 1, ms = 700) => { const g = new T.Group(), H = [-1, 1].map(sd => { const h = new T.Group(); for (let i = 0; i < 8; i++) { const a = (i / 7 - .5) * 2.2, f = new T.Mesh(ms0().fang, add(i % 2 ? '#ffffff' : c, .95)); f.position.set(Math.sin(a) * .9, 0, Math.cos(a) * .9 * sd - sd * .9); f.scale.setScalar(1 - Math.abs(i / 7 - .5) * .6); h.add(f) } h.sd = sd; h.position.z = sd * .9; g.add(h); return h }); g.position.set(x, y, z); g.scale.setScalar(s);
  return run(g, ms, t => { const open = seg(t, 0, .4), shut = ease3(seg(t, .4, .55)), k = 1 - seg(t, .8, 1); g.position.y = y - .6 + .7 * out3(open); H.forEach(h => { h.rotation.x = h.sd * (1.3 * (1 - shut) + .1); h.children.forEach(f => f.material.opacity = .95 * k) }) }) };

Object.assign(V3.ascFx, {
  f_tide: {
    /* a wall of water rings the Lord, coral plates grow up its sides, then the wall crashes outward as foam */
    pick: guard(async (e, v) => { const P = FT, p = await rise(e, v, P, { d: 16 }), [x, y, z] = p, tall = v?.tall || 2.4, B = body(v);
      sfx('splashbig', { at: e.at, r: .6, g: 1.2 }); column(x, y, z, '#4ab8e8', 1.8, tall + 1.4, 1500, { geo: CONE, spin: -6, o: .5 }); column(x, y, z, '#2b76a8', 2.4, tall * .7, 1500, { spin: 5, o: .35 });
      coral(x, y, z, 18, 1.15, 2200); motes(x, y, z, '#bff8ff', { n: 40, r: 2.2, h: 3, ms: 1500 }); await hold(900);
      sfx('splashbig', { at: e.at, r: .5, g: 1.4 }); sfx('boom', { at: e.at, r: .6, g: .9 }); K.quake(.6, 500); await K.tw(160, t => B.set(1 + .1 * t, 1 + .06 * t));
      K.wall(x, y, z, '#4ab8e8', 3, 1.6, 700); K.shock(x, y, z, P.c, 4.6, 800); ring(x, y + .4, z, P.c, 4.4, 800, P2); for (let i = 0; i < (R ? 2 : 6); i++) { const a = i / 6 * TAU; K.burst(x + Math.cos(a) * 2, y + .5, z + Math.sin(a) * 2, '#bfe8ff', 8, 1.2) }
      await crown(e, v, P, p); B.back() }),
    /* Drowned Walls: water spreads from the Lord and climbs every enemy building nearby */
    top: guard(async (e, v) => { const P = FT, p = await rise(e, v, P, { d: 18, ms: 1700 }), [x, y, z] = p, F = forts(e, e.at, 6).slice(0, 4);
      sfx('splashbig', { at: e.at, r: .7, g: 1 }); K.shock(x, y, z, P.c, 6, 1000); K.wall(x, y, z, '#bff8ff', 3, 1.2, 700);
      F.forEach((b, i) => later(250 + i * 90, () => { const [a, h, c] = xyz(b.pos); column(a, h, c, P.c, 1.1, 3.2, 1200, { spin: -6, o: .8 }); coral(a, h, c, 8, .9, 1100); motes(a, h + 2.6, c, '#bff8ff', { n: 14, r: .8, h: 2.4, down: 1, ms: 1000 }); sfx('splash', { at: b.pos, g: .8 }) }));
      coral(x, y, z, 12, 1.1, 1400); await hold(800); await crown(e, v, P, p, { big: .8 }) }),
    /* Rain: Storm Surge: the race ult, and water rams that slam every enemy building in sight as the tsunami goes out */
    ult: guard(async (e, v) => { const [x, y, z] = xyz(e.from), F = forts(e, e.from, 99).sort((a, b) => dist(a.pos, e.from) - dist(b.pos, e.from)).slice(0, 5);
      later(500, () => coral(x, y, z, 14, 1.3, 1800));
      F.forEach((b, i) => later(1250 + i * 110, () => { const [a, h, c] = xyz(b.pos); comet([x, y + 2, z], [a, h + 1.5, c], '#bff8ff', 340, 3, 1); later(340, () => { column(a, h, c, '#7fe8ff', 1.2, 7, 800, { geo: CONE, spin: 10, o: .9 }); K.wall(a, h, c, '#bff8ff', 2.2, 2.6, 600); K.shock(a, h, c, FT.c2, 2.4, 600); K.debris(a, h, c, 8, '#5a6a70', 4); sfx('splashbig', { at: b.pos, r: .7, g: 1 }); coral(a, h, c, 8, 1, 1200) }) }));
      await base('flord', e, v) }),
  },
  f_abyss: {
    /* the floor turns to black water, fins circle, glowing eyes open and a jaw snaps shut round the Lord */
    pick: guard(async (e, v) => { const P = FA, p = await rise(e, v, P, { d: 15, g: .7 }), [x, y, z] = p, tall = v?.tall || 2.4, B = body(v);
      sfx('splash', { at: e.at, r: .5, g: 1 }); pool(x, y, z, P.c, 1.9, 2400); fins(x, y, z, 1.9, 3, 2000, P.c, 3.2); later(300, () => sfx('arcane', { at: e.at, r: .4, g: 1 }));
      motes(x + 4, y, z - 1, P.c2, { n: 30, r: 1, h: 2, ms: 1500, size: .22 }); await hold(900);
      const eyes = new T.Group(); for (const sd of [-1, 1]) { const s = spr(halo(), P.c, 1); s.position.set(sd * .24, tall * .7, .45); s.scale.setScalar(.01); eyes.add(s) } if (v) { v.root.add(eyes); LIVE.add(eyes) }
      await K.tw(240, t => { eyes.children.forEach(s => s.scale.setScalar(.8 * out3(t))); B.set(1 + .06 * t, 1 - .06 * t) });
      sfx('fleshbig', { at: e.at, r: .5, g: 1.2 }); sfx('splashbig', { at: e.at, r: .5, g: 1 }); jaws(x, y, z, P.c, 1.6, 700); later(330, () => { K.quake(.7, 400); flashKick(1.6); K.burst(x, y + .6, z, P.c2, 16, 1.2) });
      await hold(500); B.back(); await crown(e, v, P, p); free(eyes) }),
    /* Feeding Frenzy: drops of blood spiral in from the dark, the fins race */
    top: guard(async (e, v) => { const P = FA, p = await rise(e, v, P, { d: 15, ms: 1700, g: .7 }), [x, y, z] = p, tall = v?.tall || 2.4;
      pool(x, y, z, P.c, 1.7, 1700); fins(x, y, z, 1.7, 4, 1600, P.c2, 6); sfx('splash', { at: e.at, r: .6 });
      for (let i = 0; i < (R ? 2 : 9); i++) { const a = i / 9 * TAU; later(i * 40, () => comet([x + Math.cos(a) * 4, y + .3, z + Math.sin(a) * 4], [x, y + tall * .6, z], P.c2, 420, .8, .55)) }
      await hold(800); sfx('drink', { at: e.at, r: .6, g: 1 }); K.rays(x, y + 1, z, P.c2, 7, 600); await crown(e, v, P, p, { big: .8 }) }),
    /* Rain: Marked Tide: the mark first (a blood reticle and circling fins on the target), the race ult, then jaws from below */
    ult: guard(async (e, v) => { const tg = e.to ?? e.from, [p, ty, q] = xyz(tg);
      const ret = new T.Mesh(K.DISC, add(FA.c2, .95, tx().reticle)); ret.renderOrder = 5; LIVE.add(ret); sfx('arcane', { at: tg, r: .45, g: 1.1 });
      pool(p, ty, q, FA.c, 1.4, 2400); fins(p, ty, q, 1.5, 2, 2300, FA.c, 5);
      run(ret, 1500, (t, m) => { m.position.set(p, ty + .14, q); m.rotation.y = t * 4; m.scale.setScalar(2.6 - 1.4 * out3(Math.min(1, t * 2.5))); m.material.opacity = .95 * Math.min(1, t * 6, (1 - t) * 3) }).then(() => LIVE.delete(ret));
      later(2050, () => { jaws(p, ty, q, FA.c2, 1.4, 700); later(330, () => { sfx('fleshbig', { at: tg, r: .55, g: 1.4 }); K.burst(p, ty + .8, q, FA.c2, 22, 1.4); K.shock(p, ty, q, FA.c2, 1.8, 500); K.quake(.4, 300) }) });
      await base('flord', e, v) }),
  },
  f_oracle: {
    /* a great eye opens on the floor and lifts into the sky as a standing rune, droplets fall around the Lord */
    pick: guard(async (e, v) => { const P = FO, p = await rise(e, v, P, { d: 17, g: .8 }), [x, y, z] = p, tall = v?.tall || 2.4, r = v?.root.position, ry = r?.y;
      sfx('splash', { at: e.at, r: 1.2, g: .8 }); sfx('arcane', { at: e.at, r: .7, g: 1.1 }); column(x, y, z, '#7fe8ff', .9, 1.6, 1900, { geo: CONE, spin: 7, o: .8 });
      const eye = new T.Mesh(K.DISC, add(P.c, 0, em().f_oracle)); eye.renderOrder = 4; LIVE.add(eye); K.scene.add(eye);
      for (let i = 0; i < 4; i++) later(i * 220, () => K.shock(x, y, z, i % 2 ? P.c2 : P.c, 2 + i * .8, 900));
      motes(x, y, z, '#bff8ff', { n: 70, r: 3, h: 6, ms: 1900, down: 1, size: .22 });
      await K.tw(1300, t => { const k = out3(seg(t, 0, .4)), up = K.sEase(seg(t, .45, 1)); if (r) r.y = ry + .6 * k; eye.position.set(x, y + .15 + up * (tall + 2.4), z - up * .4); eye.rotation.set(-up * P2 * .82, 0, 0); eye.scale.setScalar(2.4 * k - .6 * up); eye.material.opacity = .9 * k });
      sfx('gong', { at: e.at, r: .8, g: .6 }); K.rays(x, y + tall + 2.4, z, P.c, 8, 800); flashKick(1.4);
      later(200, () => run(eye, 500, (t, m) => m.material.opacity = .9 * (1 - t)).then(() => LIVE.delete(eye)));
      await K.tw(260, t => { if (r) r.y = ry + .6 * (1 - K.sEase(t)) }); await crown(e, v, P, p) }),
    /* Undertow: a whirlpool opens wide under the Lord and drags glints inward */
    top: guard(async (e, v) => { const P = FO, p = await rise(e, v, P, { d: 17, ms: 1700 }), [x, y, z] = p;
      sfx('splashbig', { at: e.at, r: .45, g: 1 }); const w = new T.Mesh(K.DISC, add(P.c, .8, tx().swirl)); w.renderOrder = 3;
      run(w, 1600, (t, m) => { m.position.set(x, y + .1, z); m.rotation.y = -t * 7; m.scale.setScalar(5.4 * out3(Math.min(1, t * 3)) * (1 - .3 * t)); m.material.opacity = .8 * Math.min(1, (1 - t) * 3) });
      const n = R ? 14 : 70, pts = []; for (let i = 0; i < n; i++) pts.push([Math.random() * TAU, 3 + Math.random() * 3]);
      swarm(STAR, P.c2, n, 1400, (s, t, d) => { const [a0, r0] = pts[s.i], k = ease3(t), a = a0 + k * 5, rr = r0 * (1 - k) + .2; d.position.set(x + Math.cos(a) * rr, y + .3 + (1 - k) * .4, z + Math.sin(a) * rr); d.rotation.set(t * 9, a, 0) });
      await hold(1000); await crown(e, v, P, p, { big: .8 }) }),
    /* Rain: Monsoon: the race ult with the oracle's eye in the storm, healing drops on every ally, chains of water on soaked foes */
    ult: guard(async (e, v) => { const [x, y, z] = xyz(e.from), allies = pals(e, e.from, 99).slice(0, 8), foes = (e.hits || []).slice(0, 10);
      const eye = spr(em().f_oracle, FO.c, 0); eye.position.set(x, y + 6.8, z + 2.5); LIVE.add(eye);
      later(650, () => { K.scene.add(eye); K.tw(1800, t => { eye.material.opacity = Math.min(1, t * 4, (1 - t) * 3); eye.scale.setScalar(6 + t * 2) }).then(() => free(eye)) });
      later(1300, () => allies.forEach((u, i) => { const [a, h, b] = xyz(u.pos); later(i * 60, () => { comet([x, y + 7, z + 2], [a, h + 1, b], FO.c2, 380, .6, .6); later(380, () => heal(u, FO.c2)) }) }));
      later(1500, () => foes.forEach(([id, pos], i) => later(i * 50, () => { const [a, h, b] = xyz(pos); ring(a, h + 1.6, b, FO.c, .2, 700, P2); K.shock(a, h, b, FO.c, 1.2, 500); swarm(STAR, FO.c, 6, 800, (s, t, d) => { const k = ease3(t), aa = s.a + t * 6; d.position.set(a + Math.cos(aa) * .6 * (1 - k * .5), h + 2 - k * 1.8, b + Math.sin(aa) * .6 * (1 - k * .5)) }) })));
      await base('flord', e, v) }),
  },
});

/* =====================================================================================================
   FAIRIES
   ===================================================================================================== */
const YB = { c: '#39c96b', c2: '#e84a8a', dim: '#020e04' }, YM = { c: '#d8ecff', c2: '#6b3dfa', dim: '#08051a' }, YQ = { c: '#ffe37a', c2: '#ff8ad8', c3: '#7affd4', dim: '#120410' };
/* a thorned vine bursting from the floor and curling up beside a point */
const vine = (x, y, z, a, r, h, ms, c = '#2a6a20') => { const pts = []; for (let i = 0; i <= 8; i++) { const k = i / 8, aa = a + k * 1.6, rr = r * (1.4 - k * .9); pts.push(new T.Vector3(x + Math.cos(aa) * rr, y - .3 + h * Math.sin(k * P2) , z + Math.sin(aa) * rr)) }
  const cv = new T.CatmullRomCurve3(pts), g = new T.Group(), tube = new T.Mesh(tmp(new T.TubeGeometry(cv, 32, .07, 5)), ms0().bark), glow = new T.Mesh(tmp(new T.TubeGeometry(cv, 24, .15, 5)), add(YB.c, .5)); g.add(tube, glow); const nT = tube.geometry.index.count, nG = glow.geometry.index.count;
  const th = []; for (let i = 1; i < 7; i++) { const p = cv.getPoint(i / 7), m = new T.Mesh(ms0().thorn, add('#cfff9a', .9)); m.position.copy(p); m.rotation.set(Math.random() * 3, Math.random() * 3, 0); m.scale.setScalar(.01); m.k = i / 7; g.add(m); th.push(m) }
  const rose = spr(halo(), YB.c2, 0); rose.position.copy(cv.getPoint(1)); g.add(rose);
  return run(g, ms, t => { const k = out3(Math.min(1, t * 2.6)), f = 1 - ease3(seg(t, .82, 1)); tube.geometry.setDrawRange(0, Math.floor(nT * k / 3) * 3); glow.geometry.setDrawRange(0, Math.floor(nG * k / 3) * 3); glow.material.opacity = .5 * f; th.forEach(m => m.scale.setScalar(k > m.k ? f * 1.2 : .01)); rose.scale.setScalar(.9 * seg(t, .35, .5) * f); rose.material.opacity = seg(t, .35, .5) * f; g.scale.setScalar(1) }) };
const thorns = (x, y, z, n, r, ms, c = '#cfff9a', sz = 1) => swarm(ms0().thorn, c, n, ms, (s, t, d) => { const k = out3(seg(t, s.r * .2, s.r * .2 + .2)) * (1 - ease3(seg(t, .8, 1))), a = s.a, rr = r * (.85 + s.h * .3); d.position.set(x + Math.cos(a) * rr, y - .1, z + Math.sin(a) * rr); d.rotation.set(Math.sin(a) * .5, 0, -Math.cos(a) * .5); d.scale.set(sz * 2, sz * 2.6 * k + .01, sz * 2) }, { mat: ms0().spike });
/* a glowing mushroom ring */
const shrooms = (x, y, z, n, r, ms, c, r1 = r) => { const g = new T.Group(), L = []; const cm = new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(1.3), toneMapped: false, fog: false }), sm = new T.MeshBasicMaterial({ color: lin('#f4ead8'), fog: false }); for (let i = 0; i < n; i++) { const m = new T.Group(), a = i / n * TAU; m.add(new T.Mesh(ms0().stem, sm), new T.Mesh(ms0().cap, cm)); const h = spr(halo(), c, .35); h.position.y = .3; h.scale.setScalar(1.1); m.add(h); m.a = a; m.s = .8 + Math.random() * .5; g.add(m); L.push(m) }
  return run(g, ms, t => { const f = 1 - ease3(seg(t, .8, 1)); L.forEach((m, i) => { const k = out3(seg(t, i / n * .3, i / n * .3 + .25)), rr = r + (r1 - r) * K.sEase(t); m.position.set(x + Math.cos(m.a) * rr, y, z + Math.sin(m.a) * rr); m.scale.setScalar(m.s * k * f * 1.4 + .001) }) }) };
/* a gold crown that materialises over a head */
const crownMesh = (x, y, z, c, ms) => { const g = new T.Group(), b = new T.Mesh(U.TOR, add(c, .95)); b.rotation.x = P2; b.scale.setScalar(.38); g.add(b); for (let i = 0; i < 5; i++) { const m = new T.Mesh(ms0().thorn, add(i % 2 ? '#ffffff' : c, .95)), a = i / 5 * TAU; m.position.set(Math.cos(a) * .38, 0, Math.sin(a) * .38); m.scale.set(1.4, .8, 1.4); g.add(m) }
  return run(g, ms, t => { const k = out3(seg(t, 0, .3)), f = 1 - seg(t, .85, 1); g.position.set(x, y + .2 + .4 * (1 - k), z); g.rotation.y = t * 3; g.scale.setScalar(k * f + .001) }) };
/* a crescent blade orbiting a point */
const blades = (x, y, z, n, r, ms, c, sp = 6) => { const g = new T.Group(), L = []; for (let i = 0; i < n; i++) { const m = new T.Mesh(ms0().blade, add(c, .9)); m.a = i / n * TAU; g.add(m); L.push(m) }
  return run(g, ms, t => { const k = out3(seg(t, 0, .25)) * (1 - seg(t, .85, 1)); L.forEach(m => { const a = m.a + t * sp; m.position.set(x + Math.cos(a) * r, y, z + Math.sin(a) * r); m.rotation.set(-P2, 0, a + P2); m.scale.setScalar(.7 * k + .001) }) }) };
const moonSpr = (x, y, z, s, ms, o = 1) => { const m = spr(tx3().moon, '#dfe8ff', 0), h = spr(halo(), YM.c2, 0), g = new T.Group(); g.add(h, m); g.position.set(x, y, z); m.scale.setScalar(s); h.scale.setScalar(s * 2.4);
  return run(g, ms, t => { const k = Math.min(1, t * 4, (1 - t) * 3); m.material.opacity = o * k; h.material.opacity = .5 * o * k }) };

Object.assign(V3.ascFx, {
  y_briar: {
    /* vines burst from the floor and curl up round her, thorns sprout, roses open, she glows with sap-green light */
    pick: guard(async (e, v) => { const P = YB, p = await rise(e, v, P, { d: 15, g: .84 }), [x, y, z] = p, tall = v?.tall || 2.4, B = body(v);
      sfx('crumble', { at: e.at, r: .8, g: .9 }); K.quake(.3, 500);
      for (let i = 0; i < (R ? 3 : 6); i++) later(i * 90, () => vine(x, y, z, i / 6 * TAU, 1, tall * (.7 + (i % 3) * .2), 2200));
      thorns(x, y, z, 20, 1.6, 2000); motes(x, y, z, P.c, { n: 40, r: 1.6, h: 3, ms: 1800 });
      await hold(800); sfx('arcane', { at: e.at, r: 1.1, g: .9 }); await K.tw(300, t => B.set(1 + .06 * t, 1 + .08 * t));
      later(100, () => { for (let i = 0; i < (R ? 2 : 6); i++) { const a = i / 6 * TAU + .3; K.burst(x + Math.cos(a) * 1, y + tall * .8, z + Math.sin(a) * 1, P.c2, 6, .6) } sfx('coin', { at: e.at, r: 1.3, g: .7 }) });
      await hold(500); await crown(e, v, P, p); B.back() }),
    /* Thornwall: a ring of thorns erupts two tiles out, and a green pulse heals inward */
    top: guard(async (e, v) => { const P = YB, p = await rise(e, v, P, { d: 17, ms: 1700 }), [x, y, z] = p;
      sfx('crumble', { at: e.at, r: .7, g: 1.1 }); K.quake(.5, 400); thorns(x, y, z, 30, 3.4, 1500, '#cfff9a', 1.05); K.wall(x, y, z, P.c, 3.6, 1.2, 600);
      later(400, () => { K.shock(x, y, z, P.c, 3.4, 700); pals(e, e.at, 2).forEach(u => heal(u, P.c)) }); await hold(700); await crown(e, v, P, p, { big: .8 }) }),
    /* Fae Flight: Briar Fortress: she does not fly. Roots dig out to every side, a thorn cage grows round her and bites the foes beside her */
    ult: guard(async (e, v) => { const P = YB, [x, y, z] = xyz(e.from), tall = v?.tall || 2.4, B = body(v), adj = G.U.filter(u => u.o >= 0 && u.o !== owner(e) && dist(u.pos, e.from) === 1);
      if (v) v.act = 1; K.dim(P.dim, .66, 320); gradeTo(.82, 500); if (!bot()) await look(e.from, 15, 300); floorEm('y_briar', x, y, z, P.c, 2600, 3); sigil(x, y, z, P.c2, 2000, 3.4); sfx('ultrise', { g: 1.2 }); K.pillar(x, y, z, P.c, 10, 700); lightAt(P.c, x, y + 3, z); lightTo(6, 400);
      sfx('crumble', { at: e.from, r: .6, g: 1.2 }); await K.tw(320, t => B.set(1 + .08 * K.sEase(t), 1 - .1 * K.sEase(t)));
      /* roots: cracks of green light run to the six neighbours */
      cracks(x, y, z, P.c, 6, 2.2, 2200, 0); K.quake(.8, 700); sfx('boom', { at: e.from, r: .7, g: 1 });
      for (let i = 0; i < (R ? 4 : 8); i++) later(i * 50, () => vine(x, y, z, i / 8 * TAU, .9, tall * 1.05, 2000));
      /* the cage: a translucent bark dome studded with thorns */
      const dome = new T.Mesh(K.DOME, add(P.c, 0)), N = R ? 16 : 40, cage = new T.InstancedMesh(ms0().thorn, ms0().spike, N); cage.frustumCulled = false; const g = new T.Group(); g.add(dome, cage); g.position.set(x, y, z); LIVE.add(g);
      const D = Array.from({ length: N }, (_, i) => { const ph = Math.acos(1 - (i + .5) / N), th = i * 2.4; return [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)] }), up = new T.Vector3(0, 1, 0), nv = new T.Vector3(), rd = tall * .75;
      later(380, () => { sfx('arcane', { at: e.from, r: .9, g: 1.2 }); K.flash(P.c, .4, 400); flashKick(1.6); K.shock(x, y, z, P.c, 3, 600) });
      await run(g, 1500, t => { const k = out3(seg(t, .2, .55)); dome.scale.set(rd * k + .01, rd * 1.1 * k + .01, rd * k + .01); dome.material.opacity = .34 * k * (1 - seg(t, .85, 1)); D.forEach(([a, b, c], i) => { nv.set(a, b, c); dm.position.set(a * rd * k, b * rd * 1.1 * k, c * rd * k); dm.quaternion.setFromUnitVectors(up, nv); dm.scale.setScalar(Math.max(.01, k * 1.5 * (1 - seg(t, .85, 1)))); dm.updateMatrix(); cage.setMatrixAt(i, dm.matrix) }); cage.instanceMatrix.needsUpdate = true;
        if (t > .5 && !g.bit) { g.bit = 1; adj.forEach(u => { const [a, h, b] = xyz(u.pos); thorns(a, h, b, 9, .5, 900, '#cfff9a', 1.8); K.burst(a, h + .8, b, '#7a0806', 14, 1.2); K.pillar(a, h, b, P.c2, 5, 500); sfx('fleshbig', { at: u.pos, r: 1.1, g: .6 }) }); dm.quaternion.identity() } });
      LIVE.delete(g); dm.quaternion.identity(); cage.dispose?.();
      crest('y_briar', x, y + tall, z, P.c, 1100, 1.6); K.wall(x, y, z, '#cfff9a', 1.8, 2.4, 600); B.back(); finish(600); K.release(); await hold(400) }),
  },
  y_moon: {
    /* the night deepens, a crescent hangs over her, a moonbeam falls, a crescent blade wakes and cuts three silver arcs */
    pick: guard(async (e, v) => { const P = YM, p = await rise(e, v, P, { d: 15, g: .7 }), [x, y, z] = p, tall = v?.tall || 2.4;
      sfx('arcane', { at: e.at, r: 1.3, g: 1 }); moonSpr(x, y + tall + .7, z - 1, 2, 2300); const mb = new T.Mesh(CONE, add(P.c, 0, tx().rise)); run(mb, 2000, (t, m) => { m.position.set(x, y, z); m.scale.set(1.4, 12, 1.4); m.material.opacity = .4 * Math.min(1, t * 4, (1 - t) * 3) });
      blades(x, y + tall * .55, z, 1, 1.2, 1800, P.c, 7); motes(x, y, z, '#dfe8ff', { n: 40, r: 1.8, h: 4, ms: 1800, down: 1, size: .2 });
      await hold(1000); sfx('swingbig', { at: e.at, r: 1.3, g: 1 }); for (let i = 0; i < 3; i++) later(i * 110, () => { arc(x, y + tall * .5, z, i * 1.05 + .4, P.c, 2.2); sfx('steel', { at: e.at, r: 1.5 + i * .1, g: .5 }) });
      await hold(450); flashKick(1.5); await crown(e, v, P, p) }),
    /* Eclipse: a dark disc slides over the moon, leaving a burning corona, then silver light breaks */
    top: guard(async (e, v) => { const P = YM, p = await rise(e, v, P, { d: 15, ms: 1800, g: .66 }), [x, y, z] = p, tall = v?.tall || 2.4, hy = y + tall + .6;
      const g = new T.Group(), sun = spr(tx3().disc, '#eef2ff', 0), cor = spr(K.RINGT, P.c2, 0), dk = new T.Sprite(new T.SpriteMaterial({ map: tx3().disc, color: '#02030a', transparent: true, opacity: 0, depthWrite: false, fog: false })); dk.renderOrder = 6; sun.scale.setScalar(1.3); cor.scale.setScalar(2.3); dk.scale.setScalar(1.35); g.add(sun, cor, dk); g.position.set(x, hy, z - .9);
      sfx('arcane', { at: e.at, r: .6, g: 1 }); await run(g, 1300, t => { const k = Math.min(1, t * 4), cov = K.sEase(seg(t, .15, .7)), f = 1 - seg(t, .9, 1); sun.material.opacity = k * f; dk.material.opacity = k * f; dk.position.x = 1.8 * (1 - cov); cor.material.opacity = cov * f; cor.scale.setScalar(2.4 + cov * .8 + Math.sin(t * 30) * .05) });
      sfx('gong', { at: e.at, r: .9, g: .6 }); K.rays(x, hy - 1, z, P.c, 9, 700); await crown(e, v, P, p, { big: .9 }) }),
    /* Fae Flight: Moonstrike: the race ult under a crescent, two moon blades orbiting her as she takes off, a silver X cut */
    ult: guard(async (e, v) => { const [x, y, z] = xyz(e.from), tall = v?.tall || 2.4;
      later(350, () => moonSpr(x, y + tall + .9, z - 1.2, 2.4, 2000, .8));
      later(1100, () => blades(x, y + tall * .7, z, 2, 1.5, 1300, YM.c, 9));
      later(1700, () => { arc(x, y + tall * .7, z, .8, YM.c, 2.6); arc(x, y + tall * .7, z, -.8, YM.c, 2.6); sfx('steel', { at: e.from, r: 1.6, g: .6 }) });
      await base('ylord', e, v) }),
  },
  y_queen: {
    /* glowing mushrooms pop up in a ring, fireflies rise, a crown of light settles over her head */
    pick: guard(async (e, v) => { const P = YQ, p = await rise(e, v, P, { d: 15, g: .86 }), [x, y, z] = p, tall = v?.tall || 2.4;
      sfx('coin', { at: e.at, r: 1.6, g: .6 }); shrooms(x, y, z, 12, 1.4, 2300, P.c3); motes(x, y, z, P.c, { n: 60, r: 2, h: 3.4, ms: 2000, size: .24 });
      await hold(700); sfx('arcane', { at: e.at, r: 1.4, g: 1 }); crownMesh(x, y + tall + .1, z, P.c, 1700); K.pillar(x, y, z, P.c, 7, 800);
      await hold(800); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; K.burst(x + Math.cos(a) * 1.4, y + .4, z + Math.sin(a) * 1.4, P.c2, R ? 0 : 5, .6) } await crown(e, v, P, p) }),
    /* Fairy Ring: the ring spreads out over the neighbours and lights them */
    top: guard(async (e, v) => { const P = YQ, p = await rise(e, v, P, { d: 16, ms: 1700 }), [x, y, z] = p;
      sfx('coin', { at: e.at, r: 1.5, g: .7 }); shrooms(x, y, z, 12, 1, 1600, P.c3, 2.4); K.shock(x, y, z, P.c2, 3, 900);
      later(500, () => pals(e, e.at, 1).forEach(u => heal(u, P.c2))); await hold(800); await crown(e, v, P, p, { big: .8 }) }),
    /* Fae Flight: Sanctuary: a gold ribbon from the queen to the chosen ally, a mushroom ring round them, then the wings unfurl on them */
    ult: guard(async (e, v) => { const P = YQ, to = e.to ?? e.from, tu = G.U.find(u => u.pos === to), tv = (tu && V3.VU.get(tu.id)) || v, [x, y, z] = xyz(e.from), [p, ty, q] = xyz(to), tall = v?.tall || 2.4;
      if (to !== e.from) { if (v) v.act = 1; K.dim(P.dim, .6, 300); if (!bot()) await look([(x + p) / 2, (z + q) / 2], 16, 280); sfx('arcane', { at: e.from, r: 1.2, g: 1 }); crownMesh(x, y + tall + .1, z, P.c, 1200);
        await comet([x, y + tall, z], [p, ty + 1.2, q], P.c, 480, 2.4, 1.2); sfx('coin', { at: to, r: 1.5, g: .8 }); K.shock(p, ty, q, P.c2, 2, 500) }
      shrooms(p, ty, q, 10, 1.3, 2600, P.c3); later(1500, () => (e.hits || []).forEach(([id]) => { const u = G.U.find(w => w.id === id); if (u && dist(u.pos, to) <= 2) heal(u, P.c) }));
      await base('ylord', { ...e, from: to }, tv); if (tv && tv !== v) later(480, () => { M.pose(tv.g, {}); tv.act = 0 }) }),
  },
});
/* a crescent slash arc across a point */
function arc(x, y, z, a, c, s) { const m = new T.Mesh(ms0().blade, add(c, 1)); return run(m, 380, (t, o) => { o.position.set(x, y, z); o.rotation.set(-P2 + .5, a, t * 2.4 - 1.2); o.scale.setScalar(s * (.6 + .4 * out3(t))); o.material.opacity = 1 - t }) }
V3.ascFx.abortB = abortB;
}
}
