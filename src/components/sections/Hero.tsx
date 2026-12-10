"use client";

import Image from "next/image";
import { motion, useTransform } from "framer-motion";
import { site } from "@/data/site";
import { GradientHeading } from "@/components/shared/GradientHeading";
import { build, crossfade, useArrived, useFilm } from "@/components/shared/Film";
import { EASE, STOP, distanceToStops, leg } from "@/lib/timeline";

/*
 * Scene 1: Hero (SPEC §2, settled frame f_024).
 * Positions are % of the 16:9 frame and sizes are % of its height (cqh). Text
 * boxes are trimmed to cap height, so `top` is the cap top measured in the reel.
 * Leaving: pushed down out of the frame as DESIGNS drops in (6.0–6.75 s).
 */

/** Skills grid: two columns, baselines at 85.1% and 93.3% (cap tops 4.5% higher). */
const SKILL_SLOTS = [
  { left: "66.9%", top: "80.6%" },
  { left: "79.8%", top: "80.6%" },
  { left: "66.9%", top: "88.8%" },
  { left: "79.8%", top: "88.8%" },
];

export function Hero() {
  const { hero } = site;
  const { progress, reducedMotion } = useFilm();
  const arrived = useArrived(STOP.hero);

  const y = useTransform(progress, (u) => (reducedMotion ? "0%" : `${leg(u, STOP.hero) * 100}%`));
  const opacity = useTransform(progress, (u) =>
    reducedMotion ? crossfade(distanceToStops(u, STOP.hero)) : 1,
  );

  const fadeIn = (delay: number, brighten = false) =>
    build(
      arrived,
      reducedMotion,
      brighten ? { opacity: 0, filter: "brightness(0.3)" } : { opacity: 0 },
      brighten ? { opacity: 1, filter: "brightness(1)" } : { opacity: 1 },
      { delay, duration: brighten ? 1.25 : 0.5, ease: EASE.outCubic },
    );

  return (
    <motion.section
      aria-labelledby="hero-title"
      data-stop={STOP.hero}
      className="absolute inset-0"
      style={{ y, opacity }}
    >
      <h1 id="hero-title" className="sr-only">
        {hero.headline}: {site.fullName}, {hero.role}
      </h1>

      {/* PORTFOLIO fades in place while brightening from dark green (0.75–2.0 s). */}
      <motion.div aria-hidden className="absolute" style={{ left: "4.06%", top: "4.85%" }} {...fadeIn(0.75, true)}>
        <GradientHeading as="p" variant="hero" squeeze={0.59} className="text-(length:--fs-portfolio)">
          {hero.headline}
        </GradientHeading>
      </motion.div>

      {/* Cut-out photo: rises from below the frame (0.25–0.75 s), then drifts up to rest by 6 s. */}
      {!hero.photo.placeholder && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          {...build(
            arrived,
            reducedMotion,
            { y: "85.6%" },
            { y: ["85.6%", "8.4%", "0%"] },
            { delay: 0.25, duration: 5.75, times: [0, 0.087, 1], ease: [EASE.outExpo, EASE.outCubic] },
          )}
        >
          <Image
            src={hero.photo.src}
            alt=""
            width={hero.photo.width}
            height={hero.photo.height}
            priority
            sizes="34vw"
            className="absolute h-auto grayscale"
            style={{ left: "31.6%", top: "14.4%", width: "33.2%" }}
          />
        </motion.div>
      )}

      <motion.p
        aria-hidden
        className="reel-text absolute text-(length:--fs-greeting) text-white"
        style={{ left: "5.1%", top: "66.2%" }}
        {...fadeIn(2.0)}
      >
        {hero.greeting}
      </motion.p>

      <motion.div aria-hidden className="absolute" style={{ left: "5.2%", top: "74.7%" }} {...fadeIn(2.75, true)}>
        <GradientHeading as="p" variant="hero-sm" squeeze={0.59} className="text-(length:--fs-name)">
          {hero.displayName}
        </GradientHeading>
      </motion.div>

      <motion.div aria-hidden className="absolute" style={{ left: "66.6%", top: "65.4%" }} {...fadeIn(3.5)}>
        <GradientHeading as="p" variant="hero-sm" squeeze={0.606} className="text-(length:--fs-role)">
          {hero.role}
        </GradientHeading>
      </motion.div>

      {/* Four skills, revealed one at a time (4.25–6.25 s). They don't cycle. */}
      <ul aria-label="Skills" role="list" className="contents">
        {hero.skills.slice(0, 4).map((skill, index) => (
          <motion.li
            key={skill}
            className="reel-text absolute text-(length:--fs-skill) font-medium tracking-[-0.04em] text-white"
            style={SKILL_SLOTS[index]}
            {...fadeIn(4.25 + index * 0.5)}
          >
            <span aria-hidden>•</span>
            {skill}
          </motion.li>
        ))}
      </ul>
    </motion.section>
  );
}
