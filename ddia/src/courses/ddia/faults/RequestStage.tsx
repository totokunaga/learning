import { useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { ThreeView } from "../../../components/ThreeView";
import { Stage, Steady, useTicker } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { EXTRA_MS, FATES, simulate, type Fate } from "./request";
import { buildRequestScene, REQUEST_TARGET, type RequestView } from "./requestScene";
import { useNarrow } from "../../../components/useNarrow";
import { useOnFirstView } from "./hooks";

const TICK_MS = 40;
/** Simulated milliseconds per real millisecond. */
const SPEED = 0.25;

const FATE_NAME: Record<Fate, Bi> = {
  ok: { en: "Nothing goes wrong", ja: "何も起きない" },
  requestLost: { en: "Request lost", ja: "リクエストが消える" },
  requestQueued: { en: "Request waits in a queue", ja: "リクエストが列で待つ" },
  crashed: { en: "B has crashed", ja: "Bが落ちている" },
  paused: { en: "B pauses", ja: "Bが一時停止する" },
  replyLost: { en: "Reply lost", ja: "返事が消える" },
  replyDelayed: { en: "Reply waits in a queue", ja: "返事が列で待つ" },
};

const TRUTH: Record<Fate, Bi> = {
  ok: { en: "Nothing went wrong. B handled the request and replied.", ja: "何も起きませんでした。Bはリクエストを処理して返事をしました。" },
  requestLost: {
    en: "The request vanished on the wire. B is fine and never saw it.",
    ja: "リクエストは線の途中で消えました。Bは元気で、リクエストを一度も見ていません。",
  },
  requestQueued: {
    en: `The request waited ${EXTRA_MS} ms in the switch's queue behind other traffic. Then B handled it.`,
    ja: `リクエストは、ほかの通信のうしろでスイッチの列に${EXTRA_MS} ms並びました。そのあとBが処理しました。`,
  },
  crashed: { en: "B had crashed. The request reached a dead machine.", ja: "Bは落ちていました。リクエストは止まったマシンに届きました。" },
  paused: {
    en: `B froze for ${EXTRA_MS} ms, for example while its garbage collector ran. Then it handled the request.`,
    ja: `Bは${EXTRA_MS} msのあいだ止まっていました。たとえばガベージコレクタが動いていたときです。そのあとリクエストを処理しました。`,
  },
  replyLost: { en: "B handled the request, but its reply vanished on the wire.", ja: "Bはリクエストを処理しましたが、返事が線の途中で消えました。" },
  replyDelayed: {
    en: `B handled the request. Its reply waited ${EXTRA_MS} ms in the switch's queue.`,
    ja: `Bはリクエストを処理しました。返事はスイッチの列に${EXTRA_MS} ms並びました。`,
  },
};

export function RequestStage() {
  const t = useT();
  const reduced = useReducedMotion();
  const narrow = useNarrow();
  const [fate, setFate] = useState<Fate>("replyLost");
  const [timeoutMs, setTimeoutMs] = useState(400);
  const [hideTruth, setHideTruth] = useState(false);
  const trace = useMemo(() => simulate(fate, timeoutMs), [fate, timeoutMs]);
  const [ms, setMs] = useState(0);
  const [running, setRunning] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useOnFirstView(box, () => (reduced ? setMs(trace.endMs) : setRunning(true)));

  useTicker(running, TICK_MS, () => {
    const next = ms + TICK_MS * SPEED;
    if (next >= trace.endMs) {
      setMs(trace.endMs);
      setRunning(false);
    } else setMs(next);
  });

  const send = (f: Fate) => {
    setFate(f);
    const end = simulate(f, timeoutMs).endMs;
    setMs(reduced ? end : 0);
    setRunning(!reduced);
  };
  const changeTimeout = (v: number) => {
    setTimeoutMs(v);
    if (!running) setMs(simulate(fate, v).endMs);
  };

  const done = ms >= trace.decidedAt;
  const finished = ms >= trace.endMs;
  const state: RequestView = { trace, ms, hideTruth };

  const aSees: Bi = !done
    ? { en: `A has waited ${Math.round(ms)} ms. Nothing yet.`, ja: `Aは${Math.round(ms)} ms待っています。まだ何も来ません。` }
    : trace.seen === "reply"
      ? { en: `A got a reply after ${trace.replyAt} ms.`, ja: `Aは${trace.replyAt} msで返事を受け取りました。` }
      : {
          en: `A heard nothing for ${timeoutMs} ms, so it gives up and decides that B is dead.`,
          ja: `Aは${timeoutMs} msのあいだ何も受け取らなかったので、あきらめて「Bは止まった」と判断します。`,
        };
  const verdict: Bi | null =
    trace.seen === "reply"
      ? null
      : fate === "crashed"
        ? { en: "This time A is right. But it could not know that.", ja: "今回はAの判断が正解です。でもAには、それを確かめる方法がありませんでした。" }
        : trace.handledAt === null
          ? { en: "A is wrong. B is alive.", ja: "Aの判断はまちがいです。Bは生きています。" }
          : {
              en: "A is wrong. B is alive and did the work, so if A sends the request again, B does it twice.",
              ja: "Aの判断はまちがいです。Bは生きていて処理も済ませたので、Aがもう一度送ると、Bは同じことを2回します。",
            };

  return (
    <Stage
      title={{ en: "A request into the dark", ja: "暗闇へのリクエスト" }}
      hint={{
        en: "Click a button such as Reply lost and watch A's countdown. Then tick Only what A sees and click every button in turn. Unless nothing goes wrong, A sees the same silence each time. Last, drag the timeout to 900 ms. The three slow cases now get their reply in time.",
        ja: "「返事が消える」などのボタンを押して、Aのカウントダウンを見ましょう。次に「Aに見えるものだけ」にチェックを入れ、ボタンを1つずつ全部押します。「何も起きない」以外は、Aに見えるのはいつも同じ沈黙です。最後に、タイムアウトを900 msまで動かしましょう。遅れた3つの場合でも、返事が間に合うようになります。",
      }}
    >
      <div ref={box}>
      <ThreeView
        build={buildRequestScene}
        state={state}
        view={{ position: [0.1, 2.9, 9], target: REQUEST_TARGET }}
        label={{
          en: "Node A sends a request across a switch to node B and counts down its timeout",
          ja: "ノードAがスイッチをこえてノードBにリクエストを送り、タイムアウトまでの時間を数えている",
        }}
        height={narrow ? 210 : 340}
      />
      </div>
      <div className="flt-chips" role="group" aria-label={t({ en: "What goes wrong", ja: "何が起きるか" })}>
        {FATES.map((f) => (
          <button key={f} type="button" className="flt-chip" aria-pressed={f === fate} onClick={() => send(f)}>
            {t(FATE_NAME[f])}
          </button>
        ))}
      </div>
      <div className="controls">
        <label className="flt-slider">
          <span>
            <T en="Timeout" ja="タイムアウト" />{" "}
            <strong className="mono">
              <Steady all={["1000 ms"]}>{timeoutMs} ms</Steady>
            </strong>
          </span>
          <input
            type="range"
            min={100}
            max={1000}
            step={50}
            value={timeoutMs}
            onChange={(e) => changeTimeout(Number(e.target.value))}
          />
        </label>
        <label className="flt-toggle">
          <input type="checkbox" checked={hideTruth} onChange={(e) => setHideTruth(e.target.checked)} />
          <T en="Only what A sees" ja="Aに見えるものだけ" />
        </label>
        <button type="button" className="btn primary" onClick={() => send(fate)}>
          <T en="Send again" ja="もう一度送る" />
        </button>
      </div>
      <div className="flt-readout" aria-live="polite">
        <p>
          <span className="flt-who">
            <T en="A sees" ja="Aに見えること" />
          </span>{" "}
          {t(aSees)}
        </p>
        <p className={finished ? "" : "flt-hidden"}>
          <span className="flt-who">
            <T en="What really happened" ja="本当に起きたこと" />
          </span>{" "}
          {t(TRUTH[fate])} {verdict && t(verdict)}
        </p>
      </div>
      <p className="flt-note">
        <T
          en="This demo simplifies. It has one switch and runs in slow motion so you can watch. Inside one data center, a real round trip takes about 0.5 ms."
          ja="簡単にしています。スイッチは1台だけで、目で追えるように時間をゆっくりにしています。本物のデータセンターの中では、往復にかかる時間は約0.5 msです。"
        />
      </p>
    </Stage>
  );
}
