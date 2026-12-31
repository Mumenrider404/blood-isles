var module = undefined;
/* Ashen Reapers (Patch 4.x new race): passive, ult numbers per phase, units, Belfry, the 3 paths and the bot.
   run: jsc core.js research/ascendancy-poc-tests/race_reaper.js  (names here start with rt to avoid core.js globals) */
var rtok = 0, rtbad = 0; const rteq = (n, a, b) => { if (Math.abs(a - b) < 1e-6) rtok++; else { rtbad++; print('FAIL ' + n + ': got ' + a + ' want ' + b) } };
const rttr = (n, c) => rteq(n, c ? 1 : 0, 1);
const RTRND = Math.random; const rtseq = a => { let i = 0; Math.random = () => a[Math.min(i++, a.length - 1)] }, rtun = () => { Math.random = RTRND };
const rtland = () => G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k));
const rtkeep = keep => { G.U = G.U.filter(u => keep.includes(u)) };
const rtspot = (from, d) => rtland().find(k => dist(k, from) === d && NB[k].every(m => G.t[m] === LAND));
const rtfar = from => rtland().sort((a, b) => dist(b, from) - dist(a, from))[0];
/* a 2-seat game: seat 0 Reapers (on `path` if given) at `round`, seat 1 `foe` */
function rtgame(round, path, foe) { newGame([{ n: 'A', rc: 'reaper' }, { n: 'B', rc: foe || 'human' }]); G.round = round; phaseTurn(); G.turn = 0; if (path) ascend(0, path); const L = lordOf(0), F = lordOf(1); rtkeep([L, F]); F.pos = rtfar(L.pos); return [L, F] }
const rtready = L => { G.roll = 6; G.dice = [6]; G.ults = 0; L.at = 0; L.mv = 0 };
/* a clear patch: Lord in the middle of free floor */
const rtopen = L => { L.pos = rtland().find(k => dist(k, MID) >= 5 && rtland().filter(x => dist(x, k) <= 3).length >= 36); const F = lordOf(1); if (F && G.U.includes(F)) F.pos = rtfar(L.pos) };
let rth, rtw, rtx, rty, rtz, rtL, rtF;

/* ================= data ================= */
rttr('race listed', RACE.reaper && SKIN.reaper === 'rlord' && ULTK.reaper === 'rlord' && ULT.rlord);
rteq('3 paths', pathsOf('reaper').length, 3); rttr('roles Siege, Assassin, Support', pathsOf('reaper').map(k => CLS[k].role).join() === 'Siege,Assassin,Support');
rttr('Shade not for sale', !KIND.r_shade.rc && !KIND.r_shade.p && KIND.r_shade.neu);
rteq('Warden life base 27,200', KIND.r_tank.hp, 27200); rteq('Arbiter base blow 3,200', KIND.r_carry.d, 3200); rteq('Belfry life 32,000', KIND.b_bell.hp, 32000); rteq('Obelisk life 26,000', KIND.b_tw_r.hp, 26000);

/* ================= Mortal Sentence: Withered ================= */
[rtL, rtF] = rtgame(5); rtw = add('h_tank', 1, rtspot(rtL.pos, 1)); rtready(rtL); rtseq([.5, .5]); attack(rtL, rtw); rtun();
rteq('plain Lord blow early 4,000 - 400', rtw.mx - rtw.hp, 3600); rttr('target Withered', rWithered(rtw));
rth = rtw.hp; rtw.hp += 2000; EV = []; ev('heal', { u: rtw.id, d: 2000 }); rteq('a heal on the Withered is halved', rtw.hp - rth, 1000); rttr('heal event shows half', EV[0].d === 1000 && EV[0].wth);
G.turn = 1; rttr('still Withered on the foe turn', rWithered(rtw)); G.round++; G.turn = 0; rttr('gone at the Reaper next turn', !rWithered(rtw));
rth = rtw.hp; rtw.hp += 2000; ev('heal', { u: rtw.id, d: 2000 }); rteq('full heal again', rtw.hp - rth, 2000);
/* fountain on a Withered Lord */
[rtL, rtF] = rtgame(5); { const c = add('b_core', 1, rtland().find(k => NB[k].filter(m => G.t[m] === LAND && !at(m)).length >= 5)); rtF.pos = NB[c.pos].find(m => G.t[m] === LAND && !at(m)); rtF.hp = rtF.mx - 5000; rtF.wth = { r: G.round + 1, t: 0 }; G.turn = 1; rth = rtF.hp; fountains(); rteq('fountain 800 halved on a Withered Lord', rtF.hp - rth, 400) }
/* towers of a Reaper seat do not wither; foes of other races do not either */
[rtL, rtF] = rtgame(5); rtw = add('h_tank', 1, rtspot(rtL.pos, 2)); { const b = add('b_tw_r', 0, rtspot(rtw.pos, 2)); shot(b, rtw); rttr('tower shot leaves no Withered', !rWithered(rtw)) }
/* ================= Mortal Sentence: the reap ================= */
[rtL, rtF] = rtgame(5); rtw = add('h_tank', 1, rtspot(rtL.pos, 1)); rtw.hp = 3600 + 1200; rtready(rtL); EV = []; rtseq([.5, .5]); attack(rtL, rtw); rtun();
rttr('left at 1,200: reaped', !G.U.includes(rtw)); rttr('Reaped label', EV.some(e => e.t === 'hurt' && e.lbl === 'Reaped' && e.crit === 'doom'));
rtw = add('h_tank', 1, rtspot(rtL.pos, 1)); rtw.hp = 3600 + 1201; rtready(rtL); rtseq([.5, .5]); attack(rtL, rtw); rtun(); rteq('left at 1,201: lives', rtw.hp, 1201);
[rtL, rtF] = rtgame(9); rteq('threshold mid 1,680', rCut(0), 1680); G.round = 16; rteq('threshold late 2,160', rCut(0), 2160);
[rtL, rtF] = rtgame(5); rtF.pos = rtspot(rtL.pos, 1); rtF.hp = 4000 + 1000; rtready(rtL); rtseq([.5, .5]); attack(rtL, rtF); rtun(); rttr('never reaps a Lord', G.U.includes(rtF) && rtF.hp === 1800);
/* a Human hitting a hurt warrior never reaps */
newGame([{ n: 'H', rc: 'human' }, { n: 'R', rc: 'reaper' }]); G.round = 5; G.turn = 0; { const H = lordOf(0), R0 = lordOf(1); rtkeep([H, R0]); R0.pos = rtfar(H.pos); const v = add('r_tank', 1, rtspot(H.pos, 1)); v.hp = 3600 + 500; rtready(H); rtseq([.5, .5]); attack(H, v); rtun(); rteq('only Reapers reap', v.hp, 500) }

/* ================= Death's Verdict ================= */
for (const [ph, r, b] of [[0, 5, 4400], [1, 9, 6380], [2, 16, 8360]]) {
  [rtL, rtF] = rtgame(r); rtopen(rtL); rtw = add('h_tank', 1, rtspot(rtL.pos, 3)); rtready(rtL); rttr('tile within 4 is legal ' + ph, ultSpots(rtL).includes(rtw.pos)); rtx = rtw.mx;
  ult(rtL, rtw.pos); rteq('Verdict on a full tank, phase ' + ph, rtx - rtw.hp, b - 400) }
[rtL, rtF] = rtgame(5); rtopen(rtL); rtw = add('h_tank', 1, rtspot(rtL.pos, 3)); rtw.hp = rtw.mx - 10000; rth = rtw.hp; rtready(rtL); ult(rtL, rtw.pos); rteq('+20% of life lost', rth - rtw.hp, 4400 + 2000 - 400);
[rtL, rtF] = rtgame(5); rtopen(rtL); rtF.pos = rtspot(rtL.pos, 3); rtF.mx = 100000; rtF.hp = 20000; rtready(rtL); ult(rtL, rtF.pos); rteq('Lord bonus capped 8,000 early', 20000 - rtF.hp, 4400 + 8000 - 800);
[rtL, rtF] = rtgame(5); rtopen(rtL); rtw = add('h_tank', 1, rtspot(rtL.pos, 7)); rtready(rtL); rttr('tile 7 away has no legal circle', !ultSpots(rtL).some(k => dist(k, rtw.pos) <= 2));
{ const B = add('b_tw_h', 1, rtspot(rtL.pos, 3)); rttr('structures are not targets', !ultSpots(rtL).includes(B.pos)); }
/* kills rise as Shades, at most 2 */
[rtL, rtF] = rtgame(5); rtopen(rtL); { const c = rtspot(rtL.pos, 3), V = [c, ...NB[c]].filter(k => G.t[k] === LAND && !at(k)).slice(0, 3).map(k => { const v = add('h_jung', 1, k); v.hp = 1000; return v }); rtready(rtL); EV = []; ult(rtL, c);
  rteq('3 riders killed', V.filter(v => G.U.includes(v)).length, 0); const Sh = mine(0).filter(u => u.k === 'r_shade'); rteq('2 Shades rise', Sh.length, 2);
  rteq('Shade life early 3,600', Sh[0].mx, 3600); rteq('Shade blow early 2,000 x 1.2 melee', weapons(Sh[0])[0].d, 2400); rttr('Shade is a summon that flies', Sh[0].wild && isFly(Sh[0]));
  rttr('Shades cannot tank', !tanks(Sh[0], { pos: Sh[0].pos, k: 'b_tw_h' }, 0));
  G.turn = 1; rTurn(1); rteq('Shades stay through foe turns', mine(0).filter(u => u.k === 'r_shade').length, 2);
  G.turn = 0; rTurn(0); rTurn(0); rteq('2 turns later still here', mine(0).filter(u => u.k === 'r_shade').length, 2); rTurn(0); rteq('then they fade', mine(0).filter(u => u.k === 'r_shade').length, 0) }
/* Shade cap */
[rtL, rtF] = rtgame(5); for (let i = 0; i < 8; i++) rShade(0, rtL.pos, 2); rteq('at most 6 Shades alive', mine(0).filter(u => u.wild).length, R_SHADE);

/* ================= warriors ================= */
/* Grave-Chain Warden: Shackle of Dust */
[rtL, rtF] = rtgame(5); rtF.pos = rtspot(rtL.pos, 6); rtw = add('r_tank', 0, rtspot(rtF.pos, 1)); G.turn = 1; G.roll = 6; rtF.mv = 0; rteq('shackled Lord walks 2', left(rtF), 2);
rtx = add('h_jung', 1, NB[rtw.pos].find(k => G.t[k] === LAND && !at(k) && dist(k, rtF.pos) === 1) ?? NB[rtw.pos].find(k => G.t[k] === LAND && !at(k))); rteq('shackled rider (2x roll) walks 2', left(rtx), 2); rtx.mv = 0;
rttr('shackled rider cannot carry', !canRide(rtx, rtF) || !(dist(rtx.pos, rtw.pos) === 1 || dist(rtF.pos, rtw.pos) === 1));
G.P[1].inv.gate = 1; add('b_barr', 1, rtfar(rtF.pos)); rteq('shackled Lord has no Blood Gate', gateSpots().length, 0); rtw.pos = rtfar(rtF.pos); rttr('free again away from him', left(rtF) === 6 && gateSpots().length > 0);
/* Soulhound */
[rtL, rtF] = rtgame(5); rtw = add('r_jung', 0, rtspot(rtL.pos, 2)); G.roll = 3; rtF.pos = rtspot(rtw.pos, 7); rteq('Soulhound walks 2x roll', speed(rtw), 6); rtF.pos = rtspot(rtw.pos, 5); rtF.hp = rtF.mx * .4; rteq('+2 with a bleeding foe within 6', speed(rtw), 8);
rtx = add('h_tank', 1, rtspot(rtw.pos, 1)); rtw.at = 0; G.roll = 6; rtseq([.5, .5]); rth = rtx.hp; attack(rtw, rtx); rtun(); rteq('Soulhound bite 1,600 x 1.1 x 1.2 melee - 400', rth - rtx.hp, 2112 - 400);
rtw.at = 0; rtseq([.5, .5]); rth = rtx.hp; attack(rtw, rtx); rtun(); rteq('on the Withered +600 x 1.1', rth - rtx.hp, 2112 + 660 - 400);
/* Twin-Scythe Harvester: Reaping Arc */
[rtL, rtF] = rtgame(5); rtopen(rtL); rtw = add('r_mid', 0, rtspot(rtL.pos, 3)); { const v = add('h_tank', 1, rtspot(rtw.pos, 1)), O = NB[v.pos].filter(k => G.t[k] === LAND && !at(k) && dist(k, rtw.pos) <= 2).slice(0, 3).map(k => add('h_tank', 1, k));
  G.roll = 6; rtw.at = 0; rtseq([.5, .5, .5, .5]); attack(rtw, v); rtun(); rteq('main blow 2,800 - 400', v.mx - v.hp, 2400); rteq('arc hits 2 more', O.filter(o => o.hp < o.mx).length, Math.min(2, O.length)); rteq('arc 70%', O.find(o => o.hp < o.mx).mx - O.find(o => o.hp < o.mx).hp, Math.round(2800 * .7) - 400);
  rttr('arc withers', O.filter(o => rWithered(o)).length === Math.min(2, O.length)) }
/* Pale Lantern Arbiter: Lifedrain */
[rtL, rtF] = rtgame(5); rtw = add('r_carry', 0, rtspot(rtL.pos, 3)); rtx = add('h_tank', 1, rtspot(rtw.pos, 4)); rtx.hp = rtx.mx - 10000; G.roll = 6; rtw.at = 0; rtseq([.5, .5]); rth = rtx.hp; attack(rtw, rtx); rtun();
rteq('Arbiter early 2,880 + 8% of 10,000 lost - 400', rth - rtx.hp, 2880 + 800 - 400);
rtx.hp = 1e5 - 1; rtx.mx = 1e5 + 5e4; rtw.at = 0; rtseq([.5, .5]); rth = rtx.hp; attack(rtw, rtx); rtun(); rteq('bonus capped 2,400 early', rth - rtx.hp, 2880 + 2400 - 400);
/* Hourglass Deacon */
[rtL, rtF] = rtgame(9); rtopen(rtL); rtw = add('r_sup', 0, rtspot(rtL.pos, 3)); rtx = add('r_tank', 0, rtspot(rtw.pos, 1)); rTurn(0); rteq('Deferred Fate shield mid: 2,400 x tank tier 1.5', rtx.sh, 3600); rteq('no shield on the Lord', rtL.sh || 0, 0);
{ const v = add('h_jung', 1, rtspot(rtw.pos, 3)); v.hp = 1000; rtx.hp = rtx.mx - 5000; rth = rtx.hp; G.roll = 6; rtL.at = 0; rtL.pos = rtspot(v.pos, 1) ?? rtL.pos; SRC = rtL; hurt(v, 50, 0); SRC = null; rttr('foe reaped', !G.U.includes(v)); rteq('Deacon heals 1,600 x 1.5 on a reap', rtx.hp - rth, 2400) }

/* ================= Belfry of Ash ================= */
[rtL, rtF] = rtgame(9); rtopen(rtL); { const b = add('b_bell', 0, rtfar(rtL.pos)), V = [1, 2, 3].map(d => add('h_jung', 1, rtspot(rtF.pos, d))); V[0].pos = rtspot(rtF.pos, 1);
  for (const v of V.slice(0, 2)) hurt(v, TOP_HIT, 0, 0, 'doom'); rteq('2 deaths, 2 Tolls', b.toll, 2); const w2 = add('h_tank', 1, rtspot(rtF.pos, 4)); w2.hp = 3000;
  G.P[0].e = 0; rtL.hp = rtL.mx - 5000; rth = rtL.hp; rTurn(0); rteq('no ring below 3', G.P[0].e, 0);
  hurt(V[2], TOP_HIT, 0, 0, 'doom'); rTurn(0); rteq('rings at 3: +15 energy', G.P[0].e, 15); rteq('Lord heals 2,400', rtL.hp - rth, 2400); rteq('lowest-life foe takes 2,000 - 400', 3000 - w2.hp, 1600); rteq('Tolls spent', b.toll, 0);
  const s = rShade(0, rtL.pos, 2); hurt(s, TOP_HIT, 1, 0, 'doom'); rteq('summons add no Toll', b.toll, 0) }

/* ================= R1 Mausoleum Warden ================= */
[rtL, rtF] = rtgame(9, 'r_warden'); rteq('Warden Lord life mid 56,000 x 1.15', rtL.mx, 64400); rteq('armor 1,200', armor(rtL), 1200);
{ const b = add('b_tw_h', 1, rtspot(rtL.pos, 1)); rtready(rtL); rtseq([.5, .5]); attack(rtL, b); rtun(); rteq('Lord blow on a tower x1.25 (5,600 x 1.25)', b.mx - b.hp, 7000) }
[rtL, rtF] = rtgame(9, 'r_warden'); rtopen(rtL); { const b = add('b_tw_h', 1, rtspot(rtL.pos, 3)); b.hp = b.mx - 5000; rth = b.hp; rtready(rtL); rttr('tower tile is legal', ultSpots(rtL).includes(b.pos)); ult(rtL, b.pos);
  rteq('Crumbling Mausoleum: 6,000 x 1.45 + 15% of 5,000, no cut', rth - b.hp, 8700 + 750) }
[rtL, rtF] = rtgame(16, 'r_warden'); rtopen(rtL); { const b = add('b_tw_h', 1, rtspot(rtL.pos, 4)); b.hp = 1000 + 30000; rth = b.hp; rtready(rtL); ult(rtL, b.pos); rteq('capped at 10,000', rth - b.hp, 10000) }
[rtL, rtF] = rtgame(16, 'r_warden'); rtopen(rtL); { const c = add('b_core', 1, rtspot(rtL.pos, 4)); rth = c.hp; rtready(rtL); ult(rtL, c.pos); rteq('Nexus takes half of the uncut blow (11,400 cap 10,000)', rth - c.hp, 5000) }
[rtL, rtF] = rtgame(16, 'r_warden'); rtopen(rtL); { const b = add('b_tw_h', 1, rtspot(rtL.pos, 2)); fortify(b); rteq('Last Stand shield 20%', b.fort.sh, Math.round(.2 * b.mx)); G.turn = 0; auras(0); rteq('Silent Sanctuary: 10%', b.fort.sh, Math.round(.1 * b.mx)) }
[rtL, rtF] = rtgame(10, 'r_warden'); { const b = add('b_tw_h', 1, rtspot(rtL.pos, 2)); fortify(b); auras(0); rteq('not before round 16', b.fort.sh, Math.round(.2 * b.mx)) }

/* ================= R2 Pale Executioner ================= */
[rtL, rtF] = rtgame(9, 'r_headsman'); rteq('Guillotine Edge threshold mid 2,520', rCut(0), 2520); rteq('Lord reach 2', weapons(rtL)[0].r, 2); G.round = 16; rteq('late 3,240', rCut(0), 3240);
[rtL, rtF] = rtgame(9, 'r_headsman'); rtopen(rtL); rtF.pos = rtspot(rtL.pos, 3); rtF.mx = 1e5; rtF.hp = 2e4; rtready(rtL); ult(rtL, rtF.pos); rteq('Final Guillotine: 30% capped 14,500 mid', 2e4 - rtF.hp, 6380 + 14500 - 800);
[rtL, rtF] = rtgame(9, 'r_headsman'); rtopen(rtL); rtw = add('h_jung', 1, rtspot(rtL.pos, 3)); rtw.hp = 100; rtready(rtL); G.roll = 6; ult(rtL, rtw.pos); rteq('a kill frees 3 tiles of walk', left(rtL), 3);
[rtL, rtF] = rtgame(9, 'r_headsman'); rtopen(rtL); rtw = add('h_tank', 1, rtspot(rtL.pos, 3)); rtready(rtL); ult(rtL, rtw.pos); rteq('no kill: no walk', left(rtL), 0);
[rtL, rtF] = rtgame(16, 'r_headsman'); rtF.pos = rtspot(rtL.pos, 2); rtF.hp = 6400 + 3000; rtready(rtL); rtseq([.5, .5]); attack(rtL, rtF); rtun(); rttr("Headsman's Claim executes a Lord below 3,600", !G.U.includes(rtF) && G.P[1].alive === 0);
[rtL, rtF] = rtgame(16, 'r_headsman'); { add('b_core', 1, rtfar(rtL.pos)); G.P[1].inv.feather = 1; rtF.pos = rtspot(rtL.pos, 2); rtF.hp = 6400 + 3000; rtready(rtL); rtseq([.5, .5]); attack(rtL, rtF); rtun(); rttr('Phoenix Feather still saves her', G.U.includes(rtF) && G.P[1].alive && G.P[1].inv.feather === 0) }
[rtL, rtF] = rtgame(10, 'r_headsman'); rtF.pos = rtspot(rtL.pos, 2); rtF.hp = 4800 + 3000; rtready(rtL); rtseq([.5, .5]); attack(rtL, rtF); rtun(); rttr('no Claim before round 16', G.U.includes(rtF));

/* ================= R3 Ferryman of Souls ================= */
[rtL, rtF] = rtgame(9, 'r_ferry'); rtw = add('h_tank', 1, rtspot(rtL.pos, 1)); rtready(rtL); rtseq([.5, .5]); attack(rtL, rtw); rtun(); G.round++; G.turn = 0; rttr('Withered lasts 2 rounds', rWithered(rtw)); G.round++; rttr('...then ends', !rWithered(rtw));
[rtL, rtF] = rtgame(9, 'r_ferry'); rtopen(rtL); rtw = add('r_tank', 0, rtspot(rtL.pos, 2)); rtw.hp = rtw.mx - 5000; rth = rtw.hp; auras(0); rteq('Lantern of Passage heals 1,600 x 1.5 tank tier', rtw.hp - rth, 2400);
[rtL, rtF] = rtgame(9, 'r_ferry'); rtopen(rtL); rtw = add('r_tank', 0, rtspot(rtL.pos, 2)); rtready(rtL); rttr('may aim at allies only', ultSpots(rtL).includes(rtw.pos)); ult(rtL, rtw.pos);
rteq('Mass Rising: 2 Shades with no kill', mine(0).filter(u => u.k === 'r_shade').length, 2); rteq('ally shield 3,200 x 1.45', rtw.sh, 4640); rteq('no shield on the Lord', rtL.sh || 0, 0);
[rtL, rtF] = rtgame(9, 'r_ferry'); rtopen(rtL); { const c = rtspot(rtL.pos, 3), V = [c, ...NB[c]].filter(k => G.t[k] === LAND && !at(k)).slice(0, 5).map(k => { const v = add('h_jung', 1, k); v.hp = 1000; return v }); rtready(rtL); ult(rtL, c); rteq('up to 4 Shades', mine(0).filter(u => u.k === 'r_shade').length, 4) }
[rtL, rtF] = rtgame(16, 'r_ferry'); rtopen(rtL); { const a = add('r_mid', 0, rtspot(rtL.pos, 2)), b = add('r_mid', 0, rtspot(rtL.pos, 3)); hurt(a, TOP_HIT, 1, 0, 'doom'); const s = mine(0).filter(u => u.k === 'r_shade'); rteq('Undying Tithe raises the fallen', s.length, 1); rteq('for 1 round', s[0].rttl, 1);
  hurt(b, TOP_HIT, 1, 0, 'doom'); rteq('once a round', mine(0).filter(u => u.k === 'r_shade').length, 1); hurt(s[0], TOP_HIT, 1, 0, 'doom'); G.round++; const c = add('r_mid', 0, rtspot(rtL.pos, 2)); hurt(c, TOP_HIT, 1, 0, 'doom'); rteq('again next round', mine(0).filter(u => u.k === 'r_shade').length, 1) }
[rtL, rtF] = rtgame(12, 'r_ferry'); { const a = add('r_mid', 0, rtspot(rtL.pos, 2)); hurt(a, TOP_HIT, 1, 0, 'doom'); rteq('no Tithe before round 16', mine(0).filter(u => u.k === 'r_shade').length, 0) }

/* ================= bots ================= */
[rtL, rtF] = rtgame(9); rtopen(rtL); { const far = add('h_tank', 1, rtspot(rtL.pos, 4)), weak2 = add('h_jung', 1, rtspot(rtL.pos, 3)); weak2.hp = 3000; rtready(rtL); const k = rBotUlt(rtL, ultSpots(rtL), G.U.filter(u => u.o === 1)); rttr('bot aims where it kills', dist(k, weak2.pos) <= 2) }
newGame([{ n: 'R', rc: 'reaper', bot: 1 }, { n: 'H', rc: 'human' }]); G.round = 9; phaseTurn(); G.turn = 0; rtL = lordOf(0); rttr('bot picks a Reaper path', botStep() && ['r_warden', 'r_headsman', 'r_ferry'].includes(G.P[0].cls));
{ G.P[0].g = 2000; G.P[0].f = 200; G.P[0].e = 100; for (let i = 0; i < 4; i++) add('r_jung', 0, rtfar(rtL.pos)); add('b_barr', 0, rtfar(rtL.pos)); add('b_farm', 0, rtfar(rtL.pos)); add('b_power', 0, rtfar(rtL.pos)); for (let i = 0; i < 2; i++) add('b_tw_r', 0, rtfar(rtL.pos)); let n = 0; G.roll = 3; G.dice = [3]; while (n++ < 30 && botStep()); rttr('bot builds the Belfry with money in hand', built(0, 'b_bell').length === 1) }
newGame([{ n: 'R', rc: 'reaper', bot: 1 }, { n: 'H', rc: 'human', bot: 1 }]); { let casts = 0, err = null; try { for (let s = 0; s < 6000 && G.over === null && G.round < 30; s++) { EV = []; if (!botStep()) endTurn(); casts += EV.filter(e => e.t === 'ult' && e.k === 'rlord').length } } catch (x) { err = x } rttr('2-bot game runs without error', !err); rttr('bot Reaper casts the Verdict (' + casts + ')', casts > 0) }

print(`reaper tests: ${rtok} ok, ${rtbad} failed`);
