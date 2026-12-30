import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "mark-1-perceptron",
    file: "File:Mark I Perceptron, Figure 2 of operator's manual.png",
    alt: { en: "A camera on a tripod in front of tall cabinets with switches, wires, and meters, with labels", ja: "三脚に載ったカメラと、スイッチや配線、メーターが並ぶ背の高い装置。各部に名前が書かれている" },
    caption: {
      en: "The Mark I Perceptron, from its operator's manual (1960). Frank Rosenblatt's team built this machine to run one layer of learning neurons. The camera saw 20 × 20 points, and electric motors turned knobs to change the weights.",
      ja: "Mark I Perceptronの操作マニュアル（1960年）に載っている写真です。Frank Rosenblattのチームが、学習するニューロンの層を1つ動かすために作りました。カメラは20 × 20の点で像をとらえ、重みは、電気モーターでつまみを回して変えていました。",
    },
  },
  {
    id: "rosenblatt-brain-perceptron",
    file: "File:Organization of a biological brain and a perceptron.png",
    alt: { en: "Two diagrams, one above the other. Dots on ovals and panels are joined by arrows, and an X is marked in red", ja: "上下に並んだ2つの図。点の散らばった楕円や板が矢印でつながれ、赤い点がXの形を示している" },
    caption: {
      en: "Rosenblatt's own drawing of a brain (top) and a perceptron (bottom), both looking at the letter X. The machine was inspired by the brain, but it does not copy how one works.",
      ja: "Rosenblatt自身による、脳（上）とパーセプトロン（下）の図です。どちらも文字のXを見ています。この機械は脳をヒントにしていますが、脳の働きをそのまま写したものではありません。",
    },
  },
  {
    id: "hinton-nobel",
    file: "File:Geoffrey Hinton at the 2024 Nobel Lectures.jpg",
    alt: { en: "A man with white hair in a dark suit, standing at a lectern of the Royal Swedish Academy of Sciences", ja: "スウェーデン王立科学アカデミーの演台に立つ、白髪でダークスーツの男性" },
    caption: {
      en: "Geoffrey Hinton at the 2024 Nobel Lectures. A 1986 paper by David Rumelhart, Hinton, and Ronald Williams made backpropagation famous. Others had described the method earlier, such as Seppo Linnainmaa in 1970.",
      ja: "2024年のノーベル賞受賞者講演でのGeoffrey Hintonです。1986年に、David Rumelhart、Hinton、Ronald Williamsの論文によって逆伝播が広く知られるようになりました。ただし、1970年のSeppo Linnainmaaのように、それより前にこの方法を記した人もいます。",
    },
  },
  {
    id: "difference-engine",
    file: "File:Cranking the Difference Engine (5119474042).jpg",
    alt: { en: "A man turns the crank of a large machine with columns of metal number wheels while visitors watch", ja: "見学者の前で、金属の数字の輪が何列も並ぶ大きな機械のクランクを回す男性" },
    caption: {
      en: "A working copy of Charles Babbage's Difference Engine No. 2, a machine designed in the 1840s. It works out tables of numbers from the differences between neighboring values. Numerical differentiation also relies on small differences.",
      ja: "Charles Babbageが1840年代に設計した階差機関2号機を、実際に動くように作ったものです。となり合う値の差を使って、数表を計算します。数値微分も、わずかな差を利用する方法です。",
    },
  },
  {
    id: "hochreiter",
    file: "File:Sepp Hochreiter 4.jpg",
    alt: { en: "A portrait of a man with gray hair in a dark sweater and a striped blue shirt, against a black background", ja: "黒い背景の前で、暗い色のセーターと青いストライプのシャツを着た、白髪まじりの男性の肖像" },
    caption: {
      en: "Sepp Hochreiter. His 1991 thesis explained why gradients vanish in recurrent networks. In 1997 he and Jürgen Schmidhuber published the LSTM as an answer.",
      ja: "Sepp Hochreiterです。1991年の学位論文で、再帰型ネットワークの勾配がなぜ消えるのかを説明しました。そして1997年に、その答えとしてJürgen SchmidhuberとともにLSTMを発表しました。",
    },
  },
  {
    id: "lecun-lecture",
    file: "File:Yann LeCun (41208595340).jpg",
    alt: { en: "A man with glasses and a dark shirt, speaking with raised hands behind a glass lectern", ja: "ガラスの演台の後ろで、両手を上げて話す、眼鏡をかけた男性" },
    caption: {
      en: "Yann LeCun speaking at École Polytechnique in 2018. His group at Bell Labs trained convolutional networks to read handwritten digits, first from postal codes and later from the amounts on bank checks.",
      ja: "2018年にÉcole Polytechniqueで講演するYann LeCunです。ベル研究所にいた彼のグループは、手書きの数字を読む畳み込みネットワークを学習させました。最初に読んだのは郵便番号で、のちに銀行の小切手の金額も読めるようになりました。",
    },
  },
  {
    id: "level-meter",
    file: "File:Ashdown ABM-300 Bass Amplifier - input level meter (2007-02-24 by Andrew Plumb).jpg",
    alt: { en: "A glowing round meter with a needle near its low end, and a red band at the high end of its scale", ja: "光る丸いメーター。針は低い側にあり、目盛りの高い側には赤い帯がある" },
    caption: {
      en: "The input level meter of a bass guitar amplifier. Sound engineers have the same problem as deep networks. A signal that is too weak drowns in noise, and one in the red band gets distorted.",
      ja: "ベースアンプの入力レベルメーターです。音響の技術者も、深いネットワークと同じ問題を抱えています。信号が弱すぎると雑音に埋もれ、赤い範囲まで強くなると音がひずんでしまいます。",
    },
  },
  {
    id: "first-computer-bug",
    file: "File:First Computer Bug, 1947.jpg",
    alt: { en: "A page of a handwritten logbook with a dead moth taped to it", ja: "手書きの記録帳のページに、ガの死骸がテープで貼り付けられている" },
    caption: {
      en: "The logbook of the Harvard Mark II computer, September 9, 1947. The operators found a moth in a relay, taped it in, and wrote \"First actual case of bug being found\". It was probably a joke, because engineers already called faults bugs.",
      ja: "ハーバード大学にあったコンピュータMark IIの、1947年9月9日の記録帳です。担当者たちはリレー（電気スイッチ）に挟まったガを見つけて貼り付け、「虫が実際に見つかった最初の例」と英語で書きました。当時から技術者は不具合をbug（虫）と呼んでいたので、おそらく冗談だったのでしょう。",
    },
  },
] as const satisfies readonly PhotoSpec[];
