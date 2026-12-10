"""Sample real colors from reference frames.

Pillow is not installed, so frames are decoded to PPM by ffmpeg and parsed
in pure Python.

Usage:
  python reference/sample_colors.py                 # print the palette report
  python reference/sample_colors.py row  FRAME Y    # scan a row (edge finding)
  python reference/sample_colors.py col  FRAME X    # scan a column
  python reference/sample_colors.py px   FRAME X Y  # one pixel
"""

from __future__ import annotations

import statistics
import subprocess
import sys
from pathlib import Path

FRAMES = Path(__file__).parent / "frames"


class Frame:
    def __init__(self, name: str):
        path = FRAMES / name if not Path(name).exists() else Path(name)
        raw = subprocess.run(
            ["ffmpeg", "-v", "error", "-i", str(path), "-f", "image2pipe",
             "-vcodec", "ppm", "-"],
            check=True, capture_output=True,
        ).stdout
        # P6\n<w> <h>\n255\n<data>
        parts = raw.split(b"\n", 3)
        self.w, self.h = map(int, parts[1].split())
        self.data = parts[3]

    def px(self, x: int, y: int) -> tuple[int, int, int]:
        i = (y * self.w + x) * 3
        return self.data[i], self.data[i + 1], self.data[i + 2]

    def region(self, x0, y0, x1, y1, keep=None, step=1):
        out = []
        for y in range(y0, y1, step):
            for x in range(x0, x1, step):
                p = self.px(x, y)
                if keep is None or keep(p):
                    out.append(p)
        return out


def hexc(p) -> str:
    return "#{:02x}{:02x}{:02x}".format(*[int(round(c)) for c in p])


def median(pixels) -> tuple[float, float, float]:
    if not pixels:
        return (0, 0, 0)
    return tuple(statistics.median(c[i] for c in pixels) for i in range(3))


def top_by(pixels, key, frac=0.2):
    """Median of the top `frac` pixels by `key` (e.g. text cores)."""
    s = sorted(pixels, key=key, reverse=True)
    return median(s[: max(1, int(len(s) * frac))])


def is_green(p):
    r, g, b = p
    return g > 60 and g > r + 30 and g > b - 10


def scan(frame: Frame, horizontal: bool, at: int, step: int = 8):
    n = frame.w if horizontal else frame.h
    for i in range(0, n, step):
        p = frame.px(i, at) if horizontal else frame.px(at, i)
        print(f"{i:5d} {hexc(p)} {'G' if is_green(p) else ''}")


def is_text_green(p):
    r, g, b = p
    return g > 150 and g > r + 60


def bbox(frame: Frame, x0, y0, x1, y1, keep=is_text_green):
    xs, ys = [], []
    for y in range(y0, y1, 2):
        for x in range(x0, x1, 2):
            if keep(frame.px(x, y)):
                xs.append(x)
                ys.append(y)
    return (min(xs), min(ys), max(xs), max(ys)) if xs else None


def grid(frame: Frame, box, cols=5, rows=3, keep=is_green):
    x0, y0, x1, y1 = box
    cw, ch = (x1 - x0) / cols, (y1 - y0) / rows
    out = []
    for r in range(rows):
        line = []
        for c in range(cols):
            px = frame.region(int(x0 + c * cw), int(y0 + r * ch),
                              int(x0 + (c + 1) * cw), int(y0 + (r + 1) * ch),
                              keep=keep, step=2)
            line.append(hexc(median(px)) if px else "   -   ")
        out.append(line)
    return out


def word(frame_name, search, label, cols=5, rows=3):
    f = Frame(frame_name)
    box = bbox(f, *search)
    print(f"  {label} [{frame_name}] bbox={box} "
          f"(x {box[0]/f.w:.1%}-{box[2]/f.w:.1%}, "
          f"y {box[1]/f.h:.1%}-{box[3]/f.h:.1%}, h={(box[3]-box[1])/f.h:.1%})")
    for line in grid(f, box, cols, rows):
        print("     " + "  ".join(line))
    return box


def edge_blue(frame: Frame, y, x0, x1):
    """Most saturated blue pixel in a horizontal window (card border core)."""
    pts = [frame.px(x, y) for x in range(x0, x1)]
    return max(pts, key=lambda p: p[2] - p[0])


def report():
    hero = Frame("f_024.jpg")       # hero fully built (t ~ 5.75s)
    cta = Frame("f_121.jpg")        # CTA fully built (t ~ 30s)

    print("== Hero headline gradient (PORTFOLIO, vertical rows) ==")
    for label, (y0, y1) in {
        "top": (42, 70), "upper-mid": (140, 170), "middle": (235, 265),
        "lower-mid": (330, 360), "bottom": (420, 448),
    }.items():
        px = hero.region(62, y0, 1215, y1, keep=is_green, step=2)
        print(f"  {label:10s} {hexc(median(px))}  (n={len(px)})")

    print("== Word boxes + 5x3 gradient grids (cells: median green) ==")
    word("f_024.jpg", (40, 0, 1240, 470), "PORTFOLIO", 9, 5)
    word("f_024.jpg", (40, 530, 400, 710), "NAME (GAUTAM)", 3, 3)
    word("f_024.jpg", (840, 470, 1240, 560), "VISUAL DESIGNER", 5, 2)
    word("f_028.jpg", (0, 200, 1280, 720), "DESIGNS (centred)", 7, 3)
    word("f_061.jpg", (0, 0, 1280, 160), "REELS EDITS", 5, 2)
    word("f_085.jpg", (0, 0, 1280, 160), "COMMERCIAL EDITING", 7, 2)
    word("f_121.jpg", (0, 0, 600, 340), "READY", 5, 3)
    word("f_121.jpg", (950, 0, 1280, 340), "TO", 2, 3)

    print("== Page background (column x=6, f_061) ==")
    reels = Frame("f_061.jpg")
    for y in (0, 120, 240, 360, 480, 600, 700, 716):
        print(f"  y={y:3d} ({y/720:.0%})  {hexc(median(reels.region(0, max(0, y-3), 12, min(720, y+3))))}")
    print("  bottom row y=714 (glow):",
          " ".join(hexc(median(reels.region(x, 710, x + 40, 718)))
                   for x in range(0, 1280, 160)))

    print("== Background disc rim (f_098, brightest of rim band) ==")
    rim = Frame("f_098.jpg")
    band = [rim.px(x, 600) for x in range(300, 316)]
    print("  rim", hexc(max(band, key=sum)), " disc interior",
          hexc(median(rim.region(600, 300, 680, 360))))

    card_border()
    cta_greens()


def card_border():
    car = Frame("f_041.jpg")
    blues = []
    for y in range(240, 470, 10):
        blues.append(edge_blue(car, y, 418, 436))   # centre card, left edge
        blues.append(edge_blue(car, y, 842, 860))   # centre card, right edge
    core = median(blues)
    glow = median([car.px(x, y) for y in range(240, 470, 10)
                   for x in (425, 426)])
    print("== Carousel card border (f_041) ==")
    print(f"  core {hexc(core)}  (n={len(blues)})   outer glow ~ {hexc(glow)}")


def cta_greens():
    cta = Frame("f_121.jpg")
    handle = cta.region(64, 548, 420, 586, keep=is_text_green)
    follow = cta.region(988, 548, 1250, 586, keep=is_text_green)
    ring = cta.region(900, 160, 946, 200, keep=is_green)
    white = cta.region(780, 150, 880, 200)
    upgrade = cta.region(64, 410, 480, 462, keep=lambda p: min(p) > 200)
    print("== CTA greens / whites (f_121) ==")
    print(f"  handle @...      {hexc(top_by(handle, lambda p: p[1] - p[0]))}  (n={len(handle)})")
    print(f"  follow for more  {hexc(top_by(follow, lambda p: p[1] - p[0]))}  (n={len(follow)})")
    print(f"  ring             {hexc(median(ring))}  (n={len(ring)})")
    print(f"  ring inner disc  {hexc(median(white))}")
    print(f"  'Upgrade' text   {hexc(top_by(upgrade, sum))}")
    hero = Frame("f_024.jpg")
    hello = hero.region(66, 478, 262, 524, keep=lambda p: min(p) > 200)
    print(f"  'Hello i'm' text {hexc(top_by(hello, sum))}")


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a:
        report()
    elif a[0] == "row":
        scan(Frame(a[1]), True, int(a[2]), int(a[3]) if len(a) > 3 else 8)
    elif a[0] == "col":
        scan(Frame(a[1]), False, int(a[2]), int(a[3]) if len(a) > 3 else 8)
    elif a[0] == "px":
        f = Frame(a[1])
        print(hexc(f.px(int(a[2]), int(a[3]))))
