#!/usr/bin/env python3
"""Validate prose/<rc>.py against the contract. usage: python3 check.py OUTDIR [rc ...]
OUTDIR holds nums.json + th.json (build.sh writes them). Prints problems; exit 1 if any."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ctx import load
import races as RACES

KEYS = ['motto', 'identity', 'curve', 'strengths', 'weaknesses', 'ult_steps', 'ult_tips', 'sig_tip', 'build', 'phase', 'roles', 'combos', 'counter', 'good', 'bad', 'plan', 'paths', 'ult_rows']
PK = ['how', 'plan', 'combos', 'counter', 'pick_when']


def check(C, P, rc):
    bad = []
    if P is None:
        return ['no prose and no 3.2 fallback']
    for k in KEYS:
        if k not in P: bad.append(f'missing key {k}')
    if 'plan' in P and (len(P['plan']) < 6 or not all(isinstance(x, (tuple, list)) and len(x) == 2 for x in P['plan'])):
        bad.append('plan: need >= 6 (title, paragraph) tuples')
    if 'paths' in P:
        for pk in C.paths(rc):
            if pk not in P['paths']: bad.append(f'paths: missing {pk}')
            else:
                for f in PK:
                    if f not in P['paths'][pk]: bad.append(f'paths[{pk}]: missing {f}')
    if 'ult_rows' in P:
        try:
            rows = P['ult_rows'](C)
            if not rows or not all(len(r) == 4 for r in rows): bad.append('ult_rows: rows must be [label, early, mid, late]')
        except Exception as e:
            bad.append(f'ult_rows(C) raised {e!r}')
    if 'phase' in P and len(P['phase']) != 3: bad.append('phase: need 3 (overview, micro) pairs')
    if 'curve' in P and len(P['curve']) != 3: bad.append('curve: need 3 words')
    return bad


if __name__ == '__main__':
    out = sys.argv[1]
    C, N, TH = load(out)
    rcs = sys.argv[2:] or C.RC
    PROSE = RACES.build(C, rcs)
    fail = 0
    for rc in rcs:
        b = check(C, PROSE[rc], rc)
        src = RACES.SOURCE.get(rc)
        print(f'{rc:7s} [{src}] ' + ('OK' if not b else '; '.join(b)))
        fail |= bool(b) and src == 'prose'
    sys.exit(1 if fail else 0)
