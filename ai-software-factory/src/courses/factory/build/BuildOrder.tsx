import { useState } from "react";
import { T, useT, type Bi } from "../../../i18n";
import { PARTS } from "./parts";

const ROWS = [
  { key: "example", label: { en: "In the example", ja: "この例では" } },
  { key: "team", label: { en: "In a real team", ja: "実際のチームでは" } },
] as const satisfies readonly { key: string; label: Bi }[];

export function BuildOrder() {
  const t = useT();
  const [built, setBuilt] = useState(1);

  return (
    <div>
      <ol className="bld-parts">
        {PARTS.map((p, i) => {
          const done = i < built;
          return (
            <li key={p.name.en} className={done ? "bld-part done" : "bld-part"}>
              <div className="bld-part-n mono">{i + 1}</div>
              <div className="bld-part-body">
                <div className="bld-part-name">{t(p.name)}</div>
                {done && (
                  <dl>
                    {ROWS.map((r) => (
                      <div key={r.key}>
                        <dt>{t(r.label)}</dt>
                        <dd>{t(p[r.key])}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
              <div className="bld-trouble">
                <span className="bld-trouble-state">{done ? t({ en: "stopped", ja: "防げる" }) : t({ en: "can still happen", ja: "まだ起こる" })}</span>
                {t(p.stops)}
              </div>
            </li>
          );
        })}
      </ol>
      <div className="controls">
        <button type="button" className="btn primary" disabled={built === PARTS.length} onClick={() => setBuilt(built + 1)}>
          <T en="Add the next part" ja="次の部品を加える" />
        </button>
        <button type="button" className="btn" disabled={built === 1} onClick={() => setBuilt(1)}>
          <T en="Start over" ja="最初から" />
        </button>
      </div>
    </div>
  );
}
