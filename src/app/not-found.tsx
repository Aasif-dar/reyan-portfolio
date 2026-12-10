import type { Metadata } from "next";
import Link from "next/link";
import { GradientHeading } from "@/components/shared/GradientHeading";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <section aria-labelledby="not-found-title" className="stage-section">
      <div className="stage grid place-items-center">
        <div aria-hidden className="stage-disc" />
        <div className="flex flex-col items-center gap-[4cqh]">
          {/* "404" squeezed is about 0.92em wide. The outer box carries that width. */}
          <span className="inline-block w-[0.93em] text-(length:--fs-ready)">
            <GradientHeading as="h1" id="not-found-title" variant="sheen" className="[--sheen-pos:25%]">
              404
            </GradientHeading>
          </span>
          <p className="text-(length:--fs-handle) tracking-reel text-white">This page isn&rsquo;t in the reel.</p>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-full bg-mint px-6 font-medium text-black transition-opacity duration-(--dur-hover) hover:opacity-90 active:opacity-80"
          >
            Back to the portfolio
          </Link>
        </div>
      </div>
    </section>
  );
}
