import type { ImageAsset } from "./types";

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

/**
 * "Clients who liked my services", from the CV. This is the starting list:
 * once MongoDB is set up, clients are managed at /admin (with logos and what
 * was made for each).
 */
/**
 * White-on-transparent logos for the client cards. The global brands are the
 * CC0 Simple Icons marks; the local ones were taken from each company's own
 * website (Kathroo Motors from its parent, the Kathroo Group) and recoloured
 * white. Logos uploaded at /admin should also be white with a clear background.
 */
const logo = (file: string, name: string, width = 24, height = 24): ImageAsset => ({
  src: `/images/clients/${file}`,
  alt: `${name} logo`,
  width,
  height,
});

export const clients: { name: string; industry?: string; logo?: ImageAsset }[] = [
  { name: "Volkswagen", industry: "Automotive", logo: logo("volkswagen.svg", "Volkswagen") },
  { name: "Mercedes-Benz", industry: "Automotive", logo: logo("mercedes.svg", "Mercedes-Benz") },
  { name: "Suzuki", industry: "Automotive", logo: logo("suzuki.svg", "Suzuki") },
  { name: "IJM Toyota", industry: "Automotive dealer", logo: logo("toyota.svg", "Toyota") },
  { name: "Jeep", industry: "Automotive", logo: logo("jeep.svg", "Jeep") },
  { name: "Citroën", industry: "Automotive", logo: logo("citroen.svg", "Citroën") },
  { name: "Jamkash Vehicleades", industry: "Automotive dealer" },
  { name: "Kathroo Motors", industry: "Automotive dealer", logo: logo("kathroo.png", "Kathroo Group", 383, 338) },
  { name: "Cemtac Cements", industry: "Construction materials", logo: logo("cemtac.svg", "Cemtac Cements", 1288, 429) },
  { name: "Ujala Cygnus", industry: "Healthcare", logo: logo("ujala-cygnus.png", "Ujala Cygnus Hospitals", 294, 75) },
  { name: "Amandeep BR Medicity", industry: "Healthcare", logo: logo("amandeep.png", "Amandeep Hospitals", 935, 213) },
];

/** Headline numbers from the CV, shown beside the timeline. */
export const highlights = [
  { value: "4", unit: "months", label: "from editor to Team Lead at Oasis Ascend" },
  { value: "32", unit: "reels", label: "delivered for Trending Minds in one month" },
  { value: "1", unit: "award", label: "Editing Virtuoso Award for creative growth" },
];
