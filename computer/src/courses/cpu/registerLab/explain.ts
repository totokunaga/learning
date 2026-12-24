import { pick, type Bi, type Lang } from "../../../i18n";
import type { CheckResult } from "./check";
import { steps, type Level } from "./levels";
import type { Signal } from "./simulate";

export type Failure = Extract<CheckResult, { ok: false }>;

/** What an output reads as. Its French is the verb phrase after "elle", because every name here is an output (une sortie). */
function value(s: Signal): Bi {
  if (s === 0 || s === 1) return { en: String(s), ja: String(s), fr: `est à ${s}` };
  if (s === "short") return { en: "a short", ja: "ショート", fr: "est en court-circuit" };
  return { en: "neither 0 nor 1", ja: "0でも1でもない状態", fr: "n’est ni à 0 ni à 1" };
}

/** Says, in plain words, which row of the level failed and why. */
export function explain(level: Level, r: Failure): Bi {
  const all = steps(level.spec);
  const row = all[r.row]!;
  const set = level.inputs.map((x) => `${x.id}=${row.inputs[x.id]}`);
  const where: Bi =
    level.spec.kind === "truth"
      ? { en: `With ${set.join(", ")}, `, ja: `${set.join("、")} のとき、`, fr: `Avec ${set.join(", ")}, ` }
      : {
          en: `Step ${r.row + 1} of ${all.length}, with ${set.join(", ")}: `,
          ja: `ステップ${r.row + 1}/${all.length}（${set.join("、")}）で、`,
          fr: `Étape ${r.row + 1} sur ${all.length}, avec ${set.join(", ")} : `,
        };
  const name = (id: string, lang: Lang) => pick(level.outputs.find((o) => o.id === id)!.name, lang);
  const wrong = Object.keys(r.expected).filter((o) => r.got[o] !== r.expected[o]);
  const first = wrong[0];

  let what: Bi;
  if (r.problem === "oscillates")
    what = {
      en: "the circuit never settles. A loop keeps flipping its own value.",
      ja: "回路が落ち着きません。ループが自分の値を反転させ続けています。",
      fr: "le circuit ne se stabilise jamais. Une boucle inverse sans cesse sa propre valeur.",
    };
  else if (r.problem === "short")
    what = level.rails
      ? {
          en: "the power line and ground are connected through your transistors. That is a short circuit.",
          ja: "トランジスタを通して、電源線とグラウンドがつながっています。これはショート（短絡）です。",
          fr: "la ligne d’alimentation et la masse sont reliées à travers vos transistors. C’est un court-circuit.",
        }
      : {
          en: "a 1 and a 0 are wired together, for example two outputs that disagree. That is a short circuit.",
          ja: "1と0がつながっています。たとえば、食い違う2つの出力をつないだときです。これはショート（短絡）です。",
          fr: "un 1 et un 0 sont reliés entre eux, par exemple deux sorties qui ne sont pas d’accord. C’est un court-circuit.",
        };
  else if (r.problem === "unconnected" && first)
    what = {
      en: `${name(first, "en")} is not wired to anything yet.`,
      ja: `${name(first, "ja")}には、まだ何も配線されていません。`,
      fr: `${name(first, "fr")} n’est encore reliée à rien.`,
    };
  else if (r.problem === "floating" && first)
    what = {
      en: `${name(first, "en")} should be ${r.expected[first]}, but nothing connects it to 0 or 1. Look for a pin with no wire, or a path that is cut off.`,
      ja: `${name(first, "ja")}は${r.expected[first]}になるはずですが、0にも1にもなっていません。配線のないピンや、途中で切れている道がないか確かめましょう。`,
      fr: `${name(first, "fr")} devrait valoir ${r.expected[first]}, mais rien ne la relie à 0 ou à 1. Cherchez une broche sans fil, ou un chemin coupé.`,
    };
  else
    what = {
      en: `${wrong.map((o) => `${name(o, "en")} should be ${r.expected[o]} but it is ${value(r.got[o]!).en}`).join(", and ")}.`,
      ja: `${wrong.map((o) => `${name(o, "ja")}は${r.expected[o]}になるはずですが、${value(r.got[o]!).ja}になっています`).join("。また、")}。`,
      fr: `${wrong.map((o) => `${name(o, "fr")} devrait valoir ${r.expected[o]}, mais elle ${pick(value(r.got[o]!), "fr")}`).join(", et ")}.`,
    };
  const say = (lang: Lang) => pick(where, lang) + pick(what, lang);
  return { en: say("en"), ja: say("ja"), fr: say("fr") };
}
