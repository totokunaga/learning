import { useState } from "react";
import { motion } from "motion/react";
import { useTicker } from "../../../components/ui";
import { T, useT } from "../../../i18n";
import { RESUME_COUNTS, rename, type Storage } from "./renaming";

const MAX_CARDS = 50;
const fmt = (n: number) => n.toLocaleString("en-US");
const OLD = { en: "Acme", ja: "アクメ社" };
const NEW = { en: "Acme Robotics", ja: "アクメ・ロボティクス社" };

export function Rename() {
  const t = useT();
  const [storage, setStorage] = useState<Storage>("copies");
  const [resumes, setResumes] = useState<(typeof RESUME_COUNTS)[number]>(1_000);
  const [crash, setCrash] = useState(false);
  const [progress, setProgress] = useState(0);
  const [running, setRunning] = useState(false);

  const plan = rename(storage, resumes);
  const stopAt = crash ? 0.5 : 1;
  useTicker(running, 40, () => {
    const next = Math.min(stopAt, progress + 1 / 60);
    setProgress(next);
    if (next >= stopAt) setRunning(false);
  });

  const done = storage === "copies" ? Math.floor(plan.writes * progress) : progress >= 0.5 ? 1 : 0;
  const now = rename(storage, resumes, done);
  const reset = () => {
    setProgress(0);
    setRunning(false);
  };
  const cards = Math.min(MAX_CARDS, resumes);
  const perCard = resumes / cards;
  const renamed = (i: number) => (storage === "copies" ? (i + 1) * perCard <= done : done >= 1);
  const finished = !running && progress > 0;

  return (
    <>
      <div className="dm-pills" role="radiogroup" aria-label={t({ en: "How résumés store the organization", ja: "履歴書が組織をどう保存するか" })}>
        <button type="button" role="radio" aria-checked={storage === "copies"} className={storage === "copies" ? "dm-pill on" : "dm-pill"} onClick={() => (setStorage("copies"), reset())}>
          <T en="A copy of the name in every résumé" ja="名前のコピーを履歴書ごとに持つ" />
        </button>
        <button type="button" role="radio" aria-checked={storage === "ids"} className={storage === "ids" ? "dm-pill on" : "dm-pill"} onClick={() => (setStorage("ids"), reset())}>
          <T en="An id in every résumé, the name in one row" ja="履歴書にはidだけ、名前は1つの行に" />
        </button>
      </div>
      <div className="dm-pills" role="radiogroup" aria-label={t({ en: "Résumés that mention Acme", ja: "アクメ社が書かれた履歴書の数" })}>
        <span className="dm-pills-label">
          <T en="Résumés that mention Acme" ja="アクメ社が書かれた履歴書" />
        </span>
        {RESUME_COUNTS.map((n) => (
          <button key={n} type="button" role="radio" aria-checked={resumes === n} className={resumes === n ? "dm-pill on" : "dm-pill"} onClick={() => (setResumes(n), reset())}>
            {fmt(n)}
          </button>
        ))}
      </div>
      {storage === "ids" && (
        <div className="dm-org-row">
          <span className="mono">{"orgs"}</span>
          <span className="mono">id = 1</span>
          <motion.b key={String(done >= 1)} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className={done >= 1 ? "dm-new" : undefined}>
            {t(done >= 1 ? NEW : OLD)}
          </motion.b>
        </div>
      )}
      <div className="dm-cards" role="img" aria-label={t({ en: `${cards} résumé cards, ${now.stale > 0 && finished ? "some showing the old name" : "all agreeing"}`, ja: `${cards}枚の履歴書カード。${now.stale > 0 && finished ? "古い名前のままのものがある" : "すべて同じ名前"}` })}>
        {Array.from({ length: cards }, (_, i) => {
          const isNew = renamed(i);
          const stale = finished && !isNew && storage === "copies" && crash;
          return (
            <motion.div key={i} className={isNew ? "dm-card new" : stale ? "dm-card stale" : "dm-card"} animate={{ rotateY: isNew ? 360 : 0 }} transition={{ duration: 0.35 }}>
              {storage === "ids" ? <span className="mono dm-id">#1</span> : null}
              <span>{t(isNew ? NEW : OLD)}</span>
            </motion.div>
          );
        })}
      </div>
      <p className="dm-note">{t({ en: `Each card stands for ${fmt(perCard)} résumé${perCard === 1 ? "" : "s"}.`, ja: `カード1枚が、履歴書${fmt(perCard)}件を表します。` })}</p>
      <div className="controls">
        <button type="button" className="btn primary" disabled={running || progress > 0} onClick={() => setRunning(true)}>
          <T en="Rename Acme to Acme Robotics" ja="アクメ社の名前をアクメ・ロボティクス社に変える" />
        </button>
        <label className="dm-check">
          <input type="checkbox" checked={crash} onChange={(e) => (setCrash(e.target.checked), reset())} />
          <T en="The server crashes halfway" ja="途中でサーバーが落ちる" />
        </label>
        <button type="button" className="btn" onClick={reset}>
          <T en="Reset" ja="リセット" />
        </button>
      </div>
      <div className="dm-readout" aria-live="polite">
        <span>
          <T en="Writes needed" ja="必要な書き込み" /> <b className="mono">{fmt(plan.writes)}</b>
        </span>
        <span>
          <T en="Writes done" ja="終わった書き込み" /> <b className="mono">{fmt(done)}</b>
        </span>
        <span>
          <T en="Records with the old name" ja="古い名前のままのレコード" /> <b className={now.stale > 0 && finished ? "mono dm-bad" : "mono"}>{fmt(progress > 0 ? now.stale : 0)}</b>
        </span>
      </div>
      <p className="dm-caption">
        {storage === "copies"
          ? t({
              en: "Every copy is one more write, and a crash halfway leaves résumés that disagree about the name. Someone has to find and fix them.",
              ja: "コピー1つごとに書き込みが1回増えます。途中で落ちると、名前の食いちがう履歴書が残ります。だれかがそれを探して直さなければなりません。",
            })
          : t({
              en: "One write renames Acme everywhere, because every résumé looks the name up by id when it is read. The price is a join on every read.",
              ja: "書き込み1回で、どこでもアクメ社の名前が変わります。どの履歴書も、読むときにidで名前を探すからです。そのかわり、読むたびに結合が必要です。",
            })}
      </p>
    </>
  );
}
