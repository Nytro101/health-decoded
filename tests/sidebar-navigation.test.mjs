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
  assert.match(iconStyles, /\[data-reduced-motion="true"\] \.glyph \*/);
});

test("the old top header and bottom tab bar are gone", async () => {
  for (const path of [
    "components/layout/app-header.tsx",
    "components/layout/bottom-navigation.tsx",
  ]) {
    await assert.rejects(read(path), `${path} should be removed`);
  }
});

test("review fix: the public header keeps a stylesheet that exists", async () => {
  const header = await read("components/layout/public-header.tsx");
  const match = header.match(/import \w+ from "@\/(components\/layout\/[\w-]+\.module\.css)"/);
  assert.ok(match, "public header imports its own module stylesheet");
  assert.match(await read(match[1]), /\.appHeader/);
});

test("review fix: a closed sidebar is applied before first paint, without a slide", async () => {
  const [shell, styles, sidebar] = await Promise.all([
    read("components/layout/app-shell.tsx"),
    read("components/layout/sidebar/app-sidebar.module.css"),
    read("components/layout/sidebar/app-sidebar.tsx"),
  ]);
  assert.match(shell, /dangerouslySetInnerHTML=\{\{ __html: sidebarBootScript \}\}/);
  assert.match(
    styles,
    /:global\(html\[data-sidebar-closed\]\) \.frame:not\(\[data-ready\]\) \.sidebar/,
  );
  assert.match(sidebar, /requestAnimationFrame\(\(\) => setReady\(true\)\)/);
});

test("review fix: the lesson progress bar sticks to the very top now the header is gone", async () => {
  const player = await read("features/lessons/components/standard-lesson-player.tsx");
  assert.doesNotMatch(player, /top-\[4\.5rem\]/);
  assert.match(player, /sticky top-0/);
});

test("review fix: Esc inside search does not also close the sidebar", async () => {
  const search = await read("features/universal-search/components/search-command.tsx");
  assert.match(
    search,
    /event\.key === "Escape"\) \{\s*event\.preventDefault\(\);\s*event\.stopPropagation\(\);/,
  );
  const sidebar = await read("components/layout/sidebar/app-sidebar.tsx");
  assert.match(sidebar, /event\.defaultPrevented/);
});

test("review fix: the phone overlay manages focus like a dialog", async () => {
  const sidebar = await read("components/layout/sidebar/app-sidebar.tsx");
  assert.match(sidebar, /aria-modal=\{overlay \|\| undefined\}/);
  assert.match(sidebar, /menuButtonRef\.current\?\.focus\(\)/);
  assert.match(sidebar, /inert=\{\(overlay && open\) \|\| undefined\}/);
});

test("review fix: caregiver pages clear the floating logo", async () => {
  const styles = await read("features/caregiver/styles/caregiver-landing.module.css");
  assert.match(styles, /padding-block-start: calc\(var\(--shell-top-inset, 2rem\) \+ 0\.75rem\)/);
});

test("sidebar uses hand-drawn symbols on flat, edge-attached liquid glass with no side lines", async () => {
  const [icons, sidebarStyles] = await Promise.all([
    read("components/layout/sidebar/sidebar-icons.tsx"),
    read("components/layout/sidebar/app-sidebar.module.css"),
  ]);
  for (const name of [
    "SearchIcon",
    "JourneyIcon",
    "CaregiverIcon",
    "ProgressIcon",
    "StoriesIcon",
    "ResourcesIcon",
    "ProfileIcon",
    "LogoutIcon",
  ]) {
    assert.match(icons, new RegExp(`export function ${name}\\(`));
  }
  assert.doesNotMatch(icons, /<img|\.webp/);
  assert.match(sidebarStyles, /\.sidebar \{[\s\S]*?backdrop-filter: blur/);
  assert.match(sidebarStyles, /\.sidebar \{[\s\S]*?border-radius: 0 2rem 2rem 0;[\s\S]*?left: 0;/);
  assert.doesNotMatch(sidebarStyles, /\.row\[data-active\]::before/);
  assert.doesNotMatch(sidebarStyles, /\.subList::before/);
});

test("logo-only top bar is separate from the menu button, sidebar is wide sage glass", async () => {
  const source = await readFile(
    new URL("../components/layout/sidebar/app-sidebar.tsx", import.meta.url),
    "utf8",
  );
  const styles = await readFile(
    new URL("../components/layout/sidebar/app-sidebar.module.css", import.meta.url),
    "utf8",
  );
  const topBar = source.match(
    /<header className=\{cn\("safe-area-top", styles\.topBar\)\}>([\s\S]*?)<\/header>/,
  );
  assert.ok(topBar, "top bar header exists");
  assert.match(topBar[1], /<BrandLogo/);
  assert.doesNotMatch(topBar[1], /menuButton|MenuIcon|button/);
  assert.match(styles, /--sidebar-width: 20rem;/);
  assert.match(styles, /\.sidebar \{[\s\S]*?top: var\(--bar-height\);/);
  assert.doesNotMatch(styles, /rgb\(250 243 234|rgb\(255 250 243/);
});
