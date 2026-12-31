"""C helpers for the handbook prose (tools/handbook/prose/<rc>.py) and gen.py.
Every game number comes from nums.json (dump.js on live core.js, plus ult/*.js) or th.json (lang-th.js).
usage: from ctx import load; C, N, TH = load(OUTDIR)"""
import json, os

PHN = ['ต้นเกม', 'กลางเกม', 'เลทเกม']
RC = ['human', 'demon', 'beast', 'mage', 'dino', 'fish', 'fairy', 'wyrm', 'mech', 'elf', 'reaper', 'puppet', 'ghost']


def f(n):
    if not isinstance(n, (int, float)):
        return str(n)
    if isinstance(n, float) and not n.is_integer():
        return f'{n:,.2f}'.rstrip('0').rstrip('.')
    return f'{round(n):,}'


def mf(x):
    return f'×{x:g}' if isinstance(x, (int, float)) else str(x)


class Ctx:
    pass


def load(out):
    N = json.load(open(os.path.join(out, 'nums.json')))
    TH = json.load(open(os.path.join(out, 'th.json')))
    lit, K = N['lit'], N['K']
    C = Ctx()
    C.N, C.TH, C.RC = N, TH, RC
    C.f, C.mf, C.PHN, C.lit, C.K, C.LOW, C.tw, C.CRIT = f, mf, PHN, lit, K, N['LOW'], N['tw'], N['CRIT']
    C.food, C.energy = N['food'], N['energy']
    UNITS = {}
    for r in N['races'].values():
        for u in r['units'] + [r.get('sig'), r.get('tower')]:
            if u: UNITS[u['k']] = u
    for u in N['towers'] + N['creeps'] + N['basic'] + [N['nexus']] + N.get('walls', []):
        UNITS[u['k']] = u
    C.UNITS = UNITS
    C.U = lambda k: UNITS[k]
    SKIN_RC = {v: r for r, v in N['skins'].items()}

    def n(k):
        if k in TH['KIND'] and TH['KIND'][k].get('n'): return TH['KIND'][k]['n']
        if k in UNITS: return UNITS[k]['n']
        sk = k[:-1] if k[-1:].isdigit() else k
        if sk in SKIN_RC: return 'ลอร์ด' + TH['RACE'][SKIN_RC[sk]]['n']
        if k.startswith('race_') and k[5:] in TH['RACE']: return TH['RACE'][k[5:]]['n']
        if k in TH.get('GOODS', {}): return TH['GOODS'][k]['n']
        raise KeyError(k)
    C.n = n
    C.t = lambda k: TH['KIND'].get(k, {}).get('t') or UNITS.get(k, {}).get('t', '')
    C.hp = lambda k, p: UNITS[k]['ph']['hp'][p]
    C.dmg = lambda k, p: UNITS[k]['ph']['d'][p]
    C.m = lambda k, s, p: f"{UNITS[k]['tier'][s]['m'][p]:g}"
    C.mults = lambda k, s: ' / '.join(mf(x) for x in UNITS[k]['tier'][s]['m'])
    C.L = lambda rc: N['races'][rc]['lord']
    C.ULT = lambda rc: N['races'][rc]['ult']
    C.mults_l = lambda rc, s: ' / '.join(mf(x) for x in N['races'][rc]['lord']['tier'][s]['m'])
    C.skin = lambda rc: N['races'][rc]['lord']['skin']
    C.un = lambda rc: TH['ULT'][C.skin(rc)]['n']
    C.ut = lambda rc: TH['ULT'][C.skin(rc)]['t']
    C.rn = lambda rc: TH['RACE'][rc]['n']
    C.pct = lambda x: f'{x * 100:g}%' if isinstance(x, (int, float)) else f'{x}%'
    C.pf = lambda x: f'{x:g}' if isinstance(x, (int, float)) else str(x)
    C.RU = lambda rc: N['races'][rc]['units']
    C.race_max_r = lambda rc: max(u['r'] for u in N['races'][rc]['units'])

    def ico(k, cls='', title=None):
        """small inline icon: any KIND key, a lord skin (hlord -> hlord0), race_<rc>, a race key, or a GOODS key"""
        if k in N['races']: k = 'race_' + k
        elif k in N['skins'].values(): k = k + '0'
        try: alt = title if title is not None else n(k)
        except KeyError: alt = ''
        return f'<img class="ico {cls}" src="icons/{k}.png" alt="{alt}">'
    C.ico = ico

    def CLS(key):
        """path row: en fields from core.js plus Thai texts from lang-th.js. Keys: key, rc, role, n, tag, t1, un, ut, cn, t2, good, bad, hint, stats, en"""
        e = N['CLS'][key]
        th = TH.get('CLS', {}).get(key, {})
        row = {'key': key, 'rc': e['rc'], 'role': e.get('role'), 'stats': e.get('stats', {}), 'en': e}
        for fld in ('n', 'tag', 't1', 'un', 'ut', 'cn', 't2', 'good', 'bad', 'hint'):
            row[fld] = th.get(fld) or e.get(fld, '')
        return row
    C.CLS = CLS
    C.paths = lambda rc: list(N['paths'][rc])
    return C, N, TH
