/* AoE preview checks: the ground areaOf / ultArea show before a tap must match what the cast really strikes.
   Run: jsc core.js research/ascendancy-poc-tests/aoe.js
   For every race and every path, a crowded board (tough enemy warriors on most tiles near the Lord, a few allies) is rebuilt for each
   sampled target tile; the ult is cast and every enemy that got a hurt / stun / soak / ward / egg event (or, for the Theater, the threaded
   list) must stand on a previewed tile, and for the area ults every enemy standing on a main tile must have been struck */
var module = undefined;
var aoOk = 0, aoBad = 0; const aoTr = (n, c) => { if (c) aoOk++; else { aoBad++; print('FAIL ' + n) } };
const aoLand = () => G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k));
const aoOpen = () => aoLand().find(k => [...NB[k], ...NB[k].flatMap(x => NB[x])].every(x => G.t[x] === LAND) && dist(k, MID) >= 6);
const AFX = ['hurt', 'stun', 'venom', 'ward', 'egg'];
/* a crowded board: me = seat 0 of race rc (with path id), foes (seat 1, human) on 3 tiles of 5 within 6 of the Lord, allies on a few */
let aoSeed = 1; const aoRnd = () => (aoSeed = (aoSeed * 16807) % 2147483647) / 2147483647; Math.random = aoRnd; /* seeded: a rebuilt board is the same board */
function aoBoard(rc, id, dice) {
  aoSeed = 12345; newGame([{ n: 'A', rc }, { n: 'B', rc: 'human' }]); G.round = id ? 8 : 5; G.turn = 0; phaseTurn(); if (id) aoTr(`${id}: ascend`, ascend(0, id));
  const L = lordOf(0), E = lordOf(1); G.U = [L, E]; const c = aoOpen(); L.pos = c; E.pos = aoLand().find(k => dist(k, c) >= 14);
  for (const k of aoLand()) { const d = dist(k, c); if (d > 6) continue; const h = (k * 7 + 3) % 10;
    if (h < 6) { const v = add('h_tank', 1, k); v.hp = v.mx = 5e6 } else if (h === 9 && d <= 3) { const a = add('h_tank', 0, k); a.mx = 5e6; a.hp = 1e6 } }
  G.turn = 0; G.dice = dice || [3, 3]; G.roll = G.dice.reduce((a, b) => a + b, 0); G.ults = 0; G.xult = 0; L.at = 0; L.mv = 0; L.hp = L.mx; EV = []; return L }
/* tiles to try: the spots nearest the Lord, plus a few further out */
const aoPick = (L, n = 5) => { const S1 = ultSpots(L).slice().sort((a, b) => dist(a, L.pos) - dist(b, L.pos) || a - b); const f = S1.filter((x, i) => i % 7 === 3); return [...new Set([...S1.slice(0, n), ...f.slice(0, 3)])] };
/* mode: 'full' (every enemy on a main tile is struck), 'sub' (struck enemies stand on previewed tiles), 'ally' (no enemy struck) */
function aoCheck(name, rc, id, mode, o = {}) {
  let L = aoBoard(rc, id, o.dice); const K = aoPick(L, o.n); aoTr(`${name}: has spots`, K.length > 0); let n = 0;
  for (const k of K) { L = aoBoard(rc, id, o.dice); const A = ultArea(L, k); if (!A) { aoTr(`${name} @${k}: preview exists`, 0); continue }
    const pos0 = new Map(G.U.map(u => [u.id, u.pos])), foes = new Set(G.U.filter(u => u.o === 1).map(u => u.id)); EV = [];
    if (!ult(L, k)) { aoTr(`${name} @${k}: cast`, 0); continue }
    if (o.after) o.after(L);
    const ue = EV.find(e => e.t === 'ult'), struck = new Set(o.threads ? ue.hits.map(h => h[0]) : EV.filter(e => AFX.includes(e.t) && foes.has(e.u)).map(e => e.u));
    const on = new Set([...A.a, ...A.b]), main = new Set(A.a);
    const out = [...struck].filter(i => !on.has(pos0.get(i)));
    aoTr(`${name} @${k}: struck units stand on the preview (${out.length} outside)`, out.length === 0);
    if (mode === 'full') { const miss = [...foes].filter(i => main.has(pos0.get(i)) && !struck.has(i)); aoTr(`${name} @${k}: every enemy on the preview is struck (${miss.length} missed)`, miss.length === 0) }
    if (mode === 'ally') aoTr(`${name} @${k}: friendly preview strikes no enemy`, struck.size === 0 && A.g === 1);
    if (o.tgt) aoTr(`${name} @${k}: the target is struck`, [...pos0].some(([i, p]) => p === k && struck.has(i)));
    n++ }
  return n }
const BASE = { human: 'full', demon: 'full', beast: 'full', mage: 'full', dino: 'ally', fish: 'full', fairy: 'ally', wyrm: 'full', mech: 'full', elf: 'full', reaper: 'full', puppet: 'full', ghost: 'full' };
const PATH = { h_duelist: 'full', d_reaper: 'sub', d_covenant: 'full', d_tyrant: 'full', z_titan: 'sub', z_apex: 'full', z_nest: 'full', y_briar: 'sub', y_moon: 'ally', y_queen: 'ally', w_assassin: 'sub', a_lance: 'full', a_abduct: 'full' };
const OPT = { puppet: { threads: 1 }, p_marshal: { threads: 1 }, p_loom: { threads: 1 }, p_razor: { threads: 1 }, d_reaper: { tgt: 1 }, w_assassin: { tgt: 1 } };
for (const rc of Object.keys(SKIN)) {
  aoCheck(`${rc} base`, rc, null, BASE[rc], OPT[rc]);
  for (const id of pathsOf(rc)) aoCheck(id, rc, id, PATH[id] || BASE[rc], OPT[id] || (rc === 'puppet' ? { threads: 1 } : {}));
}
/* Cross of Ruin: a bare 6 */
aoCheck('human Cross of Ruin', 'human', null, 'full', { dice: [6] });
/* Briar Fortress: the thorns land at the start of her next turn, on the previewed ring */
{ const L = aoBoard('fairy', 'y_briar'); const A = ultArea(L, L.pos); ult(L, L.pos); const pos0 = new Map(G.U.map(u => [u.id, u.pos])); EV = []; briarTurn(L, army(0));
  const hit = EV.filter(e => e.t === 'hurt' && pos0.has(e.u)).map(e => pos0.get(e.u)), foesNB = G.U.filter(u => u.o === 1 && A.a.includes(u.pos)).map(u => u.pos);
  aoTr('Briar thorns strike exactly the previewed ring', hit.length > 0 && hit.every(k => A.a.includes(k)) && foesNB.every(k => hit.includes(k))) }
/* Sanctuary: allies healed stand within the previewed circle */
{ let L = aoBoard('fairy', 'y_queen'); const K = ultSpots(L); for (const k of K.slice(0, 4)) { L = aoBoard('fairy', 'y_queen'); const A = ultArea(L, k), pos0 = new Map(G.U.map(u => [u.id, u.pos])); EV = []; ult(L, k);
  const healed = EV.filter(e => e.t === 'heal').map(e => pos0.get(e.u));
  aoTr(`Sanctuary @${k}: heals land on the preview`, healed.every(p => A.a.includes(p))) } }
/* ULT button: a fixed ult shows the same ground from any spot */
for (const [rc, id] of [['dino', null], ['fairy', null], ['fish', null], ['beast', null], ['dino', 'z_nest'], ['fairy', 'y_briar'], ['beast', 'a_hive'], ['dino', 'z_titan']]) {
  const L = aoBoard(rc, id), S1 = ultSpots(L), f = ultFixed(L), a0 = JSON.stringify(ultArea(L, S1[0]));
  aoTr(`${rc} ${id || 'base'}: fixed ult, same area from every spot`, f && S1.every(k => JSON.stringify(ultArea(L, k)) === a0)) }
for (const [rc, id] of [['mage', null], ['wyrm', null], ['elf', null], ['ghost', null], ['dino', 'z_apex'], ['fairy', 'y_queen'], ['mech', null]]) aoTr(`${rc} ${id || 'base'}: targeted ult is not fixed`, !ultFixed(aoBoard(rc, id)));
/* not a spot: no preview */
{ const L = aoBoard('mage'); aoTr('no preview off the spots', ultArea(L, L.pos) === null); G.ults = 9; aoTr('no preview when the ult is spent', ultArea(L, ultSpots(L)[0] ?? L.pos) === null) }

/* ---------- items and the Star Spire ---------- */
/* bomb: every non-Lord unit on the blast area is struck (own too), nothing else */
{ for (let i = 0; i < 6; i++) { const L = aoBoard('human'); G.P[0].inv.bomb = 1; const B = bombSpots(), k = B[(i * 5) % B.length], A = areaOf('bomb', null, k), pos0 = new Map(G.U.map(u => [u.id, u.pos])); EV = [];
    aoTr('bomb: preview', !!A); bomb(k); const hit = new Set(EV.filter(e => e.t === 'hurt').map(e => e.u)), want = [...pos0].filter(([id, p]) => A.a.includes(p) && id !== L.id && id !== lordOf(1).id).map(([id]) => id);
    aoTr(`bomb @${k}: struck = units on the preview`, [...hit].every(id => A.a.includes(pos0.get(id))) && want.every(id => hit.has(id))) }
  const L = aoBoard('human'); G.P[0].inv.bomb = 1; aoTr('bomb: no preview out of reach', areaOf('bomb', null, aoLand().find(k => dist(k, L.pos) > 3)) === null) }
/* Sky Raid: bombs at the start of the next turn on every enemy within 2 */
{ for (let i = 0; i < 4; i++) { const L = aoBoard('human'); G.P[0].inv.raid = 1; const k = aoLand().concat(G.U.filter(u => u.o === 1).map(u => u.pos)).filter(x => dist(x, L.pos) <= 5)[i * 3], A = areaOf('raid', null, k), pos0 = new Map(G.U.map(u => [u.id, u.pos]));
    aoTr('raid: preview', !!A); raid(k); EV = []; raids(0); const hit = new Set(EV.filter(e => e.t === 'hurt').map(e => e.u)), want = [...pos0].filter(([id, p]) => A.a.includes(p) && G.U.find(u => u.id === id)?.o === 1).map(([id]) => id);
    aoTr(`raid @${k}: struck = enemies on the preview`, hit.size > 0 && [...hit].every(id => A.a.includes(pos0.get(id))) && want.every(id => hit.has(id))) } }
/* Star Spire: the tile and the two beside it, as shoot() picks them */
{ for (let i = 0; i < 4; i++) { const L = aoBoard('mage'); const b = add('b_spire', 0, aoLand().find(k => dist(k, L.pos) >= 8)); G.P[0].e = 200; b.at = 0; b.cd = 0;
    const k = G.U.filter(u => u.o === 1 && u.k !== 'lord')[i * 4].pos, A = areaOf('spire', b, k), pos0 = new Map(G.U.map(u => [u.id, u.pos])); EV = [];
    aoTr('spire: preview of 3 tiles', !!A && A.a.length === 3); aoTr('spire: shot', shoot(b, k));
    const hit = new Set(EV.filter(e => e.t === 'hurt').map(e => e.u)), want = [...pos0].filter(([id, p]) => A.a.includes(p) && G.U.find(u => u.id === id)?.o === 1).map(([id]) => id);
    aoTr(`spire @${k}: struck = enemies on the preview`, hit.size > 0 && [...hit].every(id => A.a.includes(pos0.get(id))) && want.every(id => hit.has(id))) } }
/* Blood gate: the landing tile; potion and Second Dawn: the Lord */
{ const L = aoBoard('human'); G.P[0].inv.gate = 1; add('b_farm', 0, aoLand().find(k => dist(k, L.pos) >= 8 && NB[k].some(x => G.t[x] === LAND && !at(x)))); const g = gateSpots()[0]; const A = areaOf('gate', null, g); gate(g); aoTr('gate: preview is where the Lord lands', A && A.a.length === 1 && L.pos === g && A.g === 1) }
{ const L = aoBoard('human'); aoTr('potion: the Lord', areaOf('potion', null)?.a[0] === L.pos); aoTr('die: no preview', areaOf('die', null) === null) }

print(`aoe: ${aoOk} ok, ${aoBad} failed`);
