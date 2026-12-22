import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTicker } from "../../components/ui";
import { T, useT, type Bi } from "../../i18n";
import { TRIP } from "../shared/trip";
import { DnsMap } from "./DnsMap";
import { resolve, STEPS, TTL, type StepId } from "./resolve";

/** What each message means, in words. */
export const SAYS: Readonly<Record<StepId, Bi>> = {
  "phone-asks": {
    en: `The phone checks its own cache and finds nothing. It asks its resolver at ${TRIP.resolverIp} for the A record of ${TRIP.host}, the record that holds an IPv4 address. The phone learned the resolver's address from the router when it joined the Wi-Fi.`,
    ja: `スマホは自分のキャッシュを調べますが、何もありません。そこで ${TRIP.resolverIp} にあるリゾルバーに、${TRIP.host} の A レコード（IPv4アドレスが書かれたレコード）をたずねます。リゾルバーのアドレスは、Wi-Fiにつないだときにルーターから教わったものです。`,
  },
  "ask-root": {
    en: "The resolver has nothing saved for this name either, so it starts at the top of the tree and asks a root server.",
    ja: "リゾルバーにも、この名前について保存したものがありません。そこで木のいちばん上から始めて、ルートサーバーにたずねます。",
  },
  "root-refers": {
    en: "The root server does not know the address. It does know which servers run .com, so it sends back a referral that says to ask the .com servers, such as a.gtld-servers.net.",
    ja: "ルートサーバーはアドレスを知りません。知っているのは .com を受けもつサーバーなので、「.com のサーバー（a.gtld-servers.net など）に聞いて」という紹介を返します。",
  },
  "ask-tld": {
    en: "The resolver asks a .com server the same question.",
    ja: "リゾルバーは、.com のサーバーに同じ質問をします。",
  },
  "tld-refers": {
    en: "The .com server does not know the address either. It knows which servers hold the records for example.com, and refers the resolver to them.",
    ja: ".com のサーバーもアドレスを知りません。知っているのは example.com のレコードをもつサーバーなので、そこを紹介します。",
  },
  "ask-auth": {
    en: "The resolver asks example.com's authoritative server, the server that holds the records for example.com.",
    ja: "リゾルバーは、example.com のレコードをもつ権威サーバーにたずねます。",
  },
  "auth-answers": {
    en: `The authoritative server has the answer, ${TRIP.serverIp}. It adds a TTL of ${TTL.answer}, so a resolver or a phone may save this answer for ${TTL.answer} seconds.`,
    ja: `権威サーバーは答え ${TRIP.serverIp} をもっています。TTL ${TTL.answer} をつけるので、この答えは${TTL.answer}秒のあいだ保存してかまいません。`,
  },
  "resolver-answers": {
    en: "The resolver saves the answer and sends it to the phone. The phone sent one question and got one answer. The resolver did all the rest.",
    ja: "リゾルバーは答えを保存して、スマホに送ります。スマホがしたのは、1回たずねて1回答えをもらうことだけです。残りはすべてリゾルバーがしました。",
  },
  "resolver-answers-from-cache": {
    en: "The resolver still has the answer saved, so it replies at once without asking any other server.",
    ja: "リゾルバーには答えがまだ保存されているので、ほかのサーバーには何も聞かずに、すぐに返事をします。",
  },
};

const COLD = resolve({}, 0).steps;

/** The full name, www.example.com. with its final dot, split into the label each server reads. */
const LABELS: readonly { text: string; zone: "root" | "tld" | "auth" | "host" }[] = [
  { text: "www.", zone: "host" },
  { text: "example.", zone: "auth" },
  { text: "com", zone: "tld" },
  { text: ".", zone: "root" },
];

export function WalkTheTree() {
  const t = useT();
  const [i, setI] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const id = COLD[i];
  const step = id ? STEPS[id] : null;
  const done = i === COLD.length - 1;

  const next = () => setI((x) => Math.min(x + 1, COLD.length - 1));
  useTicker(playing, 1600, () => (done ? setPlaying(false) : next()));
  const play = () => {
    if (playing) return setPlaying(false);
    setI((x) => (x >= COLD.length - 1 ? 0 : x + 1));
    setPlaying(true);
  };

  const server = step && ([step.from, step.to].find((n) => n === "root" || n === "tld" || n === "auth") ?? null);
  const litZones = new Set<string>(done ? ["host", "auth", "tld", "root"] : server ? [server] : []);

  return (
    <>
      <div className="dns-name mono" aria-label={t({ en: "The name, read from right to left", ja: "右から左へ読む名前" })}>
        {LABELS.map((l) => (
          <span key={l.zone} className={litZones.has(l.zone) ? `dns-label ${l.zone} on` : `dns-label ${l.zone}`}>
            {l.text}
          </span>
        ))}
        <span className="dns-name-note">
          <T en="← read this way" ja="← この向きに読む" />
        </span>
      </div>

      <DnsMap step={step} run={i} lit={done ? ["phone"] : []} />

      <div className="dns-card" aria-live="polite">
        <div className="dns-card-head">
          <span className="dns-count mono">{i < 0 ? `0 / ${COLD.length}` : `${i + 1} / ${COLD.length}`}</span>
          {step && <code className={`dns-record ${step.kind}`}>{step.record}</code>}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={i}
            className="dns-says"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {id ? (
              t(SAYS[id])
            ) : (
              <T
                en={`The phone needs the IP address of ${TRIP.host}. Press Play or Step to follow the question.`}
                ja={`スマホには ${TRIP.host} のIPアドレスが必要です。再生かステップを押して、質問のゆくえを追ってみましょう。`}
              />
            )}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="controls">
        <button type="button" className="btn primary" onClick={play}>
          {playing ? <T en="⏸ Pause" ja="⏸ 一時停止" /> : <T en="▶ Play" ja="▶ 再生" />}
        </button>
        <button type="button" className="btn" onClick={next} disabled={done || playing}>
          <T en="Step" ja="ステップ" />
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setPlaying(false);
            setI(-1);
          }}
          disabled={i < 0}
        >
          <T en="Reset" ja="リセット" />
        </button>
      </div>
    </>
  );
}
