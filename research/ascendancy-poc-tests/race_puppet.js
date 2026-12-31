/* Threadbound (puppet) race and its 3 Lord paths. Run: jsc core.js research/ascendancy-poc-tests/race_puppet.js */
var module = undefined;
var ptok = 0, ptbad = 0; const pteq = (n, a, b) => { if (Math.abs(a - b) < 1e-6) ptok++; else { ptbad++; print('FAIL ' + n + ': got ' + a + ' want ' + b) } };
const pttr = (n, c) => pteq(n, c ? 1 : 0, 1);
const PTRND = Math.random, ptfix = v => { Math.random = () => v }, ptunfix = () => { Math.random = PTRND };
const ptland = () => G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k));
const ptkeep = keep => { G.U = G.U.filter(u => keep.includes(u)) };
const ptnear = (p, d) => ptland().find(k => dist(k, p) === d);
const ptfar = (p, d = 10) => ptland().find(k => dist(k, p) >= d);
const ptready = (l, roll = 6) => { G.turn = l.o; G.roll = roll; G.dice = [roll]; G.ults = 0; G.xult = 0; l.at = 0; l.mv = 0 };
const ptgame = (b, id, round = 8) => { newGame([{ n: 'P', rc: 'puppet' }, { n: 'B', rc: b || 'human' }]); G.round = 8; G.turn = 0; phaseTurn(); if (id) ascend(0, id); if (round !== 8) { G.round = round; phaseTurn() } return [lordOf(0), lordOf(1)] };
const ptphase = r => { G.round = r; phaseTurn() };
let ptL, ptE, pth, ptu, ptv, ptw;

/* ================= tables ================= */
pttr('race listed', RACE.puppet && SKIN.puppet === 'plord' && ULTK.puppet === 'plord' && ULT.plord);
pteq('Iron-Joint Doll life 25,600', KIND.p_tank.hp, 25600); pteq('Iron-Joint Doll armor 400', KIND.p_tank.arm, 400);
pteq('Needle-Dancer base 3,200', KIND.p_carry.d, 3200); pteq('Stage life 32,000', KIND.b_stage.hp, 32000); pteq('Pendulum tower 1,800', KIND.b_tw_p.d, 1800);
pttr('every unit kind has rc puppet', ['p_sup', 'p_mid', 'p_carry', 'p_tank', 'p_jung', 'b_stage', 'b_tw_p'].every(k => KIND[k].rc === 'puppet'));
pttr('3 paths: Siege, Assassin, Support', pathsOf('puppet').join() === 'p_marshal,p_razor,p_loom');

/* ================= Lord ================= */
[ptL, ptE] = ptgame('human', null, 3); G.round = 3;
pteq('Lord life early 36,000', lordMx(ptL, 0), 36000); pteq('mid 50,400', lordMx(ptL, 1), 50400); pteq('late 64,800', lordMx(ptL, 2), 64800);
G.turn = 0; G.roll = 3; pteq('Lord reach 3', weapons(ptL)[0].r, 3); pteq('Lord hit early 4,000 (roll 3)', weapons(ptL)[0].d, 4000); pteq('enemy Lord reach stays 1', weapons(ptE)[0].r, 1);

/* ================= Loaded Fate ================= */
[ptL, ptE] = ptgame('human', null, 3); G.round = 3; G.turn = 0; G.roll = 0; ptfix(0); roll(); pteq('first die 1 becomes 3', G.roll, 3); pttr('Loaded Fate float', EV.some(e => e.t === 'stun' && e.s === 'Loaded Fate'));
G.P[0].inv.die = 1; reroll(); pteq('second die not floored (1)', G.dice[1], 1); ptunfix();
G.turn = 1; G.roll = 0; ptfix(0); roll(); pteq('other races keep the 1', G.roll, 1); ptunfix();
G.turn = 0; G.roll = 0; ptfix(.99); roll(); pteq('a 6 stays 6', G.roll, 6); ptunfix();
/* flat bonus on 6+ */
const ptm = add('p_mid', 0, ptnear(ptL.pos, 2)); G.turn = 0;
G.roll = 5; pteq('Seamstress early, total 5: 2,400', weapons(ptm)[0].d, 2400);
G.roll = 6; pteq('total 6: 2,400 + 600', weapons(ptm)[0].d, 3000); pteq('Lord total 6: 4,000 + 600', weapons(ptL)[0].d, 4600);
G.turn = 1; pteq('no bonus on another seat\'s turn', weapons(ptm)[0].d, 2400); G.turn = 0;
ptphase(8); G.roll = 6; pteq('mid: 3,360 + 840', weapons(ptm)[0].d, 4200); ptphase(16); G.roll = 6; pteq('late: 4,320 + 1,080', weapons(ptm)[0].d, 5400);
add('b_stage', 0, ptnear(built(0, 'b_core')[0].pos, 2)); pteq('late with Stage: 4,320 + 1,800', weapons(ptm)[0].d, 6120);
G.round = 3; G.roll = 6; pteq('early with Stage: 1,000 (life stays late, d reads round)', weapons(ptm)[0].d - 2400, 1000);
/* Six-String Fan */
[ptL, ptE] = ptgame('human', null, 3); G.round = 3; G.turn = 0; const ptc = add('p_carry', 0, ptnear(ptL.pos, 2));
G.roll = 3; pteq('Needle-Dancer early roll 3: 2,880 + 600', weapons(ptc)[0].d, 3480);
G.roll = 9; pteq('roll 9: 2,880 + 1,800 + 600', weapons(ptc)[0].d, 5280); G.roll = 14; pteq('roll 14 capped at 9 pips', weapons(ptc)[0].d, 5280);
ptphase(16); G.roll = 9; pteq('late roll 9: 6,400 + 3,240 + 1,080', weapons(ptc)[0].d, 10720);
/* Even-Roll Snip */
[ptL, ptE] = ptgame('human', null, 3); G.round = 3; ptkeep([ptL, ptE]); const ptj = add('p_jung', 0, ptfar(ptL.pos, 6)); ptv = add('h_mid', 1, ptnear(ptj.pos, 1));
ptfix(.5); G.turn = 0; G.roll = 4; ptj.at = 0; pth = ptv.hp; attack(ptj, ptv); pteq('Shears on even roll 4: 1,760 x 1.2 melee x 1.5', pth - ptv.hp, 3168);
G.roll = 3; ptj.at = 0; pth = ptv.hp; attack(ptj, ptv); pteq('Shears on odd roll 3: 1,760 x 1.2 melee', pth - ptv.hp, 2112); ptunfix();

/* ================= Thread Tether ================= */
[ptL, ptE] = ptgame('human', null, 3); G.round = 3; ptkeep([ptL, ptE]); ptE.pos = ptfar(ptL.pos, 12);
ptm2 = add('p_mid', 0, ptfar(ptL.pos, 5)); ptv = add('h_tank', 1, ptnear(ptm2.pos, 3)); ptw = add('h_mid', 1, ptland().find(k => dist(k, ptv.pos) === 1 && dist(k, ptm2.pos) > 3));
ptfix(.5); G.turn = 0; G.roll = 3; ptm2.at = 0; let ptwh = ptw.hp; pth = ptv.hp; attack(ptm2, ptv);
pteq('Seamstress hits 2,400 - 400 armor', pth - ptv.hp, 2000); pteq('tied partner takes 40% of 2,400', ptwh - ptw.hp, 960); pttr('both tethered', ptv.tie && ptw.tie && ptv.tie.w === ptw.id);
ptwh = ptw.hp; pth = ptv.hp; hurt(ptw, 5000, 0); pteq('a hit on the partner shares 40% back (2,000 - 400 armor)', pth - ptv.hp, 1600);
ptwh = ptw.hp; hurt(ptv, 5000, 1 === 1 ? 0 : 0); pteq('share does not bounce back again', ptwh - ptw.hp, 2000);
ptwh = ptw.hp; G.turn = 1; hurt(ptv, 5000, 1); pteq('own side never triggers it', ptwh - ptw.hp, 0);
G.round = 4; G.turn = 0; ptwh = ptw.hp; hurt(ptv, 5000, 0); pteq('expired at the Seamstress\'s next turn', ptwh - ptw.hp, 0); ptunfix();

/* ================= Martyr Strings and Rescue Strings ================= */
[ptL, ptE] = ptgame('human', null, 3); G.round = 3; ptkeep([ptL, ptE]); ptE.pos = ptfar(ptL.pos, 12);
let ptt = add('p_tank', 0, ptnear(ptL.pos, 2)); pth = ptL.hp; let ptth = ptt.hp; G.turn = 1; hurt(ptL, 3000, 1);
pteq('Martyr: Lord takes 65% of 3,000 less 800 armor', pth - ptL.hp, 1150); pteq('Martyr: Doll takes 35% of 3,000 less 400 armor', ptth - ptt.hp, 650);
pth = ptL.hp; ptth = ptt.hp; hurt(ptL, 3000, -1, 0, 0, 'Curse'); pteq('not the Curse', ptth - ptt.hp, 0);
ptt.pos = ptnear(ptL.pos, 3); ptth = ptt.hp; hurt(ptL, 3000, 1); pteq('Doll 3 tiles away does nothing', ptth - ptt.hp, 0);
const ptc2 = add('p_carry', 0, ptfar(ptL.pos, 6)); ptt.pos = ptnear(ptc2.pos, 1); ptth = ptt.hp; hurt(ptc2, 2000, 1); pteq('Martyr guards a Needle-Dancer too', ptth - ptt.hp, 300);
/* Rescue */
[ptL, ptE] = ptgame('human', null, 3); G.round = 3; ptkeep([ptL, ptE]); ptE.pos = ptfar(ptL.pos, 12); G.turn = 1;
let pts = add('p_sup', 0, ptnear(ptL.pos, 3)); const ptLp = ptL.pos, ptsp = pts.pos; pth = ptL.hp; let ptsh = pts.hp;
hurt(ptL, 6000, 1); pteq('Rescue: Lord takes nothing', pth - ptL.hp, 0); pttr('swapped tiles', ptL.pos === ptsp && pts.pos === ptLp); pteq('Swapper: 6,000 behind a 2,400 shield', ptsh - pts.hp, 3600);
pth = ptL.hp; hurt(ptL, 6000, 1); pteq('once a round', pth - ptL.hp, 5200);
G.round = 4; pts.sh = 0; pth = ptL.hp; hurt(ptL, 3000, 1); pteq('a blow of 3,200 or less is not rescued', pth - ptL.hp, 2200);
pth = ptL.hp; const ptsx = add('b_tw_h', 1, ptnear(ptL.pos, 3)); shot(ptsx, ptL); pteq('tower shots (true damage) are not rescued', pth - ptL.hp, 1800); ptkeep([ptL, ptE, pts]);

/* ================= Crimson Puppet Stage ================= */
[ptL, ptE] = ptgame('human', null, 3); G.round = 5; const ptst = add('b_stage', 0, ptnear(built(0, 'b_core')[0].pos, 2)); G.P[0].inv.die = 0; G.turn = 0;
shrines(0); pteq('no die the turn it is first seen', G.P[0].inv.die, 0); G.round = 6; shrines(0); pteq('none at round 6', G.P[0].inv.die, 0);
G.round = 7; shrines(0); pteq('a die at round 7 (3 rounds after)', G.P[0].inv.die, 1); G.round = 8; shrines(0); pteq('not at 8', G.P[0].inv.die, 1); G.round = 10; shrines(0); pteq('again at 10', G.P[0].inv.die, 2);
G.P[0].dice = 13; G.round = 13; shrines(0); pteq('kept within the 15 a game', G.P[0].inv.die, 2);

/* ================= Crimson Marionette Theater ================= */
[ptL, ptE] = ptgame('human', null, 3); G.round = 3; ptkeep([ptL, ptE]); ptE.pos = ptfar(ptL.pos, 12);
ptv = add('h_tank', 1, ptnear(ptL.pos, 5)); ptw = add('h_mid', 1, ptnear(ptv.pos, 1)); let ptx = add('h_carry', 1, ptland().find(k => dist(k, ptv.pos) === 2 && dist(k, ptw.pos) >= 2)); let pty = add('h_tank', 1, ptland().find(k => dist(k, ptv.pos) === 2 && dist(k, ptx.pos) >= 2 && dist(k, ptw.pos) >= 2));
ptready(ptL); const ptS = ultSpots(ptL); pttr('spots: enemies within 5', ptS.includes(ptv.pos) && !ptS.includes(ptE.pos)); { const b = add('b_tw_h', 1, ptnear(ptL.pos, 4)); pttr('spots: no structures', !ultSpots(ptL).includes(b.pos)); G.U.splice(G.U.indexOf(b), 1) }
const ptfar6 = add('h_sup', 1, ptland().find(k => dist(k, ptL.pos) === 6)); pttr('6 tiles is out of reach', !ultSpots(ptL).includes(ptfar6.pos)); ptkeep([ptL, ptE, ptv, ptw, ptx, pty]);
EV = []; const pth3 = [ptv, ptw, ptx, pty].map(u => u.hp); ptfix(.5); ult(ptL, ptv.pos); ptunfix();
const ptU = EV.find(e => e.t === 'ult'); pteq('3 threaded', ptU.hits.length, 3); pttr('nearest threaded first', ptU.hits[0][0] === ptv.id && ptU.hits[1][0] === ptw.id);
pttr('Puppet Strike events', EV.filter(e => e.t === 'atk' && e.puppet).length >= 1);
pteq('Theater early on the Champion: 5,200 - 400 + strike from neighbour', pth3[0] - ptv.hp > 4800 - 1, 1);
const ptTH = EV.filter(e => e.t === 'hurt' && e.lbl === 'Threaded').map(e => e.d); pteq('Threaded early: 5,200 (no armor) on the Chaplain', ptTH[1], 5200);
pttr('the 4th enemy is untouched by threads', !ptU.hits.some(h => h[0] === pty.id));
/* strike credit and strangle numbers by phase */
for (const [r, d, sd] of [[3, 5200, 2000], [8, 7540, 2900], [16, 9880, 3800]]) {
  [ptL, ptE] = ptgame('human', null, r); ptkeep([ptL, ptE]); ptE.pos = ptfar(ptL.pos, 12); ptv = add('h_tank', 1, ptnear(ptL.pos, 4)); ptv.hp = ptv.mx = 99000;
  ptready(ptL); EV = []; pth = ptv.hp; ult(ptL, ptv.pos); const L1 = EV.filter(e => e.t === 'hurt' && e.u === ptv.id).map(e => e.d);
  pteq(`round ${r}: Theater ${d}`, L1[0], d - 400); pteq(`round ${r}: lone target strangled ${sd}`, L1[1], sd - 400); pttr(`round ${r}: Strangled float`, EV.some(e => e.t === 'stun' && e.s === 'Strangled'));
}
[ptL, ptE] = ptgame('human', null, 8); ptkeep([ptL, ptE]); ptE.pos = ptfar(ptL.pos, 12); ptv = add('h_carry', 1, ptnear(ptL.pos, 4)); ptv.hp = ptv.mx = 90000; ptw = add('h_mid', 1, ptnear(ptv.pos, 6)); ptw.pos = ptland().find(k => dist(k, ptv.pos) === 5 && dist(k, ptL.pos) > 5);
ptw.hp = 100; G.P[0].kills = 0; const ptg0 = G.P[0].g; ptready(ptL); EV = []; ptfix(.5); ult(ptL, ptv.pos); ptunfix();
pttr('Longbowman shoots its own Chaplain 5 tiles away', !G.U.includes(ptw)); pteq('the kill is the Threadbound\'s', G.P[0].kills, 1); pteq('and the gold', G.P[0].g - ptg0, KIND.h_mid.p);
const ptA = EV.find(e => e.t === 'atk' && e.puppet); pttr('strike event from the threaded unit to its ally', ptA && ptA.u === ptv.id && ptA.v === ptw.id);
/* bot picks the 3-thread cluster */
[ptL, ptE] = ptgame('human', null, 8); ptkeep([ptL, ptE]); ptE.pos = ptfar(ptL.pos, 12); ptv = add('h_mid', 1, ptnear(ptL.pos, 5)); ptw = add('h_mid', 1, ptnear(ptv.pos, 1)); ptx = add('h_tank', 1, ptland().find(k => dist(k, ptL.pos) <= 5 && dist(k, ptv.pos) >= 4));
ptready(ptL); pttr('bot aims at the pair, not the lone tank', at(pBotUlt(ptL, ultSpots(ptL))).k === 'h_mid');

/* ================= Iron-String Marshal ================= */
[ptL, ptE] = ptgame('human', 'p_marshal'); const ptnx = built(1, 'b_core')[0]; pteq('Marshal life mid 40,000 x 1.26 x 1.2', ptL.mx, 60480); pteq('late 77,760', lordMx(ptL, 2), 77760);
ptkeep([ptL, ptE]); ptE.pos = ptfar(ptL.pos, 12); ptt = add('p_tank', 0, ptnear(ptL.pos, 3)); G.turn = 1; ptth = ptt.hp; hurt(ptL, 4000, 1); pteq('Marshal: Doll guards from 3 tiles', ptth - ptt.hp, 4000 * .35 - 400);
const pttw = add('b_tw_h', 1, ptnear(ptL.pos, 4)), ptvic = add('h_tank', 1, ptnear(pttw.pos, 1)); ptready(ptL); pttr('tower within 5 is a target', ultSpots(ptL).includes(pttw.pos));
EV = []; let pttwh = pttw.hp, ptvh = ptvic.hp; ult(ptL, pttw.pos);
pteq('Hijacked Turret mid on tower: 7,600 x 1.45 uncut', pttwh - pttw.hp, 11020); pteq('the tower shoots its owner\'s Champion, true 2,700', ptvh - ptvic.hp, 2700);
pttr('ult event carries the path', EV.some(e => e.t === 'ult' && e.path === 'p_marshal')); pttr('hijacked shot event', EV.some(e => e.t === 'atk' && e.u === pttw.id && e.v === ptvic.id));
G.U.push(ptnx); ptnx.pos = ptnear(ptL.pos, 3) ?? ptnx.pos; ptready(ptL); pttr('never a Nexus', !ultSpots(ptL).includes(ptnx.pos)); G.U.splice(G.U.indexOf(ptnx), 1);
ptphase(16); ptkeep([ptL, ptE, pttw]); const ptpm = add('p_mid', 0, ptnear(pttw.pos, 3)); pttw.forted = 1; ptfix(.5); G.turn = 0; G.roll = 6; ptpm.at = 0; pttwh = pttw.hp; attack(ptpm, pttw);
pteq('Colossal Strings late, total 6: (4,320 + 1,080) x 1.4 (Seamstress inside its range)', pttwh - pttw.hp, Math.round(5400 * 1.4)); G.roll = 5; ptpm.at = 0; pttwh = pttw.hp; attack(ptpm, pttw); pteq('total 5: no bonus', pttwh - pttw.hp, 4320); ptunfix();
pttr('Marshal bot picks a tower when no warrior is near', (() => { ptkeep([ptL, ptE, pttw]); ptready(ptL); const k = clsHook(0, 'bot', ultSpots(ptL), []); return k === pttw.pos })());

/* ================= Red-String Assassin ================= */
[ptL, ptE] = ptgame('human', 'p_razor'); G.turn = 0; G.roll = 0; ptfix(.2); roll(); pteq('Razor Wire: first die 2 becomes 4', G.roll, 4); ptunfix();
ptkeep([ptL, ptE]); ptE.pos = ptnear(ptL.pos, 2); ptE.hp = ptE.mx = 900000; let ptcr = 0; for (let i = 0; i < 4000; i++) { G.roll = 3; ptL.at = 0; ptE.hp = ptE.mx; EV = []; attack(ptL, ptE); const ea = EV.find(e => e.t === "atk") || {}; if (ea.crit) ptcr++ } pttr('Lord crit near 30% (got ' + ptcr / 40 + '%)', ptcr > 1080 && ptcr < 1320);
[ptL, ptE] = ptgame('human', 'p_razor'); ptkeep([ptL, ptE]); ptE.pos = ptfar(ptL.pos, 12); ptv = add('h_tank', 1, ptnear(ptL.pos, 5)); ptv.hp = ptv.mx = 90000; ptw = add('h_mid', 1, ptnear(ptL.pos, 3)); ptw.pos = ptland().find(k => dist(k, ptL.pos) === 4 && dist(k, ptv.pos) === 1) ?? ptw.pos;
const ptfrom = ptv.pos; ptready(ptL); EV = []; pth = ptv.hp; ptwh = ptw.hp; ptfix(.5); ult(ptL, ptv.pos); ptunfix();
pteq('Severed Cord mid: 7,200 x 1.45 - 400', EV.find(e => e.t === 'hurt' && e.u === ptv.id).d, 10440 - 400); pttr('only one threaded', EV.find(e => e.t === 'ult').hits.length === 1);
{ const g = dist(ptfrom, ptL.pos) - dist(ptv.pos, ptL.pos); pttr('dragged 1-2 tiles closer (' + g + ')', g >= 1 && g <= 2) } pttr('drag is a pull move', EV.some(e => e.t === 'move' && e.u === ptv.id && e.pull));
[ptL, ptE] = ptgame('human', 'p_razor', 16); ptkeep([ptL, ptE]); ptE.pos = ptfar(ptL.pos, 12); const pdice0 = G.P[0].dice || 0; G.round = 15; G.round = 16; ascRound(); pteq('Encore: 5 more dice allowed', diceLeft(G.P[0]), DICE_GAME + 5 - pdice0 - G.P[0].inv.die);
ptL.hp = ptL.mx - 10000; pth = ptL.hp; G.turn = 0; G.roll = 0; ptfix(.99); roll(); ptunfix(); pteq('natural 6 heals 2,400', ptL.hp - pth, 2400);
G.P[0].inv.die = 3; pth = ptL.hp; ptfix(.99); reroll(); reroll(); ptunfix(); pteq('path heal cap 4,000 a round', ptL.hp - pth, 1600);
[ptL, ptE] = ptgame('human', 'p_razor', 10); ptfix(.99); G.turn = 0; G.roll = 0; ptL.hp -= 9000; pth = ptL.hp; roll(); ptunfix(); pteq('no heal before round 16', ptL.hp - pth, 0);

/* ================= Loom Weaver ================= */
[ptL, ptE] = ptgame('human', 'p_loom'); ptkeep([ptL, ptE]); ptE.pos = ptfar(ptL.pos, 12); const ptlw = add('p_tank', 0, ptnear(ptL.pos, 3)), ptlf = add('p_tank', 0, ptnear(ptL.pos, 5)); ptlw.hp -= 9000; ptlf.hp -= 9000; ptL.hp -= 9000;
pth = ptlw.hp; const ptfh = ptlf.hp, ptLh = ptL.hp; auras(0); pteq('Lucky Thread heals 1,600 x 1.5 (tank mid)', ptlw.hp - pth, 2400); pteq('not 5 tiles away', ptlf.hp - ptfh, 0); pteq('not the Lord', ptL.hp - ptLh, 0);
const ptcrit = add('h_carry', 1, ptnear(ptlw.pos, 1)); G.turn = 1; G.roll = 3; ptfix(.01); ptcrit.at = 0; pth = ptlw.hp; EV = []; attack(ptcrit, ptlw); ptunfix();
pteq('a crit near the Loom Lord lands as a normal hit (4,000 x 1.45 x 0.853 - 400)', pth - ptlw.hp, Math.round(4000 * 1.45 * .853) - 400); pttr('crit flag cleared for the VFX', !EV.find(e => e.t === 'atk').crit);
ptlf.pos = ptland().find(k => dist(k, ptL.pos) >= 5 && dist(k, ptcrit.pos) <= 6); ptfix(.01); ptcrit.at = 0; pth = ptlf.hp; attack(ptcrit, ptlf); ptunfix(); pteq('far from the Lord crits stay', pth - ptlf.hp, Math.round(4000 * 1.45 * .853 * 2.5) - 400);
/* Encore Command */
[ptL, ptE] = ptgame('human', 'p_loom'); ptkeep([ptL, ptE]); ptE.pos = ptfar(ptL.pos, 12); const ptec = add('p_carry', 0, ptnear(ptL.pos, 2)), ptej = add('p_jung', 0, ptnear(ptL.pos, 1));
ptv = add('h_tank', 1, ptnear(ptL.pos, 5)); ptv.hp = ptv.mx = 90000; ptw = add('h_sup', 1, ptland().find(k => dist(k, ptec.pos) <= 4 && dist(k, ptv.pos) > 2 && dist(k, ptL.pos) > 1));
ptec.at = 1; ptec.mv = 99; ptready(ptL); ptec.at = 1; ptec.mv = 99; EV = []; ult(ptL, ptv.pos);
pttr('Encore: the Needle-Dancer strikes', EV.some(e => e.t === 'atk' && e.u === ptec.id && !e.puppet)); pttr('Encore float', EV.some(e => e.t === 'stun' && e.s === 'Encore')); pteq('its own attack count is kept', ptec.at, 1); pteq('and its walk', ptec.mv, 99);
G.round = 16; ascRound(); pteq('Master of the Loom: 2 dice at round 16', G.P[0].inv.die, 2);
ptphase(16); G.turn = 0; G.roll = 0; G.P[0].inv.die = 3; ptfix(.99); roll(); reroll(); ptunfix(); pttr('total 12: warriors shielded 3,600', ptec.sh === 3600 && ptej.sh === 3600 && !ptL.sh);

/* ================= bots ================= */
{ const P = {}; for (let i = 0; i < 60; i++) { newGame([{ n: 'P', rc: 'puppet', bot: 1 }, { n: 'H', rc: 'human', bot: 1 }]); G.round = 8; const me = built(0, 'b_core')[0], eh = built(1, 'b_core')[0];
    for (let j = 0; j < i % 8; j++) { const k = ptland().find(x => dist(x, me.pos) === 2 + (j >> 2)); if (k !== undefined) add(['p_tank', 'p_mid', 'p_sup', 'p_carry'][j % 4], 0, k) }
    for (let j = 0; j < (i >> 3) % 4; j++) { const k = ptland().find(x => dist(x, eh.pos) === 2); if (k !== undefined) add('b_tw_h', 1, k) }
    for (let j = 0; j < (i % 3) * 3; j++) { const k = ptland().find(x => dist(x, eh.pos) === 4); if (k !== undefined) add('h_mid', 1, k) }
    const k = botPickCls(0); P[k] = (P[k] || 0) + 1 } pttr('bots pick all 3 paths over varied boards (' + JSON.stringify(P) + ')', Object.keys(P).length === 3) }
[ptL, ptE] = ptgame('human', null, 9); G.P[0].bot = 1; ptkeep([ptL, ptE, built(0, 'b_core')[0], built(1, 'b_core')[0]]); ptv = add('h_mid', 1, ptnear(ptL.pos, 4)); ascend(0, 'p_loom'); ptready(ptL); G.P[0].w = 99; G.P[0].wr = G.round; EV = []; botStep(); pttr('bot Lord casts the Theater', EV.some(e => e.t === 'ult' && e.k === 'plord'));
if (typeof PT_QUICK === 'undefined') { let err = null; try { for (let g = 0; g < 2; g++) { newGame([{ n: 'P', rc: 'puppet', bot: 1 }, { n: 'D', rc: 'demon', bot: 1 }, { n: 'Y', rc: 'fairy', bot: 1 }, { n: 'M', rc: 'dino', bot: 1 }]); let n = 0; while (G.over === null && G.round < 26 && n++ < 40000) { EV = []; if (!botStep()) endTurn() } } } catch (x) { err = x + ' ' + x.stack } pttr('2 bot games to round 26 without errors ' + (err || ''), !err) }

print(`race_puppet tests: ${ptok} ok, ${ptbad} failed`);
