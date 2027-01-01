import { lazy } from "react";
import type { SubLesson } from "../types";
import { interview as gpuCuda } from "./gpu-cuda/interview";
import { interview as gpuMemory } from "./gpu-memory/interview";
import { interview as distributed } from "./distributed/interview";
import { interview as parallelism } from "./parallelism/interview";
import { interview as communication } from "./communication/interview";
import { interview as inference } from "./inference/interview";
import { interview as quantization } from "./quantization/interview";
import { interview as profiling } from "./profiling/interview";
import { reading as gpuCudaReading } from "./gpu-cuda/reading";
import { reading as gpuMemoryReading } from "./gpu-memory/reading";
import { reading as distributedReading } from "./distributed/reading";
import { reading as parallelismReading } from "./parallelism/reading";
import { reading as communicationReading } from "./communication/reading";
import { reading as inferenceReading } from "./inference/reading";
import { reading as quantizationReading } from "./quantization/reading";
import { reading as profilingReading } from "./profiling/reading";

export const subs: readonly SubLesson[] = [
  {
    id: "gpu-cuda",
    title: { en: "GPU architecture and CUDA programming", ja: "GPUの構造とCUDAプログラミング" },
    tagline: { en: "Thousands of small workers doing the same step", ja: "何千もの小さな働き手が、同じ手順を進める" },
    icon: "🖥️",
    Body: lazy(() => import("./gpu-cuda/Lesson")),
    interview: gpuCuda,
    reading: gpuCudaReading,
  },
  {
    id: "gpu-memory",
    title: { en: "GPU memory management", ja: "GPUメモリの管理" },
    tagline: { en: "Where the gigabytes go, and how to get them back", ja: "メモリは何に使われ、どう節約するのか" },
    icon: "🧱",
    Body: lazy(() => import("./gpu-memory/Lesson")),
    interview: gpuMemory,
    reading: gpuMemoryReading,
  },
  {
    id: "distributed",
    title: { en: "Distributed training", ja: "分散学習" },
    tagline: { en: "Many GPUs, one model", ja: "多くのGPUで、1つのモデルを学習する" },
    icon: "🌐",
    Body: lazy(() => import("./distributed/Lesson")),
    interview: distributed,
    reading: distributedReading,
  },
  {
    id: "parallelism",
    title: { en: "Parallelism strategies", ja: "並列化の戦略" },
    tagline: { en: "Split the data, the layers, or the matrices", ja: "データ、層、行列のどれを分けるか" },
    icon: "🪓",
    Body: lazy(() => import("./parallelism/Lesson")),
    interview: parallelism,
    reading: parallelismReading,
  },
  {
    id: "communication",
    title: { en: "Communication optimization", ja: "通信の最適化" },
    tagline: { en: "Spend less time waiting for other GPUs", ja: "ほかのGPUを待つ時間を減らす" },
    icon: "🔗",
    Body: lazy(() => import("./communication/Lesson")),
    interview: communication,
    reading: communicationReading,
  },
  {
    id: "inference",
    title: { en: "Inference optimization", ja: "推論の最適化" },
    tagline: { en: "Serving more tokens per second", ja: "1秒あたりに、より多くのトークンを届ける" },
    icon: "🚀",
    Body: lazy(() => import("./inference/Lesson")),
    interview: inference,
    reading: inferenceReading,
  },
  {
    id: "quantization",
    title: { en: "Quantization", ja: "量子化" },
    tagline: { en: "Fewer bits for each number", ja: "1つの数に使うビットを減らす" },
    icon: "🔢",
    Body: lazy(() => import("./quantization/Lesson")),
    interview: quantization,
    reading: quantizationReading,
  },
  {
    id: "profiling",
    title: { en: "Performance profiling", ja: "性能プロファイリング" },
    tagline: { en: "Measure first, then fix the slowest part", ja: "まず測り、いちばん遅い部分を直す" },
    icon: "⏱️",
    Body: lazy(() => import("./profiling/Lesson")),
    interview: profiling,
    reading: profilingReading,
  },
];
