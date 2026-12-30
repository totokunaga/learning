import type { PhotoSpec } from "../types";

export const photos = [
  {
    id: "ford-1913",
    file: "File:Ford assembly line - 1913.jpg",
    alt: { en: "Workers in caps stand along a bench, each fitting parts to a round flywheel", ja: "帽子をかぶった作業員が台に沿って並び、丸いはずみ車に部品を取りつけています" },
    caption: { en: "Ford workers in 1913. Each person does one small step and passes the part along. A software factory borrows this idea of fixed stations.", ja: "1913年のフォードの作業員たち。1人が小さな作業を1つだけ行い、部品を次の人へ送っていきます。ソフトウェアファクトリーは、このように工程を決めておく考え方を借りています。" },
  },
  {
    id: "fanuc-welding",
    file: "File:FANUC 6-axis welding robots.jpg",
    alt: { en: "Two yellow robot arms with welding tips reach over long steel beams while people stand in the background", ja: "溶接の先端をつけた黄色いロボットアーム2本が、長い鋼材の上に伸びていて、奥には人が立っています" },
    caption: { en: "Fanuc welding robots in 2009. Shapiro took the name \"dark factory\" from a Fanuc plant that is staffed by robots. The plant in this photo has its lights on, and people work in it.", ja: "2009年に撮影された、ファナックの溶接ロボット。シャピロは「ダークファクトリー」という名前を、ロボットが働くファナックの工場から取りました。ただし、この写真の工場には明かりがついていて、人も働いています。" },
  },
  {
    id: "army-software-factory",
    file: "File:The Army Software Factory (7942582).jpg",
    alt: { en: "Three people in US Army uniform stand in front of a whiteboard, and one of them is talking to a seated group", ja: "アメリカ陸軍の制服を着た3人がホワイトボードの前に立ち、1人が座っている人たちに話しています" },
    caption: { en: "Two members of the US Army Software Factory (middle and right) present their program to soldiers in Australia in 2023, with an officer of another unit. In this factory, soldiers develop the software.", ja: "2023年、アメリカ陸軍の「ソフトウェアファクトリー」の隊員2人（中央と右）が、別の部隊の士官とともに、オーストラリアで兵士たちに活動を紹介しています。このファクトリーでは、兵士がソフトウェアを開発しています。" },
  },
  {
    id: "highland-park-line",
    file: "File:Assembly line at the Ford Motor Company's Highland Park plant LCCN2011661021.jpg",
    alt: { en: "A row of car frames with wheels stands on a raised track inside a factory", ja: "工場の中で、車輪のついた車の骨組みが、高くした軌道の上に並んでいます" },
    caption: { en: "The assembly line at Ford's Highland Park plant. Every car passes the same stations in the same order.", ja: "フォードのハイランドパーク工場の組み立てライン。どの車も、同じ工程を同じ順番で通ります。" },
  },
] as const satisfies readonly PhotoSpec[];
