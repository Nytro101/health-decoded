import "server-only";

import { unstable_noStore as noStore } from "next/cache";

import { getAuthenticatedUser } from "@/features/auth/services/auth.server";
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

/**
 * Everything on the "This week" panel comes from something the learner actually did:
 * measured active time, lessons completed, resources opened, questions answered by the AI guide,
 * practice games finished, and definitions read on screen.
 */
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
  const [activityDays, learningTime, lessons, resourceOpens, events] = await Promise.all([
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
      .select("journey_lesson_id, completed_at")
      .eq("status", "completed")
      .gte("completed_at", since),
    database
      .from("user_resource_opens")
      .select("opened_at")
      .eq("user_id", user.data.id)
      .gte("opened_at", since),
    database
      .from("user_learning_events")
      .select("event_type, item_key, occurred_at")
      .eq("user_id", user.data.id)
      .gte("occurred_at", since),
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

  const eventsThisWeek = (type: string) =>
    events.data?.filter((row) => row.event_type === type && inWeek(row.occurred_at)) ?? [];

  return ok({
    days: buildLearningWeek(today, new Set(activityDays.data.map((row) => row.activity_date))),
    stats: {
      minutesSpent: countOrNull(learningTime, "minutes", (rows) =>
        Math.floor(rows.reduce((total, row) => total + row.active_seconds, 0) / 60),
      ),
      lessonsLearned: countOrNull(
        lessons,
        "lessons",
        (rows) =>
          new Set(
            rows.filter((row) => inWeek(row.completed_at)).map((row) => row.journey_lesson_id),
          ).size,
      ),
      questionsAsked: countOrNull(
        events,
        "questions",
        () => eventsThisWeek("question_asked").length,
      ),
      resourcesChecked: countOrNull(
        resourceOpens,
        "resources",
        (rows) => rows.filter((row) => inWeek(row.opened_at)).length,
      ),
      gamesPlayed: countOrNull(events, "games", () => eventsThisWeek("game_played").length),
      wordsDefined: countOrNull(
        events,
        "words",
        () => new Set(eventsThisWeek("word_defined").map((row) => row.item_key)).size,
      ),
    },
  });
}
