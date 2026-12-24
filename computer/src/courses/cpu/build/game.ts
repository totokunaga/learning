import type { Bi } from "../../../i18n";
import type { LessonId } from "..";

export type PartKind =
  | "sand"
  | "ingot"
  | "wafer"
  | "doped"
  | "transistor"
  | "clock"
  | "gate"
  | "adder"
  | "register"
  | "core"
  | "pipeline"
  | "chip";

export type Choice = { label: Bi; why: Bi };

export type Step = {
  part: PartKind;
  name: Bi;
  lesson: LessonId;
  prompt: Bi;
  answer: Choice;
  distractors: readonly Choice[];
};

export const STEPS: readonly Step[] = [
  {
    part: "sand",
    name: { en: "Quartz sand", ja: "石英の砂", fr: "Sable de quartz" },
    lesson: "silicon",
    prompt: {
      en: "Every CPU starts as a raw material from the ground. What do you start with?",
      ja: "どのCPUも、地面からとれる原料から始まります。何から始めますか？",
      fr: "Tout processeur commence par une matière première tirée du sol. Par quoi commencez-vous ?",
    },
    answer: {
      label: { en: "Quartz sand", ja: "石英の砂", fr: "Sable de quartz" },
      why: {
        en: "Quartz sand is silicon dioxide, silicon atoms bonded to oxygen. Silicon makes up about 28% of Earth's crust by mass, so there is plenty of it.",
        ja: "石英の砂は二酸化ケイ素で、シリコン原子に酸素原子が結びついたものです。シリコンは地殻の重さの約28%を占めているので、たくさんあります。",
        fr: "Le sable de quartz est du dioxyde de silicium, c’est-à-dire des atomes de silicium liés à de l’oxygène. Le silicium représente environ 28 % de la masse de la croûte terrestre, il y en a donc en abondance.",
      },
    },
    distractors: [
      {
        label: { en: "Germanium", ja: "ゲルマニウム", fr: "Germanium" },
        why: {
          en: "The first transistor, in 1947, was made of germanium. But germanium transistors stop working well when they get hot, and germanium's oxide dissolves in water. Silicon took over in the 1960s.",
          ja: "1947年の最初のトランジスタは、ゲルマニウムでできていました。でもゲルマニウムのトランジスタは熱くなるとうまく動かなくなり、その酸化物は水に溶けてしまいます。1960年代には、シリコンが取って代わりました。",
          fr: "Le premier transistor, en 1947, était en germanium. Mais les transistors au germanium fonctionnent mal quand ils chauffent, et l’oxyde de germanium se dissout dans l’eau. Le silicium l’a remplacé dans les années 1960.",
        },
      },
      {
        label: { en: "Copper", ja: "銅", fr: "Cuivre" },
        why: {
          en: "Copper always conducts, so it can't switch a current off. Chips use copper for the wiring above the transistors.",
          ja: "銅はいつも電気を通すので、電流を止められません。チップでは、トランジスタの上の配線に銅を使います。",
          fr: "Le cuivre conduit toujours, il ne peut donc pas couper un courant. Dans les puces, le cuivre sert aux fils situés au-dessus des transistors.",
        },
      },
    ],
  },
  {
    part: "ingot",
    name: { en: "Silicon ingot", ja: "シリコンのインゴット", fr: "Lingot de silicium" },
    lesson: "silicon",
    prompt: {
      en: "You heat the sand with carbon to pull out the oxygen, then clean the silicon until it is 99.9999999% pure, and melt it in a crucible. How do you turn the melt into one big crystal?",
      ja: "砂を炭素といっしょに熱して酸素を取り除き、純度99.9999999%になるまで不純物を取り除いたシリコンを、るつぼで溶かしました。溶けたシリコンを、1つの大きな結晶にするにはどうしますか？",
      fr: "Vous chauffez le sable avec du carbone pour en retirer l’oxygène, puis vous purifiez le silicium jusqu’à 99,9999999 %, et vous le faites fondre dans un creuset. Comment transformer ce bain fondu en un seul gros cristal ?",
    },
    answer: {
      label: {
        en: "Dip in a seed crystal and pull it up slowly while it spins",
        ja: "種結晶を浸し、回転させながらゆっくり引き上げる",
        fr: "Plonger un germe cristallin, puis le tirer lentement en rotation",
      },
      why: {
        en: "Atoms from the melt attach to the seed in the same pattern. The crystal grows into one big cylinder, called an ingot, with its atoms lined up all the way through.",
        ja: "溶けたシリコンの原子が、種結晶と同じ並び方でくっついていきます。結晶は大きな円柱に育ちます。これがインゴットで、端から端まで原子が同じパターンで並んでいます。",
        fr: "Les atomes du bain se fixent sur le germe en suivant le même motif. Le cristal grandit en un gros cylindre, appelé lingot, dont les atomes sont alignés d’un bout à l’autre.",
      },
    },
    distractors: [
      {
        label: { en: "Pour it into a mold and let it cool", ja: "型に流しこんで冷ます", fr: "Le verser dans un moule et laisser refroidir" },
        why: {
          en: "A mold gives the atoms no pattern to copy. Factories grow the ingot from a seed crystal, so the atoms line up in one pattern all the way through.",
          ja: "型には、原子がまねをする並び方がありません。工場では種結晶からインゴットを育てるので、端から端まで原子が同じパターンで並びます。",
          fr: "Un moule ne donne aux atomes aucun motif à copier. Les usines font croître le lingot à partir d’un germe cristallin, pour que les atomes suivent un seul motif d’un bout à l’autre.",
        },
      },
      {
        label: { en: "Heat it in oxygen", ja: "酸素の中で熱する", fr: "Le chauffer dans l’oxygène" },
        why: {
          en: "Heating silicon in oxygen grows a layer of silicon dioxide, which is an insulator. You will need that layer later, under each transistor's gate. First you need the crystal.",
          ja: "シリコンを酸素の中で熱すると、絶縁体である二酸化ケイ素の層ができます。この層は、あとでトランジスタのゲートの下に使います。まずは結晶が必要です。",
          fr: "Chauffer du silicium dans l’oxygène fait croître une couche de dioxyde de silicium, qui est un isolant. Vous aurez besoin de cette couche plus tard, sous la grille de chaque transistor. Il vous faut d’abord le cristal.",
        },
      },
    ],
  },
  {
    part: "wafer",
    name: { en: "Wafers", ja: "ウェハ", fr: "Wafers" },
    lesson: "silicon",
    prompt: {
      en: "Your ingot is 30 cm across. How do you get flat surfaces to print circuits on?",
      ja: "インゴットの直径は30 cmです。回路を焼き付ける平らな面は、どうやって作りますか？",
      fr: "Votre lingot mesure 30 cm de diamètre. Comment obtenir des surfaces planes sur lesquelles imprimer des circuits ?",
    },
    answer: {
      label: {
        en: "Slice it into thin wafers with a diamond saw, then polish them",
        ja: "ダイヤモンドのノコギリで薄いウェハに切り、磨く",
        fr: "Le découper en fins wafers à la scie diamantée, puis les polir",
      },
      why: {
        en: "Each wafer is polished until it is smoother than a mirror. Next, light shining through masks prints the circuit onto it, one layer at a time.",
        ja: "ウェハは1枚ずつ、鏡よりもなめらかになるまで磨かれます。このあと、マスクに通した光で、回路を1層ずつ焼き付けます。",
        fr: "Chaque wafer est poli jusqu’à devenir plus lisse qu’un miroir. Ensuite, de la lumière passe à travers des masques et y imprime le circuit, une couche à la fois.",
      },
    },
    distractors: [
      {
        label: { en: "Cut it into small dies", ja: "小さなダイに切り分ける", fr: "Le découper en petites puces" },
        why: {
          en: "Dies come later. The circuits are printed on a whole wafer first, and then a saw cuts the wafer into dies.",
          ja: "ダイに切り分けるのは、もっとあとです。先にウェハ全体に回路を焼き付けてから、ノコギリでダイに切り分けます。",
          fr: "Les puces viennent plus tard. On imprime d’abord les circuits sur un wafer entier, puis une scie découpe le wafer en puces.",
        },
      },
      {
        label: { en: "Seal it in a package", ja: "パッケージに封じこめる", fr: "L’enfermer dans un boîtier" },
        why: {
          en: "Sealing in a package is the last step of making a chip. The package holds tested dies and connects them to a circuit board.",
          ja: "パッケージに封じこめるのは、チップ作りの最後の工程です。検査を終えたダイを入れて、回路基板につなげるようにします。",
          fr: "La mise en boîtier est la dernière étape de la fabrication d’une puce. Le boîtier reçoit les puces testées et les relie à une carte électronique.",
        },
      },
    ],
  },
  {
    part: "doped",
    name: { en: "Doped silicon", ja: "ドーピングしたシリコン", fr: "Silicium dopé" },
    lesson: "silicon",
    prompt: {
      en: "Pure silicon barely conducts, because every electron is locked in a bond. You need n-type silicon, with extra free electrons. What do you add?",
      ja: "純粋なシリコンは、電子がすべて結合に閉じこめられているので、電気をあまり通しません。余分な自由電子を持つn型シリコンが必要です。何を加えますか？",
      fr: "Le silicium pur conduit à peine, car chaque électron est bloqué dans une liaison. Il vous faut du silicium de type n, avec des électrons libres en plus. Qu’ajoutez-vous ?",
    },
    answer: {
      label: { en: "A few phosphorus atoms", ja: "少しのリン原子", fr: "Quelques atomes de phosphore" },
      why: {
        en: "Phosphorus has 5 valence electrons. Four fit into bonds, and the fifth is free to move and carry current.",
        ja: "リンは価電子を5個持っています。4個は結合に収まり、余った1個が自由に動いて電流を運びます。",
        fr: "Le phosphore a 5 électrons de valence. Quatre trouvent leur place dans des liaisons, et le cinquième est libre de se déplacer et de transporter le courant.",
      },
    },
    distractors: [
      {
        label: { en: "A few boron atoms", ja: "少しのホウ素原子", fr: "Quelques atomes de bore" },
        why: {
          en: "Boron has only 3 valence electrons, so it leaves a bond one electron short. That gap is a hole, so boron makes p-type silicon, not n-type.",
          ja: "ホウ素は価電子を3個しか持たないので、結合の1本で電子が1個足りなくなります。この空きが正孔です。ホウ素でできるのは、n型ではなくp型のシリコンです。",
          fr: "Le bore n’a que 3 électrons de valence, il manque donc un électron à l’une des liaisons. Ce manque est un trou : le bore donne du silicium de type p, pas de type n.",
        },
      },
      {
        label: { en: "More pure silicon", ja: "さらに純粋なシリコン", fr: "Du silicium encore plus pur" },
        why: {
          en: "In pure silicon, every electron is locked in a bond. Doping means replacing a tiny fraction of the silicon atoms with atoms of another element.",
          ja: "純粋なシリコンでは、電子がすべて結合に閉じこめられています。ドーピングとは、シリコン原子のほんの一部を別の元素の原子に置きかえることです。",
          fr: "Dans le silicium pur, chaque électron est bloqué dans une liaison. Doper, c’est remplacer une infime partie des atomes de silicium par des atomes d’un autre élément.",
        },
      },
      {
        label: { en: "A few copper atoms", ja: "少しの銅原子", fr: "Quelques atomes de cuivre" },
        why: {
          en: "Copper goes into the wiring layers above the transistors. Doping uses phosphorus for n-type silicon and boron for p-type silicon.",
          ja: "銅は、トランジスタの上にある配線の層に使います。ドーピングでは、n型にはリンを、p型にはホウ素を使います。",
          fr: "Le cuivre sert aux couches de fils au-dessus des transistors. Pour doper, on utilise le phosphore pour le silicium de type n et le bore pour le silicium de type p.",
        },
      },
    ],
  },
  {
    part: "transistor",
    name: { en: "Transistor", ja: "トランジスタ", fr: "Transistor" },
    lesson: "transistor",
    prompt: {
      en: "Build a MOSFET on p-type silicon. It has two n-type islands, the source and the drain. What goes on top, between them?",
      ja: "p型シリコンの上にMOSFETを作ります。n型の島が2つあり、ソースとドレインになります。その間の上には、何を置きますか？",
      fr: "Construisez un MOSFET sur du silicium de type p. Il a deux îlots de type n, la source et le drain. Que placez-vous au-dessus, entre les deux ?",
    },
    answer: {
      label: { en: "A gate on a thin layer of oxide", ja: "薄い酸化膜の上にのせたゲート", fr: "Une grille sur une fine couche d’oxyde" },
      why: {
        en: "A positive voltage on the gate pulls electrons up under the oxide. They form a channel that connects the source to the drain. Take the voltage away and the channel disappears.",
        ja: "ゲートにプラスの電圧をかけると、電子が酸化膜のすぐ下に引き寄せられます。その電子が、ソースとドレインをつなぐチャネルになります。電圧をなくすと、チャネルは消えます。",
        fr: "Une tension positive sur la grille attire des électrons juste sous l’oxyde. Ils forment un canal qui relie la source au drain. Supprimez la tension, et le canal disparaît.",
      },
    },
    distractors: [
      {
        label: { en: "A copper wire from the source to the drain", ja: "ソースからドレインへつないだ銅の配線", fr: "Un fil de cuivre de la source au drain" },
        why: {
          en: "Copper always conducts, so current would flow all the time. The switch could never turn off.",
          ja: "銅はいつも電気を通すので、電流がずっと流れてしまいます。これではスイッチをOFFにできません。",
          fr: "Le cuivre conduit toujours, donc le courant passerait en permanence. L’interrupteur ne pourrait jamais être éteint.",
        },
      },
      {
        label: {
          en: "A gate that touches the silicon, with no oxide",
          ja: "酸化膜なしで、シリコンにじかにふれるゲート",
          fr: "Une grille qui touche le silicium, sans oxyde",
        },
        why: {
          en: "The oxide keeps the gate from touching the silicon. It stops current from passing through the gate into the silicon.",
          ja: "酸化膜は、ゲートがシリコンにふれないようにしています。ゲートからシリコンへ電流が流れこむのを止めているのです。",
          fr: "L’oxyde empêche la grille de toucher le silicium. Il bloque le courant qui passerait de la grille vers le silicium.",
        },
      },
    ],
  },
  {
    part: "clock",
    name: { en: "Clock", ja: "クロック", fr: "Horloge" },
    lesson: "signals",
    prompt: {
      en: "Each bit of a number travels on its own wire, and the wires have different lengths. A bit on a short wire arrives first. How do you make sure the receiver reads the number that was sent?",
      ja: "数の各ビットは、それぞれ別の配線を伝わります。配線の長さはまちまちで、短い配線のビットが先に届きます。受け手が、送られた数を正しく読めるようにするにはどうしますか？",
      fr: "Chaque bit d’un nombre circule sur son propre fil, et les fils n’ont pas tous la même longueur. Un bit sur un fil court arrive en premier. Comment garantir que le récepteur lit bien le nombre envoyé ?",
    },
    answer: {
      label: { en: "Add a clock that ticks at a steady rate", ja: "一定の速さでティックを刻むクロックを加える", fr: "Ajouter une horloge aux tics réguliers" },
      why: {
        en: "On every tick, each part reads its inputs and updates its output. The new outputs then have a whole tick, until the next one, to arrive. A tick must last longer than a signal takes on the slowest path.",
        ja: "ティックのたびに、各部品は入力を読み取って、出力を更新します。新しい出力は、次のティックまでの丸1ティックの間に、伝わって落ち着けばよいのです。1ティックは、いちばん遅い経路を信号が伝わる時間よりも長くなければなりません。",
        fr: "À chaque tic, chaque composant lit ses entrées et met à jour sa sortie. Les nouvelles sorties ont ensuite un tic entier, jusqu’au suivant, pour arriver. Un tic doit durer plus longtemps que le trajet d’un signal sur le chemin le plus lent.",
      },
    },
    distractors: [
      {
        label: { en: "Read the wires the moment any one changes", ja: "どれかの配線が変わったら、すぐに読む", fr: "Lire les fils dès que l’un d’eux change" },
        why: {
          en: "The bit on the short wire changes first, so for a moment the wires show a number that was never sent. The lesson's demo with no clock shows this.",
          ja: "短い配線のビットが先に変わるので、一瞬、送っていない数が配線に現れます。レッスンの「クロックなし」の例が、まさにこれです。",
          fr: "Le bit du fil court change en premier, donc pendant un instant, les fils affichent un nombre qui n’a jamais été envoyé. La démo sans horloge de la leçon le montre.",
        },
      },
      {
        label: { en: "Make the ticks as short as possible", ja: "ティックをできるだけ短くする", fr: "Raccourcir les tics au maximum" },
        why: {
          en: "If a tick is shorter than the slowest path, the receiver reads before the last bit arrives. The slowest path sets how fast a chip can run.",
          ja: "1ティックがいちばん遅い経路より短いと、最後のビットが届く前に受け手が読んでしまいます。チップがどこまで速く動けるかは、いちばん遅い経路で決まります。",
          fr: "Si un tic est plus court que le chemin le plus lent, le récepteur lit avant l’arrivée du dernier bit. C’est le chemin le plus lent qui fixe la vitesse maximale d’une puce.",
        },
      },
      {
        label: { en: "Use analog signals instead of 0 and 1", ja: "0と1ではなく、アナログ信号を使う", fr: "Utiliser des signaux analogiques, pas 0 et 1" },
        why: {
          en: "In an analog signal, any noise changes the message. A digital signal only has to be high or low, so a little noise doesn't change it.",
          ja: "アナログ信号では、どんなノイズでもメッセージが変わってしまいます。デジタル信号は高いか低いかだけを伝えればよいので、少しのノイズでは変わりません。",
          fr: "Dans un signal analogique, le moindre bruit modifie le message. Un signal numérique doit seulement être haut ou bas, donc un peu de bruit ne le change pas.",
        },
      },
    ],
  },
  {
    part: "gate",
    name: { en: "NAND gate", ja: "NANDゲート", fr: "Porte NAND" },
    lesson: "gates",
    prompt: {
      en: "Wire two pMOS and two nMOS transistors into a NAND gate. Its output must be 0 only when inputs A and B are both 1. Which layout works?",
      ja: "pMOS 2個とnMOS 2個を、NANDゲートにつなぎます。出力が0になるのは、入力AとBが両方とも1のときだけです。どのつなぎ方がうまくいきますか？",
      fr: "Reliez deux transistors pMOS et deux nMOS pour former une porte NAND. Sa sortie doit valoir 0 seulement quand les entrées A et B valent toutes les deux 1. Quel montage fonctionne ?",
    },
    answer: {
      label: {
        en: "Two nMOS in series to ground, two pMOS in parallel to the power line",
        ja: "グラウンド側にnMOS 2個を直列、電源線側にpMOS 2個を並列",
        fr: "Deux nMOS en série côté masse, deux pMOS en parallèle côté alimentation",
      },
      why: {
        en: "The output reaches ground only when both nMOS transistors are on, like a hallway with two doors in a row. If either input is 0, one of the side-by-side pMOS transistors connects the output to the power line.",
        ja: "出力がグラウンドにつながるのは、2個のnMOSが両方ともONのときだけです。2枚のドアが前後に並んだ廊下と同じです。どちらかの入力が0なら、横に並んだpMOSのどちらかが、出力を電源線につなぎます。",
        fr: "La sortie n’est reliée à la masse que si les deux transistors nMOS conduisent, comme un couloir avec deux portes à la suite. Si l’une des entrées vaut 0, l’un des pMOS placés côte à côte relie la sortie à la ligne d’alimentation.",
      },
    },
    distractors: [
      {
        label: {
          en: "Two nMOS in parallel to ground, two pMOS in series to the power line",
          ja: "グラウンド側にnMOS 2個を並列、電源線側にpMOS 2個を直列",
          fr: "Deux nMOS en parallèle côté masse, deux pMOS en série côté alimentation",
        },
        why: {
          en: "Side by side, either nMOS alone connects the output to ground. The output would be 0 when only A is 1, but a NAND outputs 1 there.",
          ja: "並列だと、どちらか1個のnMOSがONになるだけで、出力がグラウンドにつながります。Aだけが1のときに出力が0になりますが、NANDならそこは1です。",
          fr: "Côte à côte, un seul nMOS suffit à relier la sortie à la masse. La sortie vaudrait 0 quand seule l’entrée A vaut 1, alors qu’une porte NAND donne 1 dans ce cas.",
        },
      },
      {
        label: {
          en: "Two pMOS in series to ground, two nMOS in parallel to the power line",
          ja: "グラウンド側にpMOS 2個を直列、電源線側にnMOS 2個を並列",
          fr: "Deux pMOS en série côté masse, deux nMOS en parallèle côté alimentation",
        },
        why: {
          en: "The two kinds are swapped. A pMOS turns on when its gate is 0, so this output would connect to ground when both inputs are 0, but a NAND outputs 1 there. In CMOS, the pMOS transistors sit next to the power line and the nMOS transistors sit next to ground.",
          ja: "2種類が入れかわっています。pMOSはゲートが0のときにONになるので、この回路では両方の入力が0のときに出力がグラウンドにつながります。でもNANDなら、そこは1です。CMOSでは、pMOSを電源線の側に、nMOSをグラウンドの側に置きます。",
          fr: "Les deux types sont inversés. Un pMOS conduit quand sa grille vaut 0 : cette sortie serait donc reliée à la masse quand les deux entrées valent 0, alors qu’une porte NAND donne 1 dans ce cas. En CMOS, les transistors pMOS se placent du côté de l’alimentation, et les nMOS du côté de la masse.",
        },
      },
    ],
  },
  {
    part: "adder",
    name: { en: "Adder", ja: "加算器", fr: "Additionneur" },
    lesson: "adder",
    prompt: {
      en: "Adding two bits gives a sum bit and a carry bit. The sum is 1 only when the inputs differ, and the carry is 1 only when both are 1. Which two gates make this half adder?",
      ja: "1ビットどうしを足すと、和のビットと繰り上がりのビットが出ます。和が1になるのは入力が異なるときだけ、繰り上がりが1になるのは両方が1のときだけです。この半加算器は、どの2つのゲートで作れますか？",
      fr: "Additionner deux bits donne un bit de somme et un bit de retenue. La somme vaut 1 seulement quand les entrées diffèrent, et la retenue vaut 1 seulement quand les deux valent 1. Quelles deux portes forment ce demi-additionneur ?",
    },
    answer: {
      label: { en: "XOR for the sum, AND for the carry", ja: "和にXOR、繰り上がりにAND", fr: "XOR pour la somme, AND pour la retenue" },
      why: {
        en: "XOR outputs 1 when its inputs differ, and AND outputs 1 when both are 1. Two half adders and an OR make a full adder, and four full adders in a row add 4-bit numbers.",
        ja: "XORは入力が異なるときに1を、ANDは両方が1のときに1を出力します。半加算器2つとORで全加算器ができ、全加算器を4つ並べると4ビットの数を足せます。",
        fr: "XOR donne 1 quand ses entrées diffèrent, et AND donne 1 quand les deux valent 1. Deux demi-additionneurs et une porte OR forment un additionneur complet, et quatre additionneurs complets à la suite additionnent des nombres de 4 bits.",
      },
    },
    distractors: [
      {
        label: { en: "AND for the sum, XOR for the carry", ja: "和にAND、繰り上がりにXOR", fr: "AND pour la somme, XOR pour la retenue" },
        why: {
          en: "That is swapped. For 1 + 0 it gives sum 0 and carry 1, which reads as 10, or two. The right answer is sum 1 and carry 0.",
          ja: "逆になっています。1 + 0 で和が0、繰り上がりが1になり、10、つまり2と読めてしまいます。正しくは、和が1で繰り上がりが0です。",
          fr: "C’est inversé. Pour 1 + 0, on obtient une somme de 0 et une retenue de 1, ce qui se lit 10, soit deux. La bonne réponse est une somme de 1 et une retenue de 0.",
        },
      },
      {
        label: { en: "OR for the sum, AND for the carry", ja: "和にOR、繰り上がりにAND", fr: "OR pour la somme, AND pour la retenue" },
        why: {
          en: "OR also outputs 1 when both inputs are 1. Then 1 + 1 gives sum 1 and carry 1, which reads as 11, or three. The right answer is 10.",
          ja: "ORは、両方の入力が1のときも1を出力します。すると 1 + 1 で和が1、繰り上がりが1になり、11、つまり3になってしまいます。正しい答えは10です。",
          fr: "OR donne aussi 1 quand les deux entrées valent 1. Alors 1 + 1 donne une somme de 1 et une retenue de 1, ce qui se lit 11, soit trois. La bonne réponse est 10.",
        },
      },
    ],
  },
  {
    part: "register",
    name: { en: "Register", ja: "レジスタ", fr: "Registre" },
    lesson: "memory",
    prompt: {
      en: "The CPU must keep a number from one tick to the next. Which circuit stores all 8 bits of a number at the same instant?",
      ja: "CPUは、ある数を次のティックまで覚えておく必要があります。8ビットの数のすべてのビットを、同じ瞬間に記憶する回路はどれですか？",
      fr: "Le processeur doit garder un nombre d’un tic au suivant. Quel circuit enregistre les 8 bits d’un nombre au même instant ?",
    },
    answer: {
      label: { en: "8 flip-flops that share one clock wire", ja: "1本のクロック線を共有する8個のフリップフロップ", fr: "8 bascules qui partagent un fil d’horloge" },
      why: {
        en: "A flip-flop copies its D input only at the rising edge of the clock. All 8 copy at the same edge, so the register never holds half of an old number and half of a new one.",
        ja: "フリップフロップは、クロックの立ち上がりの瞬間にだけDの値を写し取ります。8個が同じ立ち上がりで写し取るので、レジスタが古い数の半分と新しい数の半分を持つことはありません。",
        fr: "Une bascule copie son entrée D seulement au front montant de l’horloge. Les 8 bascules copient sur le même front, donc le registre ne contient jamais la moitié d’un ancien nombre et la moitié d’un nouveau.",
      },
    },
    distractors: [
      {
        label: { en: "8 D latches with enable held at 1", ja: "Eを1にしたままの8個のDラッチ", fr: "8 verrous D avec E maintenu à 1" },
        why: {
          en: "While E is 1, a D latch is transparent, and Q follows D. Every change of D gets through, so the latch never keeps the value from one instant.",
          ja: "Eが1の間、Dラッチは「透過」状態で、QはDに合わせて変わります。Dの変化がすべて通り抜けるので、ある一瞬の値を保てません。",
          fr: "Tant que E vaut 1, un verrou D est transparent, et Q suit D. Chaque changement de D passe, donc le verrou ne garde jamais la valeur d’un instant précis.",
        },
      },
      {
        label: { en: "8 AND gates, one for each bit", ja: "1ビットに1個ずつ、8個のANDゲート", fr: "8 portes AND, une par bit" },
        why: {
          en: "A gate has no memory. Its output depends only on its inputs right now, so the answer is gone as soon as the inputs change.",
          ja: "ゲートには記憶がありません。出力は今の入力だけで決まるので、入力が変わればすぐに答えは消えてしまいます。",
          fr: "Une porte n’a pas de mémoire. Sa sortie ne dépend que de ses entrées à cet instant, donc le résultat disparaît dès que les entrées changent.",
        },
      },
      {
        label: { en: "A cache next to the core", ja: "コアのそばのキャッシュ", fr: "Un cache près du cœur" },
        why: {
          en: "A cache keeps copies of data from RAM close to the core. The numbers the CPU is working on right now live in registers, the fastest memory.",
          ja: "キャッシュは、RAMのデータのコピーをコアの近くに置いておくものです。CPUが今まさに使っている数は、いちばん速いメモリであるレジスタに入っています。",
          fr: "Un cache garde près du cœur des copies de données de la RAM. Les nombres sur lesquels le processeur travaille en ce moment se trouvent dans les registres, la mémoire la plus rapide.",
        },
      },
    ],
  },
  {
    part: "core",
    name: { en: "CPU core", ja: "CPUのコア", fr: "Cœur de processeur" },
    lesson: "cpu-cycle",
    prompt: {
      en: "Wire a PC, an IR, a control unit, registers, and an ALU into a CPU. What does it repeat to run a program?",
      ja: "PC、IR、制御装置、レジスタ、ALUをつないでCPUにします。プログラムを動かすために、CPUは何をくり返しますか？",
      fr: "Reliez un PC, un IR, une unité de contrôle, des registres et une UAL pour former un processeur. Que répète-t-il pour exécuter un programme ?",
    },
    answer: {
      label: {
        en: "Fetch the instruction at the PC's address, decode it, execute it",
        ja: "PCのアドレスにある命令をフェッチし、デコードして、実行する",
        fr: "Charger l’instruction à l’adresse du PC, la décoder, l’exécuter",
      },
      why: {
        en: "The instruction goes into the IR. The control unit decodes it and tells every other part what to do, and the ALU does any math. Every app runs on this same loop.",
        ja: "命令はIRに入ります。制御装置がそれをデコードして、ほかのすべての部品に何をするかを指示し、計算はALUがします。どのアプリも、この同じくり返しの上で動いています。",
        fr: "L’instruction va dans l’IR. L’unité de contrôle la décode et indique à chaque autre composant ce qu’il doit faire, et l’UAL fait les calculs. Toutes les applications tournent sur cette même boucle.",
      },
    },
    distractors: [
      {
        label: {
          en: "Decode the instruction, then fetch it, then execute it",
          ja: "命令をデコードしてから、フェッチして、実行する",
          fr: "Décoder l’instruction, puis la charger, puis l’exécuter",
        },
        why: {
          en: "The CPU can't decode an instruction it hasn't fetched yet. Fetch gets the instruction from memory, and decode works out what it means.",
          ja: "まだフェッチしていない命令は、デコードできません。フェッチでメモリから命令を取ってきて、デコードでその意味を読み解きます。",
          fr: "Le processeur ne peut pas décoder une instruction qu’il n’a pas encore chargée. Le chargement va chercher l’instruction en mémoire, et le décodage détermine ce qu’elle signifie.",
        },
      },
      {
        label: {
          en: "Find the loops in the program and repeat them",
          ja: "プログラムの中のループを見つけて、くり返す",
          fr: "Trouver les boucles du programme et les répéter",
        },
        why: {
          en: "The CPU has no concept of a loop. A jump only writes a new address into the PC, and the CPU fetches from whatever address the PC holds.",
          ja: "CPU自体は、ループというものを知りません。ジャンプ命令はPCに新しいアドレスを書き込むだけで、CPUはPCが指しているアドレスから命令をフェッチします。",
          fr: "Le processeur ne connaît pas la notion de boucle. Un saut écrit seulement une nouvelle adresse dans le PC, et le processeur charge l’instruction qui se trouve à l’adresse contenue dans le PC, quelle qu’elle soit.",
        },
      },
      {
        label: { en: "Send the whole program to the ALU at once", ja: "プログラム全体を一度にALUへ送る", fr: "Envoyer tout le programme à l’UAL d’un coup" },
        why: {
          en: "The ALU only does the math that one instruction asks for. A program is a list of instructions in RAM, and the CPU fetches them one by one.",
          ja: "ALUがするのは、1つの命令が求める計算だけです。プログラムはRAMにある命令の並びで、CPUはそれを1つずつフェッチします。",
          fr: "L’UAL fait seulement le calcul demandé par une instruction. Un programme est une liste d’instructions en RAM, et le processeur les charge une par une.",
        },
      },
    ],
  },
  {
    part: "pipeline",
    name: { en: "Pipeline", ja: "パイプライン", fr: "Pipeline" },
    lesson: "pipeline",
    prompt: {
      en: "Your CPU finishes each instruction before it fetches the next, so the fetch and decode hardware sit idle while the ALU works. How do you finish more instructions per second?",
      ja: "このCPUは、1つの命令を終えてから次の命令をフェッチします。そのため、ALUが働いている間、フェッチとデコードの部品は何もしていません。1秒あたりに完了する命令を増やすには、どうしますか？",
      fr: "Votre processeur termine chaque instruction avant de charger la suivante, donc les circuits de chargement et de décodage restent inactifs pendant que l’UAL travaille. Comment terminer plus d’instructions par seconde ?",
    },
    answer: {
      label: {
        en: "Overlap them, with each stage working on a different instruction",
        ja: "命令を重ねて進め、ステージごとに別の命令を受け持つ",
        fr: "Les chevaucher, chaque étage traitant une instruction différente",
      },
      why: {
        en: "Each stage has its own hardware, so a 4-stage pipeline holds up to four instructions at once. Each one still takes 4 cycles, but once the pipeline is full, one finishes every cycle.",
        ja: "ステージごとに部品が分かれているので、4段のパイプラインには最大4つの命令が同時に入ります。1つの命令にはやはり4サイクルかかりますが、パイプラインがいっぱいになると、毎サイクル1つの命令が完了します。",
        fr: "Chaque étage a ses propres circuits, donc un pipeline à 4 étages contient jusqu’à quatre instructions à la fois. Chacune prend toujours 4 cycles, mais une fois le pipeline plein, une instruction se termine à chaque cycle.",
      },
    },
    distractors: [
      {
        label: {
          en: "Start each instruction only after the last one has finished all four stages",
          ja: "前の命令が4つのステージをすべて終えてから、次の命令を始める",
          fr: "Ne lancer une instruction qu’après les quatre étages de la précédente",
        },
        why: {
          en: "That is a CPU with no pipeline. Every instruction still takes 4 cycles, and three of the four stages sit idle at any moment, so nothing finishes sooner.",
          ja: "それはパイプラインのないCPUです。どの命令にも4サイクルかかり、いつも4つのステージのうち3つが何もしていないので、何も速く終わりません。",
          fr: "C’est un processeur sans pipeline. Chaque instruction prend toujours 4 cycles, et à tout moment, trois des quatre étages restent inactifs, donc rien ne se termine plus tôt.",
        },
      },
      {
        label: { en: "Add a bigger cache", ja: "キャッシュを大きくする", fr: "Agrandir le cache" },
        why: {
          en: "A cache makes reading from RAM faster. It doesn't give the fetch and decode hardware anything to do while the ALU is busy.",
          ja: "キャッシュは、RAMからの読み込みを速くします。でも、ALUが働いている間に、フェッチとデコードの部品に仕事を与えるわけではありません。",
          fr: "Un cache accélère les lectures depuis la RAM. Il ne donne rien à faire aux circuits de chargement et de décodage pendant que l’UAL est occupée.",
        },
      },
    ],
  },
  {
    part: "chip",
    name: { en: "A chip that runs many programs", ja: "たくさんのプログラムを動かすチップ", fr: "Une puce qui exécute de nombreux programmes" },
    lesson: "multitasking",
    prompt: {
      en: "A simple core can follow only one stream of instructions at a time, but music, a browser, and chat all want to run. How does the OS share the core?",
      ja: "単純なコアが一度にたどれる命令の流れは、1つだけです。でも、音楽もブラウザもチャットも動きたがっています。OSは、どうやってコアを分け合いますか？",
      fr: "Un cœur simple ne peut suivre qu’un seul flux d’instructions à la fois, mais la musique, le navigateur et la messagerie veulent tous tourner. Comment le système d’exploitation (OS) partage-t-il le cœur ?",
    },
    answer: {
      label: {
        en: "A timer interrupt ends each time slice, and the OS swaps the programs' registers",
        ja: "タイマー割り込みでタイムスライスを区切り、OSがレジスタを入れかえる",
        fr: "Une interruption de minuterie clôt chaque quantum, et l’OS échange les registres",
      },
      why: {
        en: "At each context switch, the OS saves one program's registers and loads the next program's. The turns are so short that every program seems to run at once.",
        ja: "コンテキストスイッチのたびに、OSは今のプログラムのレジスタを保存し、次のプログラムのレジスタを読み込みます。持ち時間がとても短いので、すべてのプログラムが同時に動いているように見えます。",
        fr: "À chaque changement de contexte, l’OS sauvegarde les registres d’un programme et charge ceux du suivant. Les tours sont si courts que tous les programmes semblent tourner en même temps.",
      },
    },
    distractors: [
      {
        label: {
          en: "Run each program to the end before starting the next",
          ja: "1つのプログラムを最後まで動かしてから、次を動かす",
          fr: "Exécuter chaque programme jusqu’au bout avant le suivant",
        },
        why: {
          en: "Then music and chat would freeze while one long program has the core. Short turns keep every program moving.",
          ja: "それでは、長いプログラムがコアを使っている間、音楽やチャットが止まってしまいます。短い持ち時間で交代すれば、どのプログラムも進み続けます。",
          fr: "La musique et la messagerie se figeraient alors tant qu’un long programme occupe le cœur. Avec des tours courts, tous les programmes avancent.",
        },
      },
      {
        label: {
          en: "Wait for each program to give up the core on its own",
          ja: "各プログラムが自分からコアを手放すのを待つ",
          fr: "Attendre que chaque programme libère le cœur de lui-même",
        },
        why: {
          en: "A program stuck in a loop would never give up the core, and everything else would freeze. Instead, a timer circuit sends the core an interrupt when the time slice is up, and the OS picks which program runs next.",
          ja: "ループから抜けられないプログラムがあると、コアを手放さないので、ほかのすべてが止まってしまいます。そこで、タイムスライスが終わるとタイマー回路がコアに割り込みを送り、OSが次に動かすプログラムを選びます。",
          fr: "Un programme bloqué dans une boucle ne libérerait jamais le cœur, et tout le reste se figerait. À la place, un circuit de minuterie envoie une interruption au cœur à la fin du quantum de temps, et l’OS choisit le programme qui tourne ensuite.",
        },
      },
      {
        label: {
          en: "Switch programs without saving their registers",
          ja: "レジスタを保存せずに、プログラムを切り替える",
          fr: "Changer de programme sans sauvegarder les registres",
        },
        why: {
          en: "Every program has its own PC, A, and B. Without saving them, a paused program couldn't continue from where it stopped.",
          ja: "どのプログラムも、自分のPC、A、Bを持っています。それを保存しないと、止めたプログラムを止めた場所から再開できません。",
          fr: "Chaque programme a ses propres PC, A et B. Sans les sauvegarder, un programme mis en pause ne pourrait pas reprendre là où il s’était arrêté.",
        },
      },
    ],
  },
];

/** A small seeded generator, so a step's option order is the same every time it is shown in one round. */
function random(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The step's answer and distractors in display order, shuffled with a seed made from the step and the round. */
export function options(step: Step, round: number): readonly Choice[] {
  const out = [step.answer, ...step.distractors];
  const next = random(`build:${step.part}:${round}`);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export type State = {
  readonly round: number;
  readonly step: number;
  readonly wrong: readonly Choice[];
  readonly placed: boolean;
  readonly missed: readonly PartKind[];
};

export type Action = { type: "pick"; choice: Choice } | { type: "next" } | { type: "restart" };

export const START: State = { round: 0, step: 0, wrong: [], placed: false, missed: [] };

export function play(state: State, action: Action): State {
  switch (action.type) {
    case "restart":
      return { ...START, round: state.round + 1 };
    case "next":
      return state.placed ? { ...state, step: state.step + 1, wrong: [], placed: false } : state;
    case "pick": {
      const step = STEPS[state.step];
      if (!step || state.placed) return state;
      if (action.choice === step.answer) return { ...state, placed: true };
      if (!step.distractors.includes(action.choice) || state.wrong.includes(action.choice)) return state;
      const missed = state.missed.includes(step.part) ? state.missed : [...state.missed, step.part];
      return { ...state, wrong: [...state.wrong, action.choice], missed };
    }
  }
}

export const finished = (state: State) => state.step >= STEPS.length;

/** The parts on the workbench, in build order. */
export const built = (state: State): readonly PartKind[] =>
  STEPS.slice(0, state.step + (state.placed ? 1 : 0)).map((s) => s.part);

export const firstTry = (state: State) => STEPS.length - state.missed.length;
