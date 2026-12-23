import { useReducer, useState, type CSSProperties } from "react";
import { ThreeView } from "../../../components/ThreeView";
import { Stage, useTicker } from "../../../components/ui";
import { useT, type Bi } from "../../../i18n";
import {
  CONSUMERS,
  READ_PERIOD,
  TICK_MS,
  busy,
  initial,
  lag,
  step,
  type Consumer,
  type Item,
  type Mode,
  type Status,
  type World,
} from "./dataflow";
import { DATAFLOW_RATIO, DATAFLOW_VIEW, STORE_NAME, buildDataflow, type DataflowState } from "./dataflowScene";
import { useSceneBox, type Layout } from "./sceneBox";

export const ITEM_NAME: Readonly<Record<Item, Bi>> = {
  0: { en: "mug", ja: "マグカップ" },
  1: { en: "lamp", ja: "ランプ" },
  2: { en: "desk", ja: "机" },
};
export const STATUS_NAME: Readonly<Record<Status, Bi>> = {
  0: { en: "in stock", ja: "在庫あり" },
  1: { en: "low", ja: "残りわずか" },
  2: { en: "sold out", ja: "売り切れ" },
};
const STATUS_VAR: Readonly<Record<Status, string>> = { 0: "var(--good)", 1: "var(--warn)", 2: "var(--bad)" };
const TINT: Readonly<Record<Consumer, string>> = { cache: "var(--accent)", search: "var(--accent-2)", analytics: "var(--electron)" };

const ROLE: Readonly<Record<Consumer, Bi>> = {
  cache: { en: "a copy of each product's status, for fast pages", ja: "商品ごとの状態のコピー。ページをすばやく出すため" },
  search: { en: "answers \"what is in stock?\". Lit tiles are search hits, grey ones are not", ja: "「在庫があるのはどれ？」に答える。光っているタイルが検索に当たった商品で、灰色は当たらなかった商品" },
  analytics: { en: "counts products per status", ja: "状態ごとに商品の数を数える" },
};

const MODES: readonly { mode: Mode; label: Bi }[] = [
  { mode: "log", label: { en: "One change log", ja: "1本の変更ログ" } },
  { mode: "dual", label: { en: "Dual writes", ja: "二重書き込み" } },
];

const BUILD: Readonly<Record<Layout, ReturnType<typeof buildDataflow>>> = { wide: buildDataflow("wide"), tall: buildDataflow("tall") };

const perSecond = (c: Consumer) => 1000 / (READ_PERIOD[c] * TICK_MS);

function storeStatus(w: World, c: Consumer): Bi {
  const s = w.stores[c];
  if (w.mode === "dual") return { en: "no log, takes writes straight from the clients", ja: "ログなし。クライアントから直接書き込まれる" };
  if (s.paused) return { en: "empty", ja: "空っぽ" };
  const behind = lag(w, c);
  if (s.rebuilding) return { en: `rebuilding: ${s.offset} of ${w.log.length} entries`, ja: `作り直し中：${w.log.length}件中${s.offset}件` };
  if (behind > 0) return { en: `${behind} behind`, ja: `${behind}件遅れ` };
  return { en: "caught up", ja: "追いついている" };
}

export default function DataflowStage() {
  const t = useT();
  const [world, dispatch] = useReducer(step, "log", initial);
  const [selected, setSelected] = useState<Consumer>("cache");
  useTicker(busy(world), TICK_MS, () => dispatch({ type: "tick" }));
  const box = useSceneBox(DATAFLOW_RATIO);

  const state: DataflowState = { world, selected };
  const log = world.mode === "log";
  const size = world.log.length;
  const seconds = size / perSecond(selected);

  return (
    <Stage
      title={{ en: "One log, many derived systems", ja: "1本のログと、たくさんの派生システム" }}
      hint={{
        en: "Press Client A writes a few times and watch each reader's marker move along the log. Then corrupt the cache, press Audit all to find the damage, and rebuild the cache from the log. Last, switch to Dual writes, press Race, then Audit all. Some stores now disagree with the database, and there is no log to rebuild them from.",
        ja: "「クライアントAが書く」を何回か押して、それぞれの読み手の印がログの上を進むようすを見ましょう。次にキャッシュを壊し、「すべて監査する」でそれを見つけ、ログから作り直します。最後に「二重書き込み」に切り替えて「競争」を押し、また「すべて監査する」を押します。データベースと食いちがうストアができますが、作り直すためのログがありません。",
      }}
    >
      <div className="future-seg" role="group" aria-label={t({ en: "How the systems stay in sync", ja: "システムを同期させる方法" })}>
        {MODES.map((m) => (
          <button
            key={m.mode}
            type="button"
            className={world.mode === m.mode ? "future-seg-option on" : "future-seg-option"}
            aria-pressed={world.mode === m.mode}
            onClick={() => world.mode !== m.mode && dispatch({ type: "reset", mode: m.mode })}
          >
            {t(m.label)}
          </button>
        ))}
      </div>

      <div ref={box.ref}>
        <ThreeView
          key={box.layout}
          build={BUILD[box.layout]}
          state={state}
          view={DATAFLOW_VIEW[box.layout]}
          height={box.height}
          label={{
            en: "3D view: two clients send writes to a database. From there the writes go to a cache, a search index and an analytics store, as small cubes.",
            ja: "3Dの図。2つのクライアントがデータベースに書き込みます。書き込みは小さな立方体になって、そこからキャッシュ、検索インデックス、分析ストアへ流れます。",
          }}
          onPick={(id) => id && setSelected(id as Consumer)}
        />
      </div>

      <div className="future-legend" aria-hidden>
        {([0, 1, 2] as const).map((s) => (
          <span key={s} className="future-legend-item">
            <span className="future-swatch" style={{ background: STATUS_VAR[s] }} />
            {t(STATUS_NAME[s])}
          </span>
        ))}
        <span className="future-legend-item">
          {t({ en: "Tiles, back to front: mug, lamp, desk", ja: "タイルは奥から順に、マグカップ、ランプ、机" })}
        </span>
      </div>

      <div className="controls">
        <button type="button" className="btn" onClick={() => dispatch({ type: "write", client: 0 })}>
          {t({ en: "Client A writes", ja: "クライアントAが書く" })}
        </button>
        <button type="button" className="btn" onClick={() => dispatch({ type: "write", client: 1 })}>
          {t({ en: "Client B writes", ja: "クライアントBが書く" })}
        </button>
        <button type="button" className="btn primary" onClick={() => dispatch({ type: "race" })}>
          {t({ en: "Race: both change the lamp at once", ja: "競争：2人が同時にランプを変える" })}
        </button>
      </div>
      <p className="future-readout" aria-live="polite">
        {world.recent.length === 0
          ? t({ en: "No writes yet. The log starts with one entry per product.", ja: "まだ書き込みはありません。ログには、はじめから商品ごとに1件ずつ入っています。" })
          : world.recent
              .map((w) =>
                t({
                  en: `Client ${"AB"[w.client]} set the ${ITEM_NAME[w.item].en} to ${STATUS_NAME[w.status].en}.`,
                  ja: `クライアント${"AB"[w.client]}が${ITEM_NAME[w.item].ja}を「${STATUS_NAME[w.status].ja}」にしました。`,
                }),
              )
              .join(" ")}
      </p>

      <div className="future-stores" role="group" aria-label={t({ en: "Derived systems", ja: "派生システム" })}>
        {CONSUMERS.map((c) => (
          <button
            key={c}
            type="button"
            className={selected === c ? "future-store on" : "future-store"}
            style={{ "--future-tint": TINT[c] } as CSSProperties}
            aria-pressed={selected === c}
            onClick={() => setSelected(c)}
          >
            <span className="future-store-name">
              <span className="future-swatch" aria-hidden />
              {t(STORE_NAME[c])}
            </span>
            <span className="future-store-role">{t(ROLE[c])}</span>
            <span className="future-store-status">{t(storeStatus(world, c))}</span>
            {world.audit && (
              <span className={world.audit[c] === 0 ? "future-store-audit good" : "future-store-audit bad"}>
                {world.audit[c] === 0
                  ? t({ en: "Audit: correct", ja: "監査：正しい" })
                  : t({ en: `Audit: ${world.audit[c]} wrong`, ja: `監査：${world.audit[c]}件ちがう` })}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="controls">
        <button type="button" className="btn" onClick={() => dispatch({ type: "corrupt", store: selected })}>
          {t({ en: `Corrupt the ${STORE_NAME[selected].en.toLowerCase()}`, ja: `${STORE_NAME[selected].ja}を壊す` })}
        </button>
        <button type="button" className="btn" onClick={() => dispatch({ type: "wipe", store: selected })}>
          {t({ en: "Wipe it", ja: "中身を消す" })}
        </button>
        <button type="button" className="btn" disabled={!log} onClick={() => dispatch({ type: "rebuild", store: selected })}>
          {t({ en: "Rebuild from the log", ja: "ログから作り直す" })}
        </button>
        <button type="button" className="btn" onClick={() => dispatch({ type: "audit" })}>
          {t({ en: "Audit all", ja: "すべて監査する" })}
        </button>
      </div>
      <p className="future-readout">
        {log
          ? t({
              en: `The ${STORE_NAME[selected].en.toLowerCase()} reads ${perSecond(selected).toFixed(1)} entries per second. Rebuilding it means replaying all ${size} entries: ${size} ÷ ${perSecond(selected).toFixed(1)} per second ≈ ${seconds.toFixed(2)} s.`,
              ja: `${STORE_NAME[selected].ja}は1秒に${perSecond(selected).toFixed(1)}件読みます。作り直すには${size}件すべてを読み直すので、${size} ÷ 毎秒${perSecond(selected).toFixed(1)}件 ≈ ${seconds.toFixed(2)}秒かかります。`,
            })
          : t({
              en: "With dual writes there is no log, so nothing can be replayed. Each system holds whatever arrived last.",
              ja: "二重書き込みにはログがないので、読み直せるものがありません。それぞれのシステムには、最後に届いたものが残ります。",
            })}
      </p>
      <p className="future-note">
        {t({
          en: "This demo slows everything down so you can watch it. A real log delivers an entry in milliseconds, and a cache can read hundreds of thousands of entries per second.",
          ja: "このデモは、目で追えるようにすべてをゆっくり動かしています。本物のログは1件をミリ秒単位で届け、キャッシュは1秒に何十万件も読めます。",
        })}
      </p>
    </Stage>
  );
}
