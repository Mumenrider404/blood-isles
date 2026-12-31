#!/usr/bin/env python3
"""Find which PDF page each section marker (@@id@@) lands on. usage: python3 pagemap.py OUTDIR -> OUTDIR/pages.json"""
import json, os, re, subprocess, sys
out = sys.argv[1]
txt = subprocess.run(['pdftotext', '-layout', os.path.join(out, 'book.pdf'), '-'], capture_output=True, text=True).stdout
pages = txt.split('\f')
m = {}
for i, p in enumerate(pages):
    for sid in re.findall(r'@@([a-z0-9_]+)@@', p):
        m.setdefault(sid, i + 1)
json.dump(m, open(os.path.join(out, 'pages.json'), 'w'))
print('pagemap:', len(m), 'markers')
