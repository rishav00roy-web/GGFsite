"""Four storyboard frames in the projector's ink language: license, distribute, host, watch.

v2: tonal washes, cross-hatching, pen re-strokes and a small story in each frame:
a signed licence beside the clapper and reel; a bicycle carrying film cans down a village
road; the hall with a hand-lettered CINEMA board; the beam over the audience to the screen.
"""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from ink import *

OUT = sys.argv[1]
W, H = 1200, 800
GOLD = (201, 169, 97)
DARK = (24, 21, 18)
MID = (44, 38, 31)
LIGHT = (70, 60, 47)
BG = (18, 16, 14)

def panel():
    return Layer(W, H), Layer(W, H)

def frame(ink):
    for a, b in [((40, 40), (W - 40, 40)), ((W - 40, 40), (W - 40, H - 40)), ((W - 40, H - 40), (40, H - 40)), ((40, H - 40), (40, 40))]:
        ghost(ink, [a, b], width=2.0, alpha=160, taper=0.04)

def ground(ink, y, x0=80, x1=1120):
    line(ink, (x0, y), (x1, y + rng.uniform(-4, 4)), width=1.6, alpha=150, taper=0.3)
    line(ink, (x0 + 60, y + 14), (x1 - 200, y + 14 + rng.uniform(-3, 3)), width=1, alpha=80, taper=0.4)

def bez(p0, p1, p2, p3, n=50):
    t = np.linspace(0, 1, n)[:, None]
    p0, p1, p2, p3 = map(np.array, (p0, p1, p2, p3))
    return ((1 - t) ** 3) * p0 + 3 * ((1 - t) ** 2) * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3

def palm(ink, bx, by, h, lean=0):
    tx, ty = bx + lean, by - h
    trunk = bez((bx, by), (bx + lean * 0.2, by - h * 0.4), (bx + lean * 0.7, by - h * 0.8), (tx, ty))
    stroke(ink, trunk, width=2.6)
    for k in range(0, len(trunk) - 4, 6):
        p = trunk[k]; line(ink, (p[0] - 3, p[1]), (p[0] + 3, p[1] - 1), width=1, alpha=120)
    for k in range(11):
        L = rng.uniform(60, 90)
        dx = L * np.cos(np.radians(-150 + k * 30 + rng.normal(0, 6)))
        lift = L * (0.38 - 0.25 * abs(dx) / L)
        end = (tx + dx * 1.15, ty + L * (0.15 + 0.45 * abs(dx) / L))
        stroke(ink, bez((tx, ty), (tx + dx * 0.35, ty - lift), (tx + dx * 0.8, ty - lift * 0.6), end, 18), width=1.8)
        # leaflets along each frond
        fr = bez((tx, ty), (tx + dx * 0.35, ty - lift), (tx + dx * 0.8, ty - lift * 0.6), end, 9)
        for p in fr[2:-1]:
            line(ink, tuple(p), (p[0] + rng.uniform(-6, 6), p[1] + rng.uniform(8, 14)), width=0.8, alpha=150, taper=0.1)

def reel_icon(ink, wash, cx, cy, r, rot=10):
    tone(wash, list(arc_pts(cx, cy, r, r, 0, 360, 60)), LIGHT, DARK, 235)
    tone(wash, list(arc_pts(cx, cy, r * 0.72, r * 0.72, 0, 360, 60)), (80, 68, 52), (40, 34, 27), 240)
    ghost(ink, arc_pts(cx, cy, r, r, rot, rot + 370, 80), width=3)
    ellipse(ink, cx, cy, r - 10, r - 10, width=1.2, alpha=180)
    for i in range(5):
        a = np.radians(rot + i * 72); hx, hy = cx + r * 0.52 * np.cos(a), cy + r * 0.52 * np.sin(a)
        fill_ellipse(wash, hx, hy, r * 0.19, r * 0.19, BG, 255); ellipse(ink, hx, hy, r * 0.19, r * 0.19, width=2)
    fill_ellipse(wash, cx, cy, r * 0.13, r * 0.13, (82, 70, 54), 255); ellipse(ink, cx, cy, r * 0.13, r * 0.13, width=2.2)
    cres = list(arc_pts(cx, cy, r - 3, r - 3, -30, 120, 30)) + list(arc_pts(cx + r * 0.12, cy - r * 0.08, r * 0.86, r * 0.86, 120, -30, 30))
    crosshatch(wash, cres, angle=-38, gap=7, alpha=90)

def can(ink, wash, cx, cy, rx, ry, hgt):
    tone(wash, [(cx - rx, cy), (cx + rx, cy), (cx + rx, cy + hgt), (cx - rx, cy + hgt)], (70, 60, 47), (26, 23, 19), 255, vertical=False)
    fill_ellipse(wash, cx, cy + hgt, rx, ry, (26, 23, 19), 255)
    fill_ellipse(wash, cx, cy, rx, ry, (86, 74, 57), 255)
    ellipse(ink, cx, cy, rx, ry, width=2.2)
    ellipse(ink, cx, cy + hgt, rx, ry, 0, 180, overshoot=0, width=2.4)
    line(ink, (cx - rx, cy), (cx - rx, cy + hgt), width=2); line(ink, (cx + rx, cy), (cx + rx, cy + hgt), width=2.8)
    ellipse(ink, cx, cy, rx * 0.3, ry * 0.3, width=1.2, alpha=170)

def save(name, ink, wash):
    wash.result().save(f"{OUT}/{name}-wash.png", optimize=True)
    ink.result().save(f"{OUT}/{name}-ink.png", optimize=True)
    bg = Image.new("RGBA", (W, H), BG + (255,)); bg.alpha_composite(wash.result()); bg.alpha_composite(ink.result())
    bg.convert("RGB").resize((600, 400)).save(f"/tmp/sb_{name}.jpg")

def lettering(layer, text, xy, size, color=INK, alpha=235, font="/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf"):
    f = ImageFont.truetype(font, size * SS)
    tmp = Image.new("RGBA", layer.im.size, (0, 0, 0, 0))
    ImageDraw.Draw(tmp).text((xy[0] * SS, xy[1] * SS), text, font=f, fill=color + (alpha,), anchor="mm")
    layer.im.alpha_composite(tmp)

def glow(wash, cx, cy, rx, ry, col, a, blur):
    g = Layer(W, H); fill_ellipse(g, cx, cy, rx, ry, col, a)
    wash.im.alpha_composite(g.im.filter(ImageFilter.GaussianBlur(blur * SS)))

# ============ 1. Producers license: clapperboard, reel, a signed licence and pen ============
ink, wash = panel(); frame(ink)
tone(wash, [(41, 41), (W - 41, 41), (W - 41, 620), (41, 620)], (26, 23, 20), BG, 255)
paper = [(100, 640), (420, 614), (438, 744), (116, 760)]
tone(wash, paper, (96, 86, 70), (60, 53, 43), 255)
ghost(ink, paper + [paper[0]], width=2, taper=0.02)
for i in range(6):
    t = 0.18 + i * 0.1
    a = np.add(np.multiply(paper[0], 1 - t), np.multiply(paper[3], t)); b = np.add(np.multiply(paper[1], 1 - t), np.multiply(paper[2], t))
    a2 = a + (b - a) * 0.08; b2 = a + (b - a) * (0.92 if i < 5 else 0.5)
    stroke(ink, [tuple(a2), tuple(b2)], width=1, alpha=120, taper=0.1)
sig = [(290 + k * 8, 728 - k * 1.2 + 8 * np.sin(k * 1.3)) for k in range(13)]
stroke(ink, sig, width=1.8, alpha=230)
pen = [(470, 712), (630, 652), (638, 664), (478, 726)]
tone(wash, pen, (60, 52, 42), (24, 21, 18), 255)
ghost(ink, pen + [pen[0]], width=1.8)
nib = [(470, 712), (478, 726), (448, 732)]
fill(wash, nib, GOLD, 255); stroke(ink, nib + [nib[0]], width=1.4)
cb = [(330, 380), (700, 380), (700, 600), (330, 600)]
tone(wash, cb, (58, 50, 40), (24, 21, 18), 255)
ghost(ink, cb + [cb[0]], width=3, taper=0.02)
stroke(ink, [(700, 384), (700, 600)], width=4.2); stroke(ink, [(330, 600), (700, 600)], width=4)
for yv in (446, 512):
    line(ink, (348, yv), (682, yv), width=1.3, alpha=160)
line(ink, (515, 446), (515, 584), width=1.3, alpha=160)
lettering(ink, "Scene", (390, 478), 20, alpha=160); lettering(ink, "Take", (565, 478), 20, alpha=160)
crosshatch(wash, [(560, 530), (700, 530), (700, 600), (560, 600)], angle=-35, gap=7, alpha=85)
ang = np.radians(-14); hx, hy = 330, 380
def rot(p):
    x, y = p[0] - hx, p[1] - hy
    return (hx + x * np.cos(ang) - y * np.sin(ang), hy + x * np.sin(ang) + y * np.cos(ang))
top = [rot(p) for p in [(330, 326), (700, 326), (700, 374), (330, 374)]]
fill(wash, top + [top[0]], DARK, 255)
for i in range(6):
    x0 = 340 + i * 62
    stripe = [rot(p) for p in [(x0, 330), (x0 + 32, 330), (x0 + 54, 370), (x0 + 22, 370)]]
    fill(ink, stripe + [stripe[0]], INK, 205)
ghost(ink, top + [top[0]], width=2.6, taper=0.02)
for i in range(6):
    x0 = 340 + i * 62
    fill(ink, [(x0 + 22, 381), (x0 + 54, 381), (x0 + 47, 391), (x0 + 15, 391)], INK, 195)
fill_ellipse(ink, 336, 377, 5, 5, INK, 230)
reel_icon(ink, wash, 870, 440, 150, rot=30)
tail = bez((862, 590), (820, 660), (720, 700), (600, 720), 40)
stroke(ink, tail, width=1.8); stroke(ink, tail + np.array([8, 14]), width=1.8)
ground(ink, 620, 120, 1080)
hatch(wash, list(arc_pts(880, 626, 200, 16, 0, 360, 40)), angle=-10, gap=6, alpha=60)
save("story-license", ink, wash)

# ============ 2. GGF distributes: a bicycle with film cans on a village road ============
ink, wash = panel(); frame(ink)
hy = 360
tone(wash, [(41, 41), (W - 41, 41), (W - 41, hy), (41, hy)], (16, 15, 14), (58, 44, 30), 255)
sun = list(arc_pts(930, hy - 6, 70, 70, 180, 360, 40))
fill(wash, sun + [sun[0]], (150, 120, 70), 230)
stroke(ink, arc_pts(930, hy - 6, 70, 70, 185, 355, 40), width=1.6, alpha=200)
tone(wash, [(41, hy), (W - 41, hy), (W - 41, H - 41), (41, H - 41)], (34, 30, 25), (20, 18, 15), 255)
for k in range(9):
    y = hy + 12 + k * k * 5.5
    line(ink, (60, y), (W - 60, y + rng.uniform(-3, 3)), width=0.8 + k * 0.12, alpha=60 + k * 8, taper=0.3)
road = [(560, hy), (620, hy), (1000, H - 41), (240, H - 41)]
tone(wash, road, (52, 45, 36), (70, 60, 47), 255)
stroke(ink, [(560, hy), (240, H - 41)], width=2.2); stroke(ink, [(620, hy), (1000, H - 41)], width=2.2)
hatch(wash, road, angle=8, gap=9, alpha=45)
ground(ink, hy, 60, 1140)
for bx, h, l in [(150, 170, -8), (210, 230, 6), (800, 150, 10), (1060, 210, -6), (1110, 160, 8)]:
    palm(ink, bx, hy + 2, h, l)
wx1, wx2, wy, wr = 470, 720, 640, 78
for wx in (wx1, wx2):
    ghost(ink, arc_pts(wx, wy, wr, wr, 0, 368, 60), width=3)
    ellipse(ink, wx, wy, wr - 8, wr - 8, width=1.2, alpha=150)
    for a in np.linspace(0, 360, 16, endpoint=False):
        t = np.radians(a); line(ink, (wx, wy), (wx + (wr - 8) * np.cos(t), wy + (wr - 8) * np.sin(t)), width=0.8, alpha=150, taper=0.02)
    fill_ellipse(ink, wx, wy, 6, 6, INK, 230)
crank = (590, 650); seat = (560, 520); head = (690, 510)
for a, b in [((wx1, wy), crank), (crank, seat), (seat, (wx1, wy)), (crank, (680, 540)), (seat, (680, 540)), ((680, 540), (wx2, wy)), (head, (680, 540))]:
    ghost(ink, [a, b], width=3)
stroke(ink, [(540, 512), (585, 512)], width=5)
stroke(ink, [head, (700, 492), (730, 488)], width=3)
ellipse(ink, crank[0], crank[1], 20, 20, width=2.2)
line(ink, (crank[0] - 14, crank[1] - 22), (crank[0] + 14, crank[1] + 22), width=3)
stroke(ink, [(420, 560), (540, 560)], width=3); line(ink, (430, 560), (wx1, wy), width=2); line(ink, (530, 560), (wx1 + 20, wy), width=2)
for cx, cy in [(480, 534), (478, 506), (484, 478)]:
    can(ink, wash, cx, cy, 62, 13, 20)
stroke(ink, [(430, 470), (442, 560)], width=1.4, alpha=200); stroke(ink, [(530, 470), (520, 560)], width=1.4, alpha=200)
hatch(wash, list(arc_pts(600, 722, 230, 14, 0, 360, 40)), angle=-8, gap=5, alpha=80)
save("story-distribute", ink, wash)

# ============ 3. Partners host: the hall, a CINEMA board, bunting ============
ink, wash = panel(); frame(ink)
tone(wash, [(41, 41), (W - 41, 41), (W - 41, 640), (41, 640)], (14, 13, 13), (56, 40, 26), 255)
for _ in range(40):
    sx, sy = rng.uniform(60, W - 60), rng.uniform(60, 260)
    fill_ellipse(ink, sx, sy, 1.2, 1.2, INK, int(rng.uniform(60, 180)))
x0, x1, yr, ye, yb = 300, 900, 250, 360, 640
roof = [(x0 - 50, ye), (600, yr), (x1 + 50, ye)]
tone(wash, roof + [roof[0]], (70, 60, 47), (36, 31, 26), 255)
for k in np.linspace(0.04, 0.96, 26):
    xa = x0 - 50 + (x1 - x0 + 100) * k
    ya = ye - (ye - yr) * (1 - abs(k - 0.5) * 2)
    line(ink, (xa, ya + 4), (xa, ye - 2), width=1, alpha=110, taper=0.05)
ghost(ink, roof, width=3.2, taper=0.02)
line(ink, (x0 - 50, ye), (x1 + 50, ye), width=2.4)
wall = [(x0, ye), (x1, ye), (x1, yb), (x0, yb)]
tone(wash, wall, (52, 45, 36), (26, 23, 19), 255)
stroke(ink, [(x0, ye), (x0, yb)], width=2.6); stroke(ink, [(x1, ye), (x1, yb)], width=3.8); stroke(ink, [(x0, yb), (x1, yb)], width=3.4)
crosshatch(wash, [(x1 - 90, ye + 4), (x1 - 2, ye + 4), (x1 - 2, yb - 2), (x1 - 90, yb - 2)], angle=70, gap=7, alpha=90)
fill(wash, [(545, 470), (655, 470), (655, yb), (545, yb)], GOLD, 255)
tone(wash, [(560, 480), (640, 480), (640, yb), (560, yb)], (246, 222, 170), (214, 182, 118), 255)
ghost(ink, [(545, yb), (545, 470), (655, 470), (655, yb)], width=2.6)
for wx in (360, 430, 730, 800):
    tone(wash, [(wx, 460), (wx + 46, 460), (wx + 46, 512), (wx, 512)], (214, 182, 118), (150, 120, 70), 220)
    ghost(ink, [(wx, 460), (wx + 46, 460), (wx + 46, 512), (wx, 512), (wx, 460)], width=1.8)
    line(ink, (wx + 23, 460), (wx + 23, 512), width=1.2)
glow(wash, 600, 560, 200, 150, GOLD, 90, 60)
board = [(480, 392), (720, 392), (720, 446), (480, 446)]
tone(wash, board, (40, 34, 28), (24, 21, 18), 255)
ghost(ink, board + [board[0]], width=2.2)
line(ink, (520, 446), (520, 470), width=1.6); line(ink, (680, 446), (680, 470), width=1.6)
lettering(wash, "CINEMA", (600, 420), 34, color=GOLD, alpha=255, font="/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf")
tone(wash, [(545, yb), (655, yb), (800, 758), (400, 758)], (150, 120, 70), (40, 34, 27), 150)
bench = [(700, 610), (840, 610), (840, 620), (700, 620)]
fill(wash, bench, MID, 255); ghost(ink, bench + [bench[0]], width=1.8)
line(ink, (712, 620), (712, 640), width=2); line(ink, (828, 620), (828, 640), width=2)
pts = np.array([(80, 210), (300, 292), (600, 316), (900, 292), (1120, 210)])
stroke(ink, resample(pts, 6), width=1.4)
flags = resample(pts, 52)
for i in range(1, len(flags) - 1):
    px, py = flags[i]
    tri = [(px - 14, py), (px + 14, py), (px + rng.uniform(-3, 3), py + 32)]
    fill(wash, tri + [tri[0]], GOLD if i % 2 else (120, 100, 70), 210); stroke(ink, tri + [tri[0]], width=1.1, alpha=190)
ground(ink, yb, 110, 1090)
palm(ink, 170, yb, 250, -10); palm(ink, 1040, yb, 220, 12)
save("story-host", ink, wash)

# ============ 4. Villages watch: the beam over the audience to the screen ============
ink, wash = panel(); frame(ink)
tone(wash, [(41, 41), (W - 41, 41), (W - 41, 560), (41, 560)], (12, 12, 13), (40, 30, 22), 255)
for _ in range(50):
    sx, sy = rng.uniform(60, W - 60), rng.uniform(60, 200)
    fill_ellipse(ink, sx, sy, 1.1, 1.1, INK, int(rng.uniform(60, 170)))
sx0, sy0, sx1, sy1 = 330, 130, 900, 450
tone(wash, [(sx0, sy0), (sx1, sy0), (sx1, sy1), (sx0, sy1)], (226, 200, 146), (196, 168, 112), 255)
hills = [(sx0, 380)] + [(x, 360 - 40 * np.sin((x - sx0) / 90) - 20 * np.sin((x - sx0) / 37)) for x in range(sx0, sx1 + 1, 20)] + [(sx1, sy1), (sx0, sy1)]
tone(wash, hills, (150, 126, 84), (120, 98, 62), 255)
fill_ellipse(wash, 760, 250, 34, 34, (248, 232, 190), 255)
ghost(ink, [(sx0, sy0), (sx1, sy0), (sx1, sy1), (sx0, sy1), (sx0, sy0)], width=2.6)
ghost(ink, [(sx0 - 20, 100), (sx0 - 24, 560)], width=3); ghost(ink, [(sx1 + 20, 100), (sx1 + 24, 560)], width=3)
line(ink, (sx0 - 20, 108), (sx1 + 20, 108), width=1.4, alpha=160)
beam = Layer(W, H)
fill(beam, [(150, 760), (160, 740), (sx1, sy0), (sx1, sy1), (sx0, sy1), (sx0, sy0)], (224, 192, 122), 46)
wash.im.alpha_composite(beam.im.filter(ImageFilter.GaussianBlur(14 * SS)))
for _ in range(160):
    t = rng.random(); y0 = rng.uniform(sy0, sy1); x = 155 + (rng.uniform(sx0, sx1) - 155) * t; y = 750 + (y0 - 750) * t
    fill_ellipse(wash, x, y, 1.3, 1.3, (240, 214, 160), int(rng.uniform(80, 200)))
ground(ink, 560, 80, 1120)
for yb, s, n in [(600, 0.7, 13), (665, 0.95, 10), (745, 1.25, 8)]:
    step = 1040 / n
    for i in range(n):
        hx = 80 + step * (i + 0.5) + rng.uniform(-10, 10)
        hr = 22 * s * rng.uniform(0.9, 1.1)
        head = list(arc_pts(hx, yb - hr * 1.2, hr, hr * 1.15, 0, 360, 24))
        sh = [(hx - hr * 2.4, yb + 30), (hx - hr * 1.6, yb - hr * 0.2), (hx + hr * 1.6, yb - hr * 0.2), (hx + hr * 2.4, yb + 30)]
        fill(wash, sh + [sh[0]], (16, 14, 12), 255); fill(wash, head + [head[0]], (16, 14, 12), 255)
        stroke(ink, arc_pts(hx, yb - hr * 1.2, hr, hr * 1.15, 190, 350, 16), width=1.8 * s)
        stroke(ink, arc_pts(hx, yb - hr * 1.2, hr - 3, hr * 1.15 - 3, 225, 300, 10), width=1.2 * s, alpha=230, color=(255, 236, 190))
        stroke(ink, [(hx - hr * 2.3, yb + 12), (hx - hr * 1.5, yb - hr * 0.15), (hx - hr * 0.6, yb - hr * 0.1)], width=1.4 * s, alpha=200)
        stroke(ink, [(hx + hr * 0.6, yb - hr * 0.1), (hx + hr * 1.5, yb - hr * 0.15), (hx + hr * 2.3, yb + 12)], width=1.4 * s, alpha=200)
for L in (ink, wash):
    m = Image.new("L", L.im.size, 0); ImageDraw.Draw(m).rectangle([36 * SS, 36 * SS, (W - 36) * SS, (H - 36) * SS], fill=255)
    L.im.putalpha(Image.fromarray(np.minimum(np.asarray(L.im.getchannel("A")), np.asarray(m))))
frame(ink)
save("story-watch", ink, wash)
print("ok")
