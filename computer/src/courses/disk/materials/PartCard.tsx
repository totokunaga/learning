import { AnimatePresence, motion } from "motion/react";
import { T, useT } from "../../../i18n";
import type { PartInfo } from "./parts";

export function PartButtons<Id extends string>({
  ids,
  table,
  selected,
  onSelect,
}: {
  ids: readonly Id[];
  table: Record<Id, PartInfo>;
  selected: Id | null;
  onSelect: (id: Id | null) => void;
}) {
  const t = useT();
  return (
    <div className="mat-pills" role="group" aria-label={t({ en: "Parts", ja: "部品", fr: "Pièces" })}>
      {ids.map((id) => (
        <button key={id} type="button" className={id === selected ? "mat-pill active" : "mat-pill"} aria-pressed={id === selected} onClick={() => onSelect(id === selected ? null : id)}>
          {t(table[id].name)}
        </button>
      ))}
    </div>
  );
}

export function PartCard({ info }: { info: PartInfo | null }) {
  const t = useT();
  if (!info)
    return (
      <p className="mat-card mat-card-empty">
        <T en="Pick a part to see what it is made of and what it does. The other parts fade so you can see it." ja="部品を選ぶと、何でできていて何をするのかが出ます。ほかの部品はうすくなるので、選んだ部品がよく見えます。" fr="Choisissez une pièce pour voir de quoi elle est faite et à quoi elle sert. Les autres pièces s’estompent pour qu’elle reste visible." />
      </p>
    );
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={info.name.en}
        className="mat-card"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.18 }}
        aria-live="polite"
      >
        <div className="mat-card-name">{t(info.name)}</div>
        <dl className="mat-facts">
          <div>
            <dt>
              <T en="Made of" ja="材料" fr="Matériaux" />
            </dt>
            <dd>{t(info.material)}</dd>
          </div>
          <div>
            <dt>
              <T en="Job" ja="役目" fr="Rôle" />
            </dt>
            <dd>{t(info.job)}</dd>
          </div>
        </dl>
      </motion.div>
    </AnimatePresence>
  );
}
