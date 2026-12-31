/* Leviathan (fish) numbers for the handbook: Primordial Rain extras and the three Leviathan paths. Read from live core.js; fails loudly. */
(function () {
  const T = p => tierOf('flord', 'ult', p), HP = p => TIER.all.hp[p];
  const X = races.fish.ult;
  X.flood3 = grab(ultGo, /const n = Math\.min\((\d+), \(v\.soak\?\.n/, 'soak cap');
  X.dryRounds = grab(ultGo, /v\.dry = \{ r: G\.round \+ (\d+)/, 'dry rounds');
  const tide = CLS.f_tide.on, abyss = CLS.f_abyss.on, orc = CLS.f_oracle.on;
  Object.assign(lit, {
    fish_walk: grab(speed, /rcOf\(u\) === 'fish' \? (\d+) : 0/, 'fish +walk'),
    /* Tidebreaker */
    fish_tideCut: grab(tide.takeMul, /!DEF\(SRC\) \? ([\d.]+) :/, 'coral shell'),
    fish_tideLayer: by(p => R0(grab(tide.round, /tideHit\(b, ([\d.]+ \* S) \* b\.surge\.n/, 'surge layer') * T(p))),
    fish_tideFlood: by(p => R0(grab(surge, /tideHit\(b, ([\d.]+ \* S) \* t, me\)/, 'surge flood') * T(p))),
    fish_tideWalls: grab(tide.dealMul, /\? ([\d.]+) : undefined/, 'drowned walls'),
    fish_nexHalf: NEX_NOCUT,
    /* Abyssal Hunter */
    fish_abyssLayer: grab(abyss.hitMul, /\(1 \+ ([\d.]+) \* \(v\.soak\?\.n/, 'scent of blood'),
    fish_abyssLow: grab(abyss.hitMul, /v\.hp < v\.mx \/ 2 \? ([\d.]+) : 1/, 'feeding frenzy'),
    fish_abyssHeal: grab(markTide, /healCls\(u, ([\d.]+ \* S)\)/, 'frenzy heal'),
    /* Tide Oracle */
    fish_oracleHeal: by(p => R0(grab(orc.begin, /Math\.round\(([\d.]+ \* S) \* tierU\(u, 'hp'\)\)/, 'healing rain') * HP(p))),
    fish_oracleR: grab(orc.begin, /dist\(u\.pos, l\.pos\) <= (\d+)/, 'healing rain reach'),
    fish_monsoonT: grab(monsoon, /G\.rain = \{ o: me, t: (\d+) \}/, 'monsoon turns'),
    fish_undertow: grab(monsoon, /\(top \? ([\d.]+) : 1\)/, 'undertow'),
    fish_monsoonFlood: by(p => R0(grab(monsoon, /hurt\(v, ([\d.]+ \* S) \* t \*/, 'monsoon flood') * T(p))),
  });
  lit.fish_undertowFlood = lit.fish_monsoonFlood.map(v => R0(v * lit.fish_undertow));
  lit.fish_tideHp = CLS.f_tide.hp; if (!(lit.fish_tideHp > 0)) throw new Error('ult/fish.js: f_tide.hp');
})();
