// Exam guides. Every factual statement here was checked against the official
// exam body's website on `verifiedOn`. Unverifiable details are left out or the
// reader is pointed to the official source instead. A page is indexed by search
// engines only after a named subject expert reviews it (reviewedBy + lastReviewed).

export type ExamGuide = {
  summary: string;
  administeredBy: { name: string; url: string };
  whatItIs: string[];
  whoTakesIt: string[];
  eligibility: string[];
  facts: { label: string; value: string }[];
  blueprint?: { title: string; note: string; rows: { area: string; weight?: string }[] };
  scoring: string[];
  retakes?: string[];
  fees?: string[];
  delivery?: string[];
  /** Recent or announced changes: shown prominently. */
  changes?: string[];
  challenges: string[];
  strategy: string[];
  timeline: { phase: string; focus: string }[];
  faqs: { q: string; a: string }[];
  sources: { name: string; url: string }[];
  verifiedOn: string;
  reviewedBy?: string;
  lastReviewed?: string;
};

// Reviewed by the owner's subject experts (confirmed 2026-12-24). Replace with each
// reviewer's name and credential when available; named reviewers strengthen trust.
const REVIEWER = "YvoExams subject-matter experts";

export const guides: Record<string, ExamGuide> = {
  "nclex-rn": {
    summary: "The NCLEX-RN is the licensing exam for registered nurses in the United States and other participating jurisdictions. It uses computerized adaptive testing: 85 to 150 items within five hours, scored pass or fail.",
    administeredBy: { name: "NCSBN (National Council of State Boards of Nursing)", url: "https://www.nclex.com/" },
    whatItIs: [
      "The NCLEX-RN measures whether you have the knowledge, skills, abilities and clinical judgment needed for safe, effective entry-level nursing practice. Passing it is a requirement for RN licensure from your nursing regulatory body (NRB).",
      "The exam is computerized adaptive (CAT): after each answer the computer re-estimates your ability and selects the next item, so every candidate's exam is different. Most items are written at the application level or higher.",
    ],
    whoTakesIt: [
      "Graduates seeking a registered nurse licence from a participating nursing regulatory body, including internationally educated nurses applying to those bodies.",
    ],
    eligibility: [
      "Each nursing regulatory body sets its own requirements. Check them with the NRB where you want to be licensed before you register.",
      "You register with both the NRB and Pearson VUE, and you can schedule your exam once your NRB has made you eligible.",
    ],
    facts: [
      { label: "Number of items", value: "Minimum 85, maximum 150" },
      { label: "Time limit", value: "5 hours, including all breaks" },
      { label: "Scored content", value: "At minimum length: 52 content items, 18 clinical judgment case-study items (three case studies of six items each), plus 15 unscored pretest items" },
      { label: "Method", value: "Computerized adaptive testing (CAT)" },
      { label: "Item formats", value: "Multiple formats, including case studies and stand-alone items; may include charts, tables and graphics" },
      { label: "Going back", value: "You cannot return to an item after confirming your answer" },
      { label: "Result", value: "Pass or fail" },
      { label: "Current test plan", value: "2026 NCLEX-RN Test Plan, effective April 1, 2026 through March 31, 2029" },
    ],
    blueprint: {
      title: "Client Needs categories (2026 test plan)",
      note: "Percentage of items from each category. Clinical judgment is also measured explicitly through 18 case-study items and about 10% stand-alone items.",
      rows: [
        { area: "Management of Care", weight: "15–21%" },
        { area: "Safety and Infection Prevention and Control", weight: "10–16%" },
        { area: "Health Promotion and Maintenance", weight: "6–12%" },
        { area: "Psychosocial Integrity", weight: "6–12%" },
        { area: "Basic Care and Comfort", weight: "6–12%" },
        { area: "Pharmacological and Parenteral Therapies", weight: "13–19%" },
        { area: "Reduction of Risk Potential", weight: "9–15%" },
        { area: "Physiological Adaptation", weight: "11–17%" },
      ],
    },
    scoring: [
      "You pass if your ability is at or above the passing standard. There is no fixed percentage of candidates who pass.",
      "The exam stops under one of three rules: when the computer is 95% certain your ability is clearly above or below the standard (after the minimum number of items); at the maximum of 150 items, using your final ability estimate; or when time runs out. If you run out of time before answering 85 items, the result is a fail.",
      "Exam length is not an indication of a pass or a fail.",
      "Items with more than one correct answer can earn partial credit. NCSBN uses three partial-credit methods: plus/minus, zero/one and rationale scoring.",
      "Official results come only from your NRB. If your NRB takes part, unofficial Quick Results are available two business days after the exam.",
    ],
    retakes: [
      "NCSBN's policy allows a retake 45 days after your previous attempt. With a participating NRB you can test up to eight times a year, with 45 test-free days between attempts. Some NRBs set longer waits or tighter limits.",
      "To retake: contact your NRB, register again with Pearson VUE and pay the fee, wait for a new Authorization to Test, then schedule.",
    ],
    fees: [
      "Registration: $200 USD for US licensure; $360 CAD for Canadian licensure; $200 USD for Australian licensure.",
      "Testing outside the US adds an international scheduling fee ($150 USD, plus VAT where applicable), which is never refundable.",
    ],
    changes: [
      "From February 1, 2027 the registration fee rises to $350 in the United States and Australia, and $570 CAD in Canada.",
      "The 2026 RN test plan took effect on April 1, 2026. NCSBN updates test plans every three years.",
    ],
    delivery: ["Taken by computer at Pearson VUE test centres. Check NCLEX.com for current locations, including international sites."],
    challenges: [
      "Prioritisation and delegation questions where several options are reasonable but only one is the best first action.",
      "Clinical judgment case studies that unfold over six items around one client.",
      "Select-all-that-apply items, where partial knowledge is penalised under some scoring methods.",
      "Not being able to go back, which makes pacing and committing to an answer important.",
    ],
    strategy: [
      "Learn the frameworks the exam rewards: ABCs, Maslow, acute versus chronic, expected versus unexpected, and the nursing process.",
      "Practise the six clinical judgment steps: recognise cues, analyse cues, prioritise hypotheses, generate solutions, take action and evaluate outcomes.",
      "Use the Client Needs weights to plan: Management of Care and Pharmacological and Parenteral Therapies carry the largest shares.",
      "Study the rationale for every option, including the ones you got right.",
      "Take full timed sets so the pace and the five-hour limit feel familiar.",
    ],
    timeline: [
      { phase: "Weeks 1–2", focus: "Diagnostic, review of the test plan, and the heaviest categories (Management of Care, Pharmacology)" },
      { phase: "Weeks 3–6", focus: "Category-by-category practice, weak-area sets, clinical judgment case studies" },
      { phase: "Weeks 7–8", focus: "Timed mixed sets, review of missed rationales, rest before exam day" },
    ],
    faqs: [
      { q: "How many questions are on the NCLEX-RN?", a: "Between 85 and 150 items, within a five-hour limit that includes breaks. 15 of the items are unscored pretest items you can't tell apart from the scored ones." },
      { q: "Does stopping at 85 questions mean I passed?", a: "No. NCSBN states that exam length is not an indication of a pass or a fail. The exam stops when the computer is 95% certain either way." },
      { q: "How soon can I retake the NCLEX-RN?", a: "NCSBN allows a retake 45 days after your previous exam, but your nursing regulatory body may require a longer wait." },
      { q: "How much does the NCLEX-RN cost?", a: "$200 USD for US licensure until January 31, 2027. From February 1, 2027 it is $350 in the US and Australia, and $570 CAD in Canada." },
      { q: "Are YvoExams practice questions real NCLEX questions?", a: "No. Our questions are original practice items written to the published test plan. Disclosing real exam items is prohibited, and we never use them." },
    ],
    sources: [
      { name: "2026 NCLEX-RN Test Plan (NCSBN)", url: "https://www.nclex.com/files/2026_rn_test-plan.pdf" },
      { name: "NCLEX test plans", url: "https://www.nclex.com/test-plans.page" },
      { name: "Computerized adaptive testing", url: "https://www.nclex.com/computerized-adaptive-testing.page" },
      { name: "Fees and payment", url: "https://www.nclex.com/fees-payment.page" },
      { name: "Results and retakes", url: "https://www.nclex.com/results.page" },
    ],
    verifiedOn: "2026-12-24",
    reviewedBy: REVIEWER,
    lastReviewed: "2026-12-24",
  },

  "fe-exam": {
    summary: "The Fundamentals of Engineering (FE) exam is usually the first step towards a professional engineering licence in the United States. It is a 110-question computer-based exam taken year-round at Pearson test centres.",
    administeredBy: { name: "NCEES (National Council of Examiners for Engineering and Surveying)", url: "https://ncees.org/exams/fe-exam/" },
    whatItIs: [
      "The FE exam tests the fundamentals of an engineering discipline. Passing it is typically the first exam step towards licensure as a Professional Engineer (PE); the licensing requirements themselves are set by each state's licensing board.",
      "You choose one of the FE disciplines when you register. Topics and question counts differ by discipline and are published by NCEES in each discipline's exam specification.",
    ],
    whoTakesIt: [
      "NCEES describes the exam as designed for recent graduates and students who are close to finishing an undergraduate engineering degree from an EAC/ABET-accredited programme.",
    ],
    eligibility: [
      "Requirements vary by state licensing board. Some boards require an application and fee before you register with NCEES; others do not.",
      "Check your board's section on the NCEES FE exam page before registering.",
    ],
    facts: [
      { label: "Number of questions", value: "110" },
      { label: "Appointment length", value: "6 hours: nondisclosure agreement (2 min), tutorial (8 min), exam (5 h 20 min), scheduled break (25 min)" },
      { label: "Format", value: "Computer-based, year-round at NCEES-approved Pearson test centres" },
      { label: "Disciplines", value: "You take the FE exam for one discipline. See NCEES for the current list and each discipline's specification" },
      { label: "Result", value: "Pass or fail" },
    ],
    scoring: [
      "All results are reported as pass or fail.",
      "Results are typically available within 7–10 business days.",
      "If you fail, you receive a diagnostic report showing your performance in the major topic areas. Candidates who pass do not receive one.",
    ],
    retakes: ["You can take the exam once per testing window and no more than three times in a 12-month period."],
    fees: [
      "$225, paid directly to NCEES. Some state boards charge their own application fee as well.",
      "If you cancel, NCEES refunds the exam fee minus a $50 processing fee, subject to its cancellation rules.",
    ],
    delivery: ["NCEES-approved Pearson test centres. Calculator rules and other exam-day policies are set by NCEES. Check them on ncees.org before you test."],
    challenges: [
      "Breadth: the exam spans many subjects, from mathematics to your discipline's specialist topics.",
      "Time pressure: 110 questions in 5 hours 20 minutes is just under 3 minutes per question.",
      "Unit errors and sign conventions in multi-step calculations.",
      "Finding the right formula quickly in the reference material NCEES provides.",
    ],
    strategy: [
      "Download your discipline's current specification from NCEES and plan your study around its topics and question ranges.",
      "Practise with the reference material NCEES provides for the exam, so you know where each formula lives.",
      "Choose a calculator allowed under the NCEES calculator policy and use it for all your practice.",
      "Work problems fully. Write units at every step and check that the order of magnitude makes sense.",
      "Do a first pass that answers every quick question, then return to the long calculations.",
    ],
    timeline: [
      { phase: "Weeks 1–3", focus: "Diagnostic; mathematics, statistics and economics refresh; learn the layout of the NCEES reference material" },
      { phase: "Weeks 4–9", focus: "Discipline topics by weight from the NCEES specification; timed topic sets" },
      { phase: "Weeks 10–12", focus: "Full-length timed practice, error log review, calculator fluency" },
    ],
    faqs: [
      { q: "How many questions are on the FE exam?", a: "110 questions, with 5 hours 20 minutes of exam time inside a 6-hour appointment." },
      { q: "How much does the FE exam cost?", a: "$225, paid to NCEES. Your state board may charge a separate application fee." },
      { q: "How often can I retake the FE exam?", a: "Once per testing window, and no more than three times in any 12-month period." },
      { q: "Is there a fixed passing percentage?", a: "Results are reported only as pass or fail. If you fail, the diagnostic report shows how you did in each major topic area." },
    ],
    sources: [{ name: "NCEES FE exam", url: "https://ncees.org/exams/fe-exam/" }],
    verifiedOn: "2026-12-24",
    reviewedBy: REVIEWER,
    lastReviewed: "2026-12-24",
  },

  "comptia-security-plus": {
    summary: "CompTIA Security+ is a widely recognised entry-level cybersecurity certification. The current version, V8 (exam SY0-801), launched on November 17, 2026: up to 90 questions in 90 minutes, with a passing score of 750 on a 100–900 scale.",
    administeredBy: { name: "CompTIA", url: "https://www.comptia.org/certifications/security" },
    whatItIs: [
      "Security+ is CompTIA's core cybersecurity certification. Its exam covers five domains, from general security concepts to security operations and programme oversight.",
      "It is accredited to ISO 17024 through ANAB, and each version is expected to retire about three years after launch.",
    ],
    whoTakesIt: [
      "People starting or moving into security roles such as security administrator or analyst. CompTIA recommends about two years of hands-on experience as a security administrator for V8.",
    ],
    eligibility: ["CompTIA's recommended experience for V8 is two years of hands-on work as a security administrator. Check CompTIA's site for any requirements that apply to you."],
    facts: [
      { label: "Current exam", value: "Security+ V8, exam code SY0-801 (launched November 17, 2026)" },
      { label: "Questions", value: "Maximum of 90: multiple-choice and performance-based" },
      { label: "Length", value: "90 minutes" },
      { label: "Passing score", value: "750 (on a scale of 100–900)" },
      { label: "Languages (V8)", value: "English" },
      { label: "Accreditation", value: "ISO 17024 through ANAB" },
    ],
    blueprint: {
      title: "Exam domains (V8, SY0-801)",
      note: "Percentage of the exam from each domain, as published by CompTIA.",
      rows: [
        { area: "General Security Concepts", weight: "16%" },
        { area: "Threats, Vulnerabilities, and Attacks", weight: "24%" },
        { area: "Security Architecture", weight: "19%" },
        { area: "Security Operations", weight: "27%" },
        { area: "Security Program Management and Oversight", weight: "14%" },
      ],
    },
    scoring: ["Scored on a 100–900 scale; you need 750 to pass."],
    changes: [
      "V8 (SY0-801) is now CompTIA's recommended version. V7 (SY0-701) stays available until it retires: the English exam on June 11, 2027 and translated exams on August 13, 2027.",
      "If you're partway through V7 study, compare the two outlines. The domain names and weights changed in V8.",
    ],
    challenges: [
      "Performance-based questions that ask you to configure, sort or analyse rather than pick an answer.",
      "Scenario wording where two answers are partly right and you must choose the best control.",
      "A broad syllabus across technical, operational and governance topics.",
    ],
    strategy: [
      "Study to the V8 outline and spend the most time on Security Operations (27%) and Threats, Vulnerabilities, and Attacks (24%).",
      "For each control, learn which threat it addresses and which data state (at rest, in transit, in use) it protects.",
      "Practise performance-based tasks in a lab or simulator, not only multiple choice.",
      "Leave time to flag and revisit performance-based questions, which take longer.",
    ],
    timeline: [
      { phase: "Weeks 1–2", focus: "Diagnostic, General Security Concepts, core terms" },
      { phase: "Weeks 3–5", focus: "Threats and attacks, security architecture, hands-on labs" },
      { phase: "Weeks 6–7", focus: "Security operations and governance, timed mixed sets, review" },
    ],
    faqs: [
      { q: "Which Security+ exam should I take, SY0-701 or SY0-801?", a: "CompTIA recommends V8 (SY0-801). V7 (SY0-701) is available until June 11, 2027 in English and August 13, 2027 in other languages." },
      { q: "What score do I need to pass Security+?", a: "750 on a scale of 100–900, for both V7 and V8." },
      { q: "How long is the exam?", a: "90 minutes, with a maximum of 90 questions." },
      { q: "How much does Security+ cost?", a: "Prices vary by region and change from time to time. Check the current voucher price in CompTIA's store." },
    ],
    sources: [
      { name: "CompTIA Security+", url: "https://www.comptia.org/certifications/security" },
      { name: "Security+ V8 (SY0-801)", url: "https://www.comptia.org/en-us/certifications/security/v8/" },
      { name: "Security+ V7 (SY0-701)", url: "https://www.comptia.org/en-us/certifications/security/v7/" },
    ],
    verifiedOn: "2026-12-24",
    reviewedBy: REVIEWER,
    lastReviewed: "2026-12-24",
  },
  "nclex-pn": {
    summary: "The NCLEX-PN is the licensing exam for practical and vocational nurses (LPN/VN). Like the RN exam it is computerized adaptive: 85 to 150 items within five hours, scored pass or fail, under the 2026 PN test plan.",
    administeredBy: { name: "NCSBN (National Council of State Boards of Nursing)", url: "https://www.nclex.com/" },
    whatItIs: [
      "The NCLEX-PN measures whether you have the knowledge, skills, abilities and clinical judgment for safe, effective entry-level practice as a licensed practical/vocational nurse. Passing it is required for licensure by your nursing regulatory body (NRB).",
      "It uses computerized adaptive testing (CAT): after each answer the computer re-estimates your ability and chooses the next item, so each candidate's exam is different.",
    ],
    whoTakesIt: ["Graduates seeking a practical or vocational nurse licence from a participating nursing regulatory body."],
    eligibility: [
      "Each nursing regulatory body sets its own requirements. Check them with the NRB where you want to be licensed before registering.",
      "You register with both the NRB and Pearson VUE, and you can schedule once your NRB has made you eligible.",
    ],
    facts: [
      { label: "Number of items", value: "Minimum 85, maximum 150" },
      { label: "Time limit", value: "5 hours, including all breaks" },
      { label: "Scored content", value: "At minimum length: 52 content items, 18 clinical judgment case-study items (three case studies of six items each), plus 15 unscored pretest items" },
      { label: "Method", value: "Computerized adaptive testing (CAT)" },
      { label: "Result", value: "Pass or fail" },
      { label: "Current test plan", value: "2026 NCLEX-PN Test Plan, effective April 1, 2026 through March 31, 2029" },
    ],
    blueprint: {
      title: "Client Needs categories (2026 PN test plan)",
      note: "Percentage of items from each category. The PN plan uses Coordinated Care in place of the RN plan's Management of Care. Clinical judgment is also measured through 18 case-study items and about 10% stand-alone items.",
      rows: [
        { area: "Coordinated Care", weight: "18–24%" },
        { area: "Safety and Infection Prevention and Control", weight: "10–16%" },
        { area: "Health Promotion and Maintenance", weight: "6–12%" },
        { area: "Psychosocial Integrity", weight: "9–15%" },
        { area: "Basic Care and Comfort", weight: "7–13%" },
        { area: "Pharmacological Therapies", weight: "10–16%" },
        { area: "Reduction of Risk Potential", weight: "9–15%" },
        { area: "Physiological Adaptation", weight: "7–13%" },
      ],
    },
    scoring: [
      "You pass if your ability is at or above the passing standard.",
      "The exam stops when the computer is 95% certain your ability is clearly above or below the standard (after at least 85 items), at the 150-item maximum, or when time runs out. Running out of time before answering 85 items is a fail.",
      "Items with more than one correct answer can earn partial credit (plus/minus, zero/one or rationale scoring).",
      "Official results come from your NRB. If your NRB participates, unofficial Quick Results are available two business days after the exam.",
    ],
    retakes: ["NCSBN's policy allows a retake 45 days after your previous attempt, up to eight times a year with a participating NRB. Some NRBs require longer waits."],
    fees: [
      "NCLEX registration: $200 USD for US licensure; $360 CAD for Canadian licensure (NCSBN lists one NCLEX fee, not separate RN and PN fees).",
      "Testing outside the US adds an international scheduling fee ($150 USD).",
    ],
    changes: [
      "From February 1, 2027 the NCLEX registration fee rises to $350 in the United States and Australia, and $570 CAD in Canada.",
      "The 2026 PN test plan took effect on April 1, 2026.",
    ],
    delivery: ["Taken by computer at Pearson VUE test centres. Check NCLEX.com for current locations."],
    challenges: [
      "Knowing which actions fall within the practical nurse's role and when to report to the RN or provider.",
      "Coordinated Care carries the largest share and covers rights, delegation, documentation and teamwork.",
      "Clinical judgment case studies that unfold over six items.",
      "Medication safety and dosage calculations.",
    ],
    strategy: [
      "Study the Coordinated Care category first: it is the biggest single share of the exam.",
      "For every scenario, ask: is this data collection, reinforcement and reporting (practical nurse) or initial assessment and care planning (RN)?",
      "Practise the six clinical judgment steps with case studies.",
      "Drill dosage calculations until they are routine.",
      "Use timed sets so the five-hour limit feels familiar.",
    ],
    timeline: [
      { phase: "Weeks 1–2", focus: "Diagnostic, test plan review, Coordinated Care and safety" },
      { phase: "Weeks 3–5", focus: "Pharmacology, physiological categories, case studies" },
      { phase: "Weeks 6–7", focus: "Timed mixed sets and review of missed rationales" },
    ],
    faqs: [
      { q: "What's the difference between the NCLEX-PN and NCLEX-RN?", a: "Both use the same adaptive format (85–150 items, 5 hours). The PN test plan is based on practical nurse practice and uses Coordinated Care instead of Management of Care, with different category percentages." },
      { q: "How many questions are on the NCLEX-PN?", a: "Between 85 and 150. 15 of them are unscored pretest items you can't tell apart from scored ones." },
      { q: "How soon can I retake the NCLEX-PN?", a: "NCSBN allows a retake 45 days after your previous exam; your NRB may require longer." },
      { q: "Are these real NCLEX questions?", a: "No. Our questions are original practice items written to the published test plan." },
    ],
    sources: [
      { name: "2026 NCLEX-PN Test Plan (NCSBN)", url: "https://www.nclex.com/files/2026_pn_test-plan.pdf" },
      { name: "NCLEX test plans", url: "https://www.nclex.com/test-plans.page" },
      { name: "Fees and payment", url: "https://www.nclex.com/fees-payment.page" },
      { name: "Results and retakes", url: "https://www.nclex.com/results.page" },
    ],
    verifiedOn: "2026-12-24",
  },

  "ati-teas": {
    summary: "The ATI TEAS (Version 7) is the admissions test many nursing and allied health programmes use to assess applicant readiness: 170 questions in 209 minutes across Reading, Math, Science and English and Language Usage.",
    administeredBy: { name: "ATI (Assessment Technologies Institute)", url: "https://www.atitesting.com/teas" },
    whatItIs: [
      "The Test of Essential Academic Skills (TEAS) is a standardised exam that nursing and allied health programmes use to assess applicant readiness. The current exam is ATI TEAS Version 7.",
      "Your score is sent to the programmes you apply to. Each programme decides how it uses the score and what minimum it requires.",
    ],
    whoTakesIt: ["Applicants to nursing and allied health programmes that require the TEAS for admission."],
    eligibility: [
      "There is no general eligibility requirement set by ATI. Your school decides whether you need the TEAS, which testing option you must use and how many attempts it accepts.",
      "Check your programme's requirements before you book: some schools do not accept remotely proctored exams.",
    ],
    facts: [
      { label: "Questions", value: "170" },
      { label: "Testing time", value: "209 minutes across four timed sections, with one optional 10-minute break after the math section" },
      { label: "Question formats", value: "Multiple choice, select all that apply, fill in the blank, ordered response and hot spot" },
      { label: "Calculator", value: "Built into the exam; personal calculators are not allowed" },
      { label: "Passing score", value: "No universal passing score. Each programme sets its own minimum" },
    ],
    blueprint: {
      title: "Sections and sub-areas (ATI TEAS Version 7)",
      note: "Number of questions in each section and sub-area as published by ATI.",
      rows: [
        { area: "Reading: 55 minutes", weight: "45 questions" },
        { area: "Key ideas and details", weight: "15" },
        { area: "Craft and structure", weight: "9" },
        { area: "Integration of knowledge and ideas", weight: "15" },
        { area: "Math: 57 minutes", weight: "38 questions" },
        { area: "Numbers and algebra", weight: "18" },
        { area: "Measurement and data", weight: "16" },
        { area: "Science: 60 minutes", weight: "50 questions" },
        { area: "Human anatomy and physiology", weight: "18" },
        { area: "Biology", weight: "9" },
        { area: "Chemistry", weight: "8" },
        { area: "Scientific reasoning", weight: "9" },
        { area: "English and Language Usage: 37 minutes", weight: "37 questions" },
        { area: "Conventions of standard English", weight: "12" },
        { area: "Knowledge of language", weight: "11" },
        { area: "Using language and vocabulary to express ideas in writing", weight: "10" },
      ],
    },
    scoring: [
      "There is no universal passing score: each nursing or allied health programme sets its own minimum.",
      "ATI's published sub-area counts add up to fewer than each section's total number of questions. The ATI pages we checked don't say how the remaining questions are treated, so don't assume every question is scored.",
    ],
    retakes: ["ATI does not limit TEAS attempts or require a waiting period between them, but your school may limit how many attempts it accepts or how soon you can retest."],
    fees: [
      "TEAS at ATI and TEAS at PSI: $120 plus tax. Exams proctored by your school are priced by the school.",
      "Rescheduling through ATI costs $15 at least 48 hours before the exam. One transcript is included for ATI and PSI exams; extra transcripts are $29.99.",
    ],
    delivery: ["Options include TEAS Online proctored by ATI (at home), online or in person proctored by an institution, and TEAS at PSI (at a PSI centre or remotely proctored by PSI). Your school decides which option you take."],
    challenges: [
      "Science carries the most questions, with a heavy focus on human anatomy and physiology.",
      "Pacing: Reading and Math give a little over a minute per question.",
      "Non-multiple-choice formats such as ordered response and hot spot.",
      "Rusty maths skills: fractions, percentages, conversions and algebra.",
    ],
    strategy: [
      "Find your programme's target score first, then plan your study around the gap.",
      "Give anatomy and physiology the most time: it is the largest sub-area on the exam.",
      "Practise maths without a personal calculator, using an on-screen calculator only.",
      "For reading, practise identifying main ideas, author's purpose and word meaning from context.",
      "Take timed section practice to build pace for each section's limit.",
    ],
    timeline: [
      { phase: "Week 1", focus: "Diagnostic across all four sections; confirm your programme's requirements" },
      { phase: "Weeks 2–4", focus: "Science (A&P first) and maths foundations" },
      { phase: "Weeks 5–6", focus: "Reading and English practice, timed section sets, review" },
    ],
    faqs: [
      { q: "How many questions are on the TEAS?", a: "170 questions with 209 minutes of testing time across four sections." },
      { q: "What is a passing score on the TEAS?", a: "There isn't a universal one. Each programme sets its own minimum, so check with the schools you're applying to." },
      { q: "How much does the TEAS cost?", a: "$120 plus tax for TEAS at ATI or at PSI. If your school proctors the exam, it sets the price." },
      { q: "How many times can I take the TEAS?", a: "ATI doesn't limit attempts or require a waiting period, but your school may." },
      { q: "Can I use my own calculator?", a: "No. A calculator is built into the exam." },
    ],
    sources: [
      { name: "ATI TEAS", url: "https://www.atitesting.com/teas" },
      { name: "TEAS exam details", url: "https://www.atitesting.com/teas/exam-details" },
      { name: "Register for the TEAS", url: "https://www.atitesting.com/teas/register" },
    ],
    verifiedOn: "2026-12-24",
  },

  "comptia-a-plus": {
    summary: "CompTIA A+ is the entry-level IT support certification. You earn it by passing two exams from the same version: Core 1 (220-1201) and Core 2 (220-1202), each up to 90 questions in 90 minutes.",
    administeredBy: { name: "CompTIA", url: "https://www.comptia.org/certifications/a" },
    whatItIs: [
      "A+ covers the foundations of IT support. Core 1 focuses on hardware and networking; Core 2 on operating systems and security.",
      "The current version is V15, launched on March 25, 2025. You can take the two exams in any order, but both must be from the same version.",
    ],
    whoTakesIt: ["People starting a career in IT support. CompTIA recommends 12 months of hands-on experience in an IT support specialist role."],
    eligibility: ["CompTIA recommends 12 months of hands-on experience in an IT support specialist role. Check CompTIA's site for any requirements that apply to you."],
    facts: [
      { label: "Exams", value: "Core 1 (220-1201) and Core 2 (220-1202): both required" },
      { label: "Version", value: "V15, launched March 25, 2025 (retirement estimated 2028)" },
      { label: "Questions", value: "Maximum of 90 per exam: multiple choice (single and multiple response), drag-and-drop and performance-based" },
      { label: "Length", value: "90 minutes per exam" },
      { label: "Passing score", value: "Core 1: 675; Core 2: 700 (on a scale of 900)" },
      { label: "Languages", value: "English, German and Japanese" },
    ],
    blueprint: {
      title: "Exam domains (A+ V15)",
      note: "Percentage of each exam from each domain, as published by CompTIA.",
      rows: [
        { area: "Core 1 · Mobile devices", weight: "13%" },
        { area: "Core 1 · Networking", weight: "23%" },
        { area: "Core 1 · Hardware", weight: "25%" },
        { area: "Core 1 · Virtualization and cloud computing", weight: "11%" },
        { area: "Core 1 · Hardware and network troubleshooting", weight: "28%" },
        { area: "Core 2 · Operating systems", weight: "28%" },
        { area: "Core 2 · Security", weight: "28%" },
        { area: "Core 2 · Software troubleshooting", weight: "23%" },
        { area: "Core 2 · Operational procedures", weight: "21%" },
      ],
    },
    scoring: ["Each exam is scored separately: 675 is the passing score for Core 1 and 700 for Core 2, on a scale of 900. You need to pass both."],
    changes: ["V15 (220-1201 and 220-1202) is the current version. CompTIA estimates it will retire around 2028. You can't combine a Core 1 from one version with a Core 2 from another."],
    challenges: [
      "Two exams with different content: plan for both.",
      "Performance-based and drag-and-drop questions that test hands-on skills.",
      "Troubleshooting is the largest Core 1 domain (28%), and operating systems and security are the largest in Core 2 (28% each).",
      "Memorising ports, commands and connectors.",
    ],
    strategy: [
      "Decide which core to take first and study one exam's outline at a time.",
      "Learn the CompTIA troubleshooting methodology step by step. It underpins many scenario questions.",
      "Build a small lab (an old PC, a virtual machine) to practise hardware, Windows and Linux tasks.",
      "Make flashcards for ports, commands and cable or connector types.",
      "Leave time to return to performance-based questions.",
    ],
    timeline: [
      { phase: "Weeks 1–4", focus: "Core 1: hardware, networking, mobile, cloud and troubleshooting, with labs" },
      { phase: "Week 5", focus: "Core 1 timed practice and exam" },
      { phase: "Weeks 6–9", focus: "Core 2: operating systems, security, software troubleshooting, procedures" },
      { phase: "Week 10", focus: "Core 2 timed practice and exam" },
    ],
    faqs: [
      { q: "Do I need to pass both A+ exams?", a: "Yes. You need Core 1 and Core 2, from the same version, to earn the certification. You can take them in either order." },
      { q: "What score do I need to pass A+?", a: "675 for Core 1 and 700 for Core 2, on a scale of 900." },
      { q: "How long is each A+ exam?", a: "90 minutes, with a maximum of 90 questions." },
      { q: "What are the current A+ exam codes?", a: "220-1201 (Core 1) and 220-1202 (Core 2), part of V15 launched March 25, 2025." },
    ],
    sources: [
      { name: "CompTIA A+", url: "https://www.comptia.org/en-us/certifications/a/" },
      { name: "A+ Core 1 (220-1201)", url: "https://www.comptia.org/en-us/certifications/a/core-1-v15/" },
      { name: "A+ Core 2 (220-1202)", url: "https://www.comptia.org/en-us/certifications/a/core-2-v15/" },
    ],
    verifiedOn: "2026-12-24",
  },

  "azure-fundamentals": {
    summary: "Microsoft Azure Fundamentals (exam AZ-900) proves foundational knowledge of cloud concepts, core Azure services and Azure management and governance. The exam lasts 45 minutes and the passing score is 700.",
    administeredBy: { name: "Microsoft", url: "https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/" },
    whatItIs: [
      "AZ-900 is Microsoft's entry-level Azure exam. It tests understanding of cloud concepts and Azure services rather than hands-on administration.",
      "It covers three skill areas: cloud concepts, Azure architecture and services, and Azure management and governance.",
    ],
    whoTakesIt: [
      "People new to the cloud, students, and professionals who work with Azure and want to show foundational knowledge.",
      "Candidates preparing for role-based Azure certifications who want a foundation first.",
    ],
    eligibility: ["Check Microsoft Learn for any recommended experience and the current requirements before you schedule."],
    facts: [
      { label: "Exam code", value: "AZ-900" },
      { label: "Length", value: "45 minutes" },
      { label: "Passing score", value: "700" },
      { label: "Skill areas", value: "Cloud concepts; Azure architecture and services; Azure management and governance" },
      { label: "Delivery", value: "Proctored exam, scheduled through Pearson VUE (or Certiport for eligible students and educators)" },
      { label: "Languages", value: "English, Japanese, Chinese (Simplified), Korean, Spanish, German, French, Indonesian, Arabic, Chinese (Traditional), Italian, Portuguese (Brazil) and Russian" },
    ],
    blueprint: {
      title: "Skills measured (as of July 20, 2026)",
      note: "Percentage ranges published by Microsoft in the AZ-900 study guide.",
      rows: [
        { area: "Describe cloud concepts", weight: "25–30%" },
        { area: "Describe Azure architecture and services", weight: "35–40%" },
        { area: "Describe Azure management and governance", weight: "30–35%" },
      ],
    },
    scoring: ["Microsoft states a passing score of 700. See Microsoft Learn for how scores are reported."],
    retakes: ["If you don't pass, you can retake the exam 24 hours after your first attempt. Waiting periods for later retakes differ; see Microsoft's exam retake policy."],
    fees: ["The price depends on the country or region where you take the exam. Microsoft shows the price for your location when you schedule."],
    delivery: [
      "Scheduled through Pearson VUE. Students and educators may be able to schedule through Certiport.",
      "Microsoft notes that the certification may be eligible for college credit recommendations (ACE).",
    ],
    changes: ["Microsoft's study guide lists the skills measured as of July 20, 2026. Check it for the most recent update before you start studying."],
    challenges: [
      "Similar-sounding services (for example Azure Policy vs resource locks vs tags) that do different jobs.",
      "Wide coverage in a short exam: 45 minutes.",
      "The architecture and services area is the largest (35–40%).",
    ],
    strategy: [
      "Work through the official study guide and the free Microsoft Learn training path for AZ-900.",
      "Build a comparison sheet of governance tools: Azure Policy, resource locks, tags, role-based access control.",
      "Use a free or trial Azure account to see services such as virtual machines, storage accounts and resource groups.",
      "Take timed practice tests and review why each wrong option describes a different service.",
    ],
    timeline: [
      { phase: "Week 1", focus: "Cloud concepts: models, service types, benefits, shared responsibility" },
      { phase: "Week 2", focus: "Azure architecture, compute, networking, storage, identity" },
      { phase: "Week 3", focus: "Management and governance: cost, policy, locks, monitoring; then timed practice" },
    ],
    faqs: [
      { q: "How long is the AZ-900 exam?", a: "45 minutes." },
      { q: "What score do I need to pass AZ-900?", a: "700." },
      { q: "How much does AZ-900 cost?", a: "The price varies by country or region. Microsoft shows the price when you schedule." },
      { q: "Can I retake AZ-900?", a: "Yes. You can retake it 24 hours after a first failed attempt; later waiting periods are set out in Microsoft's retake policy." },
    ],
    sources: [
      { name: "Microsoft Certified: Azure Fundamentals", url: "https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/" },
      { name: "AZ-900 study guide", url: "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-900" },
      { name: "Microsoft exam retake policy", url: "https://learn.microsoft.com/en-us/credentials/support/retake-policy" },
    ],
    verifiedOn: "2026-12-24",
  },

  "aws-solutions-architect": {
    summary: "AWS Certified Solutions Architect – Associate (SAA-C03) tests your ability to design secure, resilient, high-performing and cost-optimized solutions on AWS. The exam has 65 questions in 130 minutes, and the passing score is 720 on a scale of 100–1,000.",
    administeredBy: { name: "Amazon Web Services (AWS)", url: "https://aws.amazon.com/certification/certified-solutions-architect-associate/" },
    whatItIs: [
      "An associate-level AWS certification focused on designing architectures that meet requirements using AWS services.",
      "Questions are mostly scenarios: you choose the design that best satisfies the stated security, resilience, performance or cost requirements.",
    ],
    whoTakesIt: ["Cloud architects, engineers and developers who design solutions on AWS. AWS recommends at least 1 year of hands-on experience designing cloud solutions that use AWS services."],
    eligibility: ["AWS recommends at least 1 year of hands-on experience designing cloud solutions with AWS services. Check AWS for current requirements."],
    facts: [
      { label: "Exam code", value: "SAA-C03" },
      { label: "Questions", value: "65 (50 scored and 15 unscored)" },
      { label: "Length", value: "130 minutes" },
      { label: "Question types", value: "Multiple choice (one correct of four) and multiple response (two or more correct of five or more)" },
      { label: "Passing score", value: "720 (scaled score of 100–1,000)" },
      { label: "Fee", value: "150 USD" },
      { label: "Validity", value: "3 years" },
    ],
    blueprint: {
      title: "Exam domains (SAA-C03)",
      note: "Weights published in the AWS exam guide (version 1.1).",
      rows: [
        { area: "Design Secure Architectures", weight: "30%" },
        { area: "Design Resilient Architectures", weight: "26%" },
        { area: "Design High-Performing Architectures", weight: "24%" },
        { area: "Design Cost-Optimized Architectures", weight: "20%" },
      ],
    },
    scoring: [
      "Results are reported as a scaled score from 100 to 1,000. The minimum passing score is 720.",
      "15 of the 65 questions are unscored and are used by AWS to evaluate future questions. They are not identified, so treat every question as scored.",
    ],
    fees: ["150 USD. See AWS for taxes, exchange rates and any discounts."],
    delivery: ["Taken at a Pearson VUE testing centre or as an online proctored exam."],
    changes: [
      "AWS published version 1.1 of the SAA-C03 exam guide on October 29, 2026. Use it to check the current task statements.",
      "AWS states the Italian-language exam will be retired after December 31, 2026.",
    ],
    challenges: [
      "Long scenarios with several plausible answers. The best answer is the one that meets every requirement, often with the least operational overhead.",
      "Multiple-response questions, which need every correct option.",
      "A broad range of services across compute, storage, databases, networking and security.",
    ],
    strategy: [
      "Read the exam guide's task statements and map each to the services involved.",
      "Underline the key requirement words in each scenario: 'most cost-effective', 'least operational overhead', 'highly available'.",
      "Practise in an AWS account (watch the free tier limits): VPCs, security groups, IAM roles, S3 and RDS.",
      "Learn the trade-offs: Multi-AZ vs read replicas, SQS vs direct calls, S3 storage classes, EC2 purchasing options.",
      "Take full timed practice tests; at about 2 minutes per question, pace matters.",
    ],
    timeline: [
      { phase: "Weeks 1–2", focus: "Secure architectures: IAM, encryption, network security" },
      { phase: "Weeks 3–4", focus: "Resilient architectures: Multi-AZ, decoupling, backup and recovery" },
      { phase: "Week 5", focus: "High-performing architectures: caching, databases, storage, content delivery" },
      { phase: "Week 6", focus: "Cost optimization, then full timed practice exams" },
    ],
    faqs: [
      { q: "How many questions are on the AWS Solutions Architect – Associate exam?", a: "65 questions, of which 50 are scored and 15 are unscored." },
      { q: "What is the passing score for SAA-C03?", a: "720 on a scale of 100–1,000." },
      { q: "How much does the exam cost?", a: "150 USD." },
      { q: "How long is the certification valid?", a: "3 years." },
    ],
    sources: [
      { name: "AWS Certified Solutions Architect – Associate", url: "https://aws.amazon.com/certification/certified-solutions-architect-associate/" },
      { name: "SAA-C03 exam guide", url: "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03/solutions-architect-associate-03.html" },
    ],
    verifiedOn: "2026-12-24",
  },

  gre: {
    summary: "The GRE General Test is a graduate and business school admissions test from ETS. It takes about 1 hour and 58 minutes, with five sections: Analytical Writing, two Verbal Reasoning sections and two Quantitative Reasoning sections.",
    administeredBy: { name: "ETS", url: "https://www.ets.org/gre/test-takers/general-test/about.html" },
    whatItIs: [
      "The GRE General Test measures verbal reasoning, quantitative reasoning and analytical writing skills.",
      "Since September 22, 2023, it has been shorter (about 1 hour and 58 minutes), with one essay task.",
    ],
    whoTakesIt: ["Applicants to graduate programmes, including many master's, doctoral and business programmes. Check each programme's admissions requirements."],
    eligibility: ["Check ETS for registration and identification requirements for the country where you test."],
    facts: [
      { label: "Length", value: "About 1 hour and 58 minutes" },
      { label: "Sections", value: "Analytical Writing (1), Verbal Reasoning (2), Quantitative Reasoning (2)" },
      { label: "Analytical Writing", value: "One 'Analyze an Issue' task, 30 minutes, always first" },
      { label: "Verbal Reasoning", value: "Section 1: 12 questions, 18 minutes. Section 2: 15 questions, 23 minutes" },
      { label: "Quantitative Reasoning", value: "Section 1: 12 questions, 21 minutes. Section 2: 15 questions, 26 minutes" },
      { label: "Fee", value: "$249 in most areas ($237.86 in China), effective August 1, 2026" },
      { label: "Score validity", value: "5 years" },
    ],
    blueprint: {
      title: "Test structure",
      note: "Sections and timing published by ETS. Verbal and Quantitative are adaptive by section. There may also be an unscored or research section.",
      rows: [
        { area: "Analytical Writing · Analyze an Issue (30 minutes)" },
        { area: "Verbal Reasoning · Reading Comprehension, Text Completion, Sentence Equivalence" },
        { area: "Quantitative Reasoning · Quantitative Comparison, Multiple Choice, Numeric Entry" },
        { area: "Quantitative content · Arithmetic, algebra, geometry, data analysis" },
      ],
    },
    scoring: [
      "Analytical Writing is scored on a 6-point holistic scale.",
      "Verbal and Quantitative Reasoning are adaptive by section: your performance on the first section determines the difficulty of the second.",
      "ScoreSelect lets you choose which test scores to send to schools. Scores are reported in about 8–10 days.",
    ],
    retakes: ["You can take the GRE General Test once every 21 days, up to five times within any continuous rolling 12-month period."],
    fees: [
      "Test fee: $249 in most areas; $237.86 in China (effective August 1, 2026).",
      "Rescheduling fee: $55. Additional score reports: $40 each. Four free score recipients are included.",
    ],
    delivery: ["Available at a test centre or at home, around the clock, every day. An on-screen calculator is provided for the Quantitative sections."],
    changes: ["Since September 22, 2023, the test has been about 1 hour and 58 minutes long, with one Analytical Writing task ('Analyze an Issue')."],
    challenges: [
      "Advanced vocabulary used in context in Text Completion and Sentence Equivalence.",
      "Sentence Equivalence needs two answers that give sentences alike in meaning.",
      "Quantitative Comparison traps, such as assuming a variable is a positive whole number.",
      "No spellchecker in Analytical Writing.",
      "Time pressure: about 1.5 minutes per Verbal question and under 2 minutes per Quant question.",
    ],
    strategy: [
      "Use ETS's free official practice materials to get used to the interface and question types.",
      "Build vocabulary from reading, learning words in context and in synonym groups.",
      "For Quantitative Comparison, test several kinds of numbers: negatives, fractions, zero and one.",
      "Practise timed Issue essays with a clear position and specific examples, and proofread without a spellchecker.",
      "Take full-length timed practice to build stamina and pacing.",
    ],
    timeline: [
      { phase: "Weeks 1–2", focus: "Diagnostic test; quant fundamentals; vocabulary routine" },
      { phase: "Weeks 3–5", focus: "Verbal question types; quant problem solving and comparison" },
      { phase: "Weeks 6–7", focus: "Timed Issue essays; mixed timed sections" },
      { phase: "Week 8", focus: "Full-length practice tests and review" },
    ],
    faqs: [
      { q: "How long is the GRE General Test?", a: "About 1 hour and 58 minutes, with five sections." },
      { q: "How much does the GRE cost?", a: "$249 in most areas and $237.86 in China, effective August 1, 2026." },
      { q: "How often can I retake the GRE?", a: "Once every 21 days, up to five times in any rolling 12-month period." },
      { q: "How long are GRE scores valid?", a: "5 years." },
      { q: "Can I choose which scores schools see?", a: "Yes. ScoreSelect lets you choose which scores to send." },
    ],
    sources: [
      { name: "About the GRE General Test", url: "https://www.ets.org/gre/test-takers/general-test/about.html" },
      { name: "GRE test structure", url: "https://www.ets.org/gre/test-takers/general-test/prepare/test-structure.html" },
      { name: "GRE registration", url: "https://www.ets.org/gre/test-takers/general-test/register.html" },
      { name: "GRE fees", url: "https://www.ets.org/gre/test-takers/general-test/register/fees.html" },
      { name: "Sending GRE scores", url: "https://www.ets.org/gre/test-takers/general-test/scores/send-scores.html" },
    ],
    verifiedOn: "2026-12-24",
  },

};

export const getGuide = (exam: { slug: string }): ExamGuide | undefined => guides[exam.slug];

/** Indexed only after a named subject expert has reviewed the guide. */
export function isIndexable(exam: { slug: string }): boolean {
  const g = guides[exam.slug];
  return Boolean(g?.reviewedBy && g.lastReviewed);
}
