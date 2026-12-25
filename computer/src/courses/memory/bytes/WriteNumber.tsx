import { useState } from "react";
import { motion } from "motion/react";
import { Stage } from "../../../components/ui";
import { useT, type Bi } from "../../../i18n";
import { ByteCell, PLACE_COLOR } from "./ByteCell";
import { INT_BYTES, MAX_U32, byteAt, offsetOf, parseNumber, toBytes, toHex, type Endian } from "./logic";

const BASE = 100;
const DECLARATION = "unsigned int n =";
const PRESETS: readonly { label: string; value: number }[] = [
  { label: "2026", value: 2026 },
  { label: "255", value: 255 },
  { label: "256", value: 256 },
  { label: "0x12345678", value: 0x12345678 },
];

const ENDIAN: Readonly<Record<Endian, { name: Bi; first: Bi }>> = {
  little: {
    name: { en: "Little-endian", ja: "リトルエンディアン", fr: "Petit-boutiste" },
    first: { en: "the lowest byte", ja: "いちばん下の位のバイト", fr: "l’octet de poids faible" },
  },
  big: {
    name: { en: "Big-endian", ja: "ビッグエンディアン", fr: "Gros-boutiste" },
    first: { en: "the highest byte", ja: "いちばん上の位のバイト", fr: "l’octet de poids fort" },
  },
};
const ENDIANS: readonly Endian[] = ["little", "big"];

const PLACE_TAG: Readonly<Partial<Record<number, Bi>>> = {
  0: { en: "lowest", ja: "いちばん下", fr: "poids faible" },
  [INT_BYTES - 1]: { en: "highest", ja: "いちばん上", fr: "poids fort" },
};

export function WriteNumber() {
  const t = useT();
  const [value, setValue] = useState(2026);
  const [text, setText] = useState("2026");
  const [endian, setEndian] = useState<Endian>("little");
  const bad = parseNumber(text) === null;
  const bytes = toBytes(value, endian);
  const set = (n: number, label = String(n)) => {
    setValue(n);
    setText(label);
  };
  const significances = Array.from({ length: INT_BYTES }, (_, s) => s);
  const byOffset = [...significances].sort((a, b) => offsetOf(a, endian) - offsetOf(b, endian));

  return (
    <Stage
      title={{ en: "Write a number", ja: "数を書き込もう", fr: "Écrire un nombre" }}
      hint={{
        en: "Press 255, then +1. Watch the lowest byte roll from 0xFF to 0x00 while the next byte goes up, like the carry in 99 + 1. Then switch the byte order.",
        ja: "「255」を押してから +1 を押しましょう。いちばん下の位のバイトが0xFFから0x00に戻り、となりのバイトが1増えます。99 + 1 の繰り上がりと同じです。次にバイトの順番を切り替えましょう。",
        fr: "Appuyez sur 255, puis sur +1. Regardez l’octet de poids faible passer de 0xFF à 0x00 pendant que l’octet suivant augmente, comme la retenue dans 99 + 1. Puis changez l’ordre des octets.",
      }}
    >
      <div className="bytes-number">
        <label className="bytes-input">
          <code>{DECLARATION}</code>
          <input
            value={text}
            inputMode="text"
            spellCheck={false}
            aria-invalid={bad}
            aria-label={t({ en: "A whole number from 0 to 4294967295, in decimal or 0x hex", ja: "10進数か、0xで始まる16進数で書いた、0から4294967295までの整数", fr: "Un nombre entier de 0 à 4 294 967 295, en décimal ou en hexadécimal avec 0x" })}
            onChange={(e) => {
              setText(e.target.value);
              const n = parseNumber(e.target.value);
              if (n !== null) setValue(n);
            }}
          />
        </label>
        <button type="button" className="btn" onClick={() => set(value - 1)} disabled={value <= 0}>
          −1
        </button>
        <button type="button" className="btn" onClick={() => set(value + 1)} disabled={value >= MAX_U32}>
          +1
        </button>
        {PRESETS.map((p) => (
          <button key={p.label} type="button" className="btn" onClick={() => set(p.value, p.label)}>
            {p.label}
          </button>
        ))}
      </div>
      {bad && (
        <p className="bytes-error">
          {t({
            en: "Type a whole number from 0 to 4294967295, or hex such as 0x7EA.",
            ja: "0から4294967295までの整数か、0x7EAのような16進数を入力してください。",
            fr: "Tapez un nombre entier de 0 à 4 294 967 295, ou un hexadécimal comme 0x7EA.",
          })}
        </p>
      )}

      <div className="bytes-hexline mono" aria-label={toHex(value, 8)}>
        <span className="bytes-dec">{value}</span>
        <span className="bytes-eq">=</span>
        <span className="bytes-prefix">0x</span>
        {[...significances].reverse().map((s) => (
          <span key={s} className="bytes-pair" style={{ color: PLACE_COLOR[s] }}>
            {toHex(byteAt(value, s), 2).slice(2)}
          </span>
        ))}
      </div>

      <div className="bytes-toggle" role="radiogroup" aria-label={t({ en: "Byte order", ja: "バイトの順番", fr: "Ordre des octets" })}>
        {ENDIANS.map((e) => (
          <button key={e} type="button" role="radio" aria-checked={e === endian} className={e === endian ? "active" : ""} onClick={() => setEndian(e)}>
            {t(ENDIAN[e].name)}
          </button>
        ))}
      </div>

      <div className="bytes-row bytes-word">
        {byOffset.map((s) => (
          <motion.div key={s} layout transition={{ type: "spring", stiffness: 260, damping: 26 }}>
            <ByteCell
              address={BASE + offsetOf(s, endian)}
              byte={byteAt(value, s)}
              color={PLACE_COLOR[s]}
              tag={PLACE_TAG[s] ? t(PLACE_TAG[s]) : undefined}
            />
          </motion.div>
        ))}
      </div>
      <p className="bytes-status" aria-live="polite">
        {t({
          en: `${ENDIAN[endian].name.en} puts ${ENDIAN[endian].first.en}, ${toHex(bytes[0]!, 2)}, at address ${BASE}. Address ${BASE + 3} gets ${toHex(bytes[3]!, 2)}.`,
          ja: `${ENDIAN[endian].name.ja}では、アドレス${BASE}に${ENDIAN[endian].first.ja}、${toHex(bytes[0]!, 2)}が入ります。アドレス${BASE + 3}には${toHex(bytes[3]!, 2)}が入ります。`,
          fr: `L’ordre ${ENDIAN[endian].name.fr.toLowerCase()} place ${ENDIAN[endian].first.fr}, ${toHex(bytes[0]!, 2)}, à l’adresse ${BASE}. L’adresse ${BASE + 3} reçoit ${toHex(bytes[3]!, 2)}.`,
        })}
      </p>
    </Stage>
  );
}
