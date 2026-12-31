var module = undefined;
/* args: firstSeed count mode(force|nat). Seats: Human, Demon, Fairy + one of Alien/Mage/Dino/Leviathan, shuffled. Seeded Math.random.
   force: every path seat gets a uniformly random path of its race (so each of the 9 paths gets ~1/3 of its race's seats); nat: botPickCls.
   One JSON line per game: seed, rc, cls, win (seat), end, err, ults per path, root/sunder/oath/moon counts */
const S0 = +arguments[0], N = +arguments[1], MODE = arguments[2] || 'force';
let st = 1; const rng = () => { st |= 0; st = st + 0x6D2B79F5 | 0; let t = Math.imul(st ^ st >>> 15, 1 | st); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
Math.random = rng;
const pick0 = botPickCls; let forced = {};
if (MODE === 'force') botPickCls = me => forced[me] || pick0(me);
for (let g = 0; g < N; g++) {
  const seed = S0 + g; st = seed * 7919 + 13;
  const four = ['beast', 'mage', 'dino', 'fish'][Math.floor(rng() * 4)], rcs = ['human', 'demon', 'fairy', four].sort(() => rng() - .5);
  forced = {}; rcs.forEach((rc, i) => { const L = pathsOf(rc).filter(k => !CLS[k].soon); if (L.length) forced[i] = L[Math.floor(rng() * L.length)] });
  const r = { seed, rc: rcs, ults: {}, err: null }; let steps = 0;
  try {
    newGame(rcs.map((rc, i) => ({ n: 'B' + i, bot: 1, rc })));
    while (G.over === null && G.round < 60 && steps++ < 200000) {
      EV = []; if (!botStep()) endTurn();
      for (const e of EV) if (e.t === 'ult' && e.path) r.ults[e.path] = (r.ults[e.path] || 0) + 1;
    }
  } catch (x) { r.err = String(x) + ' ' + (x.stack || '').split('\n')[0] }
  r.end = G.round; r.win = G.over; r.cls = G.P.map(p => p.cls || null); r.stall = G.over === null;
  print(JSON.stringify(r));
}
