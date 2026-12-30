import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { readdirSync } from "node:fs";
import { chromium } from "playwright-core";

const [base = "http://localhost:5180", ...ids] = process.argv.slice(2);
if (ids.length === 0) {
  console.error("usage: bun scripts/shots.ts <base-url> <course>/<lesson-id>...");
  process.exit(2);
}

const cache = join(homedir(), "Library/Caches/ms-playwright");
const build = readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell-")).sort().at(-1);
if (!build) throw new Error(`no chromium_headless_shell build in ${cache}`);
const executablePath = join(cache, build, "chrome-headless-shell-mac-arm64/chrome-headless-shell");

const theme = process.env.THEME ?? "dark";
const out = new URL("../shots/", import.meta.url).pathname;
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ executablePath });
let failures = 0;
type Shot = { id: string; lang: "en" | "ja"; width: number };
const queue: Shot[] = ids.flatMap((id) => (["en", "ja"] as const).flatMap((lang) => [1280, 420].map((width) => ({ id, lang, width }))));

async function shoot({ id, lang, width }: Shot) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript(
    ([l, th]) => {
      localStorage.setItem("lang", l);
      localStorage.setItem("theme", th);
    },
    [lang, theme] as const,
  );
  await page.goto(`${base}/#${id}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 100));
    }
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
    window.scrollTo(0, 0);
  });
  const report = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    broken: [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src),
  }));
  const file = join(out, `${id.replace("/", "-")}-${lang}-${width}-${theme}.png`);
  await page.screenshot({ path: file, fullPage: true });
  const bad = report.overflow > 0 || report.broken.length > 0 || errors.length > 0;
  if (bad) failures++;
  console.log(
    `${bad ? "FAIL" : "ok  "} ${id} ${lang} ${width}px ${theme}` +
      (report.overflow > 0 ? ` overflow=${report.overflow}px` : "") +
      (report.broken.length ? ` broken=${report.broken.join(",")}` : "") +
      (errors.length ? ` errors=${JSON.stringify(errors)}` : "") +
      ` -> ${file}`,
  );
  await page.close();
}

/** Four pages at a time. More would slow each page down and make the waits unreliable. */
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let s = queue.shift(); s; s = queue.shift()) await shoot(s);
  }),
);
await browser.close();
process.exit(failures ? 1 : 0);
