import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { PeoplesMap } from "./gaul/PeoplesMap";
import { CampaignMap } from "./gaul/CampaignMap";
import { AlesiaSiege } from "./gaul/AlesiaSiege";
import "./Gaul.css";

export default function GaulLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              Before France, there was Gaul. The Romans used that name for the land between the Rhine, the Alps, the
              Pyrenees, and the Atlantic. Dozens of peoples lived there, and most of them spoke Celtic languages. Gaul
              had no single king or capital. Each people had its own nobles and warriors and its own fortified hill
              towns, which the Romans called <em>oppida</em>.
            </>
          }
          ja={
            <>
              フランスが生まれる前、この土地はガリアと呼ばれていました。ローマ人は、ライン川、アルプス山脈、ピレネー山脈、大西洋に囲まれた土地をこう呼びました。そこには何十もの部族が住み、その多くはケルト系の言葉を話していました。ガリア全体をまとめる王や都はありませんでした。部族ごとに貴族と戦士がいて、丘の上に守りを固めた町を持っていました。ローマ人はこうした町を
              <em>オッピドゥム</em>と呼びました。
            </>
          }
        />
      </p>

      <h2>
        <T en="Greek traders and Gaulish peoples" ja="ギリシア人の商人とガリアの部族" />
      </h2>
      <p>
        <T
          en={
            <>
              Around 600 BC, Greek sailors from Phocaea founded Massalia, today's Marseille. Greek wine, bronze, and
              pottery traveled up the Rhône to Gaulish chiefs far inland. Some Gauls later wrote their own language in
              Greek letters. Caesar says the Helvetii kept a written count of their people that way.
            </>
          }
          ja={
            <>
              紀元前600年ごろ、ポカイアから来たギリシア人の船乗りが、マッサリア（今のマルセイユ）を建てました。ギリシアのワインや青銅器、陶器は、ローヌ川をさかのぼって内陸のガリアの首長たちのもとへ運ばれました。のちには、ギリシア文字で自分たちの言葉を書くガリア人も現れます。カエサルによると、ヘルウェティイ族はギリシア文字で人口の記録をつけていました。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Gaul: trade, peoples, and Caesar's three parts", ja: "ガリア：交易、部族、カエサルの「3つの部分」" }}
        hint={{
          en: "Switch between the three views. In the two views for 58 BC, click a dot to meet the people who lived there. Borders are simplified, and today's coastline is drawn faintly for reference.",
          ja: "3つの表示を切りかえてみましょう。紀元前58年の2つの表示では、点をクリックするとそこに住んでいた部族がわかります。境界は簡略化してあります。うすい線は、目安としてかいた今の海岸線です。",
        }}
      >
        <PeoplesMap />
      </Stage>
      <RealPhotos ids={["vix-krater", "gaulish-torc"]} />
      <p>
        <T
          en={
            <>
              Caesar's book on the war opens with the line "All Gaul is divided into three parts." He meant the lands of
              the Belgae, the Aquitani, and the Celtae. Rome's own province in the south was a fourth area, and Caesar did
              not count it as Gaul.
            </>
          }
          ja={
            <>
              カエサルの戦争の記録は、「ガリア全体は3つの部分に分かれている」という1文で始まります。ベルガエ人、アクィタニ人、ケルタエ人の土地のことです。南にあったローマの属州は4つ目の地域で、カエサルはここをガリアに数えていません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Gaulish society had nobles, warriors, farmers, and <strong>druids</strong>. Druids were priests, judges,
              and teachers. Caesar writes that they learned long verses by heart, wrote none of their teaching down, and
              sometimes studied for 20 years. Almost everything we know about the druids comes from Greek and Roman
              writers. They were outsiders, and sometimes enemies.
            </>
          }
          ja={
            <>
              ガリアの社会には、貴族、戦士、農民、そして<strong>ドルイド</strong>
              がいました。ドルイドは神官であり、裁判官であり、先生でもありました。カエサルによると、彼らは長い詩を暗記し、教えを文字に書き残さず、20年も学ぶ者もいました。ドルイドについてわかっていることのほとんどは、ギリシア人やローマ人が書いたものです。彼らはよそ者で、ときには敵でした。
            </>
          }
        />
      </p>
      <RealPhotos ids={["druids"]} />

      <h2>
        <T en="Caesar's war, 58 to 52 BC" ja="カエサルの戦争（紀元前58〜前52年）" />
      </h2>
      <p>
        <T
          en={
            <>
              In 58 BC <strong>Julius Caesar</strong> became governor of the Roman province. He was deep in debt, and a
              war of conquest could bring him money, fame, and an army loyal to him. He used quarrels among the Gauls as
              reasons to march north. By 50 BC all of Gaul was under Roman rule.
            </>
          }
          ja={
            <>
              紀元前58年、<strong>ユリウス・カエサル</strong>
              がローマの属州の総督になりました。カエサルは大きな借金をかかえていました。征服戦争に勝てば、お金も名声も、自分に忠実な軍隊も手に入ります。カエサルはガリア人どうしの争いを理由にして、北へ軍を進めました。紀元前50年には、ガリア全体がローマの支配下に入りました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Most of what we know about this war comes from Caesar himself. He wrote the <em>Gallic War</em>, seven
              books about his campaigns, for readers in Rome. It is a primary source, but the winner wrote it, and he
              wanted Romans to admire him.
            </>
          }
          ja={
            <>
              この戦争について知られていることの多くは、カエサル自身の記録によるものです。カエサルは遠征について7巻の
              <em>『ガリア戦記』</em>
              を書き、ローマの読者に届けました。これは一次史料ですが、書いたのは勝った側で、しかもローマの人々に自分をほめてほしいと考えていた人物です。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "Caesar's campaigns, 58 to 52 BC", ja: "カエサルの遠征（紀元前58〜前52年）" }}
        hint={{
          en: "Press Play, or drag the slider. The line joins the places in the order Caesar tells them. The real army often split up, and some battle sites are debated.",
          ja: "「戦争を再生」を押すか、スライダーを動かしてみましょう。線は、カエサルが書いた順に場所を結んだものです。実際の軍はよく分かれて動き、戦場の場所に議論があるところもあります。",
        }}
      >
        <CampaignMap />
      </Stage>
      <RealPhotos ids={["caesar-tusculum", "caesar-arles"]} />
      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Caesar writes about himself as "Caesar", never as "I". The book sounds like a calm report by an
                onlooker, yet its author is also its hero. When you read a primary source, ask who wrote it and what
                they wanted readers to believe.
              </>
            }
            ja={
              <>
                カエサルは自分のことを「私」ではなく「カエサルは」と書いています。そのため、まるで外から見ている人の落ち着いた報告のように読めますが、書いた人と主人公は同じ人物です。一次史料を読むときは、だれが書いたのか、読者に何を信じてほしかったのかを考えてみましょう。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="Vercingetorix and the siege of Alesia" ja="ウェルキンゲトリクスとアレシアの包囲" />
      </h2>
      <p>
        <T
          en={
            <>
              In 52 BC most of Gaul rose against Rome. Its leader was <strong>Vercingetorix</strong>, a young noble of
              the Arverni. He burned farms and villages so that Caesar's army could not find food, and he beat Caesar at
              Gergovia. A few months later, Caesar trapped him at Alesia.
            </>
          }
          ja={
            <>
              紀元前52年、ガリアの大部分がローマに対して立ち上がりました。指導者は、アルウェルニ族の若い貴族
              <strong>ウェルキンゲトリクス</strong>
              です。彼はカエサルの軍が食料を得られないように農場や村を焼きはらい、ゲルゴウィアでカエサルに勝ちました。しかし数か月後、カエサルはアレシアで彼を追いつめます。
            </>
          }
        />
      </p>
      <Stage
        title={{ en: "The siege of Alesia, 52 BC", ja: "アレシアの包囲（紀元前52年）" }}
        hint={{
          en: "Step through the siege with Next, or pick a number. This is a simplified plan, not drawn to scale.",
          ja: "「次のステップ」を押すか番号を選んで、包囲のようすを順に見てみましょう。これは簡略化した見取り図で、縮尺は正確ではありません。",
        }}
      >
        <AlesiaSiege />
      </Stage>
      <RealPhotos ids={["alesia-works", "vercingetorix-royer"]} />
      <p>
        <T
          en={
            <>
              No true likeness of Vercingetorix survives. Gold coins carry his name, but the head on them may be a god.
              The famous statue at Alise-Sainte-Reine was made for Emperor Napoleon III in 1865. In the 1800s, many
              French writers began to call Vercingetorix the first hero of France, a Gaul who fought for freedom.
            </>
          }
          ja={
            <>
              ウェルキンゲトリクスの本当の顔を伝えるものは残っていません。彼の名前を刻んだ金貨はありますが、そこにある顔は神の姿かもしれません。アリーズ・サント・レーヌにある有名な像は、1865年に皇帝ナポレオン3世のために作られたものです。1800年代には、多くのフランスの作家が、ウェルキンゲトリクスを自由のために戦ったフランス最初の英雄と呼ぶようになりました。
            </>
          }
        />
      </p>
      <RealPhotos ids={["vercingetorix-statue", "gaulish-stater"]} />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Where exactly was Alesia? Napoleon III paid for digs at Alise-Sainte-Reine in Burgundy from 1861 to
                1865, and they found Roman ditches and weapons. Others argued for different sites, such as
                Chaux-des-Crotenay in the Jura. French and German archaeologists dug at Alise again from 1991 to 1997,
                and most historians now accept it as Alesia.
              </>
            }
            ja={
              <>
                アレシアは正確にはどこにあったのでしょうか。ナポレオン3世は1861年から1865年まで、ブルゴーニュのアリーズ・サント・レーヌで発掘を行わせ、ローマ軍の堀や武器が見つかりました。ジュラ地方のショー・デ・クロトネなど、別の場所だと主張する人もいました。1991年から1997年にフランスとドイツの考古学者がアリーズを再び発掘し、今では多くの歴史家がここをアレシアだと認めています。
              </>
            }
          />
        </p>
      </Callout>
      <p>
        <T
          en={
            <>
              The war cost Gaul terribly. Plutarch, a Greek writer, says it killed a million people and enslaved another
              million. Ancient numbers like these are rough guesses, but the losses were huge. Gaul now belonged to Rome,
              and the next lesson follows what Rome built there.
            </>
          }
          ja={
            <>
              この戦争でガリアは大きな犠牲をはらいました。ギリシア人の作家プルタルコスは、100万人が殺され、さらに100万人が奴隷にされたと書いています。こうした古代の数字はおおまかな見積もりですが、被害がとても大きかったことは確かです。ガリアはローマのものになりました。次のレッスンでは、ローマがそこに何を築いたのかを見ていきます。
            </>
          }
        />
      </p>
    </MotionConfig>
  );
}
