import { useState } from "react";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Choice, Readout, Slider, Stats, percent, plural, toneColor } from "../../../components/viz";
import { DIALS, reach, unseen } from "./rope";

const TRAINED = 32;
const FULL = 2 * Math.PI;
type Way = "plain" | "squeeze";
const WAYS: Readonly<Record<Way, Bi>> = { plain: { en: "keep counting", ja: "そのまま数える" }, squeeze: { en: "squeeze the positions", ja: "位置を縮める" } };

/** A ring segment from the top, clockwise. */
function sector(r1: number, r2: number, from: number, to: number) {
  const end = Math.min(to, from + FULL - 0.001);
  const at = (r: number, a: number) => `${r * Math.sin(a)} ${-r * Math.cos(a)}`;
  const large = end - from > Math.PI ? 1 : 0;
  return `M${at(r2, from)}A${r2} ${r2} 0 ${large} 1 ${at(r2, end)}L${at(r1, end)}A${r1} ${r1} 0 ${large} 0 ${at(r1, from)}Z`;
}

export function StretchStage() {
  const t = useT();
  const [length, setLength] = useState(TRAINED);
  const [way, setWay] = useState<Way>("plain");
  const squeeze = way === "squeeze" ? Math.min(1, (TRAINED - 1) / (length - 1)) : 1;
  const longer = length > TRAINED;
  /** A dial that already went all the way around has shown every angle. */
  const outside = DIALS.filter((s) => reach(s, TRAINED) < FULL && reach(s, length, squeeze) > reach(s, TRAINED) + 1e-9).length;
  const step = (DIALS[0]! * squeeze * 180) / Math.PI;

  return (
    <div>
      <Slider label={{ en: "tokens in the text", ja: "文章のトークン数" }} value={length} min={TRAINED} max={160} step={4} onChange={setLength} />
      <div className="po-gap" />
      <Choice label={{ en: "Beyond 32 tokens", ja: "32トークンを超えたら" }} options={WAYS} value={way} onChange={setWay} />
      <Canvas height={(w) => Math.min(w / 4, 190) + 28} maxWidth={760} label={{ en: "For each dial, the angles seen in training and the angles this text needs", ja: "文字盤ごとに、学習で見た角度と、この文章に必要な角度" }}>
        {({ w, h, narrow }) => {
          const r = Math.min(w / 8 - 5, (h - 28) / 2 - 4);
          return DIALS.map((rate, i) => {
            const seen = reach(rate, TRAINED);
            const need = reach(rate, length, squeeze);
            return (
              <g key={i}>
                <g transform={`translate(${(i + 0.5) * (w / 4)} ${r + 5})`}>
                  <circle r={r} style={{ fill: "var(--panel-2)", stroke: "var(--line)" }} />
                  <path d={sector(r * 0.62, r * 0.96, 0, seen)} style={{ fill: toneColor(3), opacity: 0.75 }} />
                  {need > seen + 1e-9 && seen < FULL && <path d={sector(r * 0.62, r * 0.96, seen, Math.min(need, FULL))} style={{ fill: "color-mix(in srgb, var(--s2) 30%, transparent)", stroke: toneColor(2) }} strokeWidth={2} strokeDasharray="4 3" />}
                  <path d={sector(r * 0.3, r * 0.5, 0, need)} style={{ fill: toneColor(1) }} />
                </g>
                <text x={(i + 0.5) * (w / 4)} y={h - 5} textAnchor="middle" style={{ fill: "var(--muted)" }}>
                  {narrow ? `${i + 1}` : t({ en: `dial ${i + 1}`, ja: `文字盤${i + 1}` })}
                </text>
              </g>
            );
          });
        }}
      </Canvas>
      <div className="nl-key">
        <span>
          <svg width={16} height={16} aria-hidden>
            <rect width={16} height={16} rx={4} style={{ fill: toneColor(3), opacity: 0.75 }} />
          </svg>
          <T en="angles seen in training (outer ring)" ja="学習で見た角度（外側の輪）" />
        </span>
        <span>
          <svg width={16} height={16} aria-hidden>
            <rect width={16} height={16} rx={4} style={{ fill: toneColor(1) }} />
          </svg>
          <T en="angles in this text (inner ring)" ja="この文章で出てくる角度（内側の輪）" />
        </span>
        <span>
          <svg width={16} height={16} aria-hidden>
            <rect x={1} y={1} width={14} height={14} rx={4} style={{ fill: "none", stroke: toneColor(2) }} strokeWidth={2} strokeDasharray="4 3" />
          </svg>
          <T en="never seen" ja="一度も見ていない角度" />
        </span>
      </div>
      <div className="po-gap">
        <Stats
          items={[
            { name: { en: "pairs further apart than any in training", ja: "学習にはない距離だけ離れた組" }, value: percent(unseen(length, TRAINED)) },
            { name: { en: "dials with unseen angles", ja: "見たことのない角度が出る文字盤" }, value: String(outside) },
            { name: { en: "turn between neighbors, dial 1", ja: "隣どうしの角度の差（文字盤1）" }, value: `${step.toFixed(0)}°` },
          ]}
        />
      </div>
      <Readout>
        {!longer ? (
          <T en="The text is as long as in training, so every angle is familiar. Make it longer." ja="学習のときと同じ長さなので、どの角度も見たことがあります。文章を長くしてみましょう。" />
        ) : way === "plain" ? (
          <T
            en={`The fast dials went all the way around during training, so they show nothing new. But ${outside} slow ${plural(outside, "dial turns", "dials turn")} to angles the model has never seen, and its scores there can be anything.`}
            ja={`速い文字盤は、学習中に1周しているので、新しい角度は出てきません。しかし、遅い文字盤のうち${outside}つは、モデルが一度も見たことのない角度まで回ります。そこでは、どんなスコアになるかわかりません。`}
          />
        ) : (
          <T
            en={`Every position is multiplied by ${squeeze.toFixed(2)}, so all angles are familiar again. The price is that neighbors are now only ${step.toFixed(0)}° apart on the fastest dial, down from ${((DIALS[0]! * 180) / Math.PI).toFixed(0)}°. The model needs a little more training to tell them apart.`}
            ja={`どの位置にも${squeeze.toFixed(2)}を掛けたので、すべての角度が見慣れた範囲に戻りました。その代わり、いちばん速い文字盤でも、隣どうしの差が${((DIALS[0]! * 180) / Math.PI).toFixed(0)}°から${step.toFixed(0)}°に縮まりました。モデルが隣どうしを見分けられるようになるには、もう少し学習が必要です。`}
          />
        )}
      </Readout>
    </div>
  );
}
