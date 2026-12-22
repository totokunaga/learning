import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { DayStrip } from "./what-is/DayStrip";
import { LatencyLimit } from "./what-is/LatencyLimit";
import "./WhatIs.css";

export default function WhatIsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              You open an app to buy a train ticket or send a message. Either it works, or it does not.{" "}
              <strong>Availability</strong> measures how often a service works when people try to use it. It is a
              number from 0 to 1, usually written as a percentage.
            </>
          }
          ja={
            <>
              電車のきっぷを買ったり、メッセージを送ったりするためにアプリを開きます。アプリは動くか、動かないかのどちらかです。
              <strong>可用性</strong>
              は、人がサービスを使おうとしたときに、どれくらいの割合で動いているかを表す数です。0から1までの数で、ふつうはパーセントで書きます。
            </>
          }
        />
      </p>

      <h2>
        <T en="Time up divided by total time" ja="動いていた時間を、全体の時間で割る" />
      </h2>
      <p>
        <T
          en={
            <>
              The simplest way to measure it is with a clock. Availability is the time the service worked divided by the
              total time. Engineers say a service is <strong>up</strong> while it works and <strong>down</strong> while
              it does not. A shop website that is up for 23 of the 24 hours in a day has an availability of 23 ÷ 24,
              about 95.8%, for that day. The hour it was down is called <strong>downtime</strong>.
            </>
          }
          ja={
            <>
              いちばん簡単な測り方は、時計を使う方法です。可用性は、サービスが動いていた時間を全体の時間で割ったものです。エンジニアは、サービスが動いている状態を
              <strong>稼働中（アップ）</strong>、動いていない状態を<strong>停止中（ダウン）</strong>
              と呼びます。あるお店のウェブサイトが1日24時間のうち23時間動いていたら、その日の可用性は 23 ÷ 24
              で約95.8%です。止まっていた1時間を<strong>停止時間（ダウンタイム）</strong>と呼びます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A shopper does not see the whole day. They see only the moment they visit. So teams also count{" "}
              <strong>requests</strong>, the messages a user's device sends to ask the service for something. Google's
              book <em>Site Reliability Engineering</em> describes both measures: time up divided by total time, and
              successful requests divided by all requests. In the shop below, most shoppers come in the evening.
            </>
          }
          ja={
            <>
              買い物客には、1日全体は見えません。見えるのは、自分がサイトを開いたその瞬間だけです。そこでエンジニアは、
              <strong>リクエスト</strong>
              の数も数えます。リクエストとは、ユーザーの機器がサービスに「これをください」と送るメッセージのことです。Googleの本『Site
              Reliability
              Engineering』は、2つの測り方を説明しています。動いていた時間を全体の時間で割る方法と、成功したリクエストの数をすべてのリクエストの数で割る方法です。下のお店では、買い物客の多くは夜に来ます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "One day of a shop website", ja: "あるお店のウェブサイトの1日" }}
        hint={{
          en: "Click the 3:00 hour to fix it, then click the 20:00 hour to break it. Both days have 23 hours up. Compare the shoppers served.",
          ja: "3時の枠をクリックして直し、20時の枠をクリックして止めてみましょう。どちらも動いていた時間は23時間です。使えた買い物客の数を比べてみましょう。",
        }}
      >
        <DayStrip />
      </Stage>
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                Think of a shop with its lights on and its door locked. Inside, everything runs. Outside, nobody can get
                in. A server can be switched on and running while its network link is broken, and for users that is
                downtime. Availability is measured from the user's side of the door.
              </>
            }
            ja={
              <>
                明かりはついているのに、入り口のドアにかぎがかかっているお店を思い浮かべてください。中ではすべてが動いていますが、外からはだれも入れません。サーバーも、電源が入って動いているのに、ネットワークの接続が切れていることがあります。ユーザーから見れば、それは停止時間です。可用性は、ドアの外にいるユーザーの側から測ります。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["first-web-server", "cern-www-racks"]} />

      <h2>
        <T en="Slow counts as down" ja="遅すぎるのも「止まっている」" />
      </h2>
      <p>
        <T
          en={
            <>
              A page that takes a minute to load is almost as bad as a page that never loads, because most people give up
              first. So teams often count a request as good only if a correct answer comes back within a time limit. The
              time from request to answer is called <strong>latency</strong>. The <em>Site Reliability Engineering</em>{" "}
              book gives goals such as "99% of Get RPC calls will complete in less than 100 ms." An RPC is a request
              from one program to another, and 1 ms is a thousandth of a second.
            </>
          }
          ja={
            <>
              表示に1分かかるページは、まったく表示されないページとほとんど同じです。多くの人は、表示される前にあきらめてしまうからです。そこで、正しい答えが決まった時間内に返ってきたときだけ、リクエストを成功とみなすことがよくあります。リクエストを送ってから答えが返るまでの時間を
              <strong>レイテンシ（応答時間）</strong>と呼びます。本『Site Reliability
              Engineering』には、「Getという種類のRPCの99%が100 ms未満で完了する」といった目標の例がのっています。RPCは、あるプログラムから別のプログラムへのリクエストのことです。1
              msは1000分の1秒です。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              That time limit is a choice a team makes. Change the limit, and the same minute of traffic gets a different
              availability.
            </>
          }
          ja={<>この時間の制限は、チームが自分たちで決めるものです。制限を変えると、同じ1分間の通信でも可用性が変わります。</>}
        />
      </p>
      <Stage
        title={{ en: "Where do you draw the line?", ja: "どこで線を引くか" }}
        hint={{
          en: "Drag the slider from no limit down to 100 ms and watch requests turn red.",
          ja: "スライダーを「制限なし」から100 msまで動かして、リクエストが赤に変わるのを見てみましょう。",
        }}
      >
        <LatencyLimit />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Before anyone can say a service was 99% available, someone has to decide what "available" means. Up by
                the clock, or requests served? Any answer, or only answers that came back within 300 ms? Each choice gives a
                different number for the same day.
              </>
            }
            ja={
              <>
                「このサービスの可用性は99%だった」と言う前に、だれかが「動いている」の意味を決めなければなりません。時計で測るのか、リクエストで数えるのか。どんな答えでもよいのか、300
                ms以内に返った答えだけを数えるのか。決め方がちがえば、同じ1日でも数字はちがってきます。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Why it matters" ja="なぜ大事なのか" />
      </h2>
      <p>
        <T
          en={
            <>
              When a shop's website is down, shoppers cannot buy anything, and some of them buy from another shop
              instead. When a bank, a map, or a messaging app is down, people cannot pay, find their way, or reach their
              family. The next lesson shows how engineers write availability as a count of nines, and why each extra
              nine is a much bigger promise.
            </>
          }
          ja={
            <>
              お店のウェブサイトが止まると、買い物客は何も買えません。中には、ほかのお店で買ってしまう人もいます。銀行や地図、メッセージのアプリが止まると、人はお金を払えず、道がわからず、家族と連絡がとれなくなります。次のレッスンでは、エンジニアが可用性を「9」の数で表す方法と、9が1つ増えるだけで約束がずっと大きくなる理由を見ます。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
