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

  "cisco-ccna": {
    summary: "Cisco CCNA is an associate-level networking certification earned by passing one exam, 200-301 CCNA. The exam lasts 120 minutes and costs US$300. Version 1.1 can be taken until February 2, 2027; version 2.0 starts on February 3, 2027.",
    administeredBy: { name: "Cisco", url: "https://www.cisco.com/site/us/en/learn/training-certifications/certifications/enterprise/ccna/index.html" },
    whatItIs: [
      "CCNA covers the foundations of networking: how networks are built, switched, routed, secured and automated.",
      "The exam is called Implementing and Administering Cisco Solutions (200-301 CCNA). Grading is pass/fail.",
    ],
    whoTakesIt: ["People starting or growing a career in networking and IT infrastructure. Cisco says the certification assumes little to no networking knowledge, and lists subnetting and the command line as the hardest topics for candidates without IT experience."],
    eligibility: ["Cisco lists no prerequisites for the CCNA exam."],
    facts: [
      { label: "Exam", value: "200-301 CCNA (Implementing and Administering Cisco Solutions)" },
      { label: "Current version", value: "v1.1: last date to test February 2, 2027" },
      { label: "Next version", value: "v2.0: first date to test February 3, 2027" },
      { label: "Length", value: "120 minutes" },
      { label: "Fee", value: "US$300 (or Cisco Learning Credits)" },
      { label: "Results", value: "Pass/fail, available online within 48 hours" },
      { label: "Validity", value: "3 years" },
    ],
    blueprint: {
      title: "Exam topics (200-301 CCNA v1.1)",
      note: "Domain weights published in Cisco's CCNA v1.1 exam topics. v2.0 (from February 3, 2027) reorganises the topics; see below.",
      rows: [
        { area: "Network Fundamentals", weight: "20%" },
        { area: "Network Access", weight: "20%" },
        { area: "IP Connectivity", weight: "25%" },
        { area: "IP Services", weight: "10%" },
        { area: "Security Fundamentals", weight: "15%" },
        { area: "Automation and Programmability", weight: "10%" },
      ],
    },
    scoring: ["Cisco grades the exam pass/fail, and results are available online within 48 hours. Cisco doesn't publish a passing score on the pages we checked."],
    retakes: [
      "If you fail, you must wait five calendar days, starting the day after the failed attempt, before retesting.",
      "After passing, you must wait at least 180 days before taking the same exam (same exam number) again.",
      "Retakes cost the same as a first attempt unless you bought Cisco's Exam Safeguard option.",
    ],
    fees: ["US$300 per attempt, or Cisco Learning Credits. Cisco also sells associate-level exam vouchers (US$300, valid 365 days) and an Exam Safeguard Plus option (US$450) that gives a second attempt within 90 days."],
    delivery: ["Administered by Pearson VUE in a secure, proctored environment. Book through Cisco's certification tracker, by phone with Pearson VUE, or at a Pearson VUE test centre where available."],
    changes: [
      "CCNA v2.0 will be released on February 3, 2027. You can still take v1.1 until February 2, 2027.",
      "Cisco describes v2.0 topics as IP routing; switching and network access; network services and security; network infrastructure and connectivity; AI; and network operations and management. It uses performance-based, multiple-choice and drag-and-drop questions.",
      "If your exam date is close to February 2027, check which version you're booking and study that version's exam topics.",
    ],
    challenges: [
      "Subnetting speed and accuracy, which underpins many questions.",
      "Command-line configuration and verification.",
      "IP Connectivity (routing, OSPF) is the largest domain at 25%.",
      "Breadth: from cabling and wireless to automation and REST APIs.",
    ],
    strategy: [
      "Practise subnetting daily until you can find network, broadcast and host ranges in under a minute.",
      "Use a lab (simulator or real equipment) to configure VLANs, trunks, OSPF, ACLs, NAT and SSH.",
      "Study by Cisco's exam topics, giving the most time to the heaviest domains.",
      "Learn the 'why' behind default behaviours: administrative distance, longest prefix match, STP roles.",
      "Take timed practice and review every wrong answer against the exam topics.",
    ],
    timeline: [
      { phase: "Weeks 1–3", focus: "Network fundamentals and subnetting (IPv4 and IPv6)" },
      { phase: "Weeks 4–5", focus: "Network access: VLANs, trunking, STP, EtherChannel, wireless" },
      { phase: "Weeks 6–8", focus: "IP connectivity: routing table, static routes, OSPF, FHRP" },
      { phase: "Weeks 9–10", focus: "IP services, security fundamentals, automation" },
      { phase: "Weeks 11–12", focus: "Labs, timed practice exams and review" },
    ],
    faqs: [
      { q: "How long is the CCNA exam?", a: "120 minutes." },
      { q: "How much does the CCNA exam cost?", a: "US$300, or Cisco Learning Credits." },
      { q: "Which CCNA version should I take?", a: "v1.1 is available until February 2, 2027. v2.0 starts on February 3, 2027. Study the exam topics for the version you book." },
      { q: "Are there prerequisites for CCNA?", a: "Cisco lists none." },
      { q: "How long is CCNA valid, and how do I renew it?", a: "Three years. You can recertify by passing the current CCNA exam or a higher-level Cisco exam, or by earning 30 continuing education credits." },
      { q: "How soon can I retake CCNA?", a: "After five calendar days, starting the day after the failed attempt." },
    ],
    sources: [
      { name: "Cisco CCNA certification", url: "https://www.cisco.com/site/us/en/learn/training-certifications/certifications/enterprise/ccna/index.html" },
      { name: "CCNA exam (200-301)", url: "https://www.cisco.com/site/us/en/learn/training-certifications/exams/ccna.html" },
      { name: "CCNA v1.1 exam topics (PDF)", url: "https://learningcontent.cisco.com/documents/marketing/exam-topics/200-301-CCNA-v1.1.pdf" },
      { name: "Cisco recertification and retake policy", url: "https://www.cisco.com/site/us/en/learn/training-certifications/certifications/recertification/index.html" },
    ],
    verifiedOn: "2026-12-24",
  },

  "toefl-ibt": {
    summary: "The TOEFL iBT test from ETS measures English-language proficiency. Allow about two hours. It has four sections (Reading, Listening, Writing and Speaking), and since January 21, 2026 scores are reported on a 1–6 scale in half-point steps.",
    administeredBy: { name: "ETS", url: "https://www.ets.org/toefl/test-takers/ibt/about.html" },
    whatItIs: [
      "An English-language proficiency test accepted by more than 13,500 institutions in over 160 countries, according to ETS.",
      "The test adapts as you go, so test time and the number of items may vary. There are no scheduled breaks.",
    ],
    whoTakesIt: ["Students applying to English-taught programmes, and people who need proof of English for work, licensing or immigration. Each institution sets its own required score."],
    eligibility: ["Register through an ETS account. Check ETS's identification requirements for your testing location."],
    facts: [
      { label: "Length", value: "About two hours (the test adapts, so time and items may vary)" },
      { label: "Sections", value: "Reading, Listening, Writing, Speaking" },
      { label: "Score scale", value: "1–6 in half-point steps (from January 21, 2026), for each section and overall" },
      { label: "Scores ready", value: "About 3 days after the test, in your ETS account" },
      { label: "Score validity", value: "2 years" },
      { label: "Free score reports", value: "Up to four" },
      { label: "Delivery", value: "Test centre or TOEFL iBT Home Edition" },
    ],
    blueprint: {
      title: "Sections and task types",
      note: "Task types, approximate number of items and approximate base time as listed by ETS. Because the test adapts, items and time may vary.",
      rows: [
        { area: "Reading · Complete the Words, Read in Daily Life, Read an Academic Passage (about 50 items, about 30 minutes)" },
        { area: "Listening · Listen and Choose a Response, Conversation, Announcement, Academic Talk (about 47 items, about 29 minutes)" },
        { area: "Writing · Build a Sentence, Write an Email, Write for an Academic Discussion (about 12 items, about 23 minutes)" },
        { area: "Speaking · Listen and Repeat, Take an Interview (about 11 items, about 8 minutes)" },
      ],
    },
    scoring: [
      "Since January 21, 2026, each section and the overall score are reported on a 1–6 scale in half-point increments, aligned to the CEFR.",
      "The overall score is the average of the four section scores, rounded to the nearest half point.",
      "For a two-year transition period after January 2026, score reports also show a comparable 0–120 score.",
      "ETS sets no pass or fail score. Each institution sets its own requirements.",
      "Score reports include MyBest scores (superscores); each institution decides whether to accept them.",
    ],
    retakes: ["There's no limit to how many times you can take the test, but you can't take it more than once in any 3-day period. This applies even if you cancelled your scores."],
    fees: [
      "The test fee varies by location. ETS shows it when you select your testing location.",
      "Other fees listed by ETS (US$): rescheduling 69; late (express) registration 49; Express Scoring 129.",
    ],
    delivery: [
      "Take the test at an authorised test centre, or at home (Home Edition) with a live human proctor.",
      "At home, notes go on a small whiteboard or a sheet in a transparent sleeve with an erasable marker. Test centres provide scratch paper.",
    ],
    changes: [
      "Since January 21, 2026, TOEFL iBT scores are reported on a 1–6 band scale. For two years after January 2026, reports also include a comparable 0–120 score.",
      "Score requirements written on the older 0–120 scale can be compared using ETS's conversion table.",
    ],
    challenges: [
      "Adjusting to the 2026 task types, such as Complete the Words, Build a Sentence and Listen and Repeat.",
      "Adaptive sections: the number of items and the time can vary.",
      "No scheduled breaks.",
      "Short, fast Speaking tasks.",
    ],
    strategy: [
      "Find each institution's required score (on the 1–6 scale, or converted from 0–120).",
      "Practise every task type with ETS's official materials so the format holds no surprises.",
      "Read and listen to academic English daily: lectures, articles, campus announcements.",
      "Practise writing emails and discussion posts with a clear purpose, polite tone and specific examples.",
      "Record yourself repeating sentences and answering interview questions, then compare with the original.",
    ],
    timeline: [
      { phase: "Week 1", focus: "Official practice test; set your target score" },
      { phase: "Weeks 2–3", focus: "Reading and Listening task types; vocabulary routine" },
      { phase: "Weeks 4–5", focus: "Writing and Speaking task types with feedback" },
      { phase: "Week 6", focus: "Full timed practice and review" },
    ],
    faqs: [
      { q: "How long is the TOEFL iBT?", a: "Allow about two hours. Because the test adapts, time and items may vary." },
      { q: "What is the TOEFL score scale now?", a: "Since January 21, 2026, scores are reported on a 1–6 scale in half-point steps. For two years, reports also show a comparable 0–120 score." },
      { q: "When do I get my TOEFL scores?", a: "About 3 days after the test, in your ETS account." },
      { q: "How often can I take the TOEFL iBT?", a: "As often as you like, but not more than once in any 3-day period." },
      { q: "How long are TOEFL scores valid?", a: "2 years from the test date." },
      { q: "What score do I need?", a: "There is no pass mark. Each institution sets its own requirement." },
    ],
    sources: [
      { name: "About the TOEFL iBT test", url: "https://www.ets.org/toefl/test-takers/ibt/about.html" },
      { name: "TOEFL iBT test content", url: "https://www.ets.org/toefl/test-takers/ibt/about/content.html" },
      { name: "Understanding TOEFL iBT scores", url: "https://www.ets.org/toefl/test-takers/ibt/scores/understand-scores.html" },
      { name: "TOEFL iBT fees", url: "https://www.ets.org/toefl/test-takers/ibt/register/fees.html" },
      { name: "TOEFL iBT Information Bulletin 2026–27 (PDF)", url: "https://www.ets.org/content/dam/ets-org/pdfs/toefl/toefl-ibt-bulletin.pdf" },
    ],
    verifiedOn: "2026-12-24",
  },

  "ielts-academic": {
    summary: "IELTS Academic is an English-language test for academic purposes. It takes 2 hours and 45 minutes across Listening, Reading, Writing and Speaking, with results reported in bands from 0 to 9.",
    administeredBy: { name: "IELTS", url: "https://ielts.org/take-a-test/test-types/ielts-academic-test" },
    whatItIs: [
      "IELTS Academic has four sections: Listening, Reading, Writing and Speaking. The format is the same wherever you take it.",
      "Listening, Reading and Writing are taken on computer at most centres; Speaking is a face-to-face interview with an examiner.",
    ],
    whoTakesIt: ["People applying to institutions or organisations that ask for IELTS Academic. Check each organisation's required band."],
    eligibility: ["Book through an IELTS test centre. Check the centre for identification requirements and available test types."],
    facts: [
      { label: "Length", value: "2 hours and 45 minutes" },
      { label: "Listening", value: "About 30 minutes; 4 parts, 40 questions; recordings played once" },
      { label: "Reading", value: "60 minutes; 3 sections, 40 questions" },
      { label: "Writing", value: "60 minutes; Task 1 (at least 150 words) and Task 2 (at least 250 words)" },
      { label: "Speaking", value: "11–14 minutes; face-to-face interview in 3 parts" },
      { label: "Score scale", value: "Bands 0–9, in whole and half bands" },
      { label: "Results", value: "IELTS on computer: usually within 1–2 days" },
    ],
    blueprint: {
      title: "Test sections",
      note: "Format published on ielts.org.",
      rows: [
        { area: "Listening · Multiple choice, matching, labelling, completion and short-answer questions (40 questions)" },
        { area: "Reading · True/False/Not Given, Yes/No/Not Given, matching headings and information, completion, short-answer (40 questions)" },
        { area: "Writing Task 1 · Describe a graph, table, chart or diagram (about 20 minutes)" },
        { area: "Writing Task 2 · Essay: argument, problem or point of view (about 40 minutes; counts twice as much as Task 1)" },
        { area: "Speaking · Part 1 interview, Part 2 long turn, Part 3 discussion" },
      ],
    },
    scoring: [
      "Each section gets a band from 0 to 9, in whole or half bands. Listening and Reading are each marked out of 40 and converted to a band.",
      "The overall band is the average of the four section bands, rounded to the nearest half band. An average ending in .25 rounds up to the next half band, and one ending in .75 rounds up to the next whole band.",
      "IELTS recommends that results are considered valid for two years; organisations may accept them for longer.",
    ],
    retakes: ["One Skill Retake lets you retake a single section (Listening, Reading, Writing or Speaking) within 60 days of a full IELTS on computer test, once per original test, at centres that offer it. Results come within 3–5 days."],
    fees: ["Fees aren't published centrally on ielts.org. Check with your local test centre."],
    delivery: [
      "IELTS on computer at a test centre (Speaking face to face with an examiner).",
      "IELTS Online is available for IELTS Academic in some countries, with the same format and timing. Institutions decide whether to accept it.",
      "In selected countries, 'Writing on Paper' is offered: Listening and Reading on computer, Writing on paper.",
    ],
    changes: ["IELTS announced on March 5, 2026 that from mid-2026 it would stop offering paper-based IELTS, with all tests delivered on computer; exact timelines vary by market. Paper results stay valid for the recommended two-year period."],
    challenges: [
      "Telling 'False' from 'Not Given' in Reading.",
      "Listening recordings play only once.",
      "Writing Task 2 carries double weight, so time management matters.",
      "Keeping to word limits in completion questions.",
    ],
    strategy: [
      "Check the band each institution requires: overall and for each section.",
      "Practise True/False/Not Given by finding the exact sentence in the passage before deciding.",
      "For Task 1, always write a clear overview of the main trends; don't give opinions.",
      "For Task 2, state your position in the introduction and support each paragraph with a specific example.",
      "Practise speaking for two minutes on a topic after one minute of preparation.",
    ],
    timeline: [
      { phase: "Week 1", focus: "Full practice test; set target bands" },
      { phase: "Weeks 2–3", focus: "Reading and Listening question types" },
      { phase: "Weeks 4–5", focus: "Writing Tasks 1 and 2 with feedback; Speaking practice" },
      { phase: "Week 6", focus: "Timed full tests and review" },
    ],
    faqs: [
      { q: "How long is IELTS Academic?", a: "2 hours and 45 minutes." },
      { q: "How is the overall IELTS band calculated?", a: "It's the average of the four section bands, rounded to the nearest half band (.25 rounds up to the next half band, .75 to the next whole band)." },
      { q: "How quickly do I get IELTS results?", a: "For IELTS on computer, usually within 1–2 days. For IELTS Online, usually within 6–8 days." },
      { q: "How long are IELTS results valid?", a: "IELTS recommends two years. Some organisations accept results for longer." },
      { q: "Can I retake just one section?", a: "Yes, with One Skill Retake: within 60 days of a full IELTS on computer test, once per test, where available." },
      { q: "Is paper-based IELTS still available?", a: "IELTS announced it would stop paper-based testing from mid-2026, with timelines varying by market. Check with your test centre." },
    ],
    sources: [
      { name: "IELTS Academic test", url: "https://ielts.org/take-a-test/test-types/ielts-academic-test" },
      { name: "IELTS scoring in detail", url: "https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail" },
      { name: "One Skill Retake", url: "https://ielts.org/take-a-test/booking-your-test/one-skill-retake" },
      { name: "Ways to take IELTS", url: "https://ielts.org/take-a-test/why-choose-ielts/ways-to-take-ielts" },
      { name: "Updates to IELTS test delivery (March 5, 2026)", url: "https://ielts.org/news-and-insights/updates-to-ielts-test-delivery" },
    ],
    verifiedOn: "2026-12-24",
  },

  sat: {
    summary: "The SAT is College Board's college admissions test, now taken digitally in the Bluebook app. It has two sections (Reading and Writing, then Math) with 98 questions in 2 hours and 14 minutes, and is scored from 400 to 1600.",
    administeredBy: { name: "College Board", url: "https://satsuite.collegeboard.org/sat" },
    whatItIs: [
      "A digital, adaptive test: each section has two modules, and the second module is harder or easier depending on how you did on the first.",
      "Reading and Writing uses short passages (25 to 150 words), each with a single question. Math includes multiple-choice and typed-answer questions.",
    ],
    whoTakesIt: ["High-school students applying to colleges and universities that accept or require SAT scores. Many students take it on a weekend; others take it in school (SAT School Day)."],
    eligibility: ["Register through College Board for weekend testing, or take it in school where your school offers SAT School Day. International registration is available."],
    facts: [
      { label: "Length", value: "2 hours and 14 minutes of testing, plus a 10-minute break" },
      { label: "Reading and Writing", value: "54 questions, 64 minutes (two 32-minute modules)" },
      { label: "Math", value: "44 questions, 70 minutes (two 35-minute modules)" },
      { label: "Score scale", value: "400–1600 total; 200–800 for each section" },
      { label: "Fee", value: "$68 (plus a $43 international fee outside the US)" },
      { label: "Scores", value: "Most weekend scores are released 2–4 weeks after test day" },
      { label: "Delivery", value: "Digital, in the Bluebook app" },
    ],
    blueprint: {
      title: "Content domains",
      note: "Reading and Writing domains appear in both modules; College Board doesn't publish a fixed count for each. Math question counts per area are published by College Board.",
      rows: [
        { area: "Reading and Writing · Information and Ideas" },
        { area: "Reading and Writing · Craft and Structure" },
        { area: "Reading and Writing · Expression of Ideas" },
        { area: "Reading and Writing · Standard English Conventions" },
        { area: "Math · Algebra", weight: "13–15 questions" },
        { area: "Math · Advanced Math", weight: "13–15 questions" },
        { area: "Math · Problem-Solving and Data Analysis", weight: "5–7 questions" },
        { area: "Math · Geometry and Trigonometry", weight: "5–7 questions" },
      ],
    },
    scoring: [
      "Total score 400–1600, made up of a Reading and Writing score and a Math score, each 200–800. Score reports also show score ranges and percentiles.",
      "Because the test adapts by module, performance on the first module of each section decides whether the second is harder or easier.",
      "Starting in spring 2027, score reports add a Science Practices and Foundations score (65–95). It isn't part of the total score and isn't sent to colleges, and there are no new questions or science section.",
    ],
    fees: [
      "Registration: $68 (fees through June 2027). Outside the US, add a $43 international fee; some international centres also charge a $24 test centre fee.",
      "Your first four score reports are free if ordered by 9 days after the test; additional reports cost $15 each. Late registration is $38.",
      "Fee waivers are available to low-income 11th- and 12th-grade students in the US and US territories: two free SATs, unlimited score reports and waived application fees at participating colleges.",
    ],
    delivery: ["Taken digitally in the Bluebook app, on weekends at test centres or during the school day where offered. Full-length adaptive practice tests are available in Bluebook."],
    changes: ["From spring 2027, SAT score reports will include a Science Practices and Foundations score (65–95). It isn't part of the 400–1600 total and isn't sent to colleges."],
    challenges: [
      "Adaptive modules: a strong first module unlocks harder questions in the second.",
      "Short passages with one question each, which needs precise reading.",
      "Algebra and Advanced Math make up most of the Math section.",
      "Pacing: about 71 seconds per Reading and Writing question and about 95 seconds per Math question.",
    ],
    strategy: [
      "Take an official full-length practice test in Bluebook to get a baseline and learn the interface.",
      "Prioritise Algebra and Advanced Math, which make up most of the Math section.",
      "Learn grammar rules for Standard English Conventions: punctuation, agreement, verb forms.",
      "For Reading and Writing, predict the answer from the passage before looking at the choices.",
      "Make sure you're strong in the first module of each section, because it shapes the second.",
    ],
    timeline: [
      { phase: "Week 1", focus: "Bluebook practice test; set a target score" },
      { phase: "Weeks 2–4", focus: "Math: algebra and advanced math; grammar conventions" },
      { phase: "Weeks 5–6", focus: "Reading and Writing domains; data analysis and geometry" },
      { phase: "Weeks 7–8", focus: "Full adaptive practice tests and review" },
    ],
    faqs: [
      { q: "How long is the SAT?", a: "2 hours and 14 minutes of testing, plus a 10-minute break between the sections." },
      { q: "How many questions are on the SAT?", a: "98: 54 in Reading and Writing and 44 in Math." },
      { q: "How much does the SAT cost?", a: "$68. Outside the US, there's an additional $43 international fee." },
      { q: "When do I get my SAT scores?", a: "Most weekend test scores are released 2–4 weeks after test day." },
      { q: "Is the SAT adaptive?", a: "Yes. Each section has two modules, and the second module's difficulty depends on your performance in the first." },
    ],
    sources: [
      { name: "SAT test structure", url: "https://satsuite.collegeboard.org/sat/whats-on-the-test/structure" },
      { name: "SAT Reading and Writing", url: "https://satsuite.collegeboard.org/sat/whats-on-the-test/reading-writing" },
      { name: "SAT Math overview", url: "https://satsuite.collegeboard.org/sat/whats-on-the-test/math/overview" },
      { name: "Understanding SAT scores", url: "https://satsuite.collegeboard.org/sat/scores/understanding-scores" },
      { name: "SAT test fees", url: "https://satsuite.collegeboard.org/sat/registration/fees-refunds/test-fees" },
      { name: "SAT international fees", url: "https://satsuite.collegeboard.org/sat/registration/international-testing/fees" },
      { name: "SAT fee waivers", url: "https://satsuite.collegeboard.org/sat/registration/fee-waivers" },
      { name: "SAT score release dates", url: "https://satsuite.collegeboard.org/scores/score-release-dates" },
    ],
    verifiedOn: "2026-12-24",
  },

  act: {
    summary: "The ACT is a college admissions test with three required sections (English, Math and Reading) that make up the 1–36 Composite score. Science and Writing are optional add-ons that don't affect the Composite.",
    administeredBy: { name: "ACT", url: "https://www.act.org/content/act/en/products-and-services/the-act.html" },
    whatItIs: [
      "The ACT measures skills in English, math and reading. Science and Writing are optional.",
      "Since September 2025, the Composite has been the average of English, Math and Reading only, for all ACT tests.",
    ],
    whoTakesIt: ["High-school students applying to colleges that accept or require ACT scores."],
    eligibility: ["Register through MyACT. Outside the US, the ACT is available online only."],
    facts: [
      { label: "English", value: "50 questions, 35 minutes (required)" },
      { label: "Math", value: "45 questions, 50 minutes (required)" },
      { label: "Reading", value: "36 questions, 40 minutes (required)" },
      { label: "Science", value: "40 questions, 40 minutes (optional)" },
      { label: "Writing", value: "1 essay prompt, 40 minutes (optional)" },
      { label: "Score scale", value: "1–36 Composite and section scores; Writing 2–12" },
      { label: "Fee", value: "$70 (English, Math, Reading); $75 with Science; $95 with Writing; $100 with both" },
    ],
    blueprint: {
      title: "Sections",
      note: "Number of questions and time per section, as published by ACT. Some questions in each section are unscored field-test items.",
      rows: [
        { area: "English · 50 questions, 35 minutes", weight: "Composite" },
        { area: "Math · 45 questions, 50 minutes", weight: "Composite" },
        { area: "Reading · 36 questions, 40 minutes", weight: "Composite" },
        { area: "Science · 40 questions, 40 minutes", weight: "Optional" },
        { area: "Writing · 1 prompt, 40 minutes", weight: "Optional" },
      ],
    },
    scoring: [
      "The Composite (1–36) is the average of your English, Math and Reading scores, rounded to the nearest whole number. Science, if taken, is reported separately.",
      "There's no penalty for wrong answers.",
      "Some questions are unscored field-test items. ACT lists scored questions as English 40 of 50, Math 41 of 45, Reading 27 of 36 and Science 34 of 40.",
      "Your Superscore is the average of your highest section scores across all ACT test dates.",
    ],
    retakes: ["ACT says you can take the test as many times as you want. Superscoring lets you combine your best section scores from different dates."],
    fees: [
      "English, Math and Reading: $70. Add Science: $75. Add Writing: $95. All sections: $100 (2026–27 fees).",
      "Late registration $42; change fee $49; additional score reports $20 each. Fees are nonrefundable unless otherwise noted.",
    ],
    delivery: [
      "Paper or online (on computer) at a test centre. Online testing isn't available as a remote exam.",
      "Outside the US, the ACT is available online only.",
      "Calculators are allowed only on the Math section, and every problem can be solved without one. Online testing includes a built-in Desmos graphing calculator. No calculator is allowed in Science.",
    ],
    changes: ["Science and Writing are optional, and the Composite uses English, Math and Reading only. The new calculation began for national online testing in April 2025 and applied to all ACT tests from September 2025."],
    challenges: [
      "Speed: English allows about 42 seconds per question.",
      "A broad math range, from pre-algebra to trigonometry.",
      "Reading passages with detailed questions under time pressure.",
      "If you take Science, interpreting data quickly without a calculator.",
    ],
    strategy: [
      "Decide early whether your colleges want Science or Writing, so you know which sections to take.",
      "Take a timed practice test to set a baseline and find your slowest section.",
      "Learn the high-frequency English rules: punctuation, agreement, conciseness.",
      "Review math formulas you're expected to know, and practise with the calculator you'll use.",
      "Use superscoring: plan a retake to target your weakest section.",
    ],
    timeline: [
      { phase: "Week 1", focus: "Timed practice test; decide on Science and Writing" },
      { phase: "Weeks 2–4", focus: "English rules and Math content review" },
      { phase: "Weeks 5–6", focus: "Reading pacing; Science data practice if taking it" },
      { phase: "Weeks 7–8", focus: "Full timed tests and review" },
    ],
    faqs: [
      { q: "Is Science required on the ACT?", a: "No. Science and Writing are optional and don't affect the Composite score." },
      { q: "How is the ACT Composite calculated?", a: "It's the average of English, Math and Reading, rounded to the nearest whole number, on a 1–36 scale." },
      { q: "How much does the ACT cost?", a: "$70 for English, Math and Reading; $75 with Science; $95 with Writing; $100 with both (2026–27)." },
      { q: "Can I take the ACT online?", a: "Yes, at a test centre (not remotely). Outside the US, the ACT is online only." },
      { q: "How many times can I take the ACT?", a: "ACT says as many times as you want, and superscoring combines your best section scores." },
      { q: "Can I use a calculator?", a: "Only on Math. Online testing includes a built-in Desmos calculator. Calculators aren't allowed in Science." },
    ],
    sources: [
      { name: "The ACT", url: "https://www.act.org/content/act/en/products-and-services/the-act.html" },
      { name: "Understanding your ACT scores", url: "https://www.act.org/content/act/en/products-and-services/the-act/scores/understanding-your-scores.html" },
      { name: "ACT scores", url: "https://www.act.org/content/act/en/products-and-services/the-act/scores.html" },
      { name: "ACT fees", url: "https://www.act.org/content/act/en/products-and-services/the-act/registration/fees.html" },
      { name: "ACT online testing", url: "https://www.act.org/content/act/en/products-and-services/the-act/test-day/online-testing.html" },
      { name: "ACT calculator policy", url: "https://www.act.org/content/act/en/products-and-services/the-act/test-day/calculator-policy.html" },
    ],
    verifiedOn: "2026-12-24",
  },

  lsat: {
    summary: "The LSAT is the Law School Admission Test from LSAC. It has four 35-minute multiple-choice sections (two Logical Reasoning, one Reading Comprehension and one unscored section), plus the required, unscored LSAT Argumentative Writing. Scores range from 120 to 180.",
    administeredBy: { name: "LSAC", url: "https://www.lsac.org/lsat" },
    whatItIs: [
      "The LSAT tests reading and reasoning skills used in law school. Three multiple-choice sections are scored; the fourth is unscored and used to try out new questions.",
      "LSAT Argumentative Writing is a separate, remote-proctored essay. It isn't scored, but it's required: a completed, approved sample must be on file before scores are released.",
    ],
    whoTakesIt: ["Applicants to law schools that require or accept the LSAT."],
    eligibility: ["Register through your LSAC account. Test-taking limits apply (see below)."],
    facts: [
      { label: "Multiple-choice", value: "Four 35-minute sections: two Logical Reasoning, one Reading Comprehension, one unscored" },
      { label: "Intermission", value: "10 minutes, between the second and third sections" },
      { label: "Argumentative Writing", value: "About 50 minutes (15 prewriting + 35 writing); remote, through LawHub; required but unscored" },
      { label: "Score scale", value: "120–180" },
      { label: "Fee", value: "$253 (includes Argumentative Writing)" },
      { label: "Delivery", value: "Multiple-choice at test centres from August 2026, with limited remote exceptions" },
    ],
    blueprint: {
      title: "Test sections",
      note: "Format published by LSAC. The unscored section can look like any of the scored ones.",
      rows: [
        { area: "Logical Reasoning (2 sections)", weight: "Scored" },
        { area: "Reading Comprehension (1 section)", weight: "Scored" },
        { area: "Variable section (1 section)", weight: "Unscored" },
        { area: "LSAT Argumentative Writing", weight: "Unscored, required" },
      ],
    },
    scoring: [
      "Your raw score (the number of questions answered correctly) is converted to the 120–180 LSAT scale. There's no deduction for wrong answers, so answer every question.",
      "Score reports include a percentile rank (compared with test takers from the previous three testing years) and a score band.",
      "Scores are released on the published release date only if an approved Argumentative Writing sample is on file and you have no holds.",
    ],
    retakes: [
      "You can take the LSAT up to five times within the current reportable score period (since July 2021) and seven times in a lifetime.",
      "Cancelled scores count toward the limits; absences and withdrawals don't. You can't retake after scoring 180 in the current reportable period.",
    ],
    fees: [
      "LSAT: $253, including Argumentative Writing. Credential Assembly Service (CAS): $219. Law school reports: $45 each.",
      "LSAT Score Preview: $46 if bought before testing starts, $87 after testing ends.",
      "Test date changes are free until the registration deadline, then $153 up to 7 days after it, and $253 after that.",
    ],
    delivery: [
      "From the August 2026 LSAT, the multiple-choice portion moved to in-centre testing for almost all test takers. Limited remote exceptions include approved accommodations and test takers far from a test centre.",
      "LSAT Argumentative Writing is taken remotely by everyone, through LawHub. It opens 8 days before each test administration.",
    ],
    changes: [
      "Since the August 2026 LSAT, the multiple-choice sections are taken at test centres for almost all test takers.",
      "LSAC says that starting with the August 2027 administration, the LSAT 'will look a little different, but will test the same skills with the same types of questions.' Check LSAC for the details.",
    ],
    challenges: [
      "Logical Reasoning is two of the three scored sections.",
      "Spotting assumptions and flaws in short arguments under time pressure.",
      "Dense Reading Comprehension passages with several viewpoints.",
      "Strict test-taking limits, so plan your attempts.",
    ],
    strategy: [
      "Take an official LSAC practice test to get a baseline.",
      "Master Logical Reasoning question types: assumption, flaw, strengthen, weaken, inference, parallel reasoning.",
      "For Reading Comprehension, map each passage's viewpoints and structure as you read.",
      "Review every missed question until you can explain why each wrong answer is wrong.",
      "Complete Argumentative Writing early: your scores aren't released without it.",
    ],
    timeline: [
      { phase: "Weeks 1–2", focus: "Official practice test; argument basics (premises, conclusions)" },
      { phase: "Weeks 3–6", focus: "Logical Reasoning question types, drilled by type" },
      { phase: "Weeks 7–9", focus: "Reading Comprehension; mixed timed sections" },
      { phase: "Weeks 10–12", focus: "Full timed practice tests; Argumentative Writing practice" },
    ],
    faqs: [
      { q: "What sections are on the LSAT?", a: "Two scored Logical Reasoning sections, one scored Reading Comprehension section and one unscored section, each 35 minutes. There's also the required, unscored LSAT Argumentative Writing." },
      { q: "What is the LSAT score range?", a: "120 to 180." },
      { q: "How much does the LSAT cost?", a: "$253, including Argumentative Writing. CAS is a separate $219." },
      { q: "How many times can I take the LSAT?", a: "Up to five times in the current reportable score period (since July 2021) and seven times in a lifetime." },
      { q: "Can I take the LSAT at home?", a: "From August 2026, the multiple-choice sections are taken at test centres for almost everyone, with limited remote exceptions. Argumentative Writing is always remote." },
    ],
    sources: [
      { name: "LSAC: The LSAT", url: "https://www.lsac.org/lsat" },
      { name: "LSAT and Argumentative Writing specifications", url: "https://www.lsac.org/lsat/register-lsat/accommodations/specifications-lsat-and-lsat-argumentative-writing" },
      { name: "LSAT Argumentative Writing", url: "https://www.lsac.org/lsat/about/lsat-argumentative-writing" },
      { name: "LSAT scoring", url: "https://www.lsac.org/lsat/lsat-scoring" },
      { name: "LSAT and CAS fees", url: "https://www.lsac.org/lsat/register-lsat/lsat-cas-fees" },
      { name: "Limits on repeating the LSAT", url: "https://www.lsac.org/about/lsac-policies/limits-on-repeating-lsat" },
      { name: "LSAT remote testing exceptions", url: "https://www.lsac.org/lsat/about/lsat-remote-testing-distance-exceptions" },
    ],
    verifiedOn: "2026-12-24",
  },

  naplex: {
    summary: "The NAPLEX (North American Pharmacist Licensure Examination) is NABP's exam of general pharmacy practice knowledge, used by boards of pharmacy in licensing pharmacists. It's a 6-hour exam of 225 questions, reported as pass or fail.",
    administeredBy: { name: "NABP", url: "https://nabp.pharmacy/programs/examinations/naplex/" },
    whatItIs: [
      "The NAPLEX evaluates general practice knowledge. It's taken by graduates of schools and colleges of pharmacy, and by foreign-educated pharmacists who have FPGEC certification.",
      "It's one part of licensure: only boards of pharmacy can issue a licence, and a passing result is not a licence to practise.",
    ],
    whoTakesIt: ["Pharmacy graduates seeking licensure in a US jurisdiction, and FPGEC-certified foreign-educated pharmacists."],
    eligibility: [
      "Apply through the Exam Services section of your NABP e-Profile. NABP confirms eligibility for some jurisdictions; others confirm it through their own board processes.",
      "A transcript from your college of pharmacy may be required, for example if you haven't taken the NAPLEX before.",
    ],
    facts: [
      { label: "Questions", value: "225, in a computerised fixed form" },
      { label: "Length", value: "6 hours" },
      { label: "Results", value: "Pass or fail" },
      { label: "Attempts", value: "5 in total; no more than 3 in any 12-month period" },
      { label: "Content outline", value: "Five domains, effective for exams from May 1, 2025" },
      { label: "Scheduling", value: "With Pearson, after you receive your Authorization to Test (ATT)" },
    ],
    blueprint: {
      title: "Content domains (effective May 1, 2025)",
      note: "Weights and approximate number of scored questions from NABP's NAPLEX Content Outline.",
      rows: [
        { area: "Foundational Knowledge for Pharmacy Practice (about 50 questions)", weight: "25%" },
        { area: "Medication Use Process (about 50 questions)", weight: "25%" },
        { area: "Person-Centered Assessment and Treatment Planning (about 80 questions)", weight: "40%" },
        { area: "Professional Practice (about 10 questions)", weight: "5%" },
        { area: "Pharmacy Management and Leadership (about 10 questions)", weight: "5%" },
      ],
    },
    scoring: [
      "Results are reported as pass or fail. If you fail, NABP provides a performance report with details across the competency areas.",
      "In jurisdictions that use NABP's online results interface, results are posted to your e-Profile within 14 business days. Some jurisdictions (including California and Illinois) release results directly.",
    ],
    retakes: ["You have 5 attempts in total to pass, with a limit of 3 attempts in any 12-month period."],
    fees: [
      "Fees and timelines can vary by jurisdiction; see NABP for the current application and exam fees.",
      "Score transfer: $105 per jurisdiction, requested up to 89 days after the exam. Some jurisdictions add an $85 eligibility fee during the application process.",
    ],
    delivery: ["After NABP or your board confirms eligibility and you buy the exam, you receive an ATT by email and schedule with Pearson. Arrive at least 30 minutes before your appointment."],
    changes: ["A new NAPLEX Content Outline took effect for all exams from May 1, 2025, organised into five domains. Person-Centered Assessment and Treatment Planning is the largest at 40%."],
    challenges: [
      "A long, 6-hour exam with 225 questions.",
      "Person-centred assessment and treatment planning carries 40% of the exam.",
      "Accurate pharmaceutical calculations.",
      "Strict attempt limits: 5 in total, 3 per 12 months.",
    ],
    strategy: [
      "Study by the five domains, giving the most time to Person-Centered Assessment and Treatment Planning.",
      "Practise calculations daily: dosing, concentrations, dilutions and pharmacokinetics.",
      "Review major disease states with first-line therapies, monitoring and counselling points.",
      "Build stamina with timed, full-length practice sessions.",
      "Check your jurisdiction's requirements and timelines early.",
    ],
    timeline: [
      { phase: "Weeks 1–2", focus: "Calculations and foundational pharmaceutical science" },
      { phase: "Weeks 3–6", focus: "Disease states: assessment, treatment and monitoring" },
      { phase: "Weeks 7–8", focus: "Medication use process, professional practice, management" },
      { phase: "Weeks 9–10", focus: "Full-length timed practice and review" },
    ],
    faqs: [
      { q: "How many questions are on the NAPLEX?", a: "225 questions in a 6-hour exam." },
      { q: "Is the NAPLEX pass/fail?", a: "Yes. Results are reported as pass or fail, with a performance report if you fail." },
      { q: "How many times can I take the NAPLEX?", a: "5 times in total, and no more than 3 times in any 12-month period." },
      { q: "When do I get my NAPLEX results?", a: "Within 14 business days in jurisdictions that use NABP's online results interface. Some jurisdictions release results directly." },
      { q: "What does the current NAPLEX cover?", a: "Five domains from the content outline effective May 1, 2025, led by Person-Centered Assessment and Treatment Planning (40%)." },
    ],
    sources: [
      { name: "NABP: NAPLEX", url: "https://nabp.pharmacy/programs/examinations/naplex/" },
      { name: "NAPLEX test day information", url: "https://nabp.pharmacy/programs/examinations/naplex/test-day-information/" },
      { name: "NAPLEX results", url: "https://nabp.pharmacy/programs/examinations/naplex/naplex-results/" },
      { name: "NAPLEX Content Outline (PDF)", url: "https://nabp.pharmacy/wp-content/uploads/NAPLEX-Content-Outline.pdf" },
    ],
    verifiedOn: "2026-12-24",
  },

  pance: {
    summary: "The PANCE (Physician Assistant National Certifying Exam) is NCCPA's certification exam for physician assistants. It has 300 questions in five 60-minute blocks, scored from 200 to 800 with a passing standard of 350.",
    administeredBy: { name: "NCCPA", url: "https://www.nccpa.net/become-certified/" },
    whatItIs: [
      "Passing the PANCE earns NCCPA certification. It tests medical knowledge across organ systems and the tasks a PA performs.",
      "It's given at Pearson testing centres throughout the year.",
    ],
    whoTakesIt: ["Graduates of entry-level physician assistant programmes accredited by ARC-PA."],
    eligibility: [
      "You must graduate from an entry-level PA programme accredited by ARC-PA. A medical degree from another country doesn't substitute.",
      "For those graduating on or after January 1, 2003 and never certified: you're eligible for up to six years after completing graduation requirements, and may take the PANCE up to six times, whichever limit comes first.",
    ],
    facts: [
      { label: "Questions", value: "300 (five blocks of 60)" },
      { label: "Time", value: "60 minutes per block, plus 45 minutes of break time and a 15-minute tutorial" },
      { label: "Score scale", value: "200–800; passing standard 350" },
      { label: "Fee", value: "$550" },
      { label: "Results", value: "About two weeks after the exam" },
      { label: "Blueprint", value: "Effective for exams from January 2025" },
      { label: "Delivery", value: "Pearson testing centres" },
    ],
    blueprint: {
      title: "Content blueprint (effective January 2025)",
      note: "NCCPA's task categories. Medical content (94% of the exam) spans: cardiovascular 11%, pulmonary 9%, gastrointestinal/nutrition 8%, musculoskeletal 8%, infectious diseases 7%, neurologic 7%, psychiatry/behavioral 7%, reproductive 7%, endocrine 6%, EENT 6%, hematologic 5%, renal 5%, dermatologic 4%, genitourinary 4%; professional practice 6%.",
      rows: [
        { area: "History Taking and Performing Physical Examination", weight: "16%" },
        { area: "Using Diagnostic and Laboratory Studies", weight: "10%" },
        { area: "Formulating Most Likely Diagnosis", weight: "18%" },
        { area: "Managing Patients: Health Maintenance, Patient Education and Preventive Measures", weight: "11%" },
        { area: "Managing Patients: Clinical Intervention", weight: "16%" },
        { area: "Managing Patients: Pharmaceutical Therapeutics", weight: "15%" },
        { area: "Applying Basic Scientific Concepts", weight: "8%" },
        { area: "Professional Practice", weight: "6%" },
      ],
    },
    scoring: [
      "Scores are reported on a 200–800 scale; the passing standard is 350. The number of correct answers needed can vary between exam forms.",
      "NCCPA notes that 8–10% of questions may cover general surgical topics and 12–15% may involve pediatric patients.",
    ],
    retakes: ["You can take the PANCE once in any 90-day period, or three times in a calendar year, whichever is fewer. The six-attempt, six-year eligibility limit applies."],
    fees: ["$550, paid when you apply."],
    delivery: [
      "Taken at Pearson testing centres. Applications open 180 days before your expected programme completion date; the earliest test date is seven days after completion.",
      "You manage your own break time across the 45 minutes allowed. Highlight and strikethrough tools are available, and lab values appear on a separate screen.",
    ],
    changes: [
      "A new PANCE content blueprint applies to all administrations from January 2025.",
      "NCCPA lists the 2027 administration window as January 2 to December 18, 2027.",
    ],
    challenges: [
      "Stamina across five hours of testing.",
      "Breadth: every organ system, plus pediatrics and surgery.",
      "'Most likely diagnosis' is the largest task category (18%).",
      "Managing break time yourself.",
    ],
    strategy: [
      "Study by organ system, weighted by NCCPA's percentages: cardiovascular and pulmonary first.",
      "For each condition, learn the presentation, key diagnostic test, first-line treatment and patient education.",
      "Practise full 60-question blocks in 60 minutes.",
      "Plan how you'll split your 45 minutes of break time.",
      "Review NCCPA's sample questions to get used to the style.",
    ],
    timeline: [
      { phase: "Weeks 1–4", focus: "Cardiovascular, pulmonary, gastrointestinal, musculoskeletal" },
      { phase: "Weeks 5–7", focus: "Remaining systems, pediatrics and surgery topics" },
      { phase: "Week 8", focus: "Pharmacology and professional practice review" },
      { phase: "Weeks 9–10", focus: "Full-length timed practice blocks" },
    ],
    faqs: [
      { q: "How many questions are on the PANCE?", a: "300, in five blocks of 60 questions, with 60 minutes per block." },
      { q: "What is the PANCE passing score?", a: "The passing standard is 350 on a 200–800 scale." },
      { q: "How much does the PANCE cost?", a: "$550." },
      { q: "How often can I take the PANCE?", a: "Once in any 90-day period, or three times in a calendar year, whichever is fewer, within the six-attempt, six-year limit." },
      { q: "When are PANCE results released?", a: "About two weeks after your exam date." },
    ],
    sources: [
      { name: "NCCPA: Become certified", url: "https://www.nccpa.net/become-certified/" },
      { name: "PANCE content blueprint", url: "https://www.nccpa.net/become-certified/pance-blueprint/" },
      { name: "Exam development and scoring", url: "https://www.nccpa.net/examdevelopmentscoring/" },
      { name: "NCCPA key dates", url: "https://www.nccpa.net/key-dates/" },
      { name: "NCCPA FAQs", url: "https://www.nccpa.net/faqs/" },
    ],
    verifiedOn: "2026-12-24",
  },

  "pte-academic": {
    summary: "PTE Academic is Pearson's computer-based English test for study, work and migration. It takes about 2 hours at a test centre, in three parts (Speaking and Writing, Reading, Listening), with scores from 10 to 90.",
    administeredBy: { name: "Pearson", url: "https://www.pearsonpte.com/pte-academic" },
    whatItIs: [
      "A single test of speaking, writing, reading and listening, scored mainly by AI with some responses also reviewed by human experts.",
      "Pearson says it's accepted by more than 4,000 universities and colleges and approved by Australia and New Zealand for work and migration visas.",
    ],
    whoTakesIt: ["People applying to universities or for visas or professional registration where PTE Academic is accepted. Institutions set their own minimum scores."],
    eligibility: ["Book through myPTE. Check Pearson's ID requirements for your test centre."],
    facts: [
      { label: "Length", value: "About 2 hours" },
      { label: "Speaking and Writing", value: "76–84 minutes" },
      { label: "Reading", value: "23–30 minutes" },
      { label: "Listening", value: "31–39 minutes" },
      { label: "Score scale", value: "10–90 overall, plus scores for each skill" },
      { label: "Results", value: "Typically within 2 days (up to 5 business days)" },
      { label: "Score validity", value: "2 years from the test date" },
    ],
    blueprint: {
      title: "Test parts and question types",
      note: "Question types listed by Pearson. Summarize Group Discussion and Respond to a Situation were added for tests taken after August 7, 2025.",
      rows: [
        { area: "Speaking and Writing · Read Aloud, Repeat Sentence, Describe Image, Retell Lecture, Answer Short Question, Summarize Group Discussion, Respond to a Situation, Summarize Written Text, Write Essay" },
        { area: "Reading · Fill in the Blanks (dropdown and drag-and-drop), Multiple Choice (single and multiple answers), Reorder Paragraph" },
        { area: "Listening · Summarize Spoken Text, Multiple Choice, Fill in the Blanks, Highlight Correct Summary, Select Missing Word, Highlight Incorrect Words, Write from Dictation" },
      ],
    },
    scoring: [
      "Overall score from 10 to 90 on the Global Scale of English, with individual scores for speaking, writing, reading and listening, plus a skills profile.",
      "Responses are marked by Pearson's AI scoring system; some are also reviewed by human experts before scores are finalised. Pearson says humans never assess pronunciation or fluency.",
      "Institutions set their own minimum scores. Scores are valid for two years, though some institutions set a different expiry.",
    ],
    fees: [
      "The fee varies by country. Pearson's price finder shows the fee for your location.",
      "Cancellation: free 14 or more days before the test; 50% refund between 13 and 8 days before.",
    ],
    delivery: [
      "Taken at a Pearson test centre (more than 500 centres). Pearson states that PTE Academic cannot be taken at home.",
      "Audio and video in Listening play once; note-taking is allowed. Score sharing through myPTE is free and unlimited.",
    ],
    changes: ["For tests taken after August 7, 2025, Pearson added two question types (Summarize Group Discussion and Respond to a Situation), slightly more questions overall and enhanced scoring criteria. The total time is still about 2 hours, and scores are still reported out of 90."],
    challenges: [
      "Integrated tasks that score more than one skill at once.",
      "Fast speaking tasks with short preparation times.",
      "Listening audio is played only once.",
      "The 2025 question types: Summarize Group Discussion and Respond to a Situation.",
    ],
    strategy: [
      "Check the score each institution or visa route requires.",
      "Practise every question type, including the two added in 2025.",
      "Speak clearly and at a steady pace; don't stop to correct yourself.",
      "Build accuracy in grammar, spelling and vocabulary, which affect written tasks.",
      "Take timed practice so the pace of each part feels familiar.",
    ],
    timeline: [
      { phase: "Week 1", focus: "Practice test; set your target score" },
      { phase: "Weeks 2–3", focus: "Speaking and Writing question types" },
      { phase: "Week 4", focus: "Reading and Listening question types" },
      { phase: "Week 5", focus: "Timed full practice and review" },
    ],
    faqs: [
      { q: "How long is PTE Academic?", a: "About 2 hours." },
      { q: "What is the PTE Academic score range?", a: "10 to 90 overall, with separate scores for speaking, writing, reading and listening." },
      { q: "How fast are PTE results?", a: "Typically within 2 days; some take up to 5 business days." },
      { q: "Can I take PTE Academic at home?", a: "No. Pearson states that PTE Academic is taken at a test centre." },
      { q: "How long are PTE scores valid?", a: "Two years from the test date, though some institutions set a different expiry." },
      { q: "What changed in 2025?", a: "For tests after August 7, 2025, two new question types were added: Summarize Group Discussion and Respond to a Situation." },
    ],
    sources: [
      { name: "PTE Academic", url: "https://www.pearsonpte.com/pte-academic" },
      { name: "PTE Academic test format", url: "https://www.pearsonpte.com/pte-academic/test-format" },
      { name: "PTE Academic scoring", url: "https://www.pearsonpte.com/pte-academic/scoring" },
      { name: "PTE updates 2025", url: "https://www.pearsonpte.com/pte-updates-2025/" },
      { name: "PTE test centres and fees", url: "https://www.pearsonpte.com/test-centers-and-fees/" },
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
