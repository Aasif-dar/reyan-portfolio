import type { Metadata } from "next";
import { site } from "@/data/site";
import { arrangeCommercials, getContent } from "@/lib/content";
import { GalleryPage } from "@/components/layout/GalleryPage";

export const metadata: Metadata = {
  title: site.sections.commercial.title,
  description: `Commercial and brand films edited by ${site.fullName}.`,
  alternates: { canonical: "/commercial" },
};

export default async function CommercialPage() {
  const { commercials } = await getContent();
  return (
    <GalleryPage
      title={site.sections.commercial.title}
      intro={site.sections.commercial.pageIntro}
      videos={arrangeCommercials(commercials)}
      backHref="/#commercial"
      next={{ label: site.sections.reels.title, href: "/reels" }}
    />
  );
}
