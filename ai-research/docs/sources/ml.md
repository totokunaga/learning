# Sources for phase `ml`

claim | source URL

## supervised

Old Faithful: 272 observations of eruption length and waiting time in minutes. The page uses every 23rd row, starting with the first | https://stat.ethz.ch/R-manual/R-devel/library/datasets/html/faithful.html
Old Faithful values | https://raw.githubusercontent.com/vincentarelbundock/Rdatasets/master/csv/datasets/faithful.csv
The prediction of Old Faithful depends on the length of the previous eruption. Intervals are about 60 or 90 minutes | https://www.nps.gov/yell/learn/nature/hydrothermal-features.htm
Iris petal length and width in cm for 50 versicolor and 50 virginica. The two are not linearly separable | https://archive.ics.uci.edu/dataset/53/iris
Iris values | https://raw.githubusercontent.com/vincentarelbundock/Rdatasets/master/csv/datasets/iris.csv
The Python program prints 8.86 38.14 9.52 | run with python3, and checked in supervised.test.ts
The faithful records are decades old (cited from Azzalini and Bowman 1990 and Härdle 1991), and earthquakes have lengthened the waits since; today the intervals range from 60 to 110 minutes | https://www.nps.gov/yell/learn/nature/hydrothermal-features.htm ; https://stat.ethz.ch/R-manual/R-devel/library/datasets/html/faithful.html

A decision tree asks one yes-or-no question about one feature at each split, and each leaf predicts the majority class of its rows. scikit-learn's tree uses Gini impurity by default | https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeClassifier.html
The stage picks the cut with the fewest misclassified flowers and breaks ties by Gini impurity. The island falls 32, 14, 6, 2, 0 with the computer's questions; the first iris question is petal width below 1.75 cm with 6 mistakes; the iris tree stops at 1 mistake because a versicolor and a virginica share the point (4.8, 1.8) | worked out, and checked in supervised.test.ts
Random forests (Breiman, 2001): each tree on a bootstrap sample of the rows, a random subset of features at each split, predictions averaged to reduce variance. Gradient boosting (Friedman, 2001): trees added one at a time, each fit to the errors of the ones before | https://scikit-learn.org/stable/modules/ensemble.html ; https://link.springer.com/article/10.1023/A:1010933404324
A 2022 study on 45 tabular datasets: tree-based models such as XGBoost and random forests remain state of the art on medium-sized data (about 10,000 rows), both with numerical features only (Figure 1) and with categorical features (Figure 2) | https://arxiv.org/abs/2207.08815 (abstract, Section 3.1, Figures 1 and 2)
Reading: Grinsztajn, Oyallon, and Varoquaux (2022), Figure 2 compares RandomForest, GBT, XGBoost with MLP, Resnet, FT_Transformer, SAINT over random search iterations on 7 classification and 14 regression datasets with mixed features | https://arxiv.org/abs/2207.08815

## unsupervised

John Snow's map shows deaths as stacked bars that cluster around the Broad Street pump, London, 1854. The page does not say the map led to the removal of the pump handle, because the handle came off first | https://en.wikipedia.org/wiki/1854_Broad_Street_cholera_outbreak
Date and author of the map image | https://commons.wikimedia.org/wiki/File:Snow-cholera-map-1.jpg
SemDeDup clusters embeddings with k-means, with k = 11,000 for language model embeddings, and looks for near-duplicates inside each cluster | https://ar5iv.labs.arxiv.org/html/2303.09540
Sepal and petal length of 50 Iris versicolor | https://archive.ics.uci.edu/dataset/53/iris
K-means++ spreads out the starting centers | https://theory.stanford.edu/~sergei/papers/kMeansPP-soda.pdf

PCA's best axis is the eigenvector of the covariance matrix with the largest eigenvalue, and that eigenvalue is the variance kept. A covariance matrix is symmetric, so its eigenvectors are orthogonal | https://arxiv.org/abs/1404.1100 (Section V), and checked in unsupervised.test.ts
Reading: Shlens (2014), Section V "Solving PCA using eigenvector decomposition"; FIG. 6 "Example of when PCA fails": a ferris wheel, and non-Gaussian data with non-orthogonal axes where the largest-variance axes are not the answer | https://arxiv.org/abs/1404.1100
Reading: Abbas and others (2023), Figure 1(a) schematic of SemDeDup in an embedding space: clusters, near-duplicates removed only within a cluster; (b) removing 50% of LAION-440M gives almost the same performance | https://arxiv.org/abs/2303.09540

## self-supervised

BERT chooses 15% of the token positions for prediction | https://ar5iv.labs.arxiv.org/html/1810.04805
SimCLR: random cropping alone leaves color as a shortcut, so color distortion is needed too | https://ar5iv.labs.arxiv.org/html/2002.05709
SimCLR: 85.8% top-5 accuracy after fine-tuning on 1% of the labels, better than AlexNet with 100 times fewer labels, and gains from larger batches | https://arxiv.org/abs/2002.05709
CLIP learned from 400 million (image, text) pairs | https://arxiv.org/abs/2103.00020
BYOL uses no negative pairs | https://arxiv.org/abs/2006.07733
SimSiam uses no negative pairs and needs the stop-gradient to avoid collapse | https://arxiv.org/abs/2011.10566
Place of the book scanner | https://commons.wikimedia.org/wiki/File:Internet_Archive_book_scanner_1.jpg
FineWeb is a 15-trillion token dataset made from Common Crawl | https://arxiv.org/abs/2406.17557
One million labels at 10 seconds each is about 2,800 hours, or 69 weeks of 40 hours | arithmetic

Reading: Devlin and others (2018), Section 3.1 Task #1 Masked LM: 15% of positions, replaced by [MASK] 80% of the time, a random token 10%, unchanged 10%, because [MASK] never appears during fine-tuning | https://arxiv.org/abs/1810.04805
Reading: Chen and others (2020), Figure 6: histograms of pixel intensities for crops of two images, (a) without and (b) with color distortion | https://arxiv.org/abs/2002.05709

## rl-basics

Q-learning was introduced by Chris Watkins in 1989. Update rule | https://en.wikipedia.org/wiki/Q-learning
DQN (2015) played 49 Atari 2600 games from pixels and the score, at a level "comparable to that of a professional human games tester" | https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:10.1038/nature14236&format=json&resultType=core
Andrew Barto and Richard Sutton received the 2024 Turing Award "for developing the conceptual and algorithmic foundations of reinforcement learning" | https://en.wikipedia.org/wiki/Turing_Award
A reward of 1 on the 8th move is worth 0.9^7 = 0.48 now at γ = 0.9 | arithmetic, and checked in rl-basics.test.ts
The multi-armed bandit problem is named after the slot machine, or "one-armed bandit" | https://en.wikipedia.org/wiki/Multi-armed_bandit
The postcard shows Stockmen's Hotel in Elko, Nevada | https://commons.wikimedia.org/wiki/File:One-Armed_Bandits_at_Stockmen%27s_Hotel,_Elko,_Nevada_(83581).jpg

The Bellman equation is named after Richard E. Bellman. The optimal action value equals the reward plus γ times the best action value of the next state, and Q-learning moves its estimate toward that target | https://en.wikipedia.org/wiki/Bellman_equation ; https://arxiv.org/abs/1312.5602 (Section 2)
With γ = 0.9 the learned values along the best path are 1 into the goal, then 0.9 and 0.81 | worked out, and checked in rl-basics.test.ts
On-policy methods evaluate or improve the policy used to make decisions; off-policy methods evaluate or improve a policy different from the one that generated the data. Sarsa is on-policy and Q-learning is off-policy | http://incompleteideas.net/book/RLbook2020.pdf (Section 5.4, Section 6.5, Example 6.6)
DQN learns from a replay memory of past transitions, and "when learning by experience replay, it is necessary to learn off-policy" | https://arxiv.org/abs/1312.5602 (Section 4, Algorithm 1)
Basic policy gradient is on-policy: its gradient is an expectation under the current policy, estimated from actions sampled from it | http://incompleteideas.net/book/RLbook2020.pdf (Sections 13.2 and 13.3)
Japanese terms オンポリシー and オフポリシー | https://ja.wikipedia.org/wiki/強化学習
Reading: Sutton and Barto (2018), Section 6.5 Q-learning: Off-policy TD Control; Example 6.6 Cliff Walking: Sarsa learns the safer path, Q-learning learns the optimal path along the edge of the cliff | http://incompleteideas.net/book/RLbook2020.pdf
Reading: Mnih and others (2013), seven Atari 2600 games; Section 2 states the Bellman equation; Section 4 describes experience replay and off-policy learning | https://arxiv.org/abs/1312.5602

## learning-theory

No set of 4 points can be shattered by a line, and any 3 points that are not collinear can be | https://en.wikipedia.org/wiki/Vapnik%E2%80%93Chervonenkis_dimension
Leslie Valiant created the PAC model of learning and received the 2010 Turing Award | https://en.wikipedia.org/wiki/Leslie_Valiant
Large networks fit completely random labels, and classical measures do not explain why they generalize (2016) | https://arxiv.org/abs/1611.03530
Double descent joins the U-shaped curve and the behavior beyond the point of exact fit | https://arxiv.org/abs/1812.11118
Double descent also appears with training time, and more data can hurt | https://arxiv.org/abs/1912.02292
Good regularization can remove the peak | https://arxiv.org/abs/2003.01897
Sample size for a finite class, from Hoeffding and the union bound. The test checks it by simulation | https://en.wikipedia.org/wiki/Hoeffding%27s_inequality
2^(16 × 7 × 10^9) settings at a gap of 0.05 need 1.55 × 10^13 examples | arithmetic
PAC learning was proposed by Leslie Valiant in 1984 | https://en.wikipedia.org/wiki/Probably_approximately_correct_learning

Reading: Zhang and others (2016), Figure 1: (a) training loss decays to zero for true labels, random labels, shuffled pixels, random pixels, and Gaussian inputs on CIFAR10; (c) test error grows with label corruption | https://arxiv.org/abs/1611.03530
Reading: Belkin and others (2018), Figure 1: (a) the classical U-shaped risk curve, (b) double descent with an interpolation threshold, past which training risk is zero | https://arxiv.org/abs/1812.11118

## evaluation

GPT-3's authors measured performance during training on a deduplicated validation split of the training distribution | https://ar5iv.labs.arxiv.org/html/2005.14165 (figure 4.1)
GPT-3's authors searched for overlaps with the benchmarks and tried to remove them, a bug missed some, and training again was too expensive | https://ar5iv.labs.arxiv.org/html/2005.14165 (section 4)
Data leakage: a survey found errors in 17 fields, affecting 329 papers | https://arxiv.org/abs/2207.07048
GSM1k: new problems in the style of GSM8k, accuracy drops of up to 8%, and minimal signs of overfitting for many frontier models. A model's probability of producing GSM8k examples goes with its drop | https://arxiv.org/abs/2405.00332
GSM1k has 1,205 problems, written by people | https://ar5iv.labs.arxiv.org/html/2405.00332
New test sets for CIFAR-10 and ImageNet: drops of 3 to 15% and 11 to 14%, blamed on slightly harder images | https://arxiv.org/abs/1902.10811
Definitions of precision and recall | https://en.wikipedia.org/wiki/Precision_and_recall
500 harmful of 100,000 prompts, 90% recall, and 1% false alarms give a precision of 450 / 1,445 = 31% | arithmetic
The photo shows an examination hall in a high school, taken in 2014 | https://commons.wikimedia.org/wiki/File:Exam_Hall.jpeg
F1 is the harmonic mean of precision and recall, 2PR / (P + R) | https://en.wikipedia.org/wiki/F-score
Flagging all 200 messages with 10 spam: recall 100%, precision 5%, plain average 52.5%, F1 = 2 × 0.05 × 1 / 1.05 = 9.5% | arithmetic, and checked in evaluation.test.ts
The ROC curve was first developed by radar engineers during World War II, which led to its name, receiver operating characteristic. The AUC equals the probability that a random positive is ranked above a random negative | https://en.wikipedia.org/wiki/Receiver_operating_characteristic
The mailbox AUC is 0.95 with half spam and 0.93 with rare spam; the best F1 falls from 0.89 to 0.56 | worked out, and checked in evaluation.test.ts
On imbalanced data, the precision-recall plot is more informative than the ROC plot | https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0118432
The 71.8% against 71.0% ablation example is made up | none
Dodge and others (2020) fine-tuned BERT hundreds of times on each of four GLUE datasets while varying only the random seeds, and found substantial increases over previously reported results for BERT (Table 1) | https://arxiv.org/abs/2002.06305 (abstract, Table 1)
Reading: Recht and others (2019), Figure 1: accuracy on the original test sets against the new ones, a drop for every model, a linear fit with slope 1.7 (CIFAR-10) and 1.1 (ImageNet); the text says the relative order of models is almost exactly preserved | https://arxiv.org/abs/1902.10811
Reading: Dodge and others (2020), Figure 2: one cell per run with a given weight-initialization and data-order seed; large variance on smaller datasets, and on MRPC and RTE models frequently diverge to near the majority baseline | https://arxiv.org/abs/2002.06305
Reading: Kapoor and Narayanan (2022), Table 1: 20 papers, 17 fields, 329 papers; Figure 1: fixing leakage in four civil war prediction papers leaves complex models no better than logistic regression | https://arxiv.org/abs/2207.07048
