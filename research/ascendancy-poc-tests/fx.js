var module = undefined; let ok = 0, bad = 0; const tr = (n, c) => { if (c) ok++; else { bad++; print('FAIL ' + n) } };
newGame([{ n: 'H', rc: 'human' }, { n: 'D', rc: 'demon', bot: 1 }, { n: 'Y', rc: 'fairy' }, { n: 'M', rc: 'mage' }]);
G.round = 8; G.turn = 0; EV = []; ascend(0, 'h_bastion'); let f = EV.find(e => e.t === 'fx' && e.k === 'asc_pick'); tr('human pick emits asc_pick', f && f.path === 'h_bastion' && f.own && f.u === lordOf(0).id && f.at === lordOf(0).pos);
G.turn = 1; EV = []; ascend(1, 'd_reaper'); tr('bot pick emits nothing', !EV.some(e => e.k === 'asc_pick'));
G.turn = 2; ascend(2, 'y_queen');
G.round = 9; EV = []; ascRound(); tr('reveal emits 3 asc_pick', EV.filter(e => e.k === 'asc_pick' && e.reveal).length === 3);
G.round = 16; EV = []; ascRound(); tr('capstone emits 3 asc_top', EV.filter(e => e.k === 'asc_top').length === 3);
tr('21 paths', Object.keys(CLS).length === 3 * Object.keys(RACE).length && Object.keys(RACE).every(rc => pathsOf(rc).length === 3)); tr('all 21 built', Object.values(CLS).filter(c => !c.soon).length === Object.keys(CLS).length); /* 3 paths a race, so new races keep it true */
tr('mage picks too', needAsc(3)); G.round = 9;
const l = lordOf(2); G.turn = 2; G.roll = 6; G.ults = 0; l.at = 0; EV = []; ult(l, l.pos); const u = EV.find(e => e.t === 'ult'); tr('ult carries path', u && u.path === 'y_queen');
let hookCalls = 0; CLS.y_queen.on.round = () => hookCalls++; ascRound(); tr('round hook', hookCalls === 1); delete CLS.y_queen.on.round;
tr('clsHook no path undefined', clsHook(3, 'life') === undefined);
print(`fx tests: ${ok} ok, ${bad} failed`);
