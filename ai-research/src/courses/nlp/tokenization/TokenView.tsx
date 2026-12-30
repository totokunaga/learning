import { useMemo, useState } from "react";
import { T, useT, type Bi } from "../../../i18n";
import { Bars, Choice, Readout, Slider, Stats, plain, plural } from "../../../components/viz";
import { BOOK, plainBook } from "../shared/corpus";
import { byteLength, encode, END, learn, type Token } from "./text";

type Source = "en" | "ja" | "both";
const SOURCES: Readonly<Record<Source, Bi>> = {
  en: { en: "an English book", ja: "英語の本" },
  ja: { en: "a Japanese book", ja: "日本語の本" },
  both: { en: "both books", ja: "両方の本" },
};
const TEXT: Readonly<Record<Source, string>> = { en: BOOK.en, ja: plainBook.ja, both: BOOK.en + plainBook.ja };
const MOST = 1000;
const LIMIT = 90;

/** One sentence in two languages, for a fair comparison. */
const PAIR: Bi = { en: "The cat sleeps on the chair.", ja: "猫がいすの上で眠っています。" };
/** A sample that is the same in both languages, because its own language is the point. */
const same = (text: string): Bi => ({ en: text, ja: text });
const SAMPLES: readonly { id: string; name: Bi; text: Bi }[] = [
  { id: "cat-en", name: { en: "English sentence", ja: "英語の文" }, text: same(PAIR.en) },
  { id: "cat-ja", name: { en: "Same in Japanese", ja: "日本語の同じ文" }, text: same(PAIR.ja) },
  { id: "berry", name: { en: "One word", ja: "1つの単語" }, text: same("strawberry") },
  { id: "code", name: { en: "Code", ja: "コード" }, text: same("if x == 10: y += 1") },
  { id: "docs", name: { en: "Two documents", ja: "2つの文書" }, text: { en: `The end.${END}Once more`, ja: `おわり。${END}むかし` } },
];
type Show = "pieces" | "ids";
const SHOWS: Readonly<Record<Show, Bi>> = {
  pieces: { en: "the pieces", ja: "かけら" },
  ids: { en: "what the model gets", ja: "モデルに届くもの" },
};

const hex = (b: number) => b.toString(16).toUpperCase().padStart(2, "0");
const face = (t: Token) => (t.text === null ? t.bytes.map(hex).join(" ") : t.text.replaceAll(" ", "␣").replaceAll("\n", "↵"));

export function TokenView() {
  const t = useT();
  const [source, setSource] = useState<Source>("en");
  const [merges, setMerges] = useState(500);
  const [text, setText] = useState(PAIR.en);
  const [show, setShow] = useState<Show>("pieces");
  const tokenizer = useMemo(() => learn(TEXT[source], MOST), [source]);
  const tokens = useMemo(() => encode(tokenizer, text, merges), [tokenizer, text, merges]);
  const chars = [...text.replaceAll(END, "")].length;
  const split = tokens.some((k) => k.text === null);
  const special = tokens.some((k) => k.special);
  const [en, ja] = [encode(tokenizer, PAIR.en, merges).length, encode(tokenizer, PAIR.ja, merges).length];

  return (
    <div>
      <Choice label={{ en: "Train the tokenizer on", ja: "トークナイザーの学習に使う本" }} options={SOURCES} value={source} onChange={setSource} />
      <div className="controls tk-slider">
        <Slider label={{ en: "Merges learned:", ja: "学習した結合の数：" }} min={0} max={MOST} step={50} value={merges} onChange={setMerges} />
      </div>
      <div className="viz-choice" role="group" aria-label={t({ en: "Sample texts", ja: "文章の例" })}>
        <span className="viz-choice-label">
          <T en="Sample" ja="例" />
        </span>
        {SAMPLES.map((s) => (
          <button key={s.id} type="button" className={text === t(s.text) ? "viz-pill on" : "viz-pill"} onClick={() => setText(t(s.text))}>
            {t(s.name)}
          </button>
        ))}
      </div>
      <input className="tk-input" value={text} maxLength={LIMIT} onChange={(e) => setText(e.target.value)} aria-label={t({ en: "Your text", ja: "あなたの文章" })} />
      <Choice label={{ en: "Show", ja: "表示" }} options={SHOWS} value={show} onChange={setShow} />
      <div className="tk-tokens">
        {tokens.map((k, i) => (
          <span key={i} className={`tk-token c${i % 4} ${k.special ? "special" : ""} ${k.text === null ? "part" : ""}`}>
            {show === "ids" ? k.id : face(k)}
          </span>
        ))}
        {tokens.length === 0 && <T en="Type something." ja="何か入力してみましょう。" />}
      </div>
      <Stats
        items={[
          { name: { en: "Characters", ja: "文字数" }, value: chars },
          { name: { en: "Bytes", ja: "バイト数" }, value: byteLength(text.replaceAll(END, "")) },
          { name: { en: "Tokens", ja: "トークン数" }, value: tokens.length },
          { name: { en: "Vocabulary", ja: "語彙サイズ" }, value: plain(256 + merges + 1) },
        ]}
      />
      <p className="nl-cap tk-gap">
        <T en="Tokens for the same sentence in two languages" ja="同じ意味の文を2つの言語で書いたときのトークン数" />
      </p>
      <Bars
        bars={[
          { id: "en", name: { en: "English", ja: "英語" }, value: en, tone: 1 },
          { id: "ja", name: { en: "Japanese", ja: "日本語" }, value: ja, tone: 2 },
        ]}
        max={byteLength(PAIR.ja)}
      />
      <Readout>
        {show === "ids" ? (
          <T en="The model gets only these numbers. Which letters are inside a token has to be learned from data, because the number does not show it." ja="モデルに届くのは、この数だけです。トークンの中にどの文字が入っているかは数からは見えないので、データから学ぶしかありません。" />
        ) : special ? (
          <T en="The marked token is not text that somebody wrote. It is one entry in the vocabulary that tells the model where a document ends." ja="枠で囲まれたトークンは、書き手が書いた文字ではありません。文書の終わりをモデルに伝えるための、語彙の中の1項目です。" />
        ) : split ? (
          <T en="A chip with codes such as E7 holds bytes that do not add up to whole characters. This tokenizer has not learned to join all the bytes of those characters, so one character can cost up to four tokens." ja="「E7」のような符号が書かれたかけらはバイトの並びで、文字の切れ目とそろっていません。このトークナイザーは、その文字のバイトをすべてくっつける結合を学んでいないので、1文字に最大で4トークンもかかることがあります。" />
        ) : (
          <T en={`${chars} ${plural(chars, "character")} became ${tokens.length} ${plural(tokens.length, "token")}. ␣ marks a space, which belongs to the word after it.`} ja={`${chars}文字が、${tokens.length}トークンになりました。「␣」は空白で、後ろの単語にくっついています。`} />
        )}
      </Readout>
    </div>
  );
}
