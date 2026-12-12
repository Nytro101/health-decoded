# Sidebar navigation redesign

## Intent

Replace the top header bar and the phone bottom tab bar with one left sidebar. Every item gets a
small animation so the navigation feels alive. The sidebar opens on every launch, so people learn
it exists, and they can close it themselves.

## What the person decided

- No top header bar. Only the "Health Decoded" logo stays, top-left. On hover it lifts slightly and
  glows.
- A three-line menu button sits to the left of the logo, with no divider line between them. It
  opens and closes the sidebar, which slides in from the left.
- The sidebar is open on every launch. Closing it is manual.
- The logo, the menu button and the sidebar are hidden on individual lessons (`/lessons/[day]`)
  and individual stories (`/stories/[slug]`).
- Items and animations:
  - Search: magnifying glass.
  - Journey: a dotted trail draws itself, then an X is crossed at its end.
  - Caregiver: a heart that throbs slowly.
  - Progress: the live percentage, counting up to the current value.
  - Stories: a book whose page flips.
  - Resources: a brain shown as a soft outline that is constantly redrawn with dark lines. It has
    an arrow. Clicking it expands downward to show Glossary and Articles.
  - Profile and Log out are pinned at the bottom.
- Use open-source animations where they exist; design the rest when nothing open source fits.
- The top background may change, as long as the result looks professional and fits the sidebar.

## Approaches considered

1. **Overlay drawer everywhere.** Simple, but if it is open on launch it covers the page on
   desktop.
2. **Docked on wide screens, overlay on narrow screens (chosen).** On desktop (≥ 64rem) an open
   sidebar pushes the page right, so being open on launch never hides content. On phones and
   tablets it overlays the page with a dimmed backdrop and closes on Esc, a backdrop tap, or
   navigation.
3. **Icon rail that collapses to icons.** Not what the sketch shows.

## Design calls (mine)

- "Every launch" means each new browser session: the sidebar starts open and remembers a manual
  close (in `sessionStorage`) until the tab session ends. On phones it also closes after you pick a
  destination, so the page is visible.
- The logo and the menu button are pinned top-left (`position: fixed`) on a soft blurred pill that
  matches the cream background. When the sidebar is open they act as its header.
- Animations: the Search, Menu and Profile icons come from `lucide-animated` (MIT, Motion based).
  Nothing open source matched the trail-to-X, book flip, brain redraw or slow throb, so those are
  built with Motion (`framer-motion`, already a dependency) on Lucide's ISC-licensed paths. The
  count-up uses Motion's `animate`. Every animation stops when reduce motion is on (the app setting
  or the OS setting).
- Live progress comes from a new `GET /api/progress/summary` endpoint (the same data as the
  Progress page). It is fetched when the app opens, after each navigation and when the window
  regains focus.
- Glossary is no longer a top-level item; it lives under Resources. "Articles" goes to `/resources`.
- The AI tutor button keeps its current place. Its phone offset drops, because the bottom tab bar
  is gone.
- Log out reuses the existing `logoutAction` server action.

## Non-goals

- No changes to the content of the Resources or Glossary pages.
- No changes to the landing page's public header.
