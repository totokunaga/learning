import { MotionConfig } from "motion/react";
import { Callout } from "../../components/ui";
import { Cast } from "../../components/Cast";
import { RealPhotos } from "../../components/RealPhotos";
import { Who } from "../../components/Who";
import { T } from "../../i18n";
import { BrumaireMap } from "./bonaparte/BrumaireMap";
import { Plebiscites } from "./bonaparte/Plebiscites";
import { Sorter } from "./bonaparte/Sorter";
import "./Bonaparte.css";

export default function BonaparteLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              In the autumn of 1799, <Who id="sieyes">Sieyès</Who> had a plan to give the Republic a stronger government, and he needed a general to
              protect it. He had a candidate in mind, but that general was killed in battle in August. Then <Who id="napoleon">Bonaparte</Who> came home from Egypt. On 18 and 19 Brumaire
              Year VIII, 9 and 10 November 1799, the two men overthrew the Directory. It took them two days, and on the second
              day the coup nearly failed.
            </>
          }
          ja={
            <>
              1799年の秋、<Who id="sieyes">シエイエス</Who>は共和国にもっと強い政府をあたえる計画を持っていて、それを守ってくれる将軍を必要としていました。目をつけていた将軍は8月に戦死しましたが、そこへ<Who id="napoleon">ボナパルト</Who>がエジプトから帰ってきました。共和暦8年ブリュメール18日と19日、1799年11月9日と10日、2人は総裁政府をたおしました。それには2日かかり、2日目にはクーデタはあやうく失敗するところでした。
            </>
          }
        />
      </p>
      <Cast ids={["napoleon", "lucien-bonaparte", "sieyes", "cambaceres", "talleyrand", "fouche", "pius-vii", "josephine"]} />

      <h2>
        <T en="Two days at Saint-Cloud" ja="サン＝クルーの2日間" />
      </h2>
      <p>
        <T
          en={
            <>
              The plotters wanted their coup to look lawful. On the first day the Council of Ancients, warned of an invented
              Jacobin plot, moved both councils to the palace of Saint-Cloud, west of Paris. There, away from the crowds of
              Paris, soldiers could guard the deputies while they voted to change the constitution themselves. On the second
              day, the deputies of the Council of Five Hundred refused and called for Bonaparte to be outlawed, the vote that
              had sent <Who id="robespierre">Robespierre</Who> to the guillotine without a trial. What saved the coup was not the general but his younger
              brother <Who id="lucien-bonaparte">Lucien</Who>, aged 24, who presided over that council. Lucien would not put the motion to a vote. Then he told the soldiers outside that deputies armed with daggers were
              threatening the rest, and the soldiers cleared the hall.
            </>
          }
          ja={
            <>
              陰謀を計画した人々は、クーデタを合法に見せたいと考えました。1日目、元老会は、でっちあげのジャコバン派の陰謀を理由に、2つの議会をパリの西にあるサン＝クルー宮殿へ移しました。パリの群衆から離れたそこなら、兵士に囲ませたまま、議会そのものに憲法を変える採決をさせられます。ところが2日目、五百人会の議員たちはこれをこばみ、ボナパルトを法の保護の外に置け、つまり<Who id="robespierre">ロベスピエール</Who>のように裁判なしで処刑できるようにせよと叫びました。クーデタを救ったのは将軍ではなく、24歳の弟<Who id="lucien-bonaparte">リュシアン</Who>でした。彼は、まさにその五百人会の議長だったのです。リュシアンはその動議を採決にかけませんでした。そして外の兵士たちに、短剣を持った議員がほかの議員をおどしていると語りかけ、兵士たちが議場から議員を追い出しました。
            </>
          }
        />
      </p>
      <BrumaireMap />
      <RealPhotos ids={["brumaire-bouchot"]} />

      <h2>
        <T en="A constitution for one man" ja="1人のための憲法" />
      </h2>
      <p>
        <T
          en={
            <>
              Sieyès drafted a constitution in which each part of the government could hold back the others, but Bonaparte
              rewrote it around himself. Under the <strong>Constitution of Year VIII</strong>, dated 13 December 1799, three{" "}
              <strong>consuls</strong>, a title taken from the ancient Roman Republic, led the Republic, and the First Consul,
              Bonaparte, held the real power. He proposed the laws, appointed the ministers and
              officials, and commanded the army. The Second Consul, the lawyer <Who id="cambaceres">Jean-Jacques-Régis de Cambacérès</Who>, advised him. Four
              assemblies shared out what was left. The Council of State drafted laws, one assembly debated them without voting,
              one voted on them without debating, and a Senate guarded the constitution.
            </>
          }
          ja={
            <>
              シエイエスは権力をたがいにおさえ合う憲法の案を作りましたが、ボナパルトはそれを自分を中心に書きかえました。1799年12月13日付けの<strong>共和暦8年憲法</strong>のもとで、共和国は、古代ローマの共和政から借りた称号である3人の<strong>統領</strong>が率い、本当の権力は第一統領のボナパルトがにぎりました。彼は法律を提案し、大臣や役人を任命し、軍を指揮しました。第二統領の法律家<Who id="cambaceres">ジャン＝ジャック＝レジス・ド・カンバセレス</Who>は彼の相談役でした。残りの権限は4つの議会で分けられました。国務院が法案を作り、1つは採決せずに議論し、1つは議論せずに採決し、元老院が憲法を見守りました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              Two days later the consuls told the French, "Citizens, the Revolution is fixed on the principles that began it. It
              is over." The new constitution went into force on 25 December, and only afterward did the government ask the
              country to approve it in a <strong>plebiscite</strong>, a national yes-or-no vote. Two more plebiscites followed
              as Bonaparte rose, in 1802 and in 1804.
            </>
          }
          ja={
            <>
              2日後、統領たちはフランス人に「市民諸君、革命は、それを始めた原理の上に定まった。革命は終わった」と告げました。新しい憲法は12月25日に実施され、政府が<strong>国民投票</strong>、つまり国全体で賛成か反対かを問う投票で承認を求めたのは、そのあとでした。ボナパルトが地位をのぼるにつれ、1802年と1804年にも国民投票が行われました。
            </>
          }
        />
      </p>
      <Plebiscites />
      <p>
        <T
          en={
            <>
              Many people did want what Bonaparte offered. In June 1800 he beat the Austrians at Marengo in Italy. In July 1801
              the <strong>Concordat</strong>, an agreement with <Who id="pius-vii">Pope Pius VII</Who>, let Catholics worship openly again. The clergy had
              been split since 1790, when priests were ordered to swear an oath to the constitution, and in 1793 many churches
              had been closed. The Concordat called Catholicism the religion of the great majority of French citizens, not the
              religion of the state. It left the Church lands sold since 1790 with their buyers, who no longer had to fear
              losing them. In March 1802 the Peace of Amiens ended the war with Britain for about a year. That
              summer the second plebiscite made Bonaparte consul for life.
            </>
          }
          ja={
            <>
              ボナパルトが差し出したものを、多くの人は本当に望んでいました。1800年6月、彼はイタリアのマレンゴでオーストリア軍を破りました。1801年7月には、<Who id="pius-vii">教皇ピウス7世</Who>との取り決めである<strong>政教協約（コンコルダ）</strong>によって、カトリック信者はふたたびおおっぴらに礼拝できるようになりました。1790年に司祭たちが憲法への忠誠を誓うよう命じられてから聖職者は2つに割れ、1793年には多くの教会が閉じられていました。この協約は、カトリックを国の宗教ではなく「フランス市民の大多数の宗教」とよびました。また、1790年から売られてきた教会の土地を買い手のものとして残したので、買い手は土地を失う心配をしなくてよくなりました。1802年3月のアミアンの和約で、イギリスとの戦争はおよそ1年のあいだ止まりました。その夏、2回目の国民投票でボナパルトは終身統領になりました。
            </>
          }
        />
      </p>
      <RealPhotos ids={["concordat-wicar"]} />

      <h2>
        <T en="A Code, the colonies, and a crown" ja="法典と植民地と王冠" />
      </h2>
      <p>
        <T
          en={
            <>
              On 21 March 1804 the government published the <strong>Civil Code</strong>, 2,281 articles of law on persons,
              property, families, and contracts. It was the same for the whole country, where before 1789 about 300 local codes
              of law had applied. A commission of four lawyers drafted it in 1800,
              building on earlier drafts by Cambacérès, and Bonaparte sat in on many of the Council of State's debates. The Code kept much of the Revolution's
              civil equality. It also made wives obey their husbands and made workers' word count for less than their masters'.
              The same day, the <Who id="enghien">Duke of Enghien</Who>, a Bourbon prince seized by French troops across the Rhine in Baden, was shot
              at Vincennes after a night trial. A royalist plot to kidnap or kill Bonaparte had just been uncovered, and he
              suspected, without proof, that the duke was part of it.
            </>
          }
          ja={
            <>
              1804年3月21日、政府は<strong>民法典</strong>を公布しました。人、財産、家族、契約についての2281条の法律で、国じゅうで同じものです。1789年より前のフランスでは、地方ごとに約300もの法が使われていました。1800年に4人の法律家の委員会が、カンバセレスが以前に作った草案をもとに案をまとめ、ボナパルトは、法案を作る国務院での議論の多くに出席しました。民法典は、革命がもたらした市民としての平等の多くを残しました。一方で、妻には夫に従うことを求め、働き手の言葉を雇い主の言葉より軽く扱いました。同じ日、フランス軍がライン川の向こうのバーデンから連れ去ったブルボン家の王族、<Who id="enghien">アンガン公</Who>が、夜の裁判のあとヴァンセンヌで銃殺されました。ボナパルトを誘拐するか殺そうとする王党派の陰謀が見つかったばかりで、ボナパルトは証拠もないまま、アンガン公もその仲間だと疑ったのです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              In the colonies, Bonaparte brought back slavery, which the Convention had abolished in 1794. Historians weigh his
              reasons differently, among them the planters' pressure and the hope of making the sugar islands rich again. A law
              of May 1802 kept slavery in Martinique and the other colonies where abolition had never taken effect, and in July
              1802 a decree of the consuls brought slavery back in Guadeloupe. Before that, in February 1802, an army had landed
              in Saint-Domingue, France's richest colony and today's Haiti, where the former slave <Who id="toussaint-louverture">Toussaint Louverture</Who> had
              made himself governor for life. The next lesson follows what happened there. Back in France, Bonaparte's
              supporters argued that an heir would keep the regime standing if he were killed. On 18 May 1804 the Senate
              proclaimed him Emperor of the French, as Napoleon I, and on 2 December, in Notre-Dame, he crowned himself.
            </>
          }
          ja={
            <>
              植民地では、ボナパルトは、1794年に国民公会が廃止した奴隷制をもどしました。歴史家はその理由として、農園主たちの圧力や、砂糖の島々をふたたび豊かにしたいという望みをあげますが、どれを重く見るかは人によってちがいます。1802年5月の法律は、マルティニークなど、奴隷制廃止が実施されなかった植民地で奴隷制を続けると定め、1802年7月には統領たちの命令でグアドループに奴隷制がもどりました。それより前の1802年2月には、フランスでいちばん豊かな植民地で、今のハイチにあたるサン＝ドマングに軍が上陸していました。そこでは元奴隷の<Who id="toussaint-louverture">トゥサン・ルーヴェルチュール</Who>が、自分を終身の総督にしていました。そこで何が起きたかは、次のレッスンで見ていきます。フランスでは、ボナパルトの支持者たちが、跡つぎがいれば彼が殺されても体制は続くと主張しました。1804年5月18日、元老院は彼を「フランス人の皇帝」ナポレオン1世と宣言し、12月2日、ノートルダム大聖堂で彼はみずから冠をかぶりました。
            </>
          }
        />
      </p>
      <Sorter />
      <RealPhotos ids={["code-civil-1804", "coronation"]} />
      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                A popular story says Napoleon snatched the crown from the Pope's hands. In fact the ceremony had been planned in
                advance: Pius VII blessed the crowns, and Napoleon placed one on his own head and then crowned <Who id="josephine">Joséphine</Who>. <Who id="david">David</Who>{" "}
                first sketched the Emperor crowning himself, then chose to paint the moment he crowns Joséphine.
              </>
            }
            ja={
              <>
                ナポレオンが教皇の手から冠をうばい取った、という話がよく語られます。実際には、式の進め方は前もって決められていました。ピウス7世が冠を祝福し、ナポレオンが自分の頭に冠をのせ、それから<Who id="josephine">ジョゼフィーヌ</Who>に冠をさずけたのです。<Who id="david">ダヴィッド</Who>は最初、皇帝が自分に冠をかぶせる場面を下絵にしましたが、のちにジョゼフィーヌに冠をさずける瞬間を描くことにしました。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
