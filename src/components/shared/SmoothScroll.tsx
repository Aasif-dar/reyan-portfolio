"use client";

import type { ReactNode } from "react";
import type { LenisOptions } from "lenis";
import { ReactLenis } from "lenis/react";
import { MotionConfig, useReducedMotion } from "framer-motion";

const SMOOTH: LenisOptions = {
  lerp: 0.1,
  smoothWheel: true,
  // Lenis handles in-page anchor links (#featured, #reels …) itself.
  anchors: true,
};

// Reduced motion: native-feeling scroll and instant anchor jumps.
const REDUCED: LenisOptions = {
  smoothWheel: false,
  anchors: { immediate: true },
};

/**
 * Root scroll and motion policy.
 * - Lenis drives document scrolling (`root`, so it adds no wrapper element).
 * - `MotionConfig reducedMotion="user"` makes framer-motion drop transform and
 *   layout animations when the OS asks for reduced motion.
 * Lenis is always mounted and only its options change, so the server and
 * client trees match and there's no hydration mismatch.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <ReactLenis root options={reduceMotion ? REDUCED : SMOOTH}>
        {children}
      </ReactLenis>
    </MotionConfig>
  );
}
