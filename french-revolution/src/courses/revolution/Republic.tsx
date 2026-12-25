import { MotionConfig } from "motion/react";
import { T } from "../../i18n";
import { Callout, Stage } from "../../components/ui";
import { Cast } from "../../components/Cast";
import { EventAtlas } from "../../components/EventAtlas";
import { RealPhotos } from "../../components/RealPhotos";
import { Who } from "../../components/Who";
import { FRANCE } from "../../geo/views";
import { CalendarDial } from "./republic/CalendarDial";
import { RollCall } from "./republic/RollCall";
import { SPRING_1793 } from "./republic/spring1793";
import "./Republic.css";

export default function RepublicLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              On 20 September 1792, the day of Valmy, a new assembly met in Paris: the <strong>National Convention</strong>.
              Its 749 deputies had been elected in two stages by almost all adult men, the first such vote in France,
              although most men stayed home. On 21 September the Convention abolished the monarchy, and the next day it
              began to date its decrees from Year I of the Republic. It now had to decide three things: what to do with the
              king, how to fight a war that kept growing, and who spoke for the people, the Convention or the crowds of
              Paris.
            </>
          }
          ja={
            <>
              ヴァルミーの戦いと同じ1792年9月20日、パリで新しい議会が開かれました。<strong>国民公会</strong>
              です。749人の議員は、ほぼすべての成人男性による2段階の選挙で選ばれていました。このような選挙はフランスで初めてでしたが、多くの男性は投票に行きませんでした。9月21日、国民公会は王政を廃止し、翌日からは共和国の第1年として法令に日付をつけはじめました。国民公会は3つのことを決めなければなりませんでした。国王をどうするか、広がりつづける戦争をどう戦うか、そして人民を代表するのは国民公会なのか、パリの群衆なのか、です。
            </>
          }
        />
      </p>

      <Cast ids={["louis-xvi", "saint-just", "robespierre", "danton", "marat", "brissot", "madame-roland", "condorcet", "philippe-egalite", "dumouriez"]} />

      <h2>
        <T en="The Mountain, the Gironde, and Year I" ja="山岳派、ジロンド派、そして第1年" />
      </h2>
      <p>
        <T
          en={
            <>
              The deputies sat on rising tiers. <Who id="robespierre">Robespierre</Who>, <Who id="danton">Danton</Who>, <Who id="marat">Marat</Who>, and most of the deputies for Paris took the high
              benches on the left, so they were called the <strong>Mountain</strong>. Facing them were <Who id="brissot">Brissot</Who>'s friends,
              the Girondins, who met at the home of <Who id="madame-roland">Madame Roland</Who>. The deputies in between were called the{" "}
              <strong>Plain</strong>. There were no party lists, so historians count the groups differently. Alison Patrick
              counted about 300 deputies with the Mountain and 178 with the Girondins, which left the Plain to decide most
              votes.
            </>
          }
          ja={
            <>
              議員たちは階段状の席に座りました。<Who id="robespierre">ロベスピエール</Who>、<Who id="danton">ダントン</Who>、<Who id="marat">マラ</Who>、そしてパリ選出の議員の多くは左側の高い席に座ったので、
              <strong>山岳派</strong>
              とよばれました。その向かいには、<Who id="madame-roland">ロラン夫人</Who>の家に集まる<Who id="brissot">ブリソ</Who>の仲間、ジロンド派がいました。そのあいだに座った議員たちは
              <strong>平原派</strong>
              とよばれました。党の名簿はなかったので、歴史家によってグループの数え方はちがいます。アリソン・パトリックの数えたところでは、山岳派は約300人、ジロンド派は178人で、多くの採決は平原派しだいでした。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A new era needed a new calendar. In October 1793 the Convention adopted one drawn up by a committee led by
              the mathematician <Who id="romme">Gilbert Romme</Who>, with month names by the poet <Who id="fabre-deglantine">Fabre d'Églantine</Who>. Its years counted from 22 September 1792. Each
              of its twelve months had 30 days, in three weeks of ten days called <strong>décades</strong>, and five or six
              extra days closed the year. The months were named after the weather and the work of the farm, and the
              calendar left out Sundays and saints' days on purpose. France used it until 1806.
            </>
          }
          ja={
            <>
              新しい時代には新しい暦が必要だと考えられました。1793年10月、国民公会は、数学者<Who id="romme">ジルベール・ロンム</Who>を中心とする委員会がつくり、詩人<Who id="fabre-deglantine">ファーブル・デグランティーヌ</Who>が月の名前をつけた暦を採用しました。年は1792年9月22日から数えます。12の月はどれも30日で、10日ずつの3つの週に分かれ、この10日を
              <strong>デカード</strong>
              とよびました。年の終わりには5日か6日の追加の日が置かれました。月の名前は天気や農作業からとられ、日曜日や聖人の祝日はわざと外されました。フランスはこの暦を1806年まで使いました。
            </>
          }
        />
      </p>

      <CalendarDial />
      <RealPhotos ids={["calendar-debucourt"]} />

      <h2>
        <T en="Can a king be put on trial?" ja="国王を裁判にかけられるのか" />
      </h2>
      <p>
        <T
          en={
            <>
              The constitution of 1791 said the king's person was inviolable. The worst it allowed was to remove him from
              the throne, and that had already happened. On 13 November 1792 <Who id="saint-just">Louis Antoine de Saint-Just</Who>, 25 years old,
              told the Convention that Louis should not be tried at all, but fought as an enemy, because no one can reign
              innocently. A week later a locksmith showed a minister a hidden iron chest in the walls of the Tuileries. Its
              papers showed that the king had paid for secret advice, including from <Who id="mirabeau">Mirabeau</Who>, the great speaker of 1789.
            </>
          }
          ja={
            <>
              1791年の憲法は、国王の身体は不可侵だと定めていました。許されたいちばん重い処分は王位から退けることで、それはもう行われていました。1792年11月13日、25歳の<Who id="saint-just">ルイ・アントワーヌ・ド・サン＝ジュスト</Who>は、ルイを裁判にかける必要はなく、敵として戦うべきだと国民公会で述べました。罪なく王として治めることはできない、というのです。その1週間後、1人の錠前師が、テュイルリー宮殿の壁に隠された鉄の戸棚を大臣に教えました。中の書類から、国王が1789年の名演説家<Who id="mirabeau">ミラボー</Who>などに金をはらって、ひそかに助言を受けていたことがわかりました。
            </>
          }
        />
      </p>
      <RealPhotos ids={["armoire-de-fer"]} />
      <p>
        <T
          en={
            <>
              The trial opened on 11 December. Louis answered the charges himself, and three lawyers defended him. In
              January the deputies voted four times by roll call. One by one, each climbed to the rostrum and gave his vote
              aloud, often with a short speech, while the public galleries watched. The vote on the penalty alone took
              more than 24 hours.
            </>
          }
          ja={
            <>
              裁判は12月11日に始まりました。ルイは自分で罪状に答え、3人の弁護人が彼を弁護しました。1月、議員たちは点呼による投票を4回行いました。議員は1人ずつ演壇にのぼり、ときには短い演説をそえて、声に出して票を述べました。そのようすを傍聴席の人々が見ていました。刑を決める投票だけで24時間以上かかりました。
            </>
          }
        />
      </p>

      <RollCall />

      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                One deputy for Paris was the king's own cousin, the former Duke of Orléans, who now called himself <Who id="philippe-egalite">Philippe
                Égalité</Who>, "Equality." He voted for death. He was guillotined himself in November 1793, and in 1830 his son
                became <Who id="louis-philippe">King Louis-Philippe</Who>.
              </>
            }
            ja={
              <>
                パリ選出の議員の1人は、国王のいとこで元オルレアン公の、<Who id="philippe-egalite">フィリップ・エガリテ</Who>（「平等」）と名のる人物でした。彼は死刑に投票しました。彼自身も1793年11月にギロチンで処刑され、1830年には彼の息子が<Who id="louis-philippe">ルイ＝フィリップ王</Who>になりました。
              </>
            }
          />
        </p>
      </Callout>

      <p>
        <T
          en={
            <>
              <Who id="louis-xvi">Louis XVI</Who> was guillotined at 10:22 in the morning on 21 January 1793, on the Place de la Révolution, today's
              Place de la Concorde.
            </>
          }
          ja={<><Who id="louis-xvi">ルイ16世</Who>は1793年1月21日の午前10時22分、革命広場（今のコンコルド広場）でギロチンにかけられました。</>}
        />
      </p>
      <RealPhotos ids={["execution-louis-xvi"]} />

      <h2>
        <T en="Spring 1793: blows from outside, answers from Paris" ja="1793年の春、外からの打撃とパリの答え" />
      </h2>
      <p>
        <T
          en={
            <>
              Within weeks France was at war with Britain, the Dutch Republic, and Spain. A levy for the army set off a
              rising in the Vendée, in the west, and in April one of the generals who had won at Valmy went over to the enemy. Prices
              climbed too. In Paris, 100 livres in the <strong>assignat</strong>, the paper money, bought between 55 and 61 livres in
              coin in January 1793, and about 40 by June. The sans-culottes of the Paris sections demanded fixed prices for
              grain and harsh punishment for hoarders.
            </>
          }
          ja={
            <>
              数週間のうちに、フランスはイギリス、オランダ共和国、スペインとも戦争になりました。軍のための徴兵は西部のヴァンデで反乱を引きおこし、4月にはヴァルミーで勝った将軍の1人が敵側へ寝返りました。物価も上がりました。パリでは、紙幣の
              <strong>アシニャ</strong>
              100リーヴルで買える硬貨が、1793年1月には55〜61リーヴル分、6月には約40リーヴル分になりました。パリのセクションのサン・キュロットは、穀物の価格を決めることと、買いだめをする者をきびしく罰することを求めました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The Convention answered with new tools of emergency rule: deputies sent out to the departments, a{" "}
              <strong>Revolutionary Tribunal</strong>, and a <strong>Committee of Public Safety</strong>. The Girondins
              blamed Paris for the disorder. They had Marat tried, though the Tribunal acquitted him, and a commission they
              set up arrested the journalist <Who id="hebert">Hébert</Who>. The sections answered with an insurrection. Step through the spring to
              see how each blow led to the next.
            </>
          }
          ja={
            <>
              国民公会は、非常時の政治のための新しい道具でこたえました。各県へ送られる議員、<strong>革命裁判所</strong>
              、そして<strong>公安委員会</strong>
              です。ジロンド派は、混乱はパリのせいだと責めました。マラを裁判にかけましたが、革命裁判所は彼を無罪にしました。ジロンド派がつくった委員会は、記者の<Who id="hebert">エベール</Who>を逮捕しました。パリのセクションは蜂起でこたえました。春の出来事を1つずつ進めて、それぞれの打撃が次の出来事をどう生んだかを見てください。
            </>
          }
        />
      </p>

      <Stage
        title={{ en: "From the king's death to the purge, January to June 1793", ja: "国王の死から追放まで（1793年1月〜6月）" }}
        hint={{
          en: "Step through the spring. Which events happened far from Paris, and how did Paris answer each one?",
          ja: "春の出来事を1つずつ進めてください。どの出来事がパリから遠くで起き、パリはそれぞれにどうこたえたでしょう？",
        }}
      >
        <EventAtlas
          view={FRANCE}
          label={{ en: "Map of France with the events of spring 1793", ja: "1793年春の出来事を示したフランスの地図" }}
          events={SPRING_1793}
          layers={["rivers", "borders"]}
        />
      </Stage>

      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Who speaks for the people? The Girondins said the Convention did, because all of France had elected it. The
                sections said the people of Paris in arms did, as on 10 August. On 2 June 1793 the sections settled the
                question by force, and the Convention arrested 29 of its own members. That summer, several departments rose
                against Paris.
              </>
            }
            ja={
              <>
                人民を代表するのはだれか。ジロンド派は、フランス全体が選んだ国民公会だと言いました。パリのセクションは、8月10日のように武器をとったパリの人民だと言いました。1793年6月2日、セクションは力でこの問いに決着をつけ、国民公会は自分たちの議員29人を逮捕しました。その夏、いくつもの県がパリに対して立ちあがりました。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
