import type { ImageAsset, Placeholder } from "./types";

/**
 * Site-wide copy. The opening scenes follow the reel (reference/SPEC.md); the
 * rest comes from Reyan's CV. Every value marked `placeholder` must be
 * replaced with Reyan's real details.
 */

export type SectionId = "home" | "featured" | "reels" | "commercial" | "services" | "experience" | "contact";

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
    /** Revealed one by one in a 2×2 grid, in this order. Keep each to one short word. */
    skills: string[];
    photo: Placeholder<ImageAsset>;
  };
  sections: {
    featured: { title: string };
    reels: { title: string; allLabel: string; pageIntro: string };
    commercial: { title: string; allLabel: string; pageIntro: string };
    services: { title: string; intro: string };
    experience: { title: string; intro: string };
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
    "Reyan Reyaz is a video editor: short-form reels, commercial edits, motion graphics and colour grading for brands including Volkswagen, Jeep and Citroën.",
  updatedAt: "2026-12-11",
  nav: [
    { id: "home", label: "Home" },
    { id: "featured", label: "Featured" },
    { id: "reels", label: "Reels" },
    { id: "commercial", label: "Commercial" },
    { id: "services", label: "Services" },
    { id: "experience", label: "Experience" },
    { id: "contact", label: "Contact" },
  ],
  hero: {
    headline: "Portfolio",
    greeting: "Hello i’m",
    displayName: "Reyan",
    role: "Video Editor",
    skills: ["Editing", "Motion", "Grading", "Sound"],
    photo: {
      placeholder: true,
      src: "/images/hero-cutout.png",
      alt: "Reyan, black-and-white portrait",
      width: 1000,
      height: 1400,
    },
  },
  sections: {
    featured: { title: "Featured" },
    reels: {
      title: "Reels Edits",
      allLabel: "View all reels",
      pageIntro: "Short-form edits for brands and creators. Tap any reel to watch it with sound.",
    },
    commercial: {
      title: "Commercial Editing",
      allLabel: "View all commercials",
      pageIntro: "Brand films, showreels and event edits. Tap any film to watch it with sound.",
    },
    services: {
      title: "My Services",
      intro:
        "From the first cut to the final grade, I edit videos that grab attention, build interest and turn viewers into customers.",
    },
    experience: {
      title: "Experience",
      intro:
        "A year of professional editing: short-form content, motion graphics and commercial video for brands and agencies.",
    },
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
