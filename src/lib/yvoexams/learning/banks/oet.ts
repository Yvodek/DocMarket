import type { QuestionBank } from "../types";

// Original practice items in OET skills: reading healthcare texts, writing
// professional letters and clinical communication. Listening needs audio and
// Speaking is a live role-play, so they're covered in the guide.

const NOTE = "Patient: Mr Daniel Ortiz, 67. Admitted with community-acquired pneumonia. Treated with IV antibiotics, switched to oral on day 3. Now afebrile, oxygen saturation 96% on room air. Lives alone; daughter visits weekly. Discharge plan: complete 5 more days of oral antibiotics; GP review in 1 week; return if breathlessness or fever recurs.";

export const oet: QuestionBank = {
  examSlug: "oet",
  outlineNote: "Topics are OET skills: Reading (common to all professions), profession-specific Writing (letters such as referral or discharge) and clinical communication for Speaking. Listening needs audio, so it's covered in the guide.",
  secondsPerQuestion: 75,
  approach: "Healthcare texts and case notes, with questions on reading detail, choosing what belongs in a professional letter, and patient-centred communication. Rationales link each answer to OET's assessment criteria.",
  topics: [
    { id: "read", name: "Reading healthcare texts", share: 0.4 },
    { id: "write", name: "Writing professional letters", share: 0.35 },
    { id: "speak", name: "Clinical communication (Speaking)", share: 0.25 },
  ],
  questions: [
    {
      id: "oet-001", version: 1, topic: "read", difficulty: 1, kind: "single", source: "original", review: "expert-reviewed",
      stem: `Case notes: "${NOTE}" How many more days of antibiotics does the patient need?`,
      choices: [
        { id: "a", text: "5 days of oral antibiotics", why: "Correct. 'Complete 5 more days of oral antibiotics.'" },
        { id: "b", text: "3 days of IV antibiotics", why: "Day 3 is when IV changed to oral." },
        { id: "c", text: "7 days", why: "One week is when the GP review is due." },
        { id: "d", text: "None", why: "The plan includes more antibiotics." },
      ],
      answer: "a",
      explanation: "Read carefully to tell apart similar numbers that refer to different things.",
      concept: "Locating detail in case notes", objective: "Find specific information in healthcare texts.",
    },
    {
      id: "oet-002", version: 1, topic: "read", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A hospital policy states: \"Hand hygiene must be performed before and after every patient contact, after removing gloves, and after contact with the patient's surroundings.\" Which situation requires hand hygiene under this policy?",
      choices: [
        { id: "a", text: "After touching a patient's bed rail", why: "Correct. The bed rail is part of the patient's surroundings." },
        { id: "b", text: "Only after leaving the ward at the end of a shift", why: "The policy requires much more frequent hand hygiene." },
        { id: "c", text: "Only when hands look dirty", why: "The policy lists specific moments, regardless of how hands look." },
        { id: "d", text: "Never, when gloves are worn", why: "Hand hygiene is required after removing gloves." },
      ],
      answer: "a",
      explanation: "Apply the policy's wording to the situation exactly.",
      concept: "Applying workplace policies", objective: "Apply information from workplace texts.",
    },
    {
      id: "oet-003", version: 1, topic: "read", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "\"Although the new dressing reduced healing time in most patients, its higher cost may limit its use in community settings.\" What is the writer's main concern?",
      choices: [
        { id: "a", text: "Cost may restrict wider use despite the clinical benefit", why: "Correct. 'Although' introduces the benefit, and the main clause raises the cost concern." },
        { id: "b", text: "The dressing doesn't work", why: "The sentence says it reduced healing time." },
        { id: "c", text: "Community settings don't need dressings", why: "Not stated." },
        { id: "d", text: "Healing time doesn't matter", why: "Not implied." },
      ],
      answer: "a",
      explanation: "Words like 'although' and 'however' signal the writer's main point or concern.",
      concept: "Writer's attitude and purpose", objective: "Identify the writer's opinion.",
    },
    {
      id: "oet-004", version: 1, topic: "read", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A medication leaflet says: \"Do not take with grapefruit juice. Take with food to reduce stomach upset.\" Which advice is correct?",
      choices: [
        { id: "a", text: "Take it with a meal and avoid grapefruit juice", why: "Correct. Both instructions are followed." },
        { id: "b", text: "Take it on an empty stomach with grapefruit juice", why: "Breaks both instructions." },
        { id: "c", text: "Grapefruit juice is fine if taken with food", why: "The leaflet says not to take it with grapefruit juice at all." },
        { id: "d", text: "Food makes no difference", why: "The leaflet recommends food to reduce stomach upset." },
      ],
      answer: "a",
      explanation: "Healthcare reading often tests precise instructions.",
      concept: "Reading instructions precisely", objective: "Interpret patient information texts.",
    },
    {
      id: "oet-005", version: 1, topic: "read", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "\"Patients should be reassessed within 30 minutes of receiving analgesia.\" In this sentence, \"reassessed\" means",
      choices: [
        { id: "a", text: "evaluated again", why: "Correct. 're-' means again; 'assess' means evaluate." },
        { id: "b", text: "discharged", why: "A different action." },
        { id: "c", text: "given more medication", why: "Reassessment may or may not lead to more medication." },
        { id: "d", text: "transferred to another ward", why: "Not the meaning." },
      ],
      answer: "a",
      explanation: "Use word parts and context to work out meaning.",
      concept: "Healthcare vocabulary in context", objective: "Understand vocabulary in context.",
    },
    {
      id: "oet-006", version: 1, topic: "write", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: `Case notes: "${NOTE}" You are writing a discharge letter to the patient's GP. Which detail is LEAST relevant to include?`,
      choices: [
        { id: "a", text: "The daughter visits weekly", why: "Correct. This is the least relevant detail for the GP's follow-up. (It could matter if support at home were a concern.)" },
        { id: "b", text: "Five more days of oral antibiotics", why: "Essential for continuity of care." },
        { id: "c", text: "GP review in one week", why: "A key request to the reader." },
        { id: "d", text: "Return if breathlessness or fever recurs", why: "Important safety-netting information." },
      ],
      answer: "a",
      explanation: "OET Writing assesses Content and Conciseness & Clarity: include what the reader needs and leave out what they don't.",
      concept: "Selecting relevant case notes", objective: "Select relevant information for a letter.",
    },
    {
      id: "oet-007", version: 1, topic: "write", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Which opening sentence best states the purpose of a discharge letter to a GP?",
      choices: [
        { id: "a", text: "I am writing to inform you of Mr Ortiz's discharge today following treatment for community-acquired pneumonia, and to request a review in one week.", why: "Correct. States the purpose and the request clearly at the start." },
        { id: "b", text: "Mr Ortiz is 67 years old.", why: "A detail, not the purpose." },
        { id: "c", text: "Hi, hope you're well!", why: "Too informal for a professional letter." },
        { id: "d", text: "There are many causes of pneumonia.", why: "General information that doesn't state the purpose." },
      ],
      answer: "a",
      explanation: "OET Writing assesses Purpose: make it clear early in the letter.",
      concept: "Stating the purpose of a letter", objective: "Open a professional letter effectively.",
    },
    {
      id: "oet-008", version: 1, topic: "write", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Which version is the most concise and professional way to give a case-note detail in a letter?",
      choices: [
        { id: "a", text: "He was switched to oral antibiotics on day 3 and is now afebrile.", why: "Correct. Clear, concise and in full sentences." },
        { id: "b", text: "IV abx → PO D3, afebrile.", why: "Note form and abbreviations aren't appropriate in the letter." },
        { id: "c", text: "So basically the antibiotics got changed at some point and he's fine now.", why: "Too informal and vague." },
        { id: "d", text: "On the third day of his admission, which was a Wednesday, a decision was made by the team after a long discussion that antibiotics would be changed.", why: "Wordy, with irrelevant detail." },
      ],
      answer: "a",
      explanation: "Change notes into concise full sentences in an appropriate register (Genre & Style; Conciseness & Clarity).",
      concept: "Converting notes to prose", objective: "Write concise professional sentences.",
    },
    {
      id: "oet-009", version: 1, topic: "write", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Which closing is most appropriate for a referral letter to a specialist?",
      choices: [
        { id: "a", text: "Thank you for seeing this patient. Please do not hesitate to contact me if you require further information.", why: "Correct. Polite, professional and offers further contact." },
        { id: "b", text: "Bye for now!", why: "Too informal." },
        { id: "c", text: "Sort this out ASAP.", why: "Abrupt and unprofessional." },
        { id: "d", text: "That's all I know.", why: "Unprofessional." },
      ],
      answer: "a",
      explanation: "A professional tone throughout supports Genre & Style.",
      concept: "Closing a professional letter", objective: "Use an appropriate professional register.",
    },
    {
      id: "oet-010", version: 1, topic: "speak", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A worried patient says: \"I'm scared about this operation.\" Which response best shows empathy?",
      choices: [
        { id: "a", text: "It's completely understandable to feel scared. Can you tell me what worries you most?", why: "Correct. It acknowledges the feeling and invites the patient to share concerns." },
        { id: "b", text: "Don't be silly, it's a simple operation.", why: "Dismisses the patient's feelings." },
        { id: "c", text: "Everyone has this operation.", why: "Doesn't address the patient's emotions." },
        { id: "d", text: "Let's move on to the next topic.", why: "Ignores the concern." },
      ],
      answer: "a",
      explanation: "OET Speaking includes clinical communication criteria such as relationship-building and understanding the patient's perspective.",
      concept: "Showing empathy", objective: "Respond empathetically to patients.",
    },
    {
      id: "oet-011", version: 1, topic: "speak", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "You need to explain to a patient what \"hypertension\" means. Which explanation is best?",
      choices: [
        { id: "a", text: "Hypertension means your blood pressure is higher than it should be, which can strain your heart and blood vessels over time.", why: "Correct. Plain language the patient can understand." },
        { id: "b", text: "It's elevated systemic arterial pressure with increased peripheral vascular resistance.", why: "Too technical for a patient." },
        { id: "c", text: "You don't need to know.", why: "Dismissive, and it doesn't inform." },
        { id: "d", text: "It's just stress.", why: "Inaccurate and oversimplified." },
      ],
      answer: "a",
      explanation: "Avoid jargon and check understanding when giving information.",
      concept: "Explaining medical terms", objective: "Give information in patient-friendly language.",
    },
    {
      id: "oet-012", version: 1, topic: "speak", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "After explaining a new medication routine, what is the best way to check the patient has understood?",
      choices: [
        { id: "a", text: "Ask them to explain in their own words how they'll take the medication", why: "Correct. This 'teach-back' method confirms understanding." },
        { id: "b", text: "Ask \"Do you understand?\" and move on", why: "Patients may say yes without understanding." },
        { id: "c", text: "Assume they understood", why: "Doesn't check understanding." },
        { id: "d", text: "Repeat the same explanation faster", why: "Doesn't check understanding." },
      ],
      answer: "a",
      explanation: "Checking the patient's understanding is a key part of clinical communication.",
      concept: "Checking patient understanding", objective: "Check understanding using teach-back.",
    },
  ],
};
