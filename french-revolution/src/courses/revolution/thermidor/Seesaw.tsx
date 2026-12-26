import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { formatDate, formatRepublican, toRepublican } from "../../../geo/dates";
import { Stage } from "../../../components/ui";
import { SWINGS, TILT, overturnedSoFar, troopsSoFar, type Means, type Side, type SwingId } from "./swings";

type Text = { name: Bi; threat: Bi; answer: Bi; after: Bi };

const TEXT: Record<SwingId, Text> = {
  prairial3: {
    name: { en: "Prairial: bread and 1793", ja: "プレリアル：パンと1793年憲法" },
    threat: {
      en: "Crowds from the eastern faubourgs invade the Convention, demanding bread and the Constitution of 1793. They kill a deputy, Jean Féraud.",
      ja: "東の下町の群衆が、パンと1793年憲法を求めて国民公会に乱入します。彼らは議員のジャン・フェローを殺します。",
    },
    answer: {
      en: "Regular troops and National Guards from the richer western sections surround the Faubourg Saint-Antoine and disarm it on 23 May.",
      ja: "正規軍と、豊かな西側のセクションの国民衛兵がフォーブール・サン＝タントワーヌを囲み、5月23日に武器を取り上げます。",
    },
    after: {
      en: "The Convention arrests the last Montagnard deputies who backed the crowd. The sans-culottes never rise again.",
      ja: "国民公会は、群衆の側についた最後の山岳派議員たちを逮捕します。サン・キュロットが蜂起することは二度とありませんでした。",
    },
  },
  vendemiaire4: {
    name: { en: "Vendémiaire: a royalist rising", ja: "ヴァンデミエール：王党派の蜂起" },
    threat: {
      en: "Royalist-led sections of western Paris rise against the Two-Thirds Decree, which kept two thirds of the outgoing Convention in the new councils.",
      ja: "王党派が率いるパリ西部のセクションが、「3分の2法」に反対して蜂起します。この法令は、新しい議会の3分の2を、任期を終える国民公会の議員から選ぶと定めていました。",
    },
    answer: {
      en: "Paul Barras puts the 26-year-old General Bonaparte in charge. His cannon fire grapeshot into the rebels near the church of Saint-Roch.",
      ja: "ポール・バラスは26歳のボナパルト将軍に指揮をまかせます。ボナパルトの大砲が、サン＝ロック教会の近くで反乱者たちにぶどう弾を撃ちこみます。",
    },
    after: {
      en: "The rising collapses in a day. Bonaparte is promoted and becomes known all over Paris.",
      ja: "蜂起は1日でくずれます。ボナパルトは昇進し、パリじゅうに名を知られます。",
    },
  },
  babeuf: {
    name: { en: "Babeuf's Conspiracy of the Equals", ja: "バブーフの「平等派の陰謀」" },
    threat: {
      en: "Gracchus Babeuf and his friends plan a rising to restore the Constitution of 1793 and share out land and goods in common.",
      ja: "グラキュス・バブーフと仲間たちは、1793年憲法を復活させ、土地や財産をみんなで分け合うための蜂起を計画します。",
    },
    answer: {
      en: "An informer betrays the plot, and the police arrest Babeuf on 10 May 1796. After a trial at Vendôme he is guillotined on 27 May 1797.",
      ja: "密告者が計画をもらし、1796年5月10日に警察がバブーフを逮捕します。ヴァンドームでの裁判のあと、彼は1797年5月27日にギロチンで処刑されます。",
    },
    after: {
      en: "The Directory uses the plot to warn property owners that the left wants to take what they own.",
      ja: "総裁政府はこの陰謀を利用して、財産を持つ人々に「左派はあなたの財産をねらっている」と警告します。",
    },
  },
  fructidor5: {
    name: { en: "18 Fructidor: the royalist majority", ja: "フリュクティドール18日：王党派の多数" },
    threat: {
      en: "The elections of April 1797 give royalists and their allies a majority in the two councils.",
      ja: "1797年4月の選挙で、王党派とその仲間が2つの議会の多数を取ります。",
    },
    answer: {
      en: "Three Directors call in General Augereau, whom Bonaparte has sent from Italy. Soldiers occupy the councils, and the elections are annulled in 49 departments. Historians count from 140 to more than 200 deputies who lost their seats.",
      ja: "3人の総裁は、ボナパルトがイタリアから送ってきたオージュロー将軍を呼び寄せます。兵士たちが議会を占拠し、49の県で選挙が無効にされます。議席を失った議員の数は、歴史家によって140人から200人以上までと幅があります。",
    },
    after: {
      en: "Two Directors are purged. Carnot escapes abroad, and the other, Barthélemy, is among those shipped to Guiana in South America.",
      ja: "総裁のうち2人が追放されます。カルノーは国外へ逃れ、もう1人のバルテルミーは、南アメリカのギアナへ送られる人々にふくまれていました。",
    },
  },
  floreal6: {
    name: { en: "22 Floréal: the left wins", ja: "フロレアル22日：左派の勝利" },
    threat: {
      en: "The elections of April 1798 return many neo-Jacobins, as the Directors' opponents on the left were called.",
      ja: "1798年4月の選挙で、新ジャコバン派とよばれた左派の反対者が大勢当選します。",
    },
    answer: {
      en: "No soldiers this time. Pushed by the Directors, the councils pass a law that refuses to seat 106 of the newly elected deputies.",
      ja: "今回は兵士は使われません。総裁たちに押されて、議会は新しく選ばれた議員のうち106人を議員として認めない法律を可決します。",
    },
    after: {
      en: "The result is the same as at Fructidor. The voters chose, and the government struck out their choice.",
      ja: "結果はフリュクティドールと同じです。有権者が選び、政府がその選択を消したのです。",
    },
  },
  prairial7: {
    name: { en: "30 Prairial: the councils strike back", ja: "プレリアル30日：議会の反撃" },
    threat: {
      en: "French armies are losing in Italy and Germany. The councils blame the Directors.",
      ja: "フランス軍はイタリアとドイツで負けつづけています。議会はその責任を総裁たちに問います。",
    },
    answer: {
      en: "On 16 June the councils cancel Treilhard's election as a Director. Two days later they force La Révellière-Lépeaux and Merlin de Douai to resign.",
      ja: "6月16日、議会はトレヤールを総裁に選んだ選挙を無効にします。2日後には、ラ・レヴェリエール＝レポーとメルラン・ド・ドゥエを辞任に追いこみます。",
    },
    after: {
      en: "Sieyès, a Director since May, decides that the constitution itself must change, and looks for a general to help.",
      ja: "5月に総裁になっていたシエイエスは、憲法そのものを変えるしかないと考え、手を貸してくれる将軍を探します。",
    },
  },
  brumaire8: {
    name: { en: "18 Brumaire: the army takes the middle", ja: "ブリュメール18日：軍がまん中に座る" },
    threat: {
      en: "Sieyès and Bonaparte, back from Egypt, plot to replace the Directory.",
      ja: "シエイエスと、エジプトからもどったボナパルトが、総裁政府を取りかえる計画を立てます。",
    },
    answer: {
      en: "On the second day, grenadiers clear the Council of Five Hundred out of its hall at Saint-Cloud.",
      ja: "2日目、擲弾兵（てきだんへい）たちが、サン＝クルーの議場から五百人会の議員を追い出します。",
    },
    after: {
      en: "The Directory is gone. The army that had held it up now holds the power. The next lesson tells this story hour by hour.",
      ja: "総裁政府は消えました。それまで政府を支えていた軍が、今度は権力をにぎったのです。次のレッスンで、この事件を時間を追って見ていきます。",
    },
  },
};

const SIDE: Record<Side, Bi> = {
  left: { en: "Threat from the left", ja: "左からの脅威" },
  right: { en: "Threat from the right", ja: "右からの脅威" },
  inside: { en: "Blow from inside", ja: "内側からの一撃" },
};

const MEANS: Record<Means, Bi> = {
  troops: { en: "Answered with soldiers", ja: "兵士で対応" },
  police: { en: "Answered with the police", ja: "警察で対応" },
  law: { en: "Answered with a vote", ja: "議会の決定で対応" },
};

/** The plank pivots here. Its ends carry the two camps. */
const PIVOT = { x: 200, y: 96 };

export function Seesaw() {
  const t = useT();
  const lang = useLang();
  const [index, setIndex] = useState(0);
  const swing = SWINGS[index]!;
  const text = TEXT[swing.id];
  const broken = swing.id === "brumaire8";
  const tilt = broken ? 0 : TILT[swing.side];
  const rep = toRepublican(swing.date)!;

  return (
    <Stage
      title={{ en: "The see-saw: five years of balancing", ja: "シーソー：5年間のつり合い" }}
      hint={{
        en: "The Directory sat in the middle, between the Jacobin left and the royalist right. Click each crisis in turn and watch which way the plank tips and what the government does.",
        ja: "総裁政府は、左のジャコバン派と右の王党派のまん中にいました。危機を1つずつクリックして、板がどちらにかたむき、政府が何をするかを見てみましょう。",
      }}
    >
      <div className="th-seesaw">
        <div className="th-camps" aria-hidden>
          <span className="th-camp left">
            <T en="Left: sans-culottes, Jacobins" ja="左：サン・キュロット、ジャコバン派" />
          </span>
          <span className="th-camp right">
            <T en="Right: royalists" ja="右：王党派" />
          </span>
        </div>
        <svg viewBox="0 0 400 150" className="th-seesaw-svg" aria-hidden>
          <g className="th-ground">
            <line x1={20} x2={380} y1={142} y2={142} />
          </g>
          <g className="th-plank-tone">
            <motion.g
              animate={broken ? { rotate: -4, y: 30, opacity: 0.35 } : { rotate: tilt, y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 90, damping: 9 }}
            >
              {/* An empty box centered on the pivot, so that the group's own center, which motion rotates around, is the pivot. */}
              <rect x={30} y={PIVOT.y - 40} width={340} height={80} fill="none" />
              <rect x={30} y={PIVOT.y - 6} width={340} height={12} rx={4} className="th-plank" />
              <circle cx={56} cy={PIVOT.y - 20} r={14} className={swing.side === "left" ? "th-weight hot" : "th-weight"} />
              <circle cx={344} cy={PIVOT.y - 20} r={14} className={swing.side === "right" ? "th-weight hot" : "th-weight"} />
            </motion.g>
          </g>
          <AnimatePresence mode="wait" initial={false}>
            {broken ? (
              <motion.g key="sword" className="th-sword" initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 160, damping: 14 }}>
                <rect x={PIVOT.x - 3} y={40} width={6} height={92} rx={2} />
                <rect x={PIVOT.x - 18} y={118} width={36} height={6} rx={2} />
                <circle cx={PIVOT.x} cy={136} r={6} />
              </motion.g>
            ) : (
              <motion.g key="fulcrum" className="th-fulcrum" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: 30 }}>
                <path d={`M${PIVOT.x} ${PIVOT.y + 6} L${PIVOT.x - 30} 142 L${PIVOT.x + 30} 142 Z`} />
              </motion.g>
            )}
          </AnimatePresence>
        </svg>
        <div className="th-fulcrum-label" aria-hidden>
          {broken ? <T en="The army" ja="軍" /> : <T en="The Directory" ja="総裁政府" />}
        </div>
      </div>

      <ol className="th-steps">
        {SWINGS.map((s, i) => (
          <li key={s.id}>
            <button type="button" className={i === index ? "th-step on" : i < index ? "th-step done" : "th-step"} aria-pressed={i === index} onClick={() => setIndex(i)}>
              <span className="th-step-year">{s.date.slice(0, 4)}</span>
              <span className="th-step-name">{t(TEXT[s.id].name)}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="th-swing-panel" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={swing.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <div className="th-swing-when">
              {formatDate(swing.date, lang)} · {formatRepublican(rep, lang)}
            </div>
            <h3>{t(text.name)}</h3>
            <div className="th-tags">
              <span className={`th-tag side-${swing.side}`}>{t(SIDE[swing.side])}</span>
              <span className={`th-tag means-${swing.means}`}>{t(MEANS[swing.means])}</span>
            </div>
            <p>{t(text.threat)}</p>
            <p>{t(text.answer)}</p>
            <p className="th-after">{t(text.after)}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="th-tally">
        <span>
          <T en="Crises ended by soldiers so far" ja="ここまでに兵士で終わらせた危機" />
          <strong>{troopsSoFar(index)}</strong>
        </span>
        <span>
          <T en="Elections cancelled so far" ja="ここまでに取り消された選挙" />
          <strong>{overturnedSoFar(index)}</strong>
        </span>
      </div>
    </Stage>
  );
}
