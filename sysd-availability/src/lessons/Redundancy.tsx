import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { LbSim } from "./redundancy/LbSim";
import { SpareHours } from "./redundancy/SpareHours";
import "./Redundancy.css";

export default function RedundancyLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The last lesson found parts whose failure alone takes a site down. The fix is <strong>redundancy</strong>,
              which means running more than one copy of a part so that a spare can take over when one copy fails. This
              lesson shows how a spare takes over, and how much it helps.
            </>
          }
          ja={
            <>
              前のレッスンでは、それ1つの故障でサイト全体が止まる部品を見つけました。その対策が<strong>冗長化</strong>
              です。部品のコピーを2つ以上動かしておき、1つが故障したら予備が代わりを務めるようにします。このレッスンでは、予備がどうやって引き継ぐのか、そしてどれくらい効くのかを見ます。
            </>
          }
        />
      </p>

      <h2>
        <T en="A load balancer spreads the work" ja="ロードバランサが仕事を分ける" />
      </h2>
      <p>
        <T
          en={
            <>
              A <strong>load balancer</strong> receives every request and passes each one to one of several servers.
              Users see one address, and the servers behind it can come and go.
            </>
          }
          ja={
            <>
              <strong>ロードバランサ</strong>
              は、すべてのリクエストを受けとり、1つずつ複数のサーバーのどれかへ渡します。ユーザーに見えるのは1つのアドレスだけなので、後ろのサーバーは増やしたり減らしたりできます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              To pass requests only to working servers, the load balancer has to know which servers work. Every few
              seconds it sends each server a small test request, called a <strong>health check</strong>. A server that
              does not answer is taken out of rotation. It goes back in once it answers again.
            </>
          }
          ja={
            <>
              動いているサーバーにだけリクエストを渡すには、ロードバランサはどのサーバーが動いているかを知る必要があります。そこで数秒ごとに、各サーバーへ小さな確認用のリクエストを送ります。これを
              <strong>ヘルスチェック</strong>
              と呼びます。応答しないサーバーは振り分け先から外され、また応答するようになったら元にもどされます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Requests through a load balancer", ja: "ロードバランサを通るリクエスト" }}
        hint={{
          en: "With health checks off, crash a server and watch the red marks. Turn health checks on, then crash another one. Then switch to active-passive and crash Server 1.",
          ja: "ヘルスチェックがオフのままサーバーを故障させ、赤い印を見ましょう。次にヘルスチェックをオンにして、別のサーバーを故障させましょう。最後にアクティブ・パッシブに切りかえて、サーバー1を故障させてみましょう。",
        }}
      >
        <LbSim />
      </Stage>

      <h2>
        <T en="Active-active and active-passive" ja="アクティブ・アクティブとアクティブ・パッシブ" />
      </h2>
      <p>
        <T
          en={
            <>
              In <strong>active-active</strong>, every server handles requests all the time. In{" "}
              <strong>active-passive</strong>, one active server handles everything while the others wait as standbys.
              When the active server fails, the load balancer sends requests to a standby instead. Switching to the
              standby is called <strong>failover</strong>.
            </>
          }
          ja={
            <>
              <strong>アクティブ・アクティブ</strong>では、すべてのサーバーがいつもリクエストを処理します。
              <strong>アクティブ・パッシブ</strong>
              では、稼働系の1台がすべてを処理し、ほかは待機系として待ちます。稼働系が故障すると、ロードバランサはリクエストを待機系へ送ります。待機系へ切りかえることを
              <strong>フェイルオーバー</strong>と呼びます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Active-active uses every server, but when one fails, the others must have room for its share of the work.
              Active-passive keeps whole servers waiting. It suits parts where only one copy may accept changes at a
              time, as in many databases. Lesson 7 shows how the copies of a database stay in step.
            </>
          }
          ja={
            <>
              アクティブ・アクティブはすべてのサーバーを使いますが、1台が故障したとき、残りのサーバーにはその分の仕事を引き受ける余裕が必要です。アクティブ・パッシブでは、サーバーをまるごと待たせておきます。変更を受けつけるコピーが一度に1つでなければならない部品に向いていて、多くのデータベースがこの形です。データベースのコピーをそろえ続けるしくみは、レッスン7で見ます。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                A spare helps only if it works at the moment it is needed. Remember the 2012 storm from the last lesson.
                The data center had backup generators, and they started. But each one failed to give steady power, so
                the servers went down when their batteries ran out. Teams now test their spares on purpose. Lesson 9
                calls this chaos engineering.
              </>
            }
            ja={
              <>
                予備が役に立つのは、必要なその瞬間にちゃんと動くときだけです。前のレッスンの2012年の嵐を思い出しましょう。そのデータセンターには予備の発電機があり、動き出しもしました。しかしどれも安定した電気を送れず、電池が切れたところでサーバーは止まりました。いまでは、チームはわざと予備を試します。これをカオスエンジニアリングと呼び、レッスン9で見ます。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["spare-generators", "spare-psu"]} />

      <h2>
        <T en="How much does a spare help?" ja="予備はどれくらい効くのか" />
      </h2>
      <p>
        <T
          en={
            <>
              Suppose each server is up a fraction <em>a</em> of the time, and the servers fail independently. The
              service is down only when every server is down at once. With <em>n</em> servers, the chance of that is
              (1 − <em>a</em>)<sup>n</sup>, so the service is up 1 − (1 − <em>a</em>)<sup>n</sup> of the time. Engineers
              say the servers are <strong>in parallel</strong>.
            </>
          }
          ja={
            <>
              各サーバーが時間の <em>a</em> の割合だけ動いていて、互いに関係なく故障するとします。サービスが止まるのは、すべてのサーバーが同時に止まったときだけです。サーバーが{" "}
              <em>n</em> 台なら、その確率は (1 − <em>a</em>)<sup>n</sup> なので、サービスが動いている割合は 1 − (1 −{" "}
              <em>a</em>)<sup>n</sup> です。このようなつなぎ方を<strong>並列</strong>と呼びます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              With two 99% servers, both are down at once 0.01 × 0.01 = 0.0001 of the time, so the service is up 99.99%.
              Each extra 99% server adds two more nines.
            </>
          }
          ja={
            <>
              99%のサーバーが2台なら、2台が同時に止まっている割合は 0.01 × 0.01 = 0.0001 なので、サービスは99.99%動きます。99%のサーバーを1台増やすたびに、「9」が2つずつ増えます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "How many spares?", ja: "予備は何台必要か" }}
        hint={{
          en: "Add servers and watch how rarely the red hours line up. Then count the load balancer and add servers again.",
          ja: "サーバーを増やして、赤い時間がそろうことがどれだけ少ないかを見ましょう。次にロードバランサも数えて、もう一度サーバーを増やしてみましょう。",
        }}
      >
        <SpareHours />
      </Stage>
      <p>
        <T
          en={
            <>
              Once you count the load balancer, more servers stop helping. The load balancer has become the single point
              of failure. No number of servers behind it can make the service more available than the load balancer
              itself. Real systems run load balancers in pairs, or use DNS to send users to more than one of them.
            </>
          }
          ja={
            <>
              ロードバランサも数えると、サーバーを増やしてもほとんど変わらなくなります。ロードバランサが単一障害点になったのです。後ろのサーバーを何台増やしても、サービスの可用性はロードバランサ自身の可用性をこえられません。実際のシステムでは、ロードバランサを2台1組で動かしたり、DNSを使ってユーザーを複数のロードバランサへ振り分けたりします。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                The formula assumes that the servers fail independently. Real servers often fail together, because they
                share a power supply, a network switch, a building, or the same bad update, like the CrowdStrike file.
                Lesson 7 shows how to place copies so that one event cannot take them all down.
              </>
            }
            ja={
              <>
                この式は、サーバーが互いに関係なく故障することを前提にしています。実際のサーバーは、いっしょに故障することがよくあります。同じ電源、同じネットワークスイッチ、同じ建物を使っていたり、CrowdStrikeのファイルのような同じ悪い更新を受けとったりするからです。1つの出来事ですべてのコピーが止まらないように置く方法は、レッスン7で見ます。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
