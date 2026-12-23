import type { Bi, Lang } from "../../../i18n";
import type { CheckResult } from "./check";
import { steps, type Level } from "./levels";
import type { Signal } from "./simulate";

export type Failure = Extract<CheckResult, { ok: false }>;

function value(s: Signal): Bi {
  if (s === 0 || s === 1) return { en: String(s), ja: String(s) };
  if (s === "short") return { en: "a short", ja: "ショート" };
  return { en: "neither 0 nor 1", ja: "0でも1でもない状態" };
}

/** Says, in plain words, which row of the level failed and why. */
export function explain(level: Level, r: Failure): Bi {
  const all = steps(level.spec);
  const row = all[r.row]!;
  const set = level.inputs.map((x) => `${x.id}=${row.inputs[x.id]}`);
  const where: Bi =
    level.spec.kind === "truth"
      ? { en: `With ${set.join(", ")}, `, ja: `${set.join("、")} のとき、` }
      : { en: `Step ${r.row + 1} of ${all.length}, with ${set.join(", ")}: `, ja: `ステップ${r.row + 1}/${all.length}（${set.join("、")}）で、` };
  const name = (id: string, lang: Lang) => level.outputs.find((o) => o.id === id)!.name[lang];
  const wrong = Object.keys(r.expected).filter((o) => r.got[o] !== r.expected[o]);
  const first = wrong[0];

  let what: Bi;
  if (r.problem === "oscillates")
    what = { en: "the circuit never settles. A loop keeps flipping its own value.", ja: "回路が落ち着きません。ループが自分の値を反転させ続けています。" };
  else if (r.problem === "short")
    what = level.rails
      ? {
          en: "the power line and ground are connected through your transistors. That is a short circuit.",
          ja: "トランジスタを通して、電源線とグラウンドがつながっています。これはショート（短絡）です。",
        }
      : {
          en: "a 1 and a 0 are wired together, for example two outputs that disagree. That is a short circuit.",
          ja: "1と0がつながっています。たとえば、食い違う2つの出力をつないだときです。これはショート（短絡）です。",
        };
  else if (r.problem === "unconnected" && first)
    what = { en: `${name(first, "en")} is not wired to anything yet.`, ja: `${name(first, "ja")}には、まだ何も配線されていません。` };
  else if (r.problem === "floating" && first)
    what = {
      en: `${name(first, "en")} should be ${r.expected[first]}, but nothing connects it to 0 or 1. Look for a pin with no wire, or a path that is cut off.`,
      ja: `${name(first, "ja")}は${r.expected[first]}になるはずですが、0にも1にもなっていません。配線のないピンや、途中で切れている道がないか確かめましょう。`,
    };
  else
    what = {
      en: `${wrong.map((o) => `${name(o, "en")} should be ${r.expected[o]} but it is ${value(r.got[o]!).en}`).join(", and ")}.`,
      ja: `${wrong.map((o) => `${name(o, "ja")}は${r.expected[o]}になるはずですが、${value(r.got[o]!).ja}になっています`).join("。また、")}。`,
    };
  return { en: where.en + what.en, ja: where.ja + what.ja };
}
