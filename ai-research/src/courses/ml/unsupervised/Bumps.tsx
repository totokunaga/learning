import { useRef, useState } from "react";
import { linspace, rng } from "../../../lib/math";
import { T } from "../../../i18n";
import { Plot, Readout, Slider, toneColor } from "../../../components/viz";
import { MarkLegend, Mark } from "../shared/marks";
import { DOMAIN, WAITS, bump, density, draw, peaks, shape } from "./density";

export function Bumps() {
  const [width, setWidth] = useState(1);
  const [drawn, setDrawn] = useState<readonly number[]>([]);
  const rand = useRef(rng(8));
  const n = peaks(width);
  const look = shape(width);
  const top = 1.15 * Math.max(...linspace(DOMAIN[0], DOMAIN[1], 351).map((x) => density(x, width)));

  return (
    <div>
      <Plot
        x={DOMAIN}
        y={[0, top]}
        height={300}
        xLabel={{ en: "Wait until the next eruption (minutes)", ja: "次の噴出までの時間（分）" }}
        yLabel={{ en: "Density", ja: "密度" }}
        label={{ en: "One bump for each of 25 observed waits, and their sum", ja: "観測された25回の待ち時間を1つずつ表す山と、その合計" }}
        series={[{ id: "sum", name: { en: "Sum of all bumps", ja: "すべての山の合計" }, tone: 1, y: (x) => density(x, width) }]}
      >
        {(f) => (
          <>
            <g clipPath={f.clip} style={{ fill: toneColor(1), stroke: toneColor(1) }} fillOpacity={0.12} strokeOpacity={0.6}>
              {WAITS.map((w, i) => (
                <path key={i} d={`${f.path((x) => bump(x, w, width) / WAITS.length)}`} />
              ))}
            </g>
            {WAITS.map((w, i) => (
              <Mark key={i} x={f.x(w)} y={f.bottom - 7} shape="circle" tone={1} r={4} />
            ))}
            {drawn.map((w, i) => w > DOMAIN[0] && w < DOMAIN[1] && <Mark key={i} x={f.x(w)} y={f.bottom - 24} shape="diamond" tone={2} r={4} hollow />)}
          </>
        )}
      </Plot>
      <MarkLegend
        items={[
          { shape: "circle", tone: 1, name: { en: "Observed waits", ja: "観測された待ち時間" } },
          { shape: "diamond", tone: 2, hollow: true, name: { en: "New waits drawn from the model", ja: "モデルから引いた新しい待ち時間" } },
        ]}
      />
      <div className="controls">
        <Slider
          label={{ en: "Width of each bump (minutes)", ja: "1つの山の幅（分）" }}
          min={1}
          max={12}
          step={0.5}
          value={width}
          onChange={(v) => {
            setWidth(v);
            setDrawn([]);
          }}
        />
        <button type="button" className="btn primary" onClick={() => setDrawn(draw(20, width, rand.current))}>
          <T en="Draw 20 new waits" ja="新しい待ち時間を20個引く" />
        </button>
      </div>
      <Readout>
        {look === "spiky" ? (
          <T
            en={`The curve has ${n} peaks. It treats small accidents in these 25 numbers as if they were rules of nature.`}
            ja={`曲線の山は${n}個あります。たまたまこの25個に出ただけの細かな偏りを、自然の規則のように扱っています。`}
          />
        ) : look === "filling" ? (
          <T
            en="The curve still has 2 peaks, but the dip between them is shallow. The bumps are so wide that they start to fill the gap near 65 minutes, where none of these 25 waits fell."
            ja="曲線の山はまだ2個ありますが、その間の谷は浅くなっています。山の幅が広いため、25回の待ち時間が1つもない65分前後の谷が、埋まり始めています。"
          />
        ) : look === "two" ? (
          <T
            en="The curve has 2 peaks. Waits near 50 minutes and near 80 minutes are common, and waits near 65 are much less common. The full record of 272 eruptions shows the same two peaks."
            ja="曲線の山は2個です。50分前後と80分前後の待ち時間が多く、65分前後はずっと少ないことがわかります。272回すべての記録を見ても、同じ2つの山があります。"
          />
        ) : (
          <T
            en="The curve has 1 peak. The bumps are so wide that they hid the gap near 65 minutes. New waits drawn from this model often land there."
            ja="曲線の山は1個です。それぞれの山の幅が広すぎて、65分前後の谷が隠れてしまいました。そのため、このモデルから引いた新しい待ち時間は、谷にもよく入ります。"
          />
        )}
      </Readout>
    </div>
  );
}
