/* === RACE: wyrm === */
/* Ashwyrms spectacle. Loaded after ascfx-b.js and built on V3.ultX.kit the same way.
     V3.ultX.wlord        Cataclysm Breath in four beats: the chest glows and the Lord leaps out of frame while her shadow
                          grows on the target; a magma beam falls from the sky; a fire wave rolls over the 7 tiles and
                          leaves lava cracks; she lands on e.land in a burst of ash and roars (v.leapt tells scene.js to
                          skip the rules' leap move)
     V3.ascFx.w_siege / w_assassin / w_support   pick, top and ult for the three Lord paths
     V3.raceFx            small rules effects: wy_molten (ground turns molten), wy_heat (Vault of Ash), wy_slag (Magma
                          Drake reflect), wy_gold (plunder)
     fxTick               lava stays glowing on every tile in G.molten until the zone expires (gold for Cinder Sanctuary)
   Same rules as the other modules: waits go through V3.wait / tw so bot turns run faster, reduced motion gets fewer
   particles and no shake, a show that throws puts the Lord back and resets the look. */
{
const T = THREE, K = V3.kit, U = V3.ultX?.kit, R = K.reduce, P2 = Math.PI / 2, TAU = Math.PI * 2;
if (U) {
const { gradeTo, flashKick, lightAt, lightTo, look, finish, embers, comet, column, ring, sigil, run, tmp, add, spr, canvas, xyz, later, tx, keep, lin, out3, ease3, seg, cl, CYL, CONE } = U;
const sfx = (k, o) => V3.sfx(k, o), halo = () => M.halo, bot = () => V3.speed > 1, hold = ms => V3.wait(bot() ? ms * .45 : ms);
const LAVA = '#E85D1A', GOLDC = '#F2B705', ASH = '#7A706E', COAL = '#1C1718', HOT = '#ffd27a';

/* ---------- abort ---------- */
const LIVE = new Set(); let RUNS = 0;
const abortW = () => { for (const o of [...LIVE]) { LIVE.delete(o); o.parent?.remove(o) } V3.ultX.abort(); K.release(); const n = RUNS; setTimeout(() => { if (n === RUNS) V3.ultX.abort() }, 750) };
const guard = f => async (e, v0) => { RUNS++; const v = v0 || V3.VU.get(e.u), s = v && { p: v.root.position.clone(), s: v.root.scale.clone(), g: v.g.scale.clone(), r: v.g.rotation.clone() };
  try { return await f(e, v) } catch (err) { if (v && V3.VU.has(v.id)) { v.root.position.copy(s.p); v.root.scale.copy(s.s); v.g.scale.copy(s.g); v.g.rotation.copy(s.r); v.root.visible = true; v.g.visible = true; v.act = 0 } abortW(); throw err } };
/* the Lord path look (ascskin-wyrm.js): hidden while the show builds up, materialized on the crowning flash, always back at the end */
const beat = (e, v, k) => { try { V3.ascSkin?.[e.path]?.beat?.(e, v, k) } catch (err) { console.error(err) } };
const shown = f => async (e, v) => { beat(e, v, 'pre'); try { return await f(e, v) } finally { beat(e, v, 'end') } };
const body = v => { const s0 = v ? v.g.scale.clone() : null; return { set: (sx, sy) => v && v.g.scale.set(s0.x * sx, s0.y * sy, s0.z * sx), back: () => v && v.g.scale.copy(s0) } };

/* ---------- textures (made once) ---------- */
let TXW = null; const txw = () => TXW ??= {
  /* a ragged lava blotch with dark crust islands and bright seams */
  lava: keep0(canvas(256, 256, q => { q.translate(128, 128); const g = q.createRadialGradient(0, 0, 10, 0, 0, 124); g.addColorStop(0, '#fff'); g.addColorStop(.55, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.beginPath(); q.arc(0, 0, 124, 0, 7); q.fill();
    q.globalCompositeOperation = 'destination-out'; q.fillStyle = 'rgba(0,0,0,.8)'; for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 20 + (i * 37 % 80); q.beginPath(); q.ellipse(Math.cos(a) * r, Math.sin(a) * r, 12 + i % 4 * 5, 8 + i % 3 * 5, a, 0, 7); q.fill() }
    q.globalCompositeOperation = 'source-over'; q.strokeStyle = '#fff'; q.lineWidth = 4; q.shadowColor = '#fff'; q.shadowBlur = 8; for (let i = 0; i < 7; i++) { let x = 0, y = 0, a = i / 7 * TAU; q.beginPath(); q.moveTo(0, 0); for (let j = 0; j < 6; j++) { a += (j % 2 ? .5 : -.5); x += Math.cos(a) * 18; y += Math.sin(a) * 18; q.lineTo(x, y) } q.stroke() } })),
};
function keep0(t) { t.userData = { keep: 1 }; return t }
/* path emblems, white strokes tinted by the material */
const glyph = draw => canvas(256, 256, q => { q.translate(128, 128); q.strokeStyle = q.fillStyle = '#fff'; q.shadowColor = '#fff'; q.shadowBlur = 10; q.lineWidth = 9; q.lineCap = q.lineJoin = 'round'; draw(q) });
const pathT = (q, pts, close) => { q.beginPath(); pts.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x, y)); if (close) q.closePath(); q.stroke() };
let EM = null; const em = () => EM ??= {
  /* Worldburner: a broken tower inside a flame */
  w_siege: glyph(q => { pathT(q, [[-40, 90], [-40, -20], [-20, -40], [-8, -10], [10, -50], [40, -20], [40, 90]]); q.beginPath(); q.moveTo(0, -110); q.bezierCurveTo(90, -40, 80, 60, 0, 100); q.bezierCurveTo(-80, 60, -90, -40, 0, -110); q.lineWidth = 6; q.stroke(); pathT(q, [[-60, 90], [60, 90]]) }),
  /* Red Talons: three raking talons over a drop */
  w_assassin: glyph(q => { for (const d of [-44, 0, 44]) { q.beginPath(); q.moveTo(d - 30, -96); q.quadraticCurveTo(d + 26, -30, d + 6, 60); q.lineWidth = 13 - Math.abs(d) / 11; q.stroke() } q.beginPath(); q.moveTo(0, 70); q.quadraticCurveTo(18, 96, 0, 108); q.quadraticCurveTo(-18, 96, 0, 70); q.fill() }),
  /* Hoard Patriarch: a crowned egg on a pile of coins */
  w_support: glyph(q => { q.beginPath(); q.ellipse(0, -10, 44, 60, 0, 0, 7); q.stroke(); pathT(q, [[-50, -70], [-34, -100], [-14, -76], [0, -108], [14, -76], [34, -100], [50, -70]]); q.lineWidth = 6; for (let i = 0; i < 4; i++) { q.beginPath(); q.ellipse(-60 + i * 40, 76 - (i % 2) * 8, 26, 10, 0, 0, 7); q.stroke() } }),
};
const floorEm = (path, x, y, z, c, ms = 2200, s = 2.6) => run(new T.Mesh(K.DISC, add(c, .9, em()[path])), ms, (t, m) => { m.renderOrder = 3; m.position.set(x, y + .12, z); m.rotation.y = -t * .9; m.scale.setScalar(s * K.sEase(Math.min(1, t * 5))); m.material.opacity = .7 * Math.min(1, (1 - t) * 3) });
const crest = (path, x, y, z, c, ms = 1300, s = 1.6) => { const g = new T.Group(), h = spr(halo(), c, .9), m = spr(em()[path], '#ffffff', 1); m.material.color.copy(lin(c)).lerp(lin('#ffffff'), .45).multiplyScalar(1.7); g.add(h, m);
  return run(g, ms, t => { const k = out3(Math.min(1, t * 3)); g.position.set(x, y + 1.3 * k, z); m.scale.setScalar(s * (.4 + .6 * k)); h.scale.setScalar(s * 2.4 * k); const o = Math.min(1, (1 - t) * 3); m.material.opacity = o; h.material.opacity = .7 * o }) };
const rise = async (e, v, P, { d = 15, ms = 2400, g = .82 } = {}) => { const at = e.at ?? e.from; if (v) v.act = 1; K.dim(P.dim, .62, 360); gradeTo(g, 500); if (!bot()) await look(at, d, 300); const [x, y, z] = xyz(at);
  floorEm(e.path, x, y, z, P.c, ms); sigil(x, y, z, P.c2, ms * .6, 3.6); K.pillar(x, y, z, P.c, 9, 700); sfx('ultrise', { g: 1.1 }); lightAt(P.c, x, y + 3, z); lightTo(8, 400); return [x, y, z] };
const crown = async (e, v, P, [x, y, z], { big = 1 } = {}) => { const tall = v?.tall || 2.6; beat(e, v, e.k === 'asc_top' ? 'top' : 'pick'); crest(e.path, x, y + tall, z, P.c, bot() ? 800 : 1300, 1.5 + .3 * big); K.shock(x, y, z, P.c, 2.6 * big, 600); K.rays(x, y + 1, z, P.c2, 4 + 2 * big, 600); flashKick(1.25 + .25 * big); K.flash(P.c, .25 * big, 360); sfx('ulthit', { at: e.at ?? e.from, g: .6, r: 1.2 });
  await hold(500); finish(500); K.release(); if (v) v.act = 0 };

/* ---------- small pieces ---------- */
/* a lava decal that flares on a tile and cools */
const scorch = (k, c = LAVA, ms = 1400, s = 1.5) => { const [x, y, z] = xyz(k), m = new T.Mesh(K.DISC, add(c, 1, txw().lava)); m.renderOrder = 2; const a = Math.random() * TAU;
  return run(m, ms, (t, o) => { o.position.set(x, y + .06, z); o.rotation.y = a; o.scale.setScalar(s * out3(Math.min(1, t * 4))); o.material.color.copy(lin('#fff2c0')).lerp(lin(c), Math.min(1, t * 2.5)); o.material.opacity = t < .6 ? 1 : (1 - t) / .4 }) };
/* the chest swells with light: a glow sprite at the throat */
const throat = (v, c, ms) => { const r = v.root.position, h = spr(halo(), c, 0), tall = v.tall || 2.6; return run(h, ms, t => { h.position.set(r.x, r.y + tall * .62, r.z + .35); h.scale.setScalar(.6 + 2.2 * out3(t)); h.material.opacity = Math.min(1, t * 2) * (1 - seg(t, .85, 1)) }) };
/* the shadow that grows on the target while she is out of frame */
const shadow = (x, y, z, ms) => { const m = new T.Mesh(K.DISC, new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0, depthWrite: false })); m.renderOrder = 2;
  return run(m, ms, t => { m.position.set(x, y + .05, z); m.scale.set(1 + 3.2 * t, 1, 1.6 + 2.6 * t); m.material.opacity = .55 * Math.min(1, t * 3) }) };
/* leap straight up out of frame */
const soar = async (v, ms = 420) => { const r = v.root.position, y0 = r.y, B = body(v); await K.tw(180, t => B.set(1 + .1 * t, 1 - .16 * t)); B.set(.92, 1.15); sfx('wing', { at: v.u?.pos, g: 1.4, r: .6 });
  await K.tw(ms, t => { r.y = y0 + 16 * ease3(t) }); B.back(); v.root.visible = false; r.y = y0 };
/* fall onto a tile with an ash burst and a roar */
const land = async (v, k, c = LAVA) => { const [p, ty, q] = xyz(k), r = v.root.position; r.set(p, ty + 12, q); v.root.visible = true; await K.tw(bot() ? 200 : 300, t => { r.y = ty + 12 * (1 - t * t) }); r.set(p, ty, q);
  sfx('boom', { at: k, r: .55, g: 1.4 }); sfx('baron_call', { at: k, r: .7, g: 1.1 }); K.quake(1, 600); K.shock(p, ty, q, c, 3.4, 600); K.wall(p, ty, q, ASH, 2.6, 1.4, 600); K.debris(p, ty, q, 14, '#4a4240', 5); embers(p, ty, q, ASH, 50, 1.8, 1200, 3); flashKick(1.4) };
const beam = (x, y, z, c, ms) => { const g = new T.Group(); for (const [w, o, cc] of [[1.6, .9, c], [.6, 1, HOT]]) { const m = new T.Sprite(new T.SpriteMaterial({ map: K.BEAMT, color: lin(cc).multiplyScalar(1.5), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); m.center.set(.5, 0); m.scale.set(w, 18, 1); m.userData.o = o; g.add(m) }
  return run(g, ms, t => { g.position.set(x, y, z); g.scale.set(1 + Math.sin(t * 40) * .06 * (1 - t), out3(Math.min(1, t * 4)), 1); g.children.forEach(m => m.material.opacity = m.userData.o * Math.min(1, (1 - t) * 3)) }) };

/* ---------- Cataclysm Breath ---------- */
const breath = async (e, v, o = {}) => {
  const c = o.c || LAVA, from = e.from, to = e.to ?? e.from, zone = e.zone || [to], dest = e.land, [x, y, z] = xyz(from), [p, ty, q] = xyz(to);
  v.act = 1; K.dim(o.dim || '#140602', .62, 360); gradeTo(.8, 500); if (!bot()) await look(from, 16, 280);
  /* 1: the chest glows, she crouches and leaps out of frame */
  sfx('baron_call', { at: from, r: .55, g: 1.3 }); sfx('fire', { at: from, r: .6, g: .9 }); lightAt(c, x, y + 2.5, z + .6); lightTo(9, 400);
  await Promise.race([throat(v, c, 900), hold(700)]); embers(x, y, z, c, 40, 1.4, 900, 2);
  await soar(v, bot() ? 260 : 420); K.shock(x, y, z, ASH, 2.4, 500); K.debris(x, y, z, 8, '#4a4240', 4);
  /* 2: the shadow grows on the target, then a magma beam drops from the sky */
  if (!bot()) await look(to, o.dive ? 15 : 19, 300); shadow(p, ty, q, bot() ? 400 : 900); sfx('wing', { at: to, r: .5, g: 1.2 }); await hold(650);
  sfx('fire', { at: to, r: .45, g: 1.6 }); sfx('ultrise', { g: .9, r: .7 }); lightAt(c, p, ty + 4, q); K.flash(c, .55, 420); flashKick(1.6);
  beam(p, ty, q, c, o.dive ? 700 : 1100); comet([p, ty + 16, q], [p, ty + .3, q], HOT, 300, 0, 1.4); await hold(300);
  /* 3: the fire wave rolls out over the burning tiles and leaves lava cracks */
  sfx('boom', { at: to, r: .5, g: 1.6 }); sfx('ulthit', { at: to, g: 1.2 }); K.quake(1.3, 1100); K.rays(p, ty, q, c, 11, 900); K.wall(p, ty, q, c, o.dive ? 2.2 : 4.6, 2.2, 800); K.shock(p, ty, q, HOT, o.dive ? 2.4 : 5, 900);
  zone.forEach((k, i) => later(i * 45, () => { const [a, h, b] = xyz(k); K.pillar(a, h, b, i % 2 ? c : HOT, 5 + (i % 3), 520); K.burst(a, h + .4, b, c, R ? 4 : 12, 1.3); scorch(k, c, 1600, 1.6); if (i % 2 === 0) K.debris(a, h, b, 3, '#3a2e28', 3) }));
  for (const [, pos] of e.hits || []) later(200, () => { const [a, h, b] = xyz(pos); K.burst(a, h + .8, b, '#ff9a3a', R ? 6 : 20, 1.5); sfx('fleshbig', { at: pos, r: .7, g: .7 }) });
  embers(p, ty, q, c, 90, 2.6, 1500, 4); await hold(o.dive ? 500 : 900);
  /* 4: she lands on the nearest free tile with ash and a roar */
  const k = dest !== undefined ? dest : from; if (!bot()) await look(k, 15, 260); await land(v, k, c); if (dest !== undefined && dest !== from) v.leapt = dest;
  await hold(450); finish(600); K.release();
};
V3.ultX.wlord = guard((e, v) => breath(e, v));

/* ---------- Lord paths ---------- */
const W1 = { c: '#ff6a1a', c2: '#ffb347', dim: '#160602' }, W2 = { c: '#ff2a1a', c2: '#ffd0b0', dim: '#1a0202' }, W3 = { c: GOLDC, c2: '#fff0b0', dim: '#120c02' };
/* coins spray up and rain down */
const coins = (x, y, z, n = 24, ms = 1200) => { for (let i = 0; i < (R ? 6 : n); i++) later(i * 25, () => { const a = Math.random() * TAU, r = .5 + Math.random() * 1.8; comet([x, y + .4, z], [x + Math.cos(a) * r, y + .1, z + Math.sin(a) * r], i % 3 ? GOLDC : '#fff0b0', 380 + Math.random() * 200, 1.4 + Math.random(), .35) }); sfx('coin', { g: .9, r: 1.1 }); return hold(ms * .5) };
const forts = (e, at, r) => { const o = (G.U.find(u => u.id === e.u) || {}).o; return G.U.filter(u => isB(u) && u.o >= 0 && u.o !== o && dist(u.pos, at) <= r) };
const pals = (e, at, r) => { const o = (G.U.find(u => u.id === e.u) || {}).o; return G.U.filter(u => u.o === o && !isB(u) && u.k !== 'lord' && dist(u.pos, at) <= r) };

V3.ascFx = Object.assign(V3.ascFx || {}, {
  w_siege: {
    /* Worldburner: the floor cracks with lava around the Lord and a pillar of fire climbs her */
    pick: guard(shown(async (e, v) => { const P = W1, p = await rise(e, v, P, { d: 16 }), [x, y, z] = p, B = body(v);
      sfx('crumble', { at: e.at, r: .5, g: 1.1 }); K.quake(.4, 700); [e.at, ...(NB[e.at] || [])].forEach((k, i) => later(i * 60, () => scorch(k, P.c, 1800, 1.3)));
      column(x, y, z, P.c, .8, (v?.tall || 2.6) + 2, 1300, { spin: 4, o: .7 }); await K.tw(260, t => B.set(1 + .08 * t, 1 + .08 * t)); embers(x, y, z, P.c, 70, 1.8, 1400, 4); await hold(700);
      await crown(e, v, P, p); B.back() })),
    /* Caldera: the full hoard melts into a ring of lava under her */
    top: guard(shown(async (e, v) => { const P = W1, p = await rise(e, v, P, { d: 15, ms: 1700 }), [x, y, z] = p;
      coins(x, y + 1, z, 18); await hold(300); ring(x, y + .1, z, GOLDC, 3, 700); scorch(e.at, P.c, 1500, 3.4); sfx('fire', { at: e.at, g: 1.2, r: .7 }); K.shock(x, y, z, P.c, 3.4, 700); await hold(400); await crown(e, v, P, p, { big: .8 }) })),
    /* Searing Advance: the breath, then towers in the zone glow white-hot and sag */
    ult: guard(async (e, v) => { const T2 = forts(e, e.to ?? e.from, 1); await breath(e, v, { c: W1.c, dim: W1.dim }); for (const b of T2) { const [a, h, c] = xyz(b.pos); K.pillar(a, h, c, '#fff2c0', 8, 700); K.burst(a, h + 1.2, c, W1.c, R ? 6 : 24, 1.6); sfx('crumble', { at: b.pos, g: .9 }) } if (T2.length) await hold(500) }),
  },
  w_assassin: {
    /* Red Talons: three red slashes rake the air around the Lord */
    pick: guard(shown(async (e, v) => { const P = W2, p = await rise(e, v, P, { d: 14, g: .74 }), [x, y, z] = p, tall = v?.tall || 2.6;
      for (let i = 0; i < 3; i++) { K.slash(x, y + tall * .6, z, -.6 + i * .6, 2.4, true); sfx('swingbig', { at: e.at, r: .8 + i * .1, g: .9 }); await hold(170) }
      for (let i = 0; i < (R ? 2 : 6); i++) later(i * 40, () => { const a = i / 6 * TAU; comet([x + Math.cos(a) * 3, y + 3, z + Math.sin(a) * 3], [x, y + tall * .5, z], i % 2 ? P.c : '#7a0806', 360, 1, .5) }); await hold(400); await crown(e, v, P, p) })),
    /* Blood Price: gold drips from the talons and the wounds close */
    top: guard(shown(async (e, v) => { const P = W2, p = await rise(e, v, P, { d: 14, ms: 1700, g: .72 }), [x, y, z] = p; coins(x, y + 1.6, z, 14); K.pillar(x, y, z, '#ff6a5a', 7, 800); embers(x, y, z, P.c, 40, 1.2, 1000, 3); await hold(500); await crown(e, v, P, p, { big: .8 }) })),
    /* Divebomb: the same dive, narrower and redder, with a talon rake on the target */
    ult: guard(async (e, v) => { const tv = e.hits?.[0]; await breath(e, v, { c: W2.c, dim: W2.dim, dive: 1 }); if (tv) { const [a, h, b] = xyz(tv[1]); K.slash(a, h + 1, b, .7, 2.6, true); sfx('steel', { at: tv[1], g: .8 }) } }),
  },
  w_support: {
    /* Hoard Patriarch: gold rises from the floor into a crown over the Lord */
    pick: guard(shown(async (e, v) => { const P = W3, p = await rise(e, v, P, { d: 15 }), [x, y, z] = p, tall = v?.tall || 2.6;
      await coins(x, y, z, 28, 1400); column(x, y, z, GOLDC, 1.2, tall + 1.5, 1200, { spin: 2.5, o: .5 }); ring(x, y + tall + .4, z, GOLDC, 1.2, 900); await hold(600); await crown(e, v, P, p) })),
    /* Golden Tribute: a gold ring spreads over the warriors near her */
    top: guard(shown(async (e, v) => { const P = W3, p = await rise(e, v, P, { d: 16, ms: 1700 }), [x, y, z] = p; K.shock(x, y, z, GOLDC, 3.6, 900); ring(x, y + .2, z, GOLDC, 3.4, 900);
      for (const u of pals(e, e.at, 3)) { const [a, h, b] = xyz(u.pos); K.pillar(a, h, b, GOLDC, 5, 700); K.burst(a, h + 1, b, '#fff0b0', R ? 4 : 12, 1) } await hold(600); await crown(e, v, P, p, { big: .8 }) })),
    /* Cinder Sanctuary: the breath turns gold at the edges, then heals the allies standing in it */
    ult: guard(async (e, v) => { await breath(e, v, { c: '#ff9a2a', dim: W3.dim }); for (const k of e.zone || []) { const u = G.U.find(w => w.pos === k && w.o === (G.U.find(l => l.id === e.u) || {}).o); if (u) { const [a, h, b] = xyz(k); K.pillar(a, h, b, GOLDC, 6, 700) } } }),
  },
});

/* ---------- small rules effects (scene.js calls V3.raceFx[e.k] for fx events) ---------- */
V3.raceFx = Object.assign(V3.raceFx || {}, {
  wy_molten: async e => { for (const k of e.tiles || []) { const [a, h, b] = xyz(k); K.burst(a, h + .2, b, LAVA, R ? 2 : 6, .8) } await V3.wait(bot() ? 60 : 160) },
  wy_heat: async e => { const [x, y, z] = xyz(e.at); K.shock(x, y, z, LAVA, 3, 600); sfx('fire', { at: e.at, g: .5, r: 1.2 }); for (const k of e.pts || []) { const [a, h, b] = xyz(k); comet([x, y + 1.1, z], [a, h + .8, b], '#ff8a2a', 360, 1.2, .5); later(340, () => K.burst(a, h + .6, b, LAVA, R ? 3 : 10, 1)) } await V3.wait(bot() ? 150 : 420) },
  wy_slag: async e => { const [x, y, z] = xyz(e.at), [a, h, b] = xyz(e.to); comet([x, y + .6, z], [a, h + .7, b], LAVA, 260, .8, .6); later(240, () => K.burst(a, h + .7, b, '#ff9a3a', R ? 3 : 12, 1.1)); sfx('fire', { at: e.to, g: .45, r: 1.4 }); await V3.wait(bot() ? 80 : 260) },
  wy_gold: async e => { const [x, y, z] = xyz(e.at); K.burst(x, y + .6, z, GOLDC, R ? 4 : 16, 1); sfx('coin', { at: e.at, g: .9, r: 1.2 }); await V3.wait(bot() ? 40 : 160) },
});

/* ---------- lingering lava on molten tiles ---------- */
const POOL = new Map(); let SIG = '', CLK = 0;
const dropPool = () => { for (const m of POOL.values()) { m.parent?.remove(m); m.material.dispose() } POOL.clear(); SIG = '' };
const prevTick = V3.fxTick, prevReset = V3.fxReset;
V3.fxTick = (dt, t) => { prevTick?.(dt, t);
  try { if ((CLK += dt) > .25) { CLK = 0; const Z = (typeof G !== 'undefined' && G.molten) || [], want = new Map(); for (const z of Z) for (const k of z.k) if (!want.has(k) || z.sanct) want.set(k, z.sanct ? GOLDC : LAVA);
      const sig = [...want].map(([k, c]) => k + c).join(','); if (sig !== SIG) { SIG = sig; for (const [k, m] of POOL) if (!want.has(k)) { m.parent?.remove(m); m.material.dispose(); POOL.delete(k) }
        for (const [k, c] of want) { let m = POOL.get(k); if (!m) { m = new T.Mesh(K.DISC, add(c, .8, txw().lava)); m.renderOrder = 2; m.rotation.y = k * 1.7; const [a, h, b] = xyz(k); m.position.set(a, h + .05, b); m.scale.setScalar(1.45); K.scene.add(m); POOL.set(k, m) } m.material.color.copy(lin(c)) } } }
    for (const [k, m] of POOL) m.material.opacity = (R ? .6 : .5 + .25 * Math.sin(t * 2.2 + k)) } catch (err) { console.error(err); dropPool() } };
V3.fxReset = () => { dropPool(); prevReset?.() };
V3.ascFx.abortW = abortW;
}
}
/* === END RACE: wyrm === */
