"""Four storyboard frames in the same ink language: license, distribute, host, watch."""
import sys, numpy as np
from PIL import Image
from ink import *

OUT = sys.argv[1]
W, H = 1200, 800
GOLD = (201, 169, 97)
BODY = (30, 26, 22)

def panel():
    return Layer(W, H), Layer(W, H)

def frame(ink):
    rect(ink, 40, 40, W - 40, H - 40, width=2.2, alpha=170)

def ground(ink, y, x0=80, x1=1120):
    line(ink, (x0, y), (x1, y + rng.uniform(-4, 4)), width=1.6, alpha=150, taper=0.3)

def palm(ink, bx, by, h, lean=0):
    tx, ty = bx + lean, by - h
    stroke(ink, [(bx, by), (bx + lean * 0.4, by - h * 0.5), (tx, ty)], width=2.2)
    for k in range(9):
        ang = np.pi * k / 8 + rng.normal(0, 0.1); L = rng.uniform(45, 70)
        ex, ey = tx + np.cos(ang) * L, ty + abs(np.sin(ang)) * L * 0.25 + 30
        stroke(ink, [(tx, ty), ((tx + ex) / 2, min(ty, ey) - 14), (ex, ey)], width=1.6)

def save(name, ink, wash):
    wash.result().save(f"{OUT}/{name}-wash.png", optimize=True)
    ink.result().save(f"{OUT}/{name}-ink.png", optimize=True)
    bg = Image.new("RGBA", (W, H), (18, 16, 14, 255)); bg.alpha_composite(wash.result()); bg.alpha_composite(ink.result())
    bg.convert("RGB").resize((600, 400)).save(f"/tmp/sb_{name}.jpg")

# 1. Producers license: clapperboard and a reel
ink, wash = panel(); frame(ink)
cb = [(330, 400), (720, 400), (720, 640), (330, 640)]
fill(wash, cb + [cb[0]], BODY, 255); stroke(ink, cb + [cb[0]], width=3, taper=0.02)
for yv in (470, 540):
    line(ink, (350, yv), (700, yv), width=1.4, alpha=160)
line(ink, (520, 470), (520, 620), width=1.4, alpha=160)
# hinged clapper top, open at an angle
ang = np.radians(-16); hx, hy = 330, 400
def rot(p): x, y = p[0] - hx, p[1] - hy; return (hx + x * np.cos(ang) - y * np.sin(ang), hy + x * np.sin(ang) + y * np.cos(ang))
top = [rot(p) for p in [(330, 345), (720, 345), (720, 395), (330, 395)]]
fill(wash, top + [top[0]], BODY, 255)
for i in range(6):
    x0 = 340 + i * 66
    stripe = [rot(p) for p in [(x0, 350), (x0 + 34, 350), (x0 + 58, 390), (x0 + 24, 390)]]
    fill(ink, stripe + [stripe[0]], INK, 210)
stroke(ink, top + [top[0]], width=2.8, taper=0.02)
bar = [(330, 400), (720, 400), (720, 412), (330, 412)]
for i in range(6):
    x0 = 340 + i * 66
    fill(ink, [(x0 + 24, 401), (x0 + 58, 401), (x0 + 50, 411), (x0 + 16, 411)], INK, 200)
hatch(wash, [(560, 560), (720, 560), (720, 640), (560, 640)], angle=-35, gap=8, alpha=80)
# reel
cx, cy, r = 880, 470, 150
fill_ellipse(wash, cx, cy, r, r, BODY, 220); fill_ellipse(wash, cx, cy, r * 0.7, r * 0.7, (52, 44, 34), 230)
ellipse(ink, cx, cy, r, r, width=3); ellipse(ink, cx, cy, r - 10, r - 10, width=1.4, alpha=180)
for i in range(5):
    a = np.radians(18 + i * 72); hx2, hy2 = cx + r * 0.55 * np.cos(a), cy + r * 0.55 * np.sin(a)
    fill_ellipse(wash, hx2, hy2, r * 0.2, r * 0.2, (18, 16, 14), 255); ellipse(ink, hx2, hy2, r * 0.2, r * 0.2, width=2)
ellipse(ink, cx, cy, 16, 16, width=2.4)
# film tail from the reel to the ground
stroke(ink, [(cx - 20, cy + r), (800, 660), (640, 690), (430, 680)], width=1.8)
stroke(ink, [(cx + 6, cy + r), (826, 672), (650, 712), (430, 702)], width=1.8)
ground(ink, 650, 160, 1080)
save("story-license", ink, wash)

# 2. GGF distributes: stacked film cans, a road to the villages
ink, wash = panel(); frame(ink)
for i, (cx, cy) in enumerate([(330, 610), (330, 548), (350, 486)]):
    rx, ry, hgt = 150, 34, 46
    fill(wash, [(cx - rx, cy), (cx + rx, cy), (cx + rx, cy + hgt), (cx - rx, cy + hgt)], BODY, 255)
    fill_ellipse(wash, cx, cy + hgt, rx, ry, BODY, 255)
    fill_ellipse(wash, cx, cy, rx, ry, (52, 44, 34), 255)
    ellipse(ink, cx, cy, rx, ry, width=2.4)
    ellipse(ink, cx, cy + hgt, rx, ry, 0, 180, overshoot=0, width=2.4)
    line(ink, (cx - rx, cy), (cx - rx, cy + hgt), width=2.4); line(ink, (cx + rx, cy), (cx + rx, cy + hgt), width=2.4)
    ellipse(ink, cx, cy, rx * 0.25, ry * 0.25, width=1.4, alpha=180)
    hatch(wash, [(cx + rx * 0.4, cy), (cx + rx, cy), (cx + rx, cy + hgt + ry * 0.6), (cx + rx * 0.4, cy + hgt + ry)], angle=80, gap=7, alpha=90)
# road
hy = 330
stroke(ink, [(560, 720), (700, 560), (820, 440), (900, hy)], width=2.2)
stroke(ink, [(900, 720), (930, 560), (925, 440), (912, hy)], width=2.2)
for t in np.linspace(0.05, 0.9, 9):
    x = 730 + (906 - 730) * t ** 0.8; y = 720 - (720 - hy) * t
    line(ink, (x, y), (x + 4, y - 18 * (1 - t) - 4), width=2.4 * (1 - t) + 0.8)
ground(ink, hy, 520, 1120)
for bx, h in [(980, 120), (1030, 160), (1080, 110), (620, 90)]:
    palm(ink, bx, hy, h, rng.uniform(-10, 10))
hatch(wash, [(560, 720), (900, hy), (912, hy), (900, 720)], angle=10, gap=10, alpha=40)
save("story-distribute", ink, wash)

# 3. Partners host: the hall, doors open, bunting
ink, wash = panel(); frame(ink)
x0, x1, yr, ye, yb = 300, 900, 250, 360, 640
hall = [(x0 - 40, ye), (600, yr), (x1 + 40, ye), (x1, ye), (x1, yb), (x0, yb), (x0, ye)]
fill(wash, hall + [hall[0]], BODY, 255)
stroke(ink, [(x0 - 40, ye), (600, yr), (x1 + 40, ye)], width=3)
line(ink, (x0 - 40, ye), (x1 + 40, ye), width=2)
stroke(ink, [(x0, ye), (x0, yb), (x1, yb), (x1, ye)], width=3, taper=0.02)
fill(wash, [(545, 470), (655, 470), (655, yb), (545, yb)], GOLD, 255)
fill(wash, [(560, 480), (640, 480), (640, yb), (560, yb)], (240, 214, 160), 255)
rect(ink, 545, 470, 655, yb, width=2.6)
for wx in (360, 430, 730, 800):
    fill(wash, [(wx, 460), (wx + 46, 460), (wx + 46, 510), (wx, 510)], GOLD, 150); rect(ink, wx, 460, wx + 46, 510, width=2)
for k in range(9):
    line(ink, (x0 + 10, ye + 30 + k * 10), (x0 + 10, ye + 30 + k * 10), width=1)
hatch(wash, [(x0 - 40, ye), (600, yr), (600, ye)], angle=-30, gap=9, alpha=70)
# light spilling out of the door
fill(wash, [(545, yb), (655, yb), (780, 740), (420, 740)], GOLD, 60)
# bunting
pts = np.array([(100, 220), (300, 290), (600, 310), (900, 290), (1100, 220)])
stroke(ink, [tuple(p) for p in resample(pts, 20)], width=1.4)
string = resample(pts, 50)
for i in range(1, len(string) - 1, 1):
    px, py = string[i]
    tri = [(px - 14, py), (px + 14, py), (px, py + 30)]
    fill(wash, tri + [tri[0]], GOLD if i % 2 else (120, 100, 70), 200); stroke(ink, tri + [tri[0]], width=1.2, alpha=200)
ground(ink, yb, 120, 1080)
palm(ink, 180, yb, 230, -8); palm(ink, 1030, yb, 200, 10)
save("story-host", ink, wash)

# 4. Villages watch: a screen on bamboo poles, the audience from behind
ink, wash = panel(); frame(ink)
sx0, sy0, sx1, sy1 = 300, 140, 900, 470
fill(wash, [(sx0, sy0), (sx1, sy0), (sx1, sy1), (sx0, sy1)], (196, 170, 120), 255)
fill(wash, [(sx0, sy0 + 210), (sx1, sy0 + 190), (sx1, sy1), (sx0, sy1)], (160, 136, 92), 255)
rect(ink, sx0, sy0, sx1, sy1, width=2.6)
stroke(ink, [(sx0 - 18, 110), (sx0 - 22, 560)], width=3); stroke(ink, [(sx1 + 18, 110), (sx1 + 22, 560)], width=3)
for (x, y) in [(sx0, sy0), (sx1, sy0)]:
    line(ink, (x, y), (x + (-18 if x == sx0 else 18), y - 12), width=1.4)
ground(ink, 560, 80, 1120)
for row, (yb, s, n) in enumerate([(600, 0.7, 13), (665, 0.95, 10), (745, 1.25, 8)]):
    step = 1040 / n
    for i in range(n):
        hx = 80 + step * (i + 0.5) + rng.uniform(-10, 10)
        hr = 22 * s * rng.uniform(0.9, 1.1)
        fill_ellipse(wash, hx, yb - hr * 1.2, hr, hr * 1.15, (16, 14, 12), 255)
        fill(wash, [(hx - hr * 2.4, yb + 20), (hx - hr * 1.6, yb - hr * 0.2), (hx + hr * 1.6, yb - hr * 0.2), (hx + hr * 2.4, yb + 20)], (16, 14, 12), 255)
        stroke(ink, arc_pts(hx, yb - hr * 1.2, hr, hr * 1.15, 190, 350, 16), width=1.8 * s)
        stroke(ink, [(hx - hr * 2.3, yb + 10), (hx - hr * 1.5, yb - hr * 0.15), (hx - hr * 0.6, yb - hr * 0.1)], width=1.4 * s, alpha=200)
        stroke(ink, [(hx + hr * 0.6, yb - hr * 0.1), (hx + hr * 1.5, yb - hr * 0.15), (hx + hr * 2.3, yb + 10)], width=1.4 * s, alpha=200)
save("story-watch", ink, wash)
print("ok")
