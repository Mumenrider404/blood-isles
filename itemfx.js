/* Shop item spectacle (Patch 3.2). scene.js hands the item events to V3.itemX:
     fx gate (out, then in)   Blood Gate Scroll: a blood portal swallows the Lord, a ribbon of blood carries her to a second portal
     spawn (via rise)         the Lord climbs out of that portal, or out of the Phoenix embers
     mark                     Sky Raid called: a flare, red smoke, a reticle and the shadow of bombers passing over
     boom raid                Sky Raid lands: three bombers roar over and carpet the area
     fx phoenix               Phoenix Feather: a fire bird spirals down beside the Nexus and bursts into flame wings
     fx dawn                  Second Dawn: the night tears open, a sun rises behind the Lord, light sweeps the hall
     fx potion                Blood Potion: the vial shatters, blood spirals up around the Lord
     boom (no par, no fx)     Powder Keg: lit keg, fireball, smoke; the Fossil Reef wave (from === k) gets a water pulse
     roll k > 1               Cursed Die: purple flames and a sigil ride the extra die
   It builds on ultfx.js (V3.ultX.kit: the shared grade, light, camera and particle helpers). If ultfx.js is missing,
   V3.itemX is never set and scene.js keeps its old small bursts. Every effect can be aborted: V3.itemX.abort puts the
   grade, light, vignette, sky, a sunk Lord and any open portal back. Rules as in ultfx.js: meshes and textures that
   are reused are built once and marked keep; anything per use is disposed; every wait goes through V3.wait / tw so
   bot turns (V3.speed > 1) run faster; reduced motion gets no flashes, no shake and few particles. */
{
const T = THREE, K = V3.kit, U = V3.ultX?.kit, R = K.reduce, P2 = Math.PI / 2;
if (U) {
const { gradeTo, flashKick, lightAt, lightTo, look, finish, embers, comet, column, ring, sigil, run, tmp, add, spr, canvas, wrap, xyz, later, tx, keep, lin, out3, ease3, seg, cl, CYL } = U;
const sfx = (k, o) => V3.sfx(k, o), halo = () => M.halo, lerp = (a, b, t) => a + (b - a) * t;
/* additive sprite with free options */
const sprite = (map, c, o = 1, { depth = true, center } = {}) => { const s = new T.Sprite(new T.SpriteMaterial({ map, color: lin(c).multiplyScalar(1.5), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, depthTest: depth, toneMapped: false, fog: false })); if (center) s.center.set(...center); return s };
const LIVE = new Set(); /* portals and ribbons that may outlive a throw */
const free = g => { LIVE.delete(g); g.parent?.remove(g); g.traverse(o => { if (o.material && !o.material.userData.keep) o.material.dispose(); if (o.geometry?.userData.tmp) o.geometry.dispose() }) };
/* tiny geometry merge (positions, normals, optional vertex colour) so a prop is one draw call */
const merge = (parts, colour) => { let n = 0; const L = parts.map(([g, m, c]) => { const q = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(m); n += q.attributes.position.count; return [q, c] });
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = colour ? new Float32Array(n * 3) : null; let o = 0;
  for (const [q, c] of L) { P.set(q.attributes.position.array, o * 3); N.set(q.attributes.normal.array, o * 3); if (C) { const cc = lin(c || '#ffffff'); for (let i = 0; i < q.attributes.position.count; i++) C.set([cc.r, cc.g, cc.b], (o + i) * 3) } o += q.attributes.position.count; q.dispose() }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); if (C) g.setAttribute('color', new T.BufferAttribute(C, 3)); return g };
const mtx = (p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(...s));

/* ---------- state that can outlive one event: the open destination gate, a Lord waiting to rise, a sunk Lord ---------- */
let GP = null, SUNK = null, SKY = 0; const RISE = new Map();
const restoreSunk = () => { const s = SUNK; SUNK = null; if (!s || !V3.VU.has(s.v.id)) return; const r = s.v.root.position; r.y = s.y; s.v.root.scale.setScalar(s.s); s.v.g.visible = true; s.v.act = 0 };
const dropGate = () => { const g = GP; GP = null; if (!g) return; free(g.P); g.P.st.dispose(); if (g.rib) { free(g.rib); g.rib.st.dispose() } };
const dropRise = () => { for (const [, r] of RISE) r.bed && free(r.bed); RISE.clear() };
V3.itemX = {};
let RUNS = 0; const go = () => ++RUNS;
V3.itemX.abort = () => { restoreSunk(); dropGate(); dropRise(); for (const g of [...LIVE]) { free(g); g.st?.dispose() } V3.ultX.abort(); K.release(); if (SKY && G) { SKY = 0; V3.worldBlend?.(String(phaseOf(G.round)), 800) }
  /* tweens started before the throw may still land on the light or the grade: clear them again once they are done, unless a new item show began */
  const n = RUNS; setTimeout(() => { if (n === RUNS) V3.ultX.abort() }, 750) };

/* ---------- textures (made once) ---------- */
let TX2 = null; const tx2 = () => TX2 ??= {
  /* blood gate: three rings, a seven-point star and scratched glyphs between the outer rings */
  gate: (canvas(256, 256, q => { q.translate(128, 128); q.strokeStyle = '#fff'; q.shadowColor = '#fff'; q.shadowBlur = 7;
    for (const [r, w] of [[122, 6], [102, 2.5], [62, 3]]) { q.lineWidth = w; q.beginPath(); q.arc(0, 0, r, 0, 7); q.stroke() }
    q.lineWidth = 2.6; q.beginPath(); for (let i = 0; i <= 7; i++) { const a = i * 3 / 7 * 6.283 - P2; q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 100, Math.sin(a) * 100) } q.stroke();
    q.lineWidth = 2.2; let s = 7; const r1 = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    for (let i = 0; i < 20; i++) { q.save(); q.rotate(i / 20 * 6.283); q.beginPath(); q.moveTo(0, -106); q.lineTo(0, -118); for (let j = 0; j < 2; j++) { const yy = -108 - r1() * 8, d = r1() < .5 ? -1 : 1; q.moveTo(0, yy); q.lineTo(d * 5, yy - 4 - r1() * 3) } q.stroke(); q.restore() }
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 - P2; q.beginPath(); q.arc(Math.cos(a) * 62, Math.sin(a) * 62, 7, 0, 7); q.fillStyle = '#fff'; q.fill() } })),
  /* phoenix wing: white-gold at the root to red at the tips, streaked like feathers, ragged trailing edge */
  wing: (canvas(256, 128, (q, w, h) => { const g = q.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#fff6d0'); g.addColorStop(.25, '#ffc040'); g.addColorStop(.6, '#ff5a10'); g.addColorStop(1, 'rgba(200,20,0,0)'); q.fillStyle = g; q.fillRect(0, 0, w, h);
    q.globalCompositeOperation = 'destination-in'; const v = q.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,.95)'); v.addColorStop(.55, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,.25)'); q.fillStyle = v; q.fillRect(0, 0, w, h);
    q.globalCompositeOperation = 'lighter'; q.strokeStyle = 'rgba(255,240,200,.55)'; q.lineWidth = 2; for (let i = 0; i < 14; i++) { const y0 = 8 + i * 8.5; q.beginPath(); q.moveTo(0, h * .5); q.quadraticCurveTo(w * .4, y0, w * (.75 + (i % 3) * .08), y0 + 6); q.stroke() } })),
  /* a soft band for the light sweep */
  band: (canvas(16, 128, (q, w, h) => { const g = q.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.42, 'rgba(255,255,255,.35)'); g.addColorStop(.5, 'rgba(255,255,255,1)'); g.addColorStop(.58, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, w, h) })),
  /* propeller blur */
  prop: (canvas(64, 64, q => { const g = q.createRadialGradient(32, 32, 3, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,.1)'); g.addColorStop(.85, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64) })),
};

/* ---------- small shared pieces ---------- */
/* a stream of glowing points spiralling up (or down) around a point */
const spiral = (x, y, z, c, { n = 60, r0 = 1.2, r1 = .4, h = 3, ms = 900, turns = 2.4, up = 1, size = .32, strands = 3 } = {}) => { if (R) n = Math.min(n, 14);
  const g = tmp(new T.BufferGeometry()), p = new Float32Array(n * 3); g.setAttribute('position', new T.BufferAttribute(p, 3));
  const m = new T.Points(g, new T.PointsMaterial({ map: halo(), color: lin(c).multiplyScalar(2), size, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); m.frustumCulled = false;
  const ph = Array.from({ length: n }, (_, i) => [(i % strands) / strands * 6.283 + Math.random() * .3, Math.random() * .4, .85 + Math.random() * .3]);
  return run(m, ms, t => { for (let i = 0; i < n; i++) { const [a0, d, sp] = ph[i], qq = cl((t - d) / (1 - d)), k = up ? qq : 1 - qq, a = a0 + k * turns * 6.283 * sp, r = r0 + (r1 - r0) * k; p[i * 3] = x + Math.cos(a) * r; p[i * 3 + 1] = y + k * h; p[i * 3 + 2] = z + Math.sin(a) * r } g.attributes.position.needsUpdate = true; m.material.opacity = Math.min(1, (1 - t) * 3, t * 8) }) };
/* a fireball: three halo layers that swell and burn out */
const fireball = (x, y, z, s = 1, ms = 520) => { const g = new T.Group(), L = [['#ffffff', .9, .5], ['#ffb040', 1, .85], ['#ff3a0a', .8, 1.15]].map(([c, o, k]) => { const m = sprite(halo(), c, o); m.k = k; m.o = o; g.add(m); return m });
  return run(g, ms, t => { g.position.set(x, y + t * .8 * s, z); L.forEach((m, i) => { m.scale.setScalar(s * m.k * (1.2 + 3.4 * out3(Math.min(1, t * (2.4 - i * .5))))); m.material.opacity = m.o * Math.pow(1 - t, 1 + i * .4) }); L[2].material.color.copy(lin('#ff3a0a')).lerp(lin('#3a0a04'), t) }) };
/* frame a tile gently when it sits near the screen edge (V3.focus parks the Lord high, under the top bar) */
const ensure = (k, ms = 240) => { if (V3.freeCam || k === undefined) return; const [sx, sy] = V3.screen(k, 1.2); if (sx < innerWidth * .15 || sx > innerWidth * .85 || sy < innerHeight * .32 || sy > innerHeight * .78) return look(k, cl(K.view().d, 16, 24), ms) };
const smoke = (x, y, z, n = 6, s = 1, col = '#3a3432', ms = 1500) => { for (let i = 0; i < (R ? 0 : n); i++) later(i * 60, () => K.puff(x + (Math.random() - .5) * s, y + .3 + Math.random() * .5, z + (Math.random() - .5) * s, col, s * (.8 + Math.random() * .6), ms, 1.4)) };

/* =====================================================================================================
   BLOOD GATE SCROLL: a blood portal opens under the Lord, she sinks into it; a ribbon of blood arcs to the
   destination where a second portal opens; she climbs out of it (spawn) and it erupts shut (fx gate in)
   ===================================================================================================== */
const HOLE = new T.CircleGeometry(1, 40).rotateX(-P2);
const portal = () => { const g = new T.Group(), D = K.DISC, mk = (mt, y, ro = 4) => { const m = new T.Mesh(D, mt); m.position.y = y; m.renderOrder = ro; g.add(m); return m };
  g.hole = mk(new T.MeshBasicMaterial({ color: '#050000', transparent: true, opacity: .93, depthWrite: false }), .06, 3); g.hole.geometry = HOLE;
  g.swirl = mk(add('#b0001a', .95, tx().swirl), .07); g.glow = mk(add('#ff1a2a', .8, halo()), .08); g.rim = mk(add('#ff3040', 1, K.RINGT), .09); g.rune = mk(add('#ff6070', .95, tx2().gate), .1);
  const st = tx().streak.clone(); st.needsUpdate = true; g.st = st; g.wall = new T.Mesh(CYL, add('#ff1a30', .55, st)); g.add(g.wall); LIVE.add(g); return g };
const setPortal = (g, k, t) => { const s = Math.max(.001, k); g.hole.scale.setScalar(s * 1.3); g.swirl.scale.setScalar(s * 1.45); g.swirl.rotation.y = -t * 5; g.glow.scale.setScalar(s * 3); g.rim.scale.setScalar(s * 1.75); g.rune.scale.setScalar(s * 2.25); g.rune.rotation.y = t * 1.3;
  g.wall.scale.set(s * 1.3, s * (1 + .15 * Math.sin(t * 9)), s * 1.3); g.st.offset.set(t * .6, -t * 3) };
const closePortal = (g, ms = 360) => { const t0 = performance.now(); return K.tw(ms, t => setPortal(g, 1 - K.sEase(t), (performance.now() - t0) / 1000 + 3)).then(() => { free(g); g.st.dispose() }) };
const ribbon = (a, b) => { const H = 2.5 + Math.hypot(b[0] - a[0], b[2] - a[2]) * .22, cv = new T.QuadraticBezierCurve3(new T.Vector3(...a), new T.Vector3((a[0] + b[0]) / 2, Math.max(a[1], b[1]) + H * 2, (a[2] + b[2]) / 2), new T.Vector3(...b));
  const g = new T.Group(), st = tx().streak.clone(); st.needsUpdate = true; st.repeat.set(14, 1); const core = new T.Mesh(tmp(new T.TubeGeometry(cv, 64, .09, 6)), add('#ff2a3a', 1, st)), glow = new T.Mesh(tmp(new T.TubeGeometry(cv, 32, .26, 6)), add('#ff0a1a', .28));
  g.add(glow, core); g.st = st; g.H = H; g.cv = cv; const nC = core.geometry.index.count, nG = glow.geometry.index.count;
  g.k = k => { core.geometry.setDrawRange(0, Math.floor(nC * k / 6) * 6); glow.geometry.setDrawRange(0, Math.floor(nG * k / 6) * 6) }; g.k(0); LIVE.add(g); return g };
const gateOut = async (e, v) => {
  go(); dropGate(); restoreSunk(); const c = '#ff2236', [x, y, z] = xyz(e.at), [p, ty, q] = xyz(e.to), tall = v?.tall || 2.4;
  K.dim('#1a0004', .7, 420); gradeTo(.78, 500); await look(e.at, 14, 320);
  sfx('arcane', { at: e.at, r: .5, g: 1.3 }); sfx('fire', { at: e.at, r: .45, g: .9 }); sfx('baron_call', { at: e.at, r: .55, g: .45 });
  const A = portal(); A.position.set(x, y, z); setPortal(A, 0, 0); K.scene.add(A); lightAt(c, x, y + .8, z); lightTo(9, 300);
  if (v) { v.act = 1; M.pose(v.g, { r: 1.5, l: 1.5, lean: -.2, glow: 2.2 }) }
  sigil(x, y, z, '#ff5a6a', 1300, 2.9, tx2().gate); spiral(x, y + .1, z, '#ff3a4a', { n: 70, r0: 1.6, r1: .45, h: tall + .8, ms: 1000, turns: 2.2 });
  await K.tw(320, t => setPortal(A, out3(t), t * .32));
  /* she sinks into the blood */
  sfx('splashbig', { at: e.at, r: .5, g: .9 }); sfx('crumble', { at: e.at, r: .6, g: .6 });
  column(x, y, z, c, 1.05, 6, 700, { spin: 7, o: .8 }); K.pillar(x, y, z, '#ff4050', 8, 600);
  const r = v?.root.position, y0 = r?.y ?? y, s0 = v?.root.scale.x ?? 1, ry0 = v?.g.rotation.y ?? 0, dep = tall + .6;
  if (v) SUNK = { v, y: y0, s: s0 };
  await K.tw(460, t => { setPortal(A, 1, .32 + t * .46); if (!v) return; const k = t * t; r.y = y0 - dep * k; v.g.rotation.y = ry0 + k * 6; v.root.scale.set(s0 * (1 - .35 * k), s0 * (1 + .1 * k), s0 * (1 - .35 * k)) });
  if (v) { v.g.visible = false; v.g.rotation.y = ry0; M.pose(v.g, {}) }
  K.flash('#ff1a2a', .4, 320); flashKick(1.5); K.shock(x, y, z, c, 2.4, 520); K.rays(x, y, z, c, 6, 600); K.burst(x, y + .5, z, '#a00010', 26, 1.4); sfx('ulthit', { at: e.at, g: .5, r: 1.3 });
  /* the blood ribbon carries her to the far gate; the camera follows */
  const B = portal(); B.position.set(p, ty, q); setPortal(B, 0, 0); K.scene.add(B);
  const rib = ribbon([x, y + .9, z], [p, ty + .9, q]); K.scene.add(rib); closePortal(A, 340);
  sfx('fire', { r: .7, g: .8 }); comet([x, y + .9, z], [p, ty + .9, q], '#ff3040', 460, rib.H, 1.3);
  await Promise.all([look(e.to, 14, 460), K.tw(460, t => { rib.k(Math.min(1, t * 1.15)); const pt = rib.cv.getPoint(K.sEase(t)); lightAt(c, pt.x, pt.y, pt.z) })]);
  sfx('arcane', { at: e.to, r: .62, g: 1 }); sfx('splash', { at: e.to, r: .6, g: .8 }); K.shock(p, ty, q, c, 2, 420); lightAt(c, p, ty + .8, q);
  const t1 = performance.now(); await K.tw(300, t => { setPortal(B, out3(t), t * .3); rib.st.offset.x = -(performance.now() - t1) / 400 });
  GP = { u: e.u, P: B, rib, t0: performance.now(), at: e.to } };
/* spawn: she climbs out of the open gate */
const gateRise = async n => { SUNK = null; const c = '#ff2236', r = n.root.position, y1 = r.y, dep = n.tall + .6, ry = n.g.rotation.y, s0 = n.root.scale.x || 1; n.root.scale.setScalar(1); r.y = y1 - dep; n.act = 1; M.pose(n.g, { r: 1.8, l: 1.8, lean: -.25, glow: 2.4 });
  sfx('splashbig', { at: n.u.pos, r: .7, g: .8 }); sfx('arcane', { at: n.u.pos, r: .8, g: .7 });
  column(r.x, y1, r.z, c, 1, 6, 650, { spin: -7, o: .8 }); K.pillar(r.x, y1, r.z, '#ff5060', 7, 600); spiral(r.x, y1 + .1, r.z, '#ff4a5a', { n: 60, r0: .5, r1: 1.5, h: n.tall + 1, ms: 800, turns: 2 });
  await K.tw(460, t => { const k = out3(t); r.y = y1 - dep * (1 - k); n.g.rotation.y = ry - (1 - k) * 5; if (GP) setPortal(GP.P, 1, (performance.now() - GP.t0) / 1000 + 1) });
  r.y = y1; n.g.rotation.y = ry; later(520, () => { M.pose(n.g, {}); n.act = 0 }) };
const gateIn = async e => { go(); const c = '#ff2236', [p, ty, q] = xyz(e.at), G0 = GP; GP = null; SUNK = null;
  let P = G0?.P; if (!P) { P = portal(); P.position.set(p, ty, q); K.scene.add(P); await K.tw(220, t => setPortal(P, out3(t), t)) }
  sfx('boom', { at: e.at, r: .8, g: .6 }); sfx('ulthit', { at: e.at, g: .7, r: 1.15 });
  K.flash('#ff2a3a', .5, 380); flashKick(1.7); K.quake(.4, 320); lightTo(14, 60);
  K.shock(p, ty, q, c, 3, 560); K.shock(p, ty, q, '#3a0004', 4.2, 800); K.wall(p, ty, q, '#ff6070', 2.2, 2, 480); K.rays(p, ty, q, c, 8, 700); K.burst(p, ty + .6, q, '#b0101c', 30, 1.6); embers(p, ty, q, '#ff4050', 60, 1.6, 1100, 3);
  closePortal(P, 380); if (G0?.rib) { const rb = G0.rib; K.tw(380, t => { rb.children.forEach(m => m.material.opacity *= .86) }).then(() => { free(rb); rb.st.dispose() }) }
  finish(600); K.release(); await V3.wait(360) };
V3.itemX.gate = (e, v) => e.out ? gateOut(e, v) : gateIn(e);

/* =====================================================================================================
   SKY RAID: the call (mark) and the landing (boom raid)
   ===================================================================================================== */
let BMB = null; const bomber = () => { if (BMB) return BMB;
  const body = merge([[new T.CylinderGeometry(.28, .2, 3.4, 10).rotateX(P2), mtx(), '#4a4e57'], [new T.SphereGeometry(.28, 10, 8), mtx([0, 0, 1.68], [0, 0, 0], [1, 1, 1.6]), '#4a4e57'], [new T.ConeGeometry(.2, .9, 10).rotateX(-P2), mtx([0, 0, -2.15]), '#4a4e57'],
    [new T.CylinderGeometry(.29, .29, .3, 10).rotateX(P2), mtx([0, 0, -1.1]), '#8a1210'], [new T.CylinderGeometry(.3, .3, .16, 10).rotateX(P2), mtx([0, 0, 1.15]), '#8a1210'],
    [new T.BoxGeometry(5.8, .07, .85), mtx([0, -.02, .25]), '#2a2c32'], [new T.BoxGeometry(.5, .08, .86), mtx([2.62, -.02, .25]), '#8a1210'], [new T.BoxGeometry(.5, .08, .86), mtx([-2.62, -.02, .25]), '#8a1210'],
    [new T.BoxGeometry(1.9, .05, .5), mtx([0, .06, -1.9]), '#2a2c32'], [new T.BoxGeometry(.05, .8, .62), mtx([0, .42, -1.86], [-.25, 0, 0]), '#8a1210'],
    ...[-1.9, -1, 1, 1.9].map(xx => [new T.CylinderGeometry(.13, .15, .8, 8).rotateX(P2), mtx([xx, -.08, .55]), '#1c1d22'])], true);
  const glow = merge([[new T.SphereGeometry(.17, 8, 6), mtx([0, .18, 1.3], [0, 0, 0], [1, .8, 1.6]), '#ffd27a'], [new T.SphereGeometry(.07, 6, 4), mtx([-2.9, -.02, .25]), '#ff2a1a'], [new T.SphereGeometry(.07, 6, 4), mtx([2.9, -.02, .25]), '#3aff6a'],
    ...[-1.9, -1, 1, 1.9].map(xx => [new T.SphereGeometry(.09, 6, 4), mtx([xx, -.08, .12]), '#ff8a2a'])], true);
  const props = merge([-1.9, -1, 1, 1.9].map(xx => [new T.CircleGeometry(.36, 18), mtx([xx, -.08, .97])]));
  const mB = keep(new T.MeshStandardMaterial({ vertexColors: true, metalness: .4, roughness: .45, envMapIntensity: .3 })), mG = keep(new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })), mP = keep(new T.MeshBasicMaterial({ map: tx2().prop, transparent: true, opacity: .55, depthWrite: false, side: T.DoubleSide }));
  const g = new T.Group(), b = new T.Mesh(body, mB); b.castShadow = true; g.add(b, new T.Mesh(glow, mG), new T.Mesh(props, mP));
  /* hot exhaust behind each engine, so they read from far above */
  const ex = keep(new T.SpriteMaterial({ map: halo(), color: lin('#ff8a2a').multiplyScalar(1.8), transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); for (const xx of [-1.9, -1, 1, 1.9]) { const s2 = new T.Sprite(ex); s2.position.set(xx, -.08, -.05); s2.scale.setScalar(.7); g.add(s2) }
  const bombG = merge([[new T.CylinderGeometry(.1, .1, .42, 8), mtx()], [new T.ConeGeometry(.1, .22, 8).rotateX(Math.PI), mtx([0, -.32, 0])], [new T.BoxGeometry(.3, .14, .02), mtx([0, .26, 0])], [new T.BoxGeometry(.02, .14, .3), mtx([0, .26, 0])]]);
  const bombM = keep(new T.MeshStandardMaterial({ color: '#0e0c0b', metalness: .3, roughness: .5, envMapIntensity: .2 }));
  /* the bombers' shadow, for the call: a flat silhouette seen from above */
  const sh = new T.Shape(); [[0, 2.2], [.3, 1.4], [.3, .7], [2.9, .5], [2.9, .1], [.3, -.05], [.22, -1.6], [.95, -1.8], [.95, -2.05], [0, -2.2], [-.95, -2.05], [-.95, -1.8], [-.22, -1.6], [-.3, -.05], [-2.9, .1], [-2.9, .5], [-.3, .7], [-.3, 1.4]].forEach(([a, b2], i) => i ? sh.lineTo(a, b2) : sh.moveTo(a, b2));
  const shadowG = new T.ShapeGeometry(sh).rotateX(P2), shadowM = keep(new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .5, depthWrite: false, side: T.DoubleSide }));
  return BMB = { g, bombG, bombM, shadowG, shadowM } };
const FORM = [[0, 0, 0], [-3.6, .5, -4.4], [-3.6, -.4, 4.4]];
V3.itemX.mark = async e => { go();
  const [x, y, z] = xyz(e.k), c = '#ff5a1a', V = K.view();
  await look(e.k, cl(V.d, 19, 24), 320);
  sfx('pistol', { at: e.k, r: .55, g: .7 }); sfx('fire', { at: e.k, r: 1.7, g: .7 });
  /* the flare climbs with a smoke trail and bursts red over the target */
  const fl = new T.Group(), fh = sprite(halo(), '#fff0e0', 1), fc = sprite(halo(), '#ff3a1a', .9); fh.scale.setScalar(.7); fc.scale.setScalar(1.8); fl.add(fc, fh); K.scene.add(fl); let n = 0;
  lightAt('#ff3a1a', x, y + 2, z); lightTo(6, 300);
  await K.tw(420, t => { const k = out3(t); fl.position.set(x + Math.sin(t * 5) * .15, y + .4 + 6 * k, z); lightAt('#ff3a1a', x, fl.position.y, z); if (++n % 2 === 0) { K.puff(fl.position.x, fl.position.y - .3, fl.position.z, '#9a8a86', .35, 900, .6); K.burst(fl.position.x, fl.position.y, fl.position.z, '#ffc080', 1, .25) } });
  K.rays(x, y + 5.4, z, '#ff6a3a', 6, 600); K.burst(x, y + 6.4, z, '#ff5030', 30, 1.2); sfx('boom', { at: e.k, r: 1.6, g: .35 });
  run(fl, 1500, t => { fl.position.set(x + Math.sin(t * 3) * .4, y + 6.4 - 2.4 * t, z); fh.scale.setScalar(.7 + Math.random() * .25); fc.scale.setScalar(2.2 + Math.random() * .8); fc.material.opacity = .9 * (1 - t * t); fh.material.opacity = 1 - t * t; lightAt('#ff3a1a', fl.position.x, fl.position.y, fl.position.z) }).then(() => lightTo(0, 300));
  /* red smoke rolls up from the target, the reticle snaps onto the area */
  const RR = 3.9; for (let i = 0; i < (R ? 0 : 14); i++) later(i * 55, () => { const a = i * 2.4, d = i ? .4 + (i % 4) * .45 : 0; K.puff(x + Math.cos(a) * d, y + .3, z + Math.sin(a) * d, i % 2 ? '#ff4a2a' : '#d8281a', 1.5 + (i % 3) * .3, 1900, 1.7) });
  run(new T.Mesh(K.DISC, add(c, .95, tx().reticle)), 900, (t, m) => { m.position.set(x, y + .14, z); m.rotation.y = (1 - out3(t)) * 2; m.scale.setScalar(RR * (2.4 - 1.4 * out3(Math.min(1, t * 2.2)))); m.material.opacity = .95 * Math.min(1, t * 6) * (1 - seg(t, .6, 1)) });
  K.shock(x, y, z, c, RR, 640); sfx('steel', { at: e.k, r: 1.6, g: .35, d: .15 });
  /* far off, the engines drone and the bombers' shadow sweeps over the mark */
  sfx('ultrise', { r: .32, g: .55 }); sfx('wing', { at: e.k, r: .35, g: .7, d: .2 });
  const B = bomber(), S = new T.Group(); FORM.forEach(([a, , b2]) => { const m = new T.Mesh(B.shadowG, B.shadowM); m.position.set(b2, 0, a); S.add(m) }); S.scale.setScalar(1.15); S.rotation.y = P2 + .3; S.children.forEach(m => m.renderOrder = 3);
  await run(S, 900, t => { const k = -16 + 32 * t; S.position.set(x + Math.cos(.3) * k, y + .16, z - Math.sin(.3) * k) }) };

V3.itemX.raid = async e => { go();
  const [x, y, z] = xyz(e.k), V = K.view();
  await Promise.all([look(e.k, cl(Math.max(V.d, 24), 24, 30), 380), K.dim('#1a0800', .55, 380), gradeTo(.85, 400)]);
  sfx('ultrise', { r: .3, g: 1.1 }); sfx('wing', { r: .28, g: 1.2 }); for (let i = 0; i < 4; i++) sfx('boom', { r: .22, g: .35, d: .25 + i * .3 });
  const B = bomber(), dir = new T.Vector3(1, 0, -.32).normalize(), yaw = Math.atan2(dir.x, dir.z), H = y + 6.8, D = 1500;
  const planes = FORM.map(() => { const p = B.g.clone(); p.rotation.order = 'YXZ'; p.scale.setScalar(.95); K.scene.add(p); return p });
  /* the carpet: impact points in the radius-2 area, walked along the flight line */
  const N = R ? 6 : 15, pts = [[x, z]]; while (pts.length < N) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * 3.6; pts.push([x + Math.cos(a) * d, z + Math.sin(a) * d]) }
  const bombs = pts.map(([a, b2], i) => ({ a, b: b2, al: (a - x) * dir.x + (b2 - z) * dir.z, i, rel: -1, m: null })).sort((p, q) => p.al - q.al);
  const pos = (i, s) => { const [a, h, b2] = FORM[i]; return [x + dir.x * (s + a) + dir.z * b2, H + h, z + dir.z * (s + a) - dir.x * b2] };
  const up = new T.Vector3(0, -1, 0), vv = new T.Vector3(); let hits = 0, nn = 0;
  const hit = (bb) => { const by = K.yOf(e.k); fireball(bb.a, by, bb.b, 1.1, 560); K.shock(bb.a, by, bb.b, '#ff7a1a', 1.7, 440); K.burst(bb.a, by + .4, bb.b, '#ffb040', 8, 1.4); smoke(bb.a, by, bb.b, 2, 1.2, '#3a3330', 1500); if (bb.i % 3 === 0) K.debris(bb.a, by, bb.b, 4, '#4a3a2a', 4);
    sfx('boom', { r: .7 + Math.random() * .45, g: .75 }); K.quake(.4, 220); flashKick(1.3); lightAt('#ff7a2a', bb.a, by + 1.5, bb.b); K.light.intensity = 16; hits++ };
  const land = bb => { if (bb.m) { K.scene.remove(bb.m); bb.m = null } if (bb.rel !== -2) { bb.rel = -2; hit(bb) } };
  try {
    await K.tw(D, t => { const s = -18 + 40 * t;
      planes.forEach((p, i) => { const [a, h, b2] = pos(i, s); p.position.set(a, h + Math.sin(t * 9 + i) * .12, b2); p.rotation.set(Math.sin(t * 7 + i) * .03, yaw, Math.sin(t * 5 + i * 2) * .06) });
      for (const bb of bombs) { if (bb.rel === -1 && s >= bb.al - 4) { const [a, h, b2] = pos(bb.i % 3, s); bb.rel = t; bb.s0 = [a, h - .3, b2]; bb.m = new T.Mesh(B.bombG, B.bombM); bb.m.castShadow = true; K.scene.add(bb.m); if (bb.i % 4 === 0) sfx('fire', { r: 1.9, g: .25 }) }
        if (bb.rel >= 0 && bb.m) { const k = (t - bb.rel) / .3, by = K.yOf(e.k); if (k >= 1) land(bb); else { const [a, h, b2] = bb.s0, px = lerp(a, bb.a, k), pz = lerp(b2, bb.b, k), py = h + (by - h) * k * k; vv.set(px - bb.m.position.x, py - bb.m.position.y, pz - bb.m.position.z); bb.m.position.set(px, py, pz); if (vv.lengthSq() > 1e-6) bb.m.quaternion.setFromUnitVectors(up, vv.normalize()) } } }
      if (++nn % 3 === 0 && K.light.intensity > 0) K.light.intensity *= .7 });
    bombs.forEach(land);
  } finally { planes.forEach(p => K.scene.remove(p)); bombs.forEach(bb => bb.m && K.scene.remove(bb.m)) }
  /* the last bombs land together: the whole area goes up */
  sfx('ulthit', { at: e.k, g: 1 }); sfx('boom', { at: e.k, r: .5, g: 1.4 }); sfx('crumble', { at: e.k, g: 1 });
  K.flash('#ff8a2a', .5, 480); flashKick(1.6); K.quake(1.1, 800); lightAt('#ff6a1a', x, y + 2, z); K.light.intensity = 20; lightTo(0, 900);
  K.shock(x, y, z, '#ff5a1a', 6, 820); K.shock(x, y, z, '#ffd080', 4, 600); K.wall(x, y, z, '#ffb050', 4.6, 2.2, 620); K.rays(x, y, z, '#ffb050', 12, 820); fireball(x, y, z, 2.4, 900);
  column(x, y, z, '#ff6a14', 2.2, 7, 800, { spin: 6, o: .7 }); embers(x, y, z, '#ff8a3a', 80, 3.6, 1600, 4); smoke(x, y, z, 10, 3.4, '#2a2422', 2200);
  /* fires keep licking the craters for a moment */
  if (!R) { const F = new T.Group(); for (let i = 0; i < 7; i++) { const a = Math.random() * 6.283, d = Math.random() * 3.2, f = sprite(halo(), i % 2 ? '#ff7a1a' : '#ffb040', .9); f.position.set(x + Math.cos(a) * d, K.yOf(e.k) + .4, z + Math.sin(a) * d); f.ph = Math.random() * 9; F.add(f) }
    run(F, 1800, t => F.children.forEach(f => { f.scale.set(.9 + Math.sin(t * 40 + f.ph) * .25, 1.3 + Math.sin(t * 33 + f.ph) * .4, 1); f.material.opacity = .9 * (1 - t) })) }
  await V3.wait(380); finish(700); K.release() };

/* =====================================================================================================
   PHOENIX FEATHER: a fire bird spirals down beside the Nexus, bursts into giant flame wings, and the Lord
   rises from the embers (spawn)
   ===================================================================================================== */
let WG = null; const wingGeo = () => { if (WG) return WG; const s = new T.Shape(); [[0, .35], [1.1, .6], [2.2, .55], [3.2, .2], [2.95, -.05], [2.75, -.2], [2.45, -.12], [2.25, -.4], [1.95, -.3], [1.7, -.58], [1.35, -.42], [1.05, -.66], [.7, -.5], [0, -.3]].forEach(([a, b], i) => i ? s.lineTo(a, b) : s.moveTo(a, b));
  const r = new T.ShapeGeometry(s); const uv = r.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 3.2, (uv.getY(i) + .7) / 1.35); r.rotateX(P2); const l = r.clone().scale(-1, 1, 1); return WG = { r, l } };
const fireWings = (c = '#ffb040') => { const W = wingGeo(), g = new T.Group(), m = add(c, 1, tx2().wing); g.R = new T.Mesh(W.r, m); g.L = new T.Mesh(W.l, m); g.add(g.R, g.L); g.flap = f => { g.R.rotation.z = f; g.L.rotation.z = -f }; return g };
V3.itemX.phoenix = async e => { go();
  dropRise(); const [x, y, z] = xyz(e.at), c = '#ff7a1a';
  K.dim('#1c0600', .7, 420); gradeTo(.72, 500); await look(e.at, 17, 380);
  sfx('ultrise', { g: 1.1, r: .9 }); sfx('fire', { at: e.at, r: .55, g: 1.3 }); sfx('wing', { at: e.at, r: .6, g: 1.3 });
  /* the bird: flame wings, a white-hot head and a tail of fire left behind it */
  const bird = new T.Group(), wings = fireWings(), head = sprite(halo(), '#fff4d0', 1), body = sprite(halo(), '#ff9a2a', .95); head.scale.setScalar(1); body.scale.setScalar(2.2); head.position.z = .6; wings.scale.setScalar(.95); bird.add(body, head, wings); K.scene.add(bird);
  const NT = R ? 4 : 18, tail = Array.from({ length: NT }, (_, i) => { const s = sprite(halo(), i < NT / 3 ? '#ffd27a' : i < NT * .7 ? '#ff7a1a' : '#c0200a', 1 - i / NT); K.scene.add(s); return s }), hist = [];
  lightAt(c, x, y + 10, z); lightTo(10, 400); sigil(x, y, z, '#ffb040', 1800, 3, tx().rune);
  const at = t => { const q = 1 - Math.pow(1 - t, 1.6), rr = 6.5 * (1 - q), a = 1.2 + q * 2.4 * Math.PI, h = y + 1.4 + 8.5 * Math.pow(1 - q, 1.3); return new T.Vector3(x + Math.cos(a) * rr, h, z + Math.sin(a) * rr * .8) };
  let fr = 0;
  try {
    await K.tw(1150, t => { const p = at(t), nx = at(Math.min(1, t + .02)); bird.position.copy(p); if (nx.distanceToSquared(p) > 1e-6) bird.lookAt(nx); wings.flap(Math.sin(t * 34) * .55 + .1);
      hist.unshift(p.clone()); if (hist.length > NT * 2) hist.pop(); tail.forEach((s, i) => { const hp = hist[Math.min(hist.length - 1, i * 2)]; s.position.copy(hp); s.scale.setScalar((1.8 - i / NT * 1.4) * (.9 + Math.random() * .2)) });
      lightAt(c, p.x, p.y + .5, p.z); if (++fr % 3 === 0) { K.burst(p.x, p.y, p.z, fr % 2 ? '#ffb040' : '#ff5a10', 2, .4); if (fr % 9 === 0) sfx('wing', { at: e.at, r: .7, g: .5 }) } });
  } finally { free(bird); tail.forEach(s => { K.scene.remove(s); s.material.dispose() }) }
  /* impact: a pillar of fire and the flame wings flung wide */
  sfx('boom', { at: e.at, r: .6, g: 1.3 }); sfx('ulthit', { at: e.at, g: 1.1 }); sfx('fire', { at: e.at, r: .5, g: 1.5 });
  K.flash('#ff7a1a', .85, 520); flashKick(2.2); K.quake(.9, 700); lightTo(18, 60);
  column(x, y, z, c, 1.3, 12, 900, { spin: 7 }); column(x, y, z, '#ffd36a', .7, 15, 700, { spin: 10, o: .7 }); K.shock(x, y, z, c, 3.4, 700); K.shock(x, y, z, '#ffd36a', 2, 520); K.wall(x, y, z, '#ffd27a', 2.6, 2.6, 600); K.rays(x, y, z, '#ffc050', 12, 900);
  K.burst(x, y + .6, z, '#ffb040', 36, 1.8); embers(x, y, z, '#ffb040', 90, 2.4, 1500, 4.5); K.debris(x, y, z, 6, '#3a2a1a', 3.5);
  const big = fireWings('#ffc060'); big.position.set(x, y + 1.6, z); big.rotation.set(-P2 + .55, 0, 0);
  run(big, 900, t => { const k = out3(Math.min(1, t * 1.6)); big.scale.setScalar(.6 + 2.6 * k); big.flap(.9 - 1.3 * k); big.position.y = y + 1.6 + t * 1.2; big.R.material.opacity = Math.min(1, (1 - t) * 1.8) });
  /* the ember bed she rises from */
  const bed = new T.Group(), bd = new T.Mesh(K.DISC, add('#ff5a10', .9, halo())), br = new T.Mesh(K.DISC, add('#ffb040', .9, K.RINGT)); bd.renderOrder = br.renderOrder = 4; bed.add(bd, br); bed.position.set(x, y + .08, z); bd.scale.setScalar(2); br.scale.setScalar(1.3); K.scene.add(bed);
  RISE.set(e.u, { kind: 'phoenix', bed, t0: performance.now() }); finish(900); await V3.wait(420) };
const phoenixRise = async (n, it) => { const r = n.root.position, y1 = r.y, ry = n.g.rotation.y; n.root.scale.setScalar(.5); r.y = y1 - 1.6; n.act = 1; M.pose(n.g, { r: 2.4, l: 2.4, lean: -.3, glow: 2.8 });
  sfx('fire', { at: n.u.pos, r: .7, g: 1.1 }); sfx('arcane', { at: n.u.pos, r: .9, g: .6 }); lightAt('#ffb040', r.x, y1 + 1.5, r.z); lightTo(10, 200);
  spiral(r.x, y1 + .1, r.z, '#ffb040', { n: 70, r0: 1.4, r1: .5, h: n.tall + 1.2, ms: 900, turns: 2.4 }); column(r.x, y1, r.z, '#ff7a1a', .9, 5, 700, { spin: 8, o: .7 }); embers(r.x, y1, r.z, '#ffd27a', 50, 1.2, 1100, 3);
  await K.tw(600, t => { const k = out3(t); r.y = y1 - 1.6 * (1 - k); n.root.scale.setScalar(.5 + .5 * k); n.g.rotation.y = ry + (1 - k) * 4; if (it.bed) { it.bed.children[0].material.opacity = .9 * (1 - t); it.bed.children[1].scale.setScalar(1.3 + t * 1.5); it.bed.children[1].material.opacity = .9 * (1 - t) } });
  r.y = y1; n.root.scale.setScalar(1); n.g.rotation.y = ry; it.bed && free(it.bed);
  K.shock(r.x, y1, r.z, '#ffd27a', 2.2, 520); K.pillar(r.x, y1, r.z, '#fff2c4', 6, 500); K.burst(r.x, y1 + 1, r.z, '#ffd27a', 20, 1); flashKick(1.4); sfx('ulthit', { at: n.u.pos, g: .6, r: 1.3 });
  finish(600); K.release(); later(600, () => { M.pose(n.g, {}); n.act = 0 }) };
/* scene.js calls this for every spawn; a Lord coming out of a gate or out of the embers gets her own entrance */
V3.itemX.rise = (n, u) => { if (GP && GP.u === u.id && !GP.rose) { GP.rose = 1; return gateRise(n) } const it = RISE.get(u.id); if (it) { RISE.delete(u.id); return phoenixRise(n, it) } return null };

/* =====================================================================================================
   SECOND DAWN: the night darkens, tears open, and a sun rises behind the Lord; god rays and a band of
   light sweep the hall (the phase look blends to dawn and back)
   ===================================================================================================== */
V3.itemX.dawn = async (e, v) => { go();
  const [x, y, z] = xyz(e.at), c = '#ffd27a', tall = v?.tall || 2.4, sx = x, sz = z - 1.6;
  K.dim('#000', .78, 320); gradeTo(.55, 380); await look(e.at, 19, 360);
  if (v) { v.act = 1; M.pose(v.g, { r: 2.5, l: 2.5, lean: -.25, glow: 2.6 }) }
  sfx('ultrise', { r: .7, g: 1.2 }); sfx('gong', { r: .48, g: .8 }); sfx('arcane', { at: e.at, r: .45, g: 1.2 });
  const S = new T.Group(), tear = sprite(K.BEAMT, '#fff2c4', 1, { depth: false, center: [.5, .5] }), core = sprite(halo(), '#ffffff', 1), corona = sprite(halo(), '#ffb040', .9), rays = sprite(K.RAYT, '#ffd27a', 1, { depth: false });
  const god = Array.from({ length: R ? 3 : 9 }, (_, i) => { const g = sprite(K.BEAMT, i % 2 ? '#ffe7a0' : '#ffc050', .0, { depth: false, center: [.5, .02] }); g.material.rotation = Math.PI + (i - (R ? 1 : 4)) * .22; g.ph = Math.random() * 6; return g });
  S.add(tear, corona, core, rays, ...god); S.position.set(sx, y, sz); [core, corona, rays].forEach(m => m.scale.setScalar(.001)); K.scene.add(S);
  try {
    /* the tear */
    await K.tw(320, t => { tear.position.y = tall + 2.1; tear.scale.set(.15 + .9 * t * t, 14 * out3(t), 1); tear.material.opacity = 1 });
    /* sunrise: the phase light turns to dawn, the sun climbs out of the tear */
    V3.worldBlend?.('0', 700); SKY = 1; lightAt(c, x, y + tall + 2, z + .6); lightTo(10, 500); gradeTo(.88, 600); K.dim('#2a1400', .45, 600); K.flash('#ffd27a', .25, 600); flashKick(1.25);
    sfx('ulthit', { at: e.at, g: .7, r: .7 }); sfx('coin', { r: .5, g: .6 });
    await K.tw(620, t => { const k = out3(t), hy = tall + .5 + 1.6 * k; tear.scale.set(1.05 + 6 * t, 14 * (1 - t * .5), 1); tear.material.opacity = 1 - t;
      core.position.y = corona.position.y = rays.position.y = hy; core.scale.setScalar(2.4 * k); corona.scale.setScalar(7 * k); rays.scale.setScalar(13 * k); rays.material.rotation = t * .5;
      god.forEach(g => { g.position.y = hy; g.scale.set(1.1, 15 * k, 1); g.material.opacity = .26 * k }) });
    /* the light sweeps the hall */
    sfx('gong', { r: .7, g: .9 }); sfx('arcane', { at: e.at, r: .8, g: .7 });
    K.shock(x, y, z, c, 6, 800); K.shock(x, y, z, '#ffe2a0', 3, 560); K.wall(x, y, z, '#ffd27a', 2.4, 2.6, 700); K.pillar(x, y, z, '#ffe2a0', 9, 800); sigil(x, y, z, c, 1500, 3.4, tx().rune);
    embers(x, y, z, c, 90, 2.6, 1500, 5); ring(x, y + tall * .6, z, c, 4, 700);
    const band = new T.Mesh(tmp(new T.PlaneGeometry(70, 7).rotateX(-P2)), add('#ffc860', .6, tx2().band)); band.renderOrder = 3;
    run(band, 900, (t, m) => { m.position.set(x, y + .2, z - 16 + 34 * t); m.material.opacity = .6 * Math.sin(t * Math.PI) });
    const t2 = performance.now(); await K.tw(640, t => { const w = (performance.now() - t2) / 1000; rays.material.rotation = .5 + w * .5; god.forEach(g => { g.material.opacity = .2 + .08 * Math.sin(w * 5 + g.ph) }); core.scale.setScalar(2.4 + Math.sin(w * 6) * .12) });
    /* it holds, then the sun sinks back into the night and the light returns to the phase look */
    if (G) V3.worldBlend?.(String(phaseOf(G.round)), 1500); SKY = 0; finish(700); K.release();
    await K.tw(420, t => { const k = 1 - t; core.material.opacity = k; corona.material.opacity = .9 * k; rays.material.opacity = k; god.forEach(g => g.material.opacity *= .82); S.position.y = y - t * 1.2 });
  } finally { free(S); if (v) later(300, () => { M.pose(v.g, {}); v.act = 0 }) } };

/* =====================================================================================================
   BLOOD POTION: the vial flips up and shatters over the Lord; blood spirals up around her and glows
   ===================================================================================================== */
let VIAL = null; const vial = () => VIAL ??= M.make('potion');
V3.itemX.potion = async (e, v) => { go();
  const [x, y, z] = xyz(e.at), r = v?.root.position, tall = v?.tall || 2.4, bx = r?.x ?? x, by = r?.y ?? y, bz = r?.z ?? z, top = by + tall + .55, c = '#ff2a3a';
  await ensure(e.at, 220); const P = vial(), ph = sprite(halo(), '#ff3a4a', .9); P.position.set(bx, top, bz); P.scale.setScalar(.01); P.rotation.set(0, 0, 0); K.scene.add(P, ph); sfx('draw', { at: e.at, r: 1.6, g: .35 });
  try { await K.tw(280, t => { const k = out3(t); P.scale.setScalar(1.9 * k); P.position.y = top + .45 * k; P.rotation.z = t * 2.6; P.rotation.y = t * 2; ph.position.set(bx, P.position.y + .9, bz); ph.scale.setScalar(2.2 * k) }) } finally { K.scene.remove(P); free(ph) }
  /* shatter */
  sfx('splash', { at: e.at, r: 1.7, g: .6 }); sfx('steel', { at: e.at, r: 2.2, g: .22 }); sfx('arcane', { at: e.at, r: 1.4, g: .4 });
  const py = top + 1.2; K.burst(bx, py, bz, '#ff2030', 22, .8); K.rays(bx, py - 1, bz, '#ff5a6a', 3, 360); K.burst(bx, py, bz, '#d8f0ff', 6, .8); flashKick(1.15);
  if (!R) { const sg = tmp(new T.TetrahedronGeometry(.07)), sm = add('#cfe8ff', .9); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, vx = Math.cos(a) * (1 + Math.random()), vz = Math.sin(a) * (1 + Math.random()), vy = 1 + Math.random() * 1.5;
      run(new T.Mesh(sg, sm), 520, (t, m) => { m.position.set(bx + vx * t, py + vy * t - 4 * t * t, bz + vz * t); m.rotation.set(t * 12, t * 9, 0) }) } later(560, () => { sm.dispose(); sg.dispose() }) }
  /* blood spirals up around her and settles into a healing glow */
  lightAt(c, bx, by + 1.2, bz); lightTo(7, 160); K.shock(bx, by, bz, c, 1.6, 500); sigil(bx, by, bz, '#ff4a5a', 800, 1.6, tx2().gate);
  spiral(bx, by + .05, bz, '#ff4a5a', { n: 70, r0: 1.1, r1: .55, h: tall + .5, ms: 720, turns: 2, strands: 2, size: .42 }); spiral(bx, by + .05, bz, '#ffd0d8', { n: 24, r0: .9, r1: .4, h: tall + .3, ms: 720, turns: 2.2, strands: 2, size: .26 });
  column(bx, by, bz, '#ff2a3a', .85, tall + .6, 640, { spin: 9, o: .6 });
  K.pillar(bx, by, bz, '#ff4a5a', tall + 1.6, 620); if (v) run(new T.Mesh(K.DOME, add('#ff3a4a', .35)), 560, (t, m) => { m.position.set(bx, by, bz); m.scale.setScalar(tall * .6 * (.7 + .3 * out3(t))); m.material.opacity = .35 * (1 - t) });
  await V3.wait(440); lightTo(0, 400) };

/* =====================================================================================================
   POWDER KEG: the lit keg tumbles over with a spitting fuse, then a fireball, shock, wood and smoke.
   A boom on the thrower's own tile with no keg is the Fossil Reef wave: a ring of water instead.
   ===================================================================================================== */
let KEG = null; const keg = () => KEG ??= M.make('bomb');
V3.itemX.keg = async e => { go();
  const [x, y, z] = xyz(e.k);
  if (e.from === e.k) { sfx('splashbig', { at: e.k, g: 1 }); K.shock(x, y, z, '#5ad8ff', 7, 700); K.wall(x, y, z, '#8fe8ff', 6, 1.2, 640); K.burst(x, y + .4, z, '#a8e8ff', 24, 1.4); await V3.wait(300); return }
  await ensure(e.k, 240); const [p, , q] = xyz(e.from), b = keg(); b.scale.setScalar(.6); b.rotation.set(0, 0, 0); K.scene.add(b); let n = 0; sfx('fire', { at: e.from, r: 2, g: .35 }); sfx('swing', { at: e.from, r: .8, g: .7 });
  try { await K.tw(400, t => { b.position.set(p + (x - p) * t, 1 + Math.sin(t * 3.14) * 2.4, q + (z - q) * t); b.rotation.x = t * 9; if (++n % 2 === 0) K.burst(b.position.x, b.position.y + .45, b.position.z, n % 4 ? '#ffd070' : '#ff7a2a', 2, .3) }) } finally { K.scene.remove(b) }
  sfx('boom', { at: e.k, g: 1.25 }); sfx('boom', { at: e.k, r: .6, g: .8, d: .05 }); sfx('fire', { at: e.k, r: .8, g: .8 }); sfx('wood', { at: e.k, g: .7 });
  K.flash('#ff8a2a', .35, 300); flashKick(1.6); K.quake(.55, 380); lightAt('#ff7a2a', x, y + 1.6, z); K.light.intensity = 14; lightTo(0, 520);
  fireball(x, y + .3, z, 1.35, 600); K.shock(x, y, z, '#ff8a2a', 3.3, 600); K.wall(x, y, z, '#ffb050', 2.8, 1.6, 420); K.rays(x, y, z, '#ffb050', 6, 520);
  K.burst(x, y + .7, z, '#ffb03a', 30, 1.7); K.burst(x, y + .7, z, '#ff3a1a', 20, 1.3); K.debris(x, y, z, 8, '#5a3a1a', 5); smoke(x, y, z, 6, 1.6, '#3a3432', 1600);
  await V3.wait(300) };

/* =====================================================================================================
   CURSED DIE: the extra die is wreathed in violet flame with a sigil turning behind it (runs with V3.roll)
   ===================================================================================================== */
V3.itemX.curse = e => { const d = K.die; if (!d) return; const hs = d.children[1], g = new T.Group(), sg = new T.SpriteMaterial({ map: tx().rune, color: lin('#b05aff').multiplyScalar(1.6), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }), sig = new T.Sprite(sg), aura = sprite(halo(), '#8a2aff', 0);
  sig.position.z = -.9; sig.scale.setScalar(2.8); aura.position.z = -.7; aura.scale.setScalar(4); g.add(aura, sig); const W = Array.from({ length: R ? 2 : 10 }, (_, i) => { const s = sprite(halo(), i % 3 ? '#a040ff' : '#f0c0ff', 0); s.ph = i / (R ? 2 : 10) * 6.283; s.sp = .6 + Math.random() * .8; g.add(s); return s });
  d.add(g); K.dim('#2a0050', .4, 250); sfx('arcane', { r: .6, g: .7 }); sfx('fire', { r: .45, g: .45 });
  K.tw(1250, t => { const k = Math.min(1, t * 5) * (1 - seg(t, .8, 1)); sg.opacity = .9 * k; sg.rotation = -t * 5; aura.material.opacity = .7 * k * (.85 + Math.random() * .15);
    W.forEach(s => { const a = s.ph + t * 9 * s.sp, h = ((t * 2.2 * s.sp + s.ph) % 1); s.position.set(Math.cos(a) * .7, -.5 + h * 1.6, Math.sin(a) * .3); s.scale.setScalar(.7 * (1 - h) + .15); s.material.opacity = k * (1 - h) }) })
    .then(() => { d.remove(g); g.traverse(o => o.material?.dispose()); K.dim('#2a0050', 0, 400) });
  later(1000, () => { if (hs?.material) { hs.material.color.set('#b05aff'); hs.material.opacity = Math.max(hs.material.opacity, .7) } }) };

/* ---------- per frame: keep the open gate swirling; safety timeouts; reset with the board ---------- */
const prevTick = V3.fxTick, prevReset = V3.fxReset;
V3.fxTick = (dt, t) => { prevTick?.(dt, t);
  if (GP) { setPortal(GP.P, 1, (performance.now() - GP.t0) / 1000 + 1); if (GP.rib) GP.rib.st.offset.x -= dt * 2.5; if (performance.now() - GP.t0 > 9000) { dropGate(); K.release(); finish(400) } }
  for (const [id, it] of RISE) { if (it.bed) it.bed.children[1].rotation.y = t; if (performance.now() - it.t0 > 9000) { it.bed && free(it.bed); RISE.delete(id); K.release() } }
  if (SUNK && performance.now() - (SUNK.t0 ??= performance.now()) > 9000) restoreSunk() };
V3.fxReset = () => { restoreSunk(); dropGate(); dropRise(); SKY = 0; prevReset?.() };
}
}
