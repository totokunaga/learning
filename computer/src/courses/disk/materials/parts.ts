import type { Bi } from "../../../i18n";

export type PartInfo = { readonly name: Bi; readonly material: Bi; readonly job: Bi };

export const HDD_PARTS = ["platter", "spindle", "arm", "head", "voiceCoil", "case", "board"] as const;
export type HddPart = (typeof HDD_PARTS)[number];

export const HDD: Record<HddPart, PartInfo> = {
  platter: {
    name: { en: "Platter", ja: "プラッタ", fr: "Plateau" },
    material: {
      en: "The platter is a disk of aluminum or glass. Both sides are coated with a cobalt alloy film 10 to 20 nm thick, then a thin carbon layer and a lubricant.",
      ja: "アルミニウムかガラスの円盤です。両面に厚さ10〜20 nmのコバルト合金の膜があり、その上を薄い炭素の保護膜と潤滑剤がおおっています。",
      fr: "Le plateau est un disque d’aluminium ou de verre. Ses deux faces sont recouvertes d’un film d’alliage de cobalt de 10 à 20 nm d’épaisseur, puis d’une fine couche de carbone et d’un lubrifiant.",
    },
    job: {
      en: "It holds the bits. They are stored in tiny regions of the cobalt alloy film, each magnetized one way or the other.",
      ja: "ビットを持ちます。ビットは、コバルト合金の膜の小さな領域の磁化の向きを使って記録します。",
      fr: "Il contient les bits. Ils sont stockés dans de minuscules zones du film d’alliage de cobalt, chacune aimantée dans un sens ou dans l’autre.",
    },
  },
  spindle: {
    name: { en: "Spindle motor", ja: "スピンドルモーター", fr: "Moteur d’axe" },
    material: {
      en: "It is a brushless electric motor made of copper coils and magnets. Its hub turns on a thin film of oil called a fluid bearing.",
      ja: "銅のコイルと磁石でできた、ブラシのない電気モーターです。軸は、流体軸受けという薄い油の膜の上で回ります。",
      fr: "C’est un moteur électrique sans balais, fait de bobines de cuivre et d’aimants. Son moyeu tourne sur un mince film d’huile appelé palier fluide.",
    },
    job: {
      en: "It spins the platters at a steady speed, 5400 or 7200 RPM in most PCs.",
      ja: "プラッタを一定の速さで回します。たいていのパソコンでは 5400 RPM か 7200 RPM です。",
      fr: "Il fait tourner les plateaux à vitesse constante, 5400 ou 7200 RPM dans la plupart des PC.",
    },
  },
  arm: {
    name: { en: "Actuator arm", ja: "アクチュエータアーム", fr: "Bras de l’actionneur" },
    material: {
      en: "It is a light, stiff aluminum arm. A thin stainless steel spring at its tip holds the slider.",
      ja: "軽くて曲がりにくいアルミニウムのアームです。先にある薄いステンレスのばねが、スライダを支えています。",
      fr: "C’est un bras en aluminium, léger et rigide. Un fin ressort en acier inoxydable, à son extrémité, tient le patin.",
    },
    job: {
      en: "It swings the head across the platter to the right ring of bits. An average move takes about 9 milliseconds.",
      ja: "ヘッドをプラッタの上で振って、目的のビットが並ぶ輪の上まで運びます。1回の移動には、平均で約9ミリ秒かかります。",
      fr: "Il fait pivoter la tête au-dessus du plateau jusqu’au bon anneau de bits. Un déplacement moyen prend environ 9 millisecondes.",
    },
  },
  head: {
    name: { en: "Head and slider", ja: "ヘッドとスライダ", fr: "Tête et patin" },
    material: {
      en: "The slider is a ceramic block about 1 mm long. The read head and write head are tiny layers built onto its back edge.",
      ja: "スライダという、長さ1 mmほどのセラミックの部品です。読み出しヘッドと書き込みヘッドは、その後ろのふちに作りこんだ小さな層です。",
      fr: "Le patin est un bloc de céramique d’environ 1 mm de long. La tête de lecture et la tête d’écriture sont de minuscules couches construites sur son bord arrière.",
    },
    job: {
      en: "The slider flies a few nanometers above the spinning platter on a thin layer of air. The write head magnetizes regions of the film, and the read head senses them.",
      ja: "回るプラッタの数ナノメートル上を、薄い空気の層に乗って飛びます。書き込みヘッドが膜の領域を磁化し、読み出しヘッドがそれを感じとります。",
      fr: "Le patin vole à quelques nanomètres au-dessus du plateau en rotation, sur une fine couche d’air. La tête d’écriture aimante des zones du film, et la tête de lecture les détecte.",
    },
  },
  voiceCoil: {
    name: { en: "Voice coil and magnet", ja: "ボイスコイルと磁石", fr: "Bobine mobile et aimant" },
    material: {
      en: "It is a coil of copper wire on the back of the arm, between strong neodymium magnets.",
      ja: "アームの後ろについた銅線のコイルです。強力なネオジム磁石にはさまれています。",
      fr: "C’est une bobine de fil de cuivre à l’arrière du bras, placée entre de puissants aimants en néodyme.",
    },
    job: {
      en: "Current in the coil pushes against the magnets and swings the arm. Reversing the current swings it the other way.",
      ja: "コイルに電流を流すと、磁石との間に力が生まれてアームが動きます。電流の向きを逆にすると、反対向きに動きます。",
      fr: "Le courant dans la bobine pousse contre les aimants et fait pivoter le bras. En inversant le courant, le bras pivote dans l’autre sens.",
    },
  },
  case: {
    name: { en: "Case", ja: "ケース", fr: "Boîtier" },
    material: {
      en: "The case has a cast aluminum base and a metal lid. A tiny filtered hole lets the air pressure even out. Drives filled with helium are sealed shut instead.",
      ja: "アルミニウムを型に流して作った土台と、金属のふたです。フィルターつきの小さな穴で、中と外の気圧をそろえます。ヘリウムを入れたドライブは、穴のない密閉型です。",
      fr: "Le boîtier a une base en aluminium moulé et un couvercle en métal. Un minuscule trou filtré permet d’équilibrer la pression de l’air. Les disques remplis d’hélium sont au contraire scellés.",
    },
    job: {
      en: "It holds every part in place and keeps dust out. A speck of dust is far bigger than the gap under the head.",
      ja: "すべての部品を固定し、ほこりが入らないようにします。ほこりの粒は、ヘッドの下のすき間よりずっと大きいからです。",
      fr: "Il maintient chaque pièce en place et empêche la poussière d’entrer. Un grain de poussière est bien plus gros que l’espace sous la tête.",
    },
  },
  board: {
    name: { en: "Circuit board", ja: "基板", fr: "Circuit imprimé" },
    material: {
      en: "It is a fiberglass and epoxy board with copper wiring. It is screwed to the underside of the drive.",
      ja: "ガラス繊維とエポキシ樹脂の板に、銅の配線をしたものです。ドライブの裏側にねじで留めてあります。",
      fr: "C’est une carte en fibre de verre et en époxy, avec des pistes en cuivre. Elle est vissée sous le disque.",
    },
    job: {
      en: "Its chips exchange data with the computer, drive the motors, and turn the head's signals into bits. A DRAM chip holds data on its way in or out.",
      ja: "基板のチップが、コンピュータとやりとりし、モーターを動かし、ヘッドの信号をビットに変えます。DRAMのチップは、出入りするデータを一時的にためておきます。",
      fr: "Ses puces échangent les données avec l’ordinateur, commandent les moteurs et transforment les signaux de la tête en bits. Une puce de DRAM garde les données qui entrent ou qui sortent.",
    },
  },
};

export const SSD_PARTS = ["nand", "controller", "dram", "board", "connector"] as const;
export type SsdPart = (typeof SSD_PARTS)[number];

export const SSD: Record<SsdPart, PartInfo> = {
  nand: {
    name: { en: "NAND flash packages", ja: "NANDフラッシュのパッケージ", fr: "Boîtiers de flash NAND" },
    material: {
      en: "They are black plastic packages. Each one holds one or more thin silicon dies. Each die holds billions of flash cells stacked in layers.",
      ja: "黒いプラスチックのパッケージです。中には薄いシリコンのダイが1枚以上入っています。1枚のダイには、何十億個ものフラッシュのセルが層になって積み重なっています。",
      fr: "Ce sont des boîtiers en plastique noir. Chacun contient une ou plusieurs fines puces de silicium. Chaque puce contient des milliards de cellules flash empilées en couches.",
    },
    job: {
      en: "They hold the bits as electrons trapped in each cell. The electrons stay put with no power, so the data does too.",
      ja: "それぞれのセルに閉じこめた電子で、ビットを持ちます。電源がなくても電子はそこにとどまるので、データも残ります。",
      fr: "Ils stockent les bits sous forme d’électrons piégés dans chaque cellule. Les électrons restent en place sans courant, et les données aussi.",
    },
  },
  controller: {
    name: { en: "Controller", ja: "コントローラ", fr: "Contrôleur" },
    material: {
      en: "It is a silicon chip with a small processor inside. The processor runs the drive's own program, called firmware.",
      ja: "小さなプロセッサが入ったシリコンのチップです。ドライブ専用のプログラム（ファームウェア）を動かします。",
      fr: "C’est une puce de silicium qui contient un petit processeur. Ce processeur exécute le programme propre au disque, appelé firmware.",
    },
    job: {
      en: "It exchanges data with the computer through the edge connector, decides where in the flash each piece of data goes, fixes bit errors, and spreads the wear evenly over the cells.",
      ja: "端子を通してコンピュータとやりとりし、それぞれのデータをフラッシュのどこに置くか決め、ビットの誤りを直し、セルがかたよってすり減らないようにします。",
      fr: "Il échange les données avec l’ordinateur par le connecteur de bord, décide où va chaque donnée dans la flash, corrige les erreurs de bits et répartit l’usure de façon égale sur les cellules.",
    },
  },
  dram: {
    name: { en: "DRAM cache", ja: "DRAMキャッシュ", fr: "Cache DRAM" },
    material: {
      en: "It is a DRAM chip, the same kind of memory as the RAM sticks in Inside RAM. Like them, it loses everything it holds when the power goes off.",
      ja: "DRAMのチップで、「RAMのしくみ」で見たRAMスティックと同じ種類のメモリです。RAMと同じで、電源が切れると中身はすべて消えます。",
      fr: "C’est une puce de DRAM, le même type de mémoire que les barrettes de RAM du cours « Au cœur de la RAM ». Comme elles, elle perd tout ce qu’elle contient quand le courant est coupé.",
    },
    job: {
      en: "It holds a table of where each piece of data sits in the flash, so the controller can look it up fast. Some SSDs have no DRAM and use a little of the computer's RAM instead.",
      ja: "どのデータがフラッシュのどこにあるかをまとめた対応表を置いておき、コントローラがすばやく調べられるようにします。DRAMを持たず、代わりにコンピュータのRAMを少し使うSSDもあります。",
      fr: "Elle contient une table qui indique où se trouve chaque donnée dans la flash, pour que le contrôleur la trouve vite. Certains SSD n’ont pas de DRAM et utilisent à la place un peu de la RAM de l’ordinateur.",
    },
  },
  board: {
    name: { en: "Circuit board", ja: "基板", fr: "Circuit imprimé" },
    material: {
      en: "It is a fiberglass and epoxy board with copper wiring. An M.2 2280 board is 22 mm wide and 80 mm long.",
      ja: "ガラス繊維とエポキシ樹脂の板に、銅の配線をしたものです。M.2 2280という大きさの基板は、幅22 mm、長さ80 mmです。",
      fr: "C’est une carte en fibre de verre et en époxy, avec des pistes en cuivre. Une carte M.2 2280 fait 22 mm de large et 80 mm de long.",
    },
    job: {
      en: "It holds the chips and wires them together. Small parts on it turn the 3.3 V supply into the voltages each chip needs.",
      ja: "チップをのせて、たがいにつなぎます。基板の上の小さな部品が、3.3 Vの電源を、それぞれのチップが必要とする電圧に変えます。",
      fr: "Elle porte les puces et les relie entre elles. De petits composants transforment l’alimentation de 3,3 V en tensions adaptées à chaque puce.",
    },
  },
  connector: {
    name: { en: "Edge connector", ja: "端子", fr: "Connecteur de bord" },
    material: {
      en: "It is a row of gold-plated copper pads along one end of the board, with a notch cut between them. As on a RAM stick, the gold does not react with air, so the pads stay clean for years.",
      ja: "基板の端に並んだ、金めっきした銅の端子です。間に切りこみが1つあります。RAMスティックの端子と同じで、金は空気と反応しないので、何年たっても表面がきれいなままです。",
      fr: "C’est une rangée de plots en cuivre doré au bout de la carte, avec une encoche entre eux. Comme sur une barrette de RAM, l’or ne réagit pas avec l’air : les plots restent propres pendant des années.",
    },
    job: {
      en: "It plugs into the M.2 slot on the computer's motherboard. The notch, called the key, keeps the drive out of slots of the wrong kind.",
      ja: "コンピュータのマザーボードにあるM.2スロットに差しこみます。キーと呼ばれる切りこみがあるので、合わない種類のスロットには入りません。",
      fr: "Il s’enfiche dans l’emplacement M.2 de la carte mère de l’ordinateur. L’encoche, appelée détrompeur, empêche de brancher le disque dans un emplacement du mauvais type.",
    },
  },
};

export const PROPERTIES = ["moving", "bit", "shock", "cost"] as const;
export type Property = (typeof PROPERTIES)[number];

export type Side = { readonly headline: Bi; readonly detail: Bi };
export type Comparison = { readonly label: Bi; readonly hdd: Side; readonly ssd: Side };

/** Price per gigabyte of 4 TB and 8 TB models, in US dollars, from Wikipedia's SSD and HDD comparison. */
export const USD_PER_GB = { hdd: [0.01, 0.03], ssd: [0.05, 0.1] } as const;
/** Terabytes that $100 buys at `usdPerGb`. */
export const tbPer100Usd = (usdPerGb: number) => 100 / usdPerGb / 1000;
/** The fewest and the most terabytes $100 buys. */
export const tbRange = (drive: keyof typeof USD_PER_GB): readonly [number, number] => {
  const [cheap, dear] = USD_PER_GB[drive];
  return [tbPer100Usd(dear), tbPer100Usd(cheap)];
};
const rangeText = (drive: keyof typeof USD_PER_GB) => tbRange(drive).map(Math.round).join("–") + " TB";

export const COMPARE: Record<Property, Comparison> = {
  moving: {
    label: { en: "Moving parts", ja: "動く部品", fr: "Pièces mobiles" },
    hdd: {
      headline: { en: "Spinning platters and a swinging arm", ja: "回るプラッタと、振れるアーム", fr: "Des plateaux qui tournent et un bras qui pivote" },
      detail: {
        en: "The platters spin the whole time the drive is working, and the arm swings each time the head moves to another ring of bits. The edge of a 3.5-inch platter at 7200 RPM moves at over 120 km/h.",
        ja: "ドライブが動いている間、プラッタはずっと回り続け、ヘッドがビットの並ぶ別の輪へ移るたびにアームが振れます。7200 RPMで回る3.5インチのプラッタのふちは、時速120 km以上で動いています。",
        fr: "Les plateaux tournent tant que le disque travaille, et le bras pivote chaque fois que la tête passe à un autre anneau de bits. Le bord d’un plateau de 3,5 pouces à 7200 RPM avance à plus de 120 km/h.",
      },
    },
    ssd: {
      headline: { en: "No moving parts", ja: "動く部品はない", fr: "Aucune pièce mobile" },
      detail: {
        en: "An SSD reads and writes bits with electric circuits alone. Nothing spins, so it makes no sound.",
        ja: "SSDは、電気の回路だけでビットを読み書きします。回るものがないので、音を立てません。",
        fr: "Un SSD lit et écrit les bits avec des circuits électriques seulement. Rien ne tourne : il ne fait donc aucun bruit.",
      },
    },
  },
  bit: {
    label: { en: "What holds a bit", ja: "ビットを持つもの", fr: "Ce qui stocke un bit" },
    hdd: {
      headline: { en: "A tiny magnet", ja: "小さな磁石", fr: "Un minuscule aimant" },
      detail: {
        en: "Bits are stored in small regions of the cobalt alloy film. Each region is magnetized to point up or down.",
        ja: "ビットは、コバルト合金の膜の小さな領域に記録します。それぞれの領域は、上向きか下向きに磁化しています。",
        fr: "Les bits sont stockés dans de petites zones du film d’alliage de cobalt. Chaque zone est aimantée vers le haut ou vers le bas.",
      },
    },
    ssd: {
      headline: { en: "Trapped electrons", ja: "閉じこめた電子", fr: "Des électrons piégés" },
      detail: {
        en: "A flash cell stores a bit by trapping electrons inside it, or by staying empty. An insulator all around the trapped electrons keeps them from leaking away.",
        ja: "フラッシュのセルは、中に電子を閉じこめるか、空のままでいるかで、ビットを記録します。閉じこめた電子のまわりを絶縁体が囲んでいるので、電子は逃げ出しません。",
        fr: "Une cellule flash stocke un bit en piégeant des électrons en elle, ou en restant vide. Un isolant tout autour des électrons piégés les empêche de s’échapper.",
      },
    },
  },
  shock: {
    label: { en: "A bump while running", ja: "動作中の衝撃", fr: "Un choc en marche" },
    hdd: {
      headline: { en: "The head can crash", ja: "ヘッドがぶつかることがある", fr: "La tête peut s’écraser" },
      detail: {
        en: "The head flies a few nanometers above the spinning platter. A hard bump can make it hit the platter and scrape off the film that holds the data. Some laptops sense a fall and move the heads off the platter before the laptop lands.",
        ja: "ヘッドは、回るプラッタの数ナノメートル上を飛んでいます。強い衝撃でヘッドがプラッタにぶつかると、データごと膜を削ってしまいます。ノートパソコンには、落下を感じとって、着地する前にヘッドをプラッタの外へ逃がすものもあります。",
        fr: "La tête vole à quelques nanomètres au-dessus du plateau en rotation. Un choc violent peut la faire heurter le plateau et arracher le film qui porte les données. Certains ordinateurs portables détectent une chute et écartent les têtes du plateau avant de toucher le sol.",
      },
    },
    ssd: {
      headline: { en: "Nothing to crash", ja: "ぶつかるものがない", fr: "Rien qui puisse s’écraser" },
      detail: {
        en: "There is no head and no platter, so a bump cannot knock one part into another.",
        ja: "ヘッドもプラッタもないので、衝撃を受けても、部品どうしがぶつかることはありません。",
        fr: "Il n’y a ni tête ni plateau : un choc ne peut pas projeter une pièce contre une autre.",
      },
    },
  },
  cost: {
    label: { en: "Storage per dollar", ja: "1ドルあたりの容量", fr: "Capacité par dollar" },
    hdd: {
      headline: { en: `${rangeText("hdd")} for $100`, ja: `100ドルで ${rangeText("hdd")}`, fr: `${rangeText("hdd")} pour 100 $` },
      detail: {
        en: "A 4 TB or 8 TB HDD costs about 1 to 3 cents per gigabyte.",
        ja: "4 TBや8 TBのHDDは、1 GBあたり約1〜3セントです。",
        fr: "Un HDD de 4 TB ou 8 TB coûte environ 1 à 3 cents par gigaoctet.",
      },
    },
    ssd: {
      headline: { en: `${rangeText("ssd")} for $100`, ja: `100ドルで ${rangeText("ssd")}`, fr: `${rangeText("ssd")} pour 100 $` },
      detail: {
        en: "A 4 TB or 8 TB SSD costs about 5 to 10 cents per gigabyte. Prices change every year, but HDDs have stayed cheaper per gigabyte.",
        ja: "4 TBや8 TBのSSDは、1 GBあたり約5〜10セントです。値段は毎年変わりますが、1 GBあたりではHDDのほうが安いままです。",
        fr: "Un SSD de 4 TB ou 8 TB coûte environ 5 à 10 cents par gigaoctet. Les prix changent chaque année, mais les HDD sont restés moins chers par gigaoctet.",
      },
    },
  },
};
