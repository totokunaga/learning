import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { create, run, step, type Frame, type Ftl, type Ppa } from "./ftl";

const CONFIG = { blocks: 4, pagesPerBlock: 4, logical: 6, leveling: false } as const;
const START = run(create(CONFIG), [0, 1, 2, 3, 4, 5]);

const ROW_Y = (lba: number) => 46 + lba * 42;
const ROW_H = 34;
const CELL_X = (block: number) => 262 + block * 54;
const CELL_Y = (page: number) => 46 + page * 62;
const CELL_W = 46;
const CELL_H = 54;

const where = (at: Ppa) => `B${at.block}·P${at.page}`;

function caption(frames: readonly Frame[]): Bi {
  const first = frames[0]?.event;
  if (first?.kind !== "write")
    return {
      en: "Each logical block has been written once. Pick one and write it again.",
      ja: "どの論理ブロックも1回ずつ書いてあります。1つ選んで、もう一度書いてみましょう。",
      fr: "Chaque bloc logique a été écrit une fois. Choisissez-en un et écrivez-le de nouveau.",
    };
  const collected = frames.some((f) => f.event.kind === "collect");
  const moved: Bi = first.from
    ? {
        en: `LBA ${first.lba} was in block ${first.from.block}, page ${first.from.page}. The controller wrote the new data to block ${first.to.block}, page ${first.to.page}, the next free page. The table entry now points there, and the old page is invalid.`,
        ja: `LBA ${first.lba} はブロック ${first.from.block} のページ ${first.from.page} にありました。新しいデータは、次の空きページであるブロック ${first.to.block} のページ ${first.to.page} に書かれました。対応表はそこを指すように変わり、古いページは無効になりました。`,
        fr: `Le LBA ${first.lba} était dans le bloc ${first.from.block}, page ${first.from.page}. Le contrôleur a écrit les nouvelles données dans le bloc ${first.to.block}, page ${first.to.page}, la page libre suivante. L’entrée de la table pointe maintenant là, et l’ancienne page est invalide.`,
      }
    : { en: `The controller wrote LBA ${first.lba} to block ${first.to.block}, page ${first.to.page}.`, ja: `LBA ${first.lba} はブロック ${first.to.block} のページ ${first.to.page} に書かれました。`, fr: `Le contrôleur a écrit le LBA ${first.lba} dans le bloc ${first.to.block}, page ${first.to.page}.` };
  if (!collected) return moved;
  return {
    en: `${moved.en} Few free blocks were left, so the controller also ran garbage collection, which moved some arrows. The next section shows how.`,
    ja: `${moved.ja} 空きブロックが少なくなったので、コントローラはガベージコレクションも行い、いくつかの矢印が動きました。そのしくみは次で見ます。`,
    fr: `${moved.fr} Il restait peu de blocs libres, donc le contrôleur a aussi lancé le ramasse-miettes, qui a déplacé quelques flèches. La section suivante montre comment.`,
  };
}

const SPRING = { type: "spring", stiffness: 120, damping: 18 } as const;

export function MapTable() {
  const t = useT();
  const [state, setState] = useState<{ ftl: Ftl; frames: readonly Frame[] }>({ ftl: START, frames: [] });
  const { ftl, frames } = state;
  const first = frames[0]?.event;
  const last = first?.kind === "write" ? first.lba : null;
  const write = (lba: number) =>
    setState((s) => {
      const { next, frames } = step(s.ftl, lba);
      return { ftl: next, frames };
    });

  return (
    <>
      <svg
        viewBox="0 0 480 320"
        width="100%"
        role="img"
        aria-label={t({
          en: `Mapping table: ${ftl.map.map((at, l) => `LBA ${l} at ${at ? where(at) : "nowhere"}`).join(", ")}`,
          ja: `対応表：${ftl.map.map((at, l) => `LBA ${l} は ${at ? where(at) : "なし"}`).join("、")}`,
          fr: `Table de correspondance : ${ftl.map.map((at, l) => `LBA ${l} en ${at ? where(at) : "aucun emplacement"}`).join(", ")}`,
        })}
      >
        <text x={10} y={28} fontSize={14} fontWeight={700} fill="var(--accent-2)">
          <T en="Mapping table" ja="対応表" fr="Table de correspondance" />
        </text>
        <text x={262} y={28} fontSize={14} fontWeight={700} fill="var(--accent-2)">
          <T en="Flash pages" ja="フラッシュのページ" fr="Pages flash" />
        </text>

        {ftl.blocks.map((b, block) => (
          <g key={block}>
            {b.pages.map((p, page) => (
              <g key={page}>
                <rect
                  x={CELL_X(block)}
                  y={CELL_Y(page)}
                  width={CELL_W}
                  height={CELL_H}
                  rx={6}
                  className={`ftl-cell ${p.kind}${block === ftl.active ? " active" : ""}`}
                  data-kind={p.kind}
                />
                {p.kind !== "free" && (
                  <text
                    x={CELL_X(block) + CELL_W / 2}
                    y={CELL_Y(page) + CELL_H / 2 + 6}
                    textAnchor="middle"
                    fontSize={17}
                    fontWeight={700}
                    fontFamily="var(--mono)"
                    className={`ftl-cell-text ${p.kind}`}
                  >
                    {p.data}
                  </text>
                )}
              </g>
            ))}
            <text x={CELL_X(block) + CELL_W / 2} y={312} textAnchor="middle" fontSize={13} fill="var(--muted)" fontFamily="var(--mono)">
              B{block}
            </text>
          </g>
        ))}

        {ftl.map.map((at, lba) => (
          <g key={lba}>
            <rect
              x={10}
              y={ROW_Y(lba)}
              width={170}
              height={ROW_H}
              rx={6}
              className={lba === last ? "ftl-row hot" : "ftl-row"}
            />
            <text x={22} y={ROW_Y(lba) + 22} fontSize={15} fontFamily="var(--mono)" fill="var(--text)">
              LBA {lba}
            </text>
            <text x={170} y={ROW_Y(lba) + 22} fontSize={14} fontFamily="var(--mono)" fill="var(--muted)" textAnchor="end" data-testid={`ftl-map-${lba}`}>
              {at ? where(at) : "-"}
            </text>
          </g>
        ))}

        {ftl.map.map((at, lba) =>
          at ? (
            <g
              key={lba}
              stroke={lba === last ? "var(--accent)" : "var(--muted)"}
              fill={lba === last ? "var(--accent)" : "var(--muted)"}
              opacity={lba === last ? 1 : 0.5}
            >
              <motion.line
                x1={180}
                y1={ROW_Y(lba) + ROW_H / 2}
                initial={false}
                animate={{ x2: CELL_X(at.block) - 3, y2: CELL_Y(at.page) + CELL_H / 2 }}
                transition={SPRING}
                strokeWidth={lba === last ? 2.5 : 1.5}
              />
              <motion.circle
                r={4}
                stroke="none"
                initial={false}
                animate={{ cx: CELL_X(at.block) - 3, cy: CELL_Y(at.page) + CELL_H / 2 }}
                transition={SPRING}
              />
            </g>
          ) : null,
        )}
      </svg>
      <div className="controls">
        <span className="ftl-label">
          <T en="Write logical block" ja="論理ブロックを書く" fr="Écrire le bloc logique" />
        </span>
        {ftl.map.map((_, lba) => (
          <button key={lba} type="button" className={lba === last ? "btn primary" : "btn"} onClick={() => write(lba)}>
            LBA {lba}
          </button>
        ))}
      </div>
      <Legend />
      <p className="ftl-caption" aria-live="polite">
        {t(caption(frames))}
      </p>
    </>
  );
}

export function Legend() {
  return (
    <div className="ftl-legend">
      <span className="ftl-key valid">
        <T en="valid" ja="有効" fr="valide" />
      </span>
      <span className="ftl-key invalid">
        <T en="invalid" ja="無効" fr="invalide" />
      </span>
      <span className="ftl-key free">
        <T en="free" ja="空き" fr="libre" />
      </span>
      <span className="ftl-key active">
        <T en="block being written" ja="書き込み中のブロック" fr="bloc en cours d’écriture" />
      </span>
      <span>
        <T en="The number in a page is the LBA it holds. B1·P2 means block 1, page 2." ja="ページの中の数字は、そのページが持つLBAです。B1·P2は、ブロック1のページ2という意味です。" fr="Le nombre dans une page est le LBA qu’elle contient. B1·P2 signifie bloc 1, page 2." />
      </span>
    </div>
  );
}
