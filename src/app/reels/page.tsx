import type { Metadata } from "next";
import { site } from "@/data/site";
import { reels } from "@/data/reels";
import { GalleryPage } from "@/components/layout/GalleryPage";

export const metadata: Metadata = {
  title: site.sections.reels.title,
  description: `Every short-form reel edited by ${site.fullName}: ${reels.length} vertical edits for brands and creators.`,
  alternates: { canonical: "/reels" },
};

export default function ReelsPage() {
  return (
    <GalleryPage
      title={site.sections.reels.title}
      intro={site.sections.reels.pageIntro}
      videos={reels}
      backHref="/#reels"
      next={{ label: site.sections.commercial.title, href: "/commercial" }}
    />
  );
}
