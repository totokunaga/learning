import { mkdirSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";

/** Presses every control in every stage, checks for errors and page overflow, and saves each stage as it ends up. */
const [base = "http://localhost:5180", ...ids] = process.argv.slice(2);
const cache = join(homedir(), "Library/Caches/ms-playwright");
const build = readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell-")).sort().at(-1);
if (!build) throw new Error(`no chromium_headless_shell build in ${cache}`);
const browser = await chromium.launch({ executablePath: join(cache, build, "chrome-headless-shell-mac-arm64/chrome-headless-shell") });
const out = new URL("../shots/stages/", import.meta.url).pathname;
mkdirSync(out, { recursive: true });

let failures = 0;
const queue = ids.flatMap((id) => [{ id, lang: "en", width: 1280 }, { id, lang: "ja", width: 420 }]);

async function press({ id, lang, width }: (typeof queue)[number]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript((l) => localStorage.setItem("lang", l), lang);
  await page.goto(`${base}/#${id}`, { waitUntil: "networkidle" });
  let presses = 0;
  let overflow = 0;
  const stages = page.locator(".stage");
  for (let s = 0; s < (await stages.count()); s++) {
    const stage = stages.nth(s);
    for (const slider of await stage.locator("input[type=range]").all()) {
      await slider.focus();
      for (const key of ["Home", "End"]) await page.keyboard.press(key);
      presses += 2;
    }
    for (let round = 0; round < 2; round++)
      for (let b = 0; b < (await stage.locator("button, input[type=checkbox]").count()); b++) {
        const control = stage.locator("button, input[type=checkbox]").nth(b);
        if (!(await control.isEnabled())) continue;
        await control.dispatchEvent("click");
        presses++;
        overflow = Math.max(overflow, await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth));
      }
    await page.waitForTimeout(500);
    await stage.screenshot({ path: join(out, `${id.replace("/", "-")}-${s + 1}-${lang}-${width}.png`) });
  }
  const bad = errors.length > 0 || overflow > 0 || presses === 0;
  if (bad) failures++;
  console.log(`${bad ? "FAIL" : "ok  "} ${id} ${lang} ${width}px ${presses} presses overflow=${overflow} ${errors.join(" | ")}`);
  await page.close();
}

await Promise.all(Array.from({ length: 4 }, async () => { for (let j = queue.shift(); j; j = queue.shift()) await press(j); }));
await browser.close();
process.exit(failures ? 1 : 0);
