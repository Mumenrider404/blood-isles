/* Version-agnostic bot sim for patch notes. Works on 3.1 (no TIER/DEF) and 3.2 core.js.
   usage: jsc -e "load('core.js'); load('sim.js')" -- N  > out.json */
var module = undefined;
const NG = +arguments[0], games = [];
const isDefS = a => !!a && (a.k === 'b_core' || !!(KIND[a.k] && KIND[a.k].tower));
const HURT0 = hurt;
/* mark Curse blows: 3.2 labels them 'Curse'; 3.1 Curse dealt exactly ((round-CURSE)*4+4)*S + armor to Lords and Nexus */
hurt = function (v, d, by, par, crit, lbl, tru) {
  const old = typeof CURSE_CUT === 'undefined' && by === -1 && G.round >= CURSE && (v.k === 'lord' || v.k === 'b_core') && d === ((G.round - CURSE) * 4 + 4) * S + armor(v);
  const c = lbl === 'Curse' || old;
  if (c) ev('cmark', { on: 1 });
  try { return HURT0(v, d, by, par, crit, lbl, tru) } finally { if (c) ev('cmark', { on: 0 }) }
};
for (let g = 0; g < NG; g++) {
  newGame([0, 1, 2, 3].map(i => ({ n: 'B' + i, bot: 1 })));
  const r = { rc: G.P.map(p => p.rc), elim: [], ls: 0, curse: 0 }; let st = 0;
  while (G.over === null && G.round < 60 && st++ < 200000) {
    EV = []; if (!botStep()) endTurn(); let src = 'other', cur = 0;
    for (const e of EV) {
      if (e.t === 'cmark') { cur = e.on; continue }
      if (e.t === 'atk') { const a = G.U.find(u => u.id === e.u); src = !a ? 'other' : isDefS(a) ? (a.k === 'b_core' ? 'nexus' : 'tower') : a.k === 'lord' ? 'lord' : isLev(a) ? 'angel' : isCreep(a) ? 'creep' : KIND[a.k] && KIND[a.k].role ? 'warrior' : 'struct' }
      else if (e.t === 'ult') src = 'ult';
      else if (e.t === 'turn') src = 'turnstart';
      else if (e.t === 'sea') src = 'sea';
      else if (e.t === 'hurt' && cur) r.curse += e.d;
      else if (e.t === 'stun' && e.s === 'Last Stand') r.ls++;
      else if (e.t === 'big' && /has fallen/.test(e.s)) r.elim.push([G.round, /Lord is dead/.test(e.d) ? 'lord' : 'core', cur ? 'curse' : src]);
    }
  }
  r.end = G.round; r.win = G.over !== null ? G.P[G.over].rc : null; games.push(r);
}
print(JSON.stringify(games));
