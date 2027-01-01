# Sources for phase `nlp`

claim | source URL

## Texts and data used by the demos

English book: "Alice's Adventures in Wonderland", chapters 1 to 6 | https://www.gutenberg.org/files/11/11-0.txt
Japanese book: 杜子春 by Akutagawa Ryunosuke, first published in July 1920, whole text, with reading marks removed | https://www.aozora.gr.jp/cards/000879/card43015.html

## nlp-basics

The Georgetown-IBM demonstration of 1954: more than sixty Russian sentences, six grammar rules, 250 vocabulary items, IBM 701 | https://en.wikipedia.org/wiki/Georgetown%E2%80%93IBM_experiment
IBM alignment models published in 1988, 1990, and 1993, and used by most statistical translation systems until neural ones took over | https://en.wikipedia.org/wiki/IBM_alignment_models
Bengio et al. trained a neural network to predict words, 2003 | https://www.jmlr.org/papers/v3/bengio03a.html
Google Translate began to use neural translation in November 2016 | https://en.wikipedia.org/wiki/Google_Neural_Machine_Translation
Zipf's law as a rough 1/rank rule | https://en.wikipedia.org/wiki/Zipf%27s_law
Slope near -1, and about half of the different words seen once, in the two books | worked out, `nlp-basics.test.ts`
Winograd schema challenge proposed by Hector Levesque in 2012 | https://en.wikipedia.org/wiki/Winograd_schema_challenge
A vocabulary of 20,000 gives 400 million pairs and 8 trillion triples | arithmetic

## tokenization

BPE was described by Philip Gage in 1994 as a compression method | https://en.wikipedia.org/wiki/Byte-pair_encoding
Sennrich, Haddow, and Birch (University of Edinburgh) used BPE to cut words for translation, 2015 | https://arxiv.org/abs/1508.07909
GPT-2 vocabulary: 256 bytes, 50,000 merges, and the end-of-text token make 50,257. Its rule for cutting text before the merges | https://github.com/openai/gpt-2/blob/master/src/encoder.py and https://github.com/openai/tiktoken/blob/main/tiktoken_ext/openai_public.py
Llama 3 has a vocabulary of 128K tokens | https://arxiv.org/abs/2407.21783
GPT-4 and GPT-3.5 use cl100k_base, GPT-4o uses o200k_base | https://github.com/openai/tiktoken/blob/main/tiktoken/model.py
"The cat sleeps on the chair." is 7 tokens in both, its Japanese version is 14 and 10, and "strawberry" is "str", "aw", "berry" in cl100k_base, while " strawberry" with a leading space is one token | measured with a small encoder and the published vocabularies, https://openaipublic.blob.core.windows.net/encodings/cl100k_base.tiktoken and https://openaipublic.blob.core.windows.net/encodings/o200k_base.tiktoken
cl100k_base cuts numbers into groups of up to three digits from the left | the pattern `\p{N}{1,3}` in https://github.com/openai/tiktoken/blob/main/tiktoken_ext/openai_public.py
LLaMA splits all numbers into individual digits | https://arxiv.org/abs/2302.13971
Cutting from the right, forced with commas, improved addition by GPT-3.5 and GPT-4 | https://arxiv.org/abs/2402.14903
Translations of the same text differ in token length by up to 15 times | https://arxiv.org/abs/2305.15425
Tokens that hardly appear in training, such as SolidGoldMagikarp, cause unwanted behavior | https://arxiv.org/abs/2405.05417
The type case is in the Shafer Museum, Winthrop, Washington | https://commons.wikimedia.org/wiki/File:Winthrop,_WA_-_Shafer_Museum_037_-_printer%27s_job_case,_etc..jpg

## embeddings

The training sentences and the word "zorp" are made up | written for this page
The vectors in `glove.txt` are 2,078 words of glove-wiki-gigaword-50, which is GloVe trained on Wikipedia 2014 and Gigaword 5, 6 billion tokens, 50 numbers each, scaled to length 1 and rounded to 8 bits | https://github.com/RaRe-Technologies/gensim-data and https://github.com/stanfordnlp/GloVe
GloVe vectors are published under the Public Domain Dedication and License | https://github.com/stanfordnlp/GloVe/blob/master/README.md
GloVe was developed at Stanford and launched in 2014 | https://en.wikipedia.org/wiki/GloVe
"You shall know a word by the company it keeps", Firth, 1957 | https://en.wikipedia.org/wiki/John_Rupert_Firth
Word2vec by Mikolov and colleagues at Google, 2013, and the king, man, woman, queen example. The words of the question are left out of the answers | https://arxiv.org/abs/1301.3781
Negative sampling: 2 to 5 random words for large data, 5 to 20 for small, drawn by frequency to the power 3/4 | https://arxiv.org/abs/1310.4546
"Man is to computer programmer as woman is to homemaker", Google News vectors, 2016, Boston University and Microsoft Research | https://arxiv.org/abs/1607.06520
Removing the gender direction mostly hides the bias, 2019 | https://arxiv.org/abs/1903.03862
ELMo, February 2018, from a bidirectional language model built from LSTMs | https://arxiv.org/abs/1802.05365
BERT, October 2018 | https://arxiv.org/abs/1810.04805
Less than 5% of the variance of contextual vectors is explained by a static one | https://arxiv.org/abs/1909.00512
GPT-2 small has a table of 50,257 rows of 768 numbers | https://github.com/openai/gpt-2/blob/master/src/model.py
The test in the jobs stage, naming the side from the five closest jobs, follows Gonen and Goldberg | https://arxiv.org/abs/1903.03862
Results of the analogies, the leaning of the jobs, 38 and 31 of 42 jobs, and the neighbors of apple and bank | worked out, `embeddings.test.ts`

## language-models

Shannon made text by opening a book at random and looking for the last word, 1948 | https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf, section 3
Markov counted vowels and consonants in the first 20,000 letters of Eugene Onegin, 1913 | https://en.wikipedia.org/wiki/Andrey_Markov
The portrait of Andrey Markov is dated 1886 | https://commons.wikimedia.org/wiki/File:Andrei_Markov.jpg
Smoothing in the demo: method of Witten and Bell, 1991 | https://doi.org/10.1109/18.87000
Neural language model with word features, a tanh hidden layer, and a softmax, 2003 | https://www.jmlr.org/papers/volume3/bengio03a/bengio03a.pdf
GPT-3: 175 billion parameters, window of 2,048 tokens, 2020 | https://arxiv.org/abs/2005.14165
Models from 2024 that read more than 100,000 tokens: Claude 3.0 (200k) and GPT-4 Turbo (128k) are named in the abstract of the Gemini 1.5 report | https://arxiv.org/abs/2403.05530
50,000 to the power 4 is about 6 x 10^18 | arithmetic
Best n of 2 on new pages, infinite perplexity without smoothing, and the share of contexts with one known next word | worked out, `language-models.test.ts`
N-gram language models are used to filter web text (CCNet keeps pages with low perplexity) | https://arxiv.org/abs/1911.00359

## attention

Attention for translation, September 2014. A fixed-length vector is a bottleneck, above all for long sentences | https://arxiv.org/abs/1409.0473
The formula, the reason for the square root, the causal mask set to minus infinity, 8 heads of size 64, and "the total computational cost is similar to that of single-head attention with full dimensionality" | https://arxiv.org/abs/1706.03762, sections 3.2.1 to 3.2.3
The words, queries, keys, and values of the first two stages are set by hand | written for this page
Averages of the scaling stage | worked out, `attention.test.ts`
The worked example of the square-root section: four random signs give a variance of 4, softmax of 1, 0, -1 and of 8, 0, -8, and the sums of p(1 - p) | worked out, `attention.test.ts`
The slope of a softmax weight with respect to its own score is p(1 - p) | calculus, the derivative of e^s / (e^s + c)
Image generators use cross-attention to follow a prompt | https://arxiv.org/abs/2112.10752
FlashAttention gives the exact result without storing the n x n table | https://arxiv.org/abs/2205.14135
Cost of the block: 4nd^2 for the four projections, 8nd^2 for an MLP of width 4d, and 2n^2d for the two products, equal at n = 6d | arithmetic
The card catalog is at the Library of Congress | https://commons.wikimedia.org/wiki/File:2011_Library_of_Congress_USA_5466788868_card_catalog.jpg

## transformer

"Attention Is All You Need", June 2017, eight authors, for translation, layer norm after each addition | https://arxiv.org/abs/1706.03762
The big model trained for 3.5 days on one machine with eight NVIDIA P100 GPUs | https://arxiv.org/abs/1706.03762, sections 5.2 and 6.1
The term residual stream | https://transformer-circuits.pub/2021/framework/index.html
The logit lens, by the author who writes as nostalgebraist, 31 August 2020 | https://www.lesswrong.com/posts/AcKRB8wDpdaN6v6ru/interpreting-gpt-the-logit-lens
Post-LN needs a warm-up, Pre-LN gradients are well behaved at the start, 2020 | https://arxiv.org/abs/2002.04745
GPT-2 normalizes before each part, has a final norm, learned positions, and one token table for both ends | https://github.com/openai/gpt-2/blob/master/src/model.py
Sizes of the four GPT-2 models | https://huggingface.co/openai-community/gpt2/raw/main/config.json and the same file for gpt2-medium, gpt2-large, gpt2-xl
Exact totals: 124,439,808, 354,823,168, 774,030,080, 1,557,611,200. Hugging Face lists 137,022,720, 379,988,992, 811,778,816, 1,607,942,848, which also count one 1,024 x 1,024 mask per layer | https://huggingface.co/api/models/openai-community/gpt2 and the other three
OpenAI's first counts were wrong, 117M for the small model | https://github.com/openai/gpt-2/blob/master/README.md
BERT is an encoder, 2018 | https://arxiv.org/abs/1810.04805
BERT, from Google AI Language, submitted 11 October 2018, learns by a masked language model, and is fine-tuned for tasks such as question answering | https://arxiv.org/abs/1810.04805, abstract and section 3.1
T5 keeps the encoder and the decoder, 2019 | https://arxiv.org/abs/1910.10683
T5, Google, submitted 23 October 2019, turns every text problem into a text-to-text format, including summarization | https://arxiv.org/abs/1910.10683, abstract
GPT, OpenAI, 11 June 2018, a multi-layer Transformer decoder | https://openai.com/index/language-unsupervised/ and https://cdn.openai.com/research-covers/language-unsupervised/language_understanding_paper.pdf, section 3.1
Vision Transformer, 2020 | https://arxiv.org/abs/2010.11929
Extra norms after each part: Gemma 2, 2024. Normalized queries and keys: Qwen3, 2025 | https://arxiv.org/abs/2408.00118 and https://arxiv.org/abs/2505.09388
LLaMA: 6.7B parameters, dimension 4,096, 32 layers, pre-normalization, SwiGLU | https://arxiv.org/abs/2302.13971, table 2 and section 2.2
The tiny Transformer is trained on made-up sentences in the browser. Its guesses and the effect of the cuts | worked out, `transformer.test.ts`

## positions

Sines and cosines with a base of 10,000, "nearly identical results" with learned positions | https://arxiv.org/abs/1706.03762, section 3.5
GPT-2 has a learned table of 1,024 places | https://github.com/openai/gpt-2/blob/master/src/model.py
RoPE, April 2021 | https://arxiv.org/abs/2104.09864
RoPE in LLaMA, Mistral, and Qwen3 | https://arxiv.org/abs/2302.13971, https://github.com/mistralai/mistral-inference, https://arxiv.org/abs/2505.09388
ALiBi, August 2021, lowers each score by a fixed slope times the distance | https://arxiv.org/abs/2108.12409
Position Interpolation, June 2023: LLaMA from 2,048 to 32,768 tokens within 1,000 steps | https://arxiv.org/abs/2306.15595
A second author found the same fix at the same time (kaiokendev, June 2023), named in that paper | https://arxiv.org/abs/2306.15595
Vision Transformers stretch their learned table for larger images | https://arxiv.org/abs/2010.11929, section 3.2
YaRN, 2023 | https://arxiv.org/abs/2309.00071
Language models without positional encoding are still competitive, 2022 | https://arxiv.org/abs/2203.16634
The two models that answer who is chasing are trained in the browser on 12 pairs of animals | worked out, `positions.test.ts`
The tide-predicting machine is in the Deutsches Museum | https://commons.wikimedia.org/wiki/File:Tide-predicting_machine.JPG
The hand counter | https://commons.wikimedia.org/wiki/File:Teller_(0).jpg

## moe

Adaptive Mixtures of Local Experts, Jacobs, Jordan, Nowlan, Hinton, 1991 | https://doi.org/10.1162/neco.1991.3.1.79
Mixtures of experts in language models, January 2017, "up to thousands of feed-forward sub-networks", an imbalance is "self-reinforcing" | https://arxiv.org/abs/1701.06538
Two thirds of a block's weights are in the MLP: 8d^2 of 12d^2 for width 4d | arithmetic, see the transformer page
Switch Transformer, January 2021: one expert per token, expert capacity, dropped tokens go through the residual connection, extra loss with weight 0.01 chosen from 0.1 to 0.00001 | https://arxiv.org/abs/2101.03961, section 2.2
GLaM, December 2021, 1.2T parameters, 96.6B (8%) active | https://arxiv.org/abs/2112.06905
Mixtral 8x7B, January 2024: softmax over the top-k scores, sizes of the layers, no obvious topics in the routing apart from mathematics, closer to syntax | https://arxiv.org/abs/2401.04088
Mixtral 8x7B: 46.7B total, 12.9B used per token | https://mistral.ai/news/mixtral-of-experts
Mixtral 8x7B: exact total 46,702,792,704 | https://huggingface.co/api/models/mistralai/Mixtral-8x7B-v0.1
DeepSeek-V3, December 2024, 671B total, 37B active, a bias per expert that is used only for choosing, plus a small extra loss | https://arxiv.org/abs/2412.19437, section 2.1.2
Qwen3-235B-A22B, May 2025, 235B total, 22B active | https://arxiv.org/abs/2505.09388
gpt-oss-120b, August 2025, 116.8B total, 5.1B active | https://arxiv.org/abs/2508.10925, table 1
The router of the first stage groups GloVe vectors with k-means. It is not trained | written for this page, `moe.test.ts`
Errors and loads of the toy mixture, and the averages over 12 starts | worked out, `moe.test.ts`
The switchboard photo is from Bell Telephone Magazine, 1922 | https://commons.wikimedia.org/wiki/File:Bell_telephone_magazine_(1922)_(14569672417).jpg

## Reading lists

Every figure, table, section, and equation named in a `reading.ts` was opened in the work itself.

nlp-basics: the section "The Winograd Schema Challenge" lists four features, the fourth being the special word whose alternate changes the answer | https://aaai.org/papers/59-4492-the-winograd-schema-challenge/ (text at https://cdn.aaai.org/ocs/4492/4492-21843-1-PB.pdf)
nlp-basics: chapter 2 "Words and Tokens", Figure 2.2, vocabulary growth on the Gutenberg books, closer to the square root later, in the draft of 19 August 2026 | https://web.stanford.edu/~jurafsky/slp3/ and https://web.stanford.edu/~jurafsky/slp3/2.pdf
tokenization: Algorithm 1 "Learn BPE operations" in Python; Figure 1 on low, lowest, newer, wider; "lower" becomes "low er" | https://arxiv.org/abs/1508.07909
tokenization: Table 1, premium of Japanese 3.00 for GPT-2 and RoBERTa and 2.30 for ChatGPT and GPT-4 | https://arxiv.org/abs/2305.15425
tokenization: Figure 1, commas force right-to-left cutting and help GPT-3.5 and GPT-4; Table 1, number tokenization of popular models | https://arxiv.org/abs/2402.14903
embeddings: section 2.2, equation 4 is the negative sampling objective; Figure 2, PCA of countries and capitals with nearly parallel arrows | https://arxiv.org/abs/1310.4546
embeddings: Figure 1, the most extreme occupations along she - he on Google News vectors | https://arxiv.org/abs/1607.06520
language-models: section 3, "The series of approximations to English", sample 6 is the second-order word approximation | https://archive.org/details/bstj27-3-379 (text at https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf)
language-models: Figure 1, table look-up in C, tanh, softmax; Table 1, results on the Brown corpus against smoothed n-grams | https://www.jmlr.org/papers/volume3/bengio03a/bengio03a.pdf
transformer: Figure 1, encoder on the left, decoder on the right, "Add & Norm" after each sub-layer | https://arxiv.org/abs/1706.03762, page 3
transformer: the section "High-Level Architecture", each layer reads from the residual stream and adds its result back | https://transformer-circuits.pub/2021/framework/index.html
transformer: Figure 1, Post-LN and Pre-LN layers; Figure 3, gradient norms per layer; the warm-up stage | https://arxiv.org/abs/2002.04745
positions: Figure 1, each pair of a query or key rotated by m theta | https://arxiv.org/abs/2104.09864, page 5
positions: Figure 3, the bias added to each score; Figure 1, sinusoidal, rotary and T5 degrade on longer inputs | https://arxiv.org/abs/2108.12409
positions: Figure 1, positions from [0, 4096] squeezed into [0, 2048]; Figure 2, the extrapolated score can exceed 8000 | https://arxiv.org/abs/2306.15595
moe: Figure 1, an MoE layer between stacked LSTM layers; section 4, balancing expert utilization | https://arxiv.org/abs/1701.06538
moe: Figure 3, token routing with a capacity factor, overflowing tokens are not processed by the layer | https://arxiv.org/abs/2101.03961
moe: Figure 7, share of tokens per expert for ArXiv, DM Mathematics, PhilPapers, PubMed Abstracts and others | https://arxiv.org/abs/2401.04088

