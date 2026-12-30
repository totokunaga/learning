import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { PlayerControls, Readout, usePlayer } from "../../../components/viz";
import { SCORES, WEIGHTS, multiplyFrames } from "./multiply";

const FRAMES = multiplyFrames(SCORES, WEIGHTS);

function Table({ data, on, name, tone }: { data: readonly (readonly (number | null)[])[]; on: (r: number, c: number) => boolean; name: Bi; tone: 1 | 2 | 3 }) {
  const t = useT();
  return (
    <div className="la-table">
      <div className="la-table-name">{t(name)}</div>
      <table>
        <tbody>
          {data.map((row, r) => (
            <tr key={r}>
              {row.map((v, c) => (
                <td key={c} className={on(r, c) ? `on tone-${tone}` : undefined}>
                  {v !== null && (
                    <motion.span key={v} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}>
                      {v}
                    </motion.span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function RowTimesColumn() {
  const player = usePlayer(FRAMES.length, 1500);
  const f = FRAMES[player.i]!;
  const work = f.pairs.map(([a, b]) => `${a} × ${b}`).join(" + ");
  return (
    <div>
      <div className="la-product">
        <Table data={SCORES} on={(r) => r === f.r} tone={1} name={{ en: "A, 3 rows × 2 columns", ja: "A（3行 × 2列）" }} />
        <span aria-hidden>×</span>
        <Table data={WEIGHTS} on={(_, c) => c === f.c} tone={2} name={{ en: "B, 2 × 2", ja: "B（2 × 2）" }} />
        <span aria-hidden>=</span>
        <Table data={f.result} on={(r, c) => r === f.r && c === f.c} tone={3} name={{ en: "AB, 3 × 2", ja: "AB（3 × 2）" }} />
      </div>
      <Readout>
        <T
          en={`Row ${f.r + 1} of A meets column ${f.c + 1} of B: ${work} = ${f.value}.`}
          ja={`Aの${f.r + 1}行目と、Bの${f.c + 1}列目の内積を取ります。${work} = ${f.value} です。`}
        />
      </Readout>
      <PlayerControls player={player} />
    </div>
  );
}
