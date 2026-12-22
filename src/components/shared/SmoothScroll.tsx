"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { LenisOptions } from "lenis";
import { ReactLenis, type LenisRef } from "lenis/react";
import { cancelFrame, frame, MotionConfig, useReducedMotion, type FrameData } from "framer-motion";

const SMOOTH: LenisOptions = {
  lerp: 0.1,
  smoothWheel: true,
  autoRaf: false,
  // Lenis handles in-page anchor links (#featured, #reels …) itself.
  anchors: true,
};

// Reduced motion: native-feeling scroll and instant anchor jumps.
const REDUCED: LenisOptions = {
  smoothWheel: false,
  autoRaf: false,
  anchors: { immediate: true },
};

/**
 * Root scroll and motion policy.
 * - Lenis drives document scrolling (`root`, so it adds no wrapper element).
 * - `MotionConfig reducedMotion="user"` makes framer-motion drop transform and
 *   layout animations when the OS asks for reduced motion.
 * - Lenis ticks inside framer-motion's frame loop (not its own rAF), so each
 *   frame reads the scroll position before any transform is written. Two
 *   separate loops made every scrollTo force an extra layout pass: jank.
 * Lenis is always mounted and only its options change, so the server and
 * client trees match and there's no hydration mismatch.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const lenisRef = useRef<LenisRef>(null);

  useEffect(() => {
    const tick = ({ timestamp }: FrameData) => lenisRef.current?.lenis?.raf(timestamp);
    frame.update(tick, true);
    return () => cancelFrame(tick);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ReactLenis ref={lenisRef} root options={reduceMotion ? REDUCED : SMOOTH}>
        {children}
      </ReactLenis>
    </MotionConfig>
  );
}
