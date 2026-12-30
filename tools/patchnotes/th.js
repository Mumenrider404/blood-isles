/* Thai names from lang-th.js. usage: jsc th.js -- /path/to/lang-th.js > th.json */
var I18N = { t: s => s, lang: 'th' }; var document = { title: '' };
load(arguments[0]);
const D = I18N.pack.data; print(JSON.stringify({ KIND: Object.fromEntries(Object.entries(D.KIND).map(([k, v]) => [k, v.n])), RACE: Object.fromEntries(Object.entries(D.RACE).map(([k, v]) => [k, v.n])), ULT: Object.fromEntries(Object.entries(D.ULT).map(([k, v]) => [k, v.n])) }));
