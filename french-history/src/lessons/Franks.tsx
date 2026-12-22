import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { ClovisMap } from "./franks/ClovisMap";
import { DivisionMap } from "./franks/DivisionMap";
import { MayorsLadder } from "./franks/MayorsLadder";
import "./Franks.css";

export default function FranksLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The Franks were a Germanic people from the lower Rhine. For generations, some of them had served Rome as
              soldiers and allies. In 481 a boy of about 15 named <strong>Clovis</strong> became king of one Frankish
              group, the Salian Franks of Tournai. When he died in 511 he ruled most of Gaul. His family, the{" "}
              <strong>Merovingians</strong>, held the throne until 751, and the Franks gave France its name.
            </>
          }
          ja={
            <>
              フランク人は、ライン川下流から来たゲルマン系の人々です。その一部は何世代にもわたって、兵士や同盟者としてローマに仕えていました。481年、15歳ほどの少年
              <strong>クローヴィス</strong>
              が、フランク人の一派、トゥルネーのサリ族の王になりました。511年に亡くなるときには、ガリアの大部分を治めていました。彼の一族の
              <strong>メロヴィング朝</strong>は751年まで王位を保ち、フランク人の名前は「フランス」という国名になりました。
            </>
          }
        />
      </p>

      <h2>
        <T en="Clovis builds a kingdom" ja="クローヴィスの王国づくり" />
      </h2>
      <p>
        <T
          en={
            <>
              Clovis's father, Childeric, had fought alongside Roman commanders in northern Gaul. In 1653, workers in
              Tournai found his grave. It held gold coins, weapons, gold and garnet ornaments, and a ring naming him King
              Childeric.
            </>
          }
          ja={
            <>
              クローヴィスの父キルデリクは、北ガリアでローマの指揮官たちとともに戦った人物です。1653年、トゥルネーの工事現場で彼の墓が見つかりました。墓には金貨や武器、金とガーネットの飾り、そして「キルデリク王」と刻まれた指輪が入っていました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Clovis spent his reign at war. He beat the last Roman ruler in the north in 486, fought the Alamanni, and
              in 507 drove the Visigoths out of most of Aquitaine. He also had rival Frankish kings killed, some of them
              his own relatives.
            </>
          }
          ja={
            <>
              クローヴィスの治世は戦いの連続でした。486年に北ガリアに残ったローマ人の支配者を破り、アラマン人と戦い、507年には西ゴート人をアクィタニアのほとんどから追い出しました。ライバルとなるほかのフランク人の王たちも殺させましたが、その中には自分の親族もいました。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Clovis's kingdom, 481 to 511", ja: "クローヴィスの王国（481〜511年）" }}
        hint={{
          en: "Drag the slider or press Play. Colors show who held each area, and the crown marks Clovis's capital. The blue band marks the years historians suggest for his baptism. The map is simplified.",
          ja: "スライダーを動かすか「治世を再生」を押してみましょう。色はそれぞれの地域を支配した勢力を、王冠はクローヴィスの都を表します。青い帯は、洗礼の年として歴史家が考えている期間です。地図は簡略化してあります。",
        }}
      >
        <ClovisMap />
      </Stage>
      <RealPhotos ids={["childeric-bees", "childeric-ring"]} />
      <p>
        <T
          en={
            <>
              Most of what we know about Clovis comes from Gregory, bishop of Tours, who wrote his <em>Histories</em> in
              the 570s to 590s, more than 60 years after Clovis died. Gregory admired Clovis as a Catholic king and told
              his life as a Christian lesson, so historians read him with care.
            </>
          }
          ja={
            <>
              クローヴィスについてわかっていることの多くは、トゥールの司教グレゴリウスが570年代から590年代に書いた
              <em>『歴史十書』</em>
              によるものです。クローヴィスの死から60年以上もあとのことでした。グレゴリウスはカトリックの王としてクローヴィスをたたえ、その一生をキリスト教の教えの物語として書きました。そのため歴史家は、彼の記録を注意深く読みます。
            </>
          }
        />
      </p>
      <RealPhotos ids={["gregory-manuscript"]} />

      <h2>
        <T en="The baptism of Clovis" ja="クローヴィスの洗礼" />
      </h2>
      <p>
        <T
          en={
            <>
              Clovis's wife, <strong>Clotilde</strong>, was a Burgundian princess and a Catholic Christian. Gregory says
              she urged Clovis to convert, and that he promised to be baptized if he won a battle against the Alamanni.
              Remigius, bishop of Reims, baptized him at Reims. Gregory's account points to about 496, but the evidence is
              thin, and historians have proposed dates from 496 to 508.
            </>
          }
          ja={
            <>
              クローヴィスの妻<strong>クロティルド</strong>
              は、ブルグント人の王女で、カトリックのキリスト教徒でした。グレゴリウスによると、彼女は夫に改宗を勧め、クローヴィスはアラマン人との戦いに勝てば洗礼を受けると約束しました。ランスの司教レミギウスが、ランスで彼に洗礼をさずけます。グレゴリウスの記録からは496年ごろと読めますが、手がかりは少なく、歴史家は496年から508年までのさまざまな年を唱えています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The choice of the Catholic faith mattered. Most people in Gaul were Catholic Gallo-Romans, and their
              bishops led the cities. The Visigothic and Burgundian kings nearby followed Arian Christianity. By taking
              the bishops' faith, Clovis gained allies in every city. Gregory even has Clovis say, before the war of 507,
              that he could not bear to see Arians hold part of Gaul.
            </>
          }
          ja={
            <>
              カトリックを選んだことには大きな意味がありました。ガリアの人々の多くはカトリックのガロ・ローマ人で、都市を率いていたのは司教たちです。近くの西ゴート人やブルグント人の王たちは、アリウス派のキリスト教を信じていました。司教たちと同じ信仰を選んだことで、クローヴィスはどの都市にも味方を得ました。グレゴリウスは、507年の戦いの前にクローヴィスが「アリウス派がガリアの一部をもっているのはがまんならない」と言ったと書いています。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Arian Christians believed that Christ, the Son, was created by God the Father and ranked below him.
                Catholics followed the Council of Nicaea of 325, which declared Father and Son equal. To Gaul's Catholic
                bishops, the Gothic and Burgundian kings were heretics. Once baptized, Clovis was a king of their own
                faith.
              </>
            }
            ja={
              <>
                アリウス派のキリスト教徒は、子であるキリストは父なる神によってつくられ、神より下の存在だと考えました。カトリックは、父と子は等しいとした325年のニカイア公会議の決定に従いました。ガリアのカトリックの司教たちにとって、ゴート人やブルグント人の王は異端でした。洗礼を受けたクローヴィスは、自分たちと同じ信仰の王になったのです。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["clovis-baptism-master", "clovis-baptism-chroniques", "clotilde"]} />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                In the 800s, Archbishop Hincmar of Reims added a miracle to the story: a dove brought down a small
                flask of holy oil for the baptism. For centuries, French kings were anointed at Reims with oil said to
                come from that flask. The last was Charles X, in 1825.
              </>
            }
            ja={
              <>
                800年代、ランスの大司教ヒンクマールは、この話に奇跡を書き加えました。洗礼のために、1羽のハトが聖なる油の入った小さなびんを運んできたというのです。何百年もの間、フランスの王たちはランスで、このびんから来たとされる油を注がれました。最後は1825年のシャルル10世です。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="One kingdom, many kings" ja="1つの王国に何人もの王" />
      </h2>
      <p>
        <T
          en={
            <>
              To the Franks, the kingdom belonged to the royal family, the way a farm belongs to a family. When a king
              died, each of his sons got a share. Clovis's four sons split the kingdom in 511, and the same thing
              happened in 561. Brothers fought, nephews were murdered, and the kingdom came back together only when one
              king outlived the rest.
            </>
          }
          ja={
            <>
              フランク人にとって王国は、家族の農場のような、王家の財産でした。王が死ぬと、息子たちがそれぞれ分け前を受け取ります。511年にはクローヴィスの4人の息子が王国を分け、561年にも同じことが起こりました。兄弟は争い、おいたちは殺され、王国が再び1つになるのは、1人の王がほかの王たちより長く生きたときだけでした。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "One kingdom, many kings, 511 to 613", ja: "1つの王国、何人もの王（511〜613年）" }}
        hint={{
          en: "Step through the years. Each crown is a king at his capital, and each colored circle is his share.",
          ja: "年を順に見ていきましょう。王冠は都にいる王を、色のついた円はその王の分け前を表します。",
        }}
      >
        <DivisionMap />
      </Stage>
      <RealPhotos ids={["merovingian-jewelry"]} />

      <h2>
        <T en="Mayors of the palace" ja="宮宰の時代" />
      </h2>
      <p>
        <T
          en={
            <>
              Every Frankish king had a <strong>mayor of the palace</strong>, the official who ran his household and
              lands. In the 600s many kings were children, and the mayors gained real power. One family from Austrasia
              held the office again and again: Pepin of Herstal, his son <strong>Charles Martel</strong>, and Charles's
              son <strong>Pepin the Short</strong>.
            </>
          }
          ja={
            <>
              フランク王にはそれぞれ<strong>宮宰</strong>
              がいました。王の家と領地を取りしきる役人です。600年代には子どもの王が多く、宮宰が実際の力をにぎるようになりました。アウストラシアのある一族が、何度もこの役につきます。中ピピン、その息子
              <strong>カール・マルテル</strong>、そしてカールの息子<strong>ピピン（小ピピン）</strong>です。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "From palace manager to king, 613 to 751", ja: "王の家の管理人から王へ（613〜751年）" }}
        hint={{
          en: "Press Next to watch the mayor climb, and to see where the Merovingian king ends up.",
          ja: "「次へ」を押して、宮宰がのぼっていくようすと、メロヴィング家の王の行き先を見てみましょう。",
        }}
      >
        <MayorsLadder />
      </Stage>
      <RealPhotos ids={["charles-martel", "pepin-anointing"]} />
      <p>
        <T
          en={
            <>
              Einhard, writing a life of Charlemagne more than 60 years later, describes the last Merovingians as kings
              in name only. In his picture they sit on the throne with long hair and beards and ride to meetings in an
              ox cart. Later French writers called them the <em>rois fainéants</em>, the do-nothing kings. Many
              historians now think the new royal family's writers made the Merovingians look weaker than they were, to
              justify taking the crown. The next lesson follows Pepin's son, Charlemagne.
            </>
          }
          ja={
            <>
              60年以上あとにカール大帝の伝記を書いたアインハルトは、最後のメロヴィング朝の王たちを、名前だけの王として描いています。長い髪とひげをのばして王座に座り、牛の引く車で集会に出かけた、というのです。のちのフランスの作家たちは彼らを
              <em>rois fainéants</em>
              （何もしない王たち）と呼びました。しかし今では多くの歴史家が、新しい王家に仕えた書き手たちが、王位を奪ったことを正しく見せるために、メロヴィング朝の王を実際より弱く描いたと考えています。次のレッスンでは、ピピンの息子カール大帝（シャルルマーニュ）を見ていきます。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
