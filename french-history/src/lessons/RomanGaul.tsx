import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { RoadMap } from "./roman-gaul/RoadMap";
import { WordSorter } from "./roman-gaul/WordSorter";
import { LateEmpire } from "./roman-gaul/LateEmpire";
import "./RomanGaul.css";

export default function RomanGaulLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              After Caesar's war, Gaul stayed in the Roman Empire for about 500 years. Roman rule changed it slowly.
              Gauls built Roman-style towns, traveled on Roman roads, became Roman citizens, and over many generations
              stopped speaking Gaulish. Historians call the mixed culture that grew up <strong>Gallo-Roman</strong>.
            </>
          }
          ja={
            <>
              カエサルの戦争のあと、ガリアは約500年にわたってローマ帝国の一部でした。ローマの支配は、ガリアをゆっくりと変えていきました。ガリア人はローマ風の町を築き、ローマの道路を旅し、ローマ市民になり、何世代もかけてガリア語を話さなくなっていきます。こうして生まれた、2つが混ざり合った文化を、歴史家は
              <strong>ガロ・ローマ</strong>文化と呼びます。
            </>
          }
        />
      </p>

      <h2>
        <T en="Towns and roads" ja="町と道路" />
      </h2>
      <p>
        <T
          en={
            <>
              Emperor Augustus split Gaul into four provinces. Narbonensis in the south was the old Roman province.
              Aquitania, Lugdunensis, and Belgica were the lands Caesar had conquered, and their meeting place was
              Lugdunum, today's Lyon. Agrippa, Augustus's general and friend, laid out four main roads from Lugdunum:
              west to Aquitania, north-east to the Rhine, north to the Channel coast, and south to the Mediterranean.
            </>
          }
          ja={
            <>
              皇帝アウグストゥスは、ガリアを4つの属州に分けました。南のナルボネンシスは、もとからあったローマの属州です。アクィタニア、ルグドゥネンシス、ベルギカは、カエサルが征服した土地で、その中心はルグドゥヌム（今のリヨン）でした。アウグストゥスの将軍で友人でもあったアグリッパは、ルグドゥヌムから4本の大きな道路を通しました。西のアクィタニアへ、北東のライン川へ、北のドーバー海峡の海岸へ、そして南の地中海への道です。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Towns across Gaul gained a forum, temples, public baths, theaters, arenas, and aqueducts. Some were old
              Gaulish towns rebuilt in stone, and others were new Roman foundations. Many of these buildings still
              stand.
            </>
          }
          ja={
            <>
              ガリア中の町に、フォルム（広場）、神殿、公衆浴場、劇場、闘技場、水道橋ができました。ガリアの古い町を石で建て直したものもあれば、ローマ人が新しく建てた町もありました。こうした建物の多くは今も残っています。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Roads and towns of Roman Gaul", ja: "ローマ支配下のガリアの道路と町" }}
        hint={{
          en: "Click a town to see one of its Roman monuments. A messenger rides out from Lugdunum along the roads. The roads are simplified, and today's coastline is drawn faintly for reference.",
          ja: "町をクリックすると、そこに残るローマの建物が見られます。ルグドゥヌムから使者が道路を通って向かいます。道路は簡略化してあり、うすい線は目安としてかいた今の海岸線です。",
        }}
      >
        <RoadMap />
      </Stage>
      <RealPhotos ids={["pont-du-gard", "circus-mosaic"]} />
      <p>
        <T
          en={
            <>
              Rich Gauls joined Rome's ruling class too. In AD 48, Emperor Claudius, who was born in Lugdunum, asked the
              Senate in Rome to accept leading men from Gaul as senators. Some senators objected that the Gauls had
              fought Caesar at Alesia. Claudius answered that Rome had always grown stronger by taking in newcomers. The
              people of Lugdunum had his speech engraved on bronze.
            </>
          }
          ja={
            <>
              豊かなガリア人は、ローマの支配層にも加わっていきました。紀元48年、ルグドゥヌム生まれの皇帝クラウディウスは、ガリアの有力者をローマの元老院議員に迎えるよう元老院に求めました。ガリア人はアレシアでカエサルと戦った敵だ、と反対する議員もいました。クラウディウスは、ローマはいつも新しい人々を受け入れて強くなってきたのだと答えました。ルグドゥヌムの人々は、この演説を青銅の板に刻ませました。
            </>
          }
        />
      </p>
      <RealPhotos ids={["lyon-tablet"]} />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                The bronze tablet was found in 1528 in a vineyard on the Croix-Rousse hill in Lyon. The Roman historian
                Tacitus also reports the speech, in shorter and smoother words. Comparing the two shows how an ancient
                historian rewrote a speech he had read.
              </>
            }
            ja={
              <>
                この青銅の板は、1528年にリヨンのクロワ・ルースの丘のブドウ畑で見つかりました。ローマの歴史家タキトゥスもこの演説を書き残していますが、もっと短く、読みやすい言葉に直しています。2つを比べると、古代の歴史家が読んだ演説をどう書きかえたのかがわかります。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Latin becomes French" ja="ラテン語からフランス語へ" />
      </h2>
      <p>
        <T
          en={
            <>
              Latin spread through the army, trade, law, schools, and later the Church. Townspeople learned it first.
              Historians disagree about when the last people spoke Gaulish. Remarks by Christian writers suggest it lasted
              in some places into the 400s, and perhaps later. Meanwhile, the everyday Latin of Gaul kept changing, and
              over centuries it became French and the other Romance languages of France.
            </>
          }
          ja={
            <>
              ラテン語は、軍隊、商売、法律、学校、そしてのちには教会を通して広まりました。最初に覚えたのは町の人々です。ガリア語を話す人が最後にいなくなったのがいつかについて、歴史家の意見は分かれています。キリスト教の作家が書き残したことから、ところによっては400年代、あるいはもっとあとまで使われていたと考えられます。その間にも、ガリアで話されたふだんのラテン語は変わり続け、何百年もかけてフランス語や、フランスのほかのロマンス諸語になりました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              French kept only a small number of Gaulish words, many of them about plants, animals, and farm life. The
              Franks, who arrived later, added more. Not every language in France comes from Latin. Breton came with
              settlers from Britain between the 400s and the 600s, and Basque was spoken near the Pyrenees before Latin
              arrived.
            </>
          }
          ja={
            <>
              フランス語に残ったガリア語の単語はわずかで、その多くは植物や動物、農村のくらしに関わる言葉です。あとからやって来たフランク人も、新しい単語を加えました。フランスの言葉がすべてラテン語から来たわけではありません。ブルトン語は400年代から600年代にブリテン島から移り住んだ人々が持ちこんだ言葉で、バスク語はラテン語が来る前からピレネー山脈の近くで話されていました。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Latin, Gaulish, or Frankish?", ja: "ラテン語、ガリア語、それともフランク語？" }}
        hint={{
          en: "Pick the language each French word came from. The word then moves to its real source. A dashed border marks a wrong guess.",
          ja: "それぞれのフランス語の単語が、どの言葉から来たかを選んでみましょう。選んだあと、単語は本当の出どころへ移ります。点線で囲まれた単語は、まちがえたものです。",
        }}
      >
        <WordSorter />
      </Stage>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Two famous names carry this history. Paris comes from the Parisii, a Gaulish people. France comes from
                the Franks, a Germanic people. And the language spoken in both grew out of Latin.
              </>
            }
            ja={
              <>
                2つの有名な名前に、この歴史が残っています。パリという名前はガリアの部族パリシイ族から、フランスという名前はゲルマン系のフランク人から来ています。そして、そこで話される言葉はラテン語から生まれました。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Gods, saints, and the end of Roman rule" ja="神々と聖人、そしてローマ支配の終わり" />
      </h2>
      <p>
        <T
          en={
            <>
              Gallo-Romans worshipped Roman and Gaulish gods side by side. A stone pillar set up by the boatmen of
              Lutetia shows Jupiter next to the Gaulish gods Esus and Cernunnos. Christianity arrived along the trade
              routes. In 177, Christians were put to death in the arena at Lugdunum, and a letter describing their deaths
              survives. After Emperor Constantine allowed Christian worship in 313, a bishop led the Church in each city.
            </>
          }
          ja={
            <>
              ガロ・ローマの人々は、ローマの神々とガリアの神々を並べてまつりました。ルテティアの船乗りたちが建てた石の柱には、ユピテルとならんで、ガリアの神エススやケルヌンノスが刻まれています。キリスト教は交易の道にそって伝わりました。177年、ルグドゥヌムの闘技場でキリスト教徒が処刑され、そのようすを伝える手紙が残っています。313年に皇帝コンスタンティヌスがキリスト教の礼拝を認めると、それぞれの都市で司教が教会を率いるようになりました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              <strong>Martin</strong>, a former Roman soldier, founded one of the first monasteries in Gaul, at Ligugé
              near Poitiers, around 361. In 371 he became bishop of Tours. His biographer tells how Martin, as a young
              soldier at Amiens, cut his cloak in two to share it with a freezing beggar.
            </>
          }
          ja={
            <>
              もとローマの兵士だった<strong>マルティヌス</strong>
              （サン・マルタン）は、361年ごろ、ポワティエ近くのリギュジェに、ガリアで最初期の修道院を建てました。371年にはトゥールの司教になります。伝記によると、若い兵士だったマルティヌスはアミアンで、こごえる物ごいに自分のマントを半分に切って分け与えました。
            </>
          }
        />
      </p>
      <RealPhotos ids={["pillar-boatmen", "saint-martin"]} />
      <p>
        <T
          en={
            <>
              From the 200s, the empire suffered civil wars and raids from across the Rhine. Many Gallo-Roman towns
              built walls and shrank behind them. In the 400s, Germanic peoples settled across Gaul, first as Rome's
              allies and then as kings in their own right.
            </>
          }
          ja={
            <>
              200年代から、帝国は内戦や、ライン川の向こうからの襲撃に苦しみました。ガロ・ローマの町の多くは城壁を築き、その内側に小さくまとまりました。400年代になると、ゲルマン系の人々がガリア各地に住みつきます。はじめはローマの同盟者として、やがては自分たちの王国の王として治めるようになりました。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "The end of Roman Gaul, 400 to 476", ja: "ローマ支配下のガリアの終わり（400〜476年）" }}
        hint={{
          en: "Pick a year, or press Next. Colors show who held each area. The areas are simplified, and many changes happened over years, not on one date.",
          ja: "年を選ぶか「次へ」を押してみましょう。色は、それぞれの地域を支配した勢力を表します。地域は簡略化してあり、多くの変化は1つの日付ではなく、何年もかけて起こりました。",
        }}
      >
        <LateEmpire />
      </Stage>
    </MotionConfig>
  );
}
