"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import type { VideoItem } from "@/data/types";
import { cn, hostPosterUrl, isFileSource, videoUrl } from "@/lib/utils";

export type VideoModalProps = {
  /** The video to play. `null` keeps the modal closed. */
  video: VideoItem | null;
  onClose: () => void;
};

/**
 * The full player, with sound and controls. A native modal <dialog> provides
 * the focus trap, Esc to close, an inert page behind it and focus returned to
 * the video that opened it. A click on the backdrop also closes it.
 */
export function VideoModal({ video, onClose }: VideoModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (video && !dialog.open) dialog.showModal();
    if (!video && dialog.open) dialog.close();
  }, [video]);

  const vertical = video?.aspect === "9:16";
  const frameSize = vertical
    ? "h-[min(82svh,150vw)] aspect-9/16"
    : "w-[min(92vw,140svh)] aspect-video";

  return (
    <dialog
      ref={dialogRef}
      aria-label={video ? `${video.title}, video player` : "Video player"}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      data-lenis-prevent
      className="z-(--z-modal) m-auto max-h-none max-w-none overflow-visible bg-transparent p-0 text-white backdrop:bg-black/85 backdrop:backdrop-blur-sm"
    >
      {video && (
        <div className="flex flex-col items-end gap-3">
          <button
            type="button"
            autoFocus
            onClick={() => dialogRef.current?.close()}
            className="inline-flex size-11 items-center justify-center rounded-full bg-white/10 transition-colors duration-(--dur-hover) hover:bg-white/20 active:bg-white/25"
          >
            <X aria-hidden className="size-5" />
            <span className="sr-only">Close video</span>
          </button>

          {isFileSource(video.source) ? (
            <video
              key={video.id}
              src={videoUrl(video.source)}
              poster={video.poster?.src ?? hostPosterUrl(video.source, vertical ? 720 : 1280) ?? undefined}
              controls
              autoPlay
              playsInline
              className={cn("block bg-black", frameSize)}
            />
          ) : (
            <iframe
              key={video.id}
              src={videoUrl(video.source, { autoplay: true })}
              title={video.title}
              allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
              allowFullScreen
              className={cn("block bg-black", frameSize)}
            />
          )}

          <p className="self-start text-sm text-white/70">{video.title}</p>
        </div>
      )}
    </dialog>
  );
}
