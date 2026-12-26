import { MotionConfig } from "motion/react";
import { T } from "../../i18n";
import { Callout, Term } from "../../components/ui";
import { Cast } from "../../components/Cast";
import { EventAtlas } from "../../components/EventAtlas";
import { RealPhotos } from "../../components/RealPhotos";
import { Who } from "../../components/Who";
import { FRANCE } from "../../geo/views";
import { GLOSSARY } from "../../glossary";
import { AccountsStage } from "./crisis/AccountsStage";
import { AttemptsStage } from "./crisis/AttemptsStage";
import { ROAD_TO_1789 } from "./crisis/road";
import "./Crisis.css";

export default function CrisisLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              In 1788 one of the richest kingdoms in Europe could not pay its bills. Over fourteen years the crown tried tax
              reform, borrowing, and force, and each attempt failed. In the end the king called a body that had not met
              since 1614, the <strong>Estates-General</strong>, an assembly of deputies from all three estates. This
              lesson follows how a quarrel over money became a question about who spoke for the nation.
            </>
          }
          ja={
            <>
              1788年、ヨーロッパでも指折りの豊かな王国が、支払いができなくなっていました。14年のあいだに、国王は税の改革、借金、そして力ずくのやり方を試しましたが、どれも失敗しました。最後に国王は、1614年から一度も開かれていなかった<strong>全国三部会</strong>を召集しました。3つの身分すべての議員が集まる会議です。このレッスンでは、お金をめぐる争いが、国民を代表するのはだれかという問いに変わっていくようすを追います。
            </>
          }
        />
      </p>

      <Cast ids={["necker", "calonne", "brienne", "sieyes"]} />

      <h2>
        <T en="A war paid for with loans" ja="借金でまかなった戦争" />
      </h2>
      <p>
        <T
          en={
            <>
              From 1778 to 1783 France fought Britain on the side of the American colonists, to weaken the rival that had
              beaten it in the Seven Years' War and taken Canada in 1763. The war helped win American independence, but
              historians put its cost to France at between 1.3 and 1.5 billion <Term def={GLOSSARY.livre}>livres</Term>,
              more than twice what the crown took in each year. Jacques{" "}
              <strong><Who id="necker">Necker</Who></strong>, a banker from Geneva who ran the king's finances from 1777, paid for it with loans
              instead of new taxes. In 1781 he published an account of the treasury that showed a surplus, because it left
              the war out.
            </>
          }
          ja={
            <>
              1778年から1783年まで、フランスはアメリカの植民地の人々の側に立ってイギリスと戦いました。七年戦争でフランスを破り、1763年にカナダを奪ったライバルのイギリスを弱らせるためです。この戦争はアメリカの独立を助けましたが、歴史家はフランスの戦費を13億〜15億<Term def={GLOSSARY.livre}>リーヴル</Term>と見積もっています。王室が1年に受けとるお金の2倍をこえる額です。1777年から国王の財政をまかされていたジュネーヴ出身の銀行家<strong><Who id="necker">ネッケル</Who></strong>は、新しい税ではなく借金で戦費をまかないました。1781年にネッケルが公表した国庫の報告書は黒字になっていましたが、それは戦争の費用を入れていなかったからです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              After the peace, the loans came due. Interest has to be paid every year, so each loan made the next year's
              budget harder to balance. By 1788 payments on the debt took about half of everything the crown spent.
            </>
          }
          ja={
            <>
              戦争が終わると、借金の返済期限がやってきました。利子は毎年払わなければならないので、借りるたびに、次の年の収支を合わせるのが難しくなりました。1788年には、借金の支払いが王室の支出のおよそ半分を占めていました。
            </>
          }
        />
      </p>

      <AccountsStage />

      <h2>
        <T en="Every door closed" ja="閉ざされた扉" />
      </h2>
      <p>
        <T
          en={
            <>
              In August 1786 the controller-general, <strong><Who id="calonne">Calonne</Who></strong>, told the king that the crown was close to
              bankruptcy. His answer was a single land tax that every landowner would pay, nobles and clergy too. Rather
              than face the Parlement, he asked a hand-picked <strong>Assembly of Notables</strong> to approve it in
              February 1787. They refused. Most of them were nobles and bishops who would have to pay the new tax, and many also distrusted
              Calonne. He called Necker's surplus of 1781 false, but they suspected that the deficit was his own doing.
              Historians still argue over which reason weighed more. His successor, Archbishop <strong><Who id="brienne">Loménie de Brienne</Who></strong>, sent the tax to
              the Parlement of Paris, which declared that only the Estates-General could consent to new taxes.
            </>
          }
          ja={
            <>
              1786年8月、財務総監<strong><Who id="calonne">カロンヌ</Who></strong>は国王に、王室は破産寸前だと伝えました。その解決策として示したのが、貴族も聖職者もふくめ、土地の持ち主全員が払う1つの土地税です。カロンヌは高等法院と争うかわりに、1787年2月、国王が選んだ<strong>名士会</strong>にこの案を認めてもらおうとしましたが、名士たちは拒みました。その多くは新しい税を払うことになる貴族や司教で、カロンヌを信用していない人も多くいました。カロンヌはネッケルが1781年に示した黒字はうそだったと言いましたが、名士たちは、赤字はカロンヌ自身のせいではないかと疑ったのです。どちらの理由が重かったのかは、歴史家のあいだでも議論が続いています。あとをついだ大司教<strong><Who id="brienne">ロメニー・ド・ブリエンヌ</Who></strong>は税をパリ高等法院に送りましたが、高等法院は、新しい税に同意できるのは全国三部会だけだと宣言しました。
            </>
          }
        />
      </p>

      <Callout kind="idea">
        <T
          en={
            <>
              Why could the king not simply order a tax? A royal edict became law in a region only after its{" "}
              <strong>Parlement</strong>, one of 13 high courts, had registered it, and the judges could send back
              protests first. The judges had bought their offices, so the king could not easily dismiss them. They called
              themselves defenders of the kingdom's laws against despotism, but they were also nobles defending their own
              exemptions.
            </>
          }
          ja={
            <>
              なぜ国王は、命令ひとつで税を決められなかったのでしょう。国王の勅令は、その地方の<strong>高等法院</strong>が登録してはじめて法になりました。高等法院は全国に13ある最高の法廷で、判事たちは登録する前に、国王に抗議を送ることができました。判事は官職をお金で買っていたので、国王はかんたんには判事をやめさせられませんでした。判事たちは、専制から王国の法を守る者だと名のりました。しかし判事たちは貴族でもあり、自分たちの免税を守ってもいたのです。
            </>
          }
        />
      </Callout>

      <AttemptsStage />
      <RealPhotos ids={["notables-1787", "tiles-debelle"]} />

      <h2>
        <T en="Hail, frost, and bread" ja="ひょうと寒さとパン" />
      </h2>
      <p>
        <T
          en={
            <>
              On 13 July 1788, just before the harvest, a hailstorm crossed northern France in two long bands and
              flattened the grain around Pontoise and Chartres. The winter that followed was so cold that the Seine froze
              from Paris to the sea. Bread prices climbed through the spring of 1789, and by July bread in Paris cost more
              than at any time since the reign of <Who id="louis-xiv">Louis XIV</Who>. Working families already spent nearly half their income on
              bread, so they had little left for anything else, and the workshops that made clothes and furniture lost
              their customers. That spring, hungry crowds rioted over bread in towns across France and blamed grain
              merchants and hoarders. The riots came in the same weeks as the elections to the Estates-General.
            </>
          }
          ja={
            <>
              1788年7月13日、収穫の直前に、ひょうの嵐が2本の長い帯になってフランス北部を横切り、ポントワーズやシャルトルのまわりの麦をなぎ倒しました。続く冬はひどく寒く、セーヌ川はパリから海まで凍りました。1789年の春にかけてパンの値段は上がりつづけ、7月にはパリのパンは、<Who id="louis-xiv">ルイ14世</Who>の時代以来もっとも高くなりました。働く家族はもともと収入の半分近くをパンに使っていたので、ほかのものに使えるお金はほとんど残らず、服や家具を作る職人の店は客を失いました。その春、飢えた人々は国中の町でパンをめぐる暴動を起こし、穀物商や買いだめする人を責めました。暴動が起きたのは、ちょうど全国三部会の選挙と同じ時期でした。
            </>
          }
        />
      </p>

      <h2>
        <T en="Who speaks for the nation?" ja="国民を代表するのはだれか" />
      </h2>
      <p>
        <T
          en={
            <>
              Once the Estates-General was called, the next question was how it would meet. In September 1788 the Parlement ruled that it
              should meet as in 1614, with the three orders voting separately, so that clergy and nobles could outvote the
              Third Estate two to one. In December the king's council gave the Third Estate as many deputies as the other
              two together, but said nothing about whether they would vote by order or by head, one vote per deputy. Only a
              vote by head would make the extra deputies count. In January 1789 the priest Emmanuel Joseph{" "}
              <strong><Who id="sieyes">Sieyès</Who></strong> answered in a pamphlet that the Third Estate was the nation. It did the useful
              work and made up a complete nation by itself, he argued, so it had no need of the privileged orders. Estimates
              of how many copies it sold range from 30,000 to 300,000.
            </>
          }
          ja={
            <>
              全国三部会の召集が決まると、次はどう開くかが問題になりました。1788年9月、高等法院は1614年と同じ形で開くべきだと決めました。3つの身分が別々に投票するので、聖職者と貴族が2対1で第三身分を負かせる形です。12月、国王の顧問会議は第三身分の議員の数をほかの2つの身分を合わせた数と同じにしましたが、身分ごとに1票か、議員1人に1票かは決めませんでした。ふえた議員が意味をもつのは、1人1票で投票する場合だけです。1789年1月、聖職者のエマニュエル＝ジョゼフ・<strong><Who id="sieyes">シエイエス</Who></strong>は、パンフレットで「第三身分こそが国民だ」と答えました。役に立つ仕事をになっているのは第三身分で、それだけで完全な国民になっているのだから、特権身分はいらないという主張です。売れた部数の推計は、3万部から30万部まで開きがあります。
            </>
          }
        />
      </p>

      <Callout kind="fact">
        <T
          en={
            <>
              Sieyès opened with three questions. "What is the Third Estate? Everything. What has it been until now in the
              political order? Nothing. What does it ask? To become something."
            </>
          }
          ja={
            <>
              シエイエスはパンフレットを3つの問いから始めました。「第三身分とは何か。すべてである。これまで政治の秩序のなかで何であったか。無である。何を求めているか。何者かになることである。」
            </>
          }
        />
      </Callout>

      <p>
        <T
          en={
            <>
              That spring, taxpaying men of the Third Estate aged 25 and over met in their parishes and guilds to choose the electors who would pick the deputies. Each
              meeting also wrote a <strong>grievance list</strong>, a <em>cahier de doléances</em>. Tens of thousands of these lists
              survive. Many asked for fair taxes and a regular assembly, and many dealt with village life. The parish of
              Saint-Germain-d'Airan, for example, asked that dovecotes be destroyed, or the pigeons shut in "during the times of planting
              and harvest". On 5 May 1789 more than 1,100 deputies met at Versailles, but nobody had yet decided how they
              would vote. The map follows the two years from the Notables to the opening of the Estates-General.
            </>
          }
          ja={
            <>
              その春、税を納める25歳以上の第三身分の男性たちが、教区や同業組合ごとに集まりました。集まりでは、議員を選ぶ選挙人を決め、それぞれ<strong>陳情書</strong>（カイエ・ド・ドレアンス）を書きました。陳情書は数万通が残っています。公平な税や、定期的に開かれる議会を求めるものが多く、村の暮らしについての願いもたくさんありました。たとえばサン＝ジェルマン＝ダランの教区は、ハト小屋をこわすか、ハトを「種まきと収穫の時期には」外に出さないよう求めています。1789年5月5日、1100人をこえる議員がヴェルサイユに集まりましたが、どう投票するかはまだ決まっていませんでした。地図で、名士会から全国三部会の開会までの2年間をたどってみましょう。
            </>
          }
        />
      </p>

      <EventAtlas
        view={FRANCE}
        label={{ en: "Map of France, 1787 to 1789", ja: "1787〜1789年のフランスの地図" }}
        events={ROAD_TO_1789}
        layers={["rivers", "borders", "kingdom1789"]}
      />
      <RealPhotos ids={["estates-general-couder"]} />
    </MotionConfig>
  );
}
