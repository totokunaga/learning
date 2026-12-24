import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "core-i7-6700k-top",
    file: "File:Intel CPU Core i7 6700K Skylake top.jpg",
    alt: {
      en: "Top of an Intel Core i7-6700K, a square metal lid printed with the model name, on a green circuit board",
      ja: "緑色の基板にのったIntel Core i7-6700Kの表側。四角い金属のふたに型番が印刷されている",
      fr: "Le dessus d’un Intel Core i7-6700K, un couvercle métallique carré où est imprimé le nom du modèle, sur une carte électronique verte",
    },
    caption: {
      en: "A real CPU, the Intel Core i7-6700K from 2015. The metal lid covers the silicon chip and carries its heat to the cooler.",
      ja: "本物のCPUである、2015年のIntel Core i7-6700Kです。金属のふたがシリコンのチップを覆い、チップの熱をクーラーへ伝えます。",
      fr: "Un vrai processeur, l’Intel Core i7-6700K de 2015. Le couvercle métallique recouvre la puce de silicium et transmet sa chaleur au refroidisseur.",
    },
  },
  {
    id: "core-i7-6700k-bottom",
    file: "File:Intel CPU Core i7 6700K Skylake bottom.jpg",
    alt: {
      en: "Underside of an Intel Core i7-6700K, a green board covered in rows of gold pads with tiny components in the middle",
      ja: "Intel Core i7-6700Kの裏側。緑色の基板に金色のパッドが何列も並び、中央に小さな部品がある",
      fr: "Le dessous d’un Intel Core i7-6700K, une carte verte couverte de rangées de plots dorés, avec de minuscules composants au centre",
    },
    caption: {
      en: "The bottom of a Core i7-6700K. Its 1,151 gold pads press onto pins in the motherboard socket and carry power and the bus signals.",
      ja: "Core i7-6700Kの裏側です。1,151個の金色のパッドがマザーボードのソケットのピンに押し当てられ、電源とバスの信号を伝えます。",
      fr: "Le dessous d’un Core i7-6700K. Ses 1 151 plots dorés appuient sur les broches du socket de la carte mère et transportent l’alimentation et les signaux du bus.",
    },
  },
  {
    id: "mos-6502-die",
    file: "File:MOS 6502 die.jpg",
    alt: {
      en: "Microscope photo of the MOS 6502 die, a square of purple and silver circuitry with bond wires at its edges",
      ja: "MOS 6502のダイの顕微鏡写真。紫と銀色の回路が四角く広がり、ふちにボンディングワイヤがついている",
      fr: "Photo au microscope de la puce du MOS 6502, un carré de circuits violets et argentés, avec des fils de connexion sur ses bords",
    },
    caption: {
      en: "The silicon chip inside a MOS 6502, an 8-bit CPU from 1975 that ran the Apple II. Like our toy CPU, it keeps its running result in an accumulator called A.",
      ja: "MOS 6502の中にあるシリコンのチップです。1975年に登場した8ビットのCPUで、Apple IIを動かしました。私たちのおもちゃのCPUと同じように、計算の途中の結果をAというアキュムレータに持っています。",
      fr: "La puce de silicium d’un MOS 6502, un processeur 8 bits de 1975 qui faisait tourner l’Apple II. Comme notre processeur jouet, il garde son résultat en cours dans un accumulateur appelé A.",
    },
  },
  {
    id: "intel-4004-chip",
    file: "File:Intel C4004.jpg",
    alt: {
      en: "An Intel C4004 chip, a white ceramic package with a gold lid and two rows of gold pins",
      ja: "Intel C4004のチップ。金色のふたがついた白いセラミックのパッケージに、金色のピンが2列に並んでいる",
      fr: "Une puce Intel C4004, un boîtier en céramique blanche avec un couvercle doré et deux rangées de broches dorées",
    },
    caption: {
      en: "The Intel 4004 from 1971, the first microprocessor sold commercially. Its 2,300 transistors ran a fetch, decode, execute loop like our toy CPU.",
      ja: "1971年のIntel 4004は、世界で初めて販売されたマイクロプロセッサです。2,300個のトランジスタが、私たちのおもちゃのCPUと同じようにフェッチ、デコード、実行をくり返していました。",
      fr: "L’Intel 4004 de 1971, le premier microprocesseur vendu dans le commerce. Ses 2 300 transistors exécutaient une boucle chargement, décodage, exécution, comme notre processeur jouet.",
    },
  },
  {
    id: "ford-assembly-line-1913",
    file: "File:Ford assembly line - 1913.jpg",
    alt: {
      en: "Black and white photo of workers in caps standing along a waist-high rail, each working on a round metal part",
      ja: "帽子をかぶった作業員たちが腰の高さのレールに沿って並び、それぞれ丸い金属の部品を組み立てている白黒写真",
      fr: "Photo en noir et blanc d’ouvriers en casquette, debout le long d’un rail à hauteur de taille, chacun travaillant sur une pièce métallique ronde",
    },
    caption: {
      en: "A Ford assembly line in 1913. Each worker does one step and slides the part to the next worker. Every station stays busy, like the wash, dry, and fold stations in the laundry demo.",
      ja: "1913年のフォードの工場の組み立てラインです。作業員は1つの工程だけをして、部品を次の人へ送ります。洗濯の例の「洗う」「乾かす」「たたむ」と同じように、どの持ち場も休みなく作業を続けます。",
      fr: "Une chaîne de montage Ford en 1913. Chaque ouvrier fait une étape, puis fait glisser la pièce jusqu’à l’ouvrier suivant. Chaque poste reste occupé, comme les postes lavage, séchage et pliage de la démo de la lessive.",
    },
  },
  {
    id: "intel-486-die-package",
    file: "File:80486 open.jpg",
    alt: {
      en: "An opened Intel 486 package, a small rectangular silicon chip in the middle surrounded by rows of gold pins",
      ja: "ふたを開けたIntel 486のパッケージ。中央に小さな長方形のシリコンのチップがあり、そのまわりを金色のピンの列が囲んでいる",
      fr: "Un boîtier Intel 486 ouvert, avec une petite puce de silicium rectangulaire au centre, entourée de rangées de broches dorées",
    },
    caption: {
      en: "An Intel 486 CPU with its lid off, so you can see the silicon chip in the middle. The 486 has a 5-stage pipeline, one stage more than ours. It can finish a simple instruction on every clock tick.",
      ja: "ふたを外したIntel 486のCPUで、中央にシリコンのチップが見えます。486のパイプラインは5段で、私たちのパイプラインより1段多くなっています。簡単な命令なら、クロックが1回ティックするごとに1つ完了できます。",
      fr: "Un processeur Intel 486 sans son couvercle, qui laisse voir la puce de silicium au centre. Le 486 a un pipeline à 5 étages, un de plus que le nôtre. Il peut terminer une instruction simple à chaque tic d’horloge.",
    },
  },
  {
    id: "amd-phenom-x4-die",
    file: "File:Amd phenom die.jpg",
    alt: {
      en: "Die of an AMD Phenom quad-core processor, a colorful square of circuit blocks split into four matching quarters",
      ja: "AMD Phenomクアッドコアプロセッサのダイ。カラフルな回路のブロックが四角く並び、そっくりな4つの区画に分かれている",
      fr: "La puce d’un processeur quadricœur AMD Phenom, un carré coloré de blocs de circuits divisé en quatre quarts identiques",
    },
    caption: {
      en: "An AMD Phenom chip from 2007 has 4 cores, like the 4-core setting in the demo above. The cores are four matching copies of the same circuit, mirrored around the middle.",
      ja: "2007年のAMD Phenomのチップには、上のデモの4コア設定と同じく4つのコアがあります。4つのコアは同じ回路のそっくりなコピーで、中央を境に鏡写しに並んでいます。",
      fr: "Une puce AMD Phenom de 2007 a 4 cœurs, comme le réglage à 4 cœurs de la démo ci-dessus. Les cœurs sont quatre copies identiques du même circuit, disposées en miroir autour du centre.",
    },
  },
  {
    id: "core-i9-13900k-die-labeled",
    file: "File:Intel Core i9-13900K Labelled Die Shot.jpg",
    alt: {
      en: "Die shot of an Intel Core i9-13900K with colored labels on 8 P-cores, 16 E-cores, the caches, the GPU and the memory controller",
      ja: "Intel Core i9-13900Kのダイの写真。8個のPコア、16個のEコア、キャッシュ、GPU、メモリコントローラに色つきのラベルがついている",
      fr: "Photo de la puce d’un Intel Core i9-13900K, avec des étiquettes de couleur sur les 8 P-cores, les 16 E-cores, les caches, le GPU et le contrôleur mémoire",
    },
    caption: {
      en: "An Intel Core i9-13900K die from 2022, with labels added. Each of its 8 large P-cores and 16 small E-cores runs its own stream of instructions.",
      ja: "2022年のIntel Core i9-13900Kのダイに、ラベルを書き加えたものです。8個の大きなPコアと16個の小さなEコアは、それぞれが自分の命令の流れを実行します。",
      fr: "Une puce Intel Core i9-13900K de 2022, avec des étiquettes ajoutées. Chacun de ses 8 grands P-cores et de ses 16 petits E-cores exécute son propre flux d’instructions.",
    },
  },
  {
    id: "frontier-supercomputer",
    file: "File:Frontier Supercomputer (2).jpg",
    alt: {
      en: "Rows of black Frontier supercomputer cabinets packed with blue cables in a bright data center",
      ja: "明るいデータセンターに、青いケーブルがぎっしり詰まった黒いスーパーコンピュータFrontierのキャビネットが何列も並んでいる",
      fr: "Des rangées d’armoires noires du supercalculateur Frontier, remplies de câbles bleus, dans un centre de données lumineux",
    },
    caption: {
      en: "The Frontier supercomputer at Oak Ridge National Laboratory. Its cabinets hold more than 9,000 CPUs with 64 cores each. One big program can split its work across all of them.",
      ja: "オークリッジ国立研究所のスーパーコンピュータFrontierです。キャビネットには64コアのCPUが9,000個以上入っています。1つの大きなプログラムの仕事を、そのすべてに分けて実行できます。",
      fr: "Le supercalculateur Frontier, au laboratoire national d’Oak Ridge. Ses armoires contiennent plus de 9 000 processeurs de 64 cœurs chacun. Un seul gros programme peut répartir son travail sur tous ces processeurs.",
    },
  },
] as const satisfies readonly PhotoSpec[];
