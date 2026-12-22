import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { Vassals } from "./capetians/Vassals";
import { DomainMap } from "./capetians/DomainMap";
import { GothicWall } from "./capetians/GothicWall";
import "./Capetians.css";

export default function CapetiansLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="cp-lesson">
        <p>
          <T
            en={
              <>
                In 987 the great lords of the West Frankish kingdom chose a new king, Hugh Capet. His family, the{" "}
                <strong>Capetians</strong>, passed the crown from father to son until 1328. Branches of the same family
                held the throne, with breaks, until 1848. Yet the first Capetian kings were weaker than many of their own nobles.
              </>
            }
            ja={
              <>
                987年、西フランク王国の大諸侯たちは、ユーグ・カペーを新しい王に選びました。彼の一族<strong>カペー朝</strong>
                は、1328年まで父から息子へと王冠を受けつぎます。同じ一族の分家は、とぎれた時期をはさみながら、1848年まで王位を保ちました。ところが、最初のころのカペー朝の王は、自分の家臣である貴族の多くよりも弱い存在でした。
              </>
            }
          />
        </p>

        <h2>
          <T en="A king with little land" ja="土地の少ない王" />
        </h2>
        <p>
          <T
            en={
              <>
                Louis V, the last Carolingian king, died in a hunting accident in May 987. Adalbero, archbishop of Reims,
                gathered the great lords at Senlis, and they elected Hugh. Hugh's own lands, called the{" "}
                <strong>royal domain</strong>, were towns and estates between Paris and Orléans, about 1,000 square
                kilometers. The duke of Normandy and the count of Flanders each ruled far more land than that.
              </>
            }
            ja={
              <>
                カロリング朝最後の王ルイ5世は、987年5月に狩りの事故で亡くなりました。ランス大司教アダルベロンが大諸侯たちをサンリスに集め、彼らはユーグを王に選びました。ユーグが自分で治める土地を
                <strong>王領</strong>
                と呼びます。それはパリとオルレアンのあいだにある町や領地で、広さは約1,000平方キロメートルでした。ノルマンディー公やフランドル伯は、それぞれこれよりはるかに広い土地を治めていました。
              </>
            }
          />
        </p>
        <p>
          <T
            en={
              <>
                Hugh had his son Robert crowned in December 987, while Hugh himself was still alive. Later kings did the
                same for two centuries. From 987 to 1316, every Capetian king left a son to follow him, so the lords never
                had the chance to elect someone else.
              </>
            }
            ja={
              <>
                ユーグは、自分が生きているうちの987年12月に、息子ロベールを王として戴冠させました。その後の王たちも、200年にわたって同じことをしました。987年から1316年まで、カペー朝の王はみな跡をつぐ息子を残したので、諸侯たちが別の人を王に選ぶ機会はありませんでした。
              </>
            }
          />
        </p>
        <RealPhotos ids={["cp-hugh-capet"]} />

        <h2>
          <T en="Lords and vassals" ja="主君と家臣" />
        </h2>
        <p>
          <T
            en={
              <>
                With a weak king, power belonged to whoever held land and castles. A lord gave a warrior a{" "}
                <strong>fief</strong>, usually land with the peasants who worked it. In return the warrior became his{" "}
                <strong>vassal</strong> and swore to serve him. A vassal could have vassals of his own, so the bonds ran
                from the king down to simple knights.
              </>
            }
            ja={
              <>
                王が弱いと、力は土地と城をもつ者のものになります。主君は戦士に<strong>封土</strong>
                を与えました。封土はたいてい、そこで働く農民ごと与えられる土地です。その代わりに戦士は主君の
                <strong>家臣</strong>
                になり、仕えることを誓いました。家臣が自分の家臣をもつこともできたので、このつながりは王からふつうの騎士まで続いていました。
              </>
            }
          />
        </p>
        <p>
          <T
            en={
              <>
                Most people were not part of these bonds at all. Peasants farmed the land and owed their lord rent and
                work. Serfs were peasants who could not leave the land without his permission.
              </>
            }
            ja={
              <>
                ただし、人々の大部分はこのつながりにまったく入っていませんでした。農民は土地を耕し、領主に地代と労働を差し出しました。農奴は、領主の許しなしには土地を離れられない農民でした。
              </>
            }
          />
        </p>
        <Stage
          title={{ en: "Who owes what to whom", ja: "だれがだれに何を差し出すのか" }}
          hint={{
            en: "Click a person to see the bonds that tie them to others. Then step through the ceremony that made a man a vassal.",
            ja: "人物をクリックすると、ほかの人とのつながりが見えます。そのあと、家臣になる儀式を1つずつ進めてみましょう。",
          }}
        >
          <Vassals />
        </Stage>
        <Callout kind="idea">
          <p>
            <T
              en={
                <>
                  People in the Middle Ages never used the word "feudalism". Lawyers and writers invented it in the 17th
                  and 18th centuries. In 1974 the historian Elizabeth A. R. Brown argued in "The Tyranny of a Construct"
                  that the word makes very different customs look like one tidy system. In <em>Fiefs and Vassals</em>{" "}
                  (1994), Susan Reynolds argued that fiefs and vassalage were less common and less uniform than textbooks
                  said. Other historians still find the word useful, so you will meet it in books, but treat the neat
                  pyramid as a simplification.
                </>
              }
              ja={
                <>
                  中世の人々は「封建制」という言葉を使いませんでした。この言葉は、17〜18世紀の法律家や著述家が作ったものです。1974年、歴史家エリザベス・A・R・ブラウンは論文「ある概念の専制」で、この言葉が、本当はばらばらだった習慣を1つの整ったしくみのように見せてしまうと論じました。スーザン・レイノルズは『封土と家臣』（1994年）で、封土や主従関係は教科書が言うほど広くもなく、そろってもいなかったと論じました。今もこの言葉は役に立つと考える歴史家もいるので本にはよく出てきますが、きれいなピラミッドの図は単純化だと考えておきましょう。
                </>
              }
            />
          </p>
        </Callout>
        <RealPhotos ids={["cp-homage", "cp-peasants"]} />

        <h2>
          <T en="The royal domain grows" ja="広がっていく王領" />
        </h2>
        <p>
          <T
            en={
              <>
                <strong>Philip II Augustus</strong> (reigned 1180 to 1223) turned the weak monarchy into a strong one. In
                1202 he summoned King John of England, who was also his vassal for lands in France, to his court. John
                refused to come, so Philip declared those lands forfeit and took them by force. Normandy fell in 1204. At
                Bouvines in 1214, Philip beat the army of John's allies, the German emperor Otto IV and the counts of
                Flanders and Boulogne.
              </>
            }
            ja={
              <>
                <strong>フィリップ2世（尊厳王）</strong>
                （在位1180〜1223年）は、弱かった王権を強いものに変えました。1202年、彼はイングランド王ジョンを自分の宮廷に呼び出しました。ジョンはフランスにある領地については、フィリップの家臣だったからです。ジョンが来なかったので、フィリップはその領地を取り上げると宣言し、武力で奪いました。ノルマンディーは1204年に落ちました。1214年のブーヴィーヌの戦いでは、ジョンの同盟者だったドイツ皇帝オットー4世や、フランドル伯とブーローニュ伯の軍を破りました。
              </>
            }
          />
        </p>
        <p>
          <T
            en={
              <>
                His grandson <strong>Louis IX</strong> (reigned 1226 to 1270) was known for his piety and his justice. He
                led two crusades and died of disease near Tunis in 1270. The Pope declared him a saint in 1297, and the
                French call him Saint Louis. <strong>Philip IV</strong> (reigned 1285 to 1314) quarreled with Pope
                Boniface VIII. In 1303 Philip's men attacked the Pope at Anagni, and from 1309 the popes lived at Avignon,
                close to French power. In 1307 Philip had the Knights Templar arrested across France.
              </>
            }
            ja={
              <>
                孫の<strong>ルイ9世</strong>
                （在位1226〜1270年）は、信仰のあつさと公正な裁きで知られました。2度の十字軍を率い、1270年にチュニスの近くで病気のため亡くなりました。ローマ教皇は1297年に彼を聖人と認め、フランスの人々は「聖王ルイ」と呼びます。
                <strong>フィリップ4世</strong>
                （在位1285〜1314年）は、教皇ボニファティウス8世と争いました。1303年、フィリップの部下はアナーニで教皇をおそい、1309年からは教皇がフランスに近いアヴィニョンに住むようになりました。1307年、フィリップはフランス中のテンプル騎士団員を逮捕させました。
              </>
            }
          />
        </p>
        <Stage
          title={{ en: "From a small domain to most of the kingdom", ja: "小さな王領から王国の大部分へ" }}
          hint={{
            en: "Press Play or pick a year. The map is simplified: each region gets one color, though many were a patchwork of royal and noble lands. Dashed lines show today's France.",
            ja: "「再生」を押すか、年を選んでください。地図は単純化してあります。実際には王の土地と貴族の土地が入りまじる地域も多いのですが、各地域を1色でぬっています。点線は現在のフランスです。",
          }}
        >
          <DomainMap />
        </Stage>
        <Callout kind="fact">
          <p>
            <T
              en={
                <>
                  In 1066 William, duke of Normandy, conquered England. For most of the next 140 years, the same man was
                  duke of Normandy and king of England. In England he had no lord. For his lands in France he was the
                  French king's vassal, and that is what let Philip II take Normandy by the rules. A vassal who refused
                  to come to his lord's court could lose his fief.
                </>
              }
              ja={
                <>
                  1066年、ノルマンディー公ギヨーム（ウィリアム）がイングランドを征服しました。その後の約140年間、ほとんどの時期に、同じ人物がノルマンディー公とイングランド王をかねていました。イングランドでは主君をもちませんが、フランスの領地についてはフランス王の家臣でした。だからこそフィリップ2世は、決まりにしたがってノルマンディーを取り上げることができたのです。主君の宮廷に来ない家臣は、封土を失うことがありました。
                </>
              }
            />
          </p>
        </Callout>
        <RealPhotos ids={["cp-philip-ii", "cp-gaillard", "cp-bouvines"]} />
        <RealPhotos
          ids={["cp-eleanor", "cp-louis-ix", "cp-philip-iv"]}
          title={{ en: "Faces of the Capetian age", ja: "カペー朝の人々" }}
        />

        <h2>
          <T en="Cathedrals full of light" ja="光に満ちた大聖堂" />
        </h2>
        <p>
          <T
            en={
              <>
                Around 1135, <strong>Abbot Suger</strong> began rebuilding the abbey church of Saint-Denis, north of
                Paris, where French kings were buried. His new choir, dedicated on 11 June 1144, combined pointed arches,
                rib vaults, and buttresses outside the walls. The walls could open into large windows of stained glass.
                Suger wrote that the church shone with "uninterrupted light". Historians call this new style{" "}
                <strong>Gothic</strong>.
              </>
            }
            ja={
              <>
                1135年ごろ、<strong>修道院長シュジェール</strong>
                は、パリの北にあるサン・ドニ修道院の教会を建て直し始めました。フランスの王たちが葬られた教会です。1144年6月11日に献堂された新しい内陣では、尖頭アーチ、リブ・ヴォールト、壁の外側の控え壁が組み合わされました。そのおかげで、壁にステンドグラスの大きな窓を開けられるようになりました。シュジェールは、教会が「とぎれることのない光」で輝くと書いています。歴史家はこの新しい様式を
                <strong>ゴシック様式</strong>と呼びます。
              </>
            }
          />
        </p>
        <p>
          <T
            en={
              <>
                Bishops raced to build higher. Work on Notre-Dame de Paris began in 1163. Chartres was rebuilt after a fire
                in 1194, and most of its medieval glass survives. Both were among the first churches with flying buttresses,
                though historians still argue about which came first. Louis IX built the Sainte-Chapelle in Paris for the
                Crown of Thorns, and it was consecrated on 26 April 1248. But a stone vault pushes outward on the walls
                that hold it up. How can a wall that is mostly glass stand?
              </>
            }
            ja={
              <>
                司教たちは、より高い大聖堂を競って建てました。パリのノートルダム大聖堂は1163年に工事が始まりました。シャルトル大聖堂は1194年の火事のあとに建て直され、中世のステンドグラスの大部分が今も残っています。どちらもフライング・バットレスを使った最初期の教会ですが、どちらが先だったのかは歴史家のあいだで今も議論があります。ルイ9世はキリストのいばらの冠を納めるために、パリにサント・シャペルを建て、1248年4月26日に献堂しました。ところが、石のヴォールト（天井）は、それを支える壁を外へ押します。窓だらけの壁は、どうして立っていられるのでしょう。
              </>
            }
          />
        </p>
        <Stage
          title={{ en: "Build a wall of glass", ja: "ガラスの壁を建ててみよう" }}
          hint={{
            en: "Add windows, then change the arch and add flying buttresses until the walls hold. Click any part to learn its name. This is a toy model, not real engineering.",
            ja: "窓を増やしてから、アーチを変えたりフライング・バットレスを加えたりして、壁が持ちこたえるようにしましょう。部分をクリックすると名前がわかります。これは本物の構造計算ではなく、しくみを示すための模型です。",
          }}
        >
          <GothicWall />
        </Stage>
        <RealPhotos ids={["cp-suger", "cp-notre-dame", "cp-chartres-rose"]} />
        <RealPhotos
          ids={["cp-sainte-chapelle"]}
          title={{ en: "Walls of glass", ja: "ガラスの壁" }}
        />

        <p>
          <T
            en={
              <>
                Philip IV's three sons each became king, and none left a son who lived. When the last of them, Charles IV,
                died in 1328, the question of who should be king started a war that lasted more than a hundred years.
              </>
            }
            ja={
              <>
                フィリップ4世の3人の息子は順に王になりましたが、だれも生きのびる息子を残しませんでした。最後のシャルル4世が1328年に亡くなると、次の王をだれにするかという問題から、100年以上続く戦争が始まります。
              </>
            }
          />
        </p>
      </div>
    </MotionConfig>
  );
}
