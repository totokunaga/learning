import { useMemo, useRef, useState } from "react";
import { ThreeView } from "../../../components/ThreeView";
import { T, useT } from "../../../i18n";
import { mulberry32 } from "../reliability/random";
import { MEMTABLE_LIMIT, emptyLsm, read, write, type Lsm, type ReadResult } from "./lsm";
import { buildLsm, type LsmView } from "./lsmScene";

const KEYS = 12;

export function LsmLab() {
  const t = useT();
  const rng = useRef(mulberry32(11));
  const [lsm, setLsm] = useState<Lsm>(emptyLsm);
  const [key, setKey] = useState(7);
  const [last, setLast] = useState<{ id: number; key: number; result: ReadResult } | null>(null);

  const view: LsmView = useMemo(() => ({ lsm, read: last && { id: last.id, probes: last.result.probes } }), [lsm, last]);
  const value = () => 10 + Math.floor(rng.current() * 90);
  const put = (next: Lsm) => {
    setLsm(next);
    setLast(null);
  };
  const writeRandom = (n: number) => {
    let next = lsm;
    for (let i = 0; i < n; i++) next = write(next, 1 + Math.floor(rng.current() * KEYS), value());
    put(next);
  };
  const s = lsm.stats;
  const amp = s.userWrites ? s.diskWrites / s.userWrites : 0;

  return (
    <>
      <ThreeView
        build={buildLsm}
        state={view}
        view={{ position: [0, 3.6, 9], target: [0, 2.08, 0] }}
        height={360}
        label={{
          en: "An LSM-tree. New writes fly from the app into the memtable in memory. A full memtable drops to disk as a level-0 table, and compaction merges level 0 into one level-1 table.",
          ja: "LSMツリー。新しい書き込みはアプリからメモリ上のmemtableへ飛びます。いっぱいになったmemtableはレベル0の表としてディスクに落ち、コンパクションでレベル0がレベル1の1つの表にまとまります。",
        }}
      />
      <label className="st-slider">
        <span>
          <T en="Key" ja="キー" /> <b className="mono">{key}</b>
        </span>
        <input type="range" min={1} max={KEYS} value={key} onChange={(e) => setKey(Number(e.target.value))} />
      </label>
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => put(write(lsm, key, value()))}>
          {t({ en: `Write key ${key}`, ja: `キー${key}を書く` })}
        </button>
        <button type="button" className="btn" onClick={() => put(write(lsm, key, null))}>
          {t({ en: `Delete key ${key}`, ja: `キー${key}を削除` })}
        </button>
        <button type="button" className="btn" onClick={() => setLast({ id: (last?.id ?? 0) + 1, key, result: read(lsm, key) })}>
          {t({ en: `Read key ${key}`, ja: `キー${key}を読む` })}
        </button>
        <button type="button" className="btn" onClick={() => writeRandom(MEMTABLE_LIMIT)}>
          <T en="Write 4 random keys" ja="ランダムなキーを4つ書く" />
        </button>
        <button type="button" className="btn" onClick={() => put(emptyLsm())}>
          <T en="Reset" ja="リセット" />
        </button>
      </div>
      <div className="st-readout" aria-live="polite">
        <span>
          <T en="Writes you asked for" ja="頼んだ書き込み" /> <b className="mono">{s.userWrites}</b>
        </span>
        <span>
          <T en="Entries written to disk" ja="ディスクに書いた項目" /> <b className="mono">{s.diskWrites}</b>
        </span>
        <span>
          <T en="Write amplification" ja="書き込み増幅" /> <b className="mono st-warn">{amp ? `${amp.toFixed(2)}×` : "-"}</b>
        </span>
        <span>
          <T en="Flushes" ja="書き出し" /> <b className="mono">{s.flushes}</b>
        </span>
        <span>
          <T en="Compactions" ja="コンパクション" /> <b className="mono">{s.compactions}</b>
        </span>
      </div>
      <p className="st-caption" aria-live="polite">{last ? t(readStory(last.key, last.result)) : t(writeStory(lsm))}</p>
      <p className="st-note">
        <T
          en="Simplified: real memtables hold megabytes, real engines keep many levels, and a real Bloom filter sometimes answers 'maybe' for a key that is not there. Each write also goes to a log on disk first, so it counts once before the flush."
          ja="この図は単純にしています。本物のmemtableは数メガバイトを持ち、本物のエンジンにはレベルがたくさんあり、本物のブルームフィルタはないキーにも「あるかも」と答えることがあります。書き込みはまずディスク上のログにも書くので、書き出しの前に1回数えています。"
        />
      </p>
    </>
  );
}

function writeStory(lsm: Lsm) {
  const n = lsm.memtable.length;
  if (lsm.stats.userWrites === 0)
    return {
      en: "Write a few keys. Each new version is a cube. Orange cubes hold a value, and red cubes are tombstones, the markers a delete writes.",
      ja: "キーをいくつか書いてみましょう。新しい版は1つの立方体です。オレンジの立方体は値を持ち、赤い立方体は削除が書く印（トゥームストーン）です。",
    };
  return {
    en: `The memtable holds ${n} of ${MEMTABLE_LIMIT} keys, sorted. At ${MEMTABLE_LIMIT} it is written to disk as a new level-0 table. Old tables are never edited. A newer table simply wins.`,
    ja: `memtableには${MEMTABLE_LIMIT}個中${n}個のキーが、順に並んで入っています。${MEMTABLE_LIMIT}個になると、新しいレベル0の表としてディスクに書き出します。古い表は書きかえません。新しい表のほうが優先されるだけです。`,
  };
}

function readStory(key: number, r: ReadResult) {
  const read = r.probes.filter((p) => p.where !== "memtable" && !p.skipped).length;
  const skipped = r.probes.filter((p) => p.skipped).length;
  const hit = r.probes.find((p) => p.found !== null);
  const answer =
    r.value !== null
      ? { en: `Key ${key} is ${r.value}.`, ja: `キー${key}の値は${r.value}です。` }
      : !hit
        ? { en: `Key ${key} is not stored anywhere.`, ja: `キー${key}はどこにもありません。` }
        : { en: `Key ${key} was deleted. The read found its tombstone first.`, ja: `キー${key}は削除済みです。読み取りが先にトゥームストーンを見つけました。` };
  if (hit?.where === "memtable")
    return {
      en: `${answer.en} The memtable had it, so the read touched no table on disk.`,
      ja: `${answer.ja}memtableにあったので、ディスク上の表には触れていません。`,
    };
  const path = {
    en: `The read checked the memtable, then the tables from newest to oldest. It read ${read} ${read === 1 ? "table" : "tables"} from disk.`,
    ja: `読み取りはまずmemtableを調べ、次に新しい表から古い表へ進みました。ディスクから読んだ表は${read}つです。`,
  };
  if (skipped === 0) return { en: `${answer.en} ${path.en}`, ja: `${answer.ja}${path.ja}` };
  return {
    en: `${answer.en} ${path.en} It skipped ${skipped} more, because their Bloom filters, small summaries kept in memory, said the key was not there.`,
    ja: `${answer.ja}${path.ja}ほかの${skipped}つは、メモリに置いた小さな要約であるブルームフィルタが「このキーはない」と答えたので飛ばしました。`,
  };
}
