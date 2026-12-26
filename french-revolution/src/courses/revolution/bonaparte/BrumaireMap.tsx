import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { formatDate, formatRepublican, toRepublican } from "../../../geo/dates";
import { PARIS_VERSAILLES } from "../../../geo/views";
import { GeoMap, Label, Tinted, useGeo, type Tone } from "../../../components/GeoMap";
import { Stage, useTicker } from "../../../components/ui";
import { MOMENTS, SPOTS, clock, timeOfDay, type Hall, type Moment, type MomentId, type Spot } from "./brumaire";

type Text = { title: Bi; what: Bi; why: Bi; quote?: string };

const TEXT: Record<MomentId, Text> = {
  ancientsVote: {
    title: { en: "The Ancients vote to leave Paris", ja: "元老会がパリを離れると決める" },
    what: {
      en: "Called to the Tuileries before daylight, the Council of Ancients votes to move both councils to the palace of Saint-Cloud, west of Paris, and to sit there no earlier than noon the next day. It also gives Bonaparte command of the troops in Paris. The reason given is a Jacobin plot, but that was a pretext.",
      ja: "夜明け前にテュイルリーに呼び集められた元老会は、2つの議会をパリの西にあるサン＝クルー宮殿へ移し、そこで翌日の正午より前には開かないと決めます。そしてボナパルトにパリの軍隊の指揮をまかせます。理由はジャコバン派の陰謀だとされましたが、それは口実でした。",
    },
    why: {
      en: "The Constitution of Year III let the Ancients move the councils. At Saint-Cloud the deputies would be far from the crowds of Paris and surrounded by soldiers.",
      ja: "共和暦3年憲法は、元老会が議会の場所を移すことを認めていました。サン＝クルーなら、議員たちはパリの群衆から遠く、まわりは兵士ばかりになります。",
    },
  },
  command: {
    title: { en: "Bonaparte takes command", ja: "ボナパルトが指揮をとる" },
    what: {
      en: "Bonaparte rides from his house to the Tuileries with his officers and accepts the command before the Ancients. To a messenger from Barras he says, in the best-known account of the scene: \"What have you done with the France I left you so brilliant?\"",
      ja: "ボナパルトは将校たちを連れて自宅からテュイルリーへ向かい、元老会の前で指揮をひき受けます。いちばんよく知られた記録によれば、彼はバラスの使いの者にこう言いました。「わたしがあれほど輝かしい姿で残していったフランスを、きみたちはどうしてしまったのか」",
    },
    why: {
      en: "The Directory had lost battles and was short of money. Bonaparte presented himself as the man who had won while it failed.",
      ja: "総裁政府は戦いに負け、お金にも困っていました。ボナパルトは、政府が失敗するあいだも勝ちつづけた人物として、自分を印象づけたのです。",
    },
    quote: "Qu'avez-vous fait de cette France que je vous ai laissée si brillante ?",
  },
  adjourned: {
    title: { en: "Lucien silences the Five Hundred", ja: "リュシアンが五百人会をだまらせる" },
    what: {
      en: "At the Palais Bourbon, Lucien Bonaparte, the president of the Council of Five Hundred and Napoleon's younger brother, reads out the Ancients' decree and closes the sitting before anyone can debate it.",
      ja: "ブルボン宮では、五百人会の議長でナポレオンの弟のリュシアン・ボナパルトが元老会の決定を読み上げ、だれも議論できないうちに会議を閉じます。",
    },
    why: {
      en: "The constitution made the Ancients' decision to move the councils final. Lucien's place in the chair gave the plotters a man inside the council most likely to resist.",
      ja: "憲法は、議会を移すという元老会の決定をくつがえせないものと定めていました。いちばん抵抗しそうな議会の議長席に、陰謀の仲間リュシアンが座っていたのです。",
    },
  },
  resignations: {
    title: { en: "The Directory empties", ja: "総裁政府が空になる" },
    what: {
      en: "At the Luxembourg Palace, Talleyrand and Admiral Bruix bring Barras a letter of resignation, and he signs it. Sieyès and Roger Ducos, who are in the plot, have already resigned. The other two Directors, Gohier and Moulin, refuse, and General Moreau's soldiers keep them inside.",
      ja: "総裁政府が置かれたリュクサンブール宮殿で、タレーランとブリュイ提督がバラスに辞表を持ってきて、バラスはそれに署名します。陰謀に加わっていたシエイエスとロジェ・デュコはすでに辞めていました。残る2人の総裁、ゴイエとムーランは辞任を拒みますが、モロー将軍の兵士に宮殿から出られないようにされます。",
    },
    why: {
      en: "With only two Directors left, and both of them shut in, the Republic had no working government by the evening of the first day.",
      ja: "総裁は2人しか残らず、その2人も閉じこめられたので、1日目の夕方には共和国に動いている政府がなくなっていました。",
    },
  },
  opening: {
    title: { en: "Saint-Cloud, surrounded by troops", ja: "兵士に囲まれたサン＝クルー" },
    what: {
      en: "The councils meet at Saint-Cloud: the Ancients in the Galerie d'Apollon, the Five Hundred in the Orangerie. Many deputies now suspect a coup, and the Five Hundred spend hours swearing, one by one, to uphold the Constitution of Year III.",
      ja: "2つの議会がサン＝クルーで開かれます。元老会はアポロンの間、五百人会はオランジュリー（温室の建物）です。多くの議員はもうクーデタだと気づいていて、五百人会は何時間もかけて、1人ずつ共和暦3年憲法を守ると誓います。",
    },
    why: {
      en: "The halls were not ready until early afternoon. The delay gave the deputies time to talk, and the plotters lost the speed they had counted on.",
      ja: "議場の準備は午後のはじめまで整いませんでした。そのあいだに議員たちは話し合う時間を得て、陰謀の側はあてにしていた速さを失いました。",
    },
  },
  speech: {
    title: { en: "A speech goes wrong", ja: "演説の失敗" },
    what: {
      en: "Impatient, Bonaparte walks into the Ancients and makes a rambling, threatening speech. Deputies interrupt him and ask for the names of the plotters he talks about.",
      ja: "待ちきれなくなったボナパルトは元老会に入り、まとまりのない、おどすような演説をします。議員たちは話をさえぎり、彼の言う陰謀の首謀者の名前を言うよう求めます。",
    },
    why: {
      en: "Bonaparte was used to giving orders to soldiers, not to arguing with an assembly.",
      ja: "ボナパルトは兵士に命令することには慣れていましたが、議会で議論することには慣れていませんでした。",
    },
  },
  orangerie: {
    title: { en: "\"Outlaw him!\"", ja: "「法の保護の外に置け！」" },
    what: {
      en: "He walks into the Orangerie with a few grenadiers. Deputies rush at him shouting \"Hors la loi!\", \"Outlaw him!\" Grenadiers pull the shaken general out of the crowd.",
      ja: "彼は数人の擲弾兵を連れてオランジュリーに入ります。議員たちが「オール・ラ・ロワ（法の保護の外に置け）！」と叫んで彼につめ寄ります。擲弾兵たちが、動揺した将軍を人ごみから引っぱり出します。",
    },
    why: {
      en: "An outlaw could be put to death without trial. The same vote had sent Robespierre to the guillotine on 10 Thermidor, five years before.",
      ja: "法の保護の外に置かれた者は、裁判なしで処刑できました。5年前のテルミドール10日には、同じ決議によってロベスピエールがギロチンに送られています。",
    },
    quote: "Hors la loi !",
  },
  insignia: {
    title: { en: "Lucien refuses the vote", ja: "リュシアンが採決を拒む" },
    what: {
      en: "The deputies demand a vote to outlaw the general. Lucien hands the chair to another deputy, takes it back, and then lays down his president's insignia rather than put the motion. Grenadiers escort him out of the hall.",
      ja: "議員たちは将軍を法の保護の外に置く採決を求めます。リュシアンは議長席をほかの議員にゆずり、また取りもどし、採決にかけるかわりに議長のしるしを置いてしまいます。擲弾兵たちが彼を議場の外へ連れ出します。",
    },
    why: {
      en: "Only the president could put a motion to the vote. As long as Lucien refused, the outlawry could not pass.",
      ja: "動議を採決にかけられるのは議長だけでした。リュシアンが拒みつづけるかぎり、その決議は成立しなかったのです。",
    },
  },
  harangue: {
    title: { en: "Lucien speaks to the soldiers", ja: "リュシアンが兵士に語りかける" },
    what: {
      en: "Outside, Lucien mounts a horse and speaks to the guard of the councils. A few deputies armed with daggers, he says, brigands surely paid by England, are terrorizing the rest. Later accounts add that he held a sword to his brother's chest and swore to kill him if he ever harmed liberty.",
      ja: "外に出たリュシアンは馬に乗り、議会の護衛兵に語りかけます。短剣を持った少数の議員、きっとイギリスに金をもらった悪党どもが、ほかの議員をおどしているのだ、と。のちの記録では、彼は兄の胸に剣を向け、兄が自由をそこなうことがあれば自分が刺し殺すと誓ったとも伝えられています。",
    },
    why: {
      en: "This guard served the councils, not the general, and it hesitated. But coming from the council's own president, the order to clear the hall looked lawful.",
      ja: "この護衛兵は将軍ではなく議会に仕える兵士で、ためらっていました。けれども議会の議長自身からの命令なら、議場から人を出すことも合法に見えたのです。",
    },
    quote: "ces audacieux brigands, sans doute soldés par l'Angleterre",
  },
  cleared: {
    title: { en: "The hall is cleared", ja: "議場からの追い出し" },
    what: {
      en: "To the beat of drums, Joachim Murat leads grenadiers into the Orangerie with bayonets lowered. The deputies flee, some through the windows into the park.",
      ja: "太鼓の音とともに、ジョアシャン・ミュラが銃剣をかまえた擲弾兵を率いてオランジュリーに入ります。議員たちは逃げ出し、窓から庭へ飛び出す者もいました。",
    },
    why: {
      en: "Since 1789 crowds had forced assemblies to act. This time the army did it, and against an elected council.",
      ja: "1789年から、議会を動かしてきたのは群衆でした。今回それをしたのは軍で、しかも選挙で選ばれた議会に対してでした。",
    },
  },
  rump: {
    title: { en: "A few dozen deputies vote", ja: "数十人の議員による採決" },
    what: {
      en: "That evening Lucien gathers the deputies he can find: 25 or 30 by the historian Alphonse Aulard's count, fewer than a hundred by others. With the Ancients, they end the Directory, expel 61 deputies, and name three provisional consuls: Bonaparte, Sieyès, and Roger Ducos.",
      ja: "その夜、リュシアンは見つけられるだけの議員を集めます。歴史家アルフォンス・オラールの数え方では25人か30人、ほかの記録では100人足らずです。彼らは元老会とともに総裁政府を終わらせ、61人の議員を追放し、ボナパルト、シエイエス、ロジェ・デュコの3人を臨時の統領に任命します。",
    },
    why: {
      en: "The plotters wanted the coup to look lawful, so they needed a vote of the councils, even a vote of a few.",
      ja: "陰謀の側はクーデタを合法に見せたかったので、たとえ少人数でも議会の採決が必要だったのです。",
    },
  },
  oath: {
    title: { en: "The consuls swear", ja: "統領たちの宣誓" },
    what: {
      en: "In the early hours of 11 November, the three consuls take their oath in the Orangerie. Two committees of 25 deputies, one from each council, are left to write a new constitution with them.",
      ja: "11月11日の明け方、3人の統領がオランジュリーで宣誓します。新しい憲法を統領たちと作るため、それぞれの議会から25人ずつの委員会が残されます。",
    },
    why: {
      en: "Sieyès expected to write that constitution. Within five weeks Bonaparte had made it his own.",
      ja: "シエイエスは自分がその憲法を書くつもりでした。ところが5週間のうちに、ボナパルトはそれを自分のための憲法にしてしまいます。",
    },
  },
};

const SPOT_NAMES: Record<Spot, Bi> = {
  victoire: { en: "Bonaparte's house", ja: "ボナパルトの家" },
  tuileries: { en: "Tuileries: the Ancients", ja: "テュイルリー：元老会" },
  palaisBourbon: { en: "Palais Bourbon: the Five Hundred", ja: "ブルボン宮：五百人会" },
  luxembourg: { en: "Luxembourg: the Directory", ja: "リュクサンブール：総裁政府" },
  saintCloud: { en: "Saint-Cloud", ja: "サン＝クルー" },
};

/** 18 Brumaire Year VIII and the next day, the two days of the coup. */
const DAYS = { 18: "1799-11-09", 19: "1799-11-10" } as const;

export function BrumaireMap() {
  const t = useT();
  const lang = useLang();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = MOMENTS.length - 1;
  const now = MOMENTS[index]!;
  const text = TEXT[now.id];
  const go = (i: number) => setIndex(Math.max(0, Math.min(last, i)));

  useTicker(playing, 3500, () => {
    if (index >= last) return setPlaying(false);
    go(index + 1);
  });

  const date = now.hour >= 24 ? "1799-11-11" : DAYS[now.day];

  return (
    <Stage
      title={{ en: "18 and 19 Brumaire, hour by hour", ja: "ブリュメール18日と19日、時間を追って" }}
      hint={{ en: "Step through the two days. Watch where Bonaparte and Lucien are, and what happens to the Five Hundred.", ja: "2日間を1つずつ進めてみましょう。ボナパルトとリュシアンがどこにいて、五百人会がどうなるかを見てください。" }}
    >
      <div className="bo-brumaire-box">
        <div className="bo-brumaire">
          <div className="bo-map">
            <GeoMap
              view={PARIS_VERSAILLES}
              label={{ en: "Map of Paris and Saint-Cloud during the coup", ja: "クーデタのときのパリとサン＝クルーの地図" }}
              credit={{ en: "Places from the accounts of Alphonse Aulard (1921) and J. B. Morton (1948)", ja: "場所はアルフォンス・オラール（1921年）とJ・B・モートン（1948年）の記述による" }}
            >
              <Places now={now} />
            </GeoMap>
            <div className="bo-key" aria-hidden>
              <span className="bo-key-item napoleon">
                <i>N</i> <T en="Napoleon Bonaparte" ja="ナポレオン・ボナパルト" />
              </span>
              <span className="bo-key-item lucien">
                <i>L</i> <T en="Lucien Bonaparte" ja="リュシアン・ボナパルト" />
              </span>
            </div>
          </div>

          <div className="bo-side">
            <div className="bo-when">
              <Clock moment={now} />
              <div>
                <div className="bo-day">
                  {formatRepublican(toRepublican(date)!, lang)}
                  <span>{formatDate(date, lang)}</span>
                </div>
                <div className="bo-time">
                  <T en={`About ${timeOfDay(now)}`} ja={`${timeOfDay(now)}ごろ`} />
                </div>
              </div>
            </div>
            <div className="bo-card" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={now.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  <h3>{t(text.title)}</h3>
                  <p>{t(text.what)}</p>
                  {text.quote && (
                    <p className="bo-quote" lang="fr">
                      {text.quote}
                    </p>
                  )}
                  <p className="bo-why">{t(text.why)}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <HallDots hall={now.hall} />
          </div>
        </div>
      </div>

      <Hours index={index} onPick={(i) => (setPlaying(false), go(i))} />
      <div className="controls">
        <button type="button" className="btn" onClick={() => (setPlaying(false), go(index - 1))} disabled={index === 0}>
          <T en="◀ Earlier" ja="◀ 前へ" />
        </button>
        <button type="button" className="btn primary" onClick={() => (playing ? setPlaying(false) : (index >= last && setIndex(0), setPlaying(true)))}>
          {playing ? <T en="Pause" ja="一時停止" /> : <T en="▶ Play" ja="▶ 再生" />}
        </button>
        <button type="button" className="btn" onClick={() => (setPlaying(false), go(index + 1))} disabled={index === last}>
          <T en="Later ▶" ja="次へ ▶" />
        </button>
      </div>
      <p className="bo-source">
        <T
          en="The times are approximate. Accounts of the coup differ by up to an hour or two, and the oath of the consuls is put at 2 a.m. by some and 4 a.m. by others."
          ja="時刻はおおよそです。記録によって1〜2時間ずれることがあり、統領たちの宣誓は午前2時とも4時ともいわれます。"
        />
      </p>
    </Stage>
  );
}

function Places({ now }: { now: Moment }) {
  const { project, px } = useGeo();
  const reduce = useReducedMotion();
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 60, damping: 14 };
  const token = (spot: Spot, tone: Tone, letter: string, dx: number) => {
    const [x, y] = project(SPOTS[spot]);
    return (
      <Tinted tone={tone} className="bo-token">
        <motion.g initial={false} animate={{ x: x + dx * px, y: y - 16 * px }} transition={spring}>
          <circle r={9 * px} strokeWidth={2 * px} />
          <text fontSize={11 * px} textAnchor="middle" dominantBaseline="central">
            {letter}
          </text>
        </motion.g>
      </Tinted>
    );
  };
  return (
    <g>
      {(Object.keys(SPOTS) as Spot[]).map((s) => {
        const [x, y] = project(SPOTS[s]);
        const on = s === now.at;
        return (
          <Tinted key={s} tone={on ? "accent" : "muted"}>
            <circle className="geo-pin" cx={x} cy={y} r={(on ? 6 : 4) * px} strokeWidth={1.5 * px} />
          </Tinted>
        );
      })}
      <Label at={SPOTS.saintCloud} text={SPOT_NAMES.saintCloud} anchor="end" dx={-10} dy={12} size={12} weight={now.at === "saintCloud" ? 700 : 500} tone={now.at === "saintCloud" ? "accent" : "text"} />
      {now.at !== "saintCloud" && <Label at={SPOTS[now.at]} text={SPOT_NAMES[now.at]} anchor="middle" dy={20} size={12} weight={700} tone="accent" />}
      {now.lucien && token(now.lucien, "accent-2", "L", 11)}
      {token(now.bonaparte, "warn", "N", -11)}
    </g>
  );
}

function Clock({ moment }: { moment: Moment }) {
  const { angle, pm, nextDay } = clock(moment);
  return (
    <svg className={pm ? "bo-clock pm" : "bo-clock"} viewBox="-30 -30 60 60" aria-hidden>
      <circle r={27} className="bo-clock-face" />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} y1={-24} y2={i % 3 ? -21.5 : -19} transform={`rotate(${i * 30})`} />
      ))}
      <motion.line className="bo-clock-hand" y1={3} y2={-17} initial={false} animate={{ rotate: angle }} transition={{ type: "spring", stiffness: 70, damping: 15 }} />
      <circle r={2.5} className="bo-clock-pin" />
      {nextDay && <circle r={27} className="bo-clock-night" />}
    </svg>
  );
}

/** 100 dots, one per five of the 500 seats. The rump shows Aulard's 25 or 30 as solid dots and the "fewer than a hundred" of others as outlines. */
function HallDots({ hall }: { hall: Hall }) {
  const reduce = useReducedMotion();
  const label: Record<Hall, Bi> = {
    closed: { en: "The Five Hundred have not yet met at Saint-Cloud.", ja: "五百人会はまだサン＝クルーで開かれていません。" },
    sitting: { en: "The Five Hundred in session.", ja: "会議中の五百人会。" },
    uproar: { en: "Uproar in the hall.", ja: "議場は大さわぎです。" },
    cleared: { en: "The hall is empty.", ja: "議場は空になりました。" },
    rump: { en: "The night sitting: 25 or 30 deputies, or fewer than 100.", ja: "夜の会議：25〜30人、または100人足らず。" },
  };
  const t = useT();
  return (
    <div className="bo-hall">
      <div className="bo-hall-title">
        <T en="The Orangerie, one dot for every 5 seats" ja="オランジュリー（1つの点が5議席）" />
      </div>
      <div className={`bo-dots ${hall}`} aria-hidden>
        {Array.from({ length: 100 }, (_, i) => {
          const state = hall === "closed" ? "off" : hall === "cleared" ? "gone" : hall === "rump" ? (i < 6 ? "on" : i < 20 ? "maybe" : "gone") : "on";
          const shake = hall === "uproar" && !reduce;
          return (
            <motion.span
              key={i}
              className={`bo-dot ${state}`}
              initial={false}
              animate={
                state === "gone"
                  ? { opacity: 0.12, scale: 0.6, y: reduce ? 0 : 6 }
                  : shake
                    ? { opacity: 1, scale: 1, x: [0, (i % 3) - 1, 0], y: [0, ((i * 7) % 3) - 1, 0] }
                    : { opacity: 1, scale: 1, x: 0, y: 0 }
              }
              transition={shake ? { duration: 0.35, repeat: Infinity, delay: (i % 10) * 0.03 } : { duration: 0.5, delay: (i % 20) * 0.015 }}
            />
          );
        })}
      </div>
      <div className="bo-hall-label">{t(label[hall])}</div>
    </div>
  );
}

/** Two short time axes, one per day, with a dot for each moment at its hour. */
function Hours({ index, onPick }: { index: number; onPick: (i: number) => void }) {
  const t = useT();
  const lang = useLang();
  const axes = [
    { day: 18 as const, from: 6, to: 14 },
    { day: 19 as const, from: 12, to: 27 },
  ];
  return (
    <div className="bo-hours">
      {axes.map(({ day, from, to }) => (
        <div key={day} className="bo-hours-row">
          <span className="bo-hours-day">{formatRepublican(toRepublican(DAYS[day])!, lang)}</span>
          <div className="bo-hours-track">
            {Array.from({ length: to - from + 1 }, (_, k) => from + k)
              .filter((h) => h % 2 === 0)
              .map((h) => (
                <span key={h} className="bo-hours-tick" style={{ left: `${((h - from) / (to - from)) * 100}%` }}>
                  {String(h % 24).padStart(2, "0")}
                </span>
              ))}
            {MOMENTS.map((m, i) =>
              m.day !== day ? null : (
                <button
                  key={m.id}
                  type="button"
                  className={i === index ? "bo-hours-dot now" : i < index ? "bo-hours-dot past" : "bo-hours-dot"}
                  style={{ left: `${((m.hour - from) / (to - from)) * 100}%` }}
                  aria-label={`${timeOfDay(m)} ${t(TEXT[m.id].title)}`}
                  aria-pressed={i === index}
                  onClick={() => onPick(i)}
                />
              ),
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
