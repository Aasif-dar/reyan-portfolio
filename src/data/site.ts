import type { ImageAsset, Placeholder } from "./types";

/**
 * Site-wide copy. Text and order follow the reel (reference/SPEC.md).
 * The reel shows another creator ("GAUTAM", @motionbygautam); every value
 * marked `placeholder` must be replaced with Reyan's real details.
 */

export type SectionId = "home" | "designs" | "reels" | "commercial" | "contact";

export type NavLink = { id: SectionId; label: string };

export type SiteConfig = {
  /** First name, shown in the hero exactly like the reel's single-word name. */
  name: string;
  fullName: string;
  /** Canonical origin used by metadata, sitemap and robots. */
  url: string;
  description: string;
  /** Last content update, ISO date. Static so prerendering stays deterministic. */
  updatedAt: string;
  nav: NavLink[];
  hero: {
    headline: string;
    greeting: string;
    /** Rendered in the display face, upper case. */
    displayName: string;
    role: string;
    /** Revealed one by one in a 2×2 grid, in this order. */
    skills: string[];
    photo: Placeholder<ImageAsset>;
  };
  sections: {
    designs: { title: string };
    reels: { title: string };
    commercial: { title: string };
  };
  cta: {
    titleLeft: string;
    titleRight: string;
    line: string;
    connector: string;
    handle: Placeholder<{ label: string; href: string }>;
    follow: string;
    photo: Placeholder<ImageAsset>;
  };
};

export const site: SiteConfig = {
  name: "Reyan",
  fullName: "Reyan Reyaz",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  description:
    "Reyan Reyaz is a video editor and motion designer: short-form reels, commercial edits, motion graphics and poster design.",
  updatedAt: "2026-12-10",
  nav: [
    { id: "home", label: "Home" },
    { id: "designs", label: "Designs" },
    { id: "reels", label: "Reels" },
    { id: "commercial", label: "Commercial" },
    { id: "contact", label: "Contact" },
  ],
  hero: {
    headline: "Portfolio",
    greeting: "Hello i’m",
    displayName: "Reyan",
    role: "Visual Designer",
    skills: ["Editing", "Designing", "Motion", "Branding"],
    photo: {
      placeholder: true,
      src: "/images/hero-cutout.png",
      alt: "Reyan, black-and-white portrait",
      width: 1000,
      height: 1400,
    },
  },
  sections: {
    designs: { title: "Designs" },
    reels: { title: "Reels Edits" },
    commercial: { title: "Commercial Editing" },
  },
  cta: {
    titleLeft: "Ready",
    titleRight: "To",
    line: "Upgrade Yourself",
    connector: "with",
    handle: {
      placeholder: true,
      label: "@reyan",
      href: "https://instagram.com/",
    },
    follow: "follow for more",
    photo: {
      placeholder: true,
      src: "/images/cta-cutout.png",
      alt: "Reyan with arms crossed, black-and-white portrait",
      width: 1000,
      height: 1400,
    },
  },
};
