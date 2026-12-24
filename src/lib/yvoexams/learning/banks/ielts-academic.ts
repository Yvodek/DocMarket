import type { QuestionBank } from "../types";

// Original practice items in IELTS Academic Reading question types and Writing skills
// as described on ielts.org. Listening and Speaking need audio or an examiner, so
// they are covered in the guide.

const PASSAGE = "Urban rooftop gardens have spread rapidly in many cities over the past decade. Supporters argue that they cool buildings in summer, reducing the energy needed for air conditioning. A study of offices in one city found that rooftop gardens lowered indoor summer temperatures by up to two degrees. However, installation costs remain high, and older buildings may need structural reinforcement before soil and plants can be added. Some city councils now offer grants to cover part of these costs.";

export const ielts: QuestionBank = {
  examSlug: "ielts-academic",
  outlineNote: "Topics are IELTS Academic Reading question types and Writing task skills described on ielts.org. Listening and Speaking need audio or an examiner, so they're covered in the guide.",
  secondsPerQuestion: 75,
  approach: "Reading questions in IELTS formats on an original passage, plus Writing Task 1 and Task 2 skills. Rationales show the exact words in the text that decide each answer, especially for the tricky 'Not Given' option.",
  topics: [
    { id: "tfng", name: "Reading · True / False / Not Given", share: 0.25 },
    { id: "match", name: "Reading · Matching and multiple choice", share: 0.2 },
    { id: "complete", name: "Reading · Sentence and summary completion", share: 0.15 },
    { id: "task1", name: "Writing · Task 1 (visual information)", share: 0.2 },
    { id: "task2", name: "Writing · Task 2 (essay)", share: 0.2 },
  ],
  questions: [
    {
      id: "ielts-001", version: 1, topic: "tfng", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: `Read: "${PASSAGE}" Which statement is TRUE according to the passage?`,
      choices: [
        { id: "a", text: "Rooftop gardens can reduce indoor summer temperatures.", why: "Correct. The study found they 'lowered indoor summer temperatures by up to two degrees'." },
        { id: "b", text: "Rooftop gardens are cheap to install.", why: "False: 'installation costs remain high'." },
        { id: "c", text: "Most cities offer grants for rooftop gardens.", why: "Not Given: the passage says only 'some city councils'." },
        { id: "d", text: "Rooftop gardens lower temperatures by at least five degrees.", why: "False: the study found 'up to two degrees'." },
      ],
      answer: "a",
      explanation: "True = the passage says the same thing; False = it says the opposite; Not Given = it doesn't say.",
      concept: "True / False / Not Given", objective: "Decide whether a statement agrees with the passage.",
    },
    {
      id: "ielts-002", version: 1, topic: "tfng", difficulty: 3, kind: "single", source: "original", review: "expert-reviewed",
      stem: `Read: "${PASSAGE}" Which statement is NOT GIVEN (the passage neither confirms nor contradicts it)?`,
      choices: [
        { id: "a", text: "Most cities offer grants for rooftop gardens.", why: "Correct. 'Some city councils' tells us nothing about most cities, so the passage neither confirms nor contradicts it." },
        { id: "b", text: "Installation costs for rooftop gardens are high.", why: "True: stated directly in the passage." },
        { id: "c", text: "Rooftop gardens have spread in many cities.", why: "True: 'have spread rapidly in many cities'." },
        { id: "d", text: "Older buildings never need any changes before a garden is added.", why: "False: they 'may need structural reinforcement'." },
      ],
      answer: "a",
      explanation: "'Some' neither confirms nor contradicts 'most'. When the passage simply doesn't settle a claim, it is Not Given.",
      concept: "True / False / Not Given: quantifiers", objective: "Distinguish False from Not Given.",
      misconception: "Choosing False whenever the statement isn't confirmed.",
    },
    {
      id: "ielts-003", version: 1, topic: "tfng", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: `Read: "${PASSAGE}" Which statement is FALSE (the passage contradicts it)?`,
      choices: [
        { id: "a", text: "Rooftop gardens are cheap to install.", why: "Correct. 'Installation costs remain high' directly contradicts it." },
        { id: "b", text: "Some councils help pay for rooftop gardens.", why: "True: councils 'offer grants to cover part of these costs'." },
        { id: "c", text: "Rooftop gardens are popular with office workers.", why: "Not Given: workers' opinions aren't mentioned." },
        { id: "d", text: "A study examined offices in one city.", why: "True: 'A study of offices in one city' is described." },
      ],
      answer: "a",
      explanation: "False means the passage directly contradicts the statement. Not mentioned is Not Given, not False.",
      concept: "True / False / Not Given: contradiction", objective: "Recognise a direct contradiction.",
    },
    {
      id: "ielts-004", version: 1, topic: "match", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: `Read: "${PASSAGE}" Which heading best fits this paragraph?`,
      choices: [
        { id: "a", text: "Benefits and barriers of rooftop gardens", why: "Correct. The paragraph covers a benefit (cooling) and barriers (cost, reinforcement), with grants as a response." },
        { id: "b", text: "How to plant a rooftop garden", why: "No instructions are given." },
        { id: "c", text: "The history of urban farming", why: "Only the past decade is mentioned, briefly." },
        { id: "d", text: "Why air conditioning is harmful", why: "Air conditioning is mentioned only in passing." },
      ],
      answer: "a",
      explanation: "A heading must cover the whole paragraph, not just one detail.",
      concept: "Matching headings", objective: "Choose a heading that summarises a paragraph.",
    },
    {
      id: "ielts-005", version: 1, topic: "match", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: `Read: "${PASSAGE}" Why might older buildings be less suitable for rooftop gardens?`,
      choices: [
        { id: "a", text: "They may need strengthening to carry the weight of soil and plants", why: "Correct. They 'may need structural reinforcement before soil and plants can be added'." },
        { id: "b", text: "They are not eligible for grants", why: "Not stated." },
        { id: "c", text: "Their roofs are too hot", why: "Not stated." },
        { id: "d", text: "Councils have banned gardens on them", why: "Not stated." },
      ],
      answer: "a",
      explanation: "Paraphrase is key: 'structural reinforcement' becomes 'strengthening'.",
      concept: "Multiple choice: paraphrase", objective: "Match paraphrased answers to the text.",
    },
    {
      id: "ielts-006", version: 1, topic: "complete", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: `Read: "${PASSAGE}" Complete the sentence with ONE WORD from the passage: "Some city councils offer ______ to help pay for rooftop gardens."`,
      choices: [
        { id: "a", text: "grants", why: "Correct. 'Some city councils now offer grants to cover part of these costs.'" },
        { id: "b", text: "loans", why: "Not a word from the passage." },
        { id: "c", text: "reinforcement", why: "This is something buildings need, not something councils offer." },
        { id: "d", text: "subsidies", why: "Similar meaning, but the instructions require a word from the passage." },
      ],
      answer: "a",
      explanation: "In completion tasks, copy the exact word from the passage and keep to the word limit.",
      concept: "Sentence completion", objective: "Complete sentences using words from the passage.",
      misconception: "Using a synonym instead of the word in the passage.",
    },
    {
      id: "ielts-007", version: 1, topic: "complete", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: `Read: "${PASSAGE}" Complete the summary with NO MORE THAN TWO WORDS: "Supporters claim rooftop gardens reduce the energy used for ______."`,
      choices: [
        { id: "a", text: "air conditioning", why: "Correct. Two words, taken directly from the passage." },
        { id: "b", text: "heating systems in winter", why: "More than two words, and not what the passage says." },
        { id: "c", text: "cooling", why: "Not the phrase the passage uses for what the energy is spent on." },
        { id: "d", text: "structural reinforcement", why: "Unrelated to energy use." },
      ],
      answer: "a",
      explanation: "Check the word limit and that the answer fits the sentence grammatically.",
      concept: "Summary completion", objective: "Complete a summary within the word limit.",
    },
    {
      id: "ielts-008", version: 1, topic: "task1", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A Task 1 chart shows that cycling to work rose from 5% to 15% of commuters between 2010 and 2020, while driving fell from 60% to 50%. Which sentence is the best overview?",
      choices: [
        { id: "a", text: "Overall, cycling became more popular while driving declined, although driving remained the most common way to commute.", why: "Correct. An overview summarises the main trends and the key comparison without listing every number." },
        { id: "b", text: "In 2010, 5% cycled.", why: "A single detail, not an overview." },
        { id: "c", text: "Cycling is healthier than driving, so people should cycle more.", why: "Task 1 asks you to report the data, not give opinions." },
        { id: "d", text: "Cycling overtook driving by 2020.", why: "Inaccurate: 15% is still far below 50%." },
      ],
      answer: "a",
      explanation: "A clear overview of main trends is essential in Task 1. Report the data accurately, without opinions.",
      concept: "Task 1 overview", objective: "Write an accurate overview of visual data.",
    },
    {
      id: "ielts-009", version: 1, topic: "task1", difficulty: 1, kind: "numeric", source: "original", review: "expert-reviewed",
      stem: "In the same chart, cycling rose from 5% to 15% of commuters. By how many percentage points did it increase?",
      answer: 10, tolerance: 0.001, unit: "percentage points",
      explanation: "Percentage points measure the difference between two percentages. (Relative growth would be 200%, a different statistic.)",
      steps: ["15% − 5% = 10 percentage points"],
      concept: "Describing changes accurately", objective: "Use percentage points correctly when describing data.",
      misconception: "Writing 'increased by 10%' when the change is 10 percentage points.",
    },
    {
      id: "ielts-010", version: 1, topic: "task1", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "What is the minimum length of an IELTS Academic Writing Task 1 response, and about how long should you spend on it?",
      choices: [
        { id: "a", text: "At least 150 words, in about 20 minutes", why: "Correct. This is the guidance on ielts.org." },
        { id: "b", text: "At least 250 words, in about 40 minutes", why: "This is the Task 2 guidance." },
        { id: "c", text: "Exactly 100 words, in 10 minutes", why: "Not the official guidance." },
        { id: "d", text: "There is no minimum length", why: "Task 1 has a 150-word minimum." },
      ],
      answer: "a",
      explanation: "Task 1: at least 150 words (about 20 minutes). Task 2: at least 250 words (about 40 minutes), and it counts twice as much.",
      concept: "Writing task requirements", objective: "Know the length and timing of each writing task.",
    },
    {
      id: "ielts-011", version: 1, topic: "task2", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Task 2 prompt: \"Some people think governments should fund rooftop gardens. To what extent do you agree or disagree?\" Which introduction is strongest?",
      choices: [
        { id: "a", text: "Rooftop gardens are increasingly common in cities. While they have costs, I largely agree that governments should help fund them, because of their environmental and energy benefits.", why: "Correct. It paraphrases the topic and states a clear position that answers the question." },
        { id: "b", text: "Some people think governments should fund rooftop gardens. To what extent do you agree or disagree?", why: "This copies the prompt and states no position." },
        { id: "c", text: "Gardens have flowers and are nice to look at.", why: "Vague, and it doesn't address government funding." },
        { id: "d", text: "In this essay I will talk about many things.", why: "Gives no position and doesn't address the topic." },
      ],
      answer: "a",
      explanation: "A strong introduction paraphrases the question and makes the writer's position clear.",
      concept: "Task 2 introduction and position", objective: "State a clear position in an essay introduction.",
    },
    {
      id: "ielts-012", version: 1, topic: "task2", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Which linking phrase best introduces an opposing point in a Task 2 essay?",
      choices: [
        { id: "a", text: "On the other hand,", why: "Correct. It signals a contrast with the previous point." },
        { id: "b", text: "Furthermore,", why: "Adds a similar point rather than a contrasting one." },
        { id: "c", text: "For example,", why: "Introduces an illustration." },
        { id: "d", text: "As a result,", why: "Introduces a consequence." },
      ],
      answer: "a",
      explanation: "Using linking words accurately helps your essay's coherence and cohesion.",
      concept: "Coherence and cohesion", objective: "Use linking phrases accurately.",
    },
  ],
};
