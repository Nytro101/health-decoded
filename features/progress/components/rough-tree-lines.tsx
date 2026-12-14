"use client";

import rough from "roughjs";
import { useEffect, useMemo, useRef, useState } from "react";

/*
 * The learning record's coiled trunks and branch arrows, drawn with Rough.js
 * (MIT) so they read as gently hand-drawn. A fixed seed keeps every render the
 * same, and the paths are decorative only.
 */

const generator = rough.generator();

const SAGE = "#6f947a";
const INK = "#3f352f";

function toPathData(drawable: ReturnType<typeof generator.path>) {
  return generator.toPaths(drawable).map((path) => path.d);
}

/**
 * A line straight down the column with a small round loop on its right every
 * `step` px, curling over at the top, like a coil drawn in the margin. It runs
 * straight past each branch so the arrows join a clean stretch of line.
 */
function coilPath(height: number, branches: number[], step = 17) {
  const x = 6;
  const f = (value: number) => value.toFixed(1);
  const clear = (top: number, bottom: number) =>
    branches.every((branch) => bottom < branch - 3 || top > branch + 12);
  let d = `M14 1C9 0 5 3 ${x} 10`;
  let y = 10;
  while (y + step < height - 4) {
    const c = y + step * 0.7;
    if (clear(c - 10, c + 3)) {
      d += ` L${x} ${f(c + 1)}`;
      d += ` C${x + 2} ${f(c + 2.5)} ${x + 10} ${f(c + 2)} ${x + 10} ${f(c - 4)}`;
      d += ` C${x + 10} ${f(c - 10)} ${x + 1.5} ${f(c - 10)} ${x + 1.5} ${f(c - 4)}`;
      d += ` C${x + 1.5} ${f(c + 1)} ${x} ${f(c + 3)} ${x} ${f(y + step)}`;
    } else {
      d += ` L${x} ${f(y + step)}`;
    }
    y += step;
  }
  return `${d} L${x} ${height}`;
}

/**
 * The coil for one trunk. It finds the arrows of its `group` inside its parent,
 * ends where the last one leaves, and keeps straight where each one joins.
 */
export function RoughCoil({ className, group }: { className?: string | undefined; group: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [layout, setLayout] = useState<{ branches: number[]; height: number } | null>(null);

  useEffect(() => {
    const element = ref.current;
    const parent = element?.parentElement;
    if (!element || !parent) return;
    const measure = () => {
      const top = element.getBoundingClientRect().top;
      const branches = Array.from(parent.querySelectorAll<SVGElement>(`[data-branch="${group}"]`))
        .filter((branch) => branch.getClientRects().length > 0)
        .map((branch) => Math.round(branch.getBoundingClientRect().top - top));
      const last = branches.at(-1);
      if (last === undefined || last <= 20) return setLayout(null);
      setLayout((current) =>
        current && current.height === last + 1 && current.branches.join() === branches.join()
          ? current
          : { branches, height: last + 1 },
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(parent);
    parent.addEventListener("transitionend", measure);
    return () => {
      observer.disconnect();
      parent.removeEventListener("transitionend", measure);
    };
  }, [group]);

  const paths = useMemo(
    () =>
      layout
        ? toPathData(
            generator.path(coilPath(layout.height, layout.branches), {
              bowing: 0.3,
              disableMultiStroke: true,
              roughness: 0.35,
              seed: 7,
              stroke: SAGE,
              strokeWidth: 1.4,
            }),
          )
        : [],
    [layout],
  );

  return (
    <span aria-hidden="true" className={className} ref={ref}>
      {layout ? (
        <svg height={layout.height} viewBox={`0 0 18 ${layout.height}`} width="18">
          {paths.map((d, index) => (
            <path
              d={d}
              fill="none"
              key={index}
              stroke={SAGE}
              strokeLinecap="round"
              strokeOpacity="0.85"
              strokeWidth="1.4"
            />
          ))}
        </svg>
      ) : null}
    </span>
  );
}

const arrowPaths = [
  ...toPathData(
    generator.path("M1 1C2 7 5 9 11 9C20 9 30 8.7 41 8.5", {
      bowing: 0.3,
      disableMultiStroke: true,
      roughness: 0.35,
      seed: 3,
      stroke: INK,
      strokeWidth: 1.6,
    }),
  ),
  ...toPathData(
    generator.path("M32 1.5L42 8.5L32 15.5", {
      disableMultiStroke: true,
      roughness: 0.3,
      seed: 5,
      stroke: INK,
      strokeWidth: 1.6,
    }),
  ),
];

/** A curved branch arrow from the trunk to a phase or lesson. */
export function RoughArrow({
  className,
  group,
}: {
  className?: string | undefined;
  group: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      data-branch={group}
      fill="none"
      viewBox="0 0 44 17"
    >
      {arrowPaths.map((d, index) => (
        <path
          d={d}
          key={index}
          stroke={INK}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity="0.85"
          strokeWidth="1.6"
        />
      ))}
    </svg>
  );
}
