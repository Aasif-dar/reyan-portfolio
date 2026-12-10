"use client";

import { motion, type HTMLMotionProps } from "framer-motion";

type RevealProps = HTMLMotionProps<"div"> & {
  /** Seconds before the reveal starts (the reel staggers by 0.25–0.5s). */
  delay?: number;
  /** Seconds. The reel's fades take about 0.5s. */
  duration?: number;
  /** Optional rise in px. Dropped automatically under reduced motion. */
  y?: number;
};

/**
 * Fade-in on entering the viewport, matching the reel's "opacity 0 → 1,
 * out-cubic" reveals (SPEC §2, §6). It runs once per page view.
 */
export function Reveal({ delay = 0, duration = 0.5, y = 0, transition, ...props }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration, delay, ease: [0.33, 1, 0.68, 1], ...transition }}
      {...props}
    />
  );
}
