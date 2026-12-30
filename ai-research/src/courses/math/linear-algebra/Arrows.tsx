import { useState } from "react";
import { clamp, dot, norm } from "../../../lib/math";
import { T } from "../../../i18n";
import { Handle, Plot, Readout, Stats, plain, toneColor, twoDecimals, type Frame } from "../../../components/viz";
import { agreement, angle, type V2 } from "./plane";

const LIMIT = 4;
const snap = (v: number) => clamp(Math.round(v * 2) / 2, -LIMIT, LIMIT);

function Arrow({ frame, to, tone, name }: { frame: Frame; to: V2; tone: 1 | 2; name: string }) {
  const [x, y] = [frame.x(to[0]), frame.y(to[1])];
  const away = to[1] >= 0 ? -16 : 26;
  return (
    <>
      <line x1={frame.x(0)} y1={frame.y(0)} x2={x} y2={y} style={{ stroke: toneColor(tone) }} strokeWidth={3} strokeLinecap="round" />
      <text x={clamp(x, frame.left + 12, frame.right - 12)} y={clamp(y + away, frame.top + 14, frame.bottom - 6)} textAnchor="middle" fontWeight={700}>
        {name}
      </text>
    </>
  );
}

export function Arrows() {
  const [a, setA] = useState<V2>([3, 1]);
  const [b, setB] = useState<V2>([1, 2.5]);
  const d = dot(a, b);
  const deg = angle(a, b);
  const cosine = deg === null ? null : d / (norm(a) * norm(b));

  return (
    <div>
      <Plot
        x={[-LIMIT, LIMIT]}
        y={[-LIMIT, LIMIT]}
        height={360}
        maxWidth={460}
        xLabel={{ en: "First number", ja: "1つ目の数" }}
        yLabel={{ en: "Second number", ja: "2つ目の数" }}
        label={{ en: "Two arrows from the origin that you can drag", ja: "原点から伸びる、ドラッグできる2本の矢印" }}
      >
        {(f) => (
          <>
            <line className="viz-axis" x1={f.left} x2={f.right} y1={f.y(0)} y2={f.y(0)} />
            <line className="viz-axis" x1={f.x(0)} x2={f.x(0)} y1={f.top} y2={f.bottom} />
            <Arrow frame={f} to={a} tone={1} name="a" />
            <Arrow frame={f} to={b} tone={2} name="b" />
            <Handle frame={f} at={a} step={0.5} tone={1} label={{ en: "Tip of arrow a", ja: "矢印aの先" }} onMove={(x, y) => setA([snap(x), snap(y)])} />
            <Handle frame={f} at={b} step={0.5} tone={2} label={{ en: "Tip of arrow b", ja: "矢印bの先" }} onMove={(x, y) => setB([snap(x), snap(y)])} />
          </>
        )}
      </Plot>
      <Stats
        items={[
          { name: { en: "Dot product", ja: "内積" }, value: `${plain(a[0])} × ${plain(b[0])} + ${plain(a[1])} × ${plain(b[1])} = ${plain(d)}` },
          { name: { en: "Angle", ja: "角度" }, value: deg === null ? "–" : `${deg.toFixed(0)}°` },
          { name: { en: "Cosine similarity", ja: "コサイン類似度" }, value: cosine === null ? "–" : twoDecimals(cosine) },
        ]}
      />
      <Readout>
        {
          {
            same: (
              <T
                en="The dot product is positive, so the angle between the arrows is less than 90°. They lean the same way."
                ja="内積はプラスなので、2本の矢印のなす角は90°より小さく、同じ側を向いています。"
              />
            ),
            "right-angle": (
              <T
                en="The dot product is 0. The arrows are at a right angle, or one has no length. Neither says anything about the other."
                ja="内積は0です。2本の矢印は直角に交わっているか、片方の長さが0です。どちらも、もう一方の向きについては何も教えてくれません。"
              />
            ),
            opposite: (
              <T en="The dot product is negative, so the angle between the arrows is more than 90°. They lean opposite ways." ja="内積はマイナスなので、2本の矢印のなす角は90°より大きく、反対側を向いています。" />
            ),
          }[agreement(a, b)]
        }
      </Readout>
    </div>
  );
}
