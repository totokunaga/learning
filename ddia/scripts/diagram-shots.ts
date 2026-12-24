/** Screenshots every interview diagram of one lesson, in both languages at 1280px and 420px: `bun scripts/diagram-shots.ts <base-url> <course>/<lesson>`. */
import { readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";
const [base, id, ...rest] = process.argv.slice(2);
const theme = process.env.THEME ?? "dark";
const cache = join(homedir(), "Library/Caches/ms-playwright");
const build = readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell-")).sort().at(-1)!;
const b = await chromium.launch({ executablePath: join(cache, build, "chrome-headless-shell-mac-arm64/chrome-headless-shell") });
for (const [lang, w] of [["en", 1280], ["ja", 420], ["ja", 1280], ["en", 420]] as const) {
  const p = await b.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 });
  await p.addInitScript(([l, th]) => { localStorage.clear(); localStorage.setItem("lang", l); localStorage.setItem("theme", th); }, [lang, theme] as const);
  await p.goto(`${base}/#${id}`, { waitUntil: "networkidle" });
  for (const t of await p.locator(".interview-toggle").all()) await t.click();
  await p.waitForTimeout(400);
  const figs = await p.locator(".idg").all();
  for (const [i, f] of figs.entries()) await f.screenshot({ path: `shots/fig-${id.replace("/", "_")}-${i + 1}-${lang}-${w}.png` });
  await p.close();
}
await b.close();
