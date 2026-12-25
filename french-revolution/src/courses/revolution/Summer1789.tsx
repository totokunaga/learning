import { MotionConfig } from "motion/react";
import { T } from "../../i18n";
import { Callout } from "../../components/ui";
import { Cast } from "../../components/Cast";
import { EventAtlas } from "../../components/EventAtlas";
import { RealPhotos } from "../../components/RealPhotos";
import { Who } from "../../components/Who";
import { PARIS_VERSAILLES } from "../../geo/views";
import { VoteStage } from "./summer1789/VoteStage";
import { FearStage } from "./summer1789/FearStage";
import { SUMMER_1789 } from "./summer1789/summer";
import "./Summer1789.css";

export default function Summer1789Lesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              The Estates-General met to vote taxes. Within five months its Third Estate had declared itself the nation,
              Paris had taken up arms, peasants had attacked manor houses across the countryside, and the deputies had
              abolished privilege and declared the rights of man. This lesson follows those months, from Versailles to
              Paris and out into the provinces.
            </>
          }
          ja={
            <>
              全国三部会は、税を決めるために開かれました。それから5か月のうちに、第三身分は自分たちこそが国民だと宣言し、パリは武器をとり、農村では農民が領主の館をおそい、議員たちは特権を廃止して人間の権利を宣言しました。このレッスンでは、ヴェルサイユからパリ、そして地方へと、その5か月を追います。
            </>
          }
        />
      </p>

      <Cast ids={["louis-xvi", "sieyes", "mirabeau", "bailly", "lafayette"]} />

      <h2>
        <T en="From three orders to one assembly" ja="3つの身分から1つの議会へ" />
      </h2>
      <p>
        <T
          en={
            <>
              The first fight was over counting. If each order met and voted on its own, clergy and nobles would win
              two votes to one. If all the deputies sat together and voted <strong>by head</strong>, the doubled Third
              Estate needed only a few allies from the other two. For six weeks the Third refused to act as a separate
              order. On 17 June, joined by a few parish priests, it declared itself the <strong>National Assembly</strong>
              . Two days later the clergy voted narrowly to join it.
            </>
          }
          ja={
            <>
              最初の争いは、票の数え方をめぐるものでした。身分ごとに集まって投票すれば、聖職者と貴族が2対1で勝ちます。議員全員がいっしょに座って<strong>1人1票</strong>で投票すれば、議員が倍になった第三身分は、ほかの身分から少し味方を得るだけで勝てます。6週間のあいだ、第三身分は1つの身分として別に動くことを拒みました。6月17日、少数の教区司祭とともに、第三身分は自分たちを<strong>国民議会</strong>と宣言します。2日後、聖職者も僅差でこれに加わることを決めました。
            </>
          }
        />
      </p>

      <VoteStage />

      <p>
        <T
          en={
            <>
              On 20 June the deputies found their hall locked and met in a tennis court nearby. There they swore never to
              separate until France had a constitution. Three days later the king ordered the orders to meet separately,
              and the Third Estate stayed in its seats. <Who id="mirabeau">Mirabeau</Who> told the king's messenger that they were there "by the
              will of the people" and would leave only "by the power of bayonets". On 27 June <Who id="louis-xvi">Louis XVI</Who> gave way and told
              the clergy and nobles to join.
            </>
          }
          ja={
            <>
              6月20日、議員たちは議場が閉ざされているのを見て、近くの球戯場に集まりました。そこでかれらは、フランスに憲法ができるまでけっして解散しないと誓いました。3日後、国王は身分ごとに分かれて会議を開くよう命じましたが、第三身分は席を立ちませんでした。<Who id="mirabeau">ミラボー</Who>は国王の使いに、自分たちは「人民の意志によって」ここにいるのであり、「銃剣の力によって」でなければここを去らないと告げました。6月27日、<Who id="louis-xvi">ルイ16世</Who>は折れて、聖職者と貴族に議会へ加わるよう命じました。
            </>
          }
        />
      </p>

      <Callout kind="fact">
        <T
          en={
            <>
              <Who id="bailly">Bailly</Who> read the oath standing on a table: "We swear never to separate ourselves from the National Assembly,
              and to reassemble wherever circumstances require, until the constitution of the realm is drawn up and fixed
              upon solid foundations." One deputy, <Who id="martin-dauch">Joseph Martin-Dauch</Who>, signed with the word <em>opposant</em>, against,
              and the Assembly kept his signature to show that opinion was free.
            </>
          }
          ja={
            <>
              <Who id="bailly">バイイ</Who>はテーブルの上に立って誓いを読みあげました。「われわれは、国民議会からけっして離れず、状況が求めるところならどこにでも集まり、王国の憲法が定められ、しっかりした土台の上に固まるまで、集まりつづけることを誓う。」議員<Who id="martin-dauch">ジョゼフ・マルタン＝ドーシュ</Who>だけは、署名に「反対」と書きそえました。議会は、意見の自由を示すために、その署名を残しました。
            </>
          }
        />
      </Callout>
      <RealPhotos ids={["tennis-court-david"]} />

      <h2>
        <T en="Paris takes up arms" ja="パリが武器をとる" />
      </h2>
      <p>
        <T
          en={
            <>
              Meanwhile about 25,000 troops, many of them foreign regiments, were gathering around Paris and Versailles.
              On 11 July the king dismissed <Who id="necker">Necker</Who>. Parisians took it as the first step of a move to dissolve the Assembly
              by force. They hunted for weapons, took muskets from the Invalides, and on 14 July went to the{" "}
              <strong>Bastille</strong>, a royal fortress and prison, for its gunpowder. About a hundred attackers died
              there. The king pulled back his troops, recalled Necker, and on 17 July came to Paris, where the astronomer{" "}
              <strong>Bailly</strong> was now mayor and <strong><Who id="lafayette">Lafayette</Who></strong>, a hero of the American war, commanded a
              new citizen force, the <strong>National Guard</strong>.
            </>
          }
          ja={
            <>
              そのあいだに、パリとヴェルサイユのまわりには約2万5000人の兵士が集まっていました。その多くは外国人の連隊でした。7月11日、国王は<Who id="necker">ネッケル</Who>を解任します。パリの人々はこれを、力で議会を解散させる動きの第一歩だと受けとりました。人々は武器をさがし、廃兵院から銃を奪い、7月14日には火薬を求めて、国王の要塞であり牢獄でもある<strong>バスティーユ</strong>へ向かいました。攻めた側の死者は約100人でした。国王は兵士を引きあげさせ、ネッケルを呼びもどし、7月17日にパリを訪れました。パリでは天文学者の<strong>バイイ</strong>が市長になり、アメリカ独立戦争の英雄<strong><Who id="lafayette">ラファイエット</Who></strong>が、新しい市民の軍隊である<strong>国民衛兵</strong>の司令官になっていました。
            </>
          }
        />
      </p>

      <EventAtlas
        view={PARIS_VERSAILLES}
        label={{ en: "Map of Paris and Versailles, May to October 1789", ja: "1789年5〜10月のパリとヴェルサイユの地図" }}
        events={SUMMER_1789}
        layers={["wall"]}
      />

      <Callout kind="idea">
        <T
          en={
            <>
              The Bastille held only seven prisoners on 14 July: four forgers, two men held as insane, and a noble locked
              up at his family's request. Its fall mattered for what it showed. Ordinary Parisians had beaten the
              king's soldiers, and the king had backed down instead of crushing them. Both sides remembered that violence
              in the street had saved the Assembly.
            </>
          }
          ja={
            <>
              7月14日、バスティーユの囚人は7人だけでした。偽造犯が4人、心の病とされた人が2人、そして家族の願いで閉じこめられた貴族が1人です。バスティーユの陥落が大きな意味をもったのは、それが示したもののためでした。ふつうのパリの人々が国王の兵士を打ち負かし、国王はかれらをつぶすかわりに引きさがったのです。街頭の暴力が議会を救ったことを、どちらの側も忘れませんでした。
            </>
          }
        />
      </Callout>
      <RealPhotos ids={["bastille-houel"]} />

      <h2>
        <T en="The Great Fear and the night of 4 August" ja="大恐怖と8月4日の夜" />
      </h2>
      <p>
        <T
          en={
            <>
              In the countryside, news from Paris mixed with hunger and old fears. From about 20 July to 6 August, rumors
              that nobles had hired brigands to destroy the harvest ran from village to village. Peasants armed themselves
              against brigands who never came, and in many places turned on the manor houses instead, burning the records
              of the dues they owed. In 1932 the historian Georges Lefebvre traced this <strong>Great Fear</strong> back to a
              handful of separate starts. In Champagne, a cloud of dust raised by a flock of sheep was
              enough.
            </>
          }
          ja={
            <>
              農村では、パリからの知らせが、飢えや昔からの恐れと混じりあいました。7月20日ごろから8月6日まで、「貴族が盗賊をやとって収穫をだめにしようとしている」といううわさが、村から村へと走りました。農民はやって来ない盗賊にそなえて武装し、多くの場所では、かわりに領主の館をおそって、自分たちが払う地代の記録を焼きました。1932年、歴史家ジョルジュ・ルフェーヴルは、この<strong>大恐怖</strong>をいくつかの別々の始まりにまでたどりました。シャンパーニュでは、羊の群れが上げた土ぼこりだけで十分でした。
            </>
          }
        />
      </p>

      <FearStage />

      <p>
        <T
          en={
            <>
              In Versailles, the deputies feared the countryside was slipping out of control. On the evening of 4 August
              two liberal nobles, the <Who id="noailles">Vicomte de Noailles</Who> and the <Who id="aiguillon">Duc d'Aiguillon</Who>, proposed giving up the lords' rights.
              Until two in the morning, speakers competed to give up more: tithes, hunting rights, the lords' courts, the
              sale of offices, the privileges of provinces and towns. The decree written over the next week opened: "The
              National Assembly hereby completely abolishes the feudal system". In fact it ended personal servitude at
              once but made peasants buy back most dues on land. Those dues were abolished without payment only in July
              1793.
            </>
          }
          ja={
            <>
              ヴェルサイユの議員たちは、農村が手に負えなくなるのを恐れました。8月4日の夜、自由主義的な2人の貴族、<Who id="noailles">ノアイユ子爵</Who>と<Who id="aiguillon">エギュイヨン公</Who>が、領主の権利を放棄しようと提案しました。夜中の2時まで、議員たちは競うように放棄を申し出ました。十分の一税、狩りの権利、領主の裁判所、官職の売買、州や都市の特権です。その後1週間で書かれた法令は「国民議会は封建制を完全に廃止する」と始まります。しかし実際には、人に対する隷属はすぐに廃止したものの、土地にかかる地代のほとんどは、農民が買いもどさなければなりませんでした。それらの地代が無償で廃止されたのは、1793年7月になってからです。
            </>
          }
        />
      </p>

      <h2>
        <T en="Rights, and the king brought to Paris" ja="権利の宣言と、パリに連れてこられた国王" />
      </h2>
      <p>
        <T
          en={
            <>
              On 26 August the Assembly adopted the <strong>Declaration of the Rights of Man and of the Citizen</strong>.
              Its first article reads: "Men are born and remain free and equal in rights. Social distinctions may be based
              only on considerations of the common good." Its third put sovereignty in the nation, not the king. Louis XVI
              delayed approving it and the August decrees. On 5 October thousands of Paris women, angry about bread,
              marched to Versailles, and the National Guard followed. That evening the king accepted the Declaration, and
              the next day the royal family was taken to Paris. The Assembly followed, and from November met in the Salle
              du Manège beside the Tuileries.
            </>
          }
          ja={
            <>
              8月26日、議会は<strong>人間と市民の権利の宣言</strong>を採択しました。第1条は「人は、自由で、権利において平等なものとして生まれ、そうありつづける。社会的な区別は、共同の利益にもとづくのでなければ設けることができない」と定めます。第3条は、主権が国王ではなく国民にあるとしました。ルイ16世は、宣言と8月の法令を認めるのを先のばしにしました。10月5日、パンのことで怒った何千人ものパリの女性がヴェルサイユへ行進し、国民衛兵もあとを追いました。その夜、国王は宣言を受けいれ、翌日、国王一家はパリへ連れて行かれました。議会もあとを追い、11月からはテュイルリー宮殿のとなりの調馬場（マネージュ）で開かれました。
            </>
          }
        />
      </p>
      <RealPhotos ids={["declaration-lebarbier", "march-prieur"]} />
    </MotionConfig>
  );
}
