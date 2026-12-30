# Sources for phase `pretrain`

claim | source URL

## Texts used by the demos

English book for the quality model and the letter-level model: "Alice's Adventures in Wonderland", chapters 1 to 6, reused from phase `nlp` | https://www.gutenberg.org/files/11/11-0.txt
Japanese book for the quality model: 杜子春 by Akutagawa Ryunosuke, reused from phase `nlp` | https://www.aozora.gr.jp/cards/000879/card43015.html
The 15 web pages, the test questions, and the raw web lines in `data/pages.ts` are made up, and the page says so | written for this course

## data

The largest LLaMA models (33B and 65B) were trained on 1.4T tokens, the smaller ones on 1.0T | https://arxiv.org/abs/2302.13971 (Table 2, Figure 1)
LLaMA mixture: CommonCrawl 67%, C4 15%, GitHub 4.5%, Wikipedia 4.5%, Books 4.5%, ArXiv 2.5%, StackExchange 2.0%; epochs 2.45 for Wikipedia and 2.23 for Books, 1.10 for CommonCrawl | https://arxiv.org/abs/2302.13971 (Table 1)
Common Crawl collects since 2008 and access is free | https://commoncrawl.org/overview
CC-MAIN-2026-51 holds about 2.36 billion pages, 434.23 TiB uncompressed, crawled December 1 to 14, 2026 | https://commoncrawl.org/blog/december-2026-crawl-archive-now-available
CCBot checks robots.txt first and stops on Disallow for CCBot | https://commoncrawl.org/faq
FineWeb: 15 trillion tokens from 96 snapshots (2024) | https://arxiv.org/abs/2406.17557
FineWeb extracted text from WARC with trafilatura because WET kept too much boilerplate; fastText English score >= 0.65; MinHash on 5-grams with 112 hashes in 14 buckets of 8, targeting 75% similarity; per-snapshot dedup because global dedup gave little improvement; C4 terminal punctuation rule not used because it removed about 30% of tokens; PII removal of email and public IP addresses with regex | https://arxiv.org/html/2406.17557v2
FineWeb-Edu: Llama-3-70B-Instruct rated 460,000 pages from 0 to 5; a classifier on those ratings; threshold 3 | https://arxiv.org/html/2406.17557v2
Gopher filters: 50 to 100,000 words, stop word rule with "the, be, to, of, and, that, have, with", symbol-to-word ratio 0.1 for hash and ellipsis, 90% of lines with bullets | https://arxiv.org/abs/2112.11446 (Appendix A, "Quality Filtering")
C4 heuristics: terminal punctuation, at least 3 sentences, lines of at least 5 words, bad words list, javascript lines, lorem ipsum, curly bracket, policy lines, three-sentence dedup, langdetect >= 0.99 | https://arxiv.org/html/1910.10683v4 (Section 2.2)
GPT-3 quality filter: logistic regression with WebText, Wikipedia, and web books as positives against unfiltered Common Crawl, resampled with a Pareto draw; fuzzy dedup with Spark MinHashLSH | https://arxiv.org/abs/2005.14165 (Appendix A)
GPT-3 removed 13-gram overlaps with test sets; a bug left some overlaps and retraining was not feasible | https://arxiv.org/abs/2005.14165 (Section 2.2, Appendix C)
GPT-3 trains on 2048-token sequences, packing documents separated by an end of text token | https://arxiv.org/abs/2005.14165 (Appendix B)
C4 had a 61-word sentence repeated over 60,000 times; dedup models emit memorized text ten times less often | https://arxiv.org/abs/2107.06499
C4's blocklist filtering disproportionately removes text from and about minority individuals | https://arxiv.org/abs/2104.08758
A GPT-3 style quality filter favors newspapers from larger schools in wealthier, educated, urban ZIP codes | https://arxiv.org/abs/2201.10474
MinHash: Andrei Broder, 1997, used in AltaVista to find duplicate pages; P(min equal) = Jaccard | https://en.wikipedia.org/wiki/MinHash
Chance of being caught with b bands of r rows: 1 - (1 - J^r)^b; 0.77 at J = 0.75 with 14 bands of 8 | arithmetic, `data.test.ts`
Japan, Copyright Act Article 30-4, and its "unreasonably prejudice" proviso | https://www.bunka.go.jp/english/policy/copyright/pdf/94055801_01.pdf (Japan Copyright Office, May 2024)
EU AI Act Article 53(1)(c) and (d), applying from 2 August 2025, with the opt-out of Article 4(3) of Directive (EU) 2019/790 | https://artificialintelligenceact.eu/article/53/
Bartz v. Anthropic: June 23, 2025 ruling that training on purchased books was fair use, pirated copies sent to trial | https://en.wikipedia.org/wiki/Bartz_v._Anthropic
Kadrey v. Meta: June 2025 summary judgment for Meta on fair use, limited to the plaintiffs' arguments | https://en.wikipedia.org/wiki/Artificial_intelligence_and_copyright
The New York Times v. Microsoft and OpenAI, filed December 27, 2023, still pending as of December 2026 | https://en.wikipedia.org/wiki/The_New_York_Times_v._Microsoft_and_OpenAI
Karl von Frisch shared the 1973 Nobel Prize in Physiology or Medicine; dance angle gives direction to the sun, waggle time gives distance (used in a made-up page) | https://en.wikipedia.org/wiki/Karl_von_Frisch
Basho's frog haiku, 古池や蛙飛び込む水の音; Basho lived 1644 to 1694 (used in a made-up page) | https://en.wikipedia.org/wiki/Old_pond
Internet Archive founded in 1996 and archiving the web since 1996 (photo caption) | https://en.wikipedia.org/wiki/Internet_Archive

## training

LLaMA batch size 4M tokens for every model; AdamW with beta1 0.9, beta2 0.95, cosine schedule to 10% of the peak, weight decay 0.1, gradient clipping 1.0, 2,000 warmup steps; most tokens used once except Wikipedia and Books | https://arxiv.org/abs/2302.13971 (Section 2.3, 2.4, Table 2)
GPT-3: Adam with beta1 0.9, beta2 0.95, eps 1e-8, global norm clipping at 1.0, cosine decay to 10% over 260B tokens, linear warmup over 375M tokens, weight decay 0.1 | https://arxiv.org/abs/2005.14165 (Appendix B)
Llama 3 405B: AdamW, peak 8e-5, 8,000 warmup steps, cosine to 8e-7 over 1,200,000 steps; batch 4M tokens, then 8M after 252M tokens, then 16M after 2.87T tokens; "few loss spikes" | https://arxiv.org/abs/2407.21783 (Section 3.4.1)
Llama 3 405B: 466 job interruptions in a 54-day period, 47 planned and 419 unexpected, about 78% of the unexpected ones confirmed or suspected hardware issues; up to 16K H100 GPUs (16,384, Table 4) | https://arxiv.org/abs/2407.21783 (Section 3.3.4, Table 5)
Llama 3 trains on 8K sequences without activation checkpointing (the second meaning of checkpoint) | https://arxiv.org/abs/2407.21783 (Section 3.3.2)
AdamW: Loshchilov and Hutter, submitted November 2017, ICLR 2019; L2 regularization and weight decay are not equivalent for Adam; decoupled weight decay | https://arxiv.org/abs/1711.05101
GPT-3 calls its optimizer Adam; Appendix B: all models use weight decay of 0.1, citing Loshchilov and Hutter [LH17] | https://ar5iv.labs.arxiv.org/html/2005.14165
Mixed precision training: Micikevicius and others, 2017, FP32 master copy of the weights, loss scaling, nearly 2x less memory | https://arxiv.org/abs/1710.03740
Summit: ORNL, TOP500 first from June 2018, 4,608 nodes, 9,216 POWER9 CPUs and 27,648 NVIDIA V100 GPUs, retired November 2024 (photo caption) | https://en.wikipedia.org/wiki/Summit_(supercomputer)
The best checkpoint interval sqrt(2CM), from minimizing C/tau + tau/(2M); 18 minutes for M = 170 min and C = 1 min (C made up, and said so on the page) | derived on the page; the first-order result is usually credited to J. W. Young, Communications of the ACM 17(9), 1974, DOI 10.1145/361147.361115, not checked (paper not open), so the page does not name it
Batch 32 beats batch 128 on the same number of examples (19,200); resumed runs with full state match uninterrupted runs exactly | measured, `training.test.ts` and `shared.test.ts`

## stability

OPT-175B: 175B parameters, Meta AI, released May 3, 2022 (model card), trained mostly in late 2021 (metaseq chronicles `56_percent_update.md`, December 16, 2021); FP16 weights with Adam state in FP32 and dynamic loss scaling; hardware failures over about 2 months; loss divergences fixed by lowering the learning rate and restarting from an earlier checkpoint; divergence correlated with the loss scalar crashing to 0 and final-layer activation norms spiking; gradient clipping lowered from 1.0 to 0.3 | https://arxiv.org/abs/2205.01068 (Section 2.5)
PaLM 540B: loss spikes roughly 20 times despite gradient clipping; restarted about 100 steps before the spike and skipped about 200 to 500 batches; replaying the same batches from an earlier checkpoint gave no spike | https://arxiv.org/abs/2204.02311 (Section 5.1)
Wortsman and others, Google DeepMind, 2023: instabilities of large Transformer runs reproduce in small models at high learning rates; qk-layernorm and z-loss mitigate them; longer warmup reduces learning rate sensitivity | https://arxiv.org/abs/2309.14322
ViT-22B: divergent training loss after a few thousand steps at about 8B parameters, from extremely large attention logits giving almost one-hot attention; LayerNorm on queries and keys fixes it | https://arxiv.org/abs/2302.05442 (Section 2)
Gradient norm clipping: Pascanu, Mikolov, Bengio 2013; element-wise clipping proposed earlier by Mikolov; "in practice both variants behave similarly" | https://arxiv.org/abs/1211.5063 (Section 3.2)
GPT-3 and LLaMA clip the global gradient norm at 1.0 | https://arxiv.org/abs/2005.14165 (Appendix B), https://arxiv.org/abs/2302.13971 (Section 2.3)
GPT-2 scales the weights of residual layers at initialization by 1/sqrt(N), N the number of residual layers | https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf (Section 2.3)
torch.nn.utils.clip_grad_norm_ clips by total norm and returns the total norm | https://docs.pytorch.org/docs/stable/generated/torch.nn.utils.clip_grad_norm_.html
fp16: 1 sign, 5 exponent, 10 stored significand bits; max 65,504; smallest subnormal 2^-24, about 5.96e-8; about 3.3 decimal digits | https://en.wikipedia.org/wiki/Half-precision_floating-point_format
bf16: 1 sign, 8 exponent, 7 stored significand bits; max about 3.39e38; smallest subnormal 2^-133, about 9.2e-41; developed by Google Brain | https://en.wikipedia.org/wiki/Bfloat16_floating-point_format
fp32: max about 3.40e38; smallest subnormal 2^-149, about 1.4e-45; about 7.2 decimal digits | https://en.wikipedia.org/wiki/Single-precision_floating-point_format
Loss scaling: overflow gives infinities and NaNs; skip the update when an overflow is detected and lower the scale | https://arxiv.org/abs/1710.03740 (Section 3.2)
Llama 3 405B trained in BF16 (BF16 MFU 38 to 43%) | https://arxiv.org/abs/2407.21783 (Section 3.3.2, Table 4)
Ariane 501, 4 June 1996: broke up about 40 seconds after flight start; a 64-bit floating-point value converted to a 16-bit signed integer raised an Operand Error (photo caption) | https://www-users.cse.umn.edu/~arnold/disasters/ariane5rep.html (ESA/CNES Inquiry Board report, J. L. Lions)
The toy runs: at peak 0.2 three of four starts collapse to the letter-frequency loss with no live neurons, 300 warmup steps save all four, at 0.5 no warmup helps; clipping at 1 is on in every run | measured, `stability.test.ts`
The five diagnosis logs are made up from formulas, and the page says so | `logs.ts`

## scaling-laws

Kaplan and others, OpenAI, arXiv January 2020: models from 768 to 1.5 billion non-embedding parameters; power laws in N, D, C when not bottlenecked by the other two, trends over more than six orders of magnitude; performance depends weakly on depth versus width; L(N) = (Nc/N)^alphaN with alphaN about 0.076 and Nc about 8.8e13; must flatten out before zero loss; diminishing returns if N or D is fixed while the other grows; trends contradict each other far beyond the studied range | https://arxiv.org/abs/2001.08361 (Section 1.1, 1.2, 6.3)
Doubling N multiplies loss by 2^-0.076, about 0.949 | arithmetic
GPT-4 final loss predicted by fitting L(C) = aC^b + c with an irreducible loss term to models with at most 10,000x less compute, made shortly after the run started without partial results | https://arxiv.org/abs/2303.08774 (Section 3.1)
Wei and others 2022: an ability is emergent if it is not present in smaller models but is present in larger models; BIG-Bench arithmetic (3-digit addition and subtraction, 2-digit multiplication), GPT-3 jumps above random at 2e22 FLOPs, 13B parameters | https://arxiv.org/abs/2206.07682 (Sections 2, 3)
Schaeffer, Miranda, Koyejo (Stanford) 2023: emergent abilities may come from nonlinear or discontinuous metrics, smooth under token edit distance; too little test data hides small scores; "nothing in this paper should be interpreted as claiming that large language models cannot display emergent abilities" | https://arxiv.org/abs/2304.15004 (Abstract, Sections 2, 3, 6)
Llama 3: two-step forecast, compute to normalized NLL of the correct answer, then a sigmoid from NLL to accuracy on ARC Challenge, extrapolating over four orders of magnitude, slightly underestimating the flagship model | https://arxiv.org/abs/2407.21783 (Section 3.2.1)
ARC: natural grade-school science questions; the Challenge Set holds the questions that retrieval and co-occurrence baselines get wrong | https://arxiv.org/abs/1803.05457
Slide rule: log scales turn multiplication into addition; obsolete after the HP-35 of 1972 became inexpensive in the mid-1970s (photo caption) | https://en.wikipedia.org/wiki/Slide_rule
The toy ladders: a straight line through the four smallest models predicts 1.52 for the largest against a measured 1.80; a fit with a floor on five predicts within 0.03; on the data ladder no fit to the small runs sees the bend | measured, `scaling-laws.test.ts`
The emergence stage uses made-up per-token loss 2 · (N/1e7)^-0.4, and the page says so | `emergence.ts`

## compute-optimal

C = 6ND: forward pass about 2N FLOPs per token (multiply-accumulate), backward about twice that; context-dependent attention terms are a small fraction when d_model > n_ctx/12 and are left out | https://arxiv.org/abs/2001.08361 (Section 2.1, Table 1)
Kaplan: N_opt grows as C^0.73, D as C^0.27 | https://arxiv.org/abs/2001.08361 (Section 1.2, Equation 1.8), https://arxiv.org/abs/2203.15556 (Table 2)
Hoffmann and others (DeepMind) 2022: over 400 models from 70M to over 16B parameters on 5 to 500B tokens; model size and tokens should be scaled equally; Chinchilla 70B on 1.4T tokens, same compute as Gopher, outperforms Gopher (280B), GPT-3 (175B), Jurassic-1, MT-NLG; GPT-3 and Gopher trained on 300B tokens; Table 3 gives 20.2B tokens for 1B parameters and 205.1B for 10B; parametric fit E 1.69, A 406.4, B 410.7, alpha 0.34, beta 0.28; Kaplan used a fixed number of tokens and one learning-rate schedule | https://arxiv.org/abs/2203.15556 (Abstract, Tables 1 to 3, Sections 2, 3.3)
Besiroglu, Erdil, Barnett, You (Epoch AI) 2024: reconstructed data; published fit fails to describe it, rounded estimates biased, inconsistent with Approaches 1 and 2, confidence intervals would need over 600,000 experiments where fewer than 500 were likely run; refit E 1.8172, A 482.01, B 2085.43, alpha 0.3478, beta 0.3658; about 20 tokens per parameter (point estimate 25.6) | https://arxiv.org/abs/2404.10102
Pearce and Song 2024: much of the Kaplan and Chinchilla discrepancy comes from counting non-embedding parameters at small scale | https://arxiv.org/abs/2406.12907
Porian, Wortsman, Jitsev, Schmidt, Carmon 2024: three factors, last-layer cost, warmup duration, scale-dependent optimizer tuning; careful learning-rate decay is not essential | https://arxiv.org/abs/2406.19146
Optimum under L = E + A/N^alpha + B/D^beta with C = 6ND: N_opt = G (C/6)^(beta/(alpha+beta)), G = (alpha A / beta B)^(1/(alpha+beta)) | derived, checked numerically in `compute-optimal.test.ts`
LLaMA: Hoffmann recommends a 10B model on 200B tokens, yet a 7B model keeps improving after 1T tokens; LLaMA 7B has 6.7B parameters and 1.0T tokens | https://arxiv.org/abs/2302.13971 (Section 1, Table 2)
Llama 3: flagship 405B on 15.6T tokens with 3.8e25 FLOPs; scaling law (alpha, A) = (0.53, 0.29) suggests 402B on 16.55T tokens; IsoFLOP curves get flatter around the minimum as budget grows; smaller models trained much longer than compute-optimal perform better than compute-optimal models at the same inference budget; BF16 MFU 38 to 43%; 466 interruptions in a 54-day period | https://arxiv.org/abs/2407.21783 (Sections 1, 3.2.1, 3.3)
Llama 3 8B and 70B pretrained on 15T+ tokens | https://github.com/meta-llama/llama3/blob/main/MODEL_CARD.md
Llama 3.1 405B: 30.84M H100-80GB GPU hours | https://github.com/meta-llama/llama-models/blob/main/models/llama3_1/MODEL_CARD.md
H100 SXM BF16 Tensor Core 1,979 teraFLOPS with sparsity, so about 989 dense | https://www.nvidia.com/en-us/data-center/h100/
Villalobos and others (Epoch AI) 2024: effective stock of public human text about 4e14 tokens, fully used around 2028, between 2026 and 2032 | https://arxiv.org/abs/2211.04325
Muennighoff and others 2023: up to 4 epochs of repeated data gives negligible changes to loss versus unique data; with more repetition the value of added compute decays to zero | https://arxiv.org/abs/2305.16264
Cray-1: first installed at Los Alamos in 1976, 160 MFLOPS; photo at the Computer History Museum (photo caption) | https://en.wikipedia.org/wiki/Cray-1, https://commons.wikimedia.org/wiki/File:Cray-1_(1).jpg
The toy IsoFLOP runs: the best size sits inside the ladder at each budget and grows with the budget | measured, `compute-optimal.test.ts`

## decoding

Holtzman, Buys, Du, Forbes, Choi (University of Washington) ICLR 2020: maximization-based decoding such as beam search leads to text that is "bland, incoherent, or gets stuck in repetitive loops"; nucleus sampling keeps the smallest set whose probability sums to at least p; human text has higher variance in per-token probability than beam search text (Figure 2); the probability of a repeated phrase increases with each repetition (Figure 4); flat distributions make a small k bad and peaked ones make a large k bad (Figure 5); directed generation such as translation uses beam search because output is "tightly scoped by the input"; examples use GPT-2 Large | https://arxiv.org/abs/1904.09751
Fan, Lewis, Dauphin (Facebook AI Research) 2018: stories sampled from the k = 10 most likely candidates | https://arxiv.org/abs/1805.04833 (Section 5.4)
Nguyen and others 2024 (ICLR 2025): min-p keeps tokens with probability at least p_base times p_max; claimed better than top-p | https://arxiv.org/abs/2407.01082 (Section 3)
Schaeffer, Kazdan, Denisov-Blanch 2025: reanalysis finds min-p does not outperform the baselines in quality, diversity, or their trade-off | https://arxiv.org/abs/2506.13681
Keskar, McCann, Varshney, Xiong, Socher (Salesforce Research) 2019, CTRL: penalized sampling discounts previously generated tokens; "greedy sampling and theta about 1.2 yields a good balance between truthful generation and lack of repetition"; sampling is detrimental when a question has one right answer (Figure 1) | https://arxiv.org/abs/1909.05858 (Section 4.1)
Hugging Face Transformers: warpers applied in the order temperature, top-k, top-p, min-p; the repetition penalty multiplies negative scores and divides positive ones and counts prompt tokens for decoder-only models; defaults do_sample False, num_beams 1, temperature 1.0, top_k 50, top_p 1.0, max_length 20, length_penalty 1.0 (score divided by length); no_repeat_ngram_size | https://github.com/huggingface/transformers/blob/main/src/transformers/generation/utils.py (`_get_logits_processor`), https://github.com/huggingface/transformers/blob/main/src/transformers/generation/logits_process.py, https://github.com/huggingface/transformers/blob/main/src/transformers/generation/configuration_utils.py (`_get_default_generation_params`)
Stahlberg and Byrne, EMNLP 2019: exact search on a Transformer base model for the WMT15 English-German test set; for more than 50% of sentences the global best is the empty translation; NMT needs "just the right amount of beam search errors" | https://arxiv.org/abs/1908.10090
Knucklebones (astragali) are an early chance device and a precursor of dice; the bone is not symmetric, broad sides about 0.38, narrow about 0.12 (Maistrov) | https://en.wikipedia.org/wiki/Knucklebones
Photo: lead and bronze astragaloi (37) and a bronze cube die (38), Kanellopoulos Museum, Athens | https://commons.wikimedia.org/wiki/File:Lead_and_bronze_astragaloi_and_dice,_Kanellopoulos_Museum,_225060.jpg
The demo model: Witten-Bell smoothed 3-gram counts equal the language model page's `chance`; nine paragraphs in ten counted (1,748 English words, 1,079 Japanese); 1,748^5 is about 1.6e16 and 1,079^5 about 1.5e15; beam search beats greedy on the tree contexts; per word, beam text is the most likely and the held-out paragraph the least; greedy loops and the penalty breaks most of it | measured, `decoding.test.ts`
