import { MotionConfig } from "motion/react";
import { Callout } from "../../components/ui";
import { Cast } from "../../components/Cast";
import { RealPhotos } from "../../components/RealPhotos";
import { Who } from "../../components/Who";
import { T } from "../../i18n";
import { AssignatChart } from "./thermidor/AssignatChart";
import { Campaigns } from "./thermidor/Campaigns";
import { Seesaw } from "./thermidor/Seesaw";
import "./Thermidor.css";

export default function ThermidorLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The deputies who brought down <Who id="robespierre">Robespierre</Who> on 9 Thermidor Year II, 27 July 1794, were not peacemakers. <Who id="tallien">Jean-Lambert
              Tallien</Who>, <Who id="barras">Paul Barras</Who>, and <Who id="fouche">Joseph Fouché</Who> had run the Terror in the provinces themselves. They turned on Robespierre
              because they feared they would be next. Within weeks, though, the Terror they had served came apart. The armies
              were winning, as at Fleurus in June, so the emergency that had justified the Terror was over. And once they had
              blamed it all on Robespierre, they could not keep it going. The Law of 22 Prairial was repealed on 1 August, and
              thousands of suspects walked out of prison.
            </>
          }
          ja={
            <>
              共和暦2年テルミドール9日、1794年7月27日に<Who id="robespierre">ロベスピエール</Who>を倒した議員たちは、平和を求める人々ではありませんでした。<Who id="tallien">ジャン＝ランベール・タリアン</Who>、<Who id="barras">ポール・バラス</Who>、<Who id="fouche">ジョゼフ・フーシェ</Who>は、自分たちも地方で恐怖政治を行っていました。彼らがロベスピエールにそむいたのは、次は自分が処刑されると恐れたからです。それでも数週間のうちに、彼らが支えてきた恐怖政治はくずれていきました。6月のフルーリュスの戦いのように軍は勝ちつづけていて、恐怖政治を正当化してきた非常事態は終わっていました。しかも彼らはすべてをロベスピエールのせいにしたので、恐怖政治を続けることはできなかったのです。8月1日にプレリアル22日法が廃止され、何千人もの容疑者が牢獄から出てきました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              This turn is called the <strong>Thermidorian Reaction</strong>. Bands of young men from well-off families, the{" "}
              <em>jeunesse dorée</em> or "gilded youth", roamed Paris with clubs and beat up Jacobins. On 12 November 1794 the
              Convention closed the Jacobin Club. In the southeast, royalists joined other enemies of the Jacobins in gangs.
              Royalists wanted the Bourbons, the family of <Who id="louis-xvi">Louis XVI</Who>, back on the throne. In May 1795 these gangs murdered about a
              hundred former Jacobins in the prisons of Lyon, and about as many in Marseille in June. This revenge is called the <strong>White Terror</strong>, after
              the white flag of the Bourbon kings.
            </>
          }
          ja={
            <>
              この方向転換を<strong>テルミドールの反動</strong>とよびます。裕福な家の若者たちの集団、「ジュネス・ドレ（金ぴかの若者）」は、こん棒を持ってパリを歩きまわり、ジャコバン派をなぐりました。1794年11月12日、国民公会はジャコバン・クラブを閉鎖しました。南東部では、王党派がほかの反ジャコバン派と集団をつくりました。王党派とは、<Who id="louis-xvi">ルイ16世</Who>の一族であるブルボン家をふたたび王位につけたい人々です。1795年5月、これらの集団はリヨンの牢獄で約100人の元ジャコバン派を殺し、6月にはマルセイユでもほぼ同じ数の人々を殺しました。この復讐は、ブルボン家の国王の白い旗にちなんで<strong>白色テロ</strong>とよばれます。
            </>
          }
        />
      </p>
      <Cast ids={["tallien", "barras", "fouche", "babeuf", "carnot", "sieyes", "talleyrand", "napoleon", "josephine"]} />

      <h2>
        <T en="Paper money and an empty bread basket" ja="紙のお金と空っぽのパンかご" />
      </h2>
      <p>
        <T
          en={
            <>
              The Republic paid for its war with the <strong>assignat</strong>, paper money counted in livres, the French unit
              of money, and backed by the lands taken from the Church. In 1793 the government had held its value up by force,
              with the price ceilings of the Maximum and the threat of the Terror. The Thermidorians, the men who now led the Convention, believed that buyers and
              sellers, not the law, should set prices, and on 24 December 1794 they abolished the Maximum. They also kept
              printing notes to pay the armies, so each note bought less. A bitterly cold winter followed, and prices shot up.
            </>
          }
          ja={
            <>
              共和国は戦争の費用を<strong>アシニャ</strong>でまかなっていました。フランスのお金の単位であるリーヴルで額を数え、教会から取り上げた土地を裏づけにした紙幣です。1793年、政府は最高価格令による価格の上限と、恐怖政治のおどしによって、その値打ちを力ずくで支えていました。いま国民公会を率いるテルミドール派は、値段は法律ではなく売り手と買い手が決めるべきだと考えていて、1794年12月24日に最高価格令を廃止しました。軍に給料を払うため紙幣も刷りつづけたので、1枚の紙幣で買えるものはへっていきました。そのあときびしい寒さの冬が来て、物価ははね上がりました。
            </>
          }
        />
      </p>
      <AssignatChart />
      <p>
        <T
          en={
            <>
              The poor of Paris went hungry. On 12 Germinal Year III, 1 April 1795, and again on 1 Prairial, 20 May, crowds from
              the eastern neighborhoods invaded the Convention. In Prairial many had chalked a slogan on their hats: "Bread and the
              Constitution of 1793". The Convention had passed that constitution in June 1793. It gave every man the vote, but it
              was set aside for the war and never applied. That day the crowd killed a deputy. Troops then disarmed the Faubourg Saint-Antoine, and the sans-culottes,
              who had pushed the Revolution forward since 1789, never rose again.
            </>
          }
          ja={
            <>
              パリの貧しい人々は飢えました。共和暦3年ジェルミナール12日、1795年4月1日と、プレリアル1日、5月20日、東部の地区の群衆が国民公会に乱入しました。プレリアルには、多くの人が帽子にチョークで「パンと1793年憲法を」と書いていました。1793年憲法は、国民公会が1793年6月に可決した憲法で、すべての男性に選挙権をあたえていましたが、戦争のために棚上げされ、一度も実施されませんでした。その日、群衆は議員を1人殺しました。そのあと軍隊がフォーブール・サン＝タントワーヌの武器を取り上げ、1789年から革命を前へ押し進めてきたサン・キュロットは、二度と蜂起しませんでした。
            </>
          }
        />
      </p>
      <RealPhotos ids={["assignat-10000", "mandat-500"]} />

      <h2>
        <T en="A republic of property owners" ja="財産を持つ人の共和国" />
      </h2>
      <p>
        <T
          en={
            <>
              In August 1795 the Convention adopted a new constitution, the <strong>Constitution of Year III</strong>. Its
              authors wanted to prevent both a dictator like Robespierre and rule by the crowd. Power was split between two
              elected councils, the Council of Five Hundred, which proposed laws, and the Council of Ancients, which approved
              them, and a <strong>Directory</strong> of five Directors, who ran the government. Men who paid a direct tax could
              vote, but only richer men could serve as electors, who chose the deputies. The deputy <Who id="boissy-danglas">Boissy d'Anglas</Who> explained the
              idea in June 1795: a country governed by property owners is in the social order.
            </>
          }
          ja={
            <>
              1795年8月、国民公会は新しい憲法、<strong>共和暦3年憲法</strong>を採択しました。作った人々は、ロベスピエールのような独裁者も、群衆による支配も防ぎたいと考えました。権力は、選挙で選ばれる2つの議会と、5人の総裁からなる<strong>総裁政府</strong>に分けられました。法律を提案するのは五百人会、それを認めるのは元老会、政治を動かすのは総裁たちです。直接税を払う男性は投票できましたが、議員を選ぶ「選挙人」になれるのは、もっと豊かな男性だけでした。議員の<Who id="boissy-danglas">ボワシー・ダングラ</Who>は1795年6月に、財産を持つ人が治める国こそ社会の秩序にかなっている、とその考えを説明しました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The new system had a weak point. A third of the councils was elected every year, and the Directors could not
              dissolve the councils, nor the councils remove the Directors. When an election went the wrong way, the
              constitution offered no lawful way out. In October 1795, at the very start, royalists in Paris rose up against a decree
              that kept two thirds of the new councils for the Convention's own deputies, so that royalists could not win
              a majority in the first election. Barras called on a young general, <Who id="napoleon">Napoleon Bonaparte</Who>, to fire on them. Most of
              the Directors had voted to execute Louis XVI, so they feared the royalist right as much as the Jacobin left. They
              struck at each side in turn, and the see-saw below shows each swing. When elections went against them in 1797 and
              1798, they cancelled the results. The first time it was a <strong>coup</strong>, an illegal seizure of power by
              people inside the government, backed by soldiers.
            </>
          }
          ja={
            <>
              この新しいしくみには弱点がありました。議会は毎年3分の1ずつ選びなおされ、総裁は議会を解散できず、議会も総裁をやめさせることができませんでした。選挙の結果が思わしくないとき、憲法のなかには合法的な出口がなかったのです。発足したばかりの1795年10月、パリで王党派が蜂起しました。新しい議会の3分の2を国民公会の議員のなかから選ぶと定めた法令のために、最初の選挙で多数を取れなくなったからです。バラスは若い将軍<Who id="napoleon">ナポレオン・ボナパルト</Who>に、彼らに向けて大砲を撃たせました。総裁の多くはルイ16世の処刑に賛成していたので、左のジャコバン派と同じくらい右の王党派を恐れ、両方をかわるがわる打ちました。下のシーソーで、そのゆれを1つずつ見てみましょう。1797年と1798年に選挙で負けると、総裁たちはその結果を取り消しました。1回目は<strong>クーデタ</strong>でした。政府の内側にいる人々が兵士の力を借りて、法にそむいて権力をうばうことです。
            </>
          }
        />
      </p>
      <Seesaw />
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Historians have judged the Directory in different ways. For a long time it was remembered as corrupt and weak, the
                mess that Bonaparte cleaned up, which is how Bonaparte himself described it. Since the 1970s historians such as
                Isser Woloch and Martyn Lyons have shown a republic that held elections every year and that tried to govern by
                law. Most agree on one point, which the see-saw above shows: each time the voters frightened it, it broke its own
                rules.
              </>
            }
            ja={
              <>
                総裁政府の評価は、歴史家によって分かれます。長いあいだ、総裁政府は腐敗した弱い政府、ボナパルトが片づけた混乱として記憶されてきました。それはボナパルト自身が語った姿でもあります。1970年代からは、イサー・ウォロックやマーティン・ライオンズといった歴史家が、毎年選挙を行い、法にもとづいて治めようとした共和国の姿を示してきました。それでも、上のシーソーが示す1点では多くの歴史家の意見が一致しています。有権者の選択がこわくなるたびに、総裁政府は自分のルールを破ったのです。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="The general who paid his own way" ja="自分で戦費をかせいだ将軍" />
      </h2>
      <p>
        <T
          en={
            <>
              While the Directors balanced at home, the war went on abroad against Austria and Britain, the two great powers
              still fighting France after Prussia and Spain made peace in 1795. In 1796 Bonaparte, now 26 and newly married to{" "}
              <Who id="josephine">Joséphine de Beauharnais</Who>, took over the Army of Italy. In eighteen months he beat Piedmont and Austria and set up
              republics in northern Italy that France controlled. He also sent home money and works of art, and he negotiated
              peace on his own terms. A government that could not pay its soldiers now depended on a general who could.
            </>
          }
          ja={
            <>
              総裁たちが国内でつり合いを取っているあいだも、国外ではオーストリアとイギリスとの戦争が続いていました。1795年にプロイセンとスペインが和平を結んだあとも、フランスと戦いつづけていた2つの大国です。1796年、26歳で、<Who id="josephine">ジョゼフィーヌ・ド・ボアルネ</Who>と結婚したばかりのボナパルトが、イタリア方面軍の指揮をとりました。1年半のうちに彼はピエモンテとオーストリアを破り、フランスが動かす共和国を北イタリアに作りました。お金や美術品を本国へ送り、和平の交渉も自分の条件で進めました。兵士に給料を払えない政府が、それを払える将軍にたよるようになったのです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              In 1798, with Austria at peace and no French fleet strong enough to invade Britain, the Directory and its foreign
              minister, <Who id="talleyrand">Charles-Maurice de Talleyrand</Who>, sent Bonaparte to Egypt, a province of the
              Ottoman Empire, to threaten Britain's route to India. The army won its battles on land, but the British navy
              destroyed its fleet, and the army was stranded. In August 1799 Bonaparte left it behind and sailed for France.
            </>
          }
          ja={
            <>
              1798年、オーストリアとは和平が結ばれていましたが、フランスにはイギリスに攻めこめるほど強い艦隊がありませんでした。そこで総裁政府と外務大臣<Who id="talleyrand">シャルル＝モーリス・ド・タレーラン</Who>は、イギリスのインドへの道をおびやかすため、ボナパルトをオスマン帝国の領土だったエジプトへ送りました。軍は陸の戦いでは勝ちましたが、イギリス海軍に艦隊を沈められ、エジプトに取り残されました。1799年8月、ボナパルトは軍を残してフランスへ向かいました。
            </>
          }
        />
      </p>
      <Campaigns />
      <RealPhotos ids={["arcole", "rosetta-stone"]} />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                By 1799 the Directory was losing the war against a second coalition of Britain, Austria, and Russia, and its new
                forced loan on the rich made it more enemies. <Who id="sieyes">Emmanuel-Joseph Sieyès</Who>, the author of <em>What Is the Third
                Estate?</em> in 1789, had been elected a Director in May. He wanted a stronger government and needed a general to
                help him change the constitution. Bonaparte landed in France on 9 October. The next lesson follows what the two men did a month later.
              </>
            }
            ja={
              <>
                1799年には、総裁政府はイギリス、オーストリア、ロシアの第2回対仏大同盟との戦争に負けかけていて、金持ちに課した新しい強制借款でさらに敵を増やしていました。1789年に『第三身分とは何か』を書いた<Who id="sieyes">エマニュエル＝ジョゼフ・シエイエス</Who>は、5月に総裁になっていました。彼はもっと強い政府を求め、憲法を変えるのに手を貸す将軍を必要としていました。ボナパルトは10月9日にフランスに上陸しました。それから1か月後に2人が何をしたかを、次のレッスンで見ていきます。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
