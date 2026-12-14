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

/** One loose loop every `loop` px down a column 16px wide. */
function coilPath(height: number, loop = 30) {
  const loops = Math.max(1, Math.floor(height / loop));
  const step = height / loops;
  let d = "M8 0";
  for (let index = 0; index < loops; index += 1) {
    const top = index * step;
    const at = (fraction: number) => (top + step * fraction).toFixed(1);
    d += ` C14 ${at(0.12)} 14.5 ${at(0.52)} 8 ${at(0.52)}`;
    d += ` C4 ${at(0.52)} 4 ${at(0.36)} 8 ${at(0.38)}`;
    d += ` C12 ${at(0.4)} 11 ${at(0.78)} 8 ${at(1)}`;
  }
  return d;
}

export function RoughCoil({ className }: { className?: string | undefined }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => setHeight(Math.round(element.offsetHeight));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const paths = useMemo(
    () =>
      height > 0
        ? toPathData(
            generator.path(coilPath(height), {
              bowing: 0.6,
              disableMultiStroke: true,
              roughness: 0.55,
              seed: 7,
              stroke: SAGE,
              strokeWidth: 1.4,
            }),
          )
        : [],
    [height],
  );

  return (
    <span aria-hidden="true" className={className} ref={ref}>
      {height > 0 ? (
        <svg height={height} viewBox={`0 0 16 ${height}`} width="16">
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
    generator.path("M2 3 C10 13 26 14 40 8", {
      bowing: 0.8,
      disableMultiStroke: true,
      roughness: 0.6,
      seed: 3,
      stroke: INK,
      strokeWidth: 1.6,
    }),
  ),
  ...toPathData(
    generator.path("M33 3.5 L41 8 L34 13", {
      disableMultiStroke: true,
      roughness: 0.4,
      seed: 5,
      stroke: INK,
      strokeWidth: 1.6,
    }),
  ),
];

/** A curved branch arrow from the trunk to a phase or lesson. */
export function RoughArrow({ className }: { className?: string | undefined }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 44 16">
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
