# Blood Isles: similar games and design lessons

Research date: 2026-12-31. Done for patch 3.2.
NotebookLM notebook: **"Blood Isles - similar games"**. It is private, holds 45 imported web sources, and was built with a deep-research run.
Key numbers were checked against primary or wiki sources with WebSearch/WebFetch (links inline). Where sources disagree, both values are given.

Blood Isles in one line: a turn-based hex board game for 2-4 hot-seat players plus bots. A die roll sets how far units move. The game borrows MOBA pieces: Nexus, Lord hero, towers, roles, jungle camps, a neutral angel boss, a gold-paying center, and a late-game curse. It has 7 races, each with its own Lord ultimate.

---

## 1. Comparable games

| # | Game | Type | Closest overlap with Blood Isles |
|---|------|------|----------------------------------|
| 1 | Dota 2 | real-time MOBA | Nexus/Ancient, tiered towers, glyph, backdoor protection, jungle, Roshan ~ angel boss |
| 2 | League of Legends | real-time MOBA | turret aggro, anti-backdoor armor, turret plating/bulwark, ultimate VFX rules |
| 3 | Heroes of the Storm | real-time MOBA | Forts/Keeps/Core, Core scales with time, catapults, ultimate at level 10 |
| 4 | Guards of Atlantis II | MOBA board game | MOBA turned into a board game, zero luck, Tier 4 ultimate card |
| 5 | Trials of Maya | MOBA board game (2v2) | towers + lanes + fortress on a board, recycled minion economy |
| 6 | Super Fantasy Brawl | arena skirmish board game | champions + objective scoring instead of killing a base |
| 7 | Atlas Reactor | turn-based 4v4 "MOBA tactics" (shut down 2019) | turn-based hero combat, ultimates charged by energy, telegraphing |
| 8 | Culdcept series | dice-movement board + creatures | dice movement, holding land for toll income, ~ Blood Isles gold zones |
| 9 | Mage Knight | hero board game | fortified sites block ranged attacks: very close to the "tower DR vs ranged" idea |
| 10 | Into the Breach | grid tactics | every enemy attack telegraphed, buildings as the thing you defend |
| 11 | Wargroove / Advance Wars | grid tactics with commanders | commander "Groove"/CO Power = Lord ultimate with a charge meter and a showy activation |
| 12 | Kingdom Rush | tower defense | tower archetypes, map-wide spells (Rain of Fire ~ Blood Isles rain ult) |

---

## 2. Game by game

### 2.1 Dota 2
- **What it is:** a 5v5 MOBA. You win by destroying the enemy Ancient, which sits behind 3 tiers of lane towers, barracks and 2 Tier-4 towers.
- **Similar:** the Ancient works like the Nexus, Roshan works like the angel boss, and Dota has jungle camps and towers.
- **How base defense holds up late game:**
  - **Backdoor Protection:** every building except Tier-1 towers takes reduced damage and regenerates HP when no enemy *lane creeps* are nearby. Hero illusions and summons do **not** switch it off ([Liquipedia Ancients](https://liquipedia.net/dota2/Ancients), [teamsmurf tower explainer](https://teamsmurf.com/dota-2-towers-barracks-explained/)). In the notebook's sources the reduction is about 25% against normal units, plus fast regen that cannot go above the HP the building had when creeps were last present.
  - **Glyph of Fortification:** a team-wide button that makes all of your buildings (and lane creeps) invulnerable for a few seconds ([Liquipedia](https://liquipedia.net/dota2/Ancients)). Its cooldown has changed between patches. Older guides say 300 s and that it resets when the first tower falls ([Hotspawn](https://www.hotspawn.com/dota2/guide/how-to-use-glyph-of-fortification-in-dota-2)). A patch 7.42a write-up says 2 charges, 6 min each ([Winio](https://winio.ai/blog/articles/dota-2-glyph-fortification-charges-742)); this was not confirmed in official patch notes.
  - **Tower aggro:** towers switch to an enemy hero who attacks an allied hero nearby (notebook sources: [teamsmurf](https://teamsmurf.com/dota-2-towers-barracks-explained/)). Towers also gain bonus armor for each enemy hero in range.
  - **High ground:** attacks from low ground up onto high ground have a 25% miss chance. Defenders get the terrain advantage.
- **Lessons for Blood Isles:**
  1. **One Glyph per player per game:** an instant "Nexus + towers immune this turn" button, used once. It lets the defender answer a dive.
  2. **Only "creep-equivalents" disable the protection.** The Lord, summons and flying units should not count as tanks. Only real melee or Tank-role units next to the tower switch its protection off.

### 2.2 League of Legends
- **What it is:** a 5v5 MOBA. Turrets protect inhibitors, which protect the Nexus.
- **How base defense holds up late game (verified on [official LoL wiki: Turrets](https://wiki.leagueoflegends.com/en-us/Turrets)):**
  - **Call for help:** a turret that is not already shooting a champion switches to any enemy champion who damages an allied champion within 1400 range.
  - **Reinforced Armor:** **80% damage reduction, including true damage**, while no enemy minions (or Rift Herald) are nearby. Pets and neutral monsters do not switch it off. It turns off instantly and comes back after 3 s.
  - **Warming Up:** each consecutive shot on a champion adds +50% damage, up to +150%. The longer you tank the tower, the more it hurts.
  - **Bulwark / plating:** at 90/75/55/30% HP the turret gains stacks of bonus armor and magic resist, and gains more when more enemy champions are near. The tower gets *tougher as it gets lower*.
  - **Nexus turrets** respawn at 40% HP and regenerate in bands (up to 40 / 70 / 100%).
  - The **Nexus itself has no backdoor protection** ([LoL wiki Backdoor](https://leagueoflegends.fandom.com/wiki/Backdoor)).
- **Ultimate VFX (Riot's own guides):** an ultimate gets the highest saturation, opacity and value range in a champion's kit. "Visual impact should match gameplay impact." Clarity comes before spectacle: indicators must show where the hit lands before it lands ([Clarity in League](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/), [VFX style guide](https://nexus.leagueoflegends.com/en-us/2017/10/dev-leagues-vfx-style-guide/), [style guide PDF](https://nexus.leagueoflegends.com/wp-content/uploads/2017/10/VFX_Styleguide_final_public_hidpjqwx7lqyx0pjj3ss.pdf)).
- **Lessons:**
  1. **"Lower HP, tougher tower" is an industry standard.** LoL's Bulwark is a direct precedent for the requested "below 40% HP: shield + 40% DR + 2x damage for 3 turns". LoL tops out at 80% DR, so the requested 70% DR when nobody tanks is in line.
  2. **Ramping tower damage on whoever stays in range** (like Warming Up) makes tanking a real job: rotate tanks, don't just park one unit.

### 2.3 Heroes of the Storm
- **What it is:** Blizzard's MOBA. Lanes have Forts and Keeps; the Core can't be damaged until one lane's Fort and Keep are both down ([HotS wiki Fort](https://heroesofthestorm.fandom.com/wiki/Fort), [Blizzard: Battleground Basics](https://news.blizzard.com/en-gb/heroes-of-the-storm/20720248)).
- **Base defense:** the **Core shoots back with infinite ammo**, and its damage, HP and shields **grow every minute up to 20 min** ([HotS wiki Core](https://heroesofthestorm.gamepedia.com/core)). Blizzard's 2018 update removed tower ammo to make early pushes count more ([Blizzard 2018 update](https://news.blizzard.com/en-gb/article/21295033/2018)). Community sources in the notebook also say structures go for minions before heroes. Losing a Fort or Keep gives the enemy catapults. Comebacks come from late fights paying more XP and from longer death timers at high level.
- **Lessons:**
  1. **The Nexus attacks every turn and scales with the turn number.** This directly supports the request "Nexus hits the nearest unit every turn". Scaling it with time (capped, like HotS at 20 min) keeps late-game dives dangerous.
  2. **"Core locked until a lane is broken":** the Nexus could be untargetable until at least one of that player's towers is destroyed.

### 2.4 Guards of Atlantis II
- **What it is:** a zero-luck, card-driven team MOBA board game for 4-10 players ([Dice Tower](https://dicetower.com/board-game/267609), [Way Too Many Games](https://waytoomany.games/2023/05/08/guards-of-atlantis-ii-is-the-best-moba-board-game-yet/)).
- **Similar:** a MOBA turned into a board game on a hex-like grid, with heroes that level up.
- **Mechanics:** three win conditions: push the battle zone into the enemy throne, win the final wave, or use up the enemy's respawn tokens ([Meeple Mountain](https://www.meeplemountain.com/reviews/guards-of-atlantis-2)). Heroes have no HP. Adjacent allied minions give +1 defense, enemy minions give -1. **Heavy minions can't be attacked until their other minions are dead.** Killing a high-level hero costs the enemy *more* respawn tokens.
- **Ultimates:** at max level a **Tier 4 ultimate card** sits face up as a permanent passive.
- **Lessons:**
  1. **Defense comes from units standing next to you** (+1 per adjacent ally minion). Blood Isles towers could take reduced damage for each friendly unit next to them, which turns "tanking the tower" into board positioning.
  2. **Several ways to win** keep late games from all ending the same way. The curse already does some of this. A "Lord kill costs more when the Lord is high value" rule is a cheap catch-up tool.

### 2.5 Trials of Maya
- **What it is:** a 2v2 tabletop MOBA with towers, lanes, minions and an enemy fortress to destroy (source: the Player Elimination review "The New MOBA – A Trials of Maya Review", imported into the NotebookLM notebook; not checked against a second source).
- **Mechanics:** minions start neutral and hit back when attacked. Health chips you take off them go into your team's bank, and the killing blow lets you redeploy the minion for your side.
- **Lesson:** make the economy a closed loop. Jungle camps in Blood Isles could be "recruited" on the last hit instead of just paying gold. That gives the losing player a way to rebuild.

### 2.6 Super Fantasy Brawl
- **What it is:** a 2-4 player miniatures skirmish game. Players score objective cards; first to 5 trophies wins ([Big Boss Battle](https://bigbossbattle.com/?p=72527), [Dice Tower](https://dicetower.com/board-game/194517)).
- **Mechanics:** objectives score only at the start of your turn, so the opponent gets one turn to break them up. The arena has traps.
- **Lesson:** the center gold zone could pay **at the start of your next turn** instead of right away. That gives the other players a window to contest it.

### 2.7 Atlas Reactor (Trion, 2016-2019)
- **What it is:** a 4v4 turn-based tactics game with MOBA heroes. Each turn is a blind decision phase, then resolution in fixed phases: **Prep, Dash, Blast, Move** ([Wikipedia](https://en.wikipedia.org/wiki/Atlas_Reactor), [PC Gamer](https://www.pcgamer.com/atlas-reactor-is-an-unusual-turn-based-multiplayer-tactics-game)).
- **Ultimates:** energy fills over time and when you land hits, and 100 energy unlocks the ultimate. Enemies can see an **"Ult!" marker** on a hero whose ultimate is ready. Some big skills are **telegraphed across turns**: a ground marker on turn 1, detonation on turn 2. Players also have a 2-per-match **taunt** that plays a short character video before the ability (notebook sources: Atlas Reactor wiki/guides).
- **Lessons:**
  1. **A cinematic "taunt cut-in" before an ultimate.** Pause the board, show a close-up of the Lord, then the effect. This is the turn-based answer to "make ultimates spectacular", and turn-based games have time for it.
  2. **Big map-wide ultimates (beam, meteor) can mark the ground for a turn before they hit.** That makes them readable and fair in hot-seat play, and the warning itself builds hype.

### 2.8 Culdcept (Saga / Revolt / Begins)
- **What it is:** Monopoly-style dice movement plus collectible creatures. You place creatures on land to claim it and charge tolls, and you can upgrade land ([GameSpot](https://www.gamespot.com/reviews/culdcept-review/1900-6085672/), [Destructoid Revolt](https://destructoid.com/?p=223007)).
- **Similar:** a die roll sets movement, gold comes from owning board spaces, and creatures fight over land.
- **Reviews:** players enjoy the mix, but **heavy reliance on dice luck** is a common complaint. Culdcept softens it with spell cards that change or fix rolls.
- **Lesson:** Blood Isles already sells extra dice. Also consider a **"fix a die to N" item or support skill**, so a good player can beat a bad roll when it matters (for example, reaching the tower to tank it).

### 2.9 Mage Knight (board game)
- **What it is:** a solo or competitive hero adventure board game on hex tiles ([RulesPal rulebook](https://rulespal.com/mage-knight/rulebook)).
- **Key mechanic:** defenders in keeps, mage towers and cities are **fortified**. Ranged attacks can't hit them in the ranged phase; only Siege attacks can. Units that are **double-fortified** can't be hit even by Siege until melee ([Ultraboardgames: revealing tiles](https://ultraboardgames.com/mage-knight/revealing-tiles.php)).
- **Lesson:** this is the board-game precedent for **"tower takes 70% less damage from out-of-range attackers unless someone is tanking"**. Present it as a clear status word on the tower, for example a **"FORTIFIED"** badge, and show it switching off when a melee or tank unit stands next to the tower.

### 2.10 Into the Breach
- **What it is:** grid tactics with mechs. Every enemy attack is shown a turn ahead, and you protect city buildings ([Game Developer: Road to the IGF](https://gamedeveloper.com/game-platforms/road-to-the-igf-subset-games-i-into-the-breach-i-)). The developers chose telegraphing so that "every death feels like the player's fault" and cut down on randomness.
- **Lessons:**
  1. **Show the tower's and Nexus's next target in advance**: a red reticle on the hex they will hit next turn. This makes tanking a decision, not a surprise.
  2. **"Sacrifice cool ideas for clarity"** ([Game Developer UI interview](https://gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-)). Flashy ultimates still need a crisp area-of-effect outline.

### 2.11 Wargroove / Advance Wars
- **What it is:** turn-based grid tactics where your commander is a unit on the board. **Wargroove:** each commander's "Groove" charges every turn and faster in combat, finishing blows charge it most, and Wargroove 2 adds a second tier at 200% ([Wargroove wiki: Grooves](https://wargroovewiki.com/Grooves), [HyperX list](https://blog.hyperx.com/article/7050/all-commanders-and-groove-powers-in-wargroove)). **Advance Wars:** CO Power and Super CO Power fill a star meter, and activation plays a full-screen cut-in with a CO-specific jingle ([Advance Wars wiki: CO Power](https://advancewars.fandom.com/wiki/CO_Power)).
- **Lessons:**
  1. **A charge meter alongside the "roll a 6" trigger.** For example, a roll of 6 *or* a full meter (filled by kills and damage taken) unlocks the ultimate. This cuts the swinginess.
  2. **Each race gets its own activation sting**: a 1-2 s full-screen banner with the Lord portrait, the race color and a music cue, before the 3D effect plays.

### 2.12 Kingdom Rush
- **What it is:** a tower-defense series. It has 4 tower archetypes with branching tier-4 upgrades, plus map-wide spells: **Rain of Fire** (player-aimed meteors) and **Call Reinforcements** ([Wikipedia](https://en.wikipedia.org/wiki/Kingdom_Rush), [Game Developer level design](https://www.gamedeveloper.com/design/kingdom-rush---the-wonderful-campaign-level-design)). Rain of Fire is a close match to Blood Isles' rain ultimate.
- **Lessons:**
  1. **Towers with clear roles and silhouettes** (archer, mage, artillery, barracks) are easy to read. The tower you buy for 250 could look different once upgraded, so players can see its 1000 true-damage aura on the board.
  2. A meteor-style ultimate looks best with a **staggered impact sequence**: several meteors landing a few frames apart with screen shake. One big blob looks weaker.

---

## 3. Synthesis: tower and Nexus defense for patch 3.2

What the user asked for, and the precedent for each part:

| Requested change | Precedent | Suggested implementation detail |
|---|---|---|
| Towers hit harder and more often | LoL Warming Up (+50% per shot up to +150%), HotS Core scaling | A flat buff plus optional ramp on a unit that stays in range for several turns |
| Below 40% HP: shield (20% max HP) + 40% DR + 2x damage for 3 turns, once per game | LoL Bulwark at 90/75/55/30% HP, Dota Glyph, LoL Nexus turret regen bands | Show a visible dome/rune shield and a turn counter. Fire it **once**, like a Glyph |
| No tank present: 70% DR against out-of-range attackers | LoL Reinforced Armor 80% incl. true damage, Dota backdoor protection, Mage Knight Fortified | Name it **Fortified**. Only melee or Tank-role units next to the tower switch it off, not the Lord, summons or flyers (Dota rule) |
| Nexus hits the nearest unit every turn | HotS Core attacks with infinite ammo and scales with time; LoL turret call for help | Optional: prefer whoever hit an allied unit or Lord last (call for help), otherwise the nearest |
| 250-gold tower: 1000 true damage every turn (on every player's turn), ignores flyers, range 3 | Kingdom Rush tower archetypes; Dota towers 700 range | Show the attack-range ring and a telegraph reticle (Into the Breach) on the hex it will hit |

Extra ideas from the research (optional):
- **Glyph button:** each player gets one "fortify all my buildings this round" per game (Dota).
- **The Nexus can't be targeted until one of its towers falls** (HotS/Dota tier gating).
- **The center zone pays at the start of your next turn** so others can contest it (Super Fantasy Brawl).
- **Ultimate meter as a backup to rolling a 6** (Wargroove/Advance Wars).

## 4. Synthesis: ultimate presentation

1. **Cut-in before the effect** (Advance Wars CO Power, Atlas Reactor taunt videos): freeze the board, show a 1-1.5 s banner with the Lord's face, the race color, the ultimate name and a music sting, then play the 3D effect.
2. **Visual weight matches gameplay weight** (Riot VFX style guide): ultimates get the most saturation and brightness in the game, and normal attacks stay muted so ultimates stand out.
3. **Telegraph, then impact** (Into the Breach, Atlas Reactor "The Big One"): show the target area outline or ground rune for about 0.5 s, then the hit. For map-wide ultimates, darken the sky first.
4. **Clarity first** (Riot, Subset): the area-of-effect outline stays visible over the particles, and damage numbers float clearly after the hit.
5. **Stagger multi-hit effects** (Kingdom Rush Rain of Fire): meteors, rain drops and beam pulses land in a sequence, with camera shake that peaks on the last hit.

## 5. Caveats
- Dota Glyph cooldown and backdoor numbers differ across patches and sources. Liquipedia's Buildings page returned 403 to the fetcher, so current values were not confirmed.
- The Heroes of the Storm claim that structures target minions first comes from community forum sources in the notebook, not from Blizzard.
- The Atlas Reactor taunt and energy details come from fan wikis and guides; the game has been offline since 2019.
- The search found no "Battle Rattle" or "Mobax" MOBA board games, so they were left out. "Pocket MOBA"-style mobile games were not covered.
