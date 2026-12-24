import { useId, useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { HOT_FACTOR, HOT_TASK, SLOW_FACTOR, SLOW_MACHINE, TASKS, simulate, type Attempt, type Setup } from "./timeline";

const W = 440;
const LEFT = 80;
const RIGHT = 12;
const ROW = 24;
const TOP = 22;
const MAX_S = 75;
const sx = (s: number) => LEFT + (s / MAX_S) * (W - LEFT - RIGHT);
const SPRING = { type: "spring", stiffness: 160, damping: 24 } as const;

type Flag = keyof Setup;
const PROBLEMS: readonly { flag: Flag; label: Bi }[] = [
  { flag: "hotKey", label: { en: "Hot key", ja: "ホットキー" } },
  { flag: "slowMachine", label: { en: "Slow machine", ja: "遅いマシン" } },
];
const FIXES: readonly { flag: Flag; label: Bi }[] = [
  { flag: "backups", label: { en: "Backup tasks", ja: "バックアップタスク" } },
  { flag: "splitHotKey", label: { en: "Split the hot key", ja: "ホットキーを分ける" } },
];

const fill = (a: Attempt) =>
  a.kind === "combine" ? "var(--electron)" : a.kind === "backup" ? "var(--accent-2)" : a.slow ? "var(--warn)" : a.hot ? "var(--bad)" : "var(--accent)";

const fmt = (s: number) => (Number.isInteger(s) ? String(s) : s.toFixed(1));

function story(s: Setup, jobEnd: number): Bi {
  const parts: Bi[] = [];
  const split = s.hotKey && s.splitHotKey;
  if (!s.hotKey && !s.slowMachine)
    parts.push({ en: "Every task gets the same work, so all 8 finish together.", ja: "どのタスクも同じ量の仕事なので、8個そろって終わります。" });
  if (s.hotKey && !split)
    parts.push({
      en: `Task ${HOT_TASK} owns the hot key, so it has ${HOT_FACTOR} times the work.`,
      ja: `タスク${HOT_TASK}がホットキーを受けもつので、仕事が${HOT_FACTOR}倍あります。`,
    });
  if (split)
    parts.push({
      en: "The hot key's records are spread over all 8 tasks. A short combine task then adds up the 8 partial counts.",
      ja: "ホットキーの記録を8個のタスクすべてに分けます。そのあと短いまとめのタスクが、8つの途中の数を足し合わせます。",
    });
  if (s.slowMachine)
    parts.push({
      en: `Task ${SLOW_MACHINE} runs on a machine ${SLOW_FACTOR} times slower than the rest.`,
      ja: `タスク${SLOW_MACHINE}は、ほかより${SLOW_FACTOR}倍遅いマシンで動いています。`,
    });
  if (s.backups && s.slowMachine)
    parts.push({ en: "Its backup copy runs on a healthy machine and finishes first.", ja: "そのバックアップのコピーは正常なマシンで動き、先に終わります。" });
  if (s.backups && s.hotKey && !split)
    parts.push({
      en: "The backup of the hot task has the same work, so it never catches up. Backups do not fix skew.",
      ja: "ホットキーのタスクのバックアップも同じ量の仕事を持つので、追いつけません。バックアップでは偏りは直りません。",
    });
  parts.push({ en: `The job is done at ${fmt(jobEnd)} s.`, ja: `ジョブは${fmt(jobEnd)}秒で終わります。` });
  return { en: parts.map((p) => p.en).join(" "), ja: parts.map((p) => p.ja).join("") };
}

export function Tasks() {
  const t = useT();
  const hatch = useId().replace(/:/g, "");
  const [setup, setSetup] = useState<Setup>({ hotKey: false, slowMachine: true, backups: false, splitHotKey: false });
  const run = simulate(setup);
  const rows = TASKS + 1;
  const H = TOP + rows * ROW + 20;
  const toggle = (f: Flag) => setSetup((s) => ({ ...s, [f]: !s[f] }));

  const pills = (title: Bi, items: typeof PROBLEMS) => (
    <div className="batch-pills" role="group" aria-label={t(title)}>
      <span className="batch-pills-label">{t(title)}</span>
      {items.map(({ flag, label }) => (
        <button key={flag} type="button" aria-pressed={setup[flag]} disabled={flag === "splitHotKey" && !setup.hotKey} className={setup[flag] ? "batch-pill on" : "batch-pill"} onClick={() => toggle(flag)}>
          {t(label)}
        </button>
      ))}
    </div>
  );

  return (
    <div className="batch-tasks">
      <div className="batch-pickers">
        {pills({ en: "Problems", ja: "問題" }, PROBLEMS)}
        {pills({ en: "Fixes", ja: "対策" }, FIXES)}
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="batch-gantt" role="img" aria-label={t(story(setup, run.jobEnd))}>
        <defs>
          <pattern id={hatch} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="5" height="5" fill="var(--panel)" />
            <line x1="0" y1="0" x2="0" y2="5" stroke="var(--muted)" strokeWidth="2.2" />
          </pattern>
        </defs>
        {[0, 10, 20, 30, 40, 50, 60, 70].map((s) => (
          <g key={s}>
            <line x1={sx(s)} x2={sx(s)} y1={TOP - 4} y2={TOP + rows * ROW} stroke="var(--line)" strokeWidth="1" />
            <text x={sx(s)} y={TOP + rows * ROW + 14} textAnchor="middle" className="batch-gantt-tick">
              {s}
            </text>
          </g>
        ))}
        <text x={LEFT - 14} y={TOP + rows * ROW + 14} textAnchor="end" className="batch-gantt-tick">
          {t({ en: "seconds", ja: "秒" })}
        </text>
        {Array.from({ length: rows }, (_, i) => (
          <text
            key={i}
            x={LEFT - 8}
            y={TOP + i * ROW + ROW / 2 + 4}
            textAnchor="end"
            className={i < TASKS || run.attempts.some((a) => a.kind === "combine") ? "batch-gantt-label" : "batch-gantt-label unused"}
          >
            {i < TASKS ? t({ en: `task ${i}`, ja: `タスク${i}` }) : t({ en: "combine", ja: "まとめ" })}
          </text>
        ))}
        {run.attempts.map((a) => {
          const y = TOP + a.task * ROW + (a.kind === "backup" ? 13 : 3);
          const h = a.kind === "backup" ? 8 : 9;
          const key = `${a.task}-${a.kind}`;
          return (
            <g key={key} fill={a.won ? fill(a) : `url(#${hatch})`} stroke={a.won ? "none" : fill(a)} strokeWidth="1.2">
              <motion.rect
                initial={false}
                animate={{ x: sx(a.start), width: Math.max(0.5, sx(a.end) - sx(a.start)) }}
                transition={SPRING}
                y={y}
                height={h}
                rx="2"
              />
            </g>
          );
        })}
        <motion.g initial={false} animate={{ x: sx(run.jobEnd) }} transition={SPRING}>
          <line x1="0" x2="0" y1={TOP - 6} y2={TOP + rows * ROW} stroke="var(--text)" strokeWidth="1.5" strokeDasharray="4 3" />
          <text x="0" y={TOP - 10} textAnchor={run.jobEnd > 55 ? "end" : "start"} className="batch-gantt-done">
            {t({ en: `job done ${fmt(run.jobEnd)} s`, ja: `ジョブ完了 ${fmt(run.jobEnd)}秒` })}
          </text>
        </motion.g>
      </svg>

      <div className="batch-legend" aria-hidden>
        <span>
          <i style={{ background: "var(--accent)" }} />
          <T en="task" ja="タスク" />
        </span>
        <span>
          <i style={{ background: "var(--bad)" }} />
          <T en="hot key" ja="ホットキー" />
        </span>
        <span>
          <i style={{ background: "var(--warn)" }} />
          <T en="slow machine" ja="遅いマシン" />
        </span>
        <span>
          <i style={{ background: "var(--accent-2)" }} />
          <T en="backup copy" ja="バックアップ" />
        </span>
        <span>
          <i className="batch-legend-hatch" />
          <T en="killed copy" ja="止めたコピー" />
        </span>
      </div>

      <div className="batch-readouts">
        <div className="batch-readout">
          <span className="batch-readout-name">
            <T en="Job time" ja="ジョブ時間" />
          </span>
          <span className="batch-readout-value mono">{fmt(run.jobEnd)} s</span>
        </div>
        <div className="batch-readout">
          <span className="batch-readout-name">
            <T en="Median task" ja="タスクの中央値" />
          </span>
          <span className="batch-readout-value mono">{fmt(run.median)} s</span>
        </div>
        <div className="batch-readout">
          <span className="batch-readout-name">
            <T en="Slowest ÷ median" ja="最も遅いタスク ÷ 中央値" />
          </span>
          <span className="batch-readout-value mono">{(run.slowest / run.median).toFixed(1)}×</span>
        </div>
      </div>
      <p className="batch-caption" aria-live="polite">
        {t(story(setup, run.jobEnd))}
      </p>
      <p className="batch-note">
        <T
          en={`This demo is simplified. It runs 8 reduce tasks on 8 machines, and backups start when the first machine runs out of work. The slow machine here is ${SLOW_FACTOR} times slower. The MapReduce paper's example, a bad disk, read at 1 MB/s instead of 30 MB/s.`}
          ja={`このデモは簡単にしています。8台のマシンで8個のreduceタスクを動かし、最初のマシンの仕事がなくなった時点でバックアップを始めます。ここでの遅いマシンは${SLOW_FACTOR}倍遅いだけですが、MapReduceの論文の例では、こわれかけたディスクが30 MB/sではなく1 MB/sで読んでいました。`}
        />
      </p>
    </div>
  );
}
