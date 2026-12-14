import { redirect } from "next/navigation";
import Link from "next/link";

import { ActionRow } from "@/components/shared/action-row";
import { buttonVariants } from "@/components/ui/button";
import { AiTutorActionRow } from "@/features/ai/components/ai-tutor-trigger";
import { JourneyCompleteState } from "@/features/journeys/components/journey-complete-state";
import { JourneyGreeting } from "@/features/journeys/components/journey-greeting";
import styles from "@/features/journeys/components/journey-page.module.css";
import sketch from "@/features/journeys/components/journey-sketch.module.css";
import { JourneyUnavailableState } from "@/features/journeys/components/journey-unavailable-state";
import { JourneyWeekActivity } from "@/features/journeys/components/journey-week-activity";
import { lessonVisuals } from "@/features/journeys/lib/lesson-visuals";
import { LessonCompletionArrival } from "@/features/journeys/components/lesson-completion-arrival";
import { SketchSectionHeader } from "@/features/journeys/components/sketch-section-header";
import { WhyThisMatters } from "@/features/journeys/components/why-this-matters";
import { getJourneyHomeData } from "@/features/journeys/services/journey-home.server";
import { getJourneyWeek } from "@/features/journeys/services/journey-week.server";
import { ParchmentSheet } from "@/features/journeys/components/parchment-sheet";
import { NextStepPanel } from "@/features/next-step/components/next-step-panel";
import { getNextStep } from "@/features/next-step/services/next-step.server";
import { fallbackNextStepForJourney } from "@/features/next-step/lib/recommend-next-step";
import { getCurrentProfile } from "@/features/profile/services/profile.server";
import { LearningStreakPanel } from "@/features/streaks/components/learning-streak-panel";
import { getLearningStreak } from "@/features/streaks/services/learning-streak.server";
import { JourneySpacedReview } from "@/features/spaced-review/components/journey-spaced-review";
import { getSpacedReviewOpportunity } from "@/features/spaced-review/services/spaced-review.server";
import { unexpectedError } from "@/lib/errors/application-error";
import { createServerLogger } from "@/lib/logging/server";
import { settleResult } from "@/lib/reliability/dependency-boundary";
import { sectionIcons } from "@/lib/section-icons";

const logger = createServerLogger();

export const metadata = { title: "Your journey", icons: sectionIcons("journey") };

export default async function JourneyPage({
  searchParams,
}: {
  searchParams: Promise<{ completed?: string; welcome?: string }>;
}) {
  const { completed, welcome } = await searchParams;
  const profile = await settleResult(getCurrentProfile, unexpectedError(), () =>
    logger.error("journey.profile_rejected"),
  );

  if (!profile.ok) {
    return (
      <section className="py-8 sm:py-12">
        <h1 className="sr-only">Today&apos;s Journey</h1>
        <JourneyUnavailableState />
      </section>
    );
  }

  if (!profile.data.onboarding_completed_at) redirect("/onboarding");

  const [journey, spacedReview, learningStreak] = await Promise.all([
    settleResult(getJourneyHomeData, unexpectedError(), () =>
      logger.error("journey.core_rejected"),
    ),
    settleResult(
      () => getSpacedReviewOpportunity({ manual: false }),
      unexpectedError(),
      () => logger.error("journey.spaced_review_rejected"),
    ),
    settleResult(getLearningStreak, unexpectedError(), () =>
      logger.error("journey.streak_rejected"),
    ),
  ]);

  if (!journey.ok) {
    return (
      <section className="py-8 sm:py-12">
        <h1 className="sr-only">Today&apos;s Journey</h1>
        <JourneyUnavailableState />
      </section>
    );
  }

  const week = await settleResult(
    () => getJourneyWeek(learningStreak.ok ? learningStreak.data.timezone : null),
    unexpectedError(),
    () => logger.error("journey.week_rejected"),
  );

  const completedDay = Number(completed);
  const showCompletionArrival =
    Number.isInteger(completedDay) &&
    completedDay >= 1 &&
    completedDay <= journey.data.progress.totalDays &&
    completedDay <= journey.data.progress.completedLessons;
  const dueReview = spacedReview.ok && spacedReview.data.due;
  const nextStep = await settleResult(
    () => getNextStep(journey.data, showCompletionArrival ? completedDay : undefined, dueReview),
    unexpectedError(),
    () => logger.error("journey.next_step_rejected"),
  );
  const nextStepSelection = nextStep.ok ? nextStep.data : fallbackNextStepForJourney(journey.data);
  const supportTools = (
    <section aria-labelledby="journey-tools" className="motion-reveal space-y-6">
      <SketchSectionHeader id="journey-tools">Support for what&apos;s next.</SketchSectionHeader>
      <div className="grid gap-8 px-1 sm:grid-cols-[1fr_auto_1fr] sm:gap-10 sm:px-4">
        <section aria-labelledby="journey-tools-learning">
          <h3
            className={`${sketch.plainUnderline} mb-3 font-serif-display text-xl text-[#3f352f]`}
            id="journey-tools-learning"
          >
            Keep learning
          </h3>
          <ul className="flex flex-col gap-1">
            <li>
              <JourneySpacedReview
                prompt={
                  !showCompletionArrival &&
                  welcome !== "1" &&
                  spacedReview.ok &&
                  spacedReview.data.automaticEligible &&
                  spacedReview.data.candidate &&
                  spacedReview.data.promptCopy
                    ? {
                        challengeId: spacedReview.data.candidate.challengeId,
                        copy: spacedReview.data.promptCopy,
                      }
                    : null
                }
                variant="sketch"
              />
            </li>
            <li>
              <ActionRow
                description="Revisit completed lessons and milestones."
                href="/progress"
                title="Open your learning record"
                variant="sketch"
              />
            </li>
            <li>
              <ActionRow
                description="Find trusted diabetes education and support."
                href="/resources"
                title="Resources"
                variant="sketch"
              />
            </li>
          </ul>
        </section>
        <span aria-hidden="true" className={`${sketch.wavyLineVertical} hidden sm:block`} />
        <section aria-labelledby="journey-tools-support">
          <h3
            className={`${sketch.plainUnderline} mb-3 font-serif-display text-xl text-[#3f352f]`}
            id="journey-tools-support"
          >
            Get support
          </h3>
          <ul className="flex flex-col gap-1">
            <li>
              <ActionRow
                description="Gather questions before a visit."
                href="/appointment-prep"
                title="Prepare for an appointment"
                variant="sketch"
              />
            </li>
            <li>
              <AiTutorActionRow
                description="Get plain-language answers about Type 2 diabetes."
                title="Ask your AI guide"
                variant="sketch"
              />
            </li>
            <li>
              <ActionRow
                description="Update your name and learning preferences."
                href="/profile"
                title="Customize your profile"
                variant="sketch"
              />
            </li>
          </ul>
        </section>
      </div>
    </section>
  );

  const thisWeek = (
    <section aria-labelledby="journey-this-week" className="motion-reveal space-y-6">
      <SketchSectionHeader id="journey-this-week">This week</SketchSectionHeader>
      <div className="grid items-stretch gap-6 lg:grid-cols-[minmax(17rem,0.8fr)_minmax(0,1.6fr)] lg:gap-10">
        {learningStreak.ok ? <LearningStreakPanel streak={learningStreak.data} /> : null}
        {week.ok ? <JourneyWeekActivity week={week.data} /> : null}
      </div>
    </section>
  );

  return (
    <section className={styles.journeyPage}>
      <div className={styles.journeyContent}>
        <ParchmentSheet>
          <div className="space-y-10 sm:space-y-12">
            <JourneyGreeting
              completedLessons={journey.data.progress.completedLessons}
              currentLessonStatus={
                journey.data.kind === "ready" ? journey.data.currentLesson.status : undefined
              }
              displayName={profile.data.display_name}
              firstVisit={welcome === "1"}
              journeyComplete={journey.data.kind === "complete"}
              totalLessons={journey.data.progress.totalDays}
            />

            <NextStepPanel
              aside={
                journey.data.kind === "ready" ? (
                  <WhyThisMatters text={journey.data.currentLesson.whyItMatters} />
                ) : undefined
              }
              selection={nextStepSelection}
              visual={
                journey.data.kind === "ready" &&
                nextStepSelection.primary.route ===
                  `/lessons/${journey.data.currentLesson.dayNumber}`
                  ? lessonVisuals[journey.data.currentLesson.dayNumber]
                  : undefined
              }
            />

            {showCompletionArrival ? (
              <LessonCompletionArrival
                completedLessons={journey.data.progress.completedLessons}
                dayNumber={completedDay}
                journeyComplete={journey.data.kind === "complete"}
              />
            ) : null}

            {thisWeek}

            {supportTools}

            {journey.data.kind === "complete" ? (
              <JourneyCompleteState journey={journey.data} />
            ) : null}

            <footer className="flex flex-col items-start gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-xl text-sm leading-6 text-muted-foreground">
                Want to revisit the short introduction? Previewing it will not change your saved
                starting preference or learning progress.
              </p>
              <Link
                className={buttonVariants({ fullWidth: false, size: "sm", variant: "secondary" })}
                href="/onboarding?mode=preview"
              >
                Preview onboarding
              </Link>
            </footer>
          </div>
        </ParchmentSheet>
      </div>
    </section>
  );
}
