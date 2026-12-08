"""Turn generated storyboard frames and vignettes (ink on near-black) into site layers.
usage: python3 frames_from_gen.py GEN_DIR OUT_DIR
Storyboard: crop to 3:2, 1500x1000, write <name>-wash.webp (whole frame, background lifted to alpha)
and <name>-ink.webp (light thin strokes only, cream). Vignettes: 4:3, 1600x1200, background lifted.
"""
import sys, numpy as np
from PIL import Image, ImageFilter
GEN, OUT = sys.argv[1], sys.argv[2]
SITE = np.array([11, 10, 9], np.float32)

def crop_to(im, ar):
    w, h = im.size
    if w / h > ar:
        nw = round(h * ar); x = (w - nw) // 2; return im.crop((x, 0, x + nw, h))
    nh = round(w / ar); y = (h - nh) // 2; return im.crop((0, y, w, y + nh))

def trim(im, ar, pad=0.05):
    """Crop to the drawing's own extent (plus a margin), at the target aspect ratio."""
    L = np.asarray(im.convert("L")).astype(np.float32)
    h, w = L.shape
    Lbg = np.median(np.concatenate([L[:30].ravel(), L[-30:].ravel()]))
    m = np.asarray(Image.fromarray(((L > Lbg + 14) * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(9))) > 0
    ys, xs = np.nonzero(m)
    x0, x1 = np.percentile(xs, [0.3, 99.7]); y0, y1 = np.percentile(ys, [0.3, 99.7])
    cw, ch = (x1 - x0) * (1 + 2 * pad), (y1 - y0) * (1 + 2 * pad)
    if cw / ch < ar: cw = ch * ar
    else: ch = cw / ar
    cw, ch = min(cw, w), min(ch, h)
    if cw / ch > ar: cw = ch * ar
    else: ch = cw / ar
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    x = int(np.clip(cx - cw / 2, 0, w - cw)); y = int(np.clip(cy - ch / 2, 0, h - ch))
    trim.box = (x, y, int(cw), int(ch))
    return im.crop((x, y, x + int(cw), y + int(ch)))

def lift(rgb):
    L = rgb.mean(2)
    border = np.concatenate([L[:40].ravel(), L[-40:].ravel(), L[:, :40].ravel(), L[:, -40:].ravel()])
    Lbg = np.median(border)
    a = np.clip((L - (Lbg + 3)) / 22, 0, 1) ** 0.8
    # soft vignette so nothing ends in a hard edge
    h, w = L.shape
    yy, xx = np.mgrid[0:h, 0:w]
    ex = np.minimum(xx, w - 1 - xx) / (0.06 * w); ey = np.minimum(yy, h - 1 - yy) / (0.06 * h)
    a = a * np.clip(np.minimum(ex, ey), 0, 1)
    col = (rgb - SITE * (1 - a[..., None])) / np.maximum(a[..., None], 1e-3)
    return np.dstack([np.clip(col, 0, 255), a * 255]).astype(np.uint8), L, Lbg, a

def ink_layer(L, Lbg, edge_a):
    Li = Image.fromarray(np.clip(L, 0, 255).astype(np.uint8))
    hp = L - np.asarray(Li.filter(ImageFilter.GaussianBlur(2.5))).astype(np.float32)
    la = np.clip((hp - 4) / 14, 0, 1) * np.clip((L - (Lbg + 25)) / 45, 0, 1)
    la = np.asarray(Image.fromarray((la * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.5))).astype(np.float32) / 255
    la = np.clip(la * 1.4, 0, 1) * (edge_a > 0).astype(np.float32)
    h, w = L.shape
    out = np.zeros((h, w, 4), np.uint8); out[..., 0], out[..., 1], out[..., 2] = 236, 228, 212
    out[..., 3] = (la * 255).astype(np.uint8)
    return out

for name in ["story-license", "story-distribute", "story-host", "story-watch"]:
    im = trim(Image.open(f"{GEN}/{name}.png").convert("RGB"), 1.5).resize((1500, 1000), Image.LANCZOS)
    rgb = np.asarray(im).astype(np.float32)
    wash, L, Lbg, a = lift(rgb)
    Image.fromarray(wash, "RGBA").save(f"{OUT}/{name}-wash.webp", quality=84, method=6)
    Image.fromarray(ink_layer(L, Lbg, a), "RGBA").save(f"{OUT}/{name}-ink.webp", quality=90, method=6)
    print(name)

for name in ["vignette-partner", "vignette-producers", "vignette-screenings", "vignette-about"]:
    im = trim(Image.open(f"{GEN}/{name}.png").convert("RGB"), 4 / 3).resize((1600, 1200), Image.LANCZOS)
    wash, *_ = lift(np.asarray(im).astype(np.float32))
    Image.fromarray(wash, "RGBA").save(f"{OUT}/{name}.webp", quality=84, method=6)
    print(name)
