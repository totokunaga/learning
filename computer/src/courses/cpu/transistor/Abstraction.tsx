import { useState, type ReactElement } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { BitSwitch } from "../../../components/ui";
import { pick, T, useT, type Bi } from "../../../i18n";

const LINE_Y = 142;
const GATE_X = 320;
const wireColor = (on: boolean) => (on ? "var(--accent)" : "var(--muted)");

type DeviceProps = { on: boolean };

function PhysicalDevice({ on }: DeviceProps) {
  return (
    <g>
      <line x1={GATE_X} x2={GATE_X} y1={70} y2={100} stroke={wireColor(on)} strokeWidth={3} />
      <rect x={190} y={136} width={260} height={76} rx={8} fill="var(--warn)" fillOpacity={0.14} stroke="var(--warn)" strokeOpacity={0.4} />
      <rect x={190} y={136} width={80} height={44} rx={6} fill="var(--electron)" fillOpacity={0.3} />
      <rect x={370} y={136} width={80} height={44} rx={6} fill="var(--electron)" fillOpacity={0.3} />
      <motion.rect x={270} y={137} width={100} height={10} fill="var(--electron)" initial={false} animate={{ opacity: on ? 0.85 : 0 }} />
      <rect x={270} y={126} width={100} height={10} fill="var(--oxide)" />
      <rect x={270} y={100} width={100} height={26} rx={3} fill={on ? "var(--accent)" : "#64748b"} style={{ transition: "fill .3s" }} />
      <text x={230} y={172} textAnchor="middle" fontSize={13} fill="var(--electron)">
        n
      </text>
      <text x={410} y={172} textAnchor="middle" fontSize={13} fill="var(--electron)">
        n
      </text>
      <text x={320} y={200} textAnchor="middle" fontSize={13} fill="var(--warn)">
        p
      </text>
    </g>
  );
}

function SymbolDevice({ on }: DeviceProps) {
  return (
    <g strokeLinecap="round">
      <line x1={GATE_X} x2={GATE_X} y1={70} y2={116} stroke={wireColor(on)} strokeWidth={3} />
      <line x1={272} x2={368} y1={116} y2={116} stroke={wireColor(on)} strokeWidth={6} />
      <line x1={200} x2={272} y1={LINE_Y} y2={LINE_Y} stroke="var(--muted)" strokeWidth={3} />
      <line x1={368} x2={440} y1={LINE_Y} y2={LINE_Y} stroke="var(--muted)" strokeWidth={3} />
      <line x1={272} x2={368} y1={LINE_Y} y2={LINE_Y} stroke={on ? "var(--electron)" : "var(--off)"} strokeWidth={6} style={{ transition: "stroke .3s" }} />
      <text x={320} y={176} textAnchor="middle" fontSize={13} fill="var(--muted)">
        <T en="gap = the oxide" ja="すき間 = 酸化膜" fr="espace = l’oxyde" />
      </text>
    </g>
  );
}

function SwitchDevice({ on }: DeviceProps) {
  return (
    <g strokeLinecap="round">
      <line x1={200} x2={270} y1={LINE_Y} y2={LINE_Y} stroke="var(--muted)" strokeWidth={3} />
      <line x1={370} x2={440} y1={LINE_Y} y2={LINE_Y} stroke="var(--muted)" strokeWidth={3} />
      <circle cx={270} cy={LINE_Y} r={7} fill="var(--muted)" />
      <circle cx={370} cy={LINE_Y} r={7} fill="var(--muted)" />
      <motion.line
        x1={270}
        y1={LINE_Y}
        stroke={on ? "var(--electron)" : "#cbd5e1"}
        strokeWidth={6}
        initial={false}
        animate={{ x2: on ? 370 : 356, y2: on ? LINE_Y : LINE_Y - 52 }}
        transition={{ type: "spring", stiffness: 320, damping: 20 }}
      />
      <motion.line
        x1={GATE_X}
        x2={GATE_X}
        y1={70}
        stroke={wireColor(on)}
        strokeWidth={3}
        initial={false}
        animate={{ y2: on ? LINE_Y - 8 : 100 }}
        transition={{ type: "spring", stiffness: 320, damping: 20 }}
      />
    </g>
  );
}

type View = {
  id: string;
  label: Bi;
  caption: Bi;
  Device: (props: DeviceProps) => ReactElement;
};

const VIEWS: readonly View[] = [
  {
    id: "physical",
    label: { en: "1. Cross-section", ja: "1. 断面図", fr: "1. Coupe" },
    caption: {
      en: "This is what is physically there: two n-type islands in p-type silicon, a thin oxide, and a gate on top.",
      ja: "実際にあるものをそのまま描いた図です。p型シリコンの中にn型の島が2つあり、その上に薄い酸化膜とゲートがのっています。",
      fr: "Voici ce qui est physiquement là : deux îlots de type n dans du silicium de type p, un oxyde fin, et une grille au-dessus.",
    },
    Device: PhysicalDevice,
  },
  {
    id: "symbol",
    label: { en: "2. Circuit symbol", ja: "2. 回路記号", fr: "2. Symbole électrique" },
    caption: {
      en: "This is how engineers draw it. The gate is drawn as a plate, and the gap between the plate and the channel stands for the oxide layer.",
      ja: "エンジニアはこう描きます。ゲートは1枚の板で表し、板とチャネルの間のすき間が酸化膜の層を表します。",
      fr: "Voici comment les ingénieurs le dessinent. La grille est représentée par une plaque, et l’espace entre la plaque et le canal représente la couche d’oxyde.",
    },
    Device: SymbolDevice,
  },
  {
    id: "switch",
    label: { en: "3. Just a switch", ja: "3. ただのスイッチ", fr: "3. Un simple interrupteur" },
    caption: {
      en: "This is what it does. A 1 on the gate closes the switch, and current flows. A 0 opens it, and current stops.",
      ja: "これがトランジスタのしていることです。ゲートが1ならスイッチが閉じて、電流が流れます。ゲートが0ならスイッチが開いて、電流が止まります。",
      fr: "Voici ce qu’il fait. Un 1 sur la grille ferme l’interrupteur, et le courant passe. Un 0 l’ouvre, et le courant s’arrête.",
    },
    Device: SwitchDevice,
  },
];

const DOTS = Array.from({ length: 8 }, (_, i) => i);
const RUN = 560;

function Flow({ on }: { on: boolean }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence>
      {on && (
        <motion.g key="flow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          {DOTS.map((i) =>
            reduce ? (
              <circle key={i} cx={40 + (i + 0.5) * (RUN / DOTS.length)} cy={LINE_Y} r={5} fill="var(--electron)" />
            ) : (
              <motion.circle
                key={i}
                cx={40}
                cy={LINE_Y}
                r={5}
                fill="var(--electron)"
                initial={{ x: 0, opacity: 0 }}
                animate={{ x: [0, RUN], opacity: 1 }}
                transition={{
                  x: { duration: 3.2, ease: "linear", repeat: Infinity, delay: (i * 3.2) / DOTS.length },
                  opacity: { duration: 0, delay: (i * 3.2) / DOTS.length },
                }}
              />
            ),
          )}
        </motion.g>
      )}
    </AnimatePresence>
  );
}

export function Abstraction() {
  const t = useT();
  const [gate, setGate] = useState(false);
  const [index, setIndex] = useState(0);
  const view = VIEWS[index]!;

  return (
    <>
      <div className="tr-pills" role="group" aria-label={t({ en: "Level of detail", ja: "図の詳しさ", fr: "Niveau de détail" })}>
        {VIEWS.map((v, i) => (
          <button key={v.id} type="button" className={i === index ? "tr-pill active" : "tr-pill"} onClick={() => setIndex(i)} aria-pressed={i === index}>
            {t(v.label)}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 640 220" width="100%" role="img" aria-label={t({ en: `${view.label.en}, gate ${gate ? 1 : 0}`, ja: `${view.label.ja}、ゲート ${gate ? 1 : 0}`, fr: `${pick(view.label, "fr")}, grille ${gate ? 1 : 0}` })}>
        <line x1={40} x2={200} y1={LINE_Y} y2={LINE_Y} stroke="var(--muted)" strokeWidth={3} />
        <line x1={440} x2={600} y1={LINE_Y} y2={LINE_Y} stroke="var(--muted)" strokeWidth={3} />
        <circle cx={40} cy={LINE_Y} r={6} fill="var(--muted)" />
        <circle cx={600} cy={LINE_Y} r={6} fill="var(--muted)" />
        <text x={40} y={LINE_Y + 30} textAnchor="middle" fontSize={14} fill="var(--text)">
          <T en="Source" ja="ソース" fr="Source" />
        </text>
        <text x={600} y={LINE_Y + 30} textAnchor="middle" fontSize={14} fill="var(--text)">
          <T en="Drain" ja="ドレイン" fr="Drain" />
        </text>
        <line x1={GATE_X} x2={GATE_X} y1={30} y2={70} stroke={wireColor(gate)} strokeWidth={3} />
        <circle cx={GATE_X} cy={26} r={6} fill={wireColor(gate)} />
        <text x={GATE_X + 14} y={31} fontSize={14} fontWeight={700} fill={gate ? "var(--accent)" : "var(--text)"}>
          <T en="Gate" ja="ゲート" fr="Grille" /> = {gate ? 1 : 0}
        </text>
        <AnimatePresence mode="wait">
          <motion.g key={view.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.08 }} transition={{ duration: 0.25 }}>
            <view.Device on={gate} />
          </motion.g>
        </AnimatePresence>
        <Flow on={gate} />
      </svg>
      <AnimatePresence mode="wait">
        <motion.p key={view.id} className="tr-caption" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          {t(view.caption)}
        </motion.p>
      </AnimatePresence>
      <div className="controls">
        <BitSwitch value={gate} onToggle={() => setGate((g) => !g)} label={t({ en: "gate", ja: "ゲート", fr: "grille" })} />
        <span className={gate ? "tr-badge on" : "tr-badge"}>{gate ? <T en="Electrons flow from source to drain" ja="ソースからドレインへ電子が流れる" fr="Les électrons vont de la source au drain" /> : <T en="No current" ja="電流は流れない" fr="Pas de courant" />}</span>
        <button type="button" className="btn" onClick={() => setIndex((index + 1) % VIEWS.length)}>
          {index < VIEWS.length - 1 ? <T en="Simplify →" ja="もっと簡単に →" fr="Simplifier →" /> : <T en="Back to the atoms ↺" ja="原子の図に戻る ↺" fr="Retour aux atomes ↺" />}
        </button>
      </div>
    </>
  );
}
