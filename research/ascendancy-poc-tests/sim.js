var module = undefined;
/* args: firstSeed count asc(0|1). Seat mix per seed: Human, Demon, Fairy + one of Alien/Mage/Dino/Leviathan, shuffled. Seeded Math.random */
const S0 = +arguments[0], N = +arguments[1], ASC = +arguments[2];
let st = 1; const rng = () => { st |= 0; st = st + 0x6D2B79F5 | 0; let t = Math.imul(st ^ st >>> 15, 1 | st); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
Math.random = rng;
const kill0 = kill; let nexBy = [];
kill = function (v, by) { if (v.k === 'b_core' && G.U.includes(v) && by >= 0) nexBy.push({ r: G.round, by: G.P[by].rc, cls: G.P[by].cls || null, src: SRC?.k === 'lord' ? 'lord' : SRC && SRC.k ? (isB(SRC) ? 'struct' : 'warrior') : 'other' }); return kill0(v, by) };
for (let g = 0; g < N; g++) {
  const seed = S0 + g; st = seed * 7919 + 13;
  const four = ['beast', 'mage', 'dino', 'fish'][Math.floor(rng() * 4)], rcs = ['human', 'demon', 'fairy', four].sort(() => rng() - .5);
  newGame(rcs.map((rc, i) => ({ n: 'B' + i, bot: 1, rc }))); G.asc = ASC; nexBy = [];
  const r = { seed, rc: rcs, asc: ASC, ults: {}, ramStruct: 0, ramN: 0, reapChain: 0, souls: {}, sanct: 0, sanctW: 0, elim: [], reach16: 0, stdLord: 0, stdWar: 0, lordAtkB: 0 }; let steps = 0, curU = null;
  while (G.over === null && G.round < 60 && steps++ < 200000) {
    EV = []; curU = null; if (!botStep()) endTurn();
    for (const e of EV) {
      if (e.t === 'ult') { const u = G.U.find(x => x.id === e.u) || null, c = u ? clsOf(u) : null, key = e.k + (c ? ':' + c.ult : ''); r.ults[key] = (r.ults[key] || 0) + 1; curU = c?.ult || null; if (c?.ult === 'ram') r.ramN++; if (c?.ult === 'sanct') { r.sanct++; const t = G.U.find(x => x.pos === e.to); if (t && t.k !== 'lord') r.sanctW++ } }
      else if (e.t === 'hurt' && curU === 'ram') { const v = G.U.find(x => x.id === e.u); if (!v || isB(v)) r.ramStruct += e.d }
      else if (e.t === 'atk' && e.fx === 'scream' && curU === 'reap' && e.far) r.reapChain++;
      else if (e.t === 'atk' && !e.far || e.t === 'atk') { const a = G.U.find(x => x.id === e.u), v = G.U.find(x => x.id === e.v); if (a && v && isB(v) && a.o >= 0 && !isB(a) && typeof standard === 'function') { const m = standard(a); if (m === 1.5) r.stdLord++; else if (m === 1.25) r.stdWar++; if (a.k === 'lord' && clsOf(a)?.ult === 'ram') r.lordAtkB++ } }
      if (e.t === 'turn' || e.t === 'sea' || e.t === 'roll') curU = null;
      else if (e.t === 'stun' && /^Soul ×/.test(e.s || '')) r.souls.max = Math.max(r.souls.max || 0, +e.s.split('×')[1]);
      else if (e.t === 'big' && /has fallen/.test(e.s)) r.elim.push([G.round, /Lord is dead/.test(e.d) ? 'lord' : 'core']);
    }
  }
  r.end = G.round; r.win = G.over !== null ? G.P[G.over].rc : null; r.nexBy = nexBy; r.cls = G.P.map(p => p.cls || null);
  print(JSON.stringify(r));
}
