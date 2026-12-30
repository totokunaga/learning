import { mkdirSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";

/** Steps through every animated picture and saves one sheet per lesson with all of its beats, in English at 1280px and Japanese at 420px. */
const [base = "http://localhost:5180", ...ids] = process.argv.slice(2);
const cache = join(homedir(), "Library/Caches/ms-playwright");
const build = readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell-")).sort().at(-1);
if (!build) throw new Error(`no chromium_headless_shell build in ${cache}`);
const browser = await chromium.launch({ executablePath: join(cache, build, "chrome-headless-shell-mac-arm64/chrome-headless-shell") });
const out = new URL("../shots/scenes/", import.meta.url).pathname;
mkdirSync(out, { recursive: true });

let failures = 0;
type View = { id: string; lang: "en" | "ja"; width: number };
/** Each scene is its own job on its own page, so the scenes are filmed side by side. */
type Job = View & { n: number; report: boolean };
const AT_ONCE = 8;

async function pool<A, B>(items: readonly A[], work: (item: A) => Promise<B>): Promise<B[]> {
  const results: B[] = [];
  let next = 0;
  await Promise.all(Array.from({ length: AT_ONCE }, async () => { while (next < items.length) { const i = next++; results[i] = await work(items[i]!); } }));
  return results;
}

async function open({ id, lang, width }: View) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.addInitScript((l) => localStorage.setItem("lang", l), lang);
  await page.goto(`${base}/#${id}`, { waitUntil: "networkidle" });
  return { page, errors };
}

/** Lesson "pitfalls" shows a scene only after its report is solved, so its jobs are reports. */
async function jobs(view: View): Promise<Job[]> {
  const { page } = await open(view);
  const reports = await page.locator(".pit-dot").count();
  const n = reports || (await page.locator(".scene").count());
  await page.close();
  return Array.from({ length: n }, (_, i) => ({ ...view, n: i, report: reports > 0 }));
}

async function film(job: Job) {
  const { page, errors } = await open(job);
  if (job.report) {
    await page.locator(".pit-dot").nth(job.n).click();
    for (const option of await page.locator(".pit-option").all()) {
      await option.click();
      await page.waitForTimeout(350);
      if (await page.locator(".scene").count()) break;
    }
  }
  const scene = page.locator(".scene").nth(job.report ? 0 : job.n);
  const back = scene.locator("button").nth(1);
  while (await back.isEnabled()) await back.dispatchEvent("click");
  const shots: string[] = [];
  for (;;) {
    await page.waitForTimeout(1600);
    shots.push((await scene.screenshot()).toString("base64"));
    const next = scene.locator(".scene-next");
    if (!(await next.isEnabled())) break;
    await next.dispatchEvent("click");
  }
  await page.close();
  return { job, shots, errors };
}

const views = ids.flatMap((id): View[] => [{ id, lang: "en", width: 1280 }, { id, lang: "ja", width: 420 }]);
const films = await pool((await pool(views, jobs)).flat(), film);
await pool(views, async ({ id, lang, width }) => {
  const mine = films.filter((f) => f.job.id === id && f.job.lang === lang);
  const shots = mine.flatMap((f) => f.shots);
  const errors = mine.flatMap((f) => f.errors);
  const sheet = await browser.newPage({ viewport: { width: 1640, height: 400 } });
  await sheet.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;gap:6px;background:#777">${shots.map((s) => `<img style="width:404px" src="data:image/png;base64,${s}">`).join("")}`);
  await sheet.screenshot({ path: join(out, `${id.replace("/", "-")}-${lang}-${width}.png`), fullPage: true });
  await sheet.close();
  const bad = errors.length > 0 || shots.length === 0;
  if (bad) failures++;
  console.log(`${bad ? "FAIL" : "ok  "} ${id} ${lang} ${width}px ${mine.length} scenes ${shots.length} beats ${errors.join(" | ")}`);
});
await browser.close();
process.exit(failures ? 1 : 0);
