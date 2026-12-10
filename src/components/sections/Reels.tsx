"use client";

import { motion, useTransform } from "framer-motion";
import { site } from "@/data/site";
import { featuredReels } from "@/data/reels";
import { GradientHeading } from "@/components/shared/GradientHeading";
import { VideoCard } from "@/components/shared/VideoCard";
import { crossfade, sweep, useArrived, useFilm, useInRange } from "@/components/shared/Film";
import { STOP, distanceToStops, leg } from "@/lib/timeline";
import { cn } from "@/lib/utils";

/*
 * Scene 3: Reels (SPEC §4, frame f_061).
 * Entering: the whole scene drops in from above (videos first), fading from
 * 30% to full. Leaving: pushed left as COMMERCIAL enters from the right.
 * The three videos play muted on a loop while the scene is on screen.
 */

/** Left edges of the three 9:16 frames, % of the frame width. */
const SLOTS = ["11.3%", "39.8%", "68.8%"];

export function Reels() {
  const { progress, reducedMotion, openVideo } = useFilm();
  const arrived = useArrived(STOP.reels);
  const onScreen = useInRange(STOP.reels - 0.98, STOP.reels + 0.98);

  const x = useTransform(progress, (u) => (reducedMotion ? "0%" : `${-leg(u, STOP.reels) * 100}%`));
  const y = useTransform(progress, (u) => (reducedMotion ? "0%" : `${(leg(u, STOP.carousel) - 1) * 100}%`));
  const opacity = useTransform(progress, (u) =>
    reducedMotion ? crossfade(distanceToStops(u, STOP.reels)) : 0.3 + 0.7 * leg(u, STOP.carousel),
  );

  const titleSweep = sweep(arrived, reducedMotion);

  return (
    <motion.section
      aria-labelledby="reels-title"
      data-stop={STOP.reels}
      className="absolute inset-0"
      style={{ x, y, opacity }}
    >
      <div className="absolute" style={{ left: "29.9%", top: "3.4%" }}>
        <GradientHeading
          id="reels-title"
          as="h2"
          variant="sheen"
          squeeze={0.612}
          className={cn("text-(length:--fs-reels-title)", titleSweep.className)}
          style={titleSweep.style}
        >
          {site.sections.reels.title}
        </GradientHeading>
      </div>

      {featuredReels.map((video, index) => (
        <VideoCard
          key={video.id}
          video={video}
          playing={onScreen && !reducedMotion}
          onOpen={openVideo}
          style={{ left: SLOTS[index], top: "27.2%", width: "20.3%" }}
        />
      ))}
    </motion.section>
  );
}
