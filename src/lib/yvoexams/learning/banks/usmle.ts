import type { QuestionBank } from "../types";

// Original practice items across all three USMLE Steps. Topics are a practice mix, not
// official USMLE weights.

export const usmle: QuestionBank = {
  examSlug: "usmle",
  outlineNote: "A mixed practice set across the three USMLE Steps. For a full set on one Step, see the Step 1, Step 2 CK and Step 3 practice.",
  secondsPerQuestion: 90,
  approach: "A sample of Step 1 basic-science, Step 2 CK clinical and Step 3 management and biostatistics items.",
  topics: [
    { id: "step1", name: "Step 1: Foundational sciences", weight: "Practice mix", share: 0.333 },
    { id: "step2", name: "Step 2 CK: Clinical knowledge", weight: "Practice mix", share: 0.334 },
    { id: "step3", name: "Step 3: Independent practice", weight: "Practice mix", share: 0.333 },
  ],
  questions: [
    {
      id: "us-001", version: 1, topic: "step1", difficulty: 1, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A man can't extend his wrist after a fracture of the midshaft of the humerus. Which nerve is most likely injured?",
      choices: [
        { id: "a", text: "Radial nerve", why: "Correct. The radial nerve runs in the radial groove of the humeral shaft; injury causes wrist drop." },
        { id: "b", text: "Ulnar nerve", why: "Ulnar injury causes a claw hand." },
        { id: "c", text: "Median nerve", why: "Median injury affects thumb opposition and forearm pronation." },
        { id: "d", text: "Axillary nerve", why: "This is injured with surgical neck fractures and affects the deltoid." },
      ],
      answer: "a",
      explanation: "Wrist drop is the classic sign of radial nerve injury.",
      concept: "Upper limb nerve injuries", objective: "Link anatomy to clinical findings.",
    },
    {
      id: "us-002", version: 1, topic: "step1", difficulty: 1, kind: "single", source: "original", review: "expert-reviewed",
      stem: "What is the most common bacterial cause of community-acquired pneumonia in adults?",
      choices: [
        { id: "a", text: "Streptococcus pneumoniae", why: "Correct. Pneumococcus is the most common bacterial cause." },
        { id: "b", text: "Pseudomonas aeruginosa", why: "This is more typical of hospital-acquired or structural lung disease." },
        { id: "c", text: "Escherichia coli", why: "This is an uncommon cause of community pneumonia." },
        { id: "d", text: "Clostridioides difficile", why: "This causes colitis, not pneumonia." },
      ],
      answer: "a",
      explanation: "Atypical organisms such as Mycoplasma are common in younger patients.",
      concept: "Causes of community pneumonia", objective: "Identify common pathogens.",
    },
    {
      id: "us-003", version: 1, topic: "step1", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "How does warfarin work?",
      choices: [
        { id: "a", text: "It inhibits vitamin K epoxide reductase, reducing factors II, VII, IX and X", why: "Correct. Warfarin blocks recycling of vitamin K needed to activate these clotting factors." },
        { id: "b", text: "It directly inhibits thrombin", why: "This describes dabigatran." },
        { id: "c", text: "It activates antithrombin", why: "This describes heparin." },
        { id: "d", text: "It irreversibly blocks platelet COX-1", why: "This describes aspirin." },
      ],
      answer: "a",
      explanation: "Warfarin is monitored with the INR; vitamin K reverses it.",
      concept: "Warfarin mechanism", objective: "Explain anticoagulant pharmacology.",
    },
    {
      id: "us-004", version: 1, topic: "step2", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A 67-year-old has painless jaundice, weight loss and a palpable, non-tender gallbladder. What is the most likely diagnosis?",
      choices: [
        { id: "a", text: "Carcinoma of the head of the pancreas", why: "Correct. Painless jaundice with a palpable gallbladder (Courvoisier's sign) suggests a malignant obstruction." },
        { id: "b", text: "Acute cholecystitis", why: "This causes painful, tender right upper quadrant findings." },
        { id: "c", text: "Hepatitis A", why: "This doesn't cause a palpable gallbladder." },
        { id: "d", text: "Gilbert syndrome", why: "This causes mild, harmless unconjugated hyperbilirubinaemia." },
      ],
      answer: "a",
      explanation: "CT of the abdomen is the usual next step.",
      concept: "Painless obstructive jaundice", objective: "Diagnose hepatobiliary disease.",
    },
    {
      id: "us-005", version: 1, topic: "step2", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A 4-year-old has a single generalised seizure lasting 2 minutes during a febrile illness and is back to normal afterwards. Examination is normal. What is the most appropriate management?",
      choices: [
        { id: "a", text: "Reassure the parents and treat the fever's cause", why: "Correct. A simple febrile seizure doesn't need antiseizure medication or routine EEG." },
        { id: "b", text: "Start long-term antiseizure medication", why: "This isn't recommended after a simple febrile seizure." },
        { id: "c", text: "Urgent MRI of the brain", why: "Imaging isn't routinely needed for a simple febrile seizure." },
        { id: "d", text: "Lumbar puncture in every case", why: "This is only needed if meningitis is suspected." },
      ],
      answer: "a",
      explanation: "Simple febrile seizures are generalised, last under 15 minutes and don't recur within 24 hours.",
      concept: "Simple febrile seizures", objective: "Manage common pediatric presentations.",
    },
    {
      id: "us-006", version: 1, topic: "step2", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A woman has heavy menstrual bleeding, fatigue, a low haemoglobin and a low MCV. Which result best confirms the type of anaemia?",
      choices: [
        { id: "a", text: "Low serum ferritin", why: "Correct. Low ferritin confirms iron deficiency anaemia." },
        { id: "b", text: "High vitamin B12", why: "This doesn't explain a microcytic anaemia." },
        { id: "c", text: "High reticulocyte count", why: "This suggests haemolysis or blood loss recovery, not iron status." },
        { id: "d", text: "Low folate", why: "Folate deficiency causes macrocytic anaemia." },
      ],
      answer: "a",
      explanation: "Treat with iron and address the cause of blood loss.",
      concept: "Iron deficiency anaemia", objective: "Interpret laboratory tests for anaemia.",
    },
    {
      id: "us-007", version: 1, topic: "step3", difficulty: 2, kind: "numeric", source: "original", review: "expert-reviewed",
      stem: "A screening test gives 80 true positives and 20 false positives. What is the positive predictive value, in percent?",
      answer: 80, tolerance: 0.001, unit: "%",
      explanation: "PPV = true positives ÷ (true positives + false positives).",
      steps: ["80 ÷ (80 + 20) = 0.8", "= 80%"],
      concept: "Positive predictive value", objective: "Calculate predictive values.",
    },
    {
      id: "us-008", version: 1, topic: "step3", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A 68-year-old man who smoked for 30 years asks about screening. Which screening for abdominal aortic aneurysm is recommended?",
      choices: [
        { id: "a", text: "One-time abdominal ultrasound", why: "Correct. One-time ultrasound screening is recommended for men aged 65–75 who have ever smoked." },
        { id: "b", text: "Annual CT angiography", why: "Ultrasound is the screening test; annual CT isn't recommended." },
        { id: "c", text: "No screening is ever recommended", why: "Screening is recommended for this group." },
        { id: "d", text: "Chest X-ray", why: "This doesn't screen for AAA." },
      ],
      answer: "a",
      explanation: "Smoking history is a key risk factor for AAA.",
      concept: "AAA screening", objective: "Apply screening recommendations.",
    },
    {
      id: "us-009", version: 1, topic: "step3", difficulty: 2, kind: "numeric", source: "original", review: "expert-reviewed",
      stem: "A 70 kg patient with sepsis and hypotension is to receive 30 mL/kg of IV crystalloid. How many millilitres is that?",
      answer: 2100, tolerance: 0.5, unit: "mL",
      explanation: "Multiply the dose per kilogram by the weight.",
      steps: ["30 mL/kg × 70 kg = 2,100 mL"],
      concept: "Sepsis fluid resuscitation", objective: "Calculate weight-based fluid volumes.",
    },
    {
      id: "us-010", version: 1, topic: "step3", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A patient lacks decision-making capacity, has no advance directive, and needs a non-emergency procedure. Who should give consent?",
      choices: [
        { id: "a", text: "A legally recognised surrogate, following state law", why: "Correct. Surrogates decide based on the patient's known wishes or best interests." },
        { id: "b", text: "The treating physician alone", why: "Physicians act alone only in emergencies." },
        { id: "c", text: "The hospital's billing office", why: "This has no role in consent." },
        { id: "d", text: "Nobody; proceed without consent", why: "Non-emergency procedures need consent." },
      ],
      answer: "a",
      explanation: "Surrogates use substituted judgment where the patient's wishes are known.",
      concept: "Surrogate decision-making", objective: "Apply consent principles.",
    },
  ],
};
