import { useState } from "react";
import { ThreeView } from "../../../components/ThreeView";
import { useTicker } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import {
  MAX_WRITES,
  NODES,
  TIMEOUT_MS,
  advance,
  blockers,
  busy,
  canCrash,
  canWrite,
  create,
  crashLeader,
  lag,
  lost,
  setLink,
  setMode,
  write,
  type NodeId,
  type Sim,
} from "./leader";
import { NODE_NAMES, buildLeaderScene } from "./leaderScene";
import { wideFit } from "./view";

const STEP_MS = 50;
const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`;
const list = (ws: readonly (string | number)[], lang: "en" | "ja") =>
  lang === "ja" ? ws.join("、") : ws.length < 2 ? ws.join("") : `${ws.slice(0, -1).join(", ")} and ${ws.at(-1)}`;

function status(s: Sim): Bi {
  const name = (id: NodeId) => NODE_NAMES[id];
  if (s.leader === null && s.failoverAt !== null) {
    const dead = NODES.find((id) => !s.nodes[id]!.up)!;
    return {
      en: `${name(dead)} crashed. The followers hear nothing, so they wait out the ${TIMEOUT_MS / 1000}-second timeout before they pick a new leader.`,
      ja: `${name(dead)}が停止しました。フォロワーには何も届かないので、${TIMEOUT_MS / 1000}秒のタイムアウトを待ってから新しいリーダーを選びます。`,
    };
  }
  if (s.leader === null)
    return {
      en: "No follower can reach the others, so none can become the new leader. Reconnect a follower.",
      ja: "どのフォロワーもほかと通信できないので、新しいリーダーになれません。フォロワーの回線をつなぎましょう。",
    };
  const blocked = blockers(s);
  if (blocked.length > 0) {
    const w = s.waiting[0]!.write;
    const who = blocked.map(name);
    return {
      en: `Write ${w} is on the leader. The leader waits for an answer from ${list(who, "en")}, its synchronous follower, before it tells the client "done".`,
      ja: `書き込み${w}はリーダーにあります。でもリーダーは、同期フォロワーの${list(who, "ja")}から返事が来るまで、クライアントに「完了」と伝えません。`,
    };
  }
  const gone = lost(s);
  if (gone.length > 0) {
    return {
      en: `${name(s.leader)} is the new leader. It never got ${gone.length === 1 ? "write" : "writes"} ${list(gone, "en")}, so ${gone.length === 1 ? "a write" : `${gone.length} writes`} the client was told succeeded ${gone.length === 1 ? "is" : "are"} gone.`,
      ja: `新しいリーダーは${name(s.leader)}です。${name(s.leader)}は書き込み${list(gone, "ja")}を受け取っていないので、クライアントに「完了」と伝えた書き込みが${gone.length}件消えました。`,
    };
  }
  const last = s.confirmed.at(-1);
  if (last) {
    return {
      en: `The client heard "done" for write ${last.write} after ${seconds(last.ms)}.`,
      ja: `クライアントは、書き込み${last.write}の「完了」を${seconds(last.ms)}後に受け取りました。`,
    };
  }
  return { en: "Press Write. The client sends each write to the leader.", ja: "「書き込む」を押しましょう。クライアントは、書き込みをリーダーに送ります。" };
}

const KEY: readonly { kind: string; label: Bi }[] = [
  { kind: "request", label: { en: "Write request", ja: "書き込みの依頼" } },
  { kind: "replicate", label: { en: "Copy of the write", ja: "書き込みのコピー" } },
  { kind: "ack", label: { en: "Follower's answer", ja: "フォロワーの返事" } },
  { kind: "ok", label: { en: "Done", ja: "完了" } },
];

export function LeaderStage() {
  const t = useT();
  const [sim, setSim] = useState(create);
  const [fit] = useState(() => wideFit(3.4, 4.5));
  useTicker(busy(sim), STEP_MS, () => setSim((s) => advance(s, STEP_MS)));

  const leaderLog = sim.leader === null ? [] : sim.nodes[sim.leader]!.log;
  const last = sim.confirmed.at(-1);
  const gone = lost(sim);
  const toggleLink = (id: NodeId) => setSim((s) => (s.leader !== id && s.nodes[id]!.up ? setLink(s, id, !s.nodes[id]!.linked) : s));

  return (
    <div className="repl-leader">
      <ThreeView
        build={buildLeaderScene}
        state={sim}
        view={{ position: [0.3, 5.6, 8.8], target: [0, 0.8, 0.4], fit }}
        label={{
          en: "A client, a leader and two followers. Writes fly from the client to the leader and then to each follower.",
          ja: "クライアント、リーダー、2台のフォロワー。書き込みがクライアントからリーダーへ、そこから各フォロワーへ飛んでいきます。",
        }}
        height={380}
        onPick={(pick) => pick?.startsWith("node-") && toggleLink(Number(pick.slice(5)) as NodeId)}
      />
      <ul className="repl-key" aria-label={t({ en: "Message colors", ja: "メッセージの色" })}>
        {KEY.map((k) => (
          <li key={k.kind} className={`repl-key-${k.kind}`}>
            {t(k.label)}
          </li>
        ))}
      </ul>

      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setSim(write)} disabled={!canWrite(sim)}>
          <T en="Write" ja="書き込む" />
        </button>
        <button type="button" className="btn" onClick={() => setSim(crashLeader)} disabled={!canCrash(sim)}>
          <T en="Crash the leader" ja="リーダーを止める" />
        </button>
        <button type="button" className="btn" onClick={() => setSim(create())}>
          <T en="Start over" ja="最初から" />
        </button>
      </div>

      <div className="repl-nodes">
        {NODES.map((id) => {
          const n = sim.nodes[id]!;
          const isLeader = sim.leader === id;
          const behind = lag(sim, id);
          const slots = Math.max(leaderLog.length, n.log.length);
          return (
            <div key={id} className={`repl-node${n.up ? "" : " down"}${isLeader ? " leader" : ""}`}>
              <div className="repl-node-head">
                <b>{NODE_NAMES[id]}</b>
                <span>
                  {!n.up
                    ? t({ en: "crashed", ja: "停止" })
                    : isLeader
                      ? t({ en: "leader", ja: "リーダー" })
                      : t({ en: "follower", ja: "フォロワー" })}
                </span>
                {n.up && !isLeader && behind !== null && (
                  <span className={behind > 0 ? "repl-lag behind" : "repl-lag"}>
                    {t({ en: `lag ${behind} ${behind === 1 ? "write" : "writes"}`, ja: `ラグ ${behind}件` })}
                  </span>
                )}
              </div>
              <div className="repl-log" aria-label={t({ en: `Log of ${NODE_NAMES[id]}`, ja: `${NODE_NAMES[id]}のログ` })}>
                {Array.from({ length: slots }, (_, i) => {
                  const w = n.log[i];
                  return (
                    <span key={i} className={w === undefined ? "repl-slot missing" : gone.includes(w) ? "repl-slot lost" : "repl-slot"}>
                      {w ?? leaderLog[i]}
                    </span>
                  );
                })}
                {slots === 0 && <span className="repl-empty">{t({ en: "empty", ja: "空" })}</span>}
              </div>
              {n.up && !isLeader && (
                <div className="repl-node-controls">
                  <div className="repl-seg" role="group" aria-label={t({ en: `Mode of ${NODE_NAMES[id]}`, ja: `${NODE_NAMES[id]}の方式` })}>
                    {(["sync", "async"] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        className={n.mode === m ? "active" : ""}
                        aria-pressed={n.mode === m}
                        onClick={() => setSim((s) => setMode(s, id, m))}
                      >
                        {m === "sync" ? t({ en: "Sync", ja: "同期" }) : t({ en: "Async", ja: "非同期" })}
                      </button>
                    ))}
                  </div>
                  <button type="button" className={n.linked ? "btn repl-link" : "btn repl-link cut"} onClick={() => toggleLink(id)}>
                    {n.linked ? t({ en: "Cut link", ja: "回線を切る" }) : t({ en: "Reconnect", ja: "回線をつなぐ" })}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="repl-meters">
        <div>
          <span>
            <T en="Confirmed writes" ja="完了済みの書き込み" />
          </span>
          <b>
            {sim.confirmed.length} / {MAX_WRITES}
          </b>
        </div>
        <div>
          <span>
            <T en="Last write took" ja="最後の書き込みにかかった時間" />
          </span>
          <b>{last ? seconds(last.ms) : "–"}</b>
        </div>
        <div className={gone.length > 0 ? "bad" : ""}>
          <span>
            <T en="Confirmed writes lost" ja="消えた完了済みの書き込み" />
          </span>
          <b>{gone.length}</b>
        </div>
      </div>
      <p className="repl-status" aria-live="polite">
        {t(status(sim))}
      </p>
    </div>
  );
}
