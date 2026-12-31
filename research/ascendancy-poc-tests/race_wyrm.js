/* Ashwyrms race (race-wyrm branch). Run: jsc core.js research/ascendancy-poc-tests/race_wyrm.js */
var module = undefined;
var wyok = 0, wybad = 0; const wyeq = (n, a, b) => { if (Math.abs(a - b) < 1e-6) wyok++; else { wybad++; print('FAIL ' + n + ': got ' + a + ' want ' + b) } };
const wytr = (n, c) => wyeq(n, c ? 1 : 0, 1);
{ let s0 = 12345; Math.random = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647 } /* seeded: the hall and the camps are random */
const WYRND = Math.random, wyfix = v => { Math.random = () => v }, wyunfix = () => { Math.random = WYRND };
const wyland = () => G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k));
const wykeep = keep => { G.U = G.U.filter(u => keep.includes(u)); delete G.molten };
const wyready = l => { G.turn = l.o; G.roll = 6; G.dice = [6]; G.ults = 0; G.xult = 0; l.at = 0; l.mv = 0 };
/* a tile with every neighbour on open floor, far from walls, at distance d from p */
const wyopen = (p, d) => wyland().find(k => dist(k, p) === d && NB[k].length === 6 && NB[k].every(i => G.t[i] === LAND && !at(i)));
const wygame = (round, id) => { newGame([{ n: 'A', rc: 'wyrm' }, { n: 'B', rc: 'human' }]); G.round = round >= 8 ? 8 : round; G.turn = 0; phaseTurn(); if (id) ascend(0, id); if (round !== G.round) { G.round = round; phaseTurn() }
  const l = lordOf(0), h = lordOf(1); wykeep([l, h]); G.chest = []; l.pos = wyland().find(k => dist(k, MID) === 4 && NB[k].length === 6); h.pos = wyland().find(k => dist(k, l.pos) >= 12); G.P[0].hoard = 0; return [l, h] };

/* ================= data ================= */
wytr('race listed', RACE.wyrm && SKIN.wyrm === 'wlord' && ULTK.wyrm === 'wlord' && ULT.wlord.n === 'Cataclysm Breath');
wytr('5 warriors, 1 tower, 1 signature', ['w_sup', 'w_mid', 'w_carry', 'w_tank', 'w_jung'].every(k => KIND[k].rc === 'wyrm' && KIND[k].role) && KIND.b_tw_w.tower && KIND.b_hoard.sig);
wyeq('Magma Drake life 32,800', KIND.w_tank.hp, 32800); wyeq('Magma Drake armor 400', KIND.w_tank.arm, 400); wyeq('Lancer damage 4,000', KIND.w_carry.d, 4000); wyeq('Lancer reach 4', KIND.w_carry.r, 4);
wyeq('tower true damage 1,800', KIND.b_tw_w.d, 1800); wyeq('3 paths', pathsOf('wyrm').length, 3);
let [WL, HL] = wygame(5);
wyeq('Lord life early 44,000', WL.mx, 44000); wyeq('Lord life mid 60,000', lordMx(WL, 1), 60000); wyeq('Lord life late 76,000', lordMx(WL, 2), 76000);

/* ================= Dragon Hoard ================= */
for (const [g, n] of [[0, 0], [249, 0], [250, 1], [600, 2], [800, 3], [5000, 3]]) { G.P[0].g = g; wyTurn(0); wyeq(`hoard at ${g} gold`, G.P[0].hoard, n) }
G.P[0].g = 600; wyTurn(0); wyeq('Lord damage +20% at 2 steps (early 4,000)', weapons(WL)[0].d, 4800); wyeq('Lord armor 800 + 300', armor(WL), 1100);
G.P[0].g = 0; wyeq('spending gold mid turn keeps the snapshot', weapons(WL)[0].d, 4800);
const WJ = add('w_jung', 0, wyopen(WL.pos, 2)); wyeq('warrior armor 0 + 300', armor(WJ), 300); wyeq('enemies get nothing', armor(HL), 800);
G.P[0].g = 0; wyTurn(0); wyeq('next turn with no gold: no steps', armor(WL), 800);

/* ================= Cataclysm Breath ================= */
for (const [r, d, burn] of [[5, 6400, 1600], [8, 9280, 2320], [16, 12160, 3040]]) {
  [WL, HL] = wygame(r); const k = wyopen(WL.pos, 4), T = add('a_tank', 1, k), T2 = add('a_tank', 1, NB[k][0]), far = add('a_tank', 1, wyopen(WL.pos, 9) ?? wyland().find(x => dist(x, WL.pos) >= 9));
  wyready(WL); wytr(`r${r} spots reach 5, not 6`, ultSpots(WL).includes(k) && !ultSpots(WL).some(x => dist(x, WL.pos) > 5));
  const h0 = T.hp, h2 = T2.hp, hf = far.hp, from = WL.pos; EV = []; ult(WL, k);
  wyeq(`r${r} breath on the target`, h0 - T.hp, d); wyeq(`r${r} breath on the ring`, h2 - T2.hp, d); wyeq(`r${r} out of the zone untouched`, hf - far.hp, 0);
  const e = EV.find(x => x.t === 'ult'); wytr(`r${r} ult event has zone and landing`, e && e.zone.length === 7 && e.land !== undefined);
  wytr(`r${r} Lord landed beside the target`, WL.pos !== from && dist(WL.pos, k) <= 2 && EV.some(x => x.t === 'move' && x.leap));
  wyeq(`r${r} molten zone, 7 tiles`, G.molten?.[0]?.k.length, 7); wyeq(`r${r} armor gone on fire`, armor(T), 0);
  G.turn = 1; const b0 = T.hp; wyTurn(1); wyeq(`r${r} molten burn ${burn}`, b0 - T.hp, burn);
  G.turn = 0; G.round++; wyTurn(0); wytr(`r${r} fire lasts into the next round`, !!G.molten); G.round++; wyTurn(0); wytr(`r${r} fire gone after 2 rounds`, !G.molten);
}
[WL, HL] = wygame(5); WL.pos = wyland().find(k => dist(k, MID) <= 1); wyready(WL); EV = []; wytr('nothing to burn: race bot holds the breath', wyAim(WL, ultSpots(WL), [HL], null) === null);
const C1 = wyopen(WL.pos, 3), cl = [add('h_carry', 1, C1), add('h_carry', 1, NB[C1][1]), add('h_carry', 1, NB[C1][3])]; const bk = wyAim(WL, ultSpots(WL), G.U.filter(u => u.o === 1), null);
wytr('race bot aims at the cluster', bk !== null && cl.every(u => dist(u.pos, bk) <= 1));
/* landing into tower range trips it */
[WL, HL] = wygame(5); { const k = wyopen(WL.pos, 5); add('a_tank', 1, k); const tw = add('b_tw_h', 1, wyland().find(x => dist(x, k) === 2 && dist(x, WL.pos) > 3)); wyready(WL); const h = WL.hp; EV = []; ult(WL, k); wytr('a tower sees her land', EV.some(x => x.t === 'atk' && x.u === tw.id) && WL.hp < h) }

/* ================= warriors ================= */
wyfix(.5); /* attack spread exactly 1, no crit */
[WL, HL] = wygame(5);
{ const A = wyopen(WL.pos, 6), L = rays(A).find(L => L.length >= 3 && G.t[L[1]] === LAND && G.t[L[2]] === LAND && !at(L[1]) && !at(L[2]));
  const C = add('w_carry', 0, A), t1 = add('a_tank', 1, L[1]), t2 = add('a_tank', 1, L[2]); wyready(C); C.at = 0; const a = t1.hp, b = t2.hp; attack(C, t1);
  wyeq('Lancer hit 3,600 early', a - t1.hp, 3600); wyeq('Piercing Lance 75% on the one behind', b - t2.hp, 2700); }
[WL, HL] = wygame(5);
{ const A = wyopen(WL.pos, 6), M1 = add('w_mid', 0, A), Z = add('z_tank', 1, wyopen(A, 2)); wyeq('Ankylo armor 800 (a human seat: no Thick Hide)', armor(Z), 800); wyready(M1); const z0 = Z.hp; attack(M1, Z);
  wyeq('Pyre Wyvern hit lands through 800 armor', z0 - Z.hp, 2800 - 800); wyeq('sundered: no armor', armor(Z), 0);
  const C = add('w_carry', 0, wyopen(Z.pos, 3) ?? wyland().find(k => dist(k, Z.pos) === 3)); C.at = 0; const z1 = Z.hp; attack(C, Z); wyeq('sundered: your attacks +20%', z1 - Z.hp, 3600 * 1.2);
  G.round += 2; wyeq('sunder fades after 2 rounds', armor(Z), 800) }
[WL, HL] = wygame(5);
{ const A = wyopen(WL.pos, 6), D = add('w_tank', 0, A), E1 = add('h_carry', 1, NB[A][0]); G.turn = 1; G.roll = 6; E1.at = 0; const e0 = E1.hp; attack(E1, D); wyeq('Slag Carapace 800 early', e0 - E1.hp, 800);
  E1.pos = wyland().find(k => dist(k, A) === 3); E1.at = 0; const e1 = E1.hp; attack(E1, D); wyeq('no slag from 3 tiles', e1 - E1.hp, 0);
  G.round = 16; phaseTurn(); E1.pos = NB[A].find(k => !at(k) && G.t[k] === LAND); E1.at = 0; const e2 = E1.hp; attack(E1, D); wyeq('Slag Carapace 1,440 late', e2 - E1.hp, 1440) }
[WL, HL] = wygame(5);
{ const A = wyopen(WL.pos, 6), P1 = add('w_sup', 0, A), J1 = add('w_jung', 0, NB[A][0]); J1.hp -= 5000; const j0 = J1.hp; G.P[0].hoard = 0; G.P[0].g = 0; wyTurn(0);
  wyeq('Ember Blessing heals 1,600 x 1.1 (Jungle early tier)', J1.hp - j0, 1760); wyeq('Ember Blessing +300 armor', armor(J1), 300); wyeq('the priest itself needs another priest', armor(P1), 0) }
[WL, HL] = wygame(5);
{ const A = wyopen(WL.pos, 6), J1 = add('w_jung', 0, A), cr = add('c_hound', -2, NB[A][0]); cr.hp = 100; G.turn = 0; G.roll = 6; J1.at = 0; const g0 = G.P[0].g; attack(J1, cr);
  wyeq('Plunder Jaw: hound 120 + 60', G.P[0].g - g0, 180); const ch = wyopen(J1.pos, 2); G.chest = [ch]; J1.mv = 0; G.roll = 6; const g1 = G.P[0].g; move(J1, ch); wytr('Plunder Jaw on a chest: 60 more', /plundered 60 gold$/.test(G.log[0]) && G.P[0].g - g1 >= 60) }
/* Vault of Ash */
[WL, HL] = wygame(5);
{ const V = add('b_hoard', 0, wyopen(WL.pos, 5)), C = add('w_carry', 0, wyopen(WL.pos, 2)), T = add('a_tank', 1, wyopen(C.pos, 3) ?? wyland().find(k => dist(k, C.pos) === 3 && dist(k, V.pos) > 3)); G.turn = 0; G.roll = 6; C.at = 0; attack(C, T);
  wyeq('tribute +50 a hit', G.P[0].vault, 50); G.P[0].vault = 480; C.at = 0; attack(C, T); wyeq('tribute caps at 500', G.P[0].vault, 500);
  G.P[0].g = 300; wyTurn(0); wyeq('tribute counts toward the Hoard (300 + 500)', G.P[0].hoard, 3);
  const N1 = add('a_tank', 1, wyland().find(k => dist(k, V.pos) === 3)), n0 = N1.hp, nn = T.hp; wyTurn(0); wyeq('Vault heat 1,200 within 3', n0 - N1.hp, 1200);
  G.U.splice(G.U.indexOf(V), 1); G.P[0].g = 300; wyTurn(0); wyeq('Vault gone: tribute lost', G.P[0].hoard, 1) }
wyunfix();

/* ================= W1 Worldburner ================= */
[WL, HL] = wygame(8, 'w_siege');
wyeq('Worldburner life mid 69,000', WL.mx, 69000); wyeq('Worldburner life late 87,400', lordMx(WL, 2), 87400);
{ const k = wyopen(WL.pos, 4), TW = add('b_tw_h', 1, k), NX = add('b_core', 1, NB[k][2]), U1 = add('w_carry', 0, wyland().find(x => dist(x, k) === 2)); wyready(WL);
  const s0 = shotDmg(TW, U1); ult(WL, k); wytr('Siege Melt fire marked', G.molten?.[0]?.melt === 1);
  const t0 = TW.hp, x0 = NX.hp; G.turn = 0; wyTurn(0); wyeq('Siege Melt on a tower 2,900 mid', t0 - TW.hp, 2900); wyeq('Siege Melt on a Nexus half', x0 - NX.hp, 1450);
  wyeq('tower in the fire hits 25% softer (2,700 -> 2,025)', shotDmg(TW, U1), 2025); wyeq('control: same shot before the fire', s0, 2700);
  wyeq('Lord: x0.8 Obsidian Maw and x0.75 fire', shotDmg(TW, WL), 2700 * .8 * .75) }
function shotDmg(b, v) { const h = v.hp, sh = v.sh; v.sh = 0; shot(b, v); const d = h - v.hp; v.hp = h; v.sh = sh; return d }
G.round = 16; G.P[0].hoard = 3; { const tw = G.U.find(u => u.k === 'b_tw_h'); wyeq('Caldera Heart x1.4 with a full Hoard', CLS.w_siege.on.hitMul(WL, WL, tw), 1.4); G.P[0].hoard = 2; wytr('Caldera Heart sleeps below a full Hoard', CLS.w_siege.on.hitMul(WL, WL, tw) === undefined) }

/* ================= W2 Red Talons ================= */
[WL, HL] = wygame(8, 'w_assassin');
{ const k7 = wyland().find(x => dist(x, WL.pos) === 7), k8 = wyland().find(x => dist(x, WL.pos) === 8), A7 = add('a_tank', 1, k7), A8 = add('a_tank', 1, k8); wyready(WL);
  wytr('Divebomb: enemies within 7, not 8', ultSpots(WL).includes(k7) && !ultSpots(WL).includes(k8));
  const a0 = A7.hp; EV = []; ult(WL, k7); wyeq('Divebomb mid 14,500', a0 - A7.hp, 14500); wytr('lands beside the target', dist(WL.pos, k7) === 1); wyeq('may still attack', WL.at, 0);
  wyeq('only 2 tiles burn', G.molten[0].k.length, 2); wytr('event flags the dive', EV.some(e => e.t === 'ult' && e.dive && e.path === 'w_assassin')) }
G.round = 16; phaseTurn(); wykeep([WL, HL]); { const k = wyopen(WL.pos, 3), A = add('a_tank', 1, k); wyready(WL); const a0 = A.hp; ult(WL, k); wyeq('Divebomb late 19,000', a0 - A.hp, 19000) }
{ wykeep([WL, HL]); const v = add('h_carry', 1, NB[WL.pos].find(k => G.t[k] === LAND && !at(k))); v.hp = 10; WL.hp = WL.mx - 10000; G.turn = 0; G.roll = 6; WL.at = 0; delete WL.hr; const g0 = G.P[0].g, h0 = WL.hp;
  attack(WL, v); wyeq('Blood Price: 450 bounty + 150', G.P[0].g - g0, 450 + 150); wyeq('Blood Price heals 3,200', WL.hp - h0, 3200) }
{ EV = [{ t: 'atk', u: WL.id, crit: 0 }]; wyfix(.1); wyeq('Sky Hunter lifts a miss to a crit', wyCrit(WL), CRIT); EV = [{ t: 'atk', u: WL.id, crit: 0 }]; wyfix(.3); wyeq('Sky Hunter: not every time', wyCrit(WL), 1); wyunfix() }

/* ================= W3 Hoard Patriarch ================= */
[WL, HL] = wygame(8, 'w_support');
G.P[0].g = 1000; wyTurn(0); wyeq('Gilded Aegis: 4 Hoard steps', G.P[0].hoard, 4); wyeq('4 steps: armor 800 + 600', armor(WL), 1400); wyeq('4 steps: damage +40%', weapons(WL)[0].d, 4000 * 1.4 * 1.4);
{ const T1 = add('w_tank', 0, wyopen(WL.pos, 2)), C1 = add('w_carry', 0, wyopen(WL.pos, 4)); T1.sh = 0; auras(0); wyeq('Aegis shield on a tank within 2: 2,000 x 1.5', T1.sh, 3000); wyeq('no shield at 4 tiles', C1.sh || 0, 0);
  const k = T1.pos; wyready(WL); T1.hp -= 10000; const t0 = T1.hp; G.P[0].hoard = 0; ult(WL, wyland().find(x => dist(x, k) === 1 && dist(x, WL.pos) <= 5) ?? k); wytr('Sanctuary fire', G.molten?.[0]?.sanct === 1);
  if (G.molten[0].k.includes(T1.pos)) { const t1 = T1.hp; G.turn = 0; G.P[0].g = 0; wyTurn(0); wyeq('Cinder Sanctuary heals 3,480 mid', T1.hp - t1, 3480); wyeq('and gives 300 armor on top', armor(T1), 400 + 300) } else wytr('tank in the sanctuary', false) }
G.round = 16; phaseTurn(); wykeep([WL, HL]);
{ const v = add('w_carry', 0, wyopen(WL.pos, 2)), g0 = G.P[0].g = 400; hurt(v, 99000, 1); wytr('Golden Tribute: survives', G.U.includes(v)); wyeq('at 30% life', v.hp, Math.round(v.mx * .3)); wyeq('for 150 gold', G.P[0].g, 250);
  hurt(v, 99000, 1); wytr('once a round', !G.U.includes(v)); G.round++; const v2 = add('w_carry', 0, wyopen(WL.pos, 2)); hurt(v2, 1, 1, 0, 'doom'); wytr('not vs instant kills', !G.U.includes(v2));
  const v3 = add('w_carry', 0, wyopen(WL.pos, 5)); hurt(v3, 99000, 1); wytr('not beyond 3 tiles', !G.U.includes(v3)) }

/* ================= bots ================= */
[WL, HL] = wygame(5); add('b_barr', 0, wyopen(lordOf(0).pos, 3)); G.P[0].g = 400; G.P[0].f = 100; wytr('bot keeps 250 early: no Pyre Wyvern at 400', !wyKeep(0, 'w_mid')); wytr('a Wyvernling still fits', wyKeep(0, 'w_jung'));
G.round = 9; G.P[0].g = 600; wytr('500 kept from mid game', !wyKeep(0, 'w_jung') && wyKeep(0, 'b_tw_w')); WL.hp = WL.mx * .3; wytr('Lord in danger: spend it all', wyKeep(0, 'w_carry'));
{ let err = null, ults = 0, paths = null; Math.random = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647 })();
  newGame([{ n: 'A', rc: 'wyrm', bot: 1 }, { n: 'B', rc: 'human', bot: 1 }, { n: 'C', rc: 'fairy', bot: 1 }, { n: 'D', rc: 'wyrm', bot: 1 }]);
  try { let n = 0; while (G.over === null && G.round < 18 && n++ < 60000) { EV = []; if (!botStep()) endTurn(); ults += EV.filter(e => e.t === 'ult' && e.k === 'wlord').length } } catch (x) { err = String(x) }
  wyunfix(); wytr('bot game runs: ' + err, err === null); wytr('bots cast Cataclysm Breath', ults > 0); wytr('bots pick wyrm paths', [0, 3].every(i => !G.P[i].alive || CLS[G.P[i].cls]?.rc === 'wyrm'));
  wytr('bots built a Vault of Ash', [0, 3].some(i => G.P[i].alive && built(i, 'b_hoard').length)) }

print(`race wyrm tests: ${wyok} ok, ${wybad} failed`);
