{
const $ = q => document.querySelector(q), KEY = 'blood-isles-1', esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const U = { seats: [1, 2, 3, 4].map(i => ({ n: 'Player ' + i, bot: 0 })), sel: null, mode: null, busy: false, tab: 'base', build: null, gen: 0, sand: 0 };
let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY)); if (saved?.v !== 8 || saved.over !== null) saved = null } catch { }
const save = () => { try { G && G.over === null && !V3.view.demo ? localStorage.setItem(KEY, JSON.stringify(G)) : localStorage.removeItem(KEY) } catch { } };
const human = () => G && !V3.view.demo && G.over === null && !cur().bot && !U.busy;

const dieSvg = (n, c = 'df') => { const P = { 0: [], 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n]; return `<svg class="${c}" viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="9" fill="#24120f" stroke="#a8803f" stroke-width="2.5"/>${P.map(i => `<circle cx="${12 + i % 3 * 12}" cy="${12 + (i / 3 | 0) * 12}" r="4" fill="${n === 6 ? '#ff7a3a' : '#f3d9a0'}"/>`).join('')}</svg>` };
function start() {
  $('#seats').innerHTML = U.seats.map((s, i) => `<div class="seat fr" style="margin-bottom:14px"><div class="crest" style="--c:${PCOL[i]}" role="img" aria-label="${PNAME[i]}"></div><input id="n${i}" data-n="${i}" maxlength="12" value="${esc(s.n)}" aria-label="Name of player ${i + 1}"><button class="bt s" data-a="bot:${i}" aria-pressed="${!!s.bot}">${s.bot ? 'Bot' : 'Human'}</button></div>`).join('');
  $('#opts').innerHTML = `<div class="op"><span>Players</span>${[2, 3, 4].map(n => `<button class="bt s" data-a="num:${n}" aria-pressed="${U.seats.length === n}">${n}</button>`).join('')}</div><div class="op"><span>Turn time</span>${[30, 60, 90].map(n => `<button class="bt s" data-a="clock:${n}" aria-pressed="${TURN_S === n}">${n} sec</button>`).join('')}</div><div class="op"><span>Mode</span><button class="bt s" data-a="sand:0" aria-pressed="${!U.sand}">Normal</button><button class="bt s" data-a="sand:1" aria-pressed="${!!U.sand}" title="Endless gold and ultimates, no timer, tools to spawn enemies. For testing animations and effects">Sandbox</button></div><div class="op"><button class="bt" style="font-size:20px;padding:10px 38px" data-a="play">Begin the War</button>${saved ? '<button class="bt s" data-a="resume">Continue</button>' : ''}<button class="bt s" data-a="help">Rules</button><button class="bt s" data-a="music">Settings</button></div>`;
}
/* the life and energy orbs in the bottom corners: a glass ball of liquid with a rolling surface, held by a carved iron claw, the reading written above */
const gorb = (k, lbl, f, big, sm) => { const h = Math.max(0, Math.min(1, f)) * 100, m = k === 'hp' ? 1 : -1;
  return `<div class="gorb ${k}" role="img" aria-label="${esc(lbl)}"><span class="lbl">${esc(lbl)}</span><div class="ball"><i style="height:${h}%"><u></u><u></u></i><em></em><b>${big}<small>${sm}</small></b></div>
  <svg class="claw" viewBox="0 0 240 240" aria-hidden="true"><defs><linearGradient id="cm${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bdb3a3"/><stop offset=".28" stop-color="#4f4842"/><stop offset=".6" stop-color="#1a1715"/><stop offset="1" stop-color="#7d6f58"/></linearGradient></defs>
  <g fill="url(#cm${k})" stroke="#000" stroke-width="2.2" transform="${m < 0 ? 'translate(240 0) scale(-1 1)' : ''}">
  <path fill-rule="evenodd" d="M120 18a102 102 0 1 1 0 204a102 102 0 1 1 0-204zm0 12a90 90 0 1 0 0 180a90 90 0 1 0 0-180z"/>
  <path d="M28 150c-18-20-24-52-14-82c4 20 12 30 22 34c-6-22-2-48 16-68c-2 22 2 38 12 48c-14 14-30 38-36 68z"/>
  <path d="M30 168l-22 26l30-8l-4 18l20-20l6 22l10-26z"/><path d="M60 214c18 14 40 20 60 20s42-6 60-20l-8 22c-16 8-34 12-52 12s-36-4-52-12z"/>
  <path d="M120 4l9 16h-18zM212 120l16 9v-18zM120 236l-9-16h18z"/></g><g fill="#ffd98a33"><circle cx="120" cy="18" r="3"/><circle cx="222" cy="120" r="3"/><circle cx="120" cy="222" r="3"/></g></svg></div>` };
function hud() {
  const P = cur(), l = lordOf(G.turn), s = unit(U.sel) || l, me = !P.bot;
  $('#pls').style.setProperty('--n', G.P.length);
  $('#pls').innerHTML = G.P.map((p, i) => { const q = lordOf(i), c = built(i, 'b_core')[0]; return `<button class="fr ${i === G.turn ? 'on' : ''} ${p.alive ? '' : 'rip'}" style="--c:${PCOL[i]}" data-a="see:${i}" title="${RACE[p.rc].n}"><img src="${V3.img[SKIN[p.rc] + i]}" alt="${RACE[p.rc].one}"><span><b>${esc(p.n)}</b><i title="Lord"><s style="width:${q ? q.hp / q.mx * 100 : 0}%"></s></i><i class="nx" title="Nexus"><s style="width:${c ? c.hp / c.mx * 100 : 0}%"></s></i><small><span>${p.alive ? p.g + '<u> gold</u>' : 'Fallen'}</span><span>${p.alive ? '<u>Army </u>' + (army(i).length - 1) : ''}</span></small>${p.alive ? `<small class="nw" title="Gold plus the price of every unit and structure"><span><u>Assets </u>${netWorth(i).toLocaleString()}</span><span>${(() => { const L = G.P.map((q, j) => j).filter(j => G.P[j].alive).sort((a, b) => netWorth(b) - netWorth(a)); return '#' + (L.indexOf(i) + 1) })()}</span></small>` : ''}</span></button>` }).join('');
  const w = G.round < WAKE ? `Hold the middle with your Lord: +${ZONE_PAY} gold a turn. Seraphine rises in ${WAKE - G.round}` : G.round < CURSE ? `The Angel roams the hall. Curse in ${CURSE - G.round}` : 'The Curse feeds on every Lord and Nexus';
  $('#top').innerHTML = `<div class="rd fr${G.roll ? ' has' : ''}">${G.roll ? G.dice.map(n => dieSvg(n)).join('') : ''}<b>Round ${G.round}${G.rain ? ` · Rain ${G.rain.t}` : ''}${G.roll ? ` · Total ${G.roll}${ultLeft() > 0 && !peace() ? ` · ULT ${ultLeft()}` : ''}` : ''}</b>${G.round === 1 ? 'Truce' : w}</div><button class="bt s" data-a="map">Map</button><button class="bt s" data-a="mute">${V3.mute ? 'Unmute' : 'Mute'}</button><button class="bt s" data-a="music">Settings</button><button class="bt s" data-a="help">Rules</button><button class="bt s" data-a="quit">Quit</button>`;
  if (!s) return;
  const W1 = isLev(s) ? [] : weapons(s), K1 = KIND[s.k];
  const st = isB(s) ? K1.t + (K1.r ? `<small class="ab">Range ${K1.r} tiles</small>` : '') : isLev(s) ? awake() ? `Walks up to ${BOSS_WALK} tiles after each round, hunting the nearest warrior, and burns everything within 2 tiles of her. Slay her for 1,000 gold and double damage` : `She rises in round ${WAKE}` : `${W1.length ? `Damage ${W1.map(w => `${fmt(w.d)}${w.r > 1 ? ` at ${w.r} tiles` : ''}`).join('')}` : 'No attack'}${K1.cr ? `, Critical ${K1.cr * 100}%` : ''}${armor(s) ? `, Armor ${fmt(armor(s))}` : ''}${s.sh ? `, Shield ${fmt(s.sh)}` : ''}${s.psn ? ', Poisoned' : ''}${s.st ? ', Stunned' : ''}${s.wing > 0 ? `, Flying and untouchable for ${s.wing} more turn${s.wing > 1 ? 's' : ''}` : ''}${s.soak ? `, Soaked ×${s.soak.n}` : ''}${s.x2 ? ', Angel blessed x2' : ''}${s.load ? `, Carrying ${KIND[s.load.k].n}` : ''}${!isB(s) && !isLev(s) ? `<small class="ab">${reachTxt(s)}</small>` : ''}${K1.role && K1.t ? `<small class="ab">${K1.t}</small>` : ''}`;
  const gear = isLev(s) ? '' : `<div class="sl"><img src="${V3.img[s.k === 'lord' ? SKIN[s.rc] + s.o : s.k] || ''}" alt=""></div>`;
  const inv = ['potion', 'die', 'bomb'].map((k, i) => `<button class="sl ${i ? '' : 'gap'} ${P.inv[k] ? '' : 'no'} ${U.mode === k ? 'act' : ''}" data-a="use:${k}" title="${GOODS[k].n}. ${GOODS[k].t}" aria-label="${GOODS[k].n}, ${P.inv[k]} left" ${me ? '' : 'disabled'}><img src="${V3.img[k]}" alt=""><kbd>${i + 1}</kbd><em>${P.inv[k]}</em></button>`).join('');
  const idle = me && G.roll ? army(G.turn).filter(u => !u.mv).length : 0;
  const fire = s.k === 'b_spire' && s.o === G.turn ? `<button class="ub ${spireReady(s) ? 'rdy' : ''} ${U.mode === 'spire' ? 'act' : ''}" data-a="spire" style="--e:${spireReady(s) ? 100 : 0}" title="Star Strike. ${KIND.b_spire.t}" aria-label="Star Strike" ${me ? '' : 'disabled'}><span>FIRE</span></button>` : '';
  const ride = K1?.ride && s.o === G.turn ? `<button class="ub ${s.load || army(G.turn).some(a => canRide(s, a)) ? 'rdy' : ''} ${U.mode === 'ride' || U.mode === 'drop' ? 'act' : ''}" data-a="ride" style="--e:100" title="${s.load ? 'Set your passenger down' : 'Carry an ally standing beside you'}" ${me ? '' : 'disabled'}><span>${s.load ? 'DROP' : 'RIDE'}</span></button>` : '';
  const ub = ultOf(s) && s.o === G.turn ? `<button class="ub ${ultReady(s) ? 'rdy' : ''} ${U.mode === 'ult' ? 'act' : ''}" data-a="ult" style="--e:${ultReady(s) ? 100 : 0}" title="${ultOf(s).n}. ${ultOf(s).t}" aria-label="Ultimate ${ultOf(s).n}" ${me ? '' : 'disabled'}><span>${ultReady(s) ? (ultLeft() > 1 ? `ULT ×${ultLeft()}` : 'ULT') : 'ON 6'}</span></button>` : '';
  $('#orbs').innerHTML = gorb('hp', `Life: ${fmt(Math.max(0, s.hp))} / ${fmt(s.mx)}`, s.hp / s.mx, fmt(Math.max(0, s.hp)), `of ${fmt(s.mx)}`) + gorb('mp', `Energy: ${P.e}`, P.e / 60, P.e, 'energy');
  $('#bar').innerHTML = `<div class="inf">${ub}${fire}${ride}<h3>${esc(name(s))}</h3>${st}<div class="slots">${gear}${inv}</div></div><div class="go"><div class="g">${P.g} Gold<small>${P.f} Food - ${P.e} Energy</small></div><div style="display:flex;gap:6px;justify-content:center"><button class="bt s" style="flex:1;white-space:nowrap" data-a="shop" ${me ? '' : 'disabled'}>Shop</button>${G.roll && !peace() ? `<button class="bt s" style="flex:1;white-space:nowrap;padding-left:8px;padding-right:8px" data-a="auto" title="Every unit walks to the nearest enemy and attacks (key F)" ${me ? '' : 'disabled'}>Auto</button>` : ''}${army(G.turn).length > 1 ? `<button class="bt s" style="flex:1;white-space:nowrap;padding-left:8px;padding-right:8px" data-a="all" ${me ? '' : 'disabled'}>All</button>` : ''}</div>${G.roll ? `<button class="bt" data-a="end" ${me ? '' : 'disabled'}>End Turn${idle ? `<small style="font-weight:400"> ${idle} idle</small>` : ''}</button>` : `<button class="bt roll" data-a="roll" ${me && !U.busy ? '' : 'disabled'}>${dieSvg(5)}Roll</button>`}</div>`;
}
/* how far a unit walks and hits, for the info panel */
const reachTxt = s => { const x = KIND[s.k], r = Math.max(0, ...weapons(s).map(w => w.r)), sw = rcOf(s) === 'fish' ? ' +1' : '', wk = x.walk ? `${x.walk} tiles` : x.spd ? `${x.spd}× the roll${sw}` : `the roll${sw}`, mine = s.o === G.turn && !!G.roll;
  return `Walk ${mine ? `${left(s)} of ${speed(s)} tiles left` : wk} · Range ${r ? `${r} tile${r > 1 ? 's' : ''}` : 'none'}${mine && !peace() ? ` · Attacks ${Math.max(0, HITS - Math.min(s.at || 0, HITS))} of ${HITS}` : ''}` };
const rangeOf = s => { if (!s || isLev(s)) return []; const r = isB(s) ? KIND[s.k].r || 0 : Math.max(0, ...weapons(s).map(w => w.r)); return r ? G.t.map((x, k) => k).filter(k => G.t[k] !== VOID && k !== s.pos && dist(k, s.pos) <= r) : [] };
/* warband control: the chosen units, the tiles from which one of them could hit v, and the two group orders */
const squad = () => { const L = (U.group || []).map(unit).filter(u => u && u.o === G.turn && !isB(u)); if (L.length > 1) return L; const s = unit(U.sel); return s && s.o === G.turn && !isB(s) ? [s] : [] };
const stepsTo = (f, k) => { let n = 0; for (let x = k; f.get(x) !== null && f.get(x) !== undefined; x = f.get(x)) n++; return n };
const spot = (u, v) => { if ((u.at || 0) >= HITS || peace() || !G.roll || !foe(u, v)) return null; if (targets(u).includes(v)) return u.pos; const f = reach(u); return canGo(u).filter(k => best(u, dist(k, v.pos))).sort((a, b) => stepsTo(f, a) - stepsTo(f, b))[0] ?? null };
function charge_(L, v) {
  let hit = 0; const order = [...L].sort((a, b) => targets(b).includes(v) - targets(a).includes(v) || dist(a.pos, v.pos) - dist(b.pos, v.pos));
  for (const u of order) { if (G.over !== null || !G.U.includes(v)) break; if (!G.U.includes(u)) continue; const k = spot(u, v); if (k === null) continue; if (k !== u.pos && !move(u, k)) continue; if (attack(u, v)) hit++ }
  return hit;
}
function march(L, k) {
  let n = 0; for (const u of [...L].sort((a, b) => dist(a.pos, k) - dist(b.pos, k))) { const to = canGo(u).sort((a, b) => dist(a, k) - dist(b, k))[0]; if (to !== undefined && dist(to, k) < dist(u.pos, k) && move(u, to)) n++ } return n;
}
const selectAll = () => { if (!human()) return; const L = army(G.turn); U.group = L.map(u => u.id); U.sel = lordOf(G.turn)?.id ?? null; U.mode = null; ui() };
function marks() {
  const h = $('#hint'); h.hidden = true; if (!human()) return V3.marks(null, [], []); const s = unit(U.sel);
  const tell = t => { h.textContent = t; h.hidden = false };
  if (U.mode === 'bomb') { const B = bombSpots(); tell(B.length ? 'Tap where to throw. The blast hits your own side too' : !G.roll ? 'Roll the die first' : peace() ? 'No attacks during the truce' : 'Your Lord already attacked this turn'); return V3.marks(lordOf(G.turn).pos, B, [], '#ff9a3c') }
  if (U.mode === 'build') { tell(`Tap a lit tile near your Nexus to build the ${KIND[U.build].n}`); return V3.marks(built(G.turn, 'b_core')[0].pos, buildSpots(), []) }
  if (U.mode === 'spire') { if (s && spireReady(s)) { tell('Star Strike. Tap any tile. It hits that tile and two beside it'); return V3.marks(s.pos, [], G.U.filter(v => v.o !== G.turn).map(v => v.pos)) } U.mode = null }
  if (U.mode === 'ult') { const B = s ? ultSpots(s) : []; if (B.length) { tell({ hlord: natSix() ? 'Cross of Ruin. You rolled a bare 6. Tap your Lord to cut an X across the isle' : 'Kingsfall. Tap a red enemy next to your Lord. After a kill it leaps on by itself, and a kill gives the ultimate back', dlord: 'Damnation. Tap a red enemy. A warrior dies, a Lord loses a quarter of its life', mlord: 'Star Gate. Tap where your company should appear', alord: 'Brood Fall. Tap any red enemy warrior to drop the pods', zlord: 'Primeval Age. Tap your Lord to call back the age of dinosaurs', flord: 'Primordial Rain. Tap any red enemy to call the rain on all of them', ylord: 'Fae Flight. Tap your Lord to take wing' }[skin(s)]); return skin(s) === 'mlord' || skin(s) === 'ylord' ? V3.marks(s.pos, B, [], '#7fd8ff') : V3.marks(s.pos, [], B) } U.mode = null }
  if (U.mode === 'ride') { const B = s ? army(G.turn).filter(a => canRide(s, a)) : []; if (B.length) { tell('Tap the ally to carry'); return V3.marks(s.pos, B.map(a => a.pos), [], '#8dffb0') } U.mode = null }
  if (U.mode === 'drop') { const B = s ? dropSpots(s) : []; if (B.length) { tell('Tap where to set your passenger down'); return V3.marks(s.pos, B, [], '#8dffb0') } U.mode = null }
  if (!G.roll) tell('Roll the die. Units walk the total. Cursed Dice add more dice, and every full 6 of the total wakes your Lord');
  if (!s) return V3.marks(null, [], []); if (s.o !== G.turn || isB(s)) return V3.marks(s.pos, [], [], null, null, rangeOf(s));
  const L = squad(), go = [...new Set(L.flatMap(canGo))], tg = G.U.filter(v => L.some(u => v.o !== u.o && spot(u, v) !== null)).map(v => v.pos);
  if (L.length > 1 && G.roll) tell(`${L.length} units chosen. Tap a red enemy to attack together, or a tile to march`);
  V3.marks(s.pos, go, tg, null, L.map(u => u.pos), L.length > 1 ? [] : rangeOf(s));
}
const ui = () => { hud(); marks(); sbx() };
/* sandbox tools: spawn enemies, make your units ready again, heal everyone */
const sbx = () => { let el = document.getElementById('sbx'); const on = G && G.sand && !V3.view.demo && G.over === null && !cur().bot && $('#race').hidden; if (!on) { if (el) el.hidden = true; return }
  if (!el) { el = document.createElement('div'); el.id = 'sbx'; el.className = 'fr'; document.body.append(el) } el.hidden = false; if (innerWidth > 820) el.style.top = ($('#pls').getBoundingClientRect().bottom + 9) + 'px';
  if (!el.firstChild) el.innerHTML = `<small>Sandbox</small><button class="bt s" data-a="sb:foes" title="Put enemy warriors on every free tile around the selected unit">Spawn foes</button><button class="bt s" data-a="sb:fresh" title="Your units can walk and attack again, and the dice reset">Ready again</button><button class="bt s" data-a="sb:heal">Heal all</button>` };
const ban = async (a, b, ms, col) => { const e = $('#ban'); e.innerHTML = `<h2>${esc(a)}</h2>${b ? `<p>${esc(b)}</p>` : ''}`; e.firstChild.style.color = col || ''; e.hidden = false; await V3.wait(ms); e.hidden = true };
async function flush() {
  const g = U.gen; U.busy = true; marks(); const Q = EV; EV = [];
  for (let i = 0; i < Q.length; i++) {
    if (g !== U.gen) return false; const e = Q[i];
    if (e.t === 'turn') { V3.sync(); const l = lordOf(e.p), p = G.P[e.p]; U.sel = l?.id ?? null; U.mode = null; U.group = []; hud(); if (!p.bot) V3.sfx('gong', { g: .35 }); if (l) await V3.focus(l.pos, 0, 450); await ban(`${p.n}`, p.bot ? '' : G.round === 1 ? 'Truce. Arm yourself and roll' : `Your turn. ${G.P[e.p].inc ?? income(e.p)} gold gained${G.P[e.p].zone ? ` (${G.P[e.p].zone} from the middle)` : ''}`, p.bot ? 450 : 1000, ['#ff6a5e', '#8dbcff', '#ffcf5a', '#bd9bff'][e.p]) }
    else if (e.t === 'roll') { await V3.play(e); hud(); const l = lordOf(e.p), T = e.total ?? e.n, k = e.k || 1, nu = Math.floor(T / 6), up = Math.floor(T / 6) > Math.floor((T - e.n) / 6), six = up && l && !peace(); await ban(k > 1 ? `+${e.n} = ${T}` : e.n === 6 ? 'Six' : ['', 'One', 'Two', 'Three', 'Four', 'Five'][e.n], `${six ? `Your Lord may unleash ${ULT[SKIN[G.P[e.p].rc]].n}${nu > 1 ? ` ${nu} times` : ''}. ` : ''}Each unit walks up to ${T} tile${T > 1 ? 's' : ''}`, six ? 1500 : cur().bot ? 450 : 950, six ? '#ff6a2e' : ''); await V3.rollEnd() }
    else if (e.t === 'sea') { V3.calm(); if (e.r === WAKE) V3.terrain(); if (e.r > 2) await V3.wait(150) } else if (e.t === 'big') { V3.sfx('gong'); if (/Seraphine|Curse/.test(e.s)) V3.sfx('lev_atk', { d: .5, g: .6 }); await ban(e.s, e.d, 2100) } else if (e.par) { V3.play(e); await V3.wait(e.par && Q[i + 1]?.par ? 40 : 330) } else if (e.t !== 'over') await V3.play(e, Q[i + 1]);
  }
  if (g !== U.gen) return false; V3.sync(); U.busy = false; if (!unit(U.sel)) U.sel = lordOf(G.turn)?.id ?? null; ui(); save(); if (G.over !== null) { over(); return false } return true;
}
async function run() { const g = U.gen; if (!await flush()) return; while (g === U.gen && G.over === null && cur().bot) { V3.speed = G.P.some(p => p.alive && !p.bot) ? 1.5 : 3; U.busy = true; if (!botStep()) endTurn(); if (!await flush()) break } V3.speed = 1; if (g === U.gen && G.over === null) ui() }
function over() {
  const R = G.P.map((p, i) => ({ p, i })).sort((a, b) => (b.i === G.over) - (a.i === G.over) || (b.p.out || 0) - (a.p.out || 0));
  $('#end').innerHTML = `<h2>${esc(G.P[G.over].n)} rules the Temple</h2><p>The war ended in round ${G.round}</p><div class="rk">${R.map(({ p, i }, n) => `<div><img src="${V3.img[SKIN[p.rc] + i]}" alt=""><span><b>${n + 1}. ${esc(p.n)}</b><br>${RACE[p.rc].n}. ${n ? `Fell in round ${p.out}` : 'The last one standing'}</span><span>${p.kills} kills</span></div>`).join('')}</div><button class="bt" data-a="again">Play Again</button> <button class="bt s" data-a="home">Main Menu</button>`; if (!$('#end').open) $('#end').showModal(); V3.sfx('gong'); V3.sfx('baron_call', { d: .9, g: .8 });
}
const musicUI = () => { $('#mname').textContent = V3.track ? V3.track : 'Ashes of the Isles, the original score'; $('#mvol').value = V3.mvol; $('#mon').textContent = V3.mvol > 0 ? 'Turn off' : 'Turn on'; $('#mdef').hidden = !V3.track; $('#mcine').textContent = V3.cine ? 'Turn off' : 'Turn on' };
const TABS = { base: 'Base', army: 'Warband', tools: 'Supplies' };
const price = x => [x.p && `${x.p} gold`, x.f && `${x.f} food`, x.e && `${x.e} energy`].filter(Boolean).join(', ');
function shop() {
  const p = cur(), L = U.tab === 'tools' ? Object.entries(GOODS).filter(([, x]) => x.cat === 'tools') : Object.entries(KIND).filter(([k, x]) => k !== 'lord' && !x.neu && x.p && !!x.b === (U.tab === 'base') && (!x.rc || x.rc === p.rc)).sort((a, b) => !!b[1].sig - !!a[1].sig);
  $('#shop').innerHTML = `<div class="hd"><div><h2>${{ human: 'The Royal Keep', demon: 'The Infernal Court', beast: 'The Mothership', mage: 'The Arcane Circle', dino: 'The Primal Grounds', fish: 'The Sunken Court', fairy: 'The Moonlit Glade' }[p.rc]}</h2><p>${RACE[p.rc].pas}. ${RACE[p.rc].pt}</p><p>Next turn brings about ${income(G.turn)} gold (poorest gets most), ${foodIn(G.turn)} food and ${powerIn(G.turn)} energy</p></div><span class="g">${p.g} Gold<small>${p.f} Food - ${p.e} Energy</small></span><button class="bt s" data-a="close">Close</button></div><div class="tabs">${Object.entries(TABS).map(([k, n]) => `<button class="bt s" data-a="tab:${k}" aria-pressed="${U.tab === k}">${n}</button>`).join('')}</div><div class="gr">${L.map(([k, x]) => { const y = why(k), own = x.inv ? `Owned ${p.inv[k]}${k === 'die' ? `, ${diceLeft(p)} of ${DICE_GAME} left to buy this game` : ''}` : x.b ? `Life ${fmt(x.hp)}, Built ${built(G.turn, k).length} of ${x.max}` : `Life ${fmt(x.hp)}, Damage ${fmt(x.d)}${x.cr ? `, Critical ${x.cr * 100}%` : ''}`; return `<div class="it${x.sig ? ' sig' : ''}"><img src="${V3.img[k]}" alt=""><b>${x.n}</b><span class="q">${x.sig ? 'Signature structure. ' : ''}${x.role ? x.role + '. ' : ''}${own}</span><span>${x.t}${ULT[k] ? `<br><span class="q">Ultimate</span> ${ULT[k].n}` : ''}</span><button class="bt" data-a="buy:${k}" ${y ? 'disabled' : ''}>${y && !y.startsWith('Not enough') ? y : `${price(x)}${x.rc === 'demon' && !x.b ? ' and 400 life' : ''}`}</button></div>` }).join('')}</div>`;
}
/* race selection, one human after another */
const pick = () => {
  const i = U.seats.findIndex(s => !s.rc && !s.bot); if (i < 0) { $('#race').hidden = true; for (const s of U.seats) if (s.bot) { const L = Object.keys(RACE), f = L.filter(r => !U.seats.some(x => x.rc === r)); s.rc = (f.length ? f : L)[Math.floor(Math.random() * (f.length || L.length))] } newGame(U.seats.map((s, i) => ({ n: s.n.trim() || 'Player ' + (i + 1), bot: s.bot, rc: s.rc }))); G.sand = U.sand ? 1 : 0; fill(); const e = EV; enter(); EV = e; U.busy = true; const g = U.gen; return V3.intro().then(() => { if (g === U.gen) { U.busy = false; run() } }) }
  $('#race').hidden = false; $('#start').hidden = true; U.look ||= 'human'; V3.stage.look(U.look);
  const k = U.look, r = RACE[k], by = U.seats.filter(s => s.rc === k).map(s => esc(s.n));
  $('#race').innerHTML = `<header><h2 style="color:${['#ff6a5e', '#8dbcff', '#ffcf5a', '#bd9bff'][i]}">${esc(U.seats[i].n.trim() || 'Player ' + (i + 1))}</h2><p>Choose your race. Tap a Lord.</p></header><div class="pick"><nav>${Object.entries(RACE).map(([x, q]) => `<button class="bt s ${x === k ? 'on' : ''}" data-a="look:${x}">${q.n}</button>`).join('')}</nav><section class="fr"><div class="who"><b>${r.n}</b><span>${r.t}</span>${by.length ? `<em>Also chosen by ${by.join(', ')}</em>` : ''}</div><p><span class="q">${r.pas}.</span> ${r.pt}. <span class="q">${ULT[SKIN[k]].n} on every 6 of your total.</span> ${ULT[SKIN[k]].t}</p><span class="mini">${Object.keys(KIND).filter(x => KIND[x].rc === k).map(x => `<img src="${V3.img[x]}" alt="${KIND[x].n}" title="${KIND[x].n}. ${KIND[x].t || ''}">`).join('')}</span><div class="act"><button class="bt s" data-a="rback">Back</button><button class="bt go1" data-a="race:${k}">Choose ${r.n}</button></div></section></div>`;
};
$('#race').addEventListener('click', e => { if (e.target.closest('button,section,header')) return; const k = V3.stage.pick(e.clientX, e.clientY); if (k) DO.look(k) });
const enter = () => { U.gen++; U.busy = false; V3.view.demo = false; V3.view.d = innerWidth < 820 ? 22 : 18; V3.speed = 1; $('#start').hidden = true; $('#hud').hidden = false; $('#ban').hidden = true; V3.skipCut(); V3.reset() };
const demo = () => { U.gen++; V3.view.demo = true; newGame(Object.keys(RACE).sort(() => Math.random() - .5).slice(0, 4).map((rc, i) => ({ n: 'd' + i, bot: 1, rc }))); for (let i = 0; i < 4; i++) { const h = lordOf(i).pos; Object.keys(KIND).filter(k => KIND[k].rc === G.P[i].rc && !KIND[k].b).sort(() => Math.random() - .5).slice(0, 3).forEach(k => { const f = nearFree({ pos: h }); if (f !== undefined) add(k, i, f) }); const f = nearFree({ pos: h }); if (f !== undefined) add(Object.keys(KIND).find(k => KIND[k].sig && KIND[k].rc === G.P[i].rc), i, f) } EV = []; V3.reset(); $('#start').hidden = false; $('#race').hidden = true; $('#hud').hidden = true; $('#ban').hidden = true; start() };
const closeAll = () => document.querySelectorAll('dialog[open]').forEach(d => d.close());
const DO = {
  num: n => { while (U.seats.length > n) U.seats.pop(); while (U.seats.length < n) U.seats.push({ n: 'Player ' + (U.seats.length + 1), bot: 0 }); start() }, bot: i => { const s = U.seats[i]; s.bot = s.bot ? 0 : 1; if (/^(Player|Bot) \d$/.test(s.n)) s.n = (s.bot ? 'Bot ' : 'Player ') + (+i + 1); start() },
  look: k => { U.look = k; V3.sfx('click', { g: .5 }); pick() },
  race: k => { const i = U.seats.findIndex(s => !s.rc && !s.bot); U.seats[i].rc = k; V3.sfx('gong', { g: .6 }); const [n, r] = V3.vname(SKIN[k], 'call'); V3.sfx(n, { r }); pick() }, rback: () => { const L = U.seats.filter(s => s.rc && !s.bot); if (L.length) { L.pop().rc = null; pick() } else { $('#race').hidden = true; $('#start').hidden = false } },
  play: () => { U.seats.forEach(s => { s.rc = null }); pick() }, again: () => { closeAll(); demo(); DO.play() },
  resume: () => { G = saved; saved = null; EV = []; enter(); ev('turn', { p: G.turn }); run() }, home: () => { closeAll(); saved = null; demo(); save() }, quit: () => $('#ask').showModal(), help: () => $('#help').showModal(), close: closeAll,
  music: () => { musicUI(); if (!$('#music').open) $('#music').showModal() }, mdef: () => { V3.song(null); musicUI() }, mon: () => { V3.setMusic(V3.mvol > 0 ? 0 : .5); musicUI() },
  mute: () => { V3.setMute(!V3.mute); hud() }, map: () => { V3.focus(MID, V3.view.d > 32 * SX ? 21 : Math.max(34 * SX, 28 * SX / (.573 * innerWidth / innerHeight))) }, see: i => { const l = lordOf(+i); if (l) { V3.focus(l.pos); if (human()) { U.sel = l.id; U.mode = null; ui() } } },
  spire: () => { const b = unit(U.sel); if (!human() || !b || b.k !== 'b_spire') return; if (spireReady(b)) { U.mode = U.mode === 'spire' ? null : 'spire'; return ui() } U.mode = null; ui(); const h = $('#hint'); h.textContent = !G.roll ? 'Roll the die first' : peace() ? 'No attacks during the truce' : cur().e < SHOT ? `The Spire needs ${SHOT} energy` : 'The Spire is still gathering starlight'; h.hidden = false },
  ult: () => { const s = unit(U.sel); if (!human() || !s || s.o !== G.turn || !ultOf(s)) return; const u = ultOf(s); if (ultSpots(s).length) { U.mode = U.mode === 'ult' ? null : 'ult'; return ui() } U.mode = null; ui(); const h = $('#hint'); h.textContent = !G.roll ? `${u.n}. ${u.t}. Needs a total of 6` : ultLeft() <= 0 ? `${u.n}. ${u.t}. Needs a total of ${(Math.floor(G.roll / 6) + 1) * 6}. Throw a Cursed Die to add more` : peace() ? 'No attacks during the truce' : (s.at || 0) >= HITS && !ultLeft() ? 'Your Lord has no attacks left this turn' : 'Nothing in reach'; h.hidden = false },
  ride: () => { const s = unit(U.sel); if (!human() || !s || !KIND[s.k]?.ride) return; const m = s.load ? 'drop' : 'ride', ok = s.load ? dropSpots(s).length : army(G.turn).some(a => canRide(s, a)); if (ok) { U.mode = U.mode === m ? null : m; U.group = []; return ui() } U.mode = null; ui(); const h = $('#hint'); h.textContent = !G.roll ? 'Roll the die first' : s.load ? 'No free floor beside the Rider' : 'Stand beside an ally first. The Champion is too heavy. You can also choose any unit and tap a Rider beside it to climb on'; h.hidden = false },
  cine: () => { V3.cine = !V3.cine; try { localStorage.setItem('isles-cine', V3.cine ? '1' : '0') } catch { } musicUI() },
  shop: () => { if (human()) { shop(); if (!$('#shop').open) $('#shop').showModal() } }, tab: k => { U.tab = k; shop() }, buy: k => { if (!human()) return; if (KIND[k]?.b) { if (why(k)) return; closeAll(); U.mode = 'build'; U.build = k; U.group = []; return ui() } if (buy(k)) { V3.sfx('coin'); if (GOODS[k]?.slot) V3.sfx('draw', { d: .2 }); flush().then(() => { if ($('#shop').open) shop() }); shop() } },
  use: k => { if (!human()) return; if (k === 'potion') { if (drink()) flush(); return } if (!cur().inv[k]) { U.tab = 'tools'; return DO.shop() } if (k === 'die') { if (reroll()) return flush(); const h = $('#hint'); U.mode = null; ui(); h.textContent = moreWhy() === 'Roll first' ? 'Roll first, then throw the Cursed Die to add another die' : moreWhy(); h.hidden = false; return } U.mode = U.mode === k ? null : k; ui() },
  roll: () => { if (human() && !G.roll) { closeAll(); U.mode = null; roll(); run() } },
  all: () => selectAll(),
  sand: n => { U.sand = +n; start() },
  sb: k => { if (!human() || !G.sand || U.busy) return; closeAll(); U.mode = null; U.group = []; const s = unit(U.sel) || lordOf(G.turn);
    if (k === 'foes' && s) { const o = G.P.findIndex((p, i) => i !== G.turn && lordOf(i)), rc = G.P[o]?.rc, L = Object.keys(KIND).filter(x => KIND[x].rc === rc && !KIND[x].b && x !== 'lord'); if (o < 0 || !L.length) return; for (const t of NB[s.pos]) if (G.t[t] === LAND && !at(t)) { const u = add(L[Math.random() * L.length | 0], o, t); ev('spawn', { u: u.id }) } return flush() }
    if (k === 'fresh') { for (const u of G.U) if (u.o === G.turn) { u.at = 0; u.mv = 0; u.st = 0 } G.ults = 0; fill() }
    if (k === 'heal') for (const u of G.U) if (u.o >= 0) u.hp = u.mx;
    V3.sync(); ui() },
  clock: n => { TURN_S = +n; clk.left = Math.min(clk.left, TURN_S); try { localStorage.setItem("isles-clock", n) } catch { } start() },
  auto: () => { if (!human() || !G.roll) return; closeAll(); U.mode = null; U.group = []; const n = autoFight(G.turn); if (n) { V3.sfx('swingbig', { g: .6 }); return flush() } ui(); const h = $('#hint'); h.textContent = peace() ? 'No attacks during the truce' : 'No enemy in reach. Your units walked as close as they could'; h.hidden = false; flush() },
  end: () => { if (human() && G.roll) { closeAll(); endTurn(); run() } },
};
for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => V3.unlock(), true);
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const [a, r] = b.dataset.a.split(':'); DO[a](r) });
document.addEventListener('input', e => { if (e.target.dataset.n) U.seats[e.target.dataset.n].n = e.target.value });
$('#mfile').addEventListener('change', e => { const f = e.target.files[0]; if (f) V3.song(f).then(musicUI); e.target.value = '' }); $('#mvol').addEventListener('input', e => { V3.setMusic(+e.target.value); $('#mon').textContent = V3.mvol > 0 ? 'Turn off' : 'Turn on' });
$('#cine').addEventListener('pointerdown', () => V3.skipCut()); addEventListener('keydown', e => { if (!$('#cine').hidden) { e.stopImmediatePropagation(); e.preventDefault(); V3.skipCut() } }, true);
document.addEventListener('keydown', e => { if (e.target.matches('input') || document.querySelector('dialog[open]') || !G || V3.view.demo || (e.repeat && !/^Arrow/.test(e.code))) return; const k = e.key.toLowerCase(); if (k === 'b' || e.code === 'KeyB') DO.shop(); if (e.code === 'KeyM') DO.map(); if (e.code === 'KeyQ' || k === '5') DO.ult(); if (/^[1-3]$/.test(k)) DO.use(['potion', 'die', 'bomb'][k - 1]); if (e.code === 'KeyR') DO.roll(); if (e.code === 'KeyF') DO.auto(); if (e.code === 'KeyA') { e.preventDefault(); selectAll() } if (/^Arrow/.test(e.code)) { e.preventDefault(); const d = vw.d * .08; vw.x += e.code === 'ArrowLeft' ? -d : e.code === 'ArrowRight' ? d : 0; vw.z += e.code === 'ArrowUp' ? -d : e.code === 'ArrowDown' ? d : 0; clamp() } if ((k === 'enter' || k === ' ') && !e.target.matches('button')) G.roll ? k === 'enter' && DO.end() : DO.roll(); if (k === 'escape' && human()) { U.mode = null; U.group = []; ui() } });
function tap(x, y, plus) {
  if (!human()) return; const k = V3.pick(x, y); if (k === null) return; const s = unit(U.sel), v = at(k);
  if (U.mode === 'bomb') { const ok = bomb(k); U.mode = null; ok ? flush() : ui(); return }
  if (U.mode === 'build') { const ok = buildSpots().includes(k) && buy(U.build, k); U.mode = null; if (ok) { V3.sfx('coin'); return flush() } return ui() }
  if (U.mode === 'spire') { U.mode = null; if (s && shoot(s, k)) return flush(); return ui() }
  if (U.mode === 'ult') { U.mode = null; if (s && ult(s, k)) return flush(); return ui() }
  if (U.mode === 'ride') { U.mode = null; if (s && v && pickUp(s, v)) { V3.sfx('draw'); return flush() } return ui() }
  if (U.mode === 'drop') { U.mode = null; if (s && setDown(s, k)) return flush(); return ui() }
  const L = squad();
  if (v && v.o !== G.turn) { if (L.length && charge_(L, v)) return flush(); U.sel = v.id; U.group = []; return ui() }
  if (v && !plus && s && s !== v && canRide(v, s)) { if (pickUp(v, s)) { U.sel = v.id; U.group = []; V3.sfx('draw'); return flush() } }
  if (v) { if (plus) { const ids = new Set(L.map(u => u.id)); ids.has(v.id) ? ids.delete(v.id) : ids.add(v.id); U.group = [...ids]; U.sel = ids.has(v.id) ? v.id : U.group[0] ?? null } else { U.sel = v.id; U.group = [] } return ui() }
  if (L.length > 1) { if (march(L, k)) return flush(); return }
  if (s && s.o === G.turn && move(s, k)) return flush();
}
const cv = $('#gl'), pt = new Map(); let moved = 0, pinch = 0; const vw = V3.view, clamp = () => { vw.x = Math.max(-16 * SX, Math.min(16 * SX, vw.x)); vw.z = Math.max(-11 * SZ, Math.min(13 * SZ, vw.z)); vw.d = Math.max(11, Math.min(115 * SX, vw.d)) };
let box = null; const bx = document.createElement('div'); bx.id = 'box'; bx.hidden = true; document.body.append(bx);
const boxEnd = () => { box = null; bx.hidden = true };
const pickBox = (x0, y0, x1, y1, plus) => {
  const l = Math.min(x0, x1), r = Math.max(x0, x1), t = Math.min(y0, y1), b = Math.max(y0, y1);
  const inside = army(G.turn).filter(u => [.1, .8, 1.5].some(h => { const [x, y] = V3.screen(u.pos, h); return x >= l && x <= r && y >= t && y <= b }));
  if (!inside.length) { if (!plus) { U.group = []; ui() } return }
  const ids = new Set(plus ? squad().map(u => u.id) : []); inside.forEach(u => ids.add(u.id)); U.group = [...ids]; U.sel = U.group[0]; U.mode = null; ui();
};
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); if (!pt.size) moved = 0; pt.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; if (e.pointerType === 'mouse' && e.button === 0 && human() && !U.mode) box = [e.clientX, e.clientY]; else boxEnd() });
cv.addEventListener('pointermove', e => {
  const p = pt.get(e.pointerId); if (!p || vw.demo) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); pt.set(e.pointerId, [e.clientX, e.clientY]);
  if (pt.size === 2) { const [a, b] = [...pt.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) vw.d *= pinch / d; pinch = d; moved = 99 } else if (moved > 8 && box) { bx.hidden = false; Object.assign(bx.style, { left: Math.min(box[0], e.clientX) + 'px', top: Math.min(box[1], e.clientY) + 'px', width: Math.abs(e.clientX - box[0]) + 'px', height: Math.abs(e.clientY - box[1]) + 'px' }) } else if (moved > 8) { const f = vw.d * .575 / innerHeight; vw.x -= dx * f; vw.z -= dy * f * 1.3 } clamp()
});
const up = e => { if (!pt.delete(e.pointerId) || pt.size) return; const q = box; boxEnd(); if (e.type !== 'pointerup') return; const plus = e.shiftKey || e.ctrlKey || e.metaKey;
  if (moved <= 8) { if (e.button === 2) { if (human()) { U.group = []; U.mode = null; ui() } return } tap(e.clientX, e.clientY, plus) } else if (q && human()) pickBox(q[0], q[1], e.clientX, e.clientY, plus) }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('wheel', e => { e.preventDefault(); if (!vw.demo) { vw.d *= 1 + Math.sign(e.deltaY) * .09; clamp() } }, { passive: false });

/* turn clock: every human player has 30 seconds a turn. It pauses while the game is animating */
let TURN_S = (() => { try { return [30, 60, 90].includes(+localStorage.getItem('isles-clock')) ? +localStorage.getItem('isles-clock') : 30 } catch { return 30 } })(); let clk = { key: null, left: TURN_S, last: 0, beep: 0 };
const clockEl = () => { let el = document.getElementById('clock'); if (!el) { el = document.createElement('div'); el.id = 'clock'; el.className = 'fr'; el.hidden = true; document.body.append(el) } return el };
setInterval(() => { const el = clockEl(), now = performance.now(), dt = clk.last ? (now - clk.last) / 1000 : 0; clk.last = now;
  const live = G && !G.sand && !V3.view.demo && G.over === null && !cur().bot && $('#race').hidden; if (!live) { el.hidden = true; clk.key = null; return }
  const key = G.round + ':' + G.turn; if (key !== clk.key) { clk = { key, left: TURN_S, last: now, beep: 0 } }
  const paused = U.busy || !$('#cine').hidden; if (!paused) clk.left = Math.max(0, clk.left - dt);
  const s = Math.ceil(clk.left); el.hidden = false; if (innerWidth > 820) el.style.top = ($('#pls').getBoundingClientRect().bottom + 9) + 'px'; else el.style.top = ''; el.classList.toggle('low', s <= 10); el.classList.toggle('pause', paused);
  el.innerHTML = `<b>${s}</b><small>${paused ? 'Paused' : 'seconds left'}</small><i style="width:${clk.left / TURN_S * 100}%"></i>`;
  if (!paused && s <= 5 && s > 0 && clk.beep !== s) { clk.beep = s; V3.sfx('dice', { g: .35, r: 1.6 }) }
  if (clk.left <= 0 && !U.busy) { clk.left = TURN_S; closeAll(); U.mode = null; U.group = []; const h = $('#hint'); h.textContent = `Time is up. ${G.P[G.turn].n}'s turn ends`; h.hidden = false; V3.sfx('gong', { g: .7 }); endTurn(); run() } }, 200);
setTimeout(() => { try { V3.init(); demo() } catch (e) { console.error(e); $('#seats').innerHTML = '<p>This browser cannot show 3D. Turn on hardware acceleration or try a recent Chrome</p>' } }, 60)
}
