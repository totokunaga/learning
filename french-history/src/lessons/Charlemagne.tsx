import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { RealmMap } from "./charlemagne/RealmMap";
import { AfterMap } from "./charlemagne/AfterMap";
import { OathExplorer } from "./charlemagne/OathExplorer";
import "./Charlemagne.css";

export default function CharlemagneLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              In 751, Pepin the Short, the mayor of the palace, made himself king of the Franks. With the pope's
              approval, he sent the last Merovingian king, Childeric III, to a monastery. Pepin's son Charles went on to
              rule more of western Europe than anyone since the Roman emperors. Writers later called him Carolus Magnus,
              Charles the Great. In French that became <strong>Charlemagne</strong>. Germans call him Karl der Große,
              and both countries count him as part of their history.
            </>
          }
          ja={
            <>
              751年、宮宰のピピン（小ピピン）がフランク王になりました。ピピンはローマ教皇の同意を得て、メロヴィング朝最後の王キルデリク3世を修道院に送りました。ピピンの息子カールは、ローマ皇帝の時代以来、西ヨーロッパでだれよりも広い土地を治めることになります。のちに人々は彼をラテン語でカロルス・マグヌス、つまり「偉大なカール」と呼びました。フランス語ではこれが
              <strong>シャルルマーニュ</strong>
              になり、日本の教科書では<strong>カール大帝</strong>と呼びます。ドイツでは Karl der Große と呼ばれ、フランスとドイツの両方が彼を自分の国の歴史の一部と考えています。
            </>
          }
        />
      </p>

      <h2>
        <T en="Forty-six years of war" ja="46年間の戦い" />
      </h2>
      <p>
        <T
          en={
            <>
              Charles became king with his brother Carloman in 768, and he ruled alone after Carloman died in 771. He
              went to war almost every year. In 774 he conquered the Lombard kingdom of northern Italy. In 788 he took
              Bavaria from its duke. He fought the Saxons, who were not Christian, for more than 30 years, and many
              Saxons were baptized by force.
            </>
          }
          ja={
            <>
              カールは768年に弟カールマンとともに王になり、771年にカールマンが亡くなってからは1人で国を治めました。カールはほぼ毎年のように戦争をしました。774年には北イタリアのランゴバルド王国を征服し、788年にはバイエルンを大公から取り上げました。キリスト教徒ではなかったザクセン人とは30年以上も戦い、多くのザクセン人が力ずくで洗礼を受けさせられました。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Charlemagne's realm, 768 to 814", ja: "カール大帝の領土（768〜814年）" }}
        hint={{
          en: "Press Play, drag the slider, or click a year. Red stripes mean war. The borders are simplified.",
          ja: "「再生」を押すか、スライダーを動かすか、年をクリックしましょう。赤いしまもようは戦争中を表します。国境は単純にしてあります。",
        }}
      >
        <RealmMap />
      </Stage>
      <p>
        <T
          en={
            <>
              On Christmas Day 800, in St. Peter's in Rome, Pope Leo III placed a crown on Charles's head, and the crowd
              hailed him as emperor of the Romans. No one in western Europe had held that title since 476. The emperors in
              Constantinople saw themselves as the only Roman emperors, and they did not accept Charles as an emperor
              until 812.
            </>
          }
          ja={
            <>
              800年のクリスマスの日、ローマのサン・ピエトロ大聖堂で、教皇レオ3世がカールの頭に冠をのせました。集まった人々は、彼を「ローマ人の皇帝」とたたえました。西ヨーロッパで皇帝の称号をもつ人がいたのは、476年が最後でした。コンスタンティノープルの皇帝たちは自分たちこそが唯一のローマ皇帝だと考えていたので、カールを皇帝と認めたのは812年になってからでした。
            </>
          }
        />
      </p>
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Did Charles want the crown? His friend and biographer Einhard wrote that Charles would not have entered
                the church that day, even though it was a great feast, if he had known what the pope planned. Historians
                disagree about this story. Some believe Einhard. Others think he was showing his hero's modesty, as
                writers of his time often did, or that Charles disliked a pope putting the crown on an emperor's head.
              </>
            }
            ja={
              <>
                カールは本当に冠をほしがっていたのでしょうか。友人で伝記を書いたアインハルトによると、カールは「教皇のたくらみを知っていたら、大祭日であってもその日は教会に入らなかっただろう」と語ったそうです。この話について、歴史家の意見は分かれています。アインハルトの言葉をそのまま信じる人もいます。当時の作家がよく書いたように主人公のつつしみ深さを示しただけだと考える人もいれば、教皇が皇帝に冠をのせるという形をカールが嫌ったのだと考える人もいます。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["ch-statuette", "ch-coronation", "ch-denier"]} />

      <h2>
        <T en="A palace school and a new handwriting" ja="宮廷の学校と新しい文字" />
      </h2>
      <p>
        <T
          en={
            <>
              Charles settled at Aachen, where he built a palace and a chapel under an eight-sided dome. He invited
              scholars from all over Europe, such as Alcuin from York in England. Monks in the monasteries of his empire
              copied old Latin books, Christian and pagan. Many works of ancient Roman writers survive today only
              because Carolingian scribes copied them.
            </>
          }
          ja={
            <>
              カールはアーヘンに落ち着き、宮殿と、八角形の丸屋根をもつ礼拝堂を建てました。イングランドのヨークから来たアルクインなど、ヨーロッパ中から学者を招きました。帝国の修道院では、修道士たちがラテン語の古い本を書き写しました。キリスト教の本だけでなく、キリスト教以前の古代ローマの本も写しました。古代ローマの作家の作品の多くは、カロリング朝の写字生が書き写したおかげで今に残っています。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              To make books easier to read, the scribes wrote in a clear script with small, rounded letters. Historians
              call it <strong>Carolingian minuscule</strong>. Renaissance printers based their letters on it, so the
              lowercase letters you are reading now descend from it.
            </>
          }
          ja={
            <>
              写字生たちは、本を読みやすくするために、小さく丸みのある、はっきりした文字で書きました。歴史家はこれを
              <strong>カロリング小文字体</strong>
              と呼びます。ルネサンスの印刷業者がこの文字をもとに活字を作ったので、今あなたが読んでいるアルファベットの小文字も、この文字の子孫です。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Einhard says Charles spoke Latin well and could follow Greek, and he tried hard to learn to write. He kept
                writing tablets under his pillow to practice letters in his spare time. Einhard adds that he started too
                late in life and had little success.
              </>
            }
            ja={
              <>
                アインハルトによると、カールはラテン語を上手に話し、ギリシア語も理解できました。そして字を書けるようになろうと努力しました。空いた時間に文字の練習ができるように、書字板を枕の下に置いていたそうです。けれどもアインハルトは、始めたのが遅すぎたので、あまりうまくならなかったと書いています。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["ch-chapel", "ch-minuscule"]} />

      <h2>
        <T en="Three grandsons, two languages" ja="3人の孫と2つの言葉" />
      </h2>
      <p>
        <T
          en={
            <>
              Frankish custom divided a kingdom among a king's sons. Charlemagne's only surviving legitimate son, Louis
              the Pious, inherited everything in 814, but Louis had three sons of his own. After he died in 840, they went
              to war. In February 842, two of them, Charles the Bald and Louis the German, met at Strasbourg with their
              armies and swore to stand together against their eldest brother, Lothair.
            </>
          }
          ja={
            <>
              フランクの習わしでは、王国は王の息子たちで分けました。カール大帝の嫡子で生き残っていたのはルートヴィヒ（敬虔王）だけだったので、814年に彼がすべてを受け継ぎました。ところがルートヴィヒには3人の息子がいて、840年に彼が亡くなると、息子たちは戦争を始めます。842年2月、そのうちの2人、シャルル（禿頭王）とルートヴィヒ（ドイツ人王）は、軍を連れてストラスブールで会い、長兄ロタールに対して力を合わせると誓いました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Each king swore in the language of the other's soldiers, so that the men could understand. The historian
              Nithard, himself a grandson of Charlemagne, wrote the oaths down. Louis's oath is one of the oldest texts we
              have in the language that became French.
            </>
          }
          ja={
            <>
              2人の王は、それぞれ相手の兵士たちにわかる言葉で誓いました。カール大帝の孫で歴史家でもあったニタルトが、この誓いを書き残しています。ルートヴィヒの誓いは、のちにフランス語になる言葉で書かれた、残っているなかで最も古い文の1つです。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "The Strasbourg oaths, 842", ja: "ストラスブールの誓い（842年）" }}
        hint={{
          en: "Click a phrase to match the two oaths. Click a word to trace it from Latin to modern French, or switch to French today.",
          ja: "語句をクリックすると、2つの誓いの対応する部分がわかります。単語をクリックすると、ラテン語から今のフランス語までの変化をたどれます。「今のフランス語」に切りかえることもできます。",
        }}
      >
        <OathExplorer />
      </Stage>
      <RealPhotos ids={["ch-oaths"]} />
      <p>
        <T
          en={
            <>
              In August 843, at Verdun, the three brothers made peace and divided the empire into three kingdoms. The
              western kingdom of Charles the Bald grew into France, and the eastern kingdom of Louis the German grew
              into Germany.
            </>
          }
          ja={
            <>
              843年8月、3人の兄弟はヴェルダンで和平を結び、帝国を3つの王国に分けました。シャルル禿頭王の西の王国はのちのフランスに、ルートヴィヒ・ドイツ人王の東の王国はのちのドイツになっていきます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "From one empire to three kingdoms, 814 to 987", ja: "1つの帝国から3つの王国へ（814〜987年）" }}
        hint={{
          en: "Step through the years with Next, or click a year. The borders are simplified.",
          ja: "「次へ」で年を進めるか、年をクリックしましょう。国境は単純にしてあります。",
        }}
      >
        <AfterMap />
      </Stage>

      <h2>
        <T en="Vikings, Normans, and a new king" ja="ヴァイキング、ノルマン人、そして新しい王" />
      </h2>
      <p>
        <T
          en={
            <>
              After 843, West Francia was raided from the sea. Vikings from Denmark and Norway sailed up the Seine, the
              Loire, and the Garonne, robbing monasteries and towns. The king could not be everywhere, so the local counts
              who fought the raiders grew more powerful. In 911 King Charles the Simple gave the Viking leader Rollo the
              land around Rouen, and it became Normandy. The story of that deal comes mainly from Dudo of Saint-Quentin,
              who wrote about a hundred years later for Rollo's descendants, and no written treaty survives.
            </>
          }
          ja={
            <>
              843年のあと、西フランク王国は海からの襲撃に苦しみました。デンマークやノルウェーから来たヴァイキングがセーヌ川、ロワール川、ガロンヌ川をさかのぼり、修道院や町を襲いました。王はどこにでも駆けつけられるわけではなかったので、襲撃者と戦った地方の伯たちが力をつけていきます。911年、シャルル単純王はヴァイキングの首領ロロにルーアン周辺の土地を与え、ここがノルマンディーになりました。この取り決めの話は主に、約100年後にロロの子孫のために歴史を書いたサン・カンタンのデュドンの記録から知られていて、条約の文書は残っていません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              In 987 the last Carolingian king of West Francia, Louis V, died without a son. The great lords elected Hugh
              Capet, count of Paris, whose great-uncle Odo had defended the city against the Vikings. His descendants, the
              Capetians, ruled France for more than 300 years in a direct line from father to son. The next lesson
              follows them.
            </>
          }
          ja={
            <>
              987年、西フランク最後のカロリング家の王ルイ5世が、息子を残さずに亡くなりました。有力な貴族たちは、パリ伯ユーグ・カペーを王に選びました。ユーグの大おじにあたるウードは、かつてヴァイキングからパリを守った人物です。その子孫のカペー家は、父から息子へと300年以上にわたってフランスを治めます。次のレッスンでは、このカペー朝を見ていきます。
            </>
          }
        />
      </p>
      <RealPhotos ids={["ch-oseberg", "ch-hugh"]} />
    </MotionConfig>
  );
}
