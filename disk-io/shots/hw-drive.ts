// Drives the interactions of the hardware lessons and screenshots each result.
// Usage: bun shots/hw-drive.ts <base> <lesson> <lang> <width>
import { homedir } from "node:os";
import { join } from "node:path";
import { readdirSync } from "node:fs";
import { chromium, type Page } from "playwright-core";

const [base, id, lang = "en", width = "1280"] = process.argv.slice(2);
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

const stage = (i: number) => page.locator(".stage").nth(i);
const shot = async (i: number, name: string) => {
  const file = new URL(`./hw-drive-${id}-${lang}-${width}-${name}.png`, import.meta.url).pathname;
  await stage(i).screenshot({ path: file });
  console.log("shot", file);
};
const text = async (i: number, sel: string) => (await stage(i).locator(sel).allInnerTexts()).join(" | ");

const actions: Record<string, (p: Page) => Promise<void>> = {
  async materials() {
    const hddButtons = stage(0).locator(".mat-pill");
    for (let k = 0; k < (await hddButtons.count()); k++) {
      await hddButtons.nth(k).click();
      await page.waitForTimeout(350);
      console.log("hdd", k, await text(0, ".mat-card-name"));
    }
    await stage(0).locator(".mat-pill").nth(0).click();
    await stage(0).locator(".mat-part").nth(6).click();
    await page.waitForTimeout(300);
    console.log("svg click ->", await text(0, ".mat-card-name"));
    await shot(0, "hdd-last");
    const ssdButtons = stage(1).locator(".mat-pill");
    for (let k = 0; k < (await ssdButtons.count()); k++) {
      await ssdButtons.nth(k).click();
      await page.waitForTimeout(350);
      console.log("ssd", k, await text(1, ".mat-card-name"));
    }
    await ssdButtons.nth(1).click();
    await page.waitForTimeout(700);
    await shot(1, "ssd-controller");
    const props = stage(2).locator(".mat-pill");
    for (let k = 0; k < (await props.count()); k++) {
      await props.nth(k).click();
      await page.waitForTimeout(1200);
      console.log("compare", k, await text(2, ".mat-side-headline"));
      await shot(2, `compare-${k}`);
    }
  },
  async mechanics() {
    const readouts = async () => (await stage(0).locator(".mech-readouts dd").allInnerTexts()).join(" / ");
    await stage(0).locator('path[data-track="4"][data-sector="3"]').click({ force: true });
    for (const [ms, name] of [[700, "seek"], [3500, "mid"], [9000, "done"]] as const) {
      await page.waitForTimeout(ms === 700 ? 700 : ms === 3500 ? 2800 : 5500);
      console.log(name, await readouts(), "|", await text(0, ".mech-status"));
      await shot(0, `seek-${name}`);
    }
    await stage(0).locator('path[data-track="4"][data-sector="9"]').click({ force: true });
    await page.waitForTimeout(400);
    console.log("same track", await readouts());
    await page.waitForTimeout(4000);
    console.log("same track end", await readouts(), "|", await text(0, ".mech-status"));
    await stage(0).locator('path[data-track="0"][data-sector="2"]').click({ force: true });
    await page.waitForTimeout(11000);
    console.log("far end", await readouts(), "|", await text(0, ".mech-status"));
    const rpm = stage(1);
    for (const k of [0, 2, 1]) {
      await rpm.locator(".mech-pill").nth(k).click();
      await page.waitForTimeout(300);
      console.log("rpm", k, (await rpm.locator(".mech-big dd").allInnerTexts()).join(" / "));
    }
    await rpm.getByRole("button", { name: /random|ランダム/ }).click();
    await page.waitForTimeout(1500);
    console.log("waiting:", await text(1, ".mech-status"));
    await shot(1, "rpm-waiting");
    await page.waitForTimeout(3500);
    console.log("after one:", await text(1, ".mech-status"));
    for (let i = 0; i < 4; i++) await rpm.getByRole("button", { name: /Read 50|50個/ }).click();
    await page.waitForTimeout(300);
    console.log("after 200:", await text(1, ".mech-status"));
    await shot(1, "rpm-200");
    const scale = stage(2);
    for (let i = 0; i < 3; i++) {
      await scale.getByRole("button", { name: /Zoom in|拡大する/ }).click();
      await page.waitForTimeout(1700);
      await shot(2, `scale-${i + 1}`);
      console.log("scale", i + 1, await text(2, ".mech-status"));
    }
  },
  async magnetic() {
    const bits = async (i: number) => (await stage(i).locator("svg text.mono").allTextContents()).join("");
    console.log("track before", await bits(0));
    await stage(0).getByRole("button", { name: /^Write$|^書き込む$/ }).click();
    await page.waitForTimeout(2200);
    await shot(0, "write-mid");
    console.log("mid", await bits(0), "|", await text(0, ".mag-status"));
    await page.waitForTimeout(3000);
    console.log("after write", await bits(0), "|", await text(0, ".mag-status"));
    await shot(0, "write-done");
    await stage(1).getByRole("button", { name: /Read the track|トラックを読む/ }).click();
    await page.waitForTimeout(2200);
    await shot(1, "read-mid");
    await page.waitForTimeout(3000);
    console.log("read", await bits(1), "|", await text(1, ".mag-status"));
    await shot(1, "read-done");
    const switches = stage(0).locator(".mag-bits .bit");
    for (let k = 0; k < 8; k++) if ((await switches.nth(k).getAttribute("aria-pressed")) === "true") await switches.nth(k).click();
    await stage(0).getByRole("button", { name: /^Write$|^書き込む$/ }).click();
    await page.waitForTimeout(5000);
    console.log("zeros written", await bits(0));
    await stage(1).getByRole("button", { name: /Read the track|トラックを読む/ }).click();
    await page.waitForTimeout(5000);
    console.log("zeros read", await bits(1), "|", await text(1, ".mag-status"));
    await shot(1, "read-zeros");
  },
};

await actions[id!]!(page);
console.log(errors.length ? `ERRORS ${JSON.stringify(errors)}` : "no console errors");
await browser.close();
