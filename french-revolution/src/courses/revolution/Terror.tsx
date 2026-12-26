import { MotionConfig } from "motion/react";
import { T } from "../../i18n";
import { Callout } from "../../components/ui";
import { Cast } from "../../components/Cast";
import { RealPhotos } from "../../components/RealPhotos";
import { Who } from "../../components/Who";
import { ParisDay } from "./paris-day/ParisDay";
import { Besieged } from "./terror/Besieged";
import { Sentences } from "./terror/Sentences";
import { THERMIDOR, THERMIDOR_LANDMARKS } from "./terror/thermidor";
import "./Terror.css";

export default function TerrorLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en={
            <>
              After 2 June 1793 the Mountain led the Convention. For the next fourteen months the Republic fought rebels at
              home and the armies of most of Europe, and it built an emergency government that filled the prisons with suspects
              and sent thousands of people to the guillotine. People at the time, and historians since, have called these
              months the <strong>Terror</strong>. This lesson asks where it struck, whom it struck, and why it ended.
            </>
          }
          ja={
            <>
              1793年6月2日のあと、国民公会を率いたのは山岳派でした。それから14か月のあいだ、共和国は国内の反乱者、そしてヨーロッパのほとんどの国の軍と戦いました。また、非常時の政府をつくり、その政府が牢獄を容疑者でいっぱいにして、何千人もの人をギロチンに送りました。当時の人々も、その後の歴史家も、この時期を
              <strong>恐怖政治</strong>
              とよんできました。このレッスンでは、恐怖政治がどこで、だれに向けられ、なぜ終わったのかを考えます。
            </>
          }
        />
      </p>

      <Cast ids={["robespierre", "saint-just", "couthon", "carnot", "marat", "corday", "hebert", "danton", "desmoulins", "fouche", "tallien", "barras"]} />

      <h2>
        <T en="Summer 1793: a republic under siege" ja="1793年の夏、包囲された共和国" />
      </h2>
      <p>
        <T
          en={
            <>
              The purge of the Girondins turned local quarrels into open revolt. Lyon had already thrown out its Jacobins on 29 May. After 2
              June, in Lyon, Marseille, Bordeaux, Caen, and then Toulon, local leaders refused to obey a Convention that they said Paris held hostage. The Mountain called them <strong>federalists</strong>, meaning people
              who wanted to break France into separate states, though most of them said they only wanted to free the
              Convention. Meanwhile, in the west, the Vendée rebels beat one republican army after another. Foreign armies took
              fortresses on the northern border, and in August the rebels of Toulon handed the port and much of the French
              navy's Mediterranean fleet to the British.
            </>
          }
          ja={
            <>
              ジロンド派の追放をきっかけに、各地の争いは公然の反乱になりました。リヨンでは5月29日に、すでにジャコバン派がたおされていました。6月2日のあと、リヨン、マルセイユ、ボルドー、カーン、そしてトゥーロンで、地元の指導者たちが、国民公会はパリに人質にとられているとして、その命令にしたがうことを拒みました。山岳派は彼らを
              <strong>フェデラリスト（連邦主義者）</strong>
              とよびました。フランスをばらばらの国に分けようとする者、という意味です。けれども当の本人たちの多くは、国民公会を解放したいだけだと言っていました。いっぽう西部では、ヴァンデの反乱軍が共和国の軍を次々に破りました。外国軍は北部国境の要塞を落とし、8月にはトゥーロンの反乱者が、港と、地中海のフランス艦隊の多くをイギリスにわたしました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              On 13 July <Who id="corday">Charlotte Corday</Who>, a 24-year-old from Normandy who admired the Girondins, talked her way into{" "}
              <Who id="marat">Marat</Who>'s rooms and stabbed him in his bath. At her trial she said she had killed one man to save a hundred
              thousand. She was guillotined four days later, and Marat became a martyr of the Revolution.
            </>
          }
          ja={
            <>
              7月13日、<Who id="corday">シャルロット・コルデー</Who>が言葉たくみに<Who id="marat">マラ</Who>の部屋に入りこみ、浴槽にいたマラを刺しました。コルデーはノルマンディー出身の24歳で、ジロンド派をしたっていました。裁判では、10万人を救うために1人を殺したと述べています。コルデーは4日後にギロチンで処刑され、マラは革命の殉教者になりました。
            </>
          }
        />
      </p>

      <Besieged />
      <RealPhotos ids={["death-of-marat"]} />

      <h2>
        <T en="Emergency government" ja="非常時の政府" />
      </h2>
      <p>
        <T
          en={
            <>
              <Who id="robespierre">Robespierre</Who> joined the Committee of Public Safety on 27 July. By September it had twelve members, among them{" "}
              <Who id="saint-just">Saint-Just</Who>, <Who id="couthon">Couthon</Who>, and <Who id="carnot">Carnot</Who>, who organized the armies. The Committee acted as the government, and
              the Convention renewed its powers every month. On 23 August the Convention decreed the{" "}
              <strong>levée en masse</strong>: "From this moment until our enemies have been driven from the territory of
              the Republic, all the French are in permanent requisition for the service of the armies." The first to go were
              unmarried men from 18 to 25. Married men were to forge weapons, and women were to sew tents and clothes.
            </>
          }
          ja={
            <>
              7月27日、<Who id="robespierre">ロベスピエール</Who>が公安委員会に加わりました。9月までに委員は12人になり、そのなかには<Who id="saint-just">サン＝ジュスト</Who>や<Who id="couthon">クートン</Who>、そして軍を組織した<Who id="carnot">カルノー</Who>もいました。公安委員会が事実上の政府になり、国民公会は毎月その権限を更新しました。8月23日、国民公会は<strong>国民総動員令</strong>
              を出しました。「今このときから、敵が共和国の領土から追いはらわれるときまで、すべてのフランス人は、軍の役に立つよう常に徴発の対象となる」。まず18歳から25歳の未婚の男性が出征し、結婚した男性は武器をつくり、女性はテントや衣服をぬうことになりました。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              On 5 September crowds of sans-culottes filled the hall, demanding bread and
              punishment for traitors. <Who id="barere">Barère</Who>, speaking for the Committee of Public Safety, answered: "Let us make terror
              the order of the day." No law ever made that phrase official, but laws followed it. The{" "}
              <strong>Law of Suspects</strong> of 17 September allowed the arrest of anyone whose conduct, connections,
              words, or writings marked them as enemies of liberty. The <strong>General Maximum</strong> of 29 September
              capped the prices of food and other essentials, and wages too. On 10 October the Convention declared the
              government "revolutionary until the peace," and set aside the <strong>Constitution of 1793</strong>. The
              Convention had passed that constitution in June, and voters had approved it in the summer. It gave the vote
              to every man over 21, but it never came into force.
            </>
          }
          ja={
            <>
              9月5日、サン・キュロットの群衆が議場をうめ、パンと裏切り者の処罰を求めました。公安委員会を代表して<Who id="barere">バレール</Who>はこう答えました。「恐怖を議事日程にのせよう」。この言葉を正式に定めた法律はありませんでしたが、そのあとを追うように法律が続きました。9月17日の
              <strong>反革命容疑者法</strong>
              は、ふるまい、つきあい、言葉、書いたものから自由の敵とみなされる人をだれでも逮捕できるようにしました。9月29日の
              <strong>一般最高価格令</strong>
              は、食料などの必需品の価格だけでなく、賃金にも上限を設けました。10月10日、国民公会は政府を「平和が来るまで革命的」と宣言し、<strong>1793年憲法</strong>
              の実施を棚上げにしました。この憲法は、国民公会が6月に可決し、その夏に有権者が承認したものです。21歳以上のすべての男性に投票権をあたえる憲法でしたが、一度も実施されませんでした。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              In Paris, the Revolutionary Tribunal sent <Who id="marie-antoinette">Marie Antoinette</Who> to the guillotine on 16 October, then the leading
              Girondin deputies on 31 October, <Who id="madame-roland">Madame Roland</Who> on 8 November, and <Who id="bailly">Bailly</Who> on 12 November. Bailly was the mayor
              who had declared martial law before the shooting on the Champ de Mars in 1791, and he was executed on that
              same field. In the provinces, deputies on mission crushed the revolts. At Lyon, under <Who id="collot-dherbois">Collot d'Herbois</Who> and <Who id="fouche">Fouché</Who>, special
              courts passed nearly 1,900 death sentences, and on 4 and 5 December prisoners were shot in groups with
              cannon. At Nantes, over the winter, the deputy <Who id="carrier">Carrier</Who> had between 1,800 and
              4,800 prisoners drowned in the Loire. The rebels' main army was destroyed at Savenay in December, yet from January 1794 columns of
              soldiers marched through the Vendée burning villages. Historians
              estimate that these "infernal columns" killed between 20,000 and 50,000 people, many of them not fighters.
            </>
          }
          ja={
            <>
              パリでは、革命裁判所が10月16日に<Who id="marie-antoinette">マリー・アントワネット</Who>を、10月31日にジロンド派のおもな議員たちを、11月8日に<Who id="madame-roland">ロラン夫人</Who>を、11月12日に<Who id="bailly">バイイ</Who>をギロチンに送りました。バイイは、1791年にシャン・ド・マルスで発砲が起きる前に戒厳令を出した元パリ市長で、その同じ広場で処刑されました。地方では、派遣議員が反乱をおさえつけました。リヨンでは、<Who id="collot-dherbois">コロー・デルボワ</Who>と<Who id="fouche">フーシェ</Who>のもとで特別な法廷が1900人近くに死刑を言いわたし、12月4日と5日には囚人がまとめて大砲で撃たれました。ナントでは、議員の<Who id="carrier">カリエ</Who>が冬のあいだに囚人をロワール川に沈めさせ、その数は1800人から4800人とされます。反乱軍の主力は12月にサヴネで壊滅していましたが、1794年1月からは、兵士の部隊が村を焼きながらヴァンデを進みました。歴史家の推定では、この「地獄部隊」に殺された人は2万人から5万人で、その多くは戦闘員ではありませんでした。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              The same months brought a campaign against the Church. <Who id="hebert">Hébert</Who> and his allies in the Paris Commune, the city
              government, led it with some deputies on mission, because they saw the Church as an enemy of the Revolution.
              In November 1793 a Festival of Reason was held in
              Notre-Dame, and across France many churches were closed. On 4 February 1794 the Convention also abolished
              slavery in all French colonies. By then the enslaved people of Saint-Domingue, France's richest Caribbean colony
              and today's Haiti, had risen in 1791 and won their
              freedom there.
            </>
          }
          ja={
            <>
              同じ時期には、教会を標的にした運動も起きました。中心になったのは、パリの市政府であるパリ・コミューンの<Who id="hebert">エベール</Who>とその仲間、そして一部の派遣議員です。彼らは教会を革命の敵とみなしていました。1793年11月にはノートルダム大聖堂で「理性の祭典」が開かれ、フランスじゅうで多くの教会が閉じられました。また1794年2月4日には、国民公会がすべてのフランス植民地で奴隷制を廃止しました。サン＝ドマングは、フランスでいちばん豊かなカリブ海の植民地で、今のハイチにあたります。そこでは奴隷にされていた人々が1791年に立ちあがり、このときまでに自分たちの手で自由を勝ちとっていました。
            </>
          }
        />
      </p>

      <Sentences />

      <Callout kind="fact">
        <p>
          <T
            en={
              <>
                What does Greer's count of 16,594 include? In 1935 the historian Donald Greer counted the people whom courts
                sentenced to death and executed between March 1793 and August 1794. His count leaves out people killed
                without any trial, such as most of the drowned at Nantes and the victims of the infernal columns, and people
                who died in crowded prisons. Greer guessed that with them the toll reached 35,000 to 40,000. Historians such
                as Jean-Clément Martin treat that larger figure with caution, because the evidence for it is thin. The war
                in the Vendée was deadlier still. The demographer Jacques Hussenet estimates that about 170,000 people from
                the rebel region died in it.
              </>
            }
            ja={
              <>
                グリアの1万6594人という数は、何を数えたものでしょう？1935年、歴史家ドナルド・グリアは、1793年3月から1794年8月までに法廷で死刑を言いわたされ、処刑された人を数えました。この数には、ナントで沈められた人の多くや地獄部隊に殺された人のように、裁判なしで殺された人は入っていません。混みあった牢獄で死んだ人も入っていません。グリアは、こうした人々も合わせると死者は3万5000人から4万人になるだろうと推定しました。ただ、ジャン＝クレマン・マルタンなどの歴史家は、この大きな数には根拠がとぼしいとして、慎重にあつかっています。ヴァンデの戦争はさらに多くの命をうばいました。人口学者ジャック・ユスネは、反乱地域の人々のうち約17万人がこの戦争で亡くなったと推定しています。
              </>
            }
          />
        </p>
      </Callout>
      <RealPhotos ids={["guillotine"]} />

      <h2>
        <T en="Virtue, terror, and 9 Thermidor" ja="徳と恐怖、そしてテルミドール9日" />
      </h2>
      <p>
        <T
          en={
            <>
              In the spring of 1794 the Committee of Public Safety struck at its critics on both sides. On one side, Hébert and his
              allies demanded more terror and an end to Christian worship. In early March they called for a new uprising,
              and on 24 March they went to the guillotine. On the other side, <Who id="danton">Danton</Who> and <Who id="desmoulins">Desmoulins</Who> called for mercy and an end to
              the Terror, and they followed on 5 April. Two months earlier Robespierre had explained his thinking to the
              Convention: "If the mainspring of popular government in peacetime is virtue, the mainspring of popular
              government in revolution is at once virtue and terror: virtue, without which terror is fatal; terror, without
              which virtue is powerless."
            </>
          }
          ja={
            <>
              1794年の春、公安委員会は、自分たちを両側から批判する人々をたおしにかかりました。一方の側では、エベールとその仲間が、恐怖政治をさらに強め、キリスト教の礼拝をやめさせるよう求めていました。彼らは3月初めに新しい蜂起をよびかけ、3月24日にギロチンにかけられました。もう一方の側では、<Who id="danton">ダントン</Who>と<Who id="desmoulins">デムーラン</Who>が寛大な処置と恐怖政治の終わりを求めていましたが、彼らも4月5日にギロチンにかけられました。その2か月前、ロベスピエールは国民公会で自分の考えをこう説明していました。「平時における人民の政府の原動力が徳であるとすれば、革命における人民の政府の原動力は、徳と恐怖の両方である。徳がなければ恐怖は災いとなり、恐怖がなければ徳は無力である」。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              On 8 June Robespierre led the Festival of the Supreme Being, a civic religion of a God and an immortal soul,
              staged by the painter <Who id="david">David</Who>. Two days later, on 10 June, the Convention passed the{" "}
              <strong>law of 22 Prairial</strong>, named for its date in the Republican calendar. It took away the accused's
              right to a defense lawyer, let the Tribunal convict on moral proof alone, and left it two verdicts, acquittal
              or death. Since the spring nearly all political trials had been moved to Paris, so the new law applied
              mostly there. On 26 June General <Who id="jourdan">Jourdan</Who> beat the Austrians at Fleurus, in Belgium, while
              observers in a balloon watched their lines. The danger of invasion had passed, yet in Paris the executions sped up.
            </>
          }
          ja={
            <>
              6月8日、ロベスピエールは、画家<Who id="david">ダヴィッド</Who>が演出した「最高存在の祭典」を率いました。神と魂の不滅を信じる、市民のための宗教の祭典です。その2日後の6月10日、国民公会は、共和暦の日付から名づけられた
              <strong>プレリアル22日法</strong>
              を可決しました。この法律は、被告から弁護人をつける権利をうばい、道徳的な確信だけで有罪にできるようにし、判決は無罪か死刑かの2つだけにしました。その春から政治裁判のほとんどはパリに集められていたので、この法律はおもにパリで適用されました。6月26日、<Who id="jourdan">ジュルダン</Who>将軍がベルギーのフルーリュスでオーストリア軍を破りました。この戦いでは、気球から敵の陣地が見張られていました。侵攻の危険は去りましたが、パリでは処刑がかえって速まりました。
            </>
          }
        />
      </p>
      <RealPhotos ids={["supreme-being"]} />
      <p>
        <T
          en={
            <>
              On 26 July, 8 Thermidor, Robespierre told the Convention that there were traitors in the government, but he
              would not name them. Deputies who feared they were on his list spent
              the night looking for allies on the Plain. Among them were <Who id="tallien">Tallien</Who>, Fouché, and <Who id="barras">Barras</Who>, whom the Committee had called back from bloody
              missions in the provinces. The stage below follows the next day hour by hour.
            </>
          }
          ja={
            <>
              7月26日、つまりテルミドール8日、ロベスピエールは国民公会で、政府のなかに裏切り者がいると訴えましたが、その名前はあげませんでした。自分もその名簿に入っているのではと恐れた議員たちは、その夜、平原派に味方を探してまわりました。そのなかには、地方での血なまぐさい任務から公安委員会に呼びもどされていた<Who id="tallien">タリアン</Who>、フーシェ、<Who id="barras">バラス</Who>もいました。次の日のできごとは、下の場面で1時間ごとに追っていきます。
            </>
          }
        />
      </p>

      <ParisDay
        title={{ en: "Paris, 9 Thermidor Year II", ja: "共和暦2年テルミドール9日のパリ" }}
        hint={{
          en: "Step through the day and night. When did the Commune have the most armed men, and why did it lose them without a battle?",
          ja: "昼から夜へ、場面を1つずつ進めてください。コミューンに武装した人がいちばん多く集まっていたのはいつでしょう？なぜ戦わずにその人々を失ったのでしょう？",
        }}
        label={{ en: "Map of Paris on 27 and 28 July 1794", ja: "1794年7月27日と28日のパリの地図" }}
        hours={THERMIDOR}
        landmarks={THERMIDOR_LANDMARKS}
        legend={{
          attack: { en: "Robespierre and the Commune", ja: "ロベスピエールとコミューン" },
          defend: { en: "The Convention's forces", ja: "国民公会の軍" },
          neutral: { en: "Prisoners under guard", ja: "見張られた囚人" },
        }}
        credit={{ en: "Times are approximate, and witnesses disagree", ja: "時刻はおおよそで、証言は食いちがっています" }}
      />
      <RealPhotos ids={["thermidor-arrest", "robespierre-signature"]} />
      <p>
        <T
          en={
            <>
              Within days the Convention repealed the law of 22 Prairial and began to empty the prisons. The men who brought
              Robespierre down had helped run the Terror, yet many of them now blamed it on him alone.
            </>
          }
          ja={
            <>
              数日のうちに、国民公会はプレリアル22日法を廃止し、牢獄から人々を出しはじめました。ロベスピエールをたおした人々も、恐怖政治を動かす側にいました。それなのにその多くは、今度はすべてを彼1人のせいにしました。
            </>
          }
        />
      </p>

      <h2>
        <T en="Why did it happen?" ja="なぜ起きたのか" />
      </h2>
      <p>
        <T
          en={
            <>
              Historians have argued about the Terror for two centuries. In the 20th century Albert Mathiez, Georges
              Lefebvre, and Albert Soboul explained it by <strong>circumstances</strong>. In their view, war, invasion, civil war, and
              hunger forced a besieged republic to defend itself by any means. Greer's map supports them, because most
              sentences fell where the fighting was.
            </>
          }
          ja={
            <>
              恐怖政治については、200年にわたって歴史家が議論してきました。20世紀には、アルベール・マティエ、ジョルジュ・ルフェーヴル、アルベール・ソブールが、恐怖政治を
              <strong>状況</strong>
              から説明しました。戦争、侵攻、内戦、飢えに追いつめられた共和国が、どんな手段を使ってでも自分を守ろうとした、というのです。グリアの地図はこの説を支えています。死刑判決の大部分は、戦いのあった場所で出されたからです。
            </>
          }
        />
      </p>
      <p>
        <T
          en={
            <>
              From 1978 François Furet, and later Keith Michael Baker and Patrice Gueniffey, answered that the Revolution's{" "}
              <strong>ideas</strong> did much of the work. In their view, a politics that claimed to speak for one indivisible people came
              to treat its opponents as traitors. They point out that the killing in Paris grew fastest in June and July
              1794, the months called the Great Terror, after the armies had begun to win. More recent historians mix the two. Timothy Tackett traces how fear
              of plots grew among the revolutionaries themselves. Sophie Wahnich argues that the Convention made terror a
              matter of law to keep crowds from taking revenge on their own, as in September 1792. Jean-Clément Martin
              argues that the picture of one system called the Terror, run by Robespierre, was partly made after his fall,
              by men who wanted to escape the blame.
            </>
          }
          ja={
            <>
              1978年からは、フランソワ・フュレ、のちにキース・マイケル・ベイカーやパトリス・ゲニフェーが、革命の
              <strong>考え方</strong>
              が大きな役割を果たしたと答えました。1つの分けられない人民を代表すると主張する政治は、反対する人を裏切り者とみなすようになった、というのです。彼らは、パリでの殺害がいちばん速く増えたのは、軍が勝ちはじめたあとの1794年6月と7月、「大恐怖政治」とよばれる時期だったと指摘します。さらに最近の歴史家は、2つの見方を組み合わせています。ティモシー・タケットは、陰謀への恐れが革命家たち自身のあいだでどのように強まったかをたどりました。ソフィー・ヴァニックによれば、国民公会が恐怖を法律の問題にしたのは、1792年9月のように群衆が自分たちで復讐するのをふせぐためでした。ジャン＝クレマン・マルタンは、ロベスピエールが動かす「恐怖政治」という1つの仕組みがあったという見方そのものが、一部は彼の失脚のあとにつくられたと論じています。つくったのは、責任をのがれたい人々でした。
            </>
          }
        />
      </p>

      <Callout kind="idea">
        <p>
          <T
            en={
              <>
                Test each explanation against the evidence in this lesson. Circumstances explain why the West and the
                Southeast saw most of the death sentences, but they struggle with the Great Terror in Paris after Fleurus.
                Ideas explain the hunt for hidden enemies, but they struggle with regions like the Centre. Its 13
                departments together saw 124 death sentences, though the same laws and speeches reached them. The next
                lesson follows the men who brought Robespierre down, and the Republic they built after the Terror.
              </>
            }
            ja={
              <>
                それぞれの説明を、このレッスンの証拠でためしてみましょう。状況による説明なら、西部と南東部で死刑判決が多かった理由がわかります。けれども、フルーリュスのあとのパリの「大恐怖政治」は説明しにくくなります。考え方による説明なら、隠れた敵さがしはわかりますが、中部のような地域にはあてはまりにくいのです。中部にも同じ法律と演説がとどいたのに、13の県を合わせても死刑判決は124件でした。次のレッスンでは、ロベスピエールをたおした人々と、彼らが恐怖政治のあとにつくった共和国を見ていきます。
              </>
            }
          />
        </p>
      </Callout>
    </MotionConfig>
  );
}
