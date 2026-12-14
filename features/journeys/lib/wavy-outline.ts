/** A small seeded random generator so the hand-drawn edge stays the same between renders. */
function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Point = readonly [number, number];

/**
 * A closed, hand-drawn looking outline for a box of the given size: each side
 * wobbles in and out every 50–90px, like the pen border around a sketched page.
 */
export function wavyOutline(
  width: number,
  height: number,
  {
    amplitude = 7,
    inset = 10,
    seed = 1,
  }: { amplitude?: number; inset?: number; seed?: number } = {},
): string {
  if (width <= inset * 2 || height <= inset * 2) return "";
  const random = seededRandom(seed);
  const left = inset;
  const top = inset;
  const right = width - inset;
  const bottom = height - inset;
  const points: Point[] = [];

  const side = (from: Point, to: Point, normal: Point) => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const steps = Math.max(2, Math.round(length / (50 + random() * 40)));
    for (let index = 0; index < steps; index += 1) {
      const t = index / steps;
      const wobble = index === 0 ? 0 : (random() * 2 - 1) * amplitude;
      points.push([
        from[0] + (to[0] - from[0]) * t + normal[0] * wobble,
        from[1] + (to[1] - from[1]) * t + normal[1] * wobble,
      ]);
    }
  };

  side([left, top], [right, top], [0, 1]);
  side([right, top], [right, bottom], [1, 0]);
  side([right, bottom], [left, bottom], [0, 1]);
  side([left, bottom], [left, top], [1, 0]);

  // Smooth the points into one curve (Catmull-Rom turned into cubic Béziers).
  const at = (index: number) => points[(index + points.length) % points.length] as Point;
  const round = (value: number) => Math.round(value * 10) / 10;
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
