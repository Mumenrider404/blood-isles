/* Mage ult and path numbers for the 4.0 handbook. Runs under jsc after core.js and dump.js.
   Every value is read from live core.js; grab() throws if a pattern stops matching. */
(function () {
  const X = races.mage.ult, RF = CLS.m_rift, BL = CLS.m_blink, CH = CLS.m_chrono, T = p => tierOf('mlord', 'ult', p);
  const G0 = ultGo.toString();
  const sd = grab(G0, /hurt\(v, ([\d.]+ \* S) \* \(u\.x2 \? 2 : 1\) \* tierOf\(id, 'ult'\) \* weak\(u\), me, 1\); if \(G\.U\.includes\(v\) && !isLev\(v\) && !\(v\.wing > 0\)\) \{ v\.st = 1/, 'star dmg');
  X.star = by(p => R0(sd * T(p)));
  X.starR = grab(G0, /fall = id === 'mlord' \? G\.U\.filter\(v => foe\(u, v\) && !isB\(v\) && dist\(v\.pos, k\) <= (\d+)\)/, 'star r');
  X.gangR = grab(gang, /dist\(a\.pos, u\.pos\) <= (\d+)/, 'gang r');
  /* Riftwarden */
  X.riftE = grab(RF.on.begin, /\.e \+= (\d+)/, 'rift energy');
  X.riftAuraR = grab(RF.on.hitMul, /dist\(u\.pos, l\.pos\) <= (\d+)\)\) \?/, 'rift aura r');
  X.riftMul = grab(RF.on.hitMul, /\) \? ([\d.]+) : undefined/, 'rift mul');
  const rd = grab(RF.on.ultCast, /d: (\d+), wall/, 'rift d');
  X.rift = by(p => R0(rd * S * T(p)));
  X.riftR = grab(RF.on.ultCast, /r: (\d+), d:/, 'rift r');
  X.sunder = M_SUNDER; X.sunderRounds = grab(mGate, /msun = \{ o: me, r: G\.round \+ (\d+) \}/, 'sunder rounds');
  X.nexHalf = NEX_NOCUT;
  /* Starblade */
  X.blink = by(p => R0(M_BLINK * S * T(p))); X.blinkR = M_BLINK_R;
  X.blinkStarR = grab(BL.on.ultCast, /r: (\d+), d: M_BLINK/, 'blink r');
  X.blinkMul = grab(BL.on.hitMul, /u === l && !isB\(v\) \? ([\d.]+) : 1/, 'blink mul');
  X.horizon = grab(BL.on.hitMul, /v\.st && !isB\(v\) \? ([\d.]+) : 1/, 'horizon');
  X.horizonHeal = grab(mGate, /healCls\(u, st \* ([\d.]+ \* S)\)/, 'horizon heal');
  X.clsHeal = CLS_HEAL;
  /* Chronomancer */
  X.chronoHeal = by(p => R0(M_HEAL * S * TIER.all.hp[p]));
  X.chronoR = grab(CH.on.begin, /dist\(u\.pos, l\.pos\) <= (\d+)\)/, 'chrono r');
  const cd = grab(CH.on.ultCast, /d: (\d+), sh/, 'chrono d');
  X.chrono = by(p => R0(cd * S * T(p)));
  X.chronoSh = M_SH;
  X.wardE = grab(CH.on.ultCast, /\.e \+= (\d+)/, 'ward energy');
  X.wardSh = grab(CH.on.ultCast, /l\.sh = Math\.max\(l\.sh \|\| 0, ([\d.]+ \* S)\)/, 'ward shield');
  X.wallGap = KIND.b_wall_mage.gap; X.wallHp = KIND.b_wall_mage.hp; X.wallArm = KIND.b_wall_mage.arm;
  X.wallD = grab(wallUp, /dist\(i, c\.pos\) === (\d+)/, 'wall ring'); X.ascPick = ASC_PICK; X.ascTop = ASC_TOP; X.towersGame = TOWERS_GAME; X.summonCap = SUMMON_CAP;
})();
