import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { T, useT, type Bi } from "../../i18n";
import { encapsulate, fieldsOf, LAYER_IDS, REQUEST, REQUEST_BYTES, scramble, type FieldKey, type LayerId } from "./layers";

const LAYER_TEXT: Record<LayerId, { name: Bi; header: Bi; trailer?: Bi; job: Bi }> = {
  http: {
    name: { en: "HTTP request", ja: "HTTPリクエスト" },
    header: { en: "HTTP request", ja: "HTTPリクエスト" },
    job: {
      en: "The request itself. Only the server reads it, and the server answers with the page.",
      ja: "リクエストそのものです。読むのはサーバーだけで、サーバーは返事としてページを送ります。",
    },
  },
  tls: {
    name: { en: "TLS", ja: "TLS" },
    header: { en: "TLS header", ja: "TLSヘッダー" },
    trailer: { en: "TLS tag", ja: "TLSタグ" },
    job: {
      en: "Encrypts the request, so nobody on the way can read it or change it. Lesson 8 shows where the key comes from.",
      ja: "リクエストを暗号化して、途中のだれにも読まれたり書きかえられたりしないようにします。鍵をどう用意するかは、レッスン8で見ます。",
    },
  },
  tcp: {
    name: { en: "TCP", ja: "TCP" },
    header: { en: "TCP header", ja: "TCPヘッダー" },
    job: {
      en: "Port numbers say which program at each end gets the data. The server takes HTTPS on port 443. The phone picked port 51234 for this connection.",
      ja: "ポート番号は、両はしのどのプログラムにデータをわたすかを表します。サーバーは、HTTPSを443番ポートで受けつけます。51234は、スマホがこの通信のために選んだ番号です。",
    },
  },
  ip: {
    name: { en: "IP", ja: "IP" },
    header: { en: "IP header", ja: "IPヘッダー" },
    job: {
      en: "The addresses of the two ends. Every router on the way reads this label to choose where the packet goes next.",
      ja: "両はしのアドレスです。途中のルーターはどれも、このラベルを読んで次の行き先を決めます。",
    },
  },
  wifi: {
    name: { en: "Wi-Fi", ja: "Wi-Fi" },
    header: { en: "Wi-Fi header", ja: "Wi-Fiヘッダー" },
    trailer: { en: "Check", ja: "チェック" },
    job: {
      en: "The hardware addresses of the phone and the router, called MAC addresses. This label covers only the hop through the air. The router throws it away and writes a new one.",
      ja: "スマホとルーターのハードウェアアドレス（MACアドレス）です。このラベルが使われるのは、電波で飛ぶ最初の1区間だけです。ルーターはこのラベルを捨てて、新しいラベルをつけ直します。",
    },
  },
};

const FIELD_NAME: Record<FieldKey, Bi> = {
  method: { en: "Method", ja: "メソッド" },
  path: { en: "Path", ja: "パス" },
  host: { en: "Host", ja: "ホスト名" },
  tlsType: { en: "Content type (23 = app data)", ja: "種類（23 = アプリのデータ）" },
  tlsLength: { en: "Length of the encrypted data", ja: "暗号化したデータの長さ" },
  tlsTag: { en: "Tamper check", ja: "改ざんチェック" },
  srcPort: { en: "Source port (the browser)", ja: "送信元ポート（ブラウザ）" },
  dstPort: { en: "Destination port (HTTPS)", ja: "宛先ポート（HTTPS）" },
  srcIp: { en: "Source IP address (phone)", ja: "送信元IPアドレス（スマホ）" },
  dstIp: { en: "Destination IP address (server)", ja: "宛先IPアドレス（サーバー）" },
  ttl: { en: "TTL (hops it has left)", ja: "TTL（あと何回中継できるか）" },
  protocol: { en: "What is inside (6 = TCP)", ja: "中身の種類（6 = TCP）" },
  ipLength: { en: "Total length in bytes", ja: "全体の長さ（バイト）" },
  dstMac: { en: "Destination MAC address (router)", ja: "宛先MACアドレス（ルーター）" },
  srcMac: { en: "Source MAC address (phone)", ja: "送信元MACアドレス（スマホ）" },
  fcs: { en: "Error check at the end", ja: "末尾の誤りチェック" },
};

const LAYERS = encapsulate(REQUEST_BYTES);
const FIELDS = fieldsOf(LAYERS);
const PLAIN = REQUEST.replace(/\r/g, "");
const LOCKED = scramble(REQUEST);

export function Envelopes() {
  const t = useT();
  /** How many wrappers sit around the request: 0 is the bare request, 4 is the whole Wi-Fi frame. */
  const [wraps, setWraps] = useState(0);
  const [open, setOpen] = useState<LayerId | null>(null);
  const on = (i: number) => i <= wraps;
  const next = LAYER_IDS[wraps + 1];
  const outer = LAYERS[wraps]!;

  const unwrap = () => {
    if (open === LAYER_IDS[wraps]) setOpen(null);
    setWraps(wraps - 1);
  };

  const box = (i: number, inside: ReactNode): ReactNode => {
    const layer = LAYERS[i]!;
    const text = LAYER_TEXT[layer.id];
    return (
      <div className={`pk-box pk-${layer.id}${on(i) ? " on" : ""}${open === layer.id ? " picked" : ""}`}>
        {on(i) && (
          <button type="button" className="pk-label" onClick={() => setOpen(open === layer.id ? null : layer.id)} aria-pressed={open === layer.id}>
            <span>{t(text.header)}</span>
            <span className="mono">{layer.header} B</span>
          </button>
        )}
        {inside}
        {on(i) && text.trailer && (
          <div className="pk-trailer">
            <span>{t(text.trailer)}</span>
            <span className="mono">{layer.trailer} B</span>
          </div>
        )}
      </div>
    );
  };

  const letter = (
    <button type="button" className={open === "http" ? "pk-letter picked" : "pk-letter"} onClick={() => setOpen(open === "http" ? null : "http")} aria-pressed={open === "http"}>
      <span className="pk-letter-head">
        <span>{wraps >= 1 ? "🔒 " : ""}{t(LAYER_TEXT.http.name)}</span>
        <span className="mono">{REQUEST_BYTES} B</span>
      </span>
      <motion.pre key={wraps >= 1 ? "locked" : "plain"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
        {wraps >= 1 ? LOCKED : PLAIN}
      </motion.pre>
    </button>
  );

  let nested: ReactNode = letter;
  for (let i = 1; i < LAYERS.length; i++) nested = box(i, nested);

  const segments: { id: LayerId; bytes: number; part: "header" | "body" | "trailer" }[] = [
    ...LAYERS.slice(1, wraps + 1).reverse().map((l) => ({ id: l.id, bytes: l.header, part: "header" as const })),
    { id: "http", bytes: REQUEST_BYTES, part: "body" },
    ...LAYERS.slice(1, wraps + 1)
      .filter((l) => l.trailer > 0)
      .map((l) => ({ id: l.id, bytes: l.trailer, part: "trailer" as const })),
  ];
  const labels = outer.size - REQUEST_BYTES;

  return (
    <div className="pk-env">
      <div className="controls pk-env-controls">
        <button type="button" className="btn primary" disabled={!next} onClick={() => setWraps(wraps + 1)}>
          {next ? t({ en: `Wrap in ${t(LAYER_TEXT[next].name)}`, ja: `${t(LAYER_TEXT[next].name)}で包む` }) : t({ en: "Ready to send", ja: "送る準備ができた" })}
        </button>
        <button type="button" className="btn" disabled={wraps === 0} onClick={unwrap}>
          <T en="Unwrap" ja="1枚はがす" />
        </button>
      </div>

      <div className="pk-nest">{nested}</div>

      <div className="pk-bar" aria-hidden>
        {segments.map((s) => (
          <motion.span
            key={`${s.id}-${s.part}`}
            layout
            className={`pk-seg pk-${s.id}`}
            style={{ flexGrow: s.bytes }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />
        ))}
      </div>
      <p className="pk-total" aria-live="polite">
        {wraps === 0
          ? t({ en: `The request alone is ${REQUEST_BYTES} bytes.`, ja: `リクエストだけなら${REQUEST_BYTES}バイトです。` })
          : t({
              en: `The whole bundle is ${outer.size} bytes. The request is ${REQUEST_BYTES} of them, and the labels are the other ${labels}, which is ${Math.round((labels / outer.size) * 100)}% of the total.`,
              ja: `全部で${outer.size}バイトです。そのうちリクエストが${REQUEST_BYTES}バイト、ラベルが${labels}バイトで、ラベルが全体の${Math.round((labels / outer.size) * 100)}%をしめます。`,
            })}
      </p>

      <AnimatePresence mode="wait">
        {open && (
          <motion.div
            key={open}
            className={`pk-fields pk-${open}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <p className="pk-job">
              <strong>
                {t(open === "http" ? LAYER_TEXT.http.name : LAYER_TEXT[open].header)}
                {t({ en: ".", ja: "。" })}
              </strong>
              {t({ en: " ", ja: "" })}
              {t(LAYER_TEXT[open].job)}
            </p>
            <dl>
              {FIELDS[open].map((f) => (
                <div key={f.key} className={f.key === "dstIp" ? "pk-field key" : "pk-field"}>
                  <dt>{t(FIELD_NAME[f.key])}</dt>
                  <dd className="mono">{f.value}</dd>
                </div>
              ))}
            </dl>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
