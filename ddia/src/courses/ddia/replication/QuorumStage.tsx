import { useState } from "react";
import { ThreeView } from "../../../components/ThreeView";
import { T, useT, type Bi } from "../../../i18n";
import { N, canRead, canWrite, create, overlaps, read, setR, setW, toggle, write, type Quorum } from "./quorum";
import { REPLICA_NAMES, buildQuorumScene } from "./quorumScene";
import { wideFit } from "./view";

const names = (ids: readonly number[]) => ids.map((i) => REPLICA_NAMES[i]).join(", ");

function result(q: Quorum): Bi | null {
  const op = q.last;
  if (!op) return null;
  if (op.kind === "write") {
    if (!op.ok)
      return {
        en: `Only ${op.sent.length} replicas are up, fewer than w = ${q.w}. The write fails.`,
        ja: `動いているレプリカは${op.sent.length}台で、w = ${q.w}より少ないので、書き込みは失敗します。`,
      };
    return {
      en: `Write v${op.version} succeeded. Replicas ${names(op.stored)} answered first and stored it. The others are slower and still hold an older version. Now press Read.`,
      ja: `v${op.version}の書き込みは成功しました。最初に返事をしたレプリカ${names(op.stored)}が保存しました。ほかのレプリカは遅れていて、まだ古い版を持っています。次は「読み取る」を押しましょう。`,
    };
  }
  if (!op.ok)
    return {
      en: `Only ${op.sent.length} replicas are up, fewer than r = ${q.r}. The read fails.`,
      ja: `動いているレプリカは${op.sent.length}台で、r = ${q.r}より少ないので、読み取りは失敗します。`,
    };
  const repair: Bi = op.repaired.length
    ? { en: ` Read repair sent v${op.value} back to replica ${names(op.repaired)}.`, ja: `読み取り修復で、レプリカ${names(op.repaired)}にv${op.value}を書き戻しました。` }
    : { en: "", ja: "" };
  return op.fresh
    ? {
        en: `The read asked replicas ${names(op.answered)} and got v${op.value}, the latest version.${repair.en}`,
        ja: `読み取りはレプリカ${names(op.answered)}に聞いて、最新版のv${op.value}を受け取りました。${repair.ja}`,
      }
    : {
        en: `Stale read. Replicas ${names(op.answered)} answered with v${op.value}, but v${q.latest} is the latest. None of them holds v${q.latest}.`,
        ja: `古いデータを読みました。レプリカ${names(op.answered)}の答えはv${op.value}でしたが、最新版はv${q.latest}です。v${q.latest}を持つレプリカが1台も入っていませんでした。`,
      };
}

function Stepper({ name, value, onChange }: { name: string; value: number; onChange: (v: number) => void }) {
  const t = useT();
  return (
    <div className="repl-stepper">
      <button type="button" className="btn" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label={t({ en: `Lower ${name}`, ja: `${name}を減らす` })}>
        −
      </button>
      <span className="mono">
        {name} = {value}
      </span>
      <button type="button" className="btn" onClick={() => onChange(value + 1)} disabled={value >= N} aria-label={t({ en: `Raise ${name}`, ja: `${name}を増やす` })}>
        +
      </button>
    </div>
  );
}

export function QuorumStage() {
  const t = useT();
  const [q, setQ] = useState(() => create());
  const [fit] = useState(() => wideFit(3.4, 4.1));
  const ok = overlaps(q);
  const res = result(q);
  const fresh = q.last?.kind === "read" && q.last.ok ? q.last.fresh : null;

  return (
    <div className="repl-quorum">
      <ThreeView
        build={buildQuorumScene}
        state={q}
        view={{ position: [0, 7, 5], target: [0, 0.4, 0.1], fit }}
        label={{
          en: "Five replicas in a ring around a client. Each replica shows the version of the value it holds.",
          ja: "クライアントのまわりに5台のレプリカが輪になって並んでいます。各レプリカには、持っている値の版が表示されます。",
        }}
        height={360}
        onPick={(pick) => pick?.startsWith("replica-") && setQ((s) => toggle(s, Number(pick.slice(8))))}
      />
      <div className="controls">
        <Stepper name="w" value={q.w} onChange={(v) => setQ((s) => setW(s, v))} />
        <Stepper name="r" value={q.r} onChange={(v) => setQ((s) => setR(s, v))} />
        <button type="button" className="btn primary" onClick={() => setQ(write)}>
          <T en="Write a new version" ja="新しい版を書き込む" />
        </button>
        <button type="button" className="btn" onClick={() => setQ(read)}>
          <T en="Read" ja="読み取る" />
        </button>
      </div>
      <div className="repl-replicas" role="group" aria-label={t({ en: "Replicas that are up", ja: "動いているレプリカ" })}>
        {q.up.map((up, i) => (
          <button key={i} type="button" className={up ? "repl-chip" : "repl-chip down"} aria-pressed={up} onClick={() => setQ((s) => toggle(s, i))}>
            {t({ en: `Replica ${REPLICA_NAMES[i]}`, ja: `レプリカ${REPLICA_NAMES[i]}` })}
            <small>{up ? t({ en: "up", ja: "稼働" }) : t({ en: "down", ja: "停止" })}</small>
          </button>
        ))}
      </div>
      <div className="repl-meters">
        <div className={ok ? "good" : "bad"}>
          <span>
            <T en={`w + r compared with n = ${N}`} ja={`w + r と n = ${N} の比較`} />
          </span>
          <b>
            {q.w + q.r} {ok ? ">" : "≤"} {N}
          </b>
        </div>
        <div>
          <span>
            <T en="Writes still work with" ja="停止しても書き込める台数" />
          </span>
          <b>{t({ en: `up to ${N - q.w} down`, ja: `${N - q.w}台まで` })}</b>
        </div>
        <div>
          <span>
            <T en="Reads still work with" ja="停止しても読み取れる台数" />
          </span>
          <b>{t({ en: `up to ${N - q.r} down`, ja: `${N - q.r}台まで` })}</b>
        </div>
        <div className={!canWrite(q) || !canRead(q) ? "bad" : ""}>
          <span>
            <T en="Replicas up" ja="動いているレプリカ" />
          </span>
          <b>
            {q.up.filter(Boolean).length} / {N}
          </b>
        </div>
      </div>
      <p className={fresh === false ? "repl-status bad" : "repl-status"} aria-live="polite">
        {res
          ? t(res)
          : ok
            ? t({
                en: `w + r = ${q.w + q.r} is greater than n = ${N}. The ${q.w} replicas that store a write and the ${q.r} that answer a read always share at least one replica, so every read gets the latest version. Press Write a new version to start.`,
                ja: `w + r = ${q.w + q.r}で、n = ${N}より大きくなっています。書き込みを保存する${q.w}台と、読み取りに答える${q.r}台は必ず1台以上重なるので、読み取りはいつも最新版を受け取れます。「新しい版を書き込む」を押して始めましょう。`,
              })
            : t({
                en: `w + r = ${q.w + q.r} is not greater than n = ${N}. The ${q.r} replicas that answer a read may all be ones that missed the last write. Write, then read a few times, and look for a stale read.`,
                ja: `w + r = ${q.w + q.r}で、n = ${N}を超えていません。読み取りに答える${q.r}台が、どれも最新の書き込みを受け取りそこねたレプリカかもしれません。書き込んでから何度か読み取って、古いデータを読む場面を探しましょう。`,
              })}
      </p>
    </div>
  );
}
