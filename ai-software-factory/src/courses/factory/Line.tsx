import { MotionConfig } from "motion/react";
import { SceneFigure } from "../../components/scene/SceneFigure";
import { Callout, KeyTerms, Stage } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import { Tour } from "./line/Tour";
import { FaultInjector } from "./line/FaultInjector";
import { LOOP } from "./line/loop.scene";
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
              が一列に並んだものです。どの工程も、1つのものを受け取り、1つの仕事をして、その結果を次の工程に渡します。工程の名前や数は会社によって違いますが、このコースでは7つに分けます。では、予約のルールが7つの工程を通っていく様子を追いましょう。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Along the line", ja: "ラインに沿って" }}
        hint={{
          en: "Press Next station to move the box, or tap any station. At each one, compare what comes in with what goes out. At which stations does a person work?",
          ja: "「次の工程」を押すと箱が進みます。工程を直接タップしてもかまいません。工程ごとに、入ってくるものと出ていくものを比べましょう。人が働いているのは、どの工程でしょう？",
        }}
      >
        <Tour />
      </Stage>
      <p>
        <T
          en={
            <>
              People work at both ends of the line. They decide what to build in the first two stations, and they handle risky
              changes and new problems in the last two. Nobody has to be present for the three stations in the middle, so those
              can run all night.
            </>
          }
          ja={
            <>
              人が働くのは、ラインの両端です。最初の2つの工程では何を作るかを決め、最後の2つの工程ではリスクの高い変更や新しい問題に対応します。一方、真ん中の3つの工程には人がいなくてもよいので、夜のあいだも動かしておけます。
            </>
          }
        />
      </p>
      <KeyTerms
        terms={[
          {
            term: { en: "Sandbox", ja: "サンドボックス" },
            def: {
              en: "A closed-off machine for the agent. What it breaks inside does not affect anything outside.",
              ja: "エージェントが作業するための、外から切り離されたマシンです。そのため、中で何かを壊しても、外には影響しません。",
            },
          },
          {
            term: { en: "Gate", ja: "ゲート" },
            def: {
              en: "A check that work has to pass before it can move on. The checks and holdout stations are gates.",
              ja: "合格しないと先へ進めないチェックのことです。このラインでは、「自動チェック」と「隠しシナリオ」の工程がゲートにあたります。",
            },
          },
          {
            term: { en: "CI", ja: "CI" },
            def: {
              en: "Short for continuous integration. A server that builds the code and runs its tests every time someone proposes a change. In many teams it does the work of the checks station.",
              ja: "継続的インテグレーションの略です。だれかが変更を提案するたびに、サーバーがコードをビルドしてテストを実行します。多くのチームでは、これが「自動チェック」の工程にあたります。",
            },
          },
          {
            term: { en: "Hand over to a person", ja: "人に引き継ぐ" },
            def: {
              en: "To stop the automatic work and ask a person to decide, because the change is risky or keeps failing.",
              ja: "変更のリスクが高いときや、何度も失敗するときに、自動で進めるのを止めて、人に判断を頼むことです。",
            },
          },
          {
            term: { en: "Production", ja: "本番環境" },
            def: {
              en: "The running system that customers use, with their real data.",
              ja: "利用者が実際に使っているシステムで、本物のデータが入っています。",
            },
          },
          {
            term: { en: "Rollback", ja: "ロールバック" },
            def: {
              en: "Putting the previous version of the software back after a bad change.",
              ja: "悪い変更を入れてしまったあとで、ソフトウェアを前の版に戻すことです。",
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
              コードを確かめる工程は2つ続いていますが、分けてあるのには理由があります。見えるテストについては、エージェントは何でも知ることができるので、自分の間違いを自分で直せます。一方、隠しシナリオについては何も知らないので、それに通るためだけのコードは書けません。この2つの工程については、「コードが動くことを確かめる」のレッスンで詳しく見ます。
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
              このようなラインを動かしている会社は、よく似た工程を自社の技術ブログで紹介しています。Stripeでは、エージェントがそれぞれ専用のマシンで働き、そこから本番環境には触れられません。このマシンは、10秒以内に用意することを目標にしています。2回目のテストでも失敗したら、仕事は人に戻ります。また、Spotifyでは、プルリクエストを出す前に、AIモデルが変更と元の依頼を見比べます。作業のおよそ4分の1がここで差し戻され、そのうち半分ではエージェントが自分で直します。なお、どの数字も、その会社自身が発表したものです。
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
                車のラインは、同じ車を何千台も作ります。しかし、ソフトウェアのラインが同じ変更を2回作ることはありません。1度マージすれば、それで済むからです。つまり、繰り返されるのは製品ではなく、通る道のほうです。ですから、それぞれの工程は、だれも見たことのない変更にも使えなければなりません。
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
              工程によって、見つけられる欠陥の種類は違います。たとえば、依頼があいまいだったことはテストではわかりませんし、本物のデータでページが遅くなることは仕様からはわかりません。また、欠陥が早く見つかるほど、無駄になる仕事は減ります。では、欠陥を1つラインに流して、どこまで進むかを見てみましょう。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Drop a flaw on the line", ja: "ラインに欠陥を流す" }}
        hint={{
          en: "Pick a flaw and watch the bug move. Then switch off the station that caught it and see what happens. Which two flaws does no other station catch?",
          ja: "欠陥を選んで、虫が進む様子を見ましょう。次に、それを見つけた工程のスイッチを切ると、どうなるかも確かめます。ほかのどの工程でも見つからない欠陥が2つありますが、それはどれでしょう？",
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
              このうち3つの欠陥には、最初に見つける工程のほかに、あとから見つけられる工程がもう1つあります。ただし、そこで見つかるのは遅くなり、利用者に届いてからになることもあります。一方、残りの2つには、代わりの工程がありません。鍵がコードに入っていてもアプリはふつうに動くので、確実に見つけられるのはスキャナーだけです。遅い検索のほうは、本物のデータを使ってはじめてわかるので、すべての工程がオンでも利用者に届きます。そのため、ラインには、ゲートだけでなく、すぐにロールバックできる仕組みも必要です。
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
              監視で見つかったことは、新しい依頼として受付に戻るので、ラインは実際には輪になっています。警報も苦情も、ほかの依頼と同じようにラインを回ります。この仕組みをいちばん進めているのが、「AIソフトウェアファクトリーとは」のレッスンに出てきたラーソンのファクトリーです。そこでは、エージェントが製品の状態をゴールと比べ、次のタスクを選びます。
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
              また、通り抜けた欠陥からは、ラインのどこに穴があるかもわかります。まずコードを直し、次に、その欠陥を見つけられたはずのチェックを加えます。たとえば、23:30〜0:30の会議についての苦情が届いたあと、チームは日付をまたぐ会議のシナリオを加えます。それからは、どの変更もこのシナリオに合格しなければなりません。
            </>
          }
        />
      </p>
      <SceneFigure scene={LOOP} />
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
                利用者に届いてしまった欠陥については、いつも2つのことを考えましょう。どの工程で見つけるべきだったでしょうか？そして、その工程では、これから何を確かめればよいでしょうか？
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
