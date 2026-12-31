/* Ascendancy data for the 4.0 notes. English: jsc -e "load('core.js'); load('dump.js')"; Thai: load lang.js core.js lang-th.js first (see make.sh) */
var F = ['rc', 'n', 'tag', 'role', 'soon', 't1', 'un', 'ut', 'cn', 't2', 'good', 'bad', 'hint'];
if (typeof I18N !== 'undefined' && I18N.data) I18N.data();
var out = { ASC_PICK: ASC_PICK, ASC_TOP: ASC_TOP, PHASE_AT: PHASE_AT, CLS_HEAL: CLS_HEAL, NEX_NOCUT: NEX_NOCUT, CLS: {}, RACE: {}, ULT: {} };
for (var k in CLS) { var c = CLS[k], o = {}; F.forEach(function (f) { if (c[f] !== undefined) o[f] = c[f] }); out.CLS[k] = o }
for (var r in RACE) out.RACE[r] = RACE[r].n;
for (var u in ULT) out.ULT[u] = ULT[u].n;
out.ULTK = ULTK; out.S = S;
if (typeof I18N !== 'undefined' && I18N.t) { out.T = {}; ['Ascension', 'Path', 'Capstone', 'Choose your path before you roll', 'One choice for the whole game. The others see your path at the start of round 9', 'Round 16 capstone', 'from round 16', 'Paths revealed', 'Capstones awaken', 'Ultimate', 'Siege', 'Assassin', 'Support', 'Recommended', 'Ascension (every race, 3 paths each). At the start of your first turn in round 8 your Lord chooses a path before rolling: a passive and a new version of the ultimate at once, and a capstone from round 16. One choice for the whole game. The others see it from round 9. If your time runs out, the recommended path is chosen.'].forEach(function (s) { out.T[s] = I18N.t(s) }) }
print(JSON.stringify(out));
