import { useT } from "../../../i18n";

/** A thin bar that fills while `useLadder` trains its runs. */
export function TrainingBar({ share }: { share: number }) {
  const t = useT();
  const done = Math.round(share * 100);
  return (
    <div className="pre-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={done} aria-label={t({ en: "Training progress", ja: "学習の進み具合" })}>
      <i style={{ width: `${done}%` }} />
    </div>
  );
}
