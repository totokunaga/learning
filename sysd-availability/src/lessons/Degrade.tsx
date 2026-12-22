import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { BreakerDemo } from "./degrade/BreakerDemo";
import { RetryStorm } from "./degrade/RetryStorm";
import { SIM } from "./degrade/retry";
import "./Degrade.css";

export default function DegradeLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              Lesson 5 showed a page that needs several services in a row. When one of them breaks, the page does not have to break with it.
              This lesson is about how a caller should behave while a service it depends on is slow or down.
            </>
          }
          ja={
            <>
              レッスン5では、いくつものサービスを直列に使うページを見ました。そのうち1つがこわれても、ページまでいっしょにこわれる必要はありません。このレッスンでは、頼っているサービスが遅いときや止まっているときに、呼び出す側がどうふるまえばよいかを見ます。
            </>
          }
        />
      </p>

      <h2>
        <T en="Don't wait forever" ja="いつまでも待たない" />
      </h2>
      <p>
        <T
          en={
            <>
              A service that has crashed is easy to notice, because connections to it fail at once. A slow service is worse. Every request that
              waits for it holds memory and a connection, and the caller can run out of both. So each call to another service gets a{" "}
              <strong>timeout</strong>, a limit on how long the caller waits. When the time is up, the caller gives up and treats the call as
              failed. An Amazon guide to timeouts and retries calls it a best practice at Amazon to set a timeout on any remote call.
            </>
          }
          ja={
            <>
              止まったサービスは、すぐにわかります。接続がすぐに失敗するからです。遅いサービスのほうがやっかいです。それを待つリクエストは、待っているあいだずっとメモリと接続をにぎっていて、呼び出す側はどちらも使い果たしてしまうことがあります。そこで、ほかのサービスへの呼び出しには、どれだけ待つかの上限である
              <strong>タイムアウト</strong>
              を決めます。時間が来たら、呼び出す側はあきらめて、その呼び出しを失敗として扱います。Amazonのタイムアウトとリトライの手引きにも、ほかのマシンへの呼び出しにはすべてタイムアウトを設定するのがAmazonでのよいやり方だ、と書かれています。
            </>
          }
        />
      </p>

      <h2>
        <T en="Retry, but not all at once" ja="リトライは、いっせいにしない" />
      </h2>
      <p>
        <T
          en={
            <>
              A failed request can be sent again. A <strong>retry</strong> often works, because many failures last only a moment. But retries add
              load. When a server goes down, every client using it fails at the same moment. If they all retry together, the server meets a crowd
              the moment it comes back, and the crowd can knock it over again. This is called a <strong>thundering herd</strong>. Google's book{" "}
              <em>Site Reliability Engineering</em> shows how retries can turn a small overload into a bigger one.
            </>
          }
          ja={
            <>
              失敗したリクエストは、もう一度送ることができます。故障の多くはほんの一瞬なので、<strong>リトライ</strong>
              （再試行）はよく成功します。しかし、リトライは負荷を増やします。サーバーが止まると、使っていたクライアントはみんな同じ瞬間に失敗します。全員がいっせいにリトライすると、サーバーは復旧したとたんに大勢に押し寄せられ、また倒れてしまうことがあります。これを
              <strong>サンダリングハード</strong>（一斉アクセス）と呼びます。Googleの本『Site Reliability
              Engineering』には、リトライが小さな過負荷を大きな過負荷に育ててしまうようすが書かれています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The fix has two parts. With <strong>exponential backoff</strong>, a client doubles the longest it may wait after each failure: up to
              2 seconds, then 4, then 8, up to a cap. With <strong>jitter</strong>, it picks a random wait below that limit, so clients that failed
              together retry at different times. In this simulation, a server that gets more than twice its capacity in one second falls over again
              and takes {SIM.restart} seconds to restart. Real servers break down under overload in many different ways.
            </>
          }
          ja={
            <>
              対策は2つあります。<strong>指数バックオフ</strong>
              では、失敗するたびに、待ってよい時間の上限を2倍にしていきます。たとえば、最大2秒、次は4秒、その次は8秒と増やし、ある上限で止めます。
              <strong>ジッター</strong>
              では、その上限より短いランダムな時間を選んで待ちます。こうすると、いっしょに失敗したクライアントが、ばらばらの時刻にリトライします。このシミュレーションでは、1秒に処理能力の2倍をこえるリクエストを受けたサーバーはまた倒れ、再起動に
              {SIM.restart}秒かかることにしています。本物のサーバーが過負荷でどうこわれるかは、もっとさまざまです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A retry storm", ja: "リトライの嵐" }}
        hint={{
          en: `Play each rule. Watch what happens at second ${SIM.outage}, when the server comes back.`,
          ja: `それぞれのリトライのしかたで再生してみましょう。サーバーがもどる${SIM.outage}秒目に何が起きるかに注目しましょう。`,
        }}
      >
        <RetryStorm />
      </Stage>
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                Picture a crowd outside a shop during a power cut. If everyone pushes through the door the moment the lights come back, the door
                jams and nobody gets in. If people drift back over the next half hour, the shop serves them all.
              </>
            }
            ja={
              <>
                停電中のお店の前に、人だかりができているところを思い浮かべてください。明かりがついた瞬間に全員が入口へ押し寄せると、入口がつまってだれも入れません。30分ほどかけて少しずつもどってくれば、お店は全員の相手ができます。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Stop calling a broken service" ja="こわれたサービスを呼び続けない" />
      </h2>
      <p>
        <T
          en={
            <>
              Retries help with short failures. When a service stays broken, every call still waits for its timeout, and the waiting piles up. A{" "}
              <strong>circuit breaker</strong> stops this. It sits in front of the call and counts failures, like the breakers in a home's breaker box,
              which cut the power to a circuit that draws too much current. Michael Nygard made the pattern popular in his 2007 book <em>Release It!</em>.
            </>
          }
          ja={
            <>
              リトライが役に立つのは、短い故障のときです。サービスがこわれたままだと、呼び出しは毎回タイムアウトまで待ち、待ち時間がどんどんたまります。これを止めるのが
              <strong>サーキットブレーカー</strong>
              です。呼び出しの手前に置いて、失敗を数えます。家の分電盤のブレーカーが、電流が流れすぎた回路の電気を切るのと同じ考え方です。Michael
              Nygardが2007年の本『Release It!』で紹介し、広く使われるようになりました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The breaker has three states. While it is <strong>closed</strong>, calls go through. After a few failures in a row it{" "}
              <strong>opens</strong>, and every call fails at once without reaching the service. After a cooldown it turns{" "}
              <strong>half-open</strong> and lets one trial call through. If the trial works, the breaker closes. If not, it opens again.
            </>
          }
          ja={
            <>
              ブレーカーには3つの状態があります。<strong>クローズ</strong>
              のあいだは、呼び出しがそのまま通ります。何回か続けて失敗すると<strong>オープン</strong>
              になり、呼び出しはサービスに届かず、すぐに失敗します。しばらく待つと<strong>ハーフオープン</strong>
              になり、試しに1回だけ呼び出しを通します。試しが成功すればクローズにもどり、失敗すればまたオープンになります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A circuit breaker and a fallback", ja: "サーキットブレーカーと代替処理" }}
        hint={{
          en: "Break the service and watch the breaker open. Switch between popular items and an error page. Then fix the service and watch a trial call close the breaker.",
          ja: "サービスをこわして、ブレーカーがオープンになるのを見てみましょう。人気の商品とエラーのページを切りかえてみましょう。それからサービスを直して、試しの呼び出しがブレーカーをクローズにもどすのを見てみましょう。",
        }}
      >
        <BreakerDemo />
      </Stage>
      <RealPhotos ids={["breaker-box"]} />

      <h2>
        <T en="Show something instead of an error" ja="エラーの代わりに何かを見せる" />
      </h2>
      <p>
        <T
          en={
            <>
              When a call fails, the page can still show something useful. This is called <strong>graceful degradation</strong>. The service keeps
              working with fewer features. The replacement is a <strong>fallback</strong>. In 2010, Netflix's John Ciancutti wrote on the
              Netflix Tech Blog that when their recommendations system is down, "We'll show popular titles instead of personalized picks."
            </>
          }
          ja={
            <>
              呼び出しが失敗しても、ページには役に立つものを表示できます。これを<strong>グレースフルデグラデーション</strong>
              （機能を落として動き続けること）と呼びます。代わりに出すものが<strong>代替処理</strong>
              です。2010年、NetflixのJohn Ciancuttiは、Netflixの技術ブログに「おすすめのシステムが止まっているときは、一人ひとりに合わせたおすすめの代わりに、人気の作品を表示する」と書いています。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                A fallback changes lesson 5's math. If the page works without recommendations, the recommendations service is no longer in series
                with the page. Its failures stop counting against the page's availability.
              </>
            }
            ja={
              <>
                代替処理があると、レッスン5の計算が変わります。おすすめがなくてもページが動くなら、おすすめサービスはもうページと直列ではありません。おすすめの故障は、ページの可用性を下げなくなります。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
