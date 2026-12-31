/* Six seats and the Great Hexagon Hall. Run from the repo root: jsc core.js research/ascendancy-poc-tests/six.js */
let ok = 0, bad = 0; const chk = (name, v) => { if (v) ok++; else { bad++; print('FAIL ' + name) } };
let st = 4242; Math.random = () => { st |= 0; st = st + 0x6D2B79F5 | 0; let t = Math.imul(st ^ st >>> 15, 1 | st); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const seats = n => [...Array(n)].map((_, i) => ({ n: 'B' + i, bot: 1, rc: Object.keys(RACE)[i] }));
const small = { W, H, MID, HOME: [...HOME], NB: NB.length };
for (let g = 0; g < 8; g++) {
  newGame(seats(6));
  chk('big hall size', W === 37 && H === 37 && BIG && G.map === 6 && NB.length === W * H && G.t.length === W * H);
  /* placement: six distinct homes, all 14 from the middle, each 14 from both neighbours */
  const hs = G.P.map(p => p.home);
  chk('six distinct homes', new Set(hs).size === 6 && hs.every(h => HOME.includes(h)));
  chk('homes 14 from the middle', HOME.every(h => dist(h, MID) === SIX.RH));
  chk('neighbours 14 apart', HOME.every((h, i) => dist(h, HOME[(i + 1) % 6]) === SIX.RH));
  chk('seats sit round the ring in turn order', hs.every((h, i) => dist(h, hs[(i + 1) % 6]) === SIX.RH));
  /* the map turns onto itself: every tile type matches 60 degrees round */
  chk('map six-fold symmetric', G.t.every((x, k) => x === VOID || G.t[rot(k, 1)] === x));
  chk('camps six-fold symmetric ' + G.camps.length, G.camps.length === 18 && G.camps.every(c => G.camps.some(d => d.k === rot(c.k, 1) && d.kind === c.kind)));
  /* every seat gets the same base: Nexus, Lord, Barracks, the same wall, a chest 3 tiles out */
  /* same layout turned to the first home: Nexus, Lord, Barracks and the wall ring plus its race gate (the gate width is a race stat) */
  const shape = i => { const n = HOME.indexOf(G.P[i].home); return { lord: rot(lordOf(i).pos, -n), barr: rot(built(i, 'b_barr')[0].pos, -n), ring: mine(i).filter(u => u.wall).length + KIND['b_wall_' + G.P[i].rc].gap, gate: HOME[0] } };
  const p0 = JSON.stringify(shape(0)); chk('same base at every home ' + p0, G.P.every((p, i) => JSON.stringify(shape(i)) === p0) && G.P.every((p, i) => built(i, 'b_core').length === 1));
  chk('one chest per home', G.chest.length === 6 && HOME.every(h => G.chest.some(k => dist(k, h) === 3)));
  chk('zone the same size as the old hall', G.zone.length === 37);
  /* every Nexus can be reached on foot from the middle through its wall gate, walking round all structures */
  const block = new Set(G.U.filter(u => isB(u)).map(u => u.pos)), seen = new Set([MID]), q = [MID];
  while (q.length) for (const m of NB[q.pop()]) if (!seen.has(m) && G.t[m] === LAND && !block.has(m)) { seen.add(m); q.push(m) }
  chk('all six Nexuses reachable', G.P.every((p, i) => NB[built(i, 'b_core')[0].pos].some(k => seen.has(k))));
  chk('all floor joined', joined(G.t));
  chk('four Hell corners, symmetric', corners().length === 4 && corners().every(k => dist(k, MID) === SIX.R));
}
/* turn rotation and elimination */
newGame(seats(6)); const order = []; for (let i = 0; i < 12; i++) { order.push(G.turn); G.roll = 1; endTurn() }
chk('turns go 0..5 twice ' + order, order.join() === '0,1,2,3,4,5,0,1,2,3,4,5' && G.round === 3);
const slay = i => { G.P[i].inv.feather = 0; kill(lordOf(i), (i + 1) % 6) };
slay(2); slay(4); chk('two fallen', G.P.filter(p => p.alive).length === 4 && !mine(2).length && !mine(4).length && G.over === null);
const o2 = []; for (let i = 0; i < 8; i++) { o2.push(G.turn); G.roll = 1; endTurn() } chk('fallen seats skipped ' + o2, !o2.includes(2) && !o2.includes(4) && new Set(o2).size === 4);
const pay = [0, 1, 3, 5].map(i => income(i)).sort((a, b) => a - b); chk('pay with four alive keeps the old steps ' + pay, pay.join() === '40,80,120,160' || new Set(pay).size < 4);
slay(0); slay(1); slay(3); chk('last one standing wins', G.over === 5 && G.P.filter(p => p.alive).length === 1);
/* six alive: the same 160..40 spread */
newGame(seats(6)); G.P.forEach((p, i) => { p.g = 1000 + i * 100 }); const p6 = G.P.map((p, i) => income(i)).sort((a, b) => a - b);
chk('six-seat pay 40..160 ' + p6, p6[0] === 40 && p6[5] === 160 && p6.reduce((a, b) => a + b) === 600);
/* five seats: five of the six homes, one left empty */
newGame(seats(5)); chk('five seats on the big hall', BIG && W === 37 && new Set(G.P.map(p => p.home)).size === 5 && G.P.slice(0, 4).every((p, i) => dist(p.home, G.P[i + 1].home) === SIX.RH));
/* a saved six-seat game reopens on its own hall, and the old hall comes back untouched afterwards */
const six = JSON.parse(JSON.stringify(G)); newGame(seats(4));
chk('back to the old hall', !BIG && W === small.W && H === small.H && MID === small.MID && HOME.join() === small.HOME.join() && NB.length === small.NB && !G.map);
mapOf(six); chk('mapOf: six', BIG && W === 37 && NB.length === 37 * 37); mapOf(G); chk('mapOf: four', !BIG && W === 30);
for (const n of [2, 3, 4]) { newGame(seats(n)); chk(n + ' seats keep the old hall', !BIG && W === 30 && G.t.length === 30 * 27 && !G.map) }
print(`six seat tests: ${ok} ok, ${bad} failed`);
