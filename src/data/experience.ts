/**
 * Work history, from Reyan's CV. Newest first.
 */

export type ExperienceItem = {
  /** The wordmark. Keep it to a word or two. */
  company: string;
  role: string;
  /** Shown in brackets, e.g. "Jan 2026 – Oct 2026". */
  years: string;
  /** A footnote marker after the wordmark, explained in `experienceFootnote`. */
  mark?: string;
  summary: string[];
  tags: string[];
};

export const experience: ExperienceItem[] = [
  {
    company: "Oasis Ascend",
    mark: "*",
    role: "Video editing & motion graphics · Team lead",
    years: "Jan 2026 – Oct 2026",
    summary: [
      "Edited videos and built motion graphics for brands and campaigns, creating engaging visual content end to end.",
      "Recognised for rapid growth: awarded the Editing Virtuoso Award and promoted to Team Lead within four months.",
    ],
    tags: ["Video editing", "Motion graphics", "Team lead", "Brand campaigns"],
  },
  {
    company: "Trending Minds",
    role: "Short-form video editor",
    years: "Nov 2026",
    summary: ["A one-month engagement producing 32 short-form reels, each taken through several rounds of revisions."],
    tags: ["Short-form reels", "Revisions", "Fast turnaround"],
  },
  {
    company: "Freelance",
    role: "Video editor",
    years: "Independent",
    summary: ["A varied freelance practice with local and international clients, from small businesses to global car brands."],
    tags: ["Volkswagen", "Jeep", "Citroën", "Walsh Brothers", "Islahenafs"],
  },
];

export const experienceFootnote =
  "* Editing Virtuoso Award for creative growth and editing expertise, and promoted to Team Lead within four months.";

/** "Clients who liked my services", from the CV. Names only: no logos are used. */
export const clients = [
  "Volkswagen",
  "Mercedes-Benz",
  "Suzuki",
  "IJM Toyota",
  "Jeep",
  "Citroën",
  "Jamkash Vehicleades",
  "Kathroo Motors",
  "Cemtac Cements",
  "Ujala Cygnus",
  "Amandeep BR Medicity",
];
