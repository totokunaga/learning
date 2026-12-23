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
              to people. It does little heavy computing. The book calls such an app <strong>data-intensive</strong>,
              and calls the databases, <Term def={GLOSSARY.foundations_cache}>caches</Term>, and{" "}
              <Term def={GLOSSARY.foundations_queue}>queues</Term> it is built from <strong>data systems</strong>. This course
              has one lesson for each of the book's 12 chapters.
            </>
          }
          ja={
            <>
              写真共有アプリを考えてみましょう。このアプリの仕事のほとんどは、写真を保存し、あとで見つけ、人に届けることです。重い計算はあまりしません。本では、こうしたアプリを
              <strong>データ指向アプリケーション</strong>
              と呼び、それを組み立てているデータベースや<Term def={GLOSSARY.foundations_cache}>キャッシュ</Term>、
              <Term def={GLOSSARY.foundations_queue}>キュー</Term>を<strong>データシステム</strong>
              と呼びます。このコースでは、本の12章それぞれに1つずつレッスンがあります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A parent stores every photo of their children in the app. One morning a disk breaks. Do the photos
              survive? On a holiday, ten times as many people upload at once. Does the app slow to a crawl? A year
              later, the team wants to add video. Can they? These questions are about reliability, scalability, and
              maintainability. Each one can be measured, and this lesson shows how.
            </>
          }
          ja={
            <>
              ある親が、子どもの写真をすべてこのアプリに保存しているとします。ある朝、ディスクが1台壊れました。写真は無事でしょうか。休日には、ふだんの10倍の人が同時にアップロードします。アプリはひどく遅くならないでしょうか。1年後、チームは動画も扱えるようにしたくなりました。できるでしょうか。これらは、信頼性、スケーラビリティ、保守性についての問いです。どれも数字で測れます。このレッスンでは、その測り方を見ていきます。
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
              en: "The time from a client sending a request to it receiving the answer, including time spent waiting in queues and on the network.",
              ja: "クライアントがリクエストを送ってから答えを受け取るまでの時間。順番待ちやネットワークで待つ時間もふくみます。",
            },
          },
          {
            term: { en: "Percentile", ja: "パーセンタイル" },
            def: {
              en: "Sort the measurements from smallest to largest. The p99 is the value that 99% of them are at or below. The p50, or median, is the middle one.",
              ja: "測った値を小さい順に並べたとき、p99は99%の値がそれ以下になる値です。p50（中央値）は、ちょうど真ん中の値です。",
            },
          },
          {
            term: { en: "Maintainability", ja: "保守性" },
            def: {
              en: "How easily people can keep the system running, understand it, and change it over the years.",
              ja: "何年ものあいだ、人がシステムを動かしつづけ、理解し、変えていけるかどうか。その変えやすさ。",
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
              A hard disk runs for 10 to 50 years on average before it breaks. That number is its{" "}
              <strong>mean time to failure</strong>, or MTTF. It sounds safe until there are many disks. A cluster of
              10,000 disks loses about one disk a day. In a large system some part is always broken, so a good design
              expects faults and keeps them from turning into failures.
            </>
          }
          ja={
            <>
              ハードディスクは、壊れるまでに平均10〜50年動きます。この数を<strong>平均故障間隔</strong>
              （MTTF）といいます。安心に聞こえますが、それはディスクが少ないときの話です。10,000台のディスクを持つクラスタでは、1日に約1台が壊れます。大きなシステムでは、いつもどこかが壊れています。だからよい設計では、障害が起きるものと考えて、それが故障にならないようにします。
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
              different. Every machine runs the same code, so one bug can stop all of them on the same day.
            </>
          }
          ja={
            <>
              ふつうの対策は<strong>冗長化</strong>
              です。すべてのデータのコピーを、別々のディスクに置いておきます。すると、1台のディスクが壊れても、利用者のだれも気づかない障害ですみます。ただしコピーが役に立つのは、障害が
              <strong>独立</strong>
              しているとき、つまり1台が壊れても、ほかが一緒に壊れるわけではないときだけです。ソフトウェアのバグはちがいます。どのマシンも同じコードを動かしているので、1つのバグで、すべてのマシンが同じ日に止まることがあります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A year in a storage cluster", ja: "ストレージクラスタの1年" }}
        hint={{
          en: "Play a year with 1 copy, then with 3 copies. Try 100 disks too. Then press the bug button and see what three copies can do.",
          ja: "コピー1つで1年を再生し、次にコピー3つで再生してみましょう。100台でも試してみましょう。最後にバグのボタンを押して、コピー3つで何が起きるか見てみましょう。",
        }}
      >
        <DiskFarm />
      </Stage>
      <RealPhotos ids={["head-crash"]} />
      <p>
        <T
          en={
            <>
              People cause faults too. A 2003 study of large internet services found that configuration mistakes by
              operators were the leading cause of outages, while hardware played a part in only 10 to 25% of them.
              Teams guard against this with test environments that use real data but serve no real users, with
              changes that reach a few users first, and with quick ways to undo a change.
            </>
          }
          ja={
            <>
              人も障害を起こします。2003年に大きなインターネットサービスを調べた研究では、障害の原因でいちばん多かったのは運用者による設定のまちがいでした。ハードウェアが関わっていたのは、障害の10〜25%だけでした。チームはこれに備えて、本物のデータを使えるけれど本物の利用者はいない試験環境を用意し、変更をまず一部の利用者にだけ届け、変更をすぐに元に戻せるようにします。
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
              An app that works for 1,000 users may collapse at 100,000. Saying "this system scales" tells you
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
              The book's example is Twitter in November 2012. Users posted 4,600 tweets per second on average and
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
        title={{ en: "Two ways to build a timeline", ja: "タイムラインの2つの作り方" }}
        hint={{
          en: "Pick a way to build timelines. Post as the celebrity and as Ana, then open a timeline. Tap a person in the ring to make them the reader.",
          ja: "タイムラインの作り方を選びましょう。有名人とアナで投稿してから、タイムラインを開いてみましょう。輪の中の人をタップすると、その人が読む人になります。",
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
              posted. Then celebrities became the expensive case, so Twitter moved to the hybrid. The number that
              decided all this was the spread of followers per user, a load parameter.
            </>
          }
          ja={
            <>
              Twitterは最初、読むときにタイムラインを組み立てていましたが、データベースが読み取りに追いつきませんでした。そこで、投稿のときにコピーする方式に切り替えました。タイムラインが開かれる回数は、投稿の約65倍だったからです。すると今度は有名人の投稿が重くなったので、組み合わせの方式に移りました。これを決めたのは、1人あたりのフォロワー数のばらつきという、負荷のパラメータでした。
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
              values. The <strong>mean</strong>, the sum divided by the count, hides how many users waited a long
              time. Percentiles show it. The response times at high percentiles, such as p99 and p999, are called{" "}
              <strong>tail latency</strong>.
            </>
          }
          ja={
            <>
              リクエストごとにかかる時間は少しずつちがうので、応答時間は1つの数ではなく、ばらついた値の集まりです。
              <strong>平均</strong>
              （合計を個数で割ったもの）では、長く待たされた人がどれだけいたかがわかりません。それを示すのがパーセンタイルです。p99やp999のような高いパーセンタイルの応答時間を
              <strong>テールレイテンシ</strong>と呼びます。
            </>
          }
        />
      </p>
      <Metrics
        rows={[
          {
            name: { en: "Response time percentiles (p50, p99, p999)", ja: "応答時間のパーセンタイル（p50、p99、p999）" },
            how: {
              en: "Record how long each request took. Sort the last few minutes of times and read the value at the 50%, 99%, or 99.9% position. Libraries such as HdrHistogram and t-digest estimate these without keeping every value. To combine servers, add their histograms. Averaging their percentiles gives a meaningless number.",
              ja: "リクエストごとにかかった時間を記録します。直近数分の値を並べ替え、50%、99%、99.9%の位置にある値を読みます。HdrHistogramやt-digestなどのライブラリを使うと、すべての値をとっておかなくても推定できます。複数のサーバーをまとめるときは、ヒストグラムを足し合わせます。パーセンタイルどうしを平均しても、意味のない数になります。",
            },
            example: {
              en: "Amazon sets the response time targets of its internal services at p99.9. It also found that 100 ms more response time cost 1% of sales (DDIA p. 15).",
              ja: "Amazonは、社内サービスの応答時間の目標をp99.9で決めています。また、応答時間が100 ms増えると売上が1%減ることも確かめました（DDIA 15ページ）。",
            },
          },
          {
            name: { en: "Availability", ja: "可用性" },
            how: {
              en: "Time the service worked ÷ total time, as a percent. A year has 8,766 hours, so 99.9% allows 8.8 hours of downtime a year and 99.99% allows 53 minutes.",
              ja: "サービスが動いていた時間 ÷ 全体の時間を、パーセントで表します。1年は8,766時間なので、99.9%なら1年に8.8時間、99.99%なら53分まで止まってよいことになります。",
            },
            example: {
              en: "The book's sample service level agreement (SLA): the service counts as up when its p50 is under 200 ms and its p99 under 1 s, and it must be up 99.9% of the time (DDIA p. 15).",
              ja: "本にある、サービスレベル契約（SLA）の例です。p50が200 ms未満、p99が1秒未満なら、サービスは動いているとみなします。そして、99.9%の時間は動いていなければなりません（DDIA 15ページ）。",
            },
          },
          {
            name: { en: "Fault rate", ja: "障害の頻度" },
            how: {
              en: "Expected faults per day = number of parts ÷ MTTF in days. Count real faults from hardware alerts and repair tickets, and compare.",
              ja: "1日あたりの予想される障害の数 = 部品の数 ÷ 日数で表したMTTF。ハードウェアの警告や修理の記録から本当の障害の数を数えて、比べます。",
            },
            example: {
              en: "Hard disks have an MTTF of about 10 to 50 years, so a cluster of 10,000 disks loses about one disk a day (DDIA p. 7).",
              ja: "ハードディスクのMTTFは約10〜50年なので、10,000台のクラスタでは1日に約1台が壊れます（DDIA 7ページ）。",
            },
          },
          {
            name: { en: "Throughput", ja: "スループット" },
            how: {
              en: "Requests or records handled per second, counted by the server and plotted on a dashboard. Batch jobs report records per second, and online services report requests per second.",
              ja: "1秒あたりに処理したリクエストやレコードの数です。サーバーが数え、ダッシュボードにグラフで表示します。バッチ処理なら1秒あたりのレコード数、オンラインのサービスなら1秒あたりのリクエスト数を見ます。",
            },
            example: {
              en: "Twitter, November 2012: 4,600 posts per second on average, 12,000 at peak, and 300,000 timeline reads per second (DDIA p. 11).",
              ja: "2012年11月のTwitter：投稿は平均で1秒に4,600件、ピークで12,000件、タイムラインの読み取りは1秒に300,000回（DDIA 11ページ）。",
            },
          },
        ]}
      />
      <p>
        <T
          en={
            <>
              Tail latency matters most when one page calls many backend services at once. The page waits for the
              slowest call. If 1 call in 100 is slow, a page that makes 100 calls meets at least one slow call 63% of
              the time. The book calls this <strong>tail latency amplification</strong>.
            </>
          }
          ja={
            <>
              テールレイテンシがいちばん効いてくるのは、1つのページが一度にたくさんのバックエンドのサービスを呼ぶときです。ページは、いちばん遅い呼び出しを待ちます。100回に1回の呼び出しが遅いなら、100回呼ぶページは、63%の確率で少なくとも1回は遅い呼び出しにあたります。本ではこれを
              <strong>テールレイテンシの増幅</strong>と呼んでいます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Percentiles and the tail", ja: "パーセンタイルとテール" }}
        hint={{
          en: "Mark p50 and then p99. Raise the number of backend calls and watch the median page join the slow tail.",
          ja: "p50とp99に印をつけてみましょう。それからバックエンドの呼び出し回数を増やして、真ん中のページまで遅いテールに入っていくようすを見てみましょう。",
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
                <strong>head-of-line blocking</strong>. The server starts its clock when it picks a request up, so it
                never sees the time spent waiting in the queue.
              </>
            }
            ja={
              <>
                応答時間は、サーバーだけでなくクライアントでも測りましょう。サーバーが同時に処理できるリクエストは少しだけなので、遅いリクエストがいくつかあると、その後ろに並んだリクエストが待たされます。これを
                <strong>ヘッドオブラインブロッキング</strong>
                といいます。サーバーはリクエストを取り出したときに時間を測りはじめるので、列で待っていた時間は見えません。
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
              <strong>Amazon S3, February 28, 2017.</strong> At 9:37 a.m. Pacific time, an engineer ran a routine
              command to take a few servers out of service in S3's Northern Virginia region, and typed one input
              wrong. The command removed far more servers, including ones that kept the{" "}
              <Term def={GLOSSARY.foundations_index}>index</Term> of every stored object.
              S3 in that region did not fully recover until 1:54 p.m., 4 hours and 17 minutes later. Other AWS services
              that keep their data in S3 there stopped working well too. This was a human error. In its report, AWS said it changed the tool to
              remove servers more slowly and to refuse to take any part of S3 below the minimum it needs.
            </>
          }
          ja={
            <>
              <strong>Amazon S3、2017年2月28日。</strong>
              太平洋時間の午前9時37分、エンジニアがS3のバージニア北部リージョンで、いくつかのサーバーを外すいつもの命令を実行しました。そのとき、入力を1つまちがえました。命令は予定よりずっと多くのサーバーを外し、その中には、保存されたすべてのオブジェクトの<Term def={GLOSSARY.foundations_index}>インデックス</Term>を管理するサーバーもふくまれていました。このリージョンのS3が完全に戻ったのは午後1時54分、4時間17分後でした。そこのS3にデータを置いているAWSのほかのサービスも、うまく動かなくなりました。これは人のまちがいによる障害です。AWSは報告書で、このツールがサーバーをもっとゆっくり外すようにし、S3のどの部分も必要な最低限の数を下回らないようにしたと述べています。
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
              end of the day. A bug in the Linux kernel made many applications hang at the same moment. This is the
              book's example of a correlated software fault. Every server ran the same kernel, so adding servers did
              not help.
            </>
          }
          ja={
            <>
              <strong>うるう秒、2012年6月30日。</strong>
              世界中の時計が、その日の終わりに1秒を足しました。Linuxカーネルのバグのせいで、たくさんのアプリケーションが同じ瞬間に止まりました。本では、連動して起きるソフトウェアの障害の例としてあげています。どのサーバーも同じカーネルを動かしていたので、サーバーを増やしても助けになりませんでした。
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
              code rarely runs. Causing faults all the time keeps the fault tolerance tested, so engineers find a weak
              spot before a real outage does.
            </>
          }
          ja={
            <>
              <strong>NetflixのChaos Monkey、2011年。</strong>
              2011年7月19日、Netflixは、自分たちのサーバーをわざとランダムに止める道具を紹介しました。深刻なバグの多くは、エラーを処理するコードにひそんでいて、そのコードはめったに動きません。いつも障害を起こしておけば、耐障害性のしくみが試されつづけるので、本物の障害より先に、エンジニアが弱いところを見つけられます。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
