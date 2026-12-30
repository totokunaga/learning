import type { Interview, InterviewQuestion } from "../courses/types";
import { T } from "../i18n";

/** Stands in for a sub-lesson nobody has written yet. Delete this file when the last one is written. */
export const Placeholder = () => (
  <p>
    <T en="This sub-lesson is being written." ja="このサブレッスンは準備中です。" />
  </p>
);

const question: InterviewQuestion = {
  tracks: ["scientist"],
  question: { en: "What does this page teach?", ja: "このページでは何を学びますか？" },
  short: { en: "It is being written.", ja: "準備中です。" },
  answer: { en: "Come back later.", ja: "またあとで見に来てください。" },
};

export const placeholderInterview: Interview = [question, question];
