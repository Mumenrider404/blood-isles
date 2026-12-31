"""Tiny Chrome DevTools Protocol client over a raw websocket (Python stdlib only).

connect(port) -> WS for the first page target. WS.send(method, params) waits for the reply and keeps
any events that arrive meanwhile in WS.events. WS.ev(js) evaluates JS (promises awaited) and returns
the value. WS.shot(path) saves a JPEG screenshot. Used by ui_smoke.py.
"""
import socket, os, json, base64, struct, urllib.request, time, sys
class WS:
    def __init__(s, url):
        assert url.startswith('ws://'); hp, path = url[5:].split('/', 1); h, p = hp.split(':')
        s.s = socket.create_connection((h, int(p))); key = base64.b64encode(os.urandom(16)).decode()
        s.s.send(f"GET /{path} HTTP/1.1\r\nHost: {hp}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n".encode())
        buf = b''
        while b'\r\n\r\n' not in buf: buf += s.s.recv(4096)
        s.buf = buf.split(b'\r\n\r\n', 1)[1]; s.id = 0; s.events = []
    def _read(s, n):
        while len(s.buf) < n:
            d = s.s.recv(1 << 20)
            if not d: raise EOFError
            s.buf += d
        r, s.buf = s.buf[:n], s.buf[n:]; return r
    def recv(s):
        msg = b''
        while True:
            b0, b1 = s._read(2); ln = b1 & 127
            if ln == 126: ln = struct.unpack('>H', s._read(2))[0]
            elif ln == 127: ln = struct.unpack('>Q', s._read(8))[0]
            data = s._read(ln); op = b0 & 15
            if op == 9: continue
            msg += data
            if b0 & 128: return json.loads(msg)
    def send(s, method, params=None, wait=True):
        s.id += 1; d = json.dumps({'id': s.id, 'method': method, 'params': params or {}}).encode(); m = os.urandom(4)
        hdr = bytes([0x81]); n = len(d)
        hdr += bytes([0x80 | n]) if n < 126 else (bytes([0x80 | 126]) + struct.pack('>H', n) if n < 65536 else bytes([0x80 | 127]) + struct.pack('>Q', n))
        s.s.send(hdr + m + bytes(b ^ m[i % 4] for i, b in enumerate(d)))
        if not wait: return s.id
        while True:
            r = s.recv()
            if r.get('id') == s.id: return r
            s.events.append(r)
    def ev(s, js):
        r = s.send('Runtime.evaluate', {'expression': js, 'awaitPromise': True, 'returnByValue': True})
        res = r.get('result', {})
        if 'exceptionDetails' in res: print('EXC', json.dumps(res['exceptionDetails'])[:800])
        return res.get('result', {}).get('value')
    def shot(s, path):
        r = s.send('Page.captureScreenshot', {'format': 'jpeg', 'quality': 70})
        open(path, 'wb').write(base64.b64decode(r['result']['data']))
    def errors(s):
        out = []
        for e in s.events:
            m = e.get('method')
            if m == 'Runtime.exceptionThrown': out.append('EXC ' + json.dumps(e['params']['exceptionDetails'])[:600])
            elif m == 'Runtime.consoleAPICalled' and e['params']['type'] in ('error', 'warning', 'warn'): out.append(e['params']['type'] + ' ' + ' '.join(str(a.get('value', a.get('description', ''))) for a in e['params']['args'])[:400])
        s.events = []; return out
def connect(port=9333):
    for _ in range(50):
        try:
            L = json.load(urllib.request.urlopen(f'http://127.0.0.1:{port}/json')); pg = [x for x in L if x['type'] == 'page'][0]; return WS(pg['webSocketDebuggerUrl'])
        except Exception: time.sleep(.3)
    raise SystemExit('no chrome')
