#!/usr/bin/env python3
"""Turn a photo into the About portrait: a static halftone, made once.

    python tools/halftone.py path/to/photo.jpg

Writes two SVG masks of dots (committed; the photo itself is not):
  public/assets/portrait-halftone.svg       dots where the photo is dark (light theme)
  public/assets/portrait-halftone-dark.svg  dots where the photo is light (dark theme)
and puts the portrait's markup between the generated:portrait markers in
index.html. CSS (.info__portrait in css/style.css) paints the mask in --ink,
so the dots follow the theme's ink. No JS.

The photo is cropped to its centre square (so frame the face there), sampled
to a grid of CELLS x CELLS, its luminance (Rec. 709) normalised between the
5th and 95th percentile, each dot's radius = tone x 0.52 cell, faded over
the outer 10% of the square. `python tools/halftone.py --check` runs a
self-test on a synthetic gradient. Requires Pillow.
"""

import os
import re
import sys

try:
    from PIL import Image
except ImportError:
    sys.exit("Pillow is required: pip install Pillow")

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "public", "assets")
INDEX = os.path.join(ROOT, "index.html")
CELLS = 64  # 240px slot / 64 = a 3.75px cell
MARKUP = ('<div class="info__portrait" role="img" '
          'aria-label="Portrait of Akshayaa Kashyap, in halftone dots"></div>')


def tones(img, dark):
    """Return CELLS x CELLS dot sizes in 0..1, row by row."""
    img = img.convert("RGB")
    w, h = img.size
    s = min(w, h)
    img = img.crop(((w - s) // 2, (h - s) // 2, (w + s) // 2, (h + s) // 2))
    img = img.resize((CELLS, CELLS), Image.LANCZOS)
    px = img.load()
    lum = [0.2126 * r + 0.7152 * g + 0.0722 * b
           for r, g, b in (px[x, y] for y in range(CELLS) for x in range(CELLS))]
    ranked = sorted(lum)
    lo, hi = ranked[int(0.05 * len(ranked))], ranked[int(0.95 * len(ranked)) - 1]
    span = max(hi - lo, 1e-6)
    edge = CELLS * 0.1
    out = []
    for i, v in enumerate(lum):
        n = min(max((v - lo) / span, 0.0), 1.0)
        t = (n ** 0.95 if n > 0.07 else 0.0) if dark else ((1 - n) ** 0.95 if n < 0.93 else 0.0)
        x, y = i % CELLS + 0.5, i // CELLS + 0.5
        d = min(x, y, CELLS - x, CELLS - y)
        out.append(t * min(d / edge, 1.0))
    return out


def svg(ts):
    dots = []
    for i, t in enumerate(ts):
        r = t * 0.52
        if r >= 0.04:
            dots.append('<circle cx="%g" cy="%g" r="%.2f"/>' % (i % CELLS + 0.5, i // CELLS + 0.5, r))
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d">\n' % (CELLS, CELLS) +
            "\n".join(dots) + "\n</svg>\n")


def check():
    grad = Image.new("RGB", (CELLS, CELLS))
    for y in range(CELLS):
        for x in range(CELLS):
            grad.putpixel((x, y), (x * 4,) * 3)
    light, dark = tones(grad, False), tones(grad, True)
    mid = CELLS // 2 * CELLS
    assert light[mid + 10] > light[mid + 30] > light[mid + 50], "light: darker must give bigger dots"
    assert dark[mid + 10] < dark[mid + 30] < dark[mid + 50], "dark: lighter must give bigger dots"
    assert light[0] < 0.1 and dark[CELLS - 1] < 0.1, "corners must fade out"
    assert "<circle" in svg(light)
    print("halftone self-test passed")


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    if sys.argv[1] == "--check":
        return check()
    img = Image.open(sys.argv[1])
    for name, dark in (("portrait-halftone.svg", False), ("portrait-halftone-dark.svg", True)):
        with open(os.path.join(OUT, name), "w", encoding="utf-8", newline="\n") as f:
            f.write(svg(tones(img, dark)))
    with open(INDEX, encoding="utf-8") as f:
        html = f.read()
    pat = re.compile(r"(<!-- generated:portrait -->).*?(<!-- /generated:portrait -->)", re.S)
    if not pat.search(html):
        sys.exit("generated:portrait markers missing in index.html")
    with open(INDEX, "w", encoding="utf-8", newline="") as f:
        f.write(pat.sub(lambda m: m.group(1) + MARKUP + m.group(2), html, count=1))
    print("wrote public/assets/portrait-halftone.svg, portrait-halftone-dark.svg and the index.html slot")


if __name__ == "__main__":
    main()
