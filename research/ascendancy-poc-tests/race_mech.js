var module = undefined;
/* Kilnforged (mech) race: passive, units, signature, ultimate per phase, the 3 paths, bots.
   run: jsc core.js research/ascendancy-poc-tests/race_mech.js  (names here start with km to avoid core.js globals) */
var kmok = 0, kmbad = 0; const kmeq = (n, a, b) => { if (Math.abs(a - b) < 1e-6) kmok++; else { kmbad++; print('FAIL ' + n + ': got ' + a + ' want ' + b) } };
const kmtr = (n, c) => kmeq(n, c ? 1 : 0, 1);
const KMRND = Math.random; const kmfix = v => { Math.random = () => v }, kmun = () => { Math.random = KMRND };
const kmland = () => G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k));
const kmkeep = keep => { G.U = G.U.filter(u => keep.includes(u)) };
const kmspot = (from, d) => kmland().find(k => dist(k, from) === d);
const kmfar = from => kmland().sort((a, b) => dist(b, from) - dist(a, from))[0];
/* a 2-seat game: seat 0 Kilnforged at `round`, seat 1 `foe`; only the two Lords stay, far apart */
function kmgame(round, path, foe) { newGame([{ n: 'K', rc: 'mech' }, { n: 'B', rc: foe || 'beast' }]); G.round = round; phaseTurn(); G.turn = 0; if (path) ascend(0, path);
  const L = lordOf(0), F = lordOf(1); KMCORE = [built(0, 'b_core')[0], built(1, 'b_core')[0]]; kmkeep([L, F]); L.pos = kmland().find(k => dist(k, MID) === 4); F.pos = kmfar(L.pos); G.roll = 6; G.ults = 0; G.slag = []; return [L, F] }
var KMCORE = [];
const kmready = u => { u.mv = 0; u.at = 0; G.ults = 0; delete u.klk; G.turn = u.o; G.roll = G.roll || 6 };

/* ---------- tables ---------- */
kmtr('race listed', RACE.mech && SKIN.mech === 'klord' && ULTK.mech === 'klord' && LORDS.includes('klord') && ULT.klord.n === 'Ironclad Barrage');
kmtr('5 warriors, tower, signature', ['k_sup', 'k_mid', 'k_carry', 'k_tank', 'k_jung', 'b_tw_k', 'b_kiln'].every(k => KIND[k] && KIND[k].rc === 'mech'));
kmeq('Boiler Mastodon life 31,200', KIND.k_tank.hp, 31200); kmeq('Boiler Mastodon armor 800', KIND.k_tank.arm, 800); kmeq('Bunker life 30,000', KIND.b_tw_k.hp, 30000); kmeq('Foundry life 32,000', KIND.b_kiln.hp, 32000);
kmeq('3 paths', Object.keys(CLS).filter(k => CLS[k].rc === 'mech').length, 3);
let [L, F] = kmgame(2); kmeq('Lord life early 42,000', L.mx, 42000); kmeq('Lord reach 2', weapons(L)[0].r, 2); kmeq('Lord fires a rivet gun', weapons(L)[0].fx === 'gun' ? 1 : 0, 1);
[L, F] = kmgame(8); kmeq('Lord life mid 58,800', L.mx, 58800); [L, F] = kmgame(16); kmeq('Lord life late 75,600', L.mx, 75600);
[L, F] = kmgame(2); kmeq('Prowler early life 3,960 (Jungle 1.1)', add('k_jung', 0, kmspot(L.pos, 2)).mx, 3960);

/* ---------- Siege Pistons ---------- */
[L, F] = kmgame(3); let kt = add('k_tank', 0, kmspot(F.pos, 3)), bt = add('a_tank', 1, kmland().find(k => dist(k, kt.pos) === 1 && dist(k, F.pos) > 1)); kmready(kt); kmfix(.5);
let h = bt.hp; attack(kt, bt); kmeq('braced blow 2,800 x 1.2 melee x 1.3', h - bt.hp, 4368); kmeq('brace shield 1,600 early', kt.ksh, 1600);
kmtr('atk event marked braced', EV.some(e => e.t === 'atk' && e.u === kt.id && e.brace));
kmready(kt); kt.mv = 1; h = bt.hp; attack(kt, bt); kmeq('after walking: plain 2,800 x 1.2 melee', h - bt.hp, 3360);
auras(0); kmeq('brace shield ends as your turn opens', kt.ksh, 0);
[L, F] = kmgame(8); kt = add('k_tank', 0, kmspot(F.pos, 3)); bt = add('a_tank', 1, kmland().find(k => dist(k, kt.pos) === 1 && dist(k, F.pos) > 1)); kmready(kt); attack(kt, bt); kmeq('brace shield mid 2,240', kt.ksh, 2240);
[L, F] = kmgame(16); kt = add('k_tank', 0, kmspot(F.pos, 3)); bt = add('a_tank', 1, kmland().find(k => dist(k, kt.pos) === 1 && dist(k, F.pos) > 1)); kmready(kt); attack(kt, bt); kmeq('brace shield late 2,880', kt.ksh, 2880);
h = kt.hp; hurt(kt, 2000, 1); kmeq('shield soaks a blow', kt.hp, h); kmeq('shield left (2,000 less 800 armor)', kt.ksh, 1680);
L.ksh = 5000; h = L.hp; hurt(L, 3000, -1, 0, 0, 'Curse'); kmeq('brace shield never soaks the Curse', h - L.hp, 3000 - armor(L)); kmeq('shield untouched by the Curse', L.ksh, 5000);
let btw = add('b_tw_h', 1, kmspot(kt.pos, 2)); kt.ksh = 5000; h = kt.hp; shot(btw, kt); kmeq('tower shots are true damage through the shield', h - kt.hp, 4.5 * S * 2); kmun();
/* poison */
[L, F] = kmgame(4, null, 'demon'); kt = add('k_sup', 0, kmspot(F.pos, 3)); let pb = add('d_mid', 1, kmland().find(k => dist(k, kt.pos) === 1)); kmready(pb); attack(pb, kt); kmtr('Plague Bloat cannot poison iron', !kt.psn);
kt.psn = { n: 3, by: 1 }; G.turn = 0; h = kt.hp; G.over = null; const kmbeg = () => { for (const u of [...mine(0)]) if (u.psn && kPsn(u)) delete u.psn }; kmbeg(); kmtr('poison from a path hook is shed', !kt.psn);
/* Blast Bulwark */
[L, F] = kmgame(3); kt = add('k_tank', 0, kmspot(F.pos, 4)); let kc = add('k_carry', 0, kmland().find(k => dist(k, kt.pos) === 1)), kf = add('k_carry', 0, kmland().find(k => dist(k, kt.pos) === 3));
kmeq('ally beside the Mastodon: +400 armor', armor(kc), 400); kmeq('ally 3 tiles away: none', armor(kf), 0); kmeq('the Mastodon keeps its own 800', armor(kt), 800);
/* Walking Siege-Mortar */
[L, F] = kmgame(3); kc = add('k_carry', 0, kmspot(F.pos, 7)); kmready(kc); kmeq('braced mortar reaches 6', weapons(kc)[0].r, 6); kc.mv = 1; kmeq('moved mortar reaches 5', weapons(kc)[0].r, 5);
let ka = add('a_tank', 1, kmland().find(k => dist(k, kc.pos) === 6)), kb2 = add('a_tank', 1, kmland().find(k => dist(k, ka.pos) === 1 && dist(k, kc.pos) >= 6)); kmready(kc); kmfix(.5);
h = kb2.hp; let h1 = ka.hp; attack(kc, ka); kmeq('mortar 3,600 x .9 carry x 1.3', h1 - ka.hp, 4212); kmeq('shrapnel 40% beside the target', h - kb2.hp, 1685);
kmready(kc); kc.pos = kmland().find(k => dist(k, ka.pos) === 5); kc.mv = 1; h = kb2.hp; attack(kc, ka); kmeq('no shrapnel after walking', h - kb2.hp, 0); kmun();
/* Harpoon Winch-Rig */
[L, F] = kmgame(3); let kr = add('k_mid', 0, kmspot(F.pos, 6)), tg = add('a_tank', 1, kmland().find(k => dist(k, kr.pos) === 3)); kmready(kr); attack(kr, tg);
kmtr('target harpooned', kAnc(tg)); G.turn = 1; G.roll = 6; tg.mv = 0; tg.at = 0; const kmgo = canGo(tg); kmtr('harpooned target stays within 3 of the rig', kmgo.length && kmgo.every(k => dist(k, kr.pos) <= 3));
let kt2 = add('k_tank', 0, kmland().find(k => dist(k, tg.pos) === 1)); kmready(kt2); kmfix(.5); h = tg.hp; attack(kt2, tg); kmeq('braced blow on a harpooned target x1.15', h - tg.hp, Math.round(2800 * 1.2 * 1.3 * 1.15)); kmun();
G.round = 4; G.turn = 0; kmtr('harpoon lasts until your next turn', !kAnc(tg));
/* Boiler Welder */
[L, F] = kmgame(3); let kw = add('k_sup', 0, kmspot(L.pos, 3)), kt3 = add('k_tank', 0, kmland().find(k => dist(k, kw.pos) === 2)), ktw = add('b_tw_k', 0, kmland().find(k => dist(k, kw.pos) === 1));
kt3.hp -= 10000; ktw.hp -= 5000; h = kt3.hp; h1 = ktw.hp; auras(0); kmeq('Arc Weld heals 2,000', kt3.hp - h, 2000); kmeq('Arc Weld repairs a tower 1,200', ktw.hp - h1, 1200);
/* Saw-Wheel Prowler */
[L, F] = kmgame(3); let kj = add('k_jung', 0, kmspot(L.pos, 3)), cr = add('c_hound', -2, kmland().find(k => dist(k, kj.pos) === 1)); cr.hp = 100; kmready(kj); G.P[0].e = 0; attack(kj, cr); kmeq('Scrap Grinder: a kill feeds 10 energy', G.P[0].e, 10);
/* Dynamo Foundry */
[L, F] = kmgame(3); let kn = add('b_kiln', 0, kmspot(built(0, 'b_core')[0]?.pos ?? L.pos, 2) ?? kmspot(L.pos, 2)); kmeq('Foundry +10 energy, a Soul Furnace +15', powerIn(0), 10);
G.P[0].e = 30; G.roll = 0; kn.at = 0; L.mv = 0; roll(); kmeq('Overclock burns 20 on the roll', G.P[0].e, 10); kmeq('Overclock: walk +2', speed(L), G.roll + 2); kmeq('Overclock: reach +1', weapons(L)[0].r, 3);
reroll(); kmeq('once a turn', G.P[0].e, 10); G.turn = 1; kmeq('only on your own turn', speed(L), G.roll);
[L, F] = kmgame(1); kn = add('b_kiln', 0, kmspot(L.pos, 2)); G.P[0].e = 30; G.roll = 0; kn.at = 0; roll(); kmeq('no Overclock in the truce', G.P[0].e, 30);

/* ---------- Ironclad Barrage ---------- */
for (const [r, d, sh] of [[3, 5600, 2000], [8, 8120, 2900], [16, 10640, 3800]]) {
  [L, F] = kmgame(r); F.pos = kmfar(L.pos); const t1 = add('a_tank', 1, kmspot(L.pos, 5)), t2 = add('a_tank', 1, kmland().find(k => dist(k, t1.pos) === 1)), al = add('k_jung', 0, kmspot(L.pos, 2)), far0 = add('k_jung', 0, kmspot(L.pos, 5) === t1.pos ? kmland().find(k => dist(k, L.pos) === 6 && dist(k, t1.pos) > 1) : kmspot(L.pos, 5));
  kmready(L); const S1 = ultSpots(L); kmtr(`round ${r}: spots within 6 that reach an enemy`, S1.includes(t1.pos) && S1.every(k => dist(k, L.pos) <= 6));
  h = t1.hp; h1 = t2.hp; EV = []; ult(L, t1.pos); kmeq(`round ${r}: barrage ${d}`, h - t1.hp, d); kmeq(`round ${r}: the tile beside too`, h1 - t2.hp, d);
  const ue = EV.find(e => e.t === 'ult'); kmtr(`round ${r}: ult event carries 5 tiles`, ue && ue.area && ue.area.length === 5 && ue.area.includes(t1.pos) && ue.area.includes(t2.pos));
  kmeq(`round ${r}: 5 slag tiles`, G.slag.length, 5); kmeq(`round ${r}: lock shield ${sh}`, al.ksh, sh); kmtr(`round ${r}: locked engine is braced after walking`, (al.mv = 3, kStill(al))); kmtr(`round ${r}: engine 5 tiles away not locked`, !far0.klk && !far0.ksh);
}
/* slag: enemy walk */
[L, F] = kmgame(3); let ft = add('a_tank', 1, kmspot(L.pos, 4)); G.slag = [{ k: NB[ft.pos].find(k => G.t[k] === LAND && !at(k)), o: 0, r: 99 }]; const ks = G.slag[0].k;
G.turn = 1; G.roll = 1; ft.mv = 0; kmtr('1 walk cannot enter slag', !canGo(ft).includes(ks)); G.roll = 2; kmtr('2 walk can', canGo(ft).includes(ks)); move(ft, ks); kmeq('stepping on slag costs 2', ft.mv, 2);
G.turn = 0; L.mv = 0; G.roll = 1; const ownK = NB[L.pos].find(k => G.t[k] === LAND && !at(k)); G.slag.push({ k: ownK, o: 0, r: 99 }); kmtr('own slag costs 1', canGo(L).includes(ownK));
/* untanked tower takes the 70% cut */
[L, F] = kmgame(3); let etw = add('b_tw_h', 1, kmspot(L.pos, 6)); kmready(L); h = etw.hp; ult(L, etw.pos); kmeq('untanked tower 5,600 x .3', h - etw.hp, 1680);

/* ---------- K1 Foundry Breaker ---------- */
[L, F] = kmgame(8, 'k_siege'); kmeq('Breaker life mid 58,800 x 1.15', L.mx, 67620); kmeq('Breaker armor 1,300', armor(L), 1300);
etw = add('b_tw_h', 1, kmspot(L.pos, 6)); kmready(L); h = etw.hp; EV = []; ult(L, etw.pos); kmeq('Bunker Buster: tower full 8,120', h - etw.hp, 8120); kmtr('ult event has the path', EV.some(e => e.t === 'ult' && e.path === 'k_siege'));
kmtr('tower choked', etw.kjam && etw.kjam.r === 10); let kv = add('k_tank', 0, kmspot(etw.pos, 2)); h = kv.hp; shot(etw, kv); kmeq('choked tower hits your units 30% softer', h - kv.hp, Math.round(4.5 * S * 1.5 * .7));
let enx = KMCORE[1]; G.U.push(enx); [L.pos] = [kmland().find(k => dist(k, enx.pos) === 5)]; kmready(L); h = enx.hp; ult(L, enx.pos); kmeq('Bunker Buster: an untanked Nexus takes half', h - enx.hp, 4060);
[L, F] = kmgame(16, 'k_siege'); etw = add('b_tw_h', 1, kmspot(F.pos, 4)); kt = add('k_tank', 0, kmland().find(k => dist(k, etw.pos) === 1)); kmready(kt); kmfix(.5); h = etw.hp; attack(kt, etw);
kmeq('Hydraulic Ram: braced blow on a tower x1.35', h - etw.hp, Math.round(7 * S * 1.8 * 1.2 * 1.3 * 1.35)); kmun();
newGame([{ n: 'K', rc: 'mech', bot: 1 }, { n: 'B', rc: 'human' }]); G.round = 8; phaseTurn(); G.turn = 0; ascend(0, 'k_siege'); L = lordOf(0); F = lordOf(1); kmkeep([L, F, built(1, 'b_core')[0]]); F.pos = kmfar(L.pos); G.slag = [];
etw = add('b_tw_h', 1, kmspot(L.pos, 5)); add('h_jung', 1, kmspot(L.pos, 6)); kmready(L); const kb1 = clsHook(0, 'bot', ultSpots(L), G.U.filter(u => u.o === 1)); kmtr('Breaker bot aims at the tower', kArea(kb1, 0).includes(etw.pos));

/* ---------- K2 Boiler Executioner ---------- */
[L, F] = kmgame(8, 'k_assassin'); F.pos = kmfar(L.pos); const line = kRails(L).find(x => x.length >= 6), e1 = add('h_tank', 1, line[2]), e2 = add('a_tank', 1, line[5]);
kmready(L); kmtr('Rail-Slug spots are lines', ultSpots(L).includes(e1.pos) && ultSpots(L).includes(line[0])); h = e1.hp; h1 = e2.hp; EV = []; ult(L, line[0]);
kmeq('Rail-Slug 11,600, first ignores armor', h - e1.hp, 11600); kmeq('second in line takes 11,600', h1 - e2.hp, 11600); kmtr('no slag', !G.slag.length); kmtr('ult event carries the line', EV.some(e => e.t === 'ult' && e.rail && e.line && e.line.length));
kmready(L); L.mv = 2; kmtr('Turbine Legs: braced after 2 tiles', kStill(L)); L.mv = 3; kmtr('not after 3', !kStill(L));
[L, F] = kmgame(16, 'k_assassin'); F.pos = kmspot(L.pos, 2); kmready(L); G.P[0].e = 40; kmfix(.5); h = F.hp; attack(L, F); kmeq('Meltdown burns 15 energy', G.P[0].e, 25); kmeq('Meltdown blow x1.6 (braced)', h - F.hp, Math.round(10 * S * 1.8 * 1.3 * 1.6) - 800);
kmready(L); h = F.hp; attack(L, F); kmeq('Meltdown once a turn', G.P[0].e, 25); kmun();
{ let c = 0; for (let i = 0; i < 4000; i++) { [L, F] = kmgame(8, 'k_assassin'); F.pos = kmspot(L.pos, 1); kmready(L); EV = []; attack(L, F); if (EV.some(e => e.t === 'atk' && e.crit)) c++ } kmtr('Turbine Legs crit near 30% (' + (c / 40).toFixed(1) + '%)', c > 1050 && c < 1350) }

/* ---------- K3 Master Boilermaker ---------- */
[L, F] = kmgame(8, 'k_support'); kt = add('k_tank', 0, kmspot(F.pos, 3)); bt = add('a_tank', 1, kmland().find(k => dist(k, kt.pos) === 1 && dist(k, F.pos) > 1)); kmready(kt); attack(kt, bt); kmeq('Pressure Conduit: shield 2,240 x 1.5', kt.ksh, 3360);
G.P[0].e = 0; auras(0); kmeq('Pressure Conduit: +10 energy', G.P[0].e, 10);
let st = add('k_carry', 0, kmspot(L.pos, 9)); st.mv = 99; st.at = 99; st.kst = 1; const t3 = add('a_tank', 1, kmspot(L.pos, 5)); kmready(L); h = t3.hp; ult(L, t3.pos);
kmeq('Aegis Dome barrage at 60%: 4,872', h - t3.hp, 4872); kmeq('every engine on the map shielded 4,640', st.ksh, 4640); kmtr('and freed from its stun', st.mv === 0 && st.at === 0);
[L, F] = kmgame(16, 'k_support'); let mtw = add('b_tw_k', 0, kmspot(L.pos, 4)), near2 = add('k_jung', 0, kmland().find(k => dist(k, mtw.pos) === 2)); h = mtw.mx; auras(0);
kmeq('Turret Grid: towers +25% life', mtw.mx, 37500); kmeq('Turret Grid: shield 2,000 within 2 of a tower', near2.ksh, 2000); auras(0); kmeq('grid life applied once', mtw.mx, 37500);

/* ---------- bots ---------- */
newGame([{ n: 'K', rc: 'mech', bot: 1 }, { n: 'B', rc: 'human' }]); G.round = 4; phaseTurn(); G.turn = 0; L = lordOf(0); kmkeep([L, lordOf(1), built(0, 'b_core')[0], built(1, 'b_core')[0]]); G.slag = [];
const kb3 = add('h_tank', 1, kmspot(L.pos, 5)), kb4 = add('h_tank', 1, kmland().find(k => dist(k, kb3.pos) === 1)), kb5 = add('h_jung', 1, kmspot(L.pos, 3)); kmready(L);
const kbb = kBot(L, ultSpots(L)); kmtr('race bot shells the pair', kArea(kbb, 0).includes(kb3.pos) && kArea(kbb, 0).includes(kb4.pos));
{ const P = {}; for (let i = 0; i < 60; i++) { newGame([{ n: 'K', rc: 'mech', bot: 1 }, { n: 'H', rc: 'human', bot: 1 }]); G.round = 8; const k = botPickCls(0); P[k] = (P[k] || 0) + 1 } kmtr('bots pick mech paths', Object.keys(P).every(k => CLS[k].rc === 'mech')); print('round-8 mech bot picks (informational): ' + JSON.stringify(P)) }
{ let err = null, n = 0; try { for (let g = 0; g < 2; g++) { newGame([{ n: 'K', rc: 'mech', bot: 1 }, { n: 'K2', rc: 'mech', bot: 1 }, { n: 'D', rc: 'demon', bot: 1 }]); let s = 0; while (G.over === null && G.round < 24 && s++ < 40000) { if (!botStep()) endTurn() } n += G.round } } catch (x) { err = x } kmtr('bot games run to round 24 or an end (' + (err || 'ok') + ')', !err && n > 20) }

print(`race_mech tests: ${kmok} ok, ${kmbad} failed`);
