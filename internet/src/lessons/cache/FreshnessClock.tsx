import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { AGES, DIRECTIVES, exchange, headerValue, visit, type Directive, type Visit } from "./freshness";

/** An age as a length of time, such as 10 minutes. */
function ageText(sec: number): Bi {
  if (sec === 0) return { en: "0 seconds", ja: "0秒" };
  const units: readonly [number, string, string, string][] = [
    [86400, "day", "days", "日"],
    [3600, "hour", "hours", "時間"],
    [60, "minute", "minutes", "分"],
    [1, "second", "seconds", "秒"],
  ];
  const [size, one, many, ja] = units.find(([s]) => sec >= s && sec % s === 0)!;
  const n = sec / size;
  return { en: `${n} ${n === 1 ? one : many}`, ja: `${n}${ja}` };
}

const TICKS: readonly { i: number; label: Bi }[] = [
  { i: 0, label: { en: "0", ja: "0" } },
  { i: 3, label: { en: "1 min", ja: "1分" } },
  { i: 7, label: { en: "1 hour", ja: "1時間" } },
  { i: 11, label: { en: "1 day", ja: "1日" } },
];

const X0 = 16;
const STEP = 368 / (AGES.length - 1);
const xAt = (i: number) => X0 + i * STEP;

const BADGE: Record<Visit["kind"], Bi> = {
  "use-copy": { en: "fresh", ja: "新しい" },
  revalidate: { en: "stale", ja: "古い" },
  download: { en: "not saved", ja: "保存なし" },
};

function verdict(v: Visit, d: Directive, age: number): Bi {
  switch (v.kind) {
    case "use-copy":
      return {
        en: `The copy is ${ageText(age).en} old, less than max-age. It is fresh, so the browser shows it right away and sends nothing.`,
        ja: `保存してからの時間は${ageText(age).ja}で、max-age より短いです。コピーは新しいので、ブラウザはすぐに表示し、何も送りません。`,
      };
    case "revalidate":
      if (d.kind === "no-cache")
        return {
          en: 'no-cache does not mean "do not save." The browser keeps the copy, but it must ask the server before every use.',
          ja: "no-cache は「保存しない」という意味ではありません。ブラウザはコピーを残しますが、使う前に毎回サーバーにたずねます。",
        };
      return v.status === 304
        ? {
            en: "The copy is stale, so the browser asks whether the page has changed. It has not, so the server answers 304 with no page attached, and the copy counts as fresh again.",
            ja: "コピーが古いので、ブラウザはページが変わったかをたずねます。変わっていないので、サーバーはページをつけずに304と答え、コピーはまた新しいものとしてあつかわれます。",
          }
        : {
            en: "The copy is stale, and the page did change, so the server sends the whole new page with a new label.",
            ja: "コピーが古く、ページも変わっていたので、サーバーは新しいラベルをつけて、新しいページをまるごと送ります。",
          };
    case "download":
      return {
        en: "no-store tells the browser to keep no copy at all, so every visit downloads the whole page. It is meant for private information that should not stay on the phone.",
        ja: "no-store は、ブラウザにコピーをまったく残さないように伝えます。そのため、開くたびにページをまるごとダウンロードします。スマホに残すべきでない個人情報などのページに使います。",
      };
  }
}

export function FreshnessClock() {
  const t = useT();
  const [d, setD] = useState<Directive>(DIRECTIVES[1]!);
  const [ageIndex, setAgeIndex] = useState(4);
  const [changed, setChanged] = useState(false);
  const age = AGES[ageIndex]!;
  const v = visit(age, d, changed);
  const messages = exchange(v, d);
  const key = `${headerValue(d)}-${ageIndex}-${changed}`;

  return (
    <>
      <div className="cache-row">
        <span className="cache-row-label">
          <T en="The server sent" ja="サーバーが送ったヘッダー" />
        </span>
        <div className="cache-pills" role="radiogroup" aria-label={t({ en: "Cache-Control value", ja: "Cache-Control の値" })}>
          {DIRECTIVES.map((x) => {
            const on = headerValue(x) === headerValue(d);
            return (
              <button
                key={headerValue(x)}
                type="button"
                role="radio"
                aria-checked={on}
                className={on ? "cache-pill on" : "cache-pill"}
                onClick={() => setD(x)}
              >
                {headerValue(x)}
              </button>
            );
          })}
        </div>
      </div>
      <code className="cache-header">{`Cache-Control: ${headerValue(d)}`}</code>

      <div className="cache-clock">
        <svg className="cache-track" viewBox="0 0 400 74" aria-hidden>
          {AGES.slice(0, -1).map((a, i) => {
            const kind = visit(a, d, changed).kind;
            return <rect key={a} className={`cache-seg ${kind}`} x={xAt(i)} y={22} width={STEP + 0.5} height={14} />;
          })}
          {d.kind === "max-age" && (
            <g className="cache-edge">
              <line x1={xAt(AGES.indexOf(d.seconds))} x2={xAt(AGES.indexOf(d.seconds))} y1={14} y2={44} />
            </g>
          )}
          {TICKS.map((tk) => (
            <text key={tk.i} className="cache-tick" x={xAt(tk.i)} y={60} textAnchor={tk.i === 0 ? "start" : "middle"}>
              {t(tk.label)}
            </text>
          ))}
          <g className={`cache-marker ${v.kind}`}>
            <motion.g initial={false} animate={{ x: xAt(ageIndex) }} transition={{ type: "spring", stiffness: 300, damping: 28 }}>
              <path d="M0 18 L-7 6 L7 6 Z" />
              <circle cx={0} cy={29} r={9} />
            </motion.g>
          </g>
        </svg>
        <label className="cache-slider">
          <span>
            <T en="Age of the copy" ja="保存してからの時間" />
          </span>
          <input
            type="range"
            min={0}
            max={AGES.length - 1}
            step={1}
            value={ageIndex}
            onChange={(e) => setAgeIndex(Number(e.target.value))}
          />
          <span className="cache-slider-value">{t({ en: `${ageText(age).en} old`, ja: ageText(age).ja })}</span>
        </label>
      </div>
      <label className="cache-check">
        <input type="checkbox" checked={changed} onChange={(e) => setChanged(e.target.checked)} />
        <T en="The page on the server has changed since the copy was saved" ja="コピーを保存したあとに、サーバーのページが変わった" />
      </label>

      <div className="cache-talk">
        <div className="cache-talk-ends">
          <span>
            📱 <T en="Phone" ja="スマホ" /> <span className={`cache-badge ${v.kind}`}>{t(BADGE[v.kind])}</span>
          </span>
          <span>
            <T en="Server" ja="サーバー" /> 🗄️
          </span>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={key}
            className="cache-talk-body"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {messages.length === 0 ? (
              <motion.div className="cache-msg none" initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
                <T en="Nothing goes over the network. 0 bytes." ja="ネットワークには何も流れません。0バイトです。" />
              </motion.div>
            ) : (
              messages.map((m, i) => (
                <motion.div
                  key={i}
                  className={`cache-msg ${m.dir}`}
                  initial={{ opacity: 0, x: m.dir === "to-server" ? -40 : 40 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 + i * 0.55, duration: 0.4 }}
                >
                  <span className="cache-msg-arrow" aria-hidden>
                    {m.dir === "to-server" ? "→" : "←"}
                  </span>
                  <span className="cache-msg-lines">
                    {m.lines.map((l) => (
                      <code key={l}>{l}</code>
                    ))}
                    {m.dir === "to-phone" && (
                      <span className="cache-msg-body">
                        {m.bodyBytes === 0
                          ? t({ en: "no page attached, 0 bytes", ja: "ページなし、0バイト" })
                          : t({ en: `the whole page, ${m.bodyBytes} bytes`, ja: `ページまるごと、${m.bodyBytes}バイト` })}
                      </span>
                    )}
                  </span>
                </motion.div>
              ))
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <p className="cache-caption" aria-live="polite">
        {t(verdict(v, d, age))}
      </p>
    </>
  );
}
