import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { PAGE_HTML } from "../shared/trip";
import { codePointLabel, decodeUtf8Steps, hex2, utf8Bits, type DecodeStep } from "./decode";

const BYTES = new TextEncoder().encode(PAGE_HTML);
const STEPS = decodeUtf8Steps(BYTES);
const FIRST_WIDE = STEPS.findIndex((s) => s.bytes.length > 1);
/** For each byte, the step that reads it. */
const STEP_OF = STEPS.flatMap((s, i) => s.bytes.map(() => i));

const shown = (c: string) => (c === "\n" ? "↵" : c === " " ? "␣" : c);

function explain(s: DecodeStep): Bi {
  const lead = `0x${hex2(s.bytes[0]!)}`;
  if (s.bytes.length === 1) {
    const name = s.char === "\n" ? { en: "a line break", ja: "改行" } : s.char === " " ? { en: "a space", ja: "空白" } : { en: s.char, ja: s.char };
    return {
      en: `${lead} is ${s.bytes[0]}. Its first bit is 0, so this byte is a whole character by itself. As in ASCII, it stands for ${name.en}.`,
      ja: `${lead} は ${s.bytes[0]} です。最初のビットが0なので、このバイトだけで1文字です。ASCIIと同じく、「${name.ja}」を表します。`,
    };
  }
  return {
    en: `${lead} starts with the bits ${"1".repeat(s.bytes.length)}0, so this character takes ${s.bytes.length} bytes. Each later byte starts with 10. The remaining bits join into ${codePointLabel(s.codePoint)}, the number for ${s.char}.`,
    ja: `${lead} は ${"1".repeat(s.bytes.length)}0 というビットで始まるので、この文字は${s.bytes.length}バイトを使います。2つ目からのバイトは10で始まります。残りのビットをつなげると ${codePointLabel(s.codePoint)} になり、これが「${s.char}」の番号です。`,
  };
}

export function ByteDecoder() {
  const t = useT();
  const [at, setAt] = useState(0);
  const [running, setRunning] = useState(false);
  const current = at > 0 ? STEPS[at - 1]! : null;
  const text = useMemo(() => STEPS.slice(0, at).map((s) => s.char), [at]);

  useTicker(running, 140, () => {
    if (at >= STEPS.length) setRunning(false);
    else setAt(at + 1);
  });

  const go = (n: number) => {
    setRunning(false);
    setAt(Math.max(0, Math.min(STEPS.length, n)));
  };

  return (
    <>
      <div className="render-bytes mono" aria-label={t({ en: "The page's bytes in hexadecimal", ja: "ページのバイト（16進数）" })}>
        {[...BYTES].map((b, i) => {
          const step = STEP_OF[i]!;
          const state = step < at - 1 ? "done" : step === at - 1 ? "now" : "todo";
          const wide = STEPS[step]!.bytes.length > 1;
          return (
            <button key={i} type="button" className={`render-byte ${state}${wide ? " wide" : ""}`} onClick={() => go(step + 1)}>
              {hex2(b)}
            </button>
          );
        })}
      </div>

      <div className="render-decode">
        <div className="render-now">
          <AnimatePresence mode="popLayout" initial={false}>
            {current ? (
              <motion.div key={at} className="render-now-inner" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                <div className="render-bits mono">
                  {utf8Bits(current.bytes).map((b, k) => (
                    <span key={k} className="render-bit-byte">
                      <span className="render-hex">{hex2(current.bytes[k]!)}</span>
                      <span>
                        <span className="render-marker">{b.marker}</span>
                        <span className="render-payload">{b.payload}</span>
                      </span>
                    </span>
                  ))}
                </div>
                <div className="render-arrow">→</div>
                <div className="render-char">
                  <span className="render-glyph">{shown(current.char)}</span>
                  <span className="render-cp mono">{codePointLabel(current.codePoint)}</span>
                </div>
              </motion.div>
            ) : (
              <motion.p key="empty" className="render-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <T en="Press Next character to read the first byte." ja="「次の文字へ」を押して、最初のバイトを読みましょう。" />
              </motion.p>
            )}
          </AnimatePresence>
        </div>
        <p className="render-caption" aria-live="polite">
          {current ? t(explain(current)) : t({ en: `The browser has ${BYTES.length} bytes and no text yet.`, ja: `ブラウザには${BYTES.length}バイトがあり、文字はまだ1つもありません。` })}
        </p>
      </div>

      <div className="render-text-wrap">
        <div className="render-text-title">
          <T en={`Text so far: ${text.length} characters`} ja={`ここまでの文字：${text.length}文字`} />
        </div>
        <pre className="render-text">
          {text.map((c, i) => (
            <span key={i} className={i === at - 1 ? "render-text-new" : undefined}>
              {c === "\n" ? "↵\n" : c}
            </span>
          ))}
          <span className="render-cursor">▍</span>
        </pre>
      </div>

      <div className="controls">
        <button type="button" className="btn primary" onClick={() => go(at + 1)} disabled={at >= STEPS.length}>
          <T en="Next character" ja="次の文字へ" />
        </button>
        <button type="button" className="btn" onClick={() => (at >= STEPS.length ? (setAt(0), setRunning(true)) : setRunning(!running))}>
          {running ? <T en="Pause" ja="一時停止" /> : <T en="Play" ja="再生" />}
        </button>
        <button type="button" className="btn" onClick={() => go(FIRST_WIDE + 1)}>
          <T en="Jump to こ" ja="「こ」まで進む" />
        </button>
        <button type="button" className="btn" onClick={() => go(0)} disabled={at === 0}>
          <T en="Reset" ja="最初から" />
        </button>
      </div>
    </>
  );
}
