// Scrolls each lesson so lazy images load, then reports any image that failed. Usage: bun shots/hw-images.ts <base> <lesson>...
import { homedir } from "node:os";
import { join } from "node:path";
import { readdirSync } from "node:fs";
import { chromium } from "playwright-core";
const [base, ...ids] = process.argv.slice(2);
const cache = join(homedir(), "Library/Caches/ms-playwright");
const build = readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell-")).sort().at(-1)!;
const browser = await chromium.launch({ executablePath: join(cache, build, "chrome-headless-shell-mac-arm64/chrome-headless-shell") });
for (const id of ids)
  for (const lang of ["en", "ja"]) {
    const page = await browser.newPage({ viewport: { width: 420, height: 900 } });
    await page.addInitScript((l) => localStorage.setItem("lang", l), lang);
    await page.goto(`${base}/#${id}`, { waitUntil: "networkidle" });
    for (let y = 0; y < 12000; y += 600) {
      await page.evaluate((v) => window.scrollTo(0, v), y);
      await page.waitForTimeout(120);
    }
    await page.waitForTimeout(800);
    const r = await page.evaluate(() => [...document.images].map((i) => ({ src: i.src.split("/").pop(), ok: i.complete && i.naturalWidth > 0, w: i.naturalWidth })));
    console.log(id, lang, r.map((x) => `${x.src}:${x.ok ? x.w : "BROKEN"}`).join(" "));
    await page.close();
  }
await browser.close();
