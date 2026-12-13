# Covers built from real gameplay screenshots (720x1280) + the developer's logo.
import sys, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
SH = sys.argv[1]; OUT = sys.argv[2]; ART = sys.argv[3]
FONT = os.path.join(ART, '..', '..', 'fonts', 'PixelifySans.ttf')
logo = Image.open(os.path.join(ART, 'cover', 'logo_text.png')).convert('RGBA')
bricks = Image.open(os.path.join(ART, 'bg', 'bricks.png')).convert('RGBA')
def shot(name): return Image.open(os.path.join(SH, name + '.png')).convert('RGB')
def scale(im, s):
    """pixel-art friendly resize: nearest x4 then smooth down"""
    big = im.resize((im.width * 4, im.height * 4), Image.NEAREST)
    return big.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
def bg(w, h, col=(26, 18, 16), glow=(255, 106, 16), px=5):
    im = Image.new('RGB', (w, h), col)
    t = bricks.resize((16 * px, 16 * px), Image.NEAREST)
    tint = Image.new('RGBA', t.size, glow + (0,)); tint.putalpha(t.getchannel('A').point(lambda a: int(a * 0.09)))
    for y in range(0, h, t.height):
        for x in range(0, w, t.width): im.paste(tint, (x, y), tint)
    return im
def title(canvas, cx, y, k, glow=(255, 106, 16)):
    L = logo.resize((logo.width * k, logo.height * k), Image.NEAREST); a = L.getchannel('A')
    x = cx - L.width // 2; o = max(2, k // 2 + 2)
    g = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    gl = Image.new('RGBA', L.size, glow + (255,)); gl.putalpha(a)
    g.paste(gl, (x, y), gl); g = g.filter(ImageFilter.GaussianBlur(k * 2.2))
    g.putalpha(g.getchannel('A').point(lambda v: min(170, int(v * 3.2))))
    canvas.paste(g, (0, 0), g)
    dark = Image.new('RGBA', L.size, (18, 12, 10, 255)); dark.putalpha(a)
    for dx in range(-o, o + 1, max(1, o // 3)):
        for dy in range(-o, 2 * o + 1, max(1, o // 3)): canvas.paste(dark, (x + dx, y + dy), dark)
    canvas.paste(L, (x, y), L)
    return L.height + 2 * o
def text(canvas, cx, y, s, size, fill=(255, 224, 160), stroke=6):
    d = ImageDraw.Draw(canvas); f = ImageFont.truetype(FONT, size)
    w = d.textlength(s, font=f); d.text((cx - w / 2, y), s, font=f, fill=fill, stroke_width=stroke, stroke_fill=(18, 12, 10))
def fade(canvas, box, top=True, h=60):
    """dark fade so bands blend into the screenshot"""
    x0, y0, x1, y1 = box
    g = Image.new('RGBA', (x1 - x0, h), (0, 0, 0, 0)); p = g.load()
    for yy in range(h):
        a = int(200 * (1 - yy / h)) if top else int(200 * yy / h)
        for xx in range(x1 - x0): p[xx, yy] = (18, 12, 10, a)
    canvas.paste(g, (x0, y0 if top else y1 - h), g)
def frame(canvas, im, x, y, accent):
    d = ImageDraw.Draw(canvas)
    d.rectangle([x - 10, y - 10, x + im.width + 9, y + im.height + 9], fill=(18, 12, 10))
    d.rectangle([x - 6, y - 6, x + im.width + 5, y + im.height + 5], fill=accent)
    d.rectangle([x - 3, y - 3, x + im.width + 2, y + im.height + 2], fill=(18, 12, 10))
    canvas.paste(im, (x, y))

GAME = (0, 128, 720, 1066)   # machines + belts + bin (HUD and upgrade panel cut)

def portrait(name):
    W, H = 1080, 1920; c = bg(W, H)
    g = scale(shot(name).crop(GAME), 1.5)            # 1080 x 1407
    gy = 300; c.paste(g, (0, gy)); fade(c, (0, gy, W, gy + g.height), True, 70); fade(c, (0, gy, W, gy + g.height), False, 70)
    title(c, W // 2, 70, 9)
    text(c, W // 2, gy + g.height + 40, 'TAP THE MACHINES', 74)
    text(c, W // 2, gy + g.height + 130, 'FORGE GOLD • CASH OUT', 62, fill=(255, 210, 74))
    c.save(OUT + 'cover-portrait-1080x1920.png')
def square(name):
    W, H = 800, 800; c = bg(W, H)
    g = scale(shot(name).crop((0, 140, 720, 700)), 800 / 720)   # smelter, hammer, gem setter, quench
    gy = 174; c.paste(g, (0, gy)); fade(c, (0, gy, W, gy + g.height), True, 50)
    title(c, W // 2, 34, 8)
    c.save(OUT + 'cover-square-800x800.png')
def landscape(names, labels, accents):
    W, H = 1920, 1080; c = bg(W, H)
    title(c, W // 2, 34, 9)
    crop = (30, 128, 690, 1066); s = 0.83
    ims = [scale(shot(n).crop(crop), s) for n in names]
    gap = 40; tw = sum(i.width for i in ims) + gap * 2; x = (W - tw) // 2; y = 196
    for im, lab, ac in zip(ims, labels, accents):
        frame(c, im, x, y, ac)
        text(c, x + im.width // 2, y + im.height + 14, lab, 40, fill=ac, stroke=5)
        x += im.width + gap
    c.save(OUT + 'cover-landscape-1920x1080.png')

portrait('iw27'); square('iw27')
landscape(['iw27', 'cc07', 'sm24'], ['IRON WORKS', 'COPPER CANYON', 'STARMETAL FOUNDRY'], [(255, 154, 60), (42, 208, 176), (160, 90, 255)])
for n in ('cover-portrait-1080x1920', 'cover-square-800x800', 'cover-landscape-1920x1080'):
    print(n, Image.open(OUT + n + '.png').size)
