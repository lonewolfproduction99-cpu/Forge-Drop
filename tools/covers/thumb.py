# Thumbnail composer: one pixel grid per cover (1 art px = 8 final px), close-up action.
import math, random, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from compose import S, logo, tint, alpha, hexc
K = 8
PAL = dict(k0=0x120C0A, k1=0x241814, k2=0x3A2620, k3=0x5A3A26, r1=0x5A1206, r2=0x8A1E08, o1=0xC83A0A,
           o2=0xFF6A10, o3=0xFF9A3C, o4=0xFFC060, o5=0xFFE0A0, w=0xFFFFFF)
def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

class T:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.bg = Image.new('RGBA', (w, h), hexc(PAL['k0']) + (255,))
        s.fg = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        s.top = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        s.mid = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        s.lights = []
    # ---------- background ----------
    def backdrop(s, cx, cy, rays=14, rot=0.0):
        """Stepped radial light + sunburst rays centred on the action, bricks, vignette."""
        px = s.bg.load(); R = math.hypot(max(cx, s.w - cx), max(cy, s.h - cy))
        steps = [(0.18, 'o1'), (0.32, 'r2'), (0.50, 'r1'), (0.72, 'k2'), (1.01, 'k1')]
        for y in range(s.h):
            for x in range(s.w):
                d = math.hypot(x - cx, y - cy) / R
                for i, (lim, c) in enumerate(steps):
                    if d < lim:
                        # dither the border between rings
                        if i and d > lim - 0.03 and (x + y) % 2: c = steps[i - 1][1] if d < lim - 0.015 else c
                        break
                col = hexc(PAL[c])
                a = (math.atan2(y - cy, x - cx) + rot) % (2 * math.pi)
                if int(a / (2 * math.pi) * rays * 2) % 2 == 0 and d > 0.12:
                    col = lerp(col, hexc(PAL['o2']), 0.16 * max(0, 1 - d))   # ray
                px[x, y] = col + (255,)
        br = alpha(tint(S['bricks'], PAL['o2']), 0.07)
        for y in range(0, s.h, 16):
            for x in range(0, s.w, 16): s.bg.alpha_composite(br, (x, y))
    def vignette(s, strength=0.55):
        v = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0)); p = v.load()
        cx, cy = s.w / 2, s.h / 2
        for y in range(s.h):
            for x in range(s.w):
                d = math.hypot((x - cx) / cx, (y - cy) / cy) / 1.42
                a = 0 if d < .62 else 1 if d < .78 else 2 if d < .9 else 3
                if a == 1 and (x + y) % 2: a = 0
                if a: p[x, y] = hexc(PAL['k0']) + (int(255 * strength * a / 3),)
        return v
    # ---------- placing ----------
    def put(s, im, x, y, layer='fg'):
        L = getattr(s, layer); tmp = Image.new('RGBA', (s.w, s.h), (0, 0, 0, 0)); tmp.paste(im, (int(x), int(y))); L.alpha_composite(tmp)
    def light(s, x, y, r, power=1.0): s.lights.append((x, y, r, power))
    def smelter(s, x, y):
        s.put(S['smelter'], x, y); s.put(S['fill'].crop((0, 0, 39, 32)), x + 8, y + 8)
        for yy in range(y - 40, y, 17): s.put(S['pipe'], x + 25, yy)
    def stream(s, x, y0, y1):
        """molten pour: 3 px wide hot stream from palette colours"""
        for y in range(y0, y1):
            for dx, c in ((-1, 'o1'), (0, 'o4'), (1, 'o2')):
                if y % 5 == 0 and dx == 0: c = 'o5'
                s.fg.putpixel((x + dx, y), hexc(PAL[c]) + (255,))
    def belt(s, x, y, n, f=0):
        t = lambda im, k: im.crop((k * 16, 0, k * 16 + 16, 16))
        for i in range(n): s.put(t(S['belt'], (f + i) % 8), x + i * 16, y)
    def hammer(s, cx, head_y, handle_top):
        for yy in range(handle_top, head_y, 10): s.put(S['handle'].crop((0, 0, 5, min(10, head_y - yy))), cx - 2, yy, 'mid')
        s.put(S['head'], cx - 17, head_y, 'mid')
        # hot rim light on the striking face
        for x in range(cx - 16, cx + 16):
            for dy, c in ((13, 'o3'), (12, 'o1')):
                if s.mid.getpixel((x, head_y + dy))[3]: s.mid.putpixel((x, head_y + dy), hexc(PAL[c]) + (255,))
    def speedlines(s, cx, y0, y1, half=15):
        for i, dx in enumerate(range(-half, half + 1, 5)):
            top = y0 + (i * 7) % 9
            for y in range(top, y1):
                if (y - top) % 9 < 6: s.top.putpixel((cx + dx, y), hexc(PAL['o5']) + (150 if y > (y0 + y1) / 2 else 80,))
    def item(s, kind, cx, bottom, c=None):
        k, col = {'liquid': ('blob', 0xff7a1a), 'slab': ('slab', 0xff9a3c), 'ingot': ('ingot', 0xffd24a), 'bar': ('slab', 0xc9d2dc)}[kind]
        im = tint(S[k], c or col); s.put(im, cx - im.width // 2, bottom - im.height + 1)
    def flash(s, cx, cy, r=9):
        """4-point impact star in palette steps"""
        p = s.top.load()
        for y in range(cy - r, cy + r + 1):
            for x in range(cx - r, cx + r + 1):
                if not (0 <= x < s.w and 0 <= y < s.h): continue
                dx, dy = abs(x - cx), abs(y - cy)
                v = (dx * dy) ** .5 + 0.35 * (dx + dy)    # star-shaped distance
                c = 'w' if v < r * .22 else 'o5' if v < r * .38 else 'o4' if v < r * .55 else None
                if c: p[x, y] = hexc(PAL[c]) + (255,)
    def sparks(s, cx, cy, n, seed, r0=4, r1=30, up=True, cols=('o3', 'o4', 'o5', 'w', 'o2'), layer='top'):
        rnd = random.Random(seed)
        for i in range(n):
            a = rnd.uniform(math.pi * 1.05, math.pi * 1.95) if (up and rnd.random() < .85) else rnd.uniform(0, 2 * math.pi)
            d = rnd.uniform(r0, r1); x = cx + math.cos(a) * d; y = cy + math.sin(a) * d * .8
            c = hexc(PAL[rnd.choice(cols)])
            if d > r1 * .45 and rnd.random() < .6:
                # streak toward centre = motion
                L = getattr(s, layer)
                for t in range(1, 3):
                    xx, yy = int(x - math.cos(a) * t), int(y - math.sin(a) * t * .8)
                    if 0 <= xx < s.w and 0 <= yy < s.h: L.putpixel((xx, yy), lerp(c, hexc(PAL['o1']), t / 3) + (200,))
            s.put(tint(S['spark'], int('%02x%02x%02x' % c, 16)), x - 1, y - 1, layer)
    def loot(s, cx, cy, n, seed, r0=8, r1=40, spread=(math.pi * 1.0, math.pi * 2.0), layer='top'):
        rnd = random.Random(seed); out = []
        for i in range(n):
            a = rnd.uniform(*spread); d = rnd.uniform(r0, r1)
            g = rnd.random() < .45
            im = tint(S['gem'], rnd.choice([0x3ef0ff, 0xff5ad8, 0x7dff8a])) if g else S['coin']
            x, y = cx + math.cos(a) * d - im.width / 2, cy + math.sin(a) * d * .8 - im.height / 2
            out.append((im, x, y))
        for im, x, y in sorted(out, key=lambda t: t[2]): s.put(im, x, y, layer)
    def loot_at(s, pts, layer='top'):
        for kind, x, y in pts:
            im = S['coin'] if kind == 'c' else tint(S['gem'], {'b': 0x3ef0ff, 'p': 0xff5ad8, 'g': 0x7dff8a}[kind])
            s.put(im, x - im.width // 2, y - im.height // 2, layer)
    def bin(s, x, y, pile_seed=1, n=12):
        rnd = random.Random(pile_seed)
        for i in range(n):
            g = rnd.random() < .45
            im = tint(S['gem'], rnd.choice([0x3ef0ff, 0xff5ad8, 0x7dff8a])) if g else S['coin']
            s.put(im, x + 2 + rnd.randint(0, 40 - 4 - im.width), y - im.height + 5 - rnd.randint(0, 9 if i > 4 else 3))
        s.put(S['bin'], x, y)
    def title(s, cx, y, glow=True, k=1, part=None):
        src = logo if part is None else logo.crop(part)
        im = src.resize((src.width * k, src.height * k), Image.NEAREST); w, h = im.size; x = cx - w // 2
        a = im.getchannel('A')
        solid = lambda c: Image.composite(Image.new('RGBA', im.size, hexc(c) + (255,)), Image.new('RGBA', im.size, (0, 0, 0, 0)), a)
        if glow:
            g = solid(PAL['o2']); g.putalpha(a.point(lambda v: 60 if v else 0))
            for dx in range(-3, 4):
                for dy in range(-3, 4):
                    if 2 <= abs(dx) + abs(dy) <= 4: s.put(g, x + dx, y + dy, 'top')
        sh = solid(PAL['k0'])
        for dx in range(-k, k + 1):
            for dy in range(2 * k, 3 * k + 1): s.put(sh, x + dx, y + dy, 'top')   # drop shadow
        for dx in range(-k, k + 1):
            for dy in range(-k, k + 1): s.put(sh, x + dx, y + dy, 'top')         # outline
        # hot highlight on the top row of each letter
        hl = im.copy(); hp = hl.load(); ap = a.load()
        for yy in range(h):
            for xx in range(w):
                if ap[xx, yy] and (yy == 0 or not ap[xx, yy - 1]): hp[xx, yy] = hexc(PAL['o5']) + (255,)
        s.put(im if not s.__dict__.get('hl') else hl, x, y, 'top')
    # ---------- lighting + output ----------
    def lit(s):
        """add stepped warm light to the foreground from each light source"""
        out = s.fg.copy(); p = out.load()
        for y in range(s.h):
            for x in range(s.w):
                q = p[x, y]
                if not q[3]: continue
                t = 0
                for lx, ly, r, pw in s.lights:
                    d = math.hypot(x - lx, y - ly) / r
                    t = max(t, pw * (0.34 if d < .3 else 0.2 if d < .6 else 0.1 if d < 1 else 0))
                if t:
                    o = hexc(PAL['o3'])
                    p[x, y] = (min(255, q[0] + int(o[0] * t)), min(255, q[1] + int(o[1] * t * .8)), min(255, q[2] + int(o[2] * t * .4)), q[3])
        return out
    def render(s, path, final, vig=0.55):
        im = s.bg.copy(); im.alpha_composite(s.lit()); im.alpha_composite(s.mid); im.alpha_composite(s.vignette(vig)); im.alpha_composite(s.top)
        big = im.convert('RGB').resize((s.w * K, s.h * K), Image.NEAREST); assert big.size == final, big.size
        big.save(path); im.save(path.replace('.png', '-small.png')); return big
