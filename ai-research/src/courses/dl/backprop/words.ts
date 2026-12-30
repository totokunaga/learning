import type { Bi } from "../../../i18n";
import { factor as f, num as n } from "../shared/GradientTag";
import type { Example, Progress, Run, Unit, WeightId, Weights } from "./tiny";

export const NAME: Readonly<Record<Unit, string>> = { h1: "h₁", h2: "h₂", y: "ŷ", loss: "L" };
export const WEIGHT_NAMES: Readonly<Record<WeightId, string>> = { x1h1: "x₁ → h₁", x2h1: "x₂ → h₁", x1h2: "x₁ → h₂", x2h2: "x₂ → h₂", h1y: "h₁ → ŷ", h2y: "h₂ → ŷ" };

type Say = (r: Run, w: Weights, e: Example) => Bi;
const hidden = (h: "h1" | "h2", a: WeightId, b: WeightId): { forward: Say; backward: Say } => ({
  forward: (r, w, e) => {
    const sum = `${n(e.x1)} × ${f(w[a])} + ${n(e.x2)} × ${f(w[b])} = ${n(r.sum[h])}`;
    return r.slope[h]
      ? { en: `The sum is ${sum}. It is positive, so ReLU lets it through and ${NAME[h]} = ${n(r.value[h])}.`, ja: `合計は ${sum} です。プラスなのでReLUはそのまま通し、${NAME[h]} = ${n(r.value[h])} になります。` }
      : { en: `The sum is ${sum}. It is not positive, so ReLU blocks it and ${NAME[h]} = 0.`, ja: `合計は ${sum} です。プラスではないのでReLUで止められ、${NAME[h]} = 0 になります。` };
  },
  backward: (r, w, e) => {
    const out: WeightId = h === "h1" ? "h1y" : "h2y";
    const g = `${n(r.grad.y)} × ${f(w[out])} = ${n(r.grad[h])}`;
    return r.slope[h]
      ? {
          en: `${NAME[h]} reaches ŷ through the weight ${n(w[out])}, so its gradient is ${g}. ReLU has slope 1 here. Multiply by each input to get its two weights: ${n(r.grad[h])} × ${f(e.x1)} = ${n(r.grad[a])} and ${n(r.grad[h])} × ${f(e.x2)} = ${n(r.grad[b])}.`,
          ja: `${NAME[h]}は重み${n(w[out])}を通ってŷに届くので、勾配は ${g} です。ここではReLUの傾きが1なので、この勾配にそれぞれの入力を掛けると、2つの重みの勾配が ${n(r.grad[h])} × ${f(e.x1)} = ${n(r.grad[a])} と ${n(r.grad[h])} × ${f(e.x2)} = ${n(r.grad[b])} になります。`,
        }
      : {
          en: `The gradient of ${NAME[h]} is ${g}. But ReLU blocked this neuron, and its slope there is 0. So both of its weights get gradient 0 and learn nothing from this example.`,
          ja: `${NAME[h]}の勾配は ${g} です。しかし、このニューロンはReLUに止められていて、傾きは0です。そのため、2つの重みの勾配も0になり、この例からは何も学べません。`,
        };
  },
});

const SAY: Readonly<Record<Unit, { forward: Say; backward: Say }>> = {
  h1: hidden("h1", "x1h1", "x2h1"),
  h2: hidden("h2", "x1h2", "x2h2"),
  y: {
    forward: (r, w) => {
      const sum = `${n(r.value.h1)} × ${f(w.h1y)} + ${n(r.value.h2)} × ${f(w.h2y)} = ${n(r.value.y)}`;
      return { en: `The last neuron has no curve, so the prediction is the sum itself: ŷ = ${sum}.`, ja: `最後のニューロンには曲線がないので、予測は合計そのままの ŷ = ${sum} です。` };
    },
    backward: (r, _, e) => ({
      en: `The slope of the squared error is 2 × (ŷ − target) = 2 × (${n(r.value.y)} − ${f(e.target)}) = ${n(r.grad.y)}. Multiply it by h₁ and h₂ to get the two weights: ${n(r.grad.h1y)} and ${n(r.grad.h2y)}.`,
      ja: `二乗誤差の傾きは 2 × (ŷ − 目標) = 2 × (${n(r.value.y)} − ${f(e.target)}) = ${n(r.grad.y)} です。これにh₁とh₂を掛けると、2つの重みの勾配が ${n(r.grad.h1y)} と ${n(r.grad.h2y)} になります。`,
    }),
  },
  loss: {
    forward: (r, _, e) => ({
      en: `The loss is the squared error: (${n(r.value.y)} − ${f(e.target)})² = ${n(r.value.loss)}. The forward pass is done. Now go back, and start at the loss.`,
      ja: `損失は二乗誤差で、(${n(r.value.y)} − ${f(e.target)})² = ${n(r.value.loss)} です。これで順伝播は終わりです。今度は損失から始めて、後ろへ戻りましょう。`,
    }),
    backward: () => ({ en: "Start with 1, because when the loss grows by 1, the loss grows by 1. Every other gradient is built from this one.", ja: "まず1から始めます。損失が1増えれば、損失は当然1増えるからです。ほかの勾配は、すべてこの1から作られます。" }),
  },
};

export function explain(p: Progress, r: Run, w: Weights, e: Example): Bi {
  if (!p.last) return { en: "Only the inputs are known. Click a neuron that you can work out now.", ja: "いまわかっているのは入力だけです。計算できるニューロンを選んでクリックしましょう。" };
  const { unit, pass, missing } = p.last;
  if (missing.length) {
    const en = missing.map((m) => NAME[m]).join(" and ");
    const ja = missing.map((m) => NAME[m]).join("と");
    return pass === "forward"
      ? { en: `Not yet. ${NAME[unit]} needs the value of ${en} first.`, ja: `まだ計算できません。${NAME[unit]}には、先に${ja}の値が必要です。` }
      : { en: `Not yet. ${NAME[unit]} needs the gradient of ${en} first.`, ja: `まだ計算できません。${NAME[unit]}には、先に${ja}の勾配が必要です。` };
  }
  return SAY[unit][pass](r, w, e);
}
