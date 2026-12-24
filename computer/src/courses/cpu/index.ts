import type { Lesson } from "../types";
import SiliconLesson from "./Silicon";
import TransistorLesson from "./Transistor";
import SignalsLesson from "./Signals";
import GatesLesson from "./Gates";
import AdderLesson from "./Adder";
import MemoryLesson from "./Memory";
import CpuCycleLesson from "./CpuCycle";
import PipelineLesson from "./Pipeline";
import MultitaskingLesson from "./Multitasking";

export const lessons = [
  {
    id: "silicon",
    title: { en: "From sand to silicon", ja: "砂からシリコンへ", fr: "Du sable au silicium" },
    tagline: { en: "What a chip is physically made of", ja: "チップは何でできているのか", fr: "De quoi est faite une puce" },
    icon: "🏖️",
    Body: SiliconLesson,
    interview: [
      {
        tracks: ["hardware"],
        question: {
          en: "Why are chips made of silicon, a semiconductor, instead of a good conductor like copper or an insulator like glass?",
          ja: "チップを、銅のような電気をよく通す材料やガラスのような絶縁体ではなく、半導体のシリコンで作るのはなぜですか？",
          fr: "Pourquoi fabrique-t-on les puces en silicium, un semi-conducteur, plutôt qu’avec un bon conducteur comme le cuivre ou un isolant comme le verre ?",
        },
        short: {
          en: "Because a transistor has to switch between conducting and not conducting, and only a semiconductor's conductivity can be changed by a voltage. Among semiconductors, silicon is the usual choice because it leaks less than germanium, grows its own insulating oxide, and is cheap.",
          ja: "トランジスタは電気を通す状態と通さない状態を切り替える必要があり、電圧で通しやすさを変えられるのは半導体だけだからです。なかでもシリコンは、ゲルマニウムより電流が漏れにくく、自分の表面に絶縁体の二酸化ケイ素を作れて、しかも安い材料です。",
          fr: "Parce qu’un transistor doit passer de l’état conducteur à l’état non conducteur, et que seule la conductivité d’un semi-conducteur peut être modifiée par une tension. Parmi les semi-conducteurs, on choisit d’habitude le silicium, car il fuit moins que le germanium, forme lui-même son oxyde isolant et coûte peu cher.",
        },
        answer: {
          en: "A conductor always conducts and an insulator never does, so neither can be a switch. A semiconductor sits in between, and its conductivity can be set by doping and changed by a voltage.\n\nSilicon has a band gap of 1.12 eV, big enough that few electrons break free as the chip heats up, so it leaks less than germanium. It also grows silicon dioxide, an excellent insulator, right on its own surface. And it comes from sand, so it is cheap, and it can be grown as huge, nearly perfect crystals. Copper is still used, but for the wires between transistors.",
          ja: "導体はいつも電気を通し、絶縁体はけっして通さないので、どちらもスイッチにはなれません。半導体はその中間で、ドーピングで通しやすさを決められ、電圧で変えることもできます。\n\nシリコンのバンドギャップは1.12 eVと十分に大きいので、チップが熱くなっても自由になる電子が少なく、ゲルマニウムより電流が漏れにくくなります。また、すぐれた絶縁体である二酸化ケイ素を、自分の表面にそのまま作れます。さらに原料が砂なので安く、大きくてほぼ完璧な結晶に育てることもできます。銅もチップに使われていますが、役目はトランジスタどうしをつなぐ配線です。",
          fr: "Un conducteur conduit toujours et un isolant jamais, donc aucun des deux ne peut servir d’interrupteur. Un semi-conducteur se situe entre les deux : le dopage fixe sa conductivité, et une tension peut la modifier.\n\nLe silicium a une bande interdite de 1,12 eV, assez large pour que peu d’électrons se libèrent quand la puce chauffe. Il fuit donc moins que le germanium. Il forme aussi du dioxyde de silicium, un excellent isolant, directement à sa surface. Enfin, il vient du sable, ce qui le rend bon marché, et on sait le faire croître en énormes cristaux presque parfaits. Le cuivre sert quand même, mais pour les fils qui relient les transistors.",
        },
      },
      {
        tracks: ["hardware", "software"],
        question: {
          en: "A chip maker announces a \"3 nm\" process. What does that number tell you, and how would you compare two companies' processes?",
          ja: "あるメーカーが「3 nm」のプロセスを発表しました。この数字から何がわかりますか？また、2つの会社のプロセスはどう比べればよいでしょう？",
          fr: "Un fabricant de puces annonce un procédé « 3 nm ». Que vous apprend ce nombre, et comment compareriez-vous les procédés de deux entreprises ?",
        },
        short: {
          en: "Very little, because the name labels a generation and is not the size of any part of the transistor. To compare two processes, look at the numbers behind the name, such as transistor density and how a real design performs on each process.",
          ja: "この数字は世代を表すラベルで、トランジスタのどの部分の大きさでもないので、それだけではほとんど何もわかりません。比べるなら、トランジスタをどれだけ詰めこめるかや、実際の設計をそのプロセスで作ったときの性能など、名前の裏にある数字を見ます。",
          fr: "Presque rien, car ce nom désigne une génération et ne correspond à la taille d’aucune partie du transistor. Pour comparer deux procédés, regardez les chiffres derrière le nom, comme la densité de transistors et les performances d’un vrai circuit fabriqué avec chaque procédé.",
        },
        answer: {
          en: "Even the smallest parts on a 3 nm chip are larger than 3 nm, and two companies can use the same name for different sizes.\n\nThe numbers behind the name are how many transistors fit in a square millimeter, the spacing between gates and between wires, and how fast a real design runs and how much power it uses on each process.",
          ja: "3 nmのチップでも、いちばん小さな部分の大きさは3 nmを超えています。また、同じ名前でも、会社によって大きさがちがうことがあります。\n\n名前の裏にある数字とは、1平方ミリメートルに入るトランジスタの数、ゲートどうしや配線どうしの間隔、そして実際の設計をそのプロセスで作ったときの速さと消費電力です。",
          fr: "Même les plus petites parties d’une puce gravée en 3 nm mesurent plus de 3 nm, et deux entreprises peuvent donner le même nom à des tailles différentes.\n\nLes chiffres derrière le nom sont le nombre de transistors par millimètre carré, l’écart entre les grilles et entre les fils, ainsi que la vitesse et la consommation d’un vrai circuit fabriqué avec chaque procédé.",
        },
      },
    ],
  },
  {
    id: "transistor",
    title: { en: "The transistor, a tiny switch", ja: "トランジスタという小さなスイッチ", fr: "Le transistor, un minuscule interrupteur" },
    tagline: { en: "The basic building block of every chip", ja: "あらゆるチップを形づくる基本の部品", fr: "La brique de base de toutes les puces" },
    icon: "🔌",
    Body: TransistorLesson,
    interview: [
      {
        tracks: ["hardware"],
        question: {
          en: "No current flows through a transistor's gate oxide. Why does switching transistors still use energy, and why does a chip use more power the more often its transistors switch?",
          ja: "トランジスタのゲート酸化膜には電流が流れません。それでもトランジスタを切り替えるとエネルギーを使うのはなぜですか？また、切り替えの頻度が高いほどチップの消費電力が増えるのはなぜでしょう？",
          fr: "Aucun courant ne traverse l’oxyde de grille d’un transistor. Pourquoi la commutation des transistors consomme-t-elle quand même de l’énergie, et pourquoi une puce consomme-t-elle d’autant plus que ses transistors basculent souvent ?",
        },
        short: {
          en: "Because the gate is a capacitor, and each flip moves charge through wires and transistors whose resistance turns energy into heat. That energy is spent once per flip, so flipping twice as often uses about twice the power.",
          ja: "ゲートはコンデンサになっていて、切り替えのたびに電荷が抵抗のある配線やトランジスタを通り、その抵抗でエネルギーが熱に変わるからです。このエネルギーは切り替え1回ごとにかかるので、2倍の頻度で切り替えれば電力もおよそ2倍になります。",
          fr: "Parce que la grille forme un condensateur, et que chaque basculement déplace des charges à travers des fils et des transistors dont la résistance transforme l’énergie en chaleur. Cette énergie est dépensée à chaque basculement, donc basculer deux fois plus souvent consomme environ deux fois plus de puissance.",
        },
        answer: {
          en: "The gate and the silicon under it are two conductors with the oxide between them. Turning the transistor on means pushing charge onto the gate, and turning it off means draining that charge to ground. Each burst of current flows through wires and transistors that resist it, and the resistance turns energy into heat.\n\nA gate that holds still uses almost nothing, so the power comes from the flips. Engineers estimate this switching power as roughly C × V² × f, where C is how much charge the flipping parts hold per volt, V is the supply voltage, and f is how often they flip. The voltage is squared, which is why chip makers work so hard to push the supply below about 1 volt. Real transistors also leak a little current even when off, but the lesson's demo leaves that out.",
          ja: "ゲートとその下のシリコンは、酸化膜をはさんだ2つの導体です。トランジスタをONにするときはゲートに電荷をため、OFFにするときはその電荷をグラウンドへ逃がします。そのたびに電流が抵抗のある配線やトランジスタを流れ、その抵抗でエネルギーが熱に変わります。\n\n状態が変わらないゲートはほとんど電力を使わないので、電力はおもに切り替えのときに使われます。エンジニアはこの切り替えの電力を、おおよそ C × V² × f と見積もります。Cは切り替わる部分が1 Vあたりにためる電荷の量、Vは電源電圧、fは切り替えの頻度です。電圧は2乗で効くので、メーカーは電源電圧を約1 V以下に下げようと力を注いでいます。なお、本物のトランジスタはOFFのときも少しだけ電流が漏れますが、レッスンのデモではこの漏れを省いています。",
          fr: "La grille et le silicium situé dessous sont deux conducteurs séparés par l’oxyde. Mettre le transistor sur ON, c’est amener des charges sur la grille, et le mettre sur OFF, c’est évacuer ces charges vers la masse. Chaque impulsion de courant traverse des fils et des transistors qui lui résistent, et cette résistance transforme l’énergie en chaleur.\n\nUne grille dont la tension ne change pas ne consomme presque rien, donc la puissance vient des basculements. Les ingénieurs estiment cette puissance de commutation à environ C × V² × f, où C est la charge que les parties qui basculent stockent par volt, V la tension d’alimentation et f la fréquence des basculements. La tension est au carré, et c’est pourquoi les fabricants s’efforcent tant de faire descendre l’alimentation sous environ 1 volt. Les vrais transistors laissent aussi fuir un peu de courant même sur OFF, mais la démo de la leçon n’en tient pas compte.",
        },
      },
      {
        tracks: ["hardware", "software"],
        question: {
          en: "Engineers treat a transistor as a plain on/off switch. What does that picture leave out, and when does the missing detail start to matter?",
          ja: "エンジニアはトランジスタを、ONとOFFしかない単純なスイッチとして扱います。この見方では何が省かれていて、それが問題になるのはどんなときですか？",
          fr: "Les ingénieurs voient un transistor comme un simple interrupteur ON/OFF. Que laisse de côté cette image, et quand le détail manquant commence-t-il à compter ?",
        },
        short: {
          en: "It leaves out the physics behind the switch, such as the threshold voltage, the charge the gate has to gain or lose, and the time that takes. Those details start to matter when a gate's voltage sits near the threshold, or when you push a chip toward its top speed or power limit.",
          ja: "しきい値電圧や、ゲートにためたり逃がしたりする電荷、それにかかる時間など、スイッチの裏にある物理が省かれています。こうした細かい点は、ゲートの電圧がしきい値の近くにあるときや、チップを速さや電力の限界まで使うときに問題になります。",
          fr: "Elle laisse de côté la physique de l’interrupteur, comme la tension de seuil, la charge que la grille doit gagner ou perdre, et le temps que cela prend. Ces détails commencent à compter quand la tension de grille reste proche du seuil, ou quand on pousse une puce vers sa vitesse maximale ou sa limite de puissance.",
        },
        answer: {
          en: "The switch picture is safe as long as the gate sits clearly near 0 volts or near the supply voltage, and you wait long enough for it to settle.\n\nThe details matter when those conditions break. For example, a gate held near the threshold, 0.35 V in the lesson's demo, leaves the transistor partly on. Every flip also takes time and a burst of current, so a chip has a top speed and a power limit. Software engineers meet the same idea in every layer they build on. An abstraction lets you forget the inside until speed, power, or a strange failure makes the inside show through.",
          ja: "ゲートの電圧がはっきり0 V付近か電源電圧付近にあり、落ち着くまで待てるなら、スイッチとして見てもかまいません。\n\nこの条件がくずれると、省いた部分が効いてきます。たとえば、ゲートの電圧がしきい値の近く、レッスンのデモでいえば0.35 V付近にあると、トランジスタは中途半端にONになります。また、切り替えのたびに時間と電流がかかるので、チップには速さの上限と電力の限界があります。ソフトウェアエンジニアが土台にしているあらゆる層にも、同じことがいえます。抽象化のおかげで中身を忘れていられますが、速さや電力、原因のわからない故障が問題になると、中身が表に出てきます。",
          fr: "L’image de l’interrupteur reste valable tant que la grille est nettement proche de 0 volt ou de la tension d’alimentation, et que vous attendez assez longtemps pour qu’elle se stabilise.\n\nLes détails comptent quand ces conditions ne tiennent plus. Par exemple, une grille maintenue près du seuil, 0,35 V dans la démo de la leçon, laisse le transistor entre ON et OFF. Chaque basculement prend aussi du temps et demande une impulsion de courant, donc une puce a une vitesse maximale et une limite de puissance. Les ingénieurs logiciel retrouvent la même idée dans chaque couche sur laquelle ils construisent. Une abstraction permet d’oublier l’intérieur, jusqu’à ce que la vitesse, la puissance ou une panne étrange le fasse apparaître.",
        },
      },
    ],
  },
  {
    id: "signals",
    title: { en: "Electric signals and the clock", ja: "電気信号とクロック", fr: "Signaux électriques et horloge" },
    tagline: { en: "How voltage becomes 0s and 1s", ja: "電圧が0と1になるしくみ", fr: "Comment une tension devient des 0 et des 1" },
    icon: "⚡",
    Body: SignalsLesson,
    interview: [
      {
        tracks: ["hardware"],
        question: {
          en: "A new chip works at 3.0 GHz but gives wrong answers at 3.2 GHz. What is the likely cause, and what could you do about it?",
          ja: "新しいチップが、3.0 GHzでは正しく動くのに、3.2 GHzでは答えをまちがえます。考えられる原因は何ですか？また、どう対処できますか？",
          fr: "Une nouvelle puce fonctionne à 3,0 GHz mais donne de mauvais résultats à 3,2 GHz. Quelle est la cause probable, et que pourriez-vous faire ?",
        },
        short: {
          en: "Some signal path is too slow to settle within the shorter tick at 3.2 GHz. To fix it, sell the chip at 3.0 GHz, or shorten or split the slowest path.",
          ja: "どこかの信号経路が遅すぎて、3.2 GHzの短いティックの間に値が落ち着きません。対策は、3.0 GHzのチップとして売るか、いちばん遅い経路を短くするか、2つに分けることです。",
          fr: "Un chemin de signal est trop lent pour se stabiliser pendant le tic plus court de 3,2 GHz. Pour corriger, vendez la puce à 3,0 GHz, ou raccourcissez ou coupez en deux le chemin le plus lent.",
        },
        answer: {
          en: "A tick lasts 1 ÷ 3.0 GHz ≈ 333 picoseconds (thousandths of a nanosecond) at 3.0 GHz and about 312 ps at 3.2 GHz. A path that needs a time between those two arrives late at 3.2 GHz, so the receiver reads a value that has not settled yet.\n\nThe simplest fix is to sell the chip at 3.0 GHz. To go faster, find the slowest path and shorten it. You can put fewer gates in a row on it, or place the parts it connects closer together so the wires are shorter. You can also split the path in two with storage in the middle, so each half gets a whole tick. The pipelining lesson covers this. Another option is to raise the supply voltage, which makes transistors switch faster but costs power and heat.",
          ja: "1ティックは、3.0 GHzでは1 ÷ 3.0 GHz ≈ 333 ps（ピコ秒。1 psは1 nsの1000分の1）、3.2 GHzでは約312 psです。必要な時間がこの2つの間にある経路では、3.2 GHzだと信号が遅れて届きます。そのため受信側は、まだ落ち着いていない値を読んでしまいます。\n\nいちばん簡単なのは、3.0 GHzのチップとして売ることです。もっと速くしたいなら、いちばん遅い経路を見つけて短くします。たとえば、経路に並ぶゲートの数を減らしたり、経路がつなぐ部品どうしを近くに置いて配線を短くしたりします。経路の途中に値を覚えておく部品を入れて2つに分け、それぞれに1ティックずつ使わせる方法もあります。これは「パイプライン」のレッスンで学びます。電源電圧を上げてもトランジスタの切り替えは速くなりますが、そのぶん電力と熱が増えます。",
          fr: "Un tic dure 1 ÷ 3,0 GHz ≈ 333 picosecondes (millièmes de nanoseconde) à 3,0 GHz, et environ 312 ps à 3,2 GHz. Un chemin qui a besoin d’un temps compris entre les deux arrive en retard à 3,2 GHz, et le récepteur lit une valeur qui ne s’est pas encore stabilisée.\n\nLa solution la plus simple est de vendre la puce à 3,0 GHz. Pour aller plus vite, trouvez le chemin le plus lent et raccourcissez-le. Vous pouvez y mettre moins de portes à la suite, ou rapprocher les éléments qu’il relie pour que les fils soient plus courts. Vous pouvez aussi couper le chemin en deux avec un élément de mémorisation au milieu, pour que chaque moitié dispose d’un tic entier. La leçon « Le pipeline » traite ce point. Autre possibilité : augmenter la tension d’alimentation, ce qui fait basculer les transistors plus vite mais coûte de la puissance et de la chaleur.",
        },
      },
      {
        tracks: ["hardware", "software"],
        question: {
          en: "A wire could use ten voltage levels instead of two and carry more information. Why do almost all chips use only two?",
          ja: "1本の配線で2段階ではなく10段階の電圧を使えば、もっと多くの情報を送れます。それなのに、ほとんどのチップが2段階しか使わないのはなぜですか？",
          fr: "Un fil pourrait utiliser dix niveaux de tension au lieu de deux et transporter plus d’information. Pourquoi presque toutes les puces n’en utilisent-elles que deux ?",
        },
        short: {
          en: "Because two levels give the widest safety margin against noise. They also match a transistor's on and off states and need no precise in-between voltages.",
          ja: "2段階なら、ノイズに対する余裕がいちばん大きくなるからです。また、トランジスタのONとOFFにそのまま合い、中間の正確な電圧も要りません。",
          fr: "Parce que deux niveaux offrent la plus grande marge de sécurité face au bruit. Ils correspondent aussi aux états ON et OFF d’un transistor et n’exigent aucune tension intermédiaire précise.",
        },
        answer: {
          en: "With about 1 volt to work with, 0 and 1 sit far apart, so noise from nearby wires, heat, and the power supply has to be large before a bit reads wrong. By contrast, ten levels would be only about 0.1 V apart, close enough that everyday noise would push signals into the wrong level.\n\nTwo levels also suit the transistor, which works best fully on or fully off. Circuits that make and read many in-between levels need precise voltages, which cost space and power. Still, where density matters more than simplicity, designers do use more levels. For example, many SSDs store 3 bits in one flash cell by using 8 voltage levels. The extra levels cause more read mistakes, so those SSDs need error-correcting codes to catch them.",
          ja: "2段階なら、約1 Vの電圧の幅をまるごと使って0と1を大きく離しておけます。そのため、近くの配線や熱、電源から入るノイズがよほど大きくない限り、ビットを読みまちがえません。一方、10段階にすると段階どうしの差は約0.1 Vしかないので、ふだんのノイズでも信号が別の段階に入ってしまいます。\n\n2段階はトランジスタの性質にも合っています。トランジスタは、完全にONか完全にOFFの状態で使うのがいちばん得意だからです。中間の電圧をいくつも作って読み分ける回路には正確な電圧が必要で、面積も電力もかかります。それでも、単純さより詰めこむ量が大事な場所では、段階を増やすことがあります。たとえば多くのSSDは、8段階の電圧を使って1つのフラッシュのセルに3ビットを記録します。そのぶん読みまちがいが増えるので、誤り訂正符号で直しています。",
          fr: "Avec environ 1 volt de plage, 0 et 1 sont très éloignés, donc le bruit venu des fils voisins, de la chaleur et de l’alimentation doit être fort pour qu’un bit soit mal lu. À l’inverse, dix niveaux ne seraient espacés que d’environ 0,1 V, assez peu pour que le bruit ordinaire pousse les signaux vers le mauvais niveau.\n\nDeux niveaux conviennent aussi au transistor, qui fonctionne le mieux complètement sur ON ou complètement sur OFF. Les circuits qui produisent et lisent de nombreux niveaux intermédiaires ont besoin de tensions précises, qui coûtent de la place et de la puissance. Pourtant, là où la densité compte plus que la simplicité, les concepteurs utilisent bel et bien plus de niveaux. Par exemple, beaucoup de SSD stockent 3 bits dans une seule cellule flash grâce à 8 niveaux de tension. Ces niveaux supplémentaires provoquent plus d’erreurs de lecture, donc ces SSD ont besoin de codes correcteurs d’erreurs pour les rattraper.",
        },
      },
      {
        tracks: ["hardware", "software"],
        question: {
          en: "At 3 GHz, how far can a signal travel during one tick? What does that mean for parts of the computer outside the CPU chip?",
          ja: "3 GHzのとき、信号は1ティックの間にどこまで進めますか？このことから、CPUのチップの外にある部品について何がいえるでしょう？",
          fr: "À 3 GHz, quelle distance un signal peut-il parcourir pendant un tic ? Qu’est-ce que cela implique pour les parties de l’ordinateur situées hors de la puce du processeur ?",
        },
        short: {
          en: "Less than 10 cm. So parts off the chip, such as RAM, cannot answer within one tick, and the core waits many ticks for each trip.",
          ja: "10 cmより短い距離です。そのため、RAMのようにチップの外にある部品は1ティックでは答えを返せず、コアは往復のたびに何ティックも待ちます。",
          fr: "Moins de 10 cm. Les éléments situés hors de la puce, comme la RAM, ne peuvent donc pas répondre en un tic, et le cœur attend de nombreux tics à chaque aller-retour.",
        },
        answer: {
          en: "One tick at 3 GHz lasts a third of a nanosecond, and light covers only about 10 cm in that time. Electrical signals are slower than light, and slower still in the thin wires inside a chip. So within one tick, a signal crosses only part of a circuit board.\n\nRAM, the computer's large main memory, sits a few centimeters from the CPU chip. For each read, a request has to travel out, the far side has to do its own work, and the answer has to travel back. That is why designers keep the data a program uses most on the chip itself, close to the core. The memory lesson shows how long those waits really are.",
          ja: "3 GHzの1ティックは3分の1ナノ秒で、光はその間に約10 cmしか進みません。電気信号は光より遅く、チップの中の細い配線ではさらに遅くなります。つまり1ティックの間に、信号は基板の一部しか進めません。\n\nコンピュータの大きなメインメモリであるRAMは、CPUのチップから数センチ離れたところにあります。1回読むだけでも、要求がそこまで届き、RAMが自分の仕事をして、答えが戻ってこなければなりません。だから設計者は、プログラムがよく使うデータをチップの中、コアの近くに置きます。この待ち時間が実際にどれくらい長いかは、「メモリがビットを覚えるしくみ」のレッスンで見ます。",
          fr: "Un tic à 3 GHz dure un tiers de nanoseconde, et la lumière ne parcourt qu’environ 10 cm pendant ce temps. Les signaux électriques sont plus lents que la lumière, et plus lents encore dans les fils fins d’une puce. En un tic, un signal ne traverse donc qu’une partie d’une carte électronique.\n\nLa RAM, la grande mémoire principale de l’ordinateur, se trouve à quelques centimètres de la puce du processeur. Pour chaque lecture, une requête doit faire le trajet aller, l’autre côté doit faire son propre travail, et la réponse doit revenir. C’est pourquoi les concepteurs gardent les données qu’un programme utilise le plus sur la puce elle-même, près du cœur. La leçon « Comment la mémoire retient les bits » montre combien de temps ces attentes durent vraiment.",
        },
      },
    ],
  },
  {
    id: "gates",
    title: { en: "Logic gates", ja: "論理ゲート", fr: "Les portes logiques" },
    tagline: {
      en: "Wiring switches together to compute yes-or-no answers",
      ja: "スイッチをつないで「はい・いいえ」の答えを出す",
      fr: "Relier des interrupteurs pour répondre par oui ou par non",
    },
    icon: "🚪",
    Body: GatesLesson,
    interview: [
      {
        tracks: ["hardware"],
        question: {
          en: "A CMOS gate has transistors that connect its output to the power line and transistors that connect it to ground. What goes wrong if both sets are on at once, or both are off? How does CMOS rule out both cases?",
          ja: "CMOSのゲートには、出力を電源線につなぐトランジスタと、グラウンドにつなぐトランジスタがあります。両方が同時にONになったり、両方がOFFになったりすると、何が困るのでしょう？また、CMOSはどうやってその2つを防いでいますか？",
          fr: "Une porte CMOS contient des transistors qui relient sa sortie à la ligne d’alimentation, et des transistors qui la relient à la masse. Que se passe-t-il si les deux groupes sont sur ON en même temps, ou tous les deux sur OFF ? Comment la technologie CMOS exclut-elle ces deux cas ?",
        },
        short: {
          en: "Both on is a short circuit, and both off leaves the output floating, connected to neither line. CMOS builds the two sides as mirror images, so for every input exactly one side conducts.",
          ja: "両方ONだとショート（短絡）になり、両方OFFだと出力がどちらの線にもつながらず、電圧が決まりません。CMOSは2つの側を鏡に映したような形に作るので、どんな入力でも電気を通すのはちょうど片側だけです。",
          fr: "Les deux sur ON, c’est un court-circuit, et avec les deux sur OFF, la sortie reste flottante et n’est reliée à aucune des deux lignes. La CMOS construit les deux côtés en miroir, si bien que pour chaque entrée, un seul côté conduit.",
        },
        answer: {
          en: "In a short, current flows straight from the power line to ground, the output lands at some voltage in between, and the gate turns power into heat. With a floating output, the next gate could read either 0 or 1.\n\nTo make the mirror, CMOS puts the nMOS transistors on the ground side and the pMOS on the power side. Wherever the nMOS sit in a row, the pMOS sit side by side, as in the NAND. But during the brief moment of a switch, both sides can be partly on, so a little current still flows straight through on every flip.",
          ja: "ショートすると、電源線からグラウンドへ電流がそのまま流れ、出力は中途半端な電圧になり、ゲートは電力を熱に変えてしまいます。一方、出力の電圧が決まらないと、次のゲートはそれを0と読むかもしれないし、1と読むかもしれません。\n\n鏡の形にするため、CMOSはグラウンド側にnMOS、電源側にpMOSを置きます。そして、NANDのようにnMOSを直列に並べたところでは、pMOSを並列に並べます。ただし、切り替わる一瞬だけは両側が少しずつONになるので、切り替えのたびにわずかな電流が素通りします。",
          fr: "En cas de court-circuit, le courant passe directement de la ligne d’alimentation à la masse, la sortie se retrouve à une tension intermédiaire, et la porte transforme de la puissance en chaleur. Avec une sortie flottante, la porte suivante pourrait lire 0 aussi bien que 1.\n\nPour obtenir ce miroir, la CMOS place les transistors nMOS du côté de la masse et les pMOS du côté de l’alimentation. Là où les nMOS sont en série, les pMOS sont en parallèle, comme dans la porte NAND. Mais pendant le bref instant d’un basculement, les deux côtés peuvent conduire en partie, donc un peu de courant passe quand même tout droit à chaque basculement.",
        },
      },
      {
        tracks: ["hardware", "software"],
        question: {
          en: "NAND is called universal. Show how to get NOT, AND, and OR from NAND gates alone. Why would a chip designer reach for NAND rather than AND?",
          ja: "NANDは万能だといわれます。NANDゲートだけで、NOT、AND、ORを作ってみてください。また、チップの設計者がANDよりNANDを好んで使うのはなぜでしょう？",
          fr: "On dit que la porte NAND est universelle. Montrez comment obtenir NOT, AND et OR avec des portes NAND seulement. Pourquoi un concepteur de puces choisirait-il NAND plutôt que AND ?",
        },
        short: {
          en: "Because CMOS gates naturally invert, which makes a NAND four transistors and an AND six. From NAND alone, NOT is a NAND with its inputs tied together, AND is a NAND followed by that NOT, and OR is a NAND of the two flipped inputs.",
          ja: "CMOSのゲートはもともと値を反転して出すため、NANDならトランジスタ4個ですむのに、ANDには6個要るからです。NANDだけで作るなら、NOTは2つの入力をつないだNAND、ANDはNANDのあとにそのNOTをつないだもの、ORは両方の入力を反転してから入れたNANDです。",
          fr: "Parce que les portes CMOS inversent naturellement leur sortie, si bien qu’une NAND demande quatre transistors et une AND six. Avec des NAND seulement, NOT est une NAND dont les deux entrées sont reliées, AND est une NAND suivie de ce NOT, et OR est une NAND des deux entrées inversées.",
        },
        answer: {
          en: "NAND(NOT A, NOT B) is 0 only when both flipped inputs are 1, which means only when A and B are both 0. So it behaves exactly like OR. This is one of De Morgan's laws. Built this way, the OR takes three NANDs.\n\nIn CMOS, a gate naturally gives the opposite of what its switches compute. The nMOS in a row pull the output to 0 when both inputs are 1, so NAND comes out directly and AND needs an extra NOT. That makes NAND four transistors and AND six. So designers often keep logic in NAND and NOR (NOT OR) form, which uses fewer transistors and fewer gates in a row.",
          ja: "NAND(NOT A, NOT B) が0になるのは、反転した入力が両方1のとき、つまりAとBが両方0のときだけです。これはまさにORと同じ動きです。ここで使っているのはド・モルガンの法則の1つです。この作り方では、ORにNANDが3つ要ります。\n\nCMOSのゲートは、もともとスイッチの計算結果を反転した値を出します。直列に並んだnMOSは、両方の入力が1のときに出力を0に引き下げます。だからNANDはそのまま作れますが、ANDにはNOTがもう1つ要ります。その結果、トランジスタはNANDなら4個、ANDなら6個になります。設計者が論理をNANDやNOR（NOT OR）の形で組むことが多いのは、トランジスタの数や、直列につながるゲートの数を減らせるからです。",
          fr: "NAND(NOT A, NOT B) vaut 0 seulement quand les deux entrées inversées valent 1, c’est-à-dire seulement quand A et B valent tous deux 0. Elle se comporte donc exactement comme OR. C’est l’une des lois de De Morgan. Construite ainsi, la porte OR demande trois NAND.\n\nEn CMOS, une porte donne naturellement l’inverse de ce que calculent ses interrupteurs. Les nMOS en série tirent la sortie à 0 quand les deux entrées valent 1, donc NAND s’obtient directement, alors que AND demande un NOT de plus. Une NAND compte ainsi quatre transistors, et une AND six. Les concepteurs gardent donc souvent la logique sous forme NAND et NOR (NOT OR), qui utilise moins de transistors et moins de portes à la suite.",
        },
      },
      {
        tracks: ["software"],
        question: {
          en: "In code, if (a && b) looks just like an AND gate. How does it behave differently from the gate in hardware?",
          ja: "コードの if (a && b) は、ANDゲートとそっくりに見えます。では、ハードウェアのゲートとは動きがどうちがうのでしょう？",
          fr: "Dans du code, if (a && b) ressemble beaucoup à une porte AND. En quoi son comportement diffère-t-il de celui de la porte matérielle ?",
        },
        short: {
          en: "The truth table is the same, but && evaluates a first and skips b entirely when a is false. And the CPU usually runs it as a test and a jump, not as a gate.",
          ja: "真理値表は同じですが、&& はまずaを評価し、aがfalseならbをまったく評価しません。また、CPUはこれをふつう、ゲートではなく「調べてジャンプする」命令として実行します。",
          fr: "La table de vérité est la même, mais && évalue d’abord a et ignore complètement b quand a vaut false. Et le processeur l’exécute en général sous la forme d’un test et d’un saut, pas d’une porte.",
        },
        answer: {
          en: "An AND gate looks at both inputs all the time, and its output just follows them. But in C, Java, JavaScript, and most other languages, && evaluates the left side, a, first and skips the right side, b, entirely when a is false. This is called short-circuit evaluation.\n\nThe difference matters when b has a side effect or a cost, such as a function that writes a file or queries a slow database. It also makes p != null && p.x > 0 safe, because p.x is never read when p is null. The CPU usually turns && into a test and a jump to another part of the program, not into an AND gate. The bitwise operator &, on the other hand, maps directly onto gates. It ANDs every bit of two numbers at once, one gate per bit.",
          ja: "ANDゲートはいつも両方の入力を見ていて、出力はそれに従うだけです。一方、C、Java、JavaScriptなど多くの言語の && は、まず左側のaを評価し、aがfalseなら右側のbはまったく評価しません。これを短絡評価といいます。\n\nこのちがいが効くのは、bに副作用やコストがあるときです。たとえば、ファイルに書き込む関数や、遅いデータベースへの問い合わせです。また、pがnullならp.xは読まれないので、p != null && p.x > 0 と安全に書けます。CPUは && をふつう、ANDゲートではなく「調べて、プログラムの別の場所へジャンプする」命令に変えます。ゲートにそのまま対応するのは、むしろビット演算の & のほうです。こちらは2つの数の全ビットを、1ビットに1つのゲートで同時にANDします。",
          fr: "Une porte AND regarde ses deux entrées en permanence, et sa sortie les suit simplement. Mais en C, en Java, en JavaScript et dans la plupart des autres langages, && évalue d’abord le côté gauche, a, et ignore complètement le côté droit, b, quand a vaut false. On parle d’évaluation en court-circuit.\n\nLa différence compte quand b a un effet de bord ou un coût, comme une fonction qui écrit un fichier ou interroge une base de données lente. Elle rend aussi p != null && p.x > 0 sûr, car p.x n’est jamais lu quand p vaut null. Le processeur transforme en général && en un test suivi d’un saut vers une autre partie du programme, pas en porte AND. L’opérateur bit à bit &, en revanche, correspond directement à des portes. Il applique AND à chaque bit de deux nombres en même temps, une porte par bit.",
        },
      },
    ],
  },
  {
    id: "adder",
    title: { en: "Binary and adding numbers", ja: "2進数と足し算", fr: "Le binaire et l’addition" },
    tagline: { en: "How gates do arithmetic", ja: "ゲートが計算をするしくみ", fr: "Comment les portes font des calculs" },
    icon: "➕",
    Body: AdderLesson,
    interview: [
      {
        tracks: ["hardware"],
        question: {
          en: "A 64-bit ripple-carry adder always gives the right answer, but it is slow. Why, and how do real CPUs add faster?",
          ja: "64ビットのリップルキャリー加算器は、いつも正しい答えを出しますが、遅いのが欠点です。なぜ遅いのでしょう？また、本物のCPUはどうやって速く足し算をしていますか？",
          fr: "Un additionneur à propagation de retenue de 64 bits donne toujours le bon résultat, mais il est lent. Pourquoi, et comment les vrais processeurs additionnent-ils plus vite ?",
        },
        short: {
          en: "Because a carry may have to pass through all 64 full adders, one after another. To add faster, real CPUs work out the carries without waiting for them to ripple, so the delay depends on about 6 tree levels instead of 64 columns.",
          ja: "繰り上がりが、64個の全加算器を1つずつ順番に通らなければならないことがあるからです。一方、本物のCPUは繰り上がりが伝わってくるのを待たずに先に求めるので、遅れは64桁ぶんではなく、木の約6段ぶんですみます。",
          fr: "Parce qu’une retenue peut devoir traverser les 64 additionneurs complets, l’un après l’autre. Pour aller plus vite, les vrais processeurs calculent les retenues sans attendre qu’elles se propagent, si bien que le délai dépend d’environ 6 niveaux d’arbre au lieu de 64 colonnes.",
        },
        answer: {
          en: "The worst case is a carry that starts in the rightmost column and ripples all the way to the left. For example, adding 1 to a number whose bits are all 1 does exactly that. Each full adder adds a few gates' worth of delay, so the delay grows with the number of bits. This path can become the slowest path, the one that limits the clock.\n\nA faster adder uses the fact that, for any group of columns, you can tell right away whether the group will start a carry on its own (both bits are 1) or pass along a carry that comes in (the bits differ). A carry-lookahead adder combines those facts in a tree, so the delay grows with the number of tree levels, about log₂ 64 = 6, instead of with all 64 columns. The cost is more gates, so it trades chip area for speed.",
          ja: "最悪なのは、繰り上がりがいちばん右の桁から始まり、左端まで伝わっていく場合です。たとえば、全ビットが1の数に1を足すと、まさにそうなります。全加算器1つごとにゲート数個ぶんの遅れが加わるので、遅れはビット数に比例して大きくなります。この経路が、クロックの速さを決めるいちばん遅い経路になることもあります。\n\n速い加算器は、次の性質を使います。いくつかの桁をまとめたグループについて、そのグループが自分で繰り上がりを作るのか（両方のビットが1）、下の桁から来た繰り上がりを上の桁へ渡すのか（ビットが異なる）は、すぐにわかるのです。キャリールックアヘッド加算器は、この情報を木の形に組み合わせます。そのため遅れは64桁ぶんではなく、木の段数、約 log₂ 64 = 6 段ぶんですみます。そのかわりゲートが増えます。チップの面積と引き換えに速さを手に入れるわけです。",
          fr: "Le pire cas est une retenue qui part de la colonne la plus à droite et se propage jusqu’à l’extrême gauche. Par exemple, ajouter 1 à un nombre dont tous les bits valent 1 produit exactement cela. Chaque additionneur complet ajoute le délai de quelques portes, donc le délai augmente avec le nombre de bits. Ce chemin peut devenir le plus lent, celui qui limite l’horloge.\n\nUn additionneur plus rapide s’appuie sur un fait simple. Pour tout groupe de colonnes, on peut savoir tout de suite si le groupe va créer une retenue par lui-même (les deux bits valent 1) ou transmettre une retenue entrante (les bits diffèrent). Un additionneur à retenue anticipée combine ces informations dans un arbre, si bien que le délai augmente avec le nombre de niveaux de l’arbre, environ log₂ 64 = 6, et non avec les 64 colonnes. Le prix à payer est un plus grand nombre de portes : on échange de la surface de puce contre de la vitesse.",
        },
      },
      {
        tracks: ["software"],
        question: {
          en: "A view counter is stored as a signed 32-bit integer. It reaches 2,147,483,647, and one more view comes in. What happens, and how would you have prevented it?",
          ja: "再生回数のカウンタが、符号付き32ビット整数で保存されています。値が2,147,483,647に達したところで、もう1回再生されました。何が起きますか？また、どうすれば防げたでしょう？",
          fr: "Un compteur de vues est stocké dans un entier signé de 32 bits. Il atteint 2 147 483 647, puis une vue de plus arrive. Que se passe-t-il, et comment auriez-vous pu l’éviter ?",
        },
        short: {
          en: "The counter jumps to −2,147,483,648, and the hardware raises no error. A 64-bit counter, a check before adding, or an overflow-checking add would have prevented it.",
          ja: "カウンタは −2,147,483,648 に変わってしまい、しかもハードウェアはエラーを出しません。64ビットのカウンタにするか、足す前に値を確かめるか、オーバーフローを検査する足し算を使えば防げました。",
          fr: "Le compteur passe à −2 147 483 648, et le matériel ne signale aucune erreur. Un compteur de 64 bits, une vérification avant l’addition ou une addition qui détecte le dépassement l’auraient évité.",
        },
        answer: {
          en: "The adder carries into the top bit, the bit that marks a negative number. CPUs store signed numbers in a format called two's complement, where the top bit is worth −2,147,483,648 instead of +2,147,483,648. That is why the largest value plus 1 lands exactly on the most negative one. Instead of raising an error, the hardware at most sets a status bit that says the result overflowed.\n\nWhat the program does next depends on the language. Java wraps around silently. In C, though, signed overflow is undefined behavior, so the compiler is allowed to assume it never happens. To prevent it, use a 64-bit counter as YouTube did, check before adding, or use the overflow-checking add that many languages provide. A view count is never negative, so an unsigned type also works, but it only doubles the range.",
          ja: "加算器の繰り上がりが、負の数を表すいちばん上のビットに入ります。CPUは符号付きの数を「2の補数」という形式で持っていて、いちばん上のビットの重みは +2,147,483,648 ではなく −2,147,483,648 です。だから、最大の値に1を足すと、ちょうどいちばん小さい負の数になります。このときハードウェアはエラーを出さず、せいぜいオーバーフローしたことを示すビットを1にするだけです。\n\nその後どうなるかは言語しだいです。Javaでは、何も知らせずに値が折り返します。一方、Cでは符号付き整数のオーバーフローは未定義動作なので、コンパイラは「起きないもの」として扱ってかまいません。防ぐには、YouTubeのように64ビットのカウンタにするか、足す前に値を確かめるか、多くの言語が用意している、オーバーフローを検査する足し算を使います。再生回数は負にならないので、符号なしの型にする手もありますが、範囲は2倍になるだけです。",
          fr: "L’additionneur propage une retenue dans le bit de poids fort, celui qui indique un nombre négatif. Les processeurs stockent les nombres signés dans un format appelé complément à deux, où le bit de poids fort vaut −2 147 483 648 au lieu de +2 147 483 648. C’est pourquoi la plus grande valeur plus 1 tombe exactement sur la plus négative. Au lieu de signaler une erreur, le matériel se contente au mieux de mettre à 1 un bit d’état qui indique que le résultat a dépassé.\n\nLa suite dépend du langage. En Java, la valeur repart de l’autre bout de la plage sans prévenir. En C, en revanche, le dépassement d’un entier signé est un comportement indéfini, donc le compilateur a le droit de supposer qu’il n’arrive jamais. Pour l’éviter, utilisez un compteur de 64 bits comme l’a fait YouTube, vérifiez avant d’additionner, ou utilisez l’addition avec détection de dépassement que proposent beaucoup de langages. Un nombre de vues n’est jamais négatif, donc un type non signé fonctionne aussi, mais il ne fait que doubler la plage.",
        },
      },
    ],
  },
  {
    id: "memory",
    title: { en: "How memory remembers bits", ja: "メモリがビットを覚えるしくみ", fr: "Comment la mémoire retient les bits" },
    tagline: { en: "Latches, registers, caches, and RAM", ja: "ラッチ、レジスタ、キャッシュ、RAM", fr: "Verrous, registres, caches et RAM" },
    icon: "🧠",
    Body: MemoryLesson,
    interview: [
      {
        tracks: ["software"],
        question: {
          en: "Two loops add up every number in the same large 2D array. One walks it row by row, the other column by column, and the second is several times slower. Why?",
          ja: "大きな2次元配列の数をすべて足す2つのループがあります。片方は行ごとに、もう片方は列ごとに進みますが、列ごとのほうが何倍も遅くなります。なぜでしょう？",
          fr: "Deux boucles additionnent tous les nombres d’un même grand tableau 2D. L’une le parcourt ligne par ligne, l’autre colonne par colonne, et la seconde est plusieurs fois plus lente. Pourquoi ?",
        },
        short: {
          en: "Because a cache miss brings in a whole block of neighboring bytes, which the row-by-row loop then reads as hits. The column-by-column loop instead lands in a different block on every read, so every read misses.",
          ja: "キャッシュミスのときはとなりあうバイトのかたまりがまとめて読みこまれ、行ごとのループでは続く読み出しがそこでヒットするからです。一方、列ごとのループは毎回ちがうかたまりに当たるので、読むたびにミスします。",
          fr: "Parce qu’un défaut de cache charge tout un bloc d’octets voisins, que la boucle ligne par ligne lit ensuite avec des succès de cache. La boucle colonne par colonne tombe au contraire dans un bloc différent à chaque lecture, donc chaque lecture est un défaut.",
        },
        answer: {
          en: "The row-by-row loop reads memory in order, and caches are built for that. On a miss, the CPU copies not just the one number but a small block of its neighbors, usually 64 bytes, into the cache. The next several reads then hit in L1 at about 4 cycles each. The lesson's demo caches one address at a time, so it hides this detail.\n\nIn C and many other languages, a 2D array stores each row's numbers next to each other. Walking down a column, by contrast, jumps a whole row ahead on every read, so each read lands in a different block and misses. A miss that goes all the way to RAM costs about 300 cycles. The fix is to loop in the order the data is stored, or to store the data in the order you loop.",
          ja: "行ごとのループはメモリを順番に読みます。キャッシュは、まさにそういう読み方に向いています。キャッシュミスのとき、CPUはその1つの数だけでなく、となりの数までふくむ小さなかたまり、ふつうは64バイトぶんをまとめてキャッシュにコピーします。すると、続く何回かの読み出しはL1でヒットし、1回あたり約4サイクルですみます。なお、レッスンのデモは1つのアドレスずつキャッシュするので、このしくみは省いています。\n\nCをはじめ多くの言語では、2次元配列は同じ行の数をとなりあわせに並べます。そのため列ごとに進むと、1回読むたびに1行ぶん先へ飛び、毎回ちがうかたまりに当たってミスします。RAMまで行くミスは、1回で約300サイクルもかかります。直すには、データが並んでいる順にループを回すか、ループを回す順にデータを並べます。",
          fr: "La boucle ligne par ligne lit la mémoire dans l’ordre, et les caches sont faits pour cela. Lors d’un défaut, le processeur copie dans le cache non seulement le nombre demandé, mais aussi un petit bloc de ses voisins, en général 64 octets. Les lectures suivantes sont alors des succès dans L1, à environ 4 cycles chacune. La démo de la leçon met en cache une adresse à la fois, et masque donc ce détail.\n\nEn C et dans beaucoup d’autres langages, un tableau 2D range les nombres d’une même ligne les uns à côté des autres. Descendre une colonne, au contraire, saute une ligne entière à chaque lecture, donc chaque lecture tombe dans un bloc différent et fait un défaut. Un défaut qui va jusqu’à la RAM coûte environ 300 cycles. La solution est de boucler dans l’ordre où les données sont rangées, ou de ranger les données dans l’ordre où vous bouclez.",
        },
      },
      {
        tracks: ["hardware", "software"],
        question: {
          en: "Using the lesson's numbers, an L1 hit takes 4 cycles and a trip to RAM about 300. If 95% of loads hit in L1, what is the average load time? What if the hit rate drops to 90%?",
          ja: "レッスンの数字では、L1のヒットは4サイクル、RAMまで行くと約300サイクルです。読み出しの95%がL1でヒットするとき、平均の読み出し時間は何サイクルでしょう？ヒット率が90%に下がったらどうなりますか？",
          fr: "D’après les chiffres de la leçon, un succès dans L1 prend 4 cycles et un aller-retour jusqu’à la RAM environ 300. Si 95 % des lectures sont des succès dans L1, quel est le temps moyen d’une lecture ? Et si le taux de succès tombe à 90 % ?",
        },
        short: {
          en: "About 19 cycles at 95%, and about 34 at 90%.",
          ja: "95%なら約19サイクル、90%なら約34サイクルです。",
          fr: "Environ 19 cycles à 95 %, et environ 34 à 90 %.",
        },
        answer: {
          en: "Every load pays the 4-cycle L1 check, and each miss pays 300 more. So the average is 4 + 0.05 × 300 = 19 at 95%, or 4 + 0.10 × 300 = 34 at 90%.\n\nThe misses dominate. Even though 90% still sounds high, a drop of 5 points in the hit rate almost doubles the average. Real chips soften this. Many L1 misses are caught by L2 at about 12 cycles or L3 at about 40, and a fast core can keep working on other instructions while it waits. Still, making memory-heavy code faster is mostly about cutting misses.",
          ja: "どの読み出しも、まずL1を調べる4サイクルがかかり、ミスしたときだけさらに300サイクルかかります。したがって平均は、ヒット率95%なら 4 + 0.05 × 300 = 19、90%なら 4 + 0.10 × 300 = 34 です。\n\n平均を決めているのはミスのほうです。90%と聞くとまだ高く思えますが、ヒット率が5ポイント下がるだけで、平均はほぼ2倍になります。本物のチップでは、ここまでひどくはなりません。L1でミスしても約12サイクルのL2や約40サイクルのL3で見つかることが多く、速いコアは待っている間もほかの命令を進められるからです。それでも、メモリをたくさん使うコードを速くしたいなら、まず減らすべきなのはミスです。",
          fr: "Chaque lecture paie les 4 cycles de la vérification dans L1, et chaque défaut en paie 300 de plus. La moyenne vaut donc 4 + 0,05 × 300 = 19 à 95 %, ou 4 + 0,10 × 300 = 34 à 90 %.\n\nCe sont les défauts qui dominent. Même si 90 % semble encore élevé, une baisse de 5 points du taux de succès double presque la moyenne. Les vraies puces atténuent cet effet. Beaucoup de défauts de L1 sont rattrapés par le L2 en environ 12 cycles ou par le L3 en environ 40, et un cœur rapide peut continuer à traiter d’autres instructions pendant qu’il attend. Malgré tout, accélérer du code qui sollicite beaucoup la mémoire consiste surtout à réduire les défauts.",
        },
      },
      {
        tracks: ["hardware", "software"],
        question: {
          en: "Why not build all 16 GB of a computer's memory to be as fast as the L1 cache?",
          ja: "コンピュータのメモリ16 GBを、すべてL1キャッシュと同じ速さで作らないのはなぜですか？",
          fr: "Pourquoi ne pas rendre les 16 GB de mémoire d’un ordinateur aussi rapides que le cache L1 ?",
        },
        short: {
          en: "Because fast memory takes far more chip area per bit, and a memory that large needs long wires that would slow it down anyway.",
          ja: "速いメモリは1ビットあたりに使うチップの面積がずっと大きいうえに、それほど大きなメモリは配線が長くなって、どのみち遅くなるからです。",
          fr: "Parce qu’une mémoire rapide occupe bien plus de surface de puce par bit, et qu’une mémoire aussi grande demanderait de longs fils qui la ralentiraient de toute façon.",
        },
        answer: {
          en: "A bit in a cache is held by a loop of gates, like the latch in this lesson, and a typical cache cell takes six transistors. RAM, by contrast, stores each bit as charge in a tiny capacitor with one transistor, so it packs far more bits into the same area. The Inside RAM part of this app shows how.\n\nEven with unlimited money, a huge memory cannot be fast. More bits take more area and longer wires, and the signals lesson showed that wire length costs time. So designers stack layers, with a small, fast L1 right next to the core and bigger, slower layers behind it. They count on programs reusing data, so that most reads hit the fast layers.",
          ja: "キャッシュの1ビットは、このレッスンのラッチのようなゲートのループで保持されていて、ふつうのキャッシュのセルにはトランジスタが6個要ります。一方、RAMは1ビットを、トランジスタ1個と小さなコンデンサにためた電荷で記録するので、同じ面積にずっと多くのビットを詰めこめます。そのしくみは「RAMのしくみ」で学びます。\n\nお金がいくらあっても、巨大なメモリを速くはできません。ビットが増えれば面積が広がり、配線が長くなります。「電気信号とクロック」のレッスンで見たように、配線が長いほど時間がかかります。そこで設計者は、メモリを何層にも重ねます。コアのすぐ隣に小さくて速いL1を置き、その奥に大きくて遅い層を置きます。プログラムは同じデータを何度も使うことが多いので、こうしておけば、ほとんどの読み出しが速い層でヒットします。",
          fr: "Dans un cache, un bit est maintenu par une boucle de portes, comme le verrou de cette leçon, et une cellule de cache typique compte six transistors. La RAM, elle, stocke chaque bit sous forme de charge dans un minuscule condensateur associé à un seul transistor, et loge ainsi bien plus de bits sur la même surface. La partie « Au cœur de la RAM » de cette application montre comment.\n\nMême avec un budget illimité, une mémoire énorme ne peut pas être rapide. Plus de bits demandent plus de surface et des fils plus longs, et la leçon « Signaux électriques et horloge » a montré que la longueur des fils coûte du temps. Les concepteurs empilent donc des niveaux, avec un petit L1 rapide juste à côté du cœur, et des niveaux plus grands et plus lents derrière. Ils comptent sur le fait que les programmes réutilisent leurs données, pour que la plupart des lectures soient des succès dans les niveaux rapides.",
        },
      },
    ],
  },
  {
    id: "cpu-cycle",
    title: { en: "Fetch, decode, execute", ja: "フェッチ、デコード、実行", fr: "Charger, décoder, exécuter" },
    tagline: { en: "Step through a toy CPU running a program", ja: "おもちゃのCPUでプログラムを1ステップずつ動かす", fr: "Suivez pas à pas un processeur jouet qui exécute un programme" },
    icon: "🔁",
    Body: CpuCycleLesson,
    interview: [
      {
        tracks: ["software"],
        question: {
          en: "In a von Neumann machine, code and data share one memory, and the CPU can't tell them apart. What bugs and attacks does that allow, and how do modern systems defend against them?",
          ja: "フォン・ノイマン型のコンピュータでは、コードとデータが同じメモリにあり、CPUには両者の区別がつきません。そのせいでどんなバグや攻撃が起こりえますか？また、今のシステムはどう守っていますか？",
          fr: "Dans une machine de von Neumann, le code et les données partagent une même mémoire, et le processeur ne sait pas les distinguer. Quels bugs et quelles attaques cela permet-il, et comment les systèmes modernes s’en protègent-ils ?",
        },
        short: {
          en: "An attacker can get the CPU to run bytes they wrote as data, as in a buffer overflow, and a buggy write can corrupt code. Modern systems defend by marking each memory region as writable or executable, never both.",
          ja: "バッファオーバーフローのように、攻撃者がデータとして書きこんだバイトをCPUに命令として実行させたり、バグのある書きこみでコードが壊れたりします。そこで今のシステムは、メモリの領域ごとに「書きこめる」か「実行できる」かのどちらか一方だけを許します。",
          fr: "Un attaquant peut amener le processeur à exécuter des octets qu’il a écrits en tant que données, par exemple par un dépassement de tampon, et une écriture boguée peut corrompre le code. Les systèmes modernes se protègent en marquant chaque zone de mémoire comme accessible en écriture ou exécutable, jamais les deux.",
        },
        answer: {
          en: "If a program can be tricked into writing data where code lives, or into jumping to data, the CPU runs those bytes as instructions. The classic attack is a buffer overflow. A program sets aside a fixed block of memory for some input, but the attacker sends more bytes than fit, so the extra bytes spill into nearby memory. The attacker then gets the PC to point at those bytes. Even without an attacker, a bug that writes to the wrong address can corrupt code and make the program fail far from the real mistake.\n\nWith that marking, the CPU refuses to fetch an instruction from a data region and stops the program instead. AMD calls this the NX (no-execute) bit, and Intel calls it XD. Operating systems add more defenses on top, such as loading code at random addresses so an attacker can't guess where to jump.",
          ja: "プログラムをだまして、コードのある場所にデータを書かせたり、データの場所へジャンプさせたりできれば、CPUはそのバイトを命令として実行してしまいます。代表的な攻撃がバッファオーバーフローです。プログラムは入力のために決まった大きさのメモリを用意しますが、攻撃者はそこに入りきらないほどのバイトを送り、あふれた分をとなりのメモリに書きこませます。そのうえで、PCがそのバイトを指すようにしむけます。また、攻撃者がいなくても、まちがったアドレスに書きこむバグでコードが壊れると、本当の原因から遠く離れた場所でプログラムが止まることがあります。\n\nこのように領域ごとに許可を決めておけば、CPUはデータの領域から命令をフェッチしようとしたときに実行を拒み、プログラムを止めます。AMDはこれをNX（no-execute）ビット、IntelはXDビットと呼んでいます。OSはさらに、コードを毎回ちがうアドレスに読みこんで、攻撃者がジャンプ先を当てられないようにするなど、守りを重ねています。",
          fr: "Si l’on peut tromper un programme pour qu’il écrive des données là où se trouve du code, ou qu’il saute vers des données, le processeur exécute ces octets comme des instructions. L’attaque classique est le dépassement de tampon (buffer overflow). Un programme réserve un bloc de mémoire de taille fixe pour une entrée, mais l’attaquant envoie plus d’octets que le bloc ne peut en contenir, et les octets en trop débordent dans la mémoire voisine. L’attaquant fait ensuite pointer le PC sur ces octets. Même sans attaquant, un bug qui écrit à la mauvaise adresse peut corrompre le code et faire échouer le programme loin de la véritable erreur.\n\nAvec ce marquage, le processeur refuse de charger une instruction depuis une zone de données et arrête le programme à la place. AMD appelle cela le bit NX (no-execute), et Intel le bit XD. Les systèmes d’exploitation ajoutent d’autres défenses par-dessus, comme charger le code à des adresses aléatoires pour qu’un attaquant ne puisse pas deviner où sauter.",
        },
      },
      {
        tracks: ["hardware", "software"],
        question: {
          en: "The toy CPU can add and subtract but has no multiply instruction. How would you compute 3 × 5 on it, and why do real CPUs build multiplication into hardware?",
          ja: "おもちゃのCPUは足し算と引き算はできますが、かけ算の命令はありません。このCPUで 3 × 5 を計算するにはどうしますか？また、本物のCPUがかけ算専用の回路を持っているのはなぜでしょう？",
          fr: "Le processeur jouet sait additionner et soustraire, mais n’a pas d’instruction de multiplication. Comment calculeriez-vous 3 × 5 avec lui, et pourquoi les vrais processeurs intègrent-ils la multiplication dans le matériel ?",
        },
        short: {
          en: "Add 5 to a sum three times in a loop that counts down with SUB and jumps back with JNZ. Real CPUs build in a multiplier because a loop's time grows with the number you multiply by, while the circuit takes about 3 cycles.",
          ja: "和に5を足す処理を、SUBでカウンタを減らしJNZで戻るループで3回くり返します。ループではかける数に比例して時間がかかりますが、乗算回路なら約3サイクルで終わるので、本物のCPUはこの回路をハードウェアに組みこんでいます。",
          fr: "Ajoutez trois fois 5 à une somme, dans une boucle qui décompte avec SUB et revient au début avec JNZ. Les vrais processeurs intègrent un multiplieur, car le temps d’une boucle augmente avec le nombre par lequel on multiplie, alors que le circuit prend environ 3 cycles.",
        },
        answer: {
          en: "Keep the sum, the 5, a counter set to 3, and the constant 1 in RAM. Each pass loads the sum, adds 5, and stores it. Then it loads the counter, subtracts 1, stores it, and uses JNZ to jump back while the counter isn't zero. This works because STORE leaves the Z flag alone, so JNZ still sees the result of the SUB. The program is 8 instructions including HALT, and it runs 22 instructions in 140 ticks.\n\nThe loop's time grows with the number you multiply by, so 5 × 50 would need 50 passes instead of 3. Because multiplying is common, real CPUs spend transistors on a multiplier circuit, a large grid of adders that adds all the partial results at once. On a modern x86 core, a 64-bit multiply takes about 3 cycles whatever the numbers are. Like the fast adder, it spends more gates to save time.",
          ja: "RAMに、和、5、3から始まるカウンタ、定数1を置いておきます。1回まわるごとに、和をLOADして5をADDし、STOREします。次にカウンタをLOADして1をSUBし、STOREして、カウンタが0でなければJNZで先頭に戻ります。STOREはZフラグを変えないので、JNZはSUBの結果を見て判断できます。プログラムはHALTを含めて8命令で、実行すると22命令を140ティックで終えます。\n\nこのやり方では、かかる時間がかける数に比例するので、5 × 50 なら3回ではなく50回まわります。かけ算はよく使われる計算です。そこで本物のCPUは、トランジスタをたくさん使って乗算回路を作っています。乗算回路は、加算器を格子状に大きく並べて、途中の結果を一度に足し合わせる回路です。今のx86のコアでは、64ビットのかけ算は数の大きさに関係なく約3サイクルで終わります。ゲートを増やして時間を減らすという考え方は、速い加算器と同じです。",
          fr: "Gardez en RAM la somme, le 5, un compteur initialisé à 3 et la constante 1. À chaque tour, le programme charge la somme, ajoute 5 et la range. Puis il charge le compteur, soustrait 1, le range, et utilise JNZ pour revenir au début tant que le compteur n’est pas nul. Cela fonctionne parce que STORE ne touche pas au drapeau Z, si bien que JNZ voit encore le résultat du SUB. Le programme compte 8 instructions avec HALT, et il exécute 22 instructions en 140 tics.\n\nLe temps de la boucle augmente avec le nombre par lequel on multiplie, donc 5 × 50 demanderait 50 tours au lieu de 3. Comme la multiplication est courante, les vrais processeurs consacrent des transistors à un circuit multiplieur, une grande matrice d’additionneurs qui additionne tous les résultats partiels d’un coup. Sur un cœur x86 moderne, une multiplication 64 bits prend environ 3 cycles, quels que soient les nombres. Comme l’additionneur rapide, il dépense plus de portes pour gagner du temps.",
        },
      },
      {
        tracks: ["hardware"],
        question: {
          en: "The toy CPU adds 1 to the PC during fetch, before it even knows what the instruction is. Why then, and not after the instruction has executed?",
          ja: "おもちゃのCPUは、命令の中身がわかる前の、フェッチの段階でPCに1を足します。命令を実行したあとではなく、そこで足すのはなぜでしょう？",
          fr: "Le processeur jouet ajoute 1 au PC pendant le chargement, avant même de savoir de quelle instruction il s’agit. Pourquoi à ce moment-là, et pas après l’exécution de l’instruction ?",
        },
        short: {
          en: "Because then the PC always holds the address of the next instruction, and a jump can simply overwrite it.",
          ja: "PCがいつも次の命令のアドレスを持っていれば、ジャンプはそこを上書きするだけですむからです。",
          fr: "Parce qu’ainsi le PC contient toujours l’adresse de l’instruction suivante, et un saut n’a qu’à l’écraser.",
        },
        answer: {
          en: "A jump writes its target into the PC during execute. If the CPU added 1 after execute, every jump would land one address past its target, unless the control unit first checked whether a jump had happened.\n\nIncrementing early also means the next fetch address is ready as soon as the current instruction is in the IR. A pipelined CPU, the topic of the next lesson, depends on that, because it fetches the next instruction while the current one is still being decoded.",
          ja: "ジャンプ命令は、実行の段階でPCに飛び先を書きこみます。もし実行のあとで1を足すと、ジャンプのたびに飛び先の1つ先に着いてしまいます。それを避けるには、制御装置が毎回「いまジャンプしたか」を確かめなければなりません。\n\nまた、早めに足しておけば、いまの命令がIRに入った時点で、次にフェッチするアドレスも決まっています。次のレッスンで学ぶパイプライン方式のCPUは、これを前提にしています。いまの命令をデコードしている間に、もう次の命令をフェッチするからです。",
          fr: "Un saut écrit son adresse cible dans le PC pendant l’exécution. Si le processeur ajoutait 1 après l’exécution, chaque saut atterrirait une adresse après sa cible, à moins que l’unité de contrôle ne vérifie d’abord si un saut a eu lieu.\n\nIncrémenter tôt signifie aussi que l’adresse du prochain chargement est prête dès que l’instruction courante est dans l’IR. Un processeur à pipeline, le sujet de la leçon suivante, en dépend, car il charge l’instruction suivante pendant que l’instruction courante est encore en cours de décodage.",
        },
      },
    ],
  },
  {
    id: "pipeline",
    title: { en: "Pipelining", ja: "パイプライン", fr: "Le pipeline" },
    tagline: { en: "Working on several instructions at once", ja: "いくつもの命令を同時に進める", fr: "Traiter plusieurs instructions à la fois" },
    icon: "🏭",
    Body: PipelineLesson,
    interview: [
      {
        tracks: ["hardware"],
        question: {
          en: "In the lesson's 4-stage pipeline, an ADD that uses the result of the instruction just before it has to stall. How many cycles does it lose, and how do real CPUs avoid most of that cost?",
          ja: "レッスンの4段のパイプラインでは、直前の命令の結果を使うADDはストールします。何サイクル失いますか？また、本物のCPUはどうやってその損をほとんどなくしていますか？",
          fr: "Dans le pipeline à 4 étages de la leçon, un ADD qui utilise le résultat de l’instruction juste avant doit être suspendu. Combien de cycles perd-il, et comment les vrais processeurs évitent-ils l’essentiel de ce coût ?",
        },
        short: {
          en: "One cycle in the lesson's model. Real CPUs avoid most of it by forwarding the result straight to the next instruction, and compilers move independent instructions into the gap.",
          ja: "レッスンのモデルでは1サイクルです。本物のCPUは結果を次の命令へ直接届け、さらにコンパイラが関係のない命令をそのすき間に移します。",
          fr: "Un cycle dans le modèle de la leçon. Les vrais processeurs en évitent l’essentiel en envoyant le résultat directement à l’instruction suivante, et les compilateurs placent des instructions indépendantes dans le trou.",
        },
        answer: {
          en: "The ADD would like to execute in the cycle right after the earlier instruction executes, but that result isn't written back until the end of the next cycle. So the ADD waits one cycle, and a bubble moves down the pipeline.\n\nReal CPUs use forwarding, also called bypassing. Extra wires carry a result straight from the end of one instruction's Execute stage into the next instruction's Execute, so it does not have to wait for write back. Compilers also move independent instructions into the gap. The lesson's two programs show the effect of order alone. They do the same work, but the data-hazard order takes 11 cycles and the order with all four LOADs first takes 9.",
          ja: "ADDは、前の命令の実行が終わったすぐ次のサイクルで実行したいところです。しかし、その結果が書き戻されるのは、さらに次のサイクルの終わりです。そのためADDは1サイクル待ち、バブルが1つパイプラインを流れていきます。\n\n本物のCPUはフォワーディング（バイパスとも呼びます）を使います。実行のステージを終えた結果を、追加の配線で次の命令の実行のステージへ直接届けるので、書き戻しを待たずにすみます。コンパイラも、関係のない命令をそのすき間に移します。レッスンの2つのプログラムは、順番だけでどれだけ変わるかを示しています。やっている仕事は同じなのに、データハザードの順番では11サイクル、4つのLOADを先にまとめた順番では9サイクルかかります。",
          fr: "L’ADD voudrait s’exécuter au cycle qui suit juste l’exécution de l’instruction précédente, mais ce résultat n’est écrit qu’à la fin du cycle suivant. L’ADD attend donc un cycle, et une bulle avance dans le pipeline.\n\nLes vrais processeurs utilisent l’envoi direct du résultat, appelé forwarding ou bypassing. Des fils supplémentaires amènent un résultat directement de la fin de l’étage d’exécution d’une instruction jusqu’à l’étage d’exécution de l’instruction suivante, qui n’a donc pas besoin d’attendre l’écriture du résultat. Les compilateurs placent aussi des instructions indépendantes dans le trou. Les deux programmes de la leçon montrent l’effet de l’ordre seul. Ils font le même travail, mais l’ordre avec l’aléa de données prend 11 cycles et l’ordre qui place les quatre LOAD en premier en prend 9.",
        },
      },
      {
        tracks: ["software"],
        question: {
          en: "A loop counts how many values are at least 128 in a big array of random bytes. Sorting the array first makes the loop several times faster, even though the loop does the same work. Why?",
          ja: "ランダムなバイトが入った大きな配列から、128以上の値を数えるループがあります。先に配列を並べ替えておくと、ループの仕事は同じなのに、何倍も速くなります。なぜでしょう？",
          fr: "Une boucle compte combien de valeurs sont au moins égales à 128 dans un grand tableau d’octets aléatoires. Trier le tableau d’abord rend la boucle plusieurs fois plus rapide, alors qu’elle fait le même travail. Pourquoi ?",
        },
        short: {
          en: "Because the CPU predicts which way the loop's branch goes, and it guesses wrong about half the time on random bytes but almost never on sorted data.",
          ja: "CPUはループ内の分岐がどちらへ進むかを予想していて、ランダムなバイトではおよそ半分はずれるのに、並べ替えたデータではほとんど当たるからです。",
          fr: "Parce que le processeur prédit de quel côté part le branchement de la boucle, et qu’il se trompe environ une fois sur deux sur des octets aléatoires, mais presque jamais sur des données triées.",
        },
        answer: {
          en: "The if-statement in the loop is a branch. The CPU guesses which way the branch goes so it can keep its 15 to 20 pipeline stages busy. This is called branch prediction. On random bytes the outcome is a coin flip, so the guess is wrong about half the time. Each wrong guess throws away the half-done work behind the branch, which costs roughly as many cycles as the pipeline is deep.\n\nOn sorted data, though, the branch goes one way for the first half of the array and the other way for the rest, so the guess is right almost every time. You can get the same speedup without sorting by removing the branch. For example, add the result of the comparison, 0 or 1, straight to the count. Compilers often make this change on their own. This puzzle became a famous Stack Overflow question in 2012.",
          ja: "ループの中のif文は分岐です。CPUは、15から20段あるパイプラインを埋めておくために、分岐の行き先を予想します。これを分岐予測といいます。ランダムなバイトでは結果は五分五分なので、予想はおよそ半分はずれます。はずれるたびに、分岐のうしろで進めていた途中の仕事を捨てることになり、パイプラインの段数くらいのサイクルを失います。\n\n一方、並べ替えたデータなら、配列の前半では分岐はずっと同じ向きに進み、後半はずっと反対の向きに進むので、予想はほとんど当たります。並べ替えなくても、分岐そのものをなくせば同じくらい速くなります。たとえば、比較の結果（0か1）をそのままカウンタに足します。コンパイラが自動でこう書き換えることもよくあります。この現象は、2012年にStack Overflowの有名な質問になりました。",
          fr: "Le if de la boucle est un branchement. Le processeur devine de quel côté part le branchement pour garder occupés ses 15 à 20 étages de pipeline. C’est la prédiction de branchement. Sur des octets aléatoires, le résultat est un pile ou face, donc la prédiction est fausse environ une fois sur deux. Chaque erreur jette le travail à moitié fait derrière le branchement, ce qui coûte à peu près autant de cycles que le pipeline a d’étages.\n\nSur des données triées, en revanche, le branchement part d’un côté pendant la première moitié du tableau et de l’autre pendant le reste, donc la prédiction est juste presque à chaque fois. Vous pouvez obtenir le même gain sans trier, en supprimant le branchement. Par exemple, ajoutez directement au compteur le résultat de la comparaison, 0 ou 1. Les compilateurs font souvent ce changement d’eux-mêmes. Ce casse-tête est devenu une question célèbre de Stack Overflow en 2012.",
        },
      },
      {
        tracks: ["hardware", "software"],
        question: {
          en: "If splitting the work into more stages lets the clock tick faster, why not build a pipeline 100 stages deep?",
          ja: "仕事をより多くのステージに分けるほどクロックを速くできるなら、100段のパイプラインを作らないのはなぜですか？",
          fr: "Si découper le travail en plus d’étages permet à l’horloge de battre plus vite, pourquoi ne pas construire un pipeline de 100 étages ?",
        },
        short: {
          en: "Because the gains shrink while the costs grow. The flip-flops between stages keep the tick from getting much shorter, and each wrong branch guess costs more cycles the deeper the pipeline.",
          ja: "段数を増やすほど、得られるものは小さくなり、失うものは大きくなるからです。ステージの間のフリップフロップのせいで1ティックはあまり短くならず、段数が増えるほど分岐予測のはずれ1回で失うサイクルも増えます。",
          fr: "Parce que les gains diminuent pendant que les coûts augmentent. Les bascules entre les étages empêchent le tic de beaucoup raccourcir, et chaque branchement mal prédit coûte d’autant plus de cycles que le pipeline est profond.",
        },
        answer: {
          en: "Each stage ends in a row of flip-flops that hold its results for the next tick, and they take a fixed slice of every tick no matter how little work the stage does. So past some depth, more stages barely shorten the tick.\n\nMeanwhile, every hazard gets more expensive. A wrong branch guess throws away the work in every stage behind the branch, so a deeper pipeline loses more cycles per miss. Results also take longer to reach the instructions that need them. On top of that, a faster clock burns more power. Intel learned this with the Pentium 4, whose later versions had a 31-stage pipeline and ran hot. The Core chips that replaced it went back to shorter pipelines that do more work per cycle.",
          ja: "各ステージの終わりには、次のティックまで結果を持っておくフリップフロップの列があります。この列は、ステージの仕事がどれだけ少なくても、毎ティック決まった時間を使います。そのため、ある段数を超えると、ステージを増やしても1ティックはほとんど短くなりません。\n\nその一方で、ハザードの損はどんどん大きくなります。分岐予測がはずれると、分岐のうしろにあるすべてのステージの仕事を捨てるので、段数が多いほど1回のはずれで失うサイクルが増えます。また、結果がそれを必要とする命令に届くまでの時間も長くなります。さらに、クロックを速くすれば消費電力も増えます。IntelはPentium 4でこれを経験しました。後期のPentium 4は31段のパイプラインを持ち、発熱に苦しみました。その後を継いだCoreシリーズは、パイプラインを短くして、1サイクルでより多くの仕事をする設計に戻りました。",
          fr: "Chaque étage se termine par une rangée de bascules qui gardent ses résultats pour le tic suivant, et elles prennent une part fixe de chaque tic, quelle que soit la quantité de travail de l’étage. Au-delà d’une certaine profondeur, ajouter des étages ne raccourcit donc presque plus le tic.\n\nPendant ce temps, chaque aléa coûte plus cher. Une mauvaise prédiction de branchement jette le travail de tous les étages derrière le branchement, donc un pipeline plus profond perd plus de cycles à chaque erreur. Les résultats mettent aussi plus de temps à atteindre les instructions qui en ont besoin. En plus, une horloge plus rapide consomme plus de puissance. Intel l’a appris avec le Pentium 4, dont les dernières versions avaient un pipeline de 31 étages et chauffaient beaucoup. Les puces Core qui l’ont remplacé sont revenues à des pipelines plus courts qui font plus de travail par cycle.",
        },
      },
    ],
  },
  {
    id: "multitasking",
    title: { en: "Multitasking and multiple cores", ja: "マルチタスクとマルチコア", fr: "Multitâche et multicœur" },
    tagline: { en: "How one chip runs hundreds of programs", ja: "1つのチップで何百ものプログラムを動かすしくみ", fr: "Comment une puce fait tourner des centaines de programmes" },
    icon: "🤹",
    Body: MultitaskingLesson,
    interview: [
      {
        tracks: ["software"],
        question: {
          en: "A Linux server with 8 cores shows a load average of 30, but CPU usage is only 20%. What could be going on, and what would you check?",
          ja: "8コアのLinuxサーバで、ロードアベレージが30なのに、CPU使用率は20%しかありません。何が起きていると考えられますか？また、何を調べますか？",
          fr: "Un serveur Linux à 8 cœurs affiche une charge moyenne (load average) de 30, mais l’utilisation du processeur n’est que de 20 %. Que peut-il se passer, et que vérifieriez-vous ?",
        },
        short: {
          en: "The CPU is not the bottleneck. Most of those 30 threads are probably waiting on I/O, so check the I/O wait, how busy each disk is, and which threads are stuck.",
          ja: "ボトルネックはCPUではなく、30のスレッドの多くはおそらくI/O待ちです。そこで、I/O待ちの時間、各ディスクの忙しさ、止まっているスレッドを調べます。",
          fr: "Le processeur n’est pas le goulot d’étranglement. La plupart de ces 30 threads attendent sans doute des E/S, donc vérifiez l’attente d’E/S, l’occupation de chaque disque et les threads bloqués.",
        },
        answer: {
          en: "On Linux, the load average counts threads waiting for the disk, not only threads running or waiting for a core. With usage at 20%, the cores are mostly idle, so most of those 30 threads are probably blocked on I/O. The cause could be a slow or failing disk, or a network file system that stopped answering.\n\nFirst, check how much time the CPUs spend waiting for I/O, which top shows as wa, and how busy each disk is with a tool like iostat. Then find which threads are stuck. The ps command marks a thread waiting on the disk with state D. More cores would not help here. The fix is in the storage, or in how the program uses it.",
          ja: "Linuxのロードアベレージは、実行中やコア待ちのスレッドだけでなく、ディスクを待っているスレッドも数えます。使用率が20%ならコアはほとんど空いているので、30のスレッドの多くはI/O待ちで止まっているのでしょう。原因としては、遅いディスクや壊れかけたディスク、応答しなくなったネットワーク上のファイルシステムなどが考えられます。\n\nまず、CPUがI/O待ちに使っている時間を見ます。これはtopでは wa と表示されます。次に、iostatのようなツールで各ディスクの忙しさを調べます。そのうえで、どのスレッドが止まっているかを探します。psコマンドは、ディスクを待っているスレッドの状態をDと表示します。この場合、コアを増やしても効果はありません。直すべきなのは、ストレージ自体か、プログラムがストレージをどう使っているかです。",
          fr: "Sous Linux, la charge moyenne compte les threads qui attendent le disque, pas seulement ceux qui s’exécutent ou attendent un cœur. Avec une utilisation de 20 %, les cœurs sont presque inactifs, donc la plupart de ces 30 threads sont probablement bloqués sur des E/S. La cause peut être un disque lent ou défaillant, ou un système de fichiers réseau qui a cessé de répondre.\n\nVérifiez d’abord combien de temps les processeurs passent à attendre les E/S, que top affiche sous le nom wa, et l’occupation de chaque disque avec un outil comme iostat. Cherchez ensuite quels threads sont bloqués. La commande ps marque un thread qui attend le disque avec l’état D. Ajouter des cœurs n’aiderait pas ici. La solution se trouve dans le stockage, ou dans la façon dont le programme l’utilise.",
        },
      },
      {
        tracks: ["hardware", "software"],
        question: {
          en: "A program that only computes, with no I/O, runs 8 threads on an 8-core machine. Someone raises it to 16 threads, and it gets a little slower. Why?",
          ja: "I/Oをせず計算だけをするプログラムが、8コアのマシンで、8つのスレッドを使って動いています。ある人がスレッドを16に増やしたところ、少し遅くなりました。なぜでしょう？",
          fr: "Un programme qui ne fait que calculer, sans E/S, utilise 8 threads sur une machine à 8 cœurs. Quelqu’un passe à 16 threads, et le programme devient un peu plus lent. Pourquoi ?",
        },
        short: {
          en: "Because only 8 threads can run at once, and the extra 8 add no computing power, only context switches and cache misses.",
          ja: "同時に動けるスレッドは8つだけなので、追加した8つは計算力にならず、コンテキストスイッチとキャッシュミスを増やすだけだからです。",
          fr: "Parce que seuls 8 threads peuvent s’exécuter à la fois, et que les 8 de plus n’ajoutent aucune puissance de calcul, seulement des changements de contexte et des défauts de cache.",
        },
        answer: {
          en: "With 8 threads, each core could keep one thread. With 16, though, the scheduler has to switch threads every time slice, and each context switch costs a few microseconds of saving and loading registers.\n\nThe bigger hidden cost is the cache. When a thread gets its core back, the thread that ran in between may have pushed its data out of the cache, so its first reads miss and go to RAM. That said, if the cores support simultaneous multithreading, 16 threads can help a little, because each core fills its empty pipeline slots from a second thread. So for pure computation, start with one thread per core, then measure.",
          ja: "8スレッドなら、各コアが1つのスレッドを持ち続けられます。しかし16スレッドだと、スケジューラはタイムスライスごとに切り替えなければならず、コンテキストスイッチのたびに、レジスタの保存と読みこみに数マイクロ秒かかります。\n\n目に見えにくいもっと大きな損は、キャッシュで起きます。スレッドがコアを取り戻したとき、そのスレッドのデータは、間に動いた別のスレッドにキャッシュから追い出されているかもしれません。そうなると、最初の読み出しはミスしてRAMまで行きます。ただし、コアが同時マルチスレッディングに対応していれば、16スレッドで少し速くなることもあります。各コアがパイプラインの空きを2つ目のスレッドの命令で埋めるからです。計算だけのプログラムなら、まずコア1つに1スレッドから始めて、測ってみるのがよいでしょう。",
          fr: "Avec 8 threads, chaque cœur pouvait garder un thread. Avec 16, en revanche, l’ordonnanceur doit changer de thread à chaque quantum de temps, et chaque changement de contexte coûte quelques microsecondes pour sauvegarder et recharger les registres.\n\nLe coût caché le plus important vient du cache. Quand un thread récupère son cœur, le thread qui s’est exécuté entre-temps a pu chasser ses données du cache, donc ses premières lectures sont des défauts et vont jusqu’à la RAM. Cela dit, si les cœurs gèrent le multithreading simultané, 16 threads peuvent aider un peu, car chaque cœur remplit les cases vides de son pipeline avec les instructions d’un second thread. Pour du calcul pur, commencez donc avec un thread par cœur, puis mesurez.",
        },
      },
      {
        tracks: ["hardware", "software"],
        question: {
          en: "Why does the OS depend on a timer interrupt to end each time slice? What would happen if it waited for each program to hand the CPU back on its own?",
          ja: "OSがタイムスライスを終わらせるのに、タイマー割り込みが欠かせないのはなぜですか？もし各プログラムが自分からCPUを返すのを待つとしたら、どうなるでしょう？",
          fr: "Pourquoi le système d’exploitation (OS) a-t-il besoin d’une interruption de minuterie pour terminer chaque quantum de temps ? Que se passerait-il s’il attendait que chaque programme rende de lui-même le processeur ?",
        },
        short: {
          en: "Because the OS isn't running while a program is, and it needs a hardware signal like the timer interrupt to take the core back. If the OS waited for each program to hand the CPU back, one stuck program could freeze the whole computer.",
          ja: "プログラムが動いている間、OSは動いていないので、コアを取り戻すにはタイマー割り込みのようなハードウェアの信号が要るからです。もし各プログラムが自分からCPUを返すのを待つと、止まったプログラムが1つあるだけで、コンピュータ全体が固まりかねません。",
          fr: "Parce que l’OS ne s’exécute pas pendant qu’un programme tourne, et qu’il lui faut un signal matériel comme l’interruption de minuterie pour reprendre le cœur. Si l’OS attendait que chaque programme rende le processeur, un seul programme bloqué pourrait figer tout l’ordinateur.",
        },
        answer: {
          en: "A core follows one stream of instructions, so once the OS hands the core to a program, only a hardware signal can force the core back into the OS. The timer interrupt is that signal.\n\nWithout it, every program would have to give up the CPU by itself, an approach called cooperative multitasking. In that scheme, one program stuck in an endless loop, or one that simply never yields, would freeze every other program, the OS included. Windows 3.1 and the classic Mac OS worked this way, and one bad app could hang the whole computer. With the timer interrupt, the OS can instead use preemptive scheduling and take the core back whether the program agrees or not.",
          ja: "コアがたどれる命令の流れは1本だけです。そのため、いったんOSがプログラムにコアを渡すと、コアをOSに引き戻せるのはハードウェアの信号だけになります。その信号がタイマー割り込みです。\n\nタイマー割り込みがなければ、各プログラムが自分からCPUを手放すしかありません。このやり方を協調型マルチタスクといいます。すると、無限ループにはまったプログラムや、手放すのを忘れたプログラムが1つあるだけで、OSも含めたほかのすべてのプログラムが止まってしまいます。Windows 3.1や昔のMac OSはこの方式で、出来の悪いアプリ1つでコンピュータ全体が固まることがありました。タイマー割り込みがあるからこそ、プログラムが同意してもしなくてもOSがコアを取り戻す、プリエンプティブなスケジューリングができるのです。",
          fr: "Un cœur suit un seul flux d’instructions, donc une fois que l’OS a confié le cœur à un programme, seul un signal matériel peut forcer le cœur à revenir à l’OS. L’interruption de minuterie est ce signal.\n\nSans elle, chaque programme devrait céder le processeur de lui-même, une approche appelée multitâche coopératif. Dans ce cas, un seul programme coincé dans une boucle infinie, ou qui ne cède tout simplement jamais la main, figerait tous les autres programmes, l’OS compris. Windows 3.1 et le Mac OS classique fonctionnaient ainsi, et une seule application défaillante pouvait bloquer tout l’ordinateur. Avec l’interruption de minuterie, l’OS peut au contraire pratiquer un ordonnancement préemptif et reprendre le cœur, que le programme soit d’accord ou non.",
        },
      },
    ],
  },
] as const satisfies readonly Lesson[];

export type LessonId = (typeof lessons)[number]["id"];
