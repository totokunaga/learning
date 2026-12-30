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

## unsupervised

John Snow's map shows deaths as stacked bars that cluster around the Broad Street pump, London, 1854. The page does not say the map led to the removal of the pump handle, because the handle came off first | https://en.wikipedia.org/wiki/1854_Broad_Street_cholera_outbreak
Date and author of the map image | https://commons.wikimedia.org/wiki/File:Snow-cholera-map-1.jpg
SemDeDup clusters embeddings with k-means, with k = 11,000 for language model embeddings, and looks for near-duplicates inside each cluster | https://ar5iv.labs.arxiv.org/html/2303.09540
Sepal and petal length of 50 Iris versicolor | https://archive.ics.uci.edu/dataset/53/iris
K-means++ spreads out the starting centers | https://theory.stanford.edu/~sergei/papers/kMeansPP-soda.pdf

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

## rl-basics

Q-learning was introduced by Chris Watkins in 1989. Update rule | https://en.wikipedia.org/wiki/Q-learning
DQN (2015) played 49 Atari 2600 games from pixels and the score, at a level "comparable to that of a professional human games tester" | https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:10.1038/nature14236&format=json&resultType=core
Andrew Barto and Richard Sutton received the 2024 Turing Award "for developing the conceptual and algorithmic foundations of reinforcement learning" | https://en.wikipedia.org/wiki/Turing_Award
A reward of 1 on the 8th move is worth 0.9^7 = 0.48 now at γ = 0.9 | arithmetic, and checked in rl-basics.test.ts
The multi-armed bandit problem is named after the slot machine, or "one-armed bandit" | https://en.wikipedia.org/wiki/Multi-armed_bandit
The postcard shows Stockmen's Hotel in Elko, Nevada | https://commons.wikimedia.org/wiki/File:One-Armed_Bandits_at_Stockmen%27s_Hotel,_Elko,_Nevada_(83581).jpg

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
