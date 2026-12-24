import type { QuestionBank } from "../types";

// Original practice items for the ASCP Board of Certification Medical Laboratory Scientist
// (MLS) exam, aligned to its content areas. Shares use the midpoint of each commonly
// published range.

export const ascpBoc: QuestionBank = {
  examSlug: "ascp-boc",
  outlineNote: "ASCP BOC offers many exams, so this practice set uses the Medical Laboratory Scientist (MLS) exam. Topics follow its content areas, with shares at the midpoint of each range; check ASCP for the current outline.",
  secondsPerQuestion: 90,
  approach: "Laboratory science questions across blood bank, chemistry, haematology, microbiology and more, like the MLS exam.",
  topics: [
    { id: "bb", name: "Blood banking", weight: "17–22%", share: 0.195 },
    { id: "ua", name: "Urinalysis and other body fluids", weight: "5–10%", share: 0.075 },
    { id: "chem", name: "Chemistry", weight: "17–22%", share: 0.195 },
    { id: "heme", name: "Hematology", weight: "17–22%", share: 0.195 },
    { id: "immuno", name: "Immunology", weight: "5–10%", share: 0.075 },
    { id: "micro", name: "Microbiology", weight: "17–22%", share: 0.19 },
    { id: "ops", name: "Laboratory operations", weight: "5–10%", share: 0.075 },
  ],
  questions: [
    {
      id: "ascp-001", version: 1, topic: "bb", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A patient's red cells agglutinate with anti-A but not anti-B, and the plasma agglutinates B cells but not A cells. What is the ABO group?",
      choices: [
        { id: "a", text: "Group A", why: "Correct. A antigen on cells and anti-B in plasma means group A." },
        { id: "b", text: "Group B", why: "Group B cells would react with anti-B." },
        { id: "c", text: "Group AB", why: "Group AB cells would react with both antisera." },
        { id: "d", text: "Group O", why: "Group O cells wouldn't react with either antiserum." },
      ],
      answer: "a",
      explanation: "Forward and reverse grouping should agree.",
      concept: "ABO grouping", objective: "Interpret blood group results.",
    },
    {
      id: "ascp-002", version: 1, topic: "bb", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Which red cell product is the universal donor for emergencies when the patient's blood group is unknown?",
      choices: [
        { id: "a", text: "Group O red cells", why: "Correct. O red cells lack A and B antigens." },
        { id: "b", text: "Group AB red cells", why: "AB cells carry both antigens." },
        { id: "c", text: "Group A red cells", why: "These would react with anti-A in group B or O patients." },
        { id: "d", text: "Group B red cells", why: "These would react with anti-B in group A or O patients." },
      ],
      answer: "a",
      explanation: "For plasma, AB is the universal donor.",
      concept: "Universal donor products", objective: "Select compatible blood products.",
    },
    {
      id: "ascp-003", version: 1, topic: "ua", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Which urine sediment finding is most associated with glomerular disease?",
      choices: [
        { id: "a", text: "Red blood cell casts", why: "Correct. RBC casts point to glomerular bleeding." },
        { id: "b", text: "Hyaline casts after exercise", why: "These can be normal." },
        { id: "c", text: "Squamous epithelial cells", why: "These usually indicate contamination." },
        { id: "d", text: "Amorphous crystals", why: "These are usually not significant." },
      ],
      answer: "a",
      explanation: "Casts form in the renal tubules.",
      concept: "Urine casts", objective: "Interpret urine microscopy.",
    },
    {
      id: "ascp-004", version: 1, topic: "chem", difficulty: 2, kind: "numeric", source: "original", review: "expert-reviewed",
      stem: "Calculate the anion gap: Na⁺ 140, Cl⁻ 104, HCO₃⁻ 24 (all mmol/L).",
      answer: 12, tolerance: 0.001, unit: "mmol/L",
      explanation: "Anion gap = Na⁺ − (Cl⁻ + HCO₃⁻).",
      steps: ["140 − (104 + 24)", "= 140 − 128 = 12 mmol/L"],
      concept: "Anion gap calculation", objective: "Calculate and interpret electrolyte values.",
    },
    {
      id: "ascp-005", version: 1, topic: "chem", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "Which cardiac marker is the most specific for myocardial injury?",
      choices: [
        { id: "a", text: "Cardiac troponin", why: "Correct. Troponin is the preferred, most specific marker." },
        { id: "b", text: "Total CK", why: "CK also rises with skeletal muscle injury." },
        { id: "c", text: "LDH", why: "LDH is non-specific." },
        { id: "d", text: "AST", why: "AST is found in liver and muscle." },
      ],
      answer: "a",
      explanation: "High-sensitivity troponin assays detect small injuries.",
      concept: "Cardiac biomarkers", objective: "Interpret clinical chemistry tests.",
    },
    {
      id: "ascp-006", version: 1, topic: "heme", difficulty: 2, kind: "numeric", source: "original", review: "expert-reviewed",
      stem: "A sample has a haematocrit of 45% and a red cell count of 5.0 × 10¹²/L. What is the MCV, in femtolitres?",
      answer: 90, tolerance: 0.01, unit: "fL",
      explanation: "MCV (fL) = haematocrit (%) × 10 ÷ RBC (× 10¹²/L).",
      steps: ["45 × 10 ÷ 5.0", "= 90 fL"],
      concept: "MCV calculation", objective: "Calculate red cell indices.",
    },
    {
      id: "ascp-007", version: 1, topic: "heme", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A blood smear shows small, pale (microcytic, hypochromic) red cells, and serum ferritin is low. What is the most likely cause?",
      choices: [
        { id: "a", text: "Iron deficiency anaemia", why: "Correct. Low ferritin with microcytic, hypochromic cells indicates iron deficiency." },
        { id: "b", text: "Vitamin B12 deficiency", why: "This causes macrocytic cells." },
        { id: "c", text: "Hereditary spherocytosis", why: "This causes spherocytes with normal iron stores." },
        { id: "d", text: "Acute blood loss within the hour", why: "Indices are usually normal immediately after acute loss." },
      ],
      answer: "a",
      explanation: "Thalassaemia trait is also microcytic but with normal or high ferritin.",
      concept: "Microcytic anaemias", objective: "Correlate morphology with lab results.",
    },
    {
      id: "ascp-008", version: 1, topic: "immuno", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "In an ELISA, what produces the measurable signal?",
      choices: [
        { id: "a", text: "An enzyme converting a substrate to a coloured or light-producing product", why: "Correct. The enzyme label generates the signal." },
        { id: "b", text: "Radioactive decay", why: "This is radioimmunoassay." },
        { id: "c", text: "Visible clumping of particles", why: "This is agglutination." },
        { id: "d", text: "A precipitin line in gel", why: "This is immunodiffusion." },
      ],
      answer: "a",
      explanation: "Signal strength relates to the amount of analyte.",
      concept: "ELISA principle", objective: "Explain immunoassay methods.",
    },
    {
      id: "ascp-009", version: 1, topic: "micro", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A gram-negative rod from a urine culture is lactose-fermenting, indole-positive and oxidase-negative. What is the most likely organism?",
      choices: [
        { id: "a", text: "Escherichia coli", why: "Correct. These are classic features of E. coli, the most common cause of UTIs." },
        { id: "b", text: "Pseudomonas aeruginosa", why: "Pseudomonas is oxidase-positive and non-fermenting." },
        { id: "c", text: "Proteus mirabilis", why: "Proteus is lactose-negative and indole-negative." },
        { id: "d", text: "Staphylococcus saprophyticus", why: "This is a gram-positive coccus." },
      ],
      answer: "a",
      explanation: "Biochemical tests narrow the identification of Enterobacterales.",
      concept: "Identifying gram-negative rods", objective: "Identify bacteria using biochemical tests.",
    },
    {
      id: "ascp-010", version: 1, topic: "ops", difficulty: 2, kind: "single", source: "original", review: "expert-reviewed",
      stem: "A quality control result falls outside ±3 standard deviations on a Levey–Jennings chart. What should the technologist do?",
      choices: [
        { id: "a", text: "Reject the run, hold patient results and investigate", why: "Correct. This violates the 1-3s rule, suggesting an error." },
        { id: "b", text: "Report patient results as normal", why: "Results may be unreliable." },
        { id: "c", text: "Ignore it because one result doesn't matter", why: "A 1-3s violation needs action." },
        { id: "d", text: "Change the control limits", why: "Limits aren't changed to hide errors." },
      ],
      answer: "a",
      explanation: "Westgard rules help detect random and systematic errors.",
      concept: "Quality control rules", objective: "Apply laboratory quality control.",
    },
  ],
};
