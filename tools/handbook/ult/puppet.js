/* Threadbound (puppet) numbers for the handbook, read from live core.js after dump.js.
   Constants (P_*) are read straight from core.js; literals inside functions go through grab(), which throws if a pattern moves. */
(function () {
  const sk = SKIN.puppet, um = p => tierOf(sk, 'ult', p), dAll = p => TIER.all.d[p], hpAll = p => TIER.all.hp[p];
  const fateAt = grab(pFlat, /G\.roll >= (\d+)\) a \+=/, 'puppet fate at');
  const twelve = grab(pFate, /tot0 < (\d+) && tot >= \d+\) clsHook\(G\.turn, 'twelve'\)/, 'puppet twelve');
  const strikeLo = grab(pStrike, /w\.d \* \(([\d.]+) \+ Math\.random\(\) \* [\d.]+\)/, 'puppet strike lo');
  const strikeSpan = grab(pStrike, /w\.d \* \([\d.]+ \+ Math\.random\(\) \* ([\d.]+)\)/, 'puppet strike span');
  const cordSteps = grab(pCord, /for \(let i = 0; i < (\d+); i\+\+\)/, 'puppet cord steps');
  const marshalStruct = grab(CLS.p_marshal.on.hitMul, /isB\(v\) && G\.roll >= \d+ \? ([\d.]+) :/, 'puppet colossal');
  const marshalAt = grab(CLS.p_marshal.on.hitMul, /G\.roll >= (\d+) \?/, 'puppet colossal at');
  const loomR = grab(CLS.p_loom.on.begin, /dist\(u\.pos, l\.pos\) <= (\d+)/, 'puppet loom r');
  const loomHeal = grab(CLS.p_loom.on.begin, /Math\.round\(([\d.]+ \* S) \* tierU/, 'puppet loom heal');
  const loomCritR = grab(CLS.p_loom.on.takeMul, /dist\(v\.pos, l\.pos\) > (\d+)/, 'puppet loom crit r');
  const encoreR = grab(pEncore, /dist\(x\.pos, l\.pos\) <= (\d+)/, 'puppet encore r');
  const loomDice = grab(CLS.p_loom.on.top, /\(p\.inv\.die \|\| 0\) \+ (\d+)/, 'puppet loom dice');
  Object.assign(races.puppet.ult, {
    dmg: by(p => R0(P_THEATER * S * um(p))), strangle: by(p => R0(P_STRANGLE * S * um(p))), reach: P_THEATER_R, chain: P_CHAIN, threads: grab(pHits, /'cord' \? \d+ : (\d+)/, 'puppet threads'),
    strikeLo, strikeHi: +(strikeLo + strikeSpan).toFixed(2),
    hijack: by(p => R0(P_HIJACK * S * um(p))), cord: by(p => R0(P_CORD * S * um(p))), cordSteps, encoreR,
  });
  Object.assign(lit, {
    puppet_floor: P_FLOOR, puppet_floorRazor: P_FLOOR_RAZOR, puppet_fateAt: fateAt,
    puppet_fate: by(p => R0(P_FATE * S * dAll(p))), puppet_fateStage: by(p => R0(P_FATE_STAGE * S * dAll(p))),
    puppet_fan: by(p => R0(P_FAN * S * dAll(p))), puppet_fanCap: P_FAN_CAP, puppet_fanMax: by(p => R0(P_FAN * S * dAll(p) * P_FAN_CAP)),
    puppet_snip: P_SNIP, puppet_lordR: KIND.lord.r + P_LORD_R,
    puppet_martyr: P_MARTYR, puppet_martyrR: P_MARTYR_R, puppet_martyrRMarshal: P_MARTYR_R + 1,
    puppet_tether: P_TETHER, puppet_tetherR: P_TETHER_R,
    puppet_rescue: P_RESCUE, puppet_rescueR: P_RESCUE_R, puppet_rescueSh: by(p => R0(P_RESCUE_SH * S * tierOf('p_sup', 'hp', p))),
    puppet_stageEvery: P_STAGE_EVERY, puppet_diceGame: DICE_GAME, puppet_diceTurn: DICE_TURN,
    puppet_marshalHp: CLS.p_marshal.hp, puppet_marshalLord: by(p => R0(KIND.lord.hp * tierOf(sk, 'hp', p) * CLS.p_marshal.hp)),
    puppet_marshalStruct: marshalStruct, puppet_marshalAt: marshalAt,
    puppet_razorCrit: P_RAZOR_CRIT, puppet_encoreDice: P_ENCORE_DICE, puppet_encoreHeal: P_ENCORE_HEAL, puppet_clsHeal: CLS_HEAL,
    puppet_loomR: loomR, puppet_loomHeal: by(p => R0(loomHeal * hpAll(p))), puppet_loomCritR: loomCritR,
    puppet_loomDice: loomDice, puppet_loomSh: P_LOOM_SH, puppet_twelve: twelve,
  });
})();
