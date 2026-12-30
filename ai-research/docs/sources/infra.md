# Sources for phase `infra`

claim | source URL

Hardware figures are dense, without sparsity, and for the SXM versions unless the page says otherwise.

## Shared hardware table (`src/courses/infra/shared/gpus.ts`)

A100 80GB SXM, 2020: 80 GB HBM2e, 2,039 GB/s, 312 TFLOPS bf16 Tensor Core, 19.5 TFLOPS FP32, 600 GB/s NVLink, 108 SMs | https://www.nvidia.com/content/dam/en-zz/Solutions/Data-Center/a100/pdf/nvidia-a100-datasheet-us-nvidia-1758950-r4-web.pdf and https://nvidianews.nvidia.com/news/nvidias-new-ampere-data-center-gpu-in-full-production
H100 SXM, announced March 2022: 80 GB, 3.35 TB/s, 989 TFLOPS bf16 (1,979 with sparsity), 67 TFLOPS FP32, 900 GB/s NVLink, 132 SMs | https://www.nvidia.com/en-us/data-center/h100/ and https://nvidianews.nvidia.com/news/nvidia-announces-hopper-architecture-the-next-generation-of-accelerated-computing
H100 FP8 and INT8 Tensor Core: 1,979 TFLOPS / TOPS dense (3,958 with sparsity), twice bf16 | https://www.nvidia.com/en-us/data-center/h100/
H200 SXM, announced November 2023: 141 GB, 4.8 TB/s, same compute as H100 | https://www.nvidia.com/en-us/data-center/h200/ and https://nvidianews.nvidia.com/news/nvidia-supercharges-hopper-the-worlds-leading-ai-computing-platform
GeForce RTX 4090: 24 GB | https://www.nvidia.com/en-us/geforce/graphics-cards/40-series/rtx-4090/
Ridge point of the H100: 989 / 3.35 ≈ 295 FLOPs per byte | arithmetic

## gpu-cuda

DGX H100 has two Intel Xeon Platinum 8480C CPUs with 56 cores each, and eight H100 GPUs | https://docs.nvidia.com/dgx/dgxh100-user-guide/introduction-to-dgxh100.html
H100 SXM5: 132 SMs, 128 FP32 cores per SM, 16,896 FP32 cores | https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/
GPUs hide memory latency by switching to other threads, instead of large caches and prediction | https://docs.nvidia.com/cuda/cuda-c-programming-guide/index.html
CUDA released in 2007; the name first stood for Compute Unified Device Architecture | https://en.wikipedia.org/wiki/CUDA
Up to 1,024 threads per block, warps of 32, blocks run in any order, a block runs on one SM | https://docs.nvidia.com/cuda/cuda-programming-guide/01-introduction/programming-model.html and https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/compute-capabilities.html
Threads of a warp that take different branches wait for each other | https://docs.nvidia.com/cuda/cuda-c-programming-guide/index.html
RTX 3090 (GA102, 2020) has 10,496 CUDA cores | https://www.nvidia.com/en-us/geforce/graphics-cards/30-series/rtx-3090-3090ti/
Tensor Cores first appeared in the V100 (Volta) in 2017 | https://developer.nvidia.com/blog/inside-volta/ and https://images.nvidia.com/content/volta-architecture/pdf/volta-architecture-whitepaper.pdf
Roofline model named by Samuel Williams, Andrew Waterman, and David Patterson in 2009 | https://en.wikipedia.org/wiki/Roofline_model
Vector add: 1 FLOP for 12 bytes in FP32; a 4,096 × 4,096 bf16 layer is 34 MB and 1 FLOP per byte for one token | arithmetic, `gpu-cuda.test.ts`
FlashAttention, Tri Dao and colleagues, 2022: tiles in on-chip memory and never writes the n × n score table to HBM | https://arxiv.org/abs/2205.14135
FlashAttention does more FLOPs than standard attention over forward and backward, because it recomputes in the backward pass (GPT-2 medium: 75.2 vs 66.6 GFLOPs), but moves far less through HBM (4.4 vs 40.3 GB), 7.3 vs 41.7 ms | https://arxiv.org/abs/2205.14135 (Figure 2, Section 3.2)
Compilers can fuse many element-wise operations automatically (interview answer) | https://arxiv.org/abs/2205.14135, section 2.1

## gpu-memory

16 bytes per parameter for Adam in fp32 (4 + 4 + 8) and in mixed precision (2 + 2 + 4 + 8); 7.5B on 64 GPUs: 120 GB, 31.4 GB, 16.6 GB, 1.88 GB | https://arxiv.org/abs/1910.02054
Mixed-precision training: Paulius Micikevicius and colleagues, submitted 10 October 2017; FP32 master copy, loss scaling, about half the memory | https://arxiv.org/abs/1710.03740
GPT-2 sizes: 124M with 12 layers and width 768; 1.5B with 48 layers and width 1,600; context 1,024 | https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf and https://huggingface.co/openai-community/gpt2
LLaMA 7B, 13B, 65B: 6.7B / 13.0B / 65.2B parameters, 32 / 40 / 80 layers, width 4,096 / 5,120 / 8,192, 32 / 40 / 64 heads, context 2,048 | https://arxiv.org/abs/2302.13971
Activation memory per layer s·b·h·(34 + 5as/h) bytes in 16 bits, Vijay Korthikanti and colleagues at NVIDIA, 2022 | https://arxiv.org/abs/2205.05198
Selective recomputation plus sequence parallelism: 5× less activation memory, over 90% of the recomputation overhead removed | https://arxiv.org/abs/2205.05198 (abstract)
Gradient checkpointing, Tianqi Chen and colleagues, 2016: O(√n) memory for one extra forward pass | https://arxiv.org/abs/1604.06174
Checkpoint schedule numbers in the stage (peak 7 inputs at k = 4 for 16 layers, time 60 units) | arithmetic, `gpu-memory.test.ts`
H100: 256 KB of registers per SM, up to 228 KB of shared memory per SM and 227 KB per block, 50 MB L2, 80 GB HBM3 at 3.35 TB/s | https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/ and https://docs.nvidia.com/cuda/cuda-programming-guide/05-appendices/compute-capabilities.html
A100: about 19 TB/s for on-chip SRAM and 1.5 TB/s for HBM | https://arxiv.org/abs/2205.14135
AMD Fiji (2015) was the first GPU with HBM; four stacks, 1,024-bit interface per stack, on a silicon interposer | https://en.wikipedia.org/wiki/High_Bandwidth_Memory
Model sizes in the calculator are estimates that leave out the embedding, the output layer, and working space | stated on the page

## distributed

Llama 3 405B: 3.8 × 10²⁵ FLOPs, about 400 TFLOPs per GPU, up to 16,384 H100s, 8 GPUs per server | https://arxiv.org/abs/2407.21783
3,000 GPU-years and 67 days on 16,384 GPUs | arithmetic from the two numbers above
405B × 16 bytes ≈ 6.5 TB, more than 80 H100s hold | arithmetic
Cluster table: AlexNet 2012 on 2 GTX 580 | https://proceedings.neurips.cc/paper_files/paper/2012/file/c399862d3b9d6b76c8436e924a68c45b-Paper.pdf
Cluster table: GPT-3 175B, 2020, V100, count not stated | https://arxiv.org/abs/2005.14165
Cluster table: Megatron-Turing NLG 530B, 2022, 4,480 A100 | https://arxiv.org/abs/2201.11990
Cluster table: PaLM 540B, 2022, 6,144 TPU v4 | https://arxiv.org/abs/2204.02311
Cluster table: OPT-175B, 2022, 992 A100 80GB | https://arxiv.org/abs/2205.01068
Cluster table: BLOOM 176B, 2022, 384 A100 80GB | https://arxiv.org/abs/2211.05100
Cluster table: LLaMA 65B, 2023, 2,048 A100 80GB | https://arxiv.org/abs/2302.13971
Cluster table: Llama 3 405B, 2024, 16,384 H100 | https://arxiv.org/abs/2407.21783
Cluster table: DeepSeek-V3, 2024, 2,048 H800 | https://arxiv.org/abs/2412.19437
PyTorch DistributedDataParallel does the gradient all-reduce | https://arxiv.org/abs/2006.15704
Llama 3 batch schedule: 4M tokens, 8M after 252M tokens, 16M after 2.87T tokens; 15.6T tokens in all | https://arxiv.org/abs/2407.21783, section 3.4
Llama 3 parallelism on 16,384 GPUs: TP 8, PP 16, DP 128; 8,192 GPUs: DP 64 with 32 sequences per DP group | https://arxiv.org/abs/2407.21783, Table 4
"a single GPU failure may require a restart of the entire job"; each GPU saves between 1 MB and 4 GB of state | https://arxiv.org/abs/2407.21783, section 3.3
466 interruptions in 54 days, 47 planned, 419 unexpected, about 78% hardware, GPUs 58.7%, 3 manual interventions, more than 90% effective training time | https://arxiv.org/abs/2407.21783, section 3.3 and Table 5
OPT-175B: "35 manual restarts and the cycling of over 100 hosts over the course of 2 months" | https://arxiv.org/abs/2205.01068 (logbook section)
Frontier: fastest computer in the world in May 2022, more than 9,400 CPUs and more than 37,000 GPUs; each node has one AMD EPYC and four AMD Instinct MI250X and four 200 Gb/s Slingshot links (9,856 nodes today) | https://www.ornl.gov/news/frontier-supercomputer-debuts-worlds-fastest-breaking-exascale-barrier and https://docs.olcf.ornl.gov/systems/frontier_user_guide.html
Toy data-parallel demo (48 points, 4 per worker, 30 steps) | made-up data, `distributed.test.ts`

## parallelism

ZeRO, Samyam Rajbhandari and colleagues at Microsoft, 2019: stages 1 to 3, stage 3 sends 1.5× the data of plain data parallelism, stages 1 and 2 no more | https://arxiv.org/abs/1910.02054
FSDP is PyTorch's form of ZeRO stage 3 | https://arxiv.org/abs/2304.11277
Megatron-LM, Mohammad Shoeybi and colleagues at NVIDIA, 2019: 8.3B parameters on 512 GPUs; column split then row split, one all-reduce forward and one backward per MLP | https://arxiv.org/abs/1909.08053
GPipe, Yanping Huang and colleagues at Google, 2018: micro-batches; bubble (p − 1)/(m + p − 1), negligible when m ≥ 4p | https://arxiv.org/abs/1811.06965
1F1B schedule used by Megatron-LM in 2021; at most p micro-batches in flight; interleaving shrinks the bubble at the cost of more communication | https://arxiv.org/abs/2104.04473
Megatron-LM 2021: 1-trillion-parameter model on 3,072 GPUs at 52% of peak | https://arxiv.org/abs/2104.04473
GShard, 2020: 600B parameters in 4 days on 2,048 TPU v3 cores. The abstract says "2048 TPU v3 accelerators" while the body says "2048 TPU v3 cores"; the page says cores | https://arxiv.org/abs/2006.16668
TPU v4 board, 4 chips per board, 4,096 chips per pod, liquid cooled; PaLM on 6,144 chips in two pods | https://arxiv.org/abs/2304.01433 and https://arxiv.org/abs/2204.02311
Llama 3 405B: TP 8 × PP 16 × DP 128 = 16,384 | https://arxiv.org/abs/2407.21783, Table 4
Tensor-split and pipeline demos | arithmetic, `parallelism.test.ts`

## communication

DGX H100 NVLink: 900 GB/s per GPU both ways (450 each way); one 400 Gb/s ConnectX-7 port per GPU | https://docs.nvidia.com/dgx/dgxh100-user-guide/introduction-to-dgxh100.html and https://www.nvidia.com/en-us/data-center/h100/
PCIe Gen5 x16: 64 GB/s each way, 128 GB/s both | https://www.nvidia.com/en-us/data-center/h100/
NVLink is 9 times a 400 Gb/s port: 450 / 50 | arithmetic
NCCL runs the collectives on NVIDIA GPUs; bus bandwidth factor 2(n − 1)/n for all-reduce | https://raw.githubusercontent.com/NVIDIA/nccl-tests/master/doc/PERFORMANCE.md
Ring all-reduce is bandwidth-optimal, Pitch Patarasuk and Xin Yuan, 2009; Horovod (Uber, 2018) made it common, after Baidu's 2017 article | https://arxiv.org/abs/1802.05799 (citing https://doi.org/10.1016/j.jpdc.2008.09.002)
NCCL 2.4, NVIDIA blog of 4 February 2019: ring latency grows linearly, double binary trees logarithmically | https://developer.nvidia.com/blog/massively-scale-deep-learning-training-nccl-2-4/
InfiniBand switch photo from 2008; NVIDIA Quantum-2 switches have 64 ports of 400 Gb/s | Commons file metadata and https://www.nvidia.com/en-us/networking/quantum2/
PyTorch DDP, Shen Li and colleagues, 2020: gradient buckets, 25 MB by default, all-reduce overlapped with the backward pass | https://arxiv.org/abs/2006.15704
Overlap demo numbers (24 layers, 100 MB, 10 ms, 64 GPUs, 5 µs) | assumed, stated as such on the page, `communication.test.ts`
Deep Gradient Compression, Yujun Lin and colleagues, 2017: 99.9% of the gradient exchange is redundant; ResNet-50 from 97 MB to 0.35 MB without losing accuracy | https://arxiv.org/abs/1712.01887
Summit, Oak Ridge, 2018: non-blocking fat tree | https://docs.olcf.ornl.gov/systems/summit_user_guide.html and https://www.olcf.ornl.gov/summit/
Llama 3 network: 24K GPUs, RoCE 400 Gb/s, three-layer Clos, 16 GPUs per rack, pods of 3,072 GPUs with full bisection, 1:7 oversubscription between pods, topology-aware parallelism and scheduling | https://arxiv.org/abs/2407.21783, section 3.3

## inference

Llama 3 8B in 16 bits is about 16 GB; 16 GB / 3.35 TB/s = 4.8 ms, about 209 tokens per second | arithmetic, with 8B treated as 8.0 × 10⁹ (the real count is about 8.03 × 10⁹)
Llama 3 shapes: 8B with 32 layers and 8 KV heads; 70B with 80 layers, 64 heads, 8 KV heads; 405B with 126 layers, 128 heads, 8 KV heads; head size 128 | https://arxiv.org/abs/2407.21783, Table 3
OPT-13B: 40 layers, 40 heads, width 5,120; vLLM counts 800 KB per token and 1.6 GB for 2,048 tokens | https://arxiv.org/abs/2205.01068 and https://arxiv.org/abs/2309.06180
GPT-3 175B: 96 layers, 96 heads, width 12,288 | https://arxiv.org/abs/2005.14165, Table 2.1
Mistral 7B: width 4,096, 32 layers, head size 128, 32 heads, 8 KV heads; 7.24B parameters computed from these shapes (the paper says "7-billion-parameter") | https://arxiv.org/abs/2310.06825
Multi-query attention, Noam Shazeer, 2019 | https://arxiv.org/abs/1911.02150
Grouped-query attention, Joshua Ainslie and colleagues, 2023 | https://arxiv.org/abs/2305.13245
Orca (OSDI 2022): iteration-level scheduling, 36.9× the throughput of FasterTransformer on GPT-3 175B at the same latency | https://www.usenix.org/conference/osdi22/presentation/yu
vLLM, Woosuk Kwon and colleagues, 2023: existing systems use 20.4% to 38.2% of KV memory for tokens; PagedAttention; 2 to 4× throughput | https://arxiv.org/abs/2309.06180
Speculative decoding, Yaniv Leviathan, Matan Kalman, Yossi Matias (Google), 2022: acceptance min(1, p/q), residual max(0, p − q); 2 to 3× on T5-XXL 11B with T5-small 77M | https://arxiv.org/abs/2211.17192
Speculative sampling, Charlie Chen and colleagues (DeepMind), 2023: 2 to 2.5× on Chinchilla 70B with a 4B draft | https://arxiv.org/abs/2302.01318
Apple M1, November 2020, unified memory in the package | https://www.apple.com/newsroom/2020/11/apple-unleashes-m1/
Llama 3 70B KV cache for 32 × 8,192 tokens: 320 KiB per token, about 86 GB; 690 GB with 64 KV heads | arithmetic
Toy speculative demo (six tokens, made-up tables) | made up, stated on the page, `inference.test.ts`

## quantization

Llama 3 70B: 140 GB in 16 bits; about 36 GB in 4 bits with a 16-bit scale per 128 weights (4.125 bits) | arithmetic, with 70B treated as 7.0 × 10¹⁰
IEEE 754-1985 defined single (32-bit) and double precision; binary16 (fp16) came with IEEE 754-2008 | https://en.wikipedia.org/wiki/IEEE_754-1985 and https://en.wikipedia.org/wiki/Half-precision_floating-point_format
fp16 largest finite value 65,504 | https://en.wikipedia.org/wiki/Half-precision_floating-point_format
Small fp16 gradients become zero, hence loss scaling | https://arxiv.org/abs/1710.03740
bfloat16: designed by Google Brain, 8 exponent bits and 7 mantissa bits, same range as fp32, native on Cloud TPUs, no loss scaling needed | https://cloud.google.com/blog/products/ai-machine-learning/bfloat16-the-secret-to-high-performance-on-cloud-tpus
A100 computes bf16 on its Tensor Cores | https://www.nvidia.com/content/dam/en-zz/Solutions/Data-Center/a100/pdf/nvidia-a100-datasheet-us-nvidia-1758950-r4-web.pdf
FP8 formats E4M3 (max 448, no infinities) and E5M2 (IEEE-like, max 57,344), from NVIDIA, Arm, and Intel, 2022; E4M3 recommended for weights and activations, E5M2 for gradients | https://arxiv.org/abs/2209.05433
Largest values and gaps after 1 in the formats table | computed in `formats.ts`, `quantization.test.ts`
TPU v1, in datacenters since 2015, 65,536 8-bit MACs | https://arxiv.org/abs/1704.04760
William Kahan: primary architect of IEEE 754-1985, Turing Award 1989 | https://en.wikipedia.org/wiki/William_Kahan (the ACM page https://amturing.acm.org/award_winners/kahan_1023746.cfm returned 403, not checked directly)
Scale and zero point, r = S(q − Z), Benoit Jacob and colleagues at Google, 2018 (arXiv December 2017), integer-only inference on mobile devices; quantization simulated in the forward pass with weights kept in floating point | https://arxiv.org/abs/1712.05877
Real GPT-2 small weights, tensor h.6.mlp.c_fc.weight, columns 2773 and 917 | https://huggingface.co/openai-community/gpt2/resolve/main/model.safetensors
Stage numbers (zeroed weights, errors, bits per weight) | computed in `quantize.ts`, `quantization.test.ts`
LLM.int8(), Tim Dettmers and colleagues, 2022: outliers from 6.7B parameters, up to 20× larger, first in about 25% of layers, 150,000 per sequence in only 6 feature dimensions, about 0.1% of input features, zeroing them degrades perplexity by 600 to 1000%, 16-bit for outliers and 8-bit for the other 99.9% | https://arxiv.org/abs/2208.07339
Group sizes 64 and 128; GPTQ reports results with groups of 128 and 1,024 | https://arxiv.org/abs/2210.17323
GPTQ, 2022: one column at a time, updating not-yet-quantized weights; OPT-175B and BLOOM-176B to 3 or 4 bits in about four GPU hours; 128 random 2,048-token segments as calibration data; at 4 bits on OPT-175B, round-to-nearest loses 2.2 perplexity and GPTQ 0.03; retraining is "extremely expensive for billion-parameter models" | https://arxiv.org/abs/2210.17323
AWQ, 2023: protecting 1% of salient weights reduces quantization error; salient channels found from activations and scaled up; W4A16 notation | https://arxiv.org/abs/2306.00978
SmoothQuant, 2022: moves activation outliers into the weights by a mathematically equivalent per-channel scaling, enabling W8A8 | https://arxiv.org/abs/2211.10438
QLoRA, Tim Dettmers and colleagues, May 2023: 4-bit NF4 frozen model with adapters, 65B parameters fine-tuned on one 48 GB GPU | https://arxiv.org/abs/2305.14314
Interview: decode lower bound 36 GB / 3.35 TB/s ≈ 11 ms, about 93 tokens per second; bf16 gap after 1 is 0.0078 against 0.00098 for fp16 | arithmetic

## profiling

Knuth, "Structured Programming with go to Statements", Computing Surveys 6(4), December 1974: "premature optimization is the root of all evil", and "the universal experience of programmers who have been using measurement tools has been that their intuitive guesses fail" | https://pic.plover.com/knuth-GOTO.pdf
Donald Knuth photo, 2012 | Commons file metadata
GPU operations are asynchronous by default; timing without synchronization is not accurate; torch.cuda.synchronize(); torch.cuda.Event(enable_timing=True), record(), elapsed_time in milliseconds | https://docs.pytorch.org/docs/2.16/notes/cuda.html
CUDA graphs: one cudaGraphLaunch for the whole graph, "greatly reduced CPU overhead" | https://docs.pytorch.org/docs/2.16/notes/cuda.html
torch.profiler with ProfilerActivity.CPU and CUDA, key_averages().table(sort_by="cuda_time_total", row_limit=10), export_chrome_trace, viewed in chrome://tracing | https://docs.pytorch.org/tutorials/recipes/recipes/profiler_recipe.html
2 × 8192³ ≈ 1.1 × 10¹² FLOPs, at least 1.1 ms at 989 TFLOP/s | arithmetic
nvidia-smi / NVML GPU utilization: percent of time in which one or more kernels was executing | https://docs.nvidia.com/deploy/nvml-api/structnvmlUtilization__t.html
Memory-bound operations (element-wise, reductions such as softmax and layer norm) and kernel fusion; compilers can fuse many element-wise operations | https://arxiv.org/abs/2205.14135, section 2.1
FlashAttention fuses attention into one kernel; GPT-2 (1K) trained up to 3× faster than Hugging Face and 1.7× faster than Megatron-LM (Table 2) | https://arxiv.org/abs/2205.14135
torch.compile mode "reduce-overhead" uses CUDA graphs | https://docs.pytorch.org/docs/2.16/generated/torch.compile.html
DataLoader num_workers (0 means the main process), prefetch_factor, pin_memory; copies from pinned memory are much faster | https://docs.pytorch.org/docs/2.16/utils/data.html
MFU proposed in the PaLM paper (2022): observed tokens per second against the peak, without rematerialization | https://arxiv.org/abs/2204.02311, Table 3 and Appendix B
PaLM 540B (540.35B parameters): 238.3K tokens per second on 6,144 TPU v4 chips, MFU 45.7% without attention and 46.2% with it, HFU 57.8% | https://arxiv.org/abs/2204.02311
MFU table in the PaLM paper: GPT-3 21.3% on V100, Gopher 32.5%, Megatron-Turing NLG 530B 30.2% on 2,240 A100 | https://arxiv.org/abs/2204.02311, Table 3
TPU v4: 275 TFLOPS bf16, deployed since 2020 | https://arxiv.org/abs/2304.01433
LLaMA 65B: about 380 tokens per second per GPU on 2,048 A100 80GB; 1.4T tokens in about 21 days | https://arxiv.org/abs/2302.13971
LLaMA 65B MFU 47.6% (6 × 65.2B × 380 / 312 TFLOPS), and 1,205 tokens per second for the same MFU on an H100 | arithmetic, `profiling.test.ts`. The LLaMA paper does not report an MFU
Llama 3 405B: BF16 MFU of 38% to 43% on 8,192 to 16,384 H100s; 430, 400, 380 TFLOPs per GPU | https://arxiv.org/abs/2407.21783, Table 4
6N FLOPs per token for training | https://arxiv.org/abs/2204.02311, Appendix B, and the `pretrain/compute-optimal` page
Full recomputation adds one forward pass, about 8N FLOPs per token | arithmetic from the 2N forward cost
The five profiler traces and their step times | made up, stated on the page, `profiling.test.ts`
Warm up before timing: the first call of a cuBLAS operation loads the library; Python's timeit without synchronization times only the launch | https://docs.pytorch.org/tutorials/recipes/recipes/benchmark.html
torch.compile takes extra time to compile the model on the first few executions | https://docs.pytorch.org/tutorials/intermediate/torch_compile_tutorial.html
Ops such as .item() synchronize the CPU with the GPU | https://docs.pytorch.org/docs/2.16/notes/cuda.html (CUDA graphs section)
