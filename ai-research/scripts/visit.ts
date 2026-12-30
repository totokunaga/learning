/**
 * Opens pages in a real browser, takes screenshots, and plays with every stage.
 *
 *   bun scripts/visit.ts <base-url> <phase>/<sub-lesson>... | <phase>... | all
 *
 * Each page runs in English and Japanese at 1280px and 420px. In every stage it presses each button and moves each
 * slider to both ends. It fails on a console error, a broken image, sideways page scroll, SVG text that leaves its
 * drawing, SVG labels that overlap, and content that a stage cuts off.
 *
 * Screenshots go to shots/<phase>-<sub-lesson>/: the whole page, then each stage before and after the clicks.
 * THEME=light checks the light theme.
 */
import { mkdirSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium, type Page } from "playwright-core";

const [base, ...args] = process.argv.slice(2);
if (!base || args.length === 0) {
  console.error("usage: bun scripts/visit.ts <base-url> <phase>/<sub-lesson>... | all");
  process.exit(2);
}
const pages = [...(await import("../src/courses")).entries.map((e) => e.hash), "glossary"];
const hashes = args[0] === "all" ? pages : args.flatMap((a) => (a.includes("/") || a === "glossary" ? [a] : pages.filter((h) => h.startsWith(`${a}/`))));

const cache = join(homedir(), "Library/Caches/ms-playwright");
const build = readdirSync(cache)
  .filter((d) => d.startsWith("chromium_headless_shell-"))
  .sort()
  .at(-1);
if (!build) throw new Error(`no chromium_headless_shell build in ${cache}`);
const theme = process.env.THEME ?? "dark";
const browser = await chromium.launch({ executablePath: join(cache, build, "chrome-headless-shell-mac-arm64/chrome-headless-shell") });

/** Runs in the page. Lists the layout problems that are visible now. */
function layoutProblems(): string[] {
  const out: string[] = [];
  const over = document.documentElement.scrollWidth - window.innerWidth;
  if (over > 0) out.push(`page scrolls sideways by ${over}px`);
  const scrolls = (el: Element | null, stage: Element): boolean =>
    !!el && el !== stage && (/(auto|scroll)/.test(getComputedStyle(el).overflowX) || scrolls(el.parentElement, stage));
  document.querySelectorAll(".stage").forEach((stage, n) => {
    const name = `stage ${n + 1}`;
    const box = stage.getBoundingClientRect();
    for (const el of stage.querySelectorAll("*")) {
      if (el.closest("svg, .s3d, .katex, foreignObject") || scrolls(el, stage)) continue;
      const r = el.getBoundingClientRect();
      if (r.width && r.right > box.right + 1) {
        out.push(`${name}: <${el.tagName.toLowerCase()} class="${el.className}"> is cut off by ${Math.round(r.right - box.right)}px`);
        break;
      }
    }
    for (const svg of stage.querySelectorAll("svg")) {
      if (svg.closest(".katex") || svg.closest("svg") !== svg) continue;
      const area = svg.getBoundingClientRect();
      const seen = (el: Element | null): boolean => !el || el === svg || (Number(getComputedStyle(el).opacity) > 0.15 && getComputedStyle(el).visibility !== "hidden" && seen(el.parentElement));
      const texts = [...svg.querySelectorAll("text")]
        .filter((el) => el.textContent?.trim() && seen(el))
        .map((el) => ({ text: el.textContent!.trim().slice(0, 30), r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0);
      for (const { text, r } of texts)
        if (r.left < area.left - 1.5 || r.right > area.right + 1.5 || r.top < area.top - 1.5 || r.bottom > area.bottom + 1.5) out.push(`${name}: label "${text}" leaves its drawing`);
      texts.forEach((a, i) =>
        texts.slice(i + 1).forEach((b) => {
          const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
          const h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
          if (w > 3 && h > 5) out.push(`${name}: labels "${a.text}" and "${b.text}" overlap`);
        }),
      );
    }
  });
  return out;
}

async function play(page: Page, report: (when: string, problems: string[]) => void) {
  const stages = page.locator(".stage");
  for (let s = 0; s < (await stages.count()); s++) {
    const stage = stages.nth(s);
    const buttons = stage.locator("button:not(.s3d-reset)");
    for (let b = 0; b < Math.min(await buttons.count(), 30); b++) {
      const button = buttons.nth(b);
      if (!(await button.isEnabled().catch(() => false))) continue;
      const name = ((await button.textContent()) ?? "").trim().slice(0, 24);
      await button.click({ timeout: 1500 }).catch((e: Error) => report(`stage ${s + 1} button "${name}"`, [e.message.split("\n")[0]!]));
      await page.waitForTimeout(60);
      if (b % 5 === 4) report(`after stage ${s + 1} button "${name}"`, await page.evaluate(layoutProblems));
    }
    const sliders = stage.locator('input[type="range"]');
    for (const key of ["Home", "End"])
      for (let i = 0; i < (await sliders.count()); i++) {
        await sliders.nth(i).focus();
        await page.keyboard.press(key);
        await page.waitForTimeout(60);
      }
    await page.waitForTimeout(700);
    report(`after playing with stage ${s + 1}`, await page.evaluate(layoutProblems));
  }
}

let failures = 0;
type Visit = { hash: string; lang: "en" | "ja"; width: number };
const queue: Visit[] = hashes.flatMap((hash) => (["en", "ja"] as const).flatMap((lang) => [1280, 420].map((width) => ({ hash, lang, width }))));

async function visit({ hash, lang, width }: Visit) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const found = new Map<string, string>();
  const report = (when: string, problems: string[]) => problems.forEach((p) => found.has(p) || found.set(p, when));
  page.on("console", (m) => m.type() === "error" && report("console", [m.text()]));
  page.on("pageerror", (e) => report("page", [e.message]));
  await page.addInitScript(
    ([l, th]) => {
      localStorage.setItem("lang", l);
      localStorage.setItem("theme", th);
    },
    [lang, theme] as const,
  );
  await page.goto(`${base}/#${hash}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
    window.scrollTo(0, 0);
  });
  report("on load", await page.evaluate(() => [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => `broken image ${i.src}`)));
  report("on load", await page.evaluate(layoutProblems));

  const dir = join(new URL("../shots/", import.meta.url).pathname, hash.replace("/", "-"));
  mkdirSync(dir, { recursive: true });
  const tag = `${lang}-${width}-${theme}`;
  await page.screenshot({ path: join(dir, `${tag}-page.png`), fullPage: true });
  /** The floating settings panel would cover part of a stage. */
  await page.addStyleTag({ content: ".settings { display: none !important; }" });
  const shoot = async (step: string) => {
    const stages = page.locator(".stage");
    for (let i = 0; i < (await stages.count()); i++) await stages.nth(i).screenshot({ path: join(dir, `${tag}-stage${i + 1}-${step}.png`) });
  };
  await shoot("start");
  await play(page, report);
  await shoot("played");
  if (found.size) failures++;
  console.log(`${found.size ? "FAIL" : "ok  "} ${hash} ${lang} ${width}px ${theme}${[...found].map(([p, when]) => `\n       ${p} (${when})`).join("")}`);
  await page.close();
}

/** Eight pages at a time, so a whole phase takes about a minute. More would make the waits unreliable. */
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let v = queue.shift(); v; v = queue.shift()) await visit(v).catch((e: Error) => (failures++, console.log(`FAIL ${v!.hash} ${v!.lang} ${v!.width}px: ${e.message}`)));
  }),
);
await browser.close();
console.log(failures ? `${failures} visits failed` : "every visit passed");
process.exit(failures ? 1 : 0);
