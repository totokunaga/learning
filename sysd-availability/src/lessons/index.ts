import type { Lesson } from "./types";
import WhatIsLesson from "./WhatIs";
import NinesLesson from "./Nines";
import MeasureLesson from "./Measure";
import OutagesLesson from "./Outages";
import FailuresLesson from "./Failures";
import RedundancyLesson from "./Redundancy";
import ReplicationLesson from "./Replication";
import DegradeLesson from "./Degrade";
import PracticeLesson from "./Practice";

export const lessons: readonly Lesson[] = [
  {
    id: "what-is",
    title: { en: "What availability means", ja: "可用性とは" },
    tagline: { en: "Is the service there when you need it?", ja: "使いたいときに、使えるか" },
    icon: "🟢",
    Body: WhatIsLesson,
    quiz: {
      question: {
        en: "A shop's website worked for 23 of the 24 hours yesterday. What was its availability for the day?",
        ja: "あるお店のウェブサイトは、昨日の24時間のうち23時間動いていました。この日の可用性はいくつでしょう？",
      },
      choices: [
        { en: "23%", ja: "23%" },
        { en: "About 95.8%", ja: "約95.8%" },
        { en: "99.9%", ja: "99.9%" },
        { en: "100%, because it works right now", ja: "いま動いているので100%" },
      ],
      answer: 1,
      explanation: {
        en: "Availability is the time the service worked divided by the total time. 23 ÷ 24 is about 0.958, or 95.8%. Whether it works right now says nothing about the rest of the day.",
        ja: "可用性は、サービスが動いていた時間を全体の時間で割ったものです。23 ÷ 24 は約0.958、つまり95.8%です。いま動いているかどうかだけでは、ほかの時間のことはわかりません。",
      },
    },
  },
  {
    id: "nines",
    title: { en: "Counting the nines", ja: "「9」の数で測る" },
    tagline: { en: "Why 99.9% and 99.99% are very different promises", ja: "99.9%と99.99%では、約束の重さがまるでちがう" },
    icon: "9️⃣",
    Body: NinesLesson,
    quiz: {
      question: {
        en: "A service promises 99.99% availability over a year. About how much downtime does that allow?",
        ja: "あるサービスが、1年あたり99.99%の可用性を約束しています。1年に止まってよい時間は、およそどれくらいでしょう？",
      },
      choices: [
        { en: "About 8.8 hours", ja: "約8.8時間" },
        { en: "About 53 minutes", ja: "約53分" },
        { en: "About 5 minutes", ja: "約5分" },
        { en: "None at all", ja: "まったくなし" },
      ],
      answer: 1,
      explanation: {
        en: "A year has 525,600 minutes. 0.01% of that is about 52.6 minutes. Each extra nine divides the allowed downtime by 10, so 99.9% allows about 8.8 hours and 99.999% about 5 minutes.",
        ja: "1年は525,600分です。その0.01%は約52.6分です。9が1つ増えるたびに、止まってよい時間は10分の1になります。99.9%なら約8.8時間、99.999%なら約5分です。",
      },
    },
  },
  {
    id: "measure",
    title: { en: "Measuring and promising uptime", ja: "稼働を測り、約束する" },
    tagline: { en: "MTBF, MTTR, SLOs, and the error budget", ja: "MTBF、MTTR、SLO、そしてエラーバジェット" },
    icon: "📏",
    Body: MeasureLesson,
    quiz: {
      question: {
        en: "A server fails on average every 999 hours, and each repair takes 1 hour. What is its availability?",
        ja: "あるサーバーは平均999時間ごとに故障し、修理に毎回1時間かかります。可用性はいくつでしょう？",
      },
      choices: [
        { en: "99%", ja: "99%" },
        { en: "99.9%", ja: "99.9%" },
        { en: "99.99%", ja: "99.99%" },
        { en: "0.1%", ja: "0.1%" },
      ],
      answer: 1,
      explanation: {
        en: "Availability = MTBF ÷ (MTBF + MTTR) = 999 ÷ 1000 = 99.9%. Repairing twice as fast or failing half as often would each raise it to about 99.95%.",
        ja: "可用性 = MTBF ÷ (MTBF + MTTR) = 999 ÷ 1000 = 99.9%です。修理を2倍速くしても、故障の回数を半分にしても、可用性は約99.95%に上がります。",
      },
    },
  },
  {
    id: "outages",
    title: { en: "When big services go down", ja: "大きなサービスが止まったとき" },
    tagline: { en: "Three real outages and what they cost", ja: "実際に起きた3つの障害と、その影響" },
    icon: "🚨",
    Body: OutagesLesson,
    quiz: {
      question: {
        en: "On 4 October 2021, Facebook, Instagram, and WhatsApp were offline for about six hours. What started it?",
        ja: "2021年10月4日、Facebook、Instagram、WhatsAppが約6時間使えなくなりました。きっかけは何だったでしょう？",
      },
      choices: [
        { en: "A cyberattack from outside the company", ja: "社外からのサイバー攻撃" },
        {
          en: "A maintenance command that cut the links between Facebook's data centers",
          ja: "保守作業のコマンドが、Facebookのデータセンター同士をつなぐ回線を切ったこと",
        },
        { en: "A power cut at one data center", ja: "1つのデータセンターの停電" },
        { en: "Too many people logging in at once", ja: "同時にログインする人が多すぎたこと" },
      ],
      answer: 1,
      explanation: {
        en: "Facebook's engineers reported that a routine maintenance command disconnected their backbone network. Their DNS servers then stopped announcing their routes, so the rest of the internet could not find Facebook at all. The tools engineers needed to fix it ran on that same network.",
        ja: "Facebookのエンジニアの報告によると、定期保守のコマンドがバックボーンネットワークを切断しました。するとDNSサーバーが経路の通知をやめ、インターネットのほかの場所からFacebookがまったく見つからなくなりました。復旧に使うツールも、同じネットワークに頼っていました。",
      },
    },
  },
  {
    id: "failures",
    title: { en: "Why systems fail", ja: "システムが止まる理由" },
    tagline: { en: "Every part you depend on can break", ja: "頼っている部品は、どれも壊れうる" },
    icon: "🧩",
    Body: FailuresLesson,
    quiz: {
      question: {
        en: "A web page needs three services in a row, and each is 99% available. About how available is the page?",
        ja: "あるウェブページを表示するには、3つのサービスがすべて必要です。どのサービスも可用性は99%です。ページ全体の可用性は、およそいくつでしょう？",
      },
      choices: [
        { en: "99%", ja: "99%" },
        { en: "About 97%", ja: "約97%" },
        { en: "99.9999%", ja: "99.9999%" },
        { en: "33%", ja: "33%" },
      ],
      answer: 1,
      explanation: {
        en: "The page works only when all three services work, so the chances multiply. 0.99 × 0.99 × 0.99 is about 0.970. Each part you add in a chain lowers the total.",
        ja: "ページが動くのは3つのサービスがすべて動いているときだけなので、確率をかけ算します。0.99 × 0.99 × 0.99 は約0.970です。鎖のようにつなぐ部品が増えるほど、全体の可用性は下がります。",
      },
    },
  },
  {
    id: "redundancy",
    title: { en: "Redundancy: a spare that takes over", ja: "冗長化：代わりが引き継ぐ" },
    tagline: { en: "Load balancers, health checks, and failover", ja: "ロードバランサ、ヘルスチェック、フェイルオーバー" },
    icon: "👯",
    Body: RedundancyLesson,
    quiz: {
      question: {
        en: "Two servers, each 99% available and failing independently, sit behind a load balancer that never fails. How available is the service?",
        ja: "可用性99%のサーバーが2台、故障しないロードバランサの後ろに並んでいます。2台の故障は、互いに関係なく起きるものとします。サービスの可用性はいくつでしょう？",
      },
      choices: [
        { en: "98%", ja: "98%" },
        { en: "99%", ja: "99%" },
        { en: "99.99%", ja: "99.99%" },
        { en: "100%", ja: "100%" },
      ],
      answer: 2,
      explanation: {
        en: "The service fails only when both servers are down at the same time. That chance is 0.01 × 0.01 = 0.0001, so availability is 99.99%. Real servers often fail together, so the real number is lower.",
        ja: "サービスが止まるのは、2台が同時に止まったときだけです。その確率は 0.01 × 0.01 = 0.0001 なので、可用性は99.99%です。実際のサーバーは同時に故障することも多いので、本当の値はこれより低くなります。",
      },
    },
  },
  {
    id: "replication",
    title: { en: "Copies in many places", ja: "いくつもの場所にコピーを置く" },
    tagline: { en: "Replication, availability zones, and regions", ja: "レプリケーション、アベイラビリティゾーン、リージョン" },
    icon: "🌏",
    Body: ReplicationLesson,
    quiz: {
      question: {
        en: "Why do cloud providers keep copies in separate availability zones instead of in two racks of one building?",
        ja: "クラウド事業者がコピーを、同じ建物の2つのラックではなく、別々のアベイラビリティゾーンに置くのはなぜでしょう？",
      },
      choices: [
        { en: "Separate buildings make the data load faster", ja: "建物を分けるとデータの読み込みが速くなるから" },
        {
          en: "A fire, flood, or power cut in one building would take down both racks at once",
          ja: "1つの建物で火事・洪水・停電が起きると、2つのラックが同時に止まるから",
        },
        { en: "It is cheaper to run two buildings", ja: "建物を2つ使うほうが安いから" },
        { en: "Laws require exactly two copies", ja: "コピーをちょうど2つ置くことが法律で決まっているから" },
      ],
      answer: 1,
      explanation: {
        en: "A spare helps only if it does not fail for the same reason at the same time. Zones have separate power, cooling, and networking, so one event rarely hits two zones.",
        ja: "予備が役に立つのは、同じ原因で同時に故障しないときだけです。ゾーンごとに電源・冷却・ネットワークが分かれているので、1つの出来事で2つのゾーンが止まることはめったにありません。",
      },
    },
  },
  {
    id: "degrade",
    title: { en: "Failing gracefully", ja: "上手に失敗する" },
    tagline: { en: "Timeouts, retries, backoff, and circuit breakers", ja: "タイムアウト、リトライ、バックオフ、サーキットブレーカー" },
    icon: "🪂",
    Body: DegradeLesson,
    quiz: {
      question: {
        en: "Why do clients add a random delay, called jitter, before they retry a failed request?",
        ja: "失敗したリクエストをやり直す前に、クライアントがジッターと呼ばれるランダムな待ち時間を加えるのはなぜでしょう？",
      },
      choices: [
        { en: "To make the request more secure", ja: "リクエストを安全にするため" },
        {
          en: "So that thousands of clients do not all retry at the same moment and overload the server again",
          ja: "何千ものクライアントが一斉にやり直して、サーバーをまた過負荷にしないため",
        },
        { en: "To save battery on the phone", ja: "スマートフォンの電池を節約するため" },
        { en: "Because computers cannot keep exact time", ja: "コンピュータは正確な時間を測れないから" },
      ],
      answer: 1,
      explanation: {
        en: "When a server recovers, every client that failed is waiting to retry. With the same delay they all arrive together and knock it over again. Random delays spread the retries out.",
        ja: "サーバーが復旧したとき、失敗したクライアントはみんなやり直しを待っています。待ち時間が全員同じだと一度に押し寄せ、サーバーはまた倒れてしまいます。ランダムな待ち時間を加えると、やり直すタイミングがばらけます。",
      },
    },
  },
  {
    id: "practice",
    title: { en: "Change safely, practice failure", ja: "安全に変え、失敗を練習する" },
    tagline: { en: "Canary releases, monitoring, and chaos engineering", ja: "カナリアリリース、監視、カオスエンジニアリング" },
    icon: "🐤",
    Body: PracticeLesson,
    quiz: {
      question: {
        en: "A team ships an update to 1% of its servers first and watches the error rate before it goes further. What is this called?",
        ja: "あるチームは、更新をまずサーバーの1%だけに配り、エラー率を見てから先へ進めます。この方法を何と呼ぶでしょう？",
      },
      choices: [
        { en: "A canary release", ja: "カナリアリリース" },
        { en: "A backup", ja: "バックアップ" },
        { en: "A load balancer", ja: "ロードバランサ" },
        { en: "A postmortem", ja: "ポストモーテム" },
      ],
      answer: 0,
      explanation: {
        en: "Coal miners once carried canaries underground because the birds showed signs of poison gas before people did. A canary release lets a small group of servers show a bad update before it reaches everyone.",
        ja: "かつて炭鉱の作業員は、有毒ガスに人より先に反応するカナリアを連れて地下に入りました。カナリアリリースでは、少数のサーバーで不具合のある更新を先に見つけ、全員に届く前に止めます。",
      },
    },
  },
];
