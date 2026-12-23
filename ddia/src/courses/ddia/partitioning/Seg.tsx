import { useT, type Bi } from "../../../i18n";

export type SegOption<K extends string> = { readonly id: K; readonly label: Bi };

/** A row of buttons where exactly one is on. */
export function Seg<K extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: Bi;
  options: readonly SegOption<K>[];
  value: K;
  onChange: (id: K) => void;
}) {
  const t = useT();
  return (
    <div className="part-seg" role="group" aria-label={t(label)}>
      <span className="part-seg-label">{t(label)}</span>
      <div className="part-seg-options">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            className={o.id === value ? "part-seg-option on" : "part-seg-option"}
            aria-pressed={o.id === value}
            onClick={() => onChange(o.id)}
          >
            {t(o.label)}
          </button>
        ))}
      </div>
    </div>
  );
}
