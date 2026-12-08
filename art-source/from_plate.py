"""Turn a generated finished projector plate (ink on near-black) into the site's layers.

usage: python3 from_plate.py finished.png OUTDIR [lines.png]
- projector-wash.png: the finished plate with the black background lifted to alpha
- projector-ink.png : the line plate (from lines.png if given, else extracted from the plate)
- projector-arrival.png, projector-beam.png: rebuilt for this plate's geometry
"""
import sys, numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, "/home/claude/art")
from ink import arrival_map, arc_pts

src, OUT = sys.argv[1], sys.argv[2]
lines_src = sys.argv[3] if len(sys.argv) > 3 else None
W, H = 2400, 1500
S = W / 2560  # plates are generated at 2560x1600

def load(p):
    return Image.open(p).convert("RGB").resize((W, H), Image.LANCZOS)

rgb = np.asarray(load(src)).astype(np.float32)
bg = np.median(rgb[:300, :700].reshape(-1, 3), axis=0)
L = rgb.mean(2)
Lbg = bg.mean()

# wash: lift the background to alpha, un-mix colour so it looks identical over the site background
a = np.clip((L - (Lbg + 4)) / 26, 0, 1) ** 0.85
site_bg = np.array([11, 10, 9], np.float32)
col = (rgb - site_bg * (1 - a[..., None])) / np.maximum(a[..., None], 1e-3)
wash = np.dstack([np.clip(col, 0, 255), a * 255]).astype(np.uint8)
Image.fromarray(wash, "RGBA").save(f"{OUT}/projector-wash.png", optimize=True)

# ink: either the supplied line plate, or the plate's light, thin strokes (high-pass of luminance)
if lines_src:
    lr = np.asarray(load(lines_src)).astype(np.float32).mean(2)
    lb = np.median(lr[:300, :700])
    la = np.clip((lr - (lb + 10)) / 60, 0, 1)
else:
    Li = Image.fromarray(L.astype(np.uint8))
    hp = L - np.asarray(Li.filter(ImageFilter.GaussianBlur(3))).astype(np.float32)
    la = np.clip((hp - 5) / 16, 0, 1) * np.clip((L - (Lbg + 20)) / 40, 0, 1)
    la = np.asarray(Image.fromarray((la * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6))).astype(np.float32) / 255
ink = np.zeros((H, W, 4), np.uint8)
ink[..., 0], ink[..., 1], ink[..., 2] = 236, 228, 212
ink[..., 3] = (np.clip(la * 1.3, 0, 1) * 255).astype(np.uint8)
Image.fromarray(ink, "RGBA").save(f"{OUT}/projector-ink.png", optimize=True)

# brush arrival map for this geometry (coordinates measured on the 2560 plate, scaled)
p = lambda x, y: (x * S, y * S)
R1, R2 = p(1450, 315), p(1900, 360)
circ = lambda c, rr: list(arc_pts(c[0], c[1], rr, rr, 200, 560, 40))
strokes = [
    ([p(1190, 840), p(1700, 830), p(2150, 850)], 210 * S, 0.00, 0.34),
    (circ(R1, 110 * S), 150 * S, 0.12, 0.34),
    (circ(R2, 100 * S), 140 * S, 0.22, 0.32),
    ([p(1500, 380), p(1600, 700)], 100 * S, 0.20, 0.18),
    ([p(1900, 380), p(1800, 700)], 100 * S, 0.28, 0.16),
    ([p(2020, 580), p(2020, 1080)], 150 * S, 0.30, 0.26),
    ([p(1720, 1060), p(1730, 1420)], 300 * S, 0.44, 0.24),
    ([p(2160, 1000), p(2250, 1330)], 130 * S, 0.50, 0.2),
    ([p(1100, 60), p(2450, 1500)], 760 * S, 0.58, 0.32),
]
arrival_map(W, H, strokes).save(f"{OUT}/projector-arrival.png", optimize=True)

# beam from this plate's lens
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
lx, lyc = 1300 * S, 872 * S
t = np.clip((lx - xx) / lx, 0, 1)
half = 46 + t * 430
cy = lyc - t * 110
dy = np.abs(yy - cy)
cone = np.clip(1 - dy / half, 0, 1) ** 0.9 * (xx < lx)
core = np.exp(-(dy / (half * 0.35)) ** 2)
inten = (0.55 * cone + 0.45 * cone * core) * (0.35 + 0.65 * np.exp(-t * 2.2))
r = np.random.default_rng(9)
smoke = Image.fromarray((r.random((H // 24, W // 24)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(20))
inten *= 0.7 + 0.6 * np.asarray(smoke).astype(np.float32) / 255
ang = np.arctan2(yy - lyc, np.maximum(lx - xx, 1))
inten *= 0.85 + 0.15 * np.sin(ang * 90 + np.sin(ang * 23) * 3)
dust = np.zeros((H, W), np.float32)
ys, xs = np.nonzero(cone > 0.15)
idx = r.choice(len(ys), 1100, replace=False)
dust[ys[idx], xs[idx]] = r.uniform(0.4, 1, 1100)
dust = np.asarray(Image.fromarray((dust * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1))).astype(np.float32) / 255 * 3
beam = np.zeros((H, W, 4), np.uint8)
beam[..., 0], beam[..., 1], beam[..., 2] = 224, 192, 122
beam[..., 3] = (np.clip(inten * 0.62 + dust * 0.6, 0, 1) * 255).astype(np.uint8)
Image.fromarray(beam, "RGBA").save(f"{OUT}/projector-beam.png", optimize=True)

prev = Image.new("RGBA", (W, H), (11, 10, 9, 255))
for n in ("beam", "wash"):
    prev.alpha_composite(Image.open(f"{OUT}/projector-{n}.png"))
prev.convert("RGB").resize((1200, 750)).save("/tmp/plate_prev.jpg")
ip = Image.new("RGBA", (W, H), (11, 10, 9, 255)); ip.alpha_composite(Image.open(f"{OUT}/projector-ink.png"))
ip.convert("RGB").crop((1050, 50, 2350, 1450)).resize((650, 700)).save("/tmp/plate_ink.jpg")
print("ok", bg)
