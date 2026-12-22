"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { ImageAsset } from "@/data/types";

export type LightboxItem = { image: ImageAsset; title: string; caption?: string };

/**
 * Full-screen image viewer: a native modal <dialog> (focus trap, Esc closes,
 * focus returns to the opener). Arrow keys and the side buttons step through
 * the set. `index` null keeps it closed.
 */
export function ImageLightbox({
  items,
  index,
  onChange,
}: {
  items: LightboxItem[];
  index: number | null;
  onChange: (index: number | null) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lenis = useLenis();
  const open = index !== null && items[index] !== undefined;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
    if (open) lenis?.stop();
    else lenis?.start();
  }, [open, lenis]);

  const step = (by: number) => {
    if (index === null || items.length < 2) return;
    onChange((index + by + items.length) % items.length);
  };
  const item = open ? items[index] : null;

  return (
    <dialog
      ref={dialogRef}
      aria-label={item ? `${item.title}, image viewer` : "Image viewer"}
      onClose={() => onChange(null)}
      onClick={(event) => {
        if (event.target === event.currentTarget) onChange(null);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") step(1);
        else if (event.key === "ArrowLeft") step(-1);
      }}
      className="z-(--z-modal) m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-white backdrop:bg-black/90"
    >
      {item && (
        <div
          className="grid h-full grid-rows-[1fr_auto] gap-4 p-4 sm:p-8"
          onClick={(event) => {
            if (event.target === event.currentTarget) onChange(null);
          }}
        >
          <div className="relative min-h-0">
            <Image
              key={item.image.src}
              src={item.image.src}
              alt={item.image.alt}
              fill
              sizes="92vw"
              placeholder={item.image.blur ? "blur" : "empty"}
              blurDataURL={item.image.blur}
              className="animate-in object-contain duration-300 fade-in zoom-in-95"
            />
          </div>
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="truncate font-display text-2xl uppercase sm:text-3xl">{item.title}</p>
              {item.caption && <p className="text-sm text-white/60">{item.caption}</p>}
            </div>
            <div className="flex shrink-0 items-center gap-3">
              {items.length > 1 && (
                <>
                  <span className="text-sm text-white/60 tabular-nums">
                    {index! + 1} / {items.length}
                  </span>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() => step(-1)}
                    className="grid size-11 cursor-pointer place-items-center rounded-full border border-white/20 transition-colors hover:border-mint hover:text-mint focus-visible:ring-2 focus-visible:ring-mint focus-visible:outline-none"
                  >
                    <ChevronLeft aria-hidden className="size-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() => step(1)}
                    className="grid size-11 cursor-pointer place-items-center rounded-full border border-white/20 transition-colors hover:border-mint hover:text-mint focus-visible:ring-2 focus-visible:ring-mint focus-visible:outline-none"
                  >
                    <ChevronRight aria-hidden className="size-5" />
                  </button>
                </>
              )}
              <button
                type="button"
                aria-label="Close"
                onClick={() => onChange(null)}
                className="grid size-11 cursor-pointer place-items-center rounded-full bg-white text-black transition-colors hover:bg-mint focus-visible:ring-2 focus-visible:ring-mint focus-visible:outline-none"
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
