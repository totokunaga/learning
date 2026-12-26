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
              On 20 September 1792, the day of Valmy, a new assembly met in Paris, the <strong>National Convention</strong>.
              Its 749 deputies had been elected in two stages by almost all adult men, the first such vote in France,
              although most men stayed home. On 21 September the Convention abolished the monarchy, and the next day it
              began to date its decrees from Year I of the Republic. It now had to decide three things: what to do with the
              king, how to fight a war that kept growing, and who spoke for the people, the Convention or the crowds of
              Paris.
            </>
          }
          ja={
            <>
              ヴァルミーの戦いと同じ1792年9月20日、パリで新しい議会、<strong>国民公会</strong>
              が開かれました。749人の議員は、ほぼすべての成人男性による2段階の選挙で選ばれていました。このような選挙はフランスで初めてでしたが、多くの男性は投票に行きませんでした。9月21日、国民公会は王政を廃止し、翌日からは法令の日付を「共和国第1年」と記しはじめました。いまや国民公会は、3つのことを決めなければなりませんでした。国王をどうするか、広がりつづける戦争をどう戦うか、そして人民を代表するのは国民公会なのか、パリの群衆なのか、です。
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
              benches on the left, so their group was called the <strong>Mountain</strong>, and its members Montagnards. Facing them were <Who id="brissot">Brissot</Who>'s friends,
              the Girondins, who met at the home of <Who id="madame-roland">Madame Roland</Who>. The deputies in between were called the{" "}
              <strong>Plain</strong>. There were no party lists, so historians count the groups differently. Alison Patrick
              counted about 300 deputies with the Mountain and 178 with the Girondins, which left the Plain to decide most
              votes. Both sides wanted a republic, and historians disagree on how much their ideas differed. The two sides clashed
              most openly over Paris. The Mountain relied on the Paris sections, while the Girondins denounced the power of
              Paris and spoke for the departments.
            </>
          }
          ja={
            <>
              議員たちは階段状の席に座りました。<Who id="robespierre">ロベスピエール</Who>、<Who id="danton">ダントン</Who>、<Who id="marat">マラ</Who>、そしてパリ選出の議員の多くは左側の高い席に座ったので、
              <strong>山岳派</strong>
              とよばれました。その向かいには、<Who id="madame-roland">ロラン夫人</Who>の家に集まる<Who id="brissot">ブリソ</Who>の仲間、ジロンド派がいました。そのあいだに座った議員たちは
              <strong>平原派</strong>
              とよばれました。党員の名簿はなかったので、歴史家によってグループの数え方はちがいます。アリソン・パトリックの数えたところでは、山岳派は約300人、ジロンド派は178人です。そのため、多くの採決は平原派しだいでした。2つのグループはどちらも共和政を望んでおり、考え方がどれほどちがったかについては歴史家の見方が分かれます。両派がいちばんはっきり対立したのは、パリをめぐる問題でした。山岳派はパリのセクションをたよりにし、ジロンド派はパリの力が強すぎると非難して、地方の県の声を代弁しました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              A year later, in October 1793, during the Terror that the next lesson covers, the Convention adopted a{" "}
              <strong>Republican calendar</strong> for the new era. A committee led by the mathematician <Who id="romme">Gilbert Romme</Who> drew it up, and the poet <Who id="fabre-deglantine">Fabre d'Églantine</Who> named the months. Its years counted from 22 September 1792. Each
              of its twelve months had 30 days, in three weeks of ten days called <strong>décades</strong>, and five or six
              extra days closed the year. The months were named after the weather and the work of the farm, and the
              calendar left out Sundays and saints' days on purpose, to loosen the Church's hold on the week. France used
              it until 1806.
            </>
          }
          ja={
            <>
              1年後の1793年10月、次のレッスンで見る恐怖政治のさなかに、国民公会は、新しい時代のための<strong>共和暦</strong>
              を採用しました。数学者<Who id="romme">ジルベール・ロンム</Who>を中心とする委員会がつくり、詩人<Who id="fabre-deglantine">ファーブル・デグランティーヌ</Who>が月の名前をつけた暦です。年は1792年9月22日から数えました。12の月はどれも30日で、10日ずつの3つの週に分かれ、この10日を
              <strong>デカード</strong>
              とよびました。年の終わりには5日か6日の補充日が置かれました。月の名前は天気や農作業からとられました。また、週の暮らしに対する教会の力を弱めるため、日曜日や聖人の祝日はわざと外されました。フランスはこの暦を1806年まで使いました。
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
              the throne, and that had already happened. On 13 November 1792 the 25-year-old <Who id="saint-just">Louis Antoine de Saint-Just</Who> told
              the Convention that Louis should not be tried at all, but fought as an enemy, because no one can reign
              innocently. A week later a locksmith led a minister to a hidden iron chest in the walls of the Tuileries. The
              papers inside showed that the king had paid for secret advice, including from <Who id="mirabeau">Mirabeau</Who>, the great speaker of 1789.
              The find made a trial hard to refuse, and on 3 December the Convention decided to judge the king itself.
            </>
          }
          ja={
            <>
              1791年の憲法は、国王の身体は不可侵だと定めていました。憲法が認めるいちばん重い処分は王位から退けることでしたが、それはすでに行われていました。1792年11月13日、25歳の<Who id="saint-just">ルイ・アントワーヌ・ド・サン＝ジュスト</Who>は、ルイを裁判にかける必要はなく、敵として打ちたおすべきだと国民公会で述べました。だれも罪なしに王として治めることはできない、というのです。その1週間後、1人の錠前師が、テュイルリー宮殿の壁に隠された鉄の戸棚を大臣に教えました。中の書類から、国王が1789年の名演説家<Who id="mirabeau">ミラボー</Who>などに金をはらって、ひそかに助言を受けていたことがわかりました。この発見で裁判は避けにくくなり、12月3日、国民公会は自分たちで国王を裁くと決めました。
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
              裁判は12月11日に始まりました。ルイは自分で罪状に答え、3人の弁護人が弁護にあたりました。1月、議員たちは点呼による投票を4回行いました。議員は1人ずつ演壇にのぼり、多くは短い演説をそえて、声に出して票を述べました。傍聴席からは、人々がそのようすを見守っていました。刑を決める投票だけで24時間以上かかりました。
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
                Égalité</Who>, "Equality." He voted for death, and was guillotined himself in November 1793. In 1830 his son
                became <Who id="louis-philippe">King Louis-Philippe</Who>.
              </>
            }
            ja={
              <>
                パリ選出の議員の1人は、国王のいとこで元オルレアン公の、今は<Who id="philippe-egalite">フィリップ・エガリテ</Who>（「平等」）と名のる人物でした。この人は死刑に投票し、自分も1793年11月にギロチンで処刑されました。1830年には、その息子が<Who id="louis-philippe">ルイ＝フィリップ王</Who>になりました。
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
              After Valmy, French armies had overrun Belgium. Within weeks of the king's death, France was at war with
              Britain, the Dutch Republic, and Spain as well. At home, a levy of 300,000 men set off a rising in the Vendée, in the
              west, where many priests had refused the oath and peasants resented the new officials. In March the
              Austrians drove the French out of Belgium, and in April <Who id="dumouriez">Dumouriez</Who>, one of the generals who had won at Valmy,
              went over to the enemy.
            </>
          }
          ja={
            <>
              ヴァルミーのあと、フランス軍はベルギーを占領していました。国王の処刑から数週間のうちに、フランスはイギリス、オランダ共和国、スペインとも戦争になりました。国内では、30万人の徴兵が西部のヴァンデで反乱を引きおこしました。ヴァンデは、宣誓を拒んだ司祭が多く、農民が新しい役人に反感をもっていた地方です。3月にはオーストリア軍がフランス軍をベルギーから追いだし、4月にはヴァルミーで勝った将軍の1人、<Who id="dumouriez">デュムリエ</Who>が敵側へ寝返りました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Prices climbed too. In Paris, 100 livres in the <strong>assignat</strong>, the paper money, bought about 72
              livres in coin in December 1792 and only 36 by June 1793, because the government kept printing more of it to pay
              for the war. The <strong>sans-culottes</strong> demanded fixed prices for grain and harsh punishment
              for hoarders. They were the shopkeepers, craftsmen, and workers of the
              Paris sections, named for the long trousers they wore instead of the knee breeches of the rich. But most
              Girondins opposed fixed prices.
            </>
          }
          ja={
            <>
              物価も上がりました。パリでは、紙幣の
              <strong>アシニャ</strong>
              100リーヴルで買える硬貨が、1792年12月には約72リーヴル分でしたが、1793年6月にはわずか36リーヴル分になりました。戦争の費用をまかなうために、政府がアシニャを刷りつづけたからです。パリの<strong>サン・キュロット</strong>
              は、穀物の価格を固定し、買いだめをする者をきびしく罰するよう求めました。サン・キュロットとは、パリのセクションの商店主や職人、労働者のことで、金持ちのはく半ズボン（キュロット）ではなく長ズボンをはいていたことから、こうよばれました。しかしジロンド派の多くは、価格の固定に反対しました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The Convention answered with new emergency measures: deputies on mission, sent to the departments with
              full powers; a <strong>Revolutionary Tribunal</strong> in Paris, whose verdicts had no appeal; and a{" "}
              <strong>Committee of Public Safety</strong>, nine deputies who oversaw the ministers. The Girondins blamed
              Paris for the disorder. They had Marat tried for his writings against them, but the Tribunal acquitted
              him. A commission they
              set up then arrested the journalist <Who id="hebert">Hébert</Who>, and the sections answered with an insurrection. Step through the spring to
              see how each blow led to the next.
            </>
          }
          ja={
            <>
              国民公会は、非常時のための新しいしくみをつくってこたえました。全権をもって各県へ送られる派遣議員、判決に上訴できないパリの
              <strong>革命裁判所</strong>
              、そして9人の議員で大臣たちを監督する<strong>公安委員会</strong>
              です。ジロンド派は、混乱はパリのせいだと責めました。マラが文章で自分たちを攻撃したとして裁判にかけましたが、革命裁判所はマラを無罪にしました。続いてジロンド派のつくった委員会が記者の<Who id="hebert">エベール</Who>を逮捕すると、パリのセクションは蜂起でこたえました。春の出来事を1つずつ進めて、それぞれの打撃がどのように次の出来事を生んだかを見てください。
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
                sections answered that the people of Paris in arms did, as on 10 August. On 2 June 1793 the sections settled the
                question by force, and the Convention arrested 29 of its own members. That summer, several departments rose
                against Paris. The next lesson follows how the Mountain, now in charge, answered them.
              </>
            }
            ja={
              <>
                人民を代表するのはだれか。ジロンド派は、フランス全体が選んだ国民公会だと言いました。これに対してパリのセクションは、8月10日のように武器をとったパリの人民こそが代表だと主張しました。1793年6月2日、セクションは力でこの問いに決着をつけ、国民公会は自分たちの議員29人を逮捕しました。その夏、こんどはいくつもの県がパリに対して立ちあがりました。主導権をにぎった山岳派がそれにどうこたえたかを、次のレッスンで見ていきます。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
