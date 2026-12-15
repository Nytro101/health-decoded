import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const [page, styles] = await Promise.all([
  read("app/(app)/journey/page.tsx"),
  read("features/journeys/components/journey-page.module.css"),
]);

test("journey uses a lightweight doodled backdrop like Stories, without blocking content", async () => {
  const artwork = new URL("../public/journey/journey-page-background-v12.webp", import.meta.url);
  assert.ok((await stat(artwork)).size < 250_000);
  assert.match(styles, /journey-page-background-v12\.webp/);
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
