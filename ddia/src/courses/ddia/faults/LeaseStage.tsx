import { useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ThreeView } from "../../../components/ThreeView";
import { Stage, Steady, useTicker } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { eventAt, leaseAt, PAUSES, simulateLease, type Client, type LeaseEvent, type LeaseRun } from "./lease";
import { buildLeaseScene, LEASE_TARGET, type LeaseView } from "./leaseScene";
import { useNarrow } from "../../../components/useNarrow";
import { useOnFirstView } from "./hooks";

const TICK_MS = 50;
/** Simulated seconds per real second. */
const SPEED = 2.5;

const WHO: Record<Client, Bi> = { c1: { en: "Client 1", ja: "クライアント1" }, c2: { en: "Client 2", ja: "クライアント2" } };

function caption(e: LeaseEvent, run: LeaseRun): Bi {
  const who = WHO[e.who];
  switch (e.kind) {
    case "ask":
      return { en: `${who.en} asks the lock service for the lease on the file.`, ja: `${who.ja}が、ファイルのリースをロックサービスに求めます。` };
    case "wait":
      return { en: "Client 1 holds the lease, so client 2 has to wait.", ja: "リースはクライアント1が持っているので、クライアント2は待ちます。" };
    case "grant":
      return e.who === "c1"
        ? { en: `The lock service gives client 1 a 10 s lease with token ${e.token}.`, ja: `ロックサービスが、クライアント1に10秒のリースとトークン${e.token}を渡します。` }
        : {
            en: `Client 1's lease runs out, so the lock service gives the lease to client 2 with token ${e.token}.`,
            ja: `クライアント1のリースが切れたので、ロックサービスはクライアント2にリースとトークン${e.token}を渡します。`,
          };
    case "check":
      return {
        en: `Client 1 checks its lease. It has ${e.left.toFixed(1)} s left, plenty of time to write.`,
        ja: `クライアント1がリースを確かめます。残りは${e.left.toFixed(1)}秒。書き込むには十分な時間です。`,
      };
    case "pause":
      return {
        en: "Client 1 freezes in a garbage collection pause. It cannot notice that it is frozen.",
        ja: "クライアント1がガベージコレクションで止まります。止まっていることに、自分では気づけません。",
      };
    case "expire":
      return { en: "Client 1's lease runs out.", ja: "クライアント1のリースが切れます。" };
    case "wake":
      return {
        en: "Client 1 wakes up. It still believes it holds the lease.",
        ja: "クライアント1が動きだします。自分がまだリースを持っていると思いこんでいます。",
      };
    case "send":
      return { en: `${who.en} sends its write with token ${e.token}.`, ja: `${who.ja}が、トークン${e.token}をつけて書き込みを送ります。` };
    case "accept":
      return run.corrupted && e.who === "c1" && run.writes[0]!.by === "c2"
        ? {
            en: "The storage takes client 1's stale write on top of client 2's. Both clients wrote as if they held the lock, and the file is corrupted.",
            ja: "ストレージは、クライアント1の古い書き込みを、クライアント2の書き込みの上に受けつけてしまいます。2つのクライアントがどちらもロックを持っているつもりで書いたので、ファイルが壊れました。",
          }
        : { en: `The storage accepts the write with token ${e.token}.`, ja: `ストレージは、トークン${e.token}の書き込みを受けつけます。` };
    case "reject":
      return {
        en: `The storage has already seen token ${e.newest}, so it rejects token ${e.token}. Client 1 learns that it lost the lease.`,
        ja: `ストレージはすでにトークン${e.newest}を見ているので、トークン${e.token}を拒否します。クライアント1は、リースを失っていたことを知ります。`,
      };
  }
}

export function LeaseStage() {
  const t = useT();
  const reduced = useReducedMotion();
  const narrow = useNarrow();
  const [pauseS, setPauseS] = useState<number>(15);
  const [fencing, setFencing] = useState(false);
  const run = useMemo(() => simulateLease(pauseS, fencing), [pauseS, fencing]);
  const [now, setNow] = useState(0);
  const [running, setRunning] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useOnFirstView(box, () => (reduced ? setNow(run.endS) : setRunning(true)));

  useTicker(running, TICK_MS, () => {
    const next = now + (TICK_MS / 1000) * SPEED;
    if (next >= run.endS) {
      setNow(run.endS);
      setRunning(false);
    } else setNow(next);
  });

  const replay = (p = pauseS, f = fencing) => {
    setPauseS(p);
    setFencing(f);
    const end = simulateLease(p, f).endS;
    setNow(reduced ? end : 0);
    setRunning(!reduced);
  };

  const lease = leaseAt(run, now);
  const state: LeaseView = { run, t: now };
  const pauseIndex = PAUSES.indexOf(pauseS as (typeof PAUSES)[number]);

  return (
    <Stage
      title={{ en: "A lease, a long pause and a fencing token", ja: "リースと長い一時停止とフェンシングトークン" }}
      hint={{
        en: "The demo plays once with a 15 s pause and no fencing. Watch client 1's late write corrupt the file. Then tick Storage checks fencing tokens and watch the storage reject token 33. Last, untick it and slide the pause shorter. What is the longest pause that is still safe without fencing?",
        ja: "デモは最初に、15秒の一時停止とフェンシングなしで1回再生されます。クライアント1の遅れた書き込みが、ファイルを壊すのを見ましょう。次に「ストレージがフェンシングトークンを確かめる」にチェックを入れて、ストレージがトークン33を拒否するのを見ます。最後にチェックを外し、一時停止を短くしていきましょう。フェンシングなしでも安全な、いちばん長い一時停止はどれでしょう？",
      }}
    >
      <div ref={box}>
        <ThreeView
          build={buildLeaseScene}
          state={state}
          view={{ position: [0, 3.4, 10], target: LEASE_TARGET }}
          label={{
            en: "Two clients get leases from a lock service and write to a storage drum, which can check fencing tokens",
            ja: "2つのクライアントがロックサービスからリースを受け取り、ストレージに書き込む。ストレージはフェンシングトークンを確かめられる",
          }}
          height={narrow ? 240 : 360}
        />
      </div>
      <div className="controls">
        <label className="flt-slider">
          <span>
            <T en="Client 1's pause" ja="クライアント1の一時停止" />{" "}
            <strong className="mono">
              <Steady all={["15 s", "15秒"]}>{t({ en: `${pauseS} s`, ja: `${pauseS}秒` })}</Steady>
            </strong>
          </span>
          <input
            type="range"
            min={0}
            max={PAUSES.length - 1}
            step={1}
            value={pauseIndex}
            onChange={(e) => replay(PAUSES[Number(e.target.value)]!)}
          />
        </label>
        <label className="flt-toggle">
          <input type="checkbox" checked={fencing} onChange={(e) => replay(pauseS, e.target.checked)} />
          <T en="Storage checks fencing tokens" ja="ストレージがフェンシングトークンを確かめる" />
        </label>
        <button type="button" className="btn primary" onClick={() => (running ? setRunning(false) : now >= run.endS ? replay() : setRunning(true))}>
          {running ? <T en="Stop" ja="止める" /> : now >= run.endS ? <T en="Replay" ja="もう一度" /> : <T en="Play" ja="再生" />}
        </button>
      </div>
      <label className="flt-scrub">
        <span className="mono">
          <Steady all={["t = 24.5 s"]}>t = {now.toFixed(1)} s</Steady>
        </span>
        <input
          type="range"
          min={0}
          max={run.endS}
          step={0.1}
          value={now}
          aria-label={t({ en: "Time", ja: "時刻" })}
          onChange={(e) => {
            setRunning(false);
            setNow(Number(e.target.value));
          }}
        />
      </label>
      <div className="flt-readout" aria-live="polite">
        <p>{t(caption(eventAt(run, now), run))}</p>
        <p className="flt-muted">
          <span className="flt-who">
            <T en="Lock service" ja="ロックサービス" />
          </span>{" "}
          {lease
            ? t({
                en: `lease held by ${WHO[lease.holder].en.toLowerCase()}, token ${lease.token}, ${(lease.to - now).toFixed(1)} s left`,
                ja: `リースは${WHO[lease.holder].ja}、トークン${lease.token}、残り${(lease.to - now).toFixed(1)}秒`,
              })
            : t({ en: "no lease handed out", ja: "リースはだれにも渡していない" })}
        </p>
      </div>
      <p className="flt-note">
        <T
          en="This demo simplifies. Every message takes 1 s, and client 2 asks for the lease once and then waits in line."
          ja="簡単にしています。メッセージはどれも1秒で届き、クライアント2は一度リースを求めたら、順番を待ちます。"
        />
      </p>
    </Stage>
  );
}
