import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const sizing: Diagram = {
  kind: "flow",
  caption: {
    en: "Each partition goes to only one consumer in the group, so the partition count caps how many consumers can work. 13 consumers cover the peak, but catching up after a 2-hour outage in about 2.2 hours takes 24.",
    ja: "1つのパーティションはグループ内の1台のコンシューマにしか割り当てられないので、パーティション数が、同時に働けるコンシューマ数の上限になります。ピークをさばくには13台で足りますが、2時間の停止から約2.2時間で追いつくには24台が必要です。",
  },
  nodes: [
    { id: "prod", at: [0, 0], kind: "client", label: { en: "Producers", ja: "プロデューサ" }, detail: { en: "50 MB/s at peak", ja: "ピーク時50 MB/s" } },
    { id: "p1", at: [1, 0], kind: "queue", label: { en: "Partition 1", ja: "パーティション1" }, detail: { en: "kept 7 days", ja: "7日間保持" } },
    { id: "pn", at: [1, 1], kind: "queue", label: { en: "Partition N", ja: "パーティションN" }, detail: { en: "N ≥ 13, more is safer", ja: "N ≥ 13、多いほど安心" } },
    { id: "c1", at: [2, 0], kind: "service", label: { en: "Consumer 1", ja: "コンシューマ1" }, detail: { en: "4,000 events/s", ja: "毎秒4,000件" } },
    { id: "cn", at: [2, 1], kind: "service", label: { en: "Consumer N", ja: "コンシューマN" }, detail: { en: "4,000 events/s", ja: "毎秒4,000件" } },
  ],
  edges: [
    { from: "prod", to: "p1", label: { en: "by key hash", ja: "キーのハッシュで" } },
    { from: "prod", to: "pn" },
    { from: "p1", to: "c1" },
    { from: "pn", to: "cn" },
  ],
};

const clicks: Diagram = {
  kind: "flow",
  caption: {
    en: "The stream job counts each minute by event time and publishes a corrected count when a late click arrives. But a daily batch job over the full log computes the final bill.",
    ja: "ストリーム処理のジョブはイベント時刻で1分ごとに数え、遅れたクリックが届けば訂正した数を出します。ただし、確定した請求額は、ログ全体を対象に毎日動かすバッチジョブが計算します。",
  },
  nodes: [
    { id: "phones", at: [0, 0], kind: "client", label: { en: "Phones", ja: "スマートフォン" }, detail: { en: "may send hours late", ja: "何時間も遅れうる" } },
    { id: "log", at: [1, 0], kind: "queue", label: { en: "Click log", ja: "クリックのログ" }, detail: { en: "3 timestamps each", ja: "1件に3つの時刻" } },
    { id: "stream", at: [2, 0], kind: "service", label: { en: "Stream job", ja: "ストリーム処理" }, detail: { en: "event-time windows", ja: "イベント時刻の ウィンドウ" } },
    { id: "live", at: [3, 0], kind: "store", label: { en: "Live counts", ja: "速報値" }, detail: { en: "by ad and minute, corrected when late", ja: "広告と分ごとに数え、遅れたら訂正" } },
    { id: "batch", at: [2, 1], kind: "service", label: { en: "Daily batch job", ja: "日次のバッチジョブ" }, detail: { en: "reads the full log", ja: "ログ全体を読む" } },
    { id: "bill", at: [3, 1], kind: "store", label: { en: "Final bill", ja: "確定した請求" } },
  ],
  edges: [
    { from: "phones", to: "log", label: { en: "clicks", ja: "クリック" } },
    { from: "log", to: "stream" },
    { from: "stream", to: "live" },
    { from: "log", to: "batch" },
    { from: "batch", to: "bill" },
  ],
};

const replay: Diagram = {
  kind: "sequence",
  caption: {
    en: "The job crashes after it updates the total and sends the receipt, but before it commits the offset. After the restart it reads payment X again, so it adds the amount twice and sends a second receipt.",
    ja: "ジョブは合計を更新して領収書を送ったものの、オフセットをコミットする前にクラッシュします。そのため再起動後に支払いXをもう一度読み、金額を二重に足して、2通目の領収書も送ってしまいます。",
  },
  actors: [
    { en: "Kafka topic", ja: "Kafkaの トピック" },
    { en: "Stream job", ja: "ジョブ" },
    { en: "Database", ja: "データ ベース" },
    { en: "Email service", ja: "メール サービス" },
  ],
  steps: [
    { kind: "msg", from: 0, to: 1, label: { en: "payment X", ja: "支払いX" } },
    { kind: "msg", from: 1, to: 2, label: { en: "add to total", ja: "合計に足す" } },
    { kind: "msg", from: 1, to: 3, label: { en: "send receipt", ja: "領収書を送る" } },
    { kind: "note", on: 1, tone: "bad", label: { en: "crash before the commit", ja: "コミット前にクラッシュ" } },
    { kind: "msg", from: 0, to: 1, label: { en: "payment X again", ja: "支払いXをもう一度" } },
    { kind: "msg", from: 1, to: 2, label: { en: "add it again", ja: "もう一度足す" } },
    { kind: "note", on: 2, tone: "bad", label: { en: "total too high", ja: "合計が多すぎる" } },
    { kind: "msg", from: 1, to: 3, label: { en: "send again", ja: "もう一度送る" } },
    { kind: "note", on: 3, tone: "bad", label: { en: "second receipt", ja: "2通目の領収書" } },
  ],
};

const enrich: Diagram = {
  kind: "flow",
  caption: {
    en: "Change data capture keeps a local copy of the user table in the join job. Both topics are partitioned the same way by user ID, so a user's clicks and row reach the same instance.",
    ja: "変更データキャプチャによって、結合ジョブは利用者テーブルのコピーをローカルに持ちます。2つのトピックは利用者IDで同じようにパーティションに分けるので、ある利用者のクリックとその人の行は同じインスタンスに届きます。",
  },
  nodes: [
    { id: "db", at: [0, 0], kind: "store", label: { en: "Main database", ja: "メインの データベース" }, detail: { en: "user table", ja: "利用者テーブル" } },
    { id: "changes", at: [2, 0], kind: "queue", label: { en: "Changes topic", ja: "変更のトピック" }, detail: { en: "compacted", ja: "コンパクション対象" } },
    { id: "clicks", at: [1, 2], kind: "queue", label: { en: "Clicks topic", ja: "クリックのトピック" } },
    { id: "job", at: [3, 1], kind: "service", label: { en: "Join job", ja: "結合ジョブ" }, detail: { en: "local user copy", ja: "利用者テーブルをローカルに" } },
    { id: "out", at: [3, 2], kind: "store", label: { en: "Analytics store", ja: "分析用のストア" } },
  ],
  edges: [
    { from: "db", to: "changes", label: { en: "change data capture", ja: "変更 データ キャプチャ" } },
    { from: "changes", to: "job", label: { en: "by user ID", ja: "利用者IDで" } },
    { from: "clicks", to: "job", label: { en: "by user ID", ja: "利用者IDで" } },
    { from: "job", to: "out" },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "A Kafka topic receives 50,000 events a second at peak, 1 KB each. One instance of your consumer handles 4,000 events a second. How many partitions and consumers do you plan, how much disk does the topic need, and what happens after a 2-hour consumer outage?",
      ja: "あるKafkaのトピックには、ピーク時に1件1 KBのイベントが毎秒50,000件届きます。コンシューマは1台で毎秒4,000件を処理します。パーティションとコンシューマはいくつ用意しますか？トピックにはどれだけのディスクが必要ですか？また、コンシューマが2時間停止したら何が起きますか？",
    },
    diagram: sizing,
    points: [
      {
        en: "Divide the peak rate by what one consumer handles and round up, so the group needs at least 13 consumers. \\[\\left\\lceil \\frac{50{,}000}{4{,}000} \\right\\rceil = \\lceil 12.5 \\rceil = 13\\] Each partition goes to only one member of a group, so the topic needs at least 13 partitions, and more is safer.",
        ja: "ピーク時の件数を1台が処理できる件数で割って切り上げると、グループには少なくとも13台のコンシューマが必要だとわかります。\\[\\left\\lceil \\frac{50{,}000}{4{,}000} \\right\\rceil = \\lceil 12.5 \\rceil = 13\\]1つのパーティションはグループ内の1台にしか割り当てられないので、パーティションも少なくとも13個必要です。余裕を見て、それより多くしておくと安心です。",
      },
      {
        en: "Choose the partition count with growth in mind from day one. Kafka's docs warn that adding partitions later changes which partition hash(key) % number_of_partitions picks, but existing data stays where it is. So events for one key can end up in two partitions, out of order.",
        ja: "パーティション数は、将来の伸びを見込んで最初に決めておきます。Kafkaのドキュメントによると、あとからパーティションを増やすと hash(key) % number_of_partitions が選ぶパーティションは変わりますが、既存のデータは元の場所に残ります。そのため、1つのキーのイベントが2つのパーティションに分かれ、順序が崩れることがあります。",
      },
      {
        en: "The topic takes in 50 MB/s. If the peak lasted all day, that is about 4.3 TB a day, about 30 TB for Kafka's default retention of 7 days, and about 90 TB with 3 replicas. \\[\\begin{aligned} 50{,}000 \\text{ /s} \\times 1 \\text{ KB} &= 50 \\text{ MB/s} \\\\ 50 \\text{ MB/s} \\times 86{,}400 \\text{ s} &\\approx 4.3 \\text{ TB} \\\\ 4.3 \\text{ TB} \\times 7 &\\approx 30 \\text{ TB} \\\\ 30 \\text{ TB} \\times 3 &= 90 \\text{ TB} \\end{aligned}\\] Retention must be longer than the longest outage you plan to recover from, or the broker deletes messages nobody has read.",
        ja: "トピックには毎秒50 MBが流れ込みます。ピークが1日中続くとすると、1日で約4.3 TB、Kafkaの既定の保持期間である7日分で約30 TB、レプリカ3つでは約90 TBになります。\\[\\begin{aligned} 50{,}000 \\text{ /秒} \\times 1 \\text{ KB} &= 50 \\text{ MB/秒} \\\\ 50 \\text{ MB/秒} \\times 86{,}400 \\text{ 秒} &\\approx 4.3 \\text{ TB} \\\\ 4.3 \\text{ TB} \\times 7 &\\approx 30 \\text{ TB} \\\\ 30 \\text{ TB} \\times 3 &= 90 \\text{ TB} \\end{aligned}\\]保持期間は、復旧を想定する最長の停止時間より長くします。そうしないと、まだだれも読んでいないメッセージをブローカーが削除してしまいます。",
      },
      {
        en: "If the peak rate holds through a 2-hour outage, the lag grows to 360 million events. \\[50{,}000 \\text{ /s} \\times 7{,}200 \\text{ s} = 3.6 \\times 10^{8}\\] The time to catch up is then the lag divided by how much faster the group reads than producers write. \\[\\text{time} = \\frac{\\text{lag}}{\\text{consume rate} - \\text{produce rate}}\\]",
        ja: "ピーク時の速さのまま2時間止まると、コンシューマラグは3億6,000万件にふくらみます。\\[50{,}000 \\text{ /秒} \\times 7{,}200 \\text{ 秒} = 3.6 \\times 10^{8}\\]追いつくまでの時間は、このラグを、処理の速さが書き込みの速さを上回る分で割った値です。\\[\\text{時間} = \\frac{\\text{ラグ}}{\\text{処理の速さ} - \\text{書き込みの速さ}}\\]",
      },
      {
        en: "With 13 consumers the group reads 52,000 events a second, only 2,000 more than producers write, so catching up takes about 50 hours. With 24 consumers it takes about 2.2 hours instead. The lag is counted as 2 hours of writes at 50,000 a second, so the answers come out in hours. \\[\\begin{gathered} \\frac{50{,}000 \\times 2 \\text{ h}}{13 \\times 4{,}000 - 50{,}000} = 50 \\text{ h} \\\\[8pt] \\frac{50{,}000 \\times 2 \\text{ h}}{24 \\times 4{,}000 - 50{,}000} \\approx 2.2 \\text{ h} \\end{gathered}\\] Size the group for catching up, not only for the peak.",
        ja: "13台なら処理は毎秒52,000件で、書き込みを2,000件しか上回らないので、追いつくまでに約50時間かかります。一方、24台なら約2.2時間で済みます。ラグを「毎秒50,000件の書き込みの2時間分」として計算するので、答えは時間の単位で出ます。\\[\\begin{gathered} \\frac{50{,}000 \\times 2 \\text{ 時間}}{13 \\times 4{,}000 - 50{,}000} = 50 \\text{ 時間} \\\\[8pt] \\frac{50{,}000 \\times 2 \\text{ 時間}}{24 \\times 4{,}000 - 50{,}000} \\approx 2.2 \\text{ 時間} \\end{gathered}\\]グループの台数は、ピークだけでなく、追いつくまでの時間も考えて決めます。",
      },
      {
        en: "Alert on lag, measured in messages and in seconds, long before it nears the retention limit. Also expect duplicates after the outage. Consumers restart from the last committed offset and read some messages again, so processing must be idempotent.",
        ja: "ラグは件数と秒数の両方で測り、保持期間の限界に近づくずっと前にアラートを出します。また、停止のあとは重複も起きると考えておきます。コンシューマは最後にコミットしたオフセットから再開し、一部のメッセージを読み直すので、処理は冪等にしておく必要があります。",
      },
    ],
  },
  {
    question: {
      en: "Advertisers pay per click, and you bill them from counts of clicks per ad per minute. 200,000 clicks arrive each second. Most arrive within seconds, but phones that were offline send theirs hours late. Design the counting job.",
      ja: "広告主はクリック数に応じて料金を払い、請求額は広告ごと、1分ごとのクリック数から計算します。クリックは毎秒200,000件あり、ほとんどは数秒以内に届きます。しかし、オフラインだったスマートフォンは何時間も遅れて送ってきます。このクリックを数えるジョブを設計してください。",
    },
    diagram: clicks,
    points: [
      {
        en: "A click belongs to the minute it happened, so count by event time. Counting by processing time would put an offline phone's whole hour of clicks into the minute they arrived.",
        ja: "クリックは発生した1分間に属するので、イベント時刻で数えます。処理時刻で数えると、オフラインだったスマートフォンの1時間分のクリックが、まとめて届いた1分間に入ってしまいます。",
      },
      {
        en: "Do not trust the phone's clock alone. Instead, in chapter 11 Kleppmann suggests logging three times: when the event happened by the device clock, when the device sent it by the device clock, and when the server received it by the server clock. Call them \\(t_1\\), \\(t_2\\) and \\(t_3\\). The third minus the second estimates how far off the device clock is, so add that offset to the first. \\[\\text{event time} \\approx t_1 + (t_3 - t_2)\\]",
        ja: "スマートフォンの時計だけを信用してはいけません。そこでクレップマンは第11章で、3つの時刻を記録する方法を挙げています。端末の時計で見たイベントの発生時刻と送信時刻、そしてサーバーの時計で見た受信時刻です。これらを順に \\(t_1\\)、\\(t_2\\)、\\(t_3\\) とします。3つ目から2つ目を引けば端末の時計のずれを見積もれるので、そのずれを1つ目に足します。\\[\\text{イベント時刻} \\approx t_1 + (t_3 - t_2)\\]",
      },
      {
        en: "Use 1-minute tumbling windows and a watermark, the job's estimate that no earlier events are still coming. Base how long to wait on the arrival delay you measure for each click. \\[\\text{delay} = t_{\\text{processing}} - t_{\\text{event}}\\] Waiting 5 minutes keeps about 6 windows open per ad, one for each minute still being waited on plus the current one. \\[\\frac{5 \\text{ min}}{1 \\text{ min}} + 1 = 6\\] A longer wait gives later counts but fewer corrections.",
        ja: "1分ごとの重ならないウィンドウ（タンブリングウィンドウ）とウォーターマークを使います。ウォーターマークとは、これより前のイベントはもう来ないだろうというジョブの見積もりです。待つ時間は、クリックごとに測った到着の遅れをもとに決めます。\\[\\text{遅れ} = t_{\\text{処理}} - t_{\\text{イベント}}\\]5分待つなら、待っている5分それぞれのウィンドウと現在の1分のウィンドウで、広告ごとに約6個を開いておくことになります。\\[\\frac{5 \\text{ 分}}{1 \\text{ 分}} + 1 = 6\\]長く待つほど数が出るのは遅くなりますが、そのぶん訂正は減ります。",
      },
      {
        en: "Billing cannot drop late clicks. So publish each count when the watermark passes, and publish a corrected count when a late click arrives. Key the output by ad and minute, which lets a newer value replace the older one. Also track how many clicks arrive after their window has closed.",
        ja: "請求に使う以上、遅れたクリックは捨てられません。そこで、ウォーターマークが過ぎた時点で数を出し、遅れたクリックが届いたら訂正した数を出します。出力は広告と分の組をキーにして、新しい値が古い値を上書きするようにします。また、ウィンドウが閉じたあとに届いたクリックの数も計測しておきます。",
      },
      {
        en: "Remove duplicates by click ID, because the app retries its sends and the job rereads messages after a crash. Keep seen IDs for as long as a retry can arrive. Compute the final bill with a daily batch job over the full log. That way the stream gives advertisers fast numbers, and the batch job gives the final ones.",
        ja: "アプリは送信を再試行し、ジョブもクラッシュ後にメッセージを読み直すので、クリックIDで重複を除きます。処理済みのIDは、再試行が届く可能性のある期間は残しておきます。最終的な請求額は、ログ全体を対象に毎日動かすバッチジョブで計算します。こうすれば、ストリームは広告主に速報値を、バッチジョブは確定値を届けられます。",
      },
    ],
  },
  {
    question: {
      en: "A stream job reads payment events from Kafka, adds each amount to a per-merchant total in its own database, and emails the customer a receipt. After a crash and restart, some totals are too high and some customers got two receipts. Explain why, and fix it.",
      ja: "あるストリーム処理のジョブは、Kafkaから支払いイベントを読み、その金額を自分のデータベースにある加盟店ごとの合計に足して、顧客に領収書をメールで送ります。ところが、クラッシュから再起動したあと、合計が多すぎる加盟店が出て、領収書を2通受け取った顧客もいました。原因を説明し、修正してください。",
    },
    diagram: replay,
    points: [
      {
        en: "The consumer commits its offset every few seconds. After the crash it starts again from the last committed offset, so it processes the messages after that commit a second time. Adding to a total is not idempotent, and neither is sending an email.",
        ja: "コンシューマがオフセットをコミットするのは数秒ごとです。クラッシュ後は最後にコミットしたオフセットから再開するので、そのコミット以降のメッセージをもう一度処理することになります。合計への加算もメールの送信も、冪等な操作ではありません。",
      },
      {
        en: "To fix the totals, store the offset of the last message applied from each partition, in the same database transaction as each update. Then on restart, read those offsets from the database and skip any message at or below them. The database, not Kafka, now records how far the job has got.",
        ja: "合計を直すには、更新と同じデータベースのトランザクションで、パーティションごとに最後に反映したメッセージのオフセットも保存します。そして再起動時にはそのオフセットをデータベースから読み、それ以下のメッセージを読み飛ばします。つまり、どこまで処理したかを記録するのは、Kafkaではなくデータベースになります。",
      },
      {
        en: "If the output went back into Kafka, the transactions added in Kafka 0.11 would commit the output and the consumer offsets together, and downstream consumers would set isolation.level to read_committed. Confluent measured about a 3% drop in producer throughput for 1 KB messages and transactions of 100 ms. But these transactions do not reach a database or an email server outside Kafka.",
        ja: "出力をKafkaに書き戻すのであれば、Kafka 0.11で入ったトランザクションを使い、出力とコンシューマのオフセットをまとめてコミットできます。その場合、下流のコンシューマは isolation.level を read_committed にします。Confluentの計測では、1 KBのメッセージと100ミリ秒のトランザクションで、プロデューサのスループットは約3%下がりました。ただし、このトランザクションはKafkaの外にあるデータベースやメールサーバーには及びません。",
      },
      {
        en: "An email cannot be taken back, so choose which failure you accept. Record \"receipt sent for payment X\" before sending, and a crash can lose a receipt. Record it after sending, and a crash can send two. But if the email service accepts an idempotency key, pass the payment ID as the key so the service drops the duplicate.",
        ja: "メールは取り消せないので、どちらの失敗なら許せるかを選びます。送信前に「支払いXの領収書を送った」と記録すると、クラッシュしたときに領収書が1通も届かないことがあります。逆に送信後に記録すると、2通届くことがあります。ただし、メールサービスが冪等キーに対応していれば、支払いIDをキーとして渡し、重複はサービス側で捨ててもらえます。",
      },
      {
        en: "Fix the producer side too. A producer that retries after a lost reply can write the same payment into the log twice. Kafka 0.11 added the idempotent producer, which numbers each batch so the broker drops a batch it already stored. Also key the events by merchant, so one merchant's payments stay in one partition, in order.",
        ja: "プロデューサ側も直します。応答が失われたあとに再試行するプロデューサは、同じ支払いをログに2回書くことがあります。Kafka 0.11で入った冪等なプロデューサはバッチごとに番号をつけるので、ブローカーはすでに保存したバッチを捨てられます。また、イベントのキーを加盟店にすれば、1つの加盟店の支払いは1つのパーティションに順番どおり並びます。",
      },
    ],
  },
  {
    question: {
      en: "Every second, 100,000 click events arrive, and each one must be tagged with the user's current country and plan before it reaches the analytics store. The user table has 200 million rows of about 200 bytes each and lives in the main database. How do you join them?",
      ja: "毎秒100,000件のクリックイベントが届き、その1件1件に、分析用のストアに入る前に利用者の現在の国と料金プランを付けなければなりません。利用者テーブルは1行約200バイトで2億行あり、メインのデータベースにあります。どう結合しますか？",
    },
    diagram: enrich,
    points: [
      {
        en: "A remote query per event means 100,000 queries a second on the main database, plus a network round trip for every event. The job then runs only as fast as the database answers, and it stops when the database is down.",
        ja: "イベントごとにリモートのデータベースへ問い合わせると、メインのデータベースに毎秒100,000回のクエリがかかり、イベントのたびにネットワークの往復も発生します。その結果、ジョブの速さはデータベースの応答速度で決まり、データベースが止まればジョブも止まります。",
      },
      {
        en: "Instead, keep a local copy and join the stream with the table. Change data capture, such as Debezium, turns the user table into a topic of changes, and the job applies them to a table in its own local store. The 200 million rows of 200 bytes come to 40 GB, so partition both topics by user ID. \\[2 \\times 10^{8} \\times 200 \\text{ bytes} = 40 \\text{ GB}\\] With 32 partitions, each one holds about 1.25 GB of users. \\[\\frac{40 \\text{ GB}}{32} = 1.25 \\text{ GB}\\]",
        ja: "代わりに、テーブルのコピーをローカルに持ち、ストリームとテーブルを結合します。Debeziumのような変更データキャプチャで利用者テーブルを変更のトピックに変え、ジョブはその変更を、自分のローカルストアにあるテーブルに適用していきます。200バイトの行が2億行で40 GBになるので、どちらのトピックも利用者IDでパーティションに分けます。\\[2 \\times 10^{8} \\times 200 \\text{ バイト} = 40 \\text{ GB}\\]32個に分ければ、1パーティションあたりの利用者データは約1.25 GBです。\\[\\frac{40 \\text{ GB}}{32} = 1.25 \\text{ GB}\\]",
      },
      {
        en: "Both topics need the same number of partitions and the same key hashing, so a user's clicks and that user's row reach the same instance. Kafka Streams checks the partition counts at runtime and throws an error if they differ, but it cannot check the hashing. A small table, such as the list of plans, can instead be a GlobalKTable that every instance holds in full.",
        ja: "ある利用者のクリックとその人の行が同じインスタンスに届くように、2つのトピックのパーティション数とキーのハッシュ方法をそろえます。Kafka Streamsは実行時にパーティション数を確かめ、ちがえばエラーにしますが、ハッシュ方法までは確かめられません。一方、料金プランの一覧のような小さいテーブルなら、全インスタンスがまるごと持つGlobalKTableにできます。",
      },
      {
        en: "Use log compaction on the changes topic. Kafka then keeps at least the latest row for each user ID, so a new or rebuilt instance can load its table without replaying years of history. Loading 1.25 GB still takes time, so keep standby copies if failover must be fast.",
        ja: "変更のトピックにはログコンパクションを使います。するとKafkaは利用者IDごとに少なくとも最新の行を残すので、新しいインスタンスや再構築するインスタンスは、何年分もの履歴を再生しなくてもテーブルを読み込めます。ただし、1.25 GBでも読み込みには時間がかかるので、フェイルオーバーを速くしたいならスタンバイのコピーを用意しておきます。",
      },
      {
        en: "The join uses the profile at processing time, not at event time. So if you replay last month's clicks, they get today's country and plan. If the analytics need the value at the time of the click, keep each row's versions with their start times and join on the event time (DDIA chapter 11, on the time dependence of joins).",
        ja: "この結合が使うのは、イベント時刻ではなく処理時刻のプロフィールです。そのため、先月のクリックを再生すると、今日の国とプランが付きます。分析にクリック時点の値が必要なら、行ごとに各バージョンとその開始時刻を残し、イベント時刻で結合します（DDIA第11章、結合の時間依存性）。",
      },
    ],
  },
];
