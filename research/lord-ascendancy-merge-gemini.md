# Blood Isles: Lord Ascendancy — เอกสารสังเคราะห์การออกแบบ (Merged Design Document)

> **ขอบเขตเอกสาร:** สังเคราะห์และตัดสินใจเชิงออกแบบจากข้อเสนอ 2 ฉบับ ได้แก่ `lord-ascendancy-proposal.md` (Claude) และ `lord-ascendancy-gemini.md` (Gemini) โดยตรวจสอบและคำนวณตัวเลขทุกตัวใหม่ทั้งหมดกับเอนจินจริงใน `core.js` (`S = 400`, `PHASE_AT = [8, 16]`, `TIER` ล่าสุดหลังจูน 350 sims, และ `CURSE = 20` ที่กัดเฉพาะ `b_core` รอบละ 6%)

---

## 0. ข้อค้นพบสำคัญจากการตรวจ `core.js` ปัจจุบัน (Live Engine Audit)

**เอกสารทั้งสองฉบับเขียนอ้างอิง `core.js` เวอร์ชันเก่ากว่าโค้ดจริงในโฟลเดอร์นี้** ทำให้สมมติฐานและตัวเลขหลายจุดในทั้งสองฉบับคลาดเคลื่อนจากเอนจินปัจจุบันอย่างมีนัยสำคัญ:

1. **`TIER` ถูกจูนใหม่และแยกตามเผ่า/บทบาทแล้ว (`core.js` บรรทัด 101–115):**
   - ทั้งสองฉบับใช้ตัวคูณเก่า (`hp/d: [1, 1.35, 1.7]`, `ult/tw: [1, 1.4, 1.8]` เท่ากันทุก Lord)
   - **ค่าจริงใน `core.js`:** `TIER.all` คือ `hp: [1, 1.4, 1.8]`, `d: [1, 1.4, 1.8]`, `ult: [1, 1.45, 1.9]`, `tw: [1, 1.5, 2.0]` และมีตัวคูณเฉพาะเผ่าใน `TIER.k`:
     - `mlord`: `ult: [0.85, 1.15, 1.45]` (ถูกเนิร์ฟเพราะ Mage ชนะ 36.8%)
     - `dlord`: `hp: [1.1, 1.5, 1.9]`, `d: [1.1, 1.5, 1.9]` (ถูกบัฟเพราะ Demon ชนะ 13.5%)
     - `zlord`: `hp: [1.1, 1.5, 1.9]`, `ult: [1.1, 1.6, 2.1]` (ถูกบัฟเพราะ Dino ชนะ 16.4%)
   - มี `TIER.role` แยกชัดเจน (`Carry d: [0.9, 1.45, 2.0]`, `Tank hp: [1.0, 1.5, 1.95]`, `Jungle hp/d: [1.1, 1.3, 1.5]`, `Support hp: [1.0, 1.3, 1.6]`)
2. **`CURSE` เปลี่ยนเป็นรอบ 20 และกัดเฉพาะ `Nexus` (`b_core`) เท่านั้น (`core.js` บรรทัด 122, 450–453):**
   - `CURSE = 20`, `CURSE_CUT = 0.06` → กัด `b_core` (48,000 HP) คงที่รอบละ **`2,880`** (`Lords are spared`) ใช้เวลา 17 รอบ (R20→R36) กว่าจะกัด Nexus เต็มเลือดตายเอง
   - **ผลกระทบต่อสองฉบับเก่า:** พาสซีฟ/Capstone ของ Gemini ที่ออกแบบมารับมือ Curse บนตัว Lord (`Ironclad`, `Plague`, `Symbiote`, `Worldeater`, `Trench Warden`) **กลายเป็นข้อความไร้ผลทันที** และสมมติฐานของ Claude ที่ว่า "Late game สั้นแค่ 4–6 รอบเพราะ Curse ฆ่า Lord รอบ 22" **ไม่จริงอีกต่อไป**
3. **ช่องโหว่ `wing > 0` กัน Curse ถูกแก้แล้ว แต่มีช่องโหว่ `v.sh` บน `b_core` ซ่อนอยู่ (`core.js` บรรทัด 306–311):**
   - บรรทัด 306 แก้เป็น `if (v.wing > 0 && lbl !== 'Curse')` แล้ว (ช่องโหว่ Fae Flight ที่ Claude กังวลไม่มีแล้ว)
   - **แต่** `seaPhase()` เรียก `hurt(l, Math.round(l.mx * CURSE_CUT) + armor(l), -1, 0, 0, 'Curse')` โดย**ไม่ส่ง `tru = 1`** และบรรทัด 310 (`if (!tru && v.sh && crit !== 'doom')`) **ไม่ได้เช็ค `lbl !== 'Curse'`** (เช็คเฉพาะ `v.fort?.sh` ในบรรทัด 311) ดังนั้นคลาสใดก็ตามที่ใส่ `v.sh` ให้ `b_core` (เช่น `Runebound Archon` หรือ `Trench Warden` ของ Gemini) จะบล็อกดาเมจ Curse 2,880 ได้ 100% ทุกเทิร์น!

### ตารางตัวเลขฐานจริงจาก `core.js` (ใช้อ้างอิงทั้งเอกสารนี้)

| ค่าอ้างอิง (`core.js`) | Early (R1–7) | Mid (R8–15) | Late (R16+) | หมายเหตุจากโค้ด |
| :--- | :---: | :---: | :---: | :--- |
| Lord ปกติ (`hlord/alord/mlord/flord/ylord`) HP / Dmg | `40,000` / `4,000` | `56,000` / `5,600` | `72,000` / `7,200` | `arm: 800`, `cr: 0.2` (`×2.5`), `r: 1` |
| `dlord` (Demon) HP / Dmg | `44,000` / `4,400` | `60,000` / `6,000` | `76,000` / `7,600` | `TIER.k.dlord` `[1.1, 1.5, 1.9]` |
| `zlord` (Dino) HP / Dmg | `44,000` / `4,000` | `60,000` / `5,600` | `76,000` / `7,200` | `TIER.k.zlord.hp` `[1.1, 1.5, 1.9]` |
| `hlord` `Kingsfall` | `6,000 + 15%` | `8,700 + 21.75%` | `11,400 + 28.5%` | `TIER.all.ult` `[1, 1.45, 1.9]`, คูณ `u.x2` |
| `dlord` `Damnation` | `doom` / `25% cur HP` | `doom` / `25% cur HP` | `doom` / `25% cur HP` | `r: 3`, ไม่คูณ `ult`/`u.x2`, ห้ามตีอาคาร/บอส |
| `alord` `Orbital Ray` | `1,200` | `1,740` | `2,280` | ทั้งแมพ, คูณ `u.x2`, อาคารติด `guardCut` |
| `mlord` `Star Gate` | `6,800` | `9,200` | `11,600` | `TIER.k.mlord.ult` `[0.85, 1.15, 1.45]`, +Stun, คูณ `u.x2` |
| `zlord` `Devour` (ใส่ Lord) | `6,600` | `9,600` | `12,600` | `TIER.k.zlord.ult` `[1.1, 1.6, 2.1]`, คูณ `u.x2`, กิน warrior `r: 2`, Stun `r: 3` |
| `flord` `Primordial Rain` (Soak / Flood) | `800` / `4,000` | `1,160` / `5,800` | `1,520` / `7,600` | 3 เทิร์น, 3 ชั้นระเบิด Flood แล้วติด `dry` 1 รอบ |
| `ylord` `Fae Flight` | บิน `3` เทิร์น | บิน `3` เทิร์น | บิน `3` เทิร์น | `u.wing = 3`, อมตะ (ยกเว้น Curse), แทงก์ป้อมไม่ได้ |
| `Tower` (`b_tw_*`, `d: 4.5×S`) ยิงปกติ / Last Stand | `1,800` / `3,600` | `2,700` / `5,400` | `3,600` / `7,200` | True dmg, `r: 3`, ไม่ยิงตัวบิน, HP `22k–30k` ไม่สเกล |
| `Nexus` (`b_core`, `d: 7.5×S`) ยิงปกติ / Last Stand | `3,000` / `6,000` | `4,500` / `9,000` | `6,000` / `12,000` | True dmg, `r: 3`, ยิงตัวบินได้, HP `48,000` (LS `<19,200`, โล่ `9,600`) |
| กฎป้อม (`guardCut`) & `Curse` | untanked `×0.3` (`-70%`) | Last Stand `×0.6` (`-40%`) | ซ้อนกันเหลือ `×0.18` (`-82%`) | `u.wild` แทงก์ไม่ได้; `Curse` R20+ กัด `b_core` `2,880`/รอบ |

---

## 1. เปรียบเทียบเอกสารทั้งสองฉบับ (Claude vs Gemini)

### 1.1 ภาพรวมด้านระบบ (Trigger, Flow/UI, ตัวเลข, สถาปัตยกรรม)

| มิติ | Claude (`lord-ascendancy-proposal.md`) | Gemini (`lord-ascendancy-gemini.md`) | บทวิเคราะห์ Senior Designer |
| :--- | :--- | :--- | :--- |
| **Trigger Timing** | เลือกที่ **R8** (`PHASE_AT[0]`) ก่อน Roll, ได้ P1 + Ult variant ทันที, ปลด Capstone อัตโนมัติที่ **R16** (`PHASE_AT[1]`) | เลือกที่ **R8** ก่อน Roll, ได้ Mid Passive + Ult Evolution ทันที, ปลด Capstone อัตโนมัติที่ **R16** | เห็นตรงกันเรื่องโครงสร้าง R8→R16 แต่ทั้งคู่ประเมินความยาว Late game ผิดเพราะยังไม่เห็น `CURSE = 20` |
| **Reveal & Turn Flow** | **เลือกลับใน R8 แล้วเปิดพร้อมกันต้น R9** เพื่อกันคนเล่นทีหลัง counter-pick; ไม่มี grace timer (หมดเวลาใช้ `botPickCls`) | **เปิดเผยทันทีตอนเลือกใน R8**; เพิ่ม **Grace Time 20s** หยุด `#clock` + ปุ่ม **`Peek Battlefield`** | การซ่อนใน R8 ของ Claude รั่วในทางปฏิบัติ (เล่น R8 ด้วยสกิลใหม่ ศัตรูเห็นตัวเลข HP/ระยะยิงอยู่ดี และพังบน Hot-seat); Grace Time + `Peek Battlefield` ของ Gemini จำเป็นจริงสำหรับโหมด 30 วินาที |
| **UI & HUD** | Dialog 3 คอลัมน์แสดง `(*rec)` สายแนะนำ, บอกแพ้/ชนะทางบนการ์ด, ชื่อ variant บนปุ่ม ULT + ตราบนหัว Lord | Dialog `.fr` พร้อม 3D Bust, เพิ่มชื่อคลาส + ดาว `★` ใน `#pls` มุมซ้ายบน, ใช้ `ultOf(u)` อัปเดตทุก UI อัตโนมัติ | ควรผสม: เอา `Grace Time + Peek Battlefield + #pls badge + ultOf(u)` ของ Gemini + ป้าย `(*rec)` และการจำกัดข้อความสั้นของ Claude |
| **แนวคิดคลาส (Class Identity)** | ยึดตาราง **3 Role ตายตัวทุกเผ่า** (Siege / Assassin / Support) → วงจร RPS ชัด แต่หลายสาย Support ซ้ำซากและแทบไม่แตะอาคารเอกลักษณ์/ยูนิตประจำเผ่า | ออกแบบตาม **Faction Fantasy** ผูกกับอาคารเอกลักษณ์ (`b_dragon`, `b_spire`, `b_reef`, `b_well`, `b_den`), Energy ที่เหลือทิ้ง, และยูนิตเอกลักษณ์ → สนุกและต่างกันจริง แต่ **Power Creep และ Rule Bloat หนัก** (6–8 กฎ/คลาส) | Gemini ชนะเรื่องจินตนาการและการใช้ระบบเดิมของเกม; Claude ชนะเรื่องวินัย, ความเรียบง่าย, และ guardrails |
| **ตัวเลข & Balance Guardrails** | คุมกรอบแน่นมาก: `CLS_HEAL = 4,000`/รอบ, เพดานดาเมจไม่ cut ใส่ Nexus ≤ 50%, ห้าม summon (`u.wild`) แทงก์ป้อมเด็ดขาด | ตัวเลขล้นหลายจุด: `mlord` ult ทุกแต้ม 5, `u.wild` แทงก์ป้อม, `100% Crit` ซ้อน `u.x2`, `b_core` shield 4,800 กัน Curse, เกราะ 1,700 ยกเผ่า | ต้องใช้กรอบวินัยของ Claude เป็นเกณฑ์คุมไอเดียของ Gemini และปรับตัวเลขใหม่ทั้งหมดตาม `TIER` ล่าสุด |
| **Implementation Sketch** | แจกแจง hook map ครบ 15 ฟังก์ชัน, รู้ว่า `CAP = 12` ถูกใช้แล้ว (ใช้ `ASC_PICK`/`ASC_TOP`), เพิ่ม `lordMx()`, เสนอ hook table ใน self-critique, บอทมี 3-role scoring + 3 จุดเดิน | เพิ่ม `G.v = 9`, `needAsc()`, `hasCap()`, เสนอ **`healU(u, raw)`** เป็นจุดรวมฮีล, เชื่อม `lang.js` (`I.data()`), แต่ออกแบบ 3 คลาสระดับ `L` ที่เสี่ยงบั๊ก BFS (`Trample`) และ recursion ใน `kill()` | ใช้โครงสร้างรวม: `CLS` table + `lordMx()` + `healU()` + `G.v = 9` + `lang.js` โดยตัดกลไกระดับ `L` (BFS/recursion) ออกทั้งหมด |

---

### 1.2 ตารางเปรียบเทียบคลาสทีละเผ่า (Claude 3 สาย vs Gemini 3 สาย — สายละ 1 บรรทัด)

#### เผ่า 1: Humans (`human` / `hlord`)
| ลำดับ | Claude (`lord-ascendancy-proposal.md`) | Gemini (`lord-ascendancy-gemini.md`) |
| :---: | :--- | :--- |
| 1 | **`Bastion Marshal`** (Siege): Lord +15% HP/1,200 Arm/-20% ป้อม, Kingsfall 6 ช่องไม่ cut 70% (Nexus 50%), ตีอาคาร x1.5 | **`Ironclad Sovereign`** (Siege): Lord 1,600 Arm/โล่ทีม 3,600/-35% ป้อม, Kingsfall ล้างโล่+ตีป้อม 100%, ลด Curse 40%+บัฟทีมตีป้อม +40% |
| 2 | **`Crown Duelist`** (Assassin): Lord +15% Dmg/35% Crit, Kingsfall 25% cur HP +ฆ่าเดิน +3, ตี Lord <40% x1.5 +ฮีลเมื่อ Crit | **`Banneret Marshal`** (Warband): +20 Food/ลดราคานักรบ 20%/ซื้อเดิน 2 ช่อง, Kingsfall แจก +3 walk & +30% Dmg, ออร่า +20% Crit +ยิงประสานฟรี |
| 3 | **`Oathkeeper`** (Support): ออร่าฮีล 1,600/+20 Food, Kingsfall ฮีล+โล่พวกในเส้น, เส้นทองค้างพื้น 2 รอบฮีล/ทำดาเมจ | **`Dragonfire Inquisitor`** (Burst/Dragon): Lord ยิง r=2 ไฟ/+10 Energy/`Dragon Keep` พ่นที่เต๋า 4–6 (10e), Ult สั่งมังกรพ่นฟรี, R16 พ่น 2 เส้น 9,000 + True Dmg <35% |

#### เผ่า 2: Demons (`demon` / `dlord`)
| ลำดับ | Claude (`lord-ascendancy-proposal.md`) | Gemini (`lord-ascendancy-gemini.md`) |
| :---: | :--- | :--- |
| 1 | **`Pit Tyrant`** (Siege): Lord +15% HP/Blood Pact 2,400/ดูดเลือดป้อม 20%, Damnation ตัด Tower 35% cur HP, ป้อมระยะ 3 เบาลง 25% | **`Abyssal Overlord`** (Siege): ออร่า `Walking Night` -30% รอบตัว/โล่ Lord 6k–10k, Damnation ยิง Tower 14k–20k/Nexus 10k–14k +ใบ้ป้อม, โล่รับ True Dmg ป้อม 50% |
| 2 | **`Soul Reaper`** (Assassin): Damnation r=4/+100g ต่อ kill, ฆ่า warrior กระโดด chain 1 ครั้ง/Lord 30%, เก็บสูงสุด 5 Souls (+25% Dmg/+10k HP) | **`Crimson Executioner`** (Assassin): Blood Pact 3,200/ฆ่าเดินคืน 3 ช่อง, Damnation r=4 วาร์ปทับศพ+ระเบิด/Lord 35%+4k, R16 r=2 ตี <50% x2 +รีเซ็ตตี |
| 3 | **`Covenant Warlock`** (Support): ออร่าโล่ 2,000/Lord ตีติดพิษ, Damnation สังเวยพวกตัวเองฮีล Lord+แจกโล่, R16 ออร่าลดดาเมจศัตรู 20% | **`Plague Sovereign`** (DoT/Control): Lord แปะพิษ/พิษแรง 1,600–2,800 +ตัดฮีล 50%/-15% Dmg, Ult ระเบิดพิษ r=2, ศพติดพิษระเบิดลูกโซ่ 4,800 +ดูดพิษกัน Curse |

#### เผ่า 3: Aliens (`beast` / `alord`)
| ลำดับ | Claude (`lord-ascendancy-proposal.md`) | Gemini (`lord-ascendancy-gemini.md`) |
| :---: | :--- | :--- |
| 1 | **`Starbreaker`** (Siege): Lord +10% HP/Regrowth 1,600/ตีอาคาร +25%, Orbital เปลี่ยนเป็น Lance เป้าเดียวไม่ cut (Nexus 50%), Mark อาคาร +25% ไร้ tripwire | **`Zenith Mothership`** (Artillery): Lord ยิง r=4/+10 Energy/Lock +25% ยิงไกล, Orbital จุดตก +4.8k–6.4k (+3.2k ด้วย 20e), R16 เป็น True Dmg ทั้งแมพ + Cursed Die ผ่าฟรี |
| 2 | **`Abductor`** (Assassin): Lord ยิง r=2/25% Crit, Orbital ดึงศัตรู 1 ตัวในระยะ 6 มาข้าง Lord +Stun, ตีเป้า Stun x2 +ฆ่าฟัก Skitterling | **`Xenomorph Broodmother`** (Swarm): `Brood Hive` cap 10 +Skitterling อึด/แรงขึ้น, Ult ฮีล+เสก 3 ตัวเดินตีทันที, R16 **ให้ `u.wild` แทงก์ป้อมได้** +ตายระเบิดกรด 2,400 |
| 3 | **`Hive Overmind`** (Support): Regrowth รอบตัว 1,200/Hive cap 8, Orbital ลดดาเมจแลกฮีลทั้งทีม+เดิน +2, R16 Hivemind กันพวกตายรอบละครั้ง | **`Bio-Plasm Symbiote`** (Regen): Regrowth 3× (Lord 4,800) + Overheal แปลงเป็นโล่สูงสุด 20%–30% Max HP, Ult ดูดเลือด 35% แปลงโล่, R16 สะท้อนดาเมจ 35% |

#### เผ่า 4: Mages (`mage` / `mlord`)
| ลำดับ | Claude (`lord-ascendancy-proposal.md`) | Gemini (`lord-ascendancy-gemini.md`) |
| :---: | :--- | :--- |
| 1 | **`Riftwarden`** (Siege): Arcane Font 20e/Spire 15e, Star Gate ดาวตกโดนอาคารเต็ม (Nexus 50%)+ไร้ tripwire, R16 ดาวตก Stun ป้อม 1 รอบ | **`Starforge Conduit`** (Siege): สร้าง `Star Spire` ได้ **2 หอ** ไร้คูลดาวน์ (3.2k–4.4k×4), Ult +30e +ดาวตกโดนอาคาร 60%, R16 เก็บ Energy บัฟดาเมจทีมสูงสุด +40% |
| 2 | **`Starblade`** (Assassin): Lord ยิง r=3 (-10% Dmg), Star Gate วาร์ปเฉพาะ Lord ระยะ 8 รัศมี 1 แต่แรง 12k×tier +ยังตีปกติได้, R16 เป้า Stun โดน +30% +ฮีล | **`Astral Chronomancer`** (Combo): Lord ยิง r=3 + **ทุกแต้มเต๋าครบ 5 ได้ 1 Ult**, Star Gate ดูดศัตรู r=3 เข้ามา +ไม่เสียตี/เดิน, R16 `Time Anchor` วาร์ปหนีกลับฐานอัตโนมัติ |
| 3 | **`Chronomancer`** (Control): ฮีลพวกเลือดต่ำสุด 3,000 +ออร่า r=+1, Star Gate ดาเมจ x0.6 แต่ **Stun 2 เทิร์น**, R16 `Rewind` คืนชีพย้อนเทิร์น 1 ครั้งต่อเกม | **`Runebound Archon`** (Shield/Wisp): Lord/Golem +600 Arm/ใช้ Energy แจกโล่/`Wisp` ตายระเบิด 3,600, Ult กางโล่+เสก 2 Wisp, R16 จ่าย 25e กางโล่ 4,800 ให้ Lord+**`Nexus`** |

#### เผ่า 5: Dinosaurs (`dino` / `zlord`)
| ลำดับ | Claude (`lord-ascendancy-proposal.md`) | Gemini (`lord-ascendancy-gemini.md`) |
| :---: | :--- | :--- |
| 1 | **`Titan`** (Siege): Lord 1,400 Arm/+10% HP, Devour Quake ทุบอาคารระยะ 2 6k×tier (Nexus 50%)+ฮีล, R16 **กัน Stun 100%** +ป้อมยิงเบาลง 25% | **`Tectonicolith`** (Siege): `Thick Hide` 600–900 ถึงตัว Lord (1,400–1,700 Arm)/ตีอาคาร +50%, Quake ล้างโล่ป้อม+ทุบ 10k–14k, R16 สะท้อนป้อม+ลดเวลา Last Stand |
| 2 | **`Apex Predator`** (Assassin): Lord เดิน +1/30% Crit/ฆ่าฮีล 2,000, Devour Pounce กระโจนระยะ 4 (โดน tripwire) แล้วกิน, R16 กินได้ +10% Dmg สูงสุด 30% | **`Worldeater Tyrant`** (Scaling Boss): ฆ่าเก็บ `Feast` สูงสุด 10 ขั้น (+16k HP/+4k Dmg/+1k Arm), Devour กระโจน 2 ช่อง+ดวล Lord 2×, R16 กัน Stun+เดินทะลุศัตรู (`Trample`) |
| 3 | **`Nest Matriarch`** (Support): ออร่า Thick Hide 400 +ฮีล 1,600, Devour ไม่กินแต่ฮีลพวก r=3 6k×tier +Stun, R16 ฟัก Raptor ฟรี (`wild = 1`) สูงสุด 2 ตัว | **`Alpha Packleader`** (Blitz): Lord เดิน +3 +ออร่า might/Raptor+Ptera อึด+Crit, Devour คำราม r=4 แจก **100% Crit** +รีเซ็ต Raptor, R16 Crit ทะลุเกราะ+ระเบิดพิษ |

#### เผ่า 6: Leviathans (`fish` / `flord`)
| ลำดับ | Claude (`lord-ascendancy-proposal.md`) | Gemini (`lord-ascendancy-gemini.md`) |
| :---: | :--- | :--- |
| 1 | **`Tidebreaker`** (Siege): Lord +10% HP/ยืนติด `SEA` ลดดาเมจ 20%, ฝน soak อาคารได้ (Nexus 50%)+flood ป้อมข้ามการยิง, R16 อาคารติด soak โดน +20% | **`Maelstrom Tempest`** (Caster): ฝน 4 เทิร์น/Lord ยิง r=3 แปะ soak, Ult ระยะ 4 แปะ +2 ชั้น, R16 **ลบ `dry`** + Flood เป็น True Dmg 9,600 ชิ่งอาคารข้างเคียง 4,000 |
| 2 | **`Abyssal Hunter`** (Assassin): Lord +12% Dmg/ชั้น soak +Riptide 2, Ult เป้าที่คลิกได้ 2 ชั้น, R16 Lord ได้ `Frenzy` x2 (<50% HP) +flood ฮีล 4,000 | **`Pelagic Leviathan`** (Rush): ทั้งเผ่า Riptide 2/Lord `Frenzy` x2/ฝนให้ Dodge 20%, Ult ซัดคลื่นผลักตก `SEA` +ตี/เดินต่อได้, R16 Frenzy ทำงานที่ <65% หรือ Soak ≥2 |
| 3 | **`Tide Oracle`** (Control): ฝนฮีลพวก 800/ออร่าเดิน +1, ฝน 5 เทิร์นลดดาเมจแต่ soak ทำให้เดิน -1/ชั้น, R16 Flood สตั๊นจริง 1 เทิร์น +ดึง 2 ช่อง | **`Trench Warden`** (Zone): สร้าง `Fossil Reef` 2 หลัง (ไกล 6 ช่อง, คลื่น 2.8k–4k)/Ammonite Stun 50%, Ult ฮีล+โล่ `Nexus` 6.4k, R16 ฝนลด `Curse` ทั้ง Lord+`Nexus` 35% |

#### เผ่า 7: Fairies (`fairy` / `ylord`)
| ลำดับ | Claude (`lord-ascendancy-proposal.md`) | Gemini (`lord-ascendancy-gemini.md`) |
| :---: | :--- | :--- |
| 1 | **`Briar Warden`** (Siege): Lord +15% HP/ฟื้น 2,000, Flight เปลี่ยนเป็น**หยั่งราก 3 เทิร์น (-50% Dmg, แทงก์ป้อมได้!)**+หนาม, R16 รากฮีลพวก+ป้อมเบาลง 30% | **`Elderwood Sovereign`** (Siege): `Treant` +600 Arm/ฟื้น 3.6k/เดิน +2/เพื่อนบินเกาะลดป้อม 25%, Ult เสก **Elder Treant ไม่ติด `wild`** ฟรี, R16 `Moon Well` ฮีลทั้งแมพ +Treant Root |
| 2 | **`Moonblade`** (Assassin): Lord Dodge 20%/เดิน +1, Flight ลดเหลือ 2 เทิร์นแต่ตี +40% ไม่สน armor, R16 นัดแรกหลังลงพื้น **Crit 100%** | **`Starlight Valkyrie`** (Sniper): Lord ยิง r=3/Dodge 25% (ตอนบินเดิน +3, ยิง r=5, +35% Dmg), Ult สาดขนนก 4 ตัวไม่เสียตี/เดิน, R16 +15% Crit +กดซ้ำโฉบ `Skyfall Dive` 10.4k |
| 3 | **`Glade Queen`** (Support): ออร่า warrior Dodge 35%/ฮีลติดตัว 1,200, Flight ร่าย `Sanctuary` อมตะใส่พวกในระยะ 3 +ฮีล, R16 พวกติดเป้าอมตะ 1 เทิร์นด้วย | **`Glamour Trickster`** (Evasion/RNG): Dodge 35% +**หลบแล้วยิงสวน 1.6k–2.8k True Dmg**/เต๋า 1–2 บวก +2, Ult วาร์ปแปะตาบอด 50%, R16 กันดาเมจ >8k ครึ่งหนึ่งบน Lord+`Nexus` |

---

## 2. คลาสที่ดีที่สุด 3 สายต่อเผ่า (21 คลาสหลัง Merge — อิงตัวเลขจริง `core.js`)

### กฎเหล็ก 5 ข้อที่คุมทั้ง 21 สาย
1. **โครงสร้างกระชับ 3 บรรทัดต่อคลาส:** 1 Core Passive (R8) + 1 Ult Evolution (R8) + 1 Focused Capstone (R16) — อ่าน 3 การ์ดจบภายใน 10 วินาที ไม่มีพาสซีฟซ้อน 3–4 เงื่อนไข
2. **ห้ามแตะต้องนาฬิกา `CURSE = 20` (`b_core` รอบละ 2,880):** ไม่มีสายใดฮีล `b_core`, ลดดาเมจ Curse, หรือกาง `v.sh` บน `b_core` (และแก้ `core.js` บรรทัด 310 ให้ `lbl !== 'Curse'` ทะลุ `v.sh` ด้วย)
3. **เคารพกฎป้อม Patch 3.2:** ห้าม `u.wild` แทงก์ป้อมเด็ดขาด; ไม่มีท่าตีจากนอกระยะที่เจาะ `Nexus` 100% แบบไม่โดน cut (เพดานใส่ `Nexus` ≤ 50% หรือจำกัดเฉพาะ Tower)
4. **คุมตัวคูณซ้อนกับ `Seraphine` (`u.x2`) และเพดานฮีล:** ห้ามใส่ตัวคูณตีปกติ Lord `×2` ที่คูณซ้อนกับ `u.x2 × CRIT 2.5`; เพดานฮีลตัวเองจาก Ascendancy บน Lord = **`CLS_HEAL = 4,800`/รอบ** (`12×S`, ไม่นับ Fountain/Blood Pact เดิม/Potion)
5. **ปรับงบพลังตาม `TIER.k` จริง:** `mlord` ถูกเนิร์ฟ ult (`0.85/1.15/1.45`) ห้ามให้โบนัสความถี่ ult; `dlord` และ `zlord` มี HP `60k/76k` อยู่แล้ว ห้ามซ้อน `%HP` เพิ่มทับลงไปอีก

---

### 2.1 Humans (`human` / `hlord`)
*ฐานจริง `core.js`: `hlord` Mid **56,000 HP / 5,600 Dmg**, Late **72,000 HP / 7,200 Dmg**; `Kingsfall` Mid **8,700 + 21.75%**, Late **11,400 + 28.5%**.*

#### H1. `Ironclad Marshal` (`h_ironclad`) — Blend: Claude `Bastion Marshal` + Gemini `Ironclad Sovereign`
- **Fantasy:** จอมพลเกราะเหล็กที่เดินชนห่ากระสุนป้อมเพื่อทำลายโล่ `Last Stand` และเปิดช่องให้พลธนูถล่มฐาน
- **Role:** Frontline Siege Tank (`S`)
- **Passive (R8):** `hlord` HP **+15%** (Mid **64,400**, Late **82,800**), Armor **+400** (รวม **1,200**), ดาเมจ True Damage จาก `Tower`/`Nexus` ที่ยิงใส่ `hlord` ลดลง **25%** (Tower Mid 2,700→**2,025**, Late 3,600→**2,700**; Nexus Mid 4,500→**3,375**, Late 6,000→**4,500**)
- **Ult (`Kingsfall: Sundering Ram`):** ระยะเส้นลดเหลือ **6 ช่อง**, ล้างโล่เป้าหมาย (`v.sh = 0`, `v.fort.sh = 0`) ก่อนคิดดาเมจ, สิ่งก่อสร้างในเส้น**ไม่โดน cut 70%** (Tower 24,000 เต็มเลือดโดน Mid **13,920**, Late **18,240**; **Nexus รับดาเมจส่วนนี้แค่ 50%** คือเต็มเลือด 48,000 โดน Mid **9,570**, Late **12,540** และ Last Stand `-40%` ยังลดตามปกติเหลือ Mid **5,742**, Late **7,524**)
- **Capstone (R16):** ตราบใดที่ `hlord` ยืน Tank ในระยะ 3 ช่องของ `Tower`/`Nexus` ศัตรู พันธมิตรทุกตัว (รวม `hlord`) ตีสิ่งก่อสร้างนั้นแรงขึ้น **+30%** (`hlord` Late 7,200→**9,360**; `Longbowman` Late 8,000→**10,400**)
- **Counterplay:** ยิงตอดระยะไกลจากข้างสนาม, พิษ/ฝนทะลุเกราะ 1,200, `Damnation` ตัด 25% ของ HP สูง (20,700 ใน Late), ห้ามตั้งแนวตรงเดียวกับป้อม
- **ทำไมชนะทางเลือกอื่น:** เก็บจุดแข็งที่สะอาดของ Claude (ระยะ 6 ช่อง + เพดาน 50% บน Nexus) ผสมกับกลไกล้างโล่และออร่าแทงก์ป้อมของ Gemini โดยตัดพาสซีฟ Curse ที่ตายแล้วและโล่ทีมฟรี 3,600 ที่ล้นเกินไปออก

#### H2. `Banneret Marshal` (`h_banneret`) — Refined Gemini `Banneret Marshal`
- **Fantasy:** แม่ทัพธงศึกที่ใช้เสบียงมหาศาลระดมพลธนูและอัศวินบุกพร้อมกันเป็นขบวน
- **Role:** Warband & Economy Commander (`M`)
- **Passive (R8):** `Supply Lines` เพิ่มจาก +10 → **+20 Food/เทิร์น**, ลดราคา Gold และ Food นักรบ Human ลง **15%** (`Longbowman` 450g/45f → **383g/38f**, `Shield Champion` 320g/32f → **272g/27f**, บันทึก `u.paid` เพื่อไม่ให้ `netWorth()` เพี้ยน), นักรบที่เพิ่งซื้อเดินออกจาก War Camp ได้ทันที **2 ช่อง** (ยังตีไม่ได้)
- **Ult (`Kingsfall: Royal Charge`):** ดาเมจ `Kingsfall` ลดลง 20% (Mid **6,960 + 17.4%**, Late **9,120 + 22.8%**) แต่ปลุกใจพันธมิตรในระยะ 4 ช่อง: เดินเพิ่ม **+2 ช่อง** และ **+20% Crit** จนจบเทิร์น (`Longbowman` เป็น 40% Crit — ไม่ทับซ้อน `might` ของ `War Chaplain`)
- **Capstone (R16):** พันธมิตรในระยะ 3 ช่องจาก `hlord` ได้ **+15% Crit** ถาวร (`Longbowman` 35%, `hlord` 35%) และฮีล **1,600** ต้นเทิร์น
- **Counterplay:** AoE กวาดขบวน (`Star Gate` 9,200/11,600 หรือ `Powder Keg` 9,000 เก็บ `Longbowman` Mid 7,280 / Late 9,360 ได้ทันที)
- **ทำไมชนะทางเลือกอื่น:** ชนะ `Oathkeeper` (ซัพพอร์ตจืด) และ `Crown Duelist` (สายตีคริทั่วไปไร้เอกลักษณ์ Human) โดยตัด Volley Assist ฟรีที่ซับซ้อนและลดส่วนลดจาก 20% เหลือ 15% เพื่อคุมเศรษฐกิจ

#### H3. `Dragonfire Inquisitor` (`h_inquisitor`) — Refined Gemini `Dragonfire Inquisitor`
- **Fantasy:** ผู้ตรวจการเพลิงมังกรที่ผูกดาบเข้ากับ `Dragon Keep` เปลี่ยน Energy ที่เหลือทิ้งเป็นห่าไฟเผาแนวรบ
- **Role:** Mid-Range Burst / Signature Structure (`M`)
- **Passive (R8):** `hlord` โจมตีปกติเป็นดาบไฟระยะ **2 ช่อง** (`fx: 'fire'`, Mid **5,600**, Late **7,200**), ได้ **+10 Energy/เทิร์น**, และ `Dragon Keep` (`b_dragon`) พ่นไฟเมื่อทอยได้ **4–6** (เดิม 5–6) ใช้ Energy ลดเหลือ **10** (เดิม 20)
- **Ult (`Kingsfall: Dragonbreath Cleave`):** คลื่นดาบ **8,700 + 21.75%** (Mid) / **11,400 + 28.5%** (Late) กว้างขึ้นโดนช่องขนาบซ้ายขวาใน **3 ช่องแรก**; หากมี `Dragon Keep` สั่งพ่นไฟฟรีทันที **1 ครั้ง** (`5,000` Mid / `8,000` Late, ไม่เสีย Energy, ไม่กิน `b.at`)
- **Capstone (R16):** `Dragon Keep` พ่นไฟแรงขึ้นเป็น **8,000** (`20×S`) และพ่น **2 เส้นที่ดีที่สุดพร้อมกัน**; การโจมตีของ `hlord` และ `Dragon Keep` ใส่เป้าหมายเลือด `<40%` แรงขึ้น **+30%** (`hlord` Late **9,360**, `Dragon Keep` **10,400** — ยังติด `guardCut` และ Last Stand ปกติ)
- **Counterplay:** ส่งตัวบิน (`Pteranodon`, `Saucer`, `Pixie`) หรือ `Star Spire` ทุบ `Dragon Keep` (32,000 HP, ไม่มี `Last Stand` และไม่มี `guardCut`) เพื่อตัดกำลังครึ่งหนึ่ง
- **ทำไมชนะทางเลือกอื่น:** แก้ปัญหา Energy เหลือทิ้งของ Human และเปลี่ยน `hlord` เป็นระยะกลางอย่างมีสีสันกว่า `Crown Duelist` พร้อมเนิร์ฟ True Damage `<35%` ของ Gemini ที่เคยเจาะ `Last Stand` ของ `Nexus` ทิ้ง

---

### 2.2 Demons (`demon` / `dlord`)
*ฐานจริง `core.js`: `dlord` ถูกบัฟแล้วใน `TIER.k.dlord` → Mid **60,000 HP / 6,000 Dmg**, Late **76,000 HP / 7,600 Dmg**; `Damnation` `r: 3` (`doom` / `25% cur HP`).*

#### D1. `Abyssal Overlord` (`d_abyssal`) — Blend: Gemini `Abyssal Overlord` + Claude `Pit Tyrant`
- **Fantasy:** ทรราชแห่งรัตติกาลผู้แบกเงาของ `Throne of Night` เดินหน้าใบ้ป้อมและนำ `Pit Colossus` ทุบกำแพง
- **Role:** Fortress Breaker / Shield Tank (`S`)
- **Passive (R8):** รัศมี **2 ช่อง** รอบ `dlord` แผ่ออร่าลดดาเมจศัตรู **25%** (ไม่ซ้อน `b_dark` 30%, เอาค่าสูงกว่า); ต้นเทิร์น `dlord` ได้ Shield **4,000** (Mid) / **6,000** (Late); `Ward Witch` กางโล่เพิ่มจาก 3,200 → **4,400**
- **Ult (`Damnation: Sunder Throne`):** ใช้ใส่ **Tower / Signature Structure / Seraphine** ในระยะ 3 ได้: ใส่ Tower/Sig ทำ **12,000** (Mid) / **16,000** (Late) + ปิดการยิงป้อม **1 รอบ** (`v.jam = 1`); ใส่ `Seraphine` ตัด 20% cur HP (เพดาน 12,000); **ห้ามใช้ใส่ `Nexus`** (ใส่ warrior/Lord เหมือนเดิม: ใส่ 60k Lord = 15,000, ใส่ 76k Lord = 19,000)
- **Capstone (R16):** `Tower` และ `Nexus` ศัตรูในระยะ 3 ช่องจาก `dlord` ยิงเบาลง **25%** (Tower Late 3,600→**2,700**, Nexus Late 6,000→**4,500**) และ `Pit Colossus` (`d_tank`, 70,200 HP) เดิน **+2 ช่อง** + Armor **+400**
- **Counterplay:** `Ironclad Marshal` ล้างโล่, ใช้ตัวยิงไกลสกัด `Pit Colossus` ที่ตีระยะ 1, กดดัน Nexus ของ Demon แทนการยืนตั้งป้อม
- **ทำไมชนะทางเลือกอื่น:** ไม่บวก `+15% HP` ทับ `dlord` (76k) เหมือน `Pit Tyrant` ของ Claude และตัดสิทธิ์ยิง/ใบ้ `Nexus` + โล่รับ True Damage 50% ที่โอเวอร์เกินไปของ Gemini ออก

#### D2. `Soul Reaper` (`d_reaper`) — Refined Claude `Soul Reaper` (+ Gemini mobility)
- **Fantasy:** เคียวเก็บวิญญาณระยะไกลที่คำสาปกระโดดเชือดลูกโซ่และยิ่งฆ่ายิ่งคมขึ้น
- **Role:** Execution Carry / Assassin (`S/M`)
- **Passive (R8):** ระยะ `Damnation` เพิ่มจาก 3 → **4 ช่อง**; `Blood Pact` ฮีลเพิ่มจาก 1,200 → **2,400**/kill (ส่วนเพิ่มนับเข้าเพดาน `CLS_HEAL = 4,800`/รอบ) และเมื่อ `dlord` ฆ่าศัตรูด้วยตัวเอง ได้ระยะเดินคืน **+2 ช่อง**
- **Ult (`Damnation: Reap Chain`):** เมื่อฆ่า warrior คำสาปกระโดดต่อ **1 ครั้ง** ไปยัง warrior ศัตรูใกล้สุดในระยะ 2 ช่องจากศพ: ถ้า HP ≤ 40% ตายทันที ไม่งั้นโดน **8,000** (Mid) / **11,200** (Late); หากเล็ง `Lord` ศัตรู ตัดเลือดเพิ่มจาก 25% → **30% ของเลือดที่เหลือ** (Mid ใส่ 56k Lord = **16,800**, Late ใส่ 72k Lord = **21,600**)
- **Capstone (R16):** ทุก warrior ที่ตายด้วย `Damnation` (รวม chain) สะสม **1 Soul** (สูงสุด **4 Souls**, ถาวร): `dlord` ได้ Dmg **+6%/Soul** (สูงสุด **+24%**, Late 7,600→**9,424**) และ Crit **+4%/Soul** (สูงสุด **+16%**, รวม 36%) — ไม่เพิ่ม Max HP
- **Counterplay:** ยืนเว้นระยะห่างเกิน 2 ช่องเพื่อตัด chain, `Glade Queen` Sanctuary ทำให้เป้าอมตะ, ใช้ป้อมกันทางเพราะ `Damnation` สายนี้ตีป้อมไม่ได้
- **ทำไมชนะทางเลือกอื่น:** ปลอดภัยกว่า `Crimson Executioner` ของ Gemini (ที่คูณ `×2 <50%` × `u.x2` × `2.5` = 76,000 One-Shot + บอทวาร์ปเข้าดงป้อมตายเอง) และตัด `+100g/kill` + `+10,000 HP` ของ Claude เพื่อคุม Snowball

#### D3. `Plague Sovereign` (`d_plague`) — Refined Gemini `Plague Sovereign`
- **Fantasy:** จอมอสูรโรคระบาดผู้เปลี่ยนพิษให้เป็นอาวุธตัดฮีลและระเบิดศพทำลายแนวรับที่เกาะกลุ่ม
- **Role:** DoT Attrition / Anti-Heal Controller (`M`)
- **Passive (R8):** การตีปกติของ `dlord` แปะพิษ (`psn` 3 เทิร์น); พิษฝั่ง Demon ทั้งหมดแรงขึ้นจาก 800 → **1,400/เทิร์น** (ทะลุเกราะ) และศัตรูที่ติดพิษได้รับการฮีลทุกชนิด (Heal/Regrowth/Fountain/Potion) ลดลง **50%**
- **Ult (`Damnation: Contagion Hex`):** ผลเดิม + จุดเป้าหมายระเบิดหมอกพิษรัศมี **2 ช่อง** ทำดาเมจ **4,000** (Mid) / **5,600** (Late) และแปะพิษ 3 เทิร์นให้ศัตรูทุกตัวในวง (รวม `Lord`)
- **Capstone (R16):** พิษแรงขึ้นเป็น **2,200/เทิร์น** และลดดาเมจที่ศัตรูติดพิษทำได้ลง **15%**; เมื่อ warrior ศัตรูที่ติดพิษตาย ศพระเบิดพิษ (`Corpse Bloom`, flag `_bloom` ป้องกันการระเบิดซ้ำซ้อน) ทำ **4,000** ใส่ศัตรูรอบ 2 ช่อง (ไม่โดนสิ่งก่อสร้าง) พร้อมแปะพิษ 3 เทิร์น
- **Counterplay:** ยืนกระจายตัวห่าง >2 ช่อง, ใช้ Shield (ไม่โดนตัดฮีล), ใช้สไนเปอร์เก็บ `Plague Bloat` ก่อนเข้าประชิด
- **ทำไมชนะทางเลือกอื่น:** ตอบโจทย์เอกลักษณ์ "poison" ของ Demon และสร้างสาย Anti-Heal เพียงสายเดียวในเกม ซึ่งใช้งานง่ายกว่า `Covenant Warlock` ของ Claude ที่ต้องสังเวยลูกน้องตัวเอง (และตัดฮีล Curse ที่ไร้ผลของ Gemini ออกแล้ว)

---

### 2.3 Aliens (`beast` / `alord`)
*ฐานจริง `core.js`: `alord` Mid **56,000 HP / 5,600 Dmg**, Late **72,000 HP / 7,200 Dmg**; `Orbital Ray` Mid **1,740**, Late **2,280**; `Skitterling` Mid **4,160 HP / 2,080 Dmg**, Late **4,800 HP / 2,400 Dmg**.*

#### A1. `Zenith Starbreaker` (`a_zenith`) — Blend: Claude `Starbreaker` + Gemini `Zenith Mothership`
- **Fantasy:** ยานแม่ล็อกเป้าด้วยเรดาร์ ผลาญคลัง Energy ยิงลำแสงเดี่ยวเจาะเกราะและปิดสัญญาณป้อมศัตรู
- **Role:** Orbital Siege / Artillery (`M`)
- **Passive (R8):** `alord` เปลี่ยนอาวุธเป็นปืนลำแสงระยะ **3 ช่อง** (`fx: 'gun'`), ได้ **+10 Energy/เทิร์น**, และเป้าหมายที่ถูก `alord` ยิงติด `Lock` 1 รอบ ทำให้ยูนิตยิงไกล Alien (`alord`, `Ray Trooper`, `Saucer`, `Signal Queen`) ยิงใส่แรงขึ้น **+20%**
- **Ult (`Orbital Ray: Focused Lance`):** เปลี่ยนจากยิงทั้งแมพเป็นล็อกเป้าศัตรู 1 ตัวที่ไหนก็ได้: ทำ **7,200 × tier** (Mid **10,440**, Late **13,680**) + **1,200 × tier** (Mid **1,740**, Late **2,280**) รอบ 1 ช่อง; หากมี Energy ≥ 20 หัก 20e อัตโนมัติเพิ่มดาเมจจุดกลางอีก **+2,400** (Mid **12,840**, Late **16,080**). สิ่งก่อสร้างที่จุดกลางลดโทษ untanked จาก `-70%` เหลือ **`-40%`** (รับ 60%: Tower Mid **7,704**, Late **9,648**; **Nexus เพดานไม่เกิน 50% ของดาเมจดิบ** คือ Mid **6,420**, Late **8,040** ก่อน Last Stand)
- **Capstone (R16):** สิ่งก่อสร้างที่โดน `Focused Lance` ถูก Mark 2 รอบ: รับดาเมจทุกแหล่ง **+25%** และปิด **`tripwire`** ชั่วคราว (ยังยิง round shot ปกติ) เพื่อให้ทัพ Alien เดินเข้าแทงก์ได้
- **Counterplay:** เข้าประชิดล้วง `alord` (ไม่มีโบนัสเลือด/เกราะเลย), แยกยูนิตไม่ให้ติดกัน, `Last Stand` ยังลดดาเมจ 40%
- **ทำไมชนะทางเลือกอื่น:** ได้ Energy sink + ปืนระยะ 3 ของ Gemini ผสมกับ Mark ปิด tripwire และเพดาน Nexus ของ Claude โดยตัด Map-wide True Damage + Cursed Die ผ่าฟรีที่ทำลายสมดุล 4 ผู้เล่นของ Gemini ออก

#### A2. `Abductor` (`a_abduct`) — Refined Claude `Abductor`
- **Fantasy:** ลำแสงดูดลักพาเหยื่อตัวสำคัญจากแนวหลังมาเชือดต่อหน้ากองทัพ
- **Role:** Pick Assassin / Disruption (`M`)
- **Passive (R8):** `alord` ยิงระยะ **2 ช่อง** (`fx: 'gun'`), Crit เพิ่มจาก 20% → **25%**, เดินเพิ่ม **+1 ช่อง**
- **Ult (`Orbital Ray: Tractor Beam`):** ยิงทั้งแมพ **1,740** (Mid) / **2,280** (Late) ตามเดิม แล้ว**ดึงศัตรู 1 ตัว** (warrior หรือ `Lord`, ไม่ใช่สิ่งก่อสร้าง/`Seraphine`/`wing > 0`) ในระยะ **6 ช่อง** มายืนช่องว่างติด `alord` + Stun 1 เทิร์น (**การดึงไม่ทริกเกอร์ `tripwire`** เพื่อกันคอมโบดึงเข้าดงป้อมตายทันที)
- **Capstone (R16):** `alord` และพันธมิตรในระยะ 2 ช่องตีเป้าหมายที่ติด Stun แรงขึ้น **+40%** (`alord` Late 7,200→**10,080**); เมื่อ `alord` ฆ่า warrior ได้ ฟัก `Skitterling` (`u.wild = 1`, นับเข้า `HIVE_CAP`) ฟรี 1 ตัว
- **Counterplay:** `Tectonic Titan` กัน Stun, `Glade Queen`/`Fae Flight` ดึงไม่ได้, วาง Tank หนาเป็นเป้าล่อ
- **ทำไมชนะทางเลือกอื่น:** Gemini ไม่มีสาย Assassin ให้ Alien เลยและ `Bio-Plasm Symbiote` (โล่ Overheal 21,600 + สะท้อน 35%) เป็นสายยื้อที่พึ่ง Curse เก่า; ปรับตัวคูณ Stun ของ Claude จาก `×2` เป็น `+40%` เพื่อกัน One-Shot ร่วมกับ `u.x2`

#### A3. `Hive Overmind` (`a_hive`) — Blend: Claude `Hive Overmind` + Gemini `Xenomorph Broodmother`
- **Fantasy:** จิตรวมแห่งรังที่เร่งการฟักฝูง `Skitterling` แข็งแกร่งและแบ่งรับความตายแทนลูกน้องตัวหลัก
- **Role:** Swarm & Sustain Commander (`M`)
- **Passive (R8):** `Regrowth` ในระยะ 3 ช่องจาก `alord` เพิ่มเป็น **1,400/เทิร์น**; เพดาน `Brood Hive` เพิ่มจาก 6 → **8 ตัว**; `Skitterling` ทุกตัวได้ HP **+1,200** (Mid **5,360**, Late **6,000**) และ Dmg **+400** (Mid **2,480**, Late **2,800**)
- **Ult (`Orbital Ray: Signal Storm`):** ดาเมจทั้งแมพลดลงเป็น **800 × tier** (Mid **1,160**, Late **1,520**) แต่ฮีลยูนิต Alien ทุกตัว **1,600 × tier** (Mid **2,320**, Late **3,040**), ให้เดินเพิ่ม **+2 ช่อง** ในเทิร์นนี้, และฟัก `Skitterling` (`u.wild = 1`, ไม่เกิน cap 8, เดิน/ตีเทิร์นถัดไป) ข้าง `alord` **2 ตัว**
- **Capstone (R16):** **Hivemind** — รอบละครั้ง เมื่อ warrior ตัวจริง (`!u.wild`) ในระยะ 3 ช่องจาก `alord` จะตาย (ไม่นับ `doom`), มันรอดที่ 1 HP แล้ว `alord` เสีย **3,200** แทน; `Skitterling` (`u.wild = 1`, **ยังคงแทงก์ป้อมไม่ได้!**) ตีสิ่งก่อสร้างที่มีตัวจริงแทงก์อยู่แรงขึ้น **+50%**
- **Counterplay:** `Devour` เขมือบฝูง `Skitterling` ฮีลเต็มหลอด, `Archmage`/`Fossil Reef`, ฆ่าตัวจริง 2 ตัวขึ้นไปต่อรอบเพื่อทะลุ Hivemind
- **ทำไมชนะทางเลือกอื่น:** ได้พลังฝูงที่จับต้องได้จาก Gemini โดย**ไม่ทำลายกฎ `!u.wild`** และไม่มีระเบิดกรด `Acid Burst` ใน `kill()` ที่เสี่ยง recursion ระดับ `L`

---

### 2.4 Mages (`mage` / `mlord`)
*ฐานจริง `core.js`: `mlord` ถูกเนิร์ฟใน `TIER.k.mlord.ult` `[0.85, 1.15, 1.45]` → `Star Gate` Mid **9,200**, Late **11,600** (HP 56k/72k, Dmg 5.6k/7.2k).*

#### M1. `Starforge Conduit` (`m_conduit`) — Blend: Gemini `Starforge Conduit` + Claude `Riftwarden`
- **Fantasy:** จอมเวทผู้เชื่อม `Star Spire` เข้ากับประตูมิติ ถล่มป้อมจากฟากฟ้าแล้ววาร์ปปิดการยิงป้อม
- **Role:** Energy Artillery / Siege (`S/M`)
- **Passive (R8):** `Arcane Font` เพิ่มจาก +10 → **+15 Energy/เทิร์น**; `Star Spire` (`b_spire`, คง `max: 1`) **ยกเลิกคูลดาวน์พัก 1 รอบ** (ยิงได้ทุกเทิร์นที่ 20 Energy) และดาเมจต่อช่องเพิ่มจาก 2,000 → **2,800** (3 ช่อง)
- **Ult (`Star Gate: Siege Gate`):** ดาวตกโดนสิ่งก่อสร้างในระยะ 2 ช่องด้วยที่ **65%** ใส่ Tower (Mid **5,980**, Late **7,540**) และ **40%** ใส่ Nexus (Mid **3,680**, Late **4,640**; `mlord` วาร์ปลงระยะ 2 จึงแทงก์เอง ไม่โดน cut 70%); พันธมิตรที่วาร์ปมาด้วย**ไม่โดน `tripwire`** ในเทิร์นนี้
- **Capstone (R16):** Tower ที่โดนดาวตกถูกปิดการยิง **1 รอบ** (`b.jam = 1`, ไม่รวม Nexus); `Star Spire` ยิงแรงขึ้นเป็น **3,600/ช่อง** และลดโทษ untanked ใส่ Tower จาก `-70%` เหลือ **`-40%`** (`×0.6` = **2,160**, Nexus ยังโดน `-70%` เหลือ **1,080**)
- **Counterplay:** บุกทำลาย `Star Spire` / `Soul Furnace`, รอสวนจังหวะ `mlord` วาร์ปลึกเข้าฐานเพราะกลับไม่ได้และ Nexus ยังยิงเต็ม 6,000 (12,000 Last Stand)
- **ทำไมชนะทางเลือกอื่น:** คุมพลัง Mage ไม่ให้กลับไปครอง 36.8% เหมือน `Starforge` เดิมของ Gemini (2 หอ × 4 ช่อง × 4,400 + +40% ทีม) แต่สนุกและผูกกับ `Star Spire` ดีกว่า `Riftwarden` ของ Claude

#### M2. `Starblade` (`m_blink`) — Refined Claude `Starblade`
- **Fantasy:** จอมเวทนักฆ่าที่วาร์ปเดี่ยวลงกลางศัตรูด้วยดาวตกบีบอัด แล้วสอยปิดฉากด้วยศรเวทในเทิร์นเดียว
- **Role:** Solo Blink Assassin (`S/M`)
- **Passive (R8):** `mlord` โจมตีปกติเป็นศรเวทระยะ **3 ช่อง** (`fx: 'arcane'`) แต่ลดดาเมจพื้นฐาน 10% (Mid **5,040**, Late **6,480**)
- **Ult (`Star Gate: Blink Strike`):** วาร์ป**เฉพาะ `mlord`** ไปช่องว่างระยะ **8 ช่อง** (ไม่พาพวก); ดาวตกหดรัศมีจาก 2 → **1 ช่อง** แต่แรงขึ้น **+40%** ของฐาน `TIER.k.mlord` (Mid **12,880**, Late **16,240**) + Stun 1 เทิร์น; `mlord` **ยังโจมตีปกติได้ในเทิร์นนั้น** (ไม่กิน `u.at`)
- **Capstone (R16):** ศัตรูที่ติด Stun รับดาเมจจากยูนิต Mage ทุกตัวเพิ่มขึ้น **+25%** (`mlord` ยิงซ้ำใน Late = **8,100**, รวมคอมโบ **24,340** — ฆ่า Carry แน่นอนแต่ไม่ One-Shot Lord); `mlord` ฮีล **2,400** ต่อศัตรูที่ Stun (เพดาน **4,800/รอบ**)
- **Counterplay:** ยืนในระยะป้อม (วาร์ปเดี่ยวเข้ามารับ round shot เต็มๆ), `Tectonic Titan` กัน Stun, แยก Carry ไม่ให้ยืนติดกัน
- **ทำไมชนะทางเลือกอื่น:** ชนะ `Astral Chronomancer` ของ Gemini ขาดลอย เพราะไม่พังกฎลูกเต๋า 6 แต้ม (Gemini ลดเป็น 5 แต้มบนเผ่าอันดับ 1!) และไม่มีโค้ด `L`-complexity (Pull + Time Anchor); ปรับตัวเลขจาก `TIER.k.mlord` จริงแทนตัวเลขเก่าของ Claude

#### M3. `Runebound Archon` (`m_archon`) — Refined Gemini `Runebound Archon`
- **Fantasy:** จอมศิลาเวทผู้เปลี่ยน `Wisp` ราคา 80g ให้เป็นกับดักระเบิดและกางโดมรูนคุ้มกันกองทัพ
- **Role:** Battlemage / Wisp & Shield Control (`M`)
- **Passive (R8):** `mlord` และ `Rune Golem` (`m_tank`) ได้ Armor **+400** (`mlord` **1,200**, `Rune Golem` **400**); เมื่อ `Wisp` (`m_jung`) ตาย จะระเบิดแสงรูนทำ **3,200** ใส่ศัตรูที่ติดกัน (`dist === 1`, ไม่โดนอาคาร); เมื่อใช้ `Star Gate` หรือ `Star Spire` พันธมิตรในระยะ 3 จาก `mlord` ได้ Shield **2,800**
- **Ult (`Star Gate: Aegis Gate`):** ดาวตกลดลง 25% (Mid **6,900**, Late **8,700**) + Stun ตามเดิม แต่มอบ Shield **5,200** (Mid) / **7,600** (Late) ให้ `mlord` และพันธมิตรที่วาร์ปมา พร้อมเสก `Wisp` (`u.wild = 1`) ฟรี **2 ตัว** ข้างจุดลงเพื่อขวางทางเดิน
- **Capstone (R16):** `Battle Sage` (`m_sup`) ขยายรัศมีฮีลและ `+1` ระยะยิงจาก 1 → **2 ช่อง** และฮีลเพิ่มเป็น **3,600**; ต้นเทิร์นหากมี Energy ≥ 20 หัก 20e กาง Shield **4,400** ให้ `mlord` และพันธมิตรในระยะ 2 ช่อง (**ห้ามกางให้ `Nexus`**)
- **Counterplay:** ยิงเคลียร์ `Wisp` จากระยะไกล, `Ironclad Marshal` ล้างโล่, True Damage ของป้อมทะลุ Shield
- **ทำไมชนะทางเลือกอื่น:** ชนะ `Chronomancer` ของ Claude ที่ต้องรื้อ `u.st` ทั้งเกมเพื่อทำ Stun 2 เทิร์น (ซึ่งน่าหงุดหงิดมากในเกมเทิร์นเบส) และแก้บั๊ก Nexus Shield ของ Gemini ที่บล็อก `CURSE = 20` ออกแล้ว

---

### 2.5 Dinosaurs (`dino` / `zlord`)
*ฐานจริง `core.js`: `zlord` ถูกบัฟแล้วใน `TIER.k.zlord` → Mid **60,000 HP / 5,600 Dmg**, Late **76,000 HP / 7,200 Dmg**; `Devour` vs Lord Mid **9,600**, Late **12,600** (`ult: [1.1, 1.6, 2.1]`).*

#### Z1. `Tectonic Titan` (`z_titan`) — Blend: Gemini `Tectonicolith` + Claude `Titan`
- **Fantasy:** ภูเขาหินเดินได้ที่ไม่สะทกสะท้านต่อ Stun นำฝูง `Ankylo` ทุบป้อมและบั่นทอน `Last Stand`
- **Role:** Stone Siege Tank (`S`)
- **Passive (R8):** `Thick Hide` เพิ่มจาก 200 → **400** และส่งผลถึง `zlord` ด้วย (`zlord` และ `Ankylo` Armor รวม **1,200**); `zlord` และ `Ankylo` ตีสิ่งก่อสร้างแรงขึ้น **+40%** (`zlord` Late **10,080**, `Ankylo` Late 6,480→**9,072**)
- **Ult (`Devour: Quake`):** กดร่ายได้เมื่ออยู่ในระยะ 2 ช่องของสิ่งก่อสร้างศัตรู (แม้ไม่มี warrior); นอกจากกิน warrior และ Stun ระยะ 3 ตามเดิม แผ่นดินไหวทุบสิ่งก่อสร้างในระยะ 2 ช่องด้วย `15×S×tier` (`TIER.k.zlord`: Tower Mid **9,600**, Late **12,600**; **Nexus รับ 60%** คือ Mid **5,760**, Late **7,560**; ยืนระยะ 2 จึงแทงก์เอง ไม่ติด cut 70%) และลด `v.fort.sh` ลงครึ่งหนึ่ง
- **Capstone (R16):** `zlord` **กัน Stun 100%**, รับดาเมจจาก `Tower`/`Nexus` ลดลง **20%** (Tower Late **2,880**, Nexus Late **4,800**), และเมื่อ `zlord`/`Ankylo` ตีสิ่งก่อสร้างที่ติด `Last Stand` จะลดเวลา `Last Stand` ลง **1 เทิร์น** (1 ครั้ง/ป้อม/รอบ)
- **Counterplay:** ยูนิตบินยิงฟรีจากบนฟ้า (`zlord`/`Ankylo` ระยะ 1), พิษ/ฝนทะลุเกราะ, `Damnation` ตัด 25% ของ 76,000 HP (= 19,000)
- **ทำไมชนะทางเลือกอื่น:** เก็บ Unstunnable สุดเด่นของ Claude + ซินเนอร์จี `Ankylo`/Last Stand ของ Gemini โดยไม่ใส่เกราะ 1,700 (ที่ทำให้เผ่าตีถี่เหลือ 100 dmg) และไม่บวก `+10% HP` ทับ `zlord` 76k

#### Z2. `Apex Predator` (`z_apex`) — Blend: Claude `Apex Predator` + Gemini `Worldeater Tyrant`
- **Fantasy:** ราชันย์นักล่าที่กระโจนข้ามแนวหน้าลงมาขย้ำทั้งกองทัพหรือดวลเดี่ยว `Lord` ศัตรูอย่างดุเดือด
- **Role:** Leap Assassin / Duelist (`M`)
- **Passive (R8):** `zlord` เดินเพิ่ม **+2 ช่อง**, Crit เพิ่มจาก 20% → **30%**, เมื่อ `zlord` ฆ่าศัตรูด้วยตัวเองฮีล **2,000** (เพดาน `CLS_HEAL = 4,800`/รอบ)
- **Ult (`Devour: Pounce`):** ก่อน `Devour`, `zlord` กระโจนไปช่องว่างระยะ **3 ช่อง** (นับเป็นการเดิน จึง**โดน `tripwire`**!) แล้วคำรามกินจากจุดลง; หากไม่มี warrior ให้กินในระยะ 2 ช่อง ดาเมจ `Devour` ใส่ `Lord` ศัตรูแรงขึ้น **+40%** (Mid 9,600→**13,440**, Late 12,600→**17,640**) พร้อมฮีล `zlord` 30% ของดาเมจนั้น (เพดาน 4,800)
- **Capstone (R16):** ทุก warrior ที่กินด้วย `Devour` มอบ **Blood Frenzy**: `zlord` ตีแรงขึ้น **+12%/ตัว** ถึงจบเทิร์นถัดไป (สูงสุด 3 ตัว = **+36%**, Late 7,200→**9,792**); นัดที่ติด Crit ของ `zlord` ทะลุ Armor 100%
- **Counterplay:** ยืนกระจายตัว, ตั้งป้อมรอบ Nexus (โดดเข้าโดน tripwire), `Fae Flight` / `Glade Queen`
- **ทำไมชนะทางเลือกอื่น:** ได้ความมันของการกระโจนและโบนัสดวลเดี่ยวโดยไม่ต้องแก้ BFS `reach()` (`Trample` ระดับ `L`) และไม่มีสแต็ค `Feast` +16,000 HP ที่ดัน `zlord` ไป 92,000 HP

#### Z3. `Alpha Packleader` (`z_pack`) — Refined Gemini `Alpha Packleader` (+ Claude `Brood Roar`)
- **Fantasy:** จ่าฝูงที่ปลุกสัญชาตญาณฝูง `Raptor`, `Pteranodon` และ `Spitter` ให้พุ่งรุมฉีกเหยื่อพร้อมเสียงคำราม
- **Role:** Pack Blitz / Aura Commander (`M`)
- **Passive (R8):** `zlord` แผ่ออร่า `might` (+30% ดาเมจ, ไม่ซ้อน `b_nest`/`z_sup`) รัศมี **2 ช่อง**; `Raptor` และ `Pteranodon` ได้ HP **+1,600** (`Raptor` Mid **6,280**/Late **7,000**, `Pteranodon` Mid **9,440**/Late **11,680**) และ Crit **+10%** (`Raptor` 40%, `Pteranodon` 10%)
- **Ult (`Devour: Pack Roar`):** ไม่กิน warrior (คงดาเมจใส่ Lord ระยะ 2 และ Stun ระยะ 3 ตามเดิม) แต่บัฟพันธมิตรระยะ **4 ช่อง**: ได้ **+25% Crit** จนจบเทิร์น (`Raptor` เป็น 65%) และฮีล **3,200** (Mid) / **4,800** (Late)
- **Capstone (R16):** หากมีศัตรูในระยะ 6 ช่องจาก `zlord` ที่ HP `<50%` ยูนิต Dinosaur ทุกตัวเดิน **+2 ช่อง**; เมื่อยูนิต Dinosaur ตีติด Crit ใส่ศัตรูที่ติดพิษ (`Spitter`) จะฉีกแผลทำโบนัสดาเมจ **2,400** (1 ครั้ง/เป้า/เทิร์น)
- **Counterplay:** `Fairies` Dodge หลบการตีปกติ, AoE เคลียร์ฝูง `Raptor`, กาง `Throne of Night`
- **ทำไมชนะทางเลือกอื่น:** มีชีวิตชีวากว่า `Nest Matriarch` ของ Claude และแก้จุดตายของ Gemini ที่แจก **100% Crit** (ซึ่งคูณ `might × u.x2` = 6.5× One-Shot) เหลือ `+25% Crit` + ฮีลทีม

---

### 2.6 Leviathans (`fish` / `flord`)
*ฐานจริง `core.js`: `flord` Mid **56,000 HP / 5,600 Dmg**, Late **72,000 HP / 7,200 Dmg**; `Soak` Mid **1,160**/ชั้น, Late **1,520**/ชั้น; `Flood` Mid **5,800**, Late **7,600**.*

#### F1. `Maelstrom Tempest` (`f_maelstrom`) — Blend: Gemini `Maelstrom Tempest` + Claude `Tidebreaker`
- **Fantasy:** จ้าวมหาพายุผู้ซัดกระแสน้ำระยะไกลสะสม `Soak` จนป้อมและกองทัพศัตรูจมใต้คลื่นน้ำท่วม
- **Role:** Weather Siege / Flood Caster (`M`)
- **Passive (R8):** `Primordial Rain` อยู่นานขึ้นจาก 3 → **4 เทิร์น**; `flord` เปลี่ยนอาวุธเป็นกระแสน้ำระยะ **3 ช่อง** (`fx: 'arcane'`) ที่แปะ `Soak +1` ชั้นใส่เป้าหมาย (หากฝนยังไม่ตก เรียกฝนสั้น 2 เทิร์น; ตี Tower แปะ Soak ได้ด้วย)
- **Ult (`Primordial Rain: Storm Surge`):** ศัตรูในระยะ **4 ช่อง** จาก `flord` (หรือยืนบน `SEA`) ได้ `Soak +2` ชั้น (ตัวอื่นทั้งแมพ +1); ฝนยังแปะ `Soak` ใส่ **Tower** ในระยะ 4 ช่องด้วย (ไม่โดน cut 70%; ครบ 3 ชั้น Flood ใส่ Tower **5,800** Mid / **7,600** Late + ปิดการยิง 1 รอบ `b.jam = 1`; **ไม่แปะ Soak ใส่ `Nexus`**)
- **Capstone (R16):** ระเบิด `Flooded` เปลี่ยนเป็น **True Damage** (`7,600`, ทะลุโล่และ Dodge ของ Fairy) และซัดคลื่นลูกหลงใส่สิ่งก่อสร้าง (รวม Nexus) ที่ติดกับเหยื่อที่ Flood (`dist === 1`) อีก **3,600**; Tower ที่ติด Soak รับดาเมจทุกแหล่ง **+20%** (**ยังคงกฎ `dry` 1 รอบ**!)
- **Counterplay:** ห้ามนำตัวติด `Soak 2` ไปยืนชิด `Nexus` (บริเวณ Fountain), ใช้จังหวะ `dry` 1 รอบเข้าสวน, เบิร์สต์ `flord` ที่ไม่มีโบนัสเกราะ
- **ทำไมชนะทางเลือกอื่น:** ได้เกมเพลย์พายุระยะ 3 สุดยอดของ Gemini ผสมความสามารถตีป้อมของ Claude โดย**ไม่ลบ `dry`** (ที่ทำให้ Gemini สแปม `Cursed Die` เบิ้ล Flood 19,200 True Dmg ในเทิร์นเดียว) และไม่ soak Nexus ทั้งแมพเหมือน Claude

#### F2. `Pelagic Hunter` (`f_pelagic`) — Blend: Claude `Abyssal Hunter` + Gemini `Pelagic Leviathan`
- **Fantasy:** ฉลามยักษ์แห่งห้วงลึกที่ซัดคลื่นเหวี่ยงเหยื่อตกทะเลเลือดแล้วพุ่งฉีกเหยื่อที่ชุ่มน้ำ
- **Role:** Mobile Predator / Assassin (`S/M`)
- **Passive (R8):** `Riptide` ของ `flord` และ `Megalodon` เพิ่มจาก +1 → **+2 ช่อง**; `flord` ตีแรงขึ้น **+12% ต่อชั้น Soak** บนเป้าหมาย (สูงสุด **+36%**: Mid 5,600→**7,616**, Late 7,200→**9,792**)
- **Ult (`Primordial Rain: Rising Ocean`):** เรียกฝนตามเดิม (เป้าที่คลิกได้ `Soak +2`) + ซัดคลื่นรอบ `flord` ระยะ **2 ช่อง** ทำ **4,000 × tier** (Mid **5,800**, Late **7,600**) และ**ผลักศัตรูติดตัวออก 1 ช่อง** (หากตก `SEA` โดน `splash()` เผาอีก 1,200 ทะลุเกราะ); `flord` **ยังโจมตีปกติได้ในเทิร์นนั้น** (ไม่กิน `u.at`)
- **Capstone (R16):** `flord` ตีเป้าหมายที่ HP `<50%` แรงขึ้น **+40%** (**บวกแบบ additive** กับโบนัส Soak = สูงสุด `+76%` คือ Late **12,672** แทนการคูณ `×2` ที่ระเบิด One-Shot); เมื่อ `flord`/`Megalodon` ฆ่าศัตรูหรือทริกเกอร์ Flood ฮีล `flord` **3,200** (เพดาน **4,800/รอบ**)
- **Counterplay:** ระวังอย่ายืนหันหลังให้ `SEA`, เลี้ยงเลือด `>50%`, ใช้ Stun หยุดจังหวะพุ่ง
- **ทำไมชนะทางเลือกอื่น:** เอาคลื่นผลักตก `SEA` สุดเท่ของ Gemini ผสมสเกล Soak ที่ปลอดภัยของ Claude และตัด `Frenzy ×2` บนตัว Lord (ทั้งของ Claude และ Gemini) เพื่อกันคอมโบ 72,000+ One-Shot กับ `u.x2`

#### F3. `Tide Oracle` (`f_oracle`) — Blend: Claude `Tide Oracle` + Gemini `Trench Warden`
- **Fantasy:** ผู้ทำนายคลื่นที่ใช้มรสุมและ `Fossil Reef` ถ่วงฝีเท้าศัตรูแล้วกระชากจมใต้กระแสน้ำวน
- **Role:** Zone & Slow Control (`M`)
- **Passive (R8):** ระหว่างฝนตก พันธมิตรในระยะ 3 ช่องจาก `flord` ฮีล **1,200/เทิร์น** และเดิน **+1 ช่อง**; `Fossil Reef` (`b_reef`, คง `max: 1`) คลื่นแรงขึ้นจาก 1,600 → **2,400** (Mid) / **3,200** (Late) และแปะ `Soak +1` ชั้นเมื่อฝนตกอยู่
- **Ult (`Primordial Rain: Monsoon`):** ฝนอยู่นาน **4 เทิร์น**, ดาเมจ Soak ลดลง 25% (Mid **870**, Late **1,140**/ชั้น) แต่ศัตรูที่ติด Soak เดินช้าลง **-1 ช่องต่อชั้น** (ต่ำสุด 1 ช่อง) และสั่ง `Fossil Reef` ซัดคลื่นฟรี 1 ครั้งทันที
- **Capstone (R16):** **Undertow** — เมื่อศัตรูระเบิด `Flooded` จะติด **Stun จริง 1 เทิร์น** และถูกดึงเข้าหา `flord` 1 ช่อง; `Dunkleosteus` (`f_tank`) ได้ Armor **+400** (รวม **800**) และฟื้น **2,000** ต้นเทิร์นขณะฝนตก
- **Counterplay:** ยิงไกลพัง `Fossil Reef` จากนอกระยะ 4 ช่อง, ใช้ `Cursed Die` ชดเชยการโดน slow, `Tectonic Titan` กัน Stun
- **ทำไมชนะทางเลือกอื่น:** ชนะ `Trench Warden` ของ Gemini ที่มีทั้งลด `Curse` 35% + โล่ Nexus 6,400 + RNG Stun 50%/35% และต่อยอด `Tide Oracle` ของ Claude ให้ใช้งาน `Fossil Reef` ได้คุ้มค่า

---

### 2.7 Fairies (`fairy` / `ylord`)
*ฐานจริง `core.js`: `ylord` Mid **56,000 HP / 5,600 Dmg**, Late **72,000 HP / 7,200 Dmg**; `Fae Flight` `u.wing = 3` (แทงก์ป้อมไม่ได้); `Treant` Mid **34,800 HP**, Late **45,240 HP**.*

#### Y1. `Briar Sovereign` (`y_briar`) — Blend: Claude `Briar Warden` + Gemini `Elderwood Sovereign`
- **Fantasy:** ราชินีหนามที่ยอมสละปีกเพื่อหยั่งรากแทงก์ป้อมกลางสมรภูมิ นำกองทัพ `Treant` บุกทลายฐานศัตรู
- **Role:** Rooted Siege Tank / Treant Commander (`M`)
- **Passive (R8):** `ylord` HP **+15%** (Mid **64,400**, Late **82,800**), ฟื้น **2,000** ต้นเทิร์น; `Treant` (`y_tank`) ได้ Armor **+400** และเดิน **+1 ช่อง**
- **Ult (`Fae Flight: Briar Fortress`):** **ไม่บิน** — `ylord` หยั่งรากอยู่กับที่ **2 เทิร์น** (เดินไม่ได้, **นับเป็นตัว Tank ป้อมได้!**): รับดาเมจทุกชนิดลดลง **45%** (Tower Mid 2,700→**1,485**, Late 3,600→**1,980**; Nexus Mid 4,500→**2,475**, Late 6,000→**3,300**), หนามแทงศัตรูติดตัว **2,000 × tier** (Mid **2,900**, Late **3,800**) ต้นเทิร์น, และฮีลพันธมิตรในระยะ 3 ช่อง **3,200** (Mid) / **4,400** (Late)
- **Capstone (R16):** ระหว่างหยั่งราก `Tower` ศัตรูในระยะ 3 ช่องยิงเบาลง **25%**; `Treant` ตีสิ่งก่อสร้างแรงขึ้น **+40%** (Late 4,320→**6,048**); `Moon Well` (`b_well`) ขยายรัศมีฮีลนักรบจาก 3 → **6 ช่อง**
- **Counterplay:** `Damnation` / `Kingsfall %` ใส่เป้านิ่งเลือดสูง 82,800, เดินหนีออกจากระยะหนาม 2 เทิร์น, `Devour` กิน `Treant`
- **ทำไมชนะทางเลือกอื่น:** แก้ปัญหาใหญ่ที่สุดของ Fairy (ไม่มีตัวแทงก์ป้อม) ด้วยไอเดียหยั่งรากสุดอัจฉริยะของ Claude (ลดเวลาจาก 3→2 เทิร์นไม่ให้ติดแหง็กนาน) ผสมบัฟ `Treant`/`Moon Well` ของ Gemini โดยไม่ต้องเสก `Treant` ฟรี 45,240 HP ที่พังเศรษฐกิจเกม

#### Y2. `Starlight Valkyrie` (`y_valkyrie`) — Refined Gemini `Starlight Valkyrie` (+ Claude `Eclipse` nod)
- **Fantasy:** วาลคีรีแสงจันทร์ที่เปลี่ยนปีกอมตะจากท่ายื้อให้เป็นโหมดสไนเปอร์กลางเวหาสอยแนวหลังศัตรู
- **Role:** Aerial Sniper / Carry (`M`)
- **Passive (R8):** `ylord` เปลี่ยนอาวุธเป็นธนูแสงจันทร์ระยะ **3 ช่อง** (`fx: 'arrow'`), ได้ Dodge **15%** ตอนอยู่บนพื้น (ไม่หลบ True Dmg/doom); ขณะติด `Fae Flight` (`u.wing > 0`): เดิน **+2 ช่อง**, ระยะยิงเพิ่มเป็น **5 ช่อง**, และดาเมจเพิ่ม **+25%** (Mid **7,000**, Late **9,000**; ยิงสิ่งก่อสร้างนอกระยะยังติด `-70%` ตามปกติ)
- **Ult (`Fae Flight: Radiant Tempest`):** บิน **2 เทิร์น** (ลดจาก 3 เทิร์นแลกพลังรุก), สาดขนนกใส่ศัตรูใกล้สุดสูงสุด **3 ตัว** ในระยะ 4 ช่อง ตัวละ **2,800 × tier** (Mid **4,060**, Late **5,320**, ไม่โดนสิ่งก่อสร้าง) และ**ไม่กินสิทธิ์การเดิน/โจมตีปกติ**ในเทิร์นนั้น
- **Capstone (R16):** `ylord` และ `Pixie Archer` (`y_carry`) ได้ Crit **+15%** (`ylord` 35%, `Pixie Archer` 40%); การยิงครั้งแรกของ `ylord` หลังลงพื้น (`wing` หมด) ทะลุ Armor 100% และแรงขึ้น **+30%** (Late **9,360**, Crit **23,400**)
- **Counterplay:** ขณะ `ylord` บินอยู่เธอแทงก์/บังป้อมไม่ได้ → สวนกลับทุบ `Nexus` ของ Fairy โดยตรง, ใช้ `Abductor` / `Starblade` ดักเก็บหลังลงพื้น
- **ทำไมชนะทางเลือกอื่น:** ชนะ `Moonblade` ของ Claude (ที่บังคับ Fairy ตีระยะ 1 และมีการันตี 100% Crit) และคุมงบพลัง `Valkyrie` ของ Gemini ให้พอดี (ลดบินเหลือ 2 เทิร์น, ตัด `Skyfall Dive` 10,400 AoE ออก)

#### Y3. `Glade Queen` (`y_queen`) — Refined Claude `Glade Queen`
- **Fantasy:** ราชินีแห่งวงแหวนเห็ดผู้มอบปีกอมตะคุ้มครองแครี่หลักและพาทั้งกองทัพรอดพ้นการเบิร์สต์
- **Role:** Sanctuary Support / Evasion (`S`)
- **Passive (R8):** นักรบ Fairy ในระยะ **2 ช่อง** จาก `ylord` เพิ่มอัตรา Dodge จาก 25% → **32%** (ไม่มีสะท้อนดาเมจ); ต้นเทิร์น `ylord` ฮีลพันธมิตรในระยะ 2 ช่อง **1,400**
- **Ult (`Fae Flight: Sanctuary`):** ร่ายใส่พันธมิตรตัวใดก็ได้ในระยะ **3 ช่อง** (รวม `ylord`): มอบ `wing` (`Untouchable`) **2 เทิร์น** (หรือ **3 เทิร์น** ถ้าร่ายใส่ `ylord` เอง) และฮีลพันธมิตรในระยะ 2 ช่องจากเป้าหมาย **2,400 × tier** (Mid **3,480**, Late **4,560**); หน่วยที่ `wing > 0` แทงก์ป้อมไม่ได้ตามกฎ `aim()`
- **Capstone (R16):** **Fairy Ring** — ตอนร่าย `Sanctuary` พันธมิตรที่ยืนติดกับเป้าหมาย (`dist === 1`, สูงสุด **2 ตัว** ที่เลือดต่ำสุด) ได้ `wing = 1` (อมตะ 1 เทิร์น) และเดิน **+2 ช่อง** ในเทิร์นถัดไปด้วย
- **Counterplay:** เดินข้ามไปทุบ `Nexus`/ป้อมของ Fairy (ตัวอมตะแทงก์ไม่ได้และขวางดาเมจอาคารไม่ได้), ใช้ True Damage ทะลุ Dodge 32%
- **ทำไมชนะทางเลือกอื่น:** ชนะ `Glamour Trickster` ของ Gemini ขาดลอยเพราะไม่มี RNG Dodge สะท้อน True Damage 2,800, ไม่โกงเต๋า 1–2, ไม่มีตาบอด 50% และไม่มีโล่ลดดาเมจ `Nexus`; อีกทั้งปัญหา `wing` กัน Curse ที่ Claude กังวลถูกแก้ใน `core.js` เรียบร้อยแล้ว

---

### ตารางสรุป 21 คลาสหลัง Merge

| ID | Class Name | Race | Role | แหล่งที่มา | Complexity |
| :--- | :--- | :--- | :--- | :--- | :---: |
| `h_ironclad` | `Ironclad Marshal` | Humans | Siege Tank | Blend (Claude + Gemini) | `S` |
| `h_banneret` | `Banneret Marshal` | Humans | Warband Cmdr | Gemini (Refined) | `M` |
| `h_inquisitor` | `Dragonfire Inquisitor` | Humans | Burst / Dragon | Gemini (Refined) | `M` |
| `d_abyssal` | `Abyssal Overlord` | Demons | Fortress Tank | Blend (Gemini + Claude) | `S` |
| `d_reaper` | `Soul Reaper` | Demons | Execution Carry | Claude (Refined) | `S/M` |
| `d_plague` | `Plague Sovereign` | Demons | DoT / Anti-Heal | Gemini (Refined) | `M` |
| `a_zenith` | `Zenith Starbreaker` | Aliens | Orbital Siege | Blend (Claude + Gemini) | `M` |
| `a_abduct` | `Abductor` | Aliens | Pick Assassin | Claude (Refined) | `M` |
| `a_hive` | `Hive Overmind` | Aliens | Swarm Sustain | Blend (Claude + Gemini) | `M` |
| `m_conduit` | `Starforge Conduit` | Mages | Energy Siege | Blend (Gemini + Claude) | `S/M` |
| `m_blink` | `Starblade` | Mages | Blink Assassin | Claude (Refined) | `S/M` |
| `m_archon` | `Runebound Archon` | Mages | Shield / Wisp | Gemini (Refined) | `M` |
| `z_titan` | `Tectonic Titan` | Dinosaurs | Stone Siege | Blend (Gemini + Claude) | `S` |
| `z_apex` | `Apex Predator` | Dinosaurs | Leap Assassin | Blend (Claude + Gemini) | `M` |
| `z_pack` | `Alpha Packleader` | Dinosaurs | Pack Blitz | Gemini (Refined) | `M` |
| `f_maelstrom` | `Maelstrom Tempest` | Leviathans | Weather Siege | Blend (Gemini + Claude) | `M` |
| `f_pelagic` | `Pelagic Hunter` | Leviathans | Mobile Predator | Blend (Claude + Gemini) | `S/M` |
| `f_oracle` | `Tide Oracle` | Leviathans | Zone / Slow | Blend (Claude + Gemini) | `M` |
| `y_briar` | `Briar Sovereign` | Fairies | Rooted Siege | Blend (Claude + Gemini) | `M` |
| `y_valkyrie` | `Starlight Valkyrie` | Fairies | Aerial Sniper | Gemini (Refined) | `M` |
| `y_queen` | `Glade Queen` | Fairies | Sanctuary Sup | Claude (Refined) | `S` |

*(ไม่มีคลาสระดับ `L` เลยแม้แต่คลาสเดียว — ทุกสายอยู่ที่ `S` หรือ `M`)*

---

## 3. ข้อเสนอ Trigger & Flow ที่แนะนำเพียงแบบเดียว

### 3.1 จังหวะที่แนะนำ: **Pick ที่ Round 8 (`PHASE_AT[0]`) → Auto Capstone ที่ Round 16 (`PHASE_AT[1]`)**

| ทางเลือก | ทำไมเลือก / ไม่เลือก |
| :--- | :--- |
| **เลือกที่ R8 + Auto Capstone ที่ R16 (แนะนำ)** | สอดคล้องกับ `PHASE_AT = [8, 16]` และจังหวะ `WAKE = 6` (`Seraphine`): ผู้เล่นผ่านช่วงต้น 7 รอบแล้ว เห็นว่าใครคุมกลาง ใครได้ `Seraphine` ใครสร้างป้อม 2 อันหรืออาคารเอกลักษณ์ จึงเลือกสายแก้ทางได้อย่างมีข้อมูล และยังมีเวลา 8 รอบใน Mid + 10+ รอบใน Late (เพราะ `CURSE = 20` กัด Nexus แค่ 6%/รอบ) ให้เล่นทั้ง Ult variant และ Capstone เต็มที่ โดยไม่ต้องเปิด Popup ซ้ำให้ขัดจังหวะตอน R16 |
| **เลือกที่ R16 เท่านั้น (ไม่แนะนำ)** | ช้าเกินไป — ช่วง Mid (R8–15) ซึ่งเป็นครึ่งหนึ่งของเกมจะไม่มีความหลากหลาย อาคารเอกลักษณ์และป้อมถูกสร้างครบไปแล้วตั้งแต่ R4–10 ทำให้เปลี่ยนแผนสร้างกองทัพไม่ทัน และหลายเกมตัดสินผลแพ้ชนะกันตั้งแต่ R15–18 |
| **เลือกที่ R1 / ปลดตาม Kill-Gold (ไม่แนะนำ)** | R1 คือเดาสุ่ม (Blind Pick); ส่วนปลดตาม Kill/Gold ทำลายระบบ catch-up `income()` (`STEP = 40`) อย่างสิ้นเชิง |

### 3.2 ลำดับการทำงานและ UX Flow (Hot-seat & Timer Friendly)
1. **ต้นเทิร์นของแต่ละผู้เล่นใน Round 8 (ก่อน `roll()`):**
   - บล็อก `roll()` เมื่อ `needAsc(G.turn)` เป็น `true` (`G.round >= PHASE_AT[0] && p.alive && !p.cls`)
   - **เปิดเผยทันที (Open Pick) ไม่ซ่อนถึง R9:** แก้ความขัดแย้งของ Claude ที่พาสซีฟ/ระยะยิงทำงานตั้งแต่ R8 ทำให้ซ่อนจริงไม่ได้ และรองรับการเล่น Hot-seat บนจอเดียว
   - **Ascension Grace Time `20` วินาที** หยุด `#clock` ชั่วคราวตอนเปิด `<dialog id="asc" class="fr">` ครั้งแรก (จำเป็นสำหรับโหมด 30 วินาที) พร้อมปุ่ม **`Peek Battlefield`** ย่อหน้าต่างชั่วคราวให้เลื่อนดูแผนที่ได้
   - การ์ดแต่ละใบแสดง 3 ช่องสั้นๆ (Mid Passive / Ult Evolution / R16 Capstone) + ป้าย **`(*rec)`** บนสายที่ `botPickCls(me)` แนะนำ (หากหมดเวลา ระบบเลือกสายนี้ให้อัตโนมัติ)
2. **หลังเลือก:** `ultOf(u)` คืนชื่อ/คำอธิบาย ult ใหม่โดยอัตโนมัติ, แสดงชื่อคลาสสีทองในแผง `#pls` มุมซ้ายบน, และเปลี่ยนเป็น `★ Class Name` เมื่อปลด Capstone ใน R16 พร้อมแบนเนอร์ `ev('big', ...)` โดยไม่เปิด Popup

### 3.3 เหตุผลด้านความเสี่ยง Snowball
- **ไม่ผูกกับ Kill/Gold/Seraphine:** ผู้เล่นที่ตามหลัง (ได้เงิน catch-up สูงสุดใน `income()`) ได้เลือกสายพร้อมคนนำในรอบ 8 เท่าเทียมกัน — และสามารถเลือกสาย **Counter-Pick** (เช่น `Briar Sovereign`, `Glade Queen`, `Abyssal Overlord`, `Tide Oracle`) เพื่อรับมือคนที่เพิ่งฆ่า `Seraphine` (`u.x2`) ในรอบ 6–7 ได้ทันที
- **ความได้เปรียบลำดับที่นั่ง (Seat 3 เห็น Seat 0–2 ก่อนใน R8):** ใน `core.js` ที่นั่งต้น (Seat 0–1) ได้เปรียบเชิงจังหวะตลอด R1–7 อยู่แล้ว (ถึงกลางก่อน ตี `Seraphine` ก่อน ได้ใช้สเกล Mid ก่อน) การให้ที่นั่งหลังเห็นสายก่อนใน R8 จึงทำหน้าที่เป็น **ตัวถ่วงดุลธรรมชาติ** แทนที่จะเพิ่ม Snowball
- **ตัดกลไก Snowball ถาวรไร้เพดาน:** ไม่มีสายใดได้ทองเพิ่มต่อ Kill หรือได้ Max HP ถาวรไม่จำกัด (Soul Reaper คุมเพดานที่ 4 Souls และเพิ่มเฉพาะ Dmg/Crit)

### 3.4 การรองรับ Bot (`botStep()` ใน `core.js`)
1. **การเลือกสาย (1 บรรทัดต้น `botStep()`):**
   - ก่อน `if (!G.roll) return roll();` เพิ่ม `if (needAsc(me)) return ascend(me, botPickCls(me));`
   - `botPickCls(me)` ใช้สัญญาณจริงบนกระดาน (ผสมแนวคิด Claude + Gemini): จำนวนป้อมศัตรู `foes.filter(DEF).length`, มีอาคารเอกลักษณ์หรือ Energy พร้อม (`b_dragon`/`b_spire`/`b_den`), ขนาดกองทัพ `army(me).length`, เผ่าศัตรู (เช่นเจอ `fairy`/`beast` ให้คะแนน `d_plague` สูง, เจอ `dino` ลดคะแนน `a_hive`), บวก jitter `±0.6` ให้บอทเลือกหลากหลายในการ sim
2. **จุดบอดสำคัญใน `botStep()` ปัจจุบัน (`core.js` บรรทัด 499–520) ที่ต้องแก้ร่วมกัน:**
   - ปัจจุบันหลังรอบ 6 (`!hold`) หากไม่มีศัตรูบุกฐานในระยะ 5 ช่อง (`!raid.length`) บอทจะสั่ง Lord เดินวนรักษาระยะห่าง `Math.abs(dn - 2) * .7` อยู่แถวฐานตัวเอง ทำให้บอทสาย Siege Tank (`h_ironclad`, `d_abyssal`, `z_titan`, `y_briar`) **ไม่ยอมเดินนำเข้าแทงก์ป้อม**!
   - **ทางแก้:** เพิ่ม 3 role flags เบาๆ ใน `botStep()`:
     - `siegeLord`: เมื่อ `army(me).length >= 4 && l.hp > l.mx * 0.5` ให้ `tank = true` และตั้ง `goal` เป็นป้อม/Nexus ศัตรูใกล้สุด
     - `rangedLord` (`h_inquisitor`, `a_zenith`, `m_blink`, `f_maelstrom`, `y_valkyrie`): ใช้ `rng` ใหม่จาก `weapons(l)` และรักษาระยะ `dn >= 2`
     - `supportLord` (`h_banneret`, `a_hive`, `m_archon`, `z_pack`, `f_oracle`, `y_queen`): เพิ่มคะแนน `+0.6 * nearbyAllies` เหมือนยูนิต Support
   - ทุก Ult variant ที่มีเป้าใหม่ (`a_zenith`, `a_abduct`, `d_abyssal`, `m_blink`, `z_apex`, `y_queen`) ต้องมีบรรทัดเลือกเป้า 1–2 บรรทัดในบล็อก `ultReady(l)` มิฉะนั้นบอทจะใช้ `S1[0]` สุ่มมั่วจนทำผล sim เพี้ยน

---

## 4. ความเสี่ยงด้านสมดุลพร้อมตัวเลขจริงจาก `core.js`

| # | ความเสี่ยง | ตัวเลขตรวจสอบจริงจาก `core.js` | แนวทางป้องกัน / คุมเพดาน |
| :---: | :--- | :--- | :--- |
| **1** | **ตัวคูณระเบิดเมื่อซ้อน `Seraphine` (`u.x2`) + `CRIT` (`2.5×`)** | `dlord` Late พื้นฐาน = `7,600`. แค่ `u.x2` + `might` (`1.3×`) + `CRIT` (`2.5×`) ก็ตี **`49,400`** (สูงสุดที่ roll `1.15` = **`56,810`**) แล้ว! ในเอกสาร Gemini: `Crimson Executioner` (`×2 <50%`) โดน `7,600 × 2 × 2 × 2.5` = **`76,000`** (One-Shot `dlord`/`zlord` เต็มเลือด!). แม้ในฉบับ Merge นี้: `Soul Reaper` 4 Souls (`+24%`) + `u.x2` + Crit = **`47,120`**; `Starblade` + `u.x2` คอมโบ Blink (`16,240×2 = 32,480`) + ยิงซ้ำ (`6,480×2×1.25 = 16,200`) = **`48,680`** (และถ้าซ้ำติด Crit = **`72,980`** ตายทั้ง `Lord` 72k!) | เปลี่ยน `power(u)` และโบนัสคลาสเป็น **additive** (`1 + (u.x2 ? 1 : 0) + (might ? 0.3 : 0) + clsBonus`) หรือใส่เพดานใน `hurt()` ให้ดาเมจจากการโจมตี/อัลติเดี่ยวใส่ `Lord` ไม่เกิน **45% Max HP** (`32,400` บน 72k Lord) และไม่ให้ `u.x2` คูณโบนัสตีอาคารของ Ascendancy |
| **2** | **`u.x2` ซ้อนกับ Ult เจาะกฎ `-70%` (`UNTANKED = 0.3`) ละลายป้อม/Nexus** | ใน `core.js` `Kingsfall` และ `Orbital Ray` คูณ `u.x2`! ดังนั้น `Ironclad Marshal` (`Ram Line`) ที่ถือ `u.x2` ใน Late ยิงใส่ Archer Tower 24,000 = **`36,480`** (พังป้อมเต็มเลือดใน 1 คลิกจากระยะ 6 ช่อง!) และยิงใส่ `Nexus` 48,000 (แม้ติดเพดาน 50%) = **`25,080`** (หายเกินครึ่งหลอดก่อนเข้า Last Stand ที่ 19,200; หลัง Last Stand `×0.6` ยังโดน **`15,048`**!). ส่วน `Zenith Starbreaker` (`Focused Lance` + 20e) + `u.x2` ใส่ Nexus 50% = **`14,880`** จากอีกฟากแผนที่ | **กฎเหล็กในโค้ด:** `u.x2` (Seraphine) ไม่คูณดาเมจ Ult ที่ทำใส่ `DEF(v)` (`Tower`/`Nexus`) — หรือจำกัดดาเมจ Ult 1 ครั้งใส่ `Nexus` ไม่เกิน **25% Max HP (`12,000`)** ก่อนคิด Last Stand |
| **3** | **ความโหดของป้อม + Nexus Late Game vs สาย Siege Tank** | `TIER.all.tw` ล่าสุดคือ `[1, 1.5, 2.0]`! ป้อมยิง `1,800 / 2,700 / 3,600` (`Last Stand` `7,200`), `Nexus` ยิง `3,000 / 4,500 / 6,000` (`Last Stand` `12,000`). ฐานที่มี **Nexus + 2 Towers** ใน Late ยิง 1 ชุด = **`13,200`** True Damage; ถ้า Lord เดินเข้าแล้วโดนทั้ง `tripwire` + ต้นเทิร์นเจ้าของ = **`26,400`** (**36.7%** ของ 72k Lord; หรือสูงสุด **`52,800`** ถ้าติด Last Stand ทั้ง 3 หลัง!). เทียบหลังลดดาเมจ: `Ironclad Marshal` (-25%, 82,800 HP) รับ `19,800` (**23.9% HP**), `Briar Sovereign` (Root -45%, 82,800 HP) รับ `14,520` (**17.5% HP**) | ตัวเลข `Ironclad` (-25%) และ `Briar` (-45% แต่เดินไม่ได้) อยู่ในจุดสมดุลพอดี — ทนพอเปิดทางให้ทีมตีโดยไม่โดน cut 70% แต่ยังตายได้ถ้าเดินเดี่ยวเข้าดง `Last Stand` 3 หลัง |
| **4** | **ช่องโหว่ `v.sh` บน `b_core` บล็อก `CURSE = 20` 100%** | `CURSE = 20` ทำดาเมจ `48,000 × 0.06 = 2,880`/รอบ โดยไม่ส่ง `tru = 1` และ `hurt()` บรรทัด 310 หัก `v.sh` โดยไม่เช็ค `lbl !== 'Curse'`. หากใช้คลาสของ Gemini (`Runebound Archon` กางโล่ `4,800` ให้ Nexus หรือ `Trench Warden` กาง `6,400` + ลด Curse 35%) จะทำให้ Nexus **ไม่เสียเลือดจาก Curse เลยแม้แต่หน่วยเดียว** ยื้อเกมไม่รู้จบ | **ต้องแก้ `core.js` บรรทัด 310 เป็น:** `if (!tru && v.sh && crit !== 'doom' && lbl !== 'Curse')` ก่อน ship และห้ามทุกคลาสกางโล่/ฮีล/ลด Curse บน `b_core` |
| **5** | **การซ้อนทับกับ `TIER.k` ที่จูนมาแล้ว (`mlord` / `dlord` / `zlord`)** | ใน `core.js` ปัจจุบัน `dlord` และ `zlord` มี HP `60k/76k` อยู่แล้ว (สูงกว่า Lord อื่น `+4,000`) และ `zlord` มี `ult ×2.1` (Devour ใส่ Lord `12,600`) ขณะที่ `mlord` ถูกเนิร์ฟ `ult ×1.45` (`9,200 / 11,600`). ถ้าให้ Demon/Dino ได้ `%HP` เพิ่มอีก หรือให้ Mage ได้ความถี่ Ult ง่ายขึ้น (ทุก 5 แต้มแบบ Gemini) จะทำลายสมดุลที่จูนมาจาก 350 sims ทันที | ใช้ `tierU(u, ...)` ของ `core.js` เป็นฐานคำนวณทุกสาย (ไม่ hardcode เลขแบบ Gemini) และห้ามเพิ่ม `%HP` ให้ `dlord`/`zlord` หรือเพิ่มความถี่ Ult ให้ `mlord` |
| **6** | **เศรษฐกิจ `Cursed Die` (`60g`, `3`/เทิร์น, `15`/เกม) × ความถี่ Ult** | ทอย 1 ลูกได้ 6 แค่ 16.7% แต่จ่ายแค่ `120g` ซื้อ `Cursed Die` 2 ลูก (ทอย 3 ลูก ค่าเฉลี่ย `10.5` → เฉลี่ย `1.33` Ult/เทิร์น!). ใน Mid–Late เงินเหลือเฟือ สายที่ Ult เปลี่ยนเกมแรง (`Starbreaker` 16,080 ทั่วแมพ, `Abyssal` ใบ้ป้อมทุกเทิร์น, `Maelstrom` ซัด Soak +2) สามารถยิง Ult 2 ครั้งติดกันในเทิร์นเดียวได้ | ห้ามมีคลาสใดลดเกณฑ์แต้ม Ult จาก 6 หรือให้โบนัสพิเศษตอนกด `reroll()` (`Cursed Die`); และคงสถานะ `dry` 1 รอบของ `Primordial Rain` ไว้เสมอ |
| **7** | **Fairy `Fae Grace` หลบ DoT พิษ/ฝน (`hurt()` บรรทัด 307)** | `begin()` บรรทัด 242–243 เรียก `hurt()` สำหรับ `soak` และ `psn` โดยไม่ส่ง `tru = 1` ทำให้นักรบ Fairy (`Glade Queen` Dodge **32%**) หลบดาเมจพิษของ `Plague Sovereign` และฝนของ `Maelstrom Tempest` ได้ 1 ใน 3 ครั้ง ซึ่งขัดความรู้สึกและทำลายการแก้ทาง | ตรวจจงใจหรือแก้ `begin()` ให้ `psn` และ `soak` ส่ง `lbl: 'Poison'` / `'Soak'` (หรือเช็ค `by` / ไม่ให้ Dodge DoT) ก่อนเปิดสาย `d_plague` และ `f_maelstrom` |

---

## 5. Self-Critique และเวอร์ชันที่เรียบง่ายที่สุดที่ควร Ship ก่อน (3-Class PoC)

### 5.1 อะไรใน Merged Design นี้น่าจะ "ผิด" หรือเสี่ยงที่สุด?

1. **21 คลาส (63 กลไกย่อย) ยังเยอะเกินไปสำหรับเกมกระดาน 30 วินาที:** แม้เราตัดกฎต่อคลาสจาก 6–8 ข้อของ Gemini เหลือ 3 บรรทัดแล้ว แต่ในเกม 4 คนยังคงมีกฎพิเศษทำงานพร้อมกันถึง `12` ข้อบนกระดาน ผู้เล่นใหม่และผู้เล่นบนมือถือมีโอกาสสูงที่จะอ่านไม่ทันว่าศัตรูปลด Capstone อะไรใน R16 แล้วคำนวณช็อตพลาด
2. **ความเสี่ยงของ `u.x2` (`Seraphine`) ยังไม่หายขาดหากไม่แก้สูตร `core.js` เดิม:** ตามที่คำนวณในข้อ 4.1–4.2 ต่อให้คุมคลาสดีแค่ไหน ตัวคูณ `×2` ถาวรของ `Seraphine` ที่คูณทั้งการตีปกติและ Ult ยังทำให้ `Starblade` หรือ `Ironclad Marshal` ระเบิดเลขระดับ 36k–72k ได้ หากไม่แยก `u.x2` ออกจากโบนัสคลาส/ดาเมจป้อม ระบบ Ascendancy จะยิ่งขยายความเหลื่อมล้ำของศึกแย่ง `Seraphine` ในรอบ 6–7
3. **ผล Sim บอทชนบอทจะลำเอียงเข้าข้างสาย Passive/Tank:** ในการทดสอบอัตโนมัติ (แบบ 350 sims ที่ใช้จูน `TIER`) บอทเล่นสาย stat ตรงไปตรงมา (`Ironclad`, `Abyssal`, `Tectonic Titan`) เก่งกว่าสายคอมโบตำแหน่ง (`Abductor`, `Starblade`, `Pelagic Hunter`) เสมอ ถ้าจูนตัวเลขตาม winrate บอทอย่างเดียว สายคอมโบจะถูกบัฟจนโกงเกินไปในมือผู้เล่นมนุษย์
4. **ยังไม่รู้สัดส่วนเกมที่ไปถึง Round 16 จริงภายใต้ `CURSE = 20`:** แม้ `CURSE = 20` จะไม่รีบฆ่า Lord ในรอบ 22 แล้ว แต่ `Carry d ×2.0` และ `tw ×2.0` ใน Late อาจทำให้เกมจำนวนมากจบลงรอบ 14–18 ก่อนที่ R16 Capstone จะได้โชว์พลัง ควรเก็บสถิติความยาวเกมจาก sim ก่อนลงทุนทำ Capstone ครบ 21 สาย
5. **การกระจาย `if (cls === ...)` ใน `core.js` (524 บรรทัด):** `core.js` เขียนแบบกระชับมาก การแทรกเงื่อนไขเฉพาะสายเข้าไปใน 15 ฟังก์ชันจะทำให้โค้ดอ่านยากและเกิดบั๊กข้างเคียงง่าย ควรใช้ data properties บน `CLS` สำหรับค่าตัวเลข (`hp`, `arm`, `r`, `twIn`) และสร้าง helper กลางเพียง 3 ตัว (`lordMx`, `healU`, `clsOf`)
6. **ยังไม่ได้แก้จุดอ่อนพื้นฐานของสาย Support ที่ต้องเอา `Lord` ไปยืนใกล้แนวหน้า:** ใน Blood Isles `Lord ตาย = แพ้ทันที` ดังนั้นสายออร่าระยะ 2–3 ช่อง (`Banneret`, `Hive Overmind`, `Runebound Archon`, `Glade Queen`) ยังมีความเสี่ยงเชิงโครงสร้างที่บีบให้เอาเงื่อนไขแพ้ไปยืนล่อ `Star Gate` / `Devour`

---

### 5.2 เวอร์ชันที่เรียบง่ายที่สุดที่ควร Ship ก่อน: **3-Class PoC (Vertical Slice)**

ก่อนลงมือเขียนทั้ง 21 สาย ควรสร้างระบบฐาน (Infrastructure) + **3 คลาสจาก 3 เผ่า 3 บทบาท** ที่ทดสอบ Hook สำคัญของเกมได้ครบ 100% ด้วยโค้ดน้อยที่สุด (~140 บรรทัดใน `core.js` + ~60 บรรทัดใน `ui.js`):

| ลำดับ | คลาส PoC | เผ่า / บทบาท | Complexity | เหตุผลเชิงวิศวกรรมและดีไซน์ที่เลือกทำก่อน |
| :---: | :--- | :--- | :---: | :--- |
| **1** | **`Ironclad Marshal`** (`h_ironclad`) | Humans · Siege Tank | `S` | ทดสอบท่อ Ascendancy ทั้งหมด (`CLS`, `ascend()`, `lordMx()`, `G.v = 9`, dialog `#asc` + Grace Time + `Peek`, HUD `#pls`, `botPickCls()`) และ**ตอบคำถามสมดุลที่สำคัญที่สุดของ Patch 3.2:** การงัดกฎ `-70%` (`NOCUT` + เพดาน 50% Nexus) และการล้างโล่ `Last Stand` พังจังหวะเกมตีฐานหรือไม่ |
| **2** | **`Abyssal Overlord`** (`d_abyssal`) | Demons · Fortress Control | `S` | ทดสอบการ**ขยายเงื่อนไขเป้าใน `ultSpots()`** (ให้ `Damnation` คลิกใส่ป้อม/อาคารเอกลักษณ์/`Seraphine` ได้), ทดสอบสถานะปิดป้อม `b.jam` ใน `towers()`, ออร่า `weak()` แบบเคลื่อนที่, **ตรวจสอบแพตช์แก้บั๊ก `hurt()` บรรทัด 310 (`v.sh` vs `Curse`)**, และวัดสมดุลบน `dlord` ที่ถูกบัฟ `TIER.k.dlord` (60k/76k HP) อยู่แล้ว |
| **3** | **`Maelstrom Tempest`** (`f_maelstrom`) | Leviathans · Weather Caster | `M` | ทดสอบการ**แปลง `Lord` จากตีประชิดเป็นยิงไกล (`r: 1 → 3`, `fx: 'arcane'`)** ใน `weapons()`, การผูก status (`Soak`) เข้ากับการโจมตีปกติ, `ultGo()` ที่แยกผลตามระยะ 4 ช่อง + แปะ `Soak` ใส่ Tower, และ R16 True Damage `Flooded` + คลื่นชิ่งอาคารข้างเคียง |

### แผนการตรวจสอบ PoC และทางถอย (Validation & Fallback)
- **แพตช์บังคับพร้อม PoC:** (1) แก้ `core.js` บรรทัด 310 เพิ่ม `&& lbl !== 'Curse'` กันโล่บล็อก Curse, (2) เพิ่ม `healU()` และ `lordMx()`, (3) แยก `u.x2` (`Seraphine`) ไม่ให้คูณดาเมจ Ult ใส่ `DEF(v)`, (4) อัปเกรด `botStep()` 3 role-flags ให้บอทสาย Siege/Ranged เดินได้จริง
- **เกณฑ์ผ่านจากการ Sim (100 เกม 4-bot sims เทียบ Baseline):**
  1. Win rate ของทั้ง 3 เผ่าขยับจาก Baseline ไม่เกิน **`±6 percentage points`**
  2. ความยาวเกมเฉลี่ยไม่สั้นหรือยาวขึ้นเกิน **`±2 รอบ`**
  3. เก็บสถิติ **% ของเกมที่เดินไปถึง Round 16** — หากต่ำกว่า **55%** ให้ตัด R16 Capstone ทิ้งแล้วรวมพลังทั้งหมดไว้ที่ R8 ตัวเลือกเดียว (ลดความซับซ้อนลงทันที 33%)
- **ทางถอยถ้า 21 สายซับซ้อนเกินไปหลัง Playtest มนุษย์:** ถอยไปใช้ **"3 Universal Archetypes"** (ทุกเผ่าเลือกจาก 3 สายกลาง: `Siege Lord` / `Slayer Lord` / `Commander Lord` ที่ปรับแค่ 1 stat + 1 กฎ Ult ต่อสาย) ซึ่งใช้โครงสร้าง `CLS`, dialog `#asc`, และ `botPickCls()` ชุดเดิมจาก PoC ได้ทั้งหมดโดยไม่เสียงานเปล่า
