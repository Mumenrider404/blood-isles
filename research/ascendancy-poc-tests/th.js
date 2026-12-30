// load lang.js stub + lang-th.js, check every new English string translates
var localStorage = { getItem: () => 'th', setItem() {} }, navigator = { language: 'th' }, document = { documentElement: {}, body: {}, getElementById: () => null };
