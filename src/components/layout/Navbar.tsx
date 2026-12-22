"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { site, type SectionId } from "@/data/site";
import { cn } from "@/lib/utils";

/*
 * The reel has no navigation, so every frame stays exactly as in the reel:
 * - The bar is hidden above the top edge. It slides down only when a keyboard
 *   user tabs into it (or its mobile menu is open), so the site stays
 *   navigable without a mouse.
 * - A black tab hangs from the top edge. Its concave corner fillets were adapted
 *   from 21st.dev "Navbar Section 2"
 *   (https://21st.dev/@solaceui/components/navbar-section-2), restyled to
 *   the reel's tokens.
 * - A mint pill follows the scene on screen (scroll spy on the Film's anchors).
 *   On the /reels and /commercial pages it marks that gallery, and the links
 *   lead back to the home page's sections.
 */

const LINKS = site.nav.filter((link) => link.id !== "home");
const SECTION_IDS = site.nav.map((link) => link.id);

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

/** Gallery pages and the home section each one belongs to. */
const PAGE_SECTION: Partial<Record<string, SectionId>> = {
  "/reels": "reels",
  "/commercial": "commercial",
};

/** The section crossing the middle of the viewport (home page only). */
function useActiveSection(pathname: string): SectionId {
  const [active, setActive] = useState<SectionId>("home");

  useEffect(() => {
    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id as SectionId);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  return PAGE_SECTION[pathname] ?? active;
}

/** `hide`: sections with nothing to show yet (e.g. no posters uploaded). */
export function Navbar({ hide = [] }: { hide?: SectionId[] }) {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const active = useActiveSection(pathname);
  // In-page anchors on the home page; full links from the gallery pages.
  const hrefFor = (id: SectionId) => (onHome ? `#${id}` : `/#${id}`);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const menuId = useId();

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // The admin has its own header.
  if (pathname.startsWith("/admin")) return null;
  const links = LINKS.filter((link) => !hide.includes(link.id));

  const shown = menuOpen || hasFocus;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-(--z-nav) flex justify-center">
      <motion.div
        initial={false}
        animate={{ y: shown ? 0 : "-120%" }}
        transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
        onFocusCapture={() => setHasFocus(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setHasFocus(false);
          }
        }}
        className="pointer-events-auto relative w-[min(100%-2rem,34rem)] rounded-b-2xl bg-black shadow-[0_12px_20px_rgb(0_0_0/0.45)]"
      >
        <Fillet side="left" />
        <Fillet side="right" />

        <nav aria-label="Primary" className="flex h-(--nav-height) items-center gap-1 px-3">
          <Link
            href={onHome ? "#home" : "/"}
            onClick={() => setMenuOpen(false)}
            className="mr-auto inline-flex h-11 items-center rounded-md px-2"
          >
            <span className="sr-only">{onHome ? `${site.name}, back to top` : `${site.name}, home`}</span>
            {/* Anton at 63% width, as in the reel. The squeeze is a transform and
                doesn't shrink layout, so the outer box carries the measured width:
                REYAN is about 1.4em once squeezed. Re-measure if the name changes. */}
            <span aria-hidden className="inline-block w-[1.45em] text-[1.75rem]">
              <span className="display-squeeze ink-sheen origin-left">{site.name}</span>
            </span>
          </Link>

          <ul className="hidden items-center gap-1 md:flex">
            {links.map((link) => (
              <li key={link.id}>
                <NavItem
                  href={hrefFor(link.id)}
                  label={link.label}
                  current={active === link.id}
                  pillId="nav-pill-desktop"
                />
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls={menuId}
            className="inline-flex size-11 items-center justify-center rounded-full text-white/80 transition-colors duration-(--dur-hover) hover:bg-white/8 hover:text-white active:bg-white/12 md:hidden"
          >
            <span className="sr-only">{menuOpen ? "Close menu" : "Open menu"}</span>
            {menuOpen ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
          </button>
        </nav>

        <AnimatePresence initial={false}>
          {menuOpen && (
            <motion.div
              id={menuId}
              key="mobile-menu"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
              className="overflow-hidden md:hidden"
            >
              <ul className="grid gap-1 border-t border-white/8 p-3">
                {links.map((link) => (
                  <li key={link.id}>
                    <NavItem
                      href={hrefFor(link.id)}
                      label={link.label}
                      current={active === link.id}
                      pillId="nav-pill-mobile"
                      onNavigate={() => setMenuOpen(false)}
                      block
                    />
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </header>
  );
}

function NavItem({
  href,
  label,
  current,
  pillId,
  onNavigate,
  block = false,
}: {
  href: string;
  label: string;
  current: boolean;
  pillId: string;
  onNavigate?: () => void;
  block?: boolean;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={current ? "location" : undefined}
      className={cn(
        "relative isolate inline-flex items-center rounded-full px-3.5 text-sm font-medium",
        "text-white/70 transition-colors duration-(--dur-hover) hover:text-white",
        "aria-[current=location]:text-mint",
        block ? "h-11 w-full" : "h-9",
      )}
    >
      {current && (
        <motion.span
          layoutId={pillId}
          aria-hidden
          className="absolute inset-0 -z-10 rounded-full bg-mint/12"
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
        />
      )}
      {label}
    </Link>
  );
}

/** Concave corner that joins the tab to the top edge of the viewport. */
function Fillet({ side }: { side: "left" | "right" }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      className={cn(
        "pointer-events-none absolute top-0 size-5 text-black",
        side === "left" ? "-left-[1.125rem]" : "-right-[1.125rem]",
      )}
    >
      <path
        fill="currentColor"
        d={
          side === "left"
            ? "M20 20V0H0C11.046 0 20 11.046 20 20Z"
            : "M0 0H20C8.954 0 0 8.954 0 20Z"
        }
      />
    </svg>
  );
}
