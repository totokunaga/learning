import { useRef, useState } from "react";
import { motion } from "motion/react";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { downtimeSeconds } from "../shared/availability";
import { durationText, percentText } from "../shared/format";
import { dayBudgetUsed, RUNGS } from "./nines";

const heldText = (s: number) => `${s.toFixed(1)} s`;

function caption(held: number): Bi {
  if (held === 0)
    return {
      en: "Nothing has gone wrong today yet. Press and hold the red button to take the service down.",
      ja: "今日はまだ一度も止まっていません。赤いボタンを長押しして、サービスを止めてみましょう。",
    };
  const broken = RUNGS.filter((a) => dayBudgetUsed(a, held) >= 1);
  const next = RUNGS.filter((a) => dayBudgetUsed(a, held) < 1).at(-1);
  const lead: Bi = { en: `The service has been down for ${heldText(held)} today.`, ja: `今日の停止時間は合計${held.toFixed(1)}秒です。` };
  const brokenText: Bi =
    broken.length === 0
      ? { en: "Every promise still holds.", ja: "まだどの約束も守れています。" }
      : {
          en: `That breaks the ${broken.map(percentText).join(", ").replace(/, ([^,]*)$/, " and $1")} ${broken.length === 1 ? "promise" : "promises"} for the whole day.`,
          ja: `この日はもう、${broken.map(percentText).join("、")}の約束を守れません。`,
        };
  const nextText: Bi = next
    ? {
        en: ` It has used ${Math.round(dayBudgetUsed(next, held) * 100)}% of the ${durationText(downtimeSeconds(next, "day")).en} a day that ${percentText(next)} allows.`,
        ja: `${percentText(next)}なら1日に止まってよい${durationText(downtimeSeconds(next, "day")).ja}のうち、${Math.round(dayBudgetUsed(next, held) * 100)}%を使いました。`,
      }
    : { en: "", ja: "" };
  return { en: `${lead.en} ${brokenText.en}${nextText.en}`, ja: `${lead.ja}${brokenText.ja}${nextText.ja}` };
}

export function HoldDown() {
  const t = useT();
  const [held, setHeld] = useState(0);
  const [pressedAt, setPressedAt] = useState<number | null>(null);
  const base = useRef(0);
  useTicker(pressedAt !== null, 50, () => pressedAt !== null && setHeld(base.current + (performance.now() - pressedAt) / 1000));

  const press = () => {
    if (pressedAt !== null) return;
    base.current = held;
    setPressedAt(performance.now());
  };
  const release = () => {
    if (pressedAt === null) return;
    const total = base.current + (performance.now() - pressedAt) / 1000;
    setHeld(total);
    setPressedAt(null);
  };
  const reset = () => {
    setPressedAt(null);
    setHeld(0);
  };

  return (
    <>
      <div className="nn-hold-row">
        <motion.button
          type="button"
          className={pressedAt !== null ? "nn-hold down" : "nn-hold"}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            press();
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onKeyDown={(e) => (e.key === " " || e.key === "Enter") && (e.preventDefault(), press())}
          onKeyUp={(e) => (e.key === " " || e.key === "Enter") && release()}
          onContextMenu={(e) => e.preventDefault()}
          animate={pressedAt !== null ? { scale: 0.94 } : { scale: 1 }}
        >
          <span className="nn-hold-icon" aria-hidden>
            ⏻
          </span>
          {pressedAt !== null ? <T en="Down… let go to fix it" ja="停止中…はなすと直ります" /> : <T en="Hold to take the service down" ja="長押しでサービスを止める" />}
        </motion.button>
        <div className="nn-hold-clock">
          <span className="mono" data-testid="nn-held">
            {heldText(held)}
          </span>
          <span className="nn-hold-clock-label">
            <T en="down today" ja="今日の停止時間" />
          </span>
        </div>
      </div>

      <ul className="nn-budgets">
        {RUNGS.map((a) => {
          const used = dayBudgetUsed(a, held);
          const broken = used >= 1;
          return (
            <li key={a} className={broken ? "nn-budget broken" : "nn-budget"}>
              <span className="nn-budget-name">
                <b className="mono">{percentText(a)}</b>
                <span>
                  <T en={`${durationText(downtimeSeconds(a, "day")).en} a day`} ja={`1日${durationText(downtimeSeconds(a, "day")).ja}まで`} />
                </span>
              </span>
              <span className="nn-budget-track">
                <motion.span className="nn-budget-fill" initial={false} animate={{ width: `${Math.min(1, used) * 100}%` }} transition={{ duration: 0.08, ease: "linear" }} />
              </span>
              <motion.span
                className="nn-budget-state"
                key={broken ? "broken" : "ok"}
                initial={broken ? { scale: 1.6, rotate: -8 } : false}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 14 }}
              >
                {broken ? <T en="broken" ja="超過" /> : `${Math.round(used * 100)}%`}
              </motion.span>
            </li>
          );
        })}
      </ul>
      <div className="controls">
        <button type="button" className="btn" onClick={reset} disabled={held === 0}>
          <T en="Start a new day" ja="新しい1日を始める" />
        </button>
      </div>
      <p className="nn-caption" aria-live="polite">
        {t(caption(held))}
      </p>
    </>
  );
}
