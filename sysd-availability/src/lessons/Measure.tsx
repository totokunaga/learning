import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { BudgetMonth } from "./measure/BudgetMonth";
import { RepairTimeline } from "./measure/RepairTimeline";
import "./Measure.css";

export default function MeasureLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The last lesson counted how much downtime each promise allows. This lesson asks two questions. Where does
              downtime come from? And how does a team turn a percentage into a promise it can keep?
            </>
          }
          ja={
            <>
              前のレッスンでは、それぞれの約束で止まってよい時間を数えました。このレッスンでは2つのことを考えます。停止時間はどこから来るのか。そして、チームはパーセントの数字を、守れる約束にどうやって変えるのか。
            </>
          }
        />
      </p>

      <h2>
        <T en="Fail less often, or fix faster" ja="故障を減らすか、修理を速くするか" />
      </h2>
      <p>
        <T
          en={
            <>
              Two averages describe a part that breaks and gets fixed. The <strong>mean time between failures</strong>{" "}
              (MTBF) is how long it works, on average, before it fails. The <strong>mean time to repair</strong> (MTTR)
              is how long it takes, on average, to get it working again. Together they give its availability.
            </>
          }
          ja={
            <>
              壊れては直される部品は、2つの平均で表せます。<strong>平均故障間隔（MTBF）</strong>
              は、故障するまでに平均してどれくらい動くかです。<strong>平均修復時間（MTTR）</strong>
              は、動くようにもどすまでに平均してどれくらいかかるかです。この2つから可用性がわかります。
            </>
          }
        />
      </p>
      <p className="ms-big-formula mono">
        <T en="availability = MTBF ÷ (MTBF + MTTR)" ja="可用性 = MTBF ÷ (MTBF + MTTR)" />
      </p>
      <p>
        <T
          en={
            <>
              A server that fails every 999 hours on average and takes 1 hour to fix is up for 999 of every 1,000 hours,
              which is 99.9%. The formula has two ways up: make failures rarer, or make repairs faster. Google's{" "}
              <em>Site Reliability Engineering</em> book says the same thing in words: reliability depends on how long a
              system runs before it fails and how long repair takes.
            </>
          }
          ja={
            <>
              平均999時間ごとに故障し、直すのに1時間かかるサーバーは、1,000時間のうち999時間動いているので、可用性は99.9%です。この式から、可用性を上げる方法は2つあるとわかります。故障を減らすか、修理を速くするかです。Googleの本『Site
              Reliability
              Engineering』も同じことを言葉で書いています。信頼性は、故障するまでにどれくらい動くかと、修理にどれくらいかかるかで決まります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Sixty days of one server", ja: "1台のサーバーの60日間" }}
        hint={{
          en: "Move either slider and compare the bottom two rows. They always show the same availability, with different patterns of red.",
          ja: "どちらかのスライダーを動かして、下の2つの行を比べてみましょう。赤の並び方はちがうのに、可用性はいつも同じです。",
        }}
      >
        <RepairTimeline />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Many methods in the later lessons shrink MTTR rather than MTBF. An alert reaches a person within minutes.
                A spare server takes over within seconds. A bad update gets rolled back with one command. The parts still
                fail, but each failure ends sooner.
              </>
            }
            ja={
              <>
                このあとのレッスンに出てくる方法の多くは、MTBFではなくMTTRを小さくするものです。アラートが数分で人に届く。予備のサーバーが数秒で引き継ぐ。悪い更新を1つのコマンドでロールバックする。部品はやはり故障しますが、1回1回の故障が早く終わります。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Indicators, objectives, and agreements" ja="指標、目標、合意" />
      </h2>
      <p>
        <T
          en={
            <>
              The <em>Site Reliability Engineering</em> book uses three terms. A <strong>service level indicator</strong>{" "}
              (SLI) is a measurement, such as the share of this month's requests that succeeded. A{" "}
              <strong>service level objective</strong> (SLO) is the team's target for that measurement, such as 99.9%.
              A <strong>service level agreement</strong> (SLA) is a contract with customers that says what happens if
              the service misses its target. Usually the customers get money back.
            </>
          }
          ja={
            <>
              本『Site Reliability Engineering』は、3つの言葉を使います。<strong>サービスレベル指標（SLI）</strong>
              は測った値で、たとえば今月のリクエストのうち成功したものの割合です。<strong>サービスレベル目標（SLO）</strong>
              は、その値についてのチームの目標で、たとえば99.9%です。<strong>サービスレベル合意（SLA）</strong>
              は、サービスが目標にとどかなかったときにどうなるかを決めた、お客さんとの契約です。たいていは、お客さんにお金がもどってきます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The book's test for telling an SLO from an SLA is to ask "what happens if the SLOs aren't met?" If nothing
              happens, it is an SLO. Amazon's SLA for a single EC2 server is a real example. It promises 99.5% uptime
              each month. Below that, customers get a credit, an amount taken off a later bill, worth 10% of the month's
              bill. Below 99% the credit is 30%, and below 95% it is the whole bill. The book also advises keeping the internal SLO stricter than the promise to users, so a
              team sees trouble before its customers do.
            </>
          }
          ja={
            <>
              SLOとSLAを見分けるために、この本は「SLOを達成できなかったら何が起きるか」と問うことをすすめています。何も起きないなら、それはSLOです。本物の例に、AmazonのEC2というサービスで1台のサーバーを借りるときのSLAがあります。毎月99.5%の稼働を約束していて、それを下回ると、その月の料金の10%分のクレジットがもらえます。クレジットとは、あとの請求から差し引かれるお金のことです。99%を下回ると30%分、95%を下回ると全額分になります。この本はさらに、チームの中のSLOをユーザーへの約束よりきびしくしておくことをすすめています。そうすれば、お客さんより先にチームが問題に気づけます。
            </>
          }
        />
      </p>
      <RealPhotos ids={["noc-screens", "noc-desk"]} />

      <h2>
        <T en="The error budget" ja="エラーバジェット" />
      </h2>
      <p>
        <T
          en={
            <>
              An SLO of 99.9% also says how much downtime is allowed: 0.1% of a month, about 43.8 minutes. The book calls
              this allowance the <strong>error budget</strong>. While budget is left, the team ships new versions, and
              each release risks a little downtime. When the budget is spent, the book says releases are halted for a
              while, and the team works on testing and reliability instead. The book's teams use a budget for each
              quarter of a year. The stage below uses one month to keep it short.
            </>
          }
          ja={
            <>
              99.9%というSLOは、止まってよい時間も決めています。1か月の0.1%、約43.8分です。この本では、この止まってよい時間を
              <strong>エラーバジェット</strong>
              と呼びます。バジェットが残っているあいだ、チームは新しい版をリリースします。リリースのたびに、少し止まる危険があります。バジェットを使い切ったら、しばらくリリースを止め、テストや信頼性を上げる作業をする、とこの本は書いています。本のチームは3か月ごとのバジェットを使っていますが、下のステージでは短くするために1か月で考えます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "One month of an error budget", ja: "エラーバジェットの1か月" }}
        hint={{
          en: "Add a 30-minute incident on day 15 and watch the budget run out. Then switch the SLO to 99.99%.",
          ja: "15日目に30分のインシデントを起こして、バジェットがなくなるのを見てみましょう。それからSLOを99.99%に切りかえてみましょう。",
        }}
      >
        <BudgetMonth />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                A budget is meant to be spent. The book says "100% is the wrong reliability target for basically
                everything," with exceptions such as pacemakers. A team that never uses its budget could have shipped
                more new features with the same promise to users.
              </>
            }
            ja={
              <>
                バジェットは、使うためにあります。この本は「100%は、ほとんどすべてのものにとってまちがった信頼性の目標だ」と書いています。例外は、心臓ペースメーカーなどです。バジェットをまったく使わないチームは、ユーザーへの約束は同じまま、もっと多くの新しい機能を出せたはずなのです。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
