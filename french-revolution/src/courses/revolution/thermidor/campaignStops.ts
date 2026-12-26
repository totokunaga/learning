import type { AtlasEvent } from "../../../components/EventAtlas";

/** Bonaparte's first campaign in Italy, March 1796 to October 1797, on the EUROPE view. */
export const ITALY: readonly AtlasEvent[] = [
  {
    id: "appointed",
    date: "1796-03-02",
    at: [2.35, 48.86],
    place: { en: "Paris", ja: "パリ" },
    title: { en: "A command for a young general", ja: "若い将軍に指揮権" },
    what: {
      en: "The Directory names Napoleon Bonaparte, aged 26, commander of the Army of Italy. A week later, on 9 March, he marries Joséphine de Beauharnais.",
      ja: "総裁政府は26歳のナポレオン・ボナパルトをイタリア方面軍の司令官に任命します。1週間後の3月9日、彼はジョゼフィーヌ・ド・ボアルネと結婚します。",
    },
    why: {
      en: "Lazare Carnot, the Director who ran the war, planned the main blow against Austria across Germany. Italy was meant to pull Austrian troops away to the south. Bonaparte had won the Directors' trust in Vendémiaire.",
      ja: "戦争を担当していた総裁ラザール・カルノーは、オーストリアへの主な攻撃をドイツから行うつもりでした。イタリアは、オーストリア軍を南へ引きつけるための戦場でした。ボナパルトはヴァンデミエールの事件で総裁たちの信頼を得ていました。",
    },
  },
  {
    id: "nice",
    date: "1796-03-27",
    at: [7.27, 43.7],
    place: { en: "Nice", ja: "ニース" },
    title: { en: "An unpaid army", ja: "給料の出ない軍隊" },
    what: {
      en: "Bonaparte reaches his army's headquarters at Nice. His soldiers are short of pay, boots, and bread.",
      ja: "ボナパルトはニースの司令部に着きます。兵士たちは給料も靴もパンも足りていません。",
    },
    why: {
      en: "Nice had been French since 1793 and stood at the start of the coast road into Italy. The government had no coin to pay its troops, so the army would have to live off the lands it conquered.",
      ja: "ニースは1793年からフランス領で、イタリアへ向かう海岸の道の入り口にありました。政府には兵士に払う硬貨がなかったので、軍は征服した土地から食料やお金を取って暮らすことになりました。",
    },
  },
  {
    id: "cherasco",
    date: "1796-04-28",
    at: [7.86, 44.65],
    place: { en: "Cherasco", ja: "ケラスコ" },
    title: { en: "Piedmont leaves the war", ja: "ピエモンテが戦争から抜ける" },
    what: {
      en: "After beating the Austrians at Montenotte on 12 April, Bonaparte turns on their allies from Piedmont. Its king signs an armistice at Cherasco, and in May he gives Savoy and Nice to France.",
      ja: "4月12日にモンテノッテでオーストリア軍を破ったあと、ボナパルトはその同盟軍であるピエモンテ軍に向かいます。ピエモンテの国王はケラスコで休戦に応じ、5月にはサヴォワとニースをフランスにゆずります。",
    },
    why: {
      en: "Two allied armies guarded the mountain passes, Austria's and Piedmont's. Bonaparte struck at the point where they met, so his smaller army could fight each of them alone.",
      ja: "山の峠を守っていたのは、オーストリア軍とピエモンテ軍という2つの同盟軍でした。ボナパルトはその2つの軍のつなぎ目を攻めたので、数の少ない自分の軍でもそれぞれを別々に相手にできました。",
    },
  },
  {
    id: "milan",
    date: "1796-05-15",
    at: [9.19, 45.46],
    place: { en: "Milan", ja: "ミラノ" },
    title: { en: "Into Milan", ja: "ミラノ入城" },
    what: {
      en: "Five days after forcing the bridge at Lodi, Bonaparte enters Milan, the capital of Austrian Lombardy. He takes money and paintings from the cities of Italy and sends much of it to Paris.",
      ja: "ローディの橋を突破してから5日後、ボナパルトはオーストリア領ロンバルディアの首都ミラノに入ります。彼はイタリアの都市から金や絵画を取り上げ、その多くをパリへ送ります。",
    },
    why: {
      en: "The Directory was nearly bankrupt. Money from Italy paid the army and helped the treasury in Paris, which made the general harder for the Directors to control.",
      ja: "総裁政府は破産寸前でした。イタリアからのお金は軍の給料になり、パリの国庫も助けたので、総裁たちはこの将軍をますます押さえにくくなりました。",
    },
  },
  {
    id: "arcole",
    date: "1796-11-15",
    at: [11.28, 45.36],
    place: { en: "Arcole", ja: "アルコレ" },
    title: { en: "Three days in the marshes", ja: "沼地での3日間" },
    what: {
      en: "In the marshes east of Verona, Bonaparte fights from 15 to 17 November to stop an Austrian army marching to save Mantua.",
      ja: "ヴェローナの東の沼地で、ボナパルトは11月15日から17日まで戦い、マントヴァを救いに向かうオーストリア軍を食い止めます。",
    },
    why: {
      en: "Mantua was Austria's great fortress in northern Italy, and the French had surrounded it since the summer. Austria sent army after army down from the Alps to break the siege.",
      ja: "マントヴァは北イタリアにあるオーストリアの大きな要塞で、フランス軍は夏からここを包囲していました。オーストリアは包囲を破るため、アルプスから次々に軍を送りこみました。",
    },
  },
  {
    id: "mantua",
    date: "1797-02-02",
    at: [10.79, 45.16],
    place: { en: "Mantua", ja: "マントヴァ" },
    title: { en: "Mantua surrenders", ja: "マントヴァ降伏" },
    what: {
      en: "Two weeks after the last Austrian relief army is beaten at Rivoli, on 14 and 15 January, Mantua surrenders.",
      ja: "1月14日と15日にリヴォリで最後のオーストリア救援軍が敗れてから2週間後、マントヴァは降伏します。",
    },
    why: {
      en: "Without Mantua, Austria had no stronghold left in northern Italy, and the road through the Alps toward Vienna lay open.",
      ja: "マントヴァを失うと、オーストリアには北イタリアで守りの拠点がなくなり、アルプスを越えてウィーンへ向かう道が開けました。",
    },
  },
  {
    id: "leoben",
    date: "1797-04-18",
    at: [15.09, 47.38],
    place: { en: "Leoben", ja: "レオーベン" },
    title: { en: "A general makes peace", ja: "将軍が和平を結ぶ" },
    what: {
      en: "Bonaparte has crossed the Alps into Austria. At Leoben, about 160 kilometers from Vienna, Austria signs the first terms of a peace.",
      ja: "ボナパルトはアルプスを越えてオーストリアに入っています。ウィーンから約160キロメートルのレオーベンで、オーストリアは和平の最初の条件に署名します。",
    },
    why: {
      en: "Bonaparte did not wait for orders from Paris. He was now acting as a statesman as well as a general, and the Directors could not easily overrule a winner.",
      ja: "ボナパルトはパリからの命令を待ちませんでした。彼はもう将軍としてだけでなく政治家としても動いていて、総裁たちは勝ちつづける将軍の決定をかんたんにはくつがえせませんでした。",
    },
  },
  {
    id: "campoformio",
    date: "1797-10-17",
    at: [13.16, 46.03],
    place: { en: "Campo Formio", ja: "カンポ・フォルミオ" },
    title: { en: "The Treaty of Campo Formio", ja: "カンポ・フォルミオ条約" },
    what: {
      en: "Austria gives up Belgium and accepts the Cisalpine Republic, a new republic in northern Italy that France controls. In return Austria receives Venice.",
      ja: "オーストリアはベルギーを手放し、フランスが動かす北イタリアの新しい共和国、チザルピーナ共和国を認めます。その代わりに、オーストリアはヴェネツィアを手に入れます。",
    },
    why: {
      en: "Venice had been an independent republic for a thousand years. Handing it to a monarchy showed that the republics France set up abroad served France first.",
      ja: "ヴェネツィアは1000年にわたって独立した共和国でした。それを君主国にゆずり渡したことは、フランスが外国に作った共和国が、まずフランスの利益のためにあったことを示しています。",
    },
  },
];

/** The expedition to Egypt and Syria, May 1798 to October 1799, on the MEDITERRANEAN view. */
export const EGYPT: readonly AtlasEvent[] = [
  {
    id: "toulon",
    date: "1798-05-19",
    at: [5.93, 43.12],
    place: { en: "Toulon", ja: "トゥーロン" },
    title: { en: "A fleet sails for an unknown goal", ja: "行き先を知らされない艦隊" },
    what: {
      en: "About 35,000 soldiers sail from Toulon with 151 scientists, engineers, and artists, the savants. Few of them know where they are going.",
      ja: "約3万5000人の兵士が、科学者や技師や画家など151人の「サヴァン」とともにトゥーロンから出航します。行き先を知っている人はほとんどいません。",
    },
    why: {
      en: "France could not invade Britain, so the Directory and its foreign minister, Talleyrand, chose to strike at Britain's route to India through Egypt. The Directors were also glad to send their most popular general far from Paris.",
      ja: "フランスはイギリスに上陸できなかったので、総裁政府と外務大臣タレーランは、エジプトを通るイギリスのインドへの道を攻めることにしました。総裁たちには、いちばん人気のある将軍をパリから遠ざけられるという思わくもありました。",
    },
  },
  {
    id: "malta",
    date: "1798-06-10",
    at: [14.51, 35.9],
    place: { en: "Malta", ja: "マルタ" },
    title: { en: "Malta falls", ja: "マルタ陥落" },
    what: {
      en: "The fleet takes Malta from the Knights of Saint John in two days.",
      ja: "艦隊は2日で、聖ヨハネ騎士団からマルタを奪います。",
    },
    why: {
      en: "Malta lies between Sicily and Africa. Whoever held its harbor could watch the passage between the western and eastern Mediterranean.",
      ja: "マルタはシチリアとアフリカのあいだにあります。その港をおさえれば、地中海の西と東を結ぶ通り道を見張ることができました。",
    },
  },
  {
    id: "alexandria",
    date: "1798-07-01",
    at: [29.92, 31.2],
    place: { en: "Alexandria", ja: "アレクサンドリア" },
    title: { en: "Landing in Egypt", ja: "エジプト上陸" },
    what: {
      en: "The army lands west of Alexandria and takes the city the next day.",
      ja: "軍はアレクサンドリアの西に上陸し、次の日に町を占領します。",
    },
    why: {
      en: "Egypt was part of the Ottoman Empire, but the Mamluks, a military elite, really ruled it. Bonaparte announced that he had come to free Egyptians from the Mamluks, not to fight the Ottoman sultan.",
      ja: "エジプトはオスマン帝国の一部でしたが、実際に支配していたのはマムルークとよばれる軍人の支配層でした。ボナパルトは、オスマン帝国のスルタンと戦うためではなく、エジプトの人々をマムルークから解放するために来たと宣言しました。",
    },
  },
  {
    id: "pyramids",
    date: "1798-07-21",
    at: [31.21, 30.07],
    place: { en: "Embabeh, near Cairo", ja: "カイロ近くのエンバーベ" },
    title: { en: "The Battle of the Pyramids", ja: "ピラミッドの戦い" },
    what: {
      en: "French infantry formed in squares beat the Mamluk cavalry across the Nile from Cairo. Bonaparte enters Cairo three days later.",
      ja: "方陣を組んだフランス歩兵が、カイロからナイル川をはさんだ対岸でマムルーク騎兵を破ります。3日後、ボナパルトはカイロに入ります。",
    },
    why: {
      en: "Cairo was Egypt's capital, and the Mamluk leaders gathered their horsemen to defend it. The battle is named after the pyramids of Giza, which stood about 15 kilometers away.",
      ja: "カイロはエジプトの首都で、マムルークの指導者たちはそこを守るために騎兵を集めました。戦いの名前は、約15キロメートル離れたギザのピラミッドから取られています。",
    },
  },
  {
    id: "nile",
    date: "1798-08-01",
    at: [30.07, 31.32],
    place: { en: "Aboukir Bay", ja: "アブキール湾" },
    title: { en: "Nelson destroys the fleet", ja: "ネルソンが艦隊を撃破" },
    what: {
      en: "A British fleet under Horatio Nelson attacks the French warships at anchor in Aboukir Bay. By the next morning almost all of them are taken or destroyed.",
      ja: "ホレーショ・ネルソンが率いるイギリス艦隊が、アブキール湾に停泊していたフランスの軍艦を攻撃します。翌朝までに、ほとんどの艦が奪われるか沈められます。",
    },
    why: {
      en: "Without a fleet, the army could receive no supplies or soldiers from France and had no way home. It was trapped in Egypt.",
      ja: "艦隊を失った軍は、フランスから物資も兵士も受け取れず、帰る手段もなくなりました。軍はエジプトに閉じこめられたのです。",
    },
  },
  {
    id: "cairo",
    date: "1798-10-21",
    at: [31.24, 30.05],
    place: { en: "Cairo", ja: "カイロ" },
    title: { en: "Cairo rises", ja: "カイロの蜂起" },
    what: {
      en: "People in Cairo revolt against the occupation. The French shell the district around the al-Azhar mosque and crush the revolt in two days.",
      ja: "カイロの人々が占領に反対して蜂起します。フランス軍はアズハル・モスクのまわりの地区に砲弾を撃ちこみ、2日で蜂起をおさえつけます。",
    },
    why: {
      en: "The French brought new taxes, searched houses, and pulled down the gates of city quarters. The Cairo scholar Abd al-Rahman al-Jabarti wrote a day-by-day chronicle of the occupation, and it records the city's anger.",
      ja: "フランス軍は新しい税をかけ、家々を捜索し、町の区画の門を取りこわしました。カイロの学者アブドゥッラフマーン・ジャバルティーは占領のようすを日ごとに記録し、その記録に町の人々の怒りが残っています。",
    },
  },
  {
    id: "jaffa",
    date: "1799-03-07",
    at: [34.75, 32.05],
    place: { en: "Jaffa", ja: "ヤッファ" },
    title: { en: "Massacre at Jaffa", ja: "ヤッファの虐殺" },
    what: {
      en: "The French storm Jaffa. Bonaparte then has thousands of prisoners who had surrendered put to death on the beach. Plague spreads through his army.",
      ja: "フランス軍はヤッファを攻め落とします。そのあとボナパルトは、降伏した何千人もの捕虜を浜辺で処刑させます。軍のなかにはペストが広がります。",
    },
    why: {
      en: "An Ottoman army was gathering in Syria to win back Egypt. Bonaparte marched north along the coast road to strike it first. As for the prisoners, he said he could neither feed nor guard so many.",
      ja: "オスマン帝国はエジプトを取りもどすため、シリアで軍を集めていました。ボナパルトは先に攻めようと、海岸の道を北へ進みました。捕虜については、これほど多くの人数に食べさせることも見張ることもできない、と彼は言いました。",
    },
  },
  {
    id: "acre",
    date: "1799-03-20",
    at: [35.07, 32.93],
    place: { en: "Acre", ja: "アッコ" },
    title: { en: "Stopped at Acre", ja: "アッコで止められる" },
    what: {
      en: "For two months the French besiege Acre. Its governor, Ahmad al-Jazzar, holds out with help from British ships. In May Bonaparte gives up and marches back to Egypt.",
      ja: "2か月のあいだ、フランス軍はアッコを包囲します。総督のアフマド・ジャッザールは、イギリスの軍艦の助けを借りて持ちこたえます。5月、ボナパルトはあきらめてエジプトへ引き返します。",
    },
    why: {
      en: "Acre was the strongest fortress on the coast road. With the sea in British hands, the French could not bring in heavy siege guns by ship.",
      ja: "アッコは海岸の道でいちばん強い要塞でした。海はイギリスがおさえていたので、フランス軍は包囲に使う重い大砲を船で運べませんでした。",
    },
  },
  {
    id: "aboukir",
    date: "1799-07-25",
    at: [30.07, 31.32],
    place: { en: "Aboukir", ja: "アブキール" },
    title: { en: "A last victory in Egypt", ja: "エジプトでの最後の勝利" },
    what: {
      en: "An Ottoman army lands at Aboukir, near Alexandria. Bonaparte attacks it on the beach and destroys it.",
      ja: "オスマン帝国の軍がアレクサンドリアに近いアブキールに上陸します。ボナパルトは浜辺でこれを攻撃し、全滅させます。",
    },
    why: {
      en: "The British navy controlled the sea and could carry an Ottoman army to any point on the coast. Aboukir Bay, where the French fleet had been destroyed a year before, was the nearest good landing to Alexandria.",
      ja: "海をおさえていたイギリス海軍は、オスマン軍を海岸のどこへでも運べました。1年前にフランス艦隊が沈められたアブキール湾は、上陸に向いた場所のうちアレクサンドリアにいちばん近いところでした。",
    },
  },
  {
    id: "frejus",
    date: "1799-10-09",
    at: [6.77, 43.42],
    place: { en: "Saint-Raphaël, near Fréjus", ja: "フレジュス近くのサン＝ラファエル" },
    title: { en: "Bonaparte comes home without his army", ja: "軍を残して帰国" },
    what: {
      en: "Bonaparte leaves the army in Egypt to General Kléber and slips past the British navy. He lands near Fréjus and reaches Paris a week later.",
      ja: "ボナパルトはエジプトの軍をクレベール将軍にまかせ、イギリス海軍の目をのがれて海をわたります。フレジュスの近くに上陸し、1週間後にパリに着きます。",
    },
    why: {
      en: "Newspapers had told him of French defeats in Italy and Germany and of a weak Directory. A month after landing, he took power in the coup of Brumaire.",
      ja: "彼は新聞で、イタリアとドイツでのフランスの敗北と、弱った総裁政府のことを知っていました。上陸から1か月後、彼はブリュメールのクーデタで権力をにぎります。",
    },
  },
];
