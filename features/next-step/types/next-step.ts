export type NextStepRecommendation = {
  id: string;
  type:
    | "continue-lesson"
    | "next-lesson"
    | "myth-check"
    | "appointment-prep"
    | "trusted-resource"
    | "glossary"
    | "concept-practice"
    | "spaced-review";
  title: string;
  /** The bare lesson title, when the recommendation is a lesson. */
  subject?: string;
  reason: string;
  actionLabel: string;
  route: string;
  estimatedMinutes?: number;
  priority: number;
  optional: boolean;
};

export type NextStepSelection = {
  primary: NextStepRecommendation;
};

export type RecommendationProgress = {
  completedLessonCount: number;
  currentLesson: {
    dayNumber: number;
    estimatedMinutes: number;
    status: "not_started" | "in_progress";
    title: string;
  } | null;
  earnedMilestoneIds: ReadonlySet<string>;
  lastDismissed: { id: string; date: string } | null;
  recentCompletedLessonId?: string;
  hasDueSpacedReview?: boolean;
  today: string;
};
