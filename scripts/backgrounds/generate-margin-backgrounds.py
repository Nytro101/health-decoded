"""Soft margin backgrounds built from Tabler Icons (MIT, tabler.io/icons).
Flat cream, no gradients; icons sit along dotted paths in the side margins."""
import json, math, random, sys, re

ICONS = json.load(open(sys.argv[1]))['icons']
page, out = sys.argv[2], sys.argv[3]

THEMES = {
    "stories": ["book-2", "message-circle", "quote", "feather", "bulb", "heart", "coffee",
                "users", "pencil", "bookmark", "notebook", "leaf", "moon", "sparkles"],
    "journey": ["map-2", "compass", "mountain", "flag", "route", "tent", "sun", "plant-2",
                "calendar-event", "map-pin", "walk", "cloud", "leaf", "bike"],
    "progress": ["trophy", "medal", "target", "chart-line", "circle-check", "star", "award",
                 "stairs-up", "rocket", "seedling", "trending-up", "flag", "puzzle", "confetti"],
}
SEEDS = {"stories": 11, "journey": 5, "progress": 23}
BG = {"stories": "#f7ebda", "journey": "#f8efe1", "progress": "#f8efe1"}

W, H = 1440, 2880
SAGE, CLAY, INK = "#7f9c88", "#c98f72", "#9a8b7e"
rng = random.Random(SEEDS[page])
names = THEMES[page]

def icon(name, x, y, size, colour, rot, opacity):
    body = ICONS[name]['body'].replace('stroke-width="2"', 'stroke-width="1.5"')
    s = size / 24
    return (f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot:.1f}) scale({s:.3f}) translate(-12 -12)"'
            f' color="{colour}" opacity="{opacity}">{body}</g>')

def path_points(x0, amp, phase):
    # One full sine period per 1440px, so the tile repeats seamlessly top to bottom.
    return [(x0 + amp * math.sin(2 * math.pi * y / 1440 + phase), y) for y in range(0, H + 1, 12)]

parts = [f'<rect width="{W}" height="{H}" fill="{BG[page]}"/>']
k = 0
for side, x0 in (("left", 110), ("right", W - 110)):
    phase = rng.uniform(0, math.tau)
    pts = path_points(x0, 40, phase)
    d = "M" + " L".join(f"{x:.1f} {y}" for x, y in pts)
    parts.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-opacity=".38" stroke-width="1.5"'
                 f' stroke-dasharray="1.5 7" stroke-linecap="round"/>')
    y = rng.uniform(60, 160)
    while y < H - 60:
        x = x0 + 40 * math.sin(2 * math.pi * y / 1440 + phase)
        name = names[k % len(names)]; k += 1
        colour = (SAGE, CLAY, INK)[k % 3]
        off = rng.choice((-1, 1)) * rng.uniform(26, 44)
        parts.append(icon(name, x + off, y, rng.uniform(34, 44), colour, rng.uniform(-12, 12), .78))
        # A few small sparkles and dots around each icon.
        for _ in range(rng.randint(2, 3)):
            sx, sy = x + rng.uniform(-60, 60), y + rng.uniform(-70, 70)
            c = rng.choice((SAGE, CLAY))
            if rng.random() < .5:
                parts.append(f'<path d="M{sx-4:.1f} {sy:.1f}h8M{sx:.1f} {sy-4:.1f}v8" stroke="{c}"'
                             f' stroke-opacity=".6" stroke-width="1.3" stroke-linecap="round"/>')
            else:
                parts.append(f'<circle cx="{sx:.1f}" cy="{sy:.1f}" r="1.8" fill="{c}" fill-opacity=".5"/>')
        y += rng.uniform(205, 265)

open(out, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">'
                     + "".join(parts) + "</svg>")
