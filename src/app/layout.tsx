import type { Metadata, Viewport } from "next";
import { Anton, Inter_Tight } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import { site } from "@/data/site";
import { SmoothScroll } from "@/components/shared/SmoothScroll";
import { Navbar } from "@/components/layout/Navbar";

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
    default: `${site.fullName}, Video Editor & Visual Designer`,
    template: `%s · ${site.fullName}`,
  },
  description: site.description,
  openGraph: {
    type: "website",
    title: `${site.fullName}, Video Editor & Visual Designer`,
    description: site.description,
    url: "/",
  },
};

export const viewport: Viewport = {
  themeColor: "#000202",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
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
          <Navbar />
          {/* The reel ends on the CTA, so there is no footer. */}
          <main id="main">{children}</main>
        </SmoothScroll>
      </body>
    </html>
  );
}
