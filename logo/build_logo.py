#!/usr/bin/env python3
"""MyRoom logo builder — recreates the classic MySpace look:
blue gradient background, silver stepped 'people' mark, rounded wordmark.

Icon geometry measured from the reference (648x365 crop, icon box x15-133, y119-255):
  bodies: merged silhouette, three dome-capped columns, stepped bottoms (203/227/255)
  heads:  circles drawn in front with a background-colored keyline stroke
"""
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.transformPen import TransformPen
import os

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, '..', 'fonts')
OUT = os.path.join(HERE, '..', 'assets')
os.makedirs(OUT, exist_ok=True)

BG_TOP   = '#1F6EB6'
BG_BOT   = '#214C9A'
SILV_TOP = '#F7F4F2'
SILV_MID = '#DEDBDA'
SILV_BOT = '#B5B3B2'

# ---------- icon geometry (reference units, origin at icon box top-left 15,119) ----------
ICON_W, ICON_H = 119.0, 136.0

# bodies in icon-local coords (x-15, y-119): (x0, x1, cap_peak_y, bottom_y)
BODIES = [
    (0.0,  31.0, 38.0, 85.0),
    (26.0, 68.0, 42.5, 109.0),
    (60.0, 119.0, 48.0, 136.0),
]
RY = (0.62, 0.62, 0.90)  # cap flatness per body
# heads: (cx, cy, r)
HEADS = [
    (15.5, 22.5, 11.8),
    (47.5, 22.5, 16.4),
    (88.2, 22.0, 21.8),
]

def body_path(x0, x1, peak, bottom, flatness=0.62):
    """Dome-capped column: flattened elliptical cap, straight sides down to the step bottom."""
    w = x1 - x0
    rx = w / 2.0
    ry = rx * flatness
    return (f"M {x0:.2f} {bottom:.2f} "
            f"L {x0:.2f} {peak + ry:.2f} "
            f"A {rx:.2f} {ry:.2f} 0 0 1 {x1:.2f} {peak + ry:.2f} "
            f"L {x1:.2f} {bottom:.2f} Z")

def head_path(cx, cy, r):
    return (f"M {cx-r:.2f} {cy:.2f} "
            f"a {r:.2f} {r:.2f} 0 1 0 {2*r:.2f} 0 "
            f"a {r:.2f} {r:.2f} 0 1 0 {-2*r:.2f} 0 Z")

# ---------- text to paths ----------
def text_to_path(text, fontfile, size, letter_spacing=0.0):
    tt = TTFont(fontfile)
    glyphset = tt.getGlyphSet()
    cmap = tt.getBestCmap()
    hmtx = tt['hmtx']
    upem = tt['head'].unitsPerEm
    scale = size / upem
    x = 0.0
    paths = []
    minx = miny = 1e9; maxx = maxy = -1e9
    for ch in text:
        gname = cmap.get(ord(ch))
        if gname is None:
            x += size * 0.4
            continue
        g = glyphset[gname]
        spen = SVGPathPen(glyphset)
        tpen = TransformPen(spen, (scale, 0, 0, -scale, x, 0))
        g.draw(tpen)
        d = spen.getCommands()
        if d:
            paths.append(d)
        bp = BoundsPen(glyphset)
        g.draw(bp)
        if bp.bounds:
            x0, y0, x1, y1 = bp.bounds
            minx = min(minx, x + x0*scale); maxx = max(maxx, x + x1*scale)
            miny = min(miny, -y1*scale);   maxy = max(maxy, -y0*scale)
        x += hmtx[gname][0]*scale + letter_spacing
    total = x - letter_spacing if paths else 0
    return " ".join(paths), total, (minx, miny, maxx, maxy)

def xheight(fontfile, size):
    tt = TTFont(fontfile)
    glyphset = tt.getGlyphSet()
    cmap = tt.getBestCmap()
    scale = size / tt['head'].unitsPerEm
    g = glyphset[cmap[ord('x')]]
    bp = BoundsPen(glyphset)
    g.draw(bp)
    return (bp.bounds[3]-bp.bounds[1])*scale

def size_for_xheight(fontfile, target):
    lo, hi = 20.0, 400.0
    for _ in range(40):
        mid = (lo+hi)/2
        if xheight(fontfile, mid) < target: lo = mid
        else: hi = mid
    return (lo+hi)/2

# ---------- compose ----------
def build_logo_svg(bg=True, target_xh=56.0, include_tm=True, ink='silver'):
    font = os.path.join(FONTS, 'Fredoka-500.ttf')
    word = 'myroom'
    size = size_for_xheight(font, target_xh)
    ls = -size * 0.022
    d_text, adv, (tx0, ty0, tx1, ty1) = text_to_path(word, font, size, letter_spacing=ls)

    # scale factor reference-units -> current x-height
    k = target_xh / 56.0
    icon_w, icon_h = ICON_W*k, ICON_H*k
    gap = 15.0*k

    # reference: icon bottom 34px below baseline (=0.607*xh); icon box top at y119 vs xh-top 166 (47 above = 0.839*xh)
    icon_below_baseline = 34.0*k

    pad = 48.0*k
    tm_w = 40.0*k if include_tm else 0.0
    width  = pad + icon_w + gap + adv + tm_w + pad
    asc = -ty0  # top of ascenders above baseline ("y" descender handled below)
    top_extent = max(asc, icon_h - icon_below_baseline)
    height = pad + top_extent + (-ty1) * 0 + icon_below_baseline + pad
    baseline_y = pad + top_extent

    icon_x = pad
    icon_y = baseline_y + icon_below_baseline - icon_h
    text_x = pad + icon_w + gap
    text_y = baseline_y

    defs = f'''<defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{BG_TOP}"/><stop offset="1" stop-color="{BG_BOT}"/>
    </linearGradient>
    <linearGradient id="silver" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="{SILV_TOP}"/><stop offset="0.5" stop-color="{SILV_MID}"/><stop offset="1" stop-color="{SILV_BOT}"/>
    </linearGradient>
    <linearGradient id="silverHead" x1="0" y1="0" x2="0.25" y2="1">
      <stop offset="0" stop-color="#FBF9F7"/><stop offset="0.55" stop-color="#E2DFDE"/><stop offset="1" stop-color="#C3C1C0"/>
    </linearGradient>
    <linearGradient id="silverText" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F8F5F3"/><stop offset="0.55" stop-color="#E6E3E2"/><stop offset="1" stop-color="#CFCCCB"/>
    </linearGradient>
    <filter id="softShadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="1.2" stdDeviation="1.6" flood-color="#0A2B55" flood-opacity="0.45"/>
    </filter>
  </defs>'''

    s = k  # shorthand
    body_els = []
    for i, (x0, x1, peak, bottom) in enumerate(BODIES):
        body_els.append(f'<path d="{body_path(x0*s, x1*s, peak*s, bottom*s, RY[i])}" fill="url(#silver)"/>')
    head_els = []
    kl = 1.9*s  # keyline stroke (background blue) around heads
    for (cx, cy, r) in HEADS:
        head_els.append(f'<circle cx="{cx*s:.2f}" cy="{cy*s:.2f}" r="{r*s:.2f}" fill="url(#silverHead)" stroke="{BG_TOP}" stroke-width="{kl:.2f}"/>')

    bg_rect = f'<rect width="100%" height="100%" fill="url(#bg)"/>' if bg else ''
    ink_fill = 'url(#silverText)' if ink == 'silver' else ink

    tm = ''
    if include_tm:
        tm_x = text_x + adv + 6.0*k
        tm_y = text_y - target_xh*0.40
        tm = (f'<text x="{tm_x:.1f}" y="{tm_y:.1f}" font-family="Nunito, sans-serif" '
              f'font-size="{13.5*k:.1f}" font-weight="800" fill="{ink_fill}" opacity="0.8">™</text>')

    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width:.1f} {height:.1f}" width="{width:.0f}" height="{height:.0f}">
  {defs}
  {bg_rect}
  <g filter="url(#softShadow)">
    <g transform="translate({icon_x:.2f},{icon_y:.2f})">
      {''.join(body_els)}
      {''.join(head_els)}
    </g>
    <g transform="translate({text_x:.2f},{text_y:.2f})">
      <path d="{d_text}" fill="{ink_fill}"/>
    </g>
  </g>
  {tm}
</svg>'''
    return svg, (width, height)

if __name__ == '__main__':
    svg, (w, h) = build_logo_svg()
    with open(os.path.join(OUT, 'myroom-logo-primary.svg'), 'w') as f:
        f.write(svg)
    print("wrote primary", round(w,1), round(h,1))
