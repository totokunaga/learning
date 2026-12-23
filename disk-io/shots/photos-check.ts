import { readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";
const cache = join(homedir(), "Library/Caches/ms-playwright");
const build = readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell-")).sort().at(-1)!;
const browser = await chromium.launch({ executablePath: join(cache, build, "chrome-headless-shell-mac-arm64/chrome-headless-shell") });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
for (const id of ["blocks", "speed"]) {
  await page.goto(`http://localhost:5193/#${id}`, { waitUntil: "networkidle" });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  for (const img of await page.locator(".photo img").all()) {
    await img.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    console.log(id, await img.evaluate((i: HTMLImageElement) => `${i.getAttribute("src")} ${i.naturalWidth}x${i.naturalHeight}`));
  }
}
await browser.close();
