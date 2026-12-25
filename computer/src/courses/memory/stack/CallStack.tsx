import { useState } from "react";
import { Stage, useTicker } from "../../../components/ui";
import { useT, type Bi } from "../../../i18n";
import { CodeListing } from "../layout/CodeListing";
import { describe } from "./describe";
import { CALL_SOURCE, CALL_TRACE, replay } from "./machine";
import { StackView } from "./StackView";

const SNAPS = replay(CALL_TRACE, 10);
const LAST = SNAPS.length - 1;

const START: Bi = {
  en: "The stack is empty. Press Next to run the program one step at a time.",
  ja: "スタックは空っぽです。「次へ」を押して、プログラムを1手ずつ実行しましょう。",
  fr: "La pile est vide. Appuyez sur Suivant pour exécuter le programme pas à pas.",
};

export function CallStack() {
  const t = useT();
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const snap = SNAPS[at]!;

  useTicker(playing, 1900, () => {
    const next = Math.min(at + 1, LAST);
    setAt(next);
    if (next === LAST) setPlaying(false);
  });

  const go = (to: number) => {
    setPlaying(false);
    setAt(Math.max(0, Math.min(LAST, to)));
  };

  return (
    <Stage
      title={{ en: "Call and return", ja: "呼び出しと戻り", fr: "Appel et retour" }}
      hint={{
        en: "Step through the program. Watch where the second call to square puts its frame.",
        ja: "プログラムを1手ずつ進めましょう。2回目の square の呼び出しが、フレームをどこに置くかに注目しましょう。",
        fr: "Avancez dans le programme pas à pas. Regardez où le deuxième appel à square place son cadre.",
      }}
    >
      <div className="stack-split">
        <div className="stack-code">
          <CodeListing lines={CALL_SOURCE} label={{ en: "A C program with three functions", ja: "関数が3つあるC言語のプログラム", fr: "Un programme C avec trois fonctions" }} active={snap.line} />
        </div>
        <StackView
          m={snap.m}
          event={snap.event}
          stepKey={at}
          rowH={28}
          label={{
            en: `The stack, with ${snap.m.frames.length} frames`,
            ja: `フレームが${snap.m.frames.length}個あるスタック`,
            fr: `La pile, avec ${snap.m.frames.length} cadres`,
          }}
        />
      </div>
      <p className="stack-say" aria-live="polite">
        <span className="stack-step">
          {at} / {LAST}
        </span>
        {t(snap.event ? describe(snap.event) : START)}
      </p>
      <div className="controls">
        <button className="btn" onClick={() => go(at - 1)} disabled={at === 0}>
          {t({ en: "◀ Back", ja: "◀ 戻る", fr: "◀ Retour" })}
        </button>
        <button className="btn primary" onClick={() => go(at + 1)} disabled={at === LAST}>
          {t({ en: "Next ▶", ja: "次へ ▶", fr: "Suivant ▶" })}
        </button>
        <button
          className="btn"
          onClick={() => {
            if (at === LAST) setAt(0);
            setPlaying((p) => !p);
          }}
        >
          {playing ? t({ en: "⏸ Pause", ja: "⏸ 一時停止", fr: "⏸ Pause" }) : t({ en: "⏵ Play", ja: "⏵ 再生", fr: "⏵ Lecture" })}
        </button>
        <button className="btn" onClick={() => go(0)} disabled={at === 0}>
          {t({ en: "Start over", ja: "最初から", fr: "Recommencer" })}
        </button>
      </div>
    </Stage>
  );
}
