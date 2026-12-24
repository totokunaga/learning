import type { PhotoSpec } from "../../../photos/types";

export const photos = [
  {
    id: "future-card-terminal",
    file: "File:Credit card terminal in Laos.jpg",
    alt: { en: "A card payment terminal with a bank card inserted", ja: "銀行のカードが差しこまれた、カード決済の端末" },
    caption: {
      en: "A card payment terminal in Laos, with a card inserted. Its screen reads PROCESSING while it waits for a reply. A reply can be lost on the way here too, so payment systems need a way to spot retries.",
      ja: "ラオスで撮影された、カードが差しこまれたカード決済の端末。応答を待つあいだ、画面には「PROCESSING（処理中）」と表示されています。ここでも途中で応答が消えることがあるので、決済システムにはやり直しを見分ける方法が必要です。",
    },
  },
  {
    id: "future-kreps",
    file: "File:Jay Kreps.jpg",
    alt: { en: "A portrait photo of Jay Kreps", ja: "Jay Krepsの顔写真" },
    caption: {
      en: "Jay Kreps worked on Kafka at LinkedIn and wrote \"The Log\" in December 2013.",
      ja: "Jay Krepsは、LinkedInでKafkaの開発に取り組み、2013年12月に「The Log」を書きました。",
    },
  },
  {
    id: "future-hdd",
    file: "File:Seagate BarraCuda Compute 2TB 3.5-inch SATA HDD - top view.jpg",
    alt: { en: "The top of a 3.5-inch hard disk drive with its label", ja: "ラベルの貼られた3.5インチのハードディスクドライブの上面" },
    caption: {
      en: "A 2 TB hard disk drive. HDFS stores blocks on disks like this one and rereads them in the background, because a disk can corrupt data without reporting an error.",
      ja: "2 TBのハードディスクドライブ。HDFSはこのようなディスクにブロックを保存し、裏で読み返します。ディスクは、エラーを報告せずにデータをこわしてしまうことがあるからです。",
    },
  },
  {
    id: "future-echo",
    file: "File:Amazon Echo (49383182891).jpg",
    alt: { en: "A cylindrical Amazon Echo smart speaker", ja: "円筒形のスマートスピーカーAmazon Echo" },
    caption: {
      en: "An Amazon Echo smart speaker. Kleppmann lists voice assistants with smartphones and smart TVs as the internet-connected microphones that now sit in most homes.",
      ja: "スマートスピーカーのAmazon Echo。Kleppmannは、スマートフォンやスマートテレビと並べて音声アシスタントを挙げ、インターネットにつながったマイクがいまではほとんどの家にある、と指摘しています。",
    },
  },
] as const satisfies readonly PhotoSpec[];
