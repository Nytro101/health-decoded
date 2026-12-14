import "server-only";

import { unstable_noStore as noStore } from "next/cache";

import { getAuthenticatedUser } from "@/features/auth/services/auth.server";
import { dayFiveGlossary } from "@/features/glossary/data/day-five-glossary";
import { dayFourGlossary } from "@/features/glossary/data/day-four-glossary";
import { daySevenGlossary } from "@/features/glossary/data/day-seven-glossary";
import { daySixGlossary } from "@/features/glossary/data/day-six-glossary";
import { dayThreeGlossary } from "@/features/glossary/data/day-three-glossary";
import { dayTwoGlossary } from "@/features/glossary/data/day-two-glossary";
import {
  buildLearningWeek,
  calendarDateIn,
  learningWeekDates,
} from "@/features/journeys/lib/learning-week";
import type { JourneyWeek } from "@/features/journeys/types/journey-week";
import { isValidIanaTimezone } from "@/features/streaks/lib/learning-timezone";
import { getServerDatabaseClient } from "@/lib/database/server";
import { unexpectedError } from "@/lib/errors/application-error";
import { createServerLogger } from "@/lib/logging/server";
import { err, ok, type Result } from "@/lib/result/result";

const logger = createServerLogger();

/** Terms each lesson defines, so "words defined" follows the lessons finished this week. */
const glossaryTermsByDay = new Map<number, number>([
  [2, dayTwoGlossary.length],
  [3, dayThreeGlossary.length],
  [4, dayFourGlossary.length],
  [5, dayFiveGlossary.length],
  [6, daySixGlossary.length],
  [7, daySevenGlossary.length],
]);

const gameActivityTypes = ["interactive_story", "explain_it_back"];

export async function getJourneyWeek(timezone: string | null): Promise<Result<JourneyWeek>> {
  noStore();
  const user = await getAuthenticatedUser();
  if (!user.ok) return err(user.error);

  const zone = isValidIanaTimezone(timezone) ? timezone : "UTC";
  const today = calendarDateIn(new Date(), zone);
  const { monday, sunday } = learningWeekDates(today);
  // Query a day either side in UTC, then keep only rows whose local date falls in the week.
  const fromInstant = new Date(`${monday}T00:00:00Z`);
  fromInstant.setUTCDate(fromInstant.getUTCDate() - 1);
  const since = fromInstant.toISOString();
  const inWeek = (instant: string | null) => {
    if (!instant) return false;
    const date = calendarDateIn(new Date(instant), zone);
    return date >= monday && date <= sunday;
  };

  const database = await getServerDatabaseClient();
  const [
    activityDays,
    learningTime,
    lessons,
    questions,
    resourceOpens,
    milestoneActivities,
    lessonGames,
  ] = await Promise.all([
    database
      .from("user_learning_activity_days")
      .select("activity_date")
      .eq("user_id", user.data.id)
      .gte("activity_date", monday)
      .lte("activity_date", sunday),
    database
      .from("user_learning_time_days")
      .select("active_seconds")
      .eq("user_id", user.data.id)
      .gte("activity_date", monday)
      .lte("activity_date", sunday),
    database
      .from("lesson_progress")
      .select("journey_lesson_id, completed_at, journey_lessons!inner(day_number)")
      .eq("status", "completed")
      .gte("completed_at", since),
    database.from("ai_messages").select("created_at").eq("role", "user").gte("created_at", since),
    database
      .from("user_resource_opens")
      .select("opened_at")
      .eq("user_id", user.data.id)
      .gte("opened_at", since),
    database
      .from("user_milestone_activity_progress")
      .select("activity_type, completed_at")
      .eq("user_id", user.data.id)
      .gte("completed_at", since),
    database
      .from("activity_progress")
      .select("completed_at")
      .eq("status", "completed")
      .gte("completed_at", since),
  ]);

  if (activityDays.error) {
    logger.error("journey_week.activity_days_unavailable");
    return err(unexpectedError());
  }

  /** A stat whose source failed shows as unknown rather than a misleading zero. */
  const countOrNull = <Row>(
    response: { data: Row[] | null; error: { code?: string } | null },
    name: string,
    count: (rows: Row[]) => number,
  ) => {
    if (response.error || !response.data) {
      logger.error("journey_week.stat_unavailable", {
        stat: name,
        error_code: response.error?.code,
      });
      return null;
    }
    return count(response.data);
  };

  const lessonsThisWeek = lessons.data?.filter((row) => inWeek(row.completed_at)) ?? [];

  return ok({
    days: buildLearningWeek(today, new Set(activityDays.data.map((row) => row.activity_date))),
    stats: {
      minutesSpent: countOrNull(learningTime, "minutes", (rows) =>
        Math.floor(rows.reduce((total, row) => total + row.active_seconds, 0) / 60),
      ),
      lessonsLearned: countOrNull(
        lessons,
        "lessons",
        () => new Set(lessonsThisWeek.map((row) => row.journey_lesson_id)).size,
      ),
      questionsAsked: countOrNull(
        questions,
        "questions",
        (rows) => rows.filter((row) => inWeek(row.created_at)).length,
      ),
      resourcesChecked: countOrNull(
        resourceOpens,
        "resources",
        (rows) => rows.filter((row) => inWeek(row.opened_at)).length,
      ),
      gamesPlayed:
        lessonGames.error || milestoneActivities.error
          ? null
          : lessonGames.data.filter((row) => inWeek(row.completed_at)).length +
            milestoneActivities.data.filter(
              (row) => inWeek(row.completed_at) && gameActivityTypes.includes(row.activity_type),
            ).length,
      wordsDefined: countOrNull(lessons, "words", () =>
        lessonsThisWeek.reduce(
          (total, row) => total + (glossaryTermsByDay.get(row.journey_lessons.day_number) ?? 0),
          0,
        ),
      ),
    },
  });
}
