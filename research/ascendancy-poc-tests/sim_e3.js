var module = undefined;
/* run: jsc core.js sim_e3.js -- firstSeed count mode   (mode 1: Dino/Leviathan paths forced by seed, 0: bot picks, 2: Ascendancy off). Aggregate with agg_e3.py */
/* args: firstSeed count force(0|1). seats: dino, fish + 2 of the other 5 races, shuffled. force: dino/fish paths cycle by game */
const S0 = +arguments[0], N = +arguments[1], FORCE = +arguments[2];
let st = 1; const rng = () => { st |= 0; st = st + 0x6D2B79F5 | 0; let t = Math.imul(st ^ st >>> 15, 1 | st); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
Math.random = rng; const pick0 = botPickCls; let want = {};
botPickCls = me => want[G.P[me].rc] || pick0(me);
const ZP = ['z_titan', 'z_apex', 'z_nest'], FP = ['f_tide', 'f_abyss', 'f_oracle'];
for (let g = 0; g < N; g++) {
  const seed = S0 + g; st = seed * 7919 + 13;
  const others = ['human', 'demon', 'beast', 'mage', 'fairy'].sort(() => rng() - .5).slice(0, 2), rcs = ['dino', 'fish', ...others].sort(() => rng() - .5);
  want = FORCE ? { dino: ZP[seed % 3], fish: FP[Math.floor(seed / 3) % 3] } : {};
  newGame(rcs.map((rc, i) => ({ n: "B" + i, bot: 1, rc }))); if (FORCE === 2) G.asc = 0; let steps = 0, err = null; const ults = {};
  try { while (G.over === null && G.round < 60 && steps++ < 200000) { EV = []; if (!botStep()) endTurn(); for (const e of EV) if (e.t === 'ult' && e.path) ults[e.path] = (ults[e.path] || 0) + 1 } } catch (x) { err = String(x) + ' ' + (x.stack || '').split('\n')[0] }
  print(JSON.stringify({ seed, rc: rcs, cls: G.P.map(p => p.cls || null), end: G.round, win: G.over !== null ? G.over : null, err, ults, steps }));
}
