import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const [page, styles, journeyStyles, experience] = await Promise.all([
  read("app/(app)/progress/page.tsx"),
  read("features/progress/components/progress-page.module.css"),
  read("features/progress/components/journey-progress-experience.module.css"),
  read("features/progress/components/journey-progress-experience.tsx"),
]);

test("progress uses a soft, original doodled backdrop like Journey", async () => {
  const artwork = new URL("../public/progress/progress-page-background-v5.webp", import.meta.url);
  assert.ok((await stat(artwork)).size < 250_000);
  assert.match(styles, /url\("\/progress\/progress-page-background-v5\.webp"\)/);
  assert.match(styles, /background-position:\s*center top/);
  assert.match(styles, /background-repeat:\s*repeat-y/);
  assert.match(styles, /background-size:\s*100% auto/);
  assert.doesNotMatch(page, /progressBackdrop|next\/image/);
});

test("progress artwork fills the viewport without distortion or blocked interaction", () => {
  assert.match(styles, /\.progressPage\s*\{[\s\S]*width:\s*100vw/);
  assert.match(styles, /\.progressPage::before\s*\{[\s\S]*inset:\s*0/);
  assert.match(styles, /\.progressPage::before\s*\{[\s\S]*pointer-events:\s*none/);
  assert.match(styles, /\.progressContent\s*\{[\s\S]*max-width:\s*74rem/);
  // Flat background, no gradient veil over the content.
  assert.doesNotMatch(styles, /gradient/);
  assert.doesNotMatch(styles, /background-size:\s*100% 100%/);
});

test("progress overview offers a direct, accessible route to milestones", () => {
  assert.match(page, /<h1 className=\{styles\.progressTitle\}>Your progress<\/h1>/);
  assert.match(styles, /\.progressTitle::after/);
  assert.match(experience, /href="\/milestones"/);
  assert.match(experience, /View milestones/);
  assert.match(experience, /aria-label="View all milestones"/);
  assert.match(journeyStyles, /\.pillLink:focus-visible/);
});

test("progress follows the sketch: overview box, continue row, and a branching learning record", () => {
  assert.match(experience, /Your \{data\.totalLessons\}-day journey/);
  assert.match(experience, /Learning XP/);
  assert.match(experience, /Continue your journey/);
  assert.match(experience, /Your learning record/);
  assert.match(experience, /Follow the path, revisit completed lessons, or open what comes next\./);
  assert.match(experience, /className=\{styles\.leader\}/);
  assert.match(experience, /LockKeyhole/);
  assert.match(experience, /<TreeTrunk className=\{styles\.trunk\} group="phase" \/>/);
  assert.match(experience, /<TreeTrunk className=\{styles\.subTrunk\} group="lesson" \/>/);
  assert.match(experience, /<TreeArrow className=\{styles\.branch\} group="lesson" \/>/);
  assert.match(journeyStyles, /\.leader\s*\{[^}]*border-top:\s*2px dotted/);
  assert.match(journeyStyles, /prefers-reduced-motion: reduce/);
});

test("learning phase toggles replace the full-row focus overlay with a compact indicator", () => {
  assert.match(
    journeyStyles,
    /\.phaseButton:focus-visible\s*\{[^}]*box-shadow:\s*none;[^}]*outline:\s*none;/,
  );
  assert.match(journeyStyles, /\.phaseButton:focus-visible \.phaseTitle\s*\{[^}]*text-decoration:/);
  assert.match(journeyStyles, /\.phaseButton:focus-visible \.chevron\s*\{[^}]*outline:\s*2px/);
});
