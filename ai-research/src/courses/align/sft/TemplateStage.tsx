import { useState } from "react";
import { Choice, Readout, Stats, plural } from "../../../components/viz";
import { T, useLang, useT } from "../../../i18n";
import { CHAT, grade, lossMask, render, type LossMode, type TemplateId } from "./template";

const TEMPLATES: Readonly<Record<TemplateId, { en: string; ja: string }>> = { chatml: { en: "ChatML (Qwen)", ja: "ChatML（Qwen）" }, llama3: { en: "Llama 3", ja: "Llama 3" } };
const MODES: Readonly<Record<LossMode, { en: string; ja: string }>> = { answers: { en: "only the answers", ja: "答えだけ" }, all: { en: "every token", ja: "すべてのトークン" } };

export function TemplateStage() {
  const lang = useLang();
  const t = useT();
  const [template, setTemplate] = useState<TemplateId>("chatml");
  const [mode, setMode] = useState<LossMode>("answers");
  const [guess, setGuess] = useState<ReadonlySet<number>>(new Set());
  const [shown, setShown] = useState(false);
  const pieces = render(template, CHAT, lang);
  const mask = lossMask(pieces, mode);
  const score = grade(mask, guess);
  const ender = pieces.find((p) => p.ender)!.text;
  const endersMissed = pieces.some((p, i) => p.ender && p.answer && !guess.has(i));

  const toggle = (i: number) => {
    const next = new Set(guess);
    if (!next.delete(i)) next.add(i);
    setGuess(next);
  };

  return (
    <div>
      <Choice
        label={{ en: "Template", ja: "テンプレート" }}
        options={TEMPLATES}
        value={template}
        onChange={(v) => {
          setTemplate(v);
          setGuess(new Set());
          setShown(false);
        }}
      />
      <Choice label={{ en: "Loss on", ja: "損失の対象" }} options={MODES} value={mode} onChange={setMode} />
      <div className="sft-chat" role="group" aria-label={t({ en: "The chat as the model reads it, one token per button", ja: "モデルが読むとおりの会話。1つのボタンが1トークン" })}>
        {pieces.map((p, i) => {
          const marked = guess.has(i);
          const classes = ["sft-tok", p.kind, shown ? (mask[i] ? "loss" : "free") : "", marked ? "marked" : ""].join(" ");
          const verdict = shown && marked ? (mask[i] ? "✓" : "✗") : shown && mask[i] ? "•" : "";
          return (
            <span key={i} className="sft-slot">
              <button type="button" className={classes} aria-pressed={marked} onClick={() => toggle(i)} title={t({ en: `${p.role} message`, ja: `${{ system: "システム", user: "ユーザー", assistant: "アシスタント" }[p.role]}のメッセージ` })}>
                {p.kind === "newline" ? "↵".repeat(p.text.length) : p.text.trim() || "␣"}
                {verdict && <small aria-hidden>{verdict}</small>}
              </button>
              {p.kind === "newline" && <span className="sft-break" aria-hidden />}
            </span>
          );
        })}
      </div>
      <div className="sft-key">
        <span>
          <i className="sft-swatch marked" aria-hidden /> <T en="your mark" ja="あなたの印" />
        </span>
        {shown && (
          <>
            <span>
              <i className="sft-swatch loss" aria-hidden /> <T en="• carries loss" ja="•：損失の対象" />
            </span>
            <span>
              <T en="✓ right, ✗ no loss here" ja="✓：正解、✗：ここは対象外" />
            </span>
          </>
        )}
      </div>
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setShown(true)}>
          <T en="Check my marks" ja="印を確かめる" />
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setGuess(new Set());
            setShown(false);
          }}
        >
          <T en="Clear" ja="消す" />
        </button>
      </div>
      <Stats
        items={[
          { name: { en: "tokens in the chat", ja: "会話のトークン数" }, value: pieces.length },
          { name: { en: "tokens that carry loss", ja: "損失の対象のトークン" }, value: shown ? score.total : "?" },
          { name: { en: "your marks that are right", ja: "正しかった印" }, value: shown ? `${score.hit} / ${guess.size}` : guess.size },
        ]}
      />
      <Readout>
        {!shown ? (
          <T
            en={`You marked ${guess.size} ${plural(guess.size, "token")}. Mark every token the model should learn to write, then check.`}
            ja={`今、${guess.size}個のトークンに印がついています。モデルが書けるようになるべきトークンにすべて印をつけてから、確かめましょう。`}
          />
        ) : mode === "all" ? (
          <T
            en={`With every token in the loss, ${score.total} of ${pieces.length} tokens are targets. The model would also learn to write the system prompt and the user's questions, which it should only read.`}
            ja={`すべてのトークンを損失の対象にすると、${pieces.length}個のうち${score.total}個が目標になります。この場合、モデルは本来読むだけでよいシステムプロンプトやユーザーの質問まで、書けるように学習してしまいます。`}
          />
        ) : endersMissed ? (
          <T
            en={`Only ${score.total} of ${pieces.length} tokens carry loss. You missed the ${ender} after an answer. It is not a word of the answer, but the model must learn to write it, or it would never stop.`}
            ja={`損失の対象は、${pieces.length}個のうち${score.total}個だけです。答えのあとの${ender}を見落としています。このトークンは答えの言葉ではありません。しかし、モデルがこれを書けるように学習しないと、答えをいつまでも書き続けてしまいます。`}
          />
        ) : (
          <T
            en={`Only ${score.total} of ${pieces.length} tokens carry loss: the assistant's words, and the ${ender} that ends each answer. You got ${score.hit} of them, with ${score.wrong} extra ${plural(score.wrong, "mark")}. Everything else is read but never graded.`}
            ja={`損失の対象は、${pieces.length}個のうち${score.total}個だけです。アシスタントの言葉と、それぞれの答えを終える${ender}です。あなたはそのうち${score.hit}個に印をつけ、余分な印は${score.wrong}個でした。それ以外のトークンは、読まれるだけで採点はされません。`}
          />
        )}
      </Readout>
    </div>
  );
}
