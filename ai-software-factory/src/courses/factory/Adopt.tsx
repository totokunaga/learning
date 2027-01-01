import { MotionConfig } from "motion/react";
import { SceneFigure } from "../../components/scene/SceneFigure";
import { Callout, KeyTerms, Metrics, Stage } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { T, useT } from "../../i18n";
import { Checklist } from "./adopt/Checklist";
import { EvidenceReader } from "./adopt/EvidenceReader";
import { RECAP } from "./adopt/recap";
import { TRIAL } from "./adopt/trial.scene";
import "./Adopt.css";

export default function AdoptLesson() {
  const t = useT();
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="What the evidence says" ja="証拠からわかること" />
      </h2>
      <p>
        <T
          en={
            <>
              Coding agents are new, and so is the research on them. Before you trust a number, ask what kind of evidence it
              is. In a <strong>controlled trial</strong>, chance decides which work uses AI, so a clear difference comes from the AI. An
              observational study watches firms that made their own choices, so something else may cause the difference. A
              survey reports what people say. A team's own account shows that something can happen, but not that it will
              happen to you.
            </>
          }
          ja={
            <>
              コーディングエージェントは新しく、その研究も始まったばかりです。数字を信じる前に、まずそれがどんな種類の証拠なのかを確かめましょう。<strong>比較実験</strong>では、どの作業でAIを使うかをくじで決めるので、はっきりした差が出れば、その原因はAIだと言えます。一方、観察研究で調べるのは自分で導入を決めた会社なので、差の原因はほかにあるかもしれません。アンケートでわかるのは、本人がどう答えたかです。そして当事者の話からは、そういうことが起こりうるとわかりますが、あなたのチームでも起きるとは限りません。
            </>
          }
        />
      </p>
      <SceneFigure scene={TRIAL} />
      <p>
        <T
          en={
            <>
              Seven sources are below. Most of them study coding agents in general. None compares a whole factory with a similar
              team that works without one.
            </>
          }
          ja={
            <>
              下に7つの資料があります。ほとんどはコーディングエージェント全般を調べたもので、ファクトリー全体を、ファクトリーを使わない似たチームと比べた資料は1つもありません。
            </>
          }
        />
      </p>
      <KeyTerms
        terms={[
          {
            term: { en: "Controlled trial", ja: "比較実験" },
            def: {
              en: "A study that decides by chance who gets the new tool, and then compares the two groups.",
              ja: "新しい道具をだれが使うかをくじで決め、そのあとで2つのグループを比べる研究です。",
            },
          },
          {
            term: { en: "Correlation", ja: "相関" },
            def: {
              en: "Two things that rise or fall together. It does not tell you that one causes the other.",
              ja: "2つのことが、一緒に増えたり減ったりすることです。ただし、片方がもう片方の原因だとは限りません。",
            },
          },
          {
            term: { en: "Revert", ja: "取り消し（リバート）" },
            def: {
              en: "A change that undoes an earlier merged change.",
              ja: "前にマージした変更を、元に戻すための変更です。",
            },
          },
        ]}
      />
      <Stage
        title={{ en: "Read the evidence", ja: "証拠を読む" }}
        hint={{
          en: "Pick a question, then open each source and read what it found and what it cannot show. For the third question, compare the two companies and decide which one you would need more facts from.",
          ja: "まず問いを1つ選び、資料を順に開いて、わかったことと、そこからはわからないことを読みましょう。3つ目の問いでは2つの会社の話を比べて、もっと事実を聞く必要があるのはどちらの会社かを考えてみましょう。",
        }}
      >
        <EvidenceReader />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                The .NET team's results changed after it prepared the repository for the agent. Before the first setup changes, 38.1% of the agent's
                pull requests were merged, and 69% after. The team wrote instructions and gave the agent access to
                the packages it needed. Other things changed in those months too, so the setup may not explain all of it.
              </>
            }
            ja={
              <>
                .NETのチームでは、エージェントのためにリポジトリを整える前とあとで、結果が変わりました。エージェントのプルリクエストのうちマージされた割合は、最初の準備をする前が38.1%、あとが69%です。準備としてチームがしたのは、エージェントへの説明書を書き、必要なパッケージを取りに行けるようにすることでした。ただし、同じ時期にほかのことも変わっているので、すべてが準備のおかげとは限りません。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="When not to build one" ja="作らないほうがよいとき" />
      </h2>
      <p>
        <T
          en={
            <>
              A factory is a second product that you have to maintain. It pays off when the same kind of work keeps
              coming. The developer Peter Piekarczyk argued in October 2026 that a personal software factory is a waste of
              time, because existing tools are enough for side projects. He makes an exception for work. The DORA survey adds a
              warning for teams: "AI doesn't fix a team; it amplifies what's already there." If releases already break
              often, a factory will send out broken releases faster.
            </>
          }
          ja={
            <>
              ファクトリーを作ると、手入れの必要な製品がもう1つ増えます。そのため、作って得をするのは、同じ種類の作業が何度も来るときです。開発者のPeter Piekarczykは2026年10月に、個人の開発ならすでにある道具で足りるので、個人用のソフトウェアファクトリーは時間の無駄だと主張しました。ただし、仕事で使う場合は例外だとしています。また、DORAの調査は、チームに向けて「AIはチームを直さない。すでにあるものを大きくするのだ」と警告しています。今でも公開したものがよく壊れるなら、ファクトリーを入れると、壊れたものがもっと速く出ていくことになります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Is your team ready?", ja: "あなたのチームは準備ができている？" }}
        hint={{
          en: "Pick an example team and read its next step. Then tick what is true for a team you know. Which missing item stops you first?",
          ja: "まず例のチームを選び、そのチームの次の一歩を読みましょう。そのあとで、あなたの知っているチームに当てはまるものにチェックを入れてみましょう。足りないもののうち、最初につまずくのはどれでしょうか。",
        }}
      >
        <Checklist />
      </Stage>

      <h2>
        <T en="Start small and measure" ja="小さく始めて測る" />
      </h2>
      <p>
        <T
          en={
            <>
              Pick one kind of work that is low risk and comes back often. In the .NET project, cleanup had the highest
              merge rate, 84.7%. Before the factory starts, write down today's numbers for the same work done by people.
              Without them you cannot tell whether anything improved. Then read every change until you have enough of them to
              trust the numbers. Watch all four numbers together, because one alone can mislead. A factory can raise its merge rate by
              trying only easy work.
            </>
          }
          ja={
            <>
              まず、リスクが低く、何度も来る作業を1種類選びます。たとえば.NETのプロジェクトでは、マージされた割合がいちばん高かったのは整理や掃除の作業で、84.7%でした。次に、ファクトリーを動かす前に、同じ作業を人がしたときの今の数字を記録しましょう。それがないと、良くなったかどうかがわかりません。動かし始めたら、数字を信じられるだけの件数がたまるまで、変更をすべて読みます。そして、4つの数字はまとめて見てください。簡単な作業だけを選べばマージ率は上げられるので、1つだけを見ると判断を間違えることがあります。
            </>
          }
        />
      </p>
      <RealPhotos ids={["model-t-finished"]} />
      <Metrics
        rows={[
          {
            name: { en: "Merge rate", ja: "マージ率" },
            how: {
              en: "Merged changes divided by all changes that were merged or closed. Count each kind of work apart.",
              ja: "マージされた変更の数を、マージされた変更と却下された変更の合計で割ります。作業の種類ごとに分けて数えます。",
            },
            example: {
              en: "The .NET runtime project merged 67.9% of its agent's pull requests and 87.1% of those from Microsoft engineers.",
              ja: ".NETランタイムのプロジェクトでマージされた割合は、エージェントのプルリクエストが67.9%、Microsoftのエンジニアのプルリクエストが87.1%でした。",
            },
          },
          {
            name: { en: "Reverts", ja: "取り消し（リバート）" },
            how: {
              en: "Merged changes that were later undone, divided by all merged changes. A mistake that nobody noticed is not in this number.",
              ja: "マージしたあとで取り消した変更の数を、マージした変更の数で割ります。ただし、だれも気づいていない間違いは、この数字に入りません。",
            },
            example: {
              en: "In the .NET project, 0.6% of the agent's merged pull requests were reverted, against 0.8% of all others.",
              ja: ".NETのプロジェクトでマージ後に取り消された割合は、エージェントのプルリクエストが0.6%、ほかのプルリクエスト全体が0.8%でした。",
            },
          },
          {
            name: { en: "Review wait", ja: "レビュー待ちの時間" },
            how: {
              en: "The median time from asking for a review to merging. Code hosts such as GitHub record both times.",
              ja: "レビューを頼んでからマージされるまでの時間の中央値です。どちらの時刻も、GitHubなどのサービスに記録が残ります。",
            },
            example: {
              en: "In the Harvard working paper, this time rose 56.1% after firms adopted agents.",
              ja: "ハーバード大学の研究者の論文では、エージェントの導入後、この時間が56.1%延びました。",
            },
          },
          {
            name: { en: "Cost of each merged change", ja: "マージ1件あたりの費用" },
            how: {
              en: (
                <>
                  All token costs, failed attempts included, plus the time people spend reading, divided by merged changes.
                  Claude Code reports the cost of a run as <code>total_cost_usd</code> when you ask for JSON output.
                </>
              ),
              ja: (
                <>
                  失敗した試行も含めたトークンの料金に、人が読む時間の費用を足し、マージされた変更の数で割ります。Claude Codeでは、出力をJSONにすると、1回の実行の料金が
                  <code>total_cost_usd</code>として出てきます。
                </>
              ),
            },
            example: {
              en: "No source in this course reports this number. The nearest is Anthropic's C compiler project, which spent just under $20,000 on nearly 2,000 sessions, or about $10 a session.",
              ja: "このコースの資料には、この数字を報告しているものがありません。いちばん近いのはAnthropicのCコンパイラのプロジェクトで、2,000回近いセッションに2万ドル弱、つまり1回あたり約10ドルを使いました。",
            },
          },
        ]}
      />

      <h2>
        <T en="What to remember from the course" ja="このコースで覚えておきたいこと" />
      </h2>
      <ol className="adopt-recap">
        {RECAP.map((r) => (
          <li key={r.id}>
            <a href={`#factory/${r.id}`}>{t(r.title)}</a>
            <span>{t(r.point)}</span>
          </li>
        ))}
      </ol>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Start this week without a factory. Take one small task, write its spec with a way to check it, and give it to
                a coding agent. Then read the result against the spec. That takes one task through
                the line, and you do the work of every station except Build.
              </>
            }
            ja={
              <>
                ファクトリーがなくても、今週から始められます。小さな作業を1つ選び、確かめ方も入れた仕様を書いて、コーディングエージェントに渡しましょう。そして、できあがったものを仕様と見比べます。これで、作る工程のほかはすべてあなたが受け持って、ラインを1周したことになります。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
