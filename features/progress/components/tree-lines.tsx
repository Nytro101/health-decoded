"use client";

import { useEffect, useRef, useState } from "react";

/*
 * The learning record's trunks and branch arrows:
 *  - each trunk is a straight line that ends where its last arrow turns off;
 *  - the arrow is Lucide's "corner-down-right" (ISC, lucide.dev) with a longer run.
 */

/** Where the trunk runs across its column. */
const LINE_X = 3;
const TRUNK_WIDTH = 18;

/** Trunks and arrows share one dusty-blue line. */
const LINE_COLOUR = "#5e7896";
const LINE_WIDTH = "2.4";

/**
 * One straight trunk. It finds the arrows of its `group` inside its parent and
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
          stroke={LINE_COLOUR}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={LINE_WIDTH}
          viewBox={`0 0 ${TRUNK_WIDTH} ${layout.height}`}
          width={TRUNK_WIDTH}
        >
          <path d={`M${LINE_X} 0V${layout.height}`} />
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
      stroke={LINE_COLOUR}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={LINE_WIDTH}
    >
      {/* Drawn in pixels so the stem always meets the trunk; the run stretches to the arrow's width. */}
      <path d="M3 0v8a5 5 0 0 0 5 5" />
      <line x1="8" x2="100%" y1="13" y2="13" />
      <svg overflow="visible" x="100%" y="13">
        <path d="m-6-6 6 6-6 6" />
      </svg>
    </svg>
  );
}
