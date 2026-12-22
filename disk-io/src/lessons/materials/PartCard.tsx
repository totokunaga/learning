import type { KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT } from "../../i18n";
import type { PartInfo } from "./parts";

export function PartButtons<Id extends string>({
  ids,
  table,
  selected,
  onSelect,
}: {
  ids: readonly Id[];
  table: Record<Id, PartInfo>;
  selected: Id;
  onSelect: (id: Id) => void;
}) {
  const t = useT();
  return (
    <div className="mat-pills" role="group" aria-label={t({ en: "Parts", ja: "部品" })}>
      {ids.map((id) => (
        <button key={id} type="button" className={id === selected ? "mat-pill active" : "mat-pill"} aria-pressed={id === selected} onClick={() => onSelect(id)}>
          {t(table[id].name)}
        </button>
      ))}
    </div>
  );
}

export function PartCard({ info }: { info: PartInfo }) {
  const t = useT();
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
              <T en="Made of" ja="材料" />
            </dt>
            <dd>{t(info.material)}</dd>
          </div>
          <div>
            <dt>
              <T en="Job" ja="役目" />
            </dt>
            <dd>{t(info.job)}</dd>
          </div>
        </dl>
      </motion.div>
    </AnimatePresence>
  );
}

/** Props that make an SVG group act as a button for one part. */
export function partProps<Id extends string>(id: Id, label: string, selected: Id, onSelect: (id: Id) => void) {
  return {
    role: "button",
    tabIndex: 0,
    "aria-label": label,
    "aria-pressed": id === selected,
    className: id === selected ? "mat-part selected" : "mat-part",
    onClick: () => onSelect(id),
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onSelect(id);
      }
    },
  } as const;
}
