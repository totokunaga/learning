import { useEffect, useMemo, useRef, useState } from "react";
import { ThreeView } from "../../../components/ThreeView";
import { T, useT, type Bi } from "../../../i18n";
import { LEVELS, latest, type Db, type Event, type Level, type TxId, type Value } from "./engine";
import { buildInterleave, type InterleaveState, type Who } from "./interleaveScene";
import { SCENARIOS, SCENARIO_IDS, finished, replay, survey, type Anomaly, type ScenarioId } from "./scenarios";

export const LEVEL_NAME: Record<Level, Bi> = {
  "read-uncommitted": { en: "Read uncommitted", ja: "リードアンコミッテッド" },
  "read-committed": { en: "Read committed", ja: "リードコミッテッド" },
  snapshot: { en: "Snapshot isolation", ja: "スナップショット分離" },
  "two-phase-locking": { en: "Serializable: 2PL", ja: "直列化可能：2PL" },
  ssi: { en: "Serializable: SSI", ja: "直列化可能：SSI" },
};

const LEVEL_RULE: Record<Level, Bi> = {
  "read-uncommitted": {
    en: "Reads see the newest value, even one that is not committed yet. A write still waits for another transaction's write on the same row.",
    ja: "読み取りには、まだコミットされていない値でも、いちばん新しい値が見えます。同じ行への書き込みどうしは、それでも順番を待ちます。",
  },
  "read-committed": {
    en: "Reads see only committed values. A write locks its row until the transaction ends, so a second writer waits.",
    ja: "読み取りには、コミット済みの値だけが見えます。書き込みはトランザクションが終わるまで行をロックするので、2つめの書き込みは待ちます。",
  },
  snapshot: {
    en: "Each transaction reads from a snapshot taken at its first step. A write aborts if someone committed a newer version of the row after that snapshot. This is PostgreSQL's repeatable read.",
    ja: "各トランザクションは、最初のステップの時点のスナップショットから読みます。そのあとでだれかが同じ行の新しい版をコミットしていたら、書き込みはアボートします。PostgreSQLの「リピータブルリード」がこれです。",
  },
  "two-phase-locking": {
    en: "A read takes a shared lock and a write takes an exclusive lock, and both stay until commit. Readers and writers wait for each other. If two wait for each other, the database aborts one.",
    ja: "読み取りは共有ロック、書き込みは排他ロックをとり、どちらもコミットまで持ち続けます。読む側と書く側がおたがいを待ちます。2つがたがいに待ち合ったら、データベースが片方をアボートします。",
  },
  ssi: {
    en: "Snapshot isolation plus one check at commit. If a transaction that committed in the meantime wrote a row this one read, this one aborts.",
    ja: "スナップショット分離に、コミット時のチェックを1つ足したものです。このトランザクションが読んだ行を、そのあいだにコミットした別のトランザクションが書いていたら、こちらがアボートします。",
  },
};

type Text = {
  chip: Bi;
  rule: Bi;
  names: readonly [Bi, Bi];
  rows: Readonly<Record<string, Bi>>;
  show: (v: Value) => Bi;
  steps: readonly [readonly Bi[], readonly Bi[]];
  counted: (n: number) => Bi;
};

const plain = (v: Value): Bi => ({ en: String(v), ja: String(v) });
const dollars = (v: Value): Bi => ({ en: `$${v}`, ja: `${v}ドル` });

const TEXT: Record<ScenarioId, Text> = {
  counter: {
    chip: { en: "Counter", ja: "カウンター" },
    rule: { en: "Both add 1 to 42, so the counter should end at 44.", ja: "どちらも42に1を足すので、カウンターは44になるはずです。" },
    names: [
      { en: "Client 1", ja: "クライアント1" },
      { en: "Client 2", ja: "クライアント2" },
    ],
    rows: { counter: { en: "counter", ja: "カウンター" } },
    show: plain,
    steps: [
      [
        { en: "Read the counter", ja: "カウンターを読む" },
        { en: "Write what it read, plus 1", ja: "読んだ値＋1を書く" },
        { en: "Commit", ja: "コミット" },
      ],
      [
        { en: "Read the counter", ja: "カウンターを読む" },
        { en: "Write what it read, plus 1", ja: "読んだ値＋1を書く" },
        { en: "Commit", ja: "コミット" },
      ],
    ],
    counted: (n) => plain(n),
  },
  transfer: {
    chip: { en: "Transfer", ja: "振り込み" },
    rule: {
      en: "A transfer moves $100 from account 2 to account 1 while Alice looks at both. She should always see $1,000 in total.",
      ja: "口座2から口座1へ100ドル移す振り込みの最中に、アリスが両方の口座を見ます。合計はいつも1,000ドルに見えるはずです。",
    },
    names: [
      { en: "Transfer", ja: "振り込み" },
      { en: "Alice looks", ja: "アリスが見る" },
    ],
    rows: { account1: { en: "account 1", ja: "口座1" }, account2: { en: "account 2", ja: "口座2" } },
    show: dollars,
    steps: [
      [
        { en: "Take $100 from account 2", ja: "口座2から100ドル引く" },
        { en: "Add $100 to account 1", ja: "口座1に100ドル足す" },
        { en: "Commit", ja: "コミット" },
      ],
      [
        { en: "Read account 1", ja: "口座1を読む" },
        { en: "Read account 2", ja: "口座2を読む" },
        { en: "Commit", ja: "コミット" },
      ],
    ],
    counted: (n) => plain(n),
  },
  doctors: {
    chip: { en: "Doctors on call", ja: "当直の医師" },
    rule: {
      en: "Alice and Bob are on call and both ask to leave. A doctor may leave only if 2 or more are on call, so at least 1 should stay.",
      ja: "アリスとボブが当直中で、2人とも抜けようとします。当直が2人以上いるときだけ抜けてよいので、少なくとも1人は残るはずです。",
    },
    names: [
      { en: "Alice", ja: "アリス" },
      { en: "Bob", ja: "ボブ" },
    ],
    rows: { alice: { en: "Alice", ja: "アリス" }, bob: { en: "Bob", ja: "ボブ" } },
    show: (v) => (v === 1 ? { en: "on call", ja: "当直" } : { en: "off", ja: "非番" }),
    steps: [
      [
        { en: "Count doctors on call", ja: "当直の医師を数える" },
        { en: "If 2 or more, take Alice off", ja: "2人以上ならアリスを外す" },
        { en: "Commit", ja: "コミット" },
      ],
      [
        { en: "Count doctors on call", ja: "当直の医師を数える" },
        { en: "If 2 or more, take Bob off", ja: "2人以上ならボブを外す" },
        { en: "Commit", ja: "コミット" },
      ],
    ],
    counted: (n) => ({ en: `${n} on call`, ja: `当直${n}人` }),
  },
  booking: {
    chip: { en: "Room booking", ja: "会議室の予約" },
    rule: {
      en: "Alice and Bob both try to book room 123 for noon. A booking goes in only if there is none yet, so there should be at most 1.",
      ja: "アリスとボブが、2人とも123号室を正午に予約しようとします。まだ予約がないときだけ入れられるので、予約は多くても1件のはずです。",
    },
    names: [
      { en: "Alice", ja: "アリス" },
      { en: "Bob", ja: "ボブ" },
    ],
    rows: { aliceBooking: { en: "Alice's booking", ja: "アリスの予約" }, bobBooking: { en: "Bob's booking", ja: "ボブの予約" } },
    show: () => ({ en: "booked", ja: "予約済み" }),
    steps: [
      [
        { en: "Count bookings of room 123 at noon", ja: "123号室の正午の予約を数える" },
        { en: "If none, book it for Alice", ja: "0件ならアリスで予約する" },
        { en: "Commit", ja: "コミット" },
      ],
      [
        { en: "Count bookings of room 123 at noon", ja: "123号室の正午の予約を数える" },
        { en: "If none, book it for Bob", ja: "0件ならボブで予約する" },
        { en: "Commit", ja: "コミット" },
      ],
    ],
    counted: (n) => ({ en: `${n} found`, ja: `${n}件` }),
  },
};

const ANOMALY: Record<Anomaly, Bi> = {
  "lost-update": {
    en: "Lost update. Both clients read the same value, so the second write replaced the first one's increment.",
    ja: "更新の消失（ロストアップデート）です。2つのクライアントが同じ値を読んだので、2つめの書き込みが1つめの足し算を上書きしました。",
  },
  "dirty-read": {
    en: "Dirty read. Alice saw part of the transfer before it committed.",
    ja: "ダーティリードです。アリスは、コミット前の振り込みの途中を見てしまいました。",
  },
  "read-skew": {
    en: "Read skew. Alice read one account before the transfer and the other after it. Each value was committed, but together they never existed.",
    ja: "読み取りスキューです。アリスは片方の口座を振り込みの前に、もう片方を後に読みました。どちらの値もコミット済みですが、この組み合わせは一度も存在していません。",
  },
  "write-skew": {
    en: "Write skew. Each saw 2 on call, then changed a different row. Neither write overwrote the other, yet together they broke the rule.",
    ja: "書き込みスキューです。2人とも当直が2人いるのを見てから、それぞれ別の行を変えました。どちらも相手を上書きしていないのに、合わせるとルールが破れています。",
  },
  phantom: {
    en: "Phantom. Each searched, found no booking, and added one. Each new row would have changed the other's search, but neither saw it.",
    ja: "ファントムです。2人とも検索して予約がないのを確かめ、1件ずつ追加しました。新しい行は相手の検索結果を変えるはずでしたが、どちらにも見えませんでした。",
  },
};

const WHO: Record<TxId, Bi> = { 1: { en: "T1", ja: "T1" }, 2: { en: "T2", ja: "T2" } };

function holds(db: Db, key: string) {
  const l = db.locks[key];
  if (!l) return [];
  const out: { tx: 1 | 2; mode: "S" | "X" }[] = [];
  for (const id of [1, 2] as const) {
    if (l.exclusive === id) out.push({ tx: id, mode: "X" });
    else if (l.shared.includes(id)) out.push({ tx: id, mode: "S" });
  }
  return out;
}

/** What the student sees: the engine's rows, locks and transactions, worded for the scene. */
function sceneState(id: ScenarioId, db: Db, beat: number, events: readonly Event[]): InterleaveState {
  const text = TEXT[id];
  return {
    scenario: id,
    rows: Object.entries(db.rows).map(([key, vs]) => ({
      key,
      name: text.rows[key]!,
      versions: vs.filter((v) => v.value !== null).map((v) => ({ id: v.id, text: text.show(v.value), by: v.by as Who, pending: v.commit === null })),
      locks: holds(db, key),
    })),
    txs: [
      { name: text.names[0], status: db.txs[0]!.status },
      { name: text.names[1], status: db.txs[1]!.status },
    ],
    beat,
    events,
  };
}

function useNarrate(id: ScenarioId, db: Db) {
  const t = useT();
  const snapshots = db.level === "snapshot" || db.level === "ssi";
  const text = TEXT[id];
  const who = (tx: TxId) => t(text.names[tx - 1]!);
  const row = (key: string) => t(text.rows[key]!);
  const list = (ids: readonly TxId[]) => ids.map(who).join(t({ en: " and ", ja: "と" }));
  return (e: Event): string => {
    switch (e.kind) {
      case "read": {
        const value = t(text.show(e.value));
        const newer = snapshots && !e.dirty && latest(db, e.key).id !== e.version;
        return (
          t({ en: `${who(e.tx)} reads ${row(e.key)}: ${value}.`, ja: `${who(e.tx)}が${row(e.key)}を読みます：${value}。` }) +
          (e.dirty
            ? t({ en: " That value is not committed yet.", ja: "この値はまだコミットされていません。" })
            : newer
              ? t({ en: " A newer version has committed, but it came after this transaction's snapshot.", ja: "新しい版がコミット済みですが、このトランザクションのスナップショットより後なので見えません。" })
              : "")
        );
      }
      case "count":
        return t({ en: `${who(e.tx)} counts: ${t(text.counted(e.n))}.`, ja: `${who(e.tx)}が数えます：${t(text.counted(e.n))}。` });
      case "write":
        return t({
          en: `${who(e.tx)} writes ${t(text.show(e.value))} to ${row(e.key)}. Until it commits, this is an uncommitted version.`,
          ja: `${who(e.tx)}が「${row(e.key)}」に「${t(text.show(e.value))}」を書きます。コミットするまで、これは未コミットの版です。`,
        });
      case "skip":
        return t({ en: `${who(e.tx)} found ${t(text.counted(e.n))}, so it skips the write.`, ja: `${who(e.tx)}の結果は「${t(text.counted(e.n))}」なので、書き込みをやめます。` });
      case "wait":
        return t({
          en: `${who(e.tx)} must wait: ${list(e.holders)} holds a lock on ${row(e.key)}.`,
          ja: `${who(e.tx)}は待ちます。${list(e.holders)}が${row(e.key)}のロックを持っているからです。`,
        });
      case "commit":
        return t({ en: `${who(e.tx)} commits. Its writes are now visible to everyone.`, ja: `${who(e.tx)}がコミットしました。書き込みがだれにでも見えるようになります。` });
      case "abort":
        return {
          deadlock: t({ en: `Deadlock: each transaction waits for the other. The database aborts ${who(e.tx)}.`, ja: `デッドロックです。おたがいが相手を待っています。データベースが${who(e.tx)}をアボートします。` }),
          "concurrent-update": t({
            en: `${who(e.tx)} aborts: the row changed after its snapshot, and writing now would erase that change.`,
            ja: `${who(e.tx)}はアボートします。スナップショットのあとで行が変わっていて、いま書くとその変更を消してしまうからです。`,
          }),
          "stale-read": t({
            en: `${who(e.tx)} aborts at commit: a transaction that committed meanwhile changed a row it had read.`,
            ja: `${who(e.tx)}はコミットの時点でアボートします。読んだ行を、そのあいだにコミットした別のトランザクションが変えていたからです。`,
          }),
        }[e.reason];
      case "retry":
        return t({ en: `${who(e.tx)} starts over.`, ja: `${who(e.tx)}が最初からやり直します。` });
    }
  };
}

function Verdict({ id, db }: { id: ScenarioId; db: Db }) {
  const t = useT();
  if (!finished(db)) {
    const aborted = db.txs.find((x) => x.status === "aborted");
    return (
      <p className="tx-verdict">
        {aborted
          ? t({
              en: `${t(TEXT[id].names[aborted.id - 1]!)} was aborted. Its writes are gone, so it can safely run again. Press its button to retry.`,
              ja: `${t(TEXT[id].names[aborted.id - 1]!)}はアボートされました。書き込みは消えているので、安全にやり直せます。ボタンを押してやり直しましょう。`,
            })
          : t({ en: "Run both transactions to the end to check the rule.", ja: "2つのトランザクションを最後まで進めると、ルールが守られたかがわかります。" })}
      </p>
    );
  }
  const broken = SCENARIOS[id].broken(db);
  return (
    <p className={broken ? "tx-verdict bad" : "tx-verdict good"}>
      {broken ? t(ANOMALY[broken]) : t({ en: "The rule held.", ja: "ルールは守られました。" })}
    </p>
  );
}

function Column({ id, db, who, onTurn }: { id: ScenarioId; db: Db; who: TxId; onTurn: () => void }) {
  const t = useT();
  const text = TEXT[id];
  const tx = db.txs[who - 1]!;
  const result = (i: number) => {
    const d = tx.done[i];
    if (!d) return null;
    if (d.op === "read" || d.op === "write") return t(text.show(d.value));
    if (d.op === "count") return t(text.counted(d.n));
    if (d.op === "skip") return t({ en: "skipped", ja: "やめた" });
    return "✓";
  };
  const button: Bi =
    tx.status === "aborted"
      ? { en: "Retry", ja: "やり直す" }
      : tx.status === "waiting"
        ? { en: "Waiting", ja: "待ち" }
        : tx.status === "committed"
          ? { en: "Done", ja: "完了" }
          : { en: "Next step", ja: "次へ" };
  return (
    <div className={`tx-col tx-col-${who} ${tx.status}`}>
      <div className="tx-col-head">
        <span className="tx-col-name">
          {t(WHO[who]!)}
          {t({ en: " · ", ja: "・" })}
          {t(text.names[who - 1]!)}
        </span>
        {tx.attempt > 1 && <span className="tx-col-attempt">{t({ en: `try ${tx.attempt}`, ja: `${tx.attempt}回目` })}</span>}
      </div>
      <ol className="tx-steps">
        {text.steps[who - 1]!.map((s, i) => (
          <li key={i} className={i < tx.pc ? "done" : i === tx.pc && tx.status !== "aborted" ? "next" : ""}>
            <span>{t(s)}</span>
            {result(i) && <span className="tx-step-result mono">{result(i)}</span>}
          </li>
        ))}
      </ol>
      <button type="button" className="btn primary tx-turn" disabled={tx.status === "waiting" || tx.status === "committed"} onClick={onTurn}>
        {t(button)}
      </button>
    </div>
  );
}

/**
 * The scene is a wide, flat band. `ThreeView` fits a sphere, so one camera distance either clips the band on a
 * narrow screen or leaves it small on a wide one. Pick the framing from the width and remount when it changes.
 */
const VIEWS = {
  narrow: { position: [0, 3.3, 7.4], target: [0, 0.7, 0.2], fit: 3.8 },
  wide: { position: [0, 2.7, 5.9], target: [0, 0.65, 0.2], fit: 2.1 },
} as const;

function useWide(min: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWide(el.clientWidth >= min));
    ro.observe(el);
    return () => ro.disconnect();
  }, [min]);
  return [ref, wide] as const;
}

export function Interleave() {
  const t = useT();
  const [id, setId] = useState<ScenarioId>("counter");
  const [level, setLevel] = useState<Level>("read-committed");
  const [order, setOrder] = useState<TxId[]>([]);
  const { db, last } = useMemo(() => replay(id, level, order), [id, level, order]);
  const narrate = useNarrate(id, db);
  const odds = useMemo(() => survey(id, level), [id, level]);
  const state = useMemo(() => sceneState(id, db, order.length, last), [id, db, order.length, last]);
  const [box, wide] = useWide(560);

  return (
    <>
      <div className="tx-pills" role="radiogroup" aria-label={t({ en: "Scenario", ja: "場面" })}>
        {SCENARIO_IDS.map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={s === id}
            className={s === id ? "tx-pill on" : "tx-pill"}
            onClick={() => {
              setId(s);
              setOrder([]);
            }}
          >
            {t(TEXT[s].chip)}
          </button>
        ))}
      </div>
      <div className="tx-pills" role="radiogroup" aria-label={t({ en: "Isolation level", ja: "分離レベル" })}>
        {LEVELS.map((l) => (
          <button key={l} type="button" role="radio" aria-checked={l === level} className={l === level ? "tx-pill level on" : "tx-pill level"} onClick={() => setLevel(l)}>
            {t(LEVEL_NAME[l])}
          </button>
        ))}
      </div>
      <p className="tx-rule">
        <strong>{t(TEXT[id].rule)}</strong> {t(LEVEL_RULE[level])}
      </p>
      <div ref={box}>
        <ThreeView
          key={wide ? "wide" : "narrow"}
          build={buildInterleave}
          state={state}
          view={wide ? VIEWS.wide : VIEWS.narrow}
          label={{
            en: "Two transactions on either side of a database. Each row is a stack of versions, colored by the transaction that wrote it. Rings around a row are locks.",
            ja: "データベースの両側に2つのトランザクションがあります。各行は版の積み重ねで、書いたトランザクションの色がついています。行のまわりの輪はロックです。",
          }}
          height={330}
        />
      </div>
      <p className="tx-legend">
        {t({
          en: "In the middle are the database's rows. Each row is a stack of versions, colored by the transaction that wrote it, and a faded version is not committed yet. A thin ring around a row is a shared lock, a thick ring an exclusive lock.",
          ja: "真ん中がデータベースの行です。各行は版の積み重ねで、書いたトランザクションの色がついています。うすい版は、まだコミットされていません。行のまわりの細い輪は共有ロック、太い輪は排他ロックです。",
        })}
      </p>
      <div className="tx-cols">
        {([1, 2] as const).map((who) => (
          <Column key={who} id={id} db={db} who={who} onTurn={() => setOrder((o) => [...o, who])} />
        ))}
      </div>
      <p className="tx-log" aria-live="polite">
        {last.length > 0 ? last.map(narrate).join(t({ en: " ", ja: "" })) : t({ en: "Pick which transaction runs its next step.", ja: "どちらのトランザクションを次に進めるか選びましょう。" })}
      </p>
      <Verdict id={id} db={db} />
      <div className="controls">
        <button type="button" className="btn" disabled={order.length === 0} onClick={() => setOrder((o) => o.slice(0, -1))}>
          <T en="Undo" ja="1つ戻す" />
        </button>
        <button type="button" className="btn" disabled={order.length === 0} onClick={() => setOrder([])}>
          <T en="Start over" ja="最初から" />
        </button>
        <span className="tx-odds">
          {odds.broken === 0
            ? t({ en: `At this level, none of the ${odds.orders} possible orders of the six steps breaks the rule.`, ja: `この分離レベルでは、6つのステップの並べ方${odds.orders}通りのどれでもルールは破れません。` })
            : t({ en: `At this level, ${odds.broken} of the ${odds.orders} possible orders of the six steps break the rule.`, ja: `この分離レベルでは、6つのステップの並べ方${odds.orders}通りのうち${odds.broken}通りでルールが破れます。` })}
        </span>
      </div>
    </>
  );
}
