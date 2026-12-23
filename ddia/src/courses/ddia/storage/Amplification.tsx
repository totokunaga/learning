import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { runBTree, runLsm, type Measured } from "./workload";

const KEY_COUNTS = [8, 16, 40, 100, 200] as const;
type KeyCount = (typeof KEY_COUNTS)[number];
const WRITES = 2_000;

const METRICS: readonly { id: keyof Measured; name: Bi; how: Bi }[] = [
  {
    id: "writeAmp",
    name: { en: "Write amplification", ja: "書き込み増幅" },
    how: { en: "entries written to disk ÷ entries the app wrote", ja: "ディスクに書いた項目 ÷ アプリが書いた項目" },
  },
  {
    id: "checksPerRead",
    name: { en: "Places a read checks", ja: "読み取り1回で調べる場所" },
    how: { en: "memtable and tables, or pages on the path", ja: "memtableと表、または経路上のページ" },
  },
  {
    id: "spaceAmp",
    name: { en: "Space amplification", ja: "空間増幅" },
    how: { en: "space used ÷ space the live data needs", ja: "使った領域 ÷ 生きているデータに必要な領域" },
  },
];

// "B-tree" is the same word in both languages, per the glossary in I18N.md.
const ENGINES: readonly { id: "lsm" | "btree"; name: Bi | string; className: string }[] = [
  { id: "lsm", name: { en: "LSM-tree", ja: "LSMツリー" }, className: "st-bar-lsm" },
  { id: "btree", name: "B-tree", className: "st-bar-btree" },
];

/** Both engines run the same 2,000 random writes. The student changes how many distinct keys those writes touch. */
export function Amplification() {
  const t = useT();
  const [keys, setKeys] = useState<KeyCount>(16);
  const all = useMemo(
    () => new Map(KEY_COUNTS.map((k) => [k, { lsm: runLsm({ writes: WRITES, keys: k }).measured, btree: runBTree({ writes: WRITES, keys: k }).measured }])),
    [],
  );
  const now = all.get(keys)!;
  // One scale per metric across every choice, so a bar's length means the same thing as the student switches.
  const max = (id: keyof Measured) => Math.max(...[...all.values()].flatMap((m) => [m.lsm[id], m.btree[id]]));
  const lsmWins = now.lsm.writeAmp < now.btree.writeAmp;
  const lsmReadsLess = now.lsm.checksPerRead < now.btree.checksPerRead - 0.05;

  return (
    <>
      <div className="st-pills" role="radiogroup" aria-label={t({ en: "Distinct keys in the workload", ja: "書き込みが使う異なるキーの数" })}>
        <span className="st-pills-label">
          <T en="Distinct keys" ja="異なるキーの数" />
        </span>
        {KEY_COUNTS.map((k) => (
          <button key={k} type="button" role="radio" aria-checked={keys === k} className={keys === k ? "st-pill on" : "st-pill"} onClick={() => setKeys(k)}>
            {k}
          </button>
        ))}
      </div>
      <div className="st-bars">
        {METRICS.map((m) => (
          <div key={m.id} className="st-metric">
            <div className="st-metric-name">
              {t(m.name)} <span className="st-metric-how">{t(m.how)}</span>
            </div>
            {ENGINES.map((e) => {
              const v = now[e.id][m.id];
              return (
                <div key={e.id} className="st-bar-row">
                  <span className="st-bar-name">{typeof e.name === "string" ? e.name : t(e.name)}</span>
                  <svg className="st-bar-track" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
                    <rect x={0} y={0} width={100} height={10} className="st-bar-bg" />
                    <motion.rect x={0} y={0} height={10} className={e.className} initial={false} animate={{ width: (v / max(m.id)) * 100 }} transition={{ duration: 0.4 }} />
                  </svg>
                  <b className="mono st-bar-value">
                    {v.toFixed(2)}
                    {m.id === "checksPerRead" ? null : "×"}
                  </b>
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <p className="st-caption" aria-live="polite">
        {t(
          lsmWins
            ? {
                en: `With ${keys} keys, the ${WRITES.toLocaleString("en-US")} writes keep overwriting the same few keys. Compaction throws the old versions away, so the LSM-tree writes less to disk than the B-tree, which rewrites a whole page for every write.`,
                ja: `キーが${keys}個だと、${WRITES.toLocaleString("en-US")}回の書き込みは同じ少数のキーを何度も上書きします。コンパクションが古い版を捨てるので、LSMツリーがディスクに書く量は、書き込みのたびにページ全体を書きなおすB-treeより少なくなります。`,
              }
            : {
                en: `With ${keys} keys, level 1 grows large, and each compaction copies all of it again. Now the LSM-tree writes more than the B-tree. The winner depends on the workload, which is why benchmarks of the two give mixed results.`,
                ja: `キーが${keys}個だとレベル1が大きくなり、コンパクションのたびにその全部をもう一度コピーします。今度はLSMツリーのほうがB-treeより多く書きます。勝ち負けは作業の中身で決まるので、2つを比べたベンチマークの結果はまちまちになります。`,
              },
        )}
        {lsmReadsLess &&
          t({
            en: " The read bars favor the LSM-tree here only because this B-tree's pages hold 3 keys, so it grows several levels deep, while this LSM-tree has just two levels. A real B-tree page holds hundreds of keys, so a read stays 3 or 4 pages deep, and its top pages sit in memory.",
            ja: "ここで読み取りの棒がLSMツリーに有利なのは、このB-treeのページにキーが3つしか入らず何段も深くなるのに、このLSMツリーはレベルが2つしかないからです。本物のB-treeのページには数百のキーが入るので、読み取りは3〜4ページの深さですみ、上のほうのページはメモリにあります。",
          })}
      </p>
      <p className="st-note">
        <T
          en="Simplified: this LSM-tree has only two levels, so one compaction rewrites everything in level 1. Real engines split each level into many small tables and add levels about ten times larger each, so a compaction copies only a slice. Real B-trees keep their top pages in memory, so a read touches the disk less often than this count suggests."
          ja="この図は単純にしています。このLSMツリーはレベルが2つしかないので、1回のコンパクションでレベル1の全部を書きなおします。本物のエンジンは各レベルを小さな表に分け、約10倍ずつ大きいレベルを重ねるので、1回にコピーするのは一部だけです。本物のB-treeは上のほうのページをメモリに置くので、ディスクを読む回数はこの数より少なくなります。"
        />
      </p>
    </>
  );
}
