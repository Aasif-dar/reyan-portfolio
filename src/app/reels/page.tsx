import type { Metadata } from "next";
import { site } from "@/data/site";
import { getContent } from "@/lib/content";
import { GalleryPage } from "@/components/layout/GalleryPage";

export async function generateMetadata(): Promise<Metadata> {
  const { reels } = await getContent();
  return {
    title: site.sections.reels.title,
    description: `Every short-form reel edited by ${site.fullName}: ${reels.length} vertical edits for brands and creators.`,
    alternates: { canonical: "/reels" },
  };
}

export default async function ReelsPage() {
  const { reels } = await getContent();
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
