/* Human Lord numbers for the 4.0 handbook: Kingsfall (leaping cleave, Cross of Ruin) and the three Human paths.
   Runs after core.js and dump.js. Every pattern fails loudly through grab(). */
(function () {
  const X = races.human.ult, um = p => tierOf('hlord', 'ult', p);
  const kf = {
    mul: grab(kingsfall, /hurt\(v, \(([\d.]+) \* best\(u, 1\)\.d/, 'kf mul'),
    pct: grab(kingsfall, /best\(u, 1\)\.d \+ ([\d.]+) \* Math\.max\(0, v\.hp\)/, 'kf pct'),
    hunt: grab(hunt, /dist\(u\.pos, v\.pos\) <= (\d+)/, 'kf hunt'),
    waves: grab(kingsfall, /wave < (\d+)/, 'kf waves'),
    six: grab(natSix, /G\.dice\[0\] === (\d+)/, 'natural six'),
    crossDiv: grab(crossRuin, /Math\.ceil\(v\.mx \/ (\d+)\)/, 'cross div'),
  };
  kf.blow = by(p => R0(kf.mul * races.human.lord.ph.d[p])); /* 3 x the Lord's blow, before the % part and armor */
  X.kf = kf;
  /* the straight line Kingsfall kept by Bastion and Oath: 15*S + 15% of life left, x ult tier */
  const lineFlat = grab(ultGo, /hurt\(v, \(([\d.]+ \* S) \+ [\d.]+ \* Math\.max\(0, v\.hp\)\) \* \(u\.x2/, 'line flat');
  const linePct = grab(ultGo, /hurt\(v, \([\d.]+ \* S \+ ([\d.]+) \* Math\.max\(0, v\.hp\)\) \* \(u\.x2/, 'line pct');
  X.tier = by(um);
  X.line = { flat: by(p => R0(lineFlat * um(p))), pct: by(p => +(linePct * um(p) * 100).toFixed(2)) };
  const B = CLS.h_bastion, D = CLS.h_duelist;
  X.bastion = { hp: B.hp, arm: B.arm, twIn: B.twIn, reach: B.reach,
    ramAdd: grab(B.on.ultHit, /\? [\d.]+ : ([\d.]+)\) \* v\.mx/, 'ram add'), ramAddNex: grab(B.on.ultHit, /'b_core' \? ([\d.]+) :/, 'ram nex'),
    stdLord: grab(standard, /u === l \? ([\d.]+) :/, 'std lord'), stdAlly: grab(standard, /<= \d+ \? ([\d.]+) : 1/, 'std ally'), stdR: grab(standard, /dist\(u\.pos, l\.pos\) <= (\d+)/, 'std r'),
    nexKeep: NEX_NOCUT };
  X.duel = { d: DUEL_D, crit: DUEL_CRIT, pct: DUEL_PCT, step: DUEL_STEP, heal: DUEL_HEAL,
    regi: grab(duelHit, /v\.hp < v\.mx \* [\d.]+\) m \*= ([\d.]+)/, 'regicide'), regiAt: grab(duelHit, /v\.hp < v\.mx \* ([\d.]+)\) m \*=/, 'regi at') };
  const lineHeal = grab(oathLine, /Math\.round\(([\d.]+ \* S) \* t\)/, 'oath line heal');
  X.oath = { vow: OATH_VOW, vowPh: by(p => R0(OATH_VOW * TIER.all.hp[p])), cut: OATH_CUT, sh: OATH_SH, food: OATH_FOOD, ban: OATH_BAN,
    r: grab(CLS.h_oath.on.begin, /topOn\(l\) \? \d+ : (\d+)/, 'oath r'), rTop: grab(CLS.h_oath.on.begin, /topOn\(l\) \? (\d+) :/, 'oath r top'),
    heal: by(p => R0(lineHeal * um(p))), flat: by(p => R0(lineFlat * OATH_CUT * um(p))), pct: by(p => +(linePct * OATH_CUT * um(p) * 100).toFixed(2)) };
  /* shared 4.0 rules (used by all three of this agent's races) */
  lit.h40_pick = ASC_PICK; lit.h40_top = ASC_TOP; lit.h40_towers = TOWERS_GAME; lit.h40_summon = SUMMON_CAP; lit.h40_hive = HIVE_CAP;
  lit.h40_clsHeal = CLS_HEAL; lit.h40_nexKeep = NEX_NOCUT; lit.h40_untanked = UNTANKED; lit.h40_fortAt = FORT_AT; lit.h40_fortCut = FORT_CUT;
  lit.h40_wallD = grab(wallUp, /dist\(i, c\.pos\) === (\d+)/, 'wall dist');
  for (const rc of ['human', 'demon', 'beast']) { const w = KIND['b_wall_' + rc]; lit['h40_wall_' + rc] = { hp: w.hp, arm: w.arm, gap: w.gap } }
})();
