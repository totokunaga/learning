import { MotionConfig } from "motion/react";
import { Callout, Stage } from "../components/ui";
import { RealPhotos } from "../components/RealPhotos";
import { T } from "../i18n";
import { BordersMap } from "./louis-xiv/BordersMap";
import { PowerShift } from "./louis-xiv/PowerShift";
import { VersaillesDay } from "./louis-xiv/VersaillesDay";
import "./LouisXiv.css";

export default function LouisXivLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en="When Henry IV was killed in 1610, his son Louis XIII was 8. Power in France was spread out. Great nobles raised their own armies, Protestant towns had their own walls and soldiers, and judges could hold up the king's laws. By the 1670s, two cardinals and then Louis XIV had pulled these powers into the crown's hands. Historians call the result absolute monarchy. Many of them now add that even Louis XIV still had to bargain with nobles, local officials, and bankers to get things done."
          ja="1610年にアンリ4世が殺されたとき、息子のルイ13世は8歳でした。そのころのフランスでは、力がばらばらに分かれていました。大貴族は自分の軍隊を集め、プロテスタントの町は自前の城壁と兵士を持ち、裁判官は王の法律を止めることができました。1670年代までに、2人の枢機卿と、続くルイ14世が、これらの力を王権のもとに集めました。歴史家はこの結果を絶対王政と呼びます。ただし今では、ルイ14世でさえ貴族や地方の役人、銀行家と交渉しなければ物事を進められなかった、と付け加える歴史家も多くいます。"
        />
      </p>

      <h2>
        <T en="Two cardinals and a revolt" ja="2人の枢機卿と反乱" />
      </h2>
      <p>
        <T
          en="Louis XIII let Cardinal Richelieu run his government from 1624 until 1642. When the king died in May 1643, his son Louis XIV was 4. His mother, Anne of Austria, ruled for him with another cardinal, the Italian-born Mazarin. Step through the years below and watch who holds four kinds of power."
          ja="ルイ13世は、1624年から1642年までリシュリュー枢機卿に政治をまかせました。1643年5月に王が亡くなると、息子のルイ14世はまだ4歳でした。母のアンヌ・ドートリッシュが、イタリア生まれのもう1人の枢機卿マザランとともに、息子に代わって国を治めます。下の年をたどって、4つの力をだれが握っているのかを見てみましょう。"
        />
      </p>
      <Stage
        title={{ en: "Who holds the power?", ja: "力を握るのはだれ？" }}
        hint={{
          en: "Click a year or use the buttons. A glowing card has just changed hands. Four powers is a simplification of a much more tangled picture.",
          ja: "年をクリックするか、ボタンで進めてみましょう。光っている札は、ちょうど持ち主が変わった力です。力を4つに分けたのは、ずっと複雑な実際の姿を簡単にしたものです。",
        }}
      >
        <PowerShift />
      </Stage>
      <RealPhotos ids={["lx-richelieu", "lx-mazarin", "lx-louis-1648", "lx-fronde"]} />
      <p>
        <T
          en="The revolt of 1648 to 1653 is called the Fronde. The name comes from the French word for a sling, and it began as an insult for the rebels. Louis was 10 when his mother took him out of Paris at night to escape it. As an adult he kept the great nobles out of his council, and he moved the court out of Paris."
          ja="1648年から1653年までの反乱はフロンドの乱と呼ばれます。「フロンド」はフランス語で投石器（スリング）のことで、もとは反乱を起こした人々をばかにする呼び名でした。母に連れられて夜にパリを逃げ出したとき、ルイは10歳でした。大人になったルイは、大貴族を閣議に入れず、宮廷をパリの外へ移しました。"
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                Louis XIV is often quoted as saying <i>L'État, c'est moi</i>, "I am the state," supposedly to the Parlement of Paris in April 1655. No one at the time wrote it down. It first appears in a history book by Pierre-Édouard Lémontey in 1818, more than 160 years later, so historians think it is very likely made up.
              </>
            }
            ja={
              <>
                ルイ14世は「朕は国家なり」（<i>L'État, c'est moi</i>）と言ったとよく語られます。1655年4月にパリ高等法院で言った、という話です。しかし当時これを書き残した人はいません。この言葉が初めて出てくるのは、160年以上たった1818年に出たピエール＝エドゥアール・ルモンテの歴史書です。そのため歴史家は、作り話である可能性がきわめて高いと考えています。
              </>
            }
          />
        </p>
      </Callout>

      <h2>
        <T en="A day at Versailles" ja="ヴェルサイユの1日" />
      </h2>
      <p>
        <T
          en="Louis turned his father's hunting lodge at Versailles, west of Paris, into a huge palace. On 6 May 1682 he moved the court there. Every part of the king's day became a ceremony with fixed rules about who could come in and who could serve him. Great nobles competed for these honors, and for the posts and pensions the king handed out. A noble who stayed home on his estates got none of them."
          ja="ルイは、パリの西にあった父の狩猟小屋ヴェルサイユを巨大な宮殿に作り変え、1682年5月6日に宮廷をそこへ移しました。王の1日のすべてが儀式になり、だれが部屋に入れるのか、だれが王の世話をできるのかが細かく決められました。大貴族たちはこうした名誉や、王が配る役職や年金を求めて競い合います。領地にこもっている貴族は、何も手に入れられませんでした。"
        />
      </p>
      <Stage
        title={{ en: "Who stands near the king?", ja: "王のそばに立つのはだれ？" }}
        hint={{
          en: "Drag the clock or press Play. The closer a dot is to the sun, the closer that person stands to the king. Each dot stands for a few people, and the schedule is a typical day around 1700.",
          ja: "時計のつまみを動かすか、再生ボタンを押してみましょう。点が太陽に近いほど、その人は王の近くに立っています。点1つが数人を表します。時刻は1700年ごろのふつうの1日の例です。",
        }}
      >
        <VersaillesDay />
      </Stage>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                The Duke of Saint-Simon lived at court during the last two decades of Louis's reign and wrote long memoirs about it. He said the king kept such a fixed routine that "with an almanac and a watch, one could tell what he was doing from 300 leagues away," more than 1,000 km.
              </>
            }
            ja="サン＝シモン公は、ルイの治世の最後の20年あまりを宮廷で過ごし、その様子を長い回想録に書きました。王の暮らしはあまりに決まりきっていたので、「暦と時計さえあれば、300里（1,000 km以上）離れていても、王がいま何をしているか言い当てられた」と書いています。"
          />
        </p>
      </Callout>
      <RealPhotos ids={["lx-louis-xiv", "lx-colbert", "lx-versailles-1668", "lx-versailles-aerial", "lx-hall-of-mirrors"]} />

      <h2>
        <T en="Wars, borders, and the Huguenots" ja="戦争、国境、ユグノー" />
      </h2>
      <p>
        <T
          en="Louis spent much of his reign at war, against Spain, the Dutch Republic, the Holy Roman Empire, and England. Each war ended in a peace treaty that moved the border a little. Use the map to see what each treaty gave France."
          ja="ルイは治世の多くを、スペイン、オランダ、神聖ローマ帝国、イギリスとの戦争に費やしました。戦争はそれぞれ講和条約で終わり、そのたびに国境が少しずつ動きました。地図を使って、どの条約がフランスに何をもたらしたのかを見てみましょう。"
        />
      </p>
      <Stage
        title={{ en: "France's borders, treaty by treaty", ja: "条約ごとに変わるフランスの国境" }}
        hint={{
          en: "Click a year or step through the treaties. Striped lands are part of France today but not yet part of the kingdom. Borders are simplified.",
          ja: "年をクリックするか、条約を順にたどってみましょう。しま模様の土地は、今はフランスですが、当時はまだ王国に入っていなかった所です。国境は簡単にしてあります。",
        }}
      >
        <BordersMap />
      </Stage>
      <p>
        <T
          en="Louis also wanted one faith in his kingdom. From 1681, he lodged soldiers in Protestant homes until the families converted. In October 1685, the Edict of Fontainebleau revoked the Edict of Nantes. It ordered Protestant churches torn down and Protestant schools closed, and it forbade Protestants to leave France. Many left anyway. Estimates of how many fled over the next 20 years start at about 200,000. They went to the Dutch Republic, England, Switzerland, Brandenburg-Prussia, and farther."
          ja="ルイは、王国の信仰を1つにすることも望みました。1681年から、プロテスタントの家に兵士を泊まらせ、一家が改宗するまで居すわらせました。1685年10月にはフォンテーヌブローの勅令を出し、ナントの勅令を取り消します。プロテスタントの教会は壊され、学校は閉じられ、国外へ出ることも禁じられました。それでも多くの人が逃げました。その後20年間に国を出た人の数は、少なく見積もっても約20万人とされています。行き先はオランダ、イギリス、スイス、ブランデンブルク＝プロイセン、さらに遠くにまで及びました。"
        />
      </p>
      <RealPhotos ids={["lx-dragoon"]} />
      <p>
        <T
          en="Louis XIV died at Versailles on 1 September 1715, four days before his 77th birthday. He had reigned for 72 years, longer than any other king of France. He left a strong state with a large army, and a crown deep in debt from his wars."
          ja="ルイ14世は1715年9月1日、77歳の誕生日の4日前にヴェルサイユで亡くなりました。在位は72年に及び、フランスのどの王よりも長いものでした。彼は大きな軍隊を持つ強い国家を残しましたが、王権には戦争による莫大な借金も残りました。"
        />
      </p>
    </MotionConfig>
  );
}
