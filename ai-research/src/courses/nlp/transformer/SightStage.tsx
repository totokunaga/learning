import { useState } from "react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { Canvas, Choice, Readout, toneColor } from "../../../components/viz";
import { textWidth } from "../shared/spread";
import { canRead, SIDES, type Family } from "./sight";

const NAMES: Readonly<Record<Family, Bi>> = { encoder: { en: "encoder only (BERT)", ja: "エンコーダだけ（BERT）" }, decoder: { en: "decoder only (GPT)", ja: "デコーダだけ（GPT）" }, both: { en: "both (T5)", ja: "両方（T5）" } };

export function SightStage() {
  const lang = useLang();
  const t = useT();
  const [family, setFamily] = useState<Family>("encoder");
  const [row, setRow] = useState(1);
  const { words, split } = SIDES[family](lang);
  const n = words.length;
  const reads = words.filter((_, j) => canRead(family, split, row, j));

  return (
    <div>
      <Choice
        label={{ en: "Model family", ja: "モデルの種類" }}
        options={NAMES}
        value={family}
        onChange={(f) => {
          setFamily(f);
          setRow(f === "both" ? 5 : 1);
        }}
      />
      <Canvas height={(w) => Math.min(w, 430) * 0.98} maxWidth={430} label={{ en: "A grid. Each row is a token, and the filled cells are the tokens it may read", ja: "表。それぞれの行がトークンで、塗られたマスが、読んでよいトークン" }}>
        {({ w, h }) => {
          const left = Math.max(...words.map((x) => textWidth(x))) + 22;
          const top = 44;
          const cell = Math.min((w - left - 4) / n, (h - top - 4) / n);
          return (
            <>
              <text x={left} y={14} style={{ fill: "var(--muted)" }}>
                {t({ en: "may read →", ja: "読んでよいトークン →" })}
              </text>
              {words.map((word, j) => (
                <text key={`c${j}`} x={left + (j + 0.5) * cell} y={top - 9} textAnchor="middle" fontWeight={canRead(family, split, row, j) ? 800 : 400}>
                  {word}
                </text>
              ))}
              {words.map((word, i) => (
                <g key={`r${i}`} role="button" tabIndex={0} className="tf-row" aria-label={t({ en: `Show what ${word} may read`, ja: `「${word}」が読めるトークンを表示する` })} onClick={() => setRow(i)} onKeyDown={(e) => e.key === "Enter" && setRow(i)}>
                  <rect x={0} y={top + i * cell} width={left + n * cell} height={cell} fill="transparent" />
                  <text x={left - 12} y={top + (i + 0.5) * cell + 5} textAnchor="end" fontWeight={i === row ? 800 : 400}>
                    {word}
                  </text>
                  {words.map((_, j) => {
                    const on = canRead(family, split, i, j);
                    const cross = i >= split && j < split;
                    return (
                      <g key={j} style={{ fill: on ? toneColor(cross ? 2 : 1) : "var(--panel-2)", stroke: i === row ? "var(--text)" : "var(--line)", opacity: on && i !== row ? 0.55 : 1 }}>
                        <rect x={left + j * cell + 2} y={top + i * cell + 2} width={cell - 4} height={cell - 4} rx={5} strokeWidth={i === row ? 1.6 : 1} />
                        {!on && <path d={`M${left + (j + 0.38) * cell} ${top + (i + 0.38) * cell}l${cell * 0.24} ${cell * 0.24}m0 ${-cell * 0.24}l${-cell * 0.24} ${cell * 0.24}`} style={{ stroke: "var(--muted)", opacity: 0.6 }} strokeWidth={1.5} />}
                      </g>
                    );
                  })}
                </g>
              ))}
            </>
          );
        }}
      </Canvas>
      <div className="nl-key">
        <span>
          <svg width={16} height={16} aria-hidden>
            <rect width={16} height={16} rx={4} style={{ fill: toneColor(1) }} />
          </svg>
          <T en="self-attention" ja="セルフアテンション" />
        </span>
        {family === "both" && (
          <span>
            <svg width={16} height={16} aria-hidden>
              <rect width={16} height={16} rx={4} style={{ fill: toneColor(2) }} />
            </svg>
            <T en="cross-attention" ja="クロスアテンション" />
          </span>
        )}
        <span>
          <T en="× hidden" ja="× 隠されている" />
        </span>
      </div>
      <Readout>
        {family === "encoder" ? (
          <T
            en={`"${words[row]}" may read all ${n} tokens, also the later ones. That gives the best understanding of a finished text, so encoders are good at sorting and searching. They cannot write from left to right, because they would need words that do not exist yet.`}
            ja={`「${words[row]}」は、あとに来るものも含めて、${n}個のトークンすべてを読めます。完成した文章を理解するにはいちばんよいので、エンコーダは分類や検索が得意です。しかし、まだ存在しない単語が必要になるので、左から右へ文章を書くことはできません。`}
          />
        ) : family === "decoder" ? (
          <T
            en={`"${words[row]}" may read ${reads.length} of ${n} tokens, itself and those before it. So every token is a training example for the next one, and the model can write. Most large language models have this shape.`}
            ja={`「${words[row]}」が読めるのは、${n}個のうち${reads.length}個だけで、自分とそれより前にあるトークンです。そのため、どのトークンも次のトークンを予測する練習問題になり、モデルは文章を書けます。ほとんどの大規模言語モデルは、この形です。`}
          />
        ) : row < split ? (
          <T en={`"${words[row]}" belongs to the original text. The encoder reads that text in both directions and never sees the translation.`} ja={`「${words[row]}」は元の文の単語です。エンコーダは元の文を両方向に読みますが、訳文を見ることはありません。`} />
        ) : (
          <T en={`"${words[row]}" belongs to the translation. It may read the whole original through cross-attention, but only the part of the translation that is already written.`} ja={`「${words[row]}」は訳文の単語です。クロスアテンションで元の文をすべて読めますが、訳文のほうは、すでに書いた部分しか読めません。`} />
        )}
      </Readout>
    </div>
  );
}
