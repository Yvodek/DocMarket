/**
 * Per-section page composition. Each section renders an ordered list of
 * blocks; a block that has no content for the current section is skipped.
 * Guide blocks target a GuideCategory slug (see prisma/seed.ts).
 */

export type SectionBlock =
  | {
      kind: "platforms";
      eyebrow: string;
      title: string;
      blurb?: string;
    }
  | {
      kind: "guides";
      eyebrow: string;
      title: string;
      blurb?: string;
      /** GuideCategory slug to filter the section's guides by. */
      category?: string;
      /** If no guide matches `category`, show all uncategorised section guides. */
      fallbackAll?: boolean;
    }
  | {
      kind: "resources";
      eyebrow: string;
      title: string;
      blurb?: string;
      /** Resource.category values to include. */
      categories: string[];
    }
  | {
      kind: "class-cta";
      eyebrow: string;
      title: string;
      blurb?: string;
    };

type SectionConfig = { blocks: SectionBlock[] };

/** Maps a section slug to the Class.category its "Book a class" block uses. */
export const SECTION_CLASS_CATEGORY: Record<string, string> = {
  fafsa: "FAFSA",
  marketplace: "MARKETPLACE",
  "remote-work": "REMOTE_WORK",
  verification: "VERIFICATION",
};

/** Resource.category values a section's directory block can pull from. */
export const SECTION_RESOURCE_CATEGORIES: Record<string, string[]> = {
  fafsa: ["BANK", "EDUCATION"],
  marketplace: ["PAYMENT_PROCESSOR", "MARKETPLACE"],
  "remote-work": ["PAYMENT_PROCESSOR", "BANK", "REMOTE_WORK"],
  verification: [],
  withdrawals: ["BANK", "PAYMENT_PROCESSOR"],
  proxies: ["PROXY"],
  escrow: ["ESCROW"],
};

const CLASS_CTA = (name: string): SectionBlock => ({
  kind: "class-cta",
  eyebrow: "Live help",
  title: `Book a ${name} class`,
  blurb: "Get walked through it in real time by an instructor.",
});

export const SECTION_LAYOUT: Record<string, SectionConfig> = {
  fafsa: {
    blocks: [
      {
        kind: "guides",
        eyebrow: "Step by step",
        title: "How to apply",
        category: "fafsa-how-to-apply",
        fallbackAll: true,
        blurb:
          "Create your StudentAid.gov account and complete every section of the FAFSA correctly.",
      },
      {
        kind: "guides",
        eyebrow: "Compare",
        title: "Choosing a school",
        category: "fafsa-choosing-a-school",
        blurb:
          "How admission and aid eligibility work, using public College Scorecard and IPEDS data.",
      },
      {
        kind: "guides",
        eyebrow: "After you're funded",
        title: "Getting your aid refund",
        category: "fafsa-refunds",
        blurb:
          "How disbursement works, setting up direct deposit, and typical timelines.",
      },
      {
        kind: "resources",
        eyebrow: "Directory",
        title: "Where aid refunds are deposited",
        categories: ["BANK"],
        blurb: "Legitimate accounts that accept student-aid direct deposit.",
      },
      CLASS_CTA("FAFSA"),
    ],
  },

  marketplace: {
    blocks: [
      {
        kind: "guides",
        eyebrow: "Step by step",
        title: "How to set it up",
        category: "marketplace-getting-started",
        fallbackAll: true,
        blurb: "Open a compliant seller account and get your first listings live.",
      },
      {
        kind: "guides",
        eyebrow: "Research",
        title: "What sells",
        category: "marketplace-product-research",
        blurb:
          "Reading category demand, pricing, seasonality and competition — the legitimate way.",
      },
      {
        kind: "guides",
        eyebrow: "Payouts",
        title: "Getting paid",
        category: "marketplace-payouts",
        blurb: "Payout methods, holds, fees and tax basics for sellers.",
      },
      {
        kind: "resources",
        eyebrow: "Directory",
        title: "Payout providers",
        categories: ["PAYMENT_PROCESSOR"],
      },
      CLASS_CTA("Marketplace"),
    ],
  },

  "remote-work": {
    blocks: [
      { kind: "platforms", eyebrow: "Platforms", title: "Where to work" },
      {
        kind: "guides",
        eyebrow: "Step by step",
        title: "How to apply",
        category: "remote-applying",
        fallbackAll: true,
        blurb: "Build a strong application for online work platforms.",
      },
      {
        kind: "guides",
        eyebrow: "Prepare",
        title: "Assessment prep",
        category: "remote-assessment-prep",
        blurb:
          "What platform assessments test and how to prepare — preparation, not answer keys.",
      },
      {
        kind: "guides",
        eyebrow: "Payouts",
        title: "Getting paid",
        category: "remote-payouts",
        blurb: "Payout methods, schedules and fees for online work.",
      },
      CLASS_CTA("Remote Work"),
    ],
  },

  verification: {
    blocks: [
      {
        kind: "guides",
        eyebrow: "Step by step",
        title: "How verification works",
        category: "verification-how-it-works",
        fallbackAll: true,
        blurb: "What identity (KYC) checks run, and why platforms require them.",
      },
      {
        kind: "guides",
        eyebrow: "Your documents",
        title: "Getting your documents accepted",
        category: "verification-documents",
        blurb:
          "Valid, unexpired ID; a clear photo with no glare; matching name and address. If your ID is worn or won't scan, request an official replacement.",
      },
      {
        kind: "guides",
        eyebrow: "Troubleshooting",
        title: "If verification fails",
        category: "verification-troubleshooting",
        blurb: "Common rejection reasons, how to appeal and how to reach support.",
      },
      CLASS_CTA("Verification"),
    ],
  },

  withdrawals: {
    blocks: [
      { kind: "guides", eyebrow: "Guides", title: "Guides", fallbackAll: true },
      {
        kind: "resources",
        eyebrow: "Directory",
        title: "Banks & payout providers",
        categories: ["BANK", "PAYMENT_PROCESSOR"],
      },
    ],
  },

  proxies: {
    blocks: [
      { kind: "guides", eyebrow: "Guides", title: "Guides", fallbackAll: true },
      {
        kind: "resources",
        eyebrow: "Directory",
        title: "Providers",
        categories: ["PROXY"],
      },
    ],
  },

  escrow: {
    blocks: [
      { kind: "guides", eyebrow: "Guides", title: "Guides", fallbackAll: true },
      {
        kind: "resources",
        eyebrow: "Directory",
        title: "Escrow providers",
        categories: ["ESCROW"],
      },
    ],
  },
};

export function getSectionLayout(slug: string): SectionConfig {
  return (
    SECTION_LAYOUT[slug] ?? {
      blocks: [
        { kind: "guides", eyebrow: "Guides", title: "Guides", fallbackAll: true },
      ],
    }
  );
}
