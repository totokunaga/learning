import { useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { ALICE, HAS_SCORE_AT, REPLICAS, ROUND_TRIP_MS, TIMELINE_MS, verdict, type Answer, type Replica } from "./linear";

const ROW: Record<Replica, { readonly name: Bi; readonly note: Bi }> = {
  leader: { name: { en: "Leader", ja: "リーダー" }, note: { en: "far away", ja: "遠い" } },
  fresh: { name: { en: "Follower A", ja: "フォロワーA" }, note: { en: "up to date", ja: "最新" } },
  lagging: { name: { en: "Follower B", ja: "フォロワーB" }, note: { en: "4 s behind", ja: "4秒遅れ" } },
};

const CHIP: Record<Replica, Bi> = {
  leader: { en: "Leader", ja: "リーダー" },
  fresh: { en: "Follower A", ja: "フォロワーA" },
  lagging: { en: "Follower B", ja: "フォロワーB" },
};

const ANSWER: Record<Answer, Bi> = {
  final: { en: "Final: Germany 1, Argentina 0", ja: "試合終了：ドイツ1、アルゼンチン0" },
  playing: { en: "Match still on", ja: "まだ試合中" },
};

const pct = (ms: number) => `${(ms / TIMELINE_MS) * 100}%`;
const TICKS = [0, 1000, 2000, 3000, 4000, 5000];

export function AliceBob() {
  const t = useT();
  const [bobAt, setBobAt] = useState(2000);
  const [bobFrom, setBobFrom] = useState<Replica>("lagging");
  const v = verdict({ at: bobAt, from: bobFrom });

  return (
    <div className="consensus-lin">
      <div className="consensus-lin-chart">
        {REPLICAS.map((r) => (
          <div key={r} className="consensus-lin-row">
            <div className="consensus-lin-label">
              {t(ROW[r].name)}
              <small>{t(ROW[r].note)}</small>
            </div>
            <div className="consensus-lin-track">
              <div className="consensus-lin-old" style={{ width: pct(HAS_SCORE_AT[r]) }} />
              <div className="consensus-lin-new" style={{ left: pct(HAS_SCORE_AT[r]) }} />
              {r === ALICE.from && (
                <span className="consensus-lin-dot alice" style={{ left: pct(ALICE.at) }}>
                  <span>
                    <T en="Alice" ja="アリス" />
                  </span>
                </span>
              )}
              {r === bobFrom && (
                <motion.span
                  className={`consensus-lin-dot bob ${v.bob}`}
                  initial={false}
                  animate={{ left: pct(bobAt) }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                >
                  <span>
                    <T en="Bob" ja="ボブ" />
                  </span>
                </motion.span>
              )}
            </div>
          </div>
        ))}
        <div className="consensus-lin-row axis" aria-hidden>
          <div />
          <div className="consensus-lin-track bare">
            {TICKS.map((ms) => (
              <span key={ms} className="consensus-lin-tick" style={{ left: pct(ms) }}>
                {ms / 1000} s
              </span>
            ))}
          </div>
        </div>
      </div>
      <p className="consensus-lin-axis-note">
        <T en="Time runs left to right, in seconds after the leader got the final score." ja="時間は左から右へ進みます。数字は、リーダーが最終スコアを受け取ってからの秒数です。" />
      </p>
      <ul className="consensus-lin-key">
        <li className="old">
          <T en="Replica still says the match is on" ja="レプリカはまだ「試合中」" />
        </li>
        <li className="new">
          <T en="Replica has the final score" ja="レプリカに最終スコアが届いている" />
        </li>
      </ul>

      <div className="consensus-lin-controls">
        <label className="consensus-slider">
          <span>
            <T en={`Bob refreshes at ${(bobAt / 1000).toFixed(1)} s`} ja={`ボブが再読み込みする時刻：${(bobAt / 1000).toFixed(1)}秒`} />
          </span>
          <input
            type="range"
            min={1100}
            max={TIMELINE_MS}
            step={100}
            value={bobAt}
            onChange={(e) => setBobAt(Number(e.target.value))}
            aria-label={t({ en: "When Bob refreshes, in seconds after the leader got the final score", ja: "ボブが再読み込みする時刻（リーダーが最終スコアを受け取ってからの秒数）" })}
          />
        </label>
        <div className="consensus-chips" role="group" aria-label={t({ en: "Where Bob's request goes", ja: "ボブのリクエストの行き先" })}>
          <span className="consensus-chips-label">
            <T en="Bob's request goes to" ja="ボブのリクエストの行き先" />
          </span>
          {REPLICAS.map((r) => (
            <button key={r} type="button" className={r === bobFrom ? "consensus-chip on" : "consensus-chip"} aria-pressed={r === bobFrom} onClick={() => setBobFrom(r)}>
              {t(CHIP[r])}
            </button>
          ))}
        </div>
      </div>

      <dl className="consensus-lin-result" aria-live="polite">
        <div>
          <dt>
            <T en="Alice sees, at 1.0 s" ja="アリスの画面（1.0秒）" />
          </dt>
          <dd>{t(ANSWER[v.alice])}</dd>
        </div>
        <div>
          <dt>
            <T en="Bob sees" ja="ボブの画面" />
          </dt>
          <dd className={v.bob}>{t(ANSWER[v.bob])}</dd>
        </div>
        <div>
          <dt>
            <T en="Bob's round trip" ja="ボブの往復時間" />
          </dt>
          <dd>{ROUND_TRIP_MS[bobFrom]} ms</dd>
        </div>
      </dl>
      <p className={v.linearizable ? "consensus-verdict ok" : "consensus-verdict bad"}>
        {v.linearizable ? (
          <T
            en="These two reads look linearizable. Bob's answer is at least as new as Alice's, as if there were only one copy. A lagging follower could still break this on another try."
            ja="この2つの読み取りは線形化可能に見えます。ボブの答えはアリスの答えと同じか、それより新しく、コピーが1つしかないかのように見えます。ただし遅れたフォロワーがあるかぎり、別のタイミングでは破れることがあります。"
          />
        ) : (
          <T
            en="Not linearizable. Bob refreshed after Alice saw the final score, yet he got an older answer."
            ja="線形化可能ではありません。ボブはアリスが最終スコアを見たあとに再読み込みしたのに、古い答えを受け取りました。"
          />
        )}
      </p>
    </div>
  );
}
