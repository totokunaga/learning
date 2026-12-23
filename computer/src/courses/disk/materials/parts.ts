import type { Bi } from "../../../i18n";

export type PartInfo = { readonly name: Bi; readonly material: Bi; readonly job: Bi };

export const HDD_PARTS = ["platter", "spindle", "arm", "head", "voiceCoil", "case", "board"] as const;
export type HddPart = (typeof HDD_PARTS)[number];

export const HDD: Record<HddPart, PartInfo> = {
  platter: {
    name: { en: "Platter", ja: "プラッタ" },
    material: {
      en: "The platter is a disk of aluminum or glass. Both sides are coated with a cobalt alloy film 10 to 20 nm thick, then a thin carbon layer and a lubricant.",
      ja: "アルミニウムかガラスの円盤です。両面に厚さ10〜20 nmのコバルト合金の膜があり、その上を薄い炭素の保護膜と潤滑剤がおおっています。",
    },
    job: {
      en: "It holds the bits. They are stored in tiny regions of the cobalt alloy film, each magnetized one way or the other.",
      ja: "ビットを持ちます。ビットは、コバルト合金の膜の小さな領域の磁化の向きを使って記録します。",
    },
  },
  spindle: {
    name: { en: "Spindle motor", ja: "スピンドルモーター" },
    material: {
      en: "It is a brushless electric motor made of copper coils and magnets. Its hub turns on a thin film of oil called a fluid bearing.",
      ja: "銅のコイルと磁石でできた、ブラシのない電気モーターです。軸は、流体軸受けという薄い油の膜の上で回ります。",
    },
    job: {
      en: "It spins the platters at a steady speed, 5400 or 7200 RPM in most PCs.",
      ja: "プラッタを一定の速さで回します。たいていのパソコンでは 5400 RPM か 7200 RPM です。",
    },
  },
  arm: {
    name: { en: "Actuator arm", ja: "アクチュエータアーム" },
    material: {
      en: "It is a light, stiff aluminum arm. A thin stainless steel spring at its tip holds the slider.",
      ja: "軽くて曲がりにくいアルミニウムのアームです。先にある薄いステンレスのばねが、スライダを支えています。",
    },
    job: {
      en: "It swings the head across the platter to the right ring of bits. An average move takes about 9 milliseconds.",
      ja: "ヘッドをプラッタの上で振って、目的のビットが並ぶ輪の上まで運びます。1回の移動には、平均で約9ミリ秒かかります。",
    },
  },
  head: {
    name: { en: "Head and slider", ja: "ヘッドとスライダ" },
    material: {
      en: "The slider is a ceramic block about 1 mm long. The read head and write head are tiny layers built onto its back edge.",
      ja: "スライダという、長さ1 mmほどのセラミックの部品です。読み出しヘッドと書き込みヘッドは、その後ろのふちに作りこんだ小さな層です。",
    },
    job: {
      en: "The slider flies a few nanometers above the spinning platter on a thin layer of air. The write head magnetizes regions of the film, and the read head senses them.",
      ja: "回るプラッタの数ナノメートル上を、薄い空気の層に乗って飛びます。書き込みヘッドが膜の領域を磁化し、読み出しヘッドがそれを感じとります。",
    },
  },
  voiceCoil: {
    name: { en: "Voice coil and magnet", ja: "ボイスコイルと磁石" },
    material: {
      en: "It is a coil of copper wire on the back of the arm, between strong neodymium magnets.",
      ja: "アームの後ろについた銅線のコイルです。強力なネオジム磁石にはさまれています。",
    },
    job: {
      en: "Current in the coil pushes against the magnets and swings the arm. Reversing the current swings it the other way.",
      ja: "コイルに電流を流すと、磁石との間に力が生まれてアームが動きます。電流の向きを逆にすると、反対向きに動きます。",
    },
  },
  case: {
    name: { en: "Case", ja: "ケース" },
    material: {
      en: "The case has a cast aluminum base and a metal lid. A tiny filtered hole lets the air pressure even out. Drives filled with helium are sealed shut instead.",
      ja: "アルミニウムを型に流して作った土台と、金属のふたです。フィルターつきの小さな穴で、中と外の気圧をそろえます。ヘリウムを入れたドライブは、穴のない密閉型です。",
    },
    job: {
      en: "It holds every part in place and keeps dust out. A speck of dust is far bigger than the gap under the head.",
      ja: "すべての部品を固定し、ほこりが入らないようにします。ほこりの粒は、ヘッドの下のすき間よりずっと大きいからです。",
    },
  },
  board: {
    name: { en: "Circuit board", ja: "基板" },
    material: {
      en: "It is a fiberglass and epoxy board with copper wiring. It is screwed to the underside of the drive.",
      ja: "ガラス繊維とエポキシ樹脂の板に、銅の配線をしたものです。ドライブの裏側にねじで留めてあります。",
    },
    job: {
      en: "Its chips exchange data with the computer, drive the motors, and turn the head's signals into bits. A DRAM chip holds data on its way in or out.",
      ja: "基板のチップが、コンピュータとやりとりし、モーターを動かし、ヘッドの信号をビットに変えます。DRAMのチップは、出入りするデータを一時的にためておきます。",
    },
  },
};

export const SSD_PARTS = ["nand", "controller", "dram", "board", "connector"] as const;
export type SsdPart = (typeof SSD_PARTS)[number];

export const SSD: Record<SsdPart, PartInfo> = {
  nand: {
    name: { en: "NAND flash packages", ja: "NANDフラッシュのパッケージ" },
    material: {
      en: "They are black plastic packages. Each one holds one or more thin silicon dies. Each die holds billions of flash cells stacked in layers.",
      ja: "黒いプラスチックのパッケージです。中には薄いシリコンのダイが1枚以上入っています。1枚のダイには、何十億個ものフラッシュのセルが層になって積み重なっています。",
    },
    job: {
      en: "They hold the bits as electrons trapped in each cell. The electrons stay put with no power, so the data does too.",
      ja: "それぞれのセルに閉じこめた電子で、ビットを持ちます。電源がなくても電子はそこにとどまるので、データも残ります。",
    },
  },
  controller: {
    name: { en: "Controller", ja: "コントローラ" },
    material: {
      en: "It is a silicon chip with a small processor inside. The processor runs the drive's own program, called firmware.",
      ja: "小さなプロセッサが入ったシリコンのチップです。ドライブ専用のプログラム（ファームウェア）を動かします。",
    },
    job: {
      en: "It exchanges data with the computer through the edge connector, decides which flash page each piece of data goes to, fixes bit errors, and spreads the wear evenly over the cells.",
      ja: "端子を通してコンピュータとやりとりし、それぞれのデータをフラッシュのどのページに置くか決め、ビットの誤りを直し、セルがかたよってすり減らないようにします。",
    },
  },
  dram: {
    name: { en: "DRAM cache", ja: "DRAMキャッシュ" },
    material: {
      en: "It is a DRAM chip, the same kind of memory as the RAM sticks in the RAM part. Like them, it loses everything it holds when the power goes off.",
      ja: "DRAMのチップで、「RAMのしくみ」で見たRAMスティックと同じ種類のメモリです。RAMと同じで、電源が切れると中身はすべて消えます。",
    },
    job: {
      en: "It holds a table of where each piece of data sits in the flash, so the controller can look it up fast. Some SSDs have no DRAM and use a little of the computer's RAM instead.",
      ja: "どのデータがフラッシュのどこにあるかをまとめた対応表を置いておき、コントローラがすばやく調べられるようにします。DRAMを持たず、代わりにコンピュータのRAMを少し使うSSDもあります。",
    },
  },
  board: {
    name: { en: "Circuit board", ja: "基板" },
    material: {
      en: "It is a fiberglass and epoxy board with copper wiring. An M.2 2280 board is 22 mm wide and 80 mm long.",
      ja: "ガラス繊維とエポキシ樹脂の板に、銅の配線をしたものです。M.2 2280という大きさの基板は、幅22 mm、長さ80 mmです。",
    },
    job: {
      en: "It holds the chips and wires them together. Small parts on it turn the 3.3 V supply into the voltages each chip needs.",
      ja: "チップをのせて、たがいにつなぎます。基板の上の小さな部品が、3.3 Vの電源を、それぞれのチップが必要とする電圧に変えます。",
    },
  },
  connector: {
    name: { en: "Edge connector", ja: "端子" },
    material: {
      en: "It is a row of gold-plated copper pads along one end of the board, with a notch cut between them. As on a RAM stick, the gold does not react with air, so the pads stay clean for years.",
      ja: "基板の端に並んだ、金めっきした銅の端子です。間に切りこみが1つあります。RAMスティックの端子と同じで、金は空気と反応しないので、何年たっても表面がきれいなままです。",
    },
    job: {
      en: "It plugs into the M.2 slot on the computer's motherboard. The notch, called the key, keeps the drive out of slots of the wrong kind.",
      ja: "コンピュータのマザーボードにあるM.2スロットに差しこみます。キーと呼ばれる切りこみがあるので、合わない種類のスロットには入りません。",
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
    label: { en: "Moving parts", ja: "動く部品" },
    hdd: {
      headline: { en: "Spinning platters and a swinging arm", ja: "回るプラッタと、振れるアーム" },
      detail: {
        en: "The platters spin the whole time the drive is working, and the arm swings each time the head moves to another ring of bits. The edge of a 3.5-inch platter at 7200 RPM moves at over 120 km/h.",
        ja: "ドライブが動いている間、プラッタはずっと回り続け、ヘッドがビットの並ぶ別の輪へ移るたびにアームが振れます。7200 RPMで回る3.5インチのプラッタのふちは、時速120 km以上で動いています。",
      },
    },
    ssd: {
      headline: { en: "No moving parts", ja: "動く部品はない" },
      detail: {
        en: "An SSD reads and writes bits with electric circuits alone. Nothing spins, so it makes no sound.",
        ja: "SSDは、電気の回路だけでビットを読み書きします。回るものがないので、音を立てません。",
      },
    },
  },
  bit: {
    label: { en: "What holds a bit", ja: "ビットを持つもの" },
    hdd: {
      headline: { en: "A tiny magnet", ja: "小さな磁石" },
      detail: {
        en: "Bits are stored in small regions of the cobalt alloy film. Each region is magnetized to point up or down.",
        ja: "ビットは、コバルト合金の膜の小さな領域に記録します。それぞれの領域は、上向きか下向きに磁化しています。",
      },
    },
    ssd: {
      headline: { en: "Trapped electrons", ja: "閉じこめた電子" },
      detail: {
        en: "A flash cell stores a bit by trapping electrons inside it, or by staying empty. An insulator all around the trapped electrons keeps them from leaking away.",
        ja: "フラッシュのセルは、中に電子を閉じこめるか、空のままでいるかで、ビットを記録します。閉じこめた電子のまわりを絶縁体が囲んでいるので、電子は逃げ出しません。",
      },
    },
  },
  shock: {
    label: { en: "A bump while running", ja: "動作中の衝撃" },
    hdd: {
      headline: { en: "The head can crash", ja: "ヘッドがぶつかることがある" },
      detail: {
        en: "The head flies a few nanometers above the spinning platter. A hard bump can make it hit the platter and scrape off the film that holds the data. Some laptops sense a fall and move the heads off the platter before the laptop lands.",
        ja: "ヘッドは、回るプラッタの数ナノメートル上を飛んでいます。強い衝撃でヘッドがプラッタにぶつかると、データごと膜を削ってしまいます。ノートパソコンには、落下を感じとって、着地する前にヘッドをプラッタの外へ逃がすものもあります。",
      },
    },
    ssd: {
      headline: { en: "Nothing to crash", ja: "ぶつかるものがない" },
      detail: {
        en: "There is no head and no platter, so a bump cannot knock one part into another.",
        ja: "ヘッドもプラッタもないので、衝撃を受けても、部品どうしがぶつかることはありません。",
      },
    },
  },
  cost: {
    label: { en: "Storage per dollar", ja: "1ドルあたりの容量" },
    hdd: {
      headline: { en: `${rangeText("hdd")} for $100`, ja: `100ドルで ${rangeText("hdd")}` },
      detail: {
        en: "A 4 TB or 8 TB HDD costs about 1 to 3 cents per gigabyte.",
        ja: "4 TBや8 TBのHDDは、1 GBあたり約1〜3セントです。",
      },
    },
    ssd: {
      headline: { en: `${rangeText("ssd")} for $100`, ja: `100ドルで ${rangeText("ssd")}` },
      detail: {
        en: "A 4 TB or 8 TB SSD costs about 5 to 10 cents per gigabyte. Prices change every year, but HDDs have stayed cheaper per gigabyte.",
        ja: "4 TBや8 TBのSSDは、1 GBあたり約5〜10セントです。値段は毎年変わりますが、1 GBあたりではHDDのほうが安いままです。",
      },
    },
  },
};
