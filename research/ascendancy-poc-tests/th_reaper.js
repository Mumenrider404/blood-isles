/* Thai coverage for the Ashen Reapers. run (from the repo root):
   jsc -e "var window=this,document={documentElement:{},write(){}},localStorage={getItem(){return 'th'},setItem(){}},navigator={language:'th'};" lang.js core.js lang-th.js research/ascendancy-poc-tests/th_reaper.js */
I18N.data(); let thrOk = 0, thrBad = 0; const thrEn = s => /[A-Za-z]{3}/.test(String(s).replace(/Player|Bot|B\d/g, ''));
const thrChk = s => { const o = I18N.t(s); if (o === s || thrEn(o)) { thrBad++; print('MISS ' + s + ' -> ' + o) } else thrOk++ };
const thrData = (tag, o, F) => { for (const f of F) if (o[f] !== undefined) { if (thrEn(o[f])) { thrBad++; print('DATA ' + tag + '.' + f + ': ' + o[f]) } else thrOk++ } };
thrData('RACE.reaper', RACE.reaper, ['n', 'one', 't', 'pas', 'pt']); thrData('ULT.rlord', ULT.rlord, ['n', 't']);
for (const k of Object.keys(KIND).filter(k => /^r_/.test(k) || KIND[k].rc === 'reaper')) { thrData('KIND.' + k, KIND[k], ['n', 't']); if (KIND[k].t2) thrChk(KIND[k].t2) }
for (const k of pathsOf('reaper')) thrData('CLS.' + k, CLS[k], ['n', 'tag', 't1', 'un', 'ut', 'cn', 't2', 'good', 'bad', 'hint']);
const thrP = n => 'Player ' + n;
['The Ashen Tribunal', "Death's Verdict. Tap a red tile within 4. Every enemy within 2 of it is judged", 'Withered', 'Risen', 'Silenced', "Headsman's Claim", 'Death Knell', 'Reaped',
 `${thrP(2)}'s Grave-Chain Warden was reaped`.replace('Grave-Chain Warden', KIND.r_tank.n), `${thrP(1)} was reaped`, `${thrP(1)}'s Belfry of Ash tolls`, `${thrP(1)}'s ${KIND.r_shade.n} fades`, `2 Scythe Shades rose for ${thrP(3)}`, `1 Scythe Shade rose for ${thrP(3)}`,
 `${thrP(1)}'s ${KIND.r_mid.n} rises again as a Scythe Shade`, `Ultimate ${ULT.rlord.n}: ${CLS.r_ferry.un}`,
 "Ashen Reapers (new). Mortal Sentence: an enemy your Lord or warriors hit is Withered until your next turn, and every heal on it is halved; an enemy warrior they leave at 1,200 life or less (1,680 mid game, 2,160 late) is reaped at once. Death's Verdict tolls a bell on any tile within 4: every enemy within 2 takes 4,400 (more in mid and late game) plus 20% of the life it has lost, and up to 2 warriors it kills rise as Scythe Shades for 2 rounds. The Grave-Chain Warden holds enemies beside him to 2 tiles of walk, with no riding or Blood Gate. The Belfry of Ash gathers a Toll for every warrior that dies and rings at 3.",
 'Damage 2,000, Withered, Fades in 2 turns', 'Damage 2,000, Withered, Fades in 1 turn', 'Support. Life 6,800, Withered', 'Signature structure. Life 32,000, Tolls 2 of 4'].forEach(thrChk);
print(`thai reaper tests: ${thrOk} ok, ${thrBad} failed`);
