/* Kilnforged (mech) numbers for the handbook, read from live core.js after dump.js.
   Constants (K_*) are read straight from core.js; literals inside functions go through grab(), which throws if a pattern moves. */
(function () {
  const sk = SKIN.mech, um = p => tierOf(sk, 'ult', p), hpAll = p => TIER.all.hp[p];
  const lockR = grab(kBarrage, /dist\(a\.pos, u\.pos\) <= (\d+)\), \(o\.sh/, 'mech lock r');
  const railLockR = grab(kRail, /dist\(a\.pos, u\.pos\) <= (\d+)\), K_LOCK/, 'mech rail lock r');
  const domeSh = grab(CLS.k_support.on.ultCast, /sh: (\d+ \* S) \}/, 'mech dome shield');
  const jamT = grab(CLS.k_siege.on.ultAfter, /r: G\.round \+ (\d+) \}/, 'mech jam rounds');
  const gridR = grab(CLS.k_support.on.begin, /dist\(b\.pos, a\.pos\) <= (\d+)/, 'mech grid r');
  const lordR = grab(kReach, /u\.k === 'lord' \? (\d+) : 0/, 'mech lord reach');
  const overR = grab(kReach, /kOver\(u\) \? (\d+) : 0/, 'mech overclock reach');
  const overW = grab(speed, /kOver\(u\) \? (\d+) : 0/, 'mech overclock walk');
  Object.assign(races.mech.ult, {
    dmg: by(p => R0(K_ULT * S * um(p))), r: K_R, area: K_AREA, slag: K_SLAG,
    lock: by(p => R0(K_LOCK * um(p))), lockR,
    rail: by(p => R0(K_RAIL * S * um(p))), railLen: K_RAIL_R, railLockR,
    dome: by(p => R0(K_ULT * S * K_DOME * um(p))), domePct: K_DOME, domeSh: by(p => R0(domeSh * um(p))),
    jam: K_JAM, jamT, nexCut: NEX_NOCUT,
  });
  races.mech.ult.slagCost = grab(kCost, /path\.length - (1) \+/, 'slag base') + 1; /* a slag tile costs its 1 step plus 1 more */
  Object.assign(lit, {
    mech_brace: K_BRACE, mech_sh: by(p => R0(K_SH * hpAll(p))), mech_conduit: K_CONDUIT, mech_shConduit: by(p => R0(K_SH * hpAll(p) * K_CONDUIT)),
    mech_conduitE: K_CONDUIT_E, mech_anc: K_ANC, mech_ancR: K_ANC_R, mech_shrap: K_SHRAP,
    mech_weld: by(p => R0(K_WELD * hpAll(p))), mech_weldR: KIND.k_sup.weld, mech_fix: K_FIX, mech_grind: K_GRIND,
    mech_kiln: K_KILN, mech_over: K_OVER, mech_overW: overW, mech_overR: overR, mech_wall: K_WALL,
    mech_legs: K_LEGS, mech_crit: K_CRIT, mech_melt: K_MELT, mech_meltE: K_MELT_E, mech_ram: K_RAM,
    mech_grid: K_GRID, mech_gridSh: K_GRID_SH, mech_gridR: gridR, mech_lordR: KIND.lord.r + lordR,
    mech_mortarR: KIND.k_carry.r + 1, mech_tankArm: KIND.k_tank.arm,
    mech_siegeHp: CLS.k_siege.hp, mech_siegeArm: KIND.lord.arm + CLS.k_siege.arm,
    mech_siegeLord: by(p => R0(KIND.lord.hp * tierOf(sk, 'hp', p) * CLS.k_siege.hp)),
    mech_gridTower: R0(KIND.b_tw_k.hp * K_GRID),
  });
})();
