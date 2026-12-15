import assert from "node:assert/strict";
import test from "node:test";

import { getStoryUnlocks, getUnlockedStorySlugs } from "../features/stories/lib/story-unlocks.ts";

const slugs = ["marcus", "asha", "nora", "devon"];

test("only the first story is open before anything is finished", () => {
  assert.deepEqual([...getUnlockedStorySlugs(slugs, {})], ["marcus"]);
});

test("finishing a story opens the next one, and only that one", () => {
  const unlocked = getUnlockedStorySlugs(slugs, {
    marcus: { status: "completed" },
    asha: { status: "in-progress" },
  });
  assert.deepEqual([...unlocked], ["marcus", "asha"]);
});

test("every story opens once each earlier story is finished", () => {
  const unlocked = getUnlockedStorySlugs(slugs, {
    marcus: { status: "completed" },
    asha: { status: "completed" },
    nora: { status: "completed" },
  });
  assert.deepEqual([...unlocked], slugs);
});

test("a story the reader already started stays open", () => {
  const unlocked = getUnlockedStorySlugs(slugs, { nora: { status: "in-progress" } });
  assert.deepEqual([...unlocked], ["marcus", "nora"]);
});

test("the next story waits until the day after the one before it was finished", () => {
  const finished = new Date(2026, 11, 14, 9, 30);
  const progress = { marcus: { completionDate: finished.toISOString(), status: "completed" } };

  const sameDay = getStoryUnlocks(slugs, progress, new Date(2026, 11, 14, 23, 59));
  assert.equal(sameDay.get("asha").state, "waiting");
  assert.equal(sameDay.get("asha").opensAt.getTime(), new Date(2026, 11, 15).getTime());
  assert.equal(sameDay.get("nora").state, "locked");

  const nextDay = getStoryUnlocks(slugs, progress, new Date(2026, 11, 15, 0, 0));
  assert.equal(nextDay.get("asha").state, "open");
  assert.equal(nextDay.get("nora").state, "locked");
});

test("finishing every story in one sitting still opens only one more", () => {
  const today = new Date(2026, 11, 14, 12).toISOString();
  const unlocked = getUnlockedStorySlugs(
    slugs,
    {
      marcus: { completionDate: today, status: "completed" },
      asha: { completionDate: today, status: "completed" },
    },
    new Date(2026, 11, 14, 18),
  );
  assert.deepEqual([...unlocked], ["marcus", "asha"]);
});
