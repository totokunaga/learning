import { lazy } from "react";
import type { SubLesson } from "../types";
import { interview as neuralNetworks } from "./neural-networks/interview";
import { reading as neuralNetworksReading } from "./neural-networks/reading";
import { interview as backprop } from "./backprop/interview";
import { reading as backpropReading } from "./backprop/reading";
import { interview as autodiff } from "./autodiff/interview";
import { reading as autodiffReading } from "./autodiff/reading";
import { interview as activations } from "./activations/interview";
import { reading as activationsReading } from "./activations/reading";
import { interview as architectures } from "./architectures/interview";
import { reading as architecturesReading } from "./architectures/reading";
import { interview as pytorch } from "./pytorch/interview";
import { reading as pytorchReading } from "./pytorch/reading";

export const subs: readonly SubLesson[] = [
  {
    id: "neural-networks",
    title: { en: "Neural network fundamentals", ja: "ニューラルネットワークの基礎" },
    tagline: { en: "Simple units, stacked, that bend space", ja: "単純なユニットを積み重ねて、空間を曲げる" },
    icon: "🧠",
    Body: lazy(() => import("./neural-networks/Lesson")),
    interview: neuralNetworks,
    reading: neuralNetworksReading,
  },
  {
    id: "backprop",
    title: { en: "Forward propagation and backpropagation", ja: "順伝播と逆伝播" },
    tagline: { en: "Send numbers forward, then send blame backward", ja: "数を前へ送り、誤差の責任を後ろへ送る" },
    icon: "🔁",
    Body: lazy(() => import("./backprop/Lesson")),
    interview: backprop,
    reading: backpropReading,
  },
  {
    id: "autodiff",
    title: { en: "Automatic differentiation", ja: "自動微分" },
    tagline: { en: "How a computer finds exact gradients of any program", ja: "コンピュータがプログラムの正確な勾配を求める方法" },
    icon: "🕸️",
    Body: lazy(() => import("./autodiff/Lesson")),
    interview: autodiff,
    reading: autodiffReading,
  },
  {
    id: "activations",
    title: { en: "Activation functions and normalization", ja: "活性化関数と正規化" },
    tagline: { en: "Keeping signals alive through many layers", ja: "多くの層を通っても、信号を消さない" },
    icon: "⚡",
    Body: lazy(() => import("./activations/Lesson")),
    interview: activations,
    reading: activationsReading,
  },
  {
    id: "architectures",
    title: { en: "Neural network architectures", ja: "ニューラルネットワークの構造" },
    tagline: { en: "MLP, CNN, RNN, and ResNet, each shaped for its data", ja: "データに合わせて形を決めたMLP、CNN、RNN、ResNet" },
    icon: "🏗️",
    Body: lazy(() => import("./architectures/Lesson")),
    interview: architectures,
    reading: architecturesReading,
  },
  {
    id: "pytorch",
    title: { en: "PyTorch", ja: "PyTorch" },
    tagline: { en: "From tensors to a full training loop", ja: "テンソルから学習ループの完成まで" },
    icon: "🔥",
    Body: lazy(() => import("./pytorch/Lesson")),
    interview: pytorch,
    reading: pytorchReading,
  },
];
