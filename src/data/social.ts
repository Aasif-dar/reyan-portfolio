import type { Brand } from "@/components/shared/BrandIcon";

/**
 * Reyan's contact links, set in .env.local (NEXT_PUBLIC_ so the client
 * components get them; they're built into the page, so rebuild after a change):
 *   NEXT_PUBLIC_INSTAGRAM  handle or profile URL   e.g. reyan.edits
 *   NEXT_PUBLIC_LINKEDIN   handle or profile URL   e.g. reyan-reyaz
 *   NEXT_PUBLIC_WHATSAPP   number with country code e.g. +91 98765 43210
 * Anything left empty is simply not shown.
 */

export type SocialLink = { brand: Brand; label: string; handle: string; href: string };

const WHATSAPP_MESSAGE = "Hi Reyan, I saw your portfolio and would like to talk about a video project.";

/** The path part of a profile URL, or the handle as typed (without @ or slashes). */
function handleOf(value: string, host: RegExp) {
  try {
    const url = new URL(value);
    if (host.test(url.hostname)) return url.pathname.split("/").filter(Boolean).pop() ?? "";
  } catch {
    // Not a URL: a plain handle.
  }
  return value.replace(/^@/, "").replace(/\//g, "");
}

export function socialLinks(env: { instagram?: string; linkedin?: string; whatsapp?: string }): SocialLink[] {
  const links: SocialLink[] = [];
  const instagram = env.instagram?.trim() && handleOf(env.instagram.trim(), /(^|\.)instagram\.com$/);
  if (instagram && /^[\w.]{1,30}$/.test(instagram))
    links.push({ brand: "instagram", label: "Instagram", handle: `@${instagram}`, href: `https://www.instagram.com/${instagram}/` });

  const linkedin = env.linkedin?.trim() && handleOf(env.linkedin.trim(), /(^|\.)linkedin\.com$/);
  if (linkedin && /^[\w-]{2,100}$/.test(linkedin))
    links.push({ brand: "linkedin", label: "LinkedIn", handle: linkedin, href: `https://www.linkedin.com/in/${linkedin}/` });

  const digits = env.whatsapp?.replace(/\D/g, "");
  if (digits && digits.length >= 8 && digits.length <= 15)
    links.push({
      brand: "whatsapp",
      label: "WhatsApp",
      handle: `+${digits}`,
      href: `https://wa.me/${digits}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`,
    });
  return links;
}

export const social = socialLinks({
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM,
  linkedin: process.env.NEXT_PUBLIC_LINKEDIN,
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP,
});
