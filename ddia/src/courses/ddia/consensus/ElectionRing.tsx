import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ThreeView } from "../../../components/ThreeView";
import { Steady } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { MAJORITY, SIZE, currentLeader, initialCluster, isLeader, staleLeaders, step, type Action, type Cluster, type Outcome } from "./election";
import { FLIGHT_MS, buildRing, type Flight, type RingState } from "./ringScene";

const name = (i: number) => `N${i + 1}`;

function describe(o: Outcome | null, c: Cluster): Bi {
  if (!o) return { en: "N1 leads epoch 1. Pick a node, then press a button below to act on it.", ja: "N1がエポック1のリーダーです。ノードを選んでから、下のボタンで操作しましょう。" };
  switch (o.kind) {
    case "elected":
      return {
        en: `${name(o.node)} asked for votes in epoch ${o.term} and got ${o.votes} of ${SIZE}, counting its own. That is a majority, so ${name(o.node)} leads epoch ${o.term}.`,
        ja: `${name(o.node)}はエポック${o.term}で投票を頼み、自分の票を含めて${SIZE}票中${o.votes}票を得ました。過半数なので、${name(o.node)}がエポック${o.term}のリーダーです。`,
      };
    case "lost-election":
      return o.votes < MAJORITY
        ? {
            en: `${name(o.node)} got only ${o.votes} of ${SIZE} votes in epoch ${o.term}. ${MAJORITY} are needed, so this epoch has no leader.`,
            ja: `${name(o.node)}はエポック${o.term}で${SIZE}票中${o.votes}票しか得られませんでした。${MAJORITY}票必要なので、このエポックにはリーダーがいません。`,
          }
        : {
            en: `${name(o.node)} heard from a node that is already in a later epoch, so it gave up.`,
            ja: `${name(o.node)}は、もっと新しいエポックにいるノードから返事を受けたので、立候補をやめました。`,
          };
    case "committed":
      return {
        en: `${name(o.node)} wrote entry ${o.value}, and ${o.copies} of ${SIZE} nodes now hold it, counting itself. A majority holds it, so it is committed.`,
        ja: `${name(o.node)}がエントリ${o.value}を書き込み、自分を含めて${SIZE}台中${o.copies}台がそれを持ちました。過半数が持っているので、コミット済みです。`,
      };
    case "uncommitted":
      return {
        en: `${name(o.node)} wrote entry ${o.value}, but only ${o.copies} of ${SIZE} nodes hold it. Without a majority it is not committed, and the client keeps waiting.`,
        ja: `${name(o.node)}がエントリ${o.value}を書き込みましたが、それを持つのは${SIZE}台中${o.copies}台だけです。過半数がないのでコミットされず、クライアントは待たされたままです。`,
      };
    case "stepped-down":
      return {
        en: `${name(o.node)} tried to write, but the others answered that epoch ${o.term} has begun. ${name(o.node)} stops acting as leader. Its uncommitted entries will be replaced by the new leader's log.`,
        ja: `${name(o.node)}は書き込もうとしましたが、ほかのノードから「もうエポック${o.term}が始まっている」と返されました。${name(o.node)}はリーダーをやめます。コミットされていないエントリは、新しいリーダーのログで置きかえられます。`,
      };
    case "not-leader":
      return o.leader === null
        ? {
            en: `${name(o.node)} isn't a leader and doesn't know of one. Start an election first.`,
            ja: `${name(o.node)}はリーダーではなく、リーダーがだれかも知りません。先に選挙を始めましょう。`,
          }
        : {
            en: `${name(o.node)} isn't the leader, so it can't accept writes. It would send the client to ${name(o.leader)}.`,
            ja: `${name(o.node)}はリーダーではないので、書き込みを受けつけられません。クライアントを${name(o.leader)}へ案内します。`,
          };
    case "log-full":
      return { en: "This demo keeps 6 entries per node. Press Start over to write more.", ja: "このデモでは、1台につきエントリを6個までしか持てません。続けるには「最初から」を押しましょう。" };
    case "node-down":
      return { en: `${name(o.node)} has crashed. Restart it first.`, ja: `${name(o.node)}は故障中です。先に再起動しましょう。` };
    case "crashed":
      return currentLeader(c) === null
        ? {
            en: `${name(o.node)} has crashed, and no working node leads. Pick another node and start an election.`,
            ja: `${name(o.node)}が故障し、動いているリーダーがいなくなりました。別のノードを選んで、選挙を始めましょう。`,
          }
        : { en: `${name(o.node)} has crashed. Messages sent to it are lost.`, ja: `${name(o.node)}が故障しました。送られたメッセージは届きません。` };
    case "restarted":
      return {
        en: `${name(o.node)} is back. Its epoch and log were on disk, and it rejoins as a follower.`,
        ja: `${name(o.node)}が復帰しました。エポックとログはディスクに残っていたので、フォロワーとして戻ります。`,
      };
    case "cut":
      return { en: "The network is cut. N1 and N2 can't reach N3, N4 or N5.", ja: "ネットワークが切れました。N1とN2は、N3、N4、N5に届きません。" };
    case "healed":
      return { en: "The network is repaired. Every node reaches every other node again.", ja: "ネットワークが直りました。すべてのノードが、またおたがいに届きます。" };
  }
}

/**
 * The side labels stick out farthest, so a narrow screen needs a wider fit. ThreeView reads the view once per
 * mount, which is enough here.
 */
const view = () => ({
  position: [0, 5.0, 6.6] as const,
  target: [0, 0.35, 0] as const,
  fit: matchMedia("(max-width: 600px)").matches ? 3.95 : 3.35,
});

export function ElectionRing() {
  const t = useT();
  const reduced = useReducedMotion() ?? false;
  const [cluster, setCluster] = useState<Cluster>(initialCluster);
  const [selected, setSelected] = useState<number>(0);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [flight, setFlight] = useState<Flight | null>(null);
  const pending = useRef<{ cluster: Cluster; outcome: Outcome } | null>(null);
  const nextId = useRef(1);
  const VIEW = useMemo(view, []);

  useEffect(() => {
    if (!flight) return;
    const id = window.setTimeout(() => {
      const p = pending.current;
      if (p) {
        setCluster(p.cluster);
        setOutcome(p.outcome);
      }
      pending.current = null;
      setFlight(null);
    }, FLIGHT_MS);
    return () => window.clearTimeout(id);
  }, [flight]);

  const busy = flight !== null;
  const act = (a: Action) => {
    if (busy) return;
    const s = step(cluster, a);
    if (reduced || s.messages.length === 0) {
      setCluster(s.cluster);
      setOutcome(s.outcome);
      return;
    }
    pending.current = { cluster: s.cluster, outcome: s.outcome };
    setFlight({ id: nextId.current++, messages: s.messages });
  };
  const reset = () => {
    pending.current = null;
    setFlight(null);
    setCluster(initialCluster());
    setOutcome(null);
    setSelected(0);
  };

  const node = cluster.nodes[selected]!;
  const leader = currentLeader(cluster);
  const stale = staleLeaders(cluster);
  const committed = Math.max(...cluster.nodes.map((n) => n.committed));
  const state: RingState = { cluster, selected, flight };
  const sel = name(selected);

  return (
    <div className="consensus-ring">
      <ThreeView
        build={buildRing}
        state={state}
        view={VIEW}
        height={380}
        label={{
          en: "Five database nodes in a ring. Each shows its epoch and a stack of log entries. The leader has a teal ring.",
          ja: "輪になった5台のデータベースノード。それぞれにエポックと、積み上がったログのエントリが表示されています。リーダーには青緑の輪がつきます。",
        }}
        onPick={(id) => id?.startsWith("node-") && setSelected(Number(id.slice(5)))}
      />
      <div className="consensus-picker" role="group" aria-label={t({ en: "Pick a node", ja: "ノードを選ぶ" })}>
        {cluster.nodes.map((n, i) => (
          <button
            key={i}
            type="button"
            className={`consensus-pick${i === selected ? " on" : ""}${isLeader(n, i) ? " leader" : ""}${n.up ? "" : " down"}`}
            aria-pressed={i === selected}
            onClick={() => setSelected(i)}
          >
            {name(i)}
          </button>
        ))}
      </div>
      <div className="controls">
        <button type="button" className="btn primary" disabled={busy || !node.up} onClick={() => act({ kind: "elect", node: selected })}>
          <T en={`Start an election on ${sel}`} ja={`${sel}で選挙を始める`} />
        </button>
        <button type="button" className="btn primary" disabled={busy || !node.up} onClick={() => act({ kind: "write", node: selected })}>
          <T en={`Write to ${sel}`} ja={`${sel}に書き込む`} />
        </button>
        <button type="button" className="btn" disabled={busy} onClick={() => act({ kind: node.up ? "crash" : "restart", node: selected })}>
          {node.up ? <T en={`Crash ${sel}`} ja={`${sel}を故障させる`} /> : <T en={`Restart ${sel}`} ja={`${sel}を再起動する`} />}
        </button>
        <button type="button" className="btn" disabled={busy} onClick={() => act({ kind: cluster.cut ? "heal" : "cut" })}>
          {cluster.cut ? <T en="Repair the network" ja="ネットワークを直す" /> : <T en="Cut the network" ja="ネットワークを切る" />}
        </button>
        <button type="button" className="btn" onClick={reset}>
          <T en="Start over" ja="最初から" />
        </button>
      </div>
      <div className="consensus-status" aria-live="polite">
        <p className="consensus-outcome">{t(describe(outcome, cluster))}</p>
        <p className="consensus-facts">
          <Steady all={[t({ en: "Leader: none", ja: "リーダー：なし" }), t({ en: "Leader: N5, epoch 99", ja: "リーダー：N5（エポック99）" })]}>
            {leader === null ? (
              <T en="Leader: none" ja="リーダー：なし" />
            ) : (
              <T
                en={`Leader: ${name(leader)}, epoch ${cluster.nodes[leader]!.term}`}
                ja={`リーダー：${name(leader)}（エポック${cluster.nodes[leader]!.term}）`}
              />
            )}
          </Steady>
          <span>
            <T en={`Committed entries: ${committed}`} ja={`コミット済みのエントリ：${committed}個`} />
          </span>
          {stale.map((i) => (
            <span key={i} className="consensus-stale">
              <T
                en={`${name(i)} still believes it leads epoch ${cluster.nodes[i]!.term}`}
                ja={`${name(i)}は、まだ自分がエポック${cluster.nodes[i]!.term}のリーダーだと思っています`}
              />
            </span>
          ))}
        </p>
      </div>
      <ul className="consensus-legend">
        <li className="leader">
          <T en="Leader" ja="リーダー" />
        </li>
        <li className="follower">
          <T en="Follower" ja="フォロワー" />
        </li>
        <li className="lost">
          <T en="Knows no leader" ja="リーダーを知らない" />
        </li>
        <li className="down">
          <T en="Crashed" ja="故障中" />
        </li>
        <li className="entry">
          <T en="Solid block: committed entry. Faded block: not committed yet. Block color: the epoch that wrote it." ja="濃いブロックはコミット済み、うすいブロックはまだコミットされていないエントリです。色は、それを書いたエポックを表します。" />
        </li>
      </ul>
    </div>
  );
}
