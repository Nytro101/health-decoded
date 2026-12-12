import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  SIDEBAR_CLOSED_KEY,
  initialSidebarOpen,
  isChromelessPath,
  toProgressSummary,
} from "../lib/sidebar-navigation.ts";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("lessons and individual stories hide the logo and sidebar", () => {
  assert.equal(isChromelessPath("/lessons/3"), true);
  assert.equal(isChromelessPath("/stories/marcus"), true);
  assert.equal(isChromelessPath("/stories"), false);
  assert.equal(isChromelessPath("/stories/"), false);
  assert.equal(isChromelessPath("/journey"), false);
  assert.equal(isChromelessPath("/resources"), false);
});

test("the sidebar opens on launch until it is closed manually", () => {
  assert.equal(SIDEBAR_CLOSED_KEY, "hd.sidebar.closed");
  assert.equal(initialSidebarOpen(null), true);
  assert.equal(initialSidebarOpen("1"), false);
});

test("progress summary rounds and clamps the live percentage", () => {
  assert.deepEqual(toProgressSummary({ percentage: 61.6, completedLessons: 8, totalLessons: 13 }), {
    percentage: 62,
    completed: 8,
    total: 13,
  });
  assert.equal(
    toProgressSummary({ percentage: 140, completedLessons: 1, totalLessons: 1 }).percentage,
    100,
  );
  assert.equal(
    toProgressSummary({ percentage: Number.NaN, completedLessons: 0, totalLessons: 0 }).percentage,
    0,
  );
});

test("progress summary endpoint never caches and reports failures", async () => {
  const route = await read("app/api/progress/summary/route.ts");
  assert.match(route, /getProgressData/);
  assert.match(route, /no-store/);
  assert.match(route, /status: 503/);
});

test("the shell renders the sidebar instead of the old header and bottom tab bar", async () => {
  const [shell, sidebar, sidebarStyles, iconStyles] = await Promise.all([
    read("components/layout/app-shell.tsx"),
    read("components/layout/sidebar/app-sidebar.tsx"),
    read("components/layout/sidebar/app-sidebar.module.css"),
    read("components/layout/sidebar/sidebar-icons.module.css"),
  ]);
  assert.match(shell, /<SidebarLayout preferences=\{preferences\} routes=\{routes\}>/);
  assert.doesNotMatch(shell, /AppHeader|BottomNavigation/);

  assert.match(sidebar, /aria-label="Primary navigation"/);
  assert.match(sidebar, /aria-controls="app-sidebar"/);
  assert.match(sidebar, /SIDEBAR_CLOSED_KEY/);
  assert.match(sidebar, /isChromelessPath\(pathname\)/);
  assert.match(sidebar, /<form action=\{logoutAction\}>/);
  assert.match(sidebar, /<SearchCommand className=\{styles\.row\}>/);
  assert.match(sidebar, /from "lucide-animated"/);
  assert.match(sidebar, /\/api\/progress\/summary/);

  assert.match(sidebarStyles, /\.logo:hover[\s\S]*text-shadow[\s\S]*translateY\(-2px\)/);
  assert.match(sidebarStyles, /@media \(min-width: 64rem\)/);
  assert.match(sidebarStyles, /prefers-reduced-motion: reduce/);
  assert.match(iconStyles, /prefers-reduced-motion: reduce/);
  assert.match(iconStyles, /\[data-reduced-motion="true"\] \.heart/);
});

test("the old top header and bottom tab bar are gone", async () => {
  for (const path of [
    "components/layout/app-header.tsx",
    "components/layout/bottom-navigation.tsx",
  ]) {
    await assert.rejects(read(path), `${path} should be removed`);
  }
});
