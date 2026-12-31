#!/usr/bin/env python3
"""Pick one VFX frame per Ascendancy path and write small JPEGs for the 4.0 notes.
usage: img.py OUT_DIR PATHS.json
Raw frames: $VFXA/shots and $VFXB/shots hold <path>_<pick|top|ult>_NN.jpg (960x473, from the VFX agents' headless-Chrome rigs).
For each path the ult frame that differs most from the first frame (the moment the effect peaks) is kept, skipping
washed-out frames. If no raw frames exist, the ult row of research/ascfx-b-sheets/<path>.jpg is used instead."""
import sys, os, glob, json
from PIL import Image, ImageChops, ImageStat

OUT, PJ = sys.argv[1], sys.argv[2]
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SP = '/private/tmp/claude-501/s/563406897893/scratchpad'
DIRS = [os.environ.get('VFXA', f'{SP}/vfxa') + '/shots', os.environ.get('VFXB', f'{SP}/vfxb') + '/shots']
W = 760  # output width; shown at about 360 css px, so 2x for print
os.makedirs(OUT, exist_ok=True)
# frames picked by eye where the auto pick lands on a white flash or after the effect (frame numbers are 1-based)
PICK = {('a_abduct', 'ult'): 4, ('a_hive', 'ult'): 7, ('f_tide', 'ult'): 7, ('f_abyss', 'ult'): 3, ('f_oracle', 'ult'): 7, ('y_briar', 'ult'): 9, ('y_moon', 'ult'): 9, ('y_queen', 'ult'): 6,
        ('f_tide', 'top'): 4, ('f_abyss', 'top'): 6, ('f_oracle', 'top'): 4, ('y_briar', 'top'): 5, ('y_moon', 'top'): 4, ('y_queen', 'top'): 6, ('z_nest', 'top'): 7}

def frames(path, ph):
    for d in DIRS:
        fs = sorted(f for f in glob.glob(f'{d}/{path}_{ph}_[0-9][0-9].jpg'))
        if fs: return fs
    return []

def score(a, b):
    g = lambda im: im.convert('L').resize((240, 118))
    ga, gb = g(a), g(b)
    diff = ImageStat.Stat(ImageChops.difference(ga, gb)).mean[0]
    lum = ImageStat.Stat(gb).mean[0]
    sat = ImageStat.Stat(b.convert('HSV').split()[1].resize((240, 118))).mean[0]
    return diff + .15 * sat - (5 * (lum - 115) if lum > 115 else 0)  # washed-out flashes read badly in print

def crop(im, z=1.25):
    w, h = im.size; cw, ch = w / z, h / z; x0 = (w - cw) / 2; y0 = min(h - ch, max(h * .16, (h - ch) / 2 + h * .05))  # y0 >= 16% drops the HUD timer at the top
    return im.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch)))

def sheet_cell(path):
    p = f'{ROOT}/research/ascfx-b-sheets/{path}.jpg'
    if not os.path.exists(p): return None
    im = Image.open(p).convert('RGB'); lab = 34; cw = (im.width - lab) / 6; rh = im.height / 3
    cells = [im.crop((int(lab + i * cw), int(2 * rh), int(lab + (i + 1) * cw), int(3 * rh) - 8)) for i in range(6)]
    return max(cells[1:], key=lambda c: score(cells[0], c))

R = {}
for path in json.load(open(PJ)):
    res = {}
    for ph in ('ult', 'top'):
        fs = frames(path, ph)
        if fs:
            ims = [Image.open(f).convert('RGB') for f in fs]
            best = max(range(1, len(ims)), key=lambda i: score(ims[0], ims[i]))
            if (path, ph) in PICK and PICK[path, ph] <= len(ims): best = PICK[path, ph] - 1
            im, src = crop(ims[best], 1.5 if '/vfxb/' in fs[best] else 1.25), fs[best]  # the B rig's camera sits further out
        elif ph == 'ult':
            im, src = sheet_cell(path), 'sheet'
            if im is None: continue
        else: continue
        im = im.resize((W, round(W * im.height / im.width)), Image.LANCZOS)
        o = f'{OUT}/{path}_{ph}.jpg'; im.save(o, quality=78, optimize=True, progressive=True)
        res[ph] = os.path.basename(src)
    R[path] = res
    print(path, res, file=sys.stderr)
json.dump(R, open(f'{OUT}/src.json', 'w'), indent=1)
