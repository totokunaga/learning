import { useState } from "react";
import { clamp } from "../../../lib/math";
import { T, useT, type Bi } from "../../../i18n";
import { Choice, Plot, Readout, Slider, Stats, plural, toneColor } from "../../../components/viz";
import { GPUS, bytes, ridge } from "../shared/gpus";
import { attainable, fastest, intensity, layer, limitOf, vectorAdd, WIDTH } from "./roof";

type Pick = "a100" | "h100";
const PICKS: Readonly<Record<Pick, Bi>> = { a100: { en: "A100 (2020)", ja: "A100（2020年）" }, h100: { en: "H100 (2022)", ja: "H100（2022年）" } };
const fixed = (v: number) => (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2));

export function Roofline() {
  const t = useT();
  const [gpu, setGpu] = useState<Pick>("h100");
  const [power, setPower] = useState(0);
  const g = GPUS[gpu];
  const tokens = 2 ** power;
  const cost = layer(WIDTH, tokens);
  const ai = intensity(cost);
  const speed = attainable(g, ai);
  const add = intensity(vectorAdd(1));
  const memory = limitOf(g, ai) === "memory";

  return (
    <div>
      <div className="ix-two">
        <Choice label={{ en: "GPU", ja: "GPU" }} options={PICKS} value={gpu} onChange={setGpu} />
        <Slider
          label={{ en: "Tokens that share one load of the weights", ja: "1回読んだ重みを使うトークン数" }}
          value={power}
          min={0}
          max={12}
          step={1}
          format={(v) => (2 ** v).toLocaleString("en")}
          onChange={setPower}
        />
      </div>
      <Plot
        x={[0.02, 5000]}
        y={[0.1, 3000]}
        xScale="log"
        yScale="log"
        height={330}
        xLabel={{ en: "Arithmetic intensity (FLOPs per byte)", ja: "演算強度（1バイトあたりのFLOP）" }}
        yLabel={{ en: "Highest reachable speed, TFLOP/s", ja: "到達できる最高の速さ（TFLOP/s）" }}
        label={{ en: "A roofline chart with two operations on it", ja: "2つの計算を置いたルーフライン図" }}
        series={[
          { id: "tensor", name: { en: "Roof with Tensor Cores, bf16", ja: "Tensorコアの屋根（bf16）" }, tone: 1, y: (x) => attainable(g, x) },
          { id: "fp32", name: { en: "Roof of the ordinary cores, FP32", ja: "通常のコアの屋根（FP32）" }, tone: 3, dashed: true, y: (x) => attainable(g, x, g.fp32TFLOPS) },
        ]}
      >
        {(f) => {
          const rx = f.x(ridge(g));
          const lx = f.x(ai);
          const ly = f.y(speed);
          const right = lx > (f.left + f.right) / 2;
          return (
            <>
              <line x1={rx} x2={rx} y1={f.y(g.bf16TFLOPS)} y2={f.bottom} className="gk-ridge" />
              <text x={rx + 5} y={f.bottom - 8} className="gk-small">
                {t({ en: `ridge ${ridge(g).toFixed(0)}`, ja: `境目 ${ridge(g).toFixed(0)}` })}
              </text>
              <g style={{ fill: toneColor(2) }}>
                <circle cx={f.x(add)} cy={f.y(attainable(g, add, g.fp32TFLOPS))} r={6} />
              </g>
              <text x={f.x(add) + 9} y={f.y(attainable(g, add, g.fp32TFLOPS)) - 9} className="gk-small ix-halo">
                {t({ en: "vector add", ja: "ベクトルの足し算" })}
              </text>
              <g style={{ fill: toneColor(4) }}>
                <circle cx={lx} cy={ly} r={7} />
              </g>
              <text x={clamp(right ? lx - 10 : lx + 10, f.left + 4, f.right - 4)} y={clamp(ly + (ly < f.top + 40 ? 22 : -10), f.top + 12, f.bottom - 24)} textAnchor={right ? "end" : "start"} className="gk-small ix-halo">
                {t({ en: `layer, ${tokens.toLocaleString("en")} ${plural(tokens, "token")}`, ja: `層、${tokens.toLocaleString("en")}トークン` })}
              </text>
            </>
          );
        }}
      </Plot>
      <Stats
        items={[
          { name: { en: "Work", ja: "計算量" }, value: `${fixed(cost.flops / 1e9)} GFLOP` },
          { name: { en: "Memory traffic", ja: "メモリとのやりとり" }, value: bytes(cost.bytes) },
          { name: { en: "FLOPs per byte", ja: "1バイトあたりのFLOP" }, value: fixed(ai) },
          { name: { en: "Shortest time", ja: "最短の時間" }, value: `${fixed(fastest(g, cost) * 1e6)} µs` },
        ]}
      />
      <Readout>
        {memory ? (
          <T
            en={`The layer is ${WIDTH.toLocaleString("en")} × ${WIDTH.toLocaleString("en")} weights, 34 MB in bf16. With ${tokens} ${plural(tokens, "token")}, it does only ${fixed(ai)} FLOPs per byte, left of the ridge at ${ridge(g).toFixed(0)}. Memory limits it to ${fixed(speed)} TFLOP/s, ${fixed((speed / g.bf16TFLOPS) * 100)}% of the ${g.bf16TFLOPS} that the Tensor Cores could do.`}
            ja={`この層の重みは ${WIDTH.toLocaleString("en")} × ${WIDTH.toLocaleString("en")} 個で、bf16なら34MBです。${tokens}トークンでは1バイトあたり${fixed(ai)}FLOPしかなく、境目の${ridge(g).toFixed(0)}より左にあります。そのため速さはメモリで決まり、${fixed(speed)}TFLOP/sにとどまります。これは、Tensorコアが出せる${g.bf16TFLOPS}TFLOP/sの${fixed((speed / g.bf16TFLOPS) * 100)}%にすぎません。`}
          />
        ) : (
          <T
            en={`With ${tokens.toLocaleString("en")} tokens, the layer does ${fixed(ai)} FLOPs for each byte it moves to or from memory, right of the ridge at ${ridge(g).toFixed(0)}. Now arithmetic is the limit, and the Tensor Cores can run at their full ${g.bf16TFLOPS} TFLOP/s.`}
            ja={`${tokens.toLocaleString("en")}トークンでは、メモリとやりとりする1バイトあたり、層が${fixed(ai)}FLOPを行います。境目の${ridge(g).toFixed(0)}より右なので、今度は演算の速さが上限を決めます。そのためTensorコアは、最大の${g.bf16TFLOPS}TFLOP/sで動けます。`}
          />
        )}
      </Readout>
    </div>
  );
}
