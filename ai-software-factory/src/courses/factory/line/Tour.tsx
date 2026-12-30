import { useState } from "react";
import { T, useT } from "../../../i18n";
import { ActorIcon, Actors } from "../what/actors";
import { Belt, Token } from "./Belt";
import { STATIONS } from "./stations";

export function Tour() {
  const t = useT();
  const [at, setAt] = useState(0);
  const s = STATIONS[at]!;
  const last = at === STATIONS.length - 1;

  return (
    <div>
      <Belt
        machine={(x, i) => (
          <button type="button" className={i === at ? "line-machine line-station on" : "line-machine line-station"} aria-pressed={i === at} onClick={() => setAt(i)}>
            <span className="line-name">
              <span className="line-n">{i + 1}</span> {t(x.name)}
            </span>
            <span className="line-icons">
              {x.by.map((a) => (
                <ActorIcon key={a} actor={a} />
              ))}
            </span>
          </button>
        )}
        slot={(_, i) => i === at && <Token id="line-box" kind="box" />}
      />
      <p className="line-return">
        <T en="↺ What monitoring finds goes back to intake." ja="↺ 監視で見つかったことは、受付に戻ります。" />
      </p>

      <div className="line-panel" aria-live="polite">
        <div className="line-panel-head">
          <strong>
            {at + 1}. {t(s.name)}
          </strong>
          <Actors who={s.by} />
        </div>
        <p className="line-happens">{t(s.happens)}</p>
        <dl>
          <div>
            <dt>
              <T en="Comes in" ja="入ってくるもの" />
            </dt>
            <dd>{t(s.comesIn)}</dd>
          </div>
          <div>
            <dt>
              <T en="Goes out" ja="出ていくもの" />
            </dt>
            <dd>{t(s.goesOut)}</dd>
          </div>
          <div className="line-example">
            <dt>
              <T en="The booking rule here" ja="予約のルールの場合" />
            </dt>
            <dd>{t(s.example)}</dd>
          </div>
        </dl>
      </div>

      <div className="controls">
        <button type="button" className="btn" onClick={() => setAt(at - 1)} disabled={at === 0}>
          <T en="Back" ja="戻る" />
        </button>
        <button type="button" className="btn primary" onClick={() => setAt(last ? 0 : at + 1)}>
          {last ? <T en="Back to intake" ja="受付に戻る" /> : <T en="Next station" ja="次の工程" />}
        </button>
      </div>
    </div>
  );
}
