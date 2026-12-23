// Photographs each sealed envelope for the link previews (assets/previews).
// Run after adding or changing a design:
//   1. npm run dev
//   2. npm install --no-save playwright && npx playwright install chromium
//   3. node scripts/make-previews.mjs
import { createRequire } from "node:module";
import { readdirSync } from "node:fs";
import sharp from "sharp";

const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.env.BASE_URL ?? "http://localhost:3000";
const ids = readdirSync("src/designs", { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
for (const id of [...ids, "home"]) {
  await page.goto(`${base}/studio/${id}`, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "nextjs-portal { display: none }" });
  await page.waitForTimeout(400);
  const png = await page.locator("[data-stage]").screenshot();
  const file = id === "home" ? "src/app/opengraph-image.jpg" : `assets/previews/${id}.jpg`;
  await sharp(png).jpeg({ quality: 86, mozjpeg: true }).toFile(file);
  console.log(file);
}
await browser.close();
