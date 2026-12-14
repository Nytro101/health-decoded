import type { ReactNode } from "react";

import styles from "@/features/journeys/components/journey-sketch.module.css";

export function SketchSectionHeader({
  children,
  id,
  tone = "warm",
}: {
  children: ReactNode;
  id: string;
  tone?: "ochre" | "sage" | "warm";
}) {
  return (
    <div className={`${styles.ink} ${styles.sectionHeader}`}>
      <h2 className={styles.tag} data-tone={tone} id={id}>
        {children}
      </h2>
      <span aria-hidden="true" className={styles.rule} />
    </div>
  );
}
