/**
 * Section pages compose themselves from data now:
 *  - guide blocks come from the section's active GuideCategories
 *    (managed in Admin › Sections & tags), ordered by displayOrder
 *  - the two maps below control the trailing "directory" and
 *    "book a class" blocks, which aren't guide subcategories
 */

/** Maps a section slug to the Class.category its "Book a class" block uses. */
export const SECTION_CLASS_CATEGORY: Record<string, string> = {
  fafsa: "FAFSA",
  marketplace: "MARKETPLACE",
  "remote-work": "REMOTE_WORK",
  verification: "VERIFICATION",
};

/** Resource.category values a section's directory block pulls from. */
export const SECTION_RESOURCE_CATEGORIES: Record<string, string[]> = {
  fafsa: ["BANK", "EDUCATION"],
  marketplace: ["PAYMENT_PROCESSOR", "MARKETPLACE"],
  "remote-work": ["PAYMENT_PROCESSOR", "BANK", "REMOTE_WORK"],
  verification: [],
  withdrawals: ["BANK", "PAYMENT_PROCESSOR"],
  proxies: ["PROXY"],
  escrow: ["ESCROW"],
};

/** Heading for the section's resource directory block. */
export const SECTION_DIRECTORY_TITLE: Record<string, string> = {
  fafsa: "Where aid refunds are deposited",
  marketplace: "Payout providers",
  "remote-work": "Getting paid",
  withdrawals: "Banks & payout providers",
  proxies: "Providers",
  escrow: "Escrow providers",
};
