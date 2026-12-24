import { useMemo, useState } from "react";
import { ThreeView } from "../../../components/ThreeView";
import { Stage } from "../../../components/ui";
import { T, useT, type Bi } from "../../../i18n";
import { buildBins } from "./binsScene";
import { useNarrow } from "../../../components/useNarrow";
import { EVENTS, MAX_WAIT, busiest, clockLabel, droppedCount, tumble, type Clock } from "./windows";

const VIEW = { position: [0, 5.4, 10], target: [0, 1.35, 1] } as const;

const CLOCKS: readonly { id: Clock; label: Bi }[] = [
  { id: "processing", label: { en: "By processing time", ja: "処理時刻で数える" } },
  { id: "event", label: { en: "By event time", ja: "イベント時刻で数える" } },
];

export function TwoClocks() {
  const t = useT();
  const [clock, setClock] = useState<Clock>("processing");
  const [wait, setWait] = useState(0);
  const windows = useMemo(() => tumble(EVENTS, clock, wait), [clock, wait]);
  const top = busiest(windows);
  const dropped = droppedCount(windows);
  const delay = clock === "event" ? wait : 0;
  const narrow = useNarrow();

  return (
    <Stage
      title={{ en: "Events per minute, by two clocks", ja: "1分ごとのイベント数を、2つの時計で数える" }}
      hint={{
        en: "By processing time, the 10:07 bin is the tallest, because the phone sent all the events from its time offline at once. Press By event time and watch the spike go away and the late events get dropped. Then drag the wait slider until nothing is dropped, and see how late each count becomes.",
        ja: "処理時刻で数えると、10:07の箱がいちばん高くなります。スマホが、オフラインのあいだのイベントをまとめて送ったからです。「イベント時刻で数える」を押すと、山が消え、遅れたイベントが捨てられます。次に、捨てられるイベントがなくなるまで待ち時間のスライダーを動かし、それぞれの数が出るのがどれだけ遅くなるかを確かめましょう。",
      }}
    >
      <ThreeView
        build={buildBins}
        state={{ windows, narrow }}
        view={VIEW}
        orbit={false}
        height={narrow ? 230 : 360}
        label={{
          en: "Ten bins, one per minute from 10:00 to 10:09, each holding a stack of bricks, one brick per event counted in that minute. A row in front holds events dropped for arriving too late.",
          ja: "10:00から10:09まで、1分ごとに1つ、計10個の箱があります。箱には、その1分に数えたイベント1件につき1個のブロックが積まれます。手前の列には、遅れて着いたので捨てられたイベントが並びます。",
        }}
      />
      <ul className="streams-legend">
        <li>
          <span className="streams-swatch web" aria-hidden />
          <T en="Web app event" ja="Webアプリのイベント" />
        </li>
        <li>
          <span className="streams-swatch phone" aria-hidden />
          <T en="Phone app event" ja="スマホアプリのイベント" />
        </li>
        <li>
          <span className="streams-swatch late" aria-hidden />
          <T en="Dropped" ja="捨てられた" />
        </li>
        <li>
          <span className="streams-swatch offline" aria-hidden />
          <T en="Phone offline, 10:02:00 to 10:07:20" ja="スマホがオフライン、10:02:00〜10:07:20" />
        </li>
      </ul>

      <div className="controls">
        <div className="streams-seg" role="radiogroup" aria-label={t({ en: "Which clock to count by", ja: "どちらの時計で数えるか" })}>
          {CLOCKS.map((c) => (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={clock === c.id}
              className={clock === c.id ? "streams-seg-option on" : "streams-seg-option"}
              onClick={() => setClock(c.id)}
            >
              {t(c.label)}
            </button>
          ))}
        </div>
        <label className={clock === "event" ? "streams-slider" : "streams-slider off"}>
          <span>
            <T en="Wait for late events" ja="遅いイベントを待つ時間" />
          </span>
          <input type="range" min={0} max={MAX_WAIT} step={1} value={wait} disabled={clock !== "event"} onChange={(e) => setWait(Number(e.target.value))} />
          <span className="streams-slider-value">
            <T en={`${wait} min`} ja={`${wait}分`} />
          </span>
        </label>
      </div>

      <dl className="streams-stats">
        <div>
          <dt>
            <T en="Busiest minute" ja="いちばん多い1分" />
          </dt>
          <dd>
            <T en={`${clockLabel(top.minute)}, ${top.counted.length} events`} ja={`${clockLabel(top.minute)}、${top.counted.length}件`} />
          </dd>
        </div>
        <div>
          <dt>
            <T en="Dropped as too late" ja="遅すぎて捨てた" />
          </dt>
          <dd className={dropped > 0 ? "streams-hot" : undefined}>
            <T en={`${dropped} events`} ja={`${dropped}件`} />
          </dd>
        </div>
        <div>
          <dt>
            <T en="Each count is ready" ja="それぞれの数が出るのは" />
          </dt>
          <dd>
            {delay === 0 ? (
              <T en="as its minute ends" ja="その1分が終わったとき" />
            ) : (
              <T en={`${delay} min after its minute ends`} ja={`その1分が終わってから${delay}分後`} />
            )}
          </dd>
        </div>
      </dl>
      <p className="streams-note">
        <T
          en="Real phones can stay offline for hours or days. This demo shrinks the gap to 5 minutes and 20 seconds."
          ja="本物のスマートフォンは、何時間も何日もオフラインのままのことがあります。このデモでは、その時間を5分20秒に縮めています。"
        />
      </p>
    </Stage>
  );
}
