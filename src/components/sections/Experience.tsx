"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { Award } from "lucide-react";
import { site } from "@/data/site";
import type { Client } from "@/data/types";
import { experience, experienceFootnote, highlights } from "@/data/experience";
import { GradientHeading } from "@/components/shared/GradientHeading";
import { ClientsDeck } from "@/components/shared/ClientsDeck";
import { cn } from "@/lib/utils";

/*
 * Experience, from Reyan's CV. Left: a sticky column with the title and the
 * CV's headline numbers. Right: the roles as a timeline; a mint rail fills as
 * the visitor scrolls through it. Below: the clients, as flick cards.
 * Only transforms and opacity animate.
 */

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function Experience({ clients }: { clients: Client[] }) {
  const headingRef = useRef<HTMLDivElement>(null);
  const headingInView = useInView(headingRef, { once: true, amount: 0.6 });
  const listRef = useRef<HTMLOListElement>(null);
  const reducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 70%", "end 60%"] });
  const rail = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  const rise = (delay = 0) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 32 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.3 },
          transition: { duration: 0.9, delay, ease: EASE_OUT },
        };

  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="relative overflow-clip bg-background px-5 py-24 md:px-10 lg:px-[6vw] lg:py-36"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_35%_at_100%_0%,rgb(21_203_142/0.1),transparent_70%),radial-gradient(40%_30%_at_0%_60%,rgb(21_203_142/0.06),transparent_70%)]"
      />

      <div className="relative mx-auto grid max-w-[84rem] gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        {/* Sticky intro + highlights */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="mb-4 text-xs font-medium tracking-[0.22em] text-mint uppercase">Career</p>
          <div ref={headingRef}>
            <GradientHeading
              id="experience-title"
              as="h2"
              variant="sheen"
              squeeze={0.63}
              className={cn(
                "text-[clamp(4.5rem,11vw,9rem)]",
                headingInView ? "animate-sheen" : "[background-position:100%_0] motion-reduce:[background-position:0_0]",
              )}
            >
              {site.sections.experience.title}
            </GradientHeading>
          </div>
          <p className="mt-6 max-w-[34rem] text-base leading-relaxed text-white/65">
            {site.sections.experience.intro}
          </p>

          <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10">
            {highlights.map((item, i) => (
              <motion.div key={item.label} className="bg-background p-5 sm:p-6" {...rise(0.1 + i * 0.08)}>
                <dt className="sr-only">{item.label}</dt>
                <dd>
                  <span className="font-display text-5xl leading-none text-white sm:text-6xl">{item.value}</span>
                  <span className="ml-2 text-sm font-medium text-mint">{item.unit}</span>
                  <span className="mt-3 block text-sm leading-snug text-white/60">{item.label}</span>
                </dd>
              </motion.div>
            ))}
            <motion.div className="bg-background p-5 sm:p-6" {...rise(0.1 + highlights.length * 0.08)}>
              <dt className="sr-only">Brands served</dt>
              <dd>
                <span className="font-display text-5xl leading-none text-white sm:text-6xl">{clients.length}</span>
                <span className="ml-2 text-sm font-medium text-mint">brands</span>
                <span className="mt-3 block text-sm leading-snug text-white/60">
                  automotive, healthcare and more
                </span>
              </dd>
            </motion.div>
          </dl>
        </div>

        {/* Timeline */}
        <div className="relative">
          <span aria-hidden className="absolute top-2 bottom-2 left-[0.4375rem] w-px bg-white/10" />
          <motion.span
            aria-hidden
            className="absolute top-2 bottom-2 left-[0.4375rem] w-px origin-top bg-linear-to-b from-mint to-mint/30"
            style={{ scaleY: reducedMotion ? 1 : rail }}
          />

          <ol ref={listRef} className="space-y-6">
            {experience.map((item, i) => (
              <motion.li key={item.company} className="relative pl-10 sm:pl-12" {...rise(i * 0.06)}>
                <span
                  aria-hidden
                  className="absolute top-8 left-0 grid size-[0.9375rem] place-items-center rounded-full border border-mint/60 bg-background"
                >
                  <span className="size-1.5 rounded-full bg-mint" />
                </span>

                <article className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors duration-(--dur-state) hover:border-mint/30 hover:bg-white/[0.05] sm:p-8">
                  <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
                    <p className="text-sm font-medium tracking-[0.12em] text-mint uppercase tabular-nums">
                      {item.years}
                    </p>
                    <p className="text-sm text-white/55">{item.role}</p>
                  </header>
                  <h3 className="mt-4 font-display text-[clamp(2.5rem,5vw,4rem)] leading-[0.95] text-white uppercase">
                    {item.company}
                  </h3>
                  <div className="mt-5 space-y-3 text-base leading-relaxed text-white/70">
                    {item.summary.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                  {item.mark && (
                    <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-mint/10 px-3 py-1.5 text-sm text-mint">
                      <Award aria-hidden className="size-4" />
                      Editing Virtuoso Award
                    </p>
                  )}
                  <ul aria-label="Skills and clients" className="mt-6 flex flex-wrap gap-2">
                    {item.tags.map((tag) => (
                      <li
                        key={tag}
                        className="rounded-full border border-white/10 px-3 py-1 text-xs font-medium text-white/70"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                </article>
              </motion.li>
            ))}
          </ol>
          <p className="mt-6 pl-10 text-sm leading-relaxed text-white/50 sm:pl-12">{experienceFootnote}</p>
        </div>
      </div>

      {clients.length > 0 && (
        <div className="relative mx-auto mt-24 max-w-[84rem] md:mt-32">
          <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <h3 className="font-display text-[clamp(2.25rem,5vw,3.75rem)] leading-none text-white uppercase">
              Clients who liked my work
            </h3>
            <p className="text-sm text-white/55">Drag, tap or use the arrows to flick through.</p>
          </div>
          <ClientsDeck clients={clients} />
        </div>
      )}
    </section>
  );
}
