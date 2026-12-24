import { useState } from "react";
import { ThreeView } from "../../../components/ThreeView";
import { Stage, useTicker } from "../../../components/ui";
import { useT, type Bi } from "../../../i18n";
import { START_BALANCE, TICK_MS, canPay, canRetry, ledgerAt, opId, pay, phoneAt, retry, settled, type Phone, type Scenario } from "./payment";
import { PAYMENT_RATIO, PAYMENT_VIEW, buildPayment, type PaymentState } from "./paymentScene";
import { useSceneBox, type Layout } from "./sceneBox";

const BUILD: Readonly<Record<Layout, ReturnType<typeof buildPayment>>> = { wide: buildPayment("wide"), tall: buildPayment("tall") };

const PHONE_TEXT: Readonly<Record<Phone, Bi>> = {
  idle: { en: "Ready to pay", ja: "支払いの準備ができています" },
  waiting: { en: "Waiting for the server's reply…", ja: "サーバーの応答を待っています…" },
  timedOut: { en: "No reply before the timeout. The phone can't tell whether the payment went through.", ja: "タイムアウトまでに応答がありません。支払いが済んだのかどうか、スマートフォンにはわかりません。" },
  paid: { en: "Says the payment went through.", ja: "「支払い完了」と表示されています。" },
};

export default function PaymentStage() {
  const t = useT();
  const [useId, setUseId] = useState(false);
  const [weak, setWeak] = useState(true);
  const [scenario, setScenario] = useState<Scenario>({ useId: false, attempts: [] });
  const [tick, setTick] = useState(0);
  useTicker(!settled(scenario, tick), TICK_MS, () => setTick((n) => n + 1));
  const box = useSceneBox(PAYMENT_RATIO);

  const reset = (id: boolean) => {
    setScenario({ useId: id, attempts: [] });
    setTick(0);
  };
  const ledger = ledgerAt(scenario, tick);
  const phone = phoneAt(scenario, tick);
  const payments = new Set(scenario.attempts.map((a) => a.payment)).size;
  const state: PaymentState = { scenario, tick };

  return (
    <Stage
      title={{ en: "A payment that times out", ja: "タイムアウトした支払い" }}
      hint={{
        en: "Press Pay $11. The reply gets lost on a weak signal, so the phone times out. Press Try again and watch Money moved. Then check Send an operation ID, which starts over, and do the same.",
        ja: "「$11を払う」を押しましょう。電波が弱く応答が消えるので、スマートフォンはタイムアウトします。「もう一度」を押して、「動いたお金」を見てください。次に「操作IDを送る」にチェックを入れると最初からになるので、同じことをしてみましょう。",
      }}
    >
      <div ref={box.ref}>
        <ThreeView
          key={box.layout}
          build={BUILD[box.layout]}
          state={state}
          view={PAYMENT_VIEW[box.layout]}
          height={box.height}
          orbit={false}
          label={{
            en: "3D view: a phone sends a payment through an app server to a database. Next to the database are two stacks of coins, your account and the shop's.",
            ja: "3Dの図。スマートフォンが、アプリサーバーを通してデータベースに支払いを送ります。データベースの隣に、あなたの口座とお店の口座の2つのコインの山があります。",
          }}
        />
      </div>

      <div className="controls">
        <label className="future-check">
          <input type="checkbox" checked={useId} onChange={(e) => (setUseId(e.target.checked), reset(e.target.checked))} />
          {t({ en: "Send an operation ID", ja: "操作IDを送る" })}
        </label>
        <label className="future-check">
          <input type="checkbox" checked={weak} onChange={(e) => setWeak(e.target.checked)} />
          {t({ en: "Weak signal: lose the first reply", ja: "電波が弱い：最初の応答が消える" })}
        </label>
      </div>
      <div className="controls">
        <button type="button" className="btn primary" disabled={!canPay(scenario, tick)} onClick={() => setScenario(pay(scenario, tick, weak))}>
          {t({ en: "Pay $11", ja: "$11を払う" })}
        </button>
        <button type="button" className="btn" disabled={!canRetry(scenario, tick)} onClick={() => setScenario(retry(scenario, tick))}>
          {t({ en: "Try again", ja: "もう一度" })}
        </button>
        <button type="button" className="btn" onClick={() => reset(useId)}>
          {t({ en: "Start over", ja: "最初から" })}
        </button>
      </div>

      <div className="future-ledger" aria-live="polite">
        <div>
          <span className="future-key">{t({ en: "Phone", ja: "スマートフォン" })}</span> {t(PHONE_TEXT[phone])}
        </div>
        <div>
          <span className="future-key">{t({ en: "Your account", ja: "あなたの口座" })}</span> ${ledger.payer}
          <span className="future-sep" />
          <span className="future-key">{t({ en: "Shop's account", ja: "お店の口座" })}</span> ${ledger.payee}
        </div>
        <div>
          <span className="future-key">{t({ en: "Payments made", ja: "支払った回数" })}</span> {payments}
          <span className="future-sep" />
          <span className="future-key">{t({ en: "Money moved", ja: "動いたお金" })}</span> ${START_BALANCE - ledger.payer}
          {START_BALANCE - ledger.payer > payments * 11 && (
            <strong className="future-bad"> {t({ en: "More than you paid for", ja: "払ったつもりより多い" })}</strong>
          )}
        </div>
        <div>
          <span className="future-key">{t({ en: "Requests table", ja: "requestsテーブル" })}</span>{" "}
          {!useId
            ? t({ en: "none, so the database can't tell a retry from a new payment", ja: "なし。データベースには、やり直しと新しい支払いの区別がつきません" })
            : ledger.seen.length === 0
              ? t({ en: "empty", ja: "空" })
              : ledger.seen.map((n) => <code key={n} className="future-id">{opId(n)}</code>)}
        </div>
      </div>
      <p className="future-note">
        {t(
          scenario.useId
            ? {
                en: "When a retry arrives with an operation ID that the database has already saved, the database aborts the retry's transaction and no money moves. The server answers the retry with the saved result of the first attempt, so the phone shows that the payment went through.",
                ja: "やり直しが、データベースに保存ずみの操作IDを持ってくると、データベースはそのトランザクションをアボートし、お金は動きません。サーバーは最初の試みで保存した結果をやり直しへの応答として返すので、スマートフォンには支払い完了と表示されます。",
              }
            : {
                en: "The database runs the transfer as one transaction, as in the transactions lesson. That keeps the two balances in step, but it can't stop a second transaction that the retry starts.",
                ja: "データベースは送金を1つのトランザクションとして実行します（「トランザクション」のレッスン）。2つの残高のつじつまは合いますが、やり直しが始める2つ目のトランザクションは止められません。",
              },
        )}
      </p>
    </Stage>
  );
}
