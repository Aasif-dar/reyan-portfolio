"use client";

import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { BrandIcon } from "./BrandIcon";

const AUTHOR = {
  name: "Asif Manzoor",
  site: "https://asif.oasisascend.com",
  links: [
    { brand: "instagram", label: "Instagram", href: "https://www.instagram.com/asif_dar5" },
    { brand: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/asifmanzoor2002" },
  ],
} as const;

/**
 * The site's credit line, at the very bottom of every page but the admin.
 * Kept small and muted so the developer's links don't read as Reyan's own.
 */
export function SiteCredit() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    // Bottom padding on phones keeps the line clear of the floating WhatsApp button.
    <footer className="border-t border-white/10 bg-black px-6 pt-6 pb-24 sm:pb-6">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-5 gap-y-3 text-sm text-white/55">
        <p>
          Created by{" "}
          <a
            href={AUTHOR.site}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-0.5 font-medium text-white/80 underline-offset-4 transition-colors duration-(--dur-hover) hover:text-mint hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
          >
            {AUTHOR.name}
            <span className="sr-only"> (portfolio, opens in a new tab)</span>
            <ArrowUpRight aria-hidden className="size-3.5 transition-transform duration-(--dur-hover) group-hover:-translate-y-px group-hover:translate-x-px" />
          </a>
        </p>
        <ul className="flex items-center gap-1" aria-label={`${AUTHOR.name} on social media`}>
          {AUTHOR.links.map((link) => (
            <li key={link.brand}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${AUTHOR.name} on ${link.label} (opens in a new tab)`}
                className="grid size-10 place-items-center rounded-full text-white/55 transition-colors duration-(--dur-hover) hover:bg-white/5 hover:text-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
              >
                <BrandIcon brand={link.brand} aria-hidden className="size-4" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
