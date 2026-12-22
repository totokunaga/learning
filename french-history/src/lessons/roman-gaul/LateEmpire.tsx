import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { project, type LonLat } from "../../components/geo";
import { T, useT, type Bi } from "../../i18n";
import { formatYear } from "../era";
import { LATE_STEPS, type LateStepId } from "./late";
import { ArrowHead, Battle, MoveArrow, RealmLegend, RealmMap } from "./RealmMap";

const STEP_TEXT: Record<LateStepId, { title: Bi; body: Bi; mark: { at: LonLat; name: Bi } }> = {
  empire: {
    title: { en: "Roman Gaul, about AD 400", ja: "ローマ支配下のガリア（400年ごろ）" },
    body: {
      en: "Gaul is still Roman. For much of the 300s, emperors lived at Trier on the Moselle to guard the Rhine frontier. Franks and other Germanic soldiers served in the Roman army, and some groups had settled inside the empire as allies.",
      ja: "ガリアはまだローマのものです。300年代の多くの時期、皇帝たちはライン川の国境を守るため、モーゼル川沿いのトリーアに住んでいました。フランク人などゲルマン系の兵士がローマ軍で働き、同盟者として帝国の中に住みついた集団もいました。",
    },
    mark: { at: [6.64, 49.75], name: { en: "Trier", ja: "トリーア" } },
  },
  rhine: {
    title: { en: "The Rhine crossing, 406", ja: "ライン川の渡河（406年）" },
    body: {
      en: "On the last day of 406, Vandals, Alans, and Suebi crossed the Rhine, probably near Mainz. They plundered Gaul for three years and moved on into Spain in 409. A few historians date the crossing to 405.",
      ja: "406年の最後の日、ヴァンダル人、アラン人、スエビ人がライン川を渡りました。場所はたぶんマインツの近くです。彼らは3年間ガリアを荒らし、409年にヒスパニア（スペイン）へ移っていきました。渡河を405年とする歴史家もいます。",
    },
    mark: { at: [8.27, 50.0], name: { en: "Mainz", ja: "マインツ" } },
  },
  visigoths: {
    title: { en: "Visigoths in Aquitaine, 418", ja: "西ゴート人がアクィタニアへ（418年）" },
    body: {
      en: "Rome settled the Visigoths in Aquitaine as allies who would fight for the empire. Toulouse became their capital. Over the next decades their kings acted more and more on their own.",
      ja: "ローマは、帝国のために戦う同盟者として、西ゴート人をアクィタニアに住まわせました。トゥールーズが彼らの都になります。それから数十年のうちに、西ゴートの王たちはますます自分の判断で動くようになりました。",
    },
    mark: { at: [1.44, 43.6], name: { en: "Toulouse", ja: "トゥールーズ" } },
  },
  burgundians: {
    title: { en: "Burgundians near Geneva, 443", ja: "ブルグント人がジュネーヴ周辺へ（443年）" },
    body: {
      en: "Huns fighting for Rome destroyed the Burgundians' kingdom on the Rhine in 436. In 443 the Roman general Aetius settled the survivors around Geneva. They later spread down the Rhône to Lyon, and the region of Burgundy is named after them.",
      ja: "436年、ローマ側で戦うフン人が、ライン川沿いのブルグント人の王国をほろぼしました。443年、ローマの将軍アエティウスは生き残った人々をジュネーヴ周辺に住まわせます。彼らはのちにローヌ川を下ってリヨンまで広がりました。ブルゴーニュ地方の名前は彼らから来ています。",
    },
    mark: { at: [6.14, 46.2], name: { en: "Geneva", ja: "ジュネーヴ" } },
  },
  attila: {
    title: { en: "Attila in Gaul, 451", ja: "アッティラのガリア侵入（451年）" },
    body: {
      en: "Attila's Huns crossed the Rhine, burned Metz, and besieged Orléans. Aetius gathered Visigoths, Franks, and Burgundians and fought them on the Catalaunian Plains, somewhere near Châlons or Troyes. Attila withdrew. Rome had won by relying on its Germanic allies.",
      ja: "アッティラが率いるフン人はライン川を渡り、メスを焼き、オルレアンを包囲しました。アエティウスは西ゴート人、フランク人、ブルグント人を集め、シャロンかトロワの近くのカタラウヌムの野で戦いました。アッティラは退きました。ローマはゲルマン系の同盟者にたよって勝ったのです。",
    },
    mark: { at: [1.9, 47.9], name: { en: "Orléans", ja: "オルレアン" } },
  },
  end: {
    title: { en: "No emperor in the West, 476", ja: "西に皇帝がいなくなる（476年）" },
    body: {
      en: "In Italy, the general Odoacer removed Romulus Augustulus, the last emperor in the West, in 476. By then Gaul was split among Germanic kings and the Bretons. North of the Loire, the Roman general Syagrius still ruled from Soissons, cut off from any emperor. The next lesson begins with him.",
      ja: "476年、イタリアで将軍オドアケルが、西の最後の皇帝ロムルス・アウグストゥルスを退位させました。そのころガリアは、ゲルマン系の王たちとブルトン人の間で分かれていました。ロワール川の北では、ローマ人の将軍シアグリウスがまだソワソンから国を治めていましたが、もう皇帝とのつながりはありませんでした。次のレッスンは彼の話から始まります。",
    },
    mark: { at: [3.32, 49.38], name: { en: "Soissons", ja: "ソワソン" } },
  },
};

export function LateEmpire() {
  const t = useT();
  const [i, setI] = useState(0);
  const step = LATE_STEPS[i]!;
  const text = STEP_TEXT[step.id];
  const [mx, my] = project(text.mark.at);

  return (
    <div>
      <div className="rg-pills" role="tablist">
        {LATE_STEPS.map((s, k) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={k === i}
            className={k === i ? "rg-pill active" : "rg-pill"}
            onClick={() => setI(k)}
          >
            {t(formatYear(s.year))}
          </button>
        ))}
      </div>
      <div className="rg-layout">
        <div>
          <RealmMap year={step.year} label={{ en: "Who held Gaul, simplified map", ja: "ガリアを支配した勢力（簡略化した地図）" }}>
            <ArrowHead />
            <g key={step.id}>
              {step.moves.map((m, k) => (
                <MoveArrow key={k} line={m} delay={k * 1.6} />
              ))}
              {step.battle && <Battle at={step.battle} />}
            </g>
            <circle cx={mx} cy={my} r={5} className="rg-mark" />
            <text x={mx + 8} y={my - 7} className="rg-mark-label">
              {t(text.mark.name)}
            </text>
          </RealmMap>
          <RealmLegend year={step.year} />
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={step.id}
            className="rg-card"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="rg-card-title">{t(text.title)}</div>
            <p>{t(text.body)}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="controls">
        <button type="button" className="btn" onClick={() => setI(i - 1)} disabled={i === 0}>
          <T en="← Back" ja="← 戻る" />
        </button>
        <button type="button" className="btn primary" onClick={() => setI(i + 1)} disabled={i === LATE_STEPS.length - 1}>
          <T en="Next →" ja="次へ →" />
        </button>
      </div>
    </div>
  );
}
