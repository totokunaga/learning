import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Stage, Steady, useTicker } from "../../../components/ui";
import { T, useT } from "../../../i18n";
import { DURATION, OUTAGE, RETAIN_S, simulate, summarize } from "./lag";

const H = 250;
const PAD = { left: 64, right: 28, top: 22, bottom: 34 };
const PLAY_STEP = 2;
const PLAY_MS = 50;
const COMMAND = "$ kafka-consumer-groups.sh --bootstrap-server broker:9092 --describe --group click-counter";

const fmt = (n: number) => n.toLocaleString("en-US");
/** Pads columns the way kafka-consumer-groups.sh lines them up. */
const WIDTHS = [8, 11, 16, 16];
/** A narrow screen drops the TOPIC column so that LAG stays in view. */
const row = (cells: readonly string[], skip: number) => cells.slice(skip).map((c, i) => c.padEnd(WIDTHS[i + skip]!)).join("");

/** The smallest of 1, 2 or 5 times a power of ten that is at least `v`. */
function niceCeil(v: number) {
  const p = 10 ** Math.floor(Math.log10(Math.max(v, 1)));
  return [1, 2, 5, 10].map((m) => m * p).find((x) => x >= v)!;
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(640);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

function Slider({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  const t = useT();
  return (
    <label className="streams-slider">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <span className="streams-slider-value">{t({ en: `${fmt(value)} messages/s`, ja: `毎秒${fmt(value)}件` })}</span>
    </label>
  );
}

export function LagChart() {
  const t = useT();
  const [produce, setProduce] = useState(400);
  const [consume, setConsume] = useState(1000);
  const [now, setNow] = useState(DURATION);
  const [playing, setPlaying] = useState(false);
  const [box, width] = useWidth<HTMLDivElement>();

  const frames = useMemo(() => simulate({ produce, consume }), [produce, consume]);
  const sum = summarize(frames);
  const kept = produce * RETAIN_S;
  const top = niceCeil(Math.max(sum.peak, kept) * 1.1);

  useTicker(playing, PLAY_MS, () =>
    setNow((n) => {
      if (n + PLAY_STEP >= DURATION) setPlaying(false);
      return Math.min(DURATION, n + PLAY_STEP);
    }),
  );

  const w = Math.max(280, width);
  const plotW = w - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const x = (s: number) => PAD.left + (s / DURATION) * plotW;
  const y = (v: number) => PAD.top + plotH - (v / top) * plotH;
  const path = (fs: typeof frames) => fs.map((f, i) => `${i ? "L" : "M"}${x(f.t).toFixed(1)},${y(f.lag).toFixed(1)}`).join("");
  const cur = frames[Math.round(now)]!;
  const firstLoss = frames.find((f) => f.lost > 0);

  const scrub = (e: ReactPointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const s = ((e.clientX - r.left - PAD.left) / plotW) * DURATION;
    setPlaying(false);
    setNow(Math.max(0, Math.min(DURATION, Math.round(s))));
  };

  const yTicks = [0, top / 2, top];
  const xTicks = [0, 30, 60, 90, 120, 150];
  const narrow = w < 460;

  return (
    <Stage
      title={{ en: "Consumer lag during a restart", ja: "再起動のあいだのコンシューマラグ" }}
      hint={{
        en: "Press Play. Watch the lag climb while the consumer is down, then fall after it restarts. Then drag the consumer's rate close to the producer's rate, or below it. Watch Back to zero grow, or turn to Never.",
        ja: "「再生」を押しましょう。コンシューマが止まっているあいだラグが増え、再起動すると減っていきます。次に、コンシューマの速さをプロデューサの速さに近づけるか、それより遅くしてみましょう。「ゼロに戻るまで」の時間が長くなるか、「戻らない」になります。",
      }}
    >
      <div className="controls streams-rates">
        <Slider label={t({ en: "Producer writes", ja: "プロデューサが書く" })} value={produce} min={100} max={1000} step={100} onChange={setProduce} />
        <Slider label={t({ en: "Consumer can process", ja: "コンシューマが処理できる" })} value={consume} min={100} max={1500} step={100} onChange={setConsume} />
      </div>

      <div ref={box} className="streams-chart">
        <svg
          width={w}
          height={H}
          viewBox={`0 0 ${w} ${H}`}
          role="img"
          aria-label={t({
            en: `Line chart of consumer lag over ${DURATION} seconds. Lag peaks at ${fmt(sum.peak)} messages.`,
            ja: `${DURATION}秒間のコンシューマラグの折れ線グラフ。ラグの最大は${fmt(sum.peak)}件です。`,
          })}
          onPointerMove={(e) => e.buttons === 1 || e.pointerType === "mouse" ? scrub(e) : undefined}
          onPointerDown={scrub}
        >
          <rect className="streams-chart-outage" x={x(OUTAGE.from)} y={PAD.top} width={x(OUTAGE.to) - x(OUTAGE.from)} height={plotH} />
          <text className="streams-chart-note" x={x(OUTAGE.from) + 6} y={PAD.top + 16} textAnchor="start">
            {t({ en: "Consumer down", ja: "コンシューマ停止" })}
          </text>
          {yTicks.map((v) => (
            <g key={v}>
              <line className="streams-chart-grid" x1={PAD.left} x2={w - PAD.right} y1={y(v)} y2={y(v)} />
              <text className="streams-chart-tick" x={PAD.left - 8} y={y(v) + 4} textAnchor="end">
                {fmt(v)}
              </text>
            </g>
          ))}
          {xTicks.map((s) => (
            <text key={s} className="streams-chart-tick" x={x(s)} y={H - PAD.bottom + 18} textAnchor="middle">
              {t({ en: `${s} s`, ja: `${s}秒` })}
            </text>
          ))}
          <line className="streams-chart-keep" x1={PAD.left} x2={w - PAD.right} y1={y(kept)} y2={y(kept)} />
          <text className="streams-chart-keep-label" x={PAD.left + 8} y={y(kept) - 6} textAnchor="start">
            {narrow
              ? t({ en: `Kept: ${RETAIN_S} s. Lag past this is lost.`, ja: `残す量：${RETAIN_S}秒分（超えると消える）` })
              : t({ en: `The broker keeps ${RETAIN_S} s of messages. Lag past this line is lost.`, ja: `ブローカーが残すのは${RETAIN_S}秒分。この線を超えたぶんは消えます` })}
          </text>
          <path className="streams-chart-line future" d={path(frames)} />
          <path className="streams-chart-line" d={path(frames.slice(0, Math.round(now) + 1))} />
          {firstLoss && firstLoss.t <= now && <circle className="streams-chart-loss" cx={x(firstLoss.t)} cy={y(firstLoss.lag)} r={5} />}
          <line className="streams-chart-cursor" x1={x(cur.t)} x2={x(cur.t)} y1={PAD.top} y2={PAD.top + plotH} />
          <circle className="streams-chart-dot" cx={x(cur.t)} cy={y(cur.lag)} r={5} />
        </svg>
      </div>

      <div className="controls">
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            if (!playing && now >= DURATION) setNow(0);
            setPlaying((p) => !p);
          }}
        >
          <Steady all={[t({ en: "Pause", ja: "一時停止" }), t({ en: "Play", ja: "再生" })]}>{playing ? t({ en: "Pause", ja: "一時停止" }) : t({ en: "Play", ja: "再生" })}</Steady>
        </button>
        <label className="streams-slider streams-time">
          <span>
            <T en="Time" ja="時刻" />
          </span>
          <input
            type="range"
            min={0}
            max={DURATION}
            step={1}
            value={now}
            onChange={(e) => {
              setPlaying(false);
              setNow(Number(e.target.value));
            }}
          />
          <span className="streams-slider-value">{t({ en: `${cur.t} s`, ja: `${cur.t}秒` })}</span>
        </label>
      </div>

      <pre className="streams-shell" aria-label={t({ en: "What kafka-consumer-groups.sh would print at this moment", ja: "この時点でkafka-consumer-groups.shが表示する内容" })}>
        <span className="streams-shell-cmd">{COMMAND}</span>
        {"\n"}
        {row(["TOPIC", "PARTITION", "CURRENT-OFFSET", "LOG-END-OFFSET"], narrow ? 1 : 0) + "LAG\n"}
        {row(["clicks", "0", String(cur.committed), String(cur.end)], narrow ? 1 : 0)}
        <span className={cur.lag > 0 ? "streams-hot" : undefined}>{cur.lag}</span>
      </pre>

      <dl className="streams-stats">
        <div>
          <dt>
            <T en={`Lag at ${cur.t} s`} ja={`${cur.t}秒の時点のラグ`} />
          </dt>
          <dd className={cur.lag > 0 ? "streams-hot" : undefined}>
            <T en={`${fmt(cur.lag)} messages`} ja={`${fmt(cur.lag)}件`} />
          </dd>
        </div>
        <div>
          <dt>
            <T en="Peak lag" ja="ラグの最大" />
          </dt>
          <dd>
            <T en={`${fmt(sum.peak)} messages`} ja={`${fmt(sum.peak)}件`} />
          </dd>
        </div>
        <div>
          <dt>
            <T en="Back to zero" ja="ゼロに戻るまで" />
          </dt>
          <dd className={sum.catchUp === null ? "streams-hot" : undefined}>
            {sum.catchUp === null ? (
              <T en="Never" ja="戻らない" />
            ) : (
              <T en={`${sum.catchUp} s after the restart`} ja={`再起動から${sum.catchUp}秒`} />
            )}
          </dd>
        </div>
        <div>
          <dt>
            <T en={`Lost by ${cur.t} s`} ja={`${cur.t}秒までに消えた数`} />
          </dt>
          <dd className={cur.lost > 0 ? "streams-hot" : undefined}>
            <T en={`${fmt(cur.lost)} messages`} ja={`${fmt(cur.lost)}件`} />
          </dd>
        </div>
      </dl>
      <p className="streams-note">
        <T
          en={`To fit on screen, this broker keeps only ${RETAIN_S} seconds of messages. Kafka keeps 7 days by default, so a real consumer has days, not seconds, to catch up.`}
          ja={`画面に収まるように、このブローカーは${RETAIN_S}秒分のメッセージしか残しません。Kafkaの初期設定は7日間なので、本物のコンシューマには、追いつくまで秒ではなく何日もの余裕があります。`}
        />
      </p>
    </Stage>
  );
}
