import { T } from "../../../i18n";

/** Stands in for a stage while its model trains. */
export function Training({ progress }: { progress: number }) {
  return (
    <div className="nl-training" role="status">
      <span>
        <T en={`Training in your browser, ${Math.round(progress * 100)}%`} ja={`ブラウザの中で学習中です（${Math.round(progress * 100)}%）`} />
      </span>
      <span className="nl-training-bar">
        <span style={{ width: `${progress * 100}%` }} />
      </span>
    </div>
  );
}
