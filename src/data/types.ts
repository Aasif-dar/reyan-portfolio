/**
 * Shared content types for src/data.
 *
 * Videos are referenced by URL only (Google Drive, YouTube, Vimeo or a hosted
 * MP4). They are never stored in the repo.
 */

export type ImageAsset = {
  /** Path under /public (e.g. "/images/hero-cutout.png") or an allowed remote URL. */
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type VideoSource =
  /** A file shared as "Anyone with the link" in Google Drive. The id is the part after /d/ in its link. */
  | { kind: "drive"; id: string }
  | { kind: "youtube"; id: string }
  | { kind: "vimeo"; id: string }
  | { kind: "mp4"; url: string };

export type VideoAspect = "9:16" | "16:9";

export type VideoItem = {
  id: string;
  title: string;
  /** Short client or brand line, used for the accessible name and the modal. */
  client?: string;
  source: VideoSource;
  aspect: VideoAspect;
  /** Still shown before playback. Optional: Drive and YouTube provide one. */
  poster?: ImageAsset;
};

export type DesignPoster = {
  id: string;
  title: string;
  /** Posters in the reel are portrait, about 4:5. */
  image: ImageAsset;
};

/** Marks content that still has to be supplied by the client. */
export type Placeholder<T> = T & { placeholder?: true };
