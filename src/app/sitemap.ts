import type { MetadataRoute } from "next";
import { site } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: site.url,
      lastModified: site.updatedAt,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${site.url}/reels`,
      lastModified: site.updatedAt,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${site.url}/commercial`,
      lastModified: site.updatedAt,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}
