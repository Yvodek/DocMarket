// Centralized brand configuration — change it here and it updates
// everywhere (header, footer, metadata, emails, JSON-LD, disclaimers).

export const brand = {
  name: "DocMarket",
  tagline: "Navigate the online world with confidence.",
  description:
    "Step-by-step guides, online work resources, marketplace tutorials, verification guidance, financial resources and practical training — all in one place.",
  logoText: "DocMarket",
  contactEmail: "support@docmarket.example",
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
    legalName: "DocMarket",
    address: "",
  },
} as const;

export type Brand = typeof brand;
