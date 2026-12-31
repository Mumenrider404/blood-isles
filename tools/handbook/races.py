"""Loader for the per-race Thai prose. Each tools/handbook/prose/<rc>.py defines build(C) -> dict for that race.
A race whose prose file is missing (or fails) falls back to its Patch 3.2 entry in races32.py, if it has one.
MISSING lists races with no usable prose; ERRORS maps race -> error text, so gen.py can report them."""
import importlib.util, os, sys, traceback

HERE = os.path.dirname(os.path.abspath(__file__))
MISSING, ERRORS, SOURCE = [], {}, {}


def _load(rc):
    p = os.path.join(HERE, 'prose', rc + '.py')
    if not os.path.exists(p):
        return None
    spec = importlib.util.spec_from_file_location('prose_' + rc, p)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


class _Lenient(dict):
    def __missing__(self, k):
        return ['?', '?', '?']


def build(C, races=None):
    out = {}
    old = None
    for rc in races or C.RC:
        try:
            m = _load(rc)
            if m:
                d = m.build(C)
                if isinstance(d, dict) and rc in d and isinstance(d[rc], dict) and 'motto' not in d:
                    d = d[rc]  # tolerate build() returning {rc: {...}}
                out[rc] = d
                SOURCE[rc] = 'prose'
                continue
        except Exception:
            ERRORS[rc] = traceback.format_exc(limit=4)
            print(f'races.py: prose/{rc}.py failed:\n{ERRORS[rc]}', file=sys.stderr)
        if old is None:
            try:
                import races32, copy
                C2 = copy.copy(C)  # 3.2 prose reads ult fields that 4.0 dropped: give '?' instead of a KeyError
                C2.ULT = lambda r: _Lenient(C.ULT(r))
                old = races32.build(C2)
            except Exception:
                old = {}
                ERRORS['races32'] = traceback.format_exc(limit=4)
                print(f"races.py: races32 fallback failed:\n{ERRORS['races32']}", file=sys.stderr)
        if rc in old:
            out[rc] = old[rc]
            SOURCE[rc] = '3.2'
        else:
            out[rc] = None
            SOURCE[rc] = 'missing'
        MISSING.append(rc)
    return out
