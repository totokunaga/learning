import type { Interview } from "../../types";

export const interview: Interview = [
  {
    question: {
      en: "A Kafka topic receives 50,000 events a second at peak, 1 KB each. One instance of your consumer handles 4,000 events a second. How many partitions and consumers do you plan, how much disk does the topic need, and what happens after a 2-hour consumer outage?",
      ja: "あるKafkaのトピックには、ピーク時に1件1 KBのイベントが毎秒50,000件届きます。コンシューマ1台は毎秒4,000件を処理できます。パーティションとコンシューマをいくつにしますか？トピックにはどれだけのディスクが要りますか？コンシューマが2時間止まったら何が起きますか？",
    },
    points: [
      {
        en: "50,000 ÷ 4,000 = 12.5, so the group needs at least 13 consumers. Each partition goes to only one member of a group, so the topic needs at least 13 partitions, and more is safer.",
        ja: "50,000÷4,000=12.5なので、グループには少なくとも13台のコンシューマが要ります。1つのパーティションはグループの1台にしか割り当てられないので、パーティションも少なくとも13個必要で、もっと多いほうが安心です。",
      },
      {
        en: "Choose the partition count for growth on day one. Kafka's docs warn that adding partitions later changes which partition hash(key) % number_of_partitions picks, while existing data stays where it is. Events for one key can then sit in two partitions, out of order.",
        ja: "パーティションの数は、最初から伸びしろを見込んで決めます。Kafkaのドキュメントには、あとでパーティションを足すと hash(key) % number_of_partitions が選ぶパーティションが変わり、すでにあるデータは動かないと書かれています。すると1つのキーのイベントが2つのパーティションに分かれ、順序が崩れることがあります。",
      },
      {
        en: "The topic takes 50,000 × 1 KB = 50 MB/s. If the peak lasted all day, that is about 4.3 TB a day, about 30 TB for Kafka's default retention of 7 days, and about 90 TB with 3 replicas. Retention must be longer than the longest outage you plan to recover from, or the broker deletes messages nobody has read.",
        ja: "トピックには50,000×1 KB=50 MB/sが流れこみます。ピークが1日中続くと、1日に約4.3 TB、Kafkaの既定の保持期間7日で約30 TB、レプリカ3つで約90 TBです。保持期間は、回復したい最長の停止時間より長くします。そうしないと、まだだれも読んでいないメッセージをブローカーが消します。",
      },
      {
        en: "A 2-hour outage leaves a lag of 50,000 × 7,200 = 360 million events. Catch-up time is lag ÷ (consume rate − produce rate). With 13 consumers the surplus is 52,000 − 50,000 = 2,000 a second, so catching up takes 180,000 s, about 50 hours. With 24 consumers it takes 360 million ÷ 46,000, about 2.2 hours. Size the group for catching up, not only for the peak.",
        ja: "2時間止まると、コンシューマラグは50,000×7,200=3億6,000万件になります。追いつくまでの時間は、ラグ÷（処理の速さ−書き込みの速さ）です。13台なら余力は52,000−50,000=毎秒2,000件で、追いつくのに180,000秒、約50時間かかります。24台なら3億6,000万÷46,000で、約2.2時間です。グループの大きさは、ピークだけでなく、追いつくことも考えて決めます。",
      },
      {
        en: "Alert on lag, in messages and in seconds, long before it nears the retention limit. Expect duplicates after the outage. Consumers restart from the last committed offset and read some messages again, so processing must be idempotent.",
        ja: "ラグにアラートを置きます。件数と秒数の両方で測り、保持期間の限界に近づくずっと前に知らせます。停止のあとは重複も起きます。コンシューマは最後にコミットしたオフセットから再開し、いくつかのメッセージをもう一度読むので、処理は冪等にしておきます。",
      },
    ],
  },
  {
    question: {
      en: "Advertisers pay per click, and you bill them from counts of clicks per ad per minute. 200,000 clicks arrive each second. Most arrive within seconds, but phones that were offline send theirs hours late. Design the counting job.",
      ja: "広告主はクリックごとに料金を払い、請求は広告ごと1分ごとのクリック数から計算します。クリックは毎秒200,000件届きます。ほとんどは数秒以内に届きますが、オフラインだったスマートフォンは何時間も遅れて送ってきます。数えるジョブを設計してください。",
    },
    points: [
      {
        en: "Count by event time. A click belongs to the minute it happened. Counting by processing time would put an offline phone's whole hour of clicks into the minute they arrived.",
        ja: "イベント時刻で数えます。クリックは、それが起きた1分間に属します。処理時刻で数えると、オフラインだったスマートフォンの1時間分のクリックが、届いた1分間に入ってしまいます。",
      },
      {
        en: "Do not trust the phone's clock alone. In chapter 11 Kleppmann suggests logging three times: when the event happened by the device clock, when the device sent it by the device clock, and when the server received it by the server clock. The third minus the second estimates how far off the device clock is, and you correct the event time by that amount.",
        ja: "スマートフォンの時計だけを信じてはいけません。クレップマンは第11章で、3つの時刻を記録する方法を挙げています。端末の時計でイベントが起きた時刻、端末の時計で送った時刻、サーバーの時計で受け取った時刻です。3つ目から2つ目を引くと端末の時計のずれを見積もれるので、その分だけイベント時刻を直します。",
      },
      {
        en: "Use 1-minute tumbling windows and a watermark, the job's estimate that no earlier events are still coming. Choose how long to wait from the measured arrival delay, processing time minus event time. Waiting 5 minutes keeps about 6 windows open per ad. A longer wait gives later counts but fewer corrections.",
        ja: "1分ごとの重ならないウィンドウ（タンブリングウィンドウ）とウォーターマークを使います。ウォーターマークは、これより前のイベントはもう来ないだろうというジョブの見積もりです。どれだけ待つかは、測った到着の遅れ、つまり処理時刻−イベント時刻から決めます。5分待つなら、広告ごとに約6個のウィンドウを開いておくことになります。長く待つほど数が出るのは遅くなりますが、訂正は減ります。",
      },
      {
        en: "Billing cannot drop late clicks. Publish each count when the watermark passes, then publish a corrected count when a late click arrives. Key the output by ad and minute, so a newer value replaces the older one. Track how many clicks arrive after their window closed.",
        ja: "請求のためには、遅れたクリックを捨てられません。ウォーターマークが過ぎたら数を出し、遅れたクリックが来たら訂正した数を出します。出力は広告と分の組をキーにして、新しい値が古い値を置きかえるようにします。ウィンドウが閉じたあとに届いたクリックの数も測っておきます。",
      },
      {
        en: "Remove duplicates by click ID, because the app retries its sends and the job rereads messages after a crash. Keep seen IDs for as long as a retry can arrive. Compute the final bill with a daily batch job over the full log. The stream gives advertisers fast numbers, and the batch job gives the final ones.",
        ja: "クリックIDで重複を除きます。アプリは送信をやり直しますし、ジョブもクラッシュのあとでメッセージを読み直すからです。見たIDは、やり直しが届きうるあいだ残しておきます。最終的な請求は、ログ全体に対して毎日動かすバッチジョブで計算します。ストリームは広告主に速い数を見せ、バッチジョブは確定した数を出します。",
      },
    ],
  },
  {
    question: {
      en: "A stream job reads payment events from Kafka, adds each amount to a per-merchant total in its own database, and emails the customer a receipt. After a crash and restart, some totals are too high and some customers got two receipts. Explain why, and fix it.",
      ja: "あるストリーム処理のジョブは、Kafkaから支払いのイベントを読み、金額を自分のデータベースにある加盟店ごとの合計に足し、客に領収書をメールで送ります。クラッシュして再起動したあと、合計が多すぎる加盟店があり、領収書を2通受け取った客もいました。なぜか説明し、直してください。",
    },
    points: [
      {
        en: "The consumer commits its offset every few seconds. After the crash it starts again from the last committed offset, so it processes the messages after that commit a second time. Adding to a total is not idempotent, and neither is sending an email.",
        ja: "コンシューマは数秒ごとにオフセットをコミットします。クラッシュのあとは最後にコミットしたオフセットから再開するので、そのコミットよりあとのメッセージをもう一度処理します。合計に足すことは冪等ではなく、メールを送ることも冪等ではありません。",
      },
      {
        en: "Fix the totals by storing, in the same database transaction as each update, the offset of the last message applied from each partition. On restart, read those offsets from the database and skip any message at or below them. The database, not Kafka, now records how far the job has got.",
        ja: "合計は、更新と同じデータベースのトランザクションで、パーティションごとに最後に足したメッセージのオフセットも保存すれば直せます。再起動したら、そのオフセットをデータベースから読み、それ以下のメッセージは飛ばします。こうすると、どこまで処理したかの記録はKafkaではなくデータベースが持ちます。",
      },
      {
        en: "If the output went back into Kafka, transactions from Kafka 0.11 would commit the output and the consumer offsets together, and downstream consumers would set isolation.level to read_committed. Confluent measured about a 3% drop in producer throughput for 1 KB messages and transactions of 100 ms. These transactions do not reach a database or an email server outside Kafka.",
        ja: "出力をKafkaに書き戻すのなら、Kafka 0.11からのトランザクションで、出力とコンシューマのオフセットを一緒にコミットできます。下流のコンシューマは isolation.level を read_committed にします。Confluentは、1 KBのメッセージと100ミリ秒のトランザクションで、プロデューサのスループットが約3%下がると測っています。ただし、このトランザクションはKafkaの外にあるデータベースやメールサーバーには及びません。",
      },
      {
        en: "An email cannot be taken back, so choose which failure you accept. Record \"receipt sent for payment X\" before sending, and a crash can lose a receipt. Record it after sending, and a crash can send two. If the email service accepts an idempotency key, pass the payment ID as the key so the service drops the duplicate.",
        ja: "メールは取り消せないので、どちらの失敗を受け入れるかを選びます。送る前に「支払いXの領収書を送った」と記録すると、クラッシュで領収書が1通も届かないことがあります。送ったあとに記録すると、2通届くことがあります。メールのサービスが冪等キーを受けつけるなら、支払いIDをキーとして渡し、重複はサービスに捨ててもらいます。",
      },
      {
        en: "Fix the producer side too. A producer that retries after a lost reply can write the same payment into the log twice. Kafka 0.11 added the idempotent producer, which numbers each batch so the broker drops a batch it already stored. Key the events by merchant, so one merchant's payments stay in one partition, in order.",
        ja: "プロデューサ側も直します。返事が失われたあとにやり直すプロデューサは、同じ支払いをログに2回書くことがあります。Kafka 0.11で入った冪等なプロデューサは、バッチごとに番号をつけるので、ブローカーはすでに保存したバッチを捨てます。イベントのキーを加盟店にすれば、1つの加盟店の支払いは1つのパーティションに順に並びます。",
      },
    ],
  },
  {
    question: {
      en: "Each of 100,000 click events a second must be tagged with the user's current country and plan before it reaches the analytics store. The user table has 200 million rows of about 200 bytes each and lives in the main database. How do you join them?",
      ja: "毎秒100,000件のクリックのイベントそれぞれに、分析用のストアに届く前に、利用者の今の国と料金プランをつけなければなりません。利用者の表は1行約200バイトで2億行あり、メインのデータベースにあります。どう結合しますか？",
    },
    points: [
      {
        en: "A remote query per event means 100,000 queries a second on the main database, plus a network round trip for every event. The job then runs only as fast as the database answers, and it stops when the database is down.",
        ja: "イベントごとに遠くのデータベースへ問い合わせると、メインのデータベースに毎秒100,000回の問い合わせがかかり、イベントのたびにネットワークの往復も入ります。ジョブの速さはデータベースの応答の速さで決まり、データベースが止まればジョブも止まります。",
      },
      {
        en: "Keep a local copy instead, and join the stream with the table. Change data capture, such as Debezium, turns the user table into a topic of changes, and the job applies them to a table in its own local store. 200 million × 200 bytes is 40 GB, so partition both topics by user ID. With 32 partitions, each one holds about 1.25 GB of users.",
        ja: "代わりに手元にコピーを持ち、ストリームと表を結合します。Debeziumのような変更データキャプチャで利用者の表を変更のトピックにし、ジョブはその変更を、自分の手元のストアにある表に当てていきます。2億×200バイトは40 GBなので、どちらのトピックも利用者IDでパーティションに分けます。32個に分ければ、1つのパーティションが持つ利用者は約1.25 GBです。",
      },
      {
        en: "Both topics need the same number of partitions and the same key hashing, so a user's clicks and that user's row reach the same instance. Kafka Streams checks the partition counts at runtime and throws an error if they differ, but it cannot check the hashing. A small table, such as the list of plans, can be a GlobalKTable that every instance holds in full.",
        ja: "利用者のクリックとその利用者の行が同じインスタンスに届くように、2つのトピックのパーティションの数とキーのハッシュのしかたをそろえます。Kafka Streamsは実行時にパーティションの数を確かめ、ちがえばエラーにしますが、ハッシュのしかたまでは確かめられません。料金プランの一覧のような小さい表なら、すべてのインスタンスがまるごと持つGlobalKTableにできます。",
      },
      {
        en: "Use log compaction on the changes topic. Kafka then keeps at least the latest row for each user ID, so a new or rebuilt instance loads its table without replaying years of history. Loading 1.25 GB still takes time, so keep standby copies if failover must be fast.",
        ja: "変更のトピックではログのコンパクションを使います。するとKafkaは利用者IDごとに少なくとも最新の行を残すので、新しいインスタンスや作り直すインスタンスは、何年分もの履歴を再生しなくても表を読み込めます。それでも1.25 GBを読み込むには時間がかかるので、フェイルオーバーを速くしたいなら予備のコピーを持っておきます。",
      },
      {
        en: "The join uses the profile at processing time, not at event time. If you replay last month's clicks, they get today's country and plan. If the analytics need the value at the time of the click, keep each row's versions with their start times and join on the event time (DDIA chapter 11, on the time dependence of joins).",
        ja: "この結合が使うのは、イベント時刻ではなく処理時刻のプロフィールです。先月のクリックを再生すると、今日の国とプランがつきます。分析にクリックの時点の値が必要なら、行ごとに版と開始時刻を残し、イベント時刻で結合します（DDIA第11章の、結合の時間依存性）。",
      },
    ],
  },
];
