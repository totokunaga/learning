import { MotionConfig } from "motion/react";
import { Callout, KeyTerms, Stage } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { Tour } from "./line/Tour";
import { FaultInjector } from "./line/FaultInjector";
import "./Line.css";

export default function LineLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Seven stations" ja="7つの工程" />
      </h2>
      <p>
        <T
          en={
            <>
              A factory is a row of <strong>stations</strong>. A station takes one thing in, does one job on it, and
              passes the result to the next station. Companies use different names and different numbers of stations.
              This course uses seven. Follow the booking rule through all of them.
            </>
          }
          ja={
            <>
              ファクトリーは、<strong>工程</strong>
              が一列に並んだものです。どの工程も、1つのものを受け取り、1つの仕事をして、結果を次の工程に渡します。名前や数は会社によって違いますが、このコースでは7つに分けます。予約のルールが7つの工程を通っていく様子を追いましょう。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Along the line", ja: "ラインに沿って" }}
        hint={{
          en: "Press Next station to move the box, or tap any station. At each one, compare what comes in with what goes out. At which stations does a person work?",
          ja: "「次の工程」を押すと箱が進みます。工程を直接タップしてもかまいません。それぞれで、入ってくるものと出ていくものを比べましょう。人が働いているのはどの工程でしょう？",
        }}
      >
        <Tour />
      </Stage>
      <KeyTerms
        terms={[
          {
            term: { en: "Sandbox", ja: "サンドボックス" },
            def: {
              en: "A closed-off machine for the agent. What it breaks inside does not affect anything outside.",
              ja: "エージェントのための、外から切り離されたマシンです。中で何かを壊しても、外には影響しません。",
            },
          },
          {
            term: { en: "Gate", ja: "ゲート" },
            def: {
              en: "A check that work has to pass before it can move on. The checks and holdout stations are gates.",
              ja: "合格しないと先へ進めないチェックです。「自動チェック」と「隠しシナリオ」の工程がゲートです。",
            },
          },
          {
            term: { en: "Hand over to a person", ja: "人に引き継ぐ" },
            def: {
              en: "To stop the automatic work and ask a person to decide, because the change is risky or keeps failing.",
              ja: "変更のリスクが高いときや、何度も失敗するときに、自動の仕事を止めて人に判断を頼むことです。",
            },
          },
          {
            term: { en: "Production", ja: "本番環境" },
            def: {
              en: "The running system that customers use, with their real data.",
              ja: "利用者が実際に使っているシステムです。本物のデータが入っています。",
            },
          },
          {
            term: { en: "Rollback", ja: "ロールバック" },
            def: {
              en: "Putting the previous version of the software back after a bad change.",
              ja: "悪い変更のあとで、ソフトウェアを前の版に戻すことです。",
            },
          },
        ]}
      />
      <p>
        <T
          en={
            <>
              Two stations in a row test the code, and they are separate for a reason. The agent sees everything about
              the visible tests, so it can repair its own mistakes. It sees nothing of the hidden scenarios, so it
              cannot write code just to pass them. The lesson "Proving the code works" is about this pair.
            </>
          }
          ja={
            <>
              コードを確かめる工程は2つ続いていて、分けてあるのには理由があります。見えるテストについては、エージェントは何でも知ることができます。だから自分の間違いを自分で直せます。隠しシナリオについては、何も知りません。だから、それに通るためだけのコードは書けません。この2つについては「コードが動くことを確かめる」のレッスンで詳しく見ます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Companies that run such lines describe similar stations on their engineering blogs. At Stripe each agent
              works on its own machine, which has no access to production. Stripe aims to have the machine ready within
              10 seconds. If the tests still fail on the second round, the work goes back to a person. Spotify has a
              model compare each change with the original request before a pull request opens. It turns back about a
              quarter of the agent's sessions, and in half of those the agent corrects itself. These are the companies'
              own figures.
            </>
          }
          ja={
            <>
              このようなラインを動かしている会社は、よく似た工程を自社の技術ブログで紹介しています。Stripeでは、エージェントがそれぞれ専用のマシンで働き、そこから本番環境には触れません。マシンは10秒以内に用意することを目標にしています。テストの2回目でも失敗したら、仕事は人に戻ります。Spotifyでは、プルリクエストを出す前に、AIモデルが変更と元の依頼を見比べます。作業のおよそ4分の1がここで差し戻され、そのうち半分ではエージェントが自分で直します。どの数字も、その会社自身が発表したものです。
            </>
          }
        />
      </p>
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                A car line makes the same car thousands of times. A software line never makes the same change twice,
                because a merged change is done for good. What repeats is the path, not the product. So the stations
                have to work for changes that nobody has seen before.
              </>
            }
            ja={
              <>
                車のラインは、同じ車を何千台も作ります。ソフトウェアのラインが同じ変更を2回作ることはありません。1度マージすれば、それで済むからです。くり返されるのは製品ではなく、通る道のほうです。だから工程は、だれも見たことのない変更にも使えなければなりません。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["highland-park-line"]} />

      <h2>
        <T en="Which station catches what" ja="どの工程が何を見つけるか" />
      </h2>
      <p>
        <T
          en={
            <>
              Each station sees a different kind of flaw. A test cannot tell that a request was unclear. A spec cannot
              tell that a page is slow with real data. When a flaw is found early, less work is wasted. Put a flaw on
              the line and see how far it gets.
            </>
          }
          ja={
            <>
              工程によって、見つけられる欠陥の種類は違います。依頼があいまいだったことは、テストではわかりません。本物のデータでページが遅くなることは、仕様からはわかりません。早く見つかるほど、むだになる仕事は減ります。欠陥を1つラインに流して、どこまで進むかを見てみましょう。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Drop a flaw on the line", ja: "ラインに欠陥を流す" }}
        hint={{
          en: "Pick a flaw and watch the bug move. Then switch off the station that caught it and see what happens. Which two flaws does no other station catch?",
          ja: "欠陥を選んで、虫が進むのを見ましょう。次に、それを見つけた工程のスイッチを切ると、どうなるでしょう？ほかのどの工程でも見つからない欠陥が2つあります。どれでしょう？",
        }}
      >
        <FaultInjector />
      </Stage>
      <p>
        <T
          en={
            <>
              Three of these flaws have a second station behind the first. It finds them later, sometimes only after they
              have reached customers. The other two have no second station. The app works just as well with a key in its
              code, so only the scanner can be relied on to see it. The slow search shows itself only with real data, so
              it reaches customers even with every station on. A line therefore needs more than gates. It also needs a
              quick rollback.
            </>
          }
          ja={
            <>
              3つの欠陥には、最初の工程のうしろに、もう1つ見つけられる工程があります。ただし見つかるのは遅くなり、利用者に届いてからになることもあります。残りの2つには、代わりの工程がありません。鍵がコードに入っていてもアプリはふつうに動くので、確実に見つけられるのはスキャナーだけです。遅い検索は、本物のデータを使ってはじめてわかるので、すべての工程がオンでも利用者に届きます。だからラインには、ゲートだけでなく、すぐにロールバックできるしくみも必要です。
            </>
          }
        />
      </p>

      <h2>
        <T en="The end of the line feeds the start" ja="ラインの終わりは始まりにつながる" />
      </h2>
      <p>
        <T
          en={
            <>
              Monitoring sends new requests back to intake, so the line is really a loop. An alarm or a complaint goes
              around like any other request. Larson's factory, from the lesson "What is an AI software factory?", takes
              this furthest. His agent compares the product with its goal and picks the next task.
            </>
          }
          ja={
            <>
              監視は新しい依頼を受付に戻すので、ラインは実際には輪になっています。警報も苦情も、ほかの依頼と同じようにラインを回ります。これをいちばん進めているのが、「AIソフトウェアファクトリーとは」のレッスンに出てきたラーソンのファクトリーです。エージェントが製品の状態をゴールと比べ、次のタスクを選びます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A flaw that gets through also shows where the line has a gap. Fix the code first. Then add the check that
              would have caught it. After the complaint about 23:30 to 0:30, the team adds a scenario for meetings that
              pass midnight, and every later change has to pass it.
            </>
          }
          ja={
            <>
              通り抜けた欠陥は、ラインのどこに穴があるかも教えてくれます。まずコードを直します。次に、それを見つけられたはずのチェックを加えます。23:30〜0:30の会議についての苦情のあとで、チームは日付をまたぐ会議のシナリオを加えます。それからは、どの変更もこのシナリオに通らなければなりません。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Ask two questions about every flaw that reaches customers. Which station should have caught it? What
                will that station check from now on?
              </>
            }
            ja={
              <>
                利用者に届いてしまった欠陥には、いつも2つの質問をしましょう。どの工程で見つけるべきだったでしょうか？その工程は、これから何を確かめるようにすればよいでしょうか？
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
