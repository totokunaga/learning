import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { DEPUTIES, ESTATES, HALL, PEOPLE, PRESETS, seats, tally, TOTAL, type Allies, type Estate, type Mode } from "./vote";

const ESTATE: Record<Estate, Bi> = {
  clergy: { en: "Clergy", ja: "聖職者" },
  nobles: { en: "Nobles", ja: "貴族" },
  third: { en: "Third Estate", ja: "第三身分" },
};

const MODE: Record<Mode, Bi> = {
  estate: { en: "One vote per estate", ja: "身分ごとに1票" },
  head: { en: "One vote per deputy", ja: "議員1人ごとに1票" },
};

const pct = (n: number) => `${Math.round(n * 10) / 10}%`;
const TOP = 24;
const FOOT = HALL.height + 58;

export function VoteSim() {
  const t = useT();
  const [mode, setMode] = useState<Mode>("estate");
  const [allies, setAllies] = useState<Allies>(PRESETS.alone);
  const result = tally(mode, allies);
  const places = seats(mode, allies);
  const deputyShare = (e: Estate) => (DEPUTIES[e] / TOTAL) * 100;
  const voteShare = (e: Estate) => (mode === "estate" ? 100 / 3 : deputyShare(e));
  const bars: { label: Bi; share: (e: Estate) => number }[] = [
    { label: { en: "Share of the people", ja: "人口の割合" }, share: (e) => PEOPLE[e] },
    { label: { en: "Share of the deputies", ja: "議員の割合" }, share: deputyShare },
    { label: { en: "Share of the votes", ja: "票の割合" }, share: voteShare },
  ];
  const verdict: Bi =
    mode === "estate"
      ? result.passed
        ? { en: `Reform passes, ${result.yes} estates to ${result.no}`, ja: `改革は可決。${result.yes}身分対${result.no}身分` }
        : { en: `Reform fails, ${result.yes} estate to ${result.no}`, ja: `改革は否決。${result.yes}身分対${result.no}身分` }
      : result.passed
        ? { en: `Reform passes, ${result.yes} votes to ${result.no}`, ja: `改革は可決。${result.yes}票対${result.no}票` }
        : { en: `Reform fails, ${result.yes} votes to ${result.no}`, ja: `改革は否決。${result.yes}票対${result.no}票` };

  return (
    <div className="rv-vote">
      <div className="rv-modes" role="radiogroup" aria-label={t({ en: "How to count the votes", ja: "票の数え方" })}>
        {(["estate", "head"] as const).map((m) => (
          <button key={m} type="button" role="radio" aria-checked={mode === m} className={`rv-mode${mode === m ? " on" : ""}`} onClick={() => setMode(m)}>
            {mode === m && <motion.span layoutId="rv-mode-pill" className="rv-mode-pill" />}
            <span>{t(MODE[m])}</span>
          </button>
        ))}
      </div>

      <svg viewBox={`0 ${-TOP} ${HALL.width} ${FOOT + TOP}`} className="rv-hall" role="img" aria-label={t(verdict)}>
        {mode === "head" && <line x1={HALL.width / 2} x2={HALL.width / 2} y1={HALL.height - 12} y2={HALL.height - 12 - 300} className="rv-half" />}
        {places.map((d, i) => (
          <circle
            key={d.key}
            r={3.6}
            className={`rv-seat ${d.estate}${d.yes ? "" : " no"}`}
            style={{ transform: `translate(${d.x}px, ${d.y}px)`, transitionDelay: `${(i % 97) * 4}ms` }}
          />
        ))}
        {mode === "estate" ? (
          ESTATES.map((e, i) => {
            const x = ((i + 0.5) * HALL.width) / 3;
            const yes = result.byEstate[e];
            return (
              <g key={e}>
                <text x={x} y={HALL.height + 14} textAnchor="middle" className="rv-hall-label">
                  {t(ESTATE[e])} · {DEPUTIES[e]}
                </text>
                <motion.g key={`${e}-${yes}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
                  <text x={x} y={HALL.height + 46} textAnchor="middle" className={`rv-ballot ${yes ? "yes" : "no"}`}>
                    {yes ? t({ en: "1 vote: yes", ja: "1票：賛成" }) : t({ en: "1 vote: no", ja: "1票：反対" })}
                  </text>
                </motion.g>
              </g>
            );
          })
        ) : (
          <g>
            <text x={HALL.width / 2} y={HALL.height - 12 - 306} textAnchor="middle" className="rv-hall-label">
              {t({ en: `Half: ${TOTAL / 2}`, ja: `半数：${TOTAL / 2}` })}
            </text>
            <text x={20} y={HALL.height + 28} className="rv-ballot yes">
              {t({ en: `Yes ${result.yes}`, ja: `賛成 ${result.yes}` })}
            </text>
            <text x={HALL.width - 20} y={HALL.height + 28} textAnchor="end" className="rv-ballot no">
              {t({ en: `No ${result.no}`, ja: `反対 ${result.no}` })}
            </text>
          </g>
        )}
      </svg>

      <AnimatePresence mode="wait">
        <motion.p key={`${mode}-${result.passed}`} className={`rv-verdict ${result.passed ? "yes" : "no"}`} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          {t(verdict)}
        </motion.p>
      </AnimatePresence>

      <div className="rv-allies">
        {(["clergy", "nobles"] as const).map((e) => (
          <label key={e} className="rv-ally">
            <span>
              {e === "clergy" ? (
                <T en="Clergy deputies who side with the Third" ja="第三身分の側につく聖職者議員" />
              ) : (
                <T en="Noble deputies who side with the Third" ja="第三身分の側につく貴族議員" />
              )}
              <strong>
                {" "}
                {allies[e]} / {DEPUTIES[e]}
              </strong>
            </span>
            <input type="range" min={0} max={DEPUTIES[e]} value={allies[e]} onChange={(ev) => setAllies({ ...allies, [e]: Number(ev.target.value) })} />
          </label>
        ))}
      </div>
      <div className="controls">
        <button type="button" className="btn" onClick={() => setAllies(PRESETS.alone)}>
          <T en="Third Estate alone" ja="第三身分だけ" />
        </button>
        <button type="button" className="btn" onClick={() => setAllies(PRESETS.june)}>
          <T en="Late June 1789: 149 clergy, about 40 nobles" ja="1789年6月末：聖職者149人、貴族約40人" />
        </button>
      </div>

      <div className="rv-shares">
        {bars.map((b) => (
          <div key={b.label.en} className="rv-share">
            <span className="rv-share-label">{t(b.label)}</span>
            <div className="rv-share-bar">
              {ESTATES.map((e) => (
                <motion.span key={e} className={`rv-share-part ${e}`} initial={false} animate={{ width: `${b.share(e)}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} title={`${t(ESTATE[e])} ${pct(b.share(e))}`}>
                  {b.share(e) >= 12 && pct(b.share(e))}
                </motion.span>
              ))}
            </div>
          </div>
        ))}
        <ul className="rv-legend">
          {ESTATES.map((e) => (
            <li key={e}>
              <span className={`rv-swatch ${e}`} /> {t(ESTATE[e])}
            </li>
          ))}
          <li>
            <span className="rv-swatch no" /> <T en="Votes no" ja="反対票" />
          </li>
        </ul>
      </div>
    </div>
  );
}
