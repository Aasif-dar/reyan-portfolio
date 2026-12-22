"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/data/site";
import { TOOL_NAMES, services, type Service } from "@/data/services";
import { useReducedMotionPreference } from "@/components/shared/Film";
import { ParticleField, type ParticleShape } from "@/components/shared/ParticleField";
import { clamp01 } from "@/lib/timeline";

/*
 * Services, laid out like the reference GIF the client supplied, in the
 * site's green:
 * - The section pins for a while and the scroll steps through the services.
 * - Left: a glowing particle cloud. It starts as a sphere and morphs into each
 *   service's shape as that service becomes active.
 * - Right: "My Services" and a short intro, over a row of cards. The active
 *   card is filled green and shows the details (summary, what's included,
 *   tools); the next cards wait in dark, numbered. Each step slides the row
 *   one card to the left and fades out the card that has passed.
 * Every card's text is in the page from the start, so nothing depends on
 * scrolling to be read.
 */

/** Scroll distance per service, in viewport heights. */
const STEP_VH = 75;
const SHAPES: ParticleShape[] = ["sphere", ...services.map((service) => service.shape)];

/** Hold each step for a while: the move happens in the middle 70% of each viewport of scroll. */
function dwell(step: number): number {
  const whole = Math.floor(step);
  const t = clamp01((step - whole - 0.15) / 0.7);
  return whole + t * t * (3 - 2 * t);
}

export function Services() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotionPreference();
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });

  // 0 = intro (sphere), k = service k active (1-based).
  const step = useTransform(scrollYProgress, (p) => {
    const raw = p * services.length;
    return reducedMotion ? Math.round(raw) : dwell(raw);
  });
  const intro = useTransform(step, (s) => clamp01(s));
  const headingY = useTransform(intro, (t) => `${(1 - t) * 2.5}rem`);
  const rowY = useTransform(intro, (t) => `${(1 - t) * 4}rem`);
  const rowX = useTransform(step, (s) => `calc(${-Math.max(0, s - 1)} * (var(--card-w) + var(--card-gap)))`);

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-labelledby="services-title"
      className="relative"
      style={{ height: `calc(100svh + ${services.length * STEP_VH}svh)` }}
    >
      <div
        className="sticky top-0 flex h-svh flex-col overflow-clip bg-black [--card-gap:1rem] [--card-h:min(calc(var(--card-w)*1.22),44svh)] [--card-w:min(74vw,17rem)] lg:grid lg:grid-cols-[minmax(0,40%)_minmax(0,1fr)] lg:[--card-gap:1.25rem] lg:[--card-h:min(calc(var(--card-w)*1.22),56svh)] lg:[--card-w:clamp(15rem,20vw,21rem)]"
      >
        {/* Ambient glow from the top-left corner, as in the reference. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_45%_at_0%_0%,rgb(21_203_142/0.16),transparent_70%),radial-gradient(40%_40%_at_100%_100%,rgb(21_203_142/0.06),transparent_70%)]"
        />

        {/* Particle cloud, with its halo */}
        <div className="relative order-2 h-[28svh] shrink-0 lg:order-none lg:h-full">
          <div
            aria-hidden
            className="absolute top-1/2 left-1/2 aspect-square h-[150%] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(21_203_142/0.32),rgb(21_203_142/0.1)_45%,transparent_72%)] lg:h-[78%]"
          />
          <ParticleField shapes={SHAPES} morph={step} reducedMotion={reducedMotion} className="relative" />
        </div>

        {/* Heading, intro and the card row */}
        <div className="relative order-1 flex min-w-0 flex-col px-5 pt-16 lg:order-none lg:justify-center lg:px-0 lg:pt-0">
          <motion.div
            style={{ y: headingY }}
            className="flex flex-col gap-2 lg:flex-row lg:items-start lg:justify-between lg:gap-8 lg:pr-[6vw]"
          >
            <h2 id="services-title" className="text-[1.75rem] leading-none font-semibold tracking-[-0.03em] text-white lg:text-[clamp(1.75rem,2.4vw,2.5rem)]">
              {site.sections.services.title}
            </h2>
            <p className="max-w-[24rem] text-sm leading-relaxed text-white/65 lg:text-[0.9375rem]">
              {site.sections.services.intro}
            </p>
          </motion.div>

          <motion.ol
            aria-label="Services"
            style={{ x: rowX, y: rowY, opacity: intro }}
            className="mt-5 flex gap-(--card-gap) will-change-transform lg:mt-10"
          >
            {services.map((service, index) => (
              <ServiceCard key={service.id} service={service} index={index} step={step} />
            ))}
          </motion.ol>
        </div>

        {/* Below the cards on phones */}
        <div className="order-3 h-[2svh] lg:hidden" />
      </div>
    </section>
  );
}

function ServiceCard({ service, index, step }: { service: Service; index: number; step: MotionValue<number> }) {
  /** How active this card is: 1 when it's the active card, 0 one step away. */
  const active = useTransform(step, (s) => clamp01(1 - Math.abs(s - 1 - index)));
  /** How far the row has moved past this card (0–1). */
  const passed = useTransform(step, (s) => clamp01(s - 1 - index));
  const waiting = useTransform(active, (a) => 1 - a);
  const opacity = useTransform(passed, (p) => 1 - p);
  const scale = useTransform(passed, (p) => 1 - p * 0.08);
  const detailsY = useTransform(active, (a) => `${(1 - a) * 0.75}rem`);
  const number = String(index + 1).padStart(2, "0");

  return (
    <motion.li
      style={{ opacity, scale }}
      className="relative h-(--card-h) w-(--card-w) shrink-0 origin-right will-change-[transform,opacity]"
    >
      <article className="relative flex size-full flex-col overflow-hidden rounded-[1.25rem] border border-white/8 bg-[linear-gradient(165deg,#0c1312,#050807_60%)] p-5 text-white">
        {/* Filled green when active */}
        <motion.div
          aria-hidden
          style={{ opacity: active }}
          className="absolute inset-0 bg-[radial-gradient(90%_60%_at_100%_0%,rgb(76_255_196/0.24),transparent_70%),linear-gradient(170deg,#0e7d59,#09553e)] will-change-[opacity]"
        />
        {/* Dot screen fading into the bottom-right corner */}
        <div
          aria-hidden
          className="absolute right-0 bottom-0 size-3/4 bg-[radial-gradient(circle,rgb(255_255_255/0.16)_1px,transparent_1.6px)] bg-size-[9px_9px] mask-[radial-gradient(circle_at_100%_100%,black,transparent_72%)]"
        />

        <div className="relative flex items-start justify-between gap-3">
          <div className="relative min-h-6">
            <motion.span aria-hidden style={{ opacity: waiting }} className="block text-sm font-medium text-white/80 tabular-nums">
              {number}
            </motion.span>
            <motion.h3
              style={{ opacity: active }}
              className="absolute top-0 left-0 w-max max-w-[calc(var(--card-w)-5rem)] text-lg leading-tight font-semibold tracking-[-0.02em]"
            >
              <span className="sr-only">{number}. </span>
              {service.title}
            </motion.h3>
          </div>
          <ArrowUpRight aria-hidden className="size-5 shrink-0 text-white/70" />
        </div>

        <motion.div style={{ opacity: active, y: detailsY }} className="relative mt-auto flex flex-col gap-4 pt-4">
          <p className="text-[0.8125rem] leading-relaxed text-white/90">{service.summary}</p>
          <div className="grid grid-cols-[1fr_auto] gap-4">
            <div>
              <p className="mb-1.5 text-[0.6875rem] font-medium tracking-[0.08em] text-white/60 uppercase">Services</p>
              <ul className="space-y-0.5 text-xs leading-snug text-white/90">
                {service.includes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-1.5 text-[0.6875rem] font-medium tracking-[0.08em] text-white/60 uppercase">Tools</p>
              <ul className="grid grid-cols-2 gap-1">
                {service.tools.map((tool) => (
                  <li
                    key={tool}
                    title={TOOL_NAMES[tool]}
                    className="grid size-7 place-items-center rounded-md border border-white/20 bg-white/10 text-[0.625rem] font-semibold"
                  >
                    <span aria-hidden>{tool}</span>
                    <span className="sr-only">{TOOL_NAMES[tool]}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Waiting cards show their title at the bottom */}
        <motion.p
          aria-hidden
          style={{ opacity: waiting }}
          className="absolute bottom-5 left-5 text-sm font-medium tracking-[-0.01em] text-white/90"
        >
          {service.title}
        </motion.p>
      </article>
    </motion.li>
  );
}
