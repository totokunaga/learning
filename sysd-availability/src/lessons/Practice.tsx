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
              command at Facebook, and a content update at CrowdStrike. Google's book <em>Site Reliability Engineering</em>, known as the SRE book,
              reports that roughly 70% of outages are due to changes in a live system. So the last techniques in this course are about changing a
              system safely, and about practicing failure before it happens for real.
            </>
          }
          ja={
            <>
              レッスン4で見た3つの障害は、どれも会社が自分で加えた変更がきっかけでした。AWSでは入力を1か所まちがえたコマンド、Facebookでは保守作業のコマンド、CrowdStrikeではコンテンツ更新です。Googleの本『Site Reliability Engineering』（通称「SRE本」）によると、障害のおよそ70%は、稼働中のシステムへの変更が原因です。そこでこのコースの最後に、システムを安全に変更する方法と、本物の障害が起きる前にわざと故障を起こして備える方法を学びます。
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
              servers run into the problem. The SRE book names four signals worth watching on every service: latency, traffic, errors, and
              saturation, which means how full the service is. When one of them crosses its line, the monitoring system sends an{" "}
              <strong>alert</strong> to the engineer who is <strong>on call</strong>.
            </>
          }
          ja={
            <>
              <strong>カナリアリリース</strong>
              では、新しいバージョンをまず1%ほどの少数のサーバーだけに配ります。そのサーバーのエラー率を<strong>監視</strong>
              システムが測り、ふだんどおりなら、段階を追ってほかのサーバーにも広げます。エラー率が決めておいたラインをこえたら、システムは古いバージョンに
              <strong>ロールバック</strong>
              します。この場合、問題に出くわすのはカナリアのサーバーを使っていたユーザーだけです。SRE本は、どのサービスでも見ておくべき4つの指標として、レイテンシ（応答時間）、トラフィック、エラー、飽和度（サービスがどれだけ限界に近いか）を挙げています。どれかがラインをこえると、監視システムは
              <strong>オンコール</strong>（当番）のエンジニアに<strong>アラート</strong>を送ります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Ship an update", ja: "更新を配る" }}
        hint={{
          en: "Ship the bad update all at once, then in waves, and compare how many users got it. Next, ship the good update both ways and compare how long each takes.",
          ja: "まず不具合のある更新を「一度に全部」と「段階的に」の両方で配り、影響を受けたユーザーの数をくらべましょう。次に、正常な更新を両方のやり方で配り、かかる時間をくらべます。",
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
                名前は炭鉱に由来します。イギリスでは1911年から、どの炭鉱もカナリアを2羽ずつ置いていました。一酸化炭素には色もにおいも味もありませんが、カナリアは人より先に苦しそうなようすを見せます。1986年12月、イギリス政府は、カナリアの代わりに電子式のガス検知器を使うと発表しました。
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
              It does not stop a bad update from shipping, but it ends the damage quickly and limits it to the canary's users.
            </>
          }
          ja={
            <>
              レッスン3で見たように、多くの対策はMTBFをのばすのではなく、修復にかかる時間であるMTTRを縮めます。自動ロールバックもその1つです。不具合のある更新が配られること自体は防げませんが、被害を早く終わらせ、カナリアのユーザーだけにとどめられます。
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
              August 2024, lists six findings. One of them reads: "Each Template Instance should be deployed in a staged rollout." A Template
              Instance is one piece of the content in such an update. CrowdStrike now sends new content to a canary group first, then to larger
              groups, and rolls it back if it detects problems.
            </>
          }
          ja={
            <>
              CrowdStrikeの更新は、2024年7月19日4時9分（UTC）に配信されました。同社は78分後の5時27分（UTC）に更新を取り消しましたが、クラッシュをくり返すマシンは修正を受け取れず、人の手で直すしかありませんでした。2024年8月6日に公開されたCrowdStrikeの根本原因分析（Root Cause Analysis）は、6つの調査結果を挙げています。そのうちの1つが「テンプレートインスタンスは、それぞれ段階的なロールアウトで配るべきである」です。テンプレートインスタンスとは、こうした更新に含まれるコンテンツの1つひとつのことです。現在CrowdStrikeは、新しいコンテンツをまずカナリアのグループに配り、それから対象を広げ、問題が見つかればロールバックしています。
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
              people are ready to fix them. In 2012, Netflix released the code for anyone to use. Testing a system by causing failures on purpose
              is now called <strong>chaos engineering</strong>.
            </>
          }
          ja={
            <>
              一度も代わりを務めたことのない予備は、いざというときにうまく動かないかもしれません。Netflixは、本番のシステムでサーバーをランダムに止めるChaos Monkeyというツールを作りました。2010年12月には、John CiancuttiがNetflixの技術ブログでChaos Monkeyを紹介しています。2011年の記事によると、NetflixはChaos Monkeyを平日の日中、エンジニアが待機しているときに動かしています。直せる人がそろっているうちに、弱点を見つけるためです。2012年には、だれでも使えるようにコードを公開しました。わざと故障を起こしてシステムを試すこの方法は、いまでは
              <strong>カオスエンジニアリング</strong>と呼ばれています。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Release the monkey", ja: "モンキーを放つ" }}
        hint={{
          en: "Release the monkey several times. When it takes the site down, you have found a single point of failure. Add a spare there, and keep going until the monkey cannot take the site down.",
          ja: "モンキーを何回か放ってみましょう。サイトが止まったら、単一障害点が見つかったということです。そこに予備を足して、モンキーがサイトを止められなくなるまで続けます。",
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
                ゲームでの対策は、どれもこのコースですでに学んだ方法です。2台目のロードバランサはレッスン6の冗長化、データベースのレプリカはレッスン7のレプリケーション、おすすめがなくても動くサイトはレッスン8の代替処理です。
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
              障害が起きたあと、チームは<strong>ポストモーテム</strong>
              （事後検証）を書きます。何が起きたのか、なぜ起きたのか、これから何を変えるのかをまとめた報告書です。SRE本によると、ポストモーテムは
              <strong>非難しない</strong>
              ものでなければなりません。原因となったことは挙げても、特定の人やチームを責めないということです。罰をおそれると人は問題を表に出さなくなる、と同書は注意しています。CrowdStrikeの根本原因分析もこの書き方にならっていて、テストやチェックの穴は説明していますが、個人の名前は1人も出てきません。
            </>
          }
        />
      </p>

      <h2>
        <T en="What to take with you" ja="このコースで覚えておきたいこと" />
      </h2>
      <ul className="pr-takeaways">
        <li>
          <T
            en="Availability is the time a service works divided by the total time. Pick a target in nines, and spend the error budget it leaves (lessons 1 to 3)."
            ja="可用性は、サービスが動いていた時間を全体の時間で割ったものです。目標を「9」の数で決め、その目標から決まるエラーバジェットを使いましょう（レッスン1〜3）。"
          />
        </li>
        <li>
          <T
            en="Every part a request needs is in series, so each one lowers the total availability. Find the single points of failure (lesson 5)."
            ja="リクエストに必要な部品はすべて直列なので、部品が増えるたびに全体の可用性は下がります。単一障害点を探しましょう（レッスン5）。"
          />
        </li>
        <li>
          <T
            en="Add spares that fail for different reasons: other servers, other zones, other regions (lessons 6 and 7)."
            ja="同じ原因でいっしょに故障しない予備を足しましょう。別のサーバー、別のゾーン、別のリージョンです（レッスン6・7）。"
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
            en="Make changes in small steps and watch the numbers. Practice failure on purpose, and learn from each outage without blame (lesson 9)."
            ja="変更は小さく分けて配り、数字を見守りましょう。わざと故障を起こして練習し、障害が起きたら、だれも責めずにそこから学びます（レッスン9）。"
          />
        </li>
      </ul>
      <p>
        <T
          en="Next time you build a project, draw every part a request passes through. For each part, ask what the user sees when it stops."
          ja="次に何かを作るときは、リクエストが通る部品をすべて図に描いてみましょう。そして部品ごとに、その部品が止まったときユーザーには何が見えるかを考えてみてください。"
        />
      </p>
    </MotionConfig>
  );
}
