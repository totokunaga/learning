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
              You open an app to buy a train ticket or send a message. It either works or it does not.{" "}
              <strong>Availability</strong> measures how often a service works when people try to use it. It is a
              number from 0 to 1, usually written as a percentage.
            </>
          }
          ja={
            <>
              電車のきっぷを買うときも、メッセージを送るときも、私たちはアプリを開きます。そのとき、アプリは動くか動かないかのどちらかです。
              <strong>可用性</strong>
              は、使おうとしたときにサービスがどれくらいの割合で動いているかを示す数です。0から1までの値をとり、ふつうはパーセントで書きます。
            </>
          }
        />
      </p>

      <h2>
        <T en="Uptime divided by total time" ja="稼働時間を全体の時間で割る" />
      </h2>
      <p>
        <T
          en={
            <>
              The simplest way to measure availability is with a clock. Engineers say a service is <strong>up</strong>{" "}
              while it works and <strong>down</strong> while it does not. The time it is up is its{" "}
              <strong>uptime</strong>, and the time it is down is its <strong>downtime</strong>. Availability is uptime
              divided by total time. A shop website that is up for 23 of the 24 hours in a day has an availability of
              23 ÷ 24, about 95.8%, for that day.
            </>
          }
          ja={
            <>
              いちばん簡単なのは、時計で測る方法です。エンジニアは、サービスが動いている状態を
              <strong>稼働中（アップ）</strong>、止まっている状態を<strong>停止中（ダウン）</strong>
              と呼びます。動いていた時間が<strong>稼働時間</strong>、止まっていた時間が
              <strong>停止時間（ダウンタイム）</strong>
              です。可用性は、稼働時間を全体の時間で割って求めます。たとえば、あるお店のウェブサイトが1日24時間のうち23時間動いていたら、その日の可用性は
              23 ÷ 24 で約95.8%です。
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
              book <em>Site Reliability Engineering</em> describes both measures: uptime divided by total time, and
              successful requests divided by all requests. In the shop below, most shoppers come in the evening.
            </>
          }
          ja={
            <>
              買い物客が知っているのは1日全体のことではなく、自分がサイトを開いたその瞬間のことだけです。そこでエンジニアは、
              <strong>リクエスト</strong>
              も数えます。リクエストとは、ユーザーのスマートフォンやパソコンが、サービスに「これをください」と頼むために送るメッセージのことです。Googleの本『Site
              Reliability
              Engineering』でも、2つの測り方が紹介されています。稼働時間を全体の時間で割る方法と、成功したリクエストの数をすべてのリクエストの数で割る方法です。下のお店では、買い物客の多くが夜にやって来ます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "One day of a shop website", ja: "あるお店のウェブサイトの1日" }}
        hint={{
          en: "Click the 3:00 hour to fix it, then click the 20:00 hour to break it. Either way the site is up for 23 hours. Compare how many shoppers it serves.",
          ja: "3時台の枠をクリックして直し、次に20時台の枠をクリックして止めてください。どちらの日も稼働時間は23時間ですが、買い物できた客の数はどう変わるでしょうか。",
        }}
      >
        <DayStrip />
      </Stage>
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                Think of a shop with its lights on and its door locked. Inside, everything is running. Outside, nobody can
                get in. A server can be switched on and running while its network link is broken, and for users that is
                downtime. Availability is measured from the user's side of the door.
              </>
            }
            ja={
              <>
                明かりはついているのに、入り口にかぎがかかっているお店を思い浮かべてください。店の中はいつもどおりでも、外からはだれも入れません。サーバーも同じです。電源が入って動いていても、ネットワークの接続が切れていれば、ユーザーにとっては停止時間です。可用性は、ドアの外にいるユーザーの側から測ります。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["first-web-server", "cern-www-racks"]} />

      <h2>
        <T en="Slow counts as down" ja="遅すぎれば、止まっているのと同じ" />
      </h2>
      <p>
        <T
          en={
            <>
              A page that takes a minute to load is almost as bad as a page that never loads, because most people give up
              before it appears. So teams often count a request as good only if a correct answer comes back within a time
              limit. The time from request to answer is called <strong>latency</strong>. The{" "}
              <em>Site Reliability Engineering</em> book gives example goals, such as 99% of Get RPC calls finishing in under
              100 ms. An RPC is a request from one program to another. A millisecond (ms) is a thousandth of a
              second.
            </>
          }
          ja={
            <>
              表示に1分かかるページは、まったく表示されないページとほとんど変わりません。多くの人は、表示される前にあきらめてしまうからです。そこで多くのチームは、正しい答えが決まった時間内に返ってきたときだけ、そのリクエストを成功とみなします。リクエストを送ってから答えが返ってくるまでの時間を
              <strong>レイテンシ（応答時間）</strong>と呼びます。『Site Reliability
              Engineering』には、Getという種類のRPCの99%を100 ms未満で完了させる、といった目標の例がのっています。RPCとは、あるプログラムが別のプログラムに送るリクエストのことです。msはミリ秒のことで、1
              msは1000分の1秒です。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Each team chooses its own time limit. Change the limit, and the same minute of requests gets a different
              availability.
            </>
          }
          ja={<>この制限時間は、チームが自分たちで決めます。制限時間を変えると、同じ1分間のリクエストでも可用性が変わります。</>}
        />
      </p>
      <Stage
        title={{ en: "Where do you draw the line?", ja: "どこに線を引く？" }}
        hint={{
          en: "Drag the slider from no limit down to 100 ms and watch requests turn red.",
          ja: "スライダーを「制限なし」から100 msまで動かして、リクエストが赤くなっていく様子を見てみましょう。",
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
                「このサービスの可用性は99%だった」と言う前に、まず「動いている」とは何かを決めなければなりません。時計で測るのか、リクエストで数えるのか。どんな答えでもよいのか、300
                ms以内に返ってきた答えだけを数えるのか。決め方がちがえば、同じ1日でも数字は変わります。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Why it matters" ja="なぜ大切なのか" />
      </h2>
      <p>
        <T
          en={
            <>
              When a shop's website is down, shoppers cannot buy anything, and some of them buy from another shop
              instead. When a bank, a map, or a messaging app is down, people cannot pay, find their way, or reach their
              family. The next lesson shows how engineers write availability as a count of nines, and why each extra
              nine is a much harder promise to keep.
            </>
          }
          ja={
            <>
              お店のウェブサイトが止まると、買い物客は何も買えません。ほかのお店で買ってしまう人もいるでしょう。銀行や地図、メッセージのアプリが止まれば、お金を払えない、道がわからない、家族と連絡がとれない、といったことが起こります。次のレッスンでは、エンジニアが可用性を「9」の数で表す方法と、9が1つ増えるだけで約束がずっときびしくなる理由を見ていきます。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
