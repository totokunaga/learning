import type { SubLesson } from "../../types";

export const reading: SubLesson["reading"] = [
  {
    work: "Reinforcement Learning: An Introduction",
    by: { en: "Sutton and Barto", ja: "Sutton、Barto" },
    year: 2018,
    url: "http://incompleteideas.net/book/the-book-2nd.html",
    why: {
      en: "Section 6.5 gives the Q-learning update from the maze on this page. Example 6.6 right after it walks beside a cliff: see which path on-policy Sarsa learns and which path off-policy Q-learning learns.",
      ja: "6.5節には、このページの迷路で使ったQ学習の更新式があります。すぐあとの例6.6は崖沿いを歩く問題です。オンポリシーのSarsaとオフポリシーのQ学習が、それぞれどの道を覚えるかを見てみましょう。",
    },
  },
  {
    work: "Playing Atari with Deep Reinforcement Learning",
    by: { en: "Mnih and others", ja: "Mnihほか" },
    year: 2013,
    url: "https://arxiv.org/abs/1312.5602",
    why: {
      en: "This is the first, seven-game version of the Atari network on this page. Section 2 writes down the Bellman equation, and Section 4 explains why a memory of past moves needs an off-policy method.",
      ja: "このページのAtariのネットワークの最初の版で、7種類のゲームを扱っています。2節でベルマン方程式を書き下し、4節では過去の動きのメモリを使うにはオフポリシーの方法が必要な理由を説明しています。",
    },
  },
];
