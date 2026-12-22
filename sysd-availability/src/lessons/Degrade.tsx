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
              Lesson 5 showed a page that needs several services in series. When one of them breaks, the page does not have to break with it.
              This lesson is about what a caller, the code that calls another service, should do while that service is slow or down.
            </>
          }
          ja={
            <>
              レッスン5では、いくつものサービスに直列で頼るページを見ました。そのうち1つが壊れても、ページまでいっしょに壊れる必要はありません。このレッスンでは、依存先のサービスが遅いときや止まっているときに、呼び出す側がどうすればよいかを考えます。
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
              failed. An Amazon guide to timeouts and retries says that setting a timeout on any call to another machine is a best practice at
              Amazon.
            </>
          }
          ja={
            <>
              止まってしまったサービスは、接続がその場で失敗するので、すぐに気づけます。やっかいなのは、遅いサービスのほうです。遅いサービスを待つリクエストは、そのあいだずっとメモリと接続を抱えたままです。そのため呼び出す側は、どちらも使い果たしてしまうことがあります。そこで、ほかのサービスを呼び出すときは、どこまで待つかの上限を決めておきます。これが
              <strong>タイムアウト</strong>
              です。時間が来たら、呼び出す側は待つのをやめ、その呼び出しを失敗として扱います。Amazonがタイムアウトとリトライについてまとめた手引きにも、ほかのマシンへの呼び出しには必ずタイムアウトを設定するのがAmazonで推奨されるやり方だ、と書かれています。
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
              A client can send a failed request again. This is a <strong>retry</strong>, and it often works, because many failures last only a
              moment. But retries add load. When a server goes down, every client using it fails at the same moment. If they all retry together,
              a crowd of requests hits the server as soon as it comes back and can knock it over again. This is called a{" "}
              <strong>thundering herd</strong>. Google's book <em>Site Reliability Engineering</em> shows how retries can turn a small overload
              into a bigger one.
            </>
          }
          ja={
            <>
              失敗したリクエストは、送り直せます。これを<strong>リトライ</strong>
              （再試行）といいます。故障の多くはほんの一瞬で終わるので、リトライでうまくいくことはよくあります。ただし、リトライはそのぶん負荷を増やします。サーバーが止まると、そのサーバーを使っていたクライアントは全員同時に失敗します。全員がいっせいにリトライすると、サーバーが復旧したとたんにリクエストが殺到し、サーバーがまた倒れてしまうことがあります。これを
              <strong>サンダリングハード</strong>
              （一斉アクセス）と呼びます。Googleの本『Site Reliability Engineering』は、リトライのせいで小さな過負荷が大きな過負荷に広がるようすを説明しています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The fix has two parts. With <strong>exponential backoff</strong>, a client doubles its wait limit after each failure: 2 seconds,
              then 4, then 8, and so on up to a cap. With <strong>jitter</strong>, it waits a random time below that limit, so clients that failed
              together retry at different times. In this simulation, a server that gets more than twice its capacity in one second falls over
              again and takes {SIM.restart} seconds to restart. Real servers behave in many different ways under overload.
            </>
          }
          ja={
            <>
              対策は2つあります。1つめの<strong>指数バックオフ</strong>
              では、失敗するたびに待ち時間の上限を2秒、4秒、8秒と2倍ずつのばしていき、決めておいた最大値で止めます。2つめの
              <strong>ジッター</strong>
              では、その上限までの範囲でランダムに待ち時間を選びます。こうすると、同時に失敗したクライアントも、ばらばらの時刻にリトライするようになります。このシミュレーションでは、1秒間に処理能力の2倍をこえるリクエストが来るとサーバーはまた倒れ、再起動に{SIM.restart}秒かかるものとしています。実際のサーバーが過負荷でどうなるかは、もっとさまざまです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A retry storm", ja: "リトライの嵐" }}
        hint={{
          en: `Play a minute with each retry rule. Watch what happens at second ${SIM.outage}, when the server comes back.`,
          ja: `リトライのしかたを1つずつ選んで、1分間を再生してみましょう。サーバーが復旧する${SIM.outage}秒目に何が起きるかに注目します。`,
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
                停電したお店の前に、人だかりができているところを想像してください。明かりがついた瞬間に全員が入口へ押し寄せると、入口が詰まって、だれも中に入れません。30分ほどかけて少しずつ入ってくれば、お店は全員に対応できます。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Stop calling a broken service" ja="壊れたサービスを呼び続けない" />
      </h2>
      <p>
        <T
          en={
            <>
              Retries help with short failures. When a service stays broken, every call still waits out its timeout, and the waiting calls pile
              up. A <strong>circuit breaker</strong> stops this. It sits in front of the call and counts failures. The name comes from the breakers
              in a home's breaker box, which cut the power to a circuit that draws too much current. Michael Nygard made the pattern popular in
              his 2007 book <em>Release It!</em>
            </>
          }
          ja={
            <>
              リトライが役に立つのは、故障が短いときです。サービスが壊れたままだと、呼び出しは毎回タイムアウトまで待たされ、待っている呼び出しがどんどん積み重なります。これを止めるのが
              <strong>サーキットブレーカー</strong>
              です。呼び出しの手前に置いて、失敗の回数を数えます。名前は家の分電盤にあるブレーカーから来ています。電流が流れすぎた回路の電気を切る、あのブレーカーです。2007年にMichael Nygardが本『Release It!』で取り上げ、広く知られるようになりました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The breaker has three states. While it is <strong>closed</strong>, calls go through. After a few failures in a row, it{" "}
              <strong>opens</strong>, and every call fails at once without reaching the service. After a set wait, it turns{" "}
              <strong>half-open</strong> and lets one trial call through. If the trial works, the breaker closes. If not, it opens again.
            </>
          }
          ja={
            <>
              ブレーカーには3つの状態があります。<strong>クローズ</strong>
              のあいだは、呼び出しはそのまま通ります。何回か続けて失敗すると<strong>オープン</strong>
              になり、呼び出しはサービスまで届かずに、その場で失敗します。一定時間がたつと<strong>ハーフオープン</strong>
              になり、試しに1回だけ呼び出しを通します。この試しが成功すればクローズにもどり、失敗すればまたオープンになります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A circuit breaker and a fallback", ja: "サーキットブレーカーと代替処理" }}
        hint={{
          en: "Break the service and watch the breaker open. Switch the page between popular items and an error page. Then fix the service and watch a trial call close the breaker.",
          ja: "サービスを壊して、ブレーカーがオープンになるのを確かめましょう。失敗したときの表示を「人気の商品」と「エラーページ」で切りかえて、くらべてみます。最後にサービスを直すと、試しの呼び出しでブレーカーがクローズにもどります。",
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
              When a call fails, the page can still show something useful, so the service keeps working with fewer features. This is called{" "}
              <strong>graceful degradation</strong>. The stand-in the page shows is a <strong>fallback</strong>. In 2010, Netflix's John
              Ciancutti wrote on the Netflix Tech Blog that when its recommendations system is down, "We'll show popular titles instead of
              personalized picks."
            </>
          }
          ja={
            <>
              呼び出しが失敗しても、ページには何か役に立つものを表示できます。これを<strong>グレースフルデグラデーション</strong>
              （機能を落として動き続けること）と呼びます。失敗した部分の代わりに行う処理が<strong>代替処理</strong>
              です。2010年、NetflixのJohn Ciancuttiは同社の技術ブログに、おすすめのシステムが止まっているときは「一人ひとりに合わせたおすすめの代わりに、人気の作品を表示する」と書いています。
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
                代替処理があると、レッスン5の計算が変わります。おすすめがなくてもページが動くなら、おすすめサービスはもうページと直列ではありません。おすすめサービスが故障しても、ページの可用性は下がらなくなります。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
