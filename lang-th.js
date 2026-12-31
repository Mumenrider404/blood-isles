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
  [/^Cannot be soaked yet$/, 'ยังเปียกฝนไม่ได้'],
  [/^Flying and dodging (\d+)% for (\d+) more turns?$/, 'บินอยู่ หลบ $1% อีก $2 เทิร์น'], [/^Soaked ×(\d+)$/, 'เปียกฝน ×$1'], [/^Angel blessed x2$/, 'พรเทวทูต x2'],
  [/^Carrying (.+)$/, (w, a) => 'กำลังพา ' + T(a)], [/^Life ([\d,]+)$/, 'พลังชีวิต $1'], [/^Built (\d+) of (\d+)$/, 'สร้างแล้ว $1/$2'], [/^Owned (\d+)$/, 'มีอยู่ $1'], [/^(\d+) of (\d+) left to buy this game$/, 'ซื้อได้อีก $1/$2 ลูกในเกมนี้'],
  [/^Signature structure\. (.+)$/, (w, a) => { const b = seg(a, ', ', x => one(x, UNIT)); return b && 'สิ่งก่อสร้างประจำเผ่า · ' + b }],
  [/^(Support|Mid|Carry|Tank|Jungle)\. (.+)$/, (w, r, a) => { const b = seg(a, ', ', x => one(x, UNIT)); return b && ROLE[r] + ' · ' + b }],
];
const REACH = [
  [/^Walk (\d+) of (\d+) tiles left$/, 'เดินได้อีก $1/$2 ช่อง'], [/^Walk (\d+) tiles$/, 'เดิน $1 ช่อง'],
  [/^Walk (\d+)× the roll( \+1)?$/, 'เดิน $1× แต้มทอย$2'], [/^Walk the roll( \+1)?$/, 'เดินตามแต้มทอย$1'],
  [/^Range (\d+) tiles?$/, 'ระยะ $1 ช่อง'], [/^Range none$/, 'ไม่มีระยะ'], [/^Attacks (\d+) of (\d+)$/, 'โจมตี $1/$2'],
];
const TOP = [[/^Round (\d+)$/, 'รอบ $1'], [/^Rain (\d+)$/, 'ฝน $1'], [/^Total (\d+)$/, 'รวม $1'], [/^ULT (\d+)$/, 'อัลติ $1'], [/^Early game$/, 'ต้นเกม'], [/^Mid game$/, 'กลางเกม'], [/^Late game$/, 'เลทเกม']];
const PRICE = [[/^(\d+) gold$/, '$1 ทอง'], [/^(\d+) food$/, '$1 อาหาร'], [/^(\d+) energy$/, '$1 พลังงาน'], [/^(\d+) energy and 400 life$/, '$1 พลังงาน และ 400 พลังชีวิต'], [/^(\d+) (gold|food) and 400 life$/, (w, n, k) => `${n} ${k === 'gold' ? 'ทอง' : 'อาหาร'} และ 400 พลังชีวิต`]];

I18N.pack = {
  title: 'Blood Isles เกาะโลหิต',
  data: {
    RACE: {
      human: { n: 'มนุษย์', one: 'มนุษย์', t: 'อัศวินแห่งอาณาจักรเก่า', pas: 'เส้นทางเสบียง', pt: 'อาหารเพิ่ม 10 ทุกเทิร์น' },
      demon: { n: 'ปีศาจ', one: 'ปีศาจ', t: 'โล่ พิษ และพลังดิบ', pas: 'พันธสัญญาเลือด', pt: 'ทุกการสังหารฮีลลอร์ด 1,200 (แรงขึ้นกลางเกมและเลทเกม)' },
      beast: { n: 'เอเลียน', one: 'เอเลียน', t: 'จิตประหลาดจากห้วงดารา', pas: 'งอกใหม่', pt: 'ทุกยูนิตฮีล 800 ตอนเริ่มเทิร์น (แรงขึ้นกลางเกมและเลทเกม)' },
      mage: { n: 'จอมเวท', one: 'จอมเวท', t: 'เวทที่ยิงข้ามโถงได้', pas: 'ธารเวท', pt: 'พลังงานเพิ่ม 10 ทุกเทิร์น' },
      dino: { n: 'ไดโนเสาร์', one: 'ไดโนเสาร์', t: 'สัตว์ร้ายโบราณ หนังแกร่งดั่งหิน', pas: 'หนังหนา', pt: 'นักรบทุกตัวรับดาเมจน้อยลง 200 ต่อครั้ง' },
      fish: { n: 'เลวีอาธาน', one: 'เลวีอาธาน', t: 'สัตว์ทะเลบรรพกาล จากยุคไดโนเสาร์', pas: 'กระแสน้ำวน', pt: 'ทุกยูนิตเดินเพิ่ม 1 ช่อง และว่ายข้ามทะเลเลือดได้' },
      fairy: { n: 'แฟรี่', one: 'แฟรี่', t: 'ปีกว่องไวและเวทป่าโบราณ', pas: 'พรแฟรี่', pt: 'นักรบทุกตัวหลบการโจมตีได้ 25%' },
    },
    KIND: {
      lord: { n: 'ลอร์ด' },
      b_core: { n: 'เน็กซัส', t: 'ถ้าแตก บ่อน้ำหยุดฮีลและสร้างอะไรไม่ได้อีก แต่ยังสู้ต่อได้จนกว่าลอร์ดจะตาย ตี 3,000 ทันทีที่ศัตรูเดินเข้าระยะ 3 ช่อง แล้วตี 3,000 ทุกรอบ แรงขึ้นในช่วงกลางเกมและเลทเกม', t2: 'ศัตรูที่ใกล้ที่สุด ยิงตัวที่บินได้ด้วย ดาเมจจริง ยืนหยัดครั้งสุดท้ายเมื่อเลือดต่ำกว่า 40% บ่อน้ำ: ยูนิตเราที่ยืน 6 ช่องรอบเน็กซัสฮีล 800 ทุกเทิร์น (กลางเกม 1,000 เลทเกม 1,400) และสร้างสิ่งก่อสร้างตรงนั้นไม่ได้' },
      b_barr: { n: 'ค่ายทหาร', t: 'ลานฝึก ทหารใหม่จะโผล่ข้างค่าย' },
      b_farm: { n: 'ยุ้งฉาง', t: 'อาหารเพิ่ม 30 ทุกเทิร์น' },
      b_power: { n: 'เตาหลอมวิญญาณ', t: 'พลังงานเพิ่ม 15 ทุกเทิร์น' },
      b_dragon: { n: 'ป้อมมังกร', t: 'ทอยได้ 5 หรือ 6 มังกรจะพ่นไฟเป็นแนว 5 ช่อง 5,000 ใช้พลังงาน 20' },
      b_dark: { n: 'บัลลังก์รัตติกาล', t: 'ศัตรูใน 15 ช่องรอบๆ ทำดาเมจน้อยลง 30%' },
      b_den: { n: 'รังอสูร', t: 'ทอยได้เท่าไร ฟักสกิตเตอร์ลิงเท่านั้น มีได้สูงสุด 6 ตัว' },
      b_spire: { n: 'ยอดหอดารา', t: 'ถล่ม 3 ช่องที่ใดก็ได้บนแผนที่ 2,000 ใช้พลังงาน 20 และพัก 1 รอบ' },
      b_tw_h: { n: 'หอธนู', t: 'ตี 1,800 ทันทีที่ศัตรูเดินเข้าระยะ 3 ช่อง แล้วตี 1,800 ทุกรอบ แรงขึ้นในช่วงกลางเกมและเลทเกม', t2: 'ศัตรูที่ใกล้ที่สุด ดาเมจจริง ยิงยูนิตที่บินอยู่ไม่ได้ ยืนหยัดครั้งสุดท้ายเมื่อเลือดต่ำกว่า 40%' },
      b_tw_d: { n: 'หอไฟนรก', t: 'ตี 1,800 ทันทีที่ศัตรูเดินเข้าระยะ 3 ช่อง แล้วตี 1,800 ทุกรอบ แรงขึ้นในช่วงกลางเกมและเลทเกม', t2: 'ศัตรูที่ใกล้ที่สุด ดาเมจจริง ยิงยูนิตที่บินอยู่ไม่ได้ ยืนหยัดครั้งสุดท้ายเมื่อเลือดต่ำกว่า 40%' },
      b_tw_a: { n: 'ป้อมปืนพลาสมา', t: 'ตี 1,800 ทันทีที่ศัตรูเดินเข้าระยะ 3 ช่อง แล้วตี 1,800 ทุกรอบ แรงขึ้นในช่วงกลางเกมและเลทเกม', t2: 'ศัตรูที่ใกล้ที่สุด ดาเมจจริง ยิงยูนิตที่บินอยู่ไม่ได้ ยืนหยัดครั้งสุดท้ายเมื่อเลือดต่ำกว่า 40%' },
      b_nest: { n: 'รังบรรพกาล', t: 'นักรบของคุณใน 4 ช่องรอบรัง ตีแรงขึ้น 30%' },
      b_reef: { n: 'แนวปะการังฟอสซิล', t: 'ตอนเริ่มเทิร์น คลื่นซัดศัตรูทุกตัวใน 4 ช่อง 1,600' },
      b_well: { n: 'บ่อจันทรา', t: 'ตอนเริ่มเทิร์น ลอร์ดฮีล 4,000 และนักรบใน 3 ช่องฮีล 1,600' },
      b_tw_z: { n: 'หอกระดูก', t: 'ตี 1,800 ทันทีที่ศัตรูเดินเข้าระยะ 3 ช่อง แล้วตี 1,800 ทุกรอบ แรงขึ้นในช่วงกลางเกมและเลทเกม', t2: 'ศัตรูที่ใกล้ที่สุด ดาเมจจริง ยิงยูนิตที่บินอยู่ไม่ได้ ยืนหยัดครั้งสุดท้ายเมื่อเลือดต่ำกว่า 40%' },
      b_tw_f: { n: 'หอแอมโมไนต์', t: 'ตี 1,800 ทันทีที่ศัตรูเดินเข้าระยะ 3 ช่อง แล้วตี 1,800 ทุกรอบ แรงขึ้นในช่วงกลางเกมและเลทเกม', t2: 'ศัตรูที่ใกล้ที่สุด ดาเมจจริง ยิงยูนิตที่บินอยู่ไม่ได้ ยืนหยัดครั้งสุดท้ายเมื่อเลือดต่ำกว่า 40%' },
      b_tw_y: { n: 'หอหนาม', t: 'ตี 1,800 ทันทีที่ศัตรูเดินเข้าระยะ 3 ช่อง แล้วตี 1,800 ทุกรอบ แรงขึ้นในช่วงกลางเกมและเลทเกม', t2: 'ศัตรูที่ใกล้ที่สุด ดาเมจจริง ยิงยูนิตที่บินอยู่ไม่ได้ ยืนหยัดครั้งสุดท้ายเมื่อเลือดต่ำกว่า 40%' },
      b_tw_m: { n: 'หอเวทมนตร์', t: 'ตี 1,800 ทันทีที่ศัตรูเดินเข้าระยะ 3 ช่อง แล้วตี 1,800 ทุกรอบ แรงขึ้นในช่วงกลางเกมและเลทเกม', t2: 'ศัตรูที่ใกล้ที่สุด ดาเมจจริง ยิงยูนิตที่บินอยู่ไม่ได้ ยืนหยัดครั้งสุดท้ายเมื่อเลือดต่ำกว่า 40%' },

      h_sup: { n: 'นักบวชสนาม', t: 'ฮีลพันธมิตรใน 2 ช่อง 2,400 ตอนเริ่มเทิร์น (แรงขึ้นกลางเกมและเลทเกม)' },
      h_mid: { n: 'บาทหลวงสงคราม', t: 'พันธมิตรใน 2 ช่องทำดาเมจเพิ่ม 30%' },
      h_carry: { n: 'นักธนูยาว', t: 'ระยะไกลที่สุดในเกม 6 ช่อง' },
      h_tank: { n: 'อัศวินโล่', t: 'ยักษ์ในชุดเกราะ ทุกการโจมตีใส่เขาลดลง 400' },
      h_jung: { n: 'ม้าสอดแนม', t: 'เดิน 2 เท่าของแต้มทอย พาพันธมิตรได้ 1 ตัว ยกเว้นอัศวินโล่' },

      d_sup: { n: 'แม่มดพิทักษ์', t: 'พันธมิตรใน 2 ช่องได้โล่ 3,200 ตอนเริ่มเทิร์น (แรงขึ้นกลางเกมและเลทเกม)' },
      d_mid: { n: 'อสูรพองพิษ', t: 'ตีแล้วติดพิษ 800 ต่อเทิร์น นาน 3 เทิร์น' },
      d_carry: { n: 'อสูรหอก', t: 'พุ่งหอกไกล 3 ช่อง' },
      d_tank: { n: 'ยักษ์ขุมนรก', t: 'เลือดมากที่สุดและตีหนักที่สุดในบรรดานักรบ ตีระยะประชิดเท่านั้น' },
      d_jung: { n: 'สุนัขนรก', t: 'วิ่ง 2 เท่าของแต้มทอย' },

      a_sup: { n: 'ราชินีสัญญาณ', t: 'พันธมิตรใน 3 ช่องตีไกลขึ้น 1 ช่อง' },
      a_mid: { n: 'จานบิน', t: 'บินข้ามทะเลเลือด ร่ายได้ไกล 3 ช่อง' },
      a_carry: { n: 'ทหารปืนเรย์', t: 'ยิงปืนเรย์ไกล 4 ช่อง' },
      a_tank: { n: 'ยักษ์กระดอง', t: 'ภูเขาแห่งพลังชีวิต แต่หมัดเบา' },
      a_jung: { n: 'สกิตเตอร์ลิง', t: 'วิ่ง 2 เท่าของแต้มทอย' },

      m_sup: { n: 'ปราชญ์สงคราม', t: 'ตีหนัก พันธมิตรข้างตัวฮีล 2,400 ทุกเทิร์น และตีไกลขึ้น 1 ช่อง (แรงขึ้นกลางเกมและเลทเกม)' },
      m_mid: { n: 'อัครจอมเวท', t: 'ระเบิดเผาศัตรูทุกตัวที่อยู่ข้างเป้าด้วย' },
      m_carry: { n: 'ศิษย์เวท', t: 'ยิงลูกเวทคมกริบทีละลูก ไกล 3 ช่อง' },
      m_tank: { n: 'โกเลมรูน', t: 'กำแพงเดินได้' },
      m_jung: { n: 'วิสป์', t: 'โจมตีไม่ได้ ลอยได้ 3 ช่องเสมอ ใช้ล่อและขวางทาง' },

      z_sup: { n: 'ผู้เฝ้ารัง', t: 'พันธมิตรข้างตัวฮีล 2,400 ทุกเทิร์น และตีแรงขึ้น 30% (แรงขึ้นกลางเกมและเลทเกม)' },
      z_mid: { n: 'เทอราโนดอน', t: 'บินข้ามทะเลเลือด เดิน 2 เท่าของแต้มทอย ตีไกล 2 ช่อง' },
      z_carry: { n: 'นักพ่นพิษ', t: 'พ่นพิษไกล 3 ช่อง พิษทำดาเมจ 800 ต่อเทิร์น นาน 3 เทิร์น' },
      z_tank: { n: 'แองคิโล', t: 'หางกระบองและหนังดั่งหิน ทุกการโจมตีใส่มันลดลง 800' },
      z_jung: { n: 'แรปเตอร์', t: 'วิ่ง 2 เท่าของแต้มทอย คริ 30%' },

      f_sup: { n: 'ผู้เฒ่าซีลาแคนท์', t: 'ฮีลพันธมิตรใน 3 ช่อง 2,400 ตอนเริ่มเทิร์น (แรงขึ้นกลางเกมและเลทเกม)' },
      f_mid: { n: 'แอมโมไนต์', t: 'ลอยข้ามทะเลเลือด เหล็กในมีโอกาส 35% ทำให้เป้ามึนงง 1 เทิร์น' },
      f_carry: { n: 'เพลซิโอซอร์', t: 'คอยาวฉกได้ไกล 4 ช่อง' },
      f_tank: { n: 'ดังเคิลออสเตียส', t: 'ปลาหุ้มเกราะ ขากรรไกรคมดั่งใบมีด ทุกการโจมตีใส่มันลดลง 400' },
      f_jung: { n: 'เมกาโลดอน', t: 'วิ่ง 2 เท่าของแต้มทอย ดาเมจ 2 เท่าใส่ศัตรูที่เลือดต่ำกว่าครึ่ง' },

      y_sup: { n: 'ภูตบุปผา', t: 'บินได้ ฮีลพันธมิตรใน 2 ช่อง 2,400 ตอนเริ่มเทิร์น (แรงขึ้นกลางเกมและเลทเกม)' },
      y_mid: { n: 'แฟรี่จันทรา', t: 'บินได้ ร่ายไกล 4 ช่อง พันธมิตรใน 2 ช่องตีไกลขึ้น 1 ช่อง' },
      y_carry: { n: 'พิกซีนักธนู', t: 'บินได้ ยิงไกล 5 ช่อง คริ 25%' },
      y_tank: { n: 'ทรีแอนต์', t: 'ต้นไม้เดินได้ ฟื้นพลังชีวิต 2,000 ตอนเริ่มเทิร์น (แรงขึ้นกลางเกมและเลทเกม)' },
      y_jung: { n: 'พิกซี', t: 'ตัวจิ๋วแต่ไว บินได้ และวิ่ง 2 เท่าของแต้มทอย' },

      c_hound: { n: 'สุนัขป่าดุร้าย', t: 'สัตว์ป่า มีค่า 120 ทอง กัดสวนทุกคนที่ยืนข้างมัน' },
      c_golem: { n: 'โกเลมตะไคร่', t: 'ผู้พิทักษ์ป่าโบราณ มีค่า 300 ทอง ตีหนักถ้าคุณยืนข้างมัน' },
    },
    GOODS: {
      die: { n: 'ลูกเต๋าต้องสาป', t: 'ทอยเต๋าเพิ่มอีกลูกในเทิร์นนี้ แต้มบวกเข้ากับการทอย เดินไกลขึ้น และทุก 6 แต้มได้อัลติเพิ่ม 1 ครั้ง ยูนิตยังตีได้เทิร์นละครั้ง สูงสุด 3 ลูกต่อเทิร์น และ 15 ลูกต่อเกม' },
      bomb: { n: 'ถังดินระเบิด', t: 'ขว้างได้ 3 ช่อง ระเบิด 9,000 สี่ลูกล้มนักรบที่ถึกที่สุดได้ โดนฝ่ายตัวเองด้วย แต่ไม่โดนลอร์ดหรือเซราฟีน' },
      potion: { n: 'ยาเลือด', t: 'ลอร์ดฮีล 6,000 (กลางเกม 8,400 เลทเกม 10,800)' },
      gate: { n: 'คัมภีร์ประตูโลหิต', t: 'ลอร์ดก้าวผ่านประตูโลหิตไปช่องว่างใดก็ได้ข้างสิ่งก่อสร้างของคุณ จบการเดินเทิร์นนั้นแต่ยังโจมตีได้ ใช้ได้ทุก 3 รอบ' },
      raid: { n: 'การโจมตีทางอากาศ', t: 'ปักเป้าช่องไหนก็ได้ในแมพ ยกเว้นช่องป้อมหรือเน็กซัส พอเริ่มเทิร์นถัดไปของคุณ ระเบิดตกใส่ศัตรูทุกตัวใน 2 ช่อง 6,000 แรงขึ้นกลางเกมและเลทเกม ลอร์ดโดนครึ่งเดียว สิ่งก่อสร้างไม่โดน ทุกคนเห็นเป้าล่วงหน้า' },
      feather: { n: 'ขนนกฟีนิกซ์', t: 'ถ้าลอร์ดตาย จะฟื้นข้างเน็กซัสด้วยเลือด 30% ขนนกไหม้หายเมื่อใช้ ใช้ไม่ได้ถ้าเน็กซัสแตกแล้ว ชิ้นเดียวต่อเกม' },
      dawn: { n: 'รุ่งอรุณครั้งที่สอง', t: 'ลอร์ดได้อัลติเพิ่ม 1 ครั้งในเทิร์นนี้ ไม่ว่าทอยได้เท่าไหร่ เฉพาะเลทเกม ชิ้นเดียวต่อเกม' },
    },
    ULT: {
      hlord: { n: 'ราชันพิฆาต', t: 'ฟันทุกช่องในแนวตรงหน้า 6,000 บวก 15% ของพลังชีวิตที่ศัตรูแต่ละตัวเหลืออยู่' },
      dlord: { n: 'สาปนิรันดร์', t: 'ศัตรู 1 ตัวใน 3 ช่อง นักรบตายทันที ลอร์ดเสียพลังชีวิต 1 ใน 4 ของที่เหลือ ใช้กับสิ่งก่อสร้างหรือเทวทูตไม่ได้' },
      mlord: { n: 'ประตูดารา', t: 'ลอร์ดและพันธมิตรใน 3 ช่องข้ามประตูไปที่ใดก็ได้ จากนั้นดาวตก: ศัตรูทุกตัวใน 2 ช่องรอบประตูโดน 6,800 (แรงขึ้นกลางเกมและเลทเกม) และมึนงง' },
      alord: { n: 'ลำแสงวงโคจร', t: 'ลำแสงปืนใหญ่กวาดทั้งแผนที่ ศัตรูทุกตัวโดน 1,600 (กลางเกม 2,400 เลทเกม 3,000)' },
      zlord: { n: 'กลืนกิน', t: 'คำรามสะเทือนโลก นักรบศัตรูทุกตัวใน 2 ช่องถูกกลืน และพลังชีวิตของมันฮีลลอร์ด ลอร์ดศัตรูใน 2 ช่องโดน 6,000 ศัตรูทุกตัวใน 3 ช่องมึนงง' },
      flord: { n: 'ฝนบรรพกาล', t: 'ฝนตกทั่วแผนที่ 3 เทิร์น นักรบและลอร์ดศัตรูทุกตัวเปียกฝน: 800 ต่อเทิร์นต่อชั้น ใช้ซ้ำเพื่อซ้อนชั้นและเริ่มฝนใหม่ ครบ 3 ชั้นน้ำท่วม 4,000 และตัวนั้นจะเปียกฝนไม่ได้อีก 1 รอบ' },
      ylord: { n: 'ปีกแฟรี่', t: 'ลอร์ดกางปีกบิน 3 เทิร์น บินข้ามทะเลเลือดและหลบการโจมตี 90% (กลางเกม 80% เลทเกม 70%) ไม่ติดมึนงง และหอเล็งไม่ได้' },
    },
    CLS: { /* Lord Ascendancy paths. role stays English (core.js reads it), tag is what the screen shows */
      /* human */
      h_bastion: { n: 'จอมพลปราการ', tag: 'ทลายป้อม · แทงก์', t1: 'พลังชีวิตลอร์ด +15% เกราะ +400 ป้อมและเน็กซัสยิงใส่ลอร์ดเบาลง 20%', un: 'แนวกระทุ้ง', ut: 'ราชันพิฆาตยาวสุด 6 ช่อง สิ่งก่อสร้างในแนวรับดาเมจเต็มแม้ไม่มีตัวแทงก์ บวก 10% ของพลังชีวิตเต็มของมัน เน็กซัสรับครึ่งเดียว',
        cn: 'ธงศึกล้อมเมือง', t2: 'ลอร์ดตีสิ่งก่อสร้างแรงขึ้น 50% นักรบเราใน 2 ช่องรอบลอร์ดตีสิ่งก่อสร้างแรงขึ้น 25%', good: 'เก่งเมื่อเจอป้อมและสายตั้งรับ', bad: 'แพ้ทางตัวยิงไกลที่วิ่งหนี และดาเมจที่ไม่สนเกราะ',
        hint: 'ราชันพิฆาต: แนวกระทุ้ง แตะแนวสีแดง ยาวสุด 6 ช่อง สิ่งก่อสร้างรับดาเมจเต็ม' },
      h_duelist: { n: 'นักดวลแห่งมงกุฎ', tag: 'แครี่ · นักฆ่า', t1: 'ลอร์ดทำดาเมจเพิ่ม 15% และติดคริติคอล 35% ของการโจมตี', un: 'แนวประหาร', ut: 'ราชันพิฆาตกิน 18% ของพลังชีวิตที่ศัตรูแต่ละตัวเหลือ แทน 15% ถ้าฆ่านักรบหรือลอร์ดได้ ลอร์ดเดินต่อได้อีก 3 ช่อง',
        cn: 'ปลงพระชนม์', t2: 'ลอร์ดตีลอร์ดศัตรูที่เลือดต่ำกว่าครึ่งแรงขึ้น 50% ทุกคริติคอลของลอร์ดฮีลตัวเอง 2,000', good: 'เก่งเมื่อเจอลอร์ดที่อยู่โดดเดี่ยวและแนวหลังบาง', bad: 'แพ้ทางแทงก์ที่ยืนขวางทาง และป้อม',
        hint: 'ราชันพิฆาต: แนวประหาร แตะแนวสีแดง ลอร์ดและศัตรูที่บาดเจ็บคุ้มที่สุด' },
      h_oath: { n: 'ผู้รักษาคำสาบาน', tag: 'ซัพพอร์ต · คุมเกม', t1: 'ต้นเทิร์น พันธมิตรใน 2 ช่องรอบลอร์ดฮีล 1,600 (แรงขึ้นกลางเกมและเลทเกม) เสบียงได้อาหารเพิ่มอีก 10', un: 'แนวสาบาน', ut: 'ราชันพิฆาตทำดาเมจศัตรูเบาลง 30% แต่พันธมิตรในแนวฮีล 8,700 (เลทเกม 11,400) และได้โล่ 4,000 เลือกแนวที่มีแต่พันธมิตรได้',
        cn: 'ธงศักดิ์สิทธิ์', t2: 'คำสาบานคุ้มภัยไกลถึง 3 ช่อง นักรบเราใน 3 ช่องรอบลอร์ดรับดาเมจจากนักรบและลอร์ดศัตรูน้อยลง 10%', good: 'เก่งเมื่อเจอการตอดและศึกยืดเยื้อ', bad: 'แพ้ทางสาปนิรันดร์และการระเบิดดาเมจที่ฆ่าก่อนฮีลทัน',
        hint: 'ราชันพิฆาต: แนวสาบาน แตะแนวที่มีศัตรูเพื่อโจมตี หรือแนวที่มีพันธมิตรเพื่อฮีลและให้โล่' },
      /* demon */
      d_tyrant: { n: 'ทรราชแห่งขุมนรก', tag: 'ทลายป้อม · แทงก์', t1: 'พลังชีวิตลอร์ด +15% สัญญาโลหิตฮีลลอร์ดเป็นสองเท่า ลอร์ดตีสิ่งก่อสร้างฮีลตัวเอง 1,200 (เลทเกม 1,520)', un: 'ทลายกำแพง', ut: 'สาปนิรันดร์ใช้กับหอศัตรูใน 3 ช่องได้ด้วย แต่ไม่ใช่เน็กซัส: หอเสีย 35% ของพลังชีวิตที่เหลือ ไม่ถูกลด 70% แม้ไม่มีตัวแทงก์ โล่ยืนหยัดครั้งสุดท้ายยังกันได้',
        cn: 'ไอกำมะถัน', t2: 'หอและเน็กซัสศัตรูใน 3 ช่องรอบลอร์ดยิงยูนิตของคุณเบาลง 25%', good: 'เก่งเมื่อเจอป้อมและสายตั้งรับ', bad: 'แพ้ทางตัวที่วิ่งหนีและนักฆ่าที่บินได้',
        hint: 'สาปนิรันดร์: ทลายกำแพง แตะศัตรูสีแดงหรือหอศัตรูใน 3 ช่อง' },
      d_covenant: { n: 'จอมเวทพันธสัญญา', tag: 'ซัพพอร์ต · คุมเกม', t1: 'ต้นเทิร์น พันธมิตรใน 2 ช่องรอบลอร์ดได้โล่ 2,000 (แรงขึ้นกลางเกมและเลทเกม) การโจมตีของลอร์ดทำให้นักรบติดพิษ 800 ต่อเทิร์น 3 เทิร์น', un: 'พันธสัญญาโลหิต', ut: 'สาปนิรันดร์ทำงานตามปกติ แล้วลอร์ดฮีล 3,000 และพันธมิตรใน 3 ช่องรอบเธอได้โล่ 4,640 (เลทเกม 6,080)',
        cn: 'บัลลังก์เคลื่อนที่', t2: 'ศัตรูใน 2 ช่องรอบลอร์ดทำดาเมจใส่ฝั่งคุณน้อยลง 20% ไม่ซ้อนกับบัลลังก์รัตติกาล', good: 'เก่งเมื่อเจอการบุกประชิดและนักฆ่า', bad: 'แพ้ทางการตอดจากระยะไกลและป้อม',
        hint: 'สาปนิรันดร์: พันธสัญญาโลหิต แตะศัตรูสีแดงใน 3 ช่อง พันธมิตรใกล้ลอร์ดได้โล่' },
      d_reaper: { n: 'ยมทูตเก็บวิญญาณ', tag: 'แครี่ · นักฆ่า', t1: 'สาปนิรันดร์ไกล 4 ช่อง ทุกการสังหารด้วยลอร์ดได้ทองเพิ่ม 100', un: 'เคียวลูกโซ่', ut: 'นักรบที่ตายจากสาปนิรันดร์ส่งคำสาปต่อไปยังนักรบศัตรูที่ใกล้ที่สุดใน 2 ช่อง: ถ้าเลือดต่ำกว่าครึ่งตายทันที ไม่งั้นโดน 8,000 ลอร์ดเสีย 30% ของพลังชีวิตที่เหลือ',
        cn: 'เก็บเกี่ยววิญญาณ', t2: 'ทุกนักรบที่ตายจากสาปนิรันดร์เป็น 1 วิญญาณ สูงสุด 5 แต่ละดวงให้ลอร์ดดาเมจ +5% และพลังชีวิต +2,000', good: 'เก่งเมื่อเจอกองทัพใหญ่และตัวอัญเชิญ', bad: 'แพ้ทางป้อม และนักรบที่ยืนกระจาย',
        hint: 'สาปนิรันดร์: เคียวลูกโซ่ แตะศัตรูสีแดงใน 4 ช่อง ถ้าฆ่าได้ คำสาปกระโดดไปหานักรบที่ใกล้ที่สุด' },
      /* beast */
      a_lance: { n: 'ผู้ทลายดารา', tag: 'ทลายป้อม' }, a_abduct: { n: 'นักลักพาตัว', tag: 'แครี่ · นักฆ่า' }, a_hive: { n: 'จิตแห่งรัง', tag: 'ซัพพอร์ต · ฝูง' },
      /* mage */
      m_rift: { n: 'ผู้พิทักษ์รอยแยก', tag: 'ทลายป้อม' }, m_blink: { n: 'ดาบดารา', tag: 'แครี่ · นักฆ่า' }, m_chrono: { n: 'จอมเวทกาลเวลา', tag: 'ซัพพอร์ต · คุมเกม' },
      /* dino */
      z_titan: { n: 'ไททัน', tag: 'ทลายป้อม · แทงก์' }, z_apex: { n: 'สุดยอดนักล่า', tag: 'แครี่ · นักฆ่า' }, z_nest: { n: 'มารดาแห่งรัง', tag: 'ซัพพอร์ต' },
      /* fish */
      f_tide: { n: 'ผู้ทลายคลื่น', tag: 'ทลายป้อม' }, f_abyss: { n: 'นักล่าห้วงลึก', tag: 'แครี่ · นักฆ่า' }, f_oracle: { n: 'ผู้หยั่งรู้กระแสน้ำ', tag: 'ซัพพอร์ต · คุมเกม' },
      /* fairy */
      y_briar: { n: 'ผู้พิทักษ์หนาม', tag: 'ทลายป้อม · แทงก์', t1: 'พลังชีวิตลอร์ด +15% ต้นเทิร์นลอร์ดฟื้นเลือด 2,520 (เลทเกม 3,240)', un: 'ป้อมหนาม', ut: 'แทนที่จะบิน ลอร์ดหยั่งราก 3 เทิร์น: เดินไม่ได้ รับดาเมจน้อยลง 50% รวมถึงจากหอและเน็กซัส และยังแทงก์ป้อมได้ ศัตรูที่ยืนติดเธอโดน 2,900 ตอนต้นเทิร์นของคุณ (เลทเกม 3,800)',
        cn: 'กำแพงหนาม', t2: 'ระหว่างหยั่งราก พันธมิตรใน 2 ช่องฮีล 1,500 ทุกเทิร์น และหอศัตรูใน 3 ช่องยิงยูนิตของคุณเบาลง 30%', good: 'เก่งเมื่อเจอป้อมและตัวที่พุ่งเข้าประชิด', bad: 'แพ้ทางสาปนิรันดร์ การวิ่งหนี และการโจมตีทางอากาศ',
        hint: 'ปีกแฟรี่: ป้อมหนาม แตะลอร์ดเพื่อหยั่งราก' },
      y_moon: { n: 'ดาบจันทรา', tag: 'แครี่ · นักฆ่า', t1: 'ลอร์ดหลบการโจมตีจากนักรบและลอร์ดได้ 25% ไม่รวมหอ เน็กซัส และคำสาป', un: 'จันทราประหาร', ut: 'ปีกแฟรี่อยู่ได้ 2 เทิร์น และระหว่างบินลอร์ดตีแรงขึ้น 40% และไม่สนเกราะ',
        cn: 'สุริยุปราคา', t2: 'การโจมตีครั้งแรกของลอร์ดหลังจันทราประหารจบเป็นคริติคอลเสมอ', good: 'เก่งเมื่อเจอลอร์ดที่อยู่โดดเดี่ยวและแทงก์ที่เชื่องช้า', bad: 'แพ้ทางป้อม การมึนงง และฝูงศัตรู',
        hint: 'ปีกแฟรี่: จันทราประหาร แตะลอร์ดเพื่อบินและตีแรงขึ้น' },
      y_queen: { n: 'ราชินีลานป่า', tag: 'ซัพพอร์ต', t1: 'นักรบใน 2 ช่องรอบลอร์ดหลบการโจมตีได้ 35% พันธมิตรที่ยืนติดลอร์ดฮีล 1,200 ทุกเทิร์น', un: 'แดนศักดิ์สิทธิ์', ut: 'ร่ายใส่พันธมิตรใน 3 ช่อง รวมลอร์ดด้วย: ไร้ใครแตะต้อง 2 เทิร์น ลอร์ด 3 เทิร์น พันธมิตรใน 2 ช่องรอบเป้าฮีล 3,000 นักรบที่ไร้ใครแตะต้องแทงก์ป้อมไม่ได้',
        cn: 'วงแหวนแฟรี่', t2: 'แดนศักดิ์สิทธิ์ทำให้พันธมิตรที่ยืนติดเป้าไร้ใครแตะต้อง 1 เทิร์นด้วย', good: 'เก่งเมื่อเจอนักฆ่าและสาปนิรันดร์', bad: 'แพ้ทางสายทลายป้อม: ใครรอดก็ไม่ช่วยถ้าป้อมพัง',
        hint: 'แดนศักดิ์สิทธิ์ แตะพันธมิตรใน 3 ช่องเพื่อให้ไร้ใครแตะต้อง' },
    },
  },
  text: {
    /* Lord Ascendancy */
    Ascension: 'เลือกสายลอร์ด', 'Mid game begins': 'เข้าสู่กลางเกม', 'Now, mid game': 'ได้ทันที กลางเกม', Ultimate: 'อัลติ', 'Not in this build yet': 'ยังไม่มีในเวอร์ชันนี้', Recommended: 'แนะนำ',
    'Look at the map': 'ดูแผนที่ก่อน', 'Choose your path': 'เลือกสายก่อน', 'Choose your path before you roll': 'เลือกสายก่อนทอย', Path: 'สาย', Capstone: 'พลังขั้นสุด', active: 'ใช้งานอยู่',
    Sanctuary: 'แดนศักดิ์สิทธิ์', Reaped: 'ถูกเก็บวิญญาณ', Rooted: 'หยั่งราก', Uprooted: 'หลุดจากราก', Moonstrike: 'จันทราประหาร', Sundered: 'ถูกทลาย', Thorns: 'หนาม', 'Paths revealed': 'เปิดเผยสายลอร์ด', 'Capstones awaken': 'พลังขั้นสุดตื่นแล้ว',
    'Ascension (Humans, Demons and Fairies in this build). At the start of your first turn in round 8 your Lord chooses a path before rolling: a passive and a new version of the ultimate at once, and a capstone from round 16. One choice for the whole game. The others see it from round 9. If your time runs out, the recommended path is chosen.': 'เลือกสายลอร์ด (มนุษย์ ปีศาจ และแฟรี่ในเวอร์ชันนี้) ตอนเริ่มเทิร์นแรกของรอบ 8 ลอร์ดเลือกสายก่อนทอย: ได้ความสามารถติดตัวและอัลติเวอร์ชันใหม่ทันที และพลังขั้นสุดตั้งแต่รอบ 16 เลือกได้ครั้งเดียวทั้งเกม คนอื่นเห็นสายของคุณตั้งแต่รอบ 9 ถ้าหมดเวลา ระบบเลือกสายที่แนะนำให้',
    /* start screen and seats */
    'Patch 4.0 · Beta test': 'Patch 4.0 · รุ่นทดสอบ (Beta)', 'Patch 4.0 is a beta test build: Lord Ascendancy paths are new and still being balanced': 'Patch 4.0 เป็นรุ่นทดสอบ: สายอาชีพลอร์ดยังใหม่และกำลังปรับสมดุล',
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
    Truce: 'พักรบ', 'The Curse feeds on every Nexus': 'คำสาปกัดกินเน็กซัสทุกแห่ง',
    Map: 'แผนที่', Overview: 'มุมกว้าง', 'Overview: see the whole map. The camera stops following turns (V)': 'มุมกว้าง: ดูทั้งแผนที่ กล้องจะไม่หันตามเทิร์น (V)', Mute: 'ปิดเสียง', Unmute: 'เปิดเสียง', Quit: 'ออก',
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
    'Kingsfall. Tap a red line to cleave it': 'ราชันพิฆาต แตะแนวสีแดงเพื่อฟันทั้งแนว',
    'Damnation. Tap a red enemy. A warrior dies, a Lord loses a quarter of its life': 'สาปนิรันดร์ แตะศัตรูสีแดง นักรบตายทันที ลอร์ดเสียเลือด 1 ใน 4',
    'Star Gate. Tap where your company should appear': 'ประตูดารา แตะจุดที่ให้กองทัพไปโผล่',
    'Orbital Ray. Tap any red enemy to fire': 'ลำแสงวงโคจร แตะศัตรูสีแดงตัวไหนก็ได้เพื่อยิง',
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
    'The Curse awakens': 'คำสาปตื่นแล้ว', 'Every Nexus bleeds 6% of its life each round. Lords are spared': 'เน็กซัสทุกแห่งเสียเลือด 6% ทุกรอบ ลอร์ดไม่โดน',
    '1,000 gold. Every warrior they have on the field now strikes twice as hard': '1,000 ทอง นักรบทุกตัวของพวกเขาในสนามตีแรงขึ้น 2 เท่า',
    'The Lord is dead. The whole warband crumbles to ash': 'ลอร์ดสิ้นแล้ว กองทัพทั้งหมดสลายเป็นเถ้า',
    'Their fountain runs dry and they can build no more. Slay their Lord to finish them': 'บ่อน้ำของพวกเขาเหือดแห้งและสร้างอะไรไม่ได้อีก ฆ่าลอร์ดเพื่อปิดฉาก',
    'The Phoenix Feather burns away. She stands beside the Nexus with 30% life': 'ขนนกฟีนิกซ์ไหม้หายไป ลอร์ดฟื้นข้างเน็กซัสด้วยเลือด 30%',
    'Second Dawn': 'รุ่งอรุณครั้งที่สอง', Relics: 'ของวิเศษ', 'Only one a game': 'ได้ชิ้นเดียวต่อเกม', 'Your Nexus has fallen': 'เน็กซัสของคุณแตกแล้ว', 'Late game only': 'เฉพาะเลทเกม',
    'Your Lord cannot use it now': 'ลอร์ดใช้ตอนนี้ไม่ได้', 'One Sky Raid a turn': 'การโจมตีทางอากาศได้เทิร์นละครั้ง', 'No free tile beside your buildings': 'ไม่มีช่องว่างข้างสิ่งก่อสร้างของคุณ',
    'The Phoenix Feather works by itself: if your Lord dies, she rises beside your Nexus': 'ขนนกฟีนิกซ์ทำงานเอง: ถ้าลอร์ดตาย จะฟื้นข้างเน็กซัส',
    'Tap a lit tile beside one of your buildings. Your Lord steps through the blood gate': 'แตะช่องที่สว่างข้างสิ่งก่อสร้างของคุณ ลอร์ดจะก้าวผ่านประตูโลหิต',
    'Tap any tile but a tower or Nexus. Bombs fall within 2 tiles of it at the start of your next turn. Structures take no damage': 'แตะช่องไหนก็ได้ ยกเว้นป้อมหรือเน็กซัส ระเบิดจะตกในรัศมี 2 ช่องตอนเริ่มเทิร์นถัดไปของคุณ สิ่งก่อสร้างไม่โดน',
    'Every Nexus bleeds 6% of its life each round. A Lord whose Nexus has fallen bleeds instead, a little more every round': 'เน็กซัสทุกแห่งเสียเลือด 6% ทุกรอบ ลอร์ดที่เน็กซัสแตกแล้วจะเสียเลือดแทน และหนักขึ้นทุกรอบ',
    'The Nexus is shattered. Everything they built dies with it': 'เน็กซัสแตกสลาย ทุกสิ่งที่สร้างไว้พังไปด้วย',
    /* floating texts and tags */
    Seraphine: 'เซราฟีน', 'The Two-Faced Angel': 'เทวทูตสองหน้า', 'Tap to skip': 'แตะเพื่อข้าม',
    'Three phases. Early game is rounds 1 to 7, mid game rounds 8 to 15, late game round 16 on. When a phase turns, every Lord and warrior gains life and attack (life keeps its percentage), and ultimates, towers and the Nexus hit harder. Heals, shields and regrowth grow with the life of whoever receives them.': 'เกมมี 3 ช่วง ต้นเกมคือรอบ 1 ถึง 7 กลางเกมคือรอบ 8 ถึง 15 เลทเกมคือตั้งแต่รอบ 16 เมื่อเข้าช่วงใหม่ ลอร์ดและนักรบทุกตัวได้เลือดและพลังโจมตีเพิ่ม (เลือดคงเปอร์เซ็นต์เดิม) และอัลติ หอ กับเน็กซัสตีแรงขึ้น ฮีล โล่ และการฟื้นเลือดก็แรงขึ้นตามเลือดของตัวที่ได้รับ',
    'Fountain. The 6 tiles around your Nexus heal your Lord and warriors standing there by 800 at the start of every player’s turn (1,000 in mid game, 1,400 in late game). Nothing can be built on them.': 'บ่อน้ำ 6 ช่องรอบเน็กซัสฮีลลอร์ดและนักรบของคุณที่ยืนอยู่ 800 ตอนเริ่มเทิร์นของผู้เล่นทุกคน (กลางเกม 1,000 เลทเกม 1,400) และสร้างสิ่งก่อสร้างตรงนั้นไม่ได้',
    'Early game': 'ต้นเกม', 'Mid game': 'กลางเกม', 'Late game': 'เลทเกม',
    'Every Lord and warrior grows tougher and hits harder. Ultimates, towers and the Nexus strike harder too': 'ลอร์ดและนักรบทุกตัวอึดขึ้นและตีแรงขึ้น อัลติ หอ และเน็กซัสก็แรงขึ้นด้วย',
    'The last age. Every Lord, warrior, ultimate, tower and Nexus reaches full power. From round 20 the Curse bleeds every Nexus': 'ยุคสุดท้าย ลอร์ด นักรบ อัลติ หอ และเน็กซัส แรงเต็มที่ ตั้งแต่รอบ 20 คำสาปจะกัดกินเน็กซัสทุกแห่ง',
    'Cannot be soaked yet': 'ยังเปียกฝนไม่ได้',
    'Last Stand': 'ยืนหยัดครั้งสุดท้าย', Curse: 'คำสาป', 'A structure below 40% life raises a shield of 20% of its life. For 3 rounds it takes 40% less damage and strikes twice as hard': 'สิ่งก่อสร้างที่เลือดต่ำกว่า 40% ยกโล่ 20% ของเลือดสูงสุด 3 รอบรับดาเมจน้อยลง 40% และตีแรงขึ้นเท่าตัว',
    Poisoned: 'ติดพิษ', Stunned: 'มึนงง', Dodged: 'หลบ', Untouchable: 'ไร้เทียมทาน', 'Fae Flight': 'ปีกแฟรี่', Flooded: 'น้ำท่วม',
    Devoured: 'ถูกกลืน', Damnation: 'สาปนิรันดร์', Critical: 'คริติคอล',
    /* shop */
    Base: 'ฐาน', Warband: 'กองทัพ', Supplies: 'เสบียง', Close: 'ปิด', Stats: 'สถิติ', Gold: 'ทอง', Damage: 'ดาเมจ', Kills: 'สังหาร', 'Lord life': 'เลือดลอร์ด',
    'Gold plus the price of every unit and structure': 'ทองรวมกับราคาของยูนิตและสิ่งก่อสร้างทั้งหมด', 'Gold in hand as each round opens': 'ทองในมือตอนเริ่มแต่ละรอบ',
    'Warriors alive, Lord not counted': 'นักรบที่ยังมีชีวิต ไม่นับลอร์ด', 'Total damage dealt to enemies so far': 'ดาเมจรวมที่ทำใส่ศัตรูจนถึงตอนนี้',
    'Enemies slain so far': 'ศัตรูที่สังหารได้จนถึงตอนนี้', 'Lord life as a share of its maximum': 'เลือดลอร์ดเป็นเปอร์เซ็นต์ของเลือดสูงสุด',
    'Dashed lines mark mid and late game': 'เส้นประคือจุดเริ่มกลางเกมและท้ายเกม', 'A crossed diamond marks where a Nexus fell': 'เครื่องหมายข้าวหลามตัดกากบาทคือจุดที่เน็กซัสแตก', Ultimate: 'อัลติ',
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
    'Every player has a Nexus and a Lord. Lose your Lord and you are out. Lose your Nexus and you fight on, but your fountain runs dry and you can build no more. The last side standing wins.': 'ผู้เล่นทุกคนมีเน็กซัสและลอร์ด ลอร์ดตายเมื่อไหร่คุณแพ้ทันที ถ้าเน็กซัสแตกยังสู้ต่อได้ แต่บ่อน้ำจะหยุดฮีลและสร้างอะไรเพิ่มไม่ได้อีก ฝ่ายสุดท้ายที่เหลือรอดคือผู้ชนะ',
    'Pick a race. Humans, Demons, Aliens, Mages, Dinosaurs, Leviathans and Fairies each have their own Lord, five warriors (Support, Mid, Carry, Tank, Jungle), a signature structure and a passive.': 'เลือกเผ่า มนุษย์ ปีศาจ เอเลียน จอมเวท ไดโนเสาร์ เลวีอาธาน และแฟรี่ ต่างมีลอร์ดของตัวเอง นักรบ 5 แบบ (ซัพพอร์ต มิด แครี่ แทงก์ ป่า) สิ่งก่อสร้างประจำเผ่า และพาสซีฟ',
    'Everyone starts with 1,000 gold. Turn pay depends on wealth: the side with the least gold, army, buildings and items combined gets the most (160, 120, 80, 40 with four players). Killing a warrior or a structure pays its full gold price. A Lord or a Nexus pays 500.': 'ทุกคนเริ่มด้วย 1,000 ทอง รายได้ต่อเทิร์นขึ้นกับความมั่งคั่ง: ฝ่ายที่ทอง กองทัพ สิ่งก่อสร้าง และไอเท็มรวมกันน้อยที่สุดได้มากที่สุด (160, 120, 80, 40 เมื่อเล่น 4 คน) ฆ่านักรบหรือทำลายสิ่งก่อสร้างได้ทองเต็มราคา ลอร์ดหรือเน็กซัสได้ 500',
    'Warriors cost gold and food. Granaries add food. Soul Furnaces add energy for signature structures.': 'นักรบใช้ทองและอาหาร ยุ้งฉางเพิ่มอาหาร เตาหลอมวิญญาณเพิ่มพลังงานให้สิ่งก่อสร้างประจำเผ่า',
    'You start with one War Camp. Recruits appear beside it and act from your next turn. Build near your own Nexus from the Shop.': 'เริ่มเกมมีค่ายทหาร 1 แห่ง ทหารใหม่โผล่ข้างค่ายและเริ่มขยับได้เทิร์นถัดไป สร้างสิ่งก่อสร้างใกล้เน็กซัสของคุณจากร้านค้า',
    'Roll the die. Every unit may walk up to that many tiles. Jungle units walk twice as far, but the Wisp always walks 3. No attacks in round 1.': 'ทอยเต๋า ทุกยูนิตเดินได้ไม่เกินแต้มนั้น ยูนิตป่าเดินได้ 2 เท่า แต่วิสป์เดิน 3 ช่องเสมอ รอบที่ 1 ห้ามโจมตี',
    'Throw a Cursed Die after your roll to add another die. Its number adds to the total walk, and every full 6 of the total is one more Lord ultimate. Every unit still attacks only once a turn. Up to 3 dice a turn, and you can buy 15 Cursed Dice a game; the shop shows how many are left.': 'หลังทอย ใช้ลูกเต๋าต้องสาปเพื่อเพิ่มเต๋าอีกลูก แต้มบวกเข้าระยะเดินรวม และทุก 6 แต้มได้อัลติของลอร์ดเพิ่ม 1 ครั้ง ทุกยูนิตยังตีได้เทิร์นละครั้ง สูงสุด 3 ลูกต่อเทิร์น และซื้อลูกเต๋าต้องสาปได้ 15 ลูกต่อเกม ร้านค้าบอกว่าเหลือกี่ลูก',
    'Your warband has no size limit.': 'กองทัพไม่จำกัดจำนวน',
    'Turn time': 'เวลาต่อเทิร์น',
    'Each player has 30, 60 or 90 seconds a turn (pick Turn time before the war begins). The clock pauses while the game is animating. When it runs out, the turn passes to the next player.': 'ผู้เล่นแต่ละคนมีเวลา 30, 60 หรือ 90 วินาทีต่อเทิร์น (เลือกเวลาต่อเทิร์นก่อนเริ่มเกม) นาฬิกาหยุดระหว่างแอนิเมชัน เมื่อหมดเวลา เทิร์นจะส่งต่อให้ผู้เล่นถัดไป',
    'Press Auto (or F) after rolling: every unit walks toward the nearest enemy and attacks the closest one in reach.': 'กดออโต้ (หรือ F) หลังทอย: ทุกยูนิตเดินเข้าหาศัตรูที่ใกล้ที่สุดและโจมตีตัวที่ใกล้ที่สุดในระยะ',
    'A unit attacks only within its range. One attack each turn, and attacking ends its walk.': 'ยูนิตโจมตีได้เฉพาะในระยะของมัน 1 ครั้งต่อเทิร์น และเมื่อโจมตีแล้วจะเดินต่อไม่ได้',
    'Every full 6 in your total is one Lord ultimate: 6 gives one, 12 gives two, 18 gives three. After an ultimate the Lord makes no normal attack that turn. Press the round ULT button.': 'ทุก 6 แต้มเต็มในแต้มรวมได้อัลติของลอร์ด 1 ครั้ง: 6 ได้ 1, 12 ได้ 2, 18 ได้ 3 ใช้อัลติแล้วลอร์ดตีปกติไม่ได้ในเทิร์นนั้น กดปุ่มอัลติทรงกลม',
    'Humans, Kingsfall cleaves a whole straight line for 6,000 plus 15% of the life each enemy has left. Demons, Damnation kills one enemy warrior within 3 tiles outright, or takes a quarter of the life an enemy Lord has left. Aliens, Orbital Ray hits every enemy lightly. Mages, Star Gate moves the Lord and allies within 3 tiles anywhere, then stars fall on every enemy within 2 tiles of the gate for 6,800 (more in mid and late game) and stun them. Dinosaurs, Devour eats every enemy warrior within 2 tiles and takes their life, hits enemy Lords within 2 for 6,000, and stuns every enemy within 3. Leviathans, Primordial Rain falls on the whole map for 3 turns: every enemy is soaked for 800 a turn per layer. Cast it again to stack a layer and restart the rain. 3 layers flood for 4,000, and that unit cannot be soaked again for 1 round; the blood sea turns into blue ocean until the rain stops. Fairies, Fae Flight lets the Lord fly for 3 turns, dodging 90% of hits (80% in mid game, 70% in late game).': 'มนุษย์: ราชันพิฆาตฟันทั้งแนวตรง 6,000 บวก 15% ของพลังชีวิตที่ศัตรูแต่ละตัวเหลืออยู่ ปีศาจ: สาปนิรันดร์ฆ่านักรบศัตรู 1 ตัวใน 3 ช่องทันที หรือลดพลังชีวิตลอร์ดศัตรู 1 ใน 4 ของที่เหลือ เอเลียน: ลำแสงวงโคจรยิงศัตรูทุกตัวเบาๆ จอมเวท: ประตูดาราย้ายลอร์ดและพันธมิตรใน 3 ช่องไปที่ใดก็ได้ แล้วดาวตกใส่ศัตรูทุกตัวใน 2 ช่องรอบประตู 6,800 (แรงขึ้นกลางเกมและเลทเกม) พร้อมทำให้มึนงง ไดโนเสาร์: กลืนกินกินนักรบศัตรูทุกตัวใน 2 ช่องและดูดพลังชีวิต ลอร์ดศัตรูใน 2 ช่องโดน 6,000 และศัตรูทุกตัวใน 3 ช่องมึนงง เลวีอาธาน: ฝนบรรพกาลตกทั่วแผนที่ 3 เทิร์น ศัตรูทุกตัวเปียกฝน 800 ต่อเทิร์นต่อชั้น ใช้ซ้ำเพื่อซ้อนชั้นและเริ่มฝนใหม่ ครบ 3 ชั้นน้ำท่วม 4,000 และตัวนั้นเปียกฝนไม่ได้อีก 1 รอบ ทะเลเลือดกลายเป็นมหาสมุทรสีฟ้าจนฝนหยุด แฟรี่: ปีกแฟรี่ให้ลอร์ดบิน 3 เทิร์น หลบการโจมตี 90% (กลางเกม 80% เลทเกม 70%)',
    'The Powder Keg costs 300 gold and deals 9,000 in a blast. Four of them fell the toughest warrior. It hits your own side too, but never a Lord or Seraphine.': 'ถังดินระเบิดราคา 300 ทอง ระเบิด 9,000 สี่ลูกล้มนักรบที่ถึกที่สุดได้ โดนฝ่ายตัวเองด้วย แต่ไม่โดนลอร์ดหรือเซราฟีน',
    'The Scout Rider can carry one ally except a Tank. Stand beside the ally, press RIDE, then press DROP to set them down. Or choose any unit and tap a Rider standing beside it to climb on. If the Rider dies, the passenger survives.': 'ม้าสอดแนมพาพันธมิตรได้ 1 ตัว ยกเว้นแทงก์ ยืนข้างพันธมิตร กดขี่ แล้วกดลงเพื่อวางลง หรือเลือกยูนิตใดก็ได้แล้วแตะม้าสอดแนมที่ยืนข้างๆ เพื่อขึ้นขี่ ถ้าม้าตาย ผู้โดยสารยังรอด',
    'Support auras do not stack. Heals and shields arrive at the start of your turn. Plague Bloat poison lasts 3 turns.': 'ออร่าซัพพอร์ตไม่ซ้อนกัน ฮีลและโล่มาตอนเริ่มเทิร์น พิษของอสูรพองพิษอยู่ 3 เทิร์น',
    'The glowing middle pays 150 gold at the start of your turn while your Lord stands inside it, for the first 5 rounds.': 'ใจกลางที่เรืองแสงจ่าย 150 ทองตอนเริ่มเทิร์น ถ้าลอร์ดยืนอยู่ข้างใน ตลอด 5 รอบแรก',
    'Feral Hounds (120 gold) and Moss Golems (300 gold) live in camps around the map. Kill them for gold. They bite back at anything that ends a round beside them, and return 3 rounds after they die.': 'สุนัขป่าดุร้าย (120 ทอง) และโกเลมตะไคร่ (300 ทอง) อยู่ตามแคมป์รอบแผนที่ ฆ่าเพื่อรับทอง มันจะกัดสวนทุกตัวที่จบรอบข้างมัน และเกิดใหม่ 3 รอบหลังตาย',
    'In round 6 Seraphine, the Two-Faced, rises in the middle and the middle stops paying. After every round she walks up to 4 tiles toward the nearest warrior, or wanders the hall, and burns everything within 2 tiles of her. Slay her for 1,000 gold. Every warrior you have on the field then deals double damage.': 'รอบที่ 6 เซราฟีน เทวทูตสองหน้า ตื่นขึ้นกลางโถง และใจกลางเลิกจ่ายทอง หลังจบทุกรอบ เธอเดินได้ถึง 4 ช่องเข้าหานักรบที่ใกล้ที่สุด หรือเดินวนในโถง และเผาทุกสิ่งใน 2 ช่องรอบตัว ฆ่าเธอได้ 1,000 ทอง และนักรบทุกตัวของคุณในสนามจะทำดาเมจ 2 เท่า',
    'Every race can build up to 2 towers near its Nexus for 250 gold. A tower hits 1,800 and the Nexus hits 3,000 the moment an enemy walks within 3 tiles, then again every round (not in round 1). Both grow stronger in mid and late game. Extra rules: they aim at the nearest enemy within 3 tiles, and the damage is true damage, which ignores armor and shields. Towers cannot hit flying units; the Nexus can. A blow on a tower or Nexus from outside its 3-tile range deals 70% less unless one of your units stands inside the range to tank it. Below 40% life a tower or Nexus makes a Last Stand, once a game: a shield of 20% of its life, and for 3 rounds it takes 40% less damage and hits twice as hard.': 'ทุกเผ่าสร้างหอได้สูงสุด 2 หอใกล้เน็กซัส ราคา 250 ทอง หอตี 1,800 และเน็กซัสตี 3,000 ทันทีที่ศัตรูเดินเข้าระยะ 3 ช่อง แล้วตีซ้ำทุกรอบ (ยกเว้นรอบที่ 1) และแรงขึ้นในช่วงกลางเกมและเลทเกม กฎเสริม: ยิงศัตรูที่ใกล้ที่สุดในระยะ 3 ช่อง เป็นดาเมจจริง ไม่สนเกราะและโล่ หอยิงยูนิตที่บินอยู่ไม่ได้ แต่เน็กซัสยิงได้ การโจมตีหอหรือเน็กซัสจากนอกระยะ 3 ช่องจะลดลง 70% เว้นแต่มียูนิตฝั่งคุณยืนแท้งค์อยู่ในระยะ เมื่อเลือดต่ำกว่า 40% หอหรือเน็กซัสจะยืนหยัดครั้งสุดท้าย ได้ครั้งเดียวต่อเกม: โล่ 20% ของเลือดสูงสุด และ 3 รอบรับดาเมจน้อยลง 40% และตีแรงขึ้นเท่าตัว',
    'Dragon Keep (Humans) burns 5 tiles on a roll of 5 or 6. Throne of Night (Demons) weakens nearby enemies by 30%. Brood Hive (Aliens) hatches Skitterlings. Star Spire (Mages) strikes any 3 tiles.': 'ป้อมมังกร (มนุษย์) เผา 5 ช่องเมื่อทอยได้ 5 หรือ 6 บัลลังก์รัตติกาล (ปีศาจ) ทำให้ศัตรูใกล้ๆ อ่อนลง 30% รังอสูร (เอเลียน) ฟักสกิตเตอร์ลิง ยอดหอดารา (จอมเวท) ถล่ม 3 ช่องที่ใดก็ได้',
    'Tap your unit, then a teal tile to move or a red target to attack. With a mouse, drag a box to command several units. Press A or All for the whole warband.': 'แตะยูนิตของคุณ แล้วแตะช่องสีฟ้าเพื่อเดิน หรือเป้าสีแดงเพื่อโจมตี ถ้าใช้เมาส์ ลากกรอบเพื่อสั่งหลายยูนิต กด A หรือ "ทุกตัว" เพื่อเลือกทั้งกองทัพ',
    'Drag with the right button or use the arrow keys to move the camera. On a touch screen, drag with one finger.': 'ลากด้วยปุ่มขวาหรือใช้ปุ่มลูกศรเพื่อเลื่อนกล้อง บนจอสัมผัส ลากด้วยนิ้วเดียว',
    'From round 20 the Curse makes every Nexus bleed 6% of its life each round. A Lord whose Nexus has fallen bleeds instead: 10% of her life, then 5% more every round.': 'ตั้งแต่รอบที่ 20 คำสาปทำให้เน็กซัสทุกแห่งเสียเลือด 6% ของพลังชีวิตทุกรอบ ลอร์ดที่เน็กซัสแตกไปแล้วจะเสียเลือดแทน เริ่ม 10% แล้วเพิ่มอีก 5% ทุกรอบ',
    'Relics, in the Shop: Blood Gate Scroll (600) sends your Lord to any free tile beside one of your buildings, once every 3 rounds. Sky Raid (500) marks any tile except a tower or Nexus; at the start of your next turn every enemy within 2 tiles takes 6,000 (more in mid and late game, half on Lords, none on structures). Phoenix Feather (700) raises your Lord once beside your Nexus with 30% life. Second Dawn (900, late game) gives one more ultimate this turn. Feather and Dawn: one each a game.': 'ของวิเศษในร้าน: คัมภีร์ประตูโลหิต (600) ส่งลอร์ดไปช่องว่างข้างสิ่งก่อสร้างของคุณ ใช้ได้ทุก 3 รอบ การโจมตีทางอากาศ (500) ปักเป้าช่องไหนก็ได้ ยกเว้นช่องป้อมหรือเน็กซัส พอเริ่มเทิร์นถัดไปศัตรูทุกตัวใน 2 ช่องโดน 6,000 (แรงขึ้นกลางเกมและเลทเกม ลอร์ดโดนครึ่งเดียว สิ่งก่อสร้างไม่โดน) ขนนกฟีนิกซ์ (700) ชุบลอร์ดหนึ่งครั้งข้างเน็กซัสด้วยเลือด 30% รุ่งอรุณครั้งที่สอง (900 เลทเกม) ให้อัลติเพิ่ม 1 ครั้งในเทิร์นนั้น ขนนกและรุ่งอรุณได้อย่างละชิ้นต่อเกม',
  },
  re: [
    /* Lord Ascendancy */
    [/^One choice for the whole game\. The others see your path at the start of round (\d+)$/, 'เลือกได้ครั้งเดียวทั้งเกม คนอื่นจะเห็นสายของคุณตอนต้นรอบ $1'],
    [/^(.+), choose your Lord's path$/, (w, a) => `${pn(a)} เลือกสายของลอร์ด`],
    [/^Round (\d+) capstone$/, 'พลังขั้นสุดรอบ $1'], [/^from round (\d+)$/, 'ตั้งแต่รอบ $1'], [/^Souls (\d) of 5$/, 'วิญญาณ $1/5'], [/^Soul ×(\d)$/, 'วิญญาณ ×$1'],
    [/^Path chosen\. Revealed in round (\d+)$/, 'เลือกสายแล้ว เปิดเผยในรอบ $1'],
    [/^(.+) swore the oath over (\d+) allies$/, (w, a, n) => `${who(a)} ให้คำสาบานคุ้มครองพันธมิตร ${n} ตัว`], [/^(.+) sundered (.+)$/, (w, a, b) => `${who(a)} ทลาย${who(b)}`],
    [/^(.+) sealed a blood covenant$/, (w, a) => `${who(a)} ทำพันธสัญญาโลหิต`], [/^(.+) took root$/, (w, a) => `${who(a)} หยั่งราก`], [/^(.+) pulls free of her roots$/, (w, a) => `${who(a)} หลุดจากราก`],
    [/^Last Stand: shield ([\d,]+), (\d+) rounds? left$/, 'ยืนหยัดครั้งสุดท้าย: โล่ $1 เหลือ $2 รอบ'],
    [/^(.+) makes a Last Stand$/, (w, a) => `${who(a)} ยืนหยัดครั้งสุดท้าย`], [/^(.+)'s Last Stand fades$/, (w, a) => `การยืนหยัดของ${who(a)}หมดลง`],
    [/^(\d+) sec$/, '$1 วิ'],
    /* player names alone: tags, banners, panels */
    [/^(Player|Bot) (\d+)$/, (w, a, n) => pn(w)],
    [/^Name of player (\d+)$/, 'ชื่อผู้เล่น $1'],
    /* top bar */
    [/^Round (\d+) to (\d+)$/, "รอบ $1 ถึง $2"],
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
    [/^(.+) has fallen$/, (w, a) => `${pn(a)} ล่มสลายแล้ว`],
    [/^(.+)'s Nexus is shattered$/, (w, a) => `เน็กซัสของ${pn(a)}แตกสลาย`], [/^(.+)'s Lord rises again$/, (w, a) => `ลอร์ดของ${pn(a)}ฟื้นคืนชีพ`],
    [/^(.+)'s Lord gains one more ultimate this turn$/, (w, a) => `ลอร์ดของ${pn(a)}ได้อัลติเพิ่ม 1 ครั้งในเทิร์นนี้`],
    [/^(.+) stepped through a blood gate$/, (w, a) => `${who(a)}ก้าวผ่านประตูโลหิต`], [/^(.+) called a Sky Raid$/, (w, a) => `${pn(a)} เรียกการโจมตีทางอากาศ`],
    [/^The gate opens again in round (\d+)$/, 'ประตูเปิดได้อีกครั้งในรอบ $1'], [/^Nexus fell in round (\d+)$/, 'เน็กซัสแตกรอบ $1'], [/^Out in round (\d+)$/, 'ตกรอบรอบ $1'],
    [/^(.+): Nexus fell in round (\d+)$/, (w, a, r) => `${pn(a)}: เน็กซัสแตกรอบ ${r}`],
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
    /* "B0: <path> · B1: <path>" on the reveal and capstone banners (path names are Thai already) */
    [/^[^:·]+: [^:·A-Za-z]+( · [^:·]+: [^:·A-Za-z]+)*$/, w => w.split(' · ').map(x => { const i = x.lastIndexOf(': '); return pn(x.slice(0, i)) + ': ' + x.slice(i + 2) }).join(' · ')],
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
