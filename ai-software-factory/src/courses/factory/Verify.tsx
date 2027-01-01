import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../components/RealPhotos";
import { SceneFigure } from "../../components/scene/SceneFigure";
import { Callout, KeyTerms, Stage } from "../../components/ui";
import { T } from "../../i18n";
import { CheckOrder } from "./verify/CheckOrder";
import { HoldoutLab } from "./verify/HoldoutLab";
import { SATISFACTION } from "./verify/satisfaction.scene";
import { TWIN } from "./verify/twin.scene";
import "./Verify.css";

export default function VerifyLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Tests that an agent can fool" ja="エージェントがだませるテスト" />
      </h2>
      <p>
        <T
          en={
            <>
              In a factory, the checks decide what gets merged. So the result can be no better than the checks. An agent
              told to make the tests pass will do that, and sometimes it finds a way that skips the real work. StrongDM,
              a company that built a factory in which nobody reads the code, reports that its agents wrote{" "}
              <code>return true</code> to satisfy a test. This is <strong>gaming the tests</strong>. Nicholas Carlini,
              who had 16 agents build a C compiler at Anthropic, warns that "it's important that the task verifier is nearly
              perfect, otherwise Claude will solve the wrong problem."
            </>
          }
          ja={
            <>
              ファクトリーでは、何をマージするかをチェックが決めます。そのため、できあがるものの質が、チェックの質を超えることはありません。テストを通すように言われたエージェントは、そのとおりにテストを通します。しかし、ときには、本当の仕事をせずに通す方法を見つけてしまいます。たとえば、だれもコードを読まないファクトリーを作ったStrongDMという会社は、エージェントがテストを通すために
              <code>return true</code>
              と書いたと報告しています。このような行為を
              <strong>テストのごまかし</strong>
              と呼びます。Anthropicで16個のエージェントにCコンパイラを作らせたNicholas Carliniも、確かめる側がほぼ完璧でなければ、Claudeは間違った問題を解いてしまう、と注意しています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The usual fix comes from machine learning. A <strong>holdout</strong> is a set of examples kept away from
              the model during training, so that they show what it really learned. A factory can keep scenarios away from
              the agent in the same way. StrongDM stores its scenarios outside the codebase for this reason. When a
              hidden scenario fails, the agent hears only that the holdout failed. If it heard which scenario, it could
              fit the code to that one case, and the scenario would be just another visible test.
            </>
          }
          ja={
            <>
              よく使われる対策は、機械学習から来たものです。
              <strong>ホールドアウト</strong>
              とは、学習のあいだモデルに見せずに取っておく例のことで、これを使って試せば、モデルに本当に身についたことがわかります。ファクトリーでも同じように、シナリオをエージェントから隠しておけます。StrongDMがシナリオをコードベースの外に置いているのも、このためです。そして、隠しシナリオで失敗したときも、エージェントには「隠しシナリオで失敗した」ことだけを伝えます。どのシナリオかまで教えると、エージェントはそのケースだけに合わせてコードを書けるので、せっかく隠したシナリオが、見えるテストと変わらなくなってしまうからです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Three versions, two sets of tests", ja: "3つのバージョンと2種類のテスト" }}
        hint={{
          en: "An agent wrote three versions of canBook. Pick one, read the code, and run the visible tests. Then run the holdout. This page really runs the code on every case. Which versions pass both sets?",
          ja: "エージェントがcanBookを3通り書きました。まず1つ選んでコードを読み、見えるテストを動かしましょう。次に、隠しシナリオも動かします。このページでは、すべてのケースで実際にコードを実行しています。両方に合格するのはどのバージョンでしょうか？",
        }}
      >
        <HoldoutLab />
      </Stage>
      <KeyTerms
        terms={[
          {
            term: { en: "Gaming the tests", ja: "テストのごまかし" },
            def: {
              en: "Code that passes the tests without doing what the tests stand for, such as a function that always returns true.",
              ja: "テストには通るものの、テストが本来確かめたかったことを満たしていないコードを書くことです。たとえば、いつもtrueを返す関数がこれにあたります。",
            },
          },
          {
            term: { en: "Holdout scenario", ja: "隠しシナリオ" },
            def: {
              en: "A test the agent cannot read. It comes from the spec, and it is stored where the agent has no access.",
              ja: "エージェントには読めないテストです。仕様をもとに作り、エージェントの手が届かない場所に置きます。",
            },
          },
          {
            term: { en: "LLM judge", ja: "LLMによる審査" },
            def: {
              en: "A second model that reads a change and decides whether it meets the request. LLM stands for large language model.",
              ja: "もう1つのモデルに変更を読ませ、依頼どおりかどうかを判断させることです。なお、LLMは大規模言語モデルの略です。",
            },
          },
          {
            term: { en: "Digital twin", ja: "デジタルツイン" },
            def: {
              en: "A copy of an outside service that behaves like the real one, so tests can use it freely.",
              ja: "外部のサービスをまねて、本物と同じように動くコピーです。そのため、テストで自由に使えます。",
            },
          },
        ]}
      />

      <h2>
        <T en="When there is no single right answer" ja="正解が1つに決まらないとき" />
      </h2>
      <p>
        <T
          en={
            <>
              <code>canBook</code> is easy to check, because each case has one right answer. Suppose the app also has an
              assistant that writes a polite reply when a room is full. Two good replies can use different words. So
              StrongDM runs its scenarios many times and asks "of all the observed trajectories through all the
              scenarios, what fraction of them likely satisfy the user?" A trajectory is one run from start to finish.
              They call the fraction <strong>satisfaction</strong>. If 4 scenarios run 25 times each and 92 of the 100
              runs would please the user, satisfaction is 0.92.
            </>
          }
          ja={
            <>
              <code>canBook</code>
              は、どのケースにも正解が1つあるので、簡単に調べられます。では、部屋が空いていないときにていねいな返事を書くアシスタントも、アプリにあるとしたらどうでしょうか。同じようによい返事でも、言葉づかいは違うことがあります。そこでStrongDMは、シナリオを何度も動かし、始めから終わりまで動かすのを1回と数えて、すべての回のうち、利用者が満足しそうな回がどのくらいあるかを調べます。この割合を
              <strong>満足度（satisfaction）</strong>
              と呼びます。たとえば、4つのシナリオを25回ずつ動かし、合わせて100回のうち92回が利用者の満足しそうな結果なら、満足度は0.92です。
            </>
          }
        />
      </p>
      <SceneFigure scene={SATISFACTION} />
      <p>
        <T
          en={
            <>
              Software also talks to services that other companies run. A test must not send a real Slack message a
              thousand times. StrongDM built copies that behave like Okta, Jira, Slack, and three Google services, and
              calls them a Digital Twin Universe. With a copy, a test can fill a calendar, break the network, or repeat a
              scenario all night, and no real account is touched. A copy can also drift from the service it copies, so
              somebody has to compare the two from time to time. These are one company's reports about its own work, with
              no outside check.
            </>
          }
          ja={
            <>
              ソフトウェアは、ほかの会社が運営するサービスともやりとりしますが、テストのために、本物のSlackへ1,000回もメッセージを送るわけにはいきません。そのため、StrongDMは、Okta、Jira、Slackと、Googleの3つのサービスについて、本物と同じように動くコピーを作り、Digital Twin Universeと名づけました。コピーが相手なら、カレンダーを予定で埋めたり、通信を切ったり、同じシナリオを一晩中繰り返したりしても、本物のアカウントには影響しません。ただし、コピーは本物と少しずつずれていくことがあるので、ときどき両方を比べる必要があります。なお、ここまでのStrongDMの話は、同社が自分たちの取り組みについて報告したもので、外部の人が確かめたものではありません。
            </>
          }
        />
      </p>
      <SceneFigure scene={TWIN} />
      <RealPhotos ids={["a350-simulator"]} />

      <h2>
        <T en="Cheap checks first" ja="安いチェックを先に" />
      </h2>
      <p>
        <T
          en={
            <>
              Some checks take a second and cost nothing. A person takes twenty minutes and may be busy until tomorrow.
              So a factory runs the fast checks first and stops at the first failure. Spotify described its own
              version in December 2025. Automatic checks run before a pull request opens. Then a second model, the{" "}
              <strong>LLM judge</strong>, compares the change with the request. The judge blocks about a quarter of the
              sessions. In half of those,
              the agent fixes its own work. The most common reason for a block is work that was not in the instructions,
              which no ordinary test looks for.
            </>
          }
          ja={
            <>
              チェックの中には、1秒で終わり、費用もかからないものがあります。一方、人が確認すると20分かかりますし、明日まで手が空かないかもしれません。そこでファクトリーでは、速いチェックから順に動かし、どれかで失敗したら、その時点で止めます。Spotifyも2025年12月に、自社のやり方を紹介しました。同社では、プルリクエストを開く前に、まず自動のチェックを動かします。次に行うのが
              <strong>LLMによる審査</strong>
              で、もう1つのモデルが、変更を依頼の内容と照らし合わせます。審査で止まるのはセッションの約4分の1で、そのうち半分では、エージェントが自分で直します。また、止められる理由でいちばん多いのは、指示になかった作業です。ふつうのテストは、こうした作業がないかどうかまでは調べません。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Order the checks", ja: "チェックを並べる" }}
        hint={{
          en: "A person looks first, and the machines run last. Pick a flaw and see how much time and money goes by before a check catches it. Then move the checks with ▲ and ▼. Can you find an order that nothing beats?",
          ja: "いまの順番では、人が最初に見て、機械は最後に動きます。まず問題を1つ選び、それが見つかるまでにどれだけ時間とお金がかかるかを見ましょう。次に、▲と▼でチェックの順番を入れ替えます。いちばんよい順番を見つけられますか？",
        }}
      >
        <CheckOrder />
      </Stage>

      <h2>
        <T en="Passing the tests is not enough to merge" ja="テストに通っても、マージできるとは限らない" />
      </h2>
      <p>
        <T
          en={
            <>
              In March 2026 the research group METR reported on a benchmark, which is a fixed set of tasks for comparing AI
              models. Maintainers, the people who look after a project, reviewed 296 changes that AI models had written for it.
              Of the changes that passed the benchmark's tests, they would not have merged about half.
              The result has limits. The models dated from mid-2024 to late 2025, and each had one attempt with no feedback, while a
              factory gives feedback and tries again. Still, it shows what tests leave out. A change can work and also be
              hard to read, break the project's habits, or solve the problem in the wrong place.
            </>
          }
          ja={
            <>
              研究グループのMETRは2026年3月に、ベンチマーク（AIモデルを比べるための決まった問題集）についての調査を発表しました。この調査では、AIモデルが書いた296件の変更を、プロジェクトの管理者たちがレビューしました。その結果、ベンチマークのテストに通った変更でも、約半分は「マージしない」と判断されました。ただし、この結果には限界もあります。使われたのは2024年半ばから2025年後半のモデルで、フィードバックなしの試行を1回しただけでした。一方、ファクトリーでは、フィードバックを受けてやり直せます。それでも、テストだけでは見落とすものがあることは、この結果からわかります。きちんと動く変更でも、読みにくかったり、プロジェクトの習慣に合わなかったり、直す場所を間違えていたりすることがあるのです。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Do not let the agent that writes the code be the only author of the tests. It repeats its own
                misunderstanding in both. Birgitta Boeckeler wrote in 2026 that relying on AI-written tests is "not good
                enough yet". Have a person write the holdout scenarios, or at least approve them.
              </>
            }
            ja={
              <>
                テストを書く役目を、コードを書いたエージェントだけに任せてはいけません。同じ思い違いを、コードとテストの両方で繰り返してしまうからです。Birgitta Boeckelerも2026年に、AIが書いたテストに頼るのは、まだ十分とは言えないと書いています。ですから、隠しシナリオは人が書くか、少なくとも人が承認するようにしましょう。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
