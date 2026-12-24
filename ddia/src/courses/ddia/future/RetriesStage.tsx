import { useState, type PointerEvent } from "react";
import { Stage } from "../../../components/ui";
import { useT } from "../../../i18n";
import { MAX_ATTEMPTS, retryStats } from "./retries";
import { useBoxWidth } from "./sceneBox";

const PAD = { left: 52, right: 24, top: 16, bottom: 48 };
/** Where the lines get their names: near the left, where the two lines are far apart. */
const LABEL_MS = 150;
const X_MIN = 100;
const X_MAX = 5000;
const Y_MAX = 1000;
const X_TICKS = [100, 200, 500, 1000, 2000, 5000];
/** Fewer ticks on a phone, so the labels don't touch. */
const X_TICKS_NARROW = [100, 300, 1000, 5000];
const Y_TICKS = [0, 250, 500, 750, 1000];
/** Slider steps: 0 to 100, spread evenly on a log scale of the timeout. */
const STEPS = 100;

const stepToMs = (s: number) => Math.round(X_MIN * Math.exp((s / STEPS) * Math.log(X_MAX / X_MIN)));
const seconds = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(ms % 1000 === 0 ? 0 : 1)} s` : `${ms} ms`);
const SAMPLES = Array.from({ length: 61 }, (_, i) => X_MIN * Math.exp((i / 60) * Math.log(X_MAX / X_MIN)));

export default function RetriesStage() {
  const t = useT();
  const [step, setStep] = useState(70);
  const [lossTenths, setLossTenths] = useState(10);
  const [hover, setHover] = useState<number | null>(null);
  // The chart draws at its real width, so its text stays the same size on a phone.
  const box = useBoxWidth(600);
  const W = Math.max(300, box.width);
  const narrow = W < 460;
  const H = narrow ? 250 : 290;
  const xTicks = narrow ? X_TICKS_NARROW : X_TICKS;
  const xOf = (ms: number) => PAD.left + (Math.log(ms / X_MIN) / Math.log(X_MAX / X_MIN)) * (W - PAD.left - PAD.right);
  const msOf = (x: number) => X_MIN * Math.exp(((x - PAD.left) / (W - PAD.left - PAD.right)) * Math.log(X_MAX / X_MIN));
  const yOf = (v: number) => PAD.top + (1 - v / Y_MAX) * (H - PAD.top - PAD.bottom);
  const timeoutMs = stepToMs(step);
  const loss = lossTenths / 1000;

  const curve = (useId: boolean) =>
    SAMPLES.map((ms, i) => `${i === 0 ? "M" : "L"}${xOf(ms).toFixed(1)},${yOf(retryStats({ timeoutMs: ms, loss, useId }).doubleCharges).toFixed(1)}`).join(" ");
  const plain = retryStats({ timeoutMs, loss, useId: false });
  const keyed = retryStats({ timeoutMs, loss, useId: true });
  const hovered = hover === null ? null : retryStats({ timeoutMs: hover, loss, useId: false });
  const endPlain = retryStats({ timeoutMs: X_MAX, loss, useId: false }).doubleCharges;

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    setHover(x < PAD.left || x > W - PAD.right ? null : Math.round(msOf(x)));
  };

  return (
    <Stage
      title={{ en: "Double charges per 1,000 payments", ja: "支払い1,000件あたりの二重請求" }}
      hint={{
        en: "Drag the timeout slider, then the loss slider, and watch the no-ID line. A short timeout gives up on slow replies and retries payments that already went through. A long one still can't save a reply that was lost. The with-ID line stays at 0.",
        ja: "タイムアウトのスライダーを動かし、次に損失のスライダーを動かして、「操作IDなし」の線を見てみましょう。タイムアウトが短いと、遅いだけの応答をあきらめて、すでに済んだ支払いをやり直します。長くしても、消えた応答は取り戻せません。「操作IDあり」の線は0のままです。",
      }}
    >
      <div ref={box.ref}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="future-chart"
          role="img"
          aria-label={t({
            en: `Line chart. Without operation IDs, double charges fall from about ${Math.round(retryStats({ timeoutMs: X_MIN, loss, useId: false }).doubleCharges)} per 1,000 at a 0.1 s timeout to about ${Math.round(endPlain)} at 5 s. With operation IDs they stay at 0.`,
            ja: `折れ線グラフ。操作IDがないと、二重請求は1,000件あたり、タイムアウト0.1秒で約${Math.round(retryStats({ timeoutMs: X_MIN, loss, useId: false }).doubleCharges)}件、5秒で約${Math.round(endPlain)}件です。操作IDがあると、ずっと0件です。`,
          })}
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
        >
          {Y_TICKS.map((v) => (
            <g key={v}>
              <line x1={PAD.left} x2={W - PAD.right} y1={yOf(v)} y2={yOf(v)} className="future-grid" />
              <text x={PAD.left - 8} y={yOf(v) + 4} textAnchor="end" className="future-tick">
                {v.toLocaleString("en-US")}
              </text>
            </g>
          ))}
          {xTicks.map((ms) => (
            <text key={ms} x={xOf(ms)} y={H - PAD.bottom + 18} textAnchor="middle" className="future-tick">
              {seconds(ms)}
            </text>
          ))}
          <text x={(PAD.left + W - PAD.right) / 2} y={H - 8} textAnchor="middle" className="future-axis">
            {t({ en: "Client timeout", ja: "クライアントのタイムアウト" })}
          </text>

          <path d={curve(false)} className="future-line bad" />
          <path d={curve(true)} className="future-line good" />
          <text x={xOf(LABEL_MS) + 8} y={yOf(retryStats({ timeoutMs: LABEL_MS, loss, useId: false }).doubleCharges) - 8} className="future-end">
            {t({ en: "no operation ID", ja: "操作IDなし" })}
          </text>
          <text x={xOf(LABEL_MS) + 8} y={yOf(0) - 8} className="future-end">
            {t({ en: "with operation ID", ja: "操作IDあり" })}
          </text>

          <line x1={xOf(timeoutMs)} x2={xOf(timeoutMs)} y1={PAD.top} y2={H - PAD.bottom} className="future-marker" />
          <circle cx={xOf(timeoutMs)} cy={yOf(plain.doubleCharges)} r={5} className="future-dot bad" />

          {hover !== null && hovered && (
            <g className="future-hover" pointerEvents="none">
              <line x1={xOf(hover)} x2={xOf(hover)} y1={PAD.top} y2={H - PAD.bottom} className="future-crosshair" />
              <rect x={Math.min(xOf(hover) + 8, W - PAD.right - 150)} y={PAD.top + 4} width={150} height={58} rx={6} className="future-tip" />
              <text x={Math.min(xOf(hover) + 16, W - PAD.right - 142)} y={PAD.top + 22} className="future-tip-text">
                {seconds(hover)}
              </text>
              <text x={Math.min(xOf(hover) + 16, W - PAD.right - 142)} y={PAD.top + 39} className="future-tip-text">
                {t({ en: `no ID: ${Math.round(hovered.doubleCharges)}`, ja: `IDなし：${Math.round(hovered.doubleCharges)}件` })}
              </text>
              <text x={Math.min(xOf(hover) + 16, W - PAD.right - 142)} y={PAD.top + 55} className="future-tip-text">
                {t({ en: "with ID: 0", ja: "IDあり：0件" })}
              </text>
            </g>
          )}
        </svg>
      </div>

      <div className="future-sliders">
        <label className="future-slider">
          <span>
            {t({ en: "Timeout", ja: "タイムアウト" })} <strong>{seconds(timeoutMs)}</strong>
          </span>
          <input type="range" min={0} max={STEPS} value={step} onChange={(e) => setStep(Number(e.target.value))} />
        </label>
        <label className="future-slider">
          <span>
            {t({ en: "Requests or replies lost, each way", ja: "片道で消えるリクエストや応答" })} <strong>{(lossTenths / 10).toFixed(1)}%</strong>
          </span>
          <input type="range" min={0} max={50} value={lossTenths} onChange={(e) => setLossTenths(Number(e.target.value))} />
        </label>
      </div>

      <div className="future-figures">
        <div className="future-figure">
          <span className="future-figure-label">{t({ en: "Double charges, no ID", ja: "二重請求（IDなし）" })}</span>
          <span className="future-figure-value">{Math.round(plain.doubleCharges)}</span>
        </div>
        <div className="future-figure">
          <span className="future-figure-label">{t({ en: "Double charges, with ID", ja: "二重請求（IDあり）" })}</span>
          <span className="future-figure-value">{Math.round(keyed.doubleCharges)}</span>
        </div>
        <div className="future-figure">
          <span className="future-figure-label">{t({ en: "Retries, either way", ja: "やり直し（どちらでも）" })}</span>
          <span className="future-figure-value">{Math.round(plain.retries)}</span>
        </div>
      </div>
      <p className="future-note">
        {t({
          en: `Per 1,000 payments. The demo makes up its numbers: the server answers in 0.2 s at the median and in about 1.3 s at p99, and a client tries at most ${MAX_ATTEMPTS} times. A real team reads these from its own logs.`,
          ja: `支払い1,000件あたりの値です。このデモの数字は作りものです。サーバーの応答時間は中央値で0.2秒、p99で約1.3秒とし、クライアントは最大${MAX_ATTEMPTS}回まで試します。実際のチームは、自分たちのログからこれらの値を読み取ります。`,
        })}
      </p>
    </Stage>
  );
}
