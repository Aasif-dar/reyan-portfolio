"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Play } from "lucide-react";
import type { VideoItem } from "@/data/types";
import { posterAttr, posterSource } from "@/lib/poster";
import { cn, isFileSource, videoUrl } from "@/lib/utils";

export type VideoCardProps = {
  video: VideoItem;
  /** Play the muted inline loop. The scene sets this while it's on screen. */
  playing: boolean;
  /** Opens the full player (VideoModal) with sound and controls. */
  onOpen: (video: VideoItem) => void;
  className?: string;
  style?: CSSProperties;
};

/**
 * A video frame from the reel (SPEC §4, §5): plain, square corners, no
 * border, playing muted on a loop. It's a button that opens the full player.
 * The file is fetched only once the scene first comes on screen, and it
 * pauses whenever the scene leaves.
 */
export function VideoCard({ video, playing: wanted, onOpen, className, style }: VideoCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  // The film's progress stops at its last scene, so also require the card to be in the viewport:
  // otherwise videos keep decoding while the visitor reads the sections below.
  const [visible, setVisible] = useState(false);
  const playing = wanted && visible;
  const [loaded, setLoaded] = useState(false);
  if (playing && !loaded) setLoaded(true);

  useEffect(() => {
    const element = videoRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = videoRef.current;
    if (!element) return;
    if (playing) {
      // Autoplay can be refused (data saver, low power). The poster stays.
      element.play().catch(() => {});
    } else {
      element.pause();
    }
  }, [playing, loaded]);

  const vertical = video.aspect === "9:16";
  const still = isFileSource(video.source) ? null : posterSource(video);

  return (
    <button
      type="button"
      onClick={() => onOpen(video)}
      className={cn(
        "group absolute block overflow-hidden bg-black",
        vertical ? "aspect-9/16" : "aspect-video",
        className,
      )}
      style={style}
    >
      <span className="sr-only">Play {video.title}</span>
      {isFileSource(video.source) ? (
        <video
          ref={videoRef}
          src={loaded ? videoUrl(video.source, { width: 720 }) : undefined}
          poster={posterAttr(video, vertical ? 384 : 640)}
          muted
          loop
          playsInline
          // Streams as it plays; "auto" would pull whole files through the site.
          preload={loaded ? "metadata" : "none"}
          aria-hidden
          tabIndex={-1}
          className="size-full object-cover transition-[filter] duration-(--dur-hover) group-hover:brightness-110"
        />
      ) : still ? (
        <Image
          src={still}
          alt=""
          fill
          sizes={vertical ? "21vw" : "43vw"}
          className="object-cover transition-[filter] duration-(--dur-hover) group-hover:brightness-110"
        />
      ) : null}

      {/* Play cue: only on hover or keyboard focus, so the frame matches the reel at rest. */}
      <span
        aria-hidden
        className="absolute top-1/2 left-1/2 grid size-[max(2.75rem,calc(9*var(--h)))] -translate-1/2 place-items-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur-sm transition-opacity duration-(--dur-hover) group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <Play className="size-1/2 translate-x-[6%] fill-current" />
      </span>
    </button>
  );
}
