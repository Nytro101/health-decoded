# Page backgrounds

The Stories, Journey and Progress backgrounds are artistic margin patterns: icons from
[Tabler Icons](https://tabler.io/icons) (MIT licence), inked with a slight hand-drawn wobble and
set on flat, offset colour dabs (a risograph look), beside a leafy vine running down each
margin. Flat cream, flat colours, no gradients.

To rebuild one:

```sh
npm pack @iconify-json/tabler && tar xzf iconify-json-tabler-*.tgz
python3 scripts/backgrounds/generate-margin-backgrounds.py package/icons.json progress progress.svg
node scripts/backgrounds/render-svg.mjs progress          # writes progress.png at 2880×5760
python3 -c "from PIL import Image; Image.open('progress.png').convert('RGB').save('progress.webp', quality=80)"
```

Pages: `stories`, `journey`, `progress`.
