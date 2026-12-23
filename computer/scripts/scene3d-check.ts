/**
 * Checks one Scene3D stage in a real browser: it draws, its labels follow the model while it turns,
 * the theme switch recolors it, reduced motion holds it still, and leaving the lesson frees its WebGL context.
 *
 *   bun scripts/scene3d-check.ts <base-url> <course>/<lesson> "<stage title>" [--click "<button text>"]... [--away <course>/<lesson>]
 *
 * Each --click presses a button in the stage and lists the labels shown after it.
 */
import { mkdirSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium, type Page } from "playwright-core";

const args = process.argv.slice(2);
const flag = (name: string) => args.flatMap((a, i) => (a === name && args[i + 1] ? [args[i + 1]!] : []));
const [base, lesson, title] = args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
if (!base || !lesson || !title) {
  console.error('usage: bun scripts/scene3d-check.ts <base-url> <course>/<lesson> "<stage title>" [--click "<button text>"]... [--away <course>/<lesson>]');
  process.exit(2);
}
const clicks = flag("--click");
const away = flag("--away")[0] ?? "cpu/silicon";
const ROUND_TRIPS = 10;

const cache = join(homedir(), "Library/Caches/ms-playwright");
const build = readdirSync(cache)
  .filter((d) => d.startsWith("chromium_headless_shell-"))
  .sort()
  .at(-1);
if (!build) throw new Error(`no chromium_headless_shell build in ${cache}`);
const browser = await chromium.launch({ executablePath: join(cache, build, "chrome-headless-shell-mac-arm64/chrome-headless-shell") });
const out = new URL(`../shots/scene3d/`, import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const shotPath = (step: string) => join(out, `${lesson.replace("/", "-")}-${step}.png`);

let failures = 0;
const check = (ok: boolean, what: string, detail = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}${detail ? `: ${detail}` : ""}`);
};

/** Decodes two PNGs in the browser and returns the share of pixels that differ by more than a little in some channel. */
const decoder = await browser.newPage();
async function differ(a: Buffer, b: Buffer): Promise<number> {
  return decoder.evaluate(
    async ([a64, b64]) => {
      const pixels = async (b64: string) => {
        const img = new Image();
        img.src = `data:image/png;base64,${b64}`;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        const g = c.getContext("2d")!;
        g.drawImage(img, 0, 0);
        return g.getImageData(0, 0, c.width, c.height).data;
      };
      const [p, q] = await Promise.all([pixels(a64), pixels(b64)]);
      if (p.length !== q.length) return 1;
      let n = 0;
      for (let i = 0; i < p.length; i += 4) if (Math.max(Math.abs(p[i]! - q[i]!), Math.abs(p[i + 1]! - q[i + 1]!), Math.abs(p[i + 2]! - q[i + 2]!)) > 12) n++;
      return n / (p.length / 4);
    },
    [a.toString("base64"), b.toString("base64")] as const,
  );
}

const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors: string[] = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(e.message));
await page.addInitScript(() => {
  localStorage.setItem("lang", "en");
  localStorage.setItem("theme", "dark");
  const contexts: { isContextLost(): boolean }[] = [];
  (window as unknown as { contexts: () => { made: number; live: number } }).contexts = () => ({
    made: contexts.length,
    live: contexts.filter((c) => !c.isContextLost()).length,
  });
  const getContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
    const ctx = (getContext as (this: HTMLCanvasElement, ...a: unknown[]) => RenderingContext | null).call(this, type, ...rest);
    if (ctx && type.startsWith("webgl") && !contexts.includes(ctx as never)) contexts.push(ctx as never);
    return ctx;
  } as typeof getContext;
});

const stageOf = (p: Page) => p.locator("section.stage", { has: p.locator(".stage-title", { hasText: title }) });
const contexts = () => page.evaluate(() => (window as unknown as { contexts: () => { made: number; live: number } }).contexts());
const labels = () =>
  stageOf(page)
    .locator(".s3d-label")
    .evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { id: (el as HTMLElement).dataset.anchor!, shown: getComputedStyle(el).visibility === "visible", x: r.x, y: r.y };
      }),
    );
const shownIds = async () => (await labels()).filter((l) => l.shown).map((l) => l.id);

await page.goto(`${base}/#${lesson}`, { waitUntil: "networkidle" });
const stage = stageOf(page);
const gl = stage.locator(".s3d-gl");
await gl.scrollIntoViewIfNeeded();
await page.waitForTimeout(800);
const first = await gl.screenshot({ path: shotPath("start") });
const contextsAtStart = await contexts();
check((await stage.locator(".s3d canvas").count()) === 1, "one canvas in the stage");
check((await shownIds()).length > 0, "labels shown", (await shownIds()).join(", "));

for (const [i, text] of clicks.entries()) {
  await stage.getByRole("button", { name: text, exact: true }).click();
  await page.waitForTimeout(1200);
  await gl.screenshot({ path: shotPath(`click${i + 1}`) });
  console.log(`     after "${text}": ${(await shownIds()).join(", ")}`);
}

const before = await labels();
const box = (await gl.boundingBox())!;
const cx = box.x + box.width / 2;
const cy = box.y + box.height / 2;
await page.mouse.move(cx, cy);
await page.mouse.down();
await page.mouse.move(cx + 160, cy + 50, { steps: 12 });
await page.mouse.up();
await page.waitForTimeout(1200);
const turned = await gl.screenshot({ path: shotPath("turned") });
const after = await labels();
const moved = before
  .filter((b) => b.shown)
  .map((b) => ({ id: b.id, d: Math.hypot(after.find((a) => a.id === b.id)!.x - b.x, after.find((a) => a.id === b.id)!.y - b.y) }));
check((await differ(first, turned)) > 0.02, "dragging turns the model");
check(
  moved.every((m) => m.d > 2),
  "every shown label moved with the model",
  moved.map((m) => `${m.id} ${m.d.toFixed(0)}px`).join(", "),
);
await stage.getByRole("button", { name: "Reset the view" }).click();
await page.waitForTimeout(1200);

const dark = await gl.screenshot();
await page.getByRole("radio", { name: "Light" }).click();
await page.waitForTimeout(600);
const light = await gl.screenshot({ path: shotPath("light") });
check((await differ(dark, light)) > 0.2, "the theme switch recolors the scene", `${((await differ(dark, light)) * 100).toFixed(0)}% of pixels changed`);
await page.getByRole("radio", { name: "Dark" }).click();
await page.waitForTimeout(600);

const m1 = await gl.screenshot();
await page.waitForTimeout(400);
const m2 = await gl.screenshot();
console.log(`     with motion, ${((await differ(m1, m2)) * 100).toFixed(1)}% of pixels change in 0.4 s`);
await page.emulateMedia({ reducedMotion: "reduce" });
await page.waitForTimeout(600);
const s1 = await gl.screenshot({ path: shotPath("still") });
await page.waitForTimeout(800);
const s2 = await gl.screenshot();
check((await differ(s1, s2)) === 0, "reduced motion holds the scene still");
await page.emulateMedia({ reducedMotion: "no-preference" });

/** The lesson swap animates, and a lesson that comes back before its exit ends is kept, so wait for each side to settle. */
for (let i = 0; i < ROUND_TRIPS; i++) {
  await page.evaluate((h) => (location.hash = h), away);
  await stageOf(page).waitFor({ state: "detached" });
  await page.evaluate((h) => (location.hash = h), lesson);
  await stageOf(page).locator(".s3d canvas").waitFor();
}
await page.waitForTimeout(500);
const contextsAtEnd = await contexts();
/** Without new contexts the lesson never remounted, and the leak check would prove nothing. */
check(contextsAtEnd.made > contextsAtStart.made, `leaving and coming back ${ROUND_TRIPS} times rebuilds the scene`, `${contextsAtEnd.made - contextsAtStart.made} contexts made`);
check(
  contextsAtEnd.live <= contextsAtStart.live,
  `live WebGL contexts after ${ROUND_TRIPS} round trips to ${away}`,
  `${contextsAtStart.live} at start, ${contextsAtEnd.live} at end`,
);
check(errors.length === 0, "no console errors", errors.join(" | "));

console.log(`     screenshots in ${out}`);
await browser.close();
process.exit(failures ? 1 : 0);
