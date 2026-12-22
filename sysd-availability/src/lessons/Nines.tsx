import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { HoldDown } from "./nines/HoldDown";
import { NinesLadder } from "./nines/NinesLadder";
import { YearGrid } from "./nines/YearGrid";
import "./Nines.css";

export default function NinesLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              Engineers often describe availability by counting its nines. 99.9% is <strong>three nines</strong>, and
              99.999% is <strong>five nines</strong>. The numbers look almost the same, but each extra nine cuts the
              allowed downtime to a tenth.
            </>
          }
          ja={
            <>
              エンジニアは、可用性を「9」の数で表すことがよくあります。99.9%は<strong>スリーナイン</strong>、99.999%は
              <strong>ファイブナイン</strong>
              と呼ばれます。数字はほとんど同じに見えますが、9が1つ増えるたびに、止まってよい時間は前の10分の1になります。
            </>
          }
        />
      </p>

      <h2>
        <T en="Each nine divides the downtime by 10" ja="9が1つ増えると、停止時間は10分の1" />
      </h2>
      <p>
        <T
          en={
            <>
              A year of 365 days has 525,600 minutes. A service that promises 99.9% may be down 0.1% of that time, which
              is about 526 minutes, or 8.8 hours. A service that promises 99.99% may be down only 0.01%, which is about 53
              minutes. The same rule works for a month, a week, or a day.
            </>
          }
          ja={
            <>
              1年を365日とすると、1年は525,600分です。99.9%を約束するサービスは、その0.1%、つまり約526分（8.8時間）まで止まってよいことになります。99.99%を約束するなら、止まってよいのは0.01%だけで、約53分です。1か月でも1週間でも1日でも、同じように計算できます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "The nines ladder", ja: "「9」のはしご" }}
        hint={{
          en: "Switch between per year and per day, then click a rung to read all four numbers for it.",
          ja: "「1年あたり」と「1日あたり」を切りかえてみましょう。段をクリックすると、その段の4つの期間すべての数字が出ます。",
        }}
      >
        <NinesLadder />
      </Stage>

      <h2>
        <T en="Where did the downtime go?" ja="停止時間はどこにある？" />
      </h2>
      <p>
        <T
          en={
            <>
              Draw a year as 365 squares, one for each day. Then add up all of the year's allowed downtime and paint it
              at the very start of January 1. At 99%, the paint covers more than three whole days. At 99.999%,
              it is a sliver of one square, too thin to see until you zoom in.
            </>
          }
          ja={
            <>
              1日を1マスとして、1年を365個のマスで表してみましょう。その年に止まってよい時間をすべて足し合わせ、1月1日のいちばん最初からまとめてぬっていきます。99%なら、ぬられる部分はまる3日分を超えます。99.999%なら、ぬられるのは1マスのほんのわずかで、拡大しないと見えません。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "A year of downtime, painted at the start", ja: "1年分の停止時間を、最初にまとめてぬる" }}
        hint={{
          en: "Pick 99.999%, then zoom in step by step until you can see the red.",
          ja: "99.999%を選んでから、赤い部分が見えるまで1段ずつ拡大してみましょう。",
        }}
      >
        <YearGrid />
      </Stage>

      <h2>
        <T en="Feel one day's allowed downtime" ja="1日に止まってよい時間を体感する" />
      </h2>
      <p>
        <T
          en={
            <>
              Suppose each promise were checked every day. A one-nine service could be down for 2.4 hours a day. A
              five-nines service could be down for less than one second. Hold the button below to take the service down,
              and watch which promises break first.
            </>
          }
          ja={
            <>
              それぞれの約束を、毎日チェックするとしましょう。ワンナインのサービスなら、1日に2.4時間まで止まってもかまいません。ファイブナインのサービスが止まってよいのは、1日に1秒もありません。下のボタンを長押ししてサービスを止め、どの約束から守れなくなるかを見てみましょう。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "How long can you be down today?", ja: "今日はどれだけ止まってよい？" }}
        hint={{
          en: "Hold the button for about one second, and five nines breaks. Then start a new day and try to keep four nines.",
          ja: "ボタンを1秒ほど押し続けると、ファイブナインの約束は守れなくなります。次に新しい1日を始めて、フォーナインを守れるか試してみましょう。",
        }}
      >
        <HoldDown />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Google's book <em>Site Reliability Engineering</em> warns that "an incremental improvement in reliability
                may cost 100x more than the previous increment." It also points out that a person whose phone works 99% of
                the time cannot tell a 99.99% service from a 99.999% one. So teams pick the number their users need, not
                the biggest number they can write.
              </>
            }
            ja={
              <>
                Googleの本『Site Reliability
                Engineering』は、「信頼性を一段上げるには、その前の一段の100倍の費用がかかることもある」と書いています。さらに、99%の時間しか動かないスマートフォンを使っている人には、99.99%のサービスと99.999%のサービスの区別がつかない、とも指摘しています。だからチームは、できるだけ大きな数ではなく、ユーザーが必要とする数を目標に選びます。
              </>
            }
          />
        </p>
      </Callout>
      <p>
        <T
          en={
            <>
              More nines need more spare equipment. A data center that must stay up through a power cut keeps rooms of
              batteries and its own diesel generators.
            </>
          }
          ja={
            <>
              9を増やすほど、予備の設備がたくさん必要になります。停電のあいだも止まってはいけないデータセンターは、電池をずらりと並べた部屋と、自前のディーゼル発電機を備えています。
            </>
          }
        />
      </p>
      <RealPhotos ids={["backup-batteries", "backup-generator"]} />
    </MotionConfig>
  );
}
