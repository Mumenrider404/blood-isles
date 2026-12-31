/* Thai coverage for the Eclipse Elves. Run from this folder:
   jsc -e "var window=this,document={documentElement:{},write(){}},localStorage={getItem(){return 'th'},setItem(){}},navigator={language:'th'};" ../../lang.js ../../core.js ../../lang-th.js race_elf_th.js */
I18N.data(); let elthok = 0, elthbad = 0; const elthchk = s => { const o = I18N.t(s); if (o === s || /[A-Za-z]{3}/.test(o.replace(/Player|B\d/g, ''))) { elthbad++; print('MISS ' + s + ' -> ' + o) } else elthok++ };
const elthdata = (tb, k, f) => { const v = tb[k]?.[f]; if (v === undefined || /[A-Za-z]{3}/.test(v)) { elthbad++; print('DATA untranslated ' + k + '.' + f + ': ' + v) } else elthok++ };
for (const f of ['n', 'one', 't', 'pas', 'pt']) elthdata(RACE, 'elf', f);
for (const k of ['b_grove', 'b_tw_e', 'e_sup', 'e_mid', 'e_carry', 'e_tank', 'e_jung']) for (const f of ['n', 't']) elthdata(KIND, k, f); elthdata(KIND, 'b_tw_e', 't2');
for (const f of ['n', 't']) elthdata(ULT, 'elord', f);
for (const k of ['e_siege', 'e_assassin', 'e_support']) for (const f of ['n', 'tag', 't1', 'un', 'ut', 'cn', 't2', 'good', 'bad', 'hint']) elthdata(CLS, k, f);
['Snared', 'Hamstrung', 'Halted', 'Rooted', 'The Eclipse Grove', 'Umbral Eclipse. Tap a tile within 6 to raise the dome',
 document.write && "Eclipse Elves. Deadeye Grace: a unit that strikes with no enemy beside it deals 600 more (840 in mid game, 1,080 late), and after every blow a unit may still step 1 tile. Their Lord strikes from 2 tiles. Umbral Eclipse raises a dome of night on any tile within 6 for 2 rounds: every enemy inside takes 4,800 (more later) and is rooted, unable to walk on its next turn though it can still strike. Elves in the dome always have Deadeye Grace, and enemies outside it cannot strike them from more than 2 tiles away. The Eclipse Hearttree lets elves within 4 tiles reach 1 tile further and step 2 tiles after a blow, and slows enemies there by 1 tile.",
 `Choose ${RACE.elf.n}`, `Choose ${CLS.e_siege.n}`, `Player 1: ${CLS.e_assassin.n} · Bot 3: ${CLS.e_support.n}`,
 `Damage 3,240 at 5 tiles, Critical 25%, Rooted, Hamstrung`, `Damage 2,400 at 2 tiles, Armor 400, Rooted`].forEach(elthchk);
print(`race elf thai tests: ${elthok} ok, ${elthbad} failed`);
