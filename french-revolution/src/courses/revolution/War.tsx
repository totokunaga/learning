import { MotionConfig } from "motion/react";
import { T } from "../../i18n";
import { Callout } from "../../components/ui";
import { Cast } from "../../components/Cast";
import { RealPhotos } from "../../components/RealPhotos";
import { Who } from "../../components/Who";
import { ParisDay } from "./paris-day/ParisDay";
import { Invasion } from "./war/Invasion";
import { WarHopes } from "./war/WarHopes";
import { TEN_AUGUST, TEN_AUGUST_LANDMARKS } from "./war/tenAugust";
import "./War.css";

export default function WarLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The last lesson ended on 1 October 1791, when the <strong>Legislative Assembly</strong> first met under the new
              constitution. None of its 745 deputies had sat in the first assembly, and now they had to make the
              constitution work with a king who had tried to flee from it. Within a year the country was at war with Austria and Prussia, the king was in
              prison, and France was a republic. This lesson follows how a war that most deputies wanted brought down the
              monarchy.
            </>
          }
          ja={
            <>
              前のレッスンは、1791年10月1日、新しい憲法のもとで<strong>立法議会</strong>が開かれたところで終わりました。745人の議員のなかに、前の議会にいた人はだれもいませんでした。その彼らが、一度は逃げようとした国王とともに、この憲法を動かしていかなければならなかったのです。それから1年のうちに、フランスはオーストリア・プロイセンと戦争になり、国王は牢獄に入れられ、国は共和政に変わりました。このレッスンでは、議員の多くが望んだ戦争が、どのように王政をたおしたのかを追います。
            </>
          }
        />
      </p>

      <Cast ids={["brissot", "louis-xvi", "marie-antoinette", "robespierre", "danton", "lafayette", "brunswick", "dumouriez", "kellermann"]} />

      <h2>
        <T en="A war almost everyone wanted" ja="ほとんどの人が望んだ戦争" />
      </h2>
      <p>
        <T
          en={
            <>
              The deputies soon split into groups. The <strong>Feuillants</strong> wanted to keep the constitution and the
              king as they were. On the left sat members of the Jacobin Club, the most powerful political club in Paris,
              which had sister clubs in towns across France. Among them was a circle of gifted speakers around the
              journalist <Who id="brissot">Jacques Pierre Brissot</Who>. Historians call this circle the <strong>Girondins</strong>,
              because several of its best speakers came from the Gironde, the department around Bordeaux.
            </>
          }
          ja={
            <>
              議員たちはまもなくいくつかのグループに分かれました。<strong>フイヤン派</strong>は、憲法と国王を今のまま守ろうとしました。いっぽう左側には、ジャコバン・クラブの会員が座りました。ジャコバン・クラブはパリでいちばん力のある政治クラブで、フランス各地の町に姉妹クラブをもっていました。その会員のなかに、ジャーナリストの<Who id="brissot">ジャック・ピエール・ブリソ</Who>を中心とする、弁の立つ議員のグループがいました。歴史家はこのグループを<strong>ジロンド派</strong>とよびます。すぐれた弁士の何人かが、ボルドーを中心とするジロンド県の出身だったからです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Across the Rhine, thousands of <strong>émigrés</strong>, nobles who had fled the Revolution, gathered at
              Koblenz around the king's two brothers. In August 1791, at Pillnitz, the Austrian emperor and the king of
              Prussia had declared that they would help <Who id="louis-xvi">Louis XVI</Who> if the other powers of Europe joined in. The wording was
              cautious, but in Paris it sounded like a threat, and Brissot argued that France should strike first. Louis XVI
              wanted war too, but for the opposite reason. On 20 April 1792 the Assembly declared war on Austria's young ruler,{" "}
              <Who id="francis-ii">Francis</Who>, and only a handful of deputies voted against it. Prussia, Austria's ally since February,
              soon entered the war on its side.
            </>
          }
          ja={
            <>
              ライン川の向こうでは、革命から逃げた貴族、つまり<strong>亡命貴族</strong>
              が何千人も、国王の2人の弟のもとでコブレンツに集まっていました。1791年8月、オーストリア皇帝とプロイセン国王はピルニッツで、ヨーロッパのほかの国々も加わるなら<Who id="louis-xvi">ルイ16世</Who>を助けるために動く、と宣言していました。言葉づかいは慎重でしたが、パリでは脅しに聞こえました。そこでブリソは、フランスのほうから先に攻めるべきだと主張しました。ルイ16世も戦争を望みましたが、理由はまったく逆でした。1792年4月20日、議会はオーストリアの若い君主<Who id="francis-ii">フランツ</Who>に宣戦し、反対した議員はほんの数人でした。2月からオーストリアと同盟を結んでいたプロイセンも、まもなくオーストリア側について参戦しました。
            </>
          }
        />
      </p>

      <WarHopes />

      <h2>
        <T en="Defeat, fear, and the fall of the king" ja="敗北と恐れ、そして国王の失墜" />
      </h2>
      <p>
        <T
          en={
            <>
              The first French attack into the Austrian Netherlands, today's Belgium, collapsed at the end of April. Near
              Lille, soldiers who believed they had been betrayed murdered their own general, <Who id="dillon">Théobald Dillon</Who>. In June the
              king used his veto, his power to delay a law, against two decrees. One would deport priests who refused the
              oath, and the other would camp 20,000 volunteers near Paris. He also dismissed the Girondin ministers he had
              named in March. On 20 June a crowd forced its way into the Tuileries palace to make him withdraw the vetoes.
              He would not, but he put on the red cap of liberty they handed him. On 11 July the Assembly declared the
              homeland in danger and called for volunteers.
            </>
          }
          ja={
            <>
              フランス軍はオーストリア領ネーデルラント、つまり今のベルギーに攻めこみましたが、最初の攻撃は4月の終わりに総くずれになりました。リール近くでは、裏切られたと思いこんだ兵士たちが、自分たちの将軍<Who id="dillon">テオバルド・ディロン</Who>を殺しました。6月、国王は2つの法令に拒否権を使いました。拒否権とは、法律の成立を遅らせる権限です。対象は、宣誓を拒んだ司祭を国外へ追放する法令と、パリの近くに2万人の義勇兵の野営地をつくる法令です。国王はさらに、3月に自分で任命したジロンド派の大臣たちを辞めさせました。6月20日には群衆がテュイルリー宮殿に押し入り、拒否権を取り下げるよう国王にせまりました。国王は拒否権を取り下げませんでしたが、群衆が差しだした、自由を表す赤い帽子はかぶりました。7月11日、議会は「祖国は危機にあり」と宣言して義勇兵をつのりました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Volunteers from the provinces, called <strong>fédérés</strong>, came through Paris on their way to the front.
              The battalion from Marseille arrived on 30 July singing a new war song. Days later, Paris read a manifesto
              signed by the <Who id="brunswick">Duke of Brunswick</Who>, who commanded the Prussian and Austrian armies. If the royal family were
              harmed, it said, Paris would suffer military execution and total destruction. It was meant to protect the
              king, but it made him look like the enemy's ally. Paris was divided into 48 <strong>sections</strong>,
              neighborhood assemblies where citizens met and voted, and 47 of them now asked the Assembly to depose the
              king. When it did not act, the sections and the fédérés attacked his palace on 10 August. The same day the
              Assembly suspended the king and called for a <strong>National Convention</strong>, elected by almost all
              adult men, to decide how France would be governed.
            </>
          }
          ja={
            <>
              地方から来た義勇兵は<strong>連盟兵（フェデレ）</strong>
              とよばれ、前線へ向かう途中でパリを通りました。マルセイユの大隊は7月30日、新しい軍歌を歌いながら到着しました。その数日後、パリの人々はある宣言を読みました。署名したのは、プロイセン軍とオーストリア軍を率いる<Who id="brunswick">ブラウンシュヴァイク公</Who>です。国王一家に危害が加えられれば、パリを軍事的に罰し、完全に破壊するというのです。国王を守るための宣言でしたが、かえって国王が敵の仲間であるかのように見せてしまいました。パリは48の<strong>セクション</strong>
              に分かれていました。市民が集まって話し合い、投票する地区ごとの集会です。そのうち47のセクションが、国王の廃位を議会に求めました。議会が動かなかったので、8月10日、セクションと連盟兵は国王の宮殿を襲いました。同じ日、議会は国王の権限を停止し、フランスをどう治めるかを決める<strong>国民公会</strong>
              を開くことにしました。国民公会の議員は、ほとんどすべての成人男性が選ぶことになりました。
            </>
          }
        />
      </p>
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                The song the Marseille volunteers sang was written in Strasbourg in April 1792 by an army engineer, <Who id="rouget-de-lisle">Claude
                Joseph Rouget de Lisle</Who>. He called it a War Song for the Army of the Rhine. Parisians named it after the men
                who brought it, <em>La Marseillaise</em>, and in 1795 it became France's national anthem.
              </>
            }
            ja={
              <>
                マルセイユの義勇兵が歌った歌は、1792年4月にストラスブールで、工兵将校の<Who id="rouget-de-lisle">クロード・ジョゼフ・ルージェ・ド・リール</Who>がつくったものです。本人はこの歌を「ライン軍のための軍歌」とよびました。けれどもパリの人々は、歌をもちこんだ義勇兵にちなんで<em>ラ・マルセイエーズ</em>
                と名づけました。そして1795年、この歌はフランスの国歌になりました。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["marseillaise-pils"]} />

      <ParisDay
        title={{ en: "Paris, 10 August 1792", ja: "1792年8月10日のパリ" }}
        hint={{
          en: "Step through the day. Where did the attackers come from, and why did the king's decision at 8:30 matter?",
          ja: "場面を1つずつ進めてください。攻撃した人々はどこから来たでしょう？8時30分の国王の決断にはどんな意味があったでしょう？",
        }}
        label={{ en: "Map of Paris on 10 August 1792", ja: "1792年8月10日のパリの地図" }}
        hours={TEN_AUGUST}
        landmarks={TEN_AUGUST_LANDMARKS}
        legend={{
          attack: { en: "The insurgents", ja: "蜂起した人々" },
          defend: { en: "The palace's defenders", ja: "宮殿の守備側" },
          neutral: { en: "The royal family", ja: "国王一家" },
        }}
        credit={{ en: "Routes are drawn as straight arrows, not the streets the columns took", ja: "矢印はおおまかな向きで、隊列が通った道すじではありません" }}
      />
      <RealPhotos ids={["tuileries-bertaux"]} />

      <h2>
        <T en="Invasion, massacre, and Valmy" ja="侵攻、虐殺、そしてヴァルミー" />
      </h2>
      <p>
        <T
          en={
            <>
              The Prussian army crossed the frontier on 19 August. Longwy fell on 23 August, and Verdun was besieged at the
              end of the month. Since 10 August the prisons of Paris had filled with priests and suspected royalists. On 2
              September, as news of the siege reached Paris, crowds began to kill prisoners. Verdun itself surrendered that
              same day. Between 2 and 6 September, makeshift courts in the prisons sent between 1,100 and 1,400 people to
              their deaths, about half of all the prisoners in the city. Historians still differ on the exact count, because
              the records are incomplete. About three in four of the dead were ordinary criminals, not priests or nobles. The
              killers feared that the prisoners would break out and join the enemy once the volunteers had left for the
              front. Explaining that fear helps us understand the <strong>September Massacres</strong>, but it
              does not make them less terrible.
            </>
          }
          ja={
            <>
              プロイセン軍は8月19日に国境を越えました。8月23日にはロンウィが陥落し、月末にはヴェルダンが包囲されました。いっぽうパリの牢獄は、8月10日から、司祭や王党派と疑われた人々でいっぱいになっていました。9月2日、ヴェルダン包囲の知らせがパリに届くと、群衆は囚人を殺しはじめました。ヴェルダンが降伏したのも、この同じ日です。9月2日から6日まで、牢獄の中の急ごしらえの法廷が、1100人から1400人ほど、つまりパリの囚人のおよそ半分を死へ送りました。記録が欠けているので、正確な数については今も歴史家の見方が分かれています。殺された人の4人に3人ほどは、司祭や貴族ではなく、ふつうの犯罪者でした。殺害に加わった人々は、義勇兵が前線へ出ていったあとに囚人が脱獄し、敵に加わるのではないかと恐れていました。この恐れを説明すれば、<strong>九月虐殺</strong>
              を理解する助けになります。けれども、それで虐殺の恐ろしさが小さくなるわけではありません。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              On 20 September the Prussians met the armies of <Who id="dumouriez">Dumouriez</Who> and <Who id="kellermann">Kellermann</Who> at Valmy, about 180 km east of Paris.
              The battle was mostly an artillery duel, and only a few hundred men fell. But the French line held, and ten
              days later the Prussians began to retreat. On the day of the battle, the new National Convention met in Paris for the first time, and on 21 September it abolished the monarchy.
            </>
          }
          ja={
            <>
              9月20日、プロイセン軍は、パリから東へ約180kmのヴァルミーで、<Who id="dumouriez">デュムリエ</Who>と<Who id="kellermann">ケレルマン</Who>の軍とぶつかりました。戦いはおもに大砲の撃ち合いで、たおれた兵は数百人ほどでした。それでもフランス軍の戦列は持ちこたえ、10日後、プロイセン軍は退却を始めました。戦いと同じ日、パリでは新しい国民公会が初めて集まり、翌9月21日に王政を廃止しました。
            </>
          }
        />
      </p>

      <Invasion />
      <RealPhotos ids={["valmy-vernet", "valmy-windmill"]} />

      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                The German poet <Who id="goethe">Goethe</Who> watched Valmy from the Prussian side. Thirty years later he wrote that he had told his
                companions that evening: from this place and this day a new era in the history of the world begins. He may
                have sharpened the line with hindsight. Still, a revolutionary army had turned back a Prussian invasion, and
                the next day the Convention abolished the monarchy. The next lesson follows what the Convention did with the
                king.
              </>
            }
            ja={
              <>
                ドイツの詩人<Who id="goethe">ゲーテ</Who>は、プロイセン軍の側からヴァルミーの戦いを見ていました。30年後には、その晩仲間に「ここから、そして今日から、世界史の新しい時代が始まる」と言った、と書いています。あとから言葉をみがいたのかもしれません。それでも、革命の軍がプロイセンの侵攻を押しかえし、その翌日に国民公会が王政を廃止したのは事実です。国民公会が国王をどうしたのかは、次のレッスンで見ていきます。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
