import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const sale: Diagram = {
  kind: "flow",
  caption: {
    en: "Redis turns most buyers away before they reach PostgreSQL. Each remaining buyer then reserves a unit with one conditional UPDATE on one of 20 stock rows, and the card is charged only after the commit.",
    ja: "ほとんどの買い手は、PostgreSQLに届く前にRedisで断られます。残った買い手は、20行ある在庫の行のどれか1つに条件付きのUPDATEを1回実行して、1個を予約します。カードへの請求は、コミットのあとです。",
  },
  nodes: [
    { id: "buyers", at: [0, 1], kind: "client", label: { en: "Buyers", ja: "買い手" }, detail: { en: "500,000 in 1 minute", ja: "1分で500,000人" } },
    { id: "redis", at: [1, 1], kind: "cache", label: { en: "Redis counter", ja: "Redisのカウンター" }, detail: { en: "one DECR per buyer", ja: "1人1回のDECR" } },
    { id: "refused", at: [2, 0], kind: "client", label: { en: "Turned away", ja: "断られた買い手" }, detail: { en: "about 98%", ja: "約98%" } },
    { id: "stock", at: [2, 1], kind: "store", label: { en: "Stock rows", ja: "在庫の行" }, detail: { en: "20 rows of 500", ja: "500個ずつ20行" } },
    { id: "expiry", at: [3, 2], kind: "service", label: { en: "Expiry job", ja: "期限切れ処理" }, detail: { en: "10-minute holds", ja: "予約の期限は10分" } },
    { id: "pay", at: [3, 1], kind: "service", label: { en: "Card charge", ja: "カードへの請求" }, detail: { en: "after the commit", ja: "コミットのあと" } },
  ],
  edges: [
    { from: "buyers", to: "redis", label: { en: "buy", ja: "購入" } },
    { from: "redis", to: "refused" },
    { from: "redis", to: "stock", label: { en: "stock > 0", ja: "在庫 > 0" } },
    { from: "expiry", to: "stock", label: { en: "put back", ja: "在庫に戻す" } },
    { from: "stock", to: "pay", label: { en: "reserved", ja: "予約済み" } },
  ],
};

const skew: Diagram = {
  kind: "sequence",
  caption: {
    en: "Each booking checks before the other inserts, so both find no overlap and both commit. An exclusion constraint, though, would reject the second insert.",
    ja: "どちらの予約も相手の挿入より先に確認するので、どちらも重なりを見つけられず、両方ともコミットされます。しかし排他制約があれば、2つ目の挿入は拒まれます。",
  },
  actors: [
    { en: "Booking A", ja: "予約A" },
    { en: "Database", ja: "データベース" },
    { en: "Booking B", ja: "予約B" },
  ],
  steps: [
    { kind: "msg", from: 0, to: 1, label: { en: "any overlapping booking?", ja: "重なる予約は？" } },
    { kind: "msg", from: 1, to: 0, dashed: true, label: { en: "none", ja: "なし" } },
    { kind: "msg", from: 2, to: 1, label: { en: "any overlapping booking?", ja: "重なる予約は？" } },
    { kind: "msg", from: 1, to: 2, dashed: true, label: { en: "none", ja: "なし" } },
    { kind: "msg", from: 0, to: 1, label: { en: "INSERT, COMMIT", ja: "INSERTしてCOMMIT" } },
    { kind: "msg", from: 2, to: 1, label: { en: "INSERT, COMMIT", ja: "INSERTしてCOMMIT" } },
    { kind: "note", on: 1, tone: "bad", label: { en: "two bookings for one room and hour", ja: "同じ部屋と時間に2件" } },
    { kind: "note", on: 1, tone: "good", label: { en: "an exclusion constraint stops it", ja: "排他制約なら防げる" } },
  ],
};

const readSkew: Diagram = {
  kind: "sequence",
  caption: {
    en: "Each page reads a new snapshot, so a transfer that commits between pages is counted on one side and missed on the other. One snapshot for every page fixes the total, but old row versions pile up while it stays open.",
    ja: "ページごとに新しいスナップショットを読むので、ページのあいだにコミットされた振り込みは、片方の口座には反映され、もう片方には反映されません。すべてのページを1つのスナップショットで読めば合計は合います。ただし、それを開いているあいだは古い行のバージョンがたまります。",
  },
  actors: [
    { en: "Sum job", ja: "集計ジョブ" },
    { en: "Database", ja: "データベース" },
    { en: "Transfer", ja: "振り込み" },
  ],
  steps: [
    { kind: "msg", from: 0, to: 1, label: { en: "read page 1", ja: "ページ1を読む" } },
    { kind: "msg", from: 1, to: 0, dashed: true, label: { en: "A, before the transfer", ja: "振り込み前のA" } },
    { kind: "msg", from: 2, to: 1, label: { en: "move money from A to B, commit", ja: "AからBへ移してコミット" } },
    { kind: "msg", from: 0, to: 1, label: { en: "read page 2", ja: "ページ2を読む" } },
    { kind: "msg", from: 1, to: 0, dashed: true, label: { en: "B, after the transfer", ja: "振り込み後のB" } },
    { kind: "note", on: 0, tone: "bad", label: { en: "the money is counted twice", ja: "同じお金を2回数える" } },
    { kind: "note", on: 0, tone: "good", label: { en: "one snapshot for every page", ja: "どのページも同じスナップショット" } },
    { kind: "note", on: 1, label: { en: "VACUUM cannot remove old versions", ja: "VACUUMは古いバージョンを消せない" } },
  ],
};

const retry: Diagram = {
  kind: "sequence",
  caption: {
    en: "A serialization failure aborts the first try, and the app then reruns the whole transaction. The email is an outbox row in the same transaction and goes out only after the commit, so the aborted try never sends it.",
    ja: "1回目は直列化の失敗でアボートするので、アプリはトランザクション全体をやり直します。メールは同じトランザクションの中でアウトボックスに書き、コミットのあとで送ります。そのため、アボートした1回目がメールを送ることはありません。",
  },
  actors: [
    { en: "App", ja: "アプリ" },
    { en: "Database", ja: "データベース" },
    { en: "Email sender", ja: "メール送信" },
  ],
  steps: [
    { kind: "msg", from: 0, to: 1, label: { en: "BEGIN, reads, writes", ja: "BEGIN、読み取り、書き込み" } },
    { kind: "msg", from: 1, to: 0, dashed: true, label: { en: "40001, aborted", ja: "40001でアボート" } },
    { kind: "note", on: 0, label: { en: "wait, then rerun all of it", ja: "少し待って全体をやり直す" } },
    { kind: "msg", from: 0, to: 1, label: { en: "rerun, add an outbox row", ja: "やり直してアウトボックスに書く" } },
    { kind: "msg", from: 1, to: 0, dashed: true, label: { en: "committed", ja: "コミット完了" } },
    { kind: "msg", from: 2, to: 1, label: { en: "read the outbox", ja: "アウトボックスを読む" } },
    { kind: "note", on: 2, tone: "good", label: { en: "send after the commit", ja: "コミットのあとで送る" } },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "A flash sale offers 10,000 units of one product, and 500,000 people try to buy in the first minute. Orders are stored in PostgreSQL at its default isolation level. How do you make sure you never sell more than 10,000, and how fast can you sell?",
      ja: "タイムセールで、1つの商品を10,000個売ります。最初の1分間に、500,000人が買おうとします。注文は、分離レベルが初期設定のままのPostgreSQLに保存します。10,000個を超えて売らないようにするにはどうしますか？また、どれくらいの速さで売れますか？",
    },
    diagram: sale,
    points: [
      {
        en: "Name the bug first. Reading the stock, checking it in the app and writing it back is the lost update pattern, and at read committed two buyers can both see 1 unit left. In 2014 the Flexcoin exchange lost all the bitcoins in its online wallet to the same read, decide, write race.",
        ja: "まず、どんなバグかをはっきりさせます。在庫を読み、アプリで確かめ、書き戻すのは更新の消失（ロストアップデート）の典型で、リードコミッテッドでは2人の買い手がどちらも「残り1個」と見ることがあります。2014年には取引所のFlexcoinが、これと同じ「読む、決める、書く」の競合状態で、オンラインウォレットにあったビットコインをすべて失いました。",
      },
      {
        en: "Make the check and the write one statement, such as UPDATE items SET stock = stock - 1 WHERE id = $1 AND stock > 0, and treat zero updated rows as sold out. At read committed, PostgreSQL makes a second updater wait for the first one's row lock and then rechecks the WHERE clause against the new row, so the stock cannot go below zero.",
        ja: "確認と書き込みを1つのSQL文にまとめます。たとえば「stock = stock - 1」を「WHERE stock > 0」の条件付きで実行し、更新された行が0行なら売り切れとみなします。リードコミッテッドのPostgreSQLでは、2つ目の更新は1つ目の行ロックが外れるまで待ち、そのあと新しい行に対してWHERE句を評価し直します。そのため、在庫がマイナスになることはありません。",
      },
      {
        en: "Now every buyer waits on one row. The row lock is held until commit, and commit waits for the log to reach disk. If each transaction holds the lock for about 2 ms, the row allows at most about 500 sales a second. \\[\\frac{1{,}000 \\text{ ms/s}}{2 \\text{ ms per sale}} = 500 \\text{ sales/s}\\] So 10,000 units take at least 20 seconds while the other buyers queue. \\[\\frac{10{,}000 \\text{ units}}{500 \\text{ sales/s}} = 20 \\text{ s}\\]",
        ja: "ただし、こうすると買い手全員が1つの行を待つことになります。行ロックはコミットまで外れず、そのコミットはログがディスクに届くまで終わりません。トランザクション1件がロックを約2 ms持つなら、その行で売れるのは多くても毎秒約500個です。\\[\\frac{1{,}000 \\text{ ms/秒}}{2 \\text{ ms/個}} = 500 \\text{ 個/秒}\\]そのため、10,000個を売るには少なくとも20秒かかり、そのあいだほかの買い手は順番を待ちます。\\[\\frac{10{,}000 \\text{ 個}}{500 \\text{ 個/秒}} = 20 \\text{ 秒}\\]",
      },
      {
        en: "Spread the contention. Split the stock into 20 rows of \\(10{,}000 / 20 = 500\\) units and send each buyer to a random row that still has stock. The 20 rows commit in parallel, so sales run about 20 times faster, and the total still cannot pass 10,000. \\[20 \\times 500 \\text{ sales/s} = 10{,}000 \\text{ sales/s}\\]",
        ja: "競合を分散します。在庫を \\(10{,}000 / 20 = 500\\) 個ずつ20行に分け、買い手ごとに、まだ在庫が残っている行をランダムに選びます。20行は並列にコミットできるので、約20倍の速さで売れます。それでも、合計が10,000個を超えることはありません。\\[20 \\times 500 \\text{ 個/秒} = 10{,}000 \\text{ 個/秒}\\]",
      },
      {
        en: "Keep the payment out of the transaction. Reserve a unit with an expiry time, such as 10 minutes, commit, and only then charge the card. A job puts expired reservations back into stock. Calling the card network inside the transaction would hold the row lock for the whole call, which often takes hundreds of milliseconds. At 300 ms a call, each row could sell only about 3 units a second. \\[\\frac{1{,}000 \\text{ ms/s}}{300 \\text{ ms per sale}} \\approx 3 \\text{ sales/s}\\]",
        ja: "支払いはトランザクションの外に出します。まず10分などの期限付きで1個を予約してコミットし、そのあとでカードに請求します。期限が切れた予約は、ジョブが在庫に戻します。もしトランザクションの中でカード決済を呼び出せば、呼び出しが終わるまで行ロックを持ち続けることになり、それには数百msかかることもよくあります。1回300 msなら、1行で売れるのは毎秒約3個にとどまります。\\[\\frac{1{,}000 \\text{ ms/秒}}{300 \\text{ ms/個}} \\approx 3 \\text{ 個/秒}\\]",
      },
      {
        en: "Turn most buyers away before the database, because only 2% of the 500,000 buyers can succeed. \\[\\frac{10{,}000 \\text{ units}}{500{,}000 \\text{ buyers}} = 2\\%\\] A waiting room, or an in-memory counter such as one Redis DECR per buyer, can refuse the rest early. PostgreSQL still decides each sale, so losing the Redis counter cannot cause overselling.",
        ja: "データベースに届く前に、ほとんどの買い手を断ります。500,000人のうち成功できるのは2%だけだからです。\\[\\frac{10{,}000 \\text{ 個}}{500{,}000 \\text{ 人}} = 2\\%\\]順番待ちの画面や、買い手1人につき1回DECRするRedisのカウンターのような、メモリ上のカウンターで残りを早めに断れます。売れたかどうかを最終的に決めるのはPostgreSQLなので、Redisのカウンターが消えても売りすぎることはありません。",
      },
    ],
  },
  {
    question: {
      en: "Your meeting room service runs a SELECT to look for an overlapping booking, and inserts the new booking if there is none. It runs on PostgreSQL at the default isolation level. Yet twice this month, two people booked the same room for the same hour. Explain the bug and fix it.",
      ja: "会議室の予約サービスは、SELECTで重なる予約がないか調べ、なければ新しい予約を挿入します。データベースは、分離レベルが初期設定のままのPostgreSQLです。ところが今月は2回、2人が同じ部屋を同じ時間に予約できてしまいました。バグを説明し、修正してください。",
    },
    diagram: skew,
    points: [
      {
        en: "This is write skew caused by a phantom. Both transactions run the same check, both find no booking, and each inserts a row that the other's check would have found. Snapshot isolation does not stop it either, because the two transactions write different rows.",
        ja: "これはファントムによる書き込みスキューです。2つのトランザクションが同じ確認をしてどちらも予約を見つけられず、それぞれが、相手の確認なら見つかったはずの行を挿入します。しかも2つのトランザクションは別々の行に書くので、スナップショット分離でも防げません。",
      },
      {
        en: "Locking the rows you read does not help, because SELECT ... FOR UPDATE locks only rows that exist, and here the check found none. Kleppmann walks through this booking case in chapter 7.",
        ja: "読んだ行をロックしても効果はありません。「SELECT ... FOR UPDATE」がロックするのはすでに存在する行だけですが、ここでは確認の時点で1行も見つかっていないからです。この予約の例は、クレップマンが第7章で順を追って説明しています。",
      },
      {
        en: "The simplest fix is in the schema. A PostgreSQL exclusion constraint, EXCLUDE USING gist (room_id WITH =, during WITH &&) with the btree_gist extension, rejects two rows for one room whose time ranges overlap, at every isolation level. The PostgreSQL manual uses room reservations as its example.",
        ja: "いちばん簡単な直し方は、スキーマに制約を加えることです。PostgreSQLの排他制約をbtree_gist拡張と組み合わせれば、同じ部屋で時間の範囲が重なる2行を、どの分離レベルでも拒めます。実際、PostgreSQLのマニュアルも、会議室の予約をこの制約の例に使っています。",
      },
      {
        en: "Or run the transaction at serializable. PostgreSQL's SSI then aborts one of the two with a serialization failure, SQLSTATE 40001, and the app must retry the whole transaction. This also protects every other check of the same shape, but you then have an abort rate to watch.",
        ja: "あるいは、トランザクションを直列化可能で実行します。するとPostgreSQLのSSIが片方を直列化の失敗（SQLSTATE 40001）としてアボートするので、アプリはトランザクション全体をやり直さなければなりません。この方法なら同じ形のほかの確認もすべて守れますが、アボート率を監視する必要が出てきます。",
      },
      {
        en: "A third option is to lock a row that already exists. Run SELECT ... FOR UPDATE on the room's own row before the check, so bookings for one room run one at a time. Creating rows only so there is something to lock, such as one per room and 15 minutes, is what Kleppmann calls materializing conflicts, and he treats it as a last resort.",
        ja: "3つ目は、すでに存在する行をロックする方法です。確認の前に、部屋そのものの行を「SELECT ... FOR UPDATE」でロックすれば、同じ部屋の予約は1件ずつ順番に進みます。部屋ごと、15分ごとの枠のように、ロックするためだけに行を作っておく方法を、クレップマンは「衝突の実体化」と呼び、最後の手段と位置づけています。",
      },
      {
        en: "Prove the fix with a test that opens two sessions and interleaves their steps by hand, as Kleppmann's Hermitage tests do. A test that runs one booking at a time will never hit this bug.",
        ja: "2つのセッションを開き、手順を手で交互に進めるテストで、修正が効いたことを確かめます。クレップマンのHermitageのテストも同じやり方です。予約を1件ずつ処理するテストでは、このバグは決して再現しません。",
      },
    ],
  },
  {
    question: {
      en: "A nightly job adds up all 10 million account balances by reading them in pages of 10,000 rows, while transfers keep running at 2,000 a second. Each transfer only moves money between two accounts, so the total should never change, yet the job's total is off by a different amount each night. What is wrong, and what does the fix cost?",
      ja: "毎晩動くジョブが、1,000万口座の残高を10,000行ずつのページに分けて読み、合計します。そのあいだも、振り込みは毎秒2,000件のペースで続いています。振り込みは2つの口座のあいだでお金を動かすだけなので、合計は変わらないはずです。ところが、ジョブの合計は毎晩ちがう額だけずれます。何がまちがっていて、直すとどんな代償がありますか？",
    },
    diagram: readSkew,
    points: [
      {
        en: "This is read skew. At read committed, PostgreSQL takes a new snapshot for every statement, so each page sees a different moment. A transfer that commits between two pages can then be counted on one side and missed on the other.",
        ja: "これは読み取りスキューです。リードコミッテッドのPostgreSQLは文ごとに新しいスナップショットを取るので、ページごとに別の時点を見ることになります。そのため、2つのページのあいだに振り込みがコミットされると、片方の口座には反映され、もう片方には反映されないまま数えてしまうことがあります。",
      },
      {
        en: "Run the whole job in one read-only transaction at repeatable read, which is snapshot isolation in PostgreSQL. Every page then reads the same snapshot, the data that had committed when the job started. pg_dump takes its consistent backups the same way.",
        ja: "ジョブ全体を、読み取り専用の1つのトランザクションとして、リピータブルリードで実行します。PostgreSQLでは、これがスナップショット分離にあたります。するとどのページも同じスナップショット、つまりジョブの開始時点でコミット済みだったデータを読みます。pg_dumpも、同じ方法で一貫性のあるバックアップを取っています。",
      },
      {
        en: "The cost comes from MVCC. While the snapshot is open, VACUUM cannot remove old row versions that the snapshot might still need. At 2,000 transfers a second, each updating 2 rows, a one-hour job of 3,600 seconds leaves about 14.4 million old versions behind. \\[2{,}000 \\text{/s} \\times 2 \\times 3{,}600 \\text{ s} = 14{,}400{,}000\\] So tables and indexes grow, and queries slow down.",
        ja: "代償はMVCCから生じます。スナップショットが開いているあいだ、VACUUMは、そのスナップショットがまだ使うかもしれない古い行のバージョンを消せません。2行を更新する振り込みが毎秒2,000件なら、1時間、つまり3,600秒のジョブのあいだに、約1,440万個の古いバージョンがたまります。\\[2{,}000 \\text{/秒} \\times 2 \\times 3{,}600 \\text{ 秒} = 14{,}400{,}000\\]その結果、テーブルとインデックスが肥大化し、クエリが遅くなります。",
      },
      {
        en: "Moving the job to a replica does not remove the cost. On a PostgreSQL standby, replaying the primary's cleanup conflicts with the long query, so the standby cancels the query after max_standby_streaming_delay, 30 seconds by default. Turning on hot_standby_feedback stops the cancels, but only by making the primary keep the old versions, so the bloat comes back on the primary.",
        ja: "ジョブをレプリカに移しても、代償は消えません。PostgreSQLのスタンバイでは、プライマリでの掃除を再生する処理が長いクエリと衝突するため、max_standby_streaming_delay（初期設定で30秒）を過ぎるとクエリがキャンセルされます。hot_standby_feedbackをオンにすればキャンセルは止まります。しかしそれはプライマリに古いバージョンを残させるからで、肥大化がプライマリに戻ってきます。",
      },
      {
        en: "Keep the snapshot short. Split the accounts into ranges and let 8 workers read them in parallel from one snapshot that the first worker shares with pg_export_snapshot. If the reads go 8 times as fast, the snapshot stays open for under 8 minutes instead of an hour. \\[\\frac{60 \\text{ min}}{8} = 7.5 \\text{ min}\\] Then only about 1.8 million old versions pile up instead of 14.4 million. \\[\\frac{14{,}400{,}000}{8} = 1{,}800{,}000\\]",
        ja: "スナップショットを開いている時間を短くします。口座を範囲ごとに分け、最初のワーカーがpg_export_snapshotで共有した1つのスナップショットから、8つのワーカーで並列に読みます。読む速さが8倍になれば、スナップショットは1時間ではなく8分足らずで閉じられます。\\[\\frac{60 \\text{ 分}}{8} = 7.5 \\text{ 分}\\]そうなれば、たまる古いバージョンも、1,440万個ではなく約180万個ですみます。\\[\\frac{14{,}400{,}000}{8} = 1{,}800{,}000\\]",
      },
    ],
  },
  {
    question: {
      en: "Your team proposes switching a busy PostgreSQL app, at 5,000 transactions a second, from read committed to serializable everywhere. What changes for the application, and how do you decide whether it is worth it?",
      ja: "チームから、毎秒5,000件のトランザクションを処理する忙しいPostgreSQLのアプリを、リードコミッテッドからすべて直列化可能に切り替えようという提案が出ました。アプリにとって何が変わりますか？また、切り替える価値があるかをどう判断しますか？",
    },
    diagram: retry,
    points: [
      {
        en: "Any transaction can now abort with a serialization failure, SQLSTATE 40001, and the PostgreSQL manual says applications at this level must be ready to retry. So wrap each transaction in a loop that reruns all of it, reads included, with a growing wait between tries and a retry limit.",
        ja: "切り替えると、どのトランザクションも直列化の失敗（SQLSTATE 40001）でアボートしうるようになり、PostgreSQLのマニュアルも、このレベルを使うアプリはやり直しに備えるよう書いています。そこで、各トランザクションを、読み取りも含めて全体をやり直すループで包みます。待ち時間は少しずつ延ばし、やり直す回数には上限を設けます。",
      },
      {
        en: "A retry is safe only if the transaction has no effects outside the database. An email sent or another service called inside the transaction would happen again. So move those out, for example by writing them to an outbox table in the same transaction and sending them after the commit.",
        ja: "やり直しが安全なのは、トランザクションがデータベースの外に何も影響を与えないときだけです。トランザクションの中でメールを送ったり別のサービスを呼んだりしていると、それがもう一度起きてしまいます。そのため、そうした処理は外に出します。たとえば、同じトランザクションの中で送信用のテーブル（アウトボックス）に書いておき、コミットのあとで送ります。",
      },
      {
        en: "Start from published numbers. On the RUBiS benchmark, PostgreSQL's SSI served 422 requests a second against 435 for snapshot isolation and 208 for 2PL, and aborted 0.03% of transactions (Ports and Grittner, VLDB 2012). At 5,000 transactions a second, that abort rate would mean about 1.5 retries a second. \\[5{,}000 \\text{/s} \\times 0.03\\% = 1.5 \\text{ retries/s}\\] Your own workload will differ, though.",
        ja: "まず、公開されている数字を手がかりにします。RUBiSベンチマークでは、PostgreSQLのSSIが毎秒422件のリクエストを処理したのに対し、スナップショット分離は435件、2PLは208件でした。SSIがアボートしたトランザクションは0.03%です（Ports、Grittner、VLDB 2012）。このアボート率なら、毎秒5,000件でやり直しは毎秒約1.5回になります。\\[5{,}000 \\text{/秒} \\times 0.03\\% = 1.5 \\text{ 回/秒}\\]ただし、実際の数字は負荷によって変わります。",
      },
      {
        en: "Long transactions and rows that many transactions touch raise the abort rate, so keep transactions short. Mark long reports READ ONLY DEFERRABLE, which makes PostgreSQL wait for a safe snapshot and then run them with no risk of a serialization failure.",
        ja: "長いトランザクションや、多くのトランザクションがふれる行はアボート率を上げるので、トランザクションは短く保ちます。長いレポートには「READ ONLY」と「DEFERRABLE」を指定します。するとPostgreSQLは安全なスナップショットが得られるまで待ってから実行するので、直列化の失敗が起きる心配はありません。",
      },
      {
        en: "Measure it on a copy of production traffic. Track the abort rate, retries per committed transaction, p99 latency and throughput. Also run anomaly tests such as Hermitage or Jepsen's Elle to confirm what each level allows.",
        ja: "本番のトラフィックを再現した負荷で測ります。見るのは、アボート率、コミット1件あたりのやり直しの回数、p99のレイテンシ、スループットです。さらに、HermitageやJepsenのElleのような異常を探すテストで、それぞれの分離レベルが何を許すかも確かめます。",
      },
      {
        en: "Weigh the alternative. Staying at read committed and fixing each race with atomic updates, constraints and explicit locks runs faster, but every new feature then needs a review for races. Serializable instead makes correctness the default and turns a race into a retry.",
        ja: "別の選択肢と比べます。リードコミッテッドのまま、競合状態を原子的な更新や制約、明示的なロックで1つずつ直す方が、処理は速くなります。しかしその場合、新しい機能を作るたびに、競合状態がないかを見直さなければなりません。一方、直列化可能にすれば正しさが標準になり、競合状態はやり直しに置き換わります。",
      },
    ],
  },
];
