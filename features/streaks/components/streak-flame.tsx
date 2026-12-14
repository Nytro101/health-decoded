import styles from "@/features/streaks/components/streak-flame.module.css";

/**
 * Every flame icon shares this view box: the flame fills 56 × 59 units with its
 * base at the bottom, and the space above it holds the small rising droplet.
 */
export const flameViewBox = "0 -13 56 77";

/** Outer flame: a rounded body with one tall tip and a small side tip on the right. */
export const flameOuterPath =
  "M23.9 3C30.9 6 36.8 14.9 39.6 27C40.8 25.8 42 24.6 43.3 23.3C46.7 28.8 48.9 34.7 48.9 41.7C48.9 53.6 39.8 62 27.9 62C16 62 7.1 53.6 7.1 42.7C7.1 31.8 13 25.8 18 17.9C21.5 12.4 23.9 8 23.9 3Z";

/** The darker inner flame that sits in the bottom of the outer one. */
export const flameInnerPath =
  "M30.9 24.6C32.4 33.7 40.8 41.7 40.8 49.6C40.8 56.5 34.8 61 27.4 61C20 61 14 56.5 14 48.6C14 44.6 15.5 41.7 18 39.2C19.5 41.7 20.8 43.5 22.7 44.4C22.4 35.7 24.9 29.8 30.9 24.6Z";

/** The droplet rising off the top left of the flame. */
export const flameDropletPath =
  "M14.5 -11.9C15.2 -8.4 16.2 -5.4 16.2 -3.1C16.2 -0.8 14.7 0.5 13 0.5C11.2 0.5 10.1 -0.8 10.1 -2.6C10.1 -5.4 12.5 -8.4 14.5 -11.9Z";

export const flameColours = {
  outer: "#f2d35b",
  inner: "#e9b94c",
  droplet: "#e2b04a",
} as const;

export function StreakFlame({ active }: { active: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`${styles.flame} ${active ? styles.active : ""}`}
      height="62"
      viewBox={flameViewBox}
      width="45"
    >
      {active ? (
        <>
          <path className={styles.droplet} d={flameDropletPath} fill={flameColours.droplet} />
          <path className={styles.outer} d={flameOuterPath} fill={flameColours.outer} />
          <path className={styles.inner} d={flameInnerPath} fill={flameColours.inner} />
        </>
      ) : (
        <>
          <path d={flameDropletPath} fill="#e6ddd0" />
          <path d={flameOuterPath} fill="#eee6da" />
          <path d={flameInnerPath} fill="#e2d7c8" />
        </>
      )}
    </svg>
  );
}
