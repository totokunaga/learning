import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { percentText } from "../shared/format";
import {
  budgetMinutes,
  burn,
  credit,
  downMinutes,
  freezeDay,
  INCIDENT_MINUTES,
  MONTH_DAYS,
  monthAvailability,
  releases,
  SLA,
  SLOS,
  toggleIncident,
  type Plan,
} from "./budget";

const START: Plan = { slo: SLOS[0]!, incidents: [{ day: 4, minutes: 5 }, { day: 11, minutes: 30 }] };

const W = 620;
const LEFT = 8;
const DAY_W = (W - LEFT - 8) / MONTH_DAYS;
const TOP = 26;
const ZERO = 140;
const FLOOR = 164;

/** 5 → "5 minutes", 43.8 → "43.8 minutes", 120 → "2 hours". */
function minutes(m: number): Bi {
  const n = (v: number) => String(Math.round(v * 10) / 10);
  if (m < 60) return { en: `${n(m)} ${m === 1 ? "minute" : "minutes"}`, ja: `${n(m)}分` };
  return { en: `${n(m / 60)} ${m === 60 ? "hour" : "hours"}`, ja: `${n(m / 60)}時間` };
}
/** The same amount in the short form that fits inside one day cell: "5 min", "8 h". */
function shortMinutes(m: number): Bi {
  const n = (v: number) => String(Math.round(v * 10) / 10);
  return m < 60 ? { en: `${n(m)} min`, ja: `${n(m)}分` } : { en: `${n(m / 60)} h`, ja: `${n(m / 60)}時間` };
}
const pct2 = (a: number) => `${(Math.floor(a * 10000) / 100).toFixed(2)}%`;

/** The burn-down line: flat across each day, dropping in the middle of a day with an incident. */
function burnPath(plan: Plan): string {
  const budget = budgetMinutes(plan.slo);
  const y = (left: number) => Math.min(FLOOR, ZERO - (left / budget) * (ZERO - TOP));
  const left = burn(plan);
  let prev = budget;
  const pts: string[] = [`M${LEFT} ${y(prev)}`];
  left.forEach((cur, d) => {
    const mid = LEFT + (d + 0.5) * DAY_W;
    pts.push(`L${mid} ${y(prev)}`, `L${mid} ${y(cur)}`);
    prev = cur;
  });
  pts.push(`L${LEFT + MONTH_DAYS * DAY_W} ${y(prev)}`);
  return pts.join(" ");
}

export function BudgetMonth() {
  const t = useT();
  const [plan, setPlan] = useState<Plan>(START);
  const [size, setSize] = useState(INCIDENT_MINUTES[1]!);

  const budget = budgetMinutes(plan.slo);
  const left = burn(plan).at(-1)!;
  const frozen = freezeDay(plan);
  const ships = releases(plan);
  const sli = monthAvailability(plan);
  const back = credit(sli);
  const xOf = (day: number) => LEFT + (day - 0.5) * DAY_W;

  const sloText: Bi =
    sli >= plan.slo
      ? { en: `SLO ${percentText(plan.slo)}: met`, ja: `SLO ${percentText(plan.slo)}：達成` }
      : { en: `SLO ${percentText(plan.slo)}: missed`, ja: `SLO ${percentText(plan.slo)}：未達成` };
  const slaText: Bi =
    back === 0
      ? { en: `SLA ${percentText(SLA)}: met, no credit owed`, ja: `SLA ${percentText(SLA)}：達成（クレジットなし）` }
      : { en: `SLA ${percentText(SLA)}: missed, customers get a ${back}% credit`, ja: `SLA ${percentText(SLA)}：未達成（クレジットは料金の${back}%）` };

  return (
    <>
      <div className="ms-pickers">
        <div className="ms-pills" role="radiogroup" aria-label={t({ en: "The team's SLO", ja: "チームのSLO" })}>
          <span className="ms-pills-label">
            <T en="Team's SLO" ja="チームのSLO" />
          </span>
          {SLOS.map((s) => (
            <button key={s} type="button" role="radio" aria-checked={s === plan.slo} className={s === plan.slo ? "ms-pill on" : "ms-pill"} onClick={() => setPlan((p) => ({ ...p, slo: s }))}>
              {percentText(s)}
            </button>
          ))}
        </div>
        <div className="ms-pills" role="radiogroup" aria-label={t({ en: "Length of the next incident", ja: "次のインシデントの長さ" })}>
          <span className="ms-pills-label">
            <T en="Next incident lasts" ja="次のインシデントの長さ" />
          </span>
          {INCIDENT_MINUTES.map((m) => (
            <button key={m} type="button" role="radio" aria-checked={m === size} className={m === size ? "ms-pill on" : "ms-pill"} onClick={() => setSize(m)}>
              {t(minutes(m))}
            </button>
          ))}
        </div>
      </div>

      <div className="ms-budget">
        <div className="ms-budget-head">
          <b>
            <T en="Error budget left" ja="残りのエラーバジェット" />
          </b>
          <span className="mono" data-testid="ms-budget-left">
            {t(left > 0 ? minutes(left) : { en: "0 minutes", ja: "0分" })} / {t(minutes(budget))}
          </span>
        </div>
        <div className="ms-budget-track">
          <motion.div className={left > 0 ? "ms-budget-fill" : "ms-budget-fill empty"} initial={false} animate={{ width: `${Math.max(0, left / budget) * 100}%` }} transition={{ type: "spring", stiffness: 140, damping: 20 }} />
        </div>
      </div>

      <svg viewBox={`0 0 ${W} 196`} className="ms-burn" role="img" aria-label={t({ en: "Error budget left on each day of the month", ja: "その月の毎日のエラーバジェットの残り" })}>
        {frozen !== null && (
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={`freeze-${frozen}`}>
            <rect x={LEFT + frozen * DAY_W} y={TOP - 18} width={(MONTH_DAYS - frozen) * DAY_W} height={FLOOR - TOP + 18} className="ms-freeze" />
            {frozen < MONTH_DAYS - 5 && (
              <text x={LEFT + frozen * DAY_W + 6} y={TOP + 20} className="ms-freeze-label">
                {t({ en: "release freeze", ja: "リリース停止" })}
              </text>
            )}
          </motion.g>
        )}
        <line x1={LEFT} x2={W - 8} y1={ZERO} y2={ZERO} className="ms-zero" />
        <line x1={LEFT} x2={W - 8} y1={TOP} y2={TOP} className="ms-full" />
        <g className="ms-burn-line">
          <motion.path initial={false} animate={{ d: burnPath(plan) }} transition={{ duration: 0.45, ease: "easeOut" }} />
        </g>
        {ships.map((r) => (
          <g key={r.day} className={r.shipped ? "ms-release shipped" : "ms-release halted"}>
            <text x={xOf(r.day)} y={TOP - 6} textAnchor="middle">
              {r.shipped ? "▲" : "✕"}
            </text>
          </g>
        ))}
        {plan.incidents.map((i) => (
          <g key={i.day} className="ms-incident-dot">
            <motion.circle cx={xOf(i.day)} cy={FLOOR + 16} r={4 + Math.sqrt(i.minutes) * 0.55} initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ transformBox: "fill-box", transformOrigin: "center" }} />
          </g>
        ))}
      </svg>
      <div className="ms-burn-legend">
        <span>
          <b className="ms-key shipped">▲</b> <T en="release shipped" ja="リリース済み" />
        </span>
        <span>
          <b className="ms-key halted">✕</b> <T en="release halted" ja="リリース中止" />
        </span>
        <span>
          <i className="ms-key-dot" /> <T en="incident" ja="インシデント" />
        </span>
        <span>
          <i className="ms-key-line full" /> <T en={`full budget, ${minutes(budget).en}`} ja={`バジェット全体（${minutes(budget).ja}）`} />
        </span>
        <span>
          <i className="ms-key-line empty" /> <T en="budget used up" ja="バジェットを使い切った" />
        </span>
      </div>

      <div className="ms-days" role="group" aria-label={t({ en: "Days of the month", ja: "月の日付" })}>
        {Array.from({ length: MONTH_DAYS }, (_, d) => {
          const day = d + 1;
          const incident = plan.incidents.find((i) => i.day === day);
          const release = ships.find((r) => r.day === day);
          return (
            <motion.button
              key={day}
              type="button"
              className={`ms-day${incident ? " hit" : ""}${frozen !== null && day > frozen ? " frozen" : ""}`}
              onClick={() => setPlan((p) => toggleIncident(p, day, size))}
              whileTap={{ scale: 0.9 }}
              aria-label={t(
                incident
                  ? { en: `Day ${day}, incident of ${minutes(incident.minutes).en}. Click to remove it.`, ja: `${day}日目、${minutes(incident.minutes).ja}のインシデント。クリックで取り消します` }
                  : { en: `Day ${day}. Click to add an incident.`, ja: `${day}日目。クリックでインシデントを起こします` },
              )}
            >
              <span className="ms-day-num">{day}</span>
              {release && <span className={release.shipped ? "ms-day-rel shipped" : "ms-day-rel halted"}>{release.shipped ? "▲" : "✕"}</span>}
              {incident && <span className="ms-day-hit mono">{t(shortMinutes(incident.minutes))}</span>}
            </motion.button>
          );
        })}
      </div>

      <div className="ms-status">
        <span className="ms-sli">
          <T en="SLI this month" ja="今月のSLI" /> <b className="mono">{pct2(sli)}</b>
        </span>
        <span className={sli >= plan.slo ? "ms-chip ok" : "ms-chip bad"}>{t(sloText)}</span>
        <span className={back === 0 ? "ms-chip ok" : "ms-chip bad"}>{t(slaText)}</span>
      </div>
      <div className="controls">
        <button type="button" className="btn" onClick={() => setPlan((p) => ({ ...p, incidents: [] }))} disabled={plan.incidents.length === 0}>
          <T en="Clear all incidents" ja="インシデントをすべて消す" />
        </button>
      </div>
      <p className="ms-caption" aria-live="polite">
        {frozen === null
          ? t({
              en: `So far, ${minutes(downMinutes(plan)).en} of downtime has used ${Math.round((downMinutes(plan) / budget) * 100)}% of the budget. Every planned release ships. Click a day to add an incident.`,
              ja: `ここまでの停止時間は${minutes(downMinutes(plan)).ja}で、バジェットの${Math.round((downMinutes(plan) / budget) * 100)}%を使いました。予定していたリリースは、すべて出せます。日付をクリックして、インシデントを起こしてみましょう。`,
            })
          : t({
              en: `The budget ran out on day ${frozen}. The team halts ${ships.filter((r) => !r.shipped).length} planned ${ships.filter((r) => !r.shipped).length === 1 ? "release" : "releases"} for the rest of the month and works on reliability instead.`,
              ja: `${frozen}日目にバジェットを使い切りました。チームは月末までに予定していたリリース${ships.filter((r) => !r.shipped).length}回を止め、代わりに信頼性を上げる作業をします。`,
            })}
      </p>
    </>
  );
}
