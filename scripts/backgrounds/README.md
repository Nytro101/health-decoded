# Page backgrounds

The Stories, Journey and Progress backgrounds are soft margin patterns built from
[Tabler Icons](https://tabler.io/icons) (MIT licence), drawn on flat cream with no gradients.

To rebuild one:

```sh
npm pack @iconify-json/tabler && tar xzf iconify-json-tabler-*.tgz
python3 scripts/backgrounds/generate-margin-backgrounds.py package/icons.json progress progress.svg
node scripts/backgrounds/render-svg.mjs progress          # writes progress.png at 2880×5760
python3 -c "from PIL import Image; Image.open('progress.png').convert('RGB').save('progress.webp', quality=80)"
```

Pages: `stories`, `journey`, `progress`.
