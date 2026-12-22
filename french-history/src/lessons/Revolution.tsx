import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { DeclarationExplorer } from "./revolution/DeclarationExplorer";
import { RegimeScrubber } from "./revolution/RegimeScrubber";
import { VoteSim } from "./revolution/VoteSim";
import "./Revolution.css";

export default function RevolutionLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en="After Louis XIV, his great-grandson Louis XV reigned from 1715 to 1774, and then Louis XV's grandson, Louis XVI. In those years, writers questioned old ideas about kings, the Church, and privilege. In 1789, a money crisis gave those ideas a chance to remake the country. This lesson follows France from the books of the Enlightenment to the coup that brought Napoleon Bonaparte to power in 1799."
          ja="ルイ14世のあと、ひ孫のルイ15世が1715年から1774年まで王位にあり、続いてルイ15世の孫ルイ16世が王になりました。この時代、作家たちは王や教会、特権についての古い考えを問いなおしました。1789年、お金の危機をきっかけに、そうした考えが国をつくりかえる機会がやってきます。このレッスンでは、啓蒙思想の本から、1799年にナポレオン・ボナパルトを権力の座につけたクーデタまでをたどります。"
        />
      </p>

      <h2>
        <T en="The Enlightenment" ja="啓蒙思想" />
      </h2>
      <p>
        <T
          en="In the 18th century, French writers called philosophes argued that reason, not tradition, should guide laws and beliefs. Montesquieu's The Spirit of the Laws (1748) called for splitting power into separate branches. Voltaire mocked the power of the Church and demanded tolerance. Rousseau's The Social Contract (1762) said that the people as a whole are sovereign. Diderot and d'Alembert's Encyclopédie set out the knowledge of the age in 28 volumes. People read and argued about these books in salons, cafés, and academies."
          ja="18世紀のフランスでは、「フィロゾーフ」と呼ばれる作家たちが、法律や信仰を導くのは伝統ではなく理性であるべきだと主張しました。モンテスキューは『法の精神』（1748年）で、権力をいくつかの部門に分けるよう説きました。ヴォルテールは教会の権力を皮肉り、寛容を求めました。ルソーは『社会契約論』（1762年）で、主権は人民全体にあると述べました。ディドロとダランベールの『百科全書』は、その時代の知識を28巻にまとめました。人々はサロンやカフェ、アカデミーでこうした本を読み、議論しました。"
        />
      </p>
      <RealPhotos ids={["rv-voltaire", "rv-montesquieu", "rv-rousseau", "rv-encyclopedie"]} />

      <h2>
        <T en="A kingdom out of money" ja="お金がつきた王国" />
      </h2>
      <p>
        <T
          en="Louis XVI became king in 1774, at 19. France then helped the American colonies win their independence from Britain, and that war alone cost about 1.3 billion livres. By 1788, half of the state's income went to paying its debts. The king's ministers wanted nobles and the Church to pay more tax. An assembly of leading nobles, churchmen, and officials, and then the parlements, replied that only the Estates-General could approve new taxes. The parlements used the right to object that they had won back in 1715. In August 1788 the crown gave in and called the Estates-General for May 1789. Bad harvests in 1787 and 1788 drove up the price of bread."
          ja="ルイ16世は1774年、19歳で王になりました。その後フランスは、アメリカの植民地がイギリスから独立するのを助けます。この戦争だけで約13億リーヴルがかかりました。1788年には、国の収入の半分が借金の返済に消えていました。王の大臣たちは、貴族や教会にもっと税を払わせようとします。しかし、有力な貴族や聖職者、役人を集めた名士会と、続いて高等法院が、新しい税を認められるのは全国三部会だけだと言い返しました。高等法院は、1715年に取りもどした異議を申し立てる権利を使ったのです。1788年8月、王権は折れて、1789年5月に三部会を開くと約束しました。1787年と1788年の不作で、パンの値段も上がっていました。"
        />
      </p>
      <p>
        <T
          en="French society was divided into three estates: the clergy, the nobles, and everyone else, the Third Estate. The Third Estate was about 97 to 98 percent of the people, depending on the estimate. At the end of 1788, the king doubled the number of its deputies. But by the old rules, each estate voted as one body and cast one vote."
          ja="フランスの社会は3つの身分に分かれていました。聖職者、貴族、そしてそれ以外のすべての人々である第三身分です。第三身分は、見積もりによって国民の約97〜98%を占めていました。1788年の末、王は第三身分の議員の数を2倍にします。しかし古い決まりでは、身分ごとにまとまって1票を投じることになっていました。"
        />
      </p>
      <RealPhotos ids={["rv-louis-xvi", "rv-marie-antoinette"]} />
      <Stage
        title={{ en: "One vote per estate, or one per deputy?", ja: "身分ごとに1票か、議員1人ごとに1票か" }}
        hint={{
          en: "Switch the counting rule, then move the sliders. Each dot is one deputy elected in 1789, and a hollow dot votes no. Sources give slightly different counts of deputies.",
          ja: "票の数え方を切りかえてから、スライダーを動かしてみましょう。点1つが1789年に選ばれた議員1人で、中が空いた点は反対票です。議員の数は、史料によって少しずつちがいます。",
        }}
      >
        <VoteSim />
      </Stage>
      <p>
        <T
          en="The estates argued over this for six weeks. On 17 June 1789, the Third Estate voted 491 to 89 to call itself the National Assembly. Three days later, finding its hall locked, it met in an indoor tennis court and swore not to break up until France had a constitution."
          ja="身分どうしは、この問題で6週間も争いました。1789年6月17日、第三身分は491対89で、自分たちを国民議会と名のることを決めます。3日後、議場が閉ざされていたため、議員たちは屋内の球戯場に集まり、フランスに憲法ができるまで解散しないと誓いました。"
        />
      </p>
      <RealPhotos ids={["rv-estates-general", "rv-tennis-court"]} />
      <Callout kind="idea">
        <p>
          <T
            en="Why did the Revolution happen? For much of the 20th century, historians such as Georges Lefebvre and Albert Soboul saw a rising middle class, the bourgeoisie, overthrowing a feudal nobility. From the 1950s, Alfred Cobban, and later François Furet and William Doyle, answered that rich nobles and rich commoners were not so different. They pointed to politics, ideas, and the money crisis instead. Today many historians study how new political words and ideas shaped what people did. Most agree there was no single cause."
            ja="革命はなぜ起きたのでしょう。20世紀の長いあいだ、ジョルジュ・ルフェーヴルやアルベール・ソブールなどの歴史家は、力をつけた中産階級（ブルジョワジー）が封建的な貴族を倒した、と考えました。1950年代からは、アルフレッド・コバン、のちにフランソワ・フュレやウィリアム・ドイルが、豊かな貴族と豊かな平民はそれほどちがわなかったと反論し、政治や思想、お金の危機に目を向けました。今では、新しい政治の言葉や考え方が人々の行動をどう形づくったかを研究する歴史家も多くいます。原因が1つではなかったという点では、多くの歴史家の意見が一致しています。"
          />
        </p>
      </Callout>

      <h2>
        <T en="1789: from subjects to citizens" ja="1789年：臣民から市民へ" />
      </h2>
      <p>
        <T
          en="On 14 July, Parisians stormed the Bastille. In August, the Assembly voted to abolish feudalism and the privileges of nobles and clergy. On 26 August, it adopted the Declaration of the Rights of Man and of the Citizen. Its rights were meant for men only. Women could not vote, and slavery went on in the French colonies until 1794."
          ja="7月14日、パリの人々がバスティーユを襲いました。8月、議会は封建制と、貴族や聖職者の特権の廃止を決めます。そして8月26日、「人間と市民の権利の宣言」（人権宣言）を採択しました。ただし、その権利は男性だけのものでした。女性は投票できず、フランスの植民地では1794年まで奴隷制が続きました。"
        />
      </p>
      <Stage
        title={{ en: "Read the Declaration", ja: "人権宣言を読んでみよう" }}
        hint={{
          en: "Click an article to read it in short form. Click a thinker to light up the articles often linked to their ideas. These links are readings by later scholars, since the drafters rarely named their sources.",
          ja: "条文の番号をクリックすると、短くまとめた内容が読めます。思想家をクリックすると、その考えと結びつけられることの多い条文が光ります。この結びつきは後の研究者の読み方で、起草した人たちが出典を示すことはほとんどありませんでした。",
        }}
      >
        <DeclarationExplorer />
      </Stage>
      <RealPhotos ids={["rv-bastille", "rv-declaration", "rv-gouges"]} />

      <h2>
        <T en="Republic, Terror, and a general" ja="共和政、恐怖政治、そして将軍" />
      </h2>
      <p>
        <T
          en="The king never fully accepted the new order, and in June 1791 he tried to flee. In April 1792 France went to war with Austria, and in August the monarchy fell. The new Republic tried Louis XVI and executed him in January 1793. Facing foreign armies and civil war, the Convention handed great power to its Committee of Public Safety. During the Terror, from September 1793 to July 1794, about 17,000 people were sentenced to death and executed. Many more died in prison or were killed without trial. Estimates of that number vary widely."
          ja="王は新しい体制を最後まで受け入れず、1791年6月には逃げ出そうとしました。1792年4月、フランスはオーストリアと戦争を始め、8月には王政が倒れます。新しい共和国はルイ16世を裁き、1793年1月に処刑しました。外国の軍隊と内戦に直面した国民公会は、公安委員会に大きな力を与えます。1793年9月から1794年7月までの恐怖政治のあいだに、約1万7,000人が死刑を宣告されて処刑されました。さらに多くの人が獄中で死ぬか、裁判なしで殺されました。その数の見積もりは大きく分かれています。"
        />
      </p>
      <Stage
        title={{ en: "Ten years, eight governments", ja: "10年間に8つの政府" }}
        hint={{
          en: "Drag through the months, or jump from event to event. The figures show who held the top of the government, simplified.",
          ja: "月をたどってスライダーを動かすか、できごとからできごとへ移ってみましょう。人の形は、政府の頂点にいた人々を簡単に表しています。",
        }}
      >
        <RegimeScrubber />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en="Historians still argue about why the Terror happened. Albert Mathiez and Albert Soboul explained it by circumstances: war, invasion, revolt, and hunger pushed the Republic into emergency rule. François Furet traced it to revolutionary ideas themselves, which treated opponents as enemies of the people. Jean-Clément Martin argues that it was never one planned system, and that the men who overthrew Robespierre shaped the idea of a single Terror afterward, partly to put the blame on him."
            ja="恐怖政治がなぜ起きたのかについては、今も歴史家の意見が分かれています。アルベール・マティエやアルベール・ソブールは、戦争、外国の侵入、反乱、飢えといった状況が共和国を非常時の統治へ追いこんだと説明しました。フランソワ・フュレは、反対する人を人民の敵とみなす革命の考え方そのものに原因を求めました。ジャン＝クレマン・マルタンは、恐怖政治は1つの計画された仕組みではなく、ロベスピエールを倒した人々が、彼に責任を負わせるために、あとから「恐怖政治」というひとまとまりの像をつくった面がある、と論じています。"
          />
        </p>
      </Callout>
      <RealPhotos ids={["rv-robespierre", "rv-execution", "rv-brumaire"]} />
      <p>
        <T
          en="The Directory that followed the Terror leaned more and more on its generals. In November 1799, General Napoleon Bonaparte, famous for his victories in Italy, joined a plot to overthrow it. Equality before the law and the idea that power comes from the nation outlived the Republic. This course ends here, with Bonaparte in charge."
          ja="恐怖政治のあとの総裁政府は、しだいに将軍たちに頼るようになりました。1799年11月、イタリアでの勝利で名高いナポレオン・ボナパルト将軍が、総裁政府を倒す計画に加わります。法の前の平等や、権力は国民から生まれるという考え方は、共和国が終わったあとも生き残りました。このコースは、ボナパルトが権力を握ったところで終わります。"
        />
      </p>
    </MotionConfig>
  );
}
