#!/usr/bin/env python3
"""Build the Blood Isles Patch 4.0 Beta notes deck (HTML; make.sh prints it to PDF with headless Chrome).
usage: gen.py BUILD_DIR OUT.html SIM40_DIR
BUILD_DIR holds en.json / th.json (dump.js on the live core.js, English and Thai) and img/ (img.py).
SIM40_DIR holds f*.out (4-bot games, every seat on a forced path) and o*.out (same seeds, Ascendancy off),
one JSON line per game: {seed, rc, cls, end, win, err}. Every path text and constant on the slides comes from
those files; only the wording around them lives here. Style and helpers follow tools/patchnotes/gen.py (3.2)."""
import json, math, os, sys, glob, base64, statistics as st, collections as C

P = os.path.dirname(os.path.abspath(__file__))
P32 = os.path.join(P, '..', 'patchnotes')          # fonts, deck.css shared with the 3.2 notes
B, OUT, SIM = sys.argv[1], sys.argv[2], sys.argv[3]
EN = json.load(open(f'{B}/en.json'))
TH = json.load(open(f'{B}/th.json'))
CE, CT = EN['CLS'], TH['CLS']
f = lambda n: '—' if n is None else f'{round(n):,}'

RC = ['human', 'demon', 'beast', 'mage', 'dino', 'fish', 'fairy']
RTH = TH['RACE']                                    # Thai race names as the game shows them
REN = {'human': 'Humans', 'demon': 'Demons', 'beast': 'Aliens', 'mage': 'Mages', 'dino': 'Dinosaurs', 'fish': 'Leviathans', 'fairy': 'Fairies'}
ROLE_ORD = ['Siege', 'Assassin', 'Support']
ROLE_TH = {'Siege': 'ทลายป้อม', 'Assassin': 'นักฆ่า', 'Support': 'ซัพพอร์ต'}
ROLE_COL = {'Siege': '#e07a3a', 'Assassin': '#d9483b', 'Support': '#5fb7a0'}
paths = lambda rc: sorted([k for k in CE if CE[k]['rc'] == rc], key=lambda k: ROLE_ORD.index(CE[k]['role']))
ULTOF = {rc: TH['ULT'][EN['ULTK'][rc]] for rc in RC}
PICK, TOP = EN['ASC_PICK'], EN['ASC_TOP']

# ---------- sims ----------
def load(pat):
    R = []
    for p in sorted(glob.glob(f'{SIM}/{pat}')):
        for l in open(p):
            if l.startswith('{'):
                try: R.append(json.loads(l))
                except ValueError: pass
    return R
SF, SO = load('f*.out'), load('o*.out')
def rate(G, key):
    seat, win = C.Counter(), C.Counter()
    for g in G:
        for i, rc in enumerate(g['rc']):
            k = key(g, i); seat[k] += 1; win[k] += (g['win'] == i)
    return {k: (win[k], seat[k]) for k in seat}
PR = rate(SF, lambda g, i: g['cls'][i])            # per path (forced)
RF = rate(SF, lambda g, i: g['rc'][i])             # per race, paths on
RO = rate(SO, lambda g, i: g['rc'][i])             # per race, paths off
pct = lambda kn: 100 * kn[0] / kn[1] if kn and kn[1] else None
se = lambda n: 100 * math.sqrt(.25 * .75 / n) if n else 0

# Chrome's Thai line breaker does not know game loanwords and splits them mid-word ("ดาเม|จ", "คริติค|อล"), and CSS keep-all
# is ignored for Thai. Thai text puts spaces between phrases, so every space-free run that holds Thai is kept whole instead
import re
_thai = re.compile('[\u0e00-\u0e7f]')
LOAN = sorted({'ดาเมจ', 'คริติคอล', 'แทงก์', 'เน็กซัส', 'สาปนิรันดร์', 'เลทเกม', 'กลางเกม', 'เทิร์น', 'ลอร์ด', 'อัลติ', 'แรปเตอร์', 'สกิตเตอร์ลิง'} |
              {CT[k][x] for k in CT for x in ('n', 'un', 'cn')}, key=len, reverse=True)
_loan = re.compile('|'.join(map(re.escape, LOAN)))
def _run(w):
    if not _thai.search(w): return w
    if len(w) <= 40: return f'<span class="nb">{w}</span>'
    return _loan.sub(lambda m: f'<span class="nb">{m.group(0)}</span>', w)  # too long to keep whole: keep only the loanwords whole
def _runs(t):
    t = re.sub(r'(\d) (?=ช่อง|เทิร์น|รอบ|ตัว|ชั้น|ทอง|วิญญาณ)', '\\1\u00a0', t)  # keep a number with its unit
    return re.sub(r'[^ \t\n]+', lambda m: _run(m.group(0)), t)
def nb(html): return re.sub(r'(^|>)([^<>]+)(?=<|$)', lambda m: m.group(1) + _runs(m.group(2)), html)
# ---------- building blocks (same classes as the 3.2 deck) ----------
def tag(t): return f'<div class="tag">{t}</div>'
slides = []
def slide(body, cls=''):
    if '<svg' not in body: body = nb(body)
    slides.append(f'<section class="slide {cls}">{body}<div class="pn">{len(slides) + 1}</div></section>' if cls != 'cover' else f'<section class="slide cover">{body}</section>')
def head(t, title, sub=''): return f'{tag(t)}<h1>{title}</h1>' + (f'<p class="sub">{sub}</p>' if sub else '')
def table(cols, rows, cls=''):
    h = ''.join(f'<th>{c}</th>' for c in cols)
    b = ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows)
    return f'<table class="{cls}"><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table>'
def card(k, t, b, c=''): return f'<div class="card {c}"><div class="ck">{k}</div><div class="ct">{t}</div><div class="cb">{b}</div></div>'
def b64(p, mime='image/jpeg'): return f'data:{mime};base64,' + base64.b64encode(open(p, 'rb').read()).decode()
def img(path, ph):
    p = f'{B}/img/{path}_{ph}.jpg'
    return b64(p) if os.path.exists(p) else None
def rolechip(k): r = CE[k]['role']; return f'<span class="rchip" style="--c:{ROLE_COL[r]}">{CT[k]["tag"]}</span>'

# 1 cover
cov = ''.join(f'<div style="background-image:url({img(k, "top")})"></div>' for k in ['d_reaper', 'm_blink', 'h_duelist', 'y_queen'] if img(k, 'top'))
slide(f'''<div class="cover-strip">{cov}</div><div class="cover-fade"></div>
<div class="cover-txt">{tag('PATCH NOTES')}<span class="beta">รุ่นทดสอบ (Beta)</span><div class="big">Blood Isles</div><div class="ver">Patch 4.0 Beta · Lord Ascendancy</div>
<div class="tl">เลือกสายลอร์ด 21 สาย ทุกเผ่า เผ่าละ 3 สาย · ความสามารถติดตัว · อัลติเวอร์ชันใหม่ · พลังขั้นสุด · เอฟเฟกต์ใหม่ทุกสาย · สถิติจากเกมบอท</div></div>''', 'cover')

# 2 how it works
steps = [(f'รอบ {PICK}', 'การ์ดสาย 3 ใบขึ้นจอ', f'ตั้งแต่รอบ {PICK} (กลางเกม) การ์ด 3 ใบขึ้นในเทิร์นของคุณ เลือกเลย หรือกด<b>ข้ามไปก่อน</b> แล้วกดปุ่ม<b>เลือกสาย</b>เทิร์นไหนก็ได้ เลือกแล้วได้<b>ความสามารถติดตัว</b>และ<b>อัลติเวอร์ชันใหม่</b>ทันที ทอยได้โดยไม่ต้องเลือกก่อน'),
         ('รอบถัดไป', TH['T']['Paths revealed'], 'คนอื่นเห็นสายของคุณตอนต้นรอบถัดจากที่เลือก ป้ายประกาศขึ้นพร้อมเอฟเฟกต์เลือกสาย'),
         (f'รอบ {TOP}', TH['T']['Capstones awaken'], f'ตั้งแต่รอบ {TOP} (เลทเกม) ได้<b>พลังขั้นสุด</b>ของสายเพิ่มอีกชั้น ถ้าเลือกสายตั้งแต่รอบ {TOP} ได้ทันที')]
tl = ''.join(f'<div class="ast"><div class="ar">{a}</div><div class="at">{b}</div><div class="ab">{c}</div></div>' for a, b, c in steps)
slide(head('ASCENDANCY', 'เลือกสายลอร์ดทำงานอย่างไร', 'เลือกได้ครั้งเดียวทั้งเกม · 3 สายต่อเผ่า: ทลายป้อม / นักฆ่า / ซัพพอร์ต') + f'<div class="atl">{tl}</div>' +
    '<div class="grid3" style="margin-top:16px">' +
    card('ได้อะไร', 'ติดตัว + อัลติใหม่ + ขั้นสุด', f'<b>ติดตัว</b> ทำงานตลอดตั้งแต่เลือก<br><b>อัลติ</b> อัลติเดิมของเผ่าได้ผลใหม่ (ชื่อใหม่) ยังต้องทอยได้ 6 เหมือนเดิม<br><b>ขั้นสุด</b> ตั้งแต่รอบ {TOP}', 'sm') +
    card('กติกาที่ล็อกไว้', 'คำสาปไม่ลด · เน็กซัสรับไม่เกินครึ่ง', f'ไม่มีสายไหนลดดาเมจคำสาป<br>ท่าของสายที่ไม่โดนกฎไม่มีแท้งค์ ตีเน็กซัสได้ไม่เกิน {round(EN["NEX_NOCUT"] * 100)}%<br>ฮีลจากสายบนลอร์ดรวมไม่เกิน {f(EN["CLS_HEAL"])} ต่อรอบ (ไม่นับบ่อน้ำ ยาเลือด และฮีลเดิมของเผ่า)', 'sm') +
    card('ผู้เล่น & บอท', 'ข้ามได้ ไม่บังคับ', 'การ์ดบอกจุดเด่น จุดอ่อน วิธีใช้ และสายที่แนะนำ หมดเวลาแล้วระบบไม่เลือกให้<br>บอทเลือกเองตอนรอบ 8 ตามสถานการณ์ในสนาม', 'sm') + '</div>' +
    f'<div class="note" style="margin-top:16px">{TH["T"][next(k for k in TH["T"] if k.startswith("Ascension (every"))]}</div>' +
    f'<p class="foot">ค่าคงที่จาก core.js: ASC_PICK = รอบ {PICK}, ASC_TOP = รอบ {TOP}, CLS_HEAL = {f(EN["CLS_HEAL"])}, NEX_NOCUT = {EN["NEX_NOCUT"]:g} · เซฟเก่าจาก 3.2 เล่นต่อได้ด้วยกฎเดิม (ไม่มีสายลอร์ด) · ข้อความทั้งหมดในเล่มดึงจากภาษาไทยในเกม (lang-th.js)</p>')

# 3 the 21 paths at a glance
rows = []
for rc in RC:
    rows.append([f'<b>{RTH[rc]}</b><div class="dim sm">{REN[rc]} · อัลติ {ULTOF[rc]}</div>'] +
                [f'<b>{CT[k]["n"]}</b> <span class="dim">{CE[k]["n"]}</span><div class="sm">อัลติ: {CT[k]["un"]} · ขั้นสุด: {CT[k]["cn"]}</div>' for k in paths(rc)])
slide(head('ASCENDANCY', '21 สายในหน้าเดียว', 'แต่ละเผ่ามีครบ 3 บทบาท ชื่ออัลติใหม่และพลังขั้นสุดของแต่ละสาย') +
    table(['เผ่า', f'<span style="color:{ROLE_COL["Siege"]}">ทลายป้อม (Siege)</span>', f'<span style="color:{ROLE_COL["Assassin"]}">นักฆ่า (Assassin)</span>', f'<span style="color:{ROLE_COL["Support"]}">ซัพพอร์ต (Support)</span>'], rows, 'glance'))

# 4-10 one slide per race
for rc in RC:
    cols = []
    for k in paths(rc):
        t, e = CT[k], CE[k]
        u, tp = img(k, 'ult'), img(k, 'top')
        pics = (f'<div class="pics">' + (f'<div class="pu" style="background-image:url({u})"><span>อัลติ</span></div>' if u else '') +
                (f'<div class="pt" style="background-image:url({tp})"><span>ขั้นสุด</span></div>' if tp else '') + '</div>')
        cols.append(f'''<div class="pc">{pics}<div class="pnm">{rolechip(k)}<b>{t["n"]}</b> <span class="en">{e["n"]}</span></div>
<div class="ps"><div class="pl">ติดตัว · รอบ {PICK}</div><div class="pb">{t["t1"]}</div></div>
<div class="ps"><div class="pl">อัลติ: {t["un"]}</div><div class="pb">{t["ut"]}</div></div>
<div class="ps"><div class="pl">ขั้นสุด · รอบ {TOP}: {t["cn"]}</div><div class="pb">{t["t2"]}</div></div>
<div class="gb"><span class="good">▲ {t["good"]}</span><span class="bad">▼ {t["bad"]}</span></div></div>''')
    slide(f'<div class="rhead">{tag(REN[rc].upper())}<h1>{RTH[rc]}</h1><span class="rsub">อัลติเผ่า: {ULTOF[rc]} · ภาพ: ฉากอัลติใหม่ และฉากพลังขั้นสุด</span></div><div class="p3">{"".join(cols)}</div>', 'race')

# 11 sims
def bars(items, w, rh, vmax=60, label_w=210, pad_top=22):
    """items: (label, k, n, color, sub) ; draws a win-rate bar per item with a 25% fair line and a ±5 band"""
    h = pad_top + rh * len(items) + 30
    x0, cw = label_w, w - label_w - 92
    X = lambda v: x0 + cw * v / vmax
    o = [f'<svg viewBox="0 0 {w} {h}" width="{w}" height="{h}" class="chart">',
         f'<rect x="{X(20):.1f}" y="{pad_top - 6}" width="{X(30) - X(20):.1f}" height="{rh * len(items) + 6}" fill="rgba(232,176,74,.08)"/>']
    for t in range(0, vmax + 1, 10):
        o.append(f'<line x1="{X(t):.1f}" y1="{pad_top - 6}" x2="{X(t):.1f}" y2="{pad_top + rh * len(items)}" stroke="#2a2a30"/><text x="{X(t):.1f}" y="{pad_top + rh * len(items) + 16}" text-anchor="middle" font-size="12" fill="#8f897f">{t}%</text>')
    o.append(f'<line x1="{X(25):.1f}" y1="{pad_top - 10}" x2="{X(25):.1f}" y2="{pad_top + rh * len(items)}" stroke="#e9e4da" stroke-dasharray="5 4"/><text x="{X(25):.1f}" y="{pad_top - 12}" text-anchor="middle" font-size="12" fill="#e9e4da">25% ส่วนแบ่งยุติธรรม</text>')
    for i, (lab, k, n, col, sub) in enumerate(items):
        y = pad_top + i * rh
        if sub: o.append(f'<line x1="0" y1="{y:.1f}" x2="{w}" y2="{y:.1f}" stroke="#3a3530"/>')
        o.append(f'<text x="{x0 - 8}" y="{y + rh / 2 + 4.5:.1f}" text-anchor="end" font-size="13.5" fill="#e9e4da">{lab}</text>')
        if not n:
            o.append(f'<text x="{x0 + 4}" y="{y + rh / 2 + 4.5:.1f}" font-size="12.5" fill="#8f897f">ไม่มีข้อมูล</text>'); continue
        p = 100 * k / n
        o.append(f'<rect x="{x0}" y="{y + 3:.1f}" width="{max(1, X(min(p, vmax)) - x0):.1f}" height="{rh - 6:.1f}" rx="2" fill="{col}"/>')
        o.append(f'<text x="{w - 2}" y="{y + rh / 2 + 4.5:.1f}" text-anchor="end" font-size="12.5" fill="#cfc8bc">{p:.0f}%  <tspan fill="#8f897f">n={n}</tspan></text>')
    o.append('</svg>'); return ''.join(o)
pitems = []
for rc in RC:
    for j, k in enumerate(paths(rc)):
        kn = PR.get(k, (0, 0))
        pitems.append((f'{RTH[rc] if j == 0 else ""}  {CT[k]["n"]}', kn[0], kn[1], ROLE_COL[CE[k]['role']], j == 0 and rc != RC[0]))
ritems = []
for rc in RC:
    a, o_ = RF.get(rc, (0, 0)), RO.get(rc, (0, 0))
    ritems.append((f'{RTH[rc]} · มีสาย', a[0], a[1], '#e8b04a', rc != RC[0]))
    ritems.append(('ปิดสาย', o_[0], o_[1], '#6f7f99', False))
nP = [n for _, n in PR.values()]
NS = len(SF); NO = len(SO)
nopath = sum(c is None for g in SF for c in g['cls'])  # seats out before round 8 never pick
err = sum(1 for g in SF + SO if g.get('err')); cap = sum(1 for g in SF + SO if g.get('win') is None)
ends = [g['end'] for g in SF]; endo = [g['end'] for g in SO]
seP = se(st.median(nP)) if nP else 0
# earlier wave sims (research/ascendancy-e2.md v2, ascendancy-e3.md balance pass): race win rate with paths on. Different seat mixes,
# so they are shown only where they agree with this run within 7 points
EARLIER = {'beast': (20.8, 'E2'), 'mage': (37.1, 'E2'), 'dino': (11.7, 'E3'), 'fish': (35.6, 'E3')}
agree = [f'{RTH[rc]} {v:.0f}% ({w})' for rc, (v, w) in EARLIER.items() if pct(RF.get(rc)) is not None and abs(pct(RF[rc]) - v) <= 7]
earlier = f'<li>ผลซิมของแต่ละทีมก่อนรวม (จัดที่นั่งคนละแบบ) ใกล้เคียงกันในระดับเผ่า: {" · ".join(agree)}</li>' if agree else ''
slide(head('DATA', 'สถิติจาก sim (เก็บไว้ดู ยังไม่ปรับสมดุล)', f'บอท 4 ตัว เผ่าสุ่ม · ทุกที่นั่งถูกบังคับสายให้ครบ 21 สาย {NS} เกม · ชุดเทียบ: seed เดียวกัน ปิดสายลอร์ด {NO} เกม') +
    f'''<div class="split sims"><div class="fig"><h3 style="text-align:left">อัตราชนะต่อสาย <span class="lg" style="--c:{ROLE_COL["Siege"]}"></span>ทลายป้อม <span class="lg" style="--c:{ROLE_COL["Assassin"]}"></span>นักฆ่า <span class="lg" style="--c:{ROLE_COL["Support"]}"></span>ซัพพอร์ต</h3>{bars(pitems, 610, 21.2, label_w=200, pad_top=20)}</div>
<div><h3>อัตราชนะต่อเผ่า <span class="k32"></span>มีสาย <span class="k31"></span>ปิดสาย</h3>{bars(ritems, 560, 19.5, label_w=150, pad_top=20)}
<ul class="pts sm"><li>แถบจาง 20–30% คือช่วง <b>±5 จุด = สัญญาณรบกวน</b> (n ≈ {round(st.median(nP)) if nP else 0} ต่อสาย ค่าคลาดเคลื่อนมาตรฐาน ≈ {seP:.0f} จุด)</li>
<li>เกมจบรอบ (ค่ากลาง): มีสาย {st.median(ends) if ends else "—":g} · ปิดสาย {st.median(endo) if endo else "—":g} · error {err} · ค้างถึงรอบ 60 {cap} · {nopath} ที่นั่งตกรอบก่อนรอบ {PICK} จึงไม่มีสาย (ไม่นับในกราฟซ้าย)</li>
{earlier}<li>บอทเล่นไม่เหมือนคน ตัวเลขนี้ยังไม่ได้ใช้ปรับสมดุล รอผลเล่นจริงก่อน</li></ul></div></div>''')

# 12 known gaps / beta notes
slide(head('BETA', 'ยังไม่ครบ และเรื่องที่ต้องรู้ในรุ่นทดสอบ', 'บางอย่างในสเปกของ Gemini ทำไม่ได้ เพราะระบบเกมยังไม่มีจุดเชื่อม (hook) ให้สายแก้ค่าเหล่านี้') + '<div class="grid2 gaps"><div>' +
    '<h3>ยังสร้างไม่ได้: ไม่มี hook ความเร็ว เกราะ คริ ระยะ</h3><ul class="pts sm">'
    f'<li><b>{CT["z_apex"]["n"]}</b>: สเปกให้เดิน +1 และคริ 30% → ทำเป็นตีหน่วยแรงขึ้น ×1.2 แทน</li>'
    f'<li><b>{CT["f_abyss"]["n"]}</b>: เดิน +2 (Riptide) → ตัดออก</li>'
    f'<li><b>{CT["f_oracle"]["n"]}</b>: ทำให้ศัตรูเดินช้า และออร่าเดินเร็ว → ตัดออก ชดเชยด้วยมรสุม 4 เทิร์น</li>'
    f'<li><b>{CT["z_nest"]["n"]}</b>: เกราะคงที่ 200 → 400 → ทำเป็นรับดาเมจ ×0.8 จากการตีภายใน 3 ช่อง</li>'
    f'<li><b>ระยะโจมตี</b>: {CT["a_abduct"]["n"]} ระยะ 2 + คริ 25%, {CT["m_blink"]["n"]} ระยะ 3 → ทำเป็นตัวคูณดาเมจแทน</li>'
    f'<li><b>อื่น ๆ ที่ตัด</b>: ความจุรัง 6 → 8, เดิน +2 ของพายุสัญญาณ, ประตูหยุดกาลทำให้ช้า, จิตรวมรังกันตาย (เหลือลดดาเมจ 15%), ทลายกำแพงกันหอยิงตอนเดินเข้า</li></ul>'
    '<h3 style="margin-top:12px">ของวิเศษกับสาย: ยังเปิดอยู่</h3><ul class="pts sm">'
    f'<li><b>ประตูโลหิต</b> ใช้ได้หลัง{CT["m_blink"]["un"]} ({CT["m_blink"]["n"]}) และหลัง{CT["z_apex"]["un"]} ({CT["z_apex"]["n"]}): ตี แล้ววาร์ปกลับบ้านได้ในเทิร์นเดียว</li>'
    f'<li><b>รุ่งอรุณครั้งที่สอง</b> ทำให้ใช้{CT["z_apex"]["un"]}ได้ 2 ครั้งในเทิร์นเดียว</li></ul></div><div>'
    '<h3>บอท</h3><ul class="pts sm">'
    '<li>ในเกมใหม่ บอทเลือกสายเดิมทุกครั้งต่อเผ่า (ผลสถิติจึงใช้วิธีบังคับสาย)</li>'
    f'<li>พลังขั้นสุดสายทลายป้อม ({CT["a_lance"]["cn"]}, {CT["m_rift"]["cn"]}, {CT["h_bastion"]["cn"]}) แทบไม่ทำงานในเกมบอท เพราะบอทไม่เล็งป้อม</li>'
    f'<li>{CT["a_abduct"]["n"]} อ่อนสุดในเกมบอท บอทเลือกตอนกองทัพน้อยอยู่แล้ว</li></ul>'
    '<h3 style="margin-top:12px">กติกาที่ควรรู้</h3><ul class="pts sm">'
    f'<li>สายซ่อนแค่ในหน้าจอ: ค่าพลังเปลี่ยนทันทีรอบ {PICK} คนอื่นอาจเดาได้จากหลอดเลือดหรือเกราะ</li>'
    f'<li>เน็กซัสที่มีแท้งค์รับ โดน{CT["f_tide"]["un"]}และท่าแบบเดียวกันเต็ม ข้อความบอก "เน็กซัสไม่มีแท้งค์รับครึ่ง" ({CT["z_titan"]["un"]}ลดครึ่งเสมอ)</li>'
    f'<li>{CT["f_tide"]["cn"]}: +20% เฉพาะดาเมจจากฝั่งเรา ไม่ใช่จากทุกคน</li>'
    '<li>โล่ของแม่มดพิทักษ์ (ของเดิม) ยังซับคำสาปได้ ส่วนโล่ของสายลอร์ดไม่ซับ</li>'
    '<li>การรีวิวรอบสุดท้ายของ Gemini สำหรับสายเอเลียนและจอมเวทติดโควตา ตัวเลขยึดรีวิวฉบับแรก</li></ul></div></div>' +
    '<p class="foot">ที่มา: research/ascendancy-e2.md, ascendancy-e3.md, ascendancy-poc.md และ commit ของคลื่น E1 · hook ที่ขอเพิ่ม: speed, armor, crit/range, pre-kill, tripwire, hive cap</p>')

# 13 credits
slide(head('CREDITS', 'ทีมงาน Patch 4.0 Beta', 'งานแต่ละส่วนทำโดยใคร') + table(['งาน', 'โดย'], [
    ['ข้อเสนอ 21 สาย และรีวิวการออกแบบกับกติกา 3.2', 'Gemini (gemini-4-carbon-high, gemini-neon-xhigh)'],
    ['กติกาคลื่น E1: มนุษย์ ปีศาจ แฟรี่', 'Claude agent (Opus 5.5)'],
    ['กติกาคลื่น E2: เอเลียน จอมเวท', 'Claude agent (Opus 5.5)'],
    ['กติกาคลื่น E3: ไดโนเสาร์ เลวีอาธาน', 'Claude agent (Opus 5.5)'],
    ['เอฟเฟกต์ VFX A: มนุษย์ ปีศาจ เอเลียน จอมเวท', 'Claude agent (Opus 5.5)'],
    ['เอฟเฟกต์ VFX B: ไดโนเสาร์ เลวีอาธาน แฟรี่', 'Claude agent (Opus 5.5)'],
    ['รวมทุกคลื่น ข้อความไทย เกมจำลอง 21 สาย', 'Claude (Opus 5.5)'],
    ['เอกสารนี้', 'Claude agent (Opus 5.5)'],
], 'cred') + '<p class="foot">ขอบคุณผู้เล่นทุกคนที่ช่วยทดสอบ · สร้างเล่มนี้ใหม่ได้ด้วย tools/patchnotes40/make.sh</p>')

CSS = (open(f'{P32}/fonts.css').read().replace('url(fonts/', f'url(file://{os.path.abspath(P32)}/fonts/') + open(f'{P32}/deck.css').read() + open(f'{P}/deck40.css').read())
html = f'<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><title>Blood Isles Patch 4.0 Beta</title><style>{CSS}</style></head><body>{"".join(slides)}</body></html>'
open(OUT, 'w').write(html)
print('slides', len(slides), '· sims', NS, NO, file=sys.stderr)
