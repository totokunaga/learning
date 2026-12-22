import type { Lesson } from "./types";
import GaulLesson from "./Gaul";
import RomanGaulLesson from "./RomanGaul";
import FranksLesson from "./Franks";
import CharlemagneLesson from "./Charlemagne";
import CapetiansLesson from "./Capetians";
import HundredYearsLesson from "./HundredYears";
import RenaissanceLesson from "./Renaissance";
import LouisXivLesson from "./LouisXiv";
import RevolutionLesson from "./Revolution";

export const lessons: readonly Lesson[] = [
  {
    id: "gaul",
    title: { en: "Gaul and the Gauls", ja: "ガリアとガリア人" },
    tagline: {
      en: "Celtic peoples, Greek traders, and Caesar's conquest",
      ja: "ケルト系の人々、ギリシア人の商人、そしてカエサルの征服",
    },
    icon: "🛡️",
    era: { from: -600, to: -50 },
    Body: GaulLesson,
    quiz: {
      question: {
        en: "Where did Vercingetorix surrender to Julius Caesar in 52 BC?",
        ja: "紀元前52年、ウェルキンゲトリクスがユリウス・カエサルに降伏した場所はどこでしょう？",
      },
      choices: [
        { en: "Gergovia", ja: "ゲルゴウィア" },
        { en: "Alesia", ja: "アレシア" },
        { en: "Massalia", ja: "マッサリア" },
        { en: "Lutetia", ja: "ルテティア" },
      ],
      answer: 1,
      explanation: {
        en: "Caesar surrounded Alesia with two rings of walls, one facing the town and one facing the Gaulish army that came to help. When that army failed to break through, Vercingetorix surrendered. Earlier the same year, at Gergovia, he had beaten Caesar.",
        ja: "カエサルはアレシアを2重の壁で囲みました。1つは町に向け、もう1つは助けに来たガリアの軍に向けたものです。救援軍が壁を破れなかったため、ウェルキンゲトリクスは降伏しました。同じ年の少し前、ゲルゴウィアでは彼がカエサルに勝っていました。",
      },
    },
  },
  {
    id: "roman-gaul",
    title: { en: "Roman Gaul", ja: "ローマ支配下のガリア" },
    tagline: {
      en: "Five centuries of roads, cities, Latin, and Christianity",
      ja: "道路と都市、ラテン語とキリスト教の500年",
    },
    icon: "🏛️",
    era: { from: -50, to: 476 },
    Body: RomanGaulLesson,
    quiz: {
      question: {
        en: "Which language grew out of the Latin spoken in Roman Gaul?",
        ja: "ローマ支配下のガリアで話されたラテン語から生まれた言語はどれでしょう？",
      },
      choices: [
        { en: "Breton", ja: "ブルトン語" },
        { en: "Basque", ja: "バスク語" },
        { en: "French", ja: "フランス語" },
        { en: "Gaulish", ja: "ガリア語" },
      ],
      answer: 2,
      explanation: {
        en: "Over centuries, the everyday Latin of Gaul changed into French and the other Romance languages of France. Gaulish died out, though French kept some Gaulish words, such as chêne (oak). Breton came later with settlers from Britain, and Basque is older than Latin in the region.",
        ja: "ガリアで日常に話されたラテン語は、何百年もかけてフランス語や、フランスのほかのロマンス諸語に変わりました。ガリア語は消えましたが、フランス語には chêne（オーク）のようなガリア語の単語が残っています。ブルトン語はのちにブリテン島からの移住者が持ちこんだ言語で、バスク語はこの地域でラテン語より古い言語です。",
      },
    },
  },
  {
    id: "franks",
    title: { en: "Clovis and the Franks", ja: "クローヴィスとフランク人" },
    tagline: {
      en: "How a Germanic people gave France its name",
      ja: "ゲルマン系の一つの民族が、フランスに名前を与えるまで",
    },
    icon: "🪓",
    era: { from: 481, to: 751 },
    Body: FranksLesson,
    quiz: {
      question: {
        en: "Why did Clovis's baptism as a Catholic Christian help him rule Gaul?",
        ja: "クローヴィスがカトリックの洗礼を受けたことは、ガリアを治めるのにどう役立ったでしょう？",
      },
      choices: [
        { en: "It made the Roman emperor give him his crown", ja: "ローマ皇帝が彼に王冠を与えたから" },
        {
          en: "It won him the support of Gaul's Catholic bishops and Gallo-Roman people",
          ja: "ガリアのカトリックの司教たちと、ガロ・ローマ人の支持を得られたから",
        },
        { en: "It ended all wars between the Franks", ja: "フランク人どうしの戦いがすべて終わったから" },
        { en: "It made Latin the language of the Franks overnight", ja: "フランク人の言葉が一晩でラテン語になったから" },
      ],
      answer: 1,
      explanation: {
        en: "Most people in Gaul were Catholic, but the other Germanic kings nearby, such as the Visigoths and Burgundians, followed Arian Christianity. By choosing the bishops' faith, Clovis gained allies in every city. Sources disagree on the year, and historians place the baptism between about 496 and 508.",
        ja: "ガリアの人々の多くはカトリックでしたが、西ゴート人やブルグント人など近くのゲルマン系の王たちはアリウス派のキリスト教を信じていました。司教たちと同じ信仰を選んだことで、クローヴィスはどの都市にも味方を得ました。洗礼の年は史料によって異なり、歴史家は496年ごろから508年ごろまでのどこかと考えています。",
      },
    },
  },
  {
    id: "charlemagne",
    title: { en: "Charlemagne's empire", ja: "カール大帝の帝国" },
    tagline: {
      en: "An emperor in the West, and an empire split in three",
      ja: "西ヨーロッパに皇帝が現れ、その帝国は3つに分かれた",
    },
    icon: "👑",
    era: { from: 751, to: 987 },
    Body: CharlemagneLesson,
    quiz: {
      question: {
        en: "What did the Treaty of Verdun do in 843?",
        ja: "843年のヴェルダン条約は何を決めたでしょう？",
      },
      choices: [
        { en: "It crowned Charlemagne emperor", ja: "カール大帝を皇帝に戴冠した" },
        { en: "It made peace between the Franks and the Vikings", ja: "フランク人とヴァイキングが和平を結んだ" },
        {
          en: "It split Charlemagne's empire among his three grandsons",
          ja: "カール大帝の帝国を3人の孫で分けた",
        },
        { en: "It moved the capital from Aachen to Paris", ja: "都をアーヘンからパリへ移した" },
      ],
      answer: 2,
      explanation: {
        en: "Charles the Bald took the western kingdom, which grew into France. Louis the German took the east, which grew into Germany. Lothair kept the title of emperor and a long middle strip from the North Sea to Italy. Charlemagne had been crowned in Rome in 800.",
        ja: "シャルル（禿頭王）は西の王国を受け取り、これがのちのフランスになります。ルートヴィヒ（ドイツ人王）は東を受け取り、これがのちのドイツになります。ロタールは皇帝の称号と、北海からイタリアまで続く細長い中部を受け取りました。カール大帝の戴冠は、それより前の800年にローマで行われました。",
      },
    },
  },
  {
    id: "capetians",
    title: { en: "Capetian kings and feudal France", ja: "カペー朝の王と封建社会" },
    tagline: {
      en: "Lords, vassals, castles, and a royal domain that grew",
      ja: "主君と家臣、城、そして広がっていく王領",
    },
    icon: "🏰",
    era: { from: 987, to: 1328 },
    Body: CapetiansLesson,
    quiz: {
      question: {
        en: "What did a vassal owe the lord who gave him a fief?",
        ja: "封土をもらった家臣は、主君に何をする義務があったでしょう？",
      },
      choices: [
        { en: "Loyalty, military service, and advice", ja: "忠誠、軍事奉仕、そして助言" },
        { en: "Nothing, because the fief was a gift", ja: "何もない。封土は贈り物だったから" },
        { en: "A share of his votes in the Estates-General", ja: "全国三部会での票の一部" },
        { en: "A yearly tax paid to the Pope", ja: "ローマ教皇への毎年の税" },
      ],
      answer: 0,
      explanation: {
        en: "A vassal swore loyalty to his lord, fought for him when called, and came to give advice at his court. In return the lord protected him and gave him a fief, usually land with the peasants who worked it. A vassal could be a lord to vassals of his own.",
        ja: "家臣は主君に忠誠を誓い、呼ばれれば主君のために戦い、主君の宮廷で助言をしました。その代わりに主君は家臣を守り、封土を与えました。封土はたいてい、そこで働く農民ごと与えられる土地でした。家臣が、自分の家臣を持つ主君になることもありました。",
      },
    },
  },
  {
    id: "hundred-years",
    title: { en: "The Hundred Years' War", ja: "百年戦争" },
    tagline: {
      en: "Kings of England claim the French crown, 1337 to 1453",
      ja: "イングランド王がフランス王位を求めた戦い（1337〜1453年）",
    },
    icon: "⚔️",
    era: { from: 1337, to: 1453 },
    Body: HundredYearsLesson,
    quiz: {
      question: {
        en: "Which city's siege did Joan of Arc help lift in 1429?",
        ja: "1429年、ジャンヌ・ダルクが包囲を解くのを助けた都市はどこでしょう？",
      },
      choices: [
        { en: "Reims", ja: "ランス" },
        { en: "Rouen", ja: "ルーアン" },
        { en: "Paris", ja: "パリ" },
        { en: "Orléans", ja: "オルレアン" },
      ],
      answer: 3,
      explanation: {
        en: "English forces lifted the siege of Orléans in May 1429. In July, Charles VII was crowned at Reims with Joan beside him. Her attack on Paris that September failed. She was captured in 1430 and burned at Rouen in 1431.",
        ja: "1429年5月、イングランド軍はオルレアンの包囲を解いて退きました。7月には、ジャンヌが見守るなかでシャルル7世がランスで戴冠しました。同じ年の9月のパリ攻撃は失敗しました。ジャンヌは1430年に捕らえられ、1431年にルーアンで火あぶりにされました。",
      },
    },
  },
  {
    id: "renaissance",
    title: { en: "Renaissance and Wars of Religion", ja: "ルネサンスと宗教戦争" },
    tagline: {
      en: "Italian art comes north, then Catholics and Protestants go to war",
      ja: "イタリアの芸術がフランスへ伝わり、やがてカトリックとプロテスタントが争う",
    },
    icon: "🎨",
    era: { from: 1494, to: 1610 },
    Body: RenaissanceLesson,
    quiz: {
      question: {
        en: "What did Henry IV's Edict of Nantes grant in 1598?",
        ja: "1598年、アンリ4世のナントの勅令は何を認めたでしょう？",
      },
      choices: [
        { en: "It made Protestantism the religion of France", ja: "プロテスタントをフランスの国の宗教にした" },
        {
          en: "It let Protestants worship in set places and gave them civil rights",
          ja: "プロテスタントに、決められた場所での礼拝と市民としての権利を認めた",
        },
        { en: "It banned Protestants from France", ja: "プロテスタントをフランスから追放した" },
        { en: "It ended the Hundred Years' War", ja: "百年戦争を終わらせた" },
      ],
      answer: 1,
      explanation: {
        en: "France stayed Catholic, but the edict let Protestants, called Huguenots, hold services in named towns and places, hold public office, and keep fortified towns for their safety. Louis XIV revoked it in 1685.",
        ja: "フランスはカトリックの国のままでしたが、勅令はユグノーと呼ばれるプロテスタントに、指定された町や場所での礼拝、公職につくこと、身を守るための要塞都市を持つことを認めました。ルイ14世は1685年にこの勅令を廃止しました。",
      },
    },
  },
  {
    id: "louis-xiv",
    title: { en: "Louis XIV, the Sun King", ja: "太陽王ルイ14世" },
    tagline: {
      en: "Absolute monarchy and the court at Versailles",
      ja: "絶対王政とヴェルサイユの宮廷",
    },
    icon: "☀️",
    era: { from: 1610, to: 1715 },
    Body: LouisXivLesson,
    quiz: {
      question: {
        en: "Why did Louis XIV keep the great nobles at his court in Versailles?",
        ja: "ルイ14世が大貴族たちをヴェルサイユの宮廷に住まわせたのはなぜでしょう？",
      },
      choices: [
        { en: "Paris had run out of houses", ja: "パリに家がなくなったから" },
        { en: "The nobles had elected him and asked to stay close", ja: "貴族たちが彼を選び、近くにいたいと願ったから" },
        {
          en: "Nobles near the king and seeking his favor could not easily rebel",
          ja: "王のそばで王の好意を求める貴族は、反乱を起こしにくかったから",
        },
        { en: "Versailles was the only palace in France", ja: "フランスにある宮殿はヴェルサイユだけだったから" },
      ],
      answer: 2,
      explanation: {
        en: "As a boy, Louis lived through the Fronde, revolts in which nobles and judges rose against the crown. At Versailles, where the court moved in 1682, nobles competed for posts, pensions, and the honor of serving the king. They had less time and power to raise armies at home.",
        ja: "ルイは子どものころ、貴族や裁判官が王権に逆らって立ち上がったフロンドの乱を経験しました。1682年に宮廷が移ったヴェルサイユでは、貴族たちは役職や年金、王に仕える名誉を求めて競い合いました。そのため、領地で軍を集める時間も力も減りました。",
      },
    },
  },
  {
    id: "revolution",
    title: { en: "The French Revolution", ja: "フランス革命" },
    tagline: {
      en: "From the Estates-General of 1789 to Bonaparte's coup in 1799",
      ja: "1789年の全国三部会から、1799年のボナパルトのクーデタまで",
    },
    icon: "⚖️",
    era: { from: 1715, to: 1799 },
    Body: RevolutionLesson,
    quiz: {
      question: {
        en: "At the Estates-General of 1789, why did the Third Estate want each deputy to have one vote?",
        ja: "1789年の全国三部会で、第三身分が議員1人ごとに1票を求めたのはなぜでしょう？",
      },
      choices: [
        {
          en: "Voting by estate let the clergy and nobles outvote it two to one",
          ja: "身分ごとの投票では、聖職者と貴族に2対1で負けてしまうから",
        },
        { en: "The king had already promised it", ja: "王がすでにそう約束していたから" },
        { en: "It had fewer deputies than the other estates", ja: "ほかの身分より議員が少なかったから" },
        { en: "The nobles refused to vote at all", ja: "貴族が投票をまったく拒んだから" },
      ],
      answer: 0,
      explanation: {
        en: "The Third Estate stood for about 97% of the people and had about as many deputies as the clergy and nobles together. If each estate cast one vote, the two privileged estates could always win two to one. If each deputy voted, the Third Estate and its allies could win.",
        ja: "第三身分は国民の約97%を代表し、議員の数は聖職者と貴族を合わせたのとほぼ同じでした。身分ごとに1票なら、特権をもつ2つの身分がいつも2対1で勝てます。議員1人ごとに1票なら、第三身分とその味方が勝てる可能性がありました。",
      },
    },
  },
];
