import { useState, type PointerEvent } from "react";
import { Stage, Steady } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { useNarrow } from "../../../components/useNarrow";
import { GAP_MS, GOOGLE_PPM, lostShare, offsetMs, stamps, SYNCS_S, worstSkewMs } from "./clock";

/** The chart is narrower on a phone, so its text stays readable when it scales down. */
const WIDE = 480;
const NARROW = 360;
const H = 250;
const L = 58;
const R = 14;
const TOP = 16;
const BOTTOM = 40;
const CYCLES = 2;

const SYNC_NAME: Record<(typeof SYNCS_S)[number], Bi> = {
  30: { en: "every 30 s", ja: "30秒ごと" },
  1024: { en: "every 1,024 s", ja: "1,024秒ごと" },
  86400: { en: "once a day", ja: "1日に1回" },
};

/** A duration in ms, worded with the unit that keeps the number short. */
function ms(v: number): Bi {
  if (v >= 1000) return { en: `${(v / 1000).toFixed(1)} s`, ja: `${(v / 1000).toFixed(1)}秒` };
  const text = `${v < 10 ? v.toFixed(1) : Math.round(v)} ms`;
  return { en: text, ja: text };
}

/** Labels a tick on the offset axis, keeping whole numbers whole. */
function tick(v: number): Bi {
  if (v >= 1000 || !Number.isInteger(v)) return ms(v);
  const text = `${v} ms`;
  return { en: text, ja: text };
}

/** A span of seconds, for the time axis. */
function span(s: number): Bi {
  if (s < 120) return { en: `${s} s`, ja: `${s}秒` };
  if (s < 7200) return { en: `${Math.round(s / 60)} min`, ja: `${Math.round(s / 60)}分` };
  if (s < 172_800) return { en: `${Math.round(s / 3600)} h`, ja: `${Math.round(s / 3600)}時間` };
  return { en: `${Math.round(s / 86_400)} days`, ja: `${Math.round(s / 86_400)}日` };
}

/** Rounds up to 1, 2 or 5 times a power of ten, for a clean top of the axis. */
function niceCeil(v: number) {
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 2, 5, 10].map((m) => m * p).find((n) => n >= v)!;
}

export function ClockStage() {
  const t = useT();
  const W = useNarrow() ? NARROW : WIDE;
  const [drift, setDrift] = useState<number>(GOOGLE_PPM);
  const [sync, setSync] = useState<(typeof SYNCS_S)[number]>(30);
  /** Where the writes happen, in sync intervals from the left edge of the chart. */
  const [at, setAt] = useState(0.8);

  const worst = worstSkewMs(drift, sync);
  const yMax = niceCeil(Math.max(worst, GAP_MS * 2) * 1.1);
  const x = (cycles: number) => L + (cycles / CYCLES) * (W - L - R);
  const y = (v: number) => TOP + (1 - v / yMax) * (H - TOP - BOTTOM);
  const since = (at % 1) * sync;
  const off = offsetMs(drift, since);
  const s = stamps(drift, since);
  const lost = lostShare(drift, sync);
  const cross = Math.min(1, GAP_MS / worst);

  const line = Array.from({ length: CYCLES }, (_, c) => `M${x(c)},${y(0)} L${x(c + 1)},${y(worst)}`).join(" ");
  const drops = Array.from({ length: CYCLES }, (_, c) => `M${x(c + 1)},${y(worst)} L${x(c + 1)},${y(0)}`).join(" ");
  const danger =
    worst > GAP_MS
      ? Array.from(
          { length: CYCLES },
          (_, c) => `M${x(c + cross)},${y(GAP_MS)} L${x(c + 1)},${y(worst)} L${x(c + 1)},${y(GAP_MS)} Z`,
        ).join(" ")
      : "";

  const pick = (e: PointerEvent<SVGSVGElement>) => {
    if (e.type === "pointermove" && e.buttons === 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    setAt(Math.min(CYCLES - 0.01, Math.max(0, ((px - L) / (W - L - R)) * CYCLES)));
  };

  const verdict: Bi =
    s.winner === "b"
      ? { en: "Last write wins keeps x = 2. Right: B wrote last.", ja: "後勝ちでx = 2が残ります。正解です。Bがあとに書いたからです。" }
      : s.winner === "a"
        ? {
            en: `Last write wins keeps x = 1 and silently drops x = 2, though B wrote ${GAP_MS} ms later.`,
            ja: `後勝ちでx = 1が残り、x = 2は何の知らせもなく捨てられます。Bのほうが${GAP_MS} msあとに書いたのにです。`,
          }
        : { en: "Both writes get the same timestamp, so a tiebreak picks one at random.", ja: "2つの書き込みが同じタイムスタンプになり、どちらを残すかはくじで決まります。" };

  return (
    <Stage
      title={{ en: "How far a clock drifts", ja: "時計はどこまでずれるか" }}
      hint={{
        en: "Drag across the chart to pick when the two writes happen. Here B writes 3 ms after A. In the red area, node 3's clock is more than those 3 ms behind, so B's write gets the smaller timestamp and is lost. Then lower the drift to 100 ppm, which keeps the clock at most 3 ms behind, and watch the red area disappear. Last, pick once a day and watch it grow.",
        ja: "グラフの上をドラッグして、2つの書き込みが起きる時刻を選びましょう。ここでは、BはAの3 ms後に書きます。赤い部分では、ノード3の時計がその3 msより大きく遅れているので、Bの書き込みのタイムスタンプのほうが小さくなり、消えます。次に、ずれる速さを100 ppmまで下げましょう。遅れが3 msを超えなくなり、赤い部分が消えます。最後に「1日に1回」を選ぶと、赤い部分が広がります。",
      }}
    >
      <div className="flt-y-title">
        {t({ en: "How far node 3's clock is behind node 1", ja: "ノード3の時計がノード1より遅れている量" })}
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="flt-chart"
        role="img"
        aria-label={t({
          en: `Node 3's clock falls behind by up to ${t(ms(worst))} between syncs`,
          ja: `ノード3の時計は、同期と同期のあいだに最大${t(ms(worst))}遅れる`,
        })}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          pick(e);
        }}
        onPointerMove={pick}
      >
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1={L} x2={W - R} y1={y(yMax * f)} y2={y(yMax * f)} className="flt-grid" />
            <text x={L - 8} y={y(yMax * f) + 5} textAnchor="end" className="flt-axis">
              {t(tick(yMax * f))}
            </text>
          </g>
        ))}
        {Array.from({ length: CYCLES + 1 }, (_, c) => (
          <text key={c} x={x(c)} y={H - BOTTOM + 22} textAnchor={c === 0 ? "start" : c === CYCLES ? "end" : "middle"} className="flt-axis">
            {c === 0 ? "0" : t(span(c * sync))}
          </text>
        ))}
        {danger && <path d={danger} className="flt-danger" />}
        <line x1={L} x2={W - R} y1={y(GAP_MS)} y2={y(GAP_MS)} className="flt-gap" />
        {/* A legend in the top left, which the rising line never reaches. */}
        <line x1={L + 8} x2={L + 30} y1={TOP + 24} y2={TOP + 24} className="flt-gap" />
        <text x={L + 36} y={TOP + 29} className="flt-axis flt-gap-label">
          {t({ en: `gap between the writes: ${GAP_MS} ms`, ja: `書き込みの間隔：${GAP_MS} ms` })}
        </text>
        <path d={line} className="flt-line" />
        <path d={drops} className="flt-drop" />
        <text x={x(1) - 6} y={y(0) - 8} textAnchor="end" className="flt-axis">
          {t({ en: "NTP sync", ja: "NTPで修正" })}
        </text>
        <line x1={x(at)} x2={x(at)} y1={TOP} y2={y(0)} className="flt-cursor" />
        <circle cx={x(at)} cy={y(off)} r={6} className="flt-dot" />
      </svg>
      <div className="controls">
        <label className="flt-slider">
          <span>
            <T en="Drift of node 3's clock" ja="ノード3の時計のずれる速さ" />{" "}
            <strong className="mono">
              <Steady all={["200 ppm"]}>{`${drift} ppm`}</Steady>
            </strong>
          </span>
          <input type="range" min={10} max={200} step={10} value={drift} onChange={(e) => setDrift(Number(e.target.value))} />
        </label>
        <div className="flt-chips" role="group" aria-label={t({ en: "How often NTP corrects the clock", ja: "NTPが時計を直す間隔" })}>
          {SYNCS_S.map((v) => (
            <button key={v} type="button" className="flt-chip" aria-pressed={v === sync} onClick={() => setSync(v)}>
              {t(SYNC_NAME[v])}
            </button>
          ))}
        </div>
      </div>
      <div className="flt-tiles">
        <div className="flt-tile">
          <span className="flt-tile-key">
            <T en="Worst skew" ja="最大のずれ" />
          </span>
          <strong className="mono">{t(ms(worst))}</strong>
          <span className="flt-muted mono">{`${drift} ppm × ${sync.toLocaleString("en")} s`}</span>
        </div>
        <div className="flt-tile">
          <span className="flt-tile-key">
            <T en="B's write lost" ja="Bの書き込みが消える" />
          </span>
          <strong className="mono">{Math.round(lost * 100)}%</strong>
          <span className="flt-muted">
            <T en="of the time between syncs" ja="同期から次の同期までの時間のうち、この割合" />
          </span>
        </div>
      </div>
      <div className="flt-readout" aria-live="polite">
        <p>
          <span className="flt-who">
            <T en="At the picked moment" ja="選んだ時刻では" />
          </span>{" "}
          {t({
            en: `node 3 is ${t(ms(off))} behind node 1. A's x = 1 gets ${s.a.toFixed(4)} s on node 1. B's x = 2 gets ${s.b.toFixed(4)} s on node 3.`,
            ja: `ノード3はノード1より${t(ms(off))}遅れています。Aのx = 1はノード1で${s.a.toFixed(4)}秒、Bのx = 2はノード3で${s.b.toFixed(4)}秒というタイムスタンプになります。`,
          })}
        </p>
        <p>{t(verdict)}</p>
      </div>
      <p className="flt-note">
        <T
          en="This demo assumes that node 1's clock is exact, the drift is steady, and each sync sets node 3's clock exactly right. Real NTP leaves some error and usually slows or speeds the clock instead of jumping. 1,024 s is NTP's longest usual wait between checks."
          ja="簡単にしています。ノード1の時計は正確で、ずれる速さは一定で、同期のたびにノード3の時計はぴったり正しくなるとしています。本物のNTPでは誤差が残り、時計を跳ばすかわりに、ふつうは進み方を少し速めたり遅めたりして直します。1,024秒は、NTPが時刻を確かめる間隔として、ふつう使われるいちばん長い値です。"
        />
      </p>
    </Stage>
  );
}
