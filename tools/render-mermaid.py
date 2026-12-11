#!/usr/bin/env python3
"""Render the Mermaid sources under public/assets/diagrams/<set>/*.mmd to SVG, once.

Each <name>.mmd becomes <name>.svg beside it, which the case study's `diagram`
block (js/article.js) fetches and places in the page. Nothing runs Mermaid at
run time: the page's CSP allows no CDN, and the SVG must follow the theme.

Theming: Mermaid is given sentinel colours (#010101, #020202, ...) and every
sentinel is then replaced by a CSS custom property (var(--surface), ...), so
the SVG takes the site's light/dark grounds and the day's Wada accent from the
page, with no JS. The few fixed colours Mermaid writes on its own (shadows,
the sequence diagram's greys) are mapped to tokens too, and the run fails if
any literal colour is left.

Labels are pure SVG text (htmlLabels off, no <foreignObject>), measured with
IBM Plex Mono 13px loaded, the size the page draws them at.

Requires Python Playwright with Chromium. Mermaid is loaded at tool time from a
pinned jsDelivr URL, or from a local copy given as the second argument:

    python tools/render-mermaid.py [set] [path/to/mermaid.min.js]

`set` is a folder name under public/assets/diagrams (default: every folder).
"""

import glob
import os
import re
import sys

from playwright.sync_api import sync_playwright

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
BASE = os.path.join(ROOT, "public", "assets", "diagrams")
MERMAID = "https://cdn.jsdelivr.net/npm/mermaid@11.17.2/dist/mermaid.min.js"

# sentinel -> token. Grey levels nobody would choose, so a stray match is unlikely.
SENT = {1: "--surface", 2: "--line-strong", 3: "--ink", 4: "--ink-soft",
        5: "--accent", 6: "--bg", 7: "--accent-tint", 8: "--line"}
S = {k: "#%02x%02x%02x" % (k, k, k) for k in SENT}
TV = dict(
    background=S[1], primaryColor=S[1], primaryBorderColor=S[2], primaryTextColor=S[3],
    secondaryColor=S[1], secondaryBorderColor=S[2], secondaryTextColor=S[3],
    tertiaryColor=S[1], tertiaryBorderColor=S[2], tertiaryTextColor=S[3],
    lineColor=S[4], textColor=S[3], mainBkg=S[1], nodeBorder=S[2], nodeTextColor=S[3],
    clusterBkg=S[1], clusterBorder=S[8], titleColor=S[3], edgeLabelBackground=S[1],
    actorBkg=S[1], actorBorder=S[2], actorTextColor=S[3], actorLineColor=S[8],
    signalColor=S[4], signalTextColor=S[3], labelBoxBkgColor=S[1], labelBoxBorderColor=S[2],
    labelTextColor=S[3], loopTextColor=S[3], noteBkgColor=S[7], noteBorderColor=S[5],
    noteTextColor=S[3], activationBkgColor=S[7], activationBorderColor=S[5],
    sequenceNumberColor=S[1], fontFamily="'IBM Plex Mono', monospace", fontSize="13px")

# Colours Mermaid writes itself, whatever the theme: shadows, greys, the sequence
# diagram's loop box and actor lines. Each goes to the nearest token.
FIXED = {"#000000": "--ink", "#000": "--ink", "#666": "--ink-soft", "#999": "--line-strong",
         "#eaeaea": "--line", "#f9f9f9": "--surface", "rgba(185,185,185,1)": "--line-strong",
         "rgba(0,0,0,0.2)": "--line", "rgb(0 0 0 / 0.4)": "--line",
         "white": "--surface",
         "black": "--ink", "#fefefe": "--ink-soft", "#edf2ae": "--accent-tint"}

COLOR_RE = re.compile(r"#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\([^)]*\)|hsla?\([^)]*\)"
                      r"|(?<=[:\"' ])(?:white|black)\b(?=[;\"' }])")


def tokenise(svg):
    def sub(m):
        c = m.group(0)
        low = c.lower().replace(" ", "") if c.startswith("rgba(") else c.lower()
        for k, tok in SENT.items():
            if low == S[k]:
                return "var(%s)" % tok
            nums = re.findall(r"[\d.]+", low)
            if low.startswith("rgb") and len(nums) >= 3 and all(float(n) == k for n in nums[:3]):
                # rgba(6, 6, 6, 0.5): a sentinel Mermaid faded; keep the token, drop the fade
                return "var(%s)" % tok
        if low in FIXED:
            return "var(%s)" % FIXED[low]
        return c
    out = COLOR_RE.sub(sub, svg)
    left = [c for c in COLOR_RE.findall(out)]
    return out, left


def main():
    sets = [sys.argv[1]] if len(sys.argv) > 1 else sorted(
        d for d in os.listdir(BASE) if os.path.isdir(os.path.join(BASE, d)))
    lib = sys.argv[2] if len(sys.argv) > 2 else None
    bad = 0
    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page()
        pg.set_content("<!doctype html><html><head><link rel=stylesheet "
                       "href='https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&display=swap'>"
                       "</head><body></body></html>")
        if lib:
            pg.add_script_tag(path=lib)
        else:
            pg.add_script_tag(url=MERMAID)
        pg.evaluate("""tv => document.fonts.load("400 13px 'IBM Plex Mono'").then(() =>
            mermaid.initialize({ startOnLoad: false, theme: 'base', themeVariables: tv,
              securityLevel: 'strict', htmlLabels: false, fontSize: 13,
              flowchart: { htmlLabels: false, curve: 'linear', wrappingWidth: 320 } }))""", TV)
        for s in sets:
            for f in sorted(glob.glob(os.path.join(BASE, s, "*.mmd"))):
                name = os.path.splitext(os.path.basename(f))[0]
                # Ids share the page's namespace once inlined (markers, aria-labelledby).
                rid = "dg-" + re.sub(r"[^a-z0-9-]", "-", (s + "-" + name).lower())
                src = open(f, encoding="utf-8").read()
                svg = pg.evaluate("async ([id, s]) => (await mermaid.render(id, s)).svg", [rid, src])
                svg, left = tokenise(svg)
                if "<foreignObject" in svg or "<script" in svg:
                    print("FAIL %s/%s: foreignObject or script in output" % (s, name)); bad += 1
                if left:
                    print("FAIL %s/%s: literal colours left: %s" % (s, name, sorted(set(left)))); bad += 1
                with open(os.path.join(BASE, s, name + ".svg"), "w", encoding="utf-8", newline="\n") as o:
                    o.write(svg)
                print("%s/%s.svg  %d bytes" % (s, name, len(svg.encode("utf-8"))))
        b.close()
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
