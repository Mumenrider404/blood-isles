/* === RACE: ghost === */
/* Night Phantoms spectacle: the race ultimate (Skull Vessel), the three Lord paths and the two passive effects.
     V3.ultX.glord(e, v)     Skull Vessel: the skull glows, the clay pot's seal breaks, spirits pour into the ring and drive the
                             enemy out, the leftover spirit is drawn back into the skull
     V3.ascFx[path]          pick / top / ult for g_siege, g_assassin, g_support (same contract as ascfx-b.js)
     V3.fxK.g_grudge / g_soul  Skull Grudge (a fallen spirit's bolt at the building that shot it) and a soul drawn into a pot
   Built on V3.ultX.kit like ascfx-b.js: shared grade, light, camera and particle helpers. Every wait goes through V3.wait / tw
   so bot turns run faster, reduced motion gets no flashes or shake and few particles. If a show throws, guard() puts the
   Lord's body back and abort() resets grade, light and vignette. Shapes are original: no real script, yantra or temple. */
{
const T = THREE, K = V3.kit, U = V3.ultX?.kit, R = K.reduce, P2 = Math.PI / 2, TAU = Math.PI * 2;
if (U) {
const { gradeTo, flashKick, lightAt, lightTo, look, finish, comet, column, ring, sigil, run, add, spr, canvas, xyz, later, lin, out3, ease3, seg } = U;
const C = '#7ce89b', AMB = '#f2a93b', RED = '#c8343c', SMOKE = '#3a4a44', DIM = '#010805';
const sfx = (k, o) => V3.sfx(k, o), halo = () => M.halo, bot = () => V3.speed > 1;
const hold = ms => V3.wait(bot() ? ms * .45 : ms);
const owner = e => (G.U.find(u => u.id === e.u) || {}).o;
const pals = (o, at, r) => G.U.filter(u => u.o === o && !isB(u) && dist(u.pos, at) <= r);
const forts = (o, at, r) => G.U.filter(u => isB(u) && u.o >= 0 && u.o !== o && dist(u.pos, at) <= r);
const abort = () => { V3.ultX.abort(); K.release() };
const guard = f => async (e, v0) => { const v = v0 || V3.VU.get(e.u), s = v && { p: v.root.position.clone(), g: v.g.scale.clone(), r: v.g.rotation.clone() };
  try { return await f(e, v) } catch (err) { if (v && V3.VU.has(v.id)) { v.root.position.copy(s.p); v.g.scale.copy(s.g); v.g.rotation.copy(s.r); v.g.visible = true; v.act = 0 } abort(); throw err } };

/* ---------- textures (drawn once) ---------- */
let TX = null; const tx = () => TX ??= {
  /* a wailing spirit face: hollow eyes and mouth in a soft wisp */
  face: canvas(128, 128, q => { const g = q.createRadialGradient(64, 56, 6, 64, 64, 60); g.addColorStop(0, '#fff'); g.addColorStop(.55, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.beginPath(); q.ellipse(64, 60, 40, 52, 0, 0, 7); q.fill();
    q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; for (const d of [-1, 1]) { q.beginPath(); q.ellipse(64 + d * 15, 50, 8, 11, d * .3, 0, 7); q.fill() } q.beginPath(); q.ellipse(64, 82, 9, 15, 0, 0, 7); q.fill() }),
  /* a cloth talisman with original geometric marks */
  tali: canvas(64, 128, q => { q.fillStyle = '#fff'; q.fillRect(10, 6, 44, 116); q.globalCompositeOperation = 'destination-out'; q.lineWidth = 5; q.strokeStyle = '#000'; q.strokeRect(20, 18, 24, 24); q.beginPath(); q.moveTo(32, 50); q.lineTo(32, 100); q.moveTo(20, 74); q.lineTo(44, 74); q.stroke(); q.beginPath(); q.arc(32, 30, 5, 0, 7); q.fill() }),
};
/* ---------- path emblems (white strokes, tinted by the material) ---------- */
const glyph = draw => canvas(256, 256, q => { q.translate(128, 128); q.strokeStyle = q.fillStyle = '#fff'; q.shadowColor = '#fff'; q.shadowBlur = 10; q.lineWidth = 9; q.lineCap = q.lineJoin = 'round'; draw(q) });
const line = (q, pts, close) => { q.beginPath(); pts.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x, y)); if (close) q.closePath(); q.stroke() };
let EM = null; const em = () => EM ??= {
  /* a pillar split by a crack, a skull mark at its foot */
  g_siege: glyph(q => { line(q, [[-34, -100], [34, -100], [30, 70], [-30, 70]], true); line(q, [[6, -100], [-10, -40], [12, 0], [-6, 70]]); q.lineWidth = 6; line(q, [[-90, 96], [90, 96]]); q.beginPath(); q.arc(0, 40, 14, 0, 7); q.stroke(); for (const d of [-1, 1]) line(q, [[d * 60, 70], [d * 96, 20]]) }),
  /* a candle flame over a narrowed eye */
  g_assassin: glyph(q => { q.beginPath(); q.moveTo(0, -110); q.quadraticCurveTo(40, -50, 0, -10); q.quadraticCurveTo(-40, -50, 0, -110); q.stroke(); q.beginPath(); q.moveTo(-100, 50); q.quadraticCurveTo(0, -10, 100, 50); q.quadraticCurveTo(0, 100, -100, 50); q.stroke(); q.beginPath(); q.arc(0, 50, 16, 0, 7); q.fill() }),
  /* a clay pot sealed with cloth, a thread loop around it */
  g_support: glyph(q => { q.beginPath(); q.ellipse(0, 30, 62, 56, 0, 0, 7); q.stroke(); line(q, [[-36, -24], [-46, -50], [46, -50], [36, -24]]); q.lineWidth = 5; q.beginPath(); q.ellipse(0, 10, 112, 112, 0, .2, TAU - .2); q.stroke(); line(q, [[-30, -62], [0, -84], [30, -62]]) }),
};
const floorEm = (path, x, y, z, c, ms = 2200, s = 2.6) => run(new T.Mesh(K.DISC, add(c, .9, em()[path])), ms, (t, m) => { m.renderOrder = 3; m.position.set(x, y + .12, z); m.rotation.y = -t * .9; m.scale.setScalar(s * K.sEase(Math.min(1, t * 5))); m.material.opacity = .7 * Math.min(1, (1 - t) * 3) });
const crest = (path, x, y, z, c, ms = 1300, s = 1.6) => { const g = new T.Group(), h = spr(halo(), c, .9), m = spr(em()[path], '#ffffff', 1); m.material.color.copy(lin(c)).lerp(lin('#ffffff'), .45).multiplyScalar(1.7); g.add(h, m);
  return run(g, ms, t => { const k = out3(Math.min(1, t * 3)); g.position.set(x, y + 1.3 * k, z); m.scale.setScalar(s * (.4 + .6 * k)); h.scale.setScalar(s * 2.4 * k); const o = Math.min(1, (1 - t) * 3); m.material.opacity = o; h.material.opacity = .7 * o }) };

/* ---------- small shared pieces ---------- */
/* spirit faces: n sprites spiralling out from (or in to) a point */
const ghosts = (x, y, z, c, n, ms, { r0 = .3, r1 = 3.2, h = 1.6, inward = 0, s = .9 } = {}) => { if (R) n = Math.min(n, 6); const g = new T.Group(), L = Array.from({ length: n }, (_, i) => { const m = spr(tx().face, i % 3 ? c : '#e8fff0', .9); g.add(m); return [m, i / n * TAU + Math.random() * .4, .4 + Math.random() * .6, Math.random()] });
  return run(g, ms, t => { for (const [m, a0, hh, d] of L) { const k = seg(t, d * .25, 1), w = inward ? 1 - ease3(k) : out3(k), r = r0 + (r1 - r0) * w, a = a0 + (inward ? -1 : 1) * k * 2.4; m.position.set(x + Math.cos(a) * r, y + .4 + h * hh * (inward ? 1 - k * .7 : .6 + Math.sin(k * Math.PI) * .6), z + Math.sin(a) * r); m.scale.set(s * .8, s, 1); m.material.opacity = .9 * Math.min(1, k * 5, (1 - k) * 3) } }) };
/* a glowing light that hangs at a point and pulses */
const glow = (x, y, z, c, s, ms, pulse = 6) => { const m = spr(halo(), c, 1); return run(m, ms, t => { m.position.set(x, y, z); m.scale.setScalar(s * (.8 + .2 * Math.sin(t * pulse * TAU / 2)) * Math.min(1, t * 6)); m.material.opacity = Math.min(1, (1 - t) * 4) }) };
/* talismans that flutter down onto a unit and wrap it */
const talis = (u, c = AMB, ms = 1100) => { const vv = V3.VU.get(u.id ?? u); if (!vv) return; const r = vv.root.position, top = vv.tall, g = new T.Group(), L = [0, 1, 2].map(i => { const m = spr(tx().tali, c, 1); g.add(m); return [m, i / 3 * TAU] });
  return run(g, ms, t => { for (const [m, a0] of L) { const a = a0 + t * 5, k = out3(Math.min(1, t * 2)); m.position.set(r.x + Math.cos(a) * .55, r.y + top * (1.3 - .7 * k), r.z + Math.sin(a) * .55); m.scale.set(.28, .5, 1); m.material.opacity = Math.min(1, (1 - t) * 3) } }) };
/* smoke puffs rising from a point */
const smoke = (x, y, z, n = 5, c = SMOKE, ms = 1100) => { for (let i = 0; i < (R ? 2 : n); i++) later(i * 70, () => K.puff(x + (Math.random() - .5) * .4, y + i * .12, z + (Math.random() - .5) * .4, c, .9 + Math.random() * .5, ms, 1)) };
/* where the skull sits in the Lord's left hand, and the clay pot on his right hip */
const skullAt = (v, x, y, z) => { const a = v ? v.g.rotation.y : 0, s = v ? v.g.scale.y : 1; return [x + (Math.cos(a) * .18 + Math.sin(a) * .33) * s, y + 1.35 * s, z + (-Math.sin(a) * .18 + Math.cos(a) * .33) * s] };
const potAt = (v, x, y, z) => { const a = v ? v.g.rotation.y : 0, s = v ? v.g.scale.y : 1; return [x + (Math.cos(a) * -.26 + Math.sin(a) * .08) * s, y + .95 * s, z + (Math.sin(a) * .26 + Math.cos(a) * .08) * s] };

/* ---------- the race ultimate: Skull Vessel ---------- */
const skullVessel = async (e, v, { maw = 0, lantern = 0, hex = 0 } = {}) => {
  const o = owner(e), [x, y, z] = xyz(e.from), to = e.to ?? e.from, [p, ty, q] = xyz(to), tall = v?.tall || 2.4, sk = skullAt(v, x, y, z), pot = potAt(v, x, y, z);
  if (v) v.act = 1; K.dim(DIM, .74, 500); gradeTo(.78, 700); if (!bot()) await look([(x + p) / 2, (z + q) / 2], 17, 300);
  /* 1. the skull glows: green in the sockets, amber in the candle, a low chant and drum */
  sigil(x, y, z, C, 2600, 2.6); lightAt(C, sk[0], sk[1] + 1, sk[2]); lightTo(8, 400); sfx('gong', { at: e.from, r: .5, g: .9 }); sfx('arcane', { at: e.from, r: .55, g: 1.1 });
  glow(sk[0], sk[1], sk[2], C, 1.4, 2400, 3); glow(sk[0], sk[1] + .25, sk[2], AMB, .6, 2400, 9); K.pillar(x, y, z, C, 7, 700);
  await hold(520);
  /* 2. the pot's red seal is torn off and grey incense smoke pours out */
  sfx('crumble', { at: e.from, r: 1.6, g: .6 }); smoke(pot[0], pot[1], pot[2], 6); K.burst(pot[0], pot[1] + .1, pot[2], RED, R ? 3 : 10, .7); if (!R) K.flash(C, .25, 260);
  await hold(320);
  /* 3. spirits pour out of the skull and the pot into the ring */
  const N = R ? 4 : 10; for (let i = 0; i < N; i++) { const a = i / N * TAU, rr = maw ? 3 : 1 + Math.random() * 1.6; later(i * 45, () => comet(i % 2 ? sk : pot, [p + Math.cos(a) * rr, ty + .4, q + Math.sin(a) * rr], i % 3 ? C : '#d8ffe6', 380, 2.2, .8)) }
  sfx('fleshbig', { at: to, r: .55, g: .7 }); await hold(420);
  if (maw) {
    /* the skull's maw: spirits close in, the jaws snap shut on the crowd */
    ghosts(p, ty, q, C, 16, 1200, { inward: 1, r0: .2, r1: 3.4 }); ring(p, ty + .3, q, RED, 3.4, 900); K.wall(p, ty, q, '#2a6a44', 3.2, 1.4, 900); await hold(650);
    sfx('claw', { at: to, r: .6, g: 1.2 }); sfx('ulthit', { at: to, g: 1.1 }); K.flash(RED, .45, 360); flashKick(1.6); K.quake(.8, 600); K.shock(p, ty, q, RED, 1.8, 600); K.rays(p, ty + .6, q, C, 8, 800); K.burst(p, ty + 1, q, '#d8ffe6', R ? 4 : 24, 1.4);
    (e.hits || []).forEach(([id]) => talis(id, RED));
  } else {
    /* the spirits strike: a wailing ring drives the enemy out */
    K.flash(C, .5, 420); flashKick(1.5); K.quake(.7, 800); sfx('ulthit', { at: to, g: 1.1 }); sfx('boom', { at: to, r: .6, g: .9 });
    K.shock(p, ty, q, C, 3.6, 900); K.wall(p, ty, q, C, 3.3, 1.8, 850); ring(p, ty + .3, q, '#d8ffe6', 3.6, 900); K.rays(p, ty + .5, q, C, 9, 900); ghosts(p, ty, q, C, 18, 1500);
    (e.hits || []).forEach(([, at], i) => later(i * 40, () => { const [a, h, b] = xyz(at); K.burst(a, h + .8, b, C, R ? 2 : 8, 1) }));
    /* friendly spirits in the ring are wrapped in glowing talismans */
    later(500, () => pals(o, to, 2).filter(u => u.k !== 'lord' && rcOf(u) === 'ghost').forEach(u => talis(u, AMB)));
  }
  if (hex) forts(o, to, 2).forEach((b, i) => later(700 + i * 90, () => { const [a, h, c] = xyz(b.pos); column(a, h, c, C, .7, 2.6, 1100, { spin: 3, o: .7 }); K.pillar(a, h, c, AMB, 8, 700); smoke(a, h + 1.4, c, 4, '#5a4a2a'); K.debris(a, h, c, 6, '#5a4a3a', 3); sfx('crumble', { at: b.pos, r: .6, g: 1 }) }));
  if (lantern) { lanterns(p, ty, q, 2.4, 1800); later(700, () => pals(o, to, 2).forEach(u => { const vv = V3.VU.get(u.id); if (vv) { const r = vv.root.position; K.pillar(r.x, r.y, r.z, AMB, 6, 700); column(r.x, r.y, r.z, AMB, .5, vv.tall + .5, 800, { spin: 3, o: .5 }) } })) }
  await hold(lantern ? 900 : 650);
  /* 4. what is left of the spirit is drawn back into the skull; the candle settles to amber */
  for (let i = 0; i < (R ? 1 : 3); i++) later(i * 110, () => comet([p + (Math.random() - .5) * 2, ty + 1, q + (Math.random() - .5) * 2], sk, C, 360, 1.6, .6));
  await hold(420); glow(sk[0], sk[1] + .25, sk[2], AMB, .8, 700, 2); K.burst(sk[0], sk[1], sk[2], C, R ? 2 : 10, .6); sfx('gong', { at: e.from, r: .8, g: .5 });
  await hold(300); finish(600); K.release() };
/* lanterns carried in a slow procession round a point */
const lanterns = (x, y, z, r, ms) => { const n = R ? 4 : 8, g = new T.Group(), L = Array.from({ length: n }, (_, i) => { const m = spr(halo(), i % 2 ? AMB : '#ffd890', 1); g.add(m); return [m, i / n * TAU] });
  return run(g, ms, t => { for (const [m, a0] of L) { const a = a0 + t * 2.2; m.position.set(x + Math.cos(a) * r, y + .9 + Math.sin(t * 10 + a0) * .08, z + Math.sin(a) * r); m.scale.setScalar(.55 * Math.min(1, t * 5)); m.material.opacity = Math.min(1, (1 - t) * 3) } }) };
V3.ultX.glord = guard((e, v) => skullVessel(e, v));

/* ---------- the three paths ---------- */
const PS = { g_siege: { c: C, c2: AMB, dim: '#060a04' }, g_assassin: { c: RED, c2: C, dim: '#0a0204' }, g_support: { c: AMB, c2: C, dim: '#0a0702' } };
const rise = async (e, v, P, { d = 15, ms = 2400 } = {}) => { const at = e.at ?? e.from; if (v) v.act = 1; K.dim(P.dim, .62, 360); gradeTo(.82, 500); if (!bot()) await look(at, d, 300); const [x, y, z] = xyz(at);
  floorEm(e.path, x, y, z, P.c, ms); sigil(x, y, z, P.c2, ms * .6, 3.4); K.pillar(x, y, z, P.c, 9, 700); sfx('ultrise', { g: 1.1 }); sfx('gong', { at, r: .55, g: .7 }); lightAt(P.c, x, y + 3, z); lightTo(8, 400); return [x, y, z] };
/* the path look (ascskin-ghost.js): hidden while a show builds, built and materialized on its flash, made visible again at the end */
const beat = (e, v, k) => { try { V3.ascSkin?.[e.path]?.beat?.(e, v, k) } catch (err) { console.error(err) } };
const shown = f => async (e, v) => { beat(e, v, 'pre'); try { return await f(e, v) } finally { beat(e, v, 'end') } };
const crown = async (e, v, P, [x, y, z], big = 1) => { const tall = v?.tall || 2.4; beat(e, v, big < 1 ? 'top' : 'pick'); crest(e.path, x, y + tall, z, P.c, bot() ? 800 : 1300, 1.5 + .3 * big); K.shock(x, y, z, P.c, 2.6 * big, 600); K.rays(x, y + 1, z, P.c2, 4 + 2 * big, 600); flashKick(1.2 + .25 * big); K.flash(P.c, .22 * big, 360); sfx('ulthit', { at: e.at ?? e.from, g: .6, r: 1.2 });
  await hold(500); finish(500); K.release(); if (v) v.act = 0 };

V3.ascFx = Object.assign(V3.ascFx || {}, {
  g_siege: {
    /* Iron-Skin Yantra: geometric marks glow over his skin, takian pillars of light rise round him, then crack and sink */
    pick: shown(guard(async (e, v) => { const P = PS.g_siege, at = await rise(e, v, P), [x, y, z] = at, tall = v?.tall || 2.4;
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; later(i * 90, () => { column(x + Math.cos(a) * 1.6, y, z + Math.sin(a) * 1.6, i % 2 ? P.c : P.c2, .28, 2.6, 1400, { spin: 2, o: .7 }); K.debris(x + Math.cos(a) * 1.6, y, z + Math.sin(a) * 1.6, 3, '#4a3a28', 2) }) }
      sfx('crumble', { at: e.at, r: .5, g: 1 }); await hold(700); if (v) talis(v.u, P.c2, 1300); K.quake(.5, 500); await hold(700); await crown(e, v, P, at) })),
    /* Grave-Soil Sabotage: the ground splits in a ring, wax-yellow light leaks out */
    top: shown(guard(async (e, v) => { const P = PS.g_siege, at = await rise(e, v, P, { ms: 1700 }), [x, y, z] = at;
      K.wall(x, y, z, '#5a4a2a', 3, .8, 900); K.shock(x, y, z, P.c2, 3.4, 900); smoke(x, y, z, 6, '#4a3e28'); K.quake(.6, 600); sfx('boom', { at: e.at, r: .5, g: .9 }); await hold(800); await crown(e, v, P, at, .8) })),
    /* Foundation-Curse Ritual: the race ult, plus pillars of wax-light under every enemy building in the ring */
    ult: guard((e, v) => skullVessel(e, v, { hex: 1 })),
    abort,
  },
  g_assassin: {
    /* Soul-Seering Candle: the candle flame on the skull turns green and tall, a red eye opens over him */
    pick: shown(guard(async (e, v) => { const P = PS.g_assassin, at = await rise(e, v, P), [x, y, z] = at, sk = skullAt(v, x, y, z);
      glow(sk[0], sk[1] + .3, sk[2], C, 1.2, 2000, 8); later(200, () => column(sk[0], sk[1], sk[2], C, .12, 1.6, 1500, { spin: 6, o: .8 })); sfx('fire', { at: e.at, r: 1.4, g: .6 });
      await hold(800); ghosts(x, y, z, C, 10, 1300, { inward: 1, r1: 2.6 }); sfx('arcane', { at: e.at, r: .8, g: 1 }); await hold(700); await crown(e, v, P, at) })),
    /* Blood-Fed Vessel: red embers stream into the skull */
    top: shown(guard(async (e, v) => { const P = PS.g_assassin, at = await rise(e, v, P, { ms: 1700 }), [x, y, z] = at, sk = skullAt(v, x, y, z);
      for (let i = 0; i < (R ? 2 : 6); i++) { const a = i / 6 * TAU; later(i * 80, () => comet([x + Math.cos(a) * 2.4, y + .6, z + Math.sin(a) * 2.4], sk, RED, 420, 1.4, .6)) } sfx('fleshbig', { at: e.at, r: .8, g: .7 }); await hold(800); await crown(e, v, P, at, .8) })),
    /* Maw of the Skull-Vessel: the spirits drag the enemy in instead of driving them out */
    ult: guard((e, v) => skullVessel(e, v, { maw: 1 })),
    abort,
  },
  g_support: {
    /* Sacred-Thread Perimeter: a ring of raw thread lifts and glows round his allies */
    pick: shown(guard(async (e, v) => { const P = PS.g_support, at = await rise(e, v, P), [x, y, z] = at;
      ring(x, y + .5, z, '#f0e6cc', 3.2, 1600); later(300, () => ring(x, y + .9, z, P.c, 2.8, 1400)); lanterns(x, y, z, 1.8, 1800); sfx('coin', { at: e.at, r: 1.2, g: .6 });
      await hold(800); pals(owner(e), e.at, 2).forEach(u => talis(u, P.c)); await hold(700); await crown(e, v, P, at) })),
    /* Soul-Jar Binding: the clay pot opens and a soul swirls into it */
    top: shown(guard(async (e, v) => { const P = PS.g_support, at = await rise(e, v, P, { ms: 1700 }), [x, y, z] = at, pot = potAt(v, x, y, z);
      ghosts(pot[0], pot[1], pot[2], C, 8, 1200, { inward: 1, r1: 2.2, h: 1, s: .6 }); smoke(pot[0], pot[1], pot[2], 4); sfx('arcane', { at: e.at, r: 1, g: .8 }); await hold(900); await crown(e, v, P, at, .8) })),
    /* Spirit-Lantern Procession: the race ult, plus a lantern procession that heals allies in the ring */
    ult: guard((e, v) => skullVessel(e, v, { lantern: 1 })),
    abort,
  },
});

/* ---------- passives ---------- */
V3.fxK = Object.assign(V3.fxK || {}, {
  /* Skull Grudge: a fallen spirit's green bolt strikes the building that shot it */
  g_grudge: async e => { const [x, y, z] = xyz(e.at), [p, h, q] = xyz(e.to); if (bot() && V3.speed > 3) return; sfx('arcanehit', { at: e.to, r: .8, g: .6 });
    await comet([x, y + .8, z], [p, h + 1.4, q], C, bot() ? 220 : 320, 2, .8); K.bolt(p, h, q, C, 260); K.burst(p, h + 1.2, q, '#d8ffe6', R ? 3 : 12, 1) },
  /* a soul drawn into the clay pot (Soul-Jar) or into the shrine */
  g_soul: async e => { const [x, y, z] = xyz(e.at), [p, h, q] = xyz(e.to); if (bot() && V3.speed > 3) return; sfx('arcane', { at: e.to, r: 1.4, g: .4 });
    await comet([x, y + 1, z], [p, h + 1, q], e.jar ? C : AMB, bot() ? 220 : 360, 2.4, .7); K.burst(p, h + .6, q, C, R ? 2 : 8, .7) },
});
V3.ascFx.abortG = abort;
}
}
/* === END RACE: ghost === */
