"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/*
 * "Flick Cards" deck (after the GIF Reyan sent): a fanned stack of cards on a
 * black stage. The front card tilts slightly with its index, and flicking —
 * drag, a click, or the keyboard — sends it spinning off the top while the
 * next card straightens up. A counter ("01 / 11") tracks the cycle. Cards are
 * the clients from the CV, names only, no logos.
 */

/** Card backs rotate alternately, like the fanned deck in the GIF. */
const FAN: [number, number][] = [
  [-7, -4],
  [6, 4],
  [-5, 6],
  [5, -6],
  [-4, 5],
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function ClientsDeck({ clients }: { clients: string[] }) {
  const [index, setIndex] = useState(0);
  const reducedMotion = useReducedMotion();
  const total = clients.length;
  const active = clients.length ? ((index % total) + total) % total : 0;

  const flick = (step: number) => {
    if (total < 2) return;
    setIndex((value) => value + step);
  };

  return (
    <div>
      <div className="relative mx-auto aspect-4/3 w-full max-w-[56rem] sm:aspect-16/10">
        <span
          aria-hidden
          className="absolute top-0 left-1/2 -translate-x-1/2 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium tracking-[0.14em] text-white/80 tabular-nums"
        >
          {/* h-4 placeholder keeps the counter from shifting height */}
          <span className="sr-only">Client {active + 1} of {total}: </span>
          <span aria-hidden="true">
            {String(active + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </span>
        </span>

        <div className="absolute inset-x-0 inset-y-[10%] px-2 sm:inset-y-[14%] sm:px-10">
          {clients.map((client, i) => {
            const offset = ((i - active) % total + total) % total;
            const isFront = offset === 0;
            const [rotate, x] = FAN[offset % FAN.length];
            return (
              <motion.button
                key={client}
                type="button"
                aria-label={isFront ? `${client}. Flick to the next client` : undefined}
                aria-hidden={!isFront || undefined}
                tabIndex={isFront ? 0 : -1}
                drag={isFront && !reducedMotion ? "x" : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.55}
                onDragEnd={(_, info) => {
                  if (info.offset.x > 70 || info.velocity.x > 500) flick(1);
                  else if (info.offset.x < -70 || info.velocity.x < -500) flick(-1);
                }}
                onClick={isFront ? () => flick(1) : undefined}
                onKeyDown={isFront ? (e) => {
                  if (e.key === "ArrowRight") flick(1);
                  else if (e.key === "ArrowLeft") flick(-1);
                } : undefined}
                initial={false}
                animate={{
                  x: isFront ? 0 : `${x * 0.3}%`,
                  y: isFront ? 0 : offset * 4,
                  rotate: isFront ? 0 : rotate,
                  scale: 1 - Math.min(offset, 4) * 0.045,
                  opacity: isFront ? 1 : Math.max(0, 1 - offset * 0.22),
                  zIndex: total - offset,
                }}
                transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 26 }}
                className={cn(
                  "absolute inset-0 flex flex-col justify-end overflow-hidden rounded-xl border border-white/10 p-6 text-left shadow-[0_2.5rem_5rem_rgba(0,0,0,0.55)] focus-visible:ring-2 focus-visible:ring-mint focus-visible:outline-none sm:p-10",
                  isFront ? "cursor-grab active:cursor-grabbing" : "pointer-events-none",
                )}
                style={{
                  background:
                    offset % 2
                      ? "linear-gradient(160deg,#121a18 0%,#09553e 135%)"
                      : "linear-gradient(160deg,#1b2422 0%,#03301f 135%)",
                }}
              >
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute -top-10 -right-10 size-44 rounded-full blur-2xl",
                    offset % 2 ? "bg-mint/16" : "bg-mint/10",
                  )}
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute -bottom-14 -left-10 size-40 rounded-full bg-mint/7 blur-3xl"
                />
                <span
                  aria-hidden
                  className="mb-auto font-display text-[clamp(2.5rem,6vw,4rem)] leading-none text-white/10 select-none"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-display text-[clamp(2.25rem,5.5vw,4.5rem)] leading-[1.02] tracking-[0.01em] text-white uppercase">
                  {client}
                </span>
                <span className="mt-4 text-xs font-medium tracking-[0.18em] text-white/50 uppercase">
                  Video editing for {client}
                </span>
              </motion.button>
            );
          })}
        </div>

        <span
          aria-hidden
          className="absolute right-0 bottom-0 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium tracking-[0.14em] text-white/70 tabular-nums sm:right-2"
        >
          {active + 1}/{total}
        </span>
      </div>

      <div className="mt-6 flex items-center justify-center gap-5">
        <button
          type="button"
          aria-label="Previous client"
          onClick={() => flick(-1)}
          className="min-h-11 min-w-11 rounded-full border border-white/15 text-white/70 transition-colors hover:border-mint hover:text-mint focus-visible:ring-2 focus-visible:ring-mint focus-visible:outline-none"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="mx-auto size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
        <span aria-live="polite" className="min-w-28 text-center text-sm text-white/70">
          <span className="sr-only">Now showing </span>
          {clients[active]}
        </span>
        <button
          type="button"
          aria-label="Next client"
          onClick={() => flick(1)}
          className="min-h-11 min-w-11 rounded-full border border-white/15 text-white/70 transition-colors hover:border-mint hover:text-mint focus-visible:ring-2 focus-visible:ring-mint focus-visible:outline-none"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="mx-auto size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
      <p className="sr-only" aria-live="polite">Viewing client {active + 1} of {total}: {clients[active]}</p>
    </div>
  );
}
