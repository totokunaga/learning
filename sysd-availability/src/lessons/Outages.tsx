import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { IncidentTimeline } from "./outages/IncidentTimeline";
import { BlastRadius } from "./outages/BlastRadius";
import "./Outages.css";

export default function OutagesLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The first three lessons measured downtime with numbers. This lesson looks at three real outages at large
              companies. Each one began with one small action. Each one stopped the work or plans of many people who never
              used the broken part directly.
            </>
          }
          ja={
            <>
              ここまでの3つのレッスンでは、停止時間を数字で測りました。このレッスンでは、大きな会社で実際に起きた3つの障害を見ます。どれも小さな1つの操作から始まりました。そしてどれも、壊れた部品を直接は使っていないたくさんの人の仕事や予定を止めました。
            </>
          }
        />
      </p>

      <h2>
        <T en="Three outages, step by step" ja="3つの障害を一歩ずつ" />
      </h2>
      <p>
        <T
          en={
            <>
              In 2017 a typo broke Amazon's file storage service, S3, for about four hours. In 2021 a maintenance command
              made Facebook, Instagram, and WhatsApp vanish from the internet for about six hours. In 2024 one bad file
              from the security company CrowdStrike crashed millions of Windows computers.
            </>
          }
          ja={
            <>
              2017年には、入力ミスがAmazonのファイル保存サービスS3を約4時間止めました。2021年には、保守のコマンドでFacebook、Instagram、WhatsAppが約6時間インターネットから消えました。2024年には、セキュリティ会社CrowdStrikeの1つの悪いファイルが、何百万台ものWindowsのコンピュータを止めました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              After each outage, the company published a report of what went wrong. Engineers call such a report a{" "}
              <strong>postmortem</strong>. The steps below follow those reports. Each step causes the next one.
            </>
          }
          ja={
            <>
              どの会社も、障害のあとで何が起きたかの報告を公開しました。こうした報告を<strong>ポストモーテム</strong>
              （事後検証）と呼びます。下のステップは、その報告にそって並んでいます。それぞれのステップが、次のステップを引き起こします。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Three outages as chains of events", ja: "出来事の連鎖として見る3つの障害" }}
        hint={{
          en: "Pick an outage and press Next, or drag the slider. Before each step, guess what the last one caused.",
          ja: "障害を1つ選んで「次へ」を押すか、スライダーを動かしましょう。次を開く前に、いまの出来事が何を引き起こすか予想してみましょう。",
        }}
      >
        <IncidentTimeline />
      </Stage>
      <RealPhotos ids={["outage-lga-bsod", "outage-bali-queue"]} />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                During the S3 outage, AWS could not mark S3 as down on its own status page. The tool that updates the
                page kept its files in S3. Until 11:37 AM, AWS posted updates on Twitter instead. Afterward it moved the
                tool so that it runs in more than one region.
              </>
            }
            ja={
              <>
                S3の障害のあいだ、AWSは自社の状況ページに「S3が止まっている」と表示できませんでした。ページを更新するツールが、自分のファイルをS3に置いていたからです。午前11時37分まで、AWSはかわりにTwitterで状況を知らせました。その後AWSは、このツールが複数のリージョンで動くように変えました。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="One broken part, many people affected" ja="壊れた部品は1つ、困った人はおおぜい" />
      </h2>
      <p>
        <T
          en={
            <>
              These outages reached so far because many services relied on the same part. Many companies keep their
              files in S3. All of Facebook's apps share one backbone network. Many companies ran the same CrowdStrike
              software on their computers. Engineers call everything that one failure reaches its{" "}
              <strong>blast radius</strong>. The more things depend on a part, the larger its blast radius.
            </>
          }
          ja={
            <>
              これらの障害がここまで広がったのは、たくさんのサービスが同じ部品に頼っていたからです。多くの会社がS3にファイルを置いています。Facebookのアプリは、どれも1つのバックボーンネットワークを共有しています。多くの会社が、同じCrowdStrikeのソフトをコンピュータで動かしていました。1つの故障が届く範囲全体を、エンジニアは
              <strong>影響範囲</strong>（ブラストラディウス）と呼びます。部品に頼るものが多いほど、影響範囲は大きくなります。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "How far does one failure reach?", ja: "1つの故障はどこまで届くか" }}
        hint={{
          en: "Break Chat and count the unhappy faces. Fix it, then break Storage. Then try DNS.",
          ja: "「チャット」を壊して、困った顔を数えましょう。直してから「ストレージ」を壊してみましょう。次は「DNS」です。",
        }}
      >
        <BlastRadius />
      </Stage>
      <RealPhotos ids={["outage-bank-closed", "outage-checkout"]} />
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                In all three outages, the part that someone changed was hidden from users. People saw only the websites,
                apps, and check-in desks that depended on it. When you design a system, list the parts that many others
                depend on. Those are the parts to change most carefully.
              </>
            }
            ja={
              <>
                3つの障害のどれでも、だれかが変更した部品は、ユーザーからは見えないところにありました。人々に見えたのは、それに頼っていたウェブサイトやアプリやチェックインカウンターだけです。システムを設計するときは、ほかの多くのものが頼っている部品を書き出しましょう。いちばん慎重に変更すべきなのは、その部品です。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="What it cost" ja="どれだけの損失だったか" />
      </h2>
      <p>
        <T
          en={
            <>
              Companies rarely publish what an outage cost them, so estimates vary widely. Delta Air Lines reported that
              the CrowdStrike outage cut its revenue by about $380 million and added about $170 million in costs. The
              insurer Parametrix estimated that the 500 largest US companies, not counting Microsoft, lost about $5.4
              billion. These numbers count different things, and neither one counts the hours that travelers spent
              waiting.
            </>
          }
          ja={
            <>
              障害でいくら失ったかを会社が公表することはあまりないので、推計は大きくばらつきます。デルタ航空は、CrowdStrikeの障害で売上が約3億8,000万ドル減り、費用が約1億7,000万ドル増えたと報告しました。保険会社のParametrixは、Microsoftを除くアメリカの大企業500社の損失を約54億ドルと推計しました。この2つの数字は数えているものがちがいます。そしてどちらも、旅行者が待たされた時間は数えていません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Compare these outages with the yearly budgets from lesson 2. A service that promises 99.9% may be down
              about 8.8 hours in a year. Facebook's outage used about two thirds of that in one day.
            </>
          }
          ja={
            <>
              レッスン2で見た1年分の停止時間とくらべてみましょう。99.9%を約束するサービスが1年に止まってよいのは約8.8時間です。Facebookの障害は、その約3分の2を1日で使いきりました。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
