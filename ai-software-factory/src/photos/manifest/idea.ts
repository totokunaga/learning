import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "ford-1913",
    file: "File:Ford assembly line - 1913.jpg",
    alt: { en: "Workers in caps stand along a bench, each fitting parts to a round flywheel", ja: "帽子をかぶった作業員が台に沿って並び、丸いはずみ車に部品を取りつけています" },
    caption: { en: "Ford workers in 1913. Each person does one small step and passes the part along. A software factory borrows this idea of fixed stations.", ja: "1913年のフォードの作業員たち。1人が小さな作業を1つだけ行い、部品を次の人へ送ります。ソフトウェアファクトリーは、この決まった工程という考え方を借りています。" },
  },
  {
    id: "fanuc-welding",
    file: "File:FANUC 6-axis welding robots.jpg",
    alt: { en: "A yellow robot arm reaches over a long steel beam while people stand in the background", ja: "長い鋼材の上に腕を伸ばす黄色いロボットアーム。奥に人が立っています" },
    caption: { en: "A Fanuc welding robot in 2009. The name \"dark factory\" comes from a Fanuc plant where robots work with the lights off. The plant in this photo has people in it.", ja: "2009年に撮影された、ファナックの溶接ロボット。「ダークファクトリー」という名前は、ロボットが明かりなしで働くファナックの工場から来ています。この写真の工場には人がいます。" },
  },
  {
    id: "army-software-factory",
    file: "File:The Army Software Factory (7942582).jpg",
    alt: { en: "Three soldiers in uniform stand and talk in front of a whiteboard", ja: "制服を着た3人の兵士が、ホワイトボードの前で立って話しています" },
    caption: { en: "Members of the US Army Software Factory explain their program. People write the software there. The name \"software factory\" is older than coding agents.", ja: "アメリカ陸軍の「ソフトウェアファクトリー」の隊員が、活動を説明しています。ここでソフトウェアを書くのは人です。「ソフトウェアファクトリー」という名前は、コーディングエージェントより前からありました。" },
  },
  {
    id: "highland-park-line",
    file: "File:Assembly line at the Ford Motor Company's Highland Park plant LCCN2011661021.jpg",
    alt: { en: "A row of car frames with wheels stands on a raised track inside a factory", ja: "工場の中で、車輪のついた車の骨組みが、高くした軌道の上に並んでいます" },
    caption: { en: "The assembly line at Ford's Highland Park plant. Every car passes the same stations in the same order.", ja: "フォードのハイランドパーク工場の組み立てライン。どの車も、同じ工程を同じ順番で通ります。" },
  },
] as const satisfies readonly PhotoSpec[];
