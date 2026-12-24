import type { Diagram } from "../../../components/diagram/types";
import type { Interview } from "../../types";

const protobuf: Diagram = {
  kind: "flow",
  caption: {
    en: "JSON stays at the public edge, and calls between internal services move to Protocol Buffers one pair at a time, busiest first. A server that has moved still accepts both formats by content type.",
    ja: "外向きの窓口ではJSONを使いつづけ、社内のサービスのあいだの呼び出しは、いちばん忙しいものから1組ずつProtocol Buffersに移します。移ったサーバーも、Content-Typeを見て両方の形式を受けつけます。",
  },
  nodes: [
    { id: "outside", at: [0, 1], kind: "client", label: { en: "Browsers, partners", ja: "ブラウザ、取引先" } },
    { id: "edge", at: [1, 1], kind: "service", label: { en: "Public edge", ja: "外向きの窓口" } },
    { id: "busy", at: [2, 0], kind: "service", label: { en: "Busiest service", ja: "いちばん忙しいサービス" }, detail: { en: "moved first", ja: "先に移す" } },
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
    ja: "古いサーバーが、新しいコードの書いたレコードを読み、知らないphotoURLを読み飛ばして、オブジェクトをまるごと書き戻します。どの手順も失敗しないので、エラーは記録されません。",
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
    { kind: "note", on: 2, label: { en: "decodes it and skips photoURL", ja: "デコードでphotoURLを読み飛ばす" } },
    { kind: "msg", from: 2, to: 1, label: { en: "write the whole object back", ja: "オブジェクトをまるごと書き戻す" } },
    { kind: "note", on: 1, tone: "bad", label: { en: "photoURL is gone", ja: "photoURLが消える" } },
  ],
};

const avro: Diagram = {
  kind: "flow",
  caption: {
    en: "The producer writes amount and the new totalCents side by side, and every event carries the id of its schema. A reader such as the data lake fetches that writer's schema from the registry.",
    ja: "プロデューサは、amountと新しいtotalCentsを並べて書き、どのイベントも自分のスキーマのidを持ちます。データレイクのような読み手は、その書き手のスキーマをレジストリから取り寄せます。",
  },
  nodes: [
    { id: "reg", at: [1, 0], kind: "service", label: { en: "Schema registry", ja: "スキーマ レジストリ" }, detail: { en: "FULL_TRANSITIVE", ja: "FULL_TRANSITIVE" } },
    { id: "prod", at: [0, 1], kind: "service", label: { en: "Producer", ja: "プロデューサ" }, detail: { en: "writes amount and totalCents", ja: "amountとtotalCentsを書く" } },
    { id: "topic", at: [1, 1], kind: "queue", label: { en: "Order events", ja: "注文のイベント" }, detail: { en: "schema id in each", ja: "それぞれにスキーマid" } },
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
    en: "One current implementation builds every response. For a client pinned to an old version, change modules each undo one change, in order, until the response matches that version.",
    ja: "どのレスポンスも、今の実装1つが作ります。古い版に固定されたクライアントには、変更モジュールが1つずつ変更を戻し、その版の形になるまで順にさかのぼります。",
  },
  nodes: [
    { id: "impl", at: [0, 1], kind: "service", label: { en: "Current code", ja: "今の実装" }, detail: { en: "latest response shape", ja: "最新の形で返す" } },
    { id: "m1", at: [1, 0], kind: "service", label: { en: "Change module", ja: "変更モジュール" }, detail: { en: "undoes the newest change", ja: "最新の変更を戻す" } },
    { id: "m2", at: [2, 0], kind: "service", label: { en: "Change module", ja: "変更モジュール" }, detail: { en: "undoes the one before", ja: "その前の変更を戻す" } },
    { id: "old", at: [3, 0], kind: "client", label: { en: "Old app", ja: "古いアプリ" }, detail: { en: "pinned to an old version", ja: "古い版に固定" } },
    { id: "new", at: [3, 1], kind: "client", label: { en: "Current app", ja: "最新のアプリ" }, detail: { en: "latest version", ja: "最新の版" } },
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
      ja: "社内の300個のサービスが、HTTPの上でJSONを使って通信しています。呼び出しは毎秒約100万回で、本文は2 KBです。同僚がProtocol Buffersへの移行を提案しました。賛成か反対かを理由とともに述べ、進めるならどう展開するかも説明してください。",
    },
    diagram: protobuf,
    points: [
      {
        en: "Start with what costs money. 1 million calls of 2 KB is 2 GB a second on the network, plus the CPU to parse it. \\[10^6 \\text{ calls/s} \\times 2 \\text{ KB} = 2 \\text{ GB/s}\\] In the book's example, the values and their quotes take 34 of the 81 JSON bytes, so field names and punctuation take \\(81 - 34 = 47\\) bytes. Protocol Buffers encodes the whole record in 33 bytes. Measure your own bodies, because long string values shrink less.",
        ja: "まず、何にお金がかかっているかを見ます。2 KBの呼び出しが毎秒100万回なら、ネットワークを毎秒2 GBが流れ、その解析にCPUも使います。\\[10^6 \\text{ 回/秒} \\times 2 \\text{ KB} = 2 \\text{ GB/秒}\\] 本の例では、JSONの81バイトのうち、引用符を含めた値が34バイトなので、フィールド名と記号は \\(81 - 34 = 47\\) バイトです。Protocol Buffersなら、レコード全体で33バイトです。長い文字列の値はあまり小さくならないので、自分たちの本文で測ります。",
      },
      {
        en: "Compression closes part of the size gap, since repeated field names compress well. It costs CPU on both ends and does not remove the cost of parsing text.",
        ja: "圧縮すれば、大きさの差は一部縮まります。くり返し出てくるフィールド名はよく圧縮できるからです。ただし、両側でCPUを使いますし、文字を解析する手間は残ります。",
      },
      {
        en: "The stronger argument is the schema. It documents every message, generates client code, and lets a check such as buf breaking reject an incompatible change before deploy. JSON offers none of that unless you add JSON Schema or OpenAPI.",
        ja: "もっと強い理由はスキーマです。スキーマはすべてのメッセージの説明書になり、クライアントのコードを生成し、buf breakingのような検査で、互換性のない変更をデプロイ前にはじけます。JSONでは、JSON SchemaやOpenAPIを足さないかぎり、どれも手に入りません。",
      },
      {
        en: "JSON also has type gaps. JavaScript reads integers above \\(2^{53} - 1 \\approx 9 \\times 10^{15}\\) inexactly, which is why Twitter sends each 64-bit id a second time as a string. Binary data needs Base64, which turns every 3 bytes into 4 characters, so it grows by a third. \\[\\frac{4 \\text{ characters}}{3 \\text{ bytes}} = 1 + \\frac{1}{3}\\]",
        ja: "JSONには型の穴もあります。JavaScriptは \\(2^{53} - 1 \\approx 9 \\times 10^{15}\\) より大きい整数を正確に読めません。だからTwitterは、64ビットのidを文字列としてもう1回送っています。生のバイトはBase64にする必要があります。Base64は3バイトごとに4文字にするので、大きさが3分の1増えます。\\[\\frac{4 \\text{ 文字}}{3 \\text{ バイト}} = 1 + \\frac{1}{3}\\]",
      },
      {
        en: "Against it, binary bodies are hard to read in logs and with curl, and browsers and outside partners usually expect JSON. A common split keeps JSON at the public edge and uses Protocol Buffers between internal services.",
        ja: "反対の理由もあります。バイナリの本文はログやcurlでは読みにくく、ブラウザや社外の取引先はたいていJSONを期待します。よくある分け方は、外向きの窓口ではJSONを使い、社内のサービスのあいだではProtocol Buffersを使うことです。",
      },
      {
        en: "Roll it out one pair of services at a time. Servers accept both formats by content type, the busiest paths move first, and the migration stops where the savings no longer pay for the work.",
        ja: "移行は、サービスの組ごとに1つずつ進めます。サーバーはContent-Typeを見て両方の形式を受けつけ、いちばん忙しい経路から先に移し、得られる節約が手間に見合わなくなったところで止めます。",
      },
    ],
  },
  {
    question: {
      en: "Your team adds an optional photoURL field to user records in a shared database and rolls out the new code server by server. During the rollout, some users report that a photo they just set disappears a few minutes later. Nothing logs an error. What happened, and how do you prevent it?",
      ja: "あなたのチームは、共有のデータベースにある利用者のレコードに任意のフィールドphotoURLを足し、新しいコードを1台ずつ入れかえています。その途中で、設定したばかりの写真が数分後に消える、という報告が何人かの利用者から届きました。エラーはどこにも記録されていません。何が起きたのですか？どうすれば防げますか？",
    },
    diagram: writeBack,
    points: [
      {
        en: "An old server read a record that new code wrote and decoded it into its own user object. It changed another field, such as the last login time, and wrote the whole object back. Its object has no photoURL, so the field vanished. Chapter 4 describes this case.",
        ja: "古いサーバーが、新しいコードの書いたレコードを読み、自分の利用者オブジェクトにデコードしました。そして最終ログイン時刻のような別のフィールドを変え、オブジェクトをまるごと書き戻しました。そのオブジェクトにはphotoURLがないので、フィールドが消えたのです。第4章がこの場面を説明しています。",
      },
      {
        en: "The schema change itself was legal. Old code skipped the unknown field on read, as forward compatibility requires. The loss happened on the write back, which compatibility rules do not cover.",
        ja: "スキーマの変更そのものは正しいものでした。古いコードは、前方互換性のとおり、読むときに知らないフィールドを読み飛ばしました。消えたのは書き戻したときで、互換性の決まりはそこまでは扱いません。",
      },
      {
        en: "Make old code keep unknown fields. Proto3 has preserved unknown fields since Protocol Buffers 3.5 in most languages. Converting a message to JSON, or copying it field by field into a new object, still drops them.",
        ja: "古いコードに、知らないフィールドを残させます。Protocol Buffersのproto3は、3.5以降、ほとんどの言語で知らないフィールドを残します。ただし、メッセージをJSONに変えたり、フィールドを1つずつ新しいオブジェクトに写したりすると、やはり消えます。",
      },
      {
        en: "Write only the fields you changed. An UPDATE of one column, or $set in MongoDB, cannot erase a field the writer does not know about.",
        ja: "変えたフィールドだけを書きます。1列だけのUPDATEや、MongoDBの$setなら、書く側が知らないフィールドを消すことはありません。",
      },
      {
        en: "Order the rollout. First ship code that understands and keeps the field to every server, then turn on writes of it with a flag. Test by passing a record written by new code through old code and checking that every field survives.",
        ja: "展開の順番を決めます。まず、そのフィールドを理解して残すコードをすべてのサーバーに入れ、それからフラグでそのフィールドの書き込みを有効にします。新しいコードが書いたレコードを古いコードに通し、すべてのフィールドが残るかを確かめるテストも用意します。",
      },
    ],
  },
  {
    question: {
      en: "Order events go to Kafka in Avro, with a schema registry. 40 teams consume them, and a data lake keeps every event for 5 years. You need to rename amount to totalCents and change it from a float to an integer number of cents. How do you make this change?",
      ja: "注文のイベントをAvroでエンコードし、スキーマレジストリを使ってKafkaに送っています。40のチームがそれを読み、データレイクはすべてのイベントを5年間保存します。amountというフィールドの名前をtotalCentsに変え、型も浮動小数点数から、セント単位の整数に変える必要があります。どう変更しますか？",
    },
    diagram: avro,
    points: [
      {
        en: "Do not change the field in place. Avro promotes an int to a long, float or double, but never a float to an int, so a reader with the new type fails on every old event. Add a new long field, totalCents, with a default, and keep writing amount beside it for a while.",
        ja: "フィールドをその場で変えてはいけません。Avroはintをlong、float、doubleへ広げられますが、floatをintにはできません。新しい型の読み手は、古いイベントをすべて読めなくなります。既定値つきのlongのフィールドtotalCentsを新しく足し、しばらくはamountも並べて書きつづけます。",
      },
      {
        en: "Avro matches fields by name, so a rename needs an alias in the reader's schema, and even then it is backward compatible only. An old reader that expects amount fails on new events, or silently reads the default if amount had one.",
        ja: "Avroはフィールドを名前で照らし合わせるので、名前を変えるには読む側のスキーマに別名（エイリアス）が必要で、それでも後方互換性しかありません。amountを期待する古い読み手は、新しいイベントを読めないか、amountに既定値があれば、黙ってその既定値を読みます。",
      },
      {
        en: "Choose the compatibility mode from who upgrades first. The registry's default, BACKWARD, assumes consumers upgrade before producers. With 40 teams on their own schedules, some consumers will upgrade after the producer, so the change must also be forward compatible. The lake needs all 5 years of versions readable, and FULL_TRANSITIVE checks both against every registered version.",
        ja: "どちらが先にアップグレードするかで、互換性のモードを選びます。レジストリの初期設定のBACKWARDは、コンシューマがプロデューサより先にアップグレードすることを前提にしています。40のチームがそれぞれの都合で動くなら、プロデューサより後にアップグレードするコンシューマが出るので、前方互換性も必要です。データレイクでは5年分のすべての版が読めなければなりません。FULL_TRANSITIVEは、登録されたすべての版に対して、その両方を検査します。",
      },
      {
        en: "Each message carries the id of the schema it was written with. A consumer fetches that writer's schema from the registry and resolves it against its own, so old events stay readable as long as the registry keeps every version.",
        ja: "どのメッセージも、書いたときのスキーマのidを持っています。コンシューマは、レジストリからその書き手のスキーマを取り寄せ、自分のスキーマと照らし合わせます。だから、レジストリがすべての版を持っているかぎり、古いイベントも読めます。",
      },
      {
        en: "The float was the first bug. A binary float cannot hold 0.10 exactly, so sums of prices drift by fractions of a cent. Integer cents, or Avro's decimal logical type, avoid this.",
        ja: "そもそも浮動小数点数が最初のバグでした。2進数の浮動小数点数は0.10を正確に持てないので、価格を足していくと1セント未満の誤差がたまります。セント単位の整数か、Avroのdecimal論理型を使えば避けられます。",
      },
      {
        en: "Finish the migration. Track which consumers still read amount, and stop writing it only when none do. Never reuse the name amount later for a different type.",
        ja: "移行を最後まで終わらせます。どのコンシューマがまだamountを読んでいるかを追い、だれも読まなくなってから書くのをやめます。あとでamountという名前を別の型に使いまわすことは、決してしません。",
      },
    ],
  },
  {
    question: {
      en: "Your public API serves mobile apps, and old app versions stay installed for years. You need to change the shape of a response that every version reads. How do you evolve the API without breaking old clients?",
      ja: "あなたの公開APIはモバイルアプリに使われていて、古い版のアプリが何年も使われつづけます。すべての版が読むレスポンスの形を変える必要があります。古いクライアントを壊さずに、APIをどう進化させますか？",
    },
    diagram: versions,
    points: [
      {
        en: "Servers upgrade first and clients later, some of them never. So requests need backward compatibility, because new servers must accept what old clients send. Responses need forward compatibility, because old clients must cope with fields they have never seen. Chapter 4 makes this point about RPC.",
        ja: "サーバーが先にアップグレードし、クライアントはあとでアップグレードします。アップグレードしないクライアントもあります。だからリクエストには後方互換性が必要です。新しいサーバーは、古いクライアントが送るものを受けつけなければならないからです。レスポンスには前方互換性が必要です。古いクライアントは、見たことのないフィールドに対処しなければならないからです。第4章は、RPCについてこの点を述べています。",
      },
      {
        en: "Adding a response field is safe only if old clients ignore unknown fields. A new enum value is the usual trap. A client that handles only the values it knows may crash on a new one, so every client needs a fallback for unknown values from its first release.",
        ja: "レスポンスにフィールドを足しても安全なのは、古いクライアントが知らないフィールドを無視するときだけです。よくある落とし穴は、列挙型に新しい値を足すことです。知っている値だけを場合分けするクライアントは、新しい値で落ちることがあります。だから、どのクライアントにも、最初のリリースから、知らない値のときの処理を入れておきます。",
      },
      {
        en: "A change that old clients cannot absorb needs a new version. Put the version in the URL or a header, or store it per client. Stripe pins each account to the API version current at its first request and lets one request override it with the Stripe-Version header.",
        ja: "古いクライアントが受け止められない変更には、新しい版が必要です。版はURLかヘッダーに入れるか、クライアントごとにサーバーで覚えます。Stripeは、各アカウントを最初のリクエストのときの最新のAPIの版に固定し、Stripe-Versionヘッダーで1回のリクエストだけ別の版を選べるようにしています。",
      },
      {
        en: "Keep one current implementation and transform its responses backward. Stripe describes version change modules that each undo one change, applied in order until the response matches the client's version (Stripe engineering blog, 2017).",
        ja: "今の実装を1つだけ持ち、そのレスポンスを古い形に変換します。Stripeは、変更を1つずつ元に戻すモジュールを順に適用し、レスポンスがクライアントの版に合うまでさかのぼる方法を紹介しています（Stripeの技術ブログ、2017年）。",
      },
      {
        en: "Measure traffic by client version. Retire an old shape only when its share is near zero, and keep a minimum supported app version as the last resort, because a forced upgrade costs you users.",
        ja: "クライアントの版ごとにトラフィックを測ります。古い形をやめるのは、その割合がほぼ0になってからです。最後の手段として、サポートする最低の版を決めておきます。アップグレードを強制すると、利用者が離れるからです。",
      },
    ],
  },
];
