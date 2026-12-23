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
    how: { en: "memtable and every table, even ones a Bloom filter skips, or pages on the path", ja: "memtableとすべての表（ブルームフィルタで飛ばす表も数える）、または経路上のページ" },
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
  const lsmSpaceWorse = now.lsm.spaceAmp > now.btree.spaceAmp;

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
                en: `With ${keys} keys, the write and read bars are the reverse of what you saw at 8 keys. The reason is this demo's small size. This LSM-tree has only two levels, so each compaction copies all of level 1 again. This B-tree's pages hold only 3 keys, so rewriting a page costs little, but the tree grows several levels deep and each read follows a long path. A real B-tree page holds hundreds of keys and is rewritten whole for every write, and a real read stays 3 or 4 pages deep. So a real LSM-tree often writes less than a B-tree. Compaction still costs more as the data grows, which is one reason benchmarks of the two give mixed results.`,
                ja: `キーが${keys}個だと、書き込みと読み取りの棒は、8個のときと逆になります。理由は、このデモが小さいことです。このLSMツリーはレベルが2つしかないので、コンパクションのたびにレベル1の全部をもう一度コピーします。このB-treeのページにはキーが3つしか入らないので、ページを書きなおすコストは小さいのですが、木が何段も深くなり、読み取りは長い道をたどります。本物のB-treeのページには数百のキーが入り、書き込みのたびにページ全体を書きなおします。読み取りは3〜4ページの深さですみます。だから本物のLSMツリーは、B-treeより書く量が少ないことがよくあります。それでもデータが増えるとコンパクションのコストは大きくなるので、2つを比べたベンチマークの結果はまちまちになります。`,
              },
        )}
        {lsmSpaceWorse &&
          t({
            en: ` The LSM-tree's space bar is the longer one here. With only ${keys} keys, the memtable and the level-0 tables still hold old versions of the same few keys that compaction has not reached yet. In a real engine the last level is about 10 times bigger than everything above it, so these waiting versions are a small share.`,
            ja: `ここでは、LSMツリーの空間増幅の棒のほうが長くなります。キーが${keys}個しかないので、memtableとレベル0の表には、コンパクションがまだ片づけていない同じキーの古い版が残っています。本物のエンジンでは最後のレベルがその上の全部の約10倍の大きさなので、待っている古い版はごく一部です。`,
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
