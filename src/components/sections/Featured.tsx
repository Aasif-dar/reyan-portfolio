"use client";

import { motion, useTransform } from "framer-motion";
import { site } from "@/data/site";
import type { VideoItem } from "@/data/types";
import { GradientHeading } from "@/components/shared/GradientHeading";
import { ReelRing } from "@/components/shared/ReelRing";
import { crossfade, sweep, useArrived, useFilm, useInRange } from "@/components/shared/Film";
import { FEATURED_PAN, STOP, distanceToStops, leg } from "@/lib/timeline";
import { cn } from "@/lib/utils";

/*
 * Scene 2: Featured (the reel's DESIGNS scene, SPEC §3, frames f_028 and f_041),
 * showing Reyan's featured reels on the 3D ring. It covers two stops:
 * 1. FEATURED title. The scene dropped in from above, pushing the hero out
 *    through the bottom. The ring is already turning, peeking in at the top.
 * 2. Ring. The camera pans: everything moves down by 73% of the frame height,
 *    FEATURED leaves through the bottom and the ring arrives at centre.
 * Leaving: pushed down and faded as REELS drops in (12.75–13.5 s).
 */

export function Featured({ videos }: { videos: VideoItem[] }) {
  const { progress, reducedMotion, openVideo } = useFilm();
  const titleArrived = useArrived(STOP.featured);
  const ringOnScreen = useInRange(STOP.hero, STOP.reels);

  const y = useTransform(progress, (u) =>
    reducedMotion ? "0%" : `${(leg(u, STOP.hero) - 1 + leg(u, STOP.carousel)) * 100}%`,
  );
  const opacity = useTransform(progress, (u) =>
    reducedMotion ? crossfade(distanceToStops(u, STOP.featured, STOP.carousel)) : 1 - leg(u, STOP.carousel),
  );
  // Camera: at the title stop the world sits 73% higher; the pan brings it down.
  const camera = useTransform(progress, (u) => `${-FEATURED_PAN * (1 - leg(u, STOP.featured)) * 100}%`);

  const titleSweep = sweep(titleArrived, reducedMotion);

  return (
    <motion.section
      aria-labelledby="featured-title"
      data-stop={STOP.featured}
      className="absolute inset-0 will-change-transform"
      style={{ y, opacity }}
    >
      <motion.div className="absolute inset-0" style={{ y: camera }}>
        {/* Centred 3.4% left of the frame's centre, like DESIGNS in the reel. */}
        <div
          className="absolute -translate-x-1/2"
          style={{ left: "46.6%", top: `${30.4 + FEATURED_PAN * 100}%` }}
        >
          <GradientHeading
            id="featured-title"
            as="h2"
            variant="sheen"
            origin="center"
            squeeze={0.629}
            className={cn("text-(length:--fs-designs)", titleSweep.className)}
            style={titleSweep.style}
          >
            {site.sections.featured.title}
          </GradientHeading>
        </div>

        <ReelRing videos={videos} running={ringOnScreen} onOpen={openVideo} />
      </motion.div>
    </motion.section>
  );
}
