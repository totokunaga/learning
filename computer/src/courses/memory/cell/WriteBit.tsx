import { useState } from "react";
import { BitSwitch, Stage, useTicker } from "../../../components/ui";
import { useT, type Bi } from "../../../i18n";
import { CellCircuit, CELL } from "./CellCircuit";
import { isSettled, readBit, writeTick, type Bit, type WriteInputs } from "./cell";

const TICK_MS = 110;
const BIT_BOTTOM = 300;

function describe(charge: number, inputs: WriteInputs): Bi {
  if (!inputs.wordLine)
    return {
      en: `The word line is off, so the transistor is off. The capacitor is cut off and keeps its charge. The cell stores ${readBit(charge)}.`,
      ja: `ワード線がOFFなので、トランジスタもOFFです。コンデンサは切り離されていて、電荷はそのままです。セルには ${readBit(charge)} が記憶されています。`,
      fr: `La ligne de mot est éteinte, donc le transistor aussi. Le condensateur est isolé et garde sa charge. La cellule stocke ${readBit(charge)}.`,
    };
  if (!isSettled(charge, inputs))
    return inputs.bitLine
      ? { en: "The transistor is on. Charge flows from the bit line into the capacitor.", ja: "トランジスタがONです。ビット線からコンデンサへ電荷が流れこんでいます。", fr: "Le transistor est allumé. La charge passe de la ligne de bit au condensateur." }
      : { en: "The transistor is on. Charge flows out of the capacitor into the bit line.", ja: "トランジスタがONです。コンデンサからビット線へ電荷が流れ出ています。", fr: "Le transistor est allumé. La charge sort du condensateur vers la ligne de bit." };
  return inputs.bitLine
    ? { en: "The capacitor is full, so the cell stores 1. Turn the word line off to keep the charge in the capacitor.", ja: "コンデンサが満タンなので、セルには1が記憶されています。ワード線をOFFにすると、電荷がコンデンサの中に残ります。", fr: "Le condensateur est plein, donc la cellule stocke 1. Éteignez la ligne de mot pour garder la charge dans le condensateur." }
    : { en: "The capacitor is empty, so the cell stores 0. Turn the word line off to keep the capacitor empty.", ja: "コンデンサが空なので、セルには0が記憶されています。ワード線をOFFにすると、コンデンサは空のままです。", fr: "Le condensateur est vide, donc la cellule stocke 0. Éteignez la ligne de mot pour que le condensateur reste vide." };
}

export function WriteBit() {
  const t = useT();
  const [charge, setCharge] = useState(0);
  const [inputs, setInputs] = useState<WriteInputs>({ wordLine: false, bitLine: 1 });
  const moving = !isSettled(charge, inputs);

  useTicker(moving, TICK_MS, () => setCharge((c) => writeTick(c, inputs)));

  const flow = moving ? (inputs.bitLine > charge ? "in" : "out") : null;

  return (
    <Stage
      title={{ en: "Write a bit", ja: "ビットを書き込もう", fr: "Écrire un bit" }}
      hint={{
        en: "The bit line is already 1. Turn the word line on and watch the capacitor fill. Then turn the word line off and flip the bit line to 0. Nothing changes until the word line is on again.",
        ja: "ビット線はもう1になっています。ワード線をONにして、コンデンサに電荷がたまるのを見ましょう。次にワード線をOFFにして、ビット線を0に変えてみましょう。ワード線をもう一度ONにするまで、何も変わりません。",
        fr: "La ligne de bit est déjà à 1. Allumez la ligne de mot et regardez le condensateur se remplir. Puis éteignez la ligne de mot et passez la ligne de bit à 0. Rien ne change tant que la ligne de mot n’est pas rallumée.",
      }}
    >
      <svg
        viewBox="0 0 600 320"
        width={600}
        role="img"
        aria-label={t({ en: `DRAM cell, capacitor ${Math.round(charge * 100)}% full`, ja: `DRAMのセル。コンデンサは${Math.round(charge * 100)}%たまっている`, fr: `Cellule DRAM, condensateur plein à ${Math.round(charge * 100)} %` })}
      >
        <CellCircuit charge={charge} wordLine={inputs.wordLine} bitLine={inputs.bitLine} bitBottom={BIT_BOTTOM} flow={flow} />
        <text x={CELL.bitX - 14} y={BIT_BOTTOM + 4} textAnchor="end" fontSize={13} fontWeight={700} fill="var(--text)">
          {t({ en: `bit line = ${inputs.bitLine}`, ja: `ビット線 = ${inputs.bitLine}`, fr: `ligne de bit = ${inputs.bitLine}` })}
        </text>
      </svg>
      <div className="controls">
        <BitSwitch
          value={inputs.wordLine}
          label={t({ en: "word line", ja: "ワード線", fr: "ligne de mot" })}
          onToggle={() => setInputs((i) => ({ ...i, wordLine: !i.wordLine }))}
        />
        <BitSwitch
          value={inputs.bitLine === 1}
          label={t({ en: "bit line", ja: "ビット線", fr: "ligne de bit" })}
          onToggle={() => setInputs((i) => ({ ...i, bitLine: (1 - i.bitLine) as Bit }))}
        />
      </div>
      <p className="cell-status" aria-live="polite">
        {t(describe(charge, inputs))}
      </p>
    </Stage>
  );
}
