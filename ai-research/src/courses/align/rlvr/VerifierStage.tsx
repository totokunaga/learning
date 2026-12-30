import { useState } from "react";
import { Choice, Readout, Stats } from "../../../components/viz";
import { T, useLang, useT, type Bi } from "../../../i18n";
import { QUESTION, REPLIES, replyText } from "./replies";
import { check, VERIFIERS, verdict, type Verdict, type VerifierId } from "./verify";

const NAMES: Readonly<Record<VerifierId, Bi>> = {
  exact: { en: "exact text", ja: "完全一致" },
  contains: { en: "contains 3/4", ja: "「3/4」を含む" },
  last: { en: "last number", ja: "最後の数" },
  boxed: { en: "number in the box", ja: "囲みの中の数" },
};

const RULES: Readonly<Record<VerifierId, Bi>> = {
  exact: { en: "Reward 1 only if the whole reply is exactly 3/4.", ja: "返事全体がちょうど「3/4」のときだけ、報酬1。" },
  contains: { en: "Reward 1 if 3/4 appears anywhere in the reply.", ja: "返事のどこかに「3/4」があれば、報酬1。" },
  last: {
    en: "Find the last number in the reply, reading a/b and \\frac{a}{b} as fractions. Reward 1 if it equals 0.75.",
    ja: "返事の最後の数を探し（a/bと\\frac{a}{b}は分数として読みます）、それが0.75に等しければ報酬1。",
  },
  boxed: {
    en: "Take what is inside the last \\boxed{...}. Reward 1 only if it is a single number equal to 0.75, so 3/4, 0.75, and \\frac{3}{4} all count.",
    ja: "最後の\\boxed{...}の中身を取り出し、それが0.75に等しい数1つのときだけ報酬1。3/4も0.75も\\frac{3}{4}も認めます。",
  },
};

const TAGS: Readonly<Record<Verdict, Bi>> = {
  pass: { en: "rewarded", ja: "報酬あり" },
  fail: { en: "not rewarded", ja: "報酬なし" },
  falsePass: { en: "wrong, but rewarded", ja: "間違いなのに報酬あり" },
  falseFail: { en: "right, but not rewarded", ja: "正しいのに報酬なし" },
};

const READOUTS: Readonly<Record<VerifierId, Bi>> = {
  exact: {
    en: "Exact text never rewards a wrong reply, but it rewards only one of the five right ones. A policy trained on it gets 0 for any right answer written another way, even 0.75, and gets no reward at all for showing its work.",
    ja: "完全一致は、間違った返事に報酬を与えることはありませんが、5つの正しい返事のうち1つにしか報酬を与えません。この検証器で学習する方策は、0.75のように別の書き方をした正しい答えでも0点で、途中の式を書くと報酬をまったくもらえません。",
  },
  contains: {
    en: "Two wrong replies earn 1 because they list 3/4 among other guesses. A policy trained on this check would learn to hedge. It would write several answers, because one of them is sure to match. It also misses every right reply that writes 0.75 or \\frac{3}{4}.",
    ja: "2つの間違った返事が報酬1を得ています。ほかの推測と並べて3/4を書いているからです。この検証器で学習する方策は、答えを複数並べてごまかすことを覚えるでしょう。いくつも書けば、どれかは必ず合うからです。また、0.75や\\frac{3}{4}と書いた正しい返事は、すべて見逃します。",
  },
  last: {
    en: "The last number accepts a right answer in any form, but it fails the reply that checks its work after answering, and it passes \"Maybe 1/3, maybe 3/4\" because 3/4 happens to come last. A policy can learn that order.",
    ja: "最後の数を見る検証器は、正しい答えをどんな書き方でも認めますが、答えたあとに確かめの式を書いた返事を不正解にします。そして「1/3かもしれないし、3/4かもしれません」を正解にします。たまたま3/4が最後にあるからです。方策がこの並べ方を覚えてしまうおそれもあります。",
  },
  boxed: {
    en: "No wrong reply passes, and a box with two guesses in it fails. But three right replies earn 0 because they have no box. So the prompt must tell the model where to put its answer, and DeepSeek-R1 (2025) asked for the final answer in a box for this reason.",
    ja: "間違った返事は1つも通らず、2つの推測を入れた囲みも不正解になります。ただし、3つの正しい返事は、囲みがないので0点です。そのため、プロンプトで答えをどこに書くかをモデルに伝える必要があります。DeepSeek-R1（2025年）が最終的な答えを囲みの中に書かせたのは、このためです。",
  },
};

export function VerifierStage() {
  const lang = useLang();
  const t = useT();
  const [v, setV] = useState<VerifierId>("last");
  const [own, setOwn] = useState("");
  const rows = REPLIES.map((r) => {
    const text = replyText(r, lang);
    const reward = check(v, text);
    return { r, text, reward, verdict: verdict(reward, r.right) };
  });
  const count = (x: Verdict) => rows.filter((row) => row.verdict === x).length;

  return (
    <div>
      <p className="vr-cap">
        <T en="Question:" ja="質問：" /> <b>{t(QUESTION)}</b> <T en="The answer key says 3/4." ja="正解は3/4です。" />
      </p>
      <Choice label={{ en: "Verifier", ja: "検証器" }} options={NAMES} value={v} onChange={setV} />
      <p className="vr-rule">{t(RULES[v])}</p>
      <div className="vr-replies">
        {rows.map(({ r, text, reward, verdict: x }) => (
          <div key={r.id} className={`vr-reply ${x}`}>
            <span className="vr-name">{t(r.name)}</span>
            <code className="vr-text">{text}</code>
            <span className="vr-truth">{r.right ? <T en="✓ right" ja="✓ 正しい" /> : <T en="✗ wrong" ja="✗ 間違い" />}</span>
            <span className="vr-reward">
              <b>{reward}</b> <span className="vr-tag">{t(TAGS[x])}</span>
            </span>
          </div>
        ))}
      </div>
      <label className="vr-own">
        <span>
          <T en="Write your own reply" ja="自分で返事を書いてみる" />
        </span>
        <input className="vr-input" value={own} maxLength={80} placeholder={t({ en: "Type a reply, such as \\boxed{...}", ja: "返事を入力（例：\\boxed{...}）" })} onChange={(e) => setOwn(e.target.value)} />
      </label>
      <div className="vr-chips">
        {VERIFIERS.map((id) => (
          <span key={id} className={own && check(id, own) ? "vr-chip on" : "vr-chip"}>
            {t(NAMES[id])}: <b>{own ? check(id, own) : "−"}</b>
          </span>
        ))}
      </div>
      <Stats
        items={[
          { name: { en: "rewarded", ja: "報酬あり" }, value: `${count("pass") + count("falsePass")} / ${rows.length}` },
          { name: { en: "wrong, but rewarded", ja: "間違いなのに報酬あり" }, value: String(count("falsePass")) },
          { name: { en: "right, but not rewarded", ja: "正しいのに報酬なし" }, value: String(count("falseFail")) },
        ]}
      />
      <Readout>{t(READOUTS[v])}</Readout>
    </div>
  );
}
