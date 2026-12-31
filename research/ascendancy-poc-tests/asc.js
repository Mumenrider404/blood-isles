var module = undefined;
var ok = 0, bad = 0; const eq = (n, a, b) => { if (Math.abs(a - b) < 1e-6) ok++; else { bad++; print('FAIL ' + n + ': got ' + a + ' want ' + b) } };
const tr = (n, c) => eq(n, c ? 1 : 0, 1);
const RND = Math.random; const fix = v => { Math.random = () => v }, unfix = () => { Math.random = RND };
const land = () => G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k));
const clear = keep => { G.U = G.U.filter(u => keep.includes(u)) };
/* ---------- shared: pick timing, hidden reveal, roll lock, races without paths ---------- */
newGame([{ n: 'H', rc: 'human' }, { n: 'D', rc: 'demon' }, { n: 'Y', rc: 'fairy' }, { n: 'M', rc: 'mage' }]);
G.round = 7; G.turn = 0; tr('no pick in early game', !needAsc(0));
G.round = 8; tr('pick at round 8', needAsc(0)); tr('mage picks too', needAsc(3)); tr('roll allowed before picking (pick can wait)', roll()); G.roll = 0; G.dice = [];
tr('cannot pick another race path', !ascend(0, 'd_reaper')); CLS.h_duelist.soon = 1; tr('cannot pick a locked path', !ascend(0, 'h_duelist')); delete CLS.h_duelist.soon;
let L0 = lordOf(0); L0.hp = L0.mx / 2; const mx0 = L0.mx;
tr('ascend ok', ascend(0, 'h_bastion')); eq('Bastion life mid = 40,000 x 1.4 x 1.15', L0.mx, Math.round(40000 * 1.4 * 1.15)); eq('life keeps its percentage', L0.hp, Math.round(L0.mx / 2));
tr('pick only once', !ascend(0, 'h_bastion')); tr('roll after pick', roll()); G.roll = 0;
tr('hidden from others in round 8', !clsSeen(0, 1)); tr('owner sees it', clsSeen(0, 0)); G.round = 9; tr('revealed in round 9', clsSeen(0, 1)); G.round = 8;
G.turn = 1; G.P[1].bot = 1; tr('bot picks first', botStep() && CLS[G.P[1].cls]?.rc === 'demon'); G.P[1].cls = 'd_reaper'; /* the banner checks below expect Soul Harvest */
G.turn = 3; G.P[3].bot = 1; const r3 = botStep(); tr('mage bot picks a mage path first', r3 && CLS[G.P[3].cls]?.rc === 'mage');
G.asc = 0; tr('paths off: no pick', !needAsc(2)); G.asc = 1;
/* reveal and capstone banners */
G.P[2].cls = 'y_queen'; G.P[2].clsR = 8; EV = []; G.round = 9; seaPhase(); tr('reveal banner', EV.some(e => e.t === 'big' && e.s === 'Paths revealed' && /Bastion Marshal/.test(e.d)));
EV = []; G.round = 16; seaPhase(); tr('capstone banner', EV.some(e => e.t === 'big' && e.s === 'Capstones awaken' && /Siege Standard/.test(e.d) && /Soul Harvest/.test(e.d) && /Fairy Ring/.test(e.d)));
/* phase turn keeps the path bonus */
newGame([{ n: 'H', rc: 'human' }, { n: 'B', rc: 'beast' }]); G.round = 8; G.turn = 0; L0 = lordOf(0); phaseTurn(); ascend(0, 'h_bastion'); G.round = 16; phaseTurn(); eq('late Bastion life 40,000 x 1.8 x 1.15', L0.mx, Math.round(40000 * 1.8 * 1.15));

/* ---------- Bastion Marshal ---------- */
newGame([{ n: 'H', rc: 'human' }, { n: 'B', rc: 'beast' }]); G.round = 8; G.turn = 0; phaseTurn(); ascend(0, 'h_bastion'); L0 = lordOf(0);
eq('Bastion armor 1,200', armor(L0), 1200);
const nx1 = built(1, 'b_core')[0]; clear([L0, nx1]);
L0.pos = land().find(k => dist(k, nx1.pos) === 2); let h = L0.hp; towers(1); eq('Nexus shot on Bastion mid: 3,000 x 1.5 x 0.8', h - L0.hp, 3000 * 1.5 * .8);
const tw = add('b_tw_a', 1, land().find(k => dist(k, nx1.pos) >= 5)); clear([L0, tw]); L0.pos = land().find(k => dist(k, tw.pos) === 1); h = L0.hp; towers(1); eq('tower shot on Bastion mid: 1,800 x 1.5 x 0.8', h - L0.hp, 1800 * 1.5 * .8);
/* Ram Line: find a lord tile with a 6-tile ray, tower at index 4 (5 tiles away, out of its range 3) */
const setupLine = (kind, idx) => { for (const k of land()) { L0.pos = k; const R = rays(k).filter(r => r.length >= 6 && r.slice(0, 6).every(x => G.t[x] === LAND && !at(x))); if (!R.length) continue; const b = add(kind, 1, R[0][idx]); return [b, R[0]] } };
clear([L0]); G.roll = 6; G.ults = 0; L0.at = 0; let [T1, ray] = setupLine('b_tw_a', 4);
tr('Ram Line spots stop at 6 tiles', ultSpots(L0).every(k => dist(k, L0.pos) <= 6)); tr('tower is a target', ultSpots(L0).includes(T1.pos));
h = T1.hp; ult(L0, T1.pos); eq('Ram Line on full tower, no tank: (6,000 + 15%) x 1.45 + 10%', h - T1.hp, Math.round((6000 + .15 * 24000) * 1.45 + 2400));
clear([L0]); G.roll = 6; G.ults = 0; L0.at = 0; [T1] = setupLine('b_core', 4); T1.o = 1; h = T1.hp;
ult(L0, T1.pos); eq('Ram Line on Nexus: half, never more than 50% uncut', h - T1.hp, Math.round(((6000 + .15 * 48000) * 1.45 + .05 * 48000) * .5));
/* plain Kingsfall on a tower keeps the 70% cut */
newGame([{ n: 'H', rc: 'human' }, { n: 'B', rc: 'beast' }]); G.round = 8; G.turn = 0; phaseTurn(); L0 = lordOf(0); clear([L0]); G.roll = 6; G.ults = 0; L0.at = 0; [T1] = setupLine('b_tw_a', 4);
h = T1.hp; tr('Patch 4.0: plain Kingsfall never targets a tower', !ultSpots(L0).includes(T1.pos) && !ult(L0, T1.pos) && h === T1.hp);
/* Last Stand still cuts 40% under Ram Line */
newGame([{ n: 'H', rc: 'human' }, { n: 'B', rc: 'beast' }]); G.round = 8; G.turn = 0; phaseTurn(); ascend(0, 'h_bastion'); L0 = lordOf(0); clear([L0]); G.roll = 6; G.ults = 0; L0.at = 0; [T1] = setupLine('b_tw_a', 4);
T1.hp = 9000; T1.forted = 1; T1.fort = { t: 3, sh: 0 }; h = T1.hp; ult(L0, T1.pos); eq('Ram Line vs Last Stand x0.6', h - T1.hp, Math.round(((6000 + .15 * 9000) * 1.45 + 2400) * .6));
/* Siege Standard */
const w1 = add('h_tank', 0, land().find(k => dist(k, L0.pos) === 2)), w2 = add('h_tank', 0, land().find(k => dist(k, L0.pos) === 4));
G.round = 10; eq('no Standard before round 16', standard(L0), 1); G.round = 16; eq('Standard: Lord x1.5', standard(L0), 1.5); eq('Standard: warrior within 2 x1.25', standard(w1), 1.25); eq('Standard: warrior at 4 x1', standard(w2), 1);
/* full attack check with fixed randomness (0.5 -> x1.0 spread, no crit) */
G.roll = 6; L0.at = 0; L0.mv = 0; const T2 = add('b_tw_a', 1, land().find(k => dist(k, L0.pos) === 1)); fix(.5); h = T2.hp; attack(L0, T2); unfix();
eq('Lord hits a tower x1.5 at round 16 (tanked: Lord is in range)', h - T2.hp, Math.round(KIND.lord.d * tierOf('hlord', 'd', 2) * 1.5));

/* ---------- Soul Reaper ---------- */
newGame([{ n: 'D', rc: 'demon' }, { n: 'H', rc: 'human' }]); G.round = 8; G.turn = 0; phaseTurn(); ascend(0, 'd_reaper'); const D0 = lordOf(0), HL = lordOf(1); clear([D0, HL]); D0.dst = -99; /* Patch 4.0 Damnation stacks (feast, Hell) kept out of the Souls numbers */
HL.pos = land().find(k => dist(k, D0.pos) >= 9);
const e4 = add('h_carry', 1, land().find(k => dist(k, D0.pos) === 4)); G.roll = 6; G.ults = 0; D0.at = 0;
tr('Damnation reaches 4', ultSpots(D0).includes(e4.pos)); clear([D0, HL]);
/* chain kills a warrior below half */
const A = add('h_carry', 1, land().find(k => dist(k, D0.pos) === 2)); const B = add('h_tank', 1, land().find(k => dist(k, A.pos) === 1 && dist(k, D0.pos) >= 2)); B.hp = Math.floor(B.mx / 2);
let g0 = G.P[0].g; ult(D0, A.pos); tr('target died', !G.U.includes(A)); tr('chain killed the half-life warrior', !G.U.includes(B)); eq('gold: both prices + 100 bounty each', G.P[0].g - g0, KIND.h_carry.p + KIND.h_tank.p + 200);
eq('no Souls before round 16', D0.souls || 0, 0);
/* chain on a healthy warrior: 8,000 x ult tier minus armor */
clear([D0, HL]); G.roll = 6; G.ults = 0; D0.at = 0; const A2 = add('h_carry', 1, land().find(k => dist(k, D0.pos) === 2)); const B2 = add('h_tank', 1, land().find(k => dist(k, A2.pos) === 1 && dist(k, D0.pos) >= 2));
h = B2.hp; ult(D0, A2.pos); eq('chain hit 8,000 x 1.45 - armor 400', h - B2.hp, Math.round(8000 * 1.45) - 400);
/* Lord: 30% of the life left */
clear([D0, HL]); HL.pos = land().find(k => dist(k, D0.pos) === 3); HL.hp = 50000; G.roll = 6; G.ults = 0; D0.at = 0; ult(D0, HL.pos); eq('Reaper Damnation on Lord: 30% of life left', 50000 - HL.hp, 15000);
/* Soul Harvest */
G.round = 16; phaseTurn(); clear([D0, HL]); HL.pos = land().find(k => dist(k, D0.pos) >= 9); const mxD = D0.mx; D0.hp = D0.mx - 10000; const d0 = weapons(D0)[0].d;
for (let i = 0; i < 7; i++) { const v = add('h_jung', 1, land().find(k => dist(k, D0.pos) === 3)); G.roll = 6; G.ults = 0; D0.at = 0; ult(D0, v.pos) }
eq('Souls cap at 5', D0.souls, 5); eq('max life +2,000 per Soul', D0.mx - mxD, 10000); eq('Lord heal from Souls capped at 4,000 a round (+Blood Pact per kill, scaled by tier, not capped)', D0.hp - (mxD - 10000), 4000 + 7 * Math.round(1200 * tierU(D0, 'hp')));
eq('damage +25% at 5 Souls', weapons(D0)[0].d / d0, 1.25);
eq('Souls survive a phase recompute', D0.mx, lordMx(D0, 2)); eq('late Reaper life = 40,000 x 1.9 + 10,000', D0.mx, 40000 * 1.9 + 10000);
/* bounty on a normal Lord kill */
clear([D0, HL]); HL.pos = land().find(k => dist(k, D0.pos) >= 9); const vj = add('h_jung', 1, land().find(k => dist(k, D0.pos) === 1)); vj.hp = 1; G.roll = 6; D0.at = 0; D0.mv = 0; g0 = G.P[0].g; fix(.5); attack(D0, vj); unfix();
eq('Lord kill pays 100 more', G.P[0].g - g0, KIND.h_jung.p + 100);

/* ---------- Glade Queen ---------- */
newGame([{ n: 'Y', rc: 'fairy' }, { n: 'H', rc: 'human' }]); G.round = 8; G.turn = 0; phaseTurn(); ascend(0, 'y_queen'); const Y0 = lordOf(0), H1 = lordOf(1); clear([Y0, H1]); H1.pos = land().find(k => dist(k, Y0.pos) >= 9);
const n1 = add('y_tank', 0, land().find(k => dist(k, Y0.pos) === 1)), n3 = add('y_tank', 0, land().find(k => dist(k, Y0.pos) === 3)), far = add('y_carry', 0, land().find(k => dist(k, Y0.pos) === 5));
eq('dodge 35% within 2', dodgeOf(n1), .35); eq('dodge 25% beyond 2', dodgeOf(n3), .25);
fix(.3); h = n1.hp; hurt(n1, 4000, 1); eq('0.3 roll dodged near the Queen', h - n1.hp, 0); h = n3.hp; hurt(n3, 4000, 1); eq('0.3 roll hits away from her', h - n3.hp, 4000); unfix();
n1.hp = n1.mx - 5000; n3.hp = n3.mx - 5000; h = n1.hp; const h3 = n3.hp; auras(0); eq('ally beside Queen heals 1,200', n1.hp - h, 1200); eq('ally at 3 not healed', n3.hp - h3, 0);
G.roll = 6; G.ults = 0; Y0.at = 0; tr('Sanctuary targets allies within 3', ultSpots(Y0).includes(n3.pos) && ultSpots(Y0).includes(Y0.pos) && !ultSpots(Y0).includes(far.pos));
n1.hp = n1.mx - 8000; Y0.hp = Y0.mx - 9000; const yh = Y0.hp, nh = n1.hp; ult(Y0, n1.pos);
eq('warrior untouchable 2 turns', n1.wing, 2); eq('ally within 2 heals 3,000 x 1.65 (fairy ult tier)', n1.hp - nh, 4950); eq('Lord heal capped at 4,000', Y0.hp - yh, 4000);
tr('Fairy Ring off before 16', !(Y0.wing > 0));
const tw2 = add('b_tw_h', 1, land().find(k => dist(k, n1.pos) === 2)); tr('untouchable warrior cannot tank', !tanks(n1, tw2, 0)); n1.wing = 0; tr('normal warrior tanks', tanks(n1, tw2, 0)); clear([Y0, H1, n1, n3, far]);
G.round = 9; G.roll = 6; G.ults = 0; Y0.at = 0; Y0.hr = null; Y0.hp = Y0.mx - 9000; ult(Y0, Y0.pos); eq('Lord under Sanctuary 3 turns', Y0.wing, 3); eq('next round the cap resets', Y0.mx - 9000 + 4000, Y0.hp);
G.round = 16; Y0.wing = 0; n1.wing = 0; G.roll = 6; G.ults = 0; Y0.at = 0; ult(Y0, Y0.pos); eq('Fairy Ring: ally beside target 1 turn', n1.wing, 1); eq('ally at 3 untouched by the Ring', n3.wing || 0, 0);
/* the Curse still bites a Lord under Sanctuary (Patch 3.2: from round 20, on a Lord whose Nexus has fallen) */
G.round = CURSE + 1; G.U = G.U.filter(u => !(u.k === 'b_core' && u.o === Y0.o)); h = Y0.hp; seaPhase(); tr('Curse hits through Sanctuary', Y0.hp < h);

/* ---------- bot use ---------- */
newGame([{ n: 'H', rc: 'human', bot: 1 }, { n: 'B', rc: 'beast' }]); G.round = 8; G.turn = 0; phaseTurn(); ascend(0, 'h_bastion'); L0 = lordOf(0); const nxB = built(1, 'b_core')[0], cB = built(0, 'b_core')[0]; clear([L0, nxB, cB]);
G.roll = 6; G.dice = [6]; G.ults = 0; L0.at = 0; [T1] = setupLine('b_tw_a', 4); L0.mx = L0.hp = 999999; h = T1.hp; EV = []; for (let i = 0; i < 40 && botStep() && T1.hp === h && G.U.includes(T1); i++); tr('Bastion bot rams the tower line', EV.some(e => e.t === 'ult' && e.k === 'hlord' && e.line.length <= 6) && T1.hp < h);
newGame([{ n: 'Y', rc: 'fairy', bot: 1 }, { n: 'H', rc: 'human' }]); G.round = 8; G.turn = 0; phaseTurn(); ascend(0, 'y_queen'); const Yb = lordOf(0); const Hh = lordOf(1); clear([Yb, Hh, built(0, 'b_core')[0], built(1, 'b_core')[0]]);
Hh.pos = land().find(k => dist(k, Yb.pos) === 3); Yb.hp = Yb.mx * .4; G.roll = 6; G.dice = [6]; G.ults = 0; Yb.at = 0; for (let i = 0; i < 40 && botStep() && !(Yb.wing > 0); i++); eq('Queen bot shields her low Lord', Yb.wing, 3);

/* ---------- save/load ---------- */
newGame([{ n: 'H', rc: 'human' }, { n: 'D', rc: 'demon' }, { n: 'Y', rc: 'fairy' }]); G.round = 16; [0, 1, 2].forEach(i => { G.turn = i; ascend(i, ['h_bastion', 'd_reaper', 'y_queen'][i]) }); lordOf(1).souls = 3; lordOf(1).mx = lordMx(lordOf(1)); lordOf(1).hr = { r: 16, n: 2000 };
const snapT = JSON.stringify(G); G = JSON.parse(snapT);
eq('save keeps paths', ['h_bastion', 'd_reaper', 'y_queen'].every((k, i) => G.P[i].cls === k) ? 1 : 0, 1); eq('save keeps Souls', lordOf(1).souls, 3); eq('save keeps heal budget', lordOf(1).hr.n, 2000);
eq('saved life matches lordMx', lordOf(1).mx, lordMx(lordOf(1))); tr('clsOf after load', clsOf(lordOf(0)).n === 'Bastion Marshal'); tr('asc flag saved', G.asc === 1);
const old = JSON.parse(snapT); delete old.asc; old.P.forEach(p => { delete p.cls; delete p.clsR }); G = old; tr('old save (no asc): no pick, old rules', !needAsc(0) && !clsOf(lordOf(0)));
print(`ascendancy tests: ${ok} ok, ${bad} failed`);
/* skip now, pick later: reveal the round after, capstone at once from round 16 */
(function () { newGame([{ n: 'A', rc: 'human' }, { n: 'B', rc: 'demon' }]); G.round = 8; phaseTurn(); G.turn = 0;
  tr('skip: roll without a path', roll() && !G.P[0].cls); G.roll = 0; G.dice = [];
  G.round = 12; G.turn = 0; tr('pick later still allowed', ascend(0, 'h_oath') && G.P[0].clsR === 12); tr('hidden from B in round 12', !clsSeen(0, 1));
  G.round = 13; EV = []; ascRound(); tr('revealed in round 13', clsSeen(0, 1) && EV.some(e => e.t === 'big' && e.s === 'Paths revealed'));
  G.round = 17; G.turn = 1; EV = []; tr('late pick at 17', ascend(1, 'd_reaper')); tr('capstone fires at once', EV.some(e => e.t === 'fx' && e.k === 'asc_top'));
  print('late-pick tests done') })();
