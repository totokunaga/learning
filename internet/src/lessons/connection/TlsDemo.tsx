import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { TRIP } from "../shared/trip";
import { agree, DH, hex, TLS_STEPS, toyCipher, type KeyAgreement, type TlsStepId } from "./tls";

const X = { phone: 90, server: 390 } as const;
const rowY = (i: number) => 100 + i * 60 + (i >= 2 ? 34 : 0);
const LOCK_Y = 212;

function detail(id: TlsStepId, k: KeyAgreement): Bi {
  switch (id) {
    case "client-hello":
      return { en: `key share ${k.phonePublic}, name ${TRIP.host}`, ja: `鍵のもと ${k.phonePublic}、名前 ${TRIP.host}` };
    case "server-hello":
      return { en: `key share ${k.serverPublic}`, ja: `鍵のもと ${k.serverPublic}` };
    case "server-proof":
      return { en: `certificate for ${TRIP.host}`, ja: `${TRIP.host} の証明書` };
    case "check":
      return { en: "certificate checked", ja: "証明書を確認" };
    case "finished":
      return { en: `both sides hold key ${k.phoneKey}`, ja: `両方が鍵 ${k.phoneKey} をもつ` };
    case "data":
      return { en: `GET ${TRIP.path}, encrypted`, ja: `GET ${TRIP.path}（暗号化ずみ）` };
  }
}

function caption(id: TlsStepId | null, k: KeyAgreement): Bi {
  switch (id) {
    case null:
      return { en: "The TCP connection is open. Nothing on it is secret yet.", ja: "TCPの通り道が開きました。ただし、流れるものはまだ何も秘密になっていません。" };
    case "client-hello":
      return {
        en: `ClientHello. The phone lists the ciphers it knows, sends its public key share ${k.phonePublic}, and names the site it wants.`,
        ja: `ClientHello。スマホは、使える暗号の一覧、公開してよい鍵のもと ${k.phonePublic}、つなぎたいサイトの名前を送ります。`,
      };
    case "server-hello":
      return {
        en: `ServerHello. The server picks a cipher and sends its own key share ${k.serverPublic}. Now both sides can compute the same key.`,
        ja: `ServerHello。サーバーは暗号を1つ選び、自分の鍵のもと ${k.serverPublic} を送ります。これで、両方が同じ鍵を計算できるようになります。`,
      };
    case "server-proof":
      return {
        en: `Certificate and Finished. The server sends them right after ServerHello, already encrypted with the new key. The certificate says which public key belongs to ${TRIP.host}. Finished is a short check over every message so far.`,
        ja: `Certificate と Finished。サーバーは ServerHello のすぐあとに、この2つを新しい鍵で暗号化して送ります。証明書には、どの公開鍵が ${TRIP.host} のものかが書かれています。Finished は、ここまでのやりとり全体からつくる短い確認の値です。`,
      };
    case "check":
      return {
        en: `The phone checks the certificate. It must name ${TRIP.host}, be signed by a certificate authority the phone trusts, and not be expired.`,
        ja: `スマホは証明書を確かめます。${TRIP.host} の名前が書かれていること、スマホが信頼する認証局の署名があること、期限が切れていないことが条件です。`,
      };
    case "finished":
      return {
        en: "Finished. The phone sends a short check made with the key, as the server already did. If anyone had changed a message on the way, the checks would not match.",
        ja: "Finished。サーバーと同じように、スマホも鍵でつくった短い確認の値を送ります。途中でだれかがメッセージを書きかえていたら、この値が合いません。",
      };
    case "data":
      return {
        en: "Application data. The HTTP request now travels encrypted. TLS needed only one more round trip after the TCP handshake.",
        ja: "アプリケーションデータ。HTTPリクエストが暗号化されて送られます。TCPのあいさつのあと、TLSの準備はたった1往復で終わりました。",
      };
  }
}

export function TlsStage() {
  const [phoneSecret, setPhoneSecret] = useState(4);
  return (
    <>
      <TlsSteps phoneSecret={phoneSecret} setPhoneSecret={setPhoneSecret} />
      <Eavesdropper phoneSecret={phoneSecret} />
    </>
  );
}

function TlsSteps({ phoneSecret, setPhoneSecret }: { phoneSecret: number; setPhoneSecret: (n: number) => void }) {
  const t = useT();
  const [at, setAt] = useState(0);
  const k = agree(phoneSecret);
  const shown = TLS_STEPS.slice(0, at);
  const current = TLS_STEPS[at - 1]?.id ?? null;
  const locked = at >= 2;

  return (
    <>
      <div className="connection-frame">
        <svg viewBox="0 0 480 490" className="connection-seq" role="img" aria-label={t({ en: "TLS handshake diagram", ja: "TLSのあいさつの図" })}>
          {(["phone", "server"] as const).map((side) => (
            <g key={side}>
              <rect x={X[side] - 78} y={8} width={156} height={54} rx={10} className={`connection-host ${side}`} />
              <text x={X[side]} y={32} textAnchor="middle" className="connection-host-name">
                {side === "phone" ? t({ en: "Phone", ja: "スマホ" }) : t({ en: "Server", ja: "サーバー" })}
              </text>
              <text x={X[side]} y={52} textAnchor="middle" className="connection-host-ip">
                {side === "phone" ? TRIP.phoneIp : `${TRIP.serverIp}:${TRIP.serverPort}`}
              </text>
              <line x1={X[side]} x2={X[side]} y1={70} y2={482} className="connection-life" />
            </g>
          ))}
          <g className={locked ? "connection-lockline on" : "connection-lockline"}>
            <motion.line x1={X.phone} x2={X.server} y1={LOCK_Y} y2={LOCK_Y} initial={false} animate={{ opacity: locked ? 1 : 0 }} />
            <motion.text x={240} y={LOCK_Y + 14} textAnchor="middle" initial={false} animate={{ opacity: locked ? 1 : 0 }}>
              {t({ en: "encrypted below this line", ja: "この線より下は暗号化" })}
            </motion.text>
          </g>

          {at === 0 && (
            <text x={240} y={220} textAnchor="middle" className="connection-hint-text">
              {t({ en: "Press Next step to send the ClientHello", ja: "「次へ」で ClientHello を送ります" })}
            </text>
          )}
          {shown.map((s, i) => {
            const y = rowY(i);
            const latest = i === at - 1;
            const d = t(detail(s.id, k));
            if (!s.from)
              return (
                <motion.g key={s.id} className="connection-check" initial={latest ? { opacity: 0 } : false} animate={{ opacity: 1 }}>
                  <rect x={X.phone - 2} y={y - 14} width={196} height={28} rx={14} />
                  <text x={X.phone + 96} y={y + 5} textAnchor="middle">{`✓ ${d}`}</text>
                </motion.g>
              );
            const x1 = X[s.from];
            const x2 = X[s.from === "phone" ? "server" : "phone"];
            return (
              <g key={s.id} className={`connection-msg ${s.from}`}>
                <motion.line
                  x1={x1}
                  x2={x2}
                  y1={y}
                  y2={y + 18}
                  initial={latest ? { pathLength: 0 } : false}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.6 }}
                  markerEnd={`url(#connection-tls-${s.from})`}
                />
                <motion.g initial={latest ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ delay: latest ? 0.3 : 0 }}>
                  <text x={240} y={y - 6} textAnchor="middle" className="connection-flag small">
                    {(s.encrypted ? "🔒 " : "") + s.messages.join(" + ")}
                  </text>
                  <text x={240} y={y + 36} textAnchor="middle" className="connection-nums">
                    {d}
                  </text>
                </motion.g>
              </g>
            );
          })}
          <defs>
            {(["phone", "server"] as const).map((side) => (
              <marker key={side} id={`connection-tls-${side}`} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={7} markerHeight={7} orient="auto">
                <path d="M0,0 L10,5 L0,10 z" className={`connection-head ${side}`} />
              </marker>
            ))}
          </defs>
        </svg>
      </div>
      <p className="connection-caption" aria-live="polite">
        {t(caption(current, k))}
      </p>
      <div className="controls">
        <button type="button" className="btn primary" onClick={() => setAt(at + 1)} disabled={at === TLS_STEPS.length}>
          <T en="Next step" ja="次へ" />
        </button>
        <button type="button" className="btn" onClick={() => setAt(0)} disabled={at === 0}>
          <T en="Reset" ja="最初から" />
        </button>
      </div>

      <KeyMath k={k} phoneSecret={phoneSecret} setPhoneSecret={setPhoneSecret} />
    </>
  );
}

function KeyMath({ k, phoneSecret, setPhoneSecret }: { k: KeyAgreement; phoneSecret: number; setPhoneSecret: (n: number) => void }) {
  const { g, p, serverSecret } = DH;
  return (
    <div className="connection-keys">
      <div className="connection-key-col phone">
        <b>
          <T en="Phone" ja="スマホ" />
        </b>
        <label className="connection-slider">
          <T en="Secret" ja="秘密の数" />
          <input type="range" min={2} max={21} value={phoneSecret} onChange={(e) => setPhoneSecret(Number(e.target.value))} />
          <span className="mono">{phoneSecret}</span>
        </label>
        <span>
          <T en="sends" ja="送る数" /> <code>{`${g}^${phoneSecret} mod ${p} = ${k.phonePublic}`}</code>
        </span>
        <span>
          <T en="computes" ja="計算する鍵" /> <code>{`${k.serverPublic}^${phoneSecret} mod ${p} = `}</code>
          <b className="connection-key">{k.phoneKey}</b>
        </span>
      </div>
      <div className="connection-key-col spy">
        <b>
          <T en="Eavesdropper" ja="盗み見る人" />
        </b>
        <span>
          <T en="sees" ja="見える数" /> <code>{k.phonePublic}</code> <T en="and" ja="と" /> <code>{k.serverPublic}</code>
        </span>
        <span>
          <T en="never sees either secret or the key" ja="秘密の数も鍵も、一度も見えない" />
        </span>
      </div>
      <div className="connection-key-col server">
        <b>
          <T en="Server" ja="サーバー" />
        </b>
        <span>
          <T en="Secret" ja="秘密の数" /> <span className="mono">{serverSecret}</span> <T en="(never sent)" ja="（送らない）" />
        </span>
        <span>
          <T en="sends" ja="送る数" /> <code>{`${g}^${serverSecret} mod ${p} = ${k.serverPublic}`}</code>
        </span>
        <span>
          <T en="computes" ja="計算する鍵" /> <code>{`${k.phonePublic}^${serverSecret} mod ${p} = `}</code>
          <b className="connection-key">{k.serverKey}</b>
        </span>
      </div>
    </div>
  );
}

const DEFAULT_MESSAGE = `GET ${TRIP.path} HTTP/1.1\nHost: ${TRIP.host}\nCookie: session=8c41f0`;

function Eavesdropper({ phoneSecret }: { phoneSecret: number }) {
  const t = useT();
  const [tls, setTls] = useState(true);
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const key = agree(phoneSecret).phoneKey;
  const bytes = useMemo(() => new TextEncoder().encode(message), [message]);
  const secret = useMemo(() => toyCipher(bytes, key), [bytes, key]);
  const port = tls ? TRIP.serverPort : 80;

  return (
    <div className="connection-spy">
      <div className="connection-pills" role="radiogroup" aria-label={t({ en: "Encryption", ja: "暗号化" })}>
        <button type="button" role="radio" aria-checked={tls} className={tls ? "connection-pill on" : "connection-pill"} onClick={() => setTls(true)}>
          🔒 <T en="HTTPS, with TLS" ja="HTTPS（TLSあり）" />
        </button>
        <button type="button" role="radio" aria-checked={!tls} className={!tls ? "connection-pill on bad" : "connection-pill"} onClick={() => setTls(false)}>
          <T en="HTTP, no TLS" ja="HTTP（TLSなし）" />
        </button>
      </div>
      <label className="connection-msg-input">
        <span>
          <T en="What the phone sends (edit it)" ja="スマホが送る中身（書きかえられます）" />
        </span>
        <textarea value={message} rows={3} spellCheck={false} onChange={(e) => setMessage(e.target.value)} />
      </label>
      <div className={tls ? "connection-capture" : "connection-capture open"}>
        <div className="connection-capture-title">
          📡 <T en="What someone on the same Wi-Fi captures" ja="同じWi-Fiにいるだれかが拾ったもの" />
        </div>
        <div className="mono connection-capture-addr">{`${TRIP.phoneIp} → ${TRIP.serverIp}:${port}`}</div>
        {tls ? (
          <>
            <div className="connection-capture-note">
              <T
                en={`Still visible: the addresses, the port, the name ${TRIP.host} from ClientHello, and the size of the data. Each byte below went through a toy cipher made for this demo, with key ${key}.`}
                ja={`暗号化しても見えるもの：アドレス、ポート、ClientHello にある名前 ${TRIP.host}、データの大きさ。下のバイトは、この図のためにつくったおもちゃの暗号に、鍵 ${key} を使って通したものです。`}
              />
            </div>
            <div className="connection-hex mono">
              {[...secret].map((b, i) => (
                <motion.span key={`${i}-${b}`} initial={{ opacity: 0.2 }} animate={{ opacity: 1 }}>
                  {hex(b)}
                </motion.span>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="connection-capture-note bad">
              <T en="Everything is readable, including the cookie that keeps you logged in." ja="すべて読めます。ログインを保つクッキー（Cookie）まで丸見えです。" />
            </div>
            <pre className="connection-plain">{message}</pre>
          </>
        )}
      </div>
    </div>
  );
}
