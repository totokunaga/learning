import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../../components/ui";
import { Cast } from "../../components/Cast";
import { EventAtlas } from "../../components/EventAtlas";
import { RealPhotos } from "../../components/RealPhotos";
import { Who } from "../../components/Who";
import { CARIBBEAN } from "../../geo/views";
import { T } from "../../i18n";
import { CARIBBEAN_EVENTS } from "./rights/caribbean";
import { Declarations } from "./rights/Declarations";
import { RightsLanes } from "./rights/RightsLanes";
import "./Rights.css";

/** Words quoted in French, shown as they were spoken or written. */
const CLERMONT = { quote: "Il faut tout refuser aux Juifs comme nation, et tout accorder aux Juifs comme individus." };

export default function RightsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              This lesson goes back to 1789. The Declaration of the Rights of Man and of the Citizen, adopted that August, said
              that men are born and remain free and equal in rights. But it did not say which men. For the
              next fifteen years, deputies, petitioners, and rebels fought over the answer, one group at a time. Protestants and Jews
              asked whether a citizen had to be Catholic. Free people of color, people of African or mixed descent in the
              colonies who were not enslaved, asked whether he had to be white. Women asked why the
              word <em>homme</em>, which means both "human being" and "man", seemed to mean only men. And the enslaved people of
              Saint-Domingue answered with an uprising that ended slavery there and made a new country.
            </>
          }
          ja={
            <>
              このレッスンでは1789年にもどります。その年の8月に採択された人権宣言は、人は自由で権利において平等なものとして生まれ、そうありつづけると述べました。けれども、それがどの「人」なのかは書いていませんでした。それから15年のあいだ、議員や請願者や反乱者が、集団ごとにその答えをめぐって争いました。プロテスタントとユダヤ人は、市民はカトリックでなければならないのかと問いました。自由有色人、つまり植民地に住む、奴隷ではないアフリカ系や混血の人々は、市民は白人でなければならないのかと問いました。女性たちは、「人間」と「男性」の両方を意味する
              <em>homme</em>
              という語が、なぜ男性だけを指すように見えるのかと問いました。そしてサン＝ドマングの奴隷たちは、蜂起によって答えました。その蜂起は島の奴隷制を終わらせ、新しい国を生みました。
            </>
          }
        />
      </p>
      <Cast ids={["gregoire", "olympe-de-gouges", "condorcet", "sonthonax", "belley", "toussaint-louverture", "dessalines", "napoleon"]} />

      <h2>
        <T en="Citizens of another faith" ja="ちがう信仰を持つ市民" />
      </h2>
      <p>
        <T
          en={
            <>
              In 1685 <Who id="louis-xiv">Louis XIV</Who> revoked the Edict of Nantes, the law of 1598 that had let Protestants worship in set places,
              and from then on Protestant worship was banned in France. In November 1787{" "}
              <Who id="louis-xvi">Louis XVI</Who> let Protestants register their marriages and births, but still kept them out of public worship and office. On
              24 December 1789 the Assembly opened every post to non-Catholics, but said it was deciding nothing yet about the
              Jews. Three months later it chose a Protestant pastor,{" "}
              <Who id="rabaut-saint-etienne">Jean-Paul Rabaut Saint-Étienne</Who>, as its president.
            </>
          }
          ja={
            <>
              1598年のナントの勅令は、決められた場所でプロテスタントが礼拝することを認めていました。ところが1685年、<Who id="louis-xiv">ルイ14世</Who>がこの勅令を廃止し、それからフランスではプロテスタントの礼拝は禁じられました。1787年11月、<Who id="louis-xvi">ルイ16世</Who>はプロテスタントが結婚と出生を届け出ることを認めましたが、公の礼拝と公職からは締め出したままでした。1789年12月24日、議会はすべての職をカトリック以外の人々に開きましたが、ユダヤ人についてはまだ何も決めないとしました。その3か月後、議会はプロテスタントの牧師<Who id="rabaut-saint-etienne">ジャン＝ポール・ラボー・サン＝テティエンヌ</Who>を議長に選びました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The Jews of France were harder for the deputies to accept. A few thousand Sephardic Jews, whose families had come
              from Spain and Portugal, lived in Bordeaux and Bayonne. Most of the rest were Ashkenazic Jews, whose families had
              come from the German lands. They lived in Alsace and Lorraine on the eastern border, were poorer, spoke Yiddish,
              and were resented by many Christian neighbors. In the debate of December 1789 the <Who id="clermont-tonnerre">Count of Clermont-Tonnerre</Who> stated the bargain:{" "}
              <q lang="fr">{CLERMONT.quote}</q> Everything must be refused to the Jews as a nation, and everything granted to them as
              individuals. Equality would cost them their own courts and their community's self-rule.
            </>
          }
          ja={
            <>
              議員たちにとって、フランスのユダヤ人を受け入れるのはもっとむずかしいことでした。ボルドーとバイヨンヌには、先祖がスペインやポルトガルから来た数千人のセファルディム系ユダヤ人が住んでいました。残りの多くは、先祖がドイツ語圏から来たアシュケナジム系ユダヤ人です。東の国境にあるアルザスとロレーヌに住み、より貧しく、イディッシュ語を話し、キリスト教徒の隣人の多くから反感を持たれていました。1789年12月の討論で、<Who id="clermont-tonnerre">クレルモン＝トネール伯爵</Who>は
              <q lang="fr">{CLERMONT.quote}</q>
              と述べて、取り引きの条件を示しました。民族としてのユダヤ人にはすべてを拒み、個人としてのユダヤ人にはすべてをあたえねばならない、という意味です。つまりユダヤ人は、平等と引きかえに、自分たちの裁判所と共同体の自治を手放すことになるのです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The Sephardim became citizens in January 1790, but the Jews of the east had to wait until September 1791, over the protests of
              deputies from Alsace. The priest <Who id="gregoire">Henri Grégoire</Who>, who
              pushed for both, also wanted Jews to give up much of what made them different. Historians still argue whether to read
              him as a champion of equality or as a reformer who wanted Jews to vanish into the nation.
            </>
          }
          ja={
            <>
              セファルディムは1790年1月に市民となりましたが、東部のユダヤ人が市民となったのは、アルザスの議員たちの反対をおしきった1791年9月になってからでした。両方を後押しした<Who id="gregoire">グレゴワール神父</Who>は、ユダヤ人にほかの人とちがう暮らし方の多くを捨ててほしいとも考えていました。グレゴワールを平等の擁護者と見るか、ユダヤ人を国民のなかに溶かして消そうとした改革者と見るかは、今も歴史家のあいだで意見が分かれています。
            </>
          }
        />
      </p>

      <h2>
        <T en="The rights of woman" ja="女性の権利" />
      </h2>
      <p>
        <T
          en={
            <>
              A few revolutionaries saw the gap. In July 1790 the mathematician <Who id="condorcet">Condorcet</Who> asked why women, who could become pregnant
              or fall ill for a while, should lose rights that no one dreamed of denying to men who had gout every winter. In
              September 1791, the month the first constitution became law with votes for men only, the playwright <Who id="olympe-de-gouges">Olympe de Gouges</Who>{" "}
              published the <strong>Declaration of the Rights of Woman and of the Female Citizen</strong>. She took the 1789 text and
              rewrote it article by article.
            </>
          }
          ja={
            <>
              このすき間に気づいた革命家もわずかにいました。1790年7月、数学者<Who id="condorcet">コンドルセ</Who>はこう問いかけました。毎年冬に痛風になる男性から権利を取り上げようとは、だれも考えない。それなのに、妊娠したり一時的に体をこわしたりすることがあるからといって、なぜ女性は権利を失わなければならないのか、と。1791年9月、男性にだけ選挙権をあたえる最初の憲法が成立したその月に、劇作家<Who id="olympe-de-gouges">オランプ・ド・グージュ</Who>は<strong>『女性および女性市民の権利宣言』</strong>を発表しました。ド・グージュは1789年の文章を、条文ごとに書きかえたのです。
            </>
          }
        />
      </p>
      <Declarations />
      <p>
        <T
          en={
            <>
              Women did take part in politics. They marched on Versailles in October 1789, joined clubs, and signed petitions. In May
              1793 <Who id="pauline-leon">Pauline Léon</Who> and <Who id="claire-lacombe">Claire Lacombe</Who> founded the Society of Revolutionary Republican Women. That autumn the Jacobins
              turned on it for siding with the Enragés, radicals who demanded harsher punishments for hoarders and speculators
              than the government wanted. After its members came to blows with market women in late October, the Convention
              banned all women's clubs on 30 October 1793. The deputy <Who id="amar">André Amar</Who> asked it whether women
              had the moral and physical strength that political rights required, and answered that public opinion said no. Four
              days later de Gouges was guillotined for a poster that asked voters to choose their own form of government. One
              of the choices was a constitutional monarchy, and a law of March 1793 made calling for a king's return a crime
              punished by death.
            </>
          }
          ja={
            <>
              女性たちは実際に政治に加わっていました。1789年10月にはヴェルサイユへ行進し、クラブに入り、請願書に署名しました。1793年5月、<Who id="pauline-leon">ポーリーヌ・レオン</Who>と<Who id="claire-lacombe">クレール・ラコンブ</Who>は「革命共和主義女性協会」をつくりました。その秋、ジャコバン派はこの協会を攻撃しました。協会が急進派の「アンラジェ（過激派）」の側についていたからです。アンラジェは、買い占めや投機をする者に、政府が望むよりもきびしい罰を求めていました。10月の終わりに会員たちが市場の女性たちとなぐり合いになると、1793年10月30日、国民公会は女性のクラブをすべて禁止しました。議員<Who id="amar">アンドレ・アマール</Who>は、女性に政治上の権利を使うだけの精神と体の力があるのかと問い、世論はそれを認めないと答えました。その4日後、ド・グージュは、政治体制を有権者自身に選ばせようと呼びかけるポスターを書いたために、ギロチンで処刑されました。選択肢の1つは立憲君主政で、1793年3月の法律は、国王の復活を求めることを死刑にあたる罪としていました。
            </>
          }
        />
      </p>
      <RealPhotos ids={["women-club"]} />
      <Callout kind="idea">
        <T
          en={
            <>
              Historians read this story in two ways. Joan Landes argued in 1988 that the Revolution built its idea of the citizen
              against women, and that the republic was male by design. Dominique Godineau, writing the same year about the women of
              the Paris crowds, showed how much they did in politics without the vote, and how hard the men in power worked to send
              them home.
            </>
          }
          ja={
            <>
              歴史家はこの話を2通りに読みます。ジョーン・ランデスは1988年に、革命は女性を締め出す形で市民という考えをつくった、つまり共和国ははじめから男性のものとして設計されていた、と論じました。同じ年、パリの民衆の女性たちについて書いたドミニク・ゴディノーは、彼女たちが選挙権なしにどれほど政治にかかわったか、そして権力をにぎる男性たちが彼女たちを家に帰そうとどれほど力をつくしたかを示しました。
            </>
          }
        />
      </Callout>

      <h2>
        <T en="Saint-Domingue: the enslaved free themselves" ja="サン＝ドマング：自分たちの手で自由に" />
      </h2>
      <p>
        <T
          en={
            <>
              Saint-Domingue, today's Haiti, was the French colony on the western third of Hispaniola, an island in the
              Caribbean. It produced more sugar and coffee than any other colony in the world. In 1789 it held about 465,000 enslaved people, most of them born in Africa, alongside about 30,000 whites and
              about 28,000 free people of color, some of whom owned plantations and enslaved people themselves. Free men of color
              such as <Who id="raimond">Julien Raimond</Who>, himself the owner of more than a hundred enslaved people, lobbied in Paris for equal rights. When <Who id="oge">Vincent Ogé</Who> took up arms for those rights in 1790, the
              colony's court had him broken on the wheel.
            </>
          }
          ja={
            <>
              サン＝ドマングは、今のハイチにあたるフランスの植民地で、カリブ海のイスパニョーラ島の西の3分の1をしめていて、世界のどの植民地よりも多くの砂糖とコーヒーを生産していました。1789年、そこには約46万5000人の奴隷がいて、その多くはアフリカ生まれでした。ほかに白人が約3万人、自由有色人が約2万8000人いて、自由有色人のなかには農園と奴隷を持つ人もいました。自分も100人以上の奴隷を持っていた<Who id="raimond">ジュリアン・レモン</Who>のような自由有色人の男性は、パリで平等な権利を求めて働きかけました。1790年に<Who id="oge">ヴァンサン・オジェ</Who>がその権利のために武器を取ると、植民地の裁判所は彼を車裂きの刑に処しました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              In August 1791 the enslaved rose up. Historians of the Haitian Revolution such as Carolyn Fick and Laurent Dubois stress that
              it was their own work. The enslaved planned it on the plantations. Men such as <Who id="boukman">Boukman</Who>, <Who id="jean-francois">Jean-François</Who>, and{" "}
              <Who id="biassou">Georges Biassou</Who> led it, and later <Who id="toussaint-louverture">Toussaint Louverture</Who>, a freed man who became its greatest general. With the uprising
              spreading, the Legislative Assembly gave free men of color the same political rights as whites in April 1792, and
              sent commissioners, among them <Who id="sonthonax">Léger-Félicité Sonthonax</Who>, to enforce the law. In August 1793 Sonthonax freed the
              enslaved of the north. The Republic needed them as soldiers against Spain, which held the eastern part of the
              island, and Britain, which invaded in September. Historians still debate whether his ideals or the need to keep
              the colony moved him more. <Who id="belley">Jean-Baptiste Belley</Who>, who said he was born on the island of Gorée off West Africa and had
              bought his own freedom, came to Paris with two other deputies from Saint-Domingue to defend Sonthonax's decree. On
              4 February 1794, the day after they took their seats, the Convention abolished slavery in every colony.
            </>
          }
          ja={
            <>
              1791年8月、奴隷たちが蜂起しました。キャロリン・フィックやローラン・デュボワのようなハイチ革命の歴史家は、蜂起が奴隷たち自身の手によるものだったことを強調します。奴隷たちは農園で計画を立て、<Who id="boukman">ブクマン</Who>、<Who id="jean-francois">ジャン＝フランソワ</Who>、<Who id="biassou">ジョルジュ・ビアスー</Who>らが蜂起を率いました。のちに率いたのは、解放奴隷で、その最大の将軍となる<Who id="toussaint-louverture">トゥサン・ルーヴェルチュール</Who>です。蜂起が広がるなか、立法議会は1792年4月、自由有色人の男性に白人と同じ政治的権利をあたえ、それを実行させるために<Who id="sonthonax">レジェ＝フェリシテ・ソントナ</Who>らの委員をサン＝ドマングへ送りました。1793年8月、ソントナは北部の奴隷を解放しました。共和国は、島の東側を治めるスペインと、9月に攻めこんでくることになるイギリスに対抗するため、彼らを兵士として必要としていました。ソントナを動かしたのが理想だったのか、植民地を守る必要だったのかは、今も歴史家のあいだで議論があります。<Who id="belley">ジャン＝バティスト・ベレー</Who>は、西アフリカ沖のゴレ島で生まれたと語っていた元奴隷で、自分で自由を買い取っていました。そのベレーが、ソントナの宣言を守るため、ほかの2人の議員とともにサン＝ドマングからパリに来ました。そして1794年2月4日、ベレーたちが議席についた翌日、国民公会はすべての植民地で奴隷制を廃止しました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              In 1802 <Who id="napoleon">Bonaparte</Who> sent an army to take back Saint-Domingue, and that summer he restored slavery in Guadeloupe. When
              the news reached Saint-Domingue, the people who had lived free for nearly ten years turned on the French army,
              which yellow fever was already killing. They beat it, and on 1 January 1804 <Who id="dessalines">Jean-Jacques Dessalines</Who> declared
              Haiti independent.
            </>
          }
          ja={
            <>
              1802年、<Who id="napoleon">ボナパルト</Who>はサン＝ドマングを取りもどすために軍を送り、その夏にはグアドループで奴隷制を復活させました。その知らせがサン＝ドマングに届くと、10年近く自由に生きてきた人々は、すでに黄熱病で多くの兵を失っていたフランス軍に立ち向かいました。そしてフランス軍を打ち破り、1804年1月1日、<Who id="dessalines">ジャン＝ジャック・デサリーヌ</Who>がハイチの独立を宣言しました。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "The Haitian Revolution, 1791–1804", ja: "ハイチ革命（1791〜1804年）" }}
        hint={{
          en: "Press play or step through the events. Each card says what happened and why it happened there and then.",
          ja: "再生するか、出来事を1つずつ進めてみましょう。カードには、何が起きたか、なぜその時その場所で起きたのかが書いてあります。",
        }}
      >
        <EventAtlas view={CARIBBEAN} label={{ en: "Map of the Haitian Revolution and of Guadeloupe", ja: "ハイチ革命とグアドループの地図" }} events={CARIBBEAN_EVENTS} />
      </Stage>
      <RealPhotos ids={["abolition-decree", "haiti-independence"]} />

      <h2>
        <T en="Who had which rights, and when" ja="だれが、いつ、どの権利を持っていたか" />
      </h2>
      <p>
        <T
          en={
            <>
              The grid below puts the groups side by side. Rights for religious minorities came early and mostly stayed.
              Rights for people of color came late, through war and uprising. Guadeloupe lost them in 1802, and in Martinique,
              which Britain held from 1794 to 1802, slavery lasted until 1848. Women's rights in the family grew a little in
              1792, when a law let wives seek divorce on the same grounds as husbands, and shrank again under Napoleon. No woman
              in France voted until 1945.
            </>
          }
          ja={
            <>
              下の表は、それぞれの集団をならべて示しています。宗教的少数派の権利は早く認められ、おおむね続きました。それに対して有色人の権利は、戦争と蜂起を通じて、おくれて認められました。グアドループでは1802年に取り上げられ、1794年から1802年までイギリスが占領していたマルティニークでは、奴隷制が1848年まで続きました。家族のなかの女性の権利は、1792年に妻も夫と同じ理由で離婚を求められる法律ができて少し広がり、ナポレオンのもとでまた狭まりました。そしてフランスの女性は、1945年まで一人も投票できませんでした。
            </>
          }
        />
      </p>
      <RightsLanes />
      <Callout kind="idea">
        <T
          en={
            <>
              Why did rights spread at all? The historian Lynn Hunt argues that once rights had been declared for "man", each excluded
              group could claim them in the same words, and the debate moved from one group to the next, though the deputies stopped short of women. The Haitian anthropologist
              Michel-Rolph Trouillot answers that the Haitian Revolution was "unthinkable" even to the boldest Europeans of its day.
              The enslaved of Saint-Domingue took up arms for their freedom two years before any French official declared them free.
            </>
          }
          ja={
            <>
              そもそも、なぜ権利は広がったのでしょう。歴史家リン・ハントは、いったん「人」の権利が宣言されると、締め出された集団はどれも同じ言葉で権利を求めることができ、議論はひとつの集団から次の集団へと進んでいったと論じます。ただし議員たちは、女性の手前で止まりました。これに対して、ハイチ出身の人類学者ミシェル＝ロルフ・トルイヨは、ハイチ革命は当時のもっとも大胆なヨーロッパ人にとってさえ「考えられない」ことだったと応じます。サン＝ドマングの奴隷たちは、フランスの役人が奴隷の解放を宣言する2年前に、自分たちの自由のために武器を取っていたのです。
            </>
          }
        />
      </Callout>
      <p>
        <T
          en={
            <>
              The course ends here. In 1789 France had a king, and its people were divided into three estates with different
              privileges. By 1804 it had an emperor and one Civil Code for the whole country, which kept much of the equality
              before the law won in 1789 but made wives obey their husbands. Its richest colony had become Haiti, freed by
              the people once enslaved there. The Revolution's words outlived the governments that wrote them. In 1848 the decree that ended slavery in the French
              colonies for good called slavery a flagrant violation of the republican motto, Liberty, Equality, Fraternity.
            </>
          }
          ja={
            <>
              このコースはここで終わります。1789年のフランスには国王がいて、人々はそれぞれ特権のちがう3つの身分に分かれていました。1804年になると、フランスには皇帝がいて、国じゅうに共通する1つの民法典がありました。民法典は1789年に勝ち取られた法の前の平等の多くを残しましたが、妻には夫に従うことを求めました。いちばん豊かだった植民地は、かつてそこで奴隷にされていた人々の手で解放され、ハイチになっていました。革命の言葉は、それを書いた政府がたおれたあとも生きのこりました。1848年、フランスの植民地で奴隷制を最終的に廃止した法令は、奴隷制を共和国の標語「自由・平等・友愛」へのあからさまな違反だとよびました。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
