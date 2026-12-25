import { useState } from "react";
import { Scene3D } from "../../../components/Scene3D";
import type { View } from "../../../components/sceneModel";
import { BitSwitch, Stage, useTicker } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { buildFindCell } from "./findCellScene";
import { COLS, FIELDS, READ_STEPS, addressBits, flipBit, readCell, type CellRead, type Field, type ReadStep } from "./logic";

export const FIELD_NAME: Readonly<Record<Field, Bi>> = {
  bank: { en: "Bank", ja: "バンク", fr: "Banc" },
  row: { en: "Row", ja: "行", fr: "Rangée" },
  col: { en: "Column", ja: "列", fr: "Colonne" },
};
export const FIELD_COLOR: Readonly<Record<Field, string>> = {
  bank: "var(--warn)",
  row: "var(--accent)",
  col: "var(--accent-2)",
};

const CAPTION: Readonly<Record<ReadStep, (r: CellRead, bits: string) => Bi>> = {
  pick: (_, bits) => ({
    en: `In binary this address is ${bits}. The leftmost bit, A6, picks the bank, the next 3 pick the row, and the last 3 pick the column. Press Read.`,
    ja: `このアドレスは2進数で ${bits} です。いちばん左のビット A6 がバンクを、次の3ビットが行を、最後の3ビットが列を選びます。「読み出す」を押しましょう。`,
    fr: `En binaire, cette adresse s’écrit ${bits}. Le bit le plus à gauche, A6, choisit le banc, les 3 suivants la rangée et les 3 derniers la colonne. Appuyez sur « Lire ».`,
  }),
  bank: ({ at }) => ({
    en: `The bank bit is ${at.bank}, so bank ${at.bank} does this read. The other bank can handle a different request at the same time.`,
    ja: `バンクのビットは ${at.bank} なので、バンク${at.bank}がこの読み出しを担当します。もう一方のバンクは、別の要求を同時に進められます。`,
    fr: `Le bit de banc vaut ${at.bank}, donc c’est le banc ${at.bank} qui fait cette lecture. L’autre banc peut traiter une autre requête en même temps.`,
  }),
  row: ({ at }) => ({
    en: `The row decoder uses the 3 row bits to pick one word line. Word line ${at.row} switches on the transistor of every cell in row ${at.row}.`,
    ja: `行デコーダが、行の3ビットを使って1本のワード線を選びます。ワード線${at.row}が、行${at.row}にあるすべてのセルのトランジスタをONにします。`,
    fr: `Le décodeur de rangée utilise les 3 bits de rangée pour choisir une ligne de mot. La ligne de mot ${at.row} allume le transistor de chaque cellule de la rangée ${at.row}.`,
  }),
  copy: ({ at }) => ({
    en: `All ${COLS} cells in row ${at.row} share their charge with their bit lines. The sense amplifiers read every bit and hold the whole row. Together they are the row buffer.`,
    ja: `行${at.row}の${COLS}個のセルすべてが、電荷をビット線に流します。センスアンプがすべてのビットを読み取り、行をまるごと保持します。このセンスアンプの並びが行バッファです。`,
    fr: `Les ${COLS} cellules de la rangée ${at.row} partagent leur charge avec leurs lignes de bit. Les amplificateurs de lecture lisent chaque bit et gardent toute la rangée. Ensemble, ils forment le tampon de rangée.`,
  }),
  column: ({ at }) => ({
    en: `The 3 column bits pick column ${at.col} out of the row buffer.`,
    ja: `列の3ビットが、行バッファの中から列${at.col}を選びます。`,
    fr: `Les 3 bits de colonne choisissent la colonne ${at.col} dans le tampon de rangée.`,
  }),
  done: ({ bit }) => ({
    en: `The bit read out is ${bit}. Reading moved every cell's charge toward half, so the row buffer writes the whole row back before the row closes.`,
    ja: `出てきたビットは ${bit} です。読み出しで、どのセルの電荷も半分近くになってしまったので、行を閉じる前に、行バッファが行全体を書き戻します。`,
    fr: `Le bit lu vaut ${bit}. La lecture a rapproché de la moitié la charge de chaque cellule, donc le tampon de rangée réécrit toute la rangée avant qu’elle se ferme.`,
  }),
};

const VIEW: View = { azimuth: 0, elevation: 52 };

export function FindCell() {
  const t = useT();
  const [address, setAddress] = useState(0b1_010_011);
  const [step, setStep] = useState(0);
  const running = step > 0 && step < READ_STEPS.length - 1;
  useTicker(running, 1100, () => setStep((s) => Math.min(s + 1, READ_STEPS.length - 1)));

  const read = readCell(address);
  const { at } = read;
  const bits = addressBits(address);
  const phase = READ_STEPS[step]!;
  const bitOut = t({ en: `bit out: ${read.bit}`, ja: `出力ビット：${read.bit}`, fr: `bit lu : ${read.bit}` });
  const bankName = (bank: number) => (
    <span className={bank === at.bank && step >= READ_STEPS.indexOf("bank") ? "addressing-3d-bank" : undefined}>
      {t({ en: `Bank ${bank}`, ja: `バンク${bank}`, fr: `Banc ${bank}` })}
    </span>
  );

  const choose = (a: number) => {
    setAddress(a);
    setStep(0);
  };

  return (
    <Stage
      title={{ en: "Find a cell", ja: "セルを探そう", fr: "Trouver une cellule" }}
      hint={{
        en: "A6 to A0 are the address bits. Flip them or click any cell, then press Read and watch the chip find it. Drag to turn the chip. This toy chip is not to scale.",
        ja: "A6〜A0はアドレスの各ビットです。ビットを切り替えるか、好きなセルをクリックしましょう。次に「読み出す」を押して、チップがそのセルを探すようすを見ましょう。ドラッグすると向きを変えられます。このおもちゃのチップは、実際の比率ではありません。",
        fr: "A6 à A0 sont les bits de l’adresse. Basculez-les ou cliquez sur une cellule, puis appuyez sur « Lire » et regardez la puce la trouver. Faites glisser pour tourner la puce. Cette puce jouet n’est pas à l’échelle.",
      }}
    >
      <Scene3D
        build={buildFindCell}
        state={{ address, step }}
        view={VIEW}
        aspect={1.9}
        title={{
          en: `3D model of the toy chip: 2 banks of 8 rows of ${COLS} cells, each with a row decoder and a row buffer. Reading bank ${at.bank}, row ${at.row}, column ${at.col}.`,
          ja: `おもちゃのチップの3Dモデル：${COLS}個のセルが8行並んだバンクが2つ。それぞれに行デコーダと行バッファがあります。バンク${at.bank}、行${at.row}、列${at.col}を読み出し中。`,
          fr: `Modèle 3D de la puce jouet : 2 bancs de 8 rangées de ${COLS} cellules, chacun avec un décodeur de rangée et un tampon de rangée. Lecture du banc ${at.bank}, rangée ${at.row}, colonne ${at.col}.`,
        }}
        labels={{
          bank0: bankName(0),
          bank1: bankName(1),
          decoder: <T en="row decoder" ja="行デコーダ" fr="décodeur de rangée" />,
          row: <span className="addressing-3d-row">{t({ en: `row ${at.row}`, ja: `行${at.row}`, fr: `rangée ${at.row}` })}</span>,
          buffer: <T en="row buffer" ja="行バッファ" fr="tampon de rangée" />,
          col: <span className="addressing-3d-col">{t({ en: `column ${at.col}`, ja: `列${at.col}`, fr: `colonne ${at.col}` })}</span>,
          outLeft: bitOut,
          outRight: bitOut,
        }}
        onPick={(id) => id !== null && choose(Number(id))}
      />
      <div className="addressing-legend">
        <span>
          <i style={{ background: "var(--electron)" }} />
          {t({ en: "charge stored = 1", ja: "電荷あり = 1", fr: "charge stockée = 1" })}
        </span>
        <span>
          <i style={{ background: "var(--off)" }} />
          {t({ en: "no charge = 0", ja: "電荷なし = 0", fr: "pas de charge = 0" })}
        </span>
      </div>

      <div className="addressing-bits">
        {FIELDS.map((field) => {
          const own = bits.filter((b) => b.field === field);
          const value = parseInt(own.map((b) => b.bit).join(""), 2);
          return (
            <div key={field} className="addressing-field" style={{ borderColor: FIELD_COLOR[field] }}>
              <div className="addressing-field-name" style={{ color: FIELD_COLOR[field] }}>
                {t(FIELD_NAME[field])} {value}
              </div>
              <div className="addressing-field-bits">
                {own.map((b) => (
                  <BitSwitch key={b.place} value={b.bit === 1} label={`A${b.place}`} onToggle={() => choose(flipBit(address, b.place))} />
                ))}
              </div>
            </div>
          );
        })}
        <div className="addressing-address mono">
          {t({ en: "address", ja: "アドレス", fr: "adresse" })} = {address}
        </div>
      </div>
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setStep(1)} disabled={running}>
          {t({ en: "Read", ja: "読み出す", fr: "Lire" })}
        </button>
      </div>
      <p className="addressing-status" aria-live="polite">
        {t(CAPTION[phase](read, bits.map((b) => b.bit).join("")))}
      </p>
    </Stage>
  );
}
