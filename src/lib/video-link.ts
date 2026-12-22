import type { VideoSource } from "@/data/types";

/**
 * Turns a pasted link into a video source: a Google Drive share link, a
 * YouTube or Vimeo link, or a direct .mp4/.webm/.mov URL. A bare Drive file id
 * also works. Returns null when the link isn't recognised.
 */
export function parseVideoLink(input: string): VideoSource | null {
  const text = input.trim();
  if (/^[\w-]{25,}$/.test(text)) return { kind: "drive", id: text };

  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.replace(/^www\.|^m\./, "");

  if (host === "drive.google.com" || host === "docs.google.com" || host === "drive.usercontent.google.com") {
    const id = url.pathname.match(/\/d\/([\w-]{10,})/)?.[1] ?? url.searchParams.get("id");
    return id && /^[\w-]{10,}$/.test(id) ? { kind: "drive", id } : null;
  }

  if (host === "youtu.be") {
    const id = url.pathname.slice(1).split("/")[0];
    return /^[\w-]{11}$/.test(id) ? { kind: "youtube", id } : null;
  }
  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    const id = url.searchParams.get("v") ?? url.pathname.match(/\/(?:shorts|embed|live)\/([\w-]{11})/)?.[1];
    return id && /^[\w-]{11}$/.test(id) ? { kind: "youtube", id } : null;
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = url.pathname.match(/(\d{6,})/)?.[1];
    return id ? { kind: "vimeo", id } : null;
  }

  if (url.protocol !== "https:") return null;
  if (/\.(mp4|webm|mov|m4v)$/i.test(url.pathname)) return { kind: "mp4", url: url.href };
  // Cloudinary video links work without an extension too.
  if (host === "res.cloudinary.com" && /^\/[\w-]+\/video\/upload\//.test(url.pathname)) return { kind: "mp4", url: url.href };
  return null;
}

/** The link to show in the admin form for an existing source. */
export function videoLink(source: VideoSource): string {
  switch (source.kind) {
    case "drive":
      return `https://drive.google.com/file/d/${source.id}/view`;
    case "youtube":
      return `https://youtu.be/${source.id}`;
    case "vimeo":
      return `https://vimeo.com/${source.id}`;
    case "mp4":
      return source.url;
  }
}
