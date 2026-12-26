import { MotionConfig } from "motion/react";
import { T } from "../../i18n";
import { Callout } from "../../components/ui";
import { Cast } from "../../components/Cast";
import { RealPhotos } from "../../components/RealPhotos";
import { Who } from "../../components/Who";
import { EstatesStage } from "./oldRegime/EstatesStage";
import { HarvestStage } from "./oldRegime/HarvestStage";
import { ExceptionsMap } from "./oldRegime/ExceptionsMap";
import "./OldRegime.css";

export default function OldRegimeLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              In 1789 about 28 million people lived in France, under a king who claimed his power came from God. Every one
              of them was born into a rank that the law recognized, and that rank decided what they paid, which courts
              judged them, and which jobs they could hold. This lesson looks at how that kingdom worked and why so many of
              its people came to think it unfair.
            </>
          }
          ja={
            <>
              1789年のフランスには約2800万人が住み、神から力を授かったと主張する国王が治めていました。人はみな法律で決められた身分に生まれ、その身分によって、払う税も、裁かれる裁判所も、つける仕事も変わりました。このレッスンでは、この王国がどんなしくみで動いていたのか、そしてなぜ多くの人がそれを不公平だと考えるようになったのかを見ていきます。
            </>
          }
        />
      </p>

      <Cast ids={["louis-xvi", "marie-antoinette", "turgot"]} />

      <h2>
        <T en="Three estates" ja="3つの身分" />
      </h2>
      <p>
        <T
          en={
            <>
              The law divided the French into three orders, called <strong>estates</strong>. The <strong>First Estate</strong>{" "}
              was the clergy: bishops, parish priests, monks, and nuns. Nobody was born into this estate. People joined
              it, though almost all its bishops came from noble families. The <strong>Second Estate</strong> was the nobility.
              The <strong>Third Estate</strong> was everyone else, from bankers and lawyers to craftsmen, servants, and the
              peasants who made up most of the kingdom.
            </>
          }
          ja={
            <>
              法律はフランスの人々を3つの<strong>身分</strong>に分けていました。<strong>第一身分</strong>は聖職者で、司教や教区の司祭、修道士、修道女です。この身分には、生まれによってではなく、自分から入りました。ただし、司教のほとんどは貴族の家の出身でした。<strong>第二身分</strong>は貴族です。<strong>第三身分</strong>はそれ以外のすべての人で、銀行家や弁護士から、職人、使用人、そして王国の大部分をしめる農民までがふくまれました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The clergy and the nobles each had their own <strong>privileges</strong>, rights in law that belonged to one
              group and not to others. They rested on an idea from the Middle Ages, that the clergy served the
              kingdom by praying, the nobles by fighting, and everyone else by working. Towns and whole provinces had
              privileges too, and so did <strong>guilds</strong>, the associations of master craftsmen that decided who
              could work in a trade. The two privileged estates were small. In 1789
              the writer <Who id="sieyes">Sieyès</Who> counted fewer than 200,000 privileged people. Historians count more, because they define a
              noble family differently, but even the highest count puts clergy and nobles together at about 2 percent of the people.
            </>
          }
          ja={
            <>
              聖職者と貴族には、それぞれの<strong>特権</strong>がありました。特権とは、ある集団だけがもち、ほかの人はもたない、法律上の権利です。特権のよりどころは、中世から続く考えでした。聖職者は祈ることで、貴族は戦うことで、それ以外の人々は働くことで、それぞれ王国に仕えるというのです。都市や州全体も特権をもち、<strong>同業組合</strong>ももっていました。同業組合とは、その職業で働けるのはだれかを決める親方職人の団体です。特権をもつ2つの身分は小さな集団でした。1789年、文筆家の<Who id="sieyes">シエイエス</Who>は、特権身分は20万人もいないと数えました。歴史家は貴族の家族の数え方がちがうので、もっと多く見積もりますが、いちばん多い推計でも、聖職者と貴族を合わせて人口の約2％です。
            </>
          }
        />
      </p>

      <EstatesStage />
      <RealPhotos ids={["three-orders"]} />

      <h2>
        <T en="What a peasant owed" ja="農民が払ったもの" />
      </h2>
      <p>
        <T
          en={
            <>
              Many peasants owned some land. Historians estimate that peasants held about a third of the land, townspeople about a third,
              nobles a quarter, and the Church 6 to 10 percent, with large differences between regions. But the
              harvest was shared out before a family ate. The Church took the <strong>tithe</strong>, a share of the crop. The
              lord of the manor, who held old rights over a village's land, took <strong>seigneurial dues</strong>: rents,
              sometimes a share of the crop called the champart, fees when land changed hands, and tolls for grinding grain
              at the mill the peasants were required to use. The lord was usually a noble, but a rich commoner or a
              monastery could be one too.
            </>
          }
          ja={
            <>
              土地を少しもっている農民は多くいました。歴史家の推計では、地方によるちがいは大きいものの、土地のおよそ3分の1を農民が、およそ3分の1を都市の人々が、4分の1を貴族が、6〜10％を教会がもっていました。けれども収穫は、家族が食べる前に分けられてしまいました。教会は作物の一部を<strong>十分の一税</strong>として取りました。村の土地に昔からの権利をもつ領主は、<strong>領主への地代</strong>を取りました。お金で払う地代のほか、シャンパールとよばれる作物の分け前、土地が人の手に渡るときの手数料、粉ひきの使用料などです。農民は、粉をひくときに領主の水車小屋を使うよう義務づけられていました。領主の多くは貴族でしたが、豊かな平民や修道院が領主のこともありました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Then came the king's taxes. The biggest direct tax, the <strong>taille</strong>, fell on commoners, because
              nobles and clergy were exempt from it by law. Nobles did pay the newer taxes, the <strong>capitation</strong>{" "}
              from 1695 and the <strong>vingtième</strong> from 1749, but were often assessed lightly. The clergy bought
              itself out of both and gave the king a lump sum instead. Everyone paid taxes on goods, such as the{" "}
              <strong>gabelle</strong> on salt. Private financiers called the Farmers-General collected it for the
              crown.
            </>
          }
          ja={
            <>
              そのうえに国王の税がありました。いちばん大きな直接税である<strong>タイユ</strong>を払うのは平民でした。貴族と聖職者は、法律でこの税を免除されていたからです。貴族も、1695年に始まった<strong>カピタシオン（人頭税）</strong>と、1749年に始まった<strong>ヴァンティエーム（20分の1税）</strong>という新しい税は払いましたが、軽く見積もられることがよくありました。聖職者はこの2つの税を免除してもらい、そのかわりにまとまった額を国王に納めました。品物にかかる税はだれもが払いました。たとえば塩にかかる<strong>ガベル（塩税）</strong>です。ガベルは、徴税請負人とよばれる民間の金融業者が国王のかわりに集めました。
            </>
          }
        />
      </p>

      <HarvestStage />

      <Callout kind="fact">
        <T
          en={
            <>
              A rich commoner could buy his way out. The crown had sold about 51,000 <strong>offices</strong>, posts such
              as judge or tax official that their owners could resell or leave to their heirs. Some of them made the
              holder noble. The office of king's secretary made a family noble once its holder had served 20 years or died
              in office, so people nicknamed it the <em>savonnette à vilain</em>, the commoner's soap. <Who id="necker">Necker</Who>, who had
              run the king's finances until 1781, wrote in 1784 that nothing seemed "less rational than to make an object of traffic of
              distinctions and privileges".
            </>
          }
          ja={
            <>
              豊かな平民は、お金で抜け道を買うことができました。国王は約5万1000の<strong>官職</strong>を売っていました。裁判官や税の役人などの役職で、持ち主は転売したり、子に相続させたりできました。なかには、つくと貴族になれる官職もありました。国王秘書官の職は、20年つとめるか、在職中に亡くなると家族が貴族になれたので、「サヴォネット・ア・ヴィラン（平民を洗う石けん）」とあだ名されました。1781年まで国王の財務長官だった<Who id="necker">ネッケル</Who>は1784年に、「身分の区別や特権を売り買いの品にすることほど、理にかなわないものはない」と書いています。
            </>
          }
        />
      </Callout>
      <RealPhotos ids={["deliver-us"]} />

      <h2>
        <T en="One king, many Frances" ja="1人の国王と、いくつものフランス" />
      </h2>
      <p>
        <T
          en={
            <>
              <Who id="louis-xvi">Louis XVI</Who> became king in 1774, at 19. He ruled from <strong>Versailles</strong>, the palace about 20 km west
              of Paris where <Who id="louis-xiv">Louis XIV</Who> had moved the court and the government in 1682. In theory his power was absolute, and no
              assembly shared it. His wife, <strong><Who id="marie-antoinette">Marie Antoinette</Who></strong>, was a daughter of the Austrian empress <Who id="maria-theresa">Maria
              Theresa</Who>. Pamphlets blamed her for the court's spending, and attacks on her grew after the Diamond Necklace
              affair of 1785, a fraud carried out in her name in which she had no part.
            </>
          }
          ja={
            <>
              <Who id="louis-xvi">ルイ16世</Who>は1774年、19歳で国王になり、<strong>ヴェルサイユ</strong>から国を治めました。ヴェルサイユはパリの西約20kmにある宮殿で、<Who id="louis-xiv">ルイ14世</Who>が1682年に宮廷と政府をここに移していました。たてまえでは国王の力は絶対で、その力を分けあう議会はありませんでした。王妃の<strong><Who id="marie-antoinette">マリー・アントワネット</Who></strong>は、オーストリアの女帝<Who id="maria-theresa">マリア・テレジア</Who>の娘でした。宮廷のぜいたくは王妃のせいだとするパンフレットが出まわり、1785年の首飾り事件のあと、王妃への攻撃はさらにふえました。首飾り事件は王妃の名をかたった詐欺で、王妃本人は関わっていませんでした。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The kingdom had been put together over eight centuries, province by province, and many provinces had kept
              their own laws and privileges when they joined. Some still had <strong>provincial estates</strong>, assemblies
              that bargained with the king over taxes and raised them themselves. Historians count about 300 local codes of law.{" "}
              <Who id="voltaire">Voltaire</Who>, who repeated the common count of 144, wrote in 1771 that a traveler in France "changes law almost as often as he changes post horses".
            </>
          }
          ja={
            <>
              この王国は800年ほどかけて、州を1つずつ加えてできあがりました。多くの州は、王国に加わるときに自分たちの法や特権を残しました。いくつかの州には、このころもまだ<strong>州の議会</strong>があり、税について国王と交渉して、自分たちで税を集めていました。歴史家によれば、地方ごとの法は約300ありました。<Who id="voltaire">ヴォルテール</Who>は、当時よく言われた144という数をくり返し、1771年に、フランスを旅する人は「駅馬を乗りかえるのとほとんど同じくらいの回数、法を乗りかえる」と書きました。
            </>
          }
        />
      </p>

      <ExceptionsMap />
      <RealPhotos ids={["gabelle-map", "versailles-martin"]} />

      <h2>
        <T en="Reason against custom" ja="慣習を理性で問いなおす" />
      </h2>
      <p>
        <T
          en={
            <>
              In the 1700s writers of the <strong>Enlightenment</strong> began to judge laws by whether they were reasonable
              and useful, not by how old they were. <Who id="montesquieu">Montesquieu</Who> argued in <em>The Spirit of the Laws</em> (1748) that
              liberty needs power divided, so that one power can check another. Yet in France, in theory, the king held all of
              it. <Who id="diderot">Diderot</Who> and <Who id="dalembert">d'Alembert</Who>'s{" "}
              <em>Encyclopédie</em>, published from 1751 to 1772, gathered the knowledge of the age in 28 volumes. Some of
              its articles attacked the Church and monopolies such as the guilds, and in 1759 the crown withdrew its license
              to print. <Who id="rousseau">Rousseau</Who>{" "}
              wrote in <em>The Social Contract</em> (1762) that a law is legitimate only if it expresses the general will of
              the people. That put the people, not a king chosen by God, at the source of law.
            </>
          }
          ja={
            <>
              1700年代、<strong>啓蒙思想</strong>の書き手たちは、法を古さではなく、理にかなっていて役に立つかどうかで判断しはじめました。<Who id="montesquieu">モンテスキュー</Who>は『法の精神』（1748年）で、自由を守るには権力を分け、1つの権力がほかの権力をおさえるようにしなければならないと論じました。ところがフランスでは、たてまえ上、その権力をすべて国王がにぎっていました。<Who id="diderot">ディドロ</Who>と<Who id="dalembert">ダランベール</Who>の『百科全書』は1751年から1772年にかけて出版され、その時代の知識を28巻にまとめました。項目のなかには、教会や、同業組合のような独占を攻撃するものもあり、国王は1759年に出版の許可をとり消しました。<Who id="rousseau">ルソー</Who>は『社会契約論』（1762年）で、法が正当なのは人民の一般意志を表すときだけだと書きました。法のみなもとを、神に選ばれた国王ではなく、人民に置く考えです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Some of the king's ministers shared these ideas. <strong><Who id="turgot">Turgot</Who></strong>, made controller-general of finances
              in August 1774, freed the trade in grain that September. But after a poor harvest, prices rose, and in the spring of
              1775 riots spread around Paris. In 1776 he abolished the guilds and the royal corvée, the forced labor
              peasants owed on the roads. The king's edicts took effect only once a law court called a Parlement had
              registered them, and the Parlement of Paris, the highest of these courts, protested. Courtiers whom his
              reforms hurt turned the king against him. Louis XVI dismissed him in May 1776, and most of his edicts were undone.
              Reform from the top had been tried, and privilege had defeated it. Ten years later, with the crown deep in
              debt, its ministers had to try again.
            </>
          }
          ja={
            <>
              国王の大臣のなかにも、こうした考えをもつ人がいました。1774年8月に財務総監になった<strong><Who id="turgot">テュルゴー</Who></strong>は、その年の9月に穀物の取引を自由にしました。ところが不作のために値段が上がり、1775年の春にはパリのまわりで暴動が広がりました。1776年、テュルゴーは同業組合と、農民を道路工事にかりだす国王の賦役を廃止しました。国王の勅令は、高等法院という法廷が登録してはじめて効力をもちましたが、そのなかで最高のパリ高等法院はこれに抗議しました。改革で損をする宮廷の人々も、国王の心をテュルゴーから離れさせました。ルイ16世は1776年5月にテュルゴーを解任し、改革の多くはとり消されました。上からの改革はすでに試みられ、特権に負けていたのです。それから10年後、王室が多額の借金をかかえるなかで、大臣たちはもう一度改革に挑まなければなりませんでした。
            </>
          }
        />
      </p>

      <Callout kind="idea">
        <T
          en={
            <>
              Nobody living before 1789 called their world the "Old Regime". The deputies of 1789 gave it that name, the{" "}
              <em>ancien régime</em>, for the order they were tearing down. Yet in 1856 Alexis de Tocqueville argued that the
              Revolution finished much of the work the kings had begun, above all a strong government run from Paris. The name is useful, but it carries the judgment
              of one side.
            </>
          }
          ja={
            <>
              1789年より前に生きていた人は、自分たちの世界を「旧体制」とはよびませんでした。1789年の議員たちが、自分たちがこわそうとしている秩序を<em>アンシャン・レジーム</em>（旧体制）と名づけたのです。けれども1856年、アレクシ・ド・トクヴィルは、歴代の国王が始めた仕事の多くを革命が仕上げたと論じました。とくに、パリから国を動かす強い政府づくりです。この名前は便利ですが、一方の側の評価をふくんでいます。
            </>
          }
        />
      </Callout>
    </MotionConfig>
  );
}
