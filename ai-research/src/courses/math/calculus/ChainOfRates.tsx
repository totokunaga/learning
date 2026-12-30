import { useState } from "react";
import { motion } from "motion/react";
import { range } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Canvas, Readout, Slider, Stats, toneColor, twoDecimals, type Tone } from "../../../components/viz";
import { DISTANCE, nudge, TRUTH, type Link } from "./chain";
import "./Lesson.css";

/** Every row uses the same number of pixels per unit, so a bar that is twice as long is a change that is twice as big. */
const UNITS = 9.6;
const spring = { type: "spring", stiffness: 160, damping: 24 } as const;

type Row = { id: "w" | "p" | "loss"; tone: Tone; name: Bi; from: number; to: number };
const ROWS: readonly Row[] = [
  { id: "w", tone: 1, name: { en: "w, minutes per km", ja: "w（1kmあたりの分）" }, from: 10.5, to: 13.6 },
  { id: "p", tone: 4, name: { en: "Prediction, minutes", ja: "予測（分）" }, from: 21, to: 27.2 },
  { id: "loss", tone: 2, name: { en: "Loss", ja: "損失" }, from: 0, to: 9.2 },
];


export function ChainOfRates() {
  const t = useT();
  const [w, setW] = useState(13);
  const [by, setBy] = useState(0.4);
  const c = nudge(w, by);

  return (
    <div>
      <Canvas height={270} maxWidth={760} label={{ en: "A nudge in w spreads to the prediction, then to the loss", ja: "wの小さな変化が、予測、損失へと伝わる図" }}>
        {({ w: width }) => {
          const unit = (width - 44) / UNITS;
          const y = (i: number) => 44 + i * 92;
          const x = (r: Row, v: number) => 22 + (width - 44 - (r.to - r.from) * unit) / 2 + (v - r.from) * unit;
          const links: Readonly<Record<Row["id"], Link>> = c;
          return (
            <>
              {ROWS.slice(1).map((r, i) => {
                const [a, b] = [ROWS[i]!, r];
                const [p, q] = [links[a.id], links[b.id]];
                const [y1, y2] = [y(i) + 6, y(i + 1) - 6];
                const m = (y1 + y2) / 2;
                const d = `M${x(a, p.from)} ${y1}C${x(a, p.from)} ${m} ${x(b, q.from)} ${m} ${x(b, q.from)} ${y2}L${x(b, q.to)} ${y2}C${x(b, q.to)} ${m} ${x(a, p.to)} ${m} ${x(a, p.to)} ${y1}Z`;
                return (
                  <g key={r.id} style={{ fill: toneColor(b.tone), fillOpacity: 0.22 }}>
                    <motion.path initial={false} animate={{ d }} transition={spring} />
                  </g>
                );
              })}
              {ROWS.map((r, i) => {
                const l = links[r.id];
                const [x1, x2] = [x(r, l.from), x(r, l.to)];
                return (
                  <g key={r.id}>
                    <line className="viz-axis" x1={x(r, r.from)} x2={x(r, r.to)} y1={y(i)} y2={y(i)} />
                    {range(Math.floor(r.to) - Math.ceil(r.from) + 1).map((k) => {
                      const v = Math.ceil(r.from) + k;
                      return (
                        <g key={v}>
                          <line className="viz-axis" x1={x(r, v)} x2={x(r, v)} y1={y(i) - 4} y2={y(i) + 4} />
                          <text className="viz-tick mx-halo" x={x(r, v)} y={y(i) + 20} textAnchor="middle">
                            {v}
                          </text>
                        </g>
                      );
                    })}
                    <text className="mx-halo" x={width / 2} y={y(i) - 16} textAnchor="middle" fontWeight={600}>
                      {t(r.name)}
                    </text>
                    <g style={{ stroke: toneColor(r.tone), fill: toneColor(r.tone) }}>
                      <motion.line initial={false} animate={{ x1, x2 }} transition={spring} y1={y(i)} y2={y(i)} strokeWidth={8} strokeLinecap="butt" />
                      <motion.circle initial={false} animate={{ cx: x1 }} transition={spring} cy={y(i)} r={5} />
                      <motion.path
                        initial={false}
                        animate={{ x: x2 }}
                        transition={spring}
                        stroke="none"
                        d={l.to >= l.from ? `M0 ${y(i) - 9}L11 ${y(i)}L0 ${y(i) + 9}Z` : `M0 ${y(i) - 9}L-11 ${y(i)}L0 ${y(i) + 9}Z`}
                      />
                    </g>
                  </g>
                );
              })}
            </>
          );
        }}
      </Canvas>
      <div className="controls">
        <Slider label={{ en: "w", ja: "w" }} min={10.6} max={13} step={0.1} value={w} onChange={setW} />
        <Slider label={{ en: "Nudge: raise w by", ja: "wを増やす量" }} min={0.05} max={0.5} step={0.05} value={by} onChange={setBy} />
      </div>
      <Stats
        items={[
          { name: { en: "Rate, w to prediction", ja: "wから予測への割合" }, value: `× ${DISTANCE}` },
          { name: { en: "Rate, prediction to loss", ja: "予測から損失への割合" }, value: `× ${twoDecimals(c.dLoss)}` },
          { name: { en: "Chain rule: multiply", ja: "連鎖律（掛け合わせる）" }, value: `${DISTANCE} × ${twoDecimals(c.dLoss)} = ${twoDecimals(c.product)}` },
          { name: { en: "Measured: loss change ÷ nudge", ja: "実測（損失の変化 ÷ 増やした量）" }, value: twoDecimals(c.measured) },
        ]}
      />
      <Readout>
        {Math.abs(c.product) < 0.05 ? (
          <T
            en={`The prediction is exactly ${TRUTH} minutes. The second rate is 0, so the product is 0. The loss is at its lowest point.`}
            ja={`予測がちょうど${TRUTH}分になりました。2つ目の割合が0なので、積も0です。損失は、いちばん低いところにあります。`}
          />
        ) : c.product > 0 ? (
          <T
            en={`The prediction is too high. Raising w by ${twoDecimals(by)} moves the prediction by ${twoDecimals(by * DISTANCE)} and the loss by ${twoDecimals(c.loss.to - c.loss.from)}. The product is positive, so lower w to shrink the loss.`}
            ja={`予測が大きすぎます。wを${twoDecimals(by)}増やすと、予測は${twoDecimals(by * DISTANCE)}、損失は${twoDecimals(c.loss.to - c.loss.from)}動きます。積がプラスなので、損失を減らすにはwを小さくします。`}
          />
        ) : c.loss.to >= c.loss.from ? (
          <T
            en={`The prediction is too low, so the product is negative: raising w a little shrinks the loss. But raising w by ${twoDecimals(by)} carries the prediction past ${TRUTH}, to ${twoDecimals(c.p.to)} minutes, so the loss moves by ${twoDecimals(c.loss.to - c.loss.from)} instead of falling. Shrink the nudge.`}
            ja={`予測が小さすぎるので、積はマイナスです。つまり、wを少しだけ増やせば損失は減ります。しかし、wを${twoDecimals(by)}増やすと、予測は${TRUTH}分を通り越して${twoDecimals(c.p.to)}分になるので、損失は減らずに${twoDecimals(c.loss.to - c.loss.from)}動きます。増やす量を小さくしてみましょう。`}
          />
        ) : (
          <T
            en={`The prediction is too low. Raising w by ${twoDecimals(by)} moves the prediction by ${twoDecimals(by * DISTANCE)} and the loss by ${twoDecimals(c.loss.to - c.loss.from)}. The product is negative, so raise w to shrink the loss.`}
            ja={`予測が小さすぎます。wを${twoDecimals(by)}増やすと、予測は${twoDecimals(by * DISTANCE)}、損失は${twoDecimals(c.loss.to - c.loss.from)}動きます。積がマイナスなので、損失を減らすにはwを大きくします。`}
          />
        )}
      </Readout>
    </div>
  );
}
