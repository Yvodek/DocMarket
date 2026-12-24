import type { QuestionBank } from "../types";

// Original practice items in the TOEFL iBT Reading and Writing task types listed by
// ETS (2026 format). Listening and Speaking need audio and are covered in the guide.

const NOTICE = "Library notice: From Monday, the third-floor study rooms must be booked online. Bookings are limited to two hours per day per student. Rooms not claimed within 15 minutes of the start time will be released to other students.";

const PASSAGE = "Coral reefs cover a tiny fraction of the ocean floor, yet they support a remarkable share of marine species. Their survival depends on a partnership between corals and microscopic algae living inside their tissues. The algae supply sugars produced through photosynthesis; in return, the corals provide shelter and nutrients. When water becomes unusually warm, corals may expel the algae, losing both their color and their main food source, a process known as bleaching. Bleached corals are not dead, but if high temperatures persist, they may starve.";

export const toefl: QuestionBank = {
  examSlug: "toefl-ibt",
  outlineNote: "Topics are TOEFL iBT Reading and Writing task types named by ETS for the current test. Listening and Speaking need audio, so they're covered in the guide rather than this bank.",
  secondsPerQuestion: 50,
  approach: "Short academic and everyday English tasks in TOEFL formats. Each rationale explains the language clue that points to the answer, so you build the skill, not just the score.",
  topics: [
    { id: "words", name: "Reading · Complete the Words", share: 0.2 },
    { id: "daily", name: "Reading · Read in Daily Life", share: 0.2 },
    { id: "academic", name: "Reading · Read an Academic Passage", share: 0.25 },
    { id: "build", name: "Writing · Build a Sentence", share: 0.15 },
    { id: "write", name: "Writing · Email and Academic Discussion", share: 0.2 },
  ],
  questions: [
    {
      id: "toefl-001", version: 1, topic: "words", difficulty: 1, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Complete the word: \"Plants conv___ sunlight into chemical energy through photosynthesis.\"",
      choices: [
        { id: "a", text: "ert (convert)", why: "Correct. 'Convert' means change from one form to another, which fits 'sunlight into chemical energy'." },
        { id: "b", text: "ey (convey)", why: "'Convey' means carry or communicate; 'convey sunlight into energy' doesn't make sense." },
        { id: "c", text: "ene (convene)", why: "'Convene' means bring people together for a meeting." },
        { id: "d", text: "ict (convict)", why: "'Convict' is a legal term meaning declare guilty." },
      ],
      answer: "a",
      explanation: "Use the grammar (a verb after 'plants') and the meaning of 'into' (a change of form).",
      concept: "Word completion from context", objective: "Complete words using spelling and context clues.",
    },
    {
      id: "toefl-002", version: 1, topic: "words", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Complete the word: \"The results were not signif___, so the researchers could not draw firm conclusions.\"",
      choices: [
        { id: "a", text: "icant (significant)", why: "Correct. An adjective is needed after 'were not', and 'not significant' explains why no firm conclusions were possible." },
        { id: "b", text: "y (signify)", why: "'Signify' is a verb; 'were not signify' is ungrammatical." },
        { id: "c", text: "icance (significance)", why: "A noun doesn't fit after 'were not' here." },
        { id: "d", text: "ied (signified)", why: "'Were not signified' is a passive verb with the wrong meaning." },
      ],
      answer: "a",
      explanation: "Check the word form: 'were not ___' needs an adjective.",
      concept: "Word forms in context", objective: "Choose the correct word form from grammar clues.",
    },
    {
      id: "toefl-003", version: 1, topic: "daily", difficulty: 1, kind: "single", source: "original", review: "expert-reviewed",
      stem: `Read: "${NOTICE}" What happens if a student arrives 20 minutes after their booking starts?`,
      choices: [
        { id: "a", text: "The room may already have been given to another student", why: "Correct. Rooms not claimed within 15 minutes are released." },
        { id: "b", text: "They automatically get an extra two hours", why: "The notice limits bookings to two hours per day." },
        { id: "c", text: "They must pay a late fee", why: "No fee is mentioned." },
        { id: "d", text: "The booking moves to the next day", why: "Not stated." },
      ],
      answer: "a",
      explanation: "Daily-life texts test practical details. Find the sentence that answers the exact situation.",
      concept: "Detail in everyday texts", objective: "Locate specific information in a short practical text.",
    },
    {
      id: "toefl-004", version: 1, topic: "daily", difficulty: 1, kind: "single", source: "original", review: "expert-reviewed",
      stem: `Read: "${NOTICE}" What is the main purpose of the notice?`,
      choices: [
        { id: "a", text: "To explain new rules for using the study rooms", why: "Correct. It announces online booking, a time limit and a release rule." },
        { id: "b", text: "To announce that the library is closing", why: "Nothing says the library is closing." },
        { id: "c", text: "To advertise a new third floor", why: "The floor already exists; the rules are new." },
        { id: "d", text: "To recruit library staff", why: "Not mentioned." },
      ],
      answer: "a",
      explanation: "Purpose questions ask why the text was written. Look at what all the sentences have in common.",
      concept: "Purpose of everyday texts", objective: "Identify the purpose of a practical text.",
    },
    {
      id: "toefl-005", version: 1, topic: "academic", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: `Read: "${PASSAGE}" According to the passage, what do the algae provide to corals?`,
      choices: [
        { id: "a", text: "Sugars produced by photosynthesis", why: "Correct. 'The algae supply sugars produced through photosynthesis.'" },
        { id: "b", text: "Shelter and nutrients", why: "This is what corals provide to the algae, the reverse." },
        { id: "c", text: "Protection from warm water", why: "Warm water causes corals to expel the algae." },
        { id: "d", text: "A hard skeleton", why: "Not mentioned in the passage." },
      ],
      answer: "a",
      explanation: "In factual questions, watch for answers that reverse who does what.",
      concept: "Factual information", objective: "Identify facts stated in an academic passage.",
      misconception: "Choosing the reversed relationship (option B).",
    },
    {
      id: "toefl-006", version: 1, topic: "academic", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: `Read: "${PASSAGE}" The word "persist" in the passage is closest in meaning to`,
      choices: [
        { id: "a", text: "continue", why: "Correct. If high temperatures 'persist', they continue for a long time." },
        { id: "b", text: "disappear", why: "The opposite; starvation follows if the heat lasts." },
        { id: "c", text: "rise suddenly", why: "The passage is about duration, not a sudden rise." },
        { id: "d", text: "vary", why: "Varying doesn't explain why corals would starve." },
      ],
      answer: "a",
      explanation: "Replace the word with each option and check which keeps the sentence's meaning.",
      concept: "Vocabulary in context", objective: "Work out word meaning from context.",
    },
    {
      id: "toefl-007", version: 1, topic: "academic", difficulty: 3, kind: "single", source: "original", review: "expert-reviewed",
      stem: `Read: "${PASSAGE}" What can be inferred about bleached corals?`,
      choices: [
        { id: "a", text: "They can survive if water temperatures return to normal fairly soon", why: "Correct. They 'are not dead' and starve only 'if high temperatures persist', which implies recovery is possible." },
        { id: "b", text: "They are already dead", why: "The passage says directly that they are not dead." },
        { id: "c", text: "They produce more sugar than healthy corals", why: "They have lost the algae that make the sugar." },
        { id: "d", text: "They live only in cold water", why: "Not supported." },
      ],
      answer: "a",
      explanation: "An inference must follow from what the passage says, without adding outside information.",
      concept: "Inference in academic texts", objective: "Draw a supported inference.",
    },
    {
      id: "toefl-008", version: 1, topic: "build", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Put the words in order to make a correct sentence answering \"Did you finish the report?\": [I / it / will / by / Friday / finish]",
      choices: [
        { id: "a", text: "I will finish it by Friday.", why: "Correct. Subject + modal + verb + object + time phrase is standard English word order." },
        { id: "b", text: "I finish will it by Friday.", why: "The modal 'will' must come before the main verb." },
        { id: "c", text: "Will I finish it by Friday.", why: "This is question word order, and it doesn't answer the question." },
        { id: "d", text: "I will it finish by Friday.", why: "The object 'it' comes after the verb in English." },
      ],
      answer: "a",
      explanation: "English statements usually follow subject–verb–object, with time phrases at the end.",
      concept: "Sentence word order", objective: "Build grammatical sentences.",
    },
    {
      id: "toefl-009", version: 1, topic: "build", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Put the words in order to make a correct question: [know / do / you / the lab / opens / when]",
      choices: [
        { id: "a", text: "Do you know when the lab opens?", why: "Correct. In an embedded question, the part after 'when' uses statement order (the lab opens)." },
        { id: "b", text: "Do you know when opens the lab?", why: "Embedded questions don't invert the subject and verb." },
        { id: "c", text: "When do you know the lab opens?", why: "Changes the meaning: it asks when you know, not when the lab opens." },
        { id: "d", text: "You do know when the lab opens?", why: "Not standard question order." },
      ],
      answer: "a",
      explanation: "Indirect or embedded questions use statement word order after the question word.",
      concept: "Embedded questions", objective: "Use correct word order in indirect questions.",
      misconception: "Inverting the subject and verb inside an embedded question.",
    },
    {
      id: "toefl-010", version: 1, topic: "write", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "You are writing an email to a professor asking for an extension on an assignment. Which opening sentence is most appropriate?",
      choices: [
        { id: "a", text: "I am writing to ask whether I could have a short extension on Friday's assignment, as I have been unwell this week.", why: "Correct. It is polite, states the purpose clearly and gives a reason." },
        { id: "b", text: "Hey, I need more time.", why: "Too informal and gives no details or reason." },
        { id: "c", text: "Your deadline is unfair and I won't meet it.", why: "Confrontational and inappropriate for a professor." },
        { id: "d", text: "I have many hobbies, such as football and music.", why: "Irrelevant to the purpose of the email." },
      ],
      answer: "a",
      explanation: "A good email states its purpose early, uses a polite register and supports the request.",
      concept: "Email register and purpose", objective: "Write a clear, appropriate email.",
    },
    {
      id: "toefl-011", version: 1, topic: "write", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "In an online class discussion, the professor asks whether universities should require community service. Which response best contributes to the discussion?",
      choices: [
        { id: "a", text: "I think it should be encouraged but not required: required service can feel like a box to tick, whereas students who choose it, like my cousin who volunteers at a clinic, often stay involved for years.", why: "Correct. It takes a clear position, gives a reason and supports it with a specific example." },
        { id: "b", text: "I agree.", why: "Gives no reason or development." },
        { id: "c", text: "Community service is service in a community.", why: "Restates the topic without an opinion or support." },
        { id: "d", text: "My favourite subject is history.", why: "Off topic: it ignores the professor's question." },
      ],
      answer: "a",
      explanation: "Strong discussion posts state a view, explain why and add a specific example, ideally adding something new.",
      concept: "Academic discussion writing", objective: "Contribute a supported opinion to a discussion.",
    },
    {
      id: "toefl-012", version: 1, topic: "write", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Which sentence is grammatically correct?",
      choices: [
        { id: "a", text: "Each of the students has submitted a draft.", why: "Correct. The subject is 'each', which is singular, so the verb is 'has'." },
        { id: "b", text: "Each of the students have submitted a draft.", why: "'Each' is singular, so 'have' doesn't agree." },
        { id: "c", text: "Each of the student has submitted a draft.", why: "'Of the' needs a plural noun: 'students'." },
        { id: "d", text: "Each of the students submitting a draft.", why: "Missing a finite verb, so it's not a complete sentence." },
      ],
      answer: "a",
      explanation: "The verb agrees with the true subject ('each'), not the nearest noun ('students').",
      concept: "Subject–verb agreement", objective: "Write grammatically accurate sentences.",
    },
  ],
};
