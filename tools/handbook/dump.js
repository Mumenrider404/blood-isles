/* Blood Isles handbook dumper. Run with macOS JavaScriptCore from the repo root:
   jsc -e "load('core.js'); load('lang-th.js-shim'); ..."  (see build.sh)
   Every number the handbook prints comes from here: KIND/ULT/TIER/GOODS tables, constants, and literals
   pulled out of the live rule functions with regexes (the dump fails loudly if a regex stops matching). */
var module = undefined; G = { round: 1 };
const PH = [0, 1, 2];
const by = f => PH.map(f);
const R0 = n => Math.round(n);
/* which TIER rule answers (k, stat): same order as core.js tierOf */
function tierSrc(k, stat) {
  if (TIER.k[k]?.[stat]) return 'k:' + k;
  if (k in ULT && TIER.k.lord?.[stat]) return 'k:lord';
  const role = KIND[k]?.role;
  if (TIER.role[role]?.[stat]) return 'role:' + role;
  return 'all';
}
function tierInfo(k, stat) { return { src: tierSrc(k, stat), m: by(p => tierOf(k, stat, p)) }; }
/* literal grabber: find re in fn source, return captured expression evaluated with S in scope */
function grab(fn, re, label) {
  const src = (typeof fn === 'function' ? fn.toString() : fn);
  const m = src.match(re);
  if (!m) throw new Error('dump: pattern not found for ' + label + ' : ' + re);
  return Function('S', 'return (' + m[1] + ')')(S);
}
const SRC_ALL = [begin, auras, kill, hurt, drink, shrines, attack, power, seaPhase, wake, shoot, ultGo, move, armor, bomb, splash].map(f => f.toString()).join('\n');

const lit = {
  healAura: grab(auras, /Math\.min\(Math\.round\(([\d.]+ \* S) \* tierU\(u, 'hp'\)\), u\.mx - u\.hp\)/, 'heal aura'),
  wardShield: grab(auras, /u\.sh = Math\.round\(([\d.]+ \* S) \* tierU/, 'ward'),
  poisonTick: grab(begin, /u\.psn\.n <= 0\) delete u\.psn; hurt\(u, ([\d.]+ \* S) \+ armor/, 'poison'),
  poisonTurns: grab(attack, /v\.psn = \{ n: (\d+),/, 'poison turns'),
  alienRegen: grab(begin, /p\.rc === 'beast'[^;]*u\.hp \+ Math\.round\(([\d.]+ \* S) \* tierU/, 'alien regen'),
  demonHeal: grab(kill, /G\.P\[by\]\.rc === 'demon'[^}]*Math\.min\(Math\.round\(([\d.]+ \* S) \* tierU\(l, 'hp'\)\), l\.mx - l\.hp\)/, 'demon heal'),
  dinoArmor: grab(armor, /rcOf\(u\) === 'dino'[^?]*\? (\d+) :/, 'dino armor'),
  wingDodge: typeof WING_DODGE !== 'undefined' ? WING_DODGE : null,
  fairyDodge: grab(dodgeOf, /: ([\d.]+) \}$/, 'fairy dodge'),
  potionHeal: grab(potHeal, /Math\.round\(([\d.]+ \* S) \* TIER\.all\.hp/, 'potion'),
  wellLord: grab(shrines, /x\.well\) \{[^}]*Math\.min\(([\d.]+ \* S), l\.mx/, 'well lord'),
  wellUnit: grab(shrines, /dist\(u\.pos, b\.pos\) <= x\.well && u\.hp < u\.mx\) \{ const h = Math\.min\(([\d.]+ \* S)/, 'well unit'),
  reefWave: grab(shrines, /hurt\(u, ([\d.]+ \* S), me, 1\)/, 'reef'),
  dragonDmg: grab(wake, /blast\(b\.pos, L, ([\d.]+), me\)/, 'dragon') * S,
  dragonMinDie: grab(wake, /lastDie\(\) >= (\d+)/, 'dragon die'),
  spireDmg: grab(shoot, /blast\(b\.pos, spireArea\(k\), ([\d.]+),/, 'spire') * S,
  spireRest: grab(shoot, /b\.cd = G\.round \+ (\d+)/, 'spire cd'),
  splash: grab(attack, /hurt\(o, dmg\(x\.pierce \? WY_PIERCE : x\.arc \? [\d.]+ : ([\d.]+)\)/, 'splash'),
  splashArc: grab(attack, /hurt\(o, dmg\(x\.pierce \? WY_PIERCE : x\.arc \? ([\d.]+) :/, 'splash arc'),
  frenzy: grab(attack, /x\.frenzy && v\.hp < v\.mx \/ 2 \? (\d+) : 1/, 'frenzy'),
  might: grab(power, /near\(u, 'might'\) \? ([\d.]+) : 1/, 'might'),
  dmgLo: grab(attack, /\* \(([\d.]+) \+ Math\.random\(\) \* [\d.]+\)/, 'spread lo'),
  dmgSpan: grab(attack, /\* \([\d.]+ \+ Math\.random\(\) \* ([\d.]+)\)/, 'spread span'),
  seraBase: grab(seaPhase, /hp: \((\d+) \+ \d+ \* n\) \* S/, 'sera base'),
  seraPer: grab(seaPhase, /hp: \(\d+ \+ (\d+) \* n\) \* S/, 'sera per'),
  seraRegen: grab(seaPhase, /L\.hp \+ ([\d.]+ \* S)\)/, 'sera regen'),
  seraHitLo: grab(seaPhase, /hurt\(u, \(([\d.]+) \+ Math\.random\(\) \* [\d.]+\) \* S/, 'sera lo') * S,
  seraHitSpan: grab(seaPhase, /hurt\(u, \([\d.]+ \+ Math\.random\(\) \* ([\d.]+)\) \* S/, 'sera span') * S,
  seraReach: grab(seaPhase, /dist\(u\.pos, L\.pos\) <= (\d+)\)/, 'sera reach'),
  chestGoldLo: grab(move, /const g = (\d+) \+ R\(\d+\) \* \d+/, 'chest lo'),
  chestGoldN: grab(move, /const g = \d+ \+ R\((\d+)\) \* \d+/, 'chest n'),
  chestGoldStep: grab(move, /const g = \d+ \+ R\(\d+\) \* (\d+)/, 'chest step'),
  chestGoldOdds: grab(move, /if \(x < (\d+)\)/, 'chest odds'),
  splashSea: grab(splash, /hurt\(u, ([\d.]+ \* S) \+ armor\(u\), -1\)/, 'flood sea'),
  /* ultimates */
  damnPct: grab(ultGo, /Math\.ceil\(v\.hp \* \(c\?\.lordPct \|\| ([\d.]+)\)\)/, 'damnation'),
  starDmg: grab(ultGo, /for \(const \[vid\] of fall\)[^;]*;[^;]*;[^;]*hurt\(v, ([\d.]+ \* S) \* \(u\.x2/, 'star'),
  starR: grab(ultGo, /dist\(v\.pos, k\) <= (\d+)\)\.map/, 'star r'),
  gangR: grab(gang, /dist\(a\.pos, u\.pos\) <= (\d+)/, 'gang r'),
  devourR: grab(prey, /dist\(u\.pos, v\.pos\) <= (\d+)/, 'prey r'),
  roarR: grab(roarAt, /dist\(u\.pos, v\.pos\) <= (\d+)/, 'roar r'),
  damnR: grab(ultSpots, /k === 'dlord'[^;]*dist\(u\.pos, v\.pos\) <= \(c\?\.rng \|\| (\d+)\)/, 'damn r'),
  soak: grab(begin, /hurt\(u, ([\d.]+ \* S) \* n \* tierOf\('flord'/, 'soak'),
  flood: grab(ultGo, /hurt\(v, ([\d.]+ \* S) \* tierOf\(id, 'ult'\), me, 1\) \} \} return true/, 'flood'),
  rainTurns: grab(ultGo, /G\.rain = \{ o: me, t: (\d+) \}/, 'rain t'),
  soakMax: grab(ultGo, /Math\.min\((\d+), \(v\.soak\?\.n/, 'soak max'),
  wing: grab(ultGo, /u\.wing = (\d+)/, 'wing'),
  ultEvery: grab(ultLeft, /Math\.floor\(G\.roll \/ (\d+)\)/, 'ult every'),
  bombR: grab(bombSpots, /dist\(k, l\.pos\) <= (\d+)/, 'bomb r'),
  buildMax: grab(buildSpots, /dist\(k, c\.pos\) <= (\d+)/, 'build max'),
  buildMin: grab(buildSpots, /dist\(k, c\.pos\) > (\d+)/, 'build min') + 1,
  chestStartD: grab(newGame, /dist\(k, h\) === (\d+) && !at\(k\)\); if \(f\.length\)/, 'chest start'),
  /* 4-player map values (the 6-seat map uses the BIG branch) */
  chestNew: grab(seaPhase, /for \(let i = 0; i < (?:\(BIG \? \d+ : )?(\d+)\)? && free\.length/, 'chest new'),
  chestCap: grab(seaPhase, /G\.chest\.length < (?:\(BIG \? \d+ : )?(\d+)/, 'chest cap'),
  wildBounty: grab(reward, /v\.wild \? (\d+) :/, 'wild bounty'),
  throneCut: grab(weak, /darkTiles\(b\.pos\)\.has\(u\.pos\)\) \? ([\d.]+) :/, 'throne'),
  throneTiles: grab(darkTiles, /slice\(0, (\d+)\)/, 'throne tiles'),
  dragonLine: grab(lines, /for \(let i = 0; i < (\d+); i\+\+\)/, 'dragon line'),
  spireTiles: grab(spireArea, /slice\(0, (\d+)\)/, 'spire tiles'),
};

const UNIT_KEYS = ['gap', 'wall', 'tower', 'sig', 'b', 'hp', 'd', 'r', 'cr', 'arm', 'spd', 'walk', 'fly', 'heal', 'ward', 'might', 'sight', 'venom', 'shock', 'splash', 'regen', 'frenzy', 'ride', 'p', 'f', 'e', 'max', 'wave', 'well'];
function unitRow(k) {
  const x = KIND[k], o = { k, n: x.n, role: x.role || null, rc: x.rc || null, t: x.t || '' };
  for (const key of UNIT_KEYS) if (x[key] !== undefined) o[key] = x[key];
  if (x.role) {
    o.tier = { hp: tierInfo(k, 'hp'), d: tierInfo(k, 'd') };
    o.ph = { hp: by(p => R0(x.hp * tierOf(k, 'hp', p))), d: by(p => R0(x.d * tierOf(k, 'd', p))) };
    o.armEff = (x.arm || 0) + (x.rc === 'dino' ? lit.dinoArmor : 0);
    o.regenAmt = x.regen ? x.regen * S : 0;
  }
  return o;
}
const races = {};
for (const rc of Object.keys(RACE)) {
  const sk = SKIN[rc], L = KIND.lord;
  const lord = {
    skin: sk, hp: L.hp, d: L.d, r: L.r, cr: L.cr, arm: L.arm,
    tier: { hp: tierInfo(sk, 'hp'), d: tierInfo(sk, 'd'), ult: tierInfo(sk, 'ult') },
    ph: { hp: by(p => R0(L.hp * tierOf(sk, 'hp', p))), d: by(p => R0(L.d * tierOf(sk, 'd', p))) },
  };
  const um = p => tierOf(sk, 'ult', p);
  const ult = { n: ULT[sk].n, t: ULT[sk].t };
  if (sk === 'dlord') Object.assign(ult, { lordPct: lit.damnPct * 100, r: lit.damnR });
  if (sk === 'mlord') Object.assign(ult, { dmg: by(p => R0(lit.starDmg * um(p))), r: lit.starR, gang: lit.gangR });
  if (sk === 'zlord') Object.assign(ult, { eatR: lit.devourR, roarR: lit.roarR });
  if (sk === 'flord') Object.assign(ult, { soak: by(p => R0(lit.soak * um(p))), flood: by(p => R0(lit.flood * um(p))), turns: lit.rainTurns, max: lit.soakMax });
  if (sk === 'ylord') Object.assign(ult, { wing: lit.wing });
  const units = Object.keys(KIND).filter(k => KIND[k].role && KIND[k].rc === rc).map(unitRow);
  const sig = Object.keys(KIND).filter(k => KIND[k].sig && KIND[k].rc === rc).map(unitRow)[0];
  const tower = Object.keys(KIND).filter(k => KIND[k].tower && KIND[k].rc === rc).map(unitRow)[0];
  races[rc] = { ...RACE[rc], lord, ult, units, sig, tower };
}
const twM = by(p => tierOf('b_tw_h', 'tw', p));
const o = {
  S, CRIT, LOW, TOP_HIT, PHASE_AT, TIER, FOUNT, lit,
  K: { FORT_AT, FORT_T, FORT_SH, FORT_CUT, FORT_POW, UNTANKED, ZONE_R, ZONE_PAY, CREEP_BACK, WAKE, CURSE, CURSE_CUT, CURSE_LORD, CURSE_UP, HIVE_CAP, SHOT, START, PAY, STEP, HEAD, BOUNTY, DICE_TURN, DICE_GAME, BOMB: BOMB * S, BOSS_WALK, HITS },
  tw: { m: twM, src: tierSrc('b_tw_h', 'tw'), tower: by(p => R0(KIND.b_tw_h.d * twM[p])), nexus: by(p => R0(KIND.b_core.d * twM[p])), towerR: KIND.b_tw_h.r, nexusR: KIND.b_core.r },
  nexus: unitRow('b_core'), basic: ['b_barr', 'b_farm', 'b_power'].map(unitRow),
  towers: Object.keys(KIND).filter(k => KIND[k].tower).map(unitRow),
  creeps: ['c_hound', 'c_golem'].map(unitRow),
  GOODS, races,
  curseNexus: R0(KIND.b_core.hp * CURSE_CUT),
  sera: by(() => 0).map((_, i) => ({ n: i + 2, hp: (lit.seraBase + lit.seraPer * (i + 2)) * S })),
  income: [2, 3, 4].map(n => ({ n, pay: [...Array(n).keys()].map(rank => Math.round(PAY + STEP * (rank - (n - 1) / 2))).reverse() })),
  food: { base: grab(foodIn, /=> (\d+) \+/, 'food base'), human: grab(foodIn, /'human' \? (\d+)/, 'food human'), farm: grab(foodIn, /'b_farm'\)\.length \* (\d+)/, 'farm') },
  energy: { mage: grab(powerIn, /'mage' \? (\d+)/, 'mage e'), furnace: grab(powerIn, /'b_power'\)\.length \* (\d+)/, 'furnace') },
  startInv: { f: 100, potion: 1 },
};
/* start food/potion from newGame literal */
o.startInv.f = grab(newGame, /rc: s\.rc \|\| pickRace\(\), f: (\d+)/, 'start food');
o.startInv.potion = grab(newGame, /inv: \{[^}]*potion: (\d+)/, 'start potion');
o.relic = { RAID: RAID * S, RAID_R, GATE_CD, FEATHER, raidHalf: grab(raids, /\? ([\d.]+) : 1\)/, 'raid half'), raid: by(p => R0(RAID * S * TIER.all.ult[p])), dawnPhase: grab(why, /k === 'dawn' && phaseOf\(G\.round\) < (\d)/, 'dawn phase') };
o.nexusFallCurse = /u\.k === 'lord' && !built\(u\.o, 'b_core'\)\.length/.test(seaPhase.toString());
/* Patch 4.0: Ascension paths (CLS), generic. Texts are English here; th.js carries the Thai ones */
const CLS_TXT = ['n', 'tag', 'role', 't1', 'un', 'ut', 'cn', 't2', 'good', 'bad', 'hint', 'soon'];
o.CLS = {};
for (const k of Object.keys(CLS)) {
  const c = CLS[k], row = { key: k, rc: c.rc, stats: {} };
  for (const f of CLS_TXT) if (c[f] !== undefined) row[f] = c[f];
  for (const f of Object.keys(c)) if (!CLS_TXT.includes(f) && f !== 'rc' && (typeof c[f] === 'number' || typeof c[f] === 'string')) row.stats[f] = c[f];
  o.CLS[k] = row;
}
o.paths = {}; for (const rc of Object.keys(RACE)) o.paths[rc] = pathsOf(rc);
Object.assign(o.K, { TOWERS_GAME, SUMMON_CAP, CAP, ASC_PICK, ASC_TOP, PRIME_POW, PRIME_CUT, CLS_HEAL, NEX_NOCUT, WING_DODGE });
o.walls = Object.keys(KIND).filter(k => KIND[k].wall).map(unitRow);
o.skins = SKIN;
/* print is split out (print.js) so tools/handbook/ult/*.js can add numbers first; a bare load still prints */
if (typeof NOPRINT === 'undefined') print(JSON.stringify(o));
