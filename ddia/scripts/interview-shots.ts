import { readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";

const [base, ...ids] = process.argv.slice(2);
const cache = join(homedir(), "Library/Caches/ms-playwright");
const build = readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell-")).sort().at(-1)!;
const browser = await chromium.launch({ executablePath: join(cache, build, "chrome-headless-shell-mac-arm64/chrome-headless-shell") });
const out = new URL("../shots/", import.meta.url).pathname;
let bad = 0;
for (const id of ids)
  for (const lang of ["en", "ja"])
    for (const width of [1280, 420]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      await page.addInitScript((l) => { localStorage.clear(); localStorage.setItem("lang", l); }, lang);
      await page.goto(`${base}/#${id}`, { waitUntil: "networkidle" });
      const card = page.locator(".interview");
      const n = await card.locator(".interview-item").count();
      const hiddenBefore = await card.locator(".interview-answer").count();
      await card.locator(".interview-draft").first().fill("draft");
      for (const b of await card.locator(".interview-toggle").all()) await b.click();
      await page.waitForTimeout(400);
      const shown = await card.locator(".interview-answer").count();
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth > window.innerWidth ||
          [...document.querySelectorAll(".interview-answer, .interview-answer li, .interview-q")].some((el) => el.scrollWidth > el.clientWidth + 1) ||
          [...document.querySelectorAll<SVGTextElement>(".idg text[data-max]")].some((el) => el.getBBox().width > Number(el.dataset.max) + 1) ||
          [...document.querySelectorAll(".idg")].some((fig) => fig.querySelector("svg")!.getBoundingClientRect().width > fig.clientWidth + 1),
      );
      const name = `${id.replace("/", "_")}-interview-${lang}-${width}.png`;
      await card.screenshot({ path: out + name });
      const diagrams = await card.locator(".idg").count();
      const ok = n >= 3 && hiddenBefore === 0 && shown === n && !overflow && errors.length === 0;
      if (!ok) bad++;
      console.log(`${ok ? "ok  " : "FAIL"} ${name} questions=${n} diagrams=${diagrams} hiddenBefore=${hiddenBefore === 0} opened=${shown} overflow=${overflow} errors=${errors.join(" | ")}`);
      await page.close();
    }
await browser.close();
process.exit(bad ? 1 : 0);
