/* Ashen Reapers spectacle (RACE: reaper): the Lord's ultimate Death's Verdict (V3.ultX.rlord), the three Ascendancy paths
   (V3.ascFx.r_warden / r_headsman / r_ferry: pick, top, ult) and the Belfry knell (V3.reaperX.knell, fx 'r_knell').
   Death's Verdict in four beats: (1) a ghostly bronze bell forms over the target with a set of scales that tips down,
   (2) the bell is struck and pale green sound rings roll out over the 2-tile circle, (3) the shadow of a vast scythe sweeps
   the circle and cuts the red life-thread over every enemy it judged, (4) ash rises from the fallen as soul-fire.
   Built on V3.ultX.kit like ascfx-b.js: every piece is made through run() so it removes and disposes itself when its tween ends,
   shared meshes and materials are made once and marked keep, every wait goes through V3.wait / tw (bot turns run faster),
   reduced motion gets no flashes, no shake and few particles. */
{
const T = THREE, K = V3.kit, U = V3.ultX?.kit, R = K.reduce, P2 = Math.PI / 2, TAU = Math.PI * 2;
if (U) {
const { gradeTo, flashKick, lightAt, lightTo, look, finish, embers, column, ring, sigil, run, tmp, add, spr, canvas, xyz, later, keep, lin, out3, seg, cl } = U;
const sfx = (k, o) => V3.sfx(k, o), halo = () => M.halo, bot = () => V3.speed > 1, hold = ms => V3.wait(bot() ? ms * .45 : ms);
const C1 = '#5ce0b8', C2 = '#d8d3c5', BRZ = '#4e6b66', BLOOD = '#ff3a2a';
const unitAt = id => G.U.find(u => u.id === id);
/* world size of one tile, measured once on the board */
let TL = 0; const tile = () => TL ||= (() => { const [a, b] = K.X(K2(10, 10)), [c, d] = K.X(K2(11, 10)); return Math.hypot(a - c, b - d) || 1.7 })();
const K2 = (c, r) => r * W + c;

/* ---------- shared meshes (made once) ---------- */
let MS = null; const ms = () => MS ??= (() => {
  const prof = [[0, 1.05], [.1, 1.04], [.3, .98], [.42, .82], [.5, .5], [.58, .22], [.74, .04], [.8, 0], [.76, -.02]].map(([x, y]) => new T.Vector2(x, y));
  return {
    bell: new T.LatheGeometry(prof, 28),
    bellM: keep(new T.MeshStandardMaterial({ color: lin('#5f8a80'), roughness: .35, metalness: .85, transparent: true, opacity: .7, emissive: lin('#1f6a58'), emissiveIntensity: .8, side: T.DoubleSide, depthWrite: false })),
    shellM: keep(add(C1, .35, null, T.BackSide)),
    beam: new T.BoxGeometry(2.2, .07, .07), pan: new T.CylinderGeometry(.32, .2, .06, 16), cord: new T.CylinderGeometry(.01, .01, .6, 3).translate(0, -.3, 0),
    scythe: new T.RingGeometry(.5, 1, 48, 1, 0, 1.25).rotateX(-P2), edge: new T.RingGeometry(.97, 1.04, 48, 1, 0, 1.25).rotateX(-P2),
    shadowM: keep(new T.MeshBasicMaterial({ color: '#020304', transparent: true, opacity: .72, depthWrite: false, side: T.DoubleSide, fog: false })),
    thread: new T.CylinderGeometry(.018, .018, .7, 5).translate(0, .35, 0),
    blade: new T.BoxGeometry(1.6, 1.1, .06).translate(0, .55, 0), slab: new T.BoxGeometry(.7, 1.5, .5).translate(0, .75, 0),
    stoneM: keep(new T.MeshStandardMaterial({ color: lin('#3a3f45'), roughness: 1, flatShading: true, emissive: lin('#0e3a30'), emissiveIntensity: .4 })),
    steelM: keep(new T.MeshStandardMaterial({ color: lin('#9aa3a8'), roughness: .25, metalness: .95, emissive: lin('#3a0a06'), emissiveIntensity: .3 })),
  } })();

/* ---------- path emblems ---------- */
const glyph = draw => canvas(256, 256, q => { q.translate(128, 128); q.strokeStyle = q.fillStyle = '#fff'; q.shadowColor = '#fff'; q.shadowBlur = 10; q.lineWidth = 9; q.lineCap = q.lineJoin = 'round'; draw(q) });
const line = (q, pts, close) => { q.beginPath(); pts.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x, y)); if (close) q.closePath(); q.stroke() };
let EM = null; const em = () => EM ??= {
  /* a bell inside a pointed mausoleum arch */
  r_warden: glyph(q => { line(q, [[-80, 100], [-80, -30], [0, -105], [80, -30], [80, 100]]); line(q, [[-110, 100], [110, 100]]); q.beginPath(); q.moveTo(-38, 50); q.quadraticCurveTo(-36, -40, 0, -46); q.quadraticCurveTo(36, -40, 38, 50); q.closePath(); q.stroke(); q.beginPath(); q.arc(0, 62, 9, 0, 7); q.fill() }),
  /* a falling blade between two posts */
  r_headsman: glyph(q => { line(q, [[-80, 110], [-80, -100]]); line(q, [[80, 110], [80, -100]]); line(q, [[-100, -100], [100, -100]]); line(q, [[-66, -10], [66, -50], [66, 10], [-66, 40]], true); q.lineWidth = 6; line(q, [[-50, 90], [50, 90]]) }),
  /* a lantern hanging from a ferryman's pole over water */
  r_ferry: glyph(q => { line(q, [[-90, -100], [60, 40]]); line(q, [[40, 20], [40, 0]]); q.beginPath(); q.rect(18, 0, 44, 56); q.stroke(); q.beginPath(); q.arc(40, 28, 9, 0, 7); q.fill(); q.lineWidth = 6; for (const y of [86, 106]) { q.beginPath(); q.moveTo(-110, y); for (let x = -110; x <= 110; x += 20) q.quadraticCurveTo(x + 5, y - 10, x + 10, y); q.stroke() } }),
};
const floorEm = (path, x, y, z, c, ms0 = 2200, s = 2.6) => run(new T.Mesh(K.DISC, add(c, .9, em()[path])), ms0, (t, m) => { m.renderOrder = 3; m.position.set(x, y + .12, z); m.rotation.y = -t * .9; m.scale.setScalar(s * K.sEase(Math.min(1, t * 5))); m.material.opacity = .75 * Math.min(1, (1 - t) * 3) });
const crest = (path, x, y, z, c, ms0 = 1300, s = 1.6) => { const g = new T.Group(), h = spr(halo(), c, .9), m = spr(em()[path], '#ffffff', 1); m.material.color.copy(lin(c)).lerp(lin('#ffffff'), .45).multiplyScalar(1.7); g.add(h, m);
  return run(g, ms0, t => { const k = out3(Math.min(1, t * 3)); g.position.set(x, y + 1.3 * k, z); m.scale.setScalar(s * (.4 + .6 * k)); h.scale.setScalar(s * 2.4 * k); const o = Math.min(1, (1 - t) * 3); m.material.opacity = o; h.material.opacity = .7 * o }) };

/* ---------- pieces of the Verdict ---------- */
/* the ghost bell and its scales; s.k (0-1) fades it in, s.sw swings it, s.tip tips the scales */
const bell = (x, y, z, sc, life) => { const M3 = ms(), g = new T.Group(), b = new T.Mesh(M3.bell, M3.bellM.clone()), sh = new T.Mesh(M3.bell, M3.shellM), sk = new T.Group(), beam = new T.Mesh(M3.beam, add(C2, .9)), st = { k: 0, sw: 0, tip: 0, glow: 0 };
  sh.scale.setScalar(1.08); b.add(sh); const pv = new T.Group(); pv.add(b); b.position.y = -1.05; g.add(pv);
  sk.add(beam); for (const d of [-1, 1]) { const cd = new T.Mesh(M3.cord, add(C2, .7)), p = new T.Mesh(M3.pan, add(C1, .8)); cd.position.x = d * 1.05; p.position.set(d * 1.05, -.6, 0); sk.add(cd, p); sk[d < 0 ? 'L' : 'R'] = [cd, p] } sk.position.y = .9; g.add(sk);
  const h = spr(halo(), C1, .8); h.scale.setScalar(3); g.add(h);
  run(g, life, (t, o) => { o.position.set(x, y, z); o.scale.setScalar(sc * (.6 + .4 * out3(st.k))); pv.rotation.z = st.sw; sk.rotation.z = -.38 * st.tip; for (const d of ['L', 'R']) { const [cd, p] = sk[d], dx = d === 'L' ? -1.05 : 1.05; p.position.set(dx, -.6, 0); p.rotation.z = .38 * st.tip; cd.rotation.z = .38 * st.tip }
    b.material.opacity = .72 * st.k; sh.material.opacity = .35 * st.k * (1 + st.glow); beam.material.opacity = .9 * st.k; h.material.opacity = .5 * st.k * (1 + st.glow) }); return st };
/* the shadow of a scythe sweeping around the circle */
const sweep = (x, y, z, r, ms0 = 620) => { const M3 = ms(), g = new T.Group(), a = new T.Mesh(M3.scythe, M3.shadowM.clone()), e = new T.Mesh(M3.edge, add(C1, 1)); a.renderOrder = 4; e.renderOrder = 5; g.add(a, e);
  return run(g, ms0, (t, o) => { o.position.set(x, y + .14, z); o.rotation.y = -t * TAU * 1.15 - .4; o.scale.setScalar(r * (.85 + .15 * out3(Math.min(1, t * 4)))); const f = Math.min(1, t * 6, (1 - t) * 4); a.material.opacity = .72 * f; e.material.opacity = f }) };
/* the red life-thread over a judged unit snaps in two */
const snap = (x, y, z, cut, ms0 = 700) => { const M3 = ms(), g = new T.Group(), lo = new T.Mesh(M3.thread, add(BLOOD, 1)), hi = new T.Mesh(M3.thread, add(BLOOD, 1)); hi.position.y = .7; g.add(lo, hi);
  return run(g, ms0, (t, o) => { o.position.set(x, y, z); const k = seg(t, .35, 1); lo.position.y = -k * .25; hi.position.y = .7 + k * .5; hi.rotation.z = k * (cut ? 1.2 : .2); lo.material.opacity = hi.material.opacity = (t < .35 ? Math.min(1, t * 5) : 1 - k) * (cut || t < .4 ? 1 : .5) }) };
/* a frame like ultfx.js open(): dim, grade, frame the target, gather light at the Lord */
const opener = async (e, v, c, at, d) => { K.dim('#030807', .62, 420); gradeTo(.8, 600); if (!bot()) await look(at, d, 300); v.act = 1; const [x, y, z] = xyz(e.from);
  sigil(x, y, z, c, 1400); sfx('ultrise', { g: 1.2 }); K.pillar(x, y, z, c, 10, 700); for (let i = 0; i < 3; i++) later(i * 130, () => K.shock(x, y, z, c, 3 - i * .8, 320)); await V3.wait(380) };

/* Death's Verdict. P: a path's extra beats { c2, strike(ctx), after(ctx) } */
const verdict = async (e, v, P = {}) => {
  const [x, y, z] = xyz(e.from), [p, h, q] = xyz(e.to), r = tile() * 2.25, hits = e.hits.map(([id, k]) => ({ id, k, xyz: xyz(k), u: unitAt(id), b: KIND[(unitAt(id) || {}).k]?.b })), ctx = { e, v, p, h, q, r, hits };
  await opener(e, v, C1, e.to, 21); M.pose(v.g, { r: 2.4, l: 1.2, lean: -.2 }); lightAt(C1, p, h + 5, q); lightTo(9, 500);
  /* 1: the bell forms, the scales tip */
  const st = bell(p, h + 4.4, q, 1.35, bot() ? 2300 : 3600); sfx('arcane', { at: e.to, r: .5, g: 1.1 }); if (!R) embers(p, h, q, C1, 40, r * .8, 1100, 3);
  await K.tw(bot() ? 260 : 460, t => { st.k = t; st.tip = out3(t) * .4 }); await K.tw(bot() ? 160 : 300, t => { st.tip = .4 + .6 * out3(t) });
  /* 2: the strike: rings roll out over the circle */
  M.pose(v.g, { r: -.5, l: .4, lean: .45 }); sfx('gong', { at: e.to, r: .55, g: 1.5 }); sfx('ulthit', { at: e.to, g: 1.1 }); later(90, () => sfx('gong', { at: e.to, r: .42, g: 1 }));
  st.glow = 1; flashKick(1.6); K.flash(C1, .45, 360); K.quake(.6, 600);
  for (let i = 0; i < 3; i++) later(i * 110, () => { ring(p, h + .25, q, i ? C2 : C1, r * (1 - i * .15), 700); K.shock(p, h, q, C1, r * 1.1, 640) }); K.wall(p, h, q, C1, r, 1.4, 620); ring(p, h + 4.4, q, C1, 2.2, 600, 0);
  K.tw(900, t => { st.sw = Math.sin(t * 14) * .35 * (1 - t); st.glow = 1 - t });
  P.strike?.(ctx); await hold(260);
  /* 3: the scythe sweeps, life-threads snap */
  sfx('swingbig', { at: e.to, r: .55, g: 1.6 }); sweep(p, h, q, r, bot() ? 420 : 640);
  for (const o of hits) if (!o.b) { const [a, yy, c] = o.xyz, dead = !G.U.some(u => u.id === o.id), tall = V3.VU.get(o.id)?.tall || 1.8; snap(a, yy + tall + .2, c, dead, 760); later(120, () => { K.burst(a, yy + 1, c, dead ? BLOOD : C1, dead ? 18 : 8, 1); if (dead) sfx('steel', { at: o.k, r: .6, g: .7 }) }) }
  await hold(520);
  /* 4: ash rises from the fallen */
  for (const o of hits) if (!o.b && !G.U.some(u => u.id === o.id)) { const [a, yy, c] = o.xyz; embers(a, yy, c, C1, 26, .5, 1300, 3.2); column(a, yy, c, '#8fffe0', .4, 2.6, 900, { spin: 3, o: .6 }) }
  await P.after?.(ctx); K.tw(bot() ? 200 : 380, t => { st.k = 1 - t });
  await hold(380); finish(600); K.release(); M.pose(v.g, {}) };
V3.ultX.rlord = async (e, v) => verdict(e, v);

/* ---------- the Belfry knell (fx 'r_knell') ---------- */
V3.reaperX = { knell: async e => { const [x, y, z] = xyz(e.at); sfx('gong', { at: e.at, r: .62, g: 1.2 }); for (let i = 0; i < 3; i++) later(i * 140, () => { ring(x, y + 1.2, z, i % 2 ? C2 : C1, 1.4 + i * .8, 700); K.shock(x, y, z, C1, 1.6 + i * .7, 600) });
  K.pillar(x, y, z, C1, 7, 700); if (!R) embers(x, y + .6, z, C1, 30, .8, 1100, 3); await V3.wait(bot() ? 160 : 360) } };

/* ---------- Ascendancy: pick and top ---------- */
const PAL = { r_warden: { c: '#8fe0c8', c2: '#c9b88a', dim: '#04100c' }, r_headsman: { c: '#ff4a3a', c2: '#d8d3c5', dim: '#140404' }, r_ferry: { c: '#5ce0b8', c2: '#9ad8ff', dim: '#03100e' } };
/* the path look (ascskin-reaper.js): hidden at the start of the show, built and materialized on the crest flash */
const beat = (e, v, k) => { try { V3.ascSkin?.[e.path]?.beat?.(e, v, k) } catch (err) { console.error(err) } };
const ascend = async (e, v, top) => { beat(e, v, 'pre'); try { await ascend0(e, v, top) } finally { beat(e, v, 'end') } };
const ascend0 = async (e, v, top) => { const P = PAL[e.path], at = e.at ?? e.from; if (v) v.act = 1; K.dim(P.dim, .6, 360); gradeTo(.82, 500); if (!bot()) await look(at, 15, 300); const [x, y, z] = xyz(at), tall = v?.tall || 2.6;
  floorEm(e.path, x, y, z, P.c, top ? 1800 : 2400); sigil(x, y, z, P.c2, 1400, 3.6); sfx('ultrise', { g: 1.1 }); sfx('gong', { at, r: top ? .8 : .6, g: .8 }); lightAt(P.c, x, y + 3, z); lightTo(8, 400);
  column(x, y, z, P.c, .9, tall + 2, top ? 900 : 1300, { spin: 3, o: .7 }); if (!R) embers(x, y, z, P.c, 50, 1.2, 1400, 3.5);
  if (e.path === 'r_warden') for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; later(i * 70, () => run(new T.Mesh(ms().slab, ms().stoneM), 1500, (t, m) => { const k = out3(Math.min(1, t * 3)); m.position.set(x + Math.cos(a) * 1.6, y - 1.5 + 1.5 * k - Math.max(0, t - .7) * 4, z + Math.sin(a) * 1.6); m.rotation.y = -a; m.scale.setScalar(.6 + .2 * (i % 2)) })) }
  if (e.path === 'r_headsman') later(300, () => { const m = new T.Mesh(ms().blade, ms().steelM); run(m, 900, (t, o) => { o.position.set(x, y + tall + 3 - 3.2 * Math.min(1, (t / .4) ** 2), z - .6); o.rotation.set(0, 0, -.25); o.scale.setScalar(.8) }); later(360, () => { K.flash(BLOOD, .3, 260); sfx('steel', { at, r: .5, g: 1.2 }); K.burst(x, y + 1.2, z, BLOOD, 20, 1.2) }) });
  if (e.path === 'r_ferry') for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; later(i * 60, () => { const s = spr(halo(), C1, .9); run(s, 1500, (t, o) => { const k = t * TAU * .6 + a, rr = 1.6 - t * .8; o.position.set(x + Math.cos(k) * rr, y + .5 + t * (tall + 1), z + Math.sin(k) * rr); o.scale.setScalar(.6 * (1 - t * .5)); o.material.opacity = Math.min(1, (1 - t) * 3) }) }) }
  await hold(top ? 700 : 1000); crest(e.path, x, y + tall, z, P.c, bot() ? 800 : 1300, top ? 1.9 : 1.6); K.shock(x, y, z, P.c, top ? 3.2 : 2.6, 600); K.rays(x, y + 1, z, P.c2, top ? 7 : 5, 600); flashKick(top ? 1.5 : 1.3); K.flash(P.c, top ? .3 : .22, 360); sfx('ulthit', { at, g: .6, r: 1.2 }); beat(e, v, top ? 'top' : 'pick');
  await hold(500); finish(500); K.release(); if (v) v.act = 0 };

/* ---------- Ascendancy: the Verdict variants ---------- */
const strikeForts = ctx => { for (const o of ctx.hits) if (o.b) { const [a, yy, c] = o.xyz; later(80, () => { K.debris(a, yy + .5, c, 14, '#3a3f45', 5); K.wall(a, yy, c, '#c9b88a', 1.2, 2.4, 600); sfx('crumble', { at: o.k, g: 1.3, r: .8 }); K.quake(.7, 500) });
  run(new T.Mesh(ms().slab, ms().stoneM), 900, (t, m) => { m.position.set(a + .3, yy + 5 - 5 * Math.min(1, (t / .35) ** 2), c); m.rotation.set(.2, t, .1); m.scale.setScalar(1 - Math.max(0, t - .6) * 2.2) }) } };
const guillotine = ctx => { const { p, h, q, r } = ctx, m = new T.Mesh(ms().blade, ms().steelM); run(m, 1100, (t, o) => { o.position.set(p, h + 6 - 6 * Math.min(1, (t / .3) ** 2), q); o.rotation.set(0, .6, 0); o.scale.setScalar(1.7 - Math.max(0, t - .7) * 4) });
  later(320, () => { K.flash(BLOOD, .5, 300); flashKick(1.5); sfx('steel', { at: ctx.e.to, r: .45, g: 1.5 }); K.shock(p, h, q, BLOOD, r * .9, 500); K.burst(p, h + .6, q, BLOOD, 30, 1.6); K.debris(p, h, q, 8, '#2a0a06', 4) }) };
const rising = async ctx => { const { e, p, h, q, r } = ctx, me = (unitAt(e.u) || {}).o; for (const a of G.U.filter(u => u.o === me && !isB(u) && u.k !== 'lord' && u.sh && dist(u.pos, e.to) <= 2)) { const vv = V3.VU.get(a.id); if (!vv) continue; const rp = vv.root.position; run(new T.Mesh(K.DOME, K.glowM(C1, .35)), 900, (t, m) => { m.position.copy(rp); m.scale.setScalar(vv.tall * .65 * (.6 + .4 * out3(t))); m.material.opacity = .4 * (1 - t) }) }
  for (const u of G.U.filter(u => u.k === 'r_shade' && u.o === me && dist(u.pos, e.to) <= 4)) { const [a, yy, c] = xyz(u.pos); column(a, yy, c, '#8fffe0', .5, 3.2, 900, { spin: 4, o: .7 }); K.shock(a, yy, c, C1, 1.4, 500) }
  if (!R) embers(p, h, q, C1, 60, r, 1300, 4); sfx('arcane', { at: e.to, r: .7, g: .9 }); await hold(240) };
const guard = f => async (e, v) => { try { return await f(e, v || V3.VU.get(e.u)) } catch (err) { if (v) { v.act = 0; M.pose(v.g, {}) } V3.ultX.abort(); K.release(); throw err } };
const path = (strike, after) => ({ pick: guard((e, v) => ascend(e, v, 0)), top: guard((e, v) => ascend(e, v, 1)), ult: guard((e, v) => verdict(e, v, { strike, after })), abort: () => { V3.ultX.abort(); K.release() } });
V3.ascFx = Object.assign(V3.ascFx || {}, { r_warden: path(strikeForts), r_headsman: path(guillotine), r_ferry: path(null, rising) });
}
}
