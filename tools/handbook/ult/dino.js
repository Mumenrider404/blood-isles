/* Dino ult and path numbers for the 4.0 handbook. Runs under jsc after core.js and dump.js.
   Every value is read from live core.js; grab() throws if a pattern stops matching. */
(function () {
  const X = races.dino.ult, Z = CLS.z_titan, A = CLS.z_apex, N = CLS.z_nest, T = p => tierOf('zlord', 'ult', p);
  const P = primeval.toString();
  X.pow = PRIME_POW; X.cut = PRIME_CUT;
  X.turns = grab(P, /G\.prime = \{ o: me, t: (\d+) \}/, 'prime turns');
  X.every = grab(P, /u\.pst >= (\d+)/, 'meteor every');
  X.metOdds = grab(P, /hit = all\.filter\(\(\) => Math\.random\(\) < ([\d.]+)\)/, 'meteor odds');
  X.metOwn = grab(P, /const f = v\.o === me \? ([\d.]+) : [\d.]+/, 'meteor own');
  X.metFoe = grab(P, /const f = v\.o === me \? [\d.]+ : ([\d.]+)/, 'meteor foe');
  if (!/primeAt\(v\)\) d = Math\.max\(LOW, Math\.round\(d \* \(1 - PRIME_CUT\)\)\)/.test(hurt.toString())) throw new Error('dump: prime cut moved in hurt()');
  if (!/primeAt\(u\) \? PRIME_POW : 1/.test(power.toString())) throw new Error('dump: prime pow moved in power()');
  /* roar (Pounce, Brood Roar) */
  X.eatR = grab(prey, /dist\(u\.pos, v\.pos\) <= (\d+)/, 'prey r');
  X.roarR = grab(roarAt, /dist\(u\.pos, v\.pos\) <= (\d+)/, 'roar r');
  const roarD = grab(zRoar, /hurt\(v, \(([\d.]+ \* S) \* \(u\.x2/, 'roar lord');
  X.lordDmg = by(p => R0(roarD * T(p)));
  /* Titan */
  X.titanHp = Z.hp; X.titanArm = Z.arm;
  X.titanTw = grab(Z.on.takeMul, /DEF\(SRC\) \? ([\d.]+) :/, 'titan tw');
  X.titanTapR = grab(Z.on.spots, /dist\(l\.pos, v\.pos\) <= (\d+)/, 'titan tap r');
  const qd = grab(quake, /d = ([\d.]+ \* S) \* \(u\.x2/, 'quake d');
  X.quake = by(p => R0(qd * T(p)));
  X.quakeR = grab(quake, /dist\(b\.pos, u\.pos\) <= (\d+)\)/, 'quake r');
  X.quakeHeal = 1 / grab(quake, /healCls\(u, Math\.round\(dealt \/ (\d+)\)\)/, 'quake heal');
  X.nexHalf = NEX_NOCUT; X.clsHeal = CLS_HEAL;
  /* Apex Predator */
  X.apexMul = grab(A.on.hitMul, /\? ([\d.]+) : undefined/, 'apex mul');
  const ah = grab(A.on.kill, /Math\.round\(([\d.]+ \* S) \* TIER\.all\.hp/, 'apex heal');
  X.apexHeal = by(p => R0(ah * TIER.all.hp[p]));
  X.leap = grab(A.on.spots, /dist\(k, l\.pos\) <= (\d+)/, 'leap');
  X.apexEat = grab(pounce, /zRoar\(u, (\d+),/, 'apex eat');
  X.frenzyLost = grab(pounce, /top \? v => ([\d.]+) \* tierOf/, 'frenzy lost') * T(2); X.frenzyLost = +X.frenzyLost.toFixed(4);
  X.frenzyPer = grab(A.on.dmg, /1 \+ ([\d.]+) \* l\.fr\.n/, 'frenzy per');
  X.frenzyMax = grab(pounce, /Math\.min\((\d+), \(u\.fr/, 'frenzy max');
  /* Nest Matriarch */
  X.nestCut = grab(N.on.takeMul, /\? ([\d.]+) : undefined/, 'nest cut');
  X.nestR = grab(N.on.takeMul, /dist\(v\.pos, l\.pos\) <= (\d+)/, 'nest r');
  const nh = grab(N.on.begin, /Math\.round\(([\d.]+ \* S) \* tierU/, 'nest heal');
  X.nestHeal = by(p => R0(nh * TIER.all.hp[p]));
  X.hatchMax = grab(N.on.begin, /u\.hatch\)\.length < (\d+)/, 'hatch max');
  X.hatchKind = grab(N.on.begin, /add\(('\w+'), l\.o/, 'hatch kind');
  const bh = grab(brood, /H = ([\d.]+ \* S) \* tierOf/, 'brood heal');
  X.brood = by(p => R0(bh * T(p)));
  X.broodR = grab(brood, /dist\(a\.pos, u\.pos\) <= (\d+)/, 'brood r');
  X.nestEat = grab(brood, /zRoar\(u, (\d+)\)/, 'nest eat');
  X.summonCap = SUMMON_CAP; X.hiveCap = HIVE_CAP;
  X.wallGap = KIND.b_wall_dino.gap; X.wallHp = KIND.b_wall_dino.hp; X.wallArm = KIND.b_wall_dino.arm;
  X.wallD = grab(wallUp, /dist\(i, c\.pos\) === (\d+)/, 'wall ring'); X.ascPick = ASC_PICK; X.ascTop = ASC_TOP; X.towersGame = TOWERS_GAME;
})();
