/* args: firstSeed count seats(5 or 6). Seeded Math.random, all-bot games on the six-seat hall, random races. Run from the repo root: jsc core.js research/ascendancy-poc-tests/sim6.js -- 1 5 6 */
const S0 = +arguments[0], N = +arguments[1], NS = +(arguments[2] || 6);
let st = 1; Math.random = () => { st |= 0; st = st + 0x6D2B79F5 | 0; let t = Math.imul(st ^ st >>> 15, 1 | st); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
for (let g = 0; g < N; g++) {
  const seed = S0 + g; st = seed * 7919 + 13; const t0 = Date.now();
  const L = Object.keys(RACE).sort(() => Math.random() - .5).slice(0, NS);
  let err = null, steps = 0;
  try { newGame(L.map((rc, i) => ({ n: 'B' + i, bot: 1, rc }))); while (G.over === null && G.round < 80 && steps++ < 400000) { EV = []; if (!botStep()) endTurn() } } catch (e) { err = e + ' ' + (e.stack || '').split('\n')[0] }
  print(JSON.stringify({ seed, rc: L, over: G.over, win: G.over !== null ? G.P[G.over].rc : null, round: G.round, steps, out: G.P.map(p => p.out || 0), ms: Date.now() - t0, err }));
}
