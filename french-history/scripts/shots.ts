import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { readdirSync } from "node:fs";
import { chromium } from "playwright-core";

const [base = "http://localhost:5180", ...ids] = process.argv.slice(2);
if (ids.length === 0) {
  console.error("usage: bun scripts/shots.ts <base-url> <lesson-id>...");
  process.exit(2);
}

const cache = join(homedir(), "Library/Caches/ms-playwright");
const build = readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell-")).sort().at(-1);
if (!build) throw new Error(`no chromium_headless_shell build in ${cache}`);
const executablePath = join(cache, build, "chrome-headless-shell-mac-arm64/chrome-headless-shell");

const out = new URL("../shots/", import.meta.url).pathname;
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ executablePath });
let failures = 0;
for (const id of ids)
  for (const lang of ["en", "ja"] as const)
    for (const width of [1280, 420]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const errors: string[] = [];
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      page.on("pageerror", (e) => errors.push(e.message));
      await page.addInitScript((l) => localStorage.setItem("lang", l), lang);
      await page.goto(`${base}/#${id}`, { waitUntil: "networkidle" });
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 50));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(800);
      const title = await page.title();
      if (!["France, from Gaul to the Revolution", "フランスの歴史 ガリアから革命まで"].includes(title)) throw new Error(`${base} serves "${title}", not this course`);
      const report = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        broken: [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src),
      }));
      const file = join(out, `${id}-${lang}-${width}.png`);
      await page.screenshot({ path: file, fullPage: true });
      const bad = report.overflow > 0 || report.broken.length > 0 || errors.length > 0;
      if (bad) failures++;
      console.log(
        `${bad ? "FAIL" : "ok  "} ${id} ${lang} ${width}px` +
          (report.overflow > 0 ? ` overflow=${report.overflow}px` : "") +
          (report.broken.length ? ` broken=${report.broken.join(",")}` : "") +
          (errors.length ? ` errors=${JSON.stringify(errors)}` : "") +
          ` -> ${file}`,
      );
      await page.close();
    }
await browser.close();
process.exit(failures ? 1 : 0);
