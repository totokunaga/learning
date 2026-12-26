import type { AtlasEvent } from "../../../components/EventAtlas";

/**
 * The Haitian Revolution and the fight over slavery in Guadeloupe, August 1791 to January 1804,
 * on the CARIBBEAN view. Sources: Laurent Dubois, Avengers of the New World (2004) and A Colony of
 * Citizens (2004); Carolyn Fick, The Making of Haiti (1990); David Geggus, Haitian Revolutionary
 * Studies (2002); Pamphile de Lacroix, Mémoires (1819) for Toussaint's words.
 */
export const CARIBBEAN_EVENTS: readonly AtlasEvent[] = [
  {
    id: "uprising",
    date: "1791-08-22",
    at: [-72.36, 19.65],
    place: { en: "Northern Plain", ja: "北部平野" },
    title: { en: "The enslaved rise", ja: "奴隷たちの蜂起" },
    what: {
      en: "On the night of 22 August, enslaved people on the sugar estates of Acul and Limbé set fire to cane fields and mills. Within days the revolt covers the plain around Le Cap. Tradition says its leaders, Boukman among them, met a week earlier at a ceremony at Bois Caïman. Historians still debate when that ceremony happened and what took place there.",
      ja: "8月22日の夜、アキュルとランベの砂糖農園で、奴隷たちがサトウキビ畑と製糖所に火を放ちます。数日のうちに、反乱はル・カップのまわりの平野全体に広がります。言い伝えでは、ブクマンたち指導者がその1週間前にボワ・カイマンでの儀式に集まったとされます。その儀式がいつ行われ、何があったのかは、今も歴史家のあいだで議論されています。",
    },
    why: {
      en: "The Northern Plain held the biggest sugar estates in the colony. Many of the people who worked them had been born in Africa, and some had been soldiers there before they were captured. They planned and led the uprising themselves. No law from Paris had freed them, and the Assembly would not discuss slavery.",
      ja: "北部平野には、植民地でいちばん大きな砂糖農園が集まっていました。そこで働かされていた人々の多くはアフリカ生まれで、とらえられる前にアフリカで兵士だった人もいました。蜂起を計画し、率いたのは彼ら自身です。パリの法律が彼らを解放したわけではなく、議会は奴隷制を話し合おうともしませんでした。",
    },
  },
  {
    id: "sonthonax",
    date: "1793-08-29",
    at: [-72.2, 19.76],
    place: { en: "Le Cap", ja: "ル・カップ" },
    title: { en: "Freedom proclaimed in the North", ja: "北部で自由が宣言される" },
    what: {
      en: "The civil commissioner Léger-Félicité Sonthonax declares every enslaved person in the North Province free and a French citizen. His fellow commissioner Étienne Polverel does the same in the West and the South by the end of October.",
      ja: "民政委員レジェ＝フェリシテ・ソントナが、北部州のすべての奴隷は自由でありフランス市民であると宣言します。同じ委員のエティエンヌ・ポルヴェレルも、10月の終わりまでに西部と南部で同じ宣言を出します。",
    },
    why: {
      en: "Spain had taken the insurgent leaders, Toussaint among them, into its army, and a British invasion was coming. In June, in a battle in Le Cap's streets, the commissioners had already promised freedom to Black fighters who took their side. To hold the colony, the Republic needed the people who had freed themselves.",
      ja: "スペインはトゥサンをふくむ反乱の指導者たちを自国の軍に迎え入れ、イギリスの侵攻もせまっていました。6月にル・カップの街なかで戦いが起きたとき、委員たちはすでに、自分たちの側について戦う黒人に自由を約束していました。共和国が植民地を守るには、自分の力で自由になった人々の助けが必要だったのです。",
    },
  },
  {
    id: "hugues",
    date: "1794-06-02",
    at: [-61.5, 16.22],
    place: { en: "Guadeloupe", ja: "グアドループ" },
    title: { en: "The decree crosses the Atlantic", ja: "法令が大西洋をわたる" },
    what: {
      en: "Victor Hugues lands in Guadeloupe, which British troops had taken in April, carrying the decree of 4 February that abolished slavery. He frees the enslaved and arms the men. By December the British have left the island.",
      ja: "ヴィクトル・ユーグが、4月にイギリス軍に占領されていたグアドループに上陸します。持ってきたのは、奴隷制を廃止した2月4日の法令です。ユーグは奴隷を解放し、男たちに武器をわたします。12月までにイギリス軍は島を去ります。",
    },
    why: {
      en: "The new citizens became the soldiers who won the island back. Even so, Hugues ordered most of them back to the plantations to work for pay, under strict rules that punished anyone who left the plantation. They were free citizens, but not free to choose their work.",
      ja: "島を取りもどした兵士は、この新しい市民たちでした。それでもユーグは、その多くに農園へもどって報酬のために働くよう命じ、農園を離れた人を罰するきびしい規則をつくりました。彼らは自由な市民になりましたが、自分の仕事を選ぶ自由はありませんでした。",
    },
  },
  {
    id: "leclerc",
    date: "1802-02-03",
    at: [-72.2, 19.76],
    place: { en: "Le Cap", ja: "ル・カップ" },
    title: { en: "Bonaparte's army arrives", ja: "ボナパルトの軍隊が来る" },
    what: {
      en: "The fleet of General Charles Leclerc, Bonaparte's brother-in-law, arrives off Le Cap with about 17,000 soldiers in its first wave. When the French come ashore two days later, Henry Christophe, who commands the town, has set it on fire rather than hand it over.",
      ja: "ボナパルトの義弟シャルル・ルクレール将軍の艦隊が、第一陣だけで約1万7000人の兵士を乗せてル・カップの沖に着きます。2日後にフランス軍が上陸すると、町を指揮していたアンリ・クリストフは、町をわたすくらいならと火を放っていました。",
    },
    why: {
      en: "Bonaparte wanted the colony's sugar and coffee back, and Toussaint's constitution of 1801 had made him governor for life. Bonaparte's orders told Leclerc to win over the Black generals first, then disarm them and ship them out of the colony.",
      ja: "ボナパルトは植民地の砂糖とコーヒーを取りもどしたいと考えていました。しかも1801年のトゥサンの憲法は、トゥサンを終身総督と定めていました。ボナパルトの命令は、まず黒人の将軍たちを味方につけ、そのあとで武器を取り上げて植民地から送り出すよう、ルクレールに指示していました。",
    },
  },
  {
    id: "delgres",
    date: "1802-05-28",
    at: [-61.68, 16.05],
    place: { en: "Matouba", ja: "マトゥバ" },
    title: { en: "Delgrès chooses death", ja: "デルグレスは死を選ぶ" },
    what: {
      en: "Louis Delgrès, a colonel of color in the French army, makes a last stand with about 300 followers at a plantation house at Matouba, against French troops under General Antoine Richepance. When the house is overrun, they blow it up, killing themselves and many of the attackers.",
      ja: "フランス軍の有色人の大佐ルイ・デルグレスが、約300人の仲間とともにマトゥバの農園の屋敷にたてこもり、アントワーヌ・リシュパンス将軍のひきいるフランス軍と最後の戦いをします。屋敷に敵がなだれこむと、彼らは屋敷を爆破し、自分たちと多くの攻撃者の命をうばいました。",
    },
    why: {
      en: "Richepance had come to disarm Guadeloupe's Black soldiers. Delgrès and his followers believed that slavery would come next, and they were right. On 16 July, Bonaparte signed a decree in Paris restoring slavery in Guadeloupe, and the next day Richepance took citizenship away from everyone but the whites.",
      ja: "リシュパンスは、グアドループの黒人兵士から武器を取り上げるために来ていました。デルグレスたちは、その次は奴隷制だと考えていて、それは正しかったのです。7月16日、ボナパルトはパリでグアドループの奴隷制を復活させる命令に署名し、その翌日、リシュパンスは白人以外のすべての人から市民権を取り上げました。",
    },
  },
  {
    id: "toussaint",
    date: "1802-06-07",
    at: [-72.6, 19.47],
    place: { en: "near Gonaïves", ja: "ゴナイーヴ近く" },
    title: { en: "Toussaint is taken", ja: "トゥサンがとらえられる" },
    what: {
      en: "Toussaint Louverture, who had made peace with Leclerc in early May, comes to a meeting with a French general and is arrested. He is shipped to France and dies in the cold of the Fort de Joux, in the Jura mountains, on 7 April 1803.",
      ja: "5月はじめにルクレールと和平を結んでいたトゥサン・ルーヴェルチュールは、フランスの将軍との話し合いに出向き、逮捕されます。フランスへ送られ、1803年4月7日、ジュラ山地のジュー要塞の寒さのなかで亡くなりました。",
    },
    why: {
      en: "According to a French general's memoirs, Toussaint said on boarding the ship that they had cut down only the trunk of the tree of liberty, which would grow back from its roots, \"because they are deep and many\". That summer, news that slavery was back in Guadeloupe reached Saint-Domingue. From August, Black and mixed-race soldiers serving the French began to desert, and in October 1802 the generals Pétion, Clervaux, Christophe, and Dessalines changed sides.",
      ja: "あるフランスの将軍の回想録によると、トゥサンは船に乗せられるとき、自分を倒しても自由の木の幹を切っただけで、木は根からまた生えてくる、「根は深く、数が多いのだから」と言いました。その夏、グアドループで奴隷制がもどったという知らせがサン＝ドマングに届きます。8月からは、フランス軍に仕えていた黒人や混血の兵士が脱走しはじめ、1802年10月には、ペティオン、クレルヴォー、クリストフ、デサリーヌの将軍たちが寝返りました。",
    },
  },
  {
    id: "vertieres",
    date: "1803-11-18",
    at: [-72.22, 19.73],
    place: { en: "Vertières", ja: "ヴェルティエール" },
    title: { en: "The last battle", ja: "最後の戦い" },
    what: {
      en: "The Armée indigène, the army of Jean-Jacques Dessalines, storms the forts that guard Le Cap. The next day the French commander, Rochambeau, agrees to leave.",
      ja: "ジャン＝ジャック・デサリーヌの軍、「先住民軍（アルメ・アンディジェーヌ）」が、ル・カップを守るとりでを攻め落とします。翌日、フランス軍の司令官ロシャンボーは島を去ることに同意しました。",
    },
    why: {
      en: "Yellow fever had killed thousands of French soldiers, Leclerc among them, and from May 1803 a British fleet blocked the ports. But the war was won by people who had lived as free men and women for ten years and would not be enslaved again.",
      ja: "黄熱病がルクレールをふくむ何千人ものフランス兵の命をうばい、1803年5月からはイギリス艦隊が港をふさいでいました。けれども、この戦争に勝ったのは、10年のあいだ自由な男女として生き、二度と奴隷にはならないと決めていた人々でした。",
    },
  },
  {
    id: "independence",
    date: "1804-01-01",
    at: [-72.69, 19.45],
    place: { en: "Gonaïves", ja: "ゴナイーヴ" },
    title: { en: "Haiti", ja: "ハイチ" },
    what: {
      en: "At Gonaïves, Dessalines and his generals declare the colony independent under the name Haiti, from Ayiti, the island's name in the language of the Taíno who lived there before Columbus. They swear to give up France forever or die.",
      ja: "ゴナイーヴで、デサリーヌと将軍たちは植民地の独立を宣言し、国の名をハイチとします。この名は、コロンブスより前から島に住んでいたタイノの人々が、そのことばで島をアイティとよんでいたことに由来します。そして、永遠にフランスを捨てるか、さもなくば死ぬと誓いました。",
    },
    why: {
      en: "It was the first state founded by people who had freed themselves from slavery, and the second independent country in the Americas, after the United States. Its declaration was written by Dessalines's secretary, Louis Boisrond-Tonnerre.",
      ja: "これは、奴隷制から自分たちの力で抜け出した人々がつくった最初の国であり、アメリカ大陸ではアメリカ合衆国に次ぐ2番目の独立国でした。独立宣言を書いたのは、デサリーヌの秘書ルイ・ボワロン＝トネールです。",
    },
  },
];
