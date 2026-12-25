import type { Bi } from "../i18n";
import type { PersonId } from "./people";

/** An overview of each life in two to four sentences: who they were before 1789, what they did in the Revolution, and how their life ended. */
export const BIOS: Readonly<Record<PersonId, Bi>> = {
  "louis-xvi": {
    en: "Louis XVI became king in 1774 at nineteen and inherited a government deep in debt. To fix its finances he called the Estates-General in 1789, then lost power step by step. His failed flight to Varennes in June 1791 destroyed much of the trust left in him. After the monarchy fell, the Convention found him guilty of treason, and he was guillotined on 21 January 1793.",
    ja: "ルイ16世は1774年に19歳で即位し、多額の借金をかかえた政府を受けつぎました。財政を立て直すために1789年に全国三部会を招集しましたが、その後しだいに権力を失っていきます。1791年6月のヴァレンヌ逃亡事件で、残っていた信頼の多くも失いました。王政が倒れたのち、国民公会は彼を反逆罪で有罪とし、1793年1月21日にギロチンで処刑しました。",
  },
  "marie-antoinette": {
    en: "Marie Antoinette, the youngest daughter of the Austrian empress Maria Theresa, married the future Louis XVI in 1770, at fourteen. She was falsely accused in the Diamond Necklace affair of 1785, and the scandal damaged her name even so. There is no evidence that she ever said \"Let them eat cake\". The Revolutionary Tribunal convicted her of treason, and she was guillotined on 16 October 1793.",
    ja: "マリー・アントワネットはオーストリアの女帝マリア・テレジアの末娘で、1770年に14歳で、のちのルイ16世と結婚しました。1785年の首飾り事件では無実の罪を着せられましたが、それでも評判は大きく傷つきました。「パンがなければお菓子を食べればいい」と彼女が言ったという証拠はありません。革命裁判所は彼女を反逆罪で有罪とし、1793年10月16日にギロチンで処刑しました。",
  },
  "louis-xvii": {
    en: "Louis-Charles became heir to the throne in June 1789, when his older brother died. After his father's execution, royalists called him Louis XVII, but he never reigned. Held in the Temple prison and taken from his mother in July 1793, he died there on 8 June 1795, aged ten, probably of tuberculosis. DNA tests on his preserved heart in 2000 showed that the boy who died was Marie Antoinette's son.",
    ja: "ルイ＝シャルルは1789年6月に兄が亡くなったため、王位継承者となりました。父が処刑されると、王党派は彼をルイ17世と呼びましたが、実際に王位についたことはありません。タンプル塔に閉じこめられ、1793年7月には母から引き離されて、1795年6月8日に10歳で、おそらく結核のためにそこで亡くなりました。2000年に保存されていた心臓のDNAが調べられ、亡くなった少年がマリー・アントワネットの子であることが確かめられました。",
  },
  "turgot": {
    en: "Turgot, an economist, spent thirteen years as the king's chief official in the Limoges region. As controller-general he freed the grain trade in 1774, and in 1776 he abolished the guilds and the corvée, the unpaid road work owed by peasants. Nobles, courtiers, and the Parlement of Paris turned against him, and the king dismissed him in May 1776. He died in 1781, eight years before the Revolution.",
    ja: "経済学者のテュルゴーは、13年間、国王の地方長官としてリモージュ地方を治めました。財務総監になると1774年に穀物取引を自由にし、1776年には同業組合（ギルド）と、農民に課された道路工事の無償労働である賦役（コルヴェ）を廃止しました。貴族や宮廷、パリ高等法院が反対し、国王は1776年5月に彼を解任しました。彼は革命の8年前、1781年に亡くなりました。",
  },
  "necker": {
    en: "Necker was a Protestant banker from Geneva. As finance minister he paid for France's part in the American war mostly with loans, and in 1781 he made the royal budget public for the first time. The king dismissed him on 11 July 1789, which helped set off the storming of the Bastille, then called him back after it fell. He resigned in 1790 and retired to Coppet, near Geneva.",
    ja: "ネッケルはジュネーヴ出身のプロテスタントの銀行家です。財務長官として、アメリカ独立戦争へのフランスの参戦費用を主に借金でまかない、1781年には王国の財政を初めて公表しました。1789年7月11日に国王が彼を解任したことはバスティーユ襲撃のきっかけの一つとなり、襲撃のあと国王は彼を呼びもどしました。1790年に辞任し、ジュネーヴ近くのコペに引退しました。",
  },
  "calonne": {
    en: "Calonne, a royal administrator, became controller-general in 1783 and spent freely to keep lenders' trust in the crown. In August 1786 he warned the king of looming bankruptcy and proposed a tax on all land, with no exemptions for the privileged. The Assembly of Notables refused it in 1787, and the king dismissed him. He went into exile in London and returned to France in 1802, a month before he died.",
    ja: "カロンヌは国王に仕える行政官で、1783年に財務総監となり、王室への貸し手の信用を保つために惜しまずお金を使いました。1786年8月、王室が破産に近いことを国王に伝え、特権身分も例外としない、すべての土地にかかる税を提案しました。1787年に名士会がこれを拒むと、国王は彼を解任しました。ロンドンに亡命し、1802年にフランスへもどりましたが、その1か月後に亡くなりました。",
  },
  "brienne": {
    en: "Loménie de Brienne, archbishop of Toulouse, led the opposition to Calonne at the Assembly of Notables in 1787 and then replaced him. The Parlement of Paris blocked his tax plans, and in August 1788 he promised to call the Estates-General and resigned, leaving the treasury empty. He swore the oath to the Civil Constitution of the Clergy, but was arrested in 1794 and died that night, by stroke or poison.",
    ja: "トゥールーズ大司教のロメニー・ド・ブリエンヌは、1787年の名士会でカロンヌの改革案への反対を率い、そのあと彼に代わって政府を任されました。しかしパリ高等法院が彼自身の増税案も阻み、1788年8月、全国三部会の招集を約束して辞任しました。国庫はからっぽのままでした。聖職者民事基本法への宣誓はしましたが、1794年に逮捕され、その夜のうちに脳卒中か毒で亡くなりました。",
  },
  "sieyes": {
    en: "Sieyès was a priest from Fréjus who served the bishop of Chartres. His pamphlet of January 1789 argued that the Third Estate was the whole nation, and in June he persuaded its deputies to call themselves the National Assembly. Asked later what he had done during the Terror, he said \"I lived\". In 1799 he helped plan the coup of 18 Brumaire, and Bonaparte soon pushed him aside.",
    ja: "シエイエスはフレジュス出身の聖職者で、シャルトル司教に仕えていました。1789年1月のパンフレットで第三身分こそが国民全体だと論じ、6月には第三身分の議員たちを説いて国民議会と名乗らせました。のちに恐怖政治のあいだ何をしていたかと聞かれ、「生きのびていました」と答えています。1799年にはブリュメール18日のクーデタの計画に加わりましたが、まもなくボナパルトにわきへ追いやられました。",
  },
  "mirabeau": {
    en: "Mirabeau was a count known for debts and scandals, whose father had him jailed several times. Rejected by the nobles of Provence, he won a Third Estate seat for Aix. On 23 June 1789 he told the king's envoy that only bayonets would drive the deputies out, words later retold in shorter forms. Buried as a hero in 1791, he was disgraced when papers found in 1792 showed the king had paid him.",
    ja: "ミラボーは借金と醜聞で知られた伯爵で、実の父親の手で何度も投獄されました。プロヴァンスの貴族たちに締め出され、エクスで第三身分の議員に選ばれました。1789年6月23日には国王の使者に、議員たちは銃剣の力によってしか退かないと答え、この言葉はのちに短い形で語りつがれました。1791年に英雄として葬られましたが、1792年に見つかった書類で国王からお金を受け取っていたことがわかり、名誉を失いました。",
  },
  "lafayette": {
    en: "Lafayette, a rich young noble, sailed to America at nineteen and became a general in its war of independence. In July 1789 he presented a draft declaration of rights, written with Thomas Jefferson's advice, and took command of the Paris National Guard. In July 1791 his guardsmen fired on petitioners at the Champ de Mars. He fled abroad in August 1792 and spent five years in Austrian and Prussian prisons.",
    ja: "裕福な若い貴族だったラファイエットは、19歳でアメリカへ渡り、独立戦争で将軍になりました。1789年7月にはトマス・ジェファソンの助言を受けて書いた権利宣言の草案を議会に出し、パリ国民衛兵の司令官となりました。1791年7月、彼の国民衛兵はシャン・ド・マルスで請願に集まった人々に発砲しました。1792年8月に国外へ逃れ、オーストリアとプロイセンの牢獄で5年を過ごしました。",
  },
  "bailly": {
    en: "Bailly was an astronomer who had calculated the orbit of Halley's comet. As the first president of the National Assembly, he was the first to swear the Tennis Court Oath, and on 15 July 1789 he became mayor of Paris. He declared martial law before the Champ de Mars massacre of 1791, which made Parisians hate him. He was guillotined on that same field in November 1793.",
    ja: "バイイはハレー彗星の軌道を計算した天文学者です。国民議会の最初の議長として球戯場の誓いでまっさきに宣誓し、1789年7月15日にはパリ市長になりました。1791年のシャン・ド・マルスの虐殺の前に戒厳令を出したため、パリの人々にひどく憎まれました。1793年11月、彼はまさにその広場でギロチンにかけられました。",
  },
  "olympe-de-gouges": {
    en: "Born Marie Gouze in Montauban, she was widowed at eighteen, moved to Paris, and wrote plays, one of them against slavery. Her Declaration of the Rights of Woman argued that a woman who may mount the scaffold may also mount the speaker's platform. A Girondin sympathizer, she was arrested in July 1793 over a poster calling for a public vote on the form of government, and guillotined that November.",
    ja: "本名をマリー・グーズといい、モントーバンに生まれました。18歳で夫を亡くしたのちパリに移り、奴隷制を批判する作品をふくむ劇を書きました。『女性および女性市民の権利宣言』では、女性に断頭台にのぼる権利があるなら、演壇にのぼる権利もあるはずだと訴えました。ジロンド派に共感し、政府のかたちを国民投票で決めようと呼びかけたポスターがもとで1793年7月に逮捕され、同年11月にギロチンで処刑されました。",
  },
  "robespierre": {
    en: "Robespierre was a lawyer from Arras who sat in the Estates-General in 1789. He spoke against the death penalty and the war of 1792 and for the vote for all men, and he became a leading Jacobin. On the Committee of Public Safety he defended the Terror, saying that without terror virtue is powerless. The Convention turned on him on 9 Thermidor, and he was guillotined the next day, 28 July 1794.",
    ja: "ロベスピエールはアラスの弁護士で、1789年の全国三部会の議員になりました。死刑と1792年の開戦に反対し、すべての男性の選挙権を訴えて、ジャコバン派の中心人物となりました。公安委員会では「恐怖なき徳は無力である」と述べて恐怖政治を擁護しました。共和暦2年テルミドール9日に国民公会は彼に背を向け、翌日の1794年7月28日に彼はギロチンで処刑されました。",
  },
  "danton": {
    en: "Danton was a Paris lawyer and powerful speaker who rose through the Cordeliers Club. Made minister of justice when the king fell in August 1792, he rallied Paris against the invaders with a call for \"audacity, more audacity, always audacity\". His part in the September Massacres is disputed, but he did nothing to stop them. He called for an end to the Terror and was guillotined on 5 April 1794.",
    ja: "ダントンはパリの弁護士で、力強い弁舌でコルドリエ・クラブから頭角をあらわしました。1792年8月に王政が倒れると法務大臣となり、「大胆に、さらに大胆に、つねに大胆に」と呼びかけて、攻めこんでくる敵にパリを立ち向かわせました。九月虐殺に彼がどう関わったかは議論が分かれますが、止めようとしなかったことは確かです。恐怖政治の終わりを求めたのち、1794年4月5日にギロチンで処刑されました。",
  },
  "marat": {
    en: "Marat practised medicine in London and Paris and did experiments that the Academy of Sciences refused to endorse. From September 1789 his paper The Friend of the People called for the heads of the Revolution's enemies, and he often had to hide. In the Convention he helped bring down the Girondins. Charlotte Corday stabbed him in his bath on 13 July 1793, and he was honored as a martyr.",
    ja: "マラはロンドンとパリで医師として働き、実験も行いましたが、科学アカデミーはその成果を認めませんでした。1789年9月から新聞『人民の友』で革命の敵の首を求め、たびたび身を隠さなければなりませんでした。国民公会ではジロンド派の追放に手を貸しました。1793年7月13日、入浴中にシャルロット・コルデーに刺殺され、殉教者としてたたえられました。",
  },
  "corday": {
    en: "Corday came from a minor noble family in Normandy and was educated at a convent in Caen. There she met Girondin deputies who had fled Paris in June 1793 and came to blame Marat for the violence. After stabbing him in his bath, she told her judges she had killed one man to save a hundred thousand. She was guillotined on 17 July 1793, four days after the killing.",
    ja: "コルデーはノルマンディーの小貴族の家に生まれ、カーンの修道院で教育を受けました。1793年6月にパリを逃れてカーンに来たジロンド派の議員たちと出会い、暴力の元凶はマラだと考えるようになります。入浴中のマラを刺したあと、裁判では10万人を救うために1人を殺したと述べました。事件の4日後、1793年7月17日にギロチンで処刑されました。",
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
    ja: "ブリソはシャルトルの仕出し屋の息子で、文筆で身を立て、1784年には王妃を中傷するパンフレットの作者と誤って疑われ、2か月間バスティーユに入れられました。1788年には奴隷制に反対する「黒人友の会」を創設しました。立法議会では、戦争こそが革命を守ると主張しました。1793年6月にほかのジロンド派指導者とともに逮捕を命じられ、10月31日にギロチンで処刑されました。",
  },
  "madame-roland": {
    en: "Manon Phlipon, a Paris engraver's daughter, married the official Jean-Marie Roland in 1780. When he became minister of the interior in 1792, she wrote many of his letters and speeches, and Girondins met at her salon. Arrested in June 1793, she wrote her memoirs in prison. Her last words at the guillotine come down in two versions, the better known being \"O Liberty, what crimes are committed in your name!\"",
    ja: "ロラン夫人（本名マノン・フリポン）はパリの彫版師の娘で、1780年に役人のジャン＝マリー・ロランと結婚しました。夫が1792年に内務大臣になると手紙や演説の多くを代わりに書き、自宅のサロンにはジロンド派が集まりました。1793年6月に逮捕され、獄中で回想録を書きました。断頭台での最期の言葉は二通り伝わっており、よく知られているのは「自由よ、汝の名のもとにいかに多くの罪が犯されたことか」です。",
  },
  "condorcet": {
    en: "Condorcet, a mathematician who studied the probability of votes, was permanent secretary of the Academy of Sciences. In 1790 he argued for women's full rights of citizenship. He wrote most of the Girondins' draft constitution, and the Convention ordered his arrest when he attacked the rival draft in 1793. Caught in March 1794 after months in hiding, he died in his cell two days later, by poison or murder.",
    ja: "コンドルセは多数決の確率を研究した数学者で、科学アカデミーの終身書記でした。1790年には、女性にも男性と同じ市民の権利を認めるべきだと論じました。ジロンド派の憲法草案の主な起草者で、1793年に対立する草案を批判すると、国民公会は彼の逮捕を命じました。数か月隠れたのち1794年3月に捕まり、2日後に独房で亡くなりましたが、毒によるのか殺されたのかははっきりしません。",
  },
  "couthon": {
    en: "Couthon was a lawyer from Auvergne whose legs were paralyzed, and he used a hand-cranked wheelchair. He joined the Committee of Public Safety in May 1793, and rebel Lyon surrendered to him that October. In June 1794 he drafted the law of 22 Prairial, which took away defendants' right to a lawyer and led to a sharp rise in executions. He was guillotined beside Robespierre on 28 July 1794.",
    ja: "クートンはオーヴェルニュ出身の弁護士で、両脚がまひしていたため、手でこぐ車いすで移動していました。1793年5月に公安委員会に入り、同年10月には反乱を起こしたリヨンを降伏させました。1794年6月に起草したプレリアル22日法は被告から弁護人をつける権利を奪い、処刑の数を急増させました。1794年7月28日、ロベスピエールとならんでギロチンで処刑されました。",
  },
  "carnot": {
    en: "Carnot was an army engineer and mathematician before he was elected a deputy. On the Committee of Public Safety from August 1793 he organized the mass conscription that more than doubled the army, and he was called the Organizer of Victory. He helped bring down Robespierre and became one of the first five Directors in 1795. Banished after 1815 for having voted for the king's death, he died in Magdeburg in 1823.",
    ja: "カルノーは議員に選ばれる前、工兵将校で数学者でした。1793年8月から公安委員会委員として国民総動員令による徴兵を組織し、軍の規模を2倍以上にして「勝利の組織者」と呼ばれました。ロベスピエールの打倒に加わり、1795年には最初の5人の総裁の一人になりました。1815年以降、国王の死刑に賛成した者として追放され、1823年にマクデブルクで亡くなりました。",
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
    ja: "1789年より前のバブーフは、領主が農民から地代を取り立てるのに使う土地台帳を管理していました。社会改革を進めようとして殺された古代ローマのグラックス兄弟にちなんでグラキュスと名乗り、新聞『人民の護民官』で私有財産の廃止を訴えました。1796年、仲間に入りこんでいた警察の協力者が、総裁政府を倒そうとする彼の計画を明かしました。裁判にかけられ、1797年5月27日にギロチンで処刑されました。",
  },
  "talleyrand": {
    en: "Talleyrand's limp led his noble parents to pass him over as heir and send him into the Church. As bishop of Autun he proposed in 1789 that the nation take over Church property, and he said Mass at the Festival of the Federation in 1790. After exile in Britain and the United States he became foreign minister in 1797, helped Bonaparte seize power, and later represented France at the Congress of Vienna.",
    ja: "タレーランは足が不自由だったため、貴族の両親に跡継ぎからはずされ、聖職の道へ進まされました。オータン司教として1789年に教会財産を国のものにすることを提案し、1790年の全国連盟祭ではミサをとり行いました。イギリスとアメリカでの亡命生活のあと1797年に外務大臣となり、ボナパルトの権力掌握を助け、のちにはウィーン会議でフランスを代表しました。",
  },
  "fouche": {
    en: "Fouché taught in the colleges of the Oratorians, a Catholic teaching order. As a deputy he voted for the king's death, and in late 1793 he crushed rebel Lyon with mass shootings. He helped plot Robespierre's fall and in 1799 became minister of police, a post he held for most of Bonaparte's rule. The restored monarchy banished him in 1816, and he died in Trieste in 1820.",
    ja: "フーシェはカトリックの教育修道会であるオラトリオ会の学校で教えていました。議員として国王の死刑に賛成し、1793年の終わりには反乱を起こしたリヨンを大量の銃殺で鎮圧しました。ロベスピエール打倒の陰謀に加わり、1799年に警察大臣となって、ボナパルトの時代の大半をその職で過ごしました。復古王政は1816年に彼を追放し、彼は1820年にトリエステで亡くなりました。",
  },
  "napoleon": {
    en: "Bonaparte was born on Corsica in 1769, a year after Genoa ceded the island to France, and trained as an artillery officer. He retook Toulon in 1793, crushed royalist rebels in Paris in 1795, and beat the Austrians in Italy in 1796 and 1797. He seized power in the coup of 18 Brumaire in 1799. Defeated at Waterloo in 1815, he died in exile on Saint Helena in 1821.",
    ja: "ボナパルトは、ジェノヴァがコルシカ島をフランスにゆずった翌年の1769年にこの島で生まれ、砲兵将校としての教育を受けました。1793年にトゥーロンを奪い返し、1795年にパリの王党派の蜂起を鎮圧し、1796年から1797年にかけてイタリアでオーストリア軍を破りました。1799年のブリュメール18日のクーデタで権力をにぎりました。1815年にワーテルローで敗れ、1821年に流刑先のセントヘレナ島で亡くなりました。",
  },
  "lucien-bonaparte": {
    en: "Lucien, Napoleon's younger brother, was a fiery Jacobin speaker in Ajaccio as a teenager. As president of the Council of Five Hundred at Saint-Cloud on 19 Brumaire, he stalled a vote to outlaw his brother and brought in soldiers, claiming that deputies wanted to stab Bonaparte. His second marriage enraged Napoleon, and he spent much of his later life in Rome, where Pius VII made him Prince of Canino.",
    ja: "ナポレオンの弟リュシアンは、10代のころアジャクシオのジャコバン・クラブで熱弁をふるいました。五百人会議長として、ブリュメール19日にサン＝クルーで兄を法の保護の外に置こうとする採決を引きのばし、議員たちが兄を刺そうとしていると言って兵士を呼び入れました。2度目の結婚でナポレオンの怒りを買い、晩年の多くをローマで過ごして、教皇ピウス7世からカニーノ公に叙せられました。",
  },
  "josephine": {
    en: "Rose Tascher de La Pagerie grew up on her family's sugar plantation on Martinique, worked by enslaved people. Her first husband, Alexandre de Beauharnais, was guillotined in 1794 while she was held in the Carmes prison. Bonaparte married her in 1796 and was the first to call her Joséphine. He crowned her empress in 1804 but ended the marriage in 1810 because she had given him no heir.",
    ja: "ローズ・タシェ・ド・ラ・パジュリは、マルティニーク島にある、奴隷が働かされていた家族の砂糖農園で育ちました。最初の夫アレクサンドル・ド・ボアルネは1794年にギロチンで処刑され、そのとき彼女もカルム監獄に入れられていました。1796年にボナパルトと結婚し、彼が初めて彼女をジョゼフィーヌと呼びました。1804年にナポレオンは彼女に皇后の冠をさずけましたが、跡継ぎが生まれなかったため1810年に結婚を解消しました。",
  },
  "cambaceres": {
    en: "Cambacérès, a lawyer from Montpellier, voted at the king's trial for a guilty verdict but asked that the sentence wait for approval by a later assembly. Between 1793 and 1796 he wrote three drafts of a civil code, and as Second Consul from December 1799 he helped turn them into the Civil Code of 1804. Exiled in 1816, he was allowed back in 1818.",
    ja: "モンペリエ出身の法律家カンバセレスは、国王裁判で有罪に票を投じましたが、刑の執行はのちの議会の承認を待つべきだと求めました。1793年から1796年にかけて民法典の草案を3度書き、1799年12月に第二統領になると、その仕事を1804年の民法典へとまとめる手助けをしました。1816年に国外へ追放されましたが、1818年に帰国を許されました。",
  },
  "pius-vii": {
    en: "Barnaba Chiaramonti was a Benedictine monk who became bishop of Imola and a cardinal in 1785. He was elected pope in Venice in March 1800, after Pius VI had died a prisoner of the French. His Concordat with Bonaparte restored freedom of Catholic worship in France, and he attended Napoleon's coronation in 1804. After France seized the Papal States in 1809 he excommunicated Napoleon, who held him prisoner until 1814.",
    ja: "バルナバ・キアラモンティはベネディクト会の修道士で、1785年にイーモラ司教と枢機卿になりました。前教皇ピウス6世がフランスにとらわれたまま亡くなったあと、1800年3月にヴェネツィアで教皇に選ばれました。ボナパルトと結んだ政教協約（コンコルダ）でフランスのカトリック信仰の自由を回復させ、1804年のナポレオンの戴冠式にも立ち会いました。1809年にフランスが教皇領を併合するとナポレオンを破門し、1814年まで囚われの身となりました。",
  },
  "toussaint-louverture": {
    en: "Toussaint was born enslaved on the Bréda plantation in northern Saint-Domingue around 1743 and was free by 1776, after which he rented a coffee farm worked by enslaved people. He joined the uprising of 1791 and became its greatest general, allied first with Spain and from 1794 with the French Republic, which had abolished slavery. His constitution of 1801 made him governor for life. Arrested by Bonaparte's officers in 1802, he died in a French fortress prison in 1803.",
    ja: "トゥサンは1743年ごろ、サン＝ドマング北部のブレダ農園で奴隷として生まれ、1776年までには自由の身になり、その後は奴隷が働くコーヒー農園を借りて営みました。1791年の蜂起に加わってその最大の将軍となり、はじめはスペインと、1794年からは奴隷制を廃止したフランス共和国と手を組みました。1801年に定めた憲法で、自らを終身総督としました。1802年にボナパルトの軍の将校に逮捕され、1803年にフランスの要塞の牢獄で亡くなりました。",
  },
  "dessalines": {
    en: "Dessalines was born enslaved in northern Saint-Domingue and rose to foreman in the cane fields before joining the uprising of 1791. He became Toussaint Louverture's chief lieutenant, and in November 1803 his Armée indigène beat the French at Vertières. He declared Haiti independent on 1 January 1804, then ordered the killing of most remaining white French residents. Named emperor by his generals, he was assassinated by his own officials in 1806.",
    ja: "デサリーヌはサン＝ドマング北部で奴隷として生まれ、サトウキビ畑の現場監督になったのち、1791年の蜂起に加わりました。トゥサン・ルーヴェルチュールの右腕となり、1803年11月には彼の先住民軍（アルメ・アンディジェーヌ）がヴェルティエールでフランス軍を破りました。1804年1月1日にハイチの独立を宣言すると、島に残っていたフランス系白人の大半を殺すよう命じました。将軍たちに皇帝に立てられましたが、1806年に自分の政府の者たちに暗殺されました。",
  },
  "sonthonax": {
    en: "Sonthonax, a Paris lawyer close to Brissot, was sent to Saint-Domingue in 1792 to enforce equal rights for free men of color. In June 1793, when a new governor's troops attacked Cap-Français, he promised freedom to Black men who would fight for the Republic. On 29 August he freed everyone enslaved in the North Province, for motives historians still debate. Toussaint Louverture sent him back to France in 1797.",
    ja: "ブリソに近いパリの弁護士ソントナは、1792年、自由有色人の男性に平等な権利を認める法を実施させるため、サン＝ドマングへ送られました。1793年6月、新しい総督の部隊がカップ・フランセを攻撃すると、共和国のために戦う黒人男性に自由を約束しました。8月29日には北部州のすべての奴隷を解放しましたが、その動機については今も歴史家の意見が分かれています。1797年、トゥサン・ルーヴェルチュールは彼をフランスへ送り返しました。",
  },
  "belley": {
    en: "By his own account Belley was born on Gorée, off West Africa, in 1746 or 1747, and sold into slavery as a child. In Saint-Domingue he bought his freedom and worked as a wigmaker. Elected for the colony in 1793, he took his seat in February 1794, the day before the Convention abolished slavery. Arrested after returning with Bonaparte's army in 1802, he died a prisoner in France in 1805.",
    ja: "本人の申告によれば、ベレーは1746年か1747年に西アフリカ沖のゴレ島で生まれ、幼いころに奴隷商人に売られました。サン＝ドマングで自由を買い取り、かつら職人として働きました。1793年に植民地の代表に選ばれ、1794年2月、国民公会が奴隷制を廃止する前日に議席につきました。1802年にボナパルトの軍とともに島へもどったあと逮捕され、1805年にフランスで囚われたまま亡くなりました。",
  },
  "gregoire": {
    en: "Grégoire was a village priest whose prize-winning essay of 1788 blamed the condition of Jews on how Christians had treated them. As a deputy he pressed for equal rights for Jews, free people of color, and the enslaved, and he was the first priest to swear the oath to the Civil Constitution of the Clergy. France moved his remains to the Panthéon in 1989.",
    ja: "グレゴワール神父は村の司祭で、1788年に賞をとった論文で、ユダヤ人の境遇はキリスト教徒による扱いから生まれたものだと論じました。議員としてユダヤ人、自由有色人、奴隷の平等な権利を求め、聖職者民事基本法への宣誓を最初に行った司祭となりました。1989年、彼の遺骸はパンテオンに移されました。",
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
};
