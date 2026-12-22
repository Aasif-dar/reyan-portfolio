"use client";

import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Client } from "@/data/types";
import { cn } from "@/lib/utils";

/*
 * "Flick Cards" deck (after the GIF Reyan sent): a fanned stack of cards on a
 * black stage. The front card sits straight; flicking it — drag, a click, the
 * arrow keys or the buttons — sends it to the back while the next one
 * straightens up. Counters ("01 / 11", "1/11") track the cycle. Each card
 * puts the client's logo centre stage (initials until one is uploaded in
 * /admin), with the industry, name and what was made for them.
 */

/** Rotation (deg) and sideways offset (% of the card) for the cards behind the front one. */
const FAN: [number, number][] = [
  [0, 0],
  [-6, -4],
  [5, 4],
  [-4, 6],
  [4, -6],
];
/** Only the front few cards are drawn; the rest wait hidden at the back. */
const VISIBLE = FAN.length;

const pad = (n: number) => String(n).padStart(2, "0");
/** "Jamkash Vehicleades" → "JV": stands in until a logo is uploaded. */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

export function ClientsDeck({ clients }: { clients: Client[] }) {
  const [index, setIndex] = useState(0);
  const reducedMotion = useReducedMotion();
  const total = clients.length;
  if (!total) return null;
  const active = ((index % total) + total) % total;

  const flick = (step: number) => {
    if (total > 1) setIndex((value) => value + step);
  };

  return (
    <div>
      <div className="relative mx-auto aspect-4/5 w-full max-w-[56rem] sm:aspect-16/10">
        <span
          aria-hidden
          className="absolute top-0 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium tracking-[0.14em] text-white/80 tabular-nums"
        >
          {pad(active + 1)} / {pad(total)}
        </span>

        <div className="absolute inset-x-0 inset-y-[10%] px-2 sm:inset-y-[14%] sm:px-10">
          {clients.map((client, i) => {
            const offset = (((i - active) % total) + total) % total;
            const isFront = offset === 0;
            const shown = offset < VISIBLE;
            const [rotate, x] = FAN[Math.min(offset, VISIBLE - 1)];
            return (
              <motion.button
                key={client.id}
                type="button"
                aria-label={isFront ? `${client.name}. Next client` : undefined}
                aria-hidden={!isFront || undefined}
                tabIndex={isFront ? 0 : -1}
                drag={isFront && !reducedMotion ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.55}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -70 || info.velocity.x < -500) flick(1);
                  else if (info.offset.x > 70 || info.velocity.x > 500) flick(-1);
                }}
                onClick={isFront ? () => flick(1) : undefined}
                onKeyDown={
                  isFront
                    ? (e) => {
                        if (e.key === "ArrowRight") flick(1);
                        else if (e.key === "ArrowLeft") flick(-1);
                      }
                    : undefined
                }
                initial={false}
                animate={{
                  x: `${x}%`,
                  y: shown ? offset * 6 : VISIBLE * 6,
                  rotate,
                  scale: 1 - Math.min(offset, VISIBLE) * 0.04,
                  opacity: shown ? 1 - offset * 0.16 : 0,
                }}
                transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 28 }}
                style={{ zIndex: total - offset }}
                className={cn(
                  "absolute inset-0 flex touch-pan-y flex-col overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(70%_60%_at_50%_42%,rgb(20_217_151/0.13),transparent_70%),linear-gradient(165deg,#151b19_0%,#0b0f0e_55%,#070908_100%)] p-5 text-left shadow-[0_2.5rem_5rem_-1rem_rgb(0_0_0/0.7),inset_0_1px_0_rgb(255_255_255/0.08)] focus-visible:ring-2 focus-visible:ring-mint focus-visible:outline-none sm:p-8",
                  isFront ? "cursor-grab active:cursor-grabbing" : "pointer-events-none",
                  !shown && "invisible",
                )}
              >
                <span className="flex items-center justify-between gap-4 text-[0.7rem] font-medium tracking-[0.2em] uppercase">
                  <span className="text-white/45 tabular-nums">Client {pad(i + 1)}</span>
                  {client.industry && (
                    <span className="rounded-full border border-mint/25 bg-mint/[0.06] px-3 py-1 text-mint">{client.industry}</span>
                  )}
                </span>

                <span className="relative grid flex-1 place-items-center">
                  {/* Soft floor light under the logo. */}
                  <span aria-hidden className="absolute bottom-[16%] h-10 w-2/3 bg-[radial-gradient(closest-side,rgb(20_217_151/0.16),transparent)]" />
                  {client.logo ? (
                    <span className="relative h-[46%] max-h-36 w-[64%] max-w-md">
                      <Image
                        src={client.logo.src}
                        alt={client.logo.alt || `${client.name} logo`}
                        fill
                        sizes="(min-width: 640px) 28rem, 64vw"
                        className="object-contain"
                      />
                    </span>
                  ) : (
                    <span
                      aria-hidden
                      className="grid size-28 place-items-center rounded-full border border-white/15 bg-white/[0.03] font-display text-5xl text-white sm:size-36 sm:text-6xl"
                    >
                      {initials(client.name)}
                    </span>
                  )}
                </span>

                <span className="block border-t border-white/10 pt-4 sm:pt-6">
                  <span className="block font-display text-[clamp(1.6rem,3.6vw,2.75rem)] leading-none text-white uppercase">
                    {client.name}
                  </span>
                  <span className="mt-2 block text-sm text-white/55">{client.work || "Video editing"}</span>
                </span>
              </motion.button>
            );
          })}
        </div>

        <span
          aria-hidden
          className="absolute right-0 bottom-0 rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium tracking-[0.14em] text-white/70 tabular-nums sm:right-2"
        >
          {active + 1}/{total}
        </span>
      </div>

      <div className="mt-6 flex items-center justify-center gap-5">
        <button
          type="button"
          aria-label="Previous client"
          onClick={() => flick(-1)}
          className="grid size-11 cursor-pointer place-items-center rounded-full border border-white/15 text-white/70 transition-colors duration-(--dur-hover) hover:border-mint hover:text-mint focus-visible:ring-2 focus-visible:ring-mint focus-visible:outline-none"
        >
          <ChevronLeft aria-hidden className="size-5" />
        </button>
        <p aria-live="polite" className="min-w-40 text-center text-sm text-white/70">
          <span className="sr-only">Client {active + 1} of {total}: </span>
          {clients[active].name}
        </p>
        <button
          type="button"
          aria-label="Next client"
          onClick={() => flick(1)}
          className="grid size-11 cursor-pointer place-items-center rounded-full border border-white/15 text-white/70 transition-colors duration-(--dur-hover) hover:border-mint hover:text-mint focus-visible:ring-2 focus-visible:ring-mint focus-visible:outline-none"
        >
          <ChevronRight aria-hidden className="size-5" />
        </button>
      </div>
    </div>
  );
}
