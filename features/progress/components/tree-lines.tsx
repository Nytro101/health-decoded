"use client";

import { useEffect, useRef, useState } from "react";

/*
 * The learning record's trunks and branch arrows:
 *  - each trunk is a gentle wavy line that ends where its last arrow turns off;
 *  - the arrow is Lucide's "corner-down-right" (ISC, lucide.dev) with a longer run.
 */

/** Where the trunk runs across its column. */
const LINE_X = 3;
/** How far the wave swings either side of the line. */
const WAVE_AMPLITUDE = 2.5;
/** Length of one half-wave down the trunk. */
const HALF_WAVE = 18;
const TRUNK_WIDTH = 18;

const SAGE = "#6f947a";
const INK = "#3f352f";

/** A smooth wave straight down from the top to `height`. */
function wavePath(height: number): string {
  const halves = Math.floor(height / HALF_WAVE);
  if (halves === 0) return `M${LINE_X} 0V${height}`;
  let d = `M${LINE_X} 0q${WAVE_AMPLITUDE * 2} ${HALF_WAVE / 2} 0 ${HALF_WAVE}`;
  for (let i = 1; i < halves; i++) d += `t0 ${HALF_WAVE}`;
  const rest = height - halves * HALF_WAVE;
  return rest > 0 ? `${d}v${rest}` : d;
}

/**
 * One wavy trunk. It finds the arrows of its `group` inside its parent and
 * ends where the last one turns off.
 */
export function TreeTrunk({ className, group }: { className?: string | undefined; group: string }) {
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
      if (last === undefined || last <= 0) return setLayout(null);
      setLayout((current) =>
        current && current.height === last + 2 && current.branches.join() === branches.join()
          ? current
          : { branches, height: last + 2 },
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

  return (
    <span aria-hidden="true" className={className} ref={ref}>
      {layout ? (
        <svg
          fill="none"
          height={layout.height}
          overflow="visible"
          stroke={SAGE}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
          viewBox={`0 0 ${TRUNK_WIDTH} ${layout.height}`}
          width={TRUNK_WIDTH}
        >
          <path d={wavePath(layout.height)} />
        </svg>
      ) : null}
    </span>
  );
}

/**
 * A branch arrow: Lucide "corner-down-right" with a longer horizontal run. It
 * drops from the trunk, bends, and points at its phase or lesson.
 */
export function TreeArrow({ className, group }: { className?: string | undefined; group: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      data-branch={group}
      fill="none"
      stroke={INK}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeOpacity="0.85"
      strokeWidth="1.8"
      viewBox="0 0 44 26"
    >
      <path d="M3 0v8a5 5 0 0 0 5 5h33" />
      <path d="m35 7 6 6-6 6" />
    </svg>
  );
}
