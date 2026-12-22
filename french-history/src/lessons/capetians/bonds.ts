import type { Bi } from "../../i18n";

export type PersonId = "king" | "duke" | "count" | "bishop" | "castellan" | "knight" | "peasants";

/**
 * Two different bonds. Vassalage tied free warriors to a lord through homage and a fief.
 * Lordship over peasants tied the people who farmed the land to the lord of the estate.
 */
export type BondKind = "vassalage" | "peasants";

export type Bond = { readonly lord: PersonId; readonly man: PersonId; readonly kind: BondKind };

export type DutyId = "loyalty" | "service" | "counsel" | "fief" | "protection" | "rent" | "labor" | "plot" | "justice";

export const DUTIES: Record<DutyId, Bi> = {
  loyalty: { en: "Loyalty", ja: "忠誠" },
  service: { en: "Military service", ja: "軍事奉仕" },
  counsel: { en: "Advice at the lord's court", ja: "主君の宮廷での助言" },
  fief: { en: "A fief, usually land", ja: "封土（たいていは土地）" },
  protection: { en: "Protection", ja: "保護" },
  rent: { en: "Rent and dues, in coin or crops", ja: "地代や貢ぎ物（お金や作物）" },
  labor: { en: "Days of work on the lord's fields", ja: "領主の畑での決められた日数の労働" },
  plot: { en: "A plot of land to farm", ja: "耕すための土地" },
  justice: { en: "Judgment in the lord's court", ja: "領主の裁判" },
};

/** What flows up from the man to his lord, and down from the lord to his man, in each kind of bond. */
export const FLOWS: Record<BondKind, { readonly up: readonly DutyId[]; readonly down: readonly DutyId[] }> = {
  vassalage: { up: ["loyalty", "service", "counsel"], down: ["fief", "protection"] },
  peasants: { up: ["rent", "labor"], down: ["plot", "protection", "justice"] },
};

export type Person = {
  readonly name: Bi;
  readonly icon: string;
  readonly about: Bi;
  /** Position in the diagram, in SVG units. */
  readonly at: readonly [x: number, y: number];
};

export const PEOPLE: Record<PersonId, Person> = {
  king: {
    name: { en: "King of France", ja: "フランス王" },
    icon: "👑",
    at: [320, 52],
    about: {
      en: "The king owed homage to no one for his kingdom. In 987 he directly ruled only the lands around Paris and Orléans, so his great vassals mattered more than his title.",
      ja: "王は自分の王国について、だれにも臣従の礼をしませんでした。987年に王が直接治めていたのはパリとオルレアンのまわりだけだったので、大きな家臣たちの力が王の称号よりも大切でした。",
    },
  },
  duke: {
    name: { en: "Duke of Normandy", ja: "ノルマンディー公" },
    icon: "⚓",
    at: [100, 150],
    about: {
      en: "After 1066 the duke of Normandy was usually also king of England. In England he had no lord, but for Normandy he was the French king's vassal.",
      ja: "1066年以後、ノルマンディー公はたいていイングランド王でもありました。イングランドでは主君をもちませんが、ノルマンディーについてはフランス王の家臣でした。",
    },
  },
  count: {
    name: { en: "Count of Champagne", ja: "シャンパーニュ伯" },
    icon: "🛡️",
    at: [320, 150],
    about: {
      en: "A great lord with fairs, towns, and castles of his own. He was the king's vassal, and many lesser lords were his vassals.",
      ja: "定期市や町、たくさんの城をもつ大領主です。王の家臣であり、同時にたくさんの小領主を家臣にしていました。",
    },
  },
  bishop: {
    name: { en: "Bishop", ja: "司教" },
    icon: "⛪",
    at: [530, 150],
    about: {
      en: "Churchmen held great estates too. A bishop or abbot could have knights as vassals and peasants on church land. The bishop of Beauvais fought at Bouvines in 1214.",
      ja: "聖職者も大きな領地をもっていました。司教や修道院長は騎士を家臣にし、教会の土地で農民を働かせることができました。1214年のブーヴィーヌの戦いでは、ボーヴェの司教も戦いました。",
    },
  },
  castellan: {
    name: { en: "Lord of a castle", ja: "城主" },
    icon: "🏰",
    at: [320, 255],
    about: {
      en: "A castellan held a castle and the villages around it. He was a vassal of the count and the lord of the peasants who farmed his land.",
      ja: "城主は城と、そのまわりの村々をもっていました。伯の家臣であり、自分の土地を耕す農民にとっては領主でした。",
    },
  },
  knight: {
    name: { en: "Knight", ja: "騎士" },
    icon: "⚔️",
    at: [470, 345],
    about: {
      en: "This knight holds one fief from the castellan and another from the bishop. If his two lords went to war with each other, which one should he fight for? Lords answered with liege homage, a promise that put one lord first.",
      ja: "この騎士は、城主から1つ、司教からもう1つの封土をもらっています。2人の主君が戦争を始めたら、どちらのために戦えばよいのでしょう。そこで、1人の主君をいちばん先に守ると約束する「優先臣従」というしくみが生まれました。",
    },
  },
  peasants: {
    name: { en: "Peasants and serfs", ja: "農民と農奴" },
    icon: "🌾",
    at: [170, 345],
    about: {
      en: "Most people were peasants. They were not vassals and did no homage. Serfs were peasants bound to the land, who could not leave it without the lord's permission.",
      ja: "人々の大部分は農民でした。農民は家臣ではなく、臣従の礼もしませんでした。農奴は土地にしばられた農民で、領主の許しなしにその土地を離れられませんでした。",
    },
  },
};

export const BONDS: readonly Bond[] = [
  { lord: "king", man: "duke", kind: "vassalage" },
  { lord: "king", man: "count", kind: "vassalage" },
  { lord: "king", man: "bishop", kind: "vassalage" },
  { lord: "count", man: "castellan", kind: "vassalage" },
  { lord: "castellan", man: "knight", kind: "vassalage" },
  { lord: "bishop", man: "knight", kind: "vassalage" },
  { lord: "castellan", man: "peasants", kind: "peasants" },
];

/** The bonds that touch one person, split into those to their lords and those to their own men. */
export const bondsOf = (id: PersonId) => ({
  lords: BONDS.filter((b) => b.man === id),
  men: BONDS.filter((b) => b.lord === id),
});

export type HomageStepId = "kneel" | "hands" | "oath" | "investiture";

/** The ceremony that made a man a vassal, in the order it happened. */
export const HOMAGE: readonly { readonly id: HomageStepId; readonly title: Bi; readonly text: Bi }[] = [
  {
    id: "kneel",
    title: { en: "Kneel", ja: "ひざまずく" },
    text: {
      en: "The man kneels before the lord, without his weapons, and says he wants to become the lord's man.",
      ja: "男は武器を置いて主君の前にひざまずき、主君の家臣になりたいと告げます。",
    },
  },
  {
    id: "hands",
    title: { en: "Hands", ja: "手を重ねる" },
    text: {
      en: "He places his joined hands between the lord's hands. This is homage. Often the two then kiss to seal it.",
      ja: "男は合わせた両手を、主君の両手のあいだに差し入れます。これが臣従の礼です。そのあと、2人が口づけをして約束を固めることもよくありました。",
    },
  },
  {
    id: "oath",
    title: { en: "Oath of fealty", ja: "誠実の誓い" },
    text: {
      en: "He swears to be faithful, with his hand on a Gospel book or the relics of a saint, so the promise is made before God.",
      ja: "男は福音書や聖人の聖遺物に手を置いて、忠実であることを誓います。こうして約束は神の前でなされたものになります。",
    },
  },
  {
    id: "investiture",
    title: { en: "Investiture", ja: "封土の授与" },
    text: {
      en: "The lord hands him an object, such as a staff or a banner, that stands for the fief. Now the fief is his to hold, as long as he keeps his promise.",
      ja: "主君は、封土のしるしとして杖や旗などを男に手渡します。これで男は、約束を守るかぎり、その封土をもつことができます。",
    },
  },
];
