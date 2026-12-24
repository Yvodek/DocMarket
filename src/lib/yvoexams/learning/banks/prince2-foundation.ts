import type { QuestionBank } from "../types";

// Original practice items for PRINCE2 Foundation (7th edition), grouped by the method's
// principles, practices and processes. Shares are a practice mix.

export const prince2Foundation: QuestionBank = {
  examSlug: "prince2-foundation",
  outlineNote: "Topics follow the main elements of PRINCE2 (7th edition): principles, practices and processes, plus the people and project context around them. The shares are a practice mix, not official weights.",
  secondsPerQuestion: 60,
  approach: "Four-option multiple-choice questions on PRINCE2 terms and concepts, at about one minute each, like the Foundation exam.",
  topics: [
    { id: "principles", name: "Principles and project context", weight: "Practice mix", share: 0.3 },
    { id: "practices", name: "Practices and people", weight: "Practice mix", share: 0.4 },
    { id: "processes", name: "Processes", weight: "Practice mix", share: 0.3 },
  ],
  questions: [
    {
      id: "p2-001", version: 1, topic: "principles", difficulty: 1, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Which PRINCE2 principle says a project must remain desirable, viable and achievable throughout?",
      choices: [
        { id: "a", text: "Ensure continued business justification", why: "Correct. The project must stay justified at every stage." },
        { id: "b", text: "Manage by exception", why: "This is about delegating authority within tolerances." },
        { id: "c", text: "Focus on products", why: "This is about defining and delivering products." },
        { id: "d", text: "Learn from experience", why: "This is about seeking and recording lessons." },
      ],
      answer: "a",
      explanation: "If justification is lost, the project should be changed or stopped.",
      concept: "Continued business justification", objective: "Identify the PRINCE2 principles.",
    },
    {
      id: "p2-002", version: 1, topic: "principles", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "What does \"manage by exception\" mean in PRINCE2?",
      choices: [
        { id: "a", text: "Tolerances are set for each level, and issues are escalated only if a tolerance is forecast to be exceeded", why: "Correct. This lets each level manage within its limits." },
        { id: "b", text: "Every decision is escalated to the project board", why: "This would overload the board." },
        { id: "c", text: "Exceptions are ignored", why: "Exceptions are escalated, not ignored." },
        { id: "d", text: "Only the project manager makes decisions", why: "Authority is shared across levels." },
      ],
      answer: "a",
      explanation: "Tolerances can cover time, cost, scope, quality, risk, benefits and sustainability.",
      concept: "Manage by exception", objective: "Explain the PRINCE2 principles.",
    },
    {
      id: "p2-003", version: 1, topic: "principles", difficulty: 1, kind: "single", source: "original", review: "expert-reviewed",
      stem: "How many principles does PRINCE2 have?",
      choices: [
        { id: "a", text: "Seven", why: "Correct. PRINCE2 has seven principles." },
        { id: "b", text: "Five", why: "There are seven principles." },
        { id: "c", text: "Ten", why: "There are seven principles." },
        { id: "d", text: "Three", why: "There are seven principles." },
      ],
      answer: "a",
      explanation: "All seven principles must be applied for a project to be a PRINCE2 project.",
      concept: "Number of PRINCE2 principles", objective: "Recall the structure of PRINCE2.",
    },
    {
      id: "p2-004", version: 1, topic: "practices", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Which role on the project board represents those who will use the project's products?",
      choices: [
        { id: "a", text: "Senior user", why: "Correct. The senior user represents user interests and benefits." },
        { id: "b", text: "Senior supplier", why: "This represents those designing and building the products." },
        { id: "c", text: "Executive", why: "The executive represents the business and is ultimately accountable." },
        { id: "d", text: "Team manager", why: "Team managers aren't on the project board." },
      ],
      answer: "a",
      explanation: "The board has three interests: business, user and supplier.",
      concept: "Project board roles", objective: "Describe the PRINCE2 organisation.",
    },
    {
      id: "p2-005", version: 1, topic: "practices", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Which PRINCE2 practice deals with uncertain events that could affect objectives?",
      choices: [
        { id: "a", text: "Risk", why: "Correct. The risk practice identifies, assesses and controls uncertainty." },
        { id: "b", text: "Issues", why: "Issues are events that have already happened." },
        { id: "c", text: "Quality", why: "Quality is about products meeting requirements." },
        { id: "d", text: "Plans", why: "Plans describe how and when objectives will be met." },
      ],
      answer: "a",
      explanation: "Risks can be threats or opportunities.",
      concept: "Risk practice purpose", objective: "Describe the PRINCE2 practices.",
    },
    {
      id: "p2-006", version: 1, topic: "practices", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Who is ultimately accountable for a PRINCE2 project?",
      choices: [
        { id: "a", text: "The executive", why: "Correct. The executive is accountable for the project's success." },
        { id: "b", text: "The project manager", why: "The project manager manages day to day but isn't ultimately accountable." },
        { id: "c", text: "The project support role", why: "This provides administrative help." },
        { id: "d", text: "The team manager", why: "Team managers deliver work packages." },
      ],
      answer: "a",
      explanation: "The executive is supported by the senior user and senior supplier.",
      concept: "Executive accountability", objective: "Describe PRINCE2 roles.",
    },
    {
      id: "p2-007", version: 1, topic: "practices", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "What is a product description used for?",
      choices: [
        { id: "a", text: "To define a product's purpose, composition and quality criteria", why: "Correct. It sets out what the product must be and how it will be checked." },
        { id: "b", text: "To record the project's lessons", why: "This is the lessons log." },
        { id: "c", text: "To list team members' salaries", why: "This isn't its purpose." },
        { id: "d", text: "To authorise the project", why: "Authorisation comes from the project board." },
      ],
      answer: "a",
      explanation: "This supports the \"focus on products\" principle.",
      concept: "Product descriptions", objective: "Apply the quality and plans practices.",
    },
    {
      id: "p2-008", version: 1, topic: "processes", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Which process ensures there's a viable and worthwhile project before it's initiated?",
      choices: [
        { id: "a", text: "Starting up a project", why: "Correct. It checks the prerequisites before initiation." },
        { id: "b", text: "Closing a project", why: "This confirms acceptance and ends the project." },
        { id: "c", text: "Controlling a stage", why: "This manages day-to-day stage work." },
        { id: "d", text: "Managing product delivery", why: "This controls work between project and team managers." },
      ],
      answer: "a",
      explanation: "It answers \"Do we have a viable and worthwhile project?\"",
      concept: "Starting up a project", objective: "Describe the PRINCE2 processes.",
    },
    {
      id: "p2-009", version: 1, topic: "processes", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Which process gives the project board what it needs to decide whether to continue at the end of each stage?",
      choices: [
        { id: "a", text: "Managing a stage boundary", why: "Correct. It updates plans and the business case for the board's review." },
        { id: "b", text: "Directing a project", why: "This is where the board makes decisions, informed by stage boundary outputs." },
        { id: "c", text: "Starting up a project", why: "This happens before initiation." },
        { id: "d", text: "Closing a project", why: "This happens at the very end." },
      ],
      answer: "a",
      explanation: "This supports the \"manage by stages\" principle.",
      concept: "Managing a stage boundary", objective: "Describe the PRINCE2 processes.",
    },
    {
      id: "p2-010", version: 1, topic: "processes", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Which process runs from start-up to closure and is the project board's responsibility?",
      choices: [
        { id: "a", text: "Directing a project", why: "Correct. The board directs the project throughout." },
        { id: "b", text: "Controlling a stage", why: "This is the project manager's process." },
        { id: "c", text: "Managing product delivery", why: "This is the team manager's process." },
        { id: "d", text: "Initiating a project", why: "This is a single process near the start." },
      ],
      answer: "a",
      explanation: "The board authorises initiation, stages and closure.",
      concept: "Directing a project", objective: "Describe the PRINCE2 processes.",
    },
  ],
};
