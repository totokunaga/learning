/**
 * The book's Unix log pipeline (DDIA p. 391), run on a 12-line log:
 * `cat access.log | awk '{print $N}' | sort | uniq -c | sort -r -n | head -n 3`.
 * Each line is `ip time page status`, so `$1` is the visitor's address and `$3` is the page.
 */
export const LOG: readonly string[] = [
  "198.51.100.4 09:00:01 /home 200",
  "203.0.113.7 09:00:04 /news 200",
  "198.51.100.4 09:00:09 /shop 200",
  "192.0.2.10 09:00:12 /home 200",
  "203.0.113.7 09:00:15 /home 200",
  "198.51.100.4 09:00:21 /blog 200",
  "203.0.113.9 09:00:26 /news 200",
  "192.0.2.10 09:00:30 /home 200",
  "198.51.100.23 09:00:33 /team 404",
  "198.51.100.4 09:00:38 /news 200",
  "203.0.113.7 09:00:41 /shop 200",
  "198.51.100.4 09:00:47 /home 200",
];

export type Command = "cat" | "awk" | "sort" | "uniq" | "sortn" | "head";
export const COMMANDS: readonly Command[] = ["cat", "awk", "sort", "uniq", "sortn", "head"];

/** The field `awk` prints: `$3` is the page, `$1` is the visitor's IP address. */
export type Field = 1 | 3;
export const HEAD_LINES = 3;

/** One output line. `id` stays the same while a line moves, so the view can animate it. */
export type Row = { readonly id: string; readonly text: string; readonly count?: number };

const UNIQ_WIDTH = 7;
const uniqText = (count: number, value: string) => `${String(count).padStart(UNIQ_WIDTH)} ${value}`;
const bytes = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

function step(command: Command, rows: readonly Row[], field: Field): readonly Row[] {
  switch (command) {
    case "cat":
      return rows;
    case "awk":
      return rows.map((r) => ({ id: r.id, text: r.text.split(/\s+/)[field - 1] ?? "" }));
    case "sort":
      return [...rows].sort((a, b) => bytes(a.text, b.text));
    case "uniq": {
      const out: Row[] = [];
      for (const r of rows) {
        const last = out.at(-1);
        if (last && last.text === r.text) out[out.length - 1] = { ...last, count: last.count! + 1 };
        else out.push({ id: r.id, text: r.text, count: 1 });
      }
      return out;
    }
    case "sortn":
      // GNU sort -n compares the leading number. Equal numbers fall back to comparing whole lines, and -r reverses both.
      return [...rows].sort((a, b) => b.count! - a.count! || bytes(uniqText(b.count!, b.text), uniqText(a.count!, a.text)));
    case "head":
      return rows.slice(0, HEAD_LINES);
  }
}

/** The output after each command, in pipeline order. `outputs[0]` is the log itself. */
export function runPipeline(log: readonly string[], field: Field): readonly (readonly Row[])[] {
  let rows: readonly Row[] = log.map((text, i) => ({ id: `line-${i}`, text }));
  return COMMANDS.map((c) => (rows = step(c, rows, field)));
}

/** What the terminal prints for a row: `uniq -c` puts the count in front. */
export const shown = (r: Row) => (r.count === undefined ? r.text : `${r.count} ${r.text}`);
