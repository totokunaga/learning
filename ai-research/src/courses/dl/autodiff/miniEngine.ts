import type { CodeStep } from "../../../components/viz";

/** Runs as written in Python 3 and prints -0.42, 0.84, and 0.42, up to rounding. */
export const MINI_ENGINE: { code: string; steps: readonly CodeStep[] } = {
  code: `
import math

class Value:
    def __init__(self, data, inputs=()):
        self.data = data
        self.grad = 0.0
        self.inputs = inputs  # pairs: (Value, local slope)

    def __add__(self, other):
        return Value(self.data + other.data, ((self, 1.0), (other, 1.0)))

    def __mul__(self, other):
        return Value(self.data * other.data, ((self, other.data), (other, self.data)))

    def tanh(self):
        y = math.tanh(self.data)
        return Value(y, ((self, 1 - y * y),))

    def backward(self):
        order, seen = [], set()
        def visit(v):
            if v not in seen:
                seen.add(v)
                for u, _ in v.inputs:
                    visit(u)
                order.append(v)
        visit(self)
        self.grad = 1.0
        for v in reversed(order):
            for u, slope in v.inputs:
                u.grad += slope * v.grad

a, b, c = Value(2.0), Value(-1.0), Value(3.0)
out = (a * b + c).tanh()
out.backward()
print(a.grad, b.grad, c.grad)  # -0.42, 0.84, 0.42
`,
  steps: [
    { lines: [3, 7], note: { en: "Each number becomes an object. It holds the number, its gradient, and which values it was made from, with the local slope for each.", ja: "数を1つずつオブジェクトにします。オブジェクトには、数そのもの、その勾配、材料になった値、それぞれの値についての局所的な傾きを入れます。" } },
    { lines: [9, 13], note: { en: "Adding passes both inputs through with slope 1. In a product, the slope for one input is the other input.", ja: "足し算では、どちらの入力の傾きも1です。掛け算では、片方の入力についての傾きが、もう片方の値になります。" } },
    { lines: [15, 17], note: { en: "The slope of tanh is 1 minus its own output squared, so the forward pass already has what it needs.", ja: "tanhの傾きは、1から自分の出力の2乗を引いた値です。そのため、順伝播で求めた値だけで計算できます。" } },
    { lines: [32, 33], note: { en: "This line looks like ordinary arithmetic. Behind it, Python calls the methods above, and they record the graph.", ja: "ふつうの計算にしか見えませんが、裏ではPythonが上のメソッドを呼び出し、グラフを記録しています。" } },
    { lines: [19, 27], note: { en: "To go back, first list the values so that each one comes after everything it was made from.", ja: "後ろへ戻る前に、まず値を並べます。どの値も、その材料になった値より後ろに来るようにします。" } },
    { lines: [28, 31], note: { en: "Start with gradient 1 at the output. Walk the list backward and send gradient times slope to each input. The += adds up the shares when a value is used twice.", ja: "出力の勾配を1にして、並びを後ろからたどります。それぞれの入力に、勾配と傾きの積を渡します。+= にしているのは、同じ値が2回使われたときに、両方の分を足し合わせるためです。" } },
    { lines: [34, 35], note: { en: "One call fills in every gradient. PyTorch's loss.backward() does the same job for whole tables of numbers.", ja: "1回呼び出すだけで、すべての勾配が入ります。PyTorchの loss.backward() は、同じことを数の表全体に対して行います。" } },
  ],
};
