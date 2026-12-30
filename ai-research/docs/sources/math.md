# Sources for phase `math`

Checked on 2026-12-30. Formulas marked "worked out" are tested in the page's `*.test.ts`.

## Calculus

claim | source URL
---|---
Derivative of x² is 2x, gradient of the two hills, chain rule product | worked out, `calculus.test.ts` compares each with a finite difference
Gradient check: centered difference, h about 1e-5 | https://cs231n.github.io/neural-networks-3/
The clock gear photo shows "Close up of the gears in the clock on the street" | https://commons.wikimedia.org/wiki/File:Clock_gears.jpg

## Probability and statistics

claim | source URL
---|---
Expected value 3.5 of a die, spread of each game, coverage of the 95% interval | worked out, `probability.test.ts` repeats the experiment 300 times
Essay detector rates (5%, 90%, 10%) and bus delays | made up, and the page says so
Balls on a Galton board bounce left or right and pile up close to a bell curve | https://en.wikipedia.org/wiki/Galton_board
99 of 1,098 flags are right (9%), 200 questions give a margin of about 6 points | worked out: 0.99 × 100 and 0.01 × 99,900, and 1.96 × √(0.7 × 0.3 / 200)

## Information theory

claim | source URL
---|---
Shannon's paper is from 1948, calls H the entropy, and credits J. W. Tukey with the word bit | https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf
Shannon worked at Bell Labs | https://en.wikipedia.org/wiki/Claude_Shannon
Huffman's method gives the lowest average number of questions when each day is asked about separately | https://en.wikipedia.org/wiki/Huffman_coding
Morse code: E is one dot, Q is four marks | https://en.wikipedia.org/wiki/Morse_code
KL divergence is never negative, is 0 only for equal distributions, and is not symmetric | https://en.wikipedia.org/wiki/Kullback%E2%80%93Leibler_divergence
Perplexity is 2 to the power of the average bits, and a fair k-sided die has perplexity k | https://en.wikipedia.org/wiki/Perplexity
PyTorch's cross-entropy uses `log` with `exp`, and `torch.log` is the natural logarithm | https://docs.pytorch.org/docs/2.16/generated/torch.nn.CrossEntropyLoss.html and https://docs.pytorch.org/docs/2.16/generated/torch.log.html
1 nat is 1.44 bits, ln(50,000) is 10.8 | worked out: 1 / ln 2, and ln 50,000
Next-word chances for "The cat sat on the" | made up, and the page says so
Letter model | trained in the browser on the story in `story.ts`, which was written for this page

## Optimization theory

claim | source URL
---|---
Adam update, bias correction, defaults 0.9, 0.999, 1e-8 | https://arxiv.org/abs/1412.6980 (Algorithm 1)
Momentum update b = μb + g, then θ = θ - γb | https://docs.pytorch.org/docs/2.16/generated/torch.optim.SGD.html
With many parameters, saddle points are a bigger problem than bad local minima (the paper argues this) | https://arxiv.org/abs/1406.2572
The best learning rate is usually within a factor of 2 of the largest one that does not diverge, and dividing by 3 is a way to search | https://arxiv.org/abs/1206.5533 (section on the learning rate)
Batch sizes are usually between 1 and a few hundred, in the 2012 guide | https://arxiv.org/abs/1206.5533
Llama 3 405B: 15.6 trillion tokens, AdamW | https://arxiv.org/abs/2407.21783
GPT-3 was trained with Adam | https://arxiv.org/abs/2005.14165
Homer Saddle is in New Zealand, above the Homer Tunnel | https://en.wikipedia.org/wiki/Homer_Tunnel
The race, the batch runs, and the divergence limits | worked out, `optimization.test.ts`
