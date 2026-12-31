#!/usr/bin/env python3
"""Blood Isles character handbook + wiki (Thai), Patch 3.2. HTML for Chrome --print-to-pdf (A4 portrait).
Every game number comes from nums.json (dump.js run on the live core.js) or th.json (lang-th.js).
usage: python3 gen.py OUTDIR   (OUTDIR holds nums.json + th.json; book.html is written there)"""
import json, os, sys, math, html
import races as RACES

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else HERE
N = json.load(open(os.path.join(OUT, 'nums.json')))
TH = json.load(open(os.path.join(OUT, 'th.json')))
ASC = json.load(open(os.path.join(HERE, 'asc.json')))
lit, K, TIER = N['lit'], N['K'], N['TIER']
RC = ['human', 'demon', 'beast', 'mage', 'dino', 'fish', 'fairy']
ROLE = {'Support': 'ซัพพอร์ต', 'Mid': 'มิด', 'Carry': 'แครี่', 'Tank': 'แทงก์', 'Jungle': 'ป่า'}
ROLE_ORDER = ['Jungle', 'Support', 'Mid', 'Carry', 'Tank']
PHN = ['ต้นเกม', 'กลางเกม', 'เลทเกม']
PA = N['PHASE_AT']
PHR = [f'รอบ 1–{PA[0] - 1}', f'รอบ {PA[0]}–{PA[1] - 1}', f'รอบ {PA[1]}+']
PHC = ['#f2c46d', '#ec7a3e', '#8c7cff']       # morning, evening, night
RCOL = {'human': '#d9b25a', 'demon': '#d2463a', 'beast': '#62c48a', 'mage': '#6d8cf0', 'dino': '#c98a4b', 'fish': '#3fb5c9', 'fairy': '#d887e0'}
E = html.escape


def f(n):
    if isinstance(n, float) and not n.is_integer():
        return f'{n:,.2f}'.rstrip('0').rstrip('.')
    return f'{round(n):,}'


def mf(x):  # multiplier text
    return f'×{x:g}'


class Ctx:
    pass


C = Ctx()
C.f, C.PHN, C.lit, C.K, C.LOW, C.tw, C.CRIT = f, PHN, lit, K, N['LOW'], N['tw'], N['CRIT']
C.food, C.energy = N['food'], N['energy']
UNITS = {u['k']: u for r in N['races'].values() for u in r['units'] + [r['sig'], r['tower']]}
for u in N['towers'] + N['creeps'] + N['basic'] + [N['nexus']]:
    UNITS[u['k']] = u
C.U = lambda k: UNITS[k]
C.n = lambda k: TH['KIND'].get(k, {}).get('n') or UNITS[k]['n']
C.hp = lambda k, p: UNITS[k]['ph']['hp'][p]
C.dmg = lambda k, p: UNITS[k]['ph']['d'][p]
C.m = lambda k, s, p: f"{UNITS[k]['tier'][s]['m'][p]:g}"
C.mults = lambda k, s: ' / '.join(mf(x) for x in UNITS[k]['tier'][s]['m'])
C.L = lambda rc: N['races'][rc]['lord']
C.ULT = lambda rc: N['races'][rc]['ult']
C.mults_l = lambda rc, s: ' / '.join(mf(x) for x in N['races'][rc]['lord']['tier'][s]['m'])
C.un = lambda rc: TH['ULT'][N['races'][rc]['lord']['skin']]['n']
C.pct = lambda x: f'{x * 100:g}%'
C.pf = lambda x: f'{x:g}'
C.RU = lambda rc: N['races'][rc]['units']
C.race_max_r = lambda rc: max(u['r'] for u in N['races'][rc]['units'])
PROSE = RACES.build(C)
RTH = {rc: TH['RACE'][rc]['n'] for rc in RC}


def src_th(src):
    if src == 'all':
        return 'ทั่วไป'
    if src.startswith('role:'):
        return ROLE[src[5:]]
    if src.startswith('k:'):
        k = src[2:]
        for rc in RC:
            if N['races'][rc]['lord']['skin'] == k:
                return 'ลอร์ด' + RTH[rc]
        return 'เฉพาะ ' + C.n(k)
    return src


# ---------------------------------------------------------------- html bits
def tag(t, c=''): return f'<span class="tag {c}">{t}</span>'
def table(cols, rows, cls='', widths=None):
    cg = ''.join(f'<col style="width:{w}">' for w in widths) if widths else ''
    h = ''.join(f'<th>{c}</th>' for c in cols)
    b = ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows)
    return f'<table class="{cls}"><colgroup>{cg}</colgroup><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table>'
def ul(items, cls=''): return f'<ul class="{cls}">' + ''.join(f'<li>{x}</li>' for x in items) + '</ul>'
def ol(items, cls=''): return f'<ol class="{cls}">' + ''.join(f'<li>{x}</li>' for x in items) + '</ol>'
def box(title, body, cls=''): return f'<div class="box {cls}"><div class="bt">{title}</div>{body}</div>'
def phv(vals, fmt=f): return [f'<span class="pv p{i}">{fmt(v)}</span>' for i, v in enumerate(vals)]
def phh(): return [f'<span class="ph p{i}">{PHN[i]}<small>{PHR[i]}</small></span>' for i in range(3)]


def bars(items, title, unit=''):
    """horizontal grouped bars: items = [(label, [early, mid, late])]"""
    W, lw, rh, gap = 210, 70, 7, 8
    mx = max(max(v) for _, v in items) or 1
    H = len(items) * (3 * rh + gap) + 22
    out = [f'<svg class="chart" viewBox="0 0 {W} {H}" width="100%"><text x="0" y="11" class="ct">{E(title)}</text>']
    y = 20
    for lab, v in items:
        out.append(f'<text x="{lw - 6}" y="{y + 3 * rh / 2 + 4}" text-anchor="end" class="cl">{E(lab)}</text>')
        for i, x in enumerate(v):
            w = (W - lw - 46) * x / mx
            out.append(f'<rect x="{lw}" y="{y + i * rh}" width="{max(w, 0.5):.1f}" height="{rh - 1.2}" rx="1.5" fill="{PHC[i]}"/>')
            if i == 2 or True:
                out.append(f'<text x="{lw + w + 3:.1f}" y="{y + i * rh + rh - 1.6}" class="cv">{f(x)}</text>')
        y += 3 * rh + gap
    out.append('</svg>')
    return ''.join(out)


def hexsvg(w, h, R=4, size=20, marks=None, center='ป้อม', ring1=False):
    cx, cy = w / 2, h / 2
    pos = lambda q, r: (cx + size * math.sqrt(3) * (q + r / 2), cy + size * 1.5 * r)
    hd = lambda q, r: max(abs(q), abs(r), abs(q + r))
    out = [f'<svg viewBox="0 0 {w} {h}" width="{w}" height="{h}">']
    for q in range(-R, R + 1):
        for r in range(-R, R + 1):
            d = hd(q, r)
            if d > R:
                continue
            x, y = pos(q, r)
            pts = ' '.join(f'{x + (size - 1.2) * math.cos(math.radians(60 * i - 30)):.1f},{y + (size - 1.2) * math.sin(math.radians(60 * i - 30)):.1f}' for i in range(6))
            if d == 0: fl, st = '#e8b04a', '#e8b04a'
            elif d == 1 and ring1: fl, st = 'rgba(80,170,255,.32)', '#5aaaff'
            elif d <= 3: fl, st = 'rgba(220,60,40,.17)', '#7a2a20'
            else: fl, st = 'rgba(255,255,255,.03)', '#2a2a30'
            out.append(f'<polygon points="{pts}" fill="{fl}" stroke="{st}" stroke-width="1"/>')
    x0, y0 = pos(0, 0)
    out.append(f'<text x="{x0}" y="{y0 + 4}" text-anchor="middle" font-size="10" font-weight="700" fill="#111">{center}</text>')
    for q, r, c, t in marks or []:
        x, y = pos(q, r)
        out.append(f'<circle cx="{x}" cy="{y}" r="9" fill="{c}" stroke="#111" stroke-width="1.5"/><text x="{x}" y="{y + 4}" text-anchor="middle" font-size="10" font-weight="800" fill="#111">{t}</text>')
    out.append('</svg>')
    return ''.join(out)



def hexmap(cell, marks=(), R=5, size=13, w=300, h=230, cx=None, cy=None, legend=''):
    """generic hex field. cell(q, r) -> (fill, stroke) or None; marks: (q, r, color, text)"""
    cx = w / 2 if cx is None else cx; cy = h / 2 if cy is None else cy
    pos = lambda q, r: (cx + size * math.sqrt(3) * (q + r / 2), cy + size * 1.5 * r)
    out = [f'<svg class="hexd" viewBox="0 0 {w} {h}" width="100%">']
    for q in range(-R * 2, R * 2 + 1):
        for r in range(-R, R + 1):
            x, y = pos(q, r)
            if not (size < x < w - size and size < y < h - size):
                continue
            c = cell(q, r) or ('rgba(255,255,255,.035)', '#2a2a30')
            pts = ' '.join(f'{x + (size - 1) * math.cos(math.radians(60 * i - 30)):.1f},{y + (size - 1) * math.sin(math.radians(60 * i - 30)):.1f}' for i in range(6))
            out.append(f'<polygon points="{pts}" fill="{c[0]}" stroke="{c[1]}" stroke-width="1"/>')
    for q, r, col, t in marks:
        x, y = pos(q, r)
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{size * .62:.1f}" fill="{col}" stroke="#111" stroke-width="1.4"/><text x="{x:.1f}" y="{y + 3.6:.1f}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#111" font-family="Sarabun">{t}</text>')
    out.append('</svg>')
    return out and ''.join(out) + (f'<div class="hcap">{legend}</div>' if legend else '')


hd = lambda q, r, a=0, b=0: max(abs(q - a), abs(r - b), abs((q - a) + (r - b)))
RED, GOLD, BLUE, GREEN = ('rgba(220,60,40,.30)', '#a0392a'), ('rgba(232,176,74,.30)', '#b48a3a'), ('rgba(80,150,255,.28)', '#4a7acc'), ('rgba(120,200,110,.25)', '#5a9a4a')
LORD, FOE, ALLY = '#e8b04a', '#ff6a4a', '#8fd16a'


def ult_diagram(rc):
    X = C.ULT(rc)
    if rc == 'human':
        return hexmap(lambda q, r: RED if r == 0 and q > 0 else None, [(-4, 0, LORD, 'L'), (-1, 0, FOE, 'ศ'), (2, 0, FOE, 'ศ'), (5, 0, FOE, 'ป'), (0, -2, FOE, 'ศ')], cx=110,
                      legend='แนวตรงจากลอร์ด (L) ถึงกำแพง โดนทุกตัวในแนว (ศ = ศัตรู, ป = ป้อม) ตัวนอกแนวไม่โดน')
    if rc == 'demon':
        return hexmap(lambda q, r: RED if 0 < hd(q, r) <= X['r'] else None, [(0, 0, LORD, 'L'), (2, -1, FOE, 'ศ'), (-1, 3, FOE, 'ศ'), (4, -1, FOE, 'ศ')],
                      legend=f'เลือกศัตรู 1 ตัวในวงสีแดง ({X["r"]} ช่อง) ตัวที่อยู่นอกวงเลือกไม่ได้')
    if rc == 'mage':
        g = (5, -2)
        return hexmap(lambda q, r: RED if hd(q, r, *g) <= X['r'] else (GREEN if hd(q, r, -2, 1) <= X['gang'] else None),
                      [(-2, 1, LORD, 'L'), (-1, 0, ALLY, 'พ'), (-3, 3, ALLY, 'พ'), (0, 1, ALLY, 'พ'), (g[0], g[1], GOLD[1], 'G'), (6, -2, FOE, 'ศ'), (4, -3, FOE, 'ศ'), (6, -1, FOE, 'ศ')], cx=120, size=11,
                      legend=f'พวก (พ) ในวงเขียว {X["gang"]} ช่องรอบลอร์ดวาร์ปตามไปที่ประตู (G) · ดาวตกโดนศัตรูในวงแดง {X["r"]} ช่องรอบประตู')
    if rc == 'dino':
        return hexmap(lambda q, r: RED if 0 < hd(q, r) <= X['eatR'] else (GOLD if hd(q, r) == X['roarR'] else None),
                      [(0, 0, LORD, 'L'), (1, 0, FOE, 'ศ'), (-1, 2, FOE, 'ศ'), (0, -2, FOE, 'ล'), (3, -3, FOE, 'ศ'), (-3, 1, FOE, 'ศ')],
                      legend=f'วงแดง ({X["eatR"]} ช่อง): นักรบถูกกิน ลอร์ด (ล) โดนดาเมจ · วงทอง ({X["roarR"]} ช่อง): มึนงงอย่างเดียว')
    if rc == 'beast':
        return '<div class="bigword">ทั้งแผนที่</div><div class="hcap">ไม่มีระยะ ไม่ต้องเล็ง ศัตรูทุกตัวบนแผนที่โดนพร้อมกัน</div>'
    if rc == 'fish':
        chips = ''.join(f'<div class="chip2 {c}">{t}</div><div class="arr">→</div>' for t, c in [('ร่าย 1<br>เปียก ×1', ''), ('ร่าย 2<br>เปียก ×2', ''), (f'ร่าย 3<br>น้ำท่วม', 'hot'), ('แห้ง<br>1 รอบ', 'cool')]) + '<div class="chip2">เปียก<br>×1 ได้อีก</div>'
        return f'<div class="flow">{chips}</div><div class="hcap">ทุกครั้งที่ร่าย ศัตรูเปียกเพิ่ม 1 ชั้น ครบ {X["max"]} ชั้นน้ำท่วมแล้วพัก</div>'
    if rc == 'fairy':
        t = ''.join(f'<div class="chip2 {"cool" if i < X["wing"] else ""}">{"กดปีก" if i == 0 else f"เทิร์น +{i}"}<br>{"บินอยู่" if i < X["wing"] else "ลงพื้น"}</div>' for i in range(X['wing'] + 1))
        return f'<div class="flow">{t}</div><div class="hcap">นับเฉพาะเทิร์นของลอร์ดแฟรี่เอง ระหว่างบินหลบการโจมตี {" / ".join(str(round(x*100))+"%" for x in lit["wingDodge"])}</div>'
    return ''

# ---------------------------------------------------------------- pages
PAGES = []   # dict(tag, title, body, chap, toc, cls)
def page(tagt, title, body, chap='', toc=None, cls='', sub=''):
    PAGES.append(dict(tag=tagt, title=title, body=body, chap=chap, toc=toc, cls=cls, sub=sub))


# ---------- cover
chips = ''.join(f'<span class="rchip" style="border-color:{RCOL[rc]};color:{RCOL[rc]}">{RTH[rc]}</span>' for rc in RC)
PAGES.append(dict(cls='cover', body=f'''
<div class="cv-top">{tag('PATCH 3.2')}</div>
<div class="cv-mid"><div class="cv-t">Blood Isles</div><div class="cv-th">เกาะโลหิต</div>
<div class="cv-s">คู่มือตัวละครและวิกิ</div>
<div class="cv-d">ลอร์ดทั้ง 7 เผ่า · อัลติทุกตัว · นักรบทุกตัว · ตัวเลขต้นเกม กลางเกม เลทเกม พร้อมตัวคูณ</div>
<div class="cv-chips">{chips}</div></div>
<div class="cv-ph">{''.join(f'<div class="cvp p{i}"><b>{PHN[i]}</b><span>{PHR[i]}</span></div>' for i in range(3))}</div>
<div class="cv-foot">ตัวเลขทุกตัวดึงจากโค้ดเกมจริง (core.js) ตอนสร้างเล่ม</div>'''))

# ---------- how to read (TOC filled in later)
howto = f'''
<div class="two"><div>
<h2>เล่มนี้มีอะไร</h2>
<p>ครึ่งแรกเป็น<b>วิกิ</b>: กติกา ช่วงเกม ตัวคูณ วิธีคิดดาเมจ ป้อม เน็กซัส เซราฟีน ร้านค้า ครึ่งหลังเป็น<b>คู่มือรายเผ่า</b> 7 บท แต่ละบทมีการ์ดลอร์ด อัลติแบบละเอียดทีละขั้น การ์ดนักรบทุกตัว สิ่งก่อสร้างประจำเผ่า ลำดับการสร้าง และแผนการเล่นต้น กลาง เลท</p>
<h2>สีของช่วงเกม</h2>
<div class="legend3">{''.join(f'<div class="lg p{i}"><b>{PHN[i]}</b><span>{PHR[i]}</span><i>{["เช้า", "เย็น", "กลางคืน"][i]}</i></div>' for i in range(3))}</div>
<p>ตัวเลขทุกตารางเรียง <span class="pv p0">ต้น</span> / <span class="pv p1">กลาง</span> / <span class="pv p2">เลท</span> ตามสีนี้เสมอ</p>
<h2>อ่านตัวคูณยังไง</h2>
<p>ค่าในโค้ดเป็นค่าฐาน (ต้นเกม) แล้วคูณด้วยตัวคูณตามช่วงเกม ตัวเลขเล็กใต้ค่าบอกตัวคูณและที่มา เช่น</p>
<div class="ex"><span class="pv p2">{f(C.dmg('h_carry', 2))}</span><small class="mm">{mf(UNITS['h_carry']['tier']['d']['m'][2])} แครี่</small></div>
<p>แปลว่า ดาเมจ{C.n('h_carry')}ช่วงเลท = ค่าฐาน {f(UNITS['h_carry']['d'])} × {UNITS['h_carry']['tier']['d']['m'][2]:g} ตามกฎของสายแครี่ ที่มามี 3 แบบ: <b>ทั่วไป</b> (ทุกตัว) <b>สาย</b> (ตามบทบาท) และ<b>เฉพาะตัว</b> (ลอร์ดบางเผ่า) ดูตารางเต็มหน้า "ช่วงเกมและตัวคูณ"</p>
</div><div>
<h2>คำที่ใช้</h2>
{table(['คำ', 'ความหมาย'], [['ลอร์ด', 'ตัวผู้เล่น ตาย = ตกรอบ ใช้อัลติได้ตัวเดียว'], ['นักรบ', 'ยูนิตที่ซื้อจากค่ายทหาร (ไม่รวมลอร์ด)'],
    ['เทิร์น / รอบ', 'เทิร์น = ตาของผู้เล่นหนึ่งคน · รอบ = ทุกคนเล่นครบหนึ่งตา'], ['ช่อง', 'ช่องหกเหลี่ยมบนแผนที่ ระยะนับเป็นช่อง'],
    ['ดาเมจจริง', 'ไม่หักเกราะ ไม่โดนโล่ซับ หลบไม่ได้'], ['เกราะ', 'ลดดาเมจทุกครั้งที่โดนตีเป็นจำนวนคงที่']], 'small')}
<h2>สารบัญ</h2>
%%TOC%%
</div></div>'''
page('HOW TO READ', 'วิธีอ่านคู่มือเล่มนี้', howto, toc=None)

# ---------- wiki 1: basics
inc_rows = [[f"{x['n']} คน", ' / '.join(f(v) for v in x['pay'])] for x in N['income']]
basics = f'''
<div class="two"><div>
<h2>เป้าหมาย</h2>
<p>ทุกคนเริ่มด้วย<b>ลอร์ด</b> <b>เน็กซัส</b> และ<b>{C.n('b_barr')}</b> ถ้า<b>ลอร์ดตาย</b> ผู้เล่นคนนั้นตกรอบ และทุกอย่างของเขาหายไปทันที คนสุดท้ายที่เหลือชนะ ถ้า<b>เน็กซัสแตก</b> ยังไม่ตกรอบ แต่บ่อน้ำแห้ง สร้างอะไรเพิ่มไม่ได้ และลอร์ดเริ่มโดนคำสาป (หน้า ของวิเศษ และเมื่อเน็กซัสแตก)</p>
<h2>หนึ่งเทิร์น</h2>
{ol([f'ทอยลูกเต๋า 1 ลูก ทุกยูนิตเดินได้ไม่เกินแต้มที่ทอย (สายป่าเดิน 2 เท่า เลวีอาธาน +1 {C.n("m_jung")}เดิน {UNITS["m_jung"]["walk"]} ช่องเสมอ) แบ่งเดินหลายช่วงได้',
     f'ยูนิตแต่ละตัวตีได้ {K["HITS"]} ครั้งต่อเทิร์น ตีแล้วเดินต่อไม่ได้',
     f'ทุก {lit["ultEvery"]} แต้มของผลรวมลูกเต๋าในเทิร์น = ลอร์ดใช้อัลติได้ 1 ครั้ง (ทอยได้ {lit["ultEvery"]} = 1 ครั้ง, รวม {lit["ultEvery"] * 2} = 2 ครั้ง)',
     f'ซื้อของเพิ่มได้ตลอดเทิร์น ยูนิตที่เพิ่งซื้อจะเกิดข้างค่ายทหาร และเดิน/ตีได้เทิร์นถัดไป',
     f'ลูกเต๋าต้องสาปทอยเพิ่มได้ รวมไม่เกิน {K["DICE_TURN"]} ลูกต่อเทิร์น และซื้อได้ {K["DICE_GAME"]} ลูกต่อเกม'])}
<div class="note">รอบที่ 1 คือรอบพักรบ: ตีไม่ได้ ป้อมไม่ยิง ใช้อัลติและระเบิดไม่ได้ และยังไม่มีใครได้รายได้</div>
<h2>ทรัพยากร</h2>
{table(['', 'ค่า'], [['เริ่มเกม', f"ทอง {f(K['START'])} · อาหาร {N['startInv']['f']} · พลังงาน 0 · {TH['GOODS']['potion']['n']} {N['startInv']['potion']} ขวด"],
    ['อาหารต่อเทิร์น', f"{N['food']['base']} (มนุษย์ +{N['food']['human']}) + {N['food']['farm']} ต่อ{C.n('b_farm')}"],
    ['พลังงานต่อเทิร์น', f"0 (จอมเวท +{N['energy']['mage']}) + {N['energy']['furnace']} ต่อ{C.n('b_power')}"],
    ['ทองต่อเทิร์น', 'ตามอันดับทรัพย์สิน คนจนสุดได้มากสุด (ตารางขวา)'],
    ['โซนกลาง', f"ลอร์ดยืนใน {K['ZONE_R']} ช่องจากจุดกลางตอนเริ่มเทิร์น +{K['ZONE_PAY']} ทอง จนถึงก่อนรอบ {K['WAKE']}"]], 'small', ['32%', '68%'])}
</div><div>
<h2>รายได้ตามความจน</h2>
<p>ตั้งแต่รอบ 2 ทุกต้นเทิร์นได้ทองตามอันดับทรัพย์สิน (ทอง + ราคายูนิตและสิ่งก่อสร้าง + ของในกระเป๋า) คนจนสุดได้มากสุด ห่างกันขั้นละ {K['STEP']} เฉลี่ย {K['PAY']}</p>
{table(['ผู้เล่น', 'จนสุด → รวยสุด'], inc_rows, 'small')}
<h2>ค่าหัว</h2>
{table(['ฆ่า', 'ได้ทอง'], [['นักรบ / สิ่งก่อสร้าง', 'เท่าราคาซื้อของมัน'], ['ลอร์ด หรือเน็กซัส', f(K['HEAD'])],
    [f"{C.n('a_jung')}ที่ฟักฟรี", f(lit['wildBounty'])], ['เซราฟีน', f"{f(K['BOUNTY'])} + พร x2"],
    [C.n('c_hound'), f(UNITS['c_hound']['p'])], [C.n('c_golem'), f(UNITS['c_golem']['p'])]], 'small')}
<h2>หีบสมบัติ</h2>
<p>เริ่มเกมมีหีบใกล้บ้านทุกคน 1 ใบ (ห่างเน็กซัส {lit['chestStartD']} ช่อง) ทุกท้ายรอบเกิดใหม่สูงสุด {lit['chestNew']} ใบ (บนแผนที่ไม่เกิน {lit['chestCap']}) เดินทับเพื่อเปิด:
{lit['chestGoldOdds'] * 10}% ได้ทอง {lit['chestGoldLo']}–{lit['chestGoldLo'] + (lit['chestGoldN'] - 1) * lit['chestGoldStep']} · {(10 - lit['chestGoldOdds']) * 5}% {TH['GOODS']['die']['n']} · {(10 - lit['chestGoldOdds']) * 5}% {TH['GOODS']['potion']['n']}</p>
<h2>สิ่งก่อสร้างพื้นฐาน</h2>
{table(['', 'ราคา', 'สูงสุด', 'เลือด', 'ผล'], [[C.n(u['k']), f"{u['p']} ทอง", u['max'], f(u['hp']), TH['KIND'][u['k']]['t']] for u in N['basic']] +
    [['ป้อม (ทุกเผ่า)', f"{N['towers'][0]['p']} ทอง", N['towers'][0]['max'], 'ตามเผ่า', f"ยิงศัตรูในระยะ {N['tw']['towerR']} ช่อง"],
     ['ประจำเผ่า', f"{UNITS['b_dragon']['p']} ทอง {UNITS['b_dragon']['f']} อาหาร {UNITS['b_dragon']['e']} พลังงาน", 1, f(UNITS['b_dragon']['hp']), 'ดูบทของแต่ละเผ่า']], 'small', ['20%', '17%', '10%', '12%', '41%'])}
<p class="foot">สร้างได้เฉพาะช่องที่ห่างเน็กซัส {lit["buildMin"]}–{lit["buildMax"]} ช่อง (6 ช่องที่ติดเน็กซัสคือบ่อน้ำ สร้างไม่ได้)</p>
</div></div>'''
page('WIKI', 'พื้นฐานการเล่น', basics, toc='พื้นฐานการเล่น')

# ---------- wiki 2: phases and multipliers
def trow(name, arr, use):
    return [name] + phv(arr, mf) + [use]
tier_rows = [trow('<b>ทั่วไป</b> เลือด', TIER['all']['hp'], 'ลอร์ดและนักรบทุกตัวที่ไม่มีกฎเฉพาะ'),
             trow('<b>ทั่วไป</b> ดาเมจ', TIER['all']['d'], 'การตีปกติของลอร์ดและนักรบ'),
             trow('<b>ทั่วไป</b> อัลติ', TIER['all']['ult'], 'ดาเมจอัลติ (สาปนิรันดร์เป็น % ไม่ใช้)'),
             trow('<b>ทั่วไป</b> ป้อม/เน็กซัส', TIER['all']['tw'], 'กระสุนป้อมและเน็กซัส')]
for role, d in TIER['role'].items():
    for st, arr in d.items():
        tier_rows.append(trow(f"สาย<b>{ROLE[role]}</b> {'เลือด' if st == 'hp' else 'ดาเมจ'}", arr, f'นักรบสาย{ROLE[role]}ทุกเผ่า'))
SN = {'hp': 'เลือด', 'd': 'ดาเมจ', 'ult': 'อัลติ', 'tw': 'ป้อม'}
for k, d in TIER['k'].items():
    rc = next(r for r in RC if N['races'][r]['lord']['skin'] == k)
    for st, arr in d.items():
        tier_rows.append(trow(f"<b>ลอร์ด{RTH[rc]}</b> {SN[st]}", arr, 'เฉพาะลอร์ดเผ่านี้'))
lord_rows = []
for rc in RC:
    L = C.L(rc)
    lord_rows.append([f"<b style='color:{RCOL[rc]}'>{RTH[rc]}</b>"] + [c for s in ('hp', 'd') for c in (' / '.join(f(v) for v in L['ph'][s]), f"{' / '.join(mf(x) for x in L['tier'][s]['m'])}<small class='mm'>{src_th(L['tier'][s]['src'])}</small>")] +
                     [f"{' / '.join(mf(x) for x in L['tier']['ult']['m'])}<small class='mm'>{src_th(L['tier']['ult']['src'])}</small>"])
phases = f'''
<div class="tl3">{''.join(f'<div class="ph3 p{i}"><b>{PHN[i]}</b><span>{PHR[i]}</span></div>' for i in range(3))}</div>
<p>ตอนขึ้นรอบ {PA[0]} และรอบ {PA[1]} เกมประกาศช่วงใหม่ ลอร์ดและนักรบทุกตัว<b>เลือดสูงสุดเพิ่มขึ้นและเปอร์เซ็นต์เลือดคงเดิม</b> (ตัวที่เหลือครึ่งหลอดก็ยังครึ่งหลอด) ดาเมจ อัลติ และกระสุนป้อมเปลี่ยนตามช่วงทันที ส่วน<b>สิ่งก่อสร้าง สัตว์ป่า และเซราฟีนไม่สเกล</b></p>
<h2>ตารางตัวคูณทั้งหมด</h2>
{table(['กฎ', *phh(), 'ใช้กับ'], tier_rows, 'tier', ['26%', '13%', '13%', '13%', '35%'])}
<p><b>ลำดับการเลือกตัวคูณ:</b> ถ้ามีกฎ<b>เฉพาะตัว</b> (เช่นลอร์ดปีศาจ) ใช้อันนั้น ไม่มีก็ใช้กฎ<b>ตามสาย</b> ไม่มีอีกก็ใช้กฎ<b>ทั่วไป</b> แต่ละค่าเลือกแยกกัน เช่นแครี่ใช้ดาเมจตามสายแต่เลือดใช้ค่าทั่วไป สายมิดไม่มีกฎของตัวเองจึงใช้ค่าทั่วไปทั้งหมด</p>
<p class="foot">ข้อความในเกมแสดงค่าฐาน (ต้นเกม ตัวคูณ ×1) ตัวเลขจริงตอนกลางและเลทเกมดูในเล่มนี้</p>
<h2>ลอร์ดทั้ง 7 เผ่า</h2>
{table(['เผ่า', 'เลือด ต้น / กลาง / เลท', 'ตัวคูณเลือด', 'ดาเมจ ต้น / กลาง / เลท', 'ตัวคูณดาเมจ', 'ตัวคูณอัลติ'], lord_rows, 'small', ['11%', '21%', '17%', '19%', '16%', '16%'])}
<p class="foot">ลอร์ดทุกตัว: ระยะ {C.L('human')['r']} ช่อง คริ {C.pct(C.L('human')['cr'])} เกราะ {f(C.L('human')['arm'])} (เกราะไม่สเกล)</p>
</div></div>'''
page('WIKI', 'ช่วงเกมและตัวคูณ', phases, toc='ช่วงเกมและตัวคูณ')

# ---------- wiki 3: damage rules
armors = [[f'ลอร์ดทุกเผ่า', f(C.L('human')['arm'])]] + [[C.n(k), f(UNITS[k]['armEff'])] for k in ('h_tank', 'f_tank', 'z_tank')] + [['นักรบไดโนเสาร์ตัวอื่น', f(lit['dinoArmor'])]]
Y, Nn, X_ = '<span class="yes">ได้</span>', '<span class="no">ไม่ได้</span>', '<span class="na">–</span>'
matrix = [
    ['ตีปกติ', Y, Y, Y, 'กันได้'],
    ['อัลติที่เป็นดาเมจ', Y, Y, Y, 'กันได้'],
    ['ถังดินระเบิด', Y, Y, Y, 'ไม่โดนลอร์ด'],
    ['น้ำท่วม (ฝนครบ 3 ชั้น)', Y, Y, Y, 'กันได้'],
    ['พิษ / ฝน ต่อเทิร์น', Nn, Y, Y, 'กันได้'],
    ['สาปนิรันดร์ใส่ลอร์ด', Nn, Y, X_, 'กันได้'],
    ['ฆ่าทันที (สาปนิรันดร์ใส่นักรบ, กลืนกิน)', Nn, Nn, Nn, 'กันได้'],
    ['ป้อม / เน็กซัส (ดาเมจจริง)', Nn, Nn, Nn, 'ไม่เล็ง'],
]
damage = f'''
<div class="two"><div>
<h2>ดาเมจของการตีหนึ่งครั้ง</h2>
{ol([f'เริ่มจากดาเมจของยูนิตในช่วงนั้น (ค่าฐาน × ตัวคูณ)',
     f'× {lit["might"]:g} ถ้ามีพวกที่มีออร่าเพิ่มดาเมจอยู่ใกล้ · × 2 ถ้าได้พรเซราฟีน',
     f'× {lit["throneCut"]:g} ถ้าผู้ตียืนในเขต{C.n("b_dark")}ของศัตรู',
     f'สุ่ม × {lit["dmgLo"]:g}–{lit["dmgLo"] + lit["dmgSpan"]:g} ทุกครั้ง · คริ × {N["CRIT"]:g} · {C.n("f_jung")} × {lit["frenzy"]} ถ้าเป้าเลือดต่ำกว่าครึ่ง',
     f'หักเกราะของเป้า แต่ไม่ต่ำกว่า {N["LOW"]} (และไม่เกิน {f(N["TOP_HIT"] - 1)})',
     'โล่ซับก่อน ที่เหลือจึงหักเลือด',
     f'นักรบแฟรี่มีโอกาส {C.pct(lit["fairyDodge"])} หลบทั้งครั้ง (ดาเมจ 0)'])}
<h2>เกราะ</h2>
{table(['ใคร', 'ลดต่อครั้ง'], armors, 'small')}
<h2>ออร่าของนักรบ</h2>
{ul([f'ออร่าชนิดเดียวกัน<b>ไม่ซ้อน</b> มีตัวเดียวในระยะก็ได้ผลเต็ม และไม่มีผลกับตัวเอง',
     f'ฮีล: {f(lit["healAura"])} × ตัวคูณเลือดช่วงเกมของตัวที่ได้รับ ต่อตัวตอนเริ่มเทิร์นเรา (ฮีลลอร์ดด้วย) · โล่{C.n("d_sup")}: {f(lit["wardShield"])} ได้ใหม่ทุกต้นเทิร์นเรา',
     f'เพิ่มดาเมจ +{C.pct(lit["might"] - 1)} (ลอร์ดได้ด้วย แต่ไม่เพิ่มดาเมจอัลติ) · เพิ่มระยะ +1 ช่อง'])}
</div><div>
<h2>อะไรกันอะไรได้</h2>
{table(['แหล่งดาเมจ', 'เกราะ<br>ลด', 'โล่<br>ซับ', 'แฟรี่<br>หลบ', 'ปีกแฟรี่<br>กัน'], matrix, 'small mtx', ['40%', '13%', '13%', '14%', '20%'])}
<p class="foot">ปีกแฟรี่ = ลอร์ดแฟรี่ที่เปิดอัลติ หลบ {" / ".join(str(round(x*100))+"%" for x in lit["wingDodge"])} · แฟรี่หลบ = นักรบแฟรี่ (ไม่รวมลอร์ด)</p>
<h2>สถานะ</h2>
{table(['สถานะ', 'ผล'], [['ติดพิษ', f'{f(lit["poisonTick"])} ตอนเริ่มเทิร์นเจ้าของ {lit["poisonTurns"]} เทิร์น ทะลุเกราะ ตีซ้ำแค่รีเซ็ตเวลา (ไม่ซ้อน) ไม่ติดสิ่งก่อสร้างและเซราฟีน'],
    ['มึนงง', 'เทิร์นถัดไปของมันเดินและตีไม่ได้ (ลอร์ดยังกดอัลติได้ แต่ขว้างระเบิดไม่ได้) เกิดจากแอมโมไนต์ ประตูดารา กลืนกิน'],
    ['เปียกฝน', 'ดูบทเลวีอาธาน'], ['พร x2', f'ฆ่าเซราฟีนได้: ทุกยูนิตของคนฆ่าที่อยู่บนสนามตอนนั้น (รวมลอร์ด) ตีแรง 2 เท่าถาวร รวมดาเมจอัลติ (ยกเว้นฝน)'],
    ['ยืนหยัดครั้งสุดท้าย', 'ของป้อมและเน็กซัส ดูหน้าถัดไป']], 'small', ['26%', '74%'])}
<h2>อื่น ๆ ที่ควรรู้</h2>
{ul([f'{C.n("m_mid")}ระเบิดโดนศัตรูทุกตัวที่ยืนติดเป้า {C.pct(lit["splash"])} ของดาเมจ',
     'ลอร์ดตีก่อนแล้วค่อยกดอัลติได้ แต่กดอัลติแล้วตีหรือเดินต่อไม่ได้',
     f'ยูนิตบิน: ข้ามทะเลเลือดได้ ป้อมไม่ยิง สัตว์ป่าและเซราฟีนไม่โจมตี แต่<b>เน็กซัสยิงได้</b>',
     f'ตกทะเลเลือด (ตัวที่ว่ายไม่ได้) โดน {f(lit["splashSea"])} แล้วถูกซัดขึ้นฝั่ง'])}
</div></div>'''
page('WIKI', 'ดาเมจทำงานอย่างไร', damage, toc='ดาเมจทำงานอย่างไร')

# ---------- wiki 4: defence
TW = N['tw']
nx = N['nexus']
twhp = ' · '.join(f"{C.n(u['k'])} {f(u['hp'])}" for u in N['towers'])
h1 = hexsvg(230, 210, size=15, marks=[(0, -4, '#ff6a4a', 'A')])
h2 = hexsvg(230, 210, size=15, marks=[(0, -4, '#ff6a4a', 'A'), (1, -3, '#8fd16a', 'T')])
lc_ = sorted(round(N['races'][rc]['lord']['ph']['hp'][2] * K['CURSE_LORD']) for rc in N['races'])
lcurse = f(lc_[0]) + '–' + f(lc_[-1])
defence = f'''
{table(['', *phh()], [['ป้อมยิง (ดาเมจจริง)'] + phv(TW['tower']), ['เน็กซัสยิง (ดาเมจจริง)'] + phv(TW['nexus']),
    [f'ตอนยืนหยัดครั้งสุดท้าย (×{K["FORT_POW"]})'] + [f'<span class="pv p{i}">{f(TW["tower"][i] * K["FORT_POW"])} / {f(TW["nexus"][i] * K["FORT_POW"])}</span>' for i in range(3)],
    [f'ตัวคูณ ({src_th(TW["src"])})'] + phv(TW['m'], mf), ['บ่อน้ำฮีล / เทิร์นผู้เล่น'] + phv(N['FOUNT'])], 'num', ['34%', '22%', '22%', '22%'])}
<div class="two"><div>
<h2>ป้อมและเน็กซัสยิงเมื่อไหร่</h2>
{ul([f'<b>เดินเข้าระยะ = โดนทันที</b>: ศัตรูที่เดินจากนอกระยะ {TW["towerR"]} ช่องเข้ามาในระยะโดนยิงหนึ่งนัด เดินต่อในระยะไม่โดนซ้ำ',
     '<b>ทุกรอบ</b>: ตอนเริ่มเทิร์นของเจ้าของ ยิงหนึ่งนัด (ไม่ยิงรอบ 1)',
     'เล็ง: ยูนิตก่อนสิ่งก่อสร้าง → ตัวที่ใกล้สุด → ตัวที่เลือดน้อยสุด ตัวแทงก์ที่ยืนหน้าจึงรับแทน',
     '<b>ป้อมยิงตัวบินไม่ได้ เน็กซัสยิงได้</b> ลอร์ดแฟรี่ที่เปิดปีกไม่โดนทั้งคู่',
     'วาร์ปด้วยประตูดาราไม่นับเป็นการเดินเข้า'])}
<p class="foot">เลือดป้อม: {twhp} · เน็กซัส {f(nx['hp'])} (ไม่สเกล)</p>
<h2>ยืนหยัดครั้งสุดท้าย</h2>
<p>ป้อมหรือเน็กซัสที่โดนศัตรูตีจนเลือดต่ำกว่า {C.pct(K['FORT_AT'])} (เน็กซัส: ต่ำกว่า {f(nx['hp'] * K['FORT_AT'])}) ได้โล่ {C.pct(K['FORT_SH'])} ของเลือดเต็ม (เน็กซัส {f(nx['hp'] * K['FORT_SH'])})
และ {K['FORT_T']} เทิร์นของเจ้าของ รับดาเมจน้อยลง {C.pct(K['FORT_CUT'])} ยิงแรง ×{K['FORT_POW']} เกิดครั้งเดียวต่อเกมต่อหลัง ตีให้ตายในทีเดียวจากเหนือ {C.pct(K['FORT_AT'])} จะข้ามไปเลย</p>
</div><div>
<h2>กฎแทงก์</h2>
<div class="duo"><div>{h1}<div class="cap bad">ไม่มีแทงก์ · เข้า {C.pct(K['UNTANKED'])}</div></div><div>{h2}<div class="cap good">มีแทงก์ (T) · เข้าเต็ม</div></div></div>
{ul([f'ตีป้อม/เน็กซัสจาก<b>นอกระยะ {TW["towerR"]} ช่อง</b> โดยไม่มียูนิตของเรายืนในระยะของมัน ดาเมจเหลือ {C.pct(K["UNTANKED"])}',
     'ตัวแทงก์ต้องเป็นยูนิตจริงของเรา (ไม่ใช่สิ่งก่อสร้าง ไม่ใช่ตัวฟักฟรี) และต้องเป็นเป้าที่มันยิงได้ ตัวบินจึงแทงก์ป้อมไม่ได้ แต่แทงก์เน็กซัสได้',
     '<b>ตัวบินที่บินเข้าไปยิงป้อมในระยะ ก็ยังโดนลด</b> ถ้าไม่มีแทงก์เดินดิน (ป้อมยิงมันไม่ได้ จึงไม่นับว่า "อยู่ในระยะ")',
     'อัลติ: นับจากตำแหน่งลอร์ด · มังกร/ยอดหอดารา: นับจากตัวสิ่งก่อสร้าง · <b>ถังดินระเบิดนับจากจุดระเบิด จึงเข้าเต็มเสมอ</b>',
     f'ยืนหยัดครั้งสุดท้ายซ้อนกับกฎแทงก์: ตีจากนอกระยะไม่มีแทงก์ = × {K["UNTANKED"]:g} × {1 - K["FORT_CUT"]:g}'])}
<h2>บ่อน้ำและคำสาป</h2>
{ul([f'6 ช่องที่ติดเน็กซัสคือบ่อน้ำ ฮีลลอร์ดและนักรบของเจ้าของ {" / ".join(f(v) for v in N["FOUNT"])} ตอนเริ่มเทิร์นของ<b>ผู้เล่นทุกคน</b> (เกม 4 คนได้ 4 ครั้งต่อรอบ)',
     f'<b>คำสาป</b>: ตั้งแต่รอบ {K["CURSE"]} ทุกท้ายรอบ เน็กซัสทุกหลังเสีย {C.pct(K["CURSE_CUT"])} ของเลือดเต็ม = {f(N["curseNexus"])} ต่อรอบ ลอร์ดไม่โดน<b>ตราบที่เน็กซัสของเขายังอยู่</b>',
     'คำสาปไม่ปลุกยืนหยัดครั้งสุดท้าย โล่ยืนหยัดกันไม่ได้ และไม่มีอะไรในเกมฮีลเน็กซัส',
     f'ลอร์ดที่เน็กซัสแตกแล้วโดนคำสาปแทน เริ่ม {C.pct(K["CURSE_LORD"])} ของเลือดเต็มของลอร์ด (ตอนเลท {lcurse}) แล้วเพิ่มอีก {C.pct(K["CURSE_UP"])} ทุกรอบ ปีกแฟรี่ก็กันไม่ได้'])}
</div></div>'''
page('WIKI', 'ป้อม เน็กซัส บ่อน้ำ คำสาป', defence, toc='ป้อม เน็กซัส บ่อน้ำ คำสาป')

# ---------- wiki 5: seraphine, creeps, shop
G_ = N['GOODS']
neutral = f'''
<div class="two"><div>
<h2>เซราฟีน เทวทูตกลางโถง</h2>
{table(['ผู้เล่น', 'เลือด'], [[f"{s['n']} คน", f(s['hp'])] for s in N['sera']], 'small')}
{ul([f'ตื่นที่จุดกลางแผนที่ตอนขึ้นรอบ {K["WAKE"]} โซนกลางหยุดจ่ายทองตั้งแต่ตอนนั้น',
     f'ไม่มีเกราะ ไม่สเกลตามช่วง ทุกท้ายรอบฮีล {f(lit["seraRegen"])} เดินได้ถึง {K["BOSS_WALK"]} ช่องไปหายูนิตเดินดินที่ใกล้สุด',
     f'แล้วเผาทุกอย่างของผู้เล่นที่ไม่บินใน {lit["seraReach"]} ช่อง (รวมลอร์ดและสิ่งก่อสร้าง) {f(lit["seraHitLo"])}–{f(lit["seraHitLo"] + lit["seraHitSpan"])} ต่อตัว (หักเกราะ หลบได้)',
     f'ฆ่าได้: {f(K["BOUNTY"])} ทอง + ทุกยูนิตของคนฆ่าที่อยู่บนสนามตอนนั้น (รวมลอร์ดและตัวที่นั่งบนม้า) ได้พร x2 ถาวร',
     'ยูนิตที่ซื้อหลังเธอตายไม่ได้พร: ก่อนตีนัดสุดท้าย ซื้อยูนิตลงสนามก่อน',
     f'{C.un("demon")}ใช้กับเธอไม่ได้ {C.un("dino")}ไม่กินเธอ ระเบิดไม่โดนเธอ'])}
<h2>สัตว์ป่า</h2>
{table(['', 'เลือด', 'กัด', 'ทอง'], [[C.n(c['k']), f(c['hp']), f"{f(c['d'] * lit['dmgLo'])}–{f(c['d'] * (lit['dmgLo'] + lit['dmgSpan']))}", f(c['p'])] for c in N['creeps']], 'small')}
<p>ทุกท้ายรอบ สัตว์ป่ากัดยูนิตเดินดินของผู้เล่นที่ยืนติดมัน 1 ตัว (เลือกยูนิตก่อนสิ่งก่อสร้าง แล้วตัวที่เลือดน้อยสุด) ตัวบินและตัวยิงไกลจึงฟาร์มได้ฟรี ตายแล้วเกิดใหม่ใน {K['CREEP_BACK']} รอบ ไม่สเกลตามช่วง</p>
</div><div>
<h2>ร้านค้า</h2>
{table(['ของ', 'ราคา', 'ผล'], [[TH['GOODS'][k]['n'], f"{G_[k]['p']} ทอง", TH['GOODS'][k]['t']] for k in ('die', 'bomb', 'potion')], 'small', ['24%', '14%', '62%'])}
<h2>ถังดินระเบิด ละเอียด</h2>
{ul([f'ลอร์ดขว้างไปช่องที่ห่างไม่เกิน {lit["bombR"]} ช่อง ระเบิดช่องนั้นและ 6 ช่องรอบ ๆ {f(K["BOMB"])} ต่อตัว',
     'โดนทุกอย่างในวง ทั้งของเรา ของศัตรู สิ่งก่อสร้าง และสัตว์ป่า ยกเว้นลอร์ดและเซราฟีน',
     'ใช้สิทธิ์โจมตีของลอร์ด หักเกราะ นักรบแฟรี่หลบได้ ใส่ป้อม/เน็กซัสได้เต็มเพราะไม่โดนกฎแทงก์',
     'ปาลงข้างตัวเองได้โดยลอร์ดไม่เจ็บ ใช้กวาดศัตรูที่รุมลอร์ดอยู่'])}
<h2>ยาเลือดและลูกเต๋า</h2>
{ul([f'ยาเลือดฮีลลอร์ด {" / ".join(f(lit["potionHeal"] * m) for m in TIER["all"]["hp"])} (ต้น / กลาง / เลทเกม) ไม่เสียเดินหรือการตี เริ่มเกมมี {N["startInv"]["potion"]} ขวด',
     f'ลูกเต๋าต้องสาป: ทอยลูกแรกได้ 4–5 แล้วทอยเพิ่มเพื่อให้ถึง 6 (อัลติ) หรือรวม 9–11 แล้วทอยลูกที่ 3 เพื่อให้ถึง 12 (อัลติ 2 ครั้ง)',
     f'{C.n("b_dragon")}ดูลูกเต๋าทุกลูก ลูกเพิ่มที่ออก {lit["dragonMinDie"]}–6 ก็ปลุกมังกรได้ ส่วน{C.n("b_den")}ฟักตามลูกแรกเท่านั้น'])}
</div></div>'''
page('WIKI', 'เซราฟีน สัตว์ป่า ร้านค้า', neutral, toc='เซราฟีน สัตว์ป่า ร้านค้า')

# ---------- wiki 5b: relics + fallen nexus
RL = N['relic']
REL_TH = {k: TH['GOODS'][k]['n'] for k in ('gate', 'raid', 'feather', 'dawn')}
def reln(k): return f"{REL_TH[k]} <small class='mm'>({G_[k]['n']})</small>"
raid_l = ' / '.join(f(v * RL['raidHalf']) for v in RL['raid'])
relics = f'''
<div class="note">แท็บ<b>ของวิเศษ</b> แท็บใหม่ในร้าน Patch 3.2 ของแพง แต่เปลี่ยนเกมได้</div>
<div class="two"><div>
<h2>ของวิเศษ (Relics)</h2>
{table(['ของ', 'ราคา', 'ผลโดยย่อ'], [
  [reln('gate'), f"{G_['gate']['p']} ทอง", f"ลอร์ดวาร์ปไปช่องว่างข้างสิ่งก่อสร้างของเรา ใช้ซ้ำได้ทุก {RL['GATE_CD']} รอบ"],
  [reln('raid'), f"{G_['raid']['p']} ทอง", f"มาร์กช่อง ต้นเทิร์นหน้าระเบิดรัศมี {RL['RAID_R']} ช่อง"],
  [reln('feather'), f"{G_['feather']['p']} ทอง", f"ลอร์ดตายแล้วฟื้นข้างเน็กซัส {C.pct(RL['FEATHER'])} เลือด"],
  [reln('dawn'), f"{G_['dawn']['p']} ทอง", "อัลติเพิ่ม 1 ครั้งในเทิร์นนี้ เลทเกมเท่านั้น"]], 'small', ['34%', '14%', '52%'])}
<h3>{REL_TH['raid']}</h3>
{table(['', PHN[0], PHN[1], PHN[2]], [['นักรบ', *[f(v) for v in RL['raid']]], ['ลอร์ด / สิ่งก่อสร้าง', *[f(v * RL['raidHalf']) for v in RL['raid']]]], 'small')}
{ul([f"ดาเมจ {f(RL['RAID'])} × ตัวคูณอัลติทั่วไป ({' / '.join(mf(x) for x in TIER['all']['ult'])}) ลอร์ดโดนครึ่งเดียว แล้วหักเกราะ · สิ่งก่อสร้างไม่โดนเลย",
     f"วางได้ทุกช่องบนแผนที่ ยกเว้นช่องป้อมหรือเน็กซัส ต้องทอยแล้ว ห้ามรอบพักรบ วางได้ 1 ลูกต่อเทิร์น ระเบิดตอน<b>เริ่มเทิร์นถัดไปของเรา</b> ทุกคนเห็นมาร์ก ศัตรูจึงมีเทิร์นหนีออกจากวง",
     "โดนเฉพาะของศัตรู ไม่โดนพวกเรา สัตว์ป่า หรือเซราฟีน นับจากจุดระเบิดจึงไม่โดนกฎแทงก์ (ยืนหยัดยังลดได้) นักรบแฟรี่หลบได้ ลอร์ดแฟรี่ที่กางปีกไม่โดน",
     "ถ้าเจ้าของตายก่อนถึงเทิร์น มาร์กหายไป"])}
</div><div>
<h3>{REL_TH['gate']}</h3>
{ul([f"หลังทอย ลอร์ดวาร์ปไปช่องพื้นว่างที่ติดสิ่งก่อสร้างหลังไหนก็ได้ของเรา (เน็กซัส ป้อม ค่ายทหาร ฯลฯ) เดินที่เหลือหมด แต่ยังตีได้",
     f"ใช้แล้วรอ {RL['GATE_CD']} รอบถึงใช้ม้วนต่อไปได้ ถ้าปลายทางอยู่ในระยะป้อมศัตรู ป้อมยิงทริปไวร์",
     "ใช้หนีกลับบ่อน้ำตอนลอร์ดเลือดต่ำ หรือโผล่ข้างป้อมหน้าบ้านเพื่อเข้าตีทันที"])}
<h3>{REL_TH['feather']}</h3>
{ul([f"ลอร์ดตาย: เผาขนนก 1 อัน ลอร์ดฟื้นข้างเน็กซัสด้วย {C.pct(RL['FEATHER'])} ของเลือดเต็ม ล้างพิษ เปียก มึนงง ปีก หมดเดินและตีในเทิร์นนั้น",
     "ซื้อได้ 1 ครั้งต่อเกม ซื้อไม่ได้และใช้ไม่ได้ถ้าเน็กซัสแตกแล้ว (หรือไม่มีช่องว่างข้างเน็กซัส)"])}
<h3>{REL_TH['dawn']}</h3>
{ul([f"ซื้อได้เฉพาะ{PHN[RL['dawnPhase']]} 1 ครั้งต่อเกม กดหลังทอย ลอร์ดต้องอยู่บนสนาม ได้อัลติเพิ่ม 1 ครั้งไม่ว่าแต้มเท่าไร (หมดเมื่อจบเทิร์น)",
     f"ใช้กับอัลติที่ต้องการจังหวะ เช่น ฝนชั้นที่ 3 ของเลวีอาธาน หรือต้องการอัลติ 2 ครั้งในเทิร์นเดียว"])}
<h2>เมื่อเน็กซัสแตก</h2>
{ul(["<b>ยังไม่ตกรอบ</b> เล่นต่อจนลอร์ดตาย สิ่งก่อสร้างอื่นและนักรบยังอยู่",
     "บ่อน้ำแห้ง และสร้างสิ่งก่อสร้างเพิ่มไม่ได้ ยังซื้อนักรบได้ถ้ามีค่ายทหาร",
     f"ตั้งแต่รอบ {K['CURSE']} ลอร์ดโดนคำสาป เริ่ม {C.pct(K['CURSE_LORD'])} ของเลือดเต็ม (ตอนเลท {lcurse}) แล้วเพิ่มอีก {C.pct(K['CURSE_UP'])} ทุกรอบ ขนนกฟีนิกซ์ใช้ไม่ได้แล้ว",
     "ฝ่ายบุก: เน็กซัสแตกยังไม่จบ ต้องตามฆ่าลอร์ด แต่ลอร์ดที่ไม่มีบ่อน้ำฮีลยากขึ้นมาก"])}
</div></div>'''
page('WIKI', 'ของวิเศษ และเมื่อเน็กซัสแตก', relics, toc='ของวิเศษ และเมื่อเน็กซัสแตก')

# ---------- wiki 6: roles + glossary
role_tbl = [
    ['ป่า', 'เก็บหีบ ล่าสัตว์ป่าตัวเล็ก ป่วนหลังบ้าน', 'เก็บหีบใหม่ ล้วงซัพ/แครี่ ช่วยรุมเซราฟีน', 'ตัวพลีชีพ ขวางทาง', mf(TIER['role']['Jungle']['hp'][0]) + ' → ' + mf(TIER['role']['Jungle']['hp'][2])],
    ['ซัพพอร์ต', 'ประคองลอร์ดยึดกลาง ฟาร์มโกเลม', 'ยืนแนวหลัง ให้ออร่าคลุมทีม', 'ยื้อลอร์ด ต่อระยะให้แครี่', 'เลือด ' + mf(TIER['role']['Support']['hp'][2]) + ' ตอนเลท'],
    ['มิด', 'คุมกลางแผนที่ ตีระยะกลาง', 'ตัวทำเกมตอนแย่งเซราฟีน', 'แถวสองคู่แครี่ คุมด้วยสถานะ', 'ตัวคูณทั่วไป'],
    ['แครี่', 'ยังเบา (ดาเมจ ' + mf(TIER['role']['Carry']['d'][0]) + ')', 'แหล่งดาเมจหลัก', 'ตัวปิดเกม ยิงป้อมโดยมีแทงก์', 'ดาเมจ ' + mf(TIER['role']['Carry']['d'][2]) + ' ตอนเลท'],
    ['แทงก์', 'ยังไม่จำเป็น เว้นแต่โดนบุกเร็ว', 'ค้ำหน้า บล็อกทาง', 'หัวใจการบุก: ยืนในระยะป้อมรับกระสุน', 'เลือด ' + mf(TIER['role']['Tank']['hp'][2]) + ' ตอนเลท'],
]
gloss = [['อัลติ (ultimate)', f'ท่าไม้ตายของลอร์ด ทุก {lit["ultEvery"]} แต้มของผลรวมลูกเต๋า = 1 ครั้ง'], ['ทริปไวร์', 'นัดที่ป้อม/เน็กซัสยิงทันทีเมื่อศัตรูเดินเข้าระยะ'],
         ['กฎแทงก์', f'ตีป้อมจากนอกระยะโดยไม่มีพวกยืนในระยะ เหลือ {C.pct(K["UNTANKED"])}'], ['ยืนหยัดครั้งสุดท้าย (Last Stand)', 'โล่และพลังพิเศษของป้อม/เน็กซัสตอนเลือดต่ำ'],
         ['บ่อน้ำ (fountain)', '6 ช่องติดเน็กซัสที่ฮีลยูนิตเรา'], ['คำสาป (Curse)', f'ตั้งแต่รอบ {K["CURSE"]} เน็กซัสเสียเลือดทุกรอบ'],
         ['พร x2', 'บัฟตีแรง 2 เท่าจากการฆ่าเซราฟีน'], ['ตัวฟัก / ซัมมอน', f'{C.n("a_jung")}ที่{C.n("b_den")}ฟักให้ฟรี'],
         ['ดาเมจจริง (true damage)', 'ไม่หักเกราะ โล่ซับไม่ได้ หลบไม่ได้'], ['ฆ่าทันที (doom)', 'ตายเลยไม่ว่าเลือดเท่าไร'],
         ['ออร่า', 'ผลที่นักรบให้พวกรอบตัว (ฮีล โล่ ดาเมจ ระยะ)'], ['คริ (critical)', f'ดาเมจ ×{N["CRIT"]:g} ตามโอกาสของยูนิต'],
         ['สิ่งก่อสร้างประจำเผ่า', 'สิ่งก่อสร้างพิเศษ 1 หลังต่อเผ่า'], ['พักรบ', 'รอบที่ 1 ที่ห้ามตี']]
roles = f'''
<h2>5 สายของนักรบ</h2>
{table(['สาย', PHN[0], PHN[1], PHN[2], 'ตัวคูณเด่น'], role_tbl, 'small', ['11%', '24%', '24%', '24%', '17%'])}
<p>ทุกเผ่ามีนักรบครบ 5 สาย (ป่า ซัพพอร์ต มิด แครี่ แทงก์) ตัวคูณแยกตามสายทำให้ป่าแรงตอนต้นแต่ตกตอนเลท แครี่บางตอนต้นแต่แรงที่สุดตอนเลท และแทงก์ถึกตามแครี่ทัน</p>
<div class="two"><div>
<h2>หลักการเล่นที่ใช้ได้ทุกเผ่า</h2>
{ul(['<b>เดินก่อน ตีทีหลัง</b>: ตีแล้วเดินต่อไม่ได้ จัดตำแหน่งให้เสร็จก่อนกดตี',
     '<b>รุมทีละตัว</b>: ศัตรูมีฮีลต้นเทิร์นหลายแบบ ดาเมจกระจายจะหายไปหมด ฆ่าให้ขาดเพื่อเอาค่าหัว',
     '<b>อย่าเดินออกนอกระยะป้อมแล้วกลับเข้าใหม่</b> ในเทิร์นเดียว จะโดนทริปไวร์ซ้ำ',
     '<b>หมุนเวียนบ่อน้ำ</b>: ตัวเจ็บถอยมายืนบ่อน้ำ ตัวเลือดเต็มออกไปยืนแทน',
     '<b>ระวังปุ่ม AUTO</b>: บอทเดินเข้าหาตัวใกล้สุดและอาจเดินเข้าระยะป้อมฟรี',
     '<b>ลอร์ดตาย = แพ้</b> แม้เน็กซัสเลือดเต็ม เก็บยาเลือดไว้เสมอ'])}
</div><div>
<h2>อภิธานศัพท์</h2>
{table(['คำ', 'ความหมาย'], gloss, 'small gl', ['36%', '64%'])}
</div></div>'''
page('WIKI', 'สายนักรบ หลักการเล่น และศัพท์', roles, toc='สายนักรบ หลักการเล่น และศัพท์')


# ---------------------------------------------------------------- race chapters
def walk_txt(u, rc):
    if u.get('walk'):
        return f"{u['walk']} ช่องเสมอ"
    s = 'แต้มทอย' if not u.get('spd') else f"{u['spd']}× แต้มทอย"
    return s + (' +1' if rc == 'fish' else '')


def stat_cell(vals, m, i):
    return f'<span class="pv p{i}">{f(vals[i])}</span><small class="mm">{mf(m[i])}</small>'


def unit_card(u, rc, tip):
    T = TH['KIND'][u['k']]
    hp_t, d_t = u['tier']['hp'], u['tier']['d']
    rows = [[f"เลือด<small class='mm'>{src_th(hp_t['src'])}</small>"] + [stat_cell(u['ph']['hp'], hp_t['m'], i) for i in range(3)],
            [f"ดาเมจ<small class='mm'>{src_th(d_t['src'])}</small>"] + [stat_cell(u['ph']['d'], d_t['m'], i) for i in range(3)]]
    if u.get('cr'):
        rows.append([f"คริ ×{N['CRIT']:g}"] + [f'<span class="pv p{i}">{f(u["ph"]["d"][i] * N["CRIT"])}</span>' for i in range(3)])
    chips = [f"ระยะ {u['r']}" if u['r'] else 'ตีไม่ได้', f"เดิน {walk_txt(u, rc)}"]
    if u.get('cr'): chips.append(f"คริ {C.pct(u['cr'])}")
    if u.get('armEff'): chips.append(f"เกราะ {f(u['armEff'])}")
    if u.get('fly'): chips.append('บินได้')
    if rc == 'fairy': chips.append(f"หลบ {C.pct(lit['fairyDodge'])}")
    ch = ''.join(f'<span class="chip">{c}</span>' for c in chips)
    return f'''<div class="ucard"><div class="uh"><div><b>{T['n']}</b><span class="en">{u['n']}</span></div>{tag(ROLE[u['role']], 'r')}</div>
<div class="uc">{u['p']} ทอง · {u['f']} อาหาร</div><div class="chips">{ch}</div>
{table(['', 'ต้น', 'กลาง', 'เลท'], rows, 'ust', ['25%', '25%', '25%', '25%'])}
<p class="ut">{T['t']}</p><p class="tip"><b>วิธีใช้</b> {tip}</p></div>'''


def ult_examples(rc):
    X, L = C.ULT(rc), C.L(rc)
    arm = C.L('human')['arm']
    std = C.L('human')['ph']['hp']          # a lord on the general tier
    rows = []
    if rc == 'human':
        rows.append(['ต่อเป้า'] + [f"{f(X['flat'][i])} + {C.pf(X['pct'][i])}%" for i in range(3)])
        rows.append([f'ลอร์ดเลือดเต็ม (เลือด {" / ".join(f(v) for v in std)}, หักเกราะ {f(arm)})'] + phv([X['flat'][i] + X['pct'][i] / 100 * std[i] - arm for i in range(3)]))
        s4 = N['sera'][-1]['hp']
        rows.append([f'เซราฟีน 4 คน เลือดเต็ม {f(s4)}'] + phv([X['flat'][i] + X['pct'][i] / 100 * s4 for i in range(3)]))
        rows.append([f'ป้อมเลือดเต็ม {f(UNITS["b_tw_h"]["hp"])} ไม่มีแทงก์ (× {K["UNTANKED"]:g})'] + phv([(X['flat'][i] + X['pct'][i] / 100 * UNITS['b_tw_h']['hp']) * K['UNTANKED'] for i in range(3)]))
    elif rc == 'demon':
        rows.append(['นักรบ / สัตว์ป่า'] + ['ตายทันที'] * 3)
        rows.append([f'ลอร์ดเลือดเต็ม ({" / ".join(f(v) for v in std)})'] + phv([math.ceil(v / 4) for v in std]))
        rows.append(['ลอร์ดปีศาจเลือดเต็ม'] + phv([math.ceil(v / 4) for v in L['ph']['hp']]))
    elif rc == 'beast':
        rows.append(['ต่อเป้า'] + phv(X['dmg']))
        rows.append([f'ลอร์ด (เกราะ {f(arm)})'] + phv([max(N['LOW'], v - arm) for v in X['dmg']]))
        rows.append([f"{C.n('z_tank')} (เกราะ {f(UNITS['z_tank']['armEff'])})"] + phv([max(N['LOW'], v - UNITS['z_tank']['armEff']) for v in X['dmg']]))
        rows.append([f'ป้อม/เน็กซัส ไม่มีแทงก์ (× {K["UNTANKED"]:g})'] + phv([v * K['UNTANKED'] for v in X['dmg']]))
    elif rc == 'mage':
        rows.append(['ดาวตกต่อเป้า'] + phv(X['dmg']))
        rows.append([f'ลอร์ด (เกราะ {f(arm)})'] + phv([v - arm for v in X['dmg']]))
        rows.append([f"ตัวคูณ ({src_th(L['tier']['ult']['src'])})"] + phv(L['tier']['ult']['m'], mf))
    elif rc == 'dino':
        rows.append(['นักรบ / สัตว์ป่าใน 2 ช่อง'] + ['ถูกกิน'] * 3)
        rows.append(['ลอร์ดศัตรูใน 2 ช่อง'] + phv(X['lordDmg']))
        rows.append([f'หลังหักเกราะลอร์ด {f(arm)}'] + phv([v - arm for v in X['lordDmg']]))
        rows.append([f"ตัวอย่างฮีล: กิน{C.n('h_tank')}เลือดเต็ม"] + phv([C.hp('h_tank', i) for i in range(3)]))
    elif rc == 'fish':
        rows.append(['เปียก 1 ชั้น / เทิร์น'] + phv(X['soak']))
        rows.append(['เปียก 2 ชั้น / เทิร์น'] + phv([v * 2 for v in X['soak']]))
        rows.append(['น้ำท่วม (ชั้นที่ 3)'] + phv(X['flood']))
        rows.append([f'น้ำท่วมใส่ลอร์ด (หักเกราะ {f(arm)})'] + phv([v - arm for v in X['flood']]))
    elif rc == 'fairy':
        rows.append(['บินนาน'] + [f"{X['wing']} เทิร์น"] * 3)
        rows.append(['ดาเมจที่รับระหว่างบิน'] + ['0'] * 3)
    return table(['', *phh()], rows, 'num ex', ['37%', '21%', '21%', '21%'])


def ult_short(rc, i):
    X = C.ULT(rc)
    return {'human': lambda: f"{f(X['flat'][i])} + {C.pf(X['pct'][i])}%", 'demon': lambda: f"ฆ่านักรบ / ลอร์ด −{f(X['lordPct'])}%",
            'beast': lambda: f"{f(X['dmg'][i])} ทั้งแผนที่", 'mage': lambda: f"ดาวตก {f(X['dmg'][i])}", 'dino': lambda: f"ใส่ลอร์ด {f(X['lordDmg'][i])}",
            'fish': lambda: f"ชั้นละ {f(X['soak'][i])} ท่วม {f(X['flood'][i])}", 'fairy': lambda: f"บิน {X['wing']} เทิร์น"}[rc]()


def race_pages(rc):
    R, P = N['races'][rc], PROSE[rc]
    L, X = R['lord'], R['ult']
    Tn = RTH[rc]
    col = RCOL[rc]
    chap = f'บทที่ {RC.index(rc) + 1} · {Tn}'
    # page A: opener + lord
    lrows = [[f"เลือด<small class='mm'>{src_th(L['tier']['hp']['src'])}</small>"] + [stat_cell(L['ph']['hp'], L['tier']['hp']['m'], i) for i in range(3)],
             [f"ดาเมจ<small class='mm'>{src_th(L['tier']['d']['src'])}</small>"] + [stat_cell(L['ph']['d'], L['tier']['d']['m'], i) for i in range(3)],
             [f"คริ ×{N['CRIT']:g}"] + [f'<span class="pv p{i}">{f(L["ph"]["d"][i] * N["CRIT"])}</span>' for i in range(3)],
             [f"อัลติ<small class='mm'>{src_th(L['tier']['ult']['src'])}</small>"] + phv(L['tier']['ult']['m'], mf)]
    items = [('ลอร์ด', L['ph']['hp'])] + [(TH['KIND'][u['k']]['n'], u['ph']['hp']) for u in R['units']]
    curve = ''.join(f'<div class="cvb p{i}"><span>{PHN[i]}</span><b>{P["curve"][i]}</b></div>' for i in range(3))
    A = f'''
<div class="rhead" style="border-color:{col}"><div class="rmotto">{P['motto']}</div></div>
<div class="two"><div>
<p class="lead">{P['identity']}</p>
{box(f"พาสซีฟเผ่า · {TH['RACE'][rc]['pas']} <span class='en'>{R['pas']}</span>", f"<p>{TH['RACE'][rc]['pt']}</p>", 'pas')}
<h2>ความแรงตามช่วงเกม</h2><div class="curve">{curve}</div>
<h2>จุดแข็ง</h2>{ul(P['strengths'], 'good')}
<h2>จุดอ่อน</h2>{ul(P['weaknesses'], 'bad')}
</div><div>
{box(f"ลอร์ด{Tn}", table(['', 'ต้น', 'กลาง', 'เลท'], lrows, 'ust big', ['28%', '24%', '24%', '24%']) +
     f"<div class='chips'><span class='chip'>ระยะ {L['r']}</span><span class='chip'>คริ {C.pct(L['cr'])}</span><span class='chip'>เกราะ {f(L['arm'])}</span><span class='chip'>อัลติ: {C.un(rc)}</span></div>", 'lord')}
{bars(items, 'เลือดสูงสุด ต้น / กลาง / เลท')}
</div></div>'''
    page(Tn.upper() if False else R['n'].upper(), f"{Tn} <span class='en'>{R['n']}</span>", A, chap=chap, toc=f'{RC.index(rc) + 1}. {Tn}', cls='race', sub=TH['RACE'][rc]['t'])
    # page B: ultimate
    B = f'''
<div class="ultq"><b>ข้อความในเกม</b> {TH['ULT'][L['skin']]['t']}</div>
<div class="two"><div>
<h2>ทำงานยังไง ทีละขั้น</h2>{ol(P['ult_steps'], 'steps')}
{ult_diagram(rc)}
<div class="note">ทุกอัลติต้องมีผลรวมลูกเต๋าในเทิร์นครบ {lit['ultEvery']} ต่อหนึ่งครั้ง ใช้ในรอบพักรบไม่ได้ และนับเป็นการโจมตีของลอร์ด</div>
</div><div>
<h2>ตัวเลขตามช่วงเกม</h2>{ult_examples(rc)}
<p class="foot">ตัวเลขตัวอย่างไม่รวมการสุ่ม พร x2 และบัลลังก์รัตติกาล</p>
<h2>เคล็ดลับ</h2>{ul(P['ult_tips'])}
<h2>ศัตรูรับมือเผ่านี้ยังไง</h2>{ul(P['counter'], 'bad')}
</div></div>'''
    page('ULTIMATE', f"อัลติ: {C.un(rc)} <span class='en'>{X['n']}</span>", B, chap=chap, cls='race')
    # page C: units
    tips = {nm: t for nm, t in P['roles']}
    us = sorted(R['units'], key=lambda u: ROLE_ORDER.index(u['role']))
    cards = ''.join(unit_card(u, rc, tips.get(TH['KIND'][u['k']]['n'], '')) for u in us)
    ditems = [('ลอร์ด', L['ph']['d'])] + [(TH['KIND'][u['k']]['n'], u['ph']['d']) for u in us]
    C_ = f'<div class="ugrid">{cards}<div class="ucard chartcell">{bars(ditems, "ดาเมจต่อครั้ง ต้น / กลาง / เลท")}<p class="foot">ยังไม่รวมคริ ออร่า หรือพร x2</p></div></div>'
    page('WARRIORS', f'นักรบ{Tn}ทั้ง 5', C_, chap=chap, cls='race')
    # page D: structures + build + phase plan
    sig, tw = R['sig'], R['tower']
    D = f'''
<div class="two"><div>
{box(f"{TH['KIND'][sig['k']]['n']} <span class='en'>{sig['n']}</span>", f"<div class='chips'><span class='chip'>{sig['p']} ทอง</span><span class='chip'>{sig['f']} อาหาร</span><span class='chip'>{sig['e']} พลังงาน</span><span class='chip'>เลือด {f(sig['hp'])}</span><span class='chip'>สร้างได้ 1</span></div><p class='ut'>{TH['KIND'][sig['k']]['t']}</p><p>{P['sig_tip']}</p>", 'sig')}
</div><div>
{box(f"{TH['KIND'][tw['k']]['n']} <span class='en'>{tw['n']}</span>", f"<div class='chips'><span class='chip'>{tw['p']} ทอง</span><span class='chip'>เลือด {f(tw['hp'])}</span><span class='chip'>สร้างได้ {tw['max']}</span><span class='chip'>ระยะ {tw['r']}</span></div>" +
     table(['', 'ต้น', 'กลาง', 'เลท'], [['ยิง'] + phv(N['tw']['tower']), ['ยืนหยัด'] + phv([v * K['FORT_POW'] for v in N['tw']['tower']])], 'ust', ['28%', '24%', '24%', '24%']) +
     f"<p class='foot'>ยืนหยัดครั้งสุดท้ายเมื่อต่ำกว่า {f(tw['hp'] * K['FORT_AT'])} ได้โล่ {f(tw['hp'] * K['FORT_SH'])}</p>", 'sig')}
</div></div>
<h2>ลำดับการสร้างแนะนำ</h2>{ol(P['build'], 'build')}
<h2>คอมโบและเทคนิค</h2>{ul(P['combos'], 'good')}
<h2>แผนการเล่นตามช่วงเกม</h2>
<div class="plan">{''.join(f'<div class="pl p{i}"><div class="plh">{PHN[i]} <small>{PHR[i]}</small></div><p><b>ภาพรวม</b> {P["phase"][i][0]}</p><p><b>ไมโคร</b> {P["phase"][i][1]}</p><p class="kn"><b>ตัวเลขช่วงนี้</b> ลอร์ด {f(L["ph"]["hp"][i])} เลือด · ตี {f(L["ph"]["d"][i])} · อัลติ {ult_short(rc, i)} · ป้อมศัตรูยิง {f(N["tw"]["tower"][i])} เน็กซัส {f(N["tw"]["nexus"][i])}</p></div>' for i in range(3))}</div>'''
    page('PLAY GUIDE', f'สิ่งก่อสร้างและแผนการเล่น', D, chap=chap, cls='race')
    # page E: matchups
    E_ = f'''<h2>คู่แข่ง: ได้เปรียบ</h2>{ul([f"<b>{a}</b> — {b}" for a, b in P['good']], 'good')}
<h2>คู่แข่ง: ต้องระวัง</h2>{ul([f"<b>{a}</b> — {b}" for a, b in P['bad']], 'bad')}'''
    return E_


# put matchups at the bottom of page D to keep 4 pages per race
for rc in RC:
    extra = race_pages(rc)
    b = PAGES[-4]['body']; i = b.rindex('</div></div>')
    PAGES[-4]['body'] = b[:i] + extra + b[i:]

# ---------------------------------------------------------------- appendix
allrows = []
for rc in RC:
    for u in sorted(N['races'][rc]['units'], key=lambda u: ROLE_ORDER.index(u['role'])):
        allrows.append([f"<b style='color:{RCOL[rc]}'>{RTH[rc]}</b>", TH['KIND'][u['k']]['n'], ROLE[u['role']], f"{u['p']}/{u['f']}",
                        ' / '.join(f(v) for v in u['ph']['hp']), ' / '.join(f(v) for v in u['ph']['d']), u['r'],
                        ' '.join(x for x in [f"คริ {C.pct(u['cr'])}" if u.get('cr') else '', f"เกราะ {f(u['armEff'])}" if u.get('armEff') else '', 'บิน' if u.get('fly') else ''] if x)])
cols = ['เผ่า', 'นักรบ', 'สาย', 'ทอง/อาหาร', 'เลือด ต้น / กลาง / เลท', 'ดาเมจ ต้น / กลาง / เลท', 'ระยะ', 'อื่น ๆ']
wd = ['9%', '15%', '8%', '9%', '22%', '18%', '5%', '14%']
page('APPENDIX', 'ตารางรวมนักรบทั้งหมด (1/2)', table(cols, allrows[:20], 'app', wd), toc='ตารางรวมนักรบทั้งหมด')
ult_sum = []
for rc in RC:
    X = C.ULT(rc)
    s = {'human': lambda: ' / '.join(f"{f(X['flat'][i])}+{C.pf(X['pct'][i])}%" for i in range(3)),
         'demon': lambda: f"นักรบตาย · ลอร์ด −{f(X['lordPct'])}% ของที่เหลือ",
         'beast': lambda: ' / '.join(f(v) for v in X['dmg']) + ' ทั้งแผนที่',
         'mage': lambda: ' / '.join(f(v) for v in X['dmg']) + ' + มึนงง',
         'dino': lambda: 'กินนักรบ · ลอร์ด ' + ' / '.join(f(v) for v in X['lordDmg']),
         'fish': lambda: 'ชั้นละ ' + ' / '.join(f(v) for v in X['soak']) + ' · ท่วม ' + ' / '.join(f(v) for v in X['flood']),
         'fairy': lambda: f"บิน {X['wing']} เทิร์น หลบ {round(lit['wingDodge'][0]*100)}–{round(lit['wingDodge'][2]*100)}%"}[rc]()
    ult_sum.append([f"<b style='color:{RCOL[rc]}'>{RTH[rc]}</b>", C.un(rc), s])
page('APPENDIX', 'ตารางรวมนักรบทั้งหมด (2/2) และอัลติ', table(cols, allrows[20:], 'app', wd) + '<h2>อัลติทั้ง 7 (ต้น / กลาง / เลท)</h2>' + table(['เผ่า', 'อัลติ', 'ตัวเลข'], ult_sum, 'small', ['14%', '20%', '66%']))

# ascendancy proposals
asc_intro = '''<div class="warn">ข้อเสนอ ยังไม่อยู่ในเกม · ไม่มีตัวเลขเพราะยังไม่ได้ออกแบบค่าจริง</div>
<p>ข้อเสนอ "สายอาชีพลอร์ด" (Lord Ascendancy) จากสองเอกสารออกแบบ: ของ Claude และของ Gemini ทั้งคู่เสนอแนวเดียวกันคือ <b>เลือก 1 ใน 3 สายเมื่อเริ่มกลางเกม</b> ได้พาสซีฟและอัลติแบบใหม่ทันที แล้ว<b>ปลดล็อกความสามารถขั้นสุดท้ายอัตโนมัติเมื่อเริ่มเลทเกม</b> ตารางนี้สรุปแนวคิดของทั้ง 42 สายแบบสั้น ๆ</p>'''
def asc_tbl(rc):
    rows = [[f"<b>{a['name']}</b><br><small class='mm'>{a['by']} · {a['role']}</small>", a['mid'], a['ult'], a['late']] for a in ASC if a['race'] == rc]
    return f"<h3 style='color:{RCOL[rc]}'>{RTH[rc]}</h3>" + table(['สาย', 'กลางเกม (พาสซีฟ)', 'อัลติใหม่', 'เลทเกม'], rows, 'asc', ['22%', '26%', '26%', '26%'])
for i, grp in enumerate([RC[0:2], RC[2:4], RC[4:6], RC[6:7]]):
    body = (asc_intro if i == 0 else '<div class="warn">ข้อเสนอ ยังไม่อยู่ในเกม</div>') + ''.join(asc_tbl(rc) for rc in grp)
    page('PROPOSAL', f'ข้อเสนอสายอาชีพลอร์ด ({i + 1}/4)', body, toc='ข้อเสนอสายอาชีพลอร์ด (ยังไม่อยู่ในเกม)' if i == 0 else None)

# corrections + credits
corr = [
    f"ตัวคูณช่วงเกม: ร่างเดิมใช้ค่าเก่า ({'×1.35 / ×1.7'}) ค่าจริงตอนนี้คือ เลือด/ดาเมจ {' / '.join(mf(x) for x in TIER['all']['hp'])} อัลติ {' / '.join(mf(x) for x in TIER['all']['ult'])} ป้อม {' / '.join(mf(x) for x in TIER['all']['tw'])} และมีกฎตามสายกับลอร์ดบางเผ่าเพิ่ม",
    f"คำสาป: ร่างเดิมบอกเริ่มรอบ 16 แรงขึ้นทุกรอบ และกัดลอร์ดด้วย ค่าจริงคือเริ่มรอบ {K['CURSE']} กัดเน็กซัส {C.pct(K['CURSE_CUT'])} ({f(N['curseNexus'])}) ต่อรอบคงที่ ลอร์ดโดนเฉพาะเมื่อเน็กซัสของเขาแตกแล้ว",
    f"ยาเลือด: ร่างเดิม 80 ทอง ฮีล 8,000 ค่าจริง {G_['potion']['p']} ทอง ฮีล {f(lit['potionHeal'])}",
    "รายได้รอบ 1: ร่างเดิมบอกที่นั่งแรกไม่ได้เงิน ค่าจริงคือรอบ 1 ไม่มีใครได้รายได้",
    "ถังดินระเบิดใส่ป้อม: ร่างเดิมบอกโดนกฎแทงก์ถ้าลอร์ดยืนไกล ค่าจริงนับจากจุดระเบิด จึงไม่โดนลดเลย",
    f"ตัวบินยิงป้อมในระยะ: ร่างเดิมบอกได้ดาเมจเต็ม ค่าจริงยังโดนลดเหลือ {C.pct(K['UNTANKED'])} ถ้าไม่มีแทงก์เดินดิน",
    "ปีกแฟรี่กับคำสาป: ร่างเดิมแนะนำใช้ปีกหลบคำสาป ค่าจริงปีกกันคำสาปไม่ได้ และคำสาปกัดลอร์ดเฉพาะตอนเน็กซัสแตกแล้ว",
    f"ประตูดารา: ข้อความในเกมเขียน {f(lit['starDmg'])} แต่ลอร์ดจอมเวทมีตัวคูณเฉพาะ ดาเมจจริง {' / '.join(f(v) for v in C.ULT('mage')['dmg'])}",
]
credits = f'''
<h2>ร่างคู่มือที่แก้ตามโค้ดจริง</h2>
<p>แผนการเล่นในเล่มนี้ดัดแปลงจากร่างของ Gemini แล้วตรวจกับ core.js ทีละข้อ จุดที่ร่างเดิมไม่ตรงกับเกมตอนนี้:</p>
{ul(corr)}
<h2>เครดิต</h2>
{ul(['Written and built by Claude (Opus 5.5) agent',
     'Play guide drafted by Gemini (gemini-4-neon-xhigh)',
     'Ascendancy proposals by Claude and Gemini (gemini-4-carbon-high)',
     'Ascendancy summary table condensed by Gemini (gemini-4-carbon-high) via the agy CLI, checked by Claude',
     'Numbers: dumped from core.js (Patch 3.2 branch) with macOS JavaScriptCore · Thai names from lang-th.js',
     'Fonts: Sarabun, Krub · Printed with headless Google Chrome'])}
<h2>สร้างใหม่</h2>
<p>รัน <code>sh tools/handbook/build.sh</code> ในโฟลเดอร์เกม ตัวเลขทั้งหมดจะดึงจาก core.js ล่าสุดโดยอัตโนมัติ</p>'''
page('CREDITS', 'หมายเหตุและเครดิต', credits, toc='หมายเหตุและเครดิต')

# ---------------------------------------------------------------- render
toc_rows = [(p['toc'], i + 1) for i, p in enumerate(PAGES) if p.get('toc')]
toc_html = '<div class="toc">' + ''.join(f'<div class="tr"><span>{t}</span><i></i><b>{n}</b></div>' for t, n in toc_rows) + '</div>'
out = []
for i, p in enumerate(PAGES):
    if p.get('cls') == 'cover':
        out.append(f'<section class="page cover">{p["body"]}</section>')
        continue
    body = p['body'].replace('%%TOC%%', toc_html)
    sub = f'<div class="sub">{p["sub"]}</div>' if p.get('sub') else ''
    out.append(f'''<section class="page {p.get('cls', '')}"><div class="top">{tag(p['tag'])}<span class="chap">{p.get('chap', '')}</span></div>
<h1>{p['title']}</h1>{sub}<div class="body">{body}</div><div class="foot2"><span>Blood Isles · คู่มือตัวละคร Patch 3.2</span><b>{i + 1}</b></div></section>''')
CSS = open(os.path.join(HERE, 'book.css')).read()
open(os.path.join(OUT, 'book.html'), 'w').write(f'<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><title>Blood Isles คู่มือตัวละคร 3.2</title><style>{CSS}</style></head><body>{"".join(out)}</body></html>')
print('pages', len(PAGES))
