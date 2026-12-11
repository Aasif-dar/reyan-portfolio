import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { VideoItem } from "@/data/types";
import { site } from "@/data/site";
import { GradientHeading } from "@/components/shared/GradientHeading";
import { VideoGallery } from "@/components/shared/VideoGallery";

type GalleryPageProps = {
  title: string;
  intro: string;
  videos: VideoItem[];
  /** Where "Back" returns to on the home page, e.g. "/#reels". */
  backHref: string;
  /** The other gallery, linked at the bottom. */
  next: { label: string; href: string };
};

/**
 * Layout of /reels and /commercial: a back link, the title in the reel's
 * display type, the full grid of videos and a link on to the other gallery.
 */
export function GalleryPage({ title, intro, videos, backHref, next }: GalleryPageProps) {
  const kind = videos[0]?.aspect === "16:9" ? "films" : "reels";

  return (
    <div className="relative min-h-svh overflow-clip bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[70svh] bg-[radial-gradient(60%_60%_at_15%_0%,rgb(21_203_142/0.14),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-[90rem] px-5 pt-6 pb-24 md:px-10 lg:px-16">
        <nav aria-label="Breadcrumb" className="flex items-center justify-between">
          <Link
            href={backHref}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-white/12 bg-white/4 pr-5 pl-4 text-sm font-medium text-white transition-colors duration-(--dur-hover) hover:border-mint/50 hover:bg-white/8"
          >
            <ArrowLeft aria-hidden className="size-4" />
            Back to portfolio
          </Link>
          <Link href="/" className="inline-flex h-11 items-center px-2 text-[1.75rem]">
            <span className="sr-only">{site.fullName}, home</span>
            <span aria-hidden className="inline-block w-[1.45em]">
              <span className="display-squeeze ink-sheen origin-left">{site.name}</span>
            </span>
          </Link>
        </nav>

        <header className="mt-16 mb-12 md:mt-24 md:mb-16">
          <p className="mb-5 text-xs font-medium tracking-[0.18em] text-mint uppercase">
            {videos.length} {kind}
          </p>
          <GradientHeading
            as="h1"
            variant="sheen"
            squeeze={0.63}
            className="animate-sheen text-[clamp(4rem,12vw,10.5rem)]"
          >
            {title}
          </GradientHeading>
          <p className="mt-7 max-w-[34rem] text-base leading-relaxed text-white/65 md:text-lg">{intro}</p>
        </header>

        <VideoGallery videos={videos} label={`All ${title.toLowerCase()}`} />

        <footer className="mt-24 flex flex-col gap-4 border-t border-white/10 pt-10 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href={backHref}
            className="inline-flex h-11 items-center gap-2 text-sm font-medium text-white/70 transition-colors duration-(--dur-hover) hover:text-white"
          >
            <ArrowLeft aria-hidden className="size-4" />
            Back to portfolio
          </Link>
          <Link
            href={next.href}
            className="group inline-flex h-12 items-center gap-3 rounded-full bg-mint pr-4 pl-6 text-sm font-semibold text-black transition-colors duration-(--dur-hover) hover:bg-title-mid"
          >
            {next.label}
            <ArrowRight aria-hidden className="size-4 transition-transform duration-(--dur-state) group-hover:translate-x-0.5" />
          </Link>
        </footer>
      </div>
    </div>
  );
}
