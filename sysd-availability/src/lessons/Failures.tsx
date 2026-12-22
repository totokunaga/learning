import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { CauseCards } from "./failures/CauseCards";
import { ChainBuilder } from "./failures/ChainBuilder";
import { SinglePoints } from "./failures/SinglePoints";
import "./Failures.css";

export default function FailuresLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The three outages in the last lesson started with a typo, a command, and a bad file. This lesson sorts the
              causes of failure into kinds. Then it shows why a system made of many parts fails more often than any one
              of its parts.
            </>
          }
          ja={
            <>
              前のレッスンの3つの障害は、入力ミス、コマンド、悪いファイルから始まりました。このレッスンでは、故障の原因を種類に分けます。そして、たくさんの部品でできたシステムが、どの部品1つよりも止まりやすい理由を見ます。
            </>
          }
        />
      </p>

      <h2>
        <T en="Six kinds of causes" ja="原因の6つの種類" />
      </h2>
      <p>
        <T
          en={
            <>
              The causes of outages fall into a few kinds. Many outages have more than one. In the S3 outage, a typo met
              a tool that had no limit on how many servers it could remove.
            </>
          }
          ja={
            <>
              障害の原因は、いくつかの種類に分けられます。原因が1つではない障害もたくさんあります。S3の障害では、入力ミスと、外せるサーバーの数に上限のないツールが重なりました。
            </>
          }
        />
      </p>
      <CauseCards />
      <RealPhotos ids={["fail-head-crash", "fail-capacitors"]} />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Google's reliability engineers found that roughly 70% of their outages come from changes to a live
                system, such as new code or new settings. They report this in the book <em>Site Reliability
                Engineering</em> (2016). Lesson 9 shows how teams make changes safer.
              </>
            }
            ja={
              <>
                Googleの信頼性エンジニアは、障害のおよそ70%が、動いているシステムへの変更、たとえば新しいプログラムや新しい設定から起きていることを見つけました。2016年の本『Site
                Reliability Engineering』で報告されています。変更を安全にする方法は、レッスン9で見ます。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Parts in a chain" ja="鎖のようにつながった部品" />
      </h2>
      <p>
        <T
          en={
            <>
              Loading one web page often takes several parts in a row. Your browser asks DNS for the site's address. A
              web server builds the page, and it reads data from a database. The page works only if every one of these
              parts works at that moment. Parts that all have to work are <strong>in series</strong>.
            </>
          }
          ja={
            <>
              1つのウェブページを開くだけでも、たいていはいくつもの部品を順に通ります。ブラウザはDNSにサイトのアドレスを聞きます。Webサーバーがページを作り、そのためにデータベースからデータを読みます。ページが動くのは、その瞬間にこれらの部品がすべて動いているときだけです。すべてが動いていなければならない部品のつなぎ方を
              <strong>直列</strong>と呼びます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Suppose each part is up 99% of the time, and the parts fail independently, which means one failing does
              not make another more likely to fail. The chance that all three work is 0.99 × 0.99 × 0.99, about 97%.
              Each part you add multiplies the total by another number below 1, so the total can only go down.
            </>
          }
          ja={
            <>
              それぞれの部品が99%の時間動いていて、互いに関係なく故障するとします。「関係なく」とは、1つが故障しても、ほかが故障しやすくはならないという意味です。3つともが動いている確率は
              0.99 × 0.99 × 0.99 で、約97%です。部品を1つ足すたびに、全体に1より小さい数をかけることになるので、全体の可用性は下がる一方です。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Build a chain of parts", ja: "部品の鎖を作る" }}
        hint={{
          en: "Send requests and watch where they fail. Then add parts and watch the total fall. Set each part to 90% to see more failures.",
          ja: "リクエストを送って、どこで失敗するかを見ましょう。次に部品を足して、全体の数字が下がるのを見ましょう。各部品を90%にすると、失敗がよく見えます。",
        }}
      >
        <ChainBuilder />
      </Stage>
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                Some old strings of holiday lights were wired in series. The current ran through one bulb after another,
                so when one bulb burned out, the whole string went dark. A longer string had more bulbs that could burn
                out.
              </>
            }
            ja={
              <>
                昔のクリスマスの電飾には、電球を直列につないだものがありました。電流が電球を1つずつ順に通るので、1つが切れると全部が消えてしまいます。長い電飾ほど、切れる電球も多くなります。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Single points of failure" ja="単一障害点" />
      </h2>
      <p>
        <T
          en={
            <>
              A <strong>single point of failure</strong> is a part whose failure alone stops the whole system. The site
              below has two web servers that do the same job, so either one can fail without anyone noticing. It has
              only one of everything else.
            </>
          }
          ja={
            <>
              <strong>単一障害点</strong>とは、それ1つが故障しただけでシステム全体が止まってしまう部品のことです。下のサイトには、同じ仕事をするWebサーバーが2台あります。だから、どちらか1台が故障しても、だれも気づきません。それ以外の部品は、どれも1つずつしかありません。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Find the single points of failure", ja: "単一障害点を探す" }}
        hint={{
          en: "Break one part, see what happens, then fix it and try the next. Find all four. Then break both web servers at once.",
          ja: "部品を1つ壊して結果を見たら、直して次を試しましょう。4つすべてを見つけたら、Webサーバーを2台同時に壊してみましょう。",
        }}
      >
        <SinglePoints />
      </Stage>
      <p>
        <T
          en={
            <>
              Power and DNS are single points of failure too, even though the team that runs this site wrote no code for
              them. The next lesson shows how to give a part a spare that takes over when it fails.
            </>
          }
          ja={
            <>
              電源やDNSも単一障害点です。このサイトを運営するチームがプログラムを書いた部品ではないのに、です。次のレッスンでは、部品が故障したときに代わりを務める予備の用意のしかたを見ます。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
