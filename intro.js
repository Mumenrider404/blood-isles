/* Opening cutscene: a priestess walks into the blood and Morvessa rises. V3.introAt draws one moment of it. */
{
const T = THREE, CX = -.433, DUR = 14, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x) }, mix = (a, b, t) => a + (b - a) * t;
const css = document.createElement('style'); css.textContent = `#intro{position:fixed;inset:0;z-index:30;cursor:pointer;overflow:hidden;--bar:0;--fade:0;--name:0}#intro i{position:absolute;left:0;right:0;height:calc(var(--bar)*9%);background:#000}#intro i.t{top:0}#intro i.b{bottom:0}#intro .f{position:absolute;inset:0;background:#000;opacity:var(--fade)}#intro .n{position:absolute;left:0;right:0;bottom:14%;text-align:center;opacity:var(--name);pointer-events:none}#intro h2{margin:0;font-size:clamp(44px,11vw,104px);color:#e8c27a;text-shadow:0 0 24px #c01808,0 3px 0 #000;letter-spacing:.06em}#intro p{margin:2px 0 0;font-size:clamp(17px,4vw,30px);color:#e0d2c0;text-shadow:0 2px 6px #000}#intro small{position:absolute;right:14px;bottom:12px;color:#b9a68c;font-size:14px;z-index:2}body.intro #hud,body.intro #ban,body.intro #fx{visibility:hidden}`; document.head.append(css);
let el, st = null, done = null;
const setup = () => {
  const s = V3.S(), woman = M.make('witch', -1), cape = M.make('cape', -1); for (const g of [woman, cape]) { g.scale.setScalar(1.3); g.rotation.y = Math.PI; g.traverse(o => o.frustumCulled = false); s.add(g) }
  const rings = [...Array(5)].map(() => { const m = new T.Mesh(new T.TorusGeometry(1, .035, 6, 56).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#ff2a14', transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })); m.visible = false; s.add(m); return m });
  const n = 260, P = new Float32Array(n * 3), seed = [...Array(n)].map(() => [Math.random() * 6.283, Math.sqrt(Math.random()), Math.random(), .5 + Math.random()]), pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(P, 3)); const drops = new T.Points(pg, new T.PointsMaterial({ map: M.halo, color: '#ff2a14', size: .34, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); drops.frustumCulled = false; drops.seed = seed; drops.visible = false; s.add(drops);
  const lamp = new T.PointLight('#ffb080', 0, 9, 1.5); s.add(lamp);
  st = { s, woman, cape, rings, drops, lamp, t: 0, floor: .35 };
};
const clear = () => { if (!st) return; const { s, woman, cape, rings, drops, lamp } = st; for (const o of [woman, cape, drops, lamp, ...rings]) s.remove(o); M.free(woman); M.free(cape); for (const r of rings) { r.geometry.dispose(); r.material.dispose() } drops.geometry.dispose(); drops.material.dispose(); st = null };
const draw = (t, cam, R) => {
  const { woman, cape, rings, drops, lamp, floor } = st, tall = innerWidth < innerHeight, boss = V3.boss();
  /* woman: stands at the edge, lets the cloak fall, walks in until the blood closes over her */
  const walk = cl((t - 4.6) / 4.2), z = mix(5.3, .9, walk), sunk = sm(3.9, .9, z), y = mix(floor, -2.7, sunk), step = walk > 0 && walk < 1 ? Math.abs(Math.sin(t * 3.6)) * .05 * (1 - sunk) : 0;
  woman.visible = t < 9.1; woman.position.set(CX + (walk > 0 && walk < 1 ? Math.sin(t * 3.6) * .035 : 0), y + step, z); woman.rotation.z = walk > 0 && walk < 1 ? Math.sin(t * 3.6) * .018 : 0;
  const fall = sm(2.4, 3.9, t); cape.visible = t < 10; cape.position.set(CX, floor + .01, 5.3 + fall * .25); cape.scale.set(1.3 * (1 + fall * .45), 1.3 * mix(1, .07, fall * fall), 1.3 * (1 + fall * .9));
  lamp.position.set(CX + 1.6, floor + 2.6, z + 2.2); lamp.intensity = 5 * (1 - sm(7, 8.6, t));
  /* ripples while she sinks, then the pool boils */
  rings.forEach((m, i) => { let p, x = CX, rz, r; if (t < 9.2) { p = ((t - 6.2) * .8 - i * .28); rz = Math.max(.9, Math.min(z, 3.4)); r = .3 + p * 2.4; m.visible = p > 0 && p < 1 } else { p = (t - 9.9 - i * .22) / 1.5; rz = 0; r = .6 + p * 6; m.visible = p > 0 && p < 1 } if (m.visible) { m.position.set(x, -.08, rz); m.scale.set(r, 1, r); m.material.opacity = (1 - p) * .75 } });
  drops.visible = t > 8.4 && t < 13; if (drops.visible) { const a = drops.geometry.attributes.position, boil = sm(8.4, 9.8, t), up = sm(9.9, 10.3, t); drops.seed.forEach(([h, r, q, v], i) => { const life = (t * v * (.7 + up) + q) % 1, rr = .3 + r * (1.4 + up * 2); a.setXYZ(i, CX + Math.cos(h) * rr, -.12 + Math.sin(life * 3.1416) * (.3 * boil + 3.4 * up * (1 - r * .6)), Math.sin(h) * rr) }); a.needsUpdate = true; drops.material.opacity = 1 - sm(11.6, 13, t) }
  /* Morvessa */
  if (boss) { const up = sm(9.8, 11.6, t); boss.root.visible = t > 9.7; boss.g.position.y = mix(-5.2, -.25, up) + (t > 11.6 ? Math.sin((t - 11.6) * 1.8) * .08 : 0); boss.g.rotation.y = 0; M.pose(boss.g, { lean: -.2 * sm(11.3, 11.9, t) * (1 - sm(12.8, 13.6, t)), glow: 1 + 1.6 * sm(11.2, 11.8, t) * (1 - sm(12.6, 13.4, t)) }) }
  /* camera: behind her until the blood takes her, then from below the thing that comes up */
  let px, py, pz, tx, ty, tz, fov = tall ? 50 : 34;
  if (t < 2.4) { const e = sm(0, 2.4, t); px = CX + mix(.5, .15, e); py = mix(5.2, 3.9, e); pz = mix(10.6, 9.3, e); tx = CX; ty = 1.1; tz = 3.4 }
  else if (t < 4.6) { const e = sm(2.4, 4.6, t); px = CX + mix(.15, -.35, e); py = mix(3.9, 3.2, e); pz = mix(9.3, 8.2, e); tx = CX; ty = mix(1.1, 1.5, e); tz = mix(3.4, 4.4, e) }
  else if (t < 9.2) { const e = sm(4.6, 9, t); px = CX + mix(-.35, .3, e); py = mix(3.2, 5.4, e); pz = mix(8.2, 7.6, e); tx = CX; ty = mix(1.5, -.1, e); tz = mix(4.4, .9, e) }
  else { const e = sm(9.2, 11.8, t), o = sm(12.6, DUR, t); px = CX + mix(-1, -.25, e) * (1 - o); py = mix(2, 1.9, e) + o * 3; pz = mix(6.6, 8.2, e) + o * 3 + (tall ? 2 : 0); tx = CX; ty = mix(.3, 2.1, sm(9.9, 11.6, t)); tz = 0; fov = tall ? 58 : 40 }
  const shake = V3.calmMotion ? 0 : (t > 9.8 && t < 11.6 ? .07 : 0) + (t > 11.5 ? .28 * Math.exp(-(t - 11.5) * 3.5) : 0);
  cam.clearViewOffset(); cam.fov = fov; cam.position.set(px + (Math.random() - .5) * shake, py + (Math.random() - .5) * shake, pz); cam.lookAt(tx, ty, tz); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  R.toneMappingExposure = 1.25 * (1 - .72 * sm(7.6, 9, t) * (1 - sm(10.2, 11.4, t)));
  if (el) { const q = el.style; q.setProperty('--bar', sm(0, .8, t) * (1 - sm(13.3, DUR, t))); q.setProperty('--fade', Math.max(1 - sm(0, .9, t), sm(13.2, 13.75, t) * (1 - sm(13.75, DUR, t)))); q.setProperty('--name', sm(11.5, 12, t) * (1 - sm(13, 13.4, t))) }
};
const CUES = [[0, () => V3.sfx('gong', { g: .45, r: .8 })], [2.4, () => V3.sfx('wing', { g: .7, r: .7 })], [5.6, () => V3.sfx('crumble', { g: .35, r: .6 })], [6.6, () => V3.sfx('ultrise', { g: .7, r: .7 })], [8.4, () => V3.sfx('lev_atk', { g: .5, r: .55 })], [9.8, () => { V3.sfx('boom', { g: 1.1, r: .6 }); V3.sfx('crumble', { g: .9 }) }], [11.4, () => { const [n, r] = V3.vname('banshee', 'call'); V3.sfx(n, { g: 1.1, r: .8 * r }); V3.sfx('lev_atk', { g: 1.2, r: .8 }) }], [11.9, () => V3.sfx('gong', { g: .8 })]];
const finish = () => {
  if (!done) return; const end = done; done = null; V3.introTick = null; const R = V3.R(); R.toneMappingExposure = 1.25; const b = V3.boss(); if (b) { b.root.visible = true; b.g.position.y = -.25; M.pose(b.g, {}) } clear(); el?.remove(); el = null; document.body.classList.remove('intro'); cameraReset?.(); V3.duck?.(1); end();
};
let cameraReset = null;
V3.introAt = draw; V3.introSetup = setup;
V3.intro = () => new Promise(res => {
  if (V3.cine === false || !V3.boss()) return res();
  finish(); done = res; setup(); document.body.classList.add('intro'); el = document.createElement('div'); el.id = 'intro'; el.innerHTML = '<div class="f"></div><i class="t"></i><i class="b"></i><div class="n"><h2>Seraphine</h2><p>The Two-Faced Angel</p></div><small>Tap to skip</small>'; document.body.append(el); el.addEventListener('pointerdown', e => { e.preventDefault(); finish() });
  let t0 = null, k = 0; const boss = V3.boss(); boss.root.visible = false; V3.duck?.(.55);
  cameraReset = () => { const c = st0; if (c) { c.fov = 32; c.updateProjectionMatrix() } };
  V3.introTick = (cam, R) => { st0 = cam; t0 ??= performance.now(); const t = (performance.now() - t0) / 1000; if (t >= DUR) return finish(); while (k < CUES.length && t >= CUES[k][0]) CUES[k++][1](); draw(t, cam, R) };
  const guard = () => { if (done !== res) return; if (t0 !== null && performance.now() - t0 > DUR * 1000 + 400) return finish(); setTimeout(guard, 500) }; guard();
});
let st0 = null;
addEventListener('keydown', e => { if (done) { e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat) finish() } }, true);
}
