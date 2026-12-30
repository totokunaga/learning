import { useState } from "react";
import { Choice, Readout, Slider, Stats } from "../../../components/viz";
import { T, type Bi } from "../../../i18n";
import { gpus, memory, METHODS, MODELS, RECIPES, stepsOf, total, type Method, type ModelId, type Role, type StepId } from "./methods";

const METHOD_NAMES: Readonly<Record<Method, Bi>> = { ppo: { en: "RLHF with PPO", ja: "PPOによるRLHF" }, dpo: { en: "DPO", ja: "DPO" }, grpo: { en: "GRPO", ja: "GRPO" } };
const MODEL_NAMES: Readonly<Record<ModelId, Bi>> = {
  policy: { en: "policy", ja: "方策" },
  reference: { en: "reference model", ja: "参照モデル" },
  reward: { en: "reward model", ja: "報酬モデル" },
  critic: { en: "critic", ja: "クリティック" },
};
const ROLE_NAMES: Readonly<Record<Role, Bi>> = {
  trains: { en: "trains", ja: "学習する" },
  frozen: { en: "frozen", ja: "凍結" },
  program: { en: "a program", ja: "プログラム" },
  none: { en: "not needed", ja: "いらない" },
};
const STEP_NAMES: Readonly<Record<StepId, Bi>> = {
  sample: { en: "Sample answers from the current policy.", ja: "今の方策から答えをサンプリングする。" },
  score: { en: "Score each answer with the reward model.", ja: "報酬モデルで、それぞれの答えを採点する。" },
  check: { en: "Check each answer with a program, such as running its tests.", ja: "テストを実行するなどして、プログラムでそれぞれの答えを確かめる。" },
  value: { en: "Let the critic estimate the value at each token, and turn rewards into advantages.", ja: "クリティックに各トークンでの価値を推定させ、報酬をアドバンテージに変える。" },
  pairs: { en: "Take a chosen and a rejected answer from a fixed set of labeled pairs.", ja: "ラベルつきの組を集めた決まったデータから、選ばれた答えと選ばれなかった答えを取り出す。" },
  logprobs: { en: "Compute both answers' log-probabilities under the policy and the reference.", ja: "2つの答えの対数確率を、方策と参照モデルで計算する。" },
  group: { en: "Compare each answer with its group of answers to the same prompt: (reward − mean) / std.", ja: "同じプロンプトへの答えのグループと比べる：（報酬 − 平均）/ 標準偏差。" },
  update: { en: "Update the policy, staying close to the reference.", ja: "参照モデルから離れすぎないように、方策を更新する。" },
  updateCritic: { en: "Update the critic toward the rewards it saw.", ja: "見た報酬に近づくように、クリティックを更新する。" },
};
type Scorer = "model" | "program";
const SCORERS: Readonly<Record<Scorer, Bi>> = { model: { en: "a reward model", ja: "報酬モデル" }, program: { en: "a checking program", ja: "確かめるプログラム" } };

export function MethodsStage() {
  const [method, setMethod] = useState<Method>("ppo");
  const [billions, setBillions] = useState(7);
  const [scorer, setScorer] = useState<Scorer>("model");
  const verifier = method === "grpo" && scorer === "program";
  const gb = memory(method, billions, verifier);
  const recipe = RECIPES[method];
  const roleOf = (m: ModelId): Role => (verifier && m === "reward" ? "program" : recipe.roles[m]);
  const sum = total(gb);
  /** The other methods, with GRPO scored the way it was last set, and named so. */
  const others = METHODS.filter((m) => m !== method).map((m) => ({
    name: m === "grpo" ? { en: `GRPO with ${SCORERS[scorer].en}`, ja: `${SCORERS[scorer].ja}で採点するGRPO` } : { en: m.toUpperCase(), ja: m.toUpperCase() },
    gb: total(memory(m, billions, m === "grpo" && scorer === "program")),
  }));
  const inMemory = MODELS.filter((m) => gb[m] > 0).length;

  return (
    <div>
      <Choice label={{ en: "Method", ja: "方法" }} options={METHOD_NAMES} value={method} onChange={setMethod} />
      {method === "grpo" && <Choice label={{ en: "Answers scored by", ja: "答えを採点するもの" }} options={SCORERS} value={scorer} onChange={setScorer} />}
      <Slider label={{ en: "Parameters of each model, in billions", ja: "各モデルのパラメータ数（10億単位）" }} value={billions} min={1} max={70} step={1} onChange={setBillions} />
      <div className="pr-models">
        {MODELS.map((m) => {
          const role = roleOf(m);
          return (
            <div key={m} className={`pr-model ${role}`}>
              <b>
                <T en={MODEL_NAMES[m].en} ja={MODEL_NAMES[m].ja} />
              </b>
              <span className="pr-role">
                <T en={ROLE_NAMES[role].en} ja={ROLE_NAMES[role].ja} />
              </span>
              <span className="pr-gb">{gb[m] ? `${gb[m].toLocaleString("en-US")} GB` : "0 GB"}</span>
            </div>
          );
        })}
      </div>
      <ol className="pr-steps">
        {stepsOf(method, verifier).map((s) => (
          <li key={s}>
            <T en={STEP_NAMES[s].en} ja={STEP_NAMES[s].ja} />
          </li>
        ))}
      </ol>
      <Stats
        items={[
          { name: { en: "weights and optimizer state", ja: "重みとオプティマイザの状態" }, value: `${sum.toLocaleString("en-US")} GB` },
          { name: { en: "80 GB GPUs just to hold them", ja: "置くだけで必要な80 GBのGPU" }, value: String(gpus(sum)) },
          { name: { en: "models in memory", ja: "メモリに置くモデル" }, value: String(inMemory) },
          { name: { en: "samples while training", ja: "学習中のサンプリング" }, value: recipe.samples ? <T en="yes" ja="する" /> : <T en="no" ja="しない" /> },
        ]}
      />
      <Readout>
        {method === "ppo" ? (
          <T
            en={`PPO keeps four models. Two of them train, the policy and a critic as large as the policy, and each trained parameter costs 16 bytes. At ${billions}B that is ${sum.toLocaleString("en-US")} GB before any activations, against ${others.map((o) => `${o.gb.toLocaleString("en-US")} GB for ${o.name.en}`).join(" and ")}.`}
            ja={`PPOは4つのモデルを保持します。そのうち学習するのは、方策と、方策と同じ大きさのクリティックの2つで、学習するパラメータには1つあたり16バイトが必要です。${billions}Bなら、アクティベーションを数える前で${sum.toLocaleString("en-US")} GBです。一方、${others.map((o) => `${o.name.ja}は${o.gb.toLocaleString("en-US")} GB`).join("、")}です。`}
          />
        ) : method === "dpo" ? (
          <T
            en={`DPO needs no reward model and no critic, and it never samples during training. It reads fixed pairs. Only the policy trains, so ${billions}B takes ${sum.toLocaleString("en-US")} GB. The price is that it never sees its own new answers.`}
            ja={`DPOには報酬モデルもクリティックもいらず、学習中にサンプリングもしません。決まった組を読むだけです。学習するのは方策だけなので、${billions}Bで${sum.toLocaleString("en-US")} GBです。その代わり、自分が新しく書いた答えを見ることはありません。`}
          />
        ) : (
          <T
            en={`GRPO drops the critic. The group's mean reward is its baseline. It still samples and scores, ${verifier ? "here with a program that checks the answer, which has no weights at all" : "here with a frozen reward model"}. At ${billions}B it holds ${sum.toLocaleString("en-US")} GB.`}
            ja={`GRPOはクリティックを使わず、グループの平均報酬をベースラインにします。サンプリングと採点はこれまでどおり行います。${verifier ? "ここでは答えを確かめるプログラムで採点するので、採点役には重みがまったくありません" : "ここでは凍結した報酬モデルで採点します"}。${billions}Bで${sum.toLocaleString("en-US")} GBです。`}
          />
        )}
      </Readout>
    </div>
  );
}
