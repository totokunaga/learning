import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { TRIP } from "../shared/trip";
import { parseInput, type Fillable, type UrlParts } from "./url";

type PartKind = "scheme" | "host" | "port" | "path" | "query" | "fragment";

type Chip = { readonly kind: PartKind; readonly before: string; readonly text: string; readonly after: string; readonly filled: boolean };

const filled = (p: UrlParts, f: Fillable) => p.filled.includes(f);

/** The parts in the order they are written, with the marks that separate them. */
function chips(p: UrlParts): Chip[] {
  const out: Chip[] = [
    { kind: "scheme", before: "", text: p.scheme, after: "://", filled: filled(p, "scheme") },
    { kind: "host", before: "", text: p.host, after: "", filled: false },
    { kind: "port", before: ":", text: String(p.port), after: "", filled: filled(p, "port") },
    { kind: "path", before: "", text: p.path, after: "", filled: filled(p, "path") },
  ];
  if (p.query) out.push({ kind: "query", before: "?", text: p.query, after: "", filled: false });
  if (p.fragment) out.push({ kind: "fragment", before: "#", text: p.fragment, after: "", filled: false });
  return out;
}

const NAME: Record<PartKind, Bi> = {
  scheme: { en: "scheme", ja: "スキーム" },
  host: { en: "host name", ja: "ホスト名" },
  port: { en: "port", ja: "ポート" },
  path: { en: "path", ja: "パス" },
  query: { en: "query", ja: "クエリ" },
  fragment: { en: "fragment", ja: "フラグメント" },
};

function about(kind: PartKind, p: UrlParts): Bi {
  switch (kind) {
    case "scheme": {
      const how: Bi =
        p.scheme === "https"
          ? {
              en: "https is HTTP sent through an encrypted connection, so the devices in between cannot read it.",
              ja: "https は、HTTP を暗号化した通り道で送る方式です。そのため、途中の機器には中身が読めません。",
            }
          : {
              en: "Plain http sends everything as readable text, so any device in between could read it.",
              ja: "http では、すべてを読める文字のまま送るので、途中のどの機器からも中身が読めてしまいます。",
            };
      const fill: Bi = filled(p, "scheme")
        ? {
            en: " You did not type a scheme, so the browser added https.",
            ja: "スキームを入力しなかったので、ブラウザが https を補いました。",
          }
        : { en: "", ja: "" };
      return {
        en: `The scheme says how to talk to the host. ${how.en}${fill.en}`,
        ja: `スキームは、相手との通信のしかたを表します。${how.ja}${fill.ja}`,
      };
    }
    case "host":
      return {
        en: `The host name says which computer to reach. Packets cannot travel to a name, so in lesson 3 the phone uses DNS to look up the IP address of ${p.host}.`,
        ja: `ホスト名は、通信する相手のコンピューターの名前です。パケットは名前あてには送れません。そこでスマホは、レッスン3で学ぶDNSを使って ${p.host} のIPアドレスを調べます。`,
      };
    case "port":
      return filled(p, "port")
        ? {
            en: `The port number picks one program on that computer. You did not type one, so the browser uses ${p.port}, the standard port for ${p.scheme}. The standard port is 443 for https and 80 for http.`,
            ja: `ポート番号は、相手のコンピューターの中の、どのプログラムと話すかを決めます。ここでは入力していないので、ブラウザは ${p.scheme} の決まった番号 ${p.port} を使います。決まった番号は、https なら443、http なら80です。`,
          }
        : {
            en: `The port number picks one program on that computer. You typed ${p.port}, so the browser connects to port ${p.port} instead of the standard one.`,
            ja: `ポート番号は、相手のコンピューターの中の、どのプログラムと話すかを決めます。${p.port} と入力したので、ブラウザは決まった番号ではなく、${p.port} 番につなぎます。`,
          };
    case "path":
      return filled(p, "path")
        ? {
            en: "The path says which file to ask the host for. You did not type one, so the browser asks for /, the site's front page.",
            ja: "パスは、相手にどのファイルをたのむかを表します。ここでは入力していないので、ブラウザはサイトのトップページ / をたのみます。",
          }
        : {
            en: `The path says which file to ask the host for. Here the browser will ask for ${p.path}.`,
            ja: `パスは、相手にどのファイルをたのむかを表します。ここでは、ブラウザは ${p.path} をたのみます。`,
          };
    case "query":
      return {
        en: "The query comes after the ? and carries extra details for the server, such as words to search for or a language to use.",
        ja: "クエリは ? のあとに続く部分で、検索することばや使う言語など、サーバーへの追加の情報を伝えます。",
      };
    case "fragment":
      return {
        en: "The fragment comes after the # and points at a spot inside the page. The browser keeps it and never sends it to the server.",
        ja: "フラグメントは # のあとに続く部分で、ページの中の場所を指します。ブラウザが自分で使うだけで、サーバーには送りません。",
      };
  }
}

/** Addresses read the same in every language. The search words do not. */
const PRESETS: readonly (string | Bi)[] = [
  TRIP.url,
  "www.example.com",
  "http://www.example.com:8080/hello.html?lang=ja#top",
  { en: "how do phones work", ja: "スマホ しくみ" },
];

export function UrlDissector({ value, onChange }: { value: string; onChange: (text: string) => void }) {
  const t = useT();
  const [picked, setPicked] = useState<PartKind>("host");
  const reading = parseInput(value);
  const parts = reading.kind === "url" ? chips(reading.parts) : [];
  const shown = parts.find((c) => c.kind === picked) ? picked : "host";

  return (
    <>
      <label className="enter-field">
        <span className="enter-field-label">
          <T en="Address bar" ja="アドレスバー" />
        </span>
        <input
          className="enter-input mono"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          inputMode="url"
          placeholder={t({ en: "Search or type a web address", ja: "検索またはURLを入力" })}
        />
      </label>
      <div className="enter-presets" role="group" aria-label={t({ en: "Examples to try", ja: "試せる例" })}>
        {PRESETS.map((p) => {
          const text = typeof p === "string" ? p : t(p);
          return (
            <button key={text} type="button" className={value === text ? "enter-preset on" : "enter-preset"} onClick={() => onChange(text)}>
              {text}
            </button>
          );
        })}
      </div>

      {reading.kind === "empty" && (
        <p className="enter-verdict">
          <T en="The address bar is empty, so Enter does nothing." ja="アドレスバーが空なので、エンターを押しても何も起きません。" />
        </p>
      )}

      {reading.kind === "url" && (
        <>
          <p className="enter-verdict">
            <span className="enter-badge url">URL</span>
            <T
              en="The browser reads this as a web address. Click a part to see what it does."
              ja="ブラウザはこれをWebのアドレスとして読みます。それぞれの部分をクリックすると、役目がわかります。"
            />
          </p>
          <LayoutGroup>
            <div className="enter-url mono" role="radiogroup" aria-label={t({ en: "Parts of the URL", ja: "URLの部分" })}>
              {parts.map((c) => (
                <motion.button
                  layout
                  key={c.kind}
                  type="button"
                  role="radio"
                  aria-checked={c.kind === shown}
                  className={`enter-part ${c.kind}${c.filled ? " filled" : ""}${c.kind === shown ? " on" : ""}`}
                  onClick={() => setPicked(c.kind)}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <span className="enter-part-text">
                    {c.before && <span className="enter-part-mark">{c.before}</span>}
                    {c.text}
                    {c.after && <span className="enter-part-mark">{c.after}</span>}
                  </span>
                  <span className="enter-part-name">
                    {t(NAME[c.kind])}
                    {c.filled && t({ en: " (added)", ja: "（自動で追加）" })}
                  </span>
                </motion.button>
              ))}
            </div>
          </LayoutGroup>
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={`${shown}-${value}`}
              className={`enter-about ${shown}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <span className="enter-about-name">{t(NAME[shown])}</span>
              {t(about(shown, reading.parts))}
            </motion.p>
          </AnimatePresence>
          <p className="enter-next">
            <T
              en={
                <>
                  Next, the phone finds the IP address of <code>{reading.parts.host}</code>, connects to port{" "}
                  <code>{reading.parts.port}</code>, and asks for <code>{reading.parts.path}</code>.
                </>
              }
              ja={
                <>
                  次に、スマホは <code>{reading.parts.host}</code> のIPアドレスを調べ、<code>{reading.parts.port}</code> 番ポートにつなぎ、
                  <code>{reading.parts.path}</code> をたのみます。
                </>
              }
            />
          </p>
        </>
      )}

      {reading.kind === "search" && (
        <>
          <p className="enter-verdict">
            <span className="enter-badge search">
              <T en="search" ja="検索" />
            </span>
            <T
              en="This is not a web address, so the browser treats it as words to search for."
              ja="これはWebのアドレスではないので、ブラウザは検索することばとしてあつかいます。"
            />
          </p>
          <div className="enter-search">
            <span className="enter-part query on">
              <span className="enter-part-text">{reading.query}</span>
              <span className="enter-part-name">{t({ en: "your words", ja: "入力したことば" })}</span>
            </span>
            <span className="enter-search-arrow" aria-hidden>
              ↓
            </span>
            <code className="enter-search-url">{reading.url}</code>
          </div>
          <p className="enter-next">
            <T
              en={
                <>
                  The browser puts your words into the search engine's URL, and the trip starts from that URL. <code>search.example</code>{" "}
                  stands in for a real search engine.
                </>
              }
              ja={
                <>
                  ブラウザは入力したことばを検索エンジンのURLに入れ、そのURLから旅が始まります。<code>search.example</code>{" "}
                  は、実際の検索エンジンの代わりに使っている名前です。
                </>
              }
            />
          </p>
        </>
      )}
    </>
  );
}
