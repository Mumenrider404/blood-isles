/* Ashwyrm (wyrm) numbers for the handbook. Runs after core.js + dump.js (NOPRINT), before print.js.
   Every value is read from live core.js: named WY_* constants, CLS rows, or literals grabbed out of hook sources. Fails loudly. */
(function () {
  const need = (v, label) => { if (v === undefined || v === null || (typeof v === 'number' && isNaN(v))) throw new Error('ult/wyrm.js: missing ' + label); return v };
  const T = (p) => tierOf('wlord', 'ult', p), HP = (p) => TIER.all.hp[p];
  const X = races.wyrm.ult;
  /* Cataclysm Breath */
  X.hit = by(p => R0(need(WY_HIT, 'WY_HIT') * S * T(p)));
  X.burn = by(p => R0(need(WY_BURN, 'WY_BURN') * S * T(p)));
  X.r = need(WY_R, 'WY_R');
  X.last = need(WY_LAST, 'WY_LAST');
  if (!/\[k, \.\.\.NB\[k\]\]/.test(wyZone.toString())) throw new Error('ult/wyrm.js: breath is no longer tile + ring');
  X.tiles = 7; /* the tile and its 6 neighbours (checked just above) */
  /* Dragon Hoard and race gifts */
  Object.assign(lit, {
    wyrm_step: need(WY_STEP, 'WY_STEP'), wyrm_tiers: need(WY_TIERS, 'WY_TIERS'), wyrm_d: need(WY_D, 'WY_D'), wyrm_arm: need(WY_ARM, 'WY_ARM') * 1,
    wyrm_sun: need(WY_SUN, 'WY_SUN'), wyrm_sunT: need(WY_SUN_T, 'WY_SUN_T'), wyrm_pierce: need(WY_PIERCE, 'WY_PIERCE'),
    wyrm_slag: by(p => R0(need(WY_SLAG, 'WY_SLAG') * S * tierOf('w_tank', 'd', p))), wyrm_slagR: need(KIND.w_tank.slag, 'slag reach'),
    wyrm_ember: by(p => R0(need(WY_EMBER, 'WY_EMBER') * S * HP(p))), wyrm_emberArm: need(WY_EMBER_ARM, 'WY_EMBER_ARM'), wyrm_emberR: need(KIND.w_sup.ember, 'ember reach'),
    wyrm_plunder: need(WY_PLUNDER, 'WY_PLUNDER'), wyrm_vault: need(WY_VAULT, 'WY_VAULT'), wyrm_tribute: need(WY_TRIBUTE, 'WY_TRIBUTE'),
    wyrm_heat: need(WY_HEAT, 'WY_HEAT') * S, wyrm_heatR: need(KIND.b_hoard.vault, 'vault reach'),
    wyrm_botKeep: [grab(wyKeep, /\(G\.round >= ASC_PICK \? \d+ : (\d+)\)/, 'bot keep early'), grab(wyKeep, /\(G\.round >= ASC_PICK \? (\d+) :/, 'bot keep mid')],
    /* paths */
    wyrm_caldera: need(WY_CALDERA, 'WY_CALDERA'), wyrm_calderaR: grab(CLS.w_siege.on.hitMul, /dist\(u\.pos, l\.pos\) <= (\d+)/, 'caldera reach'),
    wyrm_melt: by(p => R0(need(WY_MELT, 'WY_MELT') * S * T(p))), wyrm_meltTw: grab(CLS.w_siege.on.takeMul, /z\.melt\) \? ([\d.]+) :/, 'melt tower cut'),
    wyrm_dive: by(p => R0(need(WY_DIVE, 'WY_DIVE') * S * T(p))), wyrm_diveR: need(WY_DIVE_R, 'WY_DIVE_R'), wyrm_crit: need(WY_CRIT, 'WY_CRIT'),
    wyrm_price: need(WY_PRICE, 'WY_PRICE'), wyrm_priceHeal: need(WY_PRICE_HEAL, 'WY_PRICE_HEAL'),
    wyrm_aegis: by(p => R0(need(WY_AEGIS, 'WY_AEGIS') * HP(p))), wyrm_aegisR: grab(CLS.w_support.on.begin, /dist\(u\.pos, l\.pos\) <= (\d+)/, 'aegis reach'),
    wyrm_sanct: by(p => R0(need(WY_SANCT, 'WY_SANCT') * S * T(p))), wyrm_toll: need(WY_TOLL, 'WY_TOLL'), wyrm_save: need(WY_SAVE, 'WY_SAVE'),
    wyrm_tributeR: grab(wyTribute, /dist\(v\.pos, l\.pos\) > (\d+)/, 'tribute reach'),
    wyrm_hoard4: need(CLS.w_support.hoard, 'patriarch hoard'),
  });
  lit.wyrm_siegeHp = need(CLS.w_siege.hp, 'worldburner hp'); lit.wyrm_siegeTwIn = need(CLS.w_siege.twIn, 'worldburner twIn');
})();
