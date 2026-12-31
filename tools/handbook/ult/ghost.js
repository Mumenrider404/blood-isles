/* Night Phantoms (ghost) numbers for the handbook, read from live core.js after dump.js.
   Constants (G_*) are read straight from core.js; literals inside functions go through grab(), which throws if a pattern moves. */
(function () {
  const sk = SKIN.ghost, um = p => tierOf(sk, 'ult', p), dAll = p => TIER.all.d[p], hpAll = p => TIER.all.hp[p];
  const flee = grab(gFlee, /for \(let i = 0; i < (\d+); i\+\+\)/, 'ghost flee tiles');
  const drag = grab(gDrag, /for \(let i = 0; i < (\d+) && dist/, 'ghost maw drag');
  const shaken = grab(gSlow, /Math\.max\(1, n - (\d+)\)/, 'ghost shaken');
  const waxT = grab(gUlt, /b\.gwax = \{ o: me, r: G\.round \+ (\d+) \}/, 'ghost wax rounds');
  const wail = grab(gWail, /\? ([\d.]+) : 1/, 'ghost wail');
  const mist = grab(gHit, /m \*= ([\d.]+);\s*return m/, 'ghost mist');
  const mistAt = grab(gHit, /if \(n >= (\d+) && rcOf\(v\) === 'ghost'/, 'ghost mist range');
  const gorge = grab(gHit, /G\.round === u\.gorge \+ 1\) m \*= ([\d.]+)/, 'ghost gorge');
  const feast = grab(gFeast, /Math\.round\(([\d.]+ \* S) \* tierU\(u, 'hp'\)\)/, 'ghost feast heal');
  const mistHeal = grab(gTurn, /Math\.round\(([\d.]+ \* S) \* tierU\(u, 'hp'\)\)/, 'ghost mist heal');
  const grudgeMaw = grab(gGrudge, /c === 'maw' && topOn\(l\) \? ([\d.]+) : 1/, 'ghost grudge maw');
  const hexStruct = grab(CLS.g_siege.on.hitMul, /\? ([\d.]+) : undefined/, 'ghost grave-soil');
  const hexR = grab(CLS.g_siege.on.hitMul, /dist\(u\.pos, l\.pos\) <= (\d+)/, 'ghost grave-soil r');
  const potR = grab(gPot, /dist\(b\.pos, v\.pos\) <= (\d+)/, 'ghost pot r');
  const threadR = grab(CLS.g_support.on.begin, /dist\(u\.pos, l\.pos\) <= (\d+)/, 'ghost thread r');
  const jarR = grab(gKill, /dist\(v\.pos, l\.pos\) <= (\d+)\)\) return/, 'ghost jar r');
  const embCap = grab(gCap, /'maw' \? \d+ : (\d+)/, 'ghost ember cap');
  const embCapMaw = grab(gCap, /'maw' \? (\d+) :/, 'ghost ember cap maw');
  const phraiCapPot = grab(gPhraiCap, /'lantern' \? (\d+) :/, 'ghost phrai cap pot');
  Object.assign(races.ghost.ult, {
    dmg: by(p => R0(G_ULT * S * um(p))), reach: G_REACH, r: G_RING, flee, knock: by(p => R0(G_KNOCK * S * um(p))), shaken,
    sh: by(p => R0(G_SH * S * um(p))),
    hex: by(p => R0(G_HEX * S * um(p))), wax: G_WAX, waxT, nexCut: NEX_NOCUT,
    maw: by(p => R0(G_MAW * S * um(p))), mawAdd: G_MAW_ADD, mawCap: G_MAW_CAP, drag,
    lant: by(p => R0(G_LANT * S * um(p))),
  });
  Object.assign(lit, {
    ghost_lordR: KIND.lord.r + (RACE.ghost.lr || 0), ghost_lordRMaw: KIND.lord.r + (RACE.ghost.lr || 0) + (CLS.g_assassin.lr || 0),
    ghost_grudge: by(p => R0(G_GRUDGE * S * dAll(p))), ghost_grudgeMaw: grudgeMaw,
    ghost_ember: by(p => R0(G_EMB_D * S * dAll(p))), ghost_embCap: embCap, ghost_embCapMaw: embCapMaw,
    ghost_mark: G_MARK, ghost_mark2: G_MARK2, ghost_crit: G_CRIT, ghost_refund: G_REFUND,
    ghost_phraiCap: KIND.b_shrine.shrine, ghost_phraiCapPot: phraiCapPot,
    ghost_phraiHp: by(p => R0(KIND.g_phrai.hp * tierOf('g_phrai', 'hp', p))), ghost_phraiSpd: KIND.g_phrai.spd, ghost_phraiD: by(p => R0(KIND.g_phrai.d * tierOf('g_phrai', 'd', p))),
    ghost_wail: wail, ghost_wailR: KIND.g_tank.wail, ghost_mist: mist, ghost_mistAt: mistAt, ghost_mistR: KIND.g_sup.mist,
    ghost_mistHeal: by(p => R0(mistHeal * hpAll(p))), ghost_gorge: gorge, ghost_feast: by(p => R0(feast * tierOf('g_mid', 'hp', p))),
    ghost_leech: KIND.g_jung.leech,
    ghost_siegeHp: CLS.g_siege.hp, ghost_siegeArm: CLS.g_siege.arm, ghost_siegeLord: by(p => R0(KIND.lord.hp * tierOf(sk, 'hp', p) * CLS.g_siege.hp)),
    ghost_hexStruct: hexStruct, ghost_hexR: hexR, ghost_pot: G_POT, ghost_potCap: G_POT_CAP, ghost_potR: potR,
    ghost_feed: G_FEED, ghost_clsHeal: CLS_HEAL,
    ghost_thread: G_THREAD, ghost_threadR: threadR, ghost_jarR: jarR,
  });
})();
