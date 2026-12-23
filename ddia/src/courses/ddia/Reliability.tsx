import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../components/RealPhotos";
import { Callout, KeyTerms, Metrics, Stage, Term } from "../../components/ui";
import { GLOSSARY } from "../../glossary";
import { T } from "../../i18n";
import { DiskFarm } from "./reliability/DiskFarm";
import { Timelines } from "./reliability/Timelines";
import { Percentiles } from "./reliability/Percentiles";
import "./Reliability.css";

export default function ReliabilityLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              Think of a photo-sharing app. Most of its work is storing photos, finding them again, and sending them
              to people. It does little heavy computing. Martin Kleppmann's book "Designing Data-Intensive
              Applications" (2017) calls such an app <strong>data-intensive</strong>. The app is built from databases,{" "}
              <Term def={GLOSSARY.foundations_cache}>caches</Term>, and{" "}
              <Term def={GLOSSARY.foundations_queue}>queues</Term>. The book calls these parts{" "}
              <strong>data systems</strong>. This course follows that book, with one lesson for each of its 12 chapters, in order.
            </>
          }
          ja={
            <>
              写真共有アプリを考えてみましょう。このアプリの仕事のほとんどは、写真を保存し、あとで見つけ、人に届けることです。重い計算はあまりしません。マーティン・クレップマンの本『データ指向アプリケーションデザイン』（原書は2017年）は、こうしたアプリを
              <strong>データ指向アプリケーション</strong>
              と呼びます。そして、アプリを組み立てているデータベース、<Term def={GLOSSARY.foundations_cache}>キャッシュ</Term>、
              <Term def={GLOSSARY.foundations_queue}>キュー</Term>を<strong>データシステム</strong>
              と呼びます。このコースはこの本に沿っていて、12の章それぞれに、順に1つずつレッスンがあります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A parent stores every photo of their children in the app. One morning a disk breaks. Do the photos
              survive? On a holiday, ten times as many people upload at once. Does the app become very slow? A year
              later, the team wants to add video. Can they? These questions are about reliability, scalability, and
              maintainability. Reliability and scalability can be measured, and this lesson shows how.
            </>
          }
          ja={
            <>
              ある親が、子どもの写真をすべてこのアプリに保存しているとします。ある朝、ディスクが1台壊れました。写真は無事でしょうか。休日には、ふだんの10倍の人が同時にアップロードします。アプリはひどく遅くならないでしょうか。1年後、チームは動画も扱えるようにしたくなりました。できるでしょうか。これらは、信頼性、スケーラビリティ、保守性についての問いです。信頼性とスケーラビリティは数字で測れます。このレッスンでは、その測り方を見ていきます。
            </>
          }
        />
      </p>
      <KeyTerms
        terms={[
          {
            term: { en: "Reliability", ja: "信頼性" },
            def: {
              en: "The system keeps doing the right thing, fast enough, even when hardware breaks, software has bugs, or people make mistakes.",
              ja: "ハードウェアが壊れても、ソフトウェアにバグがあっても、人がまちがえても、システムが正しい仕事を十分な速さで続けること。",
            },
          },
          {
            term: { en: "Fault", ja: "障害（フォールト）" },
            def: {
              en: "One part stops working as it should, such as a disk that dies or a server that crashes.",
              ja: "部品の1つが、本来の動きをしなくなること。たとえば、ディスクが壊れる、サーバーが落ちる、など。",
            },
          },
          {
            term: { en: "Failure", ja: "故障（フェイラー）" },
            def: {
              en: "The system as a whole stops giving users the service they need. A fault-tolerant system keeps faults from becoming failures.",
              ja: "システム全体が、利用者に必要なサービスを出せなくなること。耐障害性があるシステムは、障害が故障につながらないようにします。",
            },
          },
          {
            term: { en: "Scalability", ja: "スケーラビリティ" },
            def: {
              en: "Having a plan to keep performance good when the load grows, for example by adding machines.",
              ja: "負荷が増えても性能を保てるように、手立てを用意してあること。たとえば、マシンを足すなど。",
            },
          },
          {
            term: { en: "Load parameter", ja: "負荷のパラメータ" },
            def: {
              en: "A number that describes the load on a system, such as requests per second or followers per user.",
              ja: "システムにかかる負荷を表す数。たとえば、1秒あたりのリクエスト数や、1人あたりのフォロワー数。",
            },
          },
          {
            term: { en: "Response time", ja: "応答時間" },
            def: {
              en: "The time from a client, such as a web browser, sending a request to it receiving the answer. It includes the time spent waiting in queues and on the network.",
              ja: "クライアント（Webブラウザなど、リクエストを送る側）がリクエストを送ってから、答えを受け取るまでの時間。列での順番待ちや、ネットワークで待つ時間もふくみます。",
            },
          },
          {
            term: { en: "Percentile", ja: "パーセンタイル" },
            def: {
              en: "Sort the measurements from smallest to largest. The p99, or 99th percentile, is the value that 99% of them are at or below. With 1,000 requests, it is the 990th. The p50, or median, is the middle one.",
              ja: "測った値を小さい順に並べます。p99（99パーセンタイル）は、99%の値がそれ以下になる値です。1,000件のリクエストなら、990番めの値です。p50（中央値）は、ちょうど真ん中の値です。",
            },
          },
          {
            term: { en: "Maintainability", ja: "保守性" },
            def: {
              en: "How easily people can keep the system running, understand it, and change it over the years.",
              ja: "人がシステムを何年も動かしつづけ、理解し、変えていくのが、どれだけ楽か。",
            },
          },
        ]}
      />

      <h2>
        <T en="Faults happen every day" ja="障害は毎日起きる" />
      </h2>
      <p>
        <T
          en={
            <>
              Hard disks break at a rate of about once per 10 to 50 years of running. That number is a disk's{" "}
              <strong>mean time to failure</strong>, or MTTF. The standard name says failure, though for the whole system one disk breaking is only a fault. It sounds safe until there are many disks. Take a storage
              cluster, a group of machines that work together, with 10,000 disks. Say each disk has an MTTF of 30
              years, which is about 11,000 days. Then each disk has about a 1 in 11,000 chance of breaking on any given
              day, and the cluster loses about 0.9 disks a day. In a large system some part is always broken, so a good
              design expects faults and keeps them from turning into failures.
            </>
          }
          ja={
            <>
              ハードディスクは、動かしている時間で数えて、約10〜50年に1回の割合で壊れます。この長さを<strong>平均故障時間</strong>
              （MTTF、mean time to failure）といいます。名前には「故障」とありますが、システム全体から見れば、ディスク1台が壊れるのは障害にすぎません。安心に聞こえますが、ディスクがたくさんあると話が変わります。10,000台のディスクを持つストレージクラスタ（いっしょに動くマシンの集まり）を考えましょう。どのディスクもMTTFが30年、つまり約11,000日だとします。1台のディスクがある1日に壊れる確率は約11,000分の1なので、クラスタ全体では1日に約0.9台が壊れます。大きなシステムでは、いつもどこかが壊れています。だからよい設計では、障害が起きるものと考えて、それが故障にならないようにします。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The usual fix is <strong>redundancy</strong>, which means keeping copies of every piece of data on
              different disks. One broken disk is then a fault that no user notices. Copies help only when faults are{" "}
              <strong>independent</strong>, so that one disk breaking does not make another break. A software bug is
              different. Every machine runs the same code, so one bug can stop all of them, or damage their data, on the same day.
            </>
          }
          ja={
            <>
              ふつうの対策は<strong>冗長化</strong>
              です。すべてのデータのコピーを、別々のディスクに置いておきます。すると、1台のディスクが壊れても、利用者のだれも気づかない障害ですみます。ただしコピーが役に立つのは、障害が
              <strong>独立</strong>
              しているとき、つまり1台が壊れても、ほかが一緒に壊れるわけではないときだけです。ソフトウェアのバグはちがいます。どのマシンも同じコードを動かしているので、1つのバグで、すべてのマシンが同じ日に止まったり、データを壊したりすることがあります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A year in a storage cluster", ja: "ストレージクラスタの1年" }}
        hint={{
          en: "Press Play a year. A broken disk jumps up, orange if another copy saved its data and red if the data is lost. Then pick 3 copies and play again. Last, press Release a buggy update.",
          ja: "「1年を再生」を押しましょう。壊れたディスクは跳ね上がり、ほかのコピーでデータが助かればオレンジ、データが消えれば赤になります。次にコピー3つを選んで、もう一度再生します。最後に「バグ入りの更新を出す」を押しましょう。",
        }}
      >
        <DiskFarm />
      </Stage>
      <RealPhotos ids={["head-crash"]} />
      <p>
        <T
          en={
            <>
              People cause faults too. A 2003 study of large internet services looked at outages, the times when a
              service stopped working. The leading cause was configuration mistakes by operators, the people who run
              the servers. Hardware played a part in only 10 to 25% of the outages. Teams guard against human error. They
              test changes in an environment that has real data but no real users. They send a change
              to a few users first. They keep a quick way to undo a change.
            </>
          }
          ja={
            <>
              人も障害を起こします。2003年に、大きなインターネットサービスの停止（サービスが動かなくなること）を調べた研究があります。原因でいちばん多かったのは、運用者（サーバーを動かす人）による設定のまちがいでした。ハードウェアが関わっていたのは、停止の10〜25%だけでした。チームは、次のようにして人のまちがいに備えます。本物のデータはあるけれど本物の利用者はいない環境で、変更を試します。変更を、まず一部の利用者にだけ届けます。変更をすぐに元に戻せるようにしておきます。
            </>
          }
        />
      </p>

      <h2>
        <T en="Describing load" ja="負荷を言い表す" />
      </h2>
      <p>
        <T
          en={
            <>
              An app that works for 1,000 users may stop working at 100,000. Saying "this system scales" tells you
              nothing. You need to say which load grows and what the plan is for it. Start by describing the load with
              load parameters. Which ones matter depends on the app: requests per second for a web server, reads per
              write for a database, or people online at once in a chat room.
            </>
          }
          ja={
            <>
              1,000人で動くアプリも、100,000人では動かなくなるかもしれません。「このシステムはスケールする」と言っても、何も伝わりません。どの負荷が増えるのか、それにどう備えるのかを言う必要があります。まず、負荷のパラメータで負荷を言い表します。どれが大事かはアプリによって変わります。Webサーバーなら1秒あたりのリクエスト数、データベースなら書き込み1回あたりの読み取り回数、チャットルームなら同時にいる人数です。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The book's example is Twitter in November 2012. Users made 4,600 posts per second on average and
              12,000 at peak. They opened their <strong>home timeline</strong>, the list of posts from everyone they
              follow, 300,000 times per second. Storing 12,000 posts a second is easy. The hard part is{" "}
              <strong>fan-out</strong>. One post has to reach every follower's timeline.
            </>
          }
          ja={
            <>
              本の例は、2012年11月のTwitterです。利用者は平均で1秒に4,600件、ピーク時には12,000件の投稿をしていました。そして
              <strong>ホームタイムライン</strong>
              （フォローしている全員の投稿を並べたもの）を、1秒に300,000回開いていました。1秒に12,000件の投稿を保存するだけなら簡単です。難しいのは
              <strong>ファンアウト</strong>、つまり1件の投稿を、フォロワー全員のタイムラインに届けることです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Three ways to build a timeline", ja: "タイムラインの3つの作り方" }}
        hint={{
          en: "Pick a way to build timelines, then press the three buttons under the picture. Watch the data fly, and compare the Writes and Reads columns in the table. Tap a person in the ring to make them the reader.",
          ja: "タイムラインの作り方を1つ選び、図の下の3つのボタンを押しましょう。データが飛ぶようすを見て、表の「書き込み」と「読み取り」の列を比べます。輪の中の人をタップすると、その人が読む人になります。",
        }}
      >
        <Timelines />
      </Stage>
      <p>
        <T
          en={
            <>
              Twitter first built timelines at read time, and the database could not keep up with the reads. It
              switched to copying posts at post time, because timelines were opened about 65 times as often as people
              posted. Then celebrities became the expensive case, so Twitter moved to a hybrid. Most posts are copied at post time, but celebrity posts are fetched when a
              timeline is opened. The load parameter
              that decided all this was the number of followers per user. On average a post reached 75 followers,
              but some accounts had over 30 million.
            </>
          }
          ja={
            <>
              Twitterは最初、読むときにタイムラインを組み立てていましたが、データベースが読み取りに追いつきませんでした。そこで、投稿のときにコピーする方式に切り替えました。タイムラインが開かれる回数は、投稿の約65倍だったからです。すると今度は有名人の投稿が重くなったので、組み合わせの方式に移りました。ほとんどの投稿は投稿のときにコピーし、有名人の投稿だけはタイムラインを開いたときに取ってきます。これを決めたのは、1人あたりのフォロワー数という負荷のパラメータです。1件の投稿が届くフォロワーは平均75人でしたが、3,000万人を超えるフォロワーを持つアカウントもありました。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                How would you move Twitter from one way of building timelines to the other without switching the site
                off? That is a question of <strong>maintainability</strong>. The book splits it into three goals.
                Operability means the operations team can keep the system running. Simplicity means a new engineer can
                understand it. Evolvability means engineers can change it later.
              </>
            }
            ja={
              <>
                サイトを止めずに、Twitterのタイムラインの作り方を切り替えるにはどうすればよいでしょう。これは
                <strong>保守性</strong>
                の問題です。本は保守性を3つの目標に分けています。運用性は、運用チームがシステムを動かしつづけられること。単純さは、新しく来たエンジニアがシステムを理解できること。進化性は、エンジニアがあとからシステムを変えられることです。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="How to measure it" ja="測り方" />
      </h2>
      <p>
        <T
          en={
            <>
              Each request takes a slightly different time, so response time is not one number. It is a spread of
              values. Say 10 requests take 20, 20, 20, 30, 30, 30, 30, 40, 50 and 1,000 milliseconds (ms, thousandths
              of a second). The <strong>mean</strong>, the sum divided by the count, is 127 ms, yet 9 of the 10 users
              waited 50 ms or less. The mean hides how many users waited a long time, and percentiles show it. Here
              the median, or p50, is 30 ms, and the p99 is 1,000 ms, the one slow request. The slow end of the sorted
              list is called the tail. So the response times at high percentiles, such as p99 and p999 (the 99.9th
              percentile), are called <strong>tail latency</strong>. Latency means delay.
            </>
          }
          ja={
            <>
              リクエストごとにかかる時間は少しずつちがうので、応答時間は1つの数ではなく、ばらついた値の集まりです。たとえば10件のリクエストが、20、20、20、30、30、30、30、40、50、1,000ミリ秒（ms、1000分の1秒）かかったとします。
              <strong>平均</strong>
              （合計を個数で割ったもの）は127 msですが、10人のうち9人は50 ms以内に答えを受け取っています。平均では、長く待たされた人がどれだけいたかがわかりません。それを示すのがパーセンタイルです。この例では、中央値（p50）は30 msで、p99は1,000 ms、つまり1件だけの遅いリクエストです。並べた列の遅いほうの端を「テール（しっぽ）」と呼びます。そこで、p99やp999（99.9パーセンタイル）のような高いパーセンタイルの応答時間を
              <strong>テールレイテンシ</strong>と呼びます。レイテンシは「遅れ」という意味です。
            </>
          }
        />
      </p>
      <Metrics
        rows={[
          {
            name: { en: "Response time percentiles (p50, p99, p999)", ja: "応答時間のパーセンタイル（p50、p99、p999）" },
            how: {
              en: "Record how long each request took. Sort the last few minutes of times and read the value at the 50%, 99%, or 99.9% position. Libraries such as HdrHistogram and t-digest estimate these without keeping every value. They keep a histogram, a count of the requests in each range of times. To combine servers, add their histograms. Averaging their percentiles gives a meaningless number.",
              ja: "リクエストごとにかかった時間を記録します。直近数分の値を並べ替え、50%、99%、99.9%の位置にある値を読みます。HdrHistogramやt-digestなどのライブラリを使うと、すべての値をとっておかなくても推定できます。これらは、ヒストグラム（時間の範囲ごとにリクエストの数を数えたもの）を持っています。複数のサーバーをまとめるときは、ヒストグラムを足し合わせます。パーセンタイルどうしを平均しても、意味のない数になります。",
            },
            example: {
              en: "Amazon sets the response time targets of its internal services at p99.9. It also found that adding 100 ms to the response time cut sales by 1%.",
              ja: "Amazonは、社内サービスの応答時間の目標をp99.9で決めています。また、応答時間が100 ms増えると、売上が1%減ることもわかりました。",
            },
          },
          {
            name: { en: "Availability", ja: "可用性" },
            how: {
              en: "Time the service worked ÷ total time, as a percent. A year has 8,766 hours, so 99.9% allows 8.8 hours of downtime a year and 99.99% allows 53 minutes.",
              ja: "サービスが動いていた時間 ÷ 全体の時間を、パーセントで表します。1年は8,766時間なので、99.9%なら1年に8.8時間、99.99%なら53分まで止まってよいことになります。",
            },
            example: {
              en: "The book's sample service level agreement (SLA), a contract that says how well a service must work. The service counts as up when its p50 is under 200 ms and its p99 is under 1 s, and it must be up 99.9% of the time.",
              ja: "本にある、サービスレベル契約（SLA、サービスの品質を約束する契約）の例です。p50が200 ms未満、p99が1秒未満なら、サービスは動いているとみなします。そして、99.9%の時間は動いていなければなりません。",
            },
          },
          {
            name: { en: "Fault rate", ja: "障害の頻度" },
            how: {
              en: "Expected faults per day = number of parts ÷ MTTF in days. Count real faults from hardware alerts and repair tickets, and compare.",
              ja: "1日あたりの予想される障害の数 = 部品の数 ÷ 日数で表したMTTF。ハードウェアの警告や修理の記録から本当の障害の数を数えて、比べます。",
            },
            example: {
              en: "Hard disks have an MTTF of about 10 to 50 years, so a cluster of 10,000 disks loses about 0.9 disks a day at a 30-year MTTF.",
              ja: "ハードディスクのMTTFは約10〜50年なので、MTTFが30年なら、10,000台のクラスタでは1日に約0.9台が壊れます。",
            },
          },
          {
            name: { en: "Throughput", ja: "スループット" },
            how: {
              en: "The number of requests, or of records (items of data), handled per second. The server counts them, and a dashboard, a screen that shows the state of a system, draws them as a graph. A job that works through a large file reports records per second, and an online service reports requests per second.",
              ja: "1秒あたりに処理したリクエストやレコード（データ1件）の数です。サーバーが数え、ダッシュボード（状態を見せる画面）にグラフで表示します。大きなファイルを順に処理する仕事なら1秒あたりのレコード数、オンラインのサービスなら1秒あたりのリクエスト数を見ます。",
            },
            example: {
              en: "Twitter, November 2012: 4,600 posts per second on average, 12,000 at peak, and 300,000 timeline reads per second.",
              ja: "2012年11月のTwitter：投稿は平均で1秒に4,600件、ピークで12,000件、タイムラインの読み取りは1秒に300,000回。",
            },
          },
        ]}
      />
      <p>
        <T
          en={
            <>
              Tail latency matters most when one page needs answers from many backend services at once. A backend
              service is a program behind a website that its servers ask for data. The page waits for the slowest
              answer. Say 1 call in 100 is slow, so each call is fast with a probability of 0.99. A page that makes 100
              calls is fast only when all 100 are fast, and 0.99 multiplied by itself 100 times is about 0.37. So 63%
              of those pages wait for at least one slow call. The book calls this{" "}
              <strong>tail latency amplification</strong>.
            </>
          }
          ja={
            <>
              テールレイテンシがいちばん効いてくるのは、1つのページが、一度にたくさんのバックエンドサービスから答えをもらうときです。バックエンドサービスとは、Webサイトの裏で、サーバーがデータを頼むプログラムのことです。ページは、いちばん遅い答えを待ちます。100回に1回の呼び出しが遅いとすると、1回の呼び出しが速い確率は0.99です。100回呼ぶページが速いのは、100回すべてが速いときだけです。0.99を100回かけると、約0.37になります。つまり、63%のページは、少なくとも1回は遅い呼び出しを待つことになります。本ではこれを
              <strong>テールレイテンシの増幅</strong>と呼んでいます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Percentiles and the tail", ja: "パーセンタイルとテール" }}
        hint={{
          en: "Tap p50, then p99, and read the value where the dashed lines cross. Then drag the slider up to 100 calls. Watch the orange bars of slow pages spread left until even the p50 page is slow.",
          ja: "p50、次にp99をタップして、点線が交わるところの値を読みましょう。それからスライダーを100回まで動かします。遅いページを表すオレンジの棒が左へ広がり、p50のページまで遅くなるのを見ましょう。",
        }}
      >
        <Percentiles />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Measure response time at the client, not only at the server. A server can work on only a few requests
                at once, so a few slow ones hold up the requests queued behind them. This is{" "}
                <strong>head-of-line blocking</strong>, named for the slow request at the head, or front, of the line. The server starts its clock when it picks a request up, so it
                never sees the time spent waiting in the queue.
              </>
            }
            ja={
              <>
                応答時間は、サーバーだけでなくクライアントでも測りましょう。サーバーが同時に処理できるリクエストは少しだけなので、遅いリクエストがいくつかあると、その後ろに並んだリクエストが待たされます。これを
                <strong>ヘッドオブラインブロッキング</strong>
                （列の先頭がふさぐこと）といいます。サーバーはリクエストを取り出したときに時間を測りはじめるので、列で待っていた時間は見えません。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="In real life" ja="本物を見てみよう" />
      </h2>
      <p>
        <T
          en={
            <>
              <strong>Amazon S3, February 28, 2017.</strong> S3 is the service of Amazon Web Services (AWS) that stores
              files, which it calls objects, for other companies. At 9:37 a.m. Pacific time, an engineer ran a routine
              command to take a few servers out of service in S3's Northern Virginia region, one of the areas where
              AWS runs data centers, buildings full of servers. The engineer typed one input wrong. The command removed far more servers,
              including ones that kept the <Term def={GLOSSARY.foundations_index}>index</Term> of every stored object.
              S3 in that region did not fully recover until 1:54 p.m., 4 hours and 17 minutes later. Other AWS services
              that keep their data in S3 there stopped working well too. In its report, AWS said it changed the tool
              to remove servers more slowly and to refuse to take any part of S3 below the minimum number of servers
              it needs.
            </>
          }
          ja={
            <>
              <strong>Amazon S3、2017年2月28日。</strong>
              S3は、Amazon Web Services（AWS）のサービスの1つで、ほかの会社のファイルを預かります。S3では、ファイルをオブジェクトと呼びます。太平洋時間の午前9時37分、エンジニアが、S3のバージニア北部リージョン（AWSがデータセンター、つまりサーバーを集めた建物を置く地域の1つ）で、いくつかのサーバーを外すいつもの命令を実行しました。そのとき、入力を1つまちがえました。命令は予定よりずっと多くのサーバーを外し、その中には、保存されたすべてのオブジェクトの<Term def={GLOSSARY.foundations_index}>インデックス</Term>を管理するサーバーもふくまれていました。このリージョンのS3が完全に戻ったのは午後1時54分、4時間17分後でした。そこのS3にデータを置いているAWSのほかのサービスも、うまく動かなくなりました。AWSは報告書で、このツールを2つの点で変えたと述べています。サーバーをもっとゆっくり外すこと。そして、S3のどの部分でも、必要な最低限の数よりサーバーを減らす命令は受けつけないことです。
            </>
          }
        />
      </p>
      <RealPhotos ids={["nersc-technician"]} />
      <p>
        <T
          en={
            <>
              <strong>The leap second, June 30, 2012.</strong> Clocks around the world added one extra second at the
              end of the day. A bug in the Linux kernel, the core of the Linux operating system, made many applications
              hang at the same moment. This is the book's example of a correlated software fault, one that hits many
              machines at once. Every server ran the same kernel, so adding servers did not help.
            </>
          }
          ja={
            <>
              <strong>うるう秒、2012年6月30日。</strong>
              世界中の時計が、その日の終わりに1秒を足しました。Linuxカーネル（Linuxというオペレーティングシステムの中心部分）のバグのせいで、たくさんのアプリケーションが同じ瞬間に止まりました。本は、これを連動して起きるソフトウェアの障害、つまり多くのマシンを同時に襲う障害の例としてあげています。どのサーバーも同じカーネルを動かしていたので、サーバーを増やしても助けになりませんでした。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>Netflix's Chaos Monkey, 2011.</strong> On July 19, 2011, Netflix described a tool that shuts
              down its own servers at random, on purpose. Many serious bugs hide in code that handles errors, and that
              code rarely runs. Causing faults on purpose, again and again, keeps that code tested. Engineers then find
              a weak spot before a real outage does.
            </>
          }
          ja={
            <>
              <strong>NetflixのChaos Monkey、2011年。</strong>
              2011年7月19日、Netflixは、自分たちのサーバーをわざとランダムに止める道具を紹介しました。深刻なバグの多くは、エラーを処理するコードにひそんでいて、そのコードはめったに動きません。わざと何度も障害を起こせば、そのコードが試されつづけます。すると、本物の停止が起きる前に、エンジニアが弱いところを見つけられます。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
