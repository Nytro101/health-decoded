import { ArrowRight, Clock3 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import styles from "@/features/journeys/components/journey-sketch.module.css";
import { SketchSectionHeader } from "@/features/journeys/components/sketch-section-header";
import type { NextStepSelection } from "@/features/next-step/types/next-step";

const leadLabels: Partial<Record<NextStepSelection["primary"]["type"], string>> = {
  "continue-lesson": "Continue:",
  "next-lesson": "Start:",
};

export function NextStepPanel({
  aside,
  selection,
}: {
  aside?: ReactNode;
  selection: NextStepSelection;
}) {
  const { primary } = selection;
  const lead = primary.subject ? leadLabels[primary.type] : undefined;

  return (
    <section aria-labelledby="next-step-heading" className={`${styles.ink} space-y-5`}>
      <SketchSectionHeader id="next-step-heading">Up Next</SketchSectionHeader>
      <div
        className={`${styles.dashedBox} grid lg:grid-cols-[minmax(0,1.25fr)_auto_minmax(0,1fr)]`}
      >
        <div className="flex flex-col gap-5 p-5 sm:p-7">
          <h3 className="text-pretty font-serif-display text-2xl leading-snug text-[#3f352f] sm:text-[2rem]">
            {lead ? (
              <>
                <span className={`${styles.wavyUnderline} mr-3`}>{lead}</span>
                <span>&ldquo;{primary.subject}&rdquo;</span>
              </>
            ) : (
              primary.title
            )}
          </h3>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-base text-[#3f352f]/80 sm:text-lg">
            <span>{primary.reason}</span>
            {primary.estimatedMinutes ? (
              <>
                <span
                  aria-hidden="true"
                  className="hidden h-6 border-l-2 border-[#3f352f]/60 sm:inline"
                />
                <span className="inline-flex items-center gap-2">
                  <Clock3 aria-hidden="true" className="size-5" /> About {primary.estimatedMinutes}{" "}
                  minutes
                </span>
              </>
            ) : null}
          </p>
          <div className="flex justify-center pt-1 sm:justify-start lg:justify-center">
            <Link className={styles.continueButton} href={primary.route}>
              {primary.actionLabel} <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
        {aside ? (
          <>
            <span aria-hidden="true" className={`${styles.dashedDivider} mx-5 lg:mx-0 lg:my-5`} />
            <div className="p-5 sm:p-7">{aside}</div>
          </>
        ) : null}
      </div>
    </section>
  );
}
