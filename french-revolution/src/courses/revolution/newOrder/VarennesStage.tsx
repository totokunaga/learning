import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { Stage, useTicker } from "../../../components/ui";
import { loadView, loadedView, type ViewData } from "../../../geo/data";
import { projection, type Bounds, type LonLat, type XY } from "../../../geo/project";
import { NORTHEAST } from "../../../geo/views";
import { formatClock, type Minutes } from "./route";
import { BERLINE, DROUET, END, ESCORT, GOAL, MOMENTS, PLACES, START, STOPPED, berlineAt, drouetAt, escortAt, hoursLate, momentAt, trail, type MomentId, type PlaceId } from "./varennes";

const NAME: Record<PlaceId, Bi> = {
  tuileries: { en: "Paris", ja: "パリ" },
  villette: { en: "La Villette", ja: "ラ・ヴィレット" },
  bondy: { en: "Bondy", ja: "ボンディ" },
  laFerte: { en: "La Ferté-sous-Jouarre", ja: "ラ・フェルテ＝スー＝ジュアール" },
  montmirail: { en: "Montmirail", ja: "モンミライユ" },
  chaintrix: { en: "Chaintrix", ja: "シャントリクス" },
  chalons: { en: "Châlons", ja: "シャロン" },
  sommeVesle: { en: "Pont-de-Somme-Vesle", ja: "ポン＝ド＝ソム＝ヴェル" },
  sainteMenehould: { en: "Sainte-Menehould", ja: "サント＝ムヌー" },
  clermont: { en: "Clermont", ja: "クレルモン" },
  varennes: { en: "Varennes", ja: "ヴァレンヌ" },
  montmedy: { en: "Montmédy", ja: "モンメディ" },
};

const MOMENT: Record<MomentId, Bi> = {
  coach: {
    en: "The family slips out of the Tuileries one by one, the queen last, about half past midnight. Axel von Fersen, a Swedish officer and a friend of the queen, drives them across Paris in a hired coach.",
    ja: "一家はひとりずつテュイルリー宮殿を抜けだし、最後の王妃が出たのは午前0時30分ごろでした。王妃の友人でスウェーデンの軍人フェルセンが、借りた馬車で一家をパリの外へ運びます。",
  },
  berline: {
    en: "At the La Villette barrier the family climbs into a big travel coach, a berline, about 2:30 a.m. They are already about two hours behind the plan.",
    ja: "午前2時30分ごろ、ラ・ヴィレットの市門で一家は大型の旅行用馬車、ベルリン馬車に乗りかえます。この時点で、すでに予定より2時間ほど遅れていました。",
  },
  road: {
    en: "Fersen turns back at Bondy. The berline rolls east toward Châlons, taking fresh horses at each post house on the way.",
    ja: "フェルセンはボンディで引きかえします。ベルリン馬車は、途中の宿駅ごとに馬を替えながら、東のシャロンへ進みます。",
  },
  expected: {
    en: "About now, the Duke of Choiseul's hussars at Pont-de-Somme-Vesle expect the king. They have waited there since about 11 a.m. The berline is still far to the west.",
    ja: "このころ、ポン＝ド＝ソム＝ヴェルで待つショワズール公の軽騎兵は、国王の到着を待っていました。午前11時ごろから待っていましたが、ベルリン馬車はまだずっと西にいます。",
  },
  chalons: {
    en: "The berline passes Châlons a little after 4 p.m., more than three hours late.",
    ja: "ベルリン馬車は午後4時すぎにシャロンを通ります。予定より3時間以上の遅れです。",
  },
  escortGone: {
    en: "Between 5 and 6 p.m., after six hours of waiting, the hussars give up and ride away.",
    ja: "午後5時から6時のあいだに、6時間待った軽騎兵はあきらめて立ち去ります。",
  },
  noEscort: {
    en: "The berline reaches Pont-de-Somme-Vesle about 6 p.m. by one estimate, and finds nobody there.",
    ja: "ある推定では、ベルリン馬車は午後6時ごろポン＝ド＝ソム＝ヴェルに着きましたが、そこにはだれもいませんでした。",
  },
  recognized: {
    en: "At Sainte-Menehould the postmaster, Jean-Baptiste Drouet, looks into the coach while its horses are changed. In a well-known story, he matches the king's face to the portrait on an assignat. The berline leaves about 8 p.m.",
    ja: "サント＝ムヌーで馬を替えるあいだ、宿駅長のジャン＝バティスト・ドルーエが馬車の中をのぞきます。よく知られた話では、彼は国王の顔をアシニャ紙幣の肖像と見くらべて気づいたといいます。馬車は午後8時ごろに出発しました。",
  },
  chase: {
    en: "At 9 p.m. Drouet and a friend, Guillaume, ride after the berline. They cut across the Argonne forest while the berline takes the road through Clermont.",
    ja: "午後9時、ドルーエは友人のギヨームと馬で後を追います。ベルリン馬車がクレルモンを回る道を行くあいだに、2人はアルゴンヌの森を突っきりました。",
  },
  waiting: {
    en: "The berline halts at the top of Varennes. Its fresh horses wait on the far side of the town, and nobody has told the travelers where. Drouet rides past and raises the alarm.",
    ja: "ベルリン馬車はヴァレンヌの町の上手で止まります。替え馬は町の向こう側で待っていたのに、そのことを一行に伝えた者はいませんでした。ドルーエは馬車を追いこして、町に知らせます。",
  },
  stopped: {
    en: "Sauce, the town's procureur, stops the carriages at 11 p.m. Montmédy is still about 50 km away by road. Next morning the Assembly's messengers arrive, the family leaves for Paris at 7:30, and Bouillé's cavalry reaches Varennes at 9:30, too late.",
    ja: "午後11時、町の検事サースが馬車を止めました。モンメディまでは道のりでまだ約50kmあります。翌朝、議会の使者が着き、一家は午前7時30分にパリへ向けて出発しました。ブイエの騎兵がヴァレンヌに着いたのは午前9時30分で、間に合いませんでした。",
  },
};

/** The whole road, and the Argonne close up, cut from the north-east map so that both share its data. */
const ROAD: Bounds = { west: 2.1, east: 6.0, south: 48.6, north: 49.75 };
const ARGONNE: Bounds = { west: 4.45, east: 5.5, south: 48.93, north: 49.6 };
const PROJ = projection(NORTHEAST);

/** Places named on each map. The rest are drawn as dots, so that the small map stays readable. */
const ROAD_LABELS: readonly { place: PlaceId; anchor: "start" | "end" | "middle"; dx: number; dy: number }[] = [
  { place: "tuileries", anchor: "middle", dx: 0, dy: 18 },
  { place: "montmirail", anchor: "middle", dx: 0, dy: 18 },
  { place: "chalons", anchor: "middle", dx: 0, dy: 18 },
  { place: "varennes", anchor: "end", dx: -8, dy: -6 },
  { place: "montmedy", anchor: "end", dx: -9, dy: 4 },
];
const ARGONNE_LABELS: readonly { place: PlaceId; anchor: "start" | "end" | "middle"; dx: number; dy: number }[] = [
  { place: "sommeVesle", anchor: "start", dx: -4, dy: 18 },
  { place: "sainteMenehould", anchor: "end", dx: -8, dy: 4 },
  { place: "clermont", anchor: "start", dx: 8, dy: 4 },
  { place: "varennes", anchor: "end", dx: -8, dy: -4 },
  { place: "montmedy", anchor: "end", dx: -8, dy: 4 },
];

const STEP_MINUTES = 5;
const ARRIVED_AT_ESCORT = BERLINE.find((p) => p.place === ESCORT.place)!.time;
const TICK_MS = 70;

/** Scrub or play 21 June 1791 and watch the berline fall behind its plan while Drouet catches up. */
export function VarennesStage() {
  const t = useT();
  const lang = useLang();
  const [now, setNow] = useState<Minutes>(START);
  const [playing, setPlaying] = useState(false);
  useTicker(playing, TICK_MS, () =>
    setNow((m) => {
      const next = Math.min(END, m + STEP_MINUTES);
      if (next >= END) setPlaying(false);
      return next;
    }),
  );
  const moment = momentAt(now);
  const escort = escortAt(now);
  const play = () => {
    if (now >= END) setNow(START);
    setPlaying((p) => !p);
  };

  return (
    <Stage
      title={{ en: "The flight to Varennes, hour by hour", ja: "ヴァレンヌ逃亡を1時間ずつ追う" }}
      hint={{ en: "Press play or drag the clock through 21 June 1791. Watch where the berline is when the escort expected it, and how Drouet catches up.", ja: "再生するか時計を動かして、1791年6月21日をたどりましょう。護衛が待っていた時刻にベルリン馬車がどこにいたか、ドルーエがどう追いついたかを見てください。" }}
    >
      <div className="neword-clockbar">
        <button type="button" className="btn neword-play" onClick={play} aria-pressed={playing}>
          {playing ? <T en="❚❚ Pause" ja="❚❚ 一時停止" /> : now >= END ? <T en="↺ Again" ja="↺ もう一度" /> : <T en="▶ Play" ja="▶ 再生" />}
        </button>
        <div className="neword-time" aria-live="off">
          <strong>{formatClock(now, lang)}</strong>
          <span>
            <T en="21 June 1791" ja="1791年6月21日" />
          </span>
        </div>
        <input
          className="neword-scrub"
          type="range"
          min={START}
          max={END}
          step={STEP_MINUTES}
          value={now}
          aria-label={t({ en: "Time on 21 June 1791", ja: "1791年6月21日の時刻" })}
          aria-valuetext={formatClock(now, lang)}
          onChange={(e) => {
            setPlaying(false);
            setNow(Number(e.target.value));
          }}
        />
        <div className="neword-ticks" aria-hidden>
          {MOMENTS.map((m) => (
            <button
              key={m.id}
              type="button"
              tabIndex={-1}
              className={m.from <= now ? "on" : ""}
              style={{ left: `${((m.from - START) / (END - START)) * 100}%` }}
              onClick={() => {
                setPlaying(false);
                setNow(m.from);
              }}
            />
          ))}
        </div>
      </div>

      <div className="neword-flight-wrap">
        <div className="neword-flight">
          <CropMap crop={ROAD} label={{ en: "The road from Paris to Montmédy", ja: "パリからモンメディへの道" }} className="neword-road">
            {(c) => (
              <>
                <rect className="neword-zoombox" x={c.box(ARGONNE).x} y={c.box(ARGONNE).y} width={c.box(ARGONNE).w} height={c.box(ARGONNE).h} strokeWidth={1.2 * c.px} strokeDasharray={`${4 * c.px} ${3 * c.px}`} />
                <Route c={c} now={now} labels={ROAD_LABELS} />
              </>
            )}
          </CropMap>
          <div className="neword-flight-side">
            <AnimatePresence mode="wait">
              <motion.p key={moment} className="neword-moment" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                {t(MOMENT[moment])}
              </motion.p>
            </AnimatePresence>
            <dl className="neword-facts">
              <dt>
                <T en="Escort at Pont-de-Somme-Vesle" ja="ポン＝ド＝ソム＝ヴェルの護衛" />
              </dt>
              <dd className={`neword-escort ${escort}`}>
                {escort === "notYet" ? <T en="not there yet" ja="まだ来ていない" /> : escort === "waiting" ? <T en="waiting" ja="待っている" /> : <T en="gone" ja="立ち去った" />}
              </dd>
              <dt>
                <T en="Berline at Pont-de-Somme-Vesle" ja="馬車のポン＝ド＝ソム＝ヴェル到着" />
              </dt>
              <dd>{now < ARRIVED_AT_ESCORT ? <T en="not yet" ja="まだ" /> : <T en={`about ${hoursLate()} hours late`} ja={`予定より約${hoursLate()}時間遅れ`} />}</dd>
            </dl>
          </div>
          <div className="neword-inset">
            <div className="neword-inset-title">
              <T en="The Argonne, close up" ja="アルゴンヌを拡大" />
            </div>
            <CropMap crop={ARGONNE} label={{ en: "Close-up of the Argonne, from Pont-de-Somme-Vesle to Montmédy", ja: "ポン＝ド＝ソム＝ヴェルからモンメディまでのアルゴンヌの拡大図" }}>
              {(c) => <Route c={c} now={now} labels={ARGONNE_LABELS} escort={escort} />}
            </CropMap>
          </div>
        </div>
      </div>
      <p className="neword-credit">
        <T
          en="Natural Earth: today's rivers and borders. Times after Lenotre (1905), who worked from the trial depositions and the officers' own accounts. Most are approximate, and the 6 p.m. arrival at Pont-de-Somme-Vesle is worked out from the times either side. Between towns the coach moves in a straight line at an even pace; the real road bent and the coach stopped to change horses."
          ja="Natural Earth：現在の川と国境。時刻はルノートル（1905年）による。ルノートルは裁判の証言と将校たちの記録をもとにした。多くの時刻はおおよそで、ポン＝ド＝ソム＝ヴェル到着の午後6時は前後の時刻から推定したもの。町と町のあいだでは、馬車は一定の速さでまっすぐ進むように描いているが、実際の道は曲がっており、馬を替えるために止まってもいた。"
        />
      </p>
    </Stage>
  );
}

type Crop = { px: number; project: (p: LonLat) => XY; box: (b: Bounds) => { x: number; y: number; w: number; h: number } };

function boxOf(b: Bounds) {
  const [x0, y0] = PROJ.project([b.west, b.north]);
  const [x1, y1] = PROJ.project([b.east, b.south]);
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** A window onto the north-east map: the same land, rivers, and borders, through a smaller viewBox. */
function CropMap({ crop, label, className, children }: { crop: Bounds; label: Bi; className?: string; children: (c: Crop) => ReactNode }) {
  const t = useT();
  const svg = useRef<SVGSVGElement>(null);
  const [data, setData] = useState<ViewData | null>(() => loadedView("northeast"));
  const box = boxOf(crop);
  const [px, setPx] = useState(box.w / 500);
  useEffect(() => {
    let live = true;
    if (!data) loadView("northeast").then((d) => live && setData(d));
    return () => {
      live = false;
    };
  }, [data]);
  useLayoutEffect(() => {
    const el = svg.current;
    if (!el) return;
    const measure = () => el.clientWidth && setPx(box.w / el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [box.w]);
  const c: Crop = { px, project: PROJ.project, box: boxOf };
  return (
    <figure className={`geo neword-crop ${className ?? ""}`} style={{ "--geo-aspect": box.w / box.h } as CSSProperties}>
      <svg ref={svg} viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} role="img" aria-label={t(label)}>
        <rect className="geo-sea" x={box.x} y={box.y} width={box.w} height={box.h} />
        {data && (
          <g className="geo-body ready">
            <path className="geo-land" d={data.land} />
            {data.rivers.map((r) => (
              <path key={r.id} className="geo-river" d={r.d} />
            ))}
            <path className="geo-border" d={data.borders} />
            {children(c)}
          </g>
        )}
      </svg>
    </figure>
  );
}

function Route({ c, now, labels, escort }: { c: Crop; now: Minutes; labels: typeof ROAD_LABELS; escort?: ReturnType<typeof escortAt> }) {
  const t = useT();
  const { px, project } = c;
  const line = (pts: readonly LonLat[]) => pts.map((p, i) => `${i ? "L" : "M"}${project(p).join(" ")}`).join("");
  const planned = line([...BERLINE.map((p) => PLACES[p.place]), PLACES[GOAL]]);
  const { at, passed } = berlineAt(now);
  const done = new Set(passed.map((p) => p.place));
  const drouet = drouetAt(now);
  const [bx, by] = project(at);
  const stopped = now >= STOPPED;

  return (
    <g className="neword-route">
      <path className="neword-plan" d={planned} strokeWidth={2 * px} strokeDasharray={`${5 * px} ${4 * px}`} />
      <path className="neword-trail" d={line(trail(now))} strokeWidth={3 * px} />
      {drouet && <path className="neword-drouet-trail" d={line([PLACES[DROUET[0]!.place], drouet])} strokeWidth={2.4 * px} strokeDasharray={`${2 * px} ${3 * px}`} />}

      {[...BERLINE.map((p) => p.place), GOAL].map((place) => {
        const [x, y] = project(PLACES[place]);
        return <circle key={place} className={done.has(place) ? "neword-stop done" : "neword-stop"} cx={x} cy={y} r={3.2 * px} strokeWidth={1.2 * px} />;
      })}
      {(() => {
        const [x, y] = project(PLACES[GOAL]);
        return <path className="neword-goal" d={`M${x} ${y - 4 * px}V${y - 16 * px}l${9 * px} ${3 * px}l${-9 * px} ${3 * px}`} strokeWidth={1.4 * px} />;
      })()}

      {escort && escort !== "notYet" && (
        <EscortMark c={c} gone={escort === "gone"} />
      )}

      {labels.map((l) => {
        const [x, y] = project(PLACES[l.place]);
        return (
          <text key={l.place} className={done.has(l.place) ? "neword-place done" : "neword-place"} x={x + l.dx * px} y={y + l.dy * px} textAnchor={l.anchor} fontSize={11.5 * px} strokeWidth={3 * px}>
            {t(NAME[l.place])}
          </text>
        );
      })}

      {drouet && (
        <g className="neword-rider">
          <circle cx={project(drouet)[0]} cy={project(drouet)[1]} r={4.5 * px} strokeWidth={1.4 * px} />
        </g>
      )}
      <g className={stopped ? "neword-berline stopped" : "neword-berline"}>
        {!stopped && (
          <motion.circle
            className="neword-berline-ring"
            cx={bx}
            cy={by}
            strokeWidth={1.6 * px}
            initial={{ r: 5 * px, opacity: 0.8 }}
            animate={{ r: 16 * px, opacity: 0 }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeOut" }}
          />
        )}
        <circle cx={bx} cy={by} r={6 * px} strokeWidth={1.6 * px} />
        {stopped && <path d={`M${bx - 3.5 * px} ${by - 3.5 * px}l${7 * px} ${7 * px}M${bx + 3.5 * px} ${by - 3.5 * px}l${-7 * px} ${7 * px}`} strokeWidth={1.8 * px} className="neword-cross" />}
      </g>
    </g>
  );
}

/** The hussars' post: a pennant while they wait, a faded ring once they have left. */
function EscortMark({ c, gone }: { c: Crop; gone: boolean }) {
  const { px, project } = c;
  const [x, y] = project(PLACES[ESCORT.place]);
  return (
    <motion.g className={gone ? "neword-escort-mark gone" : "neword-escort-mark"} initial={false} animate={{ opacity: gone ? 0.45 : 1 }} transition={{ duration: 0.6 }}>
      <circle cx={x} cy={y} r={9 * px} strokeWidth={1.6 * px} strokeDasharray={gone ? `${2 * px} ${2 * px}` : undefined} />
      {!gone && <path d={`M${x} ${y - 9 * px}V${y - 22 * px}l${8 * px} ${3 * px}l${-8 * px} ${3 * px}`} strokeWidth={1.4 * px} />}
    </motion.g>
  );
}
