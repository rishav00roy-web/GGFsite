"""Ink drawing of a vintage 35mm projector (facing left) + wash + beam + brush arrival map.

v2: volume (top and side faces), gradient washes, cross-hatched shadows on the side away
from the lens light, pen re-strokes, sprocket drums, crank, vents, knurled lens rings,
cable and a hatched cast shadow.
"""
import sys, numpy as np
from PIL import Image, ImageFilter
from ink import *

OUT = sys.argv[1]
W, H = 2400, 1500
ink = Layer(W, H)
wash = Layer(W, H)
DARK = (24, 21, 18)
MID = (44, 38, 31)
LIGHT = (66, 57, 45)
GOLD = (201, 169, 97)

def rr_pts(x0, y0, x1, y1, r):
    pts = []
    for cx, cy, a0 in [(x1 - r, y0 + r, -90), (x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180)]:
        pts += list(arc_pts(cx, cy, r, r, a0, a0 + 90, 10))
    pts.append(pts[0])
    return pts

def bez(p0, p1, p2, p3, n=60):
    t = np.linspace(0, 1, n)[:, None]
    p0, p1, p2, p3 = map(np.array, (p0, p1, p2, p3))
    return ((1 - t) ** 3) * p0 + 3 * ((1 - t) ** 2) * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3

# ---------------- cast shadow on the floor ----------------
shadow = list(arc_pts(1760, 1362, 430, 34, 0, 360, 60))
tone(wash, shadow, (20, 18, 15), (11, 10, 9), 200, vertical=False)
hatch(wash, shadow, angle=-12, gap=6, width=1.0, alpha=70)

# ---------------- reels ----------------
def reel(cx, cy, r, rot):
    tone(wash, list(arc_pts(cx, cy, r, r, 0, 360, 80)), LIGHT, DARK, 235)
    tone(wash, list(arc_pts(cx, cy, r * 0.74, r * 0.74, 0, 360, 80)), (78, 66, 50), (40, 34, 27), 245)
    for k in np.linspace(0.28, 0.73, 14):
        ellipse(wash, cx, cy, r * k, r * k, width=0.8, alpha=int(40 + 50 * rng.random()), overshoot=0)
    ghost(ink, arc_pts(cx, cy, r, r, rot, rot + 372, 120), width=3.6, taper=0.06)
    ellipse(ink, cx, cy, r - 13, r - 13, width=1.4, alpha=190)
    for i in range(5):
        a = np.radians(rot + i * 72)
        hx, hy = cx + r * 0.52 * np.cos(a), cy + r * 0.52 * np.sin(a)
        hr = r * 0.19
        fill_ellipse(wash, hx, hy, hr, hr, (11, 10, 9), 255)
        ellipse(ink, hx, hy, hr, hr, width=2.4)
        stroke(ink, arc_pts(hx, hy, hr - 5, hr - 5, 200, 320, 14), width=1.2, alpha=150)
    fill_ellipse(wash, cx, cy, r * 0.14, r * 0.14, (82, 70, 54), 255)
    ellipse(ink, cx, cy, r * 0.14, r * 0.14, width=2.8)
    ellipse(ink, cx, cy, r * 0.065, r * 0.065, width=2)
    line(ink, (cx - r * 0.05, cy + r * 0.02), (cx + r * 0.05, cy - r * 0.02), width=2)
    cres = list(arc_pts(cx, cy, r - 3, r - 3, -30, 120, 40)) + list(arc_pts(cx + r * 0.12, cy - r * 0.08, r * 0.86, r * 0.86, 120, -30, 40))
    crosshatch(wash, cres, angle=-38, gap=8, alpha=95)
    stroke(ink, arc_pts(cx, cy, r - 5, r - 5, 160, 230, 20), width=1.2, alpha=230, color=(255, 246, 225))

R1 = (1470, 390, 225); R2 = (1975, 420, 205)
for (cx, cy, r), bx in [(R1, 1560), (R2, 1900)]:
    arm = [(cx - 18, cy), (cx + 18, cy), (bx + 24, 742), (bx - 24, 742)]
    tone(wash, arm + [arm[0]], LIGHT, DARK, 255, vertical=False)
    k = (r * 0.98) / (742 - cy)
    e0 = (arm[0][0] + (arm[3][0] - arm[0][0]) * k, cy + r * 0.98); e1 = (arm[1][0] + (arm[2][0] - arm[1][0]) * k, cy + r * 0.98)
    ghost(ink, [e0, arm[3]], width=2.6); stroke(ink, [e1, arm[2]], width=3.2)
reel(*R1, rot=20)
reel(*R2, rot=75)

# ---------------- film path with sprocket drums ----------------
def film(pts, w=26):
    p = resample(pts, 4)
    d = np.gradient(p, axis=0); n = np.c_[-d[:, 1], d[:, 0]]; n /= np.linalg.norm(n, axis=1, keepdims=True)
    a, b = p + n * w / 2, p - n * w / 2
    poly = list(map(tuple, a)) + list(map(tuple, b[::-1]))
    tone(wash, poly, (96, 80, 58), (52, 44, 34), 220)
    stroke(ink, a, width=1.9); stroke(ink, b, width=1.9)
    for i in range(0, len(p), 7):
        c = p[i]
        for s in (-1, 1):
            q = c + n[i] * s * w * 0.32
            fill_ellipse(ink, q[0], q[1], 2.6, 2.4, INK, 170)

film(bez((1252, 420), (1220, 600), (1300, 700), (1418, 760)))
film(bez((1930, 760), (1840, 700), (1760, 600), (1772, 455)))

def drum(cx, cy, r):
    fill_ellipse(wash, cx, cy, r, r, MID, 255)
    ellipse(ink, cx, cy, r, r, width=2.6)
    ellipse(ink, cx, cy, r * 0.35, r * 0.35, width=1.8)
    for a in np.linspace(0, 360, 14, endpoint=False):
        t = np.radians(a)
        line(ink, (cx + r * np.cos(t), cy + r * np.sin(t)), (cx + (r + 6) * np.cos(t), cy + (r + 6) * np.sin(t)), width=2, taper=0.01)

# ---------------- lamp house (rear) ----------------
lx0, lx1, ly0, ly1 = 1945, 2125, 700, 1070
lamp = [(lx0, ly0), (lx1, ly0), (lx1, ly1), (lx0, ly1)]
tone(wash, lamp, (52, 45, 36), (22, 19, 16), 255, vertical=False)
ghost(ink, [(lx0, ly0 + 4), (lx0, ly1)], width=2.6); stroke(ink, [(lx1, ly0 + 4), (lx1, ly1)], width=3.6)
stroke(ink, [(lx0 - 4, ly1), (lx1 + 4, ly1)], width=3.2)
ellipse(ink, (lx0 + lx1) / 2, ly0, (lx1 - lx0) / 2, 13, 180, 360, overshoot=0, width=2.6)
ellipse(ink, (lx0 + lx1) / 2, ly0, (lx1 - lx0) / 2, 13, 0, 180, overshoot=0, width=1.4, alpha=170)
cap = [(2000, 640), (2070, 640), (2080, 700), (1990, 700)]
tone(wash, cap, (60, 52, 42), (28, 24, 20), 255, vertical=False)
stroke(ink, cap + [cap[0]], width=2.4, taper=0.02)
ellipse(ink, 2035, 640, 35, 7, width=2, overshoot=6)
for yv in range(756, 1040, 26):
    stroke(ink, [(1972, yv), (2098, yv + 1)], width=2.2, alpha=230)
    stroke(ink, [(1972, yv + 5), (2098, yv + 6)], width=1, alpha=110)
crosshatch(wash, [(2070, ly0), (lx1, ly0), (lx1, ly1), (2070, ly1)], angle=72, gap=7, alpha=95)
cable = bez((2110, 1050), (2230, 1120), (2120, 1330), (2330, 1368))
stroke(ink, cable, width=3.2, taper=0.05); stroke(ink, cable + np.array([0, 5]), width=1.2, alpha=120)

# ---------------- body with volume ----------------
bx0, by0, bx1, by1 = 1370, 770, 1955, 1030
top_face = [(bx0 + 20, by0), (bx0 + 70, by0 - 30), (bx1 + 30, by0 - 30), (bx1 - 10, by0)]
tone(wash, top_face, LIGHT, MID, 255)
ghost(ink, [top_face[0], top_face[1], top_face[2], top_face[3]], width=2.4, taper=0.04)
body = rr_pts(bx0, by0, bx1, by1, 24)
tone(wash, body, (58, 50, 40), (26, 23, 19), 255)
ghost(ink, body, width=3.4, taper=0.02)
stroke(ink, [(bx1, by0 + 26), (bx1, by1 - 24)], width=5, taper=0.05)
stroke(ink, [(bx0 + 24, by1), (bx1 - 24, by1)], width=4.6, taper=0.05)
line(ink, (bx0 + 18, by0 + 44), (bx1 - 18, by0 + 44), width=1.4, alpha=170)
line(ink, (bx0 + 18, by0 + 50), (bx1 - 18, by0 + 50), width=0.9, alpha=90)
drum(1430, 742, 30); drum(1918, 742, 30)
plate = [(1690, 846), (1885, 846), (1885, 912), (1690, 912)]
tone(wash, plate, (120, 100, 66), (70, 58, 40), 160)
ghost(ink, plate + [plate[0]], width=1.8)
for px, py in [(1700, 856), (1875, 856), (1700, 902), (1875, 902)]:
    fill_ellipse(ink, px, py, 3, 3, INK, 220)
for (kx, ky, kr) in [(1480, 955, 32), (1585, 965, 20), (1650, 965, 13)]:
    fill_ellipse(wash, kx, ky, kr, kr, (72, 62, 48), 255)
    ellipse(ink, kx, ky, kr, kr, width=2.6)
    ellipse(ink, kx, ky, kr * 0.55, kr * 0.55, width=1.2, alpha=170)
    for a in np.linspace(0, 360, 16, endpoint=False):
        t = np.radians(a)
        line(ink, (kx + kr * np.cos(t), ky + kr * np.sin(t)), (kx + (kr - 5) * np.cos(t), ky + (kr - 5) * np.sin(t)), width=1, alpha=150, taper=0.01)
    line(ink, (kx, ky), (kx + kr * 0.7, ky - kr * 0.7), width=2.2)
fill_ellipse(wash, 1780, 968, 24, 24, (72, 62, 48), 255); ellipse(ink, 1780, 968, 24, 24, width=2.6)
stroke(ink, [(1780, 968), (1832, 1004)], width=4); ellipse(ink, 1838, 1008, 9, 9, width=2.4)
for xv in range(1905, 1945, 10):
    stroke(ink, [(xv, 800), (xv, 860)], width=1.6, alpha=200)
crosshatch(wash, [(bx0 + 10, by1 - 76), (bx1 - 6, by1 - 76), (bx1 - 6, by1 - 6), (bx0 + 10, by1 - 6)], angle=-35, gap=8, alpha=90)
hatch(wash, [(bx1 - 46, by0 + 6), (bx1 - 4, by0 + 6), (bx1 - 4, by1 - 6), (bx1 - 46, by1 - 6)], angle=80, gap=6, alpha=100)
stroke(ink, [(bx0 + 30, by0 + 6), (bx0 + 240, by0 + 6)], width=1.4, alpha=230, color=(255, 246, 225))

# ---------------- lens barrel ----------------
ly_c = 893
segs = [(1300, 1370, 68), (1235, 1300, 59), (1185, 1235, 52)]
for x0, x1, hr in segs:
    rect_poly = [(x0, ly_c - hr), (x1, ly_c - hr), (x1, ly_c + hr), (x0, ly_c + hr)]
    tone(wash, rect_poly, (88, 76, 58), (20, 18, 15), 255)
    ghost(ink, [(x0, ly_c - hr), (x1, ly_c - hr)], width=2.4); stroke(ink, [(x0, ly_c + hr), (x1, ly_c + hr)], width=3.6)
    ellipse(ink, x1, ly_c, 16, hr, 90, 270, overshoot=0, width=2.2)
    for xk in np.arange(x0 + 8, x1 - 4, 7):
        stroke(ink, [(xk, ly_c - hr + 6), (xk, ly_c - hr + 22)], width=1, alpha=150, taper=0.05)
    crosshatch(wash, [(x0, ly_c + hr * 0.3), (x1, ly_c + hr * 0.3), (x1, ly_c + hr), (x0, ly_c + hr)], angle=0, gap=6, alpha=90)
    stroke(ink, [(x0 + 6, ly_c - hr * 0.55), (x1 - 6, ly_c - hr * 0.55)], width=1.2, alpha=210, color=(255, 246, 225))
gl = Layer(W, H)
fill_ellipse(gl, 1180, ly_c, 70, 110, GOLD, 120)
wash.im.alpha_composite(gl.im.filter(ImageFilter.GaussianBlur(40 * SS)))
fill_ellipse(wash, 1185, ly_c, 22, 52, GOLD, 255)
fill_ellipse(wash, 1183, ly_c - 6, 12, 30, (250, 226, 170), 255)
fill_ellipse(wash, 1181, ly_c - 16, 4, 10, (255, 250, 236), 255)
ellipse(ink, 1185, ly_c, 22, 52, width=3)
ellipse(ink, 1185, ly_c, 15, 38, width=1.2, alpha=150)

# ---------------- pedestal and base ----------------
col = [(1610, 1030), (1720, 1030), (1738, 1300), (1592, 1300)]
tone(wash, col, (62, 54, 42), (20, 18, 15), 255, vertical=False)
ghost(ink, [(1610, 1030), (1592, 1300)], width=2.8); stroke(ink, [(1720, 1030), (1738, 1300)], width=4.2)
crosshatch(wash, [(1678, 1030), (1720, 1030), (1738, 1300), (1688, 1300)], angle=82, gap=6, alpha=100)
ellipse(ink, 1665, 1034, 64, 10, 0, 180, overshoot=0, width=2)
base_top = [(1450, 1300), (1880, 1300), (1904, 1322), (1426, 1322)]
tone(wash, base_top, (84, 72, 56), (52, 45, 36), 255)
base_front = [(1426, 1322), (1904, 1322), (1904, 1356), (1426, 1356)]
tone(wash, base_front, (34, 30, 25), (18, 16, 14), 255)
ghost(ink, base_top + [base_top[0]], width=2.6, taper=0.02)
stroke(ink, [(1426, 1322), (1426, 1356), (1904, 1356), (1904, 1322)], width=3.4, taper=0.02)
crosshatch(wash, base_front, angle=-20, gap=6, alpha=95)
for fx in (1450, 1880):
    fill_ellipse(wash, fx, 1360, 22, 7, DARK, 255); ellipse(ink, fx, 1360, 22, 7, 0, 180, overshoot=0, width=2)
for x0, x1, yv in [(1200, 2140, 1372), (1300, 1620, 1388), (1760, 2080, 1384), (1450, 1700, 1400)]:
    line(ink, (x0, yv), (x1, yv + rng.uniform(-3, 3)), width=1.5, alpha=130, taper=0.45)

ink_im = ink.result(); wash_im = wash.result()
ink_im.save(f"{OUT}/projector-ink.png", optimize=True)
wash_im.save(f"{OUT}/projector-wash.png", optimize=True)

# ---------------- beam (separate layer, painted last) ----------------
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
lx, lyc = 1170.0, 893.0
t = np.clip((lx - xx) / lx, 0, 1)
half = 40 + t * 430
cy = lyc - t * 120
dy = np.abs(yy - cy)
cone = np.clip(1 - (dy / half), 0, 1) ** 0.9 * (xx < lx)
core = np.exp(-(dy / (half * 0.35)) ** 2)
inten = (0.55 * cone + 0.45 * cone * core) * (0.35 + 0.65 * np.exp(-t * 2.2))
r = np.random.default_rng(9)
smoke = Image.fromarray((r.random((H // 24, W // 24)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(20))
smoke = np.asarray(smoke).astype(np.float32) / 255
inten *= 0.7 + 0.6 * smoke
ang = np.arctan2(yy - lyc, np.maximum(lx - xx, 1))
inten *= 0.85 + 0.15 * np.sin(ang * 90 + np.sin(ang * 23) * 3)
dust = np.zeros((H, W), np.float32)
ys, xs = np.nonzero(cone > 0.15)
idx = r.choice(len(ys), 1100, replace=False)
dust[ys[idx], xs[idx]] = r.uniform(0.4, 1, 1100)
dust = np.asarray(Image.fromarray((dust * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1))).astype(np.float32) / 255 * 3
a = np.clip(inten * 0.62 + dust * 0.6, 0, 1)
beam = np.zeros((H, W, 4), np.uint8)
beam[..., 0], beam[..., 1], beam[..., 2] = 224, 192, 122
beam[..., 3] = (a * 255).astype(np.uint8)
Image.fromarray(beam).save(f"{OUT}/projector-beam.png", optimize=True)

# ---------------- brush arrival map ----------------
circ = lambda cx, cy, rr: list(arc_pts(cx, cy, rr, rr, 200, 560, 40))
strokes = [
    ([(1150, 890), (1700, 880), (2150, 905)], 190, 0.00, 0.34),
    (circ(R1[0], R1[1], 125), 150, 0.12, 0.34),
    (circ(R2[0], R2[1], 120), 145, 0.22, 0.32),
    ([(1230, 430), (1420, 760)], 90, 0.20, 0.18),
    ([(1780, 440), (1940, 760)], 90, 0.30, 0.16),
    ([(2040, 600), (2040, 1090)], 140, 0.30, 0.26),
    ([(1660, 1010), (1665, 1400)], 290, 0.44, 0.24),
    ([(2120, 1040), (2330, 1380)], 120, 0.50, 0.2),
    ([(1100, 120), (2350, 1460)], 720, 0.58, 0.32),
]
arrival_map(W, H, strokes).save(f"{OUT}/projector-arrival.png", optimize=True)

bg = Image.new("RGBA", (W, H), (11, 10, 9, 255))
bg.alpha_composite(Image.open(f"{OUT}/projector-beam.png"))
bg.alpha_composite(wash_im); bg.alpha_composite(ink_im)
bg.convert("RGB").resize((1200, 750)).save("/tmp/projector_prev.jpg")
bg.crop((1100, 250, 2350, 1450)).convert("RGB").resize((900, 864)).save("/tmp/projector_detail.jpg")
print("ok")
