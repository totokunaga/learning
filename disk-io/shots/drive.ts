// Drives each interactive stage of the system lessons and screenshots every stage element.
// usage: bun shots/drive.ts <base-url> <lesson-id> [lang] [width]
import { readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium, type Page } from "playwright-core";

const [base = "http://localhost:5193", id = "blocks", lang = "en", width = "1280"] = process.argv.slice(2);
const cache = join(homedir(), "Library/Caches/ms-playwright");
const build = readdirSync(cache).filter((d) => d.startsWith("chromium_headless_shell-")).sort().at(-1)!;
const browser = await chromium.launch({ executablePath: join(cache, build, "chrome-headless-shell-mac-arm64/chrome-headless-shell") });
const page = await browser.newPage({ viewport: { width: Number(width), height: 900 } });
const errors: string[] = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(e.message));
await page.addInitScript((l) => localStorage.setItem("lang", l), lang);
await page.goto(`${base}/#${id}`, { waitUntil: "networkidle" });
await page.waitForTimeout(600);

const out = new URL("./", import.meta.url).pathname;
const shot = async (n: number, tag: string) => {
  const stage = page.locator(".stage").nth(n);
  await stage.scrollIntoViewIfNeeded();
  await stage.screenshot({ path: join(out, `${id}-${lang}-${width}-s${n}-${tag}.png`) });
};
const say = async (sel: string) => console.log(`  ${sel}: ${(await page.locator(sel).first().innerText()).replace(/\s+/g, " ").slice(0, 220)}`);

const steps: Record<string, (p: Page) => Promise<void>> = {
  async blocks(p) {
    await shot(0, "start");
    await p.locator(".bk-lba", { hasText: /^30$/ }).click();
    await p.waitForTimeout(2600);
    await say(".bk-drive-status");
    await shot(0, "lba30");
    for (let i = 0; i < 2; i++) await p.getByRole("button", { name: /again|もう一度/ }).click();
    await p.waitForTimeout(1500);
    await say(".bk-caption");
    await shot(0, "rewrite");
    await shot(1, "512");
    await p.locator(".bk-pill", { hasText: /4096/ }).click();
    await p.locator(".bk-pill", { hasText: /^2 TB$/ }).click();
    await p.waitForTimeout(1200);
    await say(".stage:nth-of-type(2) .bk-caption");
    await shot(1, "4096-2tb");
    await shot(2, "sata");
    await p.locator(".bk-pill", { hasText: /^NVMe$/ }).click();
    await p.waitForTimeout(900);
    await shot(2, "nvme");
  },
  async files(p) {
    await shot(0, "start");
    await p.getByRole("button", { name: /cat\.jpg/ }).first().click();
    await p.waitForTimeout(1100);
    await shot(0, "saving");
    await p.waitForTimeout(2600);
    await say(".stage >> nth=0 >> .fs-caption");
    await shot(0, "saved");
    const s1 = p.locator(".stage").nth(1);
    await s1.getByRole("button", { name: /Delete|削除/ }).click();
    await p.waitForTimeout(2200);
    await s1.getByRole("button", { name: /recovery|復元/ }).click();
    await p.waitForTimeout(600);
    await say(".stage >> nth=1 >> .fs-recover");
    await shot(1, "hdd-recovered");
    await s1.getByRole("button", { name: /song/ }).click();
    await p.waitForTimeout(3600);
    await s1.getByRole("button", { name: /recovery|復元/ }).click();
    await p.waitForTimeout(600);
    await say(".stage >> nth=1 >> .fs-recover");
    await shot(1, "hdd-overwritten");
    await s1.locator(".fs-pill").nth(1).click();
    await s1.getByRole("button", { name: /Delete|削除/ }).click();
    await p.waitForTimeout(4800);
    await shot(1, "ssd-trimmed");
    await s1.getByRole("button", { name: /recovery|復元/ }).click();
    await p.waitForTimeout(600);
    await say(".stage >> nth=1 >> .fs-recover");
    await shot(1, "ssd-recovered");
    const s2 = p.locator(".stage").nth(2);
    for (let i = 0; i < 4; i++) await s2.locator("button").first().click();
    await s2.getByRole("button", { name: /video\.mp4/ }).click();
    await p.waitForTimeout(1200);
    await shot(2, "reading");
    await p.waitForTimeout(5000);
    await say(".stage >> nth=2 >> .fs-caption");
    await shot(2, "fragmented");
    await s2.getByRole("button", { name: /Defragment|デフラグ/ }).click();
    await p.waitForTimeout(1200);
    await s2.getByRole("button", { name: /video\.mp4/ }).click();
    await p.waitForTimeout(3500);
    await say(".stage >> nth=2 >> .fs-caption");
    await shot(2, "defragged");
  },
  async speed(p) {
    const s0 = p.locator(".stage").nth(0);
    await s0.getByRole("button", { name: /Start the race|レースを始める/ }).click();
    await p.waitForTimeout(2000);
    await shot(0, "random-mid");
    await p.waitForTimeout(3400);
    await say(".stage >> nth=0 >> .sp-caption");
    await shot(0, "random-done");
    await s0.locator(".sp-pill").nth(0).click();
    await s0.getByRole("button", { name: /Start|始める|もう一度|again/ }).first().click();
    await p.waitForTimeout(5400);
    await say(".stage >> nth=0 >> .sp-caption");
    await shot(0, "seq-done");
    await s0.locator(".sp-pill").nth(3).click();
    await s0.getByRole("button", { name: /Start|始める|もう一度|again/ }).first().click();
    await p.waitForTimeout(1500);
    await shot(0, "seq-fit-ssd-mid");
    await shot(1, "fit-hdd");
    const s1 = p.locator(".stage").nth(1);
    await s1.locator(".sp-pill").nth(1).click();
    await p.waitForTimeout(900);
    await shot(1, "fit-sata");
    await s1.locator(".sp-pill").nth(2).click();
    await p.waitForTimeout(900);
    await shot(1, "fit-ram");
    await shot(2, "mbps");
    await p.locator(".stage").nth(2).locator(".sp-pill").nth(1).click();
    await p.waitForTimeout(900);
    await say(".stage >> nth=2 >> .sp-caption");
    await shot(2, "iops");
  },
};

await steps[id]?.(page);
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
console.log(`${id} ${lang} ${width}: overflow=${overflow} errors=${JSON.stringify(errors)}`);
await browser.close();
