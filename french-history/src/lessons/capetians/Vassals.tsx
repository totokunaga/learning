import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT } from "../../i18n";
import { bondsOf, BONDS, DUTIES, FLOWS, HOMAGE, PEOPLE, type Bond, type PersonId } from "./bonds";

const IDS = Object.keys(PEOPLE) as PersonId[];
const R = 30;

function Flow({ bond, dir, i }: { bond: Bond; dir: "up" | "down"; i: number }) {
  const lord = PEOPLE[bond.lord].at;
  const man = PEOPLE[bond.man].at;
  const [[fx, fy], [tx, ty]] = dir === "up" ? [man, lord] : [lord, man];
  return (
    <motion.circle
      r={5}
      className={dir === "up" ? "cp-token up" : "cp-token down"}
      initial={{ cx: fx, cy: fy, opacity: 0 }}
      animate={{ cx: [fx, tx], cy: [fy, ty], opacity: [0, 1, 1, 0] }}
      transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.55 + (dir === "down" ? 1.1 : 0), ease: "easeInOut" }}
    />
  );
}

function Web({ selected, onPick }: { selected: PersonId; onPick: (id: PersonId) => void }) {
  const t = useT();
  const touches = (b: Bond) => b.lord === selected || b.man === selected;
  return (
    <svg viewBox="0 0 640 400" className="cp-web" role="img" aria-label={t({ en: "Diagram of lords and vassals", ja: "主君と家臣の関係図" })}>
      {BONDS.map((b) => {
        const [x1, y1] = PEOPLE[b.lord].at;
        const [x2, y2] = PEOPLE[b.man].at;
        return (
          <line
            key={`${b.lord}-${b.man}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            className={["cp-bond", b.kind, touches(b) ? "lit" : ""].join(" ")}
          />
        );
      })}
      {BONDS.filter(touches).flatMap((b) =>
        (["up", "down"] as const).flatMap((dir) =>
          FLOWS[b.kind][dir].map((_, i) => <Flow key={`${b.lord}-${b.man}-${dir}-${i}-${selected}`} bond={b} dir={dir} i={i} />),
        ),
      )}
      {IDS.map((id) => {
        const p = PEOPLE[id];
        const on = id === selected;
        return (
          <g
            key={id}
            className={on ? "cp-person on" : "cp-person"}
            onClick={() => onPick(id)}
            role="button"
            tabIndex={0}
            aria-pressed={on}
            aria-label={t(p.name)}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onPick(id)}
          >
            <motion.circle cx={p.at[0]} cy={p.at[1]} r={R} animate={{ scale: on ? 1.12 : 1 }} />
            <text x={p.at[0]} y={p.at[1]} dy="0.36em" textAnchor="middle" fontSize={26}>
              {p.icon}
            </text>
            <text x={p.at[0]} y={p.at[1] + R + 18} textAnchor="middle" className="cp-person-name">
              {t(p.name)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function DutyList({ ids }: { ids: readonly (keyof typeof DUTIES)[] }) {
  const t = useT();
  return <>{ids.map((d) => t(DUTIES[d])).join(t({ en: ", ", ja: "、" }))}</>;
}

function Card({ id }: { id: PersonId }) {
  const t = useT();
  const p = PEOPLE[id];
  const { lords, men } = bondsOf(id);
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={id}
        className="cp-card"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.2 }}
      >
        <div className="cp-card-head">
          <span aria-hidden>{p.icon}</span> {t(p.name)}
        </div>
        <p>{t(p.about)}</p>
        <ul className="cp-duties">
          {lords.map((b) => (
            <li key={`l-${b.lord}`}>
              <span className="cp-dot up" aria-hidden />
              <T en="Gives to the " ja="" />
              <strong>{t(PEOPLE[b.lord].name)}</strong>
              <T en=": " ja="に差し出すもの：" />
              <DutyList ids={FLOWS[b.kind].up} />
            </li>
          ))}
          {lords.map((b) => (
            <li key={`r-${b.lord}`}>
              <span className="cp-dot down" aria-hidden />
              <T en="Gets from the " ja="" />
              <strong>{t(PEOPLE[b.lord].name)}</strong>
              <T en=": " ja="から受け取るもの：" />
              <DutyList ids={FLOWS[b.kind].down} />
            </li>
          ))}
          {men.map((b) => (
            <li key={`m-${b.man}`}>
              <span className="cp-dot up" aria-hidden />
              <T en="Gets from the " ja="" />
              <strong>{t(PEOPLE[b.man].name)}</strong>
              <T en=": " ja="から受け取るもの：" />
              <DutyList ids={FLOWS[b.kind].up} />
            </li>
          ))}
        </ul>
      </motion.div>
    </AnimatePresence>
  );
}

/** The vassal stands at the left, then walks over and kneels before the seated lord. */
function Ceremony({ step }: { step: number }) {
  const t = useT();
  const hands = step >= 1;
  const oath = step >= 2;
  const invest = step >= 3;
  return (
    <svg viewBox="0 0 640 230" className="cp-ceremony" role="img" aria-label={t(HOMAGE[step]!.title)}>
      <rect x={0} y={200} width={640} height={30} className="cp-floor" />
      <line x1={70} y1={197} x2={150} y2={197} className="cp-sword" />
      <rect x={400} y={110} width={70} height={90} rx={6} className="cp-throne" />
      <rect x={392} y={70} width={86} height={14} rx={4} className="cp-throne" />
      <rect x={415} y={95} width={44} height={70} rx={14} className="cp-robe lord" />
      <rect x={420} y={160} width={14} height={40} rx={6} className="cp-robe lord" />
      <rect x={440} y={160} width={14} height={40} rx={6} className="cp-robe lord" />
      <circle cx={437} cy={78} r={17} className="cp-skin" />
      <path d="M424 64 l5 -12 l8 9 l8 -9 l5 12 z" className="cp-crown" />
      <motion.g
        initial={{ x: -120, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 50, damping: 14 }}
      >
        <rect x={290} y={128} width={34} height={48} rx={12} className="cp-robe vassal" />
        <circle cx={308} cy={112} r={16} className="cp-skin" />
        <rect x={302} y={168} width={40} height={13} rx={6} className="cp-robe vassal" />
        <rect x={329} y={168} width={13} height={32} rx={6} className="cp-robe vassal" />
        <rect x={268} y={188} width={40} height={12} rx={6} className="cp-robe vassal" />
        <motion.line
          x1={316}
          y1={140}
          initial={false}
          animate={{ x2: hands ? 372 : 330, y2: hands ? 146 : 168 }}
          className="cp-arm"
        />
      </motion.g>
      <AnimatePresence>
        {hands && (
          <motion.g key="hands" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, delay: 0.3 }}>
            <line x1={420} y1={112} x2={384} y2={140} className="cp-arm lord" />
            <line x1={420} y1={130} x2={384} y2={154} className="cp-arm lord" />
            <ellipse cx={378} cy={147} rx={10} ry={13} className="cp-skin" />
          </motion.g>
        )}
        {oath && (
          <motion.g key="oath" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <rect x={212} y={168} width={36} height={32} className="cp-stand" />
            <rect x={208} y={150} width={44} height={20} rx={3} className="cp-reliquary" />
            <path d="M208 150 l22 -12 l22 12" className="cp-reliquary" />
            <motion.circle
              cx={230}
              cy={150}
              r={26}
              className="cp-glow"
              animate={{ opacity: [0.15, 0.5, 0.15] }}
              transition={{ duration: 1.8, repeat: Infinity }}
            />
          </motion.g>
        )}
        {invest && (
          <motion.g
            key="invest"
            initial={{ x: 90, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
          >
            <line x1={352} y1={66} x2={352} y2={178} className="cp-staff" />
            <path d="M352 68 l34 8 l-34 10 z" className="cp-banner" />
          </motion.g>
        )}
      </AnimatePresence>
      <text x={437} y={222} textAnchor="middle" className="cp-ceremony-label">
        {t({ en: "lord", ja: "主君" })}
      </text>
      <text x={305} y={222} textAnchor="middle" className="cp-ceremony-label">
        {t({ en: "vassal", ja: "家臣" })}
      </text>
      <text x={110} y={222} textAnchor="middle" className="cp-ceremony-label">
        {t({ en: "his sword, set aside", ja: "置いた剣" })}
      </text>
    </svg>
  );
}

export function Vassals() {
  const t = useT();
  const [selected, setSelected] = useState<PersonId>("castellan");
  const [step, setStep] = useState(0);
  const s = HOMAGE[step]!;
  return (
    <div>
      <Web selected={selected} onPick={setSelected} />
      <div className="cp-legend">
        <span>
          <span className="cp-dot up" aria-hidden /> <T en="owed to a lord" ja="主君へ差し出すもの" />
        </span>
        <span>
          <span className="cp-dot down" aria-hidden /> <T en="given by a lord" ja="主君から与えられるもの" />
        </span>
        <span>
          <span className="cp-line-key" aria-hidden /> <T en="vassal bond" ja="主君と家臣" />
        </span>
        <span>
          <span className="cp-line-key peasants" aria-hidden /> <T en="lord and peasants" ja="領主と農民" />
        </span>
      </div>
      <Card id={selected} />

      <h3 className="cp-subhead">
        <T en="Becoming a vassal" ja="家臣になる儀式" />
      </h3>
      <div className="cp-pills" role="tablist" aria-label={t({ en: "Steps of homage", ja: "臣従の礼の手順" })}>
        {HOMAGE.map((h, i) => (
          <button
            key={h.id}
            type="button"
            role="tab"
            aria-selected={i === step}
            className={i === step ? "cp-pill active" : "cp-pill"}
            onClick={() => setStep(i)}
          >
            <span className="cp-pill-num">{i + 1}</span> {t(h.title)}
          </button>
        ))}
      </div>
      <Ceremony step={step} />
      <p className="cp-caption">{t(s.text)}</p>
      <div className="controls">
        <button type="button" className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>
          <T en="Back" ja="戻る" />
        </button>
        <button type="button" className="btn primary" onClick={() => setStep((step + 1) % HOMAGE.length)}>
          {step === HOMAGE.length - 1 ? <T en="Start over" ja="最初から" /> : <T en="Next step" ja="次の手順" />}
        </button>
      </div>
    </div>
  );
}
