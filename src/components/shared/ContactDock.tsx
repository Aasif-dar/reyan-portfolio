"use client";

import { usePathname } from "next/navigation";
import { social } from "@/data/social";
import { BrandIcon } from "./BrandIcon";

const whatsapp = social.find((link) => link.brand === "whatsapp");

/**
 * Floating "Message" button that opens a WhatsApp chat with Reyan, on every
 * page but the admin. Shown only when NEXT_PUBLIC_WHATSAPP is set.
 */
export function ContactDock() {
  const pathname = usePathname();
  if (!whatsapp || pathname.startsWith("/admin")) return null;

  return (
    <a
      href={whatsapp.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Message Reyan on WhatsApp (opens in a new tab)"
      className="group fixed right-4 bottom-4 z-(--z-nav) inline-flex h-13 items-center gap-2.5 rounded-full border border-white/10 bg-black/80 pr-5 pl-3.5 text-sm font-medium text-white shadow-[0_1rem_2.5rem_rgb(0_0_0/0.5)] transition-[border-color,transform] duration-(--dur-hover) hover:-translate-y-0.5 hover:border-[#25d366]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint motion-reduce:hover:translate-y-0 sm:right-6 sm:bottom-6"
    >
      <span className="grid size-8 place-items-center rounded-full bg-[#25d366] text-white">
        <BrandIcon brand="whatsapp" className="size-4.5" />
      </span>
      Message
    </a>
  );
}
