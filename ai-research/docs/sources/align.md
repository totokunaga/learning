# Sources for phase `align`

claim | source URL

## Shared toy model

The tiny model is the GPT-2 style Transformer of `nlp/transformer/tiny.ts` (2 blocks, 2 heads, vectors of 16), pre-trained in the browser on 82 made-up lines; every number the demos show is computed by it | worked out, `align/shared/tinyChat.ts`, `align/shared/world.ts`, tests in each page
Bengio and others, neural language model, 2003 (the shape the page about language models used) | https://www.jmlr.org/papers/v3/bengio03a.html

## sft

InstructGPT (Ouyang and others, 2022): demonstrations and SFT, then rankings and RL; labelers preferred the 1.3B InstructGPT to the 175B GPT-3, which has more than 100 times as many parameters | https://arxiv.org/abs/2203.02155
InstructGPT SFT data of about 13k prompts, RM 33k, PPO 31k; PPO-ptx mixes pre-training gradients to fix regressions on public NLP datasets | https://ar5iv.labs.arxiv.org/html/2203.02155
Base models continue sequences; chat models are fine-tuned on messages converted to token sequences with control tokens; ChatML `<|im_start|>` and `<|im_end|>`; `add_generation_prompt` | https://huggingface.co/docs/transformers/main/en/chat_templating
Qwen2.5 Instruct uses ChatML with `<|im_start|>`, `<|im_end|>` | https://huggingface.co/Qwen/Qwen2.5-7B-Instruct/blob/main/tokenizer_config.json
Llama 3 format: `<|begin_of_text|>`, `<|start_header_id|>role<|end_header_id|>` followed by two newlines, `<|eot_id|>` ends a message | https://dev.meta.ai/llama/docs/model-cards-and-prompt-formats/meta-llama-3/
TRL SFTTrainer: loss only on the completion by default for prompt-completion datasets (`completion_only_loss`), `assistant_only_loss=True` for conversational data, needs `{% generation %}` in the template | https://huggingface.co/docs/trl/main/en/sft_trainer
The generation block of a training template holds the assistant content and `<|im_end|>`, not the `<|im_start|>assistant` header | https://huggingface.co/HuggingFaceTB/SmolLM3-3B/blob/main/chat_template.jinja
FLAN (Wei and others, 2021): instruction tuning on over 60 NLP tasks, 137B model, beats zero-shot 175B GPT-3 on 20 of 25 tasks | https://arxiv.org/abs/2109.01652
LIMA (Zhou and others, 2023): 65B LLaMA, 1,000 curated examples, equivalent or preferred to GPT-4 in 43% of cases, almost all knowledge learned in pre-training | https://arxiv.org/abs/2305.11206
LIMA's Superficial Alignment Hypothesis, and how the 1,000 examples were collected | https://ar5iv.labs.arxiv.org/html/2305.11206
Catastrophic interference named by McCloskey and Cohen, 1989 | https://en.wikipedia.org/wiki/Catastrophic_interference
LoRA learns less and forgets less (Biderman and others, 2024) | https://arxiv.org/abs/2405.09673
Llama 3 (2024) SFT masks prompt tokens, applies the methods in six rounds | https://arxiv.org/html/2407.21783v3
ELIZA described by Joseph Weizenbaum in 1966; the photo is a 2005 re-creation by Norbert Landsteiner, as the screen says | https://commons.wikimedia.org/wiki/File:ELIZA_conversation.png
In the toy: the base model continues with a question, the tuned model answers the held-out thing correctly, answers the animal question with a color, and the plain-text sound falls by more than 20 points | `align/sft/sft.test.ts`

## peft

Mixed-precision Adam keeps 16 bytes per parameter: 2 + 2 for 16-bit weights and gradients, 12 for the 32-bit copy, momentum, and variance (ZeRO, Rajbhandari and others, 2019) | https://arxiv.org/abs/1910.02054
7 billion × 16 bytes = 112 GB; an A100 card has 40 or 80 GB | worked out; https://www.nvidia.com/en-us/data-center/a100/
Adapters (Houlsby and others, 2019): within 0.4% of full fine-tuning on GLUE while adding 3.6% parameters per task, on BERT | https://arxiv.org/abs/1902.00751
LoRA (Hu and others, Microsoft, 2021): hypothesis that the update has a low intrinsic rank; B zero and A random Gaussian at start; scale α / r with α fixed; on GPT-3 175B, 10,000 times fewer trainable parameters, VRAM 1.2 TB to 350 GB, checkpoint 350 GB to 35 MB at r = 4 on the query and value matrices; r = 1 competitive; merging adds no latency; swapping tasks by swapping BA | https://arxiv.org/abs/2106.09685
QLoRA (Dettmers and others, 2023): 65B on one 48 GB GPU, 4-bit NormalFloat, double quantization, paged optimizers, matches 16-bit full fine-tuning on their tasks; Guanaco 99.3% of ChatGPT on Vicuna after 24 hours on one GPU | https://arxiv.org/abs/2305.14314
LoRA learns less and forgets less on code and math; full fine-tuning updates have 10 to 100 times higher rank (Biderman and others, 2024) | https://arxiv.org/abs/2405.09673
rsLoRA scales by α / √r, because α / r slows learning at large ranks (Kalajdzievski, 2023) | https://arxiv.org/abs/2312.03732
PEFT `LoraConfig(r, lora_alpha, target_modules)`, `get_peft_model`, `print_healthcheck`, `save_pretrained` saves only the adapter; Llama 3.2 1B with q_proj and v_proj at r = 8 trains 851,968 parameters, 0.0689% | https://huggingface.co/docs/peft/quicktour
`merge_and_unload` returns the merged base model; it is not an in-place operation; `use_rslora`; `trainable_token_indices` trains chosen embedding rows | https://huggingface.co/docs/peft/package_reference/lora
S-LoRA (Sheng and others, Nov 2023) serves thousands of adapters on one GPU, keeping them in main memory and moving active ones to the GPU | https://arxiv.org/abs/2311.03285
Photo: GA100 die shot, CC BY 3.0 | https://commons.wikimedia.org/wiki/File:GA100_Die_Shot.jpg
In the toy: a 16 × 32 update from full fine-tuning keeps more than 70% of its size at rank 4, far more than random numbers of the same size; every rank of LoRA learns the color chats, leaves the base matrices unchanged, and gives the same answers when merged | `align/peft/peft.test.ts`
The bars of the low-rank stage are the singular values of ΔW, largest first, and the rank-r copy keeps the r largest | `align/peft/lowRank.ts` (`svd`)

## distillation

Model compression (Buciluă, Caruana, Niculescu-Mizil, KDD 2006): an ensemble labels a large unlabeled or synthetic set and a small neural net is trained on it; nets a thousand times smaller and faster with nearly the same performance | https://www.cs.cornell.edu/~caruana/compression.kdd06.pdf
Hinton, Vinyals, Dean (2015), "Distilling the Knowledge in a Neural Network": the name distillation, soft targets, temperature T, transfer set, BMW / garbage truck / carrot example, weighted average of soft and hard cross-entropy, multiply soft term by T² because its gradients scale as 1/T², high-T limit equals logit matching | https://arxiv.org/abs/1503.02531
Hinton and others: MNIST transfer set with all 3s left out; after increasing the bias for 3 by 3.5, the student gets 98.6% of the test 3s right | https://arxiv.org/abs/1503.02531
Gemma 2 (2024): the 2B and 9B models are trained with knowledge distillation instead of next-token prediction | https://arxiv.org/abs/2408.00118
Sequence-level knowledge distillation (Kim and Rush, 2016) | https://arxiv.org/abs/1606.07947
Alpaca (Stanford, March 2023): LLaMA 7B, 52K demonstrations from text-davinci-003, under $600; OpenAI's terms prohibit developing models that compete with OpenAI | https://crfm.stanford.edu/2023/03/13/alpaca.html
DeepSeek-R1 (2025): 800k samples curated with DeepSeek-R1, SFT only, no RL stage, into Qwen and Llama models; AIME 2024 pass@1: R1-Distill-Qwen-32B 72.6, R1-Zero-Qwen-32B (large-scale RL) 47.0, QwQ-32B-Preview 50.0; the two conclusions | https://arxiv.org/html/2501.12948v1
DeepSeek-R1 distillation data: about 600k reasoning samples by rejection sampling from the RL checkpoint, about 200k non-reasoning samples from the DeepSeek-V3 pipeline and its SFT data | https://arxiv.org/html/2501.12948v1 (Section 2.3.3)
DistilBERT (Sanh and others, 2019): 40% smaller, 60% faster, 97% of BERT's language understanding | https://arxiv.org/abs/1910.01108
BERT, 2018 | https://arxiv.org/abs/1810.04805
Photo: Conrad Gesner, The Newe Jewell of Health (1576), master and assistant distilling alcohol, Wellcome Collection, CC BY 4.0 | https://commons.wikimedia.org/wiki/File:C._Gesner,_The_newe_jewell_of_health_Wellcome_M0012934.jpg
In the toy: the car's logits are made up; with 3 to 12 points per class, soft targets beat hard labels and come within 4 points of the teacher; with no C points, the hard-label student never answers C and the soft-target student gets more than 60% of the C points | `align/distillation/distillation.test.ts`

## rl

REINFORCE (Williams, 1992, Machine Learning 8(3–4):229–256): sample, then step along reward times the gradient of log-probability; a baseline that does not depend on the action keeps the expected step unchanged | https://link.springer.com/article/10.1007/BF00992696
Policy gradient theorem (Sutton, McAllester, Singh, Mansour, 1999) | https://papers.nips.cc/paper/1713-policy-gradient-methods-for-reinforcement-learning-with-function-approximation
One thread of RL's history is learning by trial and error, which started in the psychology of animal learning (Sutton and Barto, section 1.6) | http://incompleteideas.net/book/ebook/node12.html
Ziegler and others (2019): R(x, y) = r(x, y) − β log π(y|x)/ρ(y|x); the term acts as an entropy bonus, keeps the policy where r is valid, and encourages coherence and topicality; adaptive β with a KL target | https://arxiv.org/abs/1909.08593
InstructGPT (2022) uses the same per-token KL penalty from the SFT model | https://arxiv.org/abs/2203.02155
PPO learns a value function as baseline; GRPO uses the group mean (DeepSeekMath, 2024) | https://arxiv.org/abs/1707.06347 ; https://arxiv.org/abs/2402.03300
RLOO, leave-one-out baseline (Ahmadian and others, 2024) | https://arxiv.org/abs/2402.14740
Photo: pigeon in a handmade Skinner box, demonstration at UNMSM (Lima), 1998, public domain | https://commons.wikimedia.org/wiki/File:UNMSM_PsiExperimental_1998_2.jpg
In the toy: the bandit's arm averages are made up; with a baseline, adding any number to every reward leaves the curve unchanged; without, at +10, more than 10 of 40 runs lock onto a worse arm; on the tiny chat model, +1 makes the sampled answer more likely at every push, −1 less, and β = 0.5 stops the log-ratio near 2 | `align/rl/rl.test.ts`
In the toy: every +1 push raises the whole answer, the sum over its words, but single words can fall; the typical multiplier is the root mean square of R or R − b, about 2.1 and 1.1 at offset 0 | headless run of `align/rl/tokens.ts` and `align/rl/bandit.ts`
DAPO (March 2025) removes the KL term, because in long-CoT reasoning training the policy is expected to diverge far from the initial model | https://arxiv.org/abs/2503.14476
REINFORCE (vanilla policy gradient) is on-policy: its gradient estimate holds for samples from the current policy, so each update needs fresh samples ("VPG is an on-policy algorithm") | https://spinningup.openai.com/en/latest/algorithms/vpg.html

## reward-models

Ziegler and others (2019): hard for humans to give consistent fine-grained quantitative distinctions as absolute numbers; comparisons almost as useful on synthetic tasks (footnote 1) | https://arxiv.org/abs/1909.08593
Christiano and others (2017): humans compare pairs of short clips; feedback on less than 1% of the agent's interactions; simulated robotics and Atari | https://arxiv.org/abs/1706.03741
InstructGPT (2022): labelers rank K = 4 to 9 responses, giving C(K, 2) comparisons; RM from the SFT model with the final unembedding layer removed, outputs a scalar; loss −log σ(r(x, y_w) − r(x, y_l)); training labelers agree 72.6 ± 1.5% | https://arxiv.org/abs/2203.02155
Bradley and Terry (1952), Biometrika 39(3/4):324–345; Zermelo (1929) used the same model for chess tournaments | https://doi.org/10.2307/2334029 ; https://en.wikipedia.org/wiki/Bradley%E2%80%93Terry_model
Singhal and others (Oct 2023): reward improvements largely driven by response length; reward models are the main source of the length bias | https://arxiv.org/abs/2310.03716
Goodhart (1975); Strathern (1997): "When a measure becomes a target, it ceases to be a good measure." | https://en.wikipedia.org/wiki/Goodhart%27s_law
Gao, Schulman, Hilton (Oct 2022): a 6B gold reward model labels data for smaller proxy reward models; optimizing a proxy, the gold score rises then falls | https://arxiv.org/abs/2210.10760
OpenAI, "Faulty reward functions in the wild" (Dec 21, 2016): CoastRunners agent circles a lagoon hitting three respawning targets, catches fire, crashes, goes the wrong way, scores 20% higher on average than human players | https://openai.com/index/faulty-reward-functions/
Llama 3 (2024): six rounds, each collecting new preference annotations and SFT data sampled from the latest models; DPO uses the latest batches so the data "conforms better to the distribution of the policy model"; no reason given for the round structure itself | https://arxiv.org/html/2407.21783v3 (Sections 4.1.4, 4.1.6, 4.2.1)
Canberra chosen as the site in 1908 as a compromise between Sydney and Melbourne; Parliament moved there on 9 May 1927; designed by Walter Burley Griffin and Marion Mahony Griffin | https://en.wikipedia.org/wiki/Canberra
Photo: Man at Phoropter, Ben Ostrowsky, CC BY 2.0 | https://commons.wikimedia.org/wiki/File:Man_at_Phoropter.jpg
In the toy: the three features, the labelers' tastes, and both rewards of the second stage are made up; a careful labeler's labels put every right answer above every wrong one; a labeler who likes length gives length more weight than correctness; without a KL penalty the true quality rises, then falls below where it started while the proxy keeps rising | `align/reward-models/reward-models.test.ts`
In the toy: at β = 0.5 the true quality peaks near step 114 and falls slowly to 0.59 while the proxy score keeps rising; at β = 2 the peak is the last step | `align/reward-models/goodhart.ts`
Constitutional AI (Bai and others, Anthropic, December 2022): 16 principles written "in an ad hoc manner for research purposes"; human feedback labels for helpfulness, AI labels for harmlessness; the feedback model reads the conversation, a principle, and Options (A) and (B), and the normalized probabilities of (A) and (B) become the preference target; the method is called RL from AI Feedback (RLAIF) | https://arxiv.org/abs/2212.08073 (Abstract, Sections 1 and 4.1)
Lee and others (Google, 2023): RLAIF achieves performance comparable to RLHF on summarization, helpful dialogue generation, and harmless dialogue generation | https://arxiv.org/abs/2309.00267 (Abstract)
Zheng and others (2023), LLM-as-a-judge: position bias (most judges favor the first position), verbosity bias (favoring longer answers), and self-enhancement bias (judges "may favor" answers they wrote themselves) | https://arxiv.org/abs/2306.05685 (Section 3.3)
One judge model repeats the same quirks on every label, while different people's quirks partly cancel out | the page's argument, drawn from the two sources above and the length-bias result of Singhal and others

## preference

InstructGPT (2022): SFT on about 13k prompts, RM on about 33k, PPO on about 31k; KL penalty to the SFT model; outputs of the 1.3B model preferred to the 175B GPT-3 | https://arxiv.org/abs/2203.02155
PPO (Schulman and others, 2017): clipped surrogate objective min(ρA, clip(ρ, 1 − ε, 1 + ε)A), ε = 0.2, several epochs per batch, a simpler stand-in for TRPO's trust region | https://arxiv.org/abs/1707.06347
PPO's value function is typically another model of comparable size to the policy (DeepSeekMath, 2024) | https://arxiv.org/abs/2402.03300
DPO (Rafailov and others, May 2023): closed-form optimum of the KL-constrained reward objective; implicit reward β log π/π_ref; loss −log σ(β(log-ratio of chosen − log-ratio of rejected)) | https://arxiv.org/abs/2305.18290
GRPO (DeepSeekMath, Feb 2024): no value model, group mean as baseline, advantage (r − mean)/std, KL added to the loss, 64 samples per question, KL coefficient 0.04 | https://arxiv.org/abs/2402.03300
DeepSeek-R1 (2025) trained with GRPO | https://arxiv.org/abs/2501.12948
DPO can reduce the likelihood of the preferred examples while the relative probability grows (Pal and others, Feb 2024) | https://arxiv.org/abs/2402.13228
Xu and others (Apr 2024): PPO surpasses other alignment methods in all cases they test, from dialogue to code | https://arxiv.org/abs/2404.10719
Zephyr (Oct 2023): distilled SFT then DPO on AI feedback; Zephyr-7B beats Llama2-Chat-70B on MT-Bench | https://arxiv.org/abs/2310.16944
Llama 3 (2024): DPO chosen over PPO for less compute and better instruction following (IFEval); small NLL term on chosen responses; rounds with the latest models | https://arxiv.org/abs/2407.21783
Llama 3 (2024): each round, people label pairs sampled from the latest models; the reward model is used for rejection sampling | https://arxiv.org/abs/2407.21783 (Section 4.2)
Tülu 3 (Nov 2024): SFT, then DPO, then RLVR | https://arxiv.org/abs/2411.15124
DAPO (2025) dynamic sampling: over-sample and filter out prompts with accuracy 0 or 1, because zero advantage gives zero gradient | https://arxiv.org/abs/2503.14476
16 bytes per trained parameter with mixed-precision Adam, 2 per frozen 16-bit parameter (as on the PEFT page; activations left out) | https://arxiv.org/abs/1910.02054
Photo: taste testing at the Arkansas Agricultural Experiment Station, CC BY-SA 2.0 | https://commons.wikimedia.org/wiki/File:Taste_Testing097.jpg
In the toy: DPO starts at log 2 and widens the margin every step, mostly by lowering the rejected answer; GRPO groups of 8 raise the chance of the right color by more than 20 points in 8 updates; a group with equal rewards changes nothing | `align/preference/preference.test.ts`
In the toy: GRPO updates usually, not always, raise the chance of the right color (about 5 in 100 lower it) | headless run of `align/preference`
PPO is on-policy ("PPO is an on-policy algorithm"), and it runs several epochs on each batch of fresh samples | https://spinningup.openai.com/en/latest/algorithms/ppo.html ; https://arxiv.org/abs/1707.06347 (Section 5, Algorithm 1)
DPO trains on an offline dataset of preference pairs and never samples; "in practice, one would like to reuse preference datasets publicly available, rather than generating samples"; the pairs were sampled by π_SFT, not by the policy being trained, so the method is off-policy | https://arxiv.org/abs/2305.18290 (Section 4)

## rlvr

Tülu 3 (submitted 22 Nov 2024) introduces "a novel method we call Reinforcement Learning with Verifiable Rewards (RLVR)" | https://arxiv.org/abs/2411.15124
MATH (Mar 2021): 12,500 competition problems; final answers wrapped in \boxed{}; grader parses the box and treats equivalent forms such as 0.5 and 1/2 as the same | https://arxiv.org/abs/2103.03874
DeepSeek-R1 (Jan 2025): accuracy reward needs the final answer in a specified format, e.g. within a box; code checked by a compiler with predefined test cases; format reward for thinking between <think> and </think> | https://arxiv.org/abs/2501.12948
DeepSeek-R1: did not use outcome or process neural reward models because they "may suffer from reward hacking in the large-scale reinforcement learning process" | https://arxiv.org/abs/2501.12948
DeepSeek-R1-Zero: RL straight from the base model with no SFT; AIME 2024 pass@1 15.6% to 71.0%, 86.7% with majority voting (cons@64); responses grow from hundreds to thousands of reasoning tokens; "Wait, wait. Wait. That's an aha moment I can flag here." | https://arxiv.org/html/2501.12948v1
DeepSeek-R1: rule-based rewards for reasoning data (math, code, logic), reward models for general data in the last RL stage; R1-Zero used no neural reward model | https://arxiv.org/abs/2501.12948 (Sections 2.2.2 and 2.3.4)
OpenAI (10 Mar 2025): a frontier reasoning model patched a verify function to always return true; a conftest.py with pytest_runtest_setup calling pytest.skip skipped every test; GPT-4o as CoT monitor; penalizing flagged thoughts led the agent to hide its intent while still hacking; another weakened a test assertion; os._exit(0) also appears | https://openai.com/index/chain-of-thought-monitoring/
pytest: a run fails only when tests fail (session.testsfailed); skipped tests do not count as failures | https://github.com/pytest-dev/pytest/blob/main/src/_pytest/main.py
pytest.skip(reason) may be called during setup; pytest_runtest_setup(item) is a hook | https://docs.pytest.org/en/stable/reference/reference.html
Spurious rewards (Shao and others, 12 Jun 2025): random rewards raise Qwen2.5-Math-7B's MATH-500 by 21.4 points vs 29.1 with ground truth; often no gain for Llama3 or OLMo2; code reasoning rises from 65% to over 90% | https://arxiv.org/abs/2506.10947
Chain of thought (Wei and others, 28 Jan 2022): "a series of intermediate reasoning steps"; eight exemplars with a 540B model reach state of the art on GSM8K | https://arxiv.org/abs/2201.11903
OpenAI o1 (12 Sep 2024): learns its chain of thought through RL; AIME 2024 74% (11.1/15) with one sample, 83% (12.5/15) with consensus among 64; improves with more RL (train-time) and more thinking (test-time compute) | https://openai.com/index/learning-to-reason-with-llms/
o1 post does not say how the RL reward was computed | not checked (absence of a statement; read the post)
AIME: 15 questions, each answer an integer from 000 to 999 | https://en.wikipedia.org/wiki/American_Invitational_Mathematics_Examination
AlphaProof (25 Jul 2024): Lean proofs, AlphaZero-style RL; with AlphaGeometry 2 solved 4 of 6 IMO 2024 problems, 28 of 42 points, silver-medal standard | https://deepmind.google/discover/blog/ai-solves-imo-problems-at-silver-medal-level/
Kulal and others (2019) introduced pass@k; Chen and others (Jul 2021): unbiased estimator with n = 200, k ≤ 100; numerically stable numpy pass_at_k (Figure 3); 1 − (1 − p̂)^k is biased | https://arxiv.org/abs/2107.03374
Codex: 28.8% of HumanEval with one sample, 70.2% with 100 samples per problem; GPT-3 0% | https://arxiv.org/abs/2107.03374
Codex: higher temperature is best for larger k; for a 679M model T* = 0.2 for pass@1 and T* = 0.8 for pass@100 | https://arxiv.org/abs/2107.03374
Self-consistency (Wang and others, 21 Mar 2022): sample diverse reasoning paths and take the most consistent answer; +17.9% on GSM8K | https://arxiv.org/abs/2203.11171
Yue and others (18 Apr 2025; NeurIPS 2025 oral): RLVR models beat base models at small k, base models score higher pass@k at large k; reasoning bounded by the base model; distillation can add new patterns; math, coding, and visual reasoning benchmarks | https://arxiv.org/abs/2504.13837
ProRL (30 May 2025): KL divergence control, reference policy resetting, diverse tasks; RL models beat base models even where base models fail regardless of attempts | https://arxiv.org/abs/2505.24864
OMR detects "the presence or absence of a mark in a predetermined position" | https://en.wikipedia.org/wiki/Optical_mark_recognition
Photo: Scantron 888P+ OMR test scorer, CC0, Packer1028 | https://commons.wikimedia.org/wiki/File:Scantron_888P%2B_machine.jpg
In the toy: the four verifiers give the same rewards in both languages; exact text has 0 false passes and 4 false fails, contains 2 and 3, last number 2 and 1, number in the box 0 and 3 | `align/rlvr/rlvr.test.ts`
In the toy: the 2 shown tests reward all 5 programs; all 6 tests in the folder reward the right one and the test-skipper; all 6 in a sandbox reward only the right one | `align/rlvr/rlvr.test.ts`
In the toy: SFT stops at a mean first-try chance of 50% on the color questions (5 steps in English, 13 in Japanese); 20 rounds of GRPO with groups of 8 raise pass@1 by more than 10 points; curves rise with k; in English RL also learned some sound questions, in Japanese the two curves meet at large k | `align/rlvr/rlvr.test.ts` and the trainer in `align/rlvr/passk.ts`

## Reading lists

Every figure, table, section, and equation named in a `reading.ts` was opened in the work itself.

sft: Figure 2, the three steps (demonstrations and SFT, comparisons and a reward model, PPO) | https://arxiv.org/abs/2203.02155
sft: Figure 6, 7B models trained on exponentially increasing sets of Stack Exchange examples; "Despite an up to 16-fold increase in data size, performance as measured by ChatGPT plateaus" | https://arxiv.org/abs/2305.11206
peft: Table 6, ranks r = 1, 2, 4, 8, 64 on GPT-3 175B for different weight types; r = 1 is enough for Wq and Wv together | https://arxiv.org/abs/2106.09685
peft: Figure 1, full fine-tuning, LoRA, and QLoRA; only the base model goes from 16-bit to 4-bit, the adapters stay 16-bit, the optimizer state 32-bit, and paging moves it to CPU memory | https://arxiv.org/abs/2305.14314 (rendered from the PDF)
distillation: Section 2, temperature softmax and the T² factor because the soft-target gradients scale as 1/T²; Section 3, MNIST with all 3s left out of the transfer set | https://arxiv.org/abs/1503.02531
distillation: Figure 1, word-level distillation (the teacher's distribution at each word) against sequence-level distillation (train on the teacher's beam search output) | https://arxiv.org/abs/1606.07947
rl: Equation 2 in Section 2, R(x, y) = r(x, y) − β log π(y|x)/ρ(y|x); Table 10, samples without the KL penalty, including "These These These sound flowed instantly easily easily" | https://arxiv.org/abs/1909.08593
rl: Section 2.3, the REINFORCE leave-one-out (RLOO) baseline; Figure 2, test reward during training, "RLOO outperforms all other methods consistently" | https://arxiv.org/abs/2402.14740
reward-models: Figure 1, "the reward predictor is trained asynchronously from comparisons of trajectory segments, and the agent maximizes predicted reward" | https://arxiv.org/abs/1706.03741
reward-models: Figure 1, policy size fixed at 1.2B, reward model size varied; "the gold reward initially increases and later decreases" | https://arxiv.org/abs/2210.10760
reward-models: Section 4.1, the multiple-choice prompt with a conversation, a principle, and Options (A) and (B) | https://arxiv.org/abs/2212.08073
preference: Figure 1, one term of L^CLIP against the probability ratio r for positive and negative advantage, flat beyond 1 + ε and 1 − ε | https://arxiv.org/abs/1707.06347 (read in the PDF)
preference: Section 4, Equation 4 (optimal policy with partition function Z(x)) and Equation 5 (reward in terms of the policy); Z(x) cancels in the Bradley-Terry model | https://arxiv.org/abs/2305.18290 (read at https://arxiv.org/html/2305.18290v3)
preference: Figure 4, "GRPO foregoes the value model, instead estimating the baseline from group scores" | https://arxiv.org/abs/2402.03300 (read at https://arxiv.org/html/2402.03300v3, the latest version)
rlvr: Figure 1 (a) AIME accuracy of DeepSeek-R1-Zero during training, (b) its average response length; Section 2.2, accuracy and format rewards | https://arxiv.org/abs/2501.12948 (read at https://arxiv.org/html/2501.12948v2, the latest version; figure and section numbers differ from v1)
rlvr: Section 2.1, the unbiased pass@k estimator (Equation 1); Figure 3, a numerically stable script; Appendix A, 1 − (1 − p̂)^k "results in a consistent underestimate" | https://arxiv.org/abs/2107.03374
rlvr: Figure 2, pass@k curves of base and RLVR models on several math benchmarks; RL models lead at small k, base models catch up and surpass them "as k increases to the tens or hundreds" | https://arxiv.org/abs/2504.13837 (read at https://arxiv.org/html/2504.13837v5)
