import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import type { VideoItem } from "@/data/types";
import { isCloudinaryStill, posterSource } from "@/lib/poster";
import { cn } from "@/lib/utils";

type ViewAllCardProps = {
  href: string;
  label: string;
  /** Videos not shown in the scene. Their count is shown as "+N", and up to three fan out as a preview. */
  more: VideoItem[];
  /** Fallback previews when every video is already shown. */
  previews: VideoItem[];
  aspect: "9:16" | "16:9";
  className?: string;
  style?: CSSProperties;
};

/**
 * The last card of a scene's row: a fan of the videos still to see, the
 * count, and a link to the page that lists them all. Sized in stage units
 * (cqh), like the video frames next to it.
 */
export function ViewAllCard({ href, label, more, previews, aspect, className, style }: ViewAllCardProps) {
  const fan = (more.length > 0 ? more : previews).slice(0, 3);
  const vertical = aspect === "9:16";

  return (
    <Link
      href={href}
      className={cn(
        "group absolute block overflow-hidden border-[length:calc(0.2*var(--h))] border-white/10 bg-[#030807] transition-colors duration-(--dur-state) hover:border-mint/60 focus-visible:border-mint",
        vertical ? "aspect-9/16" : "aspect-4/5",
        className,
      )}
      style={style}
    >
      {/* Soft green glow behind the fan */}
      <span
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_35%,rgb(21_203_142/0.22),transparent_70%)] opacity-80 transition-opacity duration-500 group-hover:opacity-100"
      />

      {/* A wide card is a short strip on tall screens: no room for the fan there. */}
      <span aria-hidden className={cn("absolute inset-x-0 top-[34%]", !vertical && "tall:hidden")}>
        {fan.map((video, index) => {
          const poster = posterSource(video, 320);
          const offset = index - (fan.length - 1) / 2;
          return (
            <span
              key={video.id}
              className={cn(
                "absolute top-0 left-1/2 overflow-hidden rounded-[calc(0.8*var(--h))] bg-black shadow-[0_calc(1*var(--h))_calc(3*var(--h))_rgb(0_0_0/0.6)] ring-[length:calc(0.15*var(--h))] ring-white/15",
                "-translate-y-1/2 transition-[rotate,translate] duration-500 ease-(--ease-out-expo)",
                "translate-x-[calc(var(--o)*26%-50%)] rotate-[calc(var(--o)*9deg)]",
                "group-hover:translate-x-[calc(var(--o)*40%-50%)] group-hover:rotate-[calc(var(--o)*15deg)]",
                video.aspect === "9:16" ? "aspect-9/16 w-[44%]" : "aspect-video w-[72%]",
              )}
              style={{ "--o": offset, zIndex: 10 - Math.abs(Math.round(offset * 2)) } as CSSProperties}
            >
              {poster && <Image src={poster} unoptimized={isCloudinaryStill(poster)} alt="" fill sizes="10vw" className="object-cover opacity-80" />}
            </span>
          );
        })}
      </span>

      <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black via-black/60 to-transparent" />

      <span className="absolute inset-x-[9%] bottom-[7%] flex flex-col gap-[calc(1.6*var(--h))]">
        {more.length > 0 && (
          <span aria-hidden className="display-squeeze ink-sheen origin-left self-start text-[length:calc(9*var(--h))]">
            +{more.length}
          </span>
        )}
        <span className="flex items-center justify-between gap-[calc(1*var(--h))] text-[length:calc(2.5*var(--h))] leading-tight font-medium text-white">
          {label}
          <span
            aria-hidden
            className="grid size-[calc(5*var(--h))] shrink-0 place-items-center rounded-full bg-mint text-black transition-transform duration-(--dur-state) group-hover:rotate-45"
          >
            <ArrowUpRight className="size-1/2" />
          </span>
        </span>
      </span>
    </Link>
  );
}
