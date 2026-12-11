"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";
import { site } from "@/data/site";
import { clients, experience, experienceFootnote } from "@/data/experience";
import { GradientHeading } from "@/components/shared/GradientHeading";
import { ExperienceLedger } from "@/components/ui/experience-ledger";
import { cn } from "@/lib/utils";
import { ClientsDeck } from "@/components/shared/ClientsDeck";

/*
 * Experience: a ledger of Reyan's roles (from his CV). Each employer is a huge
 * Anton wordmark; pointing at a row blooms a green pigment wash behind it, and
 * a row opens in place for the story and skills. Below it, a flick-cards deck
 * of the clients named in the CV (names only, no logos).
 */

/** Pigment for the wash: [core, body, edge], from the site's greens. */
const PIGMENT: [string, string, string] = ["#0b7350", "#15cb8e", "#4cffc4"];

export function Experience() {
  const headingRef = useRef<HTMLDivElement>(null);
  const headingInView = useInView(headingRef, { once: true, amount: 0.6 });

  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="relative overflow-clip bg-background px-5 py-24 md:px-10 lg:px-[6vw] lg:py-36"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_35%_at_100%_0%,rgb(21_203_142/0.1),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-[84rem]">
        <header className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
          <div ref={headingRef}>
            <GradientHeading
              id="experience-title"
              as="h2"
              variant="sheen"
              squeeze={0.63}
              className={cn(
                "text-[clamp(4.5rem,13vw,10rem)]",
                headingInView ? "animate-sheen" : "[background-position:100%_0] motion-reduce:[background-position:0_0]",
              )}
            >
              {site.sections.experience.title}
            </GradientHeading>
          </div>
          <p className="max-w-[26rem] text-base leading-relaxed text-white/65">{site.sections.experience.intro}</p>
        </header>

        <ExperienceLedger items={experience} colors={PIGMENT} tagsLabel="Skills and clients" />

        <p className="mt-6 max-w-[60ch] text-sm leading-relaxed text-white/55">{experienceFootnote}</p>

        <div className="mt-20 md:mt-28">
          <h3 className="mb-6 text-xs font-medium tracking-[0.18em] text-white/55 uppercase">Clients who liked my work</h3>
          <ClientsDeck clients={clients} />
        </div>
      </div>
    </section>
  );
}
