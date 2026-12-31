/* Alien Lord numbers for the 4.0 handbook: Brood Fall (egg pods, Hatchlings) and the three Alien paths. */
(function () {
  const X = races.beast.ult, um = p => tierOf('alord', 'ult', p), tA = p => TIER.all.hp[p];
  const podMul = grab(ultGo, /v\.egg = \{ by: me, t: \d+ \}; ev\('egg', \{ u: v\.id \}\); hurt\(v, ([\d.]+ \* S)/, 'pod dmg');
  X.pod = by(p => R0(podMul * um(p)));
  X.eggT = grab(ultGo, /v\.egg = \{ by: me, t: (\d+) \}/, 'egg turns');
  X.tier = by(um);
  const sp = KIND.a_spawn; X.spawn = { hp: by(p => R0(sp.hp * tierOf('a_spawn', 'hp', p))), d: by(p => R0(sp.d * tierOf('a_spawn', 'd', p))) };
  const sweep = by(p => R0(A_SWEEP * S * um(p)));
  X.lance = { dmg: by(p => R0(A_LANCE * S * um(p))), r: A_LANCE_R, side: by(p => R0(grab(aLance, /hurt\(v, ([\d.]+ \* S) \* tier \* m/, 'lance side') * um(p))), sweep,
    hp: CLS.a_lance.hp, bld: grab(CLS.a_lance.on.hitMul, /isB\(v\) \? ([\d.]+) :/, 'lance bld'), sun: A_SUNDER, sunR: grab(aLance, /r: G\.round \+ (\d+)/, 'beacon rounds'), nexKeep: NEX_NOCUT };
  X.abduct = { r: A_ABDUCT_R, sweep, dmg: by(p => R0(grab(aAbduct, /hurt\(t, ([\d.]+ \* S) \* tierOf/, 'tractor') * um(p))),
    exec: grab(CLS.a_abduct.on.hitMul, /v\.mx \/ 2 \? ([\d.]+) :/, 'abduct exec') };
  const stormF = grab(aStorm, /d = ([\d.]+ \* S \* [\d.]+ \/ [\d.]+) \* tier/, 'storm');
  X.hive = { dmg: by(p => R0(stormF * um(p))), heal: by(p => R0(grab(aStorm, /h = Math\.round\(([\d.]+ \* S) \* tier\)/, 'storm heal') * um(p))),
    r: grab(CLS.a_hive.on.begin, /dist\(u\.pos, l\.pos\) <= (\d+)/, 'hive r'), regen: by(p => R0(S * tA(p))),
    mind: grab(CLS.a_hive.on.takeMul, /\? ([\d.]+) : undefined/, 'hivemind'), mindR: grab(CLS.a_hive.on.takeMul, /dist\(v\.pos, l\.pos\) <= (\d+)/, 'mind r') };
  X.lanceRegen = by(p => R0(grab(CLS.a_lance.on.begin, /Math\.round\(([\d.]+ \* S) \* tierU/, 'lance regen') * races.beast.lord.tier.hp.m[p]));
})();
