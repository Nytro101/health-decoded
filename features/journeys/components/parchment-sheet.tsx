"use client";

import { type ReactNode, useEffect, useId, useMemo, useRef, useState } from "react";

import styles from "@/features/journeys/components/journey-page.module.css";
import { wavyOutline } from "@/features/journeys/lib/wavy-outline";

/**
 * A sheet of translucent parchment with a pen-drawn, wavy edge. The outline is
 * drawn to the sheet's real size, so the wobble keeps the same scale however
 * long the page grows. Until it is measured, a plain translucent sheet shows.
 */
export function ParchmentSheet({ children }: { children: ReactNode }) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ height: number; width: number } | null>(null);
  const id = useId().replace(/:/g, "");

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    const measure = () => {
      const width = Math.round(sheet.offsetWidth);
      const height = Math.round(sheet.offsetHeight);
      setSize((current) =>
        current && current.width === width && current.height === height
          ? current
          : { height, width },
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(sheet);
    return () => observer.disconnect();
  }, []);

  const outlines = useMemo(() => {
    if (!size) return null;
    const narrow = size.width < 640;
    const amplitude = narrow ? 5 : 10;
    const inset = narrow ? 7 : 14;
    return {
      edge: wavyOutline(size.width, size.height, { amplitude, inset, seed: 11 }),
      echo: wavyOutline(size.width, size.height, { amplitude, inset: inset + 2, seed: 29 }),
    };
  }, [size]);

  return (
    <div className={styles.parchment} data-drawn={outlines ? "true" : undefined} ref={sheetRef}>
      {size && outlines ? (
        <svg
          aria-hidden="true"
          className={styles.parchmentArt}
          height={size.height}
          viewBox={`0 0 ${size.width} ${size.height}`}
          width={size.width}
        >
          <defs>
            <radialGradient cx="50%" cy="45%" id={`${id}-paper`} r="75%">
              <stop offset="0%" stopColor="#fdf6e6" stopOpacity="0.62" />
              <stop offset="70%" stopColor="#f8ecd2" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#ecd6ad" stopOpacity="0.85" />
            </radialGradient>
            <filter id={`${id}-grain`}>
              <feTurbulence baseFrequency="0.8" numOctaves="2" seed="4" type="fractalNoise" />
              <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.33  0 0 0 0 0.2  0 0 0 0.9 -0.32" />
            </filter>
            <clipPath id={`${id}-clip`}>
              <path d={outlines.edge} />
            </clipPath>
          </defs>
          <path d={outlines.edge} fill={`url(#${id}-paper)`} />
          <rect
            clipPath={`url(#${id}-clip)`}
            filter={`url(#${id}-grain)`}
            height={size.height}
            opacity="0.35"
            width={size.width}
          />
          <path
            d={outlines.edge}
            fill="none"
            stroke="#3f352f"
            strokeLinejoin="round"
            strokeOpacity="0.7"
            strokeWidth="2"
          />
          <path
            d={outlines.echo}
            fill="none"
            stroke="#3f352f"
            strokeLinejoin="round"
            strokeOpacity="0.28"
            strokeWidth="1.3"
          />
        </svg>
      ) : null}
      <div className={styles.parchmentBody}>{children}</div>
    </div>
  );
}
