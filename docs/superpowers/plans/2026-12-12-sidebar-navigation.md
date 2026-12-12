# Sidebar Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the top header and the phone bottom tab bar with a left sidebar of animated items, opened by a menu button beside a floating logo.

**Architecture:** The pure rules (which routes hide the chrome, the open-on-launch state, the progress summary shape) live in `lib/sidebar-navigation.ts` and are unit tested. `components/layout/sidebar/` holds the client components: the brand cluster, the sidebar and one file of item animations. `AppShell` renders them instead of `AppHeader` and `BottomNavigation`. A small API route serves live progress.

**Tech Stack:** Next.js 15 App Router, React 19, CSS Modules, `framer-motion` 12 (existing), `lucide-animated` + `motion` 12 (new, MIT), node:test.

**Spec:** `docs/superpowers/specs/2026-12-12-sidebar-navigation-design.md`

## Global Constraints

- Desktop breakpoint for the docked sidebar: `64rem`.
- Session storage key: `hd.sidebar.closed` (value `"1"` once closed manually).
- Hidden on `/lessons/<anything>` and `/stories/<slug>`; still shown on `/stories`.
- Every animation stops under `data-reduced-motion="true"` or `prefers-reduced-motion: reduce`.
- Keep existing accessible names: "Primary navigation", "Skip to main content".

## Review Focus

- A first visit with no session storage → the sidebar is open; after a manual close and a reload → it stays closed.
- `/stories` (the index) keeps the sidebar; `/stories/marcus` hides it.
- Progress fetch fails or the user is signed out → the item shows "—" and never throws.
- A phone-width overlay closes on Esc, on a backdrop tap and on navigation.
- The Resources expander opens automatically when the current page is `/glossary` or `/resources`.

---

### Task 1: Pure sidebar rules and progress endpoint

**Files:**
- Create: `lib/sidebar-navigation.ts`, `app/api/progress/summary/route.ts`
- Test: `tests/sidebar-navigation.test.mjs`

**Interfaces:**
- Produces: `isChromelessPath(pathname: string): boolean`; `SIDEBAR_CLOSED_KEY = "hd.sidebar.closed"`; `initialSidebarOpen(stored: string | null): boolean`; `type ProgressSummary = { percentage: number; completed: number; total: number }`; `toProgressSummary(vm: { percentage: number; completedLessons: number; totalLessons: number }): ProgressSummary` (clamps the percentage to 0–100 and rounds it); `GET /api/progress/summary` → 200 `ProgressSummary` with `Cache-Control: no-store`, or 503 `{ error }`.

- [ ] Test: `isChromelessPath("/lessons/3") === true`, `("/stories/marcus") === true`, `("/stories") === false`, `("/journey") === false`; `initialSidebarOpen(null) === true`, `("1") === false`; `toProgressSummary({percentage: 61.6, completedLessons: 8, totalLessons: 13})` deep-equals `{percentage: 62, completed: 8, total: 13}`; a percentage of 140 clamps to 100.
- [ ] Run `node --no-warnings --experimental-strip-types --test tests/sidebar-navigation.test.mjs` → FAIL.
- [ ] Implement. The route uses `getProgressData()` and `toProgressSummary`.
- [ ] Run → PASS. Commit.

### Task 2: Sidebar, brand cluster and animations; wire into the shell

**Files:**
- Create: `components/layout/sidebar/app-sidebar.tsx`, `components/layout/sidebar/sidebar-icons.tsx`, `components/layout/sidebar/app-sidebar.module.css`
- Modify: `components/layout/app-shell.tsx`, `lib/routes.ts` (Glossary moves under Resources), `app/globals.css` (remove the bottom-bar offsets), the tests that assert the old header and bottom bar
- Delete: `components/layout/app-header.*`, `components/layout/bottom-navigation.*`, plus `mobile-layout.tsx` and `desktop-layout.tsx` if nothing else uses them
- Test: `tests/sidebar-navigation.test.mjs`

**Interfaces:**
- Consumes: Task 1 exports.
- Produces: `<AppSidebar preferences? routes />`, which renders the brand cluster, the sidebar and the backdrop and sets `data-sidebar-open` on `<html>` for the desktop content offset. `SearchCommand` gains an optional `variant?: "header" | "sidebar"` prop.
- Icons in `sidebar-icons.tsx`: `JourneyTrailIcon`, `ThrobbingHeartIcon`, `FlippingBookIcon`, `RedrawingBrainIcon`, `ProgressCountUp({ value: number | null })`, plus the `lucide-animated` `SearchIcon`, `MenuIcon` and `UserIcon`.

- [ ] Source-contract tests: the shell imports `AppSidebar` and no longer imports `AppHeader` or `BottomNavigation`; the sidebar contains `aria-label="Primary navigation"`, `logoutAction`, `/glossary`, `/resources` and `SIDEBAR_CLOSED_KEY`; the CSS module has a `prefers-reduced-motion` block. Run → FAIL.
- [ ] Implement. Update the existing tests that referenced the deleted files so they read the new sidebar file.
- [ ] Run `npm test`, `npm run typecheck`, `npm run lint` → PASS. Commit.

### Task 3: Visual verification

- [ ] Render the sidebar in Chromium through a preview harness at desktop and phone widths. Check that it is open on launch, that the menu button toggles it, the hover states, the Resources expander and that the logo hides on a lesson path. Fix anything that is off. Commit and push.
