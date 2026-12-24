import { useMemo, useState } from "react";
import { ThreeView } from "../../../components/ThreeView";
import { T, useT } from "../../../i18n";
import { KEYS, MAX_NODES, MIN_NODES, initial, placement, resize, type Cluster, type Strategy } from "./rebalance";
import { NODE_LETTERS, buildRebalanceScene, type RebalanceSceneState } from "./rebalanceScene";
import { Seg } from "./Seg";
import { useNarrow } from "../../../components/useNarrow";

const STRATEGIES = [
  { id: "modN", label: { en: "hash(key) mod N", ja: "hash(key) mod Nで決める" } },
  { id: "fixed", label: { en: "Fixed partitions", ja: "パーティション数を固定" } },
] as const satisfies readonly { id: Strategy; label: { en: string; ja: string } }[];

const EXAMPLE = KEYS[0]!;

export function RebalanceStage() {
  const t = useT();
  const narrow = useNarrow();
  const [cluster, setCluster] = useState<Cluster>(() => initial("modN"));
  const [prev, setPrev] = useState<Cluster | null>(null);

  const moved = useMemo(() => {
    const now = placement(cluster);
    const before = prev ? placement(prev) : now;
    return now.map((n, i) => n !== before[i]);
  }, [cluster, prev]);
  const movedCount = moved.filter(Boolean).length;
  const share = KEYS.length / cluster.nodes;
  const state: RebalanceSceneState = useMemo(() => ({ cluster, moved }), [cluster, moved]);

  const resizeTo = (n: number) => {
    setPrev(cluster);
    setCluster(resize(cluster, n));
  };

  return (
    <div className="part-rebal">
      <ThreeView
        build={buildRebalanceScene}
        state={state}
        view={{ position: [0, 7.6, 6.2], target: [0, 0.4, 0.2], fit: 3.9 }}
        label={{ en: "60 keys stacked on up to six nodes", ja: "最大6台のノードに積まれた60個のキー" }}
        height={narrow ? 340 : 440}
      />

      <div className="part-controls">
        <Seg
          label={{ en: "Assign keys by", ja: "キーの割り当て方" }}
          options={STRATEGIES}
          value={cluster.strategy}
          onChange={(s) => {
            setPrev(null);
            setCluster(initial(s, cluster.nodes));
          }}
        />
        <div className="part-actions">
          <button type="button" className="btn" disabled={cluster.nodes <= MIN_NODES} onClick={() => resizeTo(cluster.nodes - 1)}>
            <T en="Remove a node" ja="ノードを1台減らす" />
          </button>
          <button type="button" className="btn primary" disabled={cluster.nodes >= MAX_NODES} onClick={() => resizeTo(cluster.nodes + 1)}>
            <T en="Add a node" ja="ノードを1台増やす" />
          </button>
        </div>
      </div>

      <p className="part-readout" aria-live="polite">
        {prev ? (
          <T
            en={
              <>
                Going from {prev.nodes} to {cluster.nodes} nodes moved <b>{movedCount} of 60 keys</b> (
                {Math.round((movedCount / KEYS.length) * 100)}%). An even share is {share} keys per node.
              </>
            }
            ja={
              <>
                ノードを{prev.nodes}台から{cluster.nodes}台にしたら、<b>60個のうち{movedCount}個のキー</b>（
                {Math.round((movedCount / KEYS.length) * 100)}%）が移動しました。均等に分けると1台あたり{share}個です。
              </>
            }
          />
        ) : (
          <T
            en={`${cluster.nodes} nodes hold 60 keys. Add or remove a node to see how many keys move.`}
            ja={`${cluster.nodes}台のノードに60個のキーがあります。ノードを増やすか減らして、何個のキーが動くか見てみましょう。`}
          />
        )}
      </p>

      {cluster.strategy === "modN" ? (
        <p className="part-route mono">
          <T
            en={`Routing rule: node = hash(key) mod ${cluster.nodes}, counting nodes from A = 0. For ${EXAMPLE.name}, ${EXAMPLE.hash.toLocaleString("en")} mod ${cluster.nodes} = ${EXAMPLE.hash % cluster.nodes}, so node ${NODE_LETTERS[EXAMPLE.hash % cluster.nodes]}.`}
            ja={`ルーティングの規則：ノード = hash(key) mod ${cluster.nodes}（ノードはA = 0から数えます）。${EXAMPLE.name}なら${EXAMPLE.hash.toLocaleString("en")} mod ${cluster.nodes} = ${EXAMPLE.hash % cluster.nodes}なので、ノード${NODE_LETTERS[EXAMPLE.hash % cluster.nodes]}です。`}
          />
        </p>
      ) : (
        <div className="part-route">
          <div className="part-route-title">
            <T en="Routing table: which node holds each partition" ja="ルーティング表：どのパーティションがどのノードにあるか" />
          </div>
          <ol className="part-chips" aria-label={t({ en: "Routing table", ja: "ルーティング表" })}>
            {cluster.owner.map((n, p) => {
              const changed = prev?.strategy === "fixed" && prev.owner[p] !== n;
              return (
                <li key={p} className={changed ? "part-chip moved" : "part-chip"}>
                  <span className="mono">P{p}</span>
                  <b>{NODE_LETTERS[n]}</b>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      <div className="part-legend" aria-hidden>
        <span className="part-key write">
          <T en="A key" ja="キー" />
        </span>
        <span className="part-key moved">
          <T en="Moved in the last change" ja="さっきの変更で移動したキー" />
        </span>
        {cluster.strategy === "fixed" && (
          <span className="part-key tray">
            <T en="A partition of 5 keys" ja="キー5個のパーティション" />
          </span>
        )}
      </div>
    </div>
  );
}
