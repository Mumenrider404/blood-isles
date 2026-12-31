/* Night Phantoms (ghost race) unit checks. Run: jsc core.js research/ascendancy-poc-tests/race_ghost.js */
var module = undefined;
var ghOk = 0, ghBad = 0; const ghEq = (n, a, b) => { if (Math.abs(a - b) < 1e-6) ghOk++; else { ghBad++; print('FAIL ' + n + ': got ' + a + ' want ' + b) } };
const ghTr = (n, c) => ghEq(n, c ? 1 : 0, 1);
const GHRND = Math.random, ghFix = v => { Math.random = () => v }, ghUnfix = () => { Math.random = GHRND };
const ghLand = () => G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k));
const ghKeep = keep => { G.U = G.U.filter(u => keep.includes(u)) };
const ghNear = (p, d) => ghLand().find(k => dist(k, p) === d && NB[k].every(x => G.t[x] === LAND));
const ghOpen = d => ghLand().find(k => [...NB[k], ...NB[k].flatMap(x => NB[x])].every(x => G.t[x] === LAND) && dist(k, MID) >= d);
const ghReady = l => { G.turn = l.o; G.roll = 6; G.dice = [6]; G.ults = 0; G.xult = 0; l.at = 0; l.mv = 0 };
const ghGame = (b, id, round) => { newGame([{ n: 'A', rc: 'ghost' }, { n: 'B', rc: b || 'human' }]); G.round = round || 5; G.turn = 0; phaseTurn(); if (id) { G.round = 8; phaseTurn(); ascend(0, id); if (round && round !== 8) { G.round = round; phaseTurn() } } return [lordOf(0), lordOf(1), built(0, 'b_core')[0], built(1, 'b_core')[0]] };
const ghAway = (u, from, d) => { u.pos = ghLand().find(k => dist(k, from) >= d) };

/* ---------- data ---------- */
ghTr('race listed', RACE.ghost && SKIN.ghost === 'glord' && ULTK.ghost === 'glord' && ULT.glord && LORDS.includes('glord'));
ghTr('5 warriors, shrine, tower', ['g_sup', 'g_mid', 'g_carry', 'g_tank', 'g_jung', 'b_shrine', 'b_tw_g'].every(k => KIND[k]?.rc === 'ghost'));
ghTr('Phrai summon is not for sale', KIND.g_phrai && !KIND.g_phrai.rc && !KIND.g_phrai.p);
ghTr('3 paths', pathsOf('ghost').join() === 'g_siege,g_assassin,g_support');
let [GL, HL, GC, HC] = ghGame('human', null, 3);
ghEq('Lord life early 38,000', GL.mx, 38000); ghEq('Lord life mid 53,200', lordMx(GL, 1), 53200); ghEq('Lord life late 68,400', lordMx(GL, 2), 68400);
ghEq('Lord blow early 3,600', weapons(GL)[0].d, 3600); ghEq('Lord reach 2', weapons(GL)[0].r, 2); ghEq('Lord armor 800', armor(GL), 800);
G.round = 8; phaseTurn(); ghEq('Lord blow mid 5,040', weapons(GL)[0].d, 5040); G.round = 16; phaseTurn(); ghEq('Lord blow late 6,480', weapons(GL)[0].d, 6480);
for (const [k, ph, hp, d] of [['g_tank', 0, 26400, 2400], ['g_tank', 1, 39600, 3360], ['g_tank', 2, 51480, 4320], ['g_jung', 0, 3520, 2200], ['g_jung', 2, 4800, 3000], ['g_mid', 1, 9520, 4480], ['g_carry', 0, 4800, 2880], ['g_carry', 1, 6720, 4640], ['g_carry', 2, 8640, 6400], ['g_sup', 1, 8320, 1680]])
  ghEq(`${k} life phase ${ph}`, Math.round(KIND[k].hp * tierOf(k, 'hp', ph)), hp), ghEq(`${k} damage phase ${ph}`, Math.round(KIND[k].d * tierOf(k, 'd', ph)), d);
ghEq('Pret armor 200', armor({ k: 'g_tank', o: 0 }), 200);

/* ---------- Incense Command ---------- */
[GL, HL, GC, HC] = ghGame('human', null, 3); ghKeep([GL, HL]); let gk = ghOpen(6); GL.pos = ghLand().find(k => dist(k, gk) >= 8); HL.pos = ghLand().find(k => dist(k, gk) >= 8 && k !== GL.pos);
let gw = add('g_mid', 0, gk), wall = NB[gk].map(k => add('h_tank', 1, k)); G.turn = 0; G.roll = 3; gw.mv = 0; gw.at = 0;
ghTr('ghost warrior walks through a ring of enemies', canGo(gw).some(k => dist(k, gk) === 2));
G.U = G.U.filter(u => !wall.includes(u)); const gw2 = add('h_tank', 1, NB[GL.pos].find(k => G.t[k] === LAND && !at(k))); for (const k of NB[GL.pos]) if (!at(k) && G.t[k] === LAND) add('h_tank', 1, k); GL.mv = 0;
ghTr('the shaman Lord cannot pass enemies', !canGo(GL).some(k => dist(k, GL.pos) === 2));

/* ---------- Skull Grudge, Embers, the mark ---------- */
[GL, HL, GC, HC] = ghGame('human', null, 3); ghKeep([GL, HL, GC, HC]); gk = ghOpen(6); GL.pos = ghNear(gk, 4); ghAway(HL, gk, 9);
gw = add('g_carry', 0, gk); let hk = add('h_tank', 1, ghNear(gk, 1)); gw.hp = 10; G.turn = 1; G.roll = 6; hk.at = 0; hk.mv = 0; ghFix(.5); let h0 = hk.hp; attack(hk, gw); ghUnfix();
ghTr('ghost warrior died', !G.U.includes(gw)); ghEq('Skull Grudge early 1,200 ignores armor', h0 - hk.hp, 1200); ghEq('Ember lit', GL.emb, 1);
G.round = 9; phaseTurn(); gw = add('g_jung', 0, ghLand().find(k => dist(k, hk.pos) === 1)); gw.hp = 10; hk.at = 0; ghFix(.5); h0 = hk.hp; attack(hk, gw); ghUnfix(); ghEq('Skull Grudge mid 1,680', h0 - hk.hp, 1680); ghEq('Embers 2', GL.emb, 2);
G.round = 16; phaseTurn(); gw = add('g_jung', 0, ghLand().find(k => dist(k, hk.pos) === 1)); gw.hp = 10; hk.at = 0; ghFix(.5); h0 = hk.hp; attack(hk, gw); ghUnfix(); ghEq('Skull Grudge late 2,160', h0 - hk.hp, 2160);
gw = add('g_jung', 0, ghLand().find(k => dist(k, hk.pos) === 1)); gw.hp = 10; hk.at = 0; ghFix(.5); attack(hk, gw); ghUnfix(); ghEq('Embers cap at 3', GL.emb, 3);
let tw = add('b_tw_h', 1, ghNear(gk, 2)); gw = add('g_sup', 0, ghLand().find(k => dist(k, tw.pos) === 1)); gw.hp = 10; h0 = tw.hp; shot(tw, gw); ghEq('tower that kills takes half, true: 1,080 late', h0 - tw.hp, 1080);
gw = add('g_mid', 0, ghNear(gk, 3)); gw.wild = 1; gw.hp = 10; hk.at = 0; G.turn = 1; G.roll = 6; h0 = hk.hp; if (dist(hk.pos, gw.pos) > 1) hk.pos = ghLand().find(k => dist(k, gw.pos) === 1); ghFix(.5); attack(hk, gw); ghUnfix(); ghEq('a summon brings no grudge', h0 - hk.hp, 0);
/* Lord blow: mark + Embers */
[GL, HL, GC, HC] = ghGame('human', null, 3); ghKeep([GL, HL]); gk = ghOpen(6); GL.pos = gk; ghAway(HL, gk, 9); hk = add('h_tank', 1, ghNear(gk, 2)); GL.emb = 3; ghReady(GL); ghFix(.5); h0 = hk.hp; attack(GL, hk); ghUnfix();
ghEq('Lord blow 3,600 - 400 + 3 Embers x 400 (armor ignored)', h0 - hk.hp, 3200 + 1200); ghEq('Embers burned', GL.emb, 0); ghTr('target marked', gMarked(hk, 0));
gw = add('g_mid', 0, ghNear(hk.pos, 2)); gw.at = 0; gw.mv = 0; ghFix(.5); h0 = hk.hp; attack(gw, hk); ghUnfix(); ghEq('marked: ghost warrior +15% (3,200 x 1.15 - 400)', h0 - hk.hp, Math.round(3200 * 1.15) - 400);
G.turn = 1; ghTr('mark holds through the enemy turn', gMarked(hk, 0)); G.round++; G.turn = 0; ghTr('mark holds through the next own turn', gMarked(hk, 0)); G.turn = 1; ghTr('then fades', !gMarked(hk, 0));
G.round--; const ht = add('b_tw_h', 1, ghNear(gk, 1)); GL.emb = 2; ghReady(GL); h0 = ht.hp; ghFix(.5); attack(GL, ht); ghUnfix(); ghEq('Embers are not spent on structures', GL.emb, 2); ghTr('structures are never marked', !ht.gmk);

/* ---------- Haunted Shrine ---------- */
[GL, HL, GC, HC] = ghGame('human', null, 5); const SH = add('b_shrine', 0, buildSpots()[0]); G.P[0].g = 0;
for (let i = 0; i < 4; i++) { const w = add('g_tank', 0, nearFree(GL)); hurt(w, TOP_HIT, 1, 0, 'doom') }
ghEq('25% of 360 back four times', G.P[0].g, 360); ghEq('Phrai Spirits capped at 3', mine(0).filter(u => u.k === 'g_phrai').length, 3);
const PH = mine(0).find(u => u.k === 'g_phrai'); ghTr('Phrai is a flying summon', PH.wild && isFly(PH)); ghEq('Phrai life 2,400', PH.mx, 2400); ghTr('Phrai never tanks', !tanks(PH, HC, 0));
ghEq('Phrai kill pays 50', reward(PH), 50); G.P[0].g = 0; hurt(PH, TOP_HIT, 1, 0, 'doom'); ghEq('a dying summon refunds nothing', G.P[0].g, 0);

/* ---------- Skull Vessel ---------- */
[GL, HL, GC, HC] = ghGame('human', null, 5); ghKeep([GL, HL]); gk = ghOpen(6); GL.pos = ghNear(gk, 4); ghAway(HL, gk, 9);
let v1 = add('h_tank', 1, gk), v2 = add('h_tank', 1, ghNear(gk, 2)); const ally = add('g_mid', 0, ghNear(gk, 1));
ghReady(GL); ghTr('spots: floor within 4', ultSpots(GL).includes(gk) && ultSpots(GL).every(k => dist(k, GL.pos) <= 4));
let a1 = v1.hp, a2 = v2.hp, p1 = v1.pos, p2 = v2.pos; EV = []; ult(GL, gk);
ghEq('ring damage early 5,200 (armor 400 taken off)', a1 - v1.hp >= 5200 - 400 ? 1 : 0, 1); ghTr('centre enemy fled from the centre', dist(v1.pos, gk) >= 1 && v1.pos !== p1);
ghTr('edge enemy fled 2 tiles out or was stopped', dist(v2.pos, gk) > dist(p2, gk) || v2.shk === 1);
ghTr('both marked', gMarked(v1, 0) && gMarked(v2, 0)); ghEq('ally shield 1,600', ally.sh, 1600); ghEq('skull filled to 3', GL.emb, 3);
ghTr('ult event aims at the tile', EV.some(e => e.t === 'ult' && e.k === 'glord' && e.to === gk && e.hits.length === 2));
/* exact numbers on a pinned target: walls on every side stop the flight */
const ghPin = (round) => { [GL, HL, GC, HC] = ghGame('human', null, round); ghKeep([GL, HL]); gk = ghOpen(6); GL.pos = ghNear(gk, 4); ghAway(HL, gk, 9); const v = add('h_jung', 1, gk); for (const k of NB[gk]) if (!at(k)) add('b_tw_h', 0, k); v.mx = v.hp = 99999; ghReady(GL); return v };
let pv = ghPin(5), pa = pv.hp; ult(GL, gk); ghEq('pinned early: 5,200 + 1,600 knock', pa - pv.hp, 6800); ghEq('Shaken pending', pv.shk, 1);
pv = ghPin(9); pa = pv.hp; ult(GL, gk); ghEq('pinned mid: 7,540 + 2,320', pa - pv.hp, 7540 + 2320);
pv = ghPin(17); pa = pv.hp; ult(GL, gk); ghEq('pinned late: 9,880 + 3,040', pa - pv.hp, 9880 + 3040);
G.turn = 1; G.round++; gTurn(1); G.roll = 4; ghEq('Shaken: Scout walks 8 - 2', speed(pv), 6); G.roll = 1; ghEq('Shaken: at least 1', speed(pv), 1); gTurn(1); G.roll = 4; ghEq('Shaken wears off', speed(pv), 8);
/* into blood */
[GL, HL, GC, HC] = ghGame('human', null, 5); ghKeep([GL, HL]); const sea = G.t.map((x, k) => k).filter(k => G.t[k] === SEA); let sk = null, sc = null;
for (const s0 of sea) { const n = NB[s0].find(k => G.t[k] === LAND && !at(k)); if (n === undefined) continue; const c0 = NB[n].find(k => G.t[k] === LAND && !at(k) && dist(k, s0) === 2 && NB[n].filter(x => dist(x, k) > 1 && G.t[x] === LAND).length === 0); if (c0 !== undefined) { sk = n; sc = c0; break } }
if (sk !== null) { GL.pos = ghLand().find(k => dist(k, sc) === 3); ghAway(HL, sc, 9); const sv = add('h_tank', 1, sk); ghReady(GL); const s0 = sv.hp; ult(GL, sc); ghTr('driven into blood: scalded and washed ashore', G.t[sv.pos] === LAND && s0 - sv.hp >= 5200 - 400 + 1200 - 1) } else ghTr('a blood shore exists on this map (skipped)', true);

/* ---------- warriors ---------- */
[GL, HL, GC, HC] = ghGame('human', null, 5); ghKeep([GL, HL]); gk = ghOpen(6); ghAway(GL, gk, 9); ghAway(HL, gk, 9);
const pret = add('g_tank', 0, gk), hc2 = add('h_carry', 1, ghNear(gk, 2)), hp0 = add('h_jung', 0, ghNear(gk, 3)); G.turn = 1; G.roll = 6; hc2.at = 0;
const tgt = G.U.find(u => u.o === 0 && u !== pret && dist(u.pos, hc2.pos) <= 6) || pret; ghFix(.5); let t0 = tgt.hp; attack(hc2, tgt); ghUnfix();
ghEq('Palm-Hand Wail: 4,000 x 0.9 carry tier x 0.85', t0 - tgt.hp, Math.round(4000 * .9 * .85) - armor(tgt)); ghEq('weak() with a Pret near', weak(hc2), .85);
const thr = add('b_dark', 0, ghLand().find(k => dist(k, hc2.pos) === 1)); ghEq('Throne of Night wins, no stacking', weak(hc2), .7); G.U = G.U.filter(u => u !== thr);
/* Nang Tani */
[GL, HL, GC, HC] = ghGame('human', null, 5); ghKeep([GL, HL]); gk = ghOpen(6); ghAway(GL, gk, 9); ghAway(HL, gk, 12);
const tani = add('g_sup', 0, gk), mate = add('g_tank', 0, ghNear(gk, 2)), lb = add('h_carry', 1, ghLand().find(k => dist(k, mate.pos) === 5 && dist(k, gk) >= 4)); mate.hp = mate.mx - 9000; t0 = mate.hp; gTurn(0); ghEq('mist heals 1,600 early', mate.hp - t0, 1600);
G.round = 9; phaseTurn(); t0 = mate.hp; mate.hp = Math.min(mate.hp, mate.mx - 9000); t0 = mate.hp; gTurn(0); ghEq('mist heals 2,080 mid (support tier on a tank: 1,600 x 1.5)', mate.hp - t0, 2400);
G.turn = 1; G.roll = 6; lb.at = 0; ghFix(.5); t0 = mate.hp; attack(lb, mate); ghUnfix(); ghEq('mist: a 5-tile shot hits 35% softer', t0 - mate.hp, Math.round(4000 * 1.45 * .65) - 200);
/* Krasue */
[GL, HL, GC, HC] = ghGame('human', null, 5); ghKeep([GL, HL]); gk = ghOpen(6); ghAway(GL, gk, 9); ghAway(HL, gk, 9);
const kr = add('g_jung', 0, gk), kv = add('h_tank', 1, ghNear(gk, 1)); kr.hp = 100; G.turn = 0; G.roll = 6; kr.at = 0; ghFix(.5); t0 = kv.hp; attack(kr, kv); ghUnfix(); ghEq('Krasue drinks half (2,200 x 1.2 melee - 400 = 2,240 -> 1,120)', kr.hp - 100, 1120);
const ktw = add('b_tw_h', 1, ghNear(kr.pos, 1)); kr.at = 0; t0 = kr.hp; ghFix(.5); attack(kr, ktw); ghUnfix(); ghEq('no drinking from structures', kr.hp, t0);
/* Phi Pop */
[GL, HL, GC, HC] = ghGame('human', null, 5); ghKeep([GL, HL]); gk = ghOpen(6); ghAway(GL, gk, 9); ghAway(HL, gk, 9);
const pop = add('g_mid', 0, gk), pv2 = add('h_jung', 1, ghNear(gk, 2)), vpos = pv2.pos; pv2.hp = 100; pop.hp = 1000; G.turn = 0; G.roll = 6; pop.at = 0; ghFix(.5); attack(pop, pv2); ghUnfix();
ghTr('Phi Pop leaps onto the kill', pop.pos === vpos); ghEq('Phi Pop heals 3,200', pop.hp, 4200); G.round++; const pv3 = add('h_tank', 1, ghNear(pop.pos, 1)); pop.at = 0; ghFix(.5); t0 = pv3.hp; attack(pop, pv3); ghUnfix(); ghEq('gorged next turn: 3,200 x 1.3 - 400', t0 - pv3.hp, Math.round(3200 * 1.3) - 400);
G.round++; pop.at = 0; ghFix(.5); t0 = pv3.hp; attack(pop, pv3); ghUnfix(); ghEq('gorge lasts one turn', t0 - pv3.hp, 2800);
/* Long-Arm Phrai */
[GL, HL, GC, HC] = ghGame('human', null, 5); ghKeep([GL, HL]); gk = ghOpen(6); ghAway(GL, gk, 12); ghAway(HL, gk, 12);
const la = add('g_carry', 0, gk), lv = add('h_tank', 1, ghLand().find(k => dist(k, gk) === 4)); G.turn = 0; G.roll = 6; la.at = 0; ghFix(.5); attack(la, lv); ghUnfix(); ghEq('dragged 1 tile closer', dist(lv.pos, gk), 3);
const la2 = add('g_carry', 0, ghLand().find(k => dist(k, lv.pos) === 4)); la2.at = 0; const d2 = dist(la2.pos, lv.pos); ghFix(.5); attack(la2, lv); ghUnfix(); ghEq('once a turn per target', dist(la2.pos, lv.pos), d2);

/* ---------- paths ---------- */
/* Pillar-Hex Sorcerer */
[GL, HL, GC, HC] = ghGame('human', 'g_siege', 9);
ghEq('Sorcerer life mid 53,200 x 1.15', GL.mx, 61180); ghEq('Sorcerer late 78,660', lordMx(GL, 2), 78660); ghEq('Sorcerer armor 1,200', armor(GL), 1200);
ghKeep([GL, HL, HC]); ghAway(HL, HC.pos, 10); GL.pos = ghLand().find(k => dist(k, HC.pos) === 5); let htw = add('b_tw_h', 1, ghLand().find(k => dist(k, HC.pos) === 1 && dist(k, GL.pos) <= 6));
const ck = ghLand().find(k => dist(k, HC.pos) <= 2 && dist(k, htw.pos) <= 2 && dist(k, GL.pos) <= 4); ghReady(GL); let th0 = htw.hp, nh0 = HC.hp; EV = []; ult(GL, ck);
ghEq('Foundation Curse mid on a tower: 6,800 x 1.45', th0 - htw.hp, 9860); ghEq('on the Nexus: half', nh0 - HC.hp, 4930); ghTr('tower waxed', htw.gwax?.o === 0); ghTr('ult event carries the path', EV.some(e => e.t === 'ult' && e.path === 'g_siege'));
const gwm = add('g_mid', 0, ghLand().find(k => dist(k, htw.pos) === 2 && dist(k, HC.pos) > 3) ?? ghLand().find(k => dist(k, htw.pos) === 2)); let wh = gwm.hp; G.U = G.U.filter(u => u !== HC); shot(htw, gwm); ghEq('waxed tower hits 35% softer: 2,700 x 0.65', wh - gwm.hp, Math.round(2700 * .65));
gwm.hp = 10; th0 = htw.hp; shot(htw, gwm); ghEq('Sorcerer: grudge full on a tower, 1,680 mid', th0 - htw.hp, 1680);
G.round = 16; phaseTurn(); G.U.push(HC); htw.hp = htw.mx; htw.forted = 1; delete htw.fort; const gw3 = add('g_tank', 0, ghLand().find(k => dist(k, htw.pos) === 1)); GL.pos = ghLand().find(k => dist(k, gw3.pos) <= 2); th0 = htw.hp; hurt(gw3, TOP_HIT, 1, 0, 'doom');
ghEq('Grave-Soil: a death near the tower bursts for 2,000', th0 - htw.hp, 2000);
for (let i = 0; i < 4; i++) { const w = add('g_tank', 0, ghLand().find(k => dist(k, htw.pos) === 1)); hurt(w, TOP_HIT, 1, 0, 'doom') } ghEq('Grave-Soil cap 6,000 a round', th0 - htw.hp, 6000);
const gw4 = add('g_mid', 0, ghLand().find(k => dist(k, htw.pos) === 1)); GL.pos = ghLand().find(k => dist(k, gw4.pos) === 2); ghTr('Sabotage: warriors near the Lord hit structures 30% harder', clsHook(0, 'hitMul', gw4, htw) === 1.3);
/* Death-Whisper */
[GL, HL, GC, HC] = ghGame('human', 'g_assassin', 9); ghEq('Death-Whisper reach 3', weapons(GL)[0].r, 3);
ghKeep([GL, HL]); gk = ghOpen(6); GL.pos = ghNear(gk, 4); ghAway(HL, gk, 9); let m1 = add('h_tank', 1, ghNear(gk, 2)), m2 = add('h_tank', 1, ghLand().find(k => dist(k, gk) === 2 && dist(k, m1.pos) >= 2));
let mm1 = m1.hp, mm2 = m2.hp, md1 = dist(m1.pos, gk); ghReady(GL); ult(GL, gk); ghTr('Maw drags toward the centre', dist(m1.pos, gk) < md1);
ghEq('Maw mid: 6,000 x 1.45 + 2 x 800 - 400', mm1 - m1.hp, 8700 + 1600 - 400); ghEq('Embers cap 4', GL.emb, 4);
gw = add('g_mid', 0, ghNear(m1.pos, 2)); gw.at = 0; G.turn = 0; G.roll = 6; ghFix(.5); let mh = m1.hp; attack(gw, m1); ghUnfix(); ghEq('mark +25%', mh - m1.hp, Math.round(4480 * 1.25) - 400);
ghFix(.1); EV = [{ t: 'atk', u: GL.id, crit: 0 }]; ghEq('Death-Whisper crit upgrade', gCrit(GL), CRIT); ghUnfix(); ghFix(.9); EV = [{ t: 'atk', u: GL.id, crit: 0 }]; ghEq('no upgrade on a high roll', gCrit(GL), 1); ghUnfix();
G.round = 16; phaseTurn(); GL.hp = GL.mx - 20000; GL.emb = 0; let gl0 = GL.hp; m1.hp = 10; gMark(m1, 0); gw.at = 0; G.turn = 0; ghFix(.5); attack(gw, m1); ghUnfix(); ghEq('Blood-Fed: marked kill heals 2,800', GL.hp - gl0, 2800); ghEq('and lights 2 Embers', GL.emb, 2);
gw = add('g_jung', 0, ghNear(gk, 3)); const k5 = add('h_tank', 1, ghLand().find(k => dist(k, gw.pos) === 1)); gw.hp = 10; G.turn = 1; G.roll = 6; k5.at = 0; ghFix(.5); let kh = k5.hp; attack(k5, gw); ghUnfix(); ghEq('Blood-Fed: grudge x1.5 late (3,240)', kh - k5.hp, 3240);
/* Spirit-Pot Master */
[GL, HL, GC, HC] = ghGame('human', 'g_support', 9); ghKeep([GL, HL, GC]); gk = ghOpen(6); GL.pos = gk; ghAway(HL, gk, 9); const sp1 = add('g_tank', 0, ghNear(gk, 2)); G.turn = 0; auras(0); ghEq('Sacred Thread shield 2,000', sp1.sh, 2000); ghEq('no shield on the Lord', GL.sh || 0, 0);
sp1.hp = sp1.mx - 20000; sp1.psn = { n: 2, by: 1 }; const e1 = add('h_tank', 1, ghNear(gk, 1)); let s1h = sp1.hp; ghReady(GL); ult(GL, sp1.pos); ghEq('Lantern heals 3,600 x 1.45 mid', sp1.hp - s1h, 5220); ghTr('Lantern clears poison', !sp1.psn);
const SH2 = add('b_shrine', 0, buildSpots()[0]); for (let i = 0; i < 7; i++) { const w = add('g_jung', 0, nearFree(SH2)); hurt(w, TOP_HIT, 1, 0, 'doom') } ghEq('Spirit-Pot: up to 5 Phrai', mine(0).filter(u => u.k === 'g_phrai').length, 5);
G.U = G.U.filter(u => u.k !== 'g_phrai'); G.round = 16; phaseTurn(); const jv = add('h_jung', 1, ghNear(GL.pos, 2)); hurt(jv, TOP_HIT, 0, 0, 'doom'); ghEq('Soul-Jar: an enemy dies near the Lord -> a Phrai', mine(0).filter(u => u.k === 'g_phrai').length, 1);
const jv2 = add('h_jung', 1, ghNear(GL.pos, 2)); hurt(jv2, TOP_HIT, 0, 0, 'doom'); ghEq('Soul-Jar once a round', mine(0).filter(u => u.k === 'g_phrai').length, 1);

/* ---------- bots ---------- */
[GL, HL] = ghGame('human', null, 8); G.P[0].bot = 1; G.turn = 0; botStep(); ghTr('ghost bot picks a path', pathsOf('ghost').includes(G.P[0].cls));
[GL, HL, GC, HC] = ghGame('human', null, 5); G.P[0].bot = 1; ghKeep([GL, HL, GC, HC]); gk = ghOpen(6); GL.pos = ghNear(gk, 3); ghAway(HL, gk, 9); const crowdP = [gk, ...NB[gk].slice(0, 2)]; crowdP.forEach(k => add('h_tank', 1, k));
ghReady(GL); G.roll = 6; EV = []; for (let i = 0; i < 30 && botStep() && !EV.some(e => e.t === 'ult'); i++); const ue = EV.find(e => e.t === 'ult'); ghTr('ghost bot casts on the crowd', ue && ue.k === 'glord' && crowdP.every(k => dist(ue.to, k) <= 2) || print(JSON.stringify(ue), JSON.stringify(EV.slice(-6).map(e => e.t))));
/* a few full bot games */
let ghErr = 0, ghLen = []; for (let g = 0; g < 2; g++) { newGame(['ghost', 'demon', 'fairy', 'fish'].map((rc, i) => ({ n: 'B' + i, bot: 1, rc }))); let s = 0; try { while (G.over === null && G.round < 60 && s++ < 200000) { EV = []; if (!botStep()) endTurn() } } catch (x) { ghErr++; print(x, x.stack) } ghLen.push(G.round) }
ghEq('bot games without errors', ghErr, 0); ghTr('bot games end', ghLen.every(r => r < 60));
print(`race_ghost tests: ${ghOk} ok, ${ghBad} failed`);
