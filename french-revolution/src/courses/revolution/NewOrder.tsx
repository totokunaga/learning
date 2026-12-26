import { MotionConfig } from "motion/react";
import { T } from "../../i18n";
import { Callout } from "../../components/ui";
import { RealPhotos } from "../../components/RealPhotos";
import { Cast } from "../../components/Cast";
import { Who } from "../../components/Who";
import { Remap } from "./newOrder/RemapStage";
import { VarennesStage } from "./newOrder/VarennesStage";
import { CitizensStage } from "./newOrder/CitizensStage";
import "./NewOrder.css";

export default function NewOrderLesson() {
  return (
    <MotionConfig reducedMotion="user">
      <p>
        <T
          en="In Paris the National Assembly went back to writing the constitution it had sworn to give France. On the night of 4 August 1789 it had swept away privilege, so everything built on privilege needed replacing. Between 1789 and 1791 it rebuilt France from the ground up: its map, its Church, its money, and the rules for who could vote. The king had to sign all of it. In June 1791 he showed what he thought of it by running away."
          ja="パリに移った国民議会は、誓いどおり憲法づくりを続けました。1789年8月4日の夜に特権を取りはらっていたので、特権の上に成り立っていたものは、すべて別のものに置きかえる必要がありました。1789年から1791年にかけて、国民議会はフランスを土台から作り直しました。地図も、教会も、お金も、だれが投票できるかの決まりもです。国王はそのすべてに署名しなければなりませんでした。そして1791年6月、逃げだすことで、それをどう思っていたかを示したのです。"
        />
      </p>

      <Cast ids={["louis-xvi", "marie-antoinette", "mirabeau", "talleyrand", "lafayette", "bailly"]} />

      <h2>
        <T en="A map drawn from scratch" ja="白紙から描いた地図" />
      </h2>
      <p>
        <T
          en={<>Before 1789, France was a patchwork of provinces, each with its own courts, taxes, and customs. On 29 September 1789 the deputy <Who id="thouret">Jacques-Guillaume Thouret</Who> presented the constitution committee's plan: cut the kingdom into 80 squares of 18 leagues a side, with Paris as an 81st. Deputies from every region objected, and the lines were bent to fit rivers, hills, and old borders. The Assembly fixed the number at 83 on 15 January 1790 and the borders on 26 February.</>}
          ja={<>1789年より前のフランスは、裁判所も税も慣習もそれぞれちがう州の寄せ集めでした。1789年9月29日、議員<Who id="thouret">ジャック＝ギヨーム・トゥーレ</Who>が憲法委員会の案を出しました。王国を1辺18リューの正方形80個に区切り、パリを81番目にするという案です。各地の議員が反対し、線は川や丘、古い境に合わせて曲げられました。議会は1790年1月15日に数を83と決め、2月26日に境を定めました。</>}
        />
      </p>
      <p>
        <T
          en="Each new unit was called a department. Each was split into districts and cantons, and every one ran under the same rules, with the same elected posts. Most took their names from rivers, mountains, or the sea, not from the old provinces. Below them, some 40,000 parishes became communes, each with an elected mayor."
          ja="この新しい単位を県といいます。県は郡と小郡に分けられ、どの県も同じ決まりにしたがい、選挙で選ばれる同じ役職の人々が治めました。名前の多くは古い州ではなく、川や山、海からとられました。その下では、約4万の教区がコミューンになり、それぞれが選挙で市町村長を選びました。"
        />
      </p>

      <Remap />
      <RealPhotos ids={["departments-1790"]} />

      <h2>
        <T en="Church land and paper money" ja="教会の土地と紙のお金" />
      </h2>
      <p>
        <T
          en={<>The debt that had brought the crisis was still there. On 2 November 1789, following a proposal made in October by <Who id="talleyrand">Talleyrand</Who>, the bishop of Autun, the Assembly put the Church's land at the disposal of the nation. Talleyrand argued that the Church did not own its land as other owners did, because the land had been given to pay for its work. So the nation could take it, he said, if the nation itself paid for worship and the clergy. To raise money on the land before it was sold, the Assembly issued 400 million livres' worth of assignats from December 1789. These were notes that could be used to buy that land. In April 1790 they became paper money that everyone had to accept, and another 800 million followed in September 1790. As more notes were printed, an assignat bought less, and by September 1791 it bought about a fifth less than its face value.</>}
          ja={<>危機の原因になった借金は、まだ残っていました。1789年11月2日、オータンの司教<Who id="talleyrand">タレーラン</Who>が10月に出した提案を受けて、議会は教会の土地を国民の手にゆだねると決めました。タレーランの考えでは、教会はほかの持ち主と同じように土地をもっているのではありません。土地は、教会の仕事の費用をまかなうためにあたえられたものです。だから、国が礼拝と聖職者の費用を引きうけるなら、土地を引きとってよい、というのです。土地が売れる前からその土地をもとにお金を集めるため、議会は1789年12月から4億リーヴル分のアシニャを発行しました。アシニャは、その土地を買うときに代金として使える証券です。1790年4月には、だれもが受けとらなければならない紙幣になり、1790年9月にはさらに8億リーヴル分が刷られました。刷られる量がふえるにつれて、アシニャで買えるものは減り、1791年9月には、額面より5分の1ほど少ないものしか買えなくなっていました。</>}
        />
      </p>
      <p>
        <T
          en="Once the Church had lost its land, the state paid its clergy, and the Assembly reorganized it to match. The Civil Constitution of the Clergy, voted on 12 July 1790, gave each department one bishop, had voters elect bishops and parish priests, and left the Pope no say in choosing them. On 27 November 1790 the Assembly ordered every priest in a public post to swear an oath to the constitution, so each priest had to choose between the Assembly and the Pope. In March 1791 the Pope condemned the Civil Constitution, and many Catholics began to see the Revolution as an enemy of their faith."
          ja="土地を失った教会は国から給料を受けとるようになり、議会はそれに合わせて教会を作りかえました。1790年7月12日に決まった聖職者民事基本法は、各県に司教を1人ずつ置き、司教や教区の司祭を選挙で選ぶことにして、その人選にローマ教皇がかかわる道をなくしました。1790年11月27日、議会は公職にあるすべての聖職者に、憲法への忠誠を誓うよう命じました。司祭はひとりひとり、議会と教皇のどちらにつくかを選ばなければならなくなったのです。1791年3月、教皇は聖職者民事基本法を非難し、多くのカトリック教徒が革命を信仰の敵と見るようになりました。"
        />
      </p>
      <Callout kind="fact">
        <T
          en="By Timothy Tackett's count (1986), about 52% of parish priests swore the oath. Earlier counts range from 57.6% (Sagnac, 1906) to 47 or 48% once later retractions are taken off (Viguerie). The split ran by region: 87% swore in the Ain, 21% in Finistère. Only 7 of the 135 bishops swore. Tackett also found that the regions that refused stayed among the most churchgoing parts of France long afterward."
          ja="ティモシー・タケットの集計では、教区の司祭の約52%が宣誓しました（1986年）。それより前の集計では、57.6%（サニャック、1906年）から、あとで宣誓を取り消した人を除いた47〜48%（ヴィゲリー）まで幅があります。宣誓するかどうかは地方によって分かれ、アン県では87%が宣誓したのに、フィニステール県では21%でした。135人の司教のうち、宣誓したのは7人だけです。タケットはまた、宣誓を拒んだ地方が、その後も長く、フランスでもっとも教会に通う人の多い地域の1つでありつづけたことも示しました。"
        />
      </Callout>
      <RealPhotos ids={["assignat-1791"]} />

      <h2>
        <T en="The king runs" ja="逃げた国王" />
      </h2>
      <p>
        <T
          en={<>On 14 July 1790, a year after the Bastille, Paris held the Festival of the Federation on the Champ de Mars. National Guards sent from every department swore loyalty to the Nation, the Law, and the King. Counts of these guards run from 14,000 to more than 50,000. In the rain, Talleyrand said Mass, and <Who id="louis-xvi">Louis XVI</Who> swore to uphold the constitution the Assembly was still writing.</>}
          ja={<>バスティーユから1年後の1790年7月14日、パリのシャン・ド・マルスで全国連盟祭が開かれました。各県から送られた国民衛兵が、国民と法と国王への忠誠を誓いました。来た衛兵の数は、1万4000人から5万人以上まで、数え方によってちがいます。雨のなか、タレーランがミサをあげ、<Who id="louis-xvi">ルイ16世</Who>は、議会がまだ書いている途中の憲法を守ると誓いました。</>}
        />
      </p>
      <RealPhotos ids={["federation-thevenin"]} />
      <p>
        <T
          en={<><Who id="mirabeau">Mirabeau</Who> had secretly advised the court since 1790, for pay. He died on 2 April 1791 and became the first man buried in the Panthéon, a new church in Paris that the Assembly had just turned into a tomb for great men. With him the court lost its chief secret adviser in the Assembly. Louis XVI was a devout Catholic and would not take his Easter communion from a priest who had sworn the oath. On 18 April 1791 a crowd and his own National Guards stopped the family from leaving the Tuileries to spend Easter at Saint-Cloud, outside Paris. The king was not free to leave his own capital. On the night of 20 June 1791 the royal family fled east toward Montmédy, near the border, where General <Who id="bouille">Bouillé</Who> waited with loyal troops. Louis left behind a declaration that condemned much of what the Assembly had done.</>}
          ja={<><Who id="mirabeau">ミラボー</Who>は1790年から、ひそかに報酬を受けて宮廷に助言していました。1791年4月2日に亡くなると、パンテオンに葬られた最初の人になりました。パンテオンは、議会が偉人の墓所に変えたばかりのパリの新しい教会です。ミラボーの死で、宮廷は議会のなかのいちばんの秘密の相談役を失いました。ルイ16世は信心深いカトリック教徒で、宣誓した司祭から復活祭の聖体を受けるのを拒みました。1791年4月18日、復活祭をパリ郊外のサン＝クルーで過ごそうとした一家は、群衆と国王自身の国民衛兵にテュイルリー宮殿から出るのを止められました。国王は、自分の都からさえ自由に出られなかったのです。1791年6月20日の夜、国王一家は東へ逃げ、国境近くのモンメディをめざしました。そこでは<Who id="bouille">ブイエ</Who>将軍が忠実な軍とともに待っていました。ルイは、議会のしてきたことの多くを非難する宣言を残していきました。</>}
        />
      </p>

      <VarennesStage />
      <RealPhotos ids={["varennes-lesueur"]} />

      <p>
        <T
          en={<>The family came back to Paris on 25 June through crowds that kept their hats on in silence, refusing the king the usual salute. The Assembly suspended the king's powers but said he had been kidnapped, because its constitution needed a king. Some writers and political clubs in Paris, societies where citizens met to debate, now openly called for a <strong>republic</strong>, a state with no king, run by representatives the people elect. On 17 July 1791 about 6,000 people signed a petition on the Champ de Mars asking the Assembly not to restore him. That morning a crowd had killed two men found hiding under the altar of the nation, the platform at the center of the field. <Who id="bailly">Bailly</Who> used that killing to declare martial law, which let the Guard break up a crowd by force, and the National Guard under <Who id="lafayette">Lafayette</Who> fired on the crowd. Accounts of the dead run from about a dozen to about 50, and <Who id="marat">Marat</Who> claimed up to 400.</>}
          ja={<>一家は6月25日にパリへ戻りました。沿道の群衆は、国王に対するふつうの礼である脱帽をせず、黙ったままでした。議会は国王の権限を一時停止しましたが、自分たちの憲法には国王が必要だったので、国王は誘拐されたのだと言いました。パリでは、文筆家や、市民が集まって政治を論じる政治クラブの一部がおおっぴらに<strong>共和政</strong>を求めるようになりました。共和政とは、国王を置かず、国民が選んだ代表が国を治めるしくみです。1791年7月17日、シャン・ド・マルスで約6000人が、国王を元の地位に戻さないよう議会に求める請願に署名しました。その朝、広場の中央にある「祖国の祭壇」という壇の下に隠れていた2人の男が、群衆に殺されていました。<Who id="bailly">バイイ</Who>はこの殺害を理由に戒厳令を出し、国民衛兵が力ずくで群衆を解散させられるようにしました。そして<Who id="lafayette">ラファイエット</Who>のひきいる国民衛兵が発砲しました。死者の数は記録によって十数人から約50人まで幅があり、<Who id="marat">マラ</Who>は400人にのぼったと主張しました。</>}
        />
      </p>
      <Callout kind="idea">
        <T
          en="The same field, a year apart. In July 1790 the Champ de Mars held a festival of the whole nation around its king. In July 1791 the National Guard fired on Parisians there. Between the two came Varennes, which showed that the king the constitution was built around did not accept it."
          ja="同じ広場で、1年をへだてて起きた出来事をくらべてみましょう。1790年7月、シャン・ド・マルスでは国王を中心に国民全体の祭りが開かれました。1791年7月、同じ場所で国民衛兵がパリの人々に発砲しました。そのあいだに起きたのがヴァレンヌ事件です。この事件で、憲法の土台であるはずの国王が、その憲法を受け入れていないことが明らかになりました。"
        />
      </Callout>

      <h2>
        <T en="Who counts as a citizen?" ja="だれが市民なのか" />
      </h2>
      <p>
        <T
          en="The constitution was finished on 3 September 1791. Louis XVI accepted it on 13 September and swore to it the next day. France became a constitutional monarchy. An elected Legislative Assembly of 745 deputies would make the laws, and the king could delay a law but not block it for good."
          ja="憲法は1791年9月3日に完成しました。ルイ16世は9月13日に憲法を受け入れ、翌日には誓いを立てました。こうしてフランスは立憲君主政になりました。選挙で選ばれる745人の立法議会が法律をつくり、国王は法律の成立を遅らせることはできても、永久に止めることはできませんでした。"
        />
      </p>
      <p>
        <T
          en="The Declaration of 1789 said that men are born free and equal in rights. The vote, though, went only to active citizens: men aged 25 or older who paid enough direct tax and were not servants. There were 4,298,360 of them, about 15% of the population. Poorer men were passive citizens, with rights but no vote, and no woman could vote at all."
          ja="1789年の人権宣言は、人は生まれながらに自由で、権利において平等だとしていました。しかし投票できたのは能動市民だけでした。25歳以上で、十分な直接税を納め、使用人ではない男性です。その数は4,298,360人で、人口の約15%でした。貧しい男性は受動市民とされ、権利はあっても投票はできず、女性はだれも投票できませんでした。"
        />
      </p>

      <CitizensStage />

      <p>
        <T
          en="The Legislative Assembly first met on 1 October 1791. None of its deputies had sat in the first Assembly, because in May 1791 the old deputies had voted that none of them could stand again. These new men now had to make the constitution work with a king who had tried to escape it."
          ja="立法議会は1791年10月1日に初めて開かれました。議員のなかに、最初の議会にいた人はひとりもいませんでした。1791年5月に、最初の議会の議員たちが、自分たちはだれも次の議会に立候補できないと決めていたからです。この新しい議員たちが、逃げようとした国王とともに、憲法を動かしていかなければならなくなったのです。"
        />
      </p>
    </MotionConfig>
  );
}
