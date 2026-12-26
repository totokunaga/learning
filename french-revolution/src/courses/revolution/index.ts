import type { Lesson } from "../types";
import OldRegimeLesson from "./OldRegime";
import CrisisLesson from "./Crisis";
import Summer1789Lesson from "./Summer1789";
import NewOrderLesson from "./NewOrder";
import WarLesson from "./War";
import RepublicLesson from "./Republic";
import TerrorLesson from "./Terror";
import ThermidorLesson from "./Thermidor";
import BonaparteLesson from "./Bonaparte";
import RightsLesson from "./Rights";

export const lessons = [
  {
    id: "old-regime",
    title: { en: "France before 1789", ja: "1789年より前のフランス" },
    tagline: { en: "Three estates, one king, and a map full of exceptions", ja: "3つの身分と1人の国王、そして例外だらけの地図" },
    icon: "👑",
    Body: OldRegimeLesson,
    interview: [
      {
        lenses: ["cause", "perspective"],
        question: {
          en: "Some nobles paid taxes before 1789. Why did so many commoners still see the tax system as unfair?",
          ja: "1789年より前にも、税を払う貴族はいました。それでも多くの平民が税のしくみを不公平だと感じたのはなぜですか？",
        },
        short: {
          en: "Because the biggest direct tax, the taille, fell almost entirely on commoners, while nobles and clergy were exempt from it by law. What you paid depended on your rank and your province, not only on your wealth.",
          ja: "いちばん大きな直接税であるタイユを払うのはほぼ平民だけで、貴族と聖職者は法律でこの税を免除されていたからです。払う額は財産だけでなく、身分と住んでいる州で変わりました。",
        },
        answer: {
          en: "Nobles did pay the newer taxes, the capitation from 1695 and the vingtième from 1749, but they were often assessed lightly. The clergy voted the crown a lump sum, the don gratuit, instead of paying ordinary taxes.\n\nPeasants carried the rest. On top of the taille they paid the tithe to the Church, dues to their lord, and the salt tax, the gabelle, whose rate changed sharply from one province to the next. A rich commoner could escape by buying an office that made him noble, so privilege looked like something for sale.",
          ja: "貴族も、1695年に始まったカピタシオン（人頭税）や1749年に始まったヴァンティエーム（20分の1税）といった新しい税は払っていましたが、軽く見積もられることがよくありました。聖職者はふつうの税を払うかわりに、ドン・グラテュイ（無償の献金）とよばれるまとまった額を国王に納めていました。\n\n残りの負担は農民が背負いました。農民はタイユのほかに、教会に十分の一税を、領主に地代を、さらに塩の税であるガベルを払いました。ガベルの税率は州ごとに大きくちがいました。豊かな平民は、貴族になれる官職を買って税からのがれることができたので、特権はお金で買えるもののように見えました。",
        },
      },
      {
        lenses: ["change", "evidence"],
        question: {
          en: "Historians call France before 1789 the \"Old Regime\". Who first used that name, and what does using it lead us to assume?",
          ja: "歴史家は1789年より前のフランスを「旧体制（アンシャン・レジーム）」とよびます。この名前を最初に使ったのはだれですか？また、この名前を使うと、私たちはどんなことを思いこみやすくなるでしょう？",
        },
        short: {
          en: "The revolutionaries themselves started calling it the ancien régime in 1789 and 1790, to name the order they were tearing down. The name makes old France look like one fixed system that had to end, which hides how much it was already changing.",
          ja: "1789年から1790年ごろ、革命を起こした人々自身が、自分たちがこわそうとしている秩序を「アンシャン・レジーム」とよびはじめました。この名前を使うと、昔のフランスが終わるしかない1つの固まったしくみに見えてしまい、すでにどれほど変わりつつあったかが見えにくくなります。",
        },
        answer: {
          en: "A label invented by one side of a conflict carries that side's judgment. To the deputies of 1789, everything before them was old and finished.\n\nIn 1856 Alexis de Tocqueville argued in The Old Regime and the Revolution that the Revolution continued much of what the monarchy had begun, above all a strong central government run from Paris. Ministers before 1789 had also tried to tax nobles and to free the grain trade. The name Old Regime is still useful, but it is a revolutionary's word, not a neutral one.",
          ja: "対立する片方が作った呼び名には、その側の評価がふくまれています。1789年の議員たちにとって、自分たちより前のものはすべて古く、終わったものでした。\n\n1856年、アレクシ・ド・トクヴィルは『旧体制と大革命』で、革命は王政が始めたことの多くを引きついだと論じました。とくに、パリから国を動かす強い中央政府です。また、1789年より前の大臣たちも、貴族に税をかけたり、穀物の取引を自由にしたりしようとしていました。旧体制という言葉は今も便利ですが、中立な言葉ではなく、革命家の言葉です。",
        },
      },
    ],
  },
  {
    id: "crisis",
    title: { en: "The road to 1789", ja: "1789年への道" },
    tagline: { en: "Debt, bread, and a summons the king could not take back", ja: "借金とパン、そして国王が取り消せなかった召集" },
    icon: "🍞",
    Body: CrisisLesson,
    interview: [
      {
        lenses: ["cause"],
        question: {
          en: "No king had called the Estates-General since 1614. Why did Louis XVI agree in 1788 to call it?",
          ja: "1614年以来、全国三部会を召集した国王はいませんでした。1788年、ルイ16世が召集に同意したのはなぜですか？",
        },
        short: {
          en: "Because the crown was close to bankruptcy, and the nobles and the law courts refused to approve new taxes unless the nation consented to them. The Estates-General was the only body that could claim to speak for the nation.",
          ja: "王室の財政が破産寸前で、貴族や高等法院が、国民の同意がなければ新しい税は認めないと拒んだからです。国民の代表を名のれる集まりは、全国三部会しかありませんでした。",
        },
        answer: {
          en: "France had borrowed heavily to fight Britain in the American War of Independence, and by 1788 payments on the debt took about half of the crown's spending. In 1787 the controller-general Calonne asked an Assembly of Notables to accept a land tax that nobles would pay too, and they refused.\n\nThe Parlement of Paris, the highest law court, then declared that only the Estates-General could consent to new taxes. In August 1788 the treasury began paying part of what it owed in notes instead of cash, and Louis XVI set the meeting for May 1789. Once called, it could not easily be sent home.",
          ja: "フランスはアメリカ独立戦争でイギリスと戦うために多くのお金を借りていて、1788年には借金の支払いが王室の支出のおよそ半分を占めていました。1787年、財務総監カロンヌは名士会を開き、貴族も払う土地税を認めるよう求めましたが、名士たちは拒みました。\n\nすると最高の法廷であるパリ高等法院が、新しい税に同意できるのは全国三部会だけだと宣言しました。1788年8月に国庫は支払いの一部を現金ではなく手形で払いはじめ、ルイ16世は1789年5月に三部会を開くと決めました。いったん召集すると、かんたんには解散させられませんでした。",
        },
      },
      {
        lenses: ["cause", "perspective"],
        question: {
          en: "The harvest of 1788 failed, and in July 1789 bread in Paris reached its highest price since the reign of Louis XIV. How can a bad harvest help bring about a revolution without being its cause?",
          ja: "1788年の収穫は不作で、パリのパンの値段は1789年7月に、ルイ14世の時代以来もっとも高くなりました。不作は革命の原因そのものではないのに、どうやって革命を後押しできたのでしょう？",
        },
        short: {
          en: "A bad harvest does not create new political ideas, but this one made millions of people hungry and angry just as the political crisis peaked. Hunger turned a quarrel among the elite into a movement in the streets.",
          ja: "不作が新しい政治の考えを生むわけではありませんが、この不作は、政治の危機がいちばん高まった時期に、何百万もの人々を飢えさせ、怒らせました。飢えによって、社会の上に立つ人々の争いが、街頭の運動に変わったのです。",
        },
        answer: {
          en: "A hailstorm on 13 July 1788 flattened crops across northern France, and the winter that followed was bitterly cold. Working families in Paris already spent nearly half their income on bread. By the spring of 1789 prices had risen further, so money for anything else vanished and workshops lost their customers.\n\nPeople blamed hoarders and grain merchants, and bread riots broke out across the country. The same months saw elections and the writing of grievance lists, so hungry people were also being asked what was wrong with France. The crisis over taxes and the crisis over bread fed each other.",
          ja: "1788年7月13日のひょうの嵐で、フランス北部の作物はなぎ倒され、続く冬はひどく寒くなりました。パリの働く家族は、もともと収入の半分近くをパンに使っていました。1789年の春にはさらに値上がりしたので、ほかのものを買うお金はなくなり、職人の店からも客が消えました。\n\n人々は穀物を買いだめする人や穀物商を責め、国中でパンをめぐる暴動を起こしました。同じ時期に三部会の選挙と陳情書の作成があったので、飢えた人々は「フランスのどこがまちがっているか」を問われてもいました。税の危機とパンの危機は、たがいを大きくしていきました。",
        },
      },
    ],
  },
  {
    id: "summer-1789",
    title: { en: "The summer of 1789", ja: "1789年の夏" },
    tagline: { en: "From an oath on a tennis court to the rights of man", ja: "球戯場の誓いから人権宣言まで" },
    icon: "🏰",
    Body: Summer1789Lesson,
    interview: [
      {
        lenses: ["significance"],
        question: {
          en: "Only seven prisoners were inside the Bastille when it fell on 14 July 1789. Why did its fall still matter so much?",
          ja: "1789年7月14日にバスティーユが陥落したとき、中にいた囚人は7人だけでした。それでもこの出来事がそれほど大きな意味を持ったのはなぜですか？",
        },
        short: {
          en: "Because the people of Paris had beaten the king's soldiers, and the king backed down instead of crushing them. The Bastille also stood for the king's power to jail people without trial, so its fall became the Revolution's founding image.",
          ja: "パリの人々が国王の兵に勝ち、国王が武力でおさえこまずに引き下がったからです。バスティーユは裁判なしで人を閉じこめる王の力の象徴でもあったので、その陥落は革命の始まりを表す場面になりました。",
        },
        answer: {
          en: "The crowd went to the Bastille for gunpowder, because royal troops were gathering around Paris and the king had just dismissed Necker, the popular finance minister. Around a hundred attackers died, and the governor, de Launay, was killed.\n\nWhat followed mattered most. On 15 July Louis XVI told the Assembly he would pull back the troops. He recalled Necker, and on 17 July he came to Paris and pinned on the cockade of the new Paris militia. Accounts differ on its colors that day. Violence by ordinary people had saved the Assembly, a lesson both sides remembered.",
          ja: "群衆がバスティーユに向かったのは、火薬を手に入れるためでした。国王の軍隊がパリのまわりに集まり、人気のあった財務長官ネッケルを国王が辞めさせたばかりだったからです。攻めた側では約100人が死に、要塞の司令官ド・ローネーも殺されました。\n\n大事なのはその後です。7月15日、ルイ16世は議会に軍を引き上げると伝えました。さらにネッケルを呼びもどし、7月17日にはパリに来て、新しいパリ民兵の帽章を身につけました。その日の帽章の色については、記録によって説明がちがいます。ふつうの人々の暴力が議会を救ったということを、どちらの側も忘れませんでした。",
        },
      },
      {
        lenses: ["perspective", "evidence"],
        question: {
          en: "On the night of 4 August 1789, nobles in the National Assembly gave up their own privileges. Were they acting from idealism or from fear?",
          ja: "1789年8月4日の夜、国民議会の貴族たちは自分たちの特権を手放しました。彼らを動かしたのは理想でしょうか、それとも恐れでしょうか？",
        },
        short: {
          en: "Both, and historians weigh the two differently. In the Great Fear, peasants were burning the records of their dues across the countryside, and deputies saw that giving up privileges was the fastest way to restore order.",
          ja: "どちらもあてはまり、どちらを重く見るかは歴史家によってちがいます。「大恐怖」のさなか、農民は各地で領主への地代の記録を燃やしており、議員たちは、特権を手放すのが秩序を取りもどすいちばんの近道だと考えました。",
        },
        answer: {
          en: "From late July, rumors that nobles had hired brigands to destroy the harvest spread from village to village, and peasants attacked manor houses. The motions on 4 August came from two liberal nobles, the Vicomte de Noailles and the Duc d'Aiguillon, and speakers then competed to give up more.\n\nThe decrees written over the next week were less generous than the night had been. Personal servitude ended at once, but most dues on land had to be bought back from the lord. They were abolished without payment only in July 1793.",
          ja: "7月の終わりから、貴族が盗賊をやとって作物をだめにしようとしているといううわさが村から村へ広まり、農民は領主の館をおそいました。8月4日の提案をしたのは、自由主義的な2人の貴族、ノアイユ子爵とエギュイヨン公でした。そのあと発言者たちは、競うように特権を手放していきました。\n\nけれども、翌週に書かれた法令は、その夜ほど気前のよいものではありませんでした。人に対する隷属はすぐに廃止されましたが、土地にかかる地代の多くは、領主から買いもどさなければなりませんでした。地代が支払いなしで廃止されたのは、1793年7月になってからです。",
        },
      },
    ],
  },
  {
    id: "new-order",
    title: { en: "Remaking France, 1789–1791", ja: "フランスを作り直す（1789〜1791年）" },
    tagline: { en: "New maps, a new Church, and a king who ran", ja: "新しい地図、新しい教会、そして逃げた国王" },
    icon: "🗺️",
    Body: NewOrderLesson,
    interview: [
      {
        lenses: ["cause", "change"],
        question: {
          en: "Why did the National Assembly replace France's old provinces with 83 departments of roughly equal size?",
          ja: "国民議会が、フランスの古い州を、ほぼ同じ大きさの83の県に置きかえたのはなぜですか？",
        },
        short: {
          en: "Because each province had its own laws, taxes, and privileges, and the deputies wanted one nation where the same rules held everywhere. The departments were drawn to be roughly equal in size, each with a main town that everyone in it could reach.",
          ja: "州ごとに法律も税も特権もちがっていて、議員たちは、どこでも同じ決まりが通じる1つの国民をつくりたかったからです。県はほぼ同じ大きさに区切られ、どの住民も行ける距離に県の中心の町が置かれました。",
        },
        answer: {
          en: "Brittany, Languedoc, and other provinces had their own estates and charters, and on the old map, separate districts for justice, taxes, and the Church also overlapped one another. The Assembly swept all of it away, and the law of February 1790 created 83 departments.\n\nMost departments were named after rivers, mountains, or coasts, such as Seine-Inférieure or Hautes-Pyrénées, rather than after historic regions. The names were meant to put loyalty to the nation in place of loyalty to a province. Most of today's departments still follow the lines drawn in 1790.",
          ja: "ブルターニュやラングドックなどの州には、独自の議会や特許状がありました。そのうえ古い地図では、裁判、税、教会の区域がそれぞれ別々に重なり合っていました。議会はそれをすべて取りはらい、1790年2月の法律で83の県をつくりました。\n\n県の多くは、歴史のある地方の名前ではなく、セーヌ＝アンフェリウールやオート＝ピレネーのように、川や山、海岸の名前をつけられました。名前を変えることで、州への忠誠のかわりに国民への忠誠をもたせようとしたのです。今の県の多くも、1790年に引かれた線にそっています。",
        },
      },
      {
        lenses: ["significance", "perspective"],
        question: {
          en: "The royal family's flight to Varennes in June 1791 failed. How did one failed escape change what French people thought about the monarchy?",
          ja: "1791年6月、国王一家のヴァレンヌへの逃亡は失敗しました。この1度の失敗した逃亡は、王政についての人々の考えをどう変えたのでしょう？",
        },
        short: {
          en: "It showed that Louis XVI did not accept the Revolution, so a constitution built on his loyalty began to look like a fiction. For the first time, crowds in Paris openly demanded a republic.",
          ja: "ルイ16世が革命を受け入れていないことがはっきりし、国王の忠誠を前提にした憲法が作り話のように見えはじめました。パリでは初めて、群衆がおおっぴらに共和政を求めました。",
        },
        answer: {
          en: "The family left the Tuileries on the night of 20 June 1791, heading for loyal troops near the eastern border. A postmaster, Drouet, recognized the king at Sainte-Menehould, and the family was stopped at Varennes. Louis had left behind a declaration that condemned much of the Revolution's work.\n\nThe Assembly claimed the king had been kidnapped, because it needed him for the new constitution. On 17 July, the National Guard under Lafayette fired on a crowd that was signing a petition against the king at the Champ de Mars, and between about a dozen and 50 people were killed. The split between constitutional monarchists and republicans never closed.",
          ja: "一家は1791年6月20日の夜にテュイルリー宮殿を出て、東の国境近くにいる王に忠実な軍のもとへ向かいました。サント＝ムヌーで宿駅長のドルーエが国王に気づき、一家はヴァレンヌで止められました。ルイは、革命のしたことの多くを非難する宣言を残していました。\n\n議会は、新しい憲法に国王が必要だったので、国王は誘拐されたのだと言い張りました。7月17日、シャン・ド・マルスでは群衆が国王に反対する請願に署名していました。そこへラファイエットのひきいる国民衛兵が発砲し、十数人から約50人が死にました。立憲君主派と共和派の分裂は、二度とうまりませんでした。",
        },
      },
    ],
  },
  {
    id: "war",
    title: { en: "War and the fall of the king", ja: "戦争と王政の崩壊" },
    tagline: { en: "1792: a war meant to spread liberty brings down the throne", ja: "1792年、自由を広めるはずの戦争が王座をたおす" },
    icon: "⚔️",
    Body: WarLesson,
    interview: [
      {
        lenses: ["cause", "perspective"],
        question: {
          en: "In April 1792, both the Girondin deputies and Louis XVI wanted war with Austria. What did each side hope to gain from it?",
          ja: "1792年4月、ジロンド派の議員たちもルイ16世も、オーストリアとの戦争を望んでいました。それぞれは戦争で何を得ようとしていたのでしょう？",
        },
        short: {
          en: "The Girondins, led by Brissot, hoped a war would carry liberty abroad and expose traitors at home. Louis XVI and Marie Antoinette hoped a quick French defeat would let foreign armies restore the king's power.",
          ja: "ブリソをはじめとするジロンド派は、戦争によって自由を外国に広め、国内の裏切り者をあぶり出せると考えました。ルイ16世とマリー・アントワネットは、フランスがすぐに負ければ、外国の軍が国王の力を取りもどしてくれると期待しました。",
        },
        answer: {
          en: "The Assembly declared war on 20 April 1792. Émigré nobles were gathering at Koblenz, and Austria and Prussia had warned France in the Declaration of Pillnitz, so many deputies thought war was coming anyway. One of the few who opposed it was Robespierre, who warned that no one loves armed missionaries.\n\nThe war went badly at first, and that sank the king. Every defeat looked like treason, and the queen really was sending military information to Vienna. The war Brissot started made a republic more likely and brought the Revolution its harshest years.",
          ja: "議会は1792年4月20日に宣戦しました。亡命貴族はコブレンツに集まり、オーストリアとプロイセンはピルニッツ宣言でフランスに警告していたので、多くの議員はどのみち戦争は来ると考えていました。反対した数少ない1人がロベスピエールで、「武装した宣教師を好む者はいない」と警告しました。\n\n戦争は初め負け続きで、それが国王を追いつめました。負けるたびに裏切りがあったように見え、実際に王妃は軍の情報をウィーンに送っていました。ブリソが始めた戦争は、共和政が生まれる見こみを高め、革命でいちばん厳しい時代を招きました。",
        },
      },
      {
        lenses: ["cause", "ethics"],
        question: {
          en: "In early September 1792, crowds in Paris killed more than a thousand prisoners. What fears drove the September Massacres, and does explaining them excuse them?",
          ja: "1792年9月の初め、パリの群衆は1000人をこえる囚人を殺しました。この九月虐殺を引き起こした恐れは何でしたか？また、理由を説明することは、殺害を許すことになるでしょうか？",
        },
        short: {
          en: "As Prussian troops took Longwy and besieged Verdun, Parisians feared that the prisoners would break out and join the enemy once volunteers left for the front. Explaining that fear helps us understand the killings, but it does not make killing unarmed prisoners right.",
          ja: "プロイセン軍がロンウィを落としてヴェルダンにせまるなか、パリの人々は、義勇兵が前線へ出発したあとに囚人が脱獄して敵に加わるのではないかと恐れました。この恐れを説明すれば殺害を理解する助けにはなりますが、武器を持たない囚人を殺すことが正しくなるわけではありません。",
        },
        answer: {
          en: "The Brunswick Manifesto, published in Paris in early August, threatened the city with destruction if the royal family was harmed. After the attack on the Tuileries on 10 August, the prisons filled with priests and suspected royalists. The killings began on 2 September, when news reached Paris that Verdun, the last fortress on the road to the city, was under siege. Verdun surrendered that same day.\n\nBetween 2 and 6 September, makeshift courts in the prisons judged prisoners in minutes, and somewhere between 1,100 and 1,400 people were killed, most of them ordinary criminals. A historian's job is to explain why people acted, and that is different from excusing them. Explaining the massacres also shows why later leaders wanted the state, not crowds, to control punishment.",
          ja: "8月初めにパリで公表されたブラウンシュヴァイク宣言は、国王一家に危害が加えられればパリを破壊すると脅していました。8月10日のテュイルリー宮殿襲撃のあと、牢獄は司祭や王党派と疑われた人々でいっぱいになりました。殺害が始まったのは9月2日、パリへの道にある最後の要塞ヴェルダンが包囲されたという知らせが届いた日です。ヴェルダンはその日のうちに降伏しました。\n\n9月2日から6日まで、牢獄の中の急ごしらえの法廷が数分で囚人を裁き、1100人から1400人ほどが殺されました。そのほとんどはふつうの犯罪者でした。歴史家の仕事は、人々がなぜそう行動したのかを説明することです。それは、許すこととは別のことです。九月虐殺を説明すると、のちの指導者たちが、罰を群衆ではなく国家の手におさめようとした理由も見えてきます。",
        },
      },
    ],
  },
  {
    id: "republic",
    title: { en: "The Republic and the king's trial", ja: "共和政と国王裁判" },
    tagline: { en: "1792–1793: a new calendar, a vote on a king's life, and a split Convention", ja: "1792〜1793年、新しい暦、国王の命をめぐる投票、そして分裂する国民公会" },
    icon: "🗳️",
    Body: RepublicLesson,
    interview: [
      {
        lenses: ["evidence"],
        question: {
          en: "Each deputy in the Convention stated his vote on Louis XVI's sentence aloud, one at a time. What can the record of that vote tell historians, and what can't it tell them?",
          ja: "国民公会の議員は、ルイ16世の刑についての票を1人ずつ声に出して述べました。この投票の記録から歴史家にわかることは何で、わからないことは何でしょう？",
        },
        short: {
          en: "It shows how every deputy voted, so historians can map who chose death and who chose detention, and how narrow the majority for death was. It can't show why each one voted as he did, because belief, party loyalty, and fear of the crowd in the galleries leave the same mark on a list.",
          ja: "どの議員がどう投票したかがわかるので、だれが死刑を選び、だれが拘禁を選んだか、そして死刑の多数がどれほどわずかだったかを、はっきりたどることができます。けれども、信念も党派への忠誠も傍聴席の群衆への恐れも名簿の上では同じ1票になるので、なぜそう投票したかはわかりません。",
        },
        answer: {
          en: "The voting ran from 16 to 17 January 1793 and took more than a day. Of 721 deputies who voted, 361 chose death with no conditions, exactly the majority needed. The Convention announced 387 for death against 334, because it also counted 26 deputies who asked for a debate on delaying the sentence. A last roll call on a reprieve ran through the night of 19–20 January and failed, and Louis XVI was guillotined on 21 January.\n\nHistorians have compared the votes with each deputy's region, profession, and later career. They find patterns, such as Paris deputies voting for death, but a pattern is not a motive. Speeches and letters help, but men wrote them knowing they could be used against them.",
          ja: "投票は1793年1月16日から17日まで、1日以上続きました。投票した721人のうち、条件をつけずに死刑を選んだのは361人で、過半数にちょうど届く数でした。国民公会は、執行を遅らせるかどうかの議論を求めた26人も数に入れて、死刑387票、反対334票と発表しました。最後に、執行を猶予するかどうかの点呼投票が1月19日の夜から20日にかけて行われましたが、これも否決され、ルイ16世は1月21日にギロチンで処刑されました。\n\n歴史家は、票を議員の出身地や職業、その後の経歴とくらべてきました。たとえばパリ選出の議員は死刑に投票したといった傾向は見つかりますが、傾向は動機ではありません。演説や手紙も手がかりになりますが、書いた人は、それがいつか自分に不利に使われうると知っていました。",
        },
      },
      {
        lenses: ["cause"],
        question: {
          en: "Why did the Montagnards and the Paris sans-culottes drive the Girondin deputies out of the Convention on 2 June 1793?",
          ja: "1793年6月2日、山岳派とパリのサン・キュロットがジロンド派の議員を国民公会から追い出したのはなぜですか？",
        },
        short: {
          en: "Because the Girondins were blamed for military defeats and soaring prices, and they had attacked the Paris radicals who backed the Montagnards. When armed National Guards surrounded the Convention, the deputies voted to arrest 29 Girondin deputies.",
          ja: "ジロンド派は戦争の敗北と物価の高騰の責任を問われ、しかも山岳派を支えるパリの急進派を攻撃していたからです。武装した国民衛兵が国民公会を取りかこむと、議員たちはジロンド派議員29人の逮捕を可決しました。",
        },
        answer: {
          en: "In the spring of 1793 the armies lost Belgium, and General Dumouriez, a Girondin ally, went over to the Austrians in April. The Vendée rose in March. The assignat, the paper money, kept losing value, and the sans-culottes demanded a ceiling on grain prices, which most Girondins opposed.\n\nThe Girondins hit back at Paris. They had Marat put on trial, and a commission they set up arrested the radical journalist Hébert. The sections answered with an insurrection, and on 2 June the deputies voted the arrests with cannon pointed at the hall. Several departments rose in revolt against Paris that summer.",
          ja: "1793年の春、軍はベルギーを失い、ジロンド派と近かったデュムリエ将軍は4月にオーストリア側へ寝返りました。3月にはヴァンデで反乱が起きました。紙幣のアシニャは価値を下げつづけ、サン・キュロットは穀物の最高価格を決めるよう求めましたが、ジロンド派の多くは反対しました。\n\nジロンド派はパリに反撃しました。マラを裁判にかけ、自分たちが作った委員会で急進派の記者エベールを逮捕させました。パリのセクションは蜂起でこたえ、6月2日、議員たちは議場に大砲を向けられながら逮捕を可決しました。その夏、いくつもの県がパリに対して反乱を起こしました。",
        },
      },
    ],
  },
  {
    id: "terror",
    title: { en: "The Terror", ja: "恐怖政治" },
    tagline: { en: "1793–1794: emergency government, the guillotine, and the fall of Robespierre", ja: "1793〜1794年、非常時の政府、ギロチン、そしてロベスピエールの失脚" },
    icon: "⛓️",
    Body: TerrorLesson,
    interview: [
      {
        lenses: ["cause", "perspective"],
        question: {
          en: "Historians still argue about what caused the Terror. Was it mainly a response to war and civil war, or did it grow out of revolutionary ideas?",
          ja: "恐怖政治の原因については、今も歴史家のあいだで議論があります。おもに戦争と内戦への対応だったのでしょうか？それとも、革命の考え方そのものから生まれたのでしょうか？",
        },
        short: {
          en: "Both views have strong evidence, and most historians now combine them. War, invasion, and revolts created the emergency, but the belief that the Republic was full of hidden enemies shaped how harshly it answered.",
          ja: "どちらの見方にも強い根拠があり、今では両方を組み合わせる歴史家が多くなっています。戦争と侵略と反乱が非常事態を生みましたが、共和国には隠れた敵がたくさんいるという考えが、どれほど厳しく対応するかを左右しました。",
        },
        answer: {
          en: "The older view, often called the thesis of circumstances, points to the map. In 1935 Donald Greer counted about 17,000 official death sentences and found that most came from the regions of civil war, the Vendée in the west and the area around Lyon and Toulon in the southeast. Regions far from the fighting saw very few.\n\nFrom the 1970s, François Furet and others argued that the language of the Revolution itself, with its single will of the people and its search for traitors, pushed toward terror. The Great Terror in Paris in June and July 1794 came after the armies had started winning, which is hard to explain by circumstances alone.",
          ja: "古くからの見方は「状況説」とよばれ、地図に注目します。1935年、ドナルド・グリアは約1万7000件の正式な死刑判決を数え、その大部分が内戦の地域、つまり西部のヴァンデと、南東部のリヨンやトゥーロンのあたりで出されたことを示しました。戦いから遠い地域では、死刑はごくわずかでした。\n\n1970年代からは、フランソワ・フュレたちが、人民の意志はただ1つだとして裏切り者を探しつづける革命の言葉そのものが、恐怖政治へ向かわせたと論じました。1794年6月と7月のパリでの「大恐怖政治」は、軍が勝ちはじめたあとに起きていて、状況だけでは説明しにくいのです。",
        },
      },
      {
        lenses: ["ethics", "perspective"],
        question: {
          en: "In February 1794 Robespierre told the Convention that virtue without terror is powerless and terror without virtue is disastrous. How should we judge a leader who believed cruelty was needed to protect liberty?",
          ja: "1794年2月、ロベスピエールは国民公会で、恐怖なき徳は無力であり、徳なき恐怖は災いであると語りました。自由を守るために残酷さが必要だと信じた指導者を、私たちはどう評価すればよいでしょう？",
        },
        short: {
          en: "We can understand his reasoning, a republic at war against real enemies, and still judge that it ended in killing people for their opinions. The Law of 22 Prairial, which took away the accused's right to a defense lawyer, shows the protection of liberty destroying liberty.",
          ja: "本物の敵と戦争をしている共和国という彼の理屈は理解できますが、それが意見のちがいで人を殺すことに行きついたと判断することもできます。被告から弁護人をつける権利をうばった「プレリアル22日法」は、自由を守るはずのものが自由をこわしていくようすを示しています。",
        },
        answer: {
          en: "Robespierre was not a hypocrite. He had argued against the death penalty in 1791, and he believed a republic needed citizens who put the common good first. In wartime he decided that the enemies of that republic had no claim on its protection.\n\nThe Law of 22 Prairial, passed on 10 June 1794, let the Revolutionary Tribunal convict on moral proof alone, with death as its only penalty. Executions in Paris soared. Deputies who feared they would be next turned on Robespierre, and he was guillotined on 28 July 1794, 10 Thermidor Year II. Judging him means holding both facts, his ideals and what his government did.",
          ja: "ロベスピエールは偽善者ではありませんでした。1791年には死刑に反対する演説をしていて、共和国には公共の利益を第一に考える市民が必要だと信じていました。戦争が続くなかで、彼は、共和国の敵には共和国に守ってもらう資格はないと考えるようになりました。\n\n1794年6月10日に成立したプレリアル22日法は、革命裁判所が道徳的な確信だけで有罪にできるようにし、刑罰は死刑だけになりました。パリでの処刑は急に増えました。次は自分の番だと恐れた議員たちがロベスピエールにそむき、彼は1794年7月28日、共和暦2年テルミドール10日にギロチンで処刑されました。彼を評価するには、その理想と、彼の政府がしたことの両方を見なければなりません。",
        },
      },
    ],
  },
  {
    id: "thermidor",
    title: { en: "After the Terror, 1794–1799", ja: "恐怖政治のあと（1794〜1799年）" },
    tagline: { en: "Thermidor, the Directory, and a republic that kept staging coups", ja: "テルミドール、総裁政府、そしてクーデタをくり返す共和国" },
    icon: "🏛️",
    Body: ThermidorLesson,
    interview: [
      {
        lenses: ["cause"],
        question: {
          en: "The Directory was designed to prevent both a dictator and rule by the crowd. Why did it come to rely more and more on the army?",
          ja: "総裁政府は、独裁者も群衆による支配も生まないように作られました。それなのに、だんだん軍にたよるようになったのはなぜですか？",
        },
        short: {
          en: "Because elections kept producing majorities its leaders feared, royalists in 1797 and radicals in 1798, and each time the Directors used soldiers or purges to cancel the results. Each coup left the government more dependent on generals, until one of them, Bonaparte, took over.",
          ja: "1797年には王党派、1798年には急進派と、選挙のたびに指導者たちが恐れる勢力が多数を取り、総裁たちは兵士や議員の追放によってその結果を取り消したからです。クーデタのたびに政府はますます将軍たちにたよるようになり、ついにその1人であるボナパルトが権力をにぎりました。",
        },
        answer: {
          en: "The Constitution of Year III, from 1795, split power between five Directors and two councils, and gave the vote mainly to men who paid taxes. In October 1795 the Convention had already used troops, including the young Bonaparte, to put down a royalist rising in Paris.\n\nIn September 1797, 18 Fructidor Year V, the Directors used the army to throw out royalist deputies, and in May 1798 they refused to seat many newly elected radicals. The government survived by breaking its own rules, so by 1799 the politician Sieyès went looking for a general to change the constitution.",
          ja: "1795年の共和暦3年憲法は、権力を5人の総裁と2つの議会に分け、選挙権をおもに税を払う男性にあたえました。1795年10月には、国民公会がすでに軍隊を使ってパリの王党派の蜂起をおさえていて、若いボナパルトもそこに加わった1人でした。\n\n1797年9月、共和暦5年フリュクティドール18日、総裁たちは軍を使って王党派の議員を追い出しました。1798年5月には、新しく選ばれた急進派の多くを議員として認めませんでした。政府は自分のルールを破ることで生きのびていたので、1799年には政治家シエイエスが、憲法を変えるのに手を貸す将軍を探しはじめました。",
        },
      },
      {
        lenses: ["change", "perspective"],
        question: {
          en: "Imagine a sans-culotte, a working man in a Paris neighborhood. What changed for him between the summer of 1793 and the summer of 1795?",
          ja: "パリの下町で働くサン・キュロットの1人を想像してください。1793年の夏から1795年の夏までに、彼にとって何が変わったでしょう？",
        },
        short: {
          en: "In 1793 the sans-culottes helped steer the Revolution and won a ceiling on bread prices. But by 1795 price controls were gone, food was scarce, and the army had crushed their last uprisings.",
          ja: "1793年、サン・キュロットは革命の行方を動かし、パンの価格の上限を勝ち取りました。ところが1795年には価格の統制はなくなり、食べ物は足りず、彼らの最後の蜂起は軍につぶされていました。",
        },
        answer: {
          en: "In September 1793 the Convention passed the General Maximum, which capped the price of grain and many other goods, and the neighborhood assemblies, called sections, met almost daily. After Thermidor the new leaders closed the Jacobin Club and ended the Maximum in December 1794, just before a freezing winter.\n\nPrices shot up and people starved. In April and May 1795, crowds in the risings of Germinal and Prairial marched on the Convention shouting for bread and the Constitution of 1793. Troops then disarmed the Faubourg Saint-Antoine, and the sans-culottes never again moved the Revolution.",
          ja: "1793年9月、国民公会は一般最高価格令を可決し、穀物などたくさんの品物の値段に上限を決めました。セクションとよばれる地区の集会は、ほとんど毎日開かれていました。テルミドールのあと、新しい指導者たちはジャコバン・クラブを閉鎖し、1794年12月には最高価格令を廃止しました。そのすぐあとに、こごえるような冬が来ました。\n\n物価ははね上がり、人々は飢えました。1795年4月と5月のジェルミナールとプレリアルの蜂起では、人々がパンと1793年憲法を求めて叫びながら国民公会に押しかけました。そのあと軍がフォーブール・サン＝タントワーヌの武器を取り上げ、サン・キュロットが革命を動かすことは二度とありませんでした。",
        },
      },
    ],
  },
  {
    id: "bonaparte",
    title: { en: "Bonaparte takes power, 1799–1804", ja: "ボナパルトの権力掌握（1799〜1804年）" },
    tagline: { en: "A coup, a Code, and a crown: how the Revolution ended", ja: "クーデタと法典と王冠、革命はどう終わったか" },
    icon: "🦅",
    Body: BonaparteLesson,
    interview: [
      {
        lenses: ["significance", "change"],
        question: {
          en: "In December 1799 the Consuls announced, \"The Revolution is fixed on the principles that began it. It is over.\" Which of the Revolution's principles did Bonaparte keep, and which did he drop?",
          ja: "1799年12月、統領たちは「革命は、それを始めた原理の上に定まった。革命は終わった」と宣言しました。ボナパルトは革命のどの原理を残し、どれを捨てたのでしょう？",
        },
        short: {
          en: "He kept equality before the law, the end of feudal privileges, the sale of Church lands, and careers open to talent. He dropped political liberty, since elections lost their power and the press was censored, and in 1802 he restored slavery in Guadeloupe and French Guiana.",
          ja: "法の前の平等、封建的な特権の廃止、教会の土地の売却、そして才能しだいで出世できることは残しました。一方で、選挙から力をうばい、新聞を検閲して政治的な自由を捨て、1802年にはグアドループとフランス領ギアナで奴隷制を復活させました。",
        },
        answer: {
          en: "The Civil Code of 1804 wrote civil equality and private property into one set of laws for the whole country. The Concordat of 1801 made peace with the Pope while leaving the sold Church lands with their new owners, which reassured hundreds of thousands of buyers.\n\nBut in January 1800 most Paris newspapers were shut down, and the plebiscites only approved what had already been decided. The Code also made wives obey their husbands. So the gains that survived were the ones that suited property owners, and the parts that let ordinary people govern did not.",
          ja: "1804年の民法典は、市民としての平等と私有財産を、国全体に共通する1つの法律にまとめました。1801年の政教協約（コンコルダ）はローマ教皇と和解しましたが、売られた教会の土地は新しい持ち主のものとして残したので、何十万人もの買い手を安心させました。\n\nしかし1800年1月には、パリの新聞の大部分が廃刊にされ、国民投票はすでに決まったことを認めるだけになりました。民法典は、妻に夫へ従うことも求めました。つまり生き残ったのは財産を持つ人々に都合のよい成果で、ふつうの人々が政治に加わる部分は残りませんでした。",
        },
      },
      {
        lenses: ["cause", "perspective"],
        question: {
          en: "Why did so many French people accept, and even vote for, the rule of one man between 1799 and 1804, only ten years after the fall of the Bastille?",
          ja: "バスティーユ陥落からわずか10年後の1799年から1804年に、多くのフランス人が1人の男による支配を受け入れ、投票で支持までしたのはなぜですか？",
        },
        short: {
          en: "Because after ten years of war, coups, and upheaval, many valued order, safe property, and peace with the Church more than political liberty. Bonaparte promised to keep the Revolution's gains while ending its turmoil.",
          ja: "10年にわたる戦争とクーデタと混乱のあとで、多くの人が政治的な自由よりも、秩序と財産の安全、そして教会との和解を大切に思うようになったからです。ボナパルトは、革命の成果は残しながら混乱は終わらせると約束しました。",
        },
        answer: {
          en: "Peasants who had bought Church land feared a king's return would take it back, and Bonaparte promised it was safe. The Concordat let Catholics worship openly again, and the Peace of Amiens with Britain in 1802 briefly ended the wars.\n\nThe votes were real events but not free ones. In the plebiscite of 1800, Bonaparte's brother Lucien, as interior minister, roughly doubled the yes vote, and voters signed their names in public registers. Acceptance was broad, but it was shaped by fear, fatigue, and a government that counted the ballots.",
          ja: "教会の土地を買った農民は、国王がもどればそれを取り上げられると恐れていて、ボナパルトはその土地は安全だと約束しました。政教協約によってカトリック信者はふたたびおおっぴらに礼拝できるようになり、1802年のイギリスとのアミアンの和約で、戦争はいったん終わりました。\n\n投票は実際に行われましたが、自由な投票ではありませんでした。1800年の国民投票では、内務大臣だったボナパルトの弟リュシアンが賛成票をおよそ2倍に水増しし、投票者は公開の名簿に名前を書きました。多くの人が受け入れたのは確かですが、その受け入れは、恐れと疲れ、そして票を数える政府によって形づくられていました。",
        },
      },
    ],
  },
  {
    id: "rights",
    title: { en: "Whose rights?", ja: "だれのための権利か" },
    tagline: { en: "Women, Jews, and the enslaved people of Saint-Domingue put the Declaration to the test", ja: "女性、ユダヤ人、サン＝ドマングの奴隷たちが人権宣言を試す" },
    icon: "🌍",
    Body: RightsLesson,
    interview: [
      {
        lenses: ["perspective", "evidence"],
        question: {
          en: "In 1791 Olympe de Gouges published the Declaration of the Rights of Woman and of the Female Citizen. What was she pointing out by copying the 1789 Declaration so closely?",
          ja: "1791年、オランプ・ド・グージュは『女性および女性市民の権利宣言』を発表しました。1789年の人権宣言をそっくりまねることで、彼女は何を指摘したのでしょう？",
        },
        short: {
          en: "By keeping the 1789 text and changing \"man\" to \"woman\" or \"man and woman\", she showed that the Declaration's universal words had left out half the nation. Her best-known line says that if a woman has the right to mount the scaffold, she must also have the right to mount the speaker's platform.",
          ja: "1789年の文章をそのまま使い、「人（男性）」を「女性」や「男性と女性」に書きかえることで、人権宣言の普遍的な言葉が国民の半分を置き去りにしていることを示しました。いちばん有名な一節は、女性に処刑台にのぼる権利があるなら、演壇にのぼる権利もあるはずだ、というものです。",
        },
        answer: {
          en: "In French, homme means both a human being and a man. The 1789 Declaration used that word, yet the constitution of 1791 gave votes only to men. De Gouges dedicated her text to Marie Antoinette and demanded equal rights in marriage, property, and public office.\n\nThe Revolution moved the other way. In October 1793 the Convention banned women's political clubs, and de Gouges was guillotined on 3 November 1793, for a poster that offered voters a choice of government and for writings attacking the Montagnards. French women did not vote in national elections until 1945.",
          ja: "フランス語の homme は「人間」と「男性」の両方を意味します。1789年の人権宣言はこの言葉を使いましたが、1791年の憲法が選挙権をあたえたのは男性だけでした。ド・グージュは自分の文章をマリー・アントワネットにささげ、結婚、財産、公職で平等な権利を求めました。\n\n革命は逆の方向へ進みました。1793年10月、国民公会は女性の政治クラブを禁止し、ド・グージュは、有権者に政治体制を選ばせようとするポスターと、山岳派を攻撃する文章を書いたために、1793年11月3日にギロチンで処刑されました。フランスの女性が国政選挙で投票できたのは1945年になってからです。",
        },
      },
      {
        lenses: ["cause", "significance"],
        question: {
          en: "Why did the National Convention abolish slavery in all French colonies in February 1794, five years after declaring that men are born free and equal in rights?",
          ja: "人は生まれながらにして自由で権利において平等であると宣言してから5年後の1794年2月に、国民公会がすべてのフランス植民地で奴隷制を廃止したのはなぜですか？",
        },
        short: {
          en: "Because the enslaved people of Saint-Domingue had risen up in 1791, and in 1793 the commissioners there had freed them to win their help against Spanish and British invaders. Paris confirmed a freedom that the enslaved had largely won for themselves.",
          ja: "サン＝ドマングの奴隷たちが1791年に蜂起し、1793年には現地の委員たちが、スペインとイギリスの侵攻に対抗する味方にするために奴隷を解放していたからです。パリは、奴隷たち自身がほとんど勝ち取っていた自由を追認したのです。",
        },
        answer: {
          en: "Saint-Domingue, today's Haiti, was the richest colony in the world, worked by about 465,000 enslaved people, most of them born in Africa. Planters and merchants lobbied the Assembly hard, and for years it would not touch slavery. In August 1791 the enslaved rose up on the northern plain, and in August 1793 the commissioner Sonthonax proclaimed freedom in the north. On 4 February 1794, 16 Pluviôse Year II, the Convention abolished slavery everywhere.\n\nThe law did not last. Bonaparte restored slavery in Guadeloupe and French Guiana in 1802 and sent an army to Saint-Domingue, where Toussaint Louverture was captured. The army was defeated, and on 1 January 1804 Jean-Jacques Dessalines declared Haiti independent. France abolished slavery for good only in 1848.",
          ja: "今のハイチにあたるサン＝ドマングは世界でいちばん豊かな植民地で、約46万5000人の奴隷が働かされていました。その多くはアフリカで生まれた人々でした。農園主や商人は議会に強く働きかけ、議会は何年も奴隷制に手をつけませんでした。1791年8月、北部の平野で奴隷たちが蜂起し、1793年8月には委員のソントナが北部で奴隷の解放を宣言しました。1794年2月4日、共和暦2年プリュヴィオーズ16日、国民公会はすべての植民地で奴隷制を廃止しました。\n\nこの法律は長く続きませんでした。ボナパルトは1802年にグアドループとフランス領ギアナで奴隷制を復活させ、サン＝ドマングにも軍を送りました。トゥサン・ルーヴェルチュールはこの軍にとらえられましたが、軍そのものは敗れ、1804年1月1日、ジャン＝ジャック・デサリーヌがハイチの独立を宣言しました。フランスが奴隷制を最終的に廃止したのは1848年です。",
        },
      },
    ],
  },
] as const satisfies readonly Lesson[];
