/* Dump every game number the patch-notes deck needs, straight from a core.js.
   Works on 3.2 (TIER, DEF, ultGo ...) and on the 3.1 baseline (none of those).
   usage: jsc -e "load('core.js'); load('nums.js')" > nums.json
   Inline numbers (ult damage, potion heal, soak) are measured by calling the real game code
   with hurt() swapped for a recorder, so they follow core.js if it changes. */
var module = undefined;
(function () {
const V32 = typeof TIER !== 'undefined';
const PH = V32 ? [0, 1, 2] : [0];
const ROUND_OF = [2, PHASE_AT_SAFE(0), PHASE_AT_SAFE(1)];
function PHASE_AT_SAFE(i) { return typeof PHASE_AT !== 'undefined' ? PHASE_AT[i] : [8, 16][i] }
const tf = (k, stat, p) => V32 ? tierOf(k, stat, p) : 1;
const rnd = x => x == null ? null : Math.round(x);

/* ---------- probes: run real game code, record hurt()/heal ---------- */
function game(rc) {
  newGame([{ n: 'A', bot: 1, rc }, { n: 'B', bot: 1, rc: rc === 'human' ? 'demon' : 'human' }]);
  G.chest = []; return G;
}
function rec(fn) {
  const L = [], h0 = hurt; hurt = function (v, d) { L.push({ k: v.k, id: v.id, d }); return 0 };
  try { fn() } catch (e) { L.err = String(e) } finally { hurt = h0 } return L;
}
const freeNear = p => NB[p].filter(k => G.t[k] === LAND && !at(k));
function setup(rc, p) {
  game(rc); G.round = ROUND_OF[p]; G.turn = 0;
  const u = lordOf(0), v = lordOf(1); G.U = G.U.filter(x => x === u || x === v || isB(x));
  /* put both Lords mid-map, side by side, far from any Nexus */
  const land = G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k) && G.U.filter(b => isB(b)).every(b => dist(k, b.pos) > 5));
  const a = land.find(k => freeNear(k).length >= 3); u.pos = a; v.pos = freeNear(a)[0];
  u.x2 = 0; v.wing = 0; return { u, v };
}
function ultHit(rc, id, p, prep) {
  if (typeof ultGo === 'undefined') return null;
  const { u, v } = setup(rc, p); const k = prep ? prep(u, v) : v.pos;
  const L = rec(() => ultGo(u, k, id, 0)).filter(x => x.id === v.id); return L.length ? L[L.length - 1].d : null;
}
const ultV = {};
for (const p of PH) {
  const o = {};
  o.kings = ultHit('human', 'hlord', p, (u, v) => { v.hp = 0; return v.pos });
  const k2 = ultHit('human', 'hlord', p, (u, v) => { v.hp = 10000; return v.pos });
  o.kingsPct = o.kings != null && k2 != null ? Math.round((k2 - o.kings) / 10000 / tf('hlord', 'ult', p) * 1000) / 10 : null;
  o.star = ultHit('mage', 'mlord', p, (u, v) => freeNear(v.pos).find(k => k !== u.pos) ?? v.pos);
  o.orbital = ultHit('beast', 'alord', p);
  o.devour = ultHit('dino', 'zlord', p);
  o.flood = ultHit('fish', 'flord', p, (u, v) => { v.soak = { n: 2, by: 0 }; return v.pos });
  /* soak: one layer, one turn tick at the soaked unit's turn start */
  { const { u, v } = setup('fish', p); v.soak = { n: 1, by: 0 }; G.rain = { o: 0, t: 3 }; G.turn = 1;
    const L = rec(() => begin()).filter(x => x.id === v.id); o.soak = L.length ? L[0].d - armor(v) : null }
  /* Damnation on a Lord: share of the life it has left (armor added on top) */
  { const { u, v } = setup('demon', p); v.hp = 40000; const L = typeof ultGo === 'undefined' ? [] : rec(() => ultGo(u, v.pos, 'dlord', 0)).filter(x => x.id === v.id);
    o.damnPct = L.length ? Math.round((L[0].d - armor(v)) / 40000 * 1000) / 10 : null }
  { const { u, v } = setup('fairy', p); if (typeof ultGo !== 'undefined') { rec(() => ultGo(u, u.pos, 'ylord', 0)); o.wing = u.wing || null } }
  for (const x in o) if (!/Pct$|wing/.test(x)) o[x] = rnd(o[x]);
  ultV[p] = o;
}
/* potion: heal on an almost-dead Lord */
let potionHeal = null;
let potionHeals = []; for (const r of [3, 10, 17]) { setup('human', 0); G.round = r; const l = lordOf(0); l.hp = 1; G.P[0].inv.potion = 1; EV = []; drink(); const e = EV.find(e => e.t === 'heal'); potionHeals.push(e ? e.d : null) } potionHeal = potionHeals[0];

/* ---------- constants and tables ---------- */
const towers = Object.fromEntries(Object.keys(KIND).filter(k => KIND[k].tower).map(k => [k, { hp: KIND[k].hp, d: KIND[k].d, r: KIND[k].r, rc: KIND[k].rc, n: KIND[k].n }]));
const out = {
  v32: V32, S, START, PAY,
  CURSE, CURSE_CUT: typeof CURSE_CUT !== 'undefined' ? CURSE_CUT : null,
  CURSE_LORD: typeof CURSE_LORD !== 'undefined' ? CURSE_LORD : null, CURSE_UP: typeof CURSE_UP !== 'undefined' ? CURSE_UP : null,
  relics: Object.fromEntries(['gate', 'raid', 'feather', 'dawn'].filter(k => GOODS[k]).map(k => [k, { p: GOODS[k].p }])), RAID: typeof RAID !== 'undefined' ? RAID * S : null, RAID_R: typeof RAID_R !== 'undefined' ? RAID_R : null, GATE_CD: typeof GATE_CD !== 'undefined' ? GATE_CD : null, FEATHER: typeof FEATHER !== 'undefined' ? FEATHER : null,
  PHASE_AT: V32 ? PHASE_AT : null, FOUNT: typeof FOUNT !== 'undefined' ? FOUNT : null,
  FORT: V32 ? { FORT_AT, FORT_T, FORT_SH, FORT_CUT, FORT_POW, UNTANKED } : null,
  TIER: V32 ? TIER : null,
  lord: { hp: KIND.lord.hp, d: KIND.lord.d, arm: KIND.lord.arm },
  nexus: { hp: KIND.b_core.hp, d: KIND.b_core.d, r: KIND.b_core.r || null },
  towers, potion: { p: GOODS.potion.p, heal: potionHeal, heals: potionHeals },
  /* per phase (index 0 early, 1 mid, 2 late) */
  towerD: PH.map(p => rnd(KIND.b_tw_h.d * tf('b_tw_h', 'tw', p))),
  nexusD: PH.map(p => rnd(KIND.b_core.d * tf('b_core', 'tw', p))),
  lords: Object.fromEntries(Object.entries(SKIN).map(([rc, sk]) => [rc, { skin: sk, hp: PH.map(p => rnd(KIND.lord.hp * tf(sk, 'hp', p))), d: PH.map(p => rnd(KIND.lord.d * tf(sk, 'd', p))), ult: PH.map(p => tf(sk, 'ult', p)) }])),
  ult: PH.map(p => ultV[p]),
  units: Object.fromEntries(Object.entries(KIND).filter(([k, x]) => x.role).map(([k, x]) => [k, { n: x.n, role: x.role, rc: x.rc, hp: PH.map(p => rnd(x.hp * tf(k, 'hp', p))), d: PH.map(p => rnd(x.d * tf(k, 'd', p))) }])),
  /* Seraphine: life measured by raising her in a fresh 2/3/4-player game; regen and hit mirror seaPhase (3*S a round, 6-8*S to every ground unit within 2) */
  sera: typeof WAKE === 'undefined' ? null : { WAKE, BOUNTY, BOSS_WALK, ZONE_PAY, ZONE_R, regen: 3 * S, hit: [6 * S, 8 * S],
    hp: [2, 3, 4].map(n => { newGame(Array.from({ length: n }, (x, i) => ({ n: 'B' + i, bot: 1 }))); G.round = WAKE; seaPhase(); const L = G.U.find(isLev); return L ? L.mx : null }) },
  nexusArm: typeof armor === 'function' ? (newGame([{ n: 'a', bot: 1 }, { n: 'b', bot: 1 }]), armor(built(0, 'b_core')[0])) : 0,
  text: { flord: ULT.flord.t, potion: GOODS.potion.t, nexus: KIND.b_core.t, tower: KIND.b_tw_h.t },
};
print(JSON.stringify(out));
})();
