import { useState } from "react";
import { ThreeView } from "../../../components/ThreeView";
import { Stage, Steady, useTicker } from "../../../components/ui";
import { T, useT } from "../../../i18n";
import { COMMIT_EVERY, CONSUMER_IDS, RETAIN, crash, initial, join, lag, setSpeed, step, type ConsumerId, type GroupState } from "./group";
import { useNarrow } from "../../../components/useNarrow";
import { buildLog } from "./logScene";

const TICK_MS = 700;
const VIEW = { position: [0.2, 10, 9.6], target: [0.2, 0, 1.7] } as const;

export function ConsumerGroup() {
  const t = useT();
  const [state, setState] = useState<GroupState>(initial);
  const [running, setRunning] = useState(true);
  const [picked, setPicked] = useState<ConsumerId | null>("A");
  useTicker(running, TICK_MS, () => setState(step));
  const narrow = useNarrow();

  const selected = picked && state.members.some((m) => m.id === picked) ? picked : (state.members[0]?.id ?? null);
  const member = state.members.find((m) => m.id === selected);
  const full = state.members.length === CONSUMER_IDS.length;

  return (
    <Stage
      title={{ en: "A consumer group reads a partitioned log", ja: "コンシューマグループが、パーティションに分かれたログを読む" }}
      hint={{
        en: "Press Add a consumer and watch the CONSUMER column change. Then pick a consumer and crash it or slow it down. Watch the LAG column grow, and after a crash, count the messages read twice.",
        ja: "「コンシューマを足す」を押して、CONSUMERの列が変わるのを見ましょう。次にコンシューマを選んで、落としたり遅くしたりします。LAGの列が増えていくのを見てください。落としたあとは、2回読まれたメッセージも数えましょう。",
      }}
    >
      <ThreeView
        build={buildLog}
        state={{ state, selected }}
        view={VIEW}
        height={narrow ? 270 : 400}
        label={{
          en: "Three rows of blocks, one per partition, each block one message. A producer on the right appends to every row. Consumers in front each point at the partitions they read.",
          ja: "パーティションごとに1列、計3列のブロックがあり、ブロック1つが1件のメッセージです。右のプロデューサが各列の末尾に書き足し、手前のコンシューマが、自分の読むパーティションを指しています。",
        }}
        onPick={(id) => id && setPicked(id as ConsumerId)}
      />
      <ul className="streams-legend">
        <li>
          <span className="streams-swatch unread" aria-hidden />
          <T en="Not read yet, in its reader's color" ja="まだ読まれていない（読む人の色）" />
        </li>
        <li>
          <span className="streams-swatch read" aria-hidden />
          <T en="Read" ja="読んだ" />
        </li>
        <li>
          <span className="streams-swatch twice" aria-hidden />
          <T en="Read twice" ja="2回読まれた" />
        </li>
        <li>
          <span className="streams-swatch commit" aria-hidden />
          <T en="Committed offset" ja="コミット済みのオフセット" />
        </li>
      </ul>

      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setRunning((r) => !r)}>
          <Steady all={[t({ en: "Pause", ja: "一時停止" }), t({ en: "Play", ja: "再生" })]}>
            {running ? t({ en: "Pause", ja: "一時停止" }) : t({ en: "Play", ja: "再生" })}
          </Steady>
        </button>
        <button type="button" className="btn" disabled={full} onClick={() => setState(join)}>
          <T en="Add a consumer" ja="コンシューマを足す" />
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setState(initial());
            setPicked("A");
          }}
        >
          <T en="Reset" ja="最初から" />
        </button>
      </div>

      <div className="controls streams-member-controls">
        <div className="streams-chips" role="group" aria-label={t({ en: "Choose a consumer", ja: "コンシューマを選ぶ" })}>
          {state.members.map((m) => (
            <button
              key={m.id}
              type="button"
              className={m.id === selected ? `streams-chip on c-${m.id}` : `streams-chip c-${m.id}`}
              aria-pressed={m.id === selected}
              onClick={() => setPicked(m.id)}
            >
              {m.id}
            </button>
          ))}
        </div>
        <button type="button" className="btn" disabled={!member} onClick={() => member && setState((s) => crash(s, member.id))}>
          <T en={`Crash ${selected ?? ""}`} ja={`${selected ?? ""}を落とす`} />
        </button>
        <button
          type="button"
          className="btn"
          disabled={!member}
          onClick={() => member && setState((s) => setSpeed(s, member.id, member.speed === "fast" ? "slow" : "fast"))}
        >
          {member?.speed === "slow" ? (
            <T en={`Speed up ${selected}`} ja={`${selected}を速くする`} />
          ) : (
            <T en={`Slow down ${selected ?? ""}`} ja={`${selected ?? ""}を遅くする`} />
          )}
        </button>
      </div>

      <div className="streams-term" role="status">
        <table>
          <thead>
            <tr>
              <th>PARTITION</th>
              <th>CONSUMER</th>
              <th>CURRENT-OFFSET</th>
              <th>LOG-END-OFFSET</th>
              <th>LAG</th>
            </tr>
          </thead>
          <tbody>
            {state.partitions.map((p, i) => (
              <tr key={i}>
                <td>{i}</td>
                <td>{state.owner[i] ?? "-"}</td>
                <td>{p.committed}</td>
                <td>{p.end}</td>
                <td className={lag(p) > 8 ? "streams-hot" : undefined}>{lag(p)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="streams-readout">
        <T en="Read twice after a crash (0 if it crashed right after a commit): " ja="落ちたあとに2回読まれた（コミットの直後に落ちたら0）：" />
        <strong>{state.duplicates}</strong>
        <T en=". Deleted before anyone read them: " ja="。だれも読まないうちに消された：" />
        <strong>{state.missed}</strong>
        <T en="." ja="。" />
      </p>
      <p className="streams-note">
        <T
          en={`The broker in this demo keeps only the newest ${RETAIN} messages of each partition, and the group commits every ${COMMIT_EVERY} steps, so you can see both limits. Kafka keeps 7 days of messages by default and commits every 5 seconds.`}
          ja={`このデモのブローカーは、各パーティションの新しいメッセージを${RETAIN}件しか残さず、グループは${COMMIT_EVERY}ステップごとにコミットします。どちらの限界も目で見えるようにするためです。Kafkaは初期設定で、メッセージを7日間残し、5秒ごとにコミットします。`}
        />
      </p>
    </Stage>
  );
}
