import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { TRIP } from "../shared/trip";
import { FILES, handle, responseLines, type Line } from "./server";

const RESPONSE = handle({ method: "GET", path: TRIP.path, ifNoneMatch: null }, FILES);
const LINES = responseLines(RESPONSE);
const BODY = new TextEncoder().encode(RESPONSE.body);
const CHARS = [...RESPONSE.body];

/** Which bytes belong to characters that take more than one byte. */
const WIDE = (() => {
  const wide = new Set<number>();
  let i = 0;
  for (const c of CHARS) {
    const n = new TextEncoder().encode(c).length;
    if (n > 1) for (let k = 0; k < n; k++) wide.add(i + k);
    i += n;
  }
  return wide;
})();

const keyOf = (l: Line) => (l.kind === "header" ? l.name : l.kind);

const EXPLAIN: Readonly<Record<string, Bi>> = {
  start: {
    en: "The status line holds the version HTTP/1.1, the status code 200, and the reason phrase OK. Programs read the number. The words are for people.",
    ja: "ステータス行には、バージョン HTTP/1.1、ステータスコード 200、説明の言葉 OK が入っています。プログラムが読むのは数字で、言葉は人が読むためのものです。",
  },
  "Content-Type": {
    en: "How to read the body: as HTML, written in UTF-8.",
    ja: "本文の読み方です。HTMLとして、UTF-8で書かれたものとして読みます。",
  },
  "Content-Length": {
    en: `How many bytes the body has: ${BODY.length}. The phone reads exactly that many bytes after the blank line, and then it knows the page is complete.`,
    ja: `本文が何バイトあるかです。${BODY.length}バイトです。スマホは空の行のあとからちょうどその数だけ読み、それでページが全部届いたとわかります。`,
  },
  "Cache-Control": {
    en: "The phone may keep this copy and reuse it for 3,600 seconds, one hour, without asking again. That is the cache from lesson 2.",
    ja: "スマホはこのコピーを保存して、3,600秒、つまり1時間はたずね直さずに使えます。レッスン2のキャッシュです。",
  },
  ETag: {
    en: "A label for this version of the file. Later the phone can send it back in If-None-Match to ask whether the file changed.",
    ja: "このファイルの版につけた札です。あとでスマホはこれを If-None-Match で送り返して、ファイルが変わったかどうかをたずねられます。",
  },
  blank: {
    en: "An empty line, just the two bytes CR LF. It marks where the headers end and the body begins.",
    ja: "空の行です。CR LF の2バイトだけでできています。ここでヘッダーが終わり、本文が始まります。",
  },
  body: {
    en: `The page itself. Below are its ${BODY.length} bytes in hexadecimal. The text has only ${CHARS.length} characters. Each of the 5 Japanese characters takes 3 bytes, which adds 10 bytes.`,
    ja: `ページそのものです。下に、その${BODY.length}バイトを16進数で並べました。文字は${CHARS.length}文字しかありません。日本語の5文字がそれぞれ3バイトを使うので、そのぶん10バイト多くなります。`,
  },
};

export function ResponseAnatomy() {
  const t = useT();
  const [picked, setPicked] = useState("body");

  return (
    <>
      <div className="http-anatomy">
        {LINES.map((l, i) => {
          const key = keyOf(l);
          const on = key === picked;
          return (
            <button key={i} type="button" className={`http-part ${l.kind}${on ? " on" : ""}`} onClick={() => setPicked(key)} aria-pressed={on}>
              <span className="http-part-tag">
                {l.kind === "start"
                  ? t({ en: "status line", ja: "ステータス行" })
                  : l.kind === "header"
                    ? t({ en: "header", ja: "ヘッダー" })
                    : l.kind === "blank"
                      ? t({ en: "blank line", ja: "空の行" })
                      : t({ en: "body", ja: "本文" })}
              </span>
              <span className="http-part-text">{l.kind === "blank" ? "\\r\\n" : l.text}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={picked} className="http-explain" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <p>{t(EXPLAIN[picked]!)}</p>
          {picked === "body" && (
            <>
              <div className="http-hex mono" aria-label={t({ en: "Body bytes in hexadecimal", ja: "本文のバイト（16進数）" })}>
                {[...BODY].map((b, i) => (
                  <motion.span key={i} className={WIDE.has(i) ? "wide" : undefined} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.006 }}>
                    {b.toString(16).padStart(2, "0")}
                  </motion.span>
                ))}
              </div>
              <div className="http-count">
                <span>
                  <b className="mono">{BODY.length}</b> <T en="bytes" ja="バイト" />
                </span>
                <span>
                  <b className="mono">{CHARS.length}</b> <T en="characters" ja="文字" />
                </span>
                <span className="wide">
                  <b className="mono">{WIDE.size}</b> <T en="bytes for こんにちは" ja="バイトが「こんにちは」" />
                </span>
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </>
  );
}
