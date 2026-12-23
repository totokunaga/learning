import { MotionConfig } from "motion/react";
import { RealPhotos } from "../../components/RealPhotos";
import { Callout, KeyTerms, Metrics } from "../../components/ui";
import { T } from "../../i18n";
import { ConsumerGroup } from "./streams/ConsumerGroup";
import { LagChart } from "./streams/LagChart";
import { TwoClocks } from "./streams/TwoClocks";
import "./Streams.css";

export default function StreamsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              A shopping app records an event each time someone views a product, adds it to a cart or pays. The batch
              processing lesson handled data like this as a fixed pile, once a day. A bank's fraud check can't wait a
              day. It has to block a stolen card within seconds of the first strange purchase. The pile also never ends,
              because people keep shopping. <strong>Stream processing</strong> handles each event soon after it happens,
              and keeps running for as long as events keep coming.
            </>
          }
          ja={
            <>
              ショッピングアプリは、だれかが商品を見たり、カートに入れたり、支払ったりするたびに、イベントを記録します。「バッチ処理」のレッスンでは、こうしたデータを決まった量のかたまりとして、1日に1回処理しました。しかし、銀行の不正利用チェックは1日も待てません。盗まれたカードは、最初のあやしい買い物から数秒で止める必要があります。それに、買い物は止まらないので、データのかたまりはいつまでも完成しません。
              <strong>ストリーム処理</strong>
              は、イベントが起きてすぐにそれを処理し、イベントが来つづけるかぎり動きつづけます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              An <strong>event</strong> is a small record of one thing that happened and when, such as "user 42 viewed
              item 7 at 10:03:15". A program that writes events is a producer, and a program that reads them is a
              consumer. Related events go into one named stream, called a topic, such as <code>clicks</code>.
            </>
          }
          ja={
            <>
              <strong>イベント</strong>
              は、起きたことを1つ、起きた時刻といっしょに記録した小さなデータです。たとえば「ユーザー42が10:03:15に商品7を見た」のようなものです。イベントを書くプログラムをプロデューサ、読むプログラムをコンシューマといいます。関係のあるイベントは、
              <code>clicks</code>
              のような名前のついた1本の流れにまとめます。これをトピックといいます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Producers and consumers rarely talk to each other directly, because a consumer may be busy, restarting or
              crashed. Both connect to a <strong>message broker</strong> instead, a server that holds messages until
              consumers read them. A traditional broker, such as RabbitMQ, deletes a message once a consumer confirms
              it. A <strong>log-based message broker</strong>, such as Apache Kafka, appends every message to a log on
              disk and keeps it for days. The log is the same append-only file as in the storage and retrieval lesson.
              Each message gets a number in the log, its <strong>offset</strong>. A consumer only has to remember the offset it has
              reached. So two consumers can read the same log without getting in each other's way, and a new consumer
              can start from last week's messages.
            </>
          }
          ja={
            <>
              プロデューサとコンシューマが直接やりとりすることは、あまりありません。コンシューマは忙しかったり、再起動中だったり、落ちていたりするからです。そのかわり、両方が
              <strong>メッセージブローカー</strong>
              につながります。メッセージブローカーは、コンシューマが読むまでメッセージを預かるサーバーです。RabbitMQのような昔ながらのブローカーは、コンシューマが受け取ったと知らせると、そのメッセージを消します。Apache Kafkaのような
              <strong>ログベースのメッセージブローカー</strong>
              は、すべてのメッセージをディスク上のログの末尾に書き足し、何日も残します。このログは、「ストレージと検索」のレッスンで見た、書き足すだけのファイルと同じものです。メッセージにはログの中の番号がつきます。これを
              <strong>オフセット</strong>
              といいます。コンシューマは、自分がどのオフセットまで読んだかを覚えておくだけです。だから2つのコンシューマが同じログをおたがいにじゃませずに読めますし、新しいコンシューマは先週のメッセージから読みはじめることもできます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              One log on one disk has a speed limit, so Kafka splits a topic into partitions, as in the partitioning
              lesson. Each partition is its own log, with its own offsets, and can live on its own machine. Several
              consumers share the work as a <strong>consumer group</strong>. The broker gives each partition to one
              member of the group, and that member reads it in order.
            </>
          }
          ja={
            <>
              1台のディスクにある1本のログでは、速さに限りがあります。そこでKafkaは、「パーティショニング」のレッスンと同じように、トピックをいくつかのパーティションに分けます。パーティションはそれぞれが独立したログで、自分のオフセットを持ち、別々のマシンに置けます。何台かのコンシューマは、
              <strong>コンシューマグループ</strong>
              として仕事を分けあいます。ブローカーは各パーティションをグループの1台に割り当て、その1台がパーティションを順番に読みます。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Many stream jobs answer questions such as "how many purchases per minute?" The job groups events into a{" "}
              <strong>window</strong>, a span of time such as one minute, and counts each window. Which minute does an
              event belong to, though? Every event has two times. Its <strong>event time</strong> is when it happened,
              by the clock of the device that made it. Its <strong>processing time</strong> is when the stream job got
              it, which can be much later.
            </>
          }
          ja={
            <>
              ストリーム処理のジョブの多くは、「1分間に何件の購入があったか」のような問いに答えます。ジョブはイベントを、1分間のような時間の区切りごとにまとめて数えます。この区切りを
              <strong>ウィンドウ</strong>
              といいます。では、あるイベントはどの1分に入るのでしょう？イベントには2つの時刻があります。
              <strong>イベント時刻</strong>
              は、イベントを作った機器の時計で見た、それが起きた時刻です。
              <strong>処理時刻</strong>
              は、ストリーム処理のジョブがそれを受け取った時刻で、ずっとあとになることもあります。
            </>
          }
        />
      </p>
      <KeyTerms
        terms={[
          {
            term: { en: "Event", ja: "イベント" },
            def: {
              en: "A small record of one thing that happened and when, such as a click or a payment. It never changes after it is written.",
              ja: "クリックや支払いのような、起きたことを1つ、その時刻といっしょに記録した小さなデータです。一度書いたら変わりません。",
            },
          },
          {
            term: { en: "Message broker", ja: "メッセージブローカー" },
            def: {
              en: "A server between producers and consumers that holds messages until the consumers read them.",
              ja: "プロデューサとコンシューマのあいだにいて、コンシューマが読むまでメッセージを預かるサーバーです。",
            },
          },
          {
            term: { en: "Log-based message broker", ja: "ログベースのメッセージブローカー" },
            def: {
              en: "A broker that appends messages to a log on disk and keeps them after they are read. Apache Kafka works this way.",
              ja: "メッセージをディスク上のログに書き足し、読まれたあとも残しておくブローカーです。Apache Kafkaはこのしくみです。",
            },
          },
          {
            term: { en: "Offset", ja: "オフセット" },
            def: {
              en: "The number of a message in one partition of a log: 0, 1, 2 and so on. A consumer's offset says how far it has read.",
              ja: "ログの1つのパーティションの中で、メッセージにつく0、1、2…という番号です。コンシューマのオフセットは、どこまで読んだかを表します。",
            },
          },
          {
            term: { en: "Consumer group", ja: "コンシューマグループ" },
            def: {
              en: "Consumers that share the work of one topic. Each partition goes to exactly one member.",
              ja: "1つのトピックの仕事を分けあうコンシューマの集まりです。各パーティションは、ちょうど1台のメンバーに割り当てられます。",
            },
          },
          {
            term: { en: "Window", ja: "ウィンドウ" },
            def: {
              en: "A span of time, such as 10:03:00 to 10:03:59, that a stream job groups events into to count or average them.",
              ja: "10:03:00から10:03:59のような時間の区切りです。ストリーム処理のジョブは、この区切りごとにイベントを数えたり平均したりします。",
            },
          },
          {
            term: { en: "Event time", ja: "イベント時刻" },
            def: {
              en: "When the event happened, by the clock of the device that created it.",
              ja: "イベントが起きた時刻です。イベントを作った機器の時計で測ります。",
            },
          },
          {
            term: { en: "Processing time", ja: "処理時刻" },
            def: {
              en: "When the stream job handled the event, by the job's own clock.",
              ja: "ストリーム処理のジョブがイベントを処理した時刻です。ジョブ自身の時計で測ります。",
            },
          },
        ]}
      />
      <RealPhotos ids={["streams-stock-printer"]} />

      <h2>
        <T en="Reading and counting a stream" ja="ストリームを読む、数える" />
      </h2>
      <p>
        <T
          en={
            <>
              In the scene below, the producer adds one message to every partition each step. Each consumer reads only
              the partitions the broker gave it. A topic with 3 partitions keeps at most 3 consumers busy, so a fourth
              one waits. Every few seconds the group <strong>commits</strong> its offsets, which means it saves them in
              the broker. When a consumer crashes, the broker gives its partitions to the others, and they start from
              the last committed offset. Whatever the crashed consumer read after that commit gets read a second time. The table under the scene
              is what Kafka's own tool prints. CURRENT-OFFSET is the group's committed offset, LOG-END-OFFSET is the
              offset the next message will get, and LAG is the difference, the messages the group has not committed yet.
            </>
          }
          ja={
            <>
              下の場面では、プロデューサが1ステップごとに、すべてのパーティションへメッセージを1件ずつ書き足します。それぞれのコンシューマは、ブローカーから割り当てられたパーティションだけを読みます。パーティションが3つのトピックで同時に働けるコンシューマは3台までなので、4台目は待つことになります。グループは数秒ごとにオフセットを
              <strong>コミット</strong>
              します。つまり、ブローカーに保存します。コンシューマが落ちると、ブローカーはそのパーティションをほかのメンバーに割り当て直し、新しい担当は最後にコミットされたオフセットから読みはじめます。落ちたコンシューマがそのコミットのあとに読んだぶんは、もう一度読まれます。場面の下の表は、Kafkaのツールが表示するものと同じです。CURRENT-OFFSETはグループがコミットしたオフセット、LOG-END-OFFSETは次のメッセージにつくオフセット、LAGはその差で、グループがまだコミットしていないメッセージの数です。
            </>
          }
        />
      </p>
      <ConsumerGroup />
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Reading a message twice does no harm if processing it twice gives the same result as processing it
                once. Such an operation is <strong>idempotent</strong>. Setting a user's email address is idempotent.
                Adding 1 to a counter is not. A consumer can make its counter safe by saving, next to the count, the
                offset of the last message it added from each partition. When a message comes in with an offset at or below that number, it
                skips the message. Each message then counts once, even when it is read twice. Stream systems call this{" "}
                <strong>exactly-once</strong> processing, although "effectively once" describes it better.
              </>
            }
            ja={
              <>
                同じメッセージを2回処理しても、1回のときと結果が同じなら、2回読んでも困りません。こうした操作を
                <strong>冪等（べきとう）</strong>
                といいます。ユーザーのメールアドレスを設定するのは冪等ですが、カウンターに1を足すのは冪等ではありません。カウンターを安全にするには、数といっしょに、パーティションごとに、最後に足したメッセージのオフセットを保存します。そのオフセット以下のメッセージが来たら、足さずに飛ばします。こうすると、2回読まれたメッセージも1回だけ数えられます。ストリーム処理の世界では、これを
                <strong>exactly-once</strong>
                （ちょうど1回）の処理と呼びます。ただし実際には、「1回だけ処理した場合と同じ結果になる」という意味です。
              </>
            }
          />
        </p>
      </Callout>
      <p>
        <T
          en={
            <>
              Now count events in 1-minute windows. Counting by processing time is simple, because the job's own clock
              says which minute it is. That works while events arrive within a second or two. It goes wrong when some
              arrive late. A phone app that loses its connection keeps its events and sends them all when it gets back
              online. Counting by event time puts each event back in the minute it happened. But the job can never be
              sure a minute is complete, because a late event may still be on its way. It can wait a while before it
              publishes each count and drop any event that comes later. Or it can publish the count right away and send
              a correction when a late event arrives.
            </>
          }
          ja={
            <>
              次は、イベントを1分ごとのウィンドウで数えます。処理時刻で数えるのはかんたんです。いまが何分かは、ジョブ自身の時計でわかるからです。イベントが1、2秒以内に届くあいだは、これでうまくいきます。困るのは、遅れて届くイベントがあるときです。スマートフォンのアプリは、通信が切れているあいだイベントを手元にためておき、つながったときにまとめて送ります。イベント時刻で数えると、それぞれのイベントは本当に起きた1分に戻ります。ただしジョブには、ある1分のイベントが全部そろったかどうかが、いつまでもわかりません。遅れたイベントが、まだ途中にあるかもしれないからです。そこでジョブは、しばらく待ってからそれぞれの数を出し、そのあとに来たイベントは捨てることができます。あるいは、すぐに数を出しておき、遅れたイベントが届いたら訂正を送ることもできます。
            </>
          }
        />
      </p>
      <TwoClocks />
      <Callout kind="analogy">
        <p>
          <T
            en={
              <>
                The Star Wars films came out as episodes 4, 5 and 6 in 1977, 1980 and 1983, and then as episodes 1, 2
                and 3 in 1999, 2002 and 2005. Someone who saw each film when it came out saw the story out of order. The
                episode number is like the event time, and the day they watched it is like the processing time.
              </>
            }
            ja={
              <>
                映画「スター・ウォーズ」は、まずエピソード4、5、6が1977年、1980年、1983年に公開され、そのあとエピソード1、2、3が1999年、2002年、2005年に公開されました。公開のたびに見た人は、物語を順番どおりではなく見たことになります。エピソードの番号がイベント時刻、その人が見た日が処理時刻にあたります。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Measuring consumer lag" ja="コンシューマラグを測る" />
      </h2>
      <p>
        <T
          en={
            <>
              A log-based broker makes it easy to see how far behind each consumer group is. That number is the{" "}
              <strong>consumer lag</strong>, how many messages the group still has to process in a partition. Say the
              producer has written messages 0 to 99 to a partition, so the next message will get offset 100. The group
              has committed offset 60, so it has handled messages 0 to 59. Its lag is 100 − 60 = 40 messages. In general,
              lag is the log-end offset, the offset the next message will get, minus the group's committed offset. Lag
              that stays near zero means the consumer keeps up. Lag that keeps growing means the consumer is slower than
              the producer. If that goes on long enough, the broker deletes old messages the consumer has not read yet,
              and they are gone. Teams set an alert on lag, so that a person
              can fix a slow consumer long before that happens.
            </>
          }
          ja={
            <>
              ログベースのブローカーでは、それぞれのコンシューマグループがどれだけ遅れているかが、かんたんにわかります。その数を
              <strong>コンシューマラグ</strong>
              といいます。コンシューマグループが1つのパーティションで、あと何件のメッセージを処理しなければならないかを表す数です。たとえば、プロデューサがあるパーティションにメッセージ0〜99を書いたとします。次のメッセージにつくオフセットは100です。グループがコミットしたオフセットが60なら、処理し終えたのはメッセージ0〜59です。ラグは100 − 60 = 40件です。一般には、ログの末尾のオフセット（次のメッセージにつく番号）から、グループがコミットしたオフセットを引いて求めます。ラグがほぼ0のままなら、コンシューマは追いついています。ラグが増えつづけるなら、コンシューマはプロデューサより遅いということです。いずれブローカーは、コンシューマがまだ読んでいない古いメッセージを消してしまい、そのメッセージは二度と読めなくなります。そこで運用チームはラグに警報を設定し、そうなるずっと前に、人が遅いコンシューマを直せるようにします。
            </>
          }
        />
      </p>
      <Metrics
        rows={[
          {
            name: { en: "Consumer lag (messages)", ja: "コンシューマラグ（件）" },
            how: {
              en: (
                <>
                  LAG = LOG-END-OFFSET − CURRENT-OFFSET, for each partition, where CURRENT-OFFSET is the group's committed offset. The command{" "}
                  <code>kafka-consumer-groups.sh --describe --group &lt;group&gt;</code> prints all three columns.
                </>
              ),
              ja: (
                <>
                  パーティションごとに、LAG = LOG-END-OFFSET − CURRENT-OFFSET。CURRENT-OFFSETは、グループがコミットしたオフセットです。
                  <code>kafka-consumer-groups.sh --describe --group &lt;group&gt;</code>
                  というコマンドで、3つの列がすべて表示されます。
                </>
              ),
            },
            example: {
              en: "The sample output in Kafka's operations guide shows partition 0 of topic3 with a log end of 395,308 and a committed offset of 241,019, so its lag is 154,289 messages.",
              ja: "Kafkaの運用ガイドにある出力例では、topic3のパーティション0のログの末尾が395,308、コミット済みのオフセットが241,019なので、ラグは154,289件です。",
            },
          },
          {
            name: { en: "Time to catch up (seconds)", ja: "追いつくまでの時間（秒）" },
            how: {
              en: "lag ÷ (consume rate − produce rate). If the consumer is not faster than the producer, it never catches up.",
              ja: "ラグ ÷（処理の速さ − 書き込みの速さ）。コンシューマがプロデューサより速くなければ、いつまでも追いつきません。",
            },
            example: {
              en: "In Jay Kreps's 2014 benchmark at LinkedIn, one consumer read 940,521 messages per second. With producers adding 500,000 per second, it would clear a lag of 10 million in 10,000,000 ÷ (940,521 − 500,000), about 23 seconds.",
              ja: "ジェイ・クレプスが2014年にLinkedInで行ったベンチマークでは、1台のコンシューマが毎秒940,521件を読みました。プロデューサが毎秒500,000件を書き足していても、10,000,000 ÷（940,521 − 500,000）で、1,000万件のラグを約23秒で解消できる計算です。",
            },
          },
          {
            name: { en: "Retention (hours)", ja: "保持期間（時間）" },
            how: {
              en: (
                <>
                  How long the broker keeps messages, set by <code>log.retention.hours</code> in Kafka. A consumer can
                  fall this far behind before it misses messages. When disk space is the limit, it is the disk size
                  divided by the write rate.
                </>
              ),
              ja: (
                <>
                  ブローカーがメッセージを残しておく時間で、Kafkaでは<code>log.retention.hours</code>
                  で設定します。コンシューマは、ここまでなら遅れてもメッセージを失いません。ディスクの容量で決まる場合は、ディスクの大きさを書き込みの速さで割った値になります。
                </>
              ),
            },
            example: {
              en: "Kafka keeps messages for 168 hours, 7 days, by default. In the book's example, a 6 TB disk written at 150 MB/s fills in 6 TB ÷ 150 MB/s = 40,000 s, so it holds about 11 hours of messages.",
              ja: "Kafkaの初期設定では168時間、つまり7日間です。本の例では、6 TBのディスクに150 MB/sで書きつづけると、6 TB ÷ 150 MB/s = 40,000秒でいっぱいになります。つまり、約11時間分のメッセージを残せます。",
            },
          },
          {
            name: { en: "End-to-end latency (ms)", ja: "エンドツーエンドのレイテンシ（ms）" },
            how: {
              en: 'The time a consumer receives a message minus the time the producer sent it, given as percentiles as in the "Reliable, scalable, maintainable" lesson.',
              ja: "コンシューマがメッセージを受け取った時刻から、プロデューサが送った時刻を引いたものです。「信頼性・スケーラビリティ・保守性」のレッスンと同じように、パーセンタイルで表します。",
            },
            example: {
              en: "Kreps's 2014 benchmark measured 2 ms at the median, 3 ms at p99 and 14 ms at p99.9.",
              ja: "クレプスの2014年のベンチマークでは、中央値が2 ms、p99が3 ms、p99.9が14 msでした。",
            },
          },
        ]}
      />
      <LagChart />

      <h2>
        <T en="Stream processing in real systems" ja="実際のシステムでのストリーム処理" />
      </h2>
      <p>
        <T
          en={
            <>
              <strong>Kafka at LinkedIn, 2011 to 2019.</strong> Jay Kreps, Neha Narkhede and Jun Rao built Kafka at
              LinkedIn to carry activity events, such as page views, to the systems that use them. Their paper of June
              2011 reports close to a billion messages a day. The log kept messages for about 7 days, and a consumer
              could rewind to an old offset and read again. Because the log is partitioned, it grows by adding
              partitions and machines. In 2014 Kreps showed a cluster of 3 ordinary machines taking 2,024,032 writes per
              second. By October 2019, LinkedIn's Kafka handled more than 7 trillion messages a day, over 7,000 times
              the 2011 volume. It ran on more than 4,000 brokers with 7 million partitions.
            </>
          }
          ja={
            <>
              <strong>LinkedInのKafka（2011〜2019年）。</strong>
              ジェイ・クレプス、ネハ・ナルケデ、ジュン・ラオは、ページの閲覧のような行動のイベントを、それを使うシステムへ運ぶために、LinkedInでKafkaを作りました。2011年6月の論文によると、1日に10億件近くのメッセージを扱っていました。ログはメッセージを約7日間残し、コンシューマは古いオフセットに戻って読み直すことができました。ログはパーティションに分かれているので、パーティションとマシンを足せば大きくできます。2014年には、クレプスが、ふつうのマシン3台のクラスタで毎秒2,024,032件の書き込みを受けつけてみせました。2019年10月には、LinkedInのKafkaは1日に7兆件を超えるメッセージを扱っていました。2011年の7,000倍以上です。ブローカーは4,000台を超え、パーティションは700万個ありました。
            </>
          }
        />
      </p>
      <RealPhotos ids={["streams-narkhede"]} />
      <p>
        <T
          en={
            <>
              <strong>Databus at LinkedIn, 2012.</strong> LinkedIn kept member data in a database, and kept copies of
              it in a people search index and a social graph index. Those copies are derived data, as in the batch
              processing lesson. One way to update them is <strong>dual writes</strong>. The app writes a change to the
              database and then writes the same change to each copy. If two users change the same record at the same
              time, a copy can apply the two writes in the opposite order from the database, and no error appears
              anywhere. LinkedIn chose <strong>change data capture</strong> instead. Its Databus reads the database's
              own log of changes and sends them, in order, to every copy. Each copy becomes a follower of the database,
              as in the replication lesson. The Databus paper reports delays of a few milliseconds and thousands of events
              per second on each server. Debezium does the same for MySQL by reading its change log, the binlog.
            </>
          }
          ja={
            <>
              <strong>LinkedInのDatabus（2012年）。</strong>
              LinkedInは、会員のデータをデータベースに置き、そのコピーを人物検索のインデックスと、つながりのグラフのインデックスに持っていました。これらのコピーは、「バッチ処理」のレッスンでいう派生データです。コピーを更新する方法の1つが
              <strong>二重書き込み（デュアルライト）</strong>
              です。アプリは変更をデータベースに書き、そのあと同じ変更をそれぞれのコピーに書きます。2人のユーザーが同じレコードを同時に変えると、コピーが2つの書き込みをデータベースとは逆の順番で反映してしまうことがあり、しかもどこにもエラーが出ません。LinkedInはかわりに
              <strong>変更データキャプチャ</strong>
              （CDC）を選びました。Databusは、データベース自身の変更のログを読み、変更を順番どおりにすべてのコピーへ送ります。すると、それぞれのコピーは、「レプリケーション」のレッスンでいうデータベースのフォロワーになります。Databusの論文によると、遅れは数ミリ秒で、サーバー1台あたり毎秒数千件のイベントを扱えます。Debeziumは、MySQLの変更のログであるbinlogを読んで、同じことをします。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A related design, <strong>event sourcing</strong>, goes one step further. The app itself writes events
              such as "seat 12A reserved" to a log that nobody edits. It builds the current state, such as which seats
              are free, by replaying those events, reading them again from the first one. A bookkeeper adds up a ledger
              the same way.
            </>
          }
          ja={
            <>
              これに近い設計に、
              <strong>イベントソーシング</strong>
              があります。こちらはさらに一歩進んで、アプリ自身が「座席12Aが予約された」のようなイベントを、だれも書き換えないログに書きます。どの席が空いているかのような今の状態は、帳簿の数字を足し上げるのと同じように、そのイベントを最初から順にたどって作ります。
            </>
          }
        />
      </p>
      <RealPhotos ids={["streams-ledger"]} />
      <p>
        <T
          en={
            <>
              <strong>Exactly-once in Kafka 0.11, June 2017.</strong> The 2011 paper promised only at-least-once
              delivery. After a crash, a consumer could see some messages twice, and each app had to remove duplicates
              itself. Producers had the same problem. If a broker stored a message but its reply was lost, the producer
              sent the message again and the log held two copies. Kafka 0.11 made the producer idempotent. Each batch
              of messages carries a sequence number, and the broker drops a batch it has already stored. Transactions
              let a stream job commit its output and its consumer offsets together, all or nothing. For 1 KB messages
              and transactions of 100 ms, Confluent, the company that Kafka's creators founded, measured a 3% drop in
              producer throughput.
            </>
          }
          ja={
            <>
              <strong>Kafka 0.11のexactly-once（2017年6月）。</strong>
              2011年の論文が約束していたのは、「少なくとも1回は届く」ことだけでした。コンシューマが落ちると、いくつかのメッセージが2回届くことがあり、重複を取りのぞくのはそれぞれのアプリの仕事でした。プロデューサにも同じ問題がありました。ブローカーがメッセージを保存したのに返事が消えると、プロデューサは同じメッセージをもう一度送り、ログに2つ残ります。Kafka
              0.11は、プロデューサを冪等にしました。メッセージのまとまりにはそれぞれ通し番号がつき、ブローカーはすでに保存したまとまりを捨てます。さらにトランザクションを使うと、ストリーム処理のジョブは、出力とコンシューマのオフセットをまとめて、全部か何もなしかでコミットできます。1 KBのメッセージで、トランザクションが100 msの場合、Kafkaを作った人たちが起こした会社Confluentの測定では、プロデューサのスループットの低下は3%でした。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
