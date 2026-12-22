import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "quartz-sand",
    file: "File:Osorezan Gokurakuhama Big quartz sand P9151325.JPG",
    alt: { en: "Clear and white grains of quartz sand next to a Japanese 100 yen coin", ja: "日本の100円玉の横に置かれた、透明や白の石英の砂粒" },
    caption: { en: "This is the real version of step 1, quartz sand next to a 100 yen coin. The clear grains are quartz, which is silicon dioxide.", ja: "ステップ1の本物、100円玉の横に置いた石英の砂です。透明な粒が石英で、二酸化ケイ素でできています。" },
  },
  {
    id: "purified-silicon",
    file: "File:SiliconCroda.jpg",
    alt: { en: "A shiny, gray, metallic-looking lump of purified silicon on a wooden table", ja: "木のテーブルの上にある、灰色で金属のように光る精製シリコンのかたまり" },
    caption: { en: "This is the real version of step 2, a lump of purified silicon. It looks like a gray metal, even though it started out as pale sand.", ja: "ステップ2の本物、精製したシリコンのかたまりです。もとは白っぽい砂だったのに、灰色の金属のように見えます。" },
  },
  {
    id: "silicon-ingot",
    file: "File:Monocrystalline silicon ingot.jpg",
    alt: { en: "A dark, shiny cylinder of single-crystal silicon with a cone and a thin stem on top, on display in a museum", ja: "博物館に展示された、黒っぽく光る単結晶シリコンの円柱。上に円すいと細い軸がついている" },
    caption: { en: "This is the real version of step 3, a single-crystal silicon ingot in a museum in Munich. The thin stem on top is where growth started from the seed crystal.", ja: "ステップ3の本物、ミュンヘンの博物館にある単結晶シリコンのインゴットです。上の細い軸は、種結晶から成長が始まった部分です。" },
  },
  {
    id: "blank-wafers",
    file: "File:Siliziumwafer.JPG",
    alt: { en: "Two round, blank silicon wafers of different sizes on a marbled surface, the larger one reflecting the room", ja: "大理石模様の台に置かれた、大きさの違う2枚の何も描かれていない丸いシリコンウェハ。大きいほうに部屋が映っている" },
    caption: { en: "This is the real version of step 4, two polished wafers with nothing printed on them yet. The larger one is so smooth that it reflects the room like a dark mirror.", ja: "ステップ4の本物、まだ何も焼き付けられていない、磨いた2枚のウェハです。大きいほうはとてもなめらかなので、黒い鏡のように部屋が映っています。" },
  },
  {
    id: "photomask",
    file: "File:Semiconductor photomask.jpg",
    alt: { en: "A square glass photomask on a stand, dark around the edges, with a grid of repeated circuit patterns in the middle", ja: "台に立てられた四角いガラスのフォトマスク。ふちは黒く、中央に同じ回路模様がマス目状にくり返し並んでいる" },
    caption: { en: "This is the real version of step 5, a photomask. Light passes only through its clear parts, which prints one layer of the circuit onto the wafer.", ja: "ステップ5の本物、フォトマスクです。光は透明な部分だけを通り抜けるので、回路の1層分がウェハに焼き付けられます。" },
  },
  {
    id: "silicon-wafer",
    file: "File:Silicon wafer.jpg",
    alt: { en: "A round silicon wafer covered in a grid of hundreds of identical square chips", ja: "同じ四角いチップが数百個、マス目状に並んだ丸いシリコンウェハ" },
    caption: { en: "This is the real version of step 6, a finished wafer covered in hundreds of identical chips. The saw cuts along the straight lines between them, and each square becomes one die.", ja: "ステップ6の本物、同じチップが数百個並んだ完成済みのウェハです。チップの間のまっすぐな線にそってノコギリで切り、四角の1つ1つがダイになります。" },
  },
  {
    id: "cpu-delidded",
    file: "File:Intel@14nm++@CoffeeLake@Coffee Lake-S@i7-8700K@SR3QR DSCx02@VIS.jpg",
    alt: { en: "A square blue-green processor package with a dark rectangular die in the middle and its metal lid removed", ja: "金属のふたを外した、青緑色の四角いプロセッサのパッケージ。中央に黒っぽい長方形のダイがある" },
    caption: { en: "This is the real version of step 7, an Intel Core i7 with its metal lid taken off. The dark rectangle is the die, mounted on the package that connects it to the circuit board.", ja: "ステップ7の本物、金属のふたを外したIntel Core i7です。黒っぽい長方形がダイで、回路基板とつなぐためのパッケージに載っています。" },
  },
  {
    id: "cleanroom",
    file: "File:Cleanroom - photolithography lab (9150555216).jpg",
    alt: { en: "A worker in a hooded clean room suit, glasses and gloves at a work bench in a room lit with yellow light", ja: "黄色い照明の部屋で、フードつきのクリーンルーム用の服、めがね、手袋を身につけて作業台に向かう人" },
    caption: { en: "This photolithography clean room at a London university lab is lit yellow, because yellow light does not affect the light-sensitive coating from step 5. The suit, hood and gloves keep hair and skin flakes off the wafers.", ja: "ロンドンの大学の研究室にある、フォトリソグラフィ用のクリーンルームです。黄色い光はステップ5の光に反応する膜に影響しないので、照明が黄色になっています。服やフード、手袋は、髪の毛や皮ふのかけらがウェハにつかないようにするためのものです。" },
  },
  {
    id: "silicon-crystal",
    file: "File:FZU AV CR Silicon Single Crystal A.jpg",
    alt: { en: "A hand holding a shiny, dark gray cone of single-crystal silicon", ja: "黒っぽい灰色に光る、単結晶シリコンの円すいを持つ手" },
    caption: { en: "This is a piece of single-crystal silicon. Inside it, every atom sits in the same repeating grid as the lattice in the drawing.", ja: "単結晶シリコンのかけらです。この中では、すべての原子が図の結晶格子と同じように、規則正しくくり返し並んでいます。" },
  },
  {
    id: "phosphorus",
    file: "File:Phosphorus (15 P).jpg",
    alt: { en: "Two dark red-brown lumps of phosphorus inside a glass tube", ja: "ガラス管に入った、暗い赤茶色のリンのかたまり2つ" },
    caption: { en: "This is a sample of the element phosphorus in a glass tube. A tiny trace of phosphorus mixed into silicon makes n-type silicon.", ja: "ガラス管に入った、元素のリンの見本です。ごくわずかなリンをシリコンに混ぜると、n型シリコンになります。" },
  },
  {
    id: "boron",
    file: "File:Boron R105.jpg",
    alt: { en: "Dark gray, glittering chunks of boron in a glass dish", ja: "ガラスの皿に入った、黒っぽい灰色にきらきら光るホウ素のかたまり" },
    caption: { en: "These are chunks of the element boron in a glass dish. A tiny trace of boron mixed into silicon makes p-type silicon.", ja: "ガラスの皿に入った、元素のホウ素のかたまりです。ごくわずかなホウ素をシリコンに混ぜると、p型シリコンになります。" },
  },
  {
    id: "hair-sem",
    file: "File:SEM image of a hair by Lola Sõukand.jpg",
    alt: { en: "Gray electron microscope image of the cut end of a single hair, with a 50 micrometer scale bar", ja: "髪の毛1本の切り口を写した灰色の電子顕微鏡写真。50マイクロメートルのスケールバーがついている" },
    caption: { en: "This is the cut end of a single hair under a scanning electron microscope. The white bar is 50 micrometers long, about as wide as the hair.", ja: "走査型電子顕微鏡で見た、髪の毛1本の切り口です。白い棒の長さは50マイクロメートルで、髪の毛の太さとほぼ同じです。" },
  },
  {
    id: "red-blood-cells",
    file: "File:SEM blood cells.jpg",
    alt: { en: "Black and white electron microscope image of smooth, dimpled, disc-shaped red blood cells and a few fuzzy round white blood cells", ja: "なめらかでくぼみのある円盤形の赤血球と、毛羽立った丸い白血球がいくつか写った白黒の電子顕微鏡写真" },
    caption: { en: "This is human blood under a scanning electron microscope. The smooth, dimpled discs are red blood cells, each about 7 micrometers across.", ja: "走査型電子顕微鏡で見た人の血液です。なめらかでくぼみのある円盤が赤血球で、1つの直径は約7マイクロメートルです。" },
  },
  {
    id: "e-coli",
    file: "File:EscherichiaColi NIAID.jpg",
    alt: { en: "Gray electron microscope image of many rod-shaped E. coli bacteria lying on top of each other", ja: "棒の形をした大腸菌がたくさん重なり合っている灰色の電子顕微鏡写真" },
    caption: { en: "These are E. coli bacteria under a scanning electron microscope. The scale bar at the bottom right is 2 micrometers long, about the length of one bacterium.", ja: "走査型電子顕微鏡で見た大腸菌です。右下のスケールバーの長さは2マイクロメートルで、大腸菌1匹の長さくらいです。" },
  },
  {
    id: "coronavirus",
    file: "File:Novel Coronavirus SARS-CoV-2 (49557550706).jpg",
    alt: { en: "Colorized electron microscope image of more than a dozen round and oval coronavirus particles on a pale blue background", ja: "薄い青の背景に、丸や楕円のコロナウイルスの粒子が十数個写った、色づけした電子顕微鏡写真" },
    caption: { en: "This colorized electron microscope image shows coronavirus particles. Each particle is about 100 nanometers across, roughly 20 times as wide as the smallest parts of a transistor.", ja: "コロナウイルスの粒子を写した、色づけした電子顕微鏡写真です。粒子1つの直径は約100ナノメートルで、トランジスタのいちばん小さな部分のおよそ20倍の幅です。" },
  },
  {
    id: "first-transistor",
    file: "File:The First Transistor ever made, built in 1947 - Bell Labs.jpg",
    alt: { en: "A small device of clear plastic, gold foil and wires on a lit display stand", ja: "照明つきの展示台に置かれた、透明なプラスチック、金箔、配線でできた小さな装置" },
    caption: { en: "This is the first transistor, built by hand at Bell Labs in 1947. It was made of germanium instead of silicon, but a small signal still controlled a bigger current.", ja: "1947年にベル研究所で手作りされた、世界で最初のトランジスタです。シリコンではなくゲルマニウムでできていましたが、小さな信号で大きな電流を操るしくみは同じです。" },
  },
  {
    id: "discrete-transistors",
    file: "File:Transistorer (cropped).jpg",
    alt: { en: "Four transistors of different sizes, from a large metal can with two mounting holes to a tiny black surface-mount part", ja: "大きさの違う4つのトランジスタ。取りつけ穴が2つある大きな金属の缶から、小さな黒い表面実装部品まで並んでいる" },
    caption: { en: "These are single transistors, each sealed in its own package. A CPU packs billions of much smaller transistors onto one die.", ja: "1つずつ専用のパッケージに入ったトランジスタです。CPUは、これよりずっと小さなトランジスタを何十億個も1つのダイに詰めこんでいます。" },
  },
  {
    id: "transistor-die",
    file: "File:2N2222.jpg",
    alt: { en: "Close-up of the gold-colored base of a transistor with its cap removed, showing a tiny purple square of silicon and two thin wires", ja: "キャップを外したトランジスタの金色の土台を間近で写した写真。小さな紫色のシリコンの四角と、2本の細い配線が見える" },
    caption: { en: "This 2N2222 transistor has its metal cap removed. The tiny square in the middle is the silicon die, and two thin wires connect it to the legs.", ja: "金属のキャップを外した2N2222トランジスタです。真ん中の小さな四角がシリコンのダイで、2本の細い配線がダイと足をつないでいます。" },
  },
  {
    id: "oscilloscope-square-wave",
    file: "File:TDS1002.JPG",
    alt: { en: "A Tektronix oscilloscope whose screen shows a square wave, a line that jumps between a low level and a high level", ja: "画面に方形波が映っているTektronixのオシロスコープ。方形波は、低いレベルと高いレベルの間を行き来する線" },
    caption: { en: "An oscilloscope draws a voltage as it changes over time, like the wave in the drawing above. This one shows a square wave, a voltage that jumps between a low level and a high level.", ja: "オシロスコープは、時間とともに変わる電圧を、上の図の波のように描き出す装置です。この画面に映っているのは方形波で、低いレベルと高いレベルの間を飛び移る電圧です。" },
  },
  {
    id: "crystal-oscillator",
    file: "File:Crystal oscillator internals.JPG",
    alt: { en: "An opened metal crystal oscillator on graph paper, showing a thin round quartz disc and a few tiny components on a small board", ja: "方眼紙の上に置かれた、ふたを開けた金属製の水晶発振器。薄くて丸い水晶の円盤と、小さな基板に載ったいくつかの小さな部品が見える" },
    caption: { en: "This is the inside of a crystal oscillator, the part that keeps a computer's clock steady. The thin round disc is quartz, the same mineral as the sand in lesson 1.", ja: "水晶発振器の中身です。コンピュータのクロックを一定のリズムに保つ部品です。薄くて丸い円盤は水晶で、レッスン1の砂と同じ鉱物（石英）です。" },
  },
] as const satisfies readonly PhotoSpec[];
