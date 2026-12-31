/* Demon Lord numbers for the 4.0 handbook: Damnation stacks, Hell Rising, and the three Demon paths. */
(function () {
  const X = races.demon.ult, um = p => tierOf('dlord', 'ult', p);
  X.stk = {
    feast: grab(feast, /Math\.round\(v\.mx \* ([\d.]+)\)/, 'feast'),
    hellAt: grab(damned, /u\.dst === (\d+)\) hellRise/, 'hell stacks'),
    wingAt: grab(speed, /u\.dst >= (\d+) \? 2 : 1/, 'wing stacks'),
    reachAdd: grab(weapons, /u\.dst >= 1 \? (\d+) : 0/, 'stack reach'),
    hellR: grab(hellAt, /dist\(s\.pos, u\.pos\) <= (\d+)/, 'hell r'),
    hellPow: grab(power, /hellAt\(u\) \? ([\d.]+) : 1/, 'hell pow'),
    wingMul: grab(speed, /u\.dst >= \d+ \? (\d+) : 1/, 'wing walk'),
    skulls: (n => { if (!n) throw new Error('dump: corners() has no K( corners'); return n })((corners.toString().match(/K\(/g) || []).length),
    skullHp: KIND.b_skull.hp, skullArm: KIND.b_skull.arm,
  };
  X.lordPctBase = 100 / (1 / grab(ultGo, /Math\.ceil\(v\.hp \* \(c\?\.lordPct \|\| ([\d.]+)\)\)/, 'damn pct'));
  X.tyrant = { hp: CLS.d_tyrant.hp, sunder: SUNDER, leech: TYR_LEECH, brim: grab(CLS.d_tyrant.on.takeMul, /<= \d+ \? ([\d.]+) :/, 'brimstone'),
    brimR: grab(CLS.d_tyrant.on.takeMul, /dist\(SRC\.pos, l\.pos\) <= (\d+)/, 'brim r'), r: grab(sunderable, /dist\(l\.pos, b\.pos\) <= (\d+)/, 'sunder r'),
    leechPh: by(p => R0(TYR_LEECH * races.demon.lord.ph.d[p])) };
  const R = CLS.d_reaper;
  X.reap = { rng: R.rng, bounty: R.bounty, lordPct: R.lordPct * 100, jump: grab(reap, /dist\(x\.pos, from\) <= (\d+)\)/, 'reap jump'),
    dmg: by(p => R0(grab(reap, /hurt\(t, ([\d.]+ \* S) \* tierOf/, 'reap dmg') * um(p))), souls: grab(soul, /\(u\.souls \|\| 0\) >= (\d+)/, 'souls'),
    soulD: grab(R.on.dmg, /1 \+ ([\d.]+) \* l\.souls/, 'soul d'), soulHp: grab(R.on.life, /\* ([\d.]+ \* S)/, 'soul hp') };
  X.cov = { sh: COV_SH, shPh: by(p => R0(COV_SH * TIER.all.hp[p])), heal: COV_HEAL, r: grab(CLS.d_covenant.on.begin, /dist\(u\.pos, l\.pos\) <= (\d+)/, 'cov r'),
    psnTurns: grab(CLS.d_covenant.on.hitMul, /v\.psn = \{ n: (\d+)/, 'cov psn'),
    ultSh: by(p => R0(grab(covenant, /Math\.round\(([\d.]+ \* S) \* tierOf\('dlord'/, 'cov ult sh') * um(p))), ultR: grab(covenant, /dist\(a\.pos, l\.pos\) <= (\d+)\)/, 'cov ult r'),
    throne: grab(CLS.d_covenant.on.takeMul, /weak\(SRC\) === 1 \? ([\d.]+) :/, 'mobile throne'), throneR: grab(CLS.d_covenant.on.takeMul, /dist\(SRC\.pos, l\.pos\) <= (\d+)/, 'throne r') };
})();
