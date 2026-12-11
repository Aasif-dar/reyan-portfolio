import type { Metadata } from "next";
import { site } from "@/data/site";
import { commercials } from "@/data/commercials";
import { GalleryPage } from "@/components/layout/GalleryPage";

export const metadata: Metadata = {
  title: site.sections.commercial.title,
  description: `Commercial and brand films edited by ${site.fullName}.`,
  alternates: { canonical: "/commercial" },
};

export default function CommercialPage() {
  return (
    <GalleryPage
      title={site.sections.commercial.title}
      intro={site.sections.commercial.pageIntro}
      videos={commercials}
      backHref="/#commercial"
      next={{ label: site.sections.reels.title, href: "/reels" }}
    />
  );
}
