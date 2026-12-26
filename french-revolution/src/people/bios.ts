import type { Bi } from "../i18n";
import type { PersonId } from "./people";

/** An overview of each life in two to four sentences: who they were before 1789, what they did in the Revolution, and how their life ended. */
export const BIOS: Readonly<Record<PersonId, Bi>> = {
  "louis-xvi": {
    en: "Louis XVI became king in 1774 at nineteen and inherited a government deep in debt. To fix its finances he called the Estates-General in 1789, then lost power step by step. His failed flight to Varennes in June 1791 destroyed much of the trust left in him. After the monarchy fell, the Convention found him guilty of treason, and he was guillotined on 21 January 1793.",
    ja: "ルイ16世は1774年に19歳で即位し、多額の借金をかかえた政府を受けつぎました。財政を立て直すために1789年に全国三部会を招集しましたが、その後しだいに権力を失っていきました。1791年6月のヴァレンヌ逃亡事件で、残っていた信頼の多くも失いました。王政が倒れたのち、国民公会は彼を反逆罪で有罪とし、1793年1月21日にギロチンで処刑しました。",
  },
  "marie-antoinette": {
    en: "Marie Antoinette, the youngest daughter of the Austrian empress Maria Theresa, married the future Louis XVI in 1770, at fourteen. She was falsely accused in the Diamond Necklace affair of 1785, but the scandal still damaged her name. There is no evidence that she ever said \"Let them eat cake\". The Revolutionary Tribunal convicted her of treason, and she was guillotined on 16 October 1793.",
    ja: "マリー・アントワネットはオーストリアの女帝マリア・テレジアの末娘で、1770年に14歳で、のちのルイ16世と結婚しました。1785年の首飾り事件では無実の罪を着せられましたが、それでも評判は大きく傷つきました。「パンがなければお菓子を食べればいい」と言ったという証拠はありません。革命裁判所は彼女を反逆罪で有罪とし、1793年10月16日にギロチンで処刑しました。",
  },
  "louis-xvii": {
    en: "Louis-Charles became heir to the throne in June 1789, when his older brother died. After his father's execution, royalists called him Louis XVII, but he never reigned. Held in the Temple prison and taken from his mother in July 1793, he died there on 8 June 1795, aged ten, probably of tuberculosis. DNA tests on his preserved heart in 2000 showed that the boy who died was Marie Antoinette's son.",
    ja: "ルイ＝シャルルは1789年6月に兄が亡くなったため、王位継承者となりました。父が処刑されると、王党派は彼をルイ17世と呼びましたが、実際に王位についたことはありません。タンプル塔に閉じこめられ、1793年7月には母からも引き離されて、1795年6月8日、10歳のとき、おそらく結核のために塔の中で亡くなりました。2000年に、保存されていた心臓のDNAを調べたところ、亡くなった少年がマリー・アントワネットの子であることが確かめられました。",
  },
  "turgot": {
    en: "Turgot, an economist, spent thirteen years as the king's chief official in the Limoges region. As controller-general he freed the grain trade in 1774, and in 1776 he abolished the guilds and the corvée, the unpaid road work owed by peasants. But nobles, courtiers, and the Parlement of Paris turned against him, and the king dismissed him in May 1776. He died in 1781, eight years before the Revolution.",
    ja: "経済学者のテュルゴーは、国王の地方長官として13年間リモージュ地方を治めました。財務総監になると1774年に穀物取引を自由にし、1776年には同業組合（ギルド）と、農民に課された道路工事の無償労働である賦役（コルヴェ）を廃止しました。しかし貴族や宮廷、パリ高等法院を敵にまわし、1776年5月に国王に解任されました。革命の8年前、1781年に亡くなりました。",
  },
  "necker": {
    en: "Necker was a Protestant banker from Geneva. As finance minister he paid for France's part in the American war mostly with loans, and in 1781 he made the royal budget public for the first time. His dismissal on 11 July 1789 helped set off the storming of the Bastille, and after the fortress fell the king called him back. He resigned in 1790 and retired to Coppet, near Geneva.",
    ja: "ネッケルはジュネーヴ出身のプロテスタントの銀行家です。財務長官としては、フランスがアメリカ独立戦争に加わる費用を主に借金でまかない、1781年には王国の財政を初めて公表しました。1789年7月11日に国王に解任されたことがバスティーユ襲撃のきっかけの一つとなり、襲撃のあと国王は彼を呼びもどしました。1790年に辞任し、ジュネーヴ近くのコペに引退しました。",
  },
  "calonne": {
    en: "Calonne, a royal administrator, became controller-general in 1783 and spent freely to keep lenders' trust in the crown. In August 1786 he warned the king of looming bankruptcy and proposed a tax on all land, with no exemptions for the privileged. When the Assembly of Notables refused it in 1787, the king dismissed him. He went into exile in London and returned to France in 1802, a month before he died.",
    ja: "カロンヌは国王に仕える行政官で、1783年に財務総監になると、貸し手が王室を信用しつづけるよう惜しまずお金を使いました。1786年8月には破産が迫っていることを国王に伝え、すべての土地に税をかけ、特権身分も例外にしないことを提案しました。1787年に名士会がこれを拒むと、国王は彼を解任しました。ロンドンに亡命し、1802年にフランスへもどりましたが、その1か月後に亡くなりました。",
  },
  "brienne": {
    en: "Loménie de Brienne, archbishop of Toulouse, led the opposition to Calonne at the Assembly of Notables in 1787 and then replaced him. But the Parlement of Paris blocked his own tax plans, and in August 1788 he promised to call the Estates-General and resigned, leaving the treasury empty. He swore the oath to the Civil Constitution of the Clergy, but was arrested in 1794 and died that night, by stroke or poison.",
    ja: "トゥールーズ大司教のロメニー・ド・ブリエンヌは、1787年の名士会でカロンヌの改革案への反対を率い、そのあと彼に代わって政府を任されました。しかしパリ高等法院が彼自身の増税案も阻み、1788年8月、全国三部会の招集を約束して辞任しました。あとにはからっぽの国庫が残されました。聖職者民事基本法への宣誓はしましたが、1794年に逮捕され、その夜のうちに脳卒中か毒で亡くなりました。",
  },
  "sieyes": {
    en: "Sieyès was a priest from Fréjus who served the bishop of Chartres. His pamphlet of January 1789 argued that the Third Estate was the whole nation, and in June he persuaded its deputies to call themselves the National Assembly. Asked later what he had done during the Terror, he said \"I lived\". In 1799 he helped plan the coup of 18 Brumaire, but Bonaparte soon pushed him aside.",
    ja: "シエイエスはフレジュス出身の聖職者で、シャルトル司教に仕えていました。1789年1月のパンフレットで第三身分こそが国民全体だと論じ、6月には第三身分の議員たちを説いて国民議会と名乗らせました。のちに恐怖政治のあいだ何をしていたかと聞かれ、「生きのびていました」と答えています。1799年にはブリュメール18日のクーデタの計画に加わりましたが、まもなくボナパルトにわきへ追いやられました。",
  },
  "mirabeau": {
    en: "Mirabeau was a count known for debts and scandals, whose father had him jailed several times. Rejected by the nobles of Provence, he won a Third Estate seat for Aix instead. On 23 June 1789 he told the king's envoy that only bayonets would drive the deputies out, a reply later retold in shorter forms. Buried as a hero in 1791, he was disgraced when papers found in 1792 showed the king had paid him.",
    ja: "ミラボーは借金と醜聞で知られた伯爵で、実の父親の手で何度も投獄されました。プロヴァンスの貴族たちに締め出されると、かわりにエクスで第三身分の議員に選ばれました。1789年6月23日には国王の使者に、議員たちは銃剣の力によってしか退かないと答え、この言葉はのちにもっと短い形で語りつがれました。1791年に英雄として葬られましたが、1792年に見つかった書類で国王からお金を受け取っていたことがわかり、名誉を失いました。",
  },
  "lafayette": {
    en: "Lafayette, a rich young noble, sailed to America at nineteen and became a general in its war of independence. In July 1789 he presented a draft declaration of rights, written with Thomas Jefferson's advice, and took command of the Paris National Guard. In July 1791 his guardsmen fired on petitioners at the Champ de Mars. He fled abroad in August 1792 and spent five years in Austrian and Prussian prisons.",
    ja: "裕福な若い貴族だったラファイエットは、19歳でアメリカへ渡り、独立戦争で将軍になりました。1789年7月には、トマス・ジェファソンの助言を受けて書いた権利宣言の草案を議会に出し、パリ国民衛兵の司令官にもなりました。1791年7月、彼の率いる国民衛兵はシャン・ド・マルスで請願に集まった人々に発砲しました。1792年8月に国外へ逃れ、オーストリアとプロイセンの牢獄で5年を過ごしました。",
  },
  "bailly": {
    en: "Bailly was an astronomer who had calculated the orbit of Halley's comet. As the first president of the National Assembly, he was the first to swear the Tennis Court Oath, and on 15 July 1789 he became mayor of Paris. He declared martial law before the Champ de Mars massacre of 1791, which made Parisians hate him. He was guillotined on that same field in November 1793.",
    ja: "バイイはハレー彗星の軌道を計算した天文学者です。国民議会の最初の議長として球戯場の誓いでまっさきに宣誓し、1789年7月15日にはパリ市長になりました。1791年のシャン・ド・マルスの虐殺の前に戒厳令を出したため、パリの人々にひどく憎まれました。1793年11月、まさにその広場でギロチンにかけられました。",
  },
  "olympe-de-gouges": {
    en: "Born Marie Gouze in Montauban, she was widowed at eighteen, moved to Paris, and wrote plays, one of them against slavery. Her Declaration of the Rights of Woman argued that a woman who may mount the scaffold may also mount the speaker's platform. A Girondin sympathizer, she was arrested in July 1793 over a poster calling for a public vote on the form of government, and guillotined that November.",
    ja: "本名をマリー・グーズといい、モントーバンに生まれました。18歳で夫を亡くしたのちパリに移って劇を書き、その一つでは奴隷制を批判しました。『女性および女性市民の権利宣言』では、女性に断頭台にのぼる権利があるなら、演壇にのぼる権利もあるはずだと訴えました。ジロンド派に共感していた彼女は、政府のかたちを国民投票で決めようと呼びかけるポスターがもとで1793年7月に逮捕され、同年11月にギロチンで処刑されました。",
  },
  "robespierre": {
    en: "Robespierre was a lawyer from Arras who sat in the Estates-General in 1789. He spoke against the death penalty and the war of 1792, called for the vote for all men, and became a leading Jacobin. On the Committee of Public Safety he defended the Terror, saying that without terror virtue is powerless. The Convention turned on him on 9 Thermidor, and he was guillotined the next day, 28 July 1794.",
    ja: "ロベスピエールはアラスの弁護士で、1789年に全国三部会の議員になりました。死刑と1792年の開戦に反対し、すべての男性に選挙権を与えるよう訴えて、ジャコバン派の中心人物となりました。公安委員会では「恐怖なき徳は無力である」と述べて恐怖政治を擁護しました。共和暦2年テルミドール9日に国民公会が彼に背を向けると、翌日の1794年7月28日にギロチンで処刑されました。",
  },
  "danton": {
    en: "Danton was a Paris lawyer and powerful speaker who rose through the Cordeliers Club. Made minister of justice when the king fell in August 1792, he rallied Paris against the invaders with a call for \"audacity, more audacity, always audacity\". His part in the September Massacres is disputed, but he did nothing to stop them. After calling for an end to the Terror, he was guillotined on 5 April 1794.",
    ja: "ダントンはパリの弁護士で、力強い弁舌でコルドリエ・クラブから頭角をあらわしました。1792年8月に王政が倒れると法務大臣となり、「大胆に、さらに大胆に、つねに大胆に」と呼びかけて、攻めこんでくる敵にパリを立ち向かわせました。九月虐殺に彼がどう関わったかは議論が分かれますが、止めようとしなかったことは確かです。恐怖政治の終わりを求めたのち、1794年4月5日にギロチンで処刑されました。",
  },
  "marat": {
    en: "Marat practised medicine in London and Paris and did experiments that the Academy of Sciences refused to endorse. From September 1789 his paper The Friend of the People called for the heads of the Revolution's enemies, and he often had to hide. In the Convention he helped bring down the Girondins. Charlotte Corday stabbed him in his bath on 13 July 1793, and he was honored as a martyr.",
    ja: "マラはロンドンとパリで医師として働き、実験も行いましたが、科学アカデミーはその成果を認めませんでした。1789年9月から新聞『人民の友』で革命の敵の首を求め、たびたび身を隠さなければなりませんでした。国民公会ではジロンド派の追放に手を貸しました。1793年7月13日、入浴中にシャルロット・コルデーに刺殺され、死後は殉教者としてたたえられました。",
  },
  "corday": {
    en: "Corday came from a minor noble family in Normandy and was educated at a convent in Caen. There she met Girondin deputies who had fled Paris in June 1793, and she came to blame Marat for the violence. After stabbing him in his bath, she told her judges she had killed one man to save a hundred thousand. She was guillotined on 17 July 1793, four days after the killing.",
    ja: "コルデーはノルマンディーの小貴族の家に生まれ、カーンの修道院で教育を受けました。カーンでは、1793年6月にパリを逃れてきたジロンド派の議員たちと出会い、暴力の元凶はマラだと考えるようになりました。入浴中のマラを刺したあと、裁判では10万人を救うために1人を殺したと述べました。事件の4日後、1793年7月17日にギロチンで処刑されました。",
  },
  "saint-just": {
    en: "Saint-Just was 25 when he was elected to the Convention in 1792. In his first speech, at the king's trial, he declared that no one can reign innocently. On the Committee of Public Safety he attacked the Girondins, the Hébertists, and Danton's circle, and he oversaw the army that won at Fleurus in June 1794. He was guillotined beside Robespierre on 28 July 1794, aged 26.",
    ja: "サン＝ジュストは1792年、25歳で国民公会の議員に選ばれました。国王裁判での最初の演説で、罪なくして王たりうる者はいないと言い放ちました。公安委員会ではジロンド派、エベール派、ダントン派を攻撃し、1794年6月にはフルーリュスで勝利した軍を監督しました。1794年7月28日、26歳で、ロベスピエールとならんでギロチンにかけられました。",
  },
  "desmoulins": {
    en: "Desmoulins was a lawyer with a stammer who had gone to school with Robespierre. After Necker's dismissal he jumped onto a table at the Palais-Royal and urged the crowd to take up arms. In late 1793 his paper The Old Cordelier turned against the Terror and called for mercy. He was guillotined with Danton on 5 April 1794, and his wife Lucile eight days later.",
    ja: "デムーランは吃音のある弁護士で、ロベスピエールとは学校の同窓でした。ネッケルが解任されると、パレ・ロワイヤルでテーブルに飛び乗り、群衆に武器を取るよう呼びかけました。1793年の終わりには新聞『ヴュー・コルドリエ』で恐怖政治に反対し、寛容を求めました。1794年4月5日にダントンとともにギロチンで処刑され、妻のリュシルも8日後に処刑されました。",
  },
  "hebert": {
    en: "Hébert, a goldsmith's son from Alençon, lived in poverty in Paris through the 1780s. In 1790 he founded Le Père Duchesne, which spoke for the sans-culottes in coarse street language. As a deputy prosecutor of the Paris Commune he helped bring down the Girondins and pushed a campaign against the Church. After his followers called for a new uprising in March 1794, he was arrested and guillotined on 24 March.",
    ja: "エベールはアランソンの金細工師の息子で、1780年代のパリで貧しい暮らしを送りました。1790年に新聞『デュシェーヌ親父』を創刊し、荒っぽい下町言葉でサン・キュロットの声を代弁しました。パリ・コミューンの検事補佐としてジロンド派の追放に加わり、キリスト教を排除する運動をおし進めました。1794年3月に支持者たちが新たな蜂起を呼びかけると逮捕され、同月24日にギロチンで処刑されました。",
  },
  "brissot": {
    en: "Brissot, a caterer's son from Chartres, lived by his pen and spent two months in the Bastille in 1784, wrongly suspected of writing a pamphlet against the queen. In 1788 he founded the Society of the Friends of the Blacks, which campaigned against slavery. In the Legislative Assembly he argued that war would secure the Revolution. Ordered arrested with the other Girondin leaders in June 1793, he was guillotined on 31 October.",
    ja: "ブリソはシャルトルの仕出し屋の息子で、文筆で暮らしを立てていました。1784年には王妃を中傷するパンフレットを書いたと誤って疑われ、2か月間バスティーユに入れられました。1788年には奴隷制に反対する「黒人友の会」を創設し、立法議会では、戦争こそが革命を守ると主張しました。1793年6月にほかのジロンド派指導者とともに逮捕を命じられ、10月31日にギロチンで処刑されました。",
  },
  "madame-roland": {
    en: "Manon Phlipon, a Paris engraver's daughter, married the official Jean-Marie Roland in 1780. When he became minister of the interior in 1792, she wrote many of his letters and speeches, and Girondins met at her salon. Arrested in June 1793, she wrote her memoirs in prison. Her last words at the guillotine survive in two versions, and the better known is \"O Liberty, what crimes are committed in your name!\"",
    ja: "ロラン夫人（本名マノン・フリポン）はパリの彫版師の娘で、1780年に役人のジャン＝マリー・ロランと結婚しました。夫が1792年に内務大臣になると手紙や演説の多くを代わりに書き、自宅のサロンにはジロンド派が集まりました。1793年6月に逮捕され、獄中で回想録を書きました。断頭台での最期の言葉は二通り伝わっており、よく知られているのは「自由よ、汝の名のもとにいかに多くの罪が犯されたことか」です。",
  },
  "condorcet": {
    en: "Condorcet, a mathematician who studied the probability of votes, was permanent secretary of the Academy of Sciences. In 1790 he argued for women's full rights of citizenship. He wrote most of the Girondins' draft constitution, and the Convention ordered his arrest when he attacked the rival draft in 1793. Caught in March 1794 after months in hiding, he died in his cell two days later, by poison or murder.",
    ja: "コンドルセは多数決の確率を研究した数学者で、科学アカデミーの終身書記でした。1790年には、女性にも男性と同じ市民の権利を認めるべきだと論じました。ジロンド派の憲法草案の大部分を書き、1793年に対立する草案を批判すると、国民公会から逮捕を命じられました。数か月隠れたのち1794年3月に捕まり、2日後に独房で亡くなりましたが、毒によるのか殺されたのかははっきりしません。",
  },
  "couthon": {
    en: "Couthon was a lawyer from Auvergne whose legs were paralyzed, so he used a hand-cranked wheelchair. He joined the Committee of Public Safety in May 1793, and rebel Lyon surrendered to him that October. In June 1794 he drafted the law of 22 Prairial, which took away defendants' right to a lawyer and led to a sharp rise in executions. He was guillotined beside Robespierre on 28 July 1794.",
    ja: "クートンはオーヴェルニュ出身の弁護士で、両脚がまひしていたため、手でこぐ車いすで移動していました。1793年5月に公安委員会に入り、同年10月には反乱を起こしたリヨンを降伏させました。1794年6月に起草したプレリアル22日法は被告から弁護人をつける権利を奪い、処刑の数を急増させました。1794年7月28日、ロベスピエールとならんでギロチンで処刑されました。",
  },
  "carnot": {
    en: "Carnot was an army engineer and mathematician before he was elected a deputy. On the Committee of Public Safety from August 1793 he organized the mass conscription that more than doubled the army, and he was called the Organizer of Victory. He helped bring down Robespierre and became one of the first five Directors in 1795. Banished after 1815 for having voted for the king's death, he died in Magdeburg in 1823.",
    ja: "カルノーは、議員に選ばれる前は工兵将校であり、数学者でもありました。1793年8月から公安委員会委員として国民総動員令による徴兵を組織し、軍の規模を2倍以上にして「勝利の組織者」と呼ばれました。ロベスピエールの打倒に加わり、1795年には最初の5人の総裁の一人になりました。1815年以降、国王の死刑に賛成した者として追放され、1823年にマクデブルクで亡くなりました。",
  },
  "tallien": {
    en: "Tallien, the son of a noble household's steward, worked as a clerk and journalist before 1792. Sent by the Convention to Bordeaux in 1793, he ran the Terror there, then eased it after he met Thérésa Cabarrus. With her in prison awaiting trial, he denounced Robespierre on 9 Thermidor, 27 July 1794, waving a dagger in the Convention. He later went with Bonaparte to Egypt and died poor in 1820.",
    ja: "タリアンは貴族の家の執事の息子で、1792年より前は書記やジャーナリストとして働いていました。1793年に国民公会からボルドーへ派遣されて恐怖政治を行いましたが、テレザ・カバリュスと出会うと処刑を減らしました。彼女が投獄されて裁判を待つなか、共和暦2年テルミドール9日（1794年7月27日）に国民公会で短剣を振りかざしてロベスピエールを告発しました。のちにボナパルトのエジプト遠征に同行し、1820年に貧しいまま亡くなりました。",
  },
  "barras": {
    en: "Barras, a noble from Provence, had fought as an army officer in India. As a deputy he voted for the king's death, and on the night of 9 Thermidor, 27 July 1794, he led the Convention's troops against Robespierre's supporters. In October 1795 he called on the young Bonaparte to crush a royalist rising, then sat on the Directory until Talleyrand talked him into resigning at the coup of 18 Brumaire.",
    ja: "プロヴァンスの貴族バラスは、陸軍将校としてインドで戦った経験がありました。議員として国王の死刑に賛成し、共和暦2年テルミドール9日（1794年7月27日）の夜には国民公会側の部隊を率いてロベスピエール派に対抗しました。1795年10月には若いボナパルトを起用して王党派の蜂起を鎮圧させ、その後は総裁をつとめましたが、ブリュメール18日のクーデタでタレーランに説得されて辞任しました。",
  },
  "babeuf": {
    en: "Before 1789 Babeuf kept the land records that lords used to claim dues from peasants. He named himself Gracchus after two Roman brothers killed for pushing social reform, and his paper The Tribune of the People called for an end to private property. In 1796 a police agent inside his circle exposed his plot against the Directory. He was tried and guillotined on 27 May 1797.",
    ja: "1789年より前のバブーフは、領主が農民から地代を取り立てるのに使う土地台帳を管理していました。社会改革を進めようとして殺された古代ローマのグラックス兄弟にちなんでグラキュスと名乗り、新聞『人民の護民官』で私有財産の廃止を訴えました。1796年、仲間に入りこんでいた警察の協力者が、総裁政府を倒そうとする彼の計画を暴きました。裁判にかけられ、1797年5月27日にギロチンで処刑されました。",
  },
  "talleyrand": {
    en: "Talleyrand's limp led his noble parents to pass him over as heir and send him into the Church. As bishop of Autun he proposed in 1789 that the nation take over Church property, and he said Mass at the Festival of the Federation in 1790. After exile in Britain and the United States he became foreign minister in 1797, helped Bonaparte seize power, and later represented France at the Congress of Vienna.",
    ja: "タレーランは足が不自由だったため、貴族の両親に跡継ぎからはずされ、聖職の道へ進まされました。オータン司教として1789年に教会財産を国のものにすることを提案し、1790年の全国連盟祭ではミサをとり行いました。イギリスとアメリカでの亡命生活のあと1797年に外務大臣となり、ボナパルトの権力掌握を助け、のちにはウィーン会議でフランスを代表しました。",
  },
  "fouche": {
    en: "Fouché taught in the colleges of the Oratorians, a Catholic teaching order. As a deputy he voted for the king's death, and in late 1793 he crushed rebel Lyon with mass shootings. He helped plot Robespierre's fall and in 1799 became minister of police, a post he held for most of Bonaparte's rule. The restored monarchy banished him in 1816, and he died in Trieste in 1820.",
    ja: "フーシェはカトリックの教育修道会であるオラトリオ会の学校で教えていました。議員として国王の死刑に賛成し、1793年の終わりには反乱を起こしたリヨンを大量の銃殺で鎮圧しました。ロベスピエール打倒の陰謀に加わり、1799年に警察大臣となって、ボナパルトの時代の大半をその職で過ごしました。1816年に復古王政によって追放され、1820年にトリエステで亡くなりました。",
  },
  "napoleon": {
    en: "Bonaparte was born on Corsica in 1769, a year after Genoa ceded the island to France, and trained as an artillery officer. He retook Toulon in 1793, crushed royalist rebels in Paris in 1795, and beat the Austrians in Italy in 1796 and 1797. He seized power in the coup of 18 Brumaire in 1799. Defeated at Waterloo in 1815, he died in exile on Saint Helena in 1821.",
    ja: "ボナパルトは、ジェノヴァがコルシカ島をフランスにゆずった翌年の1769年にこの島で生まれ、砲兵将校としての教育を受けました。1793年にトゥーロンを奪い返し、1795年にパリの王党派の蜂起を鎮圧し、1796年から1797年にかけてイタリアでオーストリア軍を破りました。1799年のブリュメール18日のクーデタで権力をにぎりました。1815年にワーテルローで敗れ、1821年に流刑先のセントヘレナ島で亡くなりました。",
  },
  "lucien-bonaparte": {
    en: "Lucien, Napoleon's younger brother, was a fiery Jacobin speaker in Ajaccio as a teenager. As president of the Council of Five Hundred at Saint-Cloud on 19 Brumaire, he stalled a vote to outlaw his brother and brought in soldiers, claiming that deputies wanted to stab Bonaparte. His second marriage enraged Napoleon, and he spent much of his later life in Rome, where Pius VII made him Prince of Canino.",
    ja: "ナポレオンの弟リュシアンは、10代のころアジャクシオのジャコバン・クラブで熱弁をふるいました。ブリュメール19日、サン＝クルーの五百人会で議長をつとめていた彼は、兄を法の保護の外に置く採決を引きのばし、議員たちが兄を刺そうとしていると言って兵士を呼び入れました。2度目の結婚でナポレオンの怒りを買い、晩年の多くをローマで過ごして、教皇ピウス7世からカニーノ公に叙せられました。",
  },
  "josephine": {
    en: "Rose Tascher de La Pagerie grew up on her family's sugar plantation on Martinique, worked by enslaved people. Her first husband, Alexandre de Beauharnais, was guillotined in 1794 while she was held in the Carmes prison. Bonaparte married her in 1796 and was the first to call her Joséphine. He crowned her empress in 1804 but ended the marriage in 1810 because she had given him no heir.",
    ja: "ローズ・タシェ・ド・ラ・パジュリはマルティニーク島にある一家の砂糖農園で育ち、農園では奴隷が働かされていました。最初の夫アレクサンドル・ド・ボアルネは1794年にギロチンで処刑され、そのとき彼女もカルム監獄に入れられていました。1796年にボナパルトと結婚すると、彼から初めてジョゼフィーヌと呼ばれました。1804年にはナポレオンから皇后の冠をさずけられましたが、跡継ぎが生まれなかったため、1810年に結婚を解消されました。",
  },
  "cambaceres": {
    en: "Cambacérès, a lawyer from Montpellier, voted the king guilty at his trial but asked that the sentence wait for a later assembly to approve it. Between 1793 and 1796 he wrote three drafts of a civil code, and as Second Consul from December 1799 he helped turn them into the Civil Code of 1804. Exiled in 1816, he was allowed back in 1818.",
    ja: "モンペリエ出身の法律家カンバセレスは、国王裁判で有罪に票を投じましたが、刑の執行はのちの議会の承認を待つべきだと求めました。1793年から1796年にかけて民法典の草案を3度書き、1799年12月に第二統領になると、それらの草案をもとに1804年の民法典をまとめる手助けをしました。1816年に国外へ追放されましたが、1818年に帰国を許されました。",
  },
  "pius-vii": {
    en: "Barnaba Chiaramonti was a Benedictine monk who became bishop of Imola and a cardinal in 1785. He was elected pope in Venice in March 1800, after Pius VI had died a prisoner of the French. His Concordat with Bonaparte restored freedom of Catholic worship in France, and he attended Napoleon's coronation in 1804. After France seized the Papal States in 1809 he excommunicated Napoleon, who held him prisoner until 1814.",
    ja: "バルナバ・キアラモンティはベネディクト会の修道士で、1785年にイーモラ司教と枢機卿になりました。前教皇ピウス6世がフランスにとらわれたまま亡くなったあと、1800年3月にヴェネツィアで教皇に選ばれました。ボナパルトと結んだ政教協約（コンコルダ）でフランスにカトリックの礼拝の自由を取りもどし、1804年のナポレオンの戴冠式にも立ち会いました。1809年にフランスが教皇領を併合するとナポレオンを破門し、1814年まで囚われの身となりました。",
  },
  "toussaint-louverture": {
    en: "Toussaint was born enslaved on the Bréda plantation in northern Saint-Domingue around 1743, was free by 1776, and later rented a coffee farm worked by enslaved people. He joined the uprising of 1791 and became its greatest general, allied first with Spain and from 1794 with the French Republic, which had abolished slavery. His constitution of 1801 made him governor for life. Arrested by Bonaparte's officers in 1802, he died in a French fortress prison in 1803.",
    ja: "トゥサンは1743年ごろ、サン＝ドマング北部のブレダ農園で奴隷として生まれ、1776年までには自由の身になり、その後は奴隷が働くコーヒー農園を借りて営みました。1791年の蜂起に加わってその最大の将軍となり、はじめはスペインと、1794年からは奴隷制を廃止したフランス共和国と手を組みました。1801年に定めた憲法で、自らを終身総督としました。1802年にボナパルトの軍の将校に逮捕され、1803年にフランスの要塞の牢獄で亡くなりました。",
  },
  "dessalines": {
    en: "Dessalines was born enslaved in northern Saint-Domingue and rose to foreman in the cane fields before joining the uprising of 1791. He became Toussaint Louverture's chief lieutenant, and in November 1803 his Armée indigène beat the French at Vertières. He declared Haiti independent on 1 January 1804, then ordered the killing of most remaining white French residents. Named emperor by his generals, he was assassinated by his own officials in 1806.",
    ja: "デサリーヌはサン＝ドマング北部で奴隷として生まれ、サトウキビ畑の現場監督になったのち、1791年の蜂起に加わりました。トゥサン・ルーヴェルチュールの右腕となり、1803年11月には自ら率いる先住民軍（アルメ・アンディジェーヌ）がヴェルティエールでフランス軍を破りました。1804年1月1日にハイチの独立を宣言すると、島に残っていたフランス系白人の大半を殺すよう命じました。将軍たちから皇帝に推されましたが、1806年に配下の役人たちに暗殺されました。",
  },
  "sonthonax": {
    en: "Sonthonax, a Paris lawyer close to Brissot, was sent to Saint-Domingue in 1792 to enforce equal rights for free men of color. In June 1793, when a new governor's troops attacked Cap-Français, he promised freedom to Black men who would fight for the Republic. On 29 August he freed everyone enslaved in the North Province, for motives historians still debate. Toussaint Louverture sent him back to France in 1797.",
    ja: "ブリソに近いパリの弁護士ソントナは、1792年、自由有色人の男性に平等な権利を認める法を実施させるため、サン＝ドマングへ送られました。1793年6月、新しい総督の部隊がカップ・フランセを攻撃すると、共和国のために戦う黒人男性に自由を約束しました。8月29日には北部州のすべての奴隷を解放しましたが、その動機については今も歴史家の意見が分かれています。1797年、トゥサン・ルーヴェルチュールは彼をフランスへ送り返しました。",
  },
  "belley": {
    en: "By his own account Belley was born on Gorée, off West Africa, in 1746 or 1747, and sold into slavery as a child. In Saint-Domingue he bought his freedom and worked as a wigmaker. Elected for the colony in 1793, he took his seat in February 1794, the day before the Convention abolished slavery. Arrested after returning with Bonaparte's army in 1802, he died a prisoner in France in 1805.",
    ja: "本人の申告によれば、ベレーは1746年か1747年に西アフリカ沖のゴレ島で生まれ、幼いころに奴隷として売られました。サン＝ドマングで自由を買い取り、かつら職人として働きました。1793年に植民地の代表に選ばれ、1794年2月、国民公会が奴隷制を廃止する前日に議席につきました。1802年にボナパルトの軍とともに島へもどったあと逮捕され、1805年にフランスで囚われたまま亡くなりました。",
  },
  "gregoire": {
    en: "Grégoire was a village priest whose prize-winning essay of 1788 blamed the condition of Jews on how Christians had treated them. As a deputy he pressed for equal rights for Jews, free people of color, and the enslaved, and he was the first priest to swear the oath to the Civil Constitution of the Clergy. France moved his remains to the Panthéon in 1989.",
    ja: "グレゴワール神父は村の司祭でした。1788年に賞をとった論文では、ユダヤ人の境遇はキリスト教徒による扱いから生まれたものだと論じました。議員としては、ユダヤ人、自由有色人、奴隷にも平等な権利を認めるよう求め、聖職者民事基本法への宣誓を最初に行った司祭となりました。1989年、彼の遺骸はパンテオンに移されました。",
  },
  "brunswick": {
    en: "The duke, a nephew of Frederick the Great, was a Prussian field marshal famed as a master of eighteenth-century warfare. His manifesto of July 1792 threatened Paris with ruin if the royal family were harmed, though émigrés wrote much of it, possibly against his advice. It helped provoke the attack on the Tuileries. His army turned back after Valmy, and in 1806 he was fatally wounded fighting the French at Auerstedt.",
    ja: "ブラウンシュヴァイク公はフリードリヒ大王の甥で、18世紀の戦い方の名手とされたプロイセンの元帥です。1792年7月の宣言は、王家に危害が加えられればパリを破壊すると脅すものでしたが、その多くは亡命貴族が書き、彼の意に反していた可能性もあります。この宣言はテュイルリー宮殿への襲撃をあおる一因となりました。彼の軍はヴァルミーのあと撤退し、1806年にはアウエルシュテットでフランス軍と戦って致命傷を負いました。",
  },
  "dumouriez": {
    en: "Dumouriez was a career officer who had worked in Louis XV's secret diplomatic service. As foreign minister in 1792 he pushed for war on Austria, and that autumn his armies stopped the Prussians at Valmy and beat the Austrians at Jemappes. Beaten at Neerwinden in March 1793, he tried to march on Paris to restore the monarchy, failed, and went over to the Austrians. He died in exile in England thirty years later.",
    ja: "デュムリエは職業軍人で、ルイ15世の秘密外交機関で働いたこともありました。1792年に外務大臣としてオーストリアとの開戦を推し進め、その秋には彼の軍がヴァルミーでプロイセン軍を食い止め、ジュマップでオーストリア軍を破りました。1793年3月にネールウィンデンで敗れると、王政を復活させるためパリへ進軍しようとして失敗し、オーストリア側に寝返りました。30年後、亡命先のイギリスで亡くなりました。",
  },
  "kellermann": {
    en: "Kellermann, from a noble family in Alsace, had served in the royal army since 1750. At Valmy on 20 September 1792 his troops held a ridge under Prussian cannon fire, and when he raised his hat and cried \"Long live the nation!\", the whole army took up the shout. He spent thirteen months in prison during the Terror. Napoleon later made him a marshal and Duke of Valmy.",
    ja: "アルザスの貴族の家に生まれたケレルマンは、1750年から国王の軍に仕えていました。1792年9月20日のヴァルミーの戦いでは、彼の部隊がプロイセン軍の砲撃に耐えて丘を守り、彼が帽子を掲げて「国民万歳」と叫ぶと、全軍がその叫びをくり返しました。恐怖政治のあいだ、13か月を獄中で過ごしました。のちにナポレオンは彼を元帥とし、ヴァルミー公の称号を与えました。",
  },
  "philippe-egalite": {
    en: "The Duke of Orléans was one of the richest men in France, and the shops and cafés he built at his Palais-Royal became a center of Paris life. In June 1789 he led 47 liberal nobles into the National Assembly. In 1792 he renamed himself Philippe Égalité, meaning equality, and in the Convention he voted for the king's death. Arrested after his son deserted with Dumouriez, he was guillotined in November 1793.",
    ja: "オルレアン公はフランス有数の大富豪で、彼がパレ・ロワイヤルに建てた商店やカフェはパリの人々の集まる場所になりました。1789年6月には47人の自由主義的な貴族を率いて国民議会に合流しました。1792年に「平等」を意味するフィリップ・エガリテと名を改め、国民公会では国王の死刑に賛成しました。息子がデュムリエとともに敵側へ逃れたあと逮捕され、1793年11月にギロチンで処刑されました。",
  },
  "montesquieu": {
    en: "Montesquieu, a noble from near Bordeaux, inherited the office of deputy president of the Parlement of Bordeaux from his uncle in 1716. His Persian Letters of 1721 mocked French society through the eyes of two imagined Persian travelers. In The Spirit of the Laws (1748) he argued that liberty is safe only when separate powers check one another. He died in Paris in 1755, and Article 16 of the Declaration of the Rights of Man of 1789 states that a society without a separation of powers has no constitution.",
    ja: "モンテスキューはボルドー近くの貴族で、1716年におじからボルドー高等法院の副院長の職を受けつぎました。1721年の『ペルシア人の手紙』では、架空の2人のペルシア人旅行者の目を通してフランス社会を風刺しました。『法の精神』（1748年）では、分けられた権力がたがいにおさえあうときにだけ自由は守られると論じました。1755年にパリで亡くなりましたが、1789年の人権宣言の第16条は、権力の分立が定められていない社会には憲法がないと述べています。",
  },
  "voltaire": {
    en: "Voltaire was the pen name of François-Marie Arouet, who in 1717 was locked in the Bastille for verses that attacked the regent. From 1762 he campaigned for the family of Jean Calas, a Protestant merchant executed in Toulouse, until judges reversed the verdict in 1765. He died in Paris in 1778, and on 11 July 1791 the National Assembly had his remains moved to the Panthéon.",
    ja: "ヴォルテールはフランソワ＝マリー・アルエの筆名で、1717年には摂政を攻撃する詩を書いたとしてバスティーユに入れられました。1762年からは、トゥールーズで処刑されたプロテスタントの商人ジャン・カラスの家族のために運動を続け、1765年、ついに裁判官たちが有罪判決をくつがえしました。1778年にパリで亡くなり、1791年7月11日、国民議会は彼の遺骸をパンテオンに移しました。",
  },
  "diderot": {
    en: "Diderot, a master cutler's son from Langres, spent three months in the prison of Vincennes in 1749 for an essay that leaned toward atheism. He was chief editor of the Encyclopédie from 1745 to 1772, and after the government banned it in 1759 he published its later volumes in secret. Catherine the Great of Russia became his patron when he ran short of money, and he died in 1784 in a Paris house she provided.",
    ja: "ディドロはラングルの刃物職人の親方の息子で、1749年には無神論に近い論文を書いたためにヴァンセンヌの牢獄に3か月入れられました。1745年から1772年まで『百科全書』の編集長をつとめ、1759年に政府が発行を禁じたあとも、残りの巻をひそかに出しました。お金に困ったときにはロシアの女帝エカチェリーナ2世が後援者となり、ディドロは1784年、彼女が用意したパリの家で亡くなりました。",
  },
  "dalembert": {
    en: "As a newborn, d'Alembert was left on the steps of the Paris church of Saint-Jean-le-Rond, which gave him his first name, and his mother, the salon hostess Madame de Tencin, never acknowledged him. He made his name as a mathematician with a treatise on dynamics in 1743, and in 1751 he wrote the Preliminary Discourse that opened the Encyclopédie. He gave up his share of the editing in 1758 but kept writing its articles on mathematics and science. He became permanent secretary of the Académie française and died in Paris in 1783.",
    ja: "ダランベールは生まれてすぐパリのサン＝ジャン＝ル＝ロン教会の階段に置き去りにされ、名前もこの教会からとられましたが、母親でサロンの女主人だったタンサン夫人は、彼をわが子と認めませんでした。1743年に力学の論文で数学者として名をあげ、1751年には『百科全書』の巻頭をかざる「序論」を書きました。1758年に編集の担当からは退きましたが、数学と科学の項目は書きつづけました。アカデミー・フランセーズの終身書記となり、1783年にパリで亡くなりました。",
  },
  "rousseau": {
    en: "Rousseau, a watchmaker's son from Geneva, left the city in 1728. After he published The Social Contract and Émile in 1762, the authorities in Paris and Geneva banned his books and ordered his arrest. He died at Ermenonville in 1778, and on 11 October 1794 his remains were moved to the Panthéon, near Voltaire's.",
    ja: "ルソーはジュネーヴの時計職人の息子で、1728年にこの町を出ました。1762年に『社会契約論』と『エミール』を出すと、パリとジュネーヴの当局は彼の本を禁じ、逮捕を命じました。1778年にエルムノンヴィルで亡くなり、1794年10月11日、遺骸はパンテオンに移され、ヴォルテールの近くに納められました。",
  },
  "louis-xiv": {
    en: "Louis XIV became king in 1643, aged four, and from 1661 he ruled without a chief minister. On 6 May 1682 he moved the court to Versailles, where he kept the great nobles close to him. In 1685 he revoked the Edict of Nantes and banned Protestant worship in France. He died at Versailles in 1715, after 72 years on the throne.",
    ja: "ルイ14世は1643年に4歳で国王になり、1661年からは宰相を置かずに自ら国を治めました。1682年5月6日に宮廷をヴェルサイユに移し、有力な貴族たちを身近にとどめました。1685年にはナントの勅令を廃止し、フランスでのプロテスタントの礼拝を禁じました。1715年、72年の在位ののち、ヴェルサイユで亡くなりました。",
  },
  "maria-theresa": {
    en: "Maria Theresa inherited the Habsburg lands in 1740, but Frederick II of Prussia invaded Silesia at once. She lost Silesia to Prussia but held on to most of her inheritance, and in 1745 she won the imperial crown for her husband, Francis, since the law barred women from it. In 1756 she broke with Britain and allied with France, and in 1770 her youngest daughter, Marie Antoinette, married the heir to the French throne. She had 16 children and died in Vienna in 1780, thirteen years before that daughter was guillotined.",
    ja: "マリア・テレジアは1740年にハプスブルク家の領地を受けつぎましたが、すぐにプロイセンのフリードリヒ2世がシュレージエンに攻めこみました。シュレージエンはプロイセンに奪われましたが、受けついだ領地の大半は守り、女性は皇帝になれなかったため、1745年には夫フランツを皇帝の位につけました。1756年にはイギリスと手を切ってフランスと同盟し、1770年には末娘のマリー・アントワネットがフランスの王位継承者と結婚しました。16人の子をもうけ、その末娘がギロチンにかけられる13年前の1780年に、ウィーンで亡くなりました。",
  },
  "martin-dauch": {
    en: "Martin-Dauch was a lawyer from Castelnaudary, in southern France, elected for the Third Estate in 1789. At the Tennis Court Oath on 20 June he alone objected, saying he could not swear to carry out decisions the king had not approved. Bailly asked the deputies to respect his freedom, and his signature went into the record marked opposant. He voted with the minority until the Assembly closed in 1791, and he died in Castelnaudary in 1801.",
    ja: "マルタン＝ドーシュは南フランスのカステルノーダリの法律家で、1789年に第三身分の議員に選ばれました。6月20日の球戯場の誓いでは、国王が認めていない決定を実行するとは誓えないと述べて、ただ一人反対しました。バイイは議員たちに彼の自由を尊重するよう求め、彼の署名は「反対（opposant）」と書きそえたまま記録に残されました。1791年に議会が閉じるまで少数派として投票し、1801年にカステルノーダリで亡くなりました。",
  },
  "noailles": {
    en: "Louis-Marie de Noailles, a son of the Marshal de Mouchy and a brother-in-law of Lafayette, fought in the American war and helped settle the terms of the British surrender at Yorktown in 1781. On the night of 4 August 1789 he spoke first, proposing that everyone pay taxes, that peasants buy back the lords' dues, and that personal servitude end without payment. He left France in 1792 for Britain and the United States, and in 1794 his parents and his wife were guillotined in Paris. Back in French service, he fought the Haitian revolutionaries in Saint-Domingue and died in Havana in January 1804 of wounds from a battle with a British ship.",
    ja: "ノアイユ子爵ルイ＝マリーはフランス元帥ムシー公の息子で、ラファイエットの義兄弟にあたり、アメリカ独立戦争に加わり、1781年にヨークタウンでイギリス軍が降伏したときには、その条件の取り決めにたずさわりました。1789年8月4日の夜にはまっさきに発言し、税はすべての人が払うこと、領主への地代は農民が買いもどすこと、人に対する隷属は無償で廃止することを提案しました。1792年にフランスを離れてイギリスとアメリカ合衆国へ渡り、1794年には両親と妻がパリでギロチンにかけられました。のちにフランス軍にもどってサン＝ドマングでハイチの革命軍と戦い、イギリス艦との戦闘で負った傷がもとで、1804年1月にハバナで亡くなりました。",
  },
  "aiguillon": {
    en: "The Duc d'Aiguillon, a cavalry colonel and one of the richest nobles in France, was elected by the nobles of Agen in 1789 and joined the Third Estate in June. On the night of 4 August he spoke after Noailles and proposed equal taxes and a buy-back of the lords' dues. He told the deputies that the peasants attacking manor houses had an excuse in the wrongs done to them. He presided over the Jacobin Club in 1790, but he opposed the fall of the monarchy in August 1792, fled abroad, and died in Hamburg in 1800.",
    ja: "騎兵連隊長でフランス有数の富豪だったエギュイヨン公は、1789年にアジャンの貴族から議員に選ばれ、6月に第三身分に合流しました。8月4日の夜にはノアイユ子爵に続いて発言し、税の平等と、領主への地代の買いもどしを提案しました。領主の館をおそう農民たちにも、不当な扱いを受けてきたという言い分があると議員たちに語りました。1790年にはジャコバン・クラブの議長をつとめましたが、1792年8月の王政の打倒に反対して国外へ逃れ、1800年にハンブルクで亡くなりました。",
  },
  "thouret": {
    en: "Thouret was a lawyer at the Parlement of Normandy in Rouen, and the city's Third Estate elected him to the Estates-General in 1789. For the constitution committee he presented the plan to divide France into departments, and he wrote the first plan for the new courts, with elected judges and juries. In September 1791 he presented the finished constitution to Louis XVI. Arrested during the Terror, he was guillotined in Paris on 22 April 1794, alongside Malesherbes, who had defended Louis XVI at his trial.",
    ja: "トゥーレはルーアンにあるノルマンディー高等法院の弁護士で、1789年にこの町の第三身分から全国三部会の議員に選ばれました。憲法委員会の一員として、フランスを県に分ける案を議会に出し、選挙で選ばれる裁判官や陪審をふくむ新しい裁判所の最初の案も書きました。1791年9月には、完成した憲法をルイ16世に差し出しました。恐怖政治のなかで逮捕され、1794年4月22日、ルイ16世の裁判で弁護人をつとめたマルゼルブとともに、パリでギロチンにかけられました。",
  },
  "bouille": {
    en: "Bouillé, a general from Auvergne, governed France's Windward Islands in the Caribbean and took Dominica and Tobago from the British during the American war. On 31 August 1790 he crushed a mutiny of the garrison at Nancy, and the Assembly praised him for it. He planned the royal family's escape to Montmédy in June 1791, and when the king was stopped at Varennes he fled abroad. He died in London in 1800, and the fifth verse of La Marseillaise names \"the accomplices of Bouillé\" among the enemies it will not spare.",
    ja: "ブイエはオーヴェルニュ出身の将軍で、カリブ海のフランス領の島々の総督をつとめ、アメリカ独立戦争ではドミニカ島とトバゴ島をイギリスから奪いました。1790年8月31日にはナンシーの守備隊の反乱を鎮圧し、議会から称賛されました。1791年6月には国王一家のモンメディへの逃亡を計画し、国王がヴァレンヌで止められると国外へ逃れました。1800年にロンドンで亡くなりましたが、「ラ・マルセイエーズ」の5番の歌詞は、容赦しない敵として「ブイエの共犯者たち」の名をあげています。",
  },
  "francis-ii": {
    en: "Francis, a nephew of Marie Antoinette, was born in Florence and became ruler of the Habsburg lands on 1 March 1792, at 24, when his father Leopold II died. France declared war on Austria on 20 April, and in July he was crowned Holy Roman Emperor at Frankfurt. After defeats by Napoleon he took the title Emperor of Austria in 1804, dissolved the Holy Roman Empire in 1806, and in 1810 married his daughter Marie Louise to Napoleon. He died in Vienna in 1835.",
    ja: "フランツはマリー・アントワネットの甥で、フィレンツェに生まれ、1792年3月1日に父レオポルト2世が亡くなると、24歳でハプスブルク家の領土を受けつぎました。4月20日にフランスはオーストリアに宣戦し、7月に彼はフランクフルトで神聖ローマ皇帝として戴冠しました。ナポレオンに敗れたのち、1804年にオーストリア皇帝を名のり、1806年には神聖ローマ帝国を解体し、1810年には娘マリー・ルイーズをナポレオンにとつがせました。1835年にウィーンで亡くなりました。",
  },
  "dillon": {
    en: "Théobald Dillon was born in Dublin in 1745 into an Irish noble family and joined the Dillon regiment of the French army as a cadet. He fought in the American war, at Grenada and at the siege of Savannah in 1779, and became a general in August 1791. On 29 April 1792, following his orders, he avoided battle with the Austrians at Marquain, near Tournai, and pulled his troops back. His soldiers, sure he had betrayed them, shot him in the head, pulled him from his carriage in Lille, finished him with sabres and bayonets, and threw his body on a fire.",
    ja: "テオバルド・ディロンは1745年にダブリンのアイルランド系貴族の家に生まれ、士官候補生としてフランス軍のディロン連隊に入りました。アメリカ独立戦争では1779年にグレナダとサヴァンナ包囲戦で戦い、1791年8月に将軍になりました。1792年4月29日、命令どおりトゥルネー近くのマルカンでオーストリア軍との戦いを避け、部隊を退かせました。裏切られたと思いこんだ兵士たちは彼の頭を撃ち、リールで馬車から引きずり出して剣と銃剣でとどめを刺し、遺体を火に投げこみました。",
  },
  "rouget-de-lisle": {
    en: "Rouget de Lisle, from Lons-le-Saunier in the Jura, was a captain in the army engineers. In Strasbourg, after a dinner given by the mayor, Philippe-Frédéric de Dietrich, he wrote the War Song for the Army of the Rhine on the night of 25 April 1792. A constitutional monarchist who opposed the Republic, he was jailed as a suspect during the Terror and narrowly escaped the guillotine. He died poor at Choisy-le-Roi in 1836, and in 1915 his remains were moved to the Invalides.",
    ja: "ルージェ・ド・リールはジュラ地方のロン＝ル＝ソーニエ出身で、工兵隊の大尉でした。1792年4月25日の夜、ストラスブール市長フィリップ＝フレデリック・ド・ディートリッシュが開いた夕食会のあとで、「ライン軍のための軍歌」を書きあげました。共和政に反対する立憲君主派だったため、恐怖政治のあいだ反革命容疑者として投獄され、あやうくギロチンをまぬがれました。1836年にショワジー＝ル＝ロワで貧しいまま亡くなり、1915年に遺骸が廃兵院（アンヴァリッド）に移されました。",
  },
  "goethe": {
    en: "Goethe became famous in 1774 with his novel The Sorrows of Young Werther, and from 1775 he served the Duke of Saxe-Weimar at his court, for some years as a minister. In 1792 he went with the duke on the Prussian invasion of France and was at Valmy. In his account of the campaign, written between 1819 and 1822, he recalled telling his companions that a new epoch of world history began there, but a letter he wrote a week after the battle put it more modestly. He died in Weimar in 1832, shortly after finishing the second part of Faust.",
    ja: "ゲーテは1774年の小説『若きウェルテルの悩み』で有名になり、1775年からザクセン＝ヴァイマル公の宮廷に仕え、一時は大臣もつとめました。1792年には公に従ってプロイセン軍のフランス侵攻に加わり、ヴァルミーの戦いに居合わせました。1819年から1822年にかけて書いた従軍記では、その晩、仲間に「ここから、そして今日から、世界史の新しい時代が始まる」と言ったと回想していますが、戦いの1週間後に書いた手紙ではもっと控えめに書いています。1832年、『ファウスト』第2部を書き終えてまもなく、ヴァイマルで亡くなりました。",
  },
  "romme": {
    en: "Romme, a mathematician from Riom, became tutor in 1779 to a young Russian count, Pavel Stroganov, first in Saint Petersburg and later in Geneva and Paris. Elected for the Puy-de-Dôme to the Legislative Assembly in 1791 and to the Convention in 1792, he presented the report on the new calendar on 20 September 1793. After the bread riot of 1 Prairial Year III, 20 May 1795, he was arrested with other Montagnard deputies for backing the rioters' demands. When a military commission sentenced six of them to death on 17 June 1795, Romme stabbed himself with a knife his colleague Goujon passed to him, and died.",
    ja: "リオム出身の数学者ロンムは、1779年からロシアの若い伯爵パーヴェル・ストロガノフの家庭教師となり、サンクトペテルブルク、のちにジュネーヴとパリで教えました。ピュイ＝ド＝ドーム県から1791年に立法議会、1792年に国民公会の議員に選ばれ、1793年9月20日に新しい暦についての報告を議会に出しました。共和暦3年プレリアル1日（1795年5月20日）の民衆蜂起のあと、蜂起した人々の要求を支持したとして、ほかの山岳派議員とともに逮捕されました。1795年6月17日に軍事委員会が6人に死刑を言いわたすと、ロンムは同僚グジョンから渡されたナイフで自分を刺し、亡くなりました。",
  },
  "fabre-deglantine": {
    en: "Fabre was an actor and playwright from Carcassonne, and in 1780 he wrote the song Il pleut, il pleut, bergère. He won a prize at the floral games of Toulouse and added d'Églantine to his name, though the historian Michel Taillefer says the prize was a silver lily, not an eglantine. Danton made him his secretary at the ministry of justice in August 1792, Paris elected him to the Convention, and in October 1793 he named the months of the Republican calendar. Accused of forging a decree on the winding-up of the East India Company, he was arrested in January 1794 and guillotined with Danton on 5 April.",
    ja: "ファーブルはカルカソンヌ出身の俳優・劇作家で、1780年に歌「イル・プル、イル・プル、ベルジェール（雨が降る、羊飼いの娘さん）」をつくりました。トゥールーズの花の競技会で賞をとり、名前に野バラを意味する「デグランティーヌ」をつけ加えましたが、歴史家ミシェル・タイユフェールによれば、実際の賞品は野バラではなく銀のユリでした。1792年8月に法務大臣ダントンの秘書となり、パリから国民公会の議員に選ばれ、1793年10月には共和暦の月の名前をつけました。東インド会社の解散にかかわる法令を偽造したとして1794年1月に逮捕され、4月5日にダントンとともにギロチンで処刑されました。",
  },
  "louis-philippe": {
    en: "Louis-Philippe, the eldest son of the Duke of Orléans, joined the Jacobin Club and, as Duke of Chartres, fought in the revolutionary army at Valmy and Jemappes in 1792. On 4 April 1793 he crossed to the Austrians with Dumouriez, which led to his father's arrest. He spent 21 years in exile, part of it in the United States, and after the July Revolution of 1830 he became King of the French. The revolution of February 1848 overthrew him, and he died in England in 1850.",
    ja: "ルイ＝フィリップはオルレアン公の長男で、ジャコバン・クラブに入り、シャルトル公として1792年にヴァルミーとジュマップで革命軍の一員として戦いました。1793年4月4日、デュムリエとともにオーストリア側へ逃れ、これがもとで父は逮捕されました。21年間の亡命生活の一部をアメリカで過ごし、1830年の七月革命のあと「フランス人の王」として即位しました。1848年2月の革命で王位を追われ、1850年にイギリスで亡くなりました。",
  },
  "barere": {
    en: "Barère, a lawyer from Tarbes, was elected to the Estates-General in 1789. He presided over the Convention when the king's trial opened in December 1792, and from April 1793 he sat on the Committee of Public Safety, reading its reports to the deputies. After Robespierre's fall he called him a tyrant, but in 1795 the Convention sentenced Barère himself to deportation, and that October he escaped from prison at Saintes. Banished for life in 1815 for having voted for the king's death, he came back in 1830 and died in Tarbes in 1841.",
    ja: "タルブ出身の弁護士バレールは、1789年に全国三部会の議員に選ばれました。1792年12月に国王裁判が始まったときには国民公会の議長をつとめ、1793年4月からは公安委員会委員として、委員会の報告を議員たちに読みあげました。ロベスピエールが倒れると彼を暴君と呼びましたが、1795年には国民公会が彼自身に流刑を言いわたし、同年10月にサントの監獄から逃げ出しました。国王の死刑に賛成した者として1815年に終身の国外追放となり、1830年に帰国して、1841年にタルブで亡くなりました。",
  },
  "collot-dherbois": {
    en: "Collot d'Herbois was an actor and playwright who ran theatres in Geneva and Lyon in the 1780s, and in 1791 his Almanac of Father Gérard won a prize and sold widely. Elected to the Convention for Paris, he joined the Committee of Public Safety in September 1793 and was sent with Fouché to punish rebel Lyon, where mass executions followed. On 9 Thermidor he was presiding over the Convention when it turned on Robespierre. Sentenced to deportation in 1795, he died of yellow fever in French Guiana in 1796.",
    ja: "コロー・デルボワは俳優・劇作家で、1780年代にはジュネーヴとリヨンで劇場を運営し、1791年の『ジェラール親父の暦』は賞をとってよく売れました。パリから国民公会の議員に選ばれ、1793年9月に公安委員会に入ると、フーシェとともに反乱を起こしたリヨンの処罰に送られ、そこで大量の処刑が行われました。共和暦2年テルミドール9日、国民公会がロベスピエールに背を向けたとき、議長席にいたのは彼でした。1795年に流刑を言いわたされ、1796年にフランス領ギアナで黄熱病のため亡くなりました。",
  },
  "carrier": {
    en: "Carrier, from Yolet near Aurillac in Auvergne, became a procureur, a kind of court attorney, at Aurillac in 1784. Elected to the Convention for the Cantal, he voted for the king's death and was sent to Nantes in the autumn of 1793. There he had prisoners, among them priests, women and children, drowned in the Loire in boats with trapdoors in their hulls. Recalled in February 1794, he was tried after Robespierre's fall and guillotined in Paris on 16 December 1794.",
    ja: "カリエはオーヴェルニュ地方、オーリヤックに近いヨレの出身で、1784年にオーリヤックで裁判所の代訴人（プロキュルール）の職を得ました。カンタル県から国民公会の議員に選ばれ、国王の死刑に賛成し、1793年の秋にナントへ派遣されました。そこでは、聖職者や女性、子どもをふくむ囚人たちを、船底に落とし戸のある船に乗せてロワール川に沈めさせました。1794年2月に呼びもどされ、ロベスピエールが倒れたあとに裁判にかけられて、1794年12月16日にパリでギロチンで処刑されました。",
  },
  "david": {
    en: "David won fame with The Oath of the Horatii, painted in Rome in 1784. Elected to the Convention in 1792, he voted for the king's death, painted The Death of Marat in 1793, and staged the Republic's festivals, the last of them the Festival of the Supreme Being. Jailed twice after Robespierre's fall, he painted his self-portrait in prison, and later, as Napoleon's court painter, he painted the coronation between 1805 and 1807. Exiled after the Bourbons returned, he settled in Brussels and died there in 1825.",
    ja: "ダヴィッドは1784年にローマで描いた『ホラティウス兄弟の誓い』で名声を得ました。1792年に国民公会の議員に選ばれると、国王の死刑に賛成し、1793年に『マラの死』を描き、「最高存在の祭典」を最後とする共和国の祭典を演出しました。ロベスピエールが倒れたあと2度投獄されて獄中で自画像を描き、のちにはナポレオンの宮廷画家として、1805年から1807年にかけて戴冠式の絵を描きました。ブルボン家が王位にもどると国外へ追放され、ブリュッセルに移り住んで、1825年にそこで亡くなりました。",
  },
  "jourdan": {
    en: "Jourdan, from Limoges, enlisted in 1778 and fought in the American war, then found work in a cloth merchant's shop. Elected to command a volunteer battalion of the Haute-Vienne, he rose to lead an army and beat the Austrians at Wattignies in October 1793 and at Fleurus on 26 June 1794. In 1798 he framed the conscription law that bears his name. Napoleon made him a marshal in 1804, and he died in Paris in 1833 as governor of the Invalides.",
    ja: "リモージュ出身のジュルダンは1778年に入隊してアメリカ独立戦争で戦い、そのあと布地商の店に勤めました。オート＝ヴィエンヌ県の義勇兵大隊の指揮官に選ばれ、やがて一つの軍を率いるまでになり、1793年10月にワッティニーで、1794年6月26日にフルーリュスでオーストリア軍を破りました。1798年には、彼の名で呼ばれる徴兵法をつくりました。1804年にナポレオンから元帥に任じられ、1833年に廃兵院（アンヴァリッド）の総裁としてパリで亡くなりました。",
  },
  "boissy-danglas": {
    en: "Boissy d'Anglas, a Protestant lawyer from the Vivarais, sat for the Third Estate in 1789 and for the Ardèche in the Convention. When rioters killed the deputy Féraud on 20 May 1795 and held up his head on a pike, Boissy d'Anglas, who was presiding, bowed to the head and kept the session going. On the Commission of Eleven he helped write the Constitution of Year III, and in June 1795 he argued that property owners should govern. He later sat in Napoleon's Senate and became a peer of France under the restored kings, and he died in Paris in 1826.",
    ja: "ボワシー・ダングラはヴィヴァレ地方出身のプロテスタントの弁護士で、1789年に第三身分の議員、のちにアルデシュ県選出の国民公会議員となりました。1795年5月20日、議長席にいた彼の前で、暴徒が議員フェローを殺してその首を槍の先にかかげましたが、彼は首に礼をして議事を続けました。十一人委員会の一員として共和暦3年憲法の起草にかかわり、1795年6月には財産を持つ人が国を治めるべきだと説きました。のちにナポレオンのもとで元老院議員、王政復古のもとで貴族院議員となり、1826年にパリで亡くなりました。",
  },
  "enghien": {
    en: "The duke, only son of the Duke of Bourbon and grandson of the Prince of Condé, left France with his family in July 1789, days after the fall of the Bastille. He fought against the Republic in the émigré army his grandfather led until it broke up in 1801, then settled at Ettenheim in Baden, near the Rhine. Bonaparte suspected him of a part in Cadoudal's royalist plot against the First Consul, though no evidence of that has been found, and in March 1804 he had French dragoons seize the duke across the border. A military commission at Vincennes tried him at night, and he was shot in the castle moat on 21 March.",
    ja: "アンガン公はブルボン公のひとり息子で、コンデ公の孫にあたり、バスティーユ襲撃の数日後、1789年7月に家族とともにフランスを離れました。祖父が率いる亡命貴族の軍で共和国と戦い、その軍が1801年に解散すると、ライン川に近いバーデンのエッテンハイムに住みました。ボナパルトは、第一統領をねらう王党派カドゥーダルの陰謀に彼が加わっていると疑い、1804年3月、国境の向こうへフランスの竜騎兵を送って捕らえさせました。ヴァンセンヌの軍事委員会が夜のうちに裁判を開き、彼は3月21日に城の堀で銃殺されましたが、陰謀に加わった証拠は今も見つかっていません。",
  },
  "rabaut-saint-etienne": {
    en: "Rabaut Saint-Étienne was a Protestant pastor in Nîmes and the son of a pastor who had preached in secret while Protestant worship was banned. He lobbied Louis XVI's ministers for the edict of November 1787 that let Protestants register their births and marriages. Elected for the Third Estate in 1789, he argued for equal rights for non-Catholics, and the Assembly made him its president in March 1790. A Girondin in the Convention, he went into hiding when his arrest was ordered in June 1793, but he was found and guillotined in Paris on 5 December 1793.",
    ja: "ラボー・サン＝テティエンヌはニームのプロテスタントの牧師で、父も、プロテスタントの礼拝が禁じられていた時代にひそかに説教を続けた牧師でした。彼はプロテスタントが出生と結婚を届け出られるようにする勅令を求めてルイ16世の大臣たちに働きかけ、1787年11月にそれが実現しました。1789年に第三身分の議員に選ばれると、カトリック以外の人々にも平等な権利を求め、1790年3月には国民議会の議長に選ばれました。国民公会ではジロンド派に属し、1793年6月に逮捕が命じられると身を隠しましたが、見つかって1793年12月5日にパリでギロチンで処刑されました。",
  },
  "clermont-tonnerre": {
    en: "Clermont-Tonnerre, a cavalry colonel from an old noble family, was elected by the nobles of Paris and helped lead liberal nobles into the National Assembly on 25 June 1789. He was twice its president that year, and in a debate in December he argued that Jews should have every right as individuals. He wanted a strong royal veto and two chambers, and in 1790 he founded a club of moderate royalists, which crowds attacked. On 10 August 1792, the day the monarchy fell, a crowd found him hiding in a house in Paris and threw him from a window.",
    ja: "古い貴族の家に生まれた騎兵連隊長のクレルモン＝トネール伯爵は、パリの貴族から議員に選ばれ、1789年6月25日に自由主義的な貴族たちを率いる一人として国民議会に合流しました。同じ年に2度国民議会の議長をつとめ、12月の討論では、ユダヤ人にも個人としてすべての権利を認めるべきだと論じました。国王の強い拒否権と二院制を求め、1790年に穏健な王党派のクラブをつくりましたが、このクラブは群衆に襲われました。王政が倒れた1792年8月10日、パリの家に隠れていたところを群衆に見つかり、窓から投げ落とされて殺されました。",
  },
  "pauline-leon": {
    en: "Léon was the daughter of a Paris chocolate maker, and after her father died in 1784 she helped her mother run the business. By her own account she was at the storming of the Bastille, and on 6 March 1792 she read the Legislative Assembly a petition from more than 300 Parisian women asking to form a women's National Guard. In May 1793 she and Claire Lacombe founded the Society of Revolutionary Republican Women, and that November she married the radical Théophile Leclerc. The couple were jailed from April to August 1794, and she later worked as a teacher and died in the Vendée in 1838.",
    ja: "レオンはパリのチョコレート職人の娘で、1784年に父が亡くなると、母を助けて店を切り盛りしました。本人の申し立てによればバスティーユ襲撃に加わり、1792年3月6日には立法議会で請願書を読み上げ、300人以上のパリの女性の名で、女性の国民衛兵をつくる許可を求めました。1793年5月にクレール・ラコンブとともに「革命共和主義女性協会」をつくり、同年11月には急進派のテオフィル・ルクレールと結婚しました。1794年4月から8月まで夫婦で投獄され、のちに教師として働き、1838年にヴァンデ県で亡くなりました。",
  },
  "claire-lacombe": {
    en: "Lacombe, a merchant's daughter from Pamiers, was an actress in Marseille and Lyon before she came to Paris in 1792. After fighting in the attack on the Tuileries on 10 August 1792, she founded the Society of Revolutionary Republican Women with Pauline Léon in May 1793, and by that September she was its president. Jailed from April 1794 to August 1795, she went back to acting in Nantes. Older histories lose track of her after 1798, but a hospital register shows that she died at the Salpêtrière in Paris in 1826.",
    ja: "ラコンブはパミエの商人の娘で、1792年にパリへ来る前はマルセイユとリヨンで女優をしていました。1792年8月10日のテュイルリー宮殿への襲撃では自ら戦い、1793年5月にはポーリーヌ・レオンとともに「革命共和主義女性協会」をつくって、9月には会長として協会を率いていました。1794年4月から1795年8月まで投獄され、釈放後はナントで女優にもどりました。古い歴史書では1798年より後の消息は不明とされてきましたが、病院の記録から、1826年にパリのサルペトリエール病院で亡くなったことがわかっています。",
  },
  "amar": {
    en: "Amar was a lawyer from Grenoble who had bought a royal office that made him a noble. Elected to the Convention in 1792, he sat with the Mountain, voted for the king's death, and from 1793 served on the Committee of General Security, the committee in charge of police and arrests. On 3 October 1793 he read the report that sent the Girondin leaders to trial, and on 30 October he reported the ban on women's clubs. Jailed in 1795, then acquitted at the trial of Babeuf's conspiracy, he turned to the religious writings of Emanuel Swedenborg and died in Paris in 1816.",
    ja: "アマールはグルノーブルの弁護士で、貴族の身分がつく王の官職を買い取っていました。1792年に国民公会の議員に選ばれると山岳派に属して国王の死刑に賛成し、1793年からは警察と逮捕を受けもつ保安委員会の委員となりました。1793年10月3日にはジロンド派の指導者たちを裁判にかける報告を読み上げ、同月30日には女性のクラブを禁止する報告を行いました。1795年に投獄され、のちにバブーフの「平等派の陰謀」の裁判で無罪となり、晩年はスウェーデンボリの宗教思想に打ちこんで、1816年にパリで亡くなりました。",
  },
  "raimond": {
    en: "Raimond was born in southern Saint-Domingue to a French colonist and a free woman of color, and he became a rich indigo planter who owned enslaved people. In the mid-1780s he sailed to France to ask the naval minister to end the colony's laws against free people of color, and from 1789 he pressed the Assembly for equal rights. He was jailed during the Terror, then returned to the colony with Sonthonax in 1796 as a government commissioner. He helped write Toussaint Louverture's constitution of 1801 and died in Cap-Français that October.",
    ja: "レモンはサン＝ドマング南部で、フランス人入植者の父と自由有色人の母のあいだに生まれ、奴隷を所有する裕福なインディゴ農園主になりました。1780年代半ばにフランスへ渡り、自由有色人を差別する植民地の法をやめるよう海軍大臣に求め、1789年からは議会に平等な権利を訴えつづけました。恐怖政治のあいだは投獄されましたが、1796年に政府の委員としてソントナとともに植民地へもどりました。1801年のトゥサン・ルーヴェルチュールの憲法づくりに加わり、同年10月にカップ・フランセで亡くなりました。",
  },
  "oge": {
    en: "Ogé was the son of a white colonist and a free woman of color, born around 1755 or 1757, depending on the account, and he worked as a merchant in Cap-Français. In Paris in 1789 he campaigned with Julien Raimond for the rights of free people of color. In October 1790 he returned home in secret and armed about 300 free men of color near Cap-Français. Beaten by colonial troops, he fled to the Spanish side of the island, which handed him back, and in February 1791 the court at Cap-Français had him broken on the wheel.",
    ja: "オジェは白人入植者の父と自由有色人の母のあいだに生まれ、カップ・フランセで商人をしていました。生まれた年は、資料によって1755年ごろとも1757年ごろともされます。1789年にはパリでジュリアン・レモンとともに自由有色人の権利を求めて運動し、1790年10月にひそかに島へもどって、カップ・フランセ近くで約300人の自由有色人を武装させました。植民地の軍に敗れてスペイン領へ逃れましたが引き渡され、1791年2月、カップ・フランセの裁判所によって車裂きの刑に処されました。",
  },
  "boukman": {
    en: "Boukman was enslaved on the plain around Cap-Français, where he worked as a foreman and later as a coachman. Later writers called him a Jamaican, a Muslim, or a Vodou priest, but historians question each of these claims. Accounts written decades afterward make him the leader of a ceremony at Bois Caïman before the uprising of 22 August 1791, but historians still debate when that ceremony took place and what part he played. He was killed fighting colonial troops in November 1791, and the colonists displayed his head in Cap-Français.",
    ja: "ブクマンはカップ・フランセ周辺の平野で奴隷として働かされ、現場監督、のちに御者をつとめていました。のちの書き手たちは彼をジャマイカ出身者、イスラム教徒、ブードゥー教の司祭などと書きましたが、歴史家はそのどれにも疑問を示しています。数十年後に書かれた記録は、1791年8月22日の蜂起の前に開かれたボワ・カイマンの儀式を彼が率いたとしていますが、その儀式がいつ行われ、彼がどんな役割を果たしたのかは、今も歴史家のあいだで議論されています。1791年11月に植民地の軍との戦いで殺され、入植者たちは彼の首をカップ・フランセでさらしました。",
  },
  "jean-francois": {
    en: "Jean-François was an enslaved coachman in northern Saint-Domingue who had run away from his plantation before the uprising of August 1791. After Boukman's death he became the rebels' commander-in-chief, and in May 1793 he swore loyalty to the king of Spain, then at war with the French Republic. In July 1794 his troops massacred French colonists at Fort-Dauphin, a town Spain had taken. When Spain gave its colony of Santo Domingo to France in 1795, it shipped him to Cádiz, where he died poor around 1805.",
    ja: "ジャン＝フランソワはサン＝ドマング北部で御者として働かされていた奴隷で、1791年8月の蜂起の前に農園から逃げ出していました。ブクマンの死後は蜂起軍の総司令官となり、1793年5月には、フランス共和国と戦争中だったスペインの国王に忠誠を誓いました。1794年7月には、スペインが奪っていたフォール・ドーファンの町で、彼の部隊がフランス人入植者を虐殺しました。1795年にスペインが植民地サント・ドミンゴをフランスにゆずると、彼はカディスへ送られ、1805年ごろ、そこで貧しいまま亡くなりました。",
  },
  "biassou": {
    en: "Biassou was born enslaved in Saint-Domingue and became, with Jean-François, one of the main leaders of the uprising of August 1791. Toussaint Louverture served for a time as his aide-de-camp. In 1793 Biassou took his troops over to Spain against the French Republic, and he stayed loyal to Spain after the Republic abolished slavery in 1794. When Spain gave up its colony on the island in 1795, he moved to Saint Augustine in Spanish Florida, where he commanded the Black militia until he died in July 1801.",
    ja: "ビアスーはサン＝ドマングで奴隷として生まれ、ジャン＝フランソワとともに1791年8月の蜂起のおもな指導者になりました。トゥサン・ルーヴェルチュールは一時、彼の副官をつとめました。1793年、ビアスーは部隊を率いてスペイン側につきフランス共和国と戦い、1794年に共和国が奴隷制を廃止したあとも、スペインへの忠誠を守りました。1795年にスペインが島の植民地を手放すと、スペイン領フロリダのセントオーガスティンに移り、1801年7月に亡くなるまで黒人民兵隊を指揮しました。",
  },
};
