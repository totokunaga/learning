import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const protobuf: Diagram = {
  kind: "flow",
  caption: {
    en: "JSON stays at the public edge, and calls between internal services move to Protocol Buffers one pair at a time, busiest first. A server that has moved still accepts both formats by content type.",
    ja: "外部向けの窓口ではJSONを使いつづけ、社内サービス間の呼び出しは、トラフィックの多いものから1組ずつProtocol Buffersに移します。移行したサーバーも、Content-Typeを見て両方の形式を受けつけます。",
  },
  nodes: [
    { id: "outside", at: [0, 1], kind: "client", label: { en: "Browsers, partners", ja: "ブラウザ、取引先" } },
    { id: "edge", at: [1, 1], kind: "service", label: { en: "Public edge", ja: "外部向けの窓口" } },
    { id: "busy", at: [2, 0], kind: "service", label: { en: "Busiest service", ja: "最も呼ばれるサービス" }, detail: { en: "moved first", ja: "先に移す" } },
    { id: "rest", at: [2, 2], kind: "service", label: { en: "Other services", ja: "ほかのサービス" }, detail: { en: "JSON for now", ja: "当面はJSON" } },
  ],
  edges: [
    { from: "outside", to: "edge", label: { en: "JSON", ja: "JSON" } },
    { from: "edge", to: "busy", label: { en: "Protocol Buffers", ja: "Protocol Buffers" } },
    { from: "edge", to: "rest", label: { en: "JSON", ja: "JSON" } },
  ],
};

const writeBack: Diagram = {
  kind: "sequence",
  caption: {
    en: "An old server reads a record that new code wrote, skips the unknown photoURL, and writes the whole object back. No step fails, so nothing logs an error.",
    ja: "古いサーバーが、新しいコードが書いたレコードを読み、未知のphotoURLを読み飛ばして、オブジェクトをまるごと書き戻します。どの手順も失敗しないので、エラーは記録されません。",
  },
  actors: [
    { en: "New server", ja: "新しいサーバー" },
    { en: "Database", ja: "データベース" },
    { en: "Old server", ja: "古いサーバー" },
  ],
  steps: [
    { kind: "msg", from: 0, to: 1, label: { en: "save photoURL", ja: "photoURLを保存" } },
    { kind: "msg", from: 2, to: 1, label: { en: "read the user", ja: "利用者を読む" } },
    { kind: "msg", from: 1, to: 2, dashed: true, label: { en: "record with photoURL", ja: "photoURLつきのレコード" } },
    { kind: "note", on: 2, label: { en: "decodes it and skips photoURL", ja: "デコード時にphotoURLを読み飛ばす" } },
    { kind: "msg", from: 2, to: 1, label: { en: "write the whole object back", ja: "オブジェクトをまるごと書き戻す" } },
    { kind: "note", on: 1, tone: "bad", label: { en: "photoURL is gone", ja: "photoURLが消える" } },
  ],
};

const avro: Diagram = {
  kind: "flow",
  caption: {
    en: "The producer writes amount and the new totalCents side by side, and every event carries the id of its schema. So a reader such as the data lake can fetch the writer's schema from the registry.",
    ja: "プロデューサはamountと新しいtotalCentsを並べて書き、どのイベントにもスキーマのidが付いています。そのため、データレイクのような読み手は、書き手のスキーマをレジストリから取得できます。",
  },
  nodes: [
    { id: "reg", at: [1, 0], kind: "service", label: { en: "Schema registry", ja: "スキーマ レジストリ" }, detail: { en: "FULL_TRANSITIVE", ja: "FULL_TRANSITIVE" } },
    { id: "prod", at: [0, 1], kind: "service", label: { en: "Producer", ja: "プロデューサ" }, detail: { en: "writes amount and totalCents", ja: "amountとtotalCentsを書く" } },
    { id: "topic", at: [1, 1], kind: "queue", label: { en: "Order events", ja: "注文イベント" }, detail: { en: "schema id in each", ja: "それぞれにスキーマid" } },
    { id: "lake", at: [2, 0], kind: "store", label: { en: "Data lake", ja: "データレイク" }, detail: { en: "5 years of events", ja: "5年分のイベント" } },
    { id: "teams", at: [2, 1], kind: "client", label: { en: "40 consumer teams", ja: "40のチーム" }, detail: { en: "upgrade on their own", ja: "それぞれの都合で更新" } },
  ],
  edges: [
    { from: "prod", to: "reg", label: { en: "register", ja: "登録" } },
    { from: "prod", to: "topic", label: { en: "events", ja: "イベント" } },
    { from: "topic", to: "lake" },
    { from: "topic", to: "teams" },
    { from: "lake", to: "reg", label: { en: "writer's schema", ja: "書き手のスキーマ" } },
  ],
};

const versions: Diagram = {
  kind: "flow",
  caption: {
    en: "One current implementation builds every response. For a client pinned to an old version, change modules then undo one change each, in order, until the response matches that version.",
    ja: "どのレスポンスも、現在の実装1つが組み立てます。古いバージョンに固定されたクライアントに対しては、変更モジュールが変更を1つずつ順に取り消し、レスポンスをそのバージョンの形に戻します。",
  },
  nodes: [
    { id: "impl", at: [0, 1], kind: "service", label: { en: "Current code", ja: "現在の実装" }, detail: { en: "latest response shape", ja: "最新の形で返す" } },
    { id: "m1", at: [1, 0], kind: "service", label: { en: "Change module", ja: "変更モジュール" }, detail: { en: "undoes the newest change", ja: "最新の変更を取り消す" } },
    { id: "m2", at: [2, 0], kind: "service", label: { en: "Change module", ja: "変更モジュール" }, detail: { en: "undoes the one before", ja: "1つ前の変更を取り消す" } },
    { id: "old", at: [3, 0], kind: "client", label: { en: "Old app", ja: "古いアプリ" }, detail: { en: "pinned to an old version", ja: "古いバージョンに固定" } },
    { id: "new", at: [3, 1], kind: "client", label: { en: "Current app", ja: "最新のアプリ" }, detail: { en: "latest version", ja: "最新のバージョン" } },
  ],
  edges: [
    { from: "impl", to: "m1" },
    { from: "m1", to: "m2" },
    { from: "m2", to: "old", label: { en: "old shape", ja: "古い形" } },
    { from: "impl", to: "new", label: { en: "as is", ja: "そのまま" } },
  ],
};

export const interview: Interview = [
  {
    question: {
      en: "Your 300 internal services talk JSON over HTTP, about 1 million calls a second with 2 KB bodies. A colleague proposes moving to Protocol Buffers. Make the case for or against, and say how you would roll it out.",
      ja: "社内の300個のサービスが、HTTP上のJSONで通信しています。呼び出しは毎秒約100万回で、ボディは2 KBです。同僚がProtocol Buffersへの移行を提案しました。賛成か反対かを理由とともに述べ、進めるならどう展開するかも説明してください。",
    },
    diagram: protobuf,
    points: [
      {
        en: "Start with what costs money. 1 million calls of 2 KB is 2 GB a second on the network, plus the CPU to parse it. \\[10^6 \\text{ calls/s} \\times 2 \\text{ KB} = 2 \\text{ GB/s}\\] In the book's example, the values and their quotes take 34 of the 81 JSON bytes, so field names and punctuation take \\(81 - 34 = 47\\) bytes. Protocol Buffers, by contrast, encodes the whole record in 33 bytes. Still, measure your own bodies, because long string values shrink less.",
        ja: "まず、何にコストがかかっているかを見ます。2 KBの呼び出しが毎秒100万回なら、ネットワークには毎秒2 GBが流れ、それを解析するCPUも要ります。\\[10^6 \\text{ 回/秒} \\times 2 \\text{ KB} = 2 \\text{ GB/秒}\\] 本の例では、JSONの81バイトのうち引用符を含む値が34バイトなので、フィールド名と記号が \\(81 - 34 = 47\\) バイトを占めます。一方、Protocol Buffersならレコード全体で33バイトです。ただし、長い文字列の値はあまり小さくならないので、自分たちのボディで実際に測ります。",
      },
      {
        en: "Compression closes part of the size gap, since repeated field names compress well. But it costs CPU on both ends and does not remove the cost of parsing text.",
        ja: "圧縮すれば、サイズの差はある程度縮まります。くり返し現れるフィールド名はよく圧縮できるからです。しかし、送る側と受ける側の両方でCPUを使い、テキストを解析するコストも残ります。",
      },
      {
        en: "The stronger argument is the schema. It documents every message, generates client code, and lets a check such as buf breaking reject an incompatible change before it is deployed. JSON offers none of that unless you add JSON Schema or OpenAPI.",
        ja: "より強い根拠はスキーマです。スキーマはすべてのメッセージの仕様書になり、そこからクライアントのコードも生成できます。さらに、buf breakingのような検査で、互換性のない変更をデプロイ前に弾けます。JSONでは、JSON SchemaやOpenAPIを追加しないかぎり、どれも得られません。",
      },
      {
        en: "JSON also has type gaps. JavaScript reads integers above \\(2^{53} - 1 \\approx 9 \\times 10^{15}\\) inexactly, which is why Twitter sends each 64-bit id a second time as a string. Binary data needs Base64, which turns every 3 bytes into 4 characters, so it grows by a third. \\[\\frac{4 \\text{ characters}}{3 \\text{ bytes}} = 1 + \\frac{1}{3}\\]",
        ja: "JSONには型の弱点もあります。JavaScriptは \\(2^{53} - 1 \\approx 9 \\times 10^{15}\\) より大きい整数を正確に扱えません。Twitterが64ビットのidを文字列としても重ねて送っているのは、このためです。また、バイナリデータはBase64にする必要があります。Base64は3バイトを4文字に変換するので、サイズが3分の1増えます。\\[\\frac{4 \\text{ 文字}}{3 \\text{ バイト}} = 1 + \\frac{1}{3}\\]",
      },
      {
        en: "Against it, binary bodies are hard to read in logs and with curl, and browsers and outside partners usually expect JSON. So a common split keeps JSON at the public edge and uses Protocol Buffers between internal services.",
        ja: "一方で、反対の理由もあります。バイナリのボディはログやcurlでは読みにくく、ブラウザや社外の取引先はたいていJSONを前提にしています。そのため、外部向けの窓口ではJSONを使い、社内のサービス間ではProtocol Buffersを使う、という分け方がよく採られます。",
      },
      {
        en: "Roll it out one pair of services at a time. Servers accept both formats by content type, and the busiest paths move first. Then the migration stops where the savings no longer pay for the work.",
        ja: "移行は、サービスの組を1つずつ進めます。サーバーはContent-Typeを見て両方の形式を受けつけるようにし、トラフィックの多い経路から先に移します。そして、節約できる分が手間に見合わなくなったところで止めます。",
      },
    ],
  },
  {
    question: {
      en: "Your team adds an optional photoURL field to user records in a shared database and rolls out the new code server by server. During the rollout, some users report that a photo they just set disappears a few minutes later, yet nothing logs an error. What happened, and how do you prevent it?",
      ja: "チームが、共有データベースにある利用者のレコードへ、任意のフィールドphotoURLを追加しました。新しいコードは1台ずつサーバーに展開しています。その途中で、設定したばかりの写真が数分後に消える、という報告が何人かの利用者から届きました。しかし、エラーはどこにも記録されていません。何が起きたのでしょうか？また、どうすれば防げますか？",
    },
    diagram: writeBack,
    points: [
      {
        en: "An old server read a record that new code wrote and decoded it into its own user object. Then it changed another field, such as the last login time, and wrote the whole object back. That object has no photoURL, so the field vanished. Chapter 4 describes this case.",
        ja: "古いサーバーが、新しいコードが書いたレコードを読み、自分の利用者オブジェクトにデコードしました。そして最終ログイン時刻のような別のフィールドを変え、オブジェクトをまるごと書き戻しました。そのオブジェクトにはphotoURLがないので、フィールドは消えてしまいました。第4章でこのケースが説明されています。",
      },
      {
        en: "The schema change itself was legal. Old code skipped the unknown field on read, as forward compatibility requires. But the loss happened on the write back, which compatibility rules do not cover.",
        ja: "スキーマの変更そのものは正当でした。古いコードは、前方互換性が求めるとおり、読み取り時に未知のフィールドを読み飛ばしています。しかし、データが消えたのは書き戻しのときで、互換性のルールはそこまでカバーしていません。",
      },
      {
        en: "Make old code keep unknown fields. Proto3 has preserved unknown fields since Protocol Buffers 3.5 in most languages. But converting a message to JSON, or copying it field by field into a new object, still drops them.",
        ja: "古いコードでも、未知のフィールドを保持させます。Protocol Buffersのproto3は、バージョン3.5以降、ほとんどの言語で未知のフィールドを保持します。ただし、メッセージをJSONに変換したり、フィールドを1つずつ新しいオブジェクトにコピーしたりすると、やはり失われます。",
      },
      {
        en: "Write only the fields you changed. An UPDATE of one column, or $set in MongoDB, cannot erase a field the writer does not know about.",
        ja: "変更したフィールドだけを書き込みます。1列だけを更新するUPDATEや、MongoDBの$setなら、書き手が知らないフィールドを消すことはありません。",
      },
      {
        en: "Order the rollout. First ship code that understands and keeps the field to every server, then turn on writes of it with a flag. Also add a test that passes a record written by new code through old code and checks that every field survives.",
        ja: "展開の順序を決めます。まず、そのフィールドを理解して保持するコードを全サーバーに入れ、次にフラグでそのフィールドへの書き込みを有効にします。さらに、新しいコードが書いたレコードを古いコードに通し、すべてのフィールドが残ることを確かめるテストも用意します。",
      },
    ],
  },
  {
    question: {
      en: "Order events go to Kafka in Avro, with a schema registry. 40 teams consume them, and a data lake keeps every event for 5 years. You need to rename amount to totalCents and change it from a float to an integer number of cents. How do you make this change?",
      ja: "注文イベントをAvroでエンコードし、スキーマレジストリを使ってKafkaに送っています。40のチームがそれを読み、データレイクはすべてのイベントを5年間保存します。今回、フィールドamountの名前をtotalCentsに変え、型も浮動小数点数からセント単位の整数に変える必要があります。どう変更しますか？",
    },
    diagram: avro,
    points: [
      {
        en: "Do not change the field in place. Avro promotes an int to a long, float or double, but never a float to an int, so a reader with the new type fails on every old event. Instead, add a new long field, totalCents, with a default, and keep writing amount beside it for a while.",
        ja: "フィールドをその場で変えてはいけません。Avroはintをlong、float、doubleへ昇格できますが、floatをintにはできません。つまり、新しい型の読み手は古いイベントをすべて読めなくなります。代わりに、既定値つきのlong型のフィールドtotalCentsを新しく追加し、しばらくはamountも並べて書きつづけます。",
      },
      {
        en: "Avro matches fields by name, so a rename needs an alias in the reader's schema, and even then it is backward compatible only. An old reader that expects amount fails on new events, or silently reads the default if amount had one.",
        ja: "Avroはフィールドを名前で対応づけるので、名前を変えるには読み手のスキーマに別名（エイリアス）が必要です。しかも、それでも後方互換性しか得られません。amountを期待する古い読み手は、新しいイベントを読めないか、amountに既定値があれば、黙ってその既定値を読んでしまいます。",
      },
      {
        en: "Choose the compatibility mode by who upgrades first. The registry's default, BACKWARD, assumes consumers upgrade before producers. But with 40 teams on their own schedules, some consumers will upgrade after the producer, so the change must also be forward compatible. The lake also needs every version from all 5 years to stay readable. FULL_TRANSITIVE covers that, because it checks both directions against every registered version.",
        ja: "互換性のモードは、どちらが先にアップグレードするかで選びます。レジストリの初期設定であるBACKWARDは、コンシューマがプロデューサより先にアップグレードすることを前提としています。しかし、40のチームがそれぞれの都合で動くなら、プロデューサより後にアップグレードするコンシューマも出てくるので、前方互換性も必要です。さらにデータレイクでは、5年分のすべてのバージョンが読めなければなりません。FULL_TRANSITIVEは、登録済みのすべてのバージョンに対して両方向を検査するので、これに対応できます。",
      },
      {
        en: "Each message carries the id of the schema it was written with. A consumer fetches that writer's schema from the registry and resolves it against its own, so old events stay readable as long as the registry keeps every version.",
        ja: "どのメッセージにも、書き込んだときのスキーマのidが付いています。コンシューマはその書き手のスキーマをレジストリから取得し、自分のスキーマと照らし合わせます。そのため、レジストリがすべてのバージョンを保持しているかぎり、古いイベントも読めます。",
      },
      {
        en: "The float was the first bug. A binary float cannot hold 0.10 exactly, so sums of prices drift by fractions of a cent. Integer cents, or Avro's decimal logical type, avoid this.",
        ja: "そもそも、浮動小数点数を使ったことが最初のバグでした。2進数の浮動小数点数は0.10を正確に表せないので、価格を足していくと1セント未満の誤差がたまります。セント単位の整数か、Avroのdecimal論理型を使えば、これを避けられます。",
      },
      {
        en: "Finish the migration. Track which consumers still read amount, and stop writing it only when none do. Even after that, never reuse the name amount for a different type.",
        ja: "移行は最後までやり切ります。まだamountを読んでいるコンシューマを把握し、どこからも読まれなくなってから、amountの書き込みをやめます。その後も、amountという名前を別の型で再利用してはいけません。",
      },
    ],
  },
  {
    question: {
      en: "Your public API serves mobile apps, and old app versions stay installed for years. You need to change the shape of a response that every version reads. How do you evolve the API without breaking old clients?",
      ja: "公開APIをモバイルアプリが使っていて、古いバージョンのアプリは何年もインストールされたままです。すべてのバージョンが読むレスポンスの形を変えなければなりません。古いクライアントを壊さずに、APIをどう進化させますか？",
    },
    diagram: versions,
    points: [
      {
        en: "Servers upgrade first and clients later, some of them never. So requests need backward compatibility, because new servers must accept what old clients send. Responses, in turn, need forward compatibility, because old clients must cope with fields they have never seen. Chapter 4 makes this point about RPC.",
        ja: "サーバーが先にアップグレードし、クライアントはあとからアップグレードします。なかには、ずっとアップグレードしないクライアントもあります。そのため、新しいサーバーは古いクライアントが送るものを受けつける必要があり、リクエストには後方互換性が求められます。一方、古いクライアントは見たことのないフィールドに対処する必要があるので、レスポンスには前方互換性が求められます。第4章は、RPCについてこの点を指摘しています。",
      },
      {
        en: "Adding a response field is safe only if old clients ignore unknown fields. A new enum value is the usual trap. A client that handles only the values it knows may crash on a new one, so every client needs a fallback for unknown values from its first release.",
        ja: "レスポンスにフィールドを追加しても安全なのは、古いクライアントが未知のフィールドを無視する場合だけです。よくある落とし穴は、列挙型への新しい値の追加です。既知の値だけを場合分けしているクライアントは、新しい値を受け取るとクラッシュすることがあります。そこで、どのクライアントにも、最初のリリースから未知の値に対するフォールバックを入れておきます。",
      },
      {
        en: "A change that old clients cannot absorb needs a new version. Put the version in the URL or a header, or store it per client. For example, Stripe pins each account to the API version current at its first request and lets one request override it with the Stripe-Version header.",
        ja: "古いクライアントが吸収できない変更には、新しいバージョンが必要です。バージョンはURLかヘッダーに入れるか、クライアントごとにサーバー側で記録します。たとえばStripeは、各アカウントを最初のリクエスト時点の最新APIバージョンに固定し、Stripe-Versionヘッダーを付ければ、そのリクエストだけ別のバージョンを指定できるようにしています。",
      },
      {
        en: "Keep one current implementation and transform its responses backward. Stripe describes version change modules that each undo one change, applied in order until the response matches the client's version (Stripe engineering blog, 2017).",
        ja: "現在の実装は1つだけにして、そのレスポンスを古い形へ変換します。Stripeは、変更を1つずつ取り消すバージョン変更モジュールを順に適用し、レスポンスがクライアントのバージョンに合うまでさかのぼる方法を紹介しています（Stripeの技術ブログ、2017年）。",
      },
      {
        en: "Measure traffic by client version, and retire an old shape only when its share is near zero. Keep a minimum supported app version too, but only as the last resort, because a forced upgrade costs you users.",
        ja: "クライアントのバージョンごとにトラフィックを測り、古い形の廃止は、その割合がほぼ0になるまで待ちます。サポートする最低バージョンも決めておきますが、それは最後の手段です。アップグレードを強制すると、利用者が離れていくからです。",
      },
    ],
  },
];
