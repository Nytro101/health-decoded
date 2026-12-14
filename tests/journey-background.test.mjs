import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const [page, styles, sheet, outline] = await Promise.all([
  read("app/(app)/journey/page.tsx"),
  read("features/journeys/components/journey-page.module.css"),
  read("features/journeys/components/parchment-sheet.tsx"),
  read("features/journeys/lib/wavy-outline.ts"),
]);

test("journey uses a lightweight doodled backdrop like Stories, without blocking content", async () => {
  const artwork = new URL("../public/journey/journey-page-background-v8.webp", import.meta.url);
  assert.ok((await stat(artwork)).size < 250_000);
  assert.match(styles, /journey-page-background-v8\.webp/);
  assert.doesNotMatch(styles, /animation:|filter:/);
  assert.match(styles, /background-size:\s*100% auto/);
  assert.match(styles, /background-position:\s*center top/);
  assert.match(styles, /pointer-events:\s*none/);
});

test("journey background is full-bleed while page content remains centered and readable", () => {
  assert.match(page, /className=\{styles\.journeyPage\}/);
  assert.match(page, /styles\.journeyContent/);
  assert.match(styles, /\.journeyPage\s*\{[\s\S]*width:\s*100vw/);
  assert.match(styles, /\.journeyContent\s*\{[\s\S]*max-width:/);
  assert.match(styles, /@media \(max-width: 48rem\)[\s\S]*--journey-gutter:/);
  assert.doesNotMatch(styles, /\.journeyContent::before/);
});

test("journey content sits on translucent parchment with a smooth wavy edge", async () => {
  assert.match(page, /<ParchmentSheet>/);
  assert.match(sheet, /fillOpacity="0\.[0-6]\d*"/);
  assert.doesNotMatch(sheet, /Gradient|feTurbulence/);
  assert.match(sheet, /ResizeObserver/);
  assert.match(sheet, /aria-hidden="true"/);
  assert.match(styles, /\.parchment\s*\{[\s\S]*background-color:\s*rgb\(251 243 226 \/ 0\.[0-6]\d*\)/);

  const { wavyOutline } = await import("../features/journeys/lib/wavy-outline.ts");
  const first = wavyOutline(800, 1200);
  assert.equal(first, wavyOutline(800, 1200));
  assert.match(first, /^M[\d.]+ [\d.]+(C[\d. -]+)+Z$/);
  assert.equal(wavyOutline(10, 10), "");
  assert.match(outline, /Math\.round\(length \/ wavelength\)/);
  assert.doesNotMatch(outline, /random/i);
});
