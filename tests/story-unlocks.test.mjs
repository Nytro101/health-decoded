import assert from "node:assert/strict";
import test from "node:test";

import { getUnlockedStorySlugs } from "../features/stories/lib/story-unlocks.ts";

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
