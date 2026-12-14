import type { WeekDay } from "@/features/journeys/lib/learning-week";

/** Each stat is null when its source could not be read, so the page never shows a false zero. */
export type JourneyWeekStats = {
  minutesSpent: number | null;
  lessonsLearned: number | null;
  questionsAsked: number | null;
  resourcesChecked: number | null;
  gamesPlayed: number | null;
  wordsDefined: number | null;
};

export type JourneyWeek = {
  days: WeekDay[];
  stats: JourneyWeekStats;
};
