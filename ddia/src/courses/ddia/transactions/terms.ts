import type { Bi } from "../../../i18n";

/** Glossary entries for terms this lesson's group uses before the lesson that explains them. */
export const terms = {
  transactions_twoPhaseCommit: {
    en: "A protocol that makes several machines either all commit one transaction or all abort it. A coordinator first asks every machine whether it can commit, then tells all of them the outcome.",
    ja: "1つのトランザクションを、何台ものマシンが全部そろってコミットするか、全部そろってアボートするかにする手順です。コーディネーター（調整役）がまず全マシンにコミットできるかをたずね、そのあと結果を全員に伝えます。",
  },
} satisfies Record<string, Bi>;
