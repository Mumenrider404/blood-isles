#!/usr/bin/env python3
"""Blood Isles UI smoke test: plays the real game in headless Chrome with real mouse and key input.

Why: the rules tests drive core.js directly, so a broken click path in ui.js or scene.js can pass every
test and still leave the game unplayable (example: V3.pick once shadowed the map height H, so empty
tiles could not be clicked). This script clicks the way a player does and fails if that breaks.

Usage (from anywhere, Python 3 stdlib only):
    python3 tools/smoke/ui_smoke.py                 # 4 and 6 seats, 2 turns each
    python3 tools/smoke/ui_smoke.py --seats 4 --turns 3 --shots /tmp/smoke
Exit code 0 = PASS, 1 = FAIL. See tools/smoke/README.md for what is checked.
"""
import argparse, json, os, shutil, socket, subprocess, sys, tempfile, time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import connect  # noqa: E402

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
VW, VH = 1280, 800

checks = []      # (name, ok, detail)
problems = []    # page exceptions / console errors


def check(name, ok, detail=''):
    checks.append((name, bool(ok), detail))
    print(('  ok   ' if ok else '  FAIL ') + name + (f'  [{detail}]' if detail else ''), flush=True)
    return ok


def free_port():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p


class Page:
    def __init__(self, w, shots):
        self.w, self.shots = w, shots

    # ---- page access -------------------------------------------------------------------------
    def js(self, expr):
        r = self.w.send('Runtime.evaluate', {'expression': expr, 'awaitPromise': True, 'returnByValue': True})
        res = r.get('result', {})
        if 'exceptionDetails' in res:
            d = res['exceptionDetails']
            raise RuntimeError('page JS failed: ' + ((d.get('exception') or {}).get('description') or json.dumps(d))[:400])
        return res.get('result', {}).get('value')

    def drain(self):
        """Move page exceptions and console errors seen so far into `problems`."""
        for e in self.w.events:
            m = e.get('method')
            if m == 'Runtime.exceptionThrown':
                d = e['params']['exceptionDetails']
                problems.append('exception: ' + (d.get('exception', {}).get('description') or d.get('text', ''))[:300])
            elif m == 'Runtime.consoleAPICalled' and e['params']['type'] == 'error':
                problems.append('console.error: ' + ' '.join(str(a.get('value', a.get('description', ''))) for a in e['params']['args'])[:300])
            elif m == 'Log.entryAdded' and e['params']['entry']['level'] == 'error':
                en = e['params']['entry']
                if 'favicon' not in en.get('url', ''):
                    problems.append('log error: ' + en.get('text', '')[:300])
        self.w.events = []

    def wait(self, expr, timeout=10, step=.15):
        t = time.time()
        while time.time() - t < timeout:
            v = self.js(expr)
            if v:
                return v
            time.sleep(step)
        return None

    def shot(self, name):
        if self.shots:
            self.w.shot(os.path.join(self.shots, name + '.jpg'))

    # ---- real input -------------------------------------------------------------------------
    def mouse(self, typ, x, y, buttons=0, button='none'):
        self.w.send('Input.dispatchMouseEvent', {'type': typ, 'x': x, 'y': y, 'button': button, 'buttons': buttons,
                                                 'clickCount': 1, 'pointerType': 'mouse'})

    def click(self, x, y):
        self.mouse('mouseMoved', x, y); time.sleep(.04)
        self.mouse('mousePressed', x, y, 1, 'left'); time.sleep(.06)
        self.mouse('mouseReleased', x, y, 0, 'left'); time.sleep(.06)

    def drag(self, x0, y0, x1, y1, steps=12):
        self.mouse('mouseMoved', x0, y0); time.sleep(.04)
        self.mouse('mousePressed', x0, y0, 1, 'left'); time.sleep(.05)
        for i in range(1, steps + 1):
            self.mouse('mouseMoved', x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, 1, 'left'); time.sleep(.02)
        self.mouse('mouseReleased', x1, y1, 0, 'left'); time.sleep(.1)

    def key(self, key, code, vk):
        for t in ('keyDown', 'keyUp'):
            self.w.send('Input.dispatchKeyEvent', {'type': t, 'key': key, 'code': code, 'windowsVirtualKeyCode': vk,
                                                   'text': key if t == 'keyDown' and len(key) == 1 else ''})
            time.sleep(.04)

    def button(self, sel):
        """Scroll the first visible, enabled match into view and click its centre with the mouse."""
        r = self.js("""(() => { const b = [...document.querySelectorAll(%s)].find(b => b.offsetParent && !b.disabled);
            if (!b) return null; b.scrollIntoView({block: 'center'}); const q = b.getBoundingClientRect();
            return [q.x + q.width / 2, q.y + q.height / 2, b.textContent.trim().slice(0, 30)] })()""" % json.dumps(sel))
        if r:
            self.click(r[0], r[1])
        return r

    def screen(self, k, h=.1):
        return self.js(f'V3.screen({int(k)}, {h})')


# ---- page snippets ---------------------------------------------------------------------------
STATE = """JSON.stringify({ r: G && G.round, t: G && G.turn, roll: G && G.roll, over: G && G.over,
  cine: !document.querySelector('#cine').hidden, race: !document.querySelector('#race').hidden,
  dlg: [...document.querySelectorAll('dialog[open]')].map(d => d.id) })"""
READY = "!!(G && G.roll && document.querySelector('[data-a=end]:not([disabled])') && V3.kit.hl.children.length)"
CAN_ROLL = "!!(G && !G.roll && document.querySelector('[data-a=roll]:not([disabled])'))"
HINT = "(() => { const h = document.querySelector('#hint'); return h && !h.hidden ? h.textContent : '' })()"
HL = 'V3.kit.hl.children.length'
# reachable empty tiles for the current Lord, nearest to the screen centre first
TARGET = """(() => { const l = lordOf(G.turn); const c = canGo(l).filter(k => !at(k));
  const on = k => { const [x, y] = V3.screen(k, .1); return x > 60 && x < innerWidth - 60 && y > 90 && y < innerHeight - 190 };
  const d = k => { const [x, y] = V3.screen(k, .1); return Math.hypot(x - innerWidth / 2, y - innerHeight / 2) };
  const L = c.filter(on).sort((a, b) => d(a) - d(b)); return JSON.stringify({ pos: l.pos, L: L.slice(0, 4), n: c.length }) })()"""


def settle(p, timeout=25):
    """Wait until it is a human seat's turn and nothing is animating; pick races and skip cutscenes on the way."""
    t = time.time()
    while time.time() - t < timeout:
        s = json.loads(p.js(STATE) or '{}')
        if s.get('race'):
            p.button('[data-a^="race:"]'); time.sleep(.5); continue
        if s.get('over') is not None:
            return s
        if s.get('cine'):
            p.click(VW / 2, VH / 2); time.sleep(.3); continue
        if 'asc' in s.get('dlg', []):   # ascendancy choice: take the first path
            p.button('#asc [data-a^="path"], #asc button'); time.sleep(.5); continue
        if p.js(CAN_ROLL) or p.js(READY):
            time.sleep(.3); return s
        time.sleep(.25)
    return None


def roll(p, tag):
    r = p.button('[data-a=roll]')
    ok = r and p.wait(READY, 12)
    return check(f'{tag} Roll button rolls the dice', ok, f'roll={p.js("G.roll")}')


def move_lord(p, tag):
    st = json.loads(p.js(TARGET))
    if not st['L']:
        return check(f'{tag} Lord has an on-screen empty tile to walk to', False, f'reachable={st["n"]}')
    lx, ly = p.screen(st['pos'], .8)
    to = st['L'][0]
    p.click(lx, ly); time.sleep(.3)
    ex, ey = p.screen(to, .1)
    p.click(ex, ey)
    moved = p.wait(f'lordOf(G.turn).pos === {to}', 6)
    return check(f'{tag} click Lord then empty tile walks the Lord', moved, f'{st["pos"]} -> {p.js("lordOf(G.turn).pos")}, wanted {to}')


def aim(p, k):
    """Screen point that really picks tile k. A wall or tower model in front of a
    unit can catch the click, so try a few heights on the model and its tile."""
    for h in (.8, 1.2, .4, .1, 1.8):
        x, y = p.screen(k, h)
        if p.js(f'V3.pick({x}, {y})') == k:
            return x, y
    return p.screen(k, .8)


def press(p, sel, cond, tries=4, each=3):
    """Click a button until cond is true. The game ignores input while it animates
    (a Lord still walking, a banner), and a player just clicks again."""
    for _ in range(tries):
        p.button(sel)
        if p.wait(cond, each):
            return True
    return False


def shop(p, tag):
    opened = press(p, '[data-a=shop]', "document.querySelector('#shop').open")
    p.button('#shop [data-a=close]')
    closed = p.wait("!document.querySelector('#shop').open", 4)
    return check(f'{tag} Shop opens and closes', opened and closed)


def settings(p, tag):
    p.button('[data-a=music]')
    if not check(f'{tag} Settings opens', p.wait("document.querySelector('#music').open", 4)):
        return
    g0, r0 = p.js('V3.gfx'), p.js('V3.rainQ')
    p.button('#music [data-a="gfx:2"]'); p.button('#music [data-a="rainq:2"]'); time.sleep(.4)
    low = p.js("V3.gfx === 2 && V3.rainQ === 2 && document.querySelector('#music [data-a=\"gfx:2\"]').getAttribute('aria-pressed') === 'true'")
    p.button(f'#music [data-a="gfx:{g0}"]'); p.button(f'#music [data-a="rainq:{r0}"]'); time.sleep(.4)
    back = p.js(f'V3.gfx === {g0} && V3.rainQ === {r0}')
    check(f'{tag} Graphics Low + Rain Off, then back', low and back, f'start gfx={g0} rain={r0}')
    p.button('#music [data-a=close]')
    check(f'{tag} Settings closes', p.wait("!document.querySelector('#music').open", 3))


def end_turn(p, tag):
    t0 = p.js('G.turn')
    ok = press(p, '[data-a=end]', f'G.turn !== {t0} || G.over !== null', tries=3, each=8)
    return check(f'{tag} End Turn passes the turn', ok)


# ---- scenarios -------------------------------------------------------------------------------
def fresh_game(p, url, seats, turns):
    tag = f'[{seats}p new]'
    print(f'{tag} setup by mouse', flush=True)
    p.w.send('Page.navigate', {'url': url})
    p.wait("document.readyState === 'complete' && !!document.querySelector('[data-a=play]')", 20)
    p.js("localStorage.setItem('isles-cine', '0'); localStorage.removeItem('blood-isles-1')")
    p.w.send('Page.navigate', {'url': url})  # reload so Continue is gone and the cutscene flag is read
    p.wait("document.readyState === 'complete' && !!document.querySelector('[data-a=play]')", 20)
    time.sleep(1)
    p.button(f'[data-a="num:{seats}"]')
    check(f'{tag} player count button', p.wait(f"document.querySelectorAll('[data-a^=\"bot:\"]').length === {seats}", 3))
    for i in range(seats):   # every seat human: no bot turns to wait for
        if p.js(f"document.querySelector('[data-a=\"bot:{i}\"]').getAttribute('aria-pressed') === 'true'"):
            p.button(f'[data-a="bot:{i}"]'); time.sleep(.15)
    check(f'{tag} all seats human', p.js("[...document.querySelectorAll('[data-a^=\"bot:\"]')].every(b => b.getAttribute('aria-pressed') !== 'true')"))
    p.shot(f'{seats}p_setup')
    p.button('[data-a=play]')
    check(f'{tag} Begin the War opens race pick', p.wait("!document.querySelector('#race').hidden", 5))
    s = settle(p, 40)
    check(f'{tag} game starts after race picks', s and p.js('!!G && G.P.length') == seats, f'state={s}')
    if not s:
        return
    for n in range(turns):
        s = settle(p)
        if not check(f'{tag} turn {n + 1} reaches a playable state', s and s.get('over') is None, f'state={s}'):
            return
        tt = f'{tag} r{s["r"]} p{s["t"]}'
        if not roll(p, tt):
            return
        move_lord(p, tt)
        p.shot(f'{seats}p_turn{n + 1}')
        if n == 0:
            shop(p, tt)
            settings(p, tt)
        end_turn(p, tt)
        p.drain()


SETUP_FIGHT = """(() => {
  localStorage.setItem('isles-cine', '0');
  const rc = ['human', 'demon', 'beast', 'mage', 'ghost', 'reaper'].slice(0, %d);
  newGame(rc.map((r, i) => ({ n: 'Player ' + (i + 1), bot: 0, rc: r })));
  G.round = 3; phaseTurn(); G.turn = 0;
  const l = lordOf(0), free = () => NB[l.pos].filter(k => G.t[k] === LAND && !at(k));
  const f = free(); if (f.length < 3) return null;
  const foe = add('h_mid', 1, f[0]);
  add('h_mid', 0, f[1]); add('h_mid', 0, f[2]);
  EV = []; localStorage.setItem('blood-isles-1', JSON.stringify(G));
  return JSON.stringify({ lord: l.pos, foe: foe.id, foePos: foe.pos, hp: foe.hp });
})()"""


def fight(p, url, seats):
    """Saved game in round 3 (after the truce): select-all, drag-box, and one attack, all by real input."""
    tag = f'[{seats}p fight]'
    print(f'{tag} resume a saved round-3 game', flush=True)
    p.w.send('Page.navigate', {'url': url})
    p.wait("document.readyState === 'complete' && typeof newGame === 'function'", 20); time.sleep(.5)
    info = None
    for _ in range(3):  # right after load the title demo may still be starting; try again
        try:
            info = p.js(SETUP_FIGHT % seats)
            break
        except RuntimeError as e:
            print('   setup retry:', str(e)[:300].replace('\n', ' '), flush=True)
            time.sleep(2)
    if not check(f'{tag} build saved game with a foe next to the Lord', info):
        return
    info = json.loads(info)
    p.w.send('Page.navigate', {'url': url})
    p.wait("document.readyState === 'complete' && !!document.querySelector('[data-a=resume]')", 20); time.sleep(1)
    p.button('[data-a=resume]')
    s = settle(p)
    if not check(f'{tag} Continue resumes the game', s and s['r'] == 3 and s['t'] == 0, f'state={s}'):
        return
    if not roll(p, tag):
        return
    hl0 = p.js(HL)
    p.key('a', 'KeyA', 65); time.sleep(.4)
    hint, hl1 = p.js(HINT), p.js(HL)
    check(f'{tag} key A selects all units', 'units chosen' in hint and hl1 != hl0, f'hint="{hint[:40]}", marks {hl0}->{hl1}')
    p.key('Escape', 'Escape', 27); time.sleep(.3)
    check(f'{tag} Escape clears the group', 'units chosen' not in p.js(HINT))
    # drag a box around the Lord's tile and its neighbours (the two allies stand next to it)
    xs, ys = zip(*[p.screen(k, h) for k in [info['lord']] + p.js(f'NB[{info["lord"]}]') for h in (.1, 1.5)])
    m = 25
    p.drag(min(xs) - m, min(ys) - m, max(xs) + m, max(ys) + m)
    time.sleep(.4); hint = p.js(HINT)
    check(f'{tag} drag box selects units', 'units chosen' in hint, f'hint="{hint[:40]}"')
    p.shot(f'{seats}p_box')
    p.key('Escape', 'Escape', 27); time.sleep(.3)
    # attack: click the Lord, then the enemy beside it
    hit = False
    for _ in range(5):  # the game ignores taps while it still animates; a player taps again
        lx, ly = aim(p, info['lord']); p.click(lx, ly); time.sleep(.3)
        fx, fy = aim(p, info['foePos']); p.click(fx, fy)
        hit = p.wait(f"(() => {{ const v = G.U.find(u => u.id === {info['foe']}); return !v || v.hp < {info['hp']} }})()", 5)
        if hit:
            break
        p.key('Escape', 'Escape', 27); time.sleep(1)
    hp = p.js(f"(G.U.find(u => u.id === {info['foe']}) || {{hp: 0}}).hp")
    check(f'{tag} click Lord then enemy attacks it', hit, f'enemy hp {info["hp"]} -> {hp}')
    p.wait(READY, 8)
    p.shot(f'{seats}p_hit')
    end_turn(p, tag)
    p.drain()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--seats', type=int, nargs='+', default=[4, 6], choices=[2, 3, 4, 5, 6])
    ap.add_argument('--turns', type=int, default=2, help='turns to play in the fresh game per seat count')
    ap.add_argument('--shots', help='folder to save screenshots in (optional)')
    ap.add_argument('--show', action='store_true', help='run Chrome with a window instead of headless')
    a = ap.parse_args()
    if a.shots:
        os.makedirs(a.shots, exist_ok=True)
    t0 = time.time()
    port, dport = free_port(), free_port()
    prof = tempfile.mkdtemp(prefix='isles-smoke-')
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=ROOT,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    ch = subprocess.Popen([CHROME] + ([] if a.show else ['--headless=new']) + [
        '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', f'--remote-debugging-port={dport}',
        f'--user-data-dir={prof}', f'--window-size={VW},{VH}', '--no-first-run', '--no-default-browser-check',
        '--autoplay-policy=no-user-gesture-required', 'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    url = f'http://127.0.0.1:{port}/index.html'
    try:
        time.sleep(1)
        w = connect(dport)
        for m in ('Runtime.enable', 'Page.enable', 'Log.enable', 'Network.enable'):
            w.send(m)
        w.send('Network.setCacheDisabled', {'cacheDisabled': True})
        w.send('Emulation.setDeviceMetricsOverride', {'width': VW, 'height': VH, 'deviceScaleFactor': 1, 'mobile': False})
        p = Page(w, a.shots)
        for n in a.seats:
            for fn, args in ((fresh_game, (p, url, n, a.turns)), (fight, (p, url, n))):
                try:
                    fn(*args)
                except Exception as e:  # a crash in one scenario is a failure, the rest still runs
                    check(f'[{n}p] {fn.__name__} ran without a script error', False, repr(e)[:300])
                p.drain()
    finally:
        ch.terminate(); srv.terminate()
        try:
            ch.wait(5)
        except subprocess.TimeoutExpired:
            ch.kill()
        srv.wait(); shutil.rmtree(prof, ignore_errors=True)
    bad = [c for c in checks if not c[1]]
    print('\n==== UI smoke summary ====')
    print(f'checks: {len(checks) - len(bad)}/{len(checks)} passed, page errors: {len(problems)}, time {time.time() - t0:.0f}s')
    for c in bad:
        print('FAILED:', c[0], c[2])
    for e in problems[:20]:
        print('PAGE ERROR:', e)
    ok = checks and not bad and not problems
    print('PASS' if ok else 'FAIL')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
