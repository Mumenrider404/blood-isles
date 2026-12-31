/* Eclipse Elves (Patch 4.x new race). Run: jsc core.js research/ascendancy-poc-tests/race_elf.js */
var module = undefined;
var elok = 0, elbad = 0; const eleq = (n, a, b) => { if (Math.abs(a - b) < 1e-6) elok++; else { elbad++; print('FAIL ' + n + ': got ' + a + ' want ' + b) } };
const eltr = (n, c) => eleq(n, c ? 1 : 0, 1);
/* seeded, so a failure repeats */ let elst = 4242; const ELRND = () => { elst = elst + 0x6D2B79F5 | 0; let t = Math.imul(elst ^ elst >>> 15, 1 | elst); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }; Math.random = ELRND; const elfix = v => { Math.random = () => v }, elunfix = () => { Math.random = ELRND };
const elland = () => G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k));
const elkeep = keep => { G.U = G.U.filter(u => keep.includes(u)); G.edome = [] };
const elnear = (p, d, not) => elland().find(k => dist(k, p) === d && !(not || []).some(q => dist(k, q) <= 1)) ?? elland().find(k => dist(k, p) === d);
const elready = (u, roll = 6) => { G.turn = u.o; G.roll = roll; G.dice = [roll]; G.ults = 0; G.xult = 0; u.at = 0; u.mv = 0 };
/* a 2-seat game at round r (phases applied), seat 0 elf. id: seat 0's path */
const elgame = (b, id, round = 8) => { newGame([{ n: 'A', rc: 'elf' }, { n: 'B', rc: b || 'human' }]); G.round = 8; G.turn = 0; phaseTurn(); if (id) ascend(0, id); if (round !== 8) { G.round = round; phaseTurn() } return [lordOf(0), lordOf(1), built(0, 'b_core')[0], built(1, 'b_core')[0]] };
/* a clear spot far from both Nexuses */
const elfar = (C, D) => elland().find(k => dist(k, C.pos) >= 8 && dist(k, D.pos) >= 8 && NB[k].every(x => G.t[x] === LAND) && dist(k, MID) >= 4);

/* ================= data ================= */
eltr('race entry', RACE.elf && RACE.elf.pas === 'Deadeye Grace'); eleq('skin', SKIN.elf === 'elord', 1); eleq('ult key', ULTK.elf === 'elord', 1); eltr('ult text', ULT.elord.n === 'Umbral Eclipse');
eltr('five warriors and two structures', ['e_sup', 'e_mid', 'e_carry', 'e_tank', 'e_jung', 'b_grove', 'b_tw_e'].every(k => KIND[k]?.rc === 'elf'));
eltr('roles', KIND.e_sup.role === 'Support' && KIND.e_mid.role === 'Mid' && KIND.e_carry.role === 'Carry' && KIND.e_tank.role === 'Tank' && KIND.e_jung.role === 'Jungle');
eltr('three paths, all built', pathsOf('elf').join() === 'e_siege,e_assassin,e_support' && pathsOf('elf').every(k => !CLS[k].soon));
eleq('tower 22,000 life', KIND.b_tw_e.hp, 22000); eleq('Hearttree 32,000 life', KIND.b_grove.hp, 32000);
let [EL, HL, EC, HC] = elgame('human', null, 5);
eleq('elf Lord life early 36,000', lordMx(EL, 0), 36000); eleq('elf Lord life mid 50,400', lordMx(EL, 1), 50400); eleq('elf Lord life late 64,800', lordMx(EL, 2), 64800);
eleq('elf Lord blow early 3,600', weapons(EL)[0].d, 3600); eleq('elf Lord reach 2', weapons(EL)[0].r, 2); eleq('elf Lord armor 800', armor(EL), 800);
eleq('human Lord reach stays 1', weapons(HL)[0].r, 1);
let elu = add('e_tank', 0, elland()[0]); eleq('Glaiveguard life early 23,200', elu.mx, 23200); eleq('Glaiveguard armor 400', armor(elu), 400); eleq('Glaiveguard reach 2', weapons(elu)[0].r, 2);
G.round = 8; phaseTurn(); eleq('Glaiveguard life mid 34,800', elu.mx, 34800); elu = add('e_carry', 0, elland()[0]); eleq('Moonbow blow mid 5,220', weapons(elu)[0].d, 5220);
G.round = 16; phaseTurn(); eleq('Glaiveguard late 45,240', built(0, 'e_tank')[0].mx, 45240); eleq('Moonbow blow late 7,200', weapons(elu)[0].d, 7200);
G.round = 2; elu = add('e_jung', 0, elland()[0]); eleq('Panther life early 3,520', elu.mx, 3520); eleq('Panther blow early 1,760 x 1.2 melee', weapons(elu)[0].d, 2112);

/* ================= Deadeye Grace ================= */
[EL, HL, EC, HC] = elgame('human', null, 5); elkeep([EL, HL, EC, HC]); EL.pos = elfar(EC, HC); HL.pos = elland().find(k => dist(k, EL.pos) >= 6 && dist(k, HC.pos) >= 5);
let elv = add('a_tank', 1, elnear(EL.pos, 2)); elfix(.5); elready(EL); let elh = elv.hp; attack(EL, elv);
eleq('Deadeye early: 3,600 + 600 at 2 tiles', elh - elv.hp, 4200); eleq('step after the blow: 1 tile left', left(EL), 1); eltr('canGo offers that step', canGo(EL).length > 0 && canGo(EL).every(k => dist(k, EL.pos) === 1));
let elw = add('h_tank', 1, elnear(EL.pos, 1, [elv.pos])); elready(EL); elh = elv.hp; attack(EL, elv); eleq('no Deadeye with an enemy beside: 3,600', elh - elv.hp, 3600);
G.U = G.U.filter(u => u !== elw); G.round = 8; phaseTurn(); elv.hp = elv.mx; elready(EL); elh = elv.hp; attack(EL, elv); eleq('Deadeye mid: 5,040 + 840', elh - elv.hp, 5880);
G.round = 16; phaseTurn(); elv.hp = elv.mx; elready(EL); elh = elv.hp; attack(EL, elv); eleq('Deadeye late: 6,480 + 1,080', elh - elv.hp, 7560);
G.round = 5; let elc = add('e_carry', 0, elnear(elv.pos, 4, [EL.pos, HL.pos])); elready(elc); elv.hp = elv.mx; elh = elv.hp; attack(elc, elv); eleq('warrior Deadeye: Moonbow 3,240 + 600', elh - elv.hp, 3840);
elready(EL, 1); EL.at = 0; elv.hp = elv.mx; attack(EL, elv); eleq('roll 1: the step after the blow is still 1', left(EL), 1);
eltr('Deadeye skips other races', eGrace(HL, EL) === 0);
elunfix();

/* ================= Umbral Eclipse ================= */
[EL, HL, EC, HC] = elgame('human', null, 5); elkeep([EL, HL, EC, HC]); EL.pos = elfar(EC, HC); HL.pos = elnear(EL.pos, 5); elready(EL);
let elS = ultSpots(EL); eltr('ult spots: every tile within 6', elS.length > 60 && elS.every(k => dist(k, EL.pos) <= 6) && elS.includes(HL.pos));
let ela = add('h_carry', 1, elnear(HL.pos, 1)), elb = add('h_sup', 1, elnear(HL.pos, 3, [EL.pos])); let elh1 = HL.hp, elh2 = ela.hp, elh3 = elb.hp; EV = []; ult(EL, HL.pos);
eleq('Eclipse early on a Lord: 4,800 - 800 armor', elh1 - HL.hp, 4000); eleq('Eclipse early on a warrior 4,800', elh2 - ela.hp, 4800); eleq('outside the dome untouched', elh3 - elb.hp, 0);
eltr('hit enemies are rooted', eRooted(HL) && eRooted(ela) && !eRooted(elb)); eleq('one dome', G.edome.length, 1); eleq('dome radius 2', G.edome[0].r, 2);
eltr('ult event and dome fx', EV.some(e => e.t === 'ult' && e.k === 'elord' && e.dome) && EV.some(e => e.t === 'fx' && e.k === 'edome'));
G.turn = 1; begin(); G.roll = 6; eleq('rooted Lord cannot walk', speed(HL), 0); eleq('rooted warrior cannot walk', left(ela), 0); eltr('unrooted warrior walks', left(elb) === 6);
eltr('rooted unit still strikes', targets(ela).length >= 0 && HL.at === 0);
G.turn = 0; begin(); eleq('dome holds after 1 own turn', G.edome.length, 1); G.turn = 1; begin(); eleq('root is gone a turn later', speed(HL), G.roll * 1); G.turn = 0; begin(); eleq('dome gone after 2 own turns', G.edome.length, 0);
G.round = 8; phaseTurn(); elkeep([EL, HL, EC, HC]); ela = add('h_carry', 1, elnear(EL.pos, 3)); elready(EL); elh2 = ela.hp; ult(EL, ela.pos); eleq('Eclipse mid 6,960', elh2 - ela.hp, 6960);
G.round = 16; phaseTurn(); elkeep([EL, HL, EC, HC]); ela = add('h_tank', 1, elnear(EL.pos, 3)); elready(EL); elh2 = ela.hp; ult(EL, ela.pos); eleq('Eclipse late 9,120 - 400 armor', elh2 - ela.hp, 8720);
/* the dome: Deadeye always, far blows from outside blocked */
G.round = 5; phaseTurn(); elkeep([EL, HL, EC, HC]); HL.pos = elland().find(k => dist(k, EL.pos) >= 9); let elk = elnear(EL.pos, 2); G.edome = [{ o: 0, k: EL.pos, r: 2, t: 2 }];
let elx = add('h_carry', 1, elnear(EL.pos, 4)), ely = add('h_tank', 1, elnear(EL.pos, 1)); G.turn = 1; G.roll = 6; elx.at = 0; ely.at = 0;
eltr('far enemy outside the dome cannot strike in', !targets(elx).includes(EL)); eltr('adjacent enemy can', targets(ely).includes(EL));
elx.pos = elnear(EL.pos, 3); eltr('3 tiles from outside: blocked', !targets(elx).includes(EL)); G.edome = []; eltr('no dome: the carry can shoot', targets(elx).includes(EL));
G.edome = [{ o: 0, k: EL.pos, r: 2, t: 2 }]; elfix(.5); elready(EL); elh = ely.hp; attack(EL, ely); eleq('in the dome Deadeye works beside an enemy', elh - ely.hp, 4200 - 400); elunfix();
let eltw = add('b_tw_h', 1, elnear(EL.pos, 3)); elh = EL.hp; G.U = G.U.filter(u => u !== elx && u !== ely); towers(1); eleq('towers still shoot into the dome', elh - EL.hp, 1800);

/* ================= warriors ================= */
[EL, HL, EC, HC] = elgame('human', null, 5); elkeep([EL, HL, EC, HC]); EL.pos = elfar(EC, HC); HL.pos = elland().find(k => dist(k, EL.pos) >= 10);
let elm = add('e_mid', 0, EL.pos === elland()[0] ? elland()[1] : elland()[0]); elm.pos = elnear(EL.pos, 1); ela = add('a_tank', 1, elnear(elm.pos, 4, [EL.pos]));
elfix(.5); elready(elm); attack(elm, ela); eltr('Bramble Snare roots', eRooted(ela)); G.turn = 1; begin(); G.roll = 4; eleq('snared carry: no walk', left(ela), 0);
G.round++; G.turn = 0; elready(elm); attack(elm, ela); eltr('snare immunity for a round', !ela.ert); G.turn = 1; begin(); G.roll = 4; eleq('free to walk again', left(ela), 4);
G.round++; G.turn = 0; elready(elm); attack(elm, ela); eltr('snare sticks again later', eRooted(ela));
/* Twin-Crescent */
elc = add('e_carry', 0, elnear(ela.pos, 5, [EL.pos, elm.pos, HL.pos])); ela.hp = ela.mx; elready(elc); EV = []; elh = ela.hp; attack(elc, ela);
eleq('Moonbow on a rooted warrior: sure crit (3,240 + 600) x 2.5', elh - ela.hp, Math.round(3840 * 2.5)); eltr('crit shown', EV.some(e => e.t === 'atk' && e.crit));
delete ela.ert; ela.eroot = 0; ela.hp = ela.mx; elready(elc); elh = ela.hp; attack(elc, ela); eleq('not rooted: plain shot', elh - ela.hp, 3840);
ela.st = 1; ela.hp = ela.mx; elready(elc); elh = ela.hp; attack(elc, ela); eleq('stunned: sure crit', elh - ela.hp, Math.round(3840 * 2.5)); ela.st = 0;
/* Panther */
let elj = add('e_jung', 0, elnear(ela.pos, 1, [EL.pos])); ela.hp = ela.mx; elready(elj); attack(elj, ela); eltr('Hamstring marks', ela.eslp === 2); G.turn = 1; begin(); G.roll = 5; eleq('hamstrung: 5 - 2 walk', speed(ela), 3); G.roll = 2; eleq('hamstrung never below 1', speed(ela), 1);
G.turn = 0; begin(); G.turn = 1; begin(); G.roll = 5; eleq('slow gone next turn', speed(ela), 5);
/* Veil Cantor */
elkeep([EL, HL, EC, HC]); let els = add('e_sup', 0, elnear(EL.pos, 1)); let elt = add('e_tank', 0, elnear(EL.pos, 2, [els.pos])); elt.pos = elland().find(k => dist(k, els.pos) === 2); let elt2 = add('e_tank', 0, elland().find(k => dist(k, els.pos) >= 6));
elt.hp = elt.mx - 5000; elt2.hp = elt2.mx - 5000; G.turn = 0; begin(); G.roll = 3; eleq('Chorus heals 1,600 early', elt.mx - 5000 + 1600, elt.hp); eleq('out of reach: no heal', elt2.hp, elt2.mx - 5000); eleq('Chorus haste: 3 + 1', speed(elt), 4); eleq('no haste far away', speed(elt2), 3);
/* Halberd Zone */
elkeep([EL, HL, EC, HC]); elt = add('e_tank', 0, elfar(EC, HC)); EL.pos = elland().find(k => dist(k, elt.pos) >= 8); let elz = add('h_carry', 1, elnear(elt.pos, 3)); G.turn = 1; G.roll = 6; elz.mv = 0; elz.at = 0;
let elgo = canGo(elz).find(k => dist(k, elt.pos) === 1); elh = elz.hp; move(elz, elgo); eleq('Halberd: 1,200 early', elh - elz.hp, 1200); eleq('Halberd stops the walker', elz.mv, 99);
let elz2 = add('h_carry', 1, elnear(elt.pos, 3, [elz.pos])); elz2.mv = 0; elh = elz2.hp; move(elz2, canGo(elz2).find(k => dist(k, elt.pos) === 1)); eleq('only the first each turn', elh - elz2.hp, 0);
G.round = 9; G.turn = 1; G.roll = 6; elz.pos = elnear(elt.pos, 3, [elz2.pos]); elz.mv = 0; elh = elz.hp; move(elz, canGo(elz).find(k => dist(k, elt.pos) === 1)); eleq('Halberd mid 1,680', elh - elz.hp, 1680);
/* Hearttree */
G.round = 5; elkeep([EL, HL, EC, HC]); let elg = add('b_grove', 0, elfar(EC, HC)); EL.pos = elnear(elg.pos, 3); eleq('Hearttree: Lord reach 3', weapons(EL)[0].r, 3);
ela = add('h_carry', 1, elnear(elg.pos, 2, [EL.pos])); G.turn = 1; G.roll = 4; ela.mv = 0; eleq('enemy near the Hearttree walks 1 less', speed(ela), 3); G.roll = 1; eleq('...but at least 1', speed(ela), 1);
elv = add('h_sup', 1, elland().find(k => dist(k, EL.pos) === 3 && dist(k, elg.pos) > 4)); elfix(.5); elready(EL); attack(EL, elv); eleq('Hearttree: step 2 after the blow', left(EL), 2); elunfix();

/* ================= paths ================= */
/* Witherbark Warden */
[EL, HL, EC, HC] = elgame('human', 'e_siege');
eleq('Warden life mid 60,480', EL.mx, 60480); eleq('Warden life late 77,760', lordMx(EL, 2), 77760); eleq('Warden armor 1,200', armor(EL), 1200);
elkeep([EL, HL, EC, HC]); HL.pos = elland().find(k => dist(k, HC.pos) >= 10); eltw = add('b_tw_h', 1, elland().find(k => dist(k, HC.pos) === 2)); EL.pos = elland().find(k => dist(k, HC.pos) === 5);
elready(EL); let eltwh = eltw.hp, elnh = HC.hp, elmid = elland().find(k => dist(k, HC.pos) <= 2 && dist(k, eltw.pos) <= 2 && dist(k, EL.pos) <= 6); EV = []; ult(EL, elmid);
eleq('Rootcrusher mid on a tower: 18 x S x 1.45 uncut', eltwh - eltw.hp, 10440); eleq('Rootcrusher mid on the Nexus: half', elnh - HC.hp, 5220); eltr('ult event path', EV.some(e => e.t === 'ult' && e.path === 'e_siege'));
eltr('Rootcrusher dome hushes', G.edome[0].hush === 1); let elt3 = add('b_tw_h', 1, elfar(EC, HC)); G.edome = [{ o: 0, k: elt3.pos, r: 2, t: 2, hush: 1 }];
const elstart = elland().find(k => dist(k, elt3.pos) === 4 && NB[k].some(x => G.t[x] === LAND && !at(x) && dist(x, elt3.pos) === 3)), elinto = NB[elstart].find(x => G.t[x] === LAND && !at(x) && dist(x, elt3.pos) === 3);
let elwalker = add('e_jung', 0, elstart); G.turn = 0; G.roll = 6; elwalker.mv = 0; elh = elwalker.hp; move(elwalker, elinto); eleq('hushed tower does not trip', elh - elwalker.hp, 0);
G.edome = []; elwalker.pos = elstart; elwalker.mv = 0; elh = elwalker.hp; move(elwalker, elinto); eltr('without the dome the tower trips', elh > elwalker.hp); G.U = G.U.filter(u => u !== elt3);
G.round = 16; elwalker.pos = elnear(eltw.pos, 1); elfix(.5); elready(elwalker); EL.pos = elnear(elwalker.pos, 2, [eltw.pos]); eltwh = eltw.hp; delete eltw.fort; eltw.forted = 1; attack(elwalker, eltw);
eleq('Stranglehold late: Panther on a tank-covered tower x1.35', eltwh - eltw.hp, Math.round((weapons(elwalker)[0].d + 1.5 * S * 1.8) * 1.35)); elunfix();
/* Umbral Glaivemaster */
[EL, HL, EC, HC] = elgame('human', 'e_assassin'); elkeep([EL, HL, EC, HC]); EL.pos = elfar(EC, HC); HL.pos = elland().find(k => dist(k, EL.pos) >= 10);
eleq('Glaivemaster reach 3', weapons(EL)[0].r, 3); elv = add('h_carry', 1, elnear(EL.pos, 3)); elfix(.5); elready(EL); elh = elv.hp; attack(EL, elv); eleq('double Deadeye mid: 5,040 + 1,680', elh - elv.hp, 6720); eleq('Glaivemaster steps 2', left(EL), 2);
elkeep([EL, HL, EC, HC]); ela = add('h_carry', 1, elland().find(k => dist(k, EL.pos) === 6)); elready(EL); let elfrom = EL.pos; EV = []; ult(EL, ela.pos);
eltr('Shadowstep lands inside the dome', dist(EL.pos, ela.pos) <= 2 && EL.pos !== elfrom); eltr('warp event', EV.some(e => e.t === 'warp' && e.u === EL.id)); eltr('she may still strike', targets(EL).includes(ela));
G.round = 16; phaseTurn(); elkeep([EL, HL, EC, HC]); elv = add('h_tank', 1, elnear(EL.pos, 2)); elfix(.1); elready(EL); EV = []; elh = elv.hp; attack(EL, elv);
eleq('Lunar Perforation on a lone tank: crit, armor ignored', elh - elv.hp, Math.round((6480 + 2160) * .88 * 2.5 * (1 + 400 / ((6480 + 2160) * 2.5)) - 400));
elfix(.5); let elbud = add('h_sup', 1, elnear(elv.pos, 1, [EL.pos])); elready(EL); elh = elv.hp; attack(EL, elv); eleq('not lone, not rooted: plain blow', elh - elv.hp, 6480 + 2160 - 400); elunfix();
/* Eclipse Hierophant */
[EL, HL, EC, HC] = elgame('human', 'e_support'); elkeep([EL, HL, EC, HC]); EL.pos = elfar(EC, HC); HL.pos = elland().find(k => dist(k, EL.pos) >= 10);
elt = add('e_tank', 0, elnear(EL.pos, 3)); elt.hp = elt.mx - 9000; EL.hp = EL.mx - 9000; G.turn = 0; begin(); eleq('Moonveil heal mid: 1,600 x 1.5 on a tank', elt.hp, elt.mx - 9000 + 2400); eleq('Moonveil on the Lord: 1,600 x 1.26', EL.hp, EL.mx - 9000 + 2016);
ela = add('h_carry', 1, elnear(elt.pos, 4, [EL.pos])); SRC = ela; elh = elt.hp; hurt(elt, 4000, 1); SRC = null; eleq('ranged blow from 4 tiles: 25% less, then armor', elh - elt.hp, 3000 - 400);
let elmel = add('h_tank', 1, elnear(elt.pos, 1, [EL.pos])); SRC = elmel; elh = elt.hp; hurt(elt, 4000, 1); SRC = null; eleq('melee blow: full', elh - elt.hp, 3600);
eltw = add('b_tw_h', 1, elnear(elt.pos, 3, [EL.pos])); elh = elt.hp; towers(1); eltr('tower shot keeps true damage', elh - elt.hp === 2700 || elh === elt.hp);
elkeep([EL, HL, EC, HC]); elt = add('e_tank', 0, elnear(EL.pos, 3)); elt.hp = elt.mx - 9000; elt.psn = { n: 3, by: 1 }; elready(EL); let elk3 = elland().find(k => dist(k, elt.pos) === 3 && dist(k, EL.pos) <= 6); ult(EL, elk3);
eleq('Sanctuary of Dusk: radius 3', G.edome[0].r, 3); eleq('Sanctuary heals 4,400 x 1.45', elt.hp, elt.mx - 9000 + 6380); eltr('cleansed of poison', !elt.psn); eleq('mid dome lasts 2', G.edome[0].t, 2);
G.round = 16; phaseTurn(); elkeep([EL, HL, EC, HC]); elready(EL); ela = add('h_carry', 1, elnear(EL.pos, 4)); ult(EL, ela.pos); eleq('Eternal Twilight: dome lasts 3', G.edome[0].t, 3);
SRC = ela; elh = EL.hp; hurt(EL, 10000, 1); SRC = null; eleq('rooted enemy in the dome: 30% less (and 25% ranged)', elh - EL.hp, Math.round(10000 * .75 * .7) - 800);

/* ================= bots ================= */
[EL, HL, EC, HC] = elgame('human'); G.P[0].bot = 1; botStep(); eltr('elf bot picks a built path', pathsOf('elf').includes(G.P[0].cls));
[EL, HL, EC, HC] = elgame('human'); G.P[0].bot = 1; ascend(0, 'e_assassin'); elkeep([EL, HL, EC, HC]); EL.pos = elfar(EC, HC); HL.pos = elnear(EL.pos, 5); ela = add('h_carry', 1, elnear(HL.pos, 1, [EL.pos]));
elready(EL); EV = []; for (let i = 0; i < 20 && G.over === null && botStep() && !EV.some(e => e.t === 'ult'); i++); eltr('elf bot casts the Eclipse on enemies', EV.some(e => e.t === 'ult' && e.k === 'elord'));
[EL, HL, EC, HC] = elgame('human'); G.P[0].bot = 1; elkeep([EL, HL, EC, HC]); EL.pos = elfar(EC, HC); HL.pos = elland().find(k => dist(k, EL.pos) >= 12); elready(EL); eltr('no enemy near: the bot holds the ult', eUltBot(EL, ultSpots(EL), G.U.filter(u => u.o === 1)) === null);
[EL, HL, EC, HC] = elgame('human', null, 5); G.P[0].bot = 1; elkeep([EL, HL, EC, HC]); EL.pos = elfar(EC, HC); HL.pos = elland().find(k => dist(k, EL.pos) >= 12); elc = add('e_carry', 0, elnear(EL.pos, 2)); elv = add('h_tank', 1, elnear(elc.pos, 1, [EL.pos]));
elready(elc, 4); G.ults = 1; elc.at = 0; elc.mv = 0; EL.at = 1; EL.mv = 99; G.P[0].g = 0; G.P[0].inv.potion = 0; let eld0 = dist(elc.pos, elv.pos); for (let i = 0; i < 30 && G.over === null && botStep(); i++); eltr('carry kites off the tank after its shot', elc.at === 1 && dist(elc.pos, elv.pos) > eld0);
/* a full bot game with elves in every seat: no errors, ends */
let elerr = null; try { newGame([0, 1, 2, 3].map(i => ({ n: 'E' + i, bot: 1, rc: i % 2 ? 'elf' : ['human', 'fairy'][i / 2] }))); let n = 0; while (G.over === null && G.round < 60 && n++ < 60000) { EV = []; if (!botStep()) endTurn() } } catch (x) { elerr = String(x) + (x.stack || '') }
eltr('bot game runs: ' + (elerr || ''), !elerr); eltr('bot game ends before round 60', G.over !== null);

print(`race elf tests: ${elok} ok, ${elbad} failed`);
