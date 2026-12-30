# Sources for phase `dl`

claim | source URL

## neural-networks

Mark I Perceptron: 20 × 20 photocells, weights in potentiometers turned by motors, demonstrated in 1960. Minsky and Papert showed the XOR limit of one layer in 1969 | https://en.wikipedia.org/wiki/Perceptron
Photo of the Mark I Perceptron and its operators' manual of 15 February 1960 | https://apps.dtic.mil/sti/tr/pdf/AD0236965.pdf (seen through the Commons description only)
Rosenblatt's drawing from "The Design of an Intelligent Automaton", 1958 | https://commons.wikimedia.org/wiki/Category:Perceptron (file page of the photo)
Universal approximation: Cybenko 1989, Hornik 1989 and 1991, Leshno 1993. It does not say how to find the weights | https://en.wikipedia.org/wiki/Universal_approximation_theorem
Some functions need exponentially more neurons in a shallow network than in a deep one | https://arxiv.org/abs/1602.04485
GPT-3 has 96 layers, a width of 12,288, and 175 billion parameters | https://arxiv.org/abs/2005.14165

## backprop

Linnainmaa 1970, and the 1986 Nature paper by Rumelhart, Hinton, and Williams that made backpropagation famous | https://arxiv.org/abs/1502.05767 and https://en.wikipedia.org/wiki/Backpropagation
The memory of reverse mode grows with depth | https://docs.jax.dev/en/latest/notebooks/autodiff_cookbook.html
Gradient checkpointing recomputes values to save memory | https://docs.pytorch.org/docs/2.16/utils/checkpoint.html

## autodiff

Reverse mode costs a small constant times the function, under 6 and typically 2 to 3. n passes against m passes. Expression swell. Truncation and round-off error | https://arxiv.org/abs/1502.05767
Vector-Jacobian and Jacobian-vector products | https://docs.jax.dev/en/latest/notebooks/autodiff_cookbook.html
gradcheck compares with finite differences, eps 1e-6, and is meant for double precision | https://docs.pytorch.org/docs/2.16/generated/torch.autograd.gradcheck.gradcheck.html
Babbage designed Difference Engine No. 2 between 1846 and 1849 | https://en.wikipedia.org/wiki/Difference_engine
The Python mini engine prints -0.42, 0.84, and 0.42 | run with python3, and checked in autodiff.test.ts

## activations

GELU | https://arxiv.org/abs/1606.08415
BERT uses GELU | https://arxiv.org/abs/1810.04805
SwiGLU | https://arxiv.org/abs/2002.05202
LLaMA uses SwiGLU and RMSNorm | https://arxiv.org/abs/2302.13971
Weight initialization for tanh (title only) | https://proceedings.mlr.press/v9/glorot10a.html
Weight initialization for ReLU (abstract only) | https://arxiv.org/abs/1502.01852
Batch normalization | https://arxiv.org/abs/1502.03167
Layer normalization | https://arxiv.org/abs/1607.06450
RMSNorm, with similar quality in less running time | https://arxiv.org/abs/1910.07467
Sharing batch-norm averages across GPUs | https://docs.pytorch.org/docs/2.16/generated/torch.nn.SyncBatchNorm.html

## architectures

A plain network with 56 layers had a higher training error than one with 20 on CIFAR-10. The authors trained up to 152 layers with shortcuts, and argued that vanishing gradients were unlikely to be the cause | https://arxiv.org/abs/1512.03385
Transformers use residual connections | https://en.wikipedia.org/wiki/Residual_neural_network
Hochreiter's 1991 thesis, the LSTM paper of 1997, and the roles of its gates | https://en.wikipedia.org/wiki/Long_short-term_memory
The 1997 LSTM had input and output gates; the forget gate was added in 1999 by Gers, Schmidhuber and Cummins | https://en.wikipedia.org/wiki/Long_short-term_memory
LeNet read zip codes first and bank checks later | https://en.wikipedia.org/wiki/LeNet
The Vision Transformer was a few points below ResNets of similar size on ImageNet (1.3 million images), and approached or beat the best models after pre-training on 14 million to 303 million images | https://arxiv.org/abs/2010.11929
Photo of Yann LeCun at École Polytechnique, 25 June 2018 | https://commons.wikimedia.org/wiki/File:Yann_LeCun_(41208595340).jpg
Limiting the gradient's size to 1 lets most plain 40-layer networks of the demo learn the ring | our own run of the demo's network with 4 random starts: losses 0.091, 0.099, 0.014, and 0.007 after 900 steps

## pytorch

Broadcasting rules | https://docs.pytorch.org/docs/2.16/notes/broadcasting.html
Matrix multiplication with batches | https://docs.pytorch.org/docs/2.16/generated/torch.matmul.html
float32 is the default for fractions | https://docs.pytorch.org/docs/2.16/generated/torch.set_default_dtype.html
backward() accumulates into .grad | https://docs.pytorch.org/docs/2.16/generated/torch.Tensor.backward.html
zero_grad() sets the gradients to None by default | https://docs.pytorch.org/docs/2.16/generated/torch.optim.Optimizer.zero_grad.html
Dropout scales the kept values by 1 / (1 - p) in training and does nothing in evaluation | https://docs.pytorch.org/docs/2.16/generated/torch.nn.Dropout.html
eval() affects Dropout and BatchNorm, and does not turn gradients off | https://docs.pytorch.org/docs/2.16/generated/torch.nn.Module.html and https://docs.pytorch.org/docs/2.16/notes/autograd.html
no_grad reduces memory use | https://docs.pytorch.org/docs/2.16/generated/torch.no_grad.html
inference_mode is the extreme version of no_grad | https://docs.pytorch.org/docs/2.16/notes/autograd.html
CrossEntropyLoss takes raw scores and applies log softmax itself | https://docs.pytorch.org/docs/2.16/generated/torch.nn.CrossEntropyLoss.html
DataLoader makes batches and shuffles | https://docs.pytorch.org/docs/2.16/utils/data.html
The shapes and errors of the quiz, the MSELoss warning about sizes, the sizes of the batches, the training program on the page, the four bugs, and gradient accumulation | run with PyTorch 2.16.0 on a CPU
The moth in the logbook of the Harvard Mark II, 9 September 1947 | https://en.wikipedia.org/wiki/Harvard_Mark_II
Engineers used "bug" for faults since the 1870s, and the entry was probably a pun | https://en.wikipedia.org/wiki/Bug_(engineering)
