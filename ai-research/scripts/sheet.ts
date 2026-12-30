/**
 * Joins screenshots from `scripts/visit.ts` into one image, for a quick review.
 *
 *   bun scripts/sheet.ts <out.png> <width of each> <png>...
 */
import { readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright-core";

const [out, width, ...files] = process.argv.slice(2);
if (!out || !width || files.length === 0) throw new Error("usage: bun scripts/sheet.ts <out.png> <width> <png>...");
const cache = join(homedir(), "Library/Caches/ms-playwright");
const build = readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell-")).sort().at(-1);
const browser = await chromium.launch({ executablePath: join(cache, build!, "chrome-headless-shell-mac-arm64/chrome-headless-shell") });
const page = await browser.newPage({ viewport: { width: Number(width) * Math.min(4, files.length), height: 400 } });
const img = async (f: string) => `<img style="width:${width}px" src="data:image/png;base64,${Buffer.from(await Bun.file(f).arrayBuffer()).toString("base64")}">`;
await page.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;align-items:flex-start;background:#000">${(await Promise.all(files.map(img))).join("")}`);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
