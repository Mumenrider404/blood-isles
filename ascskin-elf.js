/* Lord path looks, Eclipse Elves (RACE: elf). scene.js calls V3.ascSkin[path].build(S, u, h0, g) when the Lord's path becomes
   visible to the viewer: S is an empty group inside the Lord's model g, in the model's own units (feet at 0, facing +z).
   The elf Lord (models.js elord) is a blindfolded glaive-dancer: violet robe, silver plate, the glaive in her left hand (+x)
   with its crescent at y 2.35, a knife low in her right hand, a ring of silver spikes over the head and two dark blade wings.
     e_siege    Witherbark Warden     wide: branching bark antlers with amber sap, bark pauldrons, a bark tower shield, leaves in
                                      the seat colour. Capstone: the antlers grow and bloom, thorn roots ring her feet, a heart of sap
     e_assassin Umbral Glaivemaster   sharp and lopsided: the glaive becomes a double moon blade, a sickle moon slants behind her
                                      back, two moon blades circle her, streamers in the seat colour. Capstone: crescent wings
                                      (three blades a side), five circling blades, a violet shadow aura
     e_support  Eclipse Hierophant    round and tall: a ring of moon phases behind the head, a crescent mitre, a veil in the seat
                                      colour, three teal lanterns. Capstone: a second ring turns the other way, a small twilight
                                      dome closes over her, six lanterns
   The elf Lord has no arm pose (PK.lev: lean at the hip y .7 and twist only), so pieces ride the lean and twist rig only.
   Same rules as ascskin-a.js: shared geometry, materials and textures built once and marked keep, nothing per frame,
   per-Lord state in a WeakMap, one tick chained on V3.fxTick. beat(e, v, 'pre'|'pick'|'top'|'end') is called by ascfx-elf.js. */
{
const T = THREE, P2 = Math.PI / 2, TAU = Math.PI * 2, K = V3.kit;
const lin = c => new T.Color(c).convertSRGBToLinear();
const cl = x => Math.max(0, Math.min(1, x)), backOut = x => { const s = 2.2; x -= 1; return 1 + x * x * ((s + 1) * x + s) };
const keep = m => { m.userData.keep = 1; return m };
const MC = {}, GC = {}, TC = {};
const metal = (c, e = '#000000', ei = 0, m = .85, r = .35) => MC[['m', c, e, ei, m, r].join()] ??= keep(new T.MeshStandardMaterial({ color: lin(c), emissive: lin(e), emissiveIntensity: ei, metalness: m, roughness: r, envMapIntensity: 1 }));
const glow = (c, o = 1, map = null, k = 1.6) => MC[['g', c, o, map ? map.uuid : '', k].join()] ??= keep(new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(k), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false, fog: false, map }));
const cloth = (c, map = null) => MC[['c', c, map ? map.uuid : ''].join()] ??= keep(new T.MeshStandardMaterial({ color: lin(c), roughness: .8, metalness: .05, side: T.DoubleSide, map, envMapIntensity: .5 }));
const spm = (c, o = .85, map = null) => MC[['s', c, o, map ? map.uuid : ''].join()] ??= keep(new T.SpriteMaterial({ map: map || M.halo, color: lin(c).multiplyScalar(1.4), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
const geo = (k, f) => GC[k] ??= f();
const tex = (k, w, h, f) => TC[k] ??= (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.strokeStyle = q.fillStyle = '#fff'; q.lineCap = q.lineJoin = 'round'; f(q, w, h); return new T.CanvasTexture(c) })();
const mesh = (g, m, p, r, s) => { const o = new T.Mesh(g, m); if (p) o.position.set(...p); if (r) o.rotation.set(...r); if (s !== undefined) typeof s === 'number' ? o.scale.setScalar(s) : o.scale.set(...s); if (m.blending !== T.AdditiveBlending) o.castShadow = true; return o };
const sprite = (c, s, o, map, p) => { const x = new T.Sprite(spm(c, o, map)); typeof s === 'number' ? x.scale.setScalar(s) : x.scale.set(s[0], s[1], 1); if (p) x.position.set(...p); return x };
const grp = (p, r) => { const o = new T.Group(); if (p) o.position.set(...p); if (r) o.rotation.set(...r); return o };
/* shared shapes */
const box = (x, y, z) => geo(`b${x},${y},${z}`, () => new T.BoxGeometry(x, y, z));
const cyl = (a, b, h, n = 8) => geo(`c${a},${b},${h},${n}`, () => new T.CylinderGeometry(a, b, h, n));
const cone = (r, h, n = 6) => geo(`k${r},${h},${n}`, () => new T.ConeGeometry(r, h, n));
const tor = (r, w, a = TAU, n = 32) => geo(`t${r},${w},${a},${n}`, () => new T.TorusGeometry(r, w, 6, n, a));
const ball = (r, d = 1) => geo(`s${r},${d}`, () => new T.IcosahedronGeometry(r, d));
const plane = (w, h, y0 = 0) => geo(`p${w},${h},${y0}`, () => new T.PlaneGeometry(w, h).translate(0, y0, 0));
const shape = (k, pts, depth = 0, bevel = 0) => geo(k, () => { const s = new T.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); if (!depth) return new T.ShapeGeometry(s); const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: !!bevel, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 1 }); g.translate(0, 0, -depth / 2); return g });
/* a moon crescent in the xy plane: outer circle radius r at the origin, inner circle of the same radius shifted by -d along x,
   so the horns point to -x and the belly to +x; depth > 0 extrudes it */
const moon = (r, d, depth = 0) => shape(`moon${r},${d},${depth}`, (() => { const P = [], n = 18, A = Math.acos(-d / (2 * r)), B = Math.acos(d / (2 * r));
  for (let i = 0; i <= n; i++) { const a = A - i / n * 2 * A; P.push([Math.cos(a) * r, Math.sin(a) * r]) } for (let i = 1; i < n; i++) { const a = -B + i / n * 2 * B; P.push([Math.cos(a) * r - d, Math.sin(a) * r]) } return P })(), depth, depth ? depth * .3 : 0);
const leafG = () => shape('leaf', [[0, 0], [.035, .03], [.045, .08], [.025, .13], [0, .16], [-.025, .13], [-.045, .08], [-.035, .03]]);

/* textures (white, tinted by the material) */
/* a ring of eight moon phases, new moon at the top */
const T_PHASE = () => tex('phase', 256, 256, q => { q.translate(128, 128); q.shadowColor = '#fff'; q.shadowBlur = 8; q.lineWidth = 5; q.beginPath(); q.arc(0, 0, 112, 0, 7); q.stroke(); q.lineWidth = 2; q.beginPath(); q.arc(0, 0, 70, 0, 7); q.stroke();
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU - P2, x = Math.cos(a) * 91, y = Math.sin(a) * 91, f = i / 8; q.save(); q.translate(x, y); q.lineWidth = 2; q.beginPath(); q.arc(0, 0, 14, 0, 7); q.stroke();
    q.beginPath(); q.arc(0, 0, 14, -P2, P2, f > .5); const k = Math.cos(f * TAU) * 14; q.ellipse(0, 0, Math.abs(k), 14, 0, P2, -P2, (f > .5) !== (k > 0)); q.fill(); q.restore() }
  for (let i = 0; i < 24; i++) { q.save(); q.rotate(i / 24 * TAU); q.fillRect(-1.5, -64, 3, i % 3 ? 6 : 12); q.restore() } });
/* a root rune for the Warden's shield */
const T_ROOT = () => tex('root', 128, 192, q => { q.shadowColor = '#fff'; q.shadowBlur = 8; q.lineWidth = 6; q.beginPath(); q.moveTo(64, 30); q.lineTo(64, 120);
  for (const s of [-1, 1]) { q.moveTo(64, 60); q.quadraticCurveTo(64 + s * 20, 46, 64 + s * 34, 26); q.moveTo(64, 120); q.quadraticCurveTo(64 + s * 14, 140, 64 + s * 36, 168); q.moveTo(64, 96); q.quadraticCurveTo(64 + s * 26, 104, 64 + s * 40, 124) } q.stroke();
  q.beginPath(); q.arc(64, 78, 12, 0, 7); q.fill() });

/* where things sit on the elf Lord (model units, models.js elfMan at s 1.12). No arm pose: arms 0 */
const ELF = { hip: .7, sh: 1.48, head: 1.7, hzH: 0, top: 1.86, shx: .2, shy: 1.48, back: -.17, hx: .32, hy: .95, hz: .12, gx: .34, gy: 2.35, gz: .16, fs: -1, arms: 0 };

/* ---------- per-Lord state, rig and the frame tick (as in ascskin-a.js) ---------- */
const ST = new WeakMap(), LIVE = new Set(); let clock = 0;
const kit = (S, g, u, path) => {
  const R = ELF, lean = grp([0, R.hip, 0]), l2 = grp([0, -R.hip, 0]), tw = grp(); S.add(lean); lean.add(l2); l2.add(tw);
  const st = { g, u, path, top: topOn(u), R, rig: [lean, tw], anim: [], pcs: [], rv: null, hid: 0, mis: 0 }; ST.set(S, st); LIVE.add(S);
  return { R, S, top: st.top, body: tw, root: S, an: (o, f) => { st.anim.push([o, f]); return o }, pc: o => { st.pcs.push(o); return o }, pcol: PCOL[u.o] || '#888888' };
};
const seen = u => clsSeen(u.o, typeof viewer === 'function' ? viewer() : u.o);
const skinIn = g => g.children.find(o => o.name === 'ascSkin');
const mkSkin = (v, path) => { const S = new T.Group(); S.name = 'ascSkin'; V3.ascSkin[path].build(S, v.u, v.tall / v.g.scale.x, v.g); v.g.add(S); v.gear = [v.u.load?.id, isLev(v.u) && awake(), v.u.x2, path].join(); return S };
/* the materialize: every piece pops in with a flare, a ring of moonlight climbs the Lord, sparks fly from the pieces */
const reveal = (S, k) => { const st = ST.get(S); if (!st) return; endReveal(S); const C = COL[st.path] || ['#fff', '#fff'], big = k === 'top';
  const fx = []; st.pcs.forEach((o, i) => { const f = new T.Sprite(new T.SpriteMaterial({ map: M.halo, color: lin(C[i % 2]).multiplyScalar(2), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); f.position.copy(o.position); o.parent.add(f); fx.push(f) });
  const ring = new T.Mesh(tor(.62, .035, TAU, 48), new T.MeshBasicMaterial({ color: lin(C[0]).multiplyScalar(2), transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); ring.rotation.x = P2; S.add(ring);
  const s0 = st.pcs.map(o => o.scale.clone()); st.pcs.forEach(o => o.scale.setScalar(.001));
  st.rv = { t: 0, d: big ? 1.6 : 1.25, fx, ring, s0, big, top: st.R.top + .4 };
  if (!K.reduce) { const w = new T.Vector3(); st.pcs.forEach((o, i) => setTimeout(() => { if (!o.parent) return; o.getWorldPosition(w); K.burst(w.x, w.y, w.z, C[i % 2], big ? 7 : 4, .5) }, (120 + i * 70) / V3.speed)) } };
const endReveal = S => { const st = ST.get(S), r = st?.rv; if (!r) return; r.fx.forEach(f => { f.parent?.remove(f); f.material.dispose() }); S.remove(r.ring); r.ring.material.dispose(); st.pcs.forEach((o, i) => o.scale.copy(r.s0[i])); st.rv = null };
const stepReveal = (S, st, dt) => { const r = st.rv; r.t += dt * V3.speed; const n = st.pcs.length, stag = Math.min(.09, .5 / Math.max(1, n));
  st.pcs.forEach((o, i) => { const q = cl((r.t - .08 - i * stag) / .45), s = q <= 0 ? .001 : backOut(q); o.scale.copy(r.s0[i]).multiplyScalar(Math.max(.001, s)); const f = r.fx[i]; const fq = cl((r.t - .02 - i * stag) / .55); f.material.opacity = Math.sin(fq * Math.PI) * .95; f.scale.setScalar((r.big ? 1.6 : 1.1) * (.3 + fq)) });
  const q = cl(r.t / r.d); r.ring.position.y = .1 + q * (r.top + .2); r.ring.scale.setScalar((r.big ? 1.25 : 1) * (1.1 - q * .55)); r.ring.material.opacity = Math.sin(q * Math.PI) * .9;
  if (r.t >= r.d + .1) endReveal(S) };
let warned = 0;
const tick = (dt, t) => { clock = t; for (const S of LIVE) { const st = ST.get(S), g = st.g; if (S.parent !== g || !g.parent || !g.parent.parent) { if (st.rv) endReveal(S); LIVE.delete(S); continue }
  const P = g.userData.pose?.P.value; if (P) { const [l, w] = st.rig; l.rotation.x = P.z; w.rotation.y = P.w }
  if (!S.visible) { if (st.hid && t - st.hid > 12) S.visible = true; continue }
  const tt = K.reduce ? 0 : t; for (const [o, f] of st.anim) f(o, tt, dt);
  if (st.rv) stepReveal(S, st, dt);
  /* the capstone look when its show did not play (Lord carried or off board at the round change) */
  if (!st.top && !st.rv && G.round >= ASC_TOP) { st.mis ||= t; if (t - st.mis > 6) { const v = V3.VU.get(st.u.id); if (v && v.g === g && seen(st.u)) { g.remove(S); LIVE.delete(S); reveal(mkSkin(v, st.path), 'top') } } } } };
const prevTick = V3.fxTick; V3.fxTick = (dt, t) => { prevTick?.(dt, t); try { tick(dt, t) } catch (err) { if (!warned++) console.error(err) } };
const beat = (e, v, k) => { v = v && V3.VU.get(v.id) === v ? v : V3.VU.get(e.u); if (!v || v.u.k !== 'lord') return; const g = v.g; let S = skinIn(g);
  if (k === 'pre') { if (S) { S.visible = false; const st = ST.get(S); if (st) st.hid = clock } return }
  if (k === 'end') { if (S && !S.visible) S.visible = true; return }
  if (G.P[v.u.o]?.cls !== e.path || !seen(v.u)) return;
  if (S && (k === 'top' && !ST.get(S)?.top)) { g.remove(S); LIVE.delete(S); S = null }
  if (!S) S = mkSkin(v, e.path); S.visible = true; const st = ST.get(S); if (st) st.hid = 0; reveal(S, k);
  if (!K.reduce) { const p = v.root.position, C = COL[e.path]; K.shock(p.x, p.y, p.z, C[0], k === 'top' ? 3.2 : 2.4, 600); K.pillar(p.x, p.y, p.z, C[1], v.tall * 2.4, 700) } };

/* path colours: the glow first, the trim second (ascfx-elf.js PAL, brightened so they read on the dark board) */
const COL = { e_siege: ['#ffa01e', '#d8c08a'], e_assassin: ['#6a3cff', '#b8c8ff'], e_support: ['#22e0a8', '#a8ffe0'] };

/* small reusable builders */
const spin = (ax, sp) => (o, t) => { o.rotation[ax] = t * sp };
const bob = (y0, a, sp, ph = 0) => (o, t) => { o.position.y = y0 + Math.sin(t * sp + ph) * a };
const orbit = (r, y0, sp, ph, a = .06) => (o, t) => { const q = t * sp + ph; o.position.set(Math.cos(q) * r, y0 + Math.sin(q * 2.3) * a, Math.sin(q) * r) };
const pulse = (s0, a, sp, ph = 0) => (o, t) => o.scale.setScalar(s0 * (1 + Math.sin(t * sp + ph) * a));

const SK = {};
/* Witherbark Warden: an ancient tree given armour. Two bark antlers branch wide from the temples with amber sap at the tips and
   leaves in the seat colour, bark pauldrons with thorns, a tall bark shield with a glowing root rune in the knife hand.
   Capstone: the antlers grow a third tier and bloom, eight thorn roots rise round her feet, a heart of sap burns in her chest */
const branch = (k, par, len, r, depth, sapM, barkM, leafM, side, tip) => {
  /* one tine: a tapered bark cylinder from the parent's origin along +y; children fork from its upper part */
  par.add(mesh(cyl(r * .6, r, len, 5), barkM, [0, len / 2, 0]));
  if (depth <= 0) { const s = sprite(COL.e_siege[0], .2 + r * 3, .95, null, [0, len, 0]); par.add(s, mesh(ball(r * .9, 0), sapM, [0, len, 0])); k.an(s, pulse(.2 + r * 3, .18, 3, len * 20)); if (leafM) par.add(mesh(leafG(), leafM, [0, len * .7, 0], [0, side * .6, side * -1.1], 1.3)); return }
  const forks = depth > 1 ? [[.5, 1.0], [1, -.5]] : tip ? [[.45, 1.0], [.75, -.7], [1, .2]] : [[.55, .95], [1, -.35]];
  forks.forEach(([f, a], i) => { const c = grp([0, len * f, 0], [i ? .25 : -.2, 0, side * a]); par.add(c); branch(k, c, len * (i === forks.length - 1 ? .8 : .62), r * .7, depth - 1, sapM, barkM, leafM, side, tip) });
};
SK.e_siege = (S, u, h0, g) => { const k = kit(S, g, u, 'e_siege'), { R, body, top } = k, [c, c2] = COL.e_siege;
  const bark = metal('#5a3e26', '#1a0c00', .2, .1, .85), bark2 = metal('#7a5834', '#000000', 0, .15, .8), sap = metal('#5a3000', c, 2.4, .2, .4), leaf = cloth(k.pcol), sapG = glow(c, .95, null, 2.2);
  /* antlers */
  for (const s of [-1, 1]) { const a = grp([s * .08, R.head + .06, R.hzH - .02], [-.12, 0, s * -(top ? .95 : 1.05)]); branch(k, a, top ? .56 : .46, .055, top ? 3 : 2, sap, bark, leaf, -s, top); body.add(k.pc(a)) }
  /* bark pauldrons: three stacked plates with thorns and a sap crack */
  for (const s of [-1, 1]) { const p = grp([s * (R.shx + .04), R.shy + .03, -.01], [0, 0, s * -.35]);
    for (let i = 0; i < 3; i++) p.add(mesh(box(.26 - i * .05, .06, .24 - i * .04), i % 2 ? bark2 : bark, [s * i * .03, i * .045, 0]));
    p.add(mesh(box(.2, .012, .012), sapG, [0, .04, .125]));
    for (let i = 0; i < 3; i++) p.add(mesh(cone(.03, .2, 4), bark2, [s * (.06 + i * .02), .12, (i - 1) * .08], [0, 0, -s * (.5 + i * .2)]));
    body.add(k.pc(p)) }
  /* tower shield in the knife hand */
  const sh = grp([R.fs * (R.hx + .1), R.hy + .1, R.hz + .06], [0, R.fs * .5, 0]), SG = shape('wshield', [[-.2, -.46], [.2, -.46], [.25, -.1], [.22, .3], [0, .46], [-.22, .3], [-.25, -.1]], .07, .015);
  sh.add(mesh(SG, bark), mesh(SG, bark2, [0, 0, -.03], null, [1.12, 1.07, .5]), mesh(plane(.34, .5), glow(c, 1, T_ROOT(), 2.2), [0, -.01, .052]));
  for (const y of [-.3, .25]) sh.add(mesh(box(.46, .035, .09), bark2, [0, y, 0]));
  if (top) sh.add(sprite(c, .9, .45, null, [0, 0, .1]));
  body.add(k.pc(sh));
  /* leaves fluttering from the shoulders in the seat colour */
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const l = mesh(leafG(), leaf, [s * (R.shx + .14 + i * .03), R.shy - .05 - i * .1, -.08], [0, 0, s * (2.4 + i * .3)], 1.4); k.an(l, (o, t) => { o.rotation.x = Math.sin(t * 2.4 + i + s) * .3 }); body.add(l) }
  if (top) {
    /* thorn roots round the feet, curling up and out */
    const rr = grp([0, 0, 0]); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2, rt = grp([Math.cos(a) * .42, 0, Math.sin(a) * .42], [Math.sin(a) * .5, 0, -Math.cos(a) * .5]);
      rt.add(mesh(cone(.05, .55 + (i % 3) * .12, 5), bark, [0, .27, 0]), mesh(cone(.02, .2, 4), sap, [0, .6 + (i % 3) * .1, 0])); k.an(rt, (o, t) => { o.scale.y = 1 + Math.sin(t * 1.5 + i) * .08 }); rr.add(rt) }
    rr.add(sprite(c, [1.8, .5], .35, null, [0, .15, 0])); S.add(k.pc(rr));
    const ht = grp([0, R.shy - .3, .15]); ht.add(mesh(ball(.06, 1), sap), sprite(c, .55, .9)); k.an(ht, pulse(1, .15, 4)); body.add(k.pc(ht)) } };

/* Umbral Glaivemaster: the moon as a weapon. The glaive head becomes a double moon blade with a silver edge and a streamer in
   the seat colour, a thin sickle moon slants behind her back, two small moon blades circle her at the waist.
   Capstone: crescent wings, three blades a side fanned in a V, five circling blades, a violet shadow aura */
SK.e_assassin = (S, u, h0, g) => { const k = kit(S, g, u, 'e_assassin'), { R, body, top } = k, [c, c2] = COL.e_assassin;
  const steel = metal('#3a3060', c, .5, 1, .2), edge = glow(c2, .95, null, 1.3), vio = glow(c, .75, null, 1.5);
  /* the double moon blade on the glaive head: a big crescent on the inner side, a smaller one outside, a spike between */
  const gh = grp([R.gx, R.gy - .02, R.gz]);
  const b1 = grp([0, .05, -.38], [0, P2, 0]); b1.add(mesh(moon(.42, .2, .03), steel, null, [0, 0, Math.PI]), mesh(moon(.5, .2), vio, [0, 0, -.025], [0, 0, Math.PI]), mesh(moon(.43, .34), edge, [0, 0, .022], [0, 0, Math.PI]));
  const b2 = grp([0, .08, .3], [0, P2, 0]); b2.add(mesh(moon(.26, .12, .025), steel), mesh(moon(.27, .18), edge, [0, 0, .018]));
  gh.add(b1, b2, mesh(cone(.035, .36, 4), steel, [0, .3, 0]), sprite(c2, .5, .8, null, [0, .32, 0]), sprite(c, 1.1, .35, null, [0, .1, -.1]));
  const rib = grp([0, -.12, 0]); const rm = mesh(plane(.07, .9, -.45), cloth(k.pcol), [0, 0, 0]); rib.add(rm); k.an(rib, (o, t) => { o.rotation.x = .5 + Math.sin(t * 2.2) * .25; o.rotation.z = Math.sin(t * 1.7) * .2 }); gh.add(rib);
  body.add(k.pc(gh));
  /* sickle moon slanting behind the back */
  const sk = grp([0, R.shy + .05, R.back - .12], [0, 0, -.5]); sk.add(mesh(moon(.62, .26), glow(c, .85, null, 1.5), [0, 0, 0], [0, 0, P2]), mesh(moon(.6, .44), glow(c2, .7, null, 1.2), [0, 0, .01], [0, 0, P2]), sprite(c, 1.4, .3, null, [0, .2, -.02]));
  k.an(sk, (o, t) => { o.rotation.z = -.5 + Math.sin(t * 1.2) * .05 }); body.add(k.pc(sk));
  /* streamers from the shoulders */
  for (const s of [-1, 1]) { const st = grp([s * (R.shx + .02), R.shy, R.back]); const sm = mesh(plane(.12, 1.0, -.5), cloth(k.pcol)), sg = mesh(plane(.12, 1.0, -.5), glow(c, .3, null, 1.2), [0, 0, -.005]); st.add(sm, sg);
    k.an(st, (o, t) => { o.rotation.x = .5 + Math.sin(t * 2.6 + s) * .2; o.rotation.z = s * (.25 + Math.sin(t * 1.9 + s) * .1) }); body.add(k.pc(st)) }
  /* circling moon blades */
  const nb = top ? 5 : 2; for (let i = 0; i < nb; i++) { const m = grp(); m.add(mesh(moon(.13, .06), edge), sprite(c, .35, .7)); const ob = orbit(.62, top ? .8 + (i % 2) * .5 : 1.0, 1.8, i / nb * TAU, .08);
    k.an(m, (o, t) => { ob(o, t); o.rotation.set(P2, 0, -t * 7) }); S.add(k.pc(m)) }
  if (top) {
    /* crescent wings */
    for (const s of [-1, 1]) { const w = grp([s * .12, R.shy + .05, R.back - .06]); for (let i = 0; i < 3; i++) { const b = grp(null, [0, 0, s * -(.45 + i * .5)]); b.add(mesh(moon(.58 - i * .08, .4), glow(i % 2 ? '#a070ff' : c, .75, null, 1.4), [0, .55 - i * .05, 0], [0, 0, s > 0 ? P2 * .9 : P2 * 1.1], [1, 1, 1])); w.add(b) }
      k.an(w, (o, t) => { o.rotation.y = s * (.3 + Math.sin(t * 1.6) * .12) }); body.add(k.pc(w)) }
    const au = sprite(c, [1.8, 2.6], .3, null, [0, 1.2, -.1]); k.an(au, (o, t) => { o.material.opacity = .3; o.scale.set(1.8 + Math.sin(t * 3) * .1, 2.6, 1) }); S.add(k.pc(au)) } };

/* Eclipse Hierophant: the priestess of dusk. A ring of eight moon phases turns behind her head, a tall crescent mitre with a
   teal gem, a long veil in the seat colour, three teal lanterns drifting round her.
   Capstone: a second, larger phase ring turns the other way, a small glass dome of twilight closes over her, six lanterns */
SK.e_support = (S, u, h0, g) => { const k = kit(S, g, u, 'e_support'), { R, body, top } = k, [c, c2] = COL.e_support;
  const silver = metal('#e4ecf4', '#1a4a3a', .3, 1, .2), gem = glow(c, 1, null, 1.8);
  /* the phase ring */
  const ha = grp([0, R.head + .12, R.back - .12]), d = mesh(plane(1.3, 1.3), glow(c, .95, T_PHASE(), 1.4)); ha.add(d, sprite(c, 1.1, .25), mesh(geo('ring1', () => new T.TorusGeometry(.66, .018, 6, 64)), silver)); k.an(d, spin('z', .25));
  if (top) { const d2 = mesh(plane(1.9, 1.9), glow(c, .55, T_PHASE(), 1.2), [0, 0, -.02]); ha.add(d2); k.an(d2, spin('z', -.16)) }
  body.add(k.pc(ha));
  /* crescent mitre: horns up, a gem in the cradle */
  const mi = grp([0, R.top - .04, R.hzH + .02]); mi.add(mesh(moon(.27, .15, .04), silver, [0, .22, 0], [0, 0, -P2]), mesh(moon(.28, .2), glow(c, .8, null, 1.5), [0, .22, .025], [0, 0, -P2]), mesh(geo('gem', () => new T.OctahedronGeometry(.055, 0)), gem, [0, .16, .04], null, [1, 1.5, 1]), sprite(c, .45, .9, null, [0, .16, .06]));
  if (top) mi.add(sprite(c2, .9, .6, null, [0, .2, .05]));
  body.add(k.pc(mi));
  /* the veil */
  const vl = grp([0, R.head + .1, R.back + .02], [.12, 0, 0]); const vm = mesh(plane(.42, 1.4, -.7), cloth(k.pcol)), vg = mesh(plane(.44, 1.42, -.71), glow(c, .25, null, 1.4), [0, 0, -.01]); vl.add(vm, vg);
  k.an(vl, (o, t) => { o.rotation.x = .12 + Math.sin(t * 1.4) * .05 }); body.add(k.pc(vl));
  /* lanterns */
  const nl = top ? 6 : 3; for (let i = 0; i < nl; i++) { const l = grp(); l.add(mesh(cyl(.035, .035, .012, 6), silver, [0, .06, 0]), mesh(geo('lant', () => new T.OctahedronGeometry(.05, 0)), gem, null, null, [1, 1.4, 1]), sprite(c, .42, .85));
    const ob = orbit(.6 + (i % 2) * .12, .75 + (i % 3) * .25, .5, i / nl * TAU, .08); k.an(l, ob); S.add(k.pc(l)) }
  if (top) { const dm = mesh(geo('edome', () => new T.SphereGeometry(1, 32, 10, 0, TAU, 0, P2)), glow(c, .14, null, 1.3), [0, 0, 0], null, [1, 1.25, 1]); const rim = mesh(tor(1, .015, TAU, 64), glow(c2, .8, null, 2), [0, .02, 0], [P2, 0, 0]);
    k.an(dm, (o, t) => { o.rotation.y = t * .1 }); S.add(k.pc(dm), k.pc(rim)) } };

/* ---------- register ---------- */
V3.ascSkin = Object.assign(V3.ascSkin || {}, Object.fromEntries(Object.entries(SK).map(([id, f]) => [id, { build: f, beat }])));
}
