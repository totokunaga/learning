import { homedir } from "node:os";
import { join } from "node:path";
import { readdirSync } from "node:fs";
import { chromium } from "playwright-core";
const cache = join(homedir(), "Library/Caches/ms-playwright");
const build = readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell-")).sort().at(-1)!;
const browser = await chromium.launch({ executablePath: join(cache, build, "chrome-headless-shell-mac-arm64/chrome-headless-shell") });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
let n = 0;
page.on("console", (m) => m.type() === "error" && n++);
await page.goto(`http://localhost:5191/#materials`, { waitUntil: "networkidle" });
await page.waitForTimeout(800);
const steps: [string, number, number][] = [["ssd", 1, 1], ["ssd", 1, 2], ["ssd", 1, 4], ["cmp", 2, 1], ["cmp", 2, 2], ["cmp", 2, 3], ["cmp", 2, 0]];
for (const [name, s, k] of steps) {
  const before = n;
  await page.locator(".stage").nth(s).locator(".mat-pill").nth(k).click();
  await page.waitForTimeout(1500);
  console.log(name, k, "errors:", n - before);
}
await browser.close();
