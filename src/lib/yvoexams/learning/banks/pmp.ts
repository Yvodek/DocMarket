import type { QuestionBank } from "../types";

// Original practice items for the PMI PMP, grouped by the three domains of the PMP
// Examination Content Outline. Shares are a practice mix, not official weights.

export const pmp: QuestionBank = {
  examSlug: "pmp",
  outlineNote: "Topics follow the three domains of the PMP Examination Content Outline: People, Process and Business Environment. The shares are a practice mix; check PMI's current outline for the official weights.",
  secondsPerQuestion: 77,
  approach: "Situational questions about what a project manager should do next, across predictive, agile and hybrid approaches.",
  topics: [
    { id: "people", name: "People", weight: "Practice mix", share: 0.35 },
    { id: "process", name: "Process", weight: "Practice mix", share: 0.4 },
    { id: "biz", name: "Business Environment", weight: "Practice mix", share: 0.25 },
  ],
  questions: [
    {
      id: "pmp-001", version: 1, topic: "people", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Two team members disagree strongly about a technical approach, and the conflict is slowing the work. What should the project manager do first?",
      choices: [
        { id: "a", text: "Meet with both to understand their views and work toward a solution together", why: "Correct. Collaborating to solve the problem addresses the root cause." },
        { id: "b", text: "Choose one approach without discussion", why: "Forcing may damage the team and miss better solutions." },
        { id: "c", text: "Escalate to the sponsor immediately", why: "The project manager should try to resolve team conflict first." },
        { id: "d", text: "Ignore it and hope it resolves", why: "Avoidance lets the conflict grow." },
      ],
      answer: "a",
      explanation: "Collaborating (problem-solving) is usually the preferred conflict approach.",
      concept: "Managing team conflict", objective: "Lead and support the project team.",
    },
    {
      id: "pmp-002", version: 1, topic: "people", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "On an agile team, who is responsible for prioritising the product backlog?",
      choices: [
        { id: "a", text: "The product owner", why: "Correct. The product owner orders the backlog to maximise value." },
        { id: "b", text: "The newest team member", why: "Prioritisation is a product owner responsibility." },
        { id: "c", text: "The finance department", why: "Finance may inform decisions but doesn't order the backlog." },
        { id: "d", text: "Each developer separately", why: "The backlog has one owner for priority." },
      ],
      answer: "a",
      explanation: "The team estimates and plans the work; the product owner sets priority.",
      concept: "Product owner role", objective: "Apply agile roles.",
    },
    {
      id: "pmp-003", version: 1, topic: "people", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A key stakeholder seems disengaged and has missed several reviews. What should the project manager do?",
      choices: [
        { id: "a", text: "Talk with the stakeholder to understand their concerns and adjust engagement", why: "Correct. Engaging the stakeholder directly addresses the issue." },
        { id: "b", text: "Remove the stakeholder from the register", why: "Their influence doesn't disappear." },
        { id: "c", text: "Send more reports without discussion", why: "This may not address the underlying reason." },
        { id: "d", text: "Complain to the team", why: "This doesn't solve the engagement problem." },
      ],
      answer: "a",
      explanation: "Update the stakeholder engagement approach based on what you learn.",
      concept: "Stakeholder engagement", objective: "Engage stakeholders effectively.",
    },
    {
      id: "pmp-004", version: 1, topic: "process", difficulty: 2, kind: "numeric", source: "original", review: "expert-reviewed",
      stem: "A project has earned value (EV) of $40,000 and actual cost (AC) of $50,000. What is the cost performance index (CPI)?",
      answer: 0.8, tolerance: 0.001, unit: "",
      explanation: "CPI = EV ÷ AC; below 1 means over budget.",
      steps: ["CPI = $40,000 ÷ $50,000 = 0.8"],
      concept: "Cost performance index", objective: "Measure project performance with earned value.",
    },
    {
      id: "pmp-005", version: 1, topic: "process", difficulty: 2, kind: "numeric", source: "original", review: "expert-reviewed",
      stem: "Using a three-point (PERT) estimate, an activity has optimistic 4 days, most likely 6 days and pessimistic 14 days. What is the expected duration, in days?",
      answer: 7, tolerance: 0.001, unit: "days",
      explanation: "PERT estimate = (O + 4M + P) ÷ 6.",
      steps: ["(4 + 4 × 6 + 14) ÷ 6", "= (4 + 24 + 14) ÷ 6 = 42 ÷ 6 = 7 days"],
      concept: "Three-point estimating", objective: "Estimate activity durations.",
    },
    {
      id: "pmp-006", version: 1, topic: "process", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A stakeholder asks a team member to add a new feature that isn't in the approved scope. What should happen?",
      choices: [
        { id: "a", text: "Assess the impact and submit it through the change control process", why: "Correct. Changes to approved scope go through integrated change control." },
        { id: "b", text: "Add it quietly to keep the stakeholder happy", why: "This is scope creep." },
        { id: "c", text: "Refuse without discussion", why: "Requests should be evaluated, not dismissed." },
        { id: "d", text: "Add it and update the plan later", why: "Approval should come before work starts." },
      ],
      answer: "a",
      explanation: "Agile teams handle new requests through the product backlog and the product owner.",
      concept: "Change control", objective: "Manage scope changes.",
    },
    {
      id: "pmp-007", version: 1, topic: "process", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Which response strategy for a negative risk transfers its impact to a third party?",
      choices: [
        { id: "a", text: "Transfer, for example through insurance or a fixed-price contract", why: "Correct. Transfer shifts ownership of the impact." },
        { id: "b", text: "Avoid", why: "Avoidance eliminates the threat by changing the plan." },
        { id: "c", text: "Mitigate", why: "Mitigation reduces probability or impact." },
        { id: "d", text: "Accept", why: "Acceptance acknowledges the risk without action." },
      ],
      answer: "a",
      explanation: "Transfer doesn't remove the risk; someone else bears it.",
      concept: "Risk response strategies", objective: "Plan risk responses.",
    },
    {
      id: "pmp-008", version: 1, topic: "biz", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A new regulation affects the project's deliverables. What should the project manager do first?",
      choices: [
        { id: "a", text: "Assess the impact on the project and plan the needed changes", why: "Correct. Evaluate compliance impacts and act through governance." },
        { id: "b", text: "Ignore it until the project ends", why: "Non-compliance can be costly." },
        { id: "c", text: "Cancel the project", why: "This is premature without analysis." },
        { id: "d", text: "Wait for an auditor to raise it", why: "Compliance should be managed proactively." },
      ],
      answer: "a",
      explanation: "Business environment tasks include managing compliance requirements.",
      concept: "Managing compliance requirements", objective: "Respond to changes in the business environment.",
    },
    {
      id: "pmp-009", version: 1, topic: "biz", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "What is the main purpose of a project's business case?",
      choices: [
        { id: "a", text: "To justify the project's value and confirm it supports organisational goals", why: "Correct. The business case explains why the project is worth doing." },
        { id: "b", text: "To list every task in detail", why: "This is the work breakdown structure or backlog." },
        { id: "c", text: "To record team holidays", why: "This isn't its purpose." },
        { id: "d", text: "To replace the project charter", why: "The charter authorises the project; the business case justifies it." },
      ],
      answer: "a",
      explanation: "Benefits should be tracked against the business case throughout.",
      concept: "Business case purpose", objective: "Deliver business value.",
    },
    {
      id: "pmp-010", version: 1, topic: "biz", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "At the end of a project phase, what should the project manager do to support organisational learning?",
      choices: [
        { id: "a", text: "Capture lessons learned and share them in the organisation's knowledge base", why: "Correct. This helps future projects." },
        { id: "b", text: "Delete project records", why: "Records support learning and compliance." },
        { id: "c", text: "Skip reflection to save time", why: "Lessons learned improve future performance." },
        { id: "d", text: "Share lessons only with the sponsor", why: "Wider sharing maximises the value." },
      ],
      answer: "a",
      explanation: "Lessons learned should be captured throughout, not only at closure.",
      concept: "Lessons learned", objective: "Support continuous improvement.",
    },
  ],
};
