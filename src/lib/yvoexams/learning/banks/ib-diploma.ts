import type { QuestionBank } from "../types";

// Original practice items for the IB Diploma Programme, as a practice mix across common
// subjects and the core. Shares are not official weights.

export const ibDiploma: QuestionBank = {
  examSlug: "ib-diploma",
  outlineNote: "IB Diploma subjects vary, so this is a practice mix across mathematics, sciences, economics and the DP core. The shares are not official weights.",
  secondsPerQuestion: 90,
  approach: "Short questions in the style of IB exams and the core, from calculations to concepts.",
  topics: [
    { id: "math", name: "Mathematics: analysis and approaches", weight: "Practice mix", share: 0.3 },
    { id: "sci", name: "Sciences", weight: "Practice mix", share: 0.3 },
    { id: "econ", name: "Individuals and societies: economics", weight: "Practice mix", share: 0.2 },
    { id: "core", name: "The DP core: TOK, extended essay and CAS", weight: "Practice mix", share: 0.2 },
  ],
  questions: [
    {
      id: "ib-001", version: 1, topic: "math", difficulty: 2, kind: "numeric", source: "original", review: "expert-reviewed",
      stem: "Find the derivative of f(x) = x³ − 4x at x = 3.",
      answer: 23, tolerance: 0.001, unit: "",
      explanation: "Differentiate, then substitute.",
      steps: ["f′(x) = 3x² − 4", "f′(3) = 27 − 4 = 23"],
      concept: "Derivatives of polynomials", objective: "Apply differentiation rules.",
    },
    {
      id: "ib-002", version: 1, topic: "math", difficulty: 2, kind: "numeric", source: "original", review: "expert-reviewed",
      stem: "A geometric sequence has first term 3 and common ratio 2. What is the 6th term?",
      answer: 96, tolerance: 0.001, unit: "",
      explanation: "uₙ = u₁ × r^(n − 1).",
      steps: ["u₆ = 3 × 2⁵", "= 3 × 32 = 96"],
      concept: "Geometric sequences", objective: "Use sequence formulae.",
    },
    {
      id: "ib-003", version: 1, topic: "math", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "What is the solution of log₂ x = 5?",
      choices: [
        { id: "a", text: "x = 32", why: "Correct. 2⁵ = 32." },
        { id: "b", text: "x = 10", why: "This is 2 × 5, not 2⁵." },
        { id: "c", text: "x = 25", why: "This is 5², not 2⁵." },
        { id: "d", text: "x = 2.5", why: "This is 5 ÷ 2." },
      ],
      answer: "a",
      explanation: "log_b x = y means bʸ = x.",
      concept: "Logarithm definition", objective: "Solve logarithmic equations.",
    },
    {
      id: "ib-004", version: 1, topic: "sci", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "In biology, where in the cell does the Krebs cycle take place?",
      choices: [
        { id: "a", text: "The mitochondrial matrix", why: "Correct. The Krebs cycle occurs in the matrix of the mitochondrion." },
        { id: "b", text: "The cytoplasm", why: "Glycolysis takes place in the cytoplasm." },
        { id: "c", text: "The nucleus", why: "The nucleus holds DNA, not respiration enzymes." },
        { id: "d", text: "The cell membrane", why: "This isn't where the Krebs cycle happens." },
      ],
      answer: "a",
      explanation: "The electron transport chain is on the inner mitochondrial membrane.",
      concept: "Cell respiration locations", objective: "Describe cellular respiration.",
    },
    {
      id: "ib-005", version: 1, topic: "sci", difficulty: 2, kind: "numeric", source: "original", review: "expert-reviewed",
      stem: "In chemistry, how many moles are in 36 g of water? (Molar mass of water = 18 g/mol.)",
      answer: 2, tolerance: 0.001, unit: "mol",
      explanation: "n = mass ÷ molar mass.",
      steps: ["36 g ÷ 18 g/mol = 2 mol"],
      concept: "Mole calculations", objective: "Use the mole concept.",
    },
    {
      id: "ib-006", version: 1, topic: "sci", difficulty: 2, kind: "numeric", source: "original", review: "expert-reviewed",
      stem: "In physics, a 2 kg object accelerates at 3 m/s². What is the resultant force on it, in newtons?",
      answer: 6, tolerance: 0.001, unit: "N",
      explanation: "Newton's second law: F = ma.",
      steps: ["F = 2 kg × 3 m/s² = 6 N"],
      concept: "Newton's second law", objective: "Apply laws of motion.",
    },
    {
      id: "ib-007", version: 1, topic: "econ", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "If the price of a good rises and the quantity demanded falls by a larger percentage, demand is:",
      choices: [
        { id: "a", text: "Price elastic", why: "Correct. A larger percentage change in quantity than price means elastic demand (PED greater than 1)." },
        { id: "b", text: "Price inelastic", why: "Inelastic demand changes by a smaller percentage than price." },
        { id: "c", text: "Perfectly inelastic", why: "Quantity wouldn't change at all." },
        { id: "d", text: "Unit elastic", why: "Quantity would change by the same percentage." },
      ],
      answer: "a",
      explanation: "With elastic demand, a price rise lowers total revenue.",
      concept: "Price elasticity of demand", objective: "Analyse elasticity.",
    },
    {
      id: "ib-008", version: 1, topic: "econ", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Which is an example of a negative externality of production?",
      choices: [
        { id: "a", text: "A factory polluting a river used by local fishers", why: "Correct. Third parties bear a cost not paid by the producer." },
        { id: "b", text: "A firm paying its workers wages", why: "This is a private cost, not an externality." },
        { id: "c", text: "A consumer buying a phone", why: "This is a market transaction." },
        { id: "d", text: "Education benefiting society", why: "This is a positive externality." },
      ],
      answer: "a",
      explanation: "Negative externalities lead to overproduction relative to the social optimum.",
      concept: "Negative externalities", objective: "Analyse market failure.",
    },
    {
      id: "ib-009", version: 1, topic: "core", difficulty: 1, kind: "single", source: "original", review: "expert-reviewed",
      stem: "What is the maximum word count for the IB extended essay?",
      choices: [
        { id: "a", text: "4,000 words", why: "Correct. The extended essay is an independent research paper of up to 4,000 words." },
        { id: "b", text: "1,500 words", why: "This is too short for the extended essay." },
        { id: "c", text: "10,000 words", why: "This is far above the limit." },
        { id: "d", text: "There's no limit", why: "There is a 4,000-word maximum." },
      ],
      answer: "a",
      explanation: "The extended essay and TOK together can add up to 3 points to the diploma score.",
      concept: "Extended essay requirements", objective: "Understand the DP core.",
    },
    {
      id: "ib-010", version: 1, topic: "core", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "What does Theory of Knowledge (TOK) mainly ask students to reflect on?",
      choices: [
        { id: "a", text: "How we know what we claim to know", why: "Correct. TOK explores the nature of knowledge and knowing." },
        { id: "b", text: "Memorising facts for exams", why: "TOK is about reflection, not memorisation." },
        { id: "c", text: "Completing service hours", why: "This relates to CAS." },
        { id: "d", text: "Writing a lab report", why: "This relates to science internal assessments." },
      ],
      answer: "a",
      explanation: "TOK is assessed by an exhibition and an essay.",
      concept: "Theory of Knowledge purpose", objective: "Understand the DP core.",
    },
  ],
};
