/* Dinosaur and Leviathan Ascendancy paths (asc-e3, Patch 4.0). Run: jsc core.js research/ascendancy-poc-tests/asc_e3.js */
var module = undefined;
var e3ok = 0, e3bad = 0; const e3eq = (n, a, b) => { if (Math.abs(a - b) < 1e-6) e3ok++; else { e3bad++; print('FAIL ' + n + ': got ' + a + ' want ' + b) } };
const e3tr = (n, c) => e3eq(n, c ? 1 : 0, 1);
const E3RND = Math.random, e3fix = v => { Math.random = () => v }, e3unfix = () => { Math.random = E3RND };
const e3land = () => G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k));
const e3keep = keep => { G.U = G.U.filter(u => keep.includes(u)) };
const e3near = (p, d) => e3land().find(k => dist(k, p) === d);
const e3ready = l => { G.turn = l.o; G.roll = 6; G.dice = [6]; G.ults = 0; G.xult = 0; l.at = 0; l.mv = 0 };
const e3game = (a, b, id, round) => { newGame([{ n: 'A', rc: a }, { n: 'B', rc: b }]); G.round = 8; G.turn = 0; phaseTurn(); if (id) ascend(0, id); if (round && round !== 8) { G.round = round; phaseTurn() } return [lordOf(0), lordOf(1), built(0, 'b_core')[0], built(1, 'b_core')[0]] };
const e3by = (b, d) => e3land().find(k => dist(k, b.pos) === d);

/* ================= Titan ================= */
let [ZL, HL, ZC, HC] = e3game('dino', 'human', 'z_titan');
e3eq('Titan life mid 40,000 x 1.5 x 1.1', ZL.mx, 66000); e3eq('Titan life early ref 48,400', lordMx(ZL, 0), 48400); e3eq('Titan life late 83,600', lordMx(ZL, 2), 83600);
e3eq('Titan armor 800 + 600', armor(ZL), 1400);
e3keep([ZL, HL, HC]); HL.pos = e3land().find(k => dist(k, HC.pos) >= 10); ZL.pos = e3by(HC, 2); let TW = add('b_tw_h', 1, e3land().find(k => dist(k, ZL.pos) === 2 && dist(k, HC.pos) >= 2));
e3ready(ZL); e3tr('Quake spots include structures', ultSpots(ZL).includes(TW.pos) && ultSpots(ZL).includes(HC.pos));
ZL.hp = ZL.mx - 20000; let e3h = ZL.hp, e3t = TW.hp, e3n = HC.hp; EV = []; ult(ZL, TW.pos);
e3eq('Quake mid on tower: 6,000 x 1.6 = 9,600', e3t - TW.hp, 9600); e3eq('Quake mid on Nexus: half = 4,800', e3n - HC.hp, 4800);
e3eq('Quake heal: half of 14,400 capped at 4,000', ZL.hp - e3h, 4000); e3tr('ult event carries the path', EV.some(e => e.t === 'ult' && e.path === 'z_titan'));
e3tr('Quake boom fx on structures', EV.filter(e => e.t === 'boom' && e.quake).length === 2);
G.round = 5; e3ready(ZL); e3t = TW.hp; e3n = HC.hp; ult(ZL, TW.pos); e3eq('Quake early on tower 6,600', e3t - TW.hp, 6600); e3eq('Quake early on Nexus 3,300', e3n - HC.hp, 3300);
G.round = 16; TW.hp = TW.mx; HC.hp = HC.mx; delete TW.fort; delete HC.fort; TW.forted = HC.forted = 1; e3ready(ZL); e3t = TW.hp; e3n = HC.hp; ult(ZL, TW.pos); e3eq('Quake late on tower 12,600', e3t - TW.hp, 12600); e3eq('Quake late on Nexus 6,300', e3n - HC.hp, 6300);
TW.hp = 9000; TW.forted = 1; TW.fort = { t: 3, sh: 0 }; e3ready(ZL); e3t = TW.hp; ult(ZL, TW.pos); e3eq('Quake vs Last Stand x0.6 (late)', e3t - TW.hp, Math.round(12600 * .6));
G.round = 9; e3keep([ZL, HL]); const zw = add('h_carry', 1, e3near(ZL.pos, 2)); e3ready(ZL); ult(ZL, zw.pos); e3tr('Patch 4.0: Quake rides on Primeval Age, nothing is eaten', G.U.includes(zw) && !!G.prime);
[ZL, HL, ZC, HC] = e3game('dino', 'human', 'z_titan'); e3keep([ZL, HL, HC]); HL.pos = e3land().find(k => dist(k, HC.pos) >= 10); ZL.pos = e3by(HC, 2);
e3h = ZL.hp; towers(1); e3eq('Nexus shot mid on Titan: full 4,500 true', e3h - ZL.hp, 4500);
G.round = 16; phaseTurn(); e3h = ZL.hp; towers(1); e3eq('Nexus shot late on Titan: 6,000 x 0.75 = 4,500', e3h - ZL.hp, 4500);
e3keep([ZL, HL]); TW = add('b_tw_h', 1, e3near(ZL.pos, 1)); e3h = ZL.hp; towers(1); e3eq('tower shot late on Titan: 3,600 x 0.75', e3h - ZL.hp, 2700);
e3h = ZL.hp; hurt(ZL, 10000, 1); e3eq('normal hit not cut by Unmovable: 10,000 - 1,400', e3h - ZL.hp, 8600);
e3keep([ZL, HL, ZC]); HL.pos = e3land().find(k => dist(k, ZL.pos) >= 8); ZL.st = 1; G.turn = 0; begin(); e3eq('Unmovable: stunned Titan acts (mv)', ZL.mv, 0); e3eq('Unmovable: stunned Titan acts (at)', ZL.at, 0);
G.round = 12; ZL.st = 1; G.turn = 0; begin(); e3eq('before round 16 the stun holds', ZL.at, 99);
G.round = CURSE + 1; G.U = G.U.filter(u => u !== ZC); ZL.hp = ZL.mx; ZL.cursed = 0; e3h = ZL.hp; seaPhase(); e3eq('Curse on Titan: exactly 10% of 83,600', e3h - ZL.hp, 8360);
[ZL, HL, ZC, HC] = e3game('dino', 'human', 'z_titan'); G.P[0].inv.feather = 1; hurt(ZL, TOP_HIT, 1, 0, 'doom'); e3tr('Feather revives Titan', G.U.includes(ZL)); e3eq('revived Titan life 30% of 66,000', ZL.hp, 19800); e3eq('revived Titan keeps armor', armor(ZL), 1400);
e3keep([ZL, HL, ZC]); ZL.pos = NB[ZC.pos].find(k => G.t[k] === LAND && !at(k)); ZL.hp = ZL.mx - 20000; healCls(ZL, 9999); e3h = ZL.hp; fountains(); e3eq('fountain heals 1,000 mid after the path cap is spent', ZL.hp - e3h, 1000);
[ZL, HL, ZC, HC] = e3game('dino', 'human', 'z_titan'); G.P[0].bot = 1; e3keep([ZL, HL, HC, ZC]); HL.pos = e3land().find(k => dist(k, HC.pos) >= 10); ZL.pos = e3by(HC, 2); ZL.mx = ZL.hp = 999999;
e3ready(ZL); e3n = HC.hp; EV = []; for (let i = 0; i < 30 && botStep() && !EV.some(e => e.t === 'ult'); i++); e3tr('Titan bot quakes the Nexus', EV.some(e => e.t === 'ult' && e.path === 'z_titan') && HC.hp < e3n);
[ZL] = e3game('dino', 'human'); G.P[0].bot = 1; botStep(); e3tr('Dino bot picks a built path', ['z_titan', 'z_apex', 'z_nest'].includes(G.P[0].cls));

/* ================= Apex Predator ================= */
let [AL, AH, AC, AHC] = e3game('dino', 'human', 'z_apex');
e3keep([AL, AH]); AH.pos = e3land().find(k => dist(k, AL.pos) >= 10); let aw = add('h_tank', 1, e3near(AL.pos, 1)); e3ready(AL); e3fix(.5); let e3a = aw.hp; attack(AL, aw); e3unfix();
e3eq('Apex Lord hits a warrior x1.2 (mid 5,600 x 1.2 - 400)', e3a - aw.hp, Math.round(5600 * 1.2) - 400);
const atw = add('b_tw_h', 1, e3near(AL.pos, 1)); e3ready(AL); e3fix(.5); e3a = atw.hp; attack(AL, atw); e3unfix(); e3eq('Apex bonus not on structures', e3a - atw.hp, 5600); G.U = G.U.filter(u => u !== atw);
AL.hp = AL.mx - 10000; aw.hp = 1; e3ready(AL); e3fix(.5); e3h = AL.hp; attack(AL, aw); e3unfix(); e3eq('Apex kill heals 2,800 mid', AL.hp - e3h, 2800);
[AL, AH, AC, AHC] = e3game('dino', 'human', 'z_apex'); e3keep([AL, AH]); AH.pos = e3land().find(k => dist(k, AL.pos) >= 12);
e3ready(AL); let pk = e3land().find(k => dist(k, AL.pos) === 4 && NB[k].filter(x => G.t[x] === LAND && !at(x)).length >= 4);
const pa = add('h_tank', 1, NB[pk].find(x => G.t[x] === LAND && !at(x))), pb = add('h_carry', 1, NB[pk].find(x => G.t[x] === LAND && !at(x))), pc = add('h_jung', 1, NB[pk].find(x => G.t[x] === LAND && !at(x)));
e3tr('Pounce spots: empty tiles within 4 and her own tile', ultSpots(AL).includes(pk) && ultSpots(AL).includes(AL.pos) && ultSpots(AL).every(k => dist(k, AL.pos) <= 4 && (k === AL.pos || !at(k))));
AL.hp = AL.mx - 30000; e3h = AL.hp; const eatHp = pa.hp + pb.hp; EV = []; ult(AL, pk);
e3eq('Apex landed', AL.pos, pk); e3tr('ate the 2 toughest', !G.U.includes(pa) && !G.U.includes(pb)); e3tr('third survives, stunned', G.U.includes(pc) && pc.st === 1);
e3eq('Lord heals eaten life + 2 kill heals (cap 4,000)', AL.hp - e3h, Math.min(30000, eatHp + 4000)); const pe = EV.find(e => e.t === 'ult'); e3tr('ult event: leap from, landing, eaten hits', pe.path === 'z_apex' && pe.leap !== undefined && pe.from === pk && pe.hits.length === 2);
[AL, AH, AC, AHC] = e3game('dino', 'human', 'z_apex'); e3keep([AL, AH]); AH.pos = e3land().find(k => dist(k, AL.pos) >= 12); e3ready(AL);
let tk = e3land().find(k => dist(k, AL.pos) === 4 && e3land().some(m => dist(m, k) === 2 && dist(m, AL.pos) >= 5)); add('b_tw_h', 1, e3land().find(m => dist(m, tk) === 2 && dist(m, AL.pos) >= 5));
e3h = AL.hp; ult(AL, tk); e3eq('tripwire on landing: 1,800 x 1.5 true', e3h - AL.hp, 2700);
[AL, AH, AC, AHC] = e3game('dino', 'human', 'z_apex'); e3keep([AL, AH, AC]); AH.pos = e3land().find(k => dist(k, AL.pos) >= 12); e3ready(AL); G.P[0].inv.feather = 1;
tk = e3land().find(k => dist(k, AL.pos) === 4 && dist(k, AC.pos) > 3 && e3land().some(m => dist(m, k) === 2 && dist(m, AL.pos) >= 5)); add('b_tw_h', 1, e3land().find(m => dist(m, tk) === 2 && dist(m, AL.pos) >= 5)); const pv = add('h_carry', 1, NB[tk].find(x => G.t[x] === LAND && !at(x)));
AL.hp = 100; ult(AL, tk); e3tr('Feather: Apex rises beside her Nexus', G.U.includes(AL) && dist(AL.pos, AC.pos) <= 2); e3tr('no roar after dying in the leap', G.U.includes(pv));
[AL, AH, AC, AHC] = e3game('dino', 'human', 'z_apex'); e3keep([AL, AH]); AH.pos = e3near(AL.pos, 2); e3ready(AL); e3a = AH.hp; ult(AL, AL.pos); e3eq('roar in place on a Lord mid: 9,600 - 800', e3a - AH.hp, 8800);
G.round = 16; phaseTurn(); AH.hp = AH.mx - 20000; AH.st = 0; e3ready(AL); e3a = AH.hp; ult(AL, AL.pos); e3eq('Blood Frenzy late: 12,600 + 21% of 20,000 - 800', e3a - AH.hp, 12600 + 4200 - 800);
e3keep([AL, AH]); AH.pos = e3land().find(k => dist(k, AL.pos) >= 10); const d0 = weapons(AL)[0].d; add('h_jung', 1, e3near(AL.pos, 1)); add('h_jung', 1, e3near(AL.pos, 2)); add('h_jung', 1, e3near(AL.pos, 2)); e3ready(AL); ult(AL, AL.pos);
e3eq('Blood Frenzy: 2 eaten = +20% damage (max 2 eaten)', weapons(AL)[0].d / d0, 1.2); G.round = 18; e3eq('frenzy gone after the next turn', weapons(AL)[0].d / d0, 1);
[AL, AH, AC, AHC] = e3game('dino', 'human', 'z_apex'); G.P[0].bot = 1; e3keep([AL, AH, AC, AHC]); e3ready(AL); AL.pos = e3land().find(k => dist(k, AHC.pos) >= 9 && dist(k, AC.pos) >= 6 && dist(k, MID) >= 5);
pk = e3land().find(k => dist(k, AL.pos) === 4 && dist(k, AHC.pos) > 4 && NB[k].filter(x => G.t[x] === LAND && !at(x)).length >= 3); const bA = add('h_tank', 1, NB[pk].find(x => G.t[x] === LAND && !at(x))), bB = add('h_carry', 1, NB[pk].find(x => G.t[x] === LAND && !at(x)));
EV = []; for (let i = 0; i < 30 && botStep() && !EV.some(e => e.t === 'ult'); i++); e3tr('Apex bot pounces on the clump', EV.some(e => e.t === 'ult' && e.path === 'z_apex') && !G.U.includes(bA) && !G.U.includes(bB));

/* ================= Nest Matriarch ================= */
let [NL, NH, NC, NHC] = e3game('dino', 'human', 'z_nest'); e3keep([NL, NH]); NH.pos = e3land().find(k => dist(k, NL.pos) >= 10);
const n1 = add('z_tank', 0, e3near(NL.pos, 2)), n4 = add('z_tank', 0, e3near(NL.pos, 4));
SRC = NH; e3a = n1.hp; hurt(n1, 4000, 1); e3eq("Mother's Ward: 4,000 x 0.8 - 1,000 armor (Ankylo 800 + Thick Hide 200)", e3a - n1.hp, 2200); e3a = n4.hp; hurt(n4, 4000, 1); e3eq('beyond 3 tiles: 4,000 - 1,000', e3a - n4.hp, 3000); SRC = null;
e3a = n1.hp; hurt(n1, 4000, 1); e3eq('turn-start ticks (no SRC) not cut by the ward', e3a - n1.hp, 3000); const ntw = add('b_tw_h', 1, e3near(n1.pos, 2)); e3a = n1.hp + NL.hp + n4.hp; towers(1); e3eq('tower true damage near the Matriarch is not cut: 1,800 x 1.5', e3a - n1.hp - NL.hp - n4.hp, 2700); G.U = G.U.filter(u => u !== ntw); n1.hp = n1.mx;
n1.hp = n1.mx - 9000; n4.hp = n4.mx - 9000; e3a = n1.hp; const e3a4 = n4.hp; auras(0); e3eq('ward heal mid on a Tank: 1,600 x 1.5', n1.hp - e3a, 2400); e3eq('no heal beyond 2', n4.hp - e3a4, 0);
e3ready(NL); e3tr('Brood Roar spot: her own tile only', ultSpots(NL).length === 1 && ultSpots(NL)[0] === NL.pos);
const nb1 = add('h_tank', 1, e3near(NL.pos, 1)), nb2 = add('h_carry', 1, e3near(NL.pos, 2)); n1.hp = n1.mx - 12000; NL.hp = 1000; e3a = n1.hp; e3h = NL.hp; const nbHp = nb1.hp; ult(NL, NL.pos);
e3tr('eats only the toughest', !G.U.includes(nb1) && G.U.includes(nb2) && nb2.st === 1); e3eq('ally within 3 heals 9,600 mid', n1.hp - e3a, 9600); e3eq('Lord: eaten life + 4,000 capped path heal', NL.hp - e3h, nbHp + 4000);
G.round = 5; n1.hp = n1.mx - 12000; e3ready(NL); e3a = n1.hp; ult(NL, NL.pos); e3eq('Brood Roar early heal 6,600', n1.hp - e3a, 6600);
G.round = 16; n1.hp = 1000; e3ready(NL); e3a = n1.hp; ult(NL, NL.pos); e3eq('Brood Roar late heal 12,600', n1.hp - e3a, 12600);
[NL, NH, NC, NHC] = e3game('dino', 'human', 'z_nest'); e3keep([NL, NH, NHC]); NH.pos = e3land().find(k => dist(k, NL.pos) >= 10); auras(0); e3eq('no hatchling before 16', mine(0).filter(u => u.hatch).length, 0);
G.round = 16; phaseTurn(); auras(0); auras(0); auras(0); const HT = mine(0).filter(u => u.hatch); e3eq('hatchlings cap at 2', HT.length, 2); e3tr('hatchling is a wild Raptor', HT.every(u => u.k === 'z_jung' && u.wild));
e3eq('hatchling life late 3,600 x 1.5', HT[0].mx, 5400); e3tr('hatchling cannot act the turn it hatches', HT[0].mv === 99 && HT[0].at === 99);
HT[0].pos = e3by(NHC, 2); e3tr('hatchling never tanks', !tanks(HT[0], NHC, 0)); SRC = { pos: e3land().find(k => dist(k, NHC.pos) === 6) }; e3eq('summon in range: blow from outside still cut 70%', guardCut(NHC, 0), UNTANKED); SRC = null;
G.turn = 1; let g1 = G.P[1].g; hurt(HT[1], TOP_HIT, 1, 0, 'doom'); e3eq('hatchling pays 50 gold', G.P[1].g - g1, 50); G.turn = 0; auras(0); e3eq('a new one hatches next turn', mine(0).filter(u => u.hatch).length, 2);
[NL, NH, NC, NHC] = e3game('dino', 'human', 'z_nest'); G.P[0].bot = 1; e3keep([NL, NH, NC, NHC]); NH.pos = e3land().find(k => dist(k, NL.pos) >= 10); e3ready(NL); EV = []; for (let i = 0; i < 6 && botStep(); i++); e3tr('Nest bot holds with nothing to heal', !EV.some(e => e.t === 'ult'));
const nn = add('z_tank', 0, e3near(NL.pos, 1)); nn.hp = 2000; e3ready(NL); EV = []; for (let i = 0; i < 20 && botStep() && !EV.some(e => e.t === 'ult'); i++); e3tr('Nest bot roars to heal', EV.some(e => e.t === 'ult' && e.path === 'z_nest'));

/* ================= Tidebreaker ================= */
let [FL, FH, FC, FHC] = e3game('fish', 'human', 'f_tide');
e3eq('Tidebreaker life mid 61,600', FL.mx, 61600); e3eq('late 79,200', lordMx(FL, 2), 79200); e3eq('early ref 44,000', lordMx(FL, 0), 44000);
e3keep([FL, FH, FHC]); FH.pos = e3land().find(k => dist(k, FHC.pos) >= 6 && dist(k, FL.pos) >= 6); e3a = FL.hp; hurt(FL, 10000, 1); e3eq('no rain: 10,000 - 800', e3a - FL.hp, 9200);
G.rain = { o: 1, t: 2 }; SRC = FH; e3a = FL.hp; hurt(FL, 10000, 1); e3eq('no Coral Shell under an enemy rain', e3a - FL.hp, 9200); G.rain.o = 0; e3a = FL.hp; hurt(FL, 10000, 1); e3eq('Coral Shell under your rain: 8,500 - 800', e3a - FL.hp, 7700); SRC = null; FL.pos = e3by(FHC, 2); e3a = FL.hp; towers(1); e3eq('Nexus true shot in rain not cut', e3a - FL.hp, 4500); G.rain = null;
[FL, FH, FC, FHC] = e3game('fish', 'human', 'f_tide'); e3keep([FL, FH, FC, FHC]); FL.pos = e3land().find(k => dist(k, FHC.pos) >= 10); FH.pos = e3land().find(k => dist(k, FHC.pos) >= 6 && dist(k, FL.pos) >= 4);
const ST = add('b_tw_h', 1, e3by(FHC, 2)); e3ready(FL); EV = []; ult(FL, FH.pos); e3eq('Storm Surge: tower soaked 1', ST.surge.n, 1); e3eq('Nexus soaked 1', FHC.surge.n, 1); e3eq('units still soaked by the normal rain', FH.soak.n, 1); e3tr('ult event path', EV.some(e => e.t === 'ult' && e.path === 'f_tide'));
e3tr('soak never on structures through u.soak', !ST.soak && !FHC.soak);
let e3s = ST.hp; e3n = FHC.hp; clsHook(0, 'round'); e3eq('surge tick mid on tower: 600 x 1.45 untanked, no cut', e3s - ST.hp, 870); e3eq('surge tick on Nexus: half', e3n - FHC.hp, 435);
const tnk = add('f_tank', 0, e3by(FHC, 1)); e3n = FHC.hp; clsHook(0, 'round'); e3eq('tanked Nexus takes the normal full tick', e3n - FHC.hp, 870); G.U = G.U.filter(u => u !== tnk);
FHC.forted = 1; FHC.fort = { t: 3, sh: 0 }; e3n = FHC.hp; clsHook(0, 'round'); e3eq('Last Stand Nexus: 870 x 0.6 x 0.5', e3n - FHC.hp, Math.round(870 * .6 * .5)); delete FHC.fort;
e3ready(FL); ult(FL, FH.pos); e3eq('second cast: 2 layers', ST.surge.n, 2); e3ready(FL); e3s = ST.hp; e3n = FHC.hp; ult(FL, FH.pos);
e3eq('third cast floods the tower: 4,000 x 1.45', e3s - ST.hp, 5800); e3eq('Nexus flood half: 2,900', e3n - FHC.hp, 2900); e3tr('flooded tower dry, no layers', !ST.surge && dry(ST)); e3ready(FL); ult(FL, FH.pos); e3tr('dry tower takes no layer that round', !ST.surge);
G.rain = null; FHC.surge = { n: 2, by: 0 }; clsHook(0, 'round'); e3tr('rain over: structure layers wash off', !FHC.surge);
G.round = 16; phaseTurn(); G.rain = { o: 0, t: 2 }; ST.surge = { n: 1, by: 0 }; ST.dry = null; e3s = ST.hp; clsHook(0, 'round'); e3eq('late tick + Drowned Walls: 600 x 1.9 x 1.2', e3s - ST.hp, 1368); FHC.surge = { n: 1, by: 0 }; e3n = FHC.hp; clsHook(0, 'round'); e3eq('Drowned Walls never lifts an untanked Nexus above half: 1,140 x 0.5', e3n - FHC.hp, 570);
G.rain = null; clsHook(0, 'begin'); e3tr('layers wash off at the start of the turn the rain stops', !ST.surge && !FHC.surge); G.rain = { o: 0, t: 2 }; ST.surge = { n: 1, by: 0 };
const sw = add('f_carry', 0, e3by(ST, 1)); e3ready(FL); sw.at = 0; sw.mv = 0; G.turn = 0; e3fix(.5); e3s = ST.hp; attack(sw, ST); e3unfix(); e3eq('warrior +20% on soaked tower', e3s - ST.hp, Math.round(KIND.f_carry.d * tierOf('f_carry', 'd', 2) * 1.2));
[FL, FH, FC, FHC] = e3game('fish', 'human'); e3keep([FL, FH, FHC]); FH.pos = e3land().find(k => dist(k, FL.pos) >= 4); e3ready(FL); ult(FL, FH.pos); e3tr('no path: no structure soak', !FHC.surge && !FHC.soak);
[FL, FH, FC, FHC] = e3game('fish', 'human', 'f_tide', 16); G.round = CURSE + 1; G.U = G.U.filter(u => u !== FC); G.rain = { o: 0, t: 3 }; e3a = FL.hp; seaPhase(); e3eq('Curse on Tidebreaker in rain: 10% of 79,200', e3a - FL.hp, 7920);

/* ================= Abyssal Hunter ================= */
let [BL, BH, BC, BHC] = e3game('fish', 'human', 'f_abyss'); e3keep([BL, BH]); BH.pos = e3land().find(k => dist(k, BL.pos) >= 10);
const bw = add('h_tank', 1, e3near(BL.pos, 1)); bw.soak = { n: 2, by: 0 }; e3ready(BL); e3fix(.5); e3a = bw.hp; attack(BL, bw); e3unfix(); e3eq('Scent of Blood: 2 layers x1.3 (5,600 x 1.3 - 400)', e3a - bw.hp, 6880);
delete bw.soak; const bx = add('h_tank', 1, e3near(BL.pos, 3)); e3ready(BL); EV = []; ult(BL, bw.pos); e3eq('marked target: 2 layers', bw.soak.n, 2); e3eq('others: 1 layer', bx.soak.n, 1); e3eq('enemy Lord: 1 layer', BH.soak.n, 1);
e3ready(BL); e3a = bw.hp; ult(BL, bw.pos); e3tr('marked target at 2 floods', !bw.soak && dry(bw)); e3eq('flood 4,000 x 1.45 - 400 armor', e3a - bw.hp, 5400);
e3ready(BL); e3tr('a dry enemy is not a Marked Tide target', !ultSpots(BL).includes(bw.pos));
G.round = 16; phaseTurn(); G.rain = null; G.U.forEach(u => { delete u.soak; delete u.dry }); BH.pos = e3land().find(k => dist(k, BL.pos) >= 10);
bw.hp = Math.floor(bw.mx * .4); bw.soak = { n: 1, by: 0 }; e3ready(BL); e3fix(.5); e3a = bw.hp; attack(BL, bw); e3unfix(); e3eq('Feeding Frenzy late: 7,200 x 1.15 x 1.5 - 400', e3a - bw.hp, Math.round(7200 * 1.15 * 1.5) - 400);
const bz = add('h_tank', 1, e3near(BL.pos, 1)); e3ready(BL); e3fix(.5); e3a = bz.hp; attack(BL, bz); e3unfix(); e3eq('no frenzy on a healthy target: 7,200 - 400', e3a - bz.hp, 6800);
G.U.forEach(u => { delete u.soak; delete u.dry }); bz.soak = { n: 1, by: 0 }; BL.hp = BL.mx - 20000; e3h = BL.hp; e3ready(BL); ult(BL, bz.pos); e3tr('flood at top', !G.U.includes(bz) || !bz.soak); e3eq('flood heals the Lord 4,000', BL.hp - e3h, 4000);
[BL, BH, BC, BHC] = e3game('fish', 'human', 'f_abyss'); G.P[0].bot = 1; e3keep([BL, BH, BC, BHC]); BH.pos = e3land().find(k => dist(k, BHC.pos) >= 5 && dist(k, BL.pos) >= 5); BH.soak = { n: 1, by: 0 }; add('h_tank', 1, e3land().find(k => dist(k, BHC.pos) >= 5 && dist(k, BL.pos) >= 5));
e3ready(BL); e3a = BH.hp; EV = []; for (let i = 0; i < 30 && botStep() && !EV.some(e => e.t === 'ult'); i++); e3tr('Abyss bot marks the soaked Lord: flood', EV.some(e => e.t === 'ult' && e.path === 'f_abyss' && e.to === BH.pos) && !BH.soak && BH.hp < e3a);

/* ================= Tide Oracle ================= */
let [OL, OH, OC, OHC] = e3game('fish', 'human', 'f_oracle'); e3keep([OL, OH]); OH.pos = e3land().find(k => dist(k, OL.pos) >= 10);
e3ready(OL); ult(OL, OH.pos); e3eq('Monsoon: rain 4 turns', G.rain.t, 4); e3eq('Monsoon soaks as usual', OH.soak.n, 1);
const ow = add('f_tank', 0, e3near(OL.pos, 3)), ofar = add('f_tank', 0, e3near(OL.pos, 5)); ofar.hp = ofar.mx - 9000; ow.hp = ow.mx - 9000; OL.hp = OL.mx - 9000; e3a = ow.hp; e3h = OL.hp; auras(0); e3eq('Healing Rain mid on a Tank: 800 x 1.5', ow.hp - e3a, 1200); e3eq('Healing Rain on the Lord: 800 x 1.4', OL.hp - e3h, 1120); e3eq('no Healing Rain beyond 3 tiles', ofar.mx - 9000, ofar.hp);
G.rain.o = 1; e3a = ow.hp; auras(0); e3eq('no heal under another rain', ow.hp - e3a, 0); G.rain = null;
[OL, OH, OC, OHC] = e3game('fish', 'human', 'f_oracle'); e3keep([OL, OH, OC, OHC]); OH.pos = e3land().find(k => dist(k, OL.pos) >= 6 && dist(k, OC.pos) >= 6 && dist(k, OHC.pos) >= 6); OL.pos = e3land().find(k => dist(k, OHC.pos) >= 6 && dist(k, OH.pos) >= 6);
e3ready(OL); ult(OL, OH.pos); let rn = 0; for (let i = 0; i < 12 && G.rain; i++) { G.roll = 0; endTurn(); if (G.turn === 0 && G.rain) rn++ } e3eq('rain lasts through 3 more own turns, stops on the 4th', rn, 3);
[OL, OH, OC, OHC] = e3game('fish', 'human', 'f_oracle', 16); e3keep([OL, OH]); OH.pos = e3land().find(k => dist(k, OL.pos) >= 10); OH.soak = { n: 2, by: 0 }; G.rain = { o: 0, t: 3 };
e3ready(OL); e3a = OH.hp; ult(OL, OH.pos); e3eq('Undertow flood late on a Lord: 4,000 x 1.9 x 1.5 - 800', e3a - OH.hp, 11400 - 800); e3eq('Undertow stuns', OH.st, 1);
[OL, OH, OC, OHC] = e3game('fish', 'fairy', 'f_oracle', 16); e3keep([OL, OH]); OH.pos = e3land().find(k => dist(k, OL.pos) >= 10); OH.soak = { n: 2, by: 0 }; OH.wing = 2; e3ready(OL); e3fix(.99); ult(OL, OH.pos); e3unfix(); e3tr('winged Lord is not stunned', !OH.st);
[OL, OH, OC, OHC] = e3game('fish', 'dino', 'f_oracle', 16); G.turn = 1; ascend(1, 'z_titan'); OH = lordOf(1); e3keep([OL, OH]); OH.pos = e3land().find(k => dist(k, OL.pos) >= 10); OH.soak = { n: 2, by: 0 }; e3ready(OL); ult(OL, OH.pos); e3eq('Titan flooded and stunned', OH.st, 1); G.turn = 1; G.roll = 0; begin(); e3tr('Unmovable shrugs off the Undertow stun', OH.at === 0 && OH.mv === 0);
[FL, FH] = e3game('fish', 'human', 'f_tide'); e3keep([FL, FH]); G.turn = 1; G.raids = [{ k: FL.pos, o: 1 }]; e3a = FL.hp; raids(1); e3eq('Sky Raid on Tidebreaker mid: 6,000 x 1.45 / 2 - 800', e3a - FL.hp, Math.round(6000 * 1.45 * .5) - 800);

/* ================= save/load ================= */
newGame([{ n: 'Z', rc: 'dino' }, { n: 'F', rc: 'fish' }]); G.round = 16; phaseTurn(); G.turn = 0; ascend(0, 'z_apex'); G.turn = 1; ascend(1, 'f_tide'); lordOf(0).fr = { n: 2, r: 16 }; built(0, 'b_core')[0].surge = { n: 2, by: 1 };
G = JSON.parse(JSON.stringify(G)); e3tr('save keeps frenzy and surge', lordOf(0).fr.n === 2 && built(0, 'b_core')[0].surge.n === 2 && clsOf(lordOf(1)).ult === 'surge');
print(`asc_e3 tests: ${e3ok} ok, ${e3bad} failed`);
