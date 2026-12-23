"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useLenis } from "lenis/react";
import { Play } from "lucide-react";
import type { VideoItem } from "@/data/types";
import { isCloudinaryStill, posterSource } from "@/lib/poster";
import { EASE } from "@/lib/timeline";
import { cn, isFileSource, videoUrl } from "@/lib/utils";
import { VideoModal } from "./VideoModal";

type VideoGalleryProps = {
  videos: VideoItem[];
  /** Accessible name of the list, e.g. "All reels". */
  label: string;
};

/**
 * Every video of one kind, in a grid. Cards rise in as they scroll into view.
 * With a mouse, hovering a card plays a muted preview; a click or tap opens
 * the full player with sound.
 */
export function VideoGallery({ videos, label }: VideoGalleryProps) {
  const [open, setOpen] = useState<VideoItem | null>(null);
  const lenis = useLenis();
  const vertical = videos[0]?.aspect !== "16:9";

  // The page behind the player doesn't scroll.
  useEffect(() => {
    if (!lenis) return;
    if (open) lenis.stop();
    else lenis.start();
  }, [lenis, open]);

  return (
    <>
      <ul
        aria-label={label}
        className={cn(
          "grid gap-3 md:gap-5",
          vertical ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" : "grid-cols-1 md:grid-cols-2",
        )}
      >
        {videos.map((video, index) => (
          <GalleryCard key={video.id} video={video} index={index} columns={vertical ? 4 : 2} onOpen={setOpen} />
        ))}
      </ul>
      <VideoModal video={open} onClose={() => setOpen(null)} />
    </>
  );
}

function GalleryCard({
  video,
  index,
  columns,
  onOpen,
}: {
  video: VideoItem;
  index: number;
  columns: number;
  onOpen: (video: VideoItem) => void;
}) {
  const reducedMotion = useReducedMotion();
  const [previewing, setPreviewing] = useState(false);
  const [previewReady, setPreviewReady] = useState(false);
  const vertical = video.aspect === "9:16";
  const poster = posterSource(video, vertical ? 480 : 960);
  const canPreview = isFileSource(video.source) && !reducedMotion;

  const stopPreview = () => {
    setPreviewing(false);
    setPreviewReady(false);
  };

  return (
    <motion.li
      initial={reducedMotion ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.8, ease: EASE.outExpo, delay: (index % columns) * 0.06 }}
    >
      <button
        type="button"
        onClick={() => onOpen(video)}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse" && canPreview) setPreviewing(true);
        }}
        onPointerLeave={stopPreview}
        className="group block w-full text-left"
      >
        <span
          className={cn(
            "relative block overflow-hidden rounded-xl bg-[#030807] ring-1 ring-white/8 transition-shadow duration-(--dur-state) group-hover:ring-mint/50 group-focus-visible:ring-2 group-focus-visible:ring-mint",
            vertical ? "aspect-9/16" : "aspect-video",
          )}
        >
          {poster && (
            <Image
              src={poster}
              unoptimized={isCloudinaryStill(poster)}
              alt=""
              fill
              sizes={vertical ? "(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" : "(min-width: 768px) 50vw, 100vw"}
              className="object-cover transition-transform duration-700 ease-(--ease-out-expo) group-hover:scale-[1.04]"
            />
          )}
          {previewing && isFileSource(video.source) && (
            <video
              src={videoUrl(video.source, { width: 720 })}
              muted
              loop
              autoPlay
              playsInline
              preload="metadata"
              aria-hidden
              tabIndex={-1}
              onPlaying={() => setPreviewReady(true)}
              className={cn(
                "absolute inset-0 size-full object-cover transition-opacity duration-500",
                previewReady ? "opacity-100" : "opacity-0",
              )}
            />
          )}
          <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-transparent" />
          <span
            aria-hidden
            className={cn(
              "absolute right-3 bottom-3 grid size-11 place-items-center rounded-full bg-mint text-black shadow-[0_0_24px_rgb(20_217_151/0.35)] transition-[opacity,scale] duration-(--dur-state)",
              "scale-90 opacity-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100",
              "pointer-coarse:scale-100 pointer-coarse:opacity-100",
            )}
          >
            <Play className="size-4 translate-x-px fill-current" />
          </span>
        </span>
        <span className="mt-3 flex items-baseline justify-between gap-3">
          <span className="text-sm font-medium text-white">
            <span className="sr-only">Play </span>
            {video.title}
          </span>
          <span aria-hidden className="text-xs text-white/45 tabular-nums">
            {String(index + 1).padStart(2, "0")}
          </span>
        </span>
      </button>
    </motion.li>
  );
}
