import type { PhotoSpec } from "../../../photos/types";

export const photos = [
  {
    id: "faults-switch-rack",
    file: "File:Network switches arranged in a server rack with visible LED lights indicating connection status and power levels.jpg",
    alt: { en: "Three network switches in a server rack, with cables plugged into their ports", ja: "サーバーラックに積まれた3台のネットワークスイッチと、そのポートにささったケーブル" },
    caption: {
      en: "Network switches in a rack. Every request between two servers passes through switches like these, and a busy switch queues packets before it forwards them.",
      ja: "ラックに積まれたネットワークスイッチ。サーバーどうしのリクエストは、どれもこうしたスイッチを通ります。混んでいるスイッチは、パケットを転送する前に列に並ばせます。",
    },
  },
  {
    id: "faults-quartz",
    file: "File:Arduino crystal-1.jpg",
    alt: { en: "A small silver quartz crystal can on a circuit board, next to a black chip", ja: "回路基板の上の、銀色の小さな水晶振動子。となりに黒いチップがある" },
    caption: {
      en: "A 16 MHz quartz crystal on an Arduino, a small board for hobby electronics, next to the chip it keeps time for. Inside the metal can, a thin slice of quartz vibrates 16 million times a second. Its rate shifts slightly with temperature, so a clock that counts its vibrations drifts.",
      ja: "電子工作用の小さな基板Arduinoにのった16 MHzの水晶振動子と、それが時間を刻むチップ。金属のケースの中で、うすい水晶の板が1秒に1,600万回振動します。振動の速さは温度でわずかに変わるので、その回数を数える時計はずれていきます。",
    },
  },
  {
    id: "faults-leap-second",
    file: "File:Leapsecond2016.png",
    alt: { en: "The official US time website showing the time 23:59:60", ja: "米国の公式時刻サイトが23:59:60を表示している画面" },
    caption: {
      en: "The clock at time.gov during the leap second at the end of 31 December 2016. That minute had 61 seconds, so the clock showed 23:59:60.",
      ja: "2016年12月31日の最後に入ったうるう秒の瞬間を表示する、time.govの時計。この1分は61秒あったので、時計は23:59:60を表示しました。",
    },
  },
  {
    id: "faults-atomic-clock",
    file: "File:Atomic Clock (14800007809).jpg",
    alt: { en: "The inside of a Hewlett-Packard atomic clock, with two long metal tubes and wiring between them", ja: "ヒューレット・パッカード製の原子時計の内部。2本の長い金属の筒と、そのあいだの配線" },
    caption: {
      en: "The inside of an atomic clock made by Hewlett-Packard, once a master clock of Japan Standard Time. The label on the long tube at the left reads cesium beam tube. Spanner's time servers use atomic clocks or GPS receivers.",
      ja: "ヒューレット・パッカード製の原子時計の内部。かつて日本標準時の基準となる時計の1つでした。左の長い筒のラベルには「セシウムビーム管」と書かれています。Spannerの時刻サーバーは、原子時計かGPS受信機を使います。",
    },
  },
] as const satisfies readonly PhotoSpec[];
