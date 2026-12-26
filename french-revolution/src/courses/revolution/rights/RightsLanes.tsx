import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { formatDate, formatRepublican, toRepublican } from "../../../geo/dates";
import { nearest } from "../../../geo/timeline";
import { Stage, useTicker } from "../../../components/ui";
import { stepAt, type Status } from "./status";
import {
  barsIn,
  changedBy,
  fractionIn,
  GROUPS,
  LANES,
  LAWS,
  REVOLUTION,
  STOPS,
  WHOLE,
  yearTicks,
  type Group,
  type LaneId,
  type LawId,
  type Range,
} from "./lanes";

const GROUP_TEXT: Record<Group, Bi> = {
  faith: { en: "Religious minorities", ja: "宗教的少数派" },
  color: { en: "Free people of color", ja: "自由有色人" },
  enslaved: { en: "People enslaved in 1789", ja: "1789年に奴隷とされていた人々" },
  women: { en: "Women", ja: "女性" },
};

const LANE_TEXT: Record<LaneId, Bi> = {
  protestants: { en: "Protestants", ja: "プロテスタント" },
  sephardim: { en: "Jews of Bordeaux and Bayonne", ja: "ボルドーとバイヨンヌのユダヤ人" },
  ashkenazim: { en: "Jews of Alsace and Lorraine", ja: "アルザスとロレーヌのユダヤ人" },
  freeColor: { en: "Saint-Domingue", ja: "サン＝ドマング" },
  enslavedSD: { en: "Saint-Domingue", ja: "サン＝ドマング" },
  enslavedGP: { en: "Guadeloupe", ja: "グアドループ" },
  enslavedMQ: { en: "Martinique", ja: "マルティニーク" },
  womenCivil: { en: "Marriage and property law", ja: "結婚と財産の法" },
  womenVote: { en: "The vote", ja: "選挙権" },
};

/** What each status means, for the legend. */
const STATUS_TEXT: Record<Status, Bi> = {
  none: { en: "Enslaved, or shut out completely", ja: "奴隷、または完全に締め出し" },
  limited: { en: "Some rights, fewer than others", ja: "一部の権利だけ" },
  equal: { en: "Equal in law", ja: "法のうえで平等" },
  independent: { en: "Left French rule: Haiti", ja: "フランスの支配を離れた：ハイチ" },
};

/** The short label beside a lane's name. "none" reads differently for the vote and for slavery. */
function chip(lane: LaneId, status: Status): Bi {
  if (status === "none") return lane === "womenVote" ? { en: "No vote", ja: "選挙権なし" } : { en: "Enslaved", ja: "奴隷" };
  return {
    limited: { en: "Limited", ja: "制限つき" },
    equal: { en: "Equal in law", ja: "法のうえで平等" },
    independent: { en: "Haiti", ja: "ハイチ" },
  }[status];
}

const LAW_TEXT: Record<LawId, { title: Bi; what: Bi }> = {
  edict1787: {
    title: { en: "The Edict of Versailles", ja: "ヴェルサイユ勅令" },
    what: {
      en: "Louis XVI lets Protestants marry and register their children's births before a royal official. They still may not worship in public or hold most offices.",
      ja: "ルイ16世は、プロテスタントが国王の役人の前で結婚し、子どもの出生を届け出ることを認めます。それでも、公に礼拝することや、ほとんどの公職につくことはまだできません。",
    },
  },
  protestants1789: {
    title: { en: "Non-Catholics may hold office", ja: "カトリック以外の人も公職に" },
    what: {
      en: "The National Assembly opens every civil and military post to non-Catholics. The decree says that it decides nothing about the Jews.",
      ja: "国民議会は、すべての文官と武官の職をカトリック以外の人々にも開きます。ただしこの法令は、ユダヤ人については何も決めないと書いていました。",
    },
  },
  sephardim1790: {
    title: { en: "The Jews of Bordeaux become citizens", ja: "ボルドーのユダヤ人が市民に" },
    what: {
      en: "The Jews called \"Portuguese\", whose families came from Spain and Portugal and who had lived in Bordeaux and Bayonne for generations, become citizens with the right to vote. The far larger Jewish communities of the east are left out.",
      ja: "先祖がスペインやポルトガルから来て、何世代もボルドーやバイヨンヌに暮らしてきた「ポルトガル系」とよばれるユダヤ人が、投票権を持つ市民になります。ずっと人数の多い東部のユダヤ人は外されたままでした。",
    },
  },
  freeColor1791: {
    title: { en: "Rights for some men of color", ja: "一部の有色人男性に権利" },
    what: {
      en: "After days of debate, the Assembly lets men of color vote in the colonies if both their parents were born free. Only a minority of free men of color qualify, and the white colonists refuse to apply the decree.",
      ja: "何日もの議論のすえ、議会は、両親ともに自由人として生まれた有色人男性に、植民地での選挙権を認めます。条件にあうのは自由有色人の男性のうち一部だけで、白人の入植者たちはこの法令を実行しようとしませんでした。",
    },
  },
  revoked1791: {
    title: { en: "The planters win again", ja: "農園主がまた勝つ" },
    what: {
      en: "In its last days, the Constituent Assembly hands the rights of free people of color back to the colonial assemblies, which white planters control. The decree of 15 May is undone.",
      ja: "憲法制定国民議会は、その最後の数日に、自由有色人の権利を決める力を、白人の農園主がにぎる植民地議会へもどします。5月15日の法令は取り消されました。",
    },
  },
  jews1791: {
    title: { en: "All Jews become citizens", ja: "すべてのユダヤ人が市民に" },
    what: {
      en: "On Adrien Duport's motion, the Assembly makes every Jew who takes the civic oath a citizen, including the Jews of Alsace and Lorraine. The king signs the law on 13 November.",
      ja: "アドリアン・デュポールの動議により、議会は市民の誓いを立てるすべてのユダヤ人を、アルザスとロレーヌのユダヤ人もふくめて市民とします。国王は11月13日にこの法律に署名しました。",
    },
  },
  law1792: {
    title: { en: "Equal rights for free people of color", ja: "自由有色人に平等な権利" },
    what: {
      en: "The Legislative Assembly gives free men of color and free Black men the same political rights as whites, and sends commissioners to Saint-Domingue to enforce it. The law says nothing about slavery.",
      ja: "立法議会は、自由な有色人男性と自由な黒人男性に白人と同じ政治的権利をあたえ、それを実行させるために委員をサン＝ドマングへ送ります。この法律は奴隷制には何もふれていません。",
    },
  },
  divorce1792: {
    title: { en: "Divorce", ja: "離婚" },
    what: {
      en: "Marriage becomes a civil contract that either spouse can end, on the same grounds for wife and husband. Women still cannot vote or hold office.",
      ja: "結婚は、夫と妻のどちらからでも、同じ理由で終わらせることのできる民事上の契約になります。それでも女性は、まだ投票も公職につくこともできません。",
    },
  },
  sonthonax1793: {
    title: { en: "Freedom in the North", ja: "北部での解放" },
    what: {
      en: "Two years into the uprising, the commissioner Sonthonax declares the enslaved of the North Province free. By the end of October his colleague Polverel has done the same in the West and the South. Most of the freed must keep working on the plantations, now for pay.",
      ja: "蜂起から2年、委員ソントナは北部州の奴隷たちが自由であると宣言します。10月の終わりまでに、同僚のポルヴェレルも西部と南部で同じことをしました。解放された人々の多くは、こんどは報酬を受けて、農園で働きつづけなければなりませんでした。",
    },
  },
  abolition1794: {
    title: { en: "Slavery abolished in every colony", ja: "すべての植民地で奴隷制廃止" },
    what: {
      en: "The day after three deputies from Saint-Domingue take their seats, the Convention abolishes slavery in all French colonies and makes every man living there a citizen. British troops land on Martinique the next day and hold it from March, so the decree never applies there.",
      ja: "サン＝ドマングの3人の議員が議席についた翌日、国民公会はすべてのフランス植民地で奴隷制を廃止し、そこに住むすべての男性を市民とします。翌日イギリス軍がマルティニークに上陸し、3月から島を占領したので、この法令はそこでは一度も実行されませんでした。",
    },
  },
  hugues1794: {
    title: { en: "The decree reaches Guadeloupe", ja: "法令がグアドループに届く" },
    what: {
      en: "Victor Hugues lands with the decree, frees the enslaved, and arms them to drive out the British. He also orders most of the freed back to the plantations to work for wages.",
      ja: "ヴィクトル・ユーグが法令を持って上陸し、奴隷を解放し、イギリス軍を追い出すために武器をわたします。そして解放された人々の多くに、農園にもどって賃金のために働くよう命じました。",
    },
  },
  restored1802: {
    title: { en: "Slavery restored in Guadeloupe", ja: "グアドループで奴隷制が復活" },
    what: {
      en: "After French troops under General Richepance crush the resistance of Louis Delgrès, Bonaparte signs a decree in Paris that restores slavery in Guadeloupe. The next day Richepance takes citizenship away from all but the whites and ends the cultivators' pay. French Guiana follows in December. The law of 20 May 1802 had already kept slavery in Martinique, which the Peace of Amiens gave back to France.",
      ja: "リシュパンス将軍のひきいるフランス軍がルイ・デルグレスの抵抗をおしつぶしたあと、ボナパルトはパリで、グアドループの奴隷制を復活させる命令に署名します。その翌日、リシュパンスは白人以外のすべての人から市民権を取り上げ、農園で働く人々への報酬を打ち切りました。12月にはフランス領ギアナが続きました。1802年5月20日の法律は、アミアンの和約でフランスにもどったマルティニークで、すでに奴隷制を続けると決めていました。",
    },
  },
  haiti1804: {
    title: { en: "Haiti", ja: "ハイチ" },
    what: {
      en: "Dessalines declares Haiti independent. Its people, formerly enslaved and free people of color alike, leave French rule for good. In 1825 France made Haiti pay 150 million francs in exchange for recognizing it.",
      ja: "デサリーヌがハイチの独立を宣言します。かつて奴隷だった人も自由有色人も、ハイチの住民はみなフランスの支配から永遠に離れました。1825年、フランスはハイチを承認するかわりに、1億5000万フランを支払わせました。",
    },
  },
  code1804: {
    title: { en: "The Civil Code", ja: "民法典" },
    what: {
      en: "The Code keeps civil marriage and divorce, but a wife now owes her husband obedience. She cannot go to court, sell property, or sign a contract without his consent, and divorce is harder for her than for him.",
      ja: "民法典は民事婚と離婚を残しましたが、妻は夫に従わなければならないと定めました。妻は夫の同意なしには、裁判を起こすことも、財産を売ることも、契約を結ぶこともできません。離婚も、夫より妻のほうがむずかしくなりました。",
    },
  },
  decree1808: {
    title: { en: "The \"infamous decree\"", ja: "「恥ずべき法令」" },
    what: {
      en: "Napoleon limits Jewish trade and moneylending and where Jews may settle, for ten years. The Jews of Bordeaux are exempt. Jews call it the \"infamous decree\".",
      ja: "ナポレオンは10年のあいだ、ユダヤ人の商売と金貸し、そして住む場所を制限します。ボルドーのユダヤ人は対象外でした。ユダヤ人はこれを「恥ずべき法令」とよびました。",
    },
  },
  divorce1816: {
    title: { en: "Divorce abolished", ja: "離婚の廃止" },
    what: {
      en: "After the Bourbon kings return, the Bonald law abolishes divorce. It comes back only in 1884.",
      ja: "ブルボン家の国王がもどったあと、ボナルド法が離婚を廃止します。離婚が復活するのは1884年です。",
    },
  },
  lapsed1818: {
    title: { en: "The 1808 decree runs out", ja: "1808年の法令が期限切れに" },
    what: {
      en: "The ten years of the 1808 decree end, and the restored monarchy does not renew it. The Jews of Alsace and Lorraine are equal in law again.",
      ja: "1808年の法令の10年の期限が切れ、復古王政はそれを更新しませんでした。アルザスとロレーヌのユダヤ人は、ふたたび法のうえで平等になります。",
    },
  },
  abolition1848: {
    title: { en: "Slavery abolished for good", ja: "奴隷制の最終的な廃止" },
    what: {
      en: "The Second Republic, set up after a revolution in February 1848 and pushed by Victor Schœlcher, abolishes slavery in all French colonies. In Martinique the enslaved rise up on 22 May and win their freedom before the decree arrives. The same spring every Frenchman gets the vote, but no Frenchwoman.",
      ja: "1848年2月の革命で生まれた第二共和政は、ヴィクトル・シュルシェールの働きかけで、すべてのフランス植民地の奴隷制を廃止します。マルティニークでは5月22日に奴隷たちが蜂起し、法令が届く前に自由を勝ち取りました。同じ春、すべてのフランス人男性が選挙権を得ましたが、女性はだれも得られませんでした。",
    },
  },
};

const RANGES = [
  { range: REVOLUTION, label: { en: "1787–1810", ja: "1787〜1810年" } },
  { range: WHOLE, label: { en: "1785–1850", ja: "1785〜1850年" } },
] as const;

const inside = (range: Range, law: LawId) => fractionIn(range, LAWS[law]) < 1;

export function RightsLanes() {
  const t = useT();
  const lang = useLang();
  const [index, setIndex] = useState(0);
  const [range, setRange] = useState<Range>(REVOLUTION);
  const [playing, setPlaying] = useState(false);
  const grid = useRef<HTMLDivElement>(null);
  const last = STOPS.length - 1;
  const law = STOPS[index]!;
  const date = LAWS[law];
  const x = fractionIn(range, date);
  const changed = new Set(changedBy(law));
  const republican = toRepublican(date);

  const go = (i: number) => {
    const next = Math.max(0, Math.min(last, i));
    if (!inside(range, STOPS[next]!)) setRange(WHOLE);
    setIndex(next);
  };
  const zoom = (r: Range) => {
    setRange(r);
    if (!inside(r, law)) setIndex(STOPS.filter((l) => inside(r, l)).length - 1);
  };

  useTicker(playing, 2800, () => {
    go(index + 1);
    if (index + 1 >= last) setPlaying(false);
  });
  const togglePlay = () => {
    if (playing) return setPlaying(false);
    if (index >= last) go(0);
    setPlaying(true);
  };

  const pick = (e: PointerEvent<HTMLDivElement>) => {
    const r = grid.current!.getBoundingClientRect();
    const xs = STOPS.map((l) => fractionIn(range, LAWS[l]) * r.width);
    const i = nearest(xs, e.clientX - r.left);
    if (inside(range, STOPS[i]!)) setIndex(i);
  };
  const onKey = (e: KeyboardEvent) => {
    const step: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
    if (e.key in step) go(index + step[e.key]!);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(last);
    else return;
    e.preventDefault();
  };

  return (
    <Stage
      title={{ en: "Who had which rights, year by year", ja: "だれがどの権利を持っていたか、年ごとに" }}
      hint={{
        en: "Step from law to law, press play, or drag across the bars. Watch which rows change and which never do, then widen the view to 1850.",
        ja: "法律から法律へ1つずつ進めるか、再生するか、帯の上をドラッグしてみましょう。どの行が変わり、どの行が変わらないかを見て、最後に1850年まで表示を広げましょう。",
      }}
    >
      <div className="ri-top">
        <div className="ri-nav">
          <button type="button" className="btn" onClick={() => go(index - 1)} disabled={index === 0} aria-label={t({ en: "Previous law", ja: "前の法律" })}>
            ◀
          </button>
          <button type="button" className="btn primary" onClick={togglePlay} aria-label={t(playing ? { en: "Pause", ja: "一時停止" } : { en: "Play", ja: "再生" })}>
            {playing ? "❚❚" : "▶"}
          </button>
          <button type="button" className="btn" onClick={() => go(index + 1)} disabled={index === last} aria-label={t({ en: "Next law", ja: "次の法律" })}>
            ▶▶
          </button>
          <span className="ri-count">
            {index + 1} / {STOPS.length}
          </span>
        </div>
        <div className="ri-zoom" role="radiogroup" aria-label={t({ en: "Years shown", ja: "表示する年" })}>
          {RANGES.map((r) => (
            <button
              key={r.label.en}
              type="button"
              role="radio"
              aria-checked={range === r.range}
              className={range === r.range ? "btn primary" : "btn"}
              onClick={() => zoom(r.range)}
            >
              <T {...r.label} />
            </button>
          ))}
        </div>
      </div>

      <div
        className="ri-grid"
        ref={grid}
        tabIndex={0}
        role="slider"
        aria-label={t({ en: "Law shown on the grid", ja: "表に示す法律" })}
        aria-valuemin={1}
        aria-valuemax={STOPS.length}
        aria-valuenow={index + 1}
        aria-valuetext={`${formatDate(date, lang)}: ${t(LAW_TEXT[law].title)}`}
        onKeyDown={onKey}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setPlaying(false);
          pick(e);
        }}
        onPointerMove={(e) => e.buttons && pick(e)}
      >
        {GROUPS.map((g) => (
          <div key={g} className="ri-group">
            <div className="ri-group-name">
              <T {...GROUP_TEXT[g]} />
            </div>
            {LANES.filter((l) => l.group === g).map((l) => {
              const status = stepAt(l.steps, date)!.status;
              return (
                <div key={l.id} className={changed.has(l.id) ? "ri-lane changed" : "ri-lane"}>
                  <div className="ri-lane-head">
                    <span className="ri-lane-name">
                      <T {...LANE_TEXT[l.id]} />
                    </span>
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={status}
                        className="ri-chip"
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.3 }}
                      >
                        <i className={`ri-swatch ri-${status}`} aria-hidden />
                        <T {...chip(l.id, status)} />
                      </motion.span>
                    </AnimatePresence>
                  </div>
                  <div className="ri-bar">
                    {barsIn(l, range).map((b) => (
                      <motion.span
                        key={b.step.from}
                        className={`ri-seg ri-${b.step.status}`}
                        initial={false}
                        animate={{ left: `${b.left * 100}%`, width: `${b.width * 100}%` }}
                        transition={{ type: "spring", stiffness: 140, damping: 22 }}
                      />
                    ))}
                    <motion.span
                      className="ri-veil"
                      initial={false}
                      animate={{ left: `${x * 100}%` }}
                      transition={{ type: "spring", stiffness: 160, damping: 24 }}
                    />
                    <motion.span
                      className="ri-cursor"
                      initial={false}
                      animate={{ left: `${x * 100}%` }}
                      transition={{ type: "spring", stiffness: 160, damping: 24 }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ))}
        <div className="ri-axis" aria-hidden>
          {STOPS.filter((l) => inside(range, l)).map((l) => (
            <span key={l} className={l === law ? "ri-tick now" : "ri-tick"} style={{ left: `${fractionIn(range, LAWS[l]) * 100}%` }} />
          ))}
          {yearTicks(range, range === WHOLE ? 10 : 5).map((y) => {
            const at = fractionIn(range, `${y}-01-01`);
            return (
              <span key={y} className={at > 0.96 ? "ri-year end" : "ri-year"} style={{ left: `${at * 100}%` }}>
                {y}
              </span>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={law}
          className="ri-law"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22 }}
        >
          <div className="ri-law-date">
            {formatDate(date, lang)}
            {republican && <span className="ri-law-rep">{formatRepublican(republican, lang)}</span>}
          </div>
          <h4>
            <T {...LAW_TEXT[law].title} />
          </h4>
          <p>
            <T {...LAW_TEXT[law].what} />
          </p>
          <div className="ri-law-rows">
            <span className="ri-law-label">
              <T en="Rows this touches:" ja="この法律にかかわる行：" />
            </span>
            {[...changed].map((id) => {
              const lane = LANES.find((l) => l.id === id)!;
              return (
                <span key={id} className="ri-law-row">
                  {lane.group === "enslaved" || lane.group === "color" ? t(GROUP_TEXT[lane.group]) + t({ en: ": ", ja: "：" }) : ""}
                  <T {...LANE_TEXT[id]} />
                </span>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      <ul className="ri-legend">
        {(Object.keys(STATUS_TEXT) as Status[]).map((s) => (
          <li key={s}>
            <span className={`ri-swatch ri-${s}`} aria-hidden />
            <T {...STATUS_TEXT[s]} />
          </li>
        ))}
      </ul>
      <p className="ri-note">
        <T
          en="Off the right edge: French women first voted on 29 April 1945, in town elections, and in a national election that October. The bars show the law. The freed people of Saint-Domingue and Guadeloupe were equal in law, but they were still bound to work on the plantations."
          ja="右の端の先：フランスの女性がはじめて投票したのは、1945年4月29日の市町村選挙で、国政選挙はその年の10月でした。帯が示すのは法律です。サン＝ドマングとグアドループで解放された人々は、法のうえでは平等でしたが、農園で働くことにしばりつけられたままでした。"
        />
      </p>
    </Stage>
  );
}
