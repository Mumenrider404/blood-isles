#!/usr/bin/env python3
"""Build the Blood Isles Patch 3.2 notes deck (HTML; make.sh prints it to PDF with headless Chrome).
usage: gen.py BUILD_DIR OUT.html
BUILD_DIR holds nums31.json / nums32.json (nums.js on main:core.js and on the live core.js),
th.json (th.js on lang-th.js) and sim31-*.json / sim32-*.json (sim.js). Every game number on the
slides comes from those files; only wording lives here."""
import json, math, os, sys, glob, base64, statistics as st, collections as C

P = os.path.dirname(os.path.abspath(__file__))
B, OUT = sys.argv[1], sys.argv[2]
N = json.load(open(f'{B}/nums32.json'))      # live 3.2
O = json.load(open(f'{B}/nums31.json'))      # 3.1 baseline (main)
TH = json.load(open(f'{B}/th.json'))
f = lambda n: '—' if n is None else f'{round(n):,}'
pc = lambda x: f'{x * 100:g}%'
mx = lambda x: f'×{x:g}'

def sims(v):
    R = []
    for p in sorted(glob.glob(f'{B}/sim{v}-*.json')):
        if os.path.getsize(p): R += json.load(open(p))
    return R
S31, S32 = sims('31'), sims('32')

RC = ['human', 'demon', 'beast', 'mage', 'dino', 'fish', 'fairy']
RTH = TH['RACE']
ROLE = {'Support': 'ซัพพอร์ต', 'Mid': 'มิด', 'Carry': 'แครี่', 'Tank': 'แทงก์', 'Jungle': 'ป่า'}
PHN = ['ต้นเกม', 'กลางเกม', 'เลทเกม']
ULTN = TH['ULT']
SK = {rc: N['lords'][rc]['skin'] for rc in RC}
PA = N['PHASE_AT']
PRANGE = [f'รอบ 1–{PA[0] - 1}', f'รอบ {PA[0]}–{PA[1] - 1}', f'รอบ {PA[1]}+']
T, NX, FO, FT, U = N['towerD'], N['nexusD'], N['FOUNT'], N['FORT'], N['ult']
R = N['nexus']['r']
NXHP = N['nexus']['hp']
TW = N['towers']
OTW = O['towers']
otd = sorted({t['d'] for t in OTW.values()}); otr = sorted({t['r'] for t in OTW.values()})
tr = sorted({t['r'] for t in TW.values()})
CURSE_DMG = round(NXHP * N['CURSE_CUT'])
# 3.1 Curse (frozen baseline, main:core.js seaPhase): ((round - CURSE) * 4 + 4) * S on every Lord and Nexus
curse31 = lambda r: ((r - O['CURSE']) * 4 + 4) * O['S'] if r >= O['CURSE'] else 0
curse32 = lambda r: CURSE_DMG if r >= N['CURSE'] else 0
import re
_fl = re.search(r'floods for ([\d,]+)', O['text']['flord'])
OFLOOD = int(_fl.group(1).replace(',', '')) if _fl else None

# ---------- svg helpers ----------
def hexsvg(w, h, R=4, size=26, rng=3, path=None, marks=(), center='เน็กซัส', fount=True, dim=()):
    cx, cy = w / 2, h / 2
    pos = lambda q, r: (cx + size * math.sqrt(3) * (q + r / 2), cy + size * 1.5 * r)
    o = [f'<svg viewBox="0 0 {w} {h}" width="{w}" height="{h}" xmlns="http://www.w3.org/2000/svg" class="chart">',
         '<defs><marker id="ah" markerWidth="10" markerHeight="10" refX="6" refY="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#f2ead8"/></marker></defs>']
    for q in range(-R, R + 1):
        for r in range(-R, R + 1):
            d = max(abs(q), abs(r), abs(q + r))
            if d > R: continue
            x, y = pos(q, r)
            pts = ' '.join(f'{x + (size - 1.5) * math.cos(math.radians(60 * i - 30)):.1f},{y + (size - 1.5) * math.sin(math.radians(60 * i - 30)):.1f}' for i in range(6))
            if d == 0: fill, s = '#e8b04a', '#e8b04a'
            elif d == 1 and fount: fill, s = 'rgba(80,170,255,.32)', '#5aaaff'
            elif d <= rng: fill, s = 'rgba(220,60,40,.17)', '#7a2a20'
            else: fill, s = 'rgba(255,255,255,.035)', '#2c2c33'
            o.append(f'<polygon points="{pts}" fill="{fill}" stroke="{s}" stroke-width="1.2"/>')
    x0, y0 = pos(0, 0)
    o.append(f'<text x="{x0}" y="{y0 + 5}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#111">{center}</text>')
    if path:
        pts = [pos(*p) for p in path]
        o.append(f'<path d="M{" L".join(f"{x:.1f},{y:.1f}" for x, y in pts)}" fill="none" stroke="#f2ead8" stroke-width="3" stroke-dasharray="7 6" marker-end="url(#ah)"/>')
    for (q, r, c, t) in marks:
        x, y = pos(q, r)
        o.append(f'<circle cx="{x}" cy="{y}" r="12" fill="{c}" stroke="#111" stroke-width="2"/><text x="{x}" y="{y + 4.5}" text-anchor="middle" font-size="12.5" font-weight="800" fill="#111">{t}</text>')
    o.append('</svg>')
    return ''.join(o)

C31, C32, RED = '#6f7f99', '#e8b04a', '#d9483b'

def axis_y(x0, y0, w, h, vmax, ticks, fmt=lambda v: f'{v:,}'):
    o = []
    for t in ticks:
        y = y0 + h - h * t / vmax
        o.append(f'<line x1="{x0}" y1="{y:.1f}" x2="{x0 + w}" y2="{y:.1f}" stroke="#2a2a30"/><text x="{x0 - 8}" y="{y + 4:.1f}" text-anchor="end" font-size="12" fill="#8f897f">{fmt(t)}</text>')
    return ''.join(o)

def curse_chart(w=560, h=300):
    """cumulative Curse damage on one full-life Nexus, 3.1 vs 3.2"""
    x0, y0, cw, ch = 56, 14, w - 70, h - 50
    r0, r1 = O['CURSE'] - 1, 40
    vmax = NXHP * 1.25
    X = lambda r: x0 + cw * (r - r0) / (r1 - r0); Y = lambda v: y0 + ch - ch * min(v, vmax) / vmax
    def line(fn, col):
        tot, pts, dead = 0, [], None
        for r in range(r0, r1 + 1):
            tot += fn(r); pts.append((X(r), Y(tot)))
            if dead is None and tot >= NXHP: dead = r
        return f'<polyline points="{" ".join(f"{a:.1f},{b:.1f}" for a, b in pts)}" fill="none" stroke="{col}" stroke-width="3"/>', dead
    l1, d1 = line(curse31, C31); l2, d2 = line(curse32, C32)
    o = [f'<svg viewBox="0 0 {w} {h}" width="{w}" height="{h}" class="chart">', axis_y(x0, y0, cw, ch, vmax, [0, 12000, 24000, 36000, 48000, 60000])]
    o.append(f'<line x1="{x0}" y1="{Y(NXHP):.1f}" x2="{x0 + cw}" y2="{Y(NXHP):.1f}" stroke="{RED}" stroke-dasharray="6 5"/><text x="{x0 + cw}" y="{Y(NXHP) - 6:.1f}" text-anchor="end" font-size="13" fill="{RED}">เลือดเต็มเน็กซัส {f(NXHP)}</text>')
    for r in range(r0 + 1, r1 + 1, 3):
        o.append(f'<text x="{X(r):.1f}" y="{y0 + ch + 18}" text-anchor="middle" font-size="12" fill="#8f897f">{r}</text>')
    o.append(f'<text x="{x0 + cw / 2}" y="{h - 2}" text-anchor="middle" font-size="12.5" fill="#a8a299">รอบ</text>')
    o += [l1, l2]
    for d, col, lab in [(d1, C31, '3.1'), (d2, C32, '3.2')]:
        if d: o.append(f'<circle cx="{X(d):.1f}" cy="{Y(NXHP):.1f}" r="6" fill="{col}" stroke="#111" stroke-width="2"/><text x="{X(d) + (-10 if lab == "3.2" else 10):.1f}" y="{Y(NXHP) + (22 if lab == "3.2" else 40):.1f}" text-anchor="{"end" if lab == "3.2" else "start"}" font-size="13.5" font-weight="700" fill="{col}">{lab}: พังรอบ {d}</text>')
    o.append('</svg>')
    return ''.join(o), d1, d2

def hist_chart(w=620, h=290):
    e1, e2 = C.Counter(r['end'] for r in S31), C.Counter(r['end'] for r in S32)
    lo, hi = min(list(e1) + list(e2)), max(list(e1) + list(e2))
    n1, n2 = len(S31), len(S32)
    p1 = {k: 100 * v / n1 for k, v in e1.items()}; p2 = {k: 100 * v / n2 for k, v in e2.items()}
    vmax = max(list(p1.values()) + list(p2.values())) * 1.1
    vmax = math.ceil(vmax / 5) * 5
    x0, y0, cw, ch = 44, 10, w - 56, h - 46
    bw = cw / (hi - lo + 1)
    o = [f'<svg viewBox="0 0 {w} {h}" width="{w}" height="{h}" class="chart">', axis_y(x0, y0, cw, ch, vmax, range(0, vmax + 1, 5 if vmax <= 40 else 10), lambda v: f'{v}%')]
    for i in range(1, 3):
        x = x0 + (PA[i - 1] - lo) * bw
        if x0 <= x <= x0 + cw: o.append(f'<line x1="{x:.1f}" y1="{y0}" x2="{x:.1f}" y2="{y0 + ch}" stroke="#5a5040" stroke-dasharray="4 4"/><text x="{x + 4:.1f}" y="{y0 + 12}" font-size="12" fill="#8f897f">{PHN[i]}</text>')
    for k in range(lo, hi + 1):
        x = x0 + (k - lo) * bw
        for j, (p, col) in enumerate([(p1, C31), (p2, C32)]):
            v = p.get(k, 0)
            if v: o.append(f'<rect x="{x + 1 + j * (bw - 2) / 2:.1f}" y="{y0 + ch - ch * v / vmax:.1f}" width="{(bw - 2) / 2:.1f}" height="{ch * v / vmax:.1f}" fill="{col}"/>')
        if (k - lo) % 2 == 0 or hi - lo < 16: o.append(f'<text x="{x + bw / 2:.1f}" y="{y0 + ch + 16}" text-anchor="middle" font-size="11.5" fill="#8f897f">{k}</text>')
    o.append(f'<text x="{x0 + cw / 2}" y="{h - 2}" text-anchor="middle" font-size="12.5" fill="#a8a299">รอบที่เกมจบ (% ของเกม)</text></svg>')
    return ''.join(o)

CAUSE = [('curse', 'คำสาป', RED), ('warrior', 'นักรบ', '#c9a66b'), ('lord', 'ลอร์ด', '#8fd16a'), ('ult', 'อัลติ', '#b58cff'),
         ('def', 'หอ/เน็กซัส', '#5aaaff'), ('wild', 'เซราฟีน/มอนป่า', '#7d7871'), ('other', 'อื่น ๆ', '#4a4a52')]
def causes(Rs):
    c = C.Counter()
    for r in Rs:
        for e in r['elim']:
            s = e[2]; s = 'def' if s in ('tower', 'nexus') else 'wild' if s in ('angel', 'creep') else s if s in ('curse', 'warrior', 'lord', 'ult') else 'other'
            c[s] += 1
    return c

def cause_chart(w=560):
    rows = [('3.1', causes(S31), len(S31)), ('3.2', causes(S32), len(S32))]
    o = [f'<svg viewBox="0 0 {w} 150" width="{w}" height="150" class="chart">']
    x0, bw = 40, w - 44
    for i, (lab, c, n) in enumerate(rows):
        y, tot, x = 8 + i * 52, sum(c.values()), x0
        o.append(f'<text x="0" y="{y + 24}" font-size="15" font-weight="700" fill="{C31 if i == 0 else C32}">{lab}</text>')
        for k, nm, col in CAUSE:
            v = c.get(k, 0)
            if not v: continue
            ww = bw * v / tot
            o.append(f'<rect x="{x:.1f}" y="{y}" width="{ww:.1f}" height="36" fill="{col}"/>')
            if ww > 34: o.append(f'<text x="{x + ww / 2:.1f}" y="{y + 23}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#111">{round(100 * v / tot)}%</text>')
            x += ww
    lx = x0
    for k, nm, col in CAUSE:
        o.append(f'<rect x="{lx}" y="122" width="11" height="11" fill="{col}"/><text x="{lx + 15}" y="132" font-size="12.5" fill="#bdb6aa">{nm}</text>')
        lx += 22 + len(nm) * 7.6
    o.append('</svg>')
    return ''.join(o)

def wilson(k, n, z=1.96):
    if not n: return 0, 0, 0
    p = k / n; d = 1 + z * z / n; c = (p + z * z / (2 * n)) / d; m = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return p, max(0, c - m), min(1, c + m)

def wr(Rs):
    w = C.Counter(r['win'] for r in Rs); pl = C.Counter(c for r in Rs for c in r['rc'])
    return {rc: (w[rc], pl[rc]) for rc in RC}

def wr_chart(w=560, h=380):
    a, b = wr(S31), wr(S32)
    x0, cw, rh = 80, w - 175, (h - 40) / 7
    vmax = 0.6
    X = lambda v: x0 + cw * v / vmax
    o = [f'<svg viewBox="0 0 {w} {h}" width="{w}" height="{h}" class="chart">']
    for t in [0, .1, .2, .3, .4, .5, .6]:
        o.append(f'<line x1="{X(t):.1f}" y1="4" x2="{X(t):.1f}" y2="{h - 30}" stroke="#2a2a30"/><text x="{X(t):.1f}" y="{h - 16}" text-anchor="middle" font-size="12" fill="#8f897f">{round(t * 100)}%</text>')
    o.append(f'<line x1="{X(.25):.1f}" y1="4" x2="{X(.25):.1f}" y2="{h - 30}" stroke="#a8a299" stroke-dasharray="5 4"/><text x="{X(.25):.1f}" y="{h - 1}" text-anchor="middle" font-size="11.5" fill="#a8a299">เส้นประ = ส่วนแบ่งยุติธรรม 25%</text>')
    for i, rc in enumerate(RC):
        y = 6 + i * rh
        o.append(f'<text x="{x0 - 10}" y="{y + rh / 2 + 4:.1f}" text-anchor="end" font-size="14" fill="#e9e4da">{RTH[rc]}</text>')
        for j, (D, col) in enumerate([(a, C31), (b, C32)]):
            k, n = D[rc]; p, lo, hi = wilson(k, n); yy = y + 5 + j * (rh - 12) / 2; bh = (rh - 14) / 2
            o.append(f'<rect x="{x0}" y="{yy:.1f}" width="{X(p) - x0:.1f}" height="{bh:.1f}" fill="{col}"/>')
            o.append(f'<line x1="{X(lo):.1f}" y1="{yy + bh / 2:.1f}" x2="{X(hi):.1f}" y2="{yy + bh / 2:.1f}" stroke="#f2ead8" stroke-width="1.4"/>')
            o.append(f'<text x="{w - 2}" y="{yy + bh - 1:.1f}" text-anchor="end" font-size="11.5" fill="{col}">{p * 100:.0f}% ({k}/{n})</text>')
    o.append('</svg>')
    return ''.join(o)

# ---------- building blocks ----------
def tag(t): return f'<div class="tag">{t}</div>'
slides = []
def slide(body, cls=''): slides.append(f'<section class="slide {cls}">{body}<div class="pn">{len(slides) + 1}</div></section>' if cls != 'cover' else f'<section class="slide cover">{body}</section>')
def head(t, title, sub=''): return f'{tag(t)}<h1>{title}</h1>' + (f'<p class="sub">{sub}</p>' if sub else '')
def table(cols, rows, cls=''):
    h = ''.join(f'<th>{c}</th>' for c in cols)
    b = ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows)
    return f'<table class="{cls}"><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table>'
old = lambda s: f'<span class="old">{s}</span>'
new = lambda s: f'<span class="new">{s}</span>'
def card(k, t, b, c=''): return f'<div class="card {c}"><div class="ck">{k}</div><div class="ct">{t}</div><div class="cb">{b}</div></div>'
arrow3 = lambda L: ' → '.join(f(v) for v in L)
def b64(p, mime): return f'data:{mime};base64,' + base64.b64encode(open(p, 'rb').read()).decode()
def shot(n): return b64(f'{P}/shots/{n}.jpg', 'image/jpeg')
def ph(n, cap, sub=''): return f'<figure class="ph"><img src="{shot(n)}"><figcaption><b>{cap}</b>{(" " + sub) if sub else ""}</figcaption></figure>'
def pgrid(items, cols=2): return f'<div class="pg{cols}">' + ''.join(ph(*x) for x in items) + '</div>'

# 1 cover
slide(f'''<div class="cover-img" style="background-image:url({b64(f"{P}/cover.jpg", "image/jpeg")})"></div>
<div class="cover-txt">{tag('PATCH NOTES')}<div class="big">Blood Isles</div><div class="ver">Patch 3.2</div>
<div class="tl">ป้อมและเน็กซัสยิงเอง · วงระยะป้อมเห็นตลอด · เกม 3 ช่วง · บ่อน้ำรอบเน็กซัส · คำสาปใหม่ · อัลติอลังการทั้ง 7 ลอร์ด · กราฟสถิติ</div></div>''', 'cover')

# 2 overview
L0 = N['lords']['human']['hp'][0]
slide(head('OVERVIEW', 'สรุป Patch 3.2', 'บุกบ้านต้องมีแผน ต้องมีตัวรับป้อม และแต่ละช่วงเกมเล่นต่างกัน') + '<div class="grid4">' +
    card('ป้อม & เน็กซัส', f'หอ {f(T[0])} · เน็กซัส {f(NX[0])}', f'ดาเมจจริง ระยะ {R} ช่อง ยิงทันทีที่ศัตรูเดินเข้าระยะ แล้วยิงทุกรอบ', 'sm') +
    card('กฎแท้งค์', f'ไม่มีแท้งค์ ดาเมจ −{round((1 - FT["UNTANKED"]) * 100)}%', 'ตีป้อมจากนอกระยะ ต้องมีพวกยืนรับในระยะ', 'sm') +
    card('ยืนหยัดครั้งสุดท้าย', f'เลือด &lt; {pc(FT["FORT_AT"])} ได้โล่', f'โล่ {pc(FT["FORT_SH"])} · รับดาเมจ −{pc(FT["FORT_CUT"])} · ยิง ×{FT["FORT_POW"]:g} · {FT["FORT_T"]} รอบ', 'sm') +
    card('เกม 3 ช่วง', ' · '.join(PHN), f'{PRANGE[0]} / {PRANGE[1]} / {PRANGE[2]} ทุกอย่างแรงขึ้น พร้อมแสงเช้า เย็น กลางคืน', 'sm') +
    card('ลอร์ด & ยา', f'ลอร์ด {f(L0)} · ยา {" / ".join(f(v) for v in N["potion"].get("heals") or [N["potion"]["heal"]])}', f'เลือดลอร์ดฐานลดจาก {f(O["lord"]["hp"])} ยาเลือดราคา {N["potion"]["p"]} ทอง', 'sm') +
    card('บ่อน้ำ', f'ฮีล {" / ".join(f(v) for v in FO)}', '6 ช่องรอบเน็กซัส ฮีลยูนิตเราทุกเทิร์น ห้ามสร้างทับ', 'sm') +
    card('ฝน & คำสาป', f'น้ำท่วม {f(U[0]["flood"])} · คำสาป {pc(N["CURSE_CUT"])}', f'คำสาปเริ่มรอบ {N["CURSE"]} โดนเน็กซัส ลอร์ดโดนเมื่อเน็กซัสแตกแล้ว', 'sm') +
    card('ของวิเศษ & เน็กซัส', 'ของใหม่ 4 ชิ้น', 'ประตูโลหิต โจมตีทางอากาศ ขนนกฟีนิกซ์ รุ่งอรุณ · เน็กซัสแตกยังไม่แพ้ ต้องฆ่าลอร์ด', 'sm') + '</div>' +
    '<p class="foot">ตัวเลขทุกตัวในเล่มนี้ดึงจาก core.js ของเกมโดยตรง (ต้นเกม → กลางเกม → เลทเกม) ส่วนผลจำลองมาจากเกมบอทล้วน</p>')

# 3 towers & nexus table
slide(head('DEFENCE', 'ป้อมและเน็กซัส', 'เปลี่ยนจาก Patch 3.1') + table(['เรื่อง', 'เดิม (3.1)', 'ใหม่ (3.2)'], [
    ['ดาเมจหอ (250 ทอง)', old(f'{f(otd[0])}–{f(otd[-1])} ต่างกันตามเผ่า'), new(f'{arrow3(T)}') + ' <span class="dim">ต้น → กลาง → เลท</span>'],
    ['ดาเมจเน็กซัส', old('ไม่ยิง' if not O['nexus']['d'] else f(O['nexus']['d'])), new(arrow3(NX))],
    ['ระยะ', old(f'{otr[0]}–{otr[-1]} ช่อง ต่างกันตามเผ่า'), new(f'{R} ช่อง ทุกเผ่า ทั้งหอและเน็กซัส')],
    ['ยิงเมื่อไหร่', old('ต้นเทิร์นเจ้าของ'), new('ทันทีที่ศัตรูเดินเข้าระยะ + ต้นเทิร์นเจ้าของ รอบละครั้ง')],
    ['เล็งใคร', old('ตัวที่เลือดน้อยสุด'), new('ตัวที่ใกล้ที่สุด (แท้งค์ที่ยืนหน้าสุดจึงรับแทน)')],
    ['ชนิดดาเมจ', old('ดาเมจปกติ หักเกราะ'), new('ดาเมจจริง ไม่สนเกราะ โล่ และการหลบ')],
    ['ตัวบิน', old('หอยิงได้'), new('หอยิงไม่ได้ · เน็กซัสยิงได้')],
    ['ป้องกันตัวเอง', old('ไม่มี'), new(f'กฎแท้งค์ (−{round((1 - FT["UNTANKED"]) * 100)}%) + ยืนหยัดครั้งสุดท้าย')],
    ['เมื่อเน็กซัสแตก', old('ตกรอบทันที ทุกอย่างพัง'), new('ยังไม่แพ้ บ่อน้ำหยุด สร้างไม่ได้ ต้องฆ่าลอร์ด')],
    ['เห็นระยะ', old('ต้องชี้เมาส์ที่ป้อม'), new('วงเหลืองจางรอบป้อมทุกหลังตลอดเวลา · ชี้หรือเลือกแล้วเปลี่ยนเป็นแดง/ทอง')],
], 'tight') + '<p class="foot">หอยังสร้างได้ 2 หลังใกล้เน็กซัส ราคา 250 ทอง เลือดหอเท่าเดิม · รอบที่ 1 เป็นรอบพักรบ ป้อมยังไม่ยิง</p>')

# 3b towers in game: yellow reach rings
slide(head('DEFENCE', 'วงระยะป้อม: เห็นตลอดเวลา', 'ใหม่: ป้อมและเน็กซัสทุกหลังมีวงเหลืองจางบอกระยะยิง ไม่ต้องชี้เมาส์') + f'''<div class="split l"><div>{ph('rings_wide', 'ทั้งแผนที่', 'หอ 2 หลัง + เน็กซัส ของทั้งสองฝ่าย')}</div><div>{ph('rings_close', 'ใกล้ ๆ', 'วงละหนึ่งป้อม ซ้อนกันได้')}
<ul class="pts sm" style="margin-top:10px"><li>ระยะ {R} ช่อง เท่ากันทุกเผ่า ทั้งหอและเน็กซัส</li><li>แต่ละป้อมมีวงของตัวเอง วงซ้อนกันจะเห็นเส้นตัดกัน</li><li>สร้างป้อมใหม่วงขึ้นทันที ป้อมแตกวงหาย</li><li>ชี้หรือเลือกป้อม วงเหลืองของป้อมนั้นหลบให้วงแดง (ศัตรู) หรือทอง (ของเรา)</li></ul></div></div>''')

# 4 when does it fire
hx = hexsvg(440, 400, rng=R, path=[(0, -4), (1, -4), (1, -3)], marks=[(1, -3, '#ff6a4a', '!'), (0, -4, '#f2ead8', 'ศ'), (-2, 2, '#9fd0ff', 'บิน')])
slide(head('DEFENCE', 'ป้อมยิงเมื่อไหร่', 'สองจังหวะ: ตอนเดินเข้าระยะ และทุกรอบ') + f'''
<div class="split"><div class="fig">{hx}<div class="legend"><span><i style="background:#e8b04a"></i>เน็กซัส</span><span><i style="background:rgba(80,170,255,.6)"></i>บ่อน้ำ (1 ช่อง)</span><span><i style="background:rgba(220,60,40,.45)"></i>ระยะยิง ({R} ช่อง)</span></div></div>
<div class="steps">
<div class="step"><b>1</b><div><h3>เดินเข้าระยะ = โดนทันที</h3><p>ศัตรู (ศ) เดินจากนอกระยะเข้ามา ป้อมยิงหนึ่งนัดทันที หอ {f(T[0])} เน็กซัส {f(NX[0])} (ต้นเกม) เดินต่อในระยะไม่โดนซ้ำ</p></div></div>
<div class="step"><b>2</b><div><h3>ทุกรอบ ตอนเริ่มเทิร์นเจ้าของ</h3><p>ยิงศัตรูที่ใกล้ที่สุดในระยะหนึ่งนัด ยูนิตก่อนสิ่งก่อสร้าง ใกล้เท่ากันยิงตัวเลือดน้อยกว่า</p></div></div>
<div class="step"><b>3</b><div><h3>ตัวบิน</h3><p>หอยิงตัวบินไม่ได้ เน็กซัสยิงได้ ลอร์ดแฟรี่ที่กางปีกแฟรี่อยู่ไม่มีใครแตะได้</p></div></div>
<div class="note">วาร์ปเข้าระยะด้วยประตูดาราไม่นับว่าเดินเข้า · วางผู้โดยสารลงในระยะ โดนยิงทันที</div></div></div>''')

# 5 tank rule
h1 = hexsvg(400, 330, size=22, rng=R, marks=[(0, -4, '#ff6a4a', 'A')])
h2 = hexsvg(400, 330, size=22, rng=R, marks=[(0, -4, '#ff6a4a', 'A'), (1, -2, '#8fd16a', 'T')])
slide(head('DEFENCE', 'กฎแท้งค์', f'ตีหอหรือเน็กซัสจากนอกระยะ {R} ช่อง ต้องมีพวกยืนรับอยู่ในระยะ') + f'''
<div class="duo"><div class="fig">{h1}<div class="cap bad">ไม่มีแท้งค์ · ดาเมจเหลือ {pc(FT['UNTANKED'])}</div><p>ตัวตีไกล (A) ยิงจากนอกระยะ ไม่มีพวกยืนในระยะ</p></div>
<div class="fig">{h2}<div class="cap good">มีแท้งค์ · ดาเมจเต็ม 100%</div><p>มีพวก (T) ยืนในระยะ ป้อมยิง T เพราะใกล้สุด ส่วน A ตีได้เต็ม</p></div></div>
<p class="foot">ใช้กับทุกอย่างที่มาจากนอกระยะ: ตีปกติ อัลติ ไฟมังกร ยอดหอดารา คลื่นแนวปะการัง · ถังดินระเบิดนับจากจุดที่ตก จึงตีเต็ม · ตัวที่ยืนในระยะตีได้เต็มเสมอ
· <b>ไม่นับเป็นแท้งค์:</b> ตัวอัญเชิญ (ตัวอ่อนจากรังอสูร) และตัวบินที่หอยิงไม่ได้ (ตัวบินตีหอเองก็ต้องมีแท้งค์ภาคพื้นด้วย)</p>''')

# 5b towers in game: every race, selection, -70% badge, aim reticle
slide(head('DEFENCE', 'ป้อมในเกม: เล็ง ป้าย และเป้า', 'ภาพจริงจากเกม หน้าจอภาษาอังกฤษ') + pgrid([
    ('tower_row', 'หอทั้ง 7 เผ่า', f'ราคา 250 ทอง ยิง {f(T[0])} ระยะ {R} ช่องเท่ากัน ต่างกันที่หน้าตาและเลือด'),
    ('sel_tower', 'เลือกหอศัตรู', 'วงแดงกระพริบ วงเหลืองของหอนั้นหลบให้'),
    ('badge', f'ป้าย −{round((1 - FT["UNTANKED"]) * 100)}%', 'เลือกตัวตีไกลที่อยู่นอกระยะ ป้ายขึ้นเหนือป้อมที่จะตีได้แค่ 30% เพราะไม่มีแท้งค์'),
    ('telegraph', 'เป้าเล็ง', 'วงเล็งบอกล่วงหน้าว่าป้อมศัตรูจะยิงตัวไหนตอนเทิร์นเจ้าของเริ่ม'),
], 2))

# 6 last stand
def hpbar(lbl, m):
    sh = m * FT['FORT_SH']; a = FT['FORT_AT'] * 100 - 2
    return f'''<div class="hp"><div class="hpl">{lbl}<span>เลือดเต็ม {f(m)}</span></div>
<div class="bar"><div class="fill" style="width:{a}%"></div><div class="shd" style="left:{a}%;width:{FT['FORT_SH'] * 100}%"></div><div class="mark" style="left:{FT['FORT_AT'] * 100}%"><span>{pc(FT['FORT_AT'])}</span></div></div>
<div class="hpn">ต่ำกว่า {f(m * FT['FORT_AT'])} → โล่ {f(sh)}</div></div>'''
ex = 10000
slide(head('DEFENCE', 'ยืนหยัดครั้งสุดท้าย', 'หอหรือเน็กซัสแต่ละหลังใช้ได้ครั้งเดียวต่อเกม') +
    '<div class="split"><div style="padding-top:18px">' + hpbar(TH['KIND']['b_core'], NXHP) + hpbar(TH['KIND']['b_tw_h'], TW['b_tw_h']['hp']) +
    f'<div class="legend" style="justify-content:flex-start"><span><i style="background:#d9483b"></i>เลือดที่เหลือ</span><span><i style="background:rgba(110,180,255,.75)"></i>โล่ยืนหยัด</span></div></div><div>' +
    table(['ผล', 'ค่า'], [
        ['เกิดเมื่อ', f'ศัตรูตีจนเลือดต่ำกว่า {pc(FT["FORT_AT"])} ครั้งแรก'],
        ['โล่', new(f'{pc(FT["FORT_SH"])} ของเลือดเต็ม')],
        ['รับดาเมจ', new(f'−{pc(FT["FORT_CUT"])} (ซ้อนกับกฎแท้งค์)')],
        ['ดาเมจที่ยิง', new(f'×{FT["FORT_POW"]:g} · หอ {f(T[0] * FT["FORT_POW"])} · เน็กซัส {f(NX[0] * FT["FORT_POW"])}') + ' <span class="dim">(ต้นเกม)</span>'],
        ['นานเท่าไร', f'{FT["FORT_T"]} รอบ (นับที่เทิร์นเจ้าของ)'],
        ['คำสาป', 'ไม่ปลุกยืนหยัด และทะลุโล่ยืนหยัด'],
    ], 'tight') + f'''<div class="note" style="margin-top:14px">ตัวอย่าง: ตีเน็กซัส {f(ex)} จากนอกระยะ ไม่มีแท้งค์ ระหว่างยืนหยัด<br>
{f(ex)} × {FT["UNTANKED"]:g} × {1 - FT["FORT_CUT"]:g} = <b>{f(ex * FT["UNTANKED"] * (1 - FT["FORT_CUT"]))}</b> แล้วโล่ยังรับก่อนอีกชั้น</div></div></div>''')

# 6b last stand, nexus down, fountain, sky raid vs structures
slide(head('DEFENCE', 'ยืนหยัด เน็กซัสแตก บ่อน้ำ และ Sky Raid', 'ภาพจริงจากเกม') + pgrid([
    ('shield', 'ยืนหยัด: แถบโล่ขาว (ใหม่)', f'เลือดต่ำกว่า {pc(FT["FORT_AT"])} ได้โล่ {pc(FT["FORT_SH"])} เป็นแถบขาวต่อท้ายหลอดเลือด ยิงแรง ×{FT["FORT_POW"]:g} {FT["FORT_T"]} รอบ · หอทุกหลังมีหลอดเลือดใหญ่ขึ้น'),
    ('nexus_down', 'เน็กซัสแตก', 'เหลือแต่ฐาน ยังไม่แพ้ บ่อน้ำหยุดฮีล สร้างเพิ่มไม่ได้ ต้องฆ่าลอร์ดจึงจบ'),
    ('fount', 'บ่อน้ำ', f'6 ช่องรอบเน็กซัส ฮีล {" / ".join(f(v) for v in FO)} ทุกเทิร์น บอทเจ็บหนักเดินกลับมาฮีล'),
    ('raid_zone', 'Sky Raid (แก้ใหม่)', f'วงส้มรัศมี {N["RAID_R"]} ช่อง ทุกคนเห็น · สิ่งก่อสร้างไม่โดน · ปักบนช่องป้อมหรือเน็กซัสไม่ได้'),
], 2))

# 7 phases
TA = N['TIER']['all']
LIGHT = ['เช้า', 'เย็น', 'กลางคืน']
tl = ''.join(f'<div class="ph p{i}"><div class="lt">แสง{LIGHT[i]}</div><div class="pnm">{PHN[i]}</div><div class="pr">{PRANGE[i]}</div></div>' for i in range(3))
slide(head('PHASES', 'เกม 3 ช่วง', 'เข้าช่วงใหม่ = ทุกอย่างแรงขึ้น มีป้ายประกาศ เสียงกลอง แสงบนเกาะเปลี่ยน และแถบบนจอบอกช่วงปัจจุบัน') + f'<div class="tl3">{tl}</div>' +
    table(['ตัวคูณพื้นฐาน (ทุกตัว)', *PHN, 'ใช้กับ'], [
        ['เลือด', *[mx(v) for v in TA['hp']], 'ลอร์ดและนักรบ (เปอร์เซ็นต์เลือดคงเดิมตอนเปลี่ยนช่วง)'],
        ['พลังโจมตี', *[mx(v) for v in TA['d']], 'ลอร์ดและนักรบ'],
        ['อัลติ', *[mx(v) for v in TA['ult']], f'ดาเมจอัลติลอร์ด ({ULTN["dlord"]} คิดเป็น % จึงไม่สเกล)'],
        ['หอ / เน็กซัส', *[mx(v) for v in TA['tw']], 'ดาเมจที่หอและเน็กซัสยิง'],
    ], 'tight') + '<p class="foot">บางสายและบางลอร์ดมีตัวคูณของตัวเอง ดูหน้าถัดไป · มอนสเตอร์ป่าและเซราฟีนไม่สเกล · บ่อน้ำ ฝน และน้ำท่วมสเกลตามช่วงด้วย</p>')

# 8 TIER overrides
NOTE = {('role', 'Carry'): 'เบาช่วงต้น แบกเกมช่วงท้าย', ('role', 'Tank'): 'เลือดตามทันแครี่ช่วงเลท', ('role', 'Jungle'): 'แรงช่วงต้น แผ่วช่วงท้าย',
        ('role', 'Support'): 'นุ่มลงช่วงท้าย', ('k', 'mlord'): f'ลด{ULTN["mlord"]} (จอมเวทชนะมากเกินในซิม)',
        ('k', 'dlord'): 'ลอร์ดปีศาจทนและแรงขึ้น', ('k', 'zlord'): 'ลอร์ดไดโนทนขึ้น คำรามแรงขึ้น'}
STN = {'hp': 'เลือด', 'd': 'พลังโจมตี', 'ult': 'อัลติ', 'tw': 'หอ/เน็กซัส'}
LORDNAME = {v['skin']: f'ลอร์ด{RTH[rc]}' for rc, v in N['lords'].items()}
rows = []
for grp in ('role', 'k'):
    for key, stats in N['TIER'][grp].items():
        nm = (f'สาย{ROLE.get(key, key)}' if grp == 'role' else LORDNAME.get(key, TH['KIND'].get(key, key)))
        for i, (s, v) in enumerate(stats.items()):
            rows.append([nm if i == 0 else '', STN.get(s, s), *[mx(x) for x in v], NOTE.get((grp, key), '') if i == 0 else ''])
slide(head('PHASES', 'ตัวคูณเฉพาะสายและลอร์ด', 'ค่านี้แทนตัวคูณพื้นฐานเฉพาะค่าที่ระบุ (ลำดับ: ตัวละคร > สาย > พื้นฐาน)') +
    table(['กลุ่ม', 'ค่า', *PHN, 'เหตุผล'], rows, 'tight') +
    '<p class="foot">จูนโดย Gemini (gemini-4-neon-xhigh) จากเกมบอท 350 เกม (7 ชุดค่า × 50 เกม) ตรวจโดย Claude · ยังเป็นค่าระหว่างทดสอบ อาจเปลี่ยนหลังเล่นจริง</p>')

# 9 lords by phase
def ultcell(rc):
    sk = SK[rc]
    if sk == 'hlord': return ' → '.join(f(U[p]['kings']) for p in range(3)) + f' + {U[0]["kingsPct"]:g}%'
    if sk == 'dlord': return f'−{U[0]["damnPct"]:g}% ของเลือดลอร์ดที่เหลือ (ไม่สเกล)'
    if sk == 'alord': return arrow3([U[p]['orbital'] for p in range(3)]) + ' ทุกศัตรู'
    if sk == 'mlord': return arrow3([U[p]['star'] for p in range(3)]) + ' ดาวตก'
    if sk == 'zlord': return arrow3([U[p]['devour'] for p in range(3)]) + ' ใส่ลอร์ด'
    if sk == 'flord': return arrow3([U[p]['flood'] for p in range(3)]) + ' น้ำท่วม'
    if sk == 'ylord': return f'บิน {U[0]["wing"]} เทิร์น ไม่โดนดาเมจ'
    return ''
LD = N['lords']
slide(head('PHASES', 'ลอร์ดทั้ง 7 เผ่าตามช่วงเกม', 'ต้นเกม → กลางเกม → เลทเกม') +
    table(['เผ่า', 'เลือดลอร์ด', 'พลังโจมตี', f'อัลติ', 'ดาเมจอัลติ'],
          [[f'<b>{RTH[rc]}</b>', arrow3(LD[rc]['hp']), arrow3(LD[rc]['d']), f'{ULTN[SK[rc]]} <span class="dim">{" / ".join(mx(x) for x in LD[rc]["ult"])}</span>', ultcell(rc)] for rc in RC], 'tight') +
    f'<p class="foot">เลือดลอร์ดฐาน {f(N["lord"]["hp"])} (3.1: {f(O["lord"]["hp"])}) · ตอนเปลี่ยนช่วง เลือดสูงสุดเพิ่มและเลือดปัจจุบันคงเปอร์เซ็นต์เดิม · ดาเมจอัลติคือค่าก่อนหักเกราะ ไม่รวมดาเมจ ×2 หลังฆ่าเซราฟีน</p>')

# 10 structures & ult by phase
slide(head('PHASES', 'ตัวเลขอื่นตามช่วงเกม', 'ค่าจริงในเกมตอนนี้') + table(['', f'{PHN[0]} ({PRANGE[0]})', f'{PHN[1]} ({PRANGE[1]})', f'{PHN[2]} ({PRANGE[2]})'], [
    ['หอยิง', *map(f, T)], ['เน็กซัสยิง', *map(f, NX)], ['หอ / เน็กซัสยิงตอนยืนหยัด', *[f'{f(a * FT["FORT_POW"])} / {f(b * FT["FORT_POW"])}' for a, b in zip(T, NX)]],
    ['บ่อน้ำฮีล ต่อเทิร์น', *map(f, FO)],
    [f'{ULTN["flord"]}: ต่อชั้น ต่อเทิร์น', *[f(U[p]['soak']) for p in range(3)]], [f'{ULTN["flord"]}: น้ำท่วม', *[f(U[p]['flood']) for p in range(3)]],
    [f'{ULTN["alord"]}', *[f(U[p]['orbital']) for p in range(3)]], [f'{ULTN["mlord"]} ดาวตก', *[f(U[p]['star']) for p in range(3)]],
    [f'{ULTN["zlord"]} ใส่ลอร์ด', *[f(U[p]['devour']) for p in range(3)]], [f'{ULTN["hlord"]} (ส่วนคงที่)', *[f(U[p]['kings']) for p in range(3)]],
], 'num tight') + f'<p class="foot">คำสาปไม่สเกลตามช่วง: {pc(N["CURSE_CUT"])} ของเลือดเต็มเน็กซัส = {f(CURSE_DMG)} ต่อรอบ ตั้งแต่รอบ {N["CURSE"]} · เลือดและพลังโจมตีนักรบทุกตัวอยู่ในภาคผนวกท้ายเล่ม</p>')

# 11 lord, potion, fountain
hf = hexsvg(400, 360, size=25, R=3, rng=0, marks=[(1, 0, '#8fd16a', 'L'), (-1, 1, '#8fd16a', 'W'), (1, -1, '#ff6a4a', 'ศ'), (0, -2, '#8fd16a', 'W')])
slide(head('BALANCE', 'ลอร์ด ยาเลือด และบ่อน้ำ', 'อยู่รอดนานขึ้นด้วยการถอยกลับบ้าน ไม่ใช่ซื้อยาอย่างเดียว') + f'''
<div class="split r"><div class="fig">{hf}<div class="legend"><span><i style="background:rgba(80,170,255,.6)"></i>บ่อน้ำ 6 ช่อง</span><span><i style="background:#8fd16a"></i>ยูนิตเรา ได้ฮีล</span><span><i style="background:#ff6a4a"></i>ศัตรู ไม่ได้ฮีล</span></div></div><div>''' +
    table(['เรื่อง', 'เดิม', 'ใหม่'], [
        ['เลือดลอร์ดฐาน', old(f(O['lord']['hp'])), new(f(N['lord']['hp'])) + f' <span class="dim">(เลท {f(LD["human"]["hp"][2])})</span>'],
        ['ยาเลือด ฮีล', old(f(O['potion']['heal'])), new(' → '.join(f(v) for v in N['potion'].get('heals') or [N['potion']['heal']]) + ' <span class="dim">ต้น → กลาง → เลท</span>')],
        ['ยาเลือด ราคา', old(f'{O["potion"]["p"]} ทอง'), new(f'{N["potion"]["p"]} ทอง')],
        ['บ่อน้ำรอบเน็กซัส', old('ไม่มี'), new(f'ฮีล {" / ".join(f(v) for v in FO)} ต่อเทิร์น')],
    ], 'tight') + f'''<ul class="pts sm"><li>บ่อน้ำฮีลตอนเริ่มเทิร์นของ<b>ผู้เล่นทุกคน</b> เกม 4 คนจึงได้สูงสุด {f(FO[0] * 4)} / {f(FO[1] * 4)} / {f(FO[2] * 4)} ต่อรอบ</li>
<li>ฮีลลอร์ดและนักรบของเจ้าของเน็กซัส ไม่เกินเลือดเต็ม</li><li>สร้างสิ่งก่อสร้างบนบ่อน้ำไม่ได้ ค่ายทหารเริ่มเกมย้ายไปห่างเน็กซัส 2 ช่อง</li>
<li>ยาแพงขึ้นและฮีลน้อยลง ถอยมาบ่อน้ำคุ้มกว่า และยืนเฝ้าบ้านเป็นแท้งค์ได้ด้วย</li></ul></div></div>''')

# 12 rain
chips = ''.join(f'<div class="chip {c}">{t}</div><div class="arr">→</div>' for t, c in [('ร่ายครั้งที่ 1<br>เปียก ×1', ''), ('ร่ายครั้งที่ 2<br>เปียก ×2', ''), (f'ร่ายครั้งที่ 3<br>น้ำท่วม {f(U[0]["flood"])}', 'hot'), ('แห้ง 1 รอบ<br>เปียกไม่ได้', 'cool')]) + '<div class="chip">รอบถัดไป<br>เปียก ×1 ได้อีก</div>'
slide(head('BALANCE', f'{ULTN["flord"]}', 'อัลติลอร์ดเลวีอาธาน') + table(['เรื่อง', 'เดิม', 'ใหม่'], [
    ['ดาเมจน้ำท่วม (ครบ 3 ชั้น)', old(f(OFLOOD)), new(arrow3([U[p]['flood'] for p in range(3)])) + ' <span class="dim">ต้น → กลาง → เลท</span>'],
    ['หลังน้ำท่วม', old('เริ่มสะสมชั้นใหม่ได้ทันที'), new('ตัวนั้นเปียกไม่ได้ 1 รอบ (จนถึงเทิร์นเดิมของรอบถัดไป)')],
    ['ดาเมจต่อชั้น ต่อเทิร์น', f(O['ult'][0]['soak']), new(arrow3([U[p]['soak'] for p in range(3)])) + ' <span class="dim">สเกลตามช่วง</span>'],
], 'tight') + f'<div class="flow">{chips}</div>' +
    '<p class="foot">ฝนตกทั้งแผนที่ 3 เทิร์น ร่ายซ้ำเพื่อเพิ่มชั้นและเริ่มฝนใหม่ · ช่องข้อมูลยูนิตขึ้นว่า "ยังเปียกฝนไม่ได้" ระหว่างพัก · ภาพน้ำท่วมใหม่เป็นพายุงวงช้าง</p>')

# 13 curse
cc, d1, d2 = curse_chart()
k31 = sum(e[2] == 'curse' for r in S31 for e in r['elim']); k32 = sum(e[2] == 'curse' for r in S32 for e in r['elim'])
slide(head('BALANCE', 'คำสาปแบบใหม่', 'เดิมคำสาปปิดเกมเกือบทุกเกม ตอนนี้ไฟต์ช่วงท้ายเป็นตัวตัดสิน') + '<div class="split l"><div>' + table(['เรื่อง', 'เดิม', 'ใหม่'], [
    ['เริ่มรอบ', old(str(O['CURSE'])), new(str(N['CURSE']))],
    ['โดนใคร', old('ลอร์ดและเน็กซัสทุกคน'), new(f'เน็กซัส · ลอร์ดโดนเมื่อเน็กซัสแตกแล้ว เริ่ม {pc(N["CURSE_LORD"])} +{pc(N["CURSE_UP"])} ทุกรอบ')],
    ['ดาเมจต่อรอบ', old(f'{f(curse31(O["CURSE"]))} แล้วเพิ่มอีก {f(curse31(O["CURSE"]))} ทุกรอบ'), new(f'{pc(N["CURSE_CUT"])} ของเลือดเต็ม = {f(CURSE_DMG)} คงที่')],
    ['ยืนหยัดครั้งสุดท้าย', '—', new('คำสาปไม่ปลุก และทะลุโล่')],
    ['ลำดับ', old('ตามเลือด เสมอกันตามที่นั่ง'), new('ตามเลือด เสมอกันสุ่ม')],
], 'tight') + f'''<div class="kpis" style="margin-top:16px;grid-template-columns:1fr 1fr">
<div class="kpi"><div class="kl">ตกรอบเพราะคำสาป (ต่อ 100 เกม)</div><div class="kv"><s>{100 * k31 / len(S31):.0f}</s>{100 * k32 / len(S32):.0f}</div></div>
<div class="kpi"><div class="kl">ดาเมจคำสาปเฉลี่ยต่อเกม</div><div class="kv"><s>{f(st.mean(r["curse"] for r in S31))}</s>{f(st.mean(r["curse"] for r in S32))}</div></div></div></div>
<div class="fig"><h3 style="text-align:left;margin-bottom:6px">ดาเมจคำสาปสะสมบนเน็กซัสเลือดเต็ม <span class="k31"></span>3.1 <span class="k32"></span>3.2</h3>{cc}</div></div>''' +
    f'<p class="foot">กราฟคำนวณจากสูตรใน core.js ของแต่ละเวอร์ชัน (ไม่มีดาเมจอื่น) · ตัวเลขต่อ 100 เกมมาจากเกมบอท 4 ตัว {len(S31)} เกม (3.1) และ {len(S32)} เกม (3.2) · เลือกสูตรโดย Gemini (gemini-4-neon-xhigh) จาก 1,050 เกมจำลอง ตรวจโดย Claude</p>')

# 13b Seraphine and the Curse: the whole-game timeline
SE = N.get('sera') or {}
def doom():
    """rounds in which an untouched Nexus, then its Lord, die to the Curse alone (no healing)"""
    hp, r = 1.0, N['CURSE']
    while True:
        hp -= N['CURSE_CUT']
        if hp <= 1e-9: break
        r += 1
    nx, lp, k, r2, steps = r, 1.0, 0, r, []
    while lp > 1e-9:
        r2 += 1; cut = N['CURSE_LORD'] + N['CURSE_UP'] * k; k += 1; lp -= cut; steps.append((r2, cut))
    return nx, r2, steps
NXD, LDD, LSTEPS = doom()
def timeline_svg(w=1150, h=420):
    R1 = LDD + 2; x0, cw = 40, w - 70; X = lambda r: x0 + cw * (r - 1) / (R1 - 1)
    o = [f'<svg viewBox="0 0 {w} {h}" width="{w}" height="{h}" class="chart">']
    # phase bands
    bands = [(1, PA[0], '#3a2f1f', PHN[0]), (PA[0], PA[1], '#3a2420', PHN[1]), (PA[1], R1 + .5, '#1d2238', PHN[2])]
    for a, b, col, lab in bands:
        o.append(f'<rect x="{X(a) - 0:.1f}" y="40" width="{X(b) - X(a):.1f}" height="26" fill="{col}"/><text x="{(X(a) + X(b)) / 2:.1f}" y="58" text-anchor="middle" font-size="14" font-weight="700" fill="#e9e4da">{lab}</text>')
    # round ticks
    for r in range(1, R1 + 1):
        big = r in (1, SE.get('WAKE', 6), PA[0], PA[1], N['CURSE'], NXD, LDD) or r % 5 == 0
        o.append(f'<line x1="{X(r):.1f}" y1="68" x2="{X(r):.1f}" y2="{74 if not big else 80}" stroke="#6b645a"/>')
        if big: o.append(f'<text x="{X(r):.1f}" y="94" text-anchor="middle" font-size="12" fill="#a8a299">{r}</text>')
    o.append(f'<text x="{x0 - 8}" y="94" text-anchor="end" font-size="12" fill="#a8a299">รอบ</text>')
    # event rows
    W6 = SE.get('WAKE', 6)
    rows = [(1, 2, '#8a8174', 'พักรบ', 108), (1, W6, '#c9a14a', f'กลางแมพจ่าย {SE.get("ZONE_PAY", 150)}/เทิร์น', 130),
            (W6, R1 + .5, '#c07ad8', 'เซราฟีนเดินล่า (จนกว่าจะถูกฆ่า)', 108), (N['CURSE'], NXD + 1, RED, f'คำสาปกินเน็กซัส {pc(N["CURSE_CUT"])}/รอบ', 130), (NXD + 1, LDD + 1, '#ff8a6a', 'คำสาปกินลอร์ดที่ไม่มีเน็กซัส', 152)]
    for a, b, col, lab, y in rows:
        bw = max(6, X(b) - X(a)); inside = bw > len(lab) * 8.5 + 12
        o.append(f'<rect x="{X(a):.1f}" y="{y}" width="{bw:.1f}" height="16" rx="3" fill="{col}" opacity=".85"/><text x="{X(a) + 6 if inside else (X(a) + bw + 6 if X(a) + bw + len(lab) * 8.5 < w else X(a) - 6):.1f}" text-anchor="{"end" if not inside and X(a) + bw + len(lab) * 8.5 >= w else "start"}" y="{y + 12.5}" font-size="12.5" font-weight="600" fill="{"#121214" if inside else col}">{lab}</text>')
    # HP chart
    cy, ch = 190, 190; Y = lambda p: cy + ch - ch * p
    for p in (0, .25, .5, .75, 1):
        o.append(f'<line x1="{x0}" y1="{Y(p):.1f}" x2="{x0 + cw}" y2="{Y(p):.1f}" stroke="#2a2a2f"/><text x="{x0 - 6}" y="{Y(p) + 4:.1f}" text-anchor="end" font-size="11.5" fill="#8f897f">{int(p * 100)}%</text>')
    nx = [(1, 1.0), (N['CURSE'] - 1, 1.0)]; hp = 1.0
    for r in range(N['CURSE'], NXD + 1): hp = max(0, hp - N['CURSE_CUT']); nx.append((r, hp))
    ld = [(1, 1.0), (NXD, 1.0)]; lp = 1.0
    for r, cut in LSTEPS: lp = max(0, lp - cut); ld.append((r, lp))
    pl = lambda P, col, wd: f'<polyline points="{" ".join(f"{X(r):.1f},{Y(p):.1f}" for r, p in P)}" fill="none" stroke="{col}" stroke-width="{wd}" stroke-linejoin="round"/>'
    o += [pl(nx, '#7fb6ff', 3.5), pl(ld, C32, 3.5)]
    for r, lab, col, dy in [(W6, 'เซราฟีนตื่น', '#c07ad8', 0), (N['CURSE'], 'คำสาปเริ่ม', RED, 0), (NXD, f'เน็กซัสพัง (รอบ {NXD})', '#7fb6ff', 16), (LDD, f'ลอร์ดตาย (รอบ {LDD})', C32, 32)]:
        o.append(f'<line x1="{X(r):.1f}" y1="104" x2="{X(r):.1f}" y2="{cy + ch}" stroke="{col}" stroke-dasharray="4 4" opacity=".8"/>')
    o.append(f'<circle cx="{X(NXD):.1f}" cy="{Y(0):.1f}" r="6" fill="#7fb6ff" stroke="#111" stroke-width="2"/><text x="{X(NXD) - 8:.1f}" y="{Y(0) - 10:.1f}" text-anchor="end" font-size="13.5" font-weight="700" fill="#7fb6ff">เน็กซัสพัง รอบ {NXD}</text>')
    o.append(f'<circle cx="{X(LDD):.1f}" cy="{Y(0):.1f}" r="6" fill="{C32}" stroke="#111" stroke-width="2"/><text x="{X(LDD) - 8:.1f}" y="{Y(.12):.1f}" text-anchor="end" font-size="13.5" font-weight="700" fill="{C32}">ลอร์ดตาย รอบ {LDD}</text>')
    o.append(f'<text x="{x0 + 6}" y="{cy + ch + 26}" font-size="13" fill="#7fb6ff">━ เลือดเน็กซัส</text><text x="{x0 + 130}" y="{cy + ch + 26}" font-size="13" fill="{C32}">━ เลือดลอร์ด</text>')
    o.append('</svg>'); return ''.join(o)
slide(head('TIMELINE', 'เซราฟีนและคำสาป: ไทม์ไลน์ทั้งเกม', f'ถ้าไม่มีใครตีกันเลย คำสาปอย่างเดียวพังเน็กซัสรอบ {NXD} และฆ่าลอร์ดรอบ {LDD} เกมจึงต้องจบเสมอ') + timeline_svg() +
    f'<p class="foot">กราฟคือกรณีแย่สุดของเกมที่ยืดที่สุด: เน็กซัสเลือดเต็ม ไม่โดนใครตี และลอร์ดไม่ได้ฮีล · คำสาปทะลุโล่ยืนหยัดและไม่ปลุกยืนหยัด · บ่อน้ำฮีลยูนิตแต่ไม่ฮีลเน็กซัส · ยาเลือด ({f(N["potion"]["heal"])}) ช่วยลอร์ดยืดได้บ้างแต่ไม่หยุดคำสาป</p>')
LH = N['lords']['human']['hp'][2]
slide(head('TIMELINE', 'เซราฟีน และคำสาปทีละรอบ', 'สองแรงที่บังคับให้ออกจากบ้าน และบังคับให้เกมจบ') + '<div class="split">' +
    '<div>' + table(['เซราฟีน', 'ค่า'], [
        ['ตื่นเมื่อไหร่', f'รอบ {SE.get("WAKE")} ที่กลางแมพ · กลางแมพหยุดจ่ายเงิน'],
        ['เลือด', ' / '.join(f(v) for v in SE.get('hp', [])) + ' <span class="dim">(ผู้เล่น 2 / 3 / 4 คน)</span>'],
        ['ทุกจบรอบ', f'ฟื้น {f(SE.get("regen", 0))} · เดิน {SE.get("BOSS_WALK")} ช่องเข้าหานักรบที่ใกล้สุด'],
        ['โจมตี', f'ทุกยูนิตภาคพื้นในระยะ 2 ช่องโดน {f(SE.get("hit", [0, 0])[0])}–{f(SE.get("hit", [0, 0])[1])} · ตัวบินไม่โดน'],
        ['ฆ่าได้', f'<span class="new">+{f(SE.get("BOUNTY", 0))} ทอง</span> และนักรบทุกตัวที่อยู่ในสนามตอนนั้นตีแรง ×2 ถาวร'],
        ['อื่น ๆ', 'ไม่มีเกราะ · ไม่โดนสตัน · ดัมเนชันใช้ใส่ไม่ได้ · ตายแล้วไม่เกิดใหม่'],
    ], 'tight') + '</div><div>' + table(['รอบ', 'เน็กซัส', 'ลอร์ดไม่มีเน็กซัส'], [
        [f'{N["CURSE"]}', f'−{pc(N["CURSE_CUT"])} = {f(NXHP * N["CURSE_CUT"])}', f'−{pc(N["CURSE_LORD"])} = {f(LH * N["CURSE_LORD"])}'],
        [f'{N["CURSE"] + 1}', f'−{pc(N["CURSE_CUT"])} = {f(NXHP * N["CURSE_CUT"])}', f'−{pc(N["CURSE_LORD"] + N["CURSE_UP"])} = {f(LH * (N["CURSE_LORD"] + N["CURSE_UP"]))}'],
        [f'{N["CURSE"] + 2}', f'−{pc(N["CURSE_CUT"])} = {f(NXHP * N["CURSE_CUT"])}', f'−{pc(N["CURSE_LORD"] + 2 * N["CURSE_UP"])} = {f(LH * (N["CURSE_LORD"] + 2 * N["CURSE_UP"]))}'],
        ['…', 'เท่าเดิมทุกรอบ', f'+{pc(N["CURSE_UP"])} ทุกรอบ'],
        ['รวม', f'<b>{len(range(N["CURSE"], NXD + 1))} รอบ</b> เน็กซัสเต็มก็พัง', f'<b>{len(LSTEPS)} รอบ</b> ลอร์ดเต็มก็ตาย'],
    ], 'tight num') + f'<ul class="pts sm" style="margin-top:10px"><li>คำสาปลงตอนจบรอบ ทุกเน็กซัสพร้อมกัน ใครเลือดน้อยโดนก่อน เสมอกันสุ่ม</li><li>ลอร์ดเริ่มโดนในรอบถัดจากที่เน็กซัสพัง · ตัวเลขลอร์ดคิดจากลอร์ดมนุษย์เลทเกม ({f(LH)})</li><li>ลอร์ดที่นั่งในยานจะถูกปล่อยลงพื้นก่อนคำสาปลง หลบไม่ได้</li></ul></div></div>')

# relics + nexus fall
RLN = {'gate': ('คัมภีร์ประตูโลหิต', f'ลอร์ดวาร์ปไปช่องว่างข้างสิ่งก่อสร้างของเรา จบการเดินแต่ยังโจมตีได้ ใช้ได้ทุก {N["GATE_CD"]} รอบ'),
       'raid': ('การโจมตีทางอากาศ', f'ปักเป้าที่ไหนก็ได้ เทิร์นถัดไประเบิดตกรัศมี {N["RAID_R"]} ช่อง {f(N["RAID"])} × ตัวคูณอัลติ ลอร์ดโดนครึ่ง สิ่งก่อสร้างไม่โดน · เล็งช่องป้อมหรือเน็กซัสไม่ได้ · ทุกคนเห็นวงเป้า'),
       'feather': ('ขนนกฟีนิกซ์', f'ลอร์ดตายแล้วฟื้นข้างเน็กซัสด้วยเลือด {pc(N["FEATHER"])} ต้องมีเน็กซัส · ชิ้นเดียวต่อเกม'),
       'dawn': ('รุ่งอรุณครั้งที่สอง', 'อัลติเพิ่ม 1 ครั้งในเทิร์นนั้น ไม่ต้องทอยได้ 6 · เฉพาะเลทเกม · ชิ้นเดียวต่อเกม')}
slide(head('NEW', 'ของวิเศษ และเมื่อเน็กซัสแตก', 'แท็บใหม่ในร้าน "ของวิเศษ" ของแพงที่พลิกเกมได้') + table(['ของ', 'ราคา', 'ผล'], [
    [f'<b>{RLN[k][0]}</b>', f'{N["relics"][k]["p"]} ทอง', RLN[k][1]] for k in RLN if k in N['relics']], 'tight') +
    '<div class="grid4" style="margin-top:18px">' +
    card('เน็กซัสแตก', 'ยังไม่แพ้', 'บ่อน้ำหยุดฮีล สร้างสิ่งก่อสร้างไม่ได้ ซื้อนักรบได้ถ้าค่ายยังอยู่', 'sm') +
    card('ปิดเกม', 'ต้องฆ่าลอร์ด', 'ผู้เล่นตกรอบเมื่อลอร์ดตายเท่านั้น', 'sm') +
    card('คำสาปตามล่า', f'เริ่ม {pc(N["CURSE_LORD"])} +{pc(N["CURSE_UP"])}/รอบ', f'ตั้งแต่รอบ {N["CURSE"]} ลอร์ดที่ไม่มีเน็กซัสเสียเลือดหนักขึ้นทุกรอบ', 'sm') +
    card('บ่อน้ำ', f'ฮีล {" / ".join(f(v) for v in FO)}', 'ปรับจากร่างก่อนหน้า 400 / 600 / 800 ให้ฮีลแรงขึ้น', 'sm') + '</div>' +
    '<p class="foot">บอทซื้อและใช้ของวิเศษเป็น · ฮีล โล่ และการฟื้นเลือด (เอเลียน ปีศาจ ซัพพอร์ต regen) โตตามตัวคูณเลือดช่วงเกมของตัวที่ได้รับ · ปีกแฟรี่เปลี่ยนจากอมตะเป็นหลบ 90% / 80% / 70% · กราฟสถิติบอกรอบที่เน็กซัสแตก · ตัวเลขดึงจาก core.js</p>')

# 13b item effects
slide(head('VISUALS', 'เอฟเฟกต์ของวิเศษ', 'ของทุกชิ้นมีฉากของตัวเองเหมือนอัลติ (ตาบอทเล่นสั้นลง)') + pgrid([
    ('i_gate', 'ประตูโลหิต', 'วงรูนเลือดเปิดใต้ลอร์ด'), ('i_gate2', 'ประตูโลหิต', 'โผล่ที่ประตูที่สอง'),
    ('i_mark', 'Sky Raid: เรียก', 'พลุแดง เงาเครื่องบิน'), ('i_raid', 'Sky Raid: ระเบิดลง', 'เครื่องบิน 3 ลำ ระเบิด 15 ลูก'),
    ('i_phoenix', 'ขนนกฟีนิกซ์', 'นกไฟบินวนลงข้างเน็กซัส'), ('i_dawn', 'รุ่งอรุณครั้งที่สอง', 'ดวงอาทิตย์ทองหลังลอร์ด'),
    ('i_potion', 'ยาเลือด', 'เลือดหมุนเป็นเสา'), ('i_keg', 'ถังดินระเบิด', 'ลูกไฟ 3 ชั้น จอสั่น'),
], 4))

# 14 bots
slide(head('AI', 'บอทเข้าใจกฎใหม่', 'บอทรู้จักป้อม กฎแท้งค์ บ่อน้ำ และยาเลือดราคาใหม่') + '<div class="grid2">' +
    card('ป้อม', 'คิดก่อนเดินเข้าระยะ', 'คำนวณดาเมจที่ยิงทุกรอบบวกนัดตอนเดินเข้า ไม่เดินเข้าช่องที่จะตาย') +
    card('กฎแท้งค์', 'ตัวบางไม่ยืนในระยะที่ไม่มีแท้งค์', 'แทงก์ที่เลือดยังดีจะก้าวเข้าไปรับป้อมให้เพื่อน') +
    card('เลือกเป้า', 'ตีสิ่งที่ตีได้เต็มก่อน', 'ถ้าป้อมไม่มีแท้งค์รับ บอทจะหันไปตีเป้าอื่นที่ได้ดาเมจเต็มแทน') +
    card('บ่อน้ำ', 'เจ็บหนักถอยกลับบ้าน', 'ลอร์ดและนักรบที่เลือดเหลือน้อยเดินกลับไปยืนบ่อน้ำรอบเน็กซัส') +
    card('ยาเลือด', 'ดื่มตามค่าฮีลใหม่', f'ดื่มเมื่อเลือดหายมากพอให้ยา ({" / ".join(f(v) for v in N["potion"].get("heals") or [N["potion"]["heal"]])} ตามช่วงเกม) ไม่เสียเปล่า') +
    card('ความเสถียร', 'บอทจอมเวทไม่ค้าง', 'แก้กรณีไม่มีเน็กซัสศัตรูเหลือให้เล็ง แล้วบอทหยุดคิด') + '</div>' +
    '<p class="foot">บอทใช้กติกาเดียวกับผู้เล่นทุกอย่าง ผลจำลองในหน้าถัดไปจึงใช้ดูภาพรวมของเกมได้ แต่ยังไม่เท่าคนเล่นจริง</p>')

# 15 visuals
V = [('hlord', 'ดาบยักษ์ร่วงจากรอยแยกสีทอง ฟาดราบตามแนว แผ่นดินแยกเป็นลาวา'), ('dlord', 'ปากนรกเปิด โซ่และกรงเล็บออบซิเดียนลากเหยื่อลงไป'),
     ('mlord', 'ประตูดาวหมุน วาร์ปเป็นดาวหาง แล้วฝนคริสตัลดาวตก'), ('alord', 'ยานแม่เปิดม่าน ล็อกเป้าทุกศัตรู ลำแสงพลาสมากวาด'),
     ('zlord', 'คำรามจนพื้นเด้ง ขากรรไกรวิญญาณงับ'), ('flord', 'พายุหมุนบนฟ้า คลื่นสึนามิ น้ำท่วมเป็นงวงช้าง'), ('ylord', 'ปีกผีเสื้อยักษ์กางอยู่ตลอด 3 เทิร์นที่บิน')]
slide(head('VISUALS', 'อัลติใหม่ทั้ง 7 ลอร์ด และภาพในสนาม', 'ทุกอัลติมีฉากใหญ่ของตัวเอง และสนามบอกกฎใหม่ให้เห็นด้วยตา') + '<div class="grid4">' +
    ''.join(card(RTH[[rc for rc in RC if SK[rc] == k][0]], ULTN[k], t, 'sm') for k, t in V) +
    card('ในสนาม', 'อ่านเกมง่ายขึ้น', 'วงระยะเหลืองจางรอบป้อมทุกหลัง ป้าย −70% เมื่อไม่มีแท้งค์ เป้าเล็งก่อนยิง บ่อน้ำเรืองแสง', 'sm') + '</div>' +
    '<div class="grid3" style="margin-top:14px">' +
    card('ช่วงเกม', 'แสงเช้า เย็น กลางคืน', 'แสงทั้งเกาะเปลี่ยนตามช่วงเกม พร้อมจังหวะเสียงตอนเปลี่ยนช่วง', 'sm') +
    card('กล้อง', 'มุมกว้าง (ปุ่ม V)', 'ดูทั้งแผนที่ กล้องเลิกหันตามเทิร์น เลื่อนเมาส์ชนขอบจอเพื่อแพนกล้อง', 'sm') +
    card('ปีกแฟรี่', 'หุบปีกตอนลงพื้น', 'เห็นชัดว่าการบินหมดแล้ว ลอร์ดแฟรี่โดนตีได้อีกครั้ง', 'sm') + '</div>')

# 15b ult shots
slide(head('VISUALS', 'อัลติทั้ง 7 ลอร์ด', 'ภาพจากฉากอัลติจริงในเกม') + pgrid([
    ('u_' + k, f'{RTH[[rc for rc in RC if SK[rc] == k][0]]} · {ULTN[k]}', '') for k in ['hlord', 'dlord', 'mlord', 'alord', 'zlord', 'flord', 'ylord']] + [('i_phoenix2', 'แถม: ขนนกฟีนิกซ์', 'ลอร์ดลุกจากเถ้า')], 4))
# 15c lighting and camera
slide(head('VISUALS', 'แสงตามช่วงเกม และกล้องมุมกว้าง', 'ทั้งเกาะเปลี่ยนแสงเมื่อเข้าช่วงใหม่') + pgrid([
    ('tod_morning', f'เช้า · {PHN[0]}', PRANGE[0]), ('tod_evening', f'เย็น · {PHN[1]}', PRANGE[1]),
    ('tod_night', f'กลางคืน · {PHN[2]}', PRANGE[2]), ('overview', 'มุมกว้าง (ปุ่ม V)', 'เห็นทั้งแผนที่ กล้องไม่หันตามเทิร์น'),
], 2))

# 16 stats feature
slide(head('NEW', 'กราฟสถิติในเกม', 'ปุ่ม "สถิติ" บนแถบด้านบน และในหน้าจบเกม') + f'''<div class="split l"><div><img class="shot" src="{b64(f"{P}/stats.png", "image/png")}"></div><div>''' +
    table(['แท็บ', 'แสดงอะไร'], [['ทรัพย์สิน', 'ทองรวมกับราคาของยูนิตและสิ่งก่อสร้างทั้งหมด'], ['ทอง', 'ทองในมือตอนเริ่มแต่ละรอบ'], ['กองทัพ', 'นักรบที่ยังมีชีวิต ไม่นับลอร์ด'],
                            ['ดาเมจ', 'ดาเมจรวมที่ทำใส่ศัตรูจนถึงตอนนี้'], ['สังหาร', 'ศัตรูที่สังหารได้จนถึงตอนนี้'], ['เลือดลอร์ด', 'เปอร์เซ็นต์ของเลือดสูงสุด']], 'tight') +
    '''<ul class="pts sm"><li>บันทึกทุกรอบ เส้นละหนึ่งผู้เล่น</li><li>เส้นประบอกจุดเริ่มกลางเกมและเลทเกม</li><li>คนที่ตกรอบ เส้นจะหยุดตรงรอบที่ตก</li><li>ประวัติเซฟไปกับเกม เปิดดูย้อนหลังได้</li></ul></div></div>
<p class="foot">ภาพตัวอย่างจากเกมบอท (หน้าจอภาษาอังกฤษ) · ในภาษาไทยปุ่มและแท็บแสดงเป็นภาษาไทย</p>''')

# 17 sims A
def summ(Rs):
    e = [r['end'] for r in Rs]; fo = [r['elim'][0][0] for r in Rs if r['elim']]
    return dict(n=len(Rs), med=st.median(e), mean=st.mean(e), mx=max(e), late=100 * sum(x >= PA[1] for x in e) / len(e), over30=100 * sum(x > 30 for x in e) / len(e),
                first=st.median(fo), core=sum(x[1] == 'core' for r in Rs for x in r['elim']), lord=sum(x[1] == 'lord' for r in Rs for x in r['elim']), ls=sum(r['ls'] for r in Rs) / len(Rs))
A, Bs = summ(S31), summ(S32)
slide(head('DATA', 'ผลจำลองเกมบอท: ความยาวเกม', f'บอท 4 ตัว เผ่าสุ่ม · 3.1 {A["n"]} เกม เทียบ 3.2 {Bs["n"]} เกม') + f'''
<div class="kpis"><div class="kpi"><div class="kl">เกมจบรอบ (ค่ากลาง)</div><div class="kv"><s>{A["med"]:g}</s>{Bs["med"]:g}</div></div>
<div class="kpi"><div class="kl">เกมยาวเกิน 30 รอบ</div><div class="kv"><s>{A["over30"]:.0f}%</s>{Bs["over30"]:.0f}%</div></div>
<div class="kpi"><div class="kl">ยืนหยัดครั้งสุดท้าย ต่อเกม</div><div class="kv"><s>—</s>{Bs["ls"]:.2f}</div></div></div>
<div class="split l"><div class="fig"><h3 style="text-align:left">รอบที่เกมจบ <span class="k31"></span>3.1 <span class="k32"></span>3.2</h3>{hist_chart(600, 270)}</div><div>''' +
    table(['ค่า', '3.1', '3.2'], [['เกมจบรอบ ค่าเฉลี่ย', f'{A["mean"]:.1f}', f'{Bs["mean"]:.1f}'], ['เกมยาวสุด (รอบ)', str(A['mx']), str(Bs['mx'])],
                                  ['คนแรกตกรอบ (ค่ากลาง)', f'{A["first"]:g}', f'{Bs["first"]:g}'], ['ตกรอบเพราะลอร์ดตาย', str(A['lord']), str(Bs['lord'])],
                                  ['ตกรอบเพราะเน็กซัสแตก', str(A['core']), str(Bs['core'])]], 'num tight') +
    f'''<p class="dim" style="font-size:15px;margin-top:10px">3.1 แทบทุกเกมจบรอบ {O["CURSE"] + 5}–{A["mx"]} เพราะคำสาปเร่งขึ้นทุกรอบ ใน 3.2 เกมกระจายกว้างขึ้นมาก: บางเกมจบเร็วด้วยการบุก บางเกมลากถึงเลทเกม</p></div></div>''')

# 18 sims B
_w = wr(S32); CIW = st.mean((wilson(k, n)[2] - wilson(k, n)[1]) / 2 * 100 for k, n in _w.values())
slide(head('DATA', 'ผลจำลองเกมบอท: ใครชนะ ตายเพราะอะไร', f'บอท 4 ตัว เผ่าสุ่ม · 3.1 {A["n"]} เกม · 3.2 {Bs["n"]} เกม · เก็บไว้เป็นข้อมูล ยังไม่ได้ใช้ปรับสมดุล') + f'''<div class="split"><div><h3>สาเหตุการตกรอบ (ดาเมจครั้งสุดท้าย)</h3>{cause_chart(540)}
<div class="note" style="margin-top:12px">ใน 3.1 คำสาปปิดเกม {100 * k31 / max(1, A["core"] + A["lord"]):.0f}% ของการตกรอบ ใน 3.2 เหลือ {100 * k32 / max(1, Bs["core"] + Bs["lord"]):.0f}% ผู้เล่นตกรอบเพราะโดนตีจริงมากขึ้น</div>
<p class="dim" style="font-size:14.5px;margin-top:12px"><b>อ่านอย่างระวัง:</b> แต่ละเผ่าได้ราว {round(4 * Bs["n"] / 7)} ที่นั่งต่อเวอร์ชัน ช่วงความเชื่อมั่น 95% (เส้นขาว) กว้างราว ±{CIW:.0f} จุด ความต่างเล็ก ๆ จึงอาจเป็นแค่ดวง และบอทเล่นไม่เหมือนคน ยังไม่ได้ปรับสมดุลจากตัวเลขนี้ รอผลเล่นจริงก่อน</p></div>
<div class="fig"><h3 style="text-align:left">อัตราชนะต่อเผ่า <span class="k31"></span>3.1 <span class="k32"></span>3.2</h3>{wr_chart(560, 390)}</div></div>''')

# 19 bug fixes
slide(head('FIXES', 'แก้บั๊ก', 'แต่ละข้อทดลองซ้ำใน JavaScriptCore ทั้งก่อนและหลังแก้') + '<div class="grid2"><ul class="pts">' +
    '<li><b>รอบที่ 1 ไม่มีใครได้เงิน</b> เดิมที่นั่งแรกไม่ได้ แต่ที่นั่งอื่นได้ ตอนนี้ทุกคนเริ่มเท่ากัน</li>'
    '<li><b>คำสาปปลุกยืนหยัด</b> แล้วโล่ยืนหยัดกันคำสาปไว้ ตอนนี้ยืนหยัดตื่นเพราะศัตรูตีเท่านั้น และคำสาปทะลุโล่</li>'
    '<li><b>ช่องโหว่ตัวบินตีหอ</b> ตัวบินที่หอยิงไม่ได้เคยนับว่าตีจากในระยะ ตอนนี้ต้องมีแท้งค์ภาคพื้นด้วย</li>'
    '<li><b>วางผู้โดยสารลงในระยะหอ</b> ตอนนี้โดนยิงทันทีเหมือนเดินเข้า</li>'
    '<li><b>ระเบิดและคลื่น</b> ถังดินระเบิด ไฟมังกร และแนวปะการังบอกตำแหน่งต้นทางให้กฎแท้งค์ถูกต้อง</li></ul><ul class="pts">'
    '<li><b>มอนสเตอร์ป่าเลือดผิด</b> เคยถูกสเกลตามช่วงตอนเกิดใหม่ ตอนนี้ใช้เลือดฐานเสมอ</li>'
    '<li><b>ปีกแฟรี่กันคำสาป</b> แก้แล้ว · <b>คำสาปเสมอกัน</b> สุ่มลำดับ ไม่ใช่ตามที่นั่ง</li>'
    '<li><b>บอทจอมเวทค้าง</b> เมื่อไม่มีเน็กซัสศัตรูเหลือ</li>'
    '<li><b>ป้ายเลทเกม</b> ขึ้นครั้งเดียวที่รอบ 16 · ข้อความยืนหยัดบอก "3 รอบ" ให้ตรงกับที่นับจริง</li>'
    '<li><b>ข้อความกฎ</b> น้ำท่วม 4,000 และกฎแห้ง 1 รอบ · คำแปลไทยของหอ · <b>เซฟก่อน 3.2</b> จะถูกล้าง (เวอร์ชันเซฟ 9)</li></ul></div>'
    .replace('รอบ 16', f'รอบ {PA[1]}').replace('น้ำท่วม 4,000', f'น้ำท่วม {f(U[0]["flood"])}'))

# 20 credits
slide(head('CREDITS', 'ทีมงาน Patch 3.2', 'งานแต่ละส่วนทำโดยใคร') + table(['งาน', 'โดย'], [
    ['ค้นคว้าเกมแนวเดียวกัน', 'Claude agent'], ['ระดมไอเดียเอฟเฟกต์อัลติ', 'Gemini (gemini-4-carbon-high)'],
    ['สร้างเอฟเฟกต์อัลติ แสงช่วงเกม เส้นระยะ มุมกว้าง', 'Claude agents (Opus 5.5)'],
    ['จูนตัวคูณช่วงเกม (TIER) และสูตรคำสาปจากเกมจำลอง', 'Gemini (gemini-4-neon-xhigh)'], ['คู่มือการเล่นภาษาไทย แยกเผ่า สาย และช่วงเกม', 'Gemini (gemini-4-carbon-high)'],
    ['รีวิวโค้ดและหาบั๊ก', 'Claude (critic review)'], ['กราฟสถิติในเกม', 'Claude'], ['เอฟเฟกต์ของวิเศษ', 'Claude agent (Opus 5.5)'], ['วงระยะป้อม Sky Raid ใหม่ และภาพหน้าจอในเล่ม', 'Claude (Opus 5.5) ผ่าน headless Chrome'],
    ['รวมทุกอย่าง ตรวจตัวเลข รันเกมจำลอง และทำเอกสารนี้', 'Claude (Opus 5.5)'],
], 'cred') + '<p class="foot">ขอบคุณผู้เล่นทุกคน · ตัวเลขในเล่มนี้สร้างใหม่ได้ด้วยคำสั่งเดียว: tools/patchnotes/make.sh</p>')

# 21-22 appendix units
def unit_slide(races, part):
    rows = []
    for rc in races:
        first = True
        for k, u in N['units'].items():
            if u['rc'] != rc: continue
            rows.append([f'<b>{RTH[rc]}</b>' if first else '', TH['KIND'].get(k, u['n']), ROLE.get(u['role'], u['role']), arrow3(u['hp']), arrow3(u['d'])]); first = False
    slide(head('APPENDIX', f'นักรบทุกตัวตามช่วงเกม ({part})', 'ต้นเกม → กลางเกม → เลทเกม · ค่าก่อนบัฟออร่า คริติคอล และเกราะ') + table(['เผ่า', 'นักรบ', 'สาย', 'เลือด', 'พลังโจมตี'], rows, 'app'))
unit_slide(RC[:2], '1/3')
unit_slide(RC[2:4], '2/3')
unit_slide(RC[4:], '3/3')

CSS = open(f'{P}/fonts.css').read().replace('url(fonts/', f'url(file://{P}/fonts/') + open(f'{P}/deck.css').read()
html = f'<!DOCTYPE html><html lang="th"><head><meta charset="utf-8"><title>Blood Isles Patch 3.2</title><style>{CSS}</style></head><body>{"".join(slides)}</body></html>'
open(OUT, 'w').write(html)
print('slides', len(slides), file=sys.stderr)
