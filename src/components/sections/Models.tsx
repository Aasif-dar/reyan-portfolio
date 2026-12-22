"use client";

import Image, { getImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { Expand, Play } from "lucide-react";
import { site } from "@/data/site";
import type { ModelWork, VideoItem } from "@/data/types";
import { GradientHeading } from "@/components/shared/GradientHeading";
import { ImageLightbox } from "@/components/shared/ImageLightbox";
import { VideoModal } from "@/components/shared/VideoModal";
import { cn } from "@/lib/utils";

/*
 * 3D modelling: a spotlight. One big stage shows the selected piece's render
 * (crossfading between renders), thumbnails switch renders, and a turntable
 * video, when there is one, opens in the player. The list of pieces sits
 * beside the stage on large screens and below it on phones.
 */

const pad = (n: number) => String(n).padStart(2, "0");
const STAGE_SIZES = "(min-width: 64rem) 62vw, 92vw";

export function Models({ models }: { models: ModelWork[] }) {
  const [active, setActive] = useState(0);
  const [render, setRender] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const [turntable, setTurntable] = useState<VideoItem | null>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const headingInView = useInView(headingRef, { once: true, amount: 0.6 });
  // A screen or so before the section arrives, start fetching the stage images.
  const sectionRef = useRef<HTMLElement>(null);
  const near = useInView(sectionRef, { once: true, margin: "100% 0px" });

  const pieces = models.filter((m) => m.renders.length > 0);
  const piece = pieces[Math.min(active, pieces.length - 1)];

  // Every piece's cover, plus all renders of the open piece: switching is then instant.
  const wanted = near && piece ? [...pieces.map((item) => item.renders[0]), ...piece.renders] : [];
  const wantedKey = wanted.map((image) => image.src).join("|");
  useEffect(() => {
    for (const src of new Set(wantedKey.split("|").filter(Boolean))) {
      const { props } = getImageProps({ src, alt: "", fill: true, sizes: STAGE_SIZES });
      preload(props.src, { as: "image", imageSrcSet: props.srcSet, imageSizes: STAGE_SIZES });
    }
  }, [wantedKey]);

  if (!piece) return null;
  const shown = piece.renders[Math.min(render, piece.renders.length - 1)];

  const choose = (index: number) => {
    setActive(index);
    setRender(0);
  };

  return (
    <section
      ref={sectionRef}
      id="models"
      aria-labelledby="models-title"
      className="relative overflow-clip bg-background px-5 py-24 md:px-10 lg:px-[6vw] lg:py-36"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_35%_at_100%_100%,rgb(21_203_142/0.1),transparent_70%)]"
      />
      <div className="relative mx-auto max-w-[84rem]">
        <header className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
          <div ref={headingRef}>
            <p className="mb-4 text-xs font-medium tracking-[0.22em] text-mint uppercase">
              {pad(pieces.length)} {pieces.length === 1 ? "piece" : "pieces"}
            </p>
            <GradientHeading
              id="models-title"
              as="h2"
              variant="sheen"
              squeeze={0.63}
              className={cn(
                "text-[clamp(4rem,11vw,9rem)]",
                headingInView ? "animate-sheen" : "[background-position:100%_0] motion-reduce:[background-position:0_0]",
              )}
            >
              {site.sections.models.title}
            </GradientHeading>
          </div>
          <p className="max-w-[26rem] text-base leading-relaxed text-white/65">{site.sections.models.intro}</p>
        </header>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-10">
          {/* Stage */}
          <div>
            <div className="relative aspect-16/10 overflow-hidden rounded-2xl bg-[radial-gradient(80%_80%_at_50%_40%,#10231d,#030807)] ring-1 ring-white/10">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.div
                  key={shown.src}
                  className="absolute inset-0"
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Image
                    src={shown.src}
                    alt={shown.alt || piece.title}
                    fill
                    sizes={STAGE_SIZES}
                    placeholder={shown.blur ? "blur" : "empty"}
                    blurDataURL={shown.blur}
                    className="object-cover"
                  />
                </motion.div>
              </AnimatePresence>

              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-linear-to-t from-black/80 to-transparent p-4 pt-20 sm:p-6 sm:pt-24">
                <div className="min-w-0">
                  <p className="truncate font-display text-3xl text-white uppercase sm:text-5xl">{piece.title}</p>
                  {piece.tools && <p className="mt-1 text-sm text-mint">{piece.tools}</p>}
                </div>
                <div className="flex shrink-0 gap-2">
                  {piece.turntable && (
                    <button
                      type="button"
                      onClick={() =>
                        setTurntable({
                          id: `${piece.id}-turntable`,
                          title: `${piece.title} turntable`,
                          source: piece.turntable!,
                          aspect: "16:9",
                        })
                      }
                      className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-mint px-4 text-sm font-medium text-black transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
                    >
                      <Play aria-hidden className="size-4 fill-current" />
                      Play turntable
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label={`View ${piece.title} renders full size`}
                    onClick={() => setZoom(render)}
                    className="grid size-11 cursor-pointer place-items-center rounded-full border border-white/25 bg-black/40 text-white transition-colors hover:border-mint hover:text-mint focus-visible:ring-2 focus-visible:ring-mint focus-visible:outline-none"
                  >
                    <Expand aria-hidden className="size-4" />
                  </button>
                </div>
              </div>
            </div>

            {piece.renders.length > 1 && (
              <ul aria-label={`${piece.title} renders`} className="mt-4 flex gap-3 overflow-x-auto pb-1">
                {piece.renders.map((image, i) => (
                  <li key={image.src} className="shrink-0">
                    <button
                      type="button"
                      aria-label={`Render ${i + 1}`}
                      aria-pressed={i === render}
                      onClick={() => setRender(i)}
                      className={cn(
                        "relative block h-16 w-24 cursor-pointer overflow-hidden rounded-lg ring-1 transition-[box-shadow,opacity] duration-(--dur-hover) focus-visible:ring-2 focus-visible:ring-mint focus-visible:outline-none sm:h-20 sm:w-32",
                        i === render ? "opacity-100 ring-2 ring-mint" : "opacity-60 ring-white/10 hover:opacity-100",
                      )}
                    >
                      <Image src={image.src} alt="" fill sizes="128px" className="object-cover" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {piece.description && (
              <p className="mt-6 max-w-[62ch] text-base leading-relaxed text-white/70">{piece.description}</p>
            )}
          </div>

          {/* Pieces */}
          <ol aria-label="3D pieces" className="flex flex-col divide-y divide-white/10 border-y border-white/10 self-start">
            {pieces.map((item, i) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-pressed={i === active}
                  onClick={() => choose(i)}
                  className={cn(
                    "group flex w-full cursor-pointer items-center gap-4 py-4 text-left transition-colors duration-(--dur-hover) focus-visible:ring-2 focus-visible:ring-mint focus-visible:outline-none",
                    i === active ? "text-white" : "text-white/55 hover:text-white",
                  )}
                >
                  <span className={cn("text-xs tabular-nums", i === active ? "text-mint" : "text-white/40")}>
                    {pad(i + 1)}
                  </span>
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-md ring-1 ring-white/10">
                    <Image src={item.renders[0].src} alt="" fill sizes="48px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{item.title}</span>
                    {item.tools && <span className="block truncate text-xs text-white/45">{item.tools}</span>}
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "h-px w-6 bg-mint transition-transform duration-(--dur-state) origin-right",
                      i === active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-50",
                    )}
                  />
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <ImageLightbox
        items={piece.renders.map((image, i) => ({ image, title: piece.title, caption: `Render ${i + 1}` }))}
        index={zoom}
        onChange={setZoom}
      />
      <VideoModal video={turntable} onClose={() => setTurntable(null)} />
    </section>
  );
}
