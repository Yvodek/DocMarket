// Centralized brand configuration. Placeholder name — change it here and
// it updates everywhere.

export const brand = {
  name: "Pathwise",
  tagline: "Navigate the online world with confidence.",
  description:
    "Step-by-step guides, online work resources, marketplace tutorials, verification guidance, financial resources and practical training — all in one place.",
  logoText: "Pathwise",
  contactEmail: "support@pathwise.example",
  contactPhone: "",
  currency: "USD",
  currencySymbol: "$",
  locale: "en-US",
  social: {
    twitter: "",
    facebook: "",
    instagram: "",
    linkedin: "",
  },
  company: {
    legalName: "Pathwise",
    address: "",
  },
} as const;

export type Brand = typeof brand;
