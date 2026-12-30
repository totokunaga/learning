import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "hamilton-listing",
    file: "File:Margaret Hamilton - restoration.jpg",
    alt: { en: "Margaret Hamilton stands beside a stack of printed code as tall as she is", ja: "自分の背丈ほど積み上げた、印刷されたコードの横に立つマーガレット・ハミルトン" },
    caption: { en: "Margaret Hamilton in 1969, beside printouts of the Apollo guidance software her team built. Nobody can hold this much in mind at once, and an agent cannot either.", ja: "1969年のマーガレット・ハミルトン。横にあるのは、彼女のチームが作ったアポロの誘導ソフトウェアの印刷物です。これだけの量を一度に頭に入れられる人はいません。エージェントも同じです。" },
  },
  {
    id: "a350-simulator",
    file: "File:A350-900 full flight simulator cockpit VHHH.jpg",
    alt: { en: "An airliner cockpit with two empty seats, lit screens, and a drawn runway outside the windows", ja: "空席が2つある旅客機の操縦室。画面が光り、窓の外には描かれた滑走路が見えます" },
    caption: { en: "A full flight simulator for the Airbus A350. Pilots practice failures here that would be too dangerous in the air. A copy of an outside service lets a factory test in the same way.", ja: "エアバスA350のフルフライトシミュレーター。空の上では危険すぎる故障も、ここなら練習できます。外部サービスのコピーがあれば、ファクトリーも同じように試せます。" },
  },
  {
    id: "nersc-technician",
    file: "File:Technician with laptop working on server rack at NERSC.jpg",
    alt: { en: "A person in a plaid shirt crouches at an open server rack with a laptop", ja: "チェックのシャツを着た人が、開いたサーバーラックの前でノートPCを使っています" },
    caption: { en: "A technician at the NERSC computing center in California. The agent's sandbox, the tests, and the finished app all run on machines like these.", ja: "カリフォルニア州の計算センターNERSCの技術者。エージェントのサンドボックスも、テストも、完成したアプリも、こうしたマシンの上で動きます。" },
  },
] as const satisfies readonly PhotoSpec[];
