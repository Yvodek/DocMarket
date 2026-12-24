import type { QuestionBank } from "../types";

// Original practice items for the GMAT (Focus Edition), grouped by its three sections and
// weighted by question count.

export const gmat: QuestionBank = {
  examSlug: "gmat",
  outlineNote: "Topics follow the three GMAT sections, weighted by their number of questions: Quantitative Reasoning (21), Verbal Reasoning (23) and Data Insights (20).",
  secondsPerQuestion: 128,
  approach: "Problem solving, critical reasoning, reading and data questions in the style of the GMAT. About 2 minutes per question, as on the real test.",
  topics: [
    { id: "quant", name: "Quantitative Reasoning", weight: "21 questions", share: 0.33 },
    { id: "verbal", name: "Verbal Reasoning", weight: "23 questions", share: 0.36 },
    { id: "di", name: "Data Insights", weight: "20 questions", share: 0.31 },
  ],
  questions: [
    {
      id: "gmat-001", version: 1, topic: "quant", difficulty: 2, kind: "numeric", source: "original", review: "expert-reviewed",
      stem: "A jacket's price is increased by 20% and then the new price is reduced by 25%. The final price is what percentage of the original price?",
      answer: 90, tolerance: 0.001, unit: "%",
      explanation: "Multiply the percentage changes rather than adding them.",
      steps: ["1.20 × 0.75 = 0.90", "= 90% of the original price"],
      concept: "Successive percentage changes", objective: "Solve percentage problems.",
      misconception: "Adding +20% and −25% to get −5%.",
    },
    {
      id: "gmat-002", version: 1, topic: "quant", difficulty: 2, kind: "numeric", source: "original", review: "expert-reviewed",
      stem: "Machine A fills a tank in 6 hours and machine B fills it in 3 hours. Working together, how many hours do they take to fill the tank?",
      answer: 2, tolerance: 0.001, unit: "hours",
      explanation: "Add the rates, then invert.",
      steps: ["Rates: 1/6 + 1/3 = 1/6 + 2/6 = 1/2 tank per hour", "Time = 1 ÷ ½ = 2 hours"],
      concept: "Combined work rates", objective: "Solve work-rate problems.",
    },
    {
      id: "gmat-003", version: 1, topic: "quant", difficulty: 3, kind: "single", source: "original", review: "expert-reviewed",
      stem: "If x is a positive integer and x² + 5x is odd, which must be true?",
      choices: [
        { id: "a", text: "This can never happen, because x² + 5x = x(x + 5) is always even", why: "Correct. x and x + 5 have opposite parity, so their product is always even." },
        { id: "b", text: "x must be odd", why: "If x is odd, x + 5 is even, so the product is even." },
        { id: "c", text: "x must be even", why: "If x is even, the product is even." },
        { id: "d", text: "x must be prime", why: "Primality doesn't change the parity argument." },
      ],
      answer: "a",
      explanation: "Factor first: x(x + 5) is a product of an odd and an even number.",
      concept: "Odd and even properties", objective: "Apply number properties.",
    },
    {
      id: "gmat-004", version: 1, topic: "verbal", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A city cut bus fares by half, and bus ridership rose 30% the next month. The mayor concludes that lower fares caused the increase. Which, if true, most weakens this conclusion?",
      choices: [
        { id: "a", text: "The city's largest subway line closed for repairs that same month", why: "Correct. This offers another cause for the rise in bus ridership." },
        { id: "b", text: "Bus drivers received new uniforms", why: "This is irrelevant to ridership." },
        { id: "c", text: "Other cities have also cut fares", why: "This doesn't affect the cause in this city." },
        { id: "d", text: "Ridership rose more on weekdays than weekends", why: "This doesn't challenge the fare explanation." },
      ],
      answer: "a",
      explanation: "To weaken a causal claim, look for an alternative cause.",
      concept: "Weakening causal arguments", objective: "Evaluate arguments (critical reasoning).",
    },
    {
      id: "gmat-005", version: 1, topic: "verbal", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Argument: \"All of our managers completed leadership training. Priya is one of our managers. So Priya completed leadership training.\" What kind of reasoning is this?",
      choices: [
        { id: "a", text: "A valid deductive argument", why: "Correct. If the premises are true, the conclusion must be true." },
        { id: "b", text: "An argument from analogy", why: "No comparison is drawn." },
        { id: "c", text: "A hasty generalisation", why: "It applies a general rule, not a small sample." },
        { id: "d", text: "Circular reasoning", why: "The conclusion isn't assumed in the premises." },
      ],
      answer: "a",
      explanation: "Recognising argument structure helps with assumption and inference questions.",
      concept: "Deductive argument structure", objective: "Analyse argument structure.",
    },
    {
      id: "gmat-006", version: 1, topic: "verbal", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A passage argues that remote work boosts productivity but warns that it can weaken mentoring for junior staff. What is the author's overall position?",
      choices: [
        { id: "a", text: "Remote work has clear benefits but also drawbacks that need managing", why: "Correct. The passage presents a balanced view." },
        { id: "b", text: "Remote work should be banned", why: "The author notes benefits." },
        { id: "c", text: "Remote work has no downsides", why: "The author raises a concern about mentoring." },
        { id: "d", text: "Mentoring is unimportant", why: "The author treats mentoring as a concern." },
      ],
      answer: "a",
      explanation: "Main idea answers should cover the whole passage, not one detail.",
      concept: "Identifying the main idea", objective: "Understand reading passages.",
    },
    {
      id: "gmat-007", version: 1, topic: "di", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Data sufficiency: Is the integer n even? (1) 3n is even. (2) n + 2 is even. Which is true?",
      choices: [
        { id: "a", text: "Each statement alone is sufficient", why: "Correct. 3n even means n is even; n + 2 even means n is even." },
        { id: "b", text: "Statement 1 alone is sufficient, but statement 2 isn't", why: "Statement 2 alone also answers the question." },
        { id: "c", text: "Both together are needed", why: "Each one alone is enough." },
        { id: "d", text: "Neither is sufficient", why: "Both give a definite answer." },
      ],
      answer: "a",
      explanation: "In data sufficiency, decide whether each statement gives one definite answer.",
      concept: "Data sufficiency logic", objective: "Judge whether data is sufficient.",
    },
    {
      id: "gmat-008", version: 1, topic: "di", difficulty: 2, kind: "numeric", source: "original", review: "expert-reviewed",
      stem: "A table shows quarterly sales of 40, 50, 30 and 80 units. What is the average quarterly sales, in units?",
      answer: 50, tolerance: 0.001, unit: "units",
      explanation: "Add the values and divide by the number of quarters.",
      steps: ["40 + 50 + 30 + 80 = 200", "200 ÷ 4 = 50"],
      concept: "Table analysis averages", objective: "Analyse data in tables.",
    },
    {
      id: "gmat-009", version: 1, topic: "di", difficulty: 3, kind: "numeric", source: "original", review: "expert-reviewed",
      stem: "A store's revenue was $200,000 last year and $250,000 this year. What was the percentage increase?",
      answer: 25, tolerance: 0.001, unit: "%",
      explanation: "Percentage change = (new − old) ÷ old × 100.",
      steps: ["$250,000 − $200,000 = $50,000", "$50,000 ÷ $200,000 = 0.25 = 25%"],
      concept: "Percentage change from data", objective: "Interpret graphs and data.",
    },
    {
      id: "gmat-010", version: 1, topic: "quant", difficulty: 2, kind: "numeric", source: "original", review: "expert-reviewed",
      stem: "The average of five numbers is 12. When a sixth number is added, the average becomes 13. What is the sixth number?",
      answer: 18, tolerance: 0.001, unit: "",
      explanation: "Work with totals rather than averages.",
      steps: ["Original total = 5 × 12 = 60", "New total = 6 × 13 = 78", "Sixth number = 78 − 60 = 18"],
      concept: "Averages and totals", objective: "Solve statistics problems.",
    },
  ],
};
