import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const [journeySource, actionRowSource, sidebarSource] = await Promise.all([
  readFile(new URL("../app/(app)/journey/page.tsx", import.meta.url), "utf8"),
  readFile(new URL("../components/shared/action-row.tsx", import.meta.url), "utf8"),
  readFile(new URL("../components/layout/sidebar/app-sidebar.tsx", import.meta.url), "utf8"),
]);

test("the compact Journey support area does not duplicate the caregiver experience", () => {
  assert.doesNotMatch(journeySource, /href="\/caregiver"/);
  assert.doesNotMatch(journeySource, /title="Support Someone You Care About"/);
});

test("shared action rows stay semantic and caregiver remains outside global navigation", () => {
  assert.match(actionRowSource, /import Link from "next\/link"/);
  assert.match(actionRowSource, /<Link[\s\S]*href=\{href\}/);
  assert.match(actionRowSource, /focus-visible:ring/);
  assert.doesNotMatch(sidebarSource, /Support Someone You Care About|\/caregiver/);
});
