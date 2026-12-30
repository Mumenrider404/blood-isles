# Blood Isles: Lord Ascendancy (สายอาชีพ Lord ช่วงกลางและท้ายเกม)

เขียนโดย Claude (Opus 5.5) agent

> สถานะ: Proposal สำหรับออกแบบ ยังไม่มีโค้ด อ้างอิงโค้ดจาก `core.js` บน branch `patch-3.2` (commit `d10ad4c`)
> แรงบันดาลใจ: Ascendancy class ของ Path of Exile (เลือกสายย่อยหนึ่งสายแล้วเปลี่ยนวิธีเล่น) แต่ชื่อ กลไก และตัวเลขทั้งหมดออกแบบใหม่ให้เข้ากับ Blood Isles
> `research/playstyle-guide-gemini.md` ยังเป็นไฟล์ว่างตอนที่เขียน เอกสารนี้จึงอ้างเฉพาะโค้ดจริง

---

## 0. สรุปสั้น (TL;DR)

- **เลือกสาย (Path) ตอนเข้า Mid game (รอบ 8)** ได้ passive ทันที และ **ult ของ Lord เปลี่ยนเป็นเวอร์ชันของสายนั้น**
- **ปลดล็อก Capstone ตอนเข้า Late game (รอบ 16)** อัตโนมัติ ไม่ต้องเลือกซ้ำ
- 7 Lord x 3 สาย = 21 สาย ทุกเผ่ามีครบ 3 แนว: **Siege/Tank (ดันป้อม)**, **Carry/Assassin (ฆ่า)**, **Support/Control (คุมเกม)**
- เปลี่ยนสายไม่ได้ (ใน v1) เลือกแบบลับ แล้วเปิดเผยพร้อมกันตอนต้นรอบ 9 เพื่อไม่ให้ที่นั่งหลังได้เปรียบ counter-pick
- PoC 3 สายแรก: **Bastion Marshal (Human, Siege)**, **Soul Reaper (Demon, Assassin)**, **Glade Queen (Fairy, Support)**
- ความเสี่ยงใหญ่สุด: Late game สั้นมากเพราะ Curse (Lord ตายจาก Curse ล้วนๆ ราวรอบ 22) และ ult ออกไม่บ่อย (ต้องได้ 6) ดังนั้น **passive ต้องเป็นตัวหลัก ult variant เป็นแค่สีสัน**

---

## 1. ข้อเท็จจริงจากโค้ดที่ใช้เป็นฐานตัวเลข

ตัวเลขทุกตัวใน `core.js` เขียนเล็กแล้วคูณ `S = 400` เอกสารนี้ quote เป็นเลขในเกมแล้ว

| ค่า | Early (1-7) | Mid (8-15) | Late (16+) | ที่มาในโค้ด |
|---|---|---|---|---|
| Lord life | 40,000 | 54,000 | 68,000 | `KIND.lord.hp 100` x `TIER.all.hp [1,1.35,1.7]` |
| Lord damage (ตีปกติ) | 4,000 | 5,400 | 6,800 | `KIND.lord.d 10` x `TIER.all.d` |
| Lord armor / crit / range | 800 / 20% / 1 | เท่าเดิม | เท่าเดิม | `arm 2`, `cr .2`, `r 1` |
| Ult multiplier | x1.0 | x1.4 | x1.8 | `TIER.all.ult` |
| Tower shot (true) | 1,800 | 2,520 | 3,240 | `d 4.5` x `TIER.all.tw` |
| Nexus shot (true) | 3,000 | 4,200 | 5,400 | `d 7.5` x `TIER.all.tw` (Last Stand x2) |
| Fountain heal | 600 | 800 | 1,000 | `FOUNT` ทุกเทิร์นของทุกผู้เล่น |
| Nexus life | 48,000 | 48,000 | 48,000 | ไม่ scale ตาม phase |

### Ult เดิมทั้ง 7 (ตัวเลข Early / Mid / Late)

| Lord | Ult | ผลเดิม |
|---|---|---|
| Human | Kingsfall | เส้นตรงถึงกำแพง 6,000 + 15% ของเลือดที่เหลือ (Mid 8,400 + 21%, Late 10,800 + 27%) โดนสิ่งก่อสร้างด้วย แต่โดน cut 70% ถ้าไม่มีคนแทงก์ |
| Demon | Damnation | ศัตรู 1 ตัวในระยะ 3: warrior ตายทันที, Lord เสีย 25% ของเลือดที่เหลือ ใช้กับสิ่งก่อสร้างไม่ได้ |
| Alien | Orbital Ray | ศัตรูทุกตัวทั้งแมพ 1,200 (1,680 / 2,160) รวมสิ่งก่อสร้าง (แต่โดน cut 70%) |
| Mage | Star Gate | วาร์ป Lord + พวกในระยะ 3 ไปที่ไหนก็ได้ ดาวตกรอบ 2 ช่อง 8,000 + stun (11,200 / 14,400) ไม่โดนสิ่งก่อสร้าง |
| Dino | Devour | กิน warrior ในระยะ 2 ฮีลเท่าเลือดที่กิน, Lord ในระยะ 2 โดน 6,000 (8,400 / 10,800), stun ทุกตัวในระยะ 3 |
| Leviathan | Primordial Rain | ฝน 3 เทิร์น soak 800/เทิร์น/ชั้น, 3 ชั้น = flood 4,000 (5,600 / 7,200) แล้ว dry 1 รอบ |
| Fairy | Fae Flight | Lord บิน 3 เทิร์น ไม่โดนดาเมจเลย (`hurt` คืน 0 เมื่อ `wing > 0`) |

### ข้อเท็จจริงที่กำหนดกรอบการออกแบบ

1. **Late game สั้น** Curse เริ่มรอบ 16: ดาเมจต่อรอบ = `((round-16)*4+4) * 400 * 1.7` = 2,720 / 5,440 / 8,160 / 10,880 / 13,600 ... สะสมถึง 68,000 ราวรอบ 22 (ถ้าไม่มีฮีลเลย) ดังนั้น capstone มีอายุใช้งานจริงแค่ประมาณ 4-6 รอบ
2. **Ult ออกไม่บ่อย** ต้องมีผลรวมลูกเต๋าครบ 6 ต่อหนึ่ง ult ประมาณการคร่าวๆ ราว 0.2-0.35 ult ต่อเทิร์น (ขึ้นกับ Cursed Die) หมายถึงราว 2-3 ครั้งใน Mid และ 1-2 ครั้งใน Late ต่อผู้เล่น (เป็นการประมาณจากกฎ ยังไม่ได้ sim) ข้อสรุป: **passive ต้องแบกพลังของสาย** ult variant ต้องเปลี่ยน "ความรู้สึก" แต่ไม่ควรเป็นแหล่งพลังหลัก
3. **กฎป้อม**: ตีจากนอกระยะโดยไม่มีตัวจริงยืนแทงก์ในระยะ โดน cut 70% (`UNTANKED = .3`), summon (`u.wild`) แทงก์ไม่ได้, Last Stand ลด 40% และยิงแรง x2 สาย Siege ทุกสายในเอกสารนี้ "งัด" กฎนี้แบบมีเพดาน ไม่ลบกฎทิ้ง
4. **Curse ผ่าน `hurt(..., by = -1)`** ทำให้ `wing > 0` (Fae Flight) กันดาเมจ Curse ได้ทั้งหมด เป็นช่องโหว่ที่มีอยู่แล้วก่อน proposal นี้ (ดูข้อ 7 Risks)
5. ชื่อ constant `CAP = 12` ถูกใช้แล้วใน `core.js` อย่าตั้งชื่อ constant ของระบบนี้ว่า `CAP`

---

## 2. Flow การเลือกสาย

### 2.1 จังหวะเวลา (Trigger)

| ช่วง | รอบ | เกิดอะไร | เหตุผล |
|---|---|---|---|
| Early | 1-7 | ยังไม่มีสาย เล่นตาม race เดิม | ให้ผู้เล่นใหม่เรียนรู้ Lord พื้นฐานก่อน |
| Ascension | 8 (เริ่ม Mid, ตรงกับ `PHASE_AT[0]`) | ตอนเริ่มเทิร์นแรกของตัวเองในรอบ 8 เปิด dialog เลือกสาย (ก่อน Roll) ได้ **Path passive + Ult variant** ทันที | ผูกกับ phase ที่มีอยู่แล้ว ผู้เล่นได้เห็นเกม 7 รอบ รู้ว่าศัตรูเป็นเผ่าอะไร สร้างป้อมกี่อัน |
| Reveal | 9 | สายของทุกคนเปิดเผยพร้อมกัน (ไอคอนตราบน Lord) | ผู้เล่นที่ได้เทิร์นท้ายในรอบ 8 จะไม่ได้เปรียบเพราะเห็นสายคนอื่นก่อน |
| Capstone | 16 (เริ่ม Late, ตรงกับ `PHASE_AT[1]` และ `CURSE`) | Capstone เปิดอัตโนมัติ แสดงแบนเนอร์ใหญ่พร้อม "The Curse awakens" | Late เป็นช่วงปิดเกม capstone ต้องเป็นเครื่องมือปิดเกม ไม่ใช่เครื่องมือยื้อ |

ทางเลือกที่พิจารณาแล้วไม่เลือก:

- **ปลดล็อกจากเงื่อนไข (ฆ่า Seraphine, ฆ่าครบ N ตัว)**: เข้ากับ PoE แต่ทำให้คนนำอยู่แล้วได้สายก่อน = snowball
- **Capstone ที่รอบ 13**: ให้อายุ capstone ยาวขึ้น แต่ตัดขาดจาก phase ที่ผู้เล่นรู้จักอยู่แล้ว เก็บไว้เป็นตัวเลือก tuning ถ้า sim พบว่า capstone แทบไม่มีผล (ดู Self-critique)

### 2.2 เปลี่ยนสายได้ไหม

**v1: ไม่ได้** เหตุผล: (1) ทำให้การเลือกมีน้ำหนัก (2) อ่านเกมคู่ต่อสู้ได้ (3) บอทง่ายขึ้นมาก
ทางเลือกอนาคต: "Rite of Renewal" จ่าย 500 gold เปลี่ยนได้ 1 ครั้งก่อนรอบ 12 (ยังไม่แนะนำให้ทำ)

### 2.3 ถ้าไม่เลือก

- เวลาเทิร์นยังเดินตามปกติ (30/60/90 วินาที) ถ้าหมดเวลา ระบบเลือก "สายแนะนำ" ให้ (ใช้ฟังก์ชันเดียวกับบอท `botPickCls`)
- กด Roll ไม่ได้จนกว่าจะเลือก (ปุ่ม Roll แสดง "Choose your path first")

### 2.4 UI mockup

```
+---------------------------------------------------------------------------+
|  ASCENSION  ·  Mid game begins  ·  Ragnar, choose your Lord's path       |
|  เลือกได้ครั้งเดียว ศัตรูจะเห็นสายของคุณตอนต้นรอบ 9                         |
+-----------------------+------------------------+--------------------------+
|  [ shield crest ]     |  [ crown crest ]       |  [ dove crest ]          |
|  BASTION MARSHAL      |  CROWN DUELIST         |  OATHKEEPER              |
|  Siege · Tank         |  Carry · Assassin      |  Support · Control       |
|  ------------------   |  ------------------    |  ------------------      |
|  NOW (Mid)            |  NOW (Mid)             |  NOW (Mid)               |
|  Life +15% (62,100)   |  Crit 35%              |  Allies within 2 heal    |
|  Armor 1,200          |  Damage +15% (6,210)   |  1,600 each turn         |
|  Towers hit you -20%  |                        |  +10 food                |
|  ------------------   |  ------------------    |  ------------------      |
|  ULT: Kingsfall       |  ULT: Kingsfall        |  ULT: Kingsfall          |
|  -> Ram Line          |  -> Execution Line     |  -> Oath Line            |
|  6 tiles, full damage |  25% of life left,     |  heals allies in line    |
|  to structures        |  +3 walk on a kill     |  8,400 + 4,000 shield    |
|  ------------------   |  ------------------    |  ------------------      |
|  ROUND 16 CAPSTONE    |  ROUND 16 CAPSTONE     |  ROUND 16 CAPSTONE       |
|  Siege Standard       |  Regicide              |  Hallowed Road           |
|  ------------------   |  ------------------    |  ------------------      |
|  Strong vs towers     |  Strong vs Mage, Fairy |  Strong vs Alien poke    |
|  Weak vs kiting       |  Weak vs armor, towers |  Weak vs Dino burst      |
|  [ Choose ]           |  [ Choose ]   (*rec)   |  [ Choose ]              |
+-----------------------+------------------------+--------------------------+
   (*rec) = สายที่บอทจะเลือกให้ถ้าหมดเวลา
```

หลังเลือก:

- Lord ได้ตราเล็กลอยเหนือหัว (สีประจำสาย) และ tooltip แสดงสาย
- ปุ่ม ULT แสดงชื่อ variant เช่น "Kingsfall: Ram Line"
- หน้า Shop header (`ui.js` บรรทัดที่แสดง `RACE[p.rc].pas`) เพิ่มบรรทัด Path + Capstone (สีเทาจนถึงรอบ 16)
- รอบ 16: แบนเนอร์ `ev('big', { s: 'Capstone: Siege Standard', d: ... })`

---

## 3. 21 สาย: รายละเอียดทีละเผ่า

รูปแบบทุกสาย: **P1** = passive ตอนเลือก (รอบ 8), **ULT** = variant ของ ult (ใช้ตั้งแต่รอบ 8), **CAP** = capstone (รอบ 16)
ถ้าไม่ระบุ ตัวเลข ult ยังคูณ `TIER.ult` ตามเดิม (x1.4 Mid, x1.8 Late)

### 3.1 Humans (Kingsfall, Supply Lines) "อัศวินแห่งอาณาจักรเก่า"

#### H1. Bastion Marshal `h_bastion` · Siege/Tank
*"กำแพงเหล็กที่เดินได้ พังประตูเมืองด้วยดาบเล่มเดียว"*

| | รายละเอียด |
|---|---|
| P1 Plate of the Realm | Lord life +15% (Mid 62,100, Late 78,200), armor 800 -> 1,200, ดาเมจจาก tower/Nexus ที่ยิง Lord ลด 20% (Archer Mid 2,520 -> 2,016, Nexus Mid 4,200 -> 3,360) |
| ULT Kingsfall: Ram Line | เส้นยาวสูงสุด 6 ช่อง (เดิมถึงกำแพง) สิ่งก่อสร้างในเส้นรับดาเมจ **ไม่โดน cut 70%** (Last Stand ยังลด 40%) และ +10% ของ max life ของสิ่งก่อสร้าง ตัวอย่าง Archer Tower 24,000 เต็มเลือดใน Mid: (6,000 + 3,600) x 1.4 + 2,400 = **15,840** (เดิมถ้าไม่มีคนแทงก์ ~4,032) Nexus รับแค่ครึ่งของโบนัสนี้ |
| CAP Siege Standard | Lord ตีสิ่งก่อสร้าง x1.5 (Late 6,800 -> 10,200), warrior ของเราในระยะ 2 จาก Lord ตีสิ่งก่อสร้าง +25% |
| Counterplay | kite ด้วยตัวยิงไกล (Plesiosaur, Pixie Archer), Throne of Night ลด 30%, Damnation 25% เลือดที่เหลือ (ยิ่งเลือดเยอะยิ่งเจ็บ) |
| แพ้/ชนะทาง | ชนะ: เผ่าที่ตั้งป้อมนิ่ง (Human, Mage turtle, Riftwarden) · แพ้: Abyssal Hunter, Tide Oracle (slow), Soul Reaper (ไม่สน armor) |
| Implementation | `CLS.h_bastion = { hp: 1.15, arm: 400, twIn: .8, ult: 'ram' }` · `shot()` คูณ `twIn` ถ้าเป้าเป็น Lord มีสาย · `ultGo` hlord: `line = line.slice(0, 6)` และเรียก `hurt` ด้วย flag `nocut` สำหรับ `isB(v)` (เพิ่ม global `NOCUT` แบบเดียวกับ `SRC`) · `weapons()` คูณ 1.5 เมื่อเป้าเป็นสิ่งก่อสร้าง (ต้องรู้เป้า: ย้ายตัวคูณไปที่ `attack()`) · VFX: เส้น Kingsfall สั้นลง + กระแทกที่ป้อม |
| ความซับซ้อน | **S** |
| Bot | เลือกเมื่อศัตรูรวมกันมี tower >= 2 ตัวหรือ Nexus ศัตรูอยู่ใกล้ (ระยะเดิน <= 12) · ult: ใช้ `worth()` เดิมแต่ให้ structure น้ำหนัก 3 · move: เมื่อ army >= 4 Lord ไม่ถอยจาก danger ของป้อม (ถือเป็น `tank` ใน `score()`) |

#### H2. Crown Duelist `h_duelist` · Carry/Assassin
*"นักดาบประจำราชสำนักที่จบศึกด้วยการท้าดวลกษัตริย์ศัตรู"*

| | รายละเอียด |
|---|---|
| P1 Riposte | crit 20% -> 35%, Lord damage +15% (Mid 6,210, crit 15,525) |
| ULT Kingsfall: Execution Line | ส่วนเปอร์เซ็นต์ 15% -> 25% ของเลือดที่เหลือ (Mid x1.4 = 35%) ส่วน flat เท่าเดิม ถ้าเส้นนี้ฆ่าได้อย่างน้อย 1 ตัว Lord ได้เดินเพิ่ม 3 ช่อง (`u.mv -= 3`) |
| CAP Regicide | ตีปกติใส่ Lord ศัตรูที่เลือดต่ำกว่า 40% x1.5 · crit ของ Lord ฮีล Lord 2,000 (เพดานฮีลจากสาย 4,000/รอบ) |
| Counterplay | Shield Champion / Ankylo ยืนบัง, Fae Flight, Throne aura, tower ยิงเต็ม (ไม่มีลดดาเมจ) |
| แพ้/ชนะทาง | ชนะ: Mage, Fairy (Lord บาง), Chronomancer · แพ้: Titan, Briar Warden, Tyrant |
| Implementation | `{ cr: .35, d: 1.15, ult: 'exec' }` · `ultGo` hlord ใช้ `pct = cls.ult === 'exec' ? .25 : .15` · on-kill ใน ult: นับ `hits` ที่ตาย · `attack()` ตัวคูณ Regicide · ตัวนับฮีลต่อรอบ `u.healR = { r, n }` |
| ความซับซ้อน | **S** |
| Bot | เลือกเมื่อ army ของตัวเองน้อยกว่าค่าเฉลี่ยศัตรู (ต้องพึ่ง Lord) · ult: เลือกเส้นที่มี Lord ศัตรูก่อน · move: รัศมี `raid` ของ Lord 5 -> 7 |

#### H3. Oathkeeper `h_oath` · Support/Control
*"อัศวินผู้ถือคำสาบาน ปกป้องทุกคนที่ยืนข้างหลัง"*

| | รายละเอียด |
|---|---|
| P1 Vow of Shelter | ต้นเทิร์น พวกในระยะ 2 จาก Lord ฮีล 1,600 · Supply Lines 10 -> 20 food |
| ULT Kingsfall: Oath Line | ดาเมจศัตรู -30% (flat 4,200 x tier, ส่วนเปอร์เซ็นต์ 10%) พวกที่ยืนในเส้นฮีล 6,000 x tier (Mid 8,400) + shield 4,000 (ไม่ซ้อน ward เอาค่าสูงกว่า) เลือกเส้นที่มีแต่พวกได้ |
| CAP Hallowed Road | เส้นของ Oath Line คงอยู่ 2 รอบ: พวกที่เริ่มเทิร์นบนเส้นฮีล 1,200 และเดิน +1, ศัตรูที่เริ่มเทิร์นบนเส้นโดน 1,200 |
| Counterplay | Damnation ฆ่าตัวที่ถูกฮีลทันที, กระจายตัวหลบเส้น, AOE ระเบิดกลุ่ม |
| แพ้/ชนะทาง | ชนะ: Alien (Orbital poke), Tide Oracle (attrition) · แพ้: Devour/Apex (กินทั้งกลุ่ม), Soul Reaper |
| Implementation | `auras()` เพิ่มบล็อก Lord · `ultSpots` hlord: รวมเส้นที่มีพวก · `G.road = [{ tiles, o, until }]` + ประมวลใน `begin()` · VFX เส้นทองค้างบนพื้น (`ev('tile')` แบบใหม่) |
| ความซับซ้อน | **M** |
| Bot | เลือกเมื่อ army >= 6 ตอนรอบ 8 · ult เมื่อผลรวมเลือดที่หายไปของพวกในเส้น >= 10,000 หรือเส้นโดนศัตรู >= 2 ตัว |

### 3.2 Demons (Damnation, Blood Pact) "โล่ พิษ และพลังดิบ"

#### D1. Pit Tyrant `d_tyrant` · Siege/Tank
*"เจ้านรกที่เดินเข้าป้อมศัตรูแล้วดูดเลือดจากกำแพง"*

| | รายละเอียด |
|---|---|
| P1 Infernal Hide | Lord life +15% (Mid 62,100) · Blood Pact ฮีล 1,200 -> 2,400 · 20% ของดาเมจที่ Lord ตีสิ่งก่อสร้างฮีล Lord (เพดานรวมฮีลจากสาย 4,000/รอบ) |
| ULT Damnation: Sunder | เลือก **tower** ศัตรูในระยะ 3 ได้ (ไม่ใช่ Nexus): เสีย 35% ของเลือดที่เหลือ ไม่โดน cut 70% แต่ shield ของ Last Stand ซับก่อน ใช้กับ warrior/Lord เหมือนเดิม |
| CAP Brimstone Presence | tower และ Nexus ศัตรูในระยะ 3 จาก Lord ยิงเบาลง 25% (ทุกเป้า) และ Last Stand x2 ไม่มีผลกับ Lord |
| Counterplay | ตัวไวหนี (Hellhound, Megalodon), เลิกตั้งป้อมแล้วไปตี Nexus ของ Demon แทน, Star Gate ข้ามหัว |
| แพ้/ชนะทาง | ชนะ: Human/Mage turtle, Bastion · แพ้: Fae Flight (Moonblade), Starblade, Abyssal |
| Implementation | `ultSpots` dlord: รวม `KIND[v.k].tower` · `ultGo` dlord: ถ้า tower ใช้ `hurt(v, ceil(v.hp*.35), me, 0, 1)` ผ่าน `NOCUT` · `shot()` ตัวคูณ aura (เช็คระยะ Lord ที่มีสายจากผู้เล่นที่ถูกยิง... คือ Lord ของฝั่งเป้า) · `kill()` Blood Pact อ่านค่าจาก cls |
| ความซับซ้อน | **M** |
| Bot | เลือกเมื่อศัตรูใกล้สุดมี tower >= 2 · ult: ถ้าไม่มี Lord ศัตรูที่คุ้มกว่าในระยะ เลือก tower เลือดต่ำสุดในระยะ |

#### D2. Soul Reaper `d_reaper` · Carry/Assassin
*"เคียวแห่งนรก เก็บวิญญาณทีละดวงจนแข็งแกร่งขึ้นเรื่อยๆ"*

| | รายละเอียด |
|---|---|
| P1 Scythe Reach | ระยะ Damnation 3 -> 4 · Lord ฆ่าได้ +100 gold ต่อตัว |
| ULT Damnation: Reap Chain | ถ้าฆ่า warrior ได้ คำสาปกระโดดต่อ 1 ครั้งไปหา warrior ศัตรูที่ใกล้ที่สุดในระยะ 2 จากศพ: ถ้าเลือด <= 50% ตายทันที ไม่งั้นโดน 8,000 x tier (Mid 11,200) · ใส่ Lord: 25% -> 30% ของเลือดที่เหลือ |
| CAP Soul Harvest | ทุก warrior ที่ตายด้วย Damnation = 1 Soul (สูงสุด 5, ไม่หาย): Lord damage +5%/Soul และ max life +2,000/Soul (สูงสุด +25% / +10,000) |
| Counterplay | กระจาย warrior ไม่ให้ติดกัน (ตัด chain), ใช้ป้อม + tank (Damnation ใส่ป้อมไม่ได้), Glade Queen Sanctuary ทำให้เป้าไม่โดน |
| แพ้/ชนะทาง | ชนะ: Hive Overmind, Nest Matriarch (summon เยอะ), Oathkeeper · แพ้: เผ่าที่เล่นป้อมเน้น Lord (Bastion), Glade Queen |
| Implementation | `ultSpots` dlord: ระยะจาก cls · `ultGo` หลังลูป: chain target ด้วย `G.U.filter(...)` · `u.souls` เก็บบน Lord, max life คำนวณผ่าน helper `lordMx(u, ph)` (ใช้ใน `add`, `phaseTurn`) · VFX: เส้นวิญญาณกระโดด (ใช้ `ev('atk', { far: true, fx: 'scream' })` ได้เลย) |
| ความซับซ้อน | **S/M** |
| Bot | เลือกเมื่อศัตรูมี warrior เฉลี่ย >= 5 ตัว · ult: ใช้ weighting เดิม (`KIND.p * 10 + hp`) บวกโบนัสถ้ามีเป้า chain |

#### D3. Covenant Warlock `d_covenant` · Support/Control
*"นักทำสัญญากับปีศาจ แลกชีวิตลูกน้องเป็นเกราะให้ทั้งกองทัพ"*

| | รายละเอียด |
|---|---|
| P1 Hell's Bulwark | ต้นเทิร์น พวกในระยะ 2 ได้ shield 2,000 (Ward Witch 3,200 ไม่ซ้อน เอาค่าสูงกว่า) · ตีปกติของ Lord ใส่ warrior วางพิษ 800 x 3 เทิร์น |
| ULT Damnation: Blood Covenant | เลือก **warrior ของตัวเอง** ในระยะ 3 ได้: มันตาย (ไม่มีใครได้ gold), Lord ฮีลเท่าเลือดที่เหลือของมัน (เพดาน 15,000), พวกในระยะ 3 ได้ shield 50% ของค่านั้น (เพดาน 8,000) ใส่ศัตรูยังเหมือนเดิม |
| CAP Mobile Throne | ศัตรูในระยะ 2 จาก Lord ตีเบาลง 20% (ไม่ซ้อนกับ Throne of Night เอาค่าสูงกว่า) |
| Counterplay | burst ให้จบก่อน shield ขึ้น, ไล่ฆ่าตัวที่จะถูก sacrifice, ตีจากไกลเกิน 2 ช่อง |
| แพ้/ชนะทาง | ชนะ: Crown Duelist, Apex (burst ใกล้ตัว) · แพ้: Starbreaker (lance จากไกลเกินระยะ aura), Tide Oracle (soak โดน shield ซับได้ แต่มาทุกเทิร์นจนกิน shield หมด) |
| Implementation | `auras()` · `attack()` venom ถ้า Lord มีสาย · `ultSpots` dlord รวมพวก · `weak(u)` เพิ่มเงื่อนไข Lord aura (เลือก min ของ .7/.8) |
| ความซับซ้อน | **M** |
| Bot | เลือกเมื่อ army >= 6 และมี Ward Witch · ult: sacrifice warrior เลือด < 35% เมื่อ Lord < 50%, ไม่งั้นใช้ใส่ศัตรูตามปกติ |

### 3.3 Aliens (Orbital Ray, Regrowth) "จิตประหลาดจากดวงดาว"

#### A1. Starbreaker `a_lance` · Siege
*"ยานแม่ล็อกเป้า ลำแสงเดียวเจาะเกราะป้อม"*

| | รายละเอียด |
|---|---|
| P1 Hull Plating | Lord life +10% (Mid 59,400) · Regrowth บน Lord 800 -> 1,600 · Lord ตีสิ่งก่อสร้าง +25% |
| ULT Orbital Ray: Focused Lance | ไม่ยิงทั้งแมพ เลือกศัตรู 1 ตัวที่ไหนก็ได้: 7,200 x tier (Mid 10,080, Late 12,960) และ 1,200 x tier ใส่ศัตรูรอบ 1 ช่อง สิ่งก่อสร้างไม่โดน cut 70% · **Nexus รับ 50%** |
| CAP Beacon | สิ่งก่อสร้างที่โดน Lance ถูก mark 2 รอบ: รับดาเมจทุกแหล่ง +25% และไม่ยิง tripwire |
| Counterplay | Last Stand ยังลด 40%, ซ่อม/ปกป้องด้วยการเข้าไล่ Lord Alien (ตัว Lord ไม่ได้อึดมาก), ทิ้งป้อมแล้วไปรุก |
| แพ้/ชนะทาง | ชนะ: เผ่าที่มีป้อม 2 อันรอบ Nexus · แพ้: Apex, Moonblade (ล่า Lord ตรงๆ) |
| Implementation | `ultSpots` alord: รายการศัตรู (มีอยู่แล้วเป็น default) · `ultGo` alord: branch ใหม่ เป้าเดียว + `NB[k]` · `v.mark = { until }` อ่านใน `hurt()` และ `tripwire()` · VFX: ลำแสงเดียวจากฟ้า (`ultfx.js` มี beam อยู่แล้ว ปรับเป็นเป้าเดียว) |
| ความซับซ้อน | **M** |
| Bot | เลือกเมื่อศัตรูมีป้อม >= 3 รวม · ult: เป้า = สิ่งก่อสร้างเลือดต่ำสุดที่จะลงไปถึง Last Stand หรือ Lord ศัตรูเลือด < 25% |

#### A2. Abductor `a_abduct` · Carry/Assassin
*"ลำแสงดึงตัว ลักพาเหยื่อมาผ่าตัดต่อหน้า"*

| | รายละเอียด |
|---|---|
| P1 Ray Pistol | Lord range 1 -> 2, crit 20% -> 25% |
| ULT Orbital Ray: Tractor Beam | ยิงทั้งแมพ 1,200 x tier เหมือนเดิม แล้ว **ดึง** ศัตรู 1 ตัว (warrior หรือ Lord, ไม่ใช่สิ่งก่อสร้าง/Seraphine/ตัวที่ Untouchable) ในระยะ 6 มายืนข้าง Lord และ stun 1 เทิร์น |
| CAP Dissection | Lord ตีเป้าที่โดน stun x2 (Late 13,600) · Lord ฆ่า warrior ได้ เกิด Skitterling ฟรี 1 ตัว (summon, แทงก์ไม่ได้, นับเข้า Hive cap 6) |
| Counterplay | Fae Flight/Sanctuary ดึงไม่ได้, ยืนให้ตัวที่ถูกดึงไปตกใต้ป้อมฝั่งเรา (ดึงศัตรูเข้า Nexus ของ Alien = มันโดนยิงด้วย) เลยต้องระวังข้างหลัง, ใช้ tank หนา (ดึงมาก็ฆ่าไม่ตาย) |
| แพ้/ชนะทาง | ชนะ: Longbowman/Plesiosaur/Pixie Archer backline, Starblade · แพ้: Titan, Briar Warden, Glade Queen |
| Implementation | `weapons()` อ่าน `r` จาก cls · `ultGo` alord: หลังลูป ย้ายเป้า (pattern เดียวกับ `splash()`: `ev('move')` + `u.pos`) · `attack()` ตัวคูณ `v.st` (ต้องเช็คก่อน stun หมด: stun หมดตอน `begin` ของฝั่งที่โดน) · spawn เหมือน `b_den` |
| ความซับซ้อน | **M** |
| Bot | เลือกเมื่อศัตรูมี carry ระยะไกล >= 2 ตัว · ult: ดึงตัวที่ `KIND.p` สูงสุดและฆ่าได้ภายในเทิร์นนี้ (เลือด <= ดาเมจรวมของหน่วยรอบ Lord) |

#### A3. Hive Overmind `a_hive` · Support/Swarm
*"จิตรวมของรัง ตัวหนึ่งเจ็บ ทุกตัวรับรู้"*

| | รายละเอียด |
|---|---|
| P1 Psionic Link | Regrowth +400 สำหรับหน่วยในระยะ 3 จาก Lord (800 -> 1,200) · Brood Hive cap 6 -> 8 |
| ULT Orbital Ray: Signal Storm | ดาเมจต่อศัตรู 1,200 -> 800 x tier · หน่วยเราทุกตัวฮีล 1,600 x tier และเดิน +2 ในเทิร์นนี้ |
| CAP Hivemind | รอบละครั้ง warrior เราในระยะ 3 จาก Lord ที่จะตาย รอดที่ 1 เลือด แล้ว Lord เสีย 3,000 แทน (ไม่กันดาเมจ `doom` ของ Damnation/Devour) |
| Counterplay | AOE ทั้งกลุ่ม (Devour, Kingsfall, Star Gate), ฆ่าทีละตัวรอบละ 2 ตัวขึ้นไป |
| แพ้/ชนะทาง | ชนะ: poke/attrition (Tide Oracle, Abyssal) · แพ้: Apex, Soul Reaper, Siege Gate |
| Implementation | `begin()` Regrowth อ่าน cls · `HIVE_CAP` -> ฟังก์ชัน `hiveCap(i)` · `ultGo` alord branch ใหม่ (heal loop, `u.mv -= 2`) · `hurt()` ก่อน `kill`: เช็ค Hivemind |
| ความซับซ้อน | **M** |
| Bot | เลือกเมื่อมี Brood Hive แล้วตอนรอบ 8 · ult เมื่อพวกเสียเลือดรวม >= 12,000 หรือเหมือนเดิมถ้าศัตรูมีหลายตัวเลือดต่ำ |

### 3.4 Mages (Star Gate, Arcane Font) "เวทที่เอื้อมข้ามโถง"

#### M1. Riftwarden `m_rift` · Siege
*"เปิดประตูมิติกลางป้อมศัตรู แล้วให้ดาวถล่มกำแพง"*

| | รายละเอียด |
|---|---|
| P1 Leyline Tap | Arcane Font 10 -> 20 energy · Star Spire ใช้ 20 -> 15 energy |
| ULT Star Gate: Siege Gate | ดาวตกโดน **สิ่งก่อสร้าง** ในระยะ 2 จาก gate ด้วย: 8,000 x tier (Mid 11,200) ใส่ tower, Nexus รับ 50% · หน่วยที่วาร์ปมาไม่โดน tripwire ในเทิร์นนี้ |
| CAP Collapse | tower ที่โดนดาวตก stun: ข้ามการยิง 1 ครั้งถัดไป (ทั้ง round shot และ tripwire) |
| Counterplay | วาร์ปลึก = กลับยาก, Devour/Kingsfall ลงกลุ่มที่วาร์ปมา, Nexus ยังยิงตามปกติ |
| แพ้/ชนะทาง | ชนะ: turtle ทุกเผ่า, Bastion · แพ้: Devour/Apex, Kingsfall |
| Implementation | `ultGo` mlord: `fall` เพิ่ม `isB(v)` เมื่อ cls · `u.nowire = G.round` ใน `tripwire()` · `b.st` สำหรับป้อมเช็คใน `towers()`/`tripwire()` |
| ความซับซ้อน | **M** |
| Bot | เลือกเมื่อศัตรูมีป้อม >= 2 และมี Star Spire · ult: ใช้ logic "goal = Nexus" เดิม (ระยะ 2 จาก Nexus) แต่ให้ score ป้อมในวง |

#### M2. Starblade `m_blink` · Carry/Assassin
*"จอมเวทที่หายตัวไปกลางอากาศ แล้วโผล่ข้างหลังพร้อมดาวตกดวงเดียว"*

| | รายละเอียด |
|---|---|
| P1 Arcane Bolt | Lord range 1 -> 3 (fx `arcane`), Lord damage -10% (Mid 4,860) |
| ULT Star Gate: Blink Strike | วาร์ปเฉพาะ Lord ไปช่องว่างในระยะ 8 · ดาวตกรัศมี 2 -> 1 แต่ 12,000 x tier (Mid 16,800, Late 21,600) + stun · Lord ยังตีปกติได้ในเทิร์นนี้ (ไม่กิน `u.at`) |
| CAP Event Horizon | ศัตรูที่โดน stun รับดาเมจจากหน่วยเราทุกตัว +30% · Lord ฮีล 3,000 ต่อศัตรูที่ stun (เพดาน 4,000/รอบ) |
| Counterplay | ไม่วางตัวสำคัญติดกัน, ยืนใน tower range (วาร์ปเข้ามา = โดน round shot เต็มๆ ตอนเทิร์นเจ้าของป้อม), Titan กัน stun |
| แพ้/ชนะทาง | ชนะ: backline ทุกเผ่า, Oathkeeper · แพ้: Titan (unstunnable), Tyrant, Abductor (ดึงกลับ) |
| Implementation | `weapons()` r/d · `ultSpots` mlord: กรองระยะ 8 · `ultGo` mlord: `hits = [u]`, radius 1 · `ult()` ไม่เพิ่ม `u.at` ถ้า cls เป็น blink |
| ความซับซ้อน | **S/M** |
| Bot | เลือกเมื่อ army เล็ก / ศัตรูมี Lord ระยะใกล้เลือดต่ำ · ult: ช่องที่ทำให้ Lord/carry ศัตรูอยู่ในวง 1 และ Lord ตีต่อได้ |

#### M3. Chronomancer `m_chrono` · Support/Control
*"ผู้คุมเข็มนาฬิกา หยุดเวลาศัตรู ย้อนเวลาให้ตัวเอง"*

| | รายละเอียด |
|---|---|
| P1 Borrowed Time | ต้นเทิร์น พวกเลือดต่ำสุดในระยะ 3 ฮีล 3,000 · พวกในระยะ 2 จาก Lord ระยะ +1 (aura `sight` ไม่ซ้อน) |
| ULT Star Gate: Stasis Gate | วาร์ปเหมือนเดิม ดาวตก x0.6 (Mid 6,720) แต่ **stun 2 เทิร์น** |
| CAP Rewind | ครั้งเดียวต่อเกม เมื่อ Lord จะตาย (ไม่นับ Curse) Lord กลับไปช่องและเลือดตอนเริ่มเทิร์นล่าสุดของตัวเอง (อย่างน้อย 30% max life) |
| Counterplay | Fae Flight/Titan กัน stun, ฆ่า Lord ด้วย Curse ไม่ได้เกิด Rewind, บังคับให้ Rewind ใช้ก่อนแล้วค่อยปิด |
| แพ้/ชนะทาง | ชนะ: Apex, Moonblade (เล่นสั้นและใกล้) · แพ้: Titan, Moonblade ตอน Flight, Starbreaker (ไกล) |
| Implementation | `auras()` · `ultGo` mlord: `v.st = 2` และแก้ `begin()` ให้ลด `st` ทีละ 1 แทนการ reset (`u.st = Math.max(0, u.st - 1)`; เช็คว่าไม่กระทบ `ev('stun')` อื่น) · `begin()` เก็บ snapshot `u.rw = { pos, hp }` · `kill()`/`hurt()` ดัก Rewind |
| ความซับซ้อน | **M/L** (stun หลายเทิร์นเปลี่ยนกฎทั่วระบบ) |
| Bot | เลือกเมื่อศัตรูเป็นเผ่าระยะประชิด · ult: ใช้ score เดิมของ mage แต่ threshold 3 |

### 3.5 Dinosaurs (Devour, Thick Hide) "สัตว์ดึกดำบรรพ์หนังหิน"

#### Z1. Titan `z_titan` · Siege/Tank
*"ภูเขาเดินได้ ก้าวแต่ละก้าวทำให้ป้อมสั่น"*

| | รายละเอียด |
|---|---|
| P1 Stone Hide | Lord armor 800 -> 1,400 · life +10% (Mid 59,400) |
| ULT Devour: Quake | Devour เดิม + สิ่งก่อสร้างในระยะ 2 จาก Lord โดน 6,000 x tier (Mid 8,400) ไม่โดน cut 70% (Nexus 50%) · Lord ฮีล 50% ของดาเมจที่ลงสิ่งก่อสร้าง (เพดาน 4,000/รอบ) |
| CAP Unmovable | Lord ไม่โดน stun · ดาเมจ tower/Nexus ใส่ Lord -25% |
| Counterplay | ดาเมจที่ไม่สน armor: Primordial Rain (soak บวก `armor(u)` กลับเข้าไป), Damnation, Kingsfall % · kite |
| แพ้/ชนะทาง | ชนะ: Crown Duelist, Starblade, ทุกเผ่าที่ตีเป็นครั้งๆ เบาๆ (Alien) · แพ้: Abyssal Hunter, Soul Reaper, Tide Oracle |
| Implementation | `{ arm: 600, hp: 1.1, twIn: .75 (cap) }` · `ultGo` zlord: loop สิ่งก่อสร้างระยะ 2 · ทุกที่ที่ตั้ง `v.st = 1` ต้องเช็ค `!unstun(v)` (มี 3-4 จุด: shock, mlord, zlord) |
| ความซับซ้อน | **S** |
| Bot | เลือกเมื่อศัตรูหลักเป็น melee หรือมีป้อมเยอะ · ult: ใช้เดิม (ยิงทันที) แต่รอถ้าในระยะ 2 ไม่มีอะไรเลย |

#### Z2. Apex Predator `z_apex` · Carry/Assassin
*"T-Rex ที่โผล่มาจากพุ่มไม้ เหยื่อไม่ทันได้ร้อง"*

| | รายละเอียด |
|---|---|
| P1 Hunter's Stride | Lord เดิน +1, crit 20% -> 30% · Lord ฆ่าได้ ฮีล 2,000 (เพดาน 4,000/รอบ) |
| ULT Devour: Pounce | ก่อน Devour Lord กระโจนไปช่องว่างในระยะ 4 (เลือกช่องลงเป็นเป้าของ ult) แล้ว Devour จากจุดนั้น การกระโจนนับเป็นการเดิน: **โดน tripwire** |
| CAP Blood Frenzy | Devour ใส่ Lord: 6,000 + 10% ของเลือดที่หายไป (x tier) · ทุก warrior ที่กิน = Lord damage +10% ถึงจบเทิร์นถัดไป (สูงสุด +30%) |
| Counterplay | กระจาย warrior, ป้อมรอบ Nexus (กระโจนเข้ามาโดน tripwire), Fae Flight |
| แพ้/ชนะทาง | ชนะ: Hive Overmind, Oathkeeper, Nest Matriarch (จับกลุ่ม) · แพ้: Bastion, Tyrant, Chronomancer |
| Implementation | `speed()` +1 · `ultSpots` zlord: ช่องว่างระยะ <= 4 (ไม่ใช่ตำแหน่งศัตรู) · `ultGo` zlord: `move`-like (`ev('move')`, `tripwire(u, [from, k])`) ก่อน `prey(u)` · buff `u.fr = { n, until }` อ่านใน `weapons()` |
| ความซับซ้อน | **M** (UI target ต่างจากเดิม: เลือกช่องลง ไม่ใช่เป้า) |
| Bot | เลือกเมื่อศัตรูมี warrior จับกลุ่ม · ult: ประเมินทุกช่องลง ช่องที่ `prey` มากสุดและ danger < 30% ของเลือด |

#### Z3. Nest Matriarch `z_nest` · Support
*"แม่รังผู้ปกป้องลูกด้วยเสียงคำราม"*

| | รายละเอียด |
|---|---|
| P1 Mother's Ward | warrior ในระยะ 2 จาก Lord: Thick Hide 200 -> 400 และฮีล 1,600/เทิร์น |
| ULT Devour: Brood Roar | ไม่กิน · ฮีลพวกในระยะ 3 ทุกตัว 6,000 x tier (Mid 8,400) · stun ศัตรูในระยะ 3 เหมือนเดิม · Lord ศัตรูในระยะ 2 ยังโดน 6,000 x tier |
| CAP Hatching Season | ต้นเทิร์น ถ้ามี Hatchling < 2 ตัว Raptor ฟรีฟักข้าง Lord (summon `wild = 1`: แทงก์ป้อมไม่ได้, ให้ศัตรู 50 gold) |
| Counterplay | Soul Reaper chain, AOE, ฆ่า Lord ตรงๆ (support ไม่มีโบนัสเลือด Lord) |
| แพ้/ชนะทาง | ชนะ: poke ไกล (Starbreaker, Alien) · แพ้: Apex, Soul Reaper, Siege Gate |
| Implementation | `armor()` เช็ค aura · `auras()` · `ultGo` zlord branch ใหม่ · spawn เหมือน `b_den` (`add('z_jung', me, k); u.wild = 1`) |
| ความซับซ้อน | **S/M** |
| Bot | เลือกเมื่อ army >= 6 · ult เมื่อพวกในระยะ 3 เสียเลือดรวม >= 12,000 หรือมี Lord ศัตรูในระยะ 2 |

### 3.6 Leviathans (Primordial Rain, Riptide) "สัตว์ทะเลยุคไดโนเสาร์"

#### F1. Tidebreaker `f_tide` · Siege
*"คลื่นยักษ์ที่กัดเซาะกำแพงจนพัง"*

| | รายละเอียด |
|---|---|
| P1 Coral Shell | Lord life +10% (Mid 59,400) · Lord ที่ยืนบนหรือติดกับ blood รับดาเมจ -20% |
| ULT Rain: Storm Surge | ฝน soak **tower และ Nexus** ด้วย: 800/ชั้น/เทิร์น x tier ไม่โดน cut 70% (Nexus 50%) · flood บนสิ่งก่อสร้าง 4,000 x tier และข้ามการยิง 1 ครั้ง |
| CAP Drowned Walls | สิ่งก่อสร้างที่ soak อยู่รับดาเมจทุกแหล่ง +20% |
| Counterplay | ฝนอยู่ 3 เทิร์นต้องร่ายซ้ำ, ไล่ Lord Leviathan, ฝนไม่ฆ่าใครเร็ว |
| แพ้/ชนะทาง | ชนะ: turtle (Human, Mage) · แพ้: Apex, Starblade (burst ใส่ Lord) |
| Implementation | `soakable()` รวม `isB(v)` เมื่อ cls · ลูป soak ใน `begin()` ใช้ `mine(me)` อยู่แล้วจึงครอบสิ่งก่อสร้าง แค่ต้องตั้ง `NOCUT` และ Nexus x.5 · `b.st` (ใช้ร่วมกับ Riftwarden) |
| ความซับซ้อน | **M** |
| Bot | เลือกเมื่อศัตรูมีป้อม >= 2 · ult: ร่ายเมื่อไม่มีฝนอยู่ หรือมีเป้าจะ flood |

#### F2. Abyssal Hunter `f_abyss` · Carry/Assassin
*"เงาใต้น้ำที่ได้กลิ่นเลือดจากอีกฟากทะเล"*

| | รายละเอียด |
|---|---|
| P1 Scent of Blood | Lord damage +12% ต่อชั้น soak ของเป้า (สูงสุด +36%) · Riptide ของ Lord 1 -> 2 |
| ULT Rain: Marked Tide | เป้าที่คลิกได้ 2 ชั้น ตัวอื่น 1 ชั้นเหมือนเดิม |
| CAP Feeding Frenzy | Lord ตี x2 ใส่ศัตรูเลือดต่ำกว่า 50% (กฎ Megalodon) · flood ศัตรู = Lord ฮีล 4,000 (เพดาน 4,000/รอบ) |
| Counterplay | กฎ dry 1 รอบหลัง flood, Fae Flight, ยืนใกล้ป้อม |
| แพ้/ชนะทาง | ชนะ: Titan, Bastion (ไม่สน armor ผ่าน soak) · แพ้: Moonblade, Glade Queen, Covenant |
| Implementation | `attack()` ตัวคูณ `v.soak?.n` · `speed()` · `ultGo` flord: เป้า `at(k)` +2 ชั้น · frenzy ใช้ logic เดิมของ `x.frenzy` |
| ความซับซ้อน | **S** |
| Bot | เลือกเมื่อ Lord ศัตรูใกล้สุดเป็น tank path · ult: คลิก Lord ศัตรูที่ soak สูงสุด |

#### F3. Tide Oracle `f_oracle` · Support/Control
*"ผู้ทำนายคลื่น ฝนของเธอรักษาพวกและถ่วงศัตรู"*

| | รายละเอียด |
|---|---|
| P1 Healing Rain | ระหว่างที่ฝนของเราตก หน่วยเราฮีล 800/เทิร์น · พวกในระยะ 2 จาก Lord เดิน +1 |
| ULT Rain: Monsoon | ฝน 3 -> 5 เทิร์น, ดาเมจ 800 -> 600/ชั้น · ศัตรูที่ soak เดิน -1 ต่อชั้น (ต่ำสุด 1) |
| CAP Undertow | flood stun จริง 1 เทิร์น (ตอนนี้แค่แสดงป้าย "Flooded") และลากเป้า 2 ช่องเข้าหา Lord |
| Counterplay | Fae Flight (ไม่โดน), burst ใส่ Lord, ใช้ Cursed Die ชดเชยเดิน |
| แพ้/ชนะทาง | ชนะ: Apex, Moonblade (ต้องเดิน), jungle rush · แพ้: Starbreaker, Siege Gate |
| Implementation | `speed()` ลบ `soak.n` · `begin()` heal เมื่อ `G.rain.o === me` · `ultGo` flord: `G.rain.t = 5`, damage per layer จาก cls · undertow ใช้ path แบบ `splash()` |
| ความซับซ้อน | **M** |
| Bot | เลือกเมื่อศัตรูหลักเป็นสายเร็ว/เดินเยอะ · ult: ร่ายทันทีเหมือนเดิม |

### 3.7 Fairies (Fae Flight, Fae Grace) "ปีกไวและเวทป่าโบราณ"

#### Y1. Briar Warden `y_briar` · Siege/Tank
*"ราชินีหนาม หยั่งรากกลางป้อมศัตรูให้ทั้งทัพตามเข้าไป"*

| | รายละเอียด |
|---|---|
| P1 Heartwood | Lord life +15% (Mid 62,100) · ฟื้น 2,000 ต้นเทิร์น (เหมือน Treant) |
| ULT Fae Flight: Briar Fortress | **ไม่บิน** หยั่งราก 3 เทิร์น: รับดาเมจ -50% (ไม่ใช่ immune, Curse ไม่ลด), เดินไม่ได้, ศัตรูที่ติดกันโดนหนาม 2,000 x tier ต้นเทิร์นเรา · ต่างจาก Flight ตรงที่ **นับเป็นตัวแทงก์ป้อมได้** (Flight ทำให้ป้อมเล็งไม่ได้ จึงแทงก์ให้ทีมไม่ได้) |
| CAP Thornwall | ระหว่างหยั่งราก พวกในระยะ 2 ฟื้น 1,500/เทิร์น และ tower ศัตรูในระยะ 3 ยิงเบาลง 30% |
| Counterplay | Damnation, Kingsfall % (เลือดเยอะเจ็บเยอะ), Abyssal, ไม่เข้าใกล้ (เดินไม่ได้ 3 เทิร์น) |
| แพ้/ชนะทาง | ชนะ: Crown Duelist, Abductor, turtle · แพ้: Soul Reaper, Abyssal Hunter, Stasis |
| Implementation | `u.root = 3` แทน `u.wing` · `speed()` คืน 0 · `hurt()` x.5 เมื่อ `u.root` · `begin()` thorns · `shot()` aura |
| ความซับซ้อน | **M** |
| Bot | เลือกเมื่อศัตรูมีป้อมเยอะ · ult: ใช้เมื่อ Lord อยู่ในระยะป้อมและมีพวก >= 3 ตัวในระยะ 3 |

#### Y2. Moonblade `y_moon` · Carry/Assassin
*"แสงจันทร์คมดาบ มองไม่ทันก็ไม่ทันรู้ว่าโดนแล้ว"*

| | รายละเอียด |
|---|---|
| P1 Moonstep | Lord หลบ 20% (ไม่หลบ true damage) · เดิน +1 |
| ULT Fae Flight: Moonstrike | บิน 3 -> 2 เทิร์น ระหว่างบิน Lord ตี +40% และไม่สน armor |
| CAP Eclipse | ตีครั้งแรกหลัง Flight จบ crit แน่นอน (x2.5) |
| Counterplay | bodyblock ไม่ให้เข้าถึง, Hivemind, Covenant shield (ไม่สน armor แต่ shield ยังกัน), ระวัง Curse เป็นภาระ (ดู Risk) |
| แพ้/ชนะทาง | ชนะ: Titan, Bastion, Starbreaker · แพ้: Tide Oracle, Chronomancer, Glade Queen ฝั่งตรงข้าม |
| Implementation | `hurt()` dodge ของ Lord (ต้องแยกจาก Fae Grace ที่ข้าม Lord) · `attack()` ตัวคูณ + ข้าม armor ตอน `u.wing > 0` · `u.eclipse` flag ตอน wing หมดใน `begin()` |
| ความซับซ้อน | **S** |
| Bot | เลือกเมื่อ Lord ศัตรูใกล้สุดเลือดต่ำ/บาง · ult: ใช้เมื่อมี Lord หรือ carry ศัตรูในระยะเดิน+1 |

#### Y3. Glade Queen `y_queen` · Support
*"ราชินีแห่งวงแหวนเห็ด มอบปีกให้ผู้ที่ควรรอด"*

| | รายละเอียด |
|---|---|
| P1 Grace of the Glade | warrior ในระยะ 2 จาก Lord หลบ 25% -> 35% · Lord ฮีลพวกที่ติดกัน 1,200/เทิร์น |
| ULT Fae Flight: Sanctuary | ร่ายใส่พวกตัวใดก็ได้ในระยะ 3 (รวม Lord): Untouchable 2 เทิร์น (warrior) หรือ 3 เทิร์น (Lord เหมือนเดิม) · พวกในระยะ 2 จากเป้าฮีล 3,000 x tier (Mid 4,200) · warrior ที่ Untouchable **แทงก์ป้อมไม่ได้** (กฎ `aim` เดิม) |
| CAP Fairy Ring | ตอนร่าย Sanctuary พวกที่ติดกับเป้า Untouchable 1 เทิร์นด้วย |
| Counterplay | ฆ่าตัวอื่นก่อน, Curse (ถ้าแก้ช่องโหว่แล้ว), ดาเมจต่อเนื่องหลัง Untouchable หมด |
| แพ้/ชนะทาง | ชนะ: Soul Reaper, Abductor, Apex (ไม่มีเป้า) · แพ้: Siege paths (ไม่สนว่าพวกใครรอด ป้อมพัง) |
| Implementation | `hurt()` dodge อ่าน aura · `auras()` · `ultSpots` ylord: พวกในระยะ 3 · `ultGo` ylord: `at(k).wing = 2|3` |
| ความซับซ้อน | **S** |
| Bot | เลือกเมื่อ army >= 5 และมี carry แพง · ult: ใส่ตัวที่ `KIND.p` สูงสุดที่เลือด < 40% หรือ Lord ถ้า Lord < 50% |

---

## 4. Implementation กลาง (core.js)

### 4.1 ข้อมูลและ helper

```js
/* Lord Ascendancy. pick at Mid (PHASE_AT[0]), capstone at Late (PHASE_AT[1]). not CAP: CAP = 12 is taken */
const ASC_PICK = PHASE_AT[0], ASC_TOP = PHASE_AT[1], CLS_HEAL = 4000; /* path heals on a Lord, per round */
const CLS = {
  h_bastion: { rc: 'human', n: 'Bastion Marshal', role: 'Siege', hp: 1.15, arm: 400, twIn: .8, ult: 'ram', un: 'Ram Line', t1: '...', t2: '...' },
  h_duelist: { rc: 'human', n: 'Crown Duelist', role: 'Assassin', cr: .35, d: 1.15, ult: 'exec', un: 'Execution Line' },
  /* ... 21 entries ... */
};
const clsOf = u => u?.k === 'lord' && u.o >= 0 ? CLS[G.P[u.o]?.cls] : null;
const topOn = u => !!clsOf(u) && G.round >= ASC_TOP;
const lordMx = (u, ph) => Math.round(KIND.lord.hp * tierU(u, 'hp', ph) * (clsOf(u)?.hp || 1) + (u.souls || 0) * 5 * S);
function ascend(i, id) {
  const p = G.P[i], c = CLS[id]; if (p.cls || !c || c.rc !== p.rc || G.round < ASC_PICK) return false;
  p.cls = id; const l = lordOf(i); if (l) { const mx = lordMx(l); l.hp = Math.round(l.hp * mx / l.mx); l.mx = mx }
  ev('ascend', { p: i, cls: id, hide: G.round === ASC_PICK }); return true }
```

### 4.2 จุดที่ต้องแก้ (hook map)

| ฟังก์ชัน | การเปลี่ยนแปลง | สายที่ใช้ |
|---|---|---|
| `add()`, `phaseTurn()` | ใช้ `lordMx()` แทน `KIND.lord.hp * tierU` สำหรับ Lord | ทุกสายที่มี `hp`, Soul Reaper |
| `weapons()` | `d`, `r`, `fx` จาก cls และ buff ชั่วคราว | Duelist, Starblade, Abductor, Apex |
| `attack()` | crit จาก cls, ตัวคูณตามเป้า (structure, stunned, soak, <40%/<50%), venom ของ Lord, on-kill | หลายสาย |
| `armor()` | `+ cls.arm`, aura Thick Hide | Bastion, Titan, Matriarch |
| `hurt()` | dodge ของ Lord, `root` x.5, `mark` +25%, `NOCUT` ข้าม `guardCut`, Hivemind, Rewind | หลายสาย |
| `shot()` | `twIn` (ลดดาเมจป้อมใส่ Lord), aura ป้อมเบาลง, `b.st` ข้ามการยิง | Bastion, Titan, Tyrant, Briar, Riftwarden, Tidebreaker |
| `tripwire()` | `u.nowire`, `b.mark`, `b.st` | Riftwarden, Starbreaker |
| `auras()` | aura ของ Lord (heal, shield, sight, walk) | support ทุกสาย |
| `begin()` | regen ของ Lord, road tiles, stun หลายเทิร์น, snapshot Rewind, capstone spawn | หลายสาย |
| `speed()` | `+walk`, `root`, soak slow | Apex, Moonblade, Oracle, Briar |
| `ultSpots()` / `ultGo()` | `switch (clsOf(u)?.ult)` ต่อท้าย branch เดิมของแต่ละ Lord | ทุกสาย |
| `kill()` | Blood Pact x2, souls, bounty +100, spawn Skitterling | Tyrant, Reaper, Abductor |
| `seaPhase()` | แบนเนอร์ capstone ที่รอบ 16, reveal ที่รอบ 9 | ทั้งหมด |
| `botStep()` | บรรทัดแรกหลัง `if (!l || !core)`: `if (!p.cls && G.round >= ASC_PICK) return ascend(me, botPickCls(me))` + logic ult ต่อสาย | ทั้งหมด |
| `module.exports` | export `ascend`, `CLS` ให้ test/sim | |

### 4.3 UI และอื่นๆ

- `ui.js`: dialog `#ascend` แบบเดียวกับ `#race` (3 คอลัมน์), ล็อกปุ่ม Roll, ตราบน Lord ใน `scene.js`, ชื่อ variant บนปุ่ม ULT และใน banner ตอนทอยได้ 6 (บรรทัด `ULT[SKIN[...]].n` ใน handler ของ `roll`)
- `lang-th.js`: เพิ่มคำแปลชื่อสาย/คำอธิบาย 21 x (n, t1, t2, un)
- save: `G.P[i].cls` อยู่ใน `G` จึงถูก save อัตโนมัติ แต่ต้อง bump `saved?.v !== 8` เป็น 9 เพื่อทิ้งเซฟเก่า
- `index.html` Rules: เพิ่ม 1-2 บรรทัดอธิบาย Ascension
- VFX: ส่วนใหญ่ใช้ event เดิม (`atk`, `boom`, `ward`, `stun`, `heal`, `move`, `warp`) ใหม่จริงคือ `ascend` (แสงขึ้นที่ Lord), เส้น Hallowed Road บนพื้น, Briar root, Lance beam เป้าเดียว

### 4.4 Bot: เลือกสาย

```js
function botPickCls(me) {
  const p = G.P[me], foes = G.U.filter(u => u.o >= 0 && u.o !== me);
  const towers = foes.filter(DEF).length, mobs = foes.filter(u => !isB(u)).length, mine_ = army(me).length;
  const score = { Siege: towers * 1.2, Assassin: (mobs < 6 ? 3 : 1) + (mine_ < 5 ? 2 : 0), Support: mine_ >= 6 ? 3.5 : 1 };
  const L = Object.keys(CLS).filter(k => CLS[k].rc === p.rc);
  return L.sort((a, b) => (score[CLS[b].role] || 0) - (score[CLS[a].role] || 0) + Math.random() * 1.5 - .75)[0] }
```

ใส่ random เล็กน้อยให้บอทไม่ซ้ำทุกเกม แต่ละสายมี "เมื่อไรควรใช้ ult" ระบุไว้ในตารางข้างบน ส่วน logic การเดินมีปรับแค่ 3 จุด: Siege ให้ Lord ถือเป็น `tank` ใน `score()`, Assassin ขยาย `raid` 5 -> 7, Support ให้น้ำหนัก `.6 * พวกใกล้` แบบเดียวกับ warrior support

---

## 5. ตาราง Balance ทั้ง 21 สาย

คะแนน power budget คร่าวๆ (1-5) โดยประมาณจากตัวเลขในเอกสารนี้ ยังไม่ได้ sim ตั้งเป้าให้ **Mid รวม ~6 แต้ม และ Late รวม ~9 แต้ม** ต่อสาย (Mid = P1 + ULT, Late = Mid + CAP)

| # | Path | เผ่า | Role | P1 | ULT | CAP | Mid รวม | Late รวม | Push | Kill | Control | Snowball | ผูกกับ Curse | Complexity |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| H1 | Bastion Marshal | Human | Siege | 3 | 3 | 3 | 6 | 9 | 5 | 2 | 1 | กลาง | ไม่ (แค่เลือดเยอะ) | S |
| H2 | Crown Duelist | Human | Assassin | 3 | 3 | 3 | 6 | 9 | 1 | 5 | 1 | **สูง** | ฮีล crit (มีเพดาน) | S |
| H3 | Oathkeeper | Human | Support | 3 | 3 | 2 | 6 | 8 | 2 | 1 | 4 | ต่ำ | ไม่ | M |
| D1 | Pit Tyrant | Demon | Siege | 3 | 3 | 3 | 6 | 9 | 5 | 2 | 1 | กลาง | **ฮีลหลายทาง** | M |
| D2 | Soul Reaper | Demon | Assassin | 2 | 4 | 3 | 6 | 9 | 1 | 5 | 2 | **สูง** (souls) | ไม่ | S/M |
| D3 | Covenant Warlock | Demon | Support | 3 | 3 | 3 | 6 | 9 | 1 | 2 | 4 | ต่ำ | ฮีลจาก sacrifice | M |
| A1 | Starbreaker | Alien | Siege | 2 | 4 | 3 | 6 | 9 | 5 | 2 | 1 | กลาง | ไม่ | M |
| A2 | Abductor | Alien | Assassin | 3 | 3 | 3 | 6 | 9 | 1 | 4 | 3 | กลาง | ไม่ | M |
| A3 | Hive Overmind | Alien | Support | 3 | 3 | 3 | 6 | 9 | 2 | 1 | 4 | ต่ำ | Lord เสียเลือดแทน (เร่ง Curse) | M |
| M1 | Riftwarden | Mage | Siege | 2 | 4 | 3 | 6 | 9 | 5 | 2 | 2 | กลาง | ไม่ | M |
| M2 | Starblade | Mage | Assassin | 2 | 4 | 3 | 6 | 9 | 1 | 5 | 2 | **สูง** | ฮีลมีเพดาน | S/M |
| M3 | Chronomancer | Mage | Control | 3 | 3 | 3 | 6 | 9 | 1 | 2 | 5 | ต่ำ | Rewind ไม่นับ Curse | M/L |
| Z1 | Titan | Dino | Siege | 3 | 3 | 3 | 6 | 9 | 4 | 2 | 1 | กลาง | ฮีลจากป้อม (มีเพดาน) | S |
| Z2 | Apex Predator | Dino | Assassin | 3 | 3 | 3 | 6 | 9 | 1 | 5 | 2 | **สูง** | ฮีล + Devour ฮีลเดิม | M |
| Z3 | Nest Matriarch | Dino | Support | 3 | 3 | 2 | 6 | 8 | 2 | 1 | 4 | ต่ำ | ไม่ | S/M |
| F1 | Tidebreaker | Leviathan | Siege | 2 | 4 | 3 | 6 | 9 | 5 | 1 | 2 | ต่ำ | ไม่ | M |
| F2 | Abyssal Hunter | Leviathan | Assassin | 3 | 2 | 4 | 5 | 9 | 1 | 5 | 1 | กลาง | ฮีล flood (มีเพดาน) | S |
| F3 | Tide Oracle | Leviathan | Control | 3 | 3 | 3 | 6 | 9 | 1 | 1 | 5 | ต่ำ | ไม่ | M |
| Y1 | Briar Warden | Fairy | Siege | 3 | 3 | 3 | 6 | 9 | 4 | 1 | 2 | กลาง | regen 2,000/รอบ | M |
| Y2 | Moonblade | Fairy | Assassin | 2 | 4 | 2 | 6 | 8 | 1 | 5 | 1 | **สูง** | **Flight กัน Curse** | S |
| Y3 | Glade Queen | Fairy | Support | 3 | 3 | 3 | 6 | 9 | 1 | 1 | 4 | ต่ำ | **Sanctuary กัน Curse** | S |

### 5.1 วงจรแพ้ทาง (rock-paper-scissors)

```
        Siege  ──ชนะ──>  Support/turtle (ป้อมพัง ฮีลไม่ช่วย)
          ^                         │
          │                         ชนะ
         ชนะ                        v
     Assassin  <──ชนะ──  Support/Control (กันการ burst, stun, slow)
  (ฆ่า Lord Siege ที่เดินช้า เลือดหนาแต่ไม่หนี)
```

- Siege > Support: ทำลายป้อม/Nexus โดยไม่สนว่า warrior อึดแค่ไหน
- Support/Control > Assassin: Sanctuary, Hivemind, stun, slow ทำให้ burst พลาด
- Assassin > Siege: Lord สาย Siege ต้องเดินเข้าระยะป้อม (ช้า, คาดเดาได้) และไม่มีโล่ต่อดาเมจ %/ไม่สน armor
- ข้อยกเว้นที่ตั้งใจ: Titan และ Briar Warden มีโล่ต่อ assassin บางแบบ (unstunnable, -50%) แลกกับดาเมจป้อมที่น้อยกว่า Siege สายอื่น

---

## 6. PoC: 3 สายที่ควรทำก่อน

| ลำดับ | Path | ทำไม |
|---|---|---|
| 1 | **H1 Bastion Marshal** (Human, Siege) | ง่ายสุด (S) ใช้แค่ stat + `shot()` + flag `NOCUT` ใน `ultGo` hlord ทดสอบระบบ cls ทั้งท่อ (dialog, save, `lordMx`, bot pick) และทดสอบว่าการงัดกฎ 70% cut ทำลายสมดุลป้อมหรือไม่ ซึ่งเป็นคำถามที่สำคัญที่สุดของ Patch 3.2 |
| 2 | **D2 Soul Reaper** (Demon, Assassin) | ทดสอบ ult variant ที่ต่อยอด ult เดิม (chain) และ state ถาวรบน Lord (`u.souls`) ซึ่งเป็นแบบที่ snowball มากที่สุด ถ้าคุมได้ ที่เหลือคุมได้ |
| 3 | **Y3 Glade Queen** (Fairy, Support) | ทดสอบ ult ที่เปลี่ยน "เป้า" (ใส่พวก) และ interaction กับ Untouchable ที่กระทบทั้งกฎแทงก์ป้อมและ Curse ทำให้ต้องตัดสินใจเรื่องช่องโหว่ Fae Flight vs Curse ตั้งแต่ต้น |

สามสายนี้ครอบ 3 role, 3 เผ่าต่างกัน (เอาบอท 3 ตัวมาสู้กันได้ทันที) และรวมกัน S + S/M + S ทำเสร็จในรอบเดียว
**วิธีวัดผล PoC:** sim 50 เกม (เหมือนที่ใช้หา TIER) เปรียบ win rate ของ 3 เผ่านี้ก่อน/หลังเปิดสาย, รอบที่เกมจบ, จำนวน Nexus ที่ตายจาก Lord สาย Siege เกณฑ์ผ่าน: win rate แต่ละเผ่าขยับไม่เกิน +/-8 จุด และความยาวเกมเฉลี่ยไม่สั้นลงเกิน 2 รอบ

---

## 7. ความเสี่ยง

| ความเสี่ยง | รายละเอียด | ทางแก้ที่เสนอ |
|---|---|---|
| **Snowball** | คนนำที่รอบ 8 เลือก Assassin แล้วกินต่อ (Soul Reaper souls, Duelist crit ฮีล) | ไม่มี stat ถาวรสะสมจากการฆ่า ยกเว้น Soul Harvest (มีเพดาน 5); เลือกลับ-เปิดพร้อมกัน; พิจารณาให้คนจนสุดเลือกได้ 1 ใน 3 ฟรี ส่วนคนอื่นต้องจ่าย 200 gold (ใช้ logic `income` แบบ poorest gets most) |
| **Curse + ฮีล** | Late game ออกแบบให้ Curse ปิดเกม สายที่ฮีล Lord ทำให้เกมยืด | เพดานฮีลจากสายบน Lord `CLS_HEAL = 4,000` ต่อรอบ (Blood Pact และ fountain เดิมไม่นับ); capstone ไม่มีตัวไหนเพิ่มฮีล Lord แบบไม่มีเพดาน |
| **Untouchable กัน Curse** (มีอยู่แล้ว) | `hurt()` คืน 0 เมื่อ `wing > 0` ก่อนเช็คอย่างอื่น Fae Flight บินช่วงรอบ 20 กัน Curse ได้ 13,600 ต่อรอบ Sanctuary/Fairy Ring ยิ่งขยาย | ให้ Curse เรียก `hurt` ด้วย flag `curse` ที่ข้ามเช็ค `wing` (แก้ 1 บรรทัดใน `seaPhase`) **แนะนำแก้ก่อนทำสาย Fairy** |
| **กฎป้อม** | 6 สายงัด cut 70% (Ram Line, Sunder, Lance, Siege Gate, Storm Surge, Quake) ถ้ารวมกับ Seraphine x2 อาจละลาย Nexus เร็วเกิน | กฎกลาง: **ไม่มีสายไหนทำดาเมจแบบไม่ cut ใส่ Nexus เกิน 50%**, Last Stand ยังลด 40% เสมอ, Sunder ใช้กับ Nexus ไม่ได้ |
| **Summon แทงก์ไม่ได้** | Hatching Season / Dissection สร้าง summon | บังคับ `wild = 1` เสมอ ไม่มีสายไหนยกเว้นกฎนี้ |
| **Stun หลายเทิร์น** | Chronomancer เปลี่ยน `u.st` จาก 0/1 เป็นตัวนับ กระทบทุกที่ที่ตั้ง stun | ทำเป็นอันสุดท้าย หรือเปลี่ยน Stasis Gate เป็น "stun 1 เทิร์น + slow -2 เดิน" แทน |
| **Bot อ่อนลง** | ult variant ที่ต้องเลือกช่อง (Pounce, Blink, Sanctuary) ทำให้ heuristic เดิมใช้ไม่ได้ บอทจะเล่นแย่และทำให้ผล sim เพี้ยน | ทุกสายมี "default target" ที่บอทเลือกได้ใน 1 บรรทัด; PoC เลือกสายที่ target ง่าย |
| **ข้อความ/UI ล้น** | 21 x 3 คำอธิบาย + ภาษาไทย | dialog แสดงเฉพาะ 3 สายของเผ่าตัวเอง, ตัวเลขสั้น, รายละเอียดเต็มอยู่ใน Rules |

---

## 8. Self-critique: อะไรในข้อเสนอนี้น่าจะผิดหรือซับซ้อนเกิน

1. **21 สายเยอะเกินไปสำหรับเกมนี้** เกมมี 7 เผ่า x 5 warrior x กฎป้อม x 3 phase อยู่แล้ว การเพิ่ม 21 สายเท่ากับเพิ่ม ~63 กลไกใหม่ (P1 + ULT + CAP) ผู้เล่นที่เล่น hot-seat 30 วินาทีต่อเทิร์นจะไม่อ่าน
   **ทางเลือกง่ายกว่า A "3 Archetype กลาง"**: แทนที่จะมี 21 สาย ให้ทุกเผ่าเลือกจาก 3 แบบเดียวกัน (Warlord: life +15% และตีป้อม x1.5 / Slayer: damage +15% crit +15% / Shepherd: aura heal 1,600) และให้ ult เปลี่ยนแค่ "หนึ่งตัวเลข" (Warlord: ult ไม่โดน cut ใส่สิ่งก่อสร้าง / Slayer: ult x1.25 ใส่ Lord / Shepherd: ult ฮีลพวกในวง 4,000) ทำได้ในวันเดียว ทดสอบง่ายกว่า 7 เท่า ตัวตนเผ่ายังมาจาก ult เดิม
   **ทางเลือก B "PoC แล้วค่อยขยาย"**: ทำ 3 สายตามข้อ 6 ถ้า sim แสดงว่าไม่เปลี่ยนเกม ให้ถอยไปทาง A

2. **Capstone แทบไม่มีเวลาใช้** Curse ฆ่า Lord ราวรอบ 22 และเกมจำนวนมากอาจจบก่อนรอบ 16 ด้วยซ้ำ (ยังไม่ได้วัด) capstone อาจเป็น "เนื้อหาที่ไม่มีใครเห็น" ควรวัดจาก sim ว่าเกมไปถึงรอบ 16 กี่ % ถ้าต่ำกว่า ~50% ให้เลื่อน capstone เป็นรอบ 12 หรือตัด capstone ทิ้งแล้วทำให้ P1 แรงขึ้นนิดหน่อย

3. **ตัวเลข power budget เป็นการเดา** คะแนน 1-5 ในตารางข้อ 5 มาจากการอ่านตัวเลข ไม่ใช่ sim สายที่น่าจะแรงเกิน: Starbreaker (Lance ยิงจากที่ไหนก็ได้ 12,960 ไม่ cut), Moonblade (immune + ไม่สน armor), Soul Reaper (chain + souls) สายที่น่าจะอ่อน: Oathkeeper, Nest Matriarch (support ใน AI vs AI มักแพ้เพราะบอทไม่จัดตำแหน่งกลุ่ม)

4. **Ult variant เปลี่ยนความรู้สึกน้อยกว่าที่คิด** เพราะ ult ออก 1-3 ครั้งต่อ phase ผู้เล่นอาจไม่เคยเห็น variant ของตัวเองเลยในบางเกม ถ้าต้องการให้สายรู้สึกต่าง ควรให้ **การตีปกติ/การเดินของ Lord** ต่าง (range, walk, aura) มากกว่า ult ซึ่งเอกสารนี้ทำในบางสาย (Starblade, Abductor) แต่ไม่ครบทุกสาย

5. **สาย Support ต่อ Lord ที่เป็นเงื่อนไขแพ้** Lord ตาย = แพ้ ทำให้ผู้เล่นเอา Lord ไปยืนกลางกลุ่ม (aura ระยะ 2) เป็นการผลักให้เสี่ยง สาย support อาจถูกเลือกน้อย ทางแก้: aura ระยะ 3 หรือให้ aura ทำงานจาก Nexus ด้วย

6. **การงัดกฎป้อมหลายสายขัดกับทิศทางของ Patch 3.2** Patch 3.2 เพิ่งทำให้ป้อมแข็ง (true damage, tripwire, 70% cut) 6 สายในเอกสารนี้ข้าม cut ได้ อาจทำให้ป้อมกลับไปอ่อนเหมือนเดิมใน Mid/Late ถ้า sim พบปัญหา ให้ลดเป็น "cut 70% -> 40%" แทน "ไม่ cut"

7. **ความซับซ้อนของโค้ด** `core.js` เขียนแบบกระชับมาก (บรรทัดยาว) การใส่ `clsOf(u)` ใน ~15 ฟังก์ชันจะทำให้อ่านยาก ทางเลือก: ทำ hook table `CLS[id].on = { atk(u, v, d) {...}, hurt(v, d) {...} }` แล้วเรียก `fire('atk', u, ...)` จุดเดียวต่อฟังก์ชัน เพิ่มโค้ด infra นิดหน่อยแต่ลดการกระจาย if

8. **ยังไม่ได้ตรวจ ui.js/scene.js ละเอียด** ข้อเสนอเรื่องตราบน Lord และ dialog อ้างจากโครงสร้าง `#race` dialog ที่เห็นใน `ui.js` เท่านั้น อาจมีงาน 3D (`models.js`, `scene.js`) มากกว่าที่ประเมิน

### สรุปข้อแนะนำจาก self-critique

1. แก้ช่องโหว่ Curse vs Untouchable ก่อน (แก้เล็ก ไม่ขึ้นกับ proposal นี้)
2. sim วัดว่าเกมไปถึงรอบ 16 กี่ % ก่อนตัดสินเรื่อง capstone
3. ทำ PoC 3 สาย + infra (`CLS`, `ascend`, dialog, bot pick) แล้ว sim 50 เกม
4. ถ้าผลดี ขยายเป็น 21 สาย ถ้าไม่ ถอยไปทาง "3 Archetype กลาง"
