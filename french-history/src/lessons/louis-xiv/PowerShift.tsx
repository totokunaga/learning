import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { ACTORS, CHECKPOINTS, movedAt, powersOf, type ActorId, type PowerId, type RulerId } from "./power";

const ACTOR: Record<ActorId, { name: Bi; icon: string }> = {
  crown: { name: { en: "The crown", ja: "王権" }, icon: "👑" },
  nobles: { name: { en: "Great nobles", ja: "大貴族" }, icon: "🛡️" },
  parlement: { name: { en: "Parlement of Paris (judges)", ja: "パリ高等法院（裁判官）" }, icon: "⚖️" },
  huguenots: { name: { en: "Huguenots", ja: "ユグノー" }, icon: "🏰" },
};

const POWER: Record<PowerId, Bi> = {
  fortresses: { en: "Fortified towns with their own soldiers", ja: "自前の兵を置く要塞都市" },
  armies: { en: "Private armies that can fight the king", ja: "王と戦える私兵" },
  provinces: { en: "Running the provinces", ja: "地方の統治" },
  laws: { en: "Delaying the king's laws", ja: "王の法令を止める力" },
};

const RULER: Record<RulerId, Bi> = {
  marie: { en: "The regent Marie de' Medici, for Louis XIII, age 8", ja: "摂政マリー・ド・メディシス（ルイ13世は8歳）" },
  richelieu: { en: "Cardinal Richelieu, chief minister of Louis XIII", ja: "ルイ13世の宰相リシュリュー枢機卿" },
  mazarin: { en: "Cardinal Mazarin, chief minister for the boy Louis XIV", ja: "少年王ルイ14世の宰相マザラン枢機卿" },
  louis: { en: "Louis XIV himself, with no chief minister", ja: "宰相を置かないルイ14世自身" },
  orleans: { en: "The regent Philippe d'Orléans, for Louis XV, age 5", ja: "摂政オルレアン公フィリップ（ルイ15世は5歳）" },
};

const EVENT: Record<number, { title: Bi; body: Bi }> = {
  1610: {
    title: { en: "A boy king again", ja: "ふたたび少年王" },
    body: {
      en: "Henry IV is killed. Great nobles raise armies against the regent more than once in the next ten years. The Huguenots hold their fortified towns under the Edict of Nantes. Noble governors run the provinces, and the Parlement can delay new laws by refusing to register them.",
      ja: "アンリ4世が暗殺されます。その後10年の間に、大貴族たちは何度も摂政に逆らって兵を挙げました。ユグノーはナントの勅令にもとづいて要塞都市を持っています。地方は貴族の総督が治め、高等法院は新しい法令の登録を拒んで、その実施を遅らせることができました。",
    },
  },
  1629: {
    title: { en: "La Rochelle falls", ja: "ラ・ロシェルの陥落" },
    body: {
      en: "Richelieu, chief minister since 1624, besieges the Huguenot port of La Rochelle for 14 months until it surrenders in October 1628. By the Peace of Alès in 1629, the Huguenots keep their right to worship but lose their fortresses.",
      ja: "1624年から宰相をつとめるリシュリューは、ユグノーの港町ラ・ロシェルを14か月包囲し、1628年10月に降伏させました。1629年のアレスの和議で、ユグノーは礼拝の権利は守りましたが、要塞は失いました。",
    },
  },
  1635: {
    title: { en: "Intendants in every province", ja: "すべての地方に地方長官" },
    body: {
      en: "France goes to war with Spain. To raise money and soldiers, Richelieu keeps royal officials called intendants in the provinces for good. They run justice, police, and taxes, and they answer only to the king, not to the noble governors.",
      ja: "フランスがスペインとの戦争に入ります。お金と兵を集めるため、リシュリューは地方長官（アンタンダン）という王の役人を、地方に常に置くようにしました。彼らは裁判・警察・税を取り仕切り、貴族の総督ではなく王にだけ従いました。",
    },
  },
  1648: {
    title: { en: "The Fronde begins", ja: "フロンドの乱が始まる" },
    body: {
      en: "Louis XIV is 9, and Mazarin governs for his mother, Anne of Austria. The judges of the Parlement of Paris refuse new taxes and demand reforms. The crown gives in and calls back the intendants. In August, Paris rises behind barricades. In January 1649, the queen takes the boy king out of Paris at night.",
      ja: "ルイ14世は9歳で、マザランが母アンヌ・ドートリッシュに代わって政治を行っています。パリ高等法院の裁判官たちは新しい税を拒み、改革を求めました。王権は譲歩し、地方長官を呼び戻します。8月、パリの人々はバリケードを築いて立ち上がりました。1649年1月、母后は少年王を連れて夜のうちにパリを脱出します。",
    },
  },
  1653: {
    title: { en: "The Fronde fails", ja: "フロンドの乱の失敗" },
    body: {
      en: "From 1650, great nobles led by the Prince of Condé fight the crown with their own armies. They fail. Paris, tired of war, welcomes the king back in October 1652, and Mazarin returns in February 1653. The intendants go back to the provinces.",
      ja: "1650年から、コンデ公の率いる大貴族たちが自分の軍で王権と戦いました。しかし失敗します。戦いに疲れたパリは1652年10月に王を迎え入れ、マザランも1653年2月に戻りました。地方長官も地方へ戻ります。",
    },
  },
  1661: {
    title: { en: "Louis rules alone", ja: "ルイの親政" },
    body: {
      en: "Mazarin dies on 9 March 1661. Louis XIV, 22, tells his council he will govern without a chief minister. He keeps great nobles, and even his own brother, out of his council. He picks ministers from less grand families, such as Colbert.",
      ja: "1661年3月9日にマザランが亡くなります。22歳のルイ14世は、宰相を置かずに自ら政治を行うと閣議で告げました。大貴族も、自分の弟さえも閣議に入れず、コルベールのような、それほど身分の高くない家の出身者を大臣に選びました。",
    },
  },
  1673: {
    title: { en: "The parlements must obey", ja: "高等法院も従う" },
    body: {
      en: "Louis orders the parlements to register his laws first. They may complain only afterward. They can no longer delay a law, and every power on this board is now the crown's.",
      ja: "ルイは、高等法院にまず王の法令を登録するよう命じました。不満を述べてよいのは、登録の後だけです。こうして高等法院は法令を止められなくなり、この図の力はすべて王権のものになりました。",
    },
  },
  1715: {
    title: { en: "After the Sun King", ja: "太陽王の後" },
    body: {
      en: "Louis XIV dies on 1 September 1715. His great-grandson Louis XV is 5. Within weeks, the regent gives the Parlement back its right to object before it registers a law. That power will matter again in 1788, as the last lesson shows.",
      ja: "1715年9月1日、ルイ14世が亡くなります。ひ孫のルイ15世は5歳でした。数週間のうちに、摂政は高等法院に、法令を登録する前に異議を述べる権利を返しました。この力は、最後のレッスンで見るように、1788年にふたたび大きな意味を持ちます。",
    },
  },
};

export function PowerShift() {
  const t = useT();
  const [index, setIndex] = useState(0);
  const { year, ruler } = CHECKPOINTS[index]!;
  const moved = movedAt(year);
  const event = EVENT[year]!;
  const crownCount = powersOf("crown", year).length;
  return (
    <div className="lx-power">
      <ol className="lx-years">
        {CHECKPOINTS.map((c, i) => (
          <li key={c.year}>
            <button type="button" className={`lx-year${i === index ? " on" : ""}`} onClick={() => setIndex(i)} aria-current={i === index ? "step" : undefined}>
              {i === index && <motion.span layoutId="lx-year-ring" className="lx-year-ring" />}
              <span>{c.year}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="lx-ruler">
        <T en="Running the crown: " ja="王権を動かす人：" />
        <strong>{t(RULER[ruler])}</strong>
      </div>
      <LayoutGroup>
        <div className="lx-board">
          {ACTORS.map((a) => (
            <section key={a} className={`lx-actor ${a}`}>
              <h4>
                <span aria-hidden>{ACTOR[a].icon}</span> {t(ACTOR[a].name)}
              </h4>
              <div className="lx-chips">
                {powersOf(a, year).map((p) => (
                  <motion.div
                    key={p}
                    layoutId={`lx-${p}`}
                    className={`lx-chip${moved.has(p) ? " moved" : ""}`}
                    transition={{ type: "spring", stiffness: 160, damping: 22 }}
                  >
                    {t(POWER[p])}
                  </motion.div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </LayoutGroup>
      <div className="lx-meter" aria-label={t({ en: `The crown holds ${crownCount} of 4 powers`, ja: `王権が持つ力は4つのうち${crownCount}つ` })}>
        {[0, 1, 2, 3].map((i) => (
          <motion.span key={i} className="lx-meter-cell" initial={false} animate={{ opacity: i < crownCount ? 1 : 0.18 }} />
        ))}
        <span className="lx-meter-text">{t({ en: `The crown holds ${crownCount} of 4`, ja: `王権が持つ力：4つのうち${crownCount}つ` })}</span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={year} className="lx-card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
          <h3>
            {t({ en: `${year}. `, ja: `${year}年　` })}
            {t(event.title)}
          </h3>
          <p>{t(event.body)}</p>
        </motion.div>
      </AnimatePresence>
      <div className="controls">
        <button type="button" className="btn" onClick={() => setIndex(index - 1)} disabled={index === 0}>
          <T en="← Earlier" ja="← 前へ" />
        </button>
        <button type="button" className="btn primary" onClick={() => setIndex(index + 1)} disabled={index === CHECKPOINTS.length - 1}>
          <T en="Later →" ja="次へ →" />
        </button>
      </div>
    </div>
  );
}
