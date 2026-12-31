/* Ashen Reapers (reaper) numbers for the handbook, read from live core.js after dump.js.
   Constants (R_*) are read straight from core.js; literals inside functions go through grab(), which throws if a pattern moves. */
(function () {
  const sk = SKIN.reaper, um = p => tierOf(sk, 'ult', p), dAll = p => TIER.all.d[p], hpAll = p => TIER.all.hp[p];
  const reach = grab(rSpots, /dist\(k, u\.pos\) <= (\d+)/, 'reaper verdict reach');
  const ring = grab(rHits, /dist\(v\.pos, k\) <= (\d+)/, 'reaper verdict ring');
  const shades = grab(rVerdict, /fall\.length < \(c === 'rise' \? \d+ : (\d+)\)/, 'reaper verdict shades');
  const shadesRise = grab(rVerdict, /fall\.length < \(c === 'rise' \? (\d+) :/, 'reaper mass rising shades');
  const riseMin = grab(rVerdict, /while \(fall\.length < (\d+)\)/, 'reaper mass rising min');
  const shadeT = grab(rVerdict, /rShade\(me, f, (\d+)\)/, 'reaper shade turns');
  const titheT = grab(rDeath, /rShade\(o, v\.pos, (\d+),/, 'reaper tithe turns');
  const titheR = grab(rDeath, /dist\(l\.pos, v\.pos\) > (\d+)/, 'reaper tithe r');
  const guillPct = grab(rVerdict, /pct = c === 'guill' \? ([\d.]+) :/, 'reaper guill pct');
  const guillCap = grab(rVerdict, /cap = \(c === 'guill' \? ([\d.]+ \* S) :/, 'reaper guill cap');
  const guillWalk = grab(rVerdict, /speed\(u\) - (\d+)\)/, 'reaper guill walk');
  const headMul = grab(rCut, /'guill' \? ([\d.]+) : 1/, 'reaper headsman cut');
  const crumble = grab(rVerdict, /Math\.min\(R_WALL, \(([\d.]+ \* S) \* t/, 'reaper crumble');
  const crumblePct = grab(rVerdict, /\* S \* t \+ ([\d.]+) \* Math\.max\(0, v\.mx - v\.hp\)\) \* m\)/, 'reaper crumble pct');
  const riseSh = grab(rVerdict, /const sh = Math\.round\(([\d.]+ \* S) \* t\)/, 'reaper rise shield');
  const arc = grab(attack, /x\.arc \? ([\d.]+) :/, 'reaper arc');
  const arcN = grab(rArc, /slice\(0, (\d+)\)/, 'reaper arc n');
  const bellE = grab(rTurn, /p\.e \+= (\d+)/, 'reaper bell energy');
  const witherFerry = grab(rMark, /'rise' \? (\d+) : 1/, 'reaper ferry wither');
  const wardenStruct = grab(CLS.r_warden.on.hitMul, /isB\(v\) \? ([\d.]+) :/, 'reaper warden structures');
  const silent = grab(rSilence, /Math\.round\(([\d.]+) \* b\.mx\)/, 'reaper silent');
  const silentR = grab(rSilence, /dist\(b\.pos, l\.pos\) <= (\d+)/, 'reaper silent r');
  const ferryR = grab(CLS.r_ferry.on.begin, /dist\(u\.pos, l\.pos\) <= (\d+)/, 'reaper ferry r');
  const scentR = grab(rWalk, /dist\(f\.pos, u\.pos\) <= (\d+)/, 'reaper scent r');
  const scentWalk = grab(rWalk, /b \+= (\d+)/, 'reaper scent walk');
  const deaconR = grab(rReap, /dist\(s\.pos, v\.pos\) <= (\d+)/, 'reaper deacon reap r');
  Object.assign(races.reaper.ult, {
    dmg: by(p => R0(R_ULT * um(p))), pct: R_PCT, lcap: by(p => R0(R_LCAP * um(p))), reach, r: ring,
    shades, shadesRise, riseMin, shadeT, titheT, titheR,
    guillPct, guillCap: by(p => R0(guillCap * um(p))), guillWalk,
    crumble: by(p => R0(crumble * um(p))), crumblePct, crumbleCap: R_WALL, nexCut: NEX_NOCUT,
    riseSh: by(p => R0(riseSh * um(p))),
  });
  Object.assign(lit, {
    reaper_cut: by(p => R0(R_CUT * hpAll(p))), reaper_cutHead: by(p => R0(R_CUT * hpAll(p) * headMul)), reaper_headMul: headMul,
    reaper_claim: R_CLAIM, reaper_shadeCap: R_SHADE, reaper_chain: R_CHAIN,
    reaper_deaconSh: R_SH, reaper_deaconShTank: by(p => R0(R_SH * tierOf('r_tank', 'hp', p))), reaper_deaconHeal: R_DEACON, reaper_deaconR: deaconR,
    reaper_scent: by(p => R0(R_SCENT * tierOf('r_jung', 'd', p))), reaper_scentR: scentR, reaper_scentWalk: scentWalk,
    reaper_drain: R_DRAIN, reaper_dcap: by(p => R0(R_DCAP * dAll(p))),
    reaper_arc: arc, reaper_arcN: arcN,
    reaper_toll: R_TOLL, reaper_tmax: R_TMAX, reaper_knell: R_KNELL, reaper_bellHeal: R_BELL, reaper_bellE: bellE,
    reaper_ferry: by(p => R0(R_FERRY * hpAll(p))), reaper_ferryR: ferryR, reaper_witherFerry: witherFerry,
    reaper_wardenHp: CLS.r_warden.hp, reaper_wardenArm: CLS.r_warden.arm, reaper_wardenStruct: wardenStruct,
    reaper_wardenLord: by(p => R0(KIND.lord.hp * tierOf(sk, 'hp', p) * CLS.r_warden.hp)),
    reaper_silent: silent, reaper_silentR: silentR,
    reaper_headR: KIND.lord.r + (CLS.r_headsman.lordR || 0), reaper_lordR: KIND.lord.r,
    reaper_shadeHp: by(p => R0(KIND.r_shade.hp * tierOf('r_shade', 'hp', p))), reaper_shadeD: by(p => R0(KIND.r_shade.d * tierOf('r_shade', 'd', p))),
    reaper_shadeBounty: grab(reward, /v\.wild \? (\d+) :/, 'wild bounty'),
  });
})();
