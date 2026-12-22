import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { SuccessionTree } from "./hundred-years/SuccessionTree";
import { WarMap } from "./hundred-years/WarMap";
import { JourneyMap } from "./hundred-years/JourneyMap";
import "./HundredYears.css";

export default function HundredYearsLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              From 1337 to 1453, the kings of England fought the kings of France for the French crown and for land in
              France. Historians call it the <strong>Hundred Years' War</strong>, though it was really a string of wars
              with long truces between them. It started with a question that sounds simple: who should be king when a
              king dies without a son?
            </>
          }
          ja={
            <>
              1337年から1453年まで、イングランド王はフランス王位とフランスの土地をめぐってフランス王と戦いました。歴史家はこれを
              <strong>百年戦争</strong>
              と呼びますが、実際には長い休戦をはさんだいくつもの戦争の連なりでした。始まりは、かんたんそうに聞こえる1つの問いでした。息子のいない王が亡くなったら、誰が次の王になるのでしょうか。
            </>
          }
        />
      </p>

      <h2>
        <T en="Three kings and no sons" ja="3人の王、そして息子はいない" />
      </h2>
      <p>
        <T
          en={
            <>
              Philip IV had three sons, and each became king in turn: Louis X in 1314, Philip V in 1316, and Charles IV in
              1322. None of them left a son who lived. When Louis X died, his daughter Joan was passed over, and in 1317
              an assembly in Paris declared that a woman could not inherit the throne of France. When Philip V died, his
              daughters were passed over too.
            </>
          }
          ja={
            <>
              フィリップ4世には3人の息子がいて、順に王になりました。1314年にルイ10世、1316年にフィリップ5世、1322年にシャルル4世です。けれども、3人とも跡を継ぐ息子を残せませんでした。ルイ10世が亡くなったとき、娘のジャンヌは王位を継げず、1317年にはパリの会議が「女性はフランスの王位を継げない」と宣言しました。フィリップ5世が亡くなったときも、娘たちは王位を継げませんでした。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Charles IV died on 1 February 1328. His queen was pregnant, and on 1 April she gave birth to a girl. Two men
              now claimed the crown. <strong>Philip of Valois</strong> was Charles IV's cousin, the son of his father's
              brother. <strong>Edward III</strong>, king of England, was Charles IV's nephew, the son of his sister
              Isabella. Edward's side agreed that a woman could not reign, but argued that she could pass her right to her
              son. The French lords answered that Isabella could not pass on a right she did not have. They chose Philip,
              who was crowned Philip VI at Reims on 29 May 1328.
            </>
          }
          ja={
            <>
              シャルル4世は1328年2月1日に亡くなりました。王妃は妊娠していて、4月1日に女の子が生まれました。王位を求めたのは2人の男性です。
              <strong>ヴァロワ家のフィリップ</strong>
              は、シャルル4世の父の弟の息子、つまりいとこでした。イングランド王
              <strong>エドワード3世</strong>
              は、シャルル4世の姉妹イザベルの息子、つまり甥でした。エドワードの側も、女性が王になれないことは認めていました。ただし、女性は自分の権利を息子に伝えられる、と主張したのです。フランスの諸侯は、イザベルは自分が持っていない権利を伝えることはできない、と答えました。こうして諸侯はフィリップを選び、彼は1328年5月29日にランスでフィリップ6世として戴冠しました。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Who should be king in 1328?", ja: "1328年、誰が王になるべきか" }}
        hint={{
          en: "Switch the rule and watch the claim travel through the family tree to the heir.",
          ja: "ルールを切りかえて、継承の権利が家系図をたどって継承者へ届くようすを見てみましょう。",
        }}
      >
        <SuccessionTree />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                You may read that the "Salic law" kept women and their sons off the French throne. The Salic law was a
                code of the Franks from about the year 500, and it dealt with inheriting land, not crowns. Nobody cited
                it in 1316 or in 1328. A monk named Richard Lescot used it in 1358 against another claimant, Charles II of
                Navarre, and later French writers made it the standard reason for the choice of 1328.
              </>
            }
            ja={
              <>
                女性やその息子がフランス王になれなかったのは「サリカ法」のためだ、と書かれていることがあります。サリカ法は500年ごろのフランク人の法典で、土地の相続について定めたもので、王位についての法ではありません。1316年にも1328年にも、誰もこの法を持ち出していません。1358年に修道士リシャール・レスコが、別の王位請求者ナバラ王シャルル2世に反対するために使い、のちのフランスの著述家たちが、1328年の選択を説明する決まり文句にしたのです。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["hy-edward-iii", "hy-philip-vi"]} />

      <h2>
        <T en="A war that swung back and forth" ja="行ったり来たりした戦争" />
      </h2>
      <p>
        <T
          en={
            <>
              Edward III held Gascony, around Bordeaux, as a vassal of the French king. In 1337 Philip VI took it back,
              and Edward answered by claiming the crown of France. English armies were small, but their archers carried
              the <strong>longbow</strong>, which shot fast and far. They crushed the French knights at Crécy in 1346
              and took the port of Calais in 1347. At Poitiers in 1356, Edward's eldest son, the Black Prince, captured
              King John II of France.
            </>
          }
          ja={
            <>
              エドワード3世は、ボルドーを中心とするガスコーニュを、フランス王の家臣として治めていました。1337年にフィリップ6世がこれを取り上げると、エドワードはフランス王位を要求して応じました。イングランド軍は小さな軍でしたが、弓兵は速く遠くまで射ることのできる
              <strong>長弓</strong>
              を持っていました。彼らは1346年のクレシーでフランスの騎士たちを打ち破り、1347年には港町カレーを奪いました。1356年のポワティエでは、エドワードの長男の黒太子が、フランス王ジャン2世を捕虜にしました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Then the tide turned, more than once. Charles V won most of the lost land back in the 1370s. After 1415,
              Henry V of England conquered Normandy, and civil war in France pushed the duke of Burgundy onto England's
              side. In the end, French cannon finished the war. Scrub through the years below, and click a battle to see
              why it was won.
            </>
          }
          ja={
            <>
              そのあと、形勢は何度もひっくり返ります。1370年代には、シャルル5世が失った土地のほとんどを取り返しました。1415年からは、イングランドのヘンリー5世がノルマンディーを征服し、フランスの内戦のためにブルゴーニュ公がイングランドの側につきます。最後に戦争を終わらせたのは、フランスの大砲でした。下で年を動かし、戦いをクリックして、なぜ勝てたのかを見てみましょう。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Who held France, 1337 to 1453", ja: "フランスを支配したのは誰か（1337〜1453年）" }}
        hint={{
          en: "Drag the slider or press Play. Click a region or a battle marker. The borders are simplified, and many towns changed hands between these years.",
          ja: "スライダーを動かすか、再生を押してください。地域や戦いの印をクリックできます。境界は単純にしてあり、これらの年のあいだにも多くの町が持ち主を変えました。",
        }}
      >
        <WarMap />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                In the middle of the war came the <strong>Black Death</strong>, a plague that swept across Europe from
                1346 to 1353 and reached France in 1348. Historians' estimates of how many Europeans died range from about
                a quarter to more than half. Records are patchy, so no one knows the exact number.
              </>
            }
            ja={
              <>
                戦争のさなかの1346年から1353年にかけて、
                <strong>黒死病（ペスト）</strong>
                がヨーロッパじゅうに広がり、1348年にはフランスにも達しました。ヨーロッパで亡くなった人の割合について、歴史家の推定は約4分の1から半分以上まで幅があります。記録が十分に残っていないため、正確な数は誰にもわかりません。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["hy-crecy", "hy-tournai", "hy-black-prince-tomb"]} />
      <RealPhotos ids={["hy-agincourt", "hy-henry-v"]} title={{ en: "Agincourt, 1415", ja: "アジャンクールの戦い（1415年）" }} />

      <h2>
        <T en="Joan of Arc" ja="ジャンヌ・ダルク" />
      </h2>
      <p>
        <T
          en={
            <>
              By 1428, England and Burgundy held Paris and the north. The dauphin Charles, son of Charles VI, had not been
              crowned, and his enemies mocked him as the "king of Bourges", after one of the few regions he still held.
              That October an English army laid siege to Orléans, the key to the lands south of the Loire.
            </>
          }
          ja={
            <>
              1428年には、イングランドとブルゴーニュがパリと北フランスを押さえていました。シャルル6世の息子である王太子シャルルはまだ戴冠しておらず、敵からは、彼に残された数少ない地域の名をとって「ブールジュの王」とからかわれていました。その年の10月、イングランド軍は、ロワール川より南の土地への入り口であるオルレアンを包囲しました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Then a farm girl of about 17 from Domrémy, Joan, came to Charles and said that God had sent her. In 1429
              she helped break the siege of Orléans and brought him to Reims to be crowned. A year later the Burgundians
              captured her, and in 1431 a church court working for the English had her burned as a heretic. A new church
              trial overturned the verdict in 1456, and the Catholic Church made her a saint in 1920.
            </>
          }
          ja={
            <>
              そこへ、ドンレミ村から来た17歳ごろの農家の娘ジャンヌがシャルルのもとを訪れ、自分は神に遣わされたと告げました。1429年、彼女はオルレアンの包囲を破るのを助け、シャルルをランスへ連れて行って戴冠させました。1年後、彼女はブルゴーニュ軍に捕らえられ、1431年にはイングランドのために働く教会の裁判で、異端として火あぶりにされました。1456年に開かれた新しい教会の裁判がこの判決を取り消し、1920年にカトリック教会は彼女を聖人としました。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Joan of Arc's journey, 1429 to 1431", ja: "ジャンヌ・ダルクの旅（1429〜1431年）" }}
        hint={{
          en: "Press Follow Joan, or click a stop. The colors show who held each region in early 1429.",
          ja: "「ジャンヌを追う」を押すか、場所をクリックしてください。色は1429年はじめに各地域を支配していた勢力を示します。",
        }}
      >
        <JourneyMap />
      </Stage>
      <RealPhotos ids={["hy-chinon", "hy-orleans", "hy-coronation"]} />
      <p>
        <T
          en={
            <>
              No one painted Joan from life. The only picture made while she lived is a doodle by a clerk in Paris who
              never saw her. He drew her with long hair and a dress, though she wore her hair short and dressed as a
              soldier. Every later picture of her is imagined.
            </>
          }
          ja={
            <>
              ジャンヌを目の前にして描いた絵はありません。生前に描かれた唯一の絵は、彼女を見たことのないパリの書記のいたずら書きです。彼は長い髪でドレス姿のジャンヌを描きましたが、実際の彼女は髪を短くし、兵士の服を着ていました。そのあとに描かれたジャンヌの絵は、すべて想像によるものです。
            </>
          }
        />
      </p>
      <RealPhotos ids={["hy-joan-sketch", "hy-joan-champion", "hy-charles-vii"]} title={{ en: "Faces of 1429", ja: "1429年の顔ぶれ" }} />
      <p>
        <T
          en={
            <>
              After Joan's death the war went on for 22 more years. Burgundy made peace with Charles VII in 1435, and Paris
              opened its gates to his army in 1436. In 1453 the English lost Bordeaux, and of all their lands in France
              they kept only Calais. Charles VII came out of the war with paid companies of soldiers that stayed in
              service in peacetime, so the king no longer had to wait for his lords to bring their men.
            </>
          }
          ja={
            <>
              ジャンヌの死後も、戦争はさらに22年続きました。1435年にブルゴーニュはシャルル7世と和解し、1436年にはパリがシャルルの軍に門を開きます。1453年にイングランドはボルドーを失い、フランスの領土で残ったのはカレーだけになりました。戦争を終えたシャルル7世は、平和なときも解散しない、給料で雇った兵士の部隊を持っていました。王はもう、諸侯が兵を連れてくるのを待たなくてよくなったのです。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
