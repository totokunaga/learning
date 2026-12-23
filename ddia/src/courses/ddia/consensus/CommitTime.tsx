import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { CLUSTER_SIZES, FOLLOWER_SITES, commit, majority, roundTripMs, tolerated, type ClusterSize } from "./quorum";

const SITE: Record<string, Bi> = {
  tokyo: { en: "Tokyo", ja: "東京" },
  osaka: { en: "Osaka", ja: "大阪" },
  seoul: { en: "Seoul", ja: "ソウル" },
  singapore: { en: "Singapore", ja: "シンガポール" },
  sydney: { en: "Sydney", ja: "シドニー" },
  frankfurt: { en: "Frankfurt", ja: "フランクフルト" },
  virginia: { en: "Virginia, US", ja: "米国バージニア" },
};

const MAX_MS = Math.max(...FOLLOWER_SITES.map(roundTripMs));
const pct = (ms: number) => `${(ms / MAX_MS) * 100}%`;

export function CommitTime() {
  const t = useT();
  const [n, setN] = useState<ClusterSize>(5);
  const [down, setDown] = useState<ReadonlySet<string>>(new Set());
  const sites = FOLLOWER_SITES.slice(0, n - 1);
  const live = new Set([...down].filter((id) => sites.some((s) => s.id === id)));
  const c = commit(n, live);
  const toggle = (id: string) =>
    setDown((d) => {
      const next = new Set(d);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="consensus-commit">
      <div className="consensus-chips" role="group" aria-label={t({ en: "Cluster size", ja: "クラスタの台数" })}>
        <span className="consensus-chips-label">
          <T en="Nodes in the cluster" ja="クラスタの台数" />
        </span>
        {CLUSTER_SIZES.map((k) => (
          <button key={k} type="button" className={k === n ? "consensus-chip on" : "consensus-chip"} aria-pressed={k === n} onClick={() => setN(k)}>
            {k}
          </button>
        ))}
      </div>

      <div className="consensus-commit-stats">
        <div>
          <span>
            <T en="Majority" ja="過半数" />
          </span>
          <b>
            <T en={`${majority(n)} of ${n}`} ja={`${n}台中${majority(n)}台`} />
          </b>
        </div>
        <div>
          <span>
            <T en="Failures it survives" ja="耐えられる故障" />
          </span>
          <b>
            <T en={`${tolerated(n)}`} ja={`${tolerated(n)}台`} />
          </b>
        </div>
        <div className={c.kind === "ok" ? "time" : "time stuck"}>
          <span>
            <T en="Each write waits at least" ja="書き込み1回の最短の待ち時間" />
          </span>
          <b>{c.kind === "ok" ? `${c.ms.toFixed(1)} ms` : t({ en: "forever", ja: "いつまでも" })}</b>
        </div>
      </div>

      <ul className="consensus-commit-rows">
        <li className="consensus-commit-row leader">
          <span className="consensus-commit-name">
            {t(SITE.tokyo!)}
            <small>
              <T en="leader" ja="リーダー" />
            </small>
          </span>
          <span className="consensus-commit-bar">
            <span className="consensus-commit-ms">0 ms</span>
          </span>
        </li>
        {sites.map((s) => {
          const ms = roundTripMs(s);
          const isDown = live.has(s.id);
          const counted = c.kind === "ok" && c.counted.includes(s.id);
          return (
            <li key={s.id}>
              <button
                type="button"
                className={`consensus-commit-row${isDown ? " down" : ""}${counted ? " counted" : ""}`}
                aria-pressed={isDown}
                aria-label={t({
                  en: `${SITE[s.id]!.en}, ${ms.toFixed(1)} ms round trip, ${isDown ? "crashed. Tap to restart." : "working. Tap to crash."}`,
                  ja: `${SITE[s.id]!.ja}、往復${ms.toFixed(1)} ms、${isDown ? "故障中。タップで再起動。" : "稼働中。タップで故障させる。"}`,
                })}
                onClick={() => toggle(s.id)}
              >
                <span className="consensus-commit-name">{t(SITE[s.id]!)}</span>
                <span className="consensus-commit-bar">
                  <motion.span className="consensus-commit-fill" initial={false} animate={{ width: pct(ms) }} />
                  <span className="consensus-commit-ms">{isDown ? t({ en: "crashed", ja: "故障中" }) : `${ms.toFixed(1)} ms`}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="consensus-commit-note" aria-live="polite">
        {c.kind === "ok" ? (
          c.slowest === null ? (
            <T en="A single node needs no votes." ja="1台なら、票は要りません。" />
          ) : (
            <T
              en={`The leader counts itself and waits for the ${c.acks} nearest working ${c.acks === 1 ? "follower" : "followers"}. The slowest of them, ${SITE[c.slowest]!.en}, sets the time.`}
              ja={`リーダーは自分の1票に加えて、動いているフォロワーのうち、近い${c.acks}台の返事を待ちます。その中でいちばん遠い${SITE[c.slowest]!.ja}が、待ち時間を決めます。`}
            />
          )
        ) : (
          <T
            en={`Only ${c.up} of ${n} nodes work, and a write needs ${c.need}. The cluster stops taking writes rather than risk two answers.`}
            ja={`動いているのは${n}台中${c.up}台で、書き込みには${c.need}台必要です。クラスタは、答えが2つに割れる危険をおかすより、書き込みを止めます。`}
          />
        )}
      </p>
    </div>
  );
}
