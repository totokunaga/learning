import { useEffect, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { T, useLang, useT } from "../../../i18n";
import { GB, GIB, MARKETED_GB, SECTOR_OVERHEAD, SECTOR_SIZES, capacity, formatEfficiency, platterBytes, windowsLabel, type MarketedGb, type SectorSize } from "./capacity";

const fmt = (n: number, digits = 0, locale = "en-US") => n.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits });
const boxLabel = (gb: MarketedGb) => (gb >= 1000 ? `${gb / 1000} TB` : `${gb} GB`);

function Count({ value, digits = 0 }: { value: number; digits?: number }) {
  const lang = useLang();
  const reduce = useReducedMotion();
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => fmt(v, digits, lang));
  useEffect(() => {
    const c = animate(mv, value, { duration: reduce ? 0 : 0.6, ease: "easeOut" });
    return () => c.stop();
  }, [value, reduce, mv]);
  return <motion.span>{text}</motion.span>;
}

/** The same bytes measured with a decimal ruler (GB) and a binary ruler (GiB). */
function Rulers({ bytes, gb }: { bytes: number; gb: MarketedGb }) {
  const t = useT();
  const step = gb / 10;
  const px = (b: number) => (b / bytes) * 600;
  const ticks = (unit: number) => Array.from({ length: Math.floor(bytes / (step * unit)) + 1 }, (_, i) => i);
  const ruler = (unit: number, color: string, down: boolean) => (
    <svg viewBox="0 0 600 16" preserveAspectRatio="none" className="bk-ruler" aria-hidden>
      {ticks(unit).map((i) => (
        <motion.line key={`${gb}-${i}`} x1={px(i * step * unit)} x2={px(i * step * unit)} y1={down ? 0 : 16} y2={down ? (i % 5 ? 9 : 16) : i % 5 ? 7 : 0} stroke={color} strokeWidth={2} vectorEffect="non-scaling-stroke" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} />
      ))}
    </svg>
  );
  return (
    <div className="bk-rulers" role="img" aria-label={t({ en: `The same drive measured in GB and in GiB`, ja: `同じドライブをGBとGiBで測ったところ`, fr: `Le même disque mesuré en GB et en GiB` })}>
      <div className="bk-ruler-label" style={{ color: "var(--electron)" }}>
        {t({ en: `One tick = ${fmt(step)} GB = ${fmt(step)} × 1000³ bytes`, ja: `1目盛り = ${fmt(step)} GB = ${fmt(step)} × 1000³ バイト`, fr: `Une graduation = ${fmt(step, 0, "fr")} GB = ${fmt(step, 0, "fr")} × 1000³ octets` })}
      </div>
      {ruler(GB, "var(--electron)", false)}
      <div className="bk-bytes-bar">{t({ en: `${fmt(bytes)} bytes`, ja: `${fmt(bytes)} バイト`, fr: `${fmt(bytes, 0, "fr")} octets` })}</div>
      {ruler(GIB, "var(--accent-2)", true)}
      <div className="bk-ruler-label" style={{ color: "var(--accent-2)" }}>
        {t({ en: `One tick = ${fmt(step)} GiB = ${fmt(step)} × 1024³ bytes`, ja: `1目盛り = ${fmt(step)} GiB = ${fmt(step)} × 1024³ バイト`, fr: `Une graduation = ${fmt(step, 0, "fr")} GiB = ${fmt(step, 0, "fr")} × 1024³ octets` })}
      </div>
    </div>
  );
}

const pxPerByte = 600 / platterBytes(512, 4096);

/** 4096 bytes of data stored as eight 512-byte sectors or one 4096-byte sector, drawn to scale. */
function SectorStrip({ size }: { size: SectorSize }) {
  const t = useT();
  return (
    <div className="bk-sectors">
      {SECTOR_SIZES.map((sector) => {
        const on = sector === size;
        const { header, ecc } = SECTOR_OVERHEAD[sector];
        const each = (header + sector + ecc) * pxPerByte;
        const used = platterBytes(sector, 4096);
        const pct = (formatEfficiency(sector) * 100).toFixed(1);
        return (
          <div key={sector} className={on ? "bk-sector-row on" : "bk-sector-row"}>
            <div className="bk-sector-label">
              {t(
                sector === 512
                  ? { en: `Eight 512-byte sectors use ${fmt(used)} bytes of platter, and ${pct}% of those bytes are data.`, ja: `512バイトのセクタ8個は、プラッタを${fmt(used)}バイト使い、そのうちデータは${pct}%です。`, fr: `Huit secteurs de 512 octets occupent ${fmt(used, 0, "fr")} octets de plateau, et ${pct.replace(".", ",")} % de ces octets sont des données.` }
                  : { en: `One 4096-byte sector uses ${fmt(used)} bytes of platter, and ${pct}% of those bytes are data.`, ja: `4096バイトのセクタ1個は、プラッタを${fmt(used)}バイト使い、そのうちデータは${pct}%です。`, fr: `Un secteur de 4096 octets occupe ${fmt(used, 0, "fr")} octets de plateau, et ${pct.replace(".", ",")} % de ces octets sont des données.` },
              )}
            </div>
            <svg viewBox="0 0 600 22" preserveAspectRatio="none" aria-hidden>
              {Array.from({ length: 4096 / sector }, (_, i) => {
                const x = i * each;
                return (
                  <g key={i}>
                    <rect x={x} y={0} width={header * pxPerByte} height={22} fill="var(--muted)" />
                    <rect x={x + header * pxPerByte} y={0} width={sector * pxPerByte} height={22} fill={on ? "var(--accent)" : "#475569"} />
                    <rect x={x + (header + sector) * pxPerByte} y={0} width={ecc * pxPerByte} height={22} fill="var(--warn)" />
                  </g>
                );
              })}
            </svg>
          </div>
        );
      })}
      <div className="bk-legend">
        <span><i style={{ background: "var(--accent)" }} />{t({ en: "data", ja: "データ", fr: "données" })}</span>
        <span><i style={{ background: "var(--muted)" }} />{t({ en: "gap and sync mark, 15 bytes", ja: "すき間と同期の印、15バイト", fr: "intervalle et marque de synchronisation, 15 octets" })}</span>
        <span><i style={{ background: "var(--warn)" }} />{t({ en: "error-correcting code, 50 or 100 bytes", ja: "誤り訂正符号、50か100バイト", fr: "code correcteur d’erreurs, 50 ou 100 octets" })}</span>
      </div>
    </div>
  );
}

export function SectorMath() {
  const t = useT();
  const lang = useLang();
  const [size, setSize] = useState<SectorSize>(512);
  const [gb, setGb] = useState<MarketedGb>(1000);
  const c = capacity(gb, size);

  return (
    <>
      <div className="bk-pickers">
        <div className="bk-pills" role="radiogroup" aria-label={t({ en: "Sector size", ja: "セクタの大きさ", fr: "Taille de secteur" })}>
          <span className="bk-pills-label">
            <T en="Sector size" ja="セクタの大きさ" fr="Taille de secteur" />
          </span>
          {SECTOR_SIZES.map((s) => (
            <button key={s} type="button" role="radio" aria-checked={s === size} className={s === size ? "bk-pill on" : "bk-pill"} onClick={() => setSize(s)}>
              {t({ en: `${s} bytes`, ja: `${s} バイト`, fr: `${s} octets` })}
            </button>
          ))}
        </div>
        <div className="bk-pills" role="radiogroup" aria-label={t({ en: "Size on the box", ja: "箱に書いてある容量", fr: "Taille sur la boîte" })}>
          <span className="bk-pills-label">
            <T en="Size on the box" ja="箱に書いてある容量" fr="Taille sur la boîte" />
          </span>
          {MARKETED_GB.map((g) => (
            <button key={g} type="button" role="radio" aria-checked={g === gb} className={g === gb ? "bk-pill on" : "bk-pill"} onClick={() => setGb(g)}>
              {boxLabel(g)}
            </button>
          ))}
        </div>
      </div>

      <SectorStrip size={size} />

      <dl className="bk-math">
        <dt>
          <T en="Blocks the drive reports" ja="ドライブが報告するブロック数" fr="Blocs annoncés par le disque" />
        </dt>
        <dd className="mono">
          <Count value={c.blocks} />
        </dd>
        <dt>
          <T en="Times the block size" ja="ブロックの大きさをかける" fr="Fois la taille de bloc" />
        </dt>
        <dd className="mono">
          × {fmt(size, 0, lang)} = <Count value={c.bytes} /> <T en="bytes" ja="バイト" fr="octets" />
        </dd>
        <dt>
          <T en="Divided by 1000³, as on the box" ja="箱の表示と同じく1000³で割る" fr="Divisé par 1000³, comme sur la boîte" />
        </dt>
        <dd className="mono">
          <Count value={c.gigabytes} digits={1} /> GB
        </dd>
        <dt>
          <T en="Divided by 1024³, the binary way" ja="2進数のやり方で1024³で割る" fr="Divisé par 1024³, à la façon binaire" />
        </dt>
        <dd className="mono bk-gib">
          <Count value={c.gibibytes} digits={1} /> GiB
        </dd>
      </dl>
      <Rulers bytes={c.bytes} gb={gb} />
      <p className="bk-caption">
        {t({
          en: `A ${boxLabel(gb)} drive holds ${fmt(c.bytes)} bytes, which is ${fmt(c.gigabytes, 1)} GB. Windows divides by powers of 1024 instead of 1000, so it shows "${windowsLabel(c.bytes)}". No bytes are missing.`,
          ja: `${boxLabel(gb)}のドライブには${fmt(c.bytes)}バイトが入っていて、これは${fmt(c.gigabytes, 1)} GBです。Windowsは1000ではなく1024で割っていくので、「${windowsLabel(c.bytes)}」と表示します。なくなったバイトはありません。`,
          fr: `Un disque de ${boxLabel(gb)} contient ${fmt(c.bytes, 0, "fr")} octets, soit ${fmt(c.gigabytes, 1, "fr")} GB. Windows divise par des puissances de 1024 au lieu de 1000, donc il affiche « ${windowsLabel(c.bytes).replace(".", ",")} ». Il ne manque aucun octet.`,
        })}
      </p>
    </>
  );
}
