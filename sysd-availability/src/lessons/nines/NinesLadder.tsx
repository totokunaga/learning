import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { downtimeSeconds, type Period } from "../shared/availability";
import { durationText, percentText } from "../shared/format";
import { nineCount, RUNGS } from "./nines";

const NINE_NAMES: readonly Bi[] = [
  { en: "one nine", ja: "ワンナイン" },
  { en: "two nines", ja: "ツーナイン" },
  { en: "three nines", ja: "スリーナイン" },
  { en: "four nines", ja: "フォーナイン" },
  { en: "five nines", ja: "ファイブナイン" },
];

const PERIODS: readonly { period: Period; name: Bi; per: Bi }[] = [
  { period: "year", name: { en: "per year", ja: "1年あたり" }, per: { en: "a year", ja: "1年に" } },
  { period: "month", name: { en: "per month", ja: "1か月あたり" }, per: { en: "a month", ja: "1か月に" } },
  { period: "week", name: { en: "per week", ja: "1週間あたり" }, per: { en: "a week", ja: "1週間に" } },
  { period: "day", name: { en: "per day", ja: "1日あたり" }, per: { en: "a day", ja: "1日に" } },
];

/** The 90% rung fills the track, and each rung below is drawn to the same scale. */
const barShare = (a: number) => (1 - a) / (1 - RUNGS[0]!);

function summary(a: number): Bi {
  const parts = PERIODS.map((p) => ({ d: durationText(downtimeSeconds(a, p.period)), per: p.per }));
  return {
    en: `At ${percentText(a)}, the service may be down ${parts.map((p) => `${p.d.en} ${p.per.en}`).join(", ").replace(/, ([^,]*)$/, ", or $1")}.`,
    ja: `${percentText(a)}なら、止まってよい時間は${parts.map((p) => `${p.per.ja}${p.d.ja}`).join("、")}です。`,
  };
}

export function NinesLadder() {
  const t = useT();
  const [period, setPeriod] = useState<Period>("year");
  const [picked, setPicked] = useState(2);

  return (
    <>
      <div className="nn-pills" role="radiogroup" aria-label={t({ en: "Length of time", ja: "期間" })}>
        {PERIODS.map((p) => (
          <button
            key={p.period}
            type="button"
            role="radio"
            aria-checked={p.period === period}
            className={p.period === period ? "nn-pill on" : "nn-pill"}
            onClick={() => setPeriod(p.period)}
          >
            {t(p.name)}
          </button>
        ))}
      </div>

      <ol className="nn-ladder">
        {RUNGS.map((a, i) => {
          const share = barShare(a);
          const on = i === picked;
          return (
            <li key={a}>
              <button type="button" className={on ? "nn-rung on" : "nn-rung"} onClick={() => setPicked(i)} aria-pressed={on}>
                {on && <motion.span layoutId="nn-rung-glow" className="nn-rung-glow" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
                <span className="nn-rung-name">
                  <b className="mono">{percentText(a)}</b>
                  <span className="nn-rung-nines">{t(NINE_NAMES[i]!)}</span>
                </span>
                <span className="nn-rung-track">
                  <motion.span
                    className="nn-rung-bar"
                    initial={{ width: 0 }}
                    animate={{ width: `${share * 100}%` }}
                    transition={{ delay: 0.15 * i, duration: 0.7, ease: "easeOut" }}
                  />
                  {share < 0.005 && (
                    <span className="nn-rung-tiny">
                      <T en="too short to see at this scale" ja="短すぎて、この目盛りでは見えません" />
                    </span>
                  )}
                </span>
                <span className="nn-rung-value" data-testid={`nn-value-${nineCount(a)}`}>
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={period}
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.25 }}
                    >
                      {t(durationText(downtimeSeconds(a, period)))}
                    </motion.span>
                  </AnimatePresence>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="nn-caption" aria-live="polite">
        {t(summary(RUNGS[picked]!))}
      </p>
    </>
  );
}
