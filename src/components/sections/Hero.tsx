"use client";

import Image from "next/image";
import { motion, useTransform } from "framer-motion";
import type { CSSProperties } from "react";
import { site } from "@/data/site";
import { GradientHeading } from "@/components/shared/GradientHeading";
import { build, crossfade, useArrived, useFilm } from "@/components/shared/Film";
import { EASE, STOP, distanceToStops, leg } from "@/lib/timeline";

/*
 * Scene 1: Hero (SPEC §2, settled frame f_024).
 * Positions are % of the 16:9 frame and sizes are % of its height (cqh). Text
 * boxes are trimmed to cap height, so `top` is the cap top measured in the reel.
 * Opening: PORTFOLIO rises letter by letter out of its baseline, then a wave of
 * light runs through it (see IntroWord). The rest builds with the reel's timings.
 * Leaving: pushed down out of the frame as FEATURED drops in (6.0–6.75 s).
 */

/**
 * Skills under VIDEO EDITOR: the two short ones share the first row (the reel's
 * columns), the two long ones get a row each. Cap tops, % of the frame.
 */
const SKILL_SLOTS = [
  { left: "66.9%", top: "79.4%" },
  { left: "79.8%", top: "79.4%" },
  { left: "66.9%", top: "85.6%" },
  { left: "66.9%", top: "91.8%" },
];
/** Tall screens: the same rows, raised clear of the Message button in the bottom corner. */
const TALL_SKILL_SLOTS = [
  "tall:left-[56%]! tall:top-[75.5%]!",
  "tall:left-[77%]! tall:top-[75.5%]!",
  "tall:left-[56%]! tall:top-[80%]!",
  "tall:left-[56%]! tall:top-[84.5%]!",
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
      // Drop the filter once it lands: a filtered element is repainted as its own surface.
      brighten ? { opacity: 1, filter: "brightness(1)", transitionEnd: { filter: "none" } } : { opacity: 1 },
      { delay, duration: brighten ? 1.25 : 0.5, ease: EASE.outCubic },
    );

  return (
    <motion.section
      aria-labelledby="hero-title"
      data-stop={STOP.hero}
      className="absolute inset-0 will-change-transform"
      style={{ y, opacity }}
    >
      <h1 id="hero-title" className="sr-only">
        {hero.headline}: {site.fullName}, {hero.role}
      </h1>

      <IntroWord text={hero.headline} play={arrived} reducedMotion={reducedMotion} />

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
            sizes="(max-aspect-ratio: 4/5) 120vw, 50vw"
            // Square-ish cut-out: anchored below the frame bottom (runs off it, like the reel), head at x ≈ 47%.
            // The fade hides where the photo is cut at the waist.
            // Tall screens: wider than the screen, standing behind the bottom of PORTFOLIO.
            className="absolute h-auto grayscale [mask-image:linear-gradient(to_bottom,black_78%,transparent)] tall:bottom-[14%]! tall:left-[-10%]! tall:w-[120%]!"
            style={{ left: "20.4%", bottom: "-6%", width: "50%" }}
          />
        </motion.div>
      )}

      <motion.p
        aria-hidden
        className="reel-text absolute text-(length:--fs-greeting) text-white tall:top-[69.5%]!"
        style={{ left: "5.1%", top: "66.2%" }}
        {...fadeIn(2.0)}
      >
        {hero.greeting}
      </motion.p>

      <motion.div aria-hidden className="absolute tall:top-[74%]!" style={{ left: "5.2%", top: "74.7%" }} {...fadeIn(2.75, true)}>
        <GradientHeading as="p" variant="hero-sm" squeeze={0.59} className="text-(length:--fs-name)">
          {hero.displayName}
        </GradientHeading>
      </motion.div>

      <motion.div aria-hidden className="absolute tall:left-[55.6%]! tall:top-[70%]!" style={{ left: "66.6%", top: "65.4%" }} {...fadeIn(3.5)}>
        <GradientHeading as="p" variant="hero-sm" squeeze={0.606} className="text-(length:--fs-role)">
          {hero.role}
        </GradientHeading>
      </motion.div>

      {/* Four skills, revealed one at a time (4.25–6.25 s). They don't cycle. */}
      <ul aria-label="Skills" role="list" className="contents">
        {hero.skills.slice(0, 4).map((skill, index) => (
          <motion.li
            key={skill}
            className={`reel-text absolute text-(length:--fs-skill) font-medium tracking-[-0.04em] text-white ${TALL_SKILL_SLOTS[index]}`}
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

/** Seconds before the first letter of PORTFOLIO starts to rise (the iris opens first). */
const INTRO_DELAY = 0.3;
const LETTER_STAGGER = 0.07;
const LETTER_RISE = 1.15;
/** The light wave starts once the last letter has nearly landed, and moves 0.06 s per letter. */
const WAVE_STEP = 0.06;

/** One letter's filter keyframe timing: sharpen while rising, then flash as the light wave passes. */
function letterTiming(index: number, count: number) {
  const start = INTRO_DELAY + index * LETTER_STAGGER;
  const sharp = start + LETTER_RISE * 0.6;
  const peak = INTRO_DELAY + (count - 1) * LETTER_STAGGER + 0.8 + index * WAVE_STEP;
  const end = peak + 0.5;
  const total = end - start;
  return { start, total, times: [0, (sharp - start) / total, (peak - start) / total, 1] };
}

/**
 * PORTFOLIO's opening. Each letter rises out of the baseline, from blurred to
 * sharp, one after another; the whole word settles from a slight zoom; then a
 * wave of light runs through the letters left to right. Every letter carries
 * the word's vertical gradient on its own cap-height box, so the split word
 * looks exactly like the whole one.
 */
function IntroWord({ text, play, reducedMotion }: { text: string; play: boolean; reducedMotion: boolean }) {
  const letters = Array.from(text);

  return (
    <motion.div
      aria-hidden
      className="absolute origin-[0%_100%] tall:top-[17%]!"
      style={{ left: "4.06%", top: "4.85%" }}
      {...build(play, reducedMotion, { scale: 1.06 }, { scale: 1 }, { delay: INTRO_DELAY, duration: 2.6, ease: EASE.outExpo })}
    >
      <p
        className="display-squeeze origin-left text-(length:--fs-portfolio)"
        style={{ "--display-squeeze": 0.59 } as CSSProperties}
      >
        {letters.map((letter, index) => {
          const timing = letterTiming(index, letters.length);
          return (
            // The mask clips only the bottom edge (the baseline): letters rise out of it.
            <span key={index} className="inline-block [clip-path:inset(-40%_-20%_0_-20%)]">
              <motion.span
                className="ink-hero ink-bevel inline-block [text-box:trim-both_cap_alphabetic]"
                initial={reducedMotion ? false : { y: "112%", opacity: 0, filter: "blur(1.2cqh) brightness(1)" }}
                animate={
                  play || reducedMotion
                    ? {
                        y: "0%",
                        opacity: 1,
                        filter: [
                          "blur(1.2cqh) brightness(1)",
                          "blur(0cqh) brightness(1)",
                          "blur(0cqh) brightness(1.75)",
                          "blur(0cqh) brightness(1)",
                        ],
                        transitionEnd: { filter: "none" },
                      }
                    : undefined
                }
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : {
                        y: { delay: timing.start, duration: LETTER_RISE, ease: EASE.outExpo },
                        opacity: { delay: timing.start, duration: 0.5, ease: EASE.outCubic },
                        filter: { delay: timing.start, duration: timing.total, times: timing.times, ease: "easeInOut" },
                      }
                }
              >
                {letter}
              </motion.span>
            </span>
          );
        })}
      </p>
    </motion.div>
  );
}
