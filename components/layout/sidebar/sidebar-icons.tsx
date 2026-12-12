"use client";

import { animate, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import styles from "./sidebar-icons.module.css";

/*
 * Outline paths come from Lucide (ISC licence, https://lucide.dev): brain, heart and book-open.
 * No open-source animation matched the trail-to-X, slow throb, page flip or redrawing brain, so
 * those motions are CSS keyframes on top of the Lucide outlines. Search, menu and profile use
 * `lucide-animated` (MIT) directly in the sidebar.
 */

const svgProps = {
  "aria-hidden": true,
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
  strokeWidth: 2,
  viewBox: "0 0 24 24",
} as const;

const TRAIL = "M4 20c3-1 3.5-4 6-5s5 .5 6.5-2.5S16 7 17 6";

/** A dotted trail draws itself across the map, then an X marks the spot at its end. */
export function JourneyTrailIcon() {
  return (
    <svg {...svgProps} className={styles.icon}>
      <defs>
        <mask id="journey-trail-reveal" maskUnits="userSpaceOnUse">
          <path
            className={styles.trailReveal}
            d={TRAIL}
            pathLength={1}
            stroke="#fff"
            strokeWidth={4}
          />
        </mask>
      </defs>
      <path
        d={TRAIL}
        mask="url(#journey-trail-reveal)"
        strokeDasharray="1.6 2.4"
        strokeWidth={1.8}
      />
      <path className={styles.crossA} d="M17 2.5l4 4" pathLength={1} />
      <path className={styles.crossB} d="M21 2.5l-4 4" pathLength={1} />
    </svg>
  );
}

/** Lucide heart with a slow lub-dub throb. */
export function ThrobbingHeartIcon() {
  return (
    <svg {...svgProps} className={`${styles.icon} ${styles.heart}`}>
      <path d="M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5" />
    </svg>
  );
}

/** Lucide open book whose right page turns over the spine. */
export function FlippingBookIcon() {
  return (
    <svg {...svgProps} className={styles.icon}>
      <path d="M12 7v14" />
      <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
      <path
        className={styles.page}
        d="M12 7a4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3z"
      />
    </svg>
  );
}

const BRAIN_PATHS = [
  "M12 18V5",
  "M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4",
  "M17.598 6.5A3 3 0 1 0 12 5a3 3 0 1 0-5.598 1.5",
  "M17.997 5.125a4 4 0 0 1 2.526 5.77",
  "M18 18a4 4 0 0 0 2-7.464",
  "M19.967 17.483A4 4 0 1 1 12 18a4 4 0 1 1-7.967-.517",
  "M6 18a4 4 0 0 1-2-7.464",
  "M6.003 5.125a4 4 0 0 0-2.526 5.77",
] as const;

/** A soft brain outline that dark strokes keep redrawing. */
export function RedrawingBrainIcon() {
  return (
    <svg {...svgProps} className={styles.icon}>
      <g className={styles.brainSoft}>
        {BRAIN_PATHS.map((d) => (
          <path d={d} key={d} />
        ))}
      </g>
      <g className={styles.brainInk}>
        {BRAIN_PATHS.map((d, index) => (
          <path d={d} key={d} pathLength={1} style={{ animationDelay: `${index * -0.35}s` }} />
        ))}
      </g>
    </svg>
  );
}

/**
 * Counts up to the live percentage: from 0 whenever the sidebar opens (`replayKey` changes) and
 * from the last shown value whenever the live value changes. Jumps straight there under reduced
 * motion.
 */
export function useCountUp(value: number | null, replayKey: number, reducedMotion: boolean) {
  const [shown, setShown] = useState(0);
  const shownRef = useRef(0);
  const lastReplay = useRef(replayKey);
  const systemReducedMotion = useReducedMotion();

  useEffect(() => {
    if (value === null) return;
    const replay = lastReplay.current !== replayKey;
    lastReplay.current = replayKey;
    if (systemReducedMotion || reducedMotion) {
      shownRef.current = value;
      setShown(value);
      return;
    }
    const controls = animate(replay ? 0 : shownRef.current, value, {
      duration: 1.1,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        shownRef.current = latest;
        setShown(Math.round(latest));
      },
    });
    return () => controls.stop();
  }, [reducedMotion, replayKey, systemReducedMotion, value]);

  return shown;
}

const RING_CIRCUMFERENCE = 2 * Math.PI * 9;

/** A ring that fills to `percent`. */
export function ProgressRingIcon({ percent }: { percent: number }) {
  return (
    <svg {...svgProps} className={styles.icon}>
      <circle cx="12" cy="12" opacity={0.22} r="9" />
      <circle
        cx="12"
        cy="12"
        r="9"
        strokeDasharray={RING_CIRCUMFERENCE}
        strokeDashoffset={RING_CIRCUMFERENCE * (1 - percent / 100)}
        transform="rotate(-90 12 12)"
      />
    </svg>
  );
}
