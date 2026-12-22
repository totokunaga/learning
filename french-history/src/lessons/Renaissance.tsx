import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { ChambordExplorer } from "./renaissance/ChambordExplorer";
import { WarsChain } from "./renaissance/WarsChain";
import "./Renaissance.css";

export default function RenaissanceLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en="In 1494, King Charles VIII of France led an army into Italy to claim the kingdom of Naples. French kings fought wars in Italy for the next 65 years. They kept almost nothing they conquered there, but they brought home Italian painters, builders, and ideas. This lesson follows that art to the Loire valley. Then it follows France into 36 years of civil war between Catholics and Protestants."
          ja="1494年、フランス王シャルル8世は、ナポリ王国の王位を求めて軍を率いてイタリアへ攻めこみました。その後65年にわたり、フランスの王たちはイタリアで戦争を続けます。イタリアで征服した土地はほとんど残りませんでしたが、王たちはイタリアの画家や建築家、そして新しい考え方をフランスへ持ち帰りました。このレッスンでは、まずその芸術をたどってロワール川の流域へ行きます。そのあと、カトリックとプロテスタントが36年間戦った内戦を見ていきます。"
        />
      </p>

      <h2>
        <T en="Francis I brings Italy home" ja="フランソワ1世がイタリアを持ち帰る" />
      </h2>
      <p>
        <T
          en="Francis I became king in 1515, at 20. The same year he beat the Swiss army at Marignano, near Milan. In 1516 he invited Leonardo da Vinci, then 64, to live in France. Leonardo settled at Clos Lucé, a manor house 500 meters from the royal château of Amboise, with the title of first painter, engineer, and architect of the king. He died there on 2 May 1519. A few months later, in September 1519, work began on a new château in the forest of Chambord."
          ja="フランソワ1世は1515年、20歳で王になりました。同じ年、ミラノ近くのマリニャーノでスイスの軍を破っています。1516年、彼は64歳のレオナルド・ダ・ヴィンチをフランスに招きました。レオナルドは、王の城であるアンボワーズ城から500 mのところにある館、クロ・リュセに住み、「王の首席画家・技師・建築家」という肩書きを与えられました。彼は1519年5月2日にそこで亡くなります。その数か月後の1519年9月、シャンボールの森で新しい城館の工事が始まりました。"
        />
      </p>
      <RealPhotos ids={["rn-francis-i", "rn-leonardo", "rn-mona-lisa"]} />

      <Stage
        title={{ en: "Explore Chambord", ja: "シャンボール城を探検しよう" }}
        hint={{
          en: "Click a part of the château, or a name below it. Turn on Color by origin to see which ideas came from Italy. The drawing is simplified.",
          ja: "城の部分か、その下の名前をクリックしてみましょう。「由来で色分け」をオンにすると、どの発想がイタリアから来たのかがわかります。図は簡単にしたものです。",
        }}
      >
        <ChambordExplorer />
      </Stage>
      <RealPhotos ids={["rn-chambord", "rn-chambord-stairs", "rn-chambord-core"]} />
      <Callout kind="fact">
        <p>
          <T
            en="In 1539, at Villers-Cotterêts, Francis I ordered that court rulings and legal records be written in French instead of Latin. Parts of this ordinance are still law in France today."
            ja="1539年、フランソワ1世はヴィレール＝コトレの王令で、裁判の判決や法律の記録をラテン語ではなくフランス語で書くよう命じました。この王令の一部は、今もフランスの法律として生きています。"
          />
        </p>
      </Callout>

      <h2>
        <T en="A new church divides France" ja="新しい教会がフランスを分ける" />
      </h2>
      <p>
        <T
          en="In 1517, the German monk Martin Luther attacked the sale of indulgences, and the Protestant Reformation began. Its most influential French leader was John Calvin, born at Noyon in 1509. He fled France in 1534 and published his Institutes of the Christian Religion in 1536. From Geneva, he trained pastors and sent them into France. French Protestants who followed his teaching came to be called Huguenots. By 1562 there were perhaps 2 million of them, and many were nobles."
          ja="1517年、ドイツの修道士マルティン・ルターが贖宥状（免罪符）の販売を批判し、宗教改革が始まりました。フランス人で最も大きな影響を与えた指導者は、1509年にノワイヨンで生まれたジャン・カルヴァンです。彼は1534年にフランスを逃れ、1536年に『キリスト教綱要』を出版しました。その後はジュネーヴで牧師を育て、フランスへ送りこみます。カルヴァンの教えに従ったフランスのプロテスタントは、ユグノーと呼ばれるようになりました。1562年には200万人ほどになり、その中には貴族も多くいました。"
        />
      </p>
      <p>
        <T
          en={
            <>
              Most people then believed a kingdom could hold only one faith. A common saying was <i>une foi, une loi, un roi</i>: one faith, one law, one king. Kings were crowned at Reims with holy oil and swore to protect the Church. A Protestant church that refused the king's religion looked like a threat to the king himself.
            </>
          }
          ja={
            <>
              当時の多くの人は、1つの王国には1つの信仰しかありえないと考えていました。「1つの信仰、1つの法、1人の王」（<i>une foi, une loi, un roi</i>）ということわざもありました。王はランスで聖なる油を注がれて戴冠し、教会を守ると誓いました。王の宗教を拒むプロテスタントの教会は、王そのものへの脅威に見えたのです。
            </>
          }
        />
      </p>
      <RealPhotos ids={["rn-calvin", "rn-catherine"]} />

      <h2>
        <T en="Eight wars in 36 years" ja="36年間に8回の戦争" />
      </h2>
      <p>
        <T
          en="From 1562 to 1598, France fought eight civil wars over religion. Each war ended in a peace that one side or the other broke. Step through the chain below. Each event caused the next one, and the map shows where it happened."
          ja="1562年から1598年まで、フランスでは宗教をめぐる内戦が8回起こりました。戦争のたびに和平が結ばれましたが、どちらかの側がそれを破りました。下の出来事を1つずつ進めてみましょう。どの出来事も次の出来事の原因になっています。地図はそれが起きた場所を示します。"
        />
      </p>
      <Stage
        title={{ en: "The Wars of Religion, cause by cause", ja: "宗教戦争を原因からたどる" }}
        hint={{
          en: "Press What happened next, or click a year. Squares are Protestant strongholds and circles are Catholic cities. The map is simplified. Many towns changed sides, and the places near Paris are spread apart so they do not overlap.",
          ja: "「次に起きたこと」を押すか、年をクリックしましょう。四角はプロテスタントの拠点、丸はカトリックの都市です。地図は簡単にしたものです。多くの町が途中で側を変えました。また、パリ近くの場所は重ならないよう少し離して描いています。",
        }}
      >
        <WarsChain />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Henry IV is supposed to have said <i>Paris vaut bien une messe</i>, "Paris is well worth a mass." No reliable source from his lifetime records him saying it. The line fits what he did, which may be why people kept repeating it.
              </>
            }
            ja={
              <>
                アンリ4世は「パリはミサに値する」（<i>Paris vaut bien une messe</i>）と言ったとされています。しかし、彼の生きていた時代の信頼できる史料には、この言葉は残っていません。彼のしたことにぴったり合う言葉なので、くり返し語られてきたのかもしれません。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["rn-wassy", "rn-bartholomew"]} />

      <h2>
        <T en="What the Edict of Nantes gave" ja="ナントの勅令が認めたこと" />
      </h2>
      <p>
        <T
          en="The edict did not make France Protestant, and it did not treat the two faiths as equals. Catholicism stayed the religion of the king and of the kingdom. What Protestants gained was a protected place inside it. They could worship in named towns and in the houses of Protestant lords, hold any public office, and bring lawsuits before special courts with both Catholic and Protestant judges. For their safety, they kept fortified towns with their own soldiers, such as La Rochelle. Louis XIV revoked the edict in 1685, as the next lesson shows."
          ja="勅令はフランスをプロテスタントの国にしたわけでも、2つの信仰を対等にしたわけでもありません。カトリックは王と王国の宗教のままでした。プロテスタントが手に入れたのは、その王国の中で守られた居場所です。指定された町や、プロテスタントの領主の屋敷で礼拝できました。どんな公職にもつけましたし、カトリックとプロテスタントの裁判官がともに座る特別な法廷で裁判を受けられました。身を守るために、ラ・ロシェルのように自分たちの兵がいる要塞都市も持てました。次のレッスンで見るように、ルイ14世は1685年にこの勅令を廃止します。"
        />
      </p>
      <RealPhotos ids={["rn-henry-iv", "rn-edict"]} />
    </MotionConfig>
  );
}
