import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { PhotoMeta, PhotoSpec } from "../src/photos/types";

const API = "https://commons.wikimedia.org/w/api.php";
const UA = "course-photo-fetch/1.0 (educational app)";
const WIDTH = 960;
const ROOT = join(import.meta.dir, "..");
const ALLOWED = /^(CC0|Public domain|PD|CC BY(-SA)? [0-9.]+|CC BY(-SA)?|GFDL|Attribution)/i;

type Info = {
  title: string;
  missing?: string;
  imageinfo?: {
    url: string;
    width: number;
    height: number;
    thumburl: string;
    thumbwidth: number;
    thumbheight: number;
    descriptionurl: string;
    mime: string;
    extmetadata: Record<string, { value: string } | undefined>;
  }[];
};

const stripHtml = (s: string) =>
  s
    .replace(/<span[^>]*display:\s*none[^>]*>.*?<\/span>/gis, "")
    .replace(/<style[^>]*>.*?<\/style>/gis, "")
    .replace(/<[^>]*>/g, "")
    .replace(/&(amp|quot|#39|apos|lt|gt|nbsp);/g, (_, e: string) =>
      ({ amp: "&", quot: '"', "#39": "'", apos: "'", lt: "<", gt: ">", nbsp: " " })[e]!,
    )
    .replace(/\s+/g, " ")
    .trim();

async function api(params: Record<string, string>): Promise<any> {
  const url = `${API}?${new URLSearchParams({ format: "json", origin: "*", ...params })}`;
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    const data = res.ok ? await res.json() : { error: { code: String(res.status), info: res.statusText } };
    if (!data.error) return data;
    if (attempt >= 5) throw new Error(`${data.error.code}: ${data.error.info}`);
    await Bun.sleep(3000 * attempt);
  }
}

async function download(url: string): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.status !== 429 || attempt >= 5) return res;
    const wait = Number(res.headers.get("retry-after")) || 3 * attempt;
    console.log(`429  waiting ${wait}s before retrying ${url}`);
    await Bun.sleep(Math.min(wait, 900) * 1000);
  }
}

async function infos(files: readonly string[]): Promise<Map<string, Info>> {
  const out = new Map<string, Info>();
  for (let i = 0; i < files.length; i += 40) {
    const batch = files.slice(i, i + 40);
    const data = await api({
      action: "query",
      prop: "imageinfo",
      iiprop: "url|size|mime|extmetadata",
      iiurlwidth: String(WIDTH),
      titles: batch.join("|"),
    });
    const alias = new Map<string, string>(
      (data.query.normalized ?? []).map((n: { from: string; to: string }) => [n.to, n.from]),
    );
    for (const page of Object.values(data.query.pages) as Info[]) {
      out.set(alias.get(page.title) ?? page.title, page);
    }
  }
  return out;
}

/** Commons sometimes gives a bare URL as the artist, which is no credit at all. */
const isUrl = (s: string) => /^https?:\/\//.test(s);

function licenseOf(info: Info, spec: PhotoSpec) {
  const m = info.imageinfo![0]!.extmetadata;
  const named = [m.Artist?.value, m.Credit?.value].map((v) => stripHtml(v ?? "")).find((v) => v && !isUrl(v));
  return {
    license: stripHtml(m.LicenseShortName?.value ?? ""),
    licenseUrl: m.LicenseUrl?.value ?? null,
    author: spec.author ?? named ?? "Unknown",
  };
}

async function fetchGroup(group: string) {
  const { photos } = (await import(`../src/photos/manifest/${group}.ts`)) as { photos: readonly PhotoSpec[] };
  const ids = new Set<string>();
  for (const p of photos) {
    if (ids.has(p.id)) throw new Error(`duplicate id ${p.id}`);
    ids.add(p.id);
  }
  const out = join(ROOT, `src/photos/generated/${group}.json`);
  const before = new Map<string, PhotoMeta>(
    (existsSync(out) ? (JSON.parse(readFileSync(out, "utf8")) as PhotoMeta[]) : []).map((m) => [m.id, m]),
  );
  const found = await infos(photos.map((p) => p.file));
  const problems: string[] = [];
  const metas: PhotoMeta[] = [];
  mkdirSync(join(ROOT, "public/photos"), { recursive: true });
  for (const p of photos) {
    const info = found.get(p.file);
    if (!info || info.missing !== undefined || !info.imageinfo) {
      problems.push(`${p.id}: no such file ${p.file}`);
      continue;
    }
    const lic = licenseOf(info, p);
    if (!ALLOWED.test(lic.license)) {
      problems.push(`${p.id}: license "${lic.license}" is not a free license`);
      continue;
    }
    const ii = info.imageinfo[0]!;
    const ext = ii.mime === "image/png" ? "png" : "jpg";
    const small = ii.width <= WIDTH;
    const size = small ? { width: ii.width, height: ii.height } : { width: ii.thumbwidth, height: ii.thumbheight };
    const name = `${p.id}.${ext}`;
    const path = join(ROOT, "public/photos", name);
    const had = before.get(p.id);
    if (!(had?.src === `photos/${name}` && had.width === size.width && existsSync(path))) {
      const res = await download(small ? ii.url : ii.thumburl);
      if (!res.ok) {
        problems.push(`${p.id}: download failed ${res.status}`);
        if (had) metas.push(had);
        continue;
      }
      writeFileSync(path, Buffer.from(await res.arrayBuffer()));
    }
    metas.push({
      id: p.id,
      src: `photos/${name}`,
      ...size,
      ...lic,
      sourceUrl: ii.descriptionurl,
    });
    console.log(`ok   ${p.id}  ${size.width}x${size.height}  ${lic.license}  ${lic.author.slice(0, 40)}`);
  }
  writeFileSync(out, JSON.stringify(metas, null, 2) + "\n");
  if (problems.length) {
    console.error(problems.map((s) => `FAIL ${s}`).join("\n"));
    process.exit(1);
  }
}

async function list(generator: Record<string, string>) {
  const data = await api({ action: "query", prop: "imageinfo", iiprop: "size|extmetadata", ...generator });
  const pages = Object.values(data.query?.pages ?? {}) as (Info & { index?: number; imageinfo?: any[] })[];
  for (const p of pages.sort((a, b) => (a.index ?? 0) - (b.index ?? 0))) {
    const ii = p.imageinfo?.[0];
    const lic = stripHtml(ii?.extmetadata?.LicenseShortName?.value ?? "?");
    const desc = stripHtml(ii?.extmetadata?.ImageDescription?.value ?? "").slice(0, 90);
    console.log(`${p.title}\n    ${ii?.width}x${ii?.height}  ${lic}  ${desc}`);
  }
}

const [cmd, ...rest] = process.argv.slice(2);
const arg = rest.join(" ");
if (cmd === "fetch" && arg) await fetchGroup(arg);
else if (cmd === "search" && arg)
  await list({ generator: "search", gsrsearch: `${arg} filetype:bitmap`, gsrnamespace: "6", gsrlimit: "15" });
else if (cmd === "category" && arg)
  await list({ generator: "categorymembers", gcmtitle: `Category:${arg}`, gcmtype: "file", gcmlimit: "40" });
else {
  console.error(
    'usage: bun scripts/photos.ts fetch <group in src/photos/manifest>\n       bun scripts/photos.ts search "<query>"\n       bun scripts/photos.ts category "<Commons category name>"',
  );
  process.exit(2);
}
