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
 * Scene 4: Commercial (SPEC §5, frame f_085), the film's last scene.
 * Entering: pushed in from the right as REELS leaves left (17.75–18.25 s).
 * Two films play muted on a loop; the third card opens /commercial, which
 * lists them all. Leaving: the stage scrolls up and away into Services.
 */

/** Two 16:9 frames and a view-all card, in % of the frame width. */
const VIDEO_W = 37;
const TILE_W = 16;
const GAP = 2;
const ROW_LEFT = (100 - 2 * VIDEO_W - TILE_W - 2 * GAP) / 2;
const TOP = "35.8%";
/** Tall screens: the films stacked full width (90% wide, so 50.6cqw tall), the card below them. */
const TALL_SLOTS = ["tall:top-[22%]!", "tall:top-[calc(22%+54.6cqw)]!"];
/** `commercials`: featured first; the first two play here. */
export function Commercial({ commercials }: { commercials: VideoItem[] }) {
  const shown = commercials.slice(0, 2);
  const more = commercials.slice(2);
  const { progress, reducedMotion, openVideo } = useFilm();
  const arrived = useArrived(STOP.commercial);
  const onScreen = useInRange(STOP.commercial - 0.6, STOP.commercial + 1);

  const x = useTransform(progress, (u) => (reducedMotion ? "0%" : `${(1 - leg(u, STOP.reels)) * 100}%`));
  const opacity = useTransform(progress, (u) => (reducedMotion ? crossfade(distanceToStops(u, STOP.commercial)) : 1));

  const titleSweep = sweep(arrived, reducedMotion);

  return (
    <motion.section
      aria-labelledby="commercial-title"
      data-stop={STOP.commercial}
      className="absolute inset-0 will-change-transform"
      style={{ x, opacity }}
    >
      <div className="absolute tall:left-1/2! tall:top-[13%]! tall:-translate-x-1/2" style={{ left: "17.8%", top: "8.75%" }}>
        <GradientHeading
          id="commercial-title"
          as="h2"
          variant="sheen"
          squeeze={0.616}
          className={cn("text-(length:--fs-commercial-title) tall:origin-center", titleSweep.className)}
          style={titleSweep.style}
        >
          {site.sections.commercial.title}
        </GradientHeading>
      </div>

      {shown.map((video, index) => (
        <VideoCard
          key={video.id}
          video={video}
          playing={onScreen && !reducedMotion}
          onOpen={openVideo}
          className={cn("tall:left-[5%]! tall:w-[90%]!", TALL_SLOTS[index])}
          style={{ left: `${ROW_LEFT + index * (VIDEO_W + GAP)}%`, top: TOP, width: `${VIDEO_W}%` }}
        />
      ))}

      {/* As tall as the films: a 16:9 frame 37% of the width wide is 37% of the height tall. */}
      <ViewAllCard
        href="/commercial"
        label={site.sections.commercial.allLabel}
        more={more}
        previews={shown}
        aspect="16:9"
        className="aspect-auto tall:top-[calc(22%+109.2cqw)]! tall:left-[5%]! tall:h-[20cqw]! tall:w-[90%]!"
        style={{
          left: `${ROW_LEFT + 2 * (VIDEO_W + GAP)}%`,
          top: TOP,
          width: `${TILE_W}%`,
          height: `${VIDEO_W}%`,
        }}
      />
    </motion.section>
  );
}
