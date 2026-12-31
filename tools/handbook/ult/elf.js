/* Eclipse Elves (elf) numbers for the handbook, read from live core.js after dump.js.
   Constants (E_*) are read straight from core.js; literals inside functions go through grab(), which throws if a pattern moves. */
(function () {
  const sk = SKIN.elf, um = p => tierOf(sk, 'ult', p), dAll = p => TIER.all.d[p], hpAll = p => TIER.all.hp[p];
  const domeR = grab(eDomeR, /'dusk' \? \d+ : (\d+)/, 'elf dome r');
  const duskR = grab(eDomeR, /'dusk' \? (\d+) :/, 'elf dusk dome r');
  const veil = grab(eVeil, /dist\(u\.pos, v\.pos\) > (\d+) && G\.edome/, 'elf veil');
  const stepBase = grab(eAfterAtk, /eShadow\(u\) \? \d+ : (\d+)/, 'elf step');
  const stepGrove = grab(eAfterAtk, /eShadow\(u\) \? (\d+) :/, 'elf step grove');
  const lordR = grab(eReach, /eShadow\(u\) \? \d+ : (\d+)\) : 0/, 'elf lord reach');
  const shadowR = grab(eReach, /eShadow\(u\) \? (\d+) : \d+\) : 0/, 'elf glaive reach');
  const graceX = grab(eGrace, /eShadow\(u\) \? (\d+) : 1\) \}/, 'elf grace x');
  const hams = grab(eAfterAtk, /v\.eslp = (\d+)/, 'elf hamstring');
  const holdR = grab(CLS.e_siege.on.hitMul, /dist\(u\.pos, l\.pos\) <= (\d+)/, 'elf stranglehold r');
  const vowR = grab(CLS.e_support.on.begin, /dist\(u\.pos, l\.pos\) <= (\d+)/, 'elf vow r');
  const farR = grab(CLS.e_support.on.takeMul, /dist\(s\.pos, v\.pos\) >= (\d+)/, 'elf ranged r');
  const lunar = grab(eLunar, /Math\.random\(\) < \(([\d.]+) - KIND\.lord\.cr\)/, 'elf lunar crit');
  if (!/<= E_GROVE_R\)\) s\+\+;/.test(eWalk.toString())) throw new Error('dump: pattern not found for elf grove slow'); /* the enemy Hearttree takes 1 walk (s++) */
  const haste = grab(eWalk, /u\.ehaste \? (\d+) : 0/, 'elf chorus haste');
  const sightUp = grab(weapons, /near\(u, 'sight'\) \? (\d+) : 0/, 'reach aura');
  const snareCd = grab(eBegin, /u\.erx = \{ r: G\.round \+ (\d+)/, 'elf snare cooldown');
  Object.assign(races.elf.ult, {
    dmg: by(p => R0(E_ULT * S * um(p))), r: E_ULT_R, domeR, domeT: E_DOME_T, veil,
    crush: by(p => R0(E_CRUSH * S * um(p))), nexCut: NEX_NOCUT,
    duskR, dusk: by(p => R0(E_DUSK * S * um(p))), duskT: E_DOME_T + 1,
  });
  Object.assign(lit, {
    elf_grace: by(p => R0(E_GRACE * S * dAll(p))), elf_graceX: graceX, elf_graceLord: by(p => R0(E_GRACE * S * dAll(p) * graceX)),
    elf_step: stepBase, elf_stepGrove: stepGrove, elf_lordR: KIND.lord.r + lordR, elf_glaiveR: KIND.lord.r + shadowR,
    elf_chorus: by(p => R0(E_CHORUS * S * hpAll(p))), elf_chorusR: KIND.e_sup.chorus,
    elf_zone: by(p => R0(E_ZONE * S * tierOf('e_tank', 'd', p))), elf_hams: hams,
    elf_groveR: E_GROVE_R, elf_groveSlow: 1, elf_tankArm: KIND.e_tank.arm,
    elf_siege: E_SIEGE, elf_siegeHp: CLS.e_siege.hp, elf_siegeArm: CLS.e_siege.arm, elf_holdR: holdR,
    elf_siegeLord: by(p => R0(KIND.lord.hp * tierOf(sk, 'hp', p) * CLS.e_siege.hp)),
    elf_lunar: lunar,
    elf_vow: by(p => R0(E_VOW * S * hpAll(p))), elf_vowR: vowR, elf_ranged: E_RANGED, elf_farR: farR, elf_twi: E_TWI,
    elf_clsHeal: CLS_HEAL, elf_haste: haste, elf_sightUp: sightUp, elf_snareCd: snareCd,
  });
})();
