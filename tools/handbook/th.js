/* Thai names and texts from lang-th.js, so the handbook uses the game's own words */
var I18N = { t: s => s, lang: 'th' }; var document = { title: '' };
load('lang-th.js');
const D = I18N.pack.data, X = I18N.pack.text;
print(JSON.stringify({ KIND: D.KIND, RACE: D.RACE, ULT: D.ULT, GOODS: D.GOODS, CLS: D.CLS, text: X }));
