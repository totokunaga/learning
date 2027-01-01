/**
 * Opens every link in the reading lists and checks that the page names the work and its year.
 *
 *   bun scripts/reading.ts [phase]
 */
import { entries } from "../src/courses";

const plain = (s: string) =>
  s.replace(/<[^>]+>/g, " ").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&[a-z]+;/g, " ").normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, " ");

const phase = process.argv[2];
let bad = 0;
for (const e of entries.filter((e) => !phase || e.lesson.id === phase)) {
  if (!e.sub.reading) {
    console.log(`${e.hash}: no reading list`);
    bad++;
  }
  for (const r of e.sub.reading ?? []) {
    const res = await fetch(r.url).catch((err: Error) => err);
    const type = res instanceof Error ? "" : (res.headers.get("content-type") ?? "");
    const problem =
      res instanceof Error ? res.message
      : !res.ok ? `HTTP ${res.status}`
      : !type.includes("html") ? `not a web page (${type}), check by hand`
      : await res.text().then((html) => (!plain(html).includes(plain(r.work).trim()) ? "title not on the page" : !html.includes(String(r.year)) ? "year not on the page" : ""));
    if (problem) bad++;
    console.log(`${problem ? "BAD " : "ok  "} ${e.hash}: ${r.work} (${r.year}) ${r.url}${problem ? ` — ${problem}` : ""}`);
  }
}
process.exit(bad ? 1 : 0);
