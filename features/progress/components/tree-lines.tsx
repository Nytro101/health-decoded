"use client";

import { useEffect, useRef, useState } from "react";

/*
 * The learning record's coiled trunks and branch arrows, built from two
 * open-source icons:
 *  - the coil repeats Tabler Icons' "curly-loop" (MIT, github.com/tabler/tabler-icons),
 *    stood on end so its loops sit on the right of the line;
 *  - the arrow is Lucide's "corner-down-right" (ISC, lucide.dev) with a longer run.
 */

/** Tabler "curly-loop": a line with two loops; it starts and ends at the same height. */
const CURLY_LOOP =
  "M21 8c-4 0-7 2-7 5a3 3 0 0 0 6 0c0-3-2.5-5-8-5s-8 2-8 5a3 3 0 0 0 6 0c0-3-3-5-7-5";
/** How much larger than the 24px icon the loops are drawn. */
const LOOP_SCALE = 1.6;
/** One curly-loop spans 18 icon units along the line. */
const LOOP_LENGTH = 18 * LOOP_SCALE;
/** Where the straight part of the coil runs across its column. */
const LINE_X = 3;
/** The column is wide enough for the loops on the right of the line. */
const COIL_WIDTH = Math.ceil(LINE_X + 8 * LOOP_SCALE + 2);

const SAGE = "#6f947a";
const INK = "#3f352f";

type Piece = { kind: "loop"; y: number } | { from: number; kind: "line"; to: number };

/** Lay loops down the trunk, keeping a straight stretch wherever an arrow joins. */
function coilPieces(height: number, branches: number[]): Piece[] {
  const pieces: Piece[] = [];
  const clear = (top: number, bottom: number) =>
    branches.every((branch) => bottom < branch - 6 || top > branch + 14);
  let y = 0;
  while (y < height) {
    if (y + LOOP_LENGTH <= height && clear(y, y + LOOP_LENGTH)) {
      pieces.push({ kind: "loop", y });
      y += LOOP_LENGTH;
    } else {
      const to = Math.min(height, y + 4);
      const last = pieces.at(-1);
      if (last?.kind === "line") last.to = to;
      else pieces.push({ from: y, kind: "line", to });
      y = to;
    }
  }
  return pieces;
}

/**
 * The coil for one trunk. It finds the arrows of its `group` inside its parent,
 * ends where the last one turns off, and runs straight where each one joins.
 */
export function TreeCoil({ className, group }: { className?: string | undefined; group: string }) {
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
          stroke={SAGE}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.6"
          viewBox={`0 0 ${COIL_WIDTH} ${layout.height}`}
          width={COIL_WIDTH}
        >
          {coilPieces(layout.height, layout.branches).map((piece) =>
            piece.kind === "loop" ? (
              <path
                d={CURLY_LOOP}
                key={`loop-${piece.y}`}
                // Stand the icon on end (line down at LINE_X, loops to the right) and scale it.
                transform={`matrix(0 ${-LOOP_SCALE} ${LOOP_SCALE} 0 ${LINE_X - 8 * LOOP_SCALE} ${piece.y + 21 * LOOP_SCALE})`}
                vectorEffect="non-scaling-stroke"
              />
            ) : (
              <path d={`M${LINE_X} ${piece.from}V${piece.to}`} key={`line-${piece.from}`} />
            ),
          )}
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
