"use client";

import { animate, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import styles from "./sidebar-icons.module.css";

/*
 * Artwork: Microsoft Fluent Emoji 3D (MIT), see public/sidebar/LICENSE.md.
 * Motion: original. Each icon is a 3D-rendered image with depth animation layered on top:
 * transforms in CSS perspective, SVG overlays for the trail and the brain ink, and a glossy
 * sheen masked to the artwork's own silhouette.
 */

function Tile({
  children,
  className,
  src,
}: {
  children?: ReactNode;
  className?: string | undefined;
  src: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`${styles.tile} ${className ?? ""}`}
      style={{ "--icon": `url(${src})` } as CSSProperties}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- tiny local sprite, no optimisation needed */}
      <img alt="" className={styles.art} decoding="async" draggable={false} src={src} />
      {children}
    </span>
  );
}

/** Magnifying glass that sweeps in a slow scanning loop. */
export function SearchIcon3D() {
  return <Tile className={styles.search} src="/sidebar/search.webp" />;
}

const TRAIL = "M46 206 C78 196 70 160 104 150 S150 160 160 124 S170 92 186 80";

/** A folded 3D map: a dotted trail marches across it, then a red X stamps the spot. */
export function JourneyIcon3D() {
  return (
    <Tile className={styles.journey} src="/sidebar/journey-map.webp">
      <svg className={styles.overlay} viewBox="0 0 256 256">
        <defs>
          <mask id="sidebar-trail-reveal" maskUnits="userSpaceOnUse">
            <path
              className={styles.trailReveal}
              d={TRAIL}
              fill="none"
              pathLength={1}
              stroke="#fff"
              strokeLinecap="round"
              strokeWidth={40}
            />
          </mask>
        </defs>
        <g mask="url(#sidebar-trail-reveal)">
          <path className={styles.trailHalo} d={TRAIL} />
          <path className={styles.trail} d={TRAIL} />
        </g>
        <g className={styles.cross}>
          <path className={styles.crossHalo} d="M180 54 L218 92 M218 54 L180 92" />
          <path className={styles.crossInk} d="M180 54 L218 92 M218 54 L180 92" />
        </g>
      </svg>
    </Tile>
  );
}

/** Glossy heart with a slow lub-dub throb and a soft glow. */
export function HeartIcon3D() {
  return <Tile className={styles.heart} src="/sidebar/caregiver-heart.webp" />;
}

/** Rising chart that lifts gently; the percentage beside it counts up live. */
export function ProgressIcon3D() {
  return <Tile className={styles.progress} src="/sidebar/progress-chart.webp" />;
}

/** Open book whose right page turns over the spine in perspective. */
export function StoriesIcon3D() {
  return (
    <Tile className={styles.book} src="/sidebar/stories-book.webp">
      <span className={styles.page} />
    </Tile>
  );
}

const BRAIN_INK = [
  "M57 62 L35 84 L22 109 L18 125 L17 143 L19 153 L25 164 L38 174 L47 177 L64 179 L69 184 L76 199 L84 207 L91 211 L106 215 L160 215 L182 238 L188 238 L191 234 L191 216 L211 210 L226 197 L233 183 L237 167 L238 141 L236 128 L230 109 L218 87 L201 68 L188 58 L169 48 L143 41 L121 40 L99 43 L80 49Z",
  "M75 125 L85 141 L73 157 L67 173 L69 176 L76 160 L90 142",
  "M194 156 L188 166 L170 173 L160 170 L144 171 L164 174 L168 179 L168 186 L171 189",
  "M84 73 L65 82 L48 97 L37 118 L34 132 L35 138",
  "M195 116 L193 117 L208 125 L216 132 L225 145 L226 152",
] as const;

/** A softened 3D brain that dark ink keeps redrawing, outline and folds. */
export function BrainIcon3D() {
  return (
    <Tile className={styles.brain} src="/sidebar/resources-brain.webp">
      <svg className={styles.overlay} viewBox="0 0 256 256">
        {BRAIN_INK.map((d, index) => (
          <path
            className={styles.ink}
            d={d}
            key={d}
            pathLength={1}
            style={{ animationDelay: `${index * -0.45}s` }}
          />
        ))}
      </svg>
    </Tile>
  );
}

/** Profile bust that bobs up on hover. */
export function ProfileIcon3D() {
  return <Tile className={styles.profile} src="/sidebar/profile.webp" />;
}

/** Door that swings open in 3D on hover, with light spilling out. */
export function LogoutIcon3D() {
  return (
    <Tile className={styles.door} src="/sidebar/logout-door.webp">
      <span className={styles.doorway} />
    </Tile>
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
