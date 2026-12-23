// Screenshots each .stage of a lesson separately. Usage: bun shots/hw-stages.ts <base> <lesson> <lang> <width>
import { homedir } from "node:os";
import { join } from "node:path";
import { readdirSync } from "node:fs";
import { chromium } from "playwright-core";

const [base, id, lang = "en", width = "1280"] = process.argv.slice(2);
const cache = join(homedir(), "Library/Caches/ms-playwright");
const build = readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell-")).sort().at(-1)!;
const browser = await chromium.launch({ executablePath: join(cache, build, "chrome-headless-shell-mac-arm64/chrome-headless-shell") });
const page = await browser.newPage({ viewport: { width: Number(width), height: 900 } });
page.on("console", (m) => m.type() === "error" && console.log("console error:", m.text()));
await page.addInitScript((l) => localStorage.setItem("lang", l), lang);
await page.goto(`${base}/#${id}`, { waitUntil: "networkidle" });
await page.waitForTimeout(800);
const stages = await page.$$(".stage");
for (const [i, s] of stages.entries()) {
  const file = new URL(`./hw-${id}-${lang}-${width}-stage${i}.png`, import.meta.url).pathname;
  await s.screenshot({ path: file });
  console.log(file);
}
await browser.close();
