import type { WeekDay } from "@/features/journeys/lib/learning-week";

export type JourneyWeekStats = {
  minutesSpent: number;
  lessonsLearned: number;
  questionsAsked: number;
  resourcesChecked: number;
  gamesPlayed: number;
  wordsDefined: number;
};

export type JourneyWeek = {
  days: WeekDay[];
  stats: JourneyWeekStats;
};
