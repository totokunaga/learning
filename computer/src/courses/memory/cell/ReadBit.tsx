import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Stage } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { CELL, CellCircuit, level, type Flow } from "./CellCircuit";
import { HALF, READ_PHASES, runRead, type Bit, type ReadPhaseId } from "./cell";

type PhaseText = { name: Bi; body: Bi };

const PHASE_TEXT: Record<ReadPhaseId, PhaseText> = {
  hold: {
    name: { en: "Hold", ja: "保持", fr: "Maintien" },
    body: {
      en: "The word line is off. The capacitor is cut off from the bit line and keeps its charge.",
      ja: "ワード線はOFFです。コンデンサはビット線から切り離されていて、電荷をためたままです。",
      fr: "La ligne de mot est éteinte. Le condensateur est isolé de la ligne de bit et garde sa charge.",
    },
  },
  precharge: {
    name: { en: "Precharge", ja: "プリチャージ", fr: "Précharge" },
    body: {
      en: "The chip sets the bit line to exactly half voltage. Half is the dividing line between 0 and 1.",
      ja: "チップがビット線を、ちょうど半分の電圧にします。半分は、0と1の境目です。",
      fr: "La puce met la ligne de bit exactement à mi-tension. La moitié marque la frontière entre 0 et 1.",
    },
  },
  share: {
    name: { en: "Open the cell", ja: "セルを開く", fr: "Ouvrir la cellule" },
    body: {
      en: "The word line turns on. The charge spreads over the capacitor and the bit line. The bit line can hold about ten times more charge than the cell, so its voltage changes only a little. The capacitor's charge is now close to half, so it no longer holds a clear bit.",
      ja: "ワード線がONになり、電荷がコンデンサとビット線に広がります。ビット線はセルの約10倍の電荷をためられるので、電圧は少ししか変わりません。コンデンサの電荷も半分近くになり、はっきりしたビットではなくなりました。",
      fr: "La ligne de mot s’allume. La charge se répartit entre le condensateur et la ligne de bit. La ligne de bit peut contenir environ dix fois plus de charge que la cellule, donc sa tension ne change que très peu. La charge du condensateur est maintenant proche de la moitié : il ne contient plus un bit net.",
    },
  },
  sense: {
    name: { en: "Sense", ja: "検出", fr: "Détection" },
    body: {
      en: "The sense amplifier compares the bit line voltage with half. It pushes a voltage above half up to full voltage, a 1, and a voltage below half down to zero, a 0. The chip has now read the bit.",
      ja: "センスアンプが、ビット線の電圧を半分と比べます。半分より上なら最大の電圧まで引き上げて1に、下なら0ボルトまで引き下げて0にします。これでチップはビットを読み取りました。",
      fr: "L’amplificateur de lecture compare la tension de la ligne de bit à la moitié. Il pousse une tension supérieure à la moitié jusqu’à la tension maximale, un 1, et une tension inférieure jusqu’à zéro, un 0. La puce a maintenant lu le bit.",
    },
  },
  restore: {
    name: { en: "Write back", ja: "書き戻し", fr: "Réécriture" },
    body: {
      en: "The word line is still on, so the bit line writes the bit back into the capacitor at full strength. The read changed the charge in the cell, so every read needs this step.",
      ja: "ワード線はまだONなので、ビット線がコンデンサに、元の強さでビットを書き戻します。読み出しでセルの電荷が変わってしまったので、読み出しのたびにこの手順が必要です。",
      fr: "La ligne de mot est toujours allumée, donc la ligne de bit réécrit le bit dans le condensateur à pleine charge. La lecture a modifié la charge de la cellule, c’est pourquoi chaque lecture a besoin de cette étape.",
    },
  },
  close: {
    name: { en: "Close", ja: "閉じる", fr: "Fermeture" },
    body: {
      en: "The word line turns off. The cell holds its bit again, as strong as before the read.",
      ja: "ワード線がOFFになります。セルは、読み出す前と同じ強さでビットを持っています。",
      fr: "La ligne de mot s’éteint. La cellule garde de nouveau son bit, aussi net qu’avant la lecture.",
    },
  },
};

const STEP_S = 0.8;
const BIT_BOTTOM = 252;
const METER = { x: 40, y: 64, w: 26, h: 176 };
const AMP = { x: 110, y: 256, w: 120, h: 36 };

function flowBetween(before: number, after: number): Flow {
  if (Math.abs(after - before) < 1e-9) return null;
  return after > before ? "in" : "out";
}

function Meter({ value }: { value: number }) {
  const t = useT();
  const halfY = METER.y + METER.h * (1 - HALF);
  return (
    <g>
      <text x={METER.x - 20} y={METER.y - 22} fontSize={12} fontWeight={700} fill="var(--muted)">
        {t({ en: "bit line voltage", ja: "ビット線の電圧", fr: "tension ligne de bit" })}
      </text>
      <rect x={METER.x} y={METER.y} width={METER.w} height={METER.h} rx={6} fill="var(--bg)" stroke="var(--muted)" strokeWidth={1.5} />
      <g style={{ fill: level(value), transition: "fill .6s" }}>
        <motion.rect
          x={METER.x + 3}
          y={METER.y + 3}
          width={METER.w - 6}
          height={METER.h - 6}
          rx={4}
          style={{ originY: 1 }}
          initial={false}
          animate={{ scaleY: value }}
          transition={{ duration: STEP_S, ease: "easeInOut" }}
        />
      </g>
      <path d={`M${METER.x - 6} ${halfY} H${CELL.bitX}`} stroke="var(--warn)" strokeWidth={1.5} strokeDasharray="4 4" />
      <text x={METER.x - 9} y={halfY + 4} textAnchor="end" fontSize={12} fontWeight={700} fill="var(--warn)">
        ½
      </text>
      <text x={METER.x - 9} y={METER.y + 10} textAnchor="end" fontSize={12} fill="var(--muted)">
        1
      </text>
      <text x={METER.x - 9} y={METER.y + METER.h} textAnchor="end" fontSize={12} fill="var(--muted)">
        0
      </text>
      <text x={METER.x + METER.w / 2} y={METER.y + METER.h + 20} textAnchor="middle" fontSize={13} fontFamily="var(--mono)" fill="var(--text)">
        {Math.round(value * 100)}%
      </text>
    </g>
  );
}

export function ReadBit() {
  const t = useT();
  const [stored, setStored] = useState<Bit>(1);
  const [index, setIndex] = useState(0);
  const states = useMemo(() => runRead(stored), [stored]);
  const s = states[index]!;
  const before = states[Math.max(0, index - 1)]!;
  const last = states.length - 1;
  const flow = s.wordLine ? flowBetween(before.cell, s.cell) : null;
  const text = PHASE_TEXT[s.phase];

  const store = (bit: Bit) => {
    setStored(bit);
    setIndex(0);
  };

  return (
    <Stage
      title={{ en: "Read a bit", ja: "ビットを読み出そう", fr: "Lire un bit" }}
      hint={{
        en: 'Press "Next step" to go through one read step by step. Watch the capacitor in step 3. Then store a 0 and try again.',
        ja: "「次へ」を押して、読み出しを1段ずつ進めましょう。3番目の手順で、コンデンサがどうなるかを見てください。そのあと、0を記憶させてもう一度試しましょう。",
        fr: "Appuyez sur « Étape suivante » pour suivre une lecture pas à pas. Observez le condensateur à l’étape 3. Ensuite, stockez un 0 et recommencez.",
      }}
    >
      <svg
        viewBox="0 0 600 330"
        width={600}
        role="img"
        aria-label={t({
          en: `Reading a DRAM cell, step ${index + 1}: ${text.name.en}`,
          ja: `DRAMのセルの読み出し、${index + 1}番目：${text.name.ja}`,
          fr: `Lecture d’une cellule DRAM, étape ${index + 1} : ${text.name.fr}`,
        })}
      >
        <Meter value={s.bitLine} />
        <CellCircuit charge={s.cell} wordLine={s.wordLine} bitLine={s.bitLine} bitBottom={BIT_BOTTOM} flow={flow} fillSeconds={STEP_S} />
        <rect
          x={AMP.x}
          y={AMP.y}
          width={AMP.w}
          height={AMP.h}
          rx={8}
          strokeWidth={2}
          style={{
            fill: s.senseAmp ? "color-mix(in srgb, var(--warn) 30%, var(--panel))" : "var(--panel-2)",
            stroke: s.senseAmp ? "var(--warn)" : "var(--muted)",
            transition: "fill .3s, stroke .3s",
          }}
        />
        <text x={AMP.x + AMP.w / 2} y={AMP.y + 23} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--text)">
          {t({ en: "sense amplifier", ja: "センスアンプ", fr: "ampli de lecture" })}
        </text>
        {s.sensed !== null && (
          <motion.text
            key={stored}
            x={AMP.x + AMP.w / 2}
            y={AMP.y + AMP.h + 26}
            textAnchor="middle"
            fontSize={16}
            fontWeight={800}
            fill="var(--warn)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {t({ en: `read: ${s.sensed}`, ja: `読み出し結果：${s.sensed}`, fr: `lu : ${s.sensed}` })}
          </motion.text>
        )}
      </svg>

      <ol className="cell-phases">
        {READ_PHASES.map((p, i) => (
          <li key={p}>
            <button
              type="button"
              className={i === index ? "cell-phase active" : i < index ? "cell-phase done" : "cell-phase"}
              aria-current={i === index ? "step" : undefined}
              onClick={() => setIndex(i)}
            >
              <span className="cell-phase-num">{i + 1}</span> {t(PHASE_TEXT[p].name)}
            </button>
          </li>
        ))}
      </ol>
      <p className="cell-status" aria-live="polite">
        <strong>
          {index + 1}. {t(text.name)}.
        </strong>{" "}
        {t(text.body)}
      </p>

      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setIndex((i) => Math.min(last, i + 1))} disabled={index === last}>
          <T en="Next step →" ja="次へ →" fr="Étape suivante →" />
        </button>
        <button type="button" className="btn" onClick={() => setIndex(0)} disabled={index === 0}>
          <T en="Start over" ja="最初から" fr="Recommencer" />
        </button>
        <span className="cell-store">
          <T en="Cell stores:" ja="セルに記憶する値：" fr="La cellule stocke :" />
          {([1, 0] as const).map((bit) => (
            <button key={bit} type="button" className={stored === bit ? "btn primary" : "btn"} aria-pressed={stored === bit} onClick={() => store(bit)}>
              {bit}
            </button>
          ))}
        </span>
      </div>
    </Stage>
  );
}
