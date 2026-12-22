"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Expand } from "lucide-react";
import { site } from "@/data/site";
import type { Poster } from "@/data/types";
import { GradientHeading } from "@/components/shared/GradientHeading";
import { ImageLightbox } from "@/components/shared/ImageLightbox";
import { cn } from "@/lib/utils";

/*
 * Graphic design: Reyan's posters (uploaded at /admin) as a masonry wall.
 * Each poster wipes up into view as it scrolls in; hover lifts it and shows
 * its caption; a tap opens it full size. Images are lazy and sized for their
 * column, so a long wall stays light.
 */

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

export function GraphicDesign({ posters }: { posters: Poster[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const headingInView = useInView(headingRef, { once: true, amount: 0.6 });
  const reducedMotion = useReducedMotion();
  if (!posters.length) return null;

  return (
    <section
      id="design"
      aria-labelledby="design-title"
      className="relative overflow-clip bg-background px-5 py-24 md:px-10 lg:px-[6vw] lg:py-36"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_30%_at_0%_0%,rgb(21_203_142/0.09),transparent_70%)]"
      />
      <div className="relative mx-auto max-w-[84rem]">
        <header className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
          <div ref={headingRef}>
            <p className="mb-4 text-xs font-medium tracking-[0.22em] text-mint uppercase">
              {String(posters.length).padStart(2, "0")} posters
            </p>
            <GradientHeading
              id="design-title"
              as="h2"
              variant="sheen"
              squeeze={0.63}
              className={cn(
                "text-[clamp(4rem,11vw,9rem)]",
                headingInView
                  ? "animate-sheen"
                  : "[background-position:100%_0] motion-reduce:[background-position:0_0]",
              )}
            >
              {site.sections.design.title}
            </GradientHeading>
          </div>
          <p className="max-w-[26rem] text-base leading-relaxed text-white/65">
            {site.sections.design.intro}
          </p>
        </header>

        <ul className="columns-2 gap-3 sm:gap-5 lg:columns-3">
          {posters.map((poster, i) => (
            // The <li> watches the viewport; the clip sits on the inner wrapper, because a fully
            // clipped element never counts as "in view".
            <motion.li
              key={poster.id}
              className="mb-3 break-inside-avoid sm:mb-5"
              initial={reducedMotion ? false : "hidden"}
              whileInView="shown"
              // Start the wipe just before the poster reaches the screen, so it never waits on an empty box.
              viewport={{ once: true, amount: 0, margin: "0px 0px 15% 0px" }}
            >
              <motion.div
                variants={{
                  hidden: { clipPath: "inset(100% 0 0 0)", y: 40 },
                  shown: { clipPath: "inset(0% 0 0 0)", y: 0 },
                }}
                transition={{
                  duration: 0.8,
                  delay: (i % 3) * 0.06,
                  ease: EASE_OUT,
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  className="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl bg-white/5 text-left ring-1 ring-white/10 transition-[box-shadow,transform] duration-500 ease-out hover:-translate-y-1 hover:shadow-[0_1.5rem_3rem_rgb(0_0_0/0.5),0_0_0_1px_rgb(20_217_151/0.35)] focus-visible:ring-2 focus-visible:ring-mint focus-visible:outline-none"
                >
                  <span className="sr-only">Open {poster.title}</span>
                  <Image
                    src={poster.image.src}
                    alt={poster.image.alt || poster.title}
                    width={poster.image.width}
                    height={poster.image.height}
                    sizes="(min-width: 64rem) 28vw, 48vw"
                    placeholder={poster.image.blur ? "blur" : "empty"}
                    blurDataURL={poster.image.blur}
                    className="h-auto w-full transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-linear-to-t from-black/85 via-black/40 to-transparent p-4 pt-16 opacity-0 transition-opacity duration-(--dur-state) group-hover:opacity-100 group-focus-visible:opacity-100 pointer-coarse:opacity-100"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-white">
                        {poster.title}
                      </span>
                      {poster.client && (
                        <span className="block truncate text-xs text-white/60">
                          {poster.client}
                        </span>
                      )}
                    </span>
                    <Expand className="size-4 shrink-0 text-mint" />
                  </span>
                </button>
              </motion.div>
            </motion.li>
          ))}
        </ul>
      </div>

      <ImageLightbox
        items={posters.map((p) => ({
          image: p.image,
          title: p.title,
          caption: p.client,
        }))}
        index={open}
        onChange={setOpen}
      />
    </section>
  );
}
