import { MotionConfig } from "motion/react";
import { Callout, KeyTerms, Metrics } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { T } from "../../i18n";
import DataflowStage from "./future/DataflowStage";
import PaymentStage from "./future/PaymentStage";
import RetriesStage from "./future/RetriesStage";
import "./Future.css";

export default function FutureLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <h2>
        <T en="Many tools, one source of truth" ja="たくさんの道具と、1つの正しい記録" />
      </h2>
      <p>
        <T
          en={
            <>
              Picture a small online shop. It keeps its products in a database. Customers search by keyword, so the shop
              also runs a search index, which finds records by the words in them. Product pages must load fast, so it
              keeps a cache, a copy of data held close at hand for quick reads. The owners count sales in an analytics
              store, a database built for adding up large amounts of data. That makes four systems that hold the same
              facts. No single product does all four jobs well, so most
              real applications combine several tools.
            </>
          }
          ja={
            <>
              小さなネットショップを考えてみましょう。商品はデータベースに入っています。お客さんはキーワードで探すので、お店は検索インデックスも動かしています。検索インデックスは、言葉からレコードを見つけるためのしくみです。商品ページはすばやく出したいので、キャッシュも持っています。キャッシュは、すぐ読めるように手元に置いたデータのコピーです。売り上げは、大量のデータを集計するためのデータベースである分析用のストアで数えます。同じ事実を持つシステムが4つあることになります。4つの仕事をどれもうまくこなせる製品はないので、たいていのアプリケーションは、いくつもの道具を組み合わせています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The hard part is keeping the four in agreement. The book's answer builds on the last three lessons. Choose
              one system of record, as in the batch processing lesson, and send every write there first. The database
              records each change in its log, and change data capture from the stream processing lesson carries that log
              to the other systems. The log puts all writes in one total order, a single sequence that every reader
              sees the same way, as in the consistency and consensus lesson. Every derived system applies the same entries in the same order, so they all reach the same
              answer. If one of them breaks, you throw it away and replay the log to build it again.
            </>
          }
          ja={
            <>
              むずかしいのは、4つの中身をそろえておくことです。本の答えは、これまでの3つのレッスンの上に立っています。「バッチ処理」のレッスンで見た記録のシステムを1つ決め、すべての書き込みをまずそこへ送ります。データベースは変更をログに記録し、「ストリーム処理」のレッスンで見た変更データキャプチャが、そのログをほかのシステムへ運びます。ログは、「一貫性と合意」のレッスンで見たように、すべての書き込みを1つの全順序に並べます。全順序とは、どの読み手から見ても同じになる1本の順番です。派生システムはどれも同じ項目を同じ順に適用するので、同じ答えにたどり着きます。どれかがこわれたら、捨ててログを最初から読み直せば、作り直せます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A database already works this way on the inside. When you run the SQL command <code>CREATE INDEX</code>, it
              reads the whole table, builds the index, and from then on updates it with every write. An index is derived data that the
              database keeps up to date for you. Martin Kleppmann, the book's author, suggests seeing all of a company's
              systems as one large database. Its indexes are separate products on separate machines, joined by logs. Jay
              Kreps, who worked on Kafka at LinkedIn, called this <strong>unbundling the database</strong>.
            </>
          }
          ja={
            <>
              データベースは、中ではもともとこう動いています。SQLの<code>CREATE INDEX</code>
              というコマンドを実行すると、データベースは表全体を読んでインデックスを作り、そのあとは書き込みのたびに更新します。インデックスは、データベースが代わりに最新に保ってくれる派生データです。本の著者Martin
              Kleppmannは、会社のすべてのシステムを、1つの大きなデータベースとして見ることを勧めています。そのインデックスにあたるものが、別々の製品として別々のマシンで動き、ログでつながっている、という見方です。LinkedInでKafkaを作ったJay
              Krepsは、これを<strong>データベースのアンバンドル</strong>（ばらすこと）と呼びました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The book's last chapter then asks two more questions. How do you keep such a system correct when networks
              drop messages and people tap buttons twice? And what should the data be used for at all? This lesson takes
              them in that order.
            </>
          }
          ja={
            <>
              本の最後の章は、さらに2つの問いを立てます。ネットワークがメッセージを落とし、人がボタンを2回押す世界で、こうしたシステムをどう正しく保つのか。そして、そもそもデータを何に使うべきなのか。このレッスンでは、その順に見ていきます。
            </>
          }
        />
      </p>
      <KeyTerms
        terms={[
          {
            term: { en: "Unbundling the database", ja: "データベースのアンバンドル" },
            def: {
              en: "Building one data system out of separate tools, such as a database, a search index and a cache, that a change log keeps in step. A single database does the same jobs inside itself.",
              ja: "データベース、検索インデックス、キャッシュのような別々の道具を、変更ログでそろえながら組み合わせて、1つのデータシステムを作ることです。1台のデータベースは、同じ仕事を自分の中で行っています。",
            },
          },
          {
            term: { en: "Timeliness", ja: "適時性" },
            def: {
              en: "Readers see the data as it is now. A copy that lags behind breaks timeliness for a while, and waiting fixes it.",
              ja: "読む人が、いまのデータを見られることです。遅れているコピーは、しばらく適時性を破りますが、待てば直ります。",
            },
          },
          {
            term: { en: "Integrity", ja: "整合性（インテグリティ）" },
            def: {
              en: "No data is lost, and none is false or contradicts other data. Broken integrity stays broken until someone finds and repairs it.",
              ja: "データがなくならず、まちがったデータや、ほかと食いちがうデータもないことです。整合性がこわれると、だれかが見つけて直すまで、こわれたままです。",
            },
          },
          {
            term: { en: "Auditing", ja: "監査" },
            def: {
              en: "Checking that data is still correct. One way is to run the computation that built a store again on the log, and compare the result with what the store holds.",
              ja: "データがいまも正しいかを確かめることです。たとえば、ストアを作った計算をログからもう一度行い、結果をストアの中身と比べます。",
            },
          },
          {
            term: { en: "Operation ID (idempotency key)", ja: "操作ID（冪等キー）" },
            def: {
              en: "A unique ID that a client makes once for one operation, such as a payment, and sends again with every retry. The database runs each ID at most once.",
              ja: "クライアントが1つの操作、たとえば1回の支払いのために1度だけ作り、やり直すたびに同じものを送る一意のIDです。データベースは、同じIDの操作を1回までしか実行しません。",
            },
          },
          {
            term: { en: "End-to-end argument", ja: "エンドツーエンド原理" },
            def: {
              en: "A guarantee such as \"this payment happens once\" can only be made complete by the programs at the two ends of a path. Layers in between, such as the network protocol TCP, make problems rarer but cannot rule them out.",
              ja: "「この支払いは1回だけ行われる」のような保証を完全に作れるのは、道のりの両端にあるプログラムだけだ、という考え方です。ネットワークのプロトコル（通信の決まりごと）であるTCPのような途中の層は、問題を減らせても、なくすことはできません。",
            },
          },
          {
            term: { en: "Predictive analytics", ja: "予測分析" },
            def: {
              en: "Using data about many past people to guess what one person will do, such as whether they will repay a loan. The guess then decides how that person is treated.",
              ja: "過去のたくさんの人のデータから、ある1人がこれから何をするかを推測することです。たとえば、ローンを返せるかどうかを推測します。その推測が、その人の扱いを決めます。",
            },
          },
          {
            term: { en: "Feedback loop", ja: "フィードバックループ" },
            def: {
              en: "A system's output changes the world, and the changed world becomes the system's next input. A prediction can then make itself come true.",
              ja: "システムの出力が世の中を変え、変わった世の中が、システムの次の入力になることです。すると予測が、自分で自分を当たらせてしまうことがあります。",
            },
          },
        ]}
      />

      <h2>
        <T en="How it works" ja="しくみ" />
      </h2>
      <p>
        <T
          en={
            <>
              In the demo below, two clients change the status of three products. With one change log, every write goes to
              the database, which appends it to its log. Each derived system reads the log at its own speed, and a colored
              marker under the log shows how far each one has read. With dual writes, each client writes to all four
              systems itself, the approach that the stream processing lesson warned about.
            </>
          }
          ja={
            <>
              下のデモでは、2つのクライアントが3つの商品の状態を変えます。「1本の変更ログ」では、すべての書き込みがデータベースに届き、データベースがそれをログに追加します。派生システムはそれぞれの速さでログを読み、ログの下の色つきの印が、どこまで読んだかを示します。「二重書き込み」では、クライアントが4つのシステムすべてに自分で書き込みます。「ストリーム処理」のレッスンで注意した方法です。
            </>
          }
        />
      </p>
      <DataflowStage />
      <p>
        <T
          en={
            <>
              The demo shows two kinds of trouble, and they behave differently. A reader that falls behind shows old data
              for a while, then catches up. Kleppmann calls that a problem of <strong>timeliness</strong>. A cache with
              wrong values, or two stores that applied the same two writes in different orders, stay wrong however long you
              wait. That is a problem of <strong>integrity</strong>. He argues that most applications can accept late
              data but not wrong data. A card statement that doesn't show yesterday's purchase yet is normal. A statement whose
              total doesn't add up is a serious bug.
            </>
          }
          ja={
            <>
              デモには2種類のトラブルが出てきて、ふるまいがちがいます。遅れた読み手は、しばらく古いデータを見せますが、やがて追いつきます。Kleppmannはこれを
              <strong>適時性</strong>
              の問題と呼びます。まちがった値を持つキャッシュや、同じ2つの書き込みを別々の順で適用した2つのストアは、どれだけ待っても直りません。こちらは
              <strong>整合性（インテグリティ）</strong>
              の問題です。Kleppmannは、たいていのアプリケーションは遅いデータには耐えられても、まちがったデータには耐えられないと主張しています。クレジットカードの明細に昨日の買い物がまだ載っていないのは、ふつうのことです。明細の合計が合わないのは、深刻なバグです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Nothing raises an alarm when data goes wrong, so someone has to check. That check is called{" "}
              <strong>auditing</strong>. With a log it is simple. Take the log entries a store has read, run the
              computation that built the store again, and compare the result with what the store holds. The demo's Audit
              all button does exactly that. Large storage systems such as HDFS and Amazon S3, Amazon's file storage
              service, do the same with their disks. Background processes keep reading files
              back and comparing them with other copies.
            </>
          }
          ja={
            <>
              データがまちがっても、警報が鳴るわけではないので、だれかが確かめる必要があります。これを
              <strong>監査</strong>
              といいます。ログがあれば、やり方は単純です。ストアが読んだところまでのログを使って、そのストアを作った計算をもう一度行い、結果をストアの中身と比べます。デモの「すべて監査する」ボタンは、これを行っています。HDFSや、Amazonのファイル保存サービスであるAmazon
              S3のような大きなストレージシステムは、ディスクに対して同じことをしています。裏で動くプロセスが、ファイルを読み返しては、ほかのコピーと比べ続けています。
            </>
          }
        />
      </p>
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                A spreadsheet works the same way. Put a formula in a cell, such as the sum of a column, and the cell
                recalculates whenever one of its inputs changes. Kleppmann points out that VisiCalc, a spreadsheet for the
                Apple II, already did this in 1979. He wants data systems to do the same for their indexes and caches.
              </>
            }
            ja={
              <>
                表計算ソフトも同じしくみです。セルに、ある列の合計のような式を入れておくと、入力のどれかが変わるたびに、そのセルが計算し直されます。Kleppmannは、Apple
                II用の表計算ソフトVisiCalcが1979年にはもうこれをしていたと指摘しています。データシステムも、インデックスやキャッシュについて同じことをするべきだ、というのが彼の考えです。
              </>
            }
          />
        </p>
      </Callout>

      <p>
        <T
          en={
            <>
              Retries cause a quieter kind of integrity bug. The book's example is a transfer of $11 between two accounts,
              written as one transaction. A phone sends it, the database commits it, and the reply is lost on a weak
              signal. The phone waits until its timeout and shows an error, so the person taps "try again". As the trouble
              with distributed systems lesson showed, the phone cannot tell a lost request from a lost reply. To the
              server the retry is a new request, and to the database it is a new transaction. The money moves twice.
            </>
          }
          ja={
            <>
              やり直しは、もっと目立たない整合性のバグを生みます。本の例は、2つの口座のあいだで$11を移す送金で、1つのトランザクションとして書かれています。スマートフォンがそれを送り、データベースがコミットしますが、電波が弱くて応答が消えます。スマートフォンはタイムアウトまで待ってエラーを出すので、利用者は「もう一度」を押します。「分散システムの難しさ」のレッスンで見たとおり、スマートフォンには、リクエストが消えたのか応答が消えたのか区別できません。サーバーにとってやり直しは新しいリクエストで、データベースにとっては新しいトランザクションです。お金は2回動きます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The layers in between don't prevent this. TCP, the protocol that carries most web requests and resends lost
              packets, removes duplicate packets. But it does so only inside one connection, and the retry opens a new
              one. The fix has to span the whole path. The phone makes an <strong>operation ID</strong> once per payment
              and sends it with every attempt. The database keeps a table of the IDs it has run. A uniqueness constraint
              on the ID column, a rule that no two rows may have the same ID, protects the table. The database records the ID and moves the money in
              the same transaction. A second attempt with the same ID breaks the constraint, so the database aborts that transaction and no money moves.
            </>
          }
          ja={
            <>
              途中の層は、これを防げません。TCPは、多くのWebのリクエストを運び、消えたパケットを送り直すプロトコルです。TCPは重複したパケットを取りのぞきますが、それは1本の接続の中だけで、やり直しは新しい接続を開きます。解決策は、道のり全体にまたがる必要があります。スマートフォンは支払い1回につき1つの
              <strong>操作ID</strong>
              を作り、試すたびにそれを送ります。データベースは、実行したIDの表を持ちます。そしてID列に、同じIDの行を2つ置けないという一意制約をかけます。IDの記録とお金の移動は、同じトランザクションで行います。同じIDの2回目は制約に引っかかるので、データベースはそのトランザクションをアボートし、お金は動きません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              This is one case of the <strong>end-to-end argument</strong>, which Jerome Saltzer, David Reed and David
              Clark published in 1984. A guarantee such as "exactly once" can only be made complete by the programs at the
              two ends. Checks in the layers between, such as TCP's, make problems rarer, but they can't rule them out.
            </>
          }
          ja={
            <>
              これは、Jerome Saltzer、David Reed、David Clarkが1984年に発表した
              <strong>エンドツーエンド原理</strong>
              の一例です。「ちょうど1回」のような保証を完全に作れるのは、両端にあるプログラムだけです。TCPのような途中の層の確認は、問題を減らせても、なくすことはできません。
            </>
          }
        />
      </p>
      <PaymentStage />
      <RealPhotos ids={["future-card-terminal"]} />

      <h2>
        <T en="How to measure it" ja="測り方" />
      </h2>
      <p>
        <T
          en={
            <>
              Each idea in this lesson comes with a number you can watch. Lag measures timeliness. Rebuild time says how
              long a broken store stays broken. Duplicates and audit mismatches measure integrity.
            </>
          }
          ja={
            <>
              このレッスンのどの考え方にも、見張れる数字があります。遅れは適時性を測ります。作り直しの時間は、こわれたストアがどれだけのあいだこわれたままかを示します。重複と、監査で見つかる食いちがいは、整合性を測ります。
            </>
          }
        />
      </p>
      <Metrics
        rows={[
          {
            name: { en: "Lag of a derived system", ja: "派生システムの遅れ" },
            how: {
              en: (
                <>
                  Log end offset minus the reader's offset, in entries. Kafka prints it as <code>LAG</code> in{" "}
                  <code>kafka-consumer-groups.sh --describe</code>. You can also measure it in seconds, as now minus the time
                  of the newest entry the reader has applied.
                </>
              ),
              ja: (
                <>
                  ログの末尾のオフセットから、読み手のオフセットを引いた件数です。Kafkaでは
                  <code>kafka-consumer-groups.sh --describe</code>が<code>LAG</code>
                  として表示します。読み手が最後に適用した項目の時刻を現在時刻から引いて、秒で測ることもできます。
                </>
              ),
            },
            example: {
              en: "A purchase made in the last 24 hours may not appear on a card statement yet, and customers accept that (Kleppmann).",
              ja: "直近24時間の買い物はカードの明細にまだ載らないことがありますが、利用者はそれを受け入れています（Kleppmann）。",
            },
          },
          {
            name: { en: "Rebuild time", ja: "作り直しにかかる時間" },
            how: {
              en: "Log size divided by replay rate. A log of 1 billion entries replayed at 1 million entries per second takes 1,000 s, about 17 minutes.",
              ja: "ログの大きさを、読み直しの速さで割ります。10億件のログを毎秒100万件で読み直すと、1,000秒、約17分かかります。",
            },
            example: {
              en: "In a 2014 LinkedIn benchmark, one Kafka consumer read 940,521 records of 100 bytes per second. At that rate a billion entries take about 18 minutes (Jay Kreps, 27 April 2014).",
              ja: "2014年のLinkedInの性能測定では、Kafkaの1つのコンシューマが100バイトのレコードを毎秒940,521件読みました。この速さなら、10億件で約18分です（Jay Kreps、2014年4月27日）。",
            },
          },
          {
            name: { en: "Duplicates", ja: "重複" },
            how: {
              en: "Operations that took effect more than once, per 1,000 operations. Count operation IDs that appear twice, or compare charges with orders.",
              ja: "2回以上実行された操作の数を、1,000件あたりで数えます。2回出てくる操作IDを数えるか、請求と注文を突き合わせます。",
            },
            example: {
              en: "Stripe's API keeps each idempotency key for at least 24 hours. A retry with the same key in that time gets the saved first response and is not run again (Stripe API docs).",
              ja: "StripeのAPIは、冪等キーを少なくとも24時間保存します。そのあいだに同じキーでやり直すと、保存された最初の応答が返り、操作はもう一度実行されません（StripeのAPIドキュメント）。",
            },
          },
          {
            name: { en: "Audit mismatches", ja: "監査で見つかる食いちがい" },
            how: {
              en: "Records that differ when you rerun a derivation and compare, or stored blocks that fail their check. Also track how often each record gets checked.",
              ja: "派生を計算し直して比べたときに食いちがうレコードの数や、確認に失敗した保存ブロックの数です。それぞれのレコードがどのくらいの間隔で確認されるかも記録します。",
            },
            example: {
              en: "By default, the block scanner on each HDFS machine reads each block it stores about once every 504 hours, which is 3 weeks (Hadoop's hdfs-default.xml).",
              ja: "標準の設定では、HDFSの各マシンにあるブロックスキャナは、保存しているそれぞれのブロックを約504時間、つまり3週間に1回読み返します（Hadoopのhdfs-default.xml）。",
            },
          },
        ]}
      />
      <p>
        <T
          en={
            <>
              The demo below runs 1,000 payments through clients that retry on a timeout. Watch the retries. They are the
              same with or without operation IDs. The ID doesn't stop a retry. It makes the retry safe.
            </>
          }
          ja={
            <>
              下のデモでは、タイムアウトするとやり直すクライアントで、1,000件の支払いを流します。やり直しの回数に注目しましょう。操作IDがあってもなくても同じです。IDはやり直しを止めるのではなく、やり直しを安全にします。
            </>
          }
        />
      </p>
      <RetriesStage />

      <h2>
        <T en="In real life" ja="本物を見てみよう" />
      </h2>
      <p>
        <T
          en={
            <>
              <strong>LinkedIn and "The Log", 2013.</strong> In December 2013 Jay Kreps published an essay called "The Log"
              on LinkedIn's engineering blog. LinkedIn had dozens of data systems, and data flowed both into and out of
              many of them. Connecting every pair with its own pipeline needs a lot of pipelines. Ten systems would need
              10 × 9 = 90 one-way pipelines, and the number grows with the square of the number of systems. LinkedIn built Kafka to be one central log that every system writes to and
              reads from, so a new system needs one connection. By then LinkedIn wrote over 60 billion unique messages a
              day through Kafka. The same essay describes unbundling the database.
            </>
          }
          ja={
            <>
              <strong>LinkedInと「The Log」（2013年）。</strong>
              2013年12月、Jay KrepsはLinkedInの技術ブログに「The
              Log」という文章を書きました。LinkedInにはデータシステムが何十もあり、その多くは、データの入り口でもあり出口でもありました。すべての組をそれぞれ専用のパイプラインでつなぐと、たくさんのパイプラインが要ります。10個のシステムなら、一方向のパイプラインが10 × 9 = 90本必要で、その数はシステムの数の2乗のように増えます。LinkedInはKafkaを、すべてのシステムが書き込み、読み出す1本の中央のログとして作りました。新しいシステムは、1本つなぐだけで済みます。当時LinkedInは、Kafkaを通して1日に600億件を超える一意のメッセージを書き込んでいました。データベースのアンバンドルを説明したのも、この文章です。
            </>
          }
        />
      </p>
      <RealPhotos ids={["future-kreps"]} />
      <p>
        <T
          en={
            <>
              <strong>Stripe's idempotency keys.</strong> Stripe, a company that processes card payments for online shops,
              builds the operation ID into its public API, the requests other programs can send it. A POST request is a web request that asks the server to do
              something, such as take a payment. Each request carries headers, short named fields sent along with its
              body. A client adds an <code>Idempotency-Key</code> header to a POST request and sends the same key with every retry. In version 1 of the API, Stripe saves the status code and
              body of the first request with a key and returns them to every retry. It does this even when the first
              answer was a 500 error, the code for a failure inside the server. Stripe suggests random UUIDs, universally
              unique identifiers, as keys and allows up to 255 characters. It removes a key once the key is
              at least 24 hours old, and after that the same key counts as a new request.
            </>
          }
          ja={
            <>
              <strong>Stripeの冪等キー。</strong>
              ネットショップのカード決済を処理する会社Stripeは、操作IDを公開API、つまりほかのプログラムが送れるリクエストの決まりに組みこんでいます。POSTリクエストは、支払いのように、サーバーに何かをさせるためのWebのリクエストです。リクエストには、本文といっしょに送る名前つきの短い項目が付いていて、これをヘッダーといいます。クライアントはPOSTリクエストに
              <code>Idempotency-Key</code>
              というヘッダーを付け、やり直すときも同じキーを送ります。APIのバージョン1では、Stripeはそのキーで来た最初のリクエストのステータスコードと本文を保存し、やり直しにはそれを返します。最初の答えが500エラー（サーバーの中で失敗したことを表すコード）でも同じです。Stripeはキーにランダムな
              UUID（universally unique identifier、世界で一意な識別子）を使うよう勧めていて、長さは255文字までです。キーは24時間以上たつと消され、そのあとは同じキーでも新しいリクエストとして扱われます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>HDFS checks its own disks.</strong> HDFS, the distributed filesystem from the batch processing
              lesson, keeps every block on several machines and doesn't trust any one disk. On each machine a block scanner
              reads stored blocks back in the background to find corruption before a reader hits it. By default it
              scans each block about once every 504 hours, which is 3 weeks. When it finds a bad copy, the machine reports it,
              and HDFS makes a new copy from a good one. This is auditing built into the storage system, and it is the
              "trust, but verify" approach that Kleppmann asks for.
            </>
          }
          ja={
            <>
              <strong>自分のディスクを確かめるHDFS。</strong>
              「バッチ処理」のレッスンで見た分散ファイルシステムHDFSは、どのブロックも何台かのマシンに置き、1台のディスクを信用しません。それぞれのマシンでは、ブロックスキャナが保存されたブロックを裏で読み返し、読み手が出会う前にこわれたデータを見つけます。標準の設定では、それぞれのブロックをおよそ504時間、つまり3週間に1回読みます。こわれたコピーが見つかると、マシンはそれを報告し、HDFSが正しいコピーから新しいコピーを作ります。ストレージシステムに組みこまれた監査であり、Kleppmannの言う「信頼せよ、されど確認せよ」のやり方です。
            </>
          }
        />
      </p>
      <RealPhotos ids={["future-hdd"]} />

      <h3>
        <T en="Doing the right thing" ja="正しいことをする" />
      </h3>
      <p>
        <T
          en={
            <>
              The book ends with a step back. Much of the data that these systems move is about people, so the systems
              decide things about people. With <strong>predictive analytics</strong>, a bank, an insurer or a parole board,
              which decides whether a prisoner may leave prison early, uses data about past people to guess what one
              person will do. Someone that an algorithm labels as risky can be turned down again and again, for jobs,
              insurance, places to live and loans. Writing in The Atlantic in 2014, Bill
              Davidow called this an "algorithmic prison". The model learns from the past, so it repeats the biases in the
              past data. Removing a trait that the law protects, such as race, doesn't fix that, because another field
              can take its place. In a city where groups live apart, a postal code can predict race closely.
            </>
          }
          ja={
            <>
              本は最後に、一歩下がって全体を見直します。こうしたシステムが運ぶデータの多くは人についてのものなので、システムは人について何かを決めることになります。
              <strong>予測分析</strong>
              では、銀行や保険会社、そして受刑者を早めに出所させるかを決める仮釈放の審査会が、過去の人々のデータから、ある1人がこれから何をするかを推測します。アルゴリズムに「危ない」と判定された人は、仕事でも、保険でも、部屋探しでも、ローンでも、何度も断られることがあります。Bill
              Davidowは2014年にThe Atlanticの記事で、これを「アルゴリズムの牢獄」と呼びました。モデルは過去から学ぶので、過去のデータにある偏りをくり返します。人種のように法律で守られた属性を入力から消しても、別のフィールドがその代わりになってしまうので、解決しません。住む地域が分かれている都市では、郵便番号から人種がかなり当てられてしまいます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Predictions can also feed themselves. The book's example of a <strong>feedback loop</strong> is an employer
              that checks credit scores before hiring. A good worker has bad luck and misses some bills, so their score
              drops. They can't get hired, which makes paying the bills harder, which lowers the score again. In October
              2016 the researchers Kristian Lum and William Isaac showed the same kind of loop in policing. They ran a real
              predictive policing algorithm on the Oakland police's past records of drug crimes. It would have sent
              officers almost only to lower-income neighborhoods with mostly minority residents, while public health data
              showed that drug use was spread much more widely. Officers sent to a place record more crime there, and those records go back into
              the algorithm.
            </>
          }
          ja={
            <>
              予測は、自分で自分を強めることもあります。本が挙げる
              <strong>フィードバックループ</strong>
              の例は、採用の前に信用スコアを確かめる会社です。まじめに働いていた人が不運にあって支払いが遅れると、スコアが下がります。すると仕事が見つからず、支払いはさらに苦しくなり、スコアはまた下がります。2016年10月、研究者のKristian
              LumとWilliam
              Isaacは、警察の仕事で同じようなループが起きることを示しました。2人は、実在の犯罪予測アルゴリズムを、オークランド警察の過去の薬物犯罪の記録にかけてみました。アルゴリズムは、警官をほぼ低所得でマイノリティの多い地域だけに送ったはずだ、という結果になりました。一方、公衆衛生のデータでは、薬物の使用はずっと広い範囲に広がっていました。警官が送られた場所では記録される犯罪が増え、その記録がまたアルゴリズムに入ります。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Then there is collecting the data at all. Kleppmann points out that smartphones, smart TVs and voice
              assistants have put an internet-connected microphone in most homes. He argues that privacy doesn't mean
              keeping everything secret. It means each person decides what to reveal, to whom. Clicking "I agree" is weak consent when few
              people can follow what a privacy policy allows, and when skipping a popular service cuts them off from
              friends or work. He also treats stored personal data as a hazard as well as an asset, because it can leak or
              fall into the wrong hands. His practical advice is to collect less and to delete data once it is no longer
              needed. That conflicts with keeping every log entry forever, so a log of personal data needs a way to remove
              one person's entries.
            </>
          }
          ja={
            <>
              そもそもデータを集めること自体にも問題があります。Kleppmannは、スマートフォンやスマートテレビや音声アシスタントのおかげで、インターネットにつながったマイクがほとんどの家に置かれるようになったと指摘しています。Kleppmannによれば、プライバシーとは、すべてを秘密にすることではありません。何をだれに明かすかを、それぞれの人が自分で決められることです。プライバシーポリシーが何を許しているのかを理解できる人は少なく、人気のサービスを使わないと友だちや仕事から切り離されてしまう状況では、「同意する」を押しても、弱い同意にしかなりません。Kleppmannは、保存された個人データを、資産であると同時に危険物としても扱っています。もれたり、悪い人の手にわたったりすることがあるからです。実際的な助言は、集める量を減らし、いらなくなったデータは消すことです。これは、ログの項目をすべて永久に残すやり方とぶつかります。個人データを持つログには、1人分の項目を取りのぞく方法が必要です。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                The EU's General Data Protection Regulation, or GDPR, has applied since 25 May 2018. It gives people a right
                to have their personal data erased, and a right not to be subject to a decision based solely on automated
                processing when that decision has legal or similarly significant effects on them. Fines for breaking these
                rules can reach €20 million or 4% of a company's worldwide annual turnover, whichever is higher.
              </>
            }
            ja={
              <>
                EUの一般データ保護規則（GDPR）は、2018年5月25日から適用されています。GDPRは、自分の個人データを消してもらう権利と、法的な影響やそれと同じくらい大きな影響のある決定を、自動処理だけで下されない権利を定めています。これらのルールに違反すると、制裁金は2,000万ユーロか、その会社の全世界での年間売上高の4%の、どちらか高いほうに達することがあります。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["future-echo"]} />
      <p>
        <T
          en={
            <>
              That brings the course to its end. Over twelve lessons you have seen how to measure a system, store data,
              copy it, split it, order it and derive it again. Kleppmann's last point is that engineers decide what these
              systems do to people. His closing request is to build systems that treat the people in the data with
              humanity and respect.
            </>
          }
          ja={
            <>
              これで、このコースはおしまいです。12のレッスンで、システムを測り、データを保存し、コピーし、分け、順番をつけ、もう一度派生させる方法を見てきました。Kleppmannが最後に伝えるのは、こうしたシステムが人に何をするかを決めるのはエンジニアだ、ということです。そして、データの中にいる人々を人間として敬意をもって扱うシステムを作ってほしい、と結んでいます。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
