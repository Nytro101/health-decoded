import styles from "@/features/streaks/components/streak-flame.module.css";

/** Outer flame silhouette, drawn in a 56 × 64 box with its base at the bottom centre. */
export const flameOuterPath =
  "M28 3C31 13 41 19 45 30C49 41 45 53 36 58.5C31.5 61.3 24.5 61.3 20 58.5C11 53 8 42 12 33C14.5 27.5 18.5 25 20.5 19C23 24 25 26.5 27.5 27.5C25 20 25 11 28 3Z";

/** The bright core of the flame. */
export const flameInnerPath =
  "M28.5 33C31 38 37 41 37 48.5C37 54 33 57 28 57C23 57 19.5 53.5 19.5 49C19.5 45 22 42.5 24 40C25 43 26.5 44.5 28 45C26.8 41 26.8 37 28.5 33Z";

export function StreakFlame({ active }: { active: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className={`${styles.flame} ${active ? styles.active : ""}`}
      fill="none"
      height="56"
      viewBox="0 0 56 64"
      width="49"
    >
      {active ? (
        <>
          <path className={styles.outer} d={flameOuterPath} fill="#e0542a" />
          <path
            className={styles.middle}
            d={flameOuterPath}
            fill="#f08a2c"
            transform="translate(28 60) scale(0.74) translate(-28 -60)"
          />
          <path className={styles.inner} d={flameInnerPath} fill="#ffc44d" />
        </>
      ) : (
        <>
          <path
            d={flameOuterPath}
            fill="#efe5d7"
            stroke="#b5a594"
            strokeLinejoin="round"
            strokeWidth="2"
          />
          <path
            d={flameInnerPath}
            fill="#f7f0e6"
            stroke="#cbbfb1"
            strokeLinejoin="round"
            strokeWidth="1.4"
          />
        </>
      )}
    </svg>
  );
}
