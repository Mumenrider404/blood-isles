/* asc-e2 Thai strings. run from this folder: jsc th.js ../../core.js ../../lang.js ../../lang-th.js th_e2.js */
I18N.data(); let e2tok = 0, e2tbad = 0; const e2chk = s => { const o = I18N.t(s); if (o === s || /[A-Za-z]{3}/.test(o.replace(/Player|Bot|B\d/g, ''))) { e2tbad++; print('MISS ' + s + ' -> ' + o) } else e2tok++ };
['Sundered', 'Time Ward', `Bot 2's ${KIND.h_carry.n} was pulled by a tractor beam`, 'Player 1 was pulled by a tractor beam', 'A Skitterling hatched for Bot 3', `Choose ${CLS.a_lance.n}`, `Choose ${CLS.m_chrono.n}`,
 `Your Lord may unleash ${ULT.alord.n}: ${CLS.a_hive.un}. Each unit walks up to 6 tiles`, `Your Lord may unleash ${ULT.mlord.n}: ${CLS.m_blink.un}. Each unit walks up to 6 tiles`].forEach(e2chk);
for (const k of ['a_lance', 'a_abduct', 'a_hive', 'm_rift', 'm_blink', 'm_chrono']) { if (CLS[k].soon) { e2tbad++; print('still locked ' + k) } for (const f of ['n', 'tag', 't1', 'un', 'ut', 'cn', 't2', 'good', 'bad', 'hint']) if (!CLS[k][f] || /[A-Za-z]{3}/.test(CLS[k][f])) { e2tbad++; print('DATA ' + k + '.' + f) } else e2tok++ }
print(`asc_e2 thai tests: ${e2tok} ok, ${e2tbad} failed`);
