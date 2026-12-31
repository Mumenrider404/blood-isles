/* Thai text for Blood Isles. See lang.js for the format.
   Terms: Lord ลอร์ด, Nexus เน็กซัส, ultimate อัลติ, round รอบ, turn เทิร์น, tile ช่อง, warrior นักรบ,
   unit ยูนิต, warband กองทัพ, gold ทอง, food อาหาร, energy พลังงาน, roll ทอย, Seraphine เซราฟีน.
   KIND.role stays English (core.js checks it for 'Tank'); the shop line is translated by a regex below. */
(() => {
const ROLE = { Support: 'ซัพพอร์ต', Mid: 'มิด', Carry: 'แครี่', Tank: 'แทงก์', Jungle: 'ป่า' };
/* player names: defaults are translated, a typed name is kept as is */
const pn = s => { const m = /^(Player|Bot) (\d+)$/.exec(s); return m ? (m[1] === 'Bot' ? 'บอท ' : 'ผู้เล่น ') + m[2] : s === 'Seraphine' ? 'เซราฟีน' : s };
/* "Player 1's Longbowman" (the unit name is already Thai) */
const who = s => { const m = /^(.+)'s (.+)$/.exec(s); return m ? `${I18N.t(m[2])}ของ ${pn(m[1])}` : pn(s) };
const T = s => { const o = I18N.t(s); return o };
/* split a joined line, translate each piece, give up (undefined) if one piece is unknown */
const seg = (s, sep, f) => { const L = s.split(sep).map(f); return L.includes(undefined) ? undefined : L.join(sep) };
const one = (s, R) => { for (const [r, f] of R) { const m = s.match(r); if (m) return typeof f === 'function' ? f(...m) : s.replace(r, f) } if (!/[A-Za-z]/.test(s) || /^[^A-Za-z]*[\u0E00-\u0E7F]/.test(s) && !/[A-Za-z]{2}/.test(s)) return s; return undefined };
const UNIT = [
  [/^No attack$/, 'โจมตีไม่ได้'], [/^Damage ([\d,]+) at (\d+) tiles$/, 'ดาเมจ $1 ระยะ $2 ช่อง'], [/^Damage ([\d,]+)$/, 'ดาเมจ $1'],
  [/^Critical ([\d.]+)%$/, 'คริ $1%'], [/^Armor ([\d,]+)$/, 'เกราะ $1'], [/^Shield ([\d,]+)$/, 'โล่ $1'], [/^Poisoned$/, 'ติดพิษ'], [/^Stunned$/, 'มึนงง'],
  [/^Flying and untouchable for (\d+) more turns?$/, 'บินอยู่ ไร้ใครแตะต้อง อีก $1 เทิร์น'], [/^Soaked ×(\d+)$/, 'เปียกฝน ×$1'], [/^Angel blessed x2$/, 'พรเทวทูต x2'],
  [/^Carrying (.+)$/, (w, a) => 'กำลังพา ' + T(a)], [/^Life ([\d,]+)$/, 'พลังชีวิต $1'], [/^Built (\d+) of (\d+)$/, 'สร้างแล้ว $1/$2'], [/^Owned (\d+)$/, 'มีอยู่ $1'], [/^Kingsfall ×(\d+)$/, 'ราชันพิฆาต ×$1'], [/^Damned ×(\d+)$/, 'สแต็คปีศาจ ×$1'], [/^Primeval Age ×(\d+)$/, 'ยุคดึกดำบรรพ์ ×$1'], [/^For 3 turns (.+)'s units strike twice as hard and take half the damage$/, '3 เทิร์นนี้ ทุกตัวของ $1 ตีแรง 2 เท่าและโดนดาเมจครึ่งเดียว'], [/^(.+) called back the age of dinosaurs$/, '$1 เรียกยุคไดโนเสาร์กลับมา'], [/^Only (\d+) towers a game$/, 'ซื้อป้อมได้แค่ $1 ป้อมต่อเกม'], [/^(\d+) of (\d+) left to buy this game$/, 'ซื้อได้อีก $1/$2 ลูกในเกมนี้'],
  [/^Signature structure\. (.+)$/, (w, a) => { const b = seg(a, ', ', x => one(x, UNIT)); return b && 'สิ่งก่อสร้างประจำเผ่า · ' + b }],
  [/^(Support|Mid|Carry|Tank|Jungle)\. (.+)$/, (w, r, a) => { const b = seg(a, ', ', x => one(x, UNIT)); return b && ROLE[r] + ' · ' + b }],
];
const REACH = [
  [/^Walk (\d+) of (\d+) tiles left$/, 'เดินได้อีก $1/$2 ช่อง'], [/^Walk (\d+) tiles$/, 'เดิน $1 ช่อง'],
  [/^Walk (\d+)× the roll( \+1)?$/, 'เดิน $1× แต้มทอย$2'], [/^Walk the roll( \+1)?$/, 'เดินตามแต้มทอย$1'],
  [/^Range (\d+) tiles?$/, 'ระยะ $1 ช่อง'], [/^Range none$/, 'ไม่มีระยะ'], [/^Attacks (\d+) of (\d+)$/, 'โจมตี $1/$2'],
];
const TOP = [[/^Round (\d+)$/, 'รอบ $1'], [/^Rain (\d+)$/, 'ฝน $1'], [/^Total (\d+)$/, 'รวม $1'], [/^ULT (\d+)$/, 'อัลติ $1']];
const PRICE = [[/^(\d+) gold$/, '$1 ทอง'], [/^(\d+) food$/, '$1 อาหาร'], [/^(\d+) energy$/, '$1 พลังงาน'], [/^(\d+) energy and 400 life$/, '$1 พลังงาน และ 400 พลังชีวิต'], [/^(\d+) (gold|food) and 400 life$/, (w, n, k) => `${n} ${k === 'gold' ? 'ทอง' : 'อาหาร'} และ 400 พลังชีวิต`]];

I18N.pack = {
  title: 'Blood Isles เกาะโลหิต',
  data: {
    RACE: {
      human: { n: 'มนุษย์', one: 'มนุษย์', t: 'อัศวินแห่งอาณาจักรเก่า', pas: 'เส้นทางเสบียง', pt: 'อาหารเพิ่ม 10 ทุกเทิร์น' },
      demon: { n: 'ปีศาจ', one: 'ปีศาจ', t: 'โล่ พิษ และพลังดิบ', pas: 'พันธสัญญาเลือด', pt: 'ทุกการสังหารฮีลลอร์ด 1,200' },
      beast: { n: 'เอเลียน', one: 'เอเลียน', t: 'จิตประหลาดจากห้วงดารา', pas: 'งอกใหม่', pt: 'ทุกยูนิตฮีล 800 ตอนเริ่มเทิร์น' },
      mage: { n: 'จอมเวท', one: 'จอมเวท', t: 'เวทที่ยิงข้ามโถงได้', pas: 'ธารเวท', pt: 'พลังงานเพิ่ม 10 ทุกเทิร์น' },
      dino: { n: 'ไดโนเสาร์', one: 'ไดโนเสาร์', t: 'สัตว์ร้ายโบราณ หนังแกร่งดั่งหิน', pas: 'หนังหนา', pt: 'นักรบทุกตัวรับดาเมจน้อยลง 200 ต่อครั้ง' },
      fish: { n: 'เลวีอาธาน', one: 'เลวีอาธาน', t: 'สัตว์ทะเลบรรพกาล จากยุคไดโนเสาร์', pas: 'กระแสน้ำวน', pt: 'ทุกยูนิตเดินเพิ่ม 1 ช่อง และว่ายข้ามทะเลเลือดได้' },
      fairy: { n: 'แฟรี่', one: 'แฟรี่', t: 'ปีกว่องไวและเวทป่าโบราณ', pas: 'พรแฟรี่', pt: 'นักรบทุกตัวหลบการโจมตีได้ 25%' },
    },
    KIND: {
      lord: { n: 'ลอร์ด' },
      b_core: { n: 'เน็กซัส', t: 'ถ้าพัง คุณแพ้' },
      b_barr: { n: 'ค่ายทหาร', t: 'ลานฝึก ทหารใหม่จะโผล่ข้างค่าย' },
      b_wall_human: { n: 'กำแพงปราสาท', t: 'กำแพงหินแบบปราสาท ทำลาย 1 ชิ้นจึงตี Nexus ได้' }, b_wall_demon: { n: 'กำแพงนรก', t: 'เหล็กดำกับกระดูก ทำลาย 1 ชิ้นจึงตี Nexus ได้' },
      b_wall_beast: { n: 'กำแพงรัง', t: 'เรซินกับซี่โครง ทำลาย 1 ชิ้นจึงตี Nexus ได้' }, b_wall_mage: { n: 'กำแพงเวทมนตร์', t: 'หินรูนกับคริสตัล ทำลาย 1 ชิ้นจึงตี Nexus ได้' },
      b_wall_dino: { n: 'รั้วกระดูก', t: 'เสาไม้กับซี่โครงยักษ์ ทำลาย 1 ชิ้นจึงตี Nexus ได้' }, b_wall_fish: { n: 'กำแพงปะการัง', t: 'ปะการังกับเปลือกหอย ทำลาย 1 ชิ้นจึงตี Nexus ได้' },
      b_wall_fairy: { n: 'รั้วหนาม', t: 'พุ่มหนามกับเห็ด ทำลาย 1 ชิ้นจึงตี Nexus ได้' },
      b_farm: { n: 'ยุ้งฉาง', t: 'อาหารเพิ่ม 30 ทุกเทิร์น' },
      b_power: { n: 'เตาหลอมวิญญาณ', t: 'พลังงานเพิ่ม 15 ทุกเทิร์น' },
      b_dragon: { n: 'ป้อมมังกร', t: 'ทอยได้ 5 หรือ 6 มังกรจะพ่นไฟเป็นแนว 5 ช่อง 5,000 ใช้พลังงาน 20' },
      b_dark: { n: 'บัลลังก์รัตติกาล', t: 'ศัตรูใน 15 ช่องรอบๆ ทำดาเมจน้อยลง 30%' },
      b_den: { n: 'รังอสูร', t: 'ทอยได้เท่าไร ฟักสกิตเตอร์ลิงเท่านั้น มีได้สูงสุด 6 ตัว' },
      b_spire: { n: 'ยอดหอดารา', t: 'ถล่ม 3 ช่องที่ใดก็ได้บนแผนที่ 2,000 ใช้พลังงาน 20 และพัก 1 รอบ' },
      b_tw_h: { n: 'หอธนู', t: 'ทุกเทิร์นยิงศัตรูที่ใกล้ที่สุดในระยะ 5 ช่อง 1 นัด ยิง 3 นัดนักรบตัวไหนก็ตาย ลอร์ดเสีย 10% ซื้อได้ 2 ป้อมต่อเกม' },
      b_tw_d: { n: 'หอไฟนรก', t: 'ทุกเทิร์นยิงศัตรูที่ใกล้ที่สุดในระยะ 5 ช่อง 1 นัด ยิง 3 นัดนักรบตัวไหนก็ตาย ลอร์ดเสีย 10% ซื้อได้ 2 ป้อมต่อเกม' },
      b_tw_a: { n: 'ป้อมปืนพลาสมา', t: 'ทุกเทิร์นยิงศัตรูที่ใกล้ที่สุดในระยะ 5 ช่อง 1 นัด ยิง 3 นัดนักรบตัวไหนก็ตาย ลอร์ดเสีย 10% ซื้อได้ 2 ป้อมต่อเกม' },
      b_nest: { n: 'รังบรรพกาล', t: 'นักรบของคุณใน 4 ช่องรอบรัง ตีแรงขึ้น 30%' },
      b_reef: { n: 'แนวปะการังฟอสซิล', t: 'ตอนเริ่มเทิร์น คลื่นซัดศัตรูทุกตัวใน 4 ช่อง 1,600' },
      b_well: { n: 'บ่อจันทรา', t: 'ตอนเริ่มเทิร์น ลอร์ดฮีล 4,000 และนักรบใน 3 ช่องฮีล 1,600' },
      b_tw_z: { n: 'หอกระดูก', t: 'ทุกเทิร์นยิงศัตรูที่ใกล้ที่สุดในระยะ 5 ช่อง 1 นัด ยิง 3 นัดนักรบตัวไหนก็ตาย ลอร์ดเสีย 10% ซื้อได้ 2 ป้อมต่อเกม' },
      b_tw_f: { n: 'หอแอมโมไนต์', t: 'ทุกเทิร์นยิงศัตรูที่ใกล้ที่สุดในระยะ 5 ช่อง 1 นัด ยิง 3 นัดนักรบตัวไหนก็ตาย ลอร์ดเสีย 10% ซื้อได้ 2 ป้อมต่อเกม' },
      b_tw_y: { n: 'หอหนาม', t: 'ทุกเทิร์นยิงศัตรูที่ใกล้ที่สุดในระยะ 5 ช่อง 1 นัด ยิง 3 นัดนักรบตัวไหนก็ตาย ลอร์ดเสีย 10% ซื้อได้ 2 ป้อมต่อเกม' },
      b_tw_m: { n: 'หอเวทมนตร์', t: 'ทุกเทิร์นยิงศัตรูที่ใกล้ที่สุดในระยะ 5 ช่อง 1 นัด ยิง 3 นัดนักรบตัวไหนก็ตาย ลอร์ดเสีย 10% ซื้อได้ 2 ป้อมต่อเกม' },

      h_sup: { n: 'นักบวชสนาม', t: 'ฮีลพันธมิตรใน 2 ช่อง 2,400 ตอนเริ่มเทิร์น' },
      h_mid: { n: 'บาทหลวงสงคราม', t: 'พันธมิตรใน 2 ช่องทำดาเมจเพิ่ม 30%' },
      h_carry: { n: 'นักธนูยาว', t: 'ระยะไกลที่สุดในเกม 6 ช่อง' },
      h_tank: { n: 'อัศวินโล่', t: 'ยักษ์ในชุดเกราะ ทุกการโจมตีใส่เขาลดลง 400' },
      h_jung: { n: 'ม้าสอดแนม', t: 'เดิน 2 เท่าของแต้มทอย พาพันธมิตรได้ 1 ตัว ยกเว้นอัศวินโล่' },

      d_sup: { n: 'แม่มดพิทักษ์', t: 'พันธมิตรใน 2 ช่องได้โล่ 3,200 ตอนเริ่มเทิร์น' },
      d_mid: { n: 'อสูรพองพิษ', t: 'ตีแล้วติดพิษ 800 ต่อเทิร์น นาน 3 เทิร์น' },
      d_carry: { n: 'อสูรหอก', t: 'พุ่งหอกไกล 3 ช่อง' },
      d_tank: { n: 'ยักษ์ขุมนรก', t: 'เลือดมากที่สุดและตีหนักที่สุดในบรรดานักรบ ตีระยะประชิดเท่านั้น' },
      d_jung: { n: 'สุนัขนรก', t: 'วิ่ง 2 เท่าของแต้มทอย' },

      a_sup: { n: 'ราชินีสัญญาณ', t: 'พันธมิตรใน 3 ช่องตีไกลขึ้น 1 ช่อง' },
      a_mid: { n: 'จานบิน', t: 'บินข้ามทะเลเลือด ร่ายได้ไกล 3 ช่อง' },
      a_carry: { n: 'ทหารปืนเรย์', t: 'ยิงปืนเรย์ไกล 4 ช่อง' },
      a_tank: { n: 'ยักษ์กระดอง', t: 'ภูเขาแห่งพลังชีวิต แต่หมัดเบา' },
      a_jung: { n: 'สกิตเตอร์ลิง', t: 'วิ่ง 2 เท่าของแต้มทอย' },

      m_sup: { n: 'ปราชญ์สงคราม', t: 'ตีหนัก พันธมิตรข้างตัวฮีล 2,400 ทุกเทิร์น และตีไกลขึ้น 1 ช่อง' },
      m_mid: { n: 'อัครจอมเวท', t: 'ระเบิดเผาศัตรูทุกตัวที่อยู่ข้างเป้าด้วย' },
      m_carry: { n: 'ศิษย์เวท', t: 'ยิงลูกเวทคมกริบทีละลูก ไกล 3 ช่อง' },
      m_tank: { n: 'โกเลมรูน', t: 'กำแพงเดินได้' },
      m_jung: { n: 'วิสป์', t: 'โจมตีไม่ได้ ลอยได้ 3 ช่องเสมอ ใช้ล่อและขวางทาง' },

      z_sup: { n: 'ผู้เฝ้ารัง', t: 'พันธมิตรข้างตัวฮีล 2,400 ทุกเทิร์น และตีแรงขึ้น 30%' },
      z_mid: { n: 'เทอราโนดอน', t: 'บินข้ามทะเลเลือด เดิน 2 เท่าของแต้มทอย ตีไกล 2 ช่อง' },
      z_carry: { n: 'นักพ่นพิษ', t: 'พ่นพิษไกล 3 ช่อง พิษทำดาเมจ 800 ต่อเทิร์น นาน 3 เทิร์น' },
      z_tank: { n: 'แองคิโล', t: 'หางกระบองและหนังดั่งหิน ทุกการโจมตีใส่มันลดลง 800' },
      z_jung: { n: 'แรปเตอร์', t: 'วิ่ง 2 เท่าของแต้มทอย คริ 30%' },

      f_sup: { n: 'ผู้เฒ่าซีลาแคนท์', t: 'ฮีลพันธมิตรใน 3 ช่อง 2,400 ตอนเริ่มเทิร์น' },
      f_mid: { n: 'แอมโมไนต์', t: 'ลอยข้ามทะเลเลือด เหล็กในมีโอกาส 35% ทำให้เป้ามึนงง 1 เทิร์น' },
      f_carry: { n: 'เพลซิโอซอร์', t: 'คอยาวฉกได้ไกล 4 ช่อง' },
      f_tank: { n: 'ดังเคิลออสเตียส', t: 'ปลาหุ้มเกราะ ขากรรไกรคมดั่งใบมีด ทุกการโจมตีใส่มันลดลง 400' },
      f_jung: { n: 'เมกาโลดอน', t: 'วิ่ง 2 เท่าของแต้มทอย ดาเมจ 2 เท่าใส่ศัตรูที่เลือดต่ำกว่าครึ่ง' },

      y_sup: { n: 'ภูตบุปผา', t: 'บินได้ ฮีลพันธมิตรใน 2 ช่อง 2,400 ตอนเริ่มเทิร์น' },
      y_mid: { n: 'แฟรี่จันทรา', t: 'บินได้ ร่ายไกล 4 ช่อง พันธมิตรใน 2 ช่องตีไกลขึ้น 1 ช่อง' },
      y_carry: { n: 'พิกซีนักธนู', t: 'บินได้ ยิงไกล 5 ช่อง คริ 25%' },
      y_tank: { n: 'ทรีแอนต์', t: 'ต้นไม้เดินได้ ฟื้นพลังชีวิต 2,000 ตอนเริ่มเทิร์น' },
      y_jung: { n: 'พิกซี', t: 'ตัวจิ๋วแต่ไว บินได้ และวิ่ง 2 เท่าของแต้มทอย' },

      c_hound: { n: 'สุนัขป่าดุร้าย', t: 'สัตว์ป่า มีค่า 120 ทอง กัดสวนทุกคนที่ยืนข้างมัน' },
      c_golem: { n: 'โกเลมตะไคร่', t: 'ผู้พิทักษ์ป่าโบราณ มีค่า 300 ทอง ตีหนักถ้าคุณยืนข้างมัน' },
    },
    GOODS: {
      die: { n: 'ลูกเต๋าต้องสาป', t: 'ทอยเต๋าเพิ่มอีกลูกในเทิร์นนี้ แต้มบวกเข้ากับการทอย เดินไกลขึ้น และทุก 6 แต้มได้อัลติเพิ่ม 1 ครั้ง ยูนิตยังตีได้เทิร์นละครั้ง สูงสุด 3 ลูกต่อเทิร์น และ 15 ลูกต่อเกม' },
      bomb: { n: 'ถังดินระเบิด', t: 'ขว้างได้ 3 ช่อง ระเบิด 9,000 สี่ลูกล้มนักรบที่ถึกที่สุดได้ โดนฝ่ายตัวเองด้วย แต่ไม่โดนลอร์ดหรือเซราฟีน' },
      potion: { n: 'ยาเลือด', t: 'ลอร์ดฮีล 8,000' },
    },
    ULT: {
      hlord: { n: 'ราชันพิฆาต', t: 'ฟันศัตรูที่อยู่ติดกัน 3 เท่าของดาเมจ บวก 15% ของพลังชีวิตที่มันเหลือ ฆ่าได้แล้วลอร์ดจะกระโจนไปฟันศัตรูตัวถัดไปในระยะ 3 ช่องเอง และถ้าฆ่าได้จะได้อัลติคืนในเทิร์นนี้ ใช้กับสิ่งก่อสร้างไม่ได้ ตาไหนทอยได้ 6 ลูกเดียวจะกลายเป็นกากบาทพิฆาต ฟันเป็นรูป X ทั้งเกาะ นักรบที่อยู่ในแนวตายทันที ลอร์ดเสีย 10%' },
      dlord: { n: 'สาปนิรันดร์', t: 'ศัตรู 1 ตัวใน 3 ช่อง นักรบตายทันทีและได้ 1 สแต็ค: 1 สแต็คตัวใหญ่ขึ้น ตีไกลขึ้น ดูดเลือดครึ่งหนึ่งของที่ฆ่า, 3 สแต็คงอกปีก เดินและตีไกล 2 เท่า, 5 สแต็คกะโหลกเขาควายขึ้น ปีศาจใกล้กะโหลกตีแรง 2 เท่า ลอร์ดเสียพลังชีวิต 1 ใน 4' },
      a_spawn: { n: 'ตัวอ่อนเอเลียน', t: 'ฟักออกมาจากตัวที่ติดไข่ เลือดและดาเมจครึ่งหนึ่งของ Carapace Brute' }, b_skull: { n: 'กะโหลกเขาควาย', t: 'นรกผุดขึ้นรอบมัน ปีศาจในระยะ 10 ช่องตีแรง 2 เท่าและโดนดาเมจครึ่งเดียว' },
      mlord: { n: 'ประตูดารา', t: 'ลอร์ดและพันธมิตรใน 3 ช่องข้ามประตูไปที่ใดก็ได้ จากนั้นดาวตก: ศัตรูทุกตัวใน 2 ช่องรอบประตูโดน 8,000 และมึนงง' },
      alord: { n: 'ฝนไข่เอเลียน', t: 'ไข่เอเลียนตกจากฟ้าใส่ลูกน้องศัตรูทุกตัวทั้งแผนที่ ไม่โดนลอร์ด โดน 1,200 และติดตัวเกาะหน้า 3 เทิร์น ถ้าตัวที่ติดตาย จะกลายเป็นตัวอ่อนเอเลียน ฝั่งเรา' },
      zlord: { n: 'ยุคดึกดำบรรพ์', t: 'เปลี่ยนทั้งเกาะกลับไปยุคไดโนเสาร์ 3 เทิร์น ทุกตัวของคุณตีแรง 2 เท่าและโดนดาเมจครึ่งเดียว ใช้ครั้งที่ 3 อุกกาบาตตกสุ่มใส่ครึ่งหนึ่งของทุกตัวบนเกาะ ศัตรูเสียเลือดครึ่งหนึ่งของที่เหลือ ฝั่งตัวเองแค่ 1 ใน 4' },
      flord: { n: 'ฝนบรรพกาล', t: 'ฝนตกทั่วแผนที่ 3 เทิร์น นักรบและลอร์ดศัตรูทุกตัวเปียกฝน: 800 ต่อเทิร์นต่อชั้น ใช้ซ้ำเพื่อซ้อนชั้นและเริ่มฝนใหม่ ครบ 3 ชั้นน้ำท่วม 5,000' },
      ylord: { n: 'ปีกแฟรี่', t: 'ลอร์ดกางปีกบิน 3 เทิร์น บินข้ามทะเลเลือดและไม่รับดาเมจใดๆ เลย' },
    },
  },
  text: {
    /* start screen and seats */
    'One temple. One pool of blood. Only one Lord survives.': 'วิหารเดียว บ่อเลือดเดียว ลอร์ดเพียงหนึ่งที่รอด',
    'Waking the demons. One moment.': 'กำลังปลุกปีศาจ รอสักครู่',
    'This browser cannot show 3D. Turn on hardware acceleration or try a recent Chrome': 'เบราว์เซอร์นี้แสดง 3D ไม่ได้ เปิดการเร่งฮาร์ดแวร์ หรือลองใช้ Chrome รุ่นใหม่',
    'Battlefield inside the temple': 'สนามรบภายในวิหาร',
    red: 'แดง', blue: 'น้ำเงิน', gold: 'ทอง', violet: 'ม่วง',
    'Blood Isles': 'Blood Isles', Bot: 'บอท', Human: 'คน', Players: 'ผู้เล่น', 'Begin the War': 'เริ่มสงคราม', Continue: 'เล่นต่อ', Rules: 'กติกา', Settings: 'ตั้งค่า',
    /* race select */
    'Choose your race. Tap a Lord.': 'เลือกเผ่าของคุณ แตะที่ลอร์ด', Back: 'กลับ',
    /* HUD */
    Lord: 'ลอร์ด', Nexus: 'เน็กซัส', Fallen: 'ล่มสลาย', Army: 'กองทัพ', Assets: 'ทรัพย์สิน',
    'Gold plus the price of every unit and structure': 'ทองรวมกับมูลค่ายูนิตและสิ่งก่อสร้างทั้งหมด',
    Truce: 'พักรบ', 'The Curse feeds on every Lord and Nexus': 'คำสาปกัดกินลอร์ดและเน็กซัสทุกแห่ง',
    Map: 'แผนที่', Mute: 'ปิดเสียง', Unmute: 'เปิดเสียง', Quit: 'ออก',
    'Walks up to 4 tiles after each round, hunting the nearest warrior, and burns everything within 2 tiles of her. Slay her for 1,000 gold and double damage': 'หลังจบแต่ละรอบ เดินได้ถึง 4 ช่อง ไล่ล่านักรบที่ใกล้ที่สุด และเผาทุกสิ่งใน 2 ช่องรอบตัว ฆ่าเธอได้ 1,000 ทองและดาเมจ 2 เท่า',
    'Star Strike': 'ดาราถล่ม', FIRE: 'ยิง', RIDE: 'ขี่', DROP: 'ลง', ULT: 'อัลติ', 'ON 6': 'รอ 6',
    'Set your passenger down': 'วางผู้โดยสารลง', 'Carry an ally standing beside you': 'พาพันธมิตรที่ยืนข้างๆ',
    energy: 'พลังงาน', Shop: 'ร้านค้า', Auto: 'ออโต้', All: 'ทุกตัว', 'End Turn': 'จบเทิร์น', Roll: 'ทอย',
    'Every unit walks to the nearest enemy and attacks (key F)': 'ทุกยูนิตเดินหาศัตรูที่ใกล้ที่สุดและโจมตี (ปุ่ม F)',
    Paused: 'หยุดชั่วคราว', 'seconds left': 'วินาทีที่เหลือ',
    /* hints */
    'Tap where to throw. The blast hits your own side too': 'แตะจุดที่จะขว้าง แรงระเบิดโดนฝ่ายตัวเองด้วย',
    'Roll the die first': 'ทอยเต๋าก่อน', 'Roll first': 'ทอยก่อน', 'No attacks during the truce': 'ห้ามโจมตีช่วงพักรบ',
    'Your Lord already attacked this turn': 'ลอร์ดโจมตีไปแล้วในเทิร์นนี้',
    'Star Strike. Tap any tile. It hits that tile and two beside it': 'ดาราถล่ม แตะช่องใดก็ได้ โดนช่องนั้นและอีก 2 ช่องข้างๆ',
    'Kingsfall. Tap a red enemy next to your Lord. After a kill it leaps on by itself, and a kill gives the ultimate back': 'ราชันพิฆาต แตะศัตรูสีแดงที่ติดลอร์ด ฆ่าได้จะกระโจนไปฟันต่อเอง และได้อัลติคืน',
    'Again!': 'อีกครั้ง!', 'Kingsfall again': 'ได้อัลติคืน!',
    'Damnation. Tap a red enemy. A warrior dies, a Lord loses a quarter of its life': 'สาปนิรันดร์ แตะศัตรูสีแดง นักรบตายทันที ลอร์ดเสียเลือด 1 ใน 4',
    'Star Gate. Tap where your company should appear': 'ประตูดารา แตะจุดที่ให้กองทัพไปโผล่',
    'Brood Fall. Tap any red enemy warrior to drop the pods': 'ฝนไข่เอเลียน แตะลูกน้องศัตรูสีแดงตัวไหนก็ได้เพื่อปล่อยไข่', 'Infected': 'ติดไข่!', 'Hatched': 'ฟักออกมาแล้ว!', 'Shook it off': 'สลัดหลุดแล้ว',
    'Devour. Tap a red enemy beside your Lord. Every one beside it is eaten': 'กลืนกิน แตะศัตรูสีแดงข้างลอร์ด ทุกตัวที่อยู่ข้างๆ ถูกกลืน',
    'Primordial Rain. Tap any red enemy to call the rain on all of them': 'ฝนบรรพกาล แตะศัตรูสีแดงตัวไหนก็ได้เพื่อเรียกฝนใส่ทุกตัว',
    'Fae Flight. Tap your Lord to take wing': 'ปีกแฟรี่ แตะลอร์ดเพื่อกางปีกบิน',
    'Tap the ally to carry': 'แตะพันธมิตรที่จะพาไป', 'Tap where to set your passenger down': 'แตะจุดที่จะวางผู้โดยสาร',
    'Roll the die. Units walk the total. Cursed Dice add more dice, and every full 6 of the total wakes your Lord': 'ทอยเต๋า ยูนิตเดินได้ตามแต้มรวม ลูกเต๋าต้องสาปเพิ่มเต๋าได้ ทุก 6 แต้มเต็มปลุกพลังลอร์ด',
    'The Spire is still gathering starlight': 'ยอดหอยังสะสมแสงดาวอยู่',
    'Your Lord has no attacks left this turn': 'ลอร์ดไม่เหลือการโจมตีในเทิร์นนี้', 'Nothing in reach': 'ไม่มีเป้าในระยะ',
    'No free floor beside the Rider': 'ไม่มีช่องว่างข้างม้าสอดแนม',
    'Stand beside an ally first. The Champion is too heavy. You can also choose any unit and tap a Rider beside it to climb on': 'ไปยืนข้างพันธมิตรก่อน อัศวินโล่หนักเกินไป หรือเลือกยูนิตใดก็ได้แล้วแตะม้าสอดแนมข้างๆ เพื่อขึ้นขี่',
    'Roll first, then throw the Cursed Die to add another die': 'ทอยก่อน แล้วค่อยใช้ลูกเต๋าต้องสาปเพิ่มเต๋าอีกลูก',
    'No Cursed Die left': 'ไม่เหลือลูกเต๋าต้องสาป',
    'No enemy in reach. Your units walked as close as they could': 'ไม่มีศัตรูในระยะ ยูนิตเดินเข้าใกล้ที่สุดแล้ว',
    /* banners */
    'Truce. Arm yourself and roll': 'พักรบ เตรียมกองทัพแล้วทอยเต๋า',
    Six: 'หก', One: 'หนึ่ง', Two: 'สอง', Three: 'สาม', Four: 'สี่', Five: 'ห้า',
    Dragonfire: 'ไฟมังกร', 'Seraphine rises': 'เซราฟีนตื่นแล้ว',
    'The middle no longer pays. The angel roams the hall and burns whoever is near her. Slay her for 1,000 gold and double damage': 'ใจกลางไม่จ่ายทองอีกแล้ว เทวทูตเดินทั่วโถงและเผาผู้ที่อยู่ใกล้ ฆ่าเธอได้ 1,000 ทองและดาเมจ 2 เท่า',
    'The Curse awakens': 'คำสาปตื่นแล้ว', 'Every Lord and Nexus bleeds each round, and it only gets worse': 'ลอร์ดและเน็กซัสทุกแห่งเสียเลือดทุกรอบ และหนักขึ้นเรื่อยๆ',
    '1,000 gold. Every warrior they have on the field now strikes twice as hard': '1,000 ทอง นักรบทุกตัวของพวกเขาในสนามตีแรงขึ้น 2 เท่า',
    'The Lord is dead. The whole warband crumbles to ash': 'ลอร์ดสิ้นแล้ว กองทัพทั้งหมดสลายเป็นเถ้า',
    'The Nexus is shattered. Everything they built dies with it': 'เน็กซัสแตกสลาย ทุกสิ่งที่สร้างไว้พังไปด้วย',
    /* floating texts and tags */
    Seraphine: 'เซราฟีน', 'The Two-Faced Angel': 'เทวทูตสองหน้า', 'Tap to skip': 'แตะเพื่อข้าม',
    Poisoned: 'ติดพิษ', Stunned: 'มึนงง', Dodged: 'หลบ', Untouchable: 'ไร้เทียมทาน', 'Fae Flight': 'ปีกแฟรี่', Flooded: 'น้ำท่วม',
    Devoured: 'ถูกกลืน', Damnation: 'สาปนิรันดร์', Critical: 'คริติคอล',
    /* shop */
    Base: 'ฐาน', Warband: 'กองทัพ', Supplies: 'เสบียง', Close: 'ปิด', Ultimate: 'อัลติ',
    'The Royal Keep': 'ป้อมหลวง', 'The Infernal Court': 'ราชสำนักนรก', 'The Mothership': 'ยานแม่', 'The Arcane Circle': 'วงเวทมนตร์',
    'The Primal Grounds': 'ดินแดนบรรพกาล', 'The Sunken Court': 'ราชสำนักใต้สมุทร', 'The Moonlit Glade': 'ทุ่งแสงจันทร์',
    'Not for sale': 'ไม่ขาย', 'Not of your race': 'ไม่ใช่เผ่าคุณ', 'Not enough gold': 'ทองไม่พอ', 'Not enough food': 'อาหารไม่พอ', 'Not enough energy': 'พลังงานไม่พอ',
    'Already built': 'สร้างครบแล้ว', 'No room near your Nexus': 'ไม่มีที่ว่างใกล้เน็กซัส', 'Build a War Camp first': 'สร้างค่ายทหารก่อน',
    'No free floor beside your War Camp': 'ไม่มีช่องว่างข้างค่ายทหาร',
    /* end */
    'Play Again': 'เล่นอีกครั้ง', 'Main Menu': 'เมนูหลัก', 'The last one standing': 'ผู้รอดคนสุดท้าย',
    /* dialogs */
    'Abandon this war?': 'ละทิ้งสงครามนี้?', 'The current game will be lost.': 'เกมที่เล่นอยู่จะหายไป', Abandon: 'ละทิ้ง', 'Keep Fighting': 'สู้ต่อ',
    'Ultimate cutscenes': 'ฉากอัลติ', 'Turn off': 'ปิด', 'Turn on': 'เปิด', 'Now playing': 'กำลังเล่น', Volume: 'ระดับเสียง', 'Music volume': 'ระดับเสียงเพลง',
    'Use my own track': 'ใช้เพลงของฉัน', 'Back to the score': 'กลับไปเพลงเดิม',
    'Pick an audio file you have. It loops during the game and stays in this browser. Nothing is uploaded.': 'เลือกไฟล์เสียงของคุณ เพลงจะวนเล่นระหว่างเกมและเก็บไว้ในเบราว์เซอร์นี้ ไม่มีการอัปโหลดใดๆ',
    'Ashes of the Isles, the original score': 'Ashes of the Isles เพลงประกอบต้นฉบับ',
    Understood: 'เข้าใจแล้ว',
    'Drag to pan. Scroll or pinch to zoom. Press B for the shop, 1 to 3 for supplies, Q for the ultimate, M for the map. Enter rolls the die, then ends your turn.': 'ลากเพื่อเลื่อนกล้อง เลื่อนล้อหรือถ่างนิ้วเพื่อซูม กด B เปิดร้านค้า 1 ถึง 3 ใช้เสบียง Q ใช้อัลติ M ดูแผนที่ Enter ทอยเต๋า แล้วกดอีกครั้งเพื่อจบเทิร์น',
    'Sounds are CC0 recordings from OpenGameArt and Kenney, including Casino Audio, Demon Voice, RPG Sound Pack, Medieval SFX, Fleshy Bone Break, Fresh Meat and Gunshots. The score is original, played on Meta Steel Guitar samples.': 'เสียงประกอบเป็นไฟล์ CC0 จาก OpenGameArt และ Kenney ได้แก่ Casino Audio, Demon Voice, RPG Sound Pack, Medieval SFX, Fleshy Bone Break, Fresh Meat และ Gunshots ดนตรีประกอบแต่งขึ้นใหม่ เล่นด้วยแซมเปิล Meta Steel Guitar',
    /* rules */
    'Every player has a Nexus and a Lord. Lose either one and you are out. The last side standing wins.': 'ผู้เล่นทุกคนมีเน็กซัสและลอร์ด เสียอย่างใดอย่างหนึ่งก็ตกรอบ ฝ่ายสุดท้ายที่รอดคือผู้ชนะ',
    'Pick a race. Humans, Demons, Aliens, Mages, Dinosaurs, Leviathans and Fairies each have their own Lord, five warriors (Support, Mid, Carry, Tank, Jungle), a signature structure and a passive.': 'เลือกเผ่า มนุษย์ ปีศาจ เอเลียน จอมเวท ไดโนเสาร์ เลวีอาธาน และแฟรี่ ต่างมีลอร์ดของตัวเอง นักรบ 5 แบบ (ซัพพอร์ต มิด แครี่ แทงก์ ป่า) สิ่งก่อสร้างประจำเผ่า และพาสซีฟ',
    'Everyone starts with 1,000 gold. Turn pay depends on wealth: the side with the least gold, army, buildings and items combined gets the most (160, 120, 80, 40 with four players). Killing a warrior or a structure pays its full gold price. A Lord or a Nexus pays 500.': 'ทุกคนเริ่มด้วย 1,000 ทอง รายได้ต่อเทิร์นขึ้นกับความมั่งคั่ง: ฝ่ายที่ทอง กองทัพ สิ่งก่อสร้าง และไอเท็มรวมกันน้อยที่สุดได้มากที่สุด (160, 120, 80, 40 เมื่อเล่น 4 คน) ฆ่านักรบหรือทำลายสิ่งก่อสร้างได้ทองเต็มราคา ลอร์ดหรือเน็กซัสได้ 500',
    'Warriors cost gold and food. Granaries add food. Soul Furnaces add energy for signature structures.': 'นักรบใช้ทองและอาหาร ยุ้งฉางเพิ่มอาหาร เตาหลอมวิญญาณเพิ่มพลังงานให้สิ่งก่อสร้างประจำเผ่า',
    'You start with one War Camp. Recruits appear beside it and act from your next turn. Build near your own Nexus from the Shop.': 'เริ่มเกมมีค่ายทหาร 1 แห่ง ทหารใหม่โผล่ข้างค่ายและเริ่มขยับได้เทิร์นถัดไป สร้างสิ่งก่อสร้างใกล้เน็กซัสของคุณจากร้านค้า',
    'Roll the die. Every unit may walk up to that many tiles. Jungle units walk twice as far, but the Wisp always walks 3. No attacks in round 1.': 'ทอยเต๋า ทุกยูนิตเดินได้ไม่เกินแต้มนั้น ยูนิตป่าเดินได้ 2 เท่า แต่วิสป์เดิน 3 ช่องเสมอ รอบที่ 1 ห้ามโจมตี',
    'Throw a Cursed Die after your roll to add another die. Its number adds to the total walk, and every full 6 of the total is one more Lord ultimate. Every unit still attacks only once a turn. Up to 3 dice a turn, and you can buy 15 Cursed Dice a game; the shop shows how many are left.': 'หลังทอย ใช้ลูกเต๋าต้องสาปเพื่อเพิ่มเต๋าอีกลูก แต้มบวกเข้าระยะเดินรวม และทุก 6 แต้มได้อัลติของลอร์ดเพิ่ม 1 ครั้ง ทุกยูนิตยังตีได้เทิร์นละครั้ง สูงสุด 3 ลูกต่อเทิร์น และซื้อลูกเต๋าต้องสาปได้ 15 ลูกต่อเกม ร้านค้าบอกว่าเหลือกี่ลูก',
    'Your warband has no size limit.': 'กองทัพไม่จำกัดจำนวน',
    'Turn time': 'เวลาต่อเทิร์น', 'Behind its wall': 'มีกำแพงกันอยู่', 'Primeval Age. Tap your Lord to call back the age of dinosaurs': 'ยุคดึกดำบรรพ์ กดที่ลอร์ดเพื่อเรียกยุคไดโนเสาร์กลับมา', 'The age of dinosaurs': 'ยุคไดโนเสาร์', 'Meteors fall': 'อุกกาบาตตก', 'Half of every unit on the isle is struck. Enemies lose half their life, your own a quarter': 'ครึ่งหนึ่งของทุกตัวบนเกาะโดนอุกกาบาต ศัตรูเสียเลือดครึ่งหนึ่ง ฝั่งตัวเองเสีย 1 ใน 4', Meteor: 'อุกกาบาต', 'The age of dinosaurs passes': 'ยุคไดโนเสาร์ผ่านไปแล้ว', 'Cross of Ruin': 'กากบาทพิฆาต', 'Cut down': 'ถูกฟันขาด', 'Cross of Ruin. You rolled a bare 6. Tap your Lord to cut an X across the isle': 'กากบาทพิฆาต ทอยได้ 6 ลูกเดียว กดที่ลอร์ดเพื่อฟันเป็นรูป X ทั้งเกาะ', 'Every turn it shoots the nearest enemy within 5 tiles. Three shots fell any warrior; a Lord loses a tenth of its life. Two towers a game': 'ทุกเทิร์นยิงศัตรูที่ใกล้ที่สุดในระยะ 5 ช่อง 1 นัด ยิง 3 นัดนักรบตัวไหนก็ตาย ลอร์ดเสีย 10% ซื้อได้ 2 ป้อมต่อเกม', 'Hell rises': 'นรกผุดขึ้นแล้ว', 'Four horned skulls stand at the corners of the isle. Demons within 10 tiles of one strike twice as hard and take half the damage, until the skulls are broken': 'กะโหลกเขาควาย 4 ตัวขึ้นที่มุมเกาะ ปีศาจในระยะ 10 ช่องตีแรง 2 เท่าและโดนดาเมจครึ่งเดียว จนกว่ากะโหลกจะถูกทำลาย', 'Their Nexus can be struck now': 'ตี Nexus ของเขาได้แล้ว', 'Every Nexus stands inside its race\'s wall, 2 tiles out, with a gate of open tiles toward the middle: 1 tile for Demons and Mages, 2 for Humans, Aliens and Fish, 3 for Dinosaurs and Fairies. Units of any side can walk through the gate, but nobody can harm the Nexus until one piece of its wall is broken.': 'Nexus ทุกเผ่าอยู่ในกำแพงของเผ่าตัวเอง ห่างออกไป 2 ช่อง มีช่องประตูหันเข้ากลางแมป: ปีศาจและจอมเวท 1 ช่อง, มนุษย์ เอเลียน และปลา 2 ช่อง, ไดโนเสาร์และนางฟ้า 3 ช่อง ยูนิตทุกฝ่ายเดินผ่านประตูได้ แต่ตี Nexus ไม่ได้จนกว่ากำแพงจะพังอย่างน้อย 1 ชิ้น',
    'Mode': 'โหมด', 'Normal': 'ปกติ', 'Sandbox': 'ทดลอง', 'Spawn foes': 'เสกศัตรู', 'Ready again': 'พร้อมอีกรอบ', 'Heal all': 'ฮีลทั้งหมด',
    'Endless gold and ultimates, no timer, tools to spawn enemies. For testing animations and effects': 'ทองและอัลติไม่จำกัด ไม่มีจับเวลา มีปุ่มเสกศัตรู ไว้ทดสอบแอนิเมชันและเอฟเฟค',
    'Put enemy warriors on every free tile around the selected unit': 'วางนักรบศัตรูทุกช่องว่างรอบยูนิตที่เลือก',
    'Your units can walk and attack again, and the dice reset': 'ยูนิตของคุณเดินและตีได้อีกครั้ง',
    'Each player has 30, 60 or 90 seconds a turn (pick Turn time before the war begins). The clock pauses while the game is animating. When it runs out, the turn passes to the next player.': 'ผู้เล่นแต่ละคนมีเวลา 30, 60 หรือ 90 วินาทีต่อเทิร์น (เลือกเวลาต่อเทิร์นก่อนเริ่มเกม) นาฬิกาหยุดระหว่างแอนิเมชัน เมื่อหมดเวลา เทิร์นจะส่งต่อให้ผู้เล่นถัดไป',
    'Press Auto (or F) after rolling: every unit walks toward the nearest enemy and attacks the closest one in reach.': 'กดออโต้ (หรือ F) หลังทอย: ทุกยูนิตเดินเข้าหาศัตรูที่ใกล้ที่สุดและโจมตีตัวที่ใกล้ที่สุดในระยะ',
    'A unit attacks only within its range. One attack each turn, and attacking ends its walk.': 'ยูนิตโจมตีได้เฉพาะในระยะของมัน 1 ครั้งต่อเทิร์น และเมื่อโจมตีแล้วจะเดินต่อไม่ได้',
    'Every full 6 in your total is one Lord ultimate: 6 gives one, 12 gives two, 18 gives three. After an ultimate the Lord makes no normal attack that turn. Press the round ULT button.': 'ทุก 6 แต้มเต็มในแต้มรวมได้อัลติของลอร์ด 1 ครั้ง: 6 ได้ 1, 12 ได้ 2, 18 ได้ 3 ใช้อัลติแล้วลอร์ดตีปกติไม่ได้ในเทิร์นนั้น กดปุ่มอัลติทรงกลม',
    'Humans, Kingsfall cleaves an enemy next to the Lord for three times its damage plus 15% of the life it has left; after a kill the Lord leaps on by itself at the next enemy within 3 tiles, and any kill gives the ultimate back for this turn; never a building. On a turn you roll a single 6, it becomes the Cross of Ruin: an X cut across the whole isle along both diagonals through the Lord, every enemy warrior on it dies outright and an enemy Lord loses a tenth of its life. Demons, Damnation kills one enemy warrior within 3 tiles outright, or takes a quarter of the life an enemy Lord has left. Each warrior it kills is a stack: from 1 stack the Lord grows, reaches 1 tile further and drinks half the life of every warrior it kills; at 3 it grows wings, flies, walks twice the roll and reaches twice as far; at 5 the blood sea turns purple and four Horned Skulls rise at the corners of the isle, and demons within 10 tiles of a standing skull strike twice as hard and take half the damage. Aliens, Brood Fall rains egg pods on every enemy warrior, never a Lord: 1,200 each and a face hugger for 3 turns, and a carrier that dies bursts into a Hatchling for the Aliens. Mages, Star Gate moves the Lord and allies within 3 tiles anywhere, then stars fall on every enemy within 2 tiles of the gate for 8,000 and stun them. Dinosaurs, Primeval Age turns the isle back to the age of dinosaurs for 3 turns: green swamp, ferns and pterosaurs, and every dinosaur unit strikes twice as hard and takes half the damage. Every third cast brings the meteors: they strike a random half of all units on the isle, enemies lose half the life they have left and your own units a quarter. Leviathans, Primordial Rain falls on the whole map for 3 turns: every enemy is soaked for 800 a turn per layer. Cast it again to stack a layer and restart the rain. 3 layers flood for 5,000 and turn the blood sea into blue ocean until the rain stops. Fairies, Fae Flight lets the Lord fly untouched for 3 turns.': 'มนุษย์: ราชันพิฆาตฟันศัตรูที่ติดลอร์ด 3 เท่าของดาเมจ บวก 15% ของพลังชีวิตที่เหลือ ฆ่าได้จะกระโจนไปฟันศัตรูตัวถัดไปในระยะ 3 ช่องเอง และได้อัลติคืนในเทิร์นนี้ ใช้กับสิ่งก่อสร้างไม่ได้ ตาไหนทอยได้ 6 ลูกเดียว (ไม่สแต็คลูกเต๋า) จะเป็นกากบาทพิฆาต ฟันเป็นรูป X ทั้งเกาะตามแนวทแยงผ่านลอร์ด นักรบศัตรูในแนวตายทันทีไม่สนเลือด ลอร์ดศัตรูเสีย 10% ปีศาจ: สาปนิรันดร์ฆ่านักรบศัตรู 1 ตัวใน 3 ช่องทันที หรือลดพลังชีวิตลอร์ดศัตรู 1 ใน 4 ของที่เหลือ ฆ่านักรบได้ 1 ตัว = 1 สแต็ค: 1 สแต็คลอร์ดตัวใหญ่ขึ้น ตีไกลขึ้น 1 ช่อง และดูดเลือด 50% ของนักรบที่ฆ่า, 3 สแต็คงอกปีก บินได้ เดินได้ 2 เท่า ตีไกล 2 เท่า, 5 สแต็คทะเลเลือดเป็นสีม่วง กะโหลกเขาควาย 4 ตัวขึ้นที่มุมเกาะ ปีศาจในระยะ 10 ช่องของกะโหลกตีแรง 2 เท่าและโดนดาเมจครึ่งเดียว กะโหลกตีพังได้ เอเลียน: ฝนไข่เอเลียนตกใส่ลูกน้องศัตรูทุกตัว ไม่โดนลอร์ด โดน 1,200 และติดตัวเกาะหน้า 3 เทิร์น ตัวที่ติดตายแล้วจะฟักเป็นตัวอ่อนเอเลียน ของเอเลียน จอมเวท: ประตูดาราย้ายลอร์ดและพันธมิตรใน 3 ช่องไปที่ใดก็ได้ แล้วดาวตกใส่ศัตรูทุกตัวใน 2 ช่องรอบประตู 8,000 พร้อมทำให้มึนงง ไดโนเสาร์: ยุคดึกดำบรรพ์ เปลี่ยนทั้งเกาะกลับไปยุคไดโนเสาร์ 3 เทิร์น (หนองน้ำสีเขียว เฟิร์น เทอโรซอร์) ไดโนเสาร์ทุกตัวตีแรง 2 เท่าและโดนดาเมจครึ่งเดียว ใช้ครบทุก 3 ครั้งอุกกาบาตตกสุ่มใส่ครึ่งหนึ่งของทุกตัวบนเกาะ ศัตรูเสียเลือดครึ่งหนึ่งของที่เหลือ ฝั่งตัวเองเสียแค่ 1 ใน 4 เลวีอาธาน: ฝนบรรพกาลตกทั่วแผนที่ 3 เทิร์น ศัตรูทุกตัวเปียกฝน 800 ต่อเทิร์นต่อชั้น ใช้ซ้ำเพื่อซ้อนชั้นและเริ่มฝนใหม่ ครบ 3 ชั้นน้ำท่วม 5,000 และทะเลเลือดกลายเป็นมหาสมุทรสีฟ้าจนฝนหยุด แฟรี่: ปีกแฟรี่ให้ลอร์ดบินโดยไม่มีใครแตะต้องได้ 3 เทิร์น',
    'The Powder Keg costs 300 gold and deals 9,000 in a blast. Four of them fell the toughest warrior. It hits your own side too, but never a Lord or Seraphine.': 'ถังดินระเบิดราคา 300 ทอง ระเบิด 9,000 สี่ลูกล้มนักรบที่ถึกที่สุดได้ โดนฝ่ายตัวเองด้วย แต่ไม่โดนลอร์ดหรือเซราฟีน',
    'The Scout Rider can carry one ally except a Tank. Stand beside the ally, press RIDE, then press DROP to set them down. Or choose any unit and tap a Rider standing beside it to climb on. If the Rider dies, the passenger survives.': 'ม้าสอดแนมพาพันธมิตรได้ 1 ตัว ยกเว้นแทงก์ ยืนข้างพันธมิตร กดขี่ แล้วกดลงเพื่อวางลง หรือเลือกยูนิตใดก็ได้แล้วแตะม้าสอดแนมที่ยืนข้างๆ เพื่อขึ้นขี่ ถ้าม้าตาย ผู้โดยสารยังรอด',
    'Support auras do not stack. Heals and shields arrive at the start of your turn. Plague Bloat poison lasts 3 turns.': 'ออร่าซัพพอร์ตไม่ซ้อนกัน ฮีลและโล่มาตอนเริ่มเทิร์น พิษของอสูรพองพิษอยู่ 3 เทิร์น',
    'The glowing middle pays 150 gold at the start of your turn while your Lord stands inside it, for the first 5 rounds.': 'ใจกลางที่เรืองแสงจ่าย 150 ทองตอนเริ่มเทิร์น ถ้าลอร์ดยืนอยู่ข้างใน ตลอด 5 รอบแรก',
    'Feral Hounds (120 gold) and Moss Golems (300 gold) live in camps around the map. Kill them for gold. They bite back at anything that ends a round beside them, and return 3 rounds after they die.': 'สุนัขป่าดุร้าย (120 ทอง) และโกเลมตะไคร่ (300 ทอง) อยู่ตามแคมป์รอบแผนที่ ฆ่าเพื่อรับทอง มันจะกัดสวนทุกตัวที่จบรอบข้างมัน และเกิดใหม่ 3 รอบหลังตาย',
    'In round 6 Seraphine, the Two-Faced, rises in the middle and the middle stops paying. After every round she walks up to 4 tiles toward the nearest warrior, or wanders the hall, and burns everything within 2 tiles of her. Slay her for 1,000 gold. Every warrior you have on the field then deals double damage.': 'รอบที่ 6 เซราฟีน เทวทูตสองหน้า ตื่นขึ้นกลางโถง และใจกลางเลิกจ่ายทอง หลังจบทุกรอบ เธอเดินได้ถึง 4 ช่องเข้าหานักรบที่ใกล้ที่สุด หรือเดินวนในโถง และเผาทุกสิ่งใน 2 ช่องรอบตัว ฆ่าเธอได้ 1,000 ทอง และนักรบทุกตัวของคุณในสนามจะทำดาเมจ 2 เท่า',
    'Every race can build up to 2 towers near its Nexus for 250 gold: Archer Tower, Hellfire Tower, Plasma Turret or Arcane Tower. At the start of your turn each tower shoots the weakest enemy in range on its own (not in round 1).': 'ทุกเผ่าสร้างหอได้สูงสุด 2 หอใกล้เน็กซัส ราคา 250 ทอง: หอธนู หอไฟนรก ป้อมปืนพลาสมา หรือหอเวทมนตร์ ฯลฯ ตอนเริ่มเทิร์น หอจะยิงศัตรูที่อ่อนแอที่สุดในระยะเอง (ยกเว้นรอบที่ 1)',
    'Dragon Keep (Humans) burns 5 tiles on a roll of 5 or 6. Throne of Night (Demons) weakens nearby enemies by 30%. Brood Hive (Aliens) hatches Skitterlings. Star Spire (Mages) strikes any 3 tiles.': 'ป้อมมังกร (มนุษย์) เผา 5 ช่องเมื่อทอยได้ 5 หรือ 6 บัลลังก์รัตติกาล (ปีศาจ) ทำให้ศัตรูใกล้ๆ อ่อนลง 30% รังอสูร (เอเลียน) ฟักสกิตเตอร์ลิง ยอดหอดารา (จอมเวท) ถล่ม 3 ช่องที่ใดก็ได้',
    'Tap your unit, then a teal tile to move or a red target to attack. With a mouse, drag a box to command several units. Press A or All for the whole warband.': 'แตะยูนิตของคุณ แล้วแตะช่องสีฟ้าเพื่อเดิน หรือเป้าสีแดงเพื่อโจมตี ถ้าใช้เมาส์ ลากกรอบเพื่อสั่งหลายยูนิต กด A หรือ "ทุกตัว" เพื่อเลือกทั้งกองทัพ',
    'Drag with the right button or use the arrow keys to move the camera. On a touch screen, drag with one finger.': 'ลากด้วยปุ่มขวาหรือใช้ปุ่มลูกศรเพื่อเลื่อนกล้อง บนจอสัมผัส ลากด้วยนิ้วเดียว',
    'From round 15 the Curse makes every Lord and Nexus bleed each round, a little more every time.': 'ตั้งแต่รอบที่ 15 คำสาปทำให้ลอร์ดและเน็กซัสทุกแห่งเสียเลือดทุกรอบ และมากขึ้นทุกครั้ง',
  },
  re: [
    [/^(\d+) sec$/, '$1 วิ'],
    [/^Life: ([\d,]+) \/ ([\d,]+)$/, 'พลังชีวิต: $1 / $2'], [/^Energy: (\d+)$/, 'พลังงาน: $1'],
    /* player names alone: tags, banners, panels */
    [/^(Player|Bot) (\d+)$/, (w, a, n) => pn(w)],
    [/^Name of player (\d+)$/, 'ชื่อผู้เล่น $1'],
    /* top bar */
    [/^Round \d+( · .+)?$/, w => seg(w, ' · ', s => one(s, TOP))],
    [/^Hold the middle with your Lord: \+(\d+) gold a turn\. Seraphine rises in (\d+)$/, 'ลอร์ดยึดใจกลาง +$1 ทอง/เทิร์น · เซราฟีนตื่นใน $2 รอบ'],
    [/^The Angel roams the hall\. Curse in (\d+)$/, 'เทวทูตออกล่า · คำสาปมาใน $1 รอบ'],
    /* unit panel */
    [/^She rises in round (\d+)$/, 'เธอจะตื่นในรอบที่ $1'],
    [/^Walk .+$/, w => seg(w, ' · ', s => one(s, REACH))],
    [/^(Damage|No attack).*$/, w => seg(w, ', ', s => one(s, UNIT))],
    [/^Range (\d+) tiles?$/, 'ระยะ $1 ช่อง'],
    [/^Life ([\d,]+) of ([\d,]+)$/, 'พลังชีวิต $1 จาก $2'], [/^of ([\d,]+)$/, 'จาก $1'],
    [/^Energy (\d+)$/, 'พลังงาน $1'],
    [/^Ultimate (.+)$/, (w, a) => 'อัลติ ' + T(a)],
    [/^Star Strike\. (.+)$/, (w, a) => 'ดาราถล่ม: ' + T(a)],
    [/^ULT ×(\d+)$/, 'อัลติ ×$1'],
    [/^(.+), (\d+) left$/, (w, a, n) => `${T(a)} เหลือ ${n}`],
    [/^(-?\d+) Gold$/, '$1 ทอง'],
    [/^(-?\d+) Food - (-?\d+) Energy$/, 'อาหาร $1 · พลังงาน $2'],
    [/^(\d+) idle$/, 'ว่าง $1'],
    /* hints */
    [/^Tap a lit tile near your Nexus to build the (.+)$/, (w, a) => `แตะช่องที่สว่างใกล้เน็กซัสเพื่อสร้าง${T(a)}`],
    [/^(\d+) units chosen\. Tap a red enemy to attack together, or a tile to march$/, 'เลือก $1 ยูนิต แตะศัตรูสีแดงเพื่อรุมโจมตี หรือแตะช่องเพื่อเดินทัพ'],
    [/^The Spire needs (\d+) energy$/, 'ยอดหอต้องใช้พลังงาน $1'],
    [/^(.+)\. (.+)\. Needs a total of (\d+)\. Throw a Cursed Die to add more$/, (w, a, b, n) => `${T(a)} ${T(b)} ต้องได้แต้มรวม ${n} ใช้ลูกเต๋าต้องสาปเพื่อเพิ่มแต้ม`],
    [/^(.+)\. (.+)\. Needs a total of (\d+)$/, (w, a, b, n) => `${T(a)} ${T(b)} ต้องได้แต้มรวม ${n}`],
    [/^Already (\d+) dice this turn$/, 'ทอยครบ $1 ลูกในเทิร์นนี้แล้ว'],
    [/^Only (\d+) Cursed Dice a game$/, 'ลูกเต๋าต้องสาปได้แค่ $1 ลูกต่อเกม'],
    [/^All (\d+) extra dice of this game are used$/, 'ใช้เต๋าเพิ่มครบ $1 ลูกของเกมนี้แล้ว'],
    [/^Time is up\. (.+)'s turn ends$/, (w, a) => `หมดเวลา จบเทิร์นของ ${pn(a)}`],
    /* banners */
    [/^Your turn\. (\d+) gold gained \((\d+) from the middle\)$/, 'ตาคุณแล้ว ได้ $1 ทอง (จากใจกลาง $2)'],
    [/^Your turn\. (-?\d+) gold gained$/, 'ตาคุณแล้ว ได้ $1 ทอง'],
    [/^(?:Your Lord may unleash (.+?)(?: (\d+) times)?\. )?Each unit walks up to (\d+) tiles?(?: and attacks (\d+) times)?$/, (w, u, n, t, k) =>
      (u ? `ลอร์ดใช้${T(u)}ได้${n ? ` ${n} ครั้ง` : ''} ` : '') + `ทุกยูนิตเดินได้ถึง ${t} ช่อง` + (k ? ` และโจมตี ${k} ครั้ง` : '')],
    [/^(.+)'s Dragon Keep burns the hall$/, (w, a) => `ป้อมมังกรของ ${pn(a)} เผาทั่วโถง`],
    [/^(.+) slew Seraphine$/, (w, a) => `${pn(a)} สังหารเซราฟีน`],
    [/^(.+) has fallen$/, (w, a) => `${pn(a)} ล่มสลายแล้ว`], [/^(.+)'s wall is breached$/, (w, a) => `กำแพงของ ${pn(a)} แตกแล้ว`],
    /* race select */
    [/^Choose (.+)$/, (w, a) => 'เลือก' + T(a)],
    [/^Also chosen by (.+)$/, (w, a) => 'ถูกเลือกโดย ' + a.split(', ').map(pn).join(', ')],
    [/^(.+) on every 6 of your total\.$/, (w, a) => `${T(a)} ทุก 6 แต้มของแต้มรวม`],
    /* shop */
    [/^Next turn brings about (-?\d+) gold \(poorest gets most\), (\d+) food and (\d+) energy$/, 'เทิร์นหน้าได้ราว $1 ทอง (คนจนสุดได้มากสุด) อาหาร $2 พลังงาน $3'],
    [/^(Signature structure\. |(Support|Mid|Carry|Tank|Jungle)\. )?(Life|Owned) .+$/, w => /^(Life|Owned)/.test(w) ? seg(w, ', ', s => one(s, UNIT)) : one(w, UNIT)],
    [/^\d+ (gold|food|energy)(, \d+ (food|energy))*( and 400 life)?$/, w => seg(w, ', ', s => one(s, PRICE))],
    [/^(\d+) gold$/, '$1 ทอง'],
    /* end */
    [/^(.+) rules the Temple$/, (w, a) => `${pn(a)} ครองวิหาร`],
    [/^The war ended in round (\d+)$/, 'สงครามจบในรอบที่ $1'],
    [/^(\d+)\. (.+)$/, (w, n, a) => `${n}. ${pn(a)}`],
    [/^(.+)\. Fell in round (\d+)$/, (w, a, n) => `${T(a)} ล้มในรอบที่ ${n}`],
    [/^(.+)\. The last one standing$/, (w, a) => `${T(a)} ผู้รอดคนสุดท้าย`],
    [/^(\d+) kills?$/, 'สังหาร $1'],
    /* floats */
    [/^Shield ([\d,]+)$/, 'โล่ $1'], [/^Soaked ×(\d+)$/, 'เปียกฝน ×$1'],
    /* cutscene: "<unit> of <player>" */
    [/^([^A-Za-z]+) of (.+)$/, (w, a, b) => `${a}ของ ${pn(b)}`],
    /* unit names: "Player 1's <unit>" */
    [/^(.+)'s (.+)$/, w => who(w)],
    /* the demo game behind the title screen names its bots d0..d3 */
    [/^d\d$/, w => w],
    /* our own output seen again by the observer (it may hold F, A, Chrome and similar): already Thai */
    [/^(?=[^]*[\u0E00-\u0E7F])[^]*$/, w => (I18N.passed?.add(w), w)],
  ],
  html: {},
};
/* the name boxes on the seat screen hold "Player 1" as a value, not as text: show it in Thai without changing the stored name */
const start = I18N.start;
I18N.start = () => { start(); const fix = () => document.querySelectorAll('#seats input').forEach(i => { const t = pn(i.value); if (t !== i.value && !i.dataset.th) { i.dataset.th = 1; i.value = t } });
  const s = document.getElementById('seats'); if (s) { new MutationObserver(fix).observe(s, { childList: true, subtree: true }); fix() } };
})();
