import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { ChaosGame } from "./practice/ChaosGame";
import { RolloutSim } from "./practice/RolloutSim";
import "./Practice.css";

export default function PracticeLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              All three outages in lesson 4 began with a change that the company made itself: a command with one wrong input at AWS, a maintenance
              command at Facebook, and a content update at CrowdStrike. Google's book <em>Site Reliability Engineering</em> reports that roughly 70%
              of outages are due to changes in a live system. So the last techniques in this course are about changing a system safely, and about
              practicing failure before it happens for real.
            </>
          }
          ja={
            <>
              レッスン4で見た3つの障害は、どれも会社が自分で加えた変更から始まりました。AWSでは入力を1つまちがえたコマンド、Facebookでは保守作業のコマンド、CrowdStrikeでは内容の更新です。Googleの本『Site
              Reliability Engineering』によると、障害の約70%は、動いているシステムへの変更が原因です。そこでこのコースの最後に、システムを安全に変える方法と、本番の前に失敗を練習する方法を見ます。
            </>
          }
        />
      </p>

      <h2>
        <T en="Ship to a few servers first" ja="まず少数のサーバーに配る" />
      </h2>
      <p>
        <T
          en={
            <>
              A <strong>canary release</strong> sends a new version to a small share of the servers first, such as 1%. A{" "}
              <strong>monitoring</strong> system measures the error rate on those servers. If it stays normal, the update goes out to more servers
              in waves. If it goes above a set line, the system <strong>rolls back</strong> to the old version, and only the users on the canary
              servers ran into the problem. The SRE book names four signals worth watching on every service: latency, traffic, errors, and saturation,
              which means how full the service is. When one of them crosses its line, the monitoring system sends an <strong>alert</strong> to the
              engineer who is <strong>on call</strong>.
            </>
          }
          ja={
            <>
              <strong>カナリアリリース</strong>では、新しい版をまず1%ほどの少数のサーバーだけに配ります。<strong>監視</strong>
              のシステムが、そのサーバーのエラー率を測ります。エラー率がふだんどおりなら、更新を段階的にほかのサーバーへ広げます。決めておいたラインをこえたら、システムは古い版に
              <strong>ロールバック</strong>
              します。問題に出会うのは、カナリアのサーバーを使っていたユーザーだけです。SREの本は、どのサービスでも見ておくべき4つの指標として、レイテンシ（応答時間）、トラフィック、エラー、飽和度（サービスがどれだけいっぱいか）を挙げています。どれかがラインをこえると、監視のシステムは
              <strong>オンコール</strong>（当番）のエンジニアに<strong>アラート</strong>を送ります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Ship an update", ja: "更新を配る" }}
        hint={{
          en: "Ship the bad update all at once, then ship it in waves, and compare how many users got it. Then try the good update both ways and compare how long each takes.",
          ja: "悪い更新を全部いっぺんに配り、次に段階的に配って、影響を受けたユーザーの数をくらべてみましょう。それから、よい更新を両方のやり方で配り、かかる時間をくらべてみましょう。",
        }}
      >
        <RolloutSim />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                The name comes from coal mines. From 1911, each British coal pit kept two canaries. Carbon monoxide has no color, smell, or taste,
                and a canary shows distress from it before people do. In December 1986, the British government announced that electronic gas
                detectors would replace the birds.
              </>
            }
            ja={
              <>
                名前の由来は炭鉱です。1911年から、イギリスの炭鉱はそれぞれ2羽のカナリアを置いていました。一酸化炭素には色もにおいも味もありませんが、カナリアは人より先に苦しむようすを見せます。1986年12月、イギリス政府は、カナリアを電子式のガス検知器に置きかえると発表しました。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["canary-coal-mine", "canary-bird", "noc-iupui"]} />
      <p>
        <T
          en={
            <>
              Lesson 3 pointed out that most techniques shrink MTTR, the time to repair, rather than MTBF. An automatic rollback is one of them.
              It does not stop a bad update from shipping, but it ends the damage quickly and keeps it to the canary's users.
            </>
          }
          ja={
            <>
              レッスン3で見たように、多くの対策はMTBFではなく、修復にかかる時間MTTRを短くするものです。自動のロールバックもその1つです。悪い更新が配られること自体は防げませんが、被害をすぐに終わらせ、カナリアのユーザーだけにとどめます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              CrowdStrike's update went out at 04:09 UTC on 19 July 2024. The company reverted it at 05:27 UTC, 78 minutes later. Machines that
              kept crashing could not download the fix, so people had to repair them by hand. CrowdStrike's Root Cause Analysis, published on 6
              August 2024, lists six findings. One of them reads: "Each Template Instance should be deployed in a staged rollout." A Template Instance is one piece of
              the content in such an update. New content now
              goes to a canary group first, then to wider rings, and is rolled back if problems are detected.
            </>
          }
          ja={
            <>
              CrowdStrikeの更新は、2024年7月19日の04:09 UTCに配られました。同社は78分後の05:27
              UTCに更新を取り消しましたが、くり返し止まるマシンは修正を受け取れず、人の手で直す必要がありました。2024年8月6日に公開されたCrowdStrikeの根本原因分析（Root
              Cause Analysis）には、6つの発見が挙げられています。その1つは「テンプレートインスタンスは、それぞれ段階的なロールアウトで配るべきである」というものです。テンプレートインスタンスとは、こうした更新に含まれる内容の1つひとつのことです。いまでは新しい内容をまずカナリアのグループに配り、それから範囲を広げ、問題が見つかればロールバックします。
            </>
          }
        />
      </p>

      <h2>
        <T en="Break it on purpose" ja="わざと壊してみる" />
      </h2>
      <p>
        <T
          en={
            <>
              A spare that has never taken over may not work when it is needed. Netflix built a tool called Chaos Monkey that randomly shuts down
              servers in its live system. John Ciancutti described it on the Netflix Tech Blog in December 2010. In a 2011 post, Netflix explained
              that it runs Chaos Monkey in the middle of a business day, with engineers standing by, so the team learns about weak spots while
              people are ready to fix them. Netflix released the code for anyone to use in 2012. Testing a system by causing failures on purpose is
              now called <strong>chaos engineering</strong>.
            </>
          }
          ja={
            <>
              一度も引き継いだことのない予備は、いざというときに動かないかもしれません。Netflixは、本番のシステムのサーバーをランダムに止めるChaos
              Monkeyという道具を作りました。2010年12月、John CiancuttiがNetflixの技術ブログでこれを紹介しています。2011年の記事でNetflixは、Chaos
              Monkeyを平日の昼間に、エンジニアが待機している状態で動かしていると説明しています。直せる人がそろっているあいだに、弱点を見つけるためです。2012年には、だれでも使えるようにコードを公開しました。わざと故障を起こしてシステムを試すことを、いまでは
              <strong>カオスエンジニアリング</strong>と呼びます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Release the monkey", ja: "モンキーを放つ" }}
        hint={{
          en: "Release the monkey several times. When it takes the site down, you have found a single point of failure. Add a spare there, and keep going until the monkey cannot take the site down.",
          ja: "何回かモンキーを放ってみましょう。サイトが止まったら、単一障害点が見つかったということです。そこに予備を足し、モンキーがサイトを止められなくなるまで続けましょう。",
        }}
      >
        <ChaosGame />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Each fix in the game is a technique from earlier in the course. The second load balancer is lesson 6's redundancy. The database
                replica is lesson 7's replication. The site that keeps working without recommendations is lesson 8's fallback.
              </>
            }
            ja={
              <>
                ゲームでの直し方は、どれもこのコースで学んだものです。2台目のロードバランサはレッスン6の冗長化、データベースのレプリカはレッスン7のレプリケーション、おすすめがなくても動くサイトはレッスン8の代替処理です。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Learn from every outage" ja="障害のたびに学ぶ" />
      </h2>
      <p>
        <T
          en={
            <>
              After an outage, the team writes a <strong>postmortem</strong>, a report on what happened, why, and what will change. The SRE book
              says a postmortem must be <strong>blameless</strong>. It names the contributing causes without blaming any person or team. When
              people fear punishment, the book warns, they stop bringing problems to light. CrowdStrike's Root Cause Analysis follows this style. It
              describes gaps in tests and checks, and names no person.
            </>
          }
          ja={
            <>
              障害のあと、チームは<strong>ポストモーテム</strong>
              （事後検証）を書きます。何が起きたか、なぜ起きたか、何を変えるかをまとめた報告です。SREの本は、ポストモーテムは
              <strong>非難しない</strong>
              ものでなければならない、と書いています。原因になったことを挙げても、個人やチームを責めません。罰をおそれると、人は問題を表に出さなくなるからです。CrowdStrikeの根本原因分析もこの書き方で、テストとチェックの穴を説明していて、個人の名前は出てきません。
            </>
          }
        />
      </p>

      <h2>
        <T en="What to take with you" ja="このコースで持ち帰ること" />
      </h2>
      <ul className="pr-takeaways">
        <li>
          <T
            en="Availability is the time a service works divided by the total time. Pick a target in nines, and spend the error budget it leaves (lessons 1 to 3)."
            ja="可用性は、サービスが動いていた時間を全体の時間で割ったものです。目標を「9」の数で決め、そこから残るエラーバジェットを使います（レッスン1〜3）。"
          />
        </li>
        <li>
          <T
            en="Every part a request needs is in series, so each one lowers the total. Find the single points of failure (lesson 5)."
            ja="リクエストに必要な部品はすべて直列なので、部品が増えるたびに全体の可用性は下がります。単一障害点を探しましょう（レッスン5）。"
          />
        </li>
        <li>
          <T
            en="Add spares that fail for different reasons: other servers, other zones, other regions (lessons 6 and 7)."
            ja="ちがう原因で故障する予備を足しましょう。別のサーバー、別のゾーン、別のリージョンです（レッスン6・7）。"
          />
        </li>
        <li>
          <T
            en="Expect the services you call to fail. Use timeouts, backoff with jitter, circuit breakers, and fallbacks (lesson 8)."
            ja="呼び出すサービスは故障するものと考えましょう。タイムアウト、ジッターつきのバックオフ、サーキットブレーカー、代替処理を使います（レッスン8）。"
          />
        </li>
        <li>
          <T
            en="Change in small steps and watch the numbers. Practice failure on purpose, and learn from each outage without blame (lesson 9)."
            ja="変更は小さく分けて配り、数字を見守りましょう。わざと失敗を練習し、障害からは非難せずに学びます（レッスン9）。"
          />
        </li>
      </ul>
      <p>
        <T
          en="Next time you build a project, draw every part a request passes through. For each part, ask what the user sees when it stops."
          ja="次に何かを作るときは、リクエストが通る部品をすべて図に描いてみましょう。そして部品ごとに、それが止まったらユーザーには何が見えるかを考えてみましょう。"
        />
      </p>
    </MotionConfig>
  );
}
