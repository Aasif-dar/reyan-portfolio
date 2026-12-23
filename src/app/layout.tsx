import type { Metadata, Viewport } from "next";
import { Anton, Inter_Tight } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { site } from "@/data/site";
import { ContactDock } from "@/components/shared/ContactDock";
import { SiteCredit } from "@/components/shared/SiteCredit";
import { SmoothScroll } from "@/components/shared/SmoothScroll";
import { Navbar } from "@/components/layout/Navbar";
import { getContent } from "@/lib/content";

// Display face: Anton, compressed to 63% in CSS (see reference/SPEC.md §1.2).
const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-anton",
});

// Body face: Inter Tight (variable), set at -0.05em in the reel's copy.
const interTight = Inter_Tight({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter-tight",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.fullName}, ${site.hero.role}`,
    template: `%s · ${site.fullName}`,
  },
  description: site.description,
  openGraph: {
    type: "website",
    title: `${site.fullName}, ${site.hero.role}`,
    description: site.description,
    url: "/",
  },
};

export const viewport: Viewport = {
  themeColor: "#000202",
  colorScheme: "dark",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { posters, models } = await getContent();
  const hide = [...(posters.length ? [] : ["design" as const]), ...(models.length ? [] : ["models" as const])];
  return (
    <html lang="en" className={`${anton.variable} ${interTight.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only z-(--z-skip) rounded-md bg-mint px-4 py-3 font-medium text-black focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <SmoothScroll>
          <Navbar hide={hide} />
          {/* The home page ends on the CTA, as the reel does; only the slim credit line follows it. */}
          <main id="main">{children}</main>
          <SiteCredit />
          <ContactDock />
        </SmoothScroll>
      </body>
    </html>
  );
}
