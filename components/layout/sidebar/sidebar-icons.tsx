"use client";

import { animate, useReducedMotion } from "framer-motion";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import styles from "./sidebar-icons.module.css";

/*
 * Hand-drawn sidebar symbols. Each one is a small, detailed vector illustration in the app's
 * warm palette (ink, terracotta, sage, cream, gold) with its own flat, 2D motion.
 */

function Glyph({ children, className }: { children: ReactNode; className?: string | undefined }) {
  return (
    <svg
      aria-hidden="true"
      className={`${styles.glyph} ${className ?? ""}`}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      viewBox="0 0 32 32"
    >
      {children}
    </svg>
  );
}

/** Magnifying glass with a glinting lens and banded handle; it sweeps as if scanning. */
export function SearchIcon() {
  return (
    <Glyph className={styles.search}>
      <g className={styles.scanner}>
        <rect
          className={styles.fillTerra}
          height="10.5"
          rx="2"
          stroke="var(--glyph-ink)"
          strokeWidth="1.5"
          transform="rotate(-45 22.6 22.6)"
          width="4.2"
          x="20.5"
          y="17.6"
        />
        <path
          d="M22.4 25.6l2.2-2.2M24.4 27.4l2.2-2.2"
          stroke="var(--glyph-ink)"
          strokeOpacity=".45"
          strokeWidth="1"
        />
        <path
          d="M18.6 17.4l1.7 1.7-1.6 1.6-1.7-1.7z"
          className={styles.fillGold}
          stroke="var(--glyph-ink)"
          strokeWidth="1.3"
        />
        <circle
          className={styles.fillSky}
          cx="13"
          cy="13"
          r="8.4"
          stroke="var(--glyph-ink)"
          strokeWidth="1.7"
        />
        <circle cx="13" cy="13" r="6.4" stroke="#fff" strokeOpacity=".75" strokeWidth="1" />
        <path d="M8.8 12a4.4 4.4 0 0 1 3-3.3" stroke="#fff" strokeWidth="1.7" />
        <circle cx="16.4" cy="16" fill="#fff" fillOpacity=".7" r=".9" />
      </g>
      <path
        className={styles.sparkle}
        d="M27 4.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"
        fill="var(--glyph-gold)"
      />
    </Glyph>
  );
}

const TRAIL = "M6.5 25.5C9 23 8.5 19.5 12 18.5s5 .5 6.4-3.2S21 11.6 23.4 10.8";

/** Folded treasure map: a dotted trail marches across the panels, then an X is stamped. */
export function JourneyIcon() {
  const maskId = useId();
  return (
    <Glyph className={styles.journey}>
      <path d="M3 8.2 11 5.2v21L3 29.2z" fill="#f6e7cd" />
      <path d="M11 5.2l10 3v21l-10-3z" fill="#ead2aa" />
      <path d="M21 8.2l8-3v21l-8 3z" fill="#f6e7cd" />
      <path
        d="M11 5.2v21M21 8.2v21"
        stroke="var(--glyph-ink)"
        strokeOpacity=".35"
        strokeWidth="1"
      />
      <path d="M4.6 21.4q1-1 2 0t2 0" stroke="var(--glyph-sky)" strokeWidth="1.1" />
      <path
        d="M22.8 22.6l2-3.2 2 3.2M25.4 22.6l1.2-1.9 1.2 1.9"
        stroke="var(--glyph-sage)"
        strokeWidth="1.1"
      />
      <circle cx="14.6" cy="9.6" fill="var(--glyph-sage)" r="1.1" />
      <circle cx="16.7" cy="10.6" fill="var(--glyph-sage)" r=".8" />
      <path
        d="M3 8.2 11 5.2l10 3 8-3v21l-8 3-10-3-8 3z"
        stroke="var(--glyph-ink)"
        strokeWidth="1.5"
      />
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse">
          <path
            className={styles.trailReveal}
            d={TRAIL}
            pathLength={1}
            stroke="#fff"
            strokeWidth="5"
          />
        </mask>
      </defs>
      <path
        d={TRAIL}
        mask={`url(#${maskId})`}
        stroke="var(--glyph-terra)"
        strokeDasharray="0.1 2.3"
        strokeWidth="1.7"
      />
      <g className={styles.stamp}>
        <path d="M22.6 6.2l4.4 4.4M27 6.2l-4.4 4.4" stroke="#fff6ea" strokeWidth="3.6" />
        <path d="M22.6 6.2l4.4 4.4M27 6.2l-4.4 4.4" stroke="#c4412f" strokeWidth="2" />
      </g>
    </Glyph>
  );
}

/** A heart cradled in two cupped hands; the heart throbs slowly. */
export function CaregiverIcon() {
  return (
    <Glyph className={styles.caregiver}>
      <g className={styles.heartbeat}>
        <path
          d="M16 10.4c-1.7-2.9-6.6-2.6-6.9 1.3-.2 2.6 2 4.8 6.9 8.3 4.9-3.5 7.1-5.7 6.9-8.3-.3-3.9-5.2-4.2-6.9-1.3z"
          fill="#d9604c"
          stroke="var(--glyph-ink)"
          strokeWidth="1.5"
        />
        <path
          d="M11.4 11.6a2.2 2.2 0 0 1 2-1.6"
          stroke="#fff"
          strokeOpacity=".85"
          strokeWidth="1.3"
        />
      </g>
      <path
        d="M3.5 20.2c3 0 5.2 1.4 7.2 3.6h10.6c2-2.2 4.2-3.6 7.2-3.6v5.6c-2.8 0-4.6 1.4-6.8 2.8H10.3c-2.2-1.4-4-2.8-6.8-2.8z"
        fill="#f1c7a5"
        stroke="var(--glyph-ink)"
        strokeWidth="1.5"
      />
      <path
        d="M10.7 23.8c1.6 1.4 3.4 2 5.3 2s3.7-.6 5.3-2"
        stroke="var(--glyph-ink)"
        strokeOpacity=".5"
        strokeWidth="1"
      />
      <path
        d="M6.6 21.1l1 2.2M25.4 21.1l-1 2.2"
        stroke="var(--glyph-ink)"
        strokeOpacity=".4"
        strokeWidth="1"
      />
      <path
        className={styles.sparkle}
        d="M6 7.5l.5 1.3 1.3.5-1.3.5L6 11.1l-.5-1.3-1.3-.5 1.3-.5z"
        fill="var(--glyph-gold)"
      />
    </Glyph>
  );
}

const GAUGE_RADIUS = 10;
const GAUGE_LENGTH = (270 / 360) * 2 * Math.PI * GAUGE_RADIUS;

/** A dial gauge whose coloured arc and needle sweep to the live percentage. */
export function ProgressIcon({ percent }: { percent: number }) {
  const clamped = Math.min(100, Math.max(0, percent));
  const ticks = Array.from({ length: 10 }, (_, index) => -135 + index * 30);
  return (
    <Glyph className={styles.progress}>
      <circle cx="16" cy="17" fill="#fff6ea" r="13" stroke="var(--glyph-ink)" strokeWidth="1.5" />
      <circle
        cx="16"
        cy="17"
        r={GAUGE_RADIUS}
        stroke="var(--glyph-ink)"
        strokeDasharray={`${GAUGE_LENGTH} 100`}
        strokeOpacity=".12"
        strokeWidth="3"
        transform="rotate(135 16 17)"
      />
      <circle
        cx="16"
        cy="17"
        r={GAUGE_RADIUS}
        stroke="url(#progress-gauge-gradient)"
        strokeDasharray={`${(GAUGE_LENGTH * clamped) / 100} 100`}
        strokeWidth="3"
        transform="rotate(135 16 17)"
      />
      <defs>
        <linearGradient id="progress-gauge-gradient" x1="0" x2="1" y1="1" y2="0">
          <stop offset="0" stopColor="var(--glyph-sage)" />
          <stop offset="1" stopColor="var(--glyph-terra)" />
        </linearGradient>
      </defs>
      {ticks.map((angle) => (
        <path
          d="M16 7.6v1.4"
          key={angle}
          stroke="var(--glyph-ink)"
          strokeOpacity=".4"
          strokeWidth="1"
          transform={`rotate(${angle} 16 17)`}
        />
      ))}
      <g transform={`rotate(${-135 + (270 * clamped) / 100} 16 17)`}>
        <path d="M16 17V9.4" stroke="var(--glyph-ink)" strokeWidth="1.7" />
      </g>
      <circle
        cx="16"
        cy="17"
        fill="var(--glyph-gold)"
        r="2"
        stroke="var(--glyph-ink)"
        strokeWidth="1.3"
      />
      <path d="M12.5 26.5h7" stroke="var(--glyph-ink)" strokeOpacity=".35" strokeWidth="1" />
    </Glyph>
  );
}

const RIGHT_PAGE = "M16 9.4c3-2 7.6-2.2 12-1.2v16.6c-4.4-1-9-.6-12 1.6z";
const PAGE_LINES =
  "M18.6 12.2c2.4-.8 4.8-.9 7-.4M18.6 15.2c2.4-.8 4.8-.9 7-.4M18.6 18.2c2.4-.8 4.8-.9 7-.4M18.6 21.2c1.6-.5 3.2-.6 4.6-.4";

/** An open storybook with lines of text and a ribbon; a page turns over the spine. */
export function StoriesIcon() {
  return (
    <Glyph className={styles.stories}>
      <path
        d="M2.8 10v16.8c4.8-1.1 9.6-.8 13.2 1.4 3.6-2.2 8.4-2.5 13.2-1.4V10"
        stroke="var(--glyph-terra)"
        strokeWidth="1.8"
      />
      <path
        d="M16 9.4c-3-2-7.6-2.2-12-1.2v16.6c4.4-1 9-.6 12 1.6z"
        fill="#fffaf1"
        stroke="var(--glyph-ink)"
        strokeWidth="1.5"
      />
      <path d={RIGHT_PAGE} fill="#fffaf1" stroke="var(--glyph-ink)" strokeWidth="1.5" />
      <path
        d="M6.4 11.8c2.2-.5 4.6-.4 7 .4M6.4 14.8c2.2-.5 4.6-.4 7 .4M6.4 17.8c2.2-.5 4.6-.4 7 .4M6.4 20.8c1.4-.2 3-.1 4.6.4"
        stroke="var(--glyph-ink)"
        strokeOpacity=".4"
        strokeWidth="1"
      />
      <path d={PAGE_LINES} stroke="var(--glyph-ink)" strokeOpacity=".4" strokeWidth="1" />
      <path
        d="M23.6 7.4v7.2l1.6-1.3 1.6 1.3V7.6"
        fill="var(--glyph-terra)"
        stroke="var(--glyph-ink)"
        strokeWidth="1.1"
      />
      <g className={styles.turningPage}>
        <path d={RIGHT_PAGE} fill="#fff3e2" stroke="var(--glyph-ink)" strokeWidth="1.5" />
        <path d={PAGE_LINES} stroke="var(--glyph-ink)" strokeOpacity=".35" strokeWidth="1" />
      </g>
    </Glyph>
  );
}

const BRAIN_INK = [
  "M57 62 L35 84 L22 109 L18 125 L17 143 L19 153 L25 164 L38 174 L47 177 L64 179 L69 184 L76 199 L84 207 L91 211 L106 215 L160 215 L182 238 L188 238 L191 234 L191 216 L211 210 L226 197 L233 183 L237 167 L238 141 L236 128 L230 109 L218 87 L201 68 L188 58 L169 48 L143 41 L121 40 L99 43 L80 49Z",
  "M75 125 L85 141 L73 157 L67 173 L69 176 L76 160 L90 142",
  "M194 156 L188 166 L170 173 L160 170 L144 171 L164 174 L168 179 L168 186 L171 189",
  "M84 73 L65 82 L48 97 L37 118 L34 132 L35 138",
  "M195 116 L193 117 L208 125 L216 132 L225 145 L226 152",
] as const;

/** A softly filled brain whose outline and folds dark ink keeps redrawing. */
export function ResourcesIcon() {
  return (
    <Glyph className={styles.resources}>
      <g transform="translate(1.2 1.6) scale(0.115)">
        <path d={BRAIN_INK[0]} fill="#f6d3c8" />
        {BRAIN_INK.map((d) => (
          <path
            d={d}
            key={`soft-${d}`}
            stroke="var(--glyph-terra)"
            strokeOpacity=".35"
            strokeWidth="12"
          />
        ))}
        {BRAIN_INK.map((d, index) => (
          <path
            className={styles.ink}
            d={d}
            key={d}
            pathLength={1}
            stroke="var(--glyph-ink)"
            strokeWidth="13"
            style={{ animationDelay: `${index * -0.45}s` }}
          />
        ))}
      </g>
      <path
        className={styles.sparkle}
        d="M28 5l.5 1.3 1.3.5-1.3.5L28 8.6l-.5-1.3-1.3-.5 1.3-.5z"
        fill="var(--glyph-gold)"
      />
    </Glyph>
  );
}

/** A portrait badge: face, swept hair, collared shirt. Bobs on hover. */
export function ProfileIcon() {
  const clipId = useId();
  return (
    <Glyph className={styles.profile}>
      <defs>
        <clipPath id={clipId}>
          <circle cx="16" cy="16" r="13" />
        </clipPath>
      </defs>
      <circle cx="16" cy="16" fill="#dfe8d8" r="13" />
      <g className={styles.bust} clipPath={`url(#${clipId})`}>
        <path
          d="M6.5 30c.6-5.6 4.4-8.6 9.5-8.6s8.9 3 9.5 8.6z"
          fill="var(--glyph-terra)"
          stroke="var(--glyph-ink)"
          strokeWidth="1.5"
        />
        <path
          d="M13.2 21.8l2.8 3.2 2.8-3.2"
          fill="#fff6ea"
          stroke="var(--glyph-ink)"
          strokeWidth="1.2"
        />
        <circle
          cx="16"
          cy="14.2"
          fill="#f1c7a5"
          r="5"
          stroke="var(--glyph-ink)"
          strokeWidth="1.5"
        />
        <path
          d="M11 13.6c.4-3.4 2.6-5.2 5.4-5.2 2.6 0 4.6 1.6 4.8 4.4-1.6-.2-3.8-.9-5.2-2.6-.8 1.6-2.6 2.9-5 3.4z"
          fill="#5a4034"
          stroke="var(--glyph-ink)"
          strokeWidth="1.2"
        />
        <circle cx="14.2" cy="15" fill="var(--glyph-ink)" r=".55" />
        <circle cx="17.8" cy="15" fill="var(--glyph-ink)" r=".55" />
        <path d="M14.8 17.1c.7.5 1.7.5 2.4 0" stroke="var(--glyph-ink)" strokeWidth="1" />
      </g>
      <circle cx="16" cy="16" r="13" stroke="var(--glyph-ink)" strokeWidth="1.5" />
    </Glyph>
  );
}

/** A panelled door in its frame with an exit arrow; on hover the door opens and the arrow slides. */
export function LogoutIcon() {
  return (
    <Glyph className={styles.logout}>
      <rect
        fill="#3d2f29"
        fillOpacity=".12"
        height="23"
        rx="1.2"
        stroke="var(--glyph-ink)"
        strokeWidth="1.5"
        width="14"
        x="4"
        y="5"
      />
      <path className={styles.light} d="M5.6 6.6h10.8v19.8H5.6z" fill="#ffd98a" />
      <g className={styles.doorLeaf}>
        <rect
          fill="#c98a5e"
          height="20"
          rx=".8"
          stroke="var(--glyph-ink)"
          strokeWidth="1.4"
          width="11"
          x="5.5"
          y="6.5"
        />
        <rect
          height="6.4"
          rx=".6"
          stroke="var(--glyph-ink)"
          strokeOpacity=".45"
          strokeWidth="1"
          width="6.8"
          x="7.6"
          y="8.6"
        />
        <rect
          height="6.4"
          rx=".6"
          stroke="var(--glyph-ink)"
          strokeOpacity=".45"
          strokeWidth="1"
          width="6.8"
          x="7.6"
          y="17.4"
        />
        <circle
          cx="14.6"
          cy="16.6"
          fill="var(--glyph-gold)"
          r="1"
          stroke="var(--glyph-ink)"
          strokeWidth=".8"
        />
      </g>
      <g className={styles.exitArrow}>
        <path
          d="M18.5 16.5h10M25 12.8l3.7 3.7-3.7 3.7"
          stroke="var(--glyph-terra)"
          strokeWidth="2.1"
        />
      </g>
    </Glyph>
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
