import { MotionConfig } from "motion/react";
import { Callout, KeyTerms, Stage } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { Diagnosis } from "./pitfalls/Diagnosis";
import { RetryBudget } from "./pitfalls/RetryBudget";
import "./Pitfalls.css";

export default function PitfallsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="The costly failures look like success" ja="高くつく失敗は、成功に見える" />
      </h2>
      <p>
        <T
          en={
            <>
              Spotify's engineers list three ways a run of their coding agent can fail. It may produce no change at all.
              It may produce a change that fails the automatic checks. Or it may produce a change that passes every check
              and is still wrong. The first two waste money, but somebody sees them. The third one reaches your users.
            </>
          }
          ja={
            <>
              Spotifyのエンジニアは、自社のコーディングエージェントの失敗を3つに分けています。1つ目は、変更を何も出せないこと。2つ目は、出した変更が自動チェックに落ちること。3つ目は、すべてのチェックに合格したのに、まちがっていることです。はじめの2つはお金のむだですが、だれかが気づきます。3つ目は、そのまま利用者に届いてしまいます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              This lesson covers seven failures. The first few happen inside one run, and the later ones build up in the
              team over months. Each has a sign you can look for, a cause, and a fix. The incident reports below are
              invented, but a company or a researcher has described each kind of failure.
            </>
          }
          ja={
            <>
              このレッスンでは、7つの失敗を取り上げます。1回の作業の中で起きるものもあれば、何か月もかけてチームの中で進むものもあります。どれにも、気づくための兆候と、原因と、対策があります。下の障害の報告は作り話ですが、どの種類の失敗も、会社や研究者が実際に報告しているものです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "What went wrong?", ja: "何が起きた？" }}
        hint={{
          en: "Read each report from the meeting room app and pick the failure behind it. A wrong pick shows you the sign of the failure you chose. A right pick shows the cause and the fix. Can you solve all seven?",
          ja: "会議室アプリで起きた障害の報告を読み、裏にある失敗を選びましょう。まちがえると、選んだ失敗の兆候が出ます。正解すると、原因と対策が出ます。7件すべて解けるでしょうか。",
        }}
      >
        <Diagnosis />
      </Stage>
      <p>
        <T
          en={
            <>
              Code that nobody reads is hard to notice early, because each change still passes its tests. HumanLayer
              stopped reading its code in July 2025. After about the third incident, in November, it decided to
              rewrite, and a cofounder spent two weeks on it by hand. HumanLayer sells tools for people and agents working
              together, so it gains if you agree. OpenAI's team kept its code in shape in another way. It used every
              Friday, 20% of the week, for cleaning, until recurring agents could do it.
            </>
          }
          ja={
            <>
              「だれも読まないコード」には、早いうちに気づきにくいものです。1つ1つの変更は、テストに合格しているからです。HumanLayerは、2025年7月に自社のコードを読むのをやめました。11月、3回目くらいの障害のあとで書き直しを決め、共同創業者が2週間かけて手で書き直しました。ただしHumanLayerは、人とエージェントが一緒に働くための道具を売る会社です。この話に納得する人が増えれば、会社の得になります。OpenAIのチームは別のやり方でコードを保ちました。定期的に動くエージェントに任せられるようになるまで、毎週金曜日、つまり1週間の20%を掃除にあてたのです。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                When the same mistake happens twice, turn it into a rule, a test, or a linter check. That is advice from the
                company deepsense.ai. A person who repairs the code by hand fixes one change. A new check fixes every
                change after it.
              </>
            }
            ja={
              <>
                同じまちがいが2回起きたら、ルールかテストかリンターのチェックに変えましょう。これはdeepsense.aiという会社の助言です。人が手でコードを直しても、直るのはその変更だけです。チェックを1つ足せば、それより後の変更すべてに効きます。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Set a budget for retries" ja="再試行の予算を決める" />
      </h2>
      <p>
        <T
          en={
            <>
              When a check fails, the agent tries again, and often that is enough. But every try costs tokens. Anthropic
              reports that an agent uses about 4 times the tokens of a chat, and a group of agents about 15 times. A{" "}
              <strong>retry budget</strong> is a limit on attempts and on money. When the budget runs out, the order goes to
              a person. In Claude Code, for example, the option <code>--max-budget-usd</code> sets the limit on money for one run.
            </>
          }
          ja={
            <>
              チェックに落ちると、エージェントはやり直します。それで直ることもよくあります。でも、やり直すたびにトークンの料金がかかります。Anthropicの報告では、エージェントが使うトークンはチャットの約4倍、複数のエージェントを組み合わせると約15倍です。そこで、試行の回数と金額に上限を決めます。これが<strong>再試行の予算</strong>です。使い切ったら、作業を人に引き継ぎます。たとえばClaude Codeでは、<code>--max-budget-usd</code>というオプションで、1回の実行に使う金額の上限を決められます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "How many tries are worth it?", ja: "何回までやり直す？" }}
        hint={{
          en: "Raise the attempts from 1 to 10 and watch how little the last ones add. Look at the cost of each finished order while you do it. Then tick the box about wrong specs, and raise the attempts again.",
          ja: "試行の上限を1回から10回まで増やし、あとの試行ほど増える分が小さくなる様子を見ましょう。完成した1件あたりの料金も見ておきます。次に、仕様がまちがっている場合のチェックを入れて、もう一度上限を増やしてみましょう。",
        }}
      >
        <RetryBudget />
      </Stage>
      <p>
        <T
          en={
            <>
              This calculator assumes that attempts are <strong>independent</strong>, like tosses of a coin, so each one has
              the same chance. Real retries are not. The same agent reads the same spec and often repeats the same mistake,
              so later tries may do worse than the chart shows. The box about wrong specs adds a little of that. With
              independent tries, a higher limit does not change the cost of each finished order. Once some orders are
              stuck, every extra attempt raises it. The starting cost of $10 is a rough figure from Anthropic's C compiler
              project, which spent just under $20,000 on nearly 2,000 sessions.
            </>
          }
          ja={
            <>
              この計算では、試行どうしが<strong>独立</strong>だとしています。コイン投げのように、毎回同じ確率で合格するということです。でも、本物のやり直しは独立ではありません。同じエージェントが同じ仕様を読むので、同じまちがいをくり返しやすく、あとの試行の成績はグラフより悪くなりがちです。仕様がまちがっている場合のチェックは、その一部を取り入れたものです。試行が独立なら、上限を上げても、完成した1件あたりの料金は変わりません。でも、何度やっても終わらない作業が混ざると、上限を上げるほど高くなります。はじめの値の10ドルは、AnthropicがCコンパイラを作ったプロジェクトから出したおおよその数字です。2,000回近いセッションに、2万ドル弱を使いました。
            </>
          }
        />
      </p>

      <h2>
        <T en="Let trust follow the numbers" ja="信頼は数字に合わせて広げる" />
      </h2>
      <p>
        <T
          en={
            <>
              The seventh failure happens in people. Simon Willison warns that each unreviewed success makes the next
              unreviewed merge feel safer. A good run proves less than it seems to. Suppose 1 change in 20 from your factory
              is bad. You would still see 60 good changes in a row about 5% of the time. And 60 good changes to page
              layouts say nothing about payments.
            </>
          }
          ja={
            <>
              7つ目の失敗は、人の側で起きます。Simon Willisonは、レビューなしでうまくいくたびに、次もレビューなしで大丈夫だと感じてしまう、と警告しています。うまくいった回数は、思うほど強い証拠にはなりません。たとえば、ファクトリーの変更の20件に1件が悪いとしましょう。それでも、60件続けて問題が出ないことが、約5%の確率で起こります。それに、ページの見た目の変更が60件うまくいっても、支払いの変更については何もわかりません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              So count, and count each kind of work apart. Microsoft's .NET runtime team reported in March 2026 on 878
              pull requests from an agent. Of those for cleanup work, 84.7% were merged. For performance work, it was 54.5%.
              These are one project's own records, and people chose which tasks to give the agent. A team with such numbers can stop reading one
              kind of change and keep reading another.
            </>
          }
          ja={
            <>
              だから、数えましょう。それも、仕事の種類ごとに分けて数えます。Microsoftの.NETランタイムのチームは2026年3月に、エージェントが出した878件のプルリクエストの結果を報告しました。マージされた割合は、整理や掃除の作業では84.7%、性能を上げる作業では54.5%でした。これは1つのプロジェクトの記録で、どの作業をエージェントに任せるかは人が選んでいます。それでも、こうした数字があれば、ある種類の変更は読むのをやめ、別の種類は読み続ける、と決められます。
            </>
          }
        />
      </p>
      <RealPhotos ids={["ariane-fragment"]} />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                The guidance software in the photo had already flown on Ariane 4 rockets. That record was real, but it was about a
                different rocket. Past success counts only for conditions like the ones you tested.
              </>
            }
            ja={
              <>
                写真のロケットの誘導ソフトウェアは、その前にアリアン4で実際に飛んでいました。その実績は本物ですが、別のロケットでの実績です。過去の成功が役に立つのは、試したときと条件が似ている場合だけです。
              </>
            }
          />
        </p>
      </Callout>
      <KeyTerms
        terms={[
          {
            term: { en: "Incident", ja: "障害" },
            def: {
              en: "An event that breaks the service for users, such as a page that does not load or a booking that disappears.",
              ja: "ページが開かない、予約が消えるなど、利用者がサービスをきちんと使えなくなる出来事です。",
            },
          },
          {
            term: { en: "Retry budget", ja: "再試行の予算" },
            def: {
              en: "The most attempts and the most money that one order may use before it goes to a person.",
              ja: "1つの作業に使ってよい試行の回数と金額の上限です。使い切ったら、人に引き継ぎます。",
            },
          },
          {
            term: { en: "Independent", ja: "独立" },
            def: {
              en: "Two tries are independent when the result of one tells you nothing about the other. Coin tosses are. Retries by the same agent are not.",
              ja: "片方の結果が、もう片方について何も教えてくれないことです。コイン投げは独立ですが、同じエージェントのやり直しは独立ではありません。",
            },
          },
        ]}
      />
    </MotionConfig>
  );
}
