"""Tiny ink-drawing toolkit: wobbly tapered strokes, hatching, and brush arrival maps.

Everything is drawn at SS x supersampling then downsampled for anti-aliasing.
Light ink on a transparent layer (the site is dark).
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SS = 2
INK = (236, 228, 212)
rng = np.random.default_rng(3)


class Layer:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.im = Image.new("RGBA", (w * SS, h * SS), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)

    def result(self):
        return self.im.resize((self.w, self.h), Image.LANCZOS)


def _noise1d(n, scale, amp, seed):
    r = np.random.default_rng(seed)
    k = max(2, int(n / scale) + 2)
    ctrl = r.normal(0, 1, k)
    xs = np.linspace(0, k - 1, n)
    return np.interp(xs, np.arange(k), ctrl) * amp


def resample(pts, step=3.0):
    pts = np.asarray(pts, float)
    seg = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
    if seg[-1] == 0:
        return pts
    n = max(2, int(seg[-1] / step))
    t = np.linspace(0, seg[-1], n)
    return np.c_[np.interp(t, seg, pts[:, 0]), np.interp(t, seg, pts[:, 1])]


def stroke(layer, pts, width=3.0, color=INK, alpha=255, wobble=1.2, taper=0.25, seed=None):
    """Draw a hand-inked polyline: low-frequency wobble, pressure taper at both ends."""
    seed = int(rng.integers(1e9)) if seed is None else seed
    p = resample(pts) * SS
    n = len(p)
    if n < 2:
        return
    d = np.gradient(p, axis=0)
    nrm = np.c_[-d[:, 1], d[:, 0]]
    nrm /= np.maximum(np.linalg.norm(nrm, axis=1, keepdims=True), 1e-6)
    off = _noise1d(n, 40, wobble * SS, seed)
    p = p + nrm * off[:, None]
    t = np.linspace(0, 1, n)
    press = np.clip(np.minimum(t, 1 - t) / max(taper, 1e-3), 0.25, 1) ** 0.6
    press *= 1 + _noise1d(n, 25, 0.18, seed + 1)
    wv = np.maximum(width * SS * press, 0.6)
    col = color + (alpha,)
    for i in range(n - 1):
        layer.d.line([tuple(p[i]), tuple(p[i + 1])], fill=col, width=int(round(wv[i])))
        r = wv[i] / 2
        layer.d.ellipse([p[i][0] - r, p[i][1] - r, p[i][0] + r, p[i][1] + r], fill=col)


def line(layer, a, b, **kw):
    stroke(layer, [a, b], **kw)


def arc_pts(cx, cy, rx, ry, a0, a1, n=None):
    n = n or max(12, int(abs(a1 - a0) * max(rx, ry) / 4))
    a = np.radians(np.linspace(a0, a1, n))
    return np.c_[cx + rx * np.cos(a), cy + ry * np.sin(a)]


def ellipse(layer, cx, cy, rx, ry, a0=0, a1=360, overshoot=14, **kw):
    """Hand-drawn ellipse: start angle jittered, slight overshoot like a real pen."""
    s = a0 + rng.uniform(-30, 30) if (a1 - a0) >= 360 else a0
    e = s + (a1 - a0) + (overshoot if (a1 - a0) >= 360 else 0)
    stroke(layer, arc_pts(cx, cy, rx, ry, s, e), **kw)


def rect(layer, x0, y0, x1, y1, **kw):
    for a, b in [((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0))]:
        ext = rng.uniform(2, 6)
        v = np.subtract(b, a); v = v / max(np.linalg.norm(v), 1e-6)
        stroke(layer, [tuple(np.subtract(a, v * ext)), tuple(np.add(b, v * ext))], **kw)


def hatch(layer, poly, angle=45, gap=9, width=1.2, alpha=110, color=INK):
    """Parallel hatching clipped to a polygon (drawn on a bbox-sized tile for speed)."""
    xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
    x0, y0 = int(min(xs)) - 4, int(min(ys)) - 4
    x1, y1 = int(max(xs)) + 4, int(max(ys)) + 4
    tmp = Layer(x1 - x0, y1 - y0)
    m = Image.new("L", tmp.im.size, 0)
    ImageDraw.Draw(m).polygon([((x - x0) * SS, (y - y0) * SS) for x, y in poly], fill=255)
    cx, cy = (x1 - x0) / 2, (y1 - y0) / 2
    R = max(x1 - x0, y1 - y0)
    a = np.radians(angle)
    dvec = np.array([np.cos(a), np.sin(a)]); nvec = np.array([-dvec[1], dvec[0]])
    for o in np.arange(-R, R, gap):
        c = np.array([cx, cy]) + nvec * (o + rng.uniform(-1.5, 1.5))
        stroke(tmp, [tuple(c - dvec * R), tuple(c + dvec * R)], width=width, alpha=alpha, color=color, wobble=0.6, taper=0.1)
    tmp.im.putalpha(Image.fromarray(np.minimum(np.asarray(tmp.im.getchannel("A")), np.asarray(m))))
    layer.im.alpha_composite(tmp.im, (x0 * SS, y0 * SS))


def fill(layer, poly, color, alpha):
    tmp = Image.new("RGBA", layer.im.size, (0, 0, 0, 0))
    ImageDraw.Draw(tmp).polygon([(x * SS, y * SS) for x, y in poly], fill=color + (alpha,))
    layer.im.alpha_composite(tmp)


def fill_ellipse(layer, cx, cy, rx, ry, color, alpha):
    tmp = Image.new("RGBA", layer.im.size, (0, 0, 0, 0))
    ImageDraw.Draw(tmp).ellipse([(cx - rx) * SS, (cy - ry) * SS, (cx + rx) * SS, (cy + ry) * SS], fill=color + (alpha,))
    layer.im.alpha_composite(tmp)


def soften(img, r):
    return img.filter(ImageFilter.GaussianBlur(r))


def arrival_map(w, h, strokes, res=0.5, seed=5):
    """Each pixel records when the brush reaches it (0..1).

    strokes: list of (polyline_pts, half_width, start, duration). Broad overlapping passes whose
    advancing edges are broken into bristles by a noise function across the stroke width.
    """
    r = np.random.default_rng(seed)
    W, H = int(w * res), int(h * res)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32) / res
    best = np.full((H, W), 1.0, np.float32)
    for pts, hw, start, dur in strokes:
        p = resample(pts, 6)
        seglen = np.hypot(*np.diff(p, axis=0).T)
        cum = np.r_[0, np.cumsum(seglen)]
        total = cum[-1]
        dmin = np.full((H, W), np.inf, np.float32); sbest = np.zeros((H, W), np.float32); perp = np.zeros((H, W), np.float32)
        for i in range(len(p) - 1):
            a, b = p[i], p[i + 1]
            v = b - a; L2 = max(v @ v, 1e-6)
            tproj = np.clip(((xx - a[0]) * v[0] + (yy - a[1]) * v[1]) / L2, 0, 1)
            px, py = a[0] + tproj * v[0], a[1] + tproj * v[1]
            dist = np.hypot(xx - px, yy - py)
            sgn = np.sign((xx - a[0]) * v[1] - (yy - a[1]) * v[0])
            upd = dist < dmin
            dmin = np.where(upd, dist, dmin)
            sbest = np.where(upd, (cum[i] + tproj * np.sqrt(L2)) / total, sbest)
            perp = np.where(upd, dist * sgn, perp)
        # bristles: streaks along the stroke, varying across its width
        freqs = r.uniform(0.05, 0.6, 7); phases = r.uniform(0, 6.28, 7)
        bristle = sum(np.sin(perp * f + ph) for f, ph in zip(freqs, phases)) / 7
        edge = (dmin / hw)
        ragged = hw * (1 + 0.18 * bristle)
        inside = dmin < ragged
        t = start + dur * np.clip(sbest + 0.06 * bristle + 0.04 * edge ** 2, 0, 1)
        best = np.where(inside & (t < best), t, best)
    best += r.normal(0, 0.004, best.shape).astype(np.float32)
    img = Image.fromarray((np.clip(best, 0, 1) * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR)
    return img


def ghost(layer, pts, width=3.0, alpha=255, **kw):
    """Main pen line plus a faint re-stroke slightly off, like a sketch gone over twice."""
    stroke(layer, pts, width=width, alpha=alpha, **kw)
    p = np.asarray(pts, float) + rng.normal(0, 1.6, 2)
    stroke(layer, p, width=max(0.8, width * 0.45), alpha=int(alpha * 0.35), wobble=1.8)


def tone(layer, poly, c0, c1, alpha=255, vertical=True):
    """Polygon filled with a soft two-colour gradient (top-to-bottom or left-to-right)."""
    xs = [p[0] for p in poly]; ys = [p[1] for p in poly]
    x0, x1, y0, y1 = int(min(xs)) - 2, int(max(xs)) + 2, int(min(ys)) - 2, int(max(ys)) + 2
    w, h = (x1 - x0) * SS, (y1 - y0) * SS
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).polygon([((x - x0) * SS, (y - y0) * SS) for x, y in poly], fill=255)
    if vertical:
        t = np.repeat(np.linspace(0, 1, h)[:, None], w, 1)
    else:
        t = np.repeat(np.linspace(0, 1, w)[None, :], h, 0)
    c0 = np.array(c0, np.float32); c1 = np.array(c1, np.float32)
    rgb = c0 * (1 - t[..., None]) + c1 * t[..., None]
    al = np.asarray(m).astype(np.float32) * (alpha / 255.0)
    tile = Image.fromarray(np.dstack([rgb, al]).astype(np.uint8), "RGBA")
    layer.im.alpha_composite(tile, (x0 * SS, y0 * SS))


def crosshatch(layer, poly, angle=45, gap=9, width=1.1, alpha=100, passes=2):
    for k in range(passes):
        hatch(layer, poly, angle=angle + k * 62, gap=gap + k * 2, width=width, alpha=int(alpha * (1 - 0.25 * k)))
