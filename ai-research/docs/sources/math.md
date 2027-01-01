# Sources for phase `math`

Checked on 2026-12-30. Formulas marked "worked out" are tested in the page's `*.test.ts`.

## Linear algebra

claim | source URL
---|---
The norm is the square root of the sum of squares, as in Pythagoras' theorem; (3, 4) has norm 5 | https://mml-book.github.io/ (Section 3.1, the Euclidean norm) and arithmetic
The transpose swaps rows and columns; row 1 of A times row 2 of A gives 4 × 1 + 2 × 5 = 14 | https://mml-book.github.io/ (Section 2.2) and arithmetic with the matrix in `multiply.ts`
Attention computes QKᵀ | https://arxiv.org/abs/1706.03762 (Section 3.2.1, equation 1)
Eigenvectors, eigenvalues, the 2 × 2 shapes in the stage (stretch, symmetric, slant, rotate), and the singular values 1.62 and 0.62 of the slant | worked out, `linear-algebra.test.ts`
A rotation has no real eigenvector, and a shear has only one eigenvector direction | https://mml-book.github.io/ (Section 4.2, Figure 4.4 and the text under it)
A symmetric matrix has eigenvectors at right angles (spectral theorem) | https://mml-book.github.io/ (Theorem 4.15)
Every matrix has an SVD, with U and V orthogonal, so each is a turn that may include a flip, and Σ also adds or drops dimensions when the matrix is not square | https://mml-book.github.io/ (Theorem 4.22 and Section 4.5.1)
Keeping the largest singular values gives the best low-rank approximation, proved by Eckart and Young in 1936 | https://mml-book.github.io/ (Theorem 4.25, Section 4.6)
A rank-8 copy of a 1,000 × 1,000 matrix needs 2 × 8,000 + 8 = 16,008 numbers; 2¹⁰ = 1,024 and 0.5¹⁰ = 0.00098 | arithmetic
Reading: Figure 4.4 in Section 4.2 sends a grid through five 2 × 2 matrices, draws no eigenvectors for the rotation, and the text says it has only complex eigenvalues | https://mml-book.github.io/book/mml-book.pdf (page 109)

## Calculus

claim | source URL
---|---
Derivative of x² is 2x, gradient of the two hills, chain rule product | worked out, `calculus.test.ts` compares each with a finite difference
Gradient check: centered difference, h about 1e-5 | https://cs231n.github.io/neural-networks-3/
The clock gear photo shows "Close up of the gears in the clock on the street" | https://commons.wikimedia.org/wiki/File:Clock_gears.jpg
Reading: the section "Computational Victories" says reverse mode gives every derivative in one pass, a speed up of a factor of a million for a million inputs | https://colah.github.io/posts/2015-08-Backprop/
Reading: Example 5.6 in Section 5.2 finds both partial derivatives of (x + 2y³)² with the chain rule | https://mml-book.github.io/book/mml-book.pdf (page 146)

## Probability and statistics

claim | source URL
---|---
Expected value 3.5 of a die, spread of each game, coverage of the 95% interval | worked out, `probability.test.ts` repeats the experiment 300 times
Essay detector rates (5%, 90%, 10%) and bus delays | made up, and the page says so
Balls on a Galton board bounce left or right and pile up close to a bell curve | https://en.wikipedia.org/wiki/Galton_board
99 of 1,098 flags are right (9%), 200 questions give a margin of about 6 points | worked out: 0.99 × 100 and 0.01 × 99,900, and 1.96 × √(0.7 × 0.3 / 200)
Reading: Section 3.9.3 gives two reasons for the normal distribution, the central limit theorem and the most uncertainty for a given variance | https://www.deeplearningbook.org/contents/prob.html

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
Reading: Fig. 6 splits a choice among 1/2, 1/3, 1/6 into two choices, with H(1/2, 1/3, 1/6) = H(1/2, 1/2) + 1/2 H(2/3, 1/3); the archive.org item is part I of the paper, Bell System Technical Journal 27(3) | https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf (page 10) and https://archive.org/details/bstj27-3-379
Reading: Figure 3.6 fits one Gaussian to a mixture of two, minimizing KL in each direction | https://www.deeplearningbook.org/contents/prob.html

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
Each step on x²/2 multiplies the distance by 1 − η, so it diverges above η = 2; with curvature c the limit is 2/c | worked out, `optimization.test.ts` ("creeps with a tiny rate...")
Gradient descent on a quadratic converges only when 0 < αλᵢ < 2 for every eigenvalue λᵢ, and the slowest component sets the rate | https://distill.pub/2017/momentum/ ("Choosing A Step-size")
The Hessian is the collection of all second-order partial derivatives | https://mml-book.github.io/ (Section 5.7, Higher-Order Derivatives)
On the quadratic ½wᵀAw − bᵀw, whose Hessian is A, gradient descent splits into one independent path per eigenvector of A, each shrinking by 1 − αλᵢ per step | https://distill.pub/2017/momentum/ ("First Steps" and "Decomposing the Error")
The narrow valley 0.05x² + 3y² curves 0.1 along and 6 across; gradient descent diverges just above 2/6, and at that rate closes about 3% along the floor per step | worked out, `optimization.test.ts` ("curvature")
With full-batch gradient descent, the largest Hessian eigenvalue keeps rising while it is below 2/η (progressive sharpening), and once it crosses 2/η the iterates oscillate with growing size along the sharpest direction | https://arxiv.org/abs/2103.00065 (abstract and Section 3.1)
Reading: the figure under "Decomposing the Error" has components with eigenvalues 0.01, 0.1, and 1 and a step-size slider from 0 to 2 | https://distill.pub/2017/momentum/
Reading: Algorithm 1 includes the two bias-correction lines for m and v | https://arxiv.org/abs/1412.6980
