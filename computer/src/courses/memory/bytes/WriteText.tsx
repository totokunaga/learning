import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Stage } from "../../../components/ui";
import { useT, type Bi } from "../../../i18n";
import { ByteCell } from "./ByteCell";
import { stringCells, toBinary, toHex, type StringCell } from "./logic";

const BASE = 200;
const MAX_LENGTH = 12;
const PRESETS = ["Hello", "CS 101", "日本"];
const TERMINATOR = "\\0";

const charName = (c: string): Bi => (c === " " ? { en: "a space", ja: "空白", fr: "un espace" } : { en: `"${c}"`, ja: `「${c}」`, fr: `« ${c} »` });

function explain(c: StringCell): Bi {
  const at = toHex(c.byte, 2);
  if (c.char === null)
    return {
      en: `Address ${c.address} holds 0x00, the null terminator. A program reading this string stops here.`,
      ja: `アドレス${c.address}には0x00が入っています。これがヌル終端です。この文字列を読むプログラムは、ここで止まります。`,
      fr: `L’adresse ${c.address} contient 0x00, le caractère nul de fin. Un programme qui lit cette chaîne s’arrête ici.`,
    };
  const name = charName(c.char);
  if (c.of === 1)
    return {
      en: `Address ${c.address} holds ${at}, which is ${c.byte} in decimal and ${toBinary(c.byte)} in binary. In ASCII, ${c.byte} means ${name.en}.`,
      ja: `アドレス${c.address}には${at}が入っています。10進数で${c.byte}、2進数で${toBinary(c.byte)}です。ASCIIでは、${c.byte}は${name.ja}を表します。`,
      fr: `L’adresse ${c.address} contient ${at}, soit ${c.byte} en décimal et ${toBinary(c.byte)} en binaire. En ASCII, ${c.byte} représente ${name.fr}.`,
    };
  return {
    en: `Address ${c.address} holds ${at}, byte ${c.part + 1} of the ${c.of} bytes that UTF-8 uses for ${name.en}. ASCII has no code for it.`,
    ja: `アドレス${c.address}には${at}が入っています。UTF-8が${name.ja}に使う${c.of}バイトのうち、${c.part + 1}バイト目です。ASCIIには、この文字の番号がありません。`,
    fr: `L’adresse ${c.address} contient ${at}, l’octet ${c.part + 1} sur les ${c.of} que l’UTF-8 utilise pour ${name.fr}. L’ASCII n’a pas de code pour ce caractère.`,
  };
}

export function WriteText() {
  const t = useT();
  const [text, setText] = useState("Hello");
  const [picked, setPicked] = useState(0);
  const cells = stringCells(text, BASE);
  const selected = Math.min(picked, cells.length - 1);
  const groups: { start: number; cells: StringCell[] }[] = [];
  cells.forEach((c, i) => (c.part === 0 ? groups.push({ start: i, cells: [c] }) : groups.at(-1)!.cells.push(c)));
  const write = (s: string) => {
    setText(s);
    setPicked(0);
  };

  return (
    <Stage
      title={{ en: "Write some text", ja: "文字列を書き込もう", fr: "Écrire du texte" }}
      hint={{
        en: "char s[] is an array of chars, one byte each. Type anything and watch the 0 byte move to the end. Click a byte to see what it means. Try a Japanese word too.",
        ja: "char s[] は、1バイトずつの char を並べた配列です。何か入力して、0のバイトが最後へ動くようすを見ましょう。バイトをクリックすると、その意味がわかります。日本語も入力してみましょう。",
        fr: "char s[] est un tableau de char, d’un octet chacun. Tapez ce que vous voulez et regardez l’octet 0 se déplacer jusqu’à la fin. Cliquez sur un octet pour voir ce qu’il signifie. Essayez aussi un mot accentué comme « été », ou un mot japonais.",
      }}
    >
      <div className="bytes-number">
        <label className="bytes-input bytes-input-wide">
          <code>{"char s[] ="}</code>
          <input
            value={text}
            maxLength={MAX_LENGTH}
            spellCheck={false}
            aria-label={t({ en: "Text to store in memory", ja: "メモリに書き込む文字列", fr: "Texte à stocker en mémoire" })}
            onChange={(e) => write(e.target.value)}
          />
        </label>
        {PRESETS.map((p) => (
          <button key={p} type="button" className="btn" onClick={() => write(p)}>
            {p}
          </button>
        ))}
      </div>

      <div className="bytes-row bytes-text">
        <AnimatePresence initial={false} mode="popLayout">
          {groups.map(({ start, cells: own }) => {
            const first = own[0]!;
            const end = first.char === null;
            return (
              <motion.div
                key={end ? "end" : `${start}-${first.char}`}
                layout
                className={end ? "bytes-glyph end" : own.length > 1 ? "bytes-glyph wide" : "bytes-glyph"}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ type: "spring", stiffness: 320, damping: 28 }}
              >
                <span className="bytes-glyph-char">{end ? TERMINATOR : first.char === " " ? "␣" : first.char}</span>
                <span className="bytes-glyph-cells">
                  {own.map((c, j) => (
                    <ByteCell
                      key={c.address}
                      address={c.address}
                      byte={c.byte}
                      color={end ? "var(--warn)" : own.length > 1 ? "var(--accent-2)" : "var(--accent)"}
                      selected={start + j === selected}
                      onClick={() => setPicked(start + j)}
                    />
                  ))}
                </span>
                {own.length > 1 && <span className="bytes-glyph-note">{t({ en: `UTF-8, ${own.length} bytes`, ja: `UTF-8で${own.length}バイト`, fr: `UTF-8, ${own.length} octets` })}</span>}
                {end && <span className="bytes-glyph-note">{t({ en: "end", ja: "終わり", fr: "fin" })}</span>}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      <p className="bytes-status" aria-live="polite">
        {t(explain(cells[selected]!))}
      </p>
      <p className="bytes-count">
        {t({
          en: `${[...text].length} characters, ${cells.length} bytes counting the terminator.`,
          ja: `${[...text].length}文字で、ヌル終端もふくめて${cells.length}バイトです。`,
          fr: `${[...text].length} caractères, ${cells.length} octets en comptant le caractère nul de fin.`,
        })}
      </p>
    </Stage>
  );
}
