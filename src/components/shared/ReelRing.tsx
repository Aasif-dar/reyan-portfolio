"use client";

import Image from "next/image";
import { useState } from "react";
import {
  animate,
  motion,
  useAnimationFrame,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Pause, Play } from "lucide-react";
import type { VideoItem } from "@/data/types";
import { isCloudinaryStill, posterSource } from "@/lib/poster";
import { EASE, STOP, clamp01, leg } from "@/lib/timeline";
import { useFilm } from "./Film";

/*
 * The reel's curved 3D ring (SPEC §3b), holding Reyan's featured reels:
 * - 10 cards, 36° apart, turning right → left, one card per 1.25 s.
 * - A flat (orthographic) ring: x = R·sin(angle). Scale falls off with angle
 *   (1 at the front, 0.66 at ±36°, 0.36 at ±72°, as measured in f_041) and
 *   each card turns to face outward, so its inner edge is taller.
 * - The reel's cards were 4:5 posters; reels are 9:16, so the cards are
 *   narrower and the radius is reduced to keep the reel's spacing.
 * - While the ring leaves (the push-down into Reels) it spins faster, as the
 *   reel accelerates into that transition.
 * Each card opens its reel in the full player. Focusing a card turns it to
 * the front and pauses the ring.
 */

const COUNT = 10;
const STEP_DEG = 360 / COUNT;
const CARD_H_CQH = 72;
const CARD_W_CQH = (CARD_H_CQH * 9) / 16;
const RADIUS_CQH = 72;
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

type ReelRingProps = {
  videos: VideoItem[];
  /** Turn the ring (the scene is on screen). */
  running: boolean;
  onOpen: (video: VideoItem) => void;
};

export function ReelRing({ videos, running, onOpen }: ReelRingProps) {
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

  /** Turn the ring the short way round until card `index` faces the front. */
  const bringToFront = (index: number) => {
    const current = turn.get();
    const target = current + wrap(-index * STEP_DEG - current);
    if (reducedMotion) turn.set(target);
    else animate(turn, target, { duration: 0.7, ease: EASE.outExpo });
  };

  return (
    <div
      className="absolute inset-0"
      data-stop={STOP.carousel}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <ul aria-label="Featured reels" className="absolute left-1/2" style={{ top: CENTRE_Y }}>
        {videos.slice(0, COUNT).map((video, index) => (
          <Card
            key={video.id}
            video={video}
            index={index}
            rotation={rotation}
            onOpen={onOpen}
            onFocus={() => bringToFront(index)}
          />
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
          {paused ? "Play the featured reels ring" : "Pause the featured reels ring"}
        </button>
      )}
    </div>
  );
}

function Card({
  video,
  index,
  rotation,
  onOpen,
  onFocus,
}: {
  video: VideoItem;
  index: number;
  rotation: MotionValue<number>;
  onOpen: (video: VideoItem) => void;
  onFocus: () => void;
}) {
  const angle = useTransform(rotation, (r) => wrap(index * STEP_DEG + r));
  const transform = useTransform(angle, (a) => {
    const x = RADIUS_CQH * Math.sin((a * Math.PI) / 180);
    return `translateX(calc(${x.toFixed(3)}*var(--h))) scale(${scaleAt(a).toFixed(4)}) perspective(calc(${PERSPECTIVE_CQH}*var(--h))) rotateY(${a.toFixed(2)}deg)`;
  });
  const zIndex = useTransform(angle, (a) => 200 - Math.round(Math.abs(a)));
  // Cards turning past the sides fade out behind the ring.
  const opacity = useTransform(angle, (a) => clamp01((100 - Math.abs(a)) / 20));
  const pointerEvents = useTransform(opacity, (o) => (o > 0.5 ? "auto" : "none"));
  const poster = posterSource(video, 480);

  return (
    // will-change: the scale changes every frame; without it Chrome re-rasterises all ten cards each frame.
    <motion.li
      className="absolute top-0 left-0 -translate-1/2 will-change-transform"
      style={{ width: `calc(${CARD_W_CQH}*var(--h))`, height: `calc(${CARD_H_CQH}*var(--h))`, transform, zIndex, opacity, pointerEvents }}
    >
      <button
        type="button"
        onClick={() => onOpen(video)}
        onFocus={onFocus}
        className="group relative block size-full overflow-hidden rounded-[calc(2.6*var(--h))] border-[length:calc(0.35*var(--h))] border-card-border bg-linear-160 from-card-glow to-black shadow-[0_0_calc(1.7*var(--h))_rgb(72_135_230/0.45)]"
      >
        <span className="sr-only">Play {video.title}</span>
        {poster && (
          <Image
            src={poster}
            unoptimized={isCloudinaryStill(poster)}
            alt=""
            fill
            // The ring is the next scene after the hero: load now, not as it scrolls in.
            loading="eager"
            sizes="(max-aspect-ratio: 4/5) 50vw, 24vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        )}
        {/* Title on hover or focus, over a soft shade. */}
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 to-transparent px-[calc(2*var(--h))] pt-[calc(8*var(--h))] pb-[calc(2*var(--h))] text-left text-[length:calc(2.6*var(--h))] font-medium text-white opacity-0 transition-opacity duration-(--dur-hover) group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          {video.title}
        </span>
      </button>
    </motion.li>
  );
}
