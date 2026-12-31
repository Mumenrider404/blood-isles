I18N.data(); let gok = 0, gbad = 0; const gchk = s => { const o = I18N.t(s); if (o === s || /[A-Za-z]{3}/.test(o.replace(/Player|B\d/g, ''))) { gbad++; print('MISS ' + s + ' -> ' + o) } else gok++ };
for (const k of ['b_shrine', 'b_tw_g', 'g_sup', 'g_mid', 'g_carry', 'g_tank', 'g_jung', 'g_phrai']) { for (const f of ['n', 't', 't2']) if (KIND[k][f] !== undefined) (/[A-Za-z]{3}/.test(KIND[k][f]) ? (gbad++, print('DATA ' + k + '.' + f)) : gok++) }
for (const f of ['n', 'one', 't', 'pas', 'pt']) /[A-Za-z]{3}/.test(RACE.ghost[f]) ? (gbad++, print('DATA RACE.' + f)) : gok++;
for (const f of ['n', 't']) /[A-Za-z]{3}/.test(ULT.glord[f]) ? (gbad++, print('DATA ULT.' + f)) : gok++;
['The Haunted Grove', 'Skull Vessel. Tap a tile within 4. Enemies within 2 of it are struck and driven out', 'Marked', 'Terrified', 'Shaken', 'Dragged', 'Feast', 'Grudge', 'Ember', 'Embers burn', 'Waxed', 'Cleansed', 'Spirit Pot', 'Ember ×3', 'A Phrai Spirit rose for Player 2', 'A Phrai Spirit rose for Bot 1', `Bot 2's ${KIND.g_mid.n}`, `Player 1's ${KIND.g_sup.n}`].forEach(gchk);
print(`ghost thai: ${gok} ok, ${gbad} failed`);
