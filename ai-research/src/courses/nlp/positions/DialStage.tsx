import { useMemo, useState } from "react";
import { T, useT } from "../../../i18n";
import { Canvas, Plot, Readout, Slider, toneColor } from "../../../components/viz";
import { range } from "../../../lib/math";
import { addedScore, DIALS, turnedScore } from "./rope";

const LAST = 60;

/** A clock face with one hand per word. Both hands start at the top and turn with the position of their word. */
function Dial({ x, y, r, rate, first, second }: { x: number; y: number; r: number; rate: number; first: number; second: number }) {
  const degrees = (p: number) => (p * rate * 180) / Math.PI;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} style={{ fill: "var(--panel-2)", stroke: "var(--line)" }} />
      <line y1={-r} y2={-r + 6} style={{ stroke: "var(--muted)" }} strokeWidth={2} />
      {[
        { at: second, tone: 2 as const, tip: 0.72, dash: "5 4" },
        { at: first, tone: 1 as const, tip: 0.9, dash: undefined },
      ].map((hand) => (
        <g key={hand.tone} style={{ stroke: toneColor(hand.tone), fill: toneColor(hand.tone) }}>
          <g className="po-turn" style={{ transform: `rotate(${degrees(hand.at)}deg)` }}>
            <line y2={-r * hand.tip} strokeWidth={3.5} strokeLinecap="round" strokeDasharray={hand.dash} />
            <circle cy={-r * hand.tip} r={5} stroke="none" />
          </g>
        </g>
      ))}
    </g>
  );
}

export function DialStage() {
  const t = useT();
  const [first, setFirst] = useState(3);
  const [distance, setDistance] = useState(4);
  const second = first + distance;
  const curves = useMemo(
    () => ({ turned: range(LAST + 1).map((p) => [p, turnedScore(p, p + distance)] as const), added: range(LAST + 1).map((p) => [p, addedScore(p, p + distance)] as const) }),
    [distance],
  );
  const [turned, added] = [turnedScore(first, second), addedScore(first, second)];

  return (
    <div>
      <div className="nl-two">
        <Slider label={{ en: "move both words together", ja: "2つの単語を一緒に動かす" }} value={first} min={0} max={LAST} step={1} format={(v) => t({ en: `to places ${v} and ${v + distance}`, ja: `${v}番目と${v + distance}番目` })} onChange={setFirst} />
        <Slider label={{ en: "distance between them", ja: "2つの単語の間の距離" }} value={distance} min={0} max={20} step={1} onChange={setDistance} />
      </div>
      <div className="po-gap" />
      <Canvas height={(w) => Math.min(w / 4, 190) + 26} maxWidth={760} label={{ en: "Four dials. On each, the angle between the two hands depends only on the distance", ja: "4つの文字盤。どの文字盤でも、2本の針の間の角度は距離だけで決まる" }}>
        {({ w, h, narrow }) => {
          const r = Math.min(w / 8 - 6, (h - 26) / 2 - 4);
          return DIALS.map((rate, i) => (
            <g key={i}>
              <Dial x={(i + 0.5) * (w / 4)} y={r + 5} r={r} rate={rate} first={first} second={second} />
              <text x={(i + 0.5) * (w / 4)} y={h - 4} textAnchor="middle" style={{ fill: "var(--muted)" }}>
                {t({ en: `${((rate * 180) / Math.PI).toFixed(rate > 0.1 ? 0 : 1)}° a place`, ja: `${narrow ? "" : "位置"}1つで${((rate * 180) / Math.PI).toFixed(rate > 0.1 ? 0 : 1)}°` })}
              </text>
            </g>
          ));
        }}
      </Canvas>
      <div className="nl-key">
        <span>
          <span className="po-hand" style={{ background: toneColor(1) }} />
          <T en="query of the first word" ja="1つ目の単語のクエリ" />
        </span>
        <span>
          <span className="po-hand dashed" style={{ color: toneColor(2) }} />
          <T en="key of the second word" ja="2つ目の単語のキー" />
        </span>
      </div>
      <Plot
        x={[0, LAST]}
        y={[-8, 16]}
        height={240}
        maxWidth={760}
        xLabel={{ en: "place of the first word", ja: "1つ目の単語の位置" }}
        yLabel={{ en: "score", ja: "スコア" }}
        label={{ en: "The score at each place. With turned vectors it is a flat line", ja: "位置ごとのスコア。ベクトルを回す方法では、平らな線になる" }}
        series={[
          { id: "added", name: { en: `position vectors added, score ${added.toFixed(2)}`, ja: `位置のベクトルを足す：スコア${added.toFixed(2)}` }, y: curves.added, tone: 3, dashed: true },
          { id: "turned", name: { en: `vectors turned (RoPE), score ${turned.toFixed(2)}`, ja: `ベクトルを回す（RoPE）：スコア${turned.toFixed(2)}` }, y: curves.turned, tone: 4 },
        ]}
      >
        {(f) => (
          <>
            <circle cx={f.x(first)} cy={f.y(added)} r={7} style={{ fill: toneColor(3), stroke: "var(--panel)" }} strokeWidth={2} />
            <circle cx={f.x(first)} cy={f.y(turned)} r={7} style={{ fill: toneColor(4), stroke: "var(--panel)" }} strokeWidth={2} />
          </>
        )}
      </Plot>
      <Readout>
        {distance === 0 ? (
          <T en="Both words stand at the same place, so the hands point the same way on every dial, and the turned score is as high as it can be." ja="2つの単語が同じ位置にあるので、どの文字盤でも針は同じ向きです。そのため、回す方法のスコアは最大になります。" />
        ) : (
          <T
            en={`The words are ${distance} apart. Wherever you move them, the angle on each dial stays the same, so the turned score stays at ${turned.toFixed(2)}. With added vectors, the same pair gets another score at every place.`}
            ja={`2つの単語は${distance}だけ離れています。どこへ動かしても、それぞれの文字盤の角度は変わらないので、回す方法のスコアは${turned.toFixed(2)}のままです。足す方法では、同じ組でも、位置によってスコアが変わります。`}
          />
        )}
      </Readout>
    </div>
  );
}
