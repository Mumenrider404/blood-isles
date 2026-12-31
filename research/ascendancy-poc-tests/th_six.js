/* Thai for the six-seat strings. Run from the repo root: jsc core.js lang.js lang-th.js research/ascendancy-poc-tests/th_six.js */
I18N.data(); let ok = 0, bad = 0; const chk = s => { const o = I18N.t(s); if (o === s || /[A-Za-z]{3}/.test(o)) { bad++; print('MISS ' + s + ' -> ' + o) } else ok++ };
for (const n of ['red', 'blue', 'gold', 'violet', 'green', 'pink']) chk(n); /* PNAME in models.js */
['Five or six players fight in the Great Hexagon Hall, a larger temple with six bases', 'Players', 'Bot 5', 'Bot 6', 'Player 5', 'Player 6',
 'Five or six players fight in the Great Hexagon Hall, a larger temple of 37 by 37 tiles with six bases set evenly round the middle, each 14 tiles from it and from its neighbours. Pay keeps the same spread, 160 down to 40, in smaller steps. Two to four players keep the old hall.'].forEach(chk);
print(`six seat thai tests: ${ok} ok, ${bad} failed`);
