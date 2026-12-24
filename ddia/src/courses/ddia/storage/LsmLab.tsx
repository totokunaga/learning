import { useMemo, useRef, useState } from "react";
import { ThreeView } from "../../../components/ThreeView";
import { T, useT } from "../../../i18n";
import { mulberry32 } from "../reliability/random";
import { L0_LIMIT, MEMTABLE_LIMIT, read, startLsm, write, type Lsm, type ReadResult } from "./lsm";
import { LSM_TARGET_Y, buildLsm, type LsmView } from "./lsmScene";

const KEYS = 12;

/** What the last button press did to the tree, for the status line. Null before the first press. */
type Event = { readonly kind: "write" | "delete" | "flush" | "compact"; readonly key: number };

export function LsmLab() {
  const t = useT();
  const rng = useRef(mulberry32(11));
  const [lsm, setLsm] = useState<Lsm>(startLsm);
  const [key, setKey] = useState(7);
  const [event, setEvent] = useState<Event | null>(null);
  const [last, setLast] = useState<{ id: number; key: number; result: ReadResult } | null>(null);

  const view: LsmView = useMemo(() => ({ lsm, read: last && { id: last.id, probes: last.result.probes } }), [lsm, last]);
  const value = () => 10 + Math.floor(rng.current() * 90);
  const put = (next: Lsm, kind: "write" | "delete", k: number) => {
    const s = lsm.stats;
    setEvent({ kind: next.stats.compactions > s.compactions ? "compact" : next.stats.flushes > s.flushes ? "flush" : kind, key: k });
    setLsm(next);
    setLast(null);
  };
  const writeRandom = (n: number) => {
    let next = lsm;
    for (let i = 0; i < n; i++) next = write(next, 1 + Math.floor(rng.current() * KEYS), value());
    put(next, "write", key);
  };
  const reset = () => {
    setLsm(startLsm());
    setEvent(null);
    setLast(null);
  };
  const s = lsm.stats;
  const amp = s.userWrites ? s.diskWrites / s.userWrites : 0;

  return (
    <>
      <ThreeView
        build={buildLsm}
        state={view}
        view={{ position: [0, 4.1, 9], target: [0, LSM_TARGET_Y, 0] }}
        height={400}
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
        <button type="button" className="btn primary" onClick={() => put(write(lsm, key, value()), "write", key)}>
          {t({ en: `Write key ${key}`, ja: `キー${key}を書く` })}
        </button>
        <button type="button" className="btn" onClick={() => put(write(lsm, key, null), "delete", key)}>
          {t({ en: `Delete key ${key}`, ja: `キー${key}を削除` })}
        </button>
        <button type="button" className="btn" onClick={() => setLast({ id: (last?.id ?? 0) + 1, key, result: read(lsm, key) })}>
          {t({ en: `Read key ${key}`, ja: `キー${key}を読む` })}
        </button>
        <button type="button" className="btn" onClick={() => writeRandom(MEMTABLE_LIMIT)}>
          <T en="Write 4 random keys" ja="ランダムなキーを4つ書く" />
        </button>
        <button type="button" className="btn" onClick={reset}>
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
          <T en="Flushes" ja="書き出し（フラッシュ）" /> <b className="mono">{s.flushes}</b>
        </span>
        <span>
          <T en="Compactions" ja="コンパクション" /> <b className="mono">{s.compactions}</b>
        </span>
      </div>
      <p className="st-caption" aria-live="polite">{last ? t(readStory(last.key, last.result)) : t(writeStory(lsm, event))}</p>
      <p className="st-note">
        <T
          en="Simplified: real memtables hold megabytes, and real engines keep many levels. A read skips a table when its Bloom filter, a small summary kept in memory, says the key is not there. A real Bloom filter sometimes answers 'maybe' for a missing key. Each write also goes to a log on disk first, so it counts once before the flush."
          ja="この図は単純にしています。本物のmemtableは数メガバイトを持ち、本物のエンジンにはレベルがたくさんあります。読み取りは、メモリに置いた小さな要約であるブルームフィルタが「このキーはない」と答えた表を飛ばします。本物のブルームフィルタは、ないキーにも「あるかも」と答えることがあります。書き込みはまずディスク上のログにも書くので、書き出しの前に1回数えています。"
        />
      </p>
    </>
  );
}

function writeStory(lsm: Lsm, event: Event | null) {
  const n = lsm.memtable.length;
  const k = event?.key;
  if (!event)
    return {
      en: `This LSM-tree has already taken ${lsm.stats.userWrites} writes. They filled ${lsm.l0.length} memtables, which went to disk as level-0 tables, and ${n} versions wait in the memtable. Each cube is one version of a key. An orange cube holds a value. A red cube marked ✕ is a tombstone, the marker a delete writes.`,
      ja: `このLSMツリーには、すでに${lsm.stats.userWrites}回の書き込みがありました。いっぱいになったmemtableが${lsm.l0.length}回、レベル0の表としてディスクに書き出され、memtableには${n}個の版が残っています。立方体1つが、キーの1つの版です。オレンジの立方体は値を持ちます。✕のついた赤い立方体はトゥームストーン（墓石）で、削除が書く印です。`,
    };
  if (event.kind === "compact")
    return {
      en: `Level 0 reached ${L0_LIMIT + 1} tables, so compaction merged them with level 1 into one new level-1 table. It kept only the newest version of each key and dropped the deleted keys. Level 1 now holds ${lsm.l1?.entries.length ?? 0} keys.`,
      ja: `レベル0の表が${L0_LIMIT + 1}つになったので、コンパクションがそれらとレベル1をマージして、新しいレベル1の表を1つ作りました。キーごとにいちばん新しい版だけを残し、削除されたキーは捨てました。いまレベル1には${lsm.l1?.entries.length ?? 0}個のキーがあります。`,
    };
  if (event.kind === "flush")
    return {
      en: `The memtable reached ${MEMTABLE_LIMIT} keys, so the engine wrote it to disk as a new level-0 table, already sorted. Tables on disk are never edited. When a key is in two tables, the newer table wins.`,
      ja: `memtableのキーが${MEMTABLE_LIMIT}個になったので、エンジンはそれを、並んだままの新しいレベル0の表としてディスクに書き出しました。ディスク上の表は書きかえません。同じキーが2つの表にあるときは、新しい表のほうが優先されます。`,
    };
  if (event.kind === "delete")
    return {
      en: `Deleting key ${k} wrote a tombstone, a red cube, into the memtable. Older versions of key ${k} stay on disk until compaction drops them.`,
      ja: `キー${k}を削除すると、memtableにトゥームストーン（赤い立方体）が書かれました。キー${k}の古い版は、コンパクションで捨てられるまでディスクに残ります。`,
    };
  return {
    en: `The memtable holds ${n} of ${MEMTABLE_LIMIT} keys, sorted. At ${MEMTABLE_LIMIT} keys, the engine writes it to disk as a new level-0 table.`,
    ja: `memtableには、${MEMTABLE_LIMIT}個中${n}個のキーが順に並んでいます。${MEMTABLE_LIMIT}個になると、エンジンはそれを新しいレベル0の表としてディスクに書き出します。`,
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
    ja: `読み取りはまずmemtableを調べ、次に新しい表から古い表へ進みました。ディスクから読んだ表は${read}個です。`,
  };
  if (skipped === 0) return { en: `${answer.en} ${path.en}`, ja: `${answer.ja}${path.ja}` };
  return {
    en: `${answer.en} ${path.en} It skipped ${skipped} more, because their Bloom filters, small summaries kept in memory, said the key was not there.`,
    ja: `${answer.ja}${path.ja}ほかの${skipped}個は、メモリに置いた小さな要約であるブルームフィルタが「このキーはない」と答えたので飛ばしました。`,
  };
}
