/* World layer (Patch 3.2): time of day per game phase, the phase-change beat, the fountain ring,
   tower and Nexus range outlines with the -70% tank badge, and the tower target telegraph.
   Visual only: nothing here changes the rules. scene.js calls V3.worldTick each frame (before rainTick, so the
   rain and the ultimates multiply on top of the phase look), V3.onSync after every board sync, V3.onMarks after
   every selection, V3.onHeal on heal events and V3.worldReset on a new game. All of it is rebuilt only when the
   board changes; per frame it only blends a few numbers and moves at most a dozen reticles. */
{
const T = THREE, K = V3.kit, R = K.reduce, lin = c => new T.Color(c).convertSRGBToLinear();
const add = (c, o = 1, map) => new T.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false, map: map || null, side: T.DoubleSide });
const canvas = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return new T.CanvasTexture(c) };
const isDef = u => !!u && (u.k === 'b_core' || !!KIND[u.k]?.tower);

/* ================================ time of day ================================ */
/* sun: light colour, intensity, position. hemi: sky, ground, intensity. fog colour and density factor.
   exp: tone-mapping exposure. lamp: torch and core glow factor. emb: ember opacity. lt / sk: water light and sky sheen */
const LOOK = {
  orig: { sun: '#b9cdf0', si: 1.2, sp: [-14, 24, -9], sky: '#7f9cc4', gnd: '#2a0c08', hi: .3, fog: '#070405', fk: 1, exp: 1.25, lamp: 1, emb: .75, lt: 1, sk: [0, 0, 0] },
  /* early game: a pale golden dawn from the east, warm haze, torches burning low */
  0: { sun: '#ffd8a0', si: 2.7, sp: [18, 21, -7], sky: '#c4dcff', gnd: '#6a4a30', hi: .95, fog: '#3a3034', fk: .72, exp: 1.5, lamp: .5, emb: .25, lt: 1.75, sk: [.09, .08, .085] },
  /* mid game: a low crimson sunset from the west, long shadows, embers rising */
  1: { sun: '#ff6a28', si: 2.3, sp: [-24, 10, 3], sky: '#d07050', gnd: '#3a0e08', hi: .5, fog: '#300c04', fk: 1.05, exp: 1.3, lamp: 1, emb: .9, lt: 1.2, sk: [.17, .045, .006] },
  /* late game: night, cold moonlight with the violet tint of the Curse, torches blazing */
  2: { sun: '#a4b4ff', si: 1.05, sp: [-10, 26, -14], sky: '#2a3c7a', gnd: '#06040a', hi: .34, fog: '#010208', fk: 1.35, exp: .98, lamp: 1.6, emb: 1, lt: .38, sk: [.0, .012, .06] },
};
const mkState = L => ({ sun: lin(L.sun), si: L.si, sp: new T.Vector3(...L.sp), sky: lin(L.sky), gnd: lin(L.gnd), hi: L.hi, fog: new T.Color(L.fog), fogL: lin(L.fog), fk: L.fk, exp: L.exp, lamp: L.lamp, emb: L.emb, lt: L.lt, sk: new T.Vector3(...L.sk) });
const S = {}; for (const k in LOOK) S[k] = mkState(LOOK[k]);
const cur = mkState(LOOK.orig); let from = null, to = S.orig, bt = 1, bms = 2000, shown = 'orig';
const lerpState = (a, b, k) => { cur.sun.lerpColors(a.sun, b.sun, k); cur.sky.lerpColors(a.sky, b.sky, k); cur.gnd.lerpColors(a.gnd, b.gnd, k); cur.fog.lerpColors(a.fog, b.fog, k); cur.fogL.lerpColors(a.fogL, b.fogL, k);
  for (const n of ['si', 'hi', 'fk', 'exp', 'lamp', 'emb', 'lt']) cur[n] = a[n] + (b[n] - a[n]) * k; cur.sk.lerpVectors(a.sk, b.sk, k);
  /* the sun travels on an arc, not a straight line: lift it through the middle of the blend */
  cur.sp.lerpVectors(a.sp, b.sp, k); cur.sp.y += Math.sin(k * Math.PI) * 8 };
const copyState = b => lerpState(b, b, 1);
const wantLook = () => !G || K.view().demo ? 'orig' : phaseOf(G.round);
V3.timeOfDay = () => shown;
/* blend to a phase look over ms (V3.speed shortens it, reduced motion keeps the fade: no motion involved) */
V3.worldBlend = (key, ms = 2000) => { key = String(key); if (!S[key]) return; if (key === shown && bt >= 1) return; from = mkState(LOOK.orig); Object.assign(from, { sun: cur.sun.clone(), sky: cur.sky.clone(), gnd: cur.gnd.clone(), fog: cur.fog.clone(), fogL: cur.fogL.clone(), sp: cur.sp.clone(), sk: cur.sk.clone(), si: cur.si, hi: cur.hi, fk: cur.fk, exp: cur.exp, lamp: cur.lamp, emb: cur.emb, lt: cur.lt }); to = S[key]; shown = key; bt = 0; bms = Math.max(1, ms / V3.speed) };
const snap = key => { key = String(key); to = S[key]; shown = key; bt = 1; copyState(to) };
let beat = 0;
V3.worldTick = (dt) => {
  if (FG.parent !== K.scene) K.scene.add(FG, TG, RG2);
  if (bt < 1) { bt = Math.min(1, bt + dt * 1000 / bms); const k = bt * bt * (3 - 2 * bt); lerpState(from, to, k) }
  const sc = K.scene, m = K.moon, h = K.hemi, w = K.water.material.uniforms;
  m.color.copy(cur.sun); m.intensity = cur.si; m.position.copy(cur.sp);
  if (h) { h.color.copy(cur.sky); h.groundColor.copy(cur.gnd); h.intensity = cur.hi }
  sc.fog.color.copy(cur.fog); sc.fog.density *= cur.fk; sc.background?.copy?.(cur.fog);
  w.lt.value = cur.lt; w.sk.value.copy(cur.sk); w.fc.value.set(cur.fogL.r * .6, cur.fogL.g * .6, cur.fogL.b * .6);
  V3.exp0 = cur.exp; V3.lampK = cur.lamp; if (K.embers) K.embers.material.opacity = cur.emb;
  tickWorld(dt);
};

/* ================================ the phase-change beat ================================ */
/* a band of light sweeps the hall like the line between day and dusk, a low bell and the light turns.
   under 2 s at normal speed; reduced motion keeps only the light change and the bell */
let BAND = null; const bandTex = () => BAND ??= canvas(256, 16, (q, w) => { const g = q.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.6, 'rgba(255,255,255,.28)'); g.addColorStop(.9, 'rgba(255,255,255,1)'); g.addColorStop(.96, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, w, 16) });
V3.phaseBeat = async e => {
  const ph = PHASE_N.indexOf(e?.s); if (ph < 1 || !G || K.view().demo) return; beat = 1;
  const col = ph === 1 ? '#ff8a3c' : '#7a8cff';
  try {
    V3.worldBlend(ph, 1800);
    V3.sfx('gong', { r: ph === 1 ? .62 : .45, g: .8 }); if (ph === 1) V3.sfx('ultrise', { r: .6, g: .45 }); else V3.sfx('wolf_call', { r: .7, g: .4, d: .35 });
    if (R) { await V3.wait(1800); return }
    K.flash(col, .22, 700);
    const m = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), add(col, 0, bandTex())); m.renderOrder = 4; m.frustumCulled = false;
    const V = K.view(), span = Math.max(30, V.d * 1.2), dir = ph === 1 ? -1 : 1;
    await K.temp(m, 1700, (t, o) => { const k = K.sEase(t); o.position.set(V.x - dir * span * (1 - 2 * k), .7, V.z); o.rotation.y = dir < 0 ? Math.PI : 0; o.scale.set(7, 1, span * 1.4); o.material.opacity = Math.min(1, Math.sin(t * Math.PI) * 1.6) * .9 });
    m.geometry.dispose();
  } finally { beat = 0 }
};

/* ================================ fountain ring ================================ */
const FG = new T.Group(); let fKey = '';
const CAUS = canvas(128, 128, (q, w) => { q.fillStyle = '#000'; q.fillRect(0, 0, w, w); q.globalCompositeOperation = 'lighter'; q.strokeStyle = 'rgba(255,255,255,.8)'; q.lineWidth = 3.4;
  for (let i = 0; i < 26; i++) { const x = (i * 37) % w, y = (i * 61) % w, r = 9 + (i * 13) % 22; q.beginPath(); q.ellipse(x, y, r, r * .7, i, 0, 7); q.stroke() }
  const g = q.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, w, w) });
CAUS.wrapS = CAUS.wrapT = T.RepeatWrapping; CAUS.center.set(.5, .5);
const FM = {}; const fMats = o => FM[o] ??= { fill: add('#' + new T.Color(PCOL[o]).lerp(new T.Color('#4fe6d2'), .55).getHexString(), .34, CAUS), ring: add(PCOL[o], .9) };
const dF = new T.Object3D();
const buildFount = () => {
  for (const m of [...FG.children]) { FG.remove(m); m.dispose?.() } if (!G || K.view().demo) return;
  for (const c of G.U.filter(u => u.k === 'b_core' && G.P[u.o]?.alive)) { const M = fMats(c.o), P = [];
    G.t.forEach((t, k) => { if (t !== VOID && dist(k, c.pos) === 1) { const [x, z] = K.X(k); P.push([x, K.yOf(k) + .045, z]) } }); if (!P.length) continue;
    /* one instanced draw for the water, one for the ripples, per Nexus */
    const f = new T.InstancedMesh(K.HG, M.fill, P.length), r = new T.InstancedMesh(K.RG, M.ring, P.length); f.renderOrder = r.renderOrder = 1; f.frustumCulled = r.frustumCulled = false; r.P = P;
    P.forEach((p, i) => { dF.position.set(...p); dF.scale.setScalar(1); dF.updateMatrix(); f.setMatrixAt(i, dF.matrix) }); FG.add(f, r) }
};
const tickFount = t => { for (const o in FM) { const M = FM[o]; M.fill.opacity = .5 + .14 * Math.sin(t * 1.6); if (!R) { M.fill.map.rotation = t * .12; M.fill.map.offset.set(Math.sin(t * .3) * .1, t * .04) } }
  const p = R ? .7 : (t * .42) % 1; for (const m of FG.children) if (m.P) { m.P.forEach((q, i) => { dF.position.set(q[0], q[1] + .01, q[2]); dF.scale.setScalar(.45 + .55 * p); dF.updateMatrix(); m.setMatrixAt(i, dF.matrix) }); m.instanceMatrix.needsUpdate = true }
  for (const o in FM) FM[o].ring.opacity = R ? .5 : .95 * Math.sin(p * Math.PI) };
/* a heal from the fountain: a green spring rises under the unit */
V3.onHeal = (e, v) => { const u = v.u; if (!u || isB(u)) return; const c = G.U.find(b => b.k === 'b_core' && b.o === u.o); if (!c || dist(c.pos, u.pos) !== 1) return;
  const r = v.root.position, y = K.yOf(u.pos); K.shock(r.x, y, r.z, '#6dffa0', 1.4, 620); K.pillar(r.x, y, r.z, '#7dffa8', 3.4, 760); K.burst(r.x, y + .5, r.z, '#b4ffc8', 14, .5);
  if (!R) for (let i = 0; i < 5; i++) setTimeout(() => K.puff(r.x + (Math.random() - .5) * .8, y + .3, r.z + (Math.random() - .5) * .8, lin('#7dffa8'), .25, 700, 1), i * 70 / V3.speed) };

/* ================================ threat: range outline, -70% badge, telegraph ================================ */
const TG = new T.Group(); const OUTM = { red: add('#ff1a0c', .95), gold: add('#ffcf6a', .85), raid: add('#ff7a1a', .95), zone: add('#ffe14a', .5) }, FILLM = { red: add('#ff1408', .1), gold: add('#ffb347', .06), raid: add('#ff5a10', .2), zone: add('#ffd84a', .05) };
const NBd = (k, n) => { const [a, b] = K.X(k), [c, d] = K.X(n); return Math.round(Math.atan2(d - b, c - a) / (Math.PI / 3) + 6) % 6 };
/* the union of the tiles within r of each structure, drawn as a ribbon along its outer edge */
const outline = (defs, tone, grp = TG) => {
  const set = new Set(); for (const b of defs) { const r = b.r ?? KIND[b.k].r ?? 0; G.t.forEach((t, k) => { if (t !== VOID && dist(k, b.pos) <= r) set.add(k) }) } if (!set.size) return;
  const P = [], q = Math.PI / 3, o = .99, i = .8;
  for (const k of set) { const [x, z] = K.X(k), y = K.yOf(k) + .075, side = new Array(6).fill(false); for (const n of NB[k]) if (set.has(n)) side[NBd(k, n)] = true;
    for (let j = 0; j < 6; j++) { if (side[j]) continue; const a0 = q * j - q / 2, a1 = q * j + q / 2, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      const A = [x + c0 * o, y, z + s0 * o], B = [x + c1 * o, y, z + s1 * o], C = [x + c1 * i, y, z + s1 * i], D = [x + c0 * i, y, z + s0 * i]; P.push(...A, ...B, ...C, ...A, ...C, ...D) } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); const m = new T.Mesh(g, OUTM[tone]); m.renderOrder = 3; m.frustumCulled = false; m.tmpG = 1; grp.add(m);
  const fill = new T.InstancedMesh(K.HG, FILLM[tone], set.size), d = new T.Object3D(); let n = 0; for (const k of set) { const [x, z] = K.X(k); d.position.set(x, K.yOf(k) + .04, z); d.updateMatrix(); fill.setMatrixAt(n++, d.matrix) } fill.renderOrder = 1; fill.frustumCulled = false; fill.tmpI = 1; grp.add(fill) };
const clearTG = () => { for (const m of [...TG.children]) { TG.remove(m); if (m.tmpG) m.geometry.dispose(); if (m.tmpI) m.dispose?.() } };
/* badge layer: DOM pills projected over enemy towers that the chosen unit would hit for 70% less */
const css = document.createElement('style'); css.textContent = `#wfx{position:fixed;inset:0;pointer-events:none;overflow:hidden}#wfx>b{position:absolute;left:0;top:0;will-change:transform;display:flex;align-items:center;gap:3px;padding:2px 7px 2px 4px;border-radius:10px;background:#2a0705e8;border:1px solid #ff6a4a;box-shadow:0 0 10px #ff2a1080;color:#ffd0c4;font:700 14px/1.1 Spectral,Tahoma,serif;white-space:nowrap}#wfx>b svg{width:15px;height:15px}#wfx>i{position:absolute;left:0;top:0;will-change:transform;width:26px;height:26px;filter:drop-shadow(0 0 4px #ff2a10) drop-shadow(0 0 2px #000)}`; document.head.append(css);
const wfx = document.createElement('div'); wfx.id = 'wfx'; wfx.setAttribute('aria-hidden', 'true'); document.getElementById('fx').after(wfx);
const SHIELD = '<svg viewBox="0 0 16 16"><path d="M8 1 2.5 3v4.2C2.5 11 5 13.6 8 15c3-1.4 5.5-4 5.5-7.8V3z" fill="#5a1410" stroke="#ff8a6a" stroke-width="1.2"/><path d="M8.6 3.2 6.8 7.4h2.1L7.2 12.6" fill="none" stroke="#ffd0c4" stroke-width="1.4"/></svg>';
let badges = []; const pv = new T.Vector3();
const setBadges = L => { badges.forEach(b => b.e.remove()); badges = L.map(b => { const e = document.createElement('b'); e.innerHTML = SHIELD + '−70%'; wfx.append(e); return { id: b.id, e } }) };
const wRange = u => Math.max(0, ...weapons(u).map(w => w.r));
let selK = null, hovK = null, lit = new Set();
/* a tower lit red or gold by hover or selection hides its faint yellow ring, so the two never blend */
const litZones = () => { for (const g of AZ.children) g.visible = !lit.has(g.userData.id) };
const drawThreat = () => {
  clearTG(); lit = new Set(); litZones(); const live = G && !K.view().demo && G.over === null; if (!live) { setBadges([]); return }
  const me = G.turn, s = selK !== null ? at(selK) : null, h = hovK !== null ? at(hovK) : null, B = []; lit = new Set();
  for (const d of [s, h]) if (isDef(d) && KIND[d.k].r) { outline([d], d.o === me ? 'gold' : 'red'); lit.add(d.id) }
  if (s && s.o === me && !isB(s) && !isLev(s)) {
    const foes = G.U.filter(b => isDef(b) && b.o >= 0 && b.o !== me && KIND[b.k].r); if (foes.length && s !== h) { outline(foes.filter(b => b !== h), 'red'); foes.forEach(b => lit.add(b.id)) }
    const wr = wRange(s); for (const b of foes) if (wr && dist(s.pos, b.pos) <= wr && dist(s.pos, b.pos) > KIND[b.k].r && !G.U.some(a => tanks(a, b, me))) B.push(b) }
  setBadges(B); litZones() };
V3.onMarks = sel => { selK = sel; drawThreat() };
/* hover a tower or Nexus to see its reach */
let hT = 0; document.getElementById('gl').addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons || !G || K.view().demo) return; const now = performance.now(); if (now - hT < 90) return; hT = now;
  let k = null; try { k = V3.pick(e.clientX, e.clientY) } catch { } const u = k !== null ? at(k) : null, nk = isDef(u) ? k : null; if (nk !== hovK) { hovK = nk; drawThreat() } });
/* telegraph: the unit each enemy tower or Nexus will shoot when its owner's turn opens (same pick as towers() in core.js) */
const RET = canvas(128, 128, q => { q.translate(64, 64); q.strokeStyle = '#fff'; q.shadowColor = '#fff'; q.shadowBlur = 5; q.lineWidth = 5; q.beginPath(); q.arc(0, 0, 46, 0, 7); q.stroke(); q.lineWidth = 3; for (let i = 0; i < 4; i++) { q.rotate(Math.PI / 2); q.beginPath(); q.moveTo(0, -60); q.lineTo(0, -30); q.stroke() } q.beginPath(); q.arc(0, 0, 6, 0, 7); q.fillStyle = '#fff'; q.fill() });
const RG2 = new T.Group(); const RM = {}; let tele = [], viewer = null;
const retM = o => RM[o] ??= add('#' + new T.Color('#ff2a10').lerp(new T.Color(o >= 0 ? PCOL[o] : '#ff2a10'), .25).getHexString(), .95, RET);
const AIM = '<svg viewBox="0 0 26 26" fill="none" stroke="#ff5a3a" stroke-width="2.4"><circle cx="13" cy="13" r="7.5"/><path d="M13 1v6M13 19v6M1 13h6M19 13h6"/><circle cx="13" cy="13" r="1.6" fill="#ffd0c4" stroke="none"/></svg>';
const drawTele = () => {
  RG2.clear(); tele.forEach(r => r.ic.remove()); tele = []; if (!G || K.view().demo || G.over !== null || peace()) return;
  if (!G.P[G.turn]?.bot) viewer = G.turn; const me = viewer ?? G.turn;
  for (const b of G.U) { if (!isDef(b) || b.o < 0 || b.o === me || !G.P[b.o]?.alive) continue; const r = KIND[b.k].r; if (!r) continue;
    const v = G.U.filter(u => u.o >= 0 && u.o !== b.o && dist(u.pos, b.pos) <= r && aim(b, u)).sort((a, c) => isB(a) - isB(c) || dist(a.pos, b.pos) - dist(c.pos, b.pos) || a.hp - c.hp)[0]; if (!v) continue;
    const m = new T.Mesh(K.DISC, retM(b.o)); m.renderOrder = 4; RG2.add(m); const ic = document.createElement('i'); ic.innerHTML = AIM; wfx.append(ic); tele.push({ m, ic, id: v.id, ph: tele.length * 1.3 }); if (tele.length >= 12) break }
};
/* always-on reach of every tower and Nexus: a faint yellow ring, redrawn only when one is built, falls or the game changes */
const AZ = new T.Group(); let azKey = '', azG = null;
const drawReach = () => { const L = G && !K.view().demo && G.over === null ? G.U.filter(b => isDef(b) && b.o >= 0 && KIND[b.k].r) : [], key = L.map(b => b.id + '@' + b.pos).join(); if (key === azKey && G === azG) return; azKey = key; azG = G;
  for (const g of [...AZ.children]) { AZ.remove(g); for (const m of g.children) { if (m.tmpG) m.geometry.dispose(); if (m.tmpI) m.dispose?.() } }
  for (const b of L) { const g = new T.Group(); g.userData.id = b.id; outline([b], 'zone', g); AZ.add(g) } litZones() };
/* home guard (core.js HOME_R): each living Nexus's 5-tile zone, a soft ribbon in its owner's colour */
const HZ = new T.Group(); let hzKey = '';
const homeM = o => { const c = '#' + new T.Color(PCOL[o]).getHexString(); OUTM['home' + o] ??= add(c, .6); FILLM['home' + o] ??= add(c, .035); return 'home' + o };
const drawHome = () => { const L = G && !K.view().demo && G.over === null ? G.U.filter(b => b.k === 'b_core' && b.o >= 0 && G.P[b.o]?.alive) : [], key = L.map(b => b.o + '@' + b.pos).join() + (G ? G.t.length : ''); if (key === hzKey) return; hzKey = key;
  for (const m of [...HZ.children]) { HZ.remove(m); if (m.tmpG) m.geometry.dispose(); if (m.tmpI) m.dispose?.() } for (const b of L) outline([{ pos: b.pos, r: HOME_R }], homeM(b.o), HZ) };
/* Sky Raid marks: every player sees where the bombs will fall */
const RZ = new T.Group(); let rzKey = '';
const drawRaids = () => { const L = G && !K.view().demo && G.over === null ? (G.raids || []) : [], key = L.map(r => r.k).join(); if (key === rzKey) return; rzKey = key;
  for (const m of [...RZ.children]) { RZ.remove(m); if (m.tmpG) m.geometry.dispose(); if (m.tmpI) m.dispose?.() } for (const r of L) outline([{ pos: r.k, r: RAID_R }], 'raid', RZ) };
V3.onSync = () => { if (FG.parent !== K.scene) K.scene.add(FG, TG, RG2, RZ, AZ, HZ); drawRaids(); drawReach(); drawHome(); if (!beat && bt >= 1 && G && String(wantLook()) !== shown) V3.worldBlend(wantLook(), 2000); /* a phase that turned without its beat */ const key = G && !K.view().demo ? G.U.filter(u => u.k === 'b_core' && G.P[u.o]?.alive).map(u => u.o + ':' + u.pos).join() + G.t.length : ''; if (key !== fKey) { fKey = key; buildFount() } drawTele(); drawThreat() };
V3.worldReset = () => { selK = hovK = null; viewer = null; fKey = ''; rzKey = '-'; snap(wantLook()); V3.onSync() };

const tickWorld = dt => {
  const t = performance.now() / 1000, on = !!G && !K.view().demo; FG.visible = TG.visible = RG2.visible = RZ.visible = AZ.visible = HZ.visible = on; wfx.hidden = !on || document.getElementById('hud')?.hidden;
  if (!on) return; tickFount(t);
  const pulse = .7 + .3 * Math.sin(t * 3.2); OUTM.red.opacity = .85 * pulse; OUTM.gold.opacity = .7 * pulse; OUTM.raid.opacity = .6 + .4 * Math.sin(t * 6);
  for (const r of tele) { const v = V3.VU.get(r.id); if (!v) { r.m.visible = false; r.ic.style.visibility = 'hidden'; continue } const p = v.root.position; r.m.visible = true; pv.copy(p); pv.y += v.tall + .62; pv.project(K.cam); r.ic.style.transform = `translate(${((pv.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - pv.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%,-100%) rotate(${R ? 0 : (t * 60 + r.ph * 40) % 360}deg)`; r.ic.style.visibility = pv.z < 1 ? '' : 'hidden'; r.m.position.set(p.x, K.yOf(v.u.pos) + .12, p.z); r.m.rotation.y = R ? 0 : t * 1.4 + r.ph; r.m.scale.setScalar(1.2 + (R ? 0 : Math.sin(t * 4 + r.ph) * .08)) }
  const cam = K.cam; for (const b of badges) { const v = V3.VU.get(b.id); if (!v) { b.e.style.visibility = 'hidden'; continue } pv.copy(v.root.position); pv.y += v.tall + .9; pv.project(cam);
    b.e.style.transform = `translate(${((pv.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - pv.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%,-100%)`; b.e.style.visibility = pv.z < 1 ? '' : 'hidden' }
};
}
