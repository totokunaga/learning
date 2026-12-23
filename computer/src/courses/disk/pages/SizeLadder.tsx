import { useState } from "react";
import { motion } from "motion/react";
import { Scene3D } from "../../../components/Scene3D";
import type { View } from "../../../components/sceneModel";
import { T, useT, type Bi } from "../../../i18n";
import { buildLadder, type LadderLabel } from "./ladderScene";

const KB = 1024;
const MB = KB * 1024;
const GB = MB * 1024;

/** One step of Micron's B17A 512 Gbit TLC die, from one cell up to a package of eight dies. */
type Rung = { name: Bi; bytes: number; size: Bi; times?: string; note: Bi };

const RUNGS: readonly Rung[] = [
  {
    name: { en: "Cell", ja: "セル" },
    bytes: 3 / 8,
    size: { en: "3 bits", ja: "3ビット" },
    note: { en: "One TLC cell, with 8 levels of charge.", ja: "TLCのセル1つ。電荷のレベルは8段階です。" },
  },
  {
    name: { en: "Page", ja: "ページ" },
    bytes: 16 * KB,
    size: { en: "16 KB", ja: "16 KB" },
    note: {
      en: "The smallest piece the chip reads or writes. It also has 2,208 spare bytes for error-correcting codes.",
      ja: "チップが読み書きする最小の単位。誤り訂正符号のための予備のバイトも 2,208 バイトあります。",
    },
  },
  {
    name: { en: "Block", ja: "ブロック" },
    bytes: 2304 * 16 * KB,
    size: { en: "36 MiB", ja: "36 MiB" },
    times: "× 2,304",
    note: { en: "2,304 pages. The smallest piece the chip can erase.", ja: "2,304 ページ。チップが消去できる最小の単位です。" },
  },
  {
    name: { en: "Plane", ja: "プレーン" },
    bytes: 504 * 2304 * 16 * KB,
    size: { en: "about 18 GiB", ja: "約 18 GiB" },
    times: "× 504",
    note: { en: "504 blocks. Each plane can work at the same time as the others.", ja: "504 ブロック。プレーンどうしは同時に動けます。" },
  },
  {
    name: { en: "Die", ja: "ダイ" },
    bytes: 64 * GB,
    size: { en: "64 GiB", ja: "64 GiB" },
    times: "× 4",
    note: {
      en: "4 planes on one piece of silicon. It is sold as 512 Gbit, or 512 gigabits, which is 64 GiB at 8 bits per byte. Its raw blocks add up to about 71 GiB, so the label counts less than the raw space. Not every block stays usable, either. Some blocks are bad when the die leaves the factory, and more go bad with use. The die is rated to keep at least 1,912 of its 2,016 blocks good for its whole life. Newer dies hold 1 or 2 Tbit.",
      ja: "4つのプレーンが1枚のシリコンに乗っています。512 Gbit（ギガビット）として売られていて、1バイトは8ビットなので 64 GiB です。ブロックをそのまま足すと約 71 GiB あり、表示の容量はこれより少なく数えられています。また、すべてのブロックが使えるわけではありません。工場を出たときから使えないブロックがあり、使ううちにだめになるブロックも増えます。このダイは、2,016 個のブロックのうち少なくとも 1,912 個を、使える期間のあいだずっと使える状態に保つとされています。新しいダイは 1 Tbit や 2 Tbit です。",
    },
  },
  {
    name: { en: "Package", ja: "パッケージ" },
    bytes: 512 * GB,
    size: { en: "512 GiB", ja: "512 GiB" },
    times: "× 8",
    note: {
      en: "8 of these dies in one package, in a 4 Tbit part built from B17A. Other packages stack 16 dies.",
      ja: "B17Aで作った 4 Tbit の部品では、このダイ8枚が1つのパッケージに入っています。ダイを16枚積み重ねたパッケージもあります。",
    },
  },
];

const LOG_MIN = Math.log10(0.1);
const LOG_MAX = Math.log10(RUNGS.at(-1)!.bytes);
const widthOf = (bytes: number) => `${((Math.log10(bytes) - LOG_MIN) / (LOG_MAX - LOG_MIN)) * 100}%`;

/**
 * What each picture names: the newest rung, and the rung below it, marked inside it.
 * In TLC every cell holds 3 bits, one for each of the 3 pages that share its word line.
 */
const LABELS: Record<LadderLabel, Bi> = {
  pageSelf: { en: "Page: one bit from each cell on this word line", ja: "ページ：このワード線のセル1つにつき1ビット" },
  pageChild: { en: "Cell: 3 bits", ja: "セル：3ビット" },
  blockSelf: { en: "Block", ja: "ブロック" },
  blockChild: { en: "One word line: 3 pages in TLC", ja: "ワード線1本：TLCでは3ページ" },
  planeSelf: { en: "Plane", ja: "プレーン" },
  planeChild: { en: "Block", ja: "ブロック" },
  dieSelf: { en: "Die", ja: "ダイ" },
  dieChild: { en: "Plane", ja: "プレーン" },
  packageSelf: { en: "Package", ja: "パッケージ" },
  packageChild: { en: "Die", ja: "ダイ" },
};

const VIEW: View = { azimuth: 28, elevation: 30 };

export function SizeLadder() {
  const t = useT();
  const [shown, setShown] = useState(2);
  const more = shown < RUNGS.length;

  const newest = RUNGS[shown - 1]!;

  return (
    <>
      <Scene3D
        build={buildLadder}
        state={{ rung: shown - 1 }}
        view={VIEW}
        title={{ en: `3D drawing of one ${newest.name.en.toLowerCase()} of a flash chip`, ja: `フラッシュのチップの${newest.name.ja}1つの3D図` }}
        labels={Object.fromEntries(Object.entries(LABELS).map(([id, text]) => [id, t(text)]))}
      />
      <ol className="pg-ladder" data-testid="pg-ladder">
        {RUNGS.slice(0, shown).map((r, i) => (
          <motion.li key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <div className="pg-ladder-head">
              <b>{t(r.name)}</b>
              {r.times && <span className="pg-ladder-times">{r.times}</span>}
              <span className="pg-ladder-size">{t(r.size)}</span>
            </div>
            <div className="pg-ladder-track">
              <motion.div
                className="pg-ladder-bar"
                initial={{ width: 0 }}
                animate={{ width: widthOf(r.bytes) }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              />
            </div>
            <div className="pg-ladder-note">{t(r.note)}</div>
          </motion.li>
        ))}
      </ol>
      <div className="controls">
        <button type="button" className="btn primary" disabled={!more} onClick={() => setShown((n) => n + 1)}>
          <T en="Zoom out one step" ja="1段階ズームアウト" />
        </button>
        <button type="button" className="btn" disabled={shown <= 2} onClick={() => setShown(2)}>
          <T en="Back to the page" ja="ページにもどる" />
        </button>
        <span className="pg-note">
          <T en="Bar lengths use a log scale. Every 10 times more bytes adds the same length to a bar." ja="バーの長さは対数目盛です。バイト数が10倍になるごとに、バーは同じ長さだけのびます。" />
        </span>
      </div>
    </>
  );
}
