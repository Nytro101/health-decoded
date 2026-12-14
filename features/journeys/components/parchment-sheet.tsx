"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";

import styles from "@/features/journeys/components/journey-page.module.css";
import { wavyOutline } from "@/features/journeys/lib/wavy-outline";

/**
 * A sheet of translucent parchment with a smooth, evenly wavy edge. The outline is
 * drawn to the sheet's real size, so the wobble keeps the same scale however
 * long the page grows. Until it is measured, a plain translucent sheet shows.
 */
export function ParchmentSheet({ children }: { children: ReactNode }) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ height: number; width: number } | null>(null);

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

  const outline = useMemo(() => {
    if (!size) return null;
    const narrow = size.width < 640;
    return wavyOutline(size.width, size.height, {
      amplitude: narrow ? 4 : 6,
      corner: narrow ? 18 : 28,
      inset: narrow ? 6 : 10,
      wavelength: narrow ? 60 : 90,
    });
  }, [size]);

  return (
    <div className={styles.parchment} data-drawn={outline ? "true" : undefined} ref={sheetRef}>
      {size && outline ? (
        <svg
          aria-hidden="true"
          className={styles.parchmentArt}
          height={size.height}
          viewBox={`0 0 ${size.width} ${size.height}`}
          width={size.width}
        >
          <path
            d={outline}
            fill="#fbf3e2"
            fillOpacity="0.58"
            stroke="#3f352f"
            strokeLinejoin="round"
            strokeOpacity="0.75"
            strokeWidth="2"
          />
        </svg>
      ) : null}
      <div className={styles.parchmentBody}>{children}</div>
    </div>
  );
}
