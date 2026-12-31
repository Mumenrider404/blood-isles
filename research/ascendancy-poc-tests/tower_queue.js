newGame([{ n: 'A', rc: 'human' }, { n: 'B', rc: 'demon' }]); G.round = 3; phaseTurn();
const tw1 = G.U.find(u => u.k === 'b_core' && u.o === 0); G.U = G.U.filter(u => u.k !== 'lord' || u.o !== 1);
const rg1 = d => G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k) && dist(k, tw1.pos) === d);
const fr1 = add('d_tank', 1, rg1(5)[0]); const nr1 = add('d_tank', 1, rg1(2)[0]);
inRange(tw1); /* nr1 enters first (already inside) */
const p = rg1(4)[0]; fr1.pos = p; const q = rg1(3).find(k => dist(k, p) === 1); tripwire(fr1, [p, q]); fr1.pos = q;
print('order nr1<fr1:', tw1.q[nr1.id] < tw1.q[fr1.id]);
const before = { n: nr1.hp, f: fr1.hp }; towers(0); print('shot nr1 (entered first):', nr1.hp < before.n, 'fr1 untouched:', fr1.hp === before.f);
nr1.pos = rg1(5).find(k => !at(k)); towers(0); print('nr1 left, fr1 shot:', fr1.hp < before.f, 'nr1 dropped from queue:', tw1.q[nr1.id] === undefined);
