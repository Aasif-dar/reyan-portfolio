"use client";

import { motion, useTransform } from "framer-motion";
import { site } from "@/data/site";
import { commercials } from "@/data/commercials";
import { GradientHeading } from "@/components/shared/GradientHeading";
import { VideoCard } from "@/components/shared/VideoCard";
import { crossfade, sweep, useArrived, useFilm, useInRange } from "@/components/shared/Film";
import { STOP, clamp01, distanceToStops, leg } from "@/lib/timeline";
import { cn } from "@/lib/utils";

/*
 * Scene 4: Commercial (SPEC §5, frame f_085).
 * Entering: pushed in from the right as REELS leaves left (17.75–18.25 s).
 * Leaving: the whole scene fades to the empty background (23.0–24.0 s), over
 * the first half of the scroll to the CTA.
 */

/** Left edges of the two 16:9 frames, % of the frame width. */
const SLOTS = ["7.8%", "52.4%"];

export function Commercial() {
  const { progress, reducedMotion, openVideo } = useFilm();
  const arrived = useArrived(STOP.commercial);
  const onScreen = useInRange(STOP.reels + 0.02, STOP.commercial + 0.5);

  const x = useTransform(progress, (u) => (reducedMotion ? "0%" : `${(1 - leg(u, STOP.reels)) * 100}%`));
  const opacity = useTransform(progress, (u) =>
    reducedMotion
      ? crossfade(distanceToStops(u, STOP.commercial))
      : 1 - clamp01((u - STOP.commercial) / 0.5),
  );

  const titleSweep = sweep(arrived, reducedMotion);

  return (
    <motion.section
      aria-labelledby="commercial-title"
      data-stop={STOP.commercial}
      className="absolute inset-0"
      style={{ x, opacity }}
    >
      <div className="absolute" style={{ left: "17.8%", top: "8.75%" }}>
        <GradientHeading
          id="commercial-title"
          as="h2"
          variant="sheen"
          squeeze={0.616}
          className={cn("text-(length:--fs-commercial-title)", titleSweep.className)}
          style={titleSweep.style}
        >
          {site.sections.commercial.title}
        </GradientHeading>
      </div>

      {commercials.slice(0, 2).map((video, index) => (
        <VideoCard
          key={video.id}
          video={video}
          playing={onScreen && !reducedMotion}
          onOpen={openVideo}
          style={{ left: SLOTS[index], top: "35.8%", width: "42.9%" }}
        />
      ))}
    </motion.section>
  );
}
