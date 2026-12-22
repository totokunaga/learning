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
              前のレッスンでは、約束ごとに止まってよい時間を計算しました。このレッスンで考えるのは、次の2つです。停止時間は何によって決まるのか。そして、チームはパーセントの数字を、どうやって守れる約束に変えるのか。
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
              壊れては直される部品の様子は、2つの平均値で表せます。<strong>平均故障間隔（MTBF）</strong>
              は、故障するまでに平均してどれくらい動き続けるかを表します。<strong>平均修復時間（MTTR）</strong>
              は、故障してから元どおり動くまでに、平均してどれくらいかかるかを表します。この2つがわかれば、可用性を計算できます。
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
              which is 99.9%. The formula gives two ways to raise availability: make failures rarer, or make repairs
              faster. Google's <em>Site Reliability Engineering</em> book says the same thing in words. Reliability
              depends on how long a system runs before it fails and how long it takes to repair.
            </>
          }
          ja={
            <>
              平均999時間ごとに故障し、直すのに1時間かかるサーバーは、1,000時間のうち999時間動いているので、可用性は99.9%です。この式から、可用性を上げる方法は2つあるとわかります。故障を減らすか、修理を速くするかです。Googleの本『Site
              Reliability
              Engineering』にも、信頼性は故障するまでに動く時間と、修理にかかる時間で決まる、と書かれています。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Sixty days of one server", ja: "1台のサーバーの60日間" }}
        hint={{
          en: "Move either slider and compare the bottom two rows. They always show the same availability, with different patterns of red.",
          ja: "どちらかのスライダーを動かして、下の2行を比べてみましょう。赤の並び方はちがうのに、可用性はいつも同じです。",
        }}
      >
        <RepairTimeline />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Many methods in the later lessons cut MTTR instead of raising MTBF. An alert reaches a person within
                minutes. A spare server takes over within seconds. One command rolls back a bad update. The parts still
                fail, but each failure ends sooner.
              </>
            }
            ja={
              <>
                このあとのレッスンで出てくる方法の多くは、MTBFをのばすのではなく、MTTRを短くするものです。アラートが数分で担当者に届く。予備のサーバーが数秒で仕事を引き継ぐ。不具合のある更新を、コマンド1つでロールバックする。部品が故障することは変わりませんが、1回ごとの故障が早く終わります。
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
              『Site Reliability Engineering』では、次の3つの用語を使います。<strong>サービスレベル指標（SLI）</strong>
              は実際に測った値のことで、たとえば「今月のリクエストのうち成功した割合」です。
              <strong>サービスレベル目標（SLO）</strong>
              は、その値についてチームが決めた目標で、たとえば「99.9%」です。<strong>サービスレベル合意（SLA）</strong>
              は、サービスが目標を下回ったときにどうするかを定めた、お客さんとの契約です。たいていは、お客さんにお金が返ってきます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              To tell an SLO from an SLA, the book suggests asking "what happens if the SLOs aren't met?" If nothing
              happens, it is an SLO. Amazon's SLA for a single EC2 server is a real example. It promises 99.5% uptime
              each month. If a month falls below that, customers get a credit worth 10% of that month's bill. A credit is
              an amount taken off a later bill. Below 99% the credit is 30%, and below 95% it is the whole bill. The
              book also advises keeping the internal SLO stricter than the promise to users, so a team sees trouble
              before its customers do.
            </>
          }
          ja={
            <>
              SLOとSLAを見分けるには、「SLOを達成できなかったら何が起きるか」と考えてみるとよい、とこの本は書いています。何も起きないなら、その目標はSLOです。実際の例を見てみましょう。AmazonのEC2というサービスでは、サーバーを1台借りたときのSLAで、毎月99.5%の稼働を約束しています。ある月の稼働が99.5%を下回ると、その月の料金の10%分のクレジットがもらえます。クレジットとは、あとの請求額から差し引かれる金額のことです。99%を下回ると30%分、95%を下回ると全額分になります。この本はさらに、チーム内部のSLOを、ユーザーに約束する値よりもきびしくしておくようすすめています。そうしておけば、お客さんより先にチームが問題に気づけます。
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
              An SLO of 99.9% also sets how much downtime is allowed, 0.1% of a month or about 43.8 minutes. The book
              calls this allowance the <strong>error budget</strong>. Each <strong>incident</strong>, an unplanned
              stretch when the service is down or failing, spends part of the budget. While some budget is left, the
              team ships new versions, and each release risks a little downtime. When the budget runs out, the book
              says, releases stop for a while and the team works on testing and reliability instead. The teams in the
              book set one budget per quarter, which is three months. The demo below uses one month to keep it short.
            </>
          }
          ja={
            <>
              99.9%というSLOを決めると、止まってよい時間も決まります。1か月の0.1%、約43.8分です。この本では、この止まってよい時間を
              <strong>エラーバジェット</strong>
              と呼びます。サービスが予定外に止まったり、正しく動かなくなったりするできごとを<strong>インシデント</strong>
              といい、インシデントが起きるたびにバジェットが減っていきます。バジェットが残っているあいだ、チームは新しいバージョンをリリースします。リリースには、そのたびに少し止まる危険があります。バジェットを使い切ったら、しばらくリリースを止めて、テストや信頼性を上げる作業に取り組む、とこの本は書いています。本に出てくるチームは3か月ごとにバジェットを決めていますが、下の図では話を短くするために1か月で考えます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "One month of an error budget", ja: "エラーバジェットの1か月" }}
        hint={{
          en: "Add a 30-minute incident on day 15 and watch the budget run out. Then switch the SLO to 99.99%.",
          ja: "15日目に30分のインシデントを起こして、バジェットがなくなる様子を見てみましょう。次に、SLOを99.99%に切りかえてください。",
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
                more new features and still kept its promise to users.
              </>
            }
            ja={
              <>
                バジェットは使うためのものです。この本には「100%は、ほとんどすべてのものにとって、まちがった信頼性の目標だ」とあり、例外として心臓ペースメーカーなどをあげています。バジェットをまったく使わないチームは、ユーザーとの約束を守ったまま、もっと多くの新機能を出せたはずです。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
