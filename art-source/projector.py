"""Ink drawing of a vintage 35mm projector (facing left) + wash + beam + brush arrival map."""
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from ink import *

OUT = sys.argv[1]
W, H = 2400, 1500
ink = Layer(W, H)
wash = Layer(W, H)
BODY = (30, 26, 22)
WARM = (201, 169, 97)

def rounded_rect_pts(x0, y0, x1, y1, r):
    pts = []
    for cx, cy, a0 in [(x1 - r, y0 + r, -90), (x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180)]:
        pts += list(arc_pts(cx, cy, r, r, a0, a0 + 90, 10))
    pts.append(pts[0])
    return pts

def reel(cx, cy, r, rot):
    # flange and film pack
    fill_ellipse(wash, cx, cy, r, r, BODY, 200)
    fill_ellipse(wash, cx, cy, r * 0.72, r * 0.72, (52, 44, 34), 230)
    for k in np.linspace(0.3, 0.7, 7):
        ellipse(wash, cx, cy, r * k, r * k, width=0.9, alpha=55, overshoot=0)
    ellipse(ink, cx, cy, r, r, width=3.4)
    ellipse(ink, cx, cy, r - 14, r - 14, width=1.6, alpha=200)
    # five round holes in the flange
    for i in range(5):
        a = np.radians(rot + i * 72); hx2, hy2 = cx + r * 0.52 * np.cos(a), cy + r * 0.52 * np.sin(a)
        fill_ellipse(wash, hx2, hy2, r * 0.19, r * 0.19, (11, 10, 9), 255)
        ellipse(ink, hx2, hy2, r * 0.19, r * 0.19, width=2.4)
    fill_ellipse(wash, cx, cy, r * 0.13, r * 0.13, (60, 52, 40), 255)
    ellipse(ink, cx, cy, r * 0.13, r * 0.13, width=2.6)
    ellipse(ink, cx, cy, r * 0.05, r * 0.05, width=2)
    # shading on lower right of the flange
    hatch(wash, list(arc_pts(cx, cy, r - 2, r - 2, -20, 110, 30)) + [(cx, cy)], angle=-40, gap=10, alpha=70)

# ---------- reels and arms ----------
R1 = (1470, 390, 225); R2 = (1975, 420, 205)
for (cx, cy, r), bx in [(R1, 1560), (R2, 1900)]:
    arm = [(cx - 18, cy), (cx + 18, cy), (bx + 22, 770), (bx - 22, 770)]
    fill(wash, arm + [arm[0]], BODY, 255)
    k = (r * 0.98) / (770 - cy)
    e0 = (arm[0][0] + (arm[3][0] - arm[0][0]) * k, cy + r * 0.98); e1 = (arm[1][0] + (arm[2][0] - arm[1][0]) * k, cy + r * 0.98)
    stroke(ink, [e0, arm[3]], width=2.6); stroke(ink, [e1, arm[2]], width=2.6)
reel(*R1, rot=20)
reel(*R2, rot=75)

# ---------- film path ----------
def film(pts, w=26):
    p = resample(pts, 4)
    d = np.gradient(p, axis=0); n = np.c_[-d[:, 1], d[:, 0]]; n /= np.linalg.norm(n, axis=1, keepdims=True)
    a, b = p + n * w / 2, p - n * w / 2
    poly = list(map(tuple, a)) + list(map(tuple, b[::-1]))
    fill(wash, poly, (70, 58, 42), 200)
    stroke(ink, a, width=1.8); stroke(ink, b, width=1.8)
    for i in range(0, len(p), 7):  # sprocket holes
        c = p[i]
        for s in (-1, 1):
            q = c + n[i] * s * w * 0.32
            fill_ellipse(ink, q[0], q[1], 2.6, 2.6, INK, 170)

def bez(p0, p1, p2, p3, n=60):
    t = np.linspace(0, 1, n)[:, None]
    return ((1 - t) ** 3) * p0 + 3 * ((1 - t) ** 2) * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3

film(bez(np.array([1252, 420]), np.array([1220, 600]), np.array([1300, 700]), np.array([1415, 772])))
film(bez(np.array([1935, 772]), np.array([1840, 700]), np.array([1760, 600]), np.array([1772, 455])))

# ---------- lamp house (rear) ----------
lx0, lx1, ly0, ly1 = 1945, 2125, 700, 1070
fill(wash, [(lx0, ly0), (lx1, ly0), (lx1, ly1), (lx0, ly1)], BODY, 255)
rect(ink, lx0, ly0, lx1, ly1, width=3)
ellipse(ink, 2035, 700, 90, 10, 180, 360, overshoot=0, width=2)
for yv in range(740, 1040, 32):
    line(ink, (1975, yv), (2105, yv + 2), width=1.6, alpha=210)
hatch(wash, [(2075, ly0), (lx1, ly0), (lx1, ly1), (2075, ly1)], angle=70, gap=8, alpha=90)

# ---------- body ----------
bx0, by0, bx1, by1 = 1370, 770, 1955, 1030
body = rounded_rect_pts(bx0, by0, bx1, by1, 26)
fill(wash, body, (36, 31, 26), 255)
stroke(ink, body, width=3.6, taper=0.02)
line(ink, (bx0 + 20, by0 + 46), (bx1 - 20, by0 + 46), width=1.4, alpha=170)
# name plate (blank) and knobs
rect(ink, 1690, 850, 1885, 912, width=1.8)
fill(wash, [(1690, 850), (1885, 850), (1885, 912), (1690, 912)], WARM, 40)
for (kx, ky, kr) in [(1480, 955, 30), (1585, 965, 19), (1650, 965, 12)]:
    fill_ellipse(wash, kx, ky, kr, kr, (58, 50, 40), 255)
    ellipse(ink, kx, ky, kr, kr, width=2.4)
    line(ink, (kx, ky), (kx + kr * 0.7, ky - kr * 0.7), width=2)
hatch(wash, [(bx0 + 10, by1 - 70), (bx1 - 10, by1 - 70), (bx1 - 10, by1 - 8), (bx0 + 10, by1 - 8)], angle=-35, gap=9, alpha=80)

# ---------- lens barrel ----------
ly_c = 893
segs = [(1300, 1370, 66), (1235, 1300, 58), (1185, 1235, 52)]
for x0, x1, hr in segs:
    fill(wash, [(x0, ly_c - hr), (x1, ly_c - hr), (x1, ly_c + hr), (x0, ly_c + hr)], (40, 35, 29), 255)
    line(ink, (x0, ly_c - hr), (x1, ly_c - hr), width=2.6); line(ink, (x0, ly_c + hr), (x1, ly_c + hr), width=2.6)
    ellipse(ink, x1, ly_c, 16, hr, 270 - 180, 270, overshoot=0, width=2.2)
    hatch(wash, [(x0, ly_c + hr * 0.35), (x1, ly_c + hr * 0.35), (x1, ly_c + hr), (x0, ly_c + hr)], angle=0, gap=6, alpha=90)
# lens face, glowing glass
fill_ellipse(wash, 1185, ly_c, 22, 52, WARM, 255)
fill_ellipse(wash, 1183, ly_c - 8, 9, 22, (255, 240, 205), 255)
ellipse(ink, 1185, ly_c, 22, 52, width=3)

# ---------- pedestal and base ----------
fill(wash, [(1610, 1030), (1720, 1030), (1735, 1300), (1595, 1300)], BODY, 255)
stroke(ink, [(1610, 1030), (1595, 1300)], width=3); stroke(ink, [(1720, 1030), (1735, 1300)], width=3)
hatch(wash, [(1680, 1030), (1720, 1030), (1735, 1300), (1690, 1300)], angle=80, gap=7, alpha=100)
base = [(1430, 1355), (1470, 1300), (1860, 1300), (1900, 1355)]
fill(wash, base + [(1430, 1355)], BODY, 255)
stroke(ink, base + [(1430, 1355)], width=3.2, taper=0.02)
hatch(wash, [(1430, 1340), (1900, 1340), (1900, 1355), (1430, 1355)], angle=0, gap=5, alpha=110)
# ground line, a few loose strokes
for x0, x1, yv in [(1250, 2120, 1362), (1330, 1640, 1376), (1780, 2060, 1374)]:
    line(ink, (x0, yv), (x1, yv + rng.uniform(-3, 3)), width=1.6, alpha=150, taper=0.4)

ink_im = ink.result(); wash_im = wash.result()
ink_im.save(f"{OUT}/projector-ink.png", optimize=True)
wash_im.save(f"{OUT}/projector-wash.png", optimize=True)

# ---------- beam (separate layer, painted last) ----------
bw = np.zeros((H, W), np.float32)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
lx, lyc = 1170.0, 893.0
t = np.clip((lx - xx) / lx, 0, 1)               # 0 at lens, 1 at left edge
half = 40 + t * 430                              # cone half-height
cy = lyc - t * 120                               # beam rises slightly to the left
dy = np.abs(yy - cy)
cone = np.clip(1 - (dy / half), 0, 1) ** 0.9 * (xx < lx)
core = np.exp(-(dy / (half * 0.35)) ** 2)
inten = (0.55 * cone + 0.45 * cone * core) * (0.35 + 0.65 * np.exp(-t * 2.2))
r = np.random.default_rng(9)
smoke = Image.fromarray((r.random((H // 24, W // 24)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(20))
smoke = np.asarray(smoke).astype(np.float32) / 255
inten *= 0.75 + 0.5 * smoke
dust = np.zeros((H, W), np.float32)
ys, xs = np.nonzero(cone > 0.15)
idx = r.choice(len(ys), 900, replace=False)
dust[ys[idx], xs[idx]] = r.uniform(0.4, 1, 900)
dust = np.asarray(Image.fromarray((dust * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1))).astype(np.float32) / 255 * 3
a = np.clip(inten * 0.55 + dust * 0.6, 0, 1)
beam = np.zeros((H, W, 4), np.uint8)
beam[..., 0], beam[..., 1], beam[..., 2] = 222, 190, 120
beam[..., 3] = (a * 255).astype(np.uint8)
Image.fromarray(beam).save(f"{OUT}/projector-beam.png", optimize=True)

# ---------- brush arrival map ----------
circ = lambda cx, cy, rr: list(arc_pts(cx, cy, rr, rr, 200, 560, 40))
strokes = [
    ([(1150, 890), (1700, 880), (2150, 905)], 190, 0.00, 0.34),
    (circ(R1[0], R1[1], 125), 150, 0.12, 0.34),
    (circ(R2[0], R2[1], 120), 145, 0.22, 0.32),
    ([(1230, 430), (1420, 760)], 90, 0.20, 0.18),
    ([(1780, 440), (1940, 760)], 90, 0.30, 0.16),
    ([(2040, 520), (2040, 1090)], 140, 0.30, 0.26),
    ([(1660, 1010), (1665, 1390)], 270, 0.44, 0.24),
    ([(1100, 120), (2350, 1460)], 720, 0.58, 0.32),
]
arrival_map(W, H, strokes).save(f"{OUT}/projector-arrival.png", optimize=True)

# preview composite on the site background
bg = Image.new("RGBA", (W, H), (11, 10, 9, 255))
bg.alpha_composite(Image.open(f"{OUT}/projector-beam.png"))
bg.alpha_composite(wash_im); bg.alpha_composite(ink_im)
bg.convert("RGB").resize((1200, 750)).save("/tmp/projector_prev.jpg")
print("ok")
