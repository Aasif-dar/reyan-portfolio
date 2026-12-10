"use client";

import { motion, useTransform } from "framer-motion";
import { site } from "@/data/site";
import { designs } from "@/data/designs";
import { GradientHeading } from "@/components/shared/GradientHeading";
import { PosterCarousel } from "@/components/shared/PosterCarousel";
import { crossfade, sweep, useArrived, useFilm, useInRange } from "@/components/shared/Film";
import { DESIGNS_PAN, STOP, distanceToStops, leg } from "@/lib/timeline";
import { cn } from "@/lib/utils";

/*
 * Scene 2: Designs (SPEC §3, frames f_028 and f_041). It covers two stops:
 * 1. DESIGNS title. The scene dropped in from above, pushing the hero out
 *    through the bottom. The ring is already turning, peeking in at the top.
 * 2. Carousel. The camera pans: everything moves down by 73% of the frame
 *    height, DESIGNS leaves through the bottom and the ring arrives at centre.
 * Leaving: pushed down and faded as REELS drops in (12.75–13.5 s).
 */

export function Designs() {
  const { progress, reducedMotion } = useFilm();
  const titleArrived = useArrived(STOP.designs);
  const ringOnScreen = useInRange(STOP.hero, STOP.reels);

  const y = useTransform(progress, (u) =>
    reducedMotion ? "0%" : `${(leg(u, STOP.hero) - 1 + leg(u, STOP.carousel)) * 100}%`,
  );
  const opacity = useTransform(progress, (u) =>
    reducedMotion ? crossfade(distanceToStops(u, STOP.designs, STOP.carousel)) : 1 - leg(u, STOP.carousel),
  );
  // Camera: at the title stop the world sits 73% higher; the pan brings it down.
  const camera = useTransform(progress, (u) => `${-DESIGNS_PAN * (1 - leg(u, STOP.designs)) * 100}%`);

  const titleSweep = sweep(titleArrived, reducedMotion);

  return (
    <motion.section
      aria-labelledby="designs-title"
      data-stop={STOP.designs}
      className="absolute inset-0"
      style={{ y, opacity }}
    >
      <motion.div className="absolute inset-0" style={{ y: camera }}>
        <div className="absolute" style={{ left: "18%", top: `${30.4 + DESIGNS_PAN * 100}%` }}>
          <GradientHeading
            id="designs-title"
            as="h2"
            variant="sheen"
            squeeze={0.629}
            className={cn("text-(length:--fs-designs)", titleSweep.className)}
            style={titleSweep.style}
          >
            {site.sections.designs.title}
          </GradientHeading>
        </div>

        <PosterCarousel posters={designs} running={ringOnScreen} />
      </motion.div>
    </motion.section>
  );
}
