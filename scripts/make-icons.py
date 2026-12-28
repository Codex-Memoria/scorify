"""Draws the app's icons from the Scorify symbol's geometry, `assets/brand/scorify-symbol.json`, which the
app's own drawing (src/ui/brand/ScorifySymbol.tsx) reads too.

Writes the app icon and the Android adaptive icon layers into assets/images/. Run from the repo root
after changing the symbol or the icon's colour in app.json: python3 scripts/make-icons.py
(needs Pillow, whose version the images depend on: pip install Pillow==12.3.0).
"""
import json
import math
import re
from pathlib import Path

from PIL import Image, ImageDraw

SYMBOL = json.loads(Path('assets/brand/scorify-symbol.json').read_text())
UNITS_W, UNITS_H = SYMBOL['viewBox']['width'], SYMBOL['viewBox']['height']
SS = 4  # supersampling for smooth edges
CURVE_STEPS = 16

# Android adaptive icons show a circle of 66 dp in a 108 dp layer.
ADAPTIVE_SAFE_SHARE = 66 / 108


def hex_rgba(value):
    return tuple(int(value[i : i + 2], 16) for i in (1, 3, 5)) + (255,)


def app_color(*path):
    """A colour of app.json, so the layers sit on the very colour the app declares."""
    value = json.loads(Path('app.json').read_text())['expo']
    for key in path:
        value = value[key]
    return hex_rgba(value)


def flatten(d):
    """The points of a path of absolute M, L, Q, C and Z commands."""
    tokens = re.findall(r'[MLQCZ]|-?\d+\.?\d*', d)
    points, i, command = [], 0, ''
    while i < len(tokens):
        if tokens[i] in 'MLQCZ':
            command = tokens[i]
            i += 1
        elif command in 'ML':
            points.append((float(tokens[i]), float(tokens[i + 1])))
            i += 2
        elif command == 'Q':
            p0 = points[-1]
            p1, p2 = (tuple(float(v) for v in tokens[i + 2 * k : i + 2 * k + 2]) for k in range(2))
            for step in range(1, CURVE_STEPS + 1):
                t = step / CURVE_STEPS
                u = 1 - t
                points.append(tuple(u * u * p0[k] + 2 * u * t * p1[k] + t * t * p2[k] for k in range(2)))
            i += 4
        else:
            p0 = points[-1]
            p1, p2, p3 = (tuple(float(v) for v in tokens[i + 2 * k : i + 2 * k + 2]) for k in range(3))
            for step in range(1, CURVE_STEPS + 1):
                t = step / CURVE_STEPS
                u = 1 - t
                points.append(tuple(u**3 * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t**3 * p3[k] for k in range(2)))
            i += 6
    return points


def shapes(mono):
    """The shapes to draw in order, each with its fill: the palette's, or in `mono` white with the holes transparent."""
    for shape in SYMBOL['paths'] + SYMBOL['circles']:
        if mono and shape['mono'] == 'none':
            continue
        if not mono:
            fill = hex_rgba(SYMBOL['palette'][shape['color']])
        else:
            fill = (0, 0, 0, 0) if shape['mono'] == 'hole' else (255, 255, 255, 255)
        yield shape, fill


def draw_symbol(width, mono=False):
    """The symbol, `width` pixels wide, on transparent. `mono` makes it one white shape, the suits, star and diamond cut out."""
    scale = width * SS / UNITS_W
    image = Image.new('RGBA', (width * SS, math.ceil(UNITS_H * scale)), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    for shape, fill in shapes(mono):
        if 'd' in shape:
            draw.polygon([(x * scale, y * scale) for x, y in flatten(shape['d'])], fill=fill)
        else:
            cx, cy, r = shape['cx'] * scale, shape['cy'] * scale, shape['r'] * scale
            draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=fill)
    return image.resize((width, image.height // SS), Image.LANCZOS)


def farthest(mono):
    """The distance, in symbol units, from the centre of the symbol's box to its farthest point."""
    cx, cy = UNITS_W / 2, UNITS_H / 2
    reach = 0.0
    for shape, fill in shapes(mono):
        if fill[3] == 0:
            continue
        if 'd' in shape:
            reach = max([reach] + [math.hypot(x - cx, y - cy) for x, y in flatten(shape['d'])])
        else:
            reach = max(reach, math.hypot(shape['cx'] - cx, shape['cy'] - cy) + shape['r'])
    return reach


def centered(symbol, size, background=(0, 0, 0, 0)):
    canvas = Image.new('RGBA', (size, size), background)
    canvas.alpha_composite(symbol, ((size - symbol.width) // 2, (size - symbol.height) // 2))
    return canvas


def within_circle(size, safe_share, mono=False):
    """The symbol on a transparent square, every point of it within the circle of `safe_share` of the square."""
    width = round(UNITS_W * size * safe_share / 2 / farthest(mono))
    return centered(draw_symbol(width, mono), size)


navy = app_color('android', 'adaptiveIcon', 'backgroundColor')
out = Path('assets/images')
# iOS / generic icon: full bleed and opaque, the system rounds the corners.
centered(draw_symbol(700), 1024, navy).convert('RGB').save(out / 'icon.png')
# Android adaptive icon: the symbol within the circle every launcher mask keeps, on app.json's colour.
Image.new('RGBA', (512, 512), navy).save(out / 'android-icon-background.png')
within_circle(512, ADAPTIVE_SAFE_SHARE).save(out / 'android-icon-foreground.png')
within_circle(432, ADAPTIVE_SAFE_SHARE, mono=True).save(out / 'android-icon-monochrome.png')
print('Images written from assets/brand/scorify-symbol.json')
