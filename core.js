/* every life and damage figure below is written small and scaled by S. damage is kept between LOW and TOP_HIT */
const S = 400, LOW = 100, TOP_HIT = 99999, CRIT = 2.5, fmt = n => Math.round(n).toLocaleString('en-US');
const W = 30, H = 27, SX = W / 18, SZ = H / 15, SEA = 0, LAND = 1, WALL = 2, VOID = 3; /* SEA is blood, VOID is outside the chamber */
const RACE = {
  human: { n: 'Humans', one: 'Human', t: 'Knights of the old kingdom', pas: 'Supply Lines', pt: '10 more food every turn' },
  demon: { n: 'Demons', one: 'Demon', t: 'Shields, poison and raw power', pas: 'Blood Pact', pt: 'Every kill heals your Lord 1,200, more in mid and late game' },
  beast: { n: 'Aliens', one: 'Alien', t: 'Strange minds from beyond the stars', pas: 'Regrowth', pt: 'Every unit heals 800 at the start of your turn, more in mid and late game' },
  mage: { n: 'Mages', one: 'Mage', t: 'Spells that reach across the hall', pas: 'Arcane Font', pt: '10 more energy every turn' },
  dino: { n: 'Dinosaurs', one: 'Dinosaur', t: 'Ancient beasts with hides like stone', pas: 'Thick Hide', pt: 'Every warrior takes 200 less damage from each hit' },
  fish: { n: 'Leviathans', one: 'Leviathan', t: 'Beasts of the ancient seas, from the age of dinosaurs', pas: 'Riptide', pt: 'Every unit walks 1 more tile and swims through blood' },
  fairy: { n: 'Fairies', one: 'Fairy', t: 'Quick wings and old forest magic', pas: 'Fae Grace', pt: 'Every warrior dodges 25% of hits' },
  /* === RACE: puppet === */ puppet: { n: 'Threadbound', one: 'Marionette', t: 'Porcelain dolls on crimson threads of fate', pas: 'Loaded Fate', pt: 'Your first die each turn shows at least 3. On a total roll of 6 or more your units hit 600 harder, more in mid and late game' }, /* === END RACE: puppet === */
};
/* role: sup, mid, carry, tank, jung */
const KIND = {
  lord: { n: 'Lord', hp: 100, d: 10, r: 1, cr: 0.2, arm: 2 },
  b_core: { n: 'Nexus', b: 1, guard: 1, p: 0, hp: 120, d: 7.5, r: 3, fx: 'arcane', t: 'If it falls, your fountain runs dry and you can build no more, but you fight on until your Lord dies. Hits 3,000 the moment an enemy walks within 3 tiles, then 3,000 every round. Grows stronger in mid and late game', t2: 'Nearest enemy, flying ones too. True damage. Last Stand below 40% life. Fountain: your units on the 6 tiles around it heal 800 every turn (1,000 mid game, 1,400 late), and nothing can be built there' },
  b_barr: { n: 'War Camp', b: 1, p: 150, max: 2, hp: 60, d: 0, t: 'Training ground. Recruits appear beside it' },
  b_farm: { n: 'Granary', b: 1, p: 150, max: 3, hp: 45, d: 0, t: '30 more food every turn' },
  b_power: { n: 'Soul Furnace', b: 1, p: 150, max: 3, hp: 45, d: 0, t: '15 more energy every turn' },
  b_dragon: { n: 'Dragon Keep', b: 1, sig: 1, rc: 'human', p: 500, f: 40, e: 60, max: 1, hp: 80, d: 0, t: 'Roll 5 or 6 and the dragon burns a line of 5 tiles for 5,000. Costs 20 energy' },
  b_dark: { n: 'Throne of Night', b: 1, sig: 1, rc: 'demon', p: 500, f: 40, e: 60, max: 1, hp: 80, d: 0, t: 'Enemies in the 15 tiles around it deal 30% less damage' },
  b_den: { n: 'Brood Hive', b: 1, sig: 1, rc: 'beast', p: 500, f: 40, e: 60, max: 1, hp: 80, d: 0, t: 'Every roll hatches that many Skitterlings, up to 6 alive' },
  b_spire: { n: 'Star Spire', b: 1, sig: 1, rc: 'mage', p: 500, f: 40, e: 60, max: 1, hp: 80, d: 0, t: 'Strikes any 3 tiles on the map for 2,000. Costs 20 energy and rests one round' },

  b_tw_h: { n: 'Archer Tower', b: 1, tower: 1, rc: 'human', p: 250, max: 2, hp: 60, d: 4.5, r: 3, fx: 'arrow', t: 'Hits 1,800 the moment an enemy walks within 3 tiles, then 1,800 every round. Grows stronger in mid and late game', t2: 'Nearest enemy. True damage. Cannot hit flying units. Last Stand below 40% life' },
  b_tw_d: { n: 'Hellfire Tower', b: 1, tower: 1, rc: 'demon', p: 250, max: 2, hp: 70, d: 4.5, r: 3, fx: 'fire', t: 'Hits 1,800 the moment an enemy walks within 3 tiles, then 1,800 every round. Grows stronger in mid and late game', t2: 'Nearest enemy. True damage. Cannot hit flying units. Last Stand below 40% life' },
  b_tw_a: { n: 'Plasma Turret', b: 1, tower: 1, rc: 'beast', p: 250, max: 2, hp: 60, d: 4.5, r: 3, fx: 'gun', t: 'Hits 1,800 the moment an enemy walks within 3 tiles, then 1,800 every round. Grows stronger in mid and late game', t2: 'Nearest enemy. True damage. Cannot hit flying units. Last Stand below 40% life' },
  b_nest: { n: 'Primal Nest', b: 1, sig: 1, rc: 'dino', p: 500, f: 40, e: 60, max: 1, hp: 80, d: 0, might: 4, t: 'Your warriors within 4 tiles of it strike 30% harder' },
  b_reef: { n: 'Fossil Reef', b: 1, sig: 1, rc: 'fish', p: 500, f: 40, e: 60, max: 1, hp: 80, d: 0, wave: 4, t: 'At the start of your turn a wave hits every enemy within 4 tiles for 1,600' },
  b_well: { n: 'Moon Well', b: 1, sig: 1, rc: 'fairy', p: 500, f: 40, e: 60, max: 1, hp: 80, d: 0, well: 3, t: 'At the start of your turn your Lord heals 4,000 and warriors within 3 tiles heal 1,600' },
  b_tw_z: { n: 'Bone Tower', b: 1, tower: 1, rc: 'dino', p: 250, max: 2, hp: 75, d: 4.5, r: 3, fx: 'scream', t: 'Hits 1,800 the moment an enemy walks within 3 tiles, then 1,800 every round. Grows stronger in mid and late game', t2: 'Nearest enemy. True damage. Cannot hit flying units. Last Stand below 40% life' },
  b_tw_f: { n: 'Ammonite Spire', b: 1, tower: 1, rc: 'fish', p: 250, max: 2, hp: 60, d: 4.5, r: 3, fx: 'arcane', t: 'Hits 1,800 the moment an enemy walks within 3 tiles, then 1,800 every round. Grows stronger in mid and late game', t2: 'Nearest enemy. True damage. Cannot hit flying units. Last Stand below 40% life' },
  b_tw_y: { n: 'Thorn Tower', b: 1, tower: 1, rc: 'fairy', p: 250, max: 2, hp: 55, d: 4.5, r: 3, fx: 'arrow', t: 'Hits 1,800 the moment an enemy walks within 3 tiles, then 1,800 every round. Grows stronger in mid and late game', t2: 'Nearest enemy. True damage. Cannot hit flying units. Last Stand below 40% life' },
  b_tw_m: { n: 'Arcane Tower', b: 1, tower: 1, rc: 'mage', p: 250, max: 2, hp: 55, d: 4.5, r: 3, fx: 'arcane', t: 'Hits 1,800 the moment an enemy walks within 3 tiles, then 1,800 every round. Grows stronger in mid and late game', t2: 'Nearest enemy. True damage. Cannot hit flying units. Last Stand below 40% life' },

  h_sup: { n: 'Field Priest', role: 'Support', rc: 'human', p: 100, f: 10, hp: 16, d: 3, r: 1, heal: 2, t: 'Heals allies within 2 tiles for 2,400 at the start of your turn, more in mid and late game' },
  h_mid: { n: 'War Chaplain', role: 'Mid', rc: 'human', p: 220, f: 22, hp: 18, d: 5, r: 3, fx: 'arcane', might: 2, t: 'Allies within 2 tiles deal 30% more damage' },
  h_carry: { n: 'Longbowman', role: 'Carry', rc: 'human', p: 450, f: 45, hp: 13, d: 10, r: 6, cr: 0.2, fx: 'arrow', t: 'The longest reach in the game. 6 tiles' },
  h_tank: { n: 'Shield Champion', role: 'Tank', rc: 'human', p: 320, f: 32, hp: 62, d: 7, r: 1, arm: 1, t: 'A giant in plate. Every hit on him deals 400 less' },
  h_jung: { n: 'Scout Rider', role: 'Jungle', rc: 'human', p: 100, f: 10, hp: 8, d: 3, r: 1, spd: 2, ride: 1, t: 'Walks twice the roll. Can carry one ally, but not the Champion' },

  d_sup: { n: 'Ward Witch', role: 'Support', rc: 'demon', p: 200, f: 20, hp: 16, d: 3, r: 2, fx: 'fire', ward: 2, t: 'Allies within 2 tiles get a 3,200 shield at the start of your turn, more in mid and late game' },
  d_mid: { n: 'Plague Bloat', role: 'Mid', rc: 'demon', p: 280, f: 28, hp: 20, d: 3, r: 3, fx: 'scream', venom: 2, t: 'Poisons what it hits. 800 damage a turn for 3 turns' },
  d_carry: { n: 'Spear Fiend', role: 'Carry', rc: 'demon', p: 250, f: 25, hp: 14, d: 7, r: 3, cr: 0.2, fx: 'axe', t: 'Hurls spears 3 tiles' },
  d_tank: { n: 'Pit Colossus', role: 'Tank', rc: 'demon', p: 500, f: 50, hp: 90, d: 14, r: 1, t: 'The most life and the hardest blow of any warrior. Melee only' },
  d_jung: { n: 'Hellhound', role: 'Jungle', rc: 'demon', p: 100, f: 10, hp: 8, d: 4, r: 1, spd: 2, cr: 0.2, t: 'Runs twice the roll' },

  a_sup: { n: 'Signal Queen', role: 'Support', rc: 'beast', p: 400, f: 40, hp: 18, d: 3, r: 2, fx: 'scream', sight: 3, t: 'Allies within 3 tiles reach 1 tile further' },
  a_mid: { n: 'Saucer', role: 'Mid', rc: 'beast', p: 300, f: 30, hp: 16, d: 7, r: 3, fly: 1, fx: 'arcane', t: 'Flies over blood and casts from 3 tiles' },
  a_carry: { n: 'Ray Trooper', role: 'Carry', rc: 'beast', p: 400, f: 40, hp: 12, d: 7, r: 4, cr: 0.15, fx: 'gun', t: 'Fires a ray gun 4 tiles' },
  a_tank: { n: 'Carapace Brute', role: 'Tank', rc: 'beast', p: 320, f: 32, hp: 60, d: 4, r: 1, t: 'A mountain of life with soft fists' },
  a_jung: { n: 'Skitterling', role: 'Jungle', rc: 'beast', p: 100, f: 10, hp: 8, d: 4, r: 1, spd: 2, t: 'Runs twice the roll' },

  m_sup: { n: 'Battle Sage', role: 'Support', rc: 'mage', p: 250, f: 25, hp: 20, d: 8, r: 1, heal: 1, sight: 1, t: 'Hits hard. Allies beside him heal 2,400 each turn and reach 1 tile further, more in mid and late game' },
  m_mid: { n: 'Archmage', role: 'Mid', rc: 'mage', p: 450, f: 45, hp: 16, d: 8, r: 4, fx: 'fire', splash: 1, t: 'The blast also burns every enemy beside the target' },
  m_carry: { n: 'Apprentice', role: 'Carry', rc: 'mage', p: 180, f: 18, hp: 11, d: 7, r: 3, cr: 0.2, fx: 'arcane', t: 'One sharp bolt at a time, 3 tiles' },
  m_tank: { n: 'Rune Golem', role: 'Tank', rc: 'mage', p: 300, f: 30, hp: 44, d: 6, r: 1, t: 'A walking wall' },
  z_sup: { n: 'Nest Keeper', role: 'Support', rc: 'dino', p: 180, f: 18, hp: 22, d: 3, r: 1, heal: 1, might: 1, t: 'Allies beside her heal 2,400 each turn and strike 30% harder, more in mid and late game' },
  z_mid: { n: 'Pteranodon', role: 'Mid', rc: 'dino', p: 280, f: 28, hp: 14, d: 6, r: 2, fly: 1, spd: 2, fx: 'scream', t: 'Flies over blood and walks twice the roll. Strikes from 2 tiles' },
  z_carry: { n: 'Spitter', role: 'Carry', rc: 'dino', p: 300, f: 30, hp: 13, d: 7, r: 3, cr: 0.2, venom: 2, fx: 'fire', t: 'Spits venom 3 tiles. Poison deals 800 a turn for 3 turns' },
  z_tank: { n: 'Ankylo', role: 'Tank', rc: 'dino', p: 450, f: 45, hp: 80, d: 9, r: 1, arm: 2, t: 'Club tail and a hide of stone. Every hit on it deals 800 less' },
  z_jung: { n: 'Raptor', role: 'Jungle', rc: 'dino', p: 120, f: 12, hp: 9, d: 5, r: 1, spd: 2, cr: 0.3, t: 'Runs twice the roll. 30% critical' },

  f_sup: { n: 'Coelacanth Elder', role: 'Support', rc: 'fish', p: 200, f: 20, hp: 16, d: 3, r: 2, heal: 3, fx: 'arcane', t: 'Heals allies within 3 tiles for 2,400 at the start of your turn, more in mid and late game' },
  f_mid: { n: 'Ammonite', role: 'Mid', rc: 'fish', p: 300, f: 30, hp: 15, d: 4, r: 2, fly: 1, shock: .35, fx: 'arcane', t: 'Floats over blood. Its sting stuns the target for a turn 35% of the time' },
  f_carry: { n: 'Plesiosaur', role: 'Carry', rc: 'fish', p: 380, f: 38, hp: 13, d: 9, r: 4, cr: 0.2, fx: 'scream', t: 'Its long neck strikes from 4 tiles away' },
  f_tank: { n: 'Dunkleosteus', role: 'Tank', rc: 'fish', p: 360, f: 36, hp: 66, d: 6, r: 1, arm: 1, t: 'An armoured fish with jaws like blades. Every hit on it deals 400 less' },
  f_jung: { n: 'Megalodon', role: 'Jungle', rc: 'fish', p: 140, f: 14, hp: 10, d: 5, r: 1, spd: 2, frenzy: 1, t: 'Runs twice the roll. Double damage to enemies below half life' },

  y_sup: { n: 'Bloom Sprite', role: 'Support', rc: 'fairy', p: 160, f: 16, hp: 12, d: 2, r: 2, fly: 1, heal: 2, fx: 'arcane', t: 'Flies. Heals allies within 2 tiles for 2,400 at the start of your turn, more in mid and late game' },
  y_mid: { n: 'Moon Fairy', role: 'Mid', rc: 'fairy', p: 300, f: 30, hp: 14, d: 6, r: 4, fly: 1, sight: 2, fx: 'arcane', t: 'Flies and casts from 4 tiles. Allies within 2 tiles reach 1 tile further' },
  y_carry: { n: 'Pixie Archer', role: 'Carry', rc: 'fairy', p: 320, f: 32, hp: 11, d: 8, r: 5, fly: 1, cr: 0.25, fx: 'arrow', t: 'Flies and shoots 5 tiles. 25% critical' },
  y_tank: { n: 'Treant', role: 'Tank', rc: 'fairy', p: 340, f: 34, hp: 58, d: 6, r: 1, regen: 5, t: 'A walking tree. Regrows 2,000 life at the start of your turn, more in mid and late game' },
  y_jung: { n: 'Pixie', role: 'Jungle', rc: 'fairy', p: 90, f: 9, hp: 6, d: 3, r: 1, fly: 1, spd: 2, t: 'Tiny and quick. Flies and runs twice the roll' },

  c_hound: { n: 'Feral Hound', neu: 1, p: 120, hp: 14, d: 4, r: 1, t: 'A jungle beast. Worth 120 gold. Bites back at whoever stands beside it' },
  c_golem: { n: 'Moss Golem', neu: 1, p: 300, hp: 36, d: 8, r: 1, t: 'An old guardian of the wilds. Worth 300 gold. Hits hard if you stay beside it' },
  m_jung: { n: 'Wisp', role: 'Jungle', rc: 'mage', p: 80, f: 8, hp: 6, d: 0, r: 0, fly: 1, walk: 3, t: 'No attack. Always drifts 3 tiles. Bait and block with it' },
  /* === RACE: puppet === */
  b_stage: { n: 'Crimson Puppet Stage', b: 1, sig: 1, rc: 'puppet', p: 500, f: 40, e: 60, max: 1, hp: 80, d: 0, stage: 3, t: 'Every 3 rounds it carves you a free Cursed Die (still within 15 a game). Loaded Fate hits 1,000 harder instead of 600, more in mid and late game' },
  b_tw_p: { n: 'Pendulum Needle Tower', b: 1, tower: 1, rc: 'puppet', p: 250, max: 2, hp: 55, d: 4.5, r: 3, fx: 'arrow', t: 'Hits 1,800 the moment an enemy walks within 3 tiles, then 1,800 every round. Grows stronger in mid and late game', t2: 'Nearest enemy. True damage. Cannot hit flying units. Last Stand below 40% life' },
  p_sup: { n: 'String-Swapper', role: 'Support', rc: 'puppet', p: 210, f: 21, hp: 17, d: 3, r: 2, heal: 2, fx: 'arcane', t: 'Heals allies within 2 tiles for 2,400 at the start of your turn. Once a round, when your Lord or a Needle-Dancer within 3 tiles would take a blow over 3,200, it swaps places and takes the blow behind a 2,400 shield' },
  p_mid: { n: 'Spindle Seamstress', role: 'Mid', rc: 'puppet', p: 280, f: 28, hp: 16, d: 6, r: 3, fx: 'arcane', t: 'Her hit sews the target to the nearest other enemy within 2 tiles until your next turn. Whenever your side hits one of the pair, the other takes 40% of it' },
  p_carry: { n: 'Porcelain Needle-Dancer', role: 'Carry', rc: 'puppet', p: 390, f: 39, hp: 12, d: 8, r: 4, cr: 0.25, fx: 'arrow', t: 'Throws needles 4 tiles. 25% critical. Each hit adds 200 for every point of your total roll, up to 9 (1,800), more in mid and late game' },
  p_tank: { n: 'Iron-Joint Doll', role: 'Tank', rc: 'puppet', p: 350, f: 35, hp: 64, d: 6, r: 1, arm: 1, t: 'Every hit on it deals 400 less. Within 2 tiles of your Lord or a Needle-Dancer it takes 35% of every blow they suffer, the Curse aside' },
  p_jung: { n: 'Clockwork Shears', role: 'Jungle', rc: 'puppet', p: 100, f: 10, hp: 8, d: 4, r: 1, spd: 2, cr: 0.25, t: 'Runs twice the roll. 25% critical. On an even total roll its shears cut 50% harder' },
  /* === END RACE: puppet === */
};
const GOODS = {
  die: { n: 'Cursed Die', cat: 'tools', p: 60, inv: 1, t: 'Throw one more die this turn. It adds to your roll: more walk, and every full 6 is one more ultimate. Units still attack once a turn. Up to 3 dice a turn and 15 a game' },
  bomb: { n: 'Powder Keg', cat: 'tools', p: 300, inv: 1, t: 'Throw 3 tiles. 9,000 damage in a blast. Four of them fell the toughest warrior. Hits your own side too, but never a Lord or Seraphine' },
  potion: { n: 'Blood Potion', cat: 'tools', p: 120, inv: 1, t: 'Your Lord heals 6,000 (8,400 in mid game, 10,800 in late game)' },
  /* relics: dear, game-changing tools (Patch 3.2) */
  gate: { n: 'Blood Gate Scroll', cat: 'relics', p: 600, inv: 1, t: 'Your Lord steps through a blood gate to any free tile beside one of your buildings. Ends her walk for the turn, she can still attack. Once every 3 rounds' },
  raid: { n: 'Sky Raid', cat: 'relics', p: 500, inv: 1, t: 'Mark any tile on the map except a tower or Nexus. At the start of your next turn bombs fall on every enemy within 2 tiles: 6,000, stronger in mid and late game. Lords take half. Structures take nothing. Everyone sees the mark coming' },
  feather: { n: 'Phoenix Feather', cat: 'relics', p: 700, inv: 1, t: 'If your Lord dies, she rises again beside your Nexus with 30% life. Burns up when used. Useless once your Nexus has fallen. One per game' },
  dawn: { n: 'Second Dawn', cat: 'relics', p: 900, inv: 1, t: 'Your Lord gains one more ultimate this turn, whatever the roll. Late game only. One per game' },
};
for (const x of Object.values(KIND)) { x.hp *= S; x.d *= S; if (x.arm) x.arm *= S }
const SKIN = { human: 'hlord', demon: 'dlord', beast: 'alord', mage: 'mlord', dino: 'zlord', fish: 'flord', fairy: 'ylord', puppet: 'plord' }, LORDS = Object.values(SKIN);
/* ultimates belong to the Lords alone and wake only on a roll of 6 */
const ULT = {
  hlord: { n: 'Kingsfall', t: 'Cleaves every tile of the line in front of you for 6,000 plus 15% of the life each enemy has left' },
  dlord: { n: 'Damnation', t: 'One enemy within 3 tiles. A warrior dies at once. A Lord loses a quarter of the life it has left. Not on structures or the Angel' },
  mlord: { n: 'Star Gate', t: 'Your Lord and allies within 3 tiles step through a gate anywhere. Then the stars fall: every enemy within 2 tiles of the gate takes 6,800 (more in mid and late game) and is stunned' },
  alord: { n: 'Orbital Ray', t: 'A cannon beam rakes the whole map. Every enemy takes 1,600 (2,400 in mid game, 3,000 in late game)' },
  zlord: { n: 'Devour', t: 'A world-shaking roar. Every enemy warrior within 2 tiles is eaten and its life heals your Lord. Enemy Lords within 2 take 6,000. Every enemy within 3 tiles is stunned' },
  flord: { n: 'Primordial Rain', t: 'Rain falls on the whole map for 3 turns. Every enemy warrior and Lord is soaked: 800 a turn per layer. Cast it again to stack and restart the rain. At 3 layers it floods for 4,000, and that unit cannot be soaked again for 1 round' },
  ylord: { n: 'Fae Flight', t: 'Your Lord takes wing for 3 turns. She flies over blood and dodges 90% of hits (80% in mid game, 70% in late game). No stuns, and towers cannot aim at her' },
  /* === RACE: puppet === */ plord: { n: 'Crimson Marionette Theater', t: 'Threads bind one enemy warrior or Lord within 5 tiles and up to 2 more within 2 tiles of it: each takes 5,200 (7,540 in mid game, 9,880 in late game). Each survivor is jerked into striking its nearest ally in reach for its own damage. With no ally in reach the thread strangles it for 2,000 more (2,900, 3,800)' }, /* === END RACE: puppet === */
};
/* Patch 3.2 game phases. Early: rounds 1-7, Mid: 8-15, Late: 16+. Each stat is [early, mid, late] multipliers on the base numbers.
   lookup order: TIER.k[kind] > TIER.role[role] > TIER.all. hp scales Lords and warriors (life keeps its percentage when the phase turns),
   d scales their attacks, ult the Lord ultimates, tw the tower and Nexus shots */
const PHASE_AT = [8, 16], PHASE_N = ['Early game', 'Mid game', 'Late game'];
const TIER = { /* Patch 3.2 tuning: recommended by Gemini (gemini-4-neon-xhigh) from 350 four-bot sims (7 configs x 50), reviewed by Claude */
  all: { hp: [1, 1.4, 1.8], d: [1, 1.4, 1.8], ult: [1, 1.45, 1.9], tw: [1, 1.5, 2.0] },
  role: {
    Carry: { d: [0.9, 1.45, 2.0] },              /* thin early, carries late */
    Tank: { hp: [1.0, 1.5, 1.95] },              /* life keeps up with late carries */
    Jungle: { hp: [1.1, 1.3, 1.5], d: [1.1, 1.3, 1.5] }, /* early tempo, falls off late */
    Support: { hp: [1.0, 1.3, 1.6] },
  },
  k: {
    mlord: { hp: [0.9, 1.26, 1.62], ult: [0.85, 1.15, 1.6] }, /* Star Gate trimmed early (bots won 36.8% as Mages); late raised to 1.6 after live play. Lord life 90% of the default */
    alord: { hp: [0.9, 1.26, 1.62], ult: [1, 1.5, 1.875] },   /* Orbital Ray 1,600 / 2,400 / 3,000 (base 4*S). Lord life 90% of the default */
    ylord: { hp: [0.9, 1.26, 1.62] },                         /* Fairy Lord life 90% of the default */
    dlord: { hp: [1.1, 1.5, 1.9], d: [1.1, 1.5, 1.9] }, /* Demons 13.5%: tougher Lord (Damnation is % based, ult tier unused) */
    zlord: { hp: [1.1, 1.5, 1.9], ult: [1.1, 1.6, 2.1] }, /* Dinosaurs 16.4%: tougher Lord, harder roar */
    plord: { hp: [0.9, 1.26, 1.62] }, /* === RACE: puppet === Threadbound Lord: 90% life, reach 3 tiles */
  },
};
const phaseOf = r => r >= PHASE_AT[1] ? 2 : r >= PHASE_AT[0] ? 1 : 0;
/* k is a KIND key, or a Lord's skin (hlord, dlord ...) which falls back to TIER.k.lord */
const tierOf = (k, stat, ph) => (TIER.k[k]?.[stat] || (k in ULT ? TIER.k.lord?.[stat] : 0) || TIER.role[KIND[k]?.role]?.[stat] || TIER.all[stat])[ph ?? phaseOf(G.round)];
const tierU = (u, stat, ph) => tierOf(u.k === 'lord' ? ULTK[u.rc] : u.k, stat, ph);
const ULTK = { human: 'hlord', demon: 'dlord', beast: 'alord', mage: 'mlord', dino: 'zlord', fish: 'flord', fairy: 'ylord', puppet: 'plord' };
/* Patch 3.2 structure defence: towers and the Nexus are DEF. Last Stand fires once a game below 40% life */
const FORT_AT = .4, FORT_T = 3, FORT_SH = .2, FORT_CUT = .4, FORT_POW = 2, UNTANKED = .3;
const WING_DODGE = [.9, .8, .7], RAID = 15, RAID_R = 2, GATE_CD = 3, FEATHER = .3, ZONE_R = 3, ZONE_PAY = 150, CREEP_BACK = 3, WAKE = 6, CURSE = 20, CURSE_CUT = .06, CURSE_LORD = .1, CURSE_UP = .05, CAP = 12, HIVE_CAP = 6, SHOT = 20, START = 1000, PAY = 100, HEAD = 500, BOUNTY = 1000, DICE_TURN = 3, DICE_GAME = 15, BOMB = 22.5, BOSS_WALK = 4;
/* Lord Ascendancy (research/lord-ascendancy-proposal.md, hook guide research/ascendancy-hooks.md). A Lord picks a path at the start of
   Mid game (round ASC_PICK): a passive and an ultimate variant at once, a capstone at Late game (ASC_TOP). Hidden from the others until
   the next round. CLS holds all 21 paths, filled race by race in the "ASC: <race>" blocks below; `soon` entries are shown locked in the
   pick dialog. Not named CAP: CAP = 12 is taken */
const ASC_PICK = PHASE_AT[0], ASC_TOP = PHASE_AT[1], CLS_HEAL = 10 * S, NEX_NOCUT = .5; /* CLS_HEAL: path heals on a Lord, per round. NEX_NOCUT: the most a path's uncut blow keeps on a Nexus */
const CLS = {}; /* id -> { rc, n, tag, role, soon?, stat fields, texts, on: { hooks } }. Filled by the race blocks */
const ROLE_ORD = ['Siege', 'Assassin', 'Support'];
const pathsOf = rc => Object.keys(CLS).filter(k => CLS[k].rc === rc).sort((a, b) => ROLE_ORD.indexOf(CLS[a].role) - ROLE_ORD.indexOf(CLS[b].role));
const ascOn = () => !!G?.asc; /* games saved before Ascendancy have no G.asc and keep the old rules */
const needAsc = i => ascOn() && !!G.P[i]?.alive && !G.P[i].cls && G.round >= ASC_PICK && pathsOf(G.P[i].rc).some(k => !CLS[k].soon);
const clsOf = u => u?.k === 'lord' && u.o >= 0 && G.P[u.o]?.cls ? CLS[G.P[u.o].cls] || null : null;
const topOn = u => !!clsOf(u) && G.round >= ASC_TOP;
/* the others see a path from the round after it was chosen. `i` is the seat looking */
const clsSeen = (o, i) => !!G.P[o]?.cls && (o === i || G.round > (G.P[o].clsR ?? 0));
let NOCUT = 0; /* set while a path's blow ignores the untanked cut (Ram Line) */
/* the one hook dispatcher. x: a seat number, or that seat's Lord. Runs CLS[path].on[name](lord, ...args) for the seat's chosen path and
   returns its value; undefined when Ascendancy is off, the seat has no path, or the path has no such hook. The lord passed may be off the
   board (dead or carried): check G.U.includes(l) where it matters. Hook list: research/ascendancy-hooks.md */
function clsHook(x, name, ...a) {
  if (!G?.asc) return; const l = typeof x === 'object' ? x : null, o = l ? l.o : x, id = o >= 0 ? G.P[o]?.cls : null, f = id ? CLS[id]?.on?.[name] : null;
  return f ? f(l || lordOf(o), ...a) : undefined }
/* VFX events for scene.js (V3.ascFx[path].pick / top). Only when the Lord stands on the board */
function ascFx(k, i, more) { const l = lordOf(i), id = G.P[i]?.cls; if (!id || !l || !G.U.includes(l)) return; ev('fx', { k, path: id, u: l.id, at: l.pos, p: i, ...more }) }
function ascend(i, id) {
  const p = G.P[i], c = CLS[id]; if (!p || !needAsc(i) || !c || c.soon || c.rc !== p.rc) return false;
  p.cls = id; p.clsR = G.round; const l = lordOf(i); if (l) { const mx = lordMx(l); l.hp = Math.max(1, Math.round(l.hp * mx / l.mx)); l.mx = mx }
  say(`${p.n} chose a Lord path`); ev('ascend', { p: i, cls: id, hide: 1 }); if (!p.bot) ascFx('asc_pick', i, { own: 1 }); clsHook(i, 'pick'); return true }
/* path heals on a Lord share CLS_HEAL a round (Blood Pact, fountain, Moon Well and potions do not count) */
function healCls(l, h) { if (!l || !G.U.includes(l) && !G.U.some(r => r.load === l)) return 0; if (l.hr?.r !== G.round) l.hr = { r: G.round, n: 0 };
  h = Math.min(h, CLS_HEAL - l.hr.n, l.mx - l.hp); if (h <= 0) return 0; l.hr.n += h; l.hp += h; ev('heal', { u: l.id, d: h }); return h }
/* the bot's pick, and the pick made for a human whose clock runs out. A path may add CLS[id].score(me) to its role score */
function botPickCls(me) {
  const p = G.P[me], foes = G.U.filter(u => u.o >= 0 && u.o !== me), towers = foes.filter(DEF).length, mobs = foes.filter(u => !isB(u)).length, mine_ = army(me).length;
  const score = { Siege: towers * 1.2, Assassin: (mobs < 6 ? 3 : 1) + (mine_ < 5 ? 2 : 0), Support: mine_ >= 6 ? 3.5 : 1 };
  return pathsOf(p.rc).filter(k => !CLS[k].soon).map(k => [k, (score[CLS[k].role] || 0) + (CLS[k].score?.(me) || 0) + Math.random() * 1.5]).sort((a, b) => b[1] - a[1])[0]?.[0] }
/* round events: reveal (round ASC_PICK + 1), capstones (ASC_TOP), and every seat's `round` hook */
function ascRound() {
  if (!ascOn()) return;
  if (G.round === ASC_PICK + 1) { const L = G.P.filter(p => p.alive && p.cls && p.clsR < G.round); if (L.length) { for (const p of L) { say(`${p.n} walks the path of the ${CLS[p.cls].n}`); ascFx('asc_pick', G.P.indexOf(p), { reveal: 1 }) } ev('big', { s: 'Paths revealed', d: L.map(p => `${p.n}: ${CLS[p.cls].n}`).join(' · ') }) } }
  if (G.round === ASC_TOP) { const L = G.P.filter(p => p.alive && p.cls); if (L.length) { for (const p of L) { const i = G.P.indexOf(p); say(`${p.n} gains ${CLS[p.cls].cn}`); ascFx('asc_top', i); clsHook(i, 'top') } ev('big', { s: 'Capstones awaken', d: L.map(p => `${p.n}: ${CLS[p.cls].cn}`).join(' · ') }) } }
  G.P.forEach((p, i) => { if (p.alive && p.cls) clsHook(i, 'round') }) }

/* === ASC: human === */
Object.assign(CLS, {
  h_bastion: { rc: 'human', n: 'Bastion Marshal', tag: 'Siege · Tank', role: 'Siege', hp: 1.15, arm: 1 * S, twIn: .8, ult: 'ram', reach: 6,
    t1: 'Lord life +15%, armor +400. Towers and the Nexus hit your Lord 20% softer', un: 'Ram Line', ut: 'Kingsfall reaches 6 tiles. Structures in the line take full damage even with no tank, plus 10% of their full life. A Nexus takes half',
    cn: 'Siege Standard', t2: 'Your Lord hits structures 50% harder. Your warriors within 2 tiles of the Lord hit structures 25% harder', good: 'Strong vs towers and turtles', bad: 'Weak vs kiting and damage that ignores armor',
    hint: 'Kingsfall: Ram Line. Tap a red line, up to 6 tiles. Structures take full damage',
    on: {
      hitMul: (l, u, v) => isB(v) ? standard(u) : undefined,
      ultHit: (l, v, id) => id === 'hlord' && isB(v) ? { nocut: 1, add: (v.k === 'b_core' ? .05 : .1) * v.mx } : undefined, /* Ram Line: no untanked cut on structures, plus 10% of their full life (half of both on a Nexus) */
      bot: (l, S1) => { const me = l.o, R1 = kfRays(l), wr = L => G.U.filter(u => u.o !== me && L.includes(u.pos)).reduce((s, u) => s + (DEF(u) || u.k === 'lord' ? 3 : 1), 0); return S1.sort((a, b) => wr(R1.find(L => L.includes(b))) - wr(R1.find(L => L.includes(a))))[0] },
      march: (l, foes) => topOn(l) && army(l.o).length >= 4 && l.hp > l.mx * .6 ? foes.filter(DEF) : undefined, /* Siege Standard: a healthy Bastion Lord with an army marches on enemy structures in late game */
    } },
  h_duelist: { rc: 'human', n: 'Crown Duelist', tag: 'Carry · Assassin', role: 'Assassin', ult: 'exec',
    t1: 'Your Lord deals 15% more damage and lands a critical hit 35% of the time', un: 'Execution Line', ut: 'Kingsfall takes 18% of the life each enemy has left instead of 15%. If it kills a warrior or Lord, your Lord may walk 3 more tiles',
    cn: 'Regicide', t2: 'Your Lord hits enemy Lords below half life 50% harder. Every critical hit by your Lord heals her 2,000', good: 'Strong vs lone Lords and thin backlines', bad: 'Weak vs tanks that block the way, and towers',
    hint: 'Kingsfall: Execution Line. Tap a red line. Lords and wounded enemies are worth the most',
    score: me => duelPrey(me) * 1.5 + 2.5, /* bots: more likely when an enemy Lord is already hurt */
    on: {
      dmg: (l, u) => u === l ? DUEL_D : undefined,
      hitMul: (l, u, v) => u === l ? duelHit(l, v) : undefined,
      ultHit: (l, v, id) => id === 'hlord' && !isB(v) ? { add: (DUEL_PCT - .15) * Math.max(0, v.hp) * (l.x2 ? 2 : 1) * tierOf(id, 'ult') * weak(l) } : undefined, /* 18% of life left instead of 15%; structures keep the plain blow */
      ultAfter: (l, v, from, id) => { if (id === 'hlord' && !isB(v) && !G.U.includes(v) && G.U.includes(l)) l.mv = Math.min(l.mv, Math.max(0, speed(l) - DUEL_STEP)) }, /* a kill frees 3 tiles of walk (ult() spent it all) */
      bot: (l, S1) => { const me = l.o, R1 = kfRays(l), t = tierOf('hlord', 'ult'), val = L => G.U.filter(v => foe(l, v) && L.includes(v.pos)).reduce((s, v) => { const d = (15 * S + DUEL_PCT * Math.max(0, v.hp)) * t * (isB(v) ? UNTANKED : 1), k = d >= v.hp && !isB(v);
          return s + Math.min(d, v.hp) * (v.k === 'lord' ? 2 : 1) + (k ? (v.k === 'lord' ? 1e6 : (KIND[v.k]?.p || 50) * 20) : 0) }, 0);
        return S1.sort((a, b) => val(R1.find(L => L.includes(b))) - val(R1.find(L => L.includes(a))))[0] },
      march: (l, foes) => { const w = foes.filter(f => f.k === 'lord' && G.U.includes(f) && f.hp < f.mx * .5 && dist(f.pos, l.pos) <= 9); return l.hp > l.mx * .6 && w.length ? w : undefined }, /* Regicide: hunt a wounded Lord nearby */
    } },
  h_oath: { rc: 'human', n: 'Oathkeeper', tag: 'Support · Control', role: 'Support', ult: 'oath',
    t1: 'At the start of your turn, allies within 2 tiles of your Lord heal 1,600, more in mid and late game. Supply Lines bring 10 more food', un: 'Oath Line', ut: 'Kingsfall deals 30% less to enemies, but allies in the line heal 8,700 (11,400 in late game) and gain a 4,000 shield. You may aim at a line that holds only allies',
    cn: 'Hallowed Banner', t2: 'Vow of Shelter reaches 3 tiles. Your warriors within 3 tiles of your Lord take 10% less damage from enemy warriors and Lords', good: 'Strong vs poke and long fights', bad: 'Weak vs Damnation and burst that kills before the heal',
    hint: 'Kingsfall: Oath Line. Tap a line with enemies to strike it, or with allies to heal and shield them',
    score: me => army(me).length >= 6 ? 1.5 : 0,
    on: {
      begin: (l, L) => { G.P[l.o].f += OATH_FOOD; if (!G.U.includes(l)) return; const r = topOn(l) ? 3 : 2; for (const u of L) if (u !== l && dist(u.pos, l.pos) <= r && u.hp < u.mx) { const h = Math.min(Math.round(OATH_VOW * tierU(u, 'hp')), u.mx - u.hp); u.hp += h; ev('heal', { u: u.id, d: h }) } },
      takeMul: (l, v) => topOn(l) && v !== l && G.U.includes(l) && SRC && SRC.k && !isB(SRC) && dist(v.pos, l.pos) <= 3 ? OATH_BAN : undefined, /* Hallowed Banner: warriors near the Lord, blows from units only */
      spots: l => kfRays(l).filter(L => G.U.some(v => (foe(l, v) || (v.o === l.o && v !== l && !isB(v))) && L.includes(v.pos))).flat(),
      ultCast: (l, k, hits, id) => { if (id !== 'hlord') return; oathLine(l, k, hits); return true },
      bot: (l, S1, foes) => { const R1 = kfRays(l), t = tierOf('hlord', 'ult'), val = L => army(l.o).filter(a => a !== l && L.includes(a.pos)).reduce((s, a) => s + Math.min(15 * S * t, a.mx - a.hp) + (a.hp < a.mx * .6 ? 10 * S : 0), 0) + foes.filter(v => L.includes(v.pos)).reduce((s, v) => s + Math.min(v.hp, OATH_CUT * (15 * S + .15 * v.hp) * t * (isB(v) ? UNTANKED : 1)) * (v.k === 'lord' ? 1.5 : 1), 0);
        const b = S1.map(k => [val(R1.find(L => L.includes(k))), k]).sort((a, c) => c[0] - a[0])[0]; return b && b[0] >= 8 * S ? b[1] : null },
    } },
});
/* Siege Standard (Bastion Marshal capstone): the Lord hits structures x1.5, its warriors within 2 tiles x1.25 */
const standard = u => { if (u.o < 0) return 1; const l = lordOf(u.o); if (clsOf(l)?.ult !== 'ram' || !topOn(l) || !G.U.includes(l)) return 1; return u === l ? 1.5 : !isB(u) && dist(u.pos, l.pos) <= 2 ? 1.25 : 1 };
/* Crown Duelist: Lord damage x1.15; Riposte lifts the Lord's crit chance from 20% to 35% (a non-crit becomes a crit with chance 0.15 / 0.8).
   attack() rolls the crit before hitMul runs and pushes the 'atk' event first, so the hook reads and upgrades that event (VFX shows it).
   Regicide (capstone): x1.5 on an enemy Lord below half life; every Lord crit heals 2,000 through healCls (Gemini review: flat) */
const DUEL_D = 1.15, DUEL_CRIT = .35, DUEL_PCT = .18, DUEL_STEP = 3, DUEL_HEAL = 5 * S;
const duelEv = u => { const e = EV[EV.length - 1]; return e && e.t === 'atk' && e.u === u.id ? e : null };
function duelHit(l, v) { const e = duelEv(l); let m = 1, c = !!e?.crit;
  if (e && !c && Math.random() < (DUEL_CRIT - KIND.lord.cr) / (1 - KIND.lord.cr)) { e.crit = 1; c = true; m *= CRIT }
  if (topOn(l)) { if (v.k === 'lord' && v.hp < v.mx * .5) m *= 1.5; if (c) healCls(l, DUEL_HEAL) }
  return m }
const duelPrey = me => G.U.filter(u => u.k === 'lord' && u.o !== me && u.hp < u.mx * .6).length;
/* Oathkeeper: Vow of Shelter heals 1,600 x the receiver's life tier; Oath Line strikes foes at 70% of Kingsfall and heals and shields allies in the line.
   The shield goes on warriors only: a shield on the Lord would soak the Curse */
const OATH_VOW = 4 * S, OATH_CUT = .7, OATH_SH = 10 * S, OATH_FOOD = 10, OATH_BAN = .9; /* Supply Lines +10 more food; Banner: Gemini's +200 armor has no warrior hook, so 10% less damage from units */
function oathLine(l, k, hits) { const me = l.o, line = kfRays(l).find(L => L.includes(k)) || [], t = tierOf('hlord', 'ult');
  for (const v of hits) { if (G.over !== null || !G.U.includes(v)) continue; hurt(v, OATH_CUT * (15 * S + .15 * Math.max(0, v.hp)) * (l.x2 ? 2 : 1) * t * weak(l), me, 1) }
  if (G.over !== null) return; let n = 0;
  for (const a of army(me)) if (a !== l && line.includes(a.pos)) { n++; const h = Math.min(Math.round(15 * S * t), a.mx - a.hp); if (h > 0) { a.hp += h; ev('heal', { u: a.id, d: h }) } a.sh = Math.max(a.sh || 0, OATH_SH); ev('ward', { u: a.id }) }
  if (n) say(`${name(l)} swore the oath over ${n} allies`) }
/* === /ASC: human === */

/* === ASC: demon === */
Object.assign(CLS, {
  d_tyrant: { rc: 'demon', n: 'Pit Tyrant', tag: 'Siege · Tank', role: 'Siege', hp: 1.15, ult: 'sunder',
    t1: 'Lord life +15%. Blood Pact heals your Lord twice as much. Her blows on structures heal her 1,200 (1,520 in late game)', un: 'Sunder', ut: 'Damnation may also strike an enemy tower within 3 tiles, never a Nexus: it loses 35% of the life it has left, with no cut for an untanked blow. Last Stand still shields it',
    cn: 'Brimstone Presence', t2: 'Enemy towers and Nexuses within 3 tiles of your Lord hit your units 25% softer', good: 'Strong vs towers and turtles', bad: 'Weak vs kiting and flying assassins',
    hint: 'Damnation: Sunder. Tap a red enemy or an enemy tower within 3 tiles',
    score: me => -1.5,
    on: {
      kill: (l, v) => { if (l !== v && G.U.includes(l)) healCls(l, Math.round(3 * S * tierU(l, 'hp'))) }, /* the second Blood Pact share, under the path heal cap */
      hitMul: (l, u, v) => { if (u === l && isB(v)) healCls(l, Math.round(TYR_LEECH * weapons(l)[0].d)) }, /* Infernal Hide: a Lord blow on a structure heals 20% of her base blow (880 / 1,200 / 1,520) */
      takeMul: (l, v) => topOn(l) && G.U.includes(l) && SRC && DEF(SRC) && dist(SRC.pos, l.pos) <= 3 ? .75 : undefined, /* Brimstone Presence */
      spots: l => [...G.U.filter(v => v.o !== l.o && !isLev(v) && !isB(v) && dist(l.pos, v.pos) <= 3), ...G.U.filter(b => sunderable(l, b))].map(v => v.pos),
      ultCast: (l, k, hits, id) => { const b = at(k); if (id !== 'dlord' || !sunderable(l, b)) return; sunder(l, b); return true },
      bot: (l, S1) => { const w = x => !x ? -1 : isB(x) ? (x.hp > 6 * S ? 2500 + x.hp / 10 : 500) : x.k === 'lord' ? (x.hp > 6 * S ? 9e9 : 0) : KIND[x.k].p * 10 + x.hp; return S1.sort((a, b) => w(at(b)) - w(at(a)))[0] },
      march: (l, foes) => G.round >= ASC_PICK && army(l.o).length >= 4 && l.hp > l.mx * .6 ? foes.filter(f => KIND[f.k]?.tower || (f.k === 'b_core' && topOn(l))) : undefined, /* push towers in mid game, the Nexus too once Brimstone wakes */
    } },
  d_reaper: { rc: 'demon', n: 'Soul Reaper', tag: 'Carry · Assassin', role: 'Assassin', rng: 4, bounty: 100, lordPct: .3, ult: 'reap',
    t1: 'Damnation reaches 4 tiles. Every kill by your Lord pays 100 more gold', un: 'Reap Chain', ut: 'A warrior killed by Damnation passes the curse to the nearest enemy warrior within 2 tiles: below half life it dies, otherwise it takes 8,000. A Lord loses 30% of the life it has left',
    cn: 'Soul Harvest', t2: 'Every warrior Damnation kills is a Soul, up to 5. Each gives your Lord 5% more damage and 2,000 more life', good: 'Strong vs big armies and summons', bad: 'Weak vs towers and spread out warriors',
    hint: 'Damnation: Reap Chain. Tap a red enemy within 4 tiles. A kill jumps to the nearest warrior',
    on: {
      life: l => (l.souls || 0) * 5 * S,
      dmg: (l, u) => u === l && l.souls ? 1 + .05 * l.souls : undefined,
      ultAfter: (l, v, from, id) => { if (id === 'dlord' && v.k !== 'lord' && !G.U.includes(v)) reap(l, from) },
      bot: (l, S1, foes) => { const chain = x => x.k !== 'lord' && foes.some(f => f !== x && !isB(f) && f.k !== 'lord' && dist(f.pos, x.pos) <= 2) ? 3000 : 0, w = x => x.k === 'lord' ? (x.hp > 6 * S ? 9e9 : 0) : KIND[x.k].p * 10 + x.hp + chain(x); return S1.sort((a, b) => w(at(b)) - w(at(a)))[0] },
    } },
  d_covenant: { rc: 'demon', n: 'Covenant Warlock', tag: 'Support · Control', role: 'Support', ult: 'cov',
    t1: "At the start of your turn, allies within 2 tiles of your Lord gain a 2,000 shield, more in mid and late game. Your Lord's blows poison warriors: 800 a turn for 3 turns", un: 'Blood Covenant', ut: 'Damnation strikes as usual, then your Lord heals 3,000 and allies within 3 tiles of her gain a 4,640 shield (6,080 in late game)',
    cn: 'Mobile Throne', t2: 'Enemies within 2 tiles of your Lord deal 20% less damage to your side. Does not stack with Throne of Night', good: 'Strong vs melee rushes and assassins', bad: 'Weak vs long range poke and towers',
    hint: 'Damnation: Blood Covenant. Tap a red enemy within 3 tiles. Allies near your Lord are shielded',
    score: me => (built(me, 'd_sup').length ? 1 : 0) + (army(me).length >= 5 ? 1.5 : 0),
    on: {
      begin: (l, L) => { if (!G.U.includes(l)) return; for (const u of L) if (u !== l && dist(u.pos, l.pos) <= 2) { u.sh = Math.max(u.sh || 0, Math.round(COV_SH * tierU(u, 'hp'))); ev('ward', { u: u.id }) } },
      hitMul: (l, u, v) => { if (u === l && !isB(v) && !isLev(v) && v.k !== 'lord') { v.psn = { n: 3, by: l.o }; ev('venom', { u: v.id }) } },
      ultCast: (l, k, hits, id) => { if (id === 'dlord') covenant(l) }, /* falls through to the normal Damnation */
      takeMul: (l, v, by) => topOn(l) && G.U.includes(l) && SRC && SRC.k && !isB(SRC) && SRC.o === by && dist(SRC.pos, l.pos) <= 2 && weak(SRC) === 1 ? .8 : undefined, /* Mobile Throne; Throne of Night (x0.7 on the blow) wins instead */
    } },
});
/* Pit Tyrant: Sunder takes 35% of a tower's life left. The blow skips the untanked cut (NOCUT); Last Stand's 40% cut and shield still apply. Never a Nexus */
const SUNDER = .35, TYR_LEECH = .2;
const sunderable = (l, b) => !!b && !!KIND[b.k]?.tower && b.o >= 0 && b.o !== l.o && dist(l.pos, b.pos) <= 3;
function sunder(l, b) { say(`${name(l)} sundered ${name(b)}`); NOCUT = 1; try { hurt(b, Math.ceil(b.hp * SUNDER), l.o, 0, 0, 'Sundered') } finally { NOCUT = 0 } }
/* Covenant Warlock: Hell's Bulwark shields 2,000 x life tier, Blood Covenant shields 3,200 x ult tier. Shields go on warriors only (a Lord's shield would soak the Curse) */
const COV_SH = 5 * S, COV_HEAL = 7.5 * S;
function covenant(l) { const me = l.o, sh = Math.round(8 * S * tierOf('dlord', 'ult')); healCls(l, COV_HEAL);
  for (const a of army(me)) if (a !== l && dist(a.pos, l.pos) <= 3) { a.sh = Math.max(a.sh || 0, sh); ev('ward', { u: a.id }) } say(`${name(l)} sealed a blood covenant`) }
/* Reap Chain: the warrior Damnation killed passes the curse to the nearest enemy warrior within 2 tiles of where it stood */
function reap(u, from) { soul(u); const t = G.U.filter(x => x.o >= 0 && x.o !== u.o && !isB(x) && x.k !== 'lord' && !(x.wing > 0) && dist(x.pos, from) <= 2).sort((a, b) => dist(a.pos, from) - dist(b.pos, from) || a.hp - b.hp)[0]; if (!t) return;
  ev('atk', { u: u.id, v: t.id, far: true, fx: 'scream', from, to: t.pos, crit: 0 }); say(`The curse leaps to ${name(t)}`);
  if (t.hp <= t.mx / 2) hurt(t, TOP_HIT, u.o, 0, 'doom', 'Reaped'); else hurt(t, 20 * S * tierOf('dlord', 'ult'), u.o, 1); if (!G.U.includes(t)) soul(u) }
/* Soul Harvest (Soul Reaper capstone): up to 5 Souls, each +5% Lord damage (weapons) and +2,000 life */
function soul(u) { if (!topOn(u) || clsOf(u).ult !== 'reap' || (u.souls || 0) >= 5 || !G.U.includes(u)) return; u.souls = (u.souls || 0) + 1; u.mx += 5 * S; healCls(u, 5 * S); ev('stun', { u: u.id, s: `Soul ×${u.souls}` }); say(`${name(u)} harvested a Soul (${u.souls} of 5)`) }
/* === /ASC: demon === */

/* === ASC: beast === */
/* Patch 4.0 numbers follow research/ascendancy-review-gemini.md (A1-A3); departures are listed in research/ascendancy-e2.md */
Object.assign(CLS, {
  a_lance: { rc: 'beast', n: 'Starbreaker', tag: 'Siege', role: 'Siege', hp: 1.1, ult: 'lance',
    t1: 'Lord life +10%. Your Lord regrows twice as much (720 more at the start of your turn, more in mid and late game) and hits structures 25% harder', un: 'Focused Lance', ut: 'One enemy within 8 tiles takes 7,200 (10,800 in mid game, 13,500 in late game), full damage even on a structure with no tank (a Nexus takes half). Enemies beside it take 1,600 (2,400, 3,000). The beam still sweeps every other enemy for half: 800 (1,200, 1,500)',
    cn: 'Beacon', t2: 'A tower struck by the Lance is sundered for 2 rounds: it takes 20% more damage from your side', good: 'Strong vs towers and wounded Lords', bad: 'Weak vs wide armies: the sweep is only half',
    hint: 'Orbital Ray: Focused Lance. Tap a red enemy within 8 tiles',
    score: me => -.7 * G.U.filter(u => u.o >= 0 && u.o !== me && DEF(u)).length, /* botPickCls gives Siege 1.2 a tower; keep the three roles comparable */
    on: {
      begin: l => { if (G.U.includes(l)) healCls(l, Math.round(2 * S * tierU(l, 'hp'))) }, /* Regrowth x2 on the Lord: the extra half is a path heal */
      hitMul: (l, u, v) => u === l && isB(v) ? 1.25 : undefined,
      dealMul: (l, v) => l && v.asun && v.asun.o === l.o && G.round < v.asun.r ? A_SUNDER : undefined, /* Beacon: towers only, so a Nexus never passes 50% uncut */
      spots: l => G.U.filter(v => foe(l, v) && dist(v.pos, l.pos) <= A_LANCE_R).map(v => v.pos),
      ultCast: (l, k) => { aLance(l, at(k)); return true },
      bot: (l, S1) => { const d = A_LANCE * S * tierOf('alord', 'ult'), sp = 4 * S * tierOf('alord', 'ult'), val = t => { const dd = isB(t) ? (t.k === 'b_core' ? d * NEX_NOCUT : d) * (t.fort ? 1 - FORT_CUT : 1) : d, kill = dd >= t.hp;
          return Math.min(dd, t.hp) * (t.k === 'lord' ? 1.6 : DEF(t) ? 1.3 : isLev(t) ? .5 : 1) + (kill ? (t.k === 'lord' ? 1e7 : (KIND[t.k]?.p || 0) * 10) : 0)
            + G.U.filter(x => x !== t && foe(l, x) && !isB(x) && dist(x.pos, t.pos) === 1).reduce((s, x) => s + Math.min(sp, x.hp), 0) };
        return S1.map(at).sort((a, b) => val(b) - val(a))[0].pos },
      march: l => topOn(l) && army(l.o).length >= 4 && l.hp > l.mx * .6 ? G.U.filter(b => DEF(b) && b.o >= 0 && b.o !== l.o) : undefined, /* late: a healthy Starbreaker with an army walks into Lance range of enemy structures */
    } },
  a_abduct: { rc: 'beast', n: 'Abductor', tag: 'Carry · Assassin', role: 'Assassin', ult: 'abduct',
    t1: 'Your Lord hits enemies below half life 50% harder', un: 'Tractor Beam', ut: 'The beam sweeps every enemy for half: 800 (1,200 in mid game, 1,500 in late game). Then one enemy warrior or Lord within 6 tiles takes 3,200 (4,800, 6,000) more and is pulled beside your Lord. A warrior is also stunned. Not structures or flying Fairies',
    cn: 'Specimen Jar', t2: 'Every warrior your Lord kills hatches a free Skitterling beside it (a summon: it cannot tank, up to 6 alive)', good: 'Strong vs backline carries and lone Lords', bad: 'Weak vs thick tanks and wide armies',
    hint: 'Orbital Ray: Tractor Beam. Tap a red enemy within 6 tiles to pull it beside your Lord',
    score: me => G.U.filter(u => u.o >= 0 && u.o !== me && !isB(u) && KIND[u.k]?.role === 'Carry').length * .5,
    on: {
      hitMul: (l, u, v) => u === l && !isB(v) && v.hp < v.mx / 2 ? 1.5 : undefined, /* Gemini's cls.exec at x1.5 */
      spots: l => G.U.filter(v => v.o >= 0 && v.o !== l.o && !isB(v) && !(v.wing > 0) && dist(v.pos, l.pos) <= A_ABDUCT_R).map(v => v.pos),
      ultCast: (l, k, hits) => { aAbduct(l, at(k), hits); return true },
      kill: (l, v) => { if (SRC === l && topOn(l) && v.k !== 'lord' && !isB(v) && G.U.includes(l)) aJar(l, v) },
      bot: (l, S1) => { const me = l.o, d = 8 * S * tierOf('alord', 'ult'), crew = army(me).filter(a => a !== l && dist(a.pos, l.pos) <= 3).reduce((s, a) => s + (weapons(a)[0]?.d || 0), 0),
        val = t => t.k === 'lord' ? (t.hp - d < crew * .8 ? 9000 : 300) : (KIND[t.k].p || 100) * (t.hp - d < crew ? 3 : 1) * (KIND[t.k].role === 'Tank' ? .3 : 1);
        return S1.map(at).sort((a, b) => val(b) - val(a))[0].pos },
    } },
  a_hive: { rc: 'beast', n: 'Hive Overmind', tag: 'Support · Swarm', role: 'Support', ult: 'storm',
    t1: 'Units within 3 tiles of your Lord, the Lord too, regrow 50% more: 400 more at the start of your turn, more in mid and late game', un: 'Signal Storm', ut: 'The beam rakes the whole map for a third less: 1,067 (1,600 in mid game, 2,000 in late game). Every unit of yours heals 1,600 (2,400, 3,000)',
    cn: 'Hivemind', t2: 'Warriors within 2 tiles of your Lord take 15% less damage. Not from towers, the Nexus or the Curse', good: 'Strong in long fights and vs poke', bad: 'Weak vs burst that wipes the swarm at once',
    hint: 'Orbital Ray: Signal Storm. Tap any red enemy. All enemies take less and all your units heal',
    score: me => built(me, 'b_den').length ? 1.5 : 0,
    on: {
      begin: (l, L) => { if (!G.U.includes(l)) return; for (const u of L) if (dist(u.pos, l.pos) <= 3 && u.hp < u.mx) { const h = Math.round(S * tierU(u, 'hp')); if (u === l) healCls(l, h); else { const x = Math.min(h, u.mx - u.hp); u.hp += x; ev('heal', { u: u.id, d: x }) } } },
      takeMul: (l, v) => topOn(l) && G.U.includes(l) && v !== l && !isB(v) && dist(v.pos, l.pos) <= 2 && !(SRC && DEF(SRC)) ? .85 : undefined, /* Hivemind: never tower or Nexus shots (true damage stays true); hurt() already skips the Curse */
      ultCast: (l, k, hits) => { aStorm(l, hits); return true },
      bot: (l, S1) => S1[0], /* an unused 6 is lost: always cast */
    } },
});
const A_LANCE = 18, A_LANCE_R = 8, A_ABDUCT_R = 6, A_SUNDER = 1.2, A_SWEEP = 2; /* A_SWEEP: half of the Orbital Ray's 4 x S, kept by Lance and Tractor Beam (sims: without it both paths won under 8%) */
/* a path blow on a structure with no untanked cut. A Nexus keeps exactly NEX_NOCUT of it, tanked or not (guardCut halves it only when untanked) */
function aWall(u, v, d) { const tk = v.k === 'b_core' && (G.U.some(x => tanks(x, v, u.o)) || (dist(u.pos, v.pos) <= KIND[v.k].r && aim(v, u))); NOCUT = 1; try { return hurt(v, d * (tk ? NEX_NOCUT : 1), u.o, 1) } finally { NOCUT = 0 } }
/* Focused Lance (Starbreaker ult): one enemy within A_LANCE_R takes A_LANCE x S x ult tier, the enemies beside it 4 x S x tier. Beacon sunders a struck tower */
function aLance(u, t) { const me = u.o, tier = tierOf('alord', 'ult'), m = (u.x2 ? 2 : 1) * weak(u), k = t.pos, sp = G.U.filter(v => v !== t && foe(u, v) && !isB(v) && dist(v.pos, k) === 1), sw = G.U.filter(v => v !== t && foe(u, v) && !sp.includes(v));
  const e = EV[EV.length - 1]; if (e?.t === 'ult') e.hits = [t, ...sp, ...sw].map(v => [v.id, v.pos]); /* the focused target first */
  if (isB(t)) aWall(u, t, A_LANCE * S * tier * m); else hurt(t, A_LANCE * S * tier * m, me, 1);
  if (topOn(u) && G.U.includes(t) && KIND[t.k]?.tower) { t.asun = { o: me, r: G.round + 2 }; ev('stun', { u: t.id, s: 'Sundered' }) }
  for (const v of sp) if (G.over === null && G.U.includes(v)) hurt(v, 4 * S * tier * m, me, 1);
  for (const v of sw) if (G.over === null && G.U.includes(v)) hurt(v, A_SWEEP * S * tier * m, me, 1) } /* the half sweep keeps the usual untanked cut on structures */
/* Tractor Beam (Abductor ult): damage, then pull the target to the free tile beside the Lord nearest to it. Being pulled into a tower's
   range trips it like any step. A warrior is stunned for its next turn (st, like Star Gate); a Lord is not */
function aAbduct(u, t, hits) { const me = u.o, from = t.pos; for (const v of hits || []) if (v !== t && G.over === null && G.U.includes(v)) hurt(v, A_SWEEP * S * tierOf('alord', 'ult') * (u.x2 ? 2 : 1) * weak(u), me, 1); if (G.over !== null || !G.U.includes(t) || !G.U.includes(u)) return;
  hurt(t, 8 * S * tierOf('alord', 'ult') * (u.x2 ? 2 : 1) * weak(u), me, 1); if (!G.U.includes(t) || G.over !== null || !G.U.includes(u)) return;
  const to = NB[u.pos].filter(k => G.t[k] === LAND && !at(k)).sort((a, b) => dist(a, from) - dist(b, from))[0];
  if (to !== undefined && dist(from, u.pos) > 1) { ev('move', { u: t.id, path: [from, to], pull: 1 }); t.pos = to; if (t.load) t.load.pos = to; say(`${name(t)} was pulled by a tractor beam`); tripwire(t, [from, to]) }
  if (G.U.includes(t) && t.k !== 'lord') { t.st = 1; t.at = 99; ev('stun', { u: t.id, s: 'Stunned' }) } }
/* Specimen Jar (Abductor capstone): a warrior the Lord kills hatches a wild Skitterling (summon rules: u.wild, HIVE_CAP, never tanks) */
function aJar(u, v) { if (mine(u.o).filter(x => x.wild).length >= HIVE_CAP) return; const k = [...(v.load ? [] : [v.pos]), ...NB[v.pos]].find(x => G.t[x] === LAND && !at(x)); if (k === undefined) return;
  const s = add('a_jung', u.o, k); s.wild = 1; s.mv = 99; s.at = 99; ev('spawn', { u: s.id }); say(`A Skitterling hatched for ${G.P[u.o].n}`) }
/* Signal Storm (Hive Overmind ult): the ray at 2/3 (4 x S x 2/3 x tier, the usual untanked cut on structures), then every unit of the seat
   heals 4 x S x ult tier (the Lord through healCls). No extra walk: speed() has no hook, and a negative u.mv stops bots moving */
function aStorm(u, hits) { const me = u.o, tier = tierOf('alord', 'ult'), d = 4 * S * 2 / 3 * tier * (u.x2 ? 2 : 1) * weak(u), h = Math.round(4 * S * tier);
  for (const v of hits) if (G.over === null && G.U.includes(v)) hurt(v, d, me, 1); if (G.over !== null) return;
  for (const a of army(me)) { if (a === u) healCls(a, h); else if (a.hp < a.mx) { const x = Math.min(h, a.mx - a.hp); a.hp += x; ev('heal', { u: a.id, d: x }) } } }
/* === /ASC: beast === */

/* === ASC: mage === */
/* Patch 4.0 numbers follow research/ascendancy-review-gemini.md (M1-M3); departures are listed in research/ascendancy-e2.md */
Object.assign(CLS, {
  m_rift: { rc: 'mage', n: 'Riftwarden', tag: 'Siege', role: 'Siege', ult: 'siege',
    t1: '10 more energy every turn (Arcane Font doubled). Your Lord and your warriors within 2 tiles of her hit towers and the Nexus 25% harder', un: 'Siege Gate', ut: 'Star Gate as usual, and the stars also strike towers and the Nexus within 2 tiles of the gate: 6,800 (9,200 in mid game, 12,800 in late game), full damage even with no tank. A Nexus takes half',
    cn: 'Collapse', t2: 'A tower struck by Siege Gate is sundered for 2 rounds: it takes 20% more damage from your side', good: 'Strong vs towers and turtles', bad: 'Weak vs Devour and Kingsfall on the warped group',
    hint: 'Star Gate: Siege Gate. Tap a tile near enemy towers. The stars strike structures too',
    score: me => -.7 * G.U.filter(u => u.o >= 0 && u.o !== me && DEF(u)).length, /* botPickCls gives Siege 1.2 a tower; keep the three roles comparable */
    on: {
      begin: l => { if (l) G.P[l.o].e += 10 },
      hitMul: (l, u, v) => DEF(v) && G.U.includes(l) && (u === l || (!isB(u) && dist(u.pos, l.pos) <= 2)) ? 1.25 : undefined,
      dealMul: (l, v) => l && v.msun && v.msun.o === l.o && G.round < v.msun.r ? M_SUNDER : undefined, /* Collapse: towers only */
      ultCast: (l, k) => { mGate(l, k, { r: 2, d: 20, wall: 1 }); return true },
      bot: (l, S1, foes) => { const defs = foes.filter(DEF), hot = foes.filter(f => !isB(f) && !isLev(f)); if (!defs.length || gang(l).length < 3 || l.hp < l.mx * .6) return;
        const sc = k => defs.filter(b => dist(b.pos, k) <= 2).reduce((s, b) => s + (b.k === 'b_core' ? 2 : 3) + (b.hp < 20 * S * tierOf('mlord', 'ult') ? 3 : 0), 0) + hot.filter(f => dist(f.pos, k) <= 2).length * 2 - (G.U.some(v => isLev(v) && awake() && dist(v.pos, k) <= 3) ? 9 : 0);
        const b = S1.filter(k => defs.some(d => dist(d.pos, k) <= 2)).sort((a, c) => sc(c) - sc(a))[0]; return b !== undefined && sc(b) >= 5 ? b : undefined }, /* else the race default */
    } },
  m_blink: { rc: 'mage', n: 'Starblade', tag: 'Carry · Assassin', role: 'Assassin', ult: 'blink',
    t1: 'Your Lord hits warriors and Lords 15% harder', un: 'Blink Strike', ut: 'Only your Lord steps through, to a free tile within 8. One star falls on every enemy beside her: 8,160 (11,040 in mid game, 15,360 in late game) and a stun. She can still attack this turn. Towers in reach of the landing tile fire at once',
    cn: 'Event Horizon', t2: 'Your units\' attacks hit stunned enemies 30% harder. Each enemy Blink Strike stuns heals your Lord 3,000 (path heal, at most 4,000 a round)', good: 'Strong vs backline carries and wounded Lords', bad: 'Weak vs towers and spread out armies',
    hint: 'Star Gate: Blink Strike. Tap a free tile within 8. The star hits every enemy beside it',
    score: me => G.U.some(u => u.k === 'lord' && u.o !== me && u.hp < u.mx * .5) ? 1.5 : 0,
    on: {
      hitMul: (l, u, v) => (u === l && !isB(v) ? 1.15 : 1) * (topOn(l) && v.st && !isB(v) ? 1.3 : 1), /* Event Horizon: basic attacks only, never a second ult */
      spots: l => G.t.map((x, i) => i).filter(i => G.t[i] === LAND && !at(i) && dist(i, l.pos) <= M_BLINK_R),
      ultCast: (l, k) => { mGate(l, k, { r: 1, d: M_BLINK, self: 1 }); return true },
      bot: (l, S1, foes) => { const d = M_BLINK * S * tierOf('mlord', 'ult'), hot = foes.filter(f => !isB(f) && !isLev(f) && !(f.wing > 0)), defs = foes.filter(b => DEF(b) && aim(b, l));
        const sc = k => { const n = hot.filter(f => dist(f.pos, k) === 1); if (!n.length) return -1; const dg = defs.filter(b => dist(b.pos, k) <= KIND[b.k].r).reduce((s, b) => s + KIND[b.k].d * tierOf(b.k, 'tw') * (b.fort ? FORT_POW : 1) * 2, 0);
          if (dg >= l.hp * .6) return -1; return n.reduce((s, f) => s + (f.k === 'lord' ? (f.hp <= d ? 1e6 : 40 + 40 * (1 - f.hp / f.mx)) : (KIND[f.k].p || 100) / 30 * (f.hp <= d ? 2 : 1)), 0) - 30 * dg / l.hp };
        const b = S1.map(k => [sc(k), k]).sort((a, c) => c[0] - a[0])[0]; return b && b[0] >= 8 ? b[1] : null },
    } },
  m_chrono: { rc: 'mage', n: 'Chronomancer', tag: 'Support · Control', role: 'Support', ult: 'stasis',
    t1: 'At the start of your turn the most wounded ally within 3 tiles of your Lord heals 2,000, more in mid and late game', un: 'Stasis Gate', ut: 'Star Gate with weaker stars: 4,080 (5,520 in mid game, 7,680 in late game) and a stun. Every unit that steps through gets a 3,000 shield until your next turn',
    cn: 'Time Ward', t2: 'Casting Stasis Gate gives back 15 energy and shields your Lord for 8,000 until your next turn', good: 'Strong vs melee rushes and assassins', bad: 'Weak vs towers and true damage, which ignore shields',
    hint: 'Star Gate: Stasis Gate. Tap where your company should appear. Each one is shielded',
    score: me => Math.min(2, .3 * G.U.filter(u => u.o >= 0 && u.o !== me && !isB(u) && u.k !== 'lord' && KIND[u.k].r <= 1).length),
    on: {
      begin: (l, L) => { if (l) l.mcw = 0; if (!G.U.includes(l)) return; const t = L.filter(u => u !== l && u.hp < u.mx && dist(u.pos, l.pos) <= 3).sort((a, b) => a.hp / a.mx - b.hp / b.mx)[0];
        if (t) { const h = Math.min(Math.round(M_HEAL * S * tierU(t, 'hp')), t.mx - t.hp); t.hp += h; ev('heal', { u: t.id, d: h }) } },
      round: l => { if (l && G.round >= CURSE && !built(l.o, 'b_core').length && l.mcw) l.sh = Math.max(0, (l.sh || 0) - l.mcw); if (l) l.mcw = 0 }, /* the Curse is never reduced: path shields on a Nexus-less Lord fade before it bleeds */
      ultCast: (l, k) => { mGate(l, k, { r: 2, d: 12, sh: M_SH }); if (topOn(l) && G.U.includes(l)) { G.P[l.o].e += 15; l.sh = Math.max(l.sh || 0, 20 * S); l.mcw = Math.max(l.mcw || 0, 20 * S); ev('ward', { u: l.id }); ev('stun', { u: l.id, s: 'Time Ward' }) } return true },
      bot: (l, S1, foes) => { const hot = foes.filter(f => !isB(f) && !isLev(f)), sc = k => hot.filter(f => dist(f.pos, k) <= 2).length * 2 + hot.filter(f => f.k === 'lord' && dist(f.pos, k) <= 2).length * 3;
        const b = S1.filter(k => hot.some(f => dist(f.pos, k) <= 2) && !G.U.some(v => isLev(v) && awake() && dist(v.pos, k) <= 3)).sort((a, c) => sc(c) - sc(a))[0]; return b !== undefined && sc(b) >= 3 ? b : undefined }, /* the stun is the prize: a lower bar than the race default, else the default */
    } },
});
/* Star Gate variants. o.r: starfall radius, o.d: damage in S x mlord ult tier, o.self: only the Lord steps through, keeps her attack and
   trips towers in reach of the landing tile (like the Blood Gate), o.wall: the stars also hit towers and the Nexus with no untanked cut
   (a Nexus keeps exactly NEX_NOCUT), o.sh: flat shield on every unit that stepped through (u.sh, gone at your next turn) */
const M_BLINK_R = 8, M_SUNDER = 1.2, M_BLINK = 24, M_HEAL = 5, M_SH = 7.5 * S; /* sims: Blink 30, heal 7.5 and shield 10 x S won 52% of seats; trimmed once */
function mWall(u, v, d) { const tk = v.k === 'b_core' && (G.U.some(x => tanks(x, v, u.o)) || (dist(u.pos, v.pos) <= KIND[v.k].r && aim(v, u))); NOCUT = 1; try { return hurt(v, d * (tk ? NEX_NOCUT : 1), u.o, 1) } finally { NOCUT = 0 } } /* same rule as aWall */
function mGate(u, k, o) { const me = u.o, tier = tierOf('mlord', 'ult'), m = (u.x2 ? 2 : 1) * weak(u), from = u.pos, c = clsOf(u);
  const movers = o.self ? [u] : gang(u).sort((a, b) => (b === u) - (a === u)), spots = [k, ...NB[k], ...NB[k].flatMap(i => NB[i])].filter((i, n, a) => a.indexOf(i) === n && G.t[i] === LAND && !at(i));
  const fall = G.U.filter(v => foe(u, v) && (o.wall ? !isB(v) || DEF(v) : !isB(v)) && dist(v.pos, k) <= o.r);
  const e = EV[EV.length - 1]; if (e?.t === 'ult') { e.fall = fall.map(v => [v.id, v.pos]); if (o.self) e.hits = [[u.id, from]] }
  for (const a of movers) { const to = spots.shift(); if (to === undefined) break; a.pos = to; if (a.load) a.load.pos = to; ev('warp', { u: a.id, k: to }); if (o.sh) { a.sh = Math.max(a.sh || 0, o.sh); if (a === u) u.mcw = Math.max(u.mcw || 0, o.sh); ev('ward', { u: a.id }) } }
  ev('fx', { k: 'starfall', at: k, pts: fall.map(v => v.pos), warped: movers.map(a => a.id), path: G.P[me].cls });
  let st = 0;
  for (const v of fall) { if (!G.U.includes(v) || G.over !== null) continue;
    if (isB(v)) { mWall(u, v, o.d * S * tier * m); if (topOn(u) && c?.ult === 'siege' && G.U.includes(v) && KIND[v.k]?.tower) { v.msun = { o: me, r: G.round + 2 }; ev('stun', { u: v.id, s: 'Sundered' }) } continue }
    hurt(v, o.d * S * tier * m, me, 1); if (G.U.includes(v) && !isLev(v) && !(v.wing > 0)) { v.st = 1; v.at = 99; ev('stun', { u: v.id, s: 'Stunned' }); st++ } }
  if (o.self && G.over === null && G.U.includes(u)) { if (topOn(u) && st) healCls(u, st * 7.5 * S); u.at = Math.max(0, (u.at || 0) - 1); tripwire(u, [from, u.pos]) } }
/* === /ASC: mage === */

/* === ASC: dino === */
Object.assign(CLS, {
  z_titan: { rc: 'dino', n: 'Titan', tag: 'Siege · Tank', role: 'Siege', hp: 1.1, arm: 1.5 * S, ult: 'quake',
    t1: 'Lord life +10%, armor +600', un: 'Quake', ut: 'Devour also shakes every enemy structure within 2 tiles of your Lord for 6,600 (9,600 in mid game, 12,600 in late game), full even with no tank. A Nexus takes half. Your Lord heals half the damage dealt to structures',
    cn: 'Unmovable', t2: 'Stuns no longer hold your Lord. Towers and the Nexus hit your Lord 25% softer', good: 'Strong vs towers, turtles and stuns', bad: 'Weak vs kiting and damage that ignores armor (rain, Damnation)',
    hint: 'Devour: Quake. Tap a red enemy or structure within 2 tiles',
    score: me => army(me).length >= 4 ? 1 : 0,
    on: {
      spots: l => { const L = G.U.filter(v => v.o >= 0 && v.o !== l.o && dist(l.pos, v.pos) <= 2).map(v => v.pos); return L.length ? L : undefined }, /* Devour's targets plus enemy structures within 2 */
      ultCast: (l, k, hits, id) => { if (id === 'zlord') quake(l) }, /* then the normal Devour runs */
      begin: l => { if (topOn(l) && G.U.includes(l) && l.mv >= 99 && l.at >= 99) { l.mv = 0; l.at = 0; ev('stun', { u: l.id, s: 'Unmovable' }); say(`${name(l)} shrugs off the stun`) } }, /* Unmovable: begin() left a stunned Lord at 99 */
      takeMul: (l, v) => v === l && topOn(l) && DEF(SRC) ? .75 : undefined,
      bot: (l, S1, foes) => foes.some(v => (DEF(v) || v.k === 'lord') && dist(l.pos, v.pos) <= 2) || foes.filter(v => !isB(v) && dist(l.pos, v.pos) <= 2).length >= 2 ? S1[0] : null, /* hold Quake for a structure, a Lord or 2 warriors */
      march: (l, foes) => { const D = foes.filter(DEF); return topOn(l) && D.length && army(l.o).length >= 4 && l.hp > l.mx * .7 ? D : undefined }, /* late game: a healthy Titan with an army walks on enemy towers and the Nexus */
    } },
  z_apex: { rc: 'dino', n: 'Apex Predator', tag: 'Carry · Assassin', role: 'Assassin', ult: 'pounce',
    t1: 'Your Lord hits warriors and Lords 20% harder. Every kill by your Lord heals her 2,000 (2,800 in mid game, 3,600 in late game)', un: 'Pounce', ut: 'Your Lord leaps to an empty tile within 4, then roars: eats the 2 toughest enemy warriors within 2 tiles, hits enemy Lords within 2 for 6,600 (more in mid and late game) and stuns every enemy within 3. Towers see her land',
    cn: 'Blood Frenzy', t2: 'Devour also hits enemy Lords for 21% of the life they have lost. Every warrior eaten gives your Lord 10% more damage until the end of your next turn', good: 'Strong vs clumped armies and wounded Lords', bad: 'Weak vs towers, spread out warriors and stuns',
    hint: 'Devour: Pounce. Tap an empty tile within 4 to leap there, or your Lord to roar in place',
    score: me => Math.min(3, G.U.filter(v => v.o >= 0 && v.o !== me && !isB(v) && v.k !== 'lord' && G.U.some(w => w !== v && w.o === v.o && !isB(w) && dist(w.pos, v.pos) <= 2)).length / 3),
    on: {
      hitMul: (l, u, v) => u === l && !isB(v) ? 1.2 : undefined,
      dmg: (l, u) => u === l && l.fr && G.round <= l.fr.r + 1 ? 1 + .1 * l.fr.n : undefined,
      kill: l => { if (SRC === l && G.U.includes(l)) healCls(l, Math.round(5 * S * TIER.all.hp[phaseOf(G.round)])) },
      spots: l => G.t.map((x, k) => k).filter(k => G.t[k] === LAND && (k === l.pos || !at(k)) && dist(k, l.pos) <= 4),
      ultCast: (l, k) => { pounce(l, k); return true },
      bot: (l, S1, foes) => { const me = l.o, hp = l.hp, defs = foes.filter(b => DEF(b) && aim(b, l)), val = k => {
          const dg = defs.filter(b => dist(k, b.pos) <= KIND[b.k].r).reduce((s, b) => s + KIND[b.k].d * tierOf(b.k, 'tw') * (b.fort ? FORT_POW : 1) * (dist(l.pos, b.pos) > KIND[b.k].r ? 2 : 1), 0); if (dg > hp * .3) return -1;
          const P = G.U.filter(v => v.o >= 0 && v.o !== me && !isLev(v) && !isB(v) && v.k !== 'lord' && !(v.wing > 0) && dist(k, v.pos) <= 2).sort((a, b) => b.hp - a.hp).slice(0, 2);
          let s = P.reduce((t, v) => t + (KIND[v.k].p || 100) + v.hp / 40, 0) - dg / 20;
          for (const v of foes) if (v.k === 'lord' && dist(k, v.pos) <= 2) s += v.hp < v.mx * .4 ? 1500 : 600; else if (!isB(v) && dist(k, v.pos) <= 3) s += 40;
          if (G.U.some(v => isLev(v) && awake() && dist(v.pos, k) <= 2 + BOSS_WALK)) s -= 400; return s };
        const b = S1.map(k => [val(k), k]).sort((a, c) => c[0] - a[0] || dist(a[1], l.pos) - dist(c[1], l.pos))[0]; return b && b[0] >= 250 ? b[1] : null },
    } },
  z_nest: { rc: 'dino', n: 'Nest Matriarch', tag: 'Support', role: 'Support', ult: 'brood',
    t1: 'Your warriors within 3 tiles of your Lord take 20% less damage from blows (not from towers or the Nexus) and heal 1,600 at the start of your turn (more in mid and late game)', un: 'Brood Roar', ut: 'Tap your Lord. She eats only the toughest enemy warrior within 2 tiles, heals every ally within 3 tiles for 6,600 (9,600 in mid game, 12,600 in late game), hits enemy Lords within 2 and stuns every enemy within 3',
    cn: 'Hatching Season', t2: 'At the start of your turn a Raptor hatchling joins beside your Lord while you have fewer than 2. Hatchlings never tank towers and are worth only 50 gold', good: 'Strong vs long fights and poke', bad: 'Weak vs Lord burst and armor-piercing damage',
    hint: 'Devour: Brood Roar. Tap your Lord to roar and heal allies within 3 tiles',
    on: {
      takeMul: (l, v) => v !== l && !isB(v) && SRC && !DEF(SRC) && G.U.includes(l) && dist(v.pos, l.pos) <= 3 ? .8 : undefined, /* Mother's Ward: not on tower or Nexus true damage, nor turn-start ticks */
      begin: (l, L) => { if (!G.U.includes(l)) return; for (const u of L) if (u !== l && dist(u.pos, l.pos) <= 3 && u.hp < u.mx) { const h = Math.min(Math.round(4 * S * tierU(u, 'hp')), u.mx - u.hp); u.hp += h; ev('heal', { u: u.id, d: h }) }
        if (topOn(l) && mine(l.o).filter(u => u.hatch).length < 2) { const k = nearFree(l); if (k !== undefined) { const u = add('z_jung', l.o, k); u.wild = 1; u.hatch = 1; u.mv = 99; u.at = 99; ev('spawn', { u: u.id }); ev('stun', { u: u.id, s: 'Hatchling' }); say(`A Raptor hatched for ${G.P[l.o].n}`) } } }, /* Hatching Season */
      spots: l => [l.pos],
      ultCast: l => { brood(l); return true },
      bot: (l, S1, foes) => { const me = l.o, H = 15 * S * tierOf('zlord', 'ult'), heal = army(me).filter(a => dist(a.pos, l.pos) <= 3).reduce((s, a) => s + Math.min(a === l ? CLS_HEAL - (l.hr?.r === G.round ? l.hr.n : 0) : H, a.mx - a.hp), 0);
        const eat = G.U.some(v => v.o >= 0 && v.o !== me && !isLev(v) && !isB(v) && v.k !== 'lord' && !(v.wing > 0) && dist(v.pos, l.pos) <= 2), lords = foes.some(v => v.k === 'lord' && dist(v.pos, l.pos) <= 2), stun = foes.filter(v => !isB(v) && dist(v.pos, l.pos) <= 3).length;
        return heal >= 8 * S || eat || lords || stun >= 2 ? l.pos : null },
    } },
});
/* Devour from where the Lord stands: eats up to n enemy warriors within 2 (toughest first), hits enemy Lords within 2 (plus extra(v)), stuns every enemy within 3. Returns how many were eaten */
function zRoar(u, n, extra) { const me = u.o, P = prey(u).filter(v => v.o >= 0).sort((a, b) => b.hp - a.hp).slice(0, n); let gain = 0, ate = 0;
  for (const v of P) { if (G.over !== null || !G.U.includes(v)) continue; gain += Math.max(0, v.hp); hurt(v, TOP_HIT, me, 0, 'doom', 'Devoured'); if (!G.U.includes(v)) ate++ }
  for (const v of roarAt(u)) { if (G.over !== null || !G.U.includes(v)) continue; const p0 = v.pos; if (v.k === 'lord' && dist(u.pos, v.pos) <= 2) hurt(v, (15 * S * (u.x2 ? 2 : 1) * tierOf('zlord', 'ult') + (extra ? extra(v) : 0)) * weak(u), me, 1); if (G.U.includes(v) && v.pos === p0 && !(v.wing > 0)) { v.st = 1; v.at = 99; ev('stun', { u: v.id, s: 'Stunned' }) } }
  const h = Math.min(gain, u.mx - u.hp); if (h > 0 && G.U.includes(u)) { u.hp += h; ev('heal', { u: u.id, d: h }) } return ate }
/* the last ult event, so a path that moves its Lord can correct what the VFX sees */
const zUltEv = () => { for (let i = EV.length - 1; i >= 0; i--) if (EV[i].t === 'ult') return EV[i] };
/* Quake (Titan ult): enemy structures within 2 take the Devour Lord hit, uncut (a Nexus half); the Lord heals half of it (CLS_HEAL cap) */
function quake(u) { const me = u.o, d = 15 * S * (u.x2 ? 2 : 1) * tierOf('zlord', 'ult') * weak(u); let dealt = 0;
  for (const b of G.U.filter(b => isB(b) && b.o >= 0 && b.o !== me && dist(b.pos, u.pos) <= 2)) { if (G.over !== null || !G.U.includes(b)) continue; ev('boom', { k: b.pos, from: u.pos, par: 1, quake: 1 }); NOCUT = 1; try { dealt += hurt(b, d * (b.k === 'b_core' ? NEX_NOCUT : 1), me, 1) } finally { NOCUT = 0 } }
  if (dealt > 0) healCls(u, Math.round(dealt / 2)) }
/* Pounce (Apex Predator ult): leap up to 4 tiles (towers see the landing), then a Devour that eats at most 2. Blood Frenzy at round 16 */
function pounce(u, k) { const from = u.pos, e = zUltEv(), top = topOn(u);
  if (k !== from) { ev('move', { u: u.id, path: [from, k], leap: 1 }); u.pos = k; tripwire(u, [from, k]); if (!G.U.includes(u) || u.pos !== k || G.over !== null) return }
  if (e) { e.leap = from; e.from = k; e.hits = prey(u).filter(v => v.o >= 0).sort((a, b) => b.hp - a.hp).slice(0, 2).map(v => [v.id, v.pos]); e.fall = roarAt(u).map(v => [v.id, v.pos]) }
  const n = zRoar(u, 2, top ? v => .1 * tierOf('zlord', 'ult') * Math.max(0, v.mx - v.hp) : null);
  if (top && n) { u.fr = { n: Math.min(3, (u.fr && G.round <= u.fr.r + 1 ? u.fr.n : 0) + n), r: G.round }; ev('stun', { u: u.id, s: `Frenzy +${u.fr.n * 10}%` }) } }
/* Brood Roar (Nest Matriarch ult): eats one, heals allies within 3 (the Lord through CLS_HEAL), roars as Devour */
function brood(u) { const me = u.o, H = 15 * S * tierOf('zlord', 'ult'), e = zUltEv(); if (e) e.hits = prey(u).filter(v => v.o >= 0).sort((a, b) => b.hp - a.hp).slice(0, 1).map(v => [v.id, v.pos]); zRoar(u, 1);
  for (const a of army(me)) if (G.U.includes(u) && dist(a.pos, u.pos) <= 3 && a.hp < a.mx) { if (a === u) healCls(a, H); else { const h = Math.min(H, a.mx - a.hp); a.hp += h; ev('heal', { u: a.id, d: h }) } } }
/* === /ASC: dino === */

/* === ASC: fish === */
Object.assign(CLS, {
  f_tide: { rc: 'fish', n: 'Tidebreaker', tag: 'Siege', role: 'Siege', hp: 1.1, ult: 'surge',
    t1: 'Lord life +10%. While your rain falls your Lord takes 15% less damage from blows (not from towers or the Nexus)', un: 'Storm Surge', ut: 'The rain also soaks every enemy tower and Nexus one layer: 600 a round per layer (more in mid and late game), full even with no tank. An untanked Nexus takes half. At 3 layers a structure floods for 4,000 and stays dry for 1 round',
    cn: 'Drowned Walls', t2: 'Your side deals 20% more damage to soaked structures', good: 'Strong vs towers and turtles', bad: 'Weak vs Lord burst: the rain kills slowly',
    hint: 'Primordial Rain: Storm Surge. Tap any red enemy. Enemy towers and the Nexus are soaked too',
    on: {
      takeMul: (l, v) => v === l && G.rain?.o === l.o && SRC && !DEF(SRC) ? .85 : undefined, /* Coral Shell: your own rain; not on tower or Nexus true damage */
      begin: l => { if (G.rain?.o !== l.o) for (const b of G.U) if (b.surge?.by === l.o) delete b.surge }, /* layers wash off the moment the rain stops */
      ultCast: (l, k, hits, id) => { if (id === 'flord') surge(l) }, /* then the normal rain runs */
      round: l => { const me = l.o, on = !!G.rain && G.rain.o === me; for (const b of G.U.filter(b => b.surge?.by === me)) { if (!on) { delete b.surge; continue } if (G.over === null && G.U.includes(b)) tideHit(b, 1.5 * S * b.surge.n * tierOf('flord', 'ult'), me) } }, /* structures soak once a round while the rain lasts */
      dealMul: (l, v) => topOn(l) && surged(v, l.o) && !(NOCUT && v.k === 'b_core') ? 1.2 : undefined, /* Drowned Walls; an uncut blow on a Nexus stays at NEX_NOCUT */
    } },
  f_abyss: { rc: 'fish', n: 'Abyssal Hunter', tag: 'Carry · Assassin', role: 'Assassin', ult: 'mark',
    t1: 'Your Lord hits 15% harder for each layer of rain soaking the target', un: 'Marked Tide', ut: 'Tap an enemy: it is soaked 2 layers at once. Every other enemy is soaked 1 layer as usual',
    cn: 'Feeding Frenzy', t2: 'Your Lord hits warriors and Lords below half life 50% harder. When your rain floods an enemy your Lord heals 4,000', good: 'Strong vs tanks and armored Lords', bad: 'Weak vs flyers, dodges and shields',
    hint: 'Primordial Rain: Marked Tide. Tap the enemy to soak 2 layers',
    score: me => G.P.some((p, i) => i !== me && p.alive && CLS[p.cls]?.role === 'Siege') ? 1.5 : 0,
    on: {
      hitMul: (l, u, v) => u === l && !isB(v) ? (1 + .15 * (v.soak?.n || 0)) * (topOn(l) && v.o >= 0 && v.hp < v.mx / 2 ? 1.5 : 1) : undefined, /* Scent of Blood, Feeding Frenzy */
      ultCast: (l, k, hits, id) => { if (id === 'flord') markTide(l, at(k), hits) }, /* one extra layer on the target, then the normal rain */
      spots: l => soakable(l).filter(v => !dry(v)).map(v => v.pos), /* a dry enemy cannot take the mark */
      bot: (l, S1) => { const T = S1.map(at).filter(v => v && !dry(v)), w = v => (v.k === 'lord' ? 1e5 : (KIND[v.k].p || 100) * 10) + (v.soak?.n === 1 ? 2e5 : !v.soak ? 5e4 : -1e5) - dist(v.pos, l.pos) * 100; return T.length ? T.sort((a, b) => w(b) - w(a))[0].pos : null }, /* the mark floods a 1-layer target; a 2-layer one floods anyway */
    } },
  f_oracle: { rc: 'fish', n: 'Tide Oracle', tag: 'Support · Control', role: 'Support', ult: 'monsoon',
    t1: 'While your rain falls, every unit of yours within 3 tiles of your Lord heals 800 at the start of your turn (more in mid and late game)', un: 'Monsoon', ut: 'Your rain lasts 4 turns instead of 3',
    cn: 'Undertow', t2: 'A flood from your rain also stuns its victim for a turn and hits 50% harder', good: 'Strong vs long fights and fast raiders', bad: 'Weak vs burst and siege: the rain kills slowly',
    hint: 'Primordial Rain: Monsoon. Tap any red enemy. The rain lasts 4 turns',
    on: {
      begin: (l, L) => { if (!G.rain || G.rain.o !== l.o || !G.U.includes(l)) return; for (const u of L) if (u.hp < u.mx && dist(u.pos, l.pos) <= 3) { const h = Math.round(2 * S * tierU(u, 'hp')); if (u === l) healCls(l, h); else { const d = Math.min(h, u.mx - u.hp); u.hp += d; ev('heal', { u: u.id, d }) } } }, /* Healing Rain */
      ultCast: (l, k, hits, id) => { if (id !== 'flord') return; monsoon(l, hits); return true },
    } },
});
/* Storm Surge and Drowned Walls hits on a structure: no untanked cut, a Nexus keeps NEX_NOCUT */
const surged = (b, me) => G.rain?.o === me && b.surge?.by === me;
const tideHit = (b, d, me) => { NOCUT = 1; try { return hurt(b, d, me, 1) } finally { NOCUT = 0 } };
/* Storm Surge (Tidebreaker ult): every enemy tower and Nexus gains a layer (b.surge, apart from u.soak so begin() never ticks it); 3 layers flood */
function surge(u) { const me = u.o, t = tierOf('flord', 'ult');
  for (const b of G.U.filter(b => DEF(b) && b.o >= 0 && b.o !== me)) { if (G.over !== null || !G.U.includes(b) || dry(b)) continue; const n = Math.min(3, (surged(b, me) ? b.surge.n : 0) + 1); b.surge = { n, by: me }; ev('venom', { u: b.id, s: `Soaked ×${n}` });
    if (n >= 3) { b.dry = { r: G.round + 1, t: G.turn }; ev('boom', { k: b.pos, from: b.pos, par: 1, flood: 1 }); ev('stun', { u: b.id, s: 'Flooded' }); try { tideHit(b, 10 * S * t, me) } finally { delete b.surge } } } }
/* Marked Tide (Abyssal Hunter ult): the target gets one layer before the rain adds its own. Feeding Frenzy heals on a flood */
function markTide(u, t, hits) { if (t && hits.includes(t)) t.soak = { n: Math.min(3, (t.soak?.n || 0) + 1), by: u.o };
  if (topOn(u) && hits.some(v => (v.soak?.n || 0) + 1 >= 3)) healCls(u, 10 * S) }
/* Monsoon (Tide Oracle ult): the normal rain, 5 turns long. Undertow at round 16: a flood also stuns and hits 50% harder */
function monsoon(u, hits) { const me = u.o, t = tierOf('flord', 'ult'), top = topOn(u); G.rain = { o: me, t: 4 }; ev('rain', { on: 1 });
  for (const v of hits) { if (G.over !== null || !G.U.includes(v)) continue; const n = Math.min(3, (v.soak?.n || 0) + 1); v.soak = { n, by: me }; ev('venom', { u: v.id, s: `Soaked ×${n}` });
    if (n >= 3) { delete v.soak; v.dry = { r: G.round + 1, t: G.turn }; G.rain.flood = 1; ev('boom', { k: v.pos, from: v.pos, par: 1, flood: 1 }); ev('stun', { u: v.id, s: 'Flooded' }); const p0 = v.pos; hurt(v, 10 * S * t * (top ? 1.5 : 1), me, 1);
      if (top && G.U.includes(v) && v.pos === p0 && !(v.wing > 0)) { v.st = 1; v.at = 99; ev('stun', { u: v.id, s: 'Stunned' }) } } } }
/* === /ASC: fish === */

/* === ASC: fairy === */
Object.assign(CLS, {
  y_briar: { rc: 'fairy', n: 'Briar Warden', tag: 'Siege · Tank', role: 'Siege', hp: 1.15, ult: 'root',
    t1: 'Lord life +15%. Your Lord regrows 2,520 life at the start of your turn (3,240 in late game)', un: 'Briar Fortress', ut: 'Instead of flying, your Lord takes root for 3 turns: she cannot walk, takes 50% less damage, from towers and the Nexus too, and still tanks towers. Enemies beside her take 2,900 at the start of your turn (3,800 in late game)',
    cn: 'Thornwall', t2: 'While your Lord is rooted, allies within 2 tiles heal 1,500 each turn and enemy towers within 3 tiles hit your units 30% softer', good: 'Strong vs towers and melee divers', bad: 'Weak vs Damnation, kiting and Sky Raid',
    hint: 'Fae Flight: Briar Fortress. Tap your Lord to take root',
    score: me => -1.5,
    on: {
      begin: (l, L) => briarTurn(l, L),
      takeMul: (l, v) => { const tw = SRC && DEF(SRC), wall = topOn(l) && l.root > 0 && G.U.includes(l) && tw && KIND[SRC.k].tower && dist(SRC.pos, l.pos) <= 3 ? .7 : 1;
        if (v === l && l.root > 0) return Math.min(wall, BRIAR_DR); return wall < 1 ? wall : undefined }, /* root halves every blow but the Curse (towers too, still true damage); Thornwall never stacks on top */
      ultCast: (l, k, hits, id) => { if (id !== 'ylord') return; l.root = BRIAR_T; l.rootAt = l.pos; ev('ward', { u: l.id }); ev('stun', { u: l.id, s: 'Rooted' }); say(`${name(l)} took root`); return true },
      bot: (l, S1, foes) => { if (l.root > 0) return null; const nearDef = foes.some(b => DEF(b) && dist(b.pos, l.pos) <= KIND[b.k].r), mates = army(l.o).filter(a => a !== l && dist(a.pos, l.pos) <= 3).length,
          close = foes.filter(f => !isB(f) && !isLev(f) && dist(f.pos, l.pos) <= 2).length; return (nearDef && mates >= 2) || close >= 2 || (close && l.hp < l.mx * .6) ? l.pos : null },
      march: (l, foes) => G.round >= ASC_PICK && army(l.o).length >= 4 && l.hp > l.mx * .65 ? foes.filter(f => KIND[f.k]?.tower || (f.k === 'b_core' && topOn(l))) : undefined,
    } },
  y_moon: { rc: 'fairy', n: 'Moonblade', tag: 'Carry · Assassin', role: 'Assassin', ult: 'moon',
    t1: 'Your Lord dodges 25% of blows from warriors and Lords. Not towers, the Nexus or the Curse', un: 'Moonstrike', ut: 'Fae Flight lasts 2 turns, and while airborne your Lord strikes 40% harder and ignores armor',
    cn: 'Eclipse', t2: 'The first blow your Lord strikes after Moonstrike ends is a critical hit', good: 'Strong vs lone Lords and slow tanks', bad: 'Weak vs towers, stuns and crowds',
    hint: 'Fae Flight: Moonstrike. Tap your Lord to take wing and strike harder',
    score: me => G.U.some(u => u.k === 'lord' && u.o !== me && u.hp < u.mx * .6) ? 2 : 0,
    on: {
      takeMul: (l, v) => { if (v !== l || (SRC && isB(SRC)) || Math.random() >= MOON_DODGE) return; ev('ward', { u: l.id }); ev('stun', { u: l.id, s: 'Dodged' }); return 0 }, /* the hit falls to the 100 floor */
      hitMul: (l, u, v) => u === l ? moonHit(l, v) : undefined,
      begin: l => { if (l.ecl === 1 && !(l.wing > 0)) l.ecl = topOn(l) ? 2 : 0 }, /* Eclipse arms the turn she lands */
      ultCast: (l, k, hits, id) => { if (id !== 'ylord') return; l.wing = MOON_T; l.ecl = 1; ev('ward', { u: l.id }); ev('stun', { u: l.id, s: 'Moonstrike' }); return true },
      bot: (l, S1, foes) => { if (l.wing > 0) return null; const prey = foes.filter(f => !isB(f) && !isLev(f) && dist(f.pos, l.pos) <= Math.max(6, G.roll) + 1);
        return prey.some(f => f.k === 'lord' || KIND[f.k].role === 'Carry' || f.hp < f.mx * .5) || (l.hp < l.mx * .5 && foes.some(f => !isB(f) && dist(f.pos, l.pos) <= 4)) ? l.pos : null },
      march: (l, foes) => { if (!(l.wing > 0) || l.hp < l.mx * .35) return; const t = foes.filter(f => !isB(f) && !isLev(f) && dist(f.pos, l.pos) <= 8); return t.length ? t : undefined }, /* airborne: go for the kill */
    } },
  y_queen: { rc: 'fairy', n: 'Glade Queen', tag: 'Support', role: 'Support', dodge: .35, ult: 'sanct',
    t1: 'Warriors within 2 tiles of your Lord dodge 35% of hits. Allies beside your Lord heal 1,200 each turn', un: 'Sanctuary', ut: 'Cast on any ally within 3 tiles, your Lord too: untouchable for 2 turns, a Lord for 3. Allies within 2 tiles of it heal 3,000. An untouchable warrior cannot tank towers',
    cn: 'Fairy Ring', t2: 'Sanctuary also makes the allies beside its target untouchable for 1 turn', good: 'Strong vs assassins and Damnation', bad: 'Weak vs siege: towers fall no matter who lives',
    hint: 'Sanctuary. Tap an ally within 3 tiles to make it untouchable',
    on: {
      begin: (l, L) => { if (!G.U.includes(l)) return; for (const u of L) if (u !== l && dist(u.pos, l.pos) === 1 && u.hp < u.mx) { const h = Math.min(3 * S, u.mx - u.hp); u.hp += h; ev('heal', { u: u.id, d: h }) } },
      spots: l => army(l.o).filter(a => dist(a.pos, l.pos) <= 3).map(a => a.pos),
      ultCast: (l, k) => { sanctuary(l, at(k)); return true },
      bot: (l, S1, foes) => { const me = l.o, H = 7.5 * S * tierOf('ylord', 'ult'), val = t => { if (!t || t.wing > 0) return -1; let v = army(me).filter(a => dist(a.pos, t.pos) <= 2).reduce((s, a) => s + Math.min(H, a.mx - a.hp), 0) / 1000;
          if (t === l) v += l.hp < l.mx * .5 || (l.hp < l.mx * .7 && foes.some(f => !isB(f) && dist(f.pos, l.pos) <= 4)) ? 30 : 0; else if (t.hp < t.mx * .4 && foes.some(f => !isB(f) && dist(f.pos, t.pos) <= 5)) v += KIND[t.k].p / 40; return v };
        const t = S1.map(at).sort((a, b) => val(b) - val(a))[0]; return val(t) >= 8 ? t.pos : null },
    } },
});
/* Sanctuary (Glade Queen ult): the target is untouchable 2 turns (a Lord 3), allies within 2 heal; Fairy Ring adds 1 turn on its neighbours */
function sanctuary(u, t) { const me = u.o, H = 7.5 * S * tierOf('ylord', 'ult'), win = (a, n) => { a.wing = Math.max(a.wing || 0, n); ev('ward', { u: a.id }); ev('stun', { u: a.id, s: 'Sanctuary' }) };
  win(t, t === u ? 3 : 2); if (topOn(u)) for (const a of army(me)) if (a !== t && dist(a.pos, t.pos) === 1) win(a, 1);
  for (const a of army(me)) if (dist(a.pos, t.pos) <= 2 && a.hp < a.mx) { if (a === u) healCls(a, H); else { const h = Math.min(H, a.mx - a.hp); a.hp += h; ev('heal', { u: a.id, d: h }) } }
  say(`${name(t)} is under Sanctuary`) }
/* Briar Warden: Heartwood regrows 2,000 x life tier through healCls. Briar Fortress roots the Lord 3 turns (u.root ticks down as her turn opens,
   like Fae Flight): no walk, thorns 2,000 x ult tier on adjacent enemies, Thornwall heals allies within 2 for 1,500.
   A root ends early if she is moved (Blood Gate, Phoenix Feather) */
const BRIAR_T = 3, BRIAR_DR = .5, BRIAR_HEAL = 1500;
function briarTurn(l, L) { if (!G.U.includes(l)) return; const me = l.o; healCls(l, Math.round(5 * S * tierU(l, 'hp')));
  if (!(l.root > 0)) return; if (l.pos !== l.rootAt) { l.root = 0; return }
  SRC = l; for (const f of G.U.filter(f => f.o !== me && !isB(f) && !isLev(f) && dist(f.pos, l.pos) === 1)) if (G.over === null && G.U.includes(f)) hurt(f, 5 * S * tierOf('ylord', 'ult'), me, 1, 0, 'Thorns'); SRC = null;
  if (topOn(l)) for (const a of L) if (a !== l && G.U.includes(a) && dist(a.pos, l.pos) <= 2 && a.hp < a.mx) { const h = Math.min(BRIAR_HEAL, a.mx - a.hp); a.hp += h; ev('heal', { u: a.id, d: h }) }
  if (--l.root > 0) l.mv = 99; else { say(`${name(l)} pulls free of her roots`); ev('stun', { u: l.id, s: 'Uprooted' }) } }
/* Moonblade: Moonstep dodges 25% of unit blows (takeMul 0, so the blow falls to the LOW floor). Moonstrike: 2 turns of Fae Flight, Lord hits x1.4 and ignore armor.
   Eclipse (capstone): the first Lord blow after the flight ends is a crit (upgrades the 'atk' event like Riposte) */
const MOON_DODGE = .25, MOON_T = 2, MOON_D = 1.4; /* dodge 25%, not Gemini's 20%: the +1 walk is left out (speed() has no hook), so the dodge carries the passive */
function moonHit(l, v) { const e = EV[EV.length - 1], me = e && e.t === 'atk' && e.u === l.id ? e : null; let m = 1;
  if (l.wing > 0) m = MOON_D + armor(v) / (weapons(l)[0].d * weak(l) * (me?.crit ? CRIT : 1)); /* +40% and the target's armor added back (exact at the middle of the 0.85-1.15 spread) */
  else if (l.ecl === 2) { l.ecl = 0; if (me && !me.crit) { me.crit = 1; m *= CRIT } }
  return m }
/* === /ASC: fairy === */

/* === RACE: puppet === */
/* The Threadbound (research/new-races-proposal-gemini.md 2.6; what was built and why: research/race-puppet.md).
   Loaded Fate: the seat's first die each turn shows at least 3 (Red-String Assassin: 4). On a total roll of 6+ every puppet unit's
   hits gain a flat 600 x the phase's d tier (840 / 1,080), 1,000 with a Crimson Puppet Stage (1,400 / 1,800). The flat part sits in
   weapons(), so the unit panel shows it and a crit multiplies it.
   Self-critique fix (proposal section 5, weakness 3): String-Swapper has no click skill; Rescue Strings fires on its own. The ult never
   calls attack() across sides: a threaded enemy's Puppet Strike is an 'atk' event plus hurt(ally, its weapon damage, puppet seat), so
   kills, damage and gold go to the Threadbound */
const P_FLOOR = 3, P_FLOOR_RAZOR = 4, P_FATE = 1.5, P_FATE_STAGE = 2.5, P_FAN = .5, P_FAN_CAP = 9, P_SNIP = 1.5, P_LORD_R = 2,
  P_MARTYR = .35, P_MARTYR_R = 2, P_TETHER = .4, P_TETHER_R = 2, P_RESCUE = 8 * S, P_RESCUE_R = 3, P_RESCUE_SH = 6,
  P_THEATER = 13, P_THEATER_R = 5, P_CHAIN = 2, P_STRANGLE = 5, P_STAGE_EVERY = 3;
const isP = u => !!u && u.o >= 0 && G.P[u.o]?.rc === 'puppet';
const pOn = () => G.P.some(p => p.rc === 'puppet');
/* Loaded Fate on each die thrown (raw: the die as rolled). Also the per-die path effects: Encore of Blood heals on a natural 6,
   Master of the Loom shields the army when the total first reaches 12 */
function pFate(raw) { const p = G.P[G.turn]; if (p?.rc !== 'puppet') return raw; const l = lordOf(G.turn), c = clsOf(l), first = !(G.dice || []).length, tot0 = first ? 0 : G.roll || 0;
  const n = first ? Math.max(raw, c?.ult === 'cord' ? P_FLOOR_RAZOR : P_FLOOR) : raw, tot = tot0 + n;
  if (l && G.U.includes(l)) { if (n !== raw) ev('stun', { u: l.id, s: 'Loaded Fate' }); if (tot0 < 6 && tot >= 6) ev('stun', { u: l.id, s: 'Fate strings' }) }
  if (raw === 6) clsHook(G.turn, 'six');
  if (tot0 < 12 && tot >= 12) clsHook(G.turn, 'twelve');
  return n }
/* flat damage in weapons(): Loaded Fate on a 6+ total, Six-String Fan on the Needle-Dancer. Only on the seat's own turn */
function pFlat(u) { if (!G || u.o !== G.turn || !(G.roll > 0) || !isP(u)) return 0; const t = TIER.all.d[phaseOf(G.round)]; let a = 0;
  if (G.roll >= 6) a += (built(u.o, 'b_stage').length ? P_FATE_STAGE : P_FATE) * S * t;
  if (u.k === 'p_carry') a += Math.min(G.roll, P_FAN_CAP) * P_FAN * S * t;
  return a }
const pReach = u => u.k === 'lord' && isP(u) ? P_LORD_R : 0;
const pFx = u => u.k === 'lord' && isP(u) ? 'arcane' : undefined;
/* attack() multiplier: Even-Roll Snip; the Seamstress ties her target before the blow lands */
function pHit(u, v) { if (!isP(u)) return 1; if (u.k === 'p_mid' && !isB(v) && v.o >= 0) pTie(u, v); return u.k === 'p_jung' && G.roll % 2 === 0 ? P_SNIP : 1 }
/* Thread Tether: v and the nearest other enemy within 2 are sewn together until the seat's next turn */
const tied = (v, by) => !!v.tie && v.tie.o === by && (G.round < v.tie.r || (G.round === v.tie.r && G.turn < v.tie.t));
function pTie(u, v) { const w = G.U.filter(x => x !== v && x.o >= 0 && x.o !== u.o && !isB(x) && dist(x.pos, v.pos) <= P_TETHER_R).sort((a, b) => dist(a.pos, v.pos) - dist(b.pos, v.pos) || a.hp - b.hp)[0]; if (!w) return;
  const k = { o: u.o, r: G.round + 1, t: G.turn }; v.tie = { ...k, w: w.id }; w.tie = { ...k, w: v.id }; ev('stun', { u: v.id, s: 'Tethered' }); ev('stun', { u: w.id, s: 'Tethered' }) }
/* the hurt() hook, after the tower cut and the path hooks, before armor. Returns the damage left for v, or -1 when the blow went elsewhere */
let P_IN = 0;
function pTake(v, d, by, par, crit, lbl, tru) {
  if (P_IN || crit === 'doom' || lbl === 'Curse' || by === v.o || isLev(v) || !pOn()) return d;
  P_IN = 1; try {
    if (by >= 0 && tied(v, by)) { const w = unit(v.tie.w); if (w && w !== v && tied(w, by)) hurt(w, d * P_TETHER, by, 1, 0, 'Tether') } /* Thread Tether: 40% to the other one */
    if (!isP(v) || (v.k !== 'lord' && v.k !== 'p_carry')) return d;
    if (!tru && d > P_RESCUE) { const s = G.U.filter(x => x.o === v.o && x.k === 'p_sup' && x.swR !== G.round && dist(x.pos, v.pos) <= P_RESCUE_R).sort((a, b) => dist(a.pos, v.pos) - dist(b.pos, v.pos))[0];
      if (s) { pSwap(v, s); P_IN = 0; hurt(s, d, by, par, crit, 'Rescued', tru); return -1 } } /* Rescue Strings */
    const r = v.k === 'lord' && clsOf(v)?.ult === 'hijack' ? P_MARTYR_R + 1 : P_MARTYR_R, t = G.U.filter(x => x.o === v.o && x.k === 'p_tank' && dist(x.pos, v.pos) <= r).sort((a, b) => dist(a.pos, v.pos) - dist(b.pos, v.pos) || b.hp - a.hp)[0];
    if (t) { const x = d * P_MARTYR; hurt(t, x, by, 1, 0, 'Martyr', tru); return d - x } /* Martyr Strings */
    return d } finally { P_IN = 0 } }
/* Rescue Strings: the Swapper and the one it saves trade tiles; the Swapper is shielded 2,400 (more in mid and late game) */
function pSwap(v, s) { const a = v.pos, b = s.pos; s.swR = G.round; ev('move', { u: s.id, path: [b, a], pull: 1 }); ev('move', { u: v.id, path: [a, b], pull: 1 }); v.pos = b; s.pos = a;
  s.sh = Math.max(s.sh || 0, Math.round(P_RESCUE_SH * S * tierU(s, 'hp'))); ev('ward', { u: s.id }); ev('stun', { u: s.id, s: 'Rescue Strings' }); say(`${name(s)} swapped places with ${name(v)}`) }
/* Crimson Puppet Stage: a free Cursed Die every 3 rounds, the first 3 rounds after it is built */
function pStage(b, me) { const p = G.P[me]; if (b.dieR === undefined) { b.dieR = G.round + P_STAGE_EVERY - 1; return } if (G.round < b.dieR) return; b.dieR = G.round + P_STAGE_EVERY;
  if ((p.dice || 0) + (p.inv.die || 0) >= DICE_GAME) return; p.inv.die = (p.inv.die || 0) + 1; ev('stun', { u: b.id, s: 'Cursed Die +1' }); say(`${p.n}'s Puppet Stage carved a Cursed Die`) }
/* Crimson Marionette Theater: any enemy warrior or Lord within 5 (no structures, no Seraphine), threads jump to the 2 enemies nearest it within 2 */
const pSpots = u => G.U.filter(v => v.o >= 0 && v.o !== u.o && !isB(v) && dist(u.pos, v.pos) <= P_THEATER_R).map(v => v.pos);
const pThreads = (u, t, n = 3) => !t ? [] : [t, ...G.U.filter(v => v !== t && v.o >= 0 && v.o !== u.o && !isB(v) && dist(v.pos, t.pos) <= P_CHAIN).sort((a, b) => dist(a.pos, t.pos) - dist(b.pos, t.pos) || a.hp - b.hp).slice(0, n - 1)];
const pHits = (u, k) => { const t = at(k); return !t ? [] : isB(t) ? [t] : pThreads(u, t, clsOf(u)?.ult === 'cord' ? 1 : 3) };
const pUltD = (u, b) => b * S * tierOf('plord', 'ult') * (u.x2 ? 2 : 1) * weak(u);
function pTheater(u, hits) { const me = u.o;
  for (const v of hits) if (G.over === null && G.U.includes(v)) hurt(v, pUltD(u, P_THEATER), me, 1, 0, 'Threaded');
  for (const v of hits) if (G.over === null && G.U.includes(v) && G.U.includes(u)) pStrike(u, v) }
/* Puppet Strike: v hits its nearest ally in its own reach for its own weapon damage, credited to the Threadbound. None in reach: strangled */
function pStrike(u, v, near) { const me = u.o, w = weapons(v)[0], A = near || (w ? G.U.filter(a => a !== v && a.o === v.o && !isB(a) && dist(a.pos, v.pos) <= w.r) : []), ally = A.sort((a, b) => dist(a.pos, v.pos) - dist(b.pos, v.pos) || a.hp - b.hp)[0];
  if (!ally || !w) { ev('stun', { u: v.id, s: 'Strangled' }); hurt(v, pUltD(u, P_STRANGLE), me, 1, 0, 'Strangled'); return 0 }
  ev('atk', { u: v.id, v: ally.id, far: dist(v.pos, ally.pos) > 1, fx: w.fx || null, from: v.pos, to: ally.pos, crit: 0, puppet: 1 }); say(`${name(v)} was made to strike ${name(ally)}`);
  const s0 = SRC; SRC = v; try { hurt(ally, w.d * (.85 + Math.random() * .3), me, 0, 0, 'Puppet Strike') } finally { SRC = s0 } return 1 }
/* bot target for the plain Theater: thread damage, kills, and the blows the survivors land on their own side */
function pTheaterVal(l, t, n = 3) { const d = pUltD(l, P_THEATER), T = pThreads(l, t, n); let s = 0;
  for (const v of T) { const k = d >= v.hp; s += Math.min(d, v.hp) * (v.k === 'lord' ? 1.5 : 1) + (k ? (v.k === 'lord' ? 1e6 : (KIND[v.k].p || 100) * 10) : 0);
    if (!k) { const w = weapons(v)[0]; s += w && G.U.some(a => a !== v && a.o === v.o && !isB(a) && dist(a.pos, v.pos) <= w.r) ? w.d : pUltD(l, P_STRANGLE) * .8 } }
  return s }
function pBotUlt(l, S1) { return S1.map(k => [at(k) && !isB(at(k)) ? pTheaterVal(l, at(k)) : -1, k]).sort((a, b) => b[0] - a[0])[0][1] }
/* === END RACE: puppet === */

/* === ASC: puppet === */
Object.assign(CLS, {
  p_marshal: { rc: 'puppet', n: 'Iron-String Marshal', tag: 'Siege · Tank', role: 'Siege', hp: 1.2, ult: 'hijack',
    t1: 'Lord life +20%. Iron-Joint Dolls take blows for your Lord from 3 tiles away instead of 2', un: 'Hijacked Turret', ut: 'The threads may also seize an enemy tower within 5 tiles: it takes 7,600 (11,020 in mid game, 14,440 in late game), full even with no tank, then fires one true-damage shot at the nearest unit of its own owner within its range. Never a Nexus',
    cn: 'Colossal Strings', t2: 'On a total roll of 6 or more your units hit structures 40% harder', good: 'Strong vs towers and turtles', bad: 'Weak vs kiting and fast assassins',
    hint: 'Theater: Hijacked Turret. Tap a red enemy, or an enemy tower within 5 tiles to turn it on its owner',
    score: me => -.7 * G.U.filter(u => u.o >= 0 && u.o !== me && DEF(u)).length + (built(me, 'p_tank').length ? 1 : 0), /* botPickCls gives Siege 1.2 a tower; keep the three roles comparable */
    on: {
      hitMul: (l, u, v) => topOn(l) && isB(v) && G.roll >= 6 ? 1.4 : undefined,
      spots: l => [...pSpots(l), ...G.U.filter(b => pHijackable(l, b)).map(b => b.pos)],
      ultCast: (l, k, hits, id) => { const b = at(k); if (id !== 'plord' || !pHijackable(l, b)) return; pHijack(l, b); return true },
      bot: (l, S1) => { const tv = b => { const d = Math.min(b.hp, pUltD(l, P_HIJACK)), x = pHijackShot(b); return d * 2.2 + (x ? Math.min(x.hp, KIND[b.k].d * tierOf(b.k, "tw")) * (x.k === 'lord' ? 1.5 : 1) : 0) + (d >= b.hp ? KIND[b.k].p * 10 : 0) };
        return S1.map(k => { const t = at(k); return [!t ? -1 : isB(t) ? tv(t) : pTheaterVal(l, t), k] }).sort((a, b) => b[0] - a[0])[0][1] },
      march: (l, foes) => G.round >= ASC_PICK && army(l.o).length >= 4 && l.hp > l.mx * .6 ? foes.filter(f => KIND[f.k]?.tower || (f.k === 'b_core' && topOn(l))) : undefined,
    } },
  p_razor: { rc: 'puppet', n: 'Red-String Assassin', tag: 'Carry · Assassin', role: 'Assassin', ult: 'cord',
    t1: 'Your first die each turn shows at least 4. Your Lord lands a critical hit 30% of the time', un: 'Severed Cord', ut: 'One enemy warrior or Lord within 5 tiles takes 7,200 (10,440 in mid game, 13,680 in late game) and is dragged up to 2 tiles toward your Lord, striking every ally it passes for its own damage. If it strikes none, the thread strangles it for 2,000 more (2,900, 3,800)',
    cn: 'Encore of Blood', t2: 'You may throw 20 Cursed Dice a game instead of 15. Every natural 6 you roll heals your Lord 2,400 (path heal, at most 4,000 a round)', good: 'Strong vs lone Lords and backline carries', bad: 'Weak vs tanks and towers',
    hint: 'Theater: Severed Cord. Tap a red enemy within 5 tiles to cut it and drag it to your Lord',
    score: me => G.U.some(u => u.k === 'lord' && u.o !== me && u.hp < u.mx * .6) ? 1.5 : 0,
    on: {
      hitMul: (l, u, v) => u === l ? pRazorCrit(l) : undefined,
      ultCast: (l, k, hits, id) => { if (id !== 'plord') return; const t = at(k); if (t && !isB(t)) pCord(l, t); return true },
      top: l => { const p = G.P[l.o]; p.dice = (p.dice || 0) - P_ENCORE_DICE }, /* the game's dice cap counts p.dice: 5 fewer counted is 5 more to throw */
      six: l => { if (topOn(l) && G.U.includes(l)) healCls(l, P_ENCORE_HEAL) },
      bot: (l, S1) => { const d = pUltD(l, P_CORD), val = t => { if (!t || isB(t)) return -1; const k = d >= t.hp; return Math.min(d, t.hp) * (t.k === 'lord' ? 2 : 1) + (k ? (t.k === 'lord' ? 1e6 : (KIND[t.k].p || 100) * 12) : 0) + (KIND[t.k]?.role === 'Carry' ? 1500 : 0) - dist(t.pos, l.pos) * 50 };
        return S1.map(k => [val(at(k)), k]).sort((a, b) => b[0] - a[0])[0][1] },
      march: (l, foes) => { const w = foes.filter(f => f.k === 'lord' && f.hp < f.mx * .5 && dist(f.pos, l.pos) <= 9); return l.hp > l.mx * .6 && w.length ? w : undefined },
    } },
  p_loom: { rc: 'puppet', n: 'Loom Weaver', tag: 'Support · Control', role: 'Support', ult: 'encore',
    t1: 'At the start of your turn your warriors within 3 tiles of your Lord heal 1,600 (more in mid and late game). Units within 3 tiles of your Lord, the Lord too, take no extra damage from critical hits', un: 'Encore Command', ut: 'The Theater as usual, then your costliest warrior within 4 tiles of your Lord strikes once at once, free: it keeps its own attack and walk for the turn',
    cn: 'Master of the Loom', t2: 'At round 16 you gain 2 free Cursed Dice. Whenever your total roll first reaches 12 in a turn, every warrior of yours gains a 3,600 shield', good: 'Strong vs crits and long fights', bad: 'Weak vs burst on the Lord and true damage',
    hint: 'Theater: Encore Command. Tap a red enemy within 5 tiles. Your costliest warrior nearby strikes for free',
    score: me => army(me).length >= 6 ? 1.5 : 0,
    on: {
      begin: (l, L) => { if (!G.U.includes(l)) return; for (const u of L) if (u !== l && dist(u.pos, l.pos) <= 3 && u.hp < u.mx) { const h = Math.min(Math.round(4 * S * tierU(u, 'hp')), u.mx - u.hp); u.hp += h; ev('heal', { u: u.id, d: h }) } },
      takeMul: (l, v) => { if (!G.U.includes(l) || dist(v.pos, l.pos) > 3 || !SRC || !SRC.k || isB(SRC)) return; for (let i = EV.length - 1; i >= 0 && i >= EV.length - 6; i--) { const e = EV[i]; if (e.t === 'atk') { if (e.u === SRC.id && e.v === v.id && e.crit) { e.crit = 0; ev('stun', { u: v.id, s: 'Lucky Thread' }); return 1 / CRIT } return } } },
      ultCast: (l, k, hits, id) => { if (id !== 'plord') return; pTheater(l, hits); if (G.over === null && G.U.includes(l)) pEncore(l); return true },
      top: l => { const p = G.P[l.o]; p.inv.die = (p.inv.die || 0) + 2; if (G.U.includes(l)) ev('stun', { u: l.id, s: 'Cursed Die +2' }) },
      twelve: l => { if (!topOn(l)) return; for (const a of army(l.o)) if (a !== l) { a.sh = Math.max(a.sh || 0, P_LOOM_SH); ev('ward', { u: a.id }) } say(`${G.P[l.o].n}'s loom shields the company`) }, /* warriors only: a Lord's shield would soak the Curse */
    } },
});
/* Iron-String Marshal: Hijacked Turret strikes a tower with no untanked cut (Last Stand still applies), then makes it fire on its owner */
const P_HIJACK = 19, P_CORD = 18, P_RAZOR_CRIT = .3, P_ENCORE_DICE = 5, P_ENCORE_HEAL = 6 * S, P_LOOM_SH = 9 * S;
const pHijackable = (l, b) => !!b && !!KIND[b.k]?.tower && b.o >= 0 && b.o !== l.o && dist(l.pos, b.pos) <= P_THEATER_R;
const pHijackShot = b => G.U.filter(x => x.o === b.o && !isB(x) && dist(x.pos, b.pos) <= KIND[b.k].r && aim(b, x)).sort((a, c) => dist(a.pos, b.pos) - dist(c.pos, b.pos) || a.hp - c.hp)[0];
function pHijack(l, b) { const me = l.o; say(`${name(l)} seized ${name(b)}`); NOCUT = 1; try { hurt(b, pUltD(l, P_HIJACK), me, 1, 0, 'Hijacked') } finally { NOCUT = 0 }
  if (G.over !== null || !G.U.includes(b)) return; const x = pHijackShot(b); if (!x) return; const s0 = SRC;
  ev('atk', { u: b.id, v: x.id, far: true, fx: KIND[b.k].fx, big: !!b.fort, from: b.pos, to: x.pos, crit: 0, puppet: 1 }); SRC = b; try { hurt(x, KIND[b.k].d * tierOf(b.k, 'tw') * (b.fort ? FORT_POW : 1), me, 0, 0, 'Hijacked', 1) } finally { SRC = s0 } }
/* Red-String Assassin: Lord crit 20% -> 30% (a non-crit becomes a crit with chance 0.1 / 0.8, the 'atk' event upgraded like Riposte) */
function pRazorCrit(l) { const e = EV[EV.length - 1]; if (e && e.t === 'atk' && e.u === l.id && !e.crit && Math.random() < (P_RAZOR_CRIT - KIND.lord.cr) / (1 - KIND.lord.cr)) { e.crit = 1; return CRIT } return 1 }
/* Severed Cord: one target, then dragged step by step toward the Lord (2 steps at most, never onto the Lord); every ally beside a new tile is struck */
function pCord(l, t) { const me = l.o; hurt(t, pUltD(l, P_CORD), me, 1, 0, 'Severed'); if (G.over !== null || !G.U.includes(t) || !G.U.includes(l)) return;
  const from = t.pos, prev = new Map([[from, null]]); let edge = [from]; /* up to 2 steps over free floor, to the tile nearest the Lord */
  for (let i = 0; i < 2; i++) { const nx = []; for (const x of edge) for (const y of NB[x]) if (!prev.has(y) && G.t[y] === LAND && !at(y)) { prev.set(y, x); nx.push(y) } edge = nx }
  const end = [...prev.keys()].sort((a, b) => dist(a, l.pos) - dist(b, l.pos))[0], path = []; for (let x = dist(end, l.pos) < dist(from, l.pos) ? end : from; x !== null; x = prev.get(x)) path.unshift(x); const k = path[path.length - 1];
  if (path.length > 1) { ev('move', { u: t.id, path, pull: 1 }); t.pos = k; if (t.load) t.load.pos = k; say(`${name(t)} was dragged by a severed cord`) }
  const w = weapons(t)[0], hit = new Set(); let n = 0;
  for (const p of path.slice(1)) for (const a of G.U.filter(a => a !== t && a.o === t.o && !isB(a) && dist(a.pos, p) <= 1 && !hit.has(a))) { hit.add(a); if (G.over === null && G.U.includes(t) && G.U.includes(a) && w) n += pStrike(l, t, [a]) }
  if (!n && G.over === null && G.U.includes(t)) pStrike(l, t, []);
  if (path.length > 1 && G.U.includes(t) && G.over === null) tripwire(t, path) }
/* Loom Weaver: Encore Command, the costliest warrior within 4 strikes once for free (its own attack and walk are given back) */
function pEncore(l) { const a = army(l.o).filter(x => x !== l && !x.wild && dist(x.pos, l.pos) <= 4).sort((x, y) => (KIND[y.k].p || 0) - (KIND[x.k].p || 0))[0]; if (!a) return;
  const at0 = a.at || 0, mv0 = a.mv || 0; a.at = 0; const T = targets(a).sort((x, y) => (x.k === 'lord') - (y.k === 'lord') || x.hp - y.hp); if (T.length) { ev('stun', { u: a.id, s: 'Encore' }); attack(a, T[0]) } a.at = at0; a.mv = mv0; SRC = l }
/* === /ASC: puppet === */
let G = null, EV = [], SRC = null; /* SRC: the unit or structure whose blow hurt() is resolving, for the tank rule */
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
  G = { v: 9, asc: 1, roll: 0, dice: [], t, U: [], camps: camps(t), zone: t.map((x, k) => k).filter(k => inZone(k) && t[k] === LAND), P: [], id: 1, turn: 0, round: 1, chest: [], doom: [], over: null, seed: R(1e6), log: [], hist: [] };
  seats.forEach((s, i) => { G.P.push({ n: s.n, bot: s.bot ? 1 : 0, g: START, rc: s.rc || pickRace(), f: 100, e: 0, alive: 1, kills: 0, inv: { die: 0, bomb: 0, potion: 1, gate: 0, raid: 0, feather: 0, dawn: 0 } });
    const h = seats.length === 3 ? homes[(i + off) % 3] : HOME[(spot[i] + off) % 4], near = () => [...NB[h]].filter(k => G.t[k] === LAND && !at(k)).sort((a, b) => dist(a, MID) - dist(b, MID));
    G.P[i].home = h; add('b_core', i, h); add('lord', i, near()[0]); add('b_barr', i, G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k) && dist(k, h) === 2).sort((a, b) => dist(a, MID) - dist(b, MID)).slice(-1)[0]) });
  for (const h of seats.length === 3 ? homes : HOME) { const f = G.t.map((x, k) => k).filter(k => G.t[k] === LAND && dist(k, h) === 2 && !at(k)); if (f.length) G.chest.push(f[R(f.length)]) }
  spawnCreeps(); EV = []; snap(); begin(true); return G;
}
function add(k, o, pos) { const u = { id: G.id++, o, k, hp: KIND[k].hp, mx: KIND[k].hp, pos, mv: 0, at: 0 }; if (k === 'lord') u.rc = G.P[o].rc; if (!KIND[k].b && o >= 0) u.hp = u.mx = k === 'lord' ? lordMx(u) : Math.round(KIND[k].hp * tierU(u, 'hp')); /* creeps and the angel keep base life */ G.U.push(u); return u }
const skin = u => u.k === 'lord' ? SKIN[u.rc] : u.k, ultOf = u => { if (u.k !== 'lord') return null; const b = ULT[SKIN[u.rc]], c = clsOf(u); return c?.un ? { n: `${b.n}: ${c.un}`, t: c.ut } : b };
/* a Lord's full life: phase tier, path bonus, Souls */
const lordMx = (u, ph) => Math.round(KIND.lord.hp * tierU(u, 'hp', ph) * (clsOf(u)?.hp || 1)) + (clsHook(u, 'life') || 0);
const say = s => { G.log.unshift(s); G.log.length = Math.min(30, G.log.length) };
/* catch-up pay: rank the living players by total worth (gold + what their army, buildings and items cost).
   the poorest gets the most, the richest the least, STEP apart, averaging PAY. ties share the same pay */
const STEP = 40;
/* Stats: one snapshot per player as each round opens (and when the game ends). Each row: r round, w assets, g gold, a army, d damage dealt, k kills, l Lord life % */
function snap() { const hs = G.hist || (G.hist = []), r = { r: G.round, w: [], g: [], a: [], d: [], k: [], l: [] };
  G.P.forEach((p, i) => { const l = lordOf(i), on = p.alive; r.w.push(on ? netWorth(i) : 0); r.g.push(on ? p.g : 0); r.a.push(on ? Math.max(0, army(i).length - 1) : 0); r.d.push(Math.round(p.dmg || 0)); r.k.push(p.kills || 0); r.l.push(on && l ? Math.round(l.hp / l.mx * 100) : 0) });
  if (hs.length && hs[hs.length - 1].r === r.r) hs[hs.length - 1] = r; else hs.push(r) }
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
    if (x.heal && d <= x.heal && u.hp < u.mx) { const h = Math.min(Math.round(6 * S * tierU(u, 'hp')), u.mx - u.hp); /* heals and shields grow with the phase tier of the one who receives them */ u.hp += h; ev('heal', { u: u.id, d: h }) }
    if (x.ward && d <= x.ward) { u.sh = Math.round(8 * S * tierU(u, 'hp')); ev('ward', { u: u.id }) } } }
  clsHook(me, 'begin', L); /* path auras as the turn opens */
}
/* towers and the Nexus fire once a round, as their owner's turn opens, and at once on any enemy that walks into range (tripwire).
   true damage. towers ignore flying units; the Nexus does not. the nearest enemy draws the shot, so a tank in front soaks it */
const DEF = u => !!u && (u.k === 'b_core' || !!KIND[u.k]?.tower);
const aim = (b, u) => !(u.wing > 0) && (KIND[b.k].guard || !isFly(u));
function shot(b, v) { const x = KIND[b.k];
  ev('atk', { u: b.id, v: v.id, far: true, fx: x.fx, big: !!b.fort, from: b.pos, to: v.pos, crit: 0 }); SRC = b; hurt(v, x.d * tierOf(b.k, 'tw') * (b.fort ? FORT_POW : 1) * (clsOf(v)?.twIn || 1), b.o, 0, 0, b.fort ? 'Last Stand' : 0, 1); SRC = null }
function towers(me) {
  if (peace()) return;
  for (const b of mine(me).filter(DEF)) { if (G.over !== null || !G.U.includes(b)) continue; const x = KIND[b.k];
    const v = G.U.filter(u => u.o >= 0 && u.o !== me && dist(u.pos, b.pos) <= x.r && aim(b, u)).sort((a, c) => isB(a) - isB(c) || dist(a.pos, b.pos) - dist(c.pos, b.pos) || a.hp - c.hp)[0]; if (v) shot(b, v) }
}
/* the moment an enemy walks into a tower's or Nexus's range it is struck once */
function tripwire(u, path) { if (peace() || u.o < 0 || isB(u)) return;
  for (const b of G.U.filter(b => DEF(b) && b.o >= 0 && b.o !== u.o)) { if (G.over !== null || !G.U.includes(u)) return; const r = KIND[b.k].r;
    if (dist(path[0], b.pos) > r && path.slice(1).some(k => dist(k, b.pos) <= r) && aim(b, u)) shot(b, u) } }
/* the fountain: the 6 tiles around each Nexus heal its owner's Lord and warriors standing there, at the start of every player's turn */
const FOUNT = [800, 1000, 1400];
function fountains() {
  for (const c of G.U.filter(u => u.k === 'b_core' && G.P[u.o]?.alive)) { const h = FOUNT[phaseOf(G.round)];
    for (const u of G.U) if (u.o === c.o && !isB(u) && dist(u.pos, c.pos) === 1 && u.hp < u.mx) { const d = Math.min(h, u.mx - u.hp); u.hp += d; ev('heal', { u: u.id, d }) } } }
/* how much of a player's blow reaches a tower or Nexus: Last Stand cuts 40%, and a blow from outside its range
   is cut 70% unless one of the attacker's units stands inside the range to tank it */
/* who can tank a tower or Nexus: a real unit of `by` inside its range that it can shoot. summons (Skitterlings) never count */
const tanks = (u, v, by) => u.o === by && !isB(u) && !u.wild && dist(u.pos, v.pos) <= KIND[v.k].r && aim(v, u);
function guardCut(v, by) {
  let m = v.fort ? 1 - FORT_CUT : 1; const r = KIND[v.k].r;
  if ((!SRC || dist(SRC.pos, v.pos) > r || (SRC.k && !isB(SRC) && !aim(v, SRC))) && !G.U.some(u => tanks(u, v, by))) m *= NOCUT ? (v.k === 'b_core' ? NEX_NOCUT : 1) : UNTANKED; /* a path blow that ignores the cut still keeps only half on a Nexus */ /* a flyer the tower cannot shoot needs a ground tank too */
  return m }
function fortify(v) {
  v.forted = 1; v.fort = { t: FORT_T, sh: Math.round(FORT_SH * v.mx) }; ev('ward', { u: v.id }); ev('stun', { u: v.id, s: 'Last Stand' }); say(`${name(v)} makes a Last Stand`);
  ev('big', { s: 'Last Stand', d: 'A structure below 40% life raises a shield of 20% of its life. For 3 rounds it takes 40% less damage and strikes twice as hard' }) }
/* the signature structures that act on their own as the turn opens */
function shrines(me) {
  for (const b of mine(me)) { const x = KIND[b.k]; if (G.over !== null || !G.U.includes(b)) continue;
    if (x.stage) pStage(b, me); /* RACE puppet: Crimson Puppet Stage */
    if (x.wave && !peace()) { const L = G.U.filter(u => u.o >= 0 && u.o !== me && dist(u.pos, b.pos) <= x.wave); if (L.length) { ev('boom', { k: b.pos, from: b.pos }); SRC = b; for (const u of L) if (G.over === null && G.U.includes(u)) hurt(u, 4 * S, me, 1); SRC = null } }
    if (x.well) { const l = lordOf(me); if (l && G.U.includes(l) && l.hp < l.mx) { const h = Math.min(10 * S, l.mx - l.hp); l.hp += h; ev('heal', { u: l.id, d: h }) }
      for (const u of army(me)) if (u !== l && dist(u.pos, b.pos) <= x.well && u.hp < u.mx) { const h = Math.min(4 * S, u.mx - u.hp); u.hp += h; ev('heal', { u: u.id, d: h }) } } }
}
function begin(first) {
  const p = cur(), me = G.turn; if (G.round > 1) { /* nobody is paid in round 1, so every seat starts equal */ p.zone = zonePay(me); p.inc = income(me) + p.zone; p.g += p.inc; if (p.zone) say(`${p.n} held the middle for ${p.zone} gold`); p.f += foodIn(me); p.e += powerIn(me) }
  if (G.rain && (G.rain.o === me || !G.P[G.rain.o]?.alive) && (--G.rain.t <= 0 || !G.P[G.rain.o]?.alive)) { G.rain = null; G.U.forEach(u => delete u.soak); ev('rain', { on: 0 }); say('The primordial rain stops') }
  G.roll = 0; G.dice = []; G.ults = 0; G.xult = 0; G.raidT = 0; mine(me).forEach(u => { if (u.wing > 0 && --u.wing === 0) { say(`${name(u)} lands again`); ev('land', { u: u.id }) } if (u.fort && --u.fort.t <= 0) { delete u.fort; say(`${name(u)}'s Last Stand fades`) } u.mv = u.st ? 99 : 0; u.at = u.st ? 99 : 0; u.st = 0; u.sh = 0; if (KIND[u.k]?.regen && u.hp < u.mx) { const h = Math.min(Math.round(KIND[u.k].regen * S * tierU(u, 'hp')), u.mx - u.hp); u.hp += h; ev('heal', { u: u.id, d: h }) } if (p.rc === 'beast' && !isB(u) && u.hp < u.mx) u.hp = Math.min(u.mx, u.hp + Math.round(2 * S * tierU(u, 'hp'))) }); ev('turn', { p: me });
  auras(me); fountains(); raids(me); towers(me); shrines(me);
  for (const u of [...mine(me)]) if (u.soak && G.rain && G.over === null && G.U.includes(u)) { const n = u.soak.n, by = u.soak.by; hurt(u, 2 * S * n * tierOf('flord', 'ult') + armor(u), by) }
  for (const u of [...mine(me)]) if (u.psn && G.over === null && G.U.includes(u)) { const by = u.psn.by; if (--u.psn.n <= 0) delete u.psn; hurt(u, 2 * S + armor(u), by) }
  if (!p.alive && G.over === null) endTurn();
}
function endTurn() {
  if (G.over !== null) return; const n = G.P.length; let i = G.turn;
  do { i++; if (i >= n) { i = 0; G.round++; seaPhase(); if (G.over !== null) return; snap() } } while (!G.P[i].alive);
  G.turn = i; begin();
}
/* the die decides everything. each unit walks up to the roll, in as many legs as you like, until it attacks */
/* dice stack: every extra die adds to the walk, and each full 6 of the total is one ultimate. Every unit still attacks once a turn */
const HITS = 1, diceLeft = p => Math.max(0, DICE_GAME - (p.dice || 0) - (p.inv.die || 0));
const swings = () => (G.dice || []).length, lastDie = () => (G.dice || [])[swings() - 1] || 0, ultLeft = () => (G.roll ? Math.floor(G.roll / 6) + (G.xult || 0) : 0) - (G.ults || 0); /* G.xult: Second Dawn */
const throwDie = () => { const n = pFate(1 + R(6)); /* pFate: RACE puppet Loaded Fate */ G.dice = [...(G.dice || []), n]; G.roll += n; ev('roll', { p: G.turn, n, total: G.roll, k: swings() }); wake(); return n };
const roll = () => { if (G.roll || G.over !== null || needAsc(G.turn)) return false; /* choose your path first */ G.dice = []; G.ults = 0; const n = throwDie(); say(`${cur().n} rolled ${n}`); return true };
const moreWhy = () => { const p = cur(); return !G.roll ? 'Roll first' : swings() >= DICE_TURN ? `Already ${DICE_TURN} dice this turn` : (p.dice || 0) >= DICE_GAME ? `All ${DICE_GAME} extra dice of this game are used` : !p.inv.die ? 'No Cursed Die left' : '' };
const reroll = () => { const p = cur(); if (moreWhy() || G.over !== null) return false; p.inv.die--; p.dice = (p.dice || 0) + 1; const n = throwDie(); say(`${p.n} threw another die and got ${n}. Total ${G.roll}`); return true };
const speed = u => KIND[u.k].walk || G.roll * (KIND[u.k].spd || 1) + (rcOf(u) === 'fish' ? 1 : 0);
const left = u => G.roll && !isB(u) ? Math.max(0, speed(u) - u.mv) : 0;
/* the 15 floor tiles nearest to the throne */
const darkTiles = p => new Set(G.t.map((x, k) => k).filter(k => k !== p && G.t[k] !== VOID).sort((a, b) => dist(a, p) - dist(b, p) || a - b).slice(0, 15));
const weak = u => G.U.some(b => b.k === 'b_dark' && b.o !== u.o && darkTiles(b.pos).has(u.pos)) ? .7 : 1;
/* five tiles in one of six directions, the one that catches the most enemies */
const lines = p => [0, 1, 2, 3, 4, 5].map(d => { const L = []; let k = p; for (let i = 0; i < 5; i++) { const [c, r] = C(k), o = r & 1 ? [[1, 0], [1, -1], [0, -1], [-1, 0], [0, 1], [1, 1]] : [[1, 0], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]], x = c + o[d][0], y = r + o[d][1]; if (x < 0 || y < 0 || x >= W || y >= H || G.t[K(x, y)] === VOID) break; L.push(k = K(x, y)) } return L });
const worth = (L, me) => G.U.filter(u => u.o !== me && L.includes(u.pos)).reduce((s, u) => s + (u.k === 'b_core' || u.k === 'lord' ? 3 : 1), 0);
function blast(from, L, d, me) { L = [...L]; SRC = { pos: from }; for (const k of L) ev('boom', { k, from, par: 1, fx: 1 }); for (const u of G.U.filter(u => u.o !== me && L.includes(u.pos))) if (G.over === null && G.U.includes(u)) hurt(u, d * S, me, 1); SRC = null }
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
const isFly = u => !isLev(u) && (KIND[u.k].fly || u.wing > 0);
function reach(u) {
  const max = left(u), from = new Map([[u.pos, null]]); let edge = [u.pos];
  for (let s = 0; s < max; s++) { const nx = []; for (const k of edge) for (const m of NB[k]) { if (from.has(m)) continue; const x = at(m); if (x && x.o !== u.o) continue; if (G.t[m] !== LAND && !(G.t[m] === SEA && swim(u))) continue; from.set(m, k); nx.push(m) } edge = nx }
  return from;
}
const canGo = u => { if (!left(u)) return []; const f = reach(u); return [...f.keys()].filter(k => k !== u.pos && !at(k)) };
function move(u, k) {
  if (!left(u) || !canGo(u).includes(k)) return false; const f = reach(u), path = []; for (let x = k; x !== null; x = f.get(x)) path.unshift(x);
  ev('move', { u: u.id, path }); u.pos = k; u.mv += path.length - 1; if (u.load) u.load.pos = k; tripwire(u, path); if (!G.U.includes(u)) return true;
  const i = G.chest.indexOf(k);
  if (i >= 0) { G.chest.splice(i, 1); const p = G.P[u.o], x = R(10); let s; if (x < 6) { const g = 60 + R(5) * 20; p.g += g; s = `${g} gold` } else { const it = ['die', 'potion', 'potion', 'die'][x - 6]; p.inv[it] += GOODS[it].inv; s = GOODS[it].n } ev('chest', { k, s }); say(`${p.n} found ${s}`) }
  return true;
}
/* auras never stack: one of each is enough */
const near = (u, key) => G.U.some(s => s !== u && s.o === u.o && !isLev(s) && KIND[s.k][key] && dist(s.pos, u.pos) <= KIND[s.k][key]);
const power = u => (u.x2 ? 2 : 1) * (near(u, 'might') ? 1.3 : 1);
function weapons(u) {
  if (isB(u) || !KIND[u.k].d) return []; return [{ d: KIND[u.k].d * power(u) * (isLev(u) || isCreep(u) ? 1 : tierU(u, 'd')) * (clsHook(u.o, 'dmg', u) ?? 1) + pFlat(u), r: KIND[u.k].r + (near(u, 'sight') ? 1 : 0) + pReach(u), fx: KIND[u.k].fx || pFx(u) }]; /* pFlat, pReach, pFx: RACE puppet */
}
const best = (u, d) => weapons(u).filter(w => w.r >= d).sort((a, b) => b.d - a.d)[0];
const armor = u => isLev(u) ? 0 : (KIND[u.k].arm || 0) + (rcOf(u) === 'dino' && !isB(u) && u.k !== 'lord' ? 200 : 0) + (clsOf(u)?.arm || 0);
/* Fae Grace: a Glade Queen Lord lifts it for warriors within 2 tiles */
const dodgeOf = v => { const l = lordOf(v.o), c = clsOf(l); return c?.dodge && G.U.includes(l) && dist(l.pos, v.pos) <= 2 ? c.dodge : .25 };
const peace = () => G.round === 1;
const foe = (u, v) => v.o !== u.o && (!isLev(v) || awake());
const targets = u => (u.at || 0) >= HITS || peace() || !G.roll ? [] : G.U.filter(v => foe(u, v) && best(u, dist(u.pos, v.pos)));
function hurt(v, d, by, par, crit, lbl, tru) {
  if (isLev(v) && !awake()) return 0;
  if (v.wing > 0 && lbl !== 'Curse' && Math.random() < WING_DODGE[phaseOf(G.round)]) { ev('ward', { u: v.id }); ev('stun', { u: v.id, s: 'Dodged' }); return 0 } /* Fae Flight dodges 90/80/70% by phase; never the Curse */
  if (!tru && rcOf(v) === 'fairy' && !isB(v) && v.k !== 'lord' && crit !== 'doom' && by !== v.o && Math.random() < dodgeOf(v)) { ev('ward', { u: v.id }); ev('stun', { u: v.id, s: 'Dodged' }); return 0 }
  if (!tru && DEF(v) && by >= 0 && crit !== 'doom') d *= guardCut(v, by);
  if (G.asc && crit !== 'doom' && lbl !== 'Curse' && by !== v.o) d *= (clsHook(v.o, 'takeMul', v, by) ?? 1) * (clsHook(by, 'dealMul', v) ?? 1); /* path damage hooks; never the Curse */
  d = pTake(v, d, by, par, crit, lbl, tru); if (d < 0) return 0; /* RACE puppet: Thread Tether, Rescue Strings, Martyr Strings */
  d = crit === 'doom' ? TOP_HIT : Math.min(TOP_HIT - 1, Math.max(LOW, Math.round(d) - (tru ? 0 : armor(v))));
  if (!tru && v.sh && crit !== 'doom') { const a = Math.min(v.sh, d); v.sh -= a; d -= a; ev('ward', { u: v.id, d: a }); if (!d) return 0 }
  if (!tru && v.fort?.sh && crit !== 'doom' && lbl !== 'Curse') { const a = Math.min(v.fort.sh, d); v.fort.sh -= a; d -= a; ev('ward', { u: v.id, d: a }); if (!d) return 0 }
  if (by >= 0 && by !== v.o && G.P[by]) G.P[by].dmg = (G.P[by].dmg || 0) + Math.min(d, Math.max(0, v.hp)); /* damage dealt, for the Stats graphs */
  v.hp -= d; ev('hurt', { u: v.id, d, par, crit, lbl }); if (v.hp <= 0) kill(v, by);
  else if (DEF(v) && !v.forted && by >= 0 && by !== v.o && v.hp < FORT_AT * v.mx) fortify(v); /* only an enemy's blow wakes Last Stand, never the Curse */
  return d;
}
const reward = v => v.k === 'lord' || v.k === 'b_core' ? HEAD : v.wild ? 50 : KIND[v.k].p;
function kill(v, by) {
  if (!G.U.includes(v)) return; G.U.splice(G.U.indexOf(v), 1); ev('die', { u: v.id }); say(by >= 0 ? `${G.P[by].n} killed ${name(v)}` : `${name(v)} perished`);
  if (isLev(v)) { if (by >= 0) { G.P[by].g += BOUNTY; for (const u of army(by)) { u.x2 = 1; if (u.load) u.load.x2 = 1 } ev('big', { s: `${G.P[by].n} slew Seraphine`, d: '1,000 gold. Every warrior they have on the field now strikes twice as hard' }) } return }
  if (isCreep(v)) { const c = (G.camps || []).find(c => c.k === v.camp); if (c) c.back = G.round + CREEP_BACK }
  if (by >= 0 && by !== v.o) { G.P[by].kills++; G.P[by].g += reward(v); if (SRC?.k === 'lord' && SRC.o === by) G.P[by].g += clsOf(SRC)?.bounty || 0; clsHook(by, 'kill', v); if (G.P[by].rc === 'demon') { const l = lordOf(by); if (l && l !== v && l.hp < l.mx && l.hp > 0) { const h = Math.min(Math.round(3 * S * tierU(l, 'hp')), l.mx - l.hp); l.hp += h; ev('heal', { u: l.id, d: h }) } } }
  if (v.k === 'b_core') { const p = G.P[v.o]; p.nexusOut = G.round; /* for the Stats graphs */ ev('big', { s: `${p.n}'s Nexus is shattered`, d: 'Their fountain runs dry and they can build no more. Slay their Lord to finish them' }) } /* Patch 3.2: the Nexus no longer ends a player */
  else if (v.k === 'lord') {
    const p = G.P[v.o], c = built(v.o, 'b_core')[0], k = c && nearFree(c);
    if (p.inv.feather > 0 && c && k !== undefined) { p.inv.feather--; for (const x of ['psn', 'soak', 'st', 'wing', 'load', 'souls']) delete v[x]; v.mx = lordMx(v); v.hp = Math.round(v.mx * FEATHER); v.pos = k; v.mv = 99; v.at = 99; G.U.push(v); ev('fx', { k: 'phoenix', at: k, u: v.id }); ev('spawn', { u: v.id }); ev('heal', { u: v.id, d: v.hp }); ev('big', { s: `${p.n}'s Lord rises again`, d: 'The Phoenix Feather burns away. She stands beside the Nexus with 30% life' }); return }
    p.alive = 0; p.out = G.round; p.g = 0; ev('big', { s: `${p.n} has fallen`, d: 'The Lord is dead. The whole warband crumbles to ash' });
    for (const u of mine(v.o)) { G.U.splice(G.U.indexOf(u), 1); ev('die', { u: u.id }) }
    G.raids = (G.raids || []).filter(r => r.o !== v.o);
    const L = G.P.filter(p => p.alive); if (L.length <= 1 && G.over === null) { G.over = L.length ? G.P.indexOf(L[0]) : v.o; snap(); ev('over', {}) }
  } else if (v.load) { const u = v.load; delete v.load; u.pos = v.pos; u.mv = 99; G.U.push(u); ev('spawn', { u: u.id }) }
}
/* the rider takes one ally up and sets it down again */
const canRide = (r, v) => KIND[r.k]?.ride && !r.load && r.o === G.turn && !!G.roll && v.o === r.o && v !== r && !isB(v) && KIND[v.k].role !== 'Tank' && !v.load && dist(r.pos, v.pos) === 1;
function pickUp(r, v) { if (!canRide(r, v)) return false; G.U.splice(G.U.indexOf(v), 1); r.load = v; v.pos = r.pos; ev('die', { u: v.id, ride: 1 }); say(`${name(v)} climbed up behind ${name(r)}`); return true }
const dropSpots = r => r?.load && r.o === G.turn && !!G.roll ? NB[r.pos].filter(k => G.t[k] === LAND && !at(k)) : [];
function setDown(r, k) { if (!dropSpots(r).includes(k)) return false; const u = r.load; delete r.load; u.pos = k; u.mv = 99; G.U.push(u); ev('spawn', { u: u.id }); tripwire(u, [r.pos, k]); return true }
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
  const dmg = m => w.d * weak(u) * (.85 + Math.random() * .3) * (crit ? CRIT : 1) * (x.frenzy && v.hp < v.mx / 2 ? 2 : 1) * (clsHook(u.o, 'hitMul', u, v) ?? 1) * pHit(u, v) * m; /* pHit: RACE puppet */
  SRC = u; hurt(v, dmg(1), u.o, 0, crit);
  for (const o of around) if (G.over === null && G.U.includes(o)) hurt(o, dmg(.6), u.o, 1);
  SRC = null;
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
/* a unit that just flooded stays dry, unsoakable, until the same seat's turn one round later */
const dry = v => !!v.dry && (G.round < v.dry.r || (G.round === v.dry.r && G.turn < v.dry.t));
const soakable = u => G.U.filter(v => v.o >= 0 && v.o !== u.o && !isB(v));
/* Kingsfall's six lines; Ram Line stops them at 6 tiles */
const kfRays = u => { const n = clsOf(u)?.reach; return rays(u.pos).map(L => n ? L.slice(0, n) : L) };
function ultSpots(u) {
  if (!ultReady(u)) return []; const k = SKIN[u.rc];
  const c = clsOf(u), hs = clsHook(u, 'spots'); if (hs) return hs; /* a path's own targets */
  if (k === 'hlord') return kfRays(u).filter(L => G.U.some(v => foe(u, v) && L.includes(v.pos))).flat();
  if (k === 'dlord') return G.U.filter(v => v.o !== u.o && !isLev(v) && !isB(v) && dist(u.pos, v.pos) <= (c?.rng || 3)).map(v => v.pos);
  if (k === 'mlord') return G.t.map((x, i) => i).filter(i => G.t[i] === LAND && !at(i));
  if (k === 'zlord') return G.U.filter(v => v.o >= 0 && v.o !== u.o && !isB(v) && dist(u.pos, v.pos) <= 2).map(v => v.pos);
  if (k === 'flord') return soakable(u).map(v => v.pos);
  if (k === 'ylord') return [u.pos];
  if (k === 'plord') return pSpots(u); /* RACE puppet */
  return G.U.filter(v => foe(u, v)).map(v => v.pos);
}
function ult(u, k) {
  if (!ultSpots(u).includes(k)) return false; const id = SKIN[u.rc], me = u.o, U = ULT[id];
  u.at = (u.at || 0) + 1; u.mv = 99; G.ults = (G.ults || 0) + 1; say(`${name(u)} unleashed ${ultOf(u).n}`); SRC = u; try { return ultGo(u, k, id, me) } finally { SRC = null } }
function ultGo(u, k, id, me) {
  let hits = [], line = null;
  const c = clsOf(u);
  if (id === 'hlord') { line = kfRays(u).find(L => L.includes(k)); hits = G.U.filter(v => foe(u, v) && line.includes(v.pos)) }
  else if (id === 'dlord') hits = [at(k)];
  else if (id === 'alord') hits = G.U.filter(v => foe(u, v));
  else if (id === 'zlord') hits = prey(u);
  else if (id === 'flord') hits = soakable(u).filter(v => !dry(v));
  else if (id === 'plord') hits = pHits(u, k); /* RACE puppet: the threaded enemies */
  else hits = gang(u);
  const fall = id === 'mlord' ? G.U.filter(v => foe(u, v) && !isB(v) && dist(v.pos, k) <= 2).map(v => [v.id, v.pos]) : id === 'zlord' ? roarAt(u).map(v => [v.id, v.pos]) : null;
  const reach = line ? Math.max(0, ...hits.map(h => line.indexOf(h.pos) + 1)) : 0; /* Kingsfall: tiles of the line up to the last enemy */
  ev('ult', { u: u.id, k: id, from: u.pos, to: k, line, reach, hits: hits.map(x => [x.id, x.pos]), fall, path: c?.un ? G.P[me].cls : undefined }); /* path: the ult variant, for V3.ascFx[path].ult */
  if (clsHook(u, 'ultCast', k, hits, id)) return true; /* a path that replaces the ult's effect */
  if (id === 'ylord') { u.wing = 3; ev('ward', { u: u.id }); ev('stun', { u: u.id, s: 'Fae Flight' }); return true }
  if (id === 'plord') { pTheater(u, hits); return true } /* RACE puppet */
  if (id === 'zlord') { let gain = 0; for (const v of hits) { if (G.over !== null || !G.U.includes(v)) continue; gain += Math.max(0, v.hp); hurt(v, TOP_HIT, me, 0, 'doom', 'Devoured') }
    for (const v of roarAt(u)) { if (G.over !== null || !G.U.includes(v)) continue; if (v.k === 'lord' && dist(u.pos, v.pos) <= 2) hurt(v, 15 * S * (u.x2 ? 2 : 1) * tierOf(id, 'ult') * weak(u), me, 1); if (G.U.includes(v) && !(v.wing > 0)) { v.st = 1; v.at = 99; ev('stun', { u: v.id, s: 'Stunned' }) } }
    const h = Math.min(gain, u.mx - u.hp); if (h > 0 && G.U.includes(u)) { u.hp += h; ev('heal', { u: u.id, d: h }) } return true }
  if (id === 'flord') { G.rain = { o: me, t: 3 }; ev('rain', { on: 1 }); for (const v of hits) { if (G.over !== null || !G.U.includes(v)) continue; const n = Math.min(3, (v.soak?.n || 0) + 1); v.soak = { n, by: me }; ev('venom', { u: v.id, s: `Soaked ×${n}` });
      if (n >= 3) { delete v.soak; v.dry = { r: G.round + 1, t: G.turn }; G.rain.flood = 1; ev('boom', { k: v.pos, from: v.pos, par: 1, flood: 1 }); ev('stun', { u: v.id, s: 'Flooded' }); hurt(v, 10 * S * tierOf(id, 'ult'), me, 1) } } return true }
  if (id === 'mlord') { const spots = [k, ...NB[k], ...NB[k].flatMap(i => NB[i])].filter((i, n, a) => a.indexOf(i) === n && G.t[i] === LAND && !at(i)); for (const a of hits.sort((a, b) => (b === u) - (a === u))) { const to = spots.shift(); if (to === undefined) break; a.pos = to; ev('warp', { u: a.id, k: to }) }
    ev('fx', { k: 'starfall', at: k, pts: fall.map(f => f[1]), warped: hits.map(a => a.id) });
    for (const [vid] of fall) { const v = G.U.find(x => x.id === vid); if (!v || G.over !== null) continue; hurt(v, 20 * S * (u.x2 ? 2 : 1) * tierOf(id, 'ult') * weak(u), me, 1); if (G.U.includes(v) && !isLev(v) && !(v.wing > 0)) { v.st = 1; v.at = 99; ev('stun', { u: v.id, s: 'Stunned' }) } } return true }
  for (const v of hits) { if (G.over !== null || !G.U.includes(v)) continue;
    const from = v.pos;
    if (id === 'dlord') { if (v.k === 'lord') hurt(v, Math.ceil(v.hp * (c?.lordPct || .25)) + armor(v), me, 0, 1); else hurt(v, TOP_HIT, me, 0, 'doom') }
    else { const m = clsHook(u, 'ultHit', v, id) || {}; NOCUT = m.nocut ? 1 : 0; /* a path may skip the untanked cut (a Nexus still keeps only NEX_NOCUT) and add flat damage */
      try { hurt(v, ((id === 'hlord' ? 15 : 4) * S + (id === 'hlord' ? .15 * Math.max(0, v.hp) : 0)) * (u.x2 ? 2 : 1) * tierOf(id, 'ult') * weak(u) + (m.add || 0), me, 1) } finally { NOCUT = 0 } }
    if (G.over === null) clsHook(u, 'ultAfter', v, from, id) }
  return true;
}
const nearFree = l => { const a = NB[l.pos], b = a.flatMap(k => NB[k]); return [...a, ...b].find(k => G.t[k] === LAND && !at(k)) };
const camp = () => built(G.turn, 'b_barr').find(c => nearFree(c) !== undefined);
const buildSpots = () => { const c = built(G.turn, 'b_core')[0]; return c ? G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k) && !G.chest.includes(k) && dist(k, c.pos) <= 3 && dist(k, c.pos) > 1) : [] }; /* the ring right around the Nexus is the fountain: no building there */
function why(k) {
  const p = cur(), l = lordOf(G.turn), x = KIND[k] || GOODS[k]; if (x.neu || k === 'lord' || k === 'b_core') return 'Not for sale'; if (x.rc && x.rc !== p.rc) return 'Not of your race';
  if (k === 'die' && (p.dice || 0) + (p.inv.die || 0) >= DICE_GAME) return `Only ${DICE_GAME} Cursed Dice a game`;
  if ((k === 'feather' || k === 'dawn') && p.once?.[k]) return 'Only one a game';
  if (k === 'feather' && !built(G.turn, 'b_core').length) return 'Your Nexus has fallen';
  if (k === 'dawn' && phaseOf(G.round) < 2) return 'Late game only';
  if (p.g < x.p) return 'Not enough gold'; if (p.f < (x.f || 0)) return 'Not enough food'; if (p.e < (x.e || 0)) return 'Not enough energy';
  if (x.b) { if (!built(G.turn, 'b_core').length) return 'Your Nexus has fallen'; if (built(G.turn, k).length >= x.max) return 'Already built'; if (!buildSpots().length) return 'No room near your Nexus' }
  else if (KIND[k]) { if (!built(G.turn, 'b_barr').length) return 'Build a War Camp first'; if (!camp()) return 'No free floor beside your War Camp' }
  return '';
}
function buy(k, pos) {
  if (why(k)) return false; const p = cur(), l = lordOf(G.turn), x = KIND[k] || GOODS[k]; if (x.b && !buildSpots().includes(pos)) return false;
  p.g -= x.p; p.f -= x.f || 0; p.e -= x.e || 0;
  if (x.b) { const u = add(k, G.turn, pos); u.at = 99; ev('spawn', { u: u.id }) }
  else if (KIND[k]) { const u = add(k, G.turn, nearFree(camp())); u.mv = 99; u.at = 99; ev('spawn', { u: u.id }) }
  else { p.inv[k] = (p.inv[k] || 0) + x.inv; if (k === 'feather' || k === 'dawn') (p.once || (p.once = {}))[k] = 1 }
  say(`${p.n} ${x.b ? 'built' : 'bought'} ${x.n}`); return true;
}
const potHeal = () => Math.round(15 * S * TIER.all.hp[phaseOf(G.round)]); /* grows with the phase like Lord life: 6,000 / 8,400 / 10,800 */
function drink() { const p = cur(), l = lordOf(G.turn); if (!p.inv.potion || l.hp >= l.mx) return false; p.inv.potion--; const h = Math.min(potHeal(), l.mx - l.hp); l.hp += h; ev('fx', { k: 'potion', at: l.pos, u: l.id }); ev('heal', { u: l.id, d: h }); return true }
const bombSpots = () => { const l = lordOf(G.turn); return cur().inv.bomb && G.U.includes(l) && (l.at || 0) < HITS && !peace() && G.roll ? G.t.map((x, k) => k).filter(k => k !== l.pos && G.t[k] !== VOID && dist(k, l.pos) <= 3) : [] };
/* relics */
const gateSpots = () => { const p = cur(), l = lordOf(G.turn); if (!p.inv.gate || !l || !G.U.includes(l) || !G.roll || (p.gateR || 0) > G.round) return []; const S2 = new Set(); for (const b of mine(G.turn).filter(isB)) for (const k of NB[b.pos]) if (G.t[k] === LAND && !at(k)) S2.add(k); return [...S2] };
function gate(k) { if (!gateSpots().includes(k)) return false; const p = cur(), l = lordOf(G.turn), from = l.pos; p.inv.gate--; p.gateR = G.round + GATE_CD; ev('fx', { k: 'gate', at: from, to: k, u: l.id, out: 1 }); ev('die', { u: l.id, ride: 1 }); l.pos = k; l.mv = 99; ev('spawn', { u: l.id }); ev('fx', { k: 'gate', at: k, from, u: l.id }); say(`${name(l)} stepped through a blood gate`); tripwire(l, [from, k]); return true }
const raidSpots = () => { const p = cur(); return p.inv.raid && G.roll && !peace() && !G.raidT ? G.t.map((x, k) => k).filter(k => G.t[k] !== VOID && !raidNo(at(k))) : [] };
const raidNo = v => !!v && (v.k === 'b_core' || !!KIND[v.k]?.tower); /* Sky Raid cannot be marked on a tower or a Nexus */
function raid(k) { if (!raidSpots().includes(k)) return false; const p = cur(); p.inv.raid--; G.raidT = 1; (G.raids || (G.raids = [])).push({ k, o: G.turn }); ev('mark', { k, r: RAID_R, o: G.turn }); say(`${p.n} called a Sky Raid`); return true }
function raids(me) { const L = (G.raids || []).filter(r => r.o === me); if (!L.length) return; G.raids = G.raids.filter(r => r.o !== me);
  for (const r of L) { ev('boom', { k: r.k, from: r.k, raid: 1 }); SRC = { pos: r.k }; const d = RAID * S * TIER.all.ult[phaseOf(G.round)];
    for (const u of G.U.filter(u => u.o >= 0 && u.o !== me && !isB(u) && dist(u.pos, r.k) <= RAID_R)) if (G.over === null && G.U.includes(u)) hurt(u, d * (u.k === 'lord' ? .5 : 1), me, 1); SRC = null } }
function dawn() { const p = cur(), l = lordOf(G.turn); if (!p.inv.dawn || !G.roll || phaseOf(G.round) < 2 || !l || !G.U.includes(l)) return false; p.inv.dawn--; G.xult = (G.xult || 0) + 1; ev('fx', { k: 'dawn', at: l.pos, u: l.id }); ev('big', { s: 'Second Dawn', d: `${p.n}'s Lord gains one more ultimate this turn` }); return true }
/* a flooded unit is burned and washed to the nearest dry floor */
function splash(u) {
  if (!G.U.includes(u) || G.t[u.pos] !== SEA || isLev(u) || swim(u)) return; const a = u.pos, b = G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k)).sort((p, q) => dist(p, a) - dist(q, a))[0];
  hurt(u, 3 * S + armor(u), -1); if (G.U.includes(u) && b !== undefined) { ev('move', { u: u.id, path: [a, b] }); u.pos = b }
}
function bomb(k) {
  if (!bombSpots().includes(k)) return false; const l = lordOf(G.turn), me = G.turn; cur().inv.bomb--; l.at = (l.at || 0) + 1; l.mv = 99; const A = [k, ...NB[k]]; ev('boom', { k, from: l.pos });
  SRC = { pos: k }; for (const u of G.U.filter(u => A.includes(u.pos) && !isLev(u) && u.k !== 'lord')) if (G.over === null && G.U.includes(u)) hurt(u, BOMB * S, me); SRC = null; return true;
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
  ev('sea', { r: G.round }); phaseTurn(); creepPhase(); if (G.over !== null) return; let L = G.U.find(isLev);
  if (!L && G.round === WAKE) {
    const o = at(MID); if (o) { const k = G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k) && k !== MID).sort((a, b) => dist(a, MID) - dist(b, MID))[0]; if (o.load) o.load.pos = k; ev('move', { u: o.id, path: [MID, k] }); o.pos = k }
    const n = G.P.length; L = { id: G.id++, o: -1, k: 'lev', hp: (60 + 20 * n) * S, mx: (60 + 20 * n) * S, pos: MID }; G.U.push(L); ev('spawn', { u: L.id });
    ev('big', { s: 'Seraphine rises', d: 'The middle no longer pays. The angel roams the hall and burns whoever is near her. Slay her for 1,000 gold and double damage' }) }
  else if (L && awake()) {
    L.hp = Math.min(L.mx, L.hp + 3 * S); bossWalk(L);
    const prey = G.U.filter(u => u.o >= 0 && !isFly(u) && dist(u.pos, L.pos) <= 2);
    if (prey.length) { const v = prey.sort((a, b) => dist(a.pos, L.pos) - dist(b.pos, L.pos))[0]; ev('atk', { u: L.id, v: v.id, from: L.pos, to: v.pos }); prey.forEach(u => { if (G.over === null && G.U.includes(u)) hurt(u, (6 + Math.random() * 2) * S, -1) }) }
  }
  ascRound(); /* path reveal and capstone banners, path round hooks */
  if (G.round === CURSE) ev('big', { s: 'The Curse awakens', d: 'Every Nexus bleeds 6% of its life each round. A Lord whose Nexus has fallen bleeds instead, a little more every round' });
  if (G.round >= CURSE) { /* Patch 3.2: every Nexus bleeds a flat 6% of max life a round from round 20; a Lord whose Nexus has fallen bleeds 10%, then 5% more each round (15%, 20%...). Picked by Gemini (gemini-4-neon-xhigh) from 1,050 sims, checked by Claude */
    for (const r of G.U.filter(u => u.load?.k === 'lord')) { const k = nearFree(r); if (k !== undefined) { const u = r.load; delete r.load; u.pos = k; G.U.push(u); ev('spawn', { u: u.id }) } }
    for (const l of G.U.filter(u => u.k === 'b_core' || (u.k === 'lord' && !built(u.o, 'b_core').length)).map(u => [u, Math.random()]).sort((a, b) => a[0].hp - b[0].hp || a[1] - b[1]).map(x => x[0])) if (G.over === null && G.U.includes(l)) hurt(l, Math.round(l.mx * (l.k === 'lord' ? CURSE_LORD + CURSE_UP * ((l.cursed = (l.cursed || 0) + 1) - 1) : CURSE_CUT)) + armor(l), -1, 0, 0, 'Curse') } /* ties break at random, not by seat */
  spawnCreeps();
  const free = G.t.map((x, k) => k).filter(k => G.t[k] === LAND && !at(k) && !G.chest.includes(k)); for (let i = 0; i < 3 && free.length && G.chest.length < 10; i++) { const k = free.splice(R(free.length), 1)[0]; G.chest.push(k); ev('tile', { k }) }
}
/* when the phase turns, every Lord and warrior grows: max life rescales and current life keeps its percentage */
function phaseTurn() { const ph = phaseOf(G.round); if (ph === phaseOf(G.round - 1)) return;
  for (const u of G.U.flatMap(u => u.load ? [u, u.load] : [u])) { if (isB(u) || isLev(u) || isCreep(u)) continue; const mx = u.k === 'lord' ? lordMx(u, ph) : Math.round(KIND[u.k].hp * tierU(u, 'hp', ph)); u.hp = Math.max(1, Math.round(u.hp * mx / u.mx)); u.mx = mx }
  ev('big', { s: PHASE_N[ph], d: ph === 1 ? 'Every Lord and warrior grows tougher and hits harder. Ultimates, towers and the Nexus strike harder too' : 'The last age. Every Lord, warrior, ultimate, tower and Nexus reaches full power. From round 20 the Curse bleeds every Nexus' }) }
const walk = (from, fly) => { const D = new Map([[from, 0]]); let q = [from]; for (let d = 1; q.length; d++) { const n = []; for (const k of q) for (const m of NB[k]) if (!D.has(m) && (G.t[m] === LAND || (fly && G.t[m] === SEA))) { D.set(m, d); n.push(m) } q = n } return D };
function botStep() {
  const me = G.turn, p = cur(), l = lordOf(me), core = built(me, 'b_core')[0] || { pos: p.home ?? l?.pos, gone: 1 }; if (!l || !G.U.includes(l)) return false;
  if (needAsc(me)) return ascend(me, botPickCls(me));
  if (!G.roll) return roll(); if (G.round > 1 && !moreWhy() && !army(me).some(u => u.mv && u.mv < 90) && (G.roll < 4 || G.roll % 6 >= 3)) return reroll();
  if (l.hp <= l.mx - potHeal() - 2 * S && drink()) return true;
  if (p.inv.gate && !core.gone && l.hp < l.mx * .45 && dist(l.pos, core.pos) > 5) { const k = gateSpots().filter(k => dist(k, core.pos) === 1)[0]; if (k !== undefined && gate(k)) return true } /* run home to the fountain */
  if (p.inv.raid && raidSpots().length) { const val = k => G.U.filter(u => u.o >= 0 && u.o !== me && !isB(u) && dist(u.pos, k) <= RAID_R).reduce((v, u) => v + (u.k === 'lord' ? 900 : (KIND[u.k]?.p || 100) + 150), 0), C2 = G.U.filter(u => u.o >= 0 && u.o !== me && !isB(u)).map(u => u.pos).filter(k => raidSpots().includes(k)), bk = C2.sort((a, b) => val(b) - val(a))[0]; if (bk !== undefined && val(bk) >= 1100 && raid(bk)) return true }
  if (p.inv.dawn && G.roll && ultLeft() <= 0 && ultSpots(l).length && dawn()) return true;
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
    if (!p.inv.feather && G.round >= 10 && p.g >= 750 && buy('feather')) return true;
    if (!p.inv.dawn && p.g >= 950 && buy('dawn')) return true;
    const U1 = Object.keys(KIND).filter(k => !KIND[k].b && KIND[k].rc === p.rc && !why(k) && !(k === 'm_jung' && built(me, k).length)); if (U1.length && !saving && buy(U1[R(U1.length)])) return true;
    if (!p.inv.potion && l.hp < l.mx / 2 && buy('potion')) return true;
    if (p.inv.die < 2 && (p.dice || 0) < DICE_GAME && p.g > 700 && buy('die')) return true;
    if (!p.inv.bomb && G.round > 5 && p.g > 900 && buy('bomb')) return true;
    if (!p.inv.feather && G.round >= 8 && p.g > 1000 && buy('feather')) return true;
    if (!p.inv.gate && G.round >= 8 && p.g > 1100 && buy('gate')) return true;
    if (!p.inv.raid && G.round >= 8 && p.g > 1000 && buy('raid')) return true;
    if (!p.inv.dawn && p.g > 1200 && buy('dawn')) return true;
  }
  const spire = built(me, 'b_spire')[0];
  if (spire && spireReady(spire)) { const t = foes.map(f => [worth(spireArea(f.pos), me) - f.hp / f.mx, f]).sort((a, b) => b[0] - a[0])[0]; if (t) return shoot(spire, t[1].pos) }
  const rank = v => v.hp - (v.k === 'b_core' ? 20 * S : v.k === 'lord' ? 16 * S : isLev(v) ? 30 * S : isB(v) ? -4 * S : 0);
  if (ultReady(l)) {
    if (p.inv.bomb) { const B = bombSpots(), val = k => { let v = 0; for (const u of G.U) if ((u.pos === k || NB[k].includes(u.pos)) && !isLev(u) && u.k !== 'lord') v += (u.o === me ? -2 : u.o < 0 ? .3 : 1) * ((KIND[u.k]?.p || 200) + (u.hp <= BOMB * S ? 300 : 0)); return v }, bk = B.sort((a, b) => val(b) - val(a))[0]; if (bk !== undefined && val(bk) >= 600 && bomb(bk)) return true }
    const S1 = ultSpots(l); if (S1.length) {
      const hb = clsHook(me, 'bot', S1, foes); /* a path's own ult choice: a tile to cast on, null to hold, undefined for the race default */
      if (hb != null) return ult(l, hb);
      if (hb === undefined) {
      if (p.rc === 'fairy') { if (!(l.wing > 0) && (l.hp < l.mx * .7 || foes.some(f => !isB(f) && dist(f.pos, l.pos) <= 4))) return ult(l, S1[0]) }
      else if (p.rc === 'fish' || p.rc === 'dino') return ult(l, S1[0]);
      else if (p.rc === 'puppet') return ult(l, pBotUlt(l, S1)); /* RACE puppet */
      else if (p.rc === 'demon') return ult(l, S1.sort((a, b) => { const A = at(a), B = at(b), w = x => x.k === 'lord' ? (x.hp > 6 * S ? 9e9 : 0) : KIND[x.k].p * 10 + x.hp; return w(B) - w(A) })[0]);
      else if (p.rc !== 'mage') { const R1 = kfRays(l), wr = L => worth(L, me); return ult(l, p.rc === 'human' ? S1.sort((a, b) => wr(R1.find(L => L.includes(b))) - wr(R1.find(L => L.includes(a))))[0] : S1[0]) }
      if (p.rc === 'mage') { const goal = foes.filter(f => f.k === 'b_core').sort((a, b) => a.hp - b.hp)[0], D = x => dist(x, goal.pos);
      const hot = foes.filter(f => !isB(f) && !isLev(f)), score = k => hot.filter(f => dist(f.pos, k) <= 2).length * 2 + hot.filter(f => f.k === 'lord' && dist(f.pos, k) <= 2).length * 3 - (dist(k, l.pos) > 0 ? 0 : 1), best = S1.filter(k => hot.some(f => dist(f.pos, k) <= 2) && !G.U.some(v => isLev(v) && awake() && dist(v.pos, k) <= 3)).sort((a, b) => score(b) - score(a))[0];
      if (best !== undefined && score(best) >= 4) return ult(l, best);
      if (goal && gang(l).length >= 4 && D(l.pos) > 5 && G.round > 4) return ult(l, S1.sort((a, b) => Math.abs(D(a) - 2) - Math.abs(D(b) - 2))[0]); }
      }
    }
  }
  for (const u of army(me).sort((a, b) => (a.k === 'lord') - (b.k === 'lord'))) {
    const cut = v => DEF(v) && dist(u.pos, v.pos) > KIND[v.k].r && !G.U.some(a => tanks(a, v, me)) ? 25 * S : 0;
    const T = targets(u).sort((a, b) => rank(a) + cut(a) - rank(b) - cut(b));
    const mend = !core.gone && (u.hp < u.mx * (u.k === 'lord' ? .5 : .4) || (u.mend && u.hp < u.mx * .8)) && dist(u.pos, core.pos) > 1 && !u.mv && canGo(u).length; /* hurt: walk home first, strike after if still in reach */
    if (T.length && !mend) { attack(u, T[0]); return true }
    if (u.mv) continue; const go = canGo(u), rng = Math.max(1, ...weapons(u).map(w => w.r)), lord = u.k === 'lord', uc = lord ? clsOf(u) : null, raid = foes.filter(f => !isB(f) && dist(f.pos, core.pos) <= (uc?.role === 'Assassin' ? 7 : 5));
    const mt = lord && !raid.length ? clsHook(me, 'march', foes) : undefined, push = !!mt; /* a path may send its Lord to march on a target list (Bastion: enemy structures) */
    const goal = push ? mt : lord ? raid : foes.filter(f => f.k === 'b_core' || f.k === 'lord' || !isB(f));
    const all = lev && awake() && army(me).length > 4 && !lord ? [...goal, lev] : goal;
    const hold = lord && !raid.length && G.round < WAKE, farm = !lord && G.round < WAKE + 2 ? G.U.filter(isCreep) : [];
    const FD = (hold ? [{ pos: MID, k: 'zone' }] : all.length ? [...all, ...farm] : lord ? [core] : foes).map(f => [f, walk(f.pos, swim(u))]);
    /* towers and Nexus: what standing on k costs (a round shot, plus the tripwire if u walks in from outside) */
    const low = !core.gone && (u.hp < u.mx * (lord ? .5 : .4) || (u.mend && u.hp < u.mx * .8)); if (low) u.mend = 1; else delete u.mend; /* hurt: go home to the fountain and stay until 80% life */ const tank = (KIND[u.k].role === 'Tank' || (uc?.role === 'Siege' && army(me).length >= 4)) && u.hp > u.mx * .5, inR = (k, b) => dist(k, b.pos) <= KIND[b.k].r;
    const defs = G.U.filter(b => DEF(b) && b.o >= 0 && b.o !== me && aim(b, u));
    const danger = k => defs.filter(b => inR(k, b)).reduce((s, b) => s + KIND[b.k].d * tierOf(b.k, 'tw') * (b.fort ? FORT_POW : 1) * (inR(u.pos, b) ? 1 : 2), 0);
    const covered = k => defs.filter(b => inR(k, b)).every(b => G.U.some(a => a !== u && tanks(a, b, me)));
    const score = k => {
      let s = 0; const dg = danger(k);
      if (dg) { if (dg >= u.hp) s -= 60; else if (tank) s += 2; else s -= (covered(k) ? 1 : 4) + 10 * dg / u.hp }
      if (low) { s -= dist(k, core.pos) * 4; if (dist(k, core.pos) === 1) s += 20 } const dn = Math.min(...FD.map(([f, D]) => (D.get(k) ?? 40) - (f.k === 'b_core' ? 1.5 : 0)));
      if (!u.at && !peace() && foes.some(f => dist(k, f.pos) <= rng)) s += low ? 2 : lord ? 6 : 12; if (!low) s -= hold ? Math.max(0, dn - ZONE_R + 1) * 1.2 : lord && !raid.length && !push ? Math.abs(dn - 2) * .7 : dn; if (rng > 1 && dn < 2) s -= 2;
      if (KIND[u.k].heal || KIND[u.k].ward || KIND[u.k].might || KIND[u.k].sight || uc?.role === 'Support') s += .6 * Math.min(3, army(me).filter(a => a !== u && dist(a.pos, k) <= 2).length);
      if (G.chest.includes(k)) s += 5; if (hold && inZone(k)) s += 4; if (lev && awake() && !isFly(u) && dist(k, lev.pos) <= 2 + BOSS_WALK) s -= lord ? 7 : 1; return s + Math.random() * .5
    };
    const b = go.map(k => [score(k), k]).sort((a, b) => b[0] - a[0])[0]; if (b && b[0] > score(u.pos) + .3) { move(u, b[1]); return true } u.mv = 99;
  }
  return false;
}
if (typeof module !== 'undefined') module.exports = { CLS, clsHook, ascend, needAsc, clsOf, botPickCls, lordMx, HITS, diceLeft, buy, why, autoFight, roll, ULT, RACE, get G() { return G }, clr() { EV = [] }, newGame, endTurn, botStep, KIND, GOODS, HOME, pickUp, setDown, canRide, add, attack, ult, ultSpots, move, lordOf, get EV() { return EV }, RACE, SKIN, swings, ultLeft, reroll, bombSpots, bomb, MID, W, H, isCreep, inZone, zonePay, netWorth, income };
