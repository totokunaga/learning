import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { ARTICLES, articleNumber, THEMES, THINKERS, type Theme, type Thinker } from "./declaration";

const TEXT: Record<number, Bi> = {
  1: {
    en: "Men are born and remain free and equal in rights. Social distinctions may be based only on the common good.",
    ja: "人は、自由で権利において平等なものとして生まれ、そうあり続ける。社会的な区別は、みんなの利益にもとづく場合にしか設けられない。",
  },
  2: {
    en: "Every political association exists to protect the natural rights of man: liberty, property, safety, and resistance to oppression.",
    ja: "あらゆる政治的な結びつきの目的は、人の自然な権利を守ることにある。その権利とは、自由、所有、安全、そして圧政への抵抗である。",
  },
  3: {
    en: "All sovereignty comes from the nation. No group and no person may hold any power that does not come from it.",
    ja: "すべての主権の源は国民にある。どんな団体も個人も、国民から出たものでない権力をふるうことはできない。",
  },
  4: {
    en: "Liberty means being able to do anything that does not harm others. Only the law can set its limits.",
    ja: "自由とは、他人を害さないことなら何でもできることである。その限界を決められるのは法律だけである。",
  },
  5: {
    en: "The law may forbid only actions that harm society. What the law does not forbid, no one can prevent.",
    ja: "法律が禁じてよいのは、社会に害をあたえる行いだけである。法律が禁じていないことは、だれも妨げることができない。",
  },
  6: {
    en: "The law is the expression of the general will. Every citizen may help make it, in person or through representatives. It is the same for all, and every citizen may hold public office by talent alone.",
    ja: "法律は一般意志の表れである。すべての市民は、自分で、または代表を通じて、法律づくりに加わることができる。法律はすべての人に同じであり、市民はだれでも能力に応じて公職につける。",
  },
  7: {
    en: "No one may be accused, arrested, or held except in cases the law sets out, and in the way it sets out.",
    ja: "法律が定めた場合に、法律が定めたやり方によるのでなければ、だれも訴えられたり、逮捕されたり、拘束されたりしない。",
  },
  8: {
    en: "The law may set only punishments that are clearly necessary. No one may be punished under a law made after the act.",
    ja: "法律は、はっきりと必要な刑罰しか定めてはならない。行いのあとにつくられた法律で罰せられることはない。",
  },
  9: {
    en: "Everyone is presumed innocent until found guilty. Needless harshness during an arrest must be punished.",
    ja: "だれでも、有罪と宣告されるまでは無罪と推定される。逮捕のときの不必要な手荒さは罰せられる。",
  },
  10: {
    en: "No one may be troubled for their opinions, even religious ones, as long as expressing them does not disturb public order.",
    ja: "だれも、その意見のために、たとえ宗教上の意見であっても、おびやかされてはならない。ただし、その表明が法律の定める公の秩序を乱さない限りにおいてである。",
  },
  11: {
    en: "The free sharing of thoughts and opinions is one of the most precious rights of man. Every citizen may speak, write, and print freely, but answers for abusing this freedom.",
    ja: "思想と意見を自由に伝えあうことは、人のもっとも尊い権利の1つである。市民はだれでも自由に話し、書き、印刷できる。ただし、この自由を乱用すれば責任を負う。",
  },
  12: {
    en: "Protecting these rights needs a public force, such as police and an army. It serves everyone, not those who command it.",
    ja: "これらの権利を守るには、警察や軍隊のような公の力が必要である。それはすべての人のためにあり、それを任された人のためにあるのではない。",
  },
  13: {
    en: "To pay for this force and for government, everyone must pay taxes, shared among all citizens according to their means.",
    ja: "この力と行政をまかなうために、税は欠かせない。税は、すべての市民の間で、その能力に応じて公平に分けられる。",
  },
  14: {
    en: "Citizens, in person or through representatives, have the right to decide whether a tax is needed, to agree to it freely, and to see how it is spent.",
    ja: "市民は、自分で、または代表を通じて、税が必要かどうかを確かめ、自由に同意し、その使いみちを見守る権利をもつ。",
  },
  15: {
    en: "Society has the right to make every public official account for their work.",
    ja: "社会は、すべての公務員に、その仕事について説明を求める権利をもつ。",
  },
  16: {
    en: "A society where rights are not guaranteed and powers are not separated has no constitution.",
    ja: "権利の保障がなく、権力の分立も定められていない社会は、憲法をもたない。",
  },
  17: {
    en: "Property is a sacred right. No one may lose it except when the public clearly needs it, by law, and with fair payment in advance.",
    ja: "所有は神聖な権利である。法律で確かめられた公の必要がはっきりある場合に、前もって正当な補償を受けるのでなければ、だれもそれを奪われない。",
  },
};

const GOUGES: Record<number, Bi> = {
  1: {
    en: "Woman is born free and remains equal to man in rights.",
    ja: "女性は自由なものとして生まれ、権利において男性と平等であり続ける。",
  },
  10: {
    en: "Woman has the right to mount the scaffold. She must equally have the right to mount the speaker's platform.",
    ja: "女性は処刑台にのぼる権利をもつ。それならば、演壇にのぼる権利も等しくもたなければならない。",
  },
};

const THEME: Record<Theme, Bi> = {
  rights: { en: "Natural rights", ja: "自然な権利" },
  law: { en: "Law and power", ja: "法律と権力" },
  justice: { en: "Fair justice", ja: "公正な裁判" },
  thought: { en: "Free belief and speech", ja: "信仰と言論の自由" },
  taxes: { en: "Taxes and accounts", ja: "税と説明責任" },
};

const THINKER: Record<Thinker, { name: Bi; work: Bi; idea: Bi }> = {
  montesquieu: {
    name: { en: "Montesquieu", ja: "モンテスキュー" },
    work: { en: "The Spirit of the Laws, 1748", ja: "『法の精神』1748年" },
    idea: {
      en: "Split power between those who make laws, those who carry them out, and those who judge, so that each can stop the others.",
      ja: "法律をつくる力、実行する力、裁く力を分け、たがいに歯止めをかけあうようにする。",
    },
  },
  voltaire: {
    name: { en: "Voltaire", ja: "ヴォルテール" },
    work: { en: "Treatise on Tolerance, 1763", ja: "『寛容論』1763年" },
    idea: {
      en: "Tolerate other religions and give everyone a fair trial. He fought to clear Jean Calas, a Protestant executed in Toulouse in 1762.",
      ja: "ほかの宗教を認め、だれにでも公正な裁判を。1762年にトゥールーズで処刑されたプロテスタント、ジャン・カラスの名誉回復のために戦った。",
    },
  },
  rousseau: {
    name: { en: "Rousseau", ja: "ルソー" },
    work: { en: "The Social Contract, 1762", ja: "『社会契約論』1762年" },
    idea: {
      en: "The people as a whole are sovereign, and laws should express their general will.",
      ja: "主権は人民全体にあり、法律は人民の一般意志を表すべきだ。",
    },
  },
  diderot: {
    name: { en: "Diderot", ja: "ディドロ" },
    work: { en: "The Encyclopédie, 1751 to 1772", ja: "『百科全書』1751〜1772年" },
    idea: {
      en: "Gather all knowledge and let everyone read it. He was jailed in 1749 for what he wrote, and the government banned the Encyclopédie in 1752 and again in 1759.",
      ja: "あらゆる知識を集め、だれもが読めるようにする。1749年には書いたもののために投獄された。『百科全書』も、1752年と1759年に政府から禁止された。",
    },
  },
};

export function DeclarationExplorer() {
  const t = useT();
  const [selected, setSelected] = useState(1);
  const [thinker, setThinker] = useState<Thinker | null>(null);
  const article = articleNumber(selected);
  const lit = (n: number) => !thinker || articleNumber(n).echoes.includes(thinker);

  return (
    <div className="rv-decl">
      <div className="rv-thinkers">
        {THINKERS.map((k) => (
          <button key={k} type="button" className={`rv-thinker${thinker === k ? " on" : ""}`} aria-pressed={thinker === k} onClick={() => setThinker(thinker === k ? null : k)}>
            <strong>{t(THINKER[k].name)}</strong>
            <em>{t(THINKER[k].work)}</em>
            <span>{t(THINKER[k].idea)}</span>
          </button>
        ))}
      </div>

      <div className="rv-decl-body">
        <div>
          <ol className="rv-articles" aria-label={t({ en: "The 17 articles", ja: "17の条文" })}>
            {ARTICLES.map((a) => (
              <li key={a.n}>
                <motion.button
                  type="button"
                  className={`rv-article ${a.theme}${selected === a.n ? " on" : ""}`}
                  animate={{ opacity: lit(a.n) ? 1 : 0.25, scale: thinker && lit(a.n) ? 1.08 : 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  onClick={() => setSelected(a.n)}
                  aria-label={t({ en: `Article ${a.n}`, ja: `第${a.n}条` })}
                >
                  {a.n}
                  {a.gouges && <span className="rv-gouges-mark" aria-hidden />}
                </motion.button>
              </li>
            ))}
          </ol>
          <ul className="rv-legend">
            {THEMES.map((th) => (
              <li key={th}>
                <span className={`rv-swatch ${th}`} /> {t(THEME[th])}
              </li>
            ))}
            <li>
              <span className="rv-swatch gouges" /> <T en="Rewritten by Olympe de Gouges" ja="オランプ・ド・グージュが書きかえた条" />
            </li>
          </ul>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={selected} className={`rv-article-card ${article.theme}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }}>
            <div className="rv-card-kicker">
              {t({ en: `Article ${selected}`, ja: `第${selected}条` })} · {t(THEME[article.theme])}
            </div>
            <p className="rv-article-text">{t(TEXT[selected]!)}</p>
            {article.echoes.length > 0 && (
              <p className="rv-echoes">
                <T en="Often linked to: " ja="結びつけられることの多い思想家：" />
                {article.echoes.map((k) => (
                  <button key={k} type="button" className="rv-echo" onClick={() => setThinker(k)}>
                    {t(THINKER[k].name)}
                  </button>
                ))}
              </p>
            )}
            {article.gouges && (
              <blockquote className="rv-gouges">
                <div className="rv-card-kicker">
                  <T en="Olympe de Gouges, Declaration of the Rights of Woman, 1791" ja="オランプ・ド・グージュ『女性および女性市民の権利宣言』1791年" />
                </div>
                {t(GOUGES[selected]!)}
              </blockquote>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
