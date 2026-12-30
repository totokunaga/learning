import type { Bi, Lang } from "../../../i18n";

export type Role = "system" | "user" | "assistant";
/** The words of a message, already cut into tokens. A real tokenizer cuts them differently, often into smaller pieces. */
export type Message = { role: Role; words: Bi<readonly string[]> };

export const CHAT: readonly Message[] = [
  { role: "system", words: { en: ["You", " are", " a", " helpful", " assistant", "."], ja: ["あなたは", "親切な", "アシスタント", "です", "。"] } },
  { role: "user", words: { en: ["What", " is", " the", " capital", " of", " France", "?"], ja: ["フランス", "の", "首都", "は", "どこ", "ですか", "？"] } },
  { role: "assistant", words: { en: ["Paris", "."], ja: ["パリ", "です", "。"] } },
  { role: "user", words: { en: ["And", " of", " Japan", "?"], ja: ["では", "、", "日本", "は", "？"] } },
  { role: "assistant", words: { en: ["Tokyo", "."], ja: ["東京", "です", "。"] } },
];

export type TemplateId = "chatml" | "llama3";
export type Kind = "special" | "role" | "newline" | "word";
/** One token of the rendered chat. `turn` is the message it belongs to, and `answer` marks the assistant's own words. */
export type Piece = { text: string; kind: Kind; turn: number; role: Role; answer: boolean; ender: boolean };

/**
 * Writes a chat the way the model reads it. ChatML is used by Qwen models, and the Llama 3 format by Meta's Llama 3.
 * Both end each message with a special token, and the model learns to write that token to say it is done.
 */
export function render(template: TemplateId, chat: readonly Message[], lang: Lang): Piece[] {
  const out: Piece[] = [];
  const add = (text: string, kind: Kind, turn: number, role: Role, answer = false, ender = false) => out.push({ text, kind, turn, role, answer, ender });
  if (template === "llama3") add("<|begin_of_text|>", "special", -1, "system");
  chat.forEach((m, turn) => {
    if (template === "chatml") {
      add("<|im_start|>", "special", turn, m.role);
      add(m.role, "role", turn, m.role);
      add("\n", "newline", turn, m.role);
    } else {
      add("<|start_header_id|>", "special", turn, m.role);
      add(m.role, "role", turn, m.role);
      add("<|end_header_id|>", "special", turn, m.role);
      add("\n\n", "newline", turn, m.role);
    }
    for (const w of m.words[lang]) add(w, "word", turn, m.role, m.role === "assistant");
    add(template === "chatml" ? "<|im_end|>" : "<|eot_id|>", "special", turn, m.role, m.role === "assistant", true);
    if (template === "chatml") add("\n", "newline", turn, m.role);
  });
  return out;
}

export type LossMode = "all" | "answers";
/**
 * Whether predicting each token counts toward the loss. The first token never does, since nothing comes before it.
 * With "answers", only the assistant's words and the token that ends its message count.
 */
export const lossMask = (pieces: readonly Piece[], mode: LossMode): boolean[] => pieces.map((p, i) => i > 0 && (mode === "all" || p.answer));

/** How a guess compares with the mask: tokens marked rightly, marked wrongly, and missed. */
export function grade(mask: readonly boolean[], guess: ReadonlySet<number>) {
  let [hit, wrong, missed] = [0, 0, 0];
  mask.forEach((m, i) => {
    if (m && guess.has(i)) hit++;
    else if (!m && guess.has(i)) wrong++;
    else if (m) missed++;
  });
  return { hit, wrong, missed, total: mask.filter(Boolean).length };
}
