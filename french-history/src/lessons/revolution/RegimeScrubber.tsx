import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { END, EVENTS, lastEventAt, monthOf, REGIMES, regimeAt, START, yearOf, type EventId, type Executive, type Month, type RegimeId } from "./regimes";

const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const monthName = (m: Month): Bi => ({ en: `${MONTHS_EN[monthOf(m) - 1]} ${yearOf(m)}`, ja: `${yearOf(m)}年${monthOf(m)}月` });
const dayName = (m: Month, day: number): Bi => ({ en: `${day} ${MONTHS_EN[monthOf(m) - 1]} ${yearOf(m)}`, ja: `${yearOf(m)}年${monthOf(m)}月${day}日` });

const REGIME: Record<RegimeId, { name: Bi; body: Bi; laws: Bi }> = {
  estates: {
    name: { en: "The Estates-General", ja: "全国三部会" },
    body: {
      en: "Louis XVI still rules as an absolute king. The three estates meet at Versailles for the first time since 1614, each in its own hall.",
      ja: "ルイ16世は、まだ絶対君主として国を治めています。3つの身分が1614年以来はじめてヴェルサイユに集まり、それぞれ別の広間で会議を開きます。",
    },
    laws: { en: "The king. The estates can only advise.", ja: "王。三部会は意見を述べるだけです。" },
  },
  "national-assembly": {
    name: { en: "The National Assembly", ja: "国民議会" },
    body: {
      en: "On 17 June 1789, the Third Estate names itself the National Assembly. Clergy and nobles join it, and it sets out to write a constitution. The king keeps his throne, but he has lost the power to make laws alone.",
      ja: "1789年6月17日、第三身分は自分たちを国民議会と名のりました。聖職者や貴族も加わり、憲法づくりを始めます。王は王位にとどまりますが、ひとりで法律をつくる力を失いました。",
    },
    laws: { en: "The National Assembly", ja: "国民議会" },
  },
  constitutional: {
    name: { en: "A constitutional monarchy", ja: "立憲君主政" },
    body: {
      en: "The Constitution of 1791 is in force. A newly elected Legislative Assembly makes the laws. The king chooses his ministers and can delay a law with his veto, but he cannot block it for good.",
      ja: "1791年憲法が施行されました。新しく選ばれた立法議会が法律をつくります。王は大臣を選び、拒否権で法律を遅らせることはできますが、ずっと止めておくことはできません。",
    },
    laws: { en: "The Legislative Assembly", ja: "立法議会" },
  },
  convention: {
    name: { en: "The king falls, a republic begins", ja: "王政が倒れ、共和政が始まる" },
    body: {
      en: "After 10 August 1792, the king is suspended and locked up. A new assembly, the National Convention, is elected by almost all adult men and declares a republic. Six ministers run the daily work of government.",
      ja: "1792年8月10日のあと、王は権限を止められ、閉じこめられました。ほぼすべての成人男性の投票で新しい議会、国民公会が選ばれ、共和政を宣言します。日々の政治は6人の大臣が動かします。",
    },
    laws: { en: "The National Convention", ja: "国民公会" },
  },
  terror: {
    name: { en: "The Terror", ja: "恐怖政治" },
    body: {
      en: "With war on the borders and revolts inside France, the Convention makes terror \"the order of the day.\" The 12 members of the Committee of Public Safety run the war and the government. Revolutionary courts send thousands to the guillotine.",
      ja: "国境では戦争が、国内では反乱が続くなか、国民公会は「恐怖を日程に」のせることを決めました。公安委員会の12人が戦争と政治を動かし、革命裁判所は何千人もの人をギロチンに送ります。",
    },
    laws: { en: "The National Convention", ja: "国民公会" },
  },
  thermidor: {
    name: { en: "After Robespierre", ja: "ロベスピエールのあと" },
    body: {
      en: "Robespierre and his allies are guillotined in July 1794. The Convention cuts back the committees' powers, frees many prisoners, and writes a new constitution.",
      ja: "1794年7月、ロベスピエールとその仲間がギロチンにかけられました。国民公会は委員会の力を弱め、多くの囚人を釈放し、新しい憲法をつくります。",
    },
    laws: { en: "The National Convention", ja: "国民公会" },
  },
  directory: {
    name: { en: "The Directory", ja: "総裁政府" },
    body: {
      en: "Five Directors run the government. Only men who own property or pay tax may vote, and they choose about 30,000 electors, who pick the deputies. The war goes on, and the Directory relies more and more on its generals.",
      ja: "5人の総裁が政治を動かします。投票できるのは財産をもつか税を納める男性だけで、彼らが約3万人の選挙人を選び、選挙人が議員を選びます。戦争は続き、総裁政府はしだいに将軍たちに頼るようになります。",
    },
    laws: { en: "Two councils: the Five Hundred and the Ancients", ja: "2つの議会：五百人会と元老会" },
  },
  consulate: {
    name: { en: "The Consulate", ja: "統領政府" },
    body: {
      en: "Three Consuls take power: Bonaparte, Sieyès, and Roger Ducos. A new constitution in December 1799 makes Bonaparte First Consul, with most of the power in his hands.",
      ja: "3人の統領、ボナパルト、シエイエス、ロジェ・デュコが権力を握りました。1799年12月の新しい憲法で、ボナパルトは第一統領となり、権力のほとんどを手にします。",
    },
    laws: { en: "Two commissions, until a new constitution", ja: "新しい憲法ができるまでの2つの委員会" },
  },
};

const EVENT: Record<EventId, { title: Bi; body: Bi }> = {
  "estates-open": {
    title: { en: "The Estates-General opens", ja: "全国三部会の開会" },
    body: { en: "About 1,200 deputies gather at Versailles.", ja: "約1,200人の議員がヴェルサイユに集まりました。" },
  },
  bastille: {
    title: { en: "The Bastille falls", ja: "バスティーユ襲撃" },
    body: {
      en: "Parisians looking for gunpowder storm the Bastille, a royal fortress and prison, and kill its governor.",
      ja: "火薬を求めるパリの人々が、王の要塞であり牢獄でもあったバスティーユを襲い、司令官を殺しました。",
    },
  },
  declaration: {
    title: { en: "The Declaration of the Rights of Man", ja: "人権宣言" },
    body: { en: "The Assembly adopts the last of its 17 articles.", ja: "議会が17条の最後の条文を採択しました。" },
  },
  "october-days": {
    title: { en: "The women's march on Versailles", ja: "ヴェルサイユ行進" },
    body: {
      en: "Thousands of Paris women, angry at the price of bread, march to Versailles. The next day the royal family is taken to Paris.",
      ja: "パンの値段に怒ったパリの女性たち数千人がヴェルサイユへ行進しました。翌日、王の一家はパリへ連れていかれます。",
    },
  },
  varennes: {
    title: { en: "The flight to Varennes", ja: "ヴァレンヌ逃亡事件" },
    body: {
      en: "The royal family slips out of Paris in disguise. The king is recognized at Varennes, arrested, and brought back.",
      ja: "王の一家が変装してパリを抜け出しました。王はヴァレンヌで正体を見破られて捕まり、連れもどされます。",
    },
  },
  war: {
    title: { en: "War with Austria", ja: "オーストリアとの戦争" },
    body: {
      en: "France declares war on Austria. The wars of the Revolution will last beyond 1799.",
      ja: "フランスはオーストリアに宣戦しました。革命戦争は1799年を過ぎても続きます。",
    },
  },
  tuileries: {
    title: { en: "The Tuileries stormed", ja: "テュイルリー宮殿襲撃" },
    body: {
      en: "National Guards and volunteers storm the king's palace in Paris. Many of his Swiss Guards are killed, and the Assembly suspends the king.",
      ja: "国民衛兵と義勇兵がパリの王宮を襲い、王を守るスイス衛兵の多くが殺されました。議会は王の権限を停止します。",
    },
  },
  republic: {
    title: { en: "France becomes a republic", ja: "共和政の宣言" },
    body: { en: "The National Convention replaces the monarchy with a republic.", ja: "国民公会が王政を廃し、共和政を始めました。" },
  },
  "king-executed": {
    title: { en: "Louis XVI is executed", ja: "ルイ16世の処刑" },
    body: {
      en: "Tried by the Convention, the former king is guillotined in Paris, in today's Place de la Concorde.",
      ja: "国民公会の裁判を受けたもとの王は、今のコンコルド広場でギロチンにかけられました。",
    },
  },
  suspects: {
    title: { en: "The Law of Suspects", ja: "反革命容疑者法" },
    body: {
      en: "Officials may now arrest anyone suspected of being an enemy of the Revolution.",
      ja: "革命の敵と疑われた人をだれでも逮捕できるようになりました。",
    },
  },
  gouges: {
    title: { en: "Olympe de Gouges is executed", ja: "オランプ・ド・グージュの処刑" },
    body: {
      en: "Less than three weeks after Queen Marie Antoinette, the writer Olympe de Gouges is guillotined for her political writings.",
      ja: "王妃マリー・アントワネットの処刑から3週間もたたないうちに、作家オランプ・ド・グージュが、その政治的な著作を理由にギロチンにかけられました。",
    },
  },
  robespierre: {
    title: { en: "Robespierre is executed", ja: "ロベスピエールの処刑" },
    body: {
      en: "Arrested the day before by the Convention, Robespierre is guillotined with many of his allies.",
      ja: "前日に国民公会によって逮捕されたロベスピエールが、多くの仲間とともにギロチンにかけられました。",
    },
  },
  directory: {
    title: { en: "The first Directors", ja: "最初の総裁" },
    body: { en: "The Council of Ancients picks the first five Directors.", ja: "元老会が最初の5人の総裁を選びました。" },
  },
  brumaire: {
    title: { en: "The coup of 18 Brumaire", ja: "ブリュメール18日のクーデタ" },
    body: {
      en: "On 18 Brumaire in the revolutionary calendar, General Bonaparte and his allies overthrow the Directory. The next day, soldiers clear the councils' hall at Saint-Cloud.",
      ja: "革命暦のブリュメール18日、ボナパルト将軍とその仲間が総裁政府を倒しました。翌日、兵士たちがサン＝クルーの議場から議員を追い出します。",
    },
  },
};

const EXECUTIVE: Record<Executive["kind"], Bi> = {
  king: { en: "The king", ja: "王" },
  ministers: { en: "Six ministers", ja: "6人の大臣" },
  committee: { en: "Committee of Public Safety, 12 members", ja: "公安委員会、12人" },
  directors: { en: "Five Directors", ja: "5人の総裁" },
  consuls: { en: "Three Consuls", ja: "3人の統領" },
};

const SPAN = END - START;
const at = (m: Month) => `${((m - START) / SPAN) * 100}%`;

function Figures({ executive }: { executive: Executive }) {
  const perRow = Math.min(executive.size, 6);
  const rows = Math.ceil(executive.size / perRow);
  const big = executive.size <= 3 ? 1.6 : 1;
  const gap = 44 * big;
  return (
    <svg viewBox="0 0 300 130" className="rv-figures" aria-hidden>
      <AnimatePresence>
        {Array.from({ length: executive.size }, (_, i) => {
          const row = Math.floor(i / perRow);
          const inRow = Math.min(perRow, executive.size - row * perRow);
          const x = 150 + (i % perRow) * gap - ((inRow - 1) * gap) / 2;
          const y = 65 + row * 52 - ((rows - 1) * 52) / 2;
          return (
            <g key={`${executive.kind}-${i}`} className={`rv-figure ${executive.kind}`}>
              <motion.g initial={{ opacity: 0, scale: 0.3, x, y: y + 16 }} animate={{ opacity: 1, scale: big, x, y }} exit={{ opacity: 0, scale: 0.3 }} transition={{ type: "spring", stiffness: 180, damping: 18, delay: i * 0.04 }}>
                <circle cy={-10} r={8} />
                <path d="M -13 18 Q -13 2 0 2 Q 13 2 13 18 Z" />
                {executive.kind === "king" && <path d="M -9 -19 L -9 -27 L -4.5 -22 L 0 -29 L 4.5 -22 L 9 -27 L 9 -19 Z" className="rv-crown" />}
              </motion.g>
            </g>
          );
        })}
      </AnimatePresence>
    </svg>
  );
}

export function RegimeScrubber() {
  const t = useT();
  const [month, setMonth] = useState<Month>(START);
  const regime = regimeAt(month);
  const event = lastEventAt(month);
  const index = EVENTS.indexOf(event);
  const text = REGIME[regime.id];
  const goTo = (i: number) => setMonth(EVENTS[i]!.at);

  return (
    <div className="rv-regimes">
      <div className="rv-regime-top">
        <div className="rv-month" aria-live="polite">
          {t(monthName(month))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={regime.id} className="rv-regime-name" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.2 }}>
            {t(text.name)}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="rv-track">
        <div className="rv-bands" aria-hidden>
          {REGIMES.map((r, i) => {
            const to = REGIMES[i + 1]?.from ?? END + 1;
            return <span key={r.id} className={`rv-band ${r.id}${r.id === regime.id ? " on" : ""}`} style={{ left: at(r.from), width: `calc(${at(to)} - ${at(r.from)})` }} />;
          })}
        </div>
        <input
          type="range"
          className="rv-slider"
          min={START}
          max={END}
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
          aria-label={t({ en: "Month", ja: "年月" })}
          aria-valuetext={t(monthName(month))}
        />
        <div className="rv-pins" aria-hidden>
          {EVENTS.map((e) => (
            <button key={e.id} type="button" tabIndex={-1} className={`rv-pin${e.id === event.id ? " on" : ""}`} style={{ left: at(e.at) }} onClick={() => setMonth(e.at)} title={t(EVENT[e.id].title)} />
          ))}
        </div>
        <div className="rv-years" aria-hidden>
          {[1789, 1791, 1793, 1795, 1797, 1799].map((y) => (
            <span key={y} style={{ left: at(Math.max(START, y * 12)) }}>
              {y}
            </span>
          ))}
        </div>
      </div>

      <div className="rv-regime-body">
        <div className="rv-power">
          <div className="rv-power-label">
            <T en="Who runs the government" ja="政治を動かす人" />
          </div>
          <Figures executive={regime.executive} />
          <div className="rv-power-name">{t(EXECUTIVE[regime.executive.kind])}</div>
          <dl className="rv-facts">
            <dt>
              <T en="Who makes the laws" ja="法律をつくるのは" />
            </dt>
            <dd>{t(text.laws)}</dd>
            <dt>
              <T en="King on the throne" ja="王位" />
            </dt>
            <dd className={regime.king ? "yes" : "no"}>{regime.king ? t({ en: "Yes", ja: "王がいる" }) : t({ en: "No", ja: "王はいない" })}</dd>
          </dl>
        </div>
        <div className="rv-regime-side">
          <AnimatePresence mode="wait">
            <motion.div key={regime.id} className="rv-card" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
              <p>{t(text.body)}</p>
            </motion.div>
          </AnimatePresence>
          <AnimatePresence mode="wait">
            <motion.div key={event.id} className="rv-card rv-event" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
              <div className="rv-card-kicker">{t(dayName(event.at, event.day))}</div>
              <h3>{t(EVENT[event.id].title)}</h3>
              <p>{t(EVENT[event.id].body)}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="controls">
        <button type="button" className="btn" onClick={() => goTo(Math.max(0, event.at === month ? index - 1 : index))} disabled={month === START}>
          <T en="← Previous event" ja="← 前のできごと" />
        </button>
        <button type="button" className="btn primary" onClick={() => goTo(Math.min(EVENTS.length - 1, index + 1))} disabled={index === EVENTS.length - 1}>
          <T en="Next event →" ja="次のできごと →" />
        </button>
      </div>
    </div>
  );
}
