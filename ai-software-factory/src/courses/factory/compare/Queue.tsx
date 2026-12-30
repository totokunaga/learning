import { useId, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useNarrow } from "../../../components/useNarrow";
import { T, useT, type Bi } from "../../../i18n";
import { DAYS, forPeople, MAX_PER_DAY, simulate, waitDays, type Setup } from "./model";

const Y_MAX = DAYS * MAX_PER_DAY;
const Y_TICKS = [0, 60, 120, 180, 240];
const X_TICKS = [0, 5, 10, 15, 20];

const round1 = (n: number) => String(Math.round(n * 10) / 10);

function Slider({ label, value, onChange }: { label: Bi; value: number; onChange: (n: number) => void }) {
  const t = useT();
  const id = useId();
  return (
    <div className="cmp-slider">
      <label htmlFor={id}>
        {t(label)} <strong>{value}</strong>
      </label>
      <input id={id} type="range" min={1} max={MAX_PER_DAY} step={1} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

function Chart({ setup, day, setDay }: { setup: Setup; day: number; setDay: (d: number) => void }) {
  const t = useT();
  const narrow = useNarrow();
  const W = narrow ? 340 : 760;
  const H = narrow ? 260 : 280;
  const box = { left: 34, right: narrow ? 74 : 110, top: 20, bottom: 38 };
  const x = (d: number) => box.left + (d / DAYS) * (W - box.left - box.right);
  const y = (n: number) => H - box.bottom - (n / Y_MAX) * (H - box.top - box.bottom);

  const days = simulate(setup);
  const end = days[DAYS]!;
  const at = days[day]!;
  const path = (key: "written" | "merged") => days.map((d) => `${x(d.day)},${y(d[key])}`).join(" L");
  const gap = `M${path("written")} L${[...days].reverse().map((d) => `${x(d.day)},${y(d.merged)}`).join(" L")}Z`;
  const together = y(end.merged) - y(end.written) < 28;

  const point = (e: PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    setDay(Math.max(0, Math.min(DAYS, Math.round(((px - box.left) / (W - box.left - box.right)) * DAYS))));
  };
  const key = (e: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    setDay(Math.max(0, Math.min(DAYS, day + by)));
  };

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="cmp-chart"
      role="img"
      tabIndex={0}
      onPointerMove={point}
      onPointerDown={point}
      onKeyDown={key}
      aria-label={t({
        en: `On day ${day}, ${at.written} changes written, ${at.merged} merged, ${at.waiting} waiting.`,
        ja: `${day}日目の時点で、書かれた変更が${at.written}件、マージされたものが${at.merged}件、待っているものが${at.waiting}件。`,
      })}
    >
      {Y_TICKS.map((n) => (
        <g key={n}>
          <line x1={x(0)} x2={x(DAYS)} y1={y(n)} y2={y(n)} className="cmp-grid" />
          <text x={box.left - 6} y={y(n) + 4} textAnchor="end" className="cmp-tick">
            {n}
          </text>
        </g>
      ))}
      {X_TICKS.map((d) => (
        <text key={d} x={x(d)} y={H - box.bottom + 16} textAnchor="middle" className="cmp-tick">
          {d}
        </text>
      ))}
      <text x={(x(0) + x(DAYS)) / 2} y={H - 4} textAnchor="middle" className="cmp-tick">
        {t({ en: "working days", ja: "営業日" })}
      </text>
      <path d={gap} className="cmp-gap" />
      <path d={`M${path("written")}`} className={together ? "cmp-line written under" : "cmp-line written"} />
      <path d={`M${path("merged")}`} className="cmp-line merged" />
      <line x1={x(day)} x2={x(day)} y1={y(0)} y2={box.top} className="cmp-cross" />
      <circle cx={x(day)} cy={y(at.written)} r="4.5" className="cmp-dot written" />
      <circle cx={x(day)} cy={y(at.merged)} r="4.5" className="cmp-dot merged" />
      {together ? (
        <text x={x(DAYS) + 10} y={y(end.merged) - 4} className="cmp-end">
          <tspan>{t({ en: "written", ja: "書いた数" })}</tspan>
          <tspan x={x(DAYS) + 10} dy="16">
            {t({ en: "merged", ja: "マージ" })}
          </tspan>
        </text>
      ) : (
        <>
          <text x={x(DAYS) + 10} y={y(end.written) + 4} className="cmp-end">
            {t({ en: "written", ja: "書いた数" })}
          </text>
          <text x={x(DAYS) + 10} y={y(end.merged) + 4} className="cmp-end">
            {t({ en: "merged", ja: "マージ" })}
          </text>
        </>
      )}
      {end.waiting >= 40 && (
        <text x={x(DAYS) + 10} y={(y(end.written) + y(end.merged)) / 2 + 4} className="cmp-end waiting">
          {t({ en: "waiting", ja: "待ち" })}
        </text>
      )}
    </svg>
  );
}

function story(s: Setup): Bi {
  const into = forPeople(s);
  const spare = s.reviewed - into;
  const settled: Bi = s.checksSettleHalf
    ? { en: `Checks settle ${round1(into)} changes a day, so people get the other ${round1(into)}. `, ja: `1日に${round1(into)}件はチェックが決めるので、人に届くのは残りの${round1(into)}件です。` }
    : { en: "", ja: "" };
  if (spare >= 0)
    return {
      en: `${settled.en}Review keeps up, so every change merges on the day it is written.`,
      ja: `${settled.ja}レビューが追いついているので、どの変更も書いた日にマージされます。`,
    };
  if (s.checksSettleHalf)
    return {
      en: `${settled.en}They can review ${s.reviewed}, so the queue still grows by ${round1(-spare)} every day.`,
      ja: `${settled.ja}しかし、人がレビューできるのは${s.reviewed}件なので、待ち行列は毎日${round1(-spare)}件ずつ伸び続けます。`,
    };
  return {
    en: `People can review ${s.reviewed} a day, so the queue grows by ${round1(-spare)} every day. Writing faster only makes it grow faster.`,
    ja: `人がレビューできるのは1日に${s.reviewed}件なので、待ち行列は毎日${round1(-spare)}件ずつ伸びます。これ以上速く書いても、行列の伸びが速くなるだけです。`,
  };
}

export function Queue() {
  const t = useT();
  const id = useId();
  const [setup, setSetup] = useState<Setup>({ written: 4, reviewed: 5, checksSettleHalf: false });
  const [day, setDay] = useState(DAYS);
  const at = simulate(setup)[day]!;
  const change = (part: Partial<Setup>) => setSetup((s) => ({ ...s, ...part }));

  const readouts: readonly { name: Bi; value: string }[] = [
    { name: { en: `Merged by day ${day}`, ja: `${day}日目までにマージ` }, value: String(at.merged) },
    { name: { en: `Waiting on day ${day}`, ja: `${day}日目に待っている変更` }, value: String(at.waiting) },
    { name: { en: "Wait for the newest change, in days", ja: "いちばん新しい変更の待ち日数" }, value: round1(waitDays(setup, at)) },
  ];

  return (
    <div>
      <p className="cmp-madeup">
        <T en="Made-up numbers" ja="架空の数字" />
      </p>
      <div className="cmp-sliders">
        <Slider label={{ en: "Changes written per day", ja: "1日に書く変更の数" }} value={setup.written} onChange={(written) => change({ written })} />
        <Slider label={{ en: "Changes people can review per day", ja: "人が1日にレビューできる数" }} value={setup.reviewed} onChange={(reviewed) => change({ reviewed })} />
        <label className="cmp-check" htmlFor={id}>
          <input id={id} type="checkbox" checked={setup.checksSettleHalf} onChange={(e) => change({ checksSettleHalf: e.target.checked })} />
          <span>
            <T en="Checks settle half of the changes without a person" ja="変更の半分は、チェックだけで決まる" />
          </span>
        </label>
      </div>
      <Chart setup={setup} day={day} setDay={setDay} />
      <div className="cmp-readouts">
        {readouts.map((r) => (
          <div key={r.name.en}>
            <span>{t(r.name)}</span>
            <strong>{r.value}</strong>
          </div>
        ))}
      </div>
      <p className="cmp-story" aria-live="polite">
        {t(story(setup))}
      </p>
    </div>
  );
}
