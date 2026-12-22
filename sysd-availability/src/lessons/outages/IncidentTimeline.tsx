import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { INCIDENTS, type Incident, type StepKind } from "./incidents";

const KIND: Record<StepKind, Bi> = {
  cause: { en: "Cause", ja: "きっかけ" },
  spread: { en: "Spreads", ja: "広がる" },
  people: { en: "People hit", ja: "困る人たち" },
  fix: { en: "Repair", ja: "復旧" },
};

function later(min: number): Bi {
  if (min >= 24 * 60) {
    const d = Math.round(min / (24 * 60));
    return { en: `${d} days later`, ja: `${d}日後` };
  }
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return { en: `${m} min later`, ja: `${m}分後` };
  return { en: `${h} h ${m} min later`, ja: `${h}時間${m}分後` };
}

const GAP = 64;
const R = 23;
const cx = (i: number) => GAP / 2 + i * GAP;

function Chain({ incident, step, onPick }: { incident: Incident; step: number; onPick: (i: number) => void }) {
  const t = useT();
  const n = incident.steps.length;
  return (
    <svg viewBox={`0 0 ${n * GAP} 70`} className="og-chain" role="group" aria-label={t(incident.name)}>
      {incident.steps.slice(1).map((_, i) => (
        <line
          key={i}
          x1={cx(i) + R}
          x2={cx(i + 1) - R}
          y1={35}
          y2={35}
          className={i + 1 <= step ? `og-link on ${incident.steps[i + 1]!.kind}` : "og-link"}
        />
      ))}
      {step > 0 && (
        <g className={`og-pulse ${incident.steps[step]!.kind}`}>
          <motion.circle
            key={`${incident.id}-${step}`}
            r={6}
            cy={35}
            initial={{ cx: cx(step - 1) + R, opacity: 1 }}
            animate={{ cx: cx(step) - R, opacity: [1, 1, 0] }}
            transition={{ duration: 0.5, ease: "easeIn" }}
          />
        </g>
      )}
      {incident.steps.map((s, i) => {
        const seen = i <= step;
        return (
          <g
            key={i}
            className={`og-node ${s.kind}${seen ? " seen" : ""}${i === step ? " now" : ""}`}
            transform={`translate(${cx(i)} 35)`}
            role="button"
            tabIndex={0}
            aria-label={seen ? t(s.title) : t({ en: `Step ${i + 1}`, ja: `ステップ${i + 1}` })}
            onClick={() => onPick(i)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onPick(i))}
          >
            <motion.g
              initial={false}
              animate={{ scale: i === step ? 1.15 : 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 18, delay: i === step && step > 0 ? 0.45 : 0 }}
            >
              <circle r={R} className="og-disc" />
              <text textAnchor="middle" dominantBaseline="central" fontSize={seen ? 22 : 20} className="og-glyph">
                {seen ? s.icon : "?"}
              </text>
            </motion.g>
          </g>
        );
      })}
    </svg>
  );
}

export function IncidentTimeline() {
  const t = useT();
  const [id, setId] = useState(INCIDENTS[0]!.id);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const incident = INCIDENTS.find((i) => i.id === id)!;
  const last = incident.steps.length - 1;
  const s = incident.steps[step]!;

  useTicker(playing, 2600, () => {
    if (step >= last) setPlaying(false);
    else setStep(step + 1);
  });

  const pick = (next: Incident["id"]) => {
    setId(next);
    setStep(0);
    setPlaying(false);
  };
  const go = (i: number) => {
    setStep(Math.max(0, Math.min(last, i)));
    setPlaying(false);
  };

  return (
    <>
      <div className="og-tabs" role="tablist">
        {INCIDENTS.map((i) => (
          <button
            key={i.id}
            type="button"
            role="tab"
            aria-selected={i.id === id}
            className={i.id === id ? "og-tab active" : "og-tab"}
            onClick={() => pick(i.id)}
          >
            <span className="og-tab-name">{t(i.name)}</span>
            <span className="og-tab-date">{t(i.date)}</span>
          </button>
        ))}
      </div>
      <div className="og-length">
        <T en="How long: " ja="長さ：" />
        <b>{t(incident.length)}</b>
      </div>
      <Chain incident={incident} step={step} onPick={go} />
      <input
        type="range"
        className="og-scrub"
        style={{ width: `calc(min(100%, 540px) * ${last / (last + 1)} + 16px)` }}
        min={0}
        max={last}
        value={step}
        onChange={(e) => go(Number(e.target.value))}
        aria-label={t({ en: "Step in the outage", ja: "障害のステップ" })}
      />
      <AnimatePresence mode="wait">
        <motion.div
          key={`${id}-${step}`}
          className={`og-card ${s.kind}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          aria-live="polite"
        >
          <div className="og-card-head">
            <span className={`og-kind ${s.kind}`}>{t(KIND[s.kind])}</span>
            <span className="og-when">{t(s.when)}</span>
            {s.at !== null && s.at > 0 && <span className="og-later">{t(later(s.at))}</span>}
          </div>
          <div className="og-card-title">{t(s.title)}</div>
          <p className="og-card-text">{t(s.text)}</p>
        </motion.div>
      </AnimatePresence>
      <div className="controls">
        <button type="button" className="btn" onClick={() => go(step - 1)} disabled={step === 0}>
          <T en="◀ Back" ja="◀ もどる" />
        </button>
        <button type="button" className="btn primary" onClick={() => go(step + 1)} disabled={step === last}>
          <T en="Next ▶" ja="次へ ▶" />
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            if (step === last) setStep(0);
            setPlaying(!playing);
          }}
        >
          {playing ? <T en="Pause" ja="一時停止" /> : <T en="Play it all" ja="最後まで再生" />}
        </button>
        <span className="og-count">
          <T en={`Step ${step + 1} of ${last + 1}`} ja={`ステップ ${step + 1} / ${last + 1}`} />
        </span>
      </div>
      <p className="og-sources">
        <T en="From the reports: " ja="出典：" />
        {incident.sources.map((src, i) => (
          <span key={src.url}>
            {i > 0 && " · "}
            <a href={src.url} target="_blank" rel="noreferrer">
              {t(src.label)}
            </a>
          </span>
        ))}
      </p>
    </>
  );
}
