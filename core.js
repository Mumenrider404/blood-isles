/* every life and damage figure below is written small and scaled by S. damage is kept between LOW and TOP_HIT */
const S = 400, LOW = 100, TOP_HIT = 99999, CRIT = 2.5, fmt = n => Math.round(n).toLocaleString('en-US');
const W = 30, H = 27, SX = W / 18, SZ = H / 15, SEA = 0, LAND = 1, WALL = 2, VOID = 3; /* SEA is blood, VOID is outside the chamber */
const RACE = {
  human: { n: 'Humans', one: 'Human', t: 'Knights of the old kingdom', pas: 'Supply Lines', pt: '10 more food every turn' },
  demon: { n: 'Demons', one: 'Demon', t: 'Shields, poison and raw power', pas: 'Blood Pact', pt: 'Every kill heals your Lord 1,200' },
  beast: { n: 'Aliens', one: 'Alien', t: 'Strange minds from beyond the stars', pas: 'Regrowth', pt: 'Every unit heals 800 at the start of your turn' },
  mage: { n: 'Mages', one: 'Mage', t: 'Spells that reach across the hall', pas: 'Arcane Font', pt: '10 more energy every turn' },
  dino: { n: 'Dinosaurs', one: 'Dinosaur', t: 'Ancient beasts with hides like stone', pas: 'Thick Hide', pt: 'Every warrior takes 200 less damage from each hit' },
  fish: { n: 'Leviathans', one: 'Leviathan', t: 'Beasts of the ancient seas, from the age of dinosaurs', pas: 'Riptide', pt: 'Every unit walks 1 more tile and swims through blood' },
  fairy: { n: 'Fairies', one: 'Fairy', t: 'Quick wings and old forest magic', pas: 'Fae Grace', pt: 'Every warrior dodges 25% of hits' },
};
/* role: sup, mid, carry, tank, jung */
const KIND = {
  lord: { n: 'Lord', hp: 120, d: 10, r: 1, cr: 0.2, arm: 2 },
  b_core: { n: 'Nexus', b: 1, p: 0, hp: 120, d: 0, t: 'If it falls, you lose' },
  /* each race's Nexus wall: a ring 2 tiles out, with a gate of open tiles facing the middle. the Nexus can't be struck until one piece falls */
  b_wall_human: { n: 'Keep Wall', b: 1, wall: 1, rc: 'human', gap: 2, p: 0, hp: 30, arm: 2, d: 0, t: 'Stone curtain wall. Break one piece to reach the Nexus' },
  b_wall_demon: { n: 'Hellforged Wall', b: 1, wall: 1, rc: 'demon', gap: 1, p: 0, hp: 26, arm: 2, d: 0, t: 'Black iron and bone. Break one piece to reach the Nexus' },
  b_wall_beast: { n: 'Hive Wall', b: 1, wall: 1, rc: 'beast', gap: 2, p: 0, hp: 28, arm: 2, d: 0, t: 'Resin and ribs. Break one piece to reach the Nexus' },
  b_wall_mage: { n: 'Warded Wall', b: 1, wall: 1, rc: 'mage', gap: 1, p: 0, hp: 24, arm: 3, d: 0, t: 'Runestone and crystal. Break one piece to reach the Nexus' },
  b_wall_dino: { n: 'Bone Palisade', b: 1, wall: 1, rc: 'dino', gap: 3, p: 0, hp: 34, arm: 2, d: 0, t: 'Stakes and giant ribs. Break one piece to reach the Nexus' },
  b_wall_fish: { n: 'Coral Wall', b: 1, wall: 1, rc: 'fish', gap: 2, p: 0, hp: 28, arm: 2, d: 0, t: 'Coral and shell. Break one piece to reach the Nexus' },
  b_wall_fairy: { n: 'Thorn Hedge', b: 1, wall: 1, rc: 'fairy', gap: 3, p: 0, hp: 22, arm: 2, d: 0, t: 'Briars and toadstools. Break one piece to reach the Nexus' },
  b_barr: { n: 'War Camp', b: 1, p: 150, max: 2, hp: 60, d: 0, t: 'Training ground. Recruits appear beside it' },
  b_farm: { n: 'Granary', b: 1, p: 150, max: 3, hp: 45, d: 0, t: '30 more food every turn' },
  b_power: { n: 'Soul Furnace', b: 1, p: 150, max: 3, hp: 45, d: 0, t: '15 more energy every turn' },
  b_dragon: { n: 'Dragon Keep', b: 1, sig: 1, rc: 'human', p: 500, f: 40, e: 60, max: 1, hp: 80, d: 0, t: 'Roll 5 or 6 and the dragon burns a line of 5 tiles for 5,000. Costs 20 energy' },
  b_dark: { n: 'Throne of Night', b: 1, sig: 1, rc: 'demon', p: 500, f: 40, e: 60, max: 1, hp: 80, d: 0, t: 'Enemies in the 15 tiles around it deal 30% less damage' },
  b_den: { n: 'Brood Hive', b: 1, sig: 1, rc: 'beast', p: 500, f: 40, e: 60, max: 1, hp: 80, d: 0, t: 'Every roll hatches that many Skitterlings, up to 6 alive' },
  b_spire: { n: 'Star Spire', b: 1, sig: 1, rc: 'mage', p: 500, f: 40, e: 60, max: 1, hp: 80, d: 0, t: 'Strikes any 3 tiles on the map for 2,000. Costs 20 energy and rests one round' },

  b_tw_h: { n: 'Archer Tower', b: 1, tower: 1, rc: 'human', p: 250, max: 2, hp: 60, d: 6, r: 5, fx: 'arrow', t: 'Every turn it shoots the nearest enemy within 5 tiles. Three shots fell any warrior; a Lord loses a tenth of its life. Two towers a game' },
  b_tw_d: { n: 'Hellfire Tower', b: 1, tower: 1, rc: 'demon', p: 250, max: 2, hp: 70, d: 7, r: 4, fx: 'fire', t: 'Every turn it shoots the nearest enemy within 5 tiles. Three shots fell any warrior; a Lord loses a tenth of its life. Two towers a game' },
  b_tw_a: { n: 'Plasma Turret', b: 1, tower: 1, rc: 'beast', p: 250, max: 2, hp: 60, d: 6, r: 5, fx: 'gun', t: 'Every turn it shoots the nearest enemy within 5 tiles. Three shots fell any warrior; a Lord loses a tenth of its life. Two towers a game' },
  b_nest: { n: 'Primal Nest', b: 1, sig: 1, rc: 'dino', p: 500, f: 40, e: 60, max: 1, hp: 80, d: 0, might: 4, t: 'Your warriors within 4 tiles of it strike 30% harder' },
  b_reef: { n: 'Fossil Reef', b: 1, sig: 1, rc: 'fish', p: 500, f: 40, e: 60, max: 1, hp: 80, d: 0, wave: 4, t: 'At the start of your turn a wave hits every enemy within 4 tiles for 1,600' },
  b_well: { n: 'Moon Well', b: 1, sig: 1, rc: 'fairy', p: 500, f: 40, e: 60, max: 1, hp: 80, d: 0, well: 3, t: 'At the start of your turn your Lord heals 4,000 and warriors within 3 tiles heal 1,600' },
  b_tw_z: { n: 'Bone Tower', b: 1, tower: 1, rc: 'dino', p: 250, max: 2, hp: 75, d: 6, r: 4, fx: 'scream', t: 'Every turn it shoots the nearest enemy within 5 tiles. Three shots fell any warrior; a Lord loses a tenth of its life. Two towers a game' },
  b_tw_f: { n: 'Ammonite Spire', b: 1, tower: 1, rc: 'fish', p: 250, max: 2, hp: 60, d: 6, r: 5, fx: 'arcane', t: 'Every turn it shoots the nearest enemy within 5 tiles. Three shots fell any warrior; a Lord loses a tenth of its life. Two towers a game' },
  b_tw_y: { n: 'Thorn Tower', b: 1, tower: 1, rc: 'fairy', p: 250, max: 2, hp: 55, d: 6, r: 5, fx: 'arrow', t: 'Every turn it shoots the nearest enemy within 5 tiles. Three shots fell any warrior; a Lord loses a tenth of its life. Two towers a game' },
  b_tw_m: { n: 'Arcane Tower', b: 1, tower: 1, rc: 'mage', p: 250, max: 2, hp: 55, d: 7, r: 4, fx: 'arcane', t: 'Every turn it shoots the nearest enemy within 5 tiles. Three shots fell any warrior; a Lord loses a tenth of its life. Two towers a game' },

  h_sup: { n: 'Field Priest', role: 'Support', rc: 'human', p: 100, f: 10, hp: 16, d: 3, r: 1, heal: 2, t: 'Heals allies within 2 tiles for 2,400 at the start of your turn' },
  h_mid: { n: 'War Chaplain', role: 'Mid', rc: 'human', p: 220, f: 22, hp: 18, d: 5, r: 3, fx: 'arcane', might: 2, t: 'Allies within 2 tiles deal 30% more damage' },
  h_carry: { n: 'Longbowman', role: 'Carry', rc: 'human', p: 450, f: 45, hp: 13, d: 10, r: 6, cr: 0.2, fx: 'arrow', t: 'The longest reach in the game. 6 tiles' },
  h_tank: { n: 'Shield Champion', role: 'Tank', rc: 'human', p: 320, f: 32, hp: 62, d: 7, r: 1, arm: 1, t: 'A giant in plate. Every hit on him deals 400 less' },
  h_jung: { n: 'Scout Rider', role: 'Jungle', rc: 'human', p: 100, f: 10, hp: 8, d: 3, r: 1, spd: 2, ride: 1, t: 'Walks twice the roll. Can carry one ally, but not the Champion' },

  d_sup: { n: 'Ward Witch', role: 'Support', rc: 'demon', p: 200, f: 20, hp: 16, d: 3, r: 2, fx: 'fire', ward: 2, t: 'Allies within 2 tiles get a 3,200 shield at the start of your turn' },
  d_mid: { n: 'Plague Bloat', role: 'Mid', rc: 'demon', p: 280, f: 28, hp: 20, d: 3, r: 3, fx: 'scream', venom: 2, t: 'Poisons what it hits. 800 damage a turn for 3 turns' },
  d_carry: { n: 'Spear Fiend', role: 'Carry', rc: 'demon', p: 250, f: 25, hp: 14, d: 7, r: 3, cr: 0.2, fx: 'axe', t: 'Hurls spears 3 tiles' },
  d_tank: { n: 'Pit Colossus', role: 'Tank', rc: 'demon', p: 500, f: 50, hp: 90, d: 14, r: 1, t: 'The most life and the hardest blow of any warrior. Melee only' },
  d_jung: { n: 'Hellhound', role: 'Jungle', rc: 'demon', p: 100, f: 10, hp: 8, d: 4, r: 1, spd: 2, cr: 0.2, t: 'Runs twice the roll' },

  a_sup: { n: 'Signal Queen', role: 'Support', rc: 'beast', p: 400, f: 40, hp: 14.4, d: 2.4, r: 2, fx: 'scream', sight: 3, t: 'Allies within 3 tiles reach 1 tile further' },
  a_mid: { n: 'Saucer', role: 'Mid', rc: 'beast', p: 300, f: 30, hp: 12.8, d: 5.6, r: 3, fly: 1, fx: 'arcane', t: 'Flies over blood and casts from 3 tiles' },
  a_carry: { n: 'Ray Trooper', role: 'Carry', rc: 'beast', p: 400, f: 40, hp: 9.6, d: 5.6, r: 4, cr: 0.15, fx: 'gun', t: 'Fires a ray gun 4 tiles' },
  a_tank: { n: 'Carapace Brute', role: 'Tank', rc: 'beast', p: 320, f: 32, hp: 48, d: 3.2, r: 1, t: 'A mountain of life with soft fists' },
  a_spawn: { n: 'Hatchling', role: 'Tank', rc: 'beast', p: 0, hp: 24, d: 1.6, r: 1, t: 'Burst out of a face hugger carrier. Half the life and half the bite of a Carapace Brute' },
  b_skull: { n: 'Horned Skull', b: 1, skull: 1, p: 0, hp: 40, arm: 2, d: 0, t: 'Hell rises around it. Demons within 10 tiles strike twice as hard and take half the damage' },
  a_jung: { n: 'Skitterling', role: 'Jungle', rc: 'beast', p: 100, f: 10, hp: 6.4, d: 3.2, r: 1, spd: 2, t: 'Runs twice the roll' },

  m_sup: { n: 'Battle Sage', role: 'Support', rc: 'mage', p: 250, f: 25, hp: 20, d: 8, r: 1, heal: 1, sight: 1, t: 'Hits hard. Allies beside him heal 2,400 each turn and reach 1 tile further' },
  m_mid: { n: 'Archmage', role: 'Mid', rc: 'mage', p: 450, f: 45, hp: 16, d: 8, r: 4, fx: 'fire', splash: 1, t: 'The blast also burns every enemy beside the target' },
  m_carry: { n: 'Apprentice', role: 'Carry', rc: 'mage', p: 180, f: 18, hp: 11, d: 7, r: 3, cr: 0.2, fx: 'arcane', t: 'One sharp bolt at a time, 3 tiles' },
  m_tank: { n: 'Rune Golem', role: 'Tank', rc: 'mage', p: 300, f: 30, hp: 44, d: 6, r: 1, t: 'A walking wall' },
  z_sup: { n: 'Nest Keeper', role: 'Support', rc: 'dino', p: 180, f: 18, hp: 22, d: 3, r: 1, heal: 1, might: 1, t: 'Allies beside her heal 2,400 each turn and strike 30% harder' },
  z_mid: { n: 'Pteranodon', role: 'Mid', rc: 'dino', p: 280, f: 28, hp: 14, d: 6, r: 2, fly: 1, spd: 2, fx: 'scream', t: 'Flies over blood and walks twice the roll. Strikes from 2 tiles' },
  z_carry: { n: 'Spitter', role: 'Carry', rc: 'dino', p: 300, f: 30, hp: 13, d: 7, r: 3, cr: 0.2, venom: 2, fx: 'fire', t: 'Spits venom 3 tiles. Poison deals 800 a turn for 3 turns' },
  z_tank: { n: 'Ankylo', role: 'Tank', rc: 'dino', p: 450, f: 45, hp: 80, d: 9, r: 1, arm: 2, t: 'Club tail and a hide of stone. Every hit on it deals 800 less' },
  z_jung: { n: 'Raptor', role: 'Jungle', rc: 'dino', p: 120, f: 12, hp: 9, d: 5, r: 1, spd: 2, cr: 0.3, t: 'Runs twice the roll. 30% critical' },

  f_sup: { n: 'Coelacanth Elder', role: 'Support', rc: 'fish', p: 200, f: 20, hp: 16, d: 3, r: 2, heal: 3, fx: 'arcane', t: 'Heals allies within 3 tiles for 2,400 at the start of your turn' },
  f_mid: { n: 'Ammonite', role: 'Mid', rc: 'fish', p: 300, f: 30, hp: 15, d: 4, r: 2, fly: 1, shock: .35, fx: 'arcane', t: 'Floats over blood. Its sting stuns the target for a turn 35% of the time' },
  f_carry: { n: 'Plesiosaur', role: 'Carry', rc: 'fish', p: 380, f: 38, hp: 13, d: 9, r: 4, cr: 0.2, fx: 'scream', t: 'Its long neck strikes from 4 tiles away' },
  f_tank: { n: 'Dunkleosteus', role: 'Tank', rc: 'fish', p: 360, f: 36, hp: 66, d: 6, r: 1, arm: 1, t: 'An armoured fish with jaws like blades. Every hit on it deals 400 less' },
  f_jung: { n: 'Megalodon', role: 'Jungle', rc: 'fish', p: 140, f: 14, hp: 10, d: 5, r: 1, spd: 2, frenzy: 1, t: 'Runs twice the roll. Double damage to enemies below half life' },

  y_sup: { n: 'Bloom Sprite', role: 'Support', rc: 'fairy', p: 160, f: 16, hp: 12, d: 2, r: 2, fly: 1, heal: 2, fx: 'arcane', t: 'Flies. Heals allies within 2 tiles for 2,400 at the start of your turn' },
  y_mid: { n: 'Moon Fairy', role: 'Mid', rc: 'fairy', p: 300, f: 30, hp: 14, d: 6, r: 4, fly: 1, sight: 2, fx: 'arcane', t: 'Flies and casts from 4 tiles. Allies within 2 tiles reach 1 tile further' },
  y_carry: { n: 'Pixie Archer', role: 'Carry', rc: 'fairy', p: 320, f: 32, hp: 11, d: 8, r: 5, fly: 1, cr: 0.25, fx: 'arrow', t: 'Flies and shoots 5 tiles. 25% critical' },
  y_tank: { n: 'Treant', role: 'Tank', rc: 'fairy', p: 340, f: 34, hp: 58, d: 6, r: 1, regen: 5, t: 'A walking tree. Regrows 2,000 life at the start of your turn' },
  y_jung: { n: 'Pixie', role: 'Jungle', rc: 'fairy', p: 90, f: 9, hp: 6, d: 3, r: 1, fly: 1, spd: 2, t: 'Tiny and quick. Flies and runs twice the roll' },

  c_hound: { n: 'Feral Hound', neu: 1, p: 120, hp: 14, d: 4, r: 1, t: 'A jungle beast. Worth 120 gold. Bites back at whoever stands beside it' },
  c_golem: { n: 'Moss Golem', neu: 1, p: 300, hp: 36, d: 8, r: 1, t: 'An old guardian of the wilds. Worth 300 gold. Hits hard if you stay beside it' },
  m_jung: { n: 'Wisp', role: 'Jungle', rc: 'mage', p: 80, f: 8, hp: 6, d: 0, r: 0, fly: 1, walk: 3, t: 'No attack. Always drifts 3 tiles. Bait and block with it' },
};
const GOODS = {
  die: { n: 'Cursed Die', cat: 'tools', p: 60, inv: 1, t: 'Throw one more die this turn. It adds to your roll: more walk, and every full 6 is one more ultimate. Units still attack once a turn. Up to 3 dice a turn and 15 a game' },
  bomb: { n: 'Powder Keg', cat: 'tools', p: 300, inv: 1, t: 'Throw 3 tiles. 9,000 damage in a blast. Four of them fell the toughest warrior. Hits your own side too, but never a Lord or Seraphine' },
  potion: { n: 'Blood Potion', cat: 'tools', p: 80, inv: 1, t: 'Your Lord heals 8,000' },
};
for (const x of Object.values(KIND)) { x.hp *= S; x.d *= S; if (x.arm) x.arm *= S }
const SKIN = { human: 'hlord', demon: 'dlord', beast: 'alord', mage: 'mlord', dino: 'zlord', fish: 'flord', fairy: 'ylord' }, LORDS = Object.values(SKIN);
/* ultimates belong to the Lords alone and wake only on a roll of 6 */
const ULT = {
  hlord: { n: 'Kingsfall', t: 'Cleave an enemy next to you for three times your damage plus 15% of the life it has left. After a kill the Lord leaps on at the next enemy within 3 tiles by itself, and a kill gives the ultimate back for this turn. Never a building. On a turn you roll a single 6, it becomes the Cross of Ruin: an X cut across the whole isle, every warrior on it dies and a Lord loses a tenth of its life' },
  dlord: { n: 'Damnation', t: 'One enemy within 3 tiles. A warrior dies at once, and is a stack: 1 stack, the Lord grows, reaches further and drinks half of each kill; 3, wings, twice the walk and reach; 5, Horned Skulls rise and nearby demons hit twice as hard. A Lord loses a quarter of its life' },
  mlord: { n: 'Star Gate', t: 'Your Lord and allies within 3 tiles step through a gate anywhere. Then the stars fall: every enemy within 2 tiles of the gate takes 8,000 and is stunned' },
  alord: { n: 'Brood Fall', t: 'Egg pods rain on every enemy warrior on the map, never a Lord. Each takes 1,200 and carries a face hugger for 3 turns. A carrier that dies bursts open into a Hatchling on your side' },
  zlord: { n: 'Primeval Age', t: 'The isle turns back to the age of dinosaurs for 3 turns: every one of your units strikes twice as hard and takes half the damage. The third cast brings the meteors: they fall at random on half of every unit on the map, enemies lose half the life they have left, your own only a quarter' },
  flord: { n: 'Primordial Rain', t: 'Rain falls on the whole map for 3 turns. Every enemy warrior and Lord is soaked: 800 a turn per layer. Cast it again to stack and restart the rain. At 3 layers it floods for 5,000' },
  ylord: { n: 'Fae Flight', t: 'Your Lord takes wing for 3 turns. She flies over blood and takes no damage at all' },
};
const ZONE_R = 3, ZONE_PAY = 150, CREEP_BACK = 3, WAKE = 6, CURSE = 15, CAP = 12, HIVE_CAP = 6, SHOT = 20, START = 1000, PAY = 100, HEAD = 500, BOUNTY = 1000, DICE_TURN = 3, DICE_GAME = 15, BOMB = 22.5, BOSS_WALK = 4;
let G = null, EV = [];
const ev = (t, o) => EV.push({ t, ...o });
const R = n => Math.floor(Math.random() * n);
const K = (c, r) => r * W + c, C = k => [k % W, (k / W) | 0];
const cube = k => { const [c, r] = C(k), q = c - ((r - (r & 1)) >> 1); return [q, r] };
const dist = (a, b) => { const [q, r] = cube(a), [s, t] = cube(b), x = q - s, y = r - t; return Math.max(Math.abs(x), Math.abs(y), Math.abs(x + y)) };
const NB = [...Array(W * H).keys()].map(k => { const [c, r] = C(k), o = r & 1 ? [[1, 0], [0, -1], [1, -1], [-1, 0], [0, 1], [1, 1]] : [[1, 0], [-1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]]; return o.map(([x, y]) => [c + x, r + y]).filter(([x, y]) => x >= 0 && y >= 0 && x < W && y < H).map(([x, y]) => K(x, y)) });
const MID = K(W / 2 - 1, (H - 1) / 2), HOME = [K(6, 6), K(W - 7, 6), K(W - 7, H - 7), K(6, H - 7)], THIRD = K(W / 2 - 1, H - 4);
const inZone = k => dist(k, MID) <= ZONE_R, isCreep = u => u.o === -2;
const at = k => G.U.find(u => u.pos === k), lordOf = i => G.U.find(u => u.o === i && u.k === 'lord') || G.U.find(u => u.o === i && u.load?.k === 'lord')?.load, mine = i => G.U.filter(u => u.o === i), unit = id => G.U.find(u => u.id === id);
const rcOf = u => u.o >= 0 ? G.P[u.o]?.rc : null, swim = u => !isLev(u) && (KIND[u.k]?.fly || u.wing > 0 || rcOf(u) === 'fish');
const cur = () => G.P[G.turn], isLev = u => u.o === -1, isB = u => !!KIND[u.k]?.b, army = i => mine(i).filter(u => !isB(u)), built = (i, k) => mine(i).filter(u => u.k === k);
const awake = () => G.round >= WAKE;
const name = u => isLev(u) ? 'Seraphine' : isCreep(u) ? KIND[u.k].n : u.k === 'lord' ? G.P[u.o].n : `${G.P[u.o].n}'s ${KIND[u.k].n}`;

/* one symmetrical hall. a blood pool in the middle, pillars that block the way, everything else walkable */
const mir = k => { const [c, r] = C(k); return K(r & 1 ? W - 2 - c : W - 1 - c, H - 1 - r) };
const joined = t => { const L = t.map((x, k) => k).filter(k => t[k] === LAND), s = new Set([L[0]]), q = [L[0]]; while (q.length) for (const m of NB[q.pop()]) if (t[m] === LAND && !s.has(m)) { s.add(m); q.push(m) } return s.size === L.length };
function chamber() {
  const cx = (W - 1) / 2, cy = (H - 1) / 2, t = [...Array(W * H).keys()].map(k => { const [c, r] = C(k), x = Math.abs(c + (r & 1) / 2 - cx), y = Math.abs(r - cy) * .866; return x <= 7.5 * SX && y <= 5.3 * SZ && x + y <= 10.7 * (SX + SZ) / 2 ? LAND : VOID });
  /* pillars: a ring around the middle, plus one beside each side of the hall */
  for (const [c, r] of [[10, 8], [W - 11, 8], [7, (H - 1) / 2], [W - 8, (H - 1) / 2], [10, H - 9], [W - 11, H - 9]]) { const k = K(c, r); t[k] = t[mir(k)] = WALL }
  /* small blood pools out in the wilds */
  for (const [c, r] of [[W / 2 - 1, 4], [3, (H - 1) / 2]]) { const k = K(c, r); for (const x of [k, mir(k)]) if (t[x] === LAND) t[x] = SEA }
  for (let n = 0, i = 0; n < 6 && i < 300; i++) { const k = R(W * H), m = mir(k); if (t[k] !== LAND || dist(k, MID) <= ZONE_R + 1 || [...HOME, THIRD].some(h => dist(k, h) < 3 || dist(m, h) < 3) || [...NB[k], ...NB[m]].some(x => t[x] !== LAND)) continue; t[k] = t[m] = WALL; if (joined(t)) n++; else t[k] = t[m] = LAND }
  return t;
}
/* jungle camps: spread out on the floor between the homes and the middle, mirrored so nobody is favoured */
function camps(t) {
  const L = t.map((x, k) => k).filter(k => t[k] === LAND && dist(k, MID) >= ZONE_R + 3 && HOME.every(h => dist(k, h) >= 5) && dist(k, THIRD) >= 4 && NB[k].every(m => t[m] === LAND)), out = [];
  for (let i = L.length - 1; i > 0; i--) { const j = R(i + 1); [L[i], L[j]] = [L[j], L[i]] }
  for (const k of L) { const m = mir(k); if (out.length >= 10) break; if ([...out].every(o => dist(o, k) >= 6 && dist(o, m) >= 6) && dist(k, m) >= 6) out.push(k, m) }
  return out.map((k, i) => ({ k, kind: i % 4 < 2 ? 'c_hound' : 'c_golem', back: 0 }));
}
function spawnCreeps() {
  for (const c of G.camps || []) { if (G.U.some(u => u.camp === c.k) || c.back > G.round) continue; let k = c.k; if (at(k) || G.chest.includes(k)) k = NB[c.k].find(x => G.t[x] === LAND && !at(x) && !G.chest.includes(x)); if (k === undefined) continue;
    const u = add(c.kind, -2, k); u.camp = c.k; ev('spawn', { u: u.id }) }
}
/* beasts strike back at whatever stands beside them once a round */
function creepPhase() {
  for (const c of G.U.filter(isCreep)) { if (G.over !== null || !G.U.includes(c)) continue;
    const v = G.U.filter(u => u.o >= 0 && !isFly(u) && dist(u.pos, c.pos) === 1).sort((a, b) => isB(a) - isB(b) || a.hp - b.hp)[0]; if (!v) continue;
    ev('atk', { u: c.id, v: v.id, far: false, fx: null, from: c.pos, to: v.pos, crit: 0 }); hurt(v, KIND[c.k].d * (.85 + Math.random() * .3), -1) }
}
/* the middle pays a Lord who holds it, until the boss rises there */
const zonePay = i => { const l = lordOf(i); return G.round < WAKE && l && G.U.includes(l) && inZone(l.pos) ? ZONE_PAY : 0 };
const pickRace = () => { const L = Object.keys(RACE); return L[R(L.length)] };
function newGame(seats) {
  const t = chamber();
  const spot = seats.length === 2 ? [0, 2] : [0, 1, 2, 3], off = R(4), homes = seats.length === 3 ? [HOME[0], HOME[1], THIRD] : HOME;
  G = { v: 8, roll: 0, dice: [], t, U: [], camps: camps(t), zone: t.map((x, k) => k).filter(k => inZone(k) && t[k] === LAND), P: [], id: 1, turn: 0, round: 1, chest: [], doom: [], over: null, seed: R(1e6), log: [] };
  seats.forEach((s, i) => { G.P.push({ n: s.n, bot: s.bot ? 1 : 0, g: START, rc: s.rc || pickRace(), f: 100, e: 0, alive: 1, kills: 0, inv: { die: 0, bomb: 0, potion: 1 } });
    const h = seats.length === 3 ? homes[(i + off) % 3] : HOME[(spot[i] + off) % 4], near = () => [...NB[h]].filter(k => G.t[k] === LAND && !at(k)).sort((a, b) => dist(a, MID) - dist(b, MID));
    const c = add('b_core', i, h); add('lord', i, near()[0]); add('b_barr', i, near().slice(-1)[0]); wallUp(c) });
  for (const h of seats.length === 3 ? homes : HOME) { const f = G.t.map((x, k) => k).filter(k => G.t[k] === LAND && dist(k, h) === 3 && !at(k)); if (f.length) G.chest.push(f[R(f.length)]) }
  spawnCreeps(); EV = []; begin(true); return G;
}
/* raise a Nexus wall: every land tile 2 out, less the gate (the tiles nearest the middle) */
function wallUp(c) { const rc = G.P[c.o].rc, k = 'b_wall_' + rc; if (!KIND[k]) return; const ring = G.t.map((x, i) => i).filter(i => G.t[i] === LAND && dist(i, c.pos) === 2 && !at(i)).sort((a, b) => dist(a, MID) - dist(b, MID));
  const gate = ring.slice(0, KIND[k].gap), parts = ring.slice(KIND[k].gap); for (const i of parts) { const w = add(k, c.o, i); w.wall = 1 } c.walls = parts.length }
const walled = c => !!c && c.k === 'b_core' && c.walls > 0 && G.U.filter(u => u.o === c.o && u.wall).length >= c.walls;
function add(k, o, pos) { const u = { id: G.id++, o, k, hp: KIND[k].hp, mx: KIND[k].hp, pos, mv: 0, at: 0 }; if (k === 'lord') u.rc = G.P[o].rc; G.U.push(u); return u }
const skin = u => u.k === 'lord' ? SKIN[u.rc] : u.k, ultOf = u => u.k === 'lord' ? ULT[SKIN[u.rc]] : null;
const say = s => { G.log.unshift(s); G.log.length = Math.min(30, G.log.length) };
/* catch-up pay: rank the living players by total worth (gold + what their army, buildings and items cost).
   the poorest gets the most, the richest the least, STEP apart, averaging PAY. ties share the same pay */
const STEP = 40;
const netWorth = i => { const p = G.P[i]; let w = p.g; for (const u of mine(i)) { if (!u.wild) w += KIND[u.k]?.p || 0; if (u.load) w += KIND[u.load.k]?.p || 0 }
  for (const [k, n] of Object.entries(p.inv || {})) if (GOODS[k]) w += n * GOODS[k].p / (GOODS[k].inv || 1); return w };
const income = i => { const live = G.P.map((p, j) => j).filter(j => G.P[j].alive), n = live.length; if (n < 2 || !G.P[i].alive) return PAY;
  const w = netWorth(i), below = live.filter(j => netWorth(j) > w).length, same = live.filter(j => netWorth(j) === w).length;
  const rank = below + (same - 1) / 2; return Math.round(PAY + STEP * (rank - (n - 1) / 2)) };
const foodIn = i => 20 + (G.P[i].rc === 'human' ? 10 : 0) + built(i, 'b_farm').length * 30, powerIn = i => (G.P[i].rc === 'mage' ? 10 : 0) + built(i, 'b_power').length * 15;
/* what the warband does for itself as its turn opens */
function auras(me) {
  const L = army(me);
  for (const s of L) { const x = KIND[s.k]; for (const u of L) { if (u === s) continue; const d = dist(s.pos, u.pos);
    if (x.heal && d <= x.heal && u.hp < u.mx) { const h = Math.min(6 * S, u.mx - u.hp); u.hp += h; ev('heal', { u: u.id, d: h }) }
    if (x.ward && d <= x.ward) { u.sh = 8 * S; ev('ward', { u: u.id }) } } }
}
/* towers fire on their own as their side's turn opens */
/* towers: every turn, whoever's turn it is, each tower shoots the nearest enemy within 5 tiles once. three shots fell any warrior; a Lord loses a tenth of its life */
const TOWER_R = 5, TOWERS_GAME = 2;
function towers(me) {
  if (peace()) return;
  for (const b of mine(me).filter(b => KIND[b.k].tower)) { if (G.over !== null || !G.U.includes(b)) continue; const x = KIND[b.k];
    const v = G.U.filter(u => u.o !== me && !isB(u) && !isLev(u) && (u.o >= 0 || isCreep(u)) && dist(u.pos, b.pos) <= TOWER_R).sort((a, c) => dist(a.pos, b.pos) - dist(c.pos, b.pos) || a.hp - c.hp)[0]; if (!v) continue;
    ev('atk', { u: b.id, v: v.id, far: true, fx: x.fx, big: true, from: b.pos, to: v.pos, crit: 0 }); hurt(v, (v.k === 'lord' ? Math.ceil(v.mx / 10) : Math.ceil(v.mx / 3)) + armor(v), me, 0, 1) }
}

/* the signature structures that act on their own as the turn opens */
function shrines(me) {
  for (const b of mine(me)) { const x = KIND[b.k]; if (G.over !== null || !G.U.includes(b)) continue;
    if (x.wave && !peace()) { const L = G.U.filter(u => u.o >= 0 && u.o !== me && dist(u.pos, b.pos) <= x.wave); if (L.length) { ev('boom', { k: b.pos, from: b.pos }); for (const u of L) if (G.over === null && G.U.includes(u)) hurt(u, 4 * S, me, 1) } }
    if (x.well) { const l = lordOf(me); if (l && G.U.includes(l) && l.hp < l.mx) { const h = Math.min(10 * S, l.mx - l.hp); l.hp += h; ev('heal', { u: l.id, d: h }) }
      for (const u of army(me)) if (u !== l && dist(u.pos, b.pos) <= x.well && u.hp < u.mx) { const h = Math.min(4 * S, u.mx - u.hp); u.hp += h; ev('heal', { u: u.id, d: h }) } } }
}
function begin(first) {
  const p = cur(), me = G.turn; if (!first || G.round > 1) { p.zone = zonePay(me); p.inc = income(me) + p.zone; p.g += p.inc; if (p.zone) say(`${p.n} held the middle for ${p.zone} gold`); p.f += foodIn(me); p.e += powerIn(me) }
  if (G.rain && (G.rain.o === me || !G.P[G.rain.o]?.alive) && (--G.rain.t <= 0 || !G.P[G.rain.o]?.alive)) { G.rain = null; G.U.forEach(u => delete u.soak); ev('rain', { on: 0 }); say('The primordial rain stops') }
  if (G.prime && (G.prime.o === me && --G.prime.t <= 0 || !G.P[G.prime.o]?.alive)) { delete G.prime; ev('fx', { k: 'prime', on: 0 }); say('The age of dinosaurs passes') }
  fill(); G.roll = 0; G.dice = []; G.ults = 0; mine(me).forEach(u => { if (u.wing > 0 && --u.wing === 0) say(`${name(u)} lands again`); if (u.egg && --u.egg.t <= 0) { delete u.egg; ev('stun', { u: u.id, s: 'Shook it off' }) } u.mv = u.st ? 99 : 0; u.at = u.st ? 99 : 0; u.st = 0; u.sh = 0; if (KIND[u.k]?.regen && u.hp < u.mx) { const h = Math.min(KIND[u.k].regen * S, u.mx - u.hp); u.hp += h; ev('heal', { u: u.id, d: h }) } if (p.rc === 'beast' && !isB(u) && u.hp < u.mx) u.hp = Math.min(u.mx, u.hp + 2 * S) }); ev('turn', { p: me });
  auras(me); shrines(me);
  for (const u of [...mine(me)]) if (u.soak && G.rain && G.over === null && G.U.includes(u)) { const n = u.soak.n, by = u.soak.by; hurt(u, 2 * S * n + armor(u), by) }
  for (const u of [...mine(me)]) if (u.psn && G.over === null && G.U.includes(u)) { const by = u.psn.by; if (--u.psn.n <= 0) delete u.psn; hurt(u, 2 * S + armor(u), by) }
  if (!p.alive && G.over === null) endTurn();
}
function endTurn() {
  if (G.over !== null) return; for (let o = 0; o < G.P.length; o++) if (G.P[o].alive) towers(o); if (G.over !== null) return; const n = G.P.length; let i = G.turn;
  do { i++; if (i >= n) { i = 0; G.round++; seaPhase(); if (G.over !== null) return } } while (!G.P[i].alive);
  G.turn = i; begin();
}
/* the die decides everything. each unit walks up to the roll, in as many legs as you like, until it attacks */
/* dice stack: every extra die adds to the walk, and each full 6 of the total is one ultimate. Every unit still attacks once a turn */
const HITS = 1, diceLeft = p => Math.max(0, DICE_GAME - (p.dice || 0) - (p.inv.die || 0));
const swings = () => (G.dice || []).length, lastDie = () => (G.dice || [])[swings() - 1] || 0, ultLeft = () => sand() ? 99 : Math.floor(G.roll / 6) - (G.ults || 0);
/* sandbox: a test mode for watching animations and effects. a human player there has endless gold, food, energy and ultimates, and no truce */
const sand = () => !!G.sand && !!G.P[G.turn] && !G.P[G.turn].bot, fill = () => { if (G.sand) for (const p of G.P) if (!p.bot) { p.g = p.f = p.e = 999999 } };
const throwDie = () => { const n = 1 + R(6); G.dice = [...(G.dice || []), n]; G.roll += n; ev('roll', { p: G.turn, n, total: G.roll, k: swings() }); wake(); return n };
const roll = () => { if (G.roll || G.over !== null) return false; G.dice = []; G.ults = 0; const n = throwDie(); say(`${cur().n} rolled ${n}`); return true };
const moreWhy = () => { const p = cur(); return !G.roll ? 'Roll first' : swings() >= DICE_TURN ? `Already ${DICE_TURN} dice this turn` : (p.dice || 0) >= DICE_GAME ? `All ${DICE_GAME} extra dice of this game are used` : !p.inv.die ? 'No Cursed Die left' : '' };
const reroll = () => { const p = cur(); if (moreWhy() || G.over !== null) return false; p.inv.die--; p.dice = (p.dice || 0) + 1; const n = throwDie(); say(`${p.n} threw another die and got ${n}. Total ${G.roll}`); return true };
const speed = u => KIND[u.k].walk || G.roll * (KIND[u.k].spd || 1) * (u.dst >= 3 ? 2 : 1) + (rcOf(u) === 'fish' ? 1 : 0);
const left = u => G.roll && !isB(u) ? Math.max(0, speed(u) - u.mv) : 0;
/* the 15 floor tiles nearest to the throne */
const darkTiles = p => new Set(G.t.map((x, k) => k).filter(k => k !== p && G.t[k] !== VOID).sort((a, b) => dist(a, p) - dist(b, p) || a - b).slice(0, 15));
const weak = u => G.U.some(b => b.k === 'b_dark' && b.o !== u.o && darkTiles(b.pos).has(u.pos)) ? .7 : 1;
/* five tiles in one of six directions, the one that catches the most enemies */
const lines = p => [0, 1, 2, 3, 4, 5].map(d => { const L = []; let k = p; for (let i = 0; i < 5; i++) { const [c, r] = C(k), o = r & 1 ? [[1, 0], [1, -1], [0, -1], [-1, 0], [0, 1], [1, 1]] : [[1, 0], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]], x = c + o[d][0], y = r + o[d][1]; if (x < 0 || y < 0 || x >= W || y >= H || G.t[K(x, y)] === VOID) break; L.push(k = K(x, y)) } return L });
const worth = (L, me) => G.U.filter(u => u.o !== me && L.includes(u.pos)).reduce((s, u) => s + (u.k === 'b_core' || u.k === 'lord' ? 3 : 1), 0);
function blast(from, L, d, me) { L = [...L]; for (const k of L) ev('boom', { k, from, par: 1, fx: 1 }); for (const u of G.U.filter(u => u.o !== me && L.includes(u.pos))) if (G.over === null && G.U.includes(u)) hurt(u, d * S, me, 1) }
function wake() {
  const me = G.turn, p = cur();
  for (const b of mine(me)) {
    if (b.at) continue;
    if (b.k === 'b_dragon' && lastDie() >= 5 && !peace() && p.e >= SHOT) { const L = lines(b.pos).sort((x, y) => worth(y, me) - worth(x, me))[0]; if (!worth(L, me)) continue; b.at = 1; p.e -= SHOT; say(`${p.n}'s dragon breathed fire`); ev('big', { s: 'Dragonfire', d: `${p.n}'s Dragon Keep burns the hall` }); blast(b.pos, L, 12.5, me) }
    if (b.k === 'b_den') { b.at = 1; let n = 0; while (n < lastDie() && mine(me).filter(u => u.wild).length < HIVE_CAP) { const k = nearFree(b); if (k === undefined) break; const u = add('a_jung', me, k); u.wild = 1; u.mv = 99; u.at = 99; ev('spawn', { u: u.id }); n++ } if (n) say(`${n} Skitterlings hatched for ${p.n}`) }
  }
}
const spireReady = b => b.k === 'b_spire' && b.o === G.turn && !b.at && (b.cd || 0) <= G.round && !!G.roll && !peace() && cur().e >= SHOT;
const spireArea = k => [k, ...NB[k].filter(x => G.t[x] !== VOID).sort((a, b) => !!(at(b) && at(b).o !== G.turn) - !!(at(a) && at(a).o !== G.turn))].slice(0, 3);
function shoot(b, k) { if (!spireReady(b) || G.t[k] === VOID) return false; b.at = 1; b.cd = G.round + 2; cur().e -= SHOT; say(`${cur().n}'s Star Spire struck`); blast(b.pos, spireArea(k), 5, G.turn); return true }
const isFly = u => !isLev(u) && (KIND[u.k].fly || u.wing > 0 || u.dst >= 3);
function reach(u) {
  const max = left(u), from = new Map([[u.pos, null]]); let edge = [u.pos];
  for (let s = 0; s < max; s++) { const nx = []; for (const k of edge) for (const m of NB[k]) { if (from.has(m)) continue; const x = at(m); if (x && x.o !== u.o) continue; if (G.t[m] !== LAND && !(G.t[m] === SEA && swim(u))) continue; from.set(m, k); nx.push(m) } edge = nx }
  return from;
}
const canGo = u => { if (!left(u)) return []; const f = reach(u); return [...f.keys()].filter(k => k !== u.pos && !at(k)) };
function move(u, k) {
  if (!left(u) || !canGo(u).includes(k)) return false; const f = reach(u), path = []; for (let x = k; x !== null; x = f.get(x)) path.unshift(x);
  ev('move', { u: u.id, path }); u.pos = k; u.mv += path.length - 1; if (u.load) u.load.pos = k;
  const i = G.chest.indexOf(k);
  if (i >= 0) { G.chest.splice(i, 1); const p = G.P[u.o], x = R(10); let s; if (x < 6) { const g = 60 + R(5) * 20; p.g += g; s = `${g} gold` } else { const it = ['die', 'potion', 'potion', 'die'][x - 6]; p.inv[it] += GOODS[it].inv; s = GOODS[it].n } ev('chest', { k, s }); say(`${p.n} found ${s}`) }
  return true;
}
/* auras never stack: one of each is enough */
const near = (u, key) => G.U.some(s => s !== u && s.o === u.o && !isLev(s) && KIND[s.k][key] && dist(s.pos, u.pos) <= KIND[s.k][key]);
/* hell: while a Horned Skull stands, its demons within 10 tiles strike twice as hard and take half the damage */
const hellAt = u => !!G.hell && u.o === G.hell.o && !isB(u) && G.U.some(s => s.k === 'b_skull' && s.o === u.o && dist(s.pos, u.pos) <= 10);
const primeAt = u => !!G.prime && u.o === G.prime.o && !isB(u);
const power = u => (u.x2 ? 2 : 1) * (near(u, 'might') ? 1.3 : 1) * (hellAt(u) ? 2 : 1) * (primeAt(u) ? 2 : 1);
function weapons(u) {
  if (isB(u) || !KIND[u.k].d) return []; return [{ d: KIND[u.k].d * power(u), r: (KIND[u.k].r + (near(u, 'sight') ? 1 : 0) + (u.dst >= 1 ? 1 : 0)) * (u.dst >= 3 ? 2 : 1), fx: KIND[u.k].fx }];
}
const best = (u, d) => weapons(u).filter(w => w.r >= d).sort((a, b) => b.d - a.d)[0];
const armor = u => isLev(u) ? 0 : (KIND[u.k].arm || 0) + (rcOf(u) === 'dino' && !isB(u) && u.k !== 'lord' ? 200 : 0);
const peace = () => G.round === 1 && !sand();
const foe = (u, v) => v.o !== u.o && (!isLev(v) || awake());
const targets = u => (u.at || 0) >= HITS || peace() || !G.roll ? [] : G.U.filter(v => foe(u, v) && !walled(v) && best(u, dist(u.pos, v.pos)));
function hurt(v, d, by, par, crit, lbl) {
  if (isLev(v) && !awake()) return 0;
  if (v.wing > 0) { ev('ward', { u: v.id }); ev('stun', { u: v.id, s: 'Untouchable' }); return 0 }
  if (walled(v)) { ev('ward', { u: v.id }); ev('stun', { u: v.id, s: 'Behind its wall' }); return 0 }
  if (rcOf(v) === 'fairy' && !isB(v) && v.k !== 'lord' && crit !== 'doom' && crit !== 'fall' && by !== v.o && Math.random() < .25) { ev('ward', { u: v.id }); ev('stun', { u: v.id, s: 'Dodged' }); return 0 }
  d = crit === 'doom' ? TOP_HIT : Math.min(TOP_HIT - 1, Math.max(LOW, Math.round(d) - armor(v)));
  if (v.sh && crit !== 'doom') { const a = Math.min(v.sh, d); v.sh -= a; d -= a; ev('ward', { u: v.id, d: a }); if (!d) return 0 }
  if (hellAt(v) && crit !== 'doom' && crit !== 'fall') d = Math.max(LOW, Math.round(d / 2)); if (primeAt(v) && crit !== 'doom' && crit !== 'fall') d = Math.max(LOW, Math.round(d / 2));
  v.hp -= d; ev('hurt', { u: v.id, d, par, crit, lbl }); if (v.hp <= 0) kill(v, by); return d;
}
const reward = v => v.k === 'lord' || v.k === 'b_core' ? HEAD : v.wild ? 50 : KIND[v.k].p;
function kill(v, by) {
  if (!G.U.includes(v)) return; G.U.splice(G.U.indexOf(v), 1); ev('die', { u: v.id }); say(by >= 0 ? `${G.P[by].n} killed ${name(v)}` : `${name(v)} perished`);
  if (isLev(v)) { if (by >= 0) { G.P[by].g += BOUNTY; for (const u of army(by)) { u.x2 = 1; if (u.load) u.load.x2 = 1 } ev('big', { s: `${G.P[by].n} slew Seraphine`, d: '1,000 gold. Every warrior they have on the field now strikes twice as hard' }) } return }
  if (isCreep(v)) { const c = (G.camps || []).find(c => c.k === v.camp); if (c) c.back = G.round + CREEP_BACK }
  if (v.wall) { const c = G.U.find(u => u.o === v.o && u.k === 'b_core'); if (c && !c.breach) { c.breach = 1; ev('big', { s: `${G.P[v.o].n}'s wall is breached`, d: 'Their Nexus can be struck now' }) } }
  if (by >= 0 && by !== v.o) { G.P[by].kills++; G.P[by].g += reward(v); if (G.P[by].rc === 'demon') { const l = lordOf(by); if (l && l !== v && l.hp < l.mx && l.hp > 0) { const h = Math.min(3 * S, l.mx - l.hp); l.hp += h; ev('heal', { u: l.id, d: h }) } } }
  if (v.k === 'lord' || v.k === 'b_core') {
    const p = G.P[v.o]; p.alive = 0; p.out = G.round; p.g = 0; ev('big', { s: `${p.n} has fallen`, d: v.k === 'lord' ? 'The Lord is dead. The whole warband crumbles to ash' : 'The Nexus is shattered. Everything they built dies with it' });
    for (const u of mine(v.o)) { G.U.splice(G.U.indexOf(u), 1); ev('die', { u: u.id }) }
    const L = G.P.filter(p => p.alive); if (L.length <= 1 && G.over === null) { G.over = L.length ? G.P.indexOf(L[0]) : v.o; ev('over', {}) }
  } else if (v.load) { const u = v.load; delete v.load; u.pos = v.pos; u.mv = 99; G.U.push(u); ev('spawn', { u: u.id }) }
  /* a face hugger's carrier bursts open into an alien brute for whoever planted it */
  if (v.egg && v.k !== 'lord' && G.over === null) { const o = v.egg.by; if (G.P[o]?.alive && lordOf(o) && !at(v.pos) && G.t[v.pos] === LAND) { const b = add('a_spawn', o, v.pos); b.mv = b.at = 99; ev('fx', { k: 'hatch', at: v.pos }); ev('spawn', { u: b.id }); ev('stun', { u: b.id, s: 'Hatched' }); say(`A Hatchling bursts out of ${name(v)}`) } }
}
/* the rider takes one ally up and sets it down again */
const canRide = (r, v) => KIND[r.k]?.ride && !r.load && r.o === G.turn && !!G.roll && v.o === r.o && v !== r && !isB(v) && KIND[v.k].role !== 'Tank' && !v.load && dist(r.pos, v.pos) === 1;
function pickUp(r, v) { if (!canRide(r, v)) return false; G.U.splice(G.U.indexOf(v), 1); r.load = v; v.pos = r.pos; ev('die', { u: v.id, ride: 1 }); say(`${name(v)} climbed up behind ${name(r)}`); return true }
const dropSpots = r => r?.load && r.o === G.turn && !!G.roll ? NB[r.pos].filter(k => G.t[k] === LAND && !at(k)) : [];
function setDown(r, k) { if (!dropSpots(r).includes(k)) return false; const u = r.load; delete r.load; u.pos = k; u.mv = 99; G.U.push(u); ev('spawn', { u: u.id }); return true }
/* AUTO: every warrior of `me` walks toward the nearest enemy and strikes the closest one in reach, as many times as it may */
function autoFight(me) { if (G.over !== null || !G.roll || peace()) return 0; let n = 0;
  const near = (u, L) => L.sort((a, b) => dist(u.pos, a.pos) - dist(u.pos, b.pos) || a.hp - b.hp)[0];
  for (const u of [...mine(me)].sort((a, b) => (a.k === 'lord') - (b.k === 'lord'))) { if (isB(u) || !G.U.includes(u) || G.over !== null) continue;
    if (!targets(u).length && left(u)) { const f = near(u, G.U.filter(v => foe(u, v) && !(isLev(v) && !awake()))); if (f) { const r = Math.max(1, ...weapons(u).map(w => w.r)), gap = k => Math.max(0, dist(k, f.pos) - r), go = canGo(u).sort((a, b) => gap(a) - gap(b) || dist(u.pos, a) - dist(u.pos, b))[0]; if (go !== undefined && gap(go) < gap(u.pos)) move(u, go) } }
    let t, guard = 0; while (guard++ < 6 && G.U.includes(u) && G.over === null && (t = targets(u)).length) { const v = near(u, t); const at0 = u.at || 0; attack(u, v); if ((u.at || 0) === at0) break; n++ } }
  return n }
function attack(u, v) {
  if (!targets(u).includes(v)) return false; const x = KIND[u.k], n = dist(u.pos, v.pos), w = best(u, n), crit = Math.random() < (x.cr || 0) ? 1 : 0; u.at = (u.at || 0) + 1; u.mv = 99;
  const around = x.splash ? G.U.filter(o => o !== v && foe(u, o) && dist(o.pos, v.pos) === 1) : [];
  ev('atk', { u: u.id, v: v.id, far: n > 1, fx: w.fx || null, big: !!x.splash, from: u.pos, to: v.pos, crit });
  const dmg = m => w.d * weak(u) * (.85 + Math.random() * .3) * (crit ? CRIT : 1) * (x.frenzy && v.hp < v.mx / 2 ? 2 : 1) * m;
  hurt(v, dmg(1), u.o, 0, crit); if (u.dst >= 1 && !G.U.includes(v) && v.k !== 'lord') feast(u, v);
  for (const o of around) if (G.over === null && G.U.includes(o)) hurt(o, dmg(.6), u.o, 1);
  if (x.venom && G.U.includes(v) && !isB(v) && !isLev(v)) { v.psn = { n: 3, by: u.o }; ev('venom', { u: v.id }) }
  if (x.shock && G.U.includes(v) && !isB(v) && !isLev(v) && Math.random() < x.shock) { v.st = 1; ev('stun', { u: v.id, s: 'Stunned' }); say(`${name(v)} is stunned`) }
  return true;
}
const ultReady = u => !!u && u.k === 'lord' && u.o === G.turn && ultLeft() > 0 && !peace() && G.U.includes(u);
/* every tile of the six straight lines from p, out to the wall */
const rays = p => [0, 1, 2, 3, 4, 5].map(d => { const L = []; let k = p; for (let i = 0; i < W; i++) { const [c, r] = C(k), o = r & 1 ? [[1, 0], [1, -1], [0, -1], [-1, 0], [0, 1], [1, 1]] : [[1, 0], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]], x = c + o[d][0], y = r + o[d][1]; if (x < 0 || y < 0 || x >= W || y >= H || G.t[K(x, y)] === VOID) break; L.push(k = K(x, y)) } return L });
const gang = u => army(u.o).filter(a => dist(a.pos, u.pos) <= 3);
const prey = u => G.U.filter(v => v.o !== u.o && !isLev(v) && !isB(v) && v.k !== 'lord' && dist(u.pos, v.pos) <= 2 && !(v.wing > 0));
const roarAt = u => G.U.filter(v => v.o >= 0 && v.o !== u.o && !isB(v) && dist(u.pos, v.pos) <= 3);
/* Kingsfall reaps only what stands next to the Lord, never a building */
const reapable = u => G.U.filter(v => foe(u, v) && !isB(v) && dist(u.pos, v.pos) === 1);
/* after a kill: every enemy warrior or Lord within 3 tiles, nearest first, weakest first */
const hunt = u => G.U.filter(v => foe(u, v) && !isB(v) && !(v.wing > 0) && dist(u.pos, v.pos) <= 3).sort((a, b) => dist(u.pos, a.pos) - dist(u.pos, b.pos) || a.hp - b.hp);
/* Brood Fall: every enemy player's warrior, never a Lord, a building, Seraphine or a flier */
const broodable = u => G.U.filter(v => v.o >= 0 && v.o !== u.o && !isB(v) && v.k !== 'lord' && !isLev(v) && !(v.wing > 0));
const soakable = u => G.U.filter(v => v.o >= 0 && v.o !== u.o && !isB(v));
/* Cross of Ruin: on a turn whose roll is a single bare 6, the human Lord's ultimate cuts an X across the whole isle. every warrior on its two diagonal lines dies outright, a Lord loses a tenth of its life */
const natSix = () => (G.dice || []).length === 1 && G.dice[0] === 6;
const crossArms = u => { const [q, r] = cube(u.pos); return [[0, 1], [0, -1], [-1, 1], [1, -1]].map(([a, b]) => { const out = []; for (let i = 1; i < 99; i++) { const Q = q + a * i, Rr = r + b * i; if (Rr < 0 || Rr >= H) break; const c = Q + ((Rr - (Rr & 1)) >> 1); if (c < 0 || c >= W) break; out.push(K(c, Rr)) } return out }) };
const crossTiles = u => crossArms(u).flat();
const crossHits = u => { const T = new Set(crossTiles(u)); return G.U.filter(v => T.has(v.pos) && foe(u, v) && !isB(v) && !isLev(v)) };
function ultSpots(u) {
  if (!ultReady(u)) return []; const k = SKIN[u.rc];
  if (k === 'hlord') return natSix() ? [...new Set([u.pos, ...reapable(u).map(v => v.pos), ...crossHits(u).map(v => v.pos)])] : reapable(u).map(v => v.pos);
  if (k === 'dlord') return G.U.filter(v => v.o !== u.o && !isLev(v) && !isB(v) && dist(u.pos, v.pos) <= 3).map(v => v.pos);
  if (k === 'mlord') return G.t.map((x, i) => i).filter(i => G.t[i] === LAND && !at(i));
  if (k === 'zlord') return [u.pos];
  if (k === 'flord') return soakable(u).map(v => v.pos);
  if (k === 'alord') return broodable(u).map(v => v.pos);
  if (k === 'ylord') return [u.pos];
  return G.U.filter(v => foe(u, v)).map(v => v.pos);
}
/* Damnation stacks: the demon Lord grows, and drinks half the life of each kill */
const feast = (u, v) => { if (!(u.dst >= 1) || !G.U.includes(u)) return; const h = Math.min(Math.round(v.mx * .5), u.mx - u.hp); if (h > 0) { u.hp += h; ev('heal', { u: u.id, d: h }) } };
const corners = () => { const L = G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k)), cs = [K(0, 0), K(W - 1, 0), K(0, H - 1), K(W - 1, H - 1)]; return cs.map(c => L.sort((a, b) => dist(a, c) - dist(b, c)).find(k => !at(k))).filter(k => k !== undefined) };
function hellRise(u) { G.hell = { o: u.o }; const pts = []; for (const k of corners()) { if (at(k)) continue; const s = add('b_skull', u.o, k); s.at = 99; pts.push(k); ev('spawn', { u: s.id }) } ev('fx', { k: 'hell', pts }); ev('big', { s: 'Hell rises', d: 'Four horned skulls stand at the corners of the isle. Demons within 10 tiles of one strike twice as hard and take half the damage, until the skulls are broken' }); say(`${G.P[u.o].n} raised Hell`) }
function ult(u, k) {
  if (!ultSpots(u).includes(k)) return false; const id = SKIN[u.rc], me = u.o, U = ULT[id];
  u.at = (u.at || 0) + 1; u.mv = 99; G.ults = (G.ults || 0) + 1; say(`${name(u)} unleashed ${U.n}`);
  let hits = [], line = null;
  if (id === 'hlord' && natSix()) { const tiles = crossTiles(u), hs = crossHits(u); ev('ult', { u: u.id, k: id, from: u.pos, to: k, line: null, hits: hs.map(x => [x.id, x.pos]), cross: 1 }); ev('fx', { k: 'cross', u: u.id, from: u.pos, tiles, ends: crossArms(u).map(a => a[a.length - 1]).filter(k => k !== undefined), hits: hs.map(x => x.pos) });
    for (const v of hs) { if (G.over !== null || !G.U.includes(v)) continue; if (v.k === 'lord') hurt(v, Math.ceil(v.mx / 10) + armor(v), me, 0, 1); else hurt(v, TOP_HIT, me, 0, 'doom', 'Cut down') }
    ev('stun', { u: u.id, s: 'Cross of Ruin' }); return true }
  if (id === 'hlord') hits = [at(k)];
  else if (id === 'dlord') hits = [at(k)];
  else if (id === 'alord') hits = broodable(u);
  else if (id === 'zlord') hits = [];
  else if (id === 'flord') hits = soakable(u);
  else hits = gang(u);
  const fall = id === 'mlord' ? G.U.filter(v => foe(u, v) && !isB(v) && dist(v.pos, k) <= 2).map(v => [v.id, v.pos]) : null;
  ev('ult', { u: u.id, k: id, from: u.pos, to: k, line, hits: hits.map(x => [x.id, x.pos]), fall });
  /* each kill earns another swing at whatever still stands next to the Lord */
  /* each kill and the Lord leaps on at the next enemy within 3 tiles, by itself, and a kill gives the ultimate back */
  /* a wave that kills hands the ultimate straight back, and the next wave fires by itself at whoever is now beside the Lord, each with its own quick cutscene */
  if (id === 'hlord') { let v = at(k), kills = 0, wave = 0; while (v && wave < 8 && G.over === null && G.U.includes(u)) { let n = 0, from = u.pos; kills = 0;
      if (wave) { G.ults = (G.ults || 0) + 1; ev('ult', { u: u.id, k: id, from: u.pos, to: v.pos, line: null, hits: [[v.id, v.pos]], again: wave + 1 }) }
      while (v && n < 12 && G.over === null && G.U.includes(u)) { n++; ev('fx', { k: 'reap', u: u.id, from, to: v.pos, n }); hurt(v, (3 * best(u, 1).d + .15 * Math.max(0, v.hp)) * (u.x2 ? 2 : 1) * weak(u), me, 0, 1); if (G.U.includes(v)) break; kills++;
        /* the Lord steps into the tile of what it just killed */ if (G.U.includes(u) && G.t[v.pos] === LAND && !at(v.pos)) { const f = u.pos; u.pos = v.pos; ev('fx', { k: 'leap', u: u.id, from: f, to: u.pos }) }
        v = null; for (const c of hunt(u)) { if (dist(c.pos, u.pos) === 1) { v = c; break } const to = NB[c.pos].filter(t => G.t[t] === LAND && !at(t)).sort((a, b) => dist(a, u.pos) - dist(b, u.pos))[0]; if (to !== undefined) { from = u.pos; u.pos = to; v = c; ev('fx', { k: 'leap', u: u.id, from, to }); break } } from = u.pos }
      ev('fx', { k: 'reapend', u: u.id }); if (!kills || G.over !== null) break; G.ults = Math.max(0, (G.ults || 0) - 1); wave++; v = reapable(u).sort((a, b) => a.hp - b.hp)[0] }
    if (kills && G.over === null) ev('stun', { u: u.id, s: 'Kingsfall again' }); return true }
  if (id === 'alord') { for (const v of hits) { if (G.over !== null || !G.U.includes(v)) continue; v.egg = { by: me, t: 3 }; ev('egg', { u: v.id }); hurt(v, 3 * S * (u.x2 ? 2 : 1) * weak(u), me, 1) } return true }
  if (id === 'ylord') { u.wing = 3; ev('ward', { u: u.id }); ev('stun', { u: u.id, s: 'Fae Flight' }); return true }
  if (id === 'zlord') { G.prime = { o: me, t: 3 }; u.pst = (u.pst || 0) + 1; ev('fx', { k: 'prime', u: u.id, on: 1 }); ev('stun', { u: u.id, s: `Primeval Age ×${u.pst}` });
    ev('big', { s: 'The age of dinosaurs', d: `For 3 turns ${G.P[me].n}'s units strike twice as hard and take half the damage` }); say(`${G.P[me].n} called back the age of dinosaurs`);
    if (u.pst >= 3) { u.pst = 0; const all = G.U.filter(v => !isB(v) && !isLev(v)), hit = all.filter(() => Math.random() < .5); ev('fx', { k: 'meteor', pts: hit.map(v => v.pos), miss: G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k) && Math.random() < .04) });
      ev('big', { s: 'Meteors fall', d: 'Half of every unit on the isle is struck. Enemies lose half their life, your own a quarter' });
      for (const v of hit) { if (G.over !== null || !G.U.includes(v)) continue; const f = v.o === me ? .25 : .5; hurt(v, Math.max(LOW, Math.ceil(Math.max(0, v.hp) * f)) + armor(v), me, 0, 'fall', 'Meteor') } }
    return true }
  if (id === 'flord') { G.rain = { o: me, t: 3 }; ev('rain', { on: 1 }); for (const v of hits) { if (G.over !== null || !G.U.includes(v)) continue; const n = Math.min(3, (v.soak?.n || 0) + 1); v.soak = { n, by: me }; ev('venom', { u: v.id, s: `Soaked ×${n}` });
      if (n >= 3) { delete v.soak; G.rain.flood = 1; ev('boom', { k: v.pos, from: v.pos, par: 1 }); ev('stun', { u: v.id, s: 'Flooded' }); hurt(v, 12.5 * S, me, 1) } } return true }
  if (id === 'mlord') { const spots = [k, ...NB[k], ...NB[k].flatMap(i => NB[i])].filter((i, n, a) => a.indexOf(i) === n && G.t[i] === LAND && !at(i)); for (const a of hits.sort((a, b) => (b === u) - (a === u))) { const to = spots.shift(); if (to === undefined) break; a.pos = to; ev('warp', { u: a.id, k: to }) }
    ev('fx', { k: 'starfall', at: k, pts: fall.map(f => f[1]) });
    for (const [vid] of fall) { const v = G.U.find(x => x.id === vid); if (!v || G.over !== null) continue; hurt(v, 20 * S * (u.x2 ? 2 : 1) * weak(u), me, 1); if (G.U.includes(v) && !isLev(v) && !(v.wing > 0)) { v.st = 1; v.at = 99; ev('stun', { u: v.id, s: 'Stunned' }) } } return true }
  for (const v of hits) { if (G.over !== null || !G.U.includes(v)) continue;
    if (id === 'dlord') { if (v.k === 'lord') hurt(v, Math.ceil(v.hp / 4) + armor(v), me, 0, 1); else { hurt(v, TOP_HIT, me, 0, 'doom'); if (!G.U.includes(v) && G.U.includes(u)) { u.dst = (u.dst || 0) + 1; ev('stun', { u: u.id, s: `Damned ×${u.dst}` }); feast(u, v); if (u.dst === 5) hellRise(u) } } }
    else hurt(v, 3 * S * (u.x2 ? 2 : 1) * weak(u), me, 1) }
  return true;
}
const nearFree = l => { const a = NB[l.pos], b = a.flatMap(k => NB[k]); return [...a, ...b].find(k => G.t[k] === LAND && !at(k)) };
const camp = () => built(G.turn, 'b_barr').find(c => nearFree(c) !== undefined);
const buildSpots = () => { const c = built(G.turn, 'b_core')[0]; return c ? G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k) && !G.chest.includes(k) && dist(k, c.pos) <= 3) : [] };
function why(k) {
  const p = cur(), l = lordOf(G.turn), x = KIND[k] || GOODS[k]; if (x.neu || k === 'lord' || k === 'b_core') return 'Not for sale'; if (x.rc && x.rc !== p.rc) return 'Not of your race';
  fill(); if (x.tower && (p.towers || 0) >= TOWERS_GAME) return `Only ${TOWERS_GAME} towers a game`; if (k === 'die' && !sand() && (p.dice || 0) + (p.inv.die || 0) >= DICE_GAME) return `Only ${DICE_GAME} Cursed Dice a game`;
  if (p.g < x.p) return 'Not enough gold'; if (p.f < (x.f || 0)) return 'Not enough food'; if (p.e < (x.e || 0)) return 'Not enough energy';
  if (x.b) { if (built(G.turn, k).length >= x.max) return 'Already built'; if (!buildSpots().length) return 'No room near your Nexus' }
  else if (KIND[k]) { if (!built(G.turn, 'b_barr').length) return 'Build a War Camp first'; if (!camp()) return 'No free floor beside your War Camp' }
  return '';
}
function buy(k, pos) {
  if (why(k)) return false; const p = cur(), l = lordOf(G.turn), x = KIND[k] || GOODS[k]; if (x.b && !buildSpots().includes(pos)) return false;
  p.g -= x.p; p.f -= x.f || 0; p.e -= x.e || 0;
  if (x.b) { const u = add(k, G.turn, pos); u.at = 99; ev('spawn', { u: u.id }); if (x.tower) p.towers = (p.towers || 0) + 1 }
  else if (KIND[k]) { const u = add(k, G.turn, nearFree(camp())); u.mv = 99; u.at = 99; ev('spawn', { u: u.id }) }
  else p.inv[k] += x.inv;
  say(`${p.n} ${x.b ? 'built' : 'bought'} ${x.n}`); return true;
}
function drink() { const p = cur(), l = lordOf(G.turn); if (!p.inv.potion || l.hp >= l.mx) return false; p.inv.potion--; const h = Math.min(20 * S, l.mx - l.hp); l.hp += h; ev('heal', { u: l.id, d: h }); return true }
const bombSpots = () => { const l = lordOf(G.turn); return cur().inv.bomb && G.U.includes(l) && (l.at || 0) < HITS && !peace() && G.roll ? G.t.map((x, k) => k).filter(k => k !== l.pos && G.t[k] !== VOID && dist(k, l.pos) <= 3) : [] };
/* a flooded unit is burned and washed to the nearest dry floor */
function splash(u) {
  if (!G.U.includes(u) || G.t[u.pos] !== SEA || isLev(u) || swim(u)) return; const a = u.pos, b = G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k)).sort((p, q) => dist(p, a) - dist(q, a))[0];
  hurt(u, 3 * S + armor(u), -1); if (G.U.includes(u) && b !== undefined) { ev('move', { u: u.id, path: [a, b] }); u.pos = b }
}
function bomb(k) {
  if (!bombSpots().includes(k)) return false; const l = lordOf(G.turn), me = G.turn; cur().inv.bomb--; l.at = (l.at || 0) + 1; l.mv = 99; const A = [k, ...NB[k]]; ev('boom', { k, from: l.pos });
  for (const u of G.U.filter(u => A.includes(u.pos) && !isLev(u) && u.k !== 'lord')) if (G.over === null && G.U.includes(u)) hurt(u, BOMB * S, me); return true;
}
/* she walks up to BOSS_WALK tiles: toward the nearest warrior she can smell, otherwise wherever she likes */
function bossWalk(L) {
  const free = k => G.t[k] === LAND && !at(k), D = new Map([[L.pos, null]]); let q = [L.pos], goal = null;
  const prey = new Set(G.U.filter(u => u.o >= 0 && !isFly(u)).map(u => u.pos));
  for (let d = 0; q.length && d < 14 && goal === null; d++) { const n = []; for (const k of q) { for (const m of NB[k]) { if (D.has(m)) continue; if (prey.has(m)) { goal = k; break } if (!free(m)) continue; D.set(m, k); n.push(m) } if (goal !== null) break } q = n }
  let path = [];
  if (goal !== null) { for (let x = goal; x !== null; x = D.get(x)) path.unshift(x); path = path.slice(0, BOSS_WALK + 1) }
  else { path = [L.pos]; for (let i = 0; i < BOSS_WALK; i++) { const o = NB[path[path.length - 1]].filter(m => free(m) && !path.includes(m)); if (!o.length) break; path.push(o[R(o.length)]) } }
  if (path.length > 1) { ev('move', { u: L.id, path }); L.pos = path[path.length - 1] }
}
function seaPhase() {
  ev('sea', { r: G.round }); creepPhase(); if (G.over !== null) return; let L = G.U.find(isLev);
  if (!L && G.round === WAKE) {
    const o = at(MID); if (o) { const k = G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k) && k !== MID).sort((a, b) => dist(a, MID) - dist(b, MID))[0]; if (o.load) o.load.pos = k; ev('move', { u: o.id, path: [MID, k] }); o.pos = k }
    const n = G.P.length; L = { id: G.id++, o: -1, k: 'lev', hp: (60 + 20 * n) * S, mx: (60 + 20 * n) * S, pos: MID }; G.U.push(L); ev('spawn', { u: L.id });
    ev('big', { s: 'Seraphine rises', d: 'The middle no longer pays. The angel roams the hall and burns whoever is near her. Slay her for 1,000 gold and double damage' }) }
  else if (L && awake()) {
    L.hp = Math.min(L.mx, L.hp + 3 * S); bossWalk(L);
    const prey = G.U.filter(u => u.o >= 0 && !isFly(u) && dist(u.pos, L.pos) <= 2);
    if (prey.length) { const v = prey.sort((a, b) => dist(a.pos, L.pos) - dist(b.pos, L.pos))[0]; ev('atk', { u: L.id, v: v.id, from: L.pos, to: v.pos }); prey.forEach(u => { if (G.over === null && G.U.includes(u)) hurt(u, (6 + Math.random() * 2) * S, -1) }) }
  }
  if (G.round === CURSE) ev('big', { s: 'The Curse awakens', d: 'Every Lord and Nexus bleeds each round, and it only gets worse' });
  if (G.round >= CURSE) { const n = (G.round - CURSE) * 4 + 4;
    for (const r of G.U.filter(u => u.load?.k === 'lord')) { const k = nearFree(r); if (k !== undefined) { const u = r.load; delete r.load; u.pos = k; G.U.push(u); ev('spawn', { u: u.id }) } }
    for (const l of G.U.filter(u => u.k === 'lord' || u.k === 'b_core').sort((a, b) => a.hp - b.hp)) if (G.over === null && G.U.includes(l)) hurt(l, n * S + armor(l), -1) }
  spawnCreeps();
  const free = G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k) && !G.chest.includes(k)); for (let i = 0; i < 3 && free.length && G.chest.length < 10; i++) { const k = free.splice(R(free.length), 1)[0]; G.chest.push(k); ev('tile', { k }) }
}
const walk = (from, fly) => { const D = new Map([[from, 0]]); let q = [from]; for (let d = 1; q.length; d++) { const n = []; for (const k of q) for (const m of NB[k]) if (!D.has(m) && (G.t[m] === LAND || (fly && G.t[m] === SEA))) { D.set(m, d); n.push(m) } q = n } return D };
function botStep() {
  const me = G.turn, p = cur(), l = lordOf(me), core = built(me, 'b_core')[0]; if (!l || !core) return false;
  if (!G.roll) return roll(); if (G.round > 1 && !moreWhy() && !army(me).some(u => u.mv && u.mv < 90) && (G.roll < 4 || G.roll % 6 >= 3)) return reroll();
  if (l.hp <= l.mx - 22 * S && drink()) return true;
  const foes = G.U.filter(u => u.o >= 0 && u.o !== me), lev = G.U.find(isLev);
  p.w = p.w && p.wr === G.round ? p.w : (p.wr = G.round, 1);
  if (p.w < 10) {
    p.w++; const sig = Object.keys(KIND).find(k => KIND[k].sig && KIND[k].rc === p.rc), spot = () => buildSpots().sort((a, b) => dist(a, core.pos) - dist(b, core.pos) + Math.random() - .5)[0], put = k => !why(k) && buy(k, spot());
    if (!built(me, 'b_barr').length && put('b_barr')) return true;
    if (!built(me, 'b_farm').length && army(me).length > 2 && put('b_farm')) return true;
    if (!built(me, 'b_power').length && G.round > 2 && army(me).length > 3 && put('b_power')) return true;
    const tw = Object.keys(KIND).find(k => KIND[k].tower && KIND[k].rc === p.rc);
    if (G.round > 2 && built(me, tw).length < (G.round > 7 ? 2 : 1) && army(me).length > 2 && put(tw)) return true;
    if (G.round > 3 && army(me).length > 3 && put(sig)) return true;
    const saving = !built(me, sig).length && built(me, 'b_power').length && G.round > 4 && army(me).length > 4;
    const U1 = Object.keys(KIND).filter(k => !KIND[k].b && KIND[k].rc === p.rc && !why(k) && !(k === 'm_jung' && built(me, k).length)); if (U1.length && !saving && buy(U1[R(U1.length)])) return true;
    if (!p.inv.potion && l.hp < l.mx / 2 && buy('potion')) return true;
    if (p.inv.die < 2 && (p.dice || 0) < DICE_GAME && p.g > 700 && buy('die')) return true;
    if (!p.inv.bomb && G.round > 5 && p.g > 900 && buy('bomb')) return true;
  }
  const spire = built(me, 'b_spire')[0];
  if (spire && spireReady(spire)) { const t = foes.map(f => [worth(spireArea(f.pos), me) - f.hp / f.mx, f]).sort((a, b) => b[0] - a[0])[0]; if (t) return shoot(spire, t[1].pos) }
  const rank = v => v.hp - (v.k === 'b_core' ? 20 * S : v.k === 'lord' ? 16 * S : isLev(v) ? 30 * S : isB(v) ? -4 * S : 0);
  if (ultReady(l)) {
    if (p.inv.bomb) { const B = bombSpots(), val = k => { let v = 0; for (const u of G.U) if ((u.pos === k || NB[k].includes(u.pos)) && !isLev(u) && u.k !== 'lord') v += (u.o === me ? -2 : u.o < 0 ? .3 : 1) * ((KIND[u.k]?.p || 200) + (u.hp <= BOMB * S ? 300 : 0)); return v }, bk = B.sort((a, b) => val(b) - val(a))[0]; if (bk !== undefined && val(bk) >= 600 && bomb(bk)) return true }
    const S1 = ultSpots(l); if (S1.length) {
      if (p.rc === 'fairy') { if (!(l.wing > 0) && (l.hp < l.mx * .7 || foes.some(f => !isB(f) && dist(f.pos, l.pos) <= 4))) return ult(l, S1[0]) }
      else if (p.rc === 'fish' || p.rc === 'dino') return ult(l, S1[0]);
      else if (p.rc === 'demon') return ult(l, S1.sort((a, b) => { const A = at(a), B = at(b), w = x => x.k === 'lord' ? (x.hp > 6 * S ? 9e9 : 0) : KIND[x.k].p * 10 + x.hp; return w(B) - w(A) })[0]);
      else if (p.rc !== 'mage') return ult(l, p.rc === 'human' ? S1.sort((a, b) => at(a).hp - at(b).hp)[0] : S1[0]);
      if (p.rc === 'mage') { const goal = foes.filter(f => f.k === 'b_core').sort((a, b) => a.hp - b.hp)[0], D = x => dist(x, goal.pos);
      const hot = foes.filter(f => !isB(f) && !isLev(f)), score = k => hot.filter(f => dist(f.pos, k) <= 2).length * 2 + hot.filter(f => f.k === 'lord' && dist(f.pos, k) <= 2).length * 3 - (dist(k, l.pos) > 0 ? 0 : 1), best = S1.filter(k => hot.some(f => dist(f.pos, k) <= 2) && !G.U.some(v => isLev(v) && awake() && dist(v.pos, k) <= 3)).sort((a, b) => score(b) - score(a))[0];
      if (best !== undefined && score(best) >= 4) return ult(l, best);
      if (gang(l).length >= 4 && D(l.pos) > 5 && G.round > 4) return ult(l, S1.sort((a, b) => Math.abs(D(a) - 2) - Math.abs(D(b) - 2))[0]); }
    }
  }
  for (const u of army(me).sort((a, b) => (a.k === 'lord') - (b.k === 'lord'))) {
    const T = targets(u).sort((a, b) => rank(a) - rank(b));
    if (T.length) { attack(u, T[0]); return true }
    if (u.mv) continue; const go = canGo(u), rng = Math.max(1, ...weapons(u).map(w => w.r)), lord = u.k === 'lord', raid = foes.filter(f => !isB(f) && dist(f.pos, core.pos) <= 5);
    const goal = lord ? raid : foes.filter(f => f.k === 'b_core' || f.k === 'lord' || !isB(f));
    const all = lev && awake() && army(me).length > 4 && !lord ? [...goal, lev] : goal;
    const hold = lord && !raid.length && G.round < WAKE, farm = !lord && G.round < WAKE + 2 ? G.U.filter(isCreep) : [];
    const FD = (hold ? [{ pos: MID, k: 'zone' }] : all.length ? [...all, ...farm] : lord ? [core] : foes).map(f => [f, walk(f.pos, swim(u))]);
    const score = k => {
      let s = 0; const dn = Math.min(...FD.map(([f, D]) => (D.get(k) ?? 40) - (f.k === 'b_core' ? 1.5 : 0)));
      if (!u.at && !peace() && foes.some(f => dist(k, f.pos) <= rng)) s += lord ? 6 : 12; s -= hold ? Math.max(0, dn - ZONE_R + 1) * 1.2 : lord && !raid.length ? Math.abs(dn - 2) * .7 : dn; if (rng > 1 && dn < 2) s -= 2;
      if (KIND[u.k].heal || KIND[u.k].ward || KIND[u.k].might || KIND[u.k].sight) s += .6 * Math.min(3, army(me).filter(a => a !== u && dist(a.pos, k) <= 2).length);
      if (G.chest.includes(k)) s += 5; if (hold && inZone(k)) s += 4; if (lev && awake() && !isFly(u) && dist(k, lev.pos) <= 2 + BOSS_WALK) s -= lord ? 7 : 1; return s + Math.random() * .5
    };
    const b = go.map(k => [score(k), k]).sort((a, b) => b[0] - a[0])[0]; if (b && b[0] > score(u.pos) + .3) { move(u, b[1]); return true } u.mv = 99;
  }
  return false;
}
if (typeof module !== 'undefined') module.exports = { primeAt, natSix, crossTiles, crossHits, walled, hurt, sand, fill, HITS, diceLeft, buy, why, autoFight, roll, ULT, RACE, get G() { return G }, clr() { EV = [] }, newGame, endTurn, botStep, KIND, GOODS, HOME, pickUp, setDown, canRide, add, attack, ult, ultSpots, move, lordOf, get EV() { return EV }, RACE, SKIN, swings, ultLeft, reroll, bombSpots, bomb, MID, W, H, isCreep, inZone, zonePay, netWorth, income };
