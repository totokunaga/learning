import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { TRIP } from "../shared/trip";
import { family, FILES, handle, header, METHODS, PATHS, requestLines, responseLines, type Method, type Request, type Response } from "./server";

const PAGE = FILES[TRIP.path];
const ETAG = PAGE?.kind === "page" ? PAGE.etag : "";
/** Seconds from pressing Send to the answer showing. */
const TRIP_S = 0.45;

function meaning(res: Response, req: Request): Bi {
  switch (res.status) {
    case 200:
      return req.method === "HEAD"
        ? {
            en: `OK, but HEAD asks for the headers only, so the body is empty. Content-Length still says the page is ${header(res, "Content-Length")} bytes.`,
            ja: `OK。ただし、HEADはヘッダーだけをたのむので本文は空です。それでも Content-Length は、ページが${header(res, "Content-Length")}バイトあることを伝えています。`,
          }
        : {
            en: `OK. Here is the file. The body holds all ${header(res, "Content-Length")} bytes of the page.`,
            ja: `OK。「ファイルをどうぞ」という意味です。本文には、ページの${header(res, "Content-Length")}バイトがすべて入っています。`,
          };
    case 301:
      return {
        en: "Moved Permanently. The page has moved for good to the address in Location. A browser sends a new request there on its own.",
        ja: "Moved Permanently（引っこしました）。ページは Location に書かれた場所に移りました。ブラウザは自動でそこへ新しいリクエストを送ります。",
      };
    case 304:
      return {
        en: "Not Modified. The phone's copy has the same ETag as the server's file, so no body comes back. The phone shows the copy it already has.",
        ja: "Not Modified（変わっていません）。スマホのコピーとサーバーのファイルのETagが同じなので、本文は送られません。スマホは手元のコピーを表示します。",
      };
    case 404:
      return {
        en: `Not Found. The server is running and it answered, but it has nothing at ${req.path}.`,
        ja: `Not Found（見つかりません）。サーバーは動いていて返事もしましたが、${req.path} には何もありません。`,
      };
  }
}

const statusClass = (status: number) => `http-status f${family(status)}`;

export function RequestBuilder() {
  const t = useT();
  const [method, setMethod] = useState<Method>("GET");
  const [path, setPath] = useState<string>(PATHS[0]);
  const [hasCopy, setHasCopy] = useState(false);
  const [round, setRound] = useState(0);
  const [answered, setAnswered] = useState(false);

  const req: Request = { method, path, ifNoneMatch: hasCopy ? ETAG : null };
  const res = handle(req, FILES);
  const fileRow = Object.keys(FILES).indexOf(path);

  const change = (f: () => void) => {
    f();
    setRound(0);
    setAnswered(false);
  };
  const send = () => {
    setRound(round + 1);
    setAnswered(false);
  };
  const follow = () => {
    const to = header(res, "Location")!.replace(`${TRIP.scheme}://${TRIP.host}`, "");
    setPath(to);
    send();
  };

  return (
    <>
      <div className="http-pickers">
        <div className="http-pills" role="radiogroup" aria-label={t({ en: "Method", ja: "メソッド" })}>
          {METHODS.map((m) => (
            <button key={m} type="button" role="radio" aria-checked={m === method} className={m === method ? "http-pill on" : "http-pill"} onClick={() => change(() => setMethod(m))}>
              {m}
            </button>
          ))}
        </div>
        <div className="http-pills" role="radiogroup" aria-label={t({ en: "Path", ja: "パス" })}>
          {PATHS.map((p) => (
            <button key={p} type="button" role="radio" aria-checked={p === path} className={p === path ? "http-pill on" : "http-pill"} onClick={() => change(() => setPath(p))}>
              {p}
            </button>
          ))}
        </div>
        <label className="http-check">
          <input type="checkbox" checked={hasCopy} onChange={(e) => change(() => setHasCopy(e.target.checked))} />
          <T en={<>The phone already has a copy with ETag <code>{ETAG}</code></>} ja={<>スマホは ETag が <code>{ETAG}</code> のコピーをすでにもっている</>} />
        </label>
      </div>

      <svg viewBox="0 0 480 64" className="http-strip" aria-hidden>
        <rect x={6} y={14} width={76} height={36} rx={8} className="http-node phone" />
        <text x={44} y={37} textAnchor="middle" className="http-node-label">
          {t({ en: "Phone", ja: "スマホ" })}
        </text>
        <rect x={398} y={14} width={76} height={36} rx={8} className="http-node server" />
        <text x={436} y={37} textAnchor="middle" className="http-node-label">
          {t({ en: "Server", ja: "サーバー" })}
        </text>
        <line x1={90} x2={390} y1={32} y2={32} className="http-wire" />
        <text x={240} y={60} textAnchor="middle" className="http-wire-label">
          {t({ en: "inside the TLS connection", ja: "TLSの通り道の中" })}
        </text>
        {round > 0 && (
          <g key={round}>
            <g className="http-envelope req">
              <motion.g initial={{ x: 90, opacity: 1 }} animate={{ x: 346, opacity: [1, 1, 0] }} transition={{ duration: TRIP_S, ease: "easeIn" }}>
                <rect y={22} width={44} height={20} rx={4} />
                <text x={22} y={36} textAnchor="middle">
                  {method}
                </text>
              </motion.g>
            </g>
            <g className={`http-envelope f${family(res.status)}`}>
              <motion.g
                initial={{ x: 346, opacity: 0 }}
                animate={{ x: 90, opacity: [0, 1, 1] }}
                transition={{ duration: TRIP_S, delay: TRIP_S + 0.25, ease: "easeOut" }}
                onAnimationComplete={() => setAnswered(true)}
              >
                <rect y={22} width={44} height={20} rx={4} />
                <text x={22} y={36} textAnchor="middle">
                  {res.status}
                </text>
              </motion.g>
            </g>
          </g>
        )}
      </svg>

      <div className="http-grid">
        <div className="http-panel">
          <div className="http-panel-title">
            <T en="Request the phone sends" ja="スマホが送るリクエスト" />
          </div>
          <pre className="http-text">
            {requestLines(req).map((l, i) => (
              <span key={i} className={`http-line ${l.kind}`}>
                {l.text}
                <span className="http-crlf">{"\\r\\n"}</span>
                {"\n"}
              </span>
            ))}
          </pre>
        </div>
        <div className="http-panel">
          <div className="http-panel-title">
            <T en={`Files on ${TRIP.host}`} ja={`${TRIP.host} にあるファイル`} />
          </div>
          <ul className="http-files">
            {Object.entries(FILES).map(([p, f], i) => (
              <li key={p} className={round > 0 && i === fileRow ? "http-file hit" : "http-file"}>
                <code>{p}</code>
                <span>{f.kind === "page" ? t({ en: `page, ETag ${f.etag}`, ja: `ページ、ETag ${f.etag}` }) : t({ en: `moved to ${f.to}`, ja: `${f.to} へ移動` })}</span>
              </li>
            ))}
            {round > 0 && fileRow < 0 && (
              <li className="http-file miss">
                <code>{path}</code>
                <span>{t({ en: "no such file", ja: "このファイルはない" })}</span>
              </li>
            )}
          </ul>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {answered && (
          <motion.div key={`${round}-${path}`} className="http-panel http-answer" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="http-panel-title">
              <T en="Response the server sends back" ja="サーバーが返すレスポンス" />
            </div>
            <pre className="http-text">
              {responseLines(res).map((l, i) => (
                <span key={i} className={l.kind === "start" ? statusClass(res.status) : `http-line ${l.kind}`}>
                  {l.text}
                  {l.kind !== "body" && <span className="http-crlf">{"\\r\\n"}</span>}
                  {l.kind !== "body" && "\n"}
                </span>
              ))}
            </pre>
            <p className="http-meaning">{t(meaning(res, req))}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="controls">
        <button type="button" className="btn primary" onClick={send}>
          <T en="Send request" ja="リクエストを送る" />
        </button>
        {answered && res.status === 301 && (
          <button type="button" className="btn" onClick={follow}>
            <T en="Follow Location" ja="Location の場所へ行く" />
          </button>
        )}
      </div>
    </>
  );
}
