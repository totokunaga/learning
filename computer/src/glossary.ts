import type { Bi } from "./i18n";

/** Definitions for terms a lesson uses before any lesson has explained them. Show one with `<Term def={GLOSSARY.x}>`. */
export const GLOSSARY = {
  voltage: {
    en: "Electrical pressure. It tells how hard electricity is pushed along a wire, and it is measured in volts (V).",
    ja: "電気の圧力のことです。配線の中で電気がどれだけ強く押されているかを表し、単位はボルト（V）です。",
    fr: "Une pression électrique. Elle dit avec quelle force l’électricité est poussée le long d’un fil, et elle se mesure en volts (V).",
  },
  electronVolt: {
    en: "Short for electronvolt, a tiny unit of energy. One eV is the energy an electron gains when a voltage of 1 volt speeds it up.",
    ja: "電子ボルトの略で、とても小さなエネルギーの単位です。1 eVは、電子1個を1ボルトの電圧で加速したときに、電子が得るエネルギーです。",
    fr: "Abréviation d’électronvolt, une toute petite unité d’énergie. Un eV est l’énergie que gagne un électron accéléré par une tension de 1 volt.",
  },
  transistor: {
    en: "A tiny switch made of silicon, with no moving parts. A voltage turns it on or off, and a CPU holds billions of them.",
    ja: "シリコンでできた、動く部品のない小さなスイッチです。電圧でONとOFFが切り替わり、CPUには何十億個も入っています。",
    fr: "Un minuscule interrupteur en silicium, sans pièce mobile. Une tension l’allume ou l’éteint, et un processeur en contient des milliards.",
  },
  transistorGate: {
    en: "The control part of a transistor. The voltage on the gate decides whether current can flow through the transistor.",
    ja: "トランジスタを切り替えるための部分です。ゲートにかかる電圧で、トランジスタに電流が流れるかどうかが決まります。",
    fr: "La partie de commande d’un transistor. La tension sur la grille décide si le courant peut traverser le transistor.",
  },
  lowK: {
    en: "An insulator that lets a wire disturb its neighbors less than silicon dioxide does, so signals switch faster. The k is the number that measures this effect.",
    ja: "二酸化ケイ素よりも、配線が隣の配線に与える影響が小さい絶縁体です。kはその影響の大きさを表す数で、小さいほど信号が速く切り替わります。",
    fr: "Un isolant qui permet à un fil de moins perturber ses voisins que le dioxyde de silicium, pour que les signaux basculent plus vite. Le k est le nombre qui mesure cet effet.",
  },
  nanometer: {
    en: "A billionth of a meter, written nm. A human hair is about 80,000 nanometers wide.",
    ja: "10億分の1メートルで、nmと書きます。髪の毛の太さは約80,000ナノメートルです。",
    fr: "Un milliardième de mètre, noté nm. Un cheveu humain fait environ 80 000 nanomètres de large.",
  },
  fieldEffect: {
    en: "Control by an electric field, the push or pull that a voltage creates around it. The gate's field pulls electrons toward it without any current flowing through the gate.",
    ja: "電界のはたらきで操ることです。電界とは、電圧がまわりに生む、電子を引っぱったり押したりする力のことです。ゲートの電界は、ゲートに電流を流さずに電子を引き寄せます。",
    fr: "Commande par un champ électrique, la poussée ou l’attraction qu’une tension crée autour d’elle. Le champ de la grille attire les électrons sans qu’aucun courant ne traverse la grille.",
  },
  bit: {
    en: "A single 0 or 1. It is the smallest piece of information a computer can store or send.",
    ja: "0か1のどちらか1つの値です。コンピュータが記憶したり送ったりできる、いちばん小さな情報の単位です。",
    fr: "Un seul 0 ou 1. C’est la plus petite information qu’un ordinateur peut stocker ou envoyer.",
  },
  analog: {
    en: "A signal that can take any level in a range, so its exact value carries the message. Old telephone lines sent voices this way.",
    ja: "ある範囲のどんな値でもとれる信号で、値そのものが意味を表します。昔の電話線は、声をこの方式で送っていました。",
    fr: "Un signal qui peut prendre n’importe quel niveau dans une plage : c’est sa valeur exacte qui porte le message. Les anciennes lignes téléphoniques transmettaient la voix ainsi.",
  },
  overflow: {
    en: "A result too big to fit in the bits that hold it. The last carry has nowhere to go, so the stored number comes out wrong.",
    ja: "計算の結果が大きすぎて、用意したビットに収まらないことです。最後の繰り上がりの行き場がないので、残る数はまちがった値になります。",
    fr: "Un résultat trop grand pour tenir dans les bits qui le stockent. La dernière retenue n’a nulle part où aller : le nombre stocké est donc faux.",
  },
  core: {
    en: "The part of a CPU that runs a program, one instruction after another. Most chips today hold several cores, so they can run several programs at the same instant.",
    ja: "CPUの中で、プログラムの命令を1つずつ順に実行する部分です。いまのチップの多くはコアをいくつも持っていて、同じ瞬間に複数のプログラムを動かせます。",
    fr: "La partie d’un processeur qui exécute un programme, une instruction après l’autre. La plupart des puces actuelles ont plusieurs cœurs : elles peuvent exécuter plusieurs programmes au même instant.",
  },
  selector: {
    en: "A circuit that picks one of several inputs and passes it through to its output. A control wire decides which input wins.",
    ja: "いくつかある入力から1つを選んで、そのまま出力へ通す回路です。どの入力を選ぶかは、制御用の線で決まります。",
    fr: "Un circuit qui choisit une entrée parmi plusieurs et la transmet à sa sortie. Un fil de commande décide quelle entrée l’emporte.",
  },
  controlUnit: {
    en: "The part of the CPU that reads each instruction and tells every other part what to do on each tick.",
    ja: "命令を読み取って、ほかのすべての部品にティックごとに何をするかを指示する、CPUの中の部分です。",
    fr: "La partie du processeur qui lit chaque instruction et dit à toutes les autres parties quoi faire à chaque tic.",
  },
  ssd: {
    en: "Short for solid-state drive. It stores files on flash memory chips and keeps them while the power is off.",
    ja: "ソリッドステートドライブの略です。フラッシュメモリのチップにファイルを保存し、電源を切っても中身は消えません。",
    fr: "De l’anglais « solid-state drive ». Il stocke les fichiers sur des puces de mémoire flash et les garde quand le courant est coupé.",
  },
  address: {
    en: "The number of one box in memory. The CPU sends it to say which box it wants to read or write.",
    ja: "メモリの箱1つ1つにつけられた番号です。CPUはこの番号で、どの箱を読み書きするかを指定します。",
    fr: "Le numéro d’une case de la mémoire. Le processeur l’envoie pour dire quelle case il veut lire ou écrire.",
  },
  ifStatement: {
    en: 'A part of a program that runs some steps only when a condition is true, such as "if the score is 0, end the game."',
    ja: "条件が成り立つときだけ、決まった処理を実行するプログラムの書き方です。たとえば「点数が0なら、ゲームを終える」のように書きます。",
    fr: "Une partie d’un programme qui exécute certaines étapes seulement quand une condition est vraie, par exemple « si le score vaut 0, finir la partie ».",
  },
  motherboard: {
    en: "The main circuit board of a computer. The CPU, the RAM sticks, and the drives all connect to it, and copper wires in the board link them.",
    ja: "コンピュータの中心になる大きな基板です。CPUやRAMスティック、ドライブはすべてここにつながり、基板の中の銅の配線がそれらを結んでいます。",
    fr: "La carte électronique principale d’un ordinateur. Le processeur, les barrettes de RAM et les disques s’y branchent tous, et des fils de cuivre dans la carte les relient.",
  },
  dram: {
    en: "Short for dynamic RAM, the kind of RAM a computer uses for its main memory. It stores each bit as a tiny electric charge, as the next two lessons show.",
    ja: "ダイナミックRAMの略で、コンピュータがメインメモリに使う種類のRAMです。次の2つのレッスンで見るように、1ビットを小さな電荷として記憶します。",
    fr: "Abréviation de « dynamic RAM », la RAM dynamique : le type de RAM qu’un ordinateur utilise pour sa mémoire principale. Elle stocke chaque bit sous forme d’une minuscule charge électrique, comme le montrent les deux leçons suivantes.",
  },
  memoryController: {
    en: "The circuit that sends commands to the RAM chips and carries data between RAM and the CPU.",
    ja: "RAMのチップにコマンドを送り、RAMとCPUの間でデータを運ぶ回路です。",
    fr: "Le circuit qui envoie des commandes aux puces de RAM et transporte les données entre la RAM et le processeur.",
  },
  ddr: {
    en: "A standard for RAM that every maker follows, so a stick from any maker works in a matching slot. DDR4 is its fourth version, and DDR5 is its fifth.",
    ja: "どのメーカーも従っているRAMの規格で、そのおかげでどのメーカーのスティックも、対応するスロットで使えます。DDR4は4代目、DDR5は5代目です。",
    fr: "Une norme de RAM que tous les fabricants suivent : une barrette de n’importe quelle marque fonctionne dans un emplacement compatible. La DDR4 en est la quatrième version, et la DDR5 la cinquième.",
  },
  encryptionKey: {
    en: "A secret number that turns the data on a disk into unreadable bytes and back again. While the computer is on, the key is kept in RAM.",
    ja: "ディスクのデータを読めないバイトに変えたり、元に戻したりするための秘密の数です。コンピュータが動いている間、鍵はRAMに置かれています。",
    fr: "Un nombre secret qui transforme les données d’un disque en octets illisibles, et inversement. Tant que l’ordinateur est allumé, la clé est gardée en RAM.",
  },
  bank: {
    en: "One of the separate grids of cells inside a DRAM chip. Each bank opens and reads its own rows, as the next lesson shows.",
    ja: "DRAMのチップの中にある、いくつかの独立したセルの格子の1つです。次のレッスンで見るように、バンクはそれぞれ自分の行を開いて読み出します。",
    fr: "L’une des grilles de cellules séparées à l’intérieur d’une puce DRAM. Chaque banc ouvre et lit ses propres rangées, comme le montre la leçon suivante.",
  },
  array: {
    en: "A list of values of the same kind, such as 1,000 numbers, stored one after another at neighboring addresses.",
    ja: "1,000個の数のように、同じ種類の値を、となり合ったアドレスに順番に並べたものです。",
    fr: "Une liste de valeurs du même type, par exemple 1 000 nombres, rangées l’une après l’autre à des adresses voisines.",
  },
  cacheLine: {
    en: "The block of bytes that the CPU's caches copy from RAM in one piece. Even when the CPU needs one byte, the cache copies the whole line that holds it.",
    ja: "CPUのキャッシュが、RAMからひとまとめに写すバイトのかたまりです。CPUが1バイトしか必要としないときも、キャッシュはそのバイトを含むライン全体を写します。",
    fr: "Le bloc d’octets que les caches du processeur copient d’un seul coup depuis la RAM. Même quand le processeur n’a besoin que d’un octet, le cache copie toute la ligne qui le contient.",
  },
  cLanguage: {
    en: "A programming language from the early 1970s. Programmers still use it to write operating systems and other programs that control the hardware directly.",
    ja: "1970年代の初めに作られたプログラミング言語です。OSのように、ハードウェアを直接あつかうプログラムを書くのに、今も使われています。",
    fr: "Un langage de programmation du début des années 1970. Les programmeurs l’utilisent encore pour écrire des systèmes d’exploitation et d’autres programmes qui commandent directement le matériel.",
  },
  int: {
    en: "The C type for whole numbers, such as 5 or -12. A type is the kind of value something holds, such as a number or a letter.",
    ja: "5や-12のような整数を表す、C言語の型です。型とは、数や文字のような、値の種類のことです。",
    fr: "Le type C des nombres entiers, comme 5 ou -12. Un type est la sorte de valeur que contient quelque chose, par exemple un nombre ou une lettre.",
  },
  x86: {
    en: "The family of CPUs in most desktop and laptop PCs, made by Intel and AMD. They all run the same set of instructions.",
    ja: "デスクトップPCやノートPCの多くに入っている、IntelやAMDのCPUの系統です。どれも同じ種類の命令を実行します。",
    fr: "La famille de processeurs de la plupart des PC de bureau et portables, fabriqués par Intel et AMD. Ils exécutent tous le même jeu d’instructions.",
  },
  arm: {
    en: "A family of CPU designs used in almost every phone and in Apple's recent Macs. ARM CPUs run a different set of instructions from x86 CPUs.",
    ja: "ほとんどのスマートフォンや、最近のAppleのMacに使われているCPUの系統です。x86とは別の種類の命令を実行します。",
    fr: "Une famille de conceptions de processeurs utilisée dans presque tous les téléphones et dans les Mac récents d’Apple. Les processeurs ARM exécutent un autre jeu d’instructions que les processeurs x86.",
  },
  packetHeader: {
    en: "A packet is one small piece of a message sent across a network. Its header is the first few bytes, which hold numbers such as where the packet is going.",
    ja: "パケットとは、ネットワークで送るメッセージを小さく分けた1つ分です。ヘッダはその先頭の数バイトで、パケットの行き先などを表す数が入っています。",
    fr: "Un paquet est un petit morceau d’un message envoyé sur un réseau. Son en-tête correspond aux premiers octets, qui contiennent des nombres comme la destination du paquet.",
  },
  char: {
    en: "The C type for one character, such as the letter A.",
    ja: "Aのような1つの文字を表す、C言語の型です。",
    fr: "Le type C d’un seul caractère, comme la lettre A.",
  },
  double: {
    en: "The C type for numbers with a fractional part, such as 3.14.",
    ja: "3.14のような、小数点以下のある数を表すC言語の型です。",
    fr: "Le type C des nombres à virgule, comme 3,14 (écrit 3.14 en C).",
  },
  tree: {
    en: "A table built in levels, where each entry points to a smaller table on the next level down. Addresses that a program never uses need no tables, which saves memory.",
    ja: "段に分かれた表で、各段の項目が1つ下の段の小さな表を指します。プログラムが使わないアドレスの分は表がいらないので、メモリを節約できます。",
    fr: "Une table organisée en niveaux, où chaque entrée pointe vers une table plus petite au niveau inférieur. Les adresses qu’un programme n’utilise jamais n’ont besoin d’aucune table, ce qui économise de la mémoire.",
  },
  machineCode: {
    en: "A program's instructions stored as binary numbers that the CPU runs directly. The program in the CPU part's fetch, decode, execute lesson was machine code.",
    ja: "CPUがそのまま実行できる、2進数で表した命令です。「CPUのしくみ」の「フェッチ、デコード、実行」のレッスンで動かしたプログラムも機械語です。",
    fr: "Les instructions d’un programme stockées sous forme de nombres binaires que le processeur exécute directement. Le programme de la leçon « Charger, décoder, exécuter » du cours « Au cœur du processeur » était du code machine.",
  },
  function: {
    en: "A named piece of a program that does one job. Other code calls it to run it, and when it finishes, it returns to the code that called it.",
    ja: "プログラムの中で、1つの仕事をする名前のついた部分です。ほかのコードから呼び出して動かし、終わると呼び出したところへ戻ります。",
    fr: "Une partie nommée d’un programme qui fait une seule tâche. Un autre code l’appelle pour l’exécuter, et quand elle a fini, elle revient au code qui l’a appelée.",
  },
  stringLiteral: {
    en: 'Text written directly in the code between double quotes, such as "Ada".',
    ja: 'コードの中に、"Ada" のようにダブルクォートで囲んで直接書いた文字列です。',
    fr: "Du texte écrit directement dans le code entre guillemets droits, comme \"Ada\".",
  },
  globalVariable: {
    en: "A variable is a named place in memory that holds a value, such as count. A global variable is written outside every function, so the whole program can use it.",
    ja: "変数とは、count のように名前をつけて値を入れておく、メモリの中の場所です。グローバル変数は関数の外に書くので、プログラムのどこからでも使えます。",
    fr: "Une variable est un emplacement nommé de la mémoire qui contient une valeur, comme count. Une variable globale est écrite en dehors de toute fonction : tout le programme peut donc l’utiliser.",
  },
  malloc: {
    en: "A C function that reserves a block of memory of the size you ask for and returns its address. The heap lesson shows how it works.",
    ja: "頼んだ大きさのメモリのブロックを確保して、そのアドレスを返すC言語の関数です。しくみはヒープのレッスンで見ます。",
    fr: "Une fonction C qui réserve un bloc de mémoire de la taille demandée et renvoie son adresse. La leçon sur le tas montre comment elle fonctionne.",
  },
  localVariable: {
    en: "A variable that belongs to one call of a function. It is made when the call starts and is gone when the function returns.",
    ja: "関数の1回の呼び出しの中だけで使う変数です。呼び出しが始まるときに作られ、関数が戻るとなくなります。",
    fr: "Une variable qui appartient à un seul appel d’une fonction. Elle est créée quand l’appel commence et disparaît quand la fonction se termine.",
  },
  process: {
    en: "A running program. Each program that took turns on a core in the CPU part's multitasking lesson was a process.",
    ja: "実行中のプログラムのことです。「CPUのしくみ」の「マルチタスクとマルチコア」のレッスンで、1つのコアを順番に使っていたプログラムの1つ1つがプロセスです。",
    fr: "Un programme en cours d’exécution. Chaque programme qui utilisait un cœur à tour de rôle dans la leçon « Multitâche et multicœur » du cours « Au cœur du processeur » était un processus.",
  },
  parameter: {
    en: "A value passed to a function when it is called. When main calls sum(3, 4), the parameters a and b start as 3 and 4.",
    ja: "関数を呼ぶときに渡す値です。main が sum(3, 4) を呼ぶと、引数の a と b は3と4から始まります。",
    fr: "Une valeur transmise à une fonction quand on l’appelle. Quand main appelle sum(3, 4), les paramètres a et b valent d’abord 3 et 4.",
  },
  compiler: {
    en: "The program that turns C code into machine code, the binary instructions a CPU runs.",
    ja: "C言語で書いたプログラムを、CPUが実行できる機械語に変えるプログラムです。",
    fr: "Le programme qui transforme du code C en code machine, les instructions binaires qu’un processeur exécute.",
  },
  allocator: {
    en: "The code behind malloc and free. It keeps track of which bytes of the heap are in use and which are free.",
    ja: "malloc と free の中で動いているプログラムです。ヒープのどのバイトが使用中で、どこが空いているかを管理します。",
    fr: "Le code derrière malloc et free. Il suit quels octets du tas sont utilisés et lesquels sont libres.",
  },
  spindle: {
    en: "The shaft at the center of the drive. The platters are fixed to it, and a motor turns it.",
    ja: "ドライブの中心にある軸です。プラッタはこの軸に固定されていて、モーターが軸を回します。",
    fr: "L’axe au centre du disque. Les plateaux y sont fixés, et un moteur le fait tourner.",
  },
  track: {
    en: "One of the circles that the bits on a platter run in. The next lesson shows how the head moves from track to track.",
    ja: "プラッタの上でビットが並んでいる円の1つです。ヘッドがトラックからトラックへ動くしくみは、次のレッスンで見ます。",
    fr: "L’un des cercles le long desquels sont rangés les bits d’un plateau. La leçon suivante montre comment la tête passe d’une piste à l’autre.",
  },
  voiceCoil: {
    en: "The motor that swings the arm. It is a coil of wire between strong magnets, and the direction of the current through the coil sets which way the arm moves.",
    ja: "アームを動かすモーターです。強い磁石の間に導線のコイルがあり、コイルに流す電流の向きで、アームが動く向きが決まります。",
    fr: "Le moteur qui fait pivoter le bras. C’est une bobine de fil placée entre des aimants puissants, et le sens du courant dans la bobine fixe le sens du mouvement du bras.",
  },
  rpm: {
    en: "Short for revolutions per minute, the number of full turns in one minute. A platter at 7200 RPM turns 120 times every second.",
    ja: "1分間に何回転するかを表す単位で、毎分回転数ともいいます。7200 RPMのプラッタは、1秒に120回まわります。",
    fr: "De l’anglais « revolutions per minute », le nombre de tours complets en une minute. Un plateau à 7 200 RPM fait 120 tours par seconde.",
  },
  tunnel: {
    en: "To pass straight through a thin insulator that would normally stop them. Quantum physics allows this, and a high voltage makes it happen far more often.",
    ja: "ふつうなら電子を通さない薄い絶縁体を、電子がすり抜けることです。量子力学で起こる現象で、高い電圧をかけると、ずっと起こりやすくなります。",
    fr: "Traverser directement un isolant mince qui devrait normalement les arrêter. La physique quantique le permet, et une tension élevée rend ce passage bien plus fréquent.",
  },
  jedec: {
    en: "An industry group that writes standards for memory chips and drives, including DDR4 and DDR5. Chip makers follow them so that their parts work together.",
    ja: "メモリのチップやドライブの規格を決める業界団体です。DDR4やDDR5の規格もここが決めていて、メーカーはそれに従って部品を作ります。",
    fr: "Un organisme industriel qui rédige les normes des puces mémoire et des disques, dont la DDR4 et la DDR5. Les fabricants de puces les suivent pour que leurs composants fonctionnent ensemble.",
  },
  clientSsd: {
    en: "An SSD made for a desktop PC or a laptop, not for the large computers in a data center.",
    ja: "データセンターの大きなコンピュータ向けではなく、デスクトップPCやノートPC向けに作られたSSDです。",
    fr: "Un SSD conçu pour un PC de bureau ou un portable, et non pour les gros ordinateurs d’un centre de données.",
  },
  flashPage: {
    en: "The bits that a flash chip reads or writes at one time, about 16 KB in today's chips. It is not the page of virtual memory from the RAM part.",
    ja: "フラッシュのチップが一度に読み書きするビットのまとまりで、いまのチップでは約16 KBです。「RAMのしくみ」で出てきた仮想メモリのページとは別のものです。",
    fr: "Les bits qu’une puce flash lit ou écrit en une seule fois, environ 16 KB dans les puces actuelles. Ce n’est pas la page de mémoire virtuelle du cours « Au cœur de la RAM ».",
  },
  microsecond: {
    en: "µs is short for microsecond, a millionth of a second. One µs is 1,000 ns.",
    ja: "µsはマイクロ秒の略で、100万分の1秒です。1 µsは1,000 nsです。",
    fr: "µs est l’abréviation de microseconde, un millionième de seconde. Une µs vaut 1 000 ns.",
  },
  cylinder: {
    en: "The tracks at the same distance from the center on every platter surface. The heads move together, so they are always over the same cylinder.",
    ja: "すべてのプラッタの面で、中心から同じ距離にあるトラックを集めたものです。ヘッドはそろって動くので、いつも同じシリンダの上にあります。",
    fr: "Les pistes situées à la même distance du centre sur chaque face de plateau. Les têtes bougent ensemble : elles sont donc toujours au-dessus du même cylindre.",
  },
  partitionTable: {
    en: "A small table at the start of a drive that splits the drive into parts called partitions. It records the block where each part starts and ends.",
    ja: "ドライブの先頭にある小さな表で、ドライブをパーティションと呼ばれる区画に分けます。それぞれの区画が、どのブロックから始まりどこで終わるかを記録しています。",
    fr: "Une petite table au début d’un disque qui le découpe en parties appelées partitions. Elle note le bloc où chaque partie commence et celui où elle finit.",
  },
  unix: {
    en: "An operating system first built at Bell Labs in 1969. Linux and macOS follow its design.",
    ja: "1969年にベル研究所で作られはじめたOSです。LinuxやmacOSは、その設計を受け継いでいます。",
    fr: "Un système d’exploitation créé aux Bell Labs à partir de 1969. Linux et macOS suivent sa conception.",
  },
  nanosecond: {
    en: "A billionth of a second, written ns. Light travels about 30 cm in one nanosecond.",
    ja: "10億分の1秒で、nsと書きます。光は1ナノ秒に約30 cm進みます。",
    fr: "Un milliardième de seconde, noté ns. La lumière parcourt environ 30 cm en une nanoseconde.",
  },
  linux: {
    en: "A free operating system. It runs most web servers, and Android phones are built on it.",
    ja: "無料で使えるOSです。ほとんどのWebサーバーで動いていて、AndroidのスマートフォンもLinuxをもとに作られています。",
    fr: "Un système d’exploitation libre. Il fait tourner la plupart des serveurs web, et les téléphones Android sont construits dessus.",
  },
  top: {
    en: "A program that lists the running programs and how much CPU and memory each one uses, updated every few seconds. macOS has the same kind of list in Activity Monitor.",
    ja: "動いているプログラムと、それぞれが使っているCPUとメモリの量を一覧にし、数秒ごとに更新するプログラムです。macOSでは、アクティビティモニタが同じような一覧を表示します。",
    fr: "Un programme qui liste les programmes en cours et la quantité de processeur et de mémoire que chacun utilise, mise à jour toutes les quelques secondes. Sur macOS, le Moniteur d’activité affiche le même genre de liste.",
  },
} as const satisfies Record<string, Bi>;
