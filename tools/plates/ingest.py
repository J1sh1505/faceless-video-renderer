#!/usr/bin/env python3
"""Ingest dropped-in art plates: key out #00FF00, despill, trim, check, write PNGs and a contact sheet.

Usage: python3 ingest.py <input_dir> <out_dir> [--opaque name1,name2,...]
Files named reef_far.png, whale_body.jpg ... Output: <out_dir>/<name>.png, report.json, contact_sheet.jpg.
Opaque plates (backgrounds) are kept as they are; everything else is keyed.
"""
import sys, os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont

OPAQUE_DEFAULT = {'reef_far','twilight_far','midnight_far','midnight_deep','vent_field_far','deep_floor_ridge', 'abyss_deep', 'trench_edge', 'hadal_deep', 'challenger_floor', 'earth_core_teaser','beach_surface','prev_whale','prev_titanic','prev_angler',
                  'prev_trench','everest_trench','zone_sunlight_deep','zone_twilight'}

def key_green(im):
    a = np.asarray(im.convert('RGBA')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    gd = g - np.maximum(r, b)              # how much greener than the other channels
    alpha = 1 - np.clip((gd - 25) / 90, 0, 1)   # soft edge between 25 and 115
    # despill: pull green down to the max of red/blue where it exceeds it
    spill = np.maximum(g - np.maximum(r, b), 0)
    a[..., 1] = g - spill * 0.9 * (1 - alpha * 0 )
    a[..., 3] = alpha * 255
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')

def find_inputs(d):
    for f in sorted(os.listdir(d)):
        n, e = os.path.splitext(f)
        if e.lower() in ('.png', '.jpg', '.jpeg', '.webp'):
            yield n, os.path.join(d, f)

def main():
    inp, out = sys.argv[1], sys.argv[2]
    opaque = set(OPAQUE_DEFAULT)
    if '--opaque' in sys.argv:
        opaque = set(sys.argv[sys.argv.index('--opaque') + 1].split(','))
    os.makedirs(out, exist_ok=True)
    rep, tiles = {}, []
    for name, path in find_inputs(inp):
        im = Image.open(path).convert('RGBA')
        warn = []
        if min(im.size) < 768: warn.append(f'small {im.size}')
        if name in opaque:
            res = im
        else:
            res = key_green(im)
            al = np.asarray(res)[..., 3]
            cover = float((al > 10).mean())
            if cover > 0.97: warn.append('no green background found (nothing keyed)')
            if cover < 0.01: warn.append('almost everything keyed out')
            box = res.getbbox()
            if box: res = res.crop(box)
            # green fringe check: opaque-ish pixels that are still strongly green
            px = np.asarray(res).astype(int)
            fr = ((px[..., 3] > 128) & (px[..., 1] - np.maximum(px[..., 0], px[..., 2]) > 40)).mean()
            if fr > 0.002: warn.append(f'green fringe {fr:.3%}')
        res.save(os.path.join(out, name + '.png'))
        rep[name] = {'size': list(res.size), 'opaque': name in opaque, 'warnings': warn}
        tiles.append((name, res, warn))
    json.dump(rep, open(os.path.join(out, 'report.json'), 'w'), indent=1)
    # contact sheet on dark and light checker so fringes show
    cols, tw, th = 4, 420, 300
    rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * tw, max(1, rows) * (th + 30)), '#1b2a3a')
    d = ImageDraw.Draw(sheet)
    try: f = ImageFont.truetype('DejaVuSans.ttf', 16)
    except Exception: f = None
    for i, (name, im, warn) in enumerate(tiles):
        x, y = (i % cols) * tw, (i // cols) * (th + 30)
        bg = Image.new('RGBA', (tw - 10, th - 10), '#ff4fd8' if im.getchannel('A').getextrema()[0] < 255 else '#444')
        t = im.copy(); t.thumbnail((tw - 10, th - 10))
        bg.alpha_composite(t, ((tw - 10 - t.width) // 2, (th - 10 - t.height) // 2))
        sheet.paste(bg.convert('RGB'), (x + 5, y + 5))
        d.text((x + 8, y + th - 2), name + ('  ! ' + '; '.join(warn) if warn else '  ok'), fill='#ffd84a' if warn else '#bff', font=f)
    sheet.save(os.path.join(out, 'contact_sheet.jpg'), quality=88)
    print(json.dumps(rep, indent=1))

if __name__ == '__main__':
    main()
