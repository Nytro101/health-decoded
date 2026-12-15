# Page backgrounds

Every main page (Journey, Caregiver, Progress, Stories, Resources, Glossary and Profile) has an
artistic margin background: original hand-drawn doodles made for Health Decoded
(`doodles.py`, no icon set), inked with a slight wobble and a faint second pen pass, set on
flat, offset colour dabs (a risograph look), beside a leafy vine running down each margin.
Flat cream, flat colours, no gradients. Each page has its own set of doodles (`THEMES` in
`doodles.py`) and its own margin budget (`MARGIN` in the generator), so nothing sits behind
the page content.

To rebuild one:

```sh
python3 scripts/backgrounds/generate-margin-backgrounds.py progress progress.svg
node scripts/backgrounds/render-svg.mjs progress          # writes progress.png at 2880×5760
python3 -c "from PIL import Image; Image.open('progress.png').convert('RGB').save('progress.webp', quality=82)"
```

`render-svg.mjs` needs Playwright (`npx playwright install chromium` if it is not installed).

Pages: `stories`, `journey`, `progress`, `caregiver`, `resources`, `glossary`, `profile`.
