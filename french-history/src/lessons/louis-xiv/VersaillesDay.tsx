import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { clock, DAY, DAY_END, DAY_START, dotsAt, GROUPS, momentAt, RING_RADIUS, type GroupId, type MomentId, type RoomId } from "./versailles";

const MOMENT: Record<MomentId, { title: Bi; body: Bi }> = {
  "petit-lever": {
    title: { en: "The petit lever", ja: "小起床の儀（プティ・ルヴェ）" },
    body: {
      en: "The first valet, who slept in the king's room, wakes him with the words \"Sire, it is time.\" Only a few servants, the king's doctor, and his surgeon are there.",
      ja: "王の寝室で眠っていた筆頭侍従が「陛下、お時間です」と声をかけて王を起こします。そこにいるのは数人の召使いと、王の医師と外科医だけです。",
    },
  },
  entrees: {
    title: { en: "The first entries", ja: "最初の入室" },
    body: {
      en: "The royal family and the princes of the blood come in, then great officers of the court, such as the Grand Chamberlain. Being let in this early is a rare privilege.",
      ja: "王家の人々と、王の血を引く親王たちが入り、続いて侍従長のような宮廷の大官が入ります。こんなに早く部屋に入れるのは、ごく限られた人の特権でした。",
    },
  },
  "grand-lever": {
    title: { en: "The grand lever", ja: "大起床の儀（グラン・ルヴェ）" },
    body: {
      en: "While the king dresses, more people come in, a few at a time, in order of rank. A great noble hands him his shirt. Ministers and marshals of France enter, then the courtiers allowed to watch.",
      ja: "王が着替える間に、身分の順に少しずつ人が入ってきます。王にシャツを手渡すのは大貴族の役目です。大臣や元帥が入り、最後に見物を許された廷臣たちが入ります。",
    },
  },
  mass: {
    title: { en: "Mass", ja: "ミサ" },
    body: {
      en: "The court follows the king to mass in the chapel. On the way, people try to catch his eye, speak a word to him, or hand him a request.",
      ja: "廷臣たちは王について礼拝堂のミサへ向かいます。その途中で、人々は王の目にとまろうとしたり、ひと言話しかけたり、願いごとを書いた紙を渡そうとしたりしました。",
    },
  },
  council: {
    title: { en: "The council", ja: "閣議" },
    body: {
      en: "Louis meets his ministers behind closed doors. The great nobles, and even his brother, are kept out. His ministers, such as Colbert, came from families that owed their rise to the king.",
      ja: "ルイは扉を閉めて大臣たちと会議をします。大貴族も、王の弟さえも入れません。コルベールのような大臣たちは、王のおかげで出世した家の出身でした。",
    },
  },
  dinner: {
    title: { en: "Dinner in private", ja: "小正餐（プティ・クヴェール）" },
    body: {
      en: "The king eats alone at a small table in his room while courtiers stand and watch. Only his brother is ever allowed to sit.",
      ja: "王は自分の部屋の小さなテーブルで1人で食事をし、廷臣たちは立ったままそれを見ています。座ることを許されたのは王の弟だけでした。",
    },
  },
  outdoors: {
    title: { en: "Hunting or a walk", ja: "狩りか散歩" },
    body: {
      en: "The king hunts in the forest or walks in the gardens, sometimes with the gardener André Le Nôtre or the architect Jules Hardouin-Mansart. Courtiers hope to be invited along.",
      ja: "王は森で狩りをするか、庭園を散歩します。庭師アンドレ・ル・ノートルや建築家ジュール・アルドゥアン＝マンサールが一緒のこともありました。廷臣たちは、お供に呼ばれることを願いました。",
    },
  },
  apartment: {
    title: { en: "An evening in the State Apartment", ja: "大居室の夜会" },
    body: {
      en: "On several evenings a week, from 7 to 10, the court plays cards and billiards, dances, and listens to music in the great rooms. Raised benches let courtiers watch the king play billiards.",
      ja: "週に何度か、夜7時から10時まで、宮廷の人々は大きな広間でカードやビリヤードをし、踊り、音楽を聴きました。段になった席から、廷臣たちは王のビリヤードを見物できました。",
    },
  },
  supper: {
    title: { en: "Supper in public", ja: "大正餐（グラン・クヴェール）" },
    body: {
      en: "The king eats in public with the royal family. Princesses and duchesses may sit on folding stools. Everyone else stands.",
      ja: "王は王家の人々と、人々の見ている前で夕食をとります。王女や公爵夫人は折りたたみの腰かけに座れましたが、ほかの人はみな立っていました。",
    },
  },
  coucher: {
    title: { en: "The coucher", ja: "就寝の儀（クーシェ）" },
    body: {
      en: "The lever in reverse. Each night the king picks one courtier to hold his candlestick while he undresses, one of the most wanted honors at court. Then everyone leaves except the first valet, who sleeps at the foot of the bed.",
      ja: "起床の儀を逆の順に行います。王は毎晩1人の廷臣を選び、着替えの間ろうそく立てを持たせました。宮廷でいちばん欲しがられた名誉の1つです。その後、ベッドの足もとで眠る筆頭侍従のほかは、みな部屋を出ます。",
    },
  },
};

const ROOM: Record<RoomId, Bi> = {
  chamber: { en: "The king's bedchamber", ja: "王の寝室" },
  chapel: { en: "The chapel", ja: "礼拝堂" },
  council: { en: "The council room", ja: "閣議の間" },
  gardens: { en: "The gardens and the forest", ja: "庭園と森" },
  apartment: { en: "The State Apartment", ja: "王の大居室（グラン・アパルトマン）" },
  antechamber: { en: "The antechamber", ja: "控えの間" },
};

const GROUP: Record<GroupId, Bi> = {
  household: { en: "Valets and doctors", ja: "侍従と医師" },
  family: { en: "Royal family and princes", ja: "王家と王族" },
  officers: { en: "Great officers of the court", ja: "宮廷の大官" },
  ministers: { en: "Ministers", ja: "大臣" },
  experts: { en: "Le Nôtre and Mansart", ja: "ル・ノートルとマンサール" },
  courtiers: { en: "Courtiers", ja: "廷臣" },
  ladies: { en: "Ladies of the court", ja: "宮廷の女性たち" },
};

const RING_LABEL: Record<1 | 2 | 3, Bi> = {
  1: { en: "at his side", ja: "すぐそば" },
  2: { en: "in the room", ja: "同じ部屋" },
  3: { en: "watching", ja: "見物" },
};

const SIZE = 180;
const RAYS = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6);

export function VersaillesDay() {
  const t = useT();
  const [time, setTime] = useState(DAY_START);
  const [playing, setPlaying] = useState(false);
  const moment = momentAt(time);
  const text = MOMENT[moment.id];

  useTicker(playing, 2200, () => {
    const next = DAY.find((m) => m.at > time);
    if (next) setTime(next.at);
    else setPlaying(false);
  });

  return (
    <div className="lx-day">
      <div className="lx-day-top">
        <div className="lx-clock" aria-live="polite">
          {clock(time)}
        </div>
        <div className="lx-room">
          <span aria-hidden>📍</span> {t(ROOM[moment.room])}
        </div>
      </div>
      <input
        type="range"
        className="lx-slider"
        min={DAY_START}
        max={DAY_END}
        step={5}
        value={time}
        onChange={(e) => {
          setPlaying(false);
          setTime(Number(e.target.value));
        }}
        aria-label={t({ en: "Time of day", ja: "時刻" })}
      />
      <div className="lx-ticks" aria-hidden>
        {DAY.map((m) => (
          <button
            key={m.id}
            type="button"
            tabIndex={-1}
            className={m.id === moment.id ? "on" : ""}
            style={{ left: `${((m.at - DAY_START) / (DAY_END - DAY_START)) * 100}%` }}
            onClick={() => setTime(m.at)}
          />
        ))}
      </div>
      <div className="lx-day-body">
        <svg viewBox={`${-SIZE} ${-SIZE} ${SIZE * 2} ${SIZE * 2}`} className="lx-rings" role="img" aria-label={t({ en: `Who is near the king at ${clock(time)}`, ja: `${clock(time)}に王の近くにいる人々` })}>
          {([3, 2, 1] as const).map((r) => (
            <g key={r}>
              <circle r={RING_RADIUS[r]} className="lx-ring" />
              <text y={-RING_RADIUS[r] - 6} textAnchor="middle" className="lx-ring-label">
                {t(RING_LABEL[r])}
              </text>
            </g>
          ))}
          <g className="lx-sun">
            {RAYS.map((a) => (
              <line key={a} x1={Math.cos(a) * 18} y1={Math.sin(a) * 18} x2={Math.cos(a) * 27} y2={Math.sin(a) * 27} />
            ))}
            <circle r={15} />
          </g>
          {dotsAt(moment).map((d) => (
            <g key={d.key} className={`lx-dot ${d.group}${d.candle ? " candle" : ""}`}>
              <motion.circle
                r={d.candle ? 7 : 5}
                initial={false}
                animate={{ cx: d.x, cy: d.y, opacity: d.present ? 1 : 0 }}
                transition={{ type: "spring", stiffness: 70, damping: 15, mass: 0.8 }}
              />
            </g>
          ))}
        </svg>
        <div className="lx-day-side">
          <AnimatePresence mode="wait">
            <motion.div key={moment.id} className="lx-card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
              <div className="lx-card-time">{clock(moment.at)}</div>
              <h3>{t(text.title)}</h3>
              <p>{t(text.body)}</p>
            </motion.div>
          </AnimatePresence>
          <ul className="lx-legend">
            {GROUPS.map((g) => (
              <li key={g} className={moment.near[g] ? "" : "away"}>
                <span className={`lx-swatch ${g}`} /> {t(GROUP[g])}
              </li>
            ))}
            {moment.candle && (
              <li>
                <span className="lx-swatch candle" /> <T en="Holds the candlestick tonight" ja="今夜ろうそく立てを持つ人" />
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="controls">
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            if (!playing && time >= DAY.at(-1)!.at) setTime(DAY_START);
            setPlaying(!playing);
          }}
        >
          {playing ? <T en="Pause" ja="一時停止" /> : <T en="▶ Play the day" ja="▶ 1日を再生" />}
        </button>
        <button type="button" className="btn" onClick={() => (setPlaying(false), setTime(DAY_START))}>
          <T en="Back to 8:00" ja="8:00に戻る" />
        </button>
      </div>
    </div>
  );
}
