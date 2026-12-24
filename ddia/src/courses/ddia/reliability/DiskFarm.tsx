import { useMemo, useState } from "react";
import { ThreeView } from "../../../components/ThreeView";
import { useTicker } from "../../../components/ui";
import { T, useT } from "../../../i18n";
import { CLUSTER_SIZES, faultsPerDay, simulateFarm, type ClusterSize, type Copies } from "./farm";
import { buildFarm, type FarmView } from "./farmScene";

const DAYS = 365;
const fmt = (n: number) => n.toLocaleString("en-US");

export function DiskFarm() {
  const t = useT();
  const [disks, setDisks] = useState<ClusterSize>(10_000);
  const [copies, setCopies] = useState<Copies>(1);
  const [mttf, setMttf] = useState(30);
  const [bugDay, setBugDay] = useState<number | null>(null);
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(false);

  const days = useMemo(
    () => simulateFarm({ disks, mttfYears: mttf, copies, days: DAYS, bugDay, seed: 42 }),
    [disks, mttf, copies, bugDay],
  );
  const today = shown > 0 ? days[shown - 1]! : null;
  const view: FarmView = useMemo(() => ({ disks, days, shown }), [disks, days, shown]);

  useTicker(playing, 70, () => {
    if (shown >= DAYS) return setPlaying(false);
    setShown(shown + 1);
  });

  const restart = (apply: () => void) => {
    apply();
    setBugDay(null);
    setShown(0);
    setPlaying(false);
  };
  const perYear = faultsPerDay(disks, mttf) * DAYS;
  const bugHit = bugDay !== null && shown >= bugDay;

  return (
    <>
      <div className="rel-row">
        <div className="rel-pills" role="radiogroup" aria-label={t({ en: "Number of disks", ja: "ディスクの数" })}>
          {CLUSTER_SIZES.map((n) => (
            <button key={n} type="button" role="radio" aria-checked={disks === n} className={disks === n ? "rel-pill on" : "rel-pill"} onClick={() => restart(() => setDisks(n))}>
              {t({ en: `${fmt(n)} disks`, ja: `${fmt(n)}台` })}
            </button>
          ))}
        </div>
        <div className="rel-pills" role="radiogroup" aria-label={t({ en: "Copies of each item", ja: "1つのデータのコピー数" })}>
          {([1, 3] as const).map((k) => (
            <button key={k} type="button" role="radio" aria-checked={copies === k} className={copies === k ? "rel-pill on" : "rel-pill"} onClick={() => restart(() => setCopies(k))}>
              {k === 1 ? t({ en: "1 copy", ja: "コピー1つ" }) : t({ en: "3 copies", ja: "コピー3つ" })}
            </button>
          ))}
        </div>
      </div>
      <ThreeView
        build={buildFarm}
        state={view}
        view={{ position: [0, 11, 5.6], fit: 7.2 }}
        height={380}
        label={{
          en: "A floor of disks seen from above. Broken disks jump up and glow orange when a copy covers them, or red when their data is lost.",
          ja: "上から見たディスクの床。壊れたディスクは跳ね上がり、コピーで助かったときはオレンジ、データが消えたときは赤に光ります。",
        }}
      />
      <div className="rel-readout" aria-live="polite">
        <span>
          <T en="Day" ja="日数" /> <b className="mono">{shown}</b> / {DAYS}
        </span>
        <span>
          <T en="Disk faults" ja="ディスクの障害" /> <b className="mono rel-warn">{fmt(today?.faults ?? 0)}</b>
        </span>
        <span>
          <T en="Items lost (failures)" ja="消えたデータ（故障）" /> <b className="mono rel-bad">{fmt(today?.lost ?? 0)}</b>
        </span>
      </div>
      <label className="rel-slider">
        <span>
          <T en="Mean time to failure (MTTF) of one disk" ja="ディスク1台の平均故障時間（MTTF）" /> <b className="mono">{t({ en: `${mttf} years`, ja: `${mttf}年` })}</b>
        </span>
        <input type="range" min={10} max={50} step={5} value={mttf} onChange={(e) => restart(() => setMttf(Number(e.target.value)))} />
      </label>
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => {
            if (shown >= DAYS) restart(() => {});
            setPlaying(shown >= DAYS || !playing);
          }}>
          {playing ? <T en="Pause" ja="一時停止" /> : shown >= DAYS ? <T en="Play the year again" ja="もう1年再生" /> : <T en="Play a year" ja="1年を再生" />}
        </button>
        <button
          type="button"
          className="btn"
          disabled={bugDay !== null}
          onClick={() => {
            // After a finished year, start a new one so the bug has days left to hit.
            const done = shown >= DAYS;
            if (done) setShown(0);
            setBugDay(done ? 30 : shown + 1);
            setPlaying(true);
          }}
        >
          <T en="Release a buggy update" ja="バグ入りの更新を出す" />
        </button>
        <button type="button" className="btn" onClick={() => restart(() => {})}>
          <T en="Reset" ja="リセット" />
        </button>
      </div>
      <p className="rel-caption">
        {t({
          en: bugHit
            ? `On day ${bugDay}, the buggy update wrote bad data over every disk at once. Every copy of each item was damaged together, so ${copies === 1 ? "one copy" : "three copies"} could not save any data. Faults that hit every machine at once are why redundancy alone is not enough.`
            : `Expected: ${fmt(Math.round(perYear))} disk faults a year, about ${faultsPerDay(disks, mttf).toFixed(2)} a day. ${copies === 1 ? "With one copy, every fault is a failure. The data on that disk is gone." : "With three copies, a fault is covered unless all three disks holding an item break before the first one is replaced."}`,
          ja: bugHit
            ? `${bugDay}日目に、バグ入りの更新が、すべてのディスクのデータを一度に壊しました。どのデータもコピーがすべて同時に壊れたので、${copies === 1 ? "コピー1つ" : "コピー3つ"}ではデータを守れませんでした。全部のマシンを同時に襲う障害には、冗長化だけでは足りません。`
            : `予想される障害は1年に${fmt(Math.round(perYear))}回、1日あたり約${faultsPerDay(disks, mttf).toFixed(2)}回です。${copies === 1 ? "コピーが1つなら、障害はすべて故障になります。そのディスクのデータは消えてしまいます。" : "コピーが3つなら、1台目を取りかえる前に、同じデータを持つ3台がすべて壊れないかぎり、障害は故障になりません。"}`,
        })}
      </p>
      <p className="rel-note">
        <T
          en="Simplified: every disk fails at random with the same rate, and a broken disk is replaced and refilled from a copy within one day."
          ja="この図は単純にしています。どのディスクも同じ割合でランダムに壊れ、壊れたディスクは1日以内に取りかえて、コピーからデータを戻すものとしています。"
        />
      </p>
    </>
  );
}
