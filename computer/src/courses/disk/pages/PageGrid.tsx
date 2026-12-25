import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { count, freeBlock, type Block } from "./block";
import { apply, type Note, type NoteEvent, type Op } from "./notes";

const PAGES = 12;

const label = (n: Note) => `${n.name}${n.version}`;
const names = (notes: readonly Note[]) => notes.map(label).join(", ");

function caption(event: NoteEvent | null): Bi {
  switch (event?.kind) {
    case undefined:
      return {
        en: "This block was just erased. Every page is free. Press Write new data.",
        ja: "消去したばかりのブロックです。どのページも空いています。「新しいデータを書く」を押してみましょう。",
        fr: "Ce bloc vient d’être effacé. Toutes les pages sont libres. Appuyez sur Écrire de nouvelles données.",
      };
    case "wrote":
      return {
        en: `The SSD wrote ${label(event.note)} into page ${event.page}, the next free page. Now click a valid page to edit its data.`,
        ja: `${label(event.note)} を、次の空きページであるページ ${event.page} に書きました。有効なページをクリックして、データを書き換えてみましょう。`,
        fr: `Le SSD a écrit ${label(event.note)} dans la page ${event.page}, la page libre suivante. Cliquez maintenant sur une page valide pour modifier ses données.`,
      };
    case "moved":
      return {
        en: `Flash can't change page ${event.from} in place. The SSD wrote ${label(event.note)} into page ${event.to}, the next free page, and marked page ${event.from} invalid. Its old bytes are still on the chip, but nothing will read them.`,
        ja: `フラッシュは、ページ ${event.from} をその場で書き換えられません。SSDは ${label(event.note)} を次の空きページであるページ ${event.to} に書き、ページ ${event.from} を無効にしました。古いバイトはチップに残っていますが、もうだれも読みません。`,
        fr: `La flash ne peut pas modifier la page ${event.from} sur place. Le SSD a écrit ${label(event.note)} dans la page ${event.to}, la page libre suivante, et a marqué la page ${event.from} comme invalide. Ses anciens octets sont toujours sur la puce, mais plus rien ne les lira.`,
      };
    case "full":
      return {
        en: "No free pages are left. Nothing more can be written until the whole block is erased.",
        ja: "空きページがもうありません。ブロック全体を消去するまで、これ以上は何も書けません。",
        fr: "Il ne reste aucune page libre. Plus rien ne peut être écrit tant que le bloc entier n’est pas effacé.",
      };
    case "stale":
      return {
        en: `Page ${event.page} is invalid. Its old version stays on the chip until the block is erased.`,
        ja: `ページ ${event.page} は無効です。古い版のデータは、ブロックを消去するまでチップに残ります。`,
        fr: `La page ${event.page} est invalide. Son ancienne version reste sur la puce jusqu’à l’effacement du bloc.`,
      };
    case "erased":
      return event.lost.length > 0
        ? {
            en: `The block is erased. Every page is free again, but the valid data ${names(event.lost)} was erased too. A real SSD copies valid pages to another block before it erases a block. The next lesson shows how.`,
            ja: `消去しました。すべてのページがまた空きになりましたが、有効だったデータ ${names(event.lost)} もいっしょに消えてしまいました。本物のSSDは、消去する前に有効なページを別のブロックへ写します。そのしくみは次のレッスンで見ます。`,
            fr: `Le bloc est effacé. Toutes les pages sont de nouveau libres, mais les données valides ${names(event.lost)} ont été effacées aussi. Un vrai SSD copie les pages valides dans un autre bloc avant d’effacer un bloc. La leçon suivante montre comment.`,
          }
        : { en: "The block is erased. Every page is free again.", ja: "消去しました。すべてのページがまた空きになりました。", fr: "Le bloc est effacé. Toutes les pages sont de nouveau libres." };
  }
}

const KIND_TEXT: Record<"free" | "valid" | "invalid", Bi> = {
  free: { en: "free", ja: "空き", fr: "libre" },
  valid: { en: "valid", ja: "有効", fr: "valide" },
  invalid: { en: "invalid", ja: "無効", fr: "invalide" },
};

export function PageGrid() {
  const t = useT();
  const [state, setState] = useState<{ block: Block<Note>; event: NoteEvent | null; erases: number }>({
    block: freeBlock<Note>(PAGES),
    event: null,
    erases: 0,
  });
  const { block, event, erases } = state;
  const act = (op: Op) =>
    setState((s) => {
      const { next, event } = apply(s.block, op);
      return { block: next, event, erases: s.erases + (event.kind === "erased" ? 1 : 0) };
    });

  return (
    <>
      <div className="pg-block" data-testid="pg-block">
        <div className="pg-block-title">
          <T
            en={`One block of ${PAGES} pages. A real block has hundreds or thousands.`}
            ja={`${PAGES} ページのブロック。本物のブロックには、数百から数千のページがあります。`}
            fr={`Un bloc de ${PAGES} pages. Un vrai bloc en compte des centaines ou des milliers.`}
          />
        </div>
        <motion.div
          className="pg-grid"
          key={erases}
          initial={erases > 0 ? { opacity: 0.15 } : false}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          {block.map((p, i) => (
            <button
              key={i}
              type="button"
              className={`pg-page ${p.kind}`}
              data-kind={p.kind}
              disabled={p.kind === "free"}
              onClick={() => act({ kind: "edit", page: i })}
              aria-label={t({
                en: `Page ${i}, ${KIND_TEXT[p.kind].en}${p.kind === "free" ? "" : `, ${label(p.data)}`}`,
                ja: `ページ ${i}、${KIND_TEXT[p.kind].ja}${p.kind === "free" ? "" : `、${label(p.data)}`}`,
                fr: `Page ${i}, ${KIND_TEXT[p.kind].fr}${p.kind === "free" ? "" : `, ${label(p.data)}`}`,
              })}
            >
              <span className="pg-num">{i}</span>
              {p.kind === "valid" && (
                <motion.span className="pg-chip" layoutId={`pg-${p.data.name}`} transition={{ type: "spring", stiffness: 260, damping: 26 }}>
                  {label(p.data)}
                </motion.span>
              )}
              {p.kind === "invalid" && <span className="pg-chip stale">{label(p.data)}</span>}
              <span className="pg-kind">{t(KIND_TEXT[p.kind])}</span>
            </button>
          ))}
        </motion.div>
      </div>
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => act({ kind: "new" })}>
          <T en="Write new data" ja="新しいデータを書く" fr="Écrire de nouvelles données" />
        </button>
        <button type="button" className="btn" onClick={() => act({ kind: "erase" })}>
          <T en="Erase the block" ja="ブロックを消去する" fr="Effacer le bloc" />
        </button>
        <span className="pg-counts">
          {(["free", "valid", "invalid"] as const).map((k) => (
            <span key={k} className={`pg-count ${k}`}>
              {t(KIND_TEXT[k])} <b>{count(block, k)}</b>
            </span>
          ))}
        </span>
      </div>
      <p className="pg-caption" aria-live="polite">
        {t(caption(event))}
      </p>
    </>
  );
}
