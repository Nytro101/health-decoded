type Point = readonly [number, number];

const round = (value: number) => Math.round(value * 10) / 10;

/**
 * A closed outline for a box of the given size whose edges are smooth, even
 * waves. Each side holds a whole number of waves, so they meet the rounded
 * corners cleanly whatever the box's size.
 */
export function wavyOutline(
  width: number,
  height: number,
  {
    amplitude = 6,
    corner = 28,
    inset = 10,
    wavelength = 90,
  }: { amplitude?: number; corner?: number; inset?: number; wavelength?: number } = {},
): string {
  const left = inset;
  const top = inset;
  const right = width - inset;
  const bottom = height - inset;
  const radius = Math.min(corner, (right - left) / 4, (bottom - top) / 4);
  if (right - left <= radius * 2 + wavelength / 2 || bottom - top <= radius * 2 + wavelength / 2) {
    return "";
  }

  const points: Point[] = [];
  const step = 6;

  // One straight side between two corners, rippling outward along `normal`.
  const side = (from: Point, to: Point, normal: Point) => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const waves = Math.max(1, Math.round(length / wavelength));
    const samples = Math.max(8, Math.ceil(length / step));
    for (let index = 0; index < samples; index += 1) {
      const t = index / samples;
      const offset = Math.sin(t * waves * Math.PI * 2) * amplitude;
      points.push([
        from[0] + (to[0] - from[0]) * t + normal[0] * offset,
        from[1] + (to[1] - from[1]) * t + normal[1] * offset,
      ]);
    }
  };

  // A quarter circle around a corner centre, from one angle to the next.
  const arc = (cx: number, cy: number, start: number) => {
    for (let index = 0; index < 6; index += 1) {
      const angle = start + (index / 6) * (Math.PI / 2);
      points.push([cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius]);
    }
  };

  side([left + radius, top], [right - radius, top], [0, -1]);
  arc(right - radius, top + radius, -Math.PI / 2);
  side([right, top + radius], [right, bottom - radius], [1, 0]);
  arc(right - radius, bottom - radius, 0);
  side([right - radius, bottom], [left + radius, bottom], [0, 1]);
  arc(left + radius, bottom - radius, Math.PI / 2);
  side([left, bottom - radius], [left, top + radius], [-1, 0]);
  arc(left + radius, top + radius, Math.PI);

  // Smooth the samples into one curve (Catmull-Rom turned into cubic Béziers).
  const at = (index: number) => points[(index + points.length) % points.length] as Point;
  let path = `M${round(at(0)[0])} ${round(at(0)[1])}`;
  for (let index = 0; index < points.length; index += 1) {
    const [x0, y0] = at(index - 1);
    const [x1, y1] = at(index);
    const [x2, y2] = at(index + 1);
    const [x3, y3] = at(index + 2);
    path += `C${round(x1 + (x2 - x0) / 6)} ${round(y1 + (y2 - y0) / 6)} ${round(
      x2 - (x3 - x1) / 6,
    )} ${round(y2 - (y3 - y1) / 6)} ${round(x2)} ${round(y2)}`;
  }
  return `${path}Z`;
}
