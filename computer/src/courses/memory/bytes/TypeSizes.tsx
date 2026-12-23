import { useState } from "react";
import { motion } from "motion/react";
import { Stage } from "../../../components/ui";
import { useT, type Bi } from "../../../i18n";
import { ByteCell } from "./ByteCell";
import { C_TYPES, SIZE_OF, encodeValue, toHex, type CType } from "./logic";

const SLOTS = 8;
const N_ADDRESS = 0x7ffe_5c3a_1b20;

const DECLARATION: Readonly<Record<CType, { code: string; sizeof: string; value: number; color: string; note: Bi }>> = {
  char: {
    code: "char c = 'A';",
    sizeof: "sizeof(char)",
    value: 65,
    color: "var(--accent)",
    note: { en: "One byte, holding 65, the ASCII code for A.", ja: "1バイトです。中身はAのASCIIの番号、65です。" },
  },
  int: {
    code: "int n = 2026;",
    sizeof: "sizeof(int)",
    value: 2026,
    color: "var(--electron)",
    note: {
      en: "Four bytes, lowest byte first. An int holds whole numbers from about minus 2 billion to plus 2 billion.",
      ja: "4バイトで、いちばん下の位のバイトが先です。intには、およそマイナス21億からプラス21億までの整数が入ります。",
    },
  },
  double: {
    code: "double d = 3.14;",
    sizeof: "sizeof(double)",
    value: 3.14,
    color: "var(--accent-2)",
    note: {
      en: "Eight bytes. The bits use a fixed format for numbers with a decimal point, so you cannot spot the 3 or the 14 in them.",
      ja: "8バイトです。小数点のある数のための決まった形式でビットを並べるので、バイトを見ても3や14は見つかりません。",
    },
  },
  pointer: {
    code: "int *p = &n;",
    sizeof: "sizeof(int *)",
    value: N_ADDRESS,
    color: "var(--warn)",
    note: {
      en: `Eight bytes, because a 64-bit machine stores every address in 64 bits. This pointer holds ${toHex(N_ADDRESS, 12)}, the address where n is stored. The 2 highest bytes are 0, because most of today's PCs use only the low 48 bits of an address.`,
      ja: `8バイトです。64ビットのマシンは、アドレスを64ビットで持つからです。このポインタには、nが置かれているアドレス ${toHex(N_ADDRESS, 12)} が入っています。いちばん上の位の2バイトが0なのは、いまのPCの多くがアドレスの下48ビットしか使わないからです。`,
    },
  },
};

export function TypeSizes() {
  const t = useT();
  const [type, setType] = useState<CType>("int");
  const d = DECLARATION[type];
  const bytes = encodeValue(type, d.value);

  return (
    <Stage
      title={{ en: "How big is each type?", ja: "型ごとの大きさ" }}
      hint={{
        en: "Pick a type and count the bytes it fills.",
        ja: "型を選んで、何バイト使うか数えてみましょう。",
      }}
    >
      <div className="bytes-types" role="radiogroup" aria-label={t({ en: "C type", ja: "C言語の型" })}>
        {C_TYPES.map((c) => (
          <button key={c} type="button" role="radio" aria-checked={c === type} className={c === type ? "btn active" : "btn"} onClick={() => setType(c)}>
            {c === "pointer" ? t({ en: "pointer", ja: "ポインタ" }) : <code>{c}</code>}
          </button>
        ))}
      </div>
      <p className="bytes-code mono">
        {d.code}
        <span className="bytes-sizeof">
          {d.sizeof} {t({ en: `= ${SIZE_OF[type]} bytes`, ja: `= ${SIZE_OF[type]}バイト` })}
        </span>
      </p>
      <div className="bytes-row bytes-slots">
        {Array.from({ length: SLOTS }, (_, i) => {
          const byte = bytes[i];
          return byte === undefined ? (
            <div key={`${type}-${i}`} className="bytes-cell empty">
              <span className="bytes-cell-addr">+{i}</span>
              <span className="bytes-cell-box" />
            </div>
          ) : (
            <motion.div
              key={`${type}-${i}`}
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.25 }}
            >
              <ByteCell address={`+${i}`} byte={byte} color={d.color} />
            </motion.div>
          );
        })}
      </div>
      <p className="bytes-status" aria-live="polite">
        {t(d.note)}
      </p>
    </Stage>
  );
}
