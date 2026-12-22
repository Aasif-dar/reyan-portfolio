"use client";

import { motion, useTransform } from "framer-motion";
import { site } from "@/data/site";
import type { VideoItem } from "@/data/types";
import { GradientHeading } from "@/components/shared/GradientHeading";
import { VideoCard } from "@/components/shared/VideoCard";
import { ViewAllCard } from "@/components/shared/ViewAllCard";
import { crossfade, sweep, useArrived, useFilm, useInRange } from "@/components/shared/Film";
import { STOP, distanceToStops, leg } from "@/lib/timeline";
import { cn } from "@/lib/utils";

/*
 * Scene 3: Reels (SPEC §4, frame f_061).
 * Entering: the whole scene drops in from above (videos first), fading from
 * 30% to full. Leaving: pushed left as COMMERCIAL enters from the right.
 * Four reels play muted on a loop while the scene is on screen; the fifth card
 * opens /reels, which lists every reel.
 */

/** Five 9:16 frames in a row: width and gap in % of the frame width. */
const CARD_W = 17.4;
const GAP = 1.6;
const ROW_LEFT = (100 - 5 * CARD_W - 4 * GAP) / 2;
const slot = (index: number) => ({ left: `${ROW_LEFT + index * (CARD_W + GAP)}%`, top: "28%", width: `${CARD_W}%` });
/** Tall screens: three cards a row (30% wide, so 53.3cqw tall), the second row centred. */
const TALL_SLOTS = [
  "tall:left-[2%]! tall:top-[25%]! tall:w-[30%]!",
  "tall:left-[35%]! tall:top-[25%]! tall:w-[30%]!",
  "tall:left-[68%]! tall:top-[25%]! tall:w-[30%]!",
  "tall:left-[18.5%]! tall:top-[calc(25%+56.3cqw)]! tall:w-[30%]!",
  "tall:left-[51.5%]! tall:top-[calc(25%+56.3cqw)]! tall:w-[30%]!",
];
/** `scene`: the four reels playing here. `more`: every other reel, counted on the view-all card. */
export function Reels({ scene: sceneReels, more: moreReels }: { scene: VideoItem[]; more: VideoItem[] }) {
  const { progress, reducedMotion, openVideo } = useFilm();
  const arrived = useArrived(STOP.reels);
  const onScreen = useInRange(STOP.reels - 0.6, STOP.reels + 0.6);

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
      className="absolute inset-0 will-change-transform"
      style={{ x, y, opacity }}
    >
      <div className="absolute tall:left-1/2! tall:top-[13%]! tall:-translate-x-1/2" style={{ left: "29.9%", top: "3.4%" }}>
        <GradientHeading
          id="reels-title"
          as="h2"
          variant="sheen"
          squeeze={0.612}
          className={cn("text-(length:--fs-reels-title) tall:origin-center", titleSweep.className)}
          style={titleSweep.style}
        >
          {site.sections.reels.title}
        </GradientHeading>
      </div>

      {sceneReels.map((video, index) => (
        <VideoCard
          key={video.id}
          video={video}
          playing={onScreen && !reducedMotion}
          onOpen={openVideo}
          className={TALL_SLOTS[index]}
          style={slot(index)}
        />
      ))}

      <ViewAllCard
        href="/reels"
        label={site.sections.reels.allLabel}
        more={moreReels}
        previews={sceneReels}
        aspect="9:16"
        className={TALL_SLOTS[sceneReels.length]}
        style={slot(sceneReels.length)}
      />
    </motion.section>
  );
}
