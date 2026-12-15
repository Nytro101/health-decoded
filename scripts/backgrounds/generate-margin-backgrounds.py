"""Artistic margin backgrounds: original hand-drawn health doodles (scripts/backgrounds/doodles.py)
inked with a slight wobble, set on flat offset colour dabs (a risograph look), along leafy vines
down both margins. Flat colours only, no gradients.

Usage: python3 generate-margin-backgrounds.py <page> <out.svg>"""
import math, os, random, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from doodles import DOODLES, THEMES

page, out = sys.argv[1], sys.argv[2]

SEEDS = {"stories": 11, "journey": 5, "progress": 23, "caregiver": 31, "resources": 17,
         "glossary": 41, "profile": 29}
BG = {"stories": "#f7ebda", "journey": "#f8efe1", "progress": "#f8efe1", "caregiver": "#f7f1e7",
      "resources": "#f8f1e6", "glossary": "#f8efe1", "profile": "#f9f0e3"}
# (vine centre from the edge, vine sway, widest a doodle may reach in from the edge, doodle size)
# Everything stays inside `reach`, leaving a clear gap before the page content.
MARGIN = {"stories": (92, 26, 170, (40, 48)), "journey": (34, 12, 62, (28, 34)),
          "progress": (58, 14, 104, (32, 38)), "caregiver": (52, 14, 100, (30, 36)),
          "resources": (52, 14, 104, (30, 36)), "glossary": (34, 10, 58, (26, 32)),
          "profile": (22, 6, 44, (22, 26))}

W, H = 1440, 2880
# (line colour, flat dab colour, accent wash inside the doodle)
PALETTE = [("#6f8f78", "#e2eadf", "#c8dac8"), ("#b9785d", "#f1dccf", "#ebc3ae"),
           ("#8a7b6f", "#ece2d4", "#ddcbb6")]
PAPER = "#fffaf2"
STEM, LEAF, LEAF_ALT = "#94ab99", "#dfe8db", "#efdccf"
rng = random.Random(SEEDS[page])
names = THEMES[page]
rng.shuffle(names)

def blob(cx, cy, r):
    """A soft, irregular closed shape drawn with smooth curves."""
    n = 8
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n + rng.uniform(-.2, .2)
        rr = r * rng.uniform(.78, 1.12)
        pts.append((cx + rr * math.cos(a), cy + rr * .86 * math.sin(a)))
    d = ""
    for i in range(n):
        p0, p1 = pts[i], pts[(i + 1) % n]
        mx, my = (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2
        d += (f"M{mx:.1f} {my:.1f}" if i == 0 else "") 
    # Catmull-Rom style smoothing through midpoints.
    mids = [((pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2) for i in range(n)]
    d = f"M{mids[-1][0]:.1f} {mids[-1][1]:.1f}"
    for i in range(n):
        d += f"Q{pts[i][0]:.1f} {pts[i][1]:.1f} {mids[i][0]:.1f} {mids[i][1]:.1f}"
    return d + "Z"

def doodle(name, x, y, size, line, accent, rot):
    """One hand-drawn doodle: washes first, then the ink line, then a faint second pass of the
    line slightly offset, like a pen going over it twice."""
    tf, parts = DOODLES[name]
    fills = {"a": accent, "l": PAPER}
    wash, ink = [], []
    for d, f in parts:
        if f in fills:
            wash.append(f'<path d="{d}" fill="{fills[f]}"/>')
        dash = ' stroke-dasharray="1.4 3.2"' if f == "dash" else ""
        ink.append(f'<path d="{d}"{dash}/>')
    inner = f'<g transform="{tf}">' if tf else "<g>"
    lines = "".join(ink)
    return (f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot:.1f}) scale({size / 48:.3f}) translate(-24 -24)">'
            f'{inner}{"".join(wash)}'
            f'<g fill="none" stroke="{line}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"'
            f' filter="url(#ink)">{lines}</g>'
            f'<g fill="none" stroke="{line}" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round"'
            f' stroke-opacity=".35" transform="translate(.9 .7)" filter="url(#ink)">{lines}</g></g></g>')

def leaf(x, y, angle, length, fill):
    w = length * .42
    d = f"M0 0Q{length*.5:.1f} {-w:.1f} {length:.1f} 0Q{length*.5:.1f} {w:.1f} 0 0Z"
    rib = f"M{length*.12:.1f} 0L{length*.82:.1f} 0"
    return (f'<g transform="translate({x:.1f} {y:.1f}) rotate({angle:.1f})">'
            f'<path d="{d}" fill="{fill}" stroke="{STEM}" stroke-width="1.1" stroke-opacity=".8"/>'
            f'<path d="{rib}" stroke="{STEM}" stroke-width=".9" stroke-opacity=".7"/></g>')

def sparkle(x, y, r, colour):
    return (f'<path d="M{x:.1f} {y-r:.1f}Q{x:.1f} {y:.1f} {x+r:.1f} {y:.1f}Q{x:.1f} {y:.1f} {x:.1f} {y+r:.1f}'
            f'Q{x:.1f} {y:.1f} {x-r:.1f} {y:.1f}Q{x:.1f} {y:.1f} {x:.1f} {y-r:.1f}Z" fill="{colour}" fill-opacity=".55"/>')

defs = ('<defs><filter id="ink" x="-30%" y="-30%" width="160%" height="160%">'
        '<feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7"/>'
        '<feDisplacementMap in="SourceGraphic" scale="1.6"/></filter>'
        '<filter id="stem" filterUnits="userSpaceOnUse" x="0" y="-40" width="1440" height="2960">'
        '<feTurbulence type="fractalNoise" baseFrequency=".02" numOctaves="2" seed="3"/>'
        '<feDisplacementMap in="SourceGraphic" scale="3"/></filter></defs>')
parts = [defs, f'<rect width="{W}" height="{H}" fill="{BG[page]}"/>']
k = 0
inset, amp, reach, (smin, smax) = MARGIN[page]
for side, x0 in (("left", inset), ("right", W - inset)):
    phase = rng.uniform(0, math.tau)
    xs = lambda y: x0 + amp * math.sin(2 * math.pi * y / 1440 + phase)
    # The vine: one continuous stem with leaves alternating along it.
    d = "M" + " L".join(f"{xs(y):.1f} {y}" for y in range(-20, H + 21, 10))
    parts.append(f'<path d="{d}" fill="none" stroke="{STEM}" stroke-width="1.5" stroke-opacity=".6"'
                 f' stroke-linecap="round"/>')
    y, flip = rng.uniform(10, 50), 1
    while y < H:
        slope = math.degrees(math.atan2(1, (xs(y + 1) - xs(y - 1)) / 2))
        angle = (slope - 90) + flip * rng.uniform(35, 55) + (180 if flip < 0 else 0)
        parts.append(leaf(xs(y), y, angle, rng.uniform(16, 23), LEAF if rng.random() < .7 else LEAF_ALT))
        flip = -flip
        y += rng.uniform(40, 62)
    # Little inked vignettes sitting beside the vine.
    y = rng.uniform(90, 170)
    # Icons alternate sides of the vine: one outside, the next inside.
    turn = 1 if side == "left" else -1
    while y < H - 70:
        name = names[k % len(names)]; k += 1
        line, dab, accent = PALETTE[k % 3]
        size = rng.uniform(smin, smax)
        turn = -turn
        off = turn * rng.uniform(size * .8, size * 1.0)
        x = xs(y) + off
        low, high = (size * .7 + 6, reach - size * .7) if side == "left" else (W - reach + size * .7, W - size * .7 - 6)
        x = min(max(x, low), high)
        parts.append(f'<path d="{blob(x + rng.uniform(3, 6), y + rng.uniform(2, 5), size * .62)}" fill="{dab}"/>')
        parts.append(doodle(name, x, y, size, line, accent, rng.uniform(-12, 12)))
        for _ in range(rng.randint(1, 2)):
            sx = min(max(x + rng.uniform(-40, 40), 8), reach - 8) if side == "left" else \
                min(max(x + rng.uniform(-40, 40), W - reach + 8), W - 8)
            parts.append(sparkle(sx, y + rng.uniform(-56, 56), rng.uniform(3, 5),
                                 rng.choice(("#b9785d", "#6f8f78"))))
        y += rng.uniform(230, 290)

open(out, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
                     + "".join(parts) + "</svg>")
