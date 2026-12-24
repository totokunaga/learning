import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { T, useT } from "../../../i18n";
import { FORMAT_NAME, ROLES, ROLE_NAME } from "./BytesLab";
import { BOOK_PERSON, FORMATS, breakdown, encode, type Person } from "./formats";

const NUMBERS = [7, 1337, 1_000_000, 10_000_000_000] as const;
/** Sample hobbies to fill the list. Content, not interface text, so it is not translated. */
const HOBBIES = ["daydreaming", "hacking", "chess", "music", "cooking", "hiking", "painting", "running", "reading", "gardening"] as const;
const NAME = "MartinKleppmannAlexandraPetrovaYukiTanaka";
const fmt = (n: number) => n.toLocaleString("en-US");

/** The student reshapes the record and every format re-encodes it. Bars are split by what the bytes are for. */
export function SizeLab() {
  const t = useT();
  const [nameLength, setNameLength] = useState(BOOK_PERSON.userName.length);
  const [number, setNumber] = useState<(typeof NUMBERS)[number]>(1337);
  const [hobbies, setHobbies] = useState(2);
  const person: Person = useMemo(
    () => ({ userName: NAME.slice(0, nameLength), favoriteNumber: number, interests: HOBBIES.slice(0, hobbies) }),
    [nameLength, number, hobbies],
  );
  const rows = useMemo(() => FORMATS.map((f) => ({ f, bytes: encode(f, person) })), [person]);
  const most = Math.max(...rows.map((r) => r.bytes.length));
  const json = rows[0]!.bytes.length;
  const best = rows.reduce((a, b) => (b.bytes.length < a.bytes.length ? b : a));

  return (
    <>
      <label className="enc-slider">
        <span>
          <T en="Length of userName" ja="userNameの長さ" /> <b className="mono">{t({ en: `${nameLength} characters`, ja: `${nameLength}文字` })}</b>
        </span>
        <input type="range" min={1} max={NAME.length} value={nameLength} onChange={(e) => setNameLength(Number(e.target.value))} />
      </label>
      <label className="enc-slider">
        <span>
          <T en="Items in interests" ja="interestsの項目数" /> <b className="mono">{hobbies}</b>
        </span>
        <input type="range" min={0} max={HOBBIES.length} value={hobbies} onChange={(e) => setHobbies(Number(e.target.value))} />
      </label>
      <div className="enc-pills" role="radiogroup" aria-label={t({ en: "Value of favoriteNumber", ja: "favoriteNumberの値" })}>
        <span className="enc-pills-label mono">{"favoriteNumber"}</span>
        {NUMBERS.map((n) => (
          <button key={n} type="button" role="radio" aria-checked={number === n} className={number === n ? "enc-pill on mono" : "enc-pill mono"} onClick={() => setNumber(n)}>
            {fmt(n)}
          </button>
        ))}
      </div>
      <div className="enc-bars">
        {rows.map(({ f, bytes }) => {
          const parts = breakdown(bytes);
          let x = 0;
          return (
            <div key={f} className="enc-bar-row">
              <span className="enc-bar-name">{FORMAT_NAME[f]}</span>
              <svg className="enc-bar-track" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
                <rect x={0} y={0} width={100} height={10} className="enc-bar-bg" />
                {ROLES.map((r) => {
                  const w = (parts[r] / most) * 100;
                  const at = x;
                  x += w;
                  return <motion.rect key={r} y={0} height={10} className={`enc-fill-${r}`} initial={false} animate={{ x: at, width: w }} transition={{ duration: 0.35 }} />;
                })}
              </svg>
              <b className="mono enc-bar-value">{bytes.length}</b>
            </div>
          );
        })}
      </div>
      <div className="enc-legend">
        {ROLES.map((r) => (
          <span key={r} className="enc-chip">
            <i className={`enc-swatch enc-${r}`} aria-hidden="true" />
            {t(ROLE_NAME[r])}
          </span>
        ))}
      </div>
      <p className="enc-caption" aria-live="polite">
        {t({
          en: `${FORMAT_NAME[best.f]} is smallest at ${best.bytes.length} bytes, ${Math.round((best.bytes.length / json) * 100)}% of JSON's ${json}. Stored a billion times, that is ${fmt(best.bytes.length)} GB instead of ${fmt(json)} GB.`,
          ja: `いちばん小さいのは${FORMAT_NAME[best.f]}の${best.bytes.length}バイトで、JSONの${json}バイトの${Math.round((best.bytes.length / json) * 100)}%です。10億件保存すると、${fmt(json)}GBではなく${fmt(best.bytes.length)}GBになります。`,
        })}
      </p>
      <p className="enc-note">
        <T
          en="Long text shrinks the gap, because every format stores the characters themselves. Field names, punctuation and numbers written as text are what JSON spends extra bytes on."
          ja="長い文字列が増えると差は縮まります。どの形式も文字そのものは保存するからです。JSONが余分に使うのは、フィールド名、記号、文字で書いた数の分です。"
        />
      </p>
    </>
  );
}
