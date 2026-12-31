/* Fairy numbers for the handbook: Fae Flight extras and the three Fairy paths. Read from live core.js; fails loudly. */
(function () {
  const need = (v, label) => { if (v === undefined || v === null || (typeof v === 'number' && isNaN(v))) throw new Error('ult/fairy.js: missing ' + label); return v };
  const T = p => tierOf('ylord', 'ult', p), LH = p => tierOf('ylord', 'hp', p), HP = p => TIER.all.hp[p];
  const X = races.fairy.ult;
  X.dodge = need(WING_DODGE, 'WING_DODGE');
  X.tier = by(p => T(p));
  const briar = CLS.y_briar.on, moon = CLS.y_moon.on, queen = CLS.y_queen.on;
  Object.assign(lit, {
    fairy_dodgeQueen: need(CLS.y_queen.dodge, 'queen dodge'),
    fairy_dodgeQueenR: grab(dodgeOf, /dist\(l\.pos, v\.pos\) <= (\d+)/, 'queen dodge reach'),
    /* Briar Warden */
    fairy_briarRegen: by(p => R0(grab(briarTurn, /healCls\(l, Math\.round\(([\d.]+ \* S) \* tierU\(l, 'hp'\)\)\)/, 'heartwood') * LH(p))),
    fairy_briarT: need(BRIAR_T, 'BRIAR_T'), fairy_briarDR: need(BRIAR_DR, 'BRIAR_DR'),
    fairy_thorns: by(p => R0(grab(briarTurn, /hurt\(f, ([\d.]+ \* S) \* tierOf\('ylord', 'ult'\)/, 'thorns') * T(p))),
    fairy_briarHeal: need(BRIAR_HEAL, 'BRIAR_HEAL'), fairy_briarHealR: grab(briarTurn, /dist\(a\.pos, l\.pos\) <= (\d+) && a\.hp < a\.mx\) \{ const h = Math\.min\(BRIAR_HEAL/, 'thornwall reach'),
    fairy_thornwall: grab(briar.takeMul, /<= \d+ \? ([\d.]+) : 1/, 'thornwall cut'),
    fairy_thornwallR: grab(briar.takeMul, /dist\(SRC\.pos, l\.pos\) <= (\d+)/, 'thornwall reach'),
    fairy_sanctHealR: grab(sanctuary, /dist\(a\.pos, t\.pos\) <= (\d+) && a\.hp < a\.mx/, 'sanctuary heal reach'),
    fairy_ringT: grab(sanctuary, /a !== t && dist\(a\.pos, t\.pos\) === 1\) win\(a, (\d+)\)/, 'fairy ring turns'),
    /* Moonblade */
    fairy_moonDodge: need(MOON_DODGE, 'MOON_DODGE'), fairy_moonT: need(MOON_T, 'MOON_T'), fairy_moonD: need(MOON_D, 'MOON_D'),
    /* Glade Queen */
    fairy_queenNear: grab(queen.begin, /Math\.min\(([\d.]+ \* S), u\.mx - u\.hp\)/, 'glade heal'),
    fairy_sanctHeal: by(p => R0(grab(sanctuary, /const me = u\.o, H = ([\d.]+ \* S) \* tierOf/, 'sanctuary heal') * T(p))),
    fairy_sanctLord: grab(sanctuary, /win\(t, t === u \? (\d+) : \d+\)/, 'sanctuary lord turns'),
    fairy_sanctUnit: grab(sanctuary, /win\(t, t === u \? \d+ : (\d+)\)/, 'sanctuary unit turns'),
    fairy_sanctR: grab(CLS.y_queen.on.spots, /dist\(a\.pos, l\.pos\) <= (\d+)/, 'sanctuary reach'),
  });
  lit.fairy_briarHp = need(CLS.y_briar.hp, 'briar hp');
})();
