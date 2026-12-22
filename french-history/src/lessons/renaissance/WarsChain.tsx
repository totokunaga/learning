import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FranceMap } from "../../components/FranceMap";
import { project } from "../../components/geo";
import { T, useT, type Bi } from "../../i18n";
import { crownAfter, STEPS, TOWNS, WAR_PLACES, type Day, type Faith, type House, type KingId, type StepId, type TownId, type WarPlaceId } from "./wars";

const STEP_TEXT: Record<StepId, { title: Bi; what: Bi; then: Bi; note?: Bi }> = {
  "henry-ii-dies": {
    title: { en: "Henry II dies after a joust", ja: "アンリ2世が馬上槍試合で死ぬ" },
    what: {
      en: "At a tournament in Paris, a splinter from a lance pierces King Henry II's eye. His son Francis II is 15, and the Catholic Guise family runs the government for him. Francis dies the next year. His brother Charles IX is 10, so their mother, Catherine de' Medici, governs.",
      ja: "パリの馬上槍試合で、折れた槍の破片がアンリ2世の目に刺さりました。息子のフランソワ2世は15歳で、カトリックのギーズ家が代わりに政治を動かします。フランソワは翌年に亡くなり、弟のシャルル9世はまだ10歳だったので、母のカトリーヌ・ド・メディシスが国を治めます。",
    },
    then: {
      en: "With boys on the throne, great noble families fight for control. The Guises lead the Catholics. Some princes of the Bourbon family lead the Protestants.",
      ja: "王が子どもなので、大貴族の家どうしが主導権を争います。ギーズ家はカトリックを、ブルボン家の王族の一部はプロテスタントを率いました。",
    },
  },
  wassy: {
    title: { en: "The massacre at Wassy", ja: "ヴァシーの虐殺" },
    what: {
      en: "Men of the Duke of Guise attack Protestants holding a service in a barn at Wassy, in Champagne. They kill dozens of people. Six weeks earlier, in January 1562, Catherine had allowed Protestant worship outside town walls, hoping to keep the peace.",
      ja: "ギーズ公の部下たちが、シャンパーニュ地方のヴァシーで納屋に集まって礼拝していたプロテスタントを襲い、数十人を殺しました。その6週間前の1562年1月、カトリーヌは平和を保とうと、町の城壁の外でのプロテスタントの礼拝を認めたばかりでした。",
    },
    then: {
      en: "The Protestant leader Louis de Condé calls his followers to arms. It is the first of eight wars between 1562 and 1598.",
      ja: "プロテスタントの指導者コンデ親王ルイが、仲間に武器を取るよう呼びかけます。これが1562年から1598年まで続く8回の戦争の最初です。",
    },
  },
  bartholomew: {
    title: { en: "Saint Bartholomew's Day massacre", ja: "サン・バルテルミの虐殺" },
    what: {
      en: "On 18 August, the Protestant Henry of Navarre marries the king's sister Margaret, a wedding meant to bring peace. Six days later, Catholic killers murder the Protestant leaders who came to Paris for it, starting with Admiral Coligny. Crowds join in, and the killing spreads to about a dozen other cities. Estimates of the dead in all of France range from 5,000 to 30,000.",
      ja: "8月18日、プロテスタントのナヴァール王アンリと国王の妹マルグリットが結婚しました。和平のための結婚でした。6日後、カトリックの襲撃者たちが、結婚式のためにパリに来ていたプロテスタントの指導者たちを、コリニー提督から順に殺し始めます。群衆も加わり、殺りくはほかの10あまりの都市にも広がりました。フランス全体の死者は、5,000人から30,000人まで推定に幅があります。",
    },
    then: {
      en: "Protestants stop trusting the crown. Some Protestant writers now argue that subjects may resist a king who becomes a tyrant, and the wars go on.",
      ja: "プロテスタントは王家を信じなくなりました。王が暴君になれば臣民は抵抗してよい、と論じるプロテスタントの著述家も現れ、戦争は続きます。",
    },
    note: {
      en: "Historians still argue over who decided on the killings. The traditional answer is Catherine de' Medici. Others point to Charles IX himself, to his brother Henry, Duke of Anjou, or to the Guises and the Catholic people of Paris.",
      ja: "誰が殺害を決めたのかは、今も歴史家の間で議論があります。昔からの説ではカトリーヌ・ド・メディシスです。ほかに、シャルル9世自身、弟のアンジュー公アンリ、あるいはギーズ家とパリのカトリックの民衆だとする説もあります。",
    },
  },
  "henry-iii-killed": {
    title: { en: "Henry III is killed", ja: "アンリ3世が暗殺される" },
    what: {
      en: "In December 1588, Henry III had the Duke of Guise, leader of the Catholic League, murdered at Blois. On 1 August 1589, a young monk named Jacques Clément stabs the king at Saint-Cloud, near Paris. Henry III dies the next day with no son.",
      ja: "1588年12月、アンリ3世はカトリック同盟の指導者ギーズ公をブロワで殺させていました。1589年8月1日、ジャック・クレマンという若い修道士が、パリ近くのサン・クルーで王を刺します。アンリ3世は翌日、息子のいないまま亡くなりました。",
    },
    then: {
      en: "The heir to the throne is Henry of Navarre, a Protestant and a Bourbon. The Catholic League and the city of Paris refuse him, and he has to fight for his own kingdom.",
      ja: "王位を継ぐのは、プロテスタントでブルボン家のナヴァール王アンリでした。カトリック同盟とパリの町は彼を認めず、アンリは自分の王国を戦って手に入れなければなりませんでした。",
    },
  },
  conversion: {
    title: { en: "Henry IV becomes Catholic", ja: "アンリ4世がカトリックに改宗する" },
    what: {
      en: "In the basilica of Saint-Denis, Henry IV formally gives up the Protestant faith. Most of his subjects are Catholic, and he cannot win Paris without them.",
      ja: "サン・ドニ大聖堂で、アンリ4世は正式にプロテスタントの信仰を捨てました。臣民の大部分はカトリックで、彼らの支持がなければパリを手に入れられなかったからです。",
    },
    then: {
      en: "Catholic towns open their gates. Henry is crowned at Chartres in February 1594, because the League still holds Reims, and he enters Paris in March.",
      ja: "カトリックの町が次々と門を開きます。カトリック同盟がまだランスを押さえていたので、アンリは1594年2月にシャルトルで戴冠し、3月にパリへ入りました。",
    },
  },
  nantes: {
    title: { en: "The Edict of Nantes", ja: "ナントの勅令" },
    what: {
      en: "Henry IV signs the Edict of Nantes. France stays Catholic, and Catholic worship returns everywhere. Protestants may worship in named towns and places, but not in Paris or within about 20 km of it. They may hold any public office. For eight years they keep 150 places of refuge, 51 of them strongholds with their own soldiers.",
      ja: "アンリ4世はナントの勅令に署名しました。フランスはカトリックの国のままで、カトリックの礼拝はどこでも再開されます。プロテスタントは、指定された町や場所で礼拝できますが、パリとその周り約20 kmではできません。どんな公職にもつくことができます。また8年間、150の避難地を持つことが認められ、そのうち51は自分たちの兵が守る要塞でした。",
    },
    then: {
      en: "The Wars of Religion end. Two faiths now live side by side in one kingdom under one law, which was rare in Europe at the time.",
      ja: "宗教戦争が終わりました。1つの王国の中で、2つの信仰が同じ法のもとに共存することになったのです。当時のヨーロッパでは珍しいことでした。",
    },
  },
  ravaillac: {
    title: { en: "Henry IV is assassinated", ja: "アンリ4世が暗殺される" },
    what: {
      en: "François Ravaillac, a Catholic fanatic, stabs Henry IV while the king's coach is stuck in traffic on the rue de la Ferronnerie in Paris.",
      ja: "カトリックの狂信者フランソワ・ラヴァイヤックが、パリのフェロヌリー通りで渋滞で止まっていた馬車の中のアンリ4世を刺しました。",
    },
    then: {
      en: "Once again a boy is king. Louis XIII is 8, and his mother, Marie de' Medici, governs for him. The next lesson starts here.",
      ja: "また子どもが王になります。ルイ13世は8歳で、母のマリー・ド・メディシスが代わりに国を治めます。次のレッスンはここから始まります。",
    },
  },
};

const KING: Record<KingId, Bi> = {
  "henry-ii": { en: "Henry II", ja: "アンリ2世" },
  "francis-ii": { en: "Francis II", ja: "フランソワ2世" },
  "charles-ix": { en: "Charles IX", ja: "シャルル9世" },
  "henry-iii": { en: "Henry III", ja: "アンリ3世" },
  "henry-iv": { en: "Henry IV", ja: "アンリ4世" },
  "louis-xiii": { en: "Louis XIII", ja: "ルイ13世" },
};

const HOUSE: Record<House, Bi> = { valois: { en: "Valois", ja: "ヴァロワ朝" }, bourbon: { en: "Bourbon", ja: "ブルボン朝" } };
const FAITH: Record<Faith, Bi> = { catholic: { en: "Catholic", ja: "カトリック" }, protestant: { en: "Protestant", ja: "プロテスタント" } };

const PLACE_NAME: Record<WarPlaceId, Bi> = {
  paris: { en: "Paris", ja: "パリ" },
  wassy: { en: "Wassy", ja: "ヴァシー" },
  "saint-cloud": { en: "Saint-Cloud", ja: "サン・クルー" },
  "saint-denis": { en: "Saint-Denis", ja: "サン・ドニ" },
  nantes: { en: "Nantes", ja: "ナント" },
};

const TOWN_NAME: Record<TownId, Bi> = {
  "la-rochelle": { en: "La Rochelle", ja: "ラ・ロシェル" },
  montauban: { en: "Montauban", ja: "モントーバン" },
  nimes: { en: "Nîmes", ja: "ニーム" },
  montpellier: { en: "Montpellier", ja: "モンペリエ" },
  saumur: { en: "Saumur", ja: "ソミュール" },
  sancerre: { en: "Sancerre", ja: "サンセール" },
  castres: { en: "Castres", ja: "カストル" },
  paris: { en: "Paris", ja: "パリ" },
  rouen: { en: "Rouen", ja: "ルーアン" },
  toulouse: { en: "Toulouse", ja: "トゥールーズ" },
  lyon: { en: "Lyon", ja: "リヨン" },
  reims: { en: "Reims", ja: "ランス" },
};

/** Where a town's name sits next to its marker, when the default spot on the right would collide with a neighbor. */
const LABEL_AT: Partial<Record<TownId, "left" | "below" | "above">> = { toulouse: "left", castres: "below", nimes: "above" };

function townLabel(id: TownId, x: number, y: number) {
  const at = LABEL_AT[id];
  if (at === "left") return { x: x - 8, y: y + 4, textAnchor: "end" as const };
  if (at === "below") return { x, y: y + 17, textAnchor: "middle" as const };
  if (at === "above") return { x, y: y - 9, textAnchor: "middle" as const };
  return { x: x + 8, y: y + 4, textAnchor: "start" as const };
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const formatDay = (day: Day, exact: boolean): Bi =>
  exact
    ? { en: `${day.d} ${MONTHS[day.m - 1]} ${day.y}`, ja: `${day.y}年${day.m}月${day.d}日` }
    : { en: `${MONTHS[day.m - 1]} ${day.y}`, ja: `${day.y}年${day.m}月` };

const at = (p: WarPlaceId) => project(WAR_PLACES[p]);

function WarMap({ index }: { index: number }) {
  const t = useT();
  const step = STEPS[index]!;
  const [x, y] = at(step.place);
  return (
    <FranceMap label={{ en: "Map of France with Protestant and Catholic towns and the place of each event", ja: "プロテスタントとカトリックの町、そして各事件の場所を示したフランスの地図" }}>
      {TOWNS.map((town) => {
        const [tx, ty] = project(town.at);
        const hidden = Math.hypot(tx - x, ty - y) < 24;
        return (
          <g key={town.id} className={`rn-town ${town.side}`}>
            {town.side === "protestant" ? <rect x={tx - 5} y={ty - 5} width={10} height={10} /> : <circle cx={tx} cy={ty} r={5} />}
            {!hidden && <text {...townLabel(town.id, tx, ty)}>{t(TOWN_NAME[town.id])}</text>}
          </g>
        );
      })}
      {STEPS.slice(1).map((s, i) => {
        const [x1, y1] = at(STEPS[i]!.place);
        const [x2, y2] = at(s.place);
        return (
          <motion.line
            key={s.id}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            className="rn-trail"
            initial={false}
            animate={{ pathLength: i + 1 <= index ? 1 : 0, opacity: i + 1 <= index ? 1 : 0 }}
            transition={{ duration: 0.7, ease: "easeInOut" }}
          />
        );
      })}
      {[...new Set(STEPS.slice(0, index).map((s) => s.place))]
        .filter((p) => p !== step.place)
        .map((p) => {
          const [px, py] = at(p);
          const crowded = Math.hypot(px - x, py - y) < 30;
          return (
            <motion.g key={p} className="rn-visited" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <circle cx={px} cy={py} r={4} />
              {!crowded && (
                <text x={px} y={py + 16} textAnchor="middle">
                  {t(PLACE_NAME[p])}
                </text>
              )}
            </motion.g>
          );
        })}
      <motion.g initial={false} animate={{ x, y }} transition={{ type: "spring", stiffness: 90, damping: 16 }}>
        <motion.circle
          r={10}
          className="rn-pulse"
          animate={{ scale: [1, 2.4], opacity: [0.7, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
        />
        <circle r={7} className="rn-here" />
        <text className="rn-here-label" x={0} y={28} textAnchor="middle">
          {t(PLACE_NAME[step.place])}
        </text>
      </motion.g>
    </FranceMap>
  );
}

export function WarsChain() {
  const t = useT();
  const [index, setIndex] = useState(0);
  const step = STEPS[index]!;
  const text = STEP_TEXT[step.id];
  const crown = crownAfter(step);
  return (
    <div className="rn-wars">
      <ol className="rn-chain">
        {STEPS.map((s, i) => (
          <li key={s.id}>
            <button type="button" className={`rn-node${i === index ? " on" : ""}${i < index ? " past" : ""}`} onClick={() => setIndex(i)} aria-current={i === index ? "step" : undefined}>
              {i === index && <motion.span layoutId="rn-node-ring" className="rn-node-ring" />}
              <span className="rn-node-year">{s.day.y}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="rn-wars-body">
        <div className="rn-wars-map">
          <WarMap index={index} />
          <ul className="rn-legend">
            <li>
              <span className="rn-swatch protestant square" /> <T en="Protestant stronghold" ja="プロテスタントの拠点" />
            </li>
            <li>
              <span className="rn-swatch catholic" /> <T en="Catholic city" ja="カトリックの都市" />
            </li>
          </ul>
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={step.id}
            className="rn-card"
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.25 }}
          >
            <div className="rn-card-date">{t(formatDay(step.day, step.exact))}</div>
            <h3>{t(text.title)}</h3>
            <p>{t(text.what)}</p>
            <div className="rn-arrow" aria-hidden>
              ↓
            </div>
            <p className="rn-then">
              <strong>
                <T en="What it led to. " ja="その結果、" />
              </strong>
              {t(text.then)}
            </p>
            {text.note && <p className="rn-note">{t(text.note)}</p>}
            <div className={`rn-crown ${crown.faith}`}>
              <span aria-hidden>👑</span>
              <span>
                <T en="King now: " ja="この時の王：" />
                <strong>{t(KING[crown.king])}</strong>
                {t({ en: `, age ${crown.age}`, ja: `（${crown.age}歳）` })}
                {" · "}
                {t(HOUSE[crown.house])}
                {" · "}
                {t(FAITH[crown.faith])}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="controls">
        <button type="button" className="btn" onClick={() => setIndex(index - 1)} disabled={index === 0}>
          <T en="← Earlier" ja="← 前へ" />
        </button>
        <button type="button" className="btn primary" onClick={() => setIndex(index + 1)} disabled={index === STEPS.length - 1}>
          <T en="What happened next →" ja="次に起きたこと →" />
        </button>
        <span className="rn-count">
          {index + 1} / {STEPS.length}
        </span>
      </div>
    </div>
  );
}
