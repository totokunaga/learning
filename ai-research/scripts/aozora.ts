/**
 * Turns an Aozora Bunko text into the word-split corpus of phase `nlp`: no reading marks, no editor notes, one paragraph per line.
 *
 *   bun scripts/aozora.ts <file.txt from the Aozora zip> <out.txt> <name to keep whole>...
 */
import { readFileSync, writeFileSync } from "node:fs";

const [src, out, ...names] = process.argv.slice(2);
if (!src || !out) throw new Error("usage: bun scripts/aozora.ts <in.txt> <out.txt> <name>...");
const raw = new TextDecoder("shift_jis").decode(readFileSync(src)).replaceAll("\r", "");
/** The header ends at the second dashed line, and the credits start at 底本. */
const body = raw.split(/^-{20,}$/m).at(-1)!.split(/^底本：/m)[0]!;
const clean = body.replace(/《[^》]*》/g, "").replace(/［＃[^］]*］/g, "").replaceAll("｜", "").replaceAll("　", "");

const segmenter = new Intl.Segmenter("ja", { granularity: "word" });
const words = (text: string) => [...segmenter.segment(text)].map((s) => s.segment);
const split = (line: string) =>
  line
    .split(new RegExp(`(${names.join("|")})`))
    .flatMap((part) => (names.includes(part) ? [part] : words(part)))
    .filter((w) => w.trim())
    .join(" ");

const lines = clean.split("\n").map((l) => l.trim()).filter((l) => l && !/^[一二三四五六七八九十]$/.test(l)).map(split);
writeFileSync(out, `${lines.join("\n")}\n`);
console.log(`${lines.length} paragraphs, ${lines.join(" ").split(" ").length} pieces`);
