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
  assert.doesNotMatch(service, /estimated_minutes/);
  assert.match(migration, /least\(\s*p_seconds,/);
  assert.match(migration, /enable row level security/);
  assert.match(milestones, /record_resource_open/);
  assert.match(shell, /<LearningTimeTracker \/>/);
  assert.match(tracker, /visibilityState === "visible"/);
  assert.match(tracker, /idleAfterMs/);
});
