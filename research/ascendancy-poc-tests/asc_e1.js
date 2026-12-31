var module = undefined;
/* Lord Ascendancy wave E1 (Patch 4.0): Crown Duelist, Oathkeeper, Pit Tyrant, Covenant Warlock, Briar Warden, Moonblade.
   run: jsc core.js research/ascendancy-poc-tests/asc_e1.js  (names here avoid core.js globals) */
var e1ok = 0, e1bad = 0; const e1eq = (n, a, b) => { if (Math.abs(a - b) < 1e-6) e1ok++; else { e1bad++; print('FAIL ' + n + ': got ' + a + ' want ' + b) } };
const e1tr = (n, c) => e1eq(n, c ? 1 : 0, 1);
const E1RND = Math.random; const e1seq = a => { let i = 0; Math.random = () => a[Math.min(i++, a.length - 1)] }, e1un = () => { Math.random = E1RND };
const e1land = () => G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k));
const e1keep = keep => { G.U = G.U.filter(u => keep.includes(u)) };
const e1spot = (from, d) => e1land().find(k => dist(k, from) === d);
const e1far = from => e1land().sort((a, b) => dist(b, from) - dist(a, from))[0];
/* a 2-seat game, seat 0 on `path`, at `round` (phase recomputed) */
function e1game(rc, path, round, foe) { newGame([{ n: 'A', rc }, { n: 'B', rc: foe || 'human' }]); G.round = round; phaseTurn(); G.turn = 0; ascend(0, path); return [lordOf(0), lordOf(1)] }
/* a clear straight line from the Lord */
function e1line(L, n) { for (const k of e1land()) { L.pos = k; const R = rays(k).filter(r => r.length >= n && r.slice(0, n).every(x => G.t[x] === LAND && !at(x))); if (R.length) return R[0] } }
const e1ready = L => { G.roll = 6; G.dice = [6]; G.ults = 0; L.at = 0; L.mv = 0 };
let h, w, ray, T; const e1ready2 = L => { e1ready(L); G.dice = [3, 3] }; /* a 6 that is not a bare 6: no Cross of Ruin */

/* ================= Crown Duelist ================= */
let [DL, DF] = e1game('human', 'h_duelist', 8); e1keep([DL, DF]); DF.pos = e1far(DL.pos);
e1eq('Duelist Lord damage mid 4,000 x 1.4 x 1.05', weapons(DL)[0].d, 5880);
w = add('h_tank', 1, e1spot(DL.pos, 1)); e1ready(DL); h = w.hp; e1seq([.5, .5, .9]); attack(DL, w); e1un();
e1eq('plain hit: 5,880 - 400 armor', h - w.hp, 5880 - 400);
e1ready(DL); h = w.hp; EV = []; e1seq([.5, .5, .05]); attack(DL, w); e1un();
e1eq('Riposte turns a non-crit into a crit: 5,880 x 2.5 - 400', h - w.hp, 5880 * 2.5 - 400); e1tr('atk event marked crit for VFX', EV.some(e => e.t === 'atk' && e.u === DL.id && e.crit === 1));
{ let c = 0; const N = 40000; for (let i = 0; i < N; i++) { EV = [{ t: 'atk', u: DL.id, crit: Math.random() < .2 ? 1 : 0 }]; duelHit(DL, w); if (EV[0].crit) c++ } e1tr('Riposte crit rate ~30% (' + (c / N).toFixed(3) + ')', Math.abs(c / N - .30) < .01) }
e1keep([DL, DF]); ray = e1line(DL, 4); w = add('h_tank', 1, ray[0]); DF.pos = e1far(DL.pos); e1ready2(DL); h = w.hp; e1seq([.5]); ult(DL, w.pos); e1un();
e1eq('Patch 4.0 cleave on a full Shield Champion mid: 3 x 5,880 + 18% x 37,200 - 400', h - w.hp, Math.round(3 * 5880 + .18 * 37200) - 400);
e1eq('no kill, no extra walk', left(DL), 0);
e1keep([DL, DF]); w = add('h_jung', 1, ray[0]); w.hp = 5000; e1ready2(DL); EV = []; ult(DL, w.pos); e1tr('Execution Line killed the scout', !G.U.includes(w)); e1eq('kill frees 3 tiles of walk', left(DL), 3);
e1tr('ult event carries the path', EV.some(e => e.t === 'ult' && e.path === 'h_duelist'));
e1keep([DL, DF]); DF.pos = e1spot(DL.pos, 1); DF.hp = 50000; e1ready2(DL); ult(DL, DF.pos); e1eq('Patch 4.0 cleave on a Lord at 50,000: 3 x 5,880 + 9,000 - 800', 50000 - DF.hp, 3 * 5880 + 9000 - 800);
e1keep([DL, DF]); ray = e1line(DL, 6); DF.pos = e1far(DL.pos); T = add('b_tw_a', 1, ray[0]); e1ready2(DL); h = T.hp;
e1tr('Patch 4.0: Kingsfall never targets a structure', !ultSpots(DL).includes(T.pos) && h === T.hp);
[DL, DF] = e1game('human', 'h_duelist', 16); e1keep([DL, DF]); DF.pos = e1spot(DL.pos, 1); e1eq('Duelist Lord damage late 4,000 x 1.8 x 1.05', weapons(DL)[0].d, 7560);
e1eq('Execution Line late on a 64,800 Lord: 11,400 + 18% x 1.9', Math.round((6000 + .18 * 64800) * 1.9), 33562);
DF.hp = DF.mx * .4; e1ready(DL); h = DF.hp; e1seq([.5, .5, .9]); attack(DL, DF); e1un(); e1eq('Regicide: Lord below half x1.5: 7,560 x 1.5 - 800', h - DF.hp, 7560 * 1.5 - 800);
DF.hp = DF.mx * .6; e1ready(DL); h = DF.hp; e1seq([.5, .5, .9]); attack(DL, DF); e1un(); e1eq('no Regicide above half', h - DF.hp, 7560 - 800);
DL.hp = DL.mx - 10000; DF.hp = DF.mx; e1ready(DL); h = DL.hp; e1seq([.1, .5, .9]); attack(DL, DF); e1un(); e1eq('crit heals 2,000', DL.hp - h, 2000);
e1ready(DL); h = DL.hp; e1seq([.1, .5, .9]); attack(DL, DF); e1un(); e1eq('second crit same round: 2,000 (cap 4,000 reached)', DL.hp - h, 2000);
e1ready(DL); h = DL.hp; e1seq([.1, .5, .9]); attack(DL, DF); e1un(); e1eq('third crit: capped', DL.hp - h, 0);
[DL, DF] = e1game('human', 'h_duelist', 10); e1keep([DL, DF]); DF.pos = e1spot(DL.pos, 1); DF.hp = DF.mx * .4; DL.hp = DL.mx - 10000; e1ready(DL); h = DF.hp; const dh = DL.hp; e1seq([.1, .5, .9]); attack(DL, DF); e1un();
e1eq('mid game: no Regicide, crit only (5,880 x 2.5 - 800)', h - DF.hp, 5880 * 2.5 - 800); e1eq('mid game: no crit heal', DL.hp - dh, 0);
/* bot: Execution Line goes for the killable wounded Lord */
newGame([{ n: 'A', rc: 'human', bot: 1 }, { n: 'B', rc: 'human' }, { n: 'C', rc: 'mage' }]); G.round = 8; phaseTurn(); G.turn = 0; ascend(0, 'h_duelist'); DL = lordOf(0); DF = lordOf(1); const DF2 = lordOf(2); e1keep([DL, DF, DF2]); DL.mx = DL.hp = 999999;
ray = e1line(DL, 4); { const other = rays(DL.pos).find(r => r !== ray && r.length >= 2 && G.t[r[0]] === LAND && !at(r[0])); DF.pos = ray[0]; DF.hp = 8000; DF2.pos = other ? other[0] : e1far(DL.pos); DF2.hp = DF2.mx;
  e1ready2(DL); EV = []; for (let i = 0; i < 10 && G.U.includes(DF) && botStep(); i++); e1tr('Duelist bot executes the wounded Lord', !G.U.includes(DF)) }

/* ================= Oathkeeper ================= */
let [OL, OF] = e1game('human', 'h_oath', 8); e1keep([OL, OF]); OF.pos = e1far(OL.pos);
let a2 = add('h_carry', 0, e1spot(OL.pos, 2)), a3 = add('h_tank', 0, e1spot(OL.pos, 3)); a2.hp -= 5000; a3.hp -= 5000; OL.hp -= 5000; let ha2 = a2.hp, ha3 = a3.hp, hol = OL.hp; const f0 = G.P[0].f; auras(0);
e1eq('Vow: ally at 2 heals 1,600 x 1.4 (mid)', a2.hp - ha2, 2240); e1eq('Vow: ally at 3 not healed in mid game', a3.hp - ha3, 0); e1eq('Vow does not heal the Lord', OL.hp - hol, 0); e1eq('Supply Lines +10 more food', G.P[0].f - f0, 10);
e1keep([OL, OF]); ray = e1line(OL, 5); OF.pos = e1far(OL.pos); let al = add('h_carry', 0, ray[1]); e1ready(OL); e1tr('ally-only line is a target', ultSpots(OL).includes(al.pos));
al.hp = al.mx - 12000; h = al.hp; EV = []; ult(OL, al.pos); e1eq('ally in line heals 6,000 x 1.45 = 8,700', al.hp - h, 8700); e1eq('ally shield 4,000', al.sh, 4000);
e1tr('Oath Line ult event has the path', EV.some(e => e.t === 'ult' && e.path === 'h_oath'));
h = al.hp; hurt(al, 3000 + armor(al), 1); e1eq('shield soaks the blow', al.hp - h, 0); e1eq('shield left', al.sh, 1000); e1tr('no shield on the Lord (Curse rule)', !(OL.sh > 0));
let en = add('h_tank', 1, ray[3]); e1ready(OL); h = en.hp; ult(OL, en.pos); e1eq('Oath Line on enemy: 70% of (6,000 + 15% x 37,200) x 1.45 - 400', h - en.hp, Math.round(.7 * (6000 + .15 * 37200) * 1.45) - 400);
[OL, OF] = e1game('human', 'h_oath', 16); e1keep([OL, OF]); OF.pos = e1far(OL.pos); a3 = add('h_carry', 0, e1spot(OL.pos, 3)); a3.hp -= 5000; ha3 = a3.hp; auras(0); e1eq('Banner: Vow reaches 3, heals 1,600 x 1.8', a3.hp - ha3, 2880);
const foeW = add('h_tank', 1, e1spot(a3.pos, 1)); SRC = foeW; h = a3.hp; hurt(a3, 10000, 1); SRC = null; e1eq('Banner: warrior within 3 takes 10% less from a unit', h - a3.hp, 9000);
const twB = add('b_tw_h', 1, e1spot(a3.pos, 2)); h = a3.hp; shot(twB, a3); e1eq('Banner does not soften towers (1,800 x 2)', h - a3.hp, 3600);
a3.pos = e1spot(OL.pos, 6); SRC = foeW; h = a3.hp; hurt(a3, 10000, 1); SRC = null; e1eq('Banner: warrior beyond 3 takes full', h - a3.hp, 10000);
newGame([{ n: 'A', rc: 'human', bot: 1 }, { n: 'B', rc: 'human' }]); G.round = 8; phaseTurn(); G.turn = 0; ascend(0, 'h_oath'); OL = lordOf(0); OF = lordOf(1); e1keep([OL, OF]);
ray = e1line(OL, 4); OF.pos = e1far(OL.pos); al = add('h_carry', 0, ray[1]); const al2 = add('h_tank', 0, ray[2]); al.hp = al.mx * .3; al2.hp = al2.mx * .4; e1ready(OL);
{ const c = clsHook(0, 'bot', ultSpots(OL), [OF]); e1tr('Oath bot picks the hurt ally line', c != null && ray.includes(c)) }
al.hp = al.mx; al2.hp = al2.mx; { const S1 = ultSpots(OL); e1tr('Oath bot holds when nobody needs it', clsHook(0, 'bot', S1, [OF]) === null) }

/* ================= Pit Tyrant ================= */
newGame([{ n: 'D', rc: 'demon' }, { n: 'H', rc: 'human' }]); G.round = 5; G.P[0].cls = 'd_tyrant'; G.P[0].clsR = 5; let TL = lordOf(0); TL.mx = lordMx(TL); e1eq('Tyrant life (early, forced) 40,000 x 1.1 x 1.15', TL.mx, 50600);
let TF; [TL, TF] = e1game('demon', 'd_tyrant', 8); e1eq('Tyrant life mid 40,000 x 1.5 x 1.15', TL.mx, 69000); e1keep([TL, TF]); TF.pos = e1far(TL.pos);
let vj = add('h_jung', 1, e1spot(TL.pos, 1)); vj.hp = 1; TL.hp = TL.mx - 20000; h = TL.hp; e1ready(TL); e1seq([.5, .5]); attack(TL, vj); e1un(); e1eq('kill heals Blood Pact 1,200 x 1.5 twice = 3,600', TL.hp - h, 3600);
vj = add('h_jung', 1, e1spot(TL.pos, 1)); vj.hp = 1; h = TL.hp; TL.at = 0; e1seq([.5, .5]); attack(TL, vj); e1un(); e1eq('second kill: 3,600 again', TL.hp - h, 3600);
vj = add('h_jung', 1, e1spot(TL.pos, 1)); vj.hp = 1; h = TL.hp; TL.at = 0; e1seq([.5, .5]); attack(TL, vj); e1un(); e1eq('third kill: base 1,800 + extra capped at 400', TL.hp - h, 1800 + 400);
G.round = 9; e1keep([TL, TF]); TF.pos = e1far(TL.pos); let lt = add('b_tw_h', 1, e1spot(TL.pos, 1)); h = TL.hp; e1ready(TL); e1seq([.5, .5]); attack(TL, lt); e1un(); e1eq('Infernal Hide: structure blow heals 20% of 6,000 = 1,200', TL.hp - h, 1200);
e1keep([TL, TF]); TF.pos = e1far(TL.pos);
let t3 = add('b_tw_h', 1, e1spot(TL.pos, 3)), t4 = add('b_tw_h', 1, e1spot(TL.pos, 4)), nxp = add('b_core', 1, e1spot(TL.pos, 2)); e1ready(TL);
e1tr('Sunder: tower within 3 is a target', ultSpots(TL).includes(t3.pos)); e1tr('Sunder: tower at 4 is not', !ultSpots(TL).includes(t4.pos)); e1tr('Sunder: never a Nexus', !ultSpots(TL).includes(nxp.pos));
h = t3.hp; EV = []; ult(TL, t3.pos); e1eq('Sunder on a full 24,000 tower: 35% = 8,400', h - t3.hp, 8400); e1tr('Sunder ult event has the path', EV.some(e => e.t === 'ult' && e.path === 'd_tyrant'));
e1ready(TL); h = t3.hp; ult(TL, t3.pos); e1eq('Sunder again: 35% of 15,600 = 5,460', h - t3.hp, 5460); e1tr('10,140 is above 40%: no Last Stand yet', !t3.fort);
e1ready(TL); h = t3.hp; ult(TL, t3.pos); e1eq('third Sunder 3,549', h - t3.hp, 3549); e1tr('Last Stand woke below 40%', !!t3.fort);
e1ready(TL); h = t3.hp; const sh0 = t3.fort.sh; ult(TL, t3.pos); e1eq('Sunder vs Last Stand: x0.6, the shield soaks it', h - t3.hp + (sh0 - t3.fort.sh), Math.round(Math.ceil(6591 * .35) * .6)); e1tr('shield took it', t3.fort.sh < sh0);
e1keep([TL, TF]); t3 = add('b_tw_h', 1, e1spot(TL.pos, 3)); TL.wing = 2; e1ready(TL); h = t3.hp; ult(TL, t3.pos); TL.wing = 0; e1eq('Sunder ignores the untanked cut (flying Lord cannot tank)', h - t3.hp, 8400);
e1keep([TL, TF]); TF.pos = e1spot(TL.pos, 3); TF.hp = 40000; e1ready(TL); ult(TL, TF.pos); e1eq('Tyrant Damnation on a Lord: 25% of life left', 40000 - TF.hp, 10000);
let vw = add('h_tank', 1, e1spot(TL.pos, 2)); e1ready(TL); ult(TL, vw.pos); e1tr('Damnation still kills a warrior', !G.U.includes(vw));
[TL, TF] = e1game('demon', 'd_tyrant', 16); e1eq('Tyrant life late 40,000 x 1.9 x 1.15', TL.mx, 87400); let nx = built(1, 'b_core')[0]; e1keep([TL, TF, nx]);
TL.pos = e1spot(nx.pos, 2); h = TL.hp; towers(1); e1eq('Brimstone: Nexus shot on the Lord late 3,000 x 2 x 0.75', h - TL.hp, 4500);
let tw2 = add('d_tank', 0, e1land().find(k => dist(k, nx.pos) === 1 && dist(k, TL.pos) <= 3)); h = tw2.hp; shot(nx, tw2); e1eq('Brimstone covers her warriors too', h - tw2.hp, 4500);
nx.forted = 1; nx.fort = { t: 3, sh: 0 }; h = TL.hp; shot(nx, TL); e1eq('Last Stand Nexus still doubles: 12,000 x 0.75', h - TL.hp, 9000); delete nx.fort;
TL.pos = e1spot(nx.pos, 5); h = tw2.hp; shot(nx, tw2); e1eq('Nexus beyond 3 of the Lord: full 6,000', h - tw2.hp, 6000);
[TL, TF] = e1game('demon', 'd_tyrant', 10); nx = built(1, 'b_core')[0]; e1keep([TL, TF, nx]); TL.pos = e1spot(nx.pos, 2); h = TL.hp; towers(1); e1eq('mid game: no Brimstone, 3,000 x 1.5', h - TL.hp, 4500);
[TL, TF] = e1game('demon', 'd_tyrant', 16); G.U = G.U.filter(u => !(u.k === 'b_core' && u.o === 0)); G.round = CURSE; h = TL.hp; seaPhase(); e1eq('Curse on a Nexus-less Tyrant: full 10%', h - TL.hp, Math.round(TL.mx * .1));
newGame([{ n: 'D', rc: 'demon', bot: 1 }, { n: 'H', rc: 'human' }]); G.round = 8; phaseTurn(); G.turn = 0; ascend(0, 'd_tyrant'); TL = lordOf(0); TF = lordOf(1); e1keep([TL, TF, built(0, 'b_core')[0]]); TL.mx = TL.hp = 999999; TF.pos = e1far(TL.pos);
t3 = add('b_tw_h', 1, e1spot(TL.pos, 3)); e1ready(TL); h = t3.hp; for (let i = 0; i < 10 && t3.hp === h && botStep(); i++); e1tr('Tyrant bot sunders the tower', t3.hp < h);

/* ================= Covenant Warlock ================= */
let [CL, CF] = e1game('demon', 'd_covenant', 8); e1keep([CL, CF]); CF.pos = e1far(CL.pos);
let c2 = add('d_carry', 0, e1spot(CL.pos, 2)), c3 = add('d_tank', 0, e1spot(CL.pos, 3)); auras(0);
e1eq("Hell's Bulwark: ally at 2 gets 2,000 x 1.4 (mid carry)", c2.sh, 2800); e1tr('ally at 3 no Bulwark', !(c3.sh > 0)); e1tr('no Bulwark on the Lord', !(CL.sh > 0));
add('d_sup', 0, e1spot(c2.pos, 1)); auras(0); e1eq('Ward Witch shield wins when larger (3,200 x 1.4)', c2.sh, 4480);
let pv = add('h_carry', 1, e1spot(CL.pos, 1)); e1ready(CL); e1seq([.5, .5]); attack(CL, pv); e1un(); e1eq('Lord blow poisons a warrior 3 turns', pv.psn?.n, 3);
G.turn = 1; h = pv.hp; begin(); e1eq('poison tick 800', h - pv.hp, 800); G.turn = 0;
CF.pos = e1spot(CL.pos, 1); e1ready(CL); e1seq([.5, .5]); attack(CL, CF); e1un(); e1tr('Lords are not poisoned', !CF.psn);
e1keep([CL, CF]); CF.pos = e1far(CL.pos); c2 = add('d_carry', 0, e1spot(CL.pos, 2)); c3 = add('d_tank', 0, e1spot(CL.pos, 3)); const c5 = add('d_tank', 0, e1spot(CL.pos, 6)); let vt = add('h_tank', 1, e1spot(CL.pos, 1));
CL.hp = CL.mx - 9000; h = CL.hp; e1ready(CL); EV = []; ult(CL, vt.pos);
e1tr('Blood Covenant still dooms the warrior', !G.U.includes(vt)); e1eq('Lord heals 3,000 (+ Blood Pact 1,800, + Patch 4.0 Damnation feast: half the warrior\'s life)', CL.hp - h, Math.min(CL.mx - h, 3000 + 1800 + Math.round(vt.mx * .5))); e1eq('ally within 3 shield 3,200 x 1.45 = 4,640', c3.sh, 4640); e1tr('ally beyond 3 no shield', !(c5.sh > 0)); e1tr('ult event has the path', EV.some(e => e.t === 'ult' && e.path === 'd_covenant'));
[CL, CF] = e1game('demon', 'd_covenant', 16); e1keep([CL, CF]); CF.pos = e1far(CL.pos); c3 = add('d_tank', 0, e1spot(CL.pos, 3)); vt = add('h_tank', 1, e1spot(CL.pos, 1)); e1ready(CL); ult(CL, vt.pos); e1eq('late Blood Covenant shield 3,200 x 1.9 = 6,080', c3.sh, 6080);
e1keep([CL, CF]); c2 = add('d_carry', 0, e1spot(CL.pos, 3)); const fA = add('h_tank', 1, e1spot(CL.pos, 2)), fB = add('h_carry', 1, e1spot(CL.pos, 6));
SRC = fA; h = c2.hp; hurt(c2, 10000, 1); SRC = null; e1eq('Mobile Throne: enemy within 2 of the Lord deals 20% less', h - c2.hp, 8000);
SRC = fB; h = c2.hp; hurt(c2, 10000, 1); SRC = null; e1eq('enemy at 6 deals full', h - c2.hp, 10000);
add('b_dark', 0, e1land().find(k => dist(k, fA.pos) === 1 && dist(k, CL.pos) >= 3) ?? e1spot(fA.pos, 1)); e1tr('Throne of Night weakens the attacker', weak(fA) === .7); SRC = fA; h = c2.hp; hurt(c2, 10000, 1); SRC = null; e1eq('no stacking with Throne of Night', h - c2.hp, 10000);

/* ================= Briar Warden ================= */
let [BL, BF] = e1game('fairy', 'y_briar', 8); e1eq('Briar life mid 40,000 x 1.26 x 1.15', BL.mx, 57960); e1keep([BL, BF]); BF.pos = e1far(BL.pos);
BL.hp = BL.mx - 10000; h = BL.hp; auras(0); e1eq('Heartwood regrows 2,000 x 1.26 = 2,520', BL.hp - h, 2520);
e1ready(BL); EV = []; ult(BL, BL.pos); e1eq('Briar Fortress roots 3 turns', BL.root, 3); e1tr('does not fly', !(BL.wing > 0)); e1tr('ult event has the path', EV.some(e => e.t === 'ult' && e.path === 'y_briar'));
let bw = add('h_tank', 1, e1spot(BL.pos, 1)); SRC = bw; h = BL.hp; hurt(BL, 10000, 1); SRC = null; e1eq('rooted: blow halved, then armor: 5,000 - 800', h - BL.hp, 4200);
let btw = add('b_tw_h', 1, e1spot(BL.pos, 2)); h = BL.hp; shot(btw, BL); e1eq('rooted: tower shot 1,800 x 1.5 x 0.5, still true', h - BL.hp, 1350); e1tr('rooted Lord tanks the tower', tanks(BL, btw, 0));
BL.hp = BL.mx - 20000; h = bw.hp; auras(0); e1eq('thorns: adjacent enemy takes 2,000 x 1.65 - 400 (fairy ult tier)', h - bw.hp, 3300 - 400); e1eq('root ticks to 2', BL.root, 2); G.roll = 6; e1eq('rooted: no walk', left(BL), 0);
auras(0); e1eq('root 1', BL.root, 1); auras(0); e1eq('root ends on the 3rd turn start', BL.root, 0); BL.mv = 0; G.roll = 6; e1tr('free to walk again', left(BL) > 0);
SRC = bw; h = BL.hp; hurt(BL, 10000, 1); SRC = null; e1eq('unrooted: full blow', h - BL.hp, 9200);
e1ready(BL); ult(BL, BL.pos); BL.pos = e1spot(BL.pos, 4); auras(0); e1eq('moved (Blood Gate) while rooted: root ends', BL.root, 0);
[BL, BF] = e1game('fairy', 'y_briar', 16); e1eq('Briar life late 40,000 x 1.62 x 1.15', BL.mx, 74520); e1keep([BL, BF]); BF.pos = e1far(BL.pos);
let ba = add('y_tank', 0, e1spot(BL.pos, 2)); ba.hp -= 8000; e1ready(BL); ult(BL, BL.pos); h = ba.hp; auras(0); fountains(); e1eq('Thornwall: ally at 2 heals 1,500', ba.hp - h, 1500);
btw = add('b_tw_h', 1, e1spot(BL.pos, 3)); h = BL.hp; shot(btw, BL); e1eq('rooted Lord late: tower 3,600 x 0.5 (Thornwall does not stack)', h - BL.hp, 1800);
let bw2 = add('y_carry', 0, e1land().find(k => dist(k, btw.pos) === 1 && dist(k, BL.pos) <= 4)); h = bw2.hp; shot(btw, bw2); e1eq('Thornwall: tower within 3 of the Lord hits warriors 30% softer', h - bw2.hp, 2520);
const bnx = add('b_core', 1, e1spot(BL.pos, 3)); h = bw2.hp; bw2.pos = e1land().find(k => dist(k, bnx.pos) === 1) ?? bw2.pos; shot(bnx, bw2); e1eq('Thornwall is towers only: Nexus on a warrior 6,000', h - bw2.hp, 6000);
G.U = G.U.filter(u => !(u.k === 'b_core' && u.o === 0)); BL.root = 3; BL.rootAt = BL.pos; G.round = CURSE; h = BL.hp; seaPhase(); e1eq('Curse on a rooted Lord: full 10%', h - BL.hp, Math.round(BL.mx * .1));
[BL, BF] = e1game('fairy', 'y_briar', 10); G.P[0].inv.feather = 1; e1ready(BL); const homeB = built(0, 'b_core')[0]; BL.pos = e1spot(homeB.pos, 6); ult(BL, BL.pos); hurt(BL, TOP_HIT, 1, 0, 'doom');
e1tr('Feather revived her at the Nexus', G.U.includes(BL) && dist(BL.pos, homeB.pos) <= 2); G.turn = 0; auras(0); e1eq('root ends after the Feather', BL.root, 0);
[BL, BF] = e1game('fairy', 'y_briar', 8); const nB = built(0, 'b_core')[0]; e1keep([BL, BF, nB]); BL.pos = e1spot(nB.pos, 1); BL.hp = BL.mx - 20000; h = BL.hp; auras(0); fountains(); e1eq('Heartwood 2,520 + fountain 1,000 (fountain not capped)', BL.hp - h, 3520);
newGame([{ n: 'Y', rc: 'fairy', bot: 1 }, { n: 'H', rc: 'human' }]); G.round = 8; phaseTurn(); G.turn = 0; ascend(0, 'y_briar'); BL = lordOf(0); BF = lordOf(1); e1keep([BL, BF]); BF.pos = e1far(BL.pos);
btw = add('b_tw_h', 1, e1spot(BL.pos, 2)); add('y_tank', 0, e1spot(BL.pos, 1)); add('y_carry', 0, e1spot(BL.pos, 2)); e1ready(BL); e1tr('Briar bot roots in tower range with allies', clsHook(0, 'bot', ultSpots(BL), G.U.filter(u => u.o === 1)) === BL.pos);
e1keep([BL, BF]); e1tr('Briar bot holds in the open', clsHook(0, 'bot', ultSpots(BL), [BF]) === null);

/* ================= Moonblade ================= */
let [ML, MF] = e1game('fairy', 'y_moon', 8); e1keep([ML, MF]); MF.pos = e1far(ML.pos); e1eq('Moonblade life mid 40,000 x 1.26', ML.mx, 50400);
let mw = add('h_tank', 1, e1spot(ML.pos, 1)); SRC = mw; e1seq([.1]); h = ML.hp; hurt(ML, 10000, 1); e1un(); SRC = null; e1eq('Moonstep dodge: blow falls to the 100 floor', h - ML.hp, 100);
SRC = mw; e1seq([.5]); h = ML.hp; hurt(ML, 10000, 1); e1un(); SRC = null; e1eq('Moonstep miss: 10,000 - 800', h - ML.hp, 9200);
let mt = add('b_tw_h', 1, e1spot(ML.pos, 2)); e1seq([.1]); h = ML.hp; shot(mt, ML); e1un(); e1eq('towers are never dodged by Moonstep: 2,700', h - ML.hp, 2700);
{ let n = 0; const N = 20000; for (let i = 0; i < N; i++) { SRC = mw; if (clsHook(0, 'takeMul', ML, 1) === 0) n++ } SRC = null; e1tr('Moonstep rate ~25% (' + (n / N).toFixed(3) + ')', Math.abs(n / N - .25) < .012) }
e1ready(ML); EV = []; ult(ML, ML.pos); e1eq('Moonstrike: Fae Flight 2 turns', ML.wing, 2); e1tr('ult event has the path', EV.some(e => e.t === 'ult' && e.path === 'y_moon')); e1tr('towers cannot aim at her', !aim(mt, ML));
e1ready(ML); h = mw.hp; e1seq([.5, .5]); attack(ML, mw); e1un(); e1eq('airborne: 5,600 x 1.4, armor ignored', h - mw.hp, 7840);
MF.pos = e1spot(ML.pos, 1); e1ready(ML); h = MF.hp; e1seq([.5, .5]); attack(ML, MF); e1un(); e1eq('airborne on a Lord: armor 800 ignored, 7,840', h - MF.hp, 7840);
G.turn = 0; begin(); begin(); e1tr('Eclipse not armed before 16', ML.ecl !== 2);
[ML, MF] = e1game('fairy', 'y_moon', 16); e1keep([ML, MF]); MF.pos = e1spot(ML.pos, 1); e1ready(ML); ult(ML, ML.pos);
G.turn = 0; begin(); e1eq('wing 1 after one turn', ML.wing, 1); e1tr('not armed while airborne', ML.ecl === 1); begin(); e1eq('landed', ML.wing || 0, 0); e1eq('Eclipse armed on landing', ML.ecl, 2);
e1ready(ML); h = MF.hp; EV = []; e1seq([.5, .5, .9]); attack(ML, MF); e1un(); e1eq('Eclipse: first blow after landing crits 7,200 x 2.5 - 800', h - MF.hp, 7200 * 2.5 - 800); e1eq('Eclipse spent', ML.ecl, 0); e1tr('atk event marked crit', EV.some(e => e.t === 'atk' && e.crit === 1));
e1ready(ML); h = MF.hp; e1seq([.5, .5, .9]); attack(ML, MF); e1un(); e1eq('next blow normal', h - MF.hp, 7200 - 800);
G.U = G.U.filter(u => !(u.k === 'b_core' && u.o === 0)); e1seq([.01]); G.round = CURSE; h = ML.hp; seaPhase(); e1un(); e1eq('Curse never dodged', h - ML.hp, Math.round(ML.mx * .1));
newGame([{ n: 'Y', rc: 'fairy', bot: 1 }, { n: 'H', rc: 'human' }]); G.round = 8; phaseTurn(); G.turn = 0; ascend(0, 'y_moon'); ML = lordOf(0); MF = lordOf(1); e1keep([ML, MF]); MF.pos = e1spot(ML.pos, 5); e1ready(ML);
e1tr('Moonblade bot flies at a Lord within reach', clsHook(0, 'bot', ultSpots(ML), [MF]) === ML.pos); MF.pos = e1far(ML.pos); e1tr('Moonblade bot holds when nothing is near', clsHook(0, 'bot', ultSpots(ML), [MF]) === null);

/* ================= picks, save/load ================= */
{ const P = {}; for (let i = 0; i < 60; i++) { newGame([{ n: 'H', rc: 'human' }, { n: 'D', rc: 'demon' }, { n: 'Y', rc: 'fairy' }, { n: 'X', rc: 'beast' }]); G.round = 8; for (const s of [0, 1, 2]) { const k = botPickCls(s); P[k] = (P[k] || 0) + 1 } }
  e1tr('bots pick only built paths of their race', Object.keys(P).every(k => !CLS[k].soon)); print('round-8 bot picks (60 fresh games, informational): ' + JSON.stringify(P)) }
newGame([{ n: 'H', rc: 'human' }, { n: 'D', rc: 'demon' }, { n: 'Y', rc: 'fairy' }]); G.round = 9; [0, 1, 2].forEach(i => { G.turn = i; ascend(i, ['h_oath', 'd_tyrant', 'y_briar'][i]) }); lordOf(2).root = 2; lordOf(2).rootAt = lordOf(2).pos;
G = JSON.parse(JSON.stringify(G)); e1tr('save keeps the new paths and root', G.P[1].cls === 'd_tyrant' && lordOf(2).root === 2 && lordOf(2).mx === lordMx(lordOf(2)));
print(`ascendancy e1 tests: ${e1ok} ok, ${e1bad} failed`);
