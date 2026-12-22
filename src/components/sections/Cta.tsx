"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { site } from "@/data/site";
import { social } from "@/data/social";
import { BrandIcon } from "@/components/shared/BrandIcon";
import { GradientHeading } from "@/components/shared/GradientHeading";
import { build, useReducedMotionPreference } from "@/components/shared/Film";
import { EASE } from "@/lib/timeline";

/*
 * Closing scene: CTA (SPEC §6, frame f_121), on its own 16:9 stage at the end
 * of the page. It builds with the reel's timings (t = 0 is 24.5 s in the reel)
 * once most of the frame is on screen.
 * Layers, back to front: READY and TO, the ring, the photo, the text lines.
 */

export function Cta() {
  const sectionRef = useRef<HTMLElement>(null);
  const arrived = useInView(sectionRef, { once: true, amount: 0.6 });
  const reducedMotion = useReducedMotionPreference();

  return (
    <section ref={sectionRef} id="contact" aria-labelledby="cta-title" className="stage-section">
      <div className="stage">
        <div aria-hidden className="stage-backdrop" />
        <div aria-hidden className="stage-disc" />
        {/* Remount when the preference resolves, so builds start in their final state. */}
        <CtaFrame key={reducedMotion ? "reduced" : "full"} arrived={arrived} reducedMotion={reducedMotion} />
      </div>
    </section>
  );
}

function CtaFrame({ arrived, reducedMotion }: { arrived: boolean; reducedMotion: boolean }) {
  const { cta } = site;

  const fade = (delay: number, duration = 0.4) =>
    build(arrived, reducedMotion, { opacity: 0 }, { opacity: 1 }, { delay, duration, ease: EASE.outCubic });
  const pop = (delay: number) =>
    build(arrived, reducedMotion, { scale: 0 }, { scale: 1 }, { delay, duration: 0.5, ease: EASE.outBack });

  const [upgrade, ...rest] = cta.line.split(" ");
  const followWords = cta.follow.split(" ");

  return (
    <div className="absolute inset-0 overflow-clip">
      <h2 id="cta-title" className="sr-only">
        {cta.titleLeft} to {cta.line.toLowerCase()}? Follow {cta.handle.label} for more.
      </h2>

      {/* READY: appears in under 0.25 s, a fast fade with a slight drop. The band is parked (static). */}
      <motion.div
        aria-hidden
        className="absolute inset-0"
        {...build(arrived, reducedMotion, { opacity: 0, y: "-3%" }, { opacity: 1, y: "0%" }, { duration: 0.25, ease: EASE.outExpo })}
      >
        <GradientHeading
          as="span"
          variant="sheen"
          squeeze={0.627}
          className="absolute text-(length:--fs-ready) [--sheen-pos:37%]"
          style={{ left: "4.5%", top: "4.4%" }}
        >
          {cta.titleLeft}
        </GradientHeading>
      </motion.div>

      <motion.div aria-hidden className="absolute" style={{ left: "74%", top: "5.9%" }} {...fade(0.25)}>
        {/* TO is squeezed less than READY in the reel: its letters are visibly wider. */}
        <GradientHeading as="span" variant="sheen" squeeze={0.726} className="text-(length:--fs-to) [--sheen-pos:37%]">
          {cta.titleRight}
        </GradientHeading>
      </motion.div>

      {/* Ring: a green disc grows behind the head, then the white disc inside it (27.0–27.75 s). */}
      <motion.div
        aria-hidden
        className="absolute aspect-square w-[42.2cqh] rounded-full bg-cta-ring"
        style={{ left: "calc(62.5% - 21.1cqh)", top: "calc(29.6% - 21.1cqh)" }}
        {...pop(2.5)}
      />
      <motion.div
        aria-hidden
        className="absolute aspect-square w-[28.8cqh] rounded-full bg-white"
        style={{ left: "calc(62.5% - 14.4cqh)", top: "calc(29.6% - 14.4cqh)" }}
        {...pop(2.75)}
      />

      {/* Cut-out photo: rises from below (26.25–27.0 s). */}
      {!cta.photo.placeholder && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          {...build(
            arrived,
            reducedMotion,
            { y: "46.4%" },
            { y: ["46.4%", "17.5%", "0%"] },
            { delay: 1.75, duration: 0.75, ease: EASE.outExpo },
          )}
        >
          <Image
            src={cta.photo.src}
            alt=""
            width={cta.photo.width}
            height={cta.photo.height}
            sizes="40vw"
            className="absolute h-auto grayscale drop-shadow-[1.5cqh_1cqh_2cqh_rgb(0_0_0/0.35)]"
            style={{ left: "36%", top: "11.1%", width: "40%" }}
          />
        </motion.div>
      )}

      <p aria-hidden className="reel-text absolute text-(length:--fs-cta-line) text-white" style={{ left: "4.9%", top: "57.85%" }}>
        <motion.span {...fade(1.0)}>{upgrade}</motion.span> <motion.span {...fade(1.25)}>{rest.join(" ")}</motion.span>
      </p>

      <motion.p
        aria-hidden
        className="reel-text absolute text-(length:--fs-cta-with) text-white"
        style={{ left: "80.5%", top: "59.65%" }}
        {...fade(1.5, 0.25)}
      >
        {cta.connector}
      </motion.p>

      <motion.a
        href={cta.handle.href}
        target="_blank"
        rel="noopener noreferrer"
        className="reel-text absolute text-(length:--fs-handle) font-medium tracking-[-0.04em] text-mint underline-offset-[0.2em] hover:underline"
        style={{ left: "5.2%", top: "76.1%" }}
        {...fade(2.25, 0.25)}
      >
        {cta.handle.label}
        <span className="sr-only"> on Instagram (opens in a new tab)</span>
      </motion.a>

      {social.length > 0 && (
        <motion.ul
          aria-label="Contact Reyan"
          className="absolute flex gap-[1.6cqh]"
          style={{ left: "5.2%", top: "88.5%" }}
          {...fade(3.1, 0.3)}
        >
          {social.map((link) => (
            <li key={link.brand}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${link.label}: ${link.handle} (opens in a new tab)`}
                className="grid size-[max(2.75rem,6.4cqh)] place-items-center rounded-full border border-white/20 text-white transition-colors duration-(--dur-hover) hover:border-mint hover:bg-mint hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"
              >
                <BrandIcon brand={link.brand} className="size-[45%]" />
              </a>
            </li>
          ))}
        </motion.ul>
      )}

      <p aria-hidden className="reel-text absolute text-(length:--fs-follow) font-medium tracking-[-0.04em] text-mint" style={{ left: "77.3%", top: "76.85%" }}>
        {followWords.map((word, index) => (
          <motion.span key={word} {...fade(2.75 + index * 0.15, 0.25)}>
            {word}
            {index < followWords.length - 1 ? " " : ""}
          </motion.span>
        ))}
      </p>
    </div>
  );
}
