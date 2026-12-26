import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { T, useT, type Bi } from "../../../i18n";
import { Stage } from "../../../components/ui";
import { PRINCIPLES, score, type Answers, type PrincipleId, type Verdict } from "./principles";

type Card = { name: Bi; evidence: Bi; quote?: string };

const CARDS: Record<PrincipleId, Card> = {
  equality: {
    name: { en: "Equality before the law, with no privileges of birth", ja: "法の前の平等、生まれによる特権なし" },
    evidence: {
      en: "The Civil Code of 1804 applied the same laws to every Frenchman, whatever family he was born into. The nobles' old legal privileges did not come back.",
      ja: "1804年の民法典は、どんな家に生まれたフランス人にも同じ法律をあてはめました。貴族の昔の法的な特権はもどりませんでした。",
    },
  },
  press: {
    name: { en: "A free press", ja: "出版の自由" },
    evidence: {
      en: "A decree of 17 January 1800 shut down about sixty Paris newspapers. It left 13 political papers, and the police watched them.",
      ja: "1800年1月17日の命令は、パリの新聞を約60紙廃刊にしました。残った政治新聞は13紙で、警察に見張られました。",
    },
  },
  churchLands: {
    name: { en: "Buyers keep the Church lands the Revolution sold", ja: "革命が売った教会の土地は、買った人のもの" },
    evidence: {
      en: "In Article 13 of the Concordat the Pope promised never to trouble the buyers of Church property. The buyers, from bankers to peasants, could stop fearing that a return of the Church would cost them their land.",
      ja: "政教協約の第13条で、教皇は教会の財産を買った人々をけっして困らせないと約束しました。銀行家から農民までの買い手は、教会がもどってきて土地を失うという心配をしなくてすむようになりました。",
    },
    quote: "ni elle ni ses successeurs ne troubleront en aucune manière les acquéreurs des biens ecclésiastiques aliénés",
  },
  colonies: {
    name: { en: "Freedom for the enslaved people of the colonies", ja: "植民地の奴隷の自由" },
    evidence: {
      en: "The law of 20 May 1802 kept slavery where the abolition of 1794 had never been applied. Consular decrees then brought it back in Guadeloupe in July 1802 and in French Guiana in December.",
      ja: "1802年5月20日の法律は、1794年の奴隷制廃止が実施されなかった植民地で奴隷制を続けると定めました。さらに統領政府の命令が、1802年7月にグアドループで、12月にフランス領ギアナで奴隷制を復活させました。",
    },
  },
  feudal: {
    name: { en: "No more lords' dues or Church tithe", ja: "領主への地代も十分の一税もなし" },
    evidence: {
      en: "Peasants kept their land free of the dues that the Revolution abolished. The Concordat did not bring back the tithe either, and the state paid the clergy's salaries instead.",
      ja: "農民は、革命が廃止した地代を払わずに土地を持ちつづけました。政教協約も十分の一税を復活させず、かわりに国が聖職者に給料を払いました。",
    },
  },
  wives: {
    name: { en: "Equality between wife and husband", ja: "妻と夫の平等" },
    evidence: {
      en: "Article 213 of the Civil Code: \"The husband owes protection to his wife, the wife obedience to her husband.\" A wife could not sell property or go to court without his consent. He could divorce her for adultery, but she could divorce him only if he kept his mistress in their home.",
      ja: "民法典第213条は「夫は妻を保護し、妻は夫に従う」と定めました。妻は夫の同意なしに財産を売ることも、裁判を起こすこともできませんでした。夫は妻の不倫を理由に離婚できましたが、妻が夫の不倫を理由に離婚できるのは、夫が愛人を夫婦の家に住まわせた場合だけでした。",
    },
    quote: "Le mari doit protection à sa femme, la femme obéissance à son mari.",
  },
  inheritance: {
    name: { en: "Equal shares for every child", ja: "子どもはみな等しく相続" },
    evidence: {
      en: "The Code divided an estate among all the children, daughters as well as sons. The eldest son no longer took everything, though a parent could still leave one part as he chose.",
      ja: "民法典は、遺産を娘も息子もふくめたすべての子どもで分けると定めました。長男がすべてを受けつぐことはなくなりましたが、親は財産の一部を好きな人に残すことができました。",
    },
  },
  elections: {
    name: { en: "Power held by elected assemblies", ja: "選挙で選ばれた議会が権力を持つ" },
    evidence: {
      en: "Under the Constitution of Year VIII the First Consul proposed the laws and named the ministers, officials, and most judges. Voters only drew up lists of candidates, and the plebiscites approved what had already been done.",
      ja: "共和暦8年憲法のもとでは、第一統領が法律を提案し、大臣や役人やほとんどの裁判官を任命しました。有権者は候補者の名簿を作るだけで、国民投票はすでに決まったことを認めるだけでした。",
    },
  },
  talent: {
    name: { en: "Careers open to talent", ja: "才能しだいで出世できる" },
    evidence: {
      en: "Officers, officials, and the new prefects of the departments rose by ability or loyalty, not by birth. The Legion of Honour, created in May 1802, rewarded service in both civilian and military life.",
      ja: "将校や役人、そして県の新しい知事は、生まれではなく能力や忠誠で出世しました。1802年5月に作られたレジオン・ドヌール勲章は、軍人にも民間人にも、その働きに対してあたえられました。",
    },
  },
  workers: {
    name: { en: "Equality between employer and worker", ja: "雇い主と働き手の平等" },
    evidence: {
      en: "Under Article 1781 of the Civil Code, in a dispute over wages the court believed the master's word. From 1803 workers also had to carry a booklet, the livret, which each employer signed.",
      ja: "民法典第1781条は、賃金をめぐる争いでは雇い主の言葉を信じると定めました。1803年からは、働き手は雇い主が署名する手帳「リヴレ」を持ち歩かなければならなくなりました。",
    },
    quote: "Le maître est cru sur son affirmation",
  },
  civilMarriage: {
    name: { en: "Marriage as a civil contract, with divorce", ja: "結婚は市民の契約、離婚もできる" },
    evidence: {
      en: "Marriage remained a contract made before the mayor, as it had been since 1792. The Code kept divorce, though it made it much harder to obtain than the law of 1792 had.",
      ja: "結婚は、1792年からと同じく市長の前で結ぶ契約のままでした。民法典は離婚も残しましたが、1792年の法律よりずっと難しくしました。",
    },
  },
  republic: {
    name: { en: "A republic with no hereditary ruler", ja: "世襲の支配者がいない共和国" },
    evidence: {
      en: "On 18 May 1804 the Senate proclaimed Napoleon Emperor of the French, a title his heirs would inherit. On 2 December he crowned himself in Notre-Dame.",
      ja: "1804年5月18日、元老院はナポレオンを「フランス人の皇帝」と宣言し、その位は子孫が受けつぐことになりました。12月2日、彼はノートルダム大聖堂でみずから冠をかぶりました。",
    },
  },
  worship: {
    name: { en: "Freedom of worship", ja: "信仰の自由" },
    evidence: {
      en: "Catholics could worship openly again after the Concordat, and the Organic Articles of 1802 also recognized the Protestant churches and paid their pastors. Jews kept the equal rights they had won in 1791.",
      ja: "政教協約のあと、カトリック信者はふたたびおおっぴらに礼拝できるようになり、1802年の付属条項はプロテスタントの教会も認めて牧師に給料を払いました。ユダヤ人は1791年に得た平等な権利を持ちつづけました。",
    },
  },
};

const PILES: readonly { verdict: Verdict; name: Bi }[] = [
  { verdict: "kept", name: { en: "Kept", ja: "残った" } },
  { verdict: "dropped", name: { en: "Dropped", ja: "捨てられた" } },
];

export function Sorter() {
  const t = useT();
  const [answers, setAnswers] = useState<Answers>({});
  const [checked, setChecked] = useState(false);
  const { right, unsorted } = score(answers);
  const next = PRINCIPLES.find((p) => answers[p.id] === undefined);

  const place = (id: PrincipleId, verdict: Verdict) => setAnswers((a) => ({ ...a, [id]: verdict }));
  const unplace = (id: PrincipleId) =>
    setAnswers((a) => {
      const { [id]: _, ...rest } = a;
      return rest;
    });

  return (
    <Stage
      title={{ en: "Which principles of the Revolution survived Bonaparte?", ja: "革命のどの原理がボナパルトのもとで生き残ったか" }}
      hint={{ en: "Sort each card, then check. Before checking, click a sorted card to put it back.", ja: "カードを1枚ずつ分けてから、答え合わせをしましょう。答え合わせの前なら、分けたカードをクリックするともどせます。" }}
    >
      <LayoutGroup>
        <div className="bo-deck">
          <AnimatePresence mode="popLayout">
            {next ? (
              <motion.div key={next.id} layoutId={next.id} className="bo-card-big" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <div className="bo-card-count">
                  <T en={`Card ${PRINCIPLES.length - unsorted.length + 1} of ${PRINCIPLES.length}`} ja={`${PRINCIPLES.length}枚中${PRINCIPLES.length - unsorted.length + 1}枚目`} />
                </div>
                <div className="bo-card-name">{t(CARDS[next.id].name)}</div>
                <div className="bo-card-buttons">
                  {PILES.map((p) => (
                    <button key={p.verdict} type="button" className={`btn bo-pick ${p.verdict}`} onClick={() => place(next.id, p.verdict)}>
                      {t(p.name)}
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div key="done" className="bo-card-big done" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {checked ? (
                  <T en={`${right.length} of ${PRINCIPLES.length} in the right pile.`} ja={`${PRINCIPLES.length}枚中${right.length}枚が正しい側にあります。`} />
                ) : (
                  <button type="button" className="btn primary" onClick={() => setChecked(true)}>
                    <T en="Check my sort" ja="答え合わせ" />
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="bo-piles">
          {PILES.map((pile) => (
            <section key={pile.verdict} className={`bo-pile ${pile.verdict}`}>
              <h4>{t(pile.name)}</h4>
              <ul>
                {PRINCIPLES.filter((p) => answers[p.id] === pile.verdict).map((p) => {
                  const ok = p.verdict === pile.verdict;
                  return (
                    <motion.li key={p.id} layoutId={p.id} className={checked ? (ok ? "bo-chip right" : "bo-chip wrong") : "bo-chip"}>
                      <button type="button" disabled={checked} onClick={() => unplace(p.id)} aria-label={checked ? undefined : t({ en: `Put back: ${CARDS[p.id].name.en}`, ja: `もどす：${CARDS[p.id].name.ja}` })}>
                        {checked && <span className="bo-mark" aria-hidden>{ok ? "✓" : "✗"}</span>}
                        {t(CARDS[p.id].name)}
                      </button>
                      {checked && (
                        <motion.div className="bo-evidence" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                          {!ok && (
                            <strong>
                              <T en={`Bonaparte ${p.verdict === "kept" ? "kept" : "dropped"} this one. `} ja={`これは${p.verdict === "kept" ? "残った" : "捨てられた"}原理です。`} />
                            </strong>
                          )}
                          {t(CARDS[p.id].evidence)}
                          {CARDS[p.id].quote && (
                            <span className="bo-evidence-quote" lang="fr">
                              {CARDS[p.id].quote}
                            </span>
                          )}
                        </motion.div>
                      )}
                    </motion.li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </LayoutGroup>
      {checked && (
        <div className="controls">
          <button type="button" className="btn" onClick={() => (setAnswers({}), setChecked(false))}>
            <T en="Sort again" ja="もう一度分ける" />
          </button>
        </div>
      )}
    </Stage>
  );
}
