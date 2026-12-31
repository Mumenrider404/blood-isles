/* Ultimate spectacle (Patch 3.2). scene.js hands every Lord's ultimate to V3.ultX[kind](event, view) and calls
   V3.fxTick each frame for the effects that outlast the cast (Fae wings, soak rings, the open Star Gate).
   Rules kept here: hero meshes and textures are built once and reused; anything made per cast is disposed;
   every wait goes through V3.wait / tw so bot turns (V3.speed > 1) stay fast; reduced motion gets no flashes,
   no shake, no exposure kicks and fewer particles. */
{
const T = THREE, K = V3.kit, R = K.reduce, P2 = Math.PI / 2;
const lin = c => new T.Color(c).convertSRGBToLinear();
const later = (ms, f) => setTimeout(f, ms / V3.speed);
const ease3 = t => t * t * t, out3 = t => 1 - Math.pow(1 - t, 3), cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), seg = (t, a, b) => cl((t - a) / (b - a));
const sfx = (k, o) => V3.sfx(k, o);
/* materials made here and kept for the whole session carry userData.keep so run() never disposes them */
const keep = m => { m.userData.keep = 1; return m };
const add = (c, o = 1, map, side = T.DoubleSide) => new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side, toneMapped: false, fog: false, map: map || null });
const run = (o, ms, f) => { K.scene.add(o); return K.tw(ms, t => f(t, o)).then(() => { K.scene.remove(o); o.traverse(x => { if (x.material && !x.material.userData.keep) x.material.dispose(); if (x.geometry?.userData.tmp) x.geometry.dispose() }) }) };
const tmp = g => { g.userData.tmp = 1; return g };
const spr = (map, c, o = 1) => new T.Sprite(new T.SpriteMaterial({ map, color: lin(c).multiplyScalar(1.5), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); return t };
const wrap = (t, rx = 1, ry = 1) => { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); return t };
const xyz = k => { const [x, z] = K.X(k); return [x, K.yOf(k), z] };

/* ---------- grade: exposure and the ultimate light, applied after rainTick every frame ---------- */
let gradeV = 1, kick = 1; const gradeTo = (to, ms) => { const a = gradeV; if (R) to = 1 + (to - 1) * .3; return K.tw(ms, t => gradeV = a + (to - a) * K.sEase(t)) };
const flashKick = v => { if (!R) kick = Math.max(kick, v) };
const lightAt = (c, x, y, z) => { const L = K.light; L.color.set(c); L.position.set(x, y, z); return L };
const lightTo = (to, ms) => { const L = K.light, a = L.intensity; return K.tw(ms, t => L.intensity = a + (to - a) * t) };
V3.ultX = {};
V3.ultX.abort = () => { gradeV = 1; kick = 1; if (K.light) K.light.intensity = 0; if (K.cam && K.cam.fov !== 32) { K.cam.fov = 32; K.cam.updateProjectionMatrix() } closeGate(true) };

/* ---------- shared textures (made once) ---------- */
let TX = null; const tx = () => TX ??= {
  /* soft vertical flame / water streaks that scroll on open cylinders */
  streak: wrap(K.tex(64, 128, (x, y) => { const v = Math.sin(x * 9.4 + Math.sin(y * 7) * 1.3) * .5 + .5, w = Math.sin(x * 23 + y * 3) * .5 + .5; return (Math.pow(v, 3) * .8 + Math.pow(w, 6) * .5) * (1 - Math.pow(Math.abs(y), 6)) }), 2, 1),
  /* fades up the height of a column: strong at the base */
  rise: K.tex(8, 128, (x, y) => Math.pow((y + 1) / 2, 1.3) * (1 - Math.pow((y + 1) / 2, 18))),
  /* spiral for portals and vortices */
  swirl: K.tex(256, 256, (x, y) => { const r = Math.hypot(x, y), a = Math.atan2(y, x); return r > 1 ? 0 : (Math.pow(Math.sin(a * 3 + r * 9) * .5 + .5, 4) * .85 + .25) * Math.pow(1 - r, .6) * (1 - Math.pow(1 - r, 12) * .0) }),
  /* a jagged crack along the length of a strip */
  crack: K.tex(64, 512, (x, y) => { const c = Math.sin(y * 21) * .18 + Math.sin(y * 57 + 1) * .09 + Math.sin(y * 131) * .04, d = Math.abs(x - c); return Math.pow(Math.max(0, 1 - d * 9), 2) + Math.pow(Math.max(0, 1 - d * 3), 3) * .35 }),
  /* targeting reticle */
  reticle: canvas(256, 256, (q) => { q.translate(128, 128); q.strokeStyle = '#fff'; q.shadowColor = '#fff'; q.shadowBlur = 8; q.lineWidth = 6; q.beginPath(); q.arc(0, 0, 96, 0, 7); q.stroke(); q.lineWidth = 3; q.beginPath(); q.arc(0, 0, 70, 0, 7); q.stroke(); for (let i = 0; i < 4; i++) { q.rotate(P2); q.fillStyle = '#fff'; q.fillRect(-5, -124, 10, 40) } q.lineWidth = 4; q.beginPath(); for (let i = 0; i <= 6; i++) { const a = i / 6 * 6.283 + .52; q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 44, Math.sin(a) * 44) } q.stroke() }),
  /* rune circle for gates */
  rune: canvas(256, 256, (q) => { q.translate(128, 128); q.strokeStyle = '#fff'; q.shadowColor = '#fff'; q.shadowBlur = 6; for (const [r, w] of [[122, 5], [108, 2], [72, 3]]) { q.lineWidth = w; q.beginPath(); q.arc(0, 0, r, 0, 7); q.stroke() } q.lineWidth = 2; for (let i = 0; i < 24; i++) { q.rotate(Math.PI / 12); q.beginPath(); q.moveTo(0, -76); q.lineTo(i % 2 ? 6 : -6, -104); q.stroke() } q.beginPath(); for (let i = 0; i <= 5; i++) { const a = i * 4 / 5 * Math.PI - P2; q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 70, Math.sin(a) * 70) } q.stroke() }),
  /* chain links along a strip */
  chain: wrap(K.tex(32, 64, (x, y) => { const a = Math.abs(Math.hypot(x / .6, y) - .7); return Math.max(0, 1 - a * 5) }), 1, 6),
  /* fae wing membrane: violet to rose with veins and eye spots */
  wing: canvas(256, 256, (q, w, h) => { const g = q.createLinearGradient(0, h, w, 0); g.addColorStop(0, '#7a2cff'); g.addColorStop(.45, '#d45cff'); g.addColorStop(.8, '#ff9be8'); g.addColorStop(1, '#fff4fb'); q.fillStyle = g; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'lighter'; q.strokeStyle = 'rgba(255,230,250,.75)'; q.lineWidth = 3; for (let i = 0; i < 9; i++) { q.beginPath(); q.moveTo(0, h); q.quadraticCurveTo(w * (.1 + i * .1), h * (.6 - i * .05), w * (.15 + i * .1), h * (i < 5 ? .05 + i * .02 : .1 + (i - 5) * .18)); q.stroke() } for (const [x, y, r] of [[.62, .32, 24], [.4, .6, 15]]) { const e = q.createRadialGradient(w * x, h * y, 1, w * x, h * y, r); e.addColorStop(0, '#fff'); e.addColorStop(.5, '#ffd0f4'); e.addColorStop(.7, '#5a1a8a'); e.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = e; q.beginPath(); q.arc(w * x, h * y, r, 0, 7); q.fill() } }),
  /* wave foam: bright crest, fading body */
  foam: K.tex(16, 128, (x, y) => { const v = (y + 1) / 2; return Math.pow(v, 2.2) * .9 + Math.pow(Math.max(0, 1 - Math.abs(v - .93) * 14), 2) }),
};
const halo = () => M.halo;

/* ---------- shared small effects ---------- */
/* a ground rune circle that spins open and fades */
const sigil = (x, y, z, c, ms = 1500, s = 3, map) => run(new T.Mesh(K.DISC, add(c, .9, map || V3.sigil || tx().rune)), ms, (t, m) => { m.position.set(x, y + .1, z); m.rotation.y = t * 1.5; m.scale.setScalar(s * K.sEase(Math.min(1, t * 4))); m.material.opacity = .9 * Math.min(1, (1 - t) * 2) });
/* frame a point so the unit standing there sits mid-screen (V3.focus puts the feet high, under the top bar) */
const look = (at, d, ms = 300) => { if (V3.freeCam) return Promise.resolve(); const [x, z] = typeof at === 'number' ? K.X(at) : at, V = K.view(), a = { ...V }; return K.tw(ms, t => { t = K.sEase(t); V.x = a.x + (x - a.x) * t; V.z = a.z + (z - 1.1 - a.z) * t; V.d = a.d + (d - a.d) * t }) };
/* the shared opening: frame the shot, darken the edges, gather light at the Lord */
const open = async (e, v, c, { at = e.from, d = 18, ms = 300, g = 460, dimC = '#000', dimA = .6, grade = .85 } = {}) => {
  K.dim(dimC, dimA, ms + g * .4); gradeTo(grade, ms + g); await look(at, d, ms); v.act = 1; const [x, y, z] = xyz(e.from);
  sigil(x, y, z, c, 1500); sfx('ultrise', { g: 1.2 }); K.pillar(x, y, z, c, 10, g + 300); for (let i = 0; i < 3; i++) later(i * g / 3, () => K.shock(x, y, z, c, 3 - i * .8, g * .7)); await V3.wait(g) };
const finish = (ms = 600) => { gradeTo(1, ms); lightTo(0, ms) };
/* rising embers: a Points cloud drifting upward */
const embers = (x, y, z, c, n = 80, r = 2, ms = 1400, up = 4) => { if (R) n = Math.min(n, 16); const g = tmp(new T.BufferGeometry()), p = new Float32Array(n * 3), s = []; for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, d = Math.sqrt(Math.random()) * r; s.push([x + Math.cos(a) * d, y + Math.random() * .6, z + Math.sin(a) * d, .5 + Math.random()]) } g.setAttribute('position', new T.BufferAttribute(p, 3));
  const m = new T.Points(g, new T.PointsMaterial({ map: halo(), color: lin(c).multiplyScalar(2), size: .35, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); m.frustumCulled = false;
  return run(m, ms, t => { for (let i = 0; i < n; i++) { const q = s[i]; p[i * 3] = q[0] + Math.sin(t * 6 + i) * .15 * t; p[i * 3 + 1] = q[1] + up * q[3] * out3(t); p[i * 3 + 2] = q[2] } g.attributes.position.needsUpdate = true; m.material.opacity = Math.min(1, (1 - t) * 2.5) }) };
/* a bright comet flying along an arc, leaving a trail */
const comet = (a, b, c, ms = 320, h = 3, s = 1) => { const g = new T.Group(), hd = spr(halo(), '#ffffff', 1), tl = spr(halo(), c, .9); hd.scale.setScalar(.9 * s); tl.scale.setScalar(1.8 * s); g.add(tl, hd); let n = 0;
  return run(g, ms, t => { const q = t * t * (3 - 2 * t); g.position.set(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q + Math.sin(q * Math.PI) * h, a[2] + (b[2] - a[2]) * q); if (++n % 2 === 0 && !R) K.burst(g.position.x, g.position.y, g.position.z, c, 2, .2) }) };
/* open cylinder column with scrolling streaks (fire, water, light) */
const CYL = new T.CylinderGeometry(1, 1, 1, 24, 1, true).translate(0, .5, 0), CONE = new T.CylinderGeometry(1, .35, 1, 28, 1, true).translate(0, .5, 0);
const column = (x, y, z, c, r, h, ms, { geo = CYL, spin = 4, o = .9, map } = {}) => { const t0 = (map || tx().streak).clone(); t0.needsUpdate = true; const m = new T.Mesh(geo, add(c, o, t0));
  return run(m, ms, (t, m) => { m.position.set(x, y, z); const k = Math.min(1, t * 6); m.scale.set(r * (.4 + .6 * k), h * k, r * (.4 + .6 * k)); t0.offset.set(t * spin * .3, -t * spin); m.material.opacity = o * Math.min(1, (1 - t) * 3) }).then(() => t0.dispose()) };
/* expanding tilted sonic ring */
const TOR = new T.TorusGeometry(1, .06, 6, 48);
const ring = (x, y, z, c, r, ms, tilt = P2) => run(new T.Mesh(TOR, add(c, .9)), ms, (t, m) => { m.position.set(x, y, z); m.rotation.x = tilt; m.scale.setScalar(.3 + r * out3(t)); m.material.opacity = .9 * (1 - t) });

/* =====================================================================================================
   KINGSFALL: a giant sword descends from a golden rift and chops flat along the whole line
   ===================================================================================================== */
let SW = null; const sword = () => {
  if (SW) return SW; const s = new T.Shape(); s.moveTo(-.55, 0); s.lineTo(-.5, 8.3); s.lineTo(0, 10); s.lineTo(.5, 8.3); s.lineTo(.55, 0); s.lineTo(-.55, 0);
  const blade = new T.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelThickness: .07, bevelSize: .1, bevelSegments: 1, steps: 1, curveSegments: 1 }).translate(0, .9, -.05);
  const steel = keep(new T.MeshStandardMaterial({ color: '#86827a', metalness: 1, roughness: .34, emissive: '#2a1800', emissiveIntensity: .3, envMapIntensity: .8, transparent: true })),
    gold = keep(new T.MeshStandardMaterial({ color: '#b8780e', metalness: 1, roughness: .42, emissive: '#5a3000', emissiveIntensity: .6, envMapIntensity: .7, transparent: true })),
    shell = keep(add('#ffd27a', .35)), run1 = keep(add('#fff2c4', .95, K.tex(16, 256, (x, y) => Math.max(0, 1 - Math.abs(x) * 2.2) * (Math.sin(y * 40) > -.3 ? 1 : .25) * (1 - Math.pow((y + 1) / 2, 8)))));
  const g = new T.Group(); const m = (geo, mt, p = [0, 0, 0], r = [0, 0, 0], sc = [1, 1, 1]) => { const o = new T.Mesh(geo, mt); o.position.set(...p); o.rotation.set(...r); o.scale.set(...sc); g.add(o); return o };
  m(blade, steel).castShadow = true; m(blade, shell, [0, -.3, 0], [0, 0, 0], [1.16, 1.03, 1.9]);
  const fuller = new T.PlaneGeometry(.26, 8.2).translate(0, 5.1, 0); m(fuller, run1, [0, 0, .135]); m(fuller, run1, [0, 0, -.135], [0, Math.PI, 0]);
  m(new T.BoxGeometry(3, .34, .5), gold, [0, .75, 0]).castShadow = true; for (const sd of [-1, 1]) m(new T.ConeGeometry(.24, .7, 6), gold, [sd * 1.78, .9, 0], [0, 0, -sd * 1.2]);
  m(new T.CylinderGeometry(.15, .17, 1.4, 8), gold, [0, -.05, 0]); m(new T.IcosahedronGeometry(.34, 1), gold, [0, -.9, 0]);
  const gem = m(new T.IcosahedronGeometry(.2, 0), keep(add('#fff6d8', 1)), [0, .75, .28]);
  return SW = { g, steel, gold, shell, run1, gem };
};
V3.ultX.hlord = async (e, v) => {
  const c = '#ffd27a', [x, y, z] = xyz(e.from), full = e.line || [e.to], line = typeof e.reach === 'number' ? full.slice(0, Math.max(e.reach || Math.min(3, full.length), 1)) : full, end = xyz(line[line.length - 1]), dx = end[0] - x, dz = end[2] - z, len = Math.hypot(dx, dz) || 1, ux = dx / len, uz = dz / len, yaw = Math.atan2(dx, dz);
  const mid = line[Math.min(line.length - 1, Math.floor(Math.min(line.length, 9) / 2))], L0 = Math.min(len, 22), fc = [x + ux * L0 * .3, z + uz * L0 * .3 - 1.5], fd = cl(17 + L0 * .45, 22, 30);
  await open(e, v, c, { at: fc, d: fd, g: 380, dimC: '#140a00', dimA: .65, grade: .8 });
  M.pose(v.g, { r: 2.6, l: 2.6, lean: -.25, glow: 2.4 }); sfx('draw', { at: e.from, r: .5, g: 1.6 }); sfx('gong', { at: e.from, r: .55, g: .8 });
  const S = sword(), sc = cl((Math.min(len, 22) + .5) / 10.3, .95, 2.1), px = x + ux * 1.3, pz = z + uz * 1.3, top = y + 17;
  S.g.scale.setScalar(sc); S.g.rotation.set(0, yaw, 0, 'YXZ'); S.g.position.set(px, top, pz); [S.steel, S.gold].forEach(m => m.opacity = 1); S.shell.opacity = .12;
  K.scene.add(S.g); lightAt(c, px, y + 6, pz); lightTo(5, 500);
  /* the rift it falls from */
  const rift = new T.Group(), rh = spr(halo(), c, 1), rr = spr(K.RAYT, '#fff2c4', 1); rift.add(rh, rr); rift.position.set(px, y + 13, pz); K.scene.add(rift);
  await K.tw(520, t => { const q = out3(t); S.g.position.y = top + (y + 2.6 - top) * q; S.g.rotation.x = -.06 * Math.sin(t * 3.14); rh.scale.setScalar(9 * K.sEase(Math.min(1, t * 2))); rr.scale.setScalar(14 * K.sEase(Math.min(1, t * 2))); rr.material.rotation = t * .8; lightAt(c, px, S.g.position.y + 5, pz); S.gem.scale.setScalar(1 + Math.sin(t * 30) * .3) });
  K.rays(px, y + 6, pz, c, 12, 700); sfx('arcane', { at: e.from, r: .6, g: 1 });
  /* poise: the blade tips back, the world holds its breath */
  gradeTo(.7, 160); await K.tw(190, t => { S.g.rotation.x = -.38 * K.sEase(t); rh.material.opacity = 1 - t * .5; rr.material.opacity = 1 - t * .6 });
  /* the chop */
  M.pose(v.g, { r: -.7, l: -.7, lean: .55, glow: 2.4 }); sfx('swingbig', { g: 1.6, r: .55 });
  await K.tw(170, t => { const q = ease3(t); S.g.rotation.x = -.38 + (P2 + .38) * q; S.g.position.y = y + 2.6 + (y + .5 - y - 2.6) * q; lightAt('#fff2c4', px + ux * 5 * sc * q, y + 3, pz + uz * 5 * sc * q) });
  K.scene.remove(rift); rift.children.forEach(o => o.material.dispose());
  sfx('ulthit', { at: e.from, g: 1.3 }); sfx('gong', { at: e.from, r: .65, g: 1.1 }); sfx('boom', { at: mid, r: .6, g: 1.3 }); sfx('crumble', { at: mid, g: 1 });
  flashKick(1.8); gradeTo(1, 500); K.flash(c, .8, 460); K.quake(1.2, 900); lightTo(8, 60);
  const ix = px + ux * 4 * sc, iz = pz + uz * 4 * sc; K.shock(ix, y, iz, c, 7, 700); K.wall(ix, y, iz, '#fff2c4', 5, 2.2, 520); if (!R) look(fc, fd - 1.5, 160);
  /* the fault line it carves: a crack strip that cools over a few seconds */
  const L2 = Math.min(len + .6, 60), crack = new T.Mesh(tmp(new T.PlaneGeometry(1, 1).rotateX(-P2)), add('#ffcf6a', 1, tx().crack)); crack.renderOrder = 2;
  run(crack, 3800, (t, m) => { m.position.set(x + ux * L2 / 2, y + .07, z + uz * L2 / 2); m.rotation.y = yaw; m.scale.set(1.4, 1, L2 * Math.min(1, t * 12)); m.material.color.copy(lin('#fff4d0')).lerp(lin('#ff5a10'), Math.min(1, t * 1.6)); m.material.opacity = t < .6 ? 1 : (1 - t) / .4 });
  /* wave down the line */
  const wave = line.map((k, i) => later(i * 38, () => { const [a, h, b] = xyz(k); K.pillar(a, h, b, i % 2 ? c : '#fff2c4', 5 + (i % 3), 480); K.shock(a, h, b, c, 1.5, 420); if (i % 2 === 0) K.debris(a, h, b, 3, '#6a5a40', 3.5); K.burst(a, h + .3, b, c, 8, 1.1); if (i % 3 === 0) sfx('steel', { at: k, r: .6 + i * .02, g: .45 }) }));
  for (const [, pos] of e.hits) { const [a, h, b] = xyz(pos); later(line.indexOf(pos) * 38 + 20, () => { K.slash(a, h + .9, b, yaw, 1, true); K.rays(a, h, b, c, 5, 500) }) }
  /* the sword shivers in the stone, then sinks away as gold ash */
  await K.tw(Math.min(700, 300 + line.length * 32), t => { S.g.rotation.z = Math.sin(t * 60) * .03 * (1 - t); lightAt(c, px + ux * 8 * sc * t, y + 4, pz + uz * 8 * sc * t) });
  embers(px + ux * 4 * sc, y + .5, pz + uz * 4 * sc, c, 90, 4 * sc, 1300, 3.5); finish(700);
  /* where the cut stops: the blade's reach ends on the last foe it struck */
  if (line.length < full.length) { const [a, h, b] = end; K.wall(a, h, b, '#fff2c4', 1.6, 1.8, 520); K.shock(a, h, b, c, 2.2, 560); K.debris(a, h, b, 5, '#6a5a40', 3) }
  await K.tw(420, t => { const o = 1 - t; S.steel.opacity = S.gold.opacity = o; S.shell.opacity = .12 * o; S.run1.opacity = .95 * o; S.g.position.y = y + .5 - t * .6 });
  K.scene.remove(S.g); S.run1.opacity = .95; K.release() };

/* =====================================================================================================
   DAMNATION: a hell-maw opens under the victim, chains and a giant claw drag it down, black fire erupts
   ===================================================================================================== */
let CL = null; const claw = () => {
  if (CL) return CL; const ob = keep(new T.MeshStandardMaterial({ color: '#1c0b08', roughness: .45, metalness: .35, emissive: '#3a0600', emissiveIntensity: .9, envMapIntensity: .8 })), tip = keep(new T.MeshStandardMaterial({ color: '#ff5a1a', emissive: '#ff3a08', emissiveIntensity: 2.2, roughness: .4 }));
  const ph = new T.CylinderGeometry(.16, .24, 1.5, 7).translate(0, .75, 0), ph2 = new T.CylinderGeometry(.12, .16, 1.2, 7).translate(0, .6, 0), tl = new T.ConeGeometry(.13, 1, 6).translate(0, .5, 0), kn = new T.IcosahedronGeometry(.22, 0);
  const g = new T.Group(), F = []; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + .3, base = new T.Group(), j = new T.Group(), j2 = new T.Group(); base.position.set(Math.cos(a) * 1.15, 0, Math.sin(a) * 1.15); base.rotation.order = 'YXZ'; base.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a));
    const m1 = new T.Mesh(ph, ob), k1 = new T.Mesh(kn, ob), m2 = new T.Mesh(ph2, ob), m3 = new T.Mesh(tl, tip); k1.position.y = 1.5; j.position.y = 1.5; j2.position.y = 1.2; m1.castShadow = m2.castShadow = true;
    base.add(m1, k1, j); j.add(m2, j2); j2.add(m3); g.add(base); F.push([base, j, j2]) }
  return CL = { g, F };
};
V3.ultX.dlord = async (e, v) => {
  const c = '#ff3a10', [x, y, z] = xyz(e.from), [p, ty, q] = xyz(e.to), tv = e.hits[0] && V3.VU.get(e.hits[0][0]);
  await open(e, v, c, { at: e.to, d: 15, g: 380, dimC: '#160100', dimA: .78, grade: .75 });
  M.pose(v.g, { r: 2.3, l: .6, lean: -.2, glow: 2.6 }); sfx('baron_call', { at: e.from, r: .72, g: 1.2 }); sfx('fire', { at: e.to, r: .5, g: 1.1 });
  lightAt('#ff2400', p, ty + .4, q); lightTo(12, 400);
  /* the maw */
  const pit = new T.Group(), hole = new T.Mesh(K.DISC, new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0, depthWrite: false })), rim = new T.Mesh(K.DISC, add(c, 1, K.RINGT)), rune = new T.Mesh(K.DISC, add('#ffaa33', .9, V3.sigil || tx().rune)), glow = new T.Mesh(K.DISC, add('#ff2408', .8, halo()));
  hole.renderOrder = 3; rim.renderOrder = rune.renderOrder = glow.renderOrder = 4; pit.add(hole, glow, rim, rune); pit.position.set(p, ty + .08, q); hole.position.y = .01; glow.position.y = .02; rim.position.y = .03; rune.position.y = .04; K.scene.add(pit);
  const tg = tv ? tv.root.position.clone() : new T.Vector3(p, ty, q), ch = tv ? tv.tall * .55 : 1;
  /* claw and chains */
  const C = claw(); C.g.position.set(p, ty - 3, q); C.g.scale.setScalar(1.6); C.F.forEach(([b, j, j2]) => { b.rotation.x = -.5; j.rotation.x = 0; j2.rotation.x = 0 }); K.scene.add(C.g);
  const chains = [0, 1, 2, 3].map(i => { const t0 = tx().chain.clone(); t0.needsUpdate = true; const m = new T.Mesh(tmp(new T.CylinderGeometry(.07, .07, 1, 6, 1, true).translate(0, .5, 0)), add('#ff5a2a', 1, t0)); m.a = i * P2 + .78; m.t0 = t0; K.scene.add(m); return m });
  const up = new T.Vector3(0, 1, 0), dir = new T.Vector3();
  const placeChains = (k, pull) => chains.forEach(m => { const bx = p + Math.cos(m.a) * 1.7, bz = q + Math.sin(m.a) * 1.7; dir.set(tg.x - bx, tg.y + ch - ty, tg.z - bz); const L = dir.length(); m.position.set(bx, ty + .05, bz); m.quaternion.setFromUnitVectors(up, dir.normalize()); m.scale.set(1, L * k, 1); m.t0.repeat.y = L * 3; m.t0.offset.y = pull; m.visible = k > .01 });
  await K.tw(420, t => { const k = out3(t); hole.material.opacity = .94 * k; hole.scale.setScalar(.2 + 1.45 * k); glow.scale.setScalar(2.6 * k); rim.scale.setScalar(1.9 * k); rune.scale.setScalar(2.4 * k); rune.rotation.y = t * 2; rim.material.opacity = k; placeChains(seg(t, .4, 1), 0); C.g.position.y = ty - 3 + 2.9 * out3(seg(t, .3, 1)) });
  sfx('steel', { at: e.to, r: 1.35, g: .9 }); sfx('crumble', { at: e.to, g: .9, r: .6 });
  /* the claw closes, the victim trembles */
  const tr = tv?.root.position, t0y = tr?.y;
  await K.tw(300, t => { const k = K.sEase(t); C.F.forEach(([b, j, j2], i) => { b.rotation.x = -.5 + .95 * k; j.rotation.x = .75 * k; j2.rotation.x = .6 * k }); rune.rotation.y = .8 + t * 3; placeChains(1, -t * 2); if (tv && !R) tv.g.position.x = Math.sin(t * 70) * .06 });
  gradeTo(.6, 120); await V3.wait(130);
  /* drag to perdition and the black-cored eruption */
  M.pose(v.g, { r: -.5, l: -.3, lean: .5, glow: 2.6 }); sfx('boom', { at: e.to, r: .55, g: 1.5 }); sfx('ulthit', { at: e.to }); sfx('baron_call', { at: e.to, r: .5, g: 1.1 }); sfx('fire', { at: e.to, g: 1.4, r: .6 });
  flashKick(2.4); gradeTo(1, 600); K.flash('#ff2400', .88, 520); K.quake(1.25, 950); lightTo(18, 60);
  K.bolt(p, ty, q, '#ff3a10', 380); later(90, () => K.bolt(p, ty, q, '#ff8a2a', 300)); K.shock(p, ty, q, c, 2.8, 800); K.shock(p, ty, q, '#3a0402', 4.4, 1100); K.debris(p, ty, q, 12, '#2a0a06', 5); K.rays(p, ty, q, c, 10, 900);
  const core = new T.Mesh(CYL, new T.MeshBasicMaterial({ color: '#070000', transparent: true, opacity: .85, depthWrite: false, side: T.DoubleSide })); core.renderOrder = 5;
  run(core, 900, (t, m) => { m.position.set(p, ty, q); const k = Math.min(1, t * 8); m.scale.set(.42 * (1 - t * .6), 13 * k, .42 * (1 - t * .6)); m.material.opacity = .85 * Math.min(1, (1 - t) * 3) });
  column(p, ty, q, c, 1.05, 13, 900, { spin: 6 }); column(p, ty, q, '#ffae34', 1.5, 7, 700, { spin: 9, o: .6 });
  await K.tw(420, t => { C.g.position.y = ty - .1 - 3.2 * ease3(t); placeChains(1 - t, -2 - t * 4); if (tv) { tv.g.position.x = 0; if (tr) tr.y = t0y - .5 * Math.sin(t * 3.14) } glow.material.opacity = .8 + Math.sin(t * 40) * .2 });
  if (tr) tr.y = t0y; if (tv) tv.g.position.x = 0; K.scene.remove(C.g); chains.forEach(m => { K.scene.remove(m); m.geometry.dispose(); m.material.dispose(); m.t0.dispose() });
  /* blood pact: a ribbon of souls flies back into the Demon Lord */
  const a = [p, ty + 1, q], b = [x, y + 1.5, z]; for (let i = 0; i < (R ? 2 : 7); i++) later(i * 45, () => comet(a, b, i % 2 ? '#ff2a0a' : '#ff8a5a', 420, 2.6, .7));
  later(430, () => { K.pillar(x, y, z, '#ff2a0a', 5, 480); K.shock(x, y, z, '#ff3a10', 1.8, 480); sfx('drink', { at: e.from, r: .7 }) });
  finish(700); await K.tw(380, t => { const k = 1 - K.sEase(t); hole.scale.setScalar(1.65 * k); hole.material.opacity = .94 * k; rim.scale.setScalar(1.9 * k); rune.scale.setScalar(2.4 * k); glow.scale.setScalar(2.6 * k) });
  K.scene.remove(pit); pit.children.forEach(o => o.material.dispose()); K.release() };

/* =====================================================================================================
   STAR GATE: night falls, an astrolabe opens at the Lord, a ley-arc bridges to a second gate.
   The second gate stays open for the warps and turns into a lens that rains the stars (starfall event).
   ===================================================================================================== */
let AS = null; const ASTRO = () => AS ??= { r: [1.8, 1.45, 1.1].map(r => new T.TorusGeometry(r, .075, 6, 56)), node: new T.OctahedronGeometry(.11, 0), lens: new T.CircleGeometry(1.05, 40) };
const astrolabe = (c) => { const A = ASTRO(), g = new T.Group(), sp = new T.Group(); g.add(sp); const rings = A.r.map((geo, i) => { const m = new T.Mesh(geo, add(i === 1 ? '#ffb040' : '#2a62ff', .9)); sp.add(m); return m });
  for (let i = 0; i < 10; i++) { const n = new T.Mesh(A.node, add('#ffffff', 1)), a = i / 10 * 6.283; n.position.set(Math.cos(a) * 1.8, Math.sin(a) * 1.8, 0); rings[0].add(n) }
  const lt = tx().swirl, lens = new T.Mesh(A.lens, add(c, .95, lt)), core = spr(halo(), '#dfeaff', 1); core.scale.setScalar(2.2); sp.add(lens, core); g.rings = rings; g.lens = lens; g.core = core; g.sp = sp; return g };
const spinGate = (g, t) => { const [a, b, c] = g.rings; a.rotation.y = t * 1.3; b.rotation.x = t * 1.7; c.rotation.y = -t * 2.1; c.rotation.x = t * .9; g.lens.rotation.z = -t * 3 };
let DOME = null; const dome = () => { if (DOME) return DOME; const n = 320, g = new T.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * 52; p[i * 3 + 1] = 9 + Math.random() * 7; p[i * 3 + 2] = (Math.random() - .5) * 40 } g.setAttribute('position', new T.BufferAttribute(p, 3));
  const m = new T.Points(g, keep(new T.PointsMaterial({ map: halo(), color: lin('#cfe0ff').multiplyScalar(2), size: .5, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }))); m.frustumCulled = false; return DOME = m };
let GATE = null;
function closeGate(now) { const G0 = GATE; if (!G0) return; GATE = null; const d = dome(); const done = () => { K.scene.remove(G0.g); G0.g.traverse(o => { if (o.material && !o.material.userData.keep) o.material.dispose() }); K.scene.remove(d) };
  if (now) return done(); const s0 = G0.g.scale.x; K.tw(260, t => { G0.g.scale.setScalar(s0 * (1 - K.sEase(t)) + .001); d.material.opacity = .9 * (1 - t) }).then(done) }
V3.ultX.mlord = async (e, v) => {
  const c = '#5a9dff', [x, y, z] = xyz(e.from), [p, ty, q] = xyz(e.to); closeGate(true);
  await open(e, v, c, { d: 20, g: 360, dimC: '#020822', dimA: .72, grade: .8 });
  M.pose(v.g, { r: 2.4, l: 2.4, lean: -.2, glow: 2.5 }); sfx('arcane', { at: e.from, r: .55, g: 1.5 });
  const d = dome(); K.scene.add(d); K.tw(600, t => d.material.opacity = .9 * t);
  const A = astrolabe(c); A.position.set(x, y + 2, z); A.rotation.x = -.35; K.scene.add(A); lightAt(c, x, y + 2.5, z); lightTo(10, 400);
  for (const [, pos] of e.hits) { const [a, h, b] = xyz(pos); K.pillar(a, h, b, c, 7, 700); K.shock(a, h, b, c, 1.4, 600) }
  await K.tw(480, t => { A.scale.setScalar(.01 + 1.3 * out3(t)); spinGate(A, t * 1.6) });
  /* ley-arc to the far gate */
  const B = astrolabe(c); B.position.set(p, ty + 2.4, q); B.rotation.x = -.35; B.scale.setScalar(.01); K.scene.add(B);
  const curve = new T.QuadraticBezierCurve3(new T.Vector3(x, y + 2, z), new T.Vector3((x + p) / 2, Math.max(y, ty) + 3 + Math.hypot(p - x, q - z) * .25, (z + q) / 2), new T.Vector3(p, ty + 2.4, q)), st = tx().streak.clone(); st.needsUpdate = true; st.repeat.set(10, 1);
  const arc = new T.Mesh(tmp(new T.TubeGeometry(curve, 48, .14, 6, false)), add('#bcd8ff', 1, st)); sfx('ultrise', { g: 1, r: .9 }); sfx('arcane', { at: e.to, r: .8, g: 1.2 }); K.flash(c, .5, 400); flashKick(1.6);
  look(e.to, 22, 520); const ad = run(arc, 720, (t, m) => { arc.geometry.setDrawRange(0, Math.floor(arc.geometry.index.count * Math.min(1, t * 2.2) / 6) * 6); st.offset.x = -t * 4; m.material.opacity = Math.min(1, (1 - t) * 3); spinGate(A, 1.6 + t * 2); spinGate(B, t * 2); B.scale.setScalar(.01 + 1.5 * out3(seg(t, .35, .8))); lightAt(c, p, ty + 2.5, q) });
  later(340, () => { K.shock(p, ty, q, c, 3.6, 800); K.wall(p, ty, q, c, 3.2, 3, 900); K.pillar(p, ty, q, c, 18, 1200); sigil(p, ty, q, c, 2400, 3.6); sfx('ulthit', { at: e.to, g: .9 }) });
  await ad; await K.tw(220, t => { A.scale.setScalar(1.3 * (1 - t) + .01); spinGate(A, 3.6 + t * 4) }); K.scene.remove(A); A.traverse(o => o.material?.dispose());
  GATE = { g: B, at: e.to, t0: performance.now() }; lightTo(6, 300);
  if (!e.fall?.length) { closeGate(); finish(500); K.release() } };
/* each unit stepping through: a streak of starlight from where it stood to its new tile */
V3.ultX.warp = async (e, v) => { const r = v.root.position, a = [r.x, r.y + 1, r.z], [x, y, z] = xyz(e.k), from = GATE ? [GATE.g.position.x, GATE.g.position.y, GATE.g.position.z] : null;
  K.pillar(r.x, r.y, r.z, '#5a9dff', 6, 420); K.burst(r.x, r.y + 1, r.z, '#bcd8ff', 14, 1); sfx('arcane', { at: e.k, g: .7, r: 1.2 }); v.g.visible = false;
  await comet(a, from || [x, y + 1, z], '#9cc4ff', 170, 1.2, .8); if (from) await comet(from, [x, y + .8, z], '#bcd8ff', 140, .4, .8);
  r.set(x, y, z); K.place(v, e.k); v.g.visible = true; K.pillar(x, y, z, '#5a9dff', 6, 480); K.shock(x, y, z, '#5a9dff', 1.3, 420); K.burst(x, y + .5, z, '#dfeaff', 10, .8) };
/* crystal star: a spinning octahedron with a glowing shell and trail */
const OCT = new T.OctahedronGeometry(.38, 0);
const crystal = async (from, to, c, delay) => { await V3.wait(delay); const g = new T.Group(), core = new T.Mesh(OCT, add('#ffffff', 1)), sh = new T.Mesh(OCT, add(c, .55)), hd = spr(halo(), c, 1), tl = spr(K.BEAMT, c, .9); sh.scale.setScalar(1.7); hd.scale.setScalar(2.4); tl.center.set(.5, 0); g.add(core, sh, hd, tl);
  const dx = to[0] - from[0], dz = to[2] - from[2]; tl.material.rotation = Math.atan2(dx, -(to[1] - from[1])) * .4; sfx('fire', { g: .45, r: 1.6 });
  await run(g, 380, (t, m) => { const k = t * t; m.position.set(from[0] + dx * k, from[1] + (to[1] - from[1]) * k, from[2] + dz * k); core.rotation.set(t * 9, t * 7, 0); sh.rotation.set(-t * 6, t * 5, 0); tl.scale.set(.8, 2 + t * 4, 1) });
  const [x, y, z] = to; sfx('boom', { g: .7, r: .75 + Math.random() * .3 }); K.shock(x, y, z, c, 2.4, 560); K.wall(x, y, z, c, 2.2, 1.4, 420); K.pillar(x, y, z, '#ffffff', 5, 380); K.rays(x, y, z, c, 5, 520); K.burst(x, y + .4, z, c, 16, 1.6); K.debris(x, y, z, 4, '#3a4a6a', 4); K.quake(.35, 260) };
V3.ultX.starfall = async (e) => {
  const c = '#7ab0ff', [p, ty, q] = xyz(e.at); if (!e.pts.length) { closeGate(); finish(400); K.release(); return }
  if (!GATE) { const B = astrolabe('#5a9dff'); B.position.set(p, ty + 2.4, q); B.rotation.x = -.35; K.scene.add(B); GATE = { g: B, at: e.at }; K.scene.add(dome()); dome().material.opacity = .9 }
  const B = GATE.g, y0 = B.position.y, r0 = B.rotation.x, s0 = B.scale.x; K.dim('#020a2a', .7, 300); await look([p, q - 1.6], 23, 300); sfx('arcane', { at: e.at, r: .45, g: 1.6 }); sfx('ultrise', { g: 1.1, r: .8 }); lightTo(12, 400);
  await K.tw(330, t => { const k = K.sEase(t); B.position.y = y0 + (ty + 5.6 - y0) * k; B.rotation.x = r0 + (-P2 - r0) * k; B.scale.setScalar(s0 + (2 - s0) * k); spinGate(B, 4 + t * 3); lightAt(c, p, B.position.y - 1, q) });
  K.rays(p, ty + 5.2, q, '#bcd8ff', 14, 1500); const from = [p, ty + 5.4, q]; let n = 0; const spin = K.tw(1700, t => spinGate(B, 5.2 + t * 6));
  await Promise.all(e.pts.slice(0, 14).map((k, i) => { const [a, h, b] = xyz(k); return crystal([from[0] + (Math.random() - .5) * 2, from[1], from[2] + (Math.random() - .5) * 2], [a, h, b], c, i * 100) }));
  /* constellation lines between the struck */
  if (e.pts.length > 1) { const pts = e.pts.slice(0, 14).map(k => { const [a, h, b] = xyz(k); return new T.Vector3(a, h + .3, b) }); run(new T.Line(tmp(new T.BufferGeometry().setFromPoints(pts)), new T.LineBasicMaterial({ color: lin('#dfeaff').multiplyScalar(2), transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })), 900, (t, m) => m.material.opacity = 1 - t) }
  K.flash('#bcd8ff', .75, 520); flashKick(2); K.quake(1, 800); sfx('ulthit', { g: 1.3 }); sfx('gong', { r: .6, g: .7 }); K.shock(p, ty, q, c, 6, 800);
  await V3.wait(200); closeGate(); finish(500); await V3.wait(180); K.release() };

/* =====================================================================================================
   ORBITAL RAY: blackout, a mothership iris decloaks, every enemy is target-locked, a plasma column
   rakes through each of them in turn and leaves a glassed trench
   ===================================================================================================== */
let IR = null; const iris = () => IR ??= { hex: new T.RingGeometry(3.4, 4.6, 6, 1), tor: new T.TorusGeometry(2.6, .09, 6, 6), blade: new T.ConeGeometry(.9, 1.9, 3).scale(1, 1, .15), core: new T.IcosahedronGeometry(.8, 1) };
V3.ultX.alord = async (e, v) => {
  const c = '#7dff6a', [x, y, z] = xyz(e.from), save = { ...K.view() }, all = [[x, z], ...e.hits.map(h => K.X(h[1]))], cx = all.reduce((a, p) => a + p[0], 0) / all.length, cz = all.reduce((a, p) => a + p[1], 0) / all.length,
    asp = innerWidth / innerHeight, far = cl(Math.max(30, ...all.map(p => (Math.abs(p[0] - cx) + 3) / (.287 * asp)), ...all.map(p => (Math.abs(p[1] - cz) + 2.5) / .367)), 30, 64);
  K.dim('#011408', .85, 400); gradeTo(.55, 500); await look([cx, cz + 1.1], far, 360); v.act = 1;
  M.pose(v.g, { r: 2.4, l: 2.4, lean: -.25, flap: .75, glow: 3 }); sfx('arcane', { at: e.from, r: .55, g: 1.6 }); sfx('ultrise', { g: 1.2 }); sigil(x, y, z, c, 1500); K.pillar(x, y, z, c, 22, 1400); column(x, y, z, '#eaffe4', .12, 30, 1200, { spin: 2, o: 1 });
  /* the iris */
  const I = iris(), ig = new T.Group(), hx = new T.Mesh(I.hex, add(c, 0)), to = new T.Mesh(I.tor, add('#eaffe4', 0)), cr = new T.Mesh(I.core, add('#eaffe4', 0)), bl = [];
  hx.rotation.x = to.rotation.x = -P2; ig.add(hx, to, cr); for (let i = 0; i < 6; i++) { const b = new T.Mesh(I.blade, add(c, 0)); b.rotation.set(-P2, 0, i / 6 * 6.283); b.a = i / 6 * 6.283; ig.add(b); bl.push(b) }
  const mx = cx, mz = cz; ig.position.set(mx, 9, mz + 2.5); K.scene.add(ig); lightAt(c, mx, 8, mz); lightTo(6, 500);
  /* target locks */
  const tg = e.hits.map(([id, pos]) => { const [a, h, b] = xyz(pos), m = new T.Mesh(K.DISC, add(c, 0, tx().reticle)); m.position.set(a, h + .12, b); m.renderOrder = 4; K.scene.add(m); return { a, h, b, m, pos } }).sort((u, w) => u.a - w.a);
  tg.forEach((r, i) => later(Math.min(i, 8) * 45, () => sfx('click', { r: 1.7 + i * .06, g: .4 })));
  await K.tw(460, t => { const k = out3(t); hx.material.opacity = .9 * k; to.material.opacity = .8 * k; hx.rotation.z = t * 2; to.rotation.z = -t * 3; bl.forEach(b => { b.material.opacity = .7 * k; b.position.set(Math.cos(b.a) * (3.4 - 1.2 * k), 0, Math.sin(b.a) * (3.4 - 1.2 * k)) }); ig.scale.setScalar(.3 + .7 * k);
    tg.forEach((r, i) => { const s = cl(t * 2.2 - i * .04); r.m.scale.setScalar(2.6 - 1.7 * out3(s)); r.m.rotation.y = t * 4; r.m.material.opacity = .95 * s }) });
  /* singularity charge */
  sfx('arcane', { r: .4, g: 1.4 }); gradeTo(.55, 140); await K.tw(220, t => { cr.material.opacity = t; cr.scale.setScalar(.2 + 1.2 * t); bl.forEach(b => b.position.set(Math.cos(b.a) * (2.2 - t * 1.4), 0, Math.sin(b.a) * (2.2 - t * 1.4))); hx.rotation.z = 2 + t * 6 });
  /* the rake */
  const D = 20, cp = tg.length ? [new T.Vector3(-D, tg[0].h, tg[0].b), ...tg.map(r => new T.Vector3(r.a, r.h, r.b)), new T.Vector3(D, tg[tg.length - 1].h, tg[tg.length - 1].b)] : [new T.Vector3(-D, .4, -4), new T.Vector3(0, .4, 3), new T.Vector3(D, .4, -2)];
  const path = new T.CatmullRomCurve3(cp, false, 'catmullrom', .3), beam = new T.Group(), st = tx().streak.clone(); st.needsUpdate = true; st.repeat.set(3, 2);
  const outer = new T.Mesh(CYL, add(c, .85, st)), inner = new T.Mesh(CYL, add('#f0fff2', 1)), boil = new T.Mesh(K.DISC, add(c, .9, halo())), sl = spr(K.BEAMT, c, .9); outer.scale.set(1.6, 22, 1.6); inner.scale.set(.45, 22, .45); boil.scale.setScalar(2.8); boil.position.y = .1; sl.center.set(.5, 0); sl.scale.set(4, 22, 1); beam.add(outer, inner, boil, sl); K.scene.add(beam);
  K.flash(c, .65, 380); flashKick(1.95); gradeTo(.9, 300); K.quake(.45, 1400); sfx('fire', { g: 1.25, r: .58 }); sfx('ulthit', { g: .8, r: 1.2 }); lightTo(16, 80);
  let n = 0, hit = 0; const segs = cp.length - 1, pos = new T.Vector3();
  await K.tw(1350, t => { path.getPoint(t, pos); beam.position.copy(pos); st.offset.set(t * 3, -t * 14); boil.rotation.y = t * 9; boil.scale.setScalar(2.6 + Math.sin(t * 60) * .3); lightAt(c, pos.x, pos.y + 2.5, pos.z);
    while (hit < tg.length && t * segs >= hit + 1) { const r = tg[hit++]; r.m.material.color.copy(lin('#ffffff')); K.shock(r.a, r.h, r.b, c, 1.9, 360); K.pillar(r.a, r.h, r.b, '#eaffe4', 6, 420); K.burst(r.a, r.h + .8, r.b, c, 12, 1.2); sfx('gun', { at: r.pos, r: .65, g: .5 }); K.wall(r.a, r.h, r.b, c, 1.6, 1.4, 380) }
    if (++n % 3 === 0) { K.burst(pos.x, pos.y + .4, pos.z, c, R ? 2 : 6, 1.2); const s = new T.Mesh(K.DISC, add(c, .8, halo())), sx = pos.x, sy = pos.y, sz = pos.z; s.renderOrder = 2; run(s, 2400, (u, m) => { m.position.set(sx, sy + .06, sz); m.scale.setScalar(1.4 * (1 - u * .4)); m.material.color.copy(lin('#eaffe4')).lerp(lin('#0a5a10'), Math.min(1, u * 2)); m.material.opacity = .8 * (1 - u) }) }
    if (n % 10 === 0) { K.debris(pos.x, pos.y, pos.z, 2, '#3a4a3a', 3); sfx('boom', { g: .3, r: 1.2 }) } });
  /* pinch off and cloak */
  sfx('ulthit', { g: 1.2 }); const fade = [ig, ...tg.map(r => r.m)];
  await K.tw(300, t => { outer.scale.set(1.6 * (1 - t), 22, 1.6 * (1 - t)); inner.scale.set(.45 * (1 - t) + .02, 22, .45 * (1 - t) + .02); sl.material.opacity = .9 * (1 - t); boil.material.opacity = .9 * (1 - t); ig.scale.setScalar(1 - t * .9); fade.forEach(o => o.traverse(m => { if (m.material) m.material.opacity *= .82 })) });
  K.scene.remove(beam); beam.children.forEach(o => o.material.dispose()); st.dispose(); K.scene.remove(ig); ig.traverse(o => o.material?.dispose()); tg.forEach(r => { K.scene.remove(r.m); r.m.material.dispose() });
  finish(500); K.release(); const V = K.view(), a = { ...V }; if (!V3.freeCam) K.tw(500, t => { const k = K.sEase(t); V.x = a.x + (save.x - a.x) * k; V.z = a.z + (save.z - a.z) * k; V.d = a.d + (save.d - a.d) * k }) };

/* =====================================================================================================
   DEVOUR: crouch, a roar that ripples the floor three tiles out, a spectral T-rex skull bites the zone shut
   ===================================================================================================== */
let SK = null; const skull = () => {
  if (SK) return SK; const bone = keep(add('#ff5a14', .28)), edge = keep(new T.LineBasicMaterial({ color: lin('#ffc06a').multiplyScalar(1.6), transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })), fang = keep(add('#fff0c0', .95)), top = new T.Group(), low = new T.Group(), g = new T.Group();
  const box = (grp, mt, s, p, r = [0, 0, 0]) => { const geo = new T.BoxGeometry(...s), m = mt === edge ? new T.LineSegments(new T.EdgesGeometry(geo), edge) : new T.Mesh(geo, mt); if (mt === bone) { const l = new T.LineSegments(new T.EdgesGeometry(geo), edge); m.add(l) } m.position.set(...p); m.rotation.set(...r); grp.add(m); return m };
  /* upper jaw hinged at the back (z=0), snout toward +z */
  box(top, bone, [2.6, 1.1, 1.6], [0, .55, .3]); box(top, bone, [2, .8, 2.2], [0, .45, 2.1], [.08, 0, 0]); box(top, bone, [1.4, .55, 1.4], [0, .38, 3.6], [.12, 0, 0]); box(top, bone, [.5, .5, 1.2], [0, 1.25, -.2], [-.4, 0, 0]);
  const eyeG = new T.SphereGeometry(.26, 10, 8), em = keep(add('#ff2a0a', 1)); for (const sd of [-1, 1]) { const e = new T.Mesh(eyeG, em), h = new T.Sprite(keep(new T.SpriteMaterial({ map: halo(), color: lin('#ff3a0a').multiplyScalar(2), transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }))); h.scale.setScalar(1.6); e.position.set(sd * .95, .85, .9); e.add(h); top.add(e) }
  const fg = new T.ConeGeometry(.15, .8, 5).rotateX(Math.PI), lfg = new T.ConeGeometry(.13, .7, 5);
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, j = Math.floor(i / 2), m = new T.Mesh(fg, fang); m.position.set(s * (.85 - j * .1), -.3, .9 + j * .55); top.add(m) }
  box(low, bone, [2.2, .45, 1.2], [0, -.22, .4]); for (const sd of [-1, 1]) box(low, bone, [.45, .4, 3.7], [sd * .75, -.2, 2.1], [0, -sd * .14, 0]); 
  for (let i = 0; i < 10; i++) { const s = i % 2 ? 1 : -1, j = Math.floor(i / 2), m = new T.Mesh(lfg, fang); m.position.set(s * (.75 - j * .1), .2, 1 + j * .6); low.add(m) }
  g.add(top, low); return SK = { g, top, low, mats: [bone, edge, fang] };
};
V3.ultX.zlord = async (e, v) => {
  const c = '#ff8a2a', [x, y, z] = xyz(e.from), s0 = v.g.scale.clone(), lab = (sx, sy) => v.g.scale.set(s0.x * sx, s0.y * sy, s0.z * sx);
  await open(e, v, c, { d: 20, g: 340, dimC: '#180700', dimA: .72, grade: .78 });
  /* crouch while the ground starts to shake */
  sfx('crumble', { at: e.from, r: .45, g: 1 }); lightAt('#ff4a08', x, y + 2, z); lightTo(8, 400); K.quake(.25, 360);
  await K.tw(320, t => lab(1 + .14 * K.sEase(t), 1 - .16 * K.sEase(t)));
  /* the roar */
  sfx('baron_call', { at: e.from, r: .48, g: 2 }); sfx('wolf_call', { at: e.from, r: .42, g: 1.5 }); sfx('boom', { at: e.from, r: .45, g: 1.5 }); K.flash(c, .6, 420); flashKick(1.7); K.quake(1.45, 1300);
  const cam = K.cam; if (!R) K.tw(520, t => { cam.fov = 32 + 4.5 * Math.sin(t * Math.PI) * (1 - t * .3); cam.updateProjectionMatrix() }).then(() => { cam.fov = 32; cam.updateProjectionMatrix() });
  K.tw(260, t => lab(1.14 - .22 * out3(t), .84 + .36 * out3(t)));
  for (let i = 0; i < 3; i++) later(i * 110, () => { ring(x, y + 1.6, z, i % 2 ? '#ffd07a' : c, 4 + i * 2, 700, P2 - .25); K.wall(x, y, z, c, 4.5 + i * 1.3, 2 - i * .35, 700) });
  K.rays(x, y + .5, z, c, 13, 1000); K.debris(x, y, z, 16, '#4a3a2a', 7);
  /* the floor ripples outward, three tiles */
  const tiles = G.t.map((t, k) => k).filter(k => (G.t[k] === LAND || G.t[k] === WALL) && dist(k, e.from) <= 3 && dist(k, e.from) > 0), im = new T.InstancedMesh(K.RG, add('#ffb04a', .9), Math.max(1, tiles.length)), dm = new T.Object3D(); im.renderOrder = 3; im.frustumCulled = false;
  run(im, 900, (t, m) => { tiles.forEach((k, i) => { const [a, h, b] = xyz(k), d = dist(k, e.from), w = cl((t * 900 - d * 90) / 360), up = Math.sin(w * Math.PI); dm.position.set(a, h + .06 + up * .55, b); dm.scale.setScalar(.6 + up * .5); dm.rotation.set(0, 0, 0); dm.updateMatrix(); m.setMatrixAt(i, dm.matrix) }); m.instanceMatrix.needsUpdate = true; m.material.opacity = .9 * (1 - t * .7) });
  if (!R) tiles.forEach(k => { const d = dist(k, e.from); if ((k * 7) % 3 === 0) later(d * 90 + 120, () => { const [a, h, b] = xyz(k); K.puff(a, h + .2, b, '#8a7a6a', .9, 700, 1) }) });
  const stag = (e.fall || []).map(([id]) => V3.VU.get(id)).filter(Boolean);
  K.tw(700, t => stag.forEach((u, i) => u.g.rotation.z = Math.sin(t * 22 + i) * .22 * (1 - t))).then(() => stag.forEach(u => u.g.rotation.z = 0));
  await V3.wait(240);
  /* the spectral jaws */
  const S = skull(), yaw = Math.atan2(0 - 0, 1); S.g.position.set(x - 2.6, y + 3.6, z - .6); S.g.rotation.set(.18, P2, 0, 'YXZ'); S.g.scale.setScalar(.01); S.mats[0].opacity = .28; S.mats[1].opacity = .9; S.mats[2].opacity = .95; K.scene.add(S.g); lightTo(16, 300); sfx('wolf_call', { at: e.from, r: .35, g: 1.2 });
  await K.tw(360, t => { const k = out3(t); S.g.scale.setScalar(.01 + 1.45 * k); S.top.rotation.x = -.8 * k; S.low.rotation.x = .75 * k; S.g.position.y = y + 3.6 + .5 * k });
  /* crunch */
  await K.tw(110, t => { const k = ease3(t); S.top.rotation.x = -.8 * (1 - k); S.low.rotation.x = .75 * (1 - k); S.g.position.y = y + 4.1 - 1.4 * k; S.g.position.x = x - 2.6 + .8 * k });
  sfx('fleshbig', { at: e.from, r: .6, g: 1.6 }); sfx('mace', { at: e.from, r: .55, g: 1.4 }); sfx('wolf_atk', { at: e.from, r: .5, g: 1.3 }); sfx('ulthit', { at: e.from, g: 1.3 });
  flashKick(2.25); K.flash('#ff4a10', .85, 420); K.quake(1, 600); K.shock(x, y, z, '#ff5a1a', 5, 600);
  for (const [, pos] of e.hits) { const [a, h, b] = xyz(pos); K.pillar(a, h, b, '#ff2a0a', 6, 520); K.burst(a, h + .8, b, '#7a0806', 24, 1.6); K.shock(a, h, b, '#ff5a1a', 1.6, 480); for (let i = 0; i < (R ? 1 : 3); i++) later(80 + i * 60, () => comet([a, h + 1, b], [x, y + 1.6, z], i % 2 ? '#ff8a2a' : '#8fe07c', 420, 1.6, .6)) }
  if (e.hits.length) later(520, () => { K.pillar(x, y, z, '#8fe07c', 5, 520); K.shock(x, y, z, '#8fe07c', 2, 520); sfx('drink', { at: e.from, r: .75 }) });
  await K.tw(220, t => { S.g.position.y = y + 2.7 - .2 * Math.sin(t * 3.14); lab(1 + .08 * Math.sin(t * 3.14), 1 - .06 * Math.sin(t * 3.14)) }); lab(1, 1);
  /* the skull dissolves into embers */
  embers(x, y + 2, z, c, 70, 2.5, 1200, 3); finish(600);
  await K.tw(420, t => { S.mats[0].opacity = .28 * (1 - t); S.mats[1].opacity = .9 * (1 - t); S.mats[2].opacity = .95 * (1 - t); S.g.position.y = y + 2.7 + t * .8 });
  K.scene.remove(S.g); v.g.scale.copy(s0); K.release() };

/* =====================================================================================================
   PRIMORDIAL RAIN: the Lord rises on a whirlpool, a maelstrom opens in the sky, a tsunami ring
   sweeps the hall, then the rain (scene.js rainTick) takes over. 3-layer floods become waterspouts.
   ===================================================================================================== */
let WV = null; const waveGeo = () => WV ??= new T.LatheGeometry([[.84, 0], [.88, .2], [.93, .55], [.97, .85], [1.01, 1], [1.05, 1.02], [1.08, .93], [1.07, .82]].map(([a, b]) => new T.Vector2(a, b)), 56);
V3.ultX.flord = async (e, v) => {
  const c = '#3fd4e0', [x, y, z] = xyz(e.from), save = { ...K.view() }, r = v.root.position, ry = r.y;
  await open(e, v, c, { d: 26, g: 340, dimC: '#011018', dimA: .68, grade: .8 });
  M.pose(v.g, { r: 2.6, l: 2.6, lean: -.3 }); sfx('splashbig', { at: e.from, r: .55, g: 1.5 }); sfx('arcane', { at: e.from, r: .5, g: 1.2 });
  lightAt(c, x, y + 3, z); lightTo(10, 400);
  /* whirlpool pedestal and the rise */
  column(x, y, z, '#7fe8ff', 1.3, 3, 1500, { geo: CONE, spin: 7, o: .85, map: tx().streak }); column(x, y, z, c, 2, 1.2, 1500, { geo: CONE, spin: -5, o: .6 });
  /* the sky maelstrom */
  const mt = tx().streak.clone(); mt.needsUpdate = true; mt.repeat.set(7, 1); const mael = new T.Group(), cone = new T.Mesh(tmp(new T.ConeGeometry(9, 5, 48, 1, true).rotateX(Math.PI)), add('#2aa8d0', 0, mt)), eye = new T.Mesh(K.DISC, add('#bff8ff', 0, halo())); cone.position.y = 3; eye.scale.setScalar(4); mael.add(cone, eye); mael.position.set(x, y + 6.5, z + 2.5); K.scene.add(mael);
  const spin = K.tw(2400, t => { cone.rotation.y = t * 5; mt.offset.set(t * 3, -t * .5); eye.rotation.y = -t * 3 });
  await K.tw(460, t => { const k = out3(t); r.y = ry + .9 * k; cone.material.opacity = .75 * k; eye.material.opacity = .8 * k; mael.scale.setScalar(.4 + .6 * k); if (Math.random() < .25 && !R) { const a = Math.random() * 6.3; K.bolt(x + Math.cos(a) * 8, y, z + Math.sin(a) * 6, '#8fd8ff', 220) } });
  for (let i = 0; i < 3; i++) later(i * 90, () => { const a = Math.random() * 6.3; K.bolt(x + Math.cos(a) * 5, y, z + Math.sin(a) * 4, '#cfefff', 260) }); sfx('boom', { r: .7, g: .8 }); flashKick(1.6);
  /* the slam and the tsunami */
  M.pose(v.g, { r: -.4, l: -.4, lean: .4 }); await K.tw(110, t => r.y = ry + .9 * (1 - ease3(t)));
  K.flash('#bfe8ff', .72, 380); flashKick(2.1); sfx('boom', { r: .48, g: 1.4 }); sfx('splashbig', { r: .5, g: 1.6 }); K.quake(.95, 1200); K.shock(x, y, z, c, 9, 1100); K.rays(x, y, z, '#bfe8ff', 11, 900); lightTo(16, 80);
  const wv = new T.Group(), crest = new T.Mesh(waveGeo(), add('#bff8ff', .95, tx().foam)), body = new T.Mesh(waveGeo(), add('#1aa0c0', .45)); body.scale.set(.985, .8, .985); wv.add(crest, body); wv.position.set(x, .02, z);
  const hits = e.hits.map(([id, pos]) => { const [a, h, b] = xyz(pos); return { a, h, b, pos, d: Math.hypot(a - x, b - z) } }).sort((u, w) => u.d - w.d); let hi = 0;
  look(e.from, 34, 900);
  await run(wv, 1300, (t, m) => { const R0 = 1 + 24 * Math.pow(t, .8); m.scale.set(R0, 3.4 * (1 - t * .5), R0); crest.material.opacity = .95 * (1 - t * t); body.material.opacity = .45 * (1 - t); lightAt(c, x, y + 2, z + R0 * .5);
    while (hi < hits.length && hits[hi].d <= R0) { const u = hits[hi++]; K.wall(u.a, u.h, u.b, '#bff8ff', 1.4, 2.4, 520); K.pillar(u.a, u.h, u.b, '#cfefff', 7, 380); K.burst(u.a, u.h + .5, u.b, '#bfe8ff', 14, 1.4); sfx('splash', { at: u.pos, g: .9 }); if (hi < 5) K.bolt(u.a, u.h, u.b, '#8fd8ff', 280) } });
  /* the maelstrom dissolves into the rain */
  finish(800); K.tw(500, t => { cone.material.opacity = .75 * (1 - t); eye.material.opacity = .8 * (1 - t) }).then(async () => { await spin; K.scene.remove(mael); mael.children.forEach(o => o.material.dispose()); cone.geometry.dispose(); mt.dispose() });
  r.y = ry; K.release(); await V3.wait(160); if (!V3.freeCam) K.tw(600, t => { const k = K.sEase(t), V = K.view(); V.d = 34 + (Math.max(save.d, 18) - 34) * k }) };
/* a 3-layer flood: a waterspout erupts from the victim */
V3.ultX.flood = async (e) => { const [x, y, z] = xyz(e.k), c = '#3fd4e0';
  sfx('splashbig', { at: e.k, r: .6, g: 1.6 }); sfx('boom', { at: e.k, r: .6, g: 1 }); flashKick(2.25); K.bolt(x, y, z, '#cfefff', 320); K.flash('#8fd8ff', .45, 300);
  column(x, y, z, '#7fe8ff', .9, 9, 900, { geo: CONE, spin: 12, o: .9 }); column(x, y, z, c, 1.6, 6, 800, { geo: CONE, spin: -8, o: .55 }); K.shock(x, y, z, c, 2.6, 700); K.wall(x, y, z, '#bff8ff', 2, 2.6, 600);
  for (let i = 0; i < (R ? 1 : 4); i++) later(i * 110, () => K.burst(x, y + 1 + i * 1.5, z, '#bfe8ff', 14, 1.6)); await V3.wait(380) };

/* =====================================================================================================
   FAE FLIGHT: a moonbeam, a petal cocoon, giant moth-queen wings unfurl. The wings stay for all three
   turns (fxTick), flapping, shedding petals and lighting the floor beneath her.
   ===================================================================================================== */
let WG = null; const wingGeo = () => { if (WG) return WG; const uvFix = g => { g.computeBoundingBox(); const b = g.boundingBox, u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, (p.getX(i) - b.min.x) / (b.max.x - b.min.x), (p.getY(i) - b.min.y) / (b.max.y - b.min.y)); return g };
  const f = new T.Shape(); f.moveTo(0, 0); f.bezierCurveTo(.6, .9, 1.5, 1.6, 2.4, 1.5); f.bezierCurveTo(2.6, 1.1, 2.3, .5, 1.6, .1); f.bezierCurveTo(1, -.1, .4, -.1, 0, 0);
  const h = new T.Shape(); h.moveTo(0, 0); h.bezierCurveTo(.8, -.1, 1.6, -.5, 1.5, -1); h.bezierCurveTo(1.4, -1.5, 1.2, -2.1, 1.3, -2.5); h.bezierCurveTo(.9, -2, .7, -1.4, .3, -.8); h.bezierCurveTo(.1, -.5, 0, -.2, 0, 0);
  return WG = { f: uvFix(new T.ShapeGeometry(f, 16)), h: uvFix(new T.ShapeGeometry(h, 16)) } };
const RIGS = new Map();
const mkRig = v => { const W = wingGeo(), g = new T.Group(), mat = add('#c8a8c8', .7, tx().wing), edge = add('#ff9be8', .25, halo()), side = []; g.mat = mat; g.edge = edge;
  for (const s of [1, -1]) { const pv = new T.Group(), f = new T.Mesh(W.f, mat), h = new T.Mesh(W.h, mat), gl = new T.Mesh(W.f, edge); f.scale.x = h.scale.x = gl.scale.x = s; gl.scale.set(s * 1.12, 1.15, 1); gl.position.z = -.02; pv.add(gl, f, h); pv.s = s; g.add(pv); side.push(pv) }
  const fl = new T.Mesh(K.DISC, add('#ff9be8', .55, halo())); fl.renderOrder = 2; g.floor = fl; K.scene.add(fl);
  const pet = new T.InstancedMesh(K.FTH, add('#ffc4f0', .9), 18); pet.frustumCulled = false; pet.P = Array.from({ length: 18 }, (_, i) => [0, -9, 0, Math.random() * 6, i]); K.scene.add(pet); g.pet = pet;
  g.side = side; g.open = 0; g.flare = 0; g.fold = 0; g.landed = 0; g.landing = 0; g.wait = 0; return g };
const setWings = (g, open, flap) => g.side.forEach(p => p.rotation.set(0, p.s * (1.35 - 1.05 * open), p.s * flap * open));
const freeRig = (id, g) => { g.parent?.remove(g); K.scene.remove(g.floor); K.scene.remove(g.pet); g.mat.dispose(); g.edge.dispose(); g.floor.material.dispose(); g.pet.material.dispose(); g.pet.dispose?.(); RIGS.delete(id) };
const dm2 = new T.Object3D();
V3.ultX.ylord = async (e, v) => {
  v.act = 1; const c = '#ff9be8', [x, y, z] = xyz(e.from), r = v.root.position, ry = r.y, lift = yOfLift(v);
  await open(e, v, c, { d: 15, g: 320, dimC: '#120416', dimA: .68, grade: .85 });
  M.pose(v.g, { r: 2.4, l: 2.4, lean: -.15 }); sfx('wing', { at: e.from, g: 1.6, r: 1.2 }); sfx('arcane', { at: e.from, r: 1.35, g: 1.2 }); lightAt(c, x, y + 4, z); lightTo(10, 400);
  /* moonbeam */
  const mb = new T.Mesh(CONE, add('#d890ff', 0, tx().rise)); mb.position.set(x, y, z); mb.scale.set(2.2, 18, 2.2); K.scene.add(mb);
  /* petal cocoon */
  const N = R ? 20 : 110, pet = new T.InstancedMesh(K.FTH, add('#ffc4f0', .95), N); pet.frustumCulled = false; K.scene.add(pet);
  const rig = RIGS.get(v.id) || mkRig(v); RIGS.set(v.id, rig); rig.open = 0; v.root.add(rig); rig.position.set(0, v.tall * .62, -.12); rig.scale.setScalar(v.tall / 2.4); setWings(rig, 0, 0);
  await K.tw(560, t => { mb.material.opacity = .45 * K.sEase(Math.min(1, t * 2)); for (let i = 0; i < N; i++) { const a = i * .55 + t * 9, h = (i / N) * 3 * Math.min(1, t * 1.6), rad = .9 - (i / N) * .3 + (1 - t) * .4; dm2.position.set(x + Math.cos(a) * rad, y + .1 + h, z + Math.sin(a) * rad); dm2.rotation.set(a, t * 6 + i, 0); dm2.scale.setScalar(1.2); dm2.updateMatrix(); pet.setMatrixAt(i, dm2.matrix) } pet.instanceMatrix.needsUpdate = true });
  /* the cocoon bursts, she rises, the wings unfurl and give one great downstroke */
  K.flash(c, .68, 460); flashKick(1.85); sfx('wing', { at: e.from, r: .85, g: 1.8 }); sfx('coin', { at: e.from, r: 1.75, g: 1.1 }); sfx('ulthit', { at: e.from, r: 1.3, g: .8 }); lightTo(14, 80);
  K.rays(x, y + 1, z, c, 9, 900); K.burst(x, y + 1.4, z, '#ffe6f6', 30, 1.8); for (let i = 0; i < 2; i++) later(i * 150, () => K.shock(x, y, z, i ? '#c04cff' : c, 4.2 - i, 700));
  const bp = Array.from({ length: N }, () => [Math.random() * 6.3, 1 + Math.random() * 2.5, Math.random() * 2.5]);
  await K.tw(620, t => { const k = out3(t); r.y = ry + lift * k; rig.open = k; setWings(rig, k, k < 1 ? .6 * Math.sin(t * Math.PI * 1.5) : 0); mb.material.opacity = .45 * (1 - t);
    for (let i = 0; i < N; i++) { const [a, sp, up] = bp[i]; dm2.position.set(x + Math.cos(a) * sp * k * 2, y + 1 + up * k, z + Math.sin(a) * sp * k * 2); dm2.rotation.set(t * 8 + i, a, 0); dm2.scale.setScalar(1.2 * (1 - t)); dm2.updateMatrix(); pet.setMatrixAt(i, dm2.matrix) } pet.instanceMatrix.needsUpdate = true });
  K.scene.remove(mb); mb.material.dispose(); K.scene.remove(pet); pet.material.dispose(); pet.dispose?.();
  K.wall(x, y, z, '#ffd6f2', 2.4, 3, 700); finish(600); rig.open = 1; await V3.wait(240); K.release() };
const yOfLift = v => v.u.wing > 0 ? .75 : 0;
/* Fae Flight ends (core 'land' event): she drifts down while the wings fold, and a petal ring settles under her */
V3.ultX.land = async (e, v) => { const g = RIGS.get(v.id), r = v.root.position, fy = K.yOf(v.u.pos), y0 = r.y; sfx('wing', { at: v.u.pos, g: 1.1, r: .8 });
  if (!g) { r.y = fy; return } g.landing = 1; g.flare = .6; const f0 = g.fold;
  try { await K.tw(560, t => { const k = K.sEase(t); g.fold = f0 + (.97 - f0) * k; r.y = y0 + (fy - y0) * k }) } finally { g.landing = 0; g.landed = 1 }
  K.shock(r.x, fy, r.z, '#ff9be8', 1.4, 460); K.burst(r.x, fy + .3, r.z, '#ffd6f2', R ? 3 : 10, .6); r.y = fy };
/* a hit on her while she flies: the wings flare white and shed a ring of petals instead of the blue dome */
V3.ultX.ward = async (e, v) => { const g = RIGS.get(v.id), r = v.root.position; if (g) g.flare = 1; K.burst(r.x, r.y + 1.4, r.z, '#ffd6f2', R ? 4 : 14, 1); K.shock(r.x, r.y - .7, r.z, '#ff9be8', 1.6, 420); await V3.wait(e.d ? 140 : 80) };

/* ---------- lingering: fae wings, soak rings, the open gate, exposure grade ---------- */
const SOAK = new Map(), SOAKG = new T.TorusGeometry(.55, .028, 6, 32); let SOAKM = null;
V3.fxTick = (dt, t) => {
  const R3 = K.R3; kick = 1 + (kick - 1) * Math.exp(-dt * 7); const ex = gradeV * kick; if (ex !== 1 || !K.rainOn) R3.toneMappingExposure = (K.rainOn ? R3.toneMappingExposure : (V3.exp0 || 1.25)) * ex;
  if (!G || K.view().demo) { if (RIGS.size || SOAK.size) V3.fxReset(); return }
  /* fae wings while u.wing lasts, then they fold away */
  for (const [id, g] of RIGS) { const v = V3.VU.get(id), live = v && G.U.includes(v.u); if (live && v.u.wing > 0) g.wait = 0; else if (live && !g.landed) g.wait = (g.wait || 0) + dt; const on = live && (v.u.wing > 0 || g.landing || (!g.landed && g.wait < 6));
    if (v && g.parent !== v.root) { v.root.add(g); g.position.set(0, v.tall * .62, -.12); g.scale.setScalar(v.tall / 2.4) }
    if (!on) g.fold += dt * 2.2; if (g.fold >= 1 || !v) { freeRig(id, g); continue }
    g.rotation.y = v.g.rotation.y; g.flare = Math.max(0, g.flare - dt * 2.5); const fk = 1 - g.fold, fl = R ? .12 : .2 + Math.sin(t * 3.4 + id) * .32;
    setWings(g, g.open * fk, fl); g.mat.opacity = .7 * fk; g.mat.color.copy(lin('#c8a8c8')).multiplyScalar(1 + g.flare * 2); g.edge.opacity = (.2 + .1 * Math.sin(t * 2) + g.flare * .6) * fk;
    const r = v.root.position, fy = K.yOf(v.u.pos) + .06; g.floor.position.set(r.x, Math.min(fy, r.y + .06), r.z); g.floor.scale.setScalar(1.6 + Math.sin(t * 2) * .1); g.floor.material.opacity = .5 * fk * Math.min(1, g.open * 2);
    const pp = g.pet; for (const q of pp.P) { q[1] -= dt * (.6 + (q[4] % 3) * .2); if (q[1] < fy - .2) { if (g.open > .5 && fk > .5 && !R) { const a = Math.random() * 6.3; q[0] = r.x + Math.cos(a) * 1.4; q[2] = r.z + Math.sin(a) * .8; q[1] = r.y + v.tall * .7 + Math.random() } else q[1] = -9 } q[3] += dt * 3;
      dm2.position.set(q[0] + Math.sin(q[3]) * .2, q[1], q[2]); dm2.rotation.set(q[3], q[3] * .7, 0); dm2.scale.setScalar(q[1] < -5 ? 0 : 1); dm2.updateMatrix(); pp.setMatrixAt(q[4], dm2.matrix) } pp.instanceMatrix.needsUpdate = true }
  /* a winged Lord with no rig yet (loaded game, or the cast was skipped) gets her wings at once */
  for (const v of V3.VU.values()) if (v.u.wing > 0 && !RIGS.has(v.id) && v.u.k === 'lord' && !v.act && !V3.cutT) { const g = mkRig(v); g.open = 1; RIGS.set(v.id, g) }
  /* soak rings: one glistening ring per layer of rain on a unit */
  SOAKM ??= keep(add('#7fe8ff', .7));
  for (const v of V3.VU.values()) { const n = G.rain && v.u.soak ? v.u.soak.n : 0; let L = SOAK.get(v.id); if (!n && !L) continue; L ??= []; while (L.length < n) { const m = new T.Mesh(SOAKG, SOAKM); m.renderOrder = 3; K.scene.add(m); L.push(m) } while (L.length > n) K.scene.remove(L.pop()); if (!L.length) { SOAK.delete(v.id); continue } SOAK.set(v.id, L);
    const r = v.root.position; L.forEach((m, i) => { m.position.set(r.x, r.y + .35 + i * .28 + Math.sin(t * 2 + i) * .05, r.z); m.rotation.set(P2 + Math.sin(t * 1.3 + i * 2) * .25, 0, t * (i ? -1 : 1)); m.scale.setScalar(v.tall * .32 + i * .08) }) }
  for (const [id, L] of SOAK) if (!V3.VU.has(id)) { L.forEach(m => K.scene.remove(m)); SOAK.delete(id) }
  /* an open gate spins until the starfall closes it; if that never comes, it closes itself */
  if (GATE) { spinGate(GATE.g, t * .8); if (performance.now() - (GATE.t0 || 0) > 12000) { closeGate(); K.release() } }
};
V3.fxReset = () => { for (const [id, g] of RIGS) freeRig(id, g); for (const [, L] of SOAK) L.forEach(m => K.scene.remove(m)); SOAK.clear(); V3.ultX.abort() };
/* the same helpers for itemfx.js (shop item effects), so both share one grade, one light and one style */
V3.ultX.kit = { gradeTo, flashKick, lightAt, lightTo, look, finish, embers, comet, column, ring, sigil, run, tmp, add, spr, canvas, wrap, xyz, later, tx, keep, lin, out3, ease3, seg, cl, CYL, CONE, TOR };
}
