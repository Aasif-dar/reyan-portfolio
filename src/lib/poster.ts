import { getImageProps } from "next/image";
import type { VideoItem } from "@/data/types";
import { hostPosterUrl } from "./utils";

/** Pixel size of a video's poster at a given width. */
export function posterSize(video: VideoItem, width: number) {
  return { width, height: Math.round(video.aspect === "9:16" ? (width * 16) / 9 : (width * 9) / 16) };
}

/** The poster's source image: one supplied with the video, else the host's still. */
export function posterSource(video: VideoItem, width = 720): string | null {
  return video.poster?.src ?? hostPosterUrl(video.source, width, video.aspect);
}

/**
 * A frame Cloudinary cuts from a video, already sized and compressed by its URL
 * (hostPosterUrl): serve it as is. Through next/image it would be fetched and
 * re-encoded a second time, and count against the host's optimisation quota.
 */
export function isCloudinaryStill(src: string) {
  return src.startsWith("https://res.cloudinary.com/") && src.includes("/video/upload/");
}

/**
 * A poster URL for a <video poster> attribute, served through next/image's
 * optimiser: smaller, cached, and fetched server-side (Drive refuses stills
 * requested from another website).
 */
export function posterAttr(video: VideoItem, width = 480): string | undefined {
  const src = posterSource(video, width * 2);
  if (!src) return undefined;
  if (isCloudinaryStill(src)) return src;
  return getImageProps({ src, alt: "", ...posterSize(video, width), quality: 75 }).props.src;
}
