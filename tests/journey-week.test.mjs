import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

import { buildLearningWeek, learningWeekDates } from "../features/journeys/lib/learning-week.ts";
import { lessonVisuals } from "../features/journeys/lib/lesson-visuals.ts";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("the learning week runs Monday to Sunday around today", () => {
  const week = learningWeekDates("2026-12-17");
  assert.equal(week.monday, "2026-12-14");
  assert.equal(week.sunday, "2026-12-20");
  assert.equal(week.dates.length, 7);
  assert.equal(learningWeekDates("2026-12-20").monday, "2026-12-14");
  assert.equal(learningWeekDates("2026-12-14").monday, "2026-12-14");
});

test("each day is learned, missed, today, or still ahead", () => {
  const days = buildLearningWeek("2026-12-17", new Set(["2026-12-14", "2026-12-17"]));
  assert.deepEqual(
    days.map((day) => day.state),
    ["learned", "missed", "missed", "learned", "upcoming", "upcoming", "upcoming"],
  );
  assert.equal(buildLearningWeek("2026-12-17", new Set())[3].state, "today");
  assert.deepEqual(
    days.map((day) => day.label),
    ["Mon.", "Tue.", "Wed.", "Thu.", "Fri.", "Sat.", "Sun."],
  );
});

test("every lesson has a real image from the lesson for the Up Next card", async () => {
  for (let day = 1; day <= 14; day += 1) {
    const visual = lessonVisuals[day];
    assert.ok(visual, `day ${day}`);
    assert.ok(visual.alt.length > 20);
    await access(new URL(`../public${visual.src}`, import.meta.url));
  }
});

test("weekly minutes and resource opens come from real tracking, not estimates", async () => {
  const [service, migration, milestones, shell, tracker] = await Promise.all([
    read("features/journeys/services/journey-week.server.ts"),
    read("supabase/migrations/20261214000001_weekly_learning_time_and_resource_opens.sql"),
    read("features/achievements/services/milestones.server.ts"),
    read("components/layout/app-shell.tsx"),
    read("features/journeys/components/learning-time-tracker.tsx"),
  ]);
  assert.match(service, /from\("user_learning_time_days"\)/);
  assert.match(service, /from\("user_resource_opens"\)/);
  assert.doesNotMatch(service, /estimated_minutes|ai_messages|Glossary|activity_progress/);
  assert.match(service, /from\("user_learning_events"\)/);
  assert.match(migration, /least\(\s*p_seconds,/);
  assert.match(migration, /enable row level security/);
  assert.match(milestones, /record_resource_open/);
  assert.match(shell, /<LearningTimeTracker \/>/);
  assert.match(tracker, /visibilityState === "visible"/);
  assert.match(tracker, /idleAfterMs/);
});

test("words, games and questions are counted from real actions without storing content", async () => {
  const [migration, events, tracker, glossaryPage, aiChat, milestones, activities, privacy] =
    await Promise.all([
      read("supabase/migrations/20261214000002_weekly_learning_events_and_retention.sql"),
      read("features/journeys/services/learning-events.server.ts"),
      read("features/journeys/components/definition-read-tracker.tsx"),
      read("features/glossary/components/medical-glossary-page.tsx"),
      read("features/ai/services/ai-chat.server.ts"),
      read("features/achievements/services/milestones.server.ts"),
      read("features/activities/actions/activity.actions.ts"),
      read("app/(public)/privacy/page.tsx"),
    ]);
  // Questions are a bare count: the database refuses any key on them.
  assert.match(migration, /event_type = 'question_asked' and item_key is null/);
  assert.match(migration, /item_key ~ '\^\[a-z0-9\]\[a-z0-9:-\]\{0,79\}\$'/);
  assert.match(migration, /interval '56 days'/);
  assert.match(migration, /revoke insert, update, delete on public\.user_learning_events/);
  assert.match(events, /never anything the learner typed/);
  assert.match(tracker, /dwellMs = 2_500/);
  assert.match(glossaryPage, /data-definition-term=\{entry\.term\}/);
  assert.match(aiChat, /recordLearningEvent\("question_asked"\)/);
  assert.match(milestones, /recordLearningEvent\("game_played", gameKey\)/);
  assert.match(activities, /lesson-activity:/);
  assert.match(privacy, /automatically deleted after eight weeks/);
  for (const day of [
    "two",
    "three",
    "four",
    "five",
    "six",
    "seven",
    "eight",
    "nine",
    "ten",
    "eleven",
    "twelve",
    "thirteen",
  ]) {
    const lesson = await read(`features/lessons/components/day-${day}-experience.tsx`);
    assert.match(lesson, /data-definition-term=\{(entry|item)\.term\}/, day);
  }
});

test("definition keys are public slugs", async () => {
  const { definitionTermKey } = await import("../features/journeys/lib/definition-term-key.ts");
  assert.equal(definitionTermKey("Hypoglycemia (low blood sugar)"), "hypoglycemia-low-blood-sugar");
  assert.equal(definitionTermKey("A1C"), "a1c");
  assert.match(definitionTermKey("x".repeat(200)), /^[a-z0-9][a-z0-9:-]{0,79}$/);
});

test("the calendar hangs from a nail and swings on hover, except with reduced motion", async () => {
  const [calendar, css] = await Promise.all([
    read("features/journeys/components/live-calendar.tsx"),
    read("features/journeys/components/journey-sketch.module.css"),
  ]);
  assert.match(calendar, /calendarNail/);
  assert.match(css, /\.calendarMount:hover \.calendarSwing \{\s*animation: calendar-swing/);
  assert.match(css, /transform-origin: 50% 0/);
  assert.match(
    css,
    /prefers-reduced-motion: reduce\) \{\s*\.calendarMount:hover \.calendarSwing \{\s*animation: none/,
  );
});
