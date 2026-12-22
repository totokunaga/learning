import { useState } from "react";
import { motion } from "motion/react";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { BUILDS, ERRORS, PLANS, SERVERS, USERS_PER_SERVER, WAVES, order, rollout, usersHit, type Build, type Plan, type Step } from "./rollout";

const STEP_MS = 650;
const CELL = 19;
const GAP = 2;
const COLS = 10;
const CHART = { w: 420, h: 220, left: 40, right: 410, top: 14, bottom: 190 };
const RATE_MAX = 0.4;
const TOTAL_USERS = SERVERS * USERS_PER_SERVER;

const num = (n: number) => n.toLocaleString("en-US");
const pct = (r: number) => `${(r * 100).toFixed(1)}%`;

const BUILD_TEXT: Record<Build, Bi> = {
  good: { en: "A good update", ja: "正常な更新" },
  bad: { en: "A bad update", ja: "不具合のある更新" },
};
const PLAN_TEXT: Record<Plan, Bi> = {
  "all-at-once": { en: "All at once", ja: "一度に全部" },
  waves: { en: "In waves: 1% → 10% → 50% → 100%", ja: "段階的に：1% → 10% → 50% → 100%" },
};

function caption(plan: Plan, build: Build, steps: readonly Step[], step: Step | null): Bi {
  if (!step) return { en: "Pick an update and a plan, then press Ship it.", ja: "更新と配り方を選んで、「配る」を押しましょう。" };
  const minutes = steps.at(-1)!.minute;
  switch (step.status) {
    case "rolling":
      return {
        en: `${step.updated} of ${SERVERS} servers run the new version. Their error rate is ${pct(step.errorRate!)}. The rollback line is ${pct(ERRORS.limit)}.`,
        ja: `${SERVERS}台のうち${step.updated}台が新しいバージョンで動いています。エラー率は${pct(step.errorRate!)}で、ロールバックのラインは${pct(ERRORS.limit)}です。`,
      };
    case "rolled-back":
      return plan === "all-at-once"
        ? {
            en: `The error rate jumped past ${pct(ERRORS.limit)}, so the system rolled back. But every server had the bad update first, so all ${num(usersHit(step))} users ran into it.`,
            ja: `エラー率が${pct(ERRORS.limit)}をこえたので、システムがロールバックしました。しかし、その前に全サーバーが不具合のある更新を受け取っていたので、${num(usersHit(step))}人のユーザー全員が影響を受けました。`,
          }
        : {
            en: `The canary's error rate jumped past ${pct(ERRORS.limit)}, so the system rolled back after the first wave. Only ${num(usersHit(step))} of ${num(TOTAL_USERS)} users ran into the bad update.`,
            ja: `カナリアのエラー率が${pct(ERRORS.limit)}をこえたので、システムは最初の段階でロールバックしました。影響を受けたユーザーは、${num(TOTAL_USERS)}人のうち${num(usersHit(step))}人だけです。`,
          };
    case "done":
      return plan === "waves"
        ? {
            en: `Every server has the update after ${minutes} minutes. Waves are slower, but a bad update would have stopped at 1%.`,
            ja: `${minutes}分で、すべてのサーバーに更新が届きました。段階的に配ると時間はかかりますが、不具合のある更新なら1%の段階で止まっていたはずです。`,
          }
        : build === "good"
          ? {
              en: `Every server has the update after ${minutes} minutes. That was fast, and it went fine this time only because the update was good.`,
              ja: `${minutes}分で、すべてのサーバーに更新が届きました。速く終わりましたが、問題が起きなかったのは、今回の更新がたまたま正常だったからです。`,
            }
          : { en: "", ja: "" };
  }
}

function Grid({ step, build, rank }: { step: Step | null; build: Build; rank: readonly number[] }) {
  return (
    <svg viewBox={`0 0 ${COLS * (CELL + GAP)} ${COLS * (CELL + GAP)}`} className="pr-grid" aria-hidden>
      {rank.map((r, id) => {
        const updated = step !== null && r < step.updated;
        const reverted = step?.status === "rolled-back" && r < step.hit;
        const kind = updated ? build : reverted ? "reverted" : "old";
        return (
          <g key={id} className={`pr-server ${kind}`}>
            <motion.rect
              x={(id % COLS) * (CELL + GAP)}
              y={Math.floor(id / COLS) * (CELL + GAP)}
              width={CELL}
              height={CELL}
              rx={3}
              initial={false}
              animate={{ scale: updated ? [1, 1.35, 1] : 1 }}
              transition={{ duration: 0.35 }}
              style={{ originX: 0.5, originY: 0.5 }}
            />
          </g>
        );
      })}
    </svg>
  );
}

function RateChart({ steps, shown, length }: { steps: readonly Step[]; shown: number; length: number }) {
  const t = useT();
  const x = (m: number) => CHART.left + (m / Math.max(1, length - 1)) * (CHART.right - CHART.left);
  const y = (r: number) => CHART.bottom - (Math.min(r, RATE_MAX) / RATE_MAX) * (CHART.bottom - CHART.top);
  const points = steps.slice(0, shown).filter((s) => s.errorRate !== null);
  return (
    <svg viewBox={`0 0 ${CHART.w} ${CHART.h}`} className="pr-chart" role="img" aria-label={t({ en: "Error rate on the servers with the new version", ja: "新しいバージョンのサーバーのエラー率" })}>
      {[0, 0.1, 0.2, 0.3, 0.4].map((r) => (
        <g key={r}>
          <line x1={CHART.left} x2={CHART.right} y1={y(r)} y2={y(r)} className="pr-gridline" />
          <text x={CHART.left - 4} y={y(r) + 4} textAnchor="end" className="pr-axis">
            {`${Math.round(r * 100)}%`}
          </text>
        </g>
      ))}
      <line x1={CHART.left} x2={CHART.right} y1={y(ERRORS.limit)} y2={y(ERRORS.limit)} className="pr-limit" />
      <text x={CHART.right} y={y(ERRORS.limit) - 5} textAnchor="end" className="pr-limit-label">
        {t({ en: "rollback line", ja: "ロールバックのライン" })}
      </text>
      <text x={CHART.left} y={CHART.h - 8} className="pr-axis">
        {t({ en: "minutes →", ja: "分 →" })}
      </text>
      <path d={points.map((s, i) => `${i ? "L" : "M"}${x(s.minute)} ${y(s.errorRate!)}`).join("")} className="pr-rate" />
      {points.map((s) => (
        <g key={s.minute} className={s.errorRate! > ERRORS.limit ? "pr-point over" : "pr-point"}>
          <motion.circle cx={x(s.minute)} cy={y(s.errorRate!)} r={4} initial={{ scale: 0 }} animate={{ scale: 1 }} />
        </g>
      ))}
    </svg>
  );
}

export function RolloutSim() {
  const t = useT();
  const [build, setBuild] = useState<Build>("bad");
  const [plan, setPlan] = useState<Plan>("all-at-once");
  const [seed, setSeed] = useState(1);
  const [shown, setShown] = useState(0);
  const steps = rollout(plan, build, seed);
  const playing = shown > 0 && shown < steps.length;
  useTicker(playing, STEP_MS, () => setShown((s) => Math.min(steps.length, s + 1)));

  const step = shown > 0 ? steps[shown - 1]! : null;
  const ranks = order(seed);
  const rank = Array.from({ length: SERVERS }, (_, id) => ranks.indexOf(id));
  const longest = rollout("waves", "good", seed).length;
  const pick = (change: () => void) => {
    change();
    setShown(0);
  };

  return (
    <>
      <div className="pr-pickers">
        <div className="pr-pills" role="radiogroup" aria-label={t({ en: "Update", ja: "更新" })}>
          {BUILDS.map((b) => (
            <button key={b} type="button" role="radio" aria-checked={b === build} className={b === build ? "pr-pill on" : "pr-pill"} onClick={() => pick(() => setBuild(b))}>
              {t(BUILD_TEXT[b])}
            </button>
          ))}
        </div>
        <div className="pr-pills" role="radiogroup" aria-label={t({ en: "Plan", ja: "配り方" })}>
          {PLANS.map((p) => (
            <button key={p} type="button" role="radio" aria-checked={p === plan} className={p === plan ? "pr-pill on" : "pr-pill"} onClick={() => pick(() => setPlan(p))}>
              {t(PLAN_TEXT[p])}
            </button>
          ))}
        </div>
      </div>
      <div className="pr-waves" aria-hidden>
        {WAVES[plan].map((w, i) => (
          <span key={w} className={step && step.wave === i && step.status !== "done" ? "pr-wave on" : step && (step.wave > i || step.status === "done") ? "pr-wave past" : "pr-wave"}>
            {w}%
          </span>
        ))}
      </div>
      <div className="pr-row">
        <Grid step={step} build={build} rank={rank} />
        <RateChart steps={steps} shown={shown} length={longest} />
      </div>
      <div className="pr-counts">
        <span className="pr-count">
          <T en="Servers with the new version" ja="新しいバージョンのサーバー" /> <b>{step ? step.updated : 0}</b> / {SERVERS}
        </span>
        <span className="pr-count bad">
          <T en="Users who got the bad update" ja="影響を受けたユーザー" /> <b>{num(step ? usersHit(step) : 0)}</b> / {num(TOTAL_USERS)}
        </span>
        <span className="pr-count">
          <T en="Minutes" ja="経過時間（分）" /> <b>{step ? step.minute : 0}</b>
        </span>
      </div>
      <div className="controls">
        <button
          type="button"
          className="btn primary"
          disabled={playing}
          onClick={() => {
            if (shown > 0) setSeed((s) => s + 1);
            setShown(1);
          }}
        >
          🚀 <T en="Ship it" ja="配る" />
        </button>
        <button type="button" className="btn" disabled={!playing} onClick={() => setShown(steps.length)}>
          <T en="Skip to the end" ja="最後まで飛ばす" />
        </button>
      </div>
      <p className="pr-caption" aria-live="polite">
        {t(caption(plan, build, steps, step))}
      </p>
    </>
  );
}
