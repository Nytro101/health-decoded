// Renders each named SVG (without extension) to a 2880×5760 PNG beside it.
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1440, height: 2880 },
  deviceScaleFactor: 2,
});
for (const name of process.argv.slice(2)) {
  await page.setContent(`<body style="margin:0">${readFileSync(`${name}.svg`, "utf8")}</body>`);
  await page.screenshot({ clip: { height: 2880, width: 1440, x: 0, y: 0 }, path: `${name}.png` });
}
await browser.close();
