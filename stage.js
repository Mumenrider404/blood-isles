/* race selection as a place: the four Lords wait on a wooden deck at night around a brazier. Original set, built from primitives */
(() => {
  const T = THREE;
  const RC = Object.keys(SKIN), N = RC.length, TWO = N > 7;
  /* up to 7 Lords stand in one curved row. More stand in two staggered rows: the back row on a riser, the front row split around the brazier
     (odd counts put one Lord just behind the brazier), so every Lord shows at 1280x800 and wider */
  const NB2 = TWO ? Math.ceil(N / 2) : N, NF = N - NB2, sym = (n, half) => Array.from({ length: n }, (_, i) => i - (n - 1) / 2 + (half && n % 2 ? .5 : 0)),
    /* the front row sits half a step off the back row; with an even back row and an even front row the middle slot is the brazier's */
    BU = sym(NB2), FU = NB2 % 2 ? sym(NF).map(x => NF % 2 ? x + .5 : x) : NF % 2 ? sym(NF) : sym(NF + 1).filter(x => x !== 0),
    SP = TWO ? Math.min(1.9, 5.4 / Math.max(...BU.map(Math.abs), ...FU.map(Math.abs))) : 1.9, BX = BU.map(x => x * SP), FX = FU.map(x => x * SP),
    XS = TWO ? [...BX, ...FX] : RC.map((r, i) => (i - (N - 1) / 2) * 1.9),
    ZS = TWO ? RC.map((r, i) => i < NB2 ? -1.55 : .3) : RC.map((r, i) => -.55 + .12 * Math.min(i, N - 1 - i) - (i === (N - 1) / 2 ? .45 : 0)),
    YS = RC.map((r, i) => TWO && i < NB2 ? .42 : 0), FIT = TWO ? .88 : 1;
  let s, c, fire, sparks, rain, flames = [], hero = {}, sel = 'human', cx = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const tex = (w, h, draw) => { const e = document.createElement('canvas'); e.width = w; e.height = h; draw(e.getContext('2d')); const t = new T.CanvasTexture(e); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; return t };
  const wood = () => tex(256, 256, q => { q.fillStyle = '#4a3121'; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 1400; i++) { q.fillStyle = `rgba(${Math.random() < .5 ? '15,8,4' : '140,100,66'},${rnd(.05, .3)})`; q.fillRect(rnd(0, 256), rnd(0, 256), rnd(.6, 2), rnd(6, 50)) } for (let x = 0; x < 256; x += 43) { q.fillStyle = '#0b0604'; q.fillRect(x, 0, 3, 256); q.fillStyle = '#241811'; for (const y of [18, 236]) { q.beginPath(); q.arc(x + 12, y, 3, 0, 7); q.fill() } } });
  const glow = col => tex(64, 64, q => { const g = q.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64) });
  const add = (g, mat, x, y, z, rz = 0, ry = 0) => { const m = new T.Mesh(g, mat); m.position.set(x, y, z); m.rotation.set(0, ry, rz); m.castShadow = m.receiveShadow = true; s.add(m); return m };
  const sprite = (map, col, op, w, h, x, y, z) => { const m = new T.Sprite(new T.SpriteMaterial({ map, color: col, opacity: op, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); m.scale.set(w, h, 1); m.position.set(x, y, z); s.add(m); return m };
  function build(env) {
    s = new T.Scene(); s.environment = env; s.background = tex(8, 256, q => { const g = q.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#050a1c'); g.addColorStop(.55, '#1d3054'); g.addColorStop(1, '#0a0b12'); q.fillStyle = g; q.fillRect(0, 0, 8, 256) }); s.fog = new T.FogExp2('#101a2e', .022);
    c = new T.PerspectiveCamera(30, 1, .1, 120);
    const W = wood(); W.repeat.set(5, 2); const WP = new T.MeshStandardMaterial({ map: W, color: '#8a7a70', roughness: .6, metalness: .1, envMapIntensity: .1 }), WD = new T.MeshStandardMaterial({ map: wood(), color: '#6e5d52', roughness: .85, envMapIntensity: .08 }), IR = new T.MeshStandardMaterial({ color: '#232226', metalness: .7, roughness: .55, envMapIntensity: .15 }), RO = new T.MeshStandardMaterial({ color: '#4a3a26', roughness: .95, envMapIntensity: .1 }), DK = new T.MeshBasicMaterial({ color: '#080b14' });
    add(new T.BoxGeometry(14, .5, 5), WP, 0, -.25, -.4); add(new T.BoxGeometry(14.2, .35, .3), WD, 0, -.55, 2.1); for (let x = -6.6; x <= 6.6; x += 2.2) { add(new T.BoxGeometry(.3, 2.4, .3), WD, x, -1.8, 2); add(new T.BoxGeometry(.14, 2.9, .14), WD, x + 1.1, -1.7, 1.95, .75) }
    for (const x of [-6.2, -2.75, 2.75, 6.2]) add(new T.BoxGeometry(.38, 5, .38), WD, x, 2.5, -2.3); add(new T.BoxGeometry(13.6, .42, .46), WD, 0, 4.75, -2.3); for (let x = -6; x <= 6; x += .9) add(new T.BoxGeometry(.11, 1.15, .11), WD, x, .58, -2.45); add(new T.BoxGeometry(12.6, .14, .18), WD, 0, 1.2, -2.45);
    for (const x of TWO ? BX : XS) { add(new T.CylinderGeometry(.028, .028, 1.5, 8), RO, x, 3.82, -2.1); add(new T.TorusGeometry(.2, .035, 8, 24), RO, x, 2.9, -2.1) }
    if (TWO) { add(new T.BoxGeometry(Math.abs(BX[0]) * 2 + 2, .42, 1.5), WP, 0, .21, -1.6); add(new T.BoxGeometry(Math.abs(BX[0]) * 2 + 2.1, .1, .12), WD, 0, .38, -.84) } /* the riser the back row stands on */
    for (const x of [-4.8, -.9, .9, 4.8]) for (let i = 0; i < 13; i++) add(new T.TorusGeometry(.085, .022, 6, 14), IR, x, 4.45 - i * .135, -2.25, 0, i % 2 ? 1.57 : 0);
    for (const x of TWO ? [-6.5, 6.5] : [-5.6, 5.6]) { add(new T.CylinderGeometry(.06, .09, 2.2, 10), IR, x, 1.1, -.9); add(new T.CylinderGeometry(.26, .12, .22, 14), IR, x, 2.25, -.9); flames.push(sprite(glow('rgba(255,190,90,1)'), '#ff8a30', .95, .7, 1.1, x, 2.7, -.9)); const l = new T.PointLight('#ff7a28', 7, 8, 1.6); l.position.set(x, 2.7, -.7); s.add(l) }
    sprite(glow('rgba(210,228,255,1)'), '#bcd4ff', .95, 3.2, 3.2, -7.5, 6.4, -16); sprite(glow('rgba(120,160,230,1)'), '#6f8fd0', .35, 17, 11, -7.5, 6.4, -17);
    for (let i = 0; i < 34; i++) { const h = rnd(.8, 2.6); add(new T.ConeGeometry(rnd(2, 4), h * 2, 7), DK, -20 + i * 1.2 + rnd(-.6, .6), -2.5 + h * .2, rnd(-13, -9)) }
    /* the brazier in front */
    add(new T.CylinderGeometry(.55, .3, .28, 24, 1, true), new T.MeshStandardMaterial({ color: '#2a2422', metalness: .6, roughness: .6, envMapIntensity: .15, side: T.DoubleSide }), 0, .46, 1.45); add(new T.CylinderGeometry(.06, .14, .4, 12), IR, 0, .2, 1.45); add(new T.CylinderGeometry(.36, .42, .08, 24), IR, 0, .04, 1.45); add(new T.TorusGeometry(.55, .035, 8, 40), IR, 0, .6, 1.45).rotation.x = 1.57;
    const FG = glow('rgba(255,210,120,1)'); for (let i = 0; i < 16; i++) flames.push(sprite(FG, i % 3 ? '#ff6a18' : '#ffc050', .8, .4, .7, rnd(-.28, .28), rnd(.6, .95), 1.45 + rnd(-.2, .2)));
    fire = new T.PointLight('#ff6a1e', 14, 12, 1.5); fire.position.set(0, 1.25, 1.6); s.add(fire);
    s.add(new T.HemisphereLight('#5a78b4', '#140a06', .38)); const moon = new T.DirectionalLight('#8fb4ff', 1.7); moon.position.set(-6, 8, -5); s.add(moon); const rim = new T.DirectionalLight('#4a6ad0', .9); rim.position.set(7, 4, -4); s.add(rim);
    const key = new T.DirectionalLight('#ffc890', .6); key.position.set(2.5, 5, 7); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -8, right: 8, top: 6, bottom: -3, near: 1, far: 22 }); key.shadow.bias = -.001; key.shadow.normalBias = .03; s.add(key);
    const pts = (n, col, size, op, f) => { const g = new T.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set(f(), i * 3); g.setAttribute('position', new T.BufferAttribute(p, 3)); const o = new T.Points(g, new T.PointsMaterial({ color: col, size, transparent: true, opacity: op, depthWrite: false, blending: T.AdditiveBlending })); s.add(o); return o };
    sparks = pts(70, '#ffb050', .045, .95, () => [rnd(-.4, .4), rnd(.6, 4), 1.45 + rnd(-.3, .3)]);
    const g = new T.BufferGeometry(), p = new Float32Array(650 * 6); for (let i = 0; i < 650; i++) { const x = rnd(-9, 9), y = rnd(-1, 8), z = rnd(-5, 4); p.set([x, y, z, x - .03, y - .34, z], i * 6) } g.setAttribute('position', new T.BufferAttribute(p, 3)); rain = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#9fbcee', transparent: true, opacity: .22 })); s.add(rain);
    RC.forEach((rc, i) => { const m = M.make(SKIN[rc], i < 4 ? i : 100 + i), /* past the first four the lineup keeps its old untinted look, not seat colours 5 and 6 */ b = new T.Box3().setFromObject(m), w = new T.Group(); const k = Math.min(2.4 / b.max.y, 1.75 / (b.max.x - b.min.x)) * FIT; m.scale.multiplyScalar(k); w.add(m); w.position.set(XS[i], YS[i], ZS[i]); w.rotation.y = -XS[i] * .07; m.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.userData.rc = rc } }); s.add(w); hero[rc] = w });
  }
  const ray = new T.Raycaster(), v2 = new T.Vector2();
  V3.stage = {
    look: rc => { sel = rc },
    pick: (x, y) => { if (!c) return null; v2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); ray.setFromCamera(v2, c); const h = ray.intersectObjects(RC.map(r => hero[r]), true)[0]; return h ? h.object.userData.rc : null },
    tick: (R, env, dt, t, calm) => {
      if (!s) build(env); const i = RC.indexOf(sel), a = innerWidth / innerHeight, narrow = a < 1.15;
      /* wide screens see every Lord. Tall ones follow the chosen Lord and keep the neighbours at the edges */
      const half = narrow ? 1.75 : 7, d = Math.max(half / (Math.tan(.2618) * a), 9); cx += ((narrow ? XS[i] : 0) - cx) * (calm ? 1 : Math.min(1, dt * 5));
      c.aspect = a; c.position.set(cx, 2.35, d + .5); c.lookAt(cx, 1.2, 0); c.setViewOffset(innerWidth, innerHeight, 0, innerHeight * (narrow ? .14 : TWO ? Math.min(.22, .11 + Math.max(0, 1.8 - a) * .5) : .11), innerWidth, innerHeight); c.updateProjectionMatrix();
      RC.forEach((rc, j) => { const h = hero[rc], on = rc === sel, k = Math.min(1, dt * 6); h.position.z += (ZS[j] + (on ? (TWO && j < NB2 ? .45 : .75) : 0) - h.position.z) * k; h.position.y = YS[j] + (calm ? 0 : Math.abs(Math.sin(t * 1.3 + j)) * .025) });
      if (!calm) {
        fire.intensity = 14 + Math.sin(t * 9) * 1.6 + Math.sin(t * 23) * 1.1; flames.forEach((f, j) => { f.userData.s ??= [f.scale.x, f.scale.y, f.position.y]; const [x, y, py] = f.userData.s, n = Math.sin(t * (7 + j % 5) + j * 2); f.scale.set(x * (.9 + n * .12), y * (1 + n * .22), 1); f.position.y = py + n * .04 });
        const sp = sparks.geometry.attributes.position; for (let j = 0; j < sp.count; j++) { let y = sp.getY(j) + dt * (.6 + j % 7 * .12); if (y > 4) y = .65; sp.setY(j, y); sp.setX(j, sp.getX(j) + Math.sin(t * 2 + j) * dt * .2) } sp.needsUpdate = true;
        const rp = rain.geometry.attributes.position, ar = rp.array; for (let j = 0; j < ar.length; j += 6) { let y = ar[j + 1] - dt * 9; if (y < -1) y += 9; ar[j + 1] = y; ar[j + 4] = y - .34 } rp.needsUpdate = true;
      }
      R.render(s, c);
    },
  };
})();
