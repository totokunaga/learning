import { useEffect, useMemo, useState } from "react";
import { Choice, Plot, Readout, Slider, Stats } from "../../../components/viz";
import { T, useLang, type Bi } from "../../../i18n";
import { rng } from "../../../lib/math";
import { Training } from "../../nlp/shared/Training";
import type { Tiny } from "../../nlp/transformer/tiny";
import { useTuned } from "../shared/useBase";
import type { World } from "../shared/world";
import { curve, exam, GROUP, passAtK, type Question, RL_ROUNDS, RLVR_STEPS, rlvrTrainer, SAMPLES, sampleQuestion } from "./passk";

type Which = "start" | "rl";
const WHICH: Readonly<Record<Which, Bi>> = {
  start: { en: "start (short SFT)", ja: "出発点（短いSFT）" },
  rl: { en: "after RL", ja: "強化学習のあと" },
};
const KINDS: Readonly<Record<Question["kind"], Bi>> = {
  color: { en: "Color questions", ja: "色の質問" },
  sound: { en: "Sound questions", ja: "鳴き声の質問" },
};
const pct = (p: number) => `${Math.round(p * 100)}%`;

type Draw = { seed: number; start: boolean[][]; rl: boolean[][] };

/** Real samples from both models, drawn a few questions at a time between frames so the page stays usable. */
function useDraw(models: { start: Tiny; rl: Tiny } | null, world: World | null, questions: readonly Question[], seed: number): Draw | null {
  const [draw, setDraw] = useState<Draw | null>(null);
  useEffect(() => {
    if (!models || !world) return;
    const out: Draw = { seed, start: [], rl: [] };
    const [a, b] = [rng(1000 * seed + 1), rng(1000 * seed + 2)];
    let timer = 0;
    const slice = () => {
      const end = performance.now() + 14;
      while (out.start.length < questions.length && performance.now() < end) {
        const q = questions[out.start.length]!;
        out.rl.push(sampleQuestion(models.rl, world, q, SAMPLES, b));
        out.start.push(sampleQuestion(models.start, world, q, SAMPLES, a));
      }
      if (out.start.length === questions.length) setDraw(out);
      else timer = window.setTimeout(slice, 0);
    };
    timer = window.setTimeout(slice, 0);
    return () => window.clearTimeout(timer);
  }, [models, world, questions, seed]);
  return draw?.seed === seed ? draw : null;
}

export function PassKStage() {
  const lang = useLang();
  const { base, model: trained, progress } = useTuned(lang, "align-rlvr", rlvrTrainer, RLVR_STEPS);
  const run = trained?.run;
  const models = useMemo(() => (run?.start && run.rl ? { start: run.start, rl: run.rl } : null), [run]);
  const questions = useMemo(() => (base ? exam(base.world) : []), [base]);
  const [seed, setSeed] = useState(1);
  const [k, setK] = useState(1);
  const [which, setWhich] = useState<Which>("start");
  const draw = useDraw(models, base?.world ?? null, questions, seed);
  if (!base || !run || !models) return <Training progress={progress} />;
  if (!draw) {
    return (
      <p className="vr-cap">
        <T en={`Drawing ${SAMPLES} answers to each question from both models…`} ja={`両方のモデルから、それぞれの質問に${SAMPLES}個ずつ答えをサンプリングしています…`} />
      </p>
    );
  }

  const [a, b] = [curve(draw.start), curve(draw.rl)];
  const at = (c: [number, number][], kk: number) => c[kk - 1]![1];
  const hits = draw[which];
  const solvedBy = (rows: boolean[][]) => rows.map((r) => r.some(Boolean));
  const [sa, sb] = [solvedBy(draw.start), solvedBy(draw.rl)];
  const gained = questions.filter((_, i) => sb[i] && !sa[i]).map((q) => q.subject);
  const lost = questions.filter((_, i) => sa[i] && !sb[i]).map((q) => q.subject);
  const groups = RL_ROUNDS * questions.length;
  const list = (xs: string[]) => xs.join(lang === "ja" ? "、" : ", ");

  return (
    <div>
      <Slider label={{ en: "Samples per question, k", ja: "1問あたりのサンプル数 k" }} value={k} min={1} max={SAMPLES} step={1} onChange={setK} />
      <Plot
        x={[1, SAMPLES]}
        y={[0, 1]}
        height={230}
        xLabel={{ en: "k, samples per question", ja: "k（1問あたりのサンプル数）" }}
        yLabel={{ en: "pass@k (at least one right)", ja: "pass@k（1つ以上正しい）" }}
        yFormat={pct}
        label={{ en: "pass@k of the start model and of the model after RL, for k from 1 to 32", ja: "出発点のモデルと強化学習のあとのモデルのpass@k（kは1から32）" }}
        series={[
          { id: "start", name: WHICH.start, tone: 1, y: a, dashed: true },
          { id: "rl", name: WHICH.rl, tone: 2, y: b },
        ]}
      >
        {(f) => (
          <g className="vr-now">
            <line x1={f.x(k)} x2={f.x(k)} y1={f.top} y2={f.bottom} />
          </g>
        )}
      </Plot>
      <Stats
        items={[
          { name: { en: "pass@1, start → after RL", ja: "pass@1（出発点 → 強化学習のあと）" }, value: `${pct(at(a, 1))} → ${pct(at(b, 1))}` },
          { name: { en: `pass@k at k = ${k}, start → after RL`, ja: `k = ${k}でのpass@k（出発点 → 強化学習のあと）` }, value: `${pct(at(a, k))} → ${pct(at(b, k))}` },
          { name: { en: `right at least once in ${SAMPLES}`, ja: `${SAMPLES}回で1回以上正解` }, value: `${sa.filter(Boolean).length} → ${sb.filter(Boolean).length} / ${questions.length}` },
          { name: { en: "RL groups with no signal", ja: "強化学習で学習信号がなかったグループ" }, value: `${run.flatGroups} / ${groups}` },
        ]}
      />
      <div className="controls">
        <Choice label={{ en: "Show the samples of", ja: "サンプルを表示するモデル" }} options={WHICH} value={which} onChange={setWhich} />
        <button type="button" className="btn" onClick={() => setSeed(seed + 1)}>
          <T en={`Draw ${SAMPLES} new samples`} ja={`${SAMPLES}個サンプリングし直す`} />
        </button>
      </div>
      <div className={`vr-exam ${which}`}>
        {(["color", "sound"] as const).map((kind) => (
          <div key={kind} className="vr-kind">
            <p className="vr-kind-name">
              <T {...KINDS[kind]} />
            </p>
            {questions.map((q, i) =>
              q.kind !== kind ? null : (
                <div key={q.subject} className="vr-q">
                  <span className="vr-subject">{q.subject}</span>
                  <span className="vr-dots" aria-label={`${hits[i]!.filter(Boolean).length} / ${SAMPLES}`}>
                    {hits[i]!.map((h, j) => (
                      <span key={j} className={h ? "vr-dot hit" : "vr-dot"} />
                    ))}
                  </span>
                  <span className="vr-count">
                    {hits[i]!.filter(Boolean).length}/{SAMPLES}
                  </span>
                  <span className="vr-pk">{pct(passAtK(SAMPLES, hits[i]!.filter(Boolean).length, k))}</span>
                </div>
              ),
            )}
          </div>
        ))}
      </div>
      <p className="vr-key">
        <T
          en={`Each row is one question, such as "${base.world.say.question(questions[0]!.subject).join(" ").replace(" ?", "?")}". A filled square is a sample that starts with the right word. An outline is a wrong one. The last column is that question's pass@${k}.`}
          ja={`1行が1つの質問で、たとえば「${base.world.say.question(questions[0]!.subject).join("")}」です。塗りつぶした四角は正しい語で始まるサンプル、枠だけの四角は間違ったサンプルです。最後の列は、その質問のpass@${k}です。`}
        />
      </p>
      <Readout>
        {k === 1 ? (
          <T
            en={`pass@1 is the share of single samples that are right. It is ${pct(at(a, 1))} for the start model and ${pct(at(b, 1))} after RL. Drag k up to see how often at least one of k samples is right.`}
            ja={`pass@1は、1回のサンプルが正しい割合です。出発点のモデルは${pct(at(a, 1))}、強化学習のあとは${pct(at(b, 1))}です。kを大きくして、k個のうち少なくとも1つが正しい確率を見てみましょう。`}
          />
        ) : gained.length === 0 ? (
          <T
            en={`At k = ${k}, the start model reaches ${pct(at(a, k))} and RL ${pct(at(b, k))}. Every question RL answered, the start model also answered at least once in ${SAMPLES} tries. In this draw, RL moved the right answers toward the first try, but it did not add a question.${lost.length ? ` It even lost ${list(lost)}.` : ""}`}
            ja={`k = ${k}では、出発点のモデルが${pct(at(a, k))}、強化学習のあとが${pct(at(b, k))}です。強化学習のあとのモデルが答えられた質問は、どれも出発点のモデルも${SAMPLES}回のうちに少なくとも1回は答えています。このサンプルでは、強化学習は正しい答えを1回目に近づけましたが、答えられる質問を増やしてはいません。${lost.length ? `${list(lost)}は、かえって答えられなくなりました。` : ""}`}
          />
        ) : (
          <T
            en={`At k = ${k}, the start model reaches ${pct(at(a, k))} and RL ${pct(at(b, k))}. RL answered ${list(gained)}, which the start model never got right in ${SAMPLES} tries. During RL, the model drew ${RL_ROUNDS * GROUP} samples of each question, so a rare right answer could turn up and be rewarded. And because all questions share the same weights, an update on one question can make the right word more likely on another.`}
            ja={`k = ${k}では、出発点のモデルが${pct(at(a, k))}、強化学習のあとが${pct(at(b, k))}です。強化学習のあとのモデルは、出発点のモデルが${SAMPLES}回で一度も正解しなかった${list(gained)}に答えました。強化学習のあいだ、モデルはそれぞれの質問の答えを${RL_ROUNDS * GROUP}個サンプリングしたので、まれな正解が現れて報酬を受けることがありました。また、すべての質問が同じ重みを共有しているので、ある質問での更新が、別の質問の正しい語を起こりやすくすることもあります。`}
          />
        )}
      </Readout>
    </div>
  );
}
