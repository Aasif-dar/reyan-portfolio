"use client";

import Image from "next/image";
import { useState } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Pause, Play } from "lucide-react";
import type { DesignPoster, Placeholder } from "@/data/types";
import { STOP, clamp01, leg } from "@/lib/timeline";
import { useFilm } from "./Film";

/*
 * The reel's curved poster ring (SPEC §3b), measured from f_041:
 * - 10 cards, 36° apart, turning right → left. The front card spans
 *   x 33.3–66.6%, y 19.2–89.3%. The ±1 cards sit at x ≈ 12–31% / 69–88% at
 *   0.66 scale, and the ±2 cards at the frame edges at 0.36 scale.
 * - The spread is a flat (orthographic) ring: x = R·sin(angle), with
 *   R = 86.2 cqh putting the ±1 centres at 21.5% / 78.5% W. Scale falls off
 *   with angle, and each card turns to face outward, so its inner edge is
 *   taller than its outer edge.
 * - Speed: one card per 1.25 s. While the ring leaves (the push-down into
 *   Reels) it spins faster, as the reel accelerates into that transition.
 */

const COUNT = 10;
const STEP_DEG = 360 / COUNT;
const RADIUS_CQH = 86.2;
const CARD_W_CQH = 59.2; // 33.3% of the frame width
const CARD_H_CQH = 70.1;
const CENTRE_Y = "54.25%";
const PERSPECTIVE_CQH = 200;
const DEG_PER_SECOND = STEP_DEG / 1.25;
const EXIT_SPIN_DEG = 4 * STEP_DEG;

/** Card scale by angle: 1 at the front, 0.66 at ±36°, 0.36 at ±72° (fitted). */
function scaleAt(angle: number): number {
  const a = Math.abs(angle);
  return Math.max(0, 1 - 0.01 * a + 1.543e-5 * a * a);
}

/** Angle in (−180°, 180°]. */
function wrap(angle: number): number {
  const a = ((angle % 360) + 360) % 360;
  return a > 180 ? a - 360 : a;
}

type PosterCarouselProps = {
  posters: Placeholder<DesignPoster>[];
  /** Turn the ring (the scene is on screen). */
  running: boolean;
};

export function PosterCarousel({ posters, running }: PosterCarouselProps) {
  const { progress, reducedMotion } = useFilm();
  const [paused, setPaused] = useState(false);
  const [focused, setFocused] = useState(false);

  const turn = useMotionValue(0);
  const exitSpin = useTransform(progress, (u) => -EXIT_SPIN_DEG * leg(u, STOP.carousel) ** 2);
  const rotation = useTransform(() => turn.get() + exitSpin.get());

  useAnimationFrame((_, delta) => {
    if (!running || paused || focused || reducedMotion) return;
    turn.set((turn.get() - (DEG_PER_SECOND * delta) / 1000) % 360);
  });

  return (
    <div
      className="absolute inset-0"
      data-stop={STOP.carousel}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <ul aria-label="Poster designs" className="absolute left-1/2" style={{ top: CENTRE_Y }}>
        {posters.slice(0, COUNT).map((poster, index) => (
          <Card key={poster.id} poster={poster} index={index} rotation={rotation} />
        ))}
      </ul>

      {/* Auto-rotation control (WAI): hidden like everything not in the reel, shown on keyboard focus. */}
      {!reducedMotion && (
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          className="sr-only inline-flex items-center gap-2 rounded-full bg-black/80 px-4 text-sm text-white focus-visible:not-sr-only focus-visible:absolute focus-visible:bottom-[3%] focus-visible:left-1/2 focus-visible:h-11 focus-visible:-translate-x-1/2"
        >
          {paused ? <Play aria-hidden className="size-4" /> : <Pause aria-hidden className="size-4" />}
          {paused ? "Play the poster carousel" : "Pause the poster carousel"}
        </button>
      )}
    </div>
  );
}

function Card({
  poster,
  index,
  rotation,
}: {
  poster: Placeholder<DesignPoster>;
  index: number;
  rotation: MotionValue<number>;
}) {
  const angle = useTransform(rotation, (r) => wrap(index * STEP_DEG + r));
  const transform = useTransform(angle, (a) => {
    const x = RADIUS_CQH * Math.sin((a * Math.PI) / 180);
    return `translateX(${x.toFixed(3)}cqh) scale(${scaleAt(a).toFixed(4)}) perspective(${PERSPECTIVE_CQH}cqh) rotateY(${a.toFixed(2)}deg)`;
  });
  const zIndex = useTransform(angle, (a) => 200 - Math.round(Math.abs(a)));
  // Cards turning past the sides fade out behind the ring.
  const opacity = useTransform(angle, (a) => clamp01((100 - Math.abs(a)) / 20));

  return (
    <motion.li
      className="absolute top-0 left-0 -translate-1/2 overflow-hidden rounded-[3.3cqh] border-[0.35cqh] border-card-border bg-linear-160 from-card-glow to-black shadow-[0_0_1.7cqh_rgb(72_135_230/0.45)]"
      style={{ width: `${CARD_W_CQH}cqh`, height: `${CARD_H_CQH}cqh`, transform, zIndex, opacity }}
    >
      {poster.placeholder ? (
        <span role="img" aria-label={`${poster.title} (coming soon)`} className="block size-full" />
      ) : (
        <Image
          src={poster.image.src}
          alt={poster.image.alt}
          fill
          sizes="34vw"
          className="object-cover"
        />
      )}
    </motion.li>
  );
}
