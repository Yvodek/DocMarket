import type { QuestionBank } from "../types";

// Original practice items for the MPJE, aligned to the four content domains of NABP's
// MPJE Content Outline (for exams from March 1, 2027) and Uniform MPJE Content Outline.
// Items test federal law only: the MPJE also tests each jurisdiction's own law, and
// candidates must study the rules of the state where they seek licensure.

export const mpje: QuestionBank = {
  examSlug: "mpje",
  outlineNote: "Topics follow the four domains of NABP's MPJE and UMPJE Content Outlines, with NABP's published weights. Items cover federal law only; always check your state's rules too.",
  secondsPerQuestion: 75,
  approach: "Federal pharmacy-law scenarios on controlled substances, dispensing and pharmacy operations. Rationales cite the federal rule and remind you where state law may be stricter.",
  topics: [
    { id: "practice", name: "Pharmacy and Pharmacist Practice", weight: "30%", share: 0.3 },
    { id: "muse", name: "Medication Use Process", weight: "30%", share: 0.3 },
    { id: "reg", name: "Regulatory Authority and Legal Obligations", weight: "20%", share: 0.2 },
    { id: "ops", name: "Pharmacy Operations", weight: "20%", share: 0.2 },
  ],
  questions: [
    {
      id: "mpje-001", version: 1, topic: "practice", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A batch of tablets is found to contain less active ingredient than its labelled strength. Under the federal Food, Drug, and Cosmetic Act, the product is best described as:",
      choices: [
        { id: "a", text: "Adulterated", why: "Correct. Adulteration concerns the product itself: its strength, quality, purity or the conditions it was made or held in." },
        { id: "b", text: "Misbranded", why: "Misbranding concerns false or misleading labelling or missing required label information, not the contents." },
        { id: "c", text: "Counterfeit", why: "A counterfeit falsely carries another maker's identity; nothing here suggests that." },
        { id: "d", text: "An approved generic", why: "Approval doesn't cover a batch that fails to meet its labelled strength." },
      ],
      answer: "a",
      explanation: "Adulterated = something is wrong with the drug itself. Misbranded = something is wrong with its labelling.",
      concept: "Adulteration versus misbranding", objective: "Distinguish adulterated from misbranded drugs.",
    },
    {
      id: "mpje-002", version: 1, topic: "practice", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "USP General Chapter <800> sets standards for handling hazardous drugs. Which list is used as the starting point for identifying hazardous drugs?",
      choices: [
        { id: "a", text: "The NIOSH list of hazardous drugs in healthcare settings", why: "Correct. USP <800> refers to the NIOSH list, which each entity reviews for the drugs it handles." },
        { id: "b", text: "The FDA Orange Book", why: "The Orange Book lists approved products and therapeutic equivalence ratings, not hazards." },
        { id: "c", text: "The DEA controlled substance schedules", why: "Scheduling reflects abuse potential, not occupational hazard." },
        { id: "d", text: "The FDA drug shortage list", why: "This tracks supply problems, not handling hazards." },
      ],
      answer: "a",
      explanation: "NIOSH (part of the CDC) publishes the list of hazardous drugs that USP <800> builds on.",
      concept: "Hazardous drug standards (USP <800>)", objective: "Identify standards for handling hazardous drugs.",
    },
    {
      id: "mpje-003", version: 1, topic: "practice", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Under the HIPAA Privacy Rule, when a pharmacy shares protected health information for purposes other than treatment, it should generally disclose:",
      choices: [
        { id: "a", text: "Only the minimum necessary to accomplish the purpose", why: "Correct. The minimum necessary standard applies to most uses and disclosures other than treatment." },
        { id: "b", text: "The patient's full record, to avoid errors", why: "Sharing more than needed breaches the minimum necessary standard." },
        { id: "c", text: "Nothing at all, under any circumstances", why: "HIPAA permits many disclosures, such as for payment and healthcare operations." },
        { id: "d", text: "Whatever the requester asks for", why: "The pharmacy must limit disclosure to what the purpose requires." },
      ],
      answer: "a",
      explanation: "Disclosures for treatment are exempt from minimum necessary; most others, such as for payment, are not.",
      concept: "HIPAA minimum necessary standard", objective: "Apply privacy requirements for patient health information.",
    },
    {
      id: "mpje-004", version: 1, topic: "muse", difficulty: 1, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Under federal law, how many refills may be authorised on a prescription for a Schedule II controlled substance?",
      choices: [
        { id: "a", text: "None", why: "Correct. Federal law prohibits refilling Schedule II prescriptions." },
        { id: "b", text: "Up to 5 within 6 months", why: "This is the federal limit for Schedules III and IV." },
        { id: "c", text: "As many as the prescriber authorises", why: "That applies to Schedule V and non-controlled drugs, subject to state law." },
        { id: "d", text: "One emergency refill", why: "There's no refill exception for Schedule II drugs." },
      ],
      answer: "a",
      explanation: "A prescriber can instead issue multiple Schedule II prescriptions for up to a 90-day supply, if state law allows.",
      concept: "Schedule II refill prohibition", objective: "Apply federal refill rules for controlled substances.",
    },
    {
      id: "mpje-005", version: 1, topic: "muse", difficulty: 2, kind: "numeric", source: "original", review: "expert-reviewed",
      stem: "Under federal law, what is the maximum total number of times a Schedule IV prescription can be filled, counting the original fill and all refills?",
      answer: 6, tolerance: 0.001, unit: "fills",
      explanation: "Schedule III and IV prescriptions may be refilled up to 5 times within 6 months of the date issued.",
      steps: ["Original fill = 1", "Refills allowed = 5 (within 6 months of issue)", "Total = 1 + 5 = 6"],
      concept: "Schedule III and IV refill limits", objective: "Apply federal refill limits.",
      misconception: "Answering 5, which counts only the refills.",
    },
    {
      id: "mpje-006", version: 1, topic: "muse", difficulty: 3, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A prescriber phones in an emergency oral prescription for a Schedule II drug. Under federal rules, within how many days must the prescriber deliver a written prescription to the pharmacy?",
      choices: [
        { id: "a", text: "7 days", why: "Correct. The written follow-up must be delivered within 7 days, and the pharmacist notifies the DEA if it doesn't arrive." },
        { id: "b", text: "72 hours", why: "72 hours applies to completing a partial fill when the pharmacy is short of stock." },
        { id: "c", text: "30 days", why: "30 days applies to partial fills requested by the patient or prescriber." },
        { id: "d", text: "No written prescription is needed", why: "An emergency oral Schedule II order always needs a written follow-up." },
      ],
      answer: "a",
      explanation: "The quantity dispensed is limited to what's needed for the emergency period.",
      concept: "Emergency Schedule II prescriptions", objective: "Apply rules for emergency controlled-substance orders.",
    },
    {
      id: "mpje-007", version: 1, topic: "muse", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Under the federal Poison Prevention Packaging Act, who may make a blanket request that all of a patient's prescriptions be dispensed in non-child-resistant containers?",
      choices: [
        { id: "a", text: "The patient", why: "Correct. The patient may request non-child-resistant packaging for all their prescriptions." },
        { id: "b", text: "The prescriber", why: "A prescriber may request it only for an individual prescription, not as a blanket request." },
        { id: "c", text: "The pharmacist, on their own judgement", why: "The pharmacist can't waive the requirement without a request." },
        { id: "d", text: "No one; child-resistant packaging can never be waived", why: "Waivers are allowed at the patient's or prescriber's request." },
      ],
      answer: "a",
      explanation: "Document the patient's request; check your state's record-keeping rules.",
      concept: "Poison Prevention Packaging Act", objective: "Apply federal packaging requirements.",
    },
    {
      id: "mpje-008", version: 1, topic: "reg", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A pharmacy discovers a significant loss of controlled substances. Under DEA rules, what must it do first?",
      choices: [
        { id: "a", text: "Notify the DEA Field Division Office in writing within one business day of discovery", why: "Correct. Written notice within one business day, followed by DEA Form 106." },
        { id: "b", text: "Wait until the next biennial inventory and report then", why: "Theft or significant loss must be reported promptly, not at the next inventory." },
        { id: "c", text: "Report it only if police are involved", why: "DEA reporting is required regardless of a police report." },
        { id: "d", text: "File DEA Form 41", why: "Form 41 records the destruction of controlled substances, not loss." },
      ],
      answer: "a",
      explanation: "Theft or significant loss: written notice to the DEA within one business day, then Form 106. Your state board may also need notice.",
      concept: "Reporting theft or loss of controlled substances", objective: "Apply DEA reporting requirements.",
    },
    {
      id: "mpje-009", version: 1, topic: "reg", difficulty: 2, kind: "multi", source: "original", review: "expert-reviewed",
      stem: "Which statements about the federal biennial controlled-substance inventory are accurate? Select all that apply.",
      choices: [
        { id: "a", text: "It must be taken at least every two years", why: "Correct. Federal law requires an inventory at least every two years." },
        { id: "b", text: "Schedule II drugs must be counted exactly", why: "Correct. Schedule II requires an exact count." },
        { id: "c", text: "Schedule III–V drugs may be estimated unless an opened container holds more than 1,000 units", why: "Correct. Larger opened containers need an exact count." },
        { id: "d", text: "The inventory must be sent to the DEA", why: "The inventory is kept at the registered location, not sent to the DEA." },
        { id: "e", text: "Inventory records may be discarded after six months", why: "Federal law requires controlled-substance records to be kept for at least two years." },
      ],
      answer: ["a", "b", "c"],
      explanation: "Keep inventory records at the pharmacy for at least two years; some states require longer.",
      concept: "Controlled substance inventory requirements", objective: "Apply federal inventory and record-keeping rules.",
    },
    {
      id: "mpje-010", version: 1, topic: "reg", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Under the Combat Methamphetamine Epidemic Act, what is the federal daily sales limit of pseudoephedrine base to a single purchaser at retail?",
      choices: [
        { id: "a", text: "3.6 grams", why: "Correct. The daily limit is 3.6 g of base, with 9 g per 30 days at retail." },
        { id: "b", text: "9 grams", why: "This is the 30-day retail limit, not the daily limit." },
        { id: "c", text: "7.5 grams", why: "This is the 30-day limit for mail-order sales." },
        { id: "d", text: "There is no federal limit", why: "Federal law sets daily and 30-day limits." },
      ],
      answer: "a",
      explanation: "Products are kept behind the counter, ID is checked and a logbook is kept. States may set stricter limits.",
      concept: "Pseudoephedrine sales limits", objective: "Apply federal rules for listed chemical products.",
    },
    {
      id: "mpje-011", version: 1, topic: "ops", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A pharmacy must order Schedule II controlled substances from its wholesaler. Which federal method is used?",
      choices: [
        { id: "a", text: "DEA Form 222, or its electronic equivalent through CSOS", why: "Correct. Schedule II orders need Form 222 or the Controlled Substance Ordering System." },
        { id: "b", text: "An ordinary invoice", why: "Invoices are acceptable records for Schedule III–V, not Schedule II orders." },
        { id: "c", text: "DEA Form 106", why: "Form 106 reports theft or loss." },
        { id: "d", text: "DEA Form 224", why: "Form 224 is the application for a new pharmacy registration." },
      ],
      answer: "a",
      explanation: "Only registrants, or people they've given power of attorney, may sign Form 222.",
      concept: "Ordering Schedule II drugs", objective: "Apply federal ordering requirements.",
    },
    {
      id: "mpje-012", version: 1, topic: "ops", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "How often must a retail pharmacy renew its DEA registration?",
      choices: [
        { id: "a", text: "Every 3 years", why: "Correct. Pharmacy DEA registrations are renewed every three years." },
        { id: "b", text: "Every year", why: "Annual renewal is not the federal cycle for pharmacies." },
        { id: "c", text: "Every 2 years", why: "Two years is the biennial inventory cycle, not registration." },
        { id: "d", text: "Never; it is permanent", why: "DEA registrations expire and must be renewed." },
      ],
      answer: "a",
      explanation: "State pharmacy and controlled-substance licences have their own renewal cycles.",
      concept: "DEA registration renewal", objective: "Identify pharmacy registration requirements.",
    },
  ],
};
