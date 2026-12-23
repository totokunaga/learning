import { useMemo, useState } from "react";
import { ThreeView } from "../../../components/ThreeView";
import { Steady, useTicker } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { NODES, WORKLOADS, WRITES, hotNodes, loads, readNodes, spans, writesFor, type Choice, type Scheme, type WorkloadId } from "./placement";
import { buildPlacementScene, type PlacementSceneState } from "./placementScene";
import { Seg } from "./Seg";
import { useNarrow } from "./useNarrow";

const LETTERS = ["A", "B", "C", "D"] as const;

const SCHEMES = [
  { id: "range", label: { en: "Key range", ja: "キーの範囲" } },
  { id: "hash", label: { en: "Hash of key", ja: "キーのハッシュ" } },
] as const satisfies readonly { id: Scheme; label: Bi }[];

const TEXT: Record<WorkloadId, { name: Bi; fix: Bi | null; read: Bi }> = {
  users: {
    name: { en: "Usernames", ja: "ユーザー名" },
    fix: null,
    read: { en: "names from m to r", ja: "mからrで始まる名前" },
  },
  sensors: {
    name: { en: "Sensor readings", ja: "センサーの測定値" },
    fix: { en: "Put the sensor name first", ja: "センサー名を先頭に付ける" },
    read: { en: "readings from 10:30:00 to 10:31:29", ja: "10:30:00から10:31:29までの測定値" },
  },
  celebrity: {
    name: { en: "Comments on a celebrity's post", ja: "有名人の投稿へのコメント" },
    fix: { en: "Put a random 2-digit number first", ja: "ランダムな2桁の数を先頭に付ける" },
    read: { en: "every comment on post 9001", ja: "投稿9001へのすべてのコメント" },
  },
};

const NO_FIX: Bi = { en: "These keys are already spread", ja: "このキーはもう散らばっています" };
const FIX_LABELS = [NO_FIX, ...Object.values(TEXT).flatMap((w) => (w.fix ? [w.fix] : []))];

const WORKLOAD_OPTIONS = (Object.keys(TEXT) as WorkloadId[]).map((id) => ({ id, label: TEXT[id].name }));

export function PlacementStage() {
  const t = useT();
  const narrow = useNarrow();
  const [choice, setChoice] = useState<Choice>({ scheme: "range", workload: "sensors", spread: false });
  const [sent, setSent] = useState(WRITES);
  const writes = useMemo(() => writesFor(choice), [choice]);
  useTicker(sent < WRITES, 160, () => setSent((s) => Math.min(WRITES, s + 1)));

  const choose = (next: Partial<Choice>) => {
    setChoice((c) => ({ ...c, ...next }));
    setSent(0);
  };

  const load = loads(writes, sent);
  const hot = hotNodes(load);
  const ranges = spans(choice);
  const read = readNodes(writes, sent);
  const visited = load.map((_, n) => writes.slice(0, sent).some((w) => w.inRead && w.node === n));
  const busiest = load.indexOf(Math.max(...load));
  const times = sent > 0 ? (load[busiest]! / (sent / NODES)).toFixed(1) : "0.0";
  const last = sent > 0 ? writes[sent - 1]! : null;
  const text = TEXT[choice.workload];
  const canSpread = WORKLOADS[choice.workload].spread !== null;
  const dated = choice.workload === "sensors" && !choice.spread;

  const state: PlacementSceneState = {
    writes,
    sent,
    hot,
    visited,
    ranges: ranges.map((r) =>
      choice.scheme === "hash" ? { en: `hash\n${r}`, ja: `ハッシュ\n${r}` } : dated ? { en: `from ${r}`, ja: `${r}〜` } : { en: r, ja: r },
    ),
  };

  return (
    <div className="part-place">
      <ThreeView
        build={buildPlacementScene}
        state={state}
        view={{ position: [0, 5.2, 7.6], target: [0, 0.5, 0.5], fit: 3.6 }}
        label={{ en: "An app sending 24 writes to four nodes", ja: "アプリが4台のノードに24件の書き込みを送るようす" }}
        height={narrow ? 320 : 420}
      />

      <div className="part-controls">
        <Seg label={{ en: "Partition by", ja: "分け方" }} options={SCHEMES} value={choice.scheme} onChange={(scheme) => choose({ scheme })} />
        <Seg
          label={{ en: "Writes", ja: "書き込み" }}
          options={WORKLOAD_OPTIONS}
          value={choice.workload}
          onChange={(workload) => choose({ workload, spread: false })}
        />
        <div className="part-actions">
          <button
            type="button"
            className={choice.spread ? "btn part-toggle on" : "btn part-toggle"}
            aria-pressed={choice.spread}
            disabled={!canSpread}
            onClick={() => choose({ spread: !choice.spread })}
          >
            <Steady all={FIX_LABELS.map((f) => t(f))}>{t(text.fix ?? NO_FIX)}</Steady>
          </button>
          <button type="button" className="btn" onClick={() => setSent(0)}>
            <T en="Send again" ja="もう一度送る" />
          </button>
        </div>
      </div>

      <ol className="part-meters" aria-label={t({ en: "Writes per node", ja: "ノードごとの書き込み数" })}>
        {load.map((n, i) => (
          <li key={i} className={hot[i] ? "part-meter hot" : "part-meter"}>
            <span className="part-meter-name">
              <T en={`Node ${LETTERS[i]}`} ja={`ノード${LETTERS[i]}`} />
            </span>
            <span className="part-meter-bar">
              <span style={{ width: `${(n / WRITES) * 100}%` }} />
            </span>
            <span className="part-meter-count">{n}</span>
          </li>
        ))}
      </ol>

      <p className="part-readout">
        {sent === 0 ? (
          <T en="Sending…" ja="送信中…" />
        ) : (
          <T
            en={
              <>
                Busiest node: {LETTERS[busiest]}, with {load[busiest]} of {sent} writes. That is <b>{times} times</b> its even
                share. The range read for {text.read.en} asks <b>{read} of 4</b> nodes.
              </>
            }
            ja={
              <>
                いちばん忙しいノードは{LETTERS[busiest]}で、{sent}件中{load[busiest]}件です。均等に分けたときの<b>{times}倍</b>
                です。{text.read.ja}を読む範囲読み取りは、<b>4台のうち{read}台</b>に問い合わせます。
              </>
            }
          />
        )}
      </p>
      <p className="part-last mono">
        {last ? (
          choice.scheme === "hash" ? (
            <T
              en={`Last write: key ${last.key}, hash ${last.hash.toLocaleString("en")}, stored on node ${LETTERS[last.node]}`}
              ja={`最後の書き込み：キー ${last.key}、ハッシュ ${last.hash.toLocaleString("en")}、ノード${LETTERS[last.node]}に保存`}
            />
          ) : (
            <T
              en={`Last write: key ${last.key}, stored on node ${LETTERS[last.node]}`}
              ja={`最後の書き込み：キー ${last.key}、ノード${LETTERS[last.node]}に保存`}
            />
          )
        ) : (
          " "
        )}
      </p>
      <div className="part-legend" aria-hidden>
        <span className="part-key write">
          <T en="A stored write" ja="保存された書き込み" />
        </span>
        <span className="part-key read">
          <T en="Wanted by the range read" ja="範囲読み取りで読むもの" />
        </span>
        <span className="part-key hot">
          <T en="Hot spot" ja="ホットスポット" />
        </span>
      </div>
      <p className="part-note">
        <T
          en="Here each node holds one partition, and the key ranges were picked to fit the data already stored. Real databases keep many partitions on each node. A sensor key is a date and a time, so 03-04 10:30:00 means March 4 at 10:30."
          ja="ここでは、ノード1台にパーティションが1つだけあります。キーの範囲は、すでに保存されているデータに合わせて決めてあります。本物のデータベースは、1台のノードにたくさんのパーティションを置きます。センサーのキーは日付と時刻で、03-04 10:30:00は3月4日の10時30分です。"
        />
      </p>
    </div>
  );
}
