# Draws the app icons in assets/icons/ from the logo in favicon.svg: a 3x3 board with its diagonal lit, the
# diagonal a brighter coral than the page's so it reads at icon size. Needs Pillow. Run: python3 scripts/icons.py assets/icons
from PIL import Image, ImageDraw
import sys
out = sys.argv[1]
BG, ON, OFF = (12, 20, 36), (255, 140, 112), (38, 53, 79)
def icon(size, round_bg, scale):
    k = 4; S = size * k
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    if round_bg: d.rounded_rectangle([0, 0, S - 1, S - 1], radius=S * 7 / 32, fill=BG)
    else: d.rectangle([0, 0, S - 1, S - 1], fill=BG)
    u = S / 32 * scale; o = S / 2 - 16 * u  # the logo's 32-unit box, scaled about the centre
    for r in range(3):
        for c in range(3):
            x, y = o + (4 + 8.5 * c) * u, o + (4 + 8.5 * r) * u
            d.rounded_rectangle([x, y, x + 7 * u, y + 7 * u], radius=1.6 * u, fill=ON if r == c else OFF)
    return im.resize((size, size), Image.LANCZOS)
icon(192, True, 1).save(f'{out}/icon-192.png', optimize=True)
icon(512, True, 1).save(f'{out}/icon-512.png', optimize=True)
icon(512, False, 0.72).save(f'{out}/icon-maskable-512.png', optimize=True)  # inside the 80% safe zone
icon(180, False, 0.86).convert('RGB').save(f'{out}/apple-touch-icon.png', optimize=True)
