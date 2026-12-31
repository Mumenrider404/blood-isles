var module = undefined;
/* Patch 4.0 Ascendancy, asc-e2: Alien (a_lance, a_abduct, a_hive) and Mage (m_rift, m_blink, m_chrono) paths.
   run: jsc core.js asc_e2.js (from research/ascendancy-poc-tests: jsc ../../core.js asc_e2.js). Names are prefixed e2 so they never clash with core globals */
var e2ok = 0, e2bad = 0; const e2eq = (n, a, b) => { if (Math.abs(a - b) < 1e-6) e2ok++; else { e2bad++; print('FAIL ' + n + ': got ' + a + ' want ' + b) } };
const e2tr = (n, c) => e2eq(n, c ? 1 : 0, 1);
const E2R = Math.random, e2fix = v => { Math.random = () => v }, e2unfix = () => { Math.random = E2R };
const e2free = () => G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k));
const e2keep = L => { G.U = G.U.filter(u => L.includes(u)) };
const e2at = (from, d, ok = () => true) => e2free().find(k => dist(k, from) === d && ok(k));
const E2PH = [[7, 0], [10, 1], [16, 2]], E2AU = [1, 1.5, 1.875], E2MU = [.85, 1.15, 1.6], E2LH = [.9, 1.26, 1.62], E2HP = [1, 1.4, 1.8];
/* a 2-seat game at `round` with seat 0 on path `cls` (set directly, so early-game formulas can be checked too) and a bare board */
function e2game(rc, cls, round, keepCore) { newGame([{ n: 'A', rc }, { n: 'H', rc: 'human' }]); G.round = round; phaseTurn(); G.turn = 0; G.P[0].cls = cls; G.P[0].clsR = round;
  const l = lordOf(0), e = lordOf(1); l.mx = lordMx(l); l.hp = l.mx; e2keep(keepCore ? [l, e, built(0, 'b_core')[0]] : [l, e]);
  const c = e2free().filter(k => dist(k, MID) <= 4 && NB[k].every(x => G.t[x] === LAND))[0]; l.pos = c; e.pos = e2at(c, 12) ?? e2at(c, 11); return [l, e] }
const e2cast = (l, k) => { G.turn = l.o; G.roll = 6; G.ults = 0; l.at = 0; l.mv = 0; return ult(l, k) };
const e2ult = () => EV.filter(e => e.t === 'ult').pop();

/* ================= Starbreaker ================= */
for (const [r, ph] of E2PH) {
  let [l, e] = e2game('beast', 'a_lance', r); const t = E2AU[ph];
  e2eq(`Starbreaker life x1.1 ph${ph}`, l.mx, Math.round(40000 * E2LH[ph] * 1.1));
  e.pos = e2at(l.pos, 5); const s1 = add('h_carry', 1, e2at(e.pos, 1, k => dist(k, l.pos) > 1)); const far = add('h_carry', 1, e2at(l.pos, 9));
  G.turn = 0; G.roll = 6; G.ults = 0; l.at = 0; e2tr(`Lance range 8: 9 tiles out is no target ph${ph}`, !ultSpots(l).includes(far.pos) && ultSpots(l).includes(e.pos));
  let h = e.hp, h2 = s1.hp, h3 = far.hp; EV = []; e2cast(l, e.pos);
  e2eq(`Lance on a Lord: 7,200 x tier - 800 armor ph${ph}`, h - e.hp, 18 * S * t - 800); e2eq(`Lance splash beside: 1,600 x tier ph${ph}`, h2 - s1.hp, 4 * S * t); e2eq(`every other enemy takes the half sweep 800 x tier ph${ph}`, h3 - far.hp, 2 * S * t);
  const u1 = e2ult(); e2tr(`ult event carries path, focused target first ph${ph}`, u1.path === 'a_lance' && u1.hits[0][0] === e.id && u1.hits.length === 3);
  /* tower untanked (6 tiles away), Nexus untanked and tanked */
  [l, e] = e2game('beast', 'a_lance', r); let T = add('b_tw_h', 1, e2at(l.pos, 6)); h = T.hp; e2cast(l, T.pos); e2eq(`Lance on a tower, no tank: full ph${ph}`, h - T.hp, 18 * S * t);
  [l, e] = e2game('beast', 'a_lance', r); T = add('b_core', 1, e2at(l.pos, 6)); h = T.hp; e2cast(l, T.pos); e2eq(`Lance on a Nexus, no tank: half ph${ph}`, h - T.hp, 18 * S * t * .5);
  [l, e] = e2game('beast', 'a_lance', r); T = add('b_core', 1, e2at(l.pos, 2)); h = T.hp; e2cast(l, T.pos); e2eq(`Lance on a Nexus, tanked: still half ph${ph}`, h - T.hp, 18 * S * t * .5);
}
{ /* Last Stand, plain Orbital Ray cut, Beacon, structure hits, Regrowth x2, tower shots */
  let [l, e] = e2game('beast', 'a_lance', 16); let T = add('b_tw_h', 1, e2at(l.pos, 6)); T.hp = 10000; T.forted = 1; T.fort = { t: 3, sh: 0 }; let h = T.hp; e2cast(l, T.pos);
  e2eq('Lance vs Last Stand tower x0.6 (late)', h - T.hp, 13500 * .6);
  [l, e] = e2game('beast', null, 10); T = add('b_tw_h', 1, e2at(l.pos, 6)); h = T.hp; e2cast(l, T.pos); e2eq('plain Orbital Ray on a tower keeps the 70% cut', h - T.hp, Math.round(2400 * .3));
  [l, e] = e2game('beast', 'a_lance', 16); T = add('b_tw_h', 1, e2at(l.pos, 6)); const N = add('b_core', 1, e2at(l.pos, 7, k => dist(k, T.pos) > 1)); e2cast(l, T.pos);
  e2tr('Beacon sunders the tower for 2 rounds', T.asun && T.asun.r === 18); e2eq('Beacon: +20% from your side', clsHook(0, 'dealMul', T), 1.2); e2eq('Beacon: not for other seats', clsHook(1, 'dealMul', T) ?? 1, 1);
  T.hp = T.mx; h = T.hp; e2cast(l, T.pos); e2eq('second Lance on a sundered tower: 13,500 x 1.2', h - T.hp, 16200);
  e2cast(l, N.pos); e2tr('a Nexus is never sundered', !N.asun); G.round = 18; e2eq('Beacon fades after 2 rounds', clsHook(0, 'dealMul', T) ?? 1, 1);
  [l, e] = e2game('beast', 'a_lance', 10); G.P[0].cls = null; T = add('b_tw_h', 1, e2at(l.pos, 6)); e2cast(l, T.pos); e2tr('no Beacon without the path', !T.asun);
  [l, e] = e2game('beast', 'a_lance', 10); T = add('b_tw_h', 1, e2at(l.pos, 1)); G.roll = 6; l.at = 0; e2fix(.5); h = T.hp; attack(l, T); e2unfix();
  e2eq('Lord hits a tower 25% harder (mid, tanked)', h - T.hp, 4000 * 1.4 * 1.25);
  [l, e] = e2game('beast', 'a_lance', 10); l.hp = l.mx - 5000; h = l.hp; clsHook(0, 'begin', army(0)); e2eq('Regrowth x2: extra 800 x Lord life tier (mid 1,008)', l.hp - h, Math.round(800 * 1.26));
  [l, e] = e2game('beast', 'a_lance', 10); T = add('b_tw_h', 1, e2at(l.pos, 2)); h = l.hp; towers(1); e2eq('tower shot on Starbreaker Lord stays true 2,700 (mid)', h - l.hp, 2700);
  [l, e] = e2game('beast', 'a_lance', 16, 1); G.P[0].inv.feather = 1; hurt(l, TOP_HIT, 1); e2tr('Feather: Starbreaker rises', G.U.includes(l)); e2eq('Feather: 30% of path life (late 71,280)', l.hp, Math.round(71280 * .3));
  [l, e] = e2game('beast', 'a_lance', 16); const C1 = add('b_core', 1, e2at(e.pos, 2)); G.P[1].inv.feather = 1; e.pos = e2at(l.pos, 4); e.hp = 5000; e2cast(l, e.pos);
  e2tr('Lance kill on a Lord with a Feather: she rises', G.U.includes(e) && G.P[1].alive && G.P[1].inv.feather === 0);
  [l, e] = e2game('beast', 'a_lance', 22); h = l.hp; seaPhase(); e2eq('Curse on a Nexus-less Starbreaker: 10% of path life, never reduced', h - l.hp, Math.round(l.mx * .1));
}
/* ================= Abductor ================= */
for (const [r, ph] of E2PH) {
  let [l, e] = e2game('beast', 'a_abduct', r); const t = E2AU[ph];
  const c = add('h_carry', 1, e2at(l.pos, 5)), far = add('h_carry', 1, e2at(l.pos, 7)), tw = add('b_tw_h', 1, e2at(l.pos, 4)); e.pos = e2at(l.pos, 4);
  G.turn = 0; G.roll = 6; G.ults = 0; l.at = 0; const S1 = ultSpots(l);
  e2tr(`Tractor range 6, no structures ph${ph}`, S1.includes(c.pos) && S1.includes(e.pos) && !S1.includes(far.pos) && !S1.includes(tw.pos)); e2keep([l, e, c]);
  let h = c.hp; EV = []; e2cast(l, c.pos); e2eq(`Tractor Beam damage 3,200 x tier ph${ph}`, h - c.hp, 8 * S * t);
  e2tr(`pulled beside the Lord ph${ph}`, dist(c.pos, l.pos) === 1); e2tr(`warrior stunned ph${ph}`, c.st === 1 && c.at === 99); e2tr(`ult event path ph${ph}`, e2ult().path === 'a_abduct');
  h = e.hp; e2cast(l, e.pos); e2eq(`Tractor on a Lord: 3,200 x tier - 800 ph${ph}`, h - e.hp, 8 * S * t - 800); e2tr(`Lord pulled, not stunned ph${ph}`, dist(e.pos, l.pos) === 1 && !e.st);
}
{ let [l, e] = e2game('beast', 'a_abduct', 10); const w = add('y_carry', 1, e2at(l.pos, 3)); w.wing = 2; G.roll = 6; G.ults = 0; l.at = 0; e2tr('flying (Fae Flight) units cannot be pulled', !ultSpots(l).includes(w.pos));
  [l, e] = e2game('beast', 'a_abduct', 10); const tw = add('b_tw_a', 0, e2at(l.pos, 2)); const c = add('h_carry', 1, e2at(l.pos, 6, k => dist(k, tw.pos) > 3)); let h = c.hp; e2cast(l, c.pos);
  e2tr('pulled into own tower range', dist(c.pos, tw.pos) <= 3); e2eq('pull trips the Alien tower: 4,800 + 2,700 (mid)', h - c.hp, 4800 + 2700);
  [l, e] = e2game('beast', 'a_abduct', 10); const tk = add('h_tank', 1, e2at(l.pos, 1)); G.roll = 6; l.at = 0; tk.hp = Math.floor(tk.mx / 2) - 1; e2fix(.5); h = tk.hp; attack(l, tk); e2unfix();
  e2eq('Abductor Lord vs warrior below half: 5,600 x 1.5 - 400', h - tk.hp, 5600 * 1.5 - 400);
  tk.hp = tk.mx; l.at = 0; e2fix(.5); h = tk.hp; attack(l, tk); e2unfix(); e2eq('above half: plain 5,600 - 400', h - tk.hp, 5200);
  /* Specimen Jar */
  [l, e] = e2game('beast', 'a_abduct', 16); let v = add('h_carry', 1, e2at(l.pos, 1)); v.hp = 1; G.roll = 6; l.at = 0; attack(l, v); let sk = army(0).filter(u => u.wild);
  e2tr('Specimen Jar: a Lord kill hatches a wild Skitterling', sk.length === 1 && sk[0].k === 'a_jung');
  const T2 = add('b_tw_h', 1, e2at(sk[0].pos, 2, k => dist(k, l.pos) > 3)); e2tr('the Skitterling never tanks', !tanks(sk[0], T2, 0));
  [l, e] = e2game('beast', 'a_abduct', 12); v = add('h_carry', 1, e2at(l.pos, 1)); v.hp = 1; G.roll = 6; l.at = 0; attack(l, v); e2tr('no Jar before round 16', !army(0).some(u => u.wild));
  [l, e] = e2game('beast', 'a_abduct', 16); for (let i = 0; i < 6; i++) { const s = add('a_jung', 0, e2at(l.pos, 4 + (i % 3), k => true)); s.wild = 1 } v = add('h_carry', 1, e2at(l.pos, 1)); v.hp = 1; G.roll = 6; l.at = 0; attack(l, v);
  e2eq('Jar respects HIVE_CAP 6', army(0).filter(u => u.wild).length, 6);
  [l, e] = e2game('beast', 'a_abduct', 16); v = add('h_carry', 1, e2at(l.pos, 2)); const m2 = add('a_carry', 0, e2at(v.pos, 1)); v.hp = 1; G.roll = 6; m2.at = 0; attack(m2, v); e2tr('a warrior kill hatches nothing', !army(0).some(u => u.wild));
  [l, e] = e2game('beast', 'a_abduct', 10); const sw1 = add('h_tank', 1, e2at(l.pos, 10)), tg = add('h_carry', 1, e2at(l.pos, 3)); h = sw1.hp; let ht = tg.hp; e2cast(l, tg.pos);
  e2eq('Tractor Beam: every other enemy takes the half sweep (mid 1,200 - 400)', h - sw1.hp, 800); e2eq('the pulled target takes only the beam (mid 4,800)', ht - tg.hp, 4800);
  [l, e] = e2game('beast', 'a_abduct', 10); const bc = add('h_carry', 1, e2at(l.pos, 4)), bt = add('h_tank', 1, e2at(l.pos, 3)); G.roll = 6; G.ults = 0; l.at = 0;
  e2eq('Abductor bot pulls the carry, not the tank', clsHook(0, 'bot', ultSpots(l), [bc, bt]), bc.pos);
}
/* ================= Hive Overmind ================= */
for (const [r, ph] of E2PH) {
  let [l, e] = e2game('beast', 'a_hive', r); const t = E2AU[ph];
  const a3 = add('a_carry', 0, e2at(l.pos, 3)), a4 = add('a_carry', 0, e2at(l.pos, 4)); a3.hp = a4.hp = 100; l.hp = l.mx - 9000; let h3 = a3.hp, h4 = a4.hp, hl = l.hp;
  clsHook(0, 'begin', army(0)); e2eq(`Psionic Link: +400 x life tier at 3 tiles ph${ph}`, a3.hp - h3, Math.round(400 * E2HP[ph])); e2eq(`nothing at 4 tiles ph${ph}`, a4.hp - h4, 0); e2eq(`Lord gets it too ph${ph}`, l.hp - hl, Math.round(400 * E2LH[ph]));
  const c = add('h_carry', 1, e2at(l.pos, 9)); a3.hp = a4.hp = 100; l.hp = l.mx - 9000; let hc = c.hp, he = e.hp; h3 = a3.hp; hl = l.hp; l.hr = null; EV = []; e2cast(l, c.pos);
  e2eq(`Signal Storm: 1,067 x tier on a warrior ph${ph}`, hc - c.hp, Math.round(1600 / 1.5 * t)); e2eq(`on a Lord minus 800 ph${ph}`, he - e.hp, Math.round(1600 / 1.5 * t) - 800);
  e2eq(`every unit heals 1,600 x ult tier ph${ph}`, a3.hp - h3, Math.round(1600 * t)); e2eq(`the Lord heals through healCls ph${ph}`, l.hp - hl, Math.round(1600 * t)); e2tr(`ult event path ph${ph}`, e2ult().path === 'a_hive');
}
{ let [l, e] = e2game('beast', 'a_hive', 10); const T = add('b_tw_h', 1, e2at(l.pos, 8)), sk = add('a_jung', 0, e2at(T.pos, 2)); sk.wild = 1; let h = T.hp; e2cast(l, T.pos);
  e2eq('Signal Storm on a tower, only a summon in range: 70% cut stays', h - T.hp, Math.round(1600 * .3));
  [l, e] = e2game('beast', 'a_hive', 16, 1); const N = built(0, 'b_core')[0]; l.pos = e2at(N.pos, 1); l.hp = 20000; l.hr = null; e2cast(l, e.pos); e2cast(l, e.pos);
  e2eq('two Storms in a round: Lord heals at most CLS_HEAL 4,000', l.hp - 20000, 4000); h = l.hp; fountains(); e2eq('fountain still heals past the cap (late 1,400)', l.hp - h, 1400);
  [l, e] = e2game('beast', 'a_hive', 16); const w2 = add('a_tank', 0, e2at(l.pos, 2)), w3 = add('a_tank', 0, e2at(l.pos, 3)); let a = w2.hp, b = w3.hp; hurt(w2, 10000, 1); hurt(w3, 10000, 1);
  e2eq('Hivemind: warrior within 2 takes 15% less', a - w2.hp, 8500); e2eq('Hivemind: none at 3', b - w3.hp, 10000);
  e2keep([l, e, w2]); const T3 = add('b_tw_h', 1, e2at(w2.pos, 1)); a = w2.hp; towers(1); e2eq('Hivemind never cuts a tower shot (true 3,600)', a - w2.hp, 3600);
  [l, e] = e2game('beast', 'a_hive', 12); const w4 = add('a_tank', 0, e2at(l.pos, 2)); a = w4.hp; hurt(w4, 10000, 1); e2eq('no Hivemind before round 16', a - w4.hp, 10000);
}
/* ================= Riftwarden ================= */
for (const [r, ph] of E2PH) {
  let [l, e] = e2game('mage', 'm_rift', r); const t = E2MU[ph];
  const k = e2at(l.pos, 9); const T = add('b_tw_h', 1, e2at(k, 2)), c = add('h_carry', 1, e2at(k, 1, x => dist(x, T.pos) !== 0)), al = add('m_tank', 0, e2at(l.pos, 2));
  let ht = T.hp, hc = c.hp; EV = []; e2cast(l, k);
  e2eq(`Siege Gate on a tower: 6,800 x tier ph${ph}`, ht - T.hp, 20 * S * t); e2eq(`stars on a warrior as Star Gate ph${ph}`, Math.min(hc, 20 * S * t), hc - Math.max(0, c.hp));
  e2tr(`group warped ph${ph}`, l.pos === k && dist(al.pos, k) <= 2); e2tr(`ult event path ph${ph}`, e2ult().path === 'm_rift');
  [l, e] = e2game('mage', 'm_rift', r); const k2 = e2at(l.pos, 9); const N = add('b_core', 1, e2at(k2, 2)); const hn = N.hp; e2cast(l, k2); e2eq(`Siege Gate on a Nexus: half ph${ph}`, hn - N.hp, 20 * S * t * .5);
}
{ let [l, e] = e2game('mage', 'm_rift', 16); const k = e2at(l.pos, 9); const N = add('b_core', 1, e2at(k, 2)); N.hp = 15000; N.forted = 1; N.fort = { t: 3, sh: 0 }; let h = N.hp; e2cast(l, k);
  e2eq('Siege Gate vs Last Stand Nexus (late): 12,800 x 0.5 x 0.6', h - N.hp, 12800 * .5 * .6);
  [l, e] = e2game('mage', 'm_rift', 16); const k2 = e2at(l.pos, 9); const T = add('b_tw_h', 1, e2at(k2, 2)); e2cast(l, k2); e2tr('Collapse sunders the tower', T.msun && T.msun.r === 18); e2eq('Collapse: +20% from your side', clsHook(0, 'dealMul', T), 1.2);
  [l, e] = e2game('mage', null, 10); const k3 = e2at(l.pos, 9); const T2 = add('b_tw_h', 1, e2at(k3, 2)); h = T2.hp; e2cast(l, k3); e2eq('plain Star Gate never hits structures', h - T2.hp, 0);
  [l, e] = e2game('mage', 'm_rift', 10); const T3 = add('b_tw_h', 1, e2at(l.pos, 5)), w2 = add('m_tank', 0, e2at(l.pos, 2)), w3 = add('m_tank', 0, e2at(l.pos, 3));
  e2eq('Riftwarden: Lord vs tower x1.25', clsHook(0, 'hitMul', l, T3), 1.25); e2eq('warrior within 2 vs tower x1.25', clsHook(0, 'hitMul', w2, T3), 1.25); e2eq('warrior at 3: x1', clsHook(0, 'hitMul', w3, T3) ?? 1, 1); e2eq('vs warriors: x1', clsHook(0, 'hitMul', l, e) ?? 1, 1);
  const e0 = G.P[0].e; clsHook(0, 'begin', army(0)); e2eq('Leyline Tap: +10 energy a turn', G.P[0].e - e0, 10);
  [l, e] = e2game('mage', 'm_rift', 10); add('m_tank', 0, e2at(l.pos, 1)); const T4 = add('b_tw_h', 1, e2at(l.pos, 9)); G.roll = 6; G.ults = 0; l.at = 0; e2eq('Riftwarden bot: small company falls back to the race default', clsHook(0, 'bot', ultSpots(l), [T4, e]) === undefined ? 1 : 0, 1);
}
/* ================= Starblade ================= */
for (const [r, ph] of E2PH) {
  let [l, e] = e2game('mage', 'm_blink', r); const t = E2MU[ph];
  const al = add('m_tank', 0, e2at(l.pos, 1)), k = e2at(l.pos, 7), far = e2at(l.pos, 9); G.turn = 0; G.roll = 6; G.ults = 0; l.at = 0; const S1 = ultSpots(l);
  e2tr(`Blink range 8 ph${ph}`, S1.includes(k) && !S1.includes(far));
  const v1 = add('h_tank', 1, e2at(k, 1)), v2 = add('h_tank', 1, e2at(k, 2, x => dist(x, v1.pos) > 0)); const ap = al.pos; let h1 = v1.hp, h2 = v2.hp; EV = []; e2cast(l, k);
  e2eq(`Blink Strike: 9,600 x tier - 400 beside ph${ph}`, h1 - v1.hp, 24 * S * t - 400); e2eq(`radius 1 only ph${ph}`, h2 - v2.hp, 0); e2tr(`stunned ph${ph}`, v1.st === 1);
  e2tr(`only the Lord moves ph${ph}`, l.pos === k && al.pos === ap); e2tr(`she keeps her attack ph${ph}`, l.at === 0 && targets(l).includes(v1)); e2tr(`ult event path ph${ph}`, e2ult().path === 'm_blink');
}
{ let [l, e] = e2game('mage', 'm_blink', 10); const k = e2at(l.pos, 7); const T = add('b_tw_h', 1, e2at(k, 3, x => dist(x, l.pos) > 3)); let h = l.hp; e2cast(l, k);
  e2eq('landing in tower reach trips it: true 2,700 (mid)', h - l.hp, 2700);
  [l, e] = e2game('mage', 'm_blink', 10); const v = add('h_tank', 1, e2at(l.pos, 1)); G.roll = 6; l.at = 0; e2fix(.5); h = v.hp; attack(l, v); e2unfix(); e2eq('Starblade Lord vs warrior x1.15 (mid)', h - v.hp, Math.round(5600 * 1.15) - 400);
  e2eq('no bonus on structures', clsHook(0, 'hitMul', l, add('b_tw_h', 1, e2at(l.pos, 5))), 1);
  [l, e] = e2game('mage', 'm_blink', 16); l.hp = 20000; l.hr = null; const k2 = e2at(l.pos, 6); const x1 = add('h_tank', 1, e2at(k2, 1)), x2 = add('h_tank', 1, e2at(k2, 1, q => q !== x1.pos)); e2cast(l, k2);
  e2eq('Event Horizon: 3,000 per stun, capped 4,000', l.hp - 20000, 4000); e2eq('Lord vs stunned x1.15 x1.3', clsHook(0, 'hitMul', l, x1), 1.15 * 1.3);
  const mw = add('m_carry', 0, e2at(x1.pos, 2)); e2eq('warrior vs stunned x1.3', clsHook(0, 'hitMul', mw, x1), 1.3); x1.st = 0; e2eq('not stunned: x1', clsHook(0, 'hitMul', mw, x1), 1);
  [l, e] = e2game('mage', 'm_blink', 16); G.turn = 0; G.roll = 6; G.ults = 0; G.xult = 1; l.at = 0; ult(l, e2at(l.pos, 5)); ult(l, e2at(l.pos, 4)); e2eq('Second Dawn: two Blinks, still one attack', l.at, 0);
  G.P[0].inv.gate = 1; add('b_barr', 0, e2at(l.pos, 6)); e2tr('Blood Gate after a Blink follows the existing relic rule (open question)', gateSpots().length > 0);
  [l, e] = e2game('mage', 'm_blink', 10); G.roll = 6; G.ults = 0; l.at = 0; e2eq('Blink bot holds with nothing to strike', clsHook(0, 'bot', ultSpots(l), [e]) === null ? 1 : 0, 1);
  e.pos = e2at(l.pos, 6); e.hp = 3000; const bb = clsHook(0, 'bot', ultSpots(l), [e]); e2tr('Blink bot lands beside a dying Lord', bb !== null && dist(bb, e.pos) === 1);
}
/* ================= Chronomancer ================= */
for (const [r, ph] of E2PH) {
  let [l, e] = e2game('mage', 'm_chrono', r); const t = E2MU[ph];
  const a1 = add('m_carry', 0, e2at(l.pos, 2)), a2 = add('m_carry', 0, e2at(l.pos, 3)); a1.hp = Math.round(a1.mx * .3); a2.hp = Math.round(a2.mx * .6); let h1 = a1.hp, h2 = a2.hp;
  clsHook(0, 'begin', army(0)); e2eq(`Borrowed Time: most wounded ally heals 2,000 x life tier ph${ph}`, a1.hp - h1, Math.min(a1.mx - h1, Math.round(2000 * E2HP[ph]))); e2eq(`only one ally ph${ph}`, a2.hp - h2, 0);
  const k = e2at(l.pos, 9), v = add('h_tank', 1, e2at(k, 2)); let hv = v.hp; EV = []; e2cast(l, k);
  e2eq(`Stasis Gate stars: 4,080 x ... - 400 ph${ph}`, hv - v.hp, Math.round(12 * S * t) - 400); e2tr(`stunned ph${ph}`, v.st === 1);
  e2tr(`company shielded 3,000 ph${ph}`, a1.sh === 3000 && (ph === 2 ? l.sh === 8000 : l.sh === 3000)); e2tr(`ult event path ph${ph}`, e2ult().path === 'm_chrono');
}
{ let [l, e] = e2game('mage', 'm_chrono', 10); const a = add('m_tank', 0, e2at(l.pos, 2)); e2cast(l, e2at(l.pos, 9)); let h = a.hp; hurt(a, 3000 + 0, 1);
  e2tr('shield soaks a normal blow', a.hp === h && a.sh === 0);
  e2keep([l, e]); const T = add('b_tw_h', 1, e2at(l.pos, 2)); h = l.hp; towers(1); e2eq('tower true damage ignores the shield (2,700 mid)', h - l.hp, 2700);
  [l, e] = e2game('mage', 'm_chrono', 16); const e0 = G.P[0].e; e2cast(l, e2at(l.pos, 9)); e2eq('Time Ward: 15 energy back', G.P[0].e - e0, 15); e2eq('Time Ward: Lord shield 8,000', l.sh, 8000);
  [l, e] = e2game('mage', 'm_chrono', 12); e2cast(l, e2at(l.pos, 9)); e2eq('no Time Ward before round 16', l.sh, 3000);
  [l, e] = e2game('mage', 'm_chrono', 21); e2keep([l]); e2cast(l, e2at(l.pos, 9)); h = l.hp; G.round = 22; seaPhase(); e2eq('Curse on a Nexus-less Chronomancer is never soaked by her shields', h - l.hp, Math.round(l.mx * .1));
  [l, e] = e2game('mage', 'm_chrono', 21, 1); e2keep([l, built(0, 'b_core')[0]]); e2cast(l, e2at(l.pos, 9)); G.round = 22; seaPhase(); e2eq('with a Nexus her shield stays (only the Nexus bleeds)', l.sh, 8000);
}
/* ================= bots, picks, save ================= */
{ newGame([{ n: 'A', rc: 'beast', bot: 1 }, { n: 'M', rc: 'mage', bot: 1 }, { n: 'H', rc: 'human' }]); G.round = 8; G.turn = 0; botStep(); G.turn = 1; botStep();
  e2tr('Alien bot picks an Alien path', CLS[G.P[0].cls]?.rc === 'beast'); e2tr('Mage bot picks a Mage path', CLS[G.P[1].cls]?.rc === 'mage');
  const e2pk = () => { const n = {}; for (let i = 0; i < 200; i++) for (const j of [0, 1]) { const k = botPickCls(j); n[k] = (n[k] || 0) + 1 } return n };
  let n = e2pk(); e2tr('small armies: bots pick the Assassin paths (' + JSON.stringify(n) + ')', n.a_abduct > 150 && n.m_blink > 150);
  for (const o of [0, 1]) for (let i = 0; i < 6; i++) add(o ? 'm_tank' : 'a_tank', o, e2at(lordOf(o).pos, 2 + (i % 3)) ?? e2free()[0]);
  for (let i = 0; i < 6; i++) add('h_tank', 2, e2free()[i * 7]); n = e2pk(); e2tr('big armies: bots pick the Support paths (' + JSON.stringify(n) + ')', n.a_hive > 150 && n.m_chrono > 150);
  let [l, e] = e2game('beast', 'a_lance', 10); const T = add('b_tw_h', 1, e2at(l.pos, 5)); e.pos = e2at(l.pos, 6); e.hp = 2000; G.roll = 6; G.ults = 0; l.at = 0;
  e2eq('Lance bot finishes a dying Lord over a tower', clsHook(0, 'bot', ultSpots(l), [T, e]), e.pos);
  [l, e] = e2game('beast', 'a_hive', 10); G.roll = 6; G.ults = 0; l.at = 0; e2tr('Hive bot always casts', clsHook(0, 'bot', ultSpots(l), [e]) !== undefined);
  [l, e] = e2game('beast', 'a_lance', 16); const T2 = add('b_tw_h', 1, e2at(l.pos, 6)); e2cast(l, T2.pos); const js = JSON.parse(JSON.stringify(G)); e2tr('save keeps the sunder mark', js.U.find(u => u.id === T2.id).asun.r === 18);
}
print(`asc_e2 tests: ${e2ok} ok, ${e2bad} failed`);
