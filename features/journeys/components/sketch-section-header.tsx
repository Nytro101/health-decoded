import type { ReactNode } from "react";

import styles from "@/features/journeys/components/journey-sketch.module.css";

export function SketchSectionHeader({ children, id }: { children: ReactNode; id: string }) {
  return (
    <div className={`${styles.ink} ${styles.sectionHeader}`}>
      <h2 className={styles.tag} id={id}>
        {children}
      </h2>
      <span aria-hidden="true" className={styles.dashRule} />
    </div>
  );
}
