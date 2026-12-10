import type { VideoSource } from "@/data/types";

export { cn } from "cn";

type EmbedOptions = {
  autoplay?: boolean;
  muted?: boolean;
  loop?: boolean;
  /** Hide player chrome (inline previews). The modal keeps controls. */
  chromeless?: boolean;
};

/** True when the source is a plain video file that a <video> element can play. */
export function isFileSource(source: VideoSource): source is Extract<VideoSource, { kind: "drive" | "mp4" }> {
  return source.kind === "drive" || source.kind === "mp4";
}

/**
 * Player URL for a video source:
 * - Drive and MP4: the file itself, for a <video> element. Drive's direct
 *   download host streams with byte ranges, and `confirm=t` skips the
 *   virus-scan page Drive shows for files over 100 MB.
 * - YouTube and Vimeo: an iframe embed.
 */
export function videoUrl(source: VideoSource, opts: EmbedOptions = {}): string {
  const { autoplay = false, muted = false, loop = false, chromeless = false } = opts;
  const flag = (on: boolean) => (on ? "1" : "0");

  switch (source.kind) {
    case "drive":
      return `https://drive.usercontent.google.com/download?id=${source.id}&export=download&confirm=t`;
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
      return source.url;
  }
}

/**
 * Poster still provided by the host, when there is one. Drive serves a frame
 * of any shared video at the requested width. Vimeo needs its API, so none.
 */
export function hostPosterUrl(source: VideoSource, width = 720): string | null {
  switch (source.kind) {
    case "drive":
      return `https://drive.google.com/thumbnail?id=${source.id}&sz=w${width}`;
    case "youtube":
      return `https://i.ytimg.com/vi/${source.id}/hqdefault.jpg`;
    default:
      return null;
  }
}
