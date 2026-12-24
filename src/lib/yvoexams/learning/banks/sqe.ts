import type { QuestionBank } from "../types";

// Original practice items for SQE1 (Solicitors Qualifying Examination), grouped by its two
// Functioning Legal Knowledge assessments. Based on the law of England and Wales.

export const sqe: QuestionBank = {
  examSlug: "sqe",
  outlineNote: "Topics follow the two SQE1 assessments, FLK1 and FLK2, which each have the same number of questions. The practice set covers SQE1 only.",
  secondsPerQuestion: 102,
  approach: "Single-best-answer questions on the law of England and Wales in practical client scenarios, like SQE1.",
  topics: [
    { id: "flk1", name: "FLK1: business, disputes, contract, tort, public law, legal system", weight: "180 questions", share: 0.5 },
    { id: "flk2", name: "FLK2: property, wills, trusts, land, criminal law, solicitors' accounts", weight: "180 questions", share: 0.5 },
  ],
  questions: [
    {
      id: "sqe-001", version: 1, topic: "flk1", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A shop displays a jacket with a price tag in its window. A customer enters and says she will buy it at that price. In contract law, what is the price tag display?",
      choices: [
        { id: "a", text: "An invitation to treat", why: "Correct. Goods displayed with a price are generally an invitation to treat; the customer makes the offer." },
        { id: "b", text: "A binding offer", why: "Displays of goods are generally not offers." },
        { id: "c", text: "An acceptance", why: "The shop hasn't accepted anything yet." },
        { id: "d", text: "Consideration", why: "Consideration is what each party gives under a contract." },
      ],
      answer: "a",
      explanation: "The shop can accept or refuse the customer's offer at the till.",
      concept: "Invitation to treat", objective: "Apply rules on offer and acceptance.",
    },
    {
      id: "sqe-002", version: 1, topic: "flk1", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "To succeed in a negligence claim, which of these must the claimant prove, besides a duty of care and causation of loss?",
      choices: [
        { id: "a", text: "A breach of the duty of care", why: "Correct. Negligence needs duty, breach, causation and damage that isn't too remote." },
        { id: "b", text: "That the defendant intended harm", why: "Intention isn't required in negligence." },
        { id: "c", text: "A written contract", why: "Negligence is a tort, not a contract claim." },
        { id: "d", text: "A criminal conviction", why: "This isn't required for a civil claim." },
      ],
      answer: "a",
      explanation: "Breach is judged against the standard of the reasonable person.",
      concept: "Elements of negligence", objective: "Apply the law of tort.",
    },
    {
      id: "sqe-003", version: 1, topic: "flk1", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Who is generally responsible for managing the day-to-day business of a private company limited by shares?",
      choices: [
        { id: "a", text: "The directors", why: "Correct. Directors manage the company's business, subject to the articles and the law." },
        { id: "b", text: "The company's customers", why: "Customers have no management role." },
        { id: "c", text: "The shareholders individually", why: "Shareholders own the company but don't usually manage it day to day." },
        { id: "d", text: "Companies House", why: "Companies House keeps records; it doesn't manage companies." },
      ],
      answer: "a",
      explanation: "Certain decisions are reserved to shareholders by law or the articles.",
      concept: "Directors' management role", objective: "Apply business law and practice.",
    },
    {
      id: "sqe-004", version: 1, topic: "flk1", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A client wants to sue for a sum of £8,000 in the civil courts of England and Wales. Which track is the claim normally allocated to?",
      choices: [
        { id: "a", text: "The fast track", why: "The fast track is generally for claims above the small claims limit, up to £25,000." },
        { id: "b", text: "The small claims track", why: "Correct. Most claims up to £10,000 are allocated to the small claims track." },
        { id: "c", text: "The multi-track", why: "This is for higher-value or complex claims." },
        { id: "d", text: "The Crown Court", why: "This is a criminal court." },
      ],
      answer: "b",
      explanation: "Personal injury claims have lower small claims limits.",
      concept: "Civil track allocation", objective: "Apply dispute resolution procedure.",
    },
    {
      id: "sqe-005", version: 1, topic: "flk1", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A solicitor learns that acting for a new client would conflict with the interests of an existing client in the same matter. What should the solicitor generally do?",
      choices: [
        { id: "a", text: "Not act for the new client in that matter", why: "Correct. Solicitors must not act where there's a conflict of interest, except in limited permitted circumstances." },
        { id: "b", text: "Act for both and say nothing", why: "This breaches professional conduct rules." },
        { id: "c", text: "Act for whichever client pays more", why: "This is improper." },
        { id: "d", text: "Ask a junior colleague to act instead", why: "The conflict applies to the firm, not just one person." },
      ],
      answer: "a",
      explanation: "Ethics and professional conduct are tested throughout SQE1.",
      concept: "Conflicts of interest", objective: "Apply the SRA Code of Conduct.",
    },
    {
      id: "sqe-006", version: 1, topic: "flk2", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "In a residential sale in England and Wales, at what stage does the buyer usually become legally committed to buy?",
      choices: [
        { id: "a", text: "On exchange of contracts", why: "Correct. Exchange creates a binding contract." },
        { id: "b", text: "When the offer is accepted by the estate agent", why: "Acceptance \"subject to contract\" isn't binding." },
        { id: "c", text: "When the mortgage valuation is done", why: "This doesn't create a binding contract." },
        { id: "d", text: "On registration at HM Land Registry", why: "Registration follows completion." },
      ],
      answer: "a",
      explanation: "Completion follows exchange, when the price is paid and the transfer takes effect.",
      concept: "Exchange of contracts", objective: "Apply property practice.",
    },
    {
      id: "sqe-007", version: 1, topic: "flk2", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "For a will to be validly executed in England and Wales, how many witnesses must be present when the testator signs?",
      choices: [
        { id: "a", text: "Two, present at the same time", why: "Correct. The Wills Act 1837 requires two witnesses present together." },
        { id: "b", text: "One", why: "Two witnesses are required." },
        { id: "c", text: "None, if it's typed", why: "Witnesses are required regardless." },
        { id: "d", text: "Three, including a solicitor", why: "Two witnesses are enough, and they needn't be solicitors." },
      ],
      answer: "a",
      explanation: "A witness who is a beneficiary (or their spouse) generally loses their gift.",
      concept: "Valid execution of wills", objective: "Apply wills and estates law.",
    },
    {
      id: "sqe-008", version: 1, topic: "flk2", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Which of the \"three certainties\" is needed to create a valid express private trust?",
      choices: [
        { id: "a", text: "Certainty of intention, subject matter and objects", why: "Correct. These are the three certainties." },
        { id: "b", text: "Certainty of price, delivery and payment", why: "These relate to sale contracts." },
        { id: "c", text: "Certainty of motive, witness and date", why: "These aren't the three certainties." },
        { id: "d", text: "Certainty of tax, value and registration", why: "These aren't the three certainties." },
      ],
      answer: "a",
      explanation: "Without all three, the trust fails.",
      concept: "The three certainties", objective: "Apply the law of trusts.",
    },
    {
      id: "sqe-009", version: 1, topic: "flk2", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "In criminal law, what are the two elements generally needed for an offence?",
      choices: [
        { id: "a", text: "Actus reus and mens rea", why: "Correct. The guilty act and the guilty mind." },
        { id: "b", text: "Offer and acceptance", why: "These are contract concepts." },
        { id: "c", text: "Duty and breach", why: "These are negligence concepts." },
        { id: "d", text: "Motive and opportunity", why: "Motive isn't an element of most offences." },
      ],
      answer: "a",
      explanation: "Strict liability offences don't need mens rea for some elements.",
      concept: "Elements of a criminal offence", objective: "Apply criminal law.",
    },
    {
      id: "sqe-010", version: 1, topic: "flk2", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Under the SRA Accounts Rules, where must a solicitor normally hold money received on behalf of a client?",
      choices: [
        { id: "a", text: "In a client account, kept separate from the firm's own money", why: "Correct. Client money must be kept separate from business money." },
        { id: "b", text: "In the firm's business account", why: "Mixing client and business money is prohibited." },
        { id: "c", text: "In the solicitor's personal account", why: "This is a serious breach." },
        { id: "d", text: "In cash in the office", why: "Client money must be held in a client account." },
      ],
      answer: "a",
      explanation: "Client money must be returned promptly when there's no longer a reason to hold it.",
      concept: "Client money rules", objective: "Apply solicitors' accounts rules.",
    },
  ],
};
