import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { GeoMap, Label, Tinted, useGeo } from "../../../components/GeoMap";
import { Stage } from "../../../components/ui";
import { arc, arrowHead } from "../../../geo/project";
import { FRANCE } from "../../../geo/views";
import { useFrance1790 } from "../newOrder/useFrance1790";
import { km, pace, SPARED, START, STARTS, type StartId, type Stop } from "./greatFear";

const NAME: Record<StartId, Bi> = {
  "franche-comte": { en: "Franche-Comté", ja: "フランシュ＝コンテ" },
  soissonnais: { en: "Soissonnais", ja: "ソワソネ" },
  beauvaisis: { en: "Beauvaisis", ja: "ボーヴェジ" },
  maine: { en: "Maine", ja: "メーヌ" },
  nantes: { en: "Around Nantes", ja: "ナントのまわり" },
  ruffec: { en: "Ruffec", ja: "リュフェック" },
};

const PLACE: Record<string, Bi> = {
  quincey: { en: "Quincey", ja: "カンセ" },
  provence: { en: "Provence", ja: "プロヴァンス" },
  alps: { en: "the Alps", ja: "アルプス" },
  centre: { en: "the centre", ja: "中部" },
  ruffec: { en: "Ruffec", ja: "リュフェック" },
  pyrenees: { en: "the Pyrenees", ja: "ピレネー" },
  berry: { en: "Berry", ja: "ベリー" },
  auvergne: { en: "Auvergne", ja: "オーヴェルニュ" },
  bethisy: { en: "Béthisy", ja: "ベティジー" },
  crepy: { en: "Crépy", ja: "クレピー" },
  soissons: { en: "Soissons", ja: "ソワソン" },
  beauvais: { en: "Beauvais", ja: "ボーヴェ" },
  "le-mans": { en: "Le Mans", ja: "ル・マン" },
  nantes: { en: "Nantes", ja: "ナント" },
};

const TEXT: Record<StartId, { spark: Bi; spread: Bi }> = {
  "franche-comte": {
    spark: {
      en: "On the night of 19 to 20 July, gunpowder exploded at the château of Quincey, near Vesoul, and killed four people. Rumor called it a plot, and peasants burned châteaux across the north of the province.",
      ja: "7月19日から20日にかけての夜、ヴズール近くのカンセの城で火薬が爆発し、4人が亡くなりました。うわさはこれを陰謀だと言い、農民は州の北部で次々に城を焼きました。",
    },
    spread: {
      en: "The fear ran south down the Saône and Rhône valleys toward Provence, east to the Alps, and west into the centre of France.",
      ja: "恐怖はソーヌ川とローヌ川の谷を南へ下ってプロヴァンスへ、東はアルプスへ、西はフランス中部へと広がりました。",
    },
  },
  soissonnais: {
    spark: {
      en: "North-east of Paris, a panic started at dawn at Béthisy-Saint-Pierre and Saint-Martin.",
      ja: "パリの北東では、ベティジー＝サン＝ピエールとサン＝マルタンで、夜明けにパニックが始まりました。",
    },
    spread: {
      en: "It reached Crépy by 8:30 in the morning and Soissons by 1:30 in the afternoon.",
      ja: "朝8時30分にはクレピーに、午後1時30分にはソワソンに届きました。",
    },
  },
  beauvaisis: {
    spark: { en: "Lefebvre traced another start in the country around Beauvais.", ja: "ルフェーヴルは、ボーヴェのまわりの地方にも別の始まりを見つけました。" },
    spread: { en: "Its route is less well recorded than the others.", ja: "その道すじは、ほかの流れほどよく記録されていません。" },
  },
  maine: {
    spark: { en: "Lefebvre traced another start in Maine, around Le Mans.", ja: "ルフェーヴルは、ル・マンのまわりのメーヌ地方にも別の始まりを見つけました。" },
    spread: { en: "Its route is less well recorded than the others.", ja: "その道すじは、ほかの流れほどよく記録されていません。" },
  },
  nantes: {
    spark: { en: "Lefebvre traced another start in the country around Nantes.", ja: "ルフェーヴルは、ナントのまわりの地方にも別の始まりを見つけました。" },
    spread: { en: "Its route is less well recorded than the others.", ja: "その道すじは、ほかの流れほどよく記録されていません。" },
  },
  ruffec: {
    spark: { en: "At Ruffec, in the Angoumois, a group of begging friars was taken for a band of brigands.", ja: "アングーモワ地方のリュフェックでは、物ごいをする修道士たちが盗賊の一団とまちがえられました。" },
    spread: {
      en: "From there the fear spread over much of the Southwest, to the Pyrenees, and north and east into Berry and Auvergne.",
      ja: "そこから恐怖は南西部の広い範囲に広がり、ピレネーまで、さらに北と東のベリーやオーヴェルニュにまで達しました。",
    },
  },
};

/** The six places the Great Fear started, each with the directions it spread. Alsace, Lorraine, and Brittany stay dotted. */
export function FearStage() {
  const t = useT();
  const [pick, setPick] = useState<StartId>("franche-comte");
  const [spared, setSpared] = useState(true);
  const s = START[pick];

  return (
    <Stage
      title={{ en: "A panic with six starting points", ja: "6か所から始まったパニック" }}
      hint={{ en: "Pick a starting point to see what set off the fear there and where it went. The green dotted provinces are the ones it mostly never reached.", ja: "始まりの場所を選んで、そこで何が恐怖を引きおこし、どこへ広がったのかを見ましょう。緑の点の州は、恐怖がほとんど届かなかった州です。" }}
    >
      <div className="s89-seg s89-starts" role="group" aria-label={t({ en: "Where it started", ja: "始まりの場所" })}>
        {STARTS.map((id) => (
          <button key={id} type="button" className={id === pick ? "active" : ""} aria-pressed={id === pick} onClick={() => setPick(id)}>
            {t(NAME[id])}
          </button>
        ))}
      </div>
      <div className="s89-fear-wrap">
        <div className="s89-fear">
          <div className="s89-fear-map">
            <GeoMap
              view={FRANCE}
              label={{ en: "Map of the Great Fear, July and August 1789", ja: "1789年7〜8月の大恐怖の地図" }}
              layers={["rivers", "borders", "kingdom1789"]}
              credit={{
                en: "Starts after Lefebvre (1932) and Bercé (1990). Arrows show the directions accounts give, not exact roads. Unreached provinces after Goodwin (1970).",
                ja: "始まりの場所はルフェーヴル（1932年）とベルセ（1990年）による。矢印は記録が伝える方向で、正確な道すじではない。届かなかった州はグッドウィン（1970年）による。",
              }}
            >
              <FearMarks pick={pick} spared={spared} />
            </GeoMap>
          </div>
          <div className="s89-fear-panel">
            <label className="s89-check">
              <input type="checkbox" checked={spared} onChange={(e) => setSpared(e.target.checked)} />
              <span className="s89-swatch" aria-hidden />
              <T en="Show where it mostly never reached" ja="ほとんど届かなかった州を示す" />
            </label>
            <AnimatePresence mode="wait">
              <motion.div key={pick} className="s89-fear-card" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <h4>{t(NAME[pick])}</h4>
                <p>
                  <strong>
                    <T en="What set it off" ja="きっかけ" />
                  </strong>{" "}
                  {t(TEXT[pick].spark)}
                </p>
                <p>
                  <strong>
                    <T en="Where it went" ja="広がった先" />
                  </strong>{" "}
                  {t(TEXT[pick].spread)}
                </p>
                {pick === "soissonnais" && <Clock stops={[s.origin, ...s.toward]} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </Stage>
  );
}

function FearMarks({ pick, spared }: { pick: StartId; spared: boolean }) {
  const map = useFrance1790();
  const { project, px } = useGeo();
  const s = START[pick];
  const legs = s.toward.map((to, i) => ({ from: s.chain && i > 0 ? s.toward[i - 1]! : s.origin, to }));

  return (
    <g className="s89-fear-marks">
      <defs>
        <pattern id="s89-dots" width={5 * px} height={5 * px} patternUnits="userSpaceOnUse">
          <circle cx={2.5 * px} cy={2.5 * px} r={1.1 * px} className="s89-dot" />
        </pattern>
      </defs>
      {map && (
        <motion.g initial={false} animate={{ opacity: spared ? 1 : 0 }} transition={{ duration: 0.4 }}>
          {map.provinces
            .filter((p) => SPARED.includes(p.id))
            .map((p) => (
              <path key={p.id} d={p.d} className="s89-spared" fill="url(#s89-dots)" strokeWidth={1.2 * px} />
            ))}
          {spared &&
            map.provinces
              .filter((p) => p.id === "brittany" || p.id === "lorraine")
              .map((p) => <Label key={p.id} at={p.at} text={{ en: "not reached", ja: "届かず" }} tone="muted" size={10.5} />)}
        </motion.g>
      )}

      {STARTS.filter((id) => id !== pick).map((id) => {
        const [x, y] = project(START[id].origin.at);
        return (
          <Tinted key={id} tone="muted">
            <circle className="s89-origin" cx={x} cy={y} r={4 * px} strokeWidth={1.5 * px} />
          </Tinted>
        );
      })}

      <Tinted tone="warn">
        {legs.map(({ from, to }, i) => {
          const a = project(from.at);
          const b = project(to.at);
          const line = arc(a, b, 0.2, 9 * px);
          const head = arc(a, b, 0.2, 4 * px);
          return (
            <g key={`${pick}-${to.id}`}>
              <motion.path
                className="s89-fear-arrow"
                d={line.d}
                strokeWidth={2.4 * px}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.1, delay: 0.25 + i * (s.chain ? 1 : 0.35), ease: "easeOut" }}
              />
              <motion.path
                className="s89-fear-head"
                d={arrowHead(head.end, head.angle, 9 * px)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 + i * (s.chain ? 1 : 0.35) }}
              />
            </g>
          );
        })}
      </Tinted>

      <Tinted tone="warn">
        <motion.circle
          key={`ring-${pick}`}
          className="s89-ring"
          cx={project(s.origin.at)[0]}
          cy={project(s.origin.at)[1]}
          strokeWidth={2 * px}
          initial={{ r: 4 * px, opacity: 0.9 }}
          animate={{ r: 26 * px, opacity: 0 }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
        />
        <circle className="s89-origin now" cx={project(s.origin.at)[0]} cy={project(s.origin.at)[1]} r={6 * px} strokeWidth={1.5 * px} />
      </Tinted>
      <Label at={s.origin.at} text={PLACE[s.origin.id]!} size={12} weight={700} anchor="start" dx={9} dy={-6} />
      {!s.chain && s.toward.map((to) => <Label key={to.id} at={to.at} text={PLACE[to.id]!} size={11} tone="warn" dy={14} />)}
    </g>
  );
}

const fmtTime = (hhmm: string, lang: "en" | "ja") => {
  const [h, m] = hhmm.split(":").map(Number);
  if (lang === "ja") return `${h! < 12 ? "午前" : "午後"}${h! % 12 || 12}時${m ? `${m}分` : ""}`;
  return `${h! % 12 || 12}:${String(m).padStart(2, "0")} ${h! < 12 ? "a.m." : "p.m."}`;
};

/** The Soissonnais panic on one morning's clock, with the slowest speed that fits the times. */
function Clock({ stops }: { stops: readonly Stop[] }) {
  const t = useT();
  const [, crepy, soissons] = stops;
  const v = pace(crepy!, soissons!);
  const d = km(crepy!.at, soissons!.at);
  const span = { from: 4 * 60, to: 14 * 60 };
  const xOf = (hhmm: string | undefined) => (hhmm ? ((Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3)) - span.from) / (span.to - span.from)) * 100 : 8);
  return (
    <div className="s89-clock">
      <div className="s89-clock-track">
        {stops.map((s, i) => (
          <div key={s.id} className="s89-clock-stop" style={{ left: `${xOf(s.time)}%` }}>
            <motion.div
              className="s89-clock-pop"
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + i * 0.8, type: "spring", stiffness: 260, damping: 18 }}
            >
              <i />
              <b>{t(PLACE[s.id]!)}</b>
              <span>{s.time ? t({ en: fmtTime(s.time, "en"), ja: fmtTime(s.time, "ja") }) : t({ en: "dawn", ja: "夜明け" })}</span>
            </motion.div>
          </div>
        ))}
      </div>
      <p className="s89-clock-note">
        {t({
          en: `Crépy to Soissons is about ${Math.round(d)} km in a straight line. Covering it in five hours means at least ${v.toFixed(0)} km an hour, faster than a person walks, so people on horseback probably carried it.`,
          ja: `クレピーからソワソンまでは直線で約${Math.round(d)}kmです。5時間で届いたということは、少なくとも時速${v.toFixed(0)}kmで、人が歩くより速い速さです。おそらく馬に乗った人がうわさを運んだのでしょう。`,
        })}
      </p>
    </div>
  );
}
