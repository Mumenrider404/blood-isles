import sys, time, subprocess, os, socket
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from cdp import connect
P = os.path.dirname(os.path.abspath(__file__)); WT = '/Users/admin/Project/blood-isles-poc'
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
dbg = socket.socket(); dbg.bind(('127.0.0.1', 0)); dport = dbg.getsockname()[1]; dbg.close()
srv = subprocess.Popen(['python3', '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=WT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
ch = subprocess.Popen(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless=new', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', f'--remote-debugging-port={dport}', f'--user-data-dir={P}/prof', '--window-size=1280,800', '--no-first-run', 'about:blank'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    time.sleep(1.5); w = connect(dport); w.send('Runtime.enable'); w.send('Page.enable')
    url = f'http://127.0.0.1:{port}/index.html'
    for lang in ['en', 'th']:
        w.send('Page.navigate', {'url': url}); time.sleep(4)
        print(lang, w.ev(f"""(() => {{ localStorage.setItem('isles-lang', '{lang}'); localStorage.setItem('isles-cine', '0');
          newGame([{{ n: 'Ragnar', bot: 0, rc: 'human' }}, {{ n: 'Bot 2', bot: 1, rc: 'demon' }}, {{ n: 'Bot 3', bot: 1, rc: 'fairy' }}, {{ n: 'Bot 4', bot: 1, rc: 'mage' }}]);
          G.round = 8; phaseTurn(); G.turn = 0; EV = []; localStorage.setItem('blood-isles-1', JSON.stringify(G)); return 'saved' }})()"""))
        w.send('Page.navigate', {'url': url}); time.sleep(5)
        print(w.ev("(() => { const b = document.querySelector('[data-a=resume]'); if (!b) return 'no resume'; b.click(); return 'resumed' })()"))
        time.sleep(7); print('dialog open:', w.ev("document.getElementById('asc').open"))
        w.shot(f'{P}/pick_{lang}.jpg')
        print(w.ev("(() => { const b = document.querySelector('[data-a^=\"path:\"]'); if (!b) return 'no path button'; b.click(); return b.dataset.a })()"))
        time.sleep(2.5); print('cls:', w.ev("G.P[0].cls"), 'roll btn:', w.ev("!!document.querySelector('[data-a=roll]')"))
        w.shot(f'{P}/panel_{lang}.jpg')
        if lang == 'th': print('missing th:', w.ev("[...I18N.missing].slice(0, 40)"))
        print('errors:', w.errors())
finally:
    ch.terminate(); srv.terminate(); ch.wait(); srv.wait()
