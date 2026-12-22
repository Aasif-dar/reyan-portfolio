import type { VideoAspect, VideoSource } from "@/data/types";

export { cn } from "cn";

type EmbedOptions = {
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
  /** Hide player chrome (inline previews). The modal keeps controls. */
  chromeless?: boolean;
  /** Cloudinary: the widest frame to deliver. Previews need far less than the full player. */
  width?: number;
};

const CLOUDINARY_VIDEO = /^(https:\/\/res\.cloudinary\.com\/[\w-]+\/video\/upload\/)(.+)$/;

/**
 * A Cloudinary video URL with a transformation added after /upload/, or null
 * for any other URL. Cloudinary then serves a resized, compressed rendition
 * (q_auto picks the quality) from its CDN instead of the original upload.
 */
export function cloudinaryVideo(url: string, transform: string, extension?: string): string | null {
  const match = CLOUDINARY_VIDEO.exec(url);
  if (!match) return null;
  const path = extension ? match[2].replace(/\.\w+$/, `.${extension}`) : match[2];
  return `${match[1]}${transform}/${path}`;
}

/** True when the source is a plain video file that a <video> element can play. */
export function isFileSource(source: VideoSource): source is Extract<VideoSource, { kind: "drive" | "mp4" }> {
  return source.kind === "drive" || source.kind === "mp4";
}

/**
 * Player URL for a video source:
 * - Drive: the site's own stream (app/api/video), because Drive refuses to
 *   play its files inside other websites.
 * - MP4: the file itself, for a <video> element.
 * - YouTube and Vimeo: an iframe embed.
 */
export function videoUrl(source: VideoSource, opts: EmbedOptions = {}): string {
  const { autoplay = false, muted = false, loop = false, chromeless = false, width = 1080 } = opts;
  const flag = (on: boolean) => (on ? "1" : "0");

  switch (source.kind) {
    case "drive":
      return `/api/video/${source.id}`;
    case "youtube": {
      const params = new URLSearchParams({
        autoplay: flag(autoplay),
        mute: flag(muted),
        controls: flag(!chromeless),
        playsinline: "1",
        rel: "0",
        modestbranding: "1",
      });
      // YouTube only loops a single video when it is also its own playlist.
      if (loop) {
        params.set("loop", "1");
        params.set("playlist", source.id);
      }
      return `https://www.youtube-nocookie.com/embed/${source.id}?${params}`;
    }
    case "vimeo": {
      const params = new URLSearchParams({
        autoplay: flag(autoplay),
        muted: flag(muted),
        loop: flag(loop),
        background: flag(chromeless),
        dnt: "1",
      });
      return `https://player.vimeo.com/video/${source.id}?${params}`;
    }
    case "mp4":
      return cloudinaryVideo(source.url, `q_auto,c_limit,w_${width}`) ?? source.url;
  }
}

/**
 * Poster still provided by the host, when there is one. Drive serves a frame
 * of any shared video at the requested width, but refuses requests that come
 * from another website, so load it through next/image (see lib/poster.ts),
 * which fetches it server-side. Cloudinary renders a frame from 1 s in as a
 * JPEG. Vimeo needs its API, so none.
 */
export function hostPosterUrl(source: VideoSource, width = 720, aspect?: VideoAspect): string | null {
  switch (source.kind) {
    case "drive":
      return `https://lh3.googleusercontent.com/d/${source.id}=w${width}`;
    case "youtube":
      // Shorts: oar2 is the full 1080×1920 frame (hqdefault is 480×360 with side bars).
      // shortcut: oar2 exists only for Shorts; a vertical non-Short would need a poster set by hand.
      // Wide: maxresdefault exists for uploads of 720p and up; hqdefault for older or smaller ones.
      if (aspect === "9:16") return `https://i.ytimg.com/vi/${source.id}/oar2.jpg`;
      return `https://i.ytimg.com/vi/${source.id}/${width > 480 ? "maxresdefault" : "hqdefault"}.jpg`;
    case "mp4":
      return cloudinaryVideo(source.url, `so_1,c_limit,w_${width},q_auto`, "jpg");
    default:
      return null;
  }
}
